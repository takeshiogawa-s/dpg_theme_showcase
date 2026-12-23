"""DPG DesignerのYAMLを読み込んで、Dear PyGuiの画面を作る。

準備      pip install dearpygui pyyaml
試す      python dpg_yaml.py ui.yaml
組み込む  import sys, dpg_yaml
          dpg_yaml.run("ui.yaml", sys.modules[__name__])

runの2番目の引数は、YAMLのcallbackに書いた名前の関数を持つモジュール、
オブジェクト、またはdict。見つからない関数は、受け取った値を表示する関数で代用する。
"""
import datetime
import math
import os
import sys

import dearpygui.dearpygui as dpg
import yaml

JP_FONTS = [
    "C:/Windows/Fonts/meiryo.ttc",
    "C:/Windows/Fonts/YuGothM.ttc",
    "C:/Windows/Fonts/msgothic.ttc",
    "/System/Library/Fonts/ヒラギノ角ゴシック W3.ttc",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf",
]
CONTAINERS = {
    "window", "child_window", "group", "tab_bar", "tab", "collapsing_header",
    "tree_node", "menu_bar", "menu",
}
# posを受け付けない、または無視する部品。グループで包んで位置を決める
NO_POS = {
    "simple_plot", "tab_bar", "table", "separator", "spacer", "plot",
    "collapsing_header", "tree_node",
}
# Dear PyGuiの引数ではなく、このファイルが解釈するキー
OWN_KEYS = {
    "type", "children", "tooltip", "primary", "button_color", "button_style", "x_label", "y_label",
    "series", "series_type", "legend", "values", "columns", "rows", "borders",
    "file", "date",
}
DIRECTIONS = {"left": 0, "right": 1, "up": 2, "down": 3}


def run(path, handlers=None, update=None):
    """YAMLの画面を表示する。updateに関数を渡すと、毎フレーム呼び出す。"""
    with open(path, encoding="utf-8") as f:
        ui = yaml.safe_load(f)
    dpg.create_context()
    setup_font(ui.get("font") or {})
    apply_theme(ui.get("theme") or {})
    primary = build_ui(ui, handlers)
    view = {"title": "App", "width": 1000, "height": 640, **(ui.get("viewport") or {})}
    if "clear_color" in view:
        view["clear_color"] = [*view["clear_color"][:3], 255]
    dpg.create_viewport(**view)
    dpg.setup_dearpygui()
    dpg.show_viewport()
    if primary is not None:
        dpg.set_primary_window(primary, True)
    if update is None:
        dpg.start_dearpygui()
    else:
        while dpg.is_dearpygui_running():
            update()
            dpg.render_dearpygui_frame()
    dpg.destroy_context()


def build_ui(ui, handlers=None):
    """部品だけを作る。画面全体に固定するウィンドウがあれば、そのタグを返す。"""
    primary = None
    for window in ui.get("windows") or []:
        tag = add(window, handlers)
        if window.get("primary"):
            primary = tag
    return primary


