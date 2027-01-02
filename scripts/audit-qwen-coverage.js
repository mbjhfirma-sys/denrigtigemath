#!/usr/bin/env node
// Read-only curriculum coverage report. A saved model label is not proof of a live API call.
const fs = require('node:fs');
const path = require('node:path');
const curriculum = require('../data/curriculum.json');
const qwenLessons = require('../qwen-lessons');
const fractions = require('../fraction-local');

const lessonRows = curriculum.chapters.flatMap(section => section.lessons.map(lesson => ({
  id: lesson.id,
  chapter: section.title,
  title: lesson.title,
  manuscript: Boolean(lesson.manuscript?.trim() && lesson.objectives?.trim()),
  qwenContract: qwenLessons.includes(lesson.id),
  otherEngine: fractions.ids.includes(lesson.id) || ['HF-MAT-C-02-01', 'HF-MAT-C-02-02'].includes(lesson.id)
})));

function audit(variants = () => []) {
  let validate;
  const lessons = lessonRows.map(row => {
    let checked = 0;
    let invalid = 0;
    if (row.qwenContract) for (let slot = 0; slot < 12; slot++) {
      const candidates = variants(row.id, slot).filter(item => item.source === 'ai' && item.model === 'qwen3.8-flash');
      if (candidates.some(item => {
        try { validate ||= require('../chapter1').validate; validate(item); return true; }
        catch { invalid++; return false; }
      })) checked++;
    }
    return { ...row, validatedQwenSlots: checked, invalidCandidates: invalid,
      status: row.qwenContract ? (checked === 12 ? 'stored-tasks-validated' : 'qwen-contract-no-complete-bank')
        : row.otherEngine ? 'other-engine' : 'curriculum-only' };
  });
  const count = status => lessons.filter(item => item.status === status).length;
  return { summary: {
    curriculum: lessons.length,
    manuscripts: lessons.filter(item => item.manuscript).length,
    qwenContracts: lessons.filter(item => item.qwenContract).length,
    storedQwenTasksValidated: count('stored-tasks-validated'),
    otherEngine: count('other-engine'),
    curriculumOnly: count('curriculum-only'),
    liveQwenCallsProven: 0
  }, note: 'Stored tasks and model labels do not establish that a live Qwen API call occurred. This report never claims live verification.', lessons };
}

if (require.main === module) {
  let variants = () => [];
  const fileArgs = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
  if (fileArgs.length) {
    const { DatabaseSync } = require('node:sqlite');
    const queries = fileArgs.map(arg => {
      const file = path.resolve(arg);
      if (!fs.existsSync(file)) { console.error(`Database not found: ${file}`); process.exit(1); }
      const db = new DatabaseSync(file, { readOnly: true });
      return db.prepare("SELECT data FROM exercises WHERE lesson_id=? AND slot=? AND status='validated'");
    });
    variants = (id, slot) => queries.flatMap(query => query.all(id, slot).map(row => JSON.parse(row.data)));
  }
  const report = audit(variants);
  process.stdout.write(`${JSON.stringify(process.argv.includes('--summary') ? report.summary : report, null, 2)}\n`);
}

module.exports = { audit, lessonRows };
