"""src/ と dpg_yaml.py から、1ファイルで動く index.html を作る。

使い方: python build.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
JS_YAML = "https://cdnjs.cloudflare.com/ajax/libs/js-yaml/4.1.0/js-yaml.min.js"
# 後のファイルが前のファイルの関数を使うので、順番には意味がある
SCRIPTS = [
    "model", "python", "theme", "yaml", "canvas", "docs", "LOADER", "edit", "templates", "panels",
]


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def loader_js():
    """dpg_yaml.py を、画面から書き出せるようJavaScriptの文字列にする。"""
    code = read("dpg_yaml.py")
    for bad in ("`", "${", "</script"):
        if bad in code:
            raise SystemExit(f"dpg_yaml.py に {bad} は書けません（index.htmlに埋め込めないため）")
    title = "/* ───── dpg_yaml.py（YAML用ローダー）の本文 ───── */"
    return f"\n{title}\nconst LOADER=String.raw`{code}`;\n"


def build():
    js = "".join(loader_js() if n == "LOADER" else read(f"src/{n}.js") for n in SCRIPTS)
    return (
        read("src/page.html")
        + f'<script async src="{JS_YAML}"></script>\n<script>\n{js}</script>\n</body>\n</html>\n'
    )


if __name__ == "__main__":
    html = build()
    (ROOT / "index.html").write_text(html, encoding="utf-8", newline="\n")
    print(f"index.html を作りました（{len(html.encode('utf-8')) // 1024} KB）")
