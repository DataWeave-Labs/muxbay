---
title: データディレクトリ
description: ~/.purplemux/ の完全なレイアウト — 設定、ワークスペース、CLI プロファイル、分離された Git Worktree、エージェントフック、アップロード、stats v4 キャッシュ。
eyebrow: リファレンス
permalink: /ja/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** が保持するすべての永続状態 — 設定、レイアウト、CLI プロファイル、分離された Git Worktree、セッション履歴、キャッシュ — は **`~/.purplemux/`** 配下に保存されます。ディレクトリ名は `purplemux` から引き継がれているため、既存の環境からも移行作業なしでクリーンにアップグレードできます。

## レイアウト全体図

```text
~/.purplemux/
├── config.json              # アプリ設定 (認証, テーマ, ロケール, エージェント設定, カスタム CSS)
├── workspaces.json          # ワークスペース一覧 + サイドバー状態
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # 再帰的ペイン/タブツリー (worktree, profileId, agentState)
│       ├── message-history.json  # ワークスペースごとの入力履歴
│       └── claude-prompt.md      # --append-system-prompt-file の内容
├── cli-profiles.json        # カスタム CLI プロファイル (設定 → CLI プロファイル)
├── worktrees/               # タブごとの管理対象・分離 Git Worktree
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # Claude Code フック + statusline 設定 (自動生成)
├── status-hook.sh           # エージェント状態フック → POST /api/status/hook (自動生成, 0755)
├── statusline.sh            # Claude statusline → POST /api/status/statusline (自動生成, 0755)
├── agy-hook.sh              # Gemini (agy) 状態フックスクリプト (自動生成, 0755)
├── rate-limits.json         # 最新の statusline JSON
├── session-history.json     # 完了したエージェントセッションログ (ワークスペース横断)
├── quick-prompts.json       # カスタムクイックプロンプト + 無効化された組み込み項目
├── sidebar-items.json       # カスタムサイドバー項目 + 無効化された組み込み項目
├── vapid-keys.json          # Web Push VAPID キーペア (自動生成)
├── push-subscriptions.json  # Web Push エンドポイント購読情報
├── cli-token                # CLI 認証トークン (自動生成)
├── port                     # 現在のサーバポート
├── pmux.lock                # 単一インスタンスロック {pid, port, startedAt}
├── logs/                    # pino-roll ログファイル
├── uploads/                 # チャット入力バーから添付された画像・ファイル
└── stats/                   # マルチプロバイダ /stats v4 キャッシュ & AI 日次レポート
```

機密情報を含むファイル（config、トークン、レイアウト、VAPID キー、ロックファイル）はモード `0600` でアトミック（`tmpFile → rename`）に書き込まれます。

## 主なファイルとディレクトリ

| パス | 保存内容 | 削除しても安全か？ |
|---|---|---|
| `config.json` | scrypt ハッシュ化パスワード、HMAC シークレット、テーマ、ロケール、フォントサイズ、行間、キーバインド上書き、エージェントフラグ/プロバイダ、エディタ URL、ネットワークアクセス、カスタム CSS | はい — オンボーディングが再実行されます |
| `workspaces.json` | ワークスペースインデックス、サイドバー幅 / 折りたたみ状態、アクティブなワークスペース ID | はい — ワークスペースとタブが消去されます |
| `cli-profiles.json` | カスタム CLI プロファイル（`id`、`name`、`baseProvider`、`command`、`defaultPrompt`、`defaultWorktree`、`enabled`） | はい — カスタムプロファイルがクリアされます |
| `worktrees/` | Launch Session ダイアログから作成された管理対象の分離 Git Worktree | `git worktree remove` または Worktree Close ダイアログ経由のみ推奨 |
| `hooks.json`、`status-hook.sh`、`statusline.sh`、`agy-hook.sh` | 自動生成されたエージェントフックスクリプトと Claude 設定 | はい — 次回起動時に再生成されます |
| `rate-limits.json` | 最新の Claude statusline JSON（`ts`、`model`、`five_hour`、`seven_day`、`context`、`cost`） | はい — Claude 実行時に再記録されます |
| `session-history.json` | ワークスペースを横断した直近 200 件の完了エージェントセッション | はい — 履歴がクリアされます |
| `quick-prompts.json`、`sidebar-items.json` | `{ custom: […], disabledBuiltinIds: […], order: […] }` オーバーレイ | はい — デフォルトに復元されます |
| `vapid-keys.json` / `push-subscriptions.json` | Web Push VAPID キーとブラウザエンドポイント | Push をリセットするには両方を同時に削除 |
| `cli-token` / `port` / `pmux.lock` | 32 バイト CLI トークン（`x-pmux-token`）、稼働ポート、単一インスタンスロック | `cli-token`/`port` は再生成。`pmux.lock` はプロセスが生きている場合は削除しないこと |

{% call callout('warning', 'ロックファイルの注意点') %}
プロセスが動いていないのに agentmux が「already running」で起動を拒否する場合は、古い `~/.purplemux/pmux.lock` を削除して再試行してください。
{% endcall %}

## `stats/` (`CACHE_VERSION = 4`)

Claude（`~/.claude/projects/`）、Codex（`~/.codex/sessions/`）、Gemini（`agy`）のトランスクリプトから構築される純粋なローカルキャッシュです:

- `stats/cache.json` — ローカルタイムゾーンで重複排除された v4 の日別集計（`usageId` による重複排除）。
- `stats/uptime-cache.json` — アクティブ分数（active-minutes）の集計。
- `stats/daily-reports/{YYYY-MM-DD}.json` — **ノート** で生成された AI 日次ブリーフ。

完全な再計算を強制したい場合は、いつでも `stats/` を削除できます。

## `uploads/` と `logs/`

- **`uploads/{wsId}/{tabId}/`** — 添付された画像/ファイル（`image/png`、`jpeg`、`gif`、`webp`、最大 10 MB、モード `0600`）。24 時間以上経過したファイルは起動時に自動削除されるほか、**設定 → システム → Attached Images → Clean now** からいつでも削除できます。
- **`logs/`** — 日別の `pino-roll` ログ（7 ファイル保持）。`LOG_LEVEL` / `LOG_LEVELS` の設定は [ポートと環境変数](/agentmux/ja/docs/ports-env-vars/) を参照してください。

## バックアップとリセット

```bash
# 稼働中の PID ロックファイルを除いてすべてをバックアップ
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## 次のステップ

- **[ポートと環境変数](/agentmux/ja/docs/ports-env-vars/)** — ポート、バインド、ログを制御する環境変数。
- **[Git Worktree と起動ダイアログ](/agentmux/ja/docs/worktrees-launch/)** — `worktrees/` が安全に管理される仕組み。
- **[設定完全ガイド](/agentmux/ja/docs/settings-reference/)** — `config.json` に支えられたすべての UI オプション。
