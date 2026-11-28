---
title: Git-Workflow-Panel
description: Nebeneinander- oder Inline-Diff-Viewer, Commit-History, Fetch/Pull/Push-Sync, Ein-Klick-Wiederherstellung mit „Agent fragen“ und isolierte Git-Worktrees.
eyebrow: Workspaces & Terminal
permalink: /de/docs/git-workflow/index.html
---
{% from "docs/callouts.njk" import callout %}

Das Git-Panel ist ein vollwertiger Tab-Typ direkt neben deinen Terminal- und Agenten-Sessions. Prüfe Änderungen im Arbeitsverzeichnis, durchstöbere die Commit-History, synchronisiere mit Remotes und übergib Sync-Fehler mit einem Klick direkt an deinen bevorzugten KI-Agenten.

## Das Panel öffnen

Füge einen neuen Tab hinzu und wähle **Diff**, oder schalte ihn auf dem aktiven Tab um:

| Aktion | macOS | Linux / Windows |
|---|---|---|
| Git-Diff-Panel umschalten | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

Das Panel bindet sich automatisch an das Arbeitsverzeichnis des aktuellen Tabs (auch wenn der Tab in einem isolierten Git-Worktree läuft).

## Der Diff-Viewer

- **Nebeneinander oder Inline** — wechsle in der Panel-Kopfzeile zwischen geteilter und einheitlicher Diff-Ansicht.
- **Syntax-Highlighting** — automatische Spracherkennung für Quellcodedateien.
- **Inline-Hunk-Erweiterung** — klicke auf Kontextzeilen rund um einen Hunk, um umliegenden Code einzublenden.
- **Dateiliste** — springe schnell zwischen geänderten Dateien.

Änderungen aktualisieren sich automatisch alle 10 Sekunden, solange das Panel sichtbar ist, sowie sofort nach externen Speicherungen.

## Commit-History

Wechsle auf den Tab **History**, um paginierte Commits auf dem aktuellen Branch zu durchsuchen (Hash, Betreff, Autor, Zeitstempel) und klicke auf einen beliebigen Commit, um seinen Diff zu prüfen.

## Sync-Steuerung

Die Kopfzeile zeigt den aktuellen Branch, den Upstream-Tracking-Branch und Ahead/Behind-Zähler mit drei Aktionen:

- **Fetch** — läuft automatisch alle 3 Minuten im Hintergrund sowie auf Abruf.
- **Pull** — Fast-Forward-Pull, sofern sicher möglich.
- **Push** — pusht Commits zum konfigurierten Upstream.

{% call callout('warning', 'Wenn Sync verweigert wird') %}
Sync lehnt unsichere Aktionen bewusst ab — **Kein Upstream**, **Auth-Fehler**, **Divergierte Branches**, **Lokale uncommittete Änderungen** oder **Abgelehnter Non-Fast-Forward** — und erklärt warum.
{% endcall %}

## Ein-Klick-Hilfe: Agent fragen

Tritt ein Sync-Fehler auf, bietet der Fehler-Toast den Button **Agent fragen**. Ein Klick übergibt den genauen Fehlerkontext, die `git`-Ausgabe und den Branch-Status direkt an eine aktive Agenten-Session (konfigurierbar zwischen **Claude**, **Codex** und **Gemini (`agy`)** unter **Einstellungen → Agent → Git-Hilfsagent**).

## Isolierte Git-Worktrees

Du musst mehrere Aufgaben parallel im selben Repository ohne Dateikonflikte erledigen? Nutze **Session starten…**, um pro Tab einen eigenen **Git-Worktree** unter `~/.purplemux/worktrees/` anzulegen — samt Branch-Vorschlag und Dirty-Prüfung beim Schließen des Tabs. Siehe [Git-Worktrees & Startdialog](/agentmux/de/docs/worktrees-launch/).

## Wie es weitergeht

- **[Git-Worktrees & Startdialog](/agentmux/de/docs/worktrees-launch/)** — parallele isolierte Branches pro Tab.
- **[Tabs, Panels & Drag-and-Drop](/agentmux/de/docs/tabs-panes/)** — das Diff-Panel neben einem Agenten platzieren.
- **[Vollständige Einstellungsübersicht](/agentmux/de/docs/settings-reference/)** — deinen Git-Hilfsagent-Provider konfigurieren.
