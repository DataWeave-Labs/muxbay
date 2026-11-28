---
title: Заметки (AI-дайджест дня)
description: Итоговые Markdown-сводки за день по вашим сессиям Claude, Codex и Gemini, генерируемые локально выбранным AI-провайдером.
eyebrow: AI-агенты и режимы
permalink: /ru/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

В конце дня **agentmux** может прочитать ваши транскрипты сессий **Claude Code**, **Codex** и **Gemini (`agy`)** и составить однострочное резюме плюс подробную Markdown-сводку по проектам внутри **Notes** (<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>).

## Что вы получаете за каждый день

- **Однострочное резюме** — краткая выжимка, видная в списке Notes.
- **Подробный вид** — раскрывающийся Markdown-отчёт, сгруппированный по проектам с разделами тем H3 и маркированными итогами, а также счётчиком сессий и заголовком Est. API Value.

## Генерация отчётов и выбор AI-провайдера

Отчёты генерируются по требованию из экрана Notes (**Generate**, **Regenerate** или **Generate all** для последовательного заполнения пропущенных дней).

Выбрать, какой AI CLI пишет сводки, можно в **Settings (<kbd>⌘,</kbd>) → Agent → Daily Report Agent**:

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', 'Язык следует за приложением') %}
Отчёты генерируются на том языке, который выбран в **agentmux** (поддерживаются все 11 локалей). Переключите язык в **Settings → General** и нажмите **Regenerate**, чтобы переписать отчёт за день на нужном языке.
{% endcall %}

## Хранение и сокращения

| Поверхность | Путь |
|---|---|
| Боковая панель | Пункт **Notes** |
| Сокращение | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| Хранилище | `~/.purplemux/stats/daily-reports/<date>.json` |

Все транскрипты и сгенерированные отчёты остаются локально внутри `~/.purplemux/`.

## Что дальше

- **[Использование, квоты и /stats](/agentmux/ru/docs/usage-rate-limits/)** — мультипровайдерные графики токенов и KPI Est. API Value.
- **[Полное руководство по настройкам](/agentmux/ru/docs/settings-reference/)** — смена провайдера Daily Report Agent.
- **[Клавиатурные сокращения](/agentmux/ru/docs/keyboard-shortcuts/)** — включая <kbd>⌘⇧E</kbd> для Notes.