def add(node, handlers):
    """部品を1つ（中身ごと）作り、タグを返す。"""
    kind = node["type"]
    if "pos" in node and kind in NO_POS:
        with dpg.group(pos=node["pos"]):
            return add({k: v for k, v in node.items() if k != "pos"}, handlers)

    args = {k: v for k, v in node.items() if k not in OWN_KEYS}
    tag = args.setdefault("tag", dpg.generate_uuid())
    for key in ("callback", "on_close"):
        if key in args:
            args[key] = find_handler(args[key], handlers)
    for key in ("label", "overlay", "hint"):
        if key in args:
            args[key] = str(args[key])
    if "items" in args:
        args["items"] = [str(v) for v in args["items"]]
    if "items" in args or kind in ("text", "input_text"):
        args["default_value"] = str(args.get("default_value", ""))

    if kind in CONTAINERS:
        children = node.get("children") or []
        if kind == "window" and node.get("primary"):
            for key in ("pos", "width", "height"):
                args.pop(key, None)
        if kind == "child_window" and any(c["type"] == "menu_bar" for c in children):
            args["menubar"] = True
        with getattr(dpg, kind)(**args):
            for child in children:
                add(child, handlers)
    elif kind == "plot":
        add_plot(node, args)
    elif kind == "table":
        add_table(node, args)
    elif kind == "image":
        width, height = args.get("width") or 240, args.get("height") or 160
        dpg.add_image(load_texture(f"{tag}_tex", width, height, node.get("file")), **args)
    elif kind == "simple_plot":
        dpg.add_simple_plot(default_value=[float(v) for v in node.get("values", [])], **args)
    elif kind == "date_picker":
        day = datetime.date.fromisoformat(str(node.get("date") or datetime.date.today()))
        value = {"month_day": day.day, "month": day.month - 1, "year": day.year - 1900}
        dpg.add_date_picker(default_value=value, **args)
    else:
        if "direction" in args:
            args["direction"] = DIRECTIONS[args["direction"]]
        getattr(dpg, "add_" + kind)(**args)

    if node.get("tooltip"):
        with dpg.tooltip(tag):
            dpg.add_text(str(node["tooltip"]))
    if kind == "button" and (node.get("button_color") or node.get("button_style")):
        look = button_look(node.get("button_color"), node.get("button_style"))
        dpg.bind_item_theme(tag, button_theme(*look))
    return tag


def find_handler(name, handlers):
    func = handlers.get(name) if isinstance(handlers, dict) else getattr(handlers, name, None)
    if func is None:
        def func(sender, app_data, user_data):
            print(name, sender, app_data)
    return func


def add_plot(node, args):
    """グラフ。系列のタグは「グラフのタグ_s1」から順に付く。中身はサンプルデータ。"""
    tag, kind = args["tag"], node.get("series_type", "line")
    xs = [float(i) for i in range(11)] if kind == "bar" else [i / 10 for i in range(101)]
    extra = {"weight": 0.6} if kind == "bar" else {}
    with dpg.plot(**args):
        if node.get("legend"):
            dpg.add_plot_legend()
        dpg.add_plot_axis(dpg.mvXAxis, label=str(node.get("x_label", "")), tag=f"{tag}_x")
        with dpg.plot_axis(dpg.mvYAxis, label=str(node.get("y_label", "")), tag=f"{tag}_y"):
            for i, name in enumerate(node.get("series") or []):
                ys = [math.sin(x + i) for x in xs]
                add_series = getattr(dpg, f"add_{kind}_series")
                add_series(xs, ys, label=str(name), tag=f"{tag}_s{i + 1}", **extra)


def add_table(node, args):
    if node.get("borders"):
        for side in ("innerH", "outerH", "innerV", "outerV"):
            args[f"borders_{side}"] = True
    columns = node.get("columns") or ["A"]
    with dpg.table(**args):
        for name in columns:
            dpg.add_table_column(label=str(name))
        for row in node.get("rows") or []:
            with dpg.table_row():
                for i in range(len(columns)):
                    dpg.add_text(str(row[i]) if i < len(row) else "")


def load_texture(tag, width, height, path=None):
    """画像を読み込む。無ければ dpg.set_value で書き換えられる灰色のテクスチャを作る。"""
    image = dpg.load_image(path) if path and os.path.exists(path) else None
    with dpg.texture_registry():
        if image:
            return dpg.add_static_texture(image[0], image[1], image[3], tag=tag)
        blank = [0.2, 0.2, 0.2, 1.0] * (width * height)
        return dpg.add_dynamic_texture(width, height, blank, tag=tag)


def setup_font(font):
    if not font.get("japanese"):
        return
    path = next((p for p in JP_FONTS if os.path.exists(p)), None)
    if path is None:
        print("日本語フォントが見つかりません。JP_FONTS にパスを追加してください。")
        return
    with dpg.font_registry():
        with dpg.font(path, font.get("size", 18)) as item:
            version = tuple(int(v) for v in dpg.get_dearpygui_version().split(".")[:2])
            if version < (2, 3):  # 2.3以降は文字範囲の指定が不要
                dpg.add_font_range_hint(dpg.mvFontRangeHint_Japanese)
    dpg.bind_font(item)


