---
title: Uso, cotas e /stats
description: Barras de cota em tempo real de 5 horas e 7 dias para Claude, Codex e Gemini (agy), além de análises multi-provedor /stats v4 com KPIs de Valor Est. de API.
eyebrow: Agentes IA e Modos
permalink: /pt-BR/docs/usage-rate-limits/index.html
---
{% from "docs/callouts.njk" import callout %}

Atingir um limite de taxa no meio de uma tarefa interrompe o fluxo. O **agentmux** traz medidores de cota de **5 horas** e **7 dias** para **Claude Code**, **Codex** e **Gemini (`agy`)** direto para a barra lateral e oferece um painel local de análises multi-provedor **`/stats`**.

## Medidores de cota multi-provedor na barra lateral

Na parte inferior da barra lateral, as barras **5h** e **7d** mostram a porcentagem consumida, o tempo restante até o reset e uma barra tênue de projeção de ritmo:

| Provedor | Fonte de dados |
|---|---|
| **Claude Code** | `~/.purplemux/statusline.sh` enviando o JSON de statusline do Claude para `/api/status/statusline` |
| **Codex** | Rastreamento integrado de rate-limit de sessão do Codex |
| **Gemini (`agy`)** | `~/.cache/antigravity-quota-gauge/latest.json` (do `antigravity-quota-gauge`) |

### Limiares de cor

| Usado | Cor |
|---|---|
| 0–49 % | Turquesa — confortável |
| 50–79 % | Âmbar — controle o ritmo |
| 80–100 % | Vermelho — perto do limite da janela |

{% call callout('tip', 'Projeção supera porcentagem bruta') %}
A barra tênue atrás de cada barra sólida mostra onde seu ritmo atual de consumo vai chegar antes de a janela zerar — dando um aviso antecipado muito antes de bater 100 %.
{% endcall %}

## O painel `/stats` (`⌘⇧U` / `Ctrl+Shift+U`)

Abra as análises de uso pela barra lateral ou com <kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd>. Você pode inspecionar **Claude**, **Codex**, **Gemini** ou a visão **agregada (`Claude + Codex + Gemini`)**:

### Cartões de resumo e **Valor Est. de API**

Quatro cartões de KPI — **Total de sessões**, **Valor Est. de API (Total)**, **Valor Est. de API (Hoje)** e **Valor Est. de API (Este mês)** — com tendências comparativas de período.

{% call callout('note', 'O que significa "Valor Est. de API"') %}
O uso de tokens é precificado pelas tarifas públicas de API para que você possa comparar a atividade de forma uniforme entre Claude, Codex e Gemini. Se você usa uma assinatura de preço fixo (Claude Pro/Max, ChatGPT Plus/Pro, plano Google AI), **Valor Est. de API** representa o consumo equivalente em API — não a sua fatura mensal.
{% endcall %}

### Gráficos e detalhamentos

- **Uso de tokens por modelo** — barras diárias empilhadas divididas por modelo e tipo de token (entrada, saída, leituras de cache, gravações de cache).
- **Detalhamento por projeto** — sessões, mensagens, tokens e Valor Est. de API por diretório de trabalho, com gráficos detalhados.
- **Atividade e sequências** — curva de atividade de 30 dias com maior sequência, sequência atual, dias ativos e média de sessões por dia.
- **Timeline semanal** — mapa de calor dia × hora mostrando padrões de concorrência ao longo da semana.

## Precisão e cache v4

O motor de estatísticas (`~/.purplemux/stats/cache.json`, `CACHE_VERSION = 4`) lê transcrições JSONL locais (`~/.claude/projects/`, `~/.codex/sessions/` e transcrições do Gemini) totalmente offline e aplica três proteções de precisão:

- **Deduplicação entre arquivos** por `usageId` para que logs JSONL retomados ou sobrepostos nunca sejam contados duas vezes.
- **Filtragem de mensagens sintéticas** para que entradas `user` apenas de resultado de ferramenta não inflamem a contagem como prompts humanos.
- **Agrupamento por fuso horário local** para que gráficos diários e por hora acompanhem seu relógio local em vez de UTC.

## Próximos passos

- **[Notas (relatório diário com IA)](/agentmux/pt-BR/docs/notes-daily-report/)** — resumos em Markdown de fim de dia gerados a partir dessas sessões.
- **[Agentes suportados e perfis CLI](/agentmux/pt-BR/docs/agents-cli-profiles/)** — detalhes de configuração para Claude, Codex e Gemini (`agy`).
- **[Diretório de dados](/agentmux/pt-BR/docs/data-directory/)** — como os caches de `~/.purplemux/stats/` são armazenados.
