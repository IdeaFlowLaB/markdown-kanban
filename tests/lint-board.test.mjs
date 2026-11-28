import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lintBoard } from '../skills/markdown-kanban/scripts/lint-board.mjs';

const SCRIPT = fileURLToPath(new URL('../skills/markdown-kanban/scripts/lint-board.mjs', import.meta.url));
const M = v => `<!-- markdown-kanban rules: ${v} en -->\n> 📘 **Rules**: no "moved to done.md" pointer lines, no ~~strikethrough~~ examples here.\n<!-- /markdown-kanban rules -->\n`;

function board({ backlog = '', doing = '(no ticket in progress)\n', done = '', v = [1, 1, 1] } = {}) {
  const dir = join(mkdtempSync(join(tmpdir(), 'mk-')), 'kanban');
  mkdirSync(dir);
  writeFileSync(join(dir, 'backlog.md'), `# Backlog\n\n${M(v[0])}\n${backlog}`);
  writeFileSync(join(dir, 'doing.md'), `# Doing\n\n${M(v[1])}\n## In progress\n\n${doing}`);
  writeFileSync(join(dir, 'done.md'), `# Done\n\n${M(v[2])}\n${done}`);
  return dir;
}

test('clean board has no errors or warnings', () => {
  const dir = board({
    backlog: '### [APP-2] B\n- **Depends on**: [APP-1].\n',
    done: '## 2026-03-01 — [APP-1] A\n- **Shape**: x\n',
  });
  assert.deepEqual(lintBoard(dir), { errors: [], warnings: [] });
});

test('cancelled ✖ entries count as done entries (no Shape/Verification required)', () => {
  const dir = board({
    backlog: '### [APP-4] B\n- **Depends on**: [APP-3].\n',
    done: '## 2026-03-06 — [APP-3] ✖ Bulk delete (cancelled)\n- **Why**: nobody asked.\n- **Decided by**: owner.\n',
  });
  assert.deepEqual(lintBoard(dir), { errors: [], warnings: [] });
});

test('strikethrough outside the header is an error', () => {
  const { errors } = lintBoard(board({ doing: '~~### [APP-4] Login~~\n' }));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /doing\.md:\d+: strikethrough/);
});

test('pointer line outside the header is an error, inside the header it is not', () => {
  const { errors } = lintBoard(board({ doing: '- APP-4 ✅ moved to done.md\n' }));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /pointer line/);
});

test('Chinese pointer line is an error', () => {
  const { errors } = lintBoard(board({ doing: '- APP-4 已移至 done.md\n' }));
  assert.equal(errors.length, 1);
});

test('same ticket in two files is an error', () => {
  const { errors } = lintBoard(board({ backlog: '### [APP-6] Reset\n', doing: '### [APP-6] Reset\n' }));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /\[APP-6\].*backlog\.md.*doing\.md/);
});

test('same ticket twice in one file is an error', () => {
  const { errors } = lintBoard(board({ backlog: '### [APP-6] Reset\n\n### [APP-6] Reset again\n' }));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /twice in backlog\.md/);
});

test('code fences and inline code are ignored', () => {
  const dir = board({ backlog: '```\n~~old~~ moved to done.md\n### [APP-1] x\n```\nUse `~~` never.\n' });
  assert.deepEqual(lintBoard(dir).errors, []);
});

test('different rules versions across files is an error', () => {
  const { errors } = lintBoard(board({ v: [1, 2, 1] }));
  assert.ok(errors.some(e => /versions differ/.test(e)));
});

test('newer rules version than the script is a warning', () => {
  const { warnings } = lintBoard(board({ v: [9, 9, 9] }));
  assert.ok(warnings.some(w => /newer than this skill/.test(w)));
});

test('missing marker is a warning (old board)', () => {
  const dir = board();
  writeFileSync(join(dir, 'done.md'), '# Done\n');
  const { errors, warnings } = lintBoard(dir);
  assert.ok(warnings.some(w => /done\.md: no rules marker/.test(w)));
  assert.ok(errors.some(e => /versions differ/.test(e)) === false);
});

test('dangling Depends on is a warning', () => {
  const { warnings } = lintBoard(board({ backlog: '### [APP-2] B\n- **Depends on**: [APP-99].\n' }));
  assert.ok(warnings.some(w => /\[APP-2\] depends on \[APP-99\]/.test(w)));
});

test('Chinese Depends on field is checked too', () => {
  const { warnings } = lintBoard(board({ backlog: '### [APP-2] B\n- **依賴**：[APP-99]。\n' }));
  assert.ok(warnings.some(w => /APP-99/.test(w)));
});

test('missing file is an error in CLI mode', () => {
  const dir = board();
  const r = spawnSync(process.execPath, [SCRIPT, join(dir, '..', 'nope')], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /missing/);
});

function hook(filePath, cwd) {
  return spawnSync(process.execPath, [SCRIPT, '--hook'], {
    cwd,
    input: JSON.stringify({ tool_name: 'Edit', tool_input: { file_path: filePath } }),
    encoding: 'utf8',
  });
}

test('hook ignores files outside kanban/', () => {
  assert.equal(hook('/tmp/src/app.ts').status, 0);
});

