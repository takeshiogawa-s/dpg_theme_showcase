"""PID調整（DPG Designerで生成）"""
import math
import os

import dearpygui.dearpygui as dpg


def on_target(sender, app_data, user_data):
    print(sender, app_data)


def on_gain(sender, app_data, user_data):
    print(sender, app_data)


def on_limit(sender, app_data, user_data):
    print(sender, app_data)


def on_cycle(sender, app_data, user_data):
    print(sender, app_data)


def on_windup(sender, app_data, user_data):
    print(sender, app_data)


def on_apply(sender, app_data, user_data):
    print(sender, app_data)


def on_reset(sender, app_data, user_data):
    print(sender, app_data)


def on_emergency(sender, app_data, user_data):
    print(sender, app_data)


JP_FONTS = [
    "C:/Windows/Fonts/meiryo.ttc",
    "C:/Windows/Fonts/YuGothM.ttc",
    "C:/Windows/Fonts/msgothic.ttc",
    "/System/Library/Fonts/ヒラギノ角ゴシック W3.ttc",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf",
]


def setup_font(size=16):
    path = next((p for p in JP_FONTS if os.path.exists(p)), None)
    if path is None:
        print("日本語フォントが見つかりません。JP_FONTS にパスを追加してください。")
        return
    with dpg.font_registry():
        with dpg.font(path, size) as font:
            version = tuple(int(v) for v in dpg.get_dearpygui_version().split(".")[:2])
            if version < (2, 3):  # 2.3以降は文字範囲の指定が不要
                dpg.add_font_range_hint(dpg.mvFontRangeHint_Japanese)
    dpg.bind_font(font)


def apply_theme():
    colors = {
        "mvAll": {
            "Text": (220, 228, 228), "TextDisabled": (122, 129, 129), "WindowBg": (23, 29, 29),
            "ChildBg": (27, 33, 33), "PopupBg": (37, 43, 43), "Border": (60, 73, 74),
            "BorderShadow": (0, 0, 0, 0), "FrameBg": (48, 54, 54), "FrameBgHovered": (58, 64, 64),
            "FrameBgActive": (69, 75, 75), "TitleBg": (37, 43, 43), "TitleBgActive": (0, 79, 83),
            "TitleBgCollapsed": (37, 43, 43), "MenuBarBg": (37, 43, 43),
            "ScrollbarBg": (23, 29, 29), "ScrollbarGrab": (60, 73, 74),
            "ScrollbarGrabHovered": (133, 147, 148), "ScrollbarGrabActive": (186, 201, 202),
            "CheckMark": (28, 219, 229), "SliderGrab": (0, 146, 153),
            "SliderGrabActive": (28, 219, 229), "Button": (46, 76, 77),
            "ButtonHovered": (60, 88, 89), "ButtonActive": (74, 100, 101), "Header": (46, 76, 77),
            "HeaderHovered": (24, 52, 53), "HeaderActive": (46, 76, 77), "Separator": (60, 73, 74),
            "SeparatorHovered": (28, 219, 229), "SeparatorActive": (28, 219, 229),
            "ResizeGrip": (60, 73, 74), "ResizeGripHovered": (28, 219, 229),
            "ResizeGripActive": (28, 219, 229), "Tab": (23, 29, 29), "TabHovered": (24, 52, 53),
            "TabActive": (28, 219, 229), "TabUnfocused": (23, 29, 29),
            "TabUnfocusedActive": (28, 219, 229), "PlotLines": (28, 219, 229),
            "PlotLinesHovered": (28, 219, 229), "PlotHistogram": (0, 146, 153),
            "PlotHistogramHovered": (28, 219, 229), "TableHeaderBg": (37, 43, 43),
            "TableBorderStrong": (60, 73, 74), "TableBorderLight": (60, 73, 74),
            "TableRowBgAlt": (220, 228, 228, 8), "TextSelectedBg": (28, 219, 229, 90),
            "DragDropTarget": (28, 219, 229), "NavHighlight": (28, 219, 229),
            "ModalWindowDimBg": (0, 0, 0, 110),
        },
        "mvButton": {
            "Button": (28, 219, 229), "ButtonHovered": (25, 199, 208),
            "ButtonActive": (22, 183, 191), "Text": (0, 55, 58),
        },
        "mvCheckbox": {
            "FrameBg": (23, 29, 29), "FrameBgHovered": (24, 48, 49), "FrameBgActive": (24, 67, 69),
            "Border": (186, 201, 202),
        },
        "mvSliderFloat": {
            "FrameBg": (46, 76, 77), "FrameBgHovered": (56, 85, 86), "FrameBgActive": (63, 91, 92),
        },
    }
    plot_colors = {
        "FrameBg": (37, 43, 43), "PlotBg": (23, 29, 29), "PlotBorder": (60, 73, 74),
        "LegendBg": (23, 29, 29), "LegendBorder": (60, 73, 74), "LegendText": (220, 228, 228),
        "TitleText": (220, 228, 228), "InlayText": (220, 228, 228), "AxisText": (220, 228, 228),
        "AxisGrid": (220, 228, 228, 50),
    }
    styles = {
        "mvAll": {
            "WindowPadding": (12, 10), "FramePadding": (10, 5), "ItemSpacing": (8, 6),
            "FrameRounding": (4,), "WindowRounding": (12,), "GrabRounding": (4,),
            "TabRounding": (8,), "ChildRounding": (12,), "PopupRounding": (8,),
        },
        "mvButton": {"FrameRounding": (20,), "FramePadding": (16, 5)},
        "mvCheckbox": {"FrameBorderSize": (2,), "FrameRounding": (4,)},
        "mvSliderFloat": {"FrameRounding": (14,), "GrabRounding": (14,), "GrabMinSize": (20,)},
    }
    with dpg.theme() as theme:
        for kind in {**colors, **styles}:
            with dpg.theme_component(getattr(dpg, kind)):
                for name, color in colors.get(kind, {}).items():
                    dpg.add_theme_color(getattr(dpg, "mvThemeCol_" + name), color)
                if kind == "mvAll":
                    for name, color in plot_colors.items():
                        target = getattr(dpg, "mvPlotCol_" + name)
                        dpg.add_theme_color(target, color, category=dpg.mvThemeCat_Plots)
                for name, value in styles.get(kind, {}).items():
                    dpg.add_theme_style(getattr(dpg, "mvStyleVar_" + name), *value)
    dpg.bind_theme(theme)


