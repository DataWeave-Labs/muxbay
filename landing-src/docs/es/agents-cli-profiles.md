---
title: Agentes compatibles y perfiles CLI
description: Ejecuta Claude Code, Codex, Gemini (agy), Pi, Oh My Pi (omp) y perfiles CLI personalizados lado a lado con líneas temporales en vivo, cuotas y presets reutilizables.
eyebrow: Agentes IA y modos
permalink: /es/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** es un cockpit de ingeniería multiagente. Puedes ejecutar **Claude Code**, **OpenAI Codex**, **Google Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)** y tus propias herramientas CLI personalizadas lado a lado en el mismo espacio de trabajo — y guardar **Perfiles CLI** reutilizables para lanzarlos en 1 clic.

## Matriz de agentes compatibles

| Agente | Línea temporal en vivo | Cuotas 5h / 7d | Reanudar sesión | Worktrees Git | Prompt inicial | Flag Skip Permissions |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline (`statusline.sh`) | ✅ 1 clic y auto-reanudar | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ Integrado | ✅ Lista y GPTWork compartido | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ Transcript JSONL | ✅ `antigravity-quota-gauge` | ✅ Lista y <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` y hook TUI | ✅ | ✅ | — |
| **Perfiles personalizados** | Terminal (o UI base) | Vía `baseProvider` | Vía comando | ✅ Opcional por defecto | ✅ `defaultPrompt` | Comando / flags propios |

## Aspectos destacados por proveedor

### Claude Code
- Lee transcripts JSONL desde `~/.claude/projects/` y actualiza el estado en tiempo real (`busy`, `needs-input`, `ready-for-review`) mediante hooks (`~/.purplemux/hooks.json`).
- Rastrea cuotas 5h/7d mediante `~/.purplemux/statusline.sh`.
- Soporta reanudación en 1 clic, reanudación automática al reiniciar el servidor y `--dangerously-skip-permissions` cuando **Omitir comprobaciones de permisos** está habilitado.

### OpenAI Codex
- Lee `~/.codex/sessions/` y rastrea los límites de uso integrados.
- Soporta `--yolo` cuando **Omitir comprobaciones de permisos** está habilitado.
- Puede adjuntarse directamente a sesiones tmux compartidas de **GPTWork** Codex (`GPTWORK_CODEX_TUI_TRANSPORT=tmux`) mediante manifiestos `pt-gptwork-*` sin lanzar un proceso duplicado — y cerrar una pestaña compartida nunca mata la sesión de GPTWork.

### Gemini (`agy`)
- Paneles nativos `agy-cli` con línea temporal de transcript JSONL en vivo, lista de sesiones del espacio de trabajo (`/api/agy/sessions`) y hooks de estado (`agy-hook.sh`).
- Muestra barras de cuota 5h/7d en la barra lateral leyendo `~/.cache/antigravity-quota-gauge/latest.json`.
- Incluido en analíticas `/stats`, **Agente de ayuda Git**, **Informes diarios**, **Omitir comprobaciones de permisos** (`--dangerously-skip-permissions`) y cambio rápido de modo (<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>).

### Pi & Oh My Pi (`omp`)
- Paneles dedicados que leen `~/.pi/` y `~/.omp/` con streaming de línea temporal, lanzamiento `--resume` / `--session` y seguimiento en vivo de cambios `/resume` dentro de la TUI mediante el hook `session_before_switch`.

## Perfiles CLI configurables

En lugar de escribir los mismos flags de CLI, overrides de modelo o prompts cada vez que abres una pestaña, define **Perfiles CLI** reutilizables en **Configuración (<kbd>⌘,</kbd>) → Perfiles CLI**.

Los perfiles se guardan de forma persistente en `~/.purplemux/cli-profiles.json`.

### Campos del perfil

| Campo | Descripción |
|---|---|
| **Nombre del perfil** | Etiqueta visible en el menú **+**, el diálogo móvil de nueva pestaña y el diálogo Iniciar sesión (hasta 60 caracteres) |
| **Proveedor base** | `claude`, `codex`, `agy` (Gemini), `pi`, `omp` o `custom` |
| **Flags extra** *(para proveedores integrados)* | Se añaden al comando de lanzamiento del proveedor (p. ej., `--model opus`, `--sandbox workspace-write`) |
| **Comando completo** *(para `custom`)* | Comando de shell completo a ejecutar dentro de la nueva pestaña de terminal (una línea, obligatorio para `custom`) |
| **Prompt predeterminado** *(opcional)* | Se pre-rellena como Prompt inicial al lanzar desde Iniciar sesión (o se encola automáticamente al lanzar) |
| **Usar worktree Git por defecto** | Activa automáticamente la creación de worktree aislado cuando se selecciona este perfil en Iniciar sesión |
| **Interruptor Habilitado** | Alterna la visibilidad en los menús de lanzamiento sin borrar el perfil |

### Presets de ejemplo

- **Claude Opus Reviewer**: Base `claude` · Flags extra `--model opus` · Worktree por defecto `Activado` · Prompt predeterminado `"Review the current branch diff for regressions and missing tests."`
- **Gemini Fast Fix**: Base `agy` · Flags extra *(cualquier flag CLI personalizado)* · Worktree por defecto `Activado`
- **Custom Aider / Script**: Base `custom` · Comando `aider --watch-files` · Se ejecuta en una pestaña de terminal dedicada

{% call callout('tip', '1 clic o Iniciar sesión') %}
Los Perfiles CLI habilitados aparecen directamente en el menú **+** para lanzarlos en 1 clic, y en el desplegable de destino dentro de **Iniciar sesión…**, donde puedes ajustar el prompt, la rama o el worktree antes de empezar.
{% endcall %}

## Siguientes pasos

- **[Modo terminal y chat (línea temporal)](/agentmux/es/docs/live-session-view/)** — alterna entre línea temporal, terminal, vista lado a lado y diff.
- **[Worktrees Git y diálogo de inicio](/agentmux/es/docs/worktrees-launch/)** — lanza cualquier agente o perfil en un worktree de rama aislado.
- **[Guía completa de configuración](/agentmux/es/docs/settings-reference/)** — configura Omitir comprobaciones de permisos y proveedores predeterminados.
