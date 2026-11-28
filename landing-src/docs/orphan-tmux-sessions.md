---
title: Tmux & orphan sessions
description: How agentmux isolates every session on tmux -L purple, detects unattached orphan sessions, and lets you attach or clean them safely.
eyebrow: Workspaces & Terminal
permalink: /docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

Every terminal and agent tab in **agentmux** runs inside an isolated tmux server so sessions stay alive across browser refreshes, network drops, and device switches. Sometimes — after a crash, manual tmux command, or workspace change — a tmux session keeps running on disk without any tab pointing to it. **agentmux** surfaces these **orphan sessions** and lets you recover or clean them up safely.

## The isolated `purple` socket

agentmux never touches your personal `~/.tmux.conf` or default tmux server:

- **Dedicated socket**: `tmux -L purple`
- **Custom config**: `src/config/tmux.conf` (prefix key disabled, status bar hidden, mouse enabled)
- **Tab sessions**: named `pt-{wsId}-{paneId}-{tabId}` and tracked in `~/.purplemux/workspaces/{wsId}/layout.json`
- **Shared GPTWork Codex sessions**: named `pt-gptwork-*` and discovered from GPTWork manifests (owned externally by GPTWork; closing a shared tab never kills GPTWork's session)

## What is an orphan tmux session?

An **orphan** is a live session running on the `purple` tmux socket (`listDetailedSessions()`) that is **not attached** to any active tab in any workspace layout and is not an external GPTWork session.

Common causes:

- A server crash or forced restart before a tab cleanup completed.
- Creating a session manually with `tmux -L purple new-session`.
- Removing or editing a `layout.json` file while shells were still running.

## Detecting & managing orphans in the UI

Switch the sidebar to the **SESSIONS** tab (click **Sessions** at the top of the sidebar, or press <kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd>):

- When orphan sessions exist, the **SESSIONS** tab shows an **amber badge** with the exact count.
- Inside the Sessions panel, the **Orphan tmux** section lists each unattached session with its session name, working directory, and process info.

From there, you have three actions:

| Action | What it does |
|---|---|
| **Attach** | Binds the orphan tmux session into a new tab in your active (or selected) workspace and navigates straight to it — nothing is lost |
| **Kill** | Terminates that single orphan tmux session immediately |
| **Clean all** | Opens a confirmation dialog and terminates all unattached orphan sessions in bulk |

{% call callout('tip', 'Recover lost work first') %}
Before clicking **Clean all**, check the working directory and title of listed orphans. If a long-running build or agent process is still alive inside one, click **Attach** to bring it right back into a workspace tab.
{% endcall %}

## `409 Conflict` safety guard

The backend (`/api/system/tmux-sessions`) cross-checks every session against all workspace layouts before killing it. If a session is actually attached to an active tab, `DELETE` returns **`409 Conflict`** and refuses to kill it — preventing accidental loss of active work.

## HTTP API & CLI inspection

You can also inspect the `purple` socket directly from your shell:

```bash
# List all sessions on the isolated agentmux socket
tmux -L purple list-sessions
```

Or via the server API:

- `GET /api/system/tmux-sessions` — returns `attachedCount` and the `orphans` inventory.
- `POST /api/system/tmux-sessions` — attaches a specified orphan session into a workspace tab.
- `DELETE /api/system/tmux-sessions` — kills one orphan or cleans all unattached orphans (protected by the `409` active-tab guard).

## What's next

- **[Save & restore layouts](/agentmux/docs/save-restore/)** — how active tabs survive browser closes and server restarts.
- **[Workspaces & groups](/agentmux/docs/workspaces-groups/)** — moving live tabs between workspaces via `tmux rename-session`.
- **[Architecture](/agentmux/docs/architecture/)** — how `node-pty`, WebSockets, and `tmux -L purple` fit together.
