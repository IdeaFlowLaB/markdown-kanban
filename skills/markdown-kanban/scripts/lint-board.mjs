#!/usr/bin/env node
// markdown-kanban board linter. No dependencies.
//   node lint-board.mjs [kanban-dir]   print problems; exit 1 on errors
//   node lint-board.mjs --hook         Claude Code PostToolUse hook (JSON on stdin); exit 2 on errors
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const RULES_VERSION = 1;
const FILES = ['backlog.md', 'doing.md', 'done.md'];
const MARKER = /<!--\s*markdown-kanban rules:\s*(\d+)(?:\s+[\w-]+)?\s*-->/;
const ID = '[A-Za-z][A-Za-z0-9]*-\\d+[a-z]?';
const POINTER = /(moved|→)\s*(to\s*)?done\.md|(已|已經)?(移|搬)(至|到|去)\s*done\.md/i;
const DEPENDS = /\*\*(Depends on|依賴)\*\*\s*[:：](.*)$/;

// Blank out fenced code, inline code and header lines (`>` quotes, HTML comments),
// keeping line numbers, so rule text and examples are never linted.
function bodyLines(text) {
  let fenced = false;
  return text.split(/\r?\n/).map(line => {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; return ''; }
    if (fenced || /^\s*>/.test(line) || /^\s*<!--.*-->\s*$/.test(line)) return '';
    return line.replace(/`[^`]*`/g, '');
  });
}

function entryIds(file, lines) {
  const re = file === 'done.md'
    ? new RegExp(`^##\\s+\\d{4}-\\d{2}-\\d{2}\\s+[—-]\\s+\\[(${ID})\\]`)
    : new RegExp(`^###\\s+\\[(${ID})\\]`);
  return lines.map(l => l.match(re)).filter(Boolean).map(m => m[1]);
}

export function lintBoard(dir) {
  const errors = [];
  const warnings = [];
  const texts = {};
  for (const f of FILES) {
    const p = join(dir, f);
    if (existsSync(p)) texts[f] = readFileSync(p, 'utf8');
    else errors.push(`${f}: missing`);
  }

  const versions = new Set();
  for (const [f, raw] of Object.entries(texts)) {
    const m = raw.match(MARKER);
    if (!m) { warnings.push(`${f}: no rules marker (old board; see references/upgrades.md)`); continue; }
    const v = Number(m[1]);
    versions.add(v);
    if (v > RULES_VERSION) warnings.push(`${f}: rules v${v} is newer than this skill (v${RULES_VERSION}); update the plugin`);
  }
  if (versions.size > 1) errors.push(`rules versions differ between files: ${[...versions].join(', ')}`);

  const where = new Map();
  const deps = [];
  for (const [f, raw] of Object.entries(texts)) {
    const lines = bodyLines(raw);
    lines.forEach((line, i) => {
      if (line.includes('~~')) errors.push(`${f}:${i + 1}: strikethrough; cut the ticket instead`);
      if (f !== 'done.md' && POINTER.test(line)) errors.push(`${f}:${i + 1}: "moved to done.md" pointer line; delete it`);
    });
    let current = null;
    for (const line of lines) {
      const h = line.match(new RegExp(`^#{2,3}\\s+(?:\\d{4}-\\d{2}-\\d{2}\\s+[—-]\\s+)?\\[(${ID})\\]`));
      if (h) current = h[1];
      const d = line.match(DEPENDS);
      if (d && current && f !== 'done.md') {
        for (const ref of d[2].matchAll(new RegExp(`\\[(${ID})\\]`, 'g'))) deps.push([current, ref[1]]);
      }
    }
    for (const id of entryIds(f, lines)) {
      if (!where.has(id)) where.set(id, f);
      else if (where.get(id) === f) errors.push(`[${id}] appears twice in ${f}`);
      else errors.push(`[${id}] has an entry in both ${where.get(id)} and ${f}; a ticket lives in exactly one file`);
    }
  }
  for (const [from, to] of deps) {
    if (!where.has(to)) warnings.push(`[${from}] depends on [${to}], which is on no board file`);
  }
  return { errors, warnings };
}

async function readStdin() {
  let s = '';
  for await (const chunk of process.stdin) s += chunk;
  return s;
}

async function main() {
  if (process.argv.includes('--hook')) {
    let input = {};
    try { input = JSON.parse(await readStdin()); } catch { process.exit(0); }
    const fp = String(input?.tool_input?.file_path || '');
    if (!/[\\/]kanban[\\/](backlog|doing|done)\.md$/.test(fp)) process.exit(0);
    const dir = dirname(fp.replace(/\\/g, '/'));
    if (!FILES.every(f => existsSync(join(dir, f)))) process.exit(0); // setup still in progress
    const { errors } = lintBoard(dir);
    if (errors.length) {
      console.error(`markdown-kanban lint found problems in ${dir}:\n${errors.map(e => `- ${e}`).join('\n')}\n(If you are in the middle of moving a ticket, finish the move first.)`);
      process.exit(2);
    }
    process.exit(0);
  }
  const dir = resolve(process.argv[2] || 'kanban');
  const { errors, warnings } = lintBoard(dir);
  for (const w of warnings) console.log(`warning: ${w}`);
  for (const e of errors) console.log(`error: ${e}`);
  if (!errors.length) console.log(`ok: ${dir}`);
  process.exit(errors.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
