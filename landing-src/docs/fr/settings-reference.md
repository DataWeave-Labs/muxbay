---
title: Guide complet des paramètres
description: Référence de tous les onglets et options des Paramètres (⌘, / Ctrl+,) — Général, Apparence, Terminal, Agent, Profils CLI, Notifications, Éditeur, Auth, Tailscale, Prompts rapides, Barre latérale et Système.
eyebrow: Personnalisation
permalink: /fr/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

Ouvrez les **Paramètres** à tout moment avec <kbd>⌘,</kbd> (macOS) ou <kbd>Ctrl+,</kbd> (Linux/Windows), ou via l'icône d'engrenage de la barre latérale. Les réglages sont regroupés en **12 onglets** et enregistrés localement dans `~/.purplemux/config.json` (ainsi que dans des fichiers JSON dédiés pour les profils, prompts et liens).

## 1. Général

- **Langue** — change l'interface et la langue des rapports quotidiens IA parmi **11 langues** : English, 한국어, 日本語, 中文（简体）, 中文（繁體）, Español, Français, Deutsch, Português (BR), Русский, Türkçe.
- **Thème** — **Clair**, **Sombre** ou **Système** (synchronisé avec le thème natif macOS sous Electron).
- **Taille de police** — **Normal**, **Grand** ou **Très grand**.
- **Interligne** — **Serré**, **Normal**, **Aéré** ou **Personnalisé** (valeur numérique libre).
- **Raccourcis clavier** — bouton d'accès direct à l'aide-mémoire et à la personnalisation des raccourcis.
- **Version** — affiche la version d'`agentmux` et le hash de commit courant.

## 2. Apparence

- **CSS personnalisé** — éditeur CSS en direct appliqué à toute l'interface avec boutons **Appliquer** et **Réinitialiser**.
- **Variables CSS disponibles** — liste dépliable classée par groupes (**Surface**, **Text**, **Interactive**, **Border**, **Palette**, **Semantic** : `--background`, `--sidebar`, `--primary`, `--ui-purple`, `--positive`, `--claude-active`, etc.).

Voir [CSS personnalisé](/agentmux/fr/docs/custom-css/) pour des exemples.

## 3. Terminal

- **Thème du terminal** — grilles distinctes pour les thèmes **Sombre** et **Clair** d'`xterm.js` (Catppuccin, Dracula, Tokyo Night, GitHub Light, etc.), basculant automatiquement avec le thème de l'app.
- **Barre de touches tactile (mobile)** — contrôle l'affichage de la barre d'aide au-dessus du clavier virtuel (`Esc`, `Tab`, `Ctrl`, flèches, `Coller`) : **Auto** (appareils tactiles uniquement), **Toujours** ou **Jamais**.

## 4. Agent

Pilote les options par défaut des onglets d'agents IA :

- **Ignorer les vérifications de permission** — ajoute `--dangerously-skip-permissions` pour **Claude** et **Gemini (`agy`)**, et `--yolo` pour **Codex**. À activer uniquement sur des dépôts de confiance.
- **Afficher le terminal avec l'agent** — **Activé**, ouvre les onglets d'agent avec la vue Chat/Timeline et le terminal brut **côte à côte** ; **Désactivé**, la vue Chat/Timeline occupe tout le volet par défaut (vous pouvez toujours basculer de mode manuellement).
- **Agent d'aide Git** — choisit le fournisseur (**Claude**, **Codex** ou **Gemini**) qui reçoit le contexte lorsque vous cliquez sur **Ask Agent** après un échec de sync Git.
- **Agent de rapport quotidien** — choisit le fournisseur (**Claude**, **Codex** ou **Gemini**) utilisé pour générer les résumés dans **Notes**.

## 5. Profils CLI

Créez, modifiez, activez/désactivez ou supprimez vos préréglages stockés dans `~/.purplemux/cli-profiles.json` :

- Sélectionnez un **Fournisseur de base** (`claude`, `codex`, `agy`, `pi`, `omp` ou `custom`), ajoutez des options CLI ou une commande complète, définissez un **Prompt par défaut** et activez **Worktree Git par défaut**.
- Les profils activés apparaissent dans le menu **+** et dans le dialogue **Lancer une session**.

