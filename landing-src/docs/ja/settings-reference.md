---
title: 設定完全ガイド
description: 設定 (⌘, / Ctrl+,) の全タブとオプションのリファレンス — 一般、外観、ターミナル、エージェント、CLI プロファイル、通知、エディタ、認証、Tailscale、クイックプロンプト、サイドバー項目、システム。
eyebrow: カスタマイズ
permalink: /ja/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

<kbd>⌘,</kbd> (macOS) または <kbd>Ctrl+,</kbd> (Linux/Windows)、あるいはサイドバーの歯車ボタンからいつでも **設定（Settings）** を開けます。設定は **12 のタブ** に整理されており、ローカルの `~/.purplemux/config.json`（およびプロファイル、プロンプト、サイドバーリンク用の専用 JSON ファイル）に永続保存されます。

## 1. 一般（General）

- **Language** — UI と AI 日次レポートの言語を **11 言語** で切り替え: English, 한국어, 日本語, 中文（简体）, 中文（繁體）, Español, Français, Deutsch, Português (BR), Русский, Türkçe。
- **Theme** — **Light**、**Dark**、または **System**（Electron アプリでは macOS ネイティブテーマと同期）。
- **Font Size** — **Normal**、**Large**、または **X-Large**。
- **Line Spacing** — **Tight**、**Normal**、**Relaxed**、または **Custom**（数値での line-height 入力）。
- **Keyboard Shortcuts** — インタラクティブなショートカット早見表・キーバインドエディタへ直接ジャンプするボタン。
- **バージョンフッター** — 実行中の `agentmux` バージョンとコミットハッシュを表示します。

## 2. 外観（Appearance）

- **Custom CSS** — アプリ UI に適用するライブ CSS エディタ（**Apply** と **Reset** 操作付き）。
- **Available CSS Variables** — **Surface**、**Text**、**Interactive**、**Border**、**Palette**、**Semantic** トークンごとに分類された展開可能なリファレンス（`--background`、`--sidebar`、`--primary`、`--ui-purple`、`--positive`、`--claude-active` など）。

レシピ集は [カスタム CSS](/agentmux/ja/docs/custom-css/) をご覧ください。

## 3. ターミナル（Terminal）

- **Terminal Color Theme** — `xterm.js` 用の独立した **Dark** / **Light** テーマグリッド（Catppuccin、Dracula、Tokyo Night、GitHub Light など）。アプリのテーマ変更時に自動で切り替わります。
- **Mobile Touch Key Bar** — モバイルキーボード上部に補助キーバー（`Esc`、`Tab`、`Ctrl`、矢印、`Paste`）を表示する条件を選択: **Auto**（タッチデバイスのみ）、**Always**、または **Never**。

## 4. エージェント（Agent）

ダッシュボードから起動する AI エージェントタブのデフォルト動作を制御します:

- **Skip Permission Checks** — **Claude** と **Gemini (`agy`)** には `--dangerously-skip-permissions` を、**Codex** には `--yolo` を渡します。信頼できるリポジトリでのみ有効にしてください。
- **Show Terminal with Agent** — **On** の場合、エージェントタブはライブのチャット/タイムラインビューと背後の生ターミナルを**並べて**分割表示します。**Off** の場合、チャット/タイムラインがペイン全体に表示されます（いつでもビューを切り替え可能）。
- **Git Help Agent** — Git Sync 失敗時に **Ask Agent** をクリックした際、コンテキストを受け取るプロバイダ（**Claude**、**Codex**、**Gemini**）を選択します。
- **Daily Report Agent** — **ノート** でサマリーを生成するプロバイダ（**Claude**、**Codex**、**Gemini**）を選択します。

## 5. CLI プロファイル（CLI Profiles）

`~/.purplemux/cli-profiles.json` に保存される再利用可能なプリセットの作成、編集、複製、有効化切り替え、削除を行います:

- **Base Provider**（`claude`、`codex`、`agy`、`pi`、`omp`、または `custom`）を選び、追加フラグやフルのカスタムコマンド、任意の **Default Prompt**、**Use Git worktree by default** を設定できます。
- 有効化されたプロファイルは、ワンクリックの **+** メニューと **Launch Session** ダイアログの両方に表示されます。

詳しくは [対応エージェント & CLI プロファイル](/agentmux/ja/docs/agents-cli-profiles/) をご覧ください。

