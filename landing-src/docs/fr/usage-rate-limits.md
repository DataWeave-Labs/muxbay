---
title: Usage, quotas & /stats
description: Jauges 5h et 7j en temps réel pour Claude, Codex et Gemini (agy), et analytiques multi-fournisseurs /stats v4 avec Est. API Value.
eyebrow: Agents IA & modes
permalink: /fr/docs/usage-rate-limits/index.html
---
{% from "docs/callouts.njk" import callout %}

Heurter une limite de quota en pleine tâche casse le rythme. **agentmux** affiche les jauges **5 h** et **7 j** pour **Claude Code**, **Codex** et **Gemini (`agy`)** directement dans la barre latérale et fournit un tableau de bord local multi-fournisseurs **`/stats`**.

## Jauges multi-fournisseurs en barre latérale

En bas de la barre latérale, les barres **5 h** et **7 j** indiquent le pourcentage consommé, le temps restant avant reset et une projection pâle selon votre cadence actuelle :

| Fournisseur | Source des données |
|---|---|
| **Claude Code** | `~/.purplemux/statusline.sh` postant le JSON statusline vers `/api/status/statusline` |
| **Codex** | Suivi intégré des limites de session Codex |
| **Gemini (`agy`)** | `~/.cache/antigravity-quota-gauge/latest.json` (alimenté par `antigravity-quota-gauge`) |

### Seuils de couleur

| Utilisé | Couleur |
|---|---|
| 0–49 % | Sarcelle — confortable |
| 50–79 % | Ambre — modérez le rythme |
| 80–100 % | Rouge — proche du plafond |

{% call callout('tip', 'La projection anticipe le plafond') %}
La barre pâle derrière la barre pleine estime où votre rythme actuel vous mènera avant la réinitialisation de la fenêtre — un excellent signal d'alerte précoce.
{% endcall %}

## Le tableau de bord `/stats` (`⌘⇧U` / `Ctrl+Shift+U`)

Ouvrez les statistiques depuis la barre latérale ou avec <kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd>. Vous pouvez consulter **Claude**, **Codex**, **Gemini** ou la vue **agrégée (`Claude + Codex + Gemini`)** :

### Cartes d'aperçu & **Est. API Value**

Quatre indicateurs — **Total sessions**, **Est. API Value (Total)**, **Est. API Value (Aujourd'hui)** et **Est. API Value (Ce mois-ci)** — avec tendance par rapport à la période précédente.

{% call callout('note', 'Que signifie « Est. API Value » ?') %}
Les tokens sont valorisés aux tarifs API publics pour comparer de manière homogène Claude, Codex et Gemini. Si vous utilisez un abonnement forfaitaire (Claude Pro/Max, ChatGPT Plus/Pro, offre Google AI), **Est. API Value** estime la consommation API équivalente et non votre facture mensuelle.
{% endcall %}

### Graphiques et répartitions

- **Usage de tokens par modèle** — barres empilées quotidiennes par modèle et type de token (input, output, lectures/écritures de cache).
- **Répartition par projet** — sessions, messages, tokens et Est. API Value par répertoire de travail avec vue détaillée.
- **Activité & séries** — courbe sur 30 jours, plus longue série, série en cours, jours actifs et moyenne par jour.
- **Timeline hebdomadaire** — grille jour × heure mettant en évidence les créneaux de forte concurrence.

## Précision & cache v4

Le moteur (`~/.purplemux/stats/cache.json`, `CACHE_VERSION = 4`) lit localement les transcripts (`~/.claude/projects/`, `~/.codex/sessions/`, Gemini) sans rien envoyer à l'extérieur et applique trois garanties :

- **Déduplication inter-fichiers** par `usageId` afin d'éviter tout double comptage lors des reprises.
- **Filtrage des messages synthétiques** (les messages `user` ne contenant que des résultats d'outils ne gonflent pas les compteurs).
- **Regroupement en fuseau horaire local** plutôt qu'en UTC.

## Pour aller plus loin

- **[Notes (rapport quotidien IA)](/agentmux/fr/docs/notes-daily-report/)** — résumés Markdown de fin de journée issus de ces sessions.
- **[Agents supportés & profils CLI](/agentmux/fr/docs/agents-cli-profiles/)** — configuration pour Claude, Codex et Gemini (`agy`).
- **[Répertoire de données](/agentmux/fr/docs/data-directory/)** — structure du cache `~/.purplemux/stats/`.
