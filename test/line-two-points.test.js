const test=require('node:test');
const assert=require('node:assert/strict');
const line=require('../line-two-points');
const chapter=require('../chapter1');
const engine=require('../engine');

test('one point model computes exact slope and intercept across four lessons',()=>{
  const graph={run:2,rise:3,b:2,x1:0,mode:'a'};
  assert.equal(line.compose('HF-MAT-C-10-05','linearSolution',graph).answer,'3/2');
  assert.equal(line.compose('HF-MAT-C-10-05','linearSolution',{...graph,mode:'b'}).answer,'2');
  assert.equal(line.compose('HF-MAT-C-10-05','linearBalance',{...graph,target:'slope'}).answer,'3/2');
  const points={run:3,rise:12,b:-1,x1:2};
  assert.throws(()=>line.compose('HF-MAT-C-10-06','linearSolution',points),/Ugyldige/);
  const valid={run:3,rise:9,b:-1,x1:1};
  assert.equal(line.compose('HF-MAT-C-10-06','linearSolution',valid).answer,'3');
  assert.match(line.compose('HF-MAT-C-10-07','linearSolution',valid).solution,/Træk ligningerne/);
  const intercept={run:2,rise:-4,b:5,x1:1};
  assert.equal(line.compose('HF-MAT-C-10-08','linearSolution',intercept).answer,'5');
  assert.equal(line.compose('HF-MAT-C-10-08','linearClaim',{...intercept,claimB:5}).answer,'Ja');
});

test('a vertical pair and inconsistent line values cannot be accepted',()=>{
  assert.throws(()=>line.compose('HF-MAT-C-10-06','linearSolution',{run:0,rise:3,b:1,x1:0}));
  assert.throws(()=>line.compose('HF-MAT-C-10-06','linearSolution',{run:2,rise:3,b:1,x1:0}));
});

test('checked Qwen batches prepare all four two point lessons',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const id of ['HF-MAT-C-10-05','HF-MAT-C-10-06','HF-MAT-C-10-07','HF-MAT-C-10-08']) {
    let call=0;
    const items=await chapter.generateSmallBatches(engine.lessonDetail(id),Array(12).fill(0),async()=>{
      const start=call++*4;
      return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Lineær opgave ${start+i+1}`,focus:`Undersøg punkter ${start+i+1}`,values:{run:2,rise:3,a:2,b:2,x1:1}}))};
    });
    assert.equal(items.length,12,id);
    assert.equal(items[8].answer,'Ja',id);
    assert.equal(items[9].answer,'Nej',id);
    assert.equal(new Set(items.slice(0,8).map(item=>Math.sign(item.values.rise))).size,3,id);
    assert(items.every(item=>chapter.validate(item)),id);
  }
});
