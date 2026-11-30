// Cross-platform test runner: `node tests/run.mjs` (exit code 1 on failure).
import { run } from './schedule.test.js';

process.exit(run(console.log) ? 0 : 1);
