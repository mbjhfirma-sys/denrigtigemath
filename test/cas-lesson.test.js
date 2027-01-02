const test=require('node:test');
const assert=require('node:assert/strict');
const {compose}=require('../cas-lesson');

test('CAS lesson computes command, root and control from a linear equation',()=>{
  const values={form:'linear',a:3,b:7,root:5,claim:5};
  assert.equal(compose('linearBalance',values).answer,'Solve(3x+7=22, x)');
  assert.equal(compose('linearSolution',values).answer,'5');
  assert.equal(compose('linearClaim',values).answer,'Ja');
  assert.equal(compose('linearClaim',{...values,claim:4}).answer,'Nej');
});

test('CAS lesson preserves both square roots',()=>{
  const values={form:'square',a:1,b:0,root:4,claim:-4};
  assert.equal(compose('linearSolution',values).answer,'−4 og 4');
  assert.equal(compose('linearClaim',values).answer,'Ja');
  assert.equal(compose('linearClaim',{...values,claim:5}).answer,'Nej');
});

test('CAS lesson rejects values outside its checked model',()=>{
  assert.throws(()=>compose('linearSolution',{form:'square',a:1,b:0,root:-4}));
  assert.throws(()=>compose('linearSolution',{form:'linear',a:0,b:2,root:3}));
});
