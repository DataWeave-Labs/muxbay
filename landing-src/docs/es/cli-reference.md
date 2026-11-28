---
title: Referencia del CLI
description: Cada subcomando y flag de los binarios agentmux y pmux.
eyebrow: Referencia
permalink: /es/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

`agentmux` viene con dos formas de usar el binario: como arrancador del servidor (`agentmux` / `agentmux start`) y como wrapper de la API HTTP (`agentmux <subcomando>`) que habla con un servidor en marcha. El alias corto `pmux` es idéntico.

## Dos roles, un binario

| Forma | Qué hace |
|---|---|
| `agentmux` | Arranca el servidor. Igual que `agentmux start`. |
| `agentmux <subcomando>` | Habla con la API HTTP del CLI de un servidor en marcha. |
| `pmux ...` | Alias para `agentmux ...`. |

El dispatcher en `bin/purplemux.js` separa el primer argumento: los subcomandos conocidos van a `bin/cli.js`, cualquier otra cosa (o sin argumento) lanza el servidor.

## Arrancar el servidor

```bash
agentmux              # por defecto
agentmux start        # lo mismo, explícito
PORT=9000 agentmux    # puerto personalizado
HOST=all agentmux     # enlazar en todas partes
```

Consulta [Puertos y variables de entorno](/agentmux/es/docs/ports-env-vars/) para la superficie env completa.

El servidor imprime sus URLs enlazadas, modo y estado de auth:

```
  ⚡ agentmux  v0.x.x
  ➜  Available on:
       http://127.0.0.1:8022
       http://192.168.1.42:8022
  ➜  Mode:   production
  ➜  Auth:   configured
```

Si `8022` ya está en uso, el servidor avisa y enlaza a un puerto libre aleatorio.

## Subcomandos

Todos los subcomandos requieren un servidor en marcha. Leen el puerto desde `~/.purplemux/port` y el token de auth desde `~/.purplemux/cli-token`, ambos escritos automáticamente al arrancar el servidor.

| Comando | Propósito |
|---|---|
| `agentmux workspaces` | Listar espacios de trabajo |
| `agentmux tab list [-w WS]` | Listar pestañas (opcionalmente acotadas a un espacio) |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | Crear una nueva pestaña |
| `agentmux tab send -w WS TAB_ID CONTENT...` | Enviar entrada a una pestaña |
| `agentmux tab status -w WS TAB_ID` | Inspeccionar el estado de una pestaña |
| `agentmux tab result -w WS TAB_ID` | Capturar el contenido actual del panel de la pestaña |
| `agentmux tab close -w WS TAB_ID` | Cerrar una pestaña |
| `agentmux tab browser ...` | Manejar una pestaña `web-browser` (solo Electron) |
| `agentmux api-guide` | Imprimir la referencia HTTP API completa |
| `agentmux help` | Mostrar uso |

La salida es JSON salvo que se indique. `--workspace` y `-w` son intercambiables.

### Tipos de panel para `tab create`

El flag `-t` / `--type` elige el tipo de panel. Valores válidos:

| Valor | Panel |
|---|---|
| `terminal` | Shell normal |
| `claude-code` | Shell con `claude` ya en marcha |
| `web-browser` | Navegador embebido (solo Electron) |
| `diff` | Panel de diff de Git |

Sin `-t`, obtienes una terminal normal.

### Subcomandos de `tab browser`

Solo funcionan cuando el tipo de panel de la pestaña es `web-browser`, y solo en la app Electron de macOS — el puente devuelve 503 en otro caso.

| Subcomando | Qué devuelve |
|---|---|
| `agentmux tab browser url -w WS TAB_ID` | URL actual + título de la página |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG. Con `-o` guarda en disco; sin él, devuelve base64. `--full` captura la página completa. |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Entradas recientes de consola (buffer circular, 500 entradas) |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Entradas recientes de red; `--request ID` recupera un body |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | Evalúa una expresión JS y serializa el resultado |

## Ejemplos

```bash
# Encontrar tu espacio de trabajo
agentmux workspaces

# Crear una pestaña Claude en el espacio ws-MMKl07
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"

# Enviar un prompt (TAB_ID viene de `tab list`)
agentmux tab send -w ws-MMKl07 tb-abc "Refactoriza src/lib/auth.ts para quitar el cookie path"

# Ver su estado
agentmux tab status -w ws-MMKl07 tb-abc

# Snapshot del panel
agentmux tab result -w ws-MMKl07 tb-abc

# Captura de página completa de una pestaña web-browser
agentmux tab browser screenshot -w ws-MMKl07 tb-xyz -o page.png --full
```

## Autenticación

Cada subcomando envía `x-pmux-token: $(cat ~/.purplemux/cli-token)` y se verifica del lado del servidor con `timingSafeEqual`. El archivo `~/.purplemux/cli-token` se genera en el primer arranque del servidor con `randomBytes(32)` y se almacena con modo `0600`.

Si necesitas manejar el CLI desde otro shell o un script que no puede ver `~/.purplemux/`, define las variables de entorno:

| Variable | Por defecto | Efecto |
|---|---|---|
| `PMUX_PORT` | contenido de `~/.purplemux/port` | Puerto al que habla el CLI |
| `PMUX_TOKEN` | contenido de `~/.purplemux/cli-token` | Bearer token enviado como `x-pmux-token` |

```bash
PMUX_PORT=8022 PMUX_TOKEN=$(cat ~/.purplemux/cli-token) agentmux workspaces
```

{% call callout('warning') %}
El token CLI da acceso completo al servidor. Trátalo como una contraseña. No lo pegues en chat, no lo commitees, no lo expongas como variable de build. Rótalo borrando `~/.purplemux/cli-token` y reiniciando el servidor.
{% endcall %}

## update-notifier

`agentmux` consulta npm en cada arranque por una versión más nueva (vía `update-notifier`) e imprime un banner si existe una. Desactiva con `NO_UPDATE_NOTIFIER=1` o cualquiera de los [opt-outs estándar de `update-notifier`](https://github.com/yeoman/update-notifier#user-settings).

## API HTTP completa

`agentmux api-guide` imprime la referencia HTTP API completa para cada endpoint `/api/cli/*`, incluyendo cuerpos de petición y formas de respuesta — útil cuando quieres manejar agentmux directamente desde `curl` u otro runtime.

## Siguientes pasos

- **[Puertos y variables de entorno](/agentmux/es/docs/ports-env-vars/)** — `PMUX_PORT` / `PMUX_TOKEN` en la superficie env más amplia.
- **[Arquitectura](/agentmux/es/docs/architecture/)** — con qué está hablando realmente el CLI.
- **[Solución de problemas](/agentmux/es/docs/troubleshooting/)** — cuando el CLI dice "¿está corriendo el servidor?".
