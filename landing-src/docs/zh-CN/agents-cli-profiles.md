---
title: 支持的智能体与 CLI 配置
description: 并行运行 Claude Code、Codex、Gemini (agy)、Pi、Oh My Pi (omp) 以及自定义 CLI 配置，享受实时时间线、配额追踪和可复用预设。
eyebrow: AI 智能体与模式
permalink: /zh-CN/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** 是一个多智能体工程驾驶舱。你可以在同一个工作区里并排运行 **Claude Code**、**OpenAI Codex**、**Google Gemini (`agy`)**、**Pi**、**Oh My Pi (`omp`)** 以及你自己的自定义 CLI 工具 — 还可以保存可复用的 **CLI 配置（CLI Profiles）** 实现一键启动。

## 支持的智能体矩阵

| 智能体 | 实时时间线 | 5h / 7d 配额 | 会话恢复 | Git Worktree | 初始提示词 | 跳过权限标志 |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ 状态行 (`statusline.sh`) | ✅ 一键与自动恢复 | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ 内置 | ✅ 列表与共享 GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ 转录 JSONL | ✅ `antigravity-quota-gauge` | ✅ 列表与 <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`、`~/.omp/` | ✅ | ✅ `--resume` 与 TUI hook | ✅ | ✅ | — |
| **自定义配置** | 终端（或基础视图） | 通过 `baseProvider` | 通过命令 | ✅ 可选默认 | ✅ `defaultPrompt` | 自定义命令 / 参数 |

## 各提供商亮点

### Claude Code
- 从 `~/.claude/projects/` 读取 JSONL 转录，并通过 hooks（`~/.purplemux/hooks.json`）驱动实时状态（`busy`、`needs-input`、`ready-for-review`）。
- 通过 `~/.purplemux/statusline.sh` 追踪 5h/7d 配额。
- 支持一键恢复、服务器重启后自动恢复，以及在开启 **跳过权限检查** 时自动附加 `--dangerously-skip-permissions`。

### OpenAI Codex
- 读取 `~/.codex/sessions/` 并追踪内置速率限制。
- 开启 **跳过权限检查** 时支持自动附加 `--yolo`。
- 可通过 `pt-gptwork-*` 清单直接挂载共享的 **GPTWork** Codex tmux 会话（`GPTWORK_CODEX_TUI_TRANSPORT=tmux`），无需重复启动进程 — 且关闭共享标签页永远不会终止 GPTWork 的会话。

### Gemini (`agy`)
- 原生 `agy-cli` 面板，提供实时 JSONL 转录时间线、工作区会话列表（`/api/agy/sessions`）以及状态 hooks（`agy-hook.sh`）。
- 通过读取 `~/.cache/antigravity-quota-gauge/latest.json` 在侧边栏展示 5h/7d 配额条。
- 全面接入 `/stats` 分析、**Git 协助智能体**、**每日报告**、**跳过权限检查**（`--dangerously-skip-permissions`）以及快速模式切换（<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>）。

### Pi 与 Oh My Pi (`omp`)
- 专用面板读取 `~/.pi/` 和 `~/.omp/`，支持时间线流式渲染、`--resume` / `--session` 启动，以及通过 `session_before_switch` hook 实时追踪 TUI 内的 `/resume` 切换。

## 可配置的 CLI 配置（CLI Profiles）

不必每次打开标签页都重复输入相同的 CLI 参数、模型覆盖或提示词，你可以在 **设置 (<kbd>⌘,</kbd>) → CLI 配置** 中定义可复用的 **CLI 配置**。

所有配置均持久化保存在 `~/.purplemux/cli-profiles.json` 中。

### 配置字段

| 字段 | 说明 |
|---|---|
| **配置名称** | 显示在 **+** 菜单、移动端新建标签页弹窗以及启动会话对话框中的标签（最多 60 个字符） |
| **基础提供商** | `claude`、`codex`、`agy` (Gemini)、`pi`、`omp` 或 `custom` |
| **附加参数** *(适用于内置提供商)* | 追加到提供商启动命令后的参数（如 `--model opus`、`--sandbox workspace-write`） |
| **完整命令** *(适用于 `custom`)* | 在新终端标签页中执行的完整 shell 命令（单行，选择 `custom` 时必填） |
| **默认提示词** *(可选)* | 通过启动会话对话框启动时自动预填为初始提示词（或在启动时自动排队投递） |
| **默认使用 Git worktree** | 在启动会话对话框中选择该配置时，自动开启独立 worktree 创建开关 |
| **启用开关** | 在启动菜单中显示或隐藏该配置，而无需删除 |

### 示例预设

- **Claude Opus Reviewer**：基础 `claude` · 附加参数 `--model opus` · 默认 worktree `开` · 默认提示词 `"Review the current branch diff for regressions and missing tests."`
- **Gemini Fast Fix**：基础 `agy` · 附加参数 *(任意自定义 CLI 参数)* · 默认 worktree `开`
- **Custom Aider / Script**：基础 `custom` · 命令 `aider --watch-files` · 在独立终端标签页中运行

{% call callout('tip', '一键启动或通过启动会话打开') %}
已启用的 CLI 配置会直接出现在 **+** 标签页菜单中供一键启动，同时也会出现在 **启动会话…** 的目标下拉框里，让你可以在启动前覆盖提示词、分支或 worktree 选项。
{% endcall %}

## 下一步

- **[终端与聊天模式（时间线）](/agentmux/zh-CN/docs/live-session-view/)** — 在时间线、终端、并排分屏和差异视图之间自由切换。
- **[Git Worktree 与启动对话框](/agentmux/zh-CN/docs/worktrees-launch/)** — 在独立分支 worktree 中启动任意智能体或配置。
- **[完整设置指南](/agentmux/zh-CN/docs/settings-reference/)** — 配置跳过权限检查及默认智能体提供商。
