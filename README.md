<div align="center">

<img src="docs/images/banner.svg" alt="muxbay — Multi-agent tmux workspace" width="100%" />

<h3>Run Claude Code, Codex, Gemini (<code>agy</code>), Pi, and custom CLIs side by side — persistent, live-streamed, and reachable from any device.</h3>

<p>
  <a href="https://www.npmjs.com/package/muxbay"><img alt="npm version" src="https://img.shields.io/npm/v/muxbay?style=flat-square&logo=npm&color=cb3837" /></a>
  <a href="https://github.com/DataWeave-Labs/muxbay/actions/workflows/ci.yml"><img alt="CI Status" src="https://img.shields.io/github/actions/workflow/status/DataWeave-Labs/muxbay/ci.yml?branch=main&style=flat-square&label=CI" /></a>
  <a href="https://github.com/DataWeave-Labs/muxbay/releases/latest"><img alt="Latest Release" src="https://img.shields.io/github/v/release/DataWeave-Labs/muxbay?style=flat-square&color=7c3aed" /></a>
  <a href="https://dataweave-labs.github.io/muxbay/"><img alt="Website" src="https://img.shields.io/badge/Website-dataweave--labs.github.io%2Fmuxbay-0ea5e9?style=flat-square&logo=githubpages&logoColor=white" /></a>
  <a href="https://github.com/DataWeave-Labs/muxbay/stargazers"><img alt="GitHub Stars" src="https://img.shields.io/github/stars/DataWeave-Labs/muxbay?style=flat-square&color=f59e0b" /></a>
  <img alt="Platform macOS | Linux" src="https://img.shields.io/badge/Platform-macOS%20%7C%20Linux-0f172a?style=flat-square&logo=apple&logoColor=white" />
  <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-3fb7a3?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img alt="tmux -L purple" src="https://img.shields.io/badge/tmux--L-purple-1bb91f?style=flat-square&logo=tmux&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Next.js%2016-3178c6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="11 Languages" src="https://img.shields.io/badge/i18n-11%20Languages-7c3aed?style=flat-square" />
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-b39dff?style=flat-square" /></a>
</p>

<p>
  <a href="#-what-muxbay-does">Features</a> ·
  <a href="#-supported-agents">Agents</a> ·
  <a href="#-quick-start">Quick Start</a> ·
  <a href="#-cli-and-shortcuts">CLI &amp; Shortcuts</a> ·
  <a href="#-architecture">Architecture</a> ·
  <a href="#-documentation">Docs</a> ·
  <a href="#-security">Security</a> ·
  <a href="#-support-the-project">Support</a> ·
  <a href="#-license">License</a>
</p>

<p>
  <strong>English</strong> · <a href="README.fr.md">Français</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://dataweave-labs.github.io/muxbay/">🌐 Live Showcase &amp; Docs</a>
</p>

</div>

---

**`muxbay`** turns your browser, macOS desktop app, or phone into a multi-agent engineering cockpit. Every session lives inside an isolated `tmux -L purple` server, streams progress into a structured timeline, runs on its own Git worktree when needed, and stays intact across disconnects and devices.

> ⚡ **Run in one command (zero clone, zero build)** — requires Node.js 20+ &amp; `tmux`:
> ```bash
> npx muxbay@latest
> # or via Homebrew on macOS: brew install byackee/tap/muxbay
> # or install globally: npm install -g muxbay
> ```

<table>
  <tr>
    <td width="72%" valign="top">
      <img src="docs/images/demo.gif" alt="muxbay desktop workspace animated demo" width="100%" />
      <p align="center"><sub><strong>Desktop workspace</strong> — split terminals, live agent timelines, sidebar quota gauges, and Git diff</sub></p>
    </td>
    <td width="28%" valign="top">
      <img src="docs/images/screenshot-mobile.png" alt="muxbay mobile PWA" width="100%" />
      <p align="center"><sub><strong>Mobile PWA</strong> — full terminal, timeline &amp; push alerts</sub></p>
    </td>
  </tr>
</table>

