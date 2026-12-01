<div align="center">

<img src="docs/images/banner.svg" alt="muxbay — Espace de travail tmux multi-agents" width="100%" />

<h3>Exécutez Claude Code, Codex, Gemini (<code>agy</code>), Pi et vos CLI personnalisés côte à côte — persistants, diffusés en direct et accessibles depuis n'importe quel appareil.</h3>

<p>
  <a href="https://www.npmjs.com/package/muxbay"><img alt="Version npm" src="https://img.shields.io/npm/v/muxbay?style=flat-square&logo=npm&color=cb3837" /></a>
  <a href="https://github.com/DataWeave-Labs/muxbay/actions/workflows/ci.yml"><img alt="Statut CI" src="https://img.shields.io/github/actions/workflow/status/DataWeave-Labs/muxbay/ci.yml?branch=main&style=flat-square&label=CI" /></a>
  <a href="https://github.com/DataWeave-Labs/muxbay/releases/latest"><img alt="Dernière version" src="https://img.shields.io/github/v/release/DataWeave-Labs/muxbay?style=flat-square&color=7c3aed" /></a>
  <a href="https://dataweave-labs.github.io/muxbay/fr/"><img alt="Site web" src="https://img.shields.io/badge/Site-dataweave--labs.github.io%2Fmuxbay-0ea5e9?style=flat-square&logo=githubpages&logoColor=white" /></a>
  <a href="https://github.com/DataWeave-Labs/muxbay/stargazers"><img alt="Étoiles GitHub" src="https://img.shields.io/github/stars/DataWeave-Labs/muxbay?style=flat-square&color=f59e0b" /></a>
  <img alt="Plateforme macOS | Linux" src="https://img.shields.io/badge/Plateforme-macOS%20%7C%20Linux-0f172a?style=flat-square&logo=apple&logoColor=white" />
  <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-3fb7a3?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img alt="tmux -L purple" src="https://img.shields.io/badge/tmux--L-purple-1bb91f?style=flat-square&logo=tmux&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Next.js%2016-3178c6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="11 Langues" src="https://img.shields.io/badge/i18n-11%20Langues-7c3aed?style=flat-square" />
  <a href="LICENSE"><img alt="Licence MIT" src="https://img.shields.io/badge/Licence-MIT-b39dff?style=flat-square" /></a>
</p>

<p>
  <a href="#-fonctionnalités">Fonctionnalités</a> ·
  <a href="#-agents-pris-en-charge">Agents</a> ·
  <a href="#-démarrage-rapide">Démarrage rapide</a> ·
  <a href="#-cli-et-raccourcis">CLI &amp; Raccourcis</a> ·
  <a href="#-architecture">Architecture</a> ·
  <a href="#-documentation">Docs</a> ·
  <a href="#-sécurité">Sécurité</a> ·
  <a href="#-soutenir-le-projet">Soutenir</a> ·
  <a href="#-licence">Licence</a>
</p>

<p>
  <a href="README.md">English</a> · <strong>Français</strong> · <a href="README.zh-CN.md">简体中文</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://dataweave-labs.github.io/muxbay/">🌐 Vitrine &amp; Docs</a>
</p>

</div>

---

**`muxbay`** transforme votre navigateur, votre app desktop macOS ou votre téléphone en poste de pilotage d'ingénierie multi-agents. Chaque session vit dans un serveur `tmux -L purple` isolé, diffuse sa progression dans une timeline structurée, tourne sur son propre worktree Git si besoin et reste intacte d'un appareil ou d'une reconnexion à l'autre.

> ⚡ **Démarrer en une commande (sans rien cloner ni compiler)** — nécessite Node.js 20+ &amp; `tmux` :
> ```bash
> npx muxbay@latest
> # ou via Homebrew sur macOS : brew install byackee/tap/muxbay
> # ou installation globale : npm install -g muxbay
> ```

