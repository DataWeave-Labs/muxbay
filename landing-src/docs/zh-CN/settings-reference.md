---
title: 完整设置指南
description: 设置（⌘, / Ctrl+,）中每个标签页与选项的完整参考 — 通用、外观、终端、智能体、CLI 配置、通知、编辑器、认证、Tailscale、快捷提示、侧边栏条目与系统。
eyebrow: 自定义
permalink: /zh-CN/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

随时按 <kbd>⌘,</kbd>（macOS）或 <kbd>Ctrl+,</kbd>（Linux/Windows），或点击侧边栏齿轮按钮即可打开 **设置**。设置共分为 **12 个标签页**，持久化保存在本地 `~/.purplemux/config.json`（以及用于配置、提示词和侧边栏链接的专用 JSON 文件）中。

## 1. 通用（General）

- **语言** — 将界面和 AI 每日报告切换为 **11 种语言** 之一：English、한국어、日本語、中文（简体）、中文（繁體）、Español、Français、Deutsch、Português (BR)、Русский、Türkçe。
- **主题** — **浅色**、**深色** 或 **跟随系统**（在 Electron 应用中与 macOS 原生主题同步）。
- **字号** — **正常**、**大** 或 **特大**。
- **行距** — **紧凑**、**正常**、**宽松** 或 **自定义**（可输入数值行高）。
- **键盘快捷键** — 直接跳转到交互式快捷键速查表和按键绑定编辑器。
- **版本页脚** — 显示当前运行的 `agentmux` 版本号和提交哈希。

## 2. 外观（Appearance）

- **自定义 CSS** — 注入到应用界面的实时 CSS 编辑器，支持 **应用** 和 **重置** 操作。
- **可用 CSS 变量** — 可展开的参考列表，按 **Surface（表面）**、**Text（文本）**、**Interactive（交互）**、**Border（边框）**、**Palette（调色板）** 和 **Semantic（语义）** 令牌分组（如 `--background`、`--sidebar`、`--primary`、`--ui-purple`、`--positive`、`--claude-active` 等）。

具体示例见 [自定义 CSS](/agentmux/zh-CN/docs/custom-css/)。

## 3. 终端（Terminal）

- **终端配色主题** — 独立的 `xterm.js` **深色** 与 **浅色** 主题网格（例如 Catppuccin、Dracula、Tokyo Night、GitHub Light），随应用主题变化自动切换。
- **移动端触控按键栏** — 选择何时在移动端键盘上方显示屏幕辅助按键栏（`Esc`、`Tab`、`Ctrl`、方向键、`Paste`）：**自动**（仅触控设备）、**始终显示** 或 **从不显示**。

## 4. 智能体（Agent）

控制从仪表盘启动的 AI 智能体标签页的默认行为：

- **跳过权限检查** — 向 **Claude** 和 **Gemini (`agy`)** 自动传入 `--dangerously-skip-permissions`，向 **Codex** 传入 `--yolo`。仅在可信仓库上开启。
- **与智能体一同显示终端** — **开启** 时，智能体标签页会以实时聊天/时间线视图和底层原始终端 **并排分屏** 打开；**关闭** 时，聊天/时间线占满窗格（你随时可以切换视图）。
- **Git 协助智能体** — 选择在 Git 同步失败后点击 **Ask Agent** 时由哪个提供商（**Claude**、**Codex** 或 **Gemini**）接收上下文。
- **每日报告智能体** — 选择在 **笔记** 中由哪个提供商（**Claude**、**Codex** 或 **Gemini**）生成每日摘要。

## 5. CLI 配置（CLI Profiles）

创建、编辑、复制、启用/禁用或删除保存在 `~/.purplemux/cli-profiles.json` 中的可复用预设：

- 选择 **基础提供商**（`claude`、`codex`、`agy`、`pi`、`omp` 或 `custom`），添加附加参数或完整自定义命令，设置可选的 **默认提示词**，以及启用 **默认使用 Git worktree**。
- 已启用的配置会同时出现在一键 **+** 菜单和 **启动会话** 对话框中。

