---
title: CLI reference
description: Every subcommand, panel type, and flag of the agentmux, purplemux, and pmux binaries.
eyebrow: Reference
permalink: /docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`agentmux`** ships with three equivalent binary names — `agentmux`, `purplemux`, and `pmux` (all routing through `bin/purplemux.js`) — used both to launch the server and to script tabs/browsers over the local HTTP API.

## Two roles, one binary

| Form | What it does |
|---|---|
| `agentmux` / `agentmux start` | Start the server on `:8022` |
| `agentmux <subcommand>` | Talk to a running server's CLI HTTP API |
| `purplemux ...` / `pmux ...` | Backward-compatible aliases for `agentmux ...` |

## Starting the server

```bash
agentmux              # default on 127.0.0.1:8022
agentmux start        # explicit start
PORT=9000 agentmux    # custom port
HOST=all agentmux     # bind all interfaces (0.0.0.0)
```

See [Ports & env vars](/agentmux/docs/ports-env-vars/) for all environment variables.

## Subcommands

Subcommands automatically read `~/.purplemux/port` and `~/.purplemux/cli-token`:

| Command | Purpose |
|---|---|
| `agentmux workspaces` | List workspaces |
| `agentmux tab list [-w WS]` | List tabs (optionally scoped to a workspace) |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | Create a new tab |
| `agentmux tab send -w WS TAB_ID CONTENT...` | Send input to a tab |
| `agentmux tab status -w WS TAB_ID` | Inspect a tab's status |
| `agentmux tab result -w WS TAB_ID` | Capture the tab pane's current content |
| `agentmux tab close -w WS TAB_ID` | Close a tab |
| `agentmux tab browser ...` | Drive a `web-browser` tab (macOS Electron only) |
| `agentmux api-guide` | Print the full `/api/cli/*` HTTP API reference |
| `agentmux help` | Show usage |

### `tab create` panel types (`-t` / `--type`)

| Value | Panel |
|---|---|
| `terminal` | Plain shell (default when `-t` is omitted) |
| `claude-code` | Claude Code session |
| `codex-cli` | OpenAI Codex CLI session |
| `agy-cli` | Gemini (`agy`) CLI session |
| `agent-sessions` | Unified recent sessions picker |
| `web-browser` | Embedded browser (macOS Electron only) |
| `diff` | Git diff & sync panel |

### `tab browser` subcommands

Available when a tab's type is `web-browser` inside the macOS Electron app:

| Subcommand | What it returns |
|---|---|
| `agentmux tab browser url -w WS TAB_ID` | Current URL + page title |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG screenshot (`--full` captures full page) |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Recent console entries |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Recent network requests / bodies |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | Evaluate a JS expression in the page |

## Examples

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Authentication (`x-pmux-token`)

Every CLI request sends `x-pmux-token: $(cat ~/.purplemux/cli-token)` verified via `timingSafeEqual`. Override with `PMUX_PORT` and `PMUX_TOKEN` if calling from a script without access to `~`.

{% call callout('warning') %}
The CLI token grants full control over your running server. Never commit or share it. Rotate by deleting `~/.purplemux/cli-token` and restarting.
{% endcall %}

## What's next

- **[Ports & env vars](/agentmux/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL`, and `HOST`.
- **[Tmux & orphan sessions](/agentmux/docs/orphan-tmux-sessions/)** — inspect `tmux -L purple` directly.
- **[Architecture](/agentmux/docs/architecture/)** — how CLI calls reach `tmux` and `node-pty`.
