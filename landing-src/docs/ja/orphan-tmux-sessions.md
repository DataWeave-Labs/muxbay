---
title: tmux と孤立セッション管理
description: agentmux が tmux -L purple で各セッションを分離し、未接続の孤立セッションを検出して安全にアタッチまたはクリーンアップする方法。
eyebrow: ワークスペース & ターミナル
permalink: /ja/docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** のすべてのターミナルとエージェントタブは分離された tmux サーバ上で動作するため、ブラウザの更新、ネットワーク切断、デバイス切り替えをまたいでもセッションが生存し続けます。ときおり、クラッシュや手動での tmux コマンド、ワークスペース変更などの後に、どのタブからも参照されていない tmux セッションがディスク上で動き続けることがあります。**agentmux** はこれらの **孤立セッション（orphan sessions）** を可視化し、安全に復元または削除できるようにします。

## 分離された `purple` ソケット

agentmux はユーザー個人の `~/.tmux.conf` やデフォルトの tmux サーバには一切触れません:

- **専用ソケット**: `tmux -L purple`
- **カスタム設定**: `src/config/tmux.conf`（プレフィックスキー無効化、ステータスバー非表示、マウス有効）
- **タブセッション**: `pt-{wsId}-{paneId}-{tabId}` の形式で命名され、`~/.purplemux/workspaces/{wsId}/layout.json` で追跡
- **共有 GPTWork Codex セッション**: `pt-gptwork-*` の形式で命名され、GPTWork マニフェストから検出（外部の GPTWork が所有するため、共有タブを閉じても GPTWork のセッションは終了しません）

## 孤立 tmux セッションとは？

**孤立（orphan）セッション** とは、`purple` tmux ソケット（`listDetailedSessions()`）上で動作しているライブセッションのうち、どのワークスペースレイアウトのアクティブタブにも**アタッチされておらず**、かつ外部の GPTWork セッションでもないものを指します。

主な発生原因:

- タブのクリーンアップが完了する前のサーバクラッシュまたは強制再起動。
- `tmux -L purple new-session` による手動セッション作成。
- シェルが動作中のまま `layout.json` ファイルを削除または編集した場合。

## UI での孤立セッションの検出と管理

サイドバーを **SESSIONS** タブに切り替えます（サイドバー上部の **Sessions** をクリックするか、<kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd> を押します）:

- 孤立セッションが存在する場合、**SESSIONS** タブに正確な件数を示す **アンバー色のバッジ** が表示されます。
- Sessions パネル内の **Orphan tmux** セクションに、未接続の各セッションがセッション名・作業ディレクトリ・プロセス情報付きで一覧表示されます。

ここから 3 つの操作が可能です:

| 操作 | 内容 |
|---|---|
| **Attach** | 孤立 tmux セッションをアクティブな（または選択した）ワークスペースの新しいタブに紐づけて直接移動します — 作業内容は失われません |
| **Kill** | その単一の孤立 tmux セッションを即座に終了します |
| **Clean all** | 確認ダイアログを開き、未接続の孤立セッションを一括で終了します |

{% call callout('tip', '失われた作業を先に復元しましょう') %}
**Clean all** をクリックする前に、一覧に表示された孤立セッションの作業ディレクトリとタイトルを確認してください。長時間実行中のビルドやエージェントプロセスが内部で生きている場合は、**Attach** をクリックすればワークスペースタブとして即座に復帰できます。
{% endcall %}

## `409 Conflict` 安全ガード

バックエンド（`/api/system/tmux-sessions`）はセッションを終了する前に、すべてのワークスペースレイアウトと突き合わせて検証します。そのセッションが実際にはアクティブなタブにアタッチされている場合、`DELETE` は **`409 Conflict`** を返して終了を拒否し、稼働中の作業を誤って失うのを防ぎます。

## HTTP API と CLI での確認

シェルから `purple` ソケットを直接確認することもできます:

```bash
# 分離された agentmux ソケット上のすべてのセッションを一覧表示
tmux -L purple list-sessions
```

またはサーバ API を使用します:

- `GET /api/system/tmux-sessions` — `attachedCount` と `orphans` の一覧を返します。
- `POST /api/system/tmux-sessions` — 指定した孤立セッションをワークスペースタブにアタッチします。
- `DELETE /api/system/tmux-sessions` — 1 つの孤立セッションを終了するか、未接続の孤立セッションをすべてクリーンアップします（`409` アクティブタブ保護ガード付き）。

## 次のステップ

- **[レイアウトの保存と復元](/agentmux/ja/docs/save-restore/)** — アクティブなタブがブラウザの終了やサーバ再起動を乗り越える仕組み。
- **[ワークスペースとグループ](/agentmux/ja/docs/workspaces-groups/)** — `tmux rename-session` を使ったワークスペース間でのライブタブ移動。
- **[アーキテクチャ](/agentmux/ja/docs/architecture/)** — `node-pty`、WebSocket、`tmux -L purple` の連携構造。
