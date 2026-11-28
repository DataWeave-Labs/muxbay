---
title: Workspaces e grupos
description: Organize abas relacionadas em workspaces, agrupe workspaces na barra lateral e mova abas ao vivo entre workspaces sem nenhuma interrupção.
eyebrow: Workspaces e Terminal
permalink: /pt-BR/docs/workspaces-groups/index.html
---
{% from "docs/callouts.njk" import callout %}

Um workspace é uma pasta de abas relacionadas — o terminal, o painel de diff e as sessões de agentes IA de um projeto ficam juntos. Quando você tiver vários, grupos na barra lateral mantêm tudo organizado, e você pode mover abas ao vivo entre workspaces a qualquer momento.

## O que um workspace contém

Cada workspace tem seu próprio:

- **Diretório principal** — onde os shells das novas abas padrão iniciam (`directories[0]`). Abrir abas de worktree Git isolado nunca sobrescreve esse diretório raiz.
- **Abas e painéis** — terminais, sessões de Claude / Codex / Gemini (`agy`) / Pi / `omp`, perfis CLI personalizados, painéis de diff e painéis de navegador web.
- **Layout** — proporções de divisão, foco e a aba ativa em cada painel.

Todo o estado de layout persiste em `~/.purplemux/workspaces.json` e `~/.purplemux/workspaces/{wsId}/layout.json`. Fechar o navegador não dissolve um workspace; o tmux mantém os shells abertos e o layout permanece intacto.

## Criar um workspace

A primeira execução oferece um workspace padrão. Para adicionar outro:

1. Clique em **+ Novo workspace** no topo da barra lateral, ou pressione <kbd>⌘N</kbd> / <kbd>Ctrl+N</kbd>.
2. Dê um nome e escolha um diretório padrão — normalmente a raiz do repositório desse projeto.
3. Pressione Enter. O workspace vazio abre.

{% call callout('tip', 'Escolha o diretório inicial certo') %}
O diretório principal é o cwd inicial de cada novo shell neste workspace (e o repositório verificado quando você ativa um worktree Git isolado em Iniciar Sessão).
{% endcall %}

## Movendo abas ao vivo entre workspaces

Precisa reorganizar abas sem reiniciar um agente ou build em execução? Você tem duas formas de mover uma aba ao vivo para outro workspace:

- **Arrastar e soltar** — arraste qualquer aba da sua barra de abas e solte-a sobre o workspace de destino na barra lateral.
- **Menu de contexto** — clique com o botão direito na aba → **Mover para workspace** → escolha o workspace de destino.

Por baixo dos panos, o agentmux chama `POST /api/layout/pane/[paneId]/tabs/[tabId]/move-workspace`, renomeia a sessão tmux subjacente (`tmux rename-session`) e migra o estado do `StatusManager` antes de atualizar os dois layouts — assim o processo continua rodando sem interrupções.

## Renomear e excluir

Na barra lateral, clique com o botão direito em um workspace (ou use o menu de três pontos) para **Renomear** e **Excluir**. Renomear também está mapeado para <kbd>⌘⇧R</kbd> / <kbd>Ctrl+Shift+R</kbd> no workspace ativo no momento.

Excluir um workspace encerra suas sessões tmux e o remove de `workspaces.json`. Não há como desfazer.

## Trocar de workspace

Clique em qualquer workspace na barra lateral ou use a fileira de números:

| Ação | macOS | Linux / Windows |
|---|---|---|
| Trocar para workspace 1–9 | <kbd>⌘1</kbd> – <kbd>⌘9</kbd> | <kbd>Ctrl+1</kbd> – <kbd>Ctrl+9</kbd> |
| Alternar barra lateral | <kbd>⌘B</kbd> | <kbd>Ctrl+B</kbd> |
| Alternar modo da barra lateral (Workspace ↔ Sessões) | <kbd>⌘⇧B</kbd> | <kbd>Ctrl+Shift+B</kbd> |

A ordem na barra lateral é a ordem para a qual as teclas numéricas apontam. Arraste um workspace para cima ou para baixo para mudar em qual posição ele fica.

## Agrupar workspaces

Depois de acumular alguns workspaces, arraste-os para grupos na barra lateral:

- **Criar um grupo** — arraste um workspace sobre outro e a barra lateral oferece agrupá-los.
- **Renomear** — clique com o botão direito no cabeçalho do grupo.
- **Reordenar** — arraste grupos para cima e para baixo, ou arraste workspaces para dentro e para fora.
- **Recolher** — clique na seta no cabeçalho do grupo.

Grupos são organização puramente visual. <kbd>⌘1</kbd> – <kbd>⌘9</kbd> ainda percorre a ordem linear de cima para baixo.

## Próximos passos

- **[Abas, painéis e arrastar](/agentmux/pt-BR/docs/tabs-panes/)** — dividir, reordenar e arrastar abas.
- **[tmux e sessões órfãs](/agentmux/pt-BR/docs/orphan-tmux-sessions/)** — recupere sessões não anexadas na aba **SESSÕES** da barra lateral.
- **[Salvar e restaurar layouts](/agentmux/pt-BR/docs/save-restore/)** — como workspaces sobrevivem ao fechamento do navegador e reinicialização do servidor.
