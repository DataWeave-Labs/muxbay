---
title: 工作区与分组
description: 把相关标签页组织进工作区，在侧边栏对工作区进行分组，并零中断地在工作区之间移动运行中的标签页。
eyebrow: 工作区与终端
permalink: /zh-CN/docs/workspaces-groups/index.html
---
{% from "docs/callouts.njk" import callout %}

工作区是一组相关标签页的集合 — 一个项目的终端、差异面板和 AI 智能体会话都放在一起。当工作区多起来时，侧边栏分组能让它们保持整洁，而且你可以随时在工作区之间移动运行中的标签页。

## 一个工作区包含什么

每个工作区都有自己的：

- **主目录** — 新建普通标签页时 shell 的起始目录（`directories[0]`）。打开独立的 Git worktree 标签页永远不会覆盖这个根目录。
- **标签页和窗格** — 终端、Claude / Codex / Gemini (`agy`) / Pi / `omp` 会话、自定义 CLI 配置、差异面板和网页浏览器面板。
- **布局** — 分割比例、焦点以及每个窗格中的活动标签页。

所有布局状态均持久化在 `~/.purplemux/workspaces.json` 和 `~/.purplemux/workspaces/{wsId}/layout.json` 下。关闭浏览器并不会解散工作区；tmux 会保持 shell 存活，布局也会原样保留。

## 创建工作区

首次运行时会自动创建一个默认工作区。要新建更多工作区：

1. 点击侧边栏顶部的 **+ 新建工作区**，或按 <kbd>⌘N</kbd> / <kbd>Ctrl+N</kbd>。
2. 命名并选择一个默认目录 — 通常是该项目的仓库根目录。
3. 按回车，空白工作区随即打开。

{% call callout('tip', '挑对起始目录') %}
主目录是该工作区中每个新建 shell 的起始当前工作目录（同时也是你在启动会话中启用独立 Git worktree 时检查的仓库目录）。
{% endcall %}

## 在工作区之间移动运行中的标签页

想在不重启长时间运行的智能体或构建任务的情况下重新整理标签页？你有两种方式将运行中的标签页移动到另一个工作区：

- **拖拽** — 从标签栏拖动任意标签页，直接放到侧边栏的目标工作区上。
- **右键菜单** — 右键点击标签页 → **移动到工作区** → 选择目标工作区。

在底层，agentmux 会调用 `POST /api/layout/pane/[paneId]/tabs/[tabId]/move-workspace`，重命名底层的 tmux 会话（`tmux rename-session`），并在更新两个工作区的布局前迁移 `StatusManager` 状态 — 因此进程会无缝继续运行。

## 重命名与删除

在侧边栏中右键点击工作区（或使用三点菜单）即可看到 **重命名** 和 **删除**。重命名也绑定了 <kbd>⌘⇧R</kbd> / <kbd>Ctrl+Shift+R</kbd>，作用于当前活动的工作区。

删除工作区会关闭它的所有 tmux 会话，并把它从 `workspaces.json` 中移除。该操作无法撤销。

## 切换工作区

点击侧边栏中任意工作区，或使用数字行快捷键：

| 操作 | macOS | Linux / Windows |
|---|---|---|
| 切换到工作区 1–9 | <kbd>⌘1</kbd> – <kbd>⌘9</kbd> | <kbd>Ctrl+1</kbd> – <kbd>Ctrl+9</kbd> |
| 切换侧边栏 | <kbd>⌘B</kbd> | <kbd>Ctrl+B</kbd> |
| 切换侧边栏模式（工作区 ↔ 会话） | <kbd>⌘⇧B</kbd> | <kbd>Ctrl+Shift+B</kbd> |

侧边栏中的顺序就是数字键映射的顺序。上下拖动工作区即可改变它所在的槽位。

## 把工作区分组

工作区多起来之后，可以在侧边栏中通过拖拽把它们放进分组：

- **创建分组** — 把一个工作区拖到另一个工作区上，侧边栏就会提示将它们分组。
- **重命名** — 右键点击分组标题。
- **重排序** — 上下拖动分组，或把工作区拖入拖出分组。
- **折叠** — 点击分组标题上的折叠箭头。

分组纯粹是视觉上的组织方式。<kbd>⌘1</kbd> – <kbd>⌘9</kbd> 仍然按从上到下的扁平顺序映射。

## 下一步

- **[标签页、窗格与拖拽](/agentmux/zh-CN/docs/tabs-panes/)** — 分割、重排以及拖拽标签页。
- **[tmux 与孤立会话管理](/agentmux/zh-CN/docs/orphan-tmux-sessions/)** — 从 **会话（SESSIONS）** 侧边栏标签页恢复未挂载的会话。
- **[保存与恢复布局](/agentmux/zh-CN/docs/save-restore/)** — 工作区如何在浏览器关闭和服务器重启后存活。