## ✨ What muxbay does

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>🤖 Multi-agent cockpit</h4>
      Run <strong>Claude Code</strong>, <strong>Codex</strong>, <strong>Gemini (<code>agy</code>)</strong>, <strong>Pi</strong>, <strong>Oh My Pi (<code>omp</code>)</strong>, and custom CLIs side by side with deterministic real-time state (<code>busy</code>, <code>needs-input</code>, <code>ready-for-review</code>).
    </td>
    <td width="50%" valign="top">
      <h4>✨ Native Gemini (<code>agy</code>) support</h4>
      Dedicated <code>agy-cli</code> panels, live transcript timeline, workspace sessions, sidebar 5h/7d quota bars, <code>/stats</code> analytics, Git Help Agent, Daily Reports, <code>⌘⇧G</code> quick switch, and <code>--dangerously-skip-permissions</code>.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🌿 Isolated Git worktrees &amp; PR flow</h4>
      Launch agent tabs in isolated branches under <code>~/.purplemux/worktrees/</code>, compare diff stats, push or open a GitHub PR in 1 click (<code>gh pr create</code>), and clean up safely via a dirty-checked close dialog.
    </td>
    <td valign="top">
      <h4>🚀 Fan-out Compare &amp; initial prompts</h4>
      Launch a single session or fan out one initial prompt to multiple agents in parallel (each on its own worktree branch), delivered cleanly server-side once <code>cliState === 'idle'</code>.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🧩 Configurable CLI profiles &amp; presets</h4>
      Save reusable presets in <code>~/.purplemux/cli-profiles.json</code> or start from 1-click templates (<em>Claude Plan</em>, <em>Gemini Fast</em>, <em>Codex Review</em>, <em>OpenCode</em>, <em>Aider</em>) in <strong>Settings → CLI Profiles</strong>.
    </td>
    <td valign="top">
      <h4>🔀 Cross-workspace drag &amp; drop</h4>
      Drag any tab directly onto another workspace in the sidebar — or right-click → <strong>Move to workspace</strong> — while keeping the live session running via <code>tmux rename-session</code>.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🧹 Orphan tmux session management</h4>
      The sidebar <strong>SESSIONS</strong> tab flags unattached sessions on the <code>purple</code> socket with an amber badge and lets you <strong>Attach</strong>, <strong>Kill</strong>, or <strong>Clean all</strong> (with a <code>409</code> guard on active tabs).
    </td>
    <td valign="top">
      <h4>📋 Remote clipboard &amp; context menus</h4>
      Right-click menus on terminals (<code>Shift+Right-Click</code> keeps native menu) and tabs, HTTP LAN/Tailscale sync copy fallback preserving focus, OSC 52 toast fallback, <strong>Paste / Paste &amp; Send</strong> modal, and code-block copy buttons.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>📊 Live timeline, quotas &amp; <code>/stats</code></h4>
      Structured conversation turns, tool calls, permission prompts, 5h/7d reset timers, and multi-provider <code>/stats</code> (Claude + Codex + Gemini) with cross-file deduplication and <strong>Est. API Value</strong> KPIs.
    </td>
    <td valign="top">
      <h4>📱 Mobile PWA, Web Push &amp; Git diff</h4>
      Installable PWA with Web Push alerts, cross-device sync, 11 languages, side-by-side Git diff/history/sync with 1-click Ask Agent, plus an embedded Electron web preview panel.
    </td>
  </tr>
</table>

> [!TIP]
> **Why `muxbay` instead of single-session remote control?** Official remote control tools handle one session at a time. `muxbay` orchestrates multiple concurrent agents across parallel Git branches and workspaces, backed by persistent `tmux` sessions and push notifications.

## 🤖 Supported Agents