<table>
  <tr>
    <td width="72%" valign="top">
      <img src="docs/images/demo.gif" alt="Démo animée de l'espace de travail desktop muxbay" width="100%" />
      <p align="center"><sub><strong>Espace de travail desktop</strong> — terminaux fractionnés, timelines d'agents en direct, jauges de quota en barre latérale et diff Git</sub></p>
    </td>
    <td width="28%" valign="top">
      <img src="docs/images/screenshot-mobile.png" alt="PWA mobile muxbay" width="100%" />
      <p align="center"><sub><strong>PWA mobile</strong> — terminal complet, timeline et alertes push</sub></p>
    </td>
  </tr>
</table>

## ✨ Fonctionnalités

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>🤖 Poste de pilotage multi-agents</h4>
      Exécutez <strong>Claude Code</strong>, <strong>Codex</strong>, <strong>Gemini (<code>agy</code>)</strong>, <strong>Pi</strong>, <strong>Oh My Pi (<code>omp</code>)</strong> et des CLI personnalisés côte à côte avec un état déterministe en temps réel (<code>busy</code>, <code>needs-input</code>, <code>ready-for-review</code>).
    </td>
    <td width="50%" valign="top">
      <h4>✨ Prise en charge native de Gemini (<code>agy</code>)</h4>
      Panneaux dédiés <code>agy-cli</code>, timeline de transcription en direct, sessions par espace de travail, barres de quota 5h/7j dans la barre latérale, analytiques <code>/stats</code>, Git Help Agent, rapports quotidiens, bascule rapide <code>⌘⇧G</code> et <code>--dangerously-skip-permissions</code>.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🌿 Worktrees Git isolés par onglet</h4>
      Lancez des onglets d'agents dans des branches isolées sous <code>~/.purplemux/worktrees/</code> avec sélecteur de branche de base, badge <code>GitBranch</code>, copie du chemin en un clic et dialogue de nettoyage avec vérification des modifications non commitées à la fermeture.
    </td>
    <td valign="top">
      <h4>🚀 Dialogue de lancement et prompt initial</h4>
      Conservez chaque lancement rapide en 1 clic ou ouvrez le dialogue unifié de lancement avec un prompt initial facultatif — envoyé proprement côté serveur dès que <code>cliState === 'idle'</code> (après les invites de confiance).
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🧩 Profils CLI configurables</h4>
      Enregistrez des préréglages de commandes réutilisables (<code>baseProvider</code>, <code>command</code>, <code>defaultPrompt</code>, <code>defaultWorktree</code>) dans <code>~/.purplemux/cli-profiles.json</code>, modifiez-les dans <strong>Settings → CLI Profiles</strong> et lancez-les en un clic.
    </td>
    <td valign="top">
      <h4>🔀 Glisser-déposer inter-espaces</h4>
      Glissez n'importe quel onglet directement sur un autre espace de travail dans la barre latérale — ou clic droit → <strong>Move to workspace</strong> — tout en gardant la session active via <code>tmux rename-session</code>.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🧹 Gestion des sessions tmux orphelines</h4>
      L'onglet <strong>SESSIONS</strong> de la barre latérale signale les sessions non attachées sur le socket <code>purple</code> avec un badge ambre et permet d'<strong>Attacher</strong>, <strong>Tuer</strong> ou <strong>Tout nettoyer</strong> (avec protection <code>409</code> sur les onglets actifs).
    </td>
    <td valign="top">
      <h4>📋 Presse-papiers distant et menus contextuels</h4>
      Menus contextuels sur les terminaux (<code>Shift+Clic droit</code> conserve le menu natif) et onglets, repli de copie HTTP LAN/Tailscale préservant le focus, toast OSC 52, fenêtre <strong>Coller / Coller &amp; Envoyer</strong> et boutons de copie sur les blocs de code.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>📊 Timeline en direct, quotas et <code>/stats</code></h4>
      Tours de conversation structurés, appels d'outils, demandes d'autorisation, comptes à rebours 5h/7j et <code>/stats</code> multi-fournisseurs (Claude + Codex + Gemini) avec déduplication inter-fichiers et KPIs <strong>Est. API Value</strong>.
    </td>
    <td valign="top">
      <h4>📱 PWA mobile, Web Push et diff Git</h4>
      PWA installable avec alertes Web Push, synchronisation multi-appareils, 11 langues, diff/historique/sync Git côte à côte avec Ask Agent en 1 clic, plus un panneau d'aperçu web intégré sous Electron.
    </td>
  </tr>
