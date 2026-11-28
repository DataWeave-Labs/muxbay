---
title: CLI-Referenz
description: Alle Unterbefehle, Panel-Typen und Flags der Binaries muxbay, purplemux und pmux.
eyebrow: Referenz
permalink: /de/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`muxbay`** wird mit drei gleichwertigen Binary-Namen ausgeliefert — `muxbay`, `purplemux` und `pmux` (alle laufen über `bin/purplemux.js`) — und dient sowohl zum Starten des Servers als auch zur Steuerung von Tabs und Browsern über die lokale HTTP-API.

## Zwei Rollen, ein Binary

| Aufruf | Funktion |
|---|---|
| `muxbay` / `muxbay start` | Server auf `:8022` starten |
| `muxbay <subcommand>` | Mit der CLI-HTTP-API eines laufenden Servers sprechen |
| `purplemux ...` / `pmux ...` | Abwärtskompatible Aliase für `muxbay ...` |

## Server starten

```bash
muxbay              # Standard auf 127.0.0.1:8022
muxbay start        # expliziter Start
PORT=9000 muxbay    # benutzerdefinierter Port
HOST=all muxbay     # an alle Interfaces binden (0.0.0.0)
```

Alle Umgebungsvariablen findest du unter [Ports & Umgebungsvariablen](/muxbay/de/docs/ports-env-vars/).

## Unterbefehle

Unterbefehle lesen automatisch `~/.purplemux/port` und `~/.purplemux/cli-token`:

| Befehl | Zweck |
|---|---|
| `muxbay workspaces` | Workspaces auflisten |
| `muxbay tab list [-w WS]` | Tabs auflisten (optional auf einen Workspace beschränkt) |
| `muxbay tab create -w WS [-n NAME] [-t TYPE]` | Neuen Tab erstellen |
| `muxbay tab send -w WS TAB_ID CONTENT...` | Eingabe an einen Tab senden |
| `muxbay tab status -w WS TAB_ID` | Status eines Tabs abfragen |
| `muxbay tab result -w WS TAB_ID` | Aktuellen Inhalt des Tab-Panels erfassen |
| `muxbay tab close -w WS TAB_ID` | Tab schließen |
| `muxbay tab browser ...` | `web-browser`-Tab steuern (nur macOS Electron) |
| `muxbay api-guide` | Vollständige `/api/cli/*`-HTTP-API-Referenz ausgeben |
| `muxbay help` | Hilfe zur Nutzung anzeigen |

### `tab create`-Panel-Typen (`-t` / `--type`)

| Wert | Panel |
|---|---|
| `terminal` | Einfache Shell (Standard, wenn `-t` weggelassen wird) |
| `claude-code` | Claude-Code-Session |
| `codex-cli` | OpenAI-Codex-CLI-Session |
| `agy-cli` | Gemini-(`agy`)-CLI-Session |
| `agent-sessions` | Einheitliche Auswahl kürzlicher Sessions |
| `web-browser` | Eingebetteter Browser (nur macOS Electron) |
| `diff` | Git-Diff- & Sync-Panel |

### `tab browser`-Unterbefehle

Verfügbar, wenn ein Tab in der macOS-Electron-App den Typ `web-browser` hat:

| Unterbefehl | Rückgabe |
|---|---|
| `muxbay tab browser url -w WS TAB_ID` | Aktuelle URL + Seitentitel |
| `muxbay tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG-Screenshot (`--full` erfasst die ganze Seite) |
| `muxbay tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Letzte Konsolen-Einträge |
| `muxbay tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Letzte Netzwerk-Requests / Bodys |
| `muxbay tab browser eval -w WS TAB_ID EXPR` | JS-Ausdruck auf der Seite auswerten |

## Beispiele

```bash
muxbay workspaces
muxbay tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
muxbay tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
muxbay tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
muxbay tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Authentifizierung (`x-pmux-token`)

Jeder CLI-Request sendet `x-pmux-token: $(cat ~/.purplemux/cli-token)`, das per `timingSafeEqual` geprüft wird. Überschreibe dies mit `PMUX_PORT` und `PMUX_TOKEN`, wenn du aus einem Skript ohne Zugriff auf `~` aufrufst.

{% call callout('warning') %}
Das CLI-Token gewährt volle Kontrolle über deinen laufenden Server. Committe oder teile es niemals. Zum Rotieren lösche `~/.purplemux/cli-token` und starte neu.
{% endcall %}

## Wie es weitergeht

- **[Ports & Umgebungsvariablen](/muxbay/de/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL` und `HOST`.
- **[tmux & verwaiste Sessions](/muxbay/de/docs/orphan-tmux-sessions/)** — `tmux -L purple` direkt inspizieren.
- **[Architektur](/muxbay/de/docs/architecture/)** — wie CLI-Aufrufe `tmux` und `node-pty` erreichen.
