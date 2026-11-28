---
title: CLI リファレンス
description: muxbay、purplemux、pmux バイナリのすべてのサブコマンド、パネルタイプ、フラグ。
eyebrow: リファレンス
permalink: /ja/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`muxbay`** には `muxbay`、`purplemux`、`pmux` の 3 つの等価なバイナリ名があり（すべて `bin/purplemux.js` 経由でルーティングされます）、サーバの起動とローカル HTTP API を介したタブ/ブラウザのスクリプト制御の両方に使われます。

## 1 つのバイナリ、2 つの役割

| 形式 | 動作 |
|---|---|
| `muxbay` / `muxbay start` | `:8022` でサーバを起動 |
| `muxbay <subcommand>` | 実行中のサーバの CLI HTTP API と通信 |
| `purplemux ...` / `pmux ...` | `muxbay ...` への後方互換エイリアス |

## サーバを起動する

```bash
muxbay              # デフォルト 127.0.0.1:8022
muxbay start        # 明示的な起動
PORT=9000 muxbay    # カスタムポート
HOST=all muxbay     # 全インタフェースにバインド (0.0.0.0)
```

すべての環境変数は [ポートと環境変数](/muxbay/ja/docs/ports-env-vars/) を参照してください。

## サブコマンド

サブコマンドは `~/.purplemux/port` と `~/.purplemux/cli-token` を自動的に読み込みます:

| コマンド | 目的 |
|---|---|
| `muxbay workspaces` | ワークスペース一覧を取得 |
| `muxbay tab list [-w WS]` | タブ一覧を取得（任意でワークスペースに絞り込み） |
| `muxbay tab create -w WS [-n NAME] [-t TYPE]` | 新しいタブを作成 |
| `muxbay tab send -w WS TAB_ID CONTENT...` | タブに入力を送信 |
| `muxbay tab status -w WS TAB_ID` | タブの状態を確認 |
| `muxbay tab result -w WS TAB_ID` | タブペインの現在の内容をキャプチャ |
| `muxbay tab close -w WS TAB_ID` | タブを閉じる |
| `muxbay tab browser ...` | `web-browser` タブを操作（macOS Electron のみ） |
| `muxbay api-guide` | 完全な `/api/cli/*` HTTP API リファレンスを表示 |
| `muxbay help` | 使い方を表示 |

### `tab create` のパネルタイプ (`-t` / `--type`)

| 値 | パネル |
|---|---|
| `terminal` | 素のシェル（`-t` 省略時のデフォルト） |
| `claude-code` | Claude Code セッション |
| `codex-cli` | OpenAI Codex CLI セッション |
| `agy-cli` | Gemini (`agy`) CLI セッション |
| `agent-sessions` | 統合された最近のセッションピッカー |
| `web-browser` | 組み込みブラウザ（macOS Electron のみ） |
| `diff` | Git diff & 同期パネル |

### `tab browser` のサブコマンド

macOS Electron アプリ内でタブのタイプが `web-browser` のときに利用できます:

| サブコマンド | 返り値 |
|---|---|
| `muxbay tab browser url -w WS TAB_ID` | 現在の URL + ページタイトル |
| `muxbay tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG スクリーンショット（`--full` でページ全体をキャプチャ） |
| `muxbay tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | 直近のコンソールエントリ |
| `muxbay tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | 直近のネットワークリクエスト / ボディ |
| `muxbay tab browser eval -w WS TAB_ID EXPR` | ページ上で JS 式を評価 |

## 例

```bash
muxbay workspaces
muxbay tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
muxbay tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
muxbay tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
muxbay tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## 認証 (`x-pmux-token`)

すべての CLI リクエストは `timingSafeEqual` で検証される `x-pmux-token: $(cat ~/.purplemux/cli-token)` を送信します。`~` にアクセスできないスクリプトから呼び出す場合は `PMUX_PORT` と `PMUX_TOKEN` で上書きしてください。

{% call callout('warning') %}
CLI トークンは実行中のサーバへの完全な制御権限を与えます。決してコミットしたり共有したりしないでください。ローテートするには `~/.purplemux/cli-token` を削除して再起動してください。
{% endcall %}

## 次のステップ

- **[ポートと環境変数](/muxbay/ja/docs/ports-env-vars/)** — `PMUX_PORT`、`PMUX_TOKEN`、`LOG_LEVEL`、`HOST`。
- **[tmux と孤立セッション管理](/muxbay/ja/docs/orphan-tmux-sessions/)** — `tmux -L purple` を直接確認。
- **[アーキテクチャ](/muxbay/ja/docs/architecture/)** — CLI 呼び出しが `tmux` と `node-pty` に届く仕組み。
