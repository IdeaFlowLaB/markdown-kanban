#!/usr/bin/env node
// markdown-kanban board linter. No dependencies.
//   node lint-board.mjs [kanban-dir]   print problems; exit 1 on errors
//   node lint-board.mjs --hook         Claude Code PostToolUse hook (JSON on stdin); exit 2 on errors
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RULES_VERSION = 1;
const FILES = ['backlog.md', 'doing.md', 'done.md'];
const MARKER = /<!--\s*markdown-kanban rules:\s*(\d+)(?:\s+[\w-]+)?\s*-->/;
const ID = '[A-Za-z][A-Za-z0-9]*-\\d+[a-z]?';
const POINTER = /(moved|→)\s*(to\s*)?done\.md|(已|已經)?(移|搬)(至|到|去)\s*done\.md/i;
const DEPENDS = /\*\*(Depends on|依賴)\*\*\s*[:：](.*)$/;

const START = /<!--\s*markdown-kanban rules:/;
const END = /<!--\s*\/markdown-kanban rules\s*-->/;

// Blank out fenced code, inline code and rule text, keeping line numbers, so rule text and
// examples are never linted. With a rules marker only the marked block (and the `>` Settings
// lines above it) is skipped; an old board without marker skips every `>` line.
function bodyLines(text) {
  const raw = text.split(/\r?\n/);
  const start = raw.findIndex(l => START.test(l));
  let end = -1;
  if (start >= 0) { end = raw.findIndex((l, i) => i >= start && END.test(l)); if (end < 0) end = raw.length - 1; }
  let fence = null;
  const lines = raw.map((line, i) => {
    if (start >= 0 && i >= start && i <= end) return '';
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (f && f[1][0] === fence.ch && f[1].length >= fence.len && /^\s*[`~]+\s*$/.test(line)) fence = null;
      return '';
    }
    if (f) { fence = { ch: f[1][0], len: f[1].length, line: i + 1 }; return ''; }
    if (/^\s*>/.test(line) && (start < 0 || i < start)) return '';
    if (/^\s*<!--.*-->\s*$/.test(line)) return '';
    return line.replace(/`[^`]*`/g, '');
  });
  return { lines, raw, unclosed: fence ? fence.line : null };
}

const snippet = l => { const t = l.trim(); return ` — "${t.length > 60 ? t.slice(0, 57) + '...' : t}"`; };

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
    const { lines, raw: rawLines, unclosed } = bodyLines(raw);
    if (unclosed) warnings.push(`${f}: unclosed code fence from line ${unclosed}`);
    lines.forEach((line, i) => {
      if (line.includes('~~')) errors.push(`${f}:${i + 1}: strikethrough; cut the ticket instead${snippet(rawLines[i])}`);
      if (f !== 'done.md' && POINTER.test(line)) errors.push(`${f}:${i + 1}: "moved to done.md" pointer line; delete it${snippet(rawLines[i])}`);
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

// Only problems about the edited file (plus version mismatches) are worth interrupting for.
function relevantTo(file, errors) {
  const out = [];
  let hint = null;
  for (const e of errors) {
    const dup = e.match(/^\[[^\]]+\] has an entry in both (\S+) and (\S+);/);
    if (e.startsWith(`${file}:`) || e.startsWith('rules versions differ') || e.endsWith(` appears twice in ${file}`)) out.push(e);
    else if (dup && (dup[1] === file || dup[2] === file)) { out.push(e); hint = dup[1] === file ? dup[2] : dup[1]; }
  }
  return { out, hint };
}

async function main() {
  if (process.argv.includes('--hook')) {
    let input = {};
    try { input = JSON.parse(await readStdin()); } catch { return; }
    const fp = String(input?.tool_input?.file_path || '');
    if (!/(^|[\\/])kanban[\\/](backlog|doing|done)\.md$/.test(fp)) return;
    const norm = fp.replace(/\\/g, '/');
    const dir = dirname(norm);
    if (!FILES.every(f => existsSync(join(dir, f)))) return; // setup still in progress
    const { out, hint } = relevantTo(norm.split('/').pop(), lintBoard(dir).errors);
    if (out.length) {
      console.error(`markdown-kanban lint found problems in ${dir}:\n${out.map(e => `- ${e}`).join('\n')}` +
        (hint ? `\n(If you are moving this ticket, this clears once you remove its old entry from ${hint}.)` : ''));
      process.exitCode = 2;
    }
    return;
  }
  const dir = resolve(process.argv[2] || 'kanban');
  const { errors, warnings } = lintBoard(dir);
  for (const w of warnings) console.log(`warning: ${w}`);
  for (const e of errors) console.log(`error: ${e}`);
  if (!errors.length) console.log(`ok: ${dir}`);
  process.exitCode = errors.length ? 1 : 0;
}

// realpath on both sides: Node resolves symlinks/junctions in import.meta.url but not in argv[1]
const isMain = () => { try { return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch { return false; } };
if (process.argv[1] && isMain()) main();
