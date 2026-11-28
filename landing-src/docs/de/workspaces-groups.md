---
title: Workspaces & Gruppen
description: Zusammengehörige Tabs in Workspaces organisieren, Workspaces in der Seitenleiste gruppieren und laufende Tabs ohne Unterbrechung zwischen Workspaces verschieben.
eyebrow: Workspaces & Terminal
permalink: /de/docs/workspaces-groups/index.html
---
{% from "docs/callouts.njk" import callout %}

Ein Workspace ist ein Ordner für zusammengehörige Tabs — Terminal, Diff-Panel und KI-Agenten-Sessions eines Projekts liegen beisammen. Sobald du mehrere hast, sorgen Seitenleisten-Gruppen für Ordnung, und du kannst laufende Tabs jederzeit zwischen Workspaces verschieben.

## Was ein Workspace enthält

Jeder Workspace hat:

- **Primäres Verzeichnis** — hier starten die Shells neuer Standard-Tabs (`directories[0]`). Das Öffnen isolierter Git-Worktree-Tabs überschreibt dieses Stammverzeichnis niemals.
- **Tabs und Panels** — Terminals, Sessions für Claude / Codex / Gemini (`agy`) / Pi / `omp`, eigene CLI-Profile, Diff-Panels und Web-Browser-Panels.
- **Layout** — Split-Verhältnisse, Fokus und der aktive Tab in jedem Panel.

Der gesamte Layout-Zustand wird unter `~/.purplemux/workspaces.json` und `~/.purplemux/workspaces/{wsId}/layout.json` gespeichert. Das Schließen des Browsers löst keinen Workspace auf; tmux hält die Shells offen und das Layout bleibt erhalten.

## Workspace erstellen

Beim ersten Start erhältst du einen Standard-Workspace. Um einen weiteren hinzuzufügen:

1. Klicke oben in der Seitenleiste auf **+ Neuer Workspace** oder drücke <kbd>⌘N</kbd> / <kbd>Ctrl+N</kbd>.
2. Gib ihm einen Namen und wähle ein Standardverzeichnis — typischerweise das Repo-Root des Projekts.
3. Drücke Enter. Der leere Workspace öffnet sich.

{% call callout('tip', 'Das richtige Startverzeichnis wählen') %}
Das primäre Verzeichnis ist das Start-Arbeitsverzeichnis (cwd) jeder neuen Shell in diesem Workspace (sowie das Repository, das geprüft wird, wenn du im Dialog „Session starten“ einen isolierten Git-Worktree aktivierst).
{% endcall %}

## Laufende Tabs zwischen Workspaces verschieben

Du möchtest Tabs neu ordnen, ohne einen laufenden Agenten oder Build neu zu starten? Es gibt zwei Wege, einen aktiven Tab in einen anderen Workspace zu verschieben:

- **Drag & Drop** — ziehe einen beliebigen Tab aus seiner Tab-Leiste und lasse ihn auf dem Ziel-Workspace in der Seitenleiste fallen.
- **Kontextmenü** — Rechtsklick auf den Tab → **In Workspace verschieben** → Ziel-Workspace wählen.

Unter der Haube ruft agentmux `POST /api/layout/pane/[paneId]/tabs/[tabId]/move-workspace` auf, benennt die zugrundeliegende tmux-Session um (`tmux rename-session`) und migriert den `StatusManager`-Zustand, bevor beide Layouts aktualisiert werden — der Prozess läuft nahtlos weiter.

## Umbenennen und Löschen

Klicke in der Seitenleiste mit der rechten Maustaste auf einen Workspace (oder nutze das Drei-Punkte-Menü) für **Umbenennen** und **Löschen**. Umbenennen ist für den aktuell aktiven Workspace auch auf <kbd>⌘⇧R</kbd> / <kbd>Ctrl+Shift+R</kbd> gebunden.

Das Löschen eines Workspaces schließt seine tmux-Sessions und entfernt ihn aus `workspaces.json`. Es gibt kein Rückgängigmachen.

## Workspaces wechseln

Klicke auf einen beliebigen Workspace in der Seitenleiste oder nutze die Zahlenreihe:

| Aktion | macOS | Linux / Windows |
|---|---|---|
| Zu Workspace 1–9 wechseln | <kbd>⌘1</kbd> – <kbd>⌘9</kbd> | <kbd>Ctrl+1</kbd> – <kbd>Ctrl+9</kbd> |
| Seitenleiste ein-/ausblenden | <kbd>⌘B</kbd> | <kbd>Ctrl+B</kbd> |
| Seitenleisten-Modus wechseln (Workspace ↔ Sessions) | <kbd>⌘⇧B</kbd> | <kbd>Ctrl+Shift+B</kbd> |

Die Reihenfolge in der Seitenleiste entspricht der Zuordnung zu den Zifferntasten. Ziehe einen Workspace nach oben oder unten, um seinen Slot zu ändern.

## Workspaces gruppieren

Sobald du eine Handvoll Workspaces hast, lege sie per Drag-and-Drop in der Seitenleiste in Gruppen ab:

- **Gruppe erstellen** — ziehe einen Workspace auf einen anderen; die Seitenleiste bietet an, sie zu gruppieren.
- **Umbenennen** — Rechtsklick auf die Gruppenüberschrift.
- **Neu anordnen** — ziehe Gruppen nach oben/unten oder ziehe Workspaces hinein und heraus.
- **Einklappen** — klicke auf den Pfeil in der Gruppenüberschrift.

Gruppen dienen rein der visuellen Organisation. <kbd>⌘1</kbd> – <kbd>⌘9</kbd> durchläuft weiterhin die flache Reihenfolge von oben nach unten.

## Wie es weitergeht

- **[Tabs, Panels & Drag-and-Drop](/agentmux/de/docs/tabs-panes/)** — Tabs teilen, neu anordnen und ziehen.
- **[tmux & verwaiste Sessions](/agentmux/de/docs/orphan-tmux-sessions/)** — nicht zugewiesene Sessions über den Seitenleisten-Tab **SESSIONS** wiederherstellen.
- **[Layouts speichern & wiederherstellen](/agentmux/de/docs/save-restore/)** — wie Workspaces Browser-Schließen und Server-Neustarts überstehen.
