---
title: 用量、配额与 /stats
description: Claude、Codex 与 Gemini (agy) 的实时 5 小时与 7 天配额条，加上带有预估 API 价值 KPI 的多提供商 /stats v4 分析面板。
eyebrow: AI 智能体与模式
permalink: /zh-CN/docs/usage-rate-limits/index.html
---
{% from "docs/callouts.njk" import callout %}

做到一半撞到速率限制非常打断心流。**agentmux** 将 **Claude Code**、**Codex** 和 **Gemini (`agy`)** 的 **5 小时** 与 **7 天** 配额进度条直接放进侧边栏，并提供本地多提供商 **`/stats`** 分析仪表盘。

## 多提供商侧边栏配额条

在侧边栏底部，**5h** 和 **7d** 进度条会显示已消耗百分比、距离重置的剩余时间，以及一条淡淡的速率预测条：

| 提供商 | 数据源 |
|---|---|
| **Claude Code** | `~/.purplemux/statusline.sh` 将 Claude 状态行 JSON POST 到 `/api/status/statusline` |
| **Codex** | 内置 Codex 会话速率限制追踪 |
| **Gemini (`agy`)** | `~/.cache/antigravity-quota-gauge/latest.json`（来自 `antigravity-quota-gauge`） |

### 颜色阈值

| 已用 | 颜色 |
|---|---|
| 0–49 % | 青绿色 — 宽松 |
| 50–79 % | 琥珀色 — 注意节奏 |
| 80–100 % | 红色 — 即将触及窗口上限 |

{% call callout('tip', '预测比原始百分比更有用') %}
每条实心条背后的淡淡背景条表示按当前消耗速度在窗口重置前预计会达到的位置 — 让你在真正触及 100 % 之前就能获得早期预警。
{% endcall %}

## `/stats` 仪表盘（`⌘⇧U` / `Ctrl+Shift+U`）

从侧边栏或按 <kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd> 打开用量分析。你可以分别查看 **Claude**、**Codex**、**Gemini**，或 **聚合视图（`Claude + Codex + Gemini`）**：

### 概览卡片与 **预估 API 价值（Est. API Value）**

四张 KPI 卡片 — **总会话数**、**预估 API 价值（总计）**、**预估 API 价值（今日）** 和 **预估 API 价值（本月）** — 并附带环比变化趋势。

{% call callout('note', '“预估 API 价值”代表什么') %}
Token 用量按公开 API 单价折算，以便你统一对比 Claude、Codex 和 Gemini 之间的使用强度。如果你使用的是包月订阅（Claude Pro/Max、ChatGPT Plus/Pro、Google AI 方案），**预估 API 价值** 代表等效的 API 消耗量 — 而非你的月账单费用。
{% endcall %}

### 图表与明细拆解

- **按模型的 Token 用量** — 按日堆叠柱状图，按模型及 token 类型（input、output、cache reads、cache writes）拆解。
- **按项目拆解** — 每个工作目录的会话数、消息数、token 数和预估 API 价值，支持点击下钻查看图表。
- **活跃度与连续天数** — 30 天活跃曲线，显示最长连续天数、当前连续天数、活跃天数和日均会话数。
- **每周时间线** — 日 × 小时热力图，直观展现一周内的并发使用模式。

## 准确性与缓存 v4

统计引擎（`~/.purplemux/stats/cache.json`，`CACHE_VERSION = 4`）完全离线读取本地 JSONL 转录文件（`~/.claude/projects/`、`~/.codex/sessions/` 以及 Gemini 转录），并应用三项准确性保障：

- **跨文件去重**：按 `usageId` 去重，确保恢复的会话或重叠的 JSONL 日志永远不会被重复计算。
- **合成消息过滤**：过滤仅包含工具结果的 `user` 条目，避免人工提示词数量虚高。
- **本地时区聚合**：按你的本地时钟而非 UTC 对每日和每小时图表进行分桶。

## 下一步

- **[笔记（AI 每日报告）](/agentmux/zh-CN/docs/notes-daily-report/)** — 基于这些会话生成的每日 Markdown 简报。
- **[支持的智能体与 CLI 配置](/agentmux/zh-CN/docs/agents-cli-profiles/)** — Claude、Codex 和 Gemini (`agy`) 的配置详情。
- **[数据目录](/agentmux/zh-CN/docs/data-directory/)** — `~/.purplemux/stats/` 缓存是如何存储的。
