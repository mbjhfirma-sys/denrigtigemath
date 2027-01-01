const test=require('node:test');
const assert=require('node:assert/strict');
const intersection=require('../line-intersection');
const chapter=require('../chapter1');
const engine=require('../engine');

test('intersection gives x then y and handles parallel cases',()=>{
  assert.equal(intersection.compose('linearSolution',{a:2,b:1,c:0,root:1,relation:'cross',mode:'x'}).answer,'1');
  assert.equal(intersection.compose('linearSolution',{a:2,b:1,c:0,root:1,relation:'cross',mode:'y'}).answer,'3');
  assert.equal(intersection.compose('linearBalance',{a:2,b:1,c:2,gap:3,relation:'parallel',target:'classify'}).answer,'Intet skæringspunkt');
  assert.equal(intersection.compose('linearBalance',{a:2,b:1,c:2,relation:'same',target:'classify'}).answer,'Uendeligt mange fælles punkter');
  assert.throws(()=>intersection.compose('linearSolution',{a:2,b:1,c:2,gap:3,relation:'parallel',mode:'x'}),/kræver/);
});

test('Qwen batches cover coordinate steps and three relations',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let call=0;
  const items=await chapter.generateSmallBatches(engine.lessonDetail('HF-MAT-C-10-16'),Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Skæringspunkt ${start+i+1}`,focus:`Undersøg de to forskrifter ${start+i+1}`,values:{a:2,b:1,c:0,root:1,relation:'cross'}}))};
  });
  assert.equal(items.length,12);
  assert.equal(new Set(items.slice(0,8).map(item=>item.values.relation)).size,3);
  assert(items.some(item=>item.objective==='linearSolution'&&item.values.mode==='y'));
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.every(item=>chapter.validate(item)));
});
