const test=require('node:test');
const assert=require('node:assert/strict');
const pairs=require('../linear-pairs');
const chapter=require('../chapter1');
const engine=require('../engine');

test('parallel, identical and intersecting lines are distinguished',()=>{
  assert.equal(pairs.relation({a:2,b:1,c:2,d:5}),'parallelle');
  assert.equal(pairs.relation({a:2,b:1,c:2,d:1}),'sammenfaldende');
  assert.equal(pairs.relation({a:2,b:1,c:3,d:1}),'skærende');
  assert.equal(pairs.compose('HF-MAT-C-10-14','linearSolution',{a:2,b:1,c:2,d:5,mode:'difference'}).answer,'4');
  assert.equal(pairs.compose('HF-MAT-C-10-14','linearSolution',{a:-1,b:6,c:-1,d:5,x:2,y:3,mode:'through'}).answer,'5');
  assert.throws(()=>pairs.compose('HF-MAT-C-10-14','linearSolution',{a:2,b:1,c:3,d:5,mode:'difference'}),/Konstant/);
});

test('checked Qwen batches cover the three line relations',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let call=0;
  const items=await chapter.generateSmallBatches(engine.lessonDetail('HF-MAT-C-10-14'),Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Parallelle linjer ${start+i+1}`,focus:`Undersøg linjerne ${start+i+1}`,values:{a:2,b:1,c:2,d:3}}))};
  });
  assert.equal(items.length,12);
  assert.equal(new Set(items.slice(0,8).map(item=>pairs.relation(item.values))).size,3);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.every(item=>chapter.validate(item)));
});