# ---- テーマ。DPG Designer本体と同じ計算で、少ない指定から全体の配色を作る ----

BASE = {
    "background": (37, 37, 38), "frame": (51, 51, 55), "button": (51, 51, 55),
    "accent": (0, 119, 200), "text": (255, 255, 255), "border": (78, 78, 78),
}
STYLES = {
    "WindowPadding": (8, 8), "FramePadding": (4, 3), "ItemSpacing": (8, 4),
    "FrameRounding": (0,), "WindowRounding": (0,),
}
MATERIAL_STYLES = {
    "WindowPadding": (12, 10), "FramePadding": (10, 5), "ItemSpacing": (8, 6),
    "FrameRounding": (4,), "WindowRounding": (12,),
}
WHITE, BLACK = (255, 255, 255), (0, 0, 0)
current = {}  # 適用中のテーマ。ボタンの配色を決めるときに使う


def mix(a, b, t):
    """色aとbを割合tで混ぜる。"""
    return tuple(math.floor(x + (y - x) * t + 0.5) for x, y in zip(a[:3], b[:3]))


def linear(v):
    v /= 255
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def contrast(a, b):
    x, y = (0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]) for c in (a, b))
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)


def tint(bg, accent, text, most=1.0, least=4.5):
    """bgにaccentを重ねる。文字が読めなくなるときは、読める濃さまで薄める。"""
    for i in range(math.floor(most * 20 + 0.5), 0, -1):
        color = mix(bg, accent, i / 20)
        if contrast(text, color) >= least:
            return color
    return tuple(bg[:3])


def ink_on(bg, first):
    """bgの上で読める文字色を選ぶ。"""
    if contrast(first, bg) >= 4.5:
        return tuple(first[:3])
    return max((tuple(first[:3]), WHITE, (24, 26, 28)), key=lambda c: contrast(c, bg))


def oklch(color):
    """色の彩度と色相（OKLCH）。"""
    r, g, b = (linear(v) for v in color[:3])
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
    y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    return math.hypot(x, y), math.atan2(y, x)


def tone(level, chroma, hue):
    """色相と彩度を保ったまま、明るさがlevel（0〜100）の色を作る。"""
    if level >= 100:
        return WHITE

    def at(c):
        a, b, low, high = c * math.cos(hue), c * math.sin(hue), 0.0, 1.0
        for _ in range(22):
            x = (low + high) / 2
            l = (x + 0.3963377774 * a + 0.2158037573 * b) ** 3
            m = (x - 0.1055613458 * a - 0.0638541728 * b) ** 3
            s = (x - 0.0894841775 * a - 1.291485548 * b) ** 3
            rgb = (
                4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
                -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
                -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
            )
            y = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
            if (116 * y ** (1 / 3) - 16 if y > 0.008856 else 903.3 * y) < level:
                low = x
            else:
                high = x
        return rgb

    def in_gamut(rgb):
        return all(-0.0005 < v < 1.0005 for v in rgb)

    rgb = at(chroma)
    if not in_gamut(rgb):  # 表示できない鮮やかさなら、彩度を下げる
        low, high = 0.0, chroma
        for _ in range(14):
            middle = (low + high) / 2
            if in_gamut(at(middle)):
                low = middle
            else:
                high = middle
        rgb = at(low)
    rgb = [min(max(v, 0.0), 1.0) for v in rgb]
    rgb = [v * 12.92 if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055 for v in rgb]
    return tuple(math.floor(v * 255 + 0.5) for v in rgb)


def ramps(seed):
    """基準色から、主役・脇役・背景・線の4系統の階調を作る。"""
    chroma, hue = oklch(seed)
    gray = 0 if chroma < 0.02 else 1
    levels = (min(max(chroma, 0.135), 0.19), 0.036, 0.0085, 0.017)
    return [lambda level, c=c: tone(level, gray * c, hue) for c in levels]


