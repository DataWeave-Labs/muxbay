---
title: Referencia del CLI
description: Todos los subcomandos, tipos de panel y flags de los binarios agentmux, purplemux y pmux.
eyebrow: Referencia
permalink: /es/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`agentmux`** incluye tres nombres de binario equivalentes — `agentmux`, `purplemux` y `pmux` (todos pasan por `bin/purplemux.js`) — usados tanto para lanzar el servidor como para controlar pestañas y navegadores mediante scripts sobre la API HTTP local.

## Dos funciones, un binario

| Forma | Qué hace |
|---|---|
| `agentmux` / `agentmux start` | Inicia el servidor en `:8022` |
| `agentmux <subcommand>` | Habla con la API HTTP CLI de un servidor en ejecución |
| `purplemux ...` / `pmux ...` | Alias retrocompatibles de `agentmux ...` |

## Iniciar el servidor

```bash
agentmux              # por defecto en 127.0.0.1:8022
agentmux start        # inicio explícito
PORT=9000 agentmux    # puerto personalizado
HOST=all agentmux     # enlazar todas las interfaces (0.0.0.0)
```

Consulta [Puertos y variables de entorno](/agentmux/es/docs/ports-env-vars/) para ver todas las variables de entorno.

## Subcomandos

Los subcomandos leen automáticamente `~/.purplemux/port` y `~/.purplemux/cli-token`:

| Comando | Propósito |
|---|---|
| `agentmux workspaces` | Listar espacios de trabajo |
| `agentmux tab list [-w WS]` | Listar pestañas (opcionalmente filtradas a un espacio de trabajo) |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | Crear una nueva pestaña |
| `agentmux tab send -w WS TAB_ID CONTENT...` | Enviar entrada a una pestaña |
| `agentmux tab status -w WS TAB_ID` | Inspeccionar el estado de una pestaña |
| `agentmux tab result -w WS TAB_ID` | Capturar el contenido actual del panel de la pestaña |
| `agentmux tab close -w WS TAB_ID` | Cerrar una pestaña |
| `agentmux tab browser ...` | Controlar una pestaña `web-browser` (solo macOS Electron) |
| `agentmux api-guide` | Imprimir la referencia completa de la API HTTP `/api/cli/*` |
| `agentmux help` | Mostrar ayuda de uso |

### Tipos de panel de `tab create` (`-t` / `--type`)

| Valor | Panel |
|---|---|
| `terminal` | Shell estándar (predeterminado si se omite `-t`) |
| `claude-code` | Sesión de Claude Code |
| `codex-cli` | Sesión de OpenAI Codex CLI |
| `agy-cli` | Sesión de Gemini (`agy`) CLI |
| `agent-sessions` | Selector unificado de sesiones recientes |
| `web-browser` | Navegador integrado (solo macOS Electron) |
| `diff` | Panel de Git diff y sincronización |

### Subcomandos de `tab browser`

Disponibles cuando el tipo de una pestaña es `web-browser` dentro de la app Electron de macOS:

| Subcomando | Qué devuelve |
|---|---|
| `agentmux tab browser url -w WS TAB_ID` | URL actual + título de página |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | Captura PNG (`--full` captura la página completa) |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Entradas recientes de consola |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Peticiones / cuerpos de red recientes |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | Evaluar una expresión JS en la página |

## Ejemplos

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Autenticación (`x-pmux-token`)

Cada petición CLI envía `x-pmux-token: $(cat ~/.purplemux/cli-token)` verificado con `timingSafeEqual`. Sobrescribe con `PMUX_PORT` y `PMUX_TOKEN` si llamas desde un script sin acceso a `~`.

{% call callout('warning') %}
El token CLI otorga control total sobre tu servidor en ejecución. Nunca lo confirmes en Git ni lo compartas. Rótalo eliminando `~/.purplemux/cli-token` y reiniciando.
{% endcall %}

## Siguientes pasos

- **[Puertos y variables de entorno](/agentmux/es/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL` y `HOST`.
- **[tmux y sesiones huérfanas](/agentmux/es/docs/orphan-tmux-sessions/)** — inspecciona `tmux -L purple` directamente.
- **[Arquitectura](/agentmux/es/docs/architecture/)** — cómo llegan las llamadas CLI a `tmux` y `node-pty`.
