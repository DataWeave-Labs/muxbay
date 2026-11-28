---
title: Guia completo de configurações
description: Referência para cada aba e opção dentro de Configurações (⌘, / Ctrl+,) — Geral, Aparência, Terminal, Agente, Perfis CLI, Notificações, Editor, Auth, Tailscale, Quick Prompts, Itens da Barra Lateral e Sistema.
eyebrow: Personalização
permalink: /pt-BR/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

Abra **Configurações** a qualquer momento com <kbd>⌘,</kbd> (macOS) ou <kbd>Ctrl+,</kbd> (Linux/Windows), ou pelo botão de engrenagem na barra lateral. As configurações são organizadas em **12 abas** e persistidas localmente em `~/.purplemux/config.json` (além de arquivos JSON dedicados para perfis, prompts e links da barra lateral).

## 1. Geral

- **Idioma** — alterna a UI e os Relatórios Diários com IA entre **11 idiomas**: English, 한국어, 日本語, 中文（简体）, 中文（繁體）, Español, Français, Deutsch, Português (BR), Русский, Türkçe.
- **Tema** — **Claro**, **Escuro** ou **Sistema** (sincroniza com o tema nativo do macOS no app Electron).
- **Tamanho da fonte** — **Normal**, **Grande** ou **Extra grande**.
- **Espaçamento de linha** — **Compacto**, **Normal**, **Relaxado** ou **Personalizado** (campo numérico de `line-height`).
- **Atalhos de teclado** — botão para ir direto à folha interativa de atalhos e editor de teclas.
- **Rodapé de versão** — exibe a versão em execução do `agentmux` e o hash do commit.

## 2. Aparência

- **CSS personalizado** — editor CSS ao vivo injetado sobre a interface do app com ações **Aplicar** e **Redefinir**.
- **Variáveis CSS disponíveis** — referência expansível agrupada em tokens de **Surface**, **Text**, **Interactive**, **Border**, **Palette** e **Semantic** (`--background`, `--sidebar`, `--primary`, `--ui-purple`, `--positive`, `--claude-active` etc.).

Veja [CSS personalizado](/agentmux/pt-BR/docs/custom-css/) para receitas.

## 3. Terminal

- **Tema de cores do terminal** — grades independentes de temas **Escuro** e **Claro** para `xterm.js` (ex.: Catppuccin, Dracula, Tokyo Night, GitHub Light), alternando automaticamente quando o tema do app muda.
- **Barra de teclas touch mobile** — escolha quando a barra auxiliar na tela (`Esc`, `Tab`, `Ctrl`, setas, `Paste`) aparece acima de teclados móveis: **Auto** (apenas dispositivos touch), **Sempre** ou **Nunca**.

## 4. Agente

Controla os padrões para abas de agentes de IA iniciadas pelo painel:

- **Ignorar verificações de permissão** — passa `--dangerously-skip-permissions` para **Claude** e **Gemini (`agy`)**, e `--yolo` para **Codex**. Habilite apenas em repositórios confiáveis.
- **Mostrar terminal com agente** — quando **Ligado**, abas de agente abrem com a visualização Chat/Timeline e o terminal cru divididos **lado a lado**; quando **Desligado**, o Chat/Timeline preenche o painel (você ainda pode alternar visualizações a qualquer momento).
- **Agente de ajuda Git** — escolha qual provedor (**Claude**, **Codex** ou **Gemini**) recebe contexto ao clicar em **Perguntar ao agente** em uma operação Git Sync com falha.
- **Agente de relatório diário** — escolha qual provedor (**Claude**, **Codex** ou **Gemini**) gera os resumos em **Notas**.

## 5. Perfis CLI

Crie, edite, duplique, alterne ou exclua presets reutilizáveis armazenados em `~/.purplemux/cli-profiles.json`:

- Escolha um **Provedor base** (`claude`, `codex`, `agy`, `pi`, `omp` ou `custom`), adicione flags extras ou um comando personalizado completo, defina um **Prompt padrão** opcional e habilite **Usar worktree Git por padrão**.
- Perfis habilitados aparecem tanto no menu **+** de 1 clique quanto no diálogo **Iniciar Sessão**.

