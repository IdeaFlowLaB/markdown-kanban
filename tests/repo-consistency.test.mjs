import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const skill = new URL('skills/markdown-kanban/', root);
const read = (base, p) => readFileSync(new URL(p, base), 'utf8');

test('plugin.json and marketplace.json carry the same version', () => {
  const plugin = JSON.parse(read(root, '.claude-plugin/plugin.json'));
  const market = JSON.parse(read(root, '.claude-plugin/marketplace.json'));
  const entry = market.plugins.find(p => p.name === plugin.name);
  assert.ok(entry, `marketplace.json lists ${plugin.name}`);
  assert.equal(entry.version, plugin.version);
});

test('every skill-relative path the skill mentions exists', () => {
  const docs = ['SKILL.md', ...readdirSync(new URL('references/', skill)).map(f => `references/${f}`)];
  const pathRe = /\b((?:templates|references|scripts)\/[A-Za-z0-9_.\/-]*[A-Za-z0-9_\/-])/g;
  const missing = [];
  for (const doc of docs) {
    for (const [, p] of read(skill, doc).matchAll(pathRe)) {
      if (!existsSync(new URL(p, skill))) missing.push(`${doc}: ${p}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('skill text stays directory-safe (no transcript reads, no npx commands)', () => {
  const docs = ['SKILL.md', ...readdirSync(new URL('references/', skill)).map(f => `references/${f}`)];
  const banned = [/\.claude\/projects/, /\.jsonl\b/, /aiTitle|customTitle/, /\bnpx\b/];
  const hits = [];
  for (const doc of docs) {
    const text = read(skill, doc);
    for (const re of banned) if (re.test(text)) hits.push(`${doc}: ${re}`);
  }
  assert.deepEqual(hits, []);
});
