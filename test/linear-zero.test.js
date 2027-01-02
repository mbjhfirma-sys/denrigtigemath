const test=require('node:test');
const assert=require('node:assert/strict');
const zero=require('../linear-zero');
const chapter=require('../chapter1');
const engine=require('../engine');

test('one, no and infinitely many zeros are distinguished without dividing by zero',()=>{
  assert.equal(zero.compose('linearSolution',{a:-3,b:6}).answer,'2');
  assert.equal(zero.compose('linearSolution',{a:2,b:-3}).answer,'3/2');
  assert.equal(zero.compose('linearBalance',{a:0,b:5,target:'constant'}).answer,'Ingen nulpunkter');
  assert.equal(zero.compose('linearBalance',{a:0,b:0,target:'constant'}).answer,'Alle x-værdier');
  assert.match(zero.compose('linearBalance',{a:0,b:0,term:3,target:'constant'}).prompt,/3x − 3x/);
  assert.throws(()=>zero.compose('linearSolution',{a:0,b:0}),/Konstante/);
});

test('checked Qwen batches cover constant exceptions and a fractional zero',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let call=0;
  const items=await chapter.generateSmallBatches(engine.lessonDetail('HF-MAT-C-10-13'),Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Nulpunkt ${start+i+1}`,focus:`Undersøg nulpunktet ${start+i+1}`,values:{a:2,b:4,root:-2}}))};
  });
  assert.equal(items.length,12);
  assert.equal(items[3].answer,'Ingen nulpunkter');
  assert.equal(items[6].answer,'Alle x-værdier');
  assert.equal(items[7].answer,'3/2');
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.every(item=>chapter.validate(item)));
});
