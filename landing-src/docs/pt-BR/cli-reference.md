---
title: Referência da CLI
description: Todos os subcomandos, tipos de painel e flags dos binários muxbay, purplemux e pmux.
eyebrow: Referência
permalink: /pt-BR/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

O **`muxbay`** vem com três nomes de binário equivalentes — `muxbay`, `purplemux` e `pmux` (todos passando por `bin/purplemux.js`) — usados tanto para iniciar o servidor quanto para controlar abas e navegadores por script pela API HTTP local.

## Dois papéis, um binário

| Forma | O que faz |
|---|---|
| `muxbay` / `muxbay start` | Inicia o servidor em `:8022` |
| `muxbay <subcommand>` | Conversa com a API HTTP CLI de um servidor em execução |
| `purplemux ...` / `pmux ...` | Aliases retrocompatíveis para `muxbay ...` |

## Iniciando o servidor

```bash
muxbay              # padrão em 127.0.0.1:8022
muxbay start        # inicialização explícita
PORT=9000 muxbay    # porta personalizada
HOST=all muxbay     # escutar em todas as interfaces (0.0.0.0)
```

Veja [Portas e variáveis de ambiente](/muxbay/pt-BR/docs/ports-env-vars/) para todas as variáveis de ambiente.

## Subcomandos

Os subcomandos leem automaticamente `~/.purplemux/port` e `~/.purplemux/cli-token`:

| Comando | Finalidade |
|---|---|
| `muxbay workspaces` | Listar workspaces |
| `muxbay tab list [-w WS]` | Listar abas (opcionalmente filtradas para um workspace) |
| `muxbay tab create -w WS [-n NAME] [-t TYPE]` | Criar uma nova aba |
| `muxbay tab send -w WS TAB_ID CONTENT...` | Enviar entrada para uma aba |
| `muxbay tab status -w WS TAB_ID` | Inspecionar o status de uma aba |
| `muxbay tab result -w WS TAB_ID` | Capturar o conteúdo atual do painel da aba |
| `muxbay tab close -w WS TAB_ID` | Fechar uma aba |
| `muxbay tab browser ...` | Controlar uma aba `web-browser` (apenas macOS Electron) |
| `muxbay api-guide` | Imprimir a referência completa da API HTTP `/api/cli/*` |
| `muxbay help` | Exibir ajuda de uso |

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
| `muxbay tab browser url -w WS TAB_ID` | URL atual + título da página |
| `muxbay tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | Captura PNG (`--full` captura a página inteira) |
| `muxbay tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Entradas recentes do console |
| `muxbay tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Requisições / corpos de rede recentes |
| `muxbay tab browser eval -w WS TAB_ID EXPR` | Avaliar uma expressão JS na página |

## Exemplos

```bash
muxbay workspaces
muxbay tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
muxbay tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
muxbay tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
muxbay tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Autenticação (`x-pmux-token`)

Toda requisição CLI envia `x-pmux-token: $(cat ~/.purplemux/cli-token)` verificado via `timingSafeEqual`. Sobrescreva com `PMUX_PORT` e `PMUX_TOKEN` se estiver chamando de um script sem acesso a `~`.

{% call callout('warning') %}
O token CLI concede controle total sobre o seu servidor em execução. Nunca o faça commit nem o compartilhe. Rotacione excluindo `~/.purplemux/cli-token` e reiniciando.
{% endcall %}

## Próximos passos

- **[Portas e variáveis de ambiente](/muxbay/pt-BR/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL` e `HOST`.
- **[tmux e sessões órfãs](/muxbay/pt-BR/docs/orphan-tmux-sessions/)** — inspecione `tmux -L purple` diretamente.
- **[Arquitetura](/muxbay/pt-BR/docs/architecture/)** — como chamadas CLI chegam ao `tmux` e ao `node-pty`.
