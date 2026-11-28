---
title: 完整設定指南
description: 設定（⌘, / Ctrl+,）中每個分頁與選項的完整參考 — 一般、外觀、終端機、代理、CLI 設定檔、通知、編輯器、認證、Tailscale、快速 Prompts、側邊欄項目與系統。
eyebrow: 自訂
permalink: /zh-TW/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

隨時按 <kbd>⌘,</kbd>（macOS）或 <kbd>Ctrl+,</kbd>（Linux/Windows），或點選側邊欄的齒輪按鈕即可開啟 **設定**。設定分為 **12 個分頁**，並持久化儲存在本機 `~/.purplemux/config.json`（以及分別存放設定檔、prompts 與側邊欄連結的 JSON 檔案）中。

## 1. 一般（General）

- **語言** — 將介面與 AI 每日報告切換為 **11 種語言**：English、한국어、日本語、中文（简体）、中文（繁體）、Español、Français、Deutsch、Português (BR)、Русский、Türkçe。
- **主題** — **淺色**、**深色** 或 **跟隨系統**（在 Electron App 中會與 macOS 原生主題同步）。
- **字體大小** — **正常**、**大** 或 **特大**。
- **行距** — **緊湊**、**正常**、**寬鬆** 或 **自訂**（可輸入數值行高）。
- **鍵盤快速鍵** — 直接跳至互動式快速鍵速查表與按鍵繫結編輯器。
- **版本頁尾** — 顯示目前執行的 `agentmux` 版本與 commit hash。

## 2. 外觀（Appearance）

- **自訂 CSS** — 注入至應用程式 UI 的即時 CSS 編輯器，提供 **套用** 與 **重設** 動作。
- **可用 CSS 變數** — 可展開的參考清單，依 **Surface（表面）**、**Text（文字）**、**Interactive（互動）**、**Border（邊框）**、**Palette（調色盤）** 與 **Semantic（語意）** token 分組（`--background`、`--sidebar`、`--primary`、`--ui-purple`、`--positive`、`--claude-active` 等）。

實作範例請見 [自訂 CSS](/agentmux/zh-TW/docs/custom-css/)。

## 3. 終端機（Terminal）

- **終端機色彩主題** — 獨立的 `xterm.js` **深色** 與 **淺色** 主題格線（如 Catppuccin、Dracula、Tokyo Night、GitHub Light），隨應用程式主題變更自動切換。
- **行動裝置觸控按鍵列** — 選擇何時在行動裝置鍵盤上方顯示螢幕輔助列（`Esc`、`Tab`、`Ctrl`、方向鍵、`Paste`）：**自動**（僅觸控裝置）、**永遠顯示** 或 **從不顯示**。

## 4. 代理（Agent）

控制從儀表板啟動的 AI 代理分頁的預設行為：

- **略過權限檢查** — 對 **Claude** 與 **Gemini (`agy`)** 傳入 `--dangerously-skip-permissions`，對 **Codex** 傳入 `--yolo`。請僅在受信任的儲存庫上啟用。
- **與代理一同顯示終端機** — 設為 **開** 時，代理分頁會將即時聊天/時間軸檢視與底層原始終端機**並排分割**開啟；設為 **關** 時，聊天/時間軸會占滿窗格（隨時可切換檢視）。
- **Git 協助代理** — 選擇在 Git 同步失敗後點選 **Ask Agent** 時由哪個提供商（**Claude**、**Codex** 或 **Gemini**）接收上下文。
- **每日報告代理** — 選擇在 **筆記** 中由哪個提供商（**Claude**、**Codex** 或 **Gemini**）產生摘要。

## 5. CLI 設定檔（CLI Profiles）

建立、編輯、複製、切換或刪除儲存在 `~/.purplemux/cli-profiles.json` 中的可重用預設：

- 選擇 **基礎提供商**（`claude`、`codex`、`agy`、`pi`、`omp` 或 `custom`）、加入額外旗標或完整自訂指令、設定選填的 **預設 Prompt**，並啟用 **預設使用 Git worktree**。
- 已啟用的設定檔會同時出現在一鍵 **+** 選單與 **啟動工作階段** 對話框中。

