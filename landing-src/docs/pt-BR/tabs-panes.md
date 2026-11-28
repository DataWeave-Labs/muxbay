---
title: Abas, painéis e arrastar
description: Como abas e painéis divididos funcionam dentro de um workspace, todos os templates de painel, menus de contexto de aba e todas as interações de arrastar e soltar.
eyebrow: Workspaces e Terminal
permalink: /pt-BR/docs/tabs-panes/index.html
---
{% from "docs/callouts.njk" import callout %}

Um workspace é dividido em **painéis**, e cada painel contém uma pilha de **abas**. Divisões oferecem visualizações paralelas; abas permitem que um único painel hospede vários shells, agentes de IA, diffs e pré-visualizações de navegador sem roubar espaço na tela.

## Abas e templates de painel

Cada aba de shell é anexada a uma sessão `tmux -L purple` isolada. O título da aba atualiza conforme o processo em primeiro plano (ou mantém seu nome personalizado / nome da branch em abas de worktree).

| Ação | macOS | Linux / Windows |
|---|---|---|
| Nova aba | <kbd>⌘T</kbd> | <kbd>Ctrl+T</kbd> |
| Fechar aba | <kbd>⌘W</kbd> | <kbd>Ctrl+W</kbd> |
| Aba anterior | <kbd>⌘⇧[</kbd> | <kbd>Ctrl+Shift+[</kbd> |
| Próxima aba | <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+]</kbd> |
| Ir para aba 1–9 | <kbd>⌃1</kbd> – <kbd>⌃9</kbd> | <kbd>Alt+1</kbd> – <kbd>Alt+9</kbd> |

Clique em **+** no final da barra de abas (ou pressione <kbd>⌘T</kbd> / <kbd>Ctrl+T</kbd>) para iniciar:

- **Terminal** — shell simples
- **Claude**, **Codex**, **Gemini (`agy`)**, **Pi / Oh My Pi (`omp`)** — sessões de agentes IA com timeline ao vivo + visualizações de terminal
- **Perfis CLI** — qualquer preset personalizado salvo em **Configurações → Perfis CLI**
- **Iniciar Sessão…** — lançador completo com Prompt Inicial opcional e worktree Git isolado
- **Diff** — alterações Git, histórico de commits e controles de sincronização
- **Navegador web** — pré-visualização embutida de navegador (app Electron macOS)

## Interações de arrastar e soltar

O **agentmux** suporta arrastar e soltar em quatro superfícies:

1. **Reordenar abas em um painel** — arraste qualquer aba horizontalmente pela barra de abas.
2. **Mover uma aba ao vivo para outro workspace** — arraste qualquer aba diretamente sobre outro workspace na barra lateral. O agentmux chama `tmux rename-session` e migra o estado do `StatusManager` para que o shell ou agente IA em execução permaneça ativo sem interrupção.
3. **Redimensionar painéis divididos** — arraste a divisória entre quaisquer dois painéis.
4. **Organizar workspaces e configurações** — arraste workspaces para grupos na barra lateral, arraste imagens/arquivos para a barra de input do Chat/Timeline para anexar e arraste alças em **Configurações → Quick Prompts** ou **Itens da Barra Lateral** para reordenar.

## Menu de contexto de clique direito na aba

Clicar com o botão direito em uma aba dá acesso rápido a:

| Ação | Descrição |
|---|---|
| **Renomear** | Edita inline o rótulo da aba |
| **Copiar saída do terminal…** | Abre a gaveta rolável de captura para o painel tmux da aba |
| **Copiar caminho do worktree** | Copia o caminho isolado `~/.purplemux/worktrees/...` (apenas abas de worktree) |
| **Mover para workspace** | Submenu para mover a aba ao vivo para qualquer outro workspace sem reiniciar |
| **Fechar** / **Fechar outras abas** | Fecha a aba (verificando arquivos sujos em abas de worktree) ou fecha abas irmãs |

## Dividindo painéis

Abas compartilham espaço na tela. Para ver duas coisas ao mesmo tempo, divida o painel.

| Ação | macOS | Linux / Windows |
|---|---|---|
| Dividir à direita | <kbd>⌘D</kbd> | <kbd>Ctrl+D</kbd> |
| Dividir abaixo | <kbd>⌘⇧D</kbd> | <kbd>Ctrl+Shift+D</kbd> |

Uma nova divisão herda o diretório raiz principal do workspace e começa com uma aba de terminal vazia. Cada painel tem sua própria barra de abas, então um painel à direita pode hospedar o visualizador de diff enquanto o painel à esquerda roda um agente IA.

## Mover o foco entre painéis

Use os atalhos direcionais — eles percorrem a árvore de divisões, de modo que <kbd>⌘⌥→</kbd> a partir de um painel profundamente aninhado ainda cai no painel visualmente adjacente.

| Ação | macOS | Linux / Windows |
|---|---|---|
| Foco à esquerda | <kbd>⌘⌥←</kbd> | <kbd>Ctrl+Alt+←</kbd> |
| Foco à direita | <kbd>⌘⌥→</kbd> | <kbd>Ctrl+Alt+→</kbd> |
| Foco acima | <kbd>⌘⌥↑</kbd> | <kbd>Ctrl+Alt+↑</kbd> |
| Foco abaixo | <kbd>⌘⌥↓</kbd> | <kbd>Ctrl+Alt+↓</kbd> |

## Redimensionar e igualar

Arraste a divisória entre painéis para ajuste fino ou use o teclado.

| Ação | macOS | Linux / Windows |
|---|---|---|
| Redimensionar à esquerda | <kbd>⌘⌃⇧←</kbd> | <kbd>Ctrl+Alt+Shift+←</kbd> |
| Redimensionar à direita | <kbd>⌘⌃⇧→</kbd> | <kbd>Ctrl+Alt+Shift+→</kbd> |
| Redimensionar acima | <kbd>⌘⌃⇧↑</kbd> | <kbd>Ctrl+Alt+Shift+↑</kbd> |
| Redimensionar abaixo | <kbd>⌘⌃⇧↓</kbd> | <kbd>Ctrl+Alt+Shift+↓</kbd> |
| Igualar divisões | <kbd>⌘⌥=</kbd> | <kbd>Ctrl+Alt+=</kbd> |

## Limpar a tela

| Ação | macOS | Linux / Windows |
|---|---|---|
| Limpar tela | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> |

Apenas o buffer visível de scrollback é limpo; o shell subjacente continua rodando.

## Próximos passos

- **[Copiar, colar e menus de contexto](/agentmux/pt-BR/docs/clipboard-context-menus/)** — seleção no terminal, fallback HTTP da área de transferência, OSC 52 e Colar e Enviar.
- **[Worktrees Git e diálogo de início](/agentmux/pt-BR/docs/worktrees-launch/)** — execute agentes paralelos em branches isoladas.
- **[tmux e sessões órfãs](/agentmux/pt-BR/docs/orphan-tmux-sessions/)** — anexe ou limpe sessões não anexadas.
