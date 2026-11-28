---
title: Kopieren, Einfügen & Kontextmenüs
description: Wie Kopieren und Einfügen über HTTPS, reines HTTP (LAN/Tailscale), OSC 52, Terminal- und Tab-Kontextmenüs sowie Chat-Kopierbuttons funktionieren.
eyebrow: Workspaces & Terminal
permalink: /de/docs/clipboard-context-menus/index.html
---
{% from "docs/callouts.njk" import callout %}

Kopieren aus einem oder Einfügen in ein browserbasiertes Terminal scheitert über reines HTTP (etwa eine LAN-IP oder eine unverschlüsselte Tailscale-Adresse) oft an subtilen Browser-Einschränkungen. **agentmux** kapselt Zwischenablage-I/O, Terminal-Auswahl und Rechtsklick-Menüs so, dass Copy/Paste auf Desktop und Mobilgeräten zuverlässig funktioniert, ohne den Fokus des Terminals zu stehlen.

## Tastenkürzel

| Aktion | macOS | Linux / Windows | Hinweise |
|---|---|---|---|
| Terminal-Auswahl kopieren | <kbd>⌘C</kbd> | <kbd>Ctrl+Shift+C</kbd> | Kopiert aktive Auswahl; sendet `SIGINT` nur, wenn nichts ausgewählt ist |
| Ins Terminal einfügen | <kbd>⌘V</kbd> | <kbd>Ctrl+Shift+V</kbd> | Liest Zwischenablage unter HTTPS; öffnet bei Blockade unter HTTP den Einfügen-Dialog |
| Terminal-Puffer leeren | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> | Leert nur den sichtbaren Viewport; Shell läuft weiter |
| Im Einfügen-Dialog absenden | <kbd>⌘Enter</kbd> | <kbd>Ctrl+Enter</kbd> | Fügt Text ein, ohne in der Shell Enter zu drücken |

## HTTPS vs. reines HTTP (LAN / Tailscale)

Browser beschränken `navigator.clipboard.readText()` und asynchrones `writeText()` auf sichere Kontexte (`https://` oder `http://localhost`).

- **Kopieren (`src/lib/clipboard.ts`)**: Unter sicheren Origins nutzt agentmux `navigator.clipboard.writeText()`. Unter reinem HTTP (wie `http://192.168.x.x:8022`) fällt es **vor jedem `await`** synchron auf ein verstecktes `<textarea>` + `document.execCommand('copy')` zurück, sodass die flüchtige Benutzeraktivierung erhalten bleibt, und stellt direkt danach den Terminal-Fokus wieder her.
- **Einfügen**: Wenn `navigator.clipboard.readText()` nicht verfügbar ist oder verweigert wird, öffnet ein Klick auf **Einfügen** (oder <kbd>Ctrl+Shift+V</kbd>) automatisch den **Einfügen-Dialog**.

{% call callout('tip', 'Bestes Erlebnis über Tailscale') %}
Mit [Tailscale Serve](/agentmux/de/docs/tailscale/) erhältst du automatisches HTTPS (`https://<machine>.<tailnet>.ts.net`), wodurch natives asynchrones Lesen/Schreiben der Zwischenablage sowie Web-Push-Benachrichtigungen freigeschaltet werden.
{% endcall %}

## Der Einfügen-Dialog (Einfügen vs. Einfügen & Senden)

Wann immer direktes Lesen der Zwischenablage nicht erlaubt ist — oder wenn du in der Terminal-Toolbar auf Desktop oder Mobilgerät auf **Einfügen** klickst — öffnet **agentmux** den Einfügen-Dialog (`TerminalPasteDialog`):

- **Einfügen** (<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>) — sendet den Text sauber per Bracketed Paste (`pasteTerminalText`) an die Shell, ohne Enter abzuschicken. Sicher für mehrzeilige Befehle oder zur Prüfung vor dem Ausführen.
- **Einfügen & Senden** — fügt den Text ein und hängt ein Newline/Carriage-Return an, sodass Befehl oder Prompt sofort ausgeführt werden.

Auf Touch-Geräten erscheint in der Terminal-Toolbar ein kompakter **Einfügen**-Button, damit mobile Nutzer mehrzeilige Snippets zuverlässig einfügen können.

## OSC-52-Fallback