</table>

> [!TIP]
> **Pourquoi `muxbay` plutôt que le contrôle à distance mono-session ?** Les outils officiels ne gèrent qu'une session à la fois. `muxbay` orchestre plusieurs agents concurrents sur des branches Git et des espaces de travail parallèles, adossés à des sessions `tmux` persistantes et des notifications push.

## 🤖 Agents pris en charge

| Agent | Timeline en direct | Quotas 5h / 7j | Reprise de session | Worktrees Git | Prompt initial | Option sans confirmation |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline | ✅ 1-clic &amp; auto | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ Intégré | ✅ Liste &amp; GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ Transcript JSONL | ✅ `antigravity-quota-gauge` | ✅ Liste &amp; `⌘⇧G` | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` &amp; TUI | ✅ | ✅ | — |
| **Profils personnalisés** | Terminal (ou UI de base) | Via `baseProvider` | Via commande | ✅ Par défaut (optionnel) | ✅ `defaultPrompt` | Commande personnalisée |

## 🧰 Prérequis

| | Prérequis | Notes |
|---|---|---|
| 💻 **Système d'exploitation** | **macOS 13+** ou **Linux** | Windows n'est pas pris en charge (nécessite PTY POSIX + tmux) |
| 🛠️ **Runtime** | **[Node.js](https://nodejs.org/) 20+** | Compilé et testé avec `pnpm@11.5.2` |
| 🖥️ **Multiplexeur** | **[tmux](https://github.com/tmux/tmux)** | Tourne isolé sur `-L purple` (ne modifie pas `~/.tmux.conf`) |
| 🤖 **CLI d'agents** | Au moins un CLI installé | Claude Code, Codex, Gemini (`agy`), Pi ou `omp` |
| 🌐 **Extras optionnels** | Tailscale, Electron, `antigravity-quota-gauge` | Tailscale pour HTTPS externe ; fichier quota Gemini dans `~/.cache/antigravity-quota-gauge/latest.json` |

| Plateforme | Interface Web &amp; Serveur | App Desktop (Electron) | PWA mobile / Web Push |
|---|---|---|---|
| **macOS** (Apple Silicon / Intel) | ✅ | ✅ | ✅ |
| **Linux** (Ubuntu, Debian, Kali, Arch…) | ✅ | ❌ | ✅ |
| **Windows** | ❌ | ❌ | ❌ (connexion distante comme client) |

## 🚀 Démarrage rapide

### 1. Lancer via npx (le plus rapide)

```bash
npx muxbay@latest
```

> [!TIP]
> Ou installez globalement avec `npm install -g muxbay` (expose `muxbay`, `agentmux`, `purplemux` et `pmux`).

<details>
<summary>🛠️ Ou cloner, compiler et lancer depuis les sources</summary>

```bash
git clone https://github.com/DataWeave-Labs/muxbay.git
cd muxbay
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

> [!TIP]
> Pour développer ? Utilisez `pnpm dev` pour profiter du rechargement à chaud Next.js + WebSocket sur le port `8022`.

</details>

### 2. Ouvrir le tableau de bord

| Interface | URL | Notes |
|---|---|---|
| 🖥️ **Tableau de bord** | <http://localhost:8022> | Crée votre mot de passe scrypt à la première visite |
| 📊 **Analytiques d'usage** | <http://localhost:8022/stats> | Détail des tokens, quotas 5h/7j et rapports quotidiens IA |
| 🩺 **Vérification de santé** | <http://localhost:8022/api/health> | Retourne `{"app":"muxbay","version":"0.4.5"}` |

> [!IMPORTANT]
> Lors de l'installation initiale (ou sous **Settings → Agent**), vous pouvez activer **Skip Permission Checks** pour passer automatiquement `--dangerously-skip-permissions` à **Claude** et **Gemini (`agy`)**, et `--yolo` à **Codex**. N'activez cette option que sur des dépôts de confiance.

<details>
<summary>📦 Installer les CLI d'agents optionnels (Claude Code, Codex, Gemini, Pi)</summary>

