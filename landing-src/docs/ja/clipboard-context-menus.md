---
title: コピー・貼り付け・コンテキストメニュー
description: HTTPS や平文 HTTP (LAN / Tailscale) オリジンでのクリップボードのコピー＆貼り付け、OSC 52、ターミナルおよびタブの右クリックメニュー、チャットのコピーボタンの仕組み。
eyebrow: ワークスペース & ターミナル
permalink: /ja/docs/clipboard-context-menus/index.html
---
{% from "docs/callouts.njk" import callout %}

ブラウザベースのターミナルからのコピーや貼り付けは、平文の HTTP（たとえば LAN IP や暗号化されていない Tailscale アドレス）上では思わぬ形で失敗しがちです。**agentmux** はクリップボード I/O、ターミナル選択、右クリックメニューをラップし、デスクトップでもモバイルでもターミナルのフォーカスを奪わずに安定したコピー＆貼り付けを提供します。

## キーボードショートカット

| アクション | macOS | Linux / Windows | 備考 |
|---|---|---|---|
| ターミナルの選択範囲をコピー | <kbd>⌘C</kbd> | <kbd>Ctrl+Shift+C</kbd> | 選択中のテキストをコピー。未選択のときのみ `SIGINT` を送信 |
| ターミナルに貼り付け | <kbd>⌘V</kbd> | <kbd>Ctrl+Shift+V</kbd> | HTTPS ではクリップボードを読み取り、HTTP でブロックされた場合は貼り付けダイアログを開く |
| ターミナルバッファをクリア | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> | 表示中のビューポートのみを消去し、シェルは動作し続ける |
| 貼り付けダイアログ内で送信 | <kbd>⌘Enter</kbd> | <kbd>Ctrl+Enter</kbd> | シェルで Enter を押さずにテキストを挿入 |

## HTTPS vs. 平文 HTTP（LAN / Tailscale）

ブラウザは `navigator.clipboard.readText()` と非同期の `writeText()` をセキュアコンテキスト（`https://` または `http://localhost`）に制限しています。

- **コピー（`src/lib/clipboard.ts`）**: セキュアオリジンでは `navigator.clipboard.writeText()` を使用します。平文 HTTP オリジン（`http://192.168.x.x:8022` など）では、一時的なユーザー操作（transient user activation）を維持するため **`await` の前に** 非表示の `<textarea>` + `document.execCommand('copy')` に同期フォールバックし、直後にターミナルへフォーカスを戻します。
- **貼り付け**: `navigator.clipboard.readText()` が利用できないか拒否された場合、**Paste** をクリック（または <kbd>Ctrl+Shift+V</kbd> を押下）すると自動的に **貼り付けダイアログ（Paste Dialog）** が開きます。

{% call callout('tip', 'Tailscale で最も快適に使うには') %}
[Tailscale Serve](/agentmux/ja/docs/tailscale/) を使うと自動 HTTPS（`https://<machine>.<tailnet>.ts.net`）が有効になり、ネイティブの非同期クリップボード読み書きと Web Push 通知が利用できるようになります。
{% endcall %}

## 貼り付けダイアログ（Paste vs. Paste & Send）

直接のクリップボード読み取りが許可されていない場合、またはデスクトップやモバイルでツールバーの **Paste** ボタンをクリックすると、**agentmux** は貼り付けダイアログ（`TerminalPasteDialog`）を開きます:

- **Paste**（<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>）— Enter を送信せずにブラケットペースト（`pasteTerminalText`）でシェルにテキストをきれいに送ります。複数行コマンドや実行前に内容を確認したい場合に安全です。
- **Paste & Send** — テキストを挿入し、末尾に改行/復帰を付加してコマンドやプロンプトを即座に実行します。

タッチデバイスでは、モバイルユーザーが複数行のスニペットを確実に貼り付けられるよう、ターミナルツールバーにコンパクトな **Paste** ボタンが表示されます。

## OSC 52 フォールバック

tmux 内のリモートツール（OSC 52 を設定した `vim`、`neovim`、`less` など）はテキストをヤンクする際にターミナルエスケープシーケンスを出力します。agentmux はターミナルペインごとに最新の OSC 52 ペイロードをキャプチャします:

- ブラウザがバックグラウンドでのクリップボード書き込みをブロックした場合、トースト通知からワンクリックでコピーできます。
- ターミナルの右クリックメニューで現在 xterm.js の選択範囲がない場合、**Copy** は **Copy last selection** に変わり、最新の OSC 52 ペイロードをコピーします。

## ターミナルの右クリックコンテキストメニュー

任意のターミナル内を右クリックすると、カスタムターミナルコンテキストメニューが開きます（tmux のマウスモードを発火させたり、xterm.js の選択範囲を解除したりしません）:

| 項目 | ショートカット | 動作 |
|---|---|---|
| **Copy** / **Copy last selection** | <kbd>⌘C</kbd> / <kbd>Ctrl+Shift+C</kbd> | 選択したターミナルテキストをコピー、または最新の OSC 52 バッファにフォールバック |
| **Paste** | <kbd>⌘V</kbd> / <kbd>Ctrl+Shift+V</kbd> | クリップボードから貼り付け、または貼り付けダイアログを開く |
| **Select All** | — | xterm.js のスクロールバックバッファ全体を選択 |
| **Copy output…** | — | スクロール可能なフルターミナルキャプチャドロワーを開き、長い出力をきれいに確認・コピー |
| **Clear** | <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | 表示中のビューポートをクリア |

{% call callout('note', 'ブラウザの標準コンテキストメニューを使いたい場合') %}
ターミナル内で <kbd>Shift</kbd> を押しながら右クリック（<kbd>Shift+Right-Click</kbd>）すると、カスタムメニューをバイパスしてブラウザ標準のコンテキストメニュー（検証、翻訳、スペルチェックなど）を開けます。
{% endcall %}

## タブの右クリックコンテキストメニュー

ペインのタブバーにあるタブを右クリックすると、そのタブ固有のアクションが開きます:

- **Rename** — タブラベルをインラインでリネームします。
- **Copy terminal output…** — スクロール可能な出力キャプチャドロワーを開きます（ターミナル / エージェントタブ用）。
- **Copy worktree path** — `~/.purplemux/worktrees/` 配下にある分離された Git Worktree タブのフルパスをコピーします。
- **Move to workspace** — 他のすべてのワークスペースを一覧表示するサブメニュー。実行中のプロセスを終了させることなくライブタブを移動し、その場で tmux セッション名をリネームします。
- **Close** / **Close other tabs** — タブを閉じる（Worktree タブでは未コミット変更の確認付き）、または同じペイン内の他のタブを閉じます。

## チャット / タイムラインのコピーボタン

**チャット / タイムライン**モードでは、レンダリングされたすべてのコードブロックとアシスタントメッセージにアクセシブルなワンクリック **Copy** ボタンが付いており、同じ HTTPS/HTTP クリップボードヘルパーを使うため LAN や Tailscale 経由でも作業位置を見失わずスニペットをコピーできます。

## 次のステップ

- **[タブ・ペイン・ドラッグ＆ドロップ](/agentmux/ja/docs/tabs-panes/)** — タブの並び替えやワークスペース間でのライブタブのドラッグ。
- **[Git Worktree と起動ダイアログ](/agentmux/ja/docs/worktrees-launch/)** — Worktree パスのコピーや初期プロンプト付きでの起動。
- **[Tailscale アクセス](/agentmux/ja/docs/tailscale/)** — シームレスなネイティブクリップボードアクセスのために自動 HTTPS を有効化。
