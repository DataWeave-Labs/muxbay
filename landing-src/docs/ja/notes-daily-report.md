---
title: ノート (AI 日次レポート)
description: 選択した AI プロバイダによってローカル生成される、Claude・Codex・Gemini セッションの 1 日の終わりの Markdown サマリー。
eyebrow: AI エージェント & モード
permalink: /ja/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

1 日の終わりに、**agentmux** は **Claude Code**、**Codex**、**Gemini (`agy`)** にまたがるセッショントランスクリプトを読み取り、**ノート** (<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>) 内に 1 行ブリーフとプロジェクト別の Markdown サマリーを書き出すことができます。

## 1 日あたりに得られる内容

- **1 行ブリーフ** — ノート一覧に表示される簡潔なサマリー。
- **詳細ビュー** — H3 トピックセクションと箇条書きハイライトを備えたプロジェクト別 Markdown レポート（展開可能、セッション数および Est. API Value ヘッダ付き）。

## レポートの生成と AI プロバイダの選択

レポートはノート画面からオンデマンドで生成します（**生成（Generate）**、**再生成（Regenerate）**、または欠けている日付を順番に埋める **すべて生成（Generate all）**）。

サマリーを執筆する AI CLI は **設定 (<kbd>⌘,</kbd>) → エージェント → Daily Report Agent** で選択できます:

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', '言語はアプリ設定に従います') %}
レポートは **agentmux** に設定されている言語（対応する全 11 言語）で生成されます。**設定 → 一般** で言語を切り替えてから **再生成** をクリックすると、その日のレポートを新しい言語で書き直せます。
{% endcall %}

## 保存先とショートカット

| サーフェス | パス |
|---|---|
| サイドバー | **Notes** エントリ |
| ショートカット | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| 保存先 | `~/.purplemux/stats/daily-reports/<date>.json` |

すべてのトランスクリプトと生成されたレポートは `~/.purplemux/` 配下のローカルにとどまります。

## 次のステップ

- **[使用量・クォータ・/stats](/agentmux/ja/docs/usage-rate-limits/)** — マルチプロバイダのトークンチャートと Est. API Value KPI。
- **[設定完全ガイド](/agentmux/ja/docs/settings-reference/)** — Daily Report Agent プロバイダの変更。
- **[キーボードショートカット](/agentmux/ja/docs/keyboard-shortcuts/)** — ノート用の <kbd>⌘⇧E</kbd> を含むショートカット一覧。
