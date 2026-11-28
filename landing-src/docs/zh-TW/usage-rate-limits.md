---
title: 用量、配額與 /stats
description: Claude、Codex 與 Gemini (agy) 的即時 5 小時與 7 天配額條，加上含預估 API 價值 KPI 的多提供商 /stats v4 分析面板。
eyebrow: AI 代理與模式
permalink: /zh-TW/docs/usage-rate-limits/index.html
---
{% from "docs/callouts.njk" import callout %}

在工作中途撞到用量上限非常打斷節奏。**agentmux** 直接把 **Claude Code**、**Codex** 與 **Gemini (`agy`)** 的 **5 小時** 與 **7 天** 配額量表拉到側邊欄，並提供本地多提供商 **`/stats`** 分析儀表板。

## 多提供商側邊欄配額量表

在側邊欄底部，**5h** 與 **7d** 長條會顯示已消耗百分比、距重設剩餘時間，以及一條淡色的步調預測條：

| 提供商 | 資料來源 |
|---|---|
| **Claude Code** | `~/.purplemux/statusline.sh` 將 Claude statusline JSON POST 到 `/api/status/statusline` |
| **Codex** | 內建 Codex 工作階段速率限制追蹤 |
| **Gemini (`agy`)** | `~/.cache/antigravity-quota-gauge/latest.json`（來自 `antigravity-quota-gauge`） |

### 顏色閾值

| 已使用 | 顏色 |
|---|---|
| 0–49 % | 青色 — 從容 |
| 50–79 % | 琥珀色 — 控制節奏 |
| 80–100 % | 紅色 — 即將到達視窗上限 |

{% call callout('tip', '預測比原始百分比更實用') %}
每條實心條後方的淡色條代表依目前消耗速率在視窗重設前將會落到的位置 — 在實際撞到 100 % 之前就給你早期預警。
{% endcall %}

## `/stats` 儀表板（`⌘⇧U` / `Ctrl+Shift+U`）

從側邊欄或按 <kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd> 開啟用量分析。你可以查看 **Claude**、**Codex**、**Gemini** 或 **彙總（`Claude + Codex + Gemini`）** 檢視：

### 概覽卡片與 **預估 API 價值（Est. API Value）**

四張 KPI 卡片 — **總工作階段數**、**預估 API 價值（總計）**、**預估 API 價值（今日）** 與 **預估 API 價值（本月）** — 附帶與前期比較的趨勢變化。

{% call callout('note', '「預估 API 價值」代表什麼') %}
Token 用量會以公開 API 費率換算，讓你能在 Claude、Codex 與 Gemini 之間以統一基準比較活動量。若你使用固定月費方案（Claude Pro/Max、ChatGPT Plus/Pro、Google AI 方案），**預估 API 價值** 代表等值的 API 消耗量 — 而非你的每月帳單。
{% endcall %}

### 圖表與明細拆解

- **各模型 Token 用量** — 按日堆疊長條圖，依模型與 token 類型（輸入、輸出、cache reads、cache writes）拆解。
- **每專案分項** — 每個工作目錄的工作階段數、訊息數、token 數與預估 API 價值，支援向下鑽取圖表。
- **活動與連勝** — 30 天活動曲線，包含最長連勝、目前連勝、活躍天數與平均每日工作階段數。
- **週時間軸** — 日 × 小時熱力圖，顯示一週內的並行使用模式。

## 準確度與快取 v4

統計引擎（`~/.purplemux/stats/cache.json`，`CACHE_VERSION = 4`）完全離線讀取本機 JSONL 紀錄（`~/.claude/projects/`、`~/.codex/sessions/` 與 Gemini 紀錄），並套用三項準確度防護：

- **跨檔案去重複**：依 `usageId` 去重，確保恢復的或重疊的 JSONL 紀錄永遠不會被重複計算。
- **合成訊息過濾**：過濾僅含工具結果的 `user` 條目，避免人類 prompt 數量膨脹。
- **本地時區分桶**：讓每日與每小時圖表對齊你的本地時鐘，而非 UTC。

## 下一步

- **[筆記（AI 每日報告）](/agentmux/zh-TW/docs/notes-daily-report/)** — 從這些工作階段產生的每日結束 Markdown 簡報。
- **[支援的代理與 CLI 設定檔](/agentmux/zh-TW/docs/agents-cli-profiles/)** — Claude、Codex 與 Gemini (`agy`) 的設定細節。
- **[資料目錄](/agentmux/zh-TW/docs/data-directory/)** — `~/.purplemux/stats/` 快取是如何儲存的。
