const test=require('node:test');
const assert=require('node:assert/strict');
const graph=require('../function-graph');
const chapter=require('../chapter1');
const engine=require('../engine');

test('one graph composer checks both graph construction and linear context',()=>{
  const linear={form:'linear',a:1,b:2,x:-2};
  assert.equal(graph.compose('HF-MAT-C-09-07','linearSolution',linear).answer,'0');
  assert.equal(graph.compose('HF-MAT-C-09-07','linearBalance',{...linear,target:'shape'}).answer,'En ret linje');
  const square={form:'square',a:1,b:0,x:2};
  assert.equal(graph.compose('HF-MAT-C-09-07','linearBalance',{...square,target:'shape'}).answer,'En glat kurve');
  assert.equal(graph.compose('HF-MAT-C-09-07','linearClaim',{...square,claim:4}).answer,'Ja');
  const taxi={form:'taxi',a:12,b:40,x:5};
  assert.equal(graph.compose('HF-MAT-C-10-01','linearSolution',taxi).answer,'100');
  assert.equal(graph.compose('HF-MAT-C-10-01','linearBalance',{...taxi,target:'start'}).answer,'40 kr');
  const tank={form:'tank',a:-3,b:40,x:5};
  assert.equal(graph.compose('HF-MAT-C-10-01','linearSolution',tank).answer,'25');
  assert.equal(graph.compose('HF-MAT-C-10-01','linearBalance',{...tank,target:'rate'}).answer,'−3 liter/min');
  assert.match(graph.compose('HF-MAT-C-09-07','linearSolution',linear).prompt,/f\(x\) = x \+ 2/);
});

test('point answer choices stay distinct when input equals output',()=>{
  const task=graph.compose('HF-MAT-C-09-07','linearBalance',{form:'linear',a:1,b:0,x:1,target:'point'});
  assert.equal(new Set(task.options).size,3);
  assert.equal(task.answer,'(1; 1)');
});

test('one checked Qwen batch flow covers both graph lessons',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const id of ['HF-MAT-C-09-07','HF-MAT-C-10-01']) {
    let call=0;
    const items=await chapter.generateSmallBatches(engine.lessonDetail(id),Array(12).fill(0),async()=>{
      const start=call++*4;
      return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Grafopgave ${start+i+1}`,focus:`Undersøg grafpunkt ${start+i+1}`,values:{form:'linear',a:1+(start+i)%3,b:-2+(start+i)%5,x:-2+(start+i)%5}}))};
    });
    assert.equal(items.length,12,id);
    assert.equal(items[8].answer,'Ja',id);
    assert.equal(items[9].answer,'Nej',id);
    assert(items.every(item=>chapter.validate(item)),id);
    assert.equal(new Set(items.slice(0,8).map(item=>item.values.form)).size,2,id);
  }
});
