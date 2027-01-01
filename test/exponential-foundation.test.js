const test=require('node:test');
const assert=require('node:assert/strict');
const exponential=require('../exponential-foundation');
const chapter=require('../chapter1');
const engine=require('../engine');

test('exact arithmetic distinguishes fixed amount and fixed percent',()=>{
  assert.equal(exponential.linear(100,20,2),'140');
  assert.equal(exponential.exponential(100,20,2),'144');
  assert.equal(exponential.exponential(100,20,3),'172.8');
  assert.equal(exponential.difference(100,20,2),'4');
  assert.equal(exponential.factor(-8),'0.92');
  assert.equal(exponential.exponential(100,-25,3),'42.1875');
  assert.equal(exponential.compose('HF-MAT-C-11-01','linearClaim',{b:100,rate:20,x:2,claimValue:'144'}).answer,'Ja');
  assert.throws(()=>exponential.compose('HF-MAT-C-11-01','linearSolution',{b:100,rate:-50,x:3,mode:'linear'}),/Ugyldige/);
});

test('Qwen batches for exponential introductions cover positive and negative growth',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const id of exponential.lessons) {
    let call=0;
    const items=await chapter.generateSmallBatches(engine.lessonDetail(id),Array(12).fill(0),async()=>{
      const start=call++*4;
      return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Eksponentiel udvikling ${start+i+1}`,focus:`Undersøg væksten ved trin ${start+i+1}`,values:{b:100,rate:20,x:2}}))};
    });
    assert.equal(items.length,12);
    assert.equal(new Set(items.slice(0,8).map(item=>Math.sign(item.values.rate))).size,2);
    assert.equal(items[2].answer,'Ja');
    assert.equal(items[5].answer,'Nej');
    assert.equal(items[8].answer,'Ja');
    assert.equal(items[9].answer,'Nej');
    assert(items.every(item=>chapter.validate(item)));
  }
});
