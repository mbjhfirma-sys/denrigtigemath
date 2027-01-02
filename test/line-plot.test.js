const test=require('node:test');
const assert=require('node:assert/strict');
const plot=require('../line-plot');
const chapter=require('../chapter1');
const engine=require('../engine');

test('a point is plotted from the same linear rule, including half slopes',()=>{
  const first={run:1,rise:-2,b:3,x:1};
  const item=plot.compose('linearSolution',first);
  assert.equal(item.answer,'1;1');
  assert(engine.grade({input:item.input,answer:item.answer},'1; 1'));
  assert(!engine.grade({input:item.input,answer:item.answer},'1; 2'));
  const half=plot.compose('linearSolution',{run:2,rise:1,b:-1,x:2});
  assert.equal(half.answer,'2;0');
  assert.throws(()=>plot.compose('linearSolution',{run:2,rise:1,b:0,x:1}),/Ugyldig/);
});

test('checked Qwen batches prepare twelve drawing activities',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let call=0;
  const items=await chapter.generateSmallBatches(engine.lessonDetail('HF-MAT-C-10-11'),Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Tegn graf ${start+i+1}`,focus:`Undersøg grafens punkt ${start+i+1}`,values:{run:1,rise:2,b:1,x:0}}))};
  });
  assert.equal(items.length,12);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.some(item=>item.input==='graphPoint'&&item.values.run===2));
  assert(items.every(item=>chapter.validate(item)));
});
