---
title: 終端機與聊天模式（時間軸）
description: 在任何 AI 代理工作階段上自由切換聊天/時間軸模式、原始終端機模式、並排分割檢視與 Git Diff。
eyebrow: AI 代理與模式
permalink: /zh-TW/docs/live-session-view/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** 中的每個 AI 代理分頁（**Claude Code**、**Codex**、**Gemini (`agy`)**、**Pi**、**Oh My Pi (`omp`)**）都由 `tmux -L purple` 內的真實 shell 驅動。依據你的工作偏好，你可以在 **聊天 / 時間軸模式**、**原始終端機模式** 或 **並排分割** 下操作完全相同的即時工作階段。

## 檢視同一個工作階段的三種方式

1. **聊天 / 時間軸模式** — 即時解析代理的 JSONL 紀錄檔，將使用者 prompts、Markdown 回覆、工具呼叫、sub-agent、任務與行內權限提示排版為結構化卡片。
2. **終端機模式（`xterm.js`）** — 直接連至 tmux PTY 的原始互動式終端機檢視。非常適合執行 slash commands、TUI 選擇器（`/resume`），或在代理旁執行 shell 指令。
3. **並排分割** — 當啟用 **設定 → 代理 → 與代理一同顯示終端機**（預設開啟）時，結構化的聊天/時間軸與原始終端機會並排顯示在同一個分頁中，不需切換就能兼得。

切換檢視永遠不會重新啟動或中斷代理 — 底層的 tmux 工作階段始終在背後運作。

## 檢視模式快速鍵

| 檢視模式 | macOS | Linux / Windows |
|---|---|---|
| **Terminal** | <kbd>⌘⇧T</kbd> | <kbd>Ctrl+Shift+T</kbd> |
| **Claude** 時間軸 | <kbd>⌘⇧C</kbd> | <kbd>Ctrl+Shift+C</kbd> |
| **Codex** 時間軸 | <kbd>⌘⇧X</kbd> | <kbd>Ctrl+Shift+X</kbd> |
| **Gemini (`agy`)** 時間軸 | <kbd>⌘⇧G</kbd> | <kbd>Ctrl+Shift+G</kbd> |
| **Git Diff** 面板 | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

## 聊天 / 時間軸顯示什麼

每一列都對應作用中代理 JSONL 紀錄檔中的一筆條目：

| 類型 | 顯示內容 |
|---|---|
| **使用者訊息** | 你的 prompt，以聊天氣泡呈現 |
| **助理訊息** | Markdown 渲染回覆，每則訊息與每個程式碼區塊皆附一鍵 **複製** 按鈕 |
| **工具呼叫 / 工具群組** | 工具名稱、參數與輸出（連續呼叫會整潔摺疊） |
| **任務 / 計畫** | 含核取方塊進度的多步驟計畫 |
| **Sub-agent** | Sub-agent 呼叫與各自進度群組在一起 |
| **權限提示** | 與 CLI 選項相符的行內核可提示 |
| **壓縮中** | Context 壓縮執行時的輕微指示 |

當代理處於 `busy` 狀態時，底部狀態列會顯示經過時間 spinner、目前動作（例如 `Reading src/lib/auth.ts`）以及即時文字片段。

## 分頁跟隨工作階段與 Pi/omp TUI 追蹤

- 切換分頁會立即在時間軸顯示該分頁繫結的對話。
- 在 **Pi** 與 **`omp`** 中，不帶 CLI 參數直接在 TUI 內執行 `/resume` 時，agentmux 會透過 `session_before_switch` hook 即時追蹤，讓時間軸自動跟隨新選取的工作階段。

## 捲動、錨點與鍵盤控制

- 位在底部時自動捲動；向上捲動閱讀歷史紀錄時會固定不動，並顯示浮動的 **捲動至底部** 按鈕。
- 從任何位置按 <kbd>⌘I</kbd> / <kbd>Ctrl+I</kbd> 即可聚焦聊天輸入列。
- 代理忙碌時按 <kbd>Esc</kbd> 送出中斷訊號。

## 下一步

- **[支援的代理與 CLI 設定檔](/agentmux/zh-TW/docs/agents-cli-profiles/)** — Claude、Codex、Gemini (`agy`)、Pi 與 `omp` 的完整功能矩陣。
- **[複製貼上與右鍵選單](/agentmux/zh-TW/docs/clipboard-context-menus/)** — 終端機右鍵選單、HTTP 剪貼簿備援與聊天複製按鈕。
- **[權限提示](/agentmux/zh-TW/docs/permission-prompts/)** — 從桌面端或行動端 Web Push 核可或拒絕工具呼叫。
