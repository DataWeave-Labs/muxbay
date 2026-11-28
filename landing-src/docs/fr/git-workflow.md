---
title: Panneau de workflow Git
description: Visionneuse de diff côte à côte ou en ligne, historique des commits, sync fetch/pull/push, transfert en un clic vers Ask Agent et worktrees Git isolés.
eyebrow: Espaces de travail & terminal
permalink: /fr/docs/git-workflow/index.html
---
{% from "docs/callouts.njk" import callout %}

Le panneau Git est un type d'onglet à part entière à côté de votre terminal et de vos agents. Consultez les modifications locales, parcourez l'historique, synchronisez vos branches et confiez les erreurs Git à l'agent IA de votre choix en un clic.

## Ouvrir le panneau

Ajoutez un onglet **Diff** ou basculez sur l'onglet actif :

| Action | macOS | Linux / Windows |
|---|---|---|
| Basculer vers le panneau Git Diff | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

Le panneau suit automatiquement le répertoire de l'onglet courant (y compris lorsqu'il s'agit d'un worktree Git isolé).

## La visionneuse de diff

- **Côte à côte ou en ligne** — basculez entre vue scindée et vue unifiée depuis l'en-tête.
- **Coloration syntaxique** — détection automatique du langage.
- **Expansion de hunks en ligne** — dépliez les lignes de contexte autour d'un changement.
- **Liste de fichiers** — naviguez rapidement entre les fichiers modifiés.

Les changements se rafraîchissent toutes les 10 secondes lorsqu'ils sont visibles et dès qu'un fichier est enregistré.

## Historique des commits

L'onglet **Historique** affiche les commits paginés de la branche courante (hash, titre, auteur, horodatage) avec ouverture du diff au clic.

## Contrôles de synchronisation

L'en-tête affiche la branche courante, sa branche amont et les compteurs ahead/behind :

- **Fetch** — `git fetch` automatique toutes les 3 minutes et à la demande.
- **Pull** — fast-forward lorsqu'aucun conflit n'existe.
- **Push** — pousse vers la branche distante configurée.

{% call callout('warning', 'Blocages volontaires de sécurité') %}
La sync refuse les opérations ambiguës — **Pas d'upstream**, **Échec d'auth**, **Branches divergentes**, **Modifications locales** ou **Push rejeté non fast-forward** — en affichant la cause exacte.
{% endcall %}

## Bouton Ask Agent en un clic

En cas d'échec de synchronisation, la notification propose un bouton **Ask Agent**. Un clic injecte le contexte complet (erreur, sortie `git`, état de la branche) dans une session active (**Claude**, **Codex** ou **Gemini (`agy`)**, configurable dans **Paramètres → Agent → Agent d'aide Git**).

## Worktrees Git isolés

Pour exécuter plusieurs tâches en parallèle sur le même dépôt sans conflit de fichiers, utilisez **Lancer une session…** afin de créer un **worktree Git** dédié par onglet sous `~/.purplemux/worktrees/`, avec suggestion de branche et nettoyage sécurisé à la fermeture. Voir [Worktrees Git & lancement](/agentmux/fr/docs/worktrees-launch/).

## Pour aller plus loin

- **[Worktrees Git & lancement](/agentmux/fr/docs/worktrees-launch/)** — branches isolées en parallèle par onglet.
- **[Onglets, volets & glisser-déposer](/agentmux/fr/docs/tabs-panes/)** — placer le Diff côte à côte avec un agent.
- **[Guide complet des paramètres](/agentmux/fr/docs/settings-reference/)** — choisir votre fournisseur pour l'aide Git.
