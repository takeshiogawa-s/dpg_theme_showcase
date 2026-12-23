# DPG Designer

[Dear PyGui](https://github.com/hoffstadt/DearPyGui) の画面を、ブラウザ上で組み立てるツールです。部品を並べると、PythonコードかYAMLがその場で出力されます。

![編集画面](docs/screenshot.png)

- WebGLのキャンバスで、Dear PyGuiと同じ規則で配置を計算して表示
- 36種類の部品、17種類のテンプレート、8種類の配色（Material Design 3風を含む）
- 部品を実際に触って確かめる「操作」モード
- 出力したPythonやYAMLを読み込んで編集を再開

## 使い方

`index.html` をブラウザで開くだけです。インストールもサーバーも要りません。WebGL2に対応したブラウザ（Chrome、Edge、Firefox、Safariの最新版）が必要です。

ネット接続が必要なのは、YAMLを「開く」ときだけです（読み取り用の `js-yaml` を取得するため）。

## 出力の種類

| 形式 | 使いどころ |
| --- | --- |
| Python（単体スクリプト） | 1ファイルですぐ動かしたいとき |
| Python（UI定義だけ） | 画面と処理を別ファイルに分けたいとき |
| YAML | 画面を設定ファイルとして持ち、あとから書き換えたいとき |

YAMLは `dpg_yaml.py` で表示します。

```
pip install -r requirements.txt
python dpg_yaml.py examples/pid.yaml
```

自分のプログラムに組み込むときは、`callback` に書いた名前の関数を用意します。

```python
import sys, dpg_yaml

def on_apply(sender, app_data, user_data):
    print("適用")

dpg_yaml.run("examples/pid.yaml", sys.modules[__name__])
```

処理まで書いた例は `examples/pid_app.py` にあります。部品ごとの設定と値の受け取り方は [docs/widgets.md](docs/widgets.md) にまとめています。

## ファイル構成

| 場所 | 内容 |
| --- | --- |
| `index.html` | ツール本体。`build.py` が作るので、直接は編集しない |
| `dpg_yaml.py` | YAMLから画面を作るローダー。ツールの「YAML用ローダー」と同じもの |
| `docs/widgets.md` | 全部品の説明。`src/docs.js` から作る |
| `examples/` | サンプル |
| `build.py` | `src/` と `dpg_yaml.py` をまとめて `index.html` を作る |
| `tests/check.py` | 出力を本物のDear PyGuiで動かして確かめる |

`src/` の中身は次のとおりです。

| ファイル | 内容 |
| --- | --- |
| `page.html` | 画面の骨組みとスタイル |
| `model.js` | 部品の定義、デザインのデータ、履歴 |
| `python.js` | Pythonコードの生成 |
| `theme.js` | 配色の計算 |
| `yaml.js` | YAMLの出力と読み込み |
| `canvas.js` | WebGLの描画と、部品の配置計算 |
| `docs.js` | 部品の説明とMarkdownの生成 |
| `edit.js` | キャンバスの操作、部品の追加と移動 |
| `templates.js` | テンプレート（基本の5種類は `panels.js`） |
| `panels.js` | 部品一覧、階層、プロパティ、コード欄、起動処理 |

## 変更するとき

```
pip install -r requirements-dev.txt
python -m playwright install chromium

python build.py                        # index.html を作り直す
python tests/check.py --write-docs     # docs/widgets.md を作り直す
python tests/check.py                  # 確認する
```

配色の計算は `src/theme.js` と `dpg_yaml.py` の両方にあります。片方を変えたら、もう片方も同じように直してください。ずれていると `tests/check.py` で見つかることがあります。

## 動作確認

Linux上のDear PyGui 2.0.0、2.2、2.3.1で、出力したコードが動くことを確認しています。WindowsとmacOSでは未確認です。

手書きのDear PyGuiコードは読み込めません。編集を再開できるのは、「再編集データを埋め込む」をオンにして出力したPythonと、YAMLだけです。

## 第三者の成果物

[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を参照してください。
