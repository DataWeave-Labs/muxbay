---
title: Vollständige Einstellungsübersicht
description: Referenz für jeden Tab und jede Option in den Einstellungen (⌘, / Ctrl+,) — Allgemein, Erscheinungsbild, Terminal, Agent, CLI-Profile, Benachrichtigungen, Editor, Auth, Tailscale, Quick-Prompts, Seitenleisten-Einträge und System.
eyebrow: Anpassung
permalink: /de/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

Öffne **Einstellungen** jederzeit mit <kbd>⌘,</kbd> (macOS) oder <kbd>Ctrl+,</kbd> (Linux/Windows) oder über das Zahnrad-Symbol in der Seitenleiste. Die Einstellungen sind in **12 Tabs** gegliedert und werden lokal in `~/.purplemux/config.json` (sowie eigenen JSON-Dateien für Profile, Prompts und Seitenleisten-Links) gespeichert.

## 1. Allgemein

- **Sprache** — schaltet die Oberfläche und KI-Tagesberichte zwischen **11 Sprachen** um: English, 한국어, 日本語, 中文（简体）, 中文（繁體）, Español, Français, Deutsch, Português (BR), Русский, Türkçe.
- **Theme** — **Hell**, **Dunkel** oder **System** (synchronisiert sich in der Electron-App mit dem nativen macOS-Theme).
- **Schriftgröße** — **Normal**, **Groß** oder **Sehr groß**.
- **Zeilenabstand** — **Eng**, **Normal**, **Locker** oder **Benutzerdefiniert** (numerische Eingabe für `line-height`).
- **Tastenkürzel** — Button zum direkten Sprung zur interaktiven Shortcut-Übersicht und Keybinding-Verwaltung.
- **Versionsfußzeile** — zeigt die laufende `agentmux`-Version und den Commit-Hash.

## 2. Erscheinungsbild

- **Custom CSS** — Live-CSS-Editor über der App-Oberfläche mit den Aktionen **Anwenden** und **Zurücksetzen**.
- **Verfügbare CSS-Variablen** — ausklappbare Referenz, gruppiert in **Surface**, **Text**, **Interactive**, **Border**, **Palette** und **Semantic**-Tokens (`--background`, `--sidebar`, `--primary`, `--ui-purple`, `--positive`, `--claude-active` usw.).

Rezepte findest du unter [Custom CSS](/agentmux/de/docs/custom-css/).

## 3. Terminal

- **Terminal-Farbtheme** — getrennte **Dunkel**- und **Hell**-Theme-Raster für `xterm.js` (z. B. Catppuccin, Dracula, Tokyo Night, GitHub Light), die beim Wechsel des App-Themes automatisch umschalten.
- **Mobile Touch-Tastenleiste** — legt fest, wann die Hilfsleiste (`Esc`, `Tab`, `Ctrl`, Pfeiltasten, `Paste`) über mobilen Tastaturen erscheint: **Auto** (nur Touch-Geräte), **Immer** oder **Nie**.

## 4. Agent

Steuert Standardwerte für KI-Agenten-Tabs, die aus dem Dashboard gestartet werden:

- **Berechtigungsprüfungen überspringen** — übergibt `--dangerously-skip-permissions` an **Claude** & **Gemini (`agy`)** sowie `--yolo` an **Codex**. Nur in vertrauenswürdigen Repositories aktivieren.
- **Terminal mit Agent anzeigen** — bei **Ein** öffnen Agenten-Tabs mit Live-Chat/Timeline und dem rohen Terminal **nebeneinander** geteilt; bei **Aus** füllt Chat/Timeline das Panel (du kannst die Ansicht jederzeit wechseln).
- **Git-Hilfsagent** — wählt, welcher Provider (**Claude**, **Codex** oder **Gemini**) beim Klick auf **Agent fragen** bei einem fehlgeschlagenen Git-Sync Kontext erhält.
- **Tagesbericht-Agent** — wählt, welcher Provider (**Claude**, **Codex** oder **Gemini**) Zusammenfassungen in **Notizen** erstellt.

## 5. CLI-Profile

Erstelle, bearbeite, dupliziere, aktiviere oder lösche wiederverwendbare Presets in `~/.purplemux/cli-profiles.json`:

- Wähle einen **Basis-Provider** (`claude`, `codex`, `agy`, `pi`, `omp` oder `custom`), ergänze zusätzliche Flags oder einen vollständigen eigenen Befehl, hinterlege optional einen **Standard-Prompt** und aktiviere **Git-Worktree standardmäßig verwenden**.
- Aktivierte Profile erscheinen sowohl im 1-Klick-**+**-Menü als auch im Dialog **Session starten**.

Siehe [Unterstützte Agenten & CLI-Profile](/agentmux/de/docs/agents-cli-profiles/).

