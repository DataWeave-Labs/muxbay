---
title: Agents supportés & profils CLI
description: Exécutez Claude Code, Codex, Gemini (agy), Pi, Oh My Pi (omp) et des profils CLI personnalisés côte à côte avec timelines en direct, quotas et préréglages réutilisables.
eyebrow: Agents IA & modes
permalink: /fr/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** est un poste de pilotage multi-agents. Vous pouvez lancer **Claude Code**, **OpenAI Codex**, **Google Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)** et vos propres outils CLI côte à côte dans le même espace de travail — et enregistrer des **Profils CLI** réutilisables pour démarrer en un clic.

## Tableau comparatif des agents

| Agent | Timeline en direct | Quotas 5h / 7j | Reprise de session | Worktrees Git | Prompt initial | Option sans confirmation |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline (`statusline.sh`) | ✅ 1-clic & reprise auto | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ Intégré | ✅ Liste & GPTWork partagé | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ Transcript JSONL | ✅ `antigravity-quota-gauge` | ✅ Liste & <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` & hook TUI | ✅ | ✅ | — |
| **Profils personnalisés** | Terminal (ou UI de base) | Via `baseProvider` | Via commande | ✅ Option par défaut | ✅ `defaultPrompt` | Commande / flags personnalisés |

## Particularités par fournisseur

### Claude Code
- Lit les transcripts JSONL depuis `~/.claude/projects/` et pilote l'état temps réel (`busy`, `needs-input`, `ready-for-review`) via hooks (`~/.purplemux/hooks.json`).
- Suit les quotas 5h/7j via `~/.purplemux/statusline.sh`.
- Prend en charge la reprise en 1 clic, la reprise automatique au redémarrage du serveur et `--dangerously-skip-permissions` lorsque **Ignorer les vérifications de permission** est activé.

### OpenAI Codex
- Lit `~/.codex/sessions/` et suit les limites de débit intégrées.
- Passe `--yolo` lorsque **Ignorer les vérifications de permission** est activé.
- Peut se rattacher directement aux sessions tmux Codex partagées de **GPTWork** (`GPTWORK_CODEX_TUI_TRANSPORT=tmux`) via les manifestes `pt-gptwork-*` sans lancer un second processus — fermer un onglet partagé ne tue jamais la session de GPTWork.

### Gemini (`agy`)
- Panneaux natifs `agy-cli` avec timeline JSONL en direct, liste des sessions par espace (`/api/agy/sessions`) et hooks de statut (`agy-hook.sh`).
- Affiche les barres de quota 5h/7j dans la barre latérale en lisant `~/.cache/antigravity-quota-gauge/latest.json`.
- Intégré dans `/stats`, **Git Help Agent**, les **Rapports quotidiens IA**, **Ignorer les vérifications de permission** (`--dangerously-skip-permissions`) et le raccourci rapide <kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>.

### Pi & Oh My Pi (`omp`)
- Panneaux dédiés lisant `~/.pi/` et `~/.omp/` avec diffusion timeline, lancement `--resume` / `--session` et suivi en direct des changements `/resume` dans la TUI via le hook `session_before_switch`.

## Profils CLI configurables

Plutôt que de retaper les mêmes options, modèles ou consignes à chaque nouvel onglet, créez des **Profils CLI** dans **Paramètres (<kbd>⌘,</kbd>) → Profils CLI**.

Les profils sont stockés dans `~/.purplemux/cli-profiles.json`.

### Champs d'un profil

| Champ | Description |
|---|---|
| **Nom du profil** | Libellé affiché dans le menu **+**, sur mobile et dans **Lancer une session** (60 caractères max) |
| **Fournisseur de base** | `claude`, `codex`, `agy` (Gemini), `pi`, `omp` ou `custom` |
| **Options supplémentaires** *(fournisseurs intégrés)* | Ajoutées à la commande du fournisseur (ex. `--model opus`, `--sandbox workspace-write`) |
| **Commande complète** *(pour `custom`)* | Commande shell complète exécutée dans un onglet terminal (une seule ligne, obligatoire pour `custom`) |
| **Prompt par défaut** *(optionnel)* | Pré-rempli comme prompt initial dans **Lancer une session** |
| **Worktree Git par défaut** | Active automatiquement l'isolation sur worktree Git lors de la sélection du profil |
| **Interrupteur Actif** | Masque ou affiche le profil dans les menus de lancement sans le supprimer |

### Modèles de départ & exemples

Dans **Paramètres → Profils CLI**, cliquez sur l'un des **Modèles de départ** (**Claude Plan**, **Gemini Fast (Worktree)**, **Codex Review**, **OpenCode**, **Aider (Worktree)**) pour pré-remplir le formulaire et l'ajuster avant enregistrement.

## Recherche globale multi-agents dans les sessions

Dans la vue combinée **Sessions d'agents** (`AgentSessionListView`), filtrez par fournisseur (**Claude**, **Codex**, **Pi**, **Gemini**) et utilisez le champ de recherche pour filtrer en temps réel par message initial, identifiant de session ou nom d'agent.

{% call callout('tip', 'Lancement en 1 clic ou via Lancer une session') %}
Les profils activés apparaissent directement dans le menu **+** pour démarrer en 1 clic, ainsi que dans la liste cible de **Lancer une session…** pour ajuster le prompt ou la branche avant lancement.
{% endcall %}

## Pour aller plus loin

- **[Mode terminal & chat (timeline)](/agentmux/fr/docs/live-session-view/)** — basculer entre timeline, terminal, vue côte à côte et diff.
- **[Worktrees Git & lancement](/agentmux/fr/docs/worktrees-launch/)** — exécuter n'importe quel agent ou profil sur une branche isolée.
- **[Guide complet des paramètres](/agentmux/fr/docs/settings-reference/)** — configurer le contournement des permissions et les agents par défaut.
