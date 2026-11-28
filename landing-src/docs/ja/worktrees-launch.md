---
title: Git Worktree と起動ダイアログ
description: 任意の初期プロンプト付きでタブごとに分離された Git Worktree 内で AI エージェントを起動し、タブを閉じる際に dirty チェック付きで安全にクリーンアップします。
eyebrow: ワークスペース & ターミナル
permalink: /ja/docs/worktrees-launch/index.html
---
{% from "docs/callouts.njk" import callout %}

同じ作業ディレクトリで 2 つのエージェントを同時に動かすと、ファイルの競合や `git status` の破綻が起きます。**agentmux** は統合された **Launch Session** ダイアログでこの問題を解決します。組み込みエージェントやカスタム CLI プロファイルを、任意の **初期プロンプト（Initial Prompt）** 付きでタブごとに分離された専用の **Git Worktree** 内で起動できます。

## Launch Session ダイアログ

**+** タブメニュー（およびモバイルの新しいタブシート）にあるワンクリックのクイック起動エントリはそのまま残しつつ、**Launch Session…** を選ぶとフル機能のランチャーが開きます:

1. **Agent or Profile** — 組み込みターゲット（**Claude**、**Codex**、**Gemini (`agy`)**、**Pi**、**Oh My Pi (`omp`)**、**Terminal**）または **設定 → CLI プロファイル** で有効化したカスタム **CLI プロファイル** のいずれかを選択します。
2. **Initial Prompt（任意）** — 複数行のタスクプロンプトを入力します（<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd> でいつでも送信可能）。
3. **Isolated Git Worktree（トグル）** — このタブ専用のブランチチェックアウトを作成または接続します。
4. **Tab Name（任意）** — デフォルトはブランチ名（Worktree タブの場合）またはプロファイル名です。

## サーバ側での初期プロンプト配信

新しく起動したエージェントタブにそのままプロンプトを打ち込んでも、CLI の起動途中だったりフォルダ信頼確認プロンプトで停止していたりして失敗することがよくあります。

agentmux は `initialPrompt` をサーバ側（`src/lib/initial-prompt-delivery.ts`）でキューに入れ、エージェントが `cliState === 'idle'` に達するまで待機します:

- 起動完了と `needs-input` のフォルダ信頼確認を自動的に待ちます。
- 準備が整うと `tmux send-keys -l` / ブラケットペースト（`sendPromptText`）でテキストを安全に送り、続いて送信を行います。
- `defaultPrompt` が設定された **CLI プロファイル** を選んだ場合、Launch Session ダイアログに自動で事前入力されるため、起動前に確認・調整できます。

## タブごとに分離された Git Worktree

Git リポジトリを指すワークスペース内で **Create isolated worktree** を有効にすると（`GET /api/git/worktrees`）:

- **ベースブランチ** — リポジトリ内で検出されたすべてのローカルおよびリモートブランチから選択できます。
- **ブランチ名** — リアルタイムで検証されます（`isValidGitBranchName`）。**Suggest branch** をクリックすると、初期プロンプトからきれいなスラッグを自動生成します（例: `feat/fix-oauth-callback`）。
- **既存ブランチを使用** — 指定したローカルブランチ名がすでに存在する場合、エラーにせずその既存ブランチへ Worktree を接続するためのチェックボックスが表示されます。

### Worktree の配置場所とワークスペースの安全性

管理対象の Worktree は次のパスに作成されます:

```text
~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>/
```

- Worktree タブにはタブバーにブランチ名を示す紫色の `GitBranch` バッジが表示されます。
- タブを右クリックして **Copy worktree path** を選ぶと、正確なディレクトリパスがクリップボードにコピーされます。
- **ワークスペースルートの保護**: Worktree タブを開いたりフォーカスしたりしても、ワークスペースのプライマリルートディレクトリ（`directories[0]`）は**絶対に上書きされない**ため、新しい通常タブは引き続きメインリポジトリで開始されます。

{% call callout('tip', 'CLI プロファイルごとに Worktree を自動有効化') %}
**設定 → CLI プロファイル** でプロファイル（コードレビュー用やリファクタリング用プリセットなど）の **Use Git worktree by default** をオンにすると、Launch Session ダイアログでそのプロファイルを選んだ際に Worktree 分離が自動的に有効になります。
{% endcall %}

## タブを閉じる際の安全なクリーンアップ

Worktree に紐づいたタブを閉じると、agentmux はファイルを黙って削除するのではなく **Worktree Close ダイアログ（`WorktreeCloseDialog`）** を開きます:

1. ライブのステータスチェック（`GET /api/git/worktrees?statusPath=...`）を実行し、未コミットの変更や未追跡ファイル（`dirty` + 変更ファイル数）を検出します。
2. 次の操作を選択します:
   - **Keep on disk** — Worktree ディレクトリとブランチを残したまま、タブと tmux セッションのみを閉じます。
   - **Remove worktree** — ディレクトリを削除します（未コミットの変更がある場合は、まず **Force remove even with uncommitted changes** に明示的にチェックを入れる必要があります）。
   - **Also delete branch** — Worktree を削除する際にローカル Git ブランチも同時に削除するオプションのチェックボックスです。

{% call callout('warning', 'パス封じ込めガード') %}
サーバ側の削除処理ではすべてのパスが `isManagedWorktreePath` で検証されるため、自動削除されるのは `~/.purplemux/worktrees/` 配下の Worktree のみに限定され、メインのリポジトリディレクトリが危険にさらされることはありません。
{% endcall %}

## 次のステップ

- **[対応エージェント & CLI プロファイル](/agentmux/ja/docs/agents-cli-profiles/)** — `defaultPrompt` と `defaultWorktree` を備えた再利用可能なプリセットを作成。
- **[コピー・貼り付け・コンテキストメニュー](/agentmux/ja/docs/clipboard-context-menus/)** — Worktree パスのコピーやワークスペース間でのタブ移動。
- **[Git ワークフローパネル](/agentmux/ja/docs/git-workflow/)** — 任意の Worktree タブ内で差分確認と同期を実行。
