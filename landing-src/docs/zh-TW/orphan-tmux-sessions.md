---
title: tmux 與孤立工作階段管理
description: agentmux 如何將每個工作階段隔離在 tmux -L purple 中、偵測未掛載的孤立工作階段，並讓你安全地掛載或清理它們。
eyebrow: 工作區與終端機
permalink: /zh-TW/docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** 中的每個終端機與代理分頁都執行在隔離的 tmux 伺服器內，讓工作階段在瀏覽器重新整理、網路斷線與裝置切換後依然存活。有時在當機、手動執行 tmux 指令或工作區變更之後，某個 tmux 工作階段會繼續在磁碟上執行，卻沒有任何分頁指向它。**agentmux** 會列出這些 **孤立工作階段（orphan sessions）**，讓你安全地復原或清理。

## 隔離的 `purple` socket

agentmux 永遠不會動到你個人的 `~/.tmux.conf` 或預設 tmux 伺服器：

- **專用 socket**：`tmux -L purple`
- **自訂設定**：`src/config/tmux.conf`（停用 prefix 鍵、隱藏狀態列、啟用滑鼠）
- **分頁工作階段**：命名為 `pt-{wsId}-{paneId}-{tabId}`，記錄於 `~/.purplemux/workspaces/{wsId}/layout.json`
- **共用 GPTWork Codex 工作階段**：命名為 `pt-gptwork-*`，從 GPTWork manifest 探索而來（由 GPTWork 外部擁有；關閉共用分頁永遠不會終止 GPTWork 的工作階段）

## 什麼是孤立 tmux 工作階段？

**孤立工作階段** 是指在 `purple` tmux socket 上執行的活躍工作階段（`listDetailedSessions()`），但它**沒有掛載**到任何工作區版面中的任何作用中分頁，也不是外部的 GPTWork 工作階段。

常見原因包括：

- 伺服器當機或強制重啟，導致分頁清理尚未完成。
- 使用 `tmux -L purple new-session` 手動建立了工作階段。
- 在 shell 仍在執行時移除或編輯了 `layout.json` 檔案。

## 在 UI 中偵測與管理孤立工作階段

將側邊欄切換到 **工作階段（SESSIONS）** 分頁（點選側邊欄頂端的 **工作階段**，或按 <kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd>）：

- 當存在孤立工作階段時，**SESSIONS** 分頁會顯示一個帶有精確數量的**琥珀色徽章**。
- 在工作階段面板中，**Orphan tmux** 區段會列出每個未掛載工作階段的名稱、工作目錄與程序資訊。

在這裡你可以執行三種操作：

| 動作 | 功能 |
|---|---|
| **Attach（掛載）** | 將該孤立 tmux 工作階段繫結到目前（或所選）工作區的新分頁並直接導向過去 — 不會遺失任何進度 |
| **Kill（終止）** | 立即終止該單一孤立 tmux 工作階段 |
| **Clean all（全部清理）** | 開啟確認對話框，批次終止所有未掛載的孤立工作階段 |

{% call callout('tip', '優先救回未遺失的工作') %}
點選 **Clean all** 之前，請先檢查清單中孤立工作階段的工作目錄與標題。如果裡面仍有長時間執行的建置或代理程序在運作，點選 **Attach** 就能直接把它帶回工作區分頁。
{% endcall %}

## `409 Conflict` 安全防護

後端（`/api/system/tmux-sessions`）在終止任何工作階段前都會與所有工作區版面交叉比對。如果該工作階段實際上正掛載於某個作用中分頁，`DELETE` 會回傳 **`409 Conflict`** 並拒絕終止 — 防止誤刪正在進行的工作。

## HTTP API 與 CLI 檢查

你也可以直接從 shell 檢查 `purple` socket：

```bash
# 列出隔離的 agentmux socket 上的所有工作階段
tmux -L purple list-sessions
```

或透過伺服器 API：

- `GET /api/system/tmux-sessions` — 回傳 `attachedCount` 與 `orphans` 清單。
- `POST /api/system/tmux-sessions` — 將指定的孤立工作階段掛載到工作區分頁。
- `DELETE /api/system/tmux-sessions` — 終止單一孤立工作階段或清理所有未掛載的孤立工作階段（受 `409` 作用中分頁防護保護）。

## 下一步

- **[儲存與還原版面](/agentmux/zh-TW/docs/save-restore/)** — 了解作用中分頁如何在瀏覽器關閉與伺服器重啟後存活。
- **[工作區與群組](/agentmux/zh-TW/docs/workspaces-groups/)** — 透過 `tmux rename-session` 在工作區之間移動執行中的分頁。
- **[架構](/agentmux/zh-TW/docs/architecture/)** — `node-pty`、WebSocket 與 `tmux -L purple` 如何協同運作。
