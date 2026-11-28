---
title: クイックスタート
description: Node.js と tmux があれば 1 分で agentmux を起動できます。
eyebrow: はじめに
permalink: /ja/docs/quickstart/index.html
---
{% from "docs/callouts.njk" import callout %}

agentmux はウェブネイティブのマルチプレクサです。すべての Claude Code セッションを 1 つのダッシュボードで管理し、`tmux` でセッションを永続化し、デスクからでもスマートフォンからでも使えるよう設計されています。

## 始める前に

agentmux をホストするマシンには 2 つのものが必要です。

- **Node.js 20 以上** — `node -v` で確認。
- **tmux** — `tmux -V` で確認。3.0 以上であれば OK。

{% call callout('note', 'macOS / Linux のみ') %}
Windows は公式にはサポートしていません。agentmux は `node-pty` と tmux に依存しており、これらは Windows ネイティブでは動作しないためです。WSL2 では大抵動きますが、テスト対象外です。
{% endcall %}

## 実行

コマンド 1 つ。グローバルインストールも不要です。

```bash
git clone https://github.com/byackee/agentmux.git
```

`8022` ポートで agentmux が起動します。ブラウザで開いてください。

```
http://localhost:8022
```

初回起動では、パスワードの設定と最初のワークスペース作成までが案内されます。

{% call callout('tip') %}
永続的にインストールしたい場合は `pnpm add -g @byackee/agentmux && agentmux` でも同じように動きます。アップデートは `pnpm up -g @byackee/agentmux` 1 回で済みます。
{% endcall %}

## Claude セッションを開く

ダッシュボードで:

1. 任意のワークスペースで **新しいタブ** をクリックします。
2. **Claude** テンプレートを選ぶか、普通のターミナルで `claude` を実行します。
3. agentmux が実行中の Claude CLI を検出し、ステータス・ライブタイムライン・権限プロンプトをリアルタイムに表示し始めます。

ブラウザを閉じてもセッションは維持されます — tmux がサーバ上でプロセスを生かし続けるためです。

## スマートフォンから接続する

デフォルトでは agentmux は `localhost` のみで待ち受けます。安全に外部からアクセスするには Tailscale Serve を使ってください (WireGuard + 自動 HTTPS、ポートフォワーディング不要):

```bash
tailscale serve --bg 8022
```

スマートフォンで `https://<machine>.<tailnet>.ts.net` を開き、**共有 → ホーム画面に追加** をタップすれば、agentmux が PWA としてインストールされ、バックグラウンドでも Web Push 通知を受け取れます。

詳細は [Tailscale アクセス](/agentmux/ja/docs/tailscale/) を、iOS / Android 固有の手順は [PWA セットアップ](/agentmux/ja/docs/pwa-setup/) を参照してください。

## 次のステップ

- **[インストール](/agentmux/ja/docs/installation/)** — プラットフォーム別の詳細、macOS ネイティブアプリ、自動起動。
- **[ブラウザサポート](/agentmux/ja/docs/browser-support/)** — デスクトップ / モバイルの互換性マトリクス。
- **[最初のセッション](/agentmux/ja/docs/first-session/)** — ダッシュボードのガイドツアー。
- **[キーボードショートカット](/agentmux/ja/docs/keyboard-shortcuts/)** — すべてのバインディングを 1 つの表で。
