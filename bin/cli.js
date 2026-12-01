#!/usr/bin/env node
// purplemux CLI — workspace-scoped HTTP API wrapper
// Falls back to ~/.purplemux/{port,cli-token} when env vars absent.

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const readFileOrNull = (file) => {
  try {
    return fs.readFileSync(file, 'utf-8').trim() || null;
  } catch {
    return null;
  }
};

const PORT = process.env.PMUX_PORT || readFileOrNull(path.join(os.homedir(), '.purplemux', 'port'));
const TOKEN = process.env.PMUX_TOKEN || readFileOrNull(path.join(os.homedir(), '.purplemux', 'cli-token'));
const BASE = `http://127.0.0.1:${PORT}`;
const REQUEST_TIMEOUT_MS = 30_000;

const die = (msg) => {
  process.stderr.write(`error: ${msg}\n`);
  process.exit(1);
};

const requireEnv = () => {
  if (!PORT) die('PMUX_PORT not set and ~/.purplemux/port missing (is the server running?)');
  const portNum = Number(PORT);
  if (!/^\d+$/.test(String(PORT)) || !Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
    die(`Invalid port: ${PORT}`);
  }
  if (!TOKEN) die('PMUX_TOKEN not set and ~/.purplemux/cli-token missing (is the server running?)');
};

const out = (body) => {
  process.stdout.write(JSON.stringify(body, null, 2) + '\n');
};

