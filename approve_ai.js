// A human reviews the story and numeric model in the candidate JSON before importing it.
const fs = require('node:fs');
const { importReviewed } = require('./engine');
const [file, reviewer] = process.argv.slice(2);
if (!file || !reviewer) { console.error('Usage: node approve_ai.js <candidate.json> <reviewer>'); process.exit(1); }
const candidate = JSON.parse(fs.readFileSync(file, 'utf8'));
importReviewed(candidate, reviewer).then(console.log).catch(error=>{ console.error(error.message); process.exitCode=1; });
