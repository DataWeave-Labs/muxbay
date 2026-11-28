---
title: Git 工作流面板
description: 並排或行內差異檢視器、提交歷史、fetch/pull/push 同步、一鍵 Ask Agent 復原與隔離的 Git worktree。
eyebrow: 工作區與終端機
permalink: /zh-TW/docs/git-workflow/index.html
---
{% from "docs/callouts.njk" import callout %}

Git 面板是與你的終端機與代理工作階段並列的一等分頁類型。檢視工作目錄變更、瀏覽提交歷史、與遠端同步，並在發生同步錯誤時一鍵將問題交給偏好的 AI 代理處理。

## 開啟面板

新增分頁並選擇 **Diff**，或在目前作用中的分頁上切換：

| 動作 | macOS | Linux / Windows |
|---|---|---|
| 切換 Git Diff 面板 | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

面板會自動繫結到目前分頁的工作目錄（即使該分頁執行於隔離的 Git worktree 中也一樣）。

## 差異檢視器

- **並排或行內** — 在面板標頭切換分割（split）或統一（unified）差異檢視。
- **語法高亮** — 自動偵測各種原始碼語言。
- **行內 hunk 展開** — 點選 hunk 旁的 context lines 即可顯示周圍程式碼。
- **檔案清單** — 在已修改的檔案之間快速跳轉。

面板可見時每 10 秒自動重新整理變更，在外部工具存檔後也會立即更新。

## 提交歷史

切換至 **History** 分頁可瀏覽目前分支的分頁式提交紀錄（hash、標題、作者、時間戳記），點選任一提交即可檢視其差異。

## 同步控制

標頭列會顯示目前分支、上游追蹤分支以及領先/落後計數，並提供三個動作：

- **Fetch** — 每 3 分鐘在背景自動執行一次，亦可手動觸發。
- **Pull** — 在安全時執行 fast-forward 拉取。
- **Push** — 將提交推送到設定好的上游。

{% call callout('warning', '同步無法進行時') %}
同步會刻意拒絕不安全的動作 — **沒有上游**、**驗證失敗**、**分支分歧**、**本地有未提交變更** 或 **因非 fast-forward 被拒** — 並清楚說明原因。
{% endcall %}

## 一鍵 Ask Agent

當發生同步錯誤時，錯誤 toast 會提供 **Ask Agent** 按鈕。點選後會將精確的錯誤脈絡、`git` 輸出與分支狀態轉送至作用中的代理工作階段（可在 **設定 → 代理 → Git 協助代理** 中於 **Claude**、**Codex** 與 **Gemini (`agy`)** 之間指定）。

## 隔離的 Git Worktree

需要在同一個儲存庫上並行處理多項任務而不互相衝突？使用 **啟動工作階段…** 在 `~/.purplemux/worktrees/` 下為每個分頁建立專屬的 **Git worktree**，並附帶分支建議與關閉分頁時的髒狀態檢查清理。詳見 [Git Worktree 與啟動對話框](/agentmux/zh-TW/docs/worktrees-launch/)。

## 下一步

- **[Git Worktree 與啟動對話框](/agentmux/zh-TW/docs/worktrees-launch/)** — 逐分頁隔離的並行分支。
- **[分頁、窗格與拖放](/agentmux/zh-TW/docs/tabs-panes/)** — 將 Diff 面板與代理並排擺放。
- **[完整設定指南](/agentmux/zh-TW/docs/settings-reference/)** — 設定你的 Git 協助代理提供商。
