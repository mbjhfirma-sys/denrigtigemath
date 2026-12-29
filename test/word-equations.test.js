const test=require('node:test');
const assert=require('node:assert/strict');
const {compose}=require('../word-equations');

test('rental story translates a fixed fee and hourly rate',()=>{
  const values={context:'rental',a:25,b:40,root:4,claim:4};
  assert.equal(compose('linearBalance',values).answer,'25x + 40 = 140');
  assert.equal(compose('linearSolution',values).answer,'4');
  assert.equal(compose('linearClaim',values).answer,'Ja');
  assert.equal(compose('linearClaim',{...values,claim:5}).answer,'Nej');
});

test('ticket story uses a realistic per-ticket price and one total fee',()=>{
  const values={context:'tickets',a:4,b:20,root:60,claim:60};
  assert.equal(compose('linearBalance',values).answer,'4x + 20 = 260');
  assert.equal(compose('linearSolution',values).answer,'60');
  assert.equal(compose('linearClaim',values).answer,'Ja');
  assert.equal(compose('linearClaim',{...values,claim:65}).answer,'Nej');
  assert.throws(()=>compose('linearSolution',{...values,root:3}));
});
