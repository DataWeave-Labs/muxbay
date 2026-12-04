'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const LAUNCHD_LABEL = 'com.purplemux.server';
const SYSTEMD_SERVICE = 'muxbay.service';
const DEFAULT_PORT = '8022';
const DEFAULT_HOST = 'localhost,tailscale';

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const readSavedPort = (homeDir) => {
  try {
    const raw = fs.readFileSync(path.join(homeDir, '.purplemux', 'port'), 'utf8').trim();
    if (/^\d+$/.test(raw)) return raw;
  } catch {
    /* ignore */
  }
  return null;
};

const parseFlags = (args) => {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if ((token === '--port' || token === '-p') && args[i + 1]) {
      flags.port = args[++i];
    } else if ((token === '--host' || token === '-H') && args[i + 1]) {
      flags.host = args[++i];
    }
  }
  return flags;
};

const buildLaunchdPlist = (opts) => {
  const {
    label = LAUNCHD_LABEL,
    nodePath,
    serverScript,
    workingDir,
    port = DEFAULT_PORT,
    host = DEFAULT_HOST,
    homeDir = os.homedir(),
    shell = process.env.SHELL || '/bin/zsh',
    pathEnv = process.env.PATH || '/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
    logFile = path.join(homeDir, '.purplemux', 'logs', 'launchd.log'),
  } = opts;

  const safeLabel = assertNoControlChars(label, 'label');
  const safeNodePath = assertNoControlChars(nodePath, 'nodePath');
  const safeServerScript = assertNoControlChars(serverScript, 'serverScript');
  const safeWorkingDir = assertNoControlChars(workingDir, 'workingDir');
  const safePort = validatePort(port);
  const safeHost = assertNoControlChars(host, 'host');
  const safeHomeDir = assertNoControlChars(homeDir, 'homeDir');
  const safeShell = assertNoControlChars(shell, 'shell');
  const safePathEnv = assertNoControlChars(pathEnv, 'pathEnv');
  const safeLogFile = assertNoControlChars(logFile, 'logFile');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${escapeXml(safeLabel)}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${escapeXml(safeNodePath)}</string>
    <string>${escapeXml(safeServerScript)}</string>
  </array>
  <key>WorkingDirectory</key>
  <string>${escapeXml(safeWorkingDir)}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>NODE_ENV</key>
    <string>production</string>
    <key>PORT</key>
    <string>${escapeXml(safePort)}</string>
    <key>HOST</key>
    <string>${escapeXml(safeHost)}</string>
    <key>HOME</key>
    <string>${escapeXml(safeHomeDir)}</string>
    <key>SHELL</key>
    <string>${escapeXml(safeShell)}</string>
    <key>LANG</key>
    <string>en_US.UTF-8</string>
    <key>PATH</key>
    <string>${escapeXml(safePathEnv)}</string>
  </dict>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>ThrottleInterval</key>
  <integer>5</integer>
  <key>StandardOutPath</key>
  <string>${escapeXml(safeLogFile)}</string>
  <key>StandardErrorPath</key>
  <string>${escapeXml(safeLogFile)}</string>
</dict>
</plist>
`;
};

const assertNoControlChars = (value, label) => {
  const str = String(value ?? '');
  if (/[\r\n\0]/.test(str)) {
    throw new Error(`Invalid ${label}: control characters are not allowed`);
  }
  return str;
};

const validatePort = (port) => {
  const str = assertNoControlChars(port, 'port').trim();
  if (!/^\d+$/.test(str)) {
    throw new Error(`Invalid port: ${port}`);
  }
  const num = Number(str);
  if (!Number.isInteger(num) || num < 1 || num > 65535) {
    throw new Error(`Port out of range (1-65535): ${port}`);
  }
  return str;
};

const formatSystemdValue = (value, label, { alwaysQuote = false, escapeDollar = false } = {}) => {
  let clean = assertNoControlChars(value, label).replace(/%/g, '%%');
  if (escapeDollar) {
    clean = clean.replace(/\$/g, () => '$$');
  }
  if (alwaysQuote || /[\s"'\\]/.test(clean)) {
    return `"${clean.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  return clean;
};

