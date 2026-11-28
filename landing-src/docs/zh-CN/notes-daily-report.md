---
title: 笔记（AI 每日报告）
description: 由你选择的 AI 提供商在本地生成的每日 Markdown 摘要，涵盖你的 Claude、Codex 和 Gemini 会话。
eyebrow: AI 智能体与模式
permalink: /zh-CN/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

一天结束时，**agentmux** 可以读取你在 **Claude Code**、**Codex** 和 **Gemini (`agy`)** 中的会话转录，并在 **笔记**（<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>）中撰写一句话简报以及按项目分组的 Markdown 总结。

## 每天包含的内容

- **一句话简报** — 直接展示在笔记列表中的简明摘要。
- **详细视图** — 可展开的按项目分组 Markdown 报告，带 H3 主题小节和要点列表，以及会话数量和预估 API 价值标头。

## 生成报告与选择 AI 提供商

报告在笔记视图中按需生成（支持 **生成**、**重新生成**，或点击 **生成全部** 依次补全缺失日期）。

你可以在 **设置 (<kbd>⌘,</kbd>) → 智能体 → 每日报告智能体** 中选择由哪个 AI CLI 撰写摘要：

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', '语言跟随应用') %}
报告会使用 **agentmux** 当前设置的语言生成（支持全部 11 种语言）。在 **设置 → 通用** 中切换语言后点击 **重新生成**，即可用新语言重写当天的报告。
{% endcall %}

## 存储与快捷键

| 入口 | 路径 |
|---|---|
| 侧边栏 | **笔记** 入口 |
| 快捷键 | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| 存储位置 | `~/.purplemux/stats/daily-reports/<date>.json` |

所有转录与生成的报告都保存在本地 `~/.purplemux/` 下。

## 下一步

- **[用量、配额与 /stats](/agentmux/zh-CN/docs/usage-rate-limits/)** — 多提供商 token 图表与预估 API 价值 KPI。
- **[完整设置指南](/agentmux/zh-CN/docs/settings-reference/)** — 更改每日报告智能体提供商。
- **[键盘快捷键](/agentmux/zh-CN/docs/keyboard-shortcuts/)** — 包含打开笔记的 <kbd>⌘⇧E</kbd>。
