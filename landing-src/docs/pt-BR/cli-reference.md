---
title: Referência da CLI
description: Todos os subcomandos, tipos de painel e flags dos binários agentmux, purplemux e pmux.
eyebrow: Referência
permalink: /pt-BR/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

O **`agentmux`** vem com três nomes de binário equivalentes — `agentmux`, `purplemux` e `pmux` (todos passando por `bin/purplemux.js`) — usados tanto para iniciar o servidor quanto para controlar abas e navegadores por script pela API HTTP local.

## Dois papéis, um binário

| Forma | O que faz |
|---|---|
| `agentmux` / `agentmux start` | Inicia o servidor em `:8022` |
| `agentmux <subcommand>` | Conversa com a API HTTP CLI de um servidor em execução |
| `purplemux ...` / `pmux ...` | Aliases retrocompatíveis para `agentmux ...` |

## Iniciando o servidor

```bash
agentmux              # padrão em 127.0.0.1:8022
agentmux start        # inicialização explícita
PORT=9000 agentmux    # porta personalizada
HOST=all agentmux     # escutar em todas as interfaces (0.0.0.0)
```

Veja [Portas e variáveis de ambiente](/agentmux/pt-BR/docs/ports-env-vars/) para todas as variáveis de ambiente.

## Subcomandos

Os subcomandos leem automaticamente `~/.purplemux/port` e `~/.purplemux/cli-token`:

| Comando | Finalidade |
|---|---|
| `agentmux workspaces` | Listar workspaces |
| `agentmux tab list [-w WS]` | Listar abas (opcionalmente filtradas para um workspace) |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | Criar uma nova aba |
| `agentmux tab send -w WS TAB_ID CONTENT...` | Enviar entrada para uma aba |
| `agentmux tab status -w WS TAB_ID` | Inspecionar o status de uma aba |
| `agentmux tab result -w WS TAB_ID` | Capturar o conteúdo atual do painel da aba |
| `agentmux tab close -w WS TAB_ID` | Fechar uma aba |
| `agentmux tab browser ...` | Controlar uma aba `web-browser` (apenas macOS Electron) |
| `agentmux api-guide` | Imprimir a referência completa da API HTTP `/api/cli/*` |
| `agentmux help` | Exibir ajuda de uso |

### Tipos de painel de `tab create` (`-t` / `--type`)

| Valor | Painel |
|---|---|
| `terminal` | Shell simples (padrão quando `-t` é omitido) |
| `claude-code` | Sessão do Claude Code |
| `codex-cli` | Sessão do OpenAI Codex CLI |
| `agy-cli` | Sessão do Gemini (`agy`) CLI |
| `agent-sessions` | Seletor unificado de sessões recentes |
| `web-browser` | Navegador embutido (apenas macOS Electron) |
| `diff` | Painel de Git diff e sincronização |

### Subcomandos de `tab browser`

Disponíveis quando o tipo da aba é `web-browser` dentro do app Electron para macOS:

| Subcomando | O que retorna |
|---|---|
| `agentmux tab browser url -w WS TAB_ID` | URL atual + título da página |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | Captura PNG (`--full` captura a página inteira) |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Entradas recentes do console |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Requisições / corpos de rede recentes |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | Avaliar uma expressão JS na página |

## Exemplos

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Autenticação (`x-pmux-token`)

Toda requisição CLI envia `x-pmux-token: $(cat ~/.purplemux/cli-token)` verificado via `timingSafeEqual`. Sobrescreva com `PMUX_PORT` e `PMUX_TOKEN` se estiver chamando de um script sem acesso a `~`.

{% call callout('warning') %}
O token CLI concede controle total sobre o seu servidor em execução. Nunca o faça commit nem o compartilhe. Rotacione excluindo `~/.purplemux/cli-token` e reiniciando.
{% endcall %}

## Próximos passos

- **[Portas e variáveis de ambiente](/agentmux/pt-BR/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL` e `HOST`.
- **[tmux e sessões órfãs](/agentmux/pt-BR/docs/orphan-tmux-sessions/)** — inspecione `tmux -L purple` diretamente.
- **[Arquitetura](/agentmux/pt-BR/docs/architecture/)** — como chamadas CLI chegam ao `tmux` e ao `node-pty`.
