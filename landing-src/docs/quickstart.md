---
layout: layouts/doc.njk
title: Quickstart
description: Get muxbay running in under a minute with Node.js and tmux.
eyebrow: Getting Started
permalink: /docs/quickstart/index.html
---
{% from "docs/callouts.njk" import callout %}

muxbay is a web-native multiplexer that manages every Claude Code session on one dashboard, backed by `tmux` for persistence and built for use from both your desk and your phone.

## Before you start

You need two things on the machine that will host purplemux.

- **Node.js 20 or newer** — check with `node -v`.
- **tmux** — check with `tmux -V`. Any version 3.0+ is fine.

{% call callout('note', 'macOS / Linux only') %}
Windows is not officially supported. muxbay relies on `node-pty` and tmux, which don't run natively on Windows. WSL2 usually works but is outside our test matrix.
{% endcall %}

## Run it

One command. No global install required.

```bash
git clone https://github.com/byackee/muxbay.git
```

You'll see muxbay start on port `8022`. Open a browser:

```
http://localhost:8022
```

First launch walks you through creating a password and your first workspace.

{% call callout('tip') %}
Prefer a persistent install? `pnpm add -g muxbay && muxbay` works the same way. Upgrades are one `pnpm up -g muxbay` away.
{% endcall %}

## Open a Claude session

From the dashboard:

1. Click **New tab** in any workspace.
2. Pick the **Claude** template (or just run `claude` in a plain terminal).
3. muxbay detects the running Claude CLI and starts surfacing status, the live timeline, and permission prompts.

Your session now persists even if you close the browser — tmux keeps the process alive on the server.

## Reach it from your phone

By default muxbay only listens on `localhost`. For safe external access, use Tailscale Serve (WireGuard + automatic HTTPS, no port forwarding):

```bash
tailscale serve --bg 8022
```

Open `https://<machine>.<tailnet>.ts.net` on your phone, tap **Share → Add to Home Screen**, and muxbay becomes a PWA that receives Web Push notifications in the background.

See [Tailscale access](/muxbay/docs/tailscale/) for the full setup, or jump to [PWA setup](/muxbay/docs/pwa-setup/) for iOS and Android specifics.

## What's next

- **[Installation](/muxbay/docs/installation/)** — platform details, native macOS app, autostart.
- **[Browser support](/muxbay/docs/browser-support/)** — desktop and mobile compatibility matrix.
- **[First session](/muxbay/docs/first-session/)** — a guided tour of the dashboard.
- **[Keyboard shortcuts](/muxbay/docs/keyboard-shortcuts/)** — every binding in one table.
