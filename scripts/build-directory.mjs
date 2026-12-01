#!/usr/bin/env node
// Builds the `directory` branch: a text-only copy of the plugin for the Claude plugin directory.
// The directory accepts Markdown / text / JSON / YAML / images only — no hooks, no scripts, no CLAUDE.md.
//
//   node scripts/build-directory.mjs                 build from main into the `directory` branch
//   node scripts/build-directory.mjs --from <ref>    build from another commit
//   node scripts/build-directory.mjs --dry-run       print the file list, write nothing
//
// Reads committed files only (never the working tree) and never checks anything out: it writes
// the tree with a temporary index and moves the branch with update-ref. Commit first, then build.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BRANCH = 'directory';
const SKILL = 'skills/markdown-kanban/';
// The demo GIFs stay on GitHub (linked from the README): the directory's scanner misreads their
// compressed bytes as a download-and-run command. The icon is a re-encoded 256px copy for the same reason.
const COPY = ['LICENSE'];
const README_SRC = 'scripts/directory-README.md';
const ICON_SRC = 'scripts/directory-icon.png';
const ALLOWED_EXT = new Set(['', '.md', '.txt', '.json', '.yaml', '.yml', '.png', '.gif', '.jpg', '.jpeg', '.svg', '.webp']);

// Which committed paths go to the directory branch unchanged.
export function selectFiles(paths) {
  return paths.filter(p => COPY.includes(p) || (p.startsWith(SKILL) && !p.startsWith(`${SKILL}scripts/`)));
}

// Every path in the package must be a file type the directory accepts.
export function disallowed(paths) {
  return paths.filter(p => !ALLOWED_EXT.has(extname(p).toLowerCase()) || /(^|\/)CLAUDE\.md$/.test(p) || p.startsWith('hooks/'));
}

// plugin.json for the directory: no component declarations that would point at hooks or servers.
export function directoryManifest(manifest) {
  const m = { ...manifest };
  for (const k of ['hooks', 'mcpServers', 'lspServers', 'commands', 'agents']) delete m[k];
  m.description = m.description.replace(/,? a lint hook,/, ',');
  if (/hook/i.test(m.description)) throw new Error(`plugin.json description still mentions a hook: ${m.description}`);
  return `${JSON.stringify(m, null, 2)}\n`;
}

function main() {
  const args = process.argv.slice(2);
  const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const from = opt('--from') ?? 'main';
  const dryRun = args.includes('--dry-run');

  const cwd = fileURLToPath(new URL('..', import.meta.url));
  const git = (a, o = {}) => execFileSync('git', a, { cwd, encoding: 'utf8', maxBuffer: 64 << 20, ...o });
  const src = git(['rev-parse', '--verify', `${from}^{commit}`]).trim();

  const entries = git(['ls-tree', '-r', '-z', src]).split('\0').filter(Boolean).map(line => {
    const [meta, path] = line.split('\t');
    const [mode, , sha] = meta.split(' ');
    return { mode, sha, path };
  });
  const byPath = new Map(entries.map(e => [e.path, e]));
  for (const p of [...COPY, '.claude-plugin/plugin.json', README_SRC, ICON_SRC, `${SKILL}SKILL.md`]) {
    if (!byPath.has(p)) throw new Error(`${from} has no ${p}`);
  }

  const blob = text => git(['hash-object', '-w', '--stdin'], { input: text }).trim();
  const manifest = JSON.parse(git(['show', `${src}:.claude-plugin/plugin.json`]));
  const out = selectFiles(entries.map(e => e.path)).map(p => byPath.get(p));
  if (!dryRun) {
    out.push({ mode: '100644', sha: blob(directoryManifest(manifest)), path: '.claude-plugin/plugin.json' });
    out.push({ mode: '100644', sha: byPath.get(README_SRC).sha, path: 'README.md' });
    out.push({ mode: '100644', sha: byPath.get(ICON_SRC).sha, path: '.claude-plugin/icon.png' });
  } else {
    directoryManifest(manifest); // still fail fast on a bad description
    out.push({ path: '.claude-plugin/plugin.json' }, { path: 'README.md' }, { path: '.claude-plugin/icon.png' });
  }
  out.sort((a, b) => (a.path < b.path ? -1 : 1));

  const bad = disallowed(out.map(e => e.path));
  if (bad.length) throw new Error(`not allowed in the directory package:\n${bad.join('\n')}`);
  if (dryRun) { console.log(out.map(e => e.path).join('\n')); return; }

  const tryGit = a => { try { return git(a, { stdio: ['pipe', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
  if (tryGit(['symbolic-ref', '-q', '--short', 'HEAD']) === BRANCH) {
    throw new Error(`${BRANCH} is checked out here; switch to another branch first`);
  }

  const tmp = mkdtempSync(join(tmpdir(), 'mk-dir-'));
  let tree;
  try {
    const env = { ...process.env, GIT_INDEX_FILE: join(tmp, 'index') };
    git(['read-tree', '--empty'], { env });
    git(['update-index', '-z', '--index-info'], { env, input: out.map(e => `${e.mode} ${e.sha}\t${e.path}\0`).join('') });
    tree = git(['write-tree'], { env }).trim();
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }

  const parent = tryGit(['rev-parse', '--verify', '-q', `refs/heads/${BRANCH}`]);
  if (parent && git(['rev-parse', `${parent}^{tree}`]).trim() === tree) {
    console.log(`${BRANCH} is already up to date with ${from} (${src.slice(0, 7)}).`);
  } else {
    const msg = `directory: build from ${from} ${src.slice(0, 7)} (plugin ${manifest.version})`;
    const commit = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', msg]).trim();
    git(['update-ref', `refs/heads/${BRANCH}`, commit, ...(parent ? [parent] : [])]);
    console.log(`${BRANCH} -> ${commit.slice(0, 7)}: ${msg}`);
  }
  console.log(out.map(e => `  ${e.path}`).join('\n'));
}

const self = realpathSync(fileURLToPath(import.meta.url));
if (process.argv[1] && realpathSync(process.argv[1]) === self) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}