const api = async (method, reqPath, data) => {
  const url = `${BASE}${reqPath}`;
  const opts = {
    method,
    headers: { 'X-Pmux-Token': TOKEN, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  };
  if (data !== undefined) opts.body = JSON.stringify(data);
  const resp = await fetch(url, opts);
  const body = resp.headers.get('content-type')?.includes('json')
    ? await resp.json()
    : null;
  if (!resp.ok) {
    const msg = body?.error || `HTTP ${resp.status}`;
    die(msg);
  }
  return { resp, body };
};

const apiRaw = async (method, reqPath) => {
  const url = `${BASE}${reqPath}`;
  const resp = await fetch(url, {
    method,
    headers: { 'X-Pmux-Token': TOKEN },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!resp.ok) {
    const ct = resp.headers.get('content-type') || '';
    if (ct.includes('json')) {
      const body = await resp.json();
      die(body?.error || `HTTP ${resp.status}`);
    }
    die(`HTTP ${resp.status}`);
  }
  return resp;
};

const parseCliArgs = (args, valueFlags = [], boolFlags = []) => {
  const valueSet = new Set(valueFlags);
  const boolSet = new Set(boolFlags);
  const values = {};
  const booleans = new Set();
  const positionals = [];

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (token === '--') {
      positionals.push(...args.slice(i + 1));
      break;
    }
    if (boolSet.has(token)) {
      booleans.add(token);
      continue;
    }
    const eqIdx = token.indexOf('=');
    if (eqIdx !== -1) {
      const flag = token.slice(0, eqIdx);
      if (valueSet.has(flag)) {
        values[flag] = token.slice(eqIdx + 1);
        continue;
      }
    }
    if (valueSet.has(token)) {
      if (i + 1 >= args.length) die(`missing value for ${token}`);
      values[token] = args[++i];
      continue;
    }
    positionals.push(token);
  }

  return { values, booleans, positionals };
};

const cmdWorkspaces = async () => {
  requireEnv();
  const { body } = await api('GET', '/api/cli/workspaces');
  out(body);
};

const cmdTabList = async (args) => {
  requireEnv();
  const { values } = parseCliArgs(args, ['--workspace', '-w']);
  const wsId = values['--workspace'] ?? values['-w'];
  const qs = wsId ? `?workspaceId=${encodeURIComponent(wsId)}` : '';
  const { body } = await api('GET', `/api/cli/tabs${qs}`);
  out(body);
};

const cmdTabCreate = async (args) => {
  requireEnv();
  const { values } = parseCliArgs(args, ['--workspace', '-w', '--name', '-n', '--type', '-t']);
  const wsId = values['--workspace'] ?? values['-w'];
  const name = values['--name'] ?? values['-n'];
  const panelType = values['--type'] ?? values['-t'];
  if (!wsId) die('--workspace is required');
  const { body } = await api('POST', '/api/cli/tabs', {
    workspaceId: wsId,
    ...(name ? { name } : {}),
    ...(panelType ? { panelType } : {}),
  });
  out(body);
};

const cmdTabSend = async (args) => {
  requireEnv();
  const { values, positionals } = parseCliArgs(args, ['--workspace', '-w']);
  const wsId = values['--workspace'] ?? values['-w'];
  if (!wsId) die('--workspace is required');
  const tabId = positionals[0];
  const content = positionals.slice(1).join(' ');
  if (!tabId) die('tab ID is required');
  if (!content) die('content is required');
  const { body } = await api(
    'POST',
    `/api/cli/tabs/${encodeURIComponent(tabId)}/send?workspaceId=${encodeURIComponent(wsId)}`,
    { content },
  );
  out(body);
};

const cmdTabStatus = async (args) => {
  requireEnv();
  const { values, positionals } = parseCliArgs(args, ['--workspace', '-w']);
  const wsId = values['--workspace'] ?? values['-w'];
  if (!wsId) die('--workspace is required');
  const tabId = positionals[0];
  if (!tabId) die('tab ID is required');
  const { body } = await api(
    'GET',
    `/api/cli/tabs/${encodeURIComponent(tabId)}/status?workspaceId=${encodeURIComponent(wsId)}`,
  );
  out(body);
};

const cmdTabResult = async (args) => {
  requireEnv();
  const { values, positionals } = parseCliArgs(args, ['--workspace', '-w']);
  const wsId = values['--workspace'] ?? values['-w'];
  if (!wsId) die('--workspace is required');
  const tabId = positionals[0];
  if (!tabId) die('tab ID is required');
  const { body } = await api(
    'GET',
    `/api/cli/tabs/${encodeURIComponent(tabId)}/result?workspaceId=${encodeURIComponent(wsId)}`,
  );
  out(body);
};

const cmdTabClose = async (args) => {
  requireEnv();
  const { values, positionals } = parseCliArgs(args, ['--workspace', '-w']);
  const wsId = values['--workspace'] ?? values['-w'];
  if (!wsId) die('--workspace is required');
  const tabId = positionals[0];
  if (!tabId) die('tab ID is required');
  const { resp } = await api(
    'DELETE',
    `/api/cli/tabs/${encodeURIComponent(tabId)}?workspaceId=${encodeURIComponent(wsId)}`,
  );
  if (resp.ok) process.stdout.write('ok\n');
};

const cmdTabBrowser = async (args) => {
  requireEnv();
  const sub = args[0];
  if (!sub) die('browser subcommand required (url | screenshot | console | network | eval)');
  const { values, booleans, positionals } = parseCliArgs(
    args.slice(1),
    ['--workspace', '-w', '-o', '--output', '--since', '--level', '--method', '--url', '--status', '--request'],
    ['--full'],
  );
  const wsId = values['--workspace'] ?? values['-w'];
  if (!wsId) die('--workspace is required');
  const tabId = positionals[0];
  if (!tabId) die('tab ID is required');
  const encodedTabId = encodeURIComponent(tabId);
  const qs = `workspaceId=${encodeURIComponent(wsId)}`;

  switch (sub) {
    case 'url': {
      const { body } = await api('GET', `/api/cli/tabs/${encodedTabId}/browser/url?${qs}`);
      out(body);
      return;
    }
    case 'screenshot': {
      const outPath = values['-o'] ?? values['--output'];
      const full = booleans.has('--full') ? '1' : '0';
      const reqPath = `/api/cli/tabs/${encodedTabId}/browser/screenshot?${qs}&full=${full}`;
      if (outPath) {
        const resp = await apiRaw('GET', reqPath);
        const buf = Buffer.from(await resp.arrayBuffer());
        fs.writeFileSync(outPath, buf);
        out({ saved: outPath, bytes: buf.byteLength });
      } else {
        const { body } = await api('GET', `${reqPath}&format=base64`);
        out(body);
      }
      return;
    }
    case 'console': {
      const since = values['--since'];
      const level = values['--level'];
      const params = [qs];
      if (since) params.push(`since=${encodeURIComponent(since)}`);
      if (level) params.push(`level=${encodeURIComponent(level)}`);
      const { body } = await api('GET', `/api/cli/tabs/${encodedTabId}/browser/console?${params.join('&')}`);
      out(body);
      return;
    }
    case 'network': {
      const since = values['--since'];
      const method = values['--method'];
      const urlFilter = values['--url'];
      const status = values['--status'];
      const requestId = values['--request'];
      const params = [qs];
      if (requestId) params.push(`requestId=${encodeURIComponent(requestId)}`);
      if (since) params.push(`since=${encodeURIComponent(since)}`);
      if (method) params.push(`method=${encodeURIComponent(method)}`);
      if (urlFilter) params.push(`url=${encodeURIComponent(urlFilter)}`);
      if (status) params.push(`status=${encodeURIComponent(status)}`);
      const { body } = await api('GET', `/api/cli/tabs/${encodedTabId}/browser/network?${params.join('&')}`);
      out(body);
      return;
    }
    case 'eval': {
      const expression = positionals.slice(1).join(' ');
      if (!expression) die('expression is required');
      const { body } = await api('POST', `/api/cli/tabs/${encodedTabId}/browser/eval?${qs}`, { expression });
      out(body);
      return;
    }
    default:
      die(`unknown browser subcommand: ${sub}. Use url | screenshot | console | network | eval`);
  }
};

const cmdApiGuide = async () => {
  requireEnv();
  const resp = await fetch(`${BASE}/api/cli/api-guide`, {
    headers: { 'X-Pmux-Token': TOKEN },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!resp.ok) die(`HTTP ${resp.status}`);
  process.stdout.write((await resp.text()) + '\n');
};

const usage = () => {
  process.stdout.write(`muxbay CLI

Usage: muxbay <command> [args...]

Commands:
  workspaces                               List workspaces
  tab list [-w WS]                         List tabs (optionally scoped to workspace)
  tab create -w WS [-n NAME] [-t TYPE]     Create a tab in workspace (type: terminal | claude-code | codex-cli | pi-cli | agy-cli | omp-cli | agent-sessions | web-browser | diff)
  tab send -w WS TAB_ID CONTENT...         Send input to a tab
  tab status -w WS TAB_ID                  Tab status
  tab result -w WS TAB_ID                  Capture tab pane content
  tab close -w WS TAB_ID                   Close a tab
  tab browser url -w WS TAB_ID             Current URL + title of a web-browser tab
  tab browser screenshot -w WS TAB_ID      Capture tab screenshot (PNG). Use -o FILE to save, --full for full page
                          [-o FILE] [--full]
  tab browser console -w WS TAB_ID         Read recent console entries (ring buffer, 500 entries)
                          [--since MS] [--level LEVEL]
  tab browser network -w WS TAB_ID         Read recent network entries, or with --request ID to fetch body
                          [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]
  tab browser eval -w WS TAB_ID EXPR       Evaluate JS expression inside the tab; returns serialized value
  api-guide                                Print full HTTP API reference
  service <install|uninstall|restart|status>
                                           Manage background launchd/systemd service
  help                                     Show this usage

Environment:
  PMUX_PORT       Server port (optional, defaults to ~/.purplemux/port)
  PMUX_TOKEN      CLI token (optional, defaults to ~/.purplemux/cli-token)
`);
};

const main = async () => {
  const args = process.argv.slice(2);
  const cmd = args[0];
  const sub = args[1];
  const rest = args.slice(2);

  switch (cmd) {
    case 'workspaces':
      return cmdWorkspaces();
    case 'tab':
      switch (sub) {
        case 'list': return cmdTabList(rest);
        case 'create': return cmdTabCreate(rest);
        case 'send': return cmdTabSend(rest);
        case 'status': return cmdTabStatus(rest);
        case 'result': return cmdTabResult(rest);
        case 'close': return cmdTabClose(rest);
        case 'browser': return cmdTabBrowser(rest);
        default: die(`unknown tab command: ${sub || '(none)'}. Run 'purplemux help' for usage.`);
      }
      break;
    case 'api-guide':
      return cmdApiGuide();
    case 'help':
    case '-h':
    case '--help':
      return usage();
    default:
      die(`unknown command: ${cmd}. Run 'purplemux help' for usage.`);
  }
};

if (!process.env.VITEST) {
  main().catch((err) => {
    die(err.message || String(err));
  });
}

module.exports = { parseCliArgs };
