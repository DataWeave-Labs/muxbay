---
title: Git Worktree 与启动对话框
description: 在独立的按标签页隔离的 Git worktree 中使用可选初始提示词启动 AI 智能体，并在关闭标签页时提供安全的脏状态检测清理。
eyebrow: 工作区与终端
permalink: /zh-CN/docs/worktrees-launch/index.html
---
{% from "docs/callouts.njk" import callout %}

在同一工作目录上同时运行两个智能体会引起文件冲突以及混乱的 `git status` 状态。**agentmux** 通过统一的 **启动会话（Launch Session）** 对话框解决了这一问题：你可以带着可选的 **初始提示词（Initial Prompt）**，在专属的隔离 **Git worktree** 中启动任意内置智能体或自定义 CLI 配置。

## 启动会话对话框

**+** 标签页菜单（以及移动端新建标签页面板）中的所有一键快速启动项依然保留，而选择 **启动会话…** 则会打开完整的启动器：

1. **智能体或配置** — 选择任意内置目标（**Claude**、**Codex**、**Gemini (`agy`)**、**Pi**、**Oh My Pi (`omp`)**、**Terminal**），或在 **设置 → CLI 配置** 中启用的任意自定义 **CLI 配置**。
2. **初始提示词（可选）** — 编写多行任务提示词（随时可按 <kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd> 提交）。
3. **独立 Git Worktree（开关）** — 为该标签页创建或挂载一个专属分支检出目录。
4. **标签页名称（可选）** — 默认使用分支名（worktree 标签页）或配置名称。

## 服务端初始提示词投递

如果 CLI 仍在启动或停在文件夹信任确认提示处，直接往刚新建的智能体标签页输入提示词经常会失败。

agentmux 会在服务端将 `initialPrompt` 排入队列（`src/lib/initial-prompt-delivery.ts`），等待智能体到达 `cliState === 'idle'`：

- 它会自动等待启动过程以及任何 `needs-input` 文件夹信任确认完成。
- 就绪后，它通过 `tmux send-keys -l` / 括号粘贴（`sendPromptText`）安全地投递文本并提交。
- 如果你选择了一个带有 `defaultPrompt` 的 **CLI 配置**，启动会话对话框会自动预填该提示词，方便你在启动前审阅或微调。

## 按标签页隔离的 Git Worktree

在指向 Git 仓库的工作区中启用 **创建独立 worktree**（`GET /api/git/worktrees`）后：

- **基础分支** — 从仓库检测到的所有本地与远程分支中选择。
- **分支名称** — 实时校验（`isValidGitBranchName`）。点击 **建议分支名** 可根据你的初始提示词自动生成干净的分支名（例如 `feat/fix-oauth-callback`）。
- **使用已有分支** — 如果本地分支名已存在，可通过勾选复选框直接将该 worktree 挂载到该已有分支，而不会报错失败。

### Worktree 的存放位置与工作区根目录保护

托管的 worktree 会创建在：

```text
~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>/
```

- Worktree 标签页会在标签栏中显示一个紫色的 `GitBranch` 徽章以及分支名。
- 右键点击标签页并选择 **复制 Worktree 路径** 即可把精确路径复制到剪贴板。
- **工作区根目录安全**：打开或聚焦 worktree 标签页**永远不会覆盖**工作区的主根目录（`directories[0]`），因此新的普通标签页仍会在主仓库中启动。

{% call callout('tip', '按 CLI 配置自动启用 worktree') %}
在 **设置 → CLI 配置** 中，为某个配置（例如代码审查或重构预设）开启 **默认使用 Git worktree**，以后在启动会话对话框中选择该配置时就会自动启用 worktree 隔离。
{% endcall %}

## 关闭标签页时的安全清理

当你关闭一个关联了 worktree 的标签页时，agentmux 会打开 **Worktree 关闭对话框**（`WorktreeCloseDialog`），而不会静默删除文件：

1. 它会执行实时状态检查（`GET /api/git/worktrees?statusPath=...`），检测未提交或未跟踪的改动（`dirty` + 变更文件数量）。
2. 由你决定后续操作：
   - **保留在磁盘上** — 关闭标签页和 tmux 会话，同时完整保留 worktree 目录和分支。
   - **移除 worktree** — 删除该目录（如果存在未提交改动，你必须先明确勾选 **即使存在未提交改动也强制移除**）。
   - **同时删除分支** — 可选复选框，在移除 worktree 时一并删除本地 Git 分支。

{% call callout('warning', '路径包含校验保护') %}
服务端删除逻辑会通过 `isManagedWorktreePath` 校验每一个路径，确保只有位于 `~/.purplemux/worktrees/` 内部的 worktree 才可能被自动删除 — 你的主仓库目录永远不会面临风险。
{% endcall %}

## 下一步

- **[支持的智能体与 CLI 配置](/agentmux/zh-CN/docs/agents-cli-profiles/)** — 创建带有 `defaultPrompt` 和 `defaultWorktree` 的可复用预设。
- **[复制粘贴与右键菜单](/agentmux/zh-CN/docs/clipboard-context-menus/)** — 复制 worktree 路径并在工作区之间移动标签页。
- **[Git 工作流面板](/agentmux/zh-CN/docs/git-workflow/)** — 在任意 worktree 标签页中检查差异并与远程同步。
