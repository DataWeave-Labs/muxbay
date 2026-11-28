---
title: Guía completa de configuración
description: Referencia de cada pestaña y opción en Configuración (⌘, / Ctrl+,) — General, Apariencia, Terminal, Agente, Perfiles CLI, Notificaciones, Editor, Auth, Tailscale, Prompts rápidos, Elementos de barra lateral y Sistema.
eyebrow: Personalización
permalink: /es/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

Abre **Configuración** en cualquier momento con <kbd>⌘,</kbd> (macOS) o <kbd>Ctrl+,</kbd> (Linux/Windows), o desde el botón de engranaje en la barra lateral. La configuración se organiza en **12 pestañas** y se guarda localmente en `~/.purplemux/config.json` (además de archivos JSON dedicados para perfiles, prompts y enlaces de la barra lateral).

## 1. General

- **Idioma** — cambia la interfaz y los informes diarios de IA entre **11 idiomas**: English, 한국어, 日本語, 中文（简体）, 中文（繁體）, Español, Français, Deutsch, Português (BR), Русский, Türkçe.
- **Tema** — **Claro**, **Oscuro** o **Sistema** (sincronizado con el tema nativo de macOS en la app Electron).
- **Tamaño de fuente** — **Normal**, **Grande** o **Muy grande**.
- **Interlineado** — **Compacto**, **Normal**, **Amplio** o **Personalizado** (campo numérico de `line-height`).
- **Atajos de teclado** — botón para ir directo a la hoja interactiva de atajos y editor de teclas.
- **Pie de versión** — muestra la versión en ejecución de `agentmux` y el hash del commit.

## 2. Apariencia

- **CSS personalizado** — editor CSS en vivo inyectado sobre la interfaz con acciones **Aplicar** y **Restablecer**.
- **Variables CSS disponibles** — referencia desplegable agrupada en tokens de **Surface**, **Text**, **Interactive**, **Border**, **Palette** y **Semantic** (`--background`, `--sidebar`, `--primary`, `--ui-purple`, `--positive`, `--claude-active`, etc.).

Consulta [CSS personalizado](/agentmux/es/docs/custom-css/) para ver recetas.

## 3. Terminal

- **Tema de color de terminal** — cuadrículas independientes de temas **Oscuros** y **Claros** para `xterm.js` (p. ej., Catppuccin, Dracula, Tokyo Night, GitHub Light), cambiando automáticamente al cambiar el tema de la app.
- **Barra táctil móvil** — elige cuándo aparece la barra auxiliar en pantalla (`Esc`, `Tab`, `Ctrl`, flechas, `Paste`) sobre teclados móviles: **Auto** (solo dispositivos táctiles), **Siempre** o **Nunca**.

## 4. Agente

Controla los valores predeterminados para pestañas de agentes IA lanzadas desde el panel:

- **Omitir comprobaciones de permisos** — pasa `--dangerously-skip-permissions` a **Claude** y **Gemini (`agy`)**, y `--yolo` a **Codex**. Actívalo solo en repositorios de confianza.
- **Mostrar terminal con agente** — cuando está **Activado**, las pestañas de agente abren con la vista Chat/Línea temporal y la terminal cruda divididas **lado a lado**; cuando está **Desactivado**, Chat/Línea temporal ocupa todo el panel (puedes cambiar de vista en cualquier momento).
- **Agente de ayuda Git** — elige qué proveedor (**Claude**, **Codex** o **Gemini**) recibe el contexto al hacer clic en **Preguntar al agente** tras un fallo de Git Sync.
- **Agente de informe diario** — elige qué proveedor (**Claude**, **Codex** o **Gemini**) genera los resúmenes en **Notas**.

## 5. Perfiles CLI

Crea, edita, duplica, alterna o elimina presets reutilizables guardados en `~/.purplemux/cli-profiles.json`:

- Elige un **Proveedor base** (`claude`, `codex`, `agy`, `pi`, `omp` o `custom`), añade flags extra o un comando completo personalizado, define un **Prompt predeterminado** opcional y habilita **Usar worktree Git por defecto**.
- Los perfiles habilitados aparecen tanto en el menú **+** de 1 clic como en el diálogo **Iniciar sesión**.