def material_roles(seed, dark):
    p, s, n, v = ramps(seed)
    if dark:
        return {
            "primary": p(80), "on_primary": p(20), "container": p(30), "fill": p(55),
            "tonal": s(30), "on_tonal": s(90), "window": n(10), "card": n(12), "bar": n(17),
            "field": n(22), "popup": n(17), "ink": n(90), "ink2": v(80), "line": v(60),
            "line2": v(30),
        }
    return {
        "primary": p(40), "on_primary": p(100), "container": p(90), "fill": p(45),
        "tonal": s(90), "on_tonal": s(10), "window": n(98), "card": n(96), "bar": n(94),
        "field": n(90), "popup": n(94), "ink": n(10), "ink2": v(30), "line": v(50),
        "line2": v(80),
    }


def material_look(r, st):
    """Material Design 3風の配色と形。"""
    ink, window, primary, tonal = r["ink"], r["window"], r["primary"], r["tonal"]
    soft = mix(window, primary, 0.12)
    colors = {
        "Text": ink, "TextDisabled": mix(ink, window, 0.5), "WindowBg": window,
        "ChildBg": r["card"], "PopupBg": r["popup"], "Border": r["line2"],
        "BorderShadow": (0, 0, 0, 0), "FrameBg": r["field"],
        "FrameBgHovered": mix(r["field"], ink, 0.06), "FrameBgActive": mix(r["field"], ink, 0.12),
        "TitleBg": r["bar"], "TitleBgActive": r["container"], "TitleBgCollapsed": r["bar"],
        "MenuBarBg": r["bar"], "ScrollbarBg": window, "ScrollbarGrab": r["line2"],
        "ScrollbarGrabHovered": r["line"], "ScrollbarGrabActive": r["ink2"],
        "CheckMark": primary, "SliderGrab": r["fill"], "SliderGrabActive": primary,
        "Button": tonal, "ButtonHovered": mix(tonal, ink, 0.08),
        "ButtonActive": mix(tonal, ink, 0.16), "Header": tonal, "HeaderHovered": soft,
        "HeaderActive": tonal, "Separator": r["line2"], "SeparatorHovered": primary,
        "SeparatorActive": primary, "ResizeGrip": r["line2"], "ResizeGripHovered": primary,
        "ResizeGripActive": primary, "Tab": window, "TabHovered": soft, "TabActive": primary,
        "TabUnfocused": window, "TabUnfocusedActive": primary, "PlotLines": primary,
        "PlotLinesHovered": primary, "PlotHistogram": r["fill"], "PlotHistogramHovered": primary,
        "TableHeaderBg": r["bar"], "TableBorderStrong": r["line2"],
        "TableBorderLight": r["line2"], "TableRowBgAlt": (*ink, 8),
        "TextSelectedBg": (*primary, 90), "DragDropTarget": primary, "NavHighlight": primary,
        "ModalWindowDimBg": (0, 0, 0, 110),
    }
    track = {
        "FrameBg": tonal, "FrameBgHovered": mix(tonal, ink, 0.06),
        "FrameBgActive": mix(tonal, ink, 0.1),
    }
    box = {
        "FrameBg": window, "FrameBgHovered": mix(window, primary, 0.1),
        "FrameBgActive": mix(window, primary, 0.2), "Border": r["ink2"],
    }
    parts = {
        "mvButton": {
            "Button": primary, "ButtonHovered": mix(primary, r["on_primary"], 0.12),
            "ButtonActive": mix(primary, r["on_primary"], 0.22), "Text": r["on_primary"],
        },
        "mvCheckbox": box, "mvRadioButton": box,
        "mvListbox": {"FrameBgHovered": mix(r["field"], ink, 0.06), "FrameBgActive": tonal},
        "mvCombo": {"Button": r["field"], "ButtonHovered": mix(r["field"], ink, 0.06)},
        "mvSliderInt": track, "mvSliderFloat": track, "mvProgressBar": track,
        "mvKnobFloat": track,
        "mvTab": {"TabActive": tonal, "TabUnfocusedActive": tonal},
        "mvCollapsingHeader": {
            "Header": r["bar"], "HeaderHovered": mix(r["bar"], ink, 0.06),
            "HeaderActive": mix(r["bar"], ink, 0.1),
        },
        "mvLoadingIndicator": {"Button": primary, "ButtonHovered": mix(window, primary, 0.35)},
    }
    slider = {"FrameRounding": (14,), "GrabRounding": (14,), "GrabMinSize": (20,)}
    pad = st["FramePadding"]
    shapes = {
        "mvAll": {
            **spread(st), "TabRounding": (8,),
            "PopupRounding": (min(8, st["WindowRounding"][0]),),
        },
        "mvButton": {"FrameRounding": (20,), "FramePadding": (pad[0] + 6, pad[1])},
        "mvCheckbox": {"FrameBorderSize": (2,), "FrameRounding": (4,)},
        "mvRadioButton": {"FrameBorderSize": (2,)},
        "mvSliderInt": slider, "mvSliderFloat": slider, "mvProgressBar": {"FrameRounding": (14,)},
    }
    return {"mvAll": colors, **parts}, shapes, plot_colors(colors, r["bar"])


