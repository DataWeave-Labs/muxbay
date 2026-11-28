---
title: Espacios de trabajo y grupos
description: Organiza pestañas relacionadas en espacios de trabajo, agrúpalos en la barra lateral y mueve pestañas activas entre espacios sin interrupción.
eyebrow: Espacios de trabajo y terminal
permalink: /es/docs/workspaces-groups/index.html
---
{% from "docs/callouts.njk" import callout %}

Un espacio de trabajo es una carpeta de pestañas relacionadas — la terminal, el panel de diff y las sesiones de agentes IA de un proyecto viven juntos. Cuando tengas varios, los grupos en la barra lateral los mantienen ordenados, y puedes mover pestañas activas entre espacios de trabajo en cualquier momento.

## Qué contiene un espacio de trabajo

Cada espacio de trabajo tiene su propio:

- **Directorio principal** — donde arrancan los shells de las nuevas pestañas estándar (`directories[0]`). Abrir pestañas de worktree Git aislado nunca sobrescribe este directorio raíz.
- **Pestañas y paneles** — terminales, sesiones de Claude / Codex / Gemini (`agy`) / Pi / `omp`, perfiles CLI personalizados, paneles de diff y paneles de navegador web.
- **Disposición** — proporciones de división, foco y pestaña activa en cada panel.

Todo el estado de disposición persiste en `~/.purplemux/workspaces.json` y `~/.purplemux/workspaces/{wsId}/layout.json`. Cerrar el navegador no disuelve el espacio de trabajo; tmux mantiene abiertos los shells y la disposición permanece intacta.

## Crear un espacio de trabajo

La primera ejecución te da un espacio de trabajo predeterminado. Para añadir otro:

1. Haz clic en **+ Nuevo espacio de trabajo** arriba de la barra lateral, o pulsa <kbd>⌘N</kbd> / <kbd>Ctrl+N</kbd>.
2. Nómbralo y elige un directorio predeterminado — normalmente la raíz del repo de ese proyecto.
3. Pulsa Enter. Se abre el espacio de trabajo vacío.

{% call callout('tip', 'Elige bien el directorio inicial') %}
El directorio principal es el cwd inicial de cada nuevo shell en este espacio de trabajo (y el repositorio comprobado cuando activas un worktree Git aislado en Iniciar sesión).
{% endcall %}

## Mover pestañas activas entre espacios de trabajo

¿Necesitas reorganizar pestañas sin reiniciar un agente o compilación en curso? Tienes dos formas de mover una pestaña activa a otro espacio de trabajo:

- **Arrastrar y soltar** — arrastra cualquier pestaña desde su barra de pestañas y suéltala sobre el espacio de trabajo destino en la barra lateral.
- **Menú contextual** — clic derecho en la pestaña → **Mover al espacio de trabajo** → elige el espacio de destino.

Por debajo, agentmux llama a `POST /api/layout/pane/[paneId]/tabs/[tabId]/move-workspace`, renombra la sesión tmux subyacente (`tmux rename-session`) y migra el estado de `StatusManager` antes de actualizar ambas disposiciones — así que el proceso sigue ejecutándose sin cortes.

## Renombrar y eliminar

En la barra lateral, haz clic derecho en un espacio de trabajo (o usa el menú de tres puntos) para **Renombrar** y **Eliminar**. Renombrar también está asignado a <kbd>⌘⇧R</kbd> / <kbd>Ctrl+Shift+R</kbd> para el espacio de trabajo activo.

Eliminar un espacio de trabajo cierra sus sesiones tmux y lo quita de `workspaces.json`. No se puede deshacer.

## Cambiar de espacio de trabajo

Haz clic en cualquier espacio de trabajo en la barra lateral o usa la fila de números:

| Acción | macOS | Linux / Windows |
|---|---|---|
| Cambiar al espacio de trabajo 1–9 | <kbd>⌘1</kbd> – <kbd>⌘9</kbd> | <kbd>Ctrl+1</kbd> – <kbd>Ctrl+9</kbd> |
| Mostrar/ocultar barra lateral | <kbd>⌘B</kbd> | <kbd>Ctrl+B</kbd> |
| Cambiar modo de barra lateral (Espacios ↔ Sesiones) | <kbd>⌘⇧B</kbd> | <kbd>Ctrl+Shift+B</kbd> |

El orden en la barra lateral es el orden al que corresponden las teclas numéricas. Arrastra un espacio de trabajo arriba o abajo para cambiar su posición.

## Agrupar espacios de trabajo

Cuando tengas varios espacios de trabajo, agrúpalos arrastrando y soltando en la barra lateral:

- **Crear un grupo** — arrastra un espacio de trabajo sobre otro y la barra lateral ofrecerá agruparlos.
- **Renombrar** — clic derecho en la cabecera del grupo.
- **Reordenar** — arrastra grupos arriba y abajo, o arrastra espacios de trabajo dentro y fuera.
- **Contraer** — haz clic en la flecha de la cabecera del grupo.

Los grupos son pura organización visual. <kbd>⌘1</kbd> – <kbd>⌘9</kbd> sigue recorriendo el orden plano de arriba abajo.

## Siguientes pasos

- **[Pestañas, paneles y arrastrar](/agentmux/es/docs/tabs-panes/)** — dividir, reordenar y arrastrar pestañas.
- **[tmux y sesiones huérfanas](/agentmux/es/docs/orphan-tmux-sessions/)** — recuperar sesiones sin adjuntar desde la pestaña **SESIONES** de la barra lateral.
- **[Guardar y restaurar disposiciones](/agentmux/es/docs/save-restore/)** — cómo sobreviven los espacios de trabajo al cierre del navegador y reinicios del servidor.
