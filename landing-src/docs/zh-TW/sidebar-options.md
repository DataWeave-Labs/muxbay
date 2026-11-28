---
title: 側邊欄與代理選項
description: 重新排序與隱藏側邊欄捷徑、管理快速 prompts，並在 設定 → 代理 下設定預設旗標與提供商。
eyebrow: 自訂
permalink: /zh-TW/docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

你可以透過拖放重塑底部的 **側邊欄** 捷徑列與聊天輸入框上方的 **快速 Prompts** 列，並在 **設定 (<kbd>⌘,</kbd>) → 代理** 下設定 AI 代理的全域預設值。

## 側邊欄項目

開啟 **設定 → 側邊欄項目**。每個條目控制側邊欄底部的一個圖示按鈕：

- **拖曳** 握把即可重新排序內建與自訂捷徑。
- **切換** 開關即可隱藏連結而不刪除。
- **新增項目** — 填入 **名稱**、從可搜尋的 `lucide-react` 圖示集中挑選 **圖示**，並設定任何 `http(s)://` **URL**。
- **編輯 / 刪除** 自訂項目，或點選 **重設為預設** 還原內建項目。

## 快速 prompts

開啟 **設定 → 快速 Prompts** 來自訂聊天/時間軸輸入列上方的一鍵 prompt 晶片：

- 內建晶片（**Commit** `/commit-commands:commit`、**Simplify** `/simplify`）可個別開啟/關閉並重新排序。
- 點選 **新增 prompt** 以儲存多行 prompts 或 slash commands，拖曳握把重新排序，並隨時編輯或刪除自訂條目。

## 代理選項（**設定 → 代理**）

這些設定控制從儀表板啟動的新代理工作階段與 AI 助手的行為：

### 略過權限檢查

啟用後，agentmux 會自動將提供商的非互動式旗標傳給新工作階段：

| 代理 | 傳入旗標 |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', '僅限受信任的儲存庫') %}
啟用 **略過權限檢查** 會讓代理不經每一步確認就執行工具與編輯檔案。請僅在受信任的儲存庫或隔離的 Git worktree 中工作時啟用。
{% endcall %}

### 與代理一同顯示終端機

- **開啟（預設）** — 開啟新代理分頁時，將 **聊天/時間軸** 檢視與 **原始終端機** 並排分割顯示。
- **關閉** — 開啟新代理分頁時摺疊終端機，讓聊天/時間軸占滿窗格（隨時可按 <kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd> 切換回終端機模式）。

### Git 協助代理與每日報告代理

- **Git 協助代理** — 選擇在 Git 同步失敗 toast 上點選 **Ask Agent** 時的目標提供商（**Claude**、**Codex** 或 **Gemini (`agy`)**）。
- **每日報告代理** — 選擇在 **筆記** 中產生每日 Markdown 摘要的提供商（**Claude**、**Codex** 或 **Gemini (`agy`)**）。

## 下一步

- **[完整設定指南](/agentmux/zh-TW/docs/settings-reference/)** — 所有 12 個設定分頁的完整參考。
- **[支援的代理與 CLI 設定檔](/agentmux/zh-TW/docs/agents-cli-profiles/)** — 儲存依任務區分的代理旗標與預設 worktree。
- **[主題與字型](/agentmux/zh-TW/docs/themes-fonts/)** — 外觀、字體大小與自訂行距。