def palette_look(c, st):
    """6色からの配色。"""
    bg, frame, button, accent, text, border = (tuple(c[k][:3]) for k in BASE)
    strong = tint(bg, accent, text)
    colors = {
        "Text": text, "TextDisabled": mix(text, bg, 0.45), "WindowBg": bg, "ChildBg": bg,
        "PopupBg": bg, "Border": border, "BorderShadow": (0, 0, 0, 0), "FrameBg": frame,
        "FrameBgHovered": tint(frame, accent, text, 0.2),
        "FrameBgActive": tint(frame, accent, text, 0.35), "TitleBg": bg, "TitleBgActive": strong,
        "TitleBgCollapsed": bg, "MenuBarBg": frame, "ScrollbarBg": mix(bg, frame, 0.5),
        "ScrollbarGrab": mix(frame, text, 0.22), "ScrollbarGrabHovered": mix(frame, text, 0.34),
        "ScrollbarGrabActive": mix(frame, text, 0.46), "CheckMark": accent,
        "SliderGrab": tint(frame, accent, text, 1, 3),
        "SliderGrabActive": tint(frame, accent, text, 1, 2.4), "Button": button,
        "ButtonHovered": tint(button, accent, text, 0.35),
        "ButtonActive": tint(button, accent, text, 0.6), "Header": frame,
        "HeaderHovered": tint(frame, accent, text, 0.3), "HeaderActive": strong,
        "Separator": border, "SeparatorHovered": accent, "SeparatorActive": accent,
        "ResizeGrip": mix(bg, border, 0.7), "ResizeGripHovered": accent,
        "ResizeGripActive": accent, "Tab": frame, "TabHovered": tint(frame, accent, text, 0.4),
        "TabActive": strong, "TabUnfocused": frame, "TabUnfocusedActive": strong,
        "PlotLines": accent, "PlotLinesHovered": accent,
        "PlotHistogram": tint(frame, accent, text, 1, 3), "PlotHistogramHovered": accent,
        "TableHeaderBg": mix(bg, frame, 0.8), "TableBorderStrong": border,
        "TableBorderLight": mix(bg, border, 0.6), "TableRowBgAlt": (*text, 12),
        "TextSelectedBg": (*accent, 110), "DragDropTarget": accent, "NavHighlight": accent,
        "ModalWindowDimBg": (0, 0, 0, 120),
    }
    rows = {"FrameBgHovered": colors["HeaderHovered"], "FrameBgActive": strong}
    return {"mvAll": colors, "mvListbox": rows}, {"mvAll": spread(st)}, plot_colors(colors, frame)


def spread(st):
    frame, window = st["FrameRounding"], st["WindowRounding"]
    return {
        **st, "GrabRounding": frame, "TabRounding": frame, "ChildRounding": window,
        "PopupRounding": window,
    }


def plot_colors(c, frame):
    bg, text, border = c["WindowBg"], c["Text"], c["Border"]
    return {
        "FrameBg": frame, "PlotBg": bg, "PlotBorder": border, "LegendBg": bg,
        "LegendBorder": border, "LegendText": text, "TitleText": text, "InlayText": text,
        "AxisText": text, "AxisGrid": (*text, 50),
    }


