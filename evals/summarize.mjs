#!/usr/bin/env node
// Print a summary of the newest (or given) eval run in evals/results/.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('./results/', import.meta.url);
const runs = readdirSync(root).sort();
const pick = process.argv[2] || runs.at(-1);
const data = JSON.parse(readFileSync(new URL(`${pick}/aggregate-result.json`, root), 'utf8'));
console.log(`run ${pick}  (claude ${data.claudeVersion}, plugin ${data.suite.plugins.map(p => p.version).join(',')})`);
for (const c of data.cases) {
  const a = c.aggregates || {};
  const fmt = v => (typeof v === 'number' ? v.toFixed(2) : ' n/a');
  console.log(`${c.name.padEnd(34)} with ${fmt(a.score)}  without ${fmt(a.scoreWithout)}`);
  for (const [arm, results] of Object.entries(c.arms || {})) {
    results.forEach((r, i) => {
      const failed = (r.graders || []).filter(g => g.scored && !g.passed).map(g => g.name);
      if (r.error) console.log(`    ${arm}#${i + 1} ERROR ${r.error}`);
      else if (failed.length) console.log(`    ${arm}#${i + 1} failed: ${failed.join(', ')}`);
    });
  }
}
