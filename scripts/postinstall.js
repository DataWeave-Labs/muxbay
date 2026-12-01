/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');

if (process.platform === 'win32') {
  process.exit(0);
}

const chmodHelper = (nodePtyDir) => {
  const prebuildsDir = path.join(nodePtyDir, 'prebuilds');
  if (!fs.existsSync(prebuildsDir)) return;
  try {
    for (const arch of fs.readdirSync(prebuildsDir, { withFileTypes: true })) {
      if (!arch.isDirectory()) continue;
      const helper = path.join(prebuildsDir, arch.name, 'spawn-helper');
      if (fs.existsSync(helper)) {
        try {
          fs.chmodSync(helper, 0o755);
        } catch {
          // ignore permission errors on read-only stores
        }
      }
    }
  } catch {
    // ignore missing or unreadable prebuilds directory
  }
};

// 1. Standard resolution (npm, yarn, or hoisted node-pty)
try {
  const pkgPath = require.resolve('node-pty/package.json');
  chmodHelper(path.dirname(pkgPath));
} catch {
  // ignore if not directly resolvable from here
}

// 2. pnpm virtual store (node_modules/.pnpm/node-pty@*/node_modules/node-pty)
const pnpmStore = path.join(__dirname, '..', 'node_modules', '.pnpm');
if (fs.existsSync(pnpmStore)) {
  try {
    for (const entry of fs.readdirSync(pnpmStore, { withFileTypes: true })) {
      if (!entry.isDirectory() || !entry.name.startsWith('node-pty@')) continue;
      chmodHelper(path.join(pnpmStore, entry.name, 'node_modules', 'node-pty'));
    }
  } catch {
    // ignore
  }
}
