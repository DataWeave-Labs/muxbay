---
title: 数据目录
description: ~/.purplemux/ 的完整目录结构 — 设置、工作区、CLI 配置、独立 Git worktree、智能体 hooks、上传文件与 stats v4 缓存。
eyebrow: 参考
permalink: /zh-CN/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** 保留的每一项持久状态 — 设置、布局、CLI 配置、独立 Git worktree、会话历史和缓存 — 都保存在 **`~/.purplemux/`** 下。目录名沿用自 `purplemux`，让现有配置可以零迁移平滑升级。

## 目录结构一览

```text
~/.purplemux/
├── config.json              # 应用配置（认证、主题、语言、智能体选项、自定义 CSS）
├── workspaces.json          # 工作区列表 + 侧边栏状态
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # 递归窗格/标签页树（worktree、profileId、agentState）
│       ├── message-history.json  # 每个工作区的输入历史
│       └── claude-prompt.md      # --append-system-prompt-file 内容
├── cli-profiles.json        # 自定义 CLI 配置（设置 → CLI 配置）
├── worktrees/               # 按标签页托管的独立 Git worktree
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # Claude Code hook + 状态行配置（自动生成）
├── status-hook.sh           # 智能体状态 hook → POST /api/status/hook（自动生成，0755）
├── statusline.sh            # Claude 状态行 → POST /api/status/statusline（自动生成，0755）
├── agy-hook.sh              # Gemini (agy) 状态 hook 脚本（自动生成，0755）
├── rate-limits.json         # 最新的状态行 JSON
├── session-history.json     # 已完成智能体会话日志（跨工作区）
├── quick-prompts.json       # 自定义快捷提示 + 已禁用内置项
├── sidebar-items.json       # 自定义侧边栏条目 + 已禁用内置项
├── vapid-keys.json          # Web Push VAPID 密钥对（自动生成）
├── push-subscriptions.json  # Web Push endpoint 订阅
├── cli-token                # CLI 认证 token（自动生成）
├── port                     # 当前服务端口
├── pmux.lock                # 单实例锁 {pid, port, startedAt}
├── logs/                    # pino-roll 日志文件
├── uploads/                 # 通过聊天输入栏附加的图片与文件
└── stats/                   # 多提供商 /stats v4 缓存与 AI 每日报告
```

包含敏感信息的文件（配置、token、布局、VAPID 密钥、锁文件）均采用原子写入（`tmpFile → rename`），权限为 `0600`。

## 关键文件与目录

| 路径 | 存储内容 | 可以安全删除吗？ |
|---|---|---|
| `config.json` | scrypt 哈希密码、HMAC 密钥、主题、语言、字号、行距、快捷键覆盖、智能体参数/提供商、编辑器 URL、网络访问、自定义 CSS | 可以 — 会重新运行引导流程 |
| `workspaces.json` | 工作区索引、侧边栏宽度 / 折叠状态、活动工作区 ID | 可以 — 会清空工作区和标签页 |
| `cli-profiles.json` | 自定义 CLI 配置（`id`、`name`、`baseProvider`、`command`、`defaultPrompt`、`defaultWorktree`、`enabled`） | 可以 — 清空自定义配置 |
| `worktrees/` | 从启动会话对话框创建的托管独立 Git worktree | 请仅通过 `git worktree remove` 或 Worktree 关闭对话框清理 |
| `hooks.json`、`status-hook.sh`、`statusline.sh`、`agy-hook.sh` | 自动生成的智能体 hook 脚本与 Claude 设置配置 | 可以 — 下次启动时重新生成 |
| `rate-limits.json` | 最新 Claude 状态行 JSON（`ts`、`model`、`five_hour`、`seven_day`、`context`、`cost`） | 可以 — Claude 运行时会重新填充 |
| `session-history.json` | 最近 200 个跨工作区的已完成智能体会话 | 可以 — 清空历史记录 |
| `quick-prompts.json`、`sidebar-items.json` | `{ custom: […], disabledBuiltinIds: […], order: […] }` 覆盖配置 | 可以 — 恢复默认 |
| `vapid-keys.json` / `push-subscriptions.json` | Web Push VAPID 密钥与浏览器推送端点 | 请同时删除两者以重置推送 |
| `cli-token` / `port` / `pmux.lock` | 32 字节 CLI token（`x-pmux-token`）、当前端口、单实例锁 | `cli-token`/`port` 会自动重生成；仅在无存活进程时删除 `pmux.lock` |

{% call callout('warning', '锁文件注意事项') %}
如果明明没有进程在运行，agentmux 却提示 "already running" 而拒绝启动，请删除陈旧的 `~/.purplemux/pmux.lock` 后重试。
{% endcall %}

## `stats/`（`CACHE_VERSION = 4`）

完全从 Claude（`~/.claude/projects/`）、Codex（`~/.codex/sessions/`）和 Gemini (`agy`) 转录构建的纯本地缓存：

- `stats/cache.json` — 按本地时区汇总的去重 v4 每日聚合数据（按 `usageId` 去重）。
- `stats/uptime-cache.json` — 活跃分钟数汇总。
- `stats/daily-reports/{YYYY-MM-DD}.json` — 在 **笔记** 中生成的 AI 每日简报。

随时删除 `stats/` 即可强制全量重算。

## `uploads/` 与 `logs/`

- **`uploads/{wsId}/{tabId}/`** — 附加的图片/文件（`image/png`、`jpeg`、`gif`、`webp`，单文件上限 10 MB，权限 `0600`）。超过 24 小时的文件会在启动时自动清理，或随时在 **设置 → 系统 → 附加图片 → 立即清理** 中清理。
- **`logs/`** — 每日 `pino-roll` 日志（保留 7 个文件）。可通过 `LOG_LEVEL` / `LOG_LEVELS` 配置 — 见 [端口与环境变量](/agentmux/zh-CN/docs/ports-env-vars/)。

## 备份与重置

```bash
# 备份除实时 PID 锁文件之外的所有内容
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## 下一步

- **[端口与环境变量](/agentmux/zh-CN/docs/ports-env-vars/)** — 控制端口、绑定和日志的环境变量。
- **[Git Worktree 与启动对话框](/agentmux/zh-CN/docs/worktrees-launch/)** — 如何安全地管理 `worktrees/`。
- **[完整设置指南](/agentmux/zh-CN/docs/settings-reference/)** — 由 `config.json` 驱动的所有界面选项。
