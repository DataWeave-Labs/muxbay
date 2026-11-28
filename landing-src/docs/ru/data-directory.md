---
title: Каталог данных
description: Полная структура ~/.purplemux/ — настройки, рабочие пространства, профили CLI, изолированные Git worktree, хуки агентов, загрузки и кэш stats v4.
eyebrow: Справочник
permalink: /ru/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

Вся постоянная информация, которую хранит **agentmux** — настройки, раскладки, профили CLI, изолированные Git worktree, история сессий и кэши — лежит в **`~/.purplemux/`**. Имя каталога сохранено от `purplemux`, чтобы существующие установки обновлялись чисто и без миграции.

## Структура в одном взгляде

```text
~/.purplemux/
├── config.json              # конфиг приложения (auth, тема, язык, опции агентов, custom CSS)
├── workspaces.json          # список рабочих пространств + состояние боковой панели
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # рекурсивное дерево панелей/вкладок (worktree, profileId, agentState)
│       ├── message-history.json  # история ввода на рабочее пространство
│       └── claude-prompt.md      # содержимое --append-system-prompt-file
├── cli-profiles.json        # пользовательские профили CLI (Settings → CLI Profiles)
├── worktrees/               # управляемые изолированные Git worktree для вкладок
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # конфиг хуков и строки состояния Claude Code (генерируется)
├── status-hook.sh           # хук статуса агента → POST /api/status/hook (генерируется, 0755)
├── statusline.sh            # строка состояния Claude → POST /api/status/statusline (генерируется, 0755)
├── agy-hook.sh              # скрипт хука статуса Gemini (agy) (генерируется, 0755)
├── rate-limits.json         # последний JSON строки состояния
├── session-history.json     # журнал завершённых сессий агентов (кросс-пространственный)
├── quick-prompts.json       # пользовательские быстрые промпты + отключённые встроенные
├── sidebar-items.json       # пользовательские пункты боковой панели + отключённые встроенные
├── vapid-keys.json          # пара ключей VAPID для Web Push (генерируется)
├── push-subscriptions.json  # подписки эндпоинтов Web Push
├── cli-token                # токен авторизации CLI (генерируется)
├── port                     # текущий порт сервера
├── pmux.lock                # блокировка единственного экземпляра {pid, port, startedAt}
├── logs/                    # файлы логов pino-roll
├── uploads/                 # изображения и файлы, прикреплённые через строку ввода чата
└── stats/                   # мультипровайдерный кэш /stats v4 и AI-дайджесты дня
```

Файлы с секретами (конфиг, токены, раскладки, VAPID-ключи, блокировка) записываются атомарно (`tmpFile → rename`) с правами `0600`.

## Ключевые файлы и каталоги

| Путь | Что хранит | Безопасно удалять? |
|---|---|---|
| `config.json` | хэш пароля scrypt, секрет HMAC, тема, язык, размер шрифта, межстрочный интервал, переопределения клавиш, флаги/провайдеры агентов, URL редактора, доступ к сети, custom CSS | Да — заново запустит онбординг |
| `workspaces.json` | индекс рабочих пространств, ширина / свёрнутость боковой панели, ID активного пространства | Да — очистит рабочие пространства и вкладки |
| `cli-profiles.json` | пользовательские профили CLI (`id`, `name`, `baseProvider`, `command`, `defaultPrompt`, `defaultWorktree`, `enabled`) | Да — очистит пользовательские профили |
| `worktrees/` | управляемые изолированные Git worktree, созданные из диалога Launch Session | Только через `git worktree remove` или Worktree Close Dialog |
| `hooks.json`, `status-hook.sh`, `statusline.sh`, `agy-hook.sh` | сгенерированные скрипты хуков агентов и конфиг настроек Claude | Да — пересоздадутся при следующем запуске |
| `rate-limits.json` | последний JSON строки состояния Claude (`ts`, `model`, `five_hour`, `seven_day`, `context`, `cost`) | Да — заполнится при работе Claude |
| `session-history.json` | последние 200 завершённых сессий агентов по всем пространствам | Да — очистит историю |
| `quick-prompts.json`, `sidebar-items.json` | оверлеи `{ custom: […], disabledBuiltinIds: […], order: […] }` | Да — восстановит значения по умолчанию |
| `vapid-keys.json` / `push-subscriptions.json` | ключи Web Push VAPID и эндпоинты браузеров | Удаляйте оба сразу, чтобы сбросить push |
| `cli-token` / `port` / `pmux.lock` | 32-байтный CLI-токен (`x-pmux-token`), активный порт, lock единственного экземпляра | `cli-token`/`port` пересоздадутся; `pmux.lock` удаляйте, только если процесс не жив |

{% call callout('warning', 'Подводные камни lock-файла') %}
Если agentmux отказывается запускаться с ошибкой «already running», хотя живого процесса нет, удалите зависший `~/.purplemux/pmux.lock` и повторите попытку.
{% endcall %}

## `stats/` (`CACHE_VERSION = 4`)

Чисто локальный кэш, собранный из транскриптов Claude (`~/.claude/projects/`), Codex (`~/.codex/sessions/`) и Gemini (`agy`):

- `stats/cache.json` — дедуплицированные дневные агрегаты v4 в локальном часовом поясе (дедупликация по `usageId`).
- `stats/uptime-cache.json` — сводка активных минут.
- `stats/daily-reports/{YYYY-MM-DD}.json` — ежедневные AI-дайджесты, сгенерированные в **Notes**.

Удалите `stats/` в любой момент, чтобы принудительно пересчитать статистику с нуля.

## `uploads/` и `logs/`

- **`uploads/{wsId}/{tabId}/`** — прикреплённые изображения/файлы (`image/png`, `jpeg`, `gif`, `webp`, до 10 МБ, права `0600`). Файлы старше 24 часов автоматически очищаются при старте, либо их можно очистить вручную в **Settings → System → Attached Images → Clean now**.
- **`logs/`** — ежедневные логи `pino-roll` (хранятся 7 файлов). Настройка через `LOG_LEVEL` / `LOG_LEVELS` — см. [Порты и переменные окружения](/agentmux/ru/docs/ports-env-vars/).

## Резервное копирование и сброс

```bash
# Сделать резервную копию всего, кроме живого PID lock
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## Что дальше

- **[Порты и переменные окружения](/agentmux/ru/docs/ports-env-vars/)** — переменные среды, управляющие портами, биндингом и логами.
- **[Git worktree и диалог запуска](/agentmux/ru/docs/worktrees-launch/)** — как безопасно управляются каталоги `worktrees/`.
- **[Полное руководство по настройкам](/agentmux/ru/docs/settings-reference/)** — каждая опция UI, хранимая в `config.json`.