Veja [Agentes suportados e perfis CLI](/agentmux/pt-BR/docs/agents-cli-profiles/).

## 6. Notificações

- **Ativar notificações Web Push** — inscreve o navegador/PWA atual (requer HTTPS ou `localhost`). Mostra um aviso claro caso a permissão do navegador seja negada ou a Push API esteja indisponível.
- **Dispositivos inscritos** — lista endpoints registrados rotulados por plataforma (`Apple`, `Chrome / Android`, `Firefox`, `Windows`), destaca **Este dispositivo** e permite remover inscrições antigas.
- **Toasts de conclusão** — ativa/desativa popups toast no app quando um agente conclui um turno, define a **Duração do toast** (`1–60` segundos) e escolhe posições de tela independentes para **Desktop** e **Mobile**.

## 7. Editor

Configure a ação **Abrir no editor** exibida em workspaces e visualizações de diff:

- **Presets**: **Desligado**, **VS Code**, **Cursor**, **code-server** ou **Personalizado**.
- **code-server**: informe sua URL HTTP/HTTPS (anexa `?folder=...`).
- **Template personalizado**: informe qualquer URI ou modelo de URL usando `{folder}` ou `{folderEncoded}` (ex.: `myeditor://open?path={folderEncoded}`), com pré-visualização ao vivo abaixo do campo.

## 8. Auth

- **Alterar senha** — define ou atualiza a senha de login do painel (com hash `scrypt` em `~/.purplemux/config.json`). Inclui um botão de dado para gerar uma senha hexadecimal aleatória de 8 caracteres.
- Aplicar uma nova senha exige reiniciar o servidor/app. Para redefinir uma senha esquecida, exclua `~/.purplemux/config.json` e reinicie para executar o onboarding novamente.

## 9. Tailscale

- Inspecione o status de instalação/conexão do Tailscale e gerencie acesso remoto HTTPS via Tailscale Serve (`tailscale serve --bg 8022`). Veja [Acesso via Tailscale](/agentmux/pt-BR/docs/tailscale/).

## 10. Quick Prompts

- Gerencie os chips de prompt em um clique exibidos acima da barra de input do Chat/Timeline (`~/.purplemux/quick-prompts.json`): arraste pelas alças para reordenar, alterne prompts integrados (**Commit**, **Simplify**), adicione/edite/exclua prompts multilinha personalizados ou restaure os padrões.

## 11. Itens da Barra Lateral

- Personalize os ícones de atalho na parte inferior da barra lateral (`~/.purplemux/sidebar-items.json`): arraste para reordenar, alterne links integrados ou adicione URLs personalizadas com um seletor pesquisável de ícones `lucide-react`.

## 12. Sistema

- **Acesso à rede** — política de interface de bind: **Apenas localhost** (`127.0.0.1`), **Tailscale** ou **Todas as interfaces** (`0.0.0.0`). Bloqueado quando sobrescrito pela variável de ambiente `HOST`; mudar de localhost solicita reinicialização.
- **Iniciar servidor no login** *(apenas app Electron macOS)* — instala/gerencia o LaunchAgent `com.purplemux.server`.
- **Mostrar recursos do sistema** *(apenas app Electron)* — alterna indicadores ao vivo de CPU/RAM na interface.
- **Imagens anexadas** — **Limpar agora** exclui imediatamente todas as imagens temporárias enviadas em `~/.purplemux/uploads/` (arquivos com mais de 24h também são limpos na inicialização).
- **Redefinir servidor tmux** — redefinição destrutiva (`Redefinir`) que reinicia o estado isolado `purple` do tmux via `/reset`.

## Próximos passos

- **[Barra lateral e opções de agentes](/agentmux/pt-BR/docs/sidebar-options/)** — mergulho detalhado em quick prompts, links da barra lateral e alternâncias de agentes.
- **[Diretório de dados](/agentmux/pt-BR/docs/data-directory/)** — os arquivos JSON exatos por trás de cada aba de configuração.
- **[Segurança e autenticação](/agentmux/pt-BR/docs/security-auth/)** — hashing de senha, `x-pmux-token` e bind de rede seguro.
