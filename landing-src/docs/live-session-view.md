---
title: Terminal & chat mode (timeline)
description: Switch freely between Chat/Timeline mode, raw Terminal mode, side-by-side split view, and Git Diff on any AI agent session.
eyebrow: AI Agents & Modes
permalink: /docs/live-session-view/index.html
---
{% from "docs/callouts.njk" import callout %}

Every AI agent tab in **agentmux** (**Claude Code**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**) is backed by a real shell inside `tmux -L purple`. Depending on how you like to work, you can drive the exact same live session in **Chat / Timeline mode**, **Raw Terminal mode**, or **Side-by-side**.

## Three ways to view the same session

1. **Chat / Timeline mode** — parses the agent's JSONL transcript in real time and lays out user prompts, Markdown replies, tool calls, sub-agents, tasks, and inline permission prompts as structured cards.
2. **Terminal mode (`xterm.js`)** — raw interactive terminal view connected directly to the tmux PTY. Ideal for slash commands, TUI pickers (`/resume`), or running shell commands next to your agent.
3. **Side-by-side split** — when **Settings → Agent → Show Terminal with Agent** is enabled (default), the structured Chat/Timeline and raw Terminal sit side-by-side in the same tab so you get both without switching.

Switching views never restarts or interrupts the agent — the tmux session stays alive underneath.

## View-mode shortcuts

| View mode | macOS | Linux / Windows |
|---|---|---|
| **Terminal** | <kbd>⌘⇧T</kbd> | <kbd>Ctrl+Shift+T</kbd> |
| **Claude** timeline | <kbd>⌘⇧C</kbd> | <kbd>Ctrl+Shift+C</kbd> |
| **Codex** timeline | <kbd>⌘⇧X</kbd> | <kbd>Ctrl+Shift+X</kbd> |
| **Gemini (`agy`)** timeline | <kbd>⌘⇧G</kbd> | <kbd>Ctrl+Shift+G</kbd> |
| **Git Diff** panel | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

## What the Chat / Timeline shows

Each row corresponds to an entry in the active agent's JSONL transcript:

| Type | What it shows |
|---|---|
| **User message** | Your prompt as a chat bubble |
| **Assistant message** | Markdown-rendered reply with one-click **Copy** buttons on messages and code blocks |
| **Tool call / Tool group** | Tool name, arguments, and output (with consecutive calls collapsed cleanly) |
| **Task / plan** | Multi-step plans with checkbox progress |
| **Sub-agent** | Sub-agent invocations grouped with their own progress |
| **Permission prompt** | Inline approval prompt matching the CLI's choices |
| **Compacting** | Subtle indicator when context compaction runs |

While an agent is `busy`, the bottom status bar shows an elapsed-time spinner, the current action (e.g., `Reading src/lib/auth.ts`), and a live text snippet.

## Session-follows-tab & Pi/omp TUI tracking

- Switching tabs immediately displays that tab's bound conversation in the timeline.
- In **Pi** and **`omp`**, running `/resume` inside the TUI without CLI arguments is tracked live via the `session_before_switch` hook so the timeline automatically follows the newly selected session.

## Scrolling, anchors & keyboard control

- Auto-scrolls when you're at the bottom; freezes in place when you scroll up to read history, with a floating **Scroll to bottom** button.
- Press <kbd>⌘I</kbd> / <kbd>Ctrl+I</kbd> from anywhere to focus the Chat input bar.
- Press <kbd>Esc</kbd> while an agent is busy to send an interrupt.

## What's next

- **[Supported agents & CLI profiles](/agentmux/docs/agents-cli-profiles/)** — full feature matrix for Claude, Codex, Gemini (`agy`), Pi, and `omp`.
- **[Copy, paste & context menus](/agentmux/docs/clipboard-context-menus/)** — terminal right-click menus, HTTP clipboard fallback, and chat copy buttons.
- **[Permission prompts](/agentmux/docs/permission-prompts/)** — approve or deny tool calls from desktop or mobile Web Push.
