---
title: 工作區與群組
description: 把相關的分頁整理進工作區、在側邊欄為工作區分組，並零中斷地跨工作區移動執行中的分頁。
eyebrow: 工作區與終端機
permalink: /zh-TW/docs/workspaces-groups/index.html
---
{% from "docs/callouts.njk" import callout %}

工作區是一群相關分頁的集合 — 一個專案的終端機、diff 面板與 AI 代理工作階段都放在一起。當你有了好幾個工作區時，側邊欄群組能讓它們保持整齊，而且你可以隨時在工作區之間移動執行中的分頁。

## 工作區包含什麼

每個工作區都有自己的：

- **主要目錄** — 新標準分頁的 shell 啟動目錄（`directories[0]`）。開啟隔離的 Git worktree 分頁永遠不會覆寫這個根目錄。
- **分頁與窗格** — 終端機、Claude / Codex / Gemini (`agy`) / Pi / `omp` 工作階段、自訂 CLI 設定檔、diff 面板與網頁瀏覽器面板。
- **版面配置** — 分割比例、焦點，以及每個窗格中目前作用的分頁。

所有版面狀態皆持久化在 `~/.purplemux/workspaces.json` 與 `~/.purplemux/workspaces/{wsId}/layout.json` 下。關閉瀏覽器並不會解散工作區；tmux 會保留 shell，版面也會維持原樣。

## 建立工作區

第一次執行會給你一個預設工作區。要新增另一個：

1. 點選側邊欄頂端的 **+ 新增工作區**，或按 <kbd>⌘N</kbd> / <kbd>Ctrl+N</kbd>。
2. 命名並選擇一個預設目錄 — 通常是該專案的 repo 根目錄。
3. 按 Enter，空白工作區即會打開。

{% call callout('tip', '挑對起始目錄') %}
主要目錄是這個工作區中每個新 shell 的起始工作目錄（也是你在啟動工作階段中切換隔離 Git worktree 時檢查的儲存庫）。
{% endcall %}

## 在工作區之間移動執行中的分頁

想在不重新啟動長時間執行的代理或建置任務的情況下重新整理分頁？你有兩種方式將執行中的分頁移動到另一個工作區：

- **拖放** — 從分頁列拖曳任一分頁，直接放到側邊欄中的目標工作區上。
- **右鍵選單** — 在分頁上按右鍵 → **移動到工作區** → 挑選目標工作區。

在底層，agentmux 會呼叫 `POST /api/layout/pane/[paneId]/tabs/[tabId]/move-workspace`，重新命名底層的 tmux 工作階段（`tmux rename-session`），並在更新兩個工作區的版面之前遷移 `StatusManager` 狀態 — 因此程序會無縫繼續運作。

## 重新命名與刪除

在側邊欄中對工作區按右鍵（或使用三點選單）即可看到 **重新命名** 與 **刪除**。重新命名也綁定了 <kbd>⌘⇧R</kbd> / <kbd>Ctrl+Shift+R</kbd>，作用於目前作用中的工作區。

刪除工作區會關閉其 tmux 工作階段，並將它從 `workspaces.json` 移除。沒有復原功能。

## 切換工作區

點選側邊欄中任一工作區，或使用數字列：

| 動作 | macOS | Linux / Windows |
|---|---|---|
| 切換到工作區 1–9 | <kbd>⌘1</kbd> – <kbd>⌘9</kbd> | <kbd>Ctrl+1</kbd> – <kbd>Ctrl+9</kbd> |
| 切換側邊欄 | <kbd>⌘B</kbd> | <kbd>Ctrl+B</kbd> |
| 切換側邊欄模式（工作區 ↔ 工作階段） | <kbd>⌘⇧B</kbd> | <kbd>Ctrl+Shift+B</kbd> |

側邊欄裡的順序就是數字鍵對應的順序。將工作區往上或往下拖曳即可改變它所在的槽位。

## 把工作區分組

當你有了好幾個工作區，就可以透過側邊欄中的拖放把它們放進群組：

- **建立群組** — 把一個工作區拖到另一個之上，側邊欄會提示將它們分組。
- **重新命名** — 在群組標題上按右鍵。
- **重新排序** — 群組可以上下拖動，工作區也可以拖進拖出。
- **摺疊** — 點選群組標題上的箭頭圖示。

群組純粹是視覺上的整理。<kbd>⌘1</kbd> – <kbd>⌘9</kbd> 仍會依由上而下的扁平順序對應。

## 下一步

- **[分頁與窗格](/agentmux/zh-TW/docs/tabs-panes/)** — 分割、重新排序與拖曳分頁。
- **[tmux 與孤立工作階段管理](/agentmux/zh-TW/docs/orphan-tmux-sessions/)** — 從 **工作階段（SESSIONS）** 側邊欄分頁救回未掛載的工作階段。
- **[儲存與還原版面](/agentmux/zh-TW/docs/save-restore/)** — 工作區如何在瀏覽器關閉與伺服器重啟後存活。