## 6. Benachrichtigungen

- **Web-Push-Benachrichtigungen aktivieren** — abonniert den aktuellen Browser bzw. die PWA (erfordert HTTPS oder `localhost`). Zeigt eine klare Warnung, wenn Browser-Berechtigungen verweigert werden oder die Push API nicht verfügbar ist.
- **Abonnierte Geräte** — listet registrierte Endpoints nach Plattform (`Apple`, `Chrome / Android`, `Firefox`, `Windows`), markiert **Dieses Gerät** und erlaubt das Entfernen veralteter Abonnements.
- **Abschluss-Toasts** — schaltet In-App-Toast-Popups ein/aus, wenn ein Agent einen Zug beendet, setzt die **Toast-Dauer** (`1–60` Sekunden) und wählt getrennte Bildschirmpositionen für **Desktop** und **Mobil**.

## 7. Editor

Konfiguriert die Aktion **Im Editor öffnen** in Workspaces und Diff-Ansichten:

- **Presets**: **Aus**, **VS Code**, **Cursor**, **code-server** oder **Benutzerdefiniert**.
- **code-server**: gib deine HTTP/HTTPS-URL ein (hängt `?folder=...` an).
- **Benutzerdefiniertes Template**: gib eine beliebige URI- oder URL-Vorlage mit `{folder}` oder `{folderEncoded}` ein (z. B. `myeditor://open?path={folderEncoded}`), mit Live-Vorschau unter dem Feld.

## 8. Auth

- **Passwort ändern** — setzt oder aktualisiert das Dashboard-Login-Passwort (gehasht mit `scrypt` in `~/.purplemux/config.json`). Enthält einen Würfel-Button, um ein zufälliges 8-stelliges Hex-Passwort zu generieren.
- Ein neues Passwort erfordert einen Neustart des Servers bzw. der App. Um ein vergessenes Passwort zurückzusetzen, lösche `~/.purplemux/config.json` und starte neu, um das Onboarding erneut auszuführen.

## 9. Tailscale

- Prüft den Installations- und Verbindungsstatus von Tailscale und verwaltet sicheren HTTPS-Fernzugriff über Tailscale Serve (`tailscale serve --bg 8022`). Siehe [Tailscale-Zugriff](/agentmux/de/docs/tailscale/).

## 10. Quick-Prompts

- Verwaltet die Ein-Klick-Prompt-Chips über der Chat-/Timeline-Eingabeleiste (`~/.purplemux/quick-prompts.json`): über Griffpunkte per Drag-and-Drop neu sortieren, eingebaute Prompts (**Commit**, **Simplify**) umschalten, eigene mehrzeilige Prompts hinzufügen/bearbeiten/löschen oder auf Standardwerte zurücksetzen.

## 11. Seitenleisten-Einträge

- Passt die Shortcut-Icons am unteren Rand der Seitenleiste an (`~/.purplemux/sidebar-items.json`): per Drag-and-Drop umsortieren, eingebaute Links ein-/ausblenden oder eigene URLs mit einem durchsuchbaren `lucide-react`-Icon-Picker hinzufügen.

## 12. System

- **Netzwerkzugriff** — Bind-Interface-Richtlinie: **Nur Localhost** (`127.0.0.1`), **Tailscale** oder **Alle Interfaces** (`0.0.0.0`). Gesperrt, wenn durch die Umgebungsvariable `HOST` überschrieben; das Wechseln weg von Localhost fordert zum Neustart auf.
- **Server beim Login starten** *(nur macOS-Electron-App)* — installiert und verwaltet den `com.purplemux.server`-LaunchAgent.
- **Systemressourcen anzeigen** *(nur Electron-App)* — schaltet Live-CPU/RAM-Anzeigen in der Oberfläche ein/aus.
- **Angehängte Bilder** — **Jetzt bereinigen** löscht sofort alle temporär hochgeladenen Bilder unter `~/.purplemux/uploads/` (Dateien älter als 24 Stunden werden zudem beim Start bereinigt).
- **tmux-Server zurücksetzen** — destruktiver Reset (`Zurücksetzen`), der den isolierten `purple`-tmux-Zustand über `/reset` neu startet.

## Wie es weitergeht

- **[Seitenleiste & Agenten-Optionen](/agentmux/de/docs/sidebar-options/)** — Details zu Quick-Prompts, Seitenleisten-Links und Agenten-Schaltern.
- **[Daten-Verzeichnis](/agentmux/de/docs/data-directory/)** — die exakten JSON-Dateien hinter jedem Einstellungs-Tab.
- **[Sicherheit & Auth](/agentmux/de/docs/security-auth/)** — Passwort-Hashing, `x-pmux-token` und sicheres Netzwerk-Binding.
