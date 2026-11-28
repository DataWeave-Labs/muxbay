---
title: Worktrees Git e diálogo de início
description: Inicie agentes de IA com um prompt inicial opcional dentro de worktrees Git isolados por aba, com limpeza segura verificada ao fechar a aba.
eyebrow: Workspaces e Terminal
permalink: /pt-BR/docs/worktrees-launch/index.html
---
{% from "docs/callouts.njk" import callout %}

Rodar dois agentes no mesmo diretório de trabalho causa conflitos de arquivos e estados quebrados no `git status`. O **agentmux** resolve isso com o diálogo unificado **Iniciar Sessão**: inicie qualquer agente integrado ou perfil CLI personalizado com um **Prompt Inicial** opcional dentro do seu próprio **worktree Git** isolado.

## O diálogo Iniciar Sessão

Embora cada atalho de início rápido em 1 clique no menu **+** da aba (e na folha mobile de nova aba) continue intacto, escolher **Iniciar Sessão…** abre o lançador completo:

1. **Agente ou Perfil** — escolha qualquer alvo integrado (**Claude**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**, **Terminal**) ou qualquer **Perfil CLI** personalizado habilitado em **Configurações → Perfis CLI**.
2. **Prompt Inicial (opcional)** — escreva um prompt de tarefa multilinha (envie a qualquer momento com <kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>).
3. **Worktree Git Isolado (alternância)** — cria ou anexa um checkout de branch dedicado para esta aba.
4. **Nome da Aba (opcional)** — usa por padrão o nome da branch (em abas de worktree) ou o nome do perfil.

## Entrega do Prompt Inicial no servidor

Digitar um prompt em uma aba de agente recém-criada frequentemente falha se a CLI ainda estiver inicializando ou parar em um prompt de confiança de pasta.

O agentmux enfileira o `initialPrompt` no servidor (`src/lib/initial-prompt-delivery.ts`) e aguarda até que o agente atinja `cliState === 'idle'`:

- Ele aguarda automaticamente durante a inicialização e qualquer confirmação `needs-input` de confiança de pasta.
- Assim que está pronto, entrega o texto com segurança via `tmux send-keys -l` / bracketed paste (`sendPromptText`), seguido do envio.
- Se você escolheu um **Perfil CLI** com um `defaultPrompt`, o diálogo Iniciar Sessão já o preenche automaticamente para que você possa revisar ou ajustar antes de iniciar.

## Worktrees Git isolados por aba

Quando **Criar worktree isolado** está habilitado em um workspace que aponta para um repositório Git (`GET /api/git/worktrees`):

- **Branch base** — escolha entre todas as branches locais e remotas detectadas no repositório.
- **Nome da branch** — validado em tempo real (`isValidGitBranchName`). Clique em **Sugerir branch** para gerar automaticamente um slug limpo a partir do seu Prompt Inicial (por exemplo `feat/fix-oauth-callback`).
- **Usar branch existente** — se o nome da branch local já existir, uma caixa de seleção permite anexar o worktree a essa branch existente em vez de falhar.

### Onde os worktrees ficam e como os workspaces permanecem limpos

Worktrees gerenciados são criados em:

```text
~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>/
```

- Abas de worktree exibem um badge roxo `GitBranch` na barra de abas mostrando o nome da branch.
- Clique com o botão direito na aba e escolha **Copiar caminho do worktree** para copiar o caminho exato do diretório para a área de transferência.
- **Segurança da raiz do workspace**: abrir ou focar uma aba de worktree **nunca sobrescreve** o diretório raiz principal do workspace (`directories[0]`), então novas abas padrão continuam iniciando no seu repositório principal.

{% call callout('tip', 'Habilite worktrees automaticamente por Perfil CLI') %}
Em **Configurações → Perfis CLI**, ative **Usar worktree Git por padrão** em um perfil (como um preset de code review ou refatoração) para que o diálogo Iniciar Sessão habilite o isolamento de worktree automaticamente sempre que você selecionar esse perfil.
{% endcall %}

## Limpeza segura ao fechar a aba

Quando você fecha uma aba vinculada a um worktree, o agentmux abre o **Diálogo de Fechamento de Worktree** (`WorktreeCloseDialog`) em vez de apagar arquivos silenciosamente:

1. Ele executa uma verificação de status ao vivo (`GET /api/git/worktrees?statusPath=...`) para detectar alterações não commitadas ou arquivos não rastreados (`dirty` + contagem de arquivos alterados).
2. Você escolhe o que acontece em seguida:
   - **Manter no disco** — fecha a aba e a sessão tmux mantendo o diretório do worktree e a branch intactos.
   - **Remover worktree** — remove o diretório (se existirem alterações não commitadas, você deve marcar explicitamente **Forçar remoção mesmo com alterações não commitadas** primeiro).
   - **Excluir branch também** — opção para excluir a branch Git local ao remover o worktree.

{% call callout('warning', 'Proteção de contenção de caminho') %}
A remoção no servidor valida cada caminho via `isManagedWorktreePath` para que apenas worktrees dentro de `~/.purplemux/worktrees/` possam ser removidos automaticamente — o diretório do seu repositório principal nunca corre risco.
{% endcall %}

## Próximos passos

- **[Agentes suportados e perfis CLI](/agentmux/pt-BR/docs/agents-cli-profiles/)** — crie presets reutilizáveis com `defaultPrompt` e `defaultWorktree`.
- **[Copiar, colar e menus de contexto](/agentmux/pt-BR/docs/clipboard-context-menus/)** — copie caminhos de worktree e mova abas entre workspaces.
- **[Painel de Git workflow](/agentmux/pt-BR/docs/git-workflow/)** — inspecione diffs e sincronize dentro de qualquer aba de worktree.
