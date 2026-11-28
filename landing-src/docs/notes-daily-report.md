---
title: Notes (AI daily report)
description: End-of-day Markdown summaries of your Claude, Codex, and Gemini sessions, generated locally by your chosen AI provider.
eyebrow: AI Agents & Modes
permalink: /docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

At the end of the day, **agentmux** can read your session transcripts across **Claude Code**, **Codex**, and **Gemini (`agy`)** and write a one-line brief plus a per-project Markdown summary inside **Notes** (<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>).

## What you get per day

- **One-line brief** — concise summary visible in the Notes list.
- **Detailed view** — expandable Markdown report grouped by project with H3 topic sections and bullet highlights, plus session count and Est. API Value header.

## Generating reports & choosing the AI provider

Reports are generated on demand from the Notes view (**Generate**, **Regenerate**, or **Generate all** to backfill missing days sequentially).

You can choose which AI CLI writes the summaries in **Settings (<kbd>⌘,</kbd>) → Agent → Daily Report Agent**:

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', 'Locale follows the app') %}
Reports are generated in whatever language **agentmux** is set to (across all 11 supported locales). Switch language in **Settings → General** and click **Regenerate** to rewrite a day in that language.
{% endcall %}

## Storage & shortcuts

| Surface | Path |
|---|---|
| Sidebar | **Notes** entry |
| Shortcut | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| Storage | `~/.purplemux/stats/daily-reports/<date>.json` |

All transcripts and generated reports stay local under `~/.purplemux/`.

## What's next

- **[Usage, quotas & /stats](/agentmux/docs/usage-rate-limits/)** — multi-provider token charts and Est. API Value KPIs.
- **[Complete settings guide](/agentmux/docs/settings-reference/)** — change the Daily Report Agent provider.
- **[Keyboard shortcuts](/agentmux/docs/keyboard-shortcuts/)** — including <kbd>⌘⇧E</kbd> for Notes.
