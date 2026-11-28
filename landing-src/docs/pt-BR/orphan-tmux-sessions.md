---
title: tmux e sessões órfãs
description: Como o agentmux isola cada sessão em tmux -L purple, detecta sessões órfãs não anexadas e permite anexá-las ou limpá-las com segurança.
eyebrow: Workspaces e Terminal
permalink: /pt-BR/docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

Cada aba de terminal e de agente no **agentmux** roda dentro de um servidor tmux isolado para que as sessões permaneçam vivas após atualizações do navegador, quedas de rede e trocas de dispositivo. Às vezes — após uma falha, um comando manual do tmux ou uma mudança de workspace — uma sessão tmux continua rodando no disco sem nenhuma aba apontando para ela. O **agentmux** expõe essas **sessões órfãs** e permite recuperá-las ou limpá-las com segurança.

## O socket isolado `purple`

O agentmux nunca toca no seu `~/.tmux.conf` pessoal nem no servidor tmux padrão:

- **Socket dedicado**: `tmux -L purple`
- **Configuração customizada**: `src/config/tmux.conf` (tecla prefix desabilitada, barra de status oculta, mouse habilitado)
- **Sessões de aba**: nomeadas `pt-{wsId}-{paneId}-{tabId}` e rastreadas em `~/.purplemux/workspaces/{wsId}/layout.json`
- **Sessões compartilhadas do GPTWork Codex**: nomeadas `pt-gptwork-*` e descobertas a partir de manifestos do GPTWork (pertencem externamente ao GPTWork; fechar uma aba compartilhada nunca encerra a sessão do GPTWork)

## O que é uma sessão tmux órfã?

Uma **órfã** é uma sessão ativa rodando no socket tmux `purple` (`listDetailedSessions()`) que **não está anexada** a nenhuma aba ativa em nenhum layout de workspace e não é uma sessão externa do GPTWork.

Causas comuns:

- Uma queda do servidor ou reinicialização forçada antes de a limpeza de uma aba ser concluída.
- Criação manual de uma sessão com `tmux -L purple new-session`.
- Remoção ou edição de um arquivo `layout.json` enquanto shells ainda estavam em execução.

## Detectando e gerenciando órfãs na UI

Alterne a barra lateral para a aba **SESSÕES** (clique em **Sessões** no topo da barra lateral, ou pressione <kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd>):

- Quando existem sessões órfãs, a aba **SESSÕES** exibe um **badge âmbar** com a contagem exata.
- Dentro do painel Sessões, a seção **tmux órfãs** lista cada sessão não anexada com seu nome de sessão, diretório de trabalho e informações de processo.

A partir daí, você tem três ações:

| Ação | O que faz |
|---|---|
| **Anexar** | Vincula a sessão tmux órfã a uma nova aba no seu workspace ativo (ou selecionado) e navega direto para ela — nada se perde |
| **Encerrar** | Encerra imediatamente aquela sessão tmux órfã individual |
| **Limpar tudo** | Abre um diálogo de confirmação e encerra todas as sessões órfãs não anexadas em lote |

{% call callout('tip', 'Recupere trabalho perdido primeiro') %}
Antes de clicar em **Limpar tudo**, verifique o diretório de trabalho e o título das órfãs listadas. Se um build demorado ou processo de agente ainda estiver vivo dentro de uma delas, clique em **Anexar** para trazê-la de volta para uma aba de workspace.
{% endcall %}

## Proteção de segurança `409 Conflict`

O backend (`/api/system/tmux-sessions`) verifica cada sessão contra todos os layouts de workspace antes de encerrá-la. Se uma sessão estiver de fato anexada a uma aba ativa, `DELETE` retorna **`409 Conflict`** e se recusa a encerrá-la — evitando perda acidental de trabalho ativo.

## Inspeção via API HTTP e CLI

Você também pode inspecionar o socket `purple` diretamente pelo seu shell:

```bash
# Listar todas as sessões no socket isolado do agentmux
tmux -L purple list-sessions
```

Ou pela API do servidor:

- `GET /api/system/tmux-sessions` — retorna `attachedCount` e o inventário de `orphans`.
- `POST /api/system/tmux-sessions` — anexa uma sessão órfã especificada em uma aba de workspace.
- `DELETE /api/system/tmux-sessions` — encerra uma órfã ou limpa todas as órfãs não anexadas (protegido pela verificação `409` de aba ativa).

## Próximos passos

- **[Salvar e restaurar layouts](/agentmux/pt-BR/docs/save-restore/)** — como abas ativas sobrevivem ao fechamento do navegador e reinicializações do servidor.
- **[Workspaces e grupos](/agentmux/pt-BR/docs/workspaces-groups/)** — movendo abas ao vivo entre workspaces via `tmux rename-session`.
- **[Arquitetura](/agentmux/pt-BR/docs/architecture/)** — como `node-pty`, WebSockets e `tmux -L purple` trabalham juntos.