## 6. 通知（Notifications）

- **Enable Web Push Notifications** — 現在のブラウザ / PWA を購読します（HTTPS または `localhost` が必要）。ブラウザの許可が拒否されている場合や Push API が利用できない場合は明確な警告が表示されます。
- **Subscribed Devices** — 登録済みエンドポイントをプラットフォーム別（`Apple`、`Chrome / Android`、`Firefox`、`Windows`）のラベル付きで一覧表示し、**This device** をマークして、古い購読を削除できます。
- **Completion Toasts** — エージェントがターンを完了した際のアプリ内トーストポップアップのオン/オフ、**Toast Duration**（`1–60` 秒）、**Desktop** と **Mobile** それぞれの表示位置を設定します。

## 7. エディタ（Editor）

ワークスペースや diff ビューに表示される **Open in Editor** アクションを設定します:

- **プリセット**: **Off**、**VS Code**、**Cursor**、**code-server**、または **Custom**。
- **code-server**: HTTP/HTTPS URL を入力します（`?folder=...` が自動付与されます）。
- **Custom テンプレート**: `{folder}` または `{folderEncoded}` を使った任意の URI / URL テンプレートを入力します（例: `myeditor://open?path={folderEncoded}`）。入力欄の下にライブプレビューが表示されます。

## 8. 認証（Auth）

- **Change Password** — ダッシュボードのログインパスワードを設定・更新します（`~/.purplemux/config.json` に `scrypt` でハッシュ保存）。8 桁のランダムな 16 進パスワードを生成するサイコロボタン付きです。
- 新しいパスワードの適用にはサーバ / アプリの再起動が必要です。パスワードを忘れた場合は `~/.purplemux/config.json` を削除して再起動し、オンボーディングを再実行してください。

## 9. Tailscale

- Tailscale のインストール / 接続状態を確認し、Tailscale Serve（`tailscale serve --bg 8022`）経由のリモート HTTPS アクセスを管理します。[Tailscale アクセス](/agentmux/ja/docs/tailscale/) を参照してください。

## 10. クイックプロンプト（Quick Prompts）

- チャット / タイムライン入力バーの上に表示されるワンクリックプロンプトチップ（`~/.purplemux/quick-prompts.json`）を管理します: ハンドルをドラッグして並び替え、組み込みプロンプト（**Commit**、**Simplify**）のオン/オフ切り替え、カスタムの複数行プロンプトの追加・編集・削除、デフォルトへのリセットが可能です。

## 11. サイドバー項目（Sidebar Items）

- サイドバー下部のショートカットアイコン（`~/.purplemux/sidebar-items.json`）をカスタマイズします: ドラッグによる並び替え、組み込みリンクの表示切り替え、検索可能な `lucide-react` アイコンピッカーを使ったカスタム URL の追加が可能です。

## 12. システム（System）

- **Network Access** — バインドインタフェースポリシー: **Localhost only**（`127.0.0.1`）、**Tailscale**、または **All interfaces**（`0.0.0.0`）。`HOST` 環境変数で上書きされている場合はロックされ、localhost 以外へ変更すると再起動が促されます。
- **Start Server at Login** *(macOS Electron アプリのみ)* — `com.purplemux.server` LaunchAgent をインストール・管理します。
- **Show System Resources** *(Electron アプリのみ)* — 画面上のライブ CPU / RAM インジケータの表示を切り替えます。
- **Attached Images** — **Clean now** で `~/.purplemux/uploads/` 配下のすべての一時アップロード画像を即座に削除します（24 時間以上経過したファイルは起動時にも自動削除されます）。
- **Reset tmux Server** — `/reset` 経由で分離された `purple` tmux 状態を再起動する破壊的リセット（`Reset`）を実行します。

## 次のステップ

- **[サイドバー & エージェント設定](/agentmux/ja/docs/sidebar-options/)** — クイックプロンプト、サイドバーリンク、エージェントトグルの詳細。
- **[データディレクトリ](/agentmux/ja/docs/data-directory/)** — 各設定タブの背後にある正確な JSON ファイル一覧。
- **[セキュリティと認証](/agentmux/ja/docs/security-auth/)** — パスワードハッシュ化、`x-pmux-token`、安全なネットワークバインド。
