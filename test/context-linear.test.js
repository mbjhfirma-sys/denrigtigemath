const test=require('node:test');
const assert=require('node:assert/strict');
const model=require('../context-linear');
const chapter=require('../chapter1');
const engine=require('../engine');

test('one model gives expression, price and inverse count',()=>{
  const values={context:'taxi',a:10,b:45,x:3};
  assert.equal(model.compose('linearSolution',{...values,mode:'expression'}).answer,'10x + 45');
  assert.equal(model.compose('linearSolution',{...values,mode:'value'}).answer,'75');
  assert.equal(model.compose('linearSolution',{...values,mode:'reverse'}).answer,'3');
  assert.equal(chapter.studentVisual(chapter.compose('HF-MAT-C-10-17',{type:'linearSolution',title:'Find antal',values:{...values,mode:'reverse'}},0,0)).hideCount,true);
  assert.equal(model.compose('linearClaim',{...values,claim:75}).answer,'Ja');
  assert.equal(model.compose('linearClaim',{...values,claim:80}).answer,'Nej');
  assert.throws(()=>model.compose('linearSolution',{...values,a:45,mode:'value'}),/Ugyldige/);
});

test('checked Qwen batches cover three situations and model tasks',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let call=0;
  const items=await chapter.generateSmallBatches(engine.lessonDetail('HF-MAT-C-10-17'),Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Lineær model ${start+i+1}`,focus:`Undersøg den praktiske pris ${start+i+1}`,values:{context:'taxi',a:10,b:45,x:3}}))};
  });
  assert.equal(items.length,12);
  assert.equal(new Set(items.slice(0,8).map(item=>item.values.context)).size,3);
  assert.equal(new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size,3);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.every(item=>chapter.validate(item)));
});
