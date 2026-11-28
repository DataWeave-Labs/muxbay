---
title: Mode terminal & chat (timeline)
description: Basculez librement entre le mode Chat/Timeline structuré, le mode Terminal brut, la vue côte à côte et le Diff Git sur toute session d'agent IA.
eyebrow: Agents IA & modes
permalink: /fr/docs/live-session-view/index.html
---
{% from "docs/callouts.njk" import callout %}

Chaque onglet d'agent IA dans **agentmux** (**Claude Code**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**) s'appuie sur un vrai shell dans `tmux -L purple`. Vous pouvez piloter la même session en **mode Chat / Timeline**, en **mode Terminal brut** ou **côte à côte**.

## Trois modes de vue sur une même session

1. **Mode Chat / Timeline** — parse le transcript JSONL de l'agent en temps réel et affiche vos prompts, réponses Markdown, appels d'outils, sous-agents, tâches et demandes d'autorisation sous forme de cartes structurées.
2. **Mode Terminal (`xterm.js`)** — terminal interactif brut connecté directement au PTY tmux. Idéal pour les commandes slash, sélecteurs TUI (`/resume`) ou commandes shell à côté de l'agent.
3. **Vue côte à côte** — lorsque **Paramètres → Agent → Afficher le terminal avec l'agent** est activé (par défaut), le Chat/Timeline et le Terminal brut s'affichent côte à côte dans le même onglet.

Changer de vue ne redémarre ni n'interrompt jamais l'agent : la session tmux reste active en dessous.

## Raccourcis de changement de mode

| Mode d'affichage | macOS | Linux / Windows |
|---|---|---|
| **Terminal** | <kbd>⌘⇧T</kbd> | <kbd>Ctrl+Shift+T</kbd> |
| Timeline **Claude** | <kbd>⌘⇧C</kbd> | <kbd>Ctrl+Shift+C</kbd> |
| Timeline **Codex** | <kbd>⌘⇧X</kbd> | <kbd>Ctrl+Shift+X</kbd> |
| Timeline **Gemini (`agy`)** | <kbd>⌘⇧G</kbd> | <kbd>Ctrl+Shift+G</kbd> |
| Panneau **Git Diff** | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

## Ce que montre la vue Chat / Timeline

| Type | Contenu affiché |
|---|---|
| **Message utilisateur** | Votre prompt en bulle de chat |
| **Message assistant** | Réponse en Markdown avec boutons **Copier** sur chaque bloc de code et message |
| **Appel / groupe d'outils** | Nom, arguments et sortie (appels consécutifs regroupés) |
| **Tâche / plan** | Plans multi-étapes avec progression à cases |
| **Sous-agent** | Invocations de sous-agents avec leur propre avancement |
| **Invite de permission** | Approbation en ligne identique aux choix du CLI |
| **Compaction** | Indicateur discret lors d'une compaction automatique du contexte |

Pendant que l'agent est `busy`, la barre inférieure affiche un spinner avec temps écoulé, l'action en cours (ex. `Reading src/lib/auth.ts`) et un extrait en direct.

## Suivi par onglet & TUI Pi / omp

- Changer d'onglet affiche immédiatement la conversation liée à cet onglet.
- Dans **Pi** et **`omp`**, exécuter `/resume` dans la TUI est suivi en direct via le hook `session_before_switch` pour basculer automatiquement la timeline.

## Défilement & raccourcis de saisie

- Auto-scroll actif en bas de page ; se fige dès que vous remontez lire l'historique, avec bouton flottant **Aller en bas**.
- Pressez <kbd>⌘I</kbd> / <kbd>Ctrl+I</kbd> pour focaliser la barre de saisie Chat.
- Pressez <kbd>Esc</kbd> pendant une exécution `busy` pour interrompre l'agent.

## Pour aller plus loin

- **[Agents supportés & profils CLI](/agentmux/fr/docs/agents-cli-profiles/)** — matrice complète pour Claude, Codex, Gemini (`agy`), Pi et `omp`.
- **[Copier-coller & menus contextuels](/agentmux/fr/docs/clipboard-context-menus/)** — menu clic droit terminal, repli HTTP et boutons Copier.
- **[Invites de permission](/agentmux/fr/docs/permission-prompts/)** — approuver ou refuser depuis le bureau ou par Web Push mobile.
