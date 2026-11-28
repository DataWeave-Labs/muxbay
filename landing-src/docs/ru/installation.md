---
title: Установка
description: Варианты установки — npx, глобально, нативное macOS-приложение или из исходников.
eyebrow: Начало работы
permalink: /ru/docs/installation/index.html
---
{% from "docs/callouts.njk" import callout %}

Если в [Быстром старте](/agentmux/ru/docs/quickstart/) вам хватило `git clone https://github.com/byackee/agentmux.git`, читать дальше не нужно. Эта страница — для тех, кому нужна постоянная установка, десктопное приложение или запуск из исходников.

## Требования

- **macOS 13+ или Linux** — Windows не поддерживается. WSL2 обычно работает, но в нашу матрицу тестов не входит.
- **[Node.js](https://nodejs.org) 20 или новее** — проверьте через `node -v`.
- **[tmux](https://github.com/tmux/tmux)** — любой релиз 3.0+.

## Способы установки

### npx (без установки)

```bash
npx @byackee/agentmux@latest
```

При первом запуске agentmux загружается и кешируется в `~/.npm/_npx/`. Подходит, если хотите попробовать или запустить разово на удалённой машине. Каждый запуск использует последнюю опубликованную версию.

### Глобальная установка

```bash
npm install -g @byackee/agentmux
agentmux
```

pnpm и yarn работают так же (`pnpm add -g @byackee/agentmux` / `yarn global add @byackee/agentmux`). Последующие запуски быстрее, потому что не нужно ничего разрешать. Обновление — `npm update -g @byackee/agentmux`.

Бинарник также доступен под коротким именем `pmux`.

### Нативное macOS-приложение

Скачайте последний `.dmg` из [Releases](https://github.com/byackee/agentmux/releases/latest) — есть сборки для Apple Silicon и Intel. Авто-обновление встроено.

Приложение содержит Node, tmux и сервер agentmux, плюс добавляет:

- Иконку в меню-баре со статусом сервера
- Нативные уведомления (отдельно от Web Push)
- Автозапуск при входе в систему (переключатель в **Настройки → Общие**)

### Запуск из исходников

```bash
git clone https://github.com/byackee/agentmux.git
cd agentmux
pnpm install
pnpm start
```

Для разработки (горячая перезагрузка):

```bash
pnpm dev
```

## Порт и переменные окружения

agentmux слушает на **8022** (web + ssh, шутки ради). Перенастраивается через `PORT`:

```bash
PORT=9000 agentmux
```

Логирование управляется через `LOG_LEVEL` (по умолчанию `info`) и `LOG_LEVELS` для переопределений по модулям:

```bash
LOG_LEVEL=debug agentmux
# debug только для модуля Claude hook
LOG_LEVELS=hooks=debug agentmux
# несколько модулей сразу
LOG_LEVELS=hooks=debug,status=warn agentmux
```

Доступные уровни: `trace` · `debug` · `info` · `warn` · `error` · `fatal`. Модули, не указанные в `LOG_LEVELS`, наследуют `LOG_LEVEL`.

Полный список — в [Порты и переменные окружения](/agentmux/ru/docs/ports-env-vars/).

## Автозапуск при загрузке

{% call callout('tip', 'Самый простой вариант') %}
Если вы используете macOS-приложение, включите **Настройки → Общие → Запускать при входе**. Никаких скриптов писать не нужно.
{% endcall %}

При CLI-установке оберните в launchd (macOS) или systemd (Linux). Минимальная systemd-юнит:

```ini
# ~/.config/systemd/user/purplemux.service
[Unit]
Description=agentmux

[Service]
ExecStart=/usr/local/bin/purplemux
Restart=on-failure

[Install]
WantedBy=default.target
```

```bash
systemctl --user enable --now agentmux
```

## Обновление

| Способ | Команда |
|---|---|
| npx | автоматически (свежая версия при каждом запуске) |
| Глобальный npm | `npm update -g @byackee/agentmux` |
| macOS-приложение | автоматически (обновляется при запуске) |
| Из исходников | `git pull && pnpm install && pnpm start` |

## Удаление

```bash
npm uninstall -g @byackee/agentmux          # или pnpm remove -g / yarn global remove
rm -rf ~/.purplemux                 # удаляет настройки и данные сессий
```

Нативное приложение перетаскивается в Корзину обычным образом. Подробнее о том, что хранится в `~/.purplemux/`, — в [Каталоге данных](/agentmux/ru/docs/data-directory/).
