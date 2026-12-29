const test=require('node:test');
const assert=require('node:assert/strict');
const {compose}=require('../area-formulas');

test('one area contract handles rectangle variables, units and value',()=>{
  const values={shape:'rectangle',width:4,height:3};
  assert.equal(compose('linearBalance',{...values,target:'formula'}).answer,'A = b × h');
  assert.equal(compose('linearBalance',{...values,target:'meaning'}).answer,'Bredden');
  assert.equal(compose('linearBalance',{...values,target:'unit'}).answer,'m²');
  assert.equal(compose('linearSolution',values).answer,'12');
  assert.equal(compose('linearClaim',{...values,claim:12}).answer,'Ja');
  assert.equal(compose('linearClaim',{...values,claim:7}).answer,'Nej');
});

test('same contract applies half of base times perpendicular height to triangles',()=>{
  const values={shape:'triangle',width:8,height:5};
  assert.equal(compose('linearBalance',{...values,target:'formula'}).answer,'A = (g × h)/2');
  assert.equal(compose('linearBalance',{...values,target:'meaning'}).answer,'Den vinkelrette højde');
  assert.equal(compose('linearBalance',{...values,target:'unit'}).answer,'cm²');
  assert.equal(compose('linearSolution',values).answer,'20');
  assert.throws(()=>compose('linearSolution',{...values,width:7}));
});
test('one inverse contract isolates height in both area formulas',()=>{
  const rectangle={shape:'rectangle',width:6,height:4};
  const triangle={shape:'triangle',width:12,height:5};
  assert.equal(compose('linearSolution',rectangle).answer,'24');
  assert.equal(require('../area-formulas').composeInverse('linearBalance',{...rectangle,target:'formula'}).answer,'h = A/b');
  assert.equal(require('../area-formulas').composeInverse('linearSolution',rectangle).answer,'4');
  assert.equal(require('../area-formulas').composeInverse('linearBalance',{...triangle,target:'step'}).answer,'Gang med 2');
  assert.equal(require('../area-formulas').composeInverse('linearBalance',{...triangle,target:'formula'}).answer,'h = 2A/g');
  assert.equal(require('../area-formulas').composeInverse('linearSolution',triangle).answer,'5');
  assert.equal(require('../area-formulas').composeInverse('linearClaim',{...triangle,claim:6}).answer,'Nej');
});
