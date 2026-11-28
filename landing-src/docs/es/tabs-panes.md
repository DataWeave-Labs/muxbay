---
title: Pestañas, paneles y arrastrar
description: Cómo funcionan las pestañas y paneles divididos dentro de un espacio de trabajo, todas las plantillas de panel, menús contextuales de pestaña e interacciones de arrastrar y soltar.
eyebrow: Espacios de trabajo y terminal
permalink: /es/docs/tabs-panes/index.html
---
{% from "docs/callouts.njk" import callout %}

Un espacio de trabajo se divide en **paneles**, y cada panel contiene una pila de **pestañas**. Las divisiones te dan vistas paralelas; las pestañas permiten que un panel aloje múltiples shells, agentes IA, diffs y vistas previas de navegador sin robar espacio en pantalla.

## Pestañas y plantillas de panel

Cada pestaña de shell está adjunta a una sesión `tmux -L purple` aislada. El título de la pestaña se actualiza con el proceso en primer plano (o conserva tu nombre personalizado / nombre de rama en pestañas de worktree).

| Acción | macOS | Linux / Windows |
|---|---|---|
| Nueva pestaña | <kbd>⌘T</kbd> | <kbd>Ctrl+T</kbd> |
| Cerrar pestaña | <kbd>⌘W</kbd> | <kbd>Ctrl+W</kbd> |
| Pestaña anterior | <kbd>⌘⇧[</kbd> | <kbd>Ctrl+Shift+[</kbd> |
| Pestaña siguiente | <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+]</kbd> |
| Ir a pestaña 1–9 | <kbd>⌃1</kbd> – <kbd>⌃9</kbd> | <kbd>Alt+1</kbd> – <kbd>Alt+9</kbd> |

Haz clic en **+** al final de la barra de pestañas (o pulsa <kbd>⌘T</kbd> / <kbd>Ctrl+T</kbd>) para lanzar:

- **Terminal** — shell estándar
- **Claude**, **Codex**, **Gemini (`agy`)**, **Pi / Oh My Pi (`omp`)** — sesiones de agentes IA con línea temporal en vivo + terminal
- **Perfiles CLI** — cualquier preset personalizado guardado en **Configuración → Perfiles CLI**
- **Iniciar sesión…** — lanzador completo con Prompt inicial opcional y worktree Git aislado
- **Diff** — cambios de Git, historial de commits y controles de sincronización
- **Navegador web** — navegador integrado (app Electron en macOS)

## Interacciones de arrastrar y soltar

**agentmux** soporta arrastrar y soltar en cuatro superficies:

1. **Reordenar pestañas en un panel** — arrastra cualquier pestaña horizontalmente a lo largo de su barra de pestañas.
2. **Mover una pestaña activa a otro espacio de trabajo** — arrastra cualquier pestaña directamente sobre otro espacio de trabajo en la barra lateral. agentmux llama a `tmux rename-session` y migra el estado de `StatusManager` para que el shell o agente IA siga corriendo sin interrupción.
3. **Redimensionar paneles divididos** — arrastra el divisor entre dos paneles cualesquiera.
4. **Organizar espacios de trabajo y configuración** — arrastra espacios de trabajo a grupos en la barra lateral, arrastra imágenes/archivos a la barra de entrada de Chat/Línea temporal para adjuntarlos, y arrastra las asas en **Configuración → Prompts rápidos** o **Elementos de barra lateral** para reordenar.

## Menú contextual de clic derecho en pestaña

Hacer clic derecho en una pestaña da acceso rápido a:

| Acción | Descripción |
|---|---|
| **Renombrar** | Edita en línea la etiqueta de la pestaña |
| **Copiar salida de terminal…** | Abre el cajón desplazable de captura para el panel tmux de la pestaña |
| **Copiar ruta de worktree** | Copia la ruta aislada `~/.purplemux/worktrees/...` (solo pestañas de worktree) |
| **Mover al espacio de trabajo** | Submenú para mover la pestaña activa a cualquier otro espacio de trabajo sin reiniciar |
| **Cerrar** / **Cerrar otras pestañas** | Cierra la pestaña (comprobando archivos modificados en pestañas de worktree) o cierra pestañas hermanas |

## Dividir paneles

Las pestañas comparten espacio de pantalla. Para ver dos cosas a la vez, divide el panel.

| Acción | macOS | Linux / Windows |
|---|---|---|
| Dividir a la derecha | <kbd>⌘D</kbd> | <kbd>Ctrl+D</kbd> |
| Dividir abajo | <kbd>⌘⇧D</kbd> | <kbd>Ctrl+Shift+D</kbd> |

Una nueva división hereda el directorio raíz principal del espacio de trabajo y arranca con una pestaña de terminal vacía. Cada panel tiene su propia barra de pestañas, así que el panel derecho puede mostrar el visor de diff mientras el izquierdo ejecuta un agente IA.

## Mover el foco entre paneles

Usa los atajos direccionales — recorren el árbol de divisiones, así que <kbd>⌘⌥→</kbd> desde un panel profundamente anidado aterriza en el visualmente adyacente.

| Acción | macOS | Linux / Windows |
|---|---|---|
| Enfocar izquierda | <kbd>⌘⌥←</kbd> | <kbd>Ctrl+Alt+←</kbd> |
| Enfocar derecha | <kbd>⌘⌥→</kbd> | <kbd>Ctrl+Alt+→</kbd> |
| Enfocar arriba | <kbd>⌘⌥↑</kbd> | <kbd>Ctrl+Alt+↑</kbd> |
| Enfocar abajo | <kbd>⌘⌥↓</kbd> | <kbd>Ctrl+Alt+↓</kbd> |

## Redimensionar e igualar

Arrastra el divisor entre paneles para control fino o usa el teclado.

| Acción | macOS | Linux / Windows |
|---|---|---|
| Redimensionar izquierda | <kbd>⌘⌃⇧←</kbd> | <kbd>Ctrl+Alt+Shift+←</kbd> |
| Redimensionar derecha | <kbd>⌘⌃⇧→</kbd> | <kbd>Ctrl+Alt+Shift+→</kbd> |
| Redimensionar arriba | <kbd>⌘⌃⇧↑</kbd> | <kbd>Ctrl+Alt+Shift+↑</kbd> |
| Redimensionar abajo | <kbd>⌘⌃⇧↓</kbd> | <kbd>Ctrl+Alt+Shift+↓</kbd> |
| Igualar divisiones | <kbd>⌘⌥=</kbd> | <kbd>Ctrl+Alt+=</kbd> |

## Limpiar la pantalla

| Acción | macOS | Linux / Windows |
|---|---|---|
| Limpiar pantalla | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> |

Solo se borra el búfer visible de scrollback; el shell subyacente sigue ejecutándose.

## Siguientes pasos

- **[Copiar, pegar y menús contextuales](/agentmux/es/docs/clipboard-context-menus/)** — selección en terminal, respaldo HTTP del portapapeles, OSC 52 y Pegar y enviar.
- **[Worktrees Git y diálogo de inicio](/agentmux/es/docs/worktrees-launch/)** — ejecuta agentes en paralelo en ramas aisladas.
- **[tmux y sesiones huérfanas](/agentmux/es/docs/orphan-tmux-sessions/)** — adjunta o limpia sesiones sin adjuntar.
