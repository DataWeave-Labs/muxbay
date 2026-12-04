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
  runServiceCli,
} = require('../../../bin/service.js') as typeof import('../../../bin/service.js');

const { parseCliArgs } = require('../../../bin/cli.js') as {
  parseCliArgs: (
    args: string[],
    valueFlags?: string[],
    boolFlags?: string[],
  ) => { values: Record<string, string>; booleans: Set<string>; positionals: string[] };
};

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

  it('rejects invalid ports and control characters, and escapes systemd % specifiers & spaces', () => {
    expect(() =>
      buildSystemdUnit({
        nodePath: '/usr/bin/node',
        serverScript: '/srv/muxbay/dist/server.js',
        workingDir: '/srv/muxbay',
        port: '0',
      }),
    ).toThrow(/Port out of range/);

    expect(() =>
      buildSystemdUnit({
        nodePath: '/usr/bin/node',
        serverScript: '/srv/muxbay/dist/server.js',
        workingDir: '/srv/muxbay',
        port: '99999',
      }),
    ).toThrow(/Port out of range/);

    expect(() =>
      buildSystemdUnit({
        nodePath: '/usr/bin/node',
        serverScript: '/srv/muxbay/dist/server.js',
        workingDir: '/srv/muxbay\nExecStart=/bin/evil',
        port: '8022',
      }),
    ).toThrow(/control characters/);

    const escaped = buildSystemdUnit({
      nodePath: '/opt/my node/bin/node',
      serverScript: '/srv/100%safe/$USER/server.js',
      workingDir: '/srv/muxbay',
      port: '8022',
    });
    expect(escaped).toContain('ExecStart="/opt/my node/bin/node" /srv/100%%safe/$$USER/server.js');

    expect(() =>
      buildLaunchdPlist({
        nodePath: '/usr/local/bin/node',
        serverScript: '/opt/muxbay/dist/server.js',
        workingDir: '/opt/muxbay',
        port: '99999',
      }),
    ).toThrow(/Port out of range/);

    expect(() =>
      buildLaunchdPlist({
        nodePath: '/usr/local/bin/node',
        serverScript: '/opt/muxbay/dist/server.js',
        workingDir: '/opt/muxbay\n</string>',
        port: '8022',
      }),
    ).toThrow(/control characters/);

    expect(runServiceCli(['help'])).toBe(0);
    expect(() =>
      runServiceCli(['install', '--port', 'abc'], {
        platform: 'linux',
        serverScript: '/nonexistent/server.js',
      }),
    ).toThrow();
  });

  it('parses CLI bool flags, value flags, = assignment, and -- end-of-options cleanly', () => {
    const parsed = parseCliArgs(
      ['tab', '--json', '--name=my tab', '--port', '9000', '--', '--literal'],
      ['--name', '--port'],
      ['--json'],
    );
    expect(parsed.booleans.has('--json')).toBe(true);
    expect(parsed.values['--name']).toBe('my tab');
    expect(parsed.values['--port']).toBe('9000');
    expect(parsed.positionals).toEqual(['tab', '--literal']);
  });
});
