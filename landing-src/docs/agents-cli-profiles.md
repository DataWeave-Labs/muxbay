---
title: Supported agents & CLI profiles
description: Run Claude Code, Codex, Gemini (agy), Pi, Oh My Pi (omp), and custom CLI profiles side by side with live timelines, quotas, and reusable presets.
eyebrow: AI Agents & Modes
permalink: /docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** is a multi-agent engineering cockpit. You can run **Claude Code**, **OpenAI Codex**, **Google Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**, and your own custom CLI tools side by side in the same workspace — and save reusable **CLI Profiles** for 1-click launching.

## Supported agents matrix

| Agent | Live Timeline | 5h / 7d Quotas | Session Resume | Git Worktrees | Initial Prompt | Skip Permissions Flag |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline (`statusline.sh`) | ✅ 1-click & auto-resume | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ Built-in | ✅ List & shared GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ Transcript JSONL | ✅ `antigravity-quota-gauge` | ✅ List & <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` & TUI hook | ✅ | ✅ | — |
| **Custom Profiles** | Terminal (or base UI) | Via `baseProvider` | Via command | ✅ Optional default | ✅ `defaultPrompt` | Custom command / flags |

## Provider highlights

### Claude Code
- Reads JSONL transcripts from `~/.claude/projects/` and drives real-time state (`busy`, `needs-input`, `ready-for-review`) via hooks (`~/.purplemux/hooks.json`).
- Tracks 5h/7d quotas via `~/.purplemux/statusline.sh`.
- Supports 1-click resume, auto-resume on server restart, and `--dangerously-skip-permissions` when **Skip Permission Checks** is enabled.

### OpenAI Codex
- Reads `~/.codex/sessions/` and tracks built-in rate limits.
- Supports `--yolo` when **Skip Permission Checks** is enabled.
- Can attach directly to shared **GPTWork** Codex tmux sessions (`GPTWORK_CODEX_TUI_TRANSPORT=tmux`) via `pt-gptwork-*` manifests without spawning a duplicate process — and closing a shared tab never kills GPTWork's session.

### Gemini (`agy`)
- Native `agy-cli` panels with live JSONL transcript timeline, workspace session list (`/api/agy/sessions`), and status hooks (`agy-hook.sh`).
- Displays 5h/7d quota bars in the sidebar by reading `~/.cache/antigravity-quota-gauge/latest.json`.
- Included in `/stats` analytics, **Git Help Agent**, **Daily Reports**, **Skip Permission Checks** (`--dangerously-skip-permissions`), and quick mode switching (<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>).

### Pi & Oh My Pi (`omp`)
- Dedicated panels reading `~/.pi/` and `~/.omp/` with timeline streaming, `--resume` / `--session` launch, and live tracking of in-TUI `/resume` switches via the `session_before_switch` hook.

## Configurable CLI Profiles

Instead of typing the same CLI flags, model overrides, or prompts every time you open a tab, define reusable **CLI Profiles** in **Settings (<kbd>⌘,</kbd>) → CLI Profiles**.

Profiles are stored persistently in `~/.purplemux/cli-profiles.json`.

### Profile fields

| Field | Description |
|---|---|
| **Profile Name** | Display label shown in the **+** menu, mobile new-tab dialog, and Launch Session dialog (up to 60 characters) |
| **Base Provider** | `claude`, `codex`, `agy` (Gemini), `pi`, `omp`, or `custom` |
| **Extra Flags** *(for built-in providers)* | Appended to the provider's launch command (e.g., `--model opus`, `--sandbox workspace-write`) |
| **Full Command** *(for `custom`)* | Complete shell command to execute inside the new terminal tab (single line, required for `custom`) |
| **Default Prompt** *(optional)* | Pre-filled as the Initial Prompt when launched via Launch Session (or queued automatically on launch) |
| **Use Git worktree by default** | Automatically toggles isolated worktree creation on when this profile is selected in Launch Session |
| **Enabled switch** | Toggle visibility in launch menus without deleting the profile |

### Starter templates & examples

In **Settings → CLI Profiles**, click any **Starter template** pill (**Claude Plan**, **Gemini Fast (Worktree)**, **Codex Review**, **OpenCode**, **Aider (Worktree)**) to pre-fill the form and adjust flags or default prompts before saving.

## Global Multi-Agent Session Search

Inside the combined **Agent Sessions** view (`AgentSessionListView`), filter by provider (**Claude**, **Codex**, **Pi**, **Gemini**) and type in the search bar to filter across initial prompts, session IDs, and provider names in real time.

{% call callout('tip', '1-click or Launch Session') %}
Enabled CLI Profiles appear directly in the **+** tab menu for 1-click launch, and in the target dropdown inside **Launch Session…** where you can override the prompt, branch, or worktree before starting.
{% endcall %}

## What's next

- **[Terminal & chat mode (timeline)](/agentmux/docs/live-session-view/)** — switch between timeline, terminal, side-by-side, and diff views.
- **[Git worktrees & launch dialog](/agentmux/docs/worktrees-launch/)** — launch any agent or profile in an isolated branch worktree.
- **[Complete settings guide](/agentmux/docs/settings-reference/)** — configure Skip Permission Checks and default agent providers.
