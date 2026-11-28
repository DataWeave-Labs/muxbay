---
title: Copiar, pegar y menús contextuales
description: Cómo funcionan copiar y pegar en el portapapeles sobre HTTPS, HTTP plano (LAN/Tailscale), OSC 52, menús contextuales de terminal y pestañas, y botones de copia en el chat.
eyebrow: Espacios de trabajo y terminal
permalink: /es/docs/clipboard-context-menus/index.html
---
{% from "docs/callouts.njk" import callout %}

Copiar desde o pegar en una terminal basada en navegador falla de formas sutiles sobre HTTP plano (por ejemplo, una IP de LAN o una dirección de Tailscale sin cifrar). **agentmux** envuelve la E/S del portapapeles, la selección de terminal y los menús contextuales para que copiar y pegar sea fiable en escritorio y móvil sin robar el foco de la terminal.

## Atajos de teclado

| Acción | macOS | Linux / Windows | Notas |
|---|---|---|---|
| Copiar selección de terminal | <kbd>⌘C</kbd> | <kbd>Ctrl+Shift+C</kbd> | Copia la selección activa; envía `SIGINT` solo si no hay nada seleccionado |
| Pegar en la terminal | <kbd>⌘V</kbd> | <kbd>Ctrl+Shift+V</kbd> | Lee el portapapeles en HTTPS; abre el diálogo Pegar en HTTP si está bloqueado |
| Limpiar búfer de terminal | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> | Limpia solo el viewport visible; el shell sigue ejecutándose |
| Enviar dentro del diálogo Pegar | <kbd>⌘Enter</kbd> | <kbd>Ctrl+Enter</kbd> | Inserta texto sin pulsar Enter en el shell |

## HTTPS vs. HTTP plano (LAN / Tailscale)

Los navegadores restringen `navigator.clipboard.readText()` y `writeText()` asíncrono a contextos seguros (`https://` o `http://localhost`).

- **Copiar (`src/lib/clipboard.ts`)**: En orígenes seguros, agentmux usa `navigator.clipboard.writeText()`. En orígenes HTTP planos (como `http://192.168.x.x:8022`), recurre de forma síncrona a un `<textarea>` oculto + `document.execCommand('copy')` **antes de cualquier `await`** para preservar la activación transitoria del usuario, y restaura el foco a la terminal inmediatamente después.
- **Pegar**: Cuando `navigator.clipboard.readText()` no está disponible o es denegado, al hacer clic en **Pegar** (o pulsar <kbd>Ctrl+Shift+V</kbd>) se abre automáticamente el **diálogo Pegar**.

{% call callout('tip', 'Mejor experiencia sobre Tailscale') %}
Usar [Tailscale Serve](/agentmux/es/docs/tailscale/) te da HTTPS automático (`https://<machine>.<tailnet>.ts.net`), desbloqueando lectura/escritura nativa asíncrona del portapapeles y notificaciones Web Push.
{% endcall %}

## El diálogo Pegar (Pegar vs. Pegar y enviar)

Siempre que no esté permitida la lectura directa del portapapeles — o cuando hagas clic en el botón **Pegar** de la barra de herramientas en escritorio o móvil — **agentmux** abre el diálogo Pegar (`TerminalPasteDialog`):

- **Pegar** (<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>) — envía el texto limpiamente al shell mediante bracketed paste (`pasteTerminalText`) sin enviar Enter. Seguro para comandos multilínea o para revisar antes de ejecutar.
- **Pegar y enviar** — inserta el texto y añade un salto de línea/retorno de carro para que el comando o prompt se ejecute al instante.

En dispositivos táctiles se muestra un botón compacto **Pegar** en la barra de herramientas de la terminal para que los usuarios móviles peguen fragmentos multilínea con fiabilidad.

## Respaldo OSC 52

Las herramientas remotas dentro de tmux (como `vim`, `neovim` o `less` configurados con OSC 52) emiten secuencias de escape de terminal al copiar texto. agentmux captura la última carga útil OSC 52 por panel de terminal:

- Una notificación toast te permite copiarla con un clic si el navegador bloqueó las escrituras en segundo plano al portapapeles.
- En el menú contextual de la terminal, si no hay ninguna selección de xterm.js resaltada actualmente, **Copiar** se convierte en **Copiar última selección** y copia la carga OSC 52 más reciente.

## Menú contextual de clic derecho en terminal

Hacer clic derecho dentro de cualquier terminal abre el menú contextual personalizado de la terminal (sin activar el modo ratón de tmux ni borrar tu selección de xterm.js):

| Elemento | Atajo | Qué hace |
|---|---|---|
| **Copiar** / **Copiar última selección** | <kbd>⌘C</kbd> / <kbd>Ctrl+Shift+C</kbd> | Copia el texto seleccionado en la terminal o recurre al último búfer OSC 52 |
| **Pegar** | <kbd>⌘V</kbd> / <kbd>Ctrl+Shift+V</kbd> | Pega desde el portapapeles o abre el diálogo Pegar |
| **Seleccionar todo** | — | Selecciona todo el búfer de scrollback de xterm.js |
| **Copiar salida…** | — | Abre el cajón completo desplazable de captura de terminal para inspeccionar o copiar salidas grandes limpiamente |
| **Limpiar** | <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | Limpia el viewport visible |

{% call callout('note', '¿Necesitas el menú contextual nativo del navegador?') %}
Mantén pulsado <kbd>Shift</kbd> y haz clic derecho (<kbd>Shift+Clic derecho</kbd>) en cualquier parte dentro de una terminal para omitir el menú personalizado y abrir el menú contextual nativo de tu navegador (Inspeccionar, Traducir, Ortografía, etc.).
{% endcall %}

## Menú contextual de clic derecho en pestaña

Hacer clic derecho en cualquier pestaña de la barra de pestañas de un panel abre acciones específicas para esa pestaña:

- **Renombrar** — renombrado en línea de la etiqueta de la pestaña.
- **Copiar salida de terminal…** — abre el cajón desplazable de captura de salida (para pestañas de terminal/agente).
- **Copiar ruta de worktree** — copia la ruta completa de una pestaña de worktree Git aislado bajo `~/.purplemux/worktrees/`.
- **Mover al espacio de trabajo** — submenú que lista todos los demás espacios de trabajo; mueve la pestaña activa y renombra su sesión tmux in situ sin matar el proceso en ejecución.
- **Cerrar** / **Cerrar otras pestañas** — cierra la pestaña (con confirmación de cambios sin confirmar en pestañas de worktree) o cierra las pestañas hermanas del mismo panel.

## Botones de copia en Chat / Línea temporal

En el modo **Chat / Línea temporal**, cada bloque de código renderizado y cada mensaje del asistente incluye un botón accesible **Copiar** de un clic que usa el mismo ayudante HTTPS/HTTP de portapapeles, de modo que copiar fragmentos sobre LAN o Tailscale nunca te hace perder tu posición.

## Siguientes pasos

- **[Pestañas, paneles y arrastrar](/agentmux/es/docs/tabs-panes/)** — reordenar pestañas y arrastrar pestañas activas entre espacios de trabajo.
- **[Worktrees Git y diálogo de inicio](/agentmux/es/docs/worktrees-launch/)** — copiar rutas de worktree e iniciar con un prompt inicial.
- **[Acceso por Tailscale](/agentmux/es/docs/tailscale/)** — habilita HTTPS automático para acceso nativo fluido al portapapeles.
