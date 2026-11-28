---
title: Directorio de datos
description: Estructura completa de ~/.purplemux/ — configuración, espacios de trabajo, perfiles CLI, worktrees Git aislados, hooks de agentes, archivos subidos y caché de stats v4.
eyebrow: Referencia
permalink: /es/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

Todo estado persistente que guarda **agentmux** — configuración, disposiciones, perfiles CLI, worktrees Git aislados, historial de sesiones y cachés — vive bajo **`~/.purplemux/`**. El nombre del directorio se conserva de `purplemux` para que las instalaciones existentes actualicen limpiamente sin migración.

## Estructura de un vistazo

```text
~/.purplemux/
├── config.json              # configuración de la app (auth, tema, idioma, opciones de agentes, CSS personalizado)
├── workspaces.json          # lista de espacios de trabajo + estado de barra lateral
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # árbol recursivo de paneles/pestañas (worktree, profileId, agentState)
│       ├── message-history.json  # historial de entrada por espacio de trabajo
│       └── claude-prompt.md      # contenido de --append-system-prompt-file
├── cli-profiles.json        # perfiles CLI personalizados (Configuración → Perfiles CLI)
├── worktrees/               # worktrees Git aislados gestionados por pestaña
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # configuración de hooks + statusline de Claude Code (generado)
├── status-hook.sh           # hook de estado de agente → POST /api/status/hook (generado, 0755)
├── statusline.sh            # statusline de Claude → POST /api/status/statusline (generado, 0755)
├── agy-hook.sh              # script de hook de estado de Gemini (agy) (generado, 0755)
├── rate-limits.json         # último JSON de statusline
├── session-history.json     # registro de sesiones de agentes completadas (entre espacios)
├── quick-prompts.json       # prompts rápidos personalizados + integrados deshabilitados
├── sidebar-items.json       # elementos personalizados de barra lateral + integrados deshabilitados
├── vapid-keys.json          # par de claves VAPID de Web Push (generado)
├── push-subscriptions.json  # suscripciones a endpoints Web Push
├── cli-token                # token de autenticación CLI (generado)
├── port                     # puerto actual del servidor
├── pmux.lock                # bloqueo de instancia única {pid, port, startedAt}
├── logs/                    # archivos de log pino-roll
├── uploads/                 # imágenes y archivos adjuntos desde la barra de entrada del chat
└── stats/                   # caché multi-proveedor /stats v4 e informes diarios de IA
```

Los archivos que contienen secretos (configuración, tokens, disposiciones, claves VAPID, bloqueo) se escriben de forma atómica (`tmpFile → rename`) con modo `0600`.

## Archivos y directorios clave

| Ruta | Qué almacena | ¿Seguro borrar? |
|---|---|---|
| `config.json` | contraseña con hash `scrypt`, secreto HMAC, tema, idioma, tamaño de fuente, interlineado, overrides de atajos, flags/proveedores de agentes, URL del editor, acceso de red, CSS personalizado | Sí — vuelve a ejecutar el onboarding |
| `workspaces.json` | índice de espacios de trabajo, ancho/estado contraído de barra lateral, ID del espacio activo | Sí — borra espacios de trabajo y pestañas |
| `cli-profiles.json` | perfiles CLI personalizados (`id`, `name`, `baseProvider`, `command`, `defaultPrompt`, `defaultWorktree`, `enabled`) | Sí — limpia perfiles personalizados |
| `worktrees/` | worktrees Git aislados gestionados desde el diálogo Iniciar sesión | Solo vía `git worktree remove` o el diálogo de cierre de worktree |
| `hooks.json`, `status-hook.sh`, `statusline.sh`, `agy-hook.sh` | scripts de hooks de agentes generados y configuración de hooks de Claude | Sí — se regeneran en el próximo arranque |
| `rate-limits.json` | último JSON de statusline de Claude (`ts`, `model`, `five_hour`, `seven_day`, `context`, `cost`) | Sí — se rellena al ejecutarse Claude |
| `session-history.json` | últimas 200 sesiones de agentes completadas entre espacios de trabajo | Sí — limpia el historial |
| `quick-prompts.json`, `sidebar-items.json` | capas `{ custom: […], disabledBuiltinIds: […], order: […] }` | Sí — restaura valores predeterminados |
| `vapid-keys.json` / `push-subscriptions.json` | claves VAPID de Web Push y endpoints del navegador | Borra ambos juntos para restablecer push |
| `cli-token` / `port` / `pmux.lock` | token CLI de 32 bytes (`x-pmux-token`), puerto activo, bloqueo de instancia única | `cli-token`/`port` se regeneran; borra `pmux.lock` solo si no hay proceso vivo |

{% call callout('warning', 'Cuidado con el archivo de bloqueo') %}
Si agentmux se niega a arrancar indicando "already running" cuando no hay ningún proceso vivo, elimina el archivo obsoleto `~/.purplemux/pmux.lock` y vuelve a intentarlo.
{% endcall %}

## `stats/` (`CACHE_VERSION = 4`)

Caché puramente local construida a partir de transcripts de Claude (`~/.claude/projects/`), Codex (`~/.codex/sessions/`) y Gemini (`agy`):

- `stats/cache.json` — agregados diarios v4 deduplicados en zona horaria local (deduplicación por `usageId`).
- `stats/uptime-cache.json` — resumen de minutos activos.
- `stats/daily-reports/{YYYY-MM-DD}.json` — resúmenes diarios de IA generados en **Notas**.

Borra `stats/` en cualquier momento para forzar un recálculo completo.

## `uploads/` y `logs/`

- **`uploads/{wsId}/{tabId}/`** — imágenes y archivos adjuntos (`image/png`, `jpeg`, `gif`, `webp`, máx. 10 MB, modo `0600`). Los archivos de más de 24 h se limpian automáticamente al iniciar, o en cualquier momento desde **Configuración → Sistema → Imágenes adjuntas → Limpiar ahora**.
- **`logs/`** — logs diarios `pino-roll` (retención de 7 archivos). Configura `LOG_LEVEL` / `LOG_LEVELS` — consulta [Puertos y variables de entorno](/agentmux/es/docs/ports-env-vars/).

## Copias de seguridad y reinicio

```bash
# Respaldar todo excepto el bloqueo PID activo
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## Siguientes pasos

- **[Puertos y variables de entorno](/agentmux/es/docs/ports-env-vars/)** — variables de entorno que controlan puertos, enlace y logs.
- **[Worktrees Git y diálogo de inicio](/agentmux/es/docs/worktrees-launch/)** — cómo se gestiona `worktrees/` de forma segura.
- **[Guía completa de configuración](/agentmux/es/docs/settings-reference/)** — cada opción de UI respaldada por `config.json`.
