import { spawnSync } from 'node:child_process';

/**
 * Run the main suite (must pass), then the known-bug defect tests
 * (expected to fail), keeping results from both so the final HTML report
 * shows Passed and Failed categories together.
 */
const run = (args, env = {}) =>
  spawnSync('npx', ['wdio', 'run', 'wdio.conf.ts', ...args],
    { stdio: 'inherit', shell: true, env: { ...process.env, ...env } });

const main = run([]);
const bugs = run(['--spec', './test/specs/bugs.spec.ts'], { KEEP_RESULTS: '1', INCLUDE_BUGS: '1' });
console.log(`\nMain suite exit: ${main.status} · Defect tests exit: ${bugs.status} (failures expected)`);
process.exit(main.status ?? 1);
