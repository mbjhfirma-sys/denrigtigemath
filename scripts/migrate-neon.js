const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { neon } = require('@neondatabase/serverless');

async function main() {
  const context = JSON.parse(fs.readFileSync(path.join(__dirname, '../.neon'), 'utf8'));
  if (context.projectId !== 'cold-dream-71523778' || context.branch !== 'codex-mathhub-dev' ||
      process.env.NEON_BRANCH_ID !== 'br-calm-fire-bjcy2zdl') throw new Error('Migration requires the Mathhub Neon development branch');
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing');
  const url = new URL(process.env.DATABASE_URL);
  if (!url.hostname.endsWith('.neon.tech')) throw new Error('Unexpected database host');
  url.hostname = url.hostname.replace('-pooler.', '.');
  const sql = neon(url.toString());
  const source = new DatabaseSync(path.join(__dirname, '../data/mathhub.sqlite'), { readOnly: true });
  try {
    const ddl = fs.readFileSync(path.join(__dirname, '../migrations/001_initial.sql'), 'utf8');
    for (const statement of ddl.split(';').map(s=>s.trim()).filter(Boolean)) await sql.query(statement);
    source.exec('BEGIN');
    const exercises = source.prepare('SELECT * FROM exercises').all();
    const progress = source.prepare('SELECT * FROM progress').all();
    const attempts = source.prepare('SELECT * FROM attempts').all();
    const usage = source.prepare('SELECT * FROM ai_usage').all();
    source.exec('COMMIT');
    const queries = [
      ...exercises.map(x=>sql`INSERT INTO exercises(id,lesson_id,slot,variant,source,status,data)
        VALUES(${x.id},${x.lesson_id},${x.slot},${x.variant},${x.source},${x.status},${x.data}::jsonb) ON CONFLICT (id) DO NOTHING`),
      ...progress.map(x=>sql`INSERT INTO progress(student_id,data) VALUES(${x.student_id},${x.data}::jsonb) ON CONFLICT (student_id) DO NOTHING`),
      ...attempts.map(x=>sql`INSERT INTO attempts(legacy_id,student_id,exercise_id,slot,answer,correct,independent,at)
        VALUES(${x.id},${x.student_id},${x.exercise_id},${x.slot},${x.answer},${Boolean(x.correct)},${Boolean(x.independent)},${x.at}) ON CONFLICT (legacy_id) DO NOTHING`),
      ...usage.map(x=>sql`INSERT INTO ai_usage(legacy_id,at,model,input_tokens,output_tokens,total_tokens,status)
        VALUES(${x.id},${x.at},${x.model},${x.input_tokens},${x.output_tokens},${x.total_tokens},${x.status}) ON CONFLICT (legacy_id) DO NOTHING`)
    ];
    if (queries.length) await sql.transaction(queries);
    const result = await sql`SELECT
      (SELECT COUNT(*)::int FROM exercises) AS exercises,
      (SELECT COUNT(*)::int FROM progress) AS progress,
      (SELECT COUNT(*)::int FROM attempts) AS attempts,
      (SELECT COUNT(*)::int FROM ai_usage) AS ai_usage`;
    for (const [name, rows] of Object.entries({exercises,progress,attempts,ai_usage:usage})) {
      if (result[0][name] < rows.length) throw new Error(`Neon has fewer ${name} rows than SQLite`);
    }
    console.log(`Neon migration complete: ${JSON.stringify(result[0])}`);
  } finally { source.close(); }
}

main().catch(error=>{
  console.error(`Neon migration failed: ${error.message.replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted database URL]')}`);
  process.exitCode = 1;
});
