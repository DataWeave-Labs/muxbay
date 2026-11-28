---
title: Git 工作流面板
description: 并排或行内差异查看器、提交历史、fetch/pull/push 同步、一键 Ask Agent 恢复以及独立 Git worktree。
eyebrow: 工作区与终端
permalink: /zh-CN/docs/git-workflow/index.html
---
{% from "docs/callouts.njk" import callout %}

Git 面板是与你的终端和智能体会话平级的一等标签页类型。查看工作区变更、浏览提交历史、与远程仓库同步，并在同步出错时一键把错误交给首选 AI 智能体处理。

## 打开面板

新建一个标签页并选择 **Diff**，或在当前活动标签页上切换：

| 操作 | macOS | Linux / Windows |
|---|---|---|
| 切换 Git Diff 面板 | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

面板会自动绑定到当前标签页的工作目录（当标签页运行在独立 Git worktree 内时也同样适用）。

## 差异查看器

- **并排或行内** — 在面板头部切换拆分视图（Split）或统一视图（Unified）。
- **语法高亮** — 自动识别各种源码语言。
- **行内 hunk 展开** — 点击变更块（hunk）周围的上下文行即可展开周边代码。
- **文件列表** — 在已修改的文件之间快速跳转。

面板可见时每 10 秒自动刷新一次变更，并在外部保存文件后立即刷新。

## 提交历史

切换到 **History** 标签页可浏览当前分支的分页提交日志（哈希、主题、作者、时间戳），点击任意提交即可查看其详细差异。

## 同步控件

头部栏显示当前分支、上游跟踪分支以及领先/落后提交数，并提供三个操作：

- **Fetch** — 在后台每 3 分钟自动执行一次，也可随时手动触发。
- **Pull** — 在安全时执行 fast-forward 拉取。
- **Push** — 将提交推送到配置好的上游分支。

{% call callout('warning', '同步无法继续时') %}
同步会刻意拒绝不安全的操作 — **无上游分支**、**认证失败**、**分支分叉**、**本地存在未提交改动** 或 **非 fast-forward 被拒绝** — 并清楚解释原因。
{% endcall %}

## 一键 Ask Agent

当发生同步错误时，错误提示会提供一个 **Ask Agent** 按钮。点击它会将精确的错误上下文、`git` 输出和分支状态转发到活动智能体会话中（可在 **设置 → 智能体 → Git 协助智能体** 中配置为 **Claude**、**Codex** 或 **Gemini (`agy`)**）。

## 独立 Git Worktree

需要在同一仓库上并行执行多个任务而不发生文件冲突？使用 **启动会话…** 在 `~/.purplemux/worktrees/` 下为每个标签页启动专属的 **Git worktree**，附带分支名建议以及关闭标签页时的脏状态检查清理。详见 [Git Worktree 与启动对话框](/agentmux/zh-CN/docs/worktrees-launch/)。

## 下一步

- **[Git Worktree 与启动对话框](/agentmux/zh-CN/docs/worktrees-launch/)** — 按标签页隔离的并行分支。
- **[标签页、窗格与拖拽](/agentmux/zh-CN/docs/tabs-panes/)** — 将 Diff 面板与智能体并排放置。
- **[完整设置指南](/agentmux/zh-CN/docs/settings-reference/)** — 配置你的 Git 协助智能体提供商。
