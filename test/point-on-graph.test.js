const test=require('node:test');
const assert=require('node:assert/strict');
const points=require('../point-on-graph');
const chapter=require('../chapter1');
const engine=require('../engine');

test('point membership follows exact substitution',()=>{
  assert.equal(points.compose('linearClaim',{a:3,b:-2,x:4,offset:0}).answer,'Ja');
  assert.equal(points.compose('linearClaim',{a:3,b:-2,x:2,offset:1}).answer,'Nej');
  assert.equal(points.compose('linearSolution',{a:3,b:-2,x:-1,offset:0,mode:'value'}).answer,'-5');
  assert.equal(points.compose('linearSolution',{a:3,b:-2,x:2,offset:1,mode:'gap'}).answer,'1');
  assert.throws(()=>points.compose('linearClaim',{a:3,b:-2,x:2,offset:9}),/Ugyldige/);
});

test('checked Qwen batches include both on and off graph points',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let call=0;
  const items=await chapter.generateSmallBatches(engine.lessonDetail('HF-MAT-C-10-15'),Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Punkt og graf ${start+i+1}`,focus:`Undersøg punktets koordinater ${start+i+1}`,values:{a:2,b:1,x:1,offset:0}}))};
  });
  assert.equal(items.length,12);
  assert.equal(new Set(items.slice(0,8).map(item=>item.values.offset===0)).size,2);
  assert(items.slice(0,8).some(item=>item.values.x<0));
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.every(item=>chapter.validate(item)));
});
