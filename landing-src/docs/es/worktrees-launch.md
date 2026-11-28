---
title: Worktrees Git y diálogo de inicio
description: Lanza agentes de IA con un prompt inicial opcional dentro de worktrees Git aislados por pestaña, con limpieza segura verificada al cerrar la pestaña.
eyebrow: Espacios de trabajo y terminal
permalink: /es/docs/worktrees-launch/index.html
---
{% from "docs/callouts.njk" import callout %}

Ejecutar dos agentes sobre el mismo directorio de trabajo provoca conflictos de archivos y estados de `git status` rotos. **agentmux** resuelve esto con el diálogo unificado **Iniciar sesión**: lanza cualquier agente integrado o perfil CLI personalizado con un **Prompt inicial** opcional dentro de su propio **worktree Git** aislado.

## El diálogo Iniciar sesión

Mientras cada entrada de inicio rápido en 1 clic del menú de pestañas **+** (y la hoja móvil de nueva pestaña) permanece intacta, elegir **Iniciar sesión…** abre el lanzador completo:

1. **Agente o perfil** — elige cualquier destino integrado (**Claude**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**, **Terminal**) o cualquier **Perfil CLI** personalizado habilitado en **Configuración → Perfiles CLI**.
2. **Prompt inicial (opcional)** — escribe un prompt de tarea multilínea (envíalo en cualquier momento con <kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>).
3. **Worktree Git aislado (interruptor)** — crea o vincula un checkout de rama dedicado para esta pestaña.
4. **Nombre de pestaña (opcional)** — por defecto toma el nombre de la rama (en pestañas de worktree) o el nombre del perfil.

## Entrega en servidor del Prompt inicial

Escribir un prompt dentro de una pestaña de agente recién creada suele fallar si el CLI aún está arrancando o se detiene en un aviso de confianza de carpeta.

agentmux encola el `initialPrompt` en el servidor (`src/lib/initial-prompt-delivery.ts`) y espera hasta que el agente alcanza `cliState === 'idle'`:

- Espera automáticamente durante el arranque y cualquier confirmación de confianza de carpeta `needs-input`.
- En cuanto está listo, entrega el texto de forma segura mediante `tmux send-keys -l` / bracketed paste (`sendPromptText`), seguido del envío.
- Si elegiste un **Perfil CLI** con un `defaultPrompt`, el diálogo Iniciar sesión lo rellena automáticamente para que puedas revisarlo o ajustarlo antes de lanzar.

## Worktrees Git aislados por pestaña

Cuando **Crear worktree aislado** está habilitado dentro de un espacio de trabajo que apunta a un repositorio Git (`GET /api/git/worktrees`):

- **Rama base** — elige entre todas las ramas locales y remotas detectadas en el repositorio.
- **Nombre de rama** — validado en tiempo real (`isValidGitBranchName`). Haz clic en **Sugerir rama** para autogenerar un slug limpio a partir de tu Prompt inicial (por ejemplo `feat/fix-oauth-callback`).
- **Usar rama existente** — si el nombre de la rama local ya existe, una casilla te permite vincular el worktree a esa rama existente en lugar de fallar.

### Dónde viven los worktrees y cómo los espacios se mantienen limpios

Los worktrees gestionados se crean en:

```text
~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>/
```

- Las pestañas de worktree muestran una insignia morada `GitBranch` en la barra de pestañas con el nombre de la rama.
- Haz clic derecho en la pestaña y elige **Copiar ruta de worktree** para copiar la ruta exacta del directorio a tu portapapeles.
- **Seguridad de la raíz del espacio de trabajo**: abrir o enfocar una pestaña de worktree **nunca sobrescribe** el directorio raíz principal del espacio de trabajo (`directories[0]`), de modo que las nuevas pestañas estándar siguen iniciándose en tu repositorio principal.

{% call callout('tip', 'Auto-habilitar worktrees por perfil CLI') %}
En **Configuración → Perfiles CLI**, activa **Usar worktree Git por defecto** en un perfil (como un preset de revisión de código o refactorización) para que el diálogo Iniciar sesión active el aislamiento de worktree automáticamente cada vez que selecciones ese perfil.
{% endcall %}

## Limpieza segura al cerrar la pestaña

Cuando cierras una pestaña respaldada por un worktree, agentmux abre el **diálogo de cierre de worktree** (`WorktreeCloseDialog`) en lugar de borrar archivos en silencio:

1. Ejecuta una comprobación de estado en vivo (`GET /api/git/worktrees?statusPath=...`) para detectar cambios sin confirmar o archivos sin seguimiento (`dirty` + recuento de archivos modificados).
2. Tú eliges qué pasa después:
   - **Mantener en disco** — cierra la pestaña y la sesión tmux manteniendo intactos el directorio del worktree y la rama.
   - **Eliminar worktree** — elimina el directorio (si existen cambios sin confirmar, primero debes marcar explícitamente **Forzar eliminación incluso con cambios sin confirmar**).
   - **Eliminar también la rama** — casilla opcional para borrar la rama Git local al eliminar el worktree.

{% call callout('warning', 'Guardia de contención de rutas') %}
La eliminación en el servidor valida cada ruta mediante `isManagedWorktreePath` para que solo los worktrees dentro de `~/.purplemux/worktrees/` puedan borrarse automáticamente — tu directorio principal del repositorio nunca corre peligro.
{% endcall %}

## Siguientes pasos

- **[Agentes compatibles y perfiles CLI](/agentmux/es/docs/agents-cli-profiles/)** — crea presets reutilizables con `defaultPrompt` y `defaultWorktree`.
- **[Copiar, pegar y menús contextuales](/agentmux/es/docs/clipboard-context-menus/)** — copia rutas de worktree y mueve pestañas entre espacios de trabajo.
- **[Panel de flujo de Git](/agentmux/es/docs/git-workflow/)** — inspecciona diffs y sincroniza dentro de cualquier pestaña de worktree.
