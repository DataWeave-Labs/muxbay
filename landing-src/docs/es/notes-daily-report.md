---
title: Notas (informe diario de IA)
description: Resúmenes Markdown de fin de día de tus sesiones de Claude, Codex y Gemini, generados localmente por el proveedor de IA que elijas.
eyebrow: Agentes IA y modos
permalink: /es/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

Al final del día, **agentmux** puede leer los transcripts de tus sesiones en **Claude Code**, **Codex** y **Gemini (`agy`)** y redactar un resumen breve de una línea más un resumen en Markdown por proyecto dentro de **Notas** (<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>).

## Qué obtienes por día

- **Resumen de una línea** — síntesis concisa visible en la lista de Notas.
- **Vista detallada** — informe Markdown expandible agrupado por proyecto con secciones temáticas H3 y puntos destacados, además de recuento de sesiones y cabecera de Valor API Est.

## Generar informes y elegir el proveedor de IA

Los informes se generan bajo demanda desde la vista Notas (**Generar**, **Regenerar** o **Generar todo** para completar días faltantes de forma secuencial).

Puedes elegir qué CLI de IA redacta los resúmenes en **Configuración (<kbd>⌘,</kbd>) → Agente → Agente de informe diario**:

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', 'El idioma sigue al de la app') %}
Los informes se generan en el idioma configurado en **agentmux** (en los 11 idiomas admitidos). Cambia el idioma en **Configuración → General** y haz clic en **Regenerar** para reescribir un día en ese idioma.
{% endcall %}

## Almacenamiento y atajos

| Superficie | Ruta |
|---|---|
| Barra lateral | Entrada **Notas** |
| Atajo | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| Almacenamiento | `~/.purplemux/stats/daily-reports/<date>.json` |

Todos los transcripts e informes generados permanecen locales en `~/.purplemux/`.

## Siguientes pasos

- **[Uso, cuotas y /stats](/agentmux/es/docs/usage-rate-limits/)** — gráficos de tokens multi-proveedor y KPIs de Valor API Est.
- **[Guía completa de configuración](/agentmux/es/docs/settings-reference/)** — cambia el proveedor del Agente de informe diario.
- **[Atajos de teclado](/agentmux/es/docs/keyboard-shortcuts/)** — incluido <kbd>⌘⇧E</kbd> para Notas.
