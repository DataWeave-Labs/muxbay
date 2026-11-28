---
title: Agentes suportados e perfis CLI
description: Execute Claude Code, Codex, Gemini (agy), Pi, Oh My Pi (omp) e perfis CLI personalizados lado a lado com timelines ao vivo, cotas e presets reutilizáveis.
eyebrow: Agentes IA e Modos
permalink: /pt-BR/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

O **agentmux** é um cockpit de engenharia multiagente. Você pode executar **Claude Code**, **OpenAI Codex**, **Google Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)** e suas próprias ferramentas CLI personalizadas lado a lado no mesmo workspace — e salvar **Perfis CLI** reutilizáveis para iniciar com 1 clique.

## Matriz de agentes suportados

| Agente | Timeline ao vivo | Cotas 5h / 7d | Retomar sessão | Worktrees Git | Prompt Inicial | Flag Skip Permissions |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline (`statusline.sh`) | ✅ 1 clique e auto-retomada | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ Integrado | ✅ Lista e GPTWork compartilhado | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ Transcript JSONL | ✅ `antigravity-quota-gauge` | ✅ Lista e <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` e hook TUI | ✅ | ✅ | — |
| **Perfis Personalizados** | Terminal (ou UI base) | Via `baseProvider` | Via comando | ✅ Padrão opcional | ✅ `defaultPrompt` | Comando / flags personalizados |

## Destaques por provedor

### Claude Code
- Lê transcrições JSONL de `~/.claude/projects/` e conduz o estado em tempo real (`busy`, `needs-input`, `ready-for-review`) via hooks (`~/.purplemux/hooks.json`).
- Acompanha cotas 5h/7d via `~/.purplemux/statusline.sh`.
- Suporta retomada com 1 clique, retomada automática ao reiniciar o servidor e `--dangerously-skip-permissions` quando **Ignorar verificações de permissão** está ativado.

### OpenAI Codex
- Lê `~/.codex/sessions/` e rastreia os limites de taxa integrados.
- Suporta `--yolo` quando **Ignorar verificações de permissão** está ativado.
- Pode se anexar diretamente a sessões tmux compartilhadas do **GPTWork** Codex (`GPTWORK_CODEX_TUI_TRANSPORT=tmux`) via manifestos `pt-gptwork-*` sem criar um processo duplicado — e fechar uma aba compartilhada nunca encerra a sessão do GPTWork.

### Gemini (`agy`)
- Painéis nativos `agy-cli` com timeline de transcrição JSONL ao vivo, lista de sessões do workspace (`/api/agy/sessions`) e hooks de status (`agy-hook.sh`).
- Exibe barras de cota 5h/7d na barra lateral lendo `~/.cache/antigravity-quota-gauge/latest.json`.
- Incluído nas análises de `/stats`, **Agente de Ajuda Git**, **Relatórios Diários**, **Ignorar verificações de permissão** (`--dangerously-skip-permissions`) e troca rápida de modo (<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>).

### Pi & Oh My Pi (`omp`)
- Painéis dedicados lendo `~/.pi/` e `~/.omp/` com streaming de timeline, inicialização via `--resume` / `--session` e rastreamento ao vivo de trocas `/resume` dentro da TUI pelo hook `session_before_switch`.

## Perfis CLI configuráveis

Em vez de digitar as mesmas flags CLI, overrides de modelo ou prompts toda vez que abre uma aba, defina **Perfis CLI** reutilizáveis em **Configurações (<kbd>⌘,</kbd>) → Perfis CLI**.

Os perfis ficam salvos de forma persistente em `~/.purplemux/cli-profiles.json`.

### Campos do perfil

| Campo | Descrição |
|---|---|
| **Nome do perfil** | Rótulo exibido no menu **+**, no diálogo mobile de nova aba e no diálogo Iniciar Sessão (até 60 caracteres) |
| **Provedor base** | `claude`, `codex`, `agy` (Gemini), `pi`, `omp` ou `custom` |
| **Flags extras** *(para provedores integrados)* | Anexadas ao comando de lançamento do provedor (ex.: `--model opus`, `--sandbox workspace-write`) |
| **Comando completo** *(para `custom`)* | Comando de shell completo para executar dentro da nova aba de terminal (linha única, obrigatório para `custom`) |
| **Prompt padrão** *(opcional)* | Preenchido previamente como Prompt Inicial ao lançar pelo Iniciar Sessão (ou enfileirado automaticamente ao iniciar) |
| **Usar worktree Git por padrão** | Ativa automaticamente a criação de worktree isolado quando este perfil é selecionado no Iniciar Sessão |
| **Chave Habilitado** | Alterna a visibilidade nos menus de lançamento sem excluir o perfil |

### Presets de exemplo

- **Claude Opus Reviewer**: Base `claude` · Flags extras `--model opus` · Worktree padrão `Ligado` · Prompt padrão `"Review the current branch diff for regressions and missing tests."`
- **Gemini Fast Fix**: Base `agy` · Flags extras *(quaisquer flags CLI personalizadas)* · Worktree padrão `Ligado`
- **Custom Aider / Script**: Base `custom` · Comando `aider --watch-files` · Executa em uma aba de terminal dedicada

{% call callout('tip', '1 clique ou Iniciar Sessão') %}
Perfis CLI habilitados aparecem diretamente no menu **+** da aba para lançamento em 1 clique, e no seletor de destino dentro de **Iniciar Sessão…**, onde você pode ajustar o prompt, a branch ou o worktree antes de começar.
{% endcall %}

## Próximos passos

- **[Modo terminal e chat (timeline)](/agentmux/pt-BR/docs/live-session-view/)** — alterne entre timeline, terminal, lado a lado e visualizações de diff.
- **[Worktrees Git e diálogo de início](/agentmux/pt-BR/docs/worktrees-launch/)** — inicie qualquer agente ou perfil em um worktree de branch isolado.
- **[Guia completo de configurações](/agentmux/pt-BR/docs/settings-reference/)** — configure Ignorar verificações de permissão e provedores padrão de agentes.
