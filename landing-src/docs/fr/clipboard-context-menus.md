---
title: Copier-coller & menus contextuels
description: Fonctionnement du presse-papiers en HTTPS et HTTP (LAN/Tailscale), repli OSC 52, dialogue Coller & Envoyer, menus contextuels terminal/onglet et boutons de copie.
eyebrow: Espaces de travail & terminal
permalink: /fr/docs/clipboard-context-menus/index.html
---
{% from "docs/callouts.njk" import callout %}

Copier ou coller dans un terminal web pose souvent problème sur une connexion HTTP non chiffrée (IP locale LAN ou adresse Tailscale sans HTTPS). **agentmux** gère le presse-papiers, la sélection terminal et les menus contextuels pour que le copier-coller reste fiable sur ordinateur comme sur mobile sans jamais perdre le focus du terminal.

## Raccourcis clavier

| Action | macOS | Linux / Windows | Notes |
|---|---|---|---|
| Copier la sélection du terminal | <kbd>⌘C</kbd> | <kbd>Ctrl+Shift+C</kbd> | Copie la sélection active ; n'envoie `SIGINT` que si rien n'est sélectionné |
| Coller dans le terminal | <kbd>⌘V</kbd> | <kbd>Ctrl+Shift+V</kbd> | Lit le presse-papiers en HTTPS ; ouvre le dialogue Coller en HTTP si bloqué |
| Effacer le buffer visible | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> | Efface l'affichage uniquement ; le shell continue de tourner |
| Coller depuis le dialogue | <kbd>⌘Enter</kbd> | <kbd>Ctrl+Enter</kbd> | Insère le texte sans valider Entrée dans le shell |

## HTTPS vs HTTP simple (LAN / Tailscale)

Les navigateurs restreignent `navigator.clipboard.readText()` et `writeText()` asynchrone aux origines sécurisées (`https://` ou `http://localhost`).

- **Copie (`src/lib/clipboard.ts`)** : En origine sécurisée, agentmux utilise `navigator.clipboard.writeText()`. En HTTP simple (par ex. `http://192.168.x.x:8022`), il bascule de manière synchrone sur un `<textarea>` masqué + `document.execCommand('copy')` **avant tout `await`** afin de préserver l'activation utilisateur, puis restaure immédiatement le focus sur le terminal.
- **Collage** : Quand `navigator.clipboard.readText()` est indisponible ou refusé, cliquer sur **Coller** (ou presser <kbd>Ctrl+Shift+V</kbd>) ouvre automatiquement le **dialogue de collage**.

{% call callout('tip', 'Expérience optimale via Tailscale') %}
Utiliser [Tailscale Serve](/agentmux/fr/docs/tailscale/) fournit un HTTPS automatique (`https://<machine>.<tailnet>.ts.net`), débloquant le presse-papiers asynchrone natif et les notifications Web Push.
{% endcall %}

## Le dialogue Coller (Coller vs Coller & Envoyer)

Dès que la lecture directe du presse-papiers est bloquée — ou lorsque vous cliquez sur le bouton **Coller** de la barre d'outils — **agentmux** ouvre le dialogue de collage (`TerminalPasteDialog`) :

- **Coller** (<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>) — insère proprement le texte dans le shell via *bracketed paste* (`pasteTerminalText`) sans appuyer sur Entrée. Idéal pour relire ou éditer une commande multi-lignes.
- **Coller & Envoyer** — insère le texte et ajoute un retour chariot pour exécuter immédiatement la commande ou envoyer le prompt.

Sur écran tactile, un bouton compact **Coller** est affiché dans la barre d'outils du terminal pour coller facilement sur mobile.

## Repli OSC 52

Les outils exécutés dans tmux (`vim`, `neovim`, `less` configurés avec OSC 52) émettent des séquences d'échappement lors d'une copie. agentmux mémorise le dernier texte OSC 52 par volet :

- Un toast de notification propose de le copier en un clic si le navigateur a bloqué l'écriture en arrière-plan.
- Dans le menu contextuel du terminal, si aucun texte n'est sélectionné dans xterm.js, l'entrée **Copier** devient **Copier la dernière sélection** et copie le dernier tampon OSC 52.

## Menu contextuel du terminal (clic droit)

Un clic droit dans n'importe quel terminal ouvre le menu contextuel dédié (sans déclencher le mode souris de tmux ni effacer votre sélection xterm.js) :

| Entrée | Raccourci | Action |
|---|---|---|
| **Copier** / **Copier la dernière sélection** | <kbd>⌘C</kbd> / <kbd>Ctrl+Shift+C</kbd> | Copie la sélection active ou le dernier tampon OSC 52 |
| **Coller** | <kbd>⌘V</kbd> / <kbd>Ctrl+Shift+V</kbd> | Colle depuis le presse-papiers ou ouvre le dialogue de collage |
| **Tout sélectionner** | — | Sélectionne tout l'historique xterm.js |
| **Copier la sortie…** | — | Ouvre le tiroir de capture défilant pour inspecter ou copier de longues sorties |
| **Effacer** | <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | Efface la vue courante du terminal |

{% call callout('note', 'Accéder au menu natif du navigateur') %}
Maintenez <kbd>Shift</kbd> lors du clic droit (<kbd>Shift+Clic droit</kbd>) dans un terminal pour contourner le menu personnalisé et afficher le menu contextuel natif du navigateur (Inspecter, Traduire, etc.).
{% endcall %}

## Menu contextuel d'onglet

Un clic droit sur n'importe quel onglet de la barre d'onglets donne accès aux actions suivantes :

- **Renommer** — renommage rapide en ligne du titre de l'onglet.
- **Copier la sortie du terminal…** — ouvre le tiroir de capture de la sortie du terminal.
- **Copier le chemin du worktree** — copie le chemin complet d'un onglet sur worktree Git isolé (`~/.purplemux/worktrees/`).
- **Déplacer vers l'espace de travail** — sous-menu listant les autres espaces ; déplace l'onglet actif en conservant la session via `tmux rename-session`.
- **Fermer** / **Fermer les autres onglets** — ferme l'onglet (avec contrôle des fichiers modifiés pour un worktree) ou les onglets voisins du volet.

## Boutons de copie en mode Chat / Timeline

En mode **Chat / Timeline**, chaque bloc de code et message assistant dispose d'un bouton **Copier** accessible en un clic utilisant le même helper HTTPS/HTTP, garantissant une copie fiable sur réseau local ou Tailscale.

## Pour aller plus loin

- **[Onglets, volets & glisser-déposer](/agentmux/fr/docs/tabs-panes/)** — réordonner les onglets et les glisser entre espaces de travail.
- **[Worktrees Git & lancement](/agentmux/fr/docs/worktrees-launch/)** — copier les chemins de worktree et lancer avec un prompt initial.
- **[Accès Tailscale](/agentmux/fr/docs/tailscale/)** — activer le HTTPS automatique pour un presse-papiers natif transparent.
