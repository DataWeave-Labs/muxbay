import { WebSocket } from 'ws';
import { IncomingMessage } from 'http';
import * as pty from 'node-pty';
import os from 'os';
import { needsSetup } from '@/lib/config-store';
import { isInitMode } from '@/lib/auth-credentials';
import { verifyRequestSession } from '@/lib/auth';
import { buildShellEnv } from '@/lib/shell-env';
import { PRISTINE_ENV } from '@/lib/pristine-env';
import { isAllowed, parseAccessSpec } from '@/lib/network-access';
import { MSG_STDIN, MSG_RESIZE, encodeStdout, textDecoder } from '@/lib/terminal-protocol';
import { createLogger } from '@/lib/logger';

const log = createLogger('install');
const LOCALHOST_SPEC = parseAccessSpec('localhost');

const clampInt = (raw: string | null, fallback: number, min: number, max: number): number => {
  const n = parseInt(raw || '', 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

const RUNTIME_INSTALL_COMMANDS = new Set([
  'tmux-install', 'tmux-upgrade', 'git', 'claude', 'claude-path', 'claude-login',
]);

const MAC_INSTALL_COMMANDS: Record<string, string> = Object.freeze({
  clt: 'xcode-select --install 2>&1; sleep 1; open -b com.apple.dt.CommandLineTools.installondemand 2>/dev/null; echo ""; echo "Waiting for installation..."; while ! xcode-select -p &>/dev/null; do sleep 3; done; echo ""; echo "Command Line Tools installed."',
  brew: '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"',
  'tmux-install': 'brew install tmux',
  'tmux-upgrade': 'brew upgrade tmux',
  git: 'brew install git',
  claude: 'curl -fsSL https://claude.ai/install.sh | bash',
  'claude-path': 'SHELL_NAME=$(basename "$SHELL"); if [ "$SHELL_NAME" = "bash" ]; then if [ -f "$HOME/.bash_profile" ]; then RC="$HOME/.bash_profile"; else RC="$HOME/.profile"; fi; elif [ "$SHELL_NAME" = "zsh" ]; then RC="$HOME/.zshrc"; else RC="$HOME/.profile"; fi; if grep -q "\\.local/bin" "$RC" 2>/dev/null; then echo "~/.local/bin is already in PATH ($RC)"; else echo \'export PATH="$HOME/.local/bin:$PATH"\' >> "$RC" && echo "Added ~/.local/bin to PATH in $RC"; fi; export PATH="$HOME/.local/bin:$PATH"; echo ""; claude --version',
  'claude-login': 'claude',
});

const LINUX_INSTALL_COMMANDS: Record<string, string> = Object.freeze({
  'tmux-install': 'echo "Install tmux using your package manager:"; echo "  Ubuntu/Debian: sudo apt install tmux"; echo "  Fedora: sudo dnf install tmux"; echo "  Arch: sudo pacman -S tmux"; echo ""; echo "After installing, refresh this page."',
  'tmux-upgrade': 'echo "Upgrade tmux using your package manager:"; echo "  Ubuntu/Debian: sudo apt install --only-upgrade tmux"; echo "  Fedora: sudo dnf upgrade tmux"; echo "  Arch: sudo pacman -Syu tmux"; echo ""; echo "After upgrading, refresh this page."',
  git: 'echo "Install git using your package manager:"; echo "  Ubuntu/Debian: sudo apt install git"; echo "  Fedora: sudo dnf install git"; echo "  Arch: sudo pacman -S git"; echo ""; echo "After installing, refresh this page."',
  claude: 'curl -fsSL https://claude.ai/install.sh | bash',
  'claude-path': 'SHELL_NAME=$(basename "$SHELL"); if [ "$SHELL_NAME" = "bash" ]; then if [ -f "$HOME/.bash_profile" ]; then RC="$HOME/.bash_profile"; else RC="$HOME/.profile"; fi; elif [ "$SHELL_NAME" = "zsh" ]; then RC="$HOME/.zshrc"; else RC="$HOME/.profile"; fi; if grep -q "\\.local/bin" "$RC" 2>/dev/null; then echo "~/.local/bin is already in PATH ($RC)"; else echo \'export PATH="$HOME/.local/bin:$PATH"\' >> "$RC" && echo "Added ~/.local/bin to PATH in $RC"; fi; export PATH="$HOME/.local/bin:$PATH"; echo ""; claude --version',
  'claude-login': 'claude',
});

const INSTALL_COMMANDS: Record<string, string> =
  process.platform === 'linux' ? LINUX_INSTALL_COMMANDS : MAC_INSTALL_COMMANDS;

let activeConn: { ws: WebSocket; pty: pty.IPty; sendCommandTimer?: ReturnType<typeof setTimeout> } | null = null;

const cleanup = () => {
  if (!activeConn) return;
  const conn = activeConn;
  activeConn = null;

  if (conn.sendCommandTimer) {
    clearTimeout(conn.sendCommandTimer);
    conn.sendCommandTimer = undefined;
  }

  try {
    if (conn.ws.readyState === WebSocket.OPEN || conn.ws.readyState === WebSocket.CONNECTING) {
      conn.ws.close(1000, 'Replaced');
    }
  } catch {
    // ignore close error
  }

  try {
    if ('destroy' in conn.pty) {
      (conn.pty as pty.IPty & { destroy: () => void }).destroy();
    } else {
      conn.pty.kill();
    }
  } catch {
    // already exited
  }
};

const disposeAll = (disposables: pty.IDisposable[]) => {
  for (const d of disposables) d.dispose();
  disposables.length = 0;
};

export const handleInstallConnection = async (ws: WebSocket, request: IncomingMessage) => {
  const url = new URL(request.url || '', 'http://localhost');
  const command = url.searchParams.get('command');

  if (!command || !(command in INSTALL_COMMANDS)) {
    ws.close(1008, 'Invalid command');
    return;
  }

  const isOnboarding = await needsSetup();
  if (isOnboarding) {
    if (isInitMode()) {
      if (!(await verifyRequestSession(request.headers.cookie))) {
        ws.close(1008, 'Unauthorized');
        return;
      }
    } else {
      if (!isAllowed(LOCALHOST_SPEC, request.socket.remoteAddress)) {
        ws.close(1008, 'Onboarding install requires localhost or INIT_PASSWORD');
        return;
      }
      if (!request.headers.origin) {
        ws.close(1008, 'Origin required');
        return;
      }
    }
  } else {
    if (!RUNTIME_INSTALL_COMMANDS.has(command)) {
      ws.close(1008, 'Command only available during onboarding');
      return;
    }
    if (!(await verifyRequestSession(request.headers.cookie))) {
      ws.close(1008, 'Unauthorized');
      return;
    }
  }

  if (activeConn) {
    cleanup();
  }

  const shell = os.userInfo().shell || PRISTINE_ENV.SHELL || (process.platform === 'darwin' ? '/bin/zsh' : '/bin/bash');
  const cols = clampInt(url.searchParams.get('cols'), 80, 20, 500);
  const rows = clampInt(url.searchParams.get('rows'), 24, 5, 200);

  let ptyProcess: pty.IPty;
  try {
    ptyProcess = pty.spawn(shell, ['-il'], {
      name: 'xterm-256color',
      cols,
      rows,
      cwd: PRISTINE_ENV.HOME || '/',
      env: {
        ...buildShellEnv(),
        SHELL: shell,
      },
    });
  } catch (err) {
    log.error(`pty spawn failed: ${err instanceof Error ? err.message : err}`);
    ws.close(1011, 'PTY spawn failed');
    return;
  }

  activeConn = { ws, pty: ptyProcess };
  log.info(`install session started: ${command} (pid: ${ptyProcess.pid})`);

  const disposables: pty.IDisposable[] = [];

  disposables.push(
    ptyProcess.onData((data: string) => {
      if (ws.readyState !== WebSocket.OPEN) return;
      try {
        ws.send(encodeStdout(data));
      } catch {
        // ignore send errors on closing socket
      }
    }),
  );

  disposables.push(
    ptyProcess.onExit(() => {
      log.info(`install pty exited: ${command}`);
      disposeAll(disposables);
      if (ws.readyState === WebSocket.OPEN) {
        ws.close(1000, 'Process exited');
      }
      if (activeConn?.pty === ptyProcess) {
        if (activeConn.sendCommandTimer) {
          clearTimeout(activeConn.sendCommandTimer);
        }
        activeConn = null;
      }
    }),
  );

  ws.on('message', (raw: Buffer | ArrayBuffer) => {
    const data = new Uint8Array(
      raw instanceof ArrayBuffer ? raw : raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength),
    );
    if (data.length === 0) return;

    const type = data[0];
    const payload = data.slice(1);

    try {
      switch (type) {
        case MSG_STDIN:
          ptyProcess.write(textDecoder.decode(payload));
          break;
        case MSG_RESIZE:
          if (payload.length >= 4) {
            const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
            const rawCols = view.getUint16(0);
            const rawRows = view.getUint16(2);
            if (rawCols > 0 && rawRows > 0) {
              const newCols = Math.min(500, Math.max(20, rawCols));
              const newRows = Math.min(200, Math.max(5, rawRows));
              ptyProcess.resize(newCols, newRows);
            }
          }
          break;
      }
    } catch {
      // ignore writes/resizes to exited pty
    }
  });

  ws.on('close', () => {
    disposeAll(disposables);
    if (activeConn?.ws === ws) cleanup();
  });

  ws.on('error', () => {
    disposeAll(disposables);
    if (activeConn?.ws === ws) cleanup();
  });

  const timer = setTimeout(() => {
    if (activeConn?.pty === ptyProcess) {
      activeConn.sendCommandTimer = undefined;
    }
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ptyProcess.write(INSTALL_COMMANDS[command] + '\n');
      } catch {
        // ignore write to exited pty
      }
    }
  }, 300);
  if (activeConn?.pty === ptyProcess) {
    activeConn.sendCommandTimer = timer;
  }
};

export const gracefulInstallShutdown = () => {
  if (activeConn && activeConn.ws.readyState === WebSocket.OPEN) {
    activeConn.ws.close(1001, 'Server shutting down');
  }
  cleanup();
};