| Agent | Live Timeline | 5h / 7d Quotas | Session Resume | Git Worktrees | Initial Prompt | Skip Permissions Flag |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline | ✅ 1-click &amp; auto | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ Built-in | ✅ List &amp; GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ Transcript JSONL | ✅ `antigravity-quota-gauge` | ✅ List &amp; `⌘⇧G` | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` &amp; TUI | ✅ | ✅ | — |
| **Custom Profiles** | Terminal (or base UI) | Via `baseProvider` | Via command | ✅ Optional default | ✅ `defaultPrompt` | Custom command |

## 🧰 Requirements

| | Requirement | Notes |
|---|---|---|
| 💻 **Operating System** | **macOS 13+** or **Linux** | Windows is not supported (requires POSIX PTY + tmux) |
| 🛠️ **Runtime** | **[Node.js](https://nodejs.org/) 20+** | Built &amp; tested with `pnpm@11.5.2` |
| 🖥️ **Multiplexer** | **[tmux](https://github.com/tmux/tmux)** | Runs isolated on `-L purple` (does not touch `~/.tmux.conf`) |
| 🤖 **Agent CLIs** | At least one installed CLI | Claude Code, Codex, Gemini (`agy`), Pi, or `omp` |
| 🌐 **Optional extras** | Tailscale, Electron, `antigravity-quota-gauge` | Tailscale for external HTTPS; Gemini quota file at `~/.cache/antigravity-quota-gauge/latest.json` |

| Platform | Web UI &amp; Server | Desktop App (Electron) | Mobile PWA / Web Push |
|---|---|---|---|
| **macOS** (Apple Silicon / Intel) | ✅ | ✅ | ✅ |
| **Linux** (Ubuntu, Debian, Kali, Arch…) | ✅ | ❌ | ✅ |
| **Windows** | ❌ | ❌ | ❌ (connect remotely as a client) |

## 🚀 Quick Start

### 1. Run via npx (fastest)

```bash
npx muxbay@latest
```

> [!TIP]
> Or install globally with `npm install -g muxbay` (exposes `muxbay`, `agentmux`, `purplemux`, and `pmux`).

<details>
<summary>🛠️ Or clone, build &amp; launch from source</summary>

```bash
git clone https://github.com/DataWeave-Labs/muxbay.git
cd muxbay
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

> [!TIP]
> Running in development? Use `pnpm dev` for Next.js + WebSocket hot reload on port `8022`.

</details>

### 2. Open the dashboard

| Interface | URL | Notes |
|---|---|---|
| 🖥️ **Workspace Dashboard** | <http://localhost:8022> | Creates your scrypt login password on first visit |
| 📊 **Usage Analytics** | <http://localhost:8022/stats> | Token breakdowns, 5h/7d quotas &amp; AI daily reports |
| 🩺 **Health Check** | <http://localhost:8022/api/health> | Returns `{"app":"muxbay","version":"0.4.5"}` |

> [!IMPORTANT]
> On onboarding (or under **Settings → Agent**), you can enable **Skip Permission Checks** to automatically pass `--dangerously-skip-permissions` to **Claude** &amp; **Gemini (`agy`)** and `--yolo` to **Codex**. Only enable this on trusted repositories.

<details>
<summary>📦 Installing optional Agent CLIs (Claude Code, Codex, Gemini, Pi)</summary>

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

Gemini (`agy`), Pi (`pi`), and Oh My Pi (`omp`) are detected automatically when available in your `PATH`.

</details>

## ⌨️ CLI and Shortcuts

`muxbay`, `agentmux`, `purplemux`, and `pmux` all map to `./bin/purplemux.js` for backward compatibility.

```bash
muxbay tab create -w WS -t claude-code -n "refactor auth"
muxbay tab create -w WS -t codex-cli -n "fix tests"
muxbay tab create -w WS -t agy-cli -n "gemini task"
muxbay tab create -w WS -t agent-sessions
muxbay service install --port 8022
```

> Also check `muxbay.json` / `.muxbay.json` (`worktree.copyFiles` and `worktree.postCreate`) to copy `.env.local` and run setup hooks automatically in new git worktrees, plus **Queue turns** while an agent is busy, **Voice dictation 🎙️**, and **Right-click tab → Handoff to…** across agents.

| Shortcut / Gesture | Action |
|---|---|
| `⌘⇧G` / `Ctrl+Shift+G` | Switch or launch **Gemini (`agy`)** in the active tab |
| `⌘C` / `Ctrl+Shift+C` | Copy terminal selection (with non-HTTPS HTTP fallback preserving focus) |
| `Ctrl+Shift+V` | Paste into terminal via HTTP-safe dialog / clipboard read |
| `Right-Click` (terminal) | Terminal context menu (*Copy*, *Paste*, *Select All*, *Copy output…*, *Clear*) |
| `Shift+Right-Click` (terminal) | Native browser context menu |
| `Right-Click` (tab) / `Drag → Sidebar` | **Rename**, **Handoff to…**, **Move to workspace**, **Copy terminal output…**, **Close** |

## 🌐 Remote Access

Use **Tailscale Serve** for instant WireGuard-encrypted HTTPS with automatic certificates (required by browsers for Web Push and native async clipboard):

```bash
tailscale serve --bg 8022
```

Access your workspace from any phone or laptop at `https://<machine>.<tailnet>.ts.net`. Stop serving anytime with:

```bash
tailscale serve --bg off 8022
```