Remote-Tools innerhalb von tmux (wie `vim`, `neovim` oder `less` mit konfiguriertem OSC 52) geben beim Kopieren Escape-Sequenzen aus. agentmux erfasst die letzte OSC-52-Nutzlast pro Terminal-Panel:

- Eine Toast-Benachrichtigung lässt dich den Inhalt mit einem Klick kopieren, falls der Browser Schreibzugriffe im Hintergrund blockiert hat.
- Wenn im Terminal-Rechtsklickmenü aktuell keine xterm.js-Auswahl markiert ist, wird **Kopieren** zu **Letzte Auswahl kopieren** und kopiert die jüngste OSC-52-Nutzlast.

## Terminal-Rechtsklick-Kontextmenü

Ein Rechtsklick in ein beliebiges Terminal öffnet das benutzerdefinierte Terminal-Kontextmenü (ohne den tmux-Mausmodus auszulösen oder deine xterm.js-Auswahl zu löschen):

| Eintrag | Kürzel | Funktion |
|---|---|---|
| **Kopieren** / **Letzte Auswahl kopieren** | <kbd>⌘C</kbd> / <kbd>Ctrl+Shift+C</kbd> | Kopiert markierten Terminal-Text oder fällt auf den letzten OSC-52-Puffer zurück |
| **Einfügen** | <kbd>⌘V</kbd> / <kbd>Ctrl+Shift+V</kbd> | Fügt aus der Zwischenablage ein oder öffnet den Einfügen-Dialog |
| **Alles auswählen** | — | Markiert den gesamten xterm.js-Scrollback-Puffer |
| **Ausgabe kopieren…** | — | Öffnet das vollständig scrollbare Terminal-Capture-Drawer zum sauberen Inspizieren oder Kopieren großer Ausgaben |
| **Leeren** | <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | Leert den sichtbaren Viewport |

{% call callout('note', 'Natives Browser-Kontextmenü benötigt?') %}
Halte <kbd>Shift</kbd> gedrückt und klicke rechts (<kbd>Shift+Rechtsklick</kbd>) irgendwo im Terminal, um das benutzerdefinierte Menü zu umgehen und das native Kontextmenü deines Browsers zu öffnen (Untersuchen, Übersetzen, Rechtschreibprüfung usw.).
{% endcall %}

## Tab-Rechtsklick-Kontextmenü

Ein Rechtsklick auf einen beliebigen Tab in der Tab-Leiste eines Panels öffnet tab-spezifische Aktionen:

- **Umbenennen** — Inline-Umbenennung der Tab-Bezeichnung.
- **Terminal-Ausgabe kopieren…** — öffnet das scrollbare Ausgabe-Capture-Drawer (für Terminal- und Agenten-Tabs).
- **Worktree-Pfad kopieren** — kopiert den vollständigen Pfad eines isolierten Git-Worktree-Tabs unter `~/.purplemux/worktrees/`.
- **In Workspace verschieben** — Untermenü mit allen anderen Workspaces; verschiebt den laufenden Tab und benennt seine tmux-Session direkt um, ohne den laufenden Prozess zu beenden.
- **Schließen** / **Andere Tabs schließen** — schließt den Tab (mit Prüfung auf ungespeicherte Änderungen bei Worktree-Tabs) oder schließt Geschwister-Tabs im selben Panel.

## Chat- / Timeline-Kopierbuttons

Im **Chat- / Timeline-Modus** enthält jeder gerenderte Codeblock und jede Assistenten-Nachricht einen barrierefreien Ein-Klick-Button **Kopieren**, der denselben HTTPS/HTTP-Zwischenablage-Helfer verwendet, sodass das Kopieren von Snippets über LAN oder Tailscale stets zuverlässig klappt.

## Wie es weitergeht

- **[Tabs, Panels & Drag-and-Drop](/agentmux/de/docs/tabs-panes/)** — Tabs neu anordnen und laufende Tabs zwischen Workspaces ziehen.
- **[Git-Worktrees & Startdialog](/agentmux/de/docs/worktrees-launch/)** — Worktree-Pfade kopieren und mit einem Initial-Prompt starten.
- **[Tailscale-Zugriff](/agentmux/de/docs/tailscale/)** — automatisches HTTPS für nahtlosen nativen Zwischenablage-Zugriff aktivieren.
