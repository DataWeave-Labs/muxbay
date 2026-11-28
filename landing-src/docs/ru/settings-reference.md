---
title: Полное руководство по настройкам
description: Справочник по каждой вкладке и опции в Settings (⌘, / Ctrl+,) — General, Appearance, Terminal, Agent, CLI Profiles, Notifications, Editor, Auth, Tailscale, Quick Prompts, Sidebar Items и System.
eyebrow: Кастомизация
permalink: /ru/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

Открывайте **Settings** в любой момент через <kbd>⌘,</kbd> (macOS) или <kbd>Ctrl+,</kbd> (Linux/Windows), либо по кнопке шестерёнки в боковой панели. Настройки разделены на **12 вкладок** и сохраняются локально в `~/.purplemux/config.json` (плюс отдельные JSON-файлы для профилей, быстрых промптов и ссылок боковой панели).

## 1. General

- **Language** — переключение интерфейса и AI-дайджестов дня между **11 языками**: English, 한국어, 日本語, 中文（简体）, 中文（繁體）, Español, Français, Deutsch, Português (BR), Русский, Türkçe.
- **Theme** — **Light**, **Dark** или **System** (синхронизируется с системной темой macOS в приложении Electron).
- **Font Size** — **Normal**, **Large** или **X-Large**.
- **Line Spacing** — **Tight**, **Normal**, **Relaxed** или **Custom** (числовое значение межстрочного интервала).
- **Keyboard Shortcuts** — кнопка быстрого перехода к интерактивной шпаргалке и редактору привязок клавиш.
- **Футер версии** — отображает текущую версию `agentmux` и хэш коммита.

## 2. Appearance

- **Custom CSS** — живой редактор CSS поверх интерфейса приложения с кнопками **Apply** и **Reset**.
- **Available CSS Variables** — раскрывающийся справочник переменных, сгруппированный по разделам **Surface**, **Text**, **Interactive**, **Border**, **Palette** и **Semantic** (`--background`, `--sidebar`, `--primary`, `--ui-purple`, `--positive`, `--claude-active` и др.).

Рецепты оформления смотрите в разделе [Custom CSS](/agentmux/ru/docs/custom-css/).

## 3. Terminal

- **Terminal Color Theme** — раздельные сетки тем **Dark** и **Light** для `xterm.js` (например, Catppuccin, Dracula, Tokyo Night, GitHub Light), которые автоматически переключаются при смене темы приложения.
- **Mobile Touch Key Bar** — настройка появления экранной панели помощников (`Esc`, `Tab`, `Ctrl`, стрелки, `Paste`) над мобильной клавиатурой: **Auto** (только на сенсорных устройствах), **Always** или **Never**.

## 4. Agent

Управляет параметрами по умолчанию для вкладок AI-агентов, запускаемых с панели:

- **Skip Permission Checks** — передаёт `--dangerously-skip-permissions` в **Claude** и **Gemini (`agy`)**, а также `--yolo` в **Codex**. Включайте только на доверенных репозиториях.
- **Show Terminal with Agent** — когда **On**, вкладки агентов открываются с живым видом Chat/Timeline и исходным терминалом **бок о бок**; когда **Off**, Chat/Timeline занимает всю панель (переключать режимы можно в любой момент).
- **Git Help Agent** — выбор провайдера (**Claude**, **Codex** или **Gemini**), который получает контекст при нажатии **Ask Agent** на ошибке Git Sync.
- **Daily Report Agent** — выбор провайдера (**Claude**, **Codex** или **Gemini**), формирующего сводки в **Заметках (Notes)**.

## 5. CLI Profiles

Создание, редактирование, дублирование, включение и удаление переиспользуемых пресетов из `~/.purplemux/cli-profiles.json`:

- Выберите **Base Provider** (`claude`, `codex`, `agy`, `pi`, `omp` или `custom`), добавьте дополнительные флаги или полную команду, задайте необязательный **Default Prompt** и включите **Use Git worktree by default**.
- Включённые профили отображаются и в меню **+** в один клик, и в диалоге **Launch Session**.

