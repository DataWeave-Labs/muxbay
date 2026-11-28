---
title: 複製貼上與右鍵選單
description: 剪貼簿複製與貼上如何在 HTTPS、純 HTTP 區域網路/Tailscale 來源、OSC 52、終端機與分頁右鍵選單及聊天複製按鈕中運作。
eyebrow: 工作區與終端機
permalink: /zh-TW/docs/clipboard-context-menus/index.html
---
{% from "docs/callouts.njk" import callout %}

在純 HTTP 環境（例如區域網路 IP 或未加密的 Tailscale 位址）下，從瀏覽器終端機複製或貼上往往會以隱晦的方式失效。**agentmux** 統一封裝了剪貼簿 I/O、終端機選取與右鍵選單，讓桌面端和行動端的複製貼上都保持可靠，且不會搶走終端機焦點。

## 鍵盤快速鍵

| 動作 | macOS | Linux / Windows | 備註 |
|---|---|---|---|
| 複製終端機選取內容 | <kbd>⌘C</kbd> | <kbd>Ctrl+Shift+C</kbd> | 複製目前選取的內容；僅在未選取任何內容時送出 `SIGINT` |
| 貼上到終端機 | <kbd>⌘V</kbd> | <kbd>Ctrl+Shift+V</kbd> | 在 HTTPS 下直接讀取剪貼簿；若在 HTTP 下被阻擋則自動開啟貼上對話框 |
| 清除終端機緩衝區 | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> | 僅清空目前可見視埠；底層 shell 持續執行 |
| 在貼上對話框內送出 | <kbd>⌘Enter</kbd> | <kbd>Ctrl+Enter</kbd> | 插入文字而不向 shell 送出 Enter |

## HTTPS 與純 HTTP（區域網路 / Tailscale）

瀏覽器將 `navigator.clipboard.readText()` 與非同步 `writeText()` 限制在安全上下文（`https://` 或 `http://localhost`）中使用。

- **複製（`src/lib/clipboard.ts`）**：在安全來源上，agentmux 使用 `navigator.clipboard.writeText()`。在純 HTTP 來源（如 `http://192.168.x.x:8022`）上，它會在**任何 `await` 之前**同步退回隱藏 `<textarea>` + `document.execCommand('copy')`，以保留短暫的使用者啟用狀態，並在複製後立即將焦點還原給終端機。
- **貼上**：當 `navigator.clipboard.readText()` 無法使用或被拒絕時，點選 **貼上**（或按 <kbd>Ctrl+Shift+V</kbd>）會自動開啟 **貼上對話框**。

{% call callout('tip', '透過 Tailscale 獲得最佳體驗') %}
使用 [Tailscale Serve](/agentmux/zh-TW/docs/tailscale/) 可取得自動 HTTPS（`https://<machine>.<tailnet>.ts.net`），解鎖原生的非同步剪貼簿讀寫與 Web Push 通知。
{% endcall %}

## 貼上對話框（貼上 vs. 貼上並送出）

每當不允許直接讀取剪貼簿時 — 或當你在桌面端或行動端點選工具列中的 **貼上** 按鈕時 — **agentmux** 會開啟貼上對話框（`TerminalPasteDialog`）：

- **貼上**（<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>）— 透過括號貼上（bracketed paste，`pasteTerminalText`）將文字乾淨地送到 shell，而不附加 Enter 送出。適合多行指令或在執行前先檢視內容。
- **貼上並送出** — 插入文字並附加換行/歸位字元，讓指令或 prompt 立即執行。

在觸控裝置上，終端機工具列會顯示一個精巧的 **貼上** 按鈕，方便行動裝置使用者可靠地貼上多行片段。

## OSC 52 備援機制

tmux 內的遠端工具（例如設定了 OSC 52 的 `vim`、`neovim` 或 `less`）在複製（yank）文字時會發出終端機跳脫序列。agentmux 會依終端機窗格擷取最新的 OSC 52 內容：

- 如果瀏覽器阻擋了背景剪貼簿寫入，系統會顯示一則 Toast 通知，讓你一鍵複製。
- 在終端機右鍵選單中，若目前沒有反白選取任何 xterm.js 範圍，**複製** 會變成 **複製上次選取內容**，並複製最新的 OSC 52 內容。

## 終端機右鍵選單

在任何終端機內按右鍵會開啟自訂終端機右鍵選單（不會觸發 tmux 滑鼠模式，也不會清除你目前的 xterm.js 選取範圍）：

| 項目 | 快速鍵 | 功能 |
|---|---|---|
| **複製** / **複製上次選取內容** | <kbd>⌘C</kbd> / <kbd>Ctrl+Shift+C</kbd> | 複製選取的終端機文字，或退回最新的 OSC 52 緩衝區 |
| **貼上** | <kbd>⌘V</kbd> / <kbd>Ctrl+Shift+V</kbd> | 從剪貼簿貼上，或開啟貼上對話框 |
| **全選** | — | 選取整個 xterm.js 捲動回溯緩衝區 |
| **複製輸出…** | — | 開啟完整可捲動的終端機輸出擷取抽屜，方便檢視或複製大量輸出 |
| **清除** | <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | 清空可見視埠 |

{% call callout('note', '需要瀏覽器原生右鍵選單？') %}
按住 <kbd>Shift</kbd> 再按右鍵（<kbd>Shift+Right-Click</kbd>）點擊終端機任意處，即可略過自訂選單並開啟瀏覽器的原生右鍵選單（檢查、翻譯、拼字檢查等）。
{% endcall %}

## 分頁右鍵選單

對窗格分頁列中的任一分頁按右鍵，可開啟針對該分頁的操作：

- **重新命名** — 行內重新命名分頁標籤。
- **複製終端機輸出…** — 開啟可捲動的輸出擷取抽屜（適用於終端機/代理分頁）。
- **複製 Worktree 路徑** — 複製 `~/.purplemux/worktrees/` 下隔離 Git worktree 分頁的完整路徑。
- **移動到工作區** — 子選單列出所有其他工作區；就地移動執行中的分頁並重新命名其 tmux 工作階段，不中斷正在執行的程序。
- **關閉** / **關閉其他分頁** — 關閉分頁（worktree 分頁會先進行未提交變更確認）或關閉同一窗格中的其他分頁。

## 聊天 / 時間軸複製按鈕

在 **聊天 / 時間軸** 模式下，每個渲染出的程式碼區塊與助理訊息都附有無障礙一鍵 **複製** 按鈕，底層使用相同的 HTTPS/HTTP 剪貼簿輔助工具，確保在區域網路或 Tailscale 下複製片段也不會遺失頁面位置。

## 下一步

- **[分頁、窗格與拖放](/agentmux/zh-TW/docs/tabs-panes/)** — 重新排序分頁並在工作區之間拖曳執行中的分頁。
- **[Git Worktree 與啟動對話框](/agentmux/zh-TW/docs/worktrees-launch/)** — 複製 worktree 路徑並搭配初始 prompt 啟動。
- **[Tailscale 存取](/agentmux/zh-TW/docs/tailscale/)** — 啟用自動 HTTPS 以獲得流暢的原生剪貼簿存取體驗。
