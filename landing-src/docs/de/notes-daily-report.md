---
title: Notizen (AI-Tagesbericht)
description: Abendliche Markdown-Zusammenfassungen deiner Claude-, Codex- und Gemini-Sessions, lokal erstellt von deinem gewählten KI-Provider.
eyebrow: KI-Agenten & Modi
permalink: /de/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

Am Ende des Tages kann **agentmux** deine Session-Transkripte über **Claude Code**, **Codex** und **Gemini (`agy`)** auslesen und eine einzeilige Kurzfassung sowie eine nach Projekten gegliederte Markdown-Zusammenfassung in **Notizen** (<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>) erstellen.

## Was du pro Tag bekommst

- **Einzeilige Kurzfassung** — prägnanter Überblick in der Notizen-Liste.
- **Detailansicht** — aufklappbarer Markdown-Bericht, gruppiert nach Projekt mit H3-Themenabschnitten und Stichpunkt-Highlights sowie Session-Anzahl und Kopfzeile für den geschätzten API-Wert.

## Berichte erstellen & KI-Provider wählen

Berichte werden bei Bedarf direkt in der Notizen-Ansicht erzeugt (**Erstellen**, **Neu erstellen** oder **Alle erstellen**, um fehlende Tage nacheinander nachzutragen).

Welches KI-CLI-Tool die Zusammenfassungen schreibt, legst du unter **Einstellungen (<kbd>⌘,</kbd>) → Agent → Tagesbericht-Agent** fest:

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', 'Die Sprache folgt der App') %}
Berichte werden in der aktuell für **agentmux** eingestellten Sprache erzeugt (über alle 11 unterstützten Sprachen hinweg). Wechsle die Sprache unter **Einstellungen → Allgemein** und klicke auf **Neu erstellen**, um einen Tag in dieser Sprache neu zu schreiben.
{% endcall %}

## Speicherung & Tastenkürzel

| Bereich | Pfad |
|---|---|
| Seitenleiste | Eintrag **Notizen** |
| Tastenkürzel | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| Speicherung | `~/.purplemux/stats/daily-reports/<date>.json` |

Alle Transkripte und erstellten Berichte bleiben lokal unter `~/.purplemux/`.

## Wie es weitergeht

- **[Nutzung, Quotas & /stats](/agentmux/de/docs/usage-rate-limits/)** — Multi-Provider-Token-Diagramme und KPIs zum geschätzten API-Wert.
- **[Vollständige Einstellungsübersicht](/agentmux/de/docs/settings-reference/)** — den Provider für den Tagesbericht-Agenten wechseln.
- **[Tastenkürzel](/agentmux/de/docs/keyboard-shortcuts/)** — einschließlich <kbd>⌘⇧E</kbd> für Notizen.
