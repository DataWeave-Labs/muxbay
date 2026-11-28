---
title: 対応エージェント & CLI プロファイル
description: Claude Code、Codex、Gemini (agy)、Pi、Oh My Pi (omp)、およびカスタム CLI プロファイルを、ライブタイムライン・クォータ・再利用可能なプリセットとともに並列実行。
eyebrow: AI エージェント & モード
permalink: /ja/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** はマルチエージェント開発コックピットです。**Claude Code**、**OpenAI Codex**、**Google Gemini (`agy`)**、**Pi**、**Oh My Pi (`omp`)**、そして独自のカスタム CLI ツールを同じワークスペース内で並べて実行でき、ワンクリック起動用の再利用可能な **CLI プロファイル** として保存できます。

## 対応エージェント比較表

| エージェント | ライブタイムライン | 5h / 7d クォータ | セッション再開 | Git Worktree | 初期プロンプト | 権限確認スキップフラグ |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline (`statusline.sh`) | ✅ ワンクリック & 自動再開 | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ 組み込み | ✅ 一覧 & 共有 GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ トランスクリプト JSONL | ✅ `antigravity-quota-gauge` | ✅ 一覧 & <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`、`~/.omp/` | ✅ | ✅ `--resume` & TUI フック | ✅ | ✅ | — |
| **カスタムプロファイル** | ターミナル（またはベース UI） | `baseProvider` 経由 | コマンド経由 | ✅ 任意でデフォルト有効 | ✅ `defaultPrompt` | カスタムコマンド / フラグ |

## プロバイダ別の特徴

### Claude Code
- `~/.claude/projects/` から JSONL トランスクリプトを読み取り、フック（`~/.purplemux/hooks.json`）経由でリアルタイム状態（`busy`、`needs-input`、`ready-for-review`）を駆動します。
- `~/.purplemux/statusline.sh` を通じて 5 時間 / 7 日クォータを追跡します。
- ワンクリック再開、サーバ再起動時の自動再開、**Skip Permission Checks** 有効時の `--dangerously-skip-permissions` に対応しています。

### OpenAI Codex
- `~/.codex/sessions/` を読み取り、組み込みのレート制限を追跡します。
- **Skip Permission Checks** 有効時に `--yolo` に対応します。
- 重複プロセスを起動せずに、`pt-gptwork-*` マニフェスト経由で共有 **GPTWork** Codex tmux セッション（`GPTWORK_CODEX_TUI_TRANSPORT=tmux`）へ直接アタッチできます。共有タブを閉じても GPTWork のセッションは終了しません。

### Gemini (`agy`)
- ライブ JSONL トランスクリプトタイムライン、ワークスペースのセッション一覧（`/api/agy/sessions`）、ステータスフック（`agy-hook.sh`）を備えたネイティブ `agy-cli` パネルを提供します。
- `~/.cache/antigravity-quota-gauge/latest.json` を読み取り、サイドバーに 5 時間 / 7 日クォータバーを表示します。
- `/stats` 分析、**Git Help Agent**、**Daily Reports**、**Skip Permission Checks**（`--dangerously-skip-permissions`）、およびクイックモード切替（<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>）に統合されています。

### Pi & Oh My Pi (`omp`)
- `~/.pi/` と `~/.omp/` を読み取る専用パネルで、タイムラインストリーミング、`--resume` / `--session` 起動、`session_before_switch` フックによる TUI 内 `/resume` 切替のライブ追跡に対応しています。

## 設定可能な CLI プロファイル

タブを開くたびに同じ CLI フラグやモデル指定、プロンプトを打ち直す代わりに、**設定 (<kbd>⌘,</kbd>) → CLI プロファイル** で再利用可能な **CLI プロファイル** を定義できます。

プロファイルは `~/.purplemux/cli-profiles.json` に永続保存されます。

### プロファイル項目

| 項目 | 説明 |
|---|---|
| **Profile Name** | **+** メニュー、モバイルの新規タブダイアログ、Launch Session ダイアログに表示されるラベル（最大 60 文字） |
| **Base Provider** | `claude`、`codex`、`agy` (Gemini)、`pi`、`omp`、または `custom` |
| **Extra Flags** *(組み込みプロバイダ向け)* | プロバイダの起動コマンドに追記されるフラグ（例: `--model opus`、`--sandbox workspace-write`） |
| **Full Command** *(`custom` 向け)* | 新しいターミナルタブ内で実行する完全なシェルコマンド（1 行、`custom` では必須） |
| **Default Prompt** *(任意)* | Launch Session 経由で起動する際に初期プロンプトとして事前入力（または起動時に自動キュー投入） |
| **Use Git worktree by default** | Launch Session でこのプロファイルを選択した際、分離された Worktree 作成を自動でオンにする |
| **Enabled スイッチ** | プロファイルを削除せずに起動メニューでの表示を切り替え |

### プリセット例

- **Claude Opus Reviewer**: Base `claude` · Extra flags `--model opus` · Default worktree `On` · Default prompt `"Review the current branch diff for regressions and missing tests."`
- **Gemini Fast Fix**: Base `agy` · Extra flags *（任意のカスタム CLI フラグ）* · Default worktree `On`
- **Custom Aider / Script**: Base `custom` · Command `aider --watch-files` · 専用ターミナルタブで実行

{% call callout('tip', 'ワンクリック起動または Launch Session') %}
有効化された CLI プロファイルは、ワンクリック起動用に **+** タブメニューへ直接表示されるほか、**Launch Session…** 内のターゲットドロップダウンにも現れるため、開始前にプロンプト・ブランチ・Worktree を上書き指定できます。
{% endcall %}

## 次のステップ

- **[ターミナル & チャットモード (タイムライン)](/agentmux/ja/docs/live-session-view/)** — タイムライン・ターミナル・並列表示・diff ビューの切り替え。
- **[Git Worktree と起動ダイアログ](/agentmux/ja/docs/worktrees-launch/)** — 分離されたブランチ Worktree で任意のエージェントやプロファイルを起動。
- **[設定完全ガイド](/agentmux/ja/docs/settings-reference/)** — Skip Permission Checks やデフォルトエージェントプロバイダの設定。
