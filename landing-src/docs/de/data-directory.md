---
title: Daten-Verzeichnis
description: Vollständige Struktur von ~/.purplemux/ — Einstellungen, Workspaces, CLI-Profile, isolierte Git-Worktrees, Agenten-Hooks, Uploads und Stats-v4-Cache.
eyebrow: Referenz
permalink: /de/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

Jeder persistente Zustand, den **agentmux** speichert — Einstellungen, Layouts, CLI-Profile, isolierte Git-Worktrees, Session-Verlauf und Caches — liegt unter **`~/.purplemux/`**. Der Verzeichnisname von `purplemux` bleibt erhalten, damit bestehende Setups ohne Migration sauber aktualisiert werden.

## Aufbau auf einen Blick

```text
~/.purplemux/
├── config.json              # App-Konfiguration (Auth, Theme, Sprache, Agenten-Optionen, Custom CSS)
├── workspaces.json          # Workspace-Liste + Seitenleisten-Zustand
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # Rekursiver Panel-/Tab-Baum (worktree, profileId, agentState)
│       ├── message-history.json  # Eingabe-Verlauf pro Workspace
│       └── claude-prompt.md      # Inhalt für --append-system-prompt-file
├── cli-profiles.json        # Benutzerdefinierte CLI-Profile (Einstellungen → CLI-Profile)
├── worktrees/               # Verwaltete isolierte Git-Worktrees pro Tab
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # Claude-Code-Hook- + Statusline-Konfiguration (generiert)
├── status-hook.sh           # Agenten-Status-Hook → POST /api/status/hook (generiert, 0755)
├── statusline.sh            # Claude-Statusline → POST /api/status/statusline (generiert, 0755)
├── agy-hook.sh              # Gemini-(agy)-Status-Hook-Skript (generiert, 0755)
├── rate-limits.json         # Letztes Statusline-JSON
├── session-history.json     # Protokoll abgeschlossener Agenten-Sessions (workspace-übergreifend)
├── quick-prompts.json       # Eigene Quick-Prompts + deaktivierte Built-ins
├── sidebar-items.json       # Eigene Seitenleisten-Einträge + deaktivierte Built-ins
├── vapid-keys.json          # Web-Push-VAPID-Schlüsselpaar (generiert)
├── push-subscriptions.json  # Web-Push-Endpoint-Abonnements
├── cli-token                # CLI-Auth-Token (generiert)
├── port                     # Aktueller Server-Port
├── pmux.lock                # Single-Instance-Lock {pid, port, startedAt}
├── logs/                    # pino-roll-Logdateien
├── uploads/                 # Über die Chat-Eingabeleiste angehängte Bilder & Dateien
└── stats/                   # Multi-Provider-/stats-v4-Cache & KI-Tagesberichte
```

Dateien mit sensiblen Daten (Konfiguration, Tokens, Layouts, VAPID-Schlüssel, Lock) werden atomar (`tmpFile → rename`) mit Modus `0600` geschrieben.

## Wichtige Dateien & Verzeichnisse

| Pfad | Inhalt | Gefahrlos löschbar? |
|---|---|---|
| `config.json` | mit `scrypt` gehashtes Passwort, HMAC-Secret, Theme, Sprache, Schriftgröße, Zeilenabstand, Keybinding-Overrides, Agenten-Flags/Provider, Editor-URL, Netzwerkzugriff, Custom CSS | Ja — startet Onboarding erneut |
| `workspaces.json` | Workspace-Index, Seitenleisten-Breite / eingeklappter Zustand, aktive Workspace-ID | Ja — löscht Workspaces und Tabs |
| `cli-profiles.json` | Eigene CLI-Profile (`id`, `name`, `baseProvider`, `command`, `defaultPrompt`, `defaultWorktree`, `enabled`) | Ja — entfernt eigene Profile |
| `worktrees/` | Verwaltete isolierte Git-Worktrees aus dem Dialog „Session starten“ | Nur über `git worktree remove` oder Worktree-Schließdialog |
| `hooks.json`, `status-hook.sh`, `statusline.sh`, `agy-hook.sh` | Generierte Agenten-Hook-Skripte und Claude-Einstellungen | Ja — wird beim nächsten Start neu erstellt |
| `rate-limits.json` | Letztes Claude-Statusline-JSON (`ts`, `model`, `five_hour`, `seven_day`, `context`, `cost`) | Ja — füllt sich beim Laufen von Claude wieder |
| `session-history.json` | Letzte 200 abgeschlossene Agenten-Sessions über alle Workspaces hinweg | Ja — löscht Verlauf |
| `quick-prompts.json`, `sidebar-items.json` | `{ custom: […], disabledBuiltinIds: […], order: […] }` Overlays | Ja — stellt Standardwerte wieder her |
| `vapid-keys.json` / `push-subscriptions.json` | Web-Push-VAPID-Schlüssel und Browser-Endpoints | Beide zusammen löschen, um Push zurückzusetzen |
| `cli-token` / `port` / `pmux.lock` | 32-Byte-CLI-Token (`x-pmux-token`), aktiver Port, Single-Instance-Lock | `cli-token`/`port` werden neu erzeugt; `pmux.lock` nur löschen, wenn kein Prozess mehr läuft |

{% call callout('warning', 'Fallstricke bei der Lock-Datei') %}
Wenn agentmux den Start mit „already running“ verweigert, obwohl kein Prozess mehr aktiv ist, entferne die veraltete Datei `~/.purplemux/pmux.lock` und starte erneut.
{% endcall %}

## `stats/` (`CACHE_VERSION = 4`)

Reiner lokaler Cache aus Claude- (`~/.claude/projects/`), Codex- (`~/.codex/sessions/`) und Gemini-(`agy`)-Transkripten:

- `stats/cache.json` — deduplizierte v4-Tagesaggregate in lokaler Zeitzone (`usageId`-Deduplizierung).
- `stats/uptime-cache.json` — Roll-up der aktiven Minuten.
- `stats/daily-reports/{YYYY-MM-DD}.json` — in **Notizen** erstellte KI-Tagesberichte.

Lösche `stats/` jederzeit, um eine vollständige Neuberechnung zu erzwingen.

## `uploads/` & `logs/`

- **`uploads/{wsId}/{tabId}/`** — angehängte Bilder/Dateien (`image/png`, `jpeg`, `gif`, `webp`, max. 10 MB, Modus `0600`). Dateien älter als 24 Stunden werden beim Start automatisch gelöscht oder jederzeit über **Einstellungen → System → Angehängte Bilder → Jetzt bereinigen**.
- **`logs/`** — tägliche `pino-roll`-Logs (Aufbewahrung von 7 Dateien). Konfiguration über `LOG_LEVEL` / `LOG_LEVELS` — siehe [Ports & Umgebungsvariablen](/agentmux/de/docs/ports-env-vars/).

## Backups & Reset

```bash
# Alles außer dem aktiven PID-Lock sichern
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## Wie es weitergeht

- **[Ports & Umgebungsvariablen](/agentmux/de/docs/ports-env-vars/)** — Umgebungsvariablen für Ports, Binding und Logs.
- **[Git-Worktrees & Startdialog](/agentmux/de/docs/worktrees-launch/)** — wie `worktrees/` sicher verwaltet wird.
- **[Vollständige Einstellungsübersicht](/agentmux/de/docs/settings-reference/)** — jede UI-Option hinter `config.json`.
