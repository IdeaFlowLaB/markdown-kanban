import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const skill = new URL('../skills/markdown-kanban/', import.meta.url);
const read = p => readFileSync(new URL(p, skill), 'utf8');

function skillVersion() {
  const m = read('SKILL.md').match(/Current rules version: \*\*(\d+)\*\*/);
  if (!m) throw new Error('SKILL.md must state "Current rules version: **N**"');
  return Number(m[1]);
}

test('every template carries the current rules marker with its language tag', () => {
  const v = skillVersion();
  const langs = readdirSync(new URL('templates/', skill), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
  for (const lang of langs) {
    for (const f of ['backlog.md', 'doing.md', 'done.md', 'claude-md-snippet.md']) {
      const text = read(`templates/${lang}/${f}`);
      assert.match(text, new RegExp(`<!-- markdown-kanban rules: ${v} ${lang} -->`), `${lang}/${f}`);
      assert.match(text, /<!-- \/markdown-kanban rules -->/, `${lang}/${f} end marker`);
    }
  }
});

test('lint script RULES_VERSION matches SKILL.md (once the script exists)', async () => {
  const p = new URL('scripts/lint-board.mjs', skill);
  if (!existsSync(p)) return;
  const { RULES_VERSION } = await import(p);
  assert.equal(RULES_VERSION, skillVersion());
});