詳見 [支援的代理與 CLI 設定檔](/agentmux/zh-TW/docs/agents-cli-profiles/)。

## 6. 通知（Notifications）

- **啟用 Web Push 通知** — 訂閱目前的瀏覽器/PWA（需要 HTTPS 或 `localhost`）。若瀏覽器拒絕權限或 Push API 無法使用，會顯示明確警告。
- **已訂閱裝置** — 列出依平台標示的已註冊端點（`Apple`、`Chrome / Android`、`Firefox`、`Windows`），標記 **此裝置**，並可移除過期訂閱。
- **完成通知（Completion Toasts）** — 切換代理完成一輪回覆時的應用程式內彈出通知、設定 **顯示秒數**（`1–60` 秒），以及分別挑選 **桌面端** 與 **行動端** 的螢幕位置。

## 7. 編輯器（Editor）

設定顯示於工作區與差異檢視中的 **在編輯器中開啟** 動作：

- **預設選項**：**關閉**、**VS Code**、**Cursor**、**code-server** 或 **自訂**。
- **code-server**：輸入你的 HTTP/HTTPS URL（會附加 `?folder=...`）。
- **自訂範本**：輸入任何使用 `{folder}` 或 `{folderEncoded}` 的 URI 或 URL 範本（例如 `myeditor://open?path={folderEncoded}`），欄位下方提供即時預覽。

## 8. 認證（Auth）

- **變更密碼** — 設定或更新儀表板登入密碼（以 `scrypt` 雜湊儲存在 `~/.purplemux/config.json`）。提供骰子按鈕可產生 8 字元隨機十六進位密碼。
- 套用新密碼需要重新啟動伺服器/App。若忘記密碼，刪除 `~/.purplemux/config.json` 並重啟即可重新進行引導設定。

## 9. Tailscale

- 檢視 Tailscale 安裝/連線狀態，並透過 Tailscale Serve（`tailscale serve --bg 8022`）管理遠端 HTTPS 存取。詳見 [Tailscale 存取](/agentmux/zh-TW/docs/tailscale/)。

## 10. 快速 Prompts（Quick Prompts）

- 管理顯示在聊天/時間軸輸入列上方的一鍵 prompt 晶片（`~/.purplemux/quick-prompts.json`）：拖曳握把重新排序、切換內建 prompts（**Commit**、**Simplify**）、新增/編輯/刪除自訂多行 prompts，或重設為預設。

## 11. 側邊欄項目（Sidebar Items）

- 自訂側邊欄底部的捷徑圖示（`~/.purplemux/sidebar-items.json`）：拖曳排序、切換內建連結，或使用可搜尋的 `lucide-react` 圖示挑選器新增自訂 URL。

## 12. 系統（System）

- **網路存取** — 繫結介面原則：**僅限本機**（`127.0.0.1`）、**Tailscale** 或 **所有介面**（`0.0.0.0`）。當由 `HOST` 環境變數覆寫時會被鎖定；切換離 localhost 時會提示重啟。
- **登入時啟動伺服器** *(僅 macOS Electron App)* — 安裝並管理 `com.purplemux.server` LaunchAgent。
- **顯示系統資源** *(僅 Electron App)* — 切換介面上的即時 CPU/記憶體指示器。
- **附加圖片** — **立即清理** 會立即刪除 `~/.purplemux/uploads/` 下的所有暫存上傳圖片（超過 24 小時的檔案亦會在啟動時清理）。
- **重設 tmux 伺服器** — 破壞性重設（`Reset`），透過 `/reset` 重新啟動隔離的 `purple` tmux 狀態。

## 下一步

- **[側邊欄與代理選項](/agentmux/zh-TW/docs/sidebar-options/)** — 深入瞭解快速 prompts、側邊欄連結與代理切換項目。
- **[資料目錄](/agentmux/zh-TW/docs/data-directory/)** — 每個設定分頁背後的精確 JSON 檔案。
- **[安全與認證](/agentmux/zh-TW/docs/security-auth/)** — 密碼雜湊、`x-pmux-token` 與安全網路繫結。
