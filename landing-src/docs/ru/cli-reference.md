---
title: CLI reference
description: Каждая подкоманда, тип панели и флаг бинарников agentmux, purplemux и pmux.
eyebrow: Справочник
permalink: /ru/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`agentmux`** поставляется с тремя эквивалентными именами бинарников — `agentmux`, `purplemux` и `pmux` (все маршрутизируются через `bin/purplemux.js`) — и используется как для запуска сервера, так и для управления вкладками/браузерами через локальный HTTP API.

## Две роли, один бинарник

| Форма | Что делает |
|---|---|
| `agentmux` / `agentmux start` | Запустить сервер на `:8022` |
| `agentmux <subcommand>` | Обратиться к CLI HTTP API запущенного сервера |
| `purplemux ...` / `pmux ...` | Обратно-совместимые алиасы для `agentmux ...` |

## Запуск сервера

```bash
agentmux              # по умолчанию на 127.0.0.1:8022
agentmux start        # явный запуск
PORT=9000 agentmux    # свой порт
HOST=all agentmux     # слушать все интерфейсы (0.0.0.0)
```

Все переменные окружения описаны в разделе [Порты и переменные окружения](/agentmux/ru/docs/ports-env-vars/).

## Подкоманды

Подкоманды автоматически читают `~/.purplemux/port` и `~/.purplemux/cli-token`:

| Команда | Назначение |
|---|---|
| `agentmux workspaces` | Список рабочих пространств |
| `agentmux tab list [-w WS]` | Список вкладок (опционально с фильтром по рабочему пространству) |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | Создать новую вкладку |
| `agentmux tab send -w WS TAB_ID CONTENT...` | Отправить ввод во вкладку |
| `agentmux tab status -w WS TAB_ID` | Проверить статус вкладки |
| `agentmux tab result -w WS TAB_ID` | Захватить текущее содержимое панели вкладки |
| `agentmux tab close -w WS TAB_ID` | Закрыть вкладку |
| `agentmux tab browser ...` | Управлять вкладкой `web-browser` (только macOS Electron) |
| `agentmux api-guide` | Вывести полную справку по `/api/cli/*` HTTP API |
| `agentmux help` | Показать справку |

### Типы панелей для `tab create` (`-t` / `--type`)

| Значение | Панель |
|---|---|
| `terminal` | Обычный шелл (по умолчанию, если `-t` не указан) |
| `claude-code` | Сессия Claude Code |
| `codex-cli` | Сессия OpenAI Codex CLI |
| `agy-cli` | Сессия Gemini (`agy`) CLI |
| `agent-sessions` | Единый выбор недавних сессий |
| `web-browser` | Встроенный браузер (только macOS Electron) |
| `diff` | Панель Git diff и синхронизации |

### Подкоманды `tab browser`

Доступны, когда тип вкладки — `web-browser` внутри приложения Electron на macOS:

| Подкоманда | Что возвращает |
|---|---|
| `agentmux tab browser url -w WS TAB_ID` | Текущий URL + заголовок страницы |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | Скриншот PNG (`--full` захватывает всю страницу) |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Недавние записи консоли |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Недавние сетевые запросы / тела |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | Выполнить JS-выражение на странице |

## Примеры

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Аутентификация (`x-pmux-token`)

Каждый CLI-запрос отправляет заголовок `x-pmux-token: $(cat ~/.purplemux/cli-token)`, проверяемый через `timingSafeEqual`. Переопределите через `PMUX_PORT` и `PMUX_TOKEN`, если вызываете из скрипта без доступа к `~`.

{% call callout('warning') %}
CLI-токен даёт полный контроль над запущенным сервером. Никогда не коммитьте и не делитесь им. Ротация выполняется удалением `~/.purplemux/cli-token` и перезапуском.
{% endcall %}

## Что дальше

- **[Порты и переменные окружения](/agentmux/ru/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL` и `HOST`.
- **[tmux и потерянные сессии](/agentmux/ru/docs/orphan-tmux-sessions/)** — прямое инспектирование `tmux -L purple`.
- **[Архитектура](/agentmux/ru/docs/architecture/)** — как вызовы CLI доходят до `tmux` и `node-pty`.
