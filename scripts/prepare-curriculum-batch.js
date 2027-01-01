#!/usr/bin/env node
// Bounded chapter authoring in an isolated SQLite bank. Reporting is read-only.
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const curriculum = require('../data/curriculum.json');
const { audit } = require('./audit-qwen-coverage');
const { review } = require('./review-curriculum-drafts');

function parse(args) {
  const options = { db: [], generate: false, summary: false, maxLessons: 2 };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--generate') options.generate = true;
    else if (arg === '--summary') options.summary = true;
    else if (['--chapter', '--db', '--max-lessons', '--output'].includes(arg) && args[i + 1]) {
      const value = args[++i];
      if (arg === '--db') options.db.push(path.resolve(value));
      else if (arg === '--max-lessons') options.maxLessons = Number(value);
      else options[arg.slice(2)] = value;
    } else throw Error(`Unknown or incomplete option: ${arg}`);
  }
  if (options.chapter && !curriculum.chapters.some(item => item.id === options.chapter)) throw Error('Unknown chapter');
  if (!Number.isInteger(options.maxLessons) || options.maxLessons < 1 || options.maxLessons > 8) throw Error('--max-lessons must be 1..8');
  return options;
}

function bankAudit(files) {
  if (files.length && !process.env.MATHHUB_DB_PATH) {
    process.env.MATHHUB_STORAGE = 'sqlite';
    process.env.MATHHUB_DB_PATH = ':memory:';
  }
  const databases = files.map(file => {
    if (!fs.existsSync(file)) throw Error(`Database not found: ${file}`);
    const db = new DatabaseSync(file, { readOnly: true });
    return { db, query: db.prepare("SELECT data FROM exercises WHERE lesson_id=? AND slot=? AND status='validated'") };
  });
  try {
    const variants = (id, slot) => databases.flatMap(({ query }) => query.all(id, slot).map(row => JSON.parse(row.data)));
    const report = audit(variants);
    const practiceSignals = new Map();
    if (files.length) {
      const { validate } = require('../chapter1');
      for (const lesson of report.lessons.filter(row => row.status === 'stored-tasks-validated')) {
        const inputs = {};
        for (let slot = 0; slot < 8; slot++) {
          const item = variants(lesson.id, slot).find(candidate => {
            if (candidate.source !== 'ai' || candidate.model !== 'qwen3.8-flash') return false;
            try { validate(candidate); return true; } catch { return false; }
          });
          inputs[item.input] = (inputs[item.input] || 0) + 1;
        }
        practiceSignals.set(lesson.id, {
          inputs,
          flags: (inputs.choice || 0) >= 5 ? ['practice-choice-heavy'] : []
        });
      }
    }
    report.practiceSignals = practiceSignals;
    return report;
  } finally { for (const { db } of databases) db.close(); }
}

function chapterReport(chapterId, files = []) {
  const bank = bankAudit(files);
  const drafts = review();
  const draftDirectory = process.env.MATHHUB_DRAFT_DIR || path.join(__dirname, '..', 'docs', 'curriculum-drafts');
  const chapters = curriculum.chapters.filter(item => !chapterId || item.id === chapterId);
  const lessonRows = new Map(bank.lessons.map(row => [row.id, !files.length && row.qwenContract
    ? { ...row, status: 'bank-not-checked', validatedQwenSlots: null } : row]));
  const draftRows = new Map(drafts.chapters.map(row => [row.id, row]));
  const rows = chapters.map(chapter => {
    const lessons = chapter.lessons.map(lesson => lessonRows.get(lesson.id));
    const draft = draftRows.get(chapter.id);
    const groups = new Map();
    if (draft.status === 'draft-unreviewed') {
      const byId = new Map(JSON.parse(fs.readFileSync(path.join(draftDirectory, `${chapter.id}.json`), 'utf8')).lessons.map(row => [row.id, row]));
      for (const lesson of chapter.lessons) {
        if (lessonRows.get(lesson.id).status !== 'curriculum-only') continue;
        const row = byId.get(lesson.id);
        const profile = `${row.input} · ${row.check} · ${row.visual}`;
        if (!groups.has(profile)) groups.set(profile, []);
        groups.get(profile).push(lesson.id);
      }
    }
    return {
      id: chapter.id, title: chapter.title, lessons: lessons.length,
      draft: draft.status, draftFlags: draft.reviewFlags || 0,
      qwenContracts: lessons.filter(row => row.qwenContract).length,
      checkedBanks: files.length ? lessons.filter(row => row.status === 'stored-tasks-validated').length : null,
      otherEngines: lessons.filter(row => row.status === 'other-engine').length,
      missingContracts: lessons.filter(row => row.status === 'curriculum-only').length,
      nextGroups: [...groups].map(([profile, lessonIds]) => ({ profile, count: lessonIds.length, lessonIds })).sort((a, b) => b.count - a.count),
      choiceHeavyBanks: lessons.filter(row => bank.practiceSignals.get(row.id)?.flags.includes('practice-choice-heavy')).length,
      lessonStatus: lessons.map(row => ({ id: row.id, status: row.status, checkedSlots: row.validatedQwenSlots,
        ...(bank.practiceSignals.has(row.id) ? { practice: bank.practiceSignals.get(row.id) } : {}) }))
    };
  });
  return {
    summary: {
      chapters: rows.length, lessons: rows.reduce((total, row) => total + row.lessons, 0),
      completeDrafts: rows.filter(row => row.draft === 'draft-unreviewed').length,
      qwenContracts: rows.reduce((total, row) => total + row.qwenContracts, 0),
      bankFiles: files.length,
      checkedBanks: files.length ? rows.reduce((total, row) => total + row.checkedBanks, 0) : null,
      choiceHeavyBanks: files.length ? rows.reduce((total, row) => total + row.choiceHeavyBanks, 0) : null,
      missingContracts: rows.reduce((total, row) => total + row.missingContracts, 0)
    },
    note: 'Drafts are unreviewed plans. Without --db, bank coverage is not checked. A checked bank means 12 stored Qwen-labeled slots passed code validation; it does not prove a live call or a student browser review.',
    chapters: rows
  };
}

