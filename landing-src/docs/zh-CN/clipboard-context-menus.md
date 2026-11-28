---
title: 复制粘贴与右键菜单
description: 剪贴板复制与粘贴如何在 HTTPS、纯 HTTP 局域网/Tailscale 来源、OSC 52、终端与标签页右键菜单以及聊天复制按钮中协同工作。
eyebrow: 工作区与终端
permalink: /zh-CN/docs/clipboard-context-menus/index.html
---
{% from "docs/callouts.njk" import callout %}

在纯 HTTP 环境（例如局域网 IP 或未加密的 Tailscale 地址）下，从浏览器终端复制或向其中粘贴往往会以隐蔽的方式失败。**agentmux** 统一封装了剪贴板 I/O、终端文本选择和右键菜单，使桌面端和移动端的复制粘贴都稳定可靠，且不会抢走终端焦点。

## 键盘快捷键

| 操作 | macOS | Linux / Windows | 说明 |
|---|---|---|---|
| 复制终端选中内容 | <kbd>⌘C</kbd> | <kbd>Ctrl+Shift+C</kbd> | 复制当前选中内容；仅在未选中任何内容时发送 `SIGINT` |
| 粘贴到终端 | <kbd>⌘V</kbd> | <kbd>Ctrl+Shift+V</kbd> | 在 HTTPS 下直接读取剪贴板；在 HTTP 下若被拦截则自动打开粘贴对话框 |
| 清空终端缓冲区 | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> | 仅清除当前可见视口；底层 shell 继续运行 |
| 在粘贴对话框内提交 | <kbd>⌘Enter</kbd> | <kbd>Ctrl+Enter</kbd> | 插入文本但不向 shell 发送回车 |

## HTTPS 与纯 HTTP（局域网 / Tailscale）

浏览器将 `navigator.clipboard.readText()` 和异步 `writeText()` 限制在安全上下文（`https://` 或 `http://localhost`）中使用。

- **复制（`src/lib/clipboard.ts`）**：在安全来源上，agentmux 使用 `navigator.clipboard.writeText()`。在纯 HTTP 来源（如 `http://192.168.x.x:8022`）上，它会在**任何 `await` 之前**同步降级到隐藏 `<textarea>` + `document.execCommand('copy')`，以保留瞬态用户激活状态，并在复制后立即将焦点恢复到终端。
- **粘贴**：当 `navigator.clipboard.readText()` 不可用或被拒绝时，点击 **粘贴**（或按 <kbd>Ctrl+Shift+V</kbd>）会自动打开 **粘贴对话框**。

{% call callout('tip', '通过 Tailscale 获得最佳体验') %}
使用 [Tailscale Serve](/agentmux/zh-CN/docs/tailscale/) 可获得自动 HTTPS（`https://<machine>.<tailnet>.ts.net`），从而解锁原生的异步剪贴板读写与 Web Push 通知。
{% endcall %}

## 粘贴对话框（粘贴 vs. 粘贴并发送）

每当不允许直接读取剪贴板时 — 或当你在桌面端或移动端点击工具栏中的 **粘贴** 按钮时 — **agentmux** 会打开粘贴对话框（`TerminalPasteDialog`）：

- **粘贴**（<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>）— 通过括号粘贴（bracketed paste，`pasteTerminalText`）将文本安全发送到 shell，而不附加回车提交。适合多行命令或在执行前先检查内容。
- **粘贴并发送** — 插入文本并自动附加换行/回车，立即执行该命令或提示词。

在触控设备上，终端工具栏会显示一个紧凑的 **粘贴** 按钮，方便移动端用户可靠地粘贴多行片段。

## OSC 52 兜底

tmux 内的远程工具（例如配置了 OSC 52 的 `vim`、`neovim` 或 `less`）在复制（yank）文本时会发出终端转义序列。agentmux 会按终端窗格捕获最新的 OSC 52 载荷：

- 如果浏览器拦截了后台剪贴板写入，会弹出一条轻提示（Toast），支持一键复制。
- 在终端右键菜单中，如果当前没有高亮任何 xterm.js 选区，**复制** 会变为 **复制上次选中内容**，并复制最近一次的 OSC 52 载荷。

## 终端右键菜单

在任意终端内部右键点击会打开自定义终端右键菜单（不会触发 tmux 鼠标模式，也不会清除你当前的 xterm.js 选区）：

| 菜单项 | 快捷键 | 作用 |
|---|---|---|
| **复制** / **复制上次选中内容** | <kbd>⌘C</kbd> / <kbd>Ctrl+Shift+C</kbd> | 复制终端中选中的文本，或回退到最新的 OSC 52 缓冲区 |
| **粘贴** | <kbd>⌘V</kbd> / <kbd>Ctrl+Shift+V</kbd> | 从剪贴板粘贴，或打开粘贴对话框 |
| **全选** | — | 选中整个 xterm.js 回滚缓冲区 |
| **复制输出…** | — | 打开完整可滚动的终端输出捕获抽屉，方便清晰查看或复制大段输出 |
| **清空** | <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | 清空可见视口 |

{% call callout('note', '需要浏览器原生右键菜单？') %}
按住 <kbd>Shift</kbd> 再右键点击（<kbd>Shift+Right-Click</kbd>）终端任意位置，即可绕过自定义菜单并打开浏览器原生右键菜单（检查元素、翻译、拼写检查等）。
{% endcall %}

## 标签页右键菜单

右键点击窗格标签栏中的任意标签页，可打开针对该标签页的操作：

- **重命名** — 行内重命名标签页标题。
- **复制终端输出…** — 打开可滚动的输出捕获抽屉（适用于终端/智能体标签页）。
- **复制 Worktree 路径** — 复制 `~/.purplemux/worktrees/` 下独立 Git worktree 标签页的完整路径。
- **移动到工作区** — 子菜单列出所有其他工作区；直接就地移动运行中的标签页并重命名其 tmux 会话，不中断运行中的进程。
- **关闭** / **关闭其他标签页** — 关闭当前标签页（worktree 标签页会先进行未提交改动检查确认）或关闭同一窗格中的其他标签页。

## 聊天 / 时间线复制按钮

在 **聊天 / 时间线** 模式下，每个渲染出的代码块和助手消息都包含一个无障碍一键 **复制** 按钮，底层使用相同的 HTTPS/HTTP 剪贴板辅助工具，确保在局域网或 Tailscale 下复制代码片段时同样不会丢失位置。

## 下一步

- **[标签页、窗格与拖拽](/agentmux/zh-CN/docs/tabs-panes/)** — 重排标签页以及在工作区之间拖拽运行中的标签页。
- **[Git Worktree 与启动对话框](/agentmux/zh-CN/docs/worktrees-launch/)** — 复制 worktree 路径并使用初始提示词启动会话。
- **[Tailscale 访问](/agentmux/zh-CN/docs/tailscale/)** — 启用自动 HTTPS 以获得无缝的原生剪贴板体验。