### Shared GPTWork Codex sessions

`muxbay` can attach directly to a Codex runtime spawned by GPTWork without launching a second process. Enable tmux transport in GPTWork (`GPTWORK_CODEX_TUI_TRANSPORT=tmux`): both tools share `tmux -L purple` via `pt-gptwork-*` manifests and a serialized filesystem write lease. Closing a shared tab never kills GPTWork's tmux session. See [docs/SHARED-CODEX.md](docs/SHARED-CODEX.md).

## 🏗️ Architecture

```mermaid
flowchart TB
    Client["Browser / Mobile PWA / Electron<br/>(xterm.js · Timeline · Status · Multi-device Sync)"]
    Server["Node.js Server :8022<br/>(dist/server.js + Next.js standalone)"]
    Pty["node-pty<br/>Binary WS + Backpressure"]
    Watch["JSONL Watcher<br/>Live Transcripts &amp; /stats v4"]
    Status["StatusManager<br/>Hooks + Process Tree + Prompt Queue"]
    Git["Git &amp; Worktrees<br/>Diff · Sync · CLI Profiles"]
    Tmux["tmux -L purple<br/>pt-ws-* · Orphan Detection · rename-session"]
    Agents["Agent CLIs<br/>Claude · Codex · Gemini (agy) · Pi / omp · Custom"]

    Client <-->|"WS /api/terminal · /timeline · /status · /sync"| Server
    Server --> Pty
    Server --> Watch
    Server --> Status
    Server --> Git
    Pty --> Tmux
    Tmux --> Agents
    Watch -.->|"reads logs"| Agents
    Status -.->|"HTTP /api/status/hook"| Agents
```

- **Terminal I/O &amp; Persistence** — `xterm.js` streams over binary WebSockets (`MSG_STDIN`, `MSG_STDOUT`, `MSG_RESIZE`, `MSG_HEARTBEAT`, `MSG_WEB_STDIN`) with flow backpressure (`1MB` pause / `256KB` resume) into `tmux -L purple`.
- **Deterministic Work State** — Hooks (`SessionStart`, `UserPromptSubmit`, `Notification`, `Stop`, `PreCompact`) drive `deriveStateFromEvent` monotonically, preventing stale polls from overwriting newer turns.
- **Data Compatibility** — All persistent state remains in **`~/.purplemux/`** (`0600` atomic `tmp → rename` writes) so existing setups upgrade cleanly with zero data migration.

> [!NOTE]
> **`/stats` API-Value Estimates**: Usage cards in `/stats` display **Est. API Value** — token counts evaluated at public API rates for comparison across Claude, Codex, and Gemini. If you use a flat-rate subscription, this estimates equivalent API consumption rather than your monthly bill.

<details>
<summary>🗂️ Inside <code>~/.purplemux/</code> (complete runtime state summary)</summary>

| Path | Description |
|---|---|
| `config.json` | scrypt-hashed password, HMAC secret, UI/terminal/editor preferences, `dangerouslySkipPermissions` |
| `workspaces.json` | Workspace index, active workspace, sidebar state |
| `workspaces/{wsId}/layout.json` | Recursive pane/tab tree (`worktree`, `profileId`, `agentState`, `cliState`) |
| `cli-profiles.json` | Custom CLI profiles managed in **Settings → CLI Profiles** |
| `worktrees/{repo}-{hash}/{slug}-{id}/` | Managed isolated Git worktrees per tab |
| `stats/` | Deduplicated `/stats` cache (`cache.json` v4), uptime cache, AI daily reports |
| `quick-prompts.json` / `sidebar-items.json` | Custom quick prompts and sidebar customizations |
| `hooks.json`, `status-hook.sh`, `statusline.sh`, `agy-hook.sh` | Generated agent hook configurations and scripts |
| `vapid-keys.json` / `push-subscriptions.json` | Auto-generated Web Push VAPID keys and subscriptions |
| `cli-token`, `port`, `pmux.lock`, `logs/`, `uploads/` | Internal CLI token, port file, instance lock, pino-roll logs, image uploads |

</details>

## 📚 Documentation

