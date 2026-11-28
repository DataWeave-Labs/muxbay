---
title: Painel de Git workflow
description: Visualizador de diff lado a lado ou inline, histórico de commits, sincronização fetch/pull/push, recuperação em um clique com Perguntar ao agente e worktrees Git isolados.
eyebrow: Workspaces e Terminal
permalink: /pt-BR/docs/git-workflow/index.html
---
{% from "docs/callouts.njk" import callout %}

O painel Git é um tipo de aba de primeira classe bem ao lado do seu terminal e das sessões de agente. Inspecione alterações na árvore de trabalho, navegue pelo histórico de commits, sincronize com remotos e entregue erros de sincronização diretamente ao seu agente IA preferido com um clique.

## Abrir o painel

Adicione uma nova aba e escolha **Diff**, ou alterne na aba ativa:

| Ação | macOS | Linux / Windows |
|---|---|---|
| Alternar painel Git Diff | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

O painel se vincula automaticamente ao diretório de trabalho da aba atual (inclusive quando a aba está rodando dentro de um worktree Git isolado).

## O visualizador de diff

- **Lado a lado ou inline** — alterne entre visualizações de diff dividida e unificada no cabeçalho do painel.
- **Destaque de sintaxe** — detecção automática de linguagem em arquivos de código-fonte.
- **Expansão de hunks inline** — clique nas linhas de contexto ao redor de um hunk para revelar o código ao redor.
- **Lista de arquivos** — navegue rapidamente entre arquivos modificados.

As alterações atualizam automaticamente a cada 10 segundos enquanto visível e imediatamente após salvamentos externos.

## Histórico de commits

Alterne para a aba **Histórico** para navegar por commits paginados na branch atual (hash, assunto, autor, carimbo de data/hora) e clique em qualquer commit para inspecionar seu diff.

## Controles de sincronização

A barra de cabeçalho mostra a branch atual, a branch de rastreamento upstream e as contagens de ahead/behind com três ações:

- **Fetch** — roda automaticamente a cada 3 minutos em segundo plano, além de sob demanda.
- **Pull** — pull fast-forward quando seguro.
- **Push** — envia commits para o upstream configurado.

{% call callout('warning', 'Quando a sincronização trava') %}
A sincronização recusa intencionalmente ações inseguras — **Sem upstream**, **Falha de autenticação**, **Branches divergentes**, **Alterações locais não commitadas** ou **Non-fast-forward rejeitado** — e explica o motivo.
{% endcall %}

## Perguntar ao agente em um clique

Quando ocorre um erro de sincronização, o toast de erro oferece o botão **Perguntar ao agente**. Clicar nele encaminha o contexto exato do erro, a saída do `git` e o estado da branch para uma sessão de agente ativa (configurável entre **Claude**, **Codex** e **Gemini (`agy`)** em **Configurações → Agente → Agente de ajuda Git**).

## Worktrees Git isolados

Precisa executar várias tarefas em paralelo no mesmo repositório sem conflitos de arquivos? Use **Iniciar Sessão…** para subir um **worktree Git** dedicado por aba em `~/.purplemux/worktrees/`, completo com sugestão de branch e limpeza verificada ao fechar a aba. Veja [Worktrees Git e diálogo de início](/agentmux/pt-BR/docs/worktrees-launch/).

## Próximos passos

- **[Worktrees Git e diálogo de início](/agentmux/pt-BR/docs/worktrees-launch/)** — branches isoladas em paralelo por aba.
- **[Abas, painéis e arrastar](/agentmux/pt-BR/docs/tabs-panes/)** — coloque o painel Diff lado a lado com um agente.
- **[Guia completo de configurações](/agentmux/pt-BR/docs/settings-reference/)** — configure seu provedor do Agente de ajuda Git.
