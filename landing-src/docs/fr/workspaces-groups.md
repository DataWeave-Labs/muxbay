---
title: Espaces de travail & groupes
description: Organisez vos onglets par espaces de travail, regroupez-les dans la barre latérale et déplacez des onglets actifs d'un espace à l'autre sans interruption.
eyebrow: Espaces de travail & terminal
permalink: /fr/docs/workspaces-groups/index.html
---
{% from "docs/callouts.njk" import callout %}

Un espace de travail regroupe les onglets d'un même projet — terminaux, panneau diff et sessions d'agents IA vivent ensemble. Vous pouvez organiser vos espaces en groupes dans la barre latérale et transférer des onglets actifs d'un espace à l'autre à tout moment.

## Ce qu'un espace contient

Chaque espace dispose de :

- **Répertoire principal** — point de départ des nouveaux shells standard (`directories[0]`). Ouvrir un onglet dans un worktree Git isolé n'écrase jamais ce répertoire racine.
- **Onglets et volets** — terminaux, sessions Claude / Codex / Gemini (`agy`) / Pi / `omp`, profils CLI personnalisés, panneaux diff et navigateur web.
- **Mise en page** — ratios de division, focus et onglet actif par volet.

Tout est persisté dans `~/.purplemux/workspaces.json` et `~/.purplemux/workspaces/{wsId}/layout.json`. Fermer le navigateur ne coupe pas vos shells.

## Créer un espace

1. Cliquez sur **+ Nouvel espace** en haut de la barre latérale, ou pressez <kbd>⌘N</kbd> / <kbd>Ctrl+N</kbd>.
2. Nommez-le et choisissez son répertoire principal (la racine du dépôt Git).
3. Validez : l'espace s'ouvre aussitôt.

{% call callout('tip', 'Choisissez le bon répertoire principal') %}
Le répertoire principal sert de dossier courant à chaque nouveau shell et est inspecté pour proposer les branches lorsque vous activez un worktree Git isolé dans **Lancer une session**.
{% endcall %}

## Déplacer des onglets actifs entre espaces

Besoin de réorganiser vos onglets sans stopper un build ou un agent en cours ? Deux méthodes existent :

- **Glisser-déposer** — glissez n'importe quel onglet depuis sa barre d'onglets et déposez-le sur l'espace cible dans la barre latérale.
- **Menu contextuel** — clic droit sur l'onglet → **Déplacer vers l'espace de travail** → choisissez la destination.

En arrière-plan, agentmux appelle `POST /api/layout/pane/[paneId]/tabs/[tabId]/move-workspace`, renomme la session tmux (`tmux rename-session`) et migre l'état `StatusManager` avant de mettre à jour les deux mises en page : le processus ne s'interrompt pas.

## Renommer et supprimer

Clic droit sur un espace dans la barre latérale pour **Renommer** (<kbd>⌘⇧R</kbd> / <kbd>Ctrl+Shift+R</kbd> sur l'espace actif) ou **Supprimer** (ferme ses sessions tmux sans annulation possible).

## Changer d'espace

| Action | macOS | Linux / Windows |
|---|---|---|
| Aller à l'espace 1–9 | <kbd>⌘1</kbd> – <kbd>⌘9</kbd> | <kbd>Ctrl+1</kbd> – <kbd>Ctrl+9</kbd> |
| Basculer la barre latérale | <kbd>⌘B</kbd> | <kbd>Ctrl+B</kbd> |
| Mode barre latérale (Espace ↔ Sessions) | <kbd>⌘⇧B</kbd> | <kbd>Ctrl+Shift+B</kbd> |

Glissez les espaces vers le haut ou le bas dans la barre latérale pour changer l'ordre des raccourcis <kbd>1–9</kbd>.

## Grouper des espaces

- **Créer un groupe** — glissez un espace sur un autre pour les regrouper.
- **Renommer / Réordonner / Replier** — clic droit sur l'en-tête de groupe, glisser-déposer ou clic sur le chevron.

## Pour aller plus loin

- **[Onglets, volets & glisser-déposer](/agentmux/fr/docs/tabs-panes/)** — diviser, réordonner et glisser des onglets.
- **[Sessions tmux & orphelines](/agentmux/fr/docs/orphan-tmux-sessions/)** — récupérer les sessions non attachées depuis l'onglet **SESSIONS**.
- **[Sauvegarder & restaurer les mises en page](/agentmux/fr/docs/save-restore/)** — persistance après redémarrage.
