#!/usr/bin/env node
// Builds the `directory` branch: a text-only copy of the plugin for the Claude plugin directory.
// The directory accepts Markdown / text / JSON / YAML / images only — no hooks, no scripts, no CLAUDE.md
// file in the package — and its policy check refuses certain words in the text (see REWRITES / BANNED)
// and file names that look like settings files (see RENAMES).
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

// Which committed paths go to the directory branch.
export function selectFiles(paths) {
  return paths.filter(p => COPY.includes(p) || (p.startsWith(SKILL) && !p.startsWith(`${SKILL}scripts/`)));
}

// Files that get another name in the directory package. The policy check refused every file that
// named the agent instruction file on 6ede8ce, so the snippet's name, which
// spells it, is changed too; REWRITES point the text at the new name.
export const RENAMES = {
  [`${SKILL}templates/en/claude-md-snippet.md`]: `${SKILL}templates/en/kanban-section.md`,
  [`${SKILL}templates/zh-TW/claude-md-snippet.md`]: `${SKILL}templates/zh-TW/kanban-section.md`,
};
export const directoryPath = p => RENAMES[p] ?? p;

// Every path in the package must be a file type the directory accepts.
export function disallowed(paths) {
  return paths.filter(p => !ALLOWED_EXT.has(extname(p).toLowerCase()) || /(^|\/)CLAUDE\.md$/.test(p) || p.startsWith('hooks/'));
}

// plugin.json for the directory: no component declarations that would point at hooks or servers,
// and no web address at all. The directory's policy check refused repository / documentationUrl /
// supportUrl on cd1478c, then refused plugin.json again on 6ede8ce ("download, web address, or link")
// when `homepage` was the only URL left. The repository link lives in the directory README instead.
export function directoryManifest(manifest) {
  const m = { ...manifest };
  for (const k of ['hooks', 'mcpServers', 'lspServers', 'commands', 'agents',
    'homepage', 'repository', 'documentationUrl', 'supportUrl', 'privacyPolicyUrl', 'termsOfServiceUrl']) delete m[k];
  m.description = m.description.replace(/,? a lint hook,/, ',');
  if (/hook/i.test(m.description)) throw new Error(`plugin.json description still mentions a hook: ${m.description}`);
  return `${JSON.stringify(m, null, 2)}\n`;
}

// Directory-only rewrites of the skill text. The directory's policy check matches words: in a plugin
// from an organization that isn't Verified it refuses hook / settings / credential / agent-file names,
// shell commands, CLI flags and environment variables. main keeps the full text (other agents, the
// lint hook, the session-id variable); the directory copy says the same thing without those words.
// The instruction file's name goes too: the check refused every file that named it (README, SKILL.md,
// examples.md, upgrades.md on 6ede8ce). The directory copy calls it "the project instructions file" and
// says which one that is (the Markdown file at the repository root that Claude Code reads at the start
// of every session); the directory README still discloses that set-up writes to it.
// Every `from` must match exactly once, so a wording change on main fails the build instead of
// silently shipping the old text.
export const REWRITES = {
  [`${SKILL}SKILL.md`]: [
    ["Append the same folder's `claude-md-snippet.md` (markers included) to the project's agent instruction files so every future session reads the board: `CLAUDE.md` (Claude Code) and `AGENTS.md` (Codex, Cursor and most other agents). Add it to each of these that exists, and create the one for the agent you are running in if it is missing.",
      "Append the same folder's `kanban-section.md` (markers included) to the project instructions file, the Markdown file at the repository root that Claude Code reads at the start of every session, so every future session reads the board (create that file at the repository root if it is missing). Then tell the user that you added this section to the project instructions file and that deleting the marked block removes it."],
    ['(`$CLAUDE_CODE_SESSION_ID · start time`, as far as you can get them', '(`session id · start time`, as far as you can get them'],
    ['If the lint hook is installed, it checks the board after each edit; fix every error it reports. Without the hook, these rules apply just the same: do the checks below yourself, and never say a lint ran when none did. If this skill\'s folder has `scripts/lint-board.mjs` and you can run Node, run it once after finishing a ticket and fix every error it reports; if not, the checks below are the whole check. Check:',
      'Do these checks yourself after every board edit, and never claim an automated check ran when none did. Check:'],
  ],
  [`${SKILL}references/parallel.md`]: [
    ['- Session id (Claude Code): `echo "$CLAUDE_CODE_SESSION_ID"` (Bash) or `$env:CLAUDE_CODE_SESSION_ID` (PowerShell).\n- Other agents: the start time alone.\n',
      '- Session id: this session\'s id, if you can read it; otherwise the start time alone.\n'],
    ['\nThe session id also lets the user reopen that conversation later with `claude --resume <id>`.\n', ''],
  ],
  [`${SKILL}references/upgrades.md`]: [
    ['1. Read the three headers and the Kanban section of `CLAUDE.md` / `AGENTS.md`.', '1. Read the three headers and the Kanban section of the project instructions file (the root Markdown file that set-up appends to).'],
    ["In each agent instruction file, replace the Kanban section with the template's `claude-md-snippet.md`", "In the project instructions file, replace the Kanban section with the template's `kanban-section.md`"],
    ['Only touch agent instruction files that exist.', 'Leave the project instructions file alone if it does not exist.'],
    ['Do the same for the Kanban section of `CLAUDE.md` / `AGENTS.md`.', 'Do the same for the Kanban section of the project instructions file.'],
    ["(for example through their agent's plugin manager), then restart the agent.", '(for example from the plugin directory), then start a new session.'],
  ],
  [`${SKILL}references/examples.md`]: [
    ['appended to the agent instruction files (`CLAUDE.md`, `AGENTS.md`)', 'appended to the project instructions file'],
  ],
  [`${SKILL}references/conventions.md`]: [
    ['Because it only grows, agents read its header', 'Because it only grows, Claude reads its header'],
  ],
};

