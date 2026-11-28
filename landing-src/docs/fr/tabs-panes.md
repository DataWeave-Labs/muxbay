---
title: Onglets, volets & glisser-déposer
description: Fonctionnement des onglets et volets fractionnés, tous les modèles de panneaux, menus contextuels d'onglets et interactions glisser-déposer.
eyebrow: Espaces de travail & terminal
permalink: /fr/docs/tabs-panes/index.html
---
{% from "docs/callouts.njk" import callout %}

Un espace de travail est divisé en **volets**, et chaque volet contient une pile d'**onglets**. Les divisions offrent des vues parallèles ; les onglets permettent d'héberger plusieurs shells, agents IA, diffs et aperçus navigateur sans perdre de place à l'écran.

## Onglets & modèles de panneaux

Chaque onglet shell est rattaché à une session isolée sur `tmux -L purple`. Le titre suit le processus au premier plan (ou conserve votre nom personnalisé / le nom de branche pour les onglets worktree).

| Action | macOS | Linux / Windows |
|---|---|---|
| Nouvel onglet | <kbd>⌘T</kbd> | <kbd>Ctrl+T</kbd> |
| Fermer l'onglet | <kbd>⌘W</kbd> | <kbd>Ctrl+W</kbd> |
| Onglet précédent | <kbd>⌘⇧[</kbd> | <kbd>Ctrl+Shift+[</kbd> |
| Onglet suivant | <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+]</kbd> |
| Aller à l'onglet 1–9 | <kbd>⌃1</kbd> – <kbd>⌃9</kbd> | <kbd>Alt+1</kbd> – <kbd>Alt+9</kbd> |

Cliquez sur **+** en bout de barre (ou pressez <kbd>⌘T</kbd> / <kbd>Ctrl+T</kbd>) pour ouvrir :

- **Terminal** — shell simple
- **Claude**, **Codex**, **Gemini (`agy`)**, **Pi / Oh My Pi (`omp`)** — sessions d'agents IA avec timeline en direct + vue terminal
- **Profils CLI** — tout préréglage personnalisé enregistré dans **Paramètres → Profils CLI**
- **Lancer une session…** — dialogue complet avec prompt initial optionnel et worktree Git isolé
- **Diff** — modifications Git, historique des commits et synchronisation
- **Navigateur web** — navigateur intégré (application Electron macOS)

## Interactions glisser-déposer (Drag & Drop)

**agentmux** gère le glisser-déposer sur quatre zones :

1. **Réordonner les onglets d'un volet** — glissez n'importe quel onglet horizontalement dans sa barre d'onglets.
2. **Déplacer un onglet actif vers un autre espace de travail** — glissez n'importe quel onglet directement sur un autre espace dans la barre latérale. agentmux exécute `tmux rename-session` et migre l'état `StatusManager` pour que le shell ou l'agent IA continue de tourner sans interruption.
3. **Redimensionner les volets** — glissez la bordure entre deux volets.
4. **Organiser espaces & réglages** — glissez des espaces entre eux pour créer des groupes, glissez des images/fichiers dans la barre de saisie Chat/Timeline pour les joindre, et réordonnez **Prompts rapides** ou **Éléments de barre latérale** par glisser-déposer.

## Menu contextuel d'onglet (clic droit)

Un clic droit sur un onglet donne accès aux actions suivantes :

| Action | Description |
|---|---|
| **Renommer** | Édition rapide en ligne du titre de l'onglet |
| **Copier la sortie du terminal…** | Ouvre le tiroir de capture défilant du volet tmux |
| **Copier le chemin du worktree** | Copie le chemin `~/.purplemux/worktrees/...` (onglets worktree uniquement) |
| **Déplacer vers l'espace de travail** | Sous-menu pour transférer l'onglet actif vers un autre espace sans redémarrer |
| **Fermer** / **Fermer les autres onglets** | Ferme l'onglet (avec contrôle `dirty` sur worktree) ou les onglets voisins |

## Diviser des volets

| Action | macOS | Linux / Windows |
|---|---|---|
| Diviser à droite | <kbd>⌘D</kbd> | <kbd>Ctrl+D</kbd> |
| Diviser vers le bas | <kbd>⌘⇧D</kbd> | <kbd>Ctrl+Shift+D</kbd> |

Une nouvelle division hérite du répertoire racine principal de l'espace et démarre avec un onglet terminal. Chaque volet possède sa propre barre d'onglets.

## Déplacer le focus entre volets

| Action | macOS | Linux / Windows |
|---|---|---|
| Focus à gauche | <kbd>⌘⌥←</kbd> | <kbd>Ctrl+Alt+←</kbd> |
| Focus à droite | <kbd>⌘⌥→</kbd> | <kbd>Ctrl+Alt+→</kbd> |
| Focus en haut | <kbd>⌘⌥↑</kbd> | <kbd>Ctrl+Alt+↑</kbd> |
| Focus en bas | <kbd>⌘⌥↓</kbd> | <kbd>Ctrl+Alt+↓</kbd> |

## Redimensionner et égaliser

| Action | macOS | Linux / Windows |
|---|---|---|
| Redimensionner à gauche | <kbd>⌘⌃⇧←</kbd> | <kbd>Ctrl+Alt+Shift+←</kbd> |
| Redimensionner à droite | <kbd>⌘⌃⇧→</kbd> | <kbd>Ctrl+Alt+Shift+→</kbd> |
| Redimensionner vers le haut | <kbd>⌘⌃⇧↑</kbd> | <kbd>Ctrl+Alt+Shift+↑</kbd> |
| Redimensionner vers le bas | <kbd>⌘⌃⇧↓</kbd> | <kbd>Ctrl+Alt+Shift+↓</kbd> |
| Égaliser les divisions | <kbd>⌘⌥=</kbd> | <kbd>Ctrl+Alt+=</kbd> |

## Effacer l'écran

| Action | macOS | Linux / Windows |
|---|---|---|
| Effacer l'écran | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> |

Seul l'affichage visible est vidé ; le processus shell sous-jacent continue de tourner.

## Pour aller plus loin

- **[Copier-coller & menus contextuels](/agentmux/fr/docs/clipboard-context-menus/)** — sélection terminal, repli presse-papiers HTTP, OSC 52 et Coller & Envoyer.
- **[Worktrees Git & lancement](/agentmux/fr/docs/worktrees-launch/)** — exécuter plusieurs agents en parallèle sur des branches isolées.
- **[Sessions tmux & orphelines](/agentmux/fr/docs/orphan-tmux-sessions/)** — rattacher ou nettoyer les sessions non liées.
