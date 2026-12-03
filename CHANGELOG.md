# Changelog

All notable changes in **`muxbay`** since the fork from [`9018/purplemux`](https://github.com/9018/purplemux) (`4053449a`).

## v0.8.0 (2026-12-03)

- **Agent Activity, Needs-Input & Notification Reliability**:
  - **Gemini (`agy`)**: Ignored intermediate `Stop` hooks with `fullyIdle: false`, filtered out subagent/child hooks before mutating parent tab state (`isAgySubagentConversation`, `resolvePrimaryAgySessionId`), tracked open background tasks and `CANCELED` status in runtime snapshots, and added `PreToolUse` (`ask_question`) `needs-input` detection.
  - **Claude Code (`claude`)**: Updated `status-hook.sh` to forward full stdin hook payloads, hooked `PreToolUse` (`AskUserQuestion|ExitPlanMode`), `PostToolUse`, `PostToolUseFailure`, and `PermissionRequest`, ignored subagent (`agent_id`) hooks, and detected `waitingForInput` in JSONL snapshots plus `elicitation_dialog` notifications.
  - **Codex & Pi/OMP**: Mapped Codex `PreToolUse` (`request_user_input` / `ask_user_question`) to `question_prompt` (`needs-input`) with session-ownership checks, and recovered `needs-input → busy` on tool activity / `summary-update`.
  - **`StatusManager` & Client Guards**: Added a `2.5s` stop settle window with live/JSONL re-verification before emitting `ready-for-review` / Push notifications, rejected `stop` from non-active states (`idle`, `inactive`, `ready-for-review`, `cancelled`), and restricted native/toast "Task Complete" notifications to transitions from `busy` or `needs-input`.
- **Built-in Browser Local Files, Bookmarks & History**:
  - Added local artifact file viewing and rendering via scoped token endpoints, bookmarks and browsing history persistence, and browser UX enhancements.

## v0.7.0 (2026-12-02)

- **MuxBay Brand Identity ("Bay / Deep Ocean") & UI Theme Presets**:
  - Replaced the generic terminal icon with the custom **Split-Pane Mark** SVG across the app, Electron/PWA icons (`public/icon.svg`, regenerated favicons and `build-resources/icon.png`), GitHub banner, and landing showcase.
  - Introduced the **Bay Mist** (light) and **Bay Deep Ocean** (dark) color system (`oklch` slate-navy surfaces with electric cyan `--brand`), a matching `MuxBay Ocean` (`muxbay-bay`) default dark terminal theme, and **5 UI Theme Presets** (`Bay Ocean`, `Cockpit Duo`, `Obsidian`, `Emerald`, `Copper`) in **Settings → Appearance**.
- **Full UI & Ergonomics Polish**:
  - Multi-pane focus borders and wider resize handles with hover grips, tab overflow scroll fades, worktree badges, merged terminal resize/header bar, and a quick-launch card on empty panes.
  - Indented workspace groups, active pill indicators and port badges in the sidebar, contextual breadcrumb + Git branch pill + system resource pills in `ContentHeader`, and projection markers on 5h/7d rate-limit gauges.
  - Provider-tinted floating composer, language headers on timeline code blocks, status cards with tool badges on `ToolGroupItem`, sticky anchors & filterable legend on `/stats`, glassmorphic `/login`, categorized Settings sidebar, mobile workspace tab capsules, and full `prefers-reduced-motion` support.
- **Animated Tab & Sidebar Status Colors**:
  - Added status-driven tab and sidebar icon tinting/animations (`busy` blue sweep, `needs-input` amber glow, `ready-for-review` purple, `idle` green) across desktop and mobile, with a toggle in **Settings → Appearance**.
- **Orphan Tmux Session Attachment, Detach-on-Close & Tab Safety**:
  - Added attaching default-socket tmux agent sessions into workspace tabs, a **Detach** option on tab close confirmation, collapsible sidebar session sections, and reliable busy tracking for agents launched inside terminal tabs.

## v0.6.0 (2026-12-01)

- **Security Hardening & Project Trust**:
  - Defaulted server binding to `localhost`, hardened auth/password policies and WebSocket/Electron/CLI guards, and added explicit user approval & persistence for project `muxbay.json` hooks and status line commands.
- **Timeline Virtualization, Architecture & i18n Parity**:
  - Virtualized long agent timelines (`@tanstack/react-virtual`), split large workspace components, added critical unit tests and CI hardening, and reached full 11-locale parity.

## v0.5.1 (2026-12-01)

- **Mobile Key Bar Deduplication & AI Controls**:
  - Removed the duplicate top `TerminalKeyBar` on mobile terminal tabs ([`mobile-surface-view.tsx`](src/components/features/mobile/mobile-surface-view.tsx)) so only the bottom bar inside `MobileTerminalToolbar` renders (while respecting `terminalKeyBar: 'never'`).
  - Promoted high-frequency AI/terminal keys (`Esc`, `Ctrl+C`, `Shift+Tab`, `Tab`, `Space`, arrows, `/`, `Ctrl+O`) to the front of [`TERMINAL_KEYS`](src/lib/terminal-keys.ts), with `Shift` + `Tab` resolving to `\x1b[Z`.
  - Unified `MobileTerminalToolbar` onto [`TerminalKeyBar`](src/components/features/workspace/terminal-key-bar.tsx) and added left/right edge fade gradients with clickable horizontal scroll chevrons when extra keys overflow.

## v0.5.0 (2026-12-01)

- **Prompt Queue ("Queued turns")**:
  - Submitting text or attachments in `WebInputBar` while `cliState === 'busy'` queues follow-up turns FIFO per tab ([`prompt-queue.ts`](src/lib/prompt-queue.ts)), displays a compact queued strip with **Send now** and **Remove** controls, and automatically delivers the next queued prompt once the agent returns idle (never queuing on `needs-input` prompts).
- **Agent Handoff**:
  - Right-click any terminal or agent tab → **Handoff to…** (`Claude Code`, `Codex CLI`, `Gemini CLI`, `Pi`) to capture recent tmux pane output plus live Git branch, `git status`, and `git diff --stat` via [`POST /api/handoff/context`](src/pages/api/handoff/context.ts) and launch the target agent in the same directory with a pre-built handoff prompt ([`agent-handoff.ts`](src/lib/agent-handoff.ts)).
- **Project Config (`muxbay.json` / `.muxbay.json`) & Worktree Hooks**:
  - Added [`project-config.ts`](src/lib/project-config.ts) and integrated it into [`createGitWorktree`](src/lib/git-worktree.ts) to copy allowlisted relative files (`worktree.copyFiles`, with traversal and symlink-escape protection) and run optional `worktree.postCreate` setup commands inside new worktrees.
- **Voice Dictation (`SpeechRecognition`)**:
  - Added [`useSpeechInput`](src/hooks/use-speech-input.ts) and wired a progressive microphone dictation button (no SSR hydration mismatch) into `WebInputBar` and `MobileTerminalToolbar`.
- **Background Service CLI (`muxbay service`)**:
  - Added [`bin/service.js`](bin/service.js) with `muxbay service install | uninstall | restart | status` for macOS (`launchd` `com.purplemux.server`) and Linux (`systemd --user` `muxbay.service`).

## v0.4.6 (2026-12-01)

- **Mobile & iOS Safari PWA Photo/File Uploads**:
  - Added a native `<label>` attach trigger in `MobileTerminalToolbar` ([`mobile-terminal-toolbar.tsx`](src/components/features/mobile/mobile-terminal-toolbar.tsx)) and replaced the hidden JS `.click()` trigger in `WebInputBar` ([`web-input-bar.tsx`](src/components/features/workspace/web-input-bar.tsx)) for reliable iOS Safari / PWA photo picking, with an always-visible touch remove button (`✕`) on thumbnails.
  - Upgraded [`upload-image-client.ts`](src/lib/upload-image-client.ts) to infer MIME types from filenames, decode via `<img>` fallback on iOS Safari, convert HEIC/HEIF/AVIF/BMP photos to JPEG, and progressively resize/compress large photos under `10 MB` (while keeping animated GIFs untouched).
  - Configured `experimental.proxyClientMaxBodySize: '52mb'` in [`next.config.ts`](next.config.ts).
- **Persistent Agent-Mode Switch Prompt Dismissal**:
  - Persisted shown/dismissed `Switch to <agent> mode?` prompts per `(tabId, providerId)` across tab/workspace switches and page reloads ([`agent-mode-prompt-storage.ts`](src/lib/agent-mode-prompt-storage.ts)), clearing entries when a tab is closed ([`use-tab-store.ts`](src/hooks/use-tab-store.ts)).
- **Safari OSC 52 Drag-to-Copy**:
  - Preserved Safari user activation for terminal OSC 52 drag-to-copy ([`use-terminal.ts`](src/hooks/use-terminal.ts), [`clipboard.ts`](src/lib/clipboard.ts)).
- **Distribution & Showcase**:
  - Added animated desktop demo (`demo.gif` / `demo.webp`), Homebrew tap (`brew install byackee/tap/muxbay`) with automated npm sync, npm `funding` metadata, and dependency updates (`motion`, `swr`, `pino`, `zod`, `next-intl`, `react-icons`, `use-stick-to-bottom`).

## Post-Fork Additions (`v0.4.5`)

### Worktree → PR Workflow, Multi-Agent Compare (Fan-out), Starter Presets & Session Search

- **Worktree Push & Pull Request workflow (`WorktreePrDialog`, `/api/git/worktree-pr`)**:
  - Right-click any worktree tab → **Push / Create PR…** to inspect commits ahead, live `diff --stat`, dirty-file warnings, and existing open PRs, then push (`git push -u origin <branch>`) and open a GitHub PR (`gh pr create` with optional Draft toggle).
- **Multi-Agent Compare (Fan-out) mode in `LaunchSessionDialog`**:
  - Select 2+ agents (`Claude`, `Codex`, `Gemini`, `Pi`, `omp`) and launch them in parallel with the same initial prompt and automatically suffixed isolated worktree branches (`<branch>-claude`, `<branch>-agy`, etc.).
- **Starter CLI Profile Presets**:
  - Added 1-click starter template buttons in **Settings → CLI Profiles** (*Claude Plan*, *Gemini Fast (Worktree)*, *Codex Review*, *OpenCode*, *Aider (Worktree)*).
- **Global Multi-Agent Session Search**:
  - Added live search across Claude, Codex, Gemini (`agy`), and Pi sessions by initial message, session ID, or provider name (`filterAgentSessions`).
- **Fixes**:
  - Fixed single-instance lock health check in [`src/lib/lock.ts`](src/lib/lock.ts) to accept `app === 'muxbay'` alongside `'purplemux'`.
  - Updated Settings releases link in [`settings-dialog.tsx`](src/components/features/workspace/settings-dialog.tsx) to `byackee/muxbay/releases`.

### Workspace Orchestration, Worktrees & Stats Accuracy (`d6f0c4d4`)

- **Isolated Git worktrees per tab**
  - Added [`src/lib/git-worktree.ts`](src/lib/git-worktree.ts), [`src/lib/git-worktree-utils.ts`](src/lib/git-worktree-utils.ts), and `GET /api/git/worktrees` for repository detection, local/remote branch listing, and existing worktree discovery.
  - Managed worktrees are provisioned under `~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>` with a path-containment safety guard (`isManagedWorktreePath`) before any filesystem removal.
  - Tabs display a `GitBranch` badge and a **Copy worktree path** action; closing a worktree tab opens [`WorktreeCloseDialog`](src/components/features/workspace/worktree-close-dialog.tsx) with live dirty-state checks, keep-on-disk vs. remove options, force removal, and optional branch deletion.
  - Fixed `syncWorkspaceDirectories` in [`src/lib/layout-store.ts`](src/lib/layout-store.ts) so temporary worktree paths never overwrite a workspace's primary root directory (`directories[0]`).
- **Unified Launch Session dialog & server-side Initial Prompt delivery**
  - Added [`LaunchSessionDialog`](src/components/features/workspace/launch-session-dialog.tsx) in the desktop `+` menu and mobile new-tab dialog while keeping all existing 1-click launches intact.
  - Added [`src/lib/initial-prompt-delivery.ts`](src/lib/initial-prompt-delivery.ts) and `sendPromptText` in [`src/lib/tmux.ts`](src/lib/tmux.ts) (`tmux send-keys -l` / bracketed paste) to queue initial prompts server-side until `cliState === 'idle'` (automatically waiting through startup and `needs-input` folder trust prompts).
- **Configurable CLI Profiles**
  - Added persistent custom profiles in `~/.purplemux/cli-profiles.json` ([`src/lib/cli-profiles-store.ts`](src/lib/cli-profiles-store.ts), [`src/lib/cli-profiles-utils.ts`](src/lib/cli-profiles-utils.ts)), `GET` / `PUT` `/api/cli-profiles`, [`useCliProfiles`](src/hooks/use-cli-profiles.ts), and the **Settings → CLI Profiles** editor ([`cli-profiles-settings.tsx`](src/components/features/settings/cli-profiles-settings.tsx)).
  - Profiles launch directly in one click from the `+` menu and mobile dialog.
- **Cross-Workspace Tab Drag-and-Drop**
  - Added drag-and-drop from any tab onto sidebar workspaces ([`use-tab-drag.ts`](src/hooks/use-tab-drag.ts), [`sidebar.tsx`](src/components/layout/sidebar.tsx), [`workspace-item.tsx`](src/components/features/workspace/workspace-item.tsx)) plus a tab right-click **Move to workspace** submenu.
  - Added `POST /api/layout/pane/[paneId]/tabs/[tabId]/move-workspace` and `moveTabBetweenWorkspaces` in [`src/lib/layout-store.ts`](src/lib/layout-store.ts), preserving live sessions via `tmux rename-session` and migrating `StatusManager` state before source layout cleanup.
- **Orphan Tmux Session Detection & Cleanup**
  - Added `listDetailedSessions()` in [`src/lib/tmux.ts`](src/lib/tmux.ts) and [`src/lib/tmux-orphans.ts`](src/lib/tmux-orphans.ts), extending `GET` / `POST` / `DELETE` `/api/system/tmux-sessions` with `attachedCount` and `orphans` inventory, workspace attachment, and single/bulk kill with a `409` guard if a session is attached to a tab.
  - Added [`useOrphanTmuxSessions`](src/hooks/use-orphan-tmux-sessions.ts), an amber count badge on the sidebar `SESSIONS` tab trigger, and an **Orphan tmux** management section (**Attach**, **Kill**, **Clean all**) in [`notification-sheet.tsx`](src/components/features/workspace/notification-sheet.tsx).
- **`/stats` Deduplication, Timezone & Labeling Accuracy**
  - Upgraded the stats cache to `CACHE_VERSION = 4` in [`src/lib/stats/stats-cache.ts`](src/lib/stats/stats-cache.ts) and added [`src/lib/stats/entry-utils.ts`](src/lib/stats/entry-utils.ts) to deduplicate JSONL entries across overlapping logs by `usageId`, filter out tool-result-only synthetic `user` messages, and bucket timestamps in the local timezone rather than UTC.
  - Updated Overview KPI labels across all 11 locales to **Est. API Value** and added a clear disclaimer distinguishing API-equivalent token pricing from flat-rate subscriptions.

### Rebrand & MIT Attribution (`102ec73e`)

- Rebranded package metadata, UI copy, manifest, and `/api/health` (`{"app":"muxbay","version":"0.4.5"}`) to **`muxbay`**.
- Updated [`LICENSE`](LICENSE) with attribution to both `subicura` (`2025`) and `byackee` (`2026`).
- Added the `muxbay` CLI binary alongside `purplemux` and `pmux` while preserving `~/.purplemux/`, `com.purplemux.server`, and `tmux -L purple` for zero-downtime upgrades.

### Remote Browser Copy/Paste & Context Menus (`8dce0d05`)

- Added synchronous `execCommand('copy')` clipboard fallback in [`src/lib/clipboard.ts`](src/lib/clipboard.ts) for non-secure HTTP origins (LAN / Tailscale IPs) preserving terminal focus, plus OSC 52 toast copy fallback and cross-OS `⌘C` / `Ctrl+Shift+C` / `Ctrl+Shift+V` shortcuts in [`src/hooks/use-terminal.ts`](src/hooks/use-terminal.ts).
- Added [`TerminalContextMenu`](src/components/features/workspace/terminal-context-menu.tsx) (`Shift+Right-Click` preserved for native browser menus), [`TerminalPasteDialog`](src/components/features/workspace/terminal-paste-button.tsx) (**Paste** / **Paste & Send**), tab right-click context menu actions in [`pane-tab-item.tsx`](src/components/features/workspace/pane-tab-item.tsx), and accessible [`CopyButton`](src/components/ui/copy-button.tsx) controls on timeline code blocks and messages.

### Gemini (`agy`) Analytics, Quota & UI Support (`3694ac94`)

- Added sidebar 5h/7d Gemini quota gauges reading `~/.cache/antigravity-quota-gauge/latest.json`.
- Integrated Gemini token metrics into `/stats` and the aggregated (`Claude + Codex + Gemini`) section.
- Added `agy` as a selectable provider in Git Help Agent and Daily Reports settings, plus the `⌘⇧G` / `Ctrl+Shift+G` quick switch shortcut.

### Gemini (`agy`) Native Provider (`d2a709b6`)

- Added native `agy-cli` panels, workspace session listing (`/api/agy/sessions`), preflight/launch command resolution (`/api/agy/launch-command`), status hooks (`/api/status/hook`), and live transcript timeline parsing ([`src/lib/session-parser-agy.ts`](src/lib/session-parser-agy.ts)).
- Wired Gemini (`agy`) into **Settings → Agent → Skip Permission Checks** (`--dangerously-skip-permissions`), onboarding, and all 11 locales alongside Claude Code and Codex.