Подробнее: [Поддерживаемые агенты и профили CLI](/agentmux/ru/docs/agents-cli-profiles/).

## 6. Notifications

- **Enable Web Push Notifications** — подписывает текущий браузер/PWA (требуется HTTPS или `localhost`). Показывает понятное предупреждение, если браузер отклонил разрешение или Push API недоступен.
- **Subscribed Devices** — список зарегистрированных устройств с меткой платформы (`Apple`, `Chrome / Android`, `Firefox`, `Windows`), отметкой **This device** и возможностью удалить устаревшие подписки.
- **Completion Toasts** — включение/отключение всплывающих уведомлений в интерфейсе по завершении хода агента, настройка **Toast Duration** (`1–60` секунд) и независимый выбор позиции на экране для **Desktop** и **Mobile**.

## 7. Editor

Настройка действия **Open in Editor**, отображаемого в рабочих пространствах и просмотре diff:

- **Пресеты**: **Off**, **VS Code**, **Cursor**, **code-server** или **Custom**.
- **code-server**: укажите HTTP/HTTPS URL (добавляет `?folder=...`).
- **Custom template**: введите любой URI или шаблон URL с `{folder}` или `{folderEncoded}` (например, `myeditor://open?path={folderEncoded}`), с живым предпросмотром под полем.

## 8. Auth

- **Change Password** — установка или смена пароля входа на панель (хэшируется с помощью `scrypt` в `~/.purplemux/config.json`). Содержит кнопку кубика для генерации случайного 8-символьного hex-пароля.
- Применение нового пароля требует перезапуска сервера/приложения. Чтобы сбросить забытый пароль, удалите `~/.purplemux/config.json` и перезапустите сервер для повторного онбординга.

## 9. Tailscale

- Проверка статуса установки/подключения Tailscale и управление удалённым HTTPS-доступом через Tailscale Serve (`tailscale serve --bg 8022`). Подробнее: [Доступ через Tailscale](/agentmux/ru/docs/tailscale/).

## 10. Quick Prompts

- Управление чипами быстрых промптов над строкой ввода Chat/Timeline (`~/.purplemux/quick-prompts.json`): перетаскивайте за ручки для изменения порядка, включайте/выключайте встроенные промпты (**Commit**, **Simplify**), добавляйте/редактируйте/удаляйте свои многострочные промпты или сбрасывайте настройки по умолчанию.

## 11. Sidebar Items

- Настройка ярлыков в нижней части боковой панели (`~/.purplemux/sidebar-items.json`): перетаскивание для сортировки, отключение встроенных ссылок или добавление своих URL с поиском по иконкам `lucide-react`.

## 12. System

- **Network Access** — политика сетевого биндинга: **Localhost only** (`127.0.0.1`), **Tailscale** или **All interfaces** (`0.0.0.0`). Блокируется при переопределении через переменную окружения `HOST`; переключение с localhost требует перезапуска.
- **Start Server at Login** *(только приложение Electron для macOS)* — устанавливает и управляет LaunchAgent `com.purplemux.server`.
- **Show System Resources** *(только приложение Electron)* — включает индикаторы загрузки CPU/RAM в интерфейсе.
- **Attached Images** — **Clean now** немедленно удаляет все временные загруженные изображения в `~/.purplemux/uploads/` (файлы старше 24 часов также очищаются при запуске).
- **Reset tmux Server** — деструктивный сброс (`Reset`), перезапускающий изолированное состояние tmux `purple` через `/reset`.

## Что дальше

- **[Боковая панель и опции агентов](/agentmux/ru/docs/sidebar-options/)** — подробнее о быстрых промптах, ссылках боковой панели и переключателях агентов.
- **[Каталог данных](/agentmux/ru/docs/data-directory/)** — точные JSON-файлы, стоящие за каждой вкладкой настроек.
- **[Безопасность и аутентификация](/agentmux/ru/docs/security-auth/)** — хэширование пароля, `x-pmux-token` и безопасный сетевой биндинг.
