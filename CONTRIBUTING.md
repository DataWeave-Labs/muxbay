# Contributing to `agentmux`

Thank you for helping improve **`agentmux`**! Pull requests, bug reports, documentation improvements, and feature discussions are all welcome.

## Prerequisites

- **macOS 13+** or **Linux**
- **Node.js 20+** (22+ recommended)
- **[pnpm](https://pnpm.io/)** (`pnpm@11.5.2`)
- **[tmux](https://github.com/tmux/tmux)**

## Local Development

```bash
git clone https://github.com/byackee/agentmux.git
cd agentmux
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:8022](http://localhost:8022).

## Code Conventions

- **Package manager**: always use `pnpm` (never `npm` or `yarn`).
- **Filenames**: lowercase with dashes (`use-terminal.ts`, `launch-session-dialog.tsx`).
- **TypeScript**: Next.js Pages Router (`src/pages/`), `@/` path aliases, `I`-prefixed interfaces, `T`-prefixed union types, arrow functions preferred.
- **No external runtime leakage**: keep state under `~/.purplemux/` cleanly compatible (`0600` atomic writes).
- See [CLAUDE.md](CLAUDE.md) for the full coding style guide.

## Pre-PR Verification

Run the full check suite before opening a Pull Request:

```bash
pnpm tsc --noEmit
pnpm lint
pnpm test
```

If you modified landing pages or docs under `landing-src/`, also build the static site:

```bash
pnpm build:landing
```

## Pull Request & License Guidelines

- Keep PRs focused and well-scoped.
- Use clear commit messages (`feat:`, `fix:`, `docs:`, `chore:`).
- By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE). Clean-room implementations only — never copy non-MIT code into the repository.
