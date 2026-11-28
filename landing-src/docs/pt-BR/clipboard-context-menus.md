---
title: Copiar, colar e menus de contexto
description: Como copiar e colar na área de transferência funcionam sobre HTTPS, HTTP simples (LAN/Tailscale), OSC 52, menus de contexto de terminal e aba e botões de cópia no chat.
eyebrow: Workspaces e Terminal
permalink: /pt-BR/docs/clipboard-context-menus/index.html
---
{% from "docs/callouts.njk" import callout %}

Copiar de ou colar em um terminal baseado em navegador falha de maneiras sutis sobre HTTP simples (por exemplo, um IP da rede local ou um endereço Tailscale não criptografado). O **agentmux** encapsula a E/S da área de transferência, a seleção do terminal e os menus de clique direito para que copiar/colar continue confiável no desktop e no celular sem roubar o foco do terminal.

## Atalhos de teclado

| Ação | macOS | Linux / Windows | Observações |
|---|---|---|---|
| Copiar seleção do terminal | <kbd>⌘C</kbd> | <kbd>Ctrl+Shift+C</kbd> | Copia a seleção ativa; envia `SIGINT` apenas quando nada está selecionado |
| Colar no terminal | <kbd>⌘V</kbd> | <kbd>Ctrl+Shift+V</kbd> | Lê a área de transferência em HTTPS; abre o diálogo Colar em HTTP se bloqueado |
| Limpar buffer do terminal | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> | Limpa apenas o viewport visível; mantém o shell rodando |
| Enviar dentro do diálogo Colar | <kbd>⌘Enter</kbd> | <kbd>Ctrl+Enter</kbd> | Insere o texto sem pressionar Enter no shell |

## HTTPS vs. HTTP simples (LAN / Tailscale)

Os navegadores restringem `navigator.clipboard.readText()` e `writeText()` assíncrono a contextos seguros (`https://` ou `http://localhost`).

- **Copiar (`src/lib/clipboard.ts`)**: Em origens seguras, o agentmux usa `navigator.clipboard.writeText()`. Em origens HTTP simples (como `http://192.168.x.x:8022`), ele recorre de forma síncrona a um `<textarea>` oculto + `document.execCommand('copy')` **antes de qualquer `await`** para preservar a ativação transitória do usuário, e restaura o foco para o terminal logo em seguida.
- **Colar**: Quando `navigator.clipboard.readText()` não está disponível ou é negado, clicar em **Colar** (ou pressionar <kbd>Ctrl+Shift+V</kbd>) abre o **diálogo Colar** automaticamente.

{% call callout('tip', 'Melhor experiência via Tailscale') %}
Usar o [Tailscale Serve](/agentmux/pt-BR/docs/tailscale/) oferece HTTPS automático (`https://<machine>.<tailnet>.ts.net`), desbloqueando leitura/escrita nativa assíncrona da área de transferência e notificações Web Push.
{% endcall %}

## O diálogo Colar (Colar vs. Colar e Enviar)

Sempre que a leitura direta da área de transferência não for permitida — ou quando você clicar no botão **Colar** da barra de ferramentas no desktop ou no celular — o **agentmux** abre o diálogo Colar (`TerminalPasteDialog`):

- **Colar** (<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>) — envia o texto de forma limpa ao shell via bracketed paste (`pasteTerminalText`) sem enviar Enter. Seguro para comandos multilinha ou para revisar antes de executar.
- **Colar e Enviar** — insere o texto e adiciona uma quebra de linha/retorno de carro para que o comando ou prompt seja executado imediatamente.

Em dispositivos touch, um botão compacto **Colar** é exibido na barra de ferramentas do terminal para que usuários móveis colem trechos multilinha com confiabilidade.

## Fallback OSC 52

Ferramentas remotas dentro do tmux (como `vim`, `neovim` ou `less` configurados com OSC 52) emitem sequências de escape do terminal quando você copia texto. O agentmux captura a carga OSC 52 mais recente por painel de terminal:

- Uma notificação toast permite copiar com um clique caso o navegador tenha bloqueado gravações em segundo plano na área de transferência.
- No menu de clique direito do terminal, se nenhuma seleção do xterm.js estiver destacada no momento, **Copiar** vira **Copiar última seleção** e copia a carga OSC 52 mais recente.

## Menu de contexto de clique direito no terminal

Clicar com o botão direito dentro de qualquer terminal abre o menu de contexto personalizado do terminal (sem acionar o modo mouse do tmux nem limpar sua seleção do xterm.js):

| Item | Atalho | O que faz |
|---|---|---|
| **Copiar** / **Copiar última seleção** | <kbd>⌘C</kbd> / <kbd>Ctrl+Shift+C</kbd> | Copia o texto selecionado no terminal ou recorre ao último buffer OSC 52 |
| **Colar** | <kbd>⌘V</kbd> / <kbd>Ctrl+Shift+V</kbd> | Cola da área de transferência ou abre o diálogo Colar |
| **Selecionar tudo** | — | Seleciona todo o buffer de scrollback do xterm.js |
| **Copiar saída…** | — | Abre a gaveta completa rolável de captura do terminal para inspecionar ou copiar saídas grandes de forma limpa |
| **Limpar** | <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | Limpa o viewport visível |

{% call callout('note', 'Precisa do menu de contexto nativo do navegador?') %}
Segure <kbd>Shift</kbd> e clique com o botão direito (<kbd>Shift+Botão direito</kbd>) em qualquer lugar dentro de um terminal para ignorar o menu personalizado e abrir o menu de contexto nativo do navegador (Inspecionar, Traduzir, Ortografia etc.).
{% endcall %}

## Menu de contexto de clique direito na aba

Clicar com o botão direito em qualquer aba na barra de abas de um painel abre ações específicas daquela aba:

- **Renomear** — renomeação inline do rótulo da aba.
- **Copiar saída do terminal…** — abre a gaveta rolável de captura de saída (para abas de terminal/agente).
- **Copiar caminho do worktree** — copia o caminho completo de uma aba de worktree Git isolado em `~/.purplemux/worktrees/`.
- **Mover para workspace** — submenu listando todos os outros workspaces; move a aba ao vivo e renomeia sua sessão tmux no lugar sem encerrar o processo em execução.
- **Fechar** / **Fechar outras abas** — fecha a aba (com confirmação de estado sujo em abas de worktree) ou fecha abas irmãs no mesmo painel.

## Botões de cópia no Chat / Timeline

No modo **Chat / Timeline**, cada bloco de código renderizado e mensagem do assistente inclui um botão acessível **Copiar** de um clique que usa o mesmo utilitário HTTPS/HTTP da área de transferência, para que copiar trechos pela LAN ou Tailscale nunca faça você perder a posição.

## Próximos passos

- **[Abas, painéis e arrastar](/agentmux/pt-BR/docs/tabs-panes/)** — reordenar abas e arrastar abas ao vivo entre workspaces.
- **[Worktrees Git e diálogo de início](/agentmux/pt-BR/docs/worktrees-launch/)** — copiar caminhos de worktree e iniciar com um prompt inicial.
- **[Acesso via Tailscale](/agentmux/pt-BR/docs/tailscale/)** — habilite HTTPS automático para acesso nativo contínuo à área de transferência.
