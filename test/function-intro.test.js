const test=require('node:test');
const assert=require('node:assert/strict');
const chapter=require('../chapter1');
const engine=require('../engine');
const functions=require('../function-intro');

test('function machine computes outputs and distinguishes one input with two outputs',()=>{
  const numeric=chapter.compose('HF-MAT-C-09-01',{type:'linearSolution',title:'Beregn output',values:{kind:'linear',a:2,b:3,x:4}},1,0);
  assert.equal(numeric.answer,'11');
  assert(engine.grade(numeric,'11'));
  assert(!engine.grade(numeric,'4'));
  const square=chapter.compose('HF-MAT-C-09-01',{type:'linearBalance',title:'Undersøg sammenhængen',values:{kind:'square',a:1,b:1,x:2,target:'unique',conflict:false}},3,0);
  assert.equal(square.answer,'Ja');
  assert.equal(functions.value({kind:'square',a:1,b:1,x:-2}),5);
  const split=chapter.compose('HF-MAT-C-09-01',{type:'linearBalance',title:'Undersøg sammenhængen',values:{kind:'linear',a:2,b:1,x:2,target:'unique',conflict:true}},6,0);
  assert.equal(split.answer,'Nej');
  assert.match(split.solution,/ikke en funktion/);
});

test('Qwen batch contract covers a function and a nonfunction',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  const lesson=engine.lessonDetail('HF-MAT-C-09-01');let call=0;
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Funktionsopgave ${start+i+1}`,focus:`Undersøg funktionsreglen i eksempel ${start+i+1}`,values:{kind:'linear',a:2,b:start+i,x:-3+(start+i)%9}}))};
  });
  assert.equal(items.length,12);
  assert.equal(items[3].answer,'Ja');
  assert.equal(items[6].answer,'Nej');
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.every(item=>chapter.validate(item)));
});
