---
title: Barra lateral y opciones de agentes
description: Reordena y oculta accesos directos de la barra lateral, gestiona prompts rápidos y configura flags y proveedores predeterminados en Configuración → Agente.
eyebrow: Personalización
permalink: /es/docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

Puedes reordenar tanto la barra inferior de accesos directos de la **Barra lateral** como la barra de **Prompts rápidos** encima de la entrada del chat arrastrando y soltando, y configurar valores globales predeterminados para agentes IA en **Configuración (<kbd>⌘,</kbd>) → Agente**.

## Elementos de la barra lateral

Abre **Configuración → Elementos de barra lateral**. Cada entrada controla un botón de icono al final de la barra lateral:

- **Arrastra** el asa para reordenar tanto accesos integrados como personalizados.
- **Alterna** el interruptor para ocultar un enlace sin borrarlo.
- **Añadir elemento** — dale un **Nombre**, elige un **Icono** de `lucide-react` mediante búsqueda y fija cualquier **URL** `http(s)://`.
- **Editar / Eliminar** elementos personalizados, o **Restablecer valores predeterminados** para restaurar los integrados.

## Prompts rápidos

Abre **Configuración → Prompts rápidos** para personalizar los chips de un clic encima de la barra de entrada de Chat/Línea temporal:

- Los chips integrados (**Commit** `/commit-commands:commit`, **Simplify** `/simplify`) pueden activarse/desactivarse y reordenarse.
- Haz clic en **Añadir prompt** para guardar prompts multilínea o slash commands, arrastra las asas para reordenar y edita o elimina entradas personalizadas en cualquier momento.

## Opciones de agente (**Configuración → Agente**)

Estos ajustes gobiernan las nuevas sesiones de agentes y ayudantes de IA lanzados desde el panel:

### Omitir comprobaciones de permisos

Cuando está habilitado, agentmux pasa automáticamente el flag no interactivo del proveedor a las nuevas sesiones:

| Agente | Flag pasado |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', 'Solo en repositorios de confianza') %}
Habilitar **Omitir comprobaciones de permisos** permite a los agentes ejecutar herramientas y editar archivos sin pedir confirmación en cada paso. Actívalo únicamente al trabajar en repositorios de confianza o dentro de worktrees Git aislados.
{% endcall %}

### Mostrar terminal con agente

- **Activado (por defecto)** — abre las nuevas pestañas de agente con la vista **Chat/Línea temporal** y la **Terminal cruda** divididas lado a lado.
- **Desactivado** — abre las nuevas pestañas de agente con la Terminal contraída para que el Chat/Línea temporal llene el panel (siempre puedes cambiar al modo Terminal en cualquier momento con <kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd>).

### Agente de ayuda Git y Agente de informe diario

- **Agente de ayuda Git** — elige **Claude**, **Codex** o **Gemini (`agy`)** como destino al hacer clic en **Preguntar al agente** en un toast de fallo de Git Sync.
- **Agente de informe diario** — elige **Claude**, **Codex** o **Gemini (`agy`)** para generar resúmenes diarios en Markdown en **Notas**.

## Siguientes pasos

- **[Guía completa de configuración](/agentmux/es/docs/settings-reference/)** — referencia de las 12 pestañas de Configuración.
- **[Agentes compatibles y perfiles CLI](/agentmux/es/docs/agents-cli-profiles/)** — guarda flags por tarea y worktrees predeterminados.
- **[Temas y fuentes](/agentmux/es/docs/themes-fonts/)** — apariencia, tamaños de fuente e interlineado personalizado.
