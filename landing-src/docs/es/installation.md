---
title: Instalación
description: Opciones de instalación — npx, global, app nativa de macOS o desde el código fuente.
eyebrow: Primeros pasos
permalink: /es/docs/installation/index.html
---
{% from "docs/callouts.njk" import callout %}

Si ejecutaste `git clone https://github.com/byackee/agentmux.git` en [Inicio rápido](/agentmux/es/docs/quickstart/) y con eso te bastó, ya está. Esta página es para quien quiera una instalación persistente, una app de escritorio, o ejecutarlo desde el código fuente.

## Requisitos

- **macOS 13+ o Linux** — Windows no está soportado. WSL2 suele funcionar pero queda fuera de nuestra matriz de pruebas.
- **[Node.js](https://nodejs.org) 20 o superior** — verifica con `node -v`.
- **[tmux](https://github.com/tmux/tmux)** — cualquier versión 3.0+.

## Métodos de instalación

### npx (sin instalar)

```bash
npx @byackee/agentmux@latest
```

Descarga agentmux en la primera ejecución y lo cachea bajo `~/.npm/_npx/`. Ideal para probarlo o para ejecutarlo de forma puntual en una máquina remota. Cada ejecución usa la última versión publicada.

### Instalación global

```bash
npm install -g @byackee/agentmux
agentmux
```

pnpm y yarn funcionan igual (`pnpm add -g @byackee/agentmux` / `yarn global add @byackee/agentmux`). Arranca más rápido en ejecuciones posteriores porque no hay que resolver nada. Actualiza con `npm update -g @byackee/agentmux`.

El binario también está disponible como `pmux` para abreviar.

### App nativa de macOS

Descarga el último `.dmg` desde [Releases](https://github.com/byackee/agentmux/releases/latest) — se ofrecen builds para Apple Silicon e Intel. La autoactualización viene incluida.

La app empaqueta Node, tmux y el servidor de agentmux, y añade:

- Un icono en la barra de menús con el estado del servidor
- Notificaciones nativas (independientes de Web Push)
- Inicio automático al iniciar sesión (interruptor en **Configuración → General**)

### Ejecutar desde el código fuente

```bash
git clone https://github.com/byackee/agentmux.git
cd agentmux
pnpm install
pnpm start
```

Para desarrollo (recarga en caliente):

```bash
pnpm dev
```

## Puerto y variables de entorno

agentmux escucha en el puerto **8022** (web + ssh, por humor). Cámbialo con `PORT`:

```bash
PORT=9000 agentmux
```

El registro se controla con `LOG_LEVEL` (por defecto `info`) y con `LOG_LEVELS` para ajustes por módulo:

```bash
LOG_LEVEL=debug agentmux
# solo depurar el módulo de hooks de Claude
LOG_LEVELS=hooks=debug agentmux
# varios módulos a la vez
LOG_LEVELS=hooks=debug,status=warn agentmux
```

Niveles disponibles: `trace` · `debug` · `info` · `warn` · `error` · `fatal`. Los módulos no listados en `LOG_LEVELS` usan `LOG_LEVEL`.

Consulta [Puertos y variables de entorno](/agentmux/es/docs/ports-env-vars/) para la lista completa.

## Arranque al inicio

{% call callout('tip', 'La opción más sencilla') %}
Si usas la app de macOS, activa **Configuración → General → Iniciar al iniciar sesión**. Sin scripts.
{% endcall %}

Para una instalación por CLI, envuélvelo con launchd (macOS) o systemd (Linux). Una unidad systemd mínima sería:

```ini
# ~/.config/systemd/user/purplemux.service
[Unit]
Description=agentmux

[Service]
ExecStart=/usr/local/bin/purplemux
Restart=on-failure

[Install]
WantedBy=default.target
```

```bash
systemctl --user enable --now agentmux
```

## Actualizar

| Método | Comando |
|---|---|
| npx | automático (última versión en cada ejecución) |
| npm global | `npm update -g @byackee/agentmux` |
| App de macOS | automático (la app se actualiza al arrancar) |
| Desde el código fuente | `git pull && pnpm install && pnpm start` |

## Desinstalar

```bash
npm uninstall -g @byackee/agentmux          # o pnpm remove -g / yarn global remove
rm -rf ~/.purplemux                 # borra ajustes y datos de sesión
```

La app nativa se arrastra a la Papelera con normalidad. Consulta [Directorio de datos](/agentmux/es/docs/data-directory/) para saber exactamente qué se guarda en `~/.purplemux/`.
