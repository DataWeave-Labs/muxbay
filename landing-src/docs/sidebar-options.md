---
title: Sidebar & agent options
description: Reorder and hide sidebar shortcuts, manage quick prompts, and configure default flags and providers under Settings → Agent.
eyebrow: Customization
permalink: /docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

You can reshape both the bottom **Sidebar** shortcut bar and the **Quick Prompts** bar above the chat input using drag-and-drop, and configure global defaults for AI agents under **Settings (<kbd>⌘,</kbd>) → Agent**.

## Sidebar items

Open **Settings → Sidebar Items**. Each entry controls an icon button at the bottom of the sidebar:

- **Drag** the grip handle to reorder both built-in and custom shortcuts.
- **Toggle** the switch to hide a link without deleting it.
- **Add Item** — give it a **Name**, pick a searchable `lucide-react` **Icon**, and set any `http(s)://` **URL**.
- **Edit / Delete** custom items, or **Reset to Default** to restore built-ins.

## Quick prompts

Open **Settings → Quick Prompts** to customize the one-click chips above the Chat/Timeline input bar:

- Built-in chips (**Commit** `/commit-commands:commit`, **Simplify** `/simplify`) can be toggled on/off and reordered.
- Click **Add prompt** to save multi-line prompts or slash commands, drag grips to reorder, and edit or delete custom entries anytime.

## Agent options (**Settings → Agent**)

These settings govern new agent sessions and AI helpers launched from the dashboard:

### Skip Permission Checks

When enabled, agentmux automatically passes the provider's non-interactive flag to new sessions:

| Agent | Flag passed |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', 'Trusted repositories only') %}
Enabling **Skip Permission Checks** lets agents run tools and edit files without asking confirmation on each step. Only enable it when working on trusted repositories or inside isolated Git worktrees.
{% endcall %}

### Show Terminal with Agent

- **On (default)** — opens new agent tabs with the **Chat/Timeline** view and the **raw Terminal** split side-by-side.
- **Off** — opens new agent tabs with the Terminal collapsed so the Chat/Timeline fills the pane (you can still switch to Terminal mode anytime with <kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd>).

### Git Help Agent & Daily Report Agent

- **Git Help Agent** — choose **Claude**, **Codex**, or **Gemini (`agy`)** as the target when clicking **Ask Agent** on a failed Git Sync toast.
- **Daily Report Agent** — choose **Claude**, **Codex**, or **Gemini (`agy`)** to generate daily Markdown summaries in **Notes**.

## What's next

- **[Complete settings guide](/agentmux/docs/settings-reference/)** — reference for all 12 Settings tabs.
- **[Supported agents & CLI profiles](/agentmux/docs/agents-cli-profiles/)** — save per-task agent flags and default worktrees.
- **[Themes & fonts](/agentmux/docs/themes-fonts/)** — appearance, font sizes, and custom line spacing.
