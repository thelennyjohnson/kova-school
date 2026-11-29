// Friendly pre-flight check. Runs before `npm run dev` and in `npm run setup`.
import { existsSync, readdirSync } from 'node:fs';
const quiet = process.argv.includes('--quiet');
const problems = [];
const warns = [];
const [maj, min] = process.versions.node.split('.').map(Number);
if (maj < 20 || (maj === 20 && min < 19)) problems.push(`Node ${process.versions.node} is too old. Install Node 22 LTS (https://nodejs.org) or run "nvm use".`);
if (!existsSync('package-lock.json')) problems.push('package-lock.json is missing. Do not delete it; re-extract the zip.');
if (existsSync('node_modules') && readdirSync('node_modules').length === 0) warns.push('node_modules is empty. Run: npm ci');
if (!existsSync('.env')) warns.push('No .env file. Copy .env.example to .env and add your Firebase keys (the app still runs on the offline question bank).');
if (problems.length) { console.error('\nKOVA doctor found problems:\n - ' + problems.join('\n - ') + '\n'); process.exit(1); }
if (!quiet || warns.length) { for (const w of warns) console.warn('KOVA doctor: ' + w); }
if (!quiet) console.log('KOVA doctor: environment looks good.');
