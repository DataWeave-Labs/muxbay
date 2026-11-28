---
title: 分頁、窗格與拖放
description: 分頁與分割窗格在工作區中的運作方式、所有面板範本、分頁右鍵選單以及所有拖放互動。
eyebrow: 工作區與終端機
permalink: /zh-TW/docs/tabs-panes/index.html
---
{% from "docs/callouts.njk" import callout %}

工作區會被切分為多個 **窗格（panes）**，每個窗格內又容納一疊 **分頁（tabs）**。分割可以讓你並排檢視多個畫面；分頁則讓單一窗格容納多個 shell、AI 代理、diff 檢視與瀏覽器預覽，而不會搶占螢幕空間。

## 分頁與面板範本

每個 shell 分頁都掛接在一個隔離的 `tmux -L purple` 工作階段。分頁標題會依據前景程序自動更新（或在 worktree 分頁上保留你的自訂名稱 / 分支名稱）。

| 動作 | macOS | Linux / Windows |
|---|---|---|
| 新分頁 | <kbd>⌘T</kbd> | <kbd>Ctrl+T</kbd> |
| 關閉分頁 | <kbd>⌘W</kbd> | <kbd>Ctrl+W</kbd> |
| 上一個分頁 | <kbd>⌘⇧[</kbd> | <kbd>Ctrl+Shift+[</kbd> |
| 下一個分頁 | <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+]</kbd> |
| 切換到分頁 1–9 | <kbd>⌃1</kbd> – <kbd>⌃9</kbd> | <kbd>Alt+1</kbd> – <kbd>Alt+9</kbd> |

點選分頁列尾端的 **+**（或按 <kbd>⌘T</kbd> / <kbd>Ctrl+T</kbd>）即可啟動：

- **Terminal** — 純 shell
- **Claude**、**Codex**、**Gemini (`agy`)**、**Pi / Oh My Pi (`omp`)** — 具備即時時間軸 + 終端機檢視的 AI 代理工作階段
- **CLI 設定檔** — 任何儲存在 **設定 → CLI 設定檔** 中的自訂預設
- **啟動工作階段…** — 完整啟動器，支援選填初始 Prompt 與隔離的 Git worktree
- **Diff** — Git 變更、提交歷史與同步控制
- **Web 瀏覽器** — 嵌入式瀏覽器預覽（macOS Electron App）

## 拖放互動

**agentmux** 支援橫跨四個操作面的拖放互動：

1. **在窗格內重新排序分頁** — 沿著分頁列水平拖曳任一分頁。
2. **將執行中的分頁移動到其他工作區** — 直接將任一分頁拖曳到側邊欄中的目標工作區。agentmux 會呼叫 `tmux rename-session` 並遷移 `StatusManager` 狀態，讓執行中的 shell 或 AI 代理保持運作毫不中斷。
3. **調整分割窗格大小** — 拖曳任兩個窗格之間的分隔條。
4. **整理工作區與設定** — 在側邊欄中將工作區拖進群組、將圖片/檔案拖曳到聊天/時間軸輸入列附加，以及在 **設定 → 快速 Prompts** 或 **側邊欄項目** 中拖曳握把調整順序。

## 分頁右鍵選單

對分頁按右鍵可快速存取：

| 動作 | 說明 |
|---|---|
| **重新命名** | 行內編輯分頁標籤 |
| **複製終端機輸出…** | 開啟該分頁 tmux 窗格的可捲動輸出擷取抽屜 |
| **複製 Worktree 路徑** | 複製隔離的 `~/.purplemux/worktrees/...` 路徑（僅限 worktree 分頁） |
| **移動到工作區** | 子選單，可將執行中的分頁移入任何其他工作區而不重新啟動 |
| **關閉** / **關閉其他分頁** | 關閉分頁（worktree 分頁會先檢查未提交的變更）或關閉同窗格的兄弟分頁 |

## 分割窗格

分頁共用螢幕空間。若想同時看到兩件事，就分割窗格。

| 動作 | macOS | Linux / Windows |
|---|---|---|
| 往右分割 | <kbd>⌘D</kbd> | <kbd>Ctrl+D</kbd> |
| 往下分割 | <kbd>⌘⇧D</kbd> | <kbd>Ctrl+Shift+D</kbd> |

新分割會繼承工作區的主要根目錄，並以一個空白終端機分頁開始。每個窗格都有自己的分頁列，因此右側窗格可以放 diff 檢視器，左側窗格則執行 AI 代理。

## 在窗格間移動焦點

使用方向快速鍵 — 它們會走訪分割樹，因此從深層巢狀的窗格按 <kbd>⌘⌥→</kbd> 仍能落到視覺上相鄰的那一個窗格。

| 動作 | macOS | Linux / Windows |
|---|---|---|
| 焦點往左 | <kbd>⌘⌥←</kbd> | <kbd>Ctrl+Alt+←</kbd> |
| 焦點往右 | <kbd>⌘⌥→</kbd> | <kbd>Ctrl+Alt+→</kbd> |
| 焦點往上 | <kbd>⌘⌥↑</kbd> | <kbd>Ctrl+Alt+↑</kbd> |
| 焦點往下 | <kbd>⌘⌥↓</kbd> | <kbd>Ctrl+Alt+↓</kbd> |

## 調整大小與平均

拖曳窗格之間的分隔條進行精細控制，或使用鍵盤。

| 動作 | macOS | Linux / Windows |
|---|---|---|
| 往左調整大小 | <kbd>⌘⌃⇧←</kbd> | <kbd>Ctrl+Alt+Shift+←</kbd> |
| 往右調整大小 | <kbd>⌘⌃⇧→</kbd> | <kbd>Ctrl+Alt+Shift+→</kbd> |
| 往上調整大小 | <kbd>⌘⌃⇧↑</kbd> | <kbd>Ctrl+Alt+Shift+↑</kbd> |
| 往下調整大小 | <kbd>⌘⌃⇧↓</kbd> | <kbd>Ctrl+Alt+Shift+↓</kbd> |
| 平均分割 | <kbd>⌘⌥=</kbd> | <kbd>Ctrl+Alt+=</kbd> |

## 清除畫面

| 動作 | macOS | Linux / Windows |
|---|---|---|
| 清除畫面 | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> |

只會清空目前可見的捲動緩衝區；底層 shell 仍持續執行。

## 下一步

- **[複製貼上與右鍵選單](/agentmux/zh-TW/docs/clipboard-context-menus/)** — 終端機選取、HTTP 剪貼簿備援、OSC 52 與貼上並送出。
- **[Git Worktree 與啟動對話框](/agentmux/zh-TW/docs/worktrees-launch/)** — 在隔離分支中並行執行多個代理。
- **[tmux 與孤立工作階段管理](/agentmux/zh-TW/docs/orphan-tmux-sessions/)** — 掛載或清理未關聯的工作階段。
