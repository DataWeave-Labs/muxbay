---
title: サイドバー & エージェント設定
description: ドラッグ＆ドロップでサイドバーのショートカットを並び替え・非表示にし、クイックプロンプトを管理して、設定 → エージェントでデフォルトフラグやプロバイダを構成します。
eyebrow: カスタマイズ
permalink: /ja/docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

ドラッグ＆ドロップを使って下部 **サイドバー** のショートカットバーとチャット入力上の **クイックプロンプト** バーの両方をカスタマイズでき、**設定 (<kbd>⌘,</kbd>) → エージェント** で AI エージェントのグローバルデフォルトを構成できます。

## サイドバー項目

**設定 → サイドバー項目** を開きます。各エントリはサイドバー下部のアイコンボタンを制御します:

- グリップハンドルを **ドラッグ** して、組み込みとカスタムの両方のショートカットを並び替えます。
- スイッチを **トグル** して、リンクを削除せずに非表示にします。
- **Add Item** — **名前** を指定し、検索可能な `lucide-react` **アイコン** を選び、任意の `http(s)://` **URL** を設定します。
- カスタム項目の **編集 / 削除**、または **Reset to Default** で組み込み項目を復元します。

## クイックプロンプト

**設定 → クイックプロンプト** を開き、チャット / タイムライン入力バーの上にあるワンクリックチップをカスタマイズします:

- 組み込みチップ（**Commit** `/commit-commands:commit`、**Simplify** `/simplify`）のオン/オフ切り替えや並び替えが可能です。
- **Add prompt** をクリックして複数行プロンプトやスラッシュコマンドを保存し、グリップをドラッグして並び替え、いつでもカスタム項目を編集・削除できます。

## エージェント設定（**設定 → エージェント**）

これらの設定はダッシュボードから起動する新しいエージェントセッションと AI ヘルパーの動作を規定します:

### Skip Permission Checks

有効にすると、agentmux は新しいセッションへプロバイダ固有の非対話フラグを自動的に渡します:

| エージェント | 渡されるフラグ |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', '信頼できるリポジトリのみで使用してください') %}
**Skip Permission Checks** を有効にすると、エージェントは各ステップで確認を求めずにツールを実行しファイルを編集できるようになります。信頼できるリポジトリや分離された Git Worktree 内で作業するときのみ有効にしてください。
{% endcall %}

### Show Terminal with Agent

- **On（デフォルト）** — 新しいエージェントタブを **チャット/タイムライン** ビューと **生ターミナル** を左右に分割して開きます。
- **Off** — ターミナルを折りたたんだ状態で開き、チャット/タイムラインをペイン全体に表示します（<kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd> でいつでもターミナルモードへ切り替え可能です）。

### Git Help Agent & Daily Report Agent

- **Git Help Agent** — Git Sync 失敗時のトーストで **Ask Agent** をクリックした際に、対象として使用するプロバイダ（**Claude**、**Codex**、または **Gemini (`agy`)**）を選択します。
- **Daily Report Agent** — **ノート** で日次 Markdown サマリーを生成するプロバイダ（**Claude**、**Codex**、または **Gemini (`agy`)**）を選択します。

## 次のステップ

- **[設定完全ガイド](/agentmux/ja/docs/settings-reference/)** — 全 12 タブの設定リファレンス。
- **[対応エージェント & CLI プロファイル](/agentmux/ja/docs/agents-cli-profiles/)** — タスク別のエージェントフラグとデフォルト Worktree を保存。
- **[テーマとフォント](/agentmux/ja/docs/themes-fonts/)** — 外観、フォントサイズ、カスタム行間。