```bash
# Claude Code
curl -fsSL https://claude.ai/install.sh | bash
# ou sur macOS
brew install --cask claude-code@latest

# OpenAI Codex CLI
npm i -g @openai/codex
# ou sur macOS
brew install --cask codex
```

Gemini (`agy`), Pi (`pi`) et Oh My Pi (`omp`) sont détectés automatiquement lorsqu'ils sont présents dans votre `PATH`.

</details>

## ⌨️ CLI et raccourcis

`muxbay`, `purplemux` et `pmux` pointent tous vers `./bin/purplemux.js` pour la rétrocompatibilité.

```bash
muxbay tab create -w WS -t claude-code -n "refactor auth"
muxbay tab create -w WS -t codex-cli -n "fix tests"
muxbay tab create -w WS -t agy-cli -n "gemini task"
muxbay tab create -w WS -t agent-sessions
muxbay service install --port 8022
```

> Définissez également un fichier `muxbay.json` / `.muxbay.json` (`worktree.copyFiles` et `worktree.postCreate`) pour copier `.env.local` et exécuter un hook d'initialisation dans chaque nouveau worktree Git, ou utilisez la **file d'attente des prompts** quand l'agent travaille, la **dictée vocale 🎙️** et le **clic droit onglet → Handoff to…** entre agents.

| Raccourci / Geste | Action |
|---|---|
| `⌘⇧G` / `Ctrl+Shift+G` | Basculer vers ou lancer **Gemini (`agy`)** dans l'onglet actif |
| `⌘C` / `Ctrl+Shift+C` | Copier la sélection du terminal (avec repli HTTP non-HTTPS préservant le focus) |
| `Ctrl+Shift+V` | Coller dans le terminal via dialogue compatible HTTP / lecture du presse-papiers |
| `Clic droit` (terminal) | Menu contextuel du terminal (*Copier*, *Coller*, *Tout sélectionner*, *Copier la sortie…*, *Effacer*) |
| `Shift+Clic droit` (terminal) | Menu contextuel natif du navigateur |
| `Clic droit` (onglet) / `Glisser → Barre latérale` | **Renommer**, **Handoff to…**, **Déplacer vers un espace**, **Copier la sortie du terminal…**, **Fermer** |

## 🌐 Accès distant

Utilisez **Tailscale Serve** pour obtenir instantanément un accès HTTPS chiffré par WireGuard avec certificats automatiques (requis par les navigateurs pour Web Push et le presse-papiers asynchrone natif) :

```bash
tailscale serve --bg 8022
```

Accédez à votre espace de travail depuis n'importe quel téléphone ou ordinateur portable sur `https://<machine>.<tailnet>.ts.net`. Coupez l'exposition à tout moment avec :

```bash
tailscale serve --bg off 8022
```

### Sessions Codex GPTWork partagées

`muxbay` peut s'attacher directement à un runtime Codex lancé par GPTWork sans démarrer de second processus. Activez le transport tmux dans GPTWork (`GPTWORK_CODEX_TUI_TRANSPORT=tmux`) : les deux outils partagent `tmux -L purple` via les manifestes `pt-gptwork-*` et un verrou d'écriture sérialisé sur le système de fichiers. Fermer un onglet partagé ne tue jamais la session tmux de GPTWork. Voir [docs/SHARED-CODEX.md](docs/SHARED-CODEX.md).

## 🏗️ Architecture

```mermaid
flowchart TB
    Client["Navigateur / PWA mobile / Electron<br/>(xterm.js · Timeline · État · Synchro multi-appareils)"]
    Server["Serveur Node.js :8022<br/>(dist/server.js + Next.js standalone)"]
    Pty["node-pty<br/>WS binaire + contre-pression"]
    Watch["JSONL Watcher<br/>Transcriptions en direct &amp; /stats v4"]
    Status["StatusManager<br/>Hooks + arbre de processus + file de prompts"]
    Git["Git &amp; Worktrees<br/>Diff · Synchro · Profils CLI"]
    Tmux["tmux -L purple<br/>pt-ws-* · Détection orphelins · rename-session"]
    Agents["CLI d'agents<br/>Claude · Codex · Gemini (agy) · Pi / omp · Personnalisés"]

    Client <-->|"WS /api/terminal · /timeline · /status · /sync"| Server
    Server --> Pty
    Server --> Watch
    Server --> Status
    Server --> Git
    Pty --> Tmux
    Tmux --> Agents
    Watch -.->|"lit les journaux"| Agents
    Status -.->|"HTTP /api/status/hook"| Agents
```

