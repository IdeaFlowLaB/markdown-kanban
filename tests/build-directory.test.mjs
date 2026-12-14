import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectFiles, disallowed, directoryManifest, REWRITES, rewrite, bannedHits, RENAMES, directoryPath } from '../scripts/build-directory.mjs';

const repoFiles = [
  '.claude-plugin/icon.png', '.claude-plugin/marketplace.json', '.claude-plugin/plugin.json',
  '.gitattributes', '.gitignore', 'CLAUDE.md', 'LICENSE', 'README.md',
  'docs/demo-en.gif', 'docs/demo-zh.gif', 'evals/summarize.mjs', 'evals/init-board/setup.sh',
  'hooks/hooks.json', 'scripts/build-directory.mjs', 'scripts/directory-README.md',
  'skills/markdown-kanban/SKILL.md', 'skills/markdown-kanban/references/parallel.md',
  'skills/markdown-kanban/scripts/lint-board.mjs', 'skills/markdown-kanban/templates/en/doing.md',
  'tests/lint-board.test.mjs',
];

test('directory package keeps only the skill text and license (icon and README come from scripts/)', () => {
  assert.deepEqual(selectFiles(repoFiles), [
    'LICENSE',
    'skills/markdown-kanban/SKILL.md', 'skills/markdown-kanban/references/parallel.md',
    'skills/markdown-kanban/templates/en/doing.md',
  ]);
});

test('scripts, hooks and CLAUDE.md are rejected', () => {
  assert.deepEqual(disallowed(['a/run.mjs', 'x.sh', 'hooks/hooks.json', 'CLAUDE.md', 'skills/x/SKILL.md', 'LICENSE', 'docs/a.gif']),
    ['a/run.mjs', 'x.sh', 'hooks/hooks.json', 'CLAUDE.md']);
});

test('directory plugin.json declares no hooks and does not advertise one', () => {
  const real = JSON.parse(readFileSync(new URL('../.claude-plugin/plugin.json', import.meta.url), 'utf8'));
  const m = JSON.parse(directoryManifest({ ...real, hooks: './hooks/hooks.json' }));
  assert.equal(m.hooks, undefined);
  assert.doesNotMatch(m.description, /hook/i);
  assert.equal(m.version, real.version);
});

test('directory plugin.json has no web address at all', () => {
  const real = JSON.parse(readFileSync(new URL('../.claude-plugin/plugin.json', import.meta.url), 'utf8'));
  const text = directoryManifest(real);
  const m = JSON.parse(text);
  for (const k of ['homepage', 'repository', 'documentationUrl', 'supportUrl']) assert.equal(m[k], undefined, k);
  assert.doesNotMatch(text, /https?:\/\//);
  assert.deepEqual(bannedHits('.claude-plugin/plugin.json', text), []);
  assert.deepEqual(bannedHits('.claude-plugin/plugin.json', JSON.stringify({ homepage: 'https://example.com' })),
    ['web address in plugin.json']);
});

test('every rewrite source still matches main exactly once, and the result passes the word check', () => {
  for (const path of Object.keys(REWRITES)) {
    const text = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    const out = rewrite(path, text);
    assert.deepEqual(bannedHits(path, out), [], path);
  }
});

test('the directory copy describes the instruction file without naming it, and drops hooks and variables', () => {
  const skill = rewrite('skills/markdown-kanban/SKILL.md',
    readFileSync(new URL('../skills/markdown-kanban/SKILL.md', import.meta.url), 'utf8'));
  assert.match(skill, /project instructions file, the Markdown file at the repository root that Claude Code reads/);
  assert.match(skill, /`kanban-section\.md`/);
  assert.doesNotMatch(skill, /CLAUDE\.md|claude-md|AGENTS\.md|lint hook|\$CLAUDE_CODE_SESSION_ID/);
});

test('the snippet is renamed in the package, and every renamed file exists on main', () => {
  for (const [from, to] of Object.entries(RENAMES)) {
    readFileSync(new URL(`../${from}`, import.meta.url));
    assert.equal(directoryPath(from), to);
    assert.doesNotMatch(to, /claude-md|CLAUDE\.md/i);
  }
  assert.equal(directoryPath('skills/markdown-kanban/SKILL.md'), 'skills/markdown-kanban/SKILL.md');
});

test('the word check catches what the directory refused', () => {
  assert.deepEqual(bannedHits('x.md', 'If the lint hook is installed'), ['hook']);
  assert.deepEqual(bannedHits('x.md', 'run `claude --resume <id>`'), ['CLI flag']);
  assert.deepEqual(bannedHits('x.md', '`$CLAUDE_CODE_SESSION_ID`'), ['environment variable']);
  assert.deepEqual(bannedHits('x.md', 'see https://example.com'), ['web address or email']);
  assert.deepEqual(bannedHits('README.md', 'see https://example.com'), []);
  assert.deepEqual(bannedHits('x.md', 'append it to CLAUDE.md'), ['an agent instruction file name']);
  assert.deepEqual(bannedHits('x.md', 'copy `claude-md-snippet.md`'), ['an agent instruction file name']);
  assert.throws(() => rewrite('skills/markdown-kanban/SKILL.md', 'text without the sources'), /exactly once/);
});

test('the directory README discloses the instruction file change and passes the word check', () => {
  const readme = readFileSync(new URL('../scripts/directory-README.md', import.meta.url), 'utf8');
  assert.match(readme, /What it changes in your project/);
  assert.match(readme, /project instructions file \(the Markdown file at the repository root that Claude Code reads/);
  assert.deepEqual(bannedHits('README.md', readme), []);
});
