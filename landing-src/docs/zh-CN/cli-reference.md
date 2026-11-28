---
title: CLI 参考
description: agentmux、purplemux 与 pmux 二进制的所有子命令、面板类型与参数。
eyebrow: 参考
permalink: /zh-CN/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`agentmux`** 提供三个等价的二进制命令名 — `agentmux`、`purplemux` 和 `pmux`（均路由到 `bin/purplemux.js`）— 既用于启动服务器，也用于通过本地 HTTP API 脚本化控制标签页和浏览器。

## 两种角色，一个二进制

| 形式 | 作用 |
|---|---|
| `agentmux` / `agentmux start` | 在 `:8022` 上启动服务器 |
| `agentmux <subcommand>` | 与运行中服务器的 CLI HTTP API 通信 |
| `purplemux ...` / `pmux ...` | `agentmux ...` 的向后兼容别名 |

## 启动服务器

```bash
agentmux              # 默认监听 127.0.0.1:8022
agentmux start        # 显式启动
PORT=9000 agentmux    # 自定义端口
HOST=all agentmux     # 绑定全部接口 (0.0.0.0)
```

所有环境变量见 [端口与环境变量](/agentmux/zh-CN/docs/ports-env-vars/)。

## 子命令

子命令会自动读取 `~/.purplemux/port` 和 `~/.purplemux/cli-token`：

| 命令 | 用途 |
|---|---|
| `agentmux workspaces` | 列出工作区 |
| `agentmux tab list [-w WS]` | 列出标签页（可选按工作区过滤） |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | 创建新标签页 |
| `agentmux tab send -w WS TAB_ID CONTENT...` | 向标签页发送输入 |
| `agentmux tab status -w WS TAB_ID` | 检查标签页状态 |
| `agentmux tab result -w WS TAB_ID` | 捕获标签页窗格的当前内容 |
| `agentmux tab close -w WS TAB_ID` | 关闭标签页 |
| `agentmux tab browser ...` | 控制 `web-browser` 标签页（仅限 macOS Electron） |
| `agentmux api-guide` | 打印完整的 `/api/cli/*` HTTP API 参考 |
| `agentmux help` | 显示帮助用法 |

### `tab create` 面板类型（`-t` / `--type`）

| 值 | 面板 |
|---|---|
| `terminal` | 普通 shell（省略 `-t` 时的默认值） |
| `claude-code` | Claude Code 会话 |
| `codex-cli` | OpenAI Codex CLI 会话 |
| `agy-cli` | Gemini (`agy`) CLI 会话 |
| `agent-sessions` | 统一最近会话选择器 |
| `web-browser` | 内嵌浏览器（仅限 macOS Electron） |
| `diff` | Git 差异与同步面板 |

### `tab browser` 子命令

当 macOS Electron 应用中某个标签页的类型为 `web-browser` 时可用：

| 子命令 | 返回内容 |
|---|---|
| `agentmux tab browser url -w WS TAB_ID` | 当前 URL + 页面标题 |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG 截图（`--full` 截取整页） |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | 最近的控制台日志条目 |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | 最近的网络请求与响应体 |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | 在页面中执行 JS 表达式 |

## 示例

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## 认证（`x-pmux-token`）

每个 CLI 请求都会携带 `x-pmux-token: $(cat ~/.purplemux/cli-token)`，由服务端通过 `timingSafeEqual` 校验。如果在无法访问 `~` 的脚本中调用，可通过 `PMUX_PORT` 和 `PMUX_TOKEN` 覆盖。

{% call callout('warning') %}
CLI token 授予对运行中服务器的完全控制权限。切勿提交或泄露它。要轮换 token，请删除 `~/.purplemux/cli-token` 并重启服务。
{% endcall %}

## 下一步

- **[端口与环境变量](/agentmux/zh-CN/docs/ports-env-vars/)** — `PMUX_PORT`、`PMUX_TOKEN`、`LOG_LEVEL` 与 `HOST`。
- **[tmux 与孤立会话管理](/agentmux/zh-CN/docs/orphan-tmux-sessions/)** — 直接检查 `tmux -L purple`。
- **[架构](/agentmux/zh-CN/docs/architecture/)** — CLI 调用如何抵达 `tmux` 与 `node-pty`。