- **E/S Terminal &amp; Persistance** — `xterm.js` diffuse via des WebSockets binaires (`MSG_STDIN`, `MSG_STDOUT`, `MSG_RESIZE`, `MSG_HEARTBEAT`, `MSG_WEB_STDIN`) avec contrôle de flux (`1MB` pause / `256KB` reprise) vers `tmux -L purple`.
- **État de travail déterministe** — Les hooks (`SessionStart`, `UserPromptSubmit`, `Notification`, `Stop`, `PreCompact`) pilotent `deriveStateFromEvent` de façon monotone, empêchant les sondages obsolètes d'écraser des tours plus récents.
- **Compatibilité des données** — Tout l'état persistant reste dans **`~/.purplemux/`** (écritures atomiques `0600` `tmp → rename`) afin que les installations existantes se mettent à jour proprement sans aucune migration de données.

> [!NOTE]
> **Estimations « Est. API Value » de `/stats`** : Les cartes d'usage de `/stats` affichent **Est. API Value** — des comptages de tokens évalués aux tarifs API publics pour comparer Claude, Codex et Gemini. Si vous utilisez un abonnement forfaitaire, cela estime la consommation API équivalente et non votre facture mensuelle.

<details>
<summary>🗂️ Contenu de <code>~/.purplemux/</code> (résumé complet de l'état d'exécution)</summary>

| Chemin | Description |
|---|---|
| `config.json` | Mot de passe haché par scrypt, secret HMAC, préférences UI/terminal/éditeur, `dangerouslySkipPermissions` |
| `workspaces.json` | Index des espaces de travail, espace actif, état de la barre latérale |
| `workspaces/{wsId}/layout.json` | Arbre récursif de panneaux/onglets (`worktree`, `profileId`, `agentState`, `cliState`) |
| `cli-profiles.json` | Profils CLI personnalisés gérés dans **Settings → CLI Profiles** |
| `worktrees/{repo}-{hash}/{slug}-{id}/` | Worktrees Git isolés gérés par onglet |
| `stats/` | Cache `/stats` dédupliqué (`cache.json` v4), cache de disponibilité, rapports quotidiens IA |
| `quick-prompts.json` / `sidebar-items.json` | Prompts rapides personnalisés et personnalisations de la barre latérale |
| `hooks.json`, `status-hook.sh`, `statusline.sh`, `agy-hook.sh` | Configurations et scripts de hooks d'agents générés |
| `vapid-keys.json` / `push-subscriptions.json` | Clés VAPID Web Push auto-générées et abonnements push |
| `cli-token`, `port`, `pmux.lock`, `logs/`, `uploads/` | Jeton CLI interne, fichier de port, verrou d'instance, journaux pino-roll, images téléversées |

</details>

## 📚 Documentation

