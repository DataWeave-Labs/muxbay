---
title: Référence CLI
description: Toutes les sous-commandes, types de panneaux et options des binaires muxbay, purplemux et pmux.
eyebrow: Référence
permalink: /fr/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`muxbay`** fournit trois noms de binaires équivalents — `muxbay`, `purplemux` et `pmux` (tous routés via `bin/purplemux.js`) — servant à la fois à lancer le serveur et à piloter les onglets via l'API HTTP locale.

## Deux rôles, un binaire

| Forme | Effet |
|---|---|
| `muxbay` / `muxbay start` | Démarre le serveur sur `:8022` |
| `muxbay <sous-commande>` | Interroge l'API HTTP CLI du serveur actif |
| `purplemux ...` / `pmux ...` | Alias rétrocompatibles d'`muxbay ...` |

## Démarrer le serveur

```bash
muxbay              # défaut sur 127.0.0.1:8022
muxbay start        # démarrage explicite
PORT=9000 muxbay    # port personnalisé
HOST=all muxbay     # écoute sur toutes les interfaces (0.0.0.0)
```

Voir [Ports & variables d'environnement](/muxbay/fr/docs/ports-env-vars/) pour toutes les variables disponibles.

## Sous-commandes

Les sous-commandes lisent automatiquement `~/.purplemux/port` et `~/.purplemux/cli-token` :

| Commande | Rôle |
|---|---|
| `muxbay workspaces` | Liste les espaces de travail |
| `muxbay tab list [-w WS]` | Liste les onglets (optionnellement filtrés par espace) |
| `muxbay tab create -w WS [-n NAME] [-t TYPE]` | Crée un nouvel onglet |
| `muxbay tab send -w WS TAB_ID CONTENT...` | Envoie du texte dans un onglet |
| `muxbay tab status -w WS TAB_ID` | Inspecte le statut d'un onglet |
| `muxbay tab result -w WS TAB_ID` | Capture le contenu courant du volet |
| `muxbay tab close -w WS TAB_ID` | Ferme un onglet |
| `muxbay tab browser ...` | Pilote un onglet `web-browser` (Electron macOS uniquement) |
| `muxbay api-guide` | Affiche la référence complète de l'API `/api/cli/*` |
| `muxbay help` | Affiche l'aide |

### Types de panneau `tab create` (`-t` / `--type`)

| Valeur | Panneau |
|---|---|
| `terminal` | Shell simple (par défaut sans `-t`) |
| `claude-code` | Session Claude Code |
| `codex-cli` | Session OpenAI Codex CLI |
| `agy-cli` | Session Gemini (`agy`) CLI |
| `agent-sessions` | Sélecteur unifié de sessions récentes |
| `web-browser` | Navigateur intégré (Electron macOS uniquement) |
| `diff` | Panneau Git diff & sync |

### Sous-commandes `tab browser`

Disponibles pour un onglet de type `web-browser` dans l'application Electron macOS :

| Sous-commande | Résultat |
|---|---|
| `muxbay tab browser url -w WS TAB_ID` | URL courante + titre de page |
| `muxbay tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | Capture PNG (`--full` pour la page entière) |
| `muxbay tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Entrées console récentes |
| `muxbay tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Requêtes réseau / corps récents |
| `muxbay tab browser eval -w WS TAB_ID EXPR` | Évalue une expression JS dans la page |

## Exemples

```bash
muxbay workspaces
muxbay tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
muxbay tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
muxbay tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
muxbay tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Authentification (`x-pmux-token`)

Chaque requête envoie `x-pmux-token: $(cat ~/.purplemux/cli-token)`, vérifié côté serveur via `timingSafeEqual`. Utilisez `PMUX_PORT` et `PMUX_TOKEN` si vous appelez la CLI sans accès à `~`.

{% call callout('warning') %}
Le jeton CLI donne un contrôle complet sur votre serveur actif. Ne le partagez ni ne le commitez jamais. Supprimez `~/.purplemux/cli-token` puis redémarrez pour le renouveler.
{% endcall %}

## Pour aller plus loin

- **[Ports & variables d'environnement](/muxbay/fr/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL` et `HOST`.
- **[Sessions tmux & orphelines](/muxbay/fr/docs/orphan-tmux-sessions/)** — inspecter directement `tmux -L purple`.
- **[Architecture](/muxbay/fr/docs/architecture/)** — comment les appels CLI communiquent avec `tmux` et `node-pty`.
