---
title: CLI リファレンス
description: agentmux、purplemux、pmux バイナリのすべてのサブコマンド、パネルタイプ、フラグ。
eyebrow: リファレンス
permalink: /ja/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`agentmux`** には `agentmux`、`purplemux`、`pmux` の 3 つの等価なバイナリ名があり（すべて `bin/purplemux.js` 経由でルーティングされます）、サーバの起動とローカル HTTP API を介したタブ/ブラウザのスクリプト制御の両方に使われます。

## 1 つのバイナリ、2 つの役割

| 形式 | 動作 |
|---|---|
| `agentmux` / `agentmux start` | `:8022` でサーバを起動 |
| `agentmux <subcommand>` | 実行中のサーバの CLI HTTP API と通信 |
| `purplemux ...` / `pmux ...` | `agentmux ...` への後方互換エイリアス |

## サーバを起動する

```bash
agentmux              # デフォルト 127.0.0.1:8022
agentmux start        # 明示的な起動
PORT=9000 agentmux    # カスタムポート
HOST=all agentmux     # 全インタフェースにバインド (0.0.0.0)
```

すべての環境変数は [ポートと環境変数](/agentmux/ja/docs/ports-env-vars/) を参照してください。

## サブコマンド

サブコマンドは `~/.purplemux/port` と `~/.purplemux/cli-token` を自動的に読み込みます:

| コマンド | 目的 |
|---|---|
| `agentmux workspaces` | ワークスペース一覧を取得 |
| `agentmux tab list [-w WS]` | タブ一覧を取得（任意でワークスペースに絞り込み） |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | 新しいタブを作成 |
| `agentmux tab send -w WS TAB_ID CONTENT...` | タブに入力を送信 |
| `agentmux tab status -w WS TAB_ID` | タブの状態を確認 |
| `agentmux tab result -w WS TAB_ID` | タブペインの現在の内容をキャプチャ |
| `agentmux tab close -w WS TAB_ID` | タブを閉じる |
| `agentmux tab browser ...` | `web-browser` タブを操作（macOS Electron のみ） |
| `agentmux api-guide` | 完全な `/api/cli/*` HTTP API リファレンスを表示 |
| `agentmux help` | 使い方を表示 |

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
| `agentmux tab browser url -w WS TAB_ID` | 現在の URL + ページタイトル |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG スクリーンショット（`--full` でページ全体をキャプチャ） |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | 直近のコンソールエントリ |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | 直近のネットワークリクエスト / ボディ |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | ページ上で JS 式を評価 |

## 例

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## 認証 (`x-pmux-token`)

すべての CLI リクエストは `timingSafeEqual` で検証される `x-pmux-token: $(cat ~/.purplemux/cli-token)` を送信します。`~` にアクセスできないスクリプトから呼び出す場合は `PMUX_PORT` と `PMUX_TOKEN` で上書きしてください。

{% call callout('warning') %}
CLI トークンは実行中のサーバへの完全な制御権限を与えます。決してコミットしたり共有したりしないでください。ローテートするには `~/.purplemux/cli-token` を削除して再起動してください。
{% endcall %}

## 次のステップ

- **[ポートと環境変数](/agentmux/ja/docs/ports-env-vars/)** — `PMUX_PORT`、`PMUX_TOKEN`、`LOG_LEVEL`、`HOST`。
- **[tmux と孤立セッション管理](/agentmux/ja/docs/orphan-tmux-sessions/)** — `tmux -L purple` を直接確認。
- **[アーキテクチャ](/agentmux/ja/docs/architecture/)** — CLI 呼び出しが `tmux` と `node-pty` に届く仕組み。
