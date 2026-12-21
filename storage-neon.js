const { neon } = require('@neondatabase/serverless');

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for Neon storage');
const sql = neon(process.env.DATABASE_URL);
const data = row => row ? row.data : null;

module.exports = {
  dbPath: null,
  async ready() {
    const rows = await sql`SELECT to_regclass('public.exercises') AS table_name`;
    if (!rows[0]?.table_name) throw new Error('Neon schema is missing; run npm run neon:migrate');
  },
  async existingExerciseIds(ids) {
    if (!ids.length) return [];
    return (await sql.query('SELECT id FROM exercises WHERE id = ANY($1::text[])',[ids])).map(row=>row.id);
  },
  async progress(id) { return data((await sql`SELECT data FROM progress WHERE student_id=${id}`)[0]); },
  async saveProgress(id, value) {
    await sql`INSERT INTO progress(student_id,data) VALUES(${id},${JSON.stringify(value)}::jsonb)
      ON CONFLICT(student_id) DO UPDATE SET data=excluded.data`;
  },
  async exercise(id) { return data((await sql`SELECT data FROM exercises WHERE id=${id}`)[0]); },
  async slot(lessonId, slot, seen, studentId) {
    const available = await this.slotVariants(lessonId, slot);
    const unseen = available.filter(item => !seen.includes(item.id));
    if (!unseen.length) return null;
    let hash=0;
    for (const char of `${studentId||''}:${lessonId}:${slot}`) hash=(hash*31+char.charCodeAt(0))>>>0;
    return unseen[hash%unseen.length];
  },
  async slotVariants(lessonId, slot) {
    const rows=await sql`SELECT data FROM exercises WHERE lesson_id=${lessonId} AND slot=${slot} AND status='validated'
      ORDER BY CASE source WHEN 'ai' THEN 0 WHEN 'assistant-seed' THEN 1 ELSE 2 END, variant`;
    return rows.map(row=>row.data);
  },
  async lessonReady(lessonId) {
    const rows=await sql`SELECT slot, COUNT(*)::int AS n FROM exercises
      WHERE lesson_id=${lessonId} AND status='validated' GROUP BY slot`;
    return rows.length===12 && rows.every(row=>row.n>=3);
  },
  async nextVariant(lessonId, slot) {
    const rows=await sql`SELECT (COALESCE(MAX(variant),-1)+1)::int AS n FROM exercises WHERE lesson_id=${lessonId} AND slot=${slot}`;
    return rows[0].n;
  },
  async addExercise(value) {
    await sql`INSERT INTO exercises(id,lesson_id,slot,variant,source,status,data)
      VALUES(${value.id},${value.lessonId},${value.slot},${value.variant},${value.source},${value.status},${JSON.stringify(value)}::jsonb)`;
  },
  async addExercises(values) {
    if (!values.length) return;
    await sql.transaction(values.map(value=>sql`INSERT INTO exercises(id,lesson_id,slot,variant,source,status,data)
      VALUES(${value.id},${value.lessonId},${value.slot},${value.variant},${value.source},${value.status},${JSON.stringify(value)}::jsonb)`));
  },
  async addAttempt(studentId, value) {
    await sql`INSERT INTO attempts(student_id,exercise_id,slot,answer,correct,independent,at)
      VALUES(${studentId},${value.exerciseId},${value.slot},${value.answer},${Boolean(value.correct)},${Boolean(value.independent)},${value.at})`;
  },
  async saveAnswer(studentId, value, progressId, progressValue) {
    await sql.transaction([
      sql`INSERT INTO attempts(student_id,exercise_id,slot,answer,correct,independent,at)
        VALUES(${studentId},${value.exerciseId},${value.slot},${value.answer},${Boolean(value.correct)},${Boolean(value.independent)},${value.at})`,
      sql`INSERT INTO progress(student_id,data) VALUES(${progressId},${JSON.stringify(progressValue)}::jsonb)
        ON CONFLICT(student_id) DO UPDATE SET data=excluded.data`
    ]);
  },
  async totals(id, lessonId) {
    const pattern=`${lessonId}-%`;
    const rows=lessonId
      ? await sql`SELECT COUNT(*)::int AS attempts, COUNT(*) FILTER (WHERE NOT correct)::int AS wrong FROM attempts WHERE student_id=${id} AND exercise_id LIKE ${pattern}`
      : await sql`SELECT COUNT(*)::int AS attempts, COUNT(*) FILTER (WHERE NOT correct)::int AS wrong FROM attempts WHERE student_id=${id}`;
    return rows[0];
  },
  async wrongOnSlot(id, slot, lessonId) {
    const pattern=`${lessonId}-%`;
    const rows=lessonId
      ? await sql`SELECT COUNT(*)::int AS n FROM attempts WHERE student_id=${id} AND exercise_id LIKE ${pattern} AND slot=${slot} AND NOT correct`
      : await sql`SELECT COUNT(*)::int AS n FROM attempts WHERE student_id=${id} AND slot=${slot} AND NOT correct`;
    return rows[0].n;
  },
  async independentCount(id, lessonId) {
    const pattern=`${lessonId}-%`;
    const rows=lessonId
      ? await sql`SELECT COUNT(*)::int AS n FROM attempts WHERE student_id=${id} AND exercise_id LIKE ${pattern} AND correct AND independent`
      : await sql`SELECT COUNT(*)::int AS n FROM attempts WHERE student_id=${id} AND correct AND independent`;
    return rows[0].n;
  },
  async bankCount() { return (await sql`SELECT COUNT(*)::int AS n FROM exercises WHERE status='validated'`)[0].n; },
  async usageSince(iso) {
    return (await sql`SELECT COUNT(*)::int AS calls, COALESCE(SUM(total_tokens),0)::int AS tokens FROM ai_usage WHERE at >= ${iso}`)[0];
  },
  async addUsage(value) {
    await sql`INSERT INTO ai_usage(at,model,input_tokens,output_tokens,total_tokens,status)
      VALUES(${value.at},${value.model},${value.inputTokens},${value.outputTokens},${value.totalTokens},${value.status})`;
  }
};
