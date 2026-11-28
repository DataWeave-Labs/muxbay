---
title: Worktrees Git & lancement
description: Lancez vos agents IA avec un prompt initial optionnel dans des worktrees Git isolés par onglet, avec vérification avant fermeture.
eyebrow: Espaces de travail & terminal
permalink: /fr/docs/worktrees-launch/index.html
---
{% from "docs/callouts.njk" import callout %}

Faire travailler deux agents sur le même répertoire provoque des conflits de fichiers et brouille `git status`. **agentmux** résout ce problème avec le dialogue unifié **Lancer une session** : démarrez n'importe quel agent ou profil CLI personnalisé avec un **Prompt initial** dans son propre **worktree Git isolé**.

## Le dialogue Lancer une session

Les lancements rapides en 1 clic du menu **+** (et du menu mobile) restent tous disponibles, tandis que **Lancer une session…** ouvre la fenêtre complète :

1. **Agent ou profil** — choisissez une cible intégrée (**Claude**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**, **Terminal**) ou un **Profil CLI** activé dans **Paramètres → Profils CLI**.
2. **Prompt initial (optionnel)** — saisissez une consigne multi-lignes (envoi rapide possible avec <kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>).
3. **Worktree Git isolé (interrupteur)** — crée ou attache une branche dédiée pour cet onglet.
4. **Nom d'onglet (optionnel)** — utilise par défaut le nom de la branche (pour un worktree) ou le nom du profil.

## Envoi différé du Prompt initial côté serveur

Envoyer un prompt trop tôt échoue souvent si la CLI démarre encore ou attend une confirmation de confiance du dossier.

agentmux met le `initialPrompt` en file d'attente côté serveur (`src/lib/initial-prompt-delivery.ts`) et attend que l'agent passe à `cliState === 'idle'` :

- Il patiente automatiquement durant le démarrage et les éventuelles invites `needs-input` de confiance de dossier.
- Dès que l'agent est prêt, le texte est injecté proprement via `tmux send-keys -l` / *bracketed paste* (`sendPromptText`), puis soumis.
- Si vous avez choisi un **Profil CLI** doté d'un `defaultPrompt`, celui-ci est pré-rempli automatiquement dans le dialogue pour vous permettre de l'ajuster avant lancement.

## Worktrees Git isolés par onglet

Lorsque **Créer un worktree isolé** est activé dans un espace pointant vers un dépôt Git (`GET /api/git/worktrees`) :

- **Branche de base** — sélectionnez n'importe quelle branche locale ou distante du dépôt.
- **Nom de branche** — validé en temps réel (`isValidGitBranchName`). Cliquez sur **Suggérer une branche** pour générer automatiquement un slug propre à partir de votre prompt initial (par ex. `feat/fix-oauth-callback`).
- **Utiliser une branche existante** — si la branche locale existe déjà, une case à cocher permet d'y attacher le worktree plutôt que d'échouer.

### Emplacement et préservation du répertoire racine

Les worktrees gérés sont créés sous :

```text
~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>/
```

- Les onglets sur worktree affichent un badge violet `GitBranch` avec le nom de la branche dans la barre d'onglets.
- Faites un clic droit sur l'onglet → **Copier le chemin du worktree** pour copier le chemin exact dans le presse-papiers.
- **Intégrité de l'espace** : ouvrir ou activer un onglet worktree **n'écrase jamais** le répertoire principal de l'espace de travail (`directories[0]`), ainsi tout nouvel onglet standard continue de s'ouvrir à la racine du dépôt.

{% call callout('tip', 'Activer les worktrees par défaut sur un profil') %}
Dans **Paramètres → Profils CLI**, activez **Utiliser un worktree Git par défaut** sur un profil (par exemple pour la revue de code ou un refactoring) afin que le dialogue active l'isolation automatiquement dès que vous sélectionnez ce profil.
{% endcall %}

## Mode Comparaison multi-agents (Fan-out)

Basculez **Lancer une session…** sur **Comparer des agents** pour lancer plusieurs agents en parallèle sur la même tâche :

1. Sélectionnez deux fournisseurs ou plus (**Claude**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**).
2. Saisissez votre **Prompt initial** une seule fois — chaque agent sélectionné le reçoit automatiquement dès qu'il est prêt.
3. Avec **Worktree Git isolé** activé, chaque agent obtient sa branche suffixée (`<branche>-claude`, `<branche>-agy`, `<branche>-codex`) sans jamais créer de conflit de fichiers.

## Pousser la branche & créer une PR (`gh pr create`)

Faites un clic droit sur un onglet worktree → **Push / Créer une PR…** (`WorktreePrDialog`, `/api/git/worktree-pr`) pour finaliser la branche sans quitter l'interface :

- Visualisez le nombre de commits d'avance, le `diff --stat` par rapport à la branche de base et l'alerte en cas de fichiers non commités.
- Détectez une Pull Request déjà ouverte (`gh pr view`) ou saisissez titre, description et mode **Draft PR**.
- Lancez **Pousser la branche** (`git push -u origin <branch>`) ou **Pousser & créer la PR** (`gh pr create`).

## Nettoyage sécurisé à la fermeture

Lorsque vous fermez un onglet doté d'un worktree, agentmux affiche le dialogue **Fermer le worktree** (`WorktreeCloseDialog`) au lieu de supprimer des fichiers à l'aveugle :

1. Un contrôle en direct (`GET /api/git/worktrees?statusPath=...`) vérifie s'il existe des modifications non commitées ou des fichiers non suivis (`dirty` + nombre de fichiers modifiés).
2. Vous choisissez l'action à effectuer :
   - **Conserver sur le disque** — ferme l'onglet et la session tmux tout en gardant le dossier du worktree et la branche.
   - **Supprimer le worktree** — supprime le répertoire (si des changements non commités existent, vous devez explicitement cocher **Forcer la suppression malgré les modifications non commitées**).
   - **Supprimer aussi la branche** — option facultative pour supprimer la branche Git locale en même temps.

{% call callout('warning', 'Garde-fou de confinement de chemin') %}
Côté serveur, toute suppression vérifie le chemin via `isManagedWorktreePath` afin que seuls les dossiers situés sous `~/.purplemux/worktrees/` puissent être supprimés automatiquement — votre dépôt principal reste toujours protégé.
{% endcall %}

## Pour aller plus loin

- **[Agents supportés & profils CLI](/agentmux/fr/docs/agents-cli-profiles/)** — créer des préréglages avec `defaultPrompt` et `defaultWorktree`.
- **[Copier-coller & menus contextuels](/agentmux/fr/docs/clipboard-context-menus/)** — copier le chemin du worktree et déplacer des onglets entre espaces.
- **[Panneau de workflow Git](/agentmux/fr/docs/git-workflow/)** — inspecter les diffs et synchroniser directement depuis un worktree.
