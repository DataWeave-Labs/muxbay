---
title: Seitenleiste & Agenten-Optionen
description: Seitenleisten-Shortcuts per Drag-and-Drop sortieren oder ausblenden, Quick-Prompts verwalten sowie Standard-Flags und Provider unter Einstellungen → Agent konfigurieren.
eyebrow: Anpassung
permalink: /de/docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

Du kannst sowohl die untere **Seitenleisten**-Shortcut-Leiste als auch die **Quick-Prompts**-Leiste über dem Chat-Eingabefeld per Drag-and-Drop neu anordnen und unter **Einstellungen (<kbd>⌘,</kbd>) → Agent** globale Standardwerte für KI-Agenten konfigurieren.

## Seitenleisten-Einträge

Öffne **Einstellungen → Seitenleisten-Einträge**. Jeder Eintrag steuert einen Icon-Button am unteren Rand der Seitenleiste:

- **Ziehe** den Griffpunkt, um eingebaute und eigene Shortcuts neu zu sortieren.
- **Schalte** den Switch um, um einen Link auszublenden, ohne ihn zu löschen.
- **Eintrag hinzufügen** — vergib einen **Namen**, wähle ein durchsuchbares `lucide-react`-**Icon** und lege eine beliebige `http(s)://`-**URL** fest.
- **Bearbeiten / Löschen** eigener Einträge oder **Auf Standard zurücksetzen**, um die eingebauten Links wiederherzustellen.

## Quick-Prompts

Öffne **Einstellungen → Quick-Prompts**, um die Ein-Klick-Chips über der Chat-/Timeline-Eingabeleiste anzupassen:

- Eingebaute Chips (**Commit** `/commit-commands:commit`, **Simplify** `/simplify`) lassen sich ein-/ausschalten und umsortieren.
- Klicke auf **Prompt hinzufügen**, um mehrzeilige Prompts oder Slash-Commands zu speichern, ziehe an den Griffpunkten zum Sortieren und bearbeite oder lösche eigene Einträge jederzeit.

## Agenten-Optionen (**Einstellungen → Agent**)

Diese Einstellungen steuern neue Agenten-Sessions und KI-Helfer, die über das Dashboard gestartet werden:

### Berechtigungsprüfungen überspringen

Wenn aktiviert, übergibt agentmux automatisch das nicht-interaktive Flag des jeweiligen Providers an neue Sessions:

| Agent | Übergebenes Flag |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', 'Nur für vertrauenswürdige Repositories') %}
Wenn **Berechtigungsprüfungen überspringen** aktiv ist, führen Agenten Tools aus und bearbeiten Dateien ohne Rückfrage bei jedem Schritt. Aktiviere dies nur in vertrauenswürdigen Repositories oder in isolierten Git-Worktrees.
{% endcall %}

### Terminal mit Agent anzeigen

- **Ein (Standard)** — öffnet neue Agenten-Tabs mit der **Chat-/Timeline**-Ansicht und dem **rohen Terminal** nebeneinander geteilt.
- **Aus** — öffnet neue Agenten-Tabs mit eingeklapptem Terminal, sodass Chat/Timeline das Panel füllt (du kannst jederzeit mit <kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd> in den Terminal-Modus wechseln).

### Git-Hilfsagent & Tagesbericht-Agent

- **Git-Hilfsagent** — wähle **Claude**, **Codex** oder **Gemini (`agy`)** als Ziel, wenn du in einem Toast zu einem fehlgeschlagenen Git-Sync auf **Agent fragen** klickst.
- **Tagesbericht-Agent** — wähle **Claude**, **Codex** oder **Gemini (`agy`)** zur Erstellung täglicher Markdown-Zusammenfassungen in **Notizen**.

## Wie es weitergeht

- **[Vollständige Einstellungsübersicht](/agentmux/de/docs/settings-reference/)** — Referenz aller 12 Einstellungs-Tabs.
- **[Unterstützte Agenten & CLI-Profile](/agentmux/de/docs/agents-cli-profiles/)** — aufgabenspezifische Agenten-Flags und Standard-Worktrees speichern.
- **[Themes & Schriften](/agentmux/de/docs/themes-fonts/)** — Erscheinungsbild, Schriftgrößen und individueller Zeilenabstand.
