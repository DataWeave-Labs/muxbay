---
title: 支援的代理與 CLI 設定檔
description: 並排執行 Claude Code、Codex、Gemini (agy)、Pi、Oh My Pi (omp) 與自訂 CLI 設定檔，享受即時時間軸、配額追蹤與可重用預設。
eyebrow: AI 代理與模式
permalink: /zh-TW/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** 是一個多代理工程駕駛艙。你可以在同一個工作區內並排執行 **Claude Code**、**OpenAI Codex**、**Google Gemini (`agy`)**、**Pi**、**Oh My Pi (`omp`)** 以及你自己的自訂 CLI 工具 — 並可儲存可重用的 **CLI 設定檔（CLI Profiles）** 實現一鍵啟動。

## 支援的代理矩陣

| 代理 | 即時時間軸 | 5h / 7d 配額 | 工作階段恢復 | Git Worktree | 初始 Prompt | 略過權限旗標 |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ 狀態列 (`statusline.sh`) | ✅ 一鍵與自動恢復 | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ 內建 | ✅ 清單與共用 GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ Transcript JSONL | ✅ `antigravity-quota-gauge` | ✅ 清單與 <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`、`~/.omp/` | ✅ | ✅ `--resume` 與 TUI hook | ✅ | ✅ | — |
| **自訂設定檔** | 終端機（或基礎 UI） | 透過 `baseProvider` | 透過指令 | ✅ 選填預設 | ✅ `defaultPrompt` | 自訂指令 / 旗標 |

## 各提供商重點

### Claude Code
- 從 `~/.claude/projects/` 讀取 JSONL 紀錄，並透過 hooks（`~/.purplemux/hooks.json`）驅動即時狀態（`busy`、`needs-input`、`ready-for-review`）。
- 透過 `~/.purplemux/statusline.sh` 追蹤 5h/7d 配額。
- 支援一鍵恢復、伺服器重啟後自動恢復，以及啟用 **略過權限檢查** 時傳入 `--dangerously-skip-permissions`。

### OpenAI Codex
- 讀取 `~/.codex/sessions/` 並追蹤內建速率限制。
- 啟用 **略過權限檢查** 時支援 `--yolo`。
- 可透過 `pt-gptwork-*` manifest 直接掛載共用的 **GPTWork** Codex tmux 工作階段（`GPTWORK_CODEX_TUI_TRANSPORT=tmux`），無須重複啟動程序 — 且關閉共用分頁永遠不會終止 GPTWork 的工作階段。

### Gemini (`agy`)
- 原生 `agy-cli` 面板，提供即時 JSONL 紀錄時間軸、工作區工作階段清單（`/api/agy/sessions`）與狀態 hooks（`agy-hook.sh`）。
- 透過讀取 `~/.cache/antigravity-quota-gauge/latest.json` 在側邊欄顯示 5h/7d 配額條。
- 完整納入 `/stats` 分析、**Git 協助代理**、**每日報告**、**略過權限檢查**（`--dangerously-skip-permissions`）與快速模式切換（<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>）。

### Pi 與 Oh My Pi (`omp`)
- 專用面板讀取 `~/.pi/` 與 `~/.omp/`，提供時間軸串流、`--resume` / `--session` 啟動，以及透過 `session_before_switch` hook 即時追蹤 TUI 內的 `/resume` 切換。

## 可設定的 CLI 設定檔（CLI Profiles）

不必每次開啟分頁都重複輸入相同的 CLI 旗標、模型覆寫或 prompts，你可以在 **設定 (<kbd>⌘,</kbd>) → CLI 設定檔** 中定義可重用的 **CLI 設定檔**。

設定檔會持久化儲存在 `~/.purplemux/cli-profiles.json`。

### 設定檔欄位

| 欄位 | 說明 |
|---|---|
| **設定檔名稱** | 顯示在 **+** 選單、行動裝置新增分頁對話框與啟動工作階段對話框的標籤（最多 60 個字元） |
| **基礎提供商** | `claude`、`codex`、`agy` (Gemini)、`pi`、`omp` 或 `custom` |
| **額外旗標** *(適用於內建提供商)* | 附加到提供商啟動指令後的參數（如 `--model opus`、`--sandbox workspace-write`） |
| **完整指令** *(適用於 `custom`)* | 在新終端機分頁內執行的完整 shell 指令（單行，選擇 `custom` 時必填） |
| **預設 Prompt** *(選填)* | 透過啟動工作階段啟動時自動預填為初始 Prompt（或在啟動時自動排隊送出） |
| **預設使用 Git worktree** | 在啟動工作階段中選取此設定檔時，自動開啟隔離 worktree 建立開關 |
| **啟用開關** | 控制在啟動選單中的顯示狀態，無須刪除設定檔 |

### 範例預設

- **Claude Opus Reviewer**：基礎 `claude` · 額外旗標 `--model opus` · 預設 worktree `開` · 預設 prompt `"Review the current branch diff for regressions and missing tests."`
- **Gemini Fast Fix**：基礎 `agy` · 額外旗標 *(任何自訂 CLI 旗標)* · 預設 worktree `開`
- **Custom Aider / Script**：基礎 `custom` · 指令 `aider --watch-files` · 在專屬終端機分頁中執行

{% call callout('tip', '一鍵啟動或透過啟動工作階段開啟') %}
已啟用的 CLI 設定檔會直接出現在 **+** 分頁選單供一鍵啟動，同時也會出現在 **啟動工作階段…** 的目標下拉選單中，讓你在啟動前覆寫 prompt、分支或 worktree。
{% endcall %}

## 下一步

- **[終端機與聊天模式（時間軸）](/agentmux/zh-TW/docs/live-session-view/)** — 在時間軸、終端機、並排與差異檢視之間切換。
- **[Git Worktree 與啟動對話框](/agentmux/zh-TW/docs/worktrees-launch/)** — 在隔離的分支 worktree 中啟動任何代理或設定檔。
- **[完整設定指南](/agentmux/zh-TW/docs/settings-reference/)** — 設定略過權限檢查與預設代理提供商。
