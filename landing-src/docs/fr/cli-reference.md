---
title: Référence CLI
description: Toutes les sous-commandes, types de panneaux et options des binaires agentmux, purplemux et pmux.
eyebrow: Référence
permalink: /fr/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`agentmux`** fournit trois noms de binaires équivalents — `agentmux`, `purplemux` et `pmux` (tous routés via `bin/purplemux.js`) — servant à la fois à lancer le serveur et à piloter les onglets via l'API HTTP locale.

## Deux rôles, un binaire

| Forme | Effet |
|---|---|
| `agentmux` / `agentmux start` | Démarre le serveur sur `:8022` |
| `agentmux <sous-commande>` | Interroge l'API HTTP CLI du serveur actif |
| `purplemux ...` / `pmux ...` | Alias rétrocompatibles d'`agentmux ...` |

## Démarrer le serveur

```bash
agentmux              # défaut sur 127.0.0.1:8022
agentmux start        # démarrage explicite
PORT=9000 agentmux    # port personnalisé
HOST=all agentmux     # écoute sur toutes les interfaces (0.0.0.0)
```

Voir [Ports & variables d'environnement](/agentmux/fr/docs/ports-env-vars/) pour toutes les variables disponibles.

## Sous-commandes

Les sous-commandes lisent automatiquement `~/.purplemux/port` et `~/.purplemux/cli-token` :

| Commande | Rôle |
|---|---|
| `agentmux workspaces` | Liste les espaces de travail |
| `agentmux tab list [-w WS]` | Liste les onglets (optionnellement filtrés par espace) |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | Crée un nouvel onglet |
| `agentmux tab send -w WS TAB_ID CONTENT...` | Envoie du texte dans un onglet |
| `agentmux tab status -w WS TAB_ID` | Inspecte le statut d'un onglet |
| `agentmux tab result -w WS TAB_ID` | Capture le contenu courant du volet |
| `agentmux tab close -w WS TAB_ID` | Ferme un onglet |
| `agentmux tab browser ...` | Pilote un onglet `web-browser` (Electron macOS uniquement) |
| `agentmux api-guide` | Affiche la référence complète de l'API `/api/cli/*` |
| `agentmux help` | Affiche l'aide |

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
| `agentmux tab browser url -w WS TAB_ID` | URL courante + titre de page |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | Capture PNG (`--full` pour la page entière) |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Entrées console récentes |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Requêtes réseau / corps récents |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | Évalue une expression JS dans la page |

## Exemples

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Authentification (`x-pmux-token`)

Chaque requête envoie `x-pmux-token: $(cat ~/.purplemux/cli-token)`, vérifié côté serveur via `timingSafeEqual`. Utilisez `PMUX_PORT` et `PMUX_TOKEN` si vous appelez la CLI sans accès à `~`.

{% call callout('warning') %}
Le jeton CLI donne un contrôle complet sur votre serveur actif. Ne le partagez ni ne le commitez jamais. Supprimez `~/.purplemux/cli-token` puis redémarrez pour le renouveler.
{% endcall %}

## Pour aller plus loin

- **[Ports & variables d'environnement](/agentmux/fr/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL` et `HOST`.
- **[Sessions tmux & orphelines](/agentmux/fr/docs/orphan-tmux-sessions/)** — inspecter directement `tmux -L purple`.
- **[Architecture](/agentmux/fr/docs/architecture/)** — comment les appels CLI communiquent avec `tmux` et `node-pty`.
