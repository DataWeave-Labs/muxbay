---
title: Unterstützte Agenten & CLI-Profile
description: Claude Code, Codex, Gemini (agy), Pi, Oh My Pi (omp) und eigene CLI-Profile nebeneinander mit Live-Timeline, Quotas und wiederverwendbaren Presets nutzen.
eyebrow: KI-Agenten & Modi
permalink: /de/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** ist ein Multi-Agenten-Engineering-Cockpit. Du kannst **Claude Code**, **OpenAI Codex**, **Google Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)** und deine eigenen CLI-Tools nebeneinander im selben Workspace ausführen — und wiederverwendbare **CLI-Profile** für den Ein-Klick-Start speichern.

## Matrix unterstützter Agenten

| Agent | Live-Timeline | 5h- / 7d-Quotas | Session-Wiederaufnahme | Git-Worktrees | Initial-Prompt | Skip-Permissions-Flag |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline (`statusline.sh`) | ✅ 1-Klick & Auto-Resume | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ Eingebaut | ✅ Liste & geteiltes GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ Transkript-JSONL | ✅ `antigravity-quota-gauge` | ✅ Liste & <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` & TUI-Hook | ✅ | ✅ | — |
| **Eigene Profile** | Terminal (oder Basis-UI) | Über `baseProvider` | Über Befehl | ✅ Optionaler Standard | ✅ `defaultPrompt` | Eigener Befehl / Flags |

## Provider-Highlights

### Claude Code
- Liest JSONL-Transkripte aus `~/.claude/projects/` und steuert den Echtzeit-Status (`busy`, `needs-input`, `ready-for-review`) über Hooks (`~/.purplemux/hooks.json`).
- Verfolgt 5h/7d-Quotas über `~/.purplemux/statusline.sh`.
- Unterstützt 1-Klick-Wiederaufnahme, automatisches Fortsetzen beim Server-Neustart und `--dangerously-skip-permissions`, wenn **Berechtigungsprüfungen überspringen** aktiviert ist.

### OpenAI Codex
- Liest `~/.codex/sessions/` und verfolgt die eingebauten Rate-Limits.
- Unterstützt `--yolo`, wenn **Berechtigungsprüfungen überspringen** aktiviert ist.
- Kann sich direkt an geteilte **GPTWork**-Codex-tmux-Sessions (`GPTWORK_CODEX_TUI_TRANSPORT=tmux`) über `pt-gptwork-*`-Manifeste anhängen, ohne einen doppelten Prozess zu starten — und das Schließen eines geteilten Tabs beendet niemals die GPTWork-Session.

### Gemini (`agy`)
- Native `agy-cli`-Panels mit Live-JSONL-Transkript-Timeline, Workspace-Sessionliste (`/api/agy/sessions`) und Status-Hooks (`agy-hook.sh`).
- Zeigt 5h/7d-Quota-Balken in der Seitenleiste durch Lesen von `~/.cache/antigravity-quota-gauge/latest.json`.
- Enthalten in `/stats`-Analysen, **Git-Hilfsagent**, **Tagesberichten**, **Berechtigungsprüfungen überspringen** (`--dangerously-skip-permissions`) und schnellem Moduswechsel (<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>).

### Pi & Oh My Pi (`omp`)
- Dedizierte Panels für `~/.pi/` und `~/.omp/` mit Timeline-Streaming, Start via `--resume` / `--session` sowie Live-Tracking von `/resume`-Wechseln in der TUI über den `session_before_switch`-Hook.

## Konfigurierbare CLI-Profile

Statt jedes Mal beim Öffnen eines Tabs dieselben CLI-Flags, Modell-Overrides oder Prompts einzutippen, definiere wiederverwendbare **CLI-Profile** unter **Einstellungen (<kbd>⌘,</kbd>) → CLI-Profile**.

Profile werden dauerhaft in `~/.purplemux/cli-profiles.json` gespeichert.

### Profilfelder

| Feld | Beschreibung |
|---|---|
| **Profilname** | Anzeigename im **+**-Menü, im mobilen Neuer-Tab-Dialog und im Dialog „Session starten“ (bis zu 60 Zeichen) |
| **Basis-Provider** | `claude`, `codex`, `agy` (Gemini), `pi`, `omp` oder `custom` |
| **Zusätzliche Flags** *(für eingebaute Provider)* | Werden an den Startbefehl des Providers angehängt (z. B. `--model opus`, `--sandbox workspace-write`) |
| **Vollständiger Befehl** *(für `custom`)* | Kompletter Shell-Befehl zur Ausführung im neuen Terminal-Tab (einzeilig, erforderlich für `custom`) |
| **Standard-Prompt** *(optional)* | Wird beim Start über „Session starten“ als Initial-Prompt vorbefüllt (oder beim Start automatisch eingereiht) |
| **Git-Worktree standardmäßig verwenden** | Aktiviert automatisch die isolierte Worktree-Erstellung, wenn dieses Profil in „Session starten“ gewählt wird |
| **Aktiviert-Schalter** | Blendet das Profil in Startmenüs ein oder aus, ohne es zu löschen |

### Beispiel-Presets

- **Claude Opus Reviewer**: Basis `claude` · Zusätzliche Flags `--model opus` · Standard-Worktree `Ein` · Standard-Prompt `"Review the current branch diff for regressions and missing tests."`
- **Gemini Fast Fix**: Basis `agy` · Zusätzliche Flags *(beliebige eigene CLI-Flags)* · Standard-Worktree `Ein`
- **Custom Aider / Script**: Basis `custom` · Befehl `aider --watch-files` · Läuft in einem dedizierten Terminal-Tab

{% call callout('tip', '1-Klick oder Session starten') %}
Aktivierte CLI-Profile erscheinen direkt im **+**-Tab-Menü für den 1-Klick-Start sowie im Ziel-Dropdown von **Session starten…**, wo du Prompt, Branch oder Worktree vor dem Start anpassen kannst.
{% endcall %}

## Wie es weitergeht

- **[Terminal- & Chat-Modus (Timeline)](/agentmux/de/docs/live-session-view/)** — zwischen Timeline, Terminal, Nebeneinander-Ansicht und Diff wechseln.
- **[Git-Worktrees & Startdialog](/agentmux/de/docs/worktrees-launch/)** — jeden Agenten oder jedes Profil in einem isolierten Branch-Worktree starten.
- **[Vollständige Einstellungsübersicht](/agentmux/de/docs/settings-reference/)** — Berechtigungsprüfungen und Standard-Agenten-Provider konfigurieren.
