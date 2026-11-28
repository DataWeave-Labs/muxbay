---
title: 侧边栏与智能体选项
description: 重排和隐藏侧边栏快捷方式、管理快捷提示，以及在 设置 → 智能体 下配置默认参数与提供商。
eyebrow: 自定义
permalink: /zh-CN/docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

你可以通过拖拽重塑底部的 **侧边栏** 快捷栏和聊天输入框上方的 **快捷提示** 栏，并在 **设置 (<kbd>⌘,</kbd>) → 智能体** 下配置 AI 智能体的全局默认项。

## 侧边栏条目

打开 **设置 → 侧边栏条目**。每个条目对应侧边栏底部的一个图标按钮：

- **拖动** 手柄可对内置和自定义快捷方式重新排序。
- **切换** 开关即可隐藏链接而无需删除。
- **添加条目** — 填写 **名称**，从可搜索的 `lucide-react` 图标库中挑选 **图标**，并设置任意 `http(s)://` **URL**。
- **编辑 / 删除** 自定义条目，或点击 **重置为默认** 恢复内置项。

## 快捷提示

打开 **设置 → 快捷提示** 来自定义聊天/时间线输入栏上方的一键提示标签：

- 内置标签（**Commit** `/commit-commands:commit`、**Simplify** `/simplify`）可单独开关和重排。
- 点击 **添加提示** 可保存多行提示词或斜杠命令，拖动手柄重排顺序，也可随时编辑或删除自定义条目。

## 智能体选项（**设置 → 智能体**）

这些设置决定从仪表盘启动的新智能体会话及 AI 助手的行为：

### 跳过权限检查

开启后，agentmux 会自动向新会话传入对应提供商的非交互标志：

| 智能体 | 传入的参数 |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', '仅限可信仓库') %}
开启 **跳过权限检查** 后，智能体可以无需逐步确认就运行工具和编辑文件。请仅在处理可信仓库或位于独立 Git worktree 内时启用。
{% endcall %}

### 与智能体一同显示终端

- **开启（默认）** — 打开新智能体标签页时，**聊天/时间线** 视图与 **原始终端** 会并排分屏显示。
- **关闭** — 打开新智能体标签页时折叠终端，让聊天/时间线占满窗格（你随时可按 <kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd> 切换到终端模式）。

### Git 协助智能体与每日报告智能体

- **Git 协助智能体** — 选择在 Git 同步失败轻提示上点击 **Ask Agent** 时的目标提供商（**Claude**、**Codex** 或 **Gemini (`agy`)**）。
- **每日报告智能体** — 选择在 **笔记** 中生成每日 Markdown 摘要的提供商（**Claude**、**Codex** 或 **Gemini (`agy`)**）。

## 下一步

- **[完整设置指南](/agentmux/zh-CN/docs/settings-reference/)** — 所有 12 个设置标签页的完整参考。
- **[支持的智能体与 CLI 配置](/agentmux/zh-CN/docs/agents-cli-profiles/)** — 保存按任务定制的智能体参数与默认 worktree。
- **[主题与字体](/agentmux/zh-CN/docs/themes-fonts/)** — 外观主题、字号与自定义行距。