详见 [支持的智能体与 CLI 配置](/agentmux/zh-CN/docs/agents-cli-profiles/)。

## 6. 通知（Notifications）

- **启用 Web Push 通知** — 订阅当前浏览器/PWA（需要 HTTPS 或 `localhost`）。如果浏览器拒绝了权限或 Push API 不可用，会给出明确提示。
- **已订阅设备** — 列出按平台标记的已注册终端（`Apple`、`Chrome / Android`、`Firefox`、`Windows`），高亮标记 **本设备**，并允许移除过期订阅。
- **完成轻提示（Completion Toasts）** — 开关智能体完成一轮回复时的应用内弹窗提示，设置 **显示时长**（`1–60` 秒），并可分别为 **桌面端** 与 **移动端** 选择屏幕显示位置。

## 7. 编辑器（Editor）

配置工作区和差异视图中显示的 **在编辑器中打开** 操作：

- **预设**：**关闭**、**VS Code**、**Cursor**、**code-server** 或 **自定义**。
- **code-server**：填写你的 HTTP/HTTPS 地址（会自动追加 `?folder=...`）。
- **自定义模板**：输入任意使用 `{folder}` 或 `{folderEncoded}` 占位符的 URI 或 URL 模板（例如 `myeditor://open?path={folderEncoded}`），输入框下方会实时预览结果。

## 8. 认证（Auth）

- **修改密码** — 设置或更新仪表盘登录密码（使用 `scrypt` 哈希后存入 `~/.purplemux/config.json`）。内置骰子按钮可生成 8 位随机十六进制密码。
- 应用新密码需要重启服务端/应用。如果忘记密码，删除 `~/.purplemux/config.json` 并重启即可重新进入引导流程。

## 9. Tailscale

- 查看 Tailscale 的安装/连接状态，并通过 Tailscale Serve（`tailscale serve --bg 8022`）管理远程 HTTPS 访问。详见 [Tailscale 访问](/agentmux/zh-CN/docs/tailscale/)。

## 10. 快捷提示（Quick Prompts）

- 管理显示在聊天/时间线输入栏上方的一键提示词标签（`~/.purplemux/quick-prompts.json`）：拖动手柄重排序、开关内置提示词（**Commit**、**Simplify**）、添加/编辑/删除自定义多行提示词，或重置为默认。

## 11. 侧边栏条目（Sidebar Items）

- 自定义侧边栏底部的快捷图标（`~/.purplemux/sidebar-items.json`）：拖拽排序、开关内置链接，或通过可搜索的 `lucide-react` 图标选择器添加自定义 URL。

## 12. 系统（System）

- **网络访问** — 绑定接口策略：**仅限本机**（`127.0.0.1`）、**Tailscale** 或 **全部接口**（`0.0.0.0`）。当设置了 `HOST` 环境变量时此项会被锁定；从 localhost 切换到其他模式时会提示重启。
- **登录时启动服务** *(仅 macOS Electron 应用)* — 安装并管理 `com.purplemux.server` LaunchAgent。
- **显示系统资源** *(仅 Electron 应用)* — 开关界面中的实时 CPU/内存指示器。
- **附加图片** — **立即清理** 会立即删除 `~/.purplemux/uploads/` 下的所有临时上传图片（超过 24 小时的文件也会在启动时自动清理）。
- **重置 tmux 服务** — 破坏性重置（`Reset`），通过 `/reset` 重启隔离的 `purple` tmux 状态。

## 下一步

- **[侧边栏与智能体选项](/agentmux/zh-CN/docs/sidebar-options/)** — 深入了解快捷提示、侧边栏链接和智能体开关。
- **[数据目录](/agentmux/zh-CN/docs/data-directory/)** — 每个设置标签页背后对应的具体 JSON 文件。
- **[安全与认证](/agentmux/zh-CN/docs/security-auth/)** — 密码哈希、`x-pmux-token` 与安全网络绑定。
