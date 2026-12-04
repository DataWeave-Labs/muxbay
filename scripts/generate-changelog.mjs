#!/usr/bin/env node
import { execFileSync } from 'node:child_process';

const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  console.error('ANTHROPIC_API_KEY is not set');
  process.exit(1);
}

const VALID_TAG_RE = /^v[0-9A-Za-z][0-9A-Za-z._-]{0,63}$/;

const currentRef = (
  process.env.GITHUB_REF_NAME ||
  execFileSync('git', ['describe', '--tags', '--abbrev=0'], { encoding: 'utf-8' }).trim()
).trim();

if (!VALID_TAG_RE.test(currentRef) || currentRef.includes('..')) {
  console.error(`Invalid release ref: ${currentRef}`);
  process.exit(1);
}

const getRange = () => {
  try {
    const prev = execFileSync('git', ['describe', '--tags', '--abbrev=0', `${currentRef}^`], {
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'ignore'],
    }).trim();
    if (!VALID_TAG_RE.test(prev) || prev.includes('..')) {
      return currentRef;
    }
    return `${prev}..${currentRef}`;
  } catch {
    return currentRef;
  }
};

const range = getRange();
const log = execFileSync(
  'git',
  ['log', '--no-merges', '--pretty=format:%H%x1f%s%x1f%b%x1e', range],
  { encoding: 'utf-8' },
).trim();

if (!log) {
  console.error(`No commits found in range ${range}`);
  process.exit(1);
}

const commits = log
  .split('\x1e')
  .map((chunk) => chunk.trim())
  .filter(Boolean)
  .map((chunk) => {
    const [hash, subject, body] = chunk.split('\x1f');
    return { hash: hash.slice(0, 7), subject, body: (body ?? '').trim() };
  });

const commitBlock = commits
  .map((c) => {
    const bodyLine = c.body ? `\n    ${c.body.replace(/\n+/g, ' ').slice(0, 300)}` : '';
    return `- ${c.subject} (${c.hash})${bodyLine}`;
  })
  .join('\n');

const prompt = `You are preparing GitHub release notes from a list of commit messages.

Output format — use GitHub-flavored markdown with these two sections:

## Changes
- <scope>: <one-line description ending with a period>. (<hash>)

## Fixes
- <scope>: <one-line description ending with a period>. (<hash>)

Rules:
- Scope is a short topical prefix (e.g. "Release workflow:", "Timeline UI:", "Auth:").
- Skip version bumps, merge commits, routine dependency bumps, and CI-only noise unless the change is user-visible.
- Merge semantically related commits into one bullet; list all their hashes like "(abc1234, def5678)".
- Classify a commit as a fix if it repairs broken behavior, a security issue, or an outage. Otherwise it is a change.
- Omit a section entirely if it would be empty — do not write "No fixes".
- Output only the two sections. No preamble, no epilogue, no horizontal rules.

Commits for ${currentRef}:
${commitBlock}`;

const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
    'content-type': 'application/json',
  },
  body: JSON.stringify({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  }),
});

if (!response.ok) {
  const errBody = await response.text();
  console.error(`Anthropic API error ${response.status}: ${errBody}`);
  process.exit(1);
}

const data = await response.json();
const text = data?.content?.[0]?.text?.trim();
if (!text) {
  console.error('Empty response from Anthropic API');
  process.exit(1);
}

process.stdout.write(`${text}\n`);
