---
title: Modo terminal e chat (timeline)
description: Alterne livremente entre o modo Chat/Timeline, modo Terminal cru, visualização dividida lado a lado e Git Diff em qualquer sessão de agente IA.
eyebrow: Agentes IA e Modos
permalink: /pt-BR/docs/live-session-view/index.html
---
{% from "docs/callouts.njk" import callout %}

Cada aba de agente IA no **agentmux** (**Claude Code**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**) é sustentada por um shell real dentro do `tmux -L purple`. Dependendo de como você prefere trabalhar, pode controlar exatamente a mesma sessão ao vivo no **modo Chat / Timeline**, **modo Terminal cru** ou **Lado a lado**.

## Três formas de ver a mesma sessão

1. **Modo Chat / Timeline** — analisa a transcrição JSONL do agente em tempo real e organiza prompts do usuário, respostas em Markdown, chamadas de ferramentas, sub-agentes, tarefas e prompts de permissão inline como cartões estruturados.
2. **Modo Terminal (`xterm.js`)** — visualização interativa crua do terminal conectada diretamente ao PTY do tmux. Ideal para slash commands, seletores TUI (`/resume`) ou rodar comandos shell ao lado do seu agente.
3. **Divisão lado a lado** — quando **Configurações → Agente → Mostrar terminal com agente** está habilitado (padrão), o Chat/Timeline estruturado e o Terminal cru ficam lado a lado na mesma aba para você ter os dois sem trocar de tela.

Alternar visualizações nunca reinicia nem interrompe o agente — a sessão tmux permanece viva por baixo.

## Atalhos de modo de visualização

| Modo de visualização | macOS | Linux / Windows |
|---|---|---|
| **Terminal** | <kbd>⌘⇧T</kbd> | <kbd>Ctrl+Shift+T</kbd> |
| Timeline **Claude** | <kbd>⌘⇧C</kbd> | <kbd>Ctrl+Shift+C</kbd> |
| Timeline **Codex** | <kbd>⌘⇧X</kbd> | <kbd>Ctrl+Shift+X</kbd> |
| Timeline **Gemini (`agy`)** | <kbd>⌘⇧G</kbd> | <kbd>Ctrl+Shift+G</kbd> |
| Painel **Git Diff** | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

## O que o Chat / Timeline mostra

Cada linha corresponde a uma entrada na transcrição JSONL do agente ativo:

| Tipo | O que mostra |
|---|---|
| **Mensagem do usuário** | Seu prompt como um balão de chat |
| **Mensagem do assistente** | Resposta renderizada em Markdown com botões **Copiar** de um clique em mensagens e blocos de código |
| **Chamada / grupo de ferramenta** | Nome da ferramenta, argumentos e saída (com chamadas consecutivas recolhidas de forma limpa) |
| **Tarefa / plano** | Planos em múltiplas etapas com progresso por checkboxes |
| **Sub-agente** | Invocações de sub-agentes agrupadas com seu próprio progresso |
| **Prompt de permissão** | Aprovação inline correspondendo às escolhas da CLI |
| **Compactando** | Indicador sutil enquanto a compactação de contexto está em execução |

Enquanto um agente está `busy`, a barra de status inferior mostra um spinner de tempo decorrido, a ação atual (ex.: `Reading src/lib/auth.ts`) e um trecho de texto ao vivo.

## Sessão segue aba e rastreamento TUI de Pi/`omp`

- Trocar de aba exibe imediatamente a conversa vinculada àquela aba na timeline.
- No **Pi** e **`omp`**, executar `/resume` dentro da TUI sem argumentos de CLI é rastreado ao vivo via hook `session_before_switch` para que a timeline acompanhe automaticamente a sessão recém-selecionada.

## Rolagem, âncoras e controle pelo teclado

- Rola automaticamente quando você está no final; congela no lugar quando você sobe para ler o histórico, com um botão flutuante **Ir para o fim**.
- Pressione <kbd>⌘I</kbd> / <kbd>Ctrl+I</kbd> de qualquer lugar para focar a barra de input do Chat.
- Pressione <kbd>Esc</kbd> enquanto um agente está ocupado para enviar uma interrupção.

## Próximos passos

- **[Agentes suportados e perfis CLI](/agentmux/pt-BR/docs/agents-cli-profiles/)** — matriz completa de recursos para Claude, Codex, Gemini (`agy`), Pi e `omp`.
- **[Copiar, colar e menus de contexto](/agentmux/pt-BR/docs/clipboard-context-menus/)** — menus de clique direito no terminal, fallback HTTP da área de transferência e botões de cópia no chat.
- **[Prompts de permissão](/agentmux/pt-BR/docs/permission-prompts/)** — aprove ou negue chamadas de ferramentas pelo desktop ou Web Push mobile.