const buildSystemdUnit = (opts) => {
  const {
    description = 'Muxbay background server',
    nodePath,
    serverScript,
    workingDir,
    port = DEFAULT_PORT,
    host = DEFAULT_HOST,
    homeDir = os.homedir(),
    pathEnv = process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
  } = opts;

  const safePort = validatePort(port);
  const safeDescription = assertNoControlChars(description, 'description');
  const safeWorkingDir = formatSystemdValue(workingDir, 'workingDir');
  const safeNodePath = formatSystemdValue(nodePath, 'nodePath', { escapeDollar: true });
  const safeServerScript = formatSystemdValue(serverScript, 'serverScript', { escapeDollar: true });
  const safeHost = formatSystemdValue(host, 'host');
  const safeHome = formatSystemdValue(homeDir, 'homeDir');
  const safePath = formatSystemdValue(pathEnv, 'pathEnv');

  return `[Unit]
Description=${safeDescription}
After=network.target

[Service]
Type=simple
WorkingDirectory=${safeWorkingDir}
ExecStart=${safeNodePath} ${safeServerScript}
Restart=always
RestartSec=5
Environment=NODE_ENV=production
Environment=PORT=${safePort}
Environment=HOST=${safeHost}
Environment=HOME=${safeHome}
Environment=PATH=${safePath}

[Install]
WantedBy=default.target
`;
};

const resolveServicePaths = (platform = process.platform, homeDir = os.homedir()) => {
  if (platform === 'darwin') {
    return {
      platform,
      manager: 'launchd',
      unitPath: path.join(homeDir, 'Library', 'LaunchAgents', `${LAUNCHD_LABEL}.plist`),
      logFile: path.join(homeDir, '.purplemux', 'logs', 'launchd.log'),
    };
  }
  if (platform === 'linux') {
    return {
      platform,
      manager: 'systemd',
      unitPath: path.join(homeDir, '.config', 'systemd', 'user', SYSTEMD_SERVICE),
      logFile: null,
    };
  }
  throw new Error(`Unsupported platform for service manager: ${platform}`);
};

const LAUNCHCTL_CMD = fs.existsSync('/bin/launchctl') ? '/bin/launchctl' : 'launchctl';
const SYSTEMCTL_CMD = fs.existsSync('/usr/bin/systemctl')
  ? '/usr/bin/systemctl'
  : (fs.existsSync('/bin/systemctl') ? '/bin/systemctl' : 'systemctl');

const runCmd = (cmd, args, { ignoreError = false, stdio = 'inherit' } = {}) => {
  try {
    execFileSync(cmd, args, { stdio });
    return true;
  } catch (err) {
    if (ignoreError) return false;
    throw err;
  }
};

const printServiceHelp = () => {
  process.stdout.write(`muxbay service — manage the background server service

Usage:
  muxbay service install [--port 8022] [--host localhost,tailscale]
  muxbay service uninstall
  muxbay service restart
  muxbay service status
  muxbay service help

Supported service managers:
  macOS   launchd (${LAUNCHD_LABEL})
  Linux   systemd --user (${SYSTEMD_SERVICE})
`);
};