function generationGuards(options) {
  if (!options.chapter || options.db.length !== 1) throw Error('Generation needs one --chapter and one --db');
  if (process.env.MATHHUB_AI_AUTHORING !== '1' || process.env.MATHHUB_STORAGE !== 'sqlite') throw Error('Generation requires MATHHUB_AI_AUTHORING=1 and MATHHUB_STORAGE=sqlite');
  if (!(process.env.qwen_apikey || process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY)) throw Error('Qwen key unavailable');
  const allowedRoot = path.resolve(__dirname, '..', 'scratch');
  if (!options.db[0].startsWith(`${allowedRoot}${path.sep}`)) throw Error('Generation database must be inside scratch/');
}

async function generateChapter(options) {
  generationGuards(options);
  process.env.MATHHUB_DB_PATH = options.db[0];
  const storage = require('../storage');
  const chapter = require('../chapter1');
  const engine = require('../engine');
  const before = chapterReport(options.chapter, fs.existsSync(options.db[0]) ? options.db : []);
  const missing = before.chapters[0].lessonStatus.filter(row => row.status === 'qwen-contract-no-complete-bank');
  const results = [];
  for (const row of missing.slice(0, options.maxLessons)) {
    const existing = await Promise.all(Array.from({ length: 12 }, (_, slot) => storage.slotVariants(row.id, slot)));
    if (existing.some(items => items.length)) {
      results.push({ id: row.id, status: existing.every(items => items.length) ? 'existing-bank-not-qwen-validated' : 'partial-bank-needs-repair' });
      continue;
    }
    const today = `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;
    const calls = storage.usageSince(today).calls;
    const limit = Number(process.env.MATHHUB_CHAPTER_MAX_CALLS_PER_DAY || 24);
    if (calls + 3 > limit) { results.push({ id: row.id, status: 'budget-stop', calls, limit }); break; }
    try {
      await chapter.ensureLesson(engine.lessonDetail(row.id));
      const checked = chapterReport(options.chapter, options.db).chapters[0].lessonStatus.find(item => item.id === row.id);
      results.push({ id: row.id, status: checked.status, checkedSlots: checked.checkedSlots });
    } catch (error) {
      results.push({ id: row.id, status: 'failed', reason: String(error.message).slice(0, 240) });
      if (/budget/i.test(error.message)) break;
    }
  }
  return results;
}

async function main(args = process.argv.slice(2)) {
  const options = parse(args);
  const generation = options.generate ? await generateChapter(options) : [];
  const report = chapterReport(options.chapter, options.db);
  const result = options.summary
    ? { summary: report.summary, note: report.note, chapters: report.chapters.map(({ lessonStatus, ...row }) => row), generation }
    : { ...report, generation };
  if (options.output) {
    const file = path.resolve(options.output);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${JSON.stringify(result, null, 2)}\n`);
  }
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  if (generation.some(item => item.status === 'failed')) process.exitCode = 1;
  return result;
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { parse, chapterReport, generationGuards, generateChapter, main };
