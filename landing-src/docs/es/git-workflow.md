---
title: Panel de flujo de Git
description: Visor de diff lado a lado o en línea, historial de commits, sincronización fetch/pull/push, recuperación en un clic con Preguntar al agente y worktrees Git aislados.
eyebrow: Espacios de trabajo y terminal
permalink: /es/docs/git-workflow/index.html
---
{% from "docs/callouts.njk" import callout %}

El panel de Git es un tipo de pestaña de primera clase justo al lado de tus sesiones de terminal y agente. Inspecciona cambios del árbol de trabajo, explora el historial de commits, sincroniza con remotos y entrega errores de sincronización directamente a tu agente de IA preferido en un clic.

## Abrir el panel

Añade una nueva pestaña y elige **Diff**, o altérnalo en la pestaña activa:

| Acción | macOS | Linux / Windows |
|---|---|---|
| Alternar panel Git Diff | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

El panel se vincula automáticamente al directorio de trabajo de la pestaña actual (incluso cuando la pestaña se ejecuta dentro de un worktree Git aislado).

## El visor de diff

- **Lado a lado o en línea** — alterna entre vistas de diff dividido y unificado en la cabecera del panel.
- **Resaltado de sintaxis** — detección automática de lenguaje en archivos de código fuente.
- **Expansión de bloques en línea** — haz clic en las líneas de contexto alrededor de un hunk para revelar el código circundante.
- **Lista de archivos** — salta rápidamente entre archivos modificados.

Los cambios se actualizan automáticamente cada 10 segundos mientras el panel está visible e inmediatamente tras guardados externos.

## Historial de commits

Cambia a la pestaña **Historial** para recorrer los commits paginados en la rama actual (hash, asunto, autor, marca de tiempo) y haz clic en cualquier commit para inspeccionar su diff.

## Controles de sincronización

La barra de cabecera muestra la rama actual, la rama de seguimiento upstream y los contadores de adelanto/atraso con tres acciones:

- **Fetch** — se ejecuta automáticamente cada 3 minutos en segundo plano, y bajo demanda.
- **Pull** — pull fast-forward cuando es seguro.
- **Push** — sube commits al upstream configurado.

{% call callout('warning', 'Cuando la sincronización no avanza') %}
La sincronización rechaza intencionadamente acciones inseguras — **Sin upstream**, **Fallo de autenticación**, **Ramas divergentes**, **Cambios locales sin confirmar** o **Non-fast-forward rechazado** — y explica el motivo.
{% endcall %}

## Preguntar al agente en un clic

Cuando ocurre un error de sincronización, el toast de error ofrece el botón **Preguntar al agente**. Al pulsarlo, reenvía el contexto exacto del error, la salida de `git` y el estado de la rama a una sesión activa de agente (configurable entre **Claude**, **Codex** y **Gemini (`agy`)** en **Configuración → Agente → Agente de ayuda Git**).

## Worktrees Git aislados

¿Necesitas ejecutar varias tareas en paralelo sobre el mismo repositorio sin conflictos de archivos? Usa **Iniciar sesión…** para levantar un **worktree Git** dedicado por pestaña en `~/.purplemux/worktrees/`, completo con sugerencia de rama y limpieza verificada al cerrar la pestaña. Consulta [Worktrees Git y diálogo de inicio](/agentmux/es/docs/worktrees-launch/).

## Siguientes pasos

- **[Worktrees Git y diálogo de inicio](/agentmux/es/docs/worktrees-launch/)** — ramas aisladas en paralelo por pestaña.
- **[Pestañas, paneles y arrastrar](/agentmux/es/docs/tabs-panes/)** — coloca el panel Diff lado a lado con un agente.
- **[Guía completa de configuración](/agentmux/es/docs/settings-reference/)** — configura tu proveedor de Agente de ayuda Git.
