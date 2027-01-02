const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { chapterReport, parse } = require('../scripts/prepare-curriculum-batch');

test('batch report uses the 24 saved chapter drafts without claiming an unchecked bank', () => {
  const report = chapterReport();
  assert.equal(report.summary.lessons, 287);
  assert.equal(report.summary.completeDrafts, 24);
  assert.equal(report.summary.checkedBanks, null);
  const chapter = report.chapters.find(row => row.id === 'HF-MAT-C-11');
  assert.equal(chapter.lessons, 21);
  assert.equal(chapter.lessonStatus.find(row => row.id === 'HF-MAT-C-11-07').status, 'bank-not-checked');
  assert.equal(chapter.lessonStatus.find(row => row.id === 'HF-MAT-C-11-10').status, 'bank-not-checked');
  assert.equal(chapter.lessonStatus.find(row => row.id === 'HF-MAT-C-11-12').status, 'bank-not-checked');
  assert.equal(chapter.lessonStatus.find(row => row.id === 'HF-MAT-C-11-09').status, 'bank-not-checked');
  assert.equal(chapter.lessonStatus.find(row => row.id === 'HF-MAT-C-11-11').status, 'bank-not-checked');
  assert(chapter.nextGroups.some(group => group.lessonIds.includes('HF-MAT-C-11-15')));
  assert.equal(chapter.lessonStatus.find(row => row.id === 'HF-MAT-C-11-06').status, 'bank-not-checked');
});

test('generation is blocked unless explicit authoring and isolated SQLite are selected', () => {
  const file = path.resolve(__dirname, '../scratch/batch-guard-test.sqlite');
  const result = spawnSync(process.execPath, [path.resolve(__dirname, '../scripts/prepare-curriculum-batch.js'), '--chapter', 'HF-MAT-C-11', '--db', file, '--generate'], {
    encoding: 'utf8', env: { ...process.env, MATHHUB_AI_AUTHORING: '0', MATHHUB_STORAGE: 'sqlite' }
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /requires MATHHUB_AI_AUTHORING=1/);
  assert.throws(() => parse(['--max-lessons', '9']), /must be 1..8/);
});
