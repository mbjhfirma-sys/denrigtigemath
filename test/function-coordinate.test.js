const test=require('node:test');
const assert=require('node:assert/strict');
const chapter=require('../chapter1');
const engine=require('../engine');

test('coordinate reading uses horizontal x then vertical y, including negatives and axes',()=>{
  const x=chapter.compose('HF-MAT-C-09-04',{type:'linearSolution',title:'Aflæs koordinaten',values:{x:-2,y:4,mode:'x'}},1,0);
  assert.equal(x.answer,'-2');
  assert.equal(x.visual.kind,'coordinateGrid');
  assert(engine.grade(x,'-2'));
  assert(!engine.grade(x,'4'));
  const y=chapter.compose('HF-MAT-C-09-04',{type:'linearSolution',title:'Aflæs koordinaten',values:{x:0,y:-3,mode:'y'}},4,0);
  assert.equal(y.answer,'-3');
  const claim=chapter.compose('HF-MAT-C-09-04',{type:'linearClaim',title:'Kontrollér punktet',values:{x:3,y:5,claimX:5,claimY:3}},8,0);
  assert.equal(claim.answer,'Nej');
});

test('Qwen coordinate batch covers both axes and both requested coordinates',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  const lesson=engine.lessonDetail('HF-MAT-C-09-04');let call=0;
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Koordinatopgave ${start+i+1}`,focus:`Aflæs punktet i eksempel ${start+i+1}`,values:{x:-3+(start+i)%7,y:4-(start+i)%8}}))};
  });
  assert.equal(items.length,12);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.every(item=>chapter.validate(item)));
});
