if (process.env.MATHHUB_STORAGE === 'neon' ||
    (process.env.DATABASE_URL && process.env.MATHHUB_STORAGE !== 'sqlite' && !process.env.MATHHUB_DB_PATH)) {
  module.exports = require('./storage-neon');
} else {
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = process.env.MATHHUB_DB_PATH || path.join(__dirname, 'data/mathhub.sqlite');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS exercises (
  id TEXT PRIMARY KEY, lesson_id TEXT NOT NULL, slot INTEGER NOT NULL,
  variant INTEGER NOT NULL, source TEXT NOT NULL, status TEXT NOT NULL,
  data TEXT NOT NULL, UNIQUE(lesson_id, slot, variant)
);
CREATE INDEX IF NOT EXISTS exercise_slot ON exercises(lesson_id, slot, status);
CREATE TABLE IF NOT EXISTS progress (student_id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS attempts (
  id INTEGER PRIMARY KEY, student_id TEXT NOT NULL, exercise_id TEXT NOT NULL,
  slot INTEGER NOT NULL, answer TEXT NOT NULL, correct INTEGER NOT NULL,
  independent INTEGER NOT NULL, at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ai_usage (
  id INTEGER PRIMARY KEY, at TEXT NOT NULL, model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL, output_tokens INTEGER NOT NULL,
  total_tokens INTEGER NOT NULL, status TEXT NOT NULL
);`);

const readProgress = db.prepare('SELECT data FROM progress WHERE student_id=?');
const writeProgress = db.prepare('INSERT INTO progress(student_id,data) VALUES(?,?) ON CONFLICT(student_id) DO UPDATE SET data=excluded.data');
const readExercise = db.prepare('SELECT data FROM exercises WHERE id=?');
const insertExercise = db.prepare('INSERT INTO exercises(id,lesson_id,slot,variant,source,status,data) VALUES(?,?,?,?,?,?,?)');
const readSlot = db.prepare("SELECT data FROM exercises WHERE lesson_id=? AND slot=? AND status='validated' ORDER BY CASE source WHEN 'ai' THEN 0 WHEN 'assistant-seed' THEN 1 ELSE 2 END, variant");
const lessonCoverage = db.prepare("SELECT slot, COUNT(*) AS n FROM exercises WHERE lesson_id=? AND status='validated' GROUP BY slot");
const nextVariant = db.prepare('SELECT COALESCE(MAX(variant),-1)+1 AS n FROM exercises WHERE lesson_id=? AND slot=?');
const insertAttempt = db.prepare('INSERT INTO attempts(student_id,exercise_id,slot,answer,correct,independent,at) VALUES(?,?,?,?,?,?,?)');
const attemptTotals = db.prepare('SELECT COUNT(*) AS attempts, COALESCE(SUM(correct=0),0) AS wrong FROM attempts WHERE student_id=?');
const lessonAttemptTotals = db.prepare('SELECT COUNT(*) AS attempts, COALESCE(SUM(correct=0),0) AS wrong FROM attempts WHERE student_id=? AND exercise_id LIKE ?');
const wrongOnSlot = db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE student_id=? AND slot=? AND correct=0');
const lessonWrongOnSlot = db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE student_id=? AND exercise_id LIKE ? AND slot=? AND correct=0');
const independentCount = db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE student_id=? AND correct=1 AND independent=1');
const lessonIndependentCount = db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE student_id=? AND exercise_id LIKE ? AND correct=1 AND independent=1');
const bankCount = db.prepare("SELECT COUNT(*) AS n FROM exercises WHERE status='validated'");
const usageToday = db.prepare("SELECT COUNT(*) AS calls, COALESCE(SUM(total_tokens),0) AS tokens FROM ai_usage WHERE at >= ?");
const insertUsage = db.prepare('INSERT INTO ai_usage(at,model,input_tokens,output_tokens,total_tokens,status) VALUES(?,?,?,?,?,?)');

module.exports = {
  dbPath,
  ready() {},
  existingExerciseIds(ids) {
    if (!ids.length) return [];
    return db.prepare(`SELECT id FROM exercises WHERE id IN (${ids.map(()=>'?').join(',')})`).all(...ids).map(row=>row.id);
  },
  progress(id) { const row = readProgress.get(id); return row ? JSON.parse(row.data) : null; },
  saveProgress(id, value) { writeProgress.run(id, JSON.stringify(value)); },
  exercise(id) { const row = readExercise.get(id); return row ? JSON.parse(row.data) : null; },
  slot(lessonId, slot, seen, studentId) {
    const available=readSlot.all(lessonId, slot).map(row => JSON.parse(row.data)).filter(item => !seen.includes(item.id));
    if (!available.length) return null;
    let hash=0;
    for (const char of `${studentId||''}:${lessonId}:${slot}`) hash=(hash*31+char.charCodeAt(0))>>>0;
    return available[hash%available.length];
  },
  slotVariants(lessonId, slot) { return readSlot.all(lessonId,slot).map(row=>JSON.parse(row.data)); },
  lessonReady(lessonId) { const rows=lessonCoverage.all(lessonId); return rows.length===12 && rows.every(row=>row.n>=3); },
  nextVariant(lessonId, slot) { return nextVariant.get(lessonId, slot).n; },
  addExercise(value) { insertExercise.run(value.id, value.lessonId, value.slot, value.variant, value.source, value.status, JSON.stringify(value)); },
  addExercises(values) {
    db.exec('BEGIN');
    try { for (const value of values) insertExercise.run(value.id,value.lessonId,value.slot,value.variant,value.source,value.status,JSON.stringify(value)); db.exec('COMMIT'); }
    catch(error) { db.exec('ROLLBACK'); throw error; }
  },
  addAttempt(studentId, value) { insertAttempt.run(studentId, value.exerciseId, value.slot, value.answer, Number(value.correct), Number(value.independent), value.at); },
  saveAnswer(studentId, value, progressId, progressValue) {
    db.exec('BEGIN');
    try {
      insertAttempt.run(studentId, value.exerciseId, value.slot, value.answer, Number(value.correct), Number(value.independent), value.at);
      writeProgress.run(progressId, JSON.stringify(progressValue));
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
  },
  totals(id, lessonId) { return lessonId ? lessonAttemptTotals.get(id, `${lessonId}-%`) : attemptTotals.get(id); },
  wrongOnSlot(id, slot, lessonId) { return lessonId ? lessonWrongOnSlot.get(id, `${lessonId}-%`, slot).n : wrongOnSlot.get(id, slot).n; },
  independentCount(id, lessonId) { return lessonId ? lessonIndependentCount.get(id, `${lessonId}-%`).n : independentCount.get(id).n; },
  bankCount() { return bankCount.get().n; },
  usageSince(iso) { return usageToday.get(iso); },
  addUsage(value) { insertUsage.run(value.at, value.model, value.inputTokens, value.outputTokens, value.totalTokens, value.status); }
};
}
