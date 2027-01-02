const test=require('node:test');
const assert=require('node:assert/strict');
const compare=require('../compare-linear');
const chapter=require('../chapter1');
const engine=require('../engine');

test('two plans cross at the verified whole-number consumption',()=>{
  const v={context:'mobile',aA:10,aB:5,bA:40,cross:6,probe:3};
  assert.equal(compare.prices(v).bB,70);
  assert.equal(compare.cheaper(v),'A');
  assert.equal(compare.cheaper({...v,probe:6}),'Lige dyre');
  assert.equal(compare.cheaper({...v,probe:10}),'B');
  assert.equal(compare.compose('linearSolution',{...v,mode:'breakEven'}).answer,'6');
  assert.equal(chapter.studentVisual(chapter.compose('HF-MAT-C-10-18',{type:'linearSolution',title:'Find skæring',values:{...v,mode:'breakEven'}},0,0)).hideXTicks,true);
  assert.equal(compare.compose('linearSolution',{...v,mode:'difference'}).answer,'-15');
  assert.throws(()=>compare.compose('linearSolution',{...v,aB:10,mode:'breakEven'}),/Ugyldige/);
});

test('checked Qwen batches include both sides of the break-even point',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let call=0;
  const items=await chapter.generateSmallBatches(engine.lessonDetail('HF-MAT-C-10-18'),Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Sammenlign priser ${start+i+1}`,focus:`Undersøg den billigste aftale ${start+i+1}`,values:{context:'mobile',aA:10,aB:5,bA:40,cross:6,probe:3}}))};
  });
  assert.equal(items.length,12);
  assert.equal(new Set(items.slice(0,8).map(item=>item.values.context)).size,3);
  assert(items.slice(0,8).some(item=>item.values.probe<item.values.cross));
  assert(items.slice(0,8).some(item=>item.values.probe>item.values.cross));
  assert.equal(items[2].answer,'Ja');
  assert.equal(items[5].answer,'Nej');
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.every(item=>chapter.validate(item)));
});