| Sujet | Guides |
|---|---|
| **Guide utilisateur (11 langues)** | [docs/README.md](docs/README.md) · [Documentation complète en ligne](https://dataweave-labs.github.io/muxbay/fr/docs/) — Copier-coller, glisser-déposer, modes Terminal/Chat, worktrees, profils CLI &amp; les 12 onglets des Paramètres |
| **Notes de version** | [CHANGELOG.md](CHANGELOG.md) — Tout ce qui a été ajouté et amélioré depuis le fork de `purplemux` |
| **Architecture centrale** | [Répertoire de données (`~/.purplemux/`)](docs/DATA-DIR.md) · [Backend tmux &amp; Orphelins](docs/TMUX.md) · [États de travail &amp; Hooks](docs/STATUS.md) |
| **Exploitation &amp; Intégrations** | [Guide de déploiement (systemd &amp; LaunchAgent)](docs/DEPLOYMENT.md) · [Sessions Codex GPTWork partagées](docs/SHARED-CODEX.md) |
| **Communauté &amp; Gouvernance** | [Contribuer](CONTRIBUTING.md) · [Politique de sécurité](SECURITY.md) · [Code de conduite](CODE_OF_CONDUCT.md) |

## 🛠️ Développement

| Commande | Objectif |
|---|---|
| `pnpm dev` | Démarrer le serveur de développement Next.js + WebSocket sur `:8022` |
| `pnpm tsc --noEmit` | Lancer la vérification complète du compilateur TypeScript |
| `pnpm lint` | Lancer ESLint sur l'ensemble du code |
| `pnpm test` | Exécuter la suite de tests unitaires Vitest |
| `pnpm build` | Compiler le bundle de production (`next build` → `post-build.js` → `tsup`) |

<details>
<summary>🪵 Journaux de débogage avec <code>LOG_LEVEL</code> et <code>LOG_LEVELS</code></summary>

```bash
# Niveau global des journaux (trace | debug | info | warn | error | fatal)
LOG_LEVEL=debug pnpm dev

# Filtrage par module
LOG_LEVELS=hooks=debug pnpm dev
LOG_LEVELS=hooks=debug,status=warn,tmux=trace pnpm dev
```

</details>

## 🔒 Sécurité

- 🔑 **Authentification locale robuste** — Les mots de passe sont hachés avec `scrypt` dans `~/.purplemux/config.json` (`0600`). Supprimez `config.json` et redémarrez pour réinitialiser l'accueil.
- 🛡️ **Hooks internes authentifiés par jeton** — Les API locales de hooks et de CLI valident l'en-tête `x-pmux-token` sur 32 octets via `timingSafeEqual`.
- 🔐 **HTTPS pour l'accès distant** — Placez toujours **Tailscale Serve** ou **Nginx / Caddy** devant tout accès externe en transférant les en-têtes WebSocket `Upgrade` et `Connection`.

> [!CAUTION]
> N'exposez jamais le port `8022` en HTTP non chiffré sur l'internet public et ne commitez jamais `~/.purplemux/config.json`, `cli-token` ni `vapid-keys.json`.

## ❤️ Soutenir le projet

`muxbay` est gratuit, open source et maintenu sur mon temps libre — des soirées à dompter des sockets `tmux`, des hooks d'agents, des worktrees Git et des quotas de terminaux pour que plusieurs sessions IA restent fluides sur ordinateur comme sur mobile. S'il vous fait gagner du temps et rend votre workflow multi-agents plus agréable, vous pouvez soutenir le travail :

- ☕ Buy me a coffee : https://buymeacoffee.com/byackee
- 🌐 Tous mes projets &amp; liens : https://byackee.github.io/
- 💎 Crypto (EVM — ETH, Base, Polygon, Arbitrum, BNB) : `0x7f57f6ad25c501deb2fcaca863264f593efe31d8`

Partager votre retour d'expérience, signaler un bug ou proposer une idée aide tout autant — chaque retour améliore `muxbay` pour la personne suivante. Merci de l'utiliser, et pour chaque geste de soutien 🙏

## 📜 Licence

`muxbay` est un fork de [`purplemux`](https://github.com/9018/purplemux) (créé à l'origine par [`subicura`](https://github.com/subicura/purplemux)) et est distribué sous la **[licence MIT](LICENSE)**.

| ✅ Autorisé | ⚠️ Condition |
|---|---|
| Utilisation commerciale et personnelle, modification, distribution et hébergement privé | Conserver les mentions de copyright et de licence MIT dans [LICENSE](LICENSE) (`subicura` &amp; `byackee`) |

Toutes les fonctionnalités post-fork d'`muxbay` — intégration Gemini (`agy`), worktrees Git isolés, envoi de prompt initial, profils CLI configurables, glisser-déposer inter-espaces, détection des sessions tmux orphelines et presse-papiers distant / menus contextuels — sont des implémentations MIT originales.

---

<div align="center">

Conçu pour les workflows terminaux multi-agents · Issu de [`9018/purplemux`](https://github.com/9018/purplemux) et [`subicura/purplemux`](https://github.com/subicura/purplemux)

⭐ Mettez une étoile à [`DataWeave-Labs/muxbay`](https://github.com/DataWeave-Labs/muxbay) si gérer plusieurs agents dans un seul espace de travail vous fait gagner du temps !

</div>
