// Prints every message sent through /feedback/, oldest first.
//   npm run feedback            human-readable
//   npm run feedback -- --json  raw JSON
// Reads the FEEDBACK KV namespace from wrangler.toml (needs `wrangler login`).
import { execFileSync } from 'node:child_process';

const wrangler = (...args) =>
  execFileSync('npx', ['wrangler', 'kv', 'key', ...args, '--binding', 'FEEDBACK', '--remote'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });

const keys = JSON.parse(wrangler('list', '--prefix', 'fb:')).map((k) => k.name).sort();
const entries = keys.map((key) => {
  const text = wrangler('get', key, '--text');
  try { return { key, ...JSON.parse(text) }; } catch { return { key, message: text }; }
});

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(entries, null, 2));
} else if (!entries.length) {
  console.log('No feedback yet.');
} else {
  for (const e of entries) {
    console.log(`── ${e.at || e.key}${e.email ? `  ·  ${e.email}` : ''}`);
    console.log(e.message);
    if (e.userAgent) console.log(`   (${e.userAgent})`);
    console.log();
  }
  console.log(`${entries.length} message(s)`);
}
