const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mathhub-test-'));
process.env.MATHHUB_DB_PATH = path.join(dir, 'mathhub.sqlite');
const engine = require('../engine');
const storage = require('../storage');
const provider = require('../provider').createProvider();
const math = require('../math-expression');

test('workbook import and manuscript grounding', async() => {
  await engine.ready();
  assert.equal(engine.curriculum.chapters.length, 24);
  assert.equal(engine.curriculum.chapters.reduce((sum, c) => sum + c.lessons.length, 0), 287);
  assert.match(engine.lesson.manuscript, /otte lige store stykker/);
  assert.match(engine.lessonDetail('HF-MAT-C-02-02').manuscript, /brøk/i);
  assert.equal((await storage.exercise('HF-MAT-C-02-01-7-100')).source, 'assistant-seed');
});

test('saved example phase resumes at practice without credit', async() => {
  const id = 'old-example-student';
  const previous = await engine.view(id);
  await storage.saveProgress(id, { ...previous.progress, phase: 'example', index: 0, assignedId: null, seen: [], completed: [], hints: [], feedback: null, videoWatched: false });
  const resumed = await engine.view(id);
  assert.equal(resumed.progress.phase, 'practice');
  assert.equal(resumed.progress.completed.length, 0);
  assert.equal(resumed.progress.videoWatched, false);
  assert.ok(resumed.exercise);
});

test('full lesson, replacement, independent evidence and SQLite reuse', async() => {
  const id = 'test-student-01';
  let page = await engine.view(id);
  assert.equal(page.progress.phase, 'video');
  assert.equal(page.progress.videoWatched, false);
  page = await engine.advance(id);
    assert.equal(page.progress.phase, 'practice');
  assert.equal(page.exercise.answer, undefined);
  const first = page.exercise.id;
  page = await engine.check(id, { exerciseId: first, answer: '8/1' });
  assert.equal(page.progress.feedback.correct, false);
  assert.equal(page.progress.feedback.answer, '8/1');
  assert.match(page.progress.feedback.text, /byttet tæller og nævner/);
  assert.equal((await engine.view(id)).progress.feedback.answer, '8/1');
  page = await engine.next(id);
  assert.equal(page.progress.index, 0);
  assert.notEqual(page.exercise.id, first);
  assert.notEqual(page.exercise.visual.parts, 8);
  const shownHint = await engine.hint(id);
  assert.equal(shownHint.hintCount, 1);
  page = await engine.view(id);
  assert.equal(page.progress.activeHint, shownHint.hint);
  assert.equal((await engine.view(id)).progress.activeHint, shownHint.hint);
  for (let slot = 0; slot < 12; slot++) {
    const expected = await storage.exercise(page.exercise.id);
    assert.equal(engine.validate(expected).answer, expected.answer);
    if (slot === 3) assert.equal(page.exercise.input, 'interactive');
    if (slot === 7) assert.equal(page.exercise.visual.kind, 'iconGrid');
    if (slot === 7) {
      const oldTitle = page.exercise.title;
      page = await engine.check(id, { exerciseId: page.exercise.id, answer: '99/1' });
      page = await engine.next(id);
      assert.equal(page.progress.index, 7);
      assert.notEqual(page.exercise.title, oldTitle);
      assert.equal(page.exercise.source, 'assistant-seed');
    }
    if (slot === 10) {
      page = await engine.check(id, { exerciseId: page.exercise.id, answer: '999/1' });
      assert.equal(page.progress.feedback.correct, false);
      page = await engine.next(id);
    }
    const current = await storage.exercise(page.exercise.id);
    page = await engine.check(id, { exerciseId: page.exercise.id, answer: current.answer });
    assert.equal(page.progress.feedback.correct, true);
    assert.equal(page.progress.feedback.answer, current.answer);
    assert.equal(page.progress.feedback.solution, current.solution);
    page = await engine.next(id);
    assert.equal(page.progress.activeHint, null);
    if (slot === 7) assert.equal(page.progress.phase, 'understanding');
    if (slot === 9) assert.equal(page.progress.phase, 'independent');
  }
  assert.equal(page.progress.phase, 'done');
  assert.equal(page.progress.completed.length, 12);
  assert.equal(page.progress.wrong, 3);
  assert.equal(page.progress.independentSuccess, 1);
  assert.equal((await engine.view(id)).progress.completed.length, 12);
  assert.equal((await storage.totals(id)).attempts, 15);
  const another = await engine.advance('test-student-02');
  assert.equal(another.progress.phase, 'practice');
  assert.equal((await storage.exercise(another.exercise.id)).lessonId,'HF-MAT-C-02-01');
  assert.ok(await storage.exercise(first));
  assert.ok(fs.existsSync(engine.dbPath));
});

test('math and visual validation', async() => {
  const draft = provider.authorExercise({ lesson: engine.lesson, slot: 0, variant: 0 });
  assert.throws(() => engine.validate({ ...draft, answer: '2/8' }), /Visual and answer disagree/);
  const whole = provider.authorExercise({ lesson: engine.lesson, slot: 4, variant: 0 });
  assert.throws(() => engine.validate({ ...whole, visual: { ...whole.visual, filled: 1 } }), /Whole model/);
  assert.equal(engine.grade(draft, '2/16'), true);
  assert.equal(engine.grade(draft, '0,125'), false);
  const interactive = provider.authorExercise({ lesson: engine.lesson, slot: 3, variant: 0 });
  assert.throws(() => engine.validate({ ...interactive, values: { numerator: 100 } }), /Invalid interactive model/);
});