def button_theme(color, hovered, active, text, border=None):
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


def build_ui():
    xs = [i / 10 for i in range(101)]  # グラフのサンプルデータ

    with dpg.window(label="PID調整", tag="win_main"):
        with dpg.group(horizontal=True):
            with dpg.child_window(tag="pnl_gain", width=300, height=-1):
                dpg.add_separator(label="目標値")
                dpg.add_slider_float(
                    label="目標", tag="sld_target", width=190, default_value=50.0, format="%.1f",
                    callback=on_target,
                )
                dpg.add_separator(label="ゲイン")
                dpg.add_input_float(
                    label="Kp", tag="num_kp", width=190, default_value=1.2, format="%.2f",
                    callback=on_gain,
                )
                dpg.add_input_float(
                    label="Ki", tag="num_ki", width=190, default_value=0.35, format="%.2f",
                    step=0.05, callback=on_gain,
                )
                dpg.add_input_float(
                    label="Kd", tag="num_kd", width=190, default_value=0.08, format="%.2f",
                    step=0.01, callback=on_gain,
                )
                dpg.add_separator(label="制限")
                dpg.add_input_int(
                    label="出力上限 [%]", tag="num_limit", width=150, default_value=100,
                    max_clamped=True, callback=on_limit,
                )
                dpg.add_input_int(
                    label="周期 [ms]", tag="num_cycle", width=150, default_value=10, min_value=1,
                    min_clamped=True, callback=on_cycle,
                )
                dpg.add_checkbox(
                    label="積分の飽和を防ぐ", tag="chk_windup", default_value=True, callback=on_windup,
                )
                dpg.add_spacer(height=6)
                dpg.add_button(label="適用", tag="btn_apply", width=-1, callback=on_apply)
                dpg.add_button(label="初期値に戻す", tag="btn_reset", width=-1, callback=on_reset)
                dpg.add_button(label="出力を停止", tag="btn_emergency", width=-1, callback=on_emergency)
            with dpg.group():
                with dpg.plot(tag="plt_response", width=-1, height=-230, no_title=True):
                    dpg.add_plot_legend()
                    dpg.add_plot_axis(dpg.mvXAxis, label="時間 [s]", tag="plt_response_x")
                    with dpg.plot_axis(dpg.mvYAxis, label="値", tag="plt_response_y"):
                        dpg.add_line_series(
                            xs, [math.sin(x) for x in xs], label="目標値", tag="plt_response_s1",
                        )
                        dpg.add_line_series(
                            xs, [math.sin(x + 1) for x in xs], label="現在値", tag="plt_response_s2",
                        )
                with dpg.plot(tag="plt_output", width=-1, height=-1, no_title=True):
                    dpg.add_plot_legend()
                    dpg.add_plot_axis(dpg.mvXAxis, label="時間 [s]", tag="plt_output_x")
                    with dpg.plot_axis(dpg.mvYAxis, label="操作量 [%]", tag="plt_output_y"):
                        dpg.add_line_series(
                            xs, [math.sin(x) for x in xs], label="出力", tag="plt_output_s1",
                        )

    dpg.bind_item_theme(
        "btn_reset",
        button_theme((23, 29, 29, 0), (24, 52, 53), (24, 71, 73), (28, 219, 229), (133, 147, 148)),
    )
    dpg.bind_item_theme(
        "btn_emergency", button_theme((158, 48, 52), (170, 73, 76), (179, 94, 97), (255, 255, 255)),
    )


