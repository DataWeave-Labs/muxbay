---
title: 标签页、窗格与拖拽
description: 标签页和分割窗格在工作区中的工作方式、所有面板模板、标签页右键菜单以及全部拖拽交互。
eyebrow: 工作区与终端
permalink: /zh-CN/docs/tabs-panes/index.html
---
{% from "docs/callouts.njk" import callout %}

一个工作区被切分为若干 **窗格（panes）**，每个窗格里又叠着一摞 **标签页（tabs）**。分割让你并排查看多个视图；标签页让一个窗格容纳多个 shell、AI 智能体、差异查看器和浏览器预览，而不挤占屏幕空间。

## 标签页与面板模板

每个 shell 标签页都挂接在一个独立的 `tmux -L purple` 会话上。标签页标题根据前台进程自动更新（或在 worktree 标签页上保留你的自定义名称 / 分支名）。

| 操作 | macOS | Linux / Windows |
|---|---|---|
| 新标签页 | <kbd>⌘T</kbd> | <kbd>Ctrl+T</kbd> |
| 关闭标签页 | <kbd>⌘W</kbd> | <kbd>Ctrl+W</kbd> |
| 上一个标签页 | <kbd>⌘⇧[</kbd> | <kbd>Ctrl+Shift+[</kbd> |
| 下一个标签页 | <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+]</kbd> |
| 跳到标签页 1–9 | <kbd>⌃1</kbd> – <kbd>⌃9</kbd> | <kbd>Alt+1</kbd> – <kbd>Alt+9</kbd> |

点击标签栏末尾的 **+**（或按 <kbd>⌘T</kbd> / <kbd>Ctrl+T</kbd>）可启动：

- **Terminal** — 普通 shell
- **Claude**、**Codex**、**Gemini (`agy`)**、**Pi / Oh My Pi (`omp`)** — 带实时时间线 + 终端视图的 AI 智能体会话
- **CLI 配置** — 在 **设置 → CLI 配置** 中保存的任意自定义预设
- **启动会话…** — 带可选初始提示词和独立 Git worktree 的完整启动器
- **Diff** — Git 改动、提交历史与同步控件
- **Web 浏览器** — 内嵌浏览器预览（macOS Electron 应用）

## 拖拽交互

**agentmux** 支持横跨四个界面的拖拽操作：

1. **在窗格内重排标签页** — 沿标签栏水平拖动任意标签页。
2. **将运行中的标签页移动到另一个工作区** — 直接把任意标签页拖到侧边栏的另一个工作区上。agentmux 会调用 `tmux rename-session` 并迁移 `StatusManager` 状态，使正在运行的 shell 或 AI 智能体保持存活且毫无中断。
3. **调整分割窗格大小** — 拖动任意两个窗格之间的分隔线。
4. **整理工作区与设置** — 在侧边栏把工作区拖入分组、把图片/文件拖到聊天/时间线输入栏中附加，以及在 **设置 → 快捷提示** 或 **侧边栏条目** 中拖动手柄重排顺序。

## 标签页右键菜单

右键点击标签页可快速访问：

| 操作 | 说明 |
|---|---|
| **重命名** | 行内编辑标签页标题 |
| **复制终端输出…** | 打开该标签页 tmux 窗格的可滚动输出捕获抽屉 |
| **复制 Worktree 路径** | 复制隔离的 `~/.purplemux/worktrees/...` 路径（仅限 worktree 标签页） |
| **移动到工作区** | 子菜单，可将运行中的标签页直接移入任意其他工作区而无需重启 |
| **关闭** / **关闭其他标签页** | 关闭当前标签页（worktree 标签页会检查未提交改动）或关闭同窗格的兄弟标签页 |

## 分割窗格

标签页共享屏幕空间。如果想同时看到两件事，就把窗格分割。

| 操作 | macOS | Linux / Windows |
|---|---|---|
| 向右分割 | <kbd>⌘D</kbd> | <kbd>Ctrl+D</kbd> |
| 向下分割 | <kbd>⌘⇧D</kbd> | <kbd>Ctrl+Shift+D</kbd> |

新分割会继承工作区的主根目录，并以一个空终端标签页开始。每个窗格都有自己的标签栏，因此右侧窗格可以运行差异查看器，而左侧窗格运行 AI 智能体。

## 在窗格之间移动焦点

使用方向快捷键 — 它们会遍历分割树，所以从深层嵌套的窗格按 <kbd>⌘⌥→</kbd> 仍能落到视觉上相邻的那个窗格。

| 操作 | macOS | Linux / Windows |
|---|---|---|
| 焦点向左 | <kbd>⌘⌥←</kbd> | <kbd>Ctrl+Alt+←</kbd> |
| 焦点向右 | <kbd>⌘⌥→</kbd> | <kbd>Ctrl+Alt+→</kbd> |
| 焦点向上 | <kbd>⌘⌥↑</kbd> | <kbd>Ctrl+Alt+↑</kbd> |
| 焦点向下 | <kbd>⌘⌥↓</kbd> | <kbd>Ctrl+Alt+↓</kbd> |

## 调整大小与等分

拖动窗格之间的分隔线进行精细控制，或者用键盘快捷键。

| 操作 | macOS | Linux / Windows |
|---|---|---|
| 向左缩放 | <kbd>⌘⌃⇧←</kbd> | <kbd>Ctrl+Alt+Shift+←</kbd> |
| 向右缩放 | <kbd>⌘⌃⇧→</kbd> | <kbd>Ctrl+Alt+Shift+→</kbd> |
| 向上缩放 | <kbd>⌘⌃⇧↑</kbd> | <kbd>Ctrl+Alt+Shift+↑</kbd> |
| 向下缩放 | <kbd>⌘⌃⇧↓</kbd> | <kbd>Ctrl+Alt+Shift+↓</kbd> |
| 等分分割 | <kbd>⌘⌥=</kbd> | <kbd>Ctrl+Alt+=</kbd> |

## 清屏

| 操作 | macOS | Linux / Windows |
|---|---|---|
| 清屏 | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> |

仅擦除当前可见的回滚缓冲区；底层 shell 会继续运行。

## 下一步

- **[复制粘贴与右键菜单](/agentmux/zh-CN/docs/clipboard-context-menus/)** — 终端文本选择、HTTP 剪贴板兜底、OSC 52 以及粘贴并发送。
- **[Git Worktree 与启动对话框](/agentmux/zh-CN/docs/worktrees-launch/)** — 在独立分支中并行运行多个智能体。
- **[tmux 与孤立会话管理](/agentmux/zh-CN/docs/orphan-tmux-sessions/)** — 挂载或清理未关联的会话。
