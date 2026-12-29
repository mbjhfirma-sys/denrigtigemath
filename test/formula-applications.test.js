const test=require('node:test');
const assert=require('node:assert/strict');
const {circle,remaining}=require('../formula-applications');

test('circle formula uses positive radius and rounds numeric results',()=>{
  assert.equal(circle('linearBalance',{mode:'exact',radius:4,target:'formula'}).answer,'r = √(A/π)');
  assert.equal(circle('linearSolution',{mode:'exact',radius:4}).answer,'4');
  assert.equal(circle('linearSolution',{mode:'numeric',area:100}).answer,'5,64');
  assert.equal(circle('linearClaim',{mode:'exact',radius:4,claim:-4}).answer,'Nej');
  assert.equal(circle('linearClaim',{mode:'exact',radius:4,claim:4}).answer,'Ja');
  assert.throws(()=>circle('linearSolution',{mode:'numeric',area:-5}));
});

test('remaining-work formula decreases from the starting area',()=>{
  const values={start:150,rate:10,time:4};
  assert.equal(remaining('linearBalance',{...values,target:'formula'}).answer,'R = 150 − 10x');
  assert.equal(remaining('linearSolution',values).answer,'110');
  assert.equal(remaining('linearClaim',{...values,claim:110}).answer,'Ja');
  assert.equal(remaining('linearClaim',{...values,claim:190}).answer,'Nej');
  assert.throws(()=>remaining('linearSolution',{...values,start:100,rate:20,time:5}));
});
