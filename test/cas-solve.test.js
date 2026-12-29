const test = require('node:test');
const assert = require('node:assert/strict');
const { solveEquation, runSolve } = require('../cas-solve');

test('Solve handles the linear example from the manuscript', () => {
  assert.deepEqual(runSolve('Solve(3x + 7 = 22, x)'), { kind: 'finite', solutions: ['5'] });
  assert.deepEqual(solveEquation('2x+3=x+4'), { kind: 'finite', solutions: ['1'] });
  assert.deepEqual(solveEquation('3x=1'), { kind: 'finite', solutions: ['1/3'] });
});

test('Solve returns every root of the manuscript square equation', () => {
  assert.deepEqual(runSolve('Solve(x²=16,x)'), { kind: 'finite', solutions: ['-4', '4'] });
  assert.deepEqual(solveEquation('x^2=0'), { kind: 'finite', solutions: ['0'] });
  assert.deepEqual(solveEquation('4x²=1'), { kind: 'finite', solutions: ['-1/2', '1/2'] });
});

test('Solve distinguishes no solution from every value', () => {
  assert.deepEqual(solveEquation('x²=-1'), { kind: 'none', solutions: [] });
  assert.deepEqual(solveEquation('2x+1=2x+1'), { kind: 'all', solutions: [] });
  assert.deepEqual(solveEquation('2x+1=2x+2'), { kind: 'none', solutions: [] });
});

test('Solve rejects unsupported equations and code-shaped input', () => {
  for (const expression of ['Solve(x²+x=2,x)', 'Solve(x²=2,x)', 'Solve(x=2,y)', 'Solve(process.exit(),x)', 'x/2=1']) {
    assert.throws(() => expression.startsWith('Solve') ? runSolve(expression) : solveEquation(expression));
  }
});
