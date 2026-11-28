---
title: Barra lateral e opções de agentes
description: Reordene e oculte atalhos da barra lateral, gerencie quick prompts e configure flags e provedores padrão em Configurações → Agente.
eyebrow: Personalização
permalink: /pt-BR/docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

Você pode reorganizar tanto a barra inferior de atalhos da **Barra Lateral** quanto a barra de **Quick Prompts** acima do campo de chat usando arrastar e soltar, além de configurar padrões globais para agentes de IA em **Configurações (<kbd>⌘,</kbd>) → Agente**.

## Itens da barra lateral

Abra **Configurações → Itens da Barra Lateral**. Cada entrada controla um botão de ícone na parte inferior da barra lateral:

- **Arraste** a alça para reordenar atalhos integrados e personalizados.
- **Alterne** a chave para ocultar um link sem excluí-lo.
- **Adicionar Item** — dê um **Nome**, escolha um **Ícone** pesquisável do `lucide-react` e defina qualquer **URL** `http(s)://`.
- **Editar / Excluir** itens personalizados, ou **Restaurar Padrão** para recuperar os integrados.

## Quick prompts

Abra **Configurações → Quick Prompts** para personalizar os chips de um clique acima da barra de input do Chat/Timeline:

- Chips integrados (**Commit** `/commit-commands:commit`, **Simplify** `/simplify`) podem ser ligados/desligados e reordenados.
- Clique em **Adicionar prompt** para salvar prompts multilinha ou slash commands, arraste as alças para reordenar e edite ou exclua entradas personalizadas a qualquer momento.

## Opções de agente (**Configurações → Agente**)

Essas configurações regem novas sessões de agentes e assistentes de IA iniciados pelo painel:

### Ignorar verificações de permissão

Quando habilitado, o agentmux passa automaticamente a flag não interativa do provedor para novas sessões:

| Agente | Flag passada |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', 'Apenas repositórios confiáveis') %}
Habilitar **Ignorar verificações de permissão** permite que agentes executem ferramentas e editem arquivos sem pedir confirmação a cada passo. Só habilite ao trabalhar em repositórios confiáveis ou dentro de worktrees Git isolados.
{% endcall %}

### Mostrar terminal com agente

- **Ligado (padrão)** — abre novas abas de agente com a visualização **Chat/Timeline** e o **Terminal cru** divididos lado a lado.
- **Desligado** — abre novas abas de agente com o Terminal recolhido para que o Chat/Timeline preencha o painel (você ainda pode alternar para o modo Terminal a qualquer momento com <kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd>).

### Agente de ajuda Git e Agente de relatório diário

- **Agente de ajuda Git** — escolha **Claude**, **Codex** ou **Gemini (`agy`)** como destino ao clicar em **Perguntar ao agente** em um toast de falha no Git Sync.
- **Agente de relatório diário** — escolha **Claude**, **Codex** ou **Gemini (`agy`)** para gerar resumos diários em Markdown em **Notas**.

## Próximos passos

- **[Guia completo de configurações](/agentmux/pt-BR/docs/settings-reference/)** — referência para todas as 12 abas de Configurações.
- **[Agentes suportados e perfis CLI](/agentmux/pt-BR/docs/agents-cli-profiles/)** — salve flags por tarefa e worktrees padrão.
- **[Temas e fontes](/agentmux/pt-BR/docs/themes-fonts/)** — aparência, tamanhos de fonte e espaçamento de linha personalizado.
