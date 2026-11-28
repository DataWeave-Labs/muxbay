---
title: 终端与聊天模式（时间线）
description: 在任意 AI 智能体会话上自由切换聊天/时间线模式、原始终端模式、并排分屏视图以及 Git Diff。
eyebrow: AI 智能体与模式
permalink: /zh-CN/docs/live-session-view/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** 中的每一个 AI 智能体标签页（**Claude Code**、**Codex**、**Gemini (`agy`)**、**Pi**、**Oh My Pi (`omp`)**）都由 `tmux -L purple` 内的真实 shell 驱动。你可以根据自己的工作习惯，在 **聊天 / 时间线模式**、**原始终端模式** 或 **并排分屏** 下操作同一个实时会话。

## 同一个会话的三种视图方式

1. **聊天 / 时间线模式** — 实时解析智能体的 JSONL 转录文件，将用户提示词、Markdown 回复、工具调用、子智能体、任务以及内联权限提示渲染为结构化卡片。
2. **终端模式（`xterm.js`）** — 直接连接到 tmux PTY 的原始交互式终端视图。非常适合输入斜杠命令、使用 TUI 选择器（`/resume`）或在智能体旁边执行 shell 命令。
3. **并排分屏** — 当 **设置 → 智能体 → 与智能体一同显示终端** 开启时（默认开启），结构化的聊天/时间线与原始终端会在同一个标签页里并排显示，无需切换即可兼得两者。

切换视图永远不会重启或打断智能体 — 底层的 tmux 会话始终保持运行。

## 视图模式快捷键

| 视图模式 | macOS | Linux / Windows |
|---|---|---|
| **Terminal** | <kbd>⌘⇧T</kbd> | <kbd>Ctrl+Shift+T</kbd> |
| **Claude** 时间线 | <kbd>⌘⇧C</kbd> | <kbd>Ctrl+Shift+C</kbd> |
| **Codex** 时间线 | <kbd>⌘⇧X</kbd> | <kbd>Ctrl+Shift+X</kbd> |
| **Gemini (`agy`)** 时间线 | <kbd>⌘⇧G</kbd> | <kbd>Ctrl+Shift+G</kbd> |
| **Git Diff** 面板 | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

## 聊天 / 时间线里会显示什么

每一行都对应活动智能体 JSONL 转录文件中的一条记录：

| 类型 | 显示内容 |
|---|---|
| **用户消息** | 你的提示词，以聊天气泡呈现 |
| **助手消息** | 渲染后的 Markdown 回复，每条消息和每个代码块均带有一键 **复制** 按钮 |
| **工具调用 / 工具组** | 工具名称、参数和输出（连续调用会自动整洁折叠） |
| **任务 / 计划** | 带复选框进度的多步骤计划 |
| **子智能体** | 归组显示的子智能体调用及其各自进度 |
| **权限提示** | 与 CLI 选项一致的内联审批提示 |
| **压缩中** | 上下文自动压缩运行时的细微指示 |

当智能体处于 `busy` 状态时，底部状态栏会显示耗时旋转器、当前动作（例如 `Reading src/lib/auth.ts`）以及实时文本片段。

## 会话随标签页切换与 Pi/omp TUI 追踪

- 切换标签页会立即在时间线中显示该标签页绑定的会话。
- 在 **Pi** 和 **`omp`** 中，不带 CLI 参数直接在 TUI 内运行 `/resume` 时，agentmux 会通过 `session_before_switch` hook 实时追踪，时间线会自动切换到新选中的会话。

## 滚动、锚点与键盘控制

- 处于底部时自动滚动；向上滚动查看历史记录时保持静止，并显示浮动的 **滚到底部** 按钮。
- 在任意位置按 <kbd>⌘I</kbd> / <kbd>Ctrl+I</kbd> 聚焦聊天输入栏。
- 智能体忙碌时按 <kbd>Esc</kbd> 发送中断信号。

## 下一步

- **[支持的智能体与 CLI 配置](/agentmux/zh-CN/docs/agents-cli-profiles/)** — Claude、Codex、Gemini (`agy`)、Pi 和 `omp` 的完整功能矩阵。
- **[复制粘贴与右键菜单](/agentmux/zh-CN/docs/clipboard-context-menus/)** — 终端右键菜单、HTTP 剪贴板兜底和聊天复制按钮。
- **[权限提示](/agentmux/zh-CN/docs/permission-prompts/)** — 从桌面端或移动端 Web Push 批准或拒绝工具调用。
