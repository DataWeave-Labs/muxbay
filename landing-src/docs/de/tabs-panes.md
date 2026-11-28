---
title: Tabs, Panels & Drag-and-Drop
description: Wie Tabs und geteilte Panels in einem Workspace funktionieren, alle Panel-Vorlagen, Tab-Kontextmenüs und sämtliche Drag-and-Drop-Interaktionen.
eyebrow: Workspaces & Terminal
permalink: /de/docs/tabs-panes/index.html
---
{% from "docs/callouts.njk" import callout %}

Ein Workspace ist in **Panels** unterteilt, und jedes Panel hält einen Stapel aus **Tabs**. Splits ermöglichen parallele Ansichten; Tabs lassen ein einzelnes Panel mehrere Shells, KI-Agenten, Diffs und Browser-Vorschauen beherbergen, ohne Platz auf dem Bildschirm zu verschwenden.

## Tabs & Panel-Vorlagen

Jeder Shell-Tab ist an eine isolierte `tmux -L purple`-Session gebunden. Der Tab-Titel aktualisiert sich anhand des Vordergrund-Prozesses (oder behält deinen eigenen Namen bzw. den Branch-Namen bei Worktree-Tabs).

| Aktion | macOS | Linux / Windows |
|---|---|---|
| Neuer Tab | <kbd>⌘T</kbd> | <kbd>Ctrl+T</kbd> |
| Tab schließen | <kbd>⌘W</kbd> | <kbd>Ctrl+W</kbd> |
| Vorheriger Tab | <kbd>⌘⇧[</kbd> | <kbd>Ctrl+Shift+[</kbd> |
| Nächster Tab | <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+]</kbd> |
| Zu Tab 1–9 wechseln | <kbd>⌃1</kbd> – <kbd>⌃9</kbd> | <kbd>Alt+1</kbd> – <kbd>Alt+9</kbd> |

Klicke auf **+** am Ende der Tab-Leiste (oder drücke <kbd>⌘T</kbd> / <kbd>Ctrl+T</kbd>), um Folgendes zu starten:

- **Terminal** — einfache Shell
- **Claude**, **Codex**, **Gemini (`agy`)**, **Pi / Oh My Pi (`omp`)** — KI-Agenten-Sessions mit Live-Timeline und Terminal-Ansicht
- **CLI-Profile** — jedes benutzerdefinierte Preset aus **Einstellungen → CLI-Profile**
- **Session starten…** — vollständiger Launcher mit optionalem Initial-Prompt und isoliertem Git-Worktree
- **Diff** — Git-Änderungen, Commit-History und Sync-Steuerung
- **Web-Browser** — eingebettete Browser-Vorschau (macOS-Electron-App)

## Drag-and-Drop-Interaktionen

**agentmux** unterstützt Drag-and-Drop auf vier Ebenen:

1. **Tabs innerhalb eines Panels neu anordnen** — ziehe einen beliebigen Tab horizontal entlang seiner Tab-Leiste.
2. **Laufenden Tab in einen anderen Workspace verschieben** — ziehe einen beliebigen Tab direkt auf einen anderen Workspace in der Seitenleiste. agentmux ruft `tmux rename-session` auf und migriert den `StatusManager`-Zustand, sodass die laufende Shell oder der KI-Agent ohne Unterbrechung aktiv bleibt.
3. **Geteilte Panels in der Größe ändern** — ziehe den Trenner zwischen zwei Panels.
4. **Workspaces & Einstellungen organisieren** — ziehe Workspaces in der Seitenleiste in Gruppen, ziehe Bilder/Dateien zum Anhängen auf die Chat-/Timeline-Eingabeleiste und ziehe Griffpunkte in **Einstellungen → Quick-Prompts** oder **Seitenleisten-Einträge**, um sie neu zu ordnen.

## Tab-Rechtsklick-Kontextmenü

Ein Rechtsklick auf einen Tab bietet schnellen Zugriff auf:

| Aktion | Beschreibung |
|---|---|
| **Umbenennen** | Tab-Bezeichnung inline bearbeiten |
| **Terminal-Ausgabe kopieren…** | Öffnet das scrollbare Capture-Drawer für das tmux-Panel des Tabs |
| **Worktree-Pfad kopieren** | Kopiert den isolierten Pfad `~/.purplemux/worktrees/...` (nur Worktree-Tabs) |
| **In Workspace verschieben** | Untermenü, um den laufenden Tab ohne Neustart in einen anderen Workspace zu verschieben |
| **Schließen** / **Andere Tabs schließen** | Schließt den Tab (mit Dirty-Prüfung bei Worktree-Tabs) oder schließt Geschwister-Tabs |

## Panels teilen

Tabs teilen sich Bildschirmplatz. Um zwei Dinge gleichzeitig zu sehen, teile das Panel.

| Aktion | macOS | Linux / Windows |
|---|---|---|
| Rechts teilen | <kbd>⌘D</kbd> | <kbd>Ctrl+D</kbd> |
| Unten teilen | <kbd>⌘⇧D</kbd> | <kbd>Ctrl+Shift+D</kbd> |

Ein neuer Split übernimmt das primäre Stammverzeichnis des Workspaces und startet mit einem leeren Terminal-Tab. Jedes Panel hat seine eigene Tab-Leiste, sodass rechts der Diff-Viewer liegen kann, während links ein KI-Agent läuft.

## Fokus zwischen Panels bewegen

Nutze die Richtungs-Kürzel — sie laufen den Split-Baum entlang, sodass <kbd>⌘⌥→</kbd> auch aus einem tief verschachtelten Panel im visuell benachbarten Panel landet.

| Aktion | macOS | Linux / Windows |
|---|---|---|
| Fokus links | <kbd>⌘⌥←</kbd> | <kbd>Ctrl+Alt+←</kbd> |
| Fokus rechts | <kbd>⌘⌥→</kbd> | <kbd>Ctrl+Alt+→</kbd> |
| Fokus oben | <kbd>⌘⌥↑</kbd> | <kbd>Ctrl+Alt+↑</kbd> |
| Fokus unten | <kbd>⌘⌥↓</kbd> | <kbd>Ctrl+Alt+↓</kbd> |

## Größe ändern und angleichen

Ziehe den Trenner zwischen Panels für Feinsteuerung oder nutze die Tastatur.

| Aktion | macOS | Linux / Windows |
|---|---|---|
| Links vergrößern/verkleinern | <kbd>⌘⌃⇧←</kbd> | <kbd>Ctrl+Alt+Shift+←</kbd> |
| Rechts vergrößern/verkleinern | <kbd>⌘⌃⇧→</kbd> | <kbd>Ctrl+Alt+Shift+→</kbd> |
| Oben vergrößern/verkleinern | <kbd>⌘⌃⇧↑</kbd> | <kbd>Ctrl+Alt+Shift+↑</kbd> |
| Unten vergrößern/verkleinern | <kbd>⌘⌃⇧↓</kbd> | <kbd>Ctrl+Alt+Shift+↓</kbd> |
| Splits angleichen | <kbd>⌘⌥=</kbd> | <kbd>Ctrl+Alt+=</kbd> |

## Bildschirm leeren

| Aktion | macOS | Linux / Windows |
|---|---|---|
| Bildschirm leeren | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> |

Es wird nur der sichtbare Scrollback-Puffer gelöscht; die zugrundeliegende Shell läuft weiter.

## Wie es weitergeht

- **[Kopieren, Einfügen & Kontextmenüs](/agentmux/de/docs/clipboard-context-menus/)** — Terminal-Auswahl, HTTP-Zwischenablage-Fallback, OSC 52 und Einfügen & Senden.
- **[Git-Worktrees & Startdialog](/agentmux/de/docs/worktrees-launch/)** — parallele Agenten in isolierten Branches ausführen.
- **[tmux & verwaiste Sessions](/agentmux/de/docs/orphan-tmux-sessions/)** — nicht zugewiesene Sessions anhängen oder bereinigen.