| Topic | Guides |
|---|---|
| **User Guide (11 Languages)** | [docs/README.md](docs/README.md) · [Online User Guide](https://dataweave-labs.github.io/muxbay/docs/) — Copy/paste, drag-and-drop, Terminal/Chat modes, worktrees, CLI profiles &amp; all 12 Settings tabs |
| **Release Notes** | [CHANGELOG.md](CHANGELOG.md) — Everything added &amp; improved since the `purplemux` fork |
| **Core Architecture** | [Data Directory (`~/.purplemux/`)](docs/DATA-DIR.md) · [tmux Backend &amp; Orphans](docs/TMUX.md) · [Work-State &amp; Hooks](docs/STATUS.md) |
| **Operations &amp; Integrations** | [Deployment Guide (systemd &amp; LaunchAgent)](docs/DEPLOYMENT.md) · [Shared GPTWork Codex Sessions](docs/SHARED-CODEX.md) |
| **Community &amp; Governance** | [Contributing](CONTRIBUTING.md) · [Security Policy](SECURITY.md) · [Code of Conduct](CODE_OF_CONDUCT.md) |

## 🛠️ Development

| Command | Purpose |
|---|---|
| `pnpm dev` | Start Next.js + WebSocket dev server on `:8022` |
| `pnpm tsc --noEmit` | Run full TypeScript compiler check |
| `pnpm lint` | Run ESLint across the codebase |
| `pnpm test` | Run the Vitest unit test suite |
| `pnpm build` | Build production bundle (`next build` → `post-build.js` → `tsup`) |

<details>
<summary>🪵 Debug logging with <code>LOG_LEVEL</code> and <code>LOG_LEVELS</code></summary>

```bash
# Global log level (trace | debug | info | warn | error | fatal)
LOG_LEVEL=debug pnpm dev

# Per-module filtering
LOG_LEVELS=hooks=debug pnpm dev
LOG_LEVELS=hooks=debug,status=warn,tmux=trace pnpm dev
```

</details>

## 🔒 Security

- 🔑 **Strong local auth** — Passwords are hashed with `scrypt` inside `~/.purplemux/config.json` (`0600`). Delete `config.json` and restart to reset onboarding.
- 🛡️ **Token-authenticated internal hooks** — Local hook &amp; CLI APIs validate the 32-byte `x-pmux-token` via `timingSafeEqual`.
- 🔐 **HTTPS for remote access** — Always front external access with **Tailscale Serve** or **Nginx / Caddy** forwarding WebSocket `Upgrade` &amp; `Connection` headers.

> [!CAUTION]
> Never expose port `8022` over unencrypted HTTP to the public internet, and never commit `~/.purplemux/config.json`, `cli-token`, or `vapid-keys.json`.

## ❤️ Support the Project

`muxbay` is free, open-source, and maintained in my spare time — evenings spent wrangling `tmux` sockets, agent hooks, Git worktrees, and terminal quotas so multiple AI sessions stay smooth across desktop and mobile. If it saves you time and makes your multi-agent workflow more enjoyable, you can support the work:

- ☕ Buy me a coffee: https://buymeacoffee.com/byackee
- 🌐 All my projects &amp; links: https://byackee.github.io/
- 💎 Crypto (EVM — ETH, Base, Polygon, Arbitrum, BNB): `0x7f57f6ad25c501deb2fcaca863264f593efe31d8`

Sharing how you use it, opening issues, or leaving feedback helps just as much — every report makes `muxbay` better for the next person. Thank you for using it, and for every gesture of support 🙏

## 📜 License

`muxbay` is a fork of [`purplemux`](https://github.com/9018/purplemux) (originally created by [`subicura`](https://github.com/subicura/purplemux)) and is distributed under the **[MIT License](LICENSE)**.

| ✅ Permitted | ⚠️ Condition |
|---|---|
| Commercial &amp; personal use, modification, distribution, and private hosting | Preserve the MIT copyright &amp; license notices in [LICENSE](LICENSE) (`subicura` &amp; `byackee`) |

All post-fork `muxbay` capabilities — Gemini (`agy`) integration, isolated Git worktrees, initial prompt delivery, configurable CLI profiles, cross-workspace tab drag-and-drop, orphan tmux detection, and remote clipboard/context menus — are clean-room MIT implementations.

---

<div align="center">

Built for multi-agent terminal workflows · Originated from [`9018/purplemux`](https://github.com/9018/purplemux) &amp; [`subicura/purplemux`](https://github.com/subicura/purplemux)

⭐ Star [`DataWeave-Labs/muxbay`](https://github.com/DataWeave-Labs/muxbay) if managing multiple agents in one workspace saves you time!

</div>
