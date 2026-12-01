# muxbay Documentation Hub

Welcome to the **`muxbay`** documentation index.

> **Quickest Start (npm)**: Run `npx muxbay@latest` (or install globally with `npm install -g muxbay`), then open `http://localhost:8022`. Requires Node.js 20+ and `tmux`.

## Full User Guide (11 Languages)

Interactive, searchable documentation covering every feature — workspaces, tabs & drag-and-drop, copy/paste & context menus, isolated Git worktrees & Initial Prompt launch, orphan tmux session cleanup, Terminal vs. Chat/Timeline modes, Claude / Codex / Gemini (`agy`) / Pi / `omp` & CLI Profiles, all 12 Settings tabs, quotas & `/stats`, and mobile PWA / Web Push:

- **English**: <https://dataweave-labs.github.io/muxbay/docs/> ([source](../landing-src/docs/index.njk))
- **Français**: <https://dataweave-labs.github.io/muxbay/fr/docs/>
- **All 11 locales**: `en`, `fr`, `ko`, `ja`, `zh-CN`, `zh-TW`, `de`, `es`, `pt-BR`, `ru`, `tr` (sources under [`landing-src/docs/`](../landing-src/docs/))

### Highlighted User Guides

- [Tabs, Panes & Drag-and-Drop](https://dataweave-labs.github.io/muxbay/docs/tabs-panes/)
- [Copy, Paste & Context Menus (HTTP/HTTPS, OSC 52, Shift+Right-Click)](https://dataweave-labs.github.io/muxbay/docs/clipboard-context-menus/)
- [Git Worktrees & Unified Launch Dialog](https://dataweave-labs.github.io/muxbay/docs/worktrees-launch/)
- [Tmux & Orphan Sessions](https://dataweave-labs.github.io/muxbay/docs/orphan-tmux-sessions/)
- [Supported Agents & CLI Profiles](https://dataweave-labs.github.io/muxbay/docs/agents-cli-profiles/)
- [Terminal & Chat Mode (Live Timeline)](https://dataweave-labs.github.io/muxbay/docs/live-session-view/)
- [Complete Settings Guide (12 Tabs)](https://dataweave-labs.github.io/muxbay/docs/settings-reference/)
- [Usage, Quotas & `/stats` v4](https://dataweave-labs.github.io/muxbay/docs/usage-rate-limits/)

---

## Architecture & Operations Reference (Repository `docs/`)

| Document | Scope |
|---|---|
| [DATA-DIR.md](DATA-DIR.md) | Complete `~/.purplemux/` layout, file permissions, `cli-profiles.json`, `worktrees/`, `stats/` v4, backup & reset |
| [TMUX.md](TMUX.md) | Isolated `tmux -L purple` server, session naming (`pt-*` / `pt-gptwork-*`), orphan detection & cleanup |
| [STATUS.md](STATUS.md) | Deterministic multi-agent `cliState` machine (`deriveStateFromEvent`), hooks, and process detection |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Production deployment on macOS (`LaunchAgent`), Linux (`systemd`), and Tailscale Serve / reverse proxies |
| [SHARED-CODEX.md](SHARED-CODEX.md) | Attaching directly to external GPTWork Codex sessions over shared `tmux -L purple` |
| [STYLE.md](STYLE.md) | UI styling, color tokens, and design conventions |
