---
title: Notes (rapport quotidien IA)
description: Synthèses Markdown de fin de journée de vos sessions Claude, Codex et Gemini, générées localement par le fournisseur IA de votre choix.
eyebrow: Agents IA & modes
permalink: /fr/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

En fin de journée, **agentmux** lit vos journaux de sessions **Claude Code**, **Codex** et **Gemini (`agy`)** pour générer un brief en une ligne ainsi qu'un rapport Markdown détaillé par projet dans **Notes** (<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>).

## Ce que contient chaque journée

- **Brief en une ligne** — synthèse immédiate visible dans la liste Notes.
- **Vue détaillée** — rapport Markdown dépliable classé par projet avec sections H3 et points clés, accompagné du nombre de sessions et du total Est. API Value.

## Générer des rapports & choisir l'agent IA

Les rapports sont créés à la demande depuis **Notes** (**Générer**, **Régénérer**, ou **Tout générer** pour combler séquentiellement tous les jours manquants).

Vous pouvez choisir quel CLI génère ces résumés dans **Paramètres (<kbd>⌘,</kbd>) → Agent → Agent de rapport quotidien** :

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', 'Langue synchronisée avec l’app') %}
Les rapports sont rédigés dans la langue active d'**agentmux** (parmi les 11 langues disponibles). Changez la langue dans **Paramètres → Général** puis cliquez sur **Régénérer** pour traduire une journée.
{% endcall %}

## Stockage & raccourcis

| Surface | Chemin |
|---|---|
| Barre latérale | Entrée **Notes** |
| Raccourci | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| Stockage | `~/.purplemux/stats/daily-reports/<date>.json` |

Tous les transcripts et rapports générés restent en local sous `~/.purplemux/`.

## Pour aller plus loin

- **[Usage, quotas & /stats](/agentmux/fr/docs/usage-rate-limits/)** — graphiques multi-fournisseurs et KPIs Est. API Value.
- **[Guide complet des paramètres](/agentmux/fr/docs/settings-reference/)** — choisir l'agent de rapport quotidien.
- **[Raccourcis clavier](/agentmux/fr/docs/keyboard-shortcuts/)** — y compris <kbd>⌘⇧E</kbd> pour Notes.