Voir [Agents supportés & profils CLI](/agentmux/fr/docs/agents-cli-profiles/).

## 6. Notifications

- **Activer les notifications Web Push** — abonne le navigateur/PWA courant (nécessite HTTPS ou `localhost`). Affiche un avertissement si la permission navigateur est refusée ou non supportée.
- **Appareils enregistrés** — liste les appareils abonnés par plateforme (`Apple`, `Chrome / Android`, `Firefox`, `Windows`), identifie **Cet appareil** et permet de révoquer les anciens abonnements.
- **Toasts de fin de tâche** — active/désactive les notifications toast dans l'interface lorsqu'un agent termine, ajuste la **Durée** (`1–60` secondes) et règle indépendamment les positions **Desktop** et **Mobile**.

## 7. Éditeur

Configure le bouton **Ouvrir dans l'éditeur** des espaces de travail et du panneau diff :

- **Préréglages** : **Désactivé**, **VS Code**, **Cursor**, **code-server** ou **Personnalisé**.
- **code-server** : saisissez votre URL HTTP/HTTPS (ajoute `?folder=...`).
- **Modèle personnalisé** : modèle d'URL/URI utilisant `{folder}` ou `{folderEncoded}` (ex. `myeditor://open?path={folderEncoded}`), avec aperçu en direct.

## 8. Auth

- **Changer le mot de passe** — définit ou met à jour le mot de passe de connexion (haché avec `scrypt` dans `~/.purplemux/config.json`), avec bouton dé pour générer un mot de passe hexadécimal de 8 caractères.
- Un redémarrage du serveur/de l'app est requis après modification. En cas d'oubli, supprimez `~/.purplemux/config.json` et redémarrez.

## 9. Tailscale

- Affiche l'état d'installation/connexion Tailscale et gère l'exposition HTTPS distante via Tailscale Serve (`tailscale serve --bg 8022`). Voir [Accès Tailscale](/agentmux/fr/docs/tailscale/).

## 10. Prompts rapides

- Gère les boutons d'accès rapide au-dessus du champ de saisie Chat/Timeline (`~/.purplemux/quick-prompts.json`) : glisser-déposer pour réordonner, activer/masquer les prompts intégrés (**Commit**, **Simplify**), créer/modifier/supprimer des prompts multi-lignes ou réinitialiser.

## 11. Éléments de barre latérale

- Personnalise les raccourcis en bas de la barre latérale (`~/.purplemux/sidebar-items.json`) : réordonner par glisser-déposer, masquer les éléments intégrés ou ajouter vos propres URL avec sélecteur d'icônes `lucide-react`.

## 12. Système

- **Accès réseau** — politique d'écoute : **Localhost uniquement** (`127.0.0.1`), **Tailscale** ou **Toutes les interfaces** (`0.0.0.0`). Verrouillé si la variable d'environnement `HOST` est définie ; quitter `localhost` demande un redémarrage.
- **Démarrer le serveur à la connexion** *(app Electron macOS uniquement)* — installe et pilote le LaunchAgent `com.purplemux.server`.
- **Afficher les ressources système** *(app Electron uniquement)* — affiche les indicateurs CPU/RAM.
- **Images attachées** — **Nettoyer maintenant** supprime immédiatement toutes les images uploadées dans `~/.purplemux/uploads/` (un nettoyage automatique supprime aussi celles de plus de 24h au démarrage).
- **Réinitialiser le serveur tmux** — action destructive (**Réinitialiser**) qui réinitialise l'état du serveur tmux isolé `purple` via `/reset`.

## Pour aller plus loin

- **[Barre latérale & options d'agents](/agentmux/fr/docs/sidebar-options/)** — détails sur les prompts rapides, liens latéraux et options CLI.
- **[Répertoire de données](/agentmux/fr/docs/data-directory/)** — tous les fichiers JSON correspondants sous `~/.purplemux/`.
- **[Sécurité & auth](/agentmux/fr/docs/security-auth/)** — hachage scrypt, `x-pmux-token` et exposition réseau sécurisée.
