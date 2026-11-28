---
title: Terminal- & Chat-Modus (Timeline)
description: Frei zwischen Chat-/Timeline-Modus, rohem Terminal-Modus, Nebeneinander-Ansicht und Git-Diff in jeder KI-Agenten-Session wechseln.
eyebrow: KI-Agenten & Modi
permalink: /de/docs/live-session-view/index.html
---
{% from "docs/callouts.njk" import callout %}

Jeder KI-Agenten-Tab in **agentmux** (**Claude Code**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**) basiert auf einer echten Shell in `tmux -L purple`. Je nach Arbeitsweise kannst du genau dieselbe laufende Session im **Chat-/Timeline-Modus**, im **rohen Terminal-Modus** oder **nebeneinander (Side-by-Side)** steuern.

## Drei Wege, dieselbe Session zu betrachten

1. **Chat- / Timeline-Modus** — parst das JSONL-Transkript des Agenten in Echtzeit und stellt Benutzer-Prompts, Markdown-Antworten, Tool-Calls, Sub-Agenten, Aufgaben und Inline-Berechtigungs-Prompts als strukturierte Karten dar.
2. **Terminal-Modus (`xterm.js`)** — rohes interaktives Terminal direkt am tmux-PTY. Ideal für Slash-Commands, TUI-Auswahllisten (`/resume`) oder Shell-Befehle direkt neben dem Agenten.
3. **Nebeneinander-Ansicht (Side-by-Side)** — wenn **Einstellungen → Agent → Terminal mit Agent anzeigen** aktiviert ist (Standard), sitzen strukturierter Chat/Timeline und rohes Terminal nebeneinander im selben Tab, sodass du beides ohne Umschalten hast.

Ein Ansichts-Wechsel startet den Agenten niemals neu und unterbricht ihn nicht — die tmux-Session läuft darunter einfach weiter.

## Kürzel für Ansichtsmodi

| Ansichtsmodus | macOS | Linux / Windows |
|---|---|---|
| **Terminal** | <kbd>⌘⇧T</kbd> | <kbd>Ctrl+Shift+T</kbd> |
| **Claude**-Timeline | <kbd>⌘⇧C</kbd> | <kbd>Ctrl+Shift+C</kbd> |
| **Codex**-Timeline | <kbd>⌘⇧X</kbd> | <kbd>Ctrl+Shift+X</kbd> |
| **Gemini (`agy`)**-Timeline | <kbd>⌘⇧G</kbd> | <kbd>Ctrl+Shift+G</kbd> |
| **Git-Diff**-Panel | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

## Was Chat / Timeline anzeigt

Jede Zeile entspricht einem Eintrag im JSONL-Transkript des aktiven Agenten:

| Typ | Was angezeigt wird |
|---|---|
| **Benutzer-Nachricht** | Dein Prompt als Chat-Sprechblase |
| **Assistenten-Nachricht** | Markdown-gerenderte Antwort mit Ein-Klick-**Kopieren**-Buttons für Nachrichten und Codeblöcke |
| **Tool-Call / Tool-Gruppe** | Tool-Name, Argumente und Ausgabe (aufeinanderfolgende Aufrufe sauber eingeklappt) |
| **Aufgabe / Plan** | Mehrstufige Pläne mit Checkbox-Fortschritt |
| **Sub-Agent** | Aufrufe von Sub-Agenten gruppiert mit eigenem Fortschritt |
| **Berechtigungs-Prompt** | Inline-Genehmigungsabfrage passend zu den CLI-Optionen |
| **Compacting** | Dezenter Hinweis, während die Kontext-Komprimierung läuft |

Solange ein Agent `busy` ist, zeigt die untere Statusleiste einen Laufzeit-Spinner, die aktuelle Aktion (z. B. `Reading src/lib/auth.ts`) und einen Live-Textausschnitt.

## Session-folgt-Tab & Pi/`omp`-TUI-Tracking

- Beim Tab-Wechsel zeigt die Timeline sofort die an diesen Tab gebundene Konversation.
- In **Pi** und **`omp`** wird ein im TUI ohne CLI-Argumente ausgeführtes `/resume` live über den `session_before_switch`-Hook verfolgt, sodass die Timeline automatisch der neu ausgewählten Session folgt.

## Scrollen, Anker & Tastatursteuerung

- Scrollt automatisch mit, solange du ganz unten bist; friert ein, wenn du zum Lesen älterer Einträge hochscrollst, samt schwebendem Button **Nach unten scrollen**.
- Drücke von überall <kbd>⌘I</kbd> / <kbd>Ctrl+I</kbd>, um die Chat-Eingabeleiste zu fokussieren.
- Drücke <kbd>Esc</kbd>, während ein Agent beschäftigt ist, um ein Interrupt zu senden.

## Wie es weitergeht

- **[Unterstützte Agenten & CLI-Profile](/agentmux/de/docs/agents-cli-profiles/)** — vollständige Funktionsmatrix für Claude, Codex, Gemini (`agy`), Pi und `omp`.
- **[Kopieren, Einfügen & Kontextmenüs](/agentmux/de/docs/clipboard-context-menus/)** — Terminal-Rechtsklickmenüs, HTTP-Zwischenablage-Fallback und Chat-Kopierbuttons.
- **[Berechtigungs-Prompts](/agentmux/de/docs/permission-prompts/)** — Tool-Aufrufe vom Desktop oder per mobilem Web-Push genehmigen oder ablehnen.
