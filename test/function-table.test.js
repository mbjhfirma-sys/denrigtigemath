const test=require('node:test');
const assert=require('node:assert/strict');
const table=require('../function-table');

test('a value table computes the missing value and matching graph point',()=>{
  const v={form:'linear',a:2,b:3,start:-2,missing:4};
  assert.equal(table.compose('linearSolution',v).answer,'7');
  assert.equal(table.compose('linearBalance',{...v,target:'pair'}).answer,'(2; 7)');
  assert.equal(table.compose('linearClaim',{...v,claim:6}).answer,'Nej');
});

test('quadratic table does not assume constant neighboring differences',()=>{
  const v={form:'square',a:1,b:0,start:-2,missing:0};
  assert.equal(table.compose('linearSolution',v).answer,'4');
  assert.match(table.compose('linearBalance',{...v,target:'pattern'}).answer,/ikke være konstant/);
  assert.equal(table.compose('linearClaim',{...v,claim:4}).answer,'Ja');
});
