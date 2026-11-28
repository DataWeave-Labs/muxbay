---
title: tmux y sesiones huérfanas
description: Cómo agentmux aísla cada sesión en tmux -L purple, detecta sesiones huérfanas sin adjuntar y te permite adjuntarlas o limpiarlas con seguridad.
eyebrow: Espacios de trabajo y terminal
permalink: /es/docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

Cada pestaña de terminal y de agente en **agentmux** se ejecuta dentro de un servidor tmux aislado para que las sesiones sobrevivan a recargas del navegador, cortes de red y cambios de dispositivo. A veces — tras un fallo, un comando manual de tmux o un cambio de espacio de trabajo — una sesión tmux sigue ejecutándose en disco sin ninguna pestaña apuntando a ella. **agentmux** saca a la luz estas **sesiones huérfanas** y te permite recuperarlas o limpiarlas con seguridad.

## El socket aislado `purple`

agentmux nunca toca tu `~/.tmux.conf` personal ni tu servidor tmux por defecto:

- **Socket dedicado**: `tmux -L purple`
- **Configuración personalizada**: `src/config/tmux.conf` (tecla prefix deshabilitada, barra de estado oculta, ratón habilitado)
- **Sesiones de pestaña**: nombradas `pt-{wsId}-{paneId}-{tabId}` y registradas en `~/.purplemux/workspaces/{wsId}/layout.json`
- **Sesiones compartidas de GPTWork Codex**: nombradas `pt-gptwork-*` y descubiertas desde manifiestos de GPTWork (propiedad externa de GPTWork; cerrar una pestaña compartida nunca mata la sesión de GPTWork)

## ¿Qué es una sesión tmux huérfana?

Una **huérfana** es una sesión activa ejecutándose en el socket tmux `purple` (`listDetailedSessions()`) que **no está adjunta** a ninguna pestaña activa en ningún layout de espacio de trabajo y no es una sesión externa de GPTWork.

Causas habituales:

- Una caída del servidor o un reinicio forzado antes de completarse la limpieza de una pestaña.
- Crear una sesión manualmente con `tmux -L purple new-session`.
- Eliminar o editar un archivo `layout.json` mientras aún había shells ejecutándose.

## Detectar y gestionar huérfanas en la UI

Cambia la barra lateral a la pestaña **SESIONES** (haz clic en **Sesiones** arriba en la barra lateral, o pulsa <kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd>):

- Cuando existen sesiones huérfanas, la pestaña **SESIONES** muestra una **insignia ámbar** con el recuento exacto.
- Dentro del panel de Sesiones, la sección **tmux huérfanas** lista cada sesión sin adjuntar con su nombre de sesión, directorio de trabajo e info de proceso.

Desde ahí tienes tres acciones:

| Acción | Qué hace |
|---|---|
| **Adjuntar** | Vincula la sesión tmux huérfana a una nueva pestaña en tu espacio de trabajo activo (o seleccionado) y navega directo a ella — no se pierde nada |
| **Matar** | Termina esa única sesión tmux huérfana de inmediato |
| **Limpiar todo** | Abre un diálogo de confirmación y termina todas las sesiones huérfanas sin adjuntar en lote |

{% call callout('tip', 'Recupera primero el trabajo perdido') %}
Antes de hacer clic en **Limpiar todo**, revisa el directorio de trabajo y el título de las huérfanas listadas. Si una compilación larga o un proceso de agente sigue vivo dentro de una, haz clic en **Adjuntar** para traerlo de vuelta a una pestaña del espacio de trabajo.
{% endcall %}

## Guardia de seguridad `409 Conflict`

El backend (`/api/system/tmux-sessions`) contrasta cada sesión contra todos los layouts de espacios de trabajo antes de matarla. Si una sesión está realmente adjunta a una pestaña activa, `DELETE` devuelve **`409 Conflict`** y se niega a matarla — evitando la pérdida accidental de trabajo activo.

## Inspección por API HTTP y CLI

También puedes inspeccionar el socket `purple` directamente desde tu shell:

```bash
# Listar todas las sesiones en el socket aislado de agentmux
tmux -L purple list-sessions
```

O mediante la API del servidor:

- `GET /api/system/tmux-sessions` — devuelve `attachedCount` y el inventario de `orphans`.
- `POST /api/system/tmux-sessions` — adjunta una sesión huérfana especificada a una pestaña de espacio de trabajo.
- `DELETE /api/system/tmux-sessions` — mata una huérfana o limpia todas las huérfanas sin adjuntar (protegido por la guardia `409` de pestaña activa).

## Siguientes pasos

- **[Guardar y restaurar disposiciones](/agentmux/es/docs/save-restore/)** — cómo sobreviven las pestañas activas al cierre del navegador y reinicios del servidor.
- **[Espacios de trabajo y grupos](/agentmux/es/docs/workspaces-groups/)** — mover pestañas vivas entre espacios de trabajo mediante `tmux rename-session`.
- **[Arquitectura](/agentmux/es/docs/architecture/)** — cómo encajan `node-pty`, WebSockets y `tmux -L purple`.
