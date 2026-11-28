---
title: 筆記（AI 每日報告）
description: 由你選擇的 AI 提供商在本機產生的每日結束 Markdown 摘要，涵蓋你的 Claude、Codex 與 Gemini 工作階段。
eyebrow: AI 代理與模式
permalink: /zh-TW/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

在一天結束時，**agentmux** 可以讀取你在 **Claude Code**、**Codex** 與 **Gemini (`agy`)** 的工作階段紀錄，並在 **筆記**（<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>）中寫出一段單行簡報以及依專案分類的 Markdown 摘要。

## 每天能獲得什麼

- **單行簡報** — 顯示在筆記清單中的簡明摘要。
- **詳細檢視** — 可展開的依專案分組 Markdown 報告，含 H3 主題區段與重點列表，並附上工作階段數量與預估 API 價值標頭。

## 產生報告與選擇 AI 提供商

報告可在筆記檢視中依需求產生（支援 **產生**、**重新產生**，或點擊 **全部產生** 依序補齊缺漏的日期）。

你可以在 **設定 (<kbd>⌘,</kbd>) → 代理 → 每日報告代理** 中選擇由哪個 AI CLI 撰寫摘要：

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', '語系跟隨 App') %}
報告會以 **agentmux** 目前設定的語言產生（支援全部 11 種語系）。在 **設定 → 一般** 切換語言後點選 **重新產生**，即可改以該語言重寫當天的報告。
{% endcall %}

## 儲存位置與快速鍵

| 介面 | 路徑 |
|---|---|
| 側邊欄 | **筆記** 項目 |
| 快速鍵 | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| 儲存位置 | `~/.purplemux/stats/daily-reports/<date>.json` |

所有紀錄與產生的報告都保留在本機 `~/.purplemux/` 之下。

## 下一步

- **[用量、配額與 /stats](/agentmux/zh-TW/docs/usage-rate-limits/)** — 多提供商 token 圖表與預估 API 價值 KPI。
- **[完整設定指南](/agentmux/zh-TW/docs/settings-reference/)** — 變更每日報告代理提供商。
- **[鍵盤快速鍵](/agentmux/zh-TW/docs/keyboard-shortcuts/)** — 包含開啟筆記的 <kbd>⌘⇧E</kbd>。
