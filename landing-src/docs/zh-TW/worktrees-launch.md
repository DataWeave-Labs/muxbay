---
title: Git Worktree 與啟動對話框
description: 在獨立的逐分頁隔離 Git worktree 中搭配可選初始 prompt 啟動 AI 代理，並在關閉分頁時提供安全的髒狀態檢查清理。
eyebrow: 工作區與終端機
permalink: /zh-TW/docs/worktrees-launch/index.html
---
{% from "docs/callouts.njk" import callout %}

在同一個工作目錄上同時執行兩個代理會造成檔案衝突與混亂的 `git status` 狀態。**agentmux** 透過統一的 **啟動工作階段（Launch Session）** 對話框解決這個問題：你可以在專屬的隔離 **Git worktree** 中，搭配可選的 **初始 Prompt（Initial Prompt）** 啟動任何內建代理或自訂 CLI 設定檔。

## 啟動工作階段對話框

**+** 分頁選單（以及行動裝置新增分頁面板）中的所有一鍵快速啟動項目依然保留，而選擇 **啟動工作階段…** 則會開啟完整啟動器：

1. **代理或設定檔** — 選擇任一內建目標（**Claude**、**Codex**、**Gemini (`agy`)**、**Pi**、**Oh My Pi (`omp`)**、**Terminal**），或在 **設定 → CLI 設定檔** 中啟用的任一自訂 **CLI 設定檔**。
2. **初始 Prompt（選填）** — 撰寫多行任務 prompt（隨時可按 <kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd> 送出）。
3. **隔離的 Git Worktree（開關）** — 為此分頁建立或掛載專屬的分支檢出目錄。
4. **分頁名稱（選填）** — 預設為分支名稱（worktree 分頁）或設定檔名稱。

## 伺服器端初始 Prompt 投遞

當 CLI 仍在啟動或停在資料夾信任確認提示時，直接對剛建立的代理分頁輸入 prompt 經常會失敗。

agentmux 會在伺服器端將 `initialPrompt` 排入佇列（`src/lib/initial-prompt-delivery.ts`），等待代理到達 `cliState === 'idle'`：

- 它會自動等待啟動流程與任何 `needs-input` 資料夾信任確認完成。
- 就緒後，它透過 `tmux send-keys -l` / 括號貼上（`sendPromptText`）安全送出文字並提交。
- 如果你挑選了帶有 `defaultPrompt` 的 **CLI 設定檔**，啟動工作階段對話框會自動預填該內容，方便你在啟動前檢視或微調。

## 逐分頁隔離的 Git Worktree

在指向 Git 儲存庫的工作區中啟用 **建立隔離 worktree**（`GET /api/git/worktrees`）後：

- **基礎分支** — 從儲存庫中偵測到的所有本地與遠端分支中挑選。
- **分支名稱** — 即時驗證（`isValidGitBranchName`）。點選 **建議分支名稱** 可依據你的初始 Prompt 自動產生乾淨的 slug（例如 `feat/fix-oauth-callback`）。
- **使用現有分支** — 若本地分支名稱已存在，可勾選核取方塊將 worktree 掛載到該現有分支，而不會失敗。

### Worktree 存放位置與工作區根目錄保護

受管 worktree 會建立於：

```text
~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>/
```

- Worktree 分頁會在分頁列顯示紫色的 `GitBranch` 徽章與分支名稱。
- 對分頁按右鍵並選擇 **複製 Worktree 路徑**，即可將精確目錄路徑複製到剪貼簿。
- **工作區根目錄安全**：開啟或聚焦 worktree 分頁**永遠不會覆寫**工作區的主要根目錄（`directories[0]`），因此新的標準分頁仍會從你的主儲存庫啟動。

{% call callout('tip', '依 CLI 設定檔自動啟用 worktree') %}
在 **設定 → CLI 設定檔** 中，為某個設定檔（例如程式碼審查或重構預設）開啟 **預設使用 Git worktree**，之後在啟動工作階段對話框選擇該設定檔時就會自動啟用 worktree 隔離。
{% endcall %}

## 關閉分頁時的安全清理

當你關閉以 worktree 驅動的分頁時，agentmux 會開啟 **Worktree 關閉對話框**（`WorktreeCloseDialog`），而不是靜默刪除檔案：

1. 它會執行即時狀態檢查（`GET /api/git/worktrees?statusPath=...`），偵測未提交或未追蹤的變更（`dirty` + 變更檔案數）。
2. 由你決定後續動作：
   - **保留在磁碟上** — 關閉分頁與 tmux 工作階段，同時完整保留 worktree 目錄與分支。
   - **移除 worktree** — 移除該目錄（若有未提交變更，必須先明確勾選 **即使有未提交變更仍強制移除**）。
   - **同時刪除分支** — 可選核取方塊，在移除 worktree 時一併刪除本地 Git 分支。

{% call callout('warning', '路徑包含檢查防護') %}
伺服器端移除會透過 `isManagedWorktreePath` 驗證每個路徑，確保只有位於 `~/.purplemux/worktrees/` 內的 worktree 才會被自動刪除 — 你的主儲存庫目錄永遠不會面臨風險。
{% endcall %}

## 下一步

- **[支援的代理與 CLI 設定檔](/agentmux/zh-TW/docs/agents-cli-profiles/)** — 建立包含 `defaultPrompt` 與 `defaultWorktree` 的可重用預設。
- **[複製貼上與右鍵選單](/agentmux/zh-TW/docs/clipboard-context-menus/)** — 複製 worktree 路徑並在工作區之間移動分頁。
- **[Git 工作流面板](/agentmux/zh-TW/docs/git-workflow/)** — 在任何 worktree 分頁內檢視差異並與遠端同步。
