---
title: Sessions tmux & orphelines
description: Comment agentmux isole chaque session sur tmux -L purple, détecte les sessions orphelines non attachées et permet de les rattacher ou nettoyer en sécurité.
eyebrow: Espaces de travail & terminal
permalink: /fr/docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

Chaque onglet de terminal ou d'agent dans **agentmux** tourne dans un serveur tmux isolé afin de survivre aux rafraîchissements du navigateur, coupures réseau et changements d'appareil. Parfois — après un crash, une commande tmux manuelle ou un changement d'espace — une session tmux continue de tourner sans qu'aucun onglet n'y soit rattaché. **agentmux** détecte ces **sessions orphelines** et vous permet de les récupérer ou de les nettoyer proprement.

## Le socket isolé `purple`

agentmux ne touche jamais à votre `~/.tmux.conf` personnel ni au serveur tmux par défaut :

- **Socket dédié** : `tmux -L purple`
- **Configuration dédiée** : `src/config/tmux.conf` (touche préfixe désactivée, barre d'état masquée, souris activée)
- **Sessions d'onglets** : nommées `pt-{wsId}-{paneId}-{tabId}` et suivies dans `~/.purplemux/workspaces/{wsId}/layout.json`
- **Sessions Codex GPTWork partagées** : nommées `pt-gptwork-*` et découvertes depuis les manifestes GPTWork (gérées par GPTWork ; fermer un onglet partagé ne tue jamais la session GPTWork)

## Qu'est-ce qu'une session tmux orpheline ?

Une session **orpheline** est une session active sur le socket `purple` (`listDetailedSessions()`) qui n'est **rattachée à aucun onglet actif** dans aucun espace de travail et qui n'est pas une session externe GPTWork.

Causes fréquentes :

- Un crash ou redémarrage forcé du serveur avant le nettoyage d'un onglet.
- Une session créée manuellement via `tmux -L purple new-session`.
- La suppression ou modification manuelle d'un fichier `layout.json` alors que des shells tournaient encore.

## Détection et gestion dans l'interface

Basculez la barre latérale sur l'onglet **SESSIONS** (cliquez sur **Sessions** en haut de la barre latérale, ou pressez <kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd>) :

- Lorsqu'il existe des sessions orphelines, l'onglet **SESSIONS** affiche un **badge ambre** indiquant leur nombre.
- Dans ce panneau, la section **Orphan tmux** liste chaque session non rattachée avec son nom, son répertoire de travail et son processus.

Trois actions sont disponibles :

| Action | Effet |
|---|---|
| **Attacher** | Rattache la session tmux orpheline dans un nouvel onglet de votre espace actif (ou choisi) et vous y amène immédiatement — aucun travail n'est perdu |
| **Tuer** | Termine immédiatement cette session tmux orpheline |
| **Tout nettoyer** | Ouvre une confirmation puis supprime en lot toutes les sessions orphelines non attachées |

{% call callout('tip', 'Récupérez d’abord le travail en cours') %}
Avant de cliquer sur **Tout nettoyer**, vérifiez le répertoire et le titre des sessions listées. Si un build ou un agent IA tourne encore à l'intérieur, cliquez sur **Attacher** pour le ramener dans un onglet.
{% endcall %}

## Garde-fou `409 Conflict`

Le backend (`/api/system/tmux-sessions`) vérifie toutes les configurations d'espaces avant toute suppression. Si une session est en réalité rattachée à un onglet actif, `DELETE` renvoie **`409 Conflict`** et refuse de la tuer — protégeant vos onglets actifs contre toute suppression accidentelle.

## Inspection via CLI et API HTTP

Vous pouvez aussi inspecter le socket `purple` directement depuis un terminal :

```bash
# Lister toutes les sessions sur le socket isolé d'agentmux
tmux -L purple list-sessions
```

Ou via l'API serveur :

- `GET /api/system/tmux-sessions` — retourne `attachedCount` et la liste `orphans`.
- `POST /api/system/tmux-sessions` — rattache une session orpheline dans un onglet d'espace de travail.
- `DELETE /api/system/tmux-sessions` — tue une session orpheline ou nettoie toutes les orphelines (protégé par la garde `409`).

## Pour aller plus loin

- **[Sauvegarder & restaurer les mises en page](/agentmux/fr/docs/save-restore/)** — comment les onglets actifs survivent à la fermeture du navigateur et au redémarrage.
- **[Espaces de travail & groupes](/agentmux/fr/docs/workspaces-groups/)** — déplacer des onglets actifs entre espaces via `tmux rename-session`.
- **[Architecture](/agentmux/fr/docs/architecture/)** — articulation entre `node-pty`, WebSockets et `tmux -L purple`.
