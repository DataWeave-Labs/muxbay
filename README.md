# agentmux

**Multi-agent tmux workspace for Claude Code, Codex, Gemini (`agy`), Pi, and custom CLI profiles — from one browser tab, desktop app, or phone.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >=20](https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Platform: macOS | Linux](https://img.shields.io/badge/Platform-macOS%20%7C%20Linux-lightgrey)](#supported-platforms)
[![Agents: Claude · Codex · Gemini · Pi](https://img.shields.io/badge/Agents-Claude%20%C2%B7%20Codex%20%C2%B7%20Gemini%20%C2%B7%20Pi-7c3aed)](#supported-agents)

Every agent session on one screen — persistent inside isolated `tmux` (`-L purple`), live-streamed as a structured timeline, and reachable from any device.

[English](README.md) · [简体中文](README.zh-CN.md) · [Changelog](CHANGELOG.md)

<details>
<summary>Table of Contents</summary>

- [What's New in `agentmux`](#whats-new-in-agentmux)
- [Supported Agents](#supported-agents)
- [Quick Start](#quick-start)
- [Features](#features)
- [Remote Access (Tailscale Serve)](#remote-access-tailscale-serve)
- [Security](#security)
- [Architecture & Data Directory](#architecture--data-directory)
- [Documentation](#documentation)
- [Development & Testing](#development--testing)
- [Credits & License](#credits--license)

</details>

![agentmux](docs/images/screenshot.png)

![agentmux mobile](docs/images/screenshot-mobile.png)

---

## What's New in `agentmux`

`agentmux` is an actively extended fork of [`purplemux`](https://github.com/9018/purplemux) focused on multi-provider orchestration, isolated parallel branches, and rock-solid remote browser ergonomics:

- **Gemini (`agy`) native integration** — Dedicated `agy-cli` panels, live transcript timeline, workspace session lists, sidebar 5h/7d quota gauges (`~/.cache/antigravity-quota-gauge/latest.json`), `/stats` token analytics & aggregated multi-provider view, Git Help Agent & Daily Reports support, and `⌘⇧G` / `Ctrl+Shift+G` quick switch.
- **Isolated Git Worktrees per tab** — Spin up an agent session in its own managed worktree (`~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>`) on a new or existing base branch, inspect its `GitBranch` badge or copy the worktree path from the tab, and clean up safely with a dirty-check close dialog (keep vs. remove, optional force & branch deletion).
- **Unified Launch Session dialog & Initial Prompt delivery** — Start an agent with an optional initial prompt delivered server-side via `tmux send-keys -l` / bracketed paste as soon as `cliState === 'idle'` (automatically waiting through startup and `needs-input` folder trust prompts), while preserving every 1-click quick launch.
- **Configurable CLI Profiles** — Save reusable presets (`id`, `name`, `baseProvider`, `command`, `defaultPrompt`, `defaultWorktree`, `enabled`) in `~/.purplemux/cli-profiles.json`, edit them in **Settings → CLI Profiles**, and launch them in one click from the `+` menu or mobile dialog.
- **Cross-Workspace Tab Drag-and-Drop** — Drag any tab directly onto another workspace in the sidebar (or right-click a tab → **Move to workspace**) without interrupting the running `tmux` session (`tmux rename-session`).
- **Orphan Tmux Session Detection & Cleanup** — The sidebar `SESSIONS` tab surfaces an amber badge whenever detached `pt-*` or unattached tmux sessions exist on the `purple` socket, with one-click **Attach**, **Kill**, and **Clean all** controls.
- **Remote Browser Copy/Paste & Context Menus** — Right-click context menus on terminals (`Shift+Right-Click` preserved for the native browser menu) and tabs (**Rename**, **Move to workspace**, **Copy terminal output…**, **Close tab**, **Close other tabs**), synchronous clipboard fallback on non-HTTPS LAN / Tailscale HTTP origins preserving terminal focus, OSC 52 toast fallback, `⌘C` / `Ctrl+Shift+C` / `Ctrl+Shift+V` shortcuts, a **Paste / Paste & Send** dialog, and accessible copy buttons on timeline code blocks & messages.
- **Accurate `/stats` Usage Analytics** — Cross-file `usageId` deduplication (`CACHE_VERSION = 4`), local timezone bucketing, filtering of tool-result-only user turns, and clear **Est. API Value** labeling noting that figures estimate public API rates rather than flat-rate subscription spend.

---

## Supported Agents

| Agent | Live Timeline | Rate Limits / Quota | Session Resume | Git Worktrees | Initial Prompt |
|---|---|---|---|---|---|
| **Claude Code** | ✅ (`~/.claude/projects/`) | ✅ 5h / 7d | ✅ One-click & auto-resume | ✅ | ✅ |
| **Codex** | ✅ (`~/.codex/sessions/`) | ✅ 5h / 7d | ✅ List, resume & GPTWork shared | ✅ | ✅ |
| **Gemini (`agy`)** | ✅ Transcript timeline | ✅ 5h / 7d (`antigravity-quota-gauge`) | ✅ Session list & `⌘⇧G` | ✅ | ✅ |
| **Pi / Oh My Pi (`omp`)** | ✅ (`~/.pi/`, `~/.omp/`) | ✅ | ✅ `--resume` / `--session` + TUI `/resume` | ✅ | ✅ |
| **Custom CLI Profiles** | Terminal view (or base provider) | Depends on `baseProvider` | Depends on command | ✅ Optional default | ✅ `defaultPrompt` |

> **Why not just single-session remote control?** Official remote control tools focus on driving one CLI session at a time. `agentmux` is built for running many heterogeneous agents concurrently across branches and workspaces, with unified notifications and persistent tmux backing.

---

## Quick Start

### Requirements

- **macOS 13+** or **Linux**
- **[Node.js](https://nodejs.org/) 20+**
- **[tmux](https://github.com/tmux/tmux)**
- **[pnpm](https://pnpm.io/)** (`pnpm@11.5.2`)

### Supported platforms

| Platform | Status | Notes |
|---|---|---|
| macOS (Apple Silicon / Intel) | ✅ | Web UI + Electron desktop app |
| Linux | ✅ | Web UI / server (no Electron packaging) |
| Windows | ❌ | Not supported |

### Run from source

```bash
git clone https://github.com/byackee/agentmux.git
cd agentmux
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Open [http://localhost:8022](http://localhost:8022) and set your login password on first boot.

For hot-reload development:

```bash
pnpm dev
```

### Install agent CLIs

Required only for the providers you want to launch:

```bash
# Claude Code
curl -fsSL https://claude.ai/install.sh | bash
# or on macOS
brew install --cask claude-code@latest

# OpenAI Codex CLI
npm i -g @openai/codex
# or on macOS
brew install --cask codex
```

Gemini (`agy-cli`), Pi (`pi`), and Oh My Pi (`omp`) are detected automatically when installed in your `PATH`.

### CLI examples

`agentmux`, `purplemux`, and `pmux` all point to `./bin/purplemux.js` for backward compatibility:

```bash
agentmux tab create -w WS -t claude-code -n "refactor auth"
agentmux tab create -w WS -t codex-cli -n "fix tests"
agentmux tab create -w WS -t agy-cli -n "gemini task"
agentmux tab create -w WS -t agent-sessions
```

---

## Features

### Workspace, Terminals & Sessions

- **Persistent tmux isolation** — Every session runs on an isolated `tmux -L purple` socket with no prefix key or status bar. Close the browser or switch devices and reconnect to the exact same panels, processes, and directories.
- **Split panels & tab drag-and-drop** — Horizontal/vertical resizable splits, tab drag reordering, right-click tab actions (**Rename**, **Copy terminal output…**, **Close**, **Close others**), and **cross-workspace tab drag-and-drop** in the sidebar (or **Move to workspace** submenu).
- **Isolated Git worktrees** — Launch sessions in isolated branches under `~/.purplemux/worktrees/` with base-branch selection, branch badge indicators, quick path copy, and dirty-state-aware removal when closing a tab.
- **Unified Launch Session & CLI Profiles** — One-click launch from the `+` menu, or open the Launch Session modal for initial prompt + worktree options. Define custom CLI profiles in **Settings → CLI Profiles** (`~/.purplemux/cli-profiles.json`).
- **Orphan tmux detection** — Identify and re-attach or kill unattached tmux sessions directly from the sidebar `SESSIONS` tab (`NotificationSheet`), complete with an amber count badge and a `409` safety guard on attached sessions.
- **Git workflow panel** — Side-by-side or unified syntax-highlighted diff, inline hunk expansion, paginated commit history, and fetch / pull / push with ahead/behind counts. On merge conflict or dirty pull failure, ask Claude, Codex, or Gemini in one click.
- **Embedded web browser panel** — Inspect local dev servers alongside terminals (Electron), controllable via CLI with a built-in device viewport emulator.

### Agent Integration, Timeline & Analytics

- **Real-time work state (`cliState`)** — Unified `busy`, `needs-input`, `ready-for-review`, `idle`, `unknown`, and `inactive` states driven by agent hooks (`SessionStart`, `UserPromptSubmit`, `Notification`, `Stop`, `PreCompact`/`PostCompact`) and process/JSONL observers.
- **Structured live timeline** — Follow conversation turns, tool calls, permission prompts, and thinking blocks without scrolling raw ANSI output. **Session-follows-tab** keeps the timeline synced even across in-app `/resume` switches.
- **Rate limit gauges** — Live 5-hour / 7-day quota bars and reset countdowns for Claude, Codex, and Gemini (`agy`).
- **Usage analytics (`/stats`)** — Token usage, daily activity, per-project breakdowns, AI daily reports, and aggregated multi-provider view (`Claude + Codex + Gemini`) with deduplicated cache entries and **Est. API Value** KPIs.
- **Quick prompts, attachments & history** — Save one-click prompts, drop/upload images (`~/.purplemux/uploads/`) to pass paths straight into agent chats (desktop & mobile), and reuse per-workspace message history.

### Remote UX, Mobile & Security

- **Clipboard ergonomics over HTTP or HTTPS** — Seamless copy/paste on local LAN or Tailscale IP HTTP origins via synchronous `execCommand('copy')` + OSC 52 toast fallback without stealing terminal focus, plus a **Paste / Paste & Send** dialog and copy buttons on markdown/timeline blocks.
- **Mobile & PWA** — Responsive touch-friendly terminal and timeline, Add-to-Home-Screen PWA support, and Web Push alerts when tasks complete or request permission.
- **Real-time multi-device sync & i18n** — Changes broadcast immediately across connected clients via `/api/sync`. UI translated into **11 languages** (`en`, `ko`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`, `pt-BR`, `ru`, `tr`).

### Shared GPTWork Codex sessions

`agentmux` can attach to a Codex runtime started by GPTWork instead of spawning a duplicate Codex process. Enable the tmux transport in GPTWork:

```dotenv
GPTWORK_CODEX_TUI_TRANSPORT=tmux
```

Both tools share the isolated `tmux -L purple` server. GPTWork writes a manifest under `.gptwork/codex-sessions/manifests/`; opening the matching `pt-gptwork-*` session reads the native Codex binding and attaches to the live PTY while keeping native logs under `~/.codex/sessions/**/*.jsonl`. A shared filesystem lease serializes short writes so neither app interleaves input, and closing a shared tab never kills GPTWork's tmux session. See [docs/SHARED-CODEX.md](docs/SHARED-CODEX.md) for setup and troubleshooting.

---

## Remote Access (Tailscale Serve)

Expose your dashboard over WireGuard-encrypted HTTPS with automatic certificates:

```bash
tailscale serve --bg 8022
```

Access at `https://<machine>.<tailnet>.ts.net`. To stop serving:

```bash
tailscale serve --bg off 8022
```

---

## Security

- **Password authentication** — Configure your password on first visit. Passwords are hashed with `scrypt` and saved with `0600` permissions in `~/.purplemux/config.json`. Delete `config.json` and restart to re-run onboarding.
- **HTTPS for external access** — The server defaults to local HTTP on port `8022`. When exposing externally, front it with **Tailscale Serve** or a reverse proxy (**Nginx** / **Caddy**) configured to forward WebSocket `Upgrade` and `Connection` headers.
- **Local-only hooks & CLI auth** — Internal CLI and hook calls require the generated 32-byte hex `x-pmux-token` from `~/.purplemux/cli-token` (`timingSafeEqual`).

---

## Architecture & Data Directory

```
┌────────────────────────────────────────────────────────────────────┐
│  Browser / Mobile / Electron                                       │
│  ┌───────────┐  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │  xterm.js │  │ Timeline │  │  Status  │  │ Multi-device Sync │  │
│  │  Terminal │  │          │  │          │  │                   │  │
│  └─────┬─────┘  └────┬─────┘  └────┬─────┘  └─────────┬─────────┘  │
└────────┼─────────────┼─────────────┼──────────────────┼────────────┘
         │ ws          │ ws          │ ws               │ ws
         │ /terminal   │ /timeline   │ /status          │ /sync
         ▼             ▼             ▼                  ▼
┌────────────────────────────────────────────────────────────────────┐
│  Node.js Server (:8022) — dist/server.js + Next.js standalone      │
│  ┌──────────┐  ┌───────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ node-pty │  │ JSONL Watcher │  │ Status Mgr   │  │ Git / CLI │  │
│  │ PTY ↔ WS │  │ Parse & Push  │  │ Hooks + Poll │  │ Worktrees │  │
│  └────┬─────┘  └───────┬───────┘  └──────┬───────┘  └─────┬─────┘  │
└───────┼────────────────┼─────────────────┼────────────────┼────────┘
        ▼                ▼                 ▼                ▼
┌────────────────────────────────────────────────────────────────────┐
│  System                                                            │
│  tmux (-L purple)             Agent CLIs & Profiles                │
│  ┌───────────┐ ┌───────────┐  ┌──────────────────────────────────┐ │
│  │ pt-ws-... │ │ pt-ws-... │  │ Claude   ~/.claude/projects/     │ │
│  │ (shell)   │ │ (worktree)│  │ Codex    ~/.codex/sessions/      │ │
│  └───────────┘ └───────────┘  │ Gemini   agy hooks + sessions    │ │
│                               │ Pi / omp ~/.pi/, ~/.omp/         │ │
│                               │ Custom   ~/.purplemux/cli-profiles│ │
│                               └──────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
```

- **Terminal I/O** — `xterm.js` connects to `node-pty` over binary WebSocket frames with flow backpressure (`1MB` pause / `256KB` resume) and shared lease coordination for GPTWork Codex tabs.
- **Status detection** — Agent hooks (`POST /api/status/hook`) deliver deterministic state updates through `deriveStateFromEvent`, backed by process-tree and JSONL tail monitoring.
- **Auto recovery** — Restores active agent bindings on startup (`claude --resume {id}`, Codex / Pi / Gemini session lists).

### Data directory (`~/.purplemux/`)

To guarantee zero-downtime compatibility with existing installations, `agentmux` keeps runtime state under `~/.purplemux/`:

| Path | Description |
|---|---|
| `config.json` | Hashed authentication password, HMAC secret, UI/terminal/editor preferences |
| `workspaces.json` | Workspace index, active workspace, sidebar collapse/width |
| `workspaces/{wsId}/layout.json` | Per-workspace pane/tab tree (`worktree`, `profileId`, `agentState`, `cliState`) |
| `cli-profiles.json` | Custom CLI profile presets managed via **Settings → CLI Profiles** |
| `worktrees/{repo}-{hash}/{slug}-{id}/` | Managed isolated Git worktrees created per tab |
| `stats/` | Deduplicated usage cache (`cache.json` v4), uptime cache, AI daily reports |
| `quick-prompts.json` / `sidebar-items.json` | Custom quick prompts and sidebar customizations |
| `vapid-keys.json` / `push-subscriptions.json` | Auto-generated Web Push VAPID keys and browser subscriptions |
| `hooks.json`, `status-hook.sh`, `statusline.sh` | Generated Claude Code hook config and helper scripts |
| `cli-token`, `port`, `pmux.lock`, `logs/`, `uploads/` | Auth token, active port, single-instance lock, pino logs, uploaded images |

See [docs/DATA-DIR.md](docs/DATA-DIR.md) for the complete schema and reset guide.

---

## Documentation

| Document | Contents |
|---|---|
| [CHANGELOG.md](CHANGELOG.md) | Summary of all post-fork `agentmux` additions and fixes |
| [docs/DATA-DIR.md](docs/DATA-DIR.md) | Complete `~/.purplemux/` layout, schemas, and reset procedures |
| [docs/TMUX.md](docs/TMUX.md) | `tmux -L purple` wrapper, binary WS protocol, cross-workspace D&D, orphan detection |
| [docs/STATUS.md](docs/STATUS.md) | Deterministic `cliState` state machine, hooks, initial prompt delivery, notifications |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Source installation, systemd / LaunchAgent setup, build chain guarantees |
| [docs/SHARED-CODEX.md](docs/SHARED-CODEX.md) | Sharing `pt-gptwork-*` Codex sessions across GPTWork and `agentmux` |

---

## Development & Testing

```bash
pnpm dev             # Start Next.js + WebSocket dev server (:8022)
pnpm tsc --noEmit    # Full TypeScript check
pnpm lint            # ESLint
pnpm test            # Run Vitest unit suite
pnpm build           # Production build (next build + post-build.js + tsup)
```

### Log levels

Override global logging with `LOG_LEVEL` (default `info`), or filter specific modules with `LOG_LEVELS` (`trace`, `debug`, `info`, `warn`, `error`, `fatal`):

```bash
LOG_LEVEL=debug pnpm dev
LOG_LEVELS=hooks=debug pnpm dev
LOG_LEVELS=hooks=debug,status=warn,tmux=trace pnpm dev
```

---

## Credits & License

`agentmux` originated as a fork of [`purplemux`](https://github.com/9018/purplemux) (originally created by [`subicura`](https://github.com/subicura/purplemux)) and is distributed under the [MIT License](LICENSE). All post-fork features in `agentmux` (Gemini integration, isolated Git worktrees, initial prompt launch, configurable CLI profiles, cross-workspace tab drag-and-drop, orphan tmux management, and remote browser clipboard/context menus) are clean-room implementations licensed under MIT.