const runServiceCli = (args, overrides = {}) => {
  const sub = args[0];
  if (!sub || sub === 'help' || sub === '-h' || sub === '--help') {
    printServiceHelp();
    return 0;
  }

  const platform = overrides.platform || process.platform;
  const homeDir = overrides.homeDir || os.homedir();
  const workingDir = overrides.workingDir || path.resolve(__dirname, '..');
  const serverScript = overrides.serverScript || path.join(workingDir, 'dist', 'server.js');
  const nodePath = overrides.nodePath || process.execPath;
  const info = resolveServicePaths(platform, homeDir);
  const flags = parseFlags(args.slice(1));
  const port = flags.port || process.env.PORT || process.env.PMUX_PORT || readSavedPort(homeDir) || DEFAULT_PORT;
  const host = flags.host || process.env.HOST || DEFAULT_HOST;
  const uid = typeof process.getuid === 'function' ? process.getuid() : 0;

  if (sub === 'install') {
    if (!fs.existsSync(serverScript)) {
      throw new Error(`Built server not found at ${serverScript}. Run build first.`);
    }
    fs.mkdirSync(path.dirname(info.unitPath), { recursive: true });
    if (info.logFile) {
      fs.mkdirSync(path.dirname(info.logFile), { recursive: true, mode: 0o700 });
    }

    if (info.manager === 'launchd') {
      const plist = buildLaunchdPlist({
        nodePath,
        serverScript,
        workingDir,
        port,
        host,
        homeDir,
        logFile: info.logFile,
      });
      fs.writeFileSync(info.unitPath, plist, { encoding: 'utf8', mode: 0o644 });
      runCmd(LAUNCHCTL_CMD, ['bootout', `gui/${uid}`, info.unitPath], { ignoreError: true, stdio: 'ignore' });
      runCmd(LAUNCHCTL_CMD, ['bootstrap', `gui/${uid}`, info.unitPath]);
      runCmd(LAUNCHCTL_CMD, ['kickstart', '-k', `gui/${uid}/${LAUNCHD_LABEL}`], { ignoreError: true });
      process.stdout.write(`Installed and started LaunchAgent: ${info.unitPath}\n`);
      return 0;
    }

    const unit = buildSystemdUnit({ nodePath, serverScript, workingDir, port, host, homeDir });
    fs.writeFileSync(info.unitPath, unit, { encoding: 'utf8', mode: 0o644 });
    runCmd(SYSTEMCTL_CMD, ['--user', 'daemon-reload']);
    runCmd(SYSTEMCTL_CMD, ['--user', 'enable', '--now', SYSTEMD_SERVICE]);
    process.stdout.write(`Installed and started systemd user unit: ${info.unitPath}\n`);
    return 0;
  }

  if (sub === 'uninstall') {
    if (info.manager === 'launchd') {
      runCmd(LAUNCHCTL_CMD, ['bootout', `gui/${uid}`, info.unitPath], { ignoreError: true, stdio: 'ignore' });
      if (fs.existsSync(info.unitPath)) fs.unlinkSync(info.unitPath);
      process.stdout.write(`Uninstalled LaunchAgent: ${info.unitPath}\n`);
      return 0;
    }

    runCmd(SYSTEMCTL_CMD, ['--user', 'disable', '--now', SYSTEMD_SERVICE], { ignoreError: true, stdio: 'ignore' });
    if (fs.existsSync(info.unitPath)) fs.unlinkSync(info.unitPath);
    runCmd(SYSTEMCTL_CMD, ['--user', 'daemon-reload'], { ignoreError: true, stdio: 'ignore' });
    process.stdout.write(`Uninstalled systemd user unit: ${info.unitPath}\n`);
    return 0;
  }

  if (sub === 'restart') {
    if (info.manager === 'launchd') {
      const ok = runCmd(LAUNCHCTL_CMD, ['kickstart', '-k', `gui/${uid}/${LAUNCHD_LABEL}`], {
        ignoreError: true,
        stdio: 'ignore',
      });
      if (!ok) {
        if (!fs.existsSync(info.unitPath)) {
          throw new Error(`LaunchAgent not installed (${info.unitPath}). Run 'muxbay service install' first.`);
        }
        runCmd(LAUNCHCTL_CMD, ['bootout', `gui/${uid}`, info.unitPath], { ignoreError: true, stdio: 'ignore' });
        runCmd(LAUNCHCTL_CMD, ['bootstrap', `gui/${uid}`, info.unitPath]);
      }
      process.stdout.write(`Restarted ${LAUNCHD_LABEL}\n`);
      return 0;
    }

    runCmd(SYSTEMCTL_CMD, ['--user', 'restart', SYSTEMD_SERVICE]);
    process.stdout.write(`Restarted ${SYSTEMD_SERVICE}\n`);
    return 0;
  }

  if (sub === 'status') {
    if (info.manager === 'launchd') {
      const installed = fs.existsSync(info.unitPath);
      process.stdout.write(`Manager: launchd (${LAUNCHD_LABEL})\nUnit: ${info.unitPath} (${installed ? 'present' : 'not installed'})\n`);
      const active = runCmd(LAUNCHCTL_CMD, ['print', `gui/${uid}/${LAUNCHD_LABEL}`], { ignoreError: true });
      if (!active) process.stdout.write('State: not loaded\n');
      return active ? 0 : 1;
    }

    const active = runCmd(SYSTEMCTL_CMD, ['--user', 'status', SYSTEMD_SERVICE, '--no-pager'], { ignoreError: true });
    return active ? 0 : 1;
  }

  process.stderr.write(`unknown service subcommand: ${sub}\nRun 'muxbay service help' for usage.\n`);
  return 1;
};

if (require.main === module) {
  try {
    const code = runServiceCli(process.argv.slice(2));
    process.exit(code);
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
  }
}

module.exports = {
  LAUNCHD_LABEL,
  SYSTEMD_SERVICE,
  buildLaunchdPlist,
  buildSystemdUnit,
  resolveServicePaths,
  runServiceCli,
};