test('hook exits 2 with the errors on stderr', () => {
  const dir = board({ doing: '~~### [APP-4] Login~~\n' });
  const r = hook(join(dir, 'doing.md'));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /markdown-kanban lint/);
  assert.match(r.stderr, /strikethrough/);
});

test('hook passes on a clean board and when a file is still missing (setup in progress)', () => {
  const dir = board();
  assert.equal(hook(join(dir, 'doing.md')).status, 0);
  const half = join(mkdtempSync(join(tmpdir(), 'mk-')), 'kanban');
  mkdirSync(half);
  writeFileSync(join(half, 'doing.md'), '# Doing\n');
  assert.equal(hook(join(half, 'doing.md')).status, 0);
});

test('hook accepts Windows paths', () => {
  const dir = board({ doing: '~~x~~\n' });
  assert.equal(hook(join(dir, 'doing.md').replace(/\//g, '\\')).status, 2);
});

// ---- review fixes ----

test('runs via a relative script path', () => {
  const dir = board();
  const root = fileURLToPath(new URL('..', import.meta.url));
  const r = spawnSync(process.execPath, ['skills/markdown-kanban/scripts/lint-board.mjs', dir], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /^ok:/);
});

test('runs through a symlink/junction to the scripts dir (hook still works)', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'mk-link-'));
  const link = join(tmp, 'scripts-link');
  try {
    symlinkSync(dirname(SCRIPT), link, process.platform === 'win32' ? 'junction' : 'dir');
  } catch { t.skip('cannot create link'); return; }
  const dir = board({ doing: '~~### [APP-4] Login~~\n' });
  const r = spawnSync(process.execPath, [join(link, 'lint-board.mjs'), '--hook'], {
    input: JSON.stringify({ tool_input: { file_path: join(dir, 'doing.md') } }),
    encoding: 'utf8',
  });
  assert.equal(r.status, 2);
  const c = spawnSync(process.execPath, [join(link, 'lint-board.mjs'), dir], { encoding: 'utf8' });
  assert.equal(c.status, 1);
  rmSync(tmp, { recursive: true, force: true });
});

test('hook only reports errors about the edited file', () => {
  const dir = board({ done: '## 2026-03-01 — [APP-1] A\n~~stale~~\n' });
  assert.equal(hook(join(dir, 'doing.md')).status, 0);
  assert.equal(hook(join(dir, 'done.md')).status, 2);
});

test('hook shows the move hint only for a cross-file duplicate', () => {
  const dup = board({ backlog: '### [APP-6] Reset\n', doing: '### [APP-6] Reset\n' });
  const r = hook(join(dup, 'doing.md'));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /remove its old entry from backlog\.md/);
  const strike = hook(join(board({ doing: '~~x~~\n' }), 'doing.md'));
  assert.equal(strike.status, 2);
  assert.doesNotMatch(strike.stderr, /moving this ticket/);
});

test('hook reports a rules-version mismatch whichever file was edited', () => {
  const dir = board({ v: [1, 2, 1] });
  assert.equal(hook(join(dir, 'backlog.md')).status, 2);
});

test('only the rules block is skipped in a v1 board', () => {
  const { errors } = lintBoard(board({ doing: '> ~~### [APP-4] x~~\n' }));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /strikethrough/);
});

test('settings blockquote above the marker is skipped', () => {
  const dir = board();
  writeFileSync(join(dir, 'doing.md'), `# Doing\n\n> ⚙️ Settings: do not use ~~strike~~ here\n\n${M(1)}\n## In progress\n`);
  assert.deepEqual(lintBoard(dir).errors, []);
});

test('a board without marker (old board) still skips all > lines', () => {
  const dir = board();
  writeFileSync(join(dir, 'doing.md'), '# Doing\n\n> no "moved to done.md" pointer lines\n\n## In progress\n');
  assert.deepEqual(lintBoard(dir).errors, []);
});

test('hook accepts a relative path', () => {
  const dir = board({ doing: '~~x~~\n' });
  assert.equal(hook('kanban/doing.md', dirname(dir)).status, 2);
  assert.equal(basename(dir), 'kanban');
});

test('a ~~~ fence is not closed by ``` and an unclosed fence warns', () => {
  const dir = board({ backlog: '~~~\n```\n~~old~~\n```\n~~~\nafter\n' });
  assert.deepEqual(lintBoard(dir).errors, []);
  const dir2 = board({ backlog: '```\n~~old~~\n' });
  const r = lintBoard(dir2);
  assert.deepEqual(r.errors, []);
  assert.ok(r.warnings.some(w => /backlog\.md: unclosed code fence from line \d+/.test(w)));
});

test('a longer fence is not closed by a shorter one', () => {
  const dir = board({ backlog: '````\n```\n~~old~~\n```\n````\n' });
  assert.deepEqual(lintBoard(dir), { errors: [], warnings: [] });
});

test('strikethrough and pointer errors quote the offending line', () => {
  const { errors } = lintBoard(board({ doing: '~~### [APP-4] Login~~\n' }));
  assert.match(errors[0], /— "~~### \[APP-4\] Login~~"$/);
  const long = lintBoard(board({ doing: `- ${'x'.repeat(100)} moved to done.md\n` })).errors[0];
  assert.ok(long.length < 200);
});
