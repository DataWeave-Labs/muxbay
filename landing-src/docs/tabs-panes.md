---
title: Tabs, panes & drag-drop
description: How tabs and split panes work inside a workspace, every panel template, tab context menus, and all drag-and-drop interactions.
eyebrow: Workspaces & Terminal
permalink: /docs/tabs-panes/index.html
---
{% from "docs/callouts.njk" import callout %}

A workspace is divided into **panes**, and each pane holds a stack of **tabs**. Splits give you parallel views; tabs let one pane host multiple shells, AI agents, diffs, and browser previews without stealing screen space.

## Tabs & panel templates

Every shell tab is attached to an isolated `tmux -L purple` session. The tab title updates from the foreground process (or keeps your custom name / branch name on worktree tabs).

| Action | macOS | Linux / Windows |
|---|---|---|
| New tab | <kbd>⌘T</kbd> | <kbd>Ctrl+T</kbd> |
| Close tab | <kbd>⌘W</kbd> | <kbd>Ctrl+W</kbd> |
| Previous tab | <kbd>⌘⇧[</kbd> | <kbd>Ctrl+Shift+[</kbd> |
| Next tab | <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+]</kbd> |
| Go to tab 1–9 | <kbd>⌃1</kbd> – <kbd>⌃9</kbd> | <kbd>Alt+1</kbd> – <kbd>Alt+9</kbd> |

Click **+** at the end of the tab bar (or press <kbd>⌘T</kbd> / <kbd>Ctrl+T</kbd>) to launch:

- **Terminal** — plain shell
- **Claude**, **Codex**, **Gemini (`agy`)**, **Pi / Oh My Pi (`omp`)** — AI agent sessions with live timeline + terminal views
- **CLI Profiles** — any custom preset saved in **Settings → CLI Profiles**
- **Launch Session…** — full launcher with an optional Initial Prompt and isolated Git worktree
- **Diff** — Git changes, commit history, and sync controls
- **Web browser** — embedded browser preview (macOS Electron app)

## Drag & drop interactions

**agentmux** supports drag-and-drop across four surfaces:

1. **Reorder tabs in a pane** — drag any tab horizontally along its tab bar.
2. **Move a live tab to another workspace** — drag any tab directly onto another workspace in the sidebar. agentmux calls `tmux rename-session` and migrates `StatusManager` state so the running shell or AI agent stays alive without interruption.
3. **Resize split panes** — drag the divider between any two panes.
4. **Organize workspaces & settings** — drag workspaces into groups in the sidebar, drag images/files onto the Chat/Timeline input bar to attach them, and drag grips in **Settings → Quick Prompts** or **Sidebar Items** to reorder.

## Tab right-click context menu

Right-clicking a tab gives quick access to:

| Action | Description |
|---|---|
| **Rename** | Inline-edit the tab label |
| **Copy terminal output…** | Opens the scrollable capture drawer for the tab's tmux pane |
| **Copy worktree path** | Copies the isolated `~/.purplemux/worktrees/...` path (worktree tabs only) |
| **Move to workspace** | Submenu to move the live tab into any other workspace without restarting |
| **Close** / **Close other tabs** | Closes the tab (checking for dirty files on worktree tabs) or closes sibling tabs |

## Splitting panes

Tabs share screen space. To see two things at once, split the pane.

| Action | macOS | Linux / Windows |
|---|---|---|
| Split right | <kbd>⌘D</kbd> | <kbd>Ctrl+D</kbd> |
| Split down | <kbd>⌘⇧D</kbd> | <kbd>Ctrl+Shift+D</kbd> |

A new split inherits the workspace's primary root directory and starts with an empty terminal tab. Each pane has its own tab bar, so a pane on the right can host the diff viewer while the pane on the left runs an AI agent.

## Move focus between panes

Use the directional shortcuts — they walk the split tree, so <kbd>⌘⌥→</kbd> from a deeply nested pane still lands on the visually adjacent one.

| Action | macOS | Linux / Windows |
|---|---|---|
| Focus left | <kbd>⌘⌥←</kbd> | <kbd>Ctrl+Alt+←</kbd> |
| Focus right | <kbd>⌘⌥→</kbd> | <kbd>Ctrl+Alt+→</kbd> |
| Focus up | <kbd>⌘⌥↑</kbd> | <kbd>Ctrl+Alt+↑</kbd> |
| Focus down | <kbd>⌘⌥↓</kbd> | <kbd>Ctrl+Alt+↓</kbd> |

## Resize and equalize

Drag the divider between panes for fine control, or use the keyboard.

| Action | macOS | Linux / Windows |
|---|---|---|
| Resize left | <kbd>⌘⌃⇧←</kbd> | <kbd>Ctrl+Alt+Shift+←</kbd> |
| Resize right | <kbd>⌘⌃⇧→</kbd> | <kbd>Ctrl+Alt+Shift+→</kbd> |
| Resize up | <kbd>⌘⌃⇧↑</kbd> | <kbd>Ctrl+Alt+Shift+↑</kbd> |
| Resize down | <kbd>⌘⌃⇧↓</kbd> | <kbd>Ctrl+Alt+Shift+↓</kbd> |
| Equalize splits | <kbd>⌘⌥=</kbd> | <kbd>Ctrl+Alt+=</kbd> |

## Clear the screen

| Action | macOS | Linux / Windows |
|---|---|---|
| Clear screen | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> |

Only the visible scrollback buffer is wiped; the underlying shell keeps running.

## What's next

- **[Copy, paste & context menus](/agentmux/docs/clipboard-context-menus/)** — terminal selection, HTTP clipboard fallback, OSC 52, and Paste & Send.
- **[Git worktrees & launch dialog](/agentmux/docs/worktrees-launch/)** — run parallel agents in isolated branches.
- **[Tmux & orphan sessions](/agentmux/docs/orphan-tmux-sessions/)** — attach or clean up unattached sessions.
