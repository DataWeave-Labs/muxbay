---
title: Nutzung, Quotas & /stats
description: Echtzeit-5-Stunden- und 7-Tage-Quota-Balken für Claude, Codex und Gemini (agy) sowie Multi-Provider-/stats-v4-Analysen mit geschätztem API-Wert.
eyebrow: KI-Agenten & Modi
permalink: /de/docs/usage-rate-limits/index.html
---
{% from "docs/callouts.njk" import callout %}

Mitten in einer Aufgabe in ein Rate-Limit zu laufen unterbricht den Flow. **agentmux** holt **5-Stunden-** und **7-Tage-Quota-Anzeigen** für **Claude Code**, **Codex** und **Gemini (`agy`)** direkt in die Seitenleiste und bietet ein lokales Multi-Provider-Analyse-Dashboard unter **`/stats`**.

## Multi-Provider-Quota-Anzeigen in der Seitenleiste

Unten in der Seitenleiste zeigen **5h**- und **7d**-Balken den verbrauchten Prozentsatz, die verbleibende Zeit bis zum Reset sowie eine blasse Verbrauchs-Projektion:

| Provider | Datenquelle |
|---|---|
| **Claude Code** | `~/.purplemux/statusline.sh`, das Claude-Statusline-JSON an `/api/status/statusline` sendet |
| **Codex** | Eingebaute Codex-Session-Rate-Limit-Verfolgung |
| **Gemini (`agy`)** | `~/.cache/antigravity-quota-gauge/latest.json` (von `antigravity-quota-gauge`) |

### Farbschwellen

| Verbraucht | Farbe |
|---|---|
| 0–49 % | Türkis — entspannt |
| 50–79 % | Gelb/Amber — Tempo einteilen |
| 80–100 % | Rot — nahe am Fenster-Limit |

{% call callout('tip', 'Projektion schlägt rohe Prozente') %}
Der blasse Balken hinter jedem ausgefüllten Balken zeigt, wo deine aktuelle Verbrauchsrate vor dem Reset des Zeitfensters landen wird — so wirst du gewarnt, lange bevor 100 % erreicht sind.
{% endcall %}

## Das `/stats`-Dashboard (`⌘⇧U` / `Ctrl+Shift+U`)

Öffne die Nutzungsanalyse über die Seitenleiste oder mit <kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd>. Du kannst **Claude**, **Codex**, **Gemini** oder die **aggregierte Ansicht (`Claude + Codex + Gemini`)** untersuchen:

### Übersichtskarten & **Geschätzter API-Wert (Est. API Value)**

Vier KPI-Karten — **Sessions gesamt**, **Geschätzter API-Wert (Gesamt)**, **Geschätzter API-Wert (Heute)** und **Geschätzter API-Wert (Dieser Monat)** — jeweils mit Periodenvergleich.

{% call callout('note', 'Was „Geschätzter API-Wert“ bedeutet') %}
Der Token-Verbrauch wird zu öffentlichen API-Preisen bewertet, damit du die Aktivität einheitlich über Claude, Codex und Gemini hinweg vergleichen kannst. Wenn du ein Flatrate-Abo nutzt (Claude Pro/Max, ChatGPT Plus/Pro, Google-AI-Tarif), steht **Est. API Value** für den entsprechenden API-Gegenwert — nicht für deine Monatsrechnung.
{% endcall %}

### Diagramme & Aufschlüsselungen

- **Token-Nutzung nach Modell** — gestapelte Tagesbalken nach Modell und Token-Typ (Input, Output, Cache-Reads, Cache-Writes).
- **Aufschlüsselung pro Projekt** — Sessions, Nachrichten, Tokens und geschätzter API-Wert je Arbeitsverzeichnis, mit Drill-down-Diagrammen.
- **Aktivität & Serien** — 30-Tage-Aktivitätskurve mit längster Serie, aktueller Serie, aktiven Tagen und durchschnittlichen Sessions pro Tag.
- **Wochen-Timeline** — Tag × Stunde-Heatmap zur Darstellung von Parallelitäts-Mustern über die Woche.

## Genauigkeit & Cache v4

Die Stats-Engine (`~/.purplemux/stats/cache.json`, `CACHE_VERSION = 4`) liest lokale JSONL-Transkripte (`~/.claude/projects/`, `~/.codex/sessions/` und Gemini-Transkripte) komplett offline und wendet drei Genauigkeits-Schutzmaßnahmen an:

- **Dateiübergreifende Deduplizierung** anhand von `usageId`, sodass fortgesetzte oder überlappende JSONL-Logs niemals doppelt gezählt werden.
- **Filterung synthetischer Nachrichten**, damit reine Tool-Ergebnis-`user`-Einträge nicht als menschliche Prompts gezählt werden.
- **Lokale Zeitzonen-Gruppierung**, sodass Tages- und Stunden-Diagramme deiner lokalen Uhr statt UTC folgen.

## Wie es weitergeht

- **[Notizen (AI-Tagesbericht)](/agentmux/de/docs/notes-daily-report/)** — abendliche Markdown-Zusammenfassungen aus diesen Sessions.
- **[Unterstützte Agenten & CLI-Profile](/agentmux/de/docs/agents-cli-profiles/)** — Setup-Details für Claude, Codex und Gemini (`agy`).
- **[Daten-Verzeichnis](/agentmux/de/docs/data-directory/)** — wie die Caches unter `~/.purplemux/stats/` gespeichert werden.
