---
title: Complete settings guide
description: Reference for every tab and option inside Settings (⌘, / Ctrl+,) — General, Appearance, Terminal, Agent, CLI Profiles, Notifications, Editor, Auth, Tailscale, Quick Prompts, Sidebar Items, and System.
eyebrow: Customization
permalink: /docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

Open **Settings** anytime with <kbd>⌘,</kbd> (macOS) or <kbd>Ctrl+,</kbd> (Linux/Windows), or from the gear button in the sidebar. Settings are organized into **12 tabs** and persisted locally to `~/.purplemux/config.json` (plus dedicated JSON files for profiles, prompts, and sidebar links).

## 1. General

- **Language** — switch the UI and AI Daily Reports across **11 languages**: English, 한국어, 日本語, 中文（简体）, 中文（繁體）, Español, Français, Deutsch, Português (BR), Русский, Türkçe.
- **Theme** — **Light**, **Dark**, or **System** (syncs with macOS native theme in the Electron app).
- **Font Size** — **Normal**, **Large**, or **X-Large**.
- **Line Spacing** — **Tight**, **Normal**, **Relaxed**, or **Custom** (numeric line-height input).
- **Keyboard Shortcuts** — button to jump directly to the interactive shortcut cheat-sheet and keybinding editor.
- **Version footer** — displays the running `agentmux` version and commit hash.

## 2. Appearance

- **Custom CSS** — live CSS editor injected over the app UI with **Apply** and **Reset** actions.
- **Available CSS Variables** — expandable reference grouped into **Surface**, **Text**, **Interactive**, **Border**, **Palette**, and **Semantic** tokens (`--background`, `--sidebar`, `--primary`, `--ui-purple`, `--positive`, `--claude-active`, etc.).

See [Custom CSS](/agentmux/docs/custom-css/) for recipes.

## 3. Terminal

- **Terminal Color Theme** — independent **Dark** and **Light** theme grids for `xterm.js` (e.g., Catppuccin, Dracula, Tokyo Night, GitHub Light), switching automatically when the app theme changes.
- **Mobile Touch Key Bar** — choose when the on-screen helper bar (`Esc`, `Tab`, `Ctrl`, arrows, `Paste`) appears above mobile keyboards: **Auto** (touch devices only), **Always**, or **Never**.

## 4. Agent

Controls defaults for AI agent tabs launched from the dashboard:

- **Skip Permission Checks** — passes `--dangerously-skip-permissions` to **Claude** & **Gemini (`agy`)**, and `--yolo` to **Codex**. Only enable on trusted repositories.
- **Show Terminal with Agent** — when **On**, agent tabs open with the live Chat/Timeline view and the underlying raw terminal split **side by side**; when **Off**, the Chat/Timeline fills the pane (you can still toggle views anytime).
- **Git Help Agent** — choose which provider (**Claude**, **Codex**, or **Gemini**) receives context when you click **Ask Agent** on a failed Git Sync operation.
- **Daily Report Agent** — choose which provider (**Claude**, **Codex**, or **Gemini**) generates summaries in **Notes**.

## 5. CLI Profiles

Create, edit, duplicate, toggle, or delete reusable presets stored in `~/.purplemux/cli-profiles.json`:

- Choose a **Base Provider** (`claude`, `codex`, `agy`, `pi`, `omp`, or `custom`), add extra flags or a full custom command, set an optional **Default Prompt**, and enable **Use Git worktree by default**.
- Enabled profiles appear in both the 1-click **+** menu and the **Launch Session** dialog.

See [Supported agents & CLI profiles](/agentmux/docs/agents-cli-profiles/).

## 6. Notifications

- **Enable Web Push Notifications** — subscribes the current browser/PWA (requires HTTPS or `localhost`). Shows a clear warning if browser permission is denied or Push API is unavailable.
- **Subscribed Devices** — lists registered endpoints labeled by platform (`Apple`, `Chrome / Android`, `Firefox`, `Windows`), flags **This device**, and lets you remove stale subscriptions.
- **Completion Toasts** — toggle in-app toast popups when an agent finishes a turn, set **Toast Duration** (`1–60` seconds), and pick independent **Desktop** and **Mobile** screen positions.

## 7. Editor

Configure the **Open in Editor** action shown in workspaces and diff views:

- **Presets**: **Off**, **VS Code**, **Cursor**, **code-server**, or **Custom**.
- **code-server**: enter your HTTP/HTTPS URL (appends `?folder=...`).
- **Custom template**: enter any URI or URL template using `{folder}` or `{folderEncoded}` (e.g., `myeditor://open?path={folderEncoded}`), with a live preview below the field.

## 8. Auth

- **Change Password** — set or update the dashboard login password (hashed with `scrypt` in `~/.purplemux/config.json`). Includes a dice button to generate an 8-character random hex password.
- Applying a new password requires restarting the server/app. To reset a forgotten password, delete `~/.purplemux/config.json` and restart to re-run onboarding.

## 9. Tailscale

- Inspect Tailscale installation/connection status and manage remote HTTPS access via Tailscale Serve (`tailscale serve --bg 8022`). See [Tailscale access](/agentmux/docs/tailscale/).

## 10. Quick Prompts

- Manage the one-click prompt chips shown above the Chat/Timeline input bar (`~/.purplemux/quick-prompts.json`): drag grips to reorder, toggle built-in prompts (**Commit**, **Simplify**), add/edit/delete custom multi-line prompts, or reset to defaults.

## 11. Sidebar Items

- Customize the shortcut icons at the bottom of the sidebar (`~/.purplemux/sidebar-items.json`): drag to reorder, toggle built-in links, or add custom URLs with a searchable `lucide-react` icon picker.

## 12. System

- **Network Access** — bind interface policy: **Localhost only** (`127.0.0.1`), **Tailscale**, or **All interfaces** (`0.0.0.0`). Locked when overridden by the `HOST` environment variable; changing away from localhost prompts for restart.
- **Start Server at Login** *(macOS Electron app only)* — installs/manages the `com.purplemux.server` LaunchAgent.
- **Show System Resources** *(Electron app only)* — toggles live CPU/RAM indicators in the interface.
- **Attached Images** — **Clean now** deletes all temporary uploaded images under `~/.purplemux/uploads/` immediately (files older than 24h are also cleaned on startup).
- **Reset tmux Server** — destructive reset (`Reset`) that restarts the isolated `purple` tmux state via `/reset`.

## What's next

- **[Sidebar & agent options](/agentmux/docs/sidebar-options/)** — deep dive into quick prompts, sidebar links, and agent toggles.
- **[Data directory](/agentmux/docs/data-directory/)** — exact JSON files behind every settings tab.
- **[Security & auth](/agentmux/docs/security-auth/)** — password hashing, `x-pmux-token`, and safe network binding.
