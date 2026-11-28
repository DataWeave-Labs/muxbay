---
title: Diretório de dados
description: Estrutura completa de ~/.purplemux/ — configurações, workspaces, perfis CLI, worktrees Git isolados, hooks de agentes, uploads e cache de stats v4.
eyebrow: Referência
permalink: /pt-BR/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

Todo estado persistente que o **agentmux** mantém — configurações, layouts, perfis CLI, worktrees Git isolados, histórico de sessões e caches — vive dentro de **`~/.purplemux/`**. O nome do diretório é mantido de `purplemux` para que instalações existentes atualizem de forma limpa e sem migração.

## Estrutura em resumo

```text
~/.purplemux/
├── config.json              # config do app (auth, tema, idioma, opções de agentes, CSS personalizado)
├── workspaces.json          # lista de workspaces + estado da barra lateral
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # árvore recursiva de painéis/abas (worktree, profileId, agentState)
│       ├── message-history.json  # histórico de input por workspace
│       └── claude-prompt.md      # conteúdo de --append-system-prompt-file
├── cli-profiles.json        # perfis CLI personalizados (Configurações → Perfis CLI)
├── worktrees/               # worktrees Git isolados gerenciados por aba
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # configuração de hook + statusline do Claude Code (gerado)
├── status-hook.sh           # hook de status de agente → POST /api/status/hook (gerado, 0755)
├── statusline.sh            # statusline do Claude → POST /api/status/statusline (gerado, 0755)
├── agy-hook.sh              # script de hook de status do Gemini (agy) (gerado, 0755)
├── rate-limits.json         # último JSON de statusline
├── session-history.json     # registro de sessões de agentes concluídas (entre workspaces)
├── quick-prompts.json       # quick prompts personalizados + integrados desativados
├── sidebar-items.json       # itens personalizados da barra lateral + integrados desativados
├── vapid-keys.json          # par de chaves VAPID de Web Push (gerado)
├── push-subscriptions.json  # inscrições de endpoints Web Push
├── cli-token                # token de autenticação CLI (gerado)
├── port                     # porta atual do servidor
├── pmux.lock                # trava de instância única {pid, port, startedAt}
├── logs/                    # arquivos de log pino-roll
├── uploads/                 # imagens e arquivos anexados pela barra de input do chat
└── stats/                   # cache multi-provedor /stats v4 e relatórios diários com IA
```

Arquivos contendo segredos (configuração, tokens, layouts, chaves VAPID, trava) são gravados atomicamente (`tmpFile → rename`) com permissão `0600`.

## Arquivos e diretórios principais

| Caminho | O que armazena | Seguro excluir? |
|---|---|---|
| `config.json` | senha com hash `scrypt`, segredo HMAC, tema, idioma, tamanho de fonte, espaçamento de linha, overrides de atalhos, flags/provedores de agentes, URL do editor, acesso à rede, CSS personalizado | Sim — executa o onboarding novamente |
| `workspaces.json` | índice de workspaces, largura/estado recolhido da barra lateral, ID do workspace ativo | Sim — limpa workspaces e abas |
| `cli-profiles.json` | perfis CLI personalizados (`id`, `name`, `baseProvider`, `command`, `defaultPrompt`, `defaultWorktree`, `enabled`) | Sim — limpa perfis personalizados |
| `worktrees/` | worktrees Git isolados gerenciados a partir do diálogo Iniciar Sessão | Apenas via `git worktree remove` ou Diálogo de Fechamento de Worktree |
| `hooks.json`, `status-hook.sh`, `statusline.sh`, `agy-hook.sh` | scripts de hook de agentes gerados e config de hooks do Claude | Sim — regenerados na próxima inicialização |
| `rate-limits.json` | último JSON de statusline do Claude (`ts`, `model`, `five_hour`, `seven_day`, `context`, `cost`) | Sim — repopulado conforme o Claude roda |
| `session-history.json` | últimas 200 sessões de agentes concluídas entre workspaces | Sim — limpa o histórico |
| `quick-prompts.json`, `sidebar-items.json` | camadas `{ custom: […], disabledBuiltinIds: […], order: […] }` | Sim — restaura os padrões |
| `vapid-keys.json` / `push-subscriptions.json` | chaves VAPID de Web Push e endpoints do navegador | Exclua ambos juntos para redefinir o push |
| `cli-token` / `port` / `pmux.lock` | token CLI de 32 bytes (`x-pmux-token`), porta ativa, trava de instância única | `cli-token`/`port` regeneram; exclua `pmux.lock` apenas se não houver processo vivo |

{% call callout('warning', 'Pegadinhas do arquivo de trava') %}
Se o agentmux se recusar a iniciar dizendo "already running" quando não há nenhum processo vivo, remova o arquivo obsoleto `~/.purplemux/pmux.lock` e tente novamente.
{% endcall %}

## `stats/` (`CACHE_VERSION = 4`)

Cache puramente local construído a partir das transcrições de Claude (`~/.claude/projects/`), Codex (`~/.codex/sessions/`) e Gemini (`agy`):

- `stats/cache.json` — agregados diários v4 deduplicados no fuso horário local (deduplicação por `usageId`).
- `stats/uptime-cache.json` — consolidação de minutos ativos.
- `stats/daily-reports/{YYYY-MM-DD}.json` — resumos diários com IA gerados em **Notas**.

Exclua `stats/` a qualquer momento para forçar um recálculo completo.

## `uploads/` e `logs/`

- **`uploads/{wsId}/{tabId}/`** — imagens e arquivos anexados (`image/png`, `jpeg`, `gif`, `webp`, máx. 10 MB, permissão `0600`). Arquivos com mais de 24h são limpos automaticamente na inicialização, ou a qualquer momento em **Configurações → Sistema → Imagens anexadas → Limpar agora**.
- **`logs/`** — logs diários `pino-roll` (retenção de 7 arquivos). Configure `LOG_LEVEL` / `LOG_LEVELS` — veja [Portas e variáveis de ambiente](/agentmux/pt-BR/docs/ports-env-vars/).

## Backups e reset

```bash
# Fazer backup de tudo exceto a trava PID ativa
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## Próximos passos

- **[Portas e variáveis de ambiente](/agentmux/pt-BR/docs/ports-env-vars/)** — variáveis de ambiente controlando portas, bind e logs.
- **[Worktrees Git e diálogo de início](/agentmux/pt-BR/docs/worktrees-launch/)** — como `worktrees/` é gerenciado com segurança.
- **[Guia completo de configurações](/agentmux/pt-BR/docs/settings-reference/)** — cada opção da UI respaldada por `config.json`.
