const test=require('node:test');
const assert=require('node:assert/strict');
const line=require('../line-two-points');
const chapter=require('../chapter1');
const engine=require('../engine');
const linearExpression=require('../linear-expression');

test('fractional linear expressions are compared exactly and constrained to ax plus b',()=>{
  assert(linearExpression.equivalent('−x/2 + 9','-1/2x + 9'));
  assert(linearExpression.equivalent('3x/2 − 1','1,5x - 1'));
  assert(!linearExpression.equivalent('3x/2 − 1','3x/2 + 1'));
  for(const invalid of ['x² + 2','x^2 + 2','1/(x+1)','x/0 + 2','x+x+2','<script>x</script>']) assert.throws(()=>linearExpression.parse(invalid));
});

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
  const formula=line.compose('HF-MAT-C-10-09','linearSolution',valid);
  assert.equal(formula.answer,'3x − 1');
  assert.equal(formula.answerRule,'polynomial');
  assert.equal(require('../polynomial').equivalent('x + 2x - 1',formula.answer),true);
  assert.equal(require('../polynomial').equivalent('3x + 1',formula.answer),false);
  const half=line.compose('HF-MAT-C-10-10','linearSolution',{run:2,rise:-1,b:4,x1:2});
  assert.equal(half.answer,'-x/2 + 4');
  assert.equal(half.answerRule,'linearFunction');
  assert.equal(engine.grade({input:half.input,answerRule:half.answerRule,answer:half.answer},'−x/2 + 4'),true);
  assert.equal(engine.grade({input:half.input,answerRule:half.answerRule,answer:half.answer},'−x/2 + 2'),false);
  assert.throws(()=>line.compose('HF-MAT-C-10-10','linearSolution',{run:2,rise:-1,b:4,x1:1}),/gitteret/);
});

test('a vertical pair and inconsistent line values cannot be accepted',()=>{
  assert.throws(()=>line.compose('HF-MAT-C-10-06','linearSolution',{run:0,rise:3,b:1,x1:0}));
  assert.throws(()=>line.compose('HF-MAT-C-10-06','linearSolution',{run:2,rise:3,b:1,x1:0}));
});

test('checked Qwen batches prepare all six two point lessons',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const id of ['HF-MAT-C-10-05','HF-MAT-C-10-06','HF-MAT-C-10-07','HF-MAT-C-10-08','HF-MAT-C-10-09','HF-MAT-C-10-10']) {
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
