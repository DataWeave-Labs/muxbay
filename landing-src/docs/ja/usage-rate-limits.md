---
title: 使用量・クォータ・/stats
description: Claude、Codex、Gemini (agy) のリアルタイム 5 時間・7 日クォータバーと、Est. API Value KPI を備えたマルチプロバイダ /stats v4 アナリティクス。
eyebrow: AI エージェント & モード
permalink: /ja/docs/usage-rate-limits/index.html
---
{% from "docs/callouts.njk" import callout %}

作業の途中でレート制限に達すると集中が途切れます。**agentmux** は **Claude Code**、**Codex**、**Gemini (`agy`)** の **5 時間** および **7 日** クォータゲージをサイドバーへ直接表示し、ローカルのマルチプロバイダ **`/stats`** アナリティクスダッシュボードを提供します。

## マルチプロバイダのサイドバークォータゲージ

サイドバー下部の **5h** と **7d** バーには、消費割合、リセットまでの残り時間、そして淡いペース予測バーが表示されます:

| プロバイダ | データソース |
|---|---|
| **Claude Code** | `~/.purplemux/statusline.sh` が `/api/status/statusline` に POST する Claude statusline JSON |
| **Codex** | 組み込みの Codex セッションレート制限トラッキング |
| **Gemini (`agy`)** | `~/.cache/antigravity-quota-gauge/latest.json`（`antigravity-quota-gauge` 由来） |

### カラーのしきい値

| 使用率 | カラー |
|---|---|
| 0–49 % | ティール — 余裕あり |
| 50–79 % | アンバー — ペース配分に注意 |
| 80–100 % | レッド — ウィンドウ上限に接近 |

{% call callout('tip', '生のパーセンテージより役立つ予測バー') %}
各実線バーの背後に表示される淡いバーは、現在の消費ペースのまま進んだ場合にウィンドウリセット前に到達する見込み使用量を示しており、100 % に達するずっと前に早期警告してくれます。
{% endcall %}

## `/stats` ダッシュボード (<kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd>)

サイドバーまたは <kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd> から使用量アナリティクスを開きます。**Claude**、**Codex**、**Gemini**、または **統合（`Claude + Codex + Gemini`）** ビューを確認できます:

### 概要カード & **Est. API Value**

4 つの KPI カード — **Total sessions**、**Est. API Value (Total)**、**Est. API Value (Today)**、**Est. API Value (This month)** — が前期比のトレンドとともに表示されます。

{% call callout('note', '「Est. API Value」の意味') %}
Claude、Codex、Gemini 間でアクティビティを均一に比較できるよう、トークン使用量を公開 API レートで換算しています。定額プラン（Claude Pro/Max、ChatGPT Plus/Pro、Google AI プラン）を利用している場合、**Est. API Value** は月額請求額ではなく API 換算相当額を表します。
{% endcall %}

### チャート & 内訳

- **モデル別トークン使用量** — モデルとトークン種別（入力、出力、キャッシュ読込、キャッシュ書込）ごとに積み上げられた日別バー。
- **プロジェクト別内訳** — 作業ディレクトリごとのセッション数、メッセージ数、トークン数、Est. API Value（ドリルダウンチャート付き）。
- **アクティビティ & ストリーク** — 30 日間のアクティビティ曲線、最長ストリーク、現在のストリーク、アクティブ日数、1 日平均セッション数。
- **週間タイムライン** — 1 週間の同時実行パターンを示す曜日 × 時間帯ヒートマップ。

## 精度とキャッシュ v4

統計エンジン（`~/.purplemux/stats/cache.json`、`CACHE_VERSION = 4`）は、ローカルの JSONL トランスクリプト（`~/.claude/projects/`、`~/.codex/sessions/`、Gemini トランスクリプト）を完全にオフラインで読み込み、3 つの精度ガードを適用します:

- **`usageId` によるファイル横断の重複排除** — 再開されたり重複したりした JSONL ログが二重計上されないようにします。
- **合成メッセージのフィルタリング** — ツール結果のみの `user` エントリが人間のプロンプトとして水増し計上されるのを防ぎます。
- **ローカルタイムゾーンでのバケット分割** — 日別・時間別チャートが UTC ではなくローカル時刻に合わせて集計されます。

## 次のステップ

- **[ノート (AI 日次レポート)](/agentmux/ja/docs/notes-daily-report/)** — これらのセッションから生成される 1 日の終わりの Markdown サマリー。
- **[対応エージェント & CLI プロファイル](/agentmux/ja/docs/agents-cli-profiles/)** — Claude、Codex、Gemini (`agy`) のセットアップ詳細。
- **[データディレクトリ](/agentmux/ja/docs/data-directory/)** — `~/.purplemux/stats/` キャッシュの保存方法。
