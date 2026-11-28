---
title: 資料目錄
description: ~/.purplemux/ 的完整配置 — 設定、工作區、CLI 設定檔、隔離的 Git worktree、代理 hooks、上傳檔案與 stats v4 快取。
eyebrow: 參考資料
permalink: /zh-TW/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** 所保留的每一項持久狀態 — 設定、版面、CLI 設定檔、隔離的 Git worktree、工作階段歷史與快取 — 都存放在 **`~/.purplemux/`** 之下。目錄名稱沿用自 `purplemux`，讓既有環境可以零遷移平滑升級。

## 目錄一覽

```text
~/.purplemux/
├── config.json              # 應用程式設定（認證、主題、語系、代理選項、自訂 CSS）
├── workspaces.json          # 工作區清單 + 側邊欄狀態
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # 遞迴窗格/分頁樹（worktree、profileId、agentState）
│       ├── message-history.json  # 每工作區的輸入歷史
│       └── claude-prompt.md      # --append-system-prompt-file 內容
├── cli-profiles.json        # 自訂 CLI 設定檔（設定 → CLI 設定檔）
├── worktrees/               # 逐分頁受管的隔離 Git worktree
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # Claude Code hook + statusline 設定（自動產生）
├── status-hook.sh           # 代理狀態 hook → POST /api/status/hook（自動產生，0755）
├── statusline.sh            # Claude statusline → POST /api/status/statusline（自動產生，0755）
├── agy-hook.sh              # Gemini (agy) 狀態 hook 指令稿（自動產生，0755）
├── rate-limits.json         # 最新 statusline JSON
├── session-history.json     # 已完成代理工作階段紀錄（跨工作區）
├── quick-prompts.json       # 自訂快速 prompts + 已停用內建項目
├── sidebar-items.json       # 自訂側邊欄項目 + 已停用內建項目
├── vapid-keys.json          # Web Push VAPID 金鑰對（自動產生）
├── push-subscriptions.json  # Web Push endpoint 訂閱
├── cli-token                # CLI 認證權杖（自動產生）
├── port                     # 目前伺服器連接埠
├── pmux.lock                # 單例鎖 {pid, port, startedAt}
├── logs/                    # pino-roll 紀錄檔
├── uploads/                 # 透過聊天輸入列附加的圖片與檔案
└── stats/                   # 多提供商 /stats v4 快取與 AI 每日報告
```

包含機密資訊的檔案（config、權杖、layout、VAPID 金鑰、鎖檔）皆以原子寫入（`tmpFile → rename`）方式寫入，權限為 `0600`。

## 關鍵檔案與目錄

| 路徑 | 儲存內容 | 可安全刪除嗎？ |
|---|---|---|
| `config.json` | scrypt 雜湊密碼、HMAC 金鑰、主題、語系、字體大小、行距、快速鍵覆寫、代理旗標/提供商、編輯器 URL、網路存取、自訂 CSS | 可 — 會重新執行引導設定 |
| `workspaces.json` | 工作區索引、側邊欄寬度 / 摺疊狀態、作用中工作區 ID | 可 — 會清空工作區與分頁 |
| `cli-profiles.json` | 自訂 CLI 設定檔（`id`、`name`、`baseProvider`、`command`、`defaultPrompt`、`defaultWorktree`、`enabled`） | 可 — 清空自訂設定檔 |
| `worktrees/` | 從啟動工作階段對話框建立的受管隔離 Git worktree | 僅能透過 `git worktree remove` 或 Worktree 關閉對話框清理 |
| `hooks.json`、`status-hook.sh`、`statusline.sh`、`agy-hook.sh` | 自動產生的代理 hook 指令稿與 Claude 設定檔 | 可 — 下次啟動時重新產生 |
| `rate-limits.json` | 最新的 Claude statusline JSON（`ts`、`model`、`five_hour`、`seven_day`、`context`、`cost`） | 可 — Claude 執行時會重新填入 |
| `session-history.json` | 跨工作區的最近 200 個已完成代理工作階段 | 可 — 清空歷史紀錄 |
| `quick-prompts.json`、`sidebar-items.json` | `{ custom: […], disabledBuiltinIds: […], order: […] }` 覆寫設定 | 可 — 還原為預設值 |
| `vapid-keys.json` / `push-subscriptions.json` | Web Push VAPID 金鑰與瀏覽器端點 | 請同時刪除兩者以重設推播 |
| `cli-token` / `port` / `pmux.lock` | 32 位元組 CLI 權杖（`x-pmux-token`）、作用中連接埠、單例鎖 | `cli-token`/`port` 會自動重新產生；僅在無程序存活時刪除 `pmux.lock` |

{% call callout('warning', '鎖檔注意事項') %}
若明明沒有程序在執行，agentmux 卻因「already running」而拒絕啟動，請移除過期的 `~/.purplemux/pmux.lock` 後再試一次。
{% endcall %}

## `stats/`（`CACHE_VERSION = 4`）

完全從 Claude（`~/.claude/projects/`）、Codex（`~/.codex/sessions/`）與 Gemini (`agy`) 紀錄檔建置的純本機快取：

- `stats/cache.json` — 以本地時區彙總並去重的 v4 每日統計資料（依 `usageId` 去重）。
- `stats/uptime-cache.json` — 活躍分鐘數彙總。
- `stats/daily-reports/{YYYY-MM-DD}.json` — 在 **筆記** 中產生的 AI 每日簡報。

隨時刪除 `stats/` 即可強制完整重算。

## `uploads/` 與 `logs/`

- **`uploads/{wsId}/{tabId}/`** — 附加的圖片/檔案（`image/png`、`jpeg`、`gif`、`webp`，上限 10 MB，權限 `0600`）。超過 24 小時的檔案會在啟動時自動清理，或隨時前往 **設定 → 系統 → 附加圖片 → 立即清理**。
- **`logs/`** — 每日 `pino-roll` 紀錄（保留 7 個檔案）。可透過 `LOG_LEVEL` / `LOG_LEVELS` 設定 — 請見 [連接埠與環境變數](/agentmux/zh-TW/docs/ports-env-vars/)。

## 備份與重設

```bash
# 備份除了即時 PID 鎖檔以外的所有內容
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## 下一步

- **[連接埠與環境變數](/agentmux/zh-TW/docs/ports-env-vars/)** — 控制連接埠、繫結與紀錄的環境變數。
- **[Git Worktree 與啟動對話框](/agentmux/zh-TW/docs/worktrees-launch/)** — 如何安全地管理 `worktrees/`。
- **[完整設定指南](/agentmux/zh-TW/docs/settings-reference/)** — 由 `config.json` 驅動的所有 UI 選項。
