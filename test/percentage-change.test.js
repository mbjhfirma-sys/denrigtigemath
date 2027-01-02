const test=require('node:test');
const assert=require('node:assert/strict');
const chapter=require('../chapter1');
const engine=require('../engine');
const change=require('../percentage-change');

test('growth rate, factor and final price follow the same signed change',()=>{
  for(const [delta,rate,factor,price] of [[15,'0,15','1,15','230'],[-15,'-0,15','0,85','170']]) {
    for(const [n,answer] of [[5,rate],[6,factor],[7,price]]) {
      const id=`HF-MAT-C-07-0${n}`,item=chapter.compose(id,{type:'linearSolution',title:'Beregn ændringen',values:{base:200,change:delta}},1,0);
      assert.equal(item.answer,answer);
      assert(engine.grade(item,answer));
      assert(!engine.grade(item,'0'));
    }
  }
  assert.throws(()=>change.compose('HF-MAT-C-07-06','linearSolution',{base:200,change:-100}),/Ugyldig/);
});

test('Qwen batches for growth cover rises and falls with checked reasoning',async()=>{
  for(const n of [5,6,7]) {
    const id=`HF-MAT-C-07-0${n}`,lesson=engine.lessonDetail(id),sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
    let call=0;
    const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),async()=>{
      const start=call++*4;
      return {tasks:sequence.slice(start,start+4).map((type,index)=>({type,title:`Procentændring ${start+index+1}`,focus:`Undersøg ændringen i trin ${start+index+1}`,values:{base:100+100*((start+index)%10),change:[5,10,15,20,25,30,40][(start+index)%7]}}))};
    });
    assert.equal(items.length,12);
    assert.equal(items[8].answer,'Ja');
    assert.equal(items[9].answer,'Nej');
    assert.equal(new Set(items.slice(0,8).map(item=>Math.sign(item.values.change))).size,2);
    assert(items.every(item=>chapter.validate(item)));
  }
});
