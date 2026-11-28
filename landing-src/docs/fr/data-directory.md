---
title: Répertoire de données
description: Structure complète de ~/.purplemux/ — réglages, espaces, profils CLI, worktrees Git isolés, hooks d'agents, uploads et cache stats v4.
eyebrow: Référence
permalink: /fr/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

Tout l'état persistant conservé par **agentmux** — paramètres, mises en page, profils CLI, worktrees Git isolés, historique de sessions et caches — se trouve sous **`~/.purplemux/`**. Ce nom est conservé depuis `purplemux` pour assurer des mises à jour sans aucune migration.

## Vue d'ensemble

```text
~/.purplemux/
├── config.json              # config app (auth, thème, langue, options agent, CSS perso)
├── workspaces.json          # liste des espaces + état de la barre latérale
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # arbre récursif volets/onglets (worktree, profileId, agentState)
│       ├── message-history.json  # historique de saisie par espace
│       └── claude-prompt.md      # contenu --append-system-prompt-file
├── cli-profiles.json        # profils CLI personnalisés (Paramètres → Profils CLI)
├── worktrees/               # worktrees Git isolés gérés par onglet
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # configuration hooks + statusline Claude Code (généré)
├── status-hook.sh           # script hook d'état → POST /api/status/hook (généré, 0755)
├── statusline.sh            # script statusline Claude → POST /api/status/statusline (généré, 0755)
├── agy-hook.sh              # script hook de statut Gemini (agy) (généré, 0755)
├── rate-limits.json         # dernier JSON de statusline
├── session-history.json     # journal des sessions d'agents terminées
├── quick-prompts.json       # prompts rapides personnalisés + intégrés masqués
├── sidebar-items.json       # liens de barre latérale personnalisés + intégrés masqués
├── vapid-keys.json          # paire de clés VAPID Web Push (générée)
├── push-subscriptions.json  # abonnements push des navigateurs
├── cli-token                # jeton d'authentification CLI (généré)
├── port                     # port HTTP actif
├── pmux.lock                # verrou d'instance unique {pid, port, startedAt}
├── logs/                    # journaux pino-roll
├── uploads/                 # images & fichiers joints via la barre de chat
└── stats/                   # cache /stats v4 multi-fournisseurs & rapports quotidiens IA
```

Les fichiers sensibles (config, jetons, mises en page, clés VAPID, verrou) sont écrits atomiquement (`tmpFile → rename`) en mode `0600`.

## Fichiers & répertoires principaux

| Chemin | Contenu | Sûr à supprimer ? |
|---|---|---|
| `config.json` | Mot de passe scrypt, secret HMAC, thème, langue, police, interligne, raccourcis personnalisés, options/fournisseurs agents, URL éditeur, accès réseau, CSS personnalisé | Oui — relance l'accueil initial |
| `workspaces.json` | Index des espaces, largeur/état de la barre latérale, espace actif | Oui — efface espaces et onglets |
| `cli-profiles.json` | Profils CLI (`id`, `name`, `baseProvider`, `command`, `defaultPrompt`, `defaultWorktree`, `enabled`) | Oui — efface les profils |
| `worktrees/` | Worktrees Git isolés créés depuis Lancer une session | Uniquement via `git worktree remove` ou le dialogue de fermeture |
| `hooks.json`, `status-hook.sh`, `statusline.sh`, `agy-hook.sh` | Scripts et réglages de hooks générés pour les agents | Oui — régénérés au démarrage |
| `rate-limits.json` | Dernier JSON statusline Claude (`ts`, `model`, `five_hour`, `seven_day`, `context`, `cost`) | Oui — se repeuple à l'usage |
| `session-history.json` | 200 dernières sessions d'agents terminées tous espaces confondus | Oui — efface l'historique |
| `quick-prompts.json`, `sidebar-items.json` | Surcouches `{ custom: […], disabledBuiltinIds: […], order: […] }` | Oui — restaure les valeurs par défaut |
| `vapid-keys.json` / `push-subscriptions.json` | Clés VAPID Web Push et abonnements navigateurs | Supprimer les deux ensemble pour réinitialiser |
| `cli-token` / `port` / `pmux.lock` | Jeton CLI 32 octets (`x-pmux-token`), port actif, verrou PID | `cli-token`/`port` se régénèrent ; supprimer `pmux.lock` uniquement si aucun processus ne tourne |

{% call callout('warning', 'Pièges du fichier verrou') %}
Si agentmux refuse de démarrer avec « already running » alors qu'aucun processus n'est actif, supprimez `~/.purplemux/pmux.lock` et relancez.
{% endcall %}

## `stats/` (`CACHE_VERSION = 4`)

Cache local calculé depuis les transcripts Claude (`~/.claude/projects/`), Codex (`~/.codex/sessions/`) et Gemini (`agy`) :

- `stats/cache.json` — agrégats quotidiens v4 dédupliqués par `usageId` en fuseau horaire local.
- `stats/uptime-cache.json` — cumul des minutes actives.
- `stats/daily-reports/{YYYY-MM-DD}.json` — synthèses quotidiennes IA générées dans **Notes**.

Supprimez `stats/` à tout moment pour forcer un recalcul complet.

## `uploads/` & `logs/`

- **`uploads/{wsId}/{tabId}/`** — images jointes (`image/png`, `jpeg`, `gif`, `webp`, max 10 Mo, mode `0600`). Nettoyage auto > 24h au démarrage, ou manuel via **Paramètres → Système → Images attachées → Nettoyer maintenant**.
- **`logs/`** — journaux quotidiens `pino-roll` (rotation sur 7 fichiers). Configurables via `LOG_LEVEL` / `LOG_LEVELS` — voir [Ports & variables d'environnement](/agentmux/fr/docs/ports-env-vars/).

## Sauvegarde

```bash
# Sauvegarder tout en excluant le verrou PID actif
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## Pour aller plus loin

- **[Ports & variables d'environnement](/agentmux/fr/docs/ports-env-vars/)** — variables contrôlant ports, écoute réseau et journaux.
- **[Worktrees Git & lancement](/agentmux/fr/docs/worktrees-launch/)** — gestion sécurisée de `worktrees/`.
- **[Guide complet des paramètres](/agentmux/fr/docs/settings-reference/)** — chaque option d'interface stockée dans `config.json`.
