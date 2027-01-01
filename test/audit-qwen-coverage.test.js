const test = require('node:test');
const assert = require('node:assert/strict');
const { audit } = require('../scripts/audit-qwen-coverage');

test('all curriculum lessons are reported without claiming unproven Qwen calls', () => {
  const result = audit();
  assert.equal(result.summary.curriculum, 287);
  assert.equal(result.lessons.length, new Set(result.lessons.map(item => item.id)).size);
  assert.equal(result.summary.qwenContracts, 83);
  assert.equal(result.summary.liveQwenCallsProven, 0);
  assert(result.lessons.find(item => item.id === 'HF-MAT-C-05-11').status === 'qwen-contract-no-complete-bank');
});

test('a Qwen bank needs twelve mathematically valid slots', () => {
  const one = audit((id, slot) => id === 'HF-MAT-C-05-01' && slot === 0
    ? [{ source: 'ai', model: 'qwen3.8-flash', lessonId: id, slot, answer: 'unverified' }] : []);
  const row = one.lessons.find(item => item.id === 'HF-MAT-C-05-01');
  assert.equal(row.validatedQwenSlots, 0);
  assert.equal(row.status, 'qwen-contract-no-complete-bank');
  assert.equal(row.invalidCandidates, 1);
});

test('complete checked task coverage still does not claim a live call', () => {
  const chapter = require('../chapter1');
  const tasks = Array.from({ length: 12 }, (_, slot) => chapter.compose('HF-MAT-C-05-01', {
    type: 'linearSolution', title: 'Find x', values: { a: 2, b: 1, root: slot - 3 }
  }, slot, 0));
  const result = audit((id, slot) => id === 'HF-MAT-C-05-01' ? [tasks[slot]] : []);
  assert.equal(result.summary.storedQwenTasksValidated, 1);
  assert.equal(result.summary.liveQwenCallsProven, 0);
});
