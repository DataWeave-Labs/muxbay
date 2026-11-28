---
title: Git-Worktrees & Startdialog
description: KI-Agenten mit optionalem Initial-Prompt in isolierten Git-Worktrees pro Tab starten — inklusive sicherer Dirty-Prüfung beim Schließen des Tabs.
eyebrow: Workspaces & Terminal
permalink: /de/docs/worktrees-launch/index.html
---
{% from "docs/callouts.njk" import callout %}

Zwei Agenten im selben Arbeitsverzeichnis laufen zu lassen führt zu Dateikonflikten und kaputten `git status`-Zuständen. **agentmux** löst das mit dem einheitlichen Dialog **Session starten**: Starte jeden eingebauten Agenten oder jedes benutzerdefinierte CLI-Profil mit einem optionalen **Initial-Prompt** in einem eigenen isolierten **Git-Worktree**.

## Der Dialog „Session starten“

Während jeder Ein-Klick-Schnellstart-Eintrag im **+**-Tab-Menü (und im mobilen Neuer-Tab-Sheet) erhalten bleibt, öffnet **Session starten…** den vollständigen Launcher:

1. **Agent oder Profil** — wähle ein beliebiges eingebautes Ziel (**Claude**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**, **Terminal**) oder ein aktiviertes benutzerdefiniertes **CLI-Profil** aus **Einstellungen → CLI-Profile**.
2. **Initial-Prompt (optional)** — schreibe einen mehrzeiligen Aufgaben-Prompt (jederzeit absendbar mit <kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>).
3. **Isolierter Git-Worktree (Umschalter)** — erstellt oder verknüpft einen dedizierten Branch-Checkout für diesen Tab.
4. **Tab-Name (optional)** — standardmäßig der Branch-Name (bei Worktree-Tabs) oder der Profilname.

## Serverseitige Zustellung des Initial-Prompts

Einen Prompt direkt in einen frisch gestarteten Agenten-Tab zu tippen schlägt oft fehl, wenn die CLI noch hochfährt oder bei einer Ordner-Vertrauensabfrage pausiert.

agentmux stellt den `initialPrompt` serverseitig in eine Warteschlange (`src/lib/initial-prompt-delivery.ts`) und wartet, bis der Agent `cliState === 'idle'` erreicht:

- Der Server wartet automatisch durch den Startvorgang sowie eventuelle `needs-input`-Ordner-Vertrauensabfragen hindurch.
- Sobald der Agent bereit ist, wird der Text sicher über `tmux send-keys -l` / Bracketed Paste (`sendPromptText`) zugestellt und anschließend abgeschickt.
- Wenn du ein **CLI-Profil** mit einem `defaultPrompt` gewählt hast, füllt der Startdialog ihn automatisch vor, sodass du ihn vor dem Start prüfen oder anpassen kannst.

## Isolierte Git-Worktrees pro Tab

Wenn **Isolierten Worktree erstellen** in einem Workspace aktiviert wird, der auf ein Git-Repository zeigt (`GET /api/git/worktrees`):

- **Basis-Branch** — wähle aus allen lokalen und Remote-Branches, die im Repo erkannt wurden.
- **Branch-Name** — wird in Echtzeit validiert (`isValidGitBranchName`). Klicke auf **Branch vorschlagen**, um automatisch einen sauberen Slug aus deinem Initial-Prompt zu generieren (z. B. `feat/fix-oauth-callback`).
- **Vorhandenen Branch verwenden** — existiert der lokale Branch-Name bereits, erlaubt ein Kontrollkästchen, den Worktree statt eines Fehlers an diesen Branch anzuhängen.

### Wo Worktrees liegen und wie Workspaces sauber bleiben

Verwaltete Worktrees werden erstellt unter:

```text
~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>/
```

- Worktree-Tabs zeigen in der Tab-Leiste ein lila `GitBranch`-Badge mit dem Branch-Namen.
- Klicke rechts auf den Tab und wähle **Worktree-Pfad kopieren**, um den genauen Verzeichnispfad in deine Zwischenablage zu kopieren.
- **Sicherheit des Workspace-Stammverzeichnisses**: Das Öffnen oder Fokussieren eines Worktree-Tabs **überschreibt niemals** das primäre Stammverzeichnis des Workspaces (`directories[0]`), sodass neue Standard-Tabs weiterhin in deinem Haupt-Repository starten.

{% call callout('tip', 'Worktrees pro CLI-Profil automatisch aktivieren') %}
Aktiviere unter **Einstellungen → CLI-Profile** die Option **Git-Worktree standardmäßig verwenden** für ein Profil (etwa ein Code-Review- oder Refactoring-Preset), damit der Startdialog die Worktree-Isolierung automatisch einschaltet, sobald du dieses Profil wählst.
{% endcall %}

## Sichere Bereinigung beim Tab-Schließen

Wenn du einen Tab schließt, der auf einem Worktree basiert, öffnet agentmux den **Worktree-Schließdialog** (`WorktreeCloseDialog`), statt Dateien stillschweigend zu löschen:

1. Er führt einen Live-Status-Check (`GET /api/git/worktrees?statusPath=...`) aus, um nicht committete oder ungetrackte Änderungen (`dirty` + Anzahl geänderter Dateien) zu erkennen.
2. Du entscheidest, was als Nächstes passiert:
   - **Auf Festplatte behalten** — schließt den Tab und die tmux-Session, lässt das Worktree-Verzeichnis und den Branch aber intakt.
   - **Worktree entfernen** — löscht das Verzeichnis (bei uncommitteten Änderungen musst du zuerst explizit **Entfernen trotz uncommitteter Änderungen erzwingen** anhaken).
   - **Auch Branch löschen** — optionales Kontrollkästchen, um beim Entfernen des Worktrees auch den lokalen Git-Branch zu löschen.

{% call callout('warning', 'Pfad-Containment-Schutz') %}
Die serverseitige Löschung validiert jeden Pfad über `isManagedWorktreePath`, sodass ausschließlich Worktrees innerhalb von `~/.purplemux/worktrees/` jemals automatisch gelöscht werden können — dein Haupt-Repository-Verzeichnis ist niemals gefährdet.
{% endcall %}

## Wie es weitergeht

- **[Unterstützte Agenten & CLI-Profile](/agentmux/de/docs/agents-cli-profiles/)** — wiederverwendbare Presets mit `defaultPrompt` und `defaultWorktree` anlegen.
- **[Kopieren, Einfügen & Kontextmenüs](/agentmux/de/docs/clipboard-context-menus/)** — Worktree-Pfade kopieren und Tabs zwischen Workspaces verschieben.
- **[Git-Workflow-Panel](/agentmux/de/docs/git-workflow/)** — Diffs prüfen und innerhalb jedes Worktree-Tabs synchronisieren.
