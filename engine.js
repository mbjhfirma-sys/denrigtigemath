const fs = require('node:fs');
const path = require('node:path');
const { createProvider, MODES, MODES_BY_LESSON } = require('./provider');
const secondLesson = require('./lesson02');
const generatedExercise = require('./generated_exercise');
const localFractions = require('./fraction-local');
const chapter1 = require('./chapter1');
const storage = require('./storage');
const MathhubMath = require('./math-expression');

const lessonId = 'HF-MAT-C-02-01';
const phaseSlots = { practice: [0, 8], understanding: [8, 10], independent: [10, 12] };
const acceptedKinds = new Set(['fractionCircle', 'fractionBar', 'fractionBars', 'fractionSymbol', 'numberLine', 'fractionCircleInteractive', 'iconGrid', 'compareBars', 'addBars']);
const provider = createProvider();
const fullFractions = process.env.MATHHUB_LOCAL_FRACTIONS === '1';
const curriculum = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/curriculum.json'), 'utf8'));
const lesson = curriculum.chapters.flatMap(c => c.lessons).find(l => l.id === lessonId);
const lessons = Object.fromEntries(curriculum.chapters.flatMap(c => c.lessons).filter(l => chapter1.ids.includes(l.id) || MODES_BY_LESSON[l.id] || l.id === generatedExercise.lessonId || (fullFractions && localFractions.ids.includes(l.id))).map(l => [l.id,l]));
const isReady = async id => Boolean(lessons[id] && (id !== generatedExercise.lessonId || fullFractions || await storage.lessonReady(id)));
const progressKey = (id, selectedLessonId) => selectedLessonId === lessonId ? id : `${id}:${selectedLessonId}`;
const notesKey = id => `notes:${id}`;
async function notes(id) {
  if (!/^[a-zA-Z0-9-]{8,80}$/.test(id || '')) fail('Invalid demo identity');
  await ready();
  return (await storage.progress(notesKey(id))) || {};
}
async function saveNote(id, body) {
  const all = await notes(id);
  const { exerciseId, lessonId: noteLessonId, text } = body || {};
  if (typeof exerciseId !== 'string' || !/^HF-MAT-C-\d{2}-\d{2}-\d+-\d+$/.test(exerciseId) || typeof text !== 'string' || text.length > 10000 || noteLessonId !== exerciseId.slice(0, 14)) fail('Ugyldig note.');
  const exercise = await storage.exercise(exerciseId);
  if (!exercise || exercise.lessonId !== noteLessonId) fail('Opgaven findes ikke.',404);
  if (text.trim()) all[exerciseId] = { exerciseId, lessonId: noteLessonId, title: exercise.title, prompt: exercise.prompt, text, updatedAt: new Date().toISOString() };
  else delete all[exerciseId];
  await storage.saveProgress(notesKey(id), all);
  return { notes: all };
}
async function readyLesson(selectedLessonId) { const found=lessons[selectedLessonId]; if (!await isReady(selectedLessonId)) fail('Lesson is not ready',404); return found; }
function fail(message, status = 400) { const error = new Error(message); error.status = status; throw error; }
function isInt(n) { return Number.isInteger(n) && Number.isFinite(n); }
function validate(draft) {
  if (chapter1.ids.includes(draft?.lessonId)) return chapter1.validate(draft);
  if (fullFractions && localFractions.ids.includes(draft?.lessonId) && draft.source === 'local-demo') return localFractions.validate(draft);
  if (draft?.lessonId === generatedExercise.lessonId) return generatedExercise.validate(draft);
  if (!draft || !MODES_BY_LESSON[draft.lessonId]?.[draft.slot] || draft.objective !== MODES_BY_LESSON[draft.lessonId][draft.slot]) fail('Invalid lesson or objective');
  if (!['choice', 'number', 'fraction', 'interactive'].includes(draft.input) || typeof draft.prompt !== 'string' || draft.prompt.length < 12 || draft.prompt.length > 1000 || typeof draft.title !== 'string' || draft.title.length > 120 || typeof draft.answer !== 'string' || !acceptedKinds.has(draft.visual?.kind)) fail('Invalid exercise structure');
  const v = draft.visual;
  if (v.kind === 'fractionCircle' || v.kind === 'fractionBar' || v.kind === 'fractionBars' || v.kind === 'iconGrid') {
    if (!isInt(v.parts) || v.parts < 2 || v.parts > 12 || !isInt(v.filled) || v.filled < 0 || v.filled > (v.kind === 'fractionBars' ? v.parts * 2 : v.parts)) fail('Invalid visual quantity');
  }
  if (v.kind === 'iconGrid' && !['music','study','fitness','travel'].includes(v.icon)) fail('Invalid illustration');
  if (v.kind === 'fractionCircleInteractive' && (!isInt(v.parts) || v.parts < 2 || v.parts > 12 || !isInt(draft.values?.numerator) || draft.values.numerator < 0 || draft.values.numerator > v.parts)) fail('Invalid interactive model');
  if (v.kind === 'fractionSymbol' && (!isInt(v.numerator) || !isInt(v.denominator) || v.numerator < 0 || v.numerator > 100 || v.denominator < 0 || v.denominator > (draft.lessonId === lessonId ? 12 : 100))) fail('Invalid fraction symbol');
  if (v.kind === 'numberLine' && (!isInt(v.parts) || v.parts < 2 || v.parts > 12 || !isInt(v.point) || v.point < 0 || v.point > v.parts * 2)) fail('Invalid number line');
  if (v.kind === 'compareBars' && (![v.partsA,v.partsB,v.filledA,v.filledB].every(isInt) || v.partsA < 2 || v.partsA > 12 || v.partsB < 2 || v.partsB > 12 || v.filledA < 0 || v.filledA > v.partsA || v.filledB < 0 || v.filledB > v.partsB)) fail('Invalid comparison visual');
  if (v.kind === 'addBars' && (![v.partsA,v.partsB,v.filledA,v.filledB].every(isInt) || v.partsA < 2 || v.partsA > 12 || v.partsB < 2 || v.partsB > 12 || v.filledA < 0 || v.filledA > v.partsA || v.filledB < 0 || v.filledB > v.partsB)) fail('Invalid addition visual');
  if (draft.input === 'choice' && (!Array.isArray(draft.options) || draft.options.length < 2 || draft.options.length > 4 || draft.options.some(o => typeof o !== 'string' || o.length > 150) || !draft.options.includes(draft.answer) || new Set(draft.options).size !== draft.options.length)) fail('Invalid answer options');
  if (draft.lessonId === 'HF-MAT-C-02-02') return secondLesson.validate(draft, fail);
  if ((draft.objective === 'numerator' || draft.objective === 'denominator' || draft.objective === 'zero') && v.kind !== 'fractionSymbol') fail('Wrong visual for concept');
  if (draft.objective === 'construct' && (v.kind !== 'fractionCircleInteractive' || draft.input !== 'interactive')) fail('Wrong interactive specification');
  if (draft.objective === 'whole' && (v.filled !== v.parts || draft.input !== 'number')) fail('Whole model does not show one whole');
  if (draft.objective === 'improper' && (v.kind !== 'fractionBars' || v.filled <= v.parts)) fail('Improper model does not exceed one whole');
  if (draft.objective === 'remaining' && (v.filled >= v.parts || v.kind !== 'fractionBar')) fail('Remaining model has no remaining part');
  if (draft.objective === 'zero' && (v.denominator !== 0 || v.numerator === 0)) fail('Zero denominator concept is inconsistent');
  if ((draft.objective === 'numberLine' || draft.objective === 'independentNumberLine') && v.kind !== 'numberLine') fail('Wrong number line model');
  const expected = (() => {
    switch (draft.objective) {
      case 'model': case 'story': case 'independentModel': return `${v.filled}/${v.parts}`;
      case 'construct': return `${draft.values.numerator}/${v.parts}`;
      case 'numerator': return String(v.numerator);
      case 'denominator': return String(v.denominator);
      case 'whole': return '1';
      case 'improper': return `${v.filled}/${v.parts}`;
      case 'numberLine': case 'independentNumberLine': return `${v.point}/${v.parts}`;
      case 'remaining': return `${v.parts-v.filled}/${v.parts}`;
      case 'reason': return 'Delene skal være lige store';
      case 'zero': return `Intet tal ganget med 0 giver ${v.numerator}`;
    }
  })();
  if (draft.answer !== expected) fail('Visual and answer disagree');
  return draft;
}
let initialization;
function ready() {
  if (!initialization) initialization=(async()=>{
    await storage.ready();
    const seeds=[];
    for (const candidate of JSON.parse(fs.readFileSync(path.join(__dirname, 'data/assistant_candidates.json'), 'utf8'))) seeds.push(validate(candidate));
    for (const readyId of ['HF-MAT-C-02-02']) for (let slot=0; slot<12; slot++) for (let variant=0; variant<3; variant++) {
      seeds.push(validate(provider.authorExercise({lesson:lessons[readyId],slot,variant})));
    }
    if (fullFractions) for (const readyId of localFractions.ids) for (let slot=0; slot<12; slot++) for (let variant=0; variant<3; variant++) {
      seeds.push(validate(localFractions.author({lesson:lessons[readyId],slot,variant})));
    }
    const existing=new Set(await storage.existingExerciseIds(seeds.map(item=>item.id)));
    const missing=seeds.filter(item=>!existing.has(item.id));
    if (missing.length) await storage.addExercises(missing);
  })();
  return initialization;
}
function newStudent() { return { phase: 'video', index: 0, assignedId: null, seen: [], completed: [], hints: [], feedback: null, videoWatched: false, lastOpened: new Date().toISOString() }; }
async function student(id, selectedLessonId = lessonId) {
  if (!/^[a-zA-Z0-9-]{8,80}$/.test(id || '')) fail('Invalid demo identity');
  await ready();
  await readyLesson(selectedLessonId);
  const key = progressKey(id, selectedLessonId);
  const saved = await storage.progress(key);
  if (saved) {
    if (saved.phase === 'example') {
      saved.phase = 'practice';
      saved.index = 0;
      await storage.saveProgress(key, saved);
    }
    return saved;
  }
  const fresh = newStudent(); await storage.saveProgress(key, fresh); return fresh;
}
function publicExercise(e) {
  if (!e) return null;
  const { id, title, prompt, input, options, visual, objective, difficulty, source, answerRule } = e;
  return { id, title:chapter1.ids.includes(e.lessonId)?chapter1.studentTitle(e):title, prompt:chapter1.ids.includes(e.lessonId)?chapter1.studentPrompt(e):prompt, input, options, visual:chapter1.ids.includes(e.lessonId)?chapter1.studentVisual(e):visual, objective, difficulty, source, answerRule };
}
async function assign(s, selectedLessonId, studentId) {
  if (!phaseSlots[s.phase] || s.assignedId) return false;
  let e = chapter1.ids.includes(selectedLessonId)
    ? await chapter1.pick(selectedLessonId, s.index, s.seen, studentId)
    : await storage.slot(selectedLessonId, s.index, s.seen, studentId);
  if (!e && chapter1.ids.includes(selectedLessonId)) {
    const last=s.seen.length?await storage.exercise(s.seen[s.seen.length-1]):null;
    await chapter1.ensureReplacement(await readyLesson(selectedLessonId), s.index, last?.slot===s.index?last.objective:undefined,last?.slot===s.index?last.id:undefined);
    e = await chapter1.pick(selectedLessonId, s.index, s.seen, studentId);
  }
  if (!e) {
    if (selectedLessonId === generatedExercise.lessonId && !fullFractions) fail('Der mangler en ny valideret opgave i banken. Prøv igen senere.',503);
    const variant = await storage.nextVariant(selectedLessonId, s.index);
    e = validate(fullFractions && localFractions.ids.includes(selectedLessonId)
      ? localFractions.author({lesson:await readyLesson(selectedLessonId),slot:s.index,variant})
      : provider.authorExercise({ lesson:await readyLesson(selectedLessonId), slot: s.index, variant }));
    await storage.addExercise(e);
  }
  s.assignedId = e.id;
  s.seen.push(e.id);
  return true;
}
async function view(id, selectedLessonId = lessonId, currentState) {
  await ready();
  const selectedLesson = await readyLesson(selectedLessonId);
  if (chapter1.ids.includes(selectedLessonId)) {
    try { await chapter1.ensureLesson(selectedLesson); }
    catch (error) { console.warn('Chapter generation failed:',error.message); fail('Lektionen kunne ikke forberedes lige nu. Prøv igen om lidt.',503); }
  }
  const s = currentState || await student(id, selectedLessonId);
  if (await assign(s, selectedLessonId, id)) await storage.saveProgress(progressKey(id, selectedLessonId), s);
  const [active, totals, progressEntries, independentSuccess, bankCount, generatedReady] = await Promise.all([
    storage.exercise(s.assignedId),
    storage.totals(id, selectedLessonId),
    Promise.all(Object.keys(lessons).map(async key => {
    const saved = key === selectedLessonId ? s : await storage.progress(progressKey(id,key));
    return [key,{ phase:saved?.phase||'video', completed:saved?.completed.length||0 }];
    })),
    storage.independentCount(id,selectedLessonId),
    storage.bankCount(),
    fullFractions ? Promise.resolve(true) : storage.lessonReady(generatedExercise.lessonId)
  ]);
  const lessonProgress = Object.fromEntries(progressEntries);
  const activeHint = active && s.hints.some(h => h.exerciseId === active.id) ? active.hint : null;
  const chapters = curriculum.chapters.map(c => ({ id: c.id, number: c.number, title: c.title, lessons: c.lessons.map(l => ({ id: l.id, title: l.title, objectives: l.objectives, video: l.video, ready: Boolean(lessons[l.id] && (l.id !== generatedExercise.lessonId || generatedReady)) })) }));
  return { curriculum: { course: curriculum.course, chapters }, lesson: { id: selectedLesson.id, title: selectedLesson.title, objectives: selectedLesson.objectives, manuscript: selectedLesson.manuscript, video: selectedLesson.video }, lessonProgress, progress: { phase: s.phase, index: s.index, completed: s.completed, attempts: totals.attempts, wrong: totals.wrong, independentSuccess, hintCount: s.hints.length, activeHint, videoWatched: s.videoWatched, feedback: s.feedback }, exercise: publicExercise(active), bank: { validated: bankCount, source: selectedLessonId === generatedExercise.lessonId || chapter1.ids.includes(selectedLessonId) ? 'ai' : provider.name } };
}
async function importReviewed(draft, reviewer) {
  if (typeof reviewer !== 'string' || reviewer.trim().length < 2) fail('Reviewer name required');
  if (draft.source !== 'ai' || !Number.isInteger(draft.variant) || draft.variant < 0 || draft.variant > 10000) fail('Invalid AI candidate');
  const selectedLessonId = draft.lessonId || lessonId;
  await ready();
  await readyLesson(selectedLessonId);
  const id = `${selectedLessonId}-${draft.slot}-${draft.variant}`;
  if (await storage.exercise(id)) fail('Exercise ID already exists');
  const exercise = validate({ ...draft, id, status: 'validated', reviewedBy: reviewer.trim(), reviewedAt: new Date().toISOString() });
  await storage.addExercise(exercise);
  return exercise.id;
}
function lessonDetail(id) {
  const found = curriculum.chapters.flatMap(c => c.lessons).find(l => l.id === id);
  if (!found) fail('Lesson not found', 404);
  return found;
}
async function advance(id, selectedLessonId = lessonId) {
  const s = await student(id, selectedLessonId);
  if (s.feedback) fail('Finish the current feedback first');
  if (s.phase === 'video') { s.phase = 'practice'; s.index = 0; }
  else fail('Use answer progression');
  await storage.saveProgress(progressKey(id, selectedLessonId), s);
  return view(id, selectedLessonId, s);
}
async function hint(id, selectedLessonId = lessonId) {
  const s = await student(id, selectedLessonId);
  if (s.phase === 'independent') fail('Hints are unavailable during independent work');
  if (!phaseSlots[s.phase] || s.feedback) fail('No hint available');
  await assign(s, selectedLessonId, id);
  const e = await storage.exercise(s.assignedId);
  if (!s.hints.some(h => h.exerciseId === e.id)) s.hints.push({ exerciseId: e.id, at: new Date().toISOString() });
  await storage.saveProgress(progressKey(id, selectedLessonId), s);
  return { hint: e.hint, hintCount: s.hints.length };
}
function grade(e, answer) {
  if (e.input === 'choice') return String(answer).trim() === e.answer;
  if (e.input === 'graphPoint') { const match=String(answer).trim().match(/^(-?\d+)\s*;\s*(-?\d+)$/); return Boolean(match&&`${Number(match[1])};${Number(match[2])}`===e.answer); }
  if (e.answerRule === 'linearFunction') {
    try { return require('./linear-expression').equivalent(answer,e.answer); }
    catch { return false; }
  }
  if (e.answerRule === 'exponentialFunction') {
    try { return require('./exponential-expression').equivalent(answer,e.answer); }
    catch { return false; }
  }
  if (e.answerRule === 'polynomial') {
    try { return require('./polynomial').equivalent(answer,e.answer); }
    catch { return false; }
  }
  if (e.input === 'expression') {
    const written=String(answer).trim().toLowerCase().replace(/\s|\*/g,'');
    if (e.objective === 'simplify') return written === e.answer;
    const parse=value=>{const match=value.match(/^(\d*)x(?:\/(\d+))?$/);return match?mathCoefficient(match):null;};
    const mathCoefficient=match=>MathhubMath.evaluate(`${match[1]||1}/${match[2]||1}`).fraction;
    return parse(written)!==null && parse(written)===parse(e.answer);
  }
  if (e.answerRule === 'simplified' || e.answerRule === 'exactFraction') {
    const written = String(answer).trim().match(/^(\d+)\s*\/\s*(\d+)$/);
    return Boolean(written && `${Number(written[1])}/${Number(written[2])}` === e.answer);
  }
  if (e.input === 'fraction' && !/[\/÷]/.test(String(answer))) return false;
  if (e.input === 'interactive') {
    const match = String(answer).trim().match(/^(\d+)\/(\d+)$/);
    if (!match || Number(match[2]) !== e.visual.parts || Number(match[1]) > e.visual.parts) return false;
  }
  try { return MathhubMath.equivalent(answer,e.answer); }
  catch { return false; }
}
async function check(id, body) {
  const selectedLessonId = body.lessonId || lessonId;
  const s = await student(id, selectedLessonId);
  if (!phaseSlots[s.phase]) fail('No active exercise');
  await assign(s, selectedLessonId, id);
  if (s.feedback) fail('Answer already checked');
  if (body.exerciseId !== s.assignedId) fail('The active exercise has changed', 409);
  const e = await storage.exercise(s.assignedId);
  if (typeof body.answer !== 'string' || body.answer.length > (e.input==='choice'?500:120) || !body.answer.trim()) fail('Skriv et svar.');
  if (e.input === 'number' || e.input === 'fraction') {
    if (e.input === 'fraction' && !/[\/÷]/.test(body.answer)) fail('Skriv svaret som en brøk eller et udtryk med brøker.');
    try { MathhubMath.evaluate(body.answer); }
    catch (error) { fail(error.message); }
  }
  if (e.input === 'graphPoint') {const match=body.answer.trim().match(/^(-?\d+)\s*;\s*(-?\d+)$/);if(!match||Number(match[1])!==e.visual.x||Math.abs(Number(match[2]))>6) fail('Vælg et punkt på grafen.');}
  if (e.answerRule === 'linearFunction') {
    try { require('./linear-expression').parse(body.answer); }
    catch (error) { fail(error.message); }
  } else if (e.answerRule === 'exponentialFunction') {
    try { require('./exponential-expression').parse(body.answer); }
    catch (error) { fail(error.message); }
  } else if (e.answerRule === 'polynomial') {
    try { require('./polynomial').parse(body.answer); }
    catch (error) { fail(error.message); }
  } else if (e.input === 'expression' && !/^(\d*)\s*\*?\s*x\s*(?:\/\s*\d+)?$/i.test(body.answer.trim())) fail('Skriv udtrykket som en brøk med x, fx 2x/3.');
  const correct = grade(e, body.answer);
  const priorWrong = await storage.wrongOnSlot(id, s.index, selectedLessonId);
  const independent = s.phase === 'independent' && priorWrong === 0;
  const attempt = { exerciseId: e.id, slot: s.index, answer: body.answer, correct, independent, at: new Date().toISOString() };
  const support = !correct && priorWrong >= 1 ? ` Tag det trin for trin: ${e.hint} Brug hintet og prøv den nye opgave i dit eget tempo.` : '';
  const correctText = independent ? 'Du løste den selvstændigt i første forsøg.'
    : s.phase === 'independent' ? 'Du fandt løsningen efter et nyt forsøg.'
    : 'Dit svar passer til opgaven.';
  s.feedback = { correct, answer: body.answer, text: correct ? correctText : feedbackFor(e, body.answer) + support, solution: chapter1.ids.includes(e.lessonId) ? chapter1.explanation(e) : e.solution };
  await storage.saveAnswer(id, attempt, progressKey(id, selectedLessonId), s);
  return view(id, selectedLessonId, s);
}
async function replacementNeeded(id, selectedLessonId = lessonId) {
  if (selectedLessonId !== generatedExercise.lessonId || fullFractions) return null;
  const s = await student(id, selectedLessonId);
  if (!s.feedback || s.feedback.correct || !phaseSlots[s.phase]) return null;
  return await storage.slot(selectedLessonId, s.index, s.seen, id) ? null : s.index;
}
async function next(id, selectedLessonId = lessonId) {
  const s = await student(id, selectedLessonId);
  if (!s.feedback) fail('Check an answer first');
  if (chapter1.ids.includes(selectedLessonId) && !s.feedback.correct && !await chapter1.pick(selectedLessonId,s.index,s.seen,id)) {
    const active=await storage.exercise(s.assignedId);
    try { await chapter1.ensureReplacement(await readyLesson(selectedLessonId),s.index,active?.objective,active?.id); }
    catch { fail('En ny opgave kunne ikke hentes nu. Dit forsøg er gemt; prøv igen om lidt.',503); }
  }
  if (await replacementNeeded(id, selectedLessonId) !== null) fail('Der mangler en ny valideret opgave i banken. Dit forsøg er gemt; prøv igen senere.',503);
  if (s.feedback.correct) {
    if (!s.completed.includes(s.index)) s.completed.push(s.index);
    s.index += 1;
    if (s.index === 8) s.phase = 'understanding';
    else if (s.index === 10) s.phase = 'independent';
    else if (s.index === 12) s.phase = 'done';
  }
  s.feedback = null;
  s.assignedId = null;
  await storage.saveProgress(progressKey(id, selectedLessonId), s);
  return view(id, selectedLessonId, s);
}
function feedbackFor(e, answer) {
  if (chapter1.ids.includes(e.lessonId)) return chapter1.wrongFeedback(e,answer);
  if (e.lessonId === generatedExercise.lessonId) {
    const v=e.values;
    if (e.input === 'fraction') {
      try {
        if (MathhubMath.equivalent(answer, `${v.n1+v.n2}/${v.d1+v.d2}`) && !MathhubMath.equivalent(answer,e.answer))
          return `Du har lagt nævnerne sammen. Find først en fællesnævner, og læg derefter tællerne sammen. ${e.solution}`;
      } catch {}
    }
    return `Kontrollér brøkernes størrelse og fællesnævneren. ${e.solution}`;
  }
  if (e.lessonId === 'HF-MAT-C-02-02') {
    if (e.input === 'fraction') {
      try {
        if (MathhubMath.equivalent(answer,e.answer)) return e.answerRule === 'simplified' ? `Værdien er rigtig, men opgaven beder om en helt forkortet brøk. ${e.solution}` : `Værdien er rigtig, men opgaven beder om brøken efter netop dette trin. ${e.solution}`;
      } catch {}
    }
    return `${e.misconception} ${e.solution}`;
  }
  const swapped = e.answer.match(/^(\d+)\/(\d+)$/);
  if (swapped && String(answer).replace(/\s/g, '') === `${swapped[2]}/${swapped[1]}`) return `Du har byttet tæller og nævner. Tælleren beskriver de valgte dele; nævneren beskriver alle lige store dele. ${e.solution}`;
  if (e.objective === 'remaining') return `Du skal tælle de dele, der ikke er valgt. ${e.solution}`;
  if (e.input === 'fraction' && !String(answer).includes('/')) return `Skriv svaret som en brøk med tæller og nævner. ${e.solution}`;
  return `${e.misconception} ${e.solution}`;
}
module.exports = { ready, view, lessonDetail, advance, hint, check, next, notes, saveNote, replacementNeeded, importReviewed, validate, grade, curriculum, lesson, dbPath: storage.dbPath };
