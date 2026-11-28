---
title: Notas (relatório diário com IA)
description: Resumos em Markdown de fim de dia das suas sessões de Claude, Codex e Gemini, gerados localmente pelo provedor de IA escolhido por você.
eyebrow: Agentes IA e Modos
permalink: /pt-BR/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

No fim do dia, o **agentmux** pode ler suas transcrições de sessão entre **Claude Code**, **Codex** e **Gemini (`agy`)** e escrever um resumo de uma linha mais um sumário em Markdown por projeto dentro de **Notas** (<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>).

## O que você recebe por dia

- **Resumo de uma linha** — síntese concisa visível na lista de Notas.
- **Visão detalhada** — relatório em Markdown expansível agrupado por projeto com seções de tópico H3 e destaques em marcadores, além de contagem de sessões e cabeçalho de Valor Est. de API.

## Gerando relatórios e escolhendo o provedor de IA

Os relatórios são gerados sob demanda na visualização de Notas (**Gerar**, **Regenerar** ou **Gerar todos** para preencher dias faltantes sequencialmente).

Você pode escolher qual CLI de IA escreve os resumos em **Configurações (<kbd>⌘,</kbd>) → Agente → Agente de relatório diário**:

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', 'O idioma segue o do app') %}
Os relatórios são gerados no idioma em que o **agentmux** estiver configurado (entre todos os 11 idiomas suportados). Troque o idioma em **Configurações → Geral** e clique em **Regenerar** para reescrever um dia naquele idioma.
{% endcall %}

## Armazenamento e atalhos

| Superfície | Caminho |
|---|---|
| Barra lateral | Entrada **Notas** |
| Atalho | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| Armazenamento | `~/.purplemux/stats/daily-reports/<date>.json` |

Todas as transcrições e relatórios gerados permanecem locais em `~/.purplemux/`.

## Próximos passos

- **[Uso, cotas e /stats](/agentmux/pt-BR/docs/usage-rate-limits/)** — gráficos de tokens multi-provedor e KPIs de Valor Est. de API.
- **[Guia completo de configurações](/agentmux/pt-BR/docs/settings-reference/)** — altere o provedor do Agente de relatório diário.
- **[Atalhos de teclado](/agentmux/pt-BR/docs/keyboard-shortcuts/)** — incluindo <kbd>⌘⇧E</kbd> para Notas.
