---
title: tmux & verwaiste Sessions
description: Wie agentmux jede Session auf tmux -L purple isoliert, nicht zugewiesene verwaiste Sessions erkennt und dich diese sicher anhängen oder bereinigen lässt.
eyebrow: Workspaces & Terminal
permalink: /de/docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

Jeder Terminal- und Agenten-Tab in **agentmux** läuft in einem isolierten tmux-Server, sodass Sessions Browser-Reloads, Netzwerkabbrüche und Gerätewechsel überleben. Manchmal — nach einem Absturz, einem manuellen tmux-Befehl oder einer Workspace-Änderung — läuft eine tmux-Session auf dem System weiter, ohne dass ein Tab auf sie zeigt. **agentmux** macht diese **verwaisten Sessions** sichtbar und lässt dich sie sicher wiederherstellen oder bereinigen.

## Der isolierte `purple`-Socket

agentmux rührt weder deine persönliche `~/.tmux.conf` noch den Standard-tmux-Server an:

- **Dedizierter Socket**: `tmux -L purple`
- **Eigene Konfiguration**: `src/config/tmux.conf` (Prefix-Taste deaktiviert, Statusleiste ausgeblendet, Maus aktiviert)
- **Tab-Sessions**: benannt nach `pt-{wsId}-{paneId}-{tabId}` und gespeichert in `~/.purplemux/workspaces/{wsId}/layout.json`
- **Geteilte GPTWork-Codex-Sessions**: benannt nach `pt-gptwork-*` und über GPTWork-Manifeste erkannt (gehören extern zu GPTWork; das Schließen eines geteilten Tabs beendet niemals die GPTWork-Session)

## Was ist eine verwaiste tmux-Session?

Eine **verwaiste Session (Orphan)** ist eine laufende Session auf dem `purple`-tmux-Socket (`listDetailedSessions()`), die **keinem** aktiven Tab in irgendeinem Workspace-Layout zugeordnet ist und keine externe GPTWork-Session darstellt.

Häufige Ursachen:

- Ein Server-Absturz oder erzwungener Neustart, bevor eine Tab-Bereinigung abgeschlossen war.
- Manuelles Erstellen einer Session per `tmux -L purple new-session`.
- Entfernen oder Bearbeiten einer `layout.json`-Datei, während noch Shells liefen.

## Verwaiste Sessions in der UI erkennen & verwalten

Wechsle in der Seitenleiste auf den Tab **SESSIONS** (klicke oben in der Seitenleiste auf **Sessions** oder drücke <kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd>):

- Sobald verwaiste Sessions existieren, zeigt der Tab **SESSIONS** ein **gelbes Badge** mit der genauen Anzahl.
- Im Sessions-Panel listet der Bereich **Verwaiste tmux** jede nicht zugewiesene Session mit Session-Namen, Arbeitsverzeichnis und Prozess-Infos.

Dort stehen dir drei Aktionen zur Verfügung:

| Aktion | Was sie tut |
|---|---|
| **Anhängen** | Bindet die verwaiste tmux-Session in einen neuen Tab in deinem aktiven (oder gewählten) Workspace ein und springt direkt dorthin — nichts geht verloren |
| **Beenden** | Beendet diese einzelne verwaiste tmux-Session sofort |
| **Alle bereinigen** | Öffnet einen Bestätigungsdialog und beendet alle nicht zugewiesenen verwaisten Sessions gesammelt |

{% call callout('tip', 'Verlorene Arbeit zuerst retten') %}
Prüfe vor einem Klick auf **Alle bereinigen** das Arbeitsverzeichnis und den Titel der aufgelisteten verwaisten Sessions. Läuft darin noch ein langer Build oder ein Agenten-Prozess, klicke auf **Anhängen**, um ihn direkt zurück in einen Workspace-Tab zu holen.
{% endcall %}

## `409 Conflict`-Schutzsperre

Das Backend (`/api/system/tmux-sessions`) gleicht vor dem Beenden jede Session mit allen Workspace-Layouts ab. Ist eine Session tatsächlich an einen aktiven Tab gebunden, liefert `DELETE` **`409 Conflict`** zurück und verweigert das Beenden — so wird ein versehentlicher Verlust aktiver Arbeit verhindert.

## HTTP-API & CLI-Inspektion

Du kannst den `purple`-Socket auch direkt aus deiner Shell inspizieren:

```bash
# Alle Sessions auf dem isolierten agentmux-Socket auflisten
tmux -L purple list-sessions
```

Oder über die Server-API:

- `GET /api/system/tmux-sessions` — liefert `attachedCount` und das `orphans`-Inventar.
- `POST /api/system/tmux-sessions` — hängt eine angegebene verwaiste Session in einen Workspace-Tab ein.
- `DELETE /api/system/tmux-sessions` — beendet eine verwaiste Session oder bereinigt alle nicht zugewiesenen verwaisten Sessions (geschützt durch die `409`-Sperre für aktive Tabs).

## Wie es weitergeht

- **[Layouts speichern & wiederherstellen](/agentmux/de/docs/save-restore/)** — wie aktive Tabs das Schließen des Browsers und Server-Neustarts überleben.
- **[Workspaces & Gruppen](/agentmux/de/docs/workspaces-groups/)** — laufende Tabs per `tmux rename-session` zwischen Workspaces verschieben.
- **[Architektur](/agentmux/de/docs/architecture/)** — wie `node-pty`, WebSockets und `tmux -L purple` zusammenspielen.
