---
title: Uso, cuotas y /stats
description: Barras de cuota en tiempo real de 5 horas y 7 días para Claude, Codex y Gemini (agy), además de analíticas multi-proveedor /stats v4 con KPIs de Valor API Est.
eyebrow: Agentes IA y modos
permalink: /es/docs/usage-rate-limits/index.html
---
{% from "docs/callouts.njk" import callout %}

Alcanzar un límite de tasa a mitad de tarea corta el flujo. **agentmux** trae medidores de cuota de **5 horas** y **7 días** para **Claude Code**, **Codex** y **Gemini (`agy`)** directamente a la barra lateral y ofrece un panel local de analíticas multi-proveedor **`/stats`**.

## Medidores de cuota multi-proveedor en la barra lateral

En la parte inferior de la barra lateral, las barras **5h** y **7d** muestran el porcentaje consumido, el tiempo restante hasta el reinicio y una barra tenue de proyección de ritmo:

| Proveedor | Fuente de datos |
|---|---|
| **Claude Code** | `~/.purplemux/statusline.sh` enviando el JSON de statusline de Claude a `/api/status/statusline` |
| **Codex** | Seguimiento integrado de límites de tasa de sesión de Codex |
| **Gemini (`agy`)** | `~/.cache/antigravity-quota-gauge/latest.json` (desde `antigravity-quota-gauge`) |

### Umbrales de color

| Usado | Color |
|---|---|
| 0–49 % | Turquesa — holgado |
| 50–79 % | Ámbar — regula el ritmo |
| 80–100 % | Rojo — cerca del límite de la ventana |

{% call callout('tip', 'La proyección supera al porcentaje bruto') %}
La barra tenue detrás de cada barra sólida muestra dónde aterrizará tu ritmo actual de consumo antes de que se reinicie la ventana — dándote aviso temprano mucho antes de llegar al 100 %.
{% endcall %}

## El panel `/stats` (`⌘⇧U` / `Ctrl+Shift+U`)

Abre las analíticas de uso desde la barra lateral o con <kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd>. Puedes inspeccionar **Claude**, **Codex**, **Gemini** o la vista **agregada (`Claude + Codex + Gemini`)**:

### Tarjetas de resumen y **Valor API Est.**

Cuatro tarjetas KPI — **Sesiones totales**, **Valor API Est. (Total)**, **Valor API Est. (Hoy)** y **Valor API Est. (Este mes)** — con tendencias respecto al periodo anterior.

{% call callout('note', 'Qué significa "Valor API Est."') %}
El uso de tokens se valora a tarifas públicas de API para que puedas comparar la actividad de forma uniforme entre Claude, Codex y Gemini. Si usas una suscripción de tarifa plana (Claude Pro/Max, ChatGPT Plus/Pro, plan Google AI), **Valor API Est.** representa el consumo equivalente de API — no tu factura mensual.
{% endcall %}

### Gráficos y desgloses

- **Uso de tokens por modelo** — barras diarias apiladas divididas por modelo y tipo de token (entrada, salida, lecturas de caché, escrituras de caché).
- **Desglose por proyecto** — sesiones, mensajes, tokens y Valor API Est. por directorio de trabajo, con gráficos detallados.
- **Actividad y rachas** — curva de actividad de 30 días con racha más larga, racha actual, días activos y promedio de sesiones por día.
- **Línea temporal semanal** — mapa de calor día × hora que muestra patrones de concurrencia a lo largo de la semana.

## Precisión y caché v4

El motor de estadísticas (`~/.purplemux/stats/cache.json`, `CACHE_VERSION = 4`) lee transcripts JSONL locales (`~/.claude/projects/`, `~/.codex/sessions/` y transcripts de Gemini) completamente sin conexión y aplica tres guardias de precisión:

- **Deduplicación entre archivos** por `usageId` para que los logs JSONL reanudados o solapados nunca se cuenten dos veces.
- **Filtrado de mensajes sintéticos** para que las entradas `user` de solo resultados de herramientas no se inflen como prompts humanos.
- **Agrupación en zona horaria local** para que los gráficos diarios y horarios coincidan con tu reloj local en lugar de UTC.

## Siguientes pasos

- **[Notas (informe diario de IA)](/agentmux/es/docs/notes-daily-report/)** — resúmenes Markdown de fin de día generados a partir de estas sesiones.
- **[Agentes compatibles y perfiles CLI](/agentmux/es/docs/agents-cli-profiles/)** — detalles de configuración para Claude, Codex y Gemini (`agy`).
- **[Directorio de datos](/agentmux/es/docs/data-directory/)** — cómo se almacenan las cachés en `~/.purplemux/stats/`.
