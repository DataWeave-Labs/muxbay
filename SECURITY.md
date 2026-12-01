# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `0.4.x` (`main`) | ✅ |
| `< 0.4.0` | ❌ |

## Reporting a Vulnerability

If you discover a security vulnerability in **`muxbay`**, please **do not** open a public GitHub issue.

Instead, report it privately through GitHub Security Advisories:

- **GitHub Advisory**: <https://github.com/DataWeave-Labs/muxbay/security/advisories/new>

Include steps to reproduce, the affected version or commit, and potential impact. We will acknowledge receipt and coordinate a fix before public disclosure.

## Security Model & Best Practices

- **Authentication**: Browser passwords are hashed with `scrypt` and stored with `0600` permissions in `~/.purplemux/config.json`.
- **Internal hooks & CLI API**: Local requests validate the 32-byte hex `x-pmux-token` from `~/.purplemux/cli-token` using `timingSafeEqual`.
- **Network exposure**: Never expose port `8022` directly over plain HTTP to the public internet. Front remote access with **Tailscale Serve** (`tailscale serve --bg 8022`) or an HTTPS reverse proxy forwarding WebSocket `Upgrade` and `Connection` headers.
- **Worktrees**: Managed Git worktree deletions are path-guarded by `isManagedWorktreePath()` under `~/.purplemux/worktrees/`.