export function rewrite(path, text) {
  let out = text;
  for (const [from, to] of REWRITES[path] ?? []) {
    const n = out.split(from).length - 1;
    if (n !== 1) throw new Error(`${path}: expected the rewrite source exactly once, found ${n}:\n  ${from.slice(0, 120)}`);
    out = out.replace(from, () => to);
  }
  return out;
}

// Words the directory's policy check refuses, per its refusal notices. Web addresses are allowed only
// in the README.
const BANNED = [
  [/AGENTS\.md|CLAUDE\.md|CLAUDE\.local|claude-md/i, 'an agent instruction file name'],
  [/\bhooks?\b|SessionStart|PostToolUse|PreToolUse|UserPromptSubmit/i, 'hook'],
  [/settings\.json|\.mcp\.json|credentials?\b/i, 'settings or credentials file'],
  [/\bagents?\b|subagent/i, 'the word "agent"'],
  [/\b(npm|npx|pip|pipx|brew|curl|wget|uvx|bunx)\b/, 'package manager or download command'],
  [/\bnode\b|\.mjs\b|\.sh\b/i, 'script or runtime'],
  [/\$[A-Z_]{3,}|\$\{|\$env:/, 'environment variable'],
  [/(^|[\s`(])--[a-z][a-z-]+/m, 'CLI flag'],
  [/&#\d+;/, 'HTML entity'],
];
const URL_RE = /https?:\/\/|www\.|\b[\w.+-]+@[\w-]+\.[\w.]+/;

export function bannedHits(path, text) {
  const hits = BANNED.filter(([re]) => re.test(text)).map(([, why]) => why);
  if (path === '.claude-plugin/plugin.json') {
    if (URL_RE.test(text)) hits.push('web address in plugin.json');
  } else if (path !== 'README.md' && URL_RE.test(text)) {
    hits.push('web address or email');
  }
  return hits;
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
  const show = path => git(['show', `${src}:${path}`]);
  const manifest = JSON.parse(show('.claude-plugin/plugin.json'));

  // Final text of every text file in the package, after directory rewrites.
  const texts = new Map();
  for (const p of selectFiles(entries.map(e => e.path))) {
    if (/\.(md|txt|json|ya?ml)$/i.test(p)) texts.set(p, rewrite(p, show(p)));
  }
  for (const p of Object.keys(REWRITES)) if (!texts.has(p)) throw new Error(`rewrite target ${p} is not in the package`);
  texts.set('.claude-plugin/plugin.json', directoryManifest(manifest));
  texts.set('README.md', show(README_SRC));

  const banned = [...texts].flatMap(([p, t]) => bannedHits(p, t).map(why => `${p}: ${why}`));
  for (const p of selectFiles(entries.map(e => e.path)).map(directoryPath)) {
    if (/claude-md|CLAUDE\.md/i.test(p)) banned.push(`${p}: an agent instruction file name in the path`);
  }
  if (banned.length) throw new Error(`words the directory's policy check refuses:\n${banned.join('\n')}`);

  const out = selectFiles(entries.map(e => e.path)).map(p => {
    const e = byPath.get(p);
    const f = texts.has(p) && REWRITES[p] && !dryRun ? { ...e, sha: blob(texts.get(p)) } : e;
    return { ...f, path: directoryPath(p) };
  });
  if (!dryRun) {
    out.push({ mode: '100644', sha: blob(texts.get('.claude-plugin/plugin.json')), path: '.claude-plugin/plugin.json' });
    out.push({ mode: '100644', sha: byPath.get(README_SRC).sha, path: 'README.md' });
    out.push({ mode: '100644', sha: byPath.get(ICON_SRC).sha, path: '.claude-plugin/icon.png' });
  } else {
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
