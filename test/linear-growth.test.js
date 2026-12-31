const test=require('node:test');
const assert=require('node:assert/strict');
const growth=require('../linear-growth');
const chapter=require('../chapter1');
const engine=require('../engine');

test('linear changes use slope times interval and cancel the intercept',()=>{
  const v={run:2,rise:5,b:3,x1:0,mode:'delta'};
  assert.equal(growth.compose('linearSolution',v).answer,'5');
  assert.equal(growth.compose('linearSolution',{...v,mode:'slope'}).answer,'5/2');
  assert.equal(growth.compose('linearSolution',{...v,b:-2}).answer,'5');
  assert.equal(growth.compose('linearClaim',{...v,claimDelta:4}).answer,'Nej');
  assert.throws(()=>growth.compose('linearSolution',{...v,x1:1}),/Ugyldig/);
});

test('checked Qwen batches prepare growth and decline activities',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let call=0;
  const items=await chapter.generateSmallBatches(engine.lessonDetail('HF-MAT-C-10-12'),Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Tilvækst ${start+i+1}`,focus:`Undersøg tilvæksten ${start+i+1}`,values:{run:2,rise:4,a:2,b:1,x1:0}}))};
  });
  assert.equal(items.length,12);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.some(item=>item.objective==='linearSolution'&&item.values.rise%item.values.run!==0));
  assert(items.every(item=>chapter.validate(item)));
});
