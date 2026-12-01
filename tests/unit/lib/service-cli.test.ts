import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  LAUNCHD_LABEL,
  SYSTEMD_SERVICE,
  buildLaunchdPlist,
  buildSystemdUnit,
  resolveServicePaths,
} = require('../../../bin/service.js') as typeof import('../../../bin/service.js');

describe('muxbay service CLI helpers', () => {
  it('resolves launchd path on macOS and systemd path on Linux', () => {
    const mac = resolveServicePaths('darwin', '/Users/tester');
    expect(mac.manager).toBe('launchd');
    expect(mac.unitPath).toBe(path.join('/Users/tester', 'Library', 'LaunchAgents', `${LAUNCHD_LABEL}.plist`));

    const linux = resolveServicePaths('linux', '/home/tester');
    expect(linux.manager).toBe('systemd');
    expect(linux.unitPath).toBe(path.join('/home/tester', '.config', 'systemd', 'user', SYSTEMD_SERVICE));
  });

  it('builds a valid launchd plist with escaped values and PORT/HOST env', () => {
    const plist = buildLaunchdPlist({
      nodePath: '/usr/local/bin/node',
      serverScript: '/opt/muxbay/dist/server.js',
      workingDir: '/opt/muxbay',
      port: '9000',
      host: 'localhost,tailscale',
      homeDir: '/Users/tester',
      shell: '/bin/zsh',
      pathEnv: '/usr/local/bin:/usr/bin',
      logFile: '/Users/tester/.purplemux/logs/launchd.log',
    });

    expect(plist).toContain(`<string>${LAUNCHD_LABEL}</string>`);
    expect(plist).toContain('<string>/usr/local/bin/node</string>');
    expect(plist).toContain('<string>/opt/muxbay/dist/server.js</string>');
    expect(plist).toContain('<key>PORT</key>\n    <string>9000</string>');
    expect(plist).toContain('<key>RunAtLoad</key>\n  <true/>');
  });

  it('builds a valid systemd user service unit', () => {
    const unit = buildSystemdUnit({
      nodePath: '/usr/bin/node',
      serverScript: '/srv/muxbay/dist/server.js',
      workingDir: '/srv/muxbay',
      port: '8022',
      host: '0.0.0.0',
      homeDir: '/home/tester',
      pathEnv: '/usr/bin:/bin',
    });

    expect(unit).toContain('ExecStart=/usr/bin/node /srv/muxbay/dist/server.js');
    expect(unit).toContain('Environment=PORT=8022');
    expect(unit).toContain('WantedBy=default.target');
  });
});