def main():
    dpg.create_context()
    setup_font()
    apply_theme()
    build_ui()
    dpg.create_viewport(title="PID調整", width=1060, height=660, clear_color=(15, 20, 21, 255))
    dpg.setup_dearpygui()
    dpg.show_viewport()
    dpg.set_primary_window("win_main", True)
    dpg.start_dearpygui()
    dpg.destroy_context()


if __name__ == "__main__":
    main()

# 再編集用データ（DPG Designerの「開く」で読み込めます）
# dpg-designer:v1:eyJ2IjoxLCJ2cCI6eyJ0aXRsZSI6IlBJROiqv+aVtCIsIndpZHRoIjoxMDYwLCJoZWlnaHQiOjY2MCwiY2xlYXIiOlsxNSwyMCwyMV0sInJlc2l6YWJsZSI6dHJ1ZX0sImZvbnQiOnsibW9kZSI6ImpwIiwic2l6ZSI6MTZ9LCJ0aGVtZSI6eyJtIjoibTMiLCJzZWVkIjpbMCwxMDUsMTEwXSwiZGFyayI6dHJ1ZSwiYyI6e30sInMiOnt9fSwib3B0Ijp7Im1vZGUiOiJzY3JpcHQiLCJsb29wIjpmYWxzZSwiZW1iZWQiOnRydWV9LCJyb290IjpbeyJ0Ijoid2luZG93IiwiZyI6Indpbl9tYWluIiwicCI6eyJsYWJlbCI6IlBJROiqv+aVtCIsIndpZHRoIjoxMDYwLCJoZWlnaHQiOjY2MCwicG9zIjpbMCwwXSwicHJpbWFyeSI6dHJ1ZX0sImMiOlt7InQiOiJncm91cCIsImciOiJncm91cF8xIiwicCI6eyJob3Jpem9udGFsIjp0cnVlfSwiYyI6W3sidCI6ImNoaWxkX3dpbmRvdyIsImciOiJwbmxfZ2FpbiIsInAiOnsid2lkdGgiOjMwMCwiaGVpZ2h0IjotMX0sImMiOlt7InQiOiJzZXBhcmF0b3IiLCJnIjoic2VwYXJhdG9yXzEiLCJwIjp7ImxhYmVsIjoi55uu5qiZ5YCkIn19LHsidCI6InNsaWRlcl9mbG9hdCIsImciOiJzbGRfdGFyZ2V0IiwicCI6eyJsYWJlbCI6IuebruaomSIsIndpZHRoIjoxOTAsImRlZmF1bHRfdmFsdWUiOjUwLCJtYXhfdmFsdWUiOjEwMCwiZm9ybWF0IjoiJS4xZiIsImNhbGxiYWNrIjoib25fdGFyZ2V0In19LHsidCI6InNlcGFyYXRvciIsImciOiJzZXBhcmF0b3JfMiIsInAiOnsibGFiZWwiOiLjgrLjgqTjg7MifX0seyJ0IjoiaW5wdXRfZmxvYXQiLCJnIjoibnVtX2twIiwicCI6eyJsYWJlbCI6IktwIiwid2lkdGgiOjE5MCwiZGVmYXVsdF92YWx1ZSI6MS4yLCJzdGVwIjowLjEsImZvcm1hdCI6IiUuMmYiLCJjYWxsYmFjayI6Im9uX2dhaW4ifX0seyJ0IjoiaW5wdXRfZmxvYXQiLCJnIjoibnVtX2tpIiwicCI6eyJsYWJlbCI6IktpIiwid2lkdGgiOjE5MCwiZGVmYXVsdF92YWx1ZSI6MC4zNSwic3RlcCI6MC4wNSwiZm9ybWF0IjoiJS4yZiIsImNhbGxiYWNrIjoib25fZ2FpbiJ9fSx7InQiOiJpbnB1dF9mbG9hdCIsImciOiJudW1fa2QiLCJwIjp7ImxhYmVsIjoiS2QiLCJ3aWR0aCI6MTkwLCJkZWZhdWx0X3ZhbHVlIjowLjA4LCJzdGVwIjowLjAxLCJmb3JtYXQiOiIlLjJmIiwiY2FsbGJhY2siOiJvbl9nYWluIn19LHsidCI6InNlcGFyYXRvciIsImciOiJzZXBhcmF0b3JfMyIsInAiOnsibGFiZWwiOiLliLbpmZAifX0seyJ0IjoiaW5wdXRfaW50IiwiZyI6Im51bV9saW1pdCIsInAiOnsibGFiZWwiOiLlh7rlipvkuIrpmZAgWyVdIiwid2lkdGgiOjE1MCwiZGVmYXVsdF92YWx1ZSI6MTAwLCJtYXhfdmFsdWUiOjEwMCwibWF4X2NsYW1wZWQiOnRydWUsImNhbGxiYWNrIjoib25fbGltaXQifX0seyJ0IjoiaW5wdXRfaW50IiwiZyI6Im51bV9jeWNsZSIsInAiOnsibGFiZWwiOiLlkajmnJ8gW21zXSIsIndpZHRoIjoxNTAsImRlZmF1bHRfdmFsdWUiOjEwLCJtaW5fdmFsdWUiOjEsIm1pbl9jbGFtcGVkIjp0cnVlLCJjYWxsYmFjayI6Im9uX2N5Y2xlIn19LHsidCI6ImNoZWNrYm94IiwiZyI6ImNoa193aW5kdXAiLCJwIjp7ImxhYmVsIjoi56mN5YiG44Gu6aO95ZKM44KS6Ziy44GQIiwiZGVmYXVsdF92YWx1ZSI6dHJ1ZSwiY2FsbGJhY2siOiJvbl93aW5kdXAifX0seyJ0Ijoic3BhY2VyIiwiZyI6InNwYWNlcl8xIiwicCI6eyJoZWlnaHQiOjZ9fSx7InQiOiJidXR0b24iLCJnIjoiYnRuX2FwcGx5IiwicCI6eyJsYWJlbCI6IumBqeeUqCIsImNhbGxiYWNrIjoib25fYXBwbHkiLCJ3aWR0aCI6LTF9fSx7InQiOiJidXR0b24iLCJnIjoiYnRuX3Jlc2V0IiwicCI6eyJsYWJlbCI6IuWIneacn+WApOOBq+aIu+OBmSIsImNhbGxiYWNrIjoib25fcmVzZXQiLCJ3aWR0aCI6LTEsIl92YXJpYW50Ijoib3V0bGluZWQifX0seyJ0IjoiYnV0dG9uIiwiZyI6ImJ0bl9lbWVyZ2VuY3kiLCJwIjp7ImxhYmVsIjoi5Ye65Yqb44KS5YGc5q2iIiwiY2FsbGJhY2siOiJvbl9lbWVyZ2VuY3kiLCJ3aWR0aCI6LTEsIl9jb2xvciI6WzE1OCw0OCw1Ml19fV19LHsidCI6Imdyb3VwIiwiZyI6Imdyb3VwXzIiLCJwIjp7Imhvcml6b250YWwiOmZhbHNlfSwiYyI6W3sidCI6InBsb3QiLCJnIjoicGx0X3Jlc3BvbnNlIiwicCI6eyJsYWJlbCI6IiIsImhlaWdodCI6LTIzMCwid2lkdGgiOi0xLCJfeCI6IuaZgumWkyBbc10iLCJfeSI6IuWApCIsIl9zZXJpZXMiOlsi55uu5qiZ5YCkIiwi54++5Zyo5YCkIl0sIl9raW5kIjoibGluZSIsIl9sZWdlbmQiOnRydWUsIm5vX3RpdGxlIjp0cnVlfX0seyJ0IjoicGxvdCIsImciOiJwbHRfb3V0cHV0IiwicCI6eyJsYWJlbCI6IiIsImhlaWdodCI6LTEsIndpZHRoIjotMSwiX3giOiLmmYLplpMgW3NdIiwiX3kiOiLmk43kvZzph48gWyVdIiwiX3NlcmllcyI6WyLlh7rlipsiXSwiX2tpbmQiOiJsaW5lIiwiX2xlZ2VuZCI6dHJ1ZSwibm9fdGl0bGUiOnRydWV9fV19XX1dfV19
