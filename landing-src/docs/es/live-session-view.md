---
title: Modo terminal y chat (línea temporal)
description: Alterna libremente entre el modo Chat/Línea temporal, modo Terminal crudo, vista dividida lado a lado y Git Diff en cualquier sesión de agente IA.
eyebrow: Agentes IA y modos
permalink: /es/docs/live-session-view/index.html
---
{% from "docs/callouts.njk" import callout %}

Cada pestaña de agente IA en **agentmux** (**Claude Code**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**) está respaldada por un shell real dentro de `tmux -L purple`. Según cómo prefieras trabajar, puedes controlar exactamente la misma sesión viva en **modo Chat / Línea temporal**, **modo Terminal crudo** o **Lado a lado**.

## Tres formas de ver la misma sesión

1. **Modo Chat / Línea temporal** — analiza el transcript JSONL del agente en tiempo real y muestra prompts del usuario, respuestas Markdown, llamadas a herramientas, sub-agentes, tareas y avisos de permisos en línea como tarjetas estructuradas.
2. **Modo Terminal (`xterm.js`)** — vista de terminal interactiva cruda conectada directamente al PTY de tmux. Ideal para slash commands, selectores TUI (`/resume`) o ejecutar comandos shell junto a tu agente.
3. **División lado a lado** — cuando **Configuración → Agente → Mostrar terminal con agente** está habilitado (por defecto), el Chat/Línea temporal estructurado y la Terminal cruda se muestran lado a lado en la misma pestaña para tener ambos sin cambiar de vista.

Cambiar de vista nunca reinicia ni interrumpe al agente — la sesión tmux sigue viva por debajo.

## Atajos de modo de vista

| Modo de vista | macOS | Linux / Windows |
|---|---|---|
| **Terminal** | <kbd>⌘⇧T</kbd> | <kbd>Ctrl+Shift+T</kbd> |
| Línea temporal **Claude** | <kbd>⌘⇧C</kbd> | <kbd>Ctrl+Shift+C</kbd> |
| Línea temporal **Codex** | <kbd>⌘⇧X</kbd> | <kbd>Ctrl+Shift+X</kbd> |
| Línea temporal **Gemini (`agy`)** | <kbd>⌘⇧G</kbd> | <kbd>Ctrl+Shift+G</kbd> |
| Panel **Git Diff** | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

## Qué muestra el Chat / Línea temporal

Cada fila corresponde a una entrada en el transcript JSONL del agente activo:

| Tipo | Qué muestra |
|---|---|
| **Mensaje de usuario** | Tu prompt como burbuja de chat |
| **Mensaje del asistente** | Respuesta renderizada en Markdown con botones **Copiar** de un clic en mensajes y bloques de código |
| **Llamada / grupo de herramientas** | Nombre de herramienta, argumentos y salida (con llamadas consecutivas plegadas limpiamente) |
| **Tarea / plan** | Planes multipaso con progreso de casillas |
| **Sub-agente** | Invocaciones de sub-agentes agrupadas con su propio progreso |
| **Aviso de permiso** | Aprobación en línea que coincide con las opciones del CLI |
| **Compactando** | Indicador sutil mientras se ejecuta la compactación de contexto |

Mientras un agente está `busy`, la barra de estado inferior muestra un spinner de tiempo transcurrido, la acción actual (p. ej., `Reading src/lib/auth.ts`) y un fragmento de texto en vivo.

## Sesión sigue a pestaña y seguimiento TUI de Pi/`omp`

- Cambiar de pestaña muestra inmediatamente la conversación vinculada a esa pestaña en la línea temporal.
- En **Pi** y **`omp`**, ejecutar `/resume` dentro de la TUI sin argumentos CLI se rastrea en vivo mediante el hook `session_before_switch` para que la línea temporal siga automáticamente la sesión recién seleccionada.

## Desplazamiento, anclas y control de teclado

- Se desplaza automáticamente cuando estás abajo; se congela en su sitio cuando subes a leer historial, con un botón flotante **Ir al final**.
- Pulsa <kbd>⌘I</kbd> / <kbd>Ctrl+I</kbd> desde cualquier lugar para enfocar la barra de entrada del Chat.
- Pulsa <kbd>Esc</kbd> mientras un agente está ocupado para enviar una interrupción.

## Siguientes pasos

- **[Agentes compatibles y perfiles CLI](/agentmux/es/docs/agents-cli-profiles/)** — matriz completa de funciones para Claude, Codex, Gemini (`agy`), Pi y `omp`.
- **[Copiar, pegar y menús contextuales](/agentmux/es/docs/clipboard-context-menus/)** — menús contextuales de terminal, respaldo HTTP del portapapeles y botones de copia en chat.
- **[Avisos de permisos](/agentmux/es/docs/permission-prompts/)** — aprueba o deniega llamadas a herramientas desde escritorio o Web Push móvil.
