---
title: Поддерживаемые агенты и профили CLI
description: Запускайте Claude Code, Codex, Gemini (agy), Pi, Oh My Pi (omp) и пользовательские профили CLI бок о бок с живым таймлайном, квотами и пресетами.
eyebrow: AI-агенты и режимы
permalink: /ru/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** — это мультиагентный пульт разработки. Вы можете запускать **Claude Code**, **OpenAI Codex**, **Google Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)** и собственные CLI-инструменты бок о бок в одном рабочем пространстве — а также сохранять переиспользуемые **CLI Profiles** для запуска в один клик.

## Матрица поддерживаемых агентов

| Агент | Живой таймлайн | Квоты 5ч / 7д | Возобновление сессии | Git worktree | Начальный промпт | Флаг пропуска разрешений |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline (`statusline.sh`) | ✅ В 1 клик и авто-возобновление | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ Встроенные | ✅ Список и общий GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ JSONL-транскрипт | ✅ `antigravity-quota-gauge` | ✅ Список и <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` и TUI-хук | ✅ | ✅ | — |
| **Свои профили** | Терминал (или базовый UI) | Через `baseProvider` | Через команду | ✅ Опц. по умолчанию | ✅ `defaultPrompt` | Своя команда / флаги |

## Особенности провайдеров

### Claude Code
- Читает JSONL-транскрипты из `~/.claude/projects/` и отслеживает состояния в реальном времени (`busy`, `needs-input`, `ready-for-review`) через хуки (`~/.purplemux/hooks.json`).
- Отслеживает квоты 5ч/7д через `~/.purplemux/statusline.sh`.
- Поддерживает возобновление в 1 клик, автоматическое возобновление при перезапуске сервера и `--dangerously-skip-permissions` при включённом параметре **Skip Permission Checks**.

### OpenAI Codex
- Читает `~/.codex/sessions/` и отслеживает встроенные лимиты запросов.
- Поддерживает `--yolo` при включённом **Skip Permission Checks**.
- Может напрямую подключаться к общим tmux-сессиям **GPTWork** Codex (`GPTWORK_CODEX_TUI_TRANSPORT=tmux`) через манифесты `pt-gptwork-*` без запуска дублирующего процесса — причём закрытие общей вкладки никогда не завершает сессию GPTWork.

### Gemini (`agy`)
- Нативные панели `agy-cli` с живым таймлайном из JSONL-транскрипта, списком сессий рабочего пространства (`/api/agy/sessions`) и хуками статуса (`agy-hook.sh`).
- Показывает шкалы квот 5ч/7д в боковой панели, читая `~/.cache/antigravity-quota-gauge/latest.json`.
- Включён в аналитику `/stats`, **Git Help Agent**, **Daily Reports**, **Skip Permission Checks** (`--dangerously-skip-permissions`) и быстрое переключение режима (<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>).

### Pi и Oh My Pi (`omp`)
- Выделенные панели, читающие `~/.pi/` и `~/.omp/` с потоковым таймлайном, запуском через `--resume` / `--session` и живым отслеживанием переключений `/resume` внутри TUI через хук `session_before_switch`.

## Настраиваемые профили CLI

Вместо того чтобы каждый раз при открытии вкладки заново вводить одни и те же флаги CLI, переопределения моделей или промпты, создайте переиспользуемые **CLI Profiles** в **Settings (<kbd>⌘,</kbd>) → CLI Profiles**.

Профили сохраняются в `~/.purplemux/cli-profiles.json`.

### Поля профиля

| Поле | Описание |
|---|---|
| **Profile Name** | Отображаемое имя в меню **+**, мобильном диалоге новой вкладки и диалоге Launch Session (до 60 символов) |
| **Base Provider** | `claude`, `codex`, `agy` (Gemini), `pi`, `omp` или `custom` |
| **Extra Flags** *(для встроенных провайдеров)* | Добавляется к команде запуска провайдера (например, `--model opus`, `--sandbox workspace-write`) |
| **Full Command** *(для `custom`)* | Полная команда шелла для запуска внутри новой вкладки терминала (одна строка, обязательно для `custom`) |
| **Default Prompt** *(необязательно)* | Заранее подставляется как Initial Prompt при запуске через Launch Session (или ставится в очередь при запуске) |
| **Use Git worktree by default** | Автоматически включает создание изолированного worktree при выборе этого профиля в Launch Session |
| **Переключатель Enabled** | Управляет видимостью в меню запуска без удаления профиля |

### Примеры пресетов

- **Claude Opus Reviewer**: Base `claude` · Extra flags `--model opus` · Default worktree `On` · Default prompt `"Review the current branch diff for regressions and missing tests."`
- **Gemini Fast Fix**: Base `agy` · Extra flags *(любые нужные флаги CLI)* · Default worktree `On`
- **Custom Aider / Script**: Base `custom` · Command `aider --watch-files` · Запускается в отдельной вкладке терминала

{% call callout('tip', 'В 1 клик или через Launch Session') %}
Включённые профили CLI появляются прямо в меню **+** вкладки для запуска в 1 клик, а также в выпадающем списке целей внутри **Launch Session…**, где перед стартом можно переопределить промпт, ветку или worktree.
{% endcall %}

## Что дальше

- **[Режим терминала и чата (таймлайн)](/agentmux/ru/docs/live-session-view/)** — переключение между таймлайном, терминалом, видом бок о бок и diff.
- **[Git worktree и диалог запуска](/agentmux/ru/docs/worktrees-launch/)** — запуск любого агента или профиля в изолированном worktree ветки.
- **[Полное руководство по настройкам](/agentmux/ru/docs/settings-reference/)** — настройка Skip Permission Checks и провайдеров агентов по умолчанию.
