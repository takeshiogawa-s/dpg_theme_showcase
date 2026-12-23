"""出力が正しいかを、本物のDear PyGuiで確かめる。

準備:   pip install -r requirements-dev.txt
        python -m playwright install chromium
使い方: python tests/check.py                全テンプレートを確認
        python tests/check.py --write-docs   docs/widgets.md を作り直す

確認すること
  1. index.html と docs/widgets.md が最新か
  2. どのテーマでもテンプレートの中身がはみ出さないか
  3. PythonとYAMLから作った画面で、部品の位置とサイズが同じか
  4. キャンバスの配置と実際の画面のずれが1px以内か

画面のないLinuxでは xvfb-run を使う（apt install xvfb）。
手元のChromeを使うときは、環境変数 CHROME に実行ファイルのパスを入れる。
"""
import json
import os
import runpy
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
# 部品見本はカレンダーなどを縦に積んだもので、余白の広いMaterial 3ではスクロールする
MAY_SCROLL = {"部品の見本"}
# キャンバスでは中身も含めた範囲、Dear PyGuiでは見出しだけの範囲を返す部品
OTHER_RECT = {"menu", "menu_item", "menu_bar", "tab", "collapsing_header", "tree_node"}

RECTS = """i => {
  useTpl(i); sel = null; ui.tab = {}; cam = {x: 0, y: 0, z: 1}; fitted = false; draw();
  const rects = {};
  for (const [id, r] of R) rects[node(id).tag] = [node(id).t, r.x, r.y, r.w, r.h];
  return {name: TPL[i][0], python: codeText(), yaml: textOf('yaml'), rects};
}"""
OVERFLOW = """i => PRE.flatMap(p => {
  useTpl(i); setTheme(() => S.theme = structuredClone(p.t), 1); draw();
  return overflowing().map(tag => p.n + ': ' + tag);
})"""


def child(source, result):
    """別プロセスで画面を作り、数フレーム描いてから部品の位置を書き出す。"""
    import dearpygui.dearpygui as dpg

    def snapshot():
        for _ in range(25):
            dpg.render_dearpygui_frame()
        rects = {}
        for tag in dpg.get_aliases():
            state = dpg.get_item_state(tag)
            if state.get("rect_size"):
                rects[tag] = [*(state.get("rect_min") or (None, None)), *state["rect_size"]]
        Path(result).write_text(json.dumps(rects), encoding="utf-8")

    create_viewport = dpg.create_viewport
    dpg.create_viewport = lambda **kw: create_viewport(**{**kw, "x_pos": 0, "y_pos": 0})
    dpg.start_dearpygui = snapshot
    if source.endswith(".yaml"):
        import dpg_yaml

        dpg_yaml.run(source)
    else:
        runpy.run_path(source, run_name="__main__")


def run_dpg(source):
    result = source.with_name(source.name + ".json")
    command = [sys.executable, __file__, "--child", str(source), str(result)]
    if sys.platform.startswith("linux") and not os.environ.get("DISPLAY"):
        if not shutil.which("xvfb-run"):
            raise SystemExit("画面がありません。xvfb を入れてください（apt install xvfb）")
        command = ["xvfb-run", "-a", "-s", "-screen 0 1400x900x24", *command]
    done = subprocess.run(command, capture_output=True, text=True, timeout=120)
    if done.returncode or not result.exists():
        raise SystemExit(f"{source.name} を実行できません\n{done.stdout}{done.stderr}"[-3000:])
    return json.loads(result.read_text(encoding="utf-8"))


def main():
    from playwright.sync_api import sync_playwright

    import build

    problems = []
    if (ROOT / "index.html").read_text(encoding="utf-8") != build.build():
        problems.append("index.html が古い: python build.py を実行してください")
    with sync_playwright() as p, tempfile.TemporaryDirectory() as folder:
        browser = p.chromium.launch(
            executable_path=os.environ.get("CHROME") or None,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        )
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.on("pageerror", lambda e: problems.append(f"ページのエラー: {e}"))
        page.goto((ROOT / "index.html").as_uri())
        page.wait_for_function("hist.length > 0")
        docs, path = page.evaluate("mdAll()"), ROOT / "docs/widgets.md"
        if "--write-docs" in sys.argv:
            path.write_text(docs, encoding="utf-8", newline="\n")
            print("docs/widgets.md を作り直しました")
            return
        if path.read_text(encoding="utf-8") != docs:
            problems.append("docs/widgets.md が古い: --write-docs を付けて実行してください")
        for i in range(page.evaluate("TPL.length")):
            made = page.evaluate(RECTS, i)
            name, count = made["name"], len(problems)
            if name not in MAY_SCROLL:
                problems += [f"{name}: はみ出し {x}" for x in page.evaluate(OVERFLOW, i)]
            files = {}
            for kind in ("python", "yaml"):
                files[kind] = Path(folder) / f"{i}.{'py' if kind == 'python' else 'yaml'}"
                files[kind].write_text(made[kind], encoding="utf-8")
            real, other = run_dpg(files["python"]), run_dpg(files["yaml"])
            if real != other:
                problems.append(f"{name}: PythonとYAMLで配置が違う")
            for tag, (kind, *rect) in made["rects"].items():
                if tag not in real or kind in OTHER_RECT:
                    continue
                if any(b is not None and abs(a - b) > 1 for a, b in zip(rect, real[tag])):
                    problems.append(f"{name}: {tag} がずれている {rect} / {real[tag]}")
            print("OK" if len(problems) == count else "NG", name)
        browser.close()
    print("\n".join(problems) if problems else "すべて問題ありません")
    sys.exit(bool(problems))


if __name__ == "__main__":
    if sys.argv[1:2] == ["--child"]:
        child(*sys.argv[2:4])
    else:
        main()
