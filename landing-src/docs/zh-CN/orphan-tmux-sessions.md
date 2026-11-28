---
title: tmux 与孤立会话管理
description: agentmux 如何将每个会话隔离在 tmux -L purple 中、检测未挂载的孤立会话，并让你安全地重新挂载或清理它们。
eyebrow: 工作区与终端
permalink: /zh-CN/docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** 中的每一个终端和智能体标签页都运行在独立的 tmux 服务实例中，从而确保会话在浏览器刷新、网络断连和设备切换后依然存活。有时在服务崩溃、手动执行 tmux 命令或修改工作区之后，某些 tmux 会话会继续在磁盘上运行，却没有任何标签页指向它们。**agentmux** 会检测这些 **孤立会话（orphan sessions）**，并让你安全地恢复或清理。

## 隔离的 `purple` 套接字

agentmux 从不触碰你个人的 `~/.tmux.conf` 或默认 tmux 服务：

- **专用套接字**：`tmux -L purple`
- **自定义配置**：`src/config/tmux.conf`（禁用前缀键、隐藏状态栏、启用鼠标）
- **标签页会话**：命名为 `pt-{wsId}-{paneId}-{tabId}`，记录在 `~/.purplemux/workspaces/{wsId}/layout.json`
- **共享 GPTWork Codex 会话**：命名为 `pt-gptwork-*`，从 GPTWork 清单发现（由 GPTWork 外部拥有；关闭共享标签页永远不会终止 GPTWork 的会话）

## 什么是孤立 tmux 会话？

**孤立会话** 是指正在 `purple` tmux 套接字上运行的活跃会话（`listDetailedSessions()`），但它**并未关联**到任何工作区布局中的任何活动标签页，也不是外部 GPTWork 会话。

常见原因包括：

- 服务崩溃或被强制重启，导致标签页清理流程未能完成。
- 手动使用 `tmux -L purple new-session` 创建了会话。
- 在 shell 仍在运行时删除或手动修改了 `layout.json` 文件。

## 在界面中检测与管理孤立会话

将侧边栏切换到 **会话（SESSIONS）** 标签页（点击侧边栏顶部的 **会话**，或按 <kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd>）：

- 当存在孤立会话时，**SESSIONS** 标签页会显示一个带精确数量的**琥珀色徽章**。
- 在会话面板中，**Orphan tmux** 区块会列出每个未挂载会话的名称、工作目录和进程信息。

你可以在这里执行三种操作：

| 操作 | 作用 |
|---|---|
| **Attach（挂载）** | 将该孤立 tmux 会话绑定到当前（或所选）工作区中的新标签页并立即跳转过去 — 不会丢失任何内容 |
| **Kill（终止）** | 立即结束单个孤立 tmux 会话 |
| **Clean all（全部清理）** | 打开确认对话框，批量终止所有未挂载的孤立会话 |

{% call callout('tip', '优先恢复未丢失的工作') %}
点击 **Clean all** 之前，先检查列表中孤立会话的工作目录和标题。如果里面仍有长时间运行的构建或智能体进程，点击 **Attach** 即可把它直接带回工作区标签页。
{% endcall %}

## `409 Conflict` 安全防线

后端（`/api/system/tmux-sessions`）在终止任何会话前都会对照所有工作区布局进行交叉校验。如果某个会话实际上正关联着一个活动标签页，`DELETE` 请求会返回 **`409 Conflict`** 并拒绝终止它 — 防止误删正在进行的任务。

## HTTP API 与 CLI 检查

你也可以在 shell 中直接检查 `purple` 套接字：

```bash
# 列出隔离的 agentmux 套接字上的所有会话
tmux -L purple list-sessions
```

或通过服务端 API：

- `GET /api/system/tmux-sessions` — 返回 `attachedCount` 与 `orphans` 清单。
- `POST /api/system/tmux-sessions` — 将指定的孤立会话挂载到工作区标签页中。
- `DELETE /api/system/tmux-sessions` — 终止单个孤立会话或清理所有未挂载的孤立会话（受 `409` 活动标签页守卫保护）。

## 下一步

- **[保存与恢复布局](/agentmux/zh-CN/docs/save-restore/)** — 了解活动标签页如何在浏览器关闭和服务重启后存活。
- **[工作区与分组](/agentmux/zh-CN/docs/workspaces-groups/)** — 通过 `tmux rename-session` 在工作区之间移动运行中的标签页。
- **[架构](/agentmux/zh-CN/docs/architecture/)** — `node-pty`、WebSocket 与 `tmux -L purple` 如何协同工作。
