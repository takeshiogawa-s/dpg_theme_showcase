# DPG Designer 部品の説明

DPG Designerで使える36種類の部品について、用途、設定、値の受け取り方、例をまとめたものです。動作はDear PyGui 2.3.1で確認しています。

## 部品の一覧

| 分類 | 部品 | 種類名 | 用途 |
| --- | --- | --- | --- |
| 入れもの | [ウィンドウ](#window) | `window` | 部品を載せる土台。すべての部品はウィンドウの中に置く |
| 入れもの | [子ウィンドウ](#child_window) | `child_window` | ウィンドウの中に作る、枠付きのスクロール領域 |
| 入れもの | [グループ](#group) | `group` | 部品をまとめる見えない枠。横並びを作るのに使う |
| 入れもの | [タブバー](#tab_bar) | `tab_bar` | タブを並べる帯。中にはタブだけを入れる |
| 入れもの | [タブ](#tab) | `tab` | タブ1枚。タブバーの中に置き、部品を入れる |
| 入れもの | [折りたたみ](#collapsing_header) | `collapsing_header` | クリックで開閉する、幅いっぱいの見出し |
| 入れもの | [ツリー](#tree_node) | `tree_node` | 字下げ付きで開閉する、階層表示用の項目 |
| 操作 | [ボタン](#button) | `button` | 押すと処理を実行する |
| 操作 | [チェックボックス](#checkbox) | `checkbox` | オンとオフを切り替える |
| 操作 | [ラジオボタン](#radio_button) | `radio_button` | 並んだ選択肢から1つを選ぶ |
| 操作 | [コンボボックス](#combo) | `combo` | クリックで開く一覧から1つを選ぶ |
| 操作 | [リストボックス](#listbox) | `listbox` | 常に開いた一覧から1つを選ぶ |
| 操作 | [選択行](#selectable) | `selectable` | クリックで選択状態が切り替わる行 |
| 入力 | [テキスト入力](#input_text) | `input_text` | 文字を入力する欄。複数行にするとログ表示にも使える |
| 入力 | [整数入力](#input_int) | `input_int` | 整数を入力する欄。＋と−のボタン付き |
| 入力 | [小数入力](#input_float) | `input_float` | 小数を入力する欄。＋と−のボタン付き |
| 入力 | [スライダー（整数）](#slider_int) | `slider_int` | つまみを動かして整数を選ぶ |
| 入力 | [スライダー（小数）](#slider_float) | `slider_float` | つまみを動かして小数を選ぶ |
| 入力 | [ドラッグ（整数）](#drag_int) | `drag_int` | 左右にドラッグして整数を増減する |
| 入力 | [ドラッグ（小数）](#drag_float) | `drag_float` | 左右にドラッグして小数を増減する |
| 入力 | [つまみ](#knob_float) | `knob_float` | 回転するつまみで小数を選ぶ |
| 入力 | [色の入力](#color_edit) | `color_edit` | 色を数値で入力する欄。見本を押すとピッカーが開く |
| 入力 | [カラーピッカー](#color_picker) | `color_picker` | 色を面から選ぶ大きなパネル |
| 入力 | [カレンダー](#date_picker) | `date_picker` | カレンダーから日付を選ぶ |
| 表示 | [テキスト](#text) | `text` | 文字を表示する |
| 表示 | [進捗バー](#progress_bar) | `progress_bar` | 処理の進み具合を棒で示す |
| 表示 | [グラフ](#plot) | `plot` | 軸と凡例の付いたグラフ。折れ線、散布図、棒に対応 |
| 表示 | [簡易グラフ](#simple_plot) | `simple_plot` | 軸のない小さなグラフ |
| 表示 | [表](#table) | `table` | 列と行で並べた表 |
| 表示 | [画像](#image) | `image` | 画像ファイルやカメラ映像を表示する |
| 表示 | [区切り線](#separator) | `separator` | 横の区切り線。文字も入れられる |
| 表示 | [余白](#spacer) | `spacer` | 何も表示しない余白 |
| 表示 | [読み込み中](#loading_indicator) | `loading_indicator` | 処理中を示す、回り続ける印 |
| メニュー | [メニューバー](#menu_bar) | `menu_bar` | ウィンドウの上端に付くメニューの帯 |
| メニュー | [メニュー](#menu) | `menu` | クリックで開くメニュー。項目や別のメニューを入れる |
| メニュー | [メニュー項目](#menu_item) | `menu_item` | メニューの中の1項目 |

## すべての部品に共通すること

### 共通の設定

| 画面の項目 | キー | 内容 |
| --- | --- | --- |
| タグ | `tag` | 部品を区別する名前。画面全体で重複できない。値の取得や変更に使う |
| 位置、座標で固定 | `pos` | 親ウィンドウの左上から測った `[X, Y]`。書かなければ上から順に自動で並ぶ |
| 表示 | `show` | `false` にすると、作るが表示しない。`dpg.show_item(タグ)` で表示する |
| ツールチップ | `tooltip` | カーソルを重ねたときに出る説明。YAMLだけのキーで、Pythonでは `dpg.tooltip` になる |

ツールチップを付けられるのは、「操作」と「入力」の部品（カラーピッカーとカレンダーを除く）、テキスト、進捗バー、画像、簡易グラフです。

「キー」はYAMLで書くときの名前です。ほとんどはPythonの引数名と同じですが、`series` や `columns` のように、Pythonでは書き方が変わるものもあります。違いはそれぞれの例で確認できます。

### 値の取得と変更

```python
value = dpg.get_value("sld_gain")            # 今の値を読む
dpg.set_value("lbl_result", "24.8 µm")       # 値を変える（コールバックは呼ばれない）
dpg.configure_item("btn_start", label="再開")  # ラベルや幅などの設定を変える
```

### コールバック

操作されると、`callback` に書いた関数が3つの引数で呼ばれます。

```python
def on_gain(sender, app_data, user_data):
    # sender: 操作された部品のタグ
    # app_data: 新しい値（部品ごとの内容は「値の受け取り方」を参照）
    print(sender, app_data)
```

### 幅の決まり

- 正の数: その幅（px）になります。ラベルは幅に含まれず、右側に付きます。
- `0`: 部品ごとの標準の幅になります。
- `-1`: 残りの幅いっぱいに広がります。ラベルは右端からはみ出して見えなくなるので、空にしてください。

### YAMLの全体の形

```yaml
dpg_designer: 1

viewport:
  title: 計測アプリ
  width: 1000
  height: 640

font:
  japanese: true
  size: 18

windows:
  - type: window
    tag: win_main
    label: 計測
    pos: [20, 20]
    width: 360
    height: 240
    children:
      - type: button
        tag: btn_start
        label: 開始
        callback: on_start
```

`children` を持てるのは「入れもの」の部品と、メニューバー、メニューです。`dpg_yaml.py`（DPG Designerの「YAML用ローダー」）で読み込むと画面になります。

### テーマ（YAML）

`theme` を書かなければ、Dear PyGuiの標準の見た目になります。Material Design 3風にするには、`preset` と基準色 `seed` を指定します。色は `[R, G, B]` か `"#RRGGBB"` で書けます。

```yaml
theme:
  preset: material3
  seed: [103, 80, 164]
  dark: false
```

配色を自分で決めるときは、6色を指定します。残りの色は、文字が読める濃さになるように自動で決まります。`styles` は、角丸や余白を変えたいときだけ書きます。

```yaml
theme:
  colors:
    background: [28, 30, 33]
    frame: [46, 50, 55]
    button: [60, 66, 72]
    accent: [232, 112, 48]
    text: [232, 234, 236]
    border: [70, 75, 81]
  styles:
    FrameRounding: 3
    ItemSpacing: [8, 6]
```

## 入れもの

<a id="window"></a>

### ウィンドウ（`window`）

部品を載せる土台。すべての部品はウィンドウの中に置く。

複数並べると、利用者が動かしたり重ねたりできる画面になります。1画面だけのアプリなら「画面全体に固定」をオンにすると、タイトルバーが消えて画面サイズに追従します。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | タイトルバーの文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` は100 |
| 高さ | `height` | 整数 | `0` | 高さ（px）。`0` は100 |
| 画面全体に固定 | `primary` | `true` / `false` | `false` | 画面いっぱいに広げて固定する（Pythonでは `dpg.set_primary_window`）。1つだけ指定できる |
| タイトルバーなし | `no_title_bar` | `true` / `false` | `false` | タイトルバーを隠す |
| サイズ変更不可 | `no_resize` | `true` / `false` | `false` | 利用者がサイズを変えられないようにする |
| 移動不可 | `no_move` | `true` / `false` | `false` | 利用者が動かせないようにする |
| 閉じるボタンなし | `no_close` | `true` / `false` | `false` | ×ボタンを隠す |
| 折りたたみなし | `no_collapse` | `true` / `false` | `false` | 折りたたみの三角ボタンを隠す |
| スクロールバーなし | `no_scrollbar` | `true` / `false` | `false` | スクロールバーを隠す。ホイールでのスクロールはできる |
| モーダル | `modal` | `true` / `false` | `false` | 開いている間、ほかのウィンドウを操作できなくする |
| 閉じたとき | `on_close` | 関数名 | なし | ×で閉じられたときに呼ぶ関数の名前 |

**値の受け取り方**

値はありません。`on_close` の `app_data` は `None` です。

**注意点**

- ×で閉じても削除はされず、非表示になるだけです。`dpg.show_item(タグ)` で再び開けます。
- `primary` をオンにすると、位置とサイズの指定は使われません。

**例（Python）**

```python
with dpg.window(label="計測", tag="win_main", width=360, height=240, pos=(20, 20)):
    dpg.add_text(tag="lbl_ready", default_value="準備完了")
```

**例（YAML）**

```yaml
- type: window
  tag: win_main
  label: 計測
  pos: [20, 20]
  width: 360
  height: 240
  children:
    - type: text
      tag: lbl_ready
      default_value: 準備完了
```

<a id="child_window"></a>

### 子ウィンドウ（`child_window`）

ウィンドウの中に作る、枠付きのスクロール領域。

左に設定、右に結果、のように画面を区切るときに使います。横に並べたグループの中に2つ入れると左右分割になります。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` と `-1` は残りの幅いっぱい |
| 高さ | `height` | 整数 | `0` | 高さ（px）。`0` と `-1` は残りの高さいっぱい |
| 枠線 | `border` | `true` / `false` | `true` | 枠線を描く。オフにすると内側の余白もなくなる |
| スクロールバーなし | `no_scrollbar` | `true` / `false` | `false` | スクロールバーを隠す。ホイールでのスクロールはできる |

**値の受け取り方**

値はありません。

**注意点**

- メニューバーを入れると、出力コードに `menubar=True` が付きます。これがないとメニューは表示されません。

**例（Python）**

```python
with dpg.child_window(tag="pnl_left", width=240, height=-1):
    dpg.add_text(tag="lbl_port", default_value="接続設定")
```

**例（YAML）**

```yaml
- type: child_window
  tag: pnl_left
  width: 240
  height: -1
  children:
    - type: text
      tag: lbl_port
      default_value: 接続設定
```

<a id="group"></a>

### グループ（`group`）

部品をまとめる見えない枠。横並びを作るのに使う。

横に並べるときの基本の部品です。キャンバスで部品の右側に別の部品を落とすと、自動で作られます。グループごと `show` を切り替えると、まとめて表示・非表示にできます。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 横に並べる | `horizontal` | `true` / `false` | `false` | オンで横並び、オフで縦並び |
| 横の間隔 | `horizontal_spacing` | 整数 | `-1` | 横並びの間隔（px）。`-1` は標準の間隔 |

**値の受け取り方**

値はありません。

**注意点**

- 横並びの中に区切り線を入れると、Dear PyGuiの配置が崩れることがあります。

**例（Python）**

```python
with dpg.group(horizontal=True):
    dpg.add_button(label="OK", tag="btn_ok", width=90)
    dpg.add_button(label="キャンセル", tag="btn_cancel", width=90)
```

**例（YAML）**

```yaml
- type: group
  horizontal: true
  children:
    - type: button
      tag: btn_ok
      label: OK
      width: 90
    - type: button
      tag: btn_cancel
      label: キャンセル
      width: 90
```

<a id="tab_bar"></a>

### タブバー（`tab_bar`）

タブを並べる帯。中にはタブだけを入れる。

設定項目が多いときに、分類ごとに切り替えて表示します。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 並べ替え可 | `reorderable` | `true` / `false` | `false` | 利用者がタブをドラッグして並べ替えられるようにする |
| コールバック | `callback` | 関数名 | なし | タブが切り替わったときに呼ぶ関数の名前 |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は、選ばれているタブのタグです。`dpg.set_value(タグ, "tab_scale")` でタブを切り替えられます。

**注意点**

- タブに `tag` がないと、`app_data` は数値のIDになります。コールバックを付けると、出力コードにはタブの `tag` も書かれます。

**例（Python）**

```python
with dpg.tab_bar(tag="tabs_main", callback=on_tab):
    with dpg.tab(label="撮影", tag="tab_capture"):
        dpg.add_text(tag="lbl_a", default_value="撮影の設定")
    with dpg.tab(label="校正", tag="tab_scale"):
        dpg.add_text(tag="lbl_b", default_value="校正の設定")
```

**例（YAML）**

```yaml
- type: tab_bar
  tag: tabs_main
  callback: on_tab
  children:
    - type: tab
      tag: tab_capture
      label: 撮影
      children:
        - type: text
          tag: lbl_a
          default_value: 撮影の設定
    - type: tab
      tag: tab_scale
      label: 校正
      children:
        - type: text
          tag: lbl_b
          default_value: 校正の設定
```

<a id="tab"></a>

### タブ（`tab`）

タブ1枚。タブバーの中に置き、部品を入れる。

見出しと、その中身を表します。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | タブの見出し |
| 閉じるボタン | `closable` | `true` / `false` | `false` | ×ボタンを付ける。押すと非表示になる |

**値の受け取り方**

値はありません。どのタブが選ばれているかは、親のタブバーから取得します。

**注意点**

- タブバーの直下にしか置けません。
- ×で閉じても非表示になるだけで、`dpg.show_item(タグ)` で戻せます。

**例（Python）**

```python
with dpg.tab_bar():
    with dpg.tab(label="撮影", tag="tab_capture"):
        dpg.add_checkbox(label="自動露光", tag="chk_auto")
```

**例（YAML）**

```yaml
- type: tab_bar
  children:
    - type: tab
      tag: tab_capture
      label: 撮影
      children:
        - type: checkbox
          tag: chk_auto
          label: 自動露光
```

<a id="collapsing_header"></a>

### 折りたたみ（`collapsing_header`）

クリックで開閉する、幅いっぱいの見出し。

縦に長い設定画面を分類ごとに畳みたいときに向きます。中の部品は字下げされません。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 見出しの文字 |
| 最初から開く | `default_open` | `true` / `false` | `false` | 最初から開いた状態にする |
| 閉じるボタン | `closable` | `true` / `false` | `false` | ×ボタンを付ける。押すと非表示になる |

**値の受け取り方**

`dpg.get_value(タグ)` は、開いていれば `True` です。`dpg.set_value(タグ, True)` で開けます。コールバックはありません。

**注意点**

- ×で閉じると、中身ごと非表示になります。

**例（Python）**

```python
with dpg.collapsing_header(label="表示", tag="hdr_display", default_open=True):
    dpg.add_checkbox(label="グリッドを表示", tag="chk_grid", default_value=True)
```

**例（YAML）**

```yaml
- type: collapsing_header
  tag: hdr_display
  label: 表示
  default_open: true
  children:
    - type: checkbox
      tag: chk_grid
      label: グリッドを表示
      default_value: true
```

<a id="tree_node"></a>

### ツリー（`tree_node`）

字下げ付きで開閉する、階層表示用の項目。

ファイル一覧や機器の構成のような入れ子のデータに向きます。中に別のツリーを入れると、さらに深い階層を作れます。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 項目の文字 |
| 最初から開く | `default_open` | `true` / `false` | `false` | 最初から開いた状態にする |

**値の受け取り方**

`dpg.get_value(タグ)` は、開いていれば `True` です。コールバックはありません。

**例（Python）**

```python
with dpg.tree_node(label="カメラ 1", tag="tree_device", default_open=True):
    dpg.add_text(tag="lbl_serial", default_value="S/N 0001")
```

**例（YAML）**

```yaml
- type: tree_node
  tag: tree_device
  label: カメラ 1
  default_open: true
  children:
    - type: text
      tag: lbl_serial
      default_value: S/N 0001
```

## 操作

<a id="button"></a>

### ボタン（`button`）

押すと処理を実行する。

開始、停止、保存など、1回きりの動作に使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` は文字に合わせる、`-1` は残りの幅いっぱい |
| 高さ | `height` | 整数 | `0` | 高さ（px）。`0` は文字に合わせる |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| ボタン色 | `button_color` | `[R, G, B]`（0〜255） | なし | ボタンの色。文字の色と、カーソルを重ねたときや押したときの色は自動で決まる（Pythonでは専用のテーマを作る） |
| 見た目 | `button_style` | `tonal` / `outlined` / `text` | なし | 塗り方。`tonal` は淡い塗り、`outlined` は枠線、`text` は文字だけ。指定しなければ普通の塗り（Pythonでは専用のテーマを作る） |
| 小さく | `small` | `true` / `false` | `false` | 上下の余白をなくして、文章の行に収まる高さにする |
| 矢印ボタン | `arrow` | `true` / `false` | `false` | 文字の代わりに矢印を表示する |
| 矢印の向き | `direction` | `left` / `right` / `up` / `down` | `left` | 矢印の向き。`arrow` がオンのときだけ使う |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

値はなく、`app_data` は `None` です。どのボタンが押されたかは `sender`（タグ）で分かります。

**注意点**

- 目立たせたい操作を塗り、補助的な操作をトーンや枠線、控えめな操作を文字だけにすると、優先順位が伝わりやすくなります。
- `small` と `arrow` のボタンでは、幅と高さの指定は使われません。
- 時間のかかる処理をコールバックに直接書くと、その間ほかのコールバックが待たされます。長い処理は別スレッドに分けてください。

**例（Python）**

```python
dpg.add_button(label="開始", tag="btn_start", width=120, callback=on_start)
```

**例（YAML）**

```yaml
- type: button
  tag: btn_start
  label: 開始
  width: 120
  callback: on_start
```

<a id="checkbox"></a>

### チェックボックス（`checkbox`）

オンとオフを切り替える。

機能の有効・無効など、2択の設定に使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 初期値 | `default_value` | `true` / `false` | `false` | 最初の値 |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は`True` か `False`です。

**例（Python）**

```python
dpg.add_checkbox(label="自動露光", tag="chk_auto", default_value=True, callback=on_auto)
```

**例（YAML）**

```yaml
- type: checkbox
  tag: chk_auto
  label: 自動露光
  default_value: true
  callback: on_auto
```

<a id="radio_button"></a>

### ラジオボタン（`radio_button`）

並んだ選択肢から1つを選ぶ。

選択肢が2〜5個ほどで、すべて見えていてほしいときに向きます。多いときはコンボボックスを使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 項目 | `items` | 文字列のリスト | なし | 選択肢の一覧 |
| 初期値 | `default_value` | 文字列 | なし | 最初に選ばれている項目。`items` の文字と同じものを書く |
| 横に並べる | `horizontal` | `true` / `false` | `false` | 横に並べる |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は選ばれた項目の文字列です。

**注意点**

- ラベルは表示されません。見出しが必要なら、上にテキストを置いてください。

**例（Python）**

```python
dpg.add_radio_button(
    tag="rad_depth", items=["8 bit", "12 bit"], default_value="8 bit", horizontal=True,
    callback=on_depth,
)
```

**例（YAML）**

```yaml
- type: radio_button
  tag: rad_depth
  items: ["8 bit", "12 bit"]
  default_value: "8 bit"
  horizontal: true
  callback: on_depth
```

<a id="combo"></a>

### コンボボックス（`combo`）

クリックで開く一覧から1つを選ぶ。

選択肢が多いときや、場所を取りたくないときに使います。COMポートや倍率の選択などです。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 項目 | `items` | 文字列のリスト | なし | 選択肢の一覧 |
| 初期値 | `default_value` | 文字列 | なし | 最初に選ばれている項目。空なら未選択 |
| 矢印なし | `no_arrow_button` | `true` / `false` | `false` | 右端の矢印ボタンを隠す |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は選ばれた項目の文字列です。未選択なら空文字です。

**注意点**

- 実行中に選択肢を変えるには `dpg.configure_item(タグ, items=[...])` を使います。
- 数字の選択肢も文字列で返るので、計算に使うときは `int()` などで変換してください。

**例（Python）**

```python
dpg.add_combo(
    label="通信速度", tag="cmb_baud", width=160, items=["9600", "115200", "921600"],
    default_value="115200", callback=on_baud,
)
```

**例（YAML）**

```yaml
- type: combo
  tag: cmb_baud
  label: 通信速度
  width: 160
  items: ["9600", "115200", "921600"]
  default_value: "115200"
  callback: on_baud
```

<a id="listbox"></a>

### リストボックス（`listbox`）

常に開いた一覧から1つを選ぶ。

ファイルや測定データの一覧など、候補を見比べながら選ぶときに使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 項目 | `items` | 文字列のリスト | なし | 選択肢の一覧 |
| 初期値 | `default_value` | 文字列 | なし | 最初に選ばれている項目 |
| 表示行数 | `num_items` | 整数 | `3` | 一度に見える行数。超えた分はスクロールする |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は選ばれた項目の文字列です。

**注意点**

- 複数選択はできません。必要なら選択行を並べて作ります。
- 実行中に一覧を変えるには `dpg.configure_item(タグ, items=[...])` を使います。

**例（Python）**

```python
dpg.add_listbox(
    label="測定データ", tag="lst_files", width=200,
    items=["sample_01", "sample_02", "sample_03"], default_value="sample_01",
    callback=on_file,
)
```

**例（YAML）**

```yaml
- type: listbox
  tag: lst_files
  label: 測定データ
  width: 200
  items: [sample_01, sample_02, sample_03]
  default_value: sample_01
  callback: on_file
```

<a id="selectable"></a>

### 選択行（`selectable`）

クリックで選択状態が切り替わる行。

自作の一覧や、複数選択できるリストを作るときに使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 選択状態 | `default_value` | `true` / `false` | `false` | 最初から選択された状態にする |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は選択されていれば `True`です。

**注意点**

- ほかの行の選択は自動では外れません。1つだけ選ばせたいときは、コールバックで残りを `dpg.set_value(タグ, False)` にします。
- 幅は親の幅いっぱいに広がります。

**例（Python）**

```python
dpg.add_selectable(label="CH1  温度", tag="row_ch1", default_value=True, callback=on_row)
```

**例（YAML）**

```yaml
- type: selectable
  tag: row_ch1
  label: CH1  温度
  default_value: true
  callback: on_row
```

## 入力

<a id="input_text"></a>

### テキスト入力（`input_text`）

文字を入力する欄。複数行にするとログ表示にも使える。

名前、保存先、コマンドの入力に使います。「複数行」と「読み取り専用」を組み合わせると、コピーできるログ欄になります。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 高さ | `height` | 整数 | `0` | 高さ（px）。`multiline` がオンのときだけ使う。`0` は約8行分 |
| 初期値 | `default_value` | 文字列（改行可） | なし | 最初から入っている文字 |
| ヒント | `hint` | 文字列 | なし | 空のときに薄く表示する案内文 |
| 複数行 | `multiline` | `true` / `false` | `false` | 改行を入力できるようにする |
| 読み取り専用 | `readonly` | `true` / `false` | `false` | 書き換えられないようにする。選択とコピーはできる |
| パスワード | `password` | `true` / `false` | `false` | 入力した文字を `*` で隠す |
| Enterで確定 | `on_enter` | `true` / `false` | `false` | Enterを押したときだけコールバックを呼ぶ。オフなら1文字ごとに呼ぶ |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は入力された文字列です。

**注意点**

- `hint` は複数行のときには表示されません。
- ログを足すときは `dpg.set_value(タグ, dpg.get_value(タグ) + "\n" + 行)` とします。

**例（Python）**

```python
dpg.add_input_text(
    label="コマンド", tag="txt_command", width=240, hint="例: READ?", on_enter=True,
    callback=on_command,
)
```

**例（YAML）**

```yaml
- type: input_text
  tag: txt_command
  label: コマンド
  width: 240
  hint: "例: READ?"
  on_enter: true
  callback: on_command
```

<a id="input_int"></a>

### 整数入力（`input_int`）

整数を入力する欄。＋と−のボタン付き。

回数や番号など、正確な整数を入れる設定に使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 初期値 | `default_value` | 整数 | `0` | 最初の値 |
| 最小 | `min_value` | 整数 | `0` | 最小値。`min_clamped` がオンのときだけ効く |
| 最大 | `max_value` | 整数 | `100` | 最大値。`max_clamped` がオンのときだけ効く |
| 増減幅 | `step` | 整数 | `1` | ＋と−のボタンで変わる量。`0` にするとボタンが消える |
| 最小で制限 | `min_clamped` | `true` / `false` | `false` | 最小値より小さい入力を最小値に直す |
| 最大で制限 | `max_clamped` | `true` / `false` | `false` | 最大値より大きい入力を最大値に直す |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は整数（`int`）です。

**注意点**

- `min_clamped` と `max_clamped` は入力した値を直すもので、`default_value` は直しません。初期値は範囲内にしてください。

**例（Python）**

```python
dpg.add_input_int(
    label="平均回数", tag="num_average", width=160, default_value=8, min_value=1,
    max_value=64, min_clamped=True, max_clamped=True, callback=on_average,
)
```

**例（YAML）**

```yaml
- type: input_int
  tag: num_average
  label: 平均回数
  width: 160
  default_value: 8
  min_value: 1
  max_value: 64
  min_clamped: true
  max_clamped: true
  callback: on_average
```

<a id="input_float"></a>

### 小数入力（`input_float`）

小数を入力する欄。＋と−のボタン付き。

寸法や電圧など、正確な小数を入れる設定に使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 初期値 | `default_value` | 数値 | `0` | 最初の値 |
| 最小 | `min_value` | 数値 | `0` | 最小値。`min_clamped` がオンのときだけ効く |
| 最大 | `max_value` | 数値 | `100` | 最大値。`max_clamped` がオンのときだけ効く |
| 書式 | `format` | 文字列 | `%.3f` | 値の表示形式。小数点以下の桁数もここで決まる |
| 増減幅 | `step` | 数値 | `0.1` | ＋と−のボタンで変わる量。`0` にするとボタンが消える |
| 最小で制限 | `min_clamped` | `true` / `false` | `false` | 最小値より小さい入力を最小値に直す |
| 最大で制限 | `max_clamped` | `true` / `false` | `false` | 最大値より大きい入力を最大値に直す |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は小数（`float`）です。単精度なので、`0.1` が `0.10000000149` のように返ることがあります。

**注意点**

- `default_value` は `min_clamped` と `max_clamped` では直されません。

**例（Python）**

```python
dpg.add_input_float(
    label="実寸 [mm]", tag="num_actual", width=180, default_value=10.0, format="%.2f",
    callback=on_actual,
)
```

**例（YAML）**

```yaml
- type: input_float
  tag: num_actual
  label: "実寸 [mm]"
  width: 180
  default_value: 10
  format: "%.2f"
  callback: on_actual
```

<a id="slider_int"></a>

### スライダー（整数）（`slider_int`）

つまみを動かして整数を選ぶ。

範囲が決まっていて、感覚的に合わせたい設定に使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 初期値 | `default_value` | 整数 | `0` | 最初の値 |
| 最小 | `min_value` | 整数 | `0` | 操作で選べる最小値 |
| 最大 | `max_value` | 整数 | `100` | 操作で選べる最大値 |
| 書式 | `format` | 文字列 | `%d` | 値の表示形式。例: `%.2f`、`%d px` |
| 範囲外を禁止 | `clamped` | `true` / `false` | `false` | 直接入力した値も最小〜最大に収める |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は整数（`int`）です。動かしている間、値が変わるたびに呼ばれます。

**注意点**

- ダブルクリックかCtrl+クリックで数値を直接入力できます。`clamped` をオンにしないと、直接入力では範囲外の値も入ります。

**例（Python）**

```python
dpg.add_slider_int(
    label="しきい値", tag="sld_threshold", width=220, default_value=128, max_value=255,
    callback=on_threshold,
)
```

**例（YAML）**

```yaml
- type: slider_int
  tag: sld_threshold
  label: しきい値
  width: 220
  default_value: 128
  max_value: 255
  callback: on_threshold
```

<a id="slider_float"></a>

### スライダー（小数）（`slider_float`）

つまみを動かして小数を選ぶ。

露光時間やゲインなど、結果を見ながら連続的に調整する設定に向きます。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 初期値 | `default_value` | 数値 | `0` | 最初の値 |
| 最小 | `min_value` | 数値 | `0` | 操作で選べる最小値 |
| 最大 | `max_value` | 数値 | `100` | 操作で選べる最大値 |
| 書式 | `format` | 文字列 | `%.3f` | 値の表示形式。例: `%.2f`、`%d px` |
| 範囲外を禁止 | `clamped` | `true` / `false` | `false` | 直接入力した値も最小〜最大に収める |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は小数（`float`）です。動かしている間、値が変わるたびに呼ばれます。

**注意点**

- ダブルクリックかCtrl+クリックで数値を直接入力できます。`clamped` をオンにしないと、直接入力では範囲外の値も入ります。

**例（Python）**

```python
dpg.add_slider_float(
    label="露光時間 [ms]", tag="sld_exposure", width=220, default_value=12.5, min_value=0.1,
    max_value=1.0, format="%.1f", callback=on_exposure,
)
```

**例（YAML）**

```yaml
- type: slider_float
  tag: sld_exposure
  label: "露光時間 [ms]"
  width: 220
  default_value: 12.5
  min_value: 0.1
  max_value: 1
  format: "%.1f"
  callback: on_exposure
```

<a id="drag_int"></a>

### ドラッグ（整数）（`drag_int`）

左右にドラッグして整数を増減する。

範囲が広く、スライダーでは細かく合わせにくい値に向きます。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 初期値 | `default_value` | 整数 | `0` | 最初の値 |
| 最小 | `min_value` | 整数 | `0` | ドラッグで届く最小値 |
| 最大 | `max_value` | 整数 | `100` | ドラッグで届く最大値 |
| 書式 | `format` | 文字列 | `%d` | 値の表示形式。例: `%.2f`、`%d px` |
| 変化の速さ | `speed` | 数値 | `1` | 1px動かしたときの変化量 |
| 範囲外を禁止 | `clamped` | `true` / `false` | `false` | 直接入力した値も最小〜最大に収める |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は整数（`int`）です。

**注意点**

- ダブルクリックかCtrl+クリックで数値を直接入力できます。`clamped` をオンにしないと、直接入力では範囲外の値も入ります。

**例（Python）**

```python
dpg.add_drag_int(
    label="オフセット", tag="drg_offset", width=160, min_value=-1000, max_value=1000,
    callback=on_offset,
)
```

**例（YAML）**

```yaml
- type: drag_int
  tag: drg_offset
  label: オフセット
  width: 160
  min_value: -1000
  max_value: 1000
  callback: on_offset
```

<a id="drag_float"></a>

### ドラッグ（小数）（`drag_float`）

左右にドラッグして小数を増減する。

位置や角度の微調整に向きます。`speed` を小さくすると細かく動きます。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 初期値 | `default_value` | 数値 | `0` | 最初の値 |
| 最小 | `min_value` | 数値 | `0` | ドラッグで届く最小値 |
| 最大 | `max_value` | 数値 | `100` | ドラッグで届く最大値 |
| 書式 | `format` | 文字列 | `%0.3f` | 値の表示形式。例: `%.2f`、`%d px` |
| 変化の速さ | `speed` | 数値 | `1` | 1px動かしたときの変化量 |
| 範囲外を禁止 | `clamped` | `true` / `false` | `false` | 直接入力した値も最小〜最大に収める |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は小数（`float`）です。

**注意点**

- ダブルクリックかCtrl+クリックで数値を直接入力できます。`clamped` をオンにしないと、直接入力では範囲外の値も入ります。

**例（Python）**

```python
dpg.add_drag_float(
    label="角度 [deg]", tag="drg_angle", width=160, min_value=-180.0, max_value=180.0,
    format="%.2f", speed=0.1, callback=on_angle,
)
```

**例（YAML）**

```yaml
- type: drag_float
  tag: drg_angle
  label: "角度 [deg]"
  width: 160
  min_value: -180
  max_value: 180
  format: "%.2f"
  speed: 0.1
  callback: on_angle
```

<a id="knob_float"></a>

### つまみ（`knob_float`）

回転するつまみで小数を選ぶ。

音量やゲインなど、機器のつまみに見立てた画面に使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 初期値 | `default_value` | 数値 | `0` | 最初の値 |
| 最小 | `min_value` | 数値 | `0` | 操作で選べる最小値 |
| 最大 | `max_value` | 数値 | `100` | 操作で選べる最大値 |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は小数（`float`）です。

**注意点**

- つまみの上で左右にドラッグして回します。大きさは変えられません。
- 数値は表示されません。値を見せたいときは、横にテキストを置いてコールバックで更新します。

**例（Python）**

```python
dpg.add_knob_float(label="ゲイン", tag="knb_gain", default_value=30.0, callback=on_gain)
```

**例（YAML）**

```yaml
- type: knob_float
  tag: knb_gain
  label: ゲイン
  default_value: 30
  callback: on_gain
```

<a id="color_edit"></a>

### 色の入力（`color_edit`）

色を数値で入力する欄。見本を押すとピッカーが開く。

色の設定を1行に収めたいときに使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 色 | `default_value` | `[R, G, B, A]`（0〜255） | `[0, 0, 0, 255]` | 最初の色 |
| 透明度なし | `no_alpha` | `true` / `false` | `false` | 透明度（A）の欄を隠す |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |
| 有効 | `enabled` | `true` / `false` | `true` | `false` にすると操作できなくなる |

**値の受け取り方**

`app_data` は `[R, G, B, A]` のリストで、各値は **0〜1** です。`dpg.get_value(タグ)` は同じ並びで **0〜255** を返します。

**注意点**

- コールバックと `get_value` で値の範囲が違います。どちらかに統一して使ってください。

**例（Python）**

```python
dpg.add_color_edit(
    label="線の色", tag="col_line", width=240, default_value=(0, 119, 200, 255),
    callback=on_color,
)
```

**例（YAML）**

```yaml
- type: color_edit
  tag: col_line
  label: 線の色
  width: 240
  default_value: [0, 119, 200, 255]
  callback: on_color
```

<a id="color_picker"></a>

### カラーピッカー（`color_picker`）

色を面から選ぶ大きなパネル。

色選びが中心の画面に使います。場所を取るので、普段は色の入力のほうが扱いやすいです。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 色 | `default_value` | `[R, G, B, A]`（0〜255） | `[0, 0, 0, 255]` | 最初の色 |
| 見本なし | `no_side_preview` | `true` / `false` | `false` | 右側の大きな色見本を隠す |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |

**値の受け取り方**

色の入力と同じです。`app_data` は **0〜1**、`dpg.get_value(タグ)` は **0〜255** の `[R, G, B, A]` です。

**注意点**

- 高さは幅に合わせて自動で決まります。

**例（Python）**

```python
dpg.add_color_picker(
    label="線の色", tag="pick_line", width=180, default_value=(0, 119, 200, 255),
    callback=on_color,
)
```

**例（YAML）**

```yaml
- type: color_picker
  tag: pick_line
  label: 線の色
  width: 180
  default_value: [0, 119, 200, 255]
  callback: on_color
```

<a id="date_picker"></a>

### カレンダー（`date_picker`）

カレンダーから日付を選ぶ。

記録の検索範囲や校正日の入力に使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 日付 | `date` | 日付の文字列 | 実行した日 | 最初に選ばれている日付（`YYYY-MM-DD`）。空なら実行した日 |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` は辞書です。主な項目は `month_day`（日）、`month`（月）、`year`（年）です。

**注意点**

- `month` は **0始まり**、`year` は **1900年からの年数** です。`datetime.date(v["year"] + 1900, v["month"] + 1, v["month_day"])` で普通の日付になります。
- 月名と曜日は英語で表示されます。

**例（Python）**

```python
dpg.add_date_picker(
    tag="date_calibrated", callback=on_date,
    default_value={"month_day": 23, "month": 11, "year": 126},
)
```

**例（YAML）**

```yaml
- type: date_picker
  tag: date_calibrated
  date: "2026-12-23"
  callback: on_date
```

## 表示

<a id="text"></a>

### テキスト（`text`）

文字を表示する。

見出し、説明、測定値の表示に使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 文字 | `default_value` | 文字列（改行可） | なし | 表示する文字。改行できる |
| 文字色 | `color` | `[R, G, B, A]`（0〜255） | なし | 文字の色。指定しなければテーマの文字色 |
| 折り返し幅 | `wrap` | 整数 | `-1` | 折り返す幅（px）。`-1` は折り返さない、`0` はウィンドウの右端 |
| 行頭記号 | `bullet` | `true` / `false` | `false` | 行の先頭に点を付ける |

**値の受け取り方**

コールバックはありません。`dpg.set_value(タグ, "24.6 ℃")` で書き換えます。

**注意点**

- 日本語は標準フォントでは表示できません。「画面とテーマ」で日本語フォントを選んでください（日本語を入力すると自動で切り替わります）。

**例（Python）**

```python
dpg.add_text(tag="lbl_temp", default_value="温度: 24.6", color=(120, 200, 255, 255))
```

**例（YAML）**

```yaml
- type: text
  tag: lbl_temp
  default_value: "温度: 24.6"
  color: [120, 200, 255, 255]
```

<a id="progress_bar"></a>

### 進捗バー（`progress_bar`）

処理の進み具合を棒で示す。

保存、転送、測定の進捗表示に使います。レベルメーターの代わりにもなります。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 高さ | `height` | 整数 | `0` | 高さ（px）。`0` は標準の高さ |
| 値 | `default_value` | 数値 | `0` | 最初の値。`0` で空、`1` で満杯 |
| 重ねる文字 | `overlay` | 文字列 | なし | 棒に重ねて表示する文字 |

**値の受け取り方**

コールバックはありません。`dpg.set_value(タグ, 0.7)` で進めます。

**注意点**

- 重ねた文字は自動では変わりません。`dpg.configure_item(タグ, overlay="70%")` で一緒に更新してください。

**例（Python）**

```python
dpg.add_progress_bar(tag="prg_save", width=240, default_value=0.35, overlay="35%")
```

**例（YAML）**

```yaml
- type: progress_bar
  tag: prg_save
  width: 240
  default_value: 0.35
  overlay: "35%"
```

<a id="plot"></a>

### グラフ（`plot`）

軸と凡例の付いたグラフ。折れ線、散布図、棒に対応。

測定データの表示に使います。実行中は、ドラッグで移動、ホイールで拡大縮小、ダブルクリックで全体表示ができます。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | グラフの題名 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` は400、`-1` は残りの幅いっぱい |
| 高さ | `height` | 整数 | `0` | 高さ（px）。`0` は300、`-1` は残りの高さいっぱい |
| 横軸名 | `x_label` | 文字列 | なし | 横軸の名前 |
| 縦軸名 | `y_label` | 文字列 | なし | 縦軸の名前 |
| 系列 | `series` | 文字列のリスト | なし | データ系列の名前。書いた数だけ線ができる |
| 種類 | `series_type` | `line` / `scatter` / `bar` | `line` | 系列の種類。`line`（折れ線）、`scatter`（散布図）、`bar`（棒） |
| 凡例 | `legend` | `true` / `false` | `false` | 系列名の一覧を表示する |
| タイトルなし | `no_title` | `true` / `false` | `false` | 題名を隠す |
| 縦横比を固定 | `equal_aspects` | `true` / `false` | `false` | 縦軸と横軸で1目盛りの長さをそろえる |

**値の受け取り方**

コールバックはありません。系列には「グラフのタグ + `_s1`、`_s2`…」、軸には「`_x`」「`_y`」というタグが付きます。`dpg.set_value("plt_wave_s1", [xs, ys])` でデータを入れ替えます。

**注意点**

- 出力される波形はサンプルデータです。
- データを入れ替えても表示範囲が合わないときは、`dpg.fit_axis_data("plt_wave_x")` と `dpg.fit_axis_data("plt_wave_y")` を呼びます。
- `xs` は、出力コードの `build_ui()` の先頭で作る横軸のサンプルです。

**例（Python）**

```python
with dpg.plot(label="波形", tag="plt_wave", width=-1, height=240):
    dpg.add_plot_legend()
    dpg.add_plot_axis(dpg.mvXAxis, label="時間 [s]", tag="plt_wave_x")
    with dpg.plot_axis(dpg.mvYAxis, label="電圧 [V]", tag="plt_wave_y"):
        dpg.add_line_series(xs, [math.sin(x) for x in xs], label="CH1", tag="plt_wave_s1")
        dpg.add_line_series(
            xs, [math.sin(x + 1) for x in xs], label="CH2", tag="plt_wave_s2",
        )
```

**例（YAML）**

```yaml
- type: plot
  tag: plt_wave
  label: 波形
  width: -1
  height: 240
  x_label: "時間 [s]"
  y_label: "電圧 [V]"
  series: [CH1, CH2]
  legend: true
```

<a id="simple_plot"></a>

### 簡易グラフ（`simple_plot`）

軸のない小さなグラフ。

数値の隣に置く推移表示など、おおまかな形だけ見せたいときに使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 部品に表示する文字 |
| 幅 | `width` | 整数 | `0` | 幅（px）。`0` はウィンドウ幅の65%、`-1` は残りの幅いっぱい |
| 高さ | `height` | 整数 | `0` | 高さ（px）。`0` は1行分 |
| 値 | `values` | 数値のリスト | なし | 表示する値の並び（Pythonでは `default_value`） |
| 重ねる文字 | `overlay` | 文字列 | なし | グラフに重ねて表示する文字 |
| 棒グラフ | `histogram` | `true` / `false` | `false` | 折れ線の代わりに棒で描く |

**値の受け取り方**

コールバックはありません。`dpg.set_value(タグ, [0.1, 0.4, 0.3])` で値を入れ替えます。

**注意点**

- 縦の範囲は値に合わせて自動で決まります。

**例（Python）**

```python
dpg.add_simple_plot(
    label="温度の推移", tag="spk_temp", width=200, height=48,
    default_value=[0.2, 0.6, 0.4, 0.9, 0.7],
)
```

**例（YAML）**

```yaml
- type: simple_plot
  tag: spk_temp
  label: 温度の推移
  width: 200
  height: 48
  values: [0.2, 0.6, 0.4, 0.9, 0.7]
```

<a id="table"></a>

### 表（`table`）

列と行で並べた表。

測定結果や設定の一覧に使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 列名 | `columns` | 文字列のリスト | なし | 列の見出し。数がそのまま列数になる |
| 行 | `rows` | リストのリスト | なし | 表の中身。1行を1つのリストで書く |
| 見出し行 | `header_row` | `true` / `false` | `true` | 見出しの行を表示する |
| 罫線 | `borders` | `true` / `false` | `false` | 罫線を引く（Pythonでは `borders_innerH` など4つの引数） |
| しま模様 | `row_background` | `true` / `false` | `false` | 1行おきに背景を変える |
| 列幅を変更可 | `resizable` | `true` / `false` | `false` | 利用者が列の幅を変えられるようにする |

**値の受け取り方**

値もコールバックもありません。

**注意点**

- セルは文字だけです。ボタンなどを入れたいときは、出力コードの `dpg.add_text(cell)` を書き換えてください。
- 実行中に中身を入れ替えるには、`dpg.delete_item(タグ, children_only=True, slot=1)` で行を消し、`with dpg.table_row(parent=タグ):` で追加します。
- 列の幅は均等割りです。

**例（Python）**

```python
with dpg.table(
    tag="tbl_result", row_background=True, borders_innerH=True, borders_outerH=True,
    borders_innerV=True, borders_outerV=True,
):
    for name in ["項目", "測定値", "判定"]:
        dpg.add_table_column(label=name)
    for row in [
        ["線幅", "24.8 µm", "OK"],
        ["間隔", "50.3 µm", "OK"],
    ]:
        with dpg.table_row():
            for cell in row:
                dpg.add_text(cell)
```

**例（YAML）**

```yaml
- type: table
  tag: tbl_result
  columns: [項目, 測定値, 判定]
  rows:
    - [線幅, "24.8 µm", OK]
    - [間隔, "50.3 µm", OK]
  borders: true
  row_background: true
```

<a id="image"></a>

### 画像（`image`）

画像ファイルやカメラ映像を表示する。

画像ファイルの表示にも、毎フレーム書き換える映像の表示にも使えます。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 幅 | `width` | 整数 | `0` | 表示する幅（px）。`0` は画像の元の幅 |
| 高さ | `height` | 整数 | `0` | 表示する高さ（px）。`0` は画像の元の高さ |
| 画像ファイル | `file` | 文字列 | なし | 画像ファイルのパス。空か、見つからないときは灰色の画像になる |

**値の受け取り方**

コールバックはありません。画像の中身は「画像のタグ + `_tex`」というテクスチャに入ります。

**注意点**

- 映像を映すときはファイルを指定せず、`dpg.set_value("img_live_tex", data)` で書き換えます。`data` は幅×高さ×4個の数値（RGBA、各0〜1）の並びです。
- ファイルを読み込んだ画像は書き換えられません。
- 例の `load_texture` は、画像を置くと出力コードに自動で入る補助関数です。

**例（Python）**

```python
load_texture("img_live_tex", 320, 240)
dpg.add_image("img_live_tex", tag="img_live", width=320, height=240)
```

**例（YAML）**

```yaml
- type: image
  tag: img_live
  width: 320
  height: 240
```

<a id="separator"></a>

### 区切り線（`separator`）

横の区切り線。文字も入れられる。

設定をまとまりごとに分けるときに使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 線の途中に入れる文字。空なら線だけ |

**値の受け取り方**

値はありません。

**注意点**

- 横並びのグループの中では使わないでください。配置が崩れます。

**例（Python）**

```python
dpg.add_separator(label="保存")
```

**例（YAML）**

```yaml
- type: separator
  label: 保存
```

<a id="spacer"></a>

### 余白（`spacer`）

何も表示しない余白。

部品の間を空けたり、位置をそろえたりするときに使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 幅 | `width` | 整数 | `0` | 幅（px）。横並びの中で使う |
| 高さ | `height` | 整数 | `0` | 高さ（px） |

**値の受け取り方**

値はありません。

**注意点**

- 前後の部品との標準の間隔（縦4px、横8px）が、さらに加わります。

**例（Python）**

```python
dpg.add_spacer(height=16)
```

**例（YAML）**

```yaml
- type: spacer
  height: 16
```

<a id="loading_indicator"></a>

### 読み込み中（`loading_indicator`）

処理中を示す、回り続ける印。

終わる時刻が分からない処理の間に表示します。進み具合が分かるなら進捗バーを使います。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| 形 | `style` | `0` / `1` | `0` | `0` は点が回る、`1` は輪が回る |
| 大きさ | `radius` | 数値 | `3` | 大きさの倍率。文字の高さ×この値が直径になる |

**値の受け取り方**

値はありません。

**注意点**

- 自動では止まりません。`dpg.show_item(タグ)` と `dpg.hide_item(タグ)` で出し入れします。

**例（Python）**

```python
dpg.add_loading_indicator(tag="ind_busy")
```

**例（YAML）**

```yaml
- type: loading_indicator
  tag: ind_busy
```

## メニュー

<a id="menu_bar"></a>

### メニューバー（`menu_bar`）

ウィンドウの上端に付くメニューの帯。

ファイル操作や表示の切り替えをまとめます。

固有の設定はありません。

**値の受け取り方**

値はありません。

**注意点**

- ウィンドウか子ウィンドウの直下に、1つだけ置けます。
- どこに追加しても、必ず上端に表示されます。

**例（Python）**

```python
with dpg.menu_bar():
    with dpg.menu(label="ファイル", tag="menu_file"):
        dpg.add_menu_item(label="開く", tag="menu_open", callback=on_open)
```

**例（YAML）**

```yaml
- type: menu_bar
  children:
    - type: menu
      tag: menu_file
      label: ファイル
      children:
        - type: menu_item
          tag: menu_open
          label: 開く
          callback: on_open
```

<a id="menu"></a>

### メニュー（`menu`）

クリックで開くメニュー。項目や別のメニューを入れる。

メニューの中にメニューを入れると、階層のあるメニューになります。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | メニューの名前 |

**値の受け取り方**

値はありません。

**注意点**

- メニューバーか、別のメニューの中にだけ置けます。

**例（Python）**

```python
with dpg.menu_bar():
    with dpg.menu(label="表示", tag="menu_view"):
        dpg.add_menu_item(
            label="グリッド", tag="menu_grid", check=True, default_value=True, callback=on_grid,
        )
```

**例（YAML）**

```yaml
- type: menu_bar
  children:
    - type: menu
      tag: menu_view
      label: 表示
      children:
        - type: menu_item
          tag: menu_grid
          label: グリッド
          check: true
          default_value: true
          callback: on_grid
```

<a id="menu_item"></a>

### メニュー項目（`menu_item`）

メニューの中の1項目。

選ぶと処理を実行します。「チェック付き」にすると、オンとオフの切り替えになります。

| 画面の項目 | キー | 型 | 既定値 | 内容 |
| --- | --- | --- | --- | --- |
| ラベル | `label` | 文字列 | なし | 項目の名前 |
| ショートカット表示 | `shortcut` | 文字列 | なし | 右側に表示するキーの案内。表示だけで、キー操作は登録されない |
| チェック付き | `check` | `true` / `false` | `false` | 選ぶたびにチェックが付いたり外れたりする |
| チェック状態 | `default_value` | `true` / `false` | `false` | 最初からチェックを付ける |
| コールバック | `callback` | 関数名 | なし | 操作されたときに呼ぶ関数の名前 |

**値の受け取り方**

`app_data` と `dpg.get_value(タグ)` はチェックの状態（`True` か `False`）です。チェック付きでない項目では常に `False` です。

**注意点**

- ショートカットを効かせるには、`with dpg.handler_registry():` の中で `dpg.add_key_press_handler(...)` を登録します。

**例（Python）**

```python
with dpg.menu_bar():
    with dpg.menu(label="ファイル", tag="menu_file"):
        dpg.add_menu_item(label="保存", tag="menu_save", shortcut="Ctrl+S", callback=on_save)
```

**例（YAML）**

```yaml
- type: menu_bar
  children:
    - type: menu
      tag: menu_file
      label: ファイル
      children:
        - type: menu_item
          tag: menu_save
          label: 保存
          shortcut: "Ctrl+S"
          callback: on_save
```