Consulta [Agentes compatibles y perfiles CLI](/agentmux/es/docs/agents-cli-profiles/).

## 6. Notificaciones

- **Habilitar notificaciones Web Push** — suscribe el navegador/PWA actual (requiere HTTPS o `localhost`). Muestra un aviso claro si el navegador deniega el permiso o la API Push no está disponible.
- **Dispositivos suscritos** — lista los endpoints registrados por plataforma (`Apple`, `Chrome / Android`, `Firefox`, `Windows`), marca **Este dispositivo** y permite eliminar suscripciones obsoletas.
- **Toasts de finalización** — activa o desactiva popups toast en la app cuando un agente termina un turno, configura la **Duración del toast** (`1–60` segundos) y elige posiciones independientes en pantalla para **Escritorio** y **Móvil**.

## 7. Editor

Configura la acción **Abrir en el editor** mostrada en espacios de trabajo y vistas de diff:

- **Presets**: **Desactivado**, **VS Code**, **Cursor**, **code-server** o **Personalizado**.
- **code-server**: introduce tu URL HTTP/HTTPS (añade `?folder=...`).
- **Plantilla personalizada**: introduce cualquier URI o plantilla URL usando `{folder}` o `{folderEncoded}` (p. ej., `myeditor://open?path={folderEncoded}`), con vista previa en vivo debajo del campo.

## 8. Auth

- **Cambiar contraseña** — establece o actualiza la contraseña de acceso al panel (hasheada con `scrypt` en `~/.purplemux/config.json`). Incluye un botón de dado para generar una contraseña hexadecimal aleatoria de 8 caracteres.
- Aplicar una nueva contraseña requiere reiniciar el servidor/app. Para restablecer una contraseña olvidada, borra `~/.purplemux/config.json` y reinicia para volver a ejecutar el onboarding.

## 9. Tailscale

- Inspecciona el estado de instalación y conexión de Tailscale y gestiona el acceso remoto por HTTPS mediante Tailscale Serve (`tailscale serve --bg 8022`). Consulta [Acceso por Tailscale](/agentmux/es/docs/tailscale/).

## 10. Prompts rápidos

- Gestiona los chips de prompt de un clic mostrados encima de la barra de entrada de Chat/Línea temporal (`~/.purplemux/quick-prompts.json`): arrastra las asas para reordenar, activa/desactiva prompts integrados (**Commit**, **Simplify**), añade/edita/elimina prompts multilínea personalizados o restablece a valores predeterminados.

## 11. Elementos de barra lateral

- Personaliza los iconos de acceso directo en la parte inferior de la barra lateral (`~/.purplemux/sidebar-items.json`): arrastra para reordenar, alterna enlaces integrados o añade URL personalizadas con un selector buscable de iconos `lucide-react`.

## 12. Sistema

- **Acceso de red** — política de interfaz de enlace: **Solo localhost** (`127.0.0.1`), **Tailscale** o **Todas las interfaces** (`0.0.0.0`). Bloqueado si lo sobrescribe la variable de entorno `HOST`; cambiar desde localhost solicita reiniciar.
- **Iniciar servidor al iniciar sesión** *(solo app Electron de macOS)* — instala y gestiona el LaunchAgent `com.purplemux.server`.
- **Mostrar recursos del sistema** *(solo app Electron)* — alterna indicadores en vivo de CPU/RAM en la interfaz.
- **Imágenes adjuntas** — **Limpiar ahora** borra de inmediato todas las imágenes temporales subidas bajo `~/.purplemux/uploads/` (los archivos de más de 24 h también se limpian al iniciar).
- **Reiniciar servidor tmux** — reinicio destructivo (`Restablecer`) que reinicia el estado aislado `purple` de tmux mediante `/reset`.

## Siguientes pasos

- **[Barra lateral y opciones de agentes](/agentmux/es/docs/sidebar-options/)** — detalle sobre prompts rápidos, enlaces de barra lateral y opciones de agentes.
- **[Directorio de datos](/agentmux/es/docs/data-directory/)** — los archivos JSON exactos detrás de cada pestaña de configuración.
- **[Seguridad y autenticación](/agentmux/es/docs/security-auth/)** — hashing de contraseñas, `x-pmux-token` y enlace seguro de red.