test('calculator and answer checking use exact expressions', async() => {
  assert.equal(math.evaluate('1/2 + 1/4').fraction, '3/4');
  assert.equal(math.evaluate('0,5 + 0,25').fraction, '3/4');
  assert.equal(math.evaluate('(1/2)^-2').fraction, '4');
  assert.equal(math.evaluate('-2^2').fraction, '-4');
  assert.throws(() => math.evaluate('3/(2-2)'), /Division med nul/);
  assert.throws(() => math.evaluate('process.exit()'), /tegn/);
  const id = 'expression-test-01';
  let page = await engine.advance(id);
  await assert.rejects(engine.check(id,{exerciseId:page.exercise.id,answer:'1/0'}), /Division med nul/);
  assert.equal((await storage.totals(id)).attempts, 0);
  const [numerator,denominator]=(await storage.exercise(page.exercise.id)).answer.split('/').map(Number);
  page = await engine.check(id,{exerciseId:page.exercise.id,answer:`${numerator}/${2*denominator} + ${numerator}/${2*denominator}`});
  assert.equal(page.progress.feedback.correct, true);
  page = await engine.next(id);
  const expected = (await storage.exercise(page.exercise.id)).answer;
  page = await engine.check(id,{exerciseId:page.exercise.id,answer:`${expected}+0`});
  assert.equal(page.progress.feedback.correct, true);
});

test('reviewed AI candidate is stored without invoking a model', async() => {
  const candidate = { ...provider.authorExercise({ lesson: engine.lesson, slot: 7, variant: 20 }), source: 'ai', status: 'candidate' };
  await assert.rejects(engine.importReviewed(candidate, ''), /Reviewer name required/);
  const id = await engine.importReviewed(candidate, 'reviewer');
  assert.equal((await storage.exercise(id)).reviewedBy, 'reviewer');
  await assert.rejects(engine.importReviewed(candidate, 'reviewer'), /already exists/);
});

test('repeat mistakes trigger more focused teaching', async() => {
  const id = 'test-student-03';
  let page = await engine.advance(id);
  page = await engine.check(id, { exerciseId: page.exercise.id, answer: '99/1' });
  page = await engine.next(id);
  page = await engine.check(id, { exerciseId: page.exercise.id, answer: '99/1' });
  assert.match(page.progress.feedback.text, /Tag det trin for trin/);
  assert.equal(page.progress.completed.length, 0);
});

test('second fraction lesson keeps separate progress, checks required form and reuses replacements', async() => {
  const lessonId='HF-MAT-C-02-02', id='second-student-01';
  const second=engine.lessonDetail(lessonId);
  assert.match(second.manuscript,/to fjerdedele er lig med en halv/i);
  let page=await engine.view(id,lessonId);
  assert.equal(page.progress.phase,'video');
  assert.equal(page.lessonProgress['HF-MAT-C-02-01'].completed,0);
  page=await engine.advance(id,lessonId);
  const original=page.exercise.id;
  const firstAnswer=(await storage.exercise(original)).answer;
  assert.equal(firstAnswer,'1/2');
  page=await engine.check(id,{lessonId,exerciseId:original,answer:'2/4'});
  assert.equal(page.progress.feedback.correct,false);
  assert.match(page.progress.feedback.text,/værdien er rigtig.*forkortet/i);
  page=await engine.next(id,lessonId);
  assert.equal(page.progress.index,0);
  assert.notEqual(page.exercise.id,original);
  assert.equal(page.exercise.objective,'visualSimplify');
  const replacement=page.exercise.id;
  for(let slot=0;slot<12;slot++){
    const exercise=await storage.exercise(page.exercise.id);
    assert.equal(engine.validate(exercise).answer,exercise.answer);
    if(slot===1){
      assert.equal(engine.grade(exercise,'2/3'),false);
      assert.equal(engine.grade(exercise,exercise.answer),true);
    }
    page=await engine.check(id,{lessonId,exerciseId:exercise.id,answer:exercise.answer});
    assert.equal(page.progress.feedback.correct,true);
    page=await engine.next(id,lessonId);
  }
  assert.equal(page.progress.phase,'done');
  assert.equal(page.progress.completed.length,12);
  assert.equal(page.progress.independentSuccess,2);
  assert.equal(page.lessonProgress[lessonId].phase,'done');
  const firstLesson=await engine.view(id);
  assert.equal(firstLesson.progress.phase,'video');
  assert.equal(firstLesson.progress.attempts,0);
  assert.equal(firstLesson.lessonProgress[lessonId].completed,12);
  const another=await engine.advance('second-student-02',lessonId);
  assert.equal((await storage.exercise(another.exercise.id)).lessonId,lessonId);
  assert.ok((await storage.exercise(another.exercise.id)).variant<3);
  const distributed=new Set();
  for(let i=0;i<9;i++){
    const studentId=`varied-student-${i}`;
    distributed.add((await engine.advance(studentId,lessonId)).exercise.id);
  }
  assert.ok(distributed.size>1);
  assert.ok(await storage.exercise(replacement));
});

test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