def rgb(value):
    """[R, G, B] か "#RRGGBB" を色として読む。"""
    if isinstance(value, str):
        return tuple(int(value.strip().lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
    return tuple(value[:3])


def resolve_theme(theme):
    """YAMLのthemeから、色、形、グラフの色を決める。"""
    material = theme.get("preset") == "material3"
    given = theme.get("styles") or {}
    given = {k: tuple(v) if isinstance(v, list) else (v,) for k, v in given.items()}
    st = {**(MATERIAL_STYLES if material else STYLES), **given}
    current.clear()
    current.update(window=BASE["background"], text=WHITE, accent=BASE["accent"])
    if material:
        dark = bool(theme.get("dark"))
        roles = material_roles(rgb(theme.get("seed") or (103, 80, 164)), dark)
        current.update(window=roles["window"], text=roles["ink"], roles=roles, dark=dark)
        return material_look(roles, st)
    if theme.get("colors"):
        colors = {**BASE, **{k: rgb(v) for k, v in theme["colors"].items()}}
        current.update(window=colors["background"], text=colors["text"], accent=colors["accent"])
        return palette_look(colors, st)
    shapes = spread(st)
    if not st["FrameRounding"][0]:
        del shapes["TabRounding"]
    return {}, {"mvAll": shapes} if given else {}, {}


def apply_theme(theme):
    colors, shapes, plots = resolve_theme(theme)
    if not colors and not shapes:
        return
    with dpg.theme() as item:
        for kind in {**colors, **shapes}:
            with dpg.theme_component(getattr(dpg, kind)):
                for name, color in colors.get(kind, {}).items():
                    dpg.add_theme_color(getattr(dpg, "mvThemeCol_" + name), color)
                if kind == "mvAll":
                    for name, color in plots.items():
                        target = getattr(dpg, "mvPlotCol_" + name)
                        dpg.add_theme_color(target, color, category=dpg.mvThemeCat_Plots)
                for name, value in shapes.get(kind, {}).items():
                    dpg.add_theme_style(getattr(dpg, "mvStyleVar_" + name), *value)
    dpg.bind_theme(item)


def button_look(color, style):
    """ボタンの（通常, 重ねたとき, 押したとき, 文字, 枠線）の色。"""
    window, text, roles = current["window"], current["text"], current.get("roles")
    color, dark = color and rgb(color), current.get("dark")

    def solid(bg, ink):
        return bg, mix(bg, ink, 0.12), mix(bg, ink, 0.22), ink, None

    if style not in ("tonal", "outlined", "text"):
        return solid(color, ink_on(color, WHITE if roles else text))
    if style == "tonal":
        if roles and color:
            hue = oklch(color)[1]
            return solid(tone(30 if dark else 90, 0.07, hue), tone(90 if dark else 10, 0.07, hue))
        if roles:
            return solid(roles["tonal"], roles["on_tonal"])
        bg = mix(window, color or current["accent"], 0.28)
        return solid(bg, ink_on(bg, text))
    if roles:
        key = ramps(color)[0](80 if dark else 40) if color else roles["primary"]
    else:
        key = color or current["accent"]
    ink = key if contrast(key, window) >= 4.5 else text
    border = (roles["line"] if roles else key) if style == "outlined" else None
    return (*window, 0), mix(window, key, 0.12), mix(window, key, 0.22), ink, border


def button_theme(color, hovered, active, text, border):
    with dpg.theme() as theme:
        with dpg.theme_component(dpg.mvButton):
            dpg.add_theme_color(dpg.mvThemeCol_Button, color)
            dpg.add_theme_color(dpg.mvThemeCol_ButtonHovered, hovered)
            dpg.add_theme_color(dpg.mvThemeCol_ButtonActive, active)
            dpg.add_theme_color(dpg.mvThemeCol_Text, text)
            if border:
                dpg.add_theme_color(dpg.mvThemeCol_Border, border)
                dpg.add_theme_color(dpg.mvThemeCol_BorderShadow, (0, 0, 0, 0))
                dpg.add_theme_style(dpg.mvStyleVar_FrameBorderSize, 1)
    return theme


if __name__ == "__main__":
    run(sys.argv[1] if len(sys.argv) > 1 else "ui.yaml")
