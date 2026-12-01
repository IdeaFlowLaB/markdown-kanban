import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectFiles, disallowed, directoryManifest } from '../scripts/build-directory.mjs';

const repoFiles = [
  '.claude-plugin/icon.png', '.claude-plugin/marketplace.json', '.claude-plugin/plugin.json',
  '.gitattributes', '.gitignore', 'CLAUDE.md', 'LICENSE', 'README.md',
  'docs/demo-en.gif', 'docs/demo-zh.gif', 'evals/summarize.mjs', 'evals/init-board/setup.sh',
  'hooks/hooks.json', 'scripts/build-directory.mjs', 'scripts/directory-README.md',
  'skills/markdown-kanban/SKILL.md', 'skills/markdown-kanban/references/parallel.md',
  'skills/markdown-kanban/scripts/lint-board.mjs', 'skills/markdown-kanban/templates/en/doing.md',
  'tests/lint-board.test.mjs',
];

test('directory package keeps only the skill text, icon, license and GIFs', () => {
  assert.deepEqual(selectFiles(repoFiles), [
    '.claude-plugin/icon.png', 'LICENSE', 'docs/demo-en.gif', 'docs/demo-zh.gif',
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
