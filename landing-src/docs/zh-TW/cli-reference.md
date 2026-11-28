---
title: CLI 參考
description: agentmux、purplemux 與 pmux 二進位的所有子指令、面板類型與旗標。
eyebrow: 參考資料
permalink: /zh-TW/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`agentmux`** 提供三個完全等價的二進位名稱 — `agentmux`、`purplemux` 與 `pmux`（皆路由至 `bin/purplemux.js`）— 既可用於啟動伺服器，也可透過本機 HTTP API 以指令稿操控分頁與瀏覽器。

## 兩種角色，一個二進位

| 形式 | 作用 |
|---|---|
| `agentmux` / `agentmux start` | 在 `:8022` 上啟動伺服器 |
| `agentmux <subcommand>` | 與執行中伺服器的 CLI HTTP API 通訊 |
| `purplemux ...` / `pmux ...` | `agentmux ...` 的向下相容別名 |

## 啟動伺服器

```bash
agentmux              # 預設監聽 127.0.0.1:8022
agentmux start        # 明確啟動
PORT=9000 agentmux    # 自訂連接埠
HOST=all agentmux     # 繫結所有介面 (0.0.0.0)
```

所有環境變數請見 [連接埠與環境變數](/agentmux/zh-TW/docs/ports-env-vars/)。

## 子指令

子指令會自動讀取 `~/.purplemux/port` 與 `~/.purplemux/cli-token`：

| 指令 | 用途 |
|---|---|
| `agentmux workspaces` | 列出工作區 |
| `agentmux tab list [-w WS]` | 列出分頁（可選擇限定至特定工作區） |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | 建立新分頁 |
| `agentmux tab send -w WS TAB_ID CONTENT...` | 向分頁送出輸入 |
| `agentmux tab status -w WS TAB_ID` | 檢視分頁狀態 |
| `agentmux tab result -w WS TAB_ID` | 擷取分頁窗格目前的內容 |
| `agentmux tab close -w WS TAB_ID` | 關閉分頁 |
| `agentmux tab browser ...` | 操控 `web-browser` 分頁（僅限 macOS Electron） |
| `agentmux api-guide` | 印出完整的 `/api/cli/*` HTTP API 參考 |
| `agentmux help` | 顯示用法 |

### `tab create` 面板類型（`-t` / `--type`）

| 值 | 面板 |
|---|---|
| `terminal` | 純 shell（省略 `-t` 時的預設值） |
| `claude-code` | Claude Code 工作階段 |
| `codex-cli` | OpenAI Codex CLI 工作階段 |
| `agy-cli` | Gemini (`agy`) CLI 工作階段 |
| `agent-sessions` | 統一最近工作階段選擇器 |
| `web-browser` | 嵌入式瀏覽器（僅限 macOS Electron） |
| `diff` | Git diff 與同步面板 |

### `tab browser` 子指令

當 macOS Electron App 中某個分頁的類型為 `web-browser` 時可用：

| 子指令 | 回傳內容 |
|---|---|
| `agentmux tab browser url -w WS TAB_ID` | 目前 URL + 頁面標題 |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG 截圖（`--full` 擷取整頁） |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | 最近的 console 條目 |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | 最近的網路請求與回應本文 |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | 在頁面中執行 JS 表達式 |

## 範例

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## 認證（`x-pmux-token`）

每個 CLI 請求都會帶上 `x-pmux-token: $(cat ~/.purplemux/cli-token)`，由伺服器透過 `timingSafeEqual` 驗證。若在無法存取 `~` 的指令稿中呼叫，可使用 `PMUX_PORT` 與 `PMUX_TOKEN` 覆寫。

{% call callout('warning') %}
CLI 權杖授予對執行中伺服器的完整控制權。切勿提交或分享它。若要輪替權杖，請刪除 `~/.purplemux/cli-token` 並重啟伺服器。
{% endcall %}

## 下一步

- **[連接埠與環境變數](/agentmux/zh-TW/docs/ports-env-vars/)** — `PMUX_PORT`、`PMUX_TOKEN`、`LOG_LEVEL` 與 `HOST`。
- **[tmux 與孤立工作階段管理](/agentmux/zh-TW/docs/orphan-tmux-sessions/)** — 直接檢查 `tmux -L purple`。
- **[架構](/agentmux/zh-TW/docs/architecture/)** — CLI 呼叫如何抵達 `tmux` 與 `node-pty`。
