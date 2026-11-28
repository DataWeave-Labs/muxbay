---
title: Barre latérale & options d'agents
description: Réordonnez les raccourcis de la barre latérale, gérez les prompts rapides et configurez les options globales dans Paramètres → Agent.
eyebrow: Personnalisation
permalink: /fr/docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

Personnalisez par glisser-déposer la barre de raccourcis en bas de la **barre latérale** ainsi que les **prompts rapides** au-dessus du champ de saisie, et réglez les options globales des agents IA dans **Paramètres (<kbd>⌘,</kbd>) → Agent**.

## Éléments de la barre latérale

Ouvrez **Paramètres → Éléments de barre latérale** :

- **Glisser** la poignée pour réordonner les liens intégrés et personnalisés.
- **Basculer** l'interrupteur pour masquer un raccourci sans le supprimer.
- **Ajouter un élément** — choisissez un **Nom**, une **Icône** dans la galerie `lucide-react` et n'importe quelle **URL** `http(s)://`.
- **Modifier / Supprimer** vos liens personnalisés, ou **Réinitialiser par défaut**.

## Prompts rapides

Ouvrez **Paramètres → Prompts rapides** pour gérer les boutons affichés au-dessus du champ de saisie Chat/Timeline :

- Les entrées intégrées (**Commit** `/commit-commands:commit`, **Simplify** `/simplify`) peuvent être masquées ou réordonnées.
- Cliquez sur **Ajouter un prompt** pour enregistrer des prompts multi-lignes ou des commandes slash, et réordonnez-les par glisser-déposer.

## Options d'agents (**Paramètres → Agent**)

Ces réglages s'appliquent aux nouvelles sessions d'agents et aux assistants IA :

### Ignorer les vérifications de permission

Lorsqu'il est activé, agentmux passe automatiquement l'option non interactive adaptée à chaque fournisseur :

| Agent | Option transmise |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', 'Dépôts de confiance uniquement') %}
Activer **Ignorer les vérifications de permission** autorise les agents à exécuter des outils et modifier des fichiers sans demande de confirmation. N'activez cette option que sur des dépôts de confiance ou dans des worktrees Git isolés.
{% endcall %}

### Afficher le terminal avec l'agent

- **Activé (par défaut)** — ouvre les nouveaux onglets d'agent avec le **Chat/Timeline** et le **Terminal brut** côte à côte.
- **Désactivé** — replie le terminal par défaut pour que le Chat/Timeline occupe tout le volet (bascule vers Terminal possible à tout moment via <kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd>).

### Agent d'aide Git & Agent de rapport quotidien

- **Agent d'aide Git** — choisissez **Claude**, **Codex** ou **Gemini (`agy`)** comme destinataire du bouton **Ask Agent** lors d'une erreur de synchronisation Git.
- **Agent de rapport quotidien** — choisissez **Claude**, **Codex** ou **Gemini (`agy`)** pour générer vos synthèses quotidiennes dans **Notes**.

## Pour aller plus loin

- **[Guide complet des paramètres](/agentmux/fr/docs/settings-reference/)** — référence complète des 12 onglets des Paramètres.
- **[Agents supportés & profils CLI](/agentmux/fr/docs/agents-cli-profiles/)** — sauvegarder des options et worktrees par défaut par tâche.
- **[Thèmes & polices](/agentmux/fr/docs/themes-fonts/)** — apparence, taille du texte et interligne personnalisé.
