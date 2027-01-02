const test=require('node:test');
const assert=require('node:assert/strict');
const chapter=require('../chapter1');
const engine=require('../engine');
const advanced=require('../percentage-advanced');

test('relative change, successive factors and percent points have checked answers',()=>{
  const examples=[
    ['HF-MAT-C-07-08',{base:200,change:20},'20'],
    ['HF-MAT-C-07-09',{base:100,first:20,second:-20},'96'],
    ['HF-MAT-C-07-10',{before:20,after:25,mode:'relative'},'25']
  ];
  for(const [id,values,answer] of examples) {
    const item=chapter.compose(id,{type:'linearSolution',title:'Beregn ændringen',values},1,0);
    assert.equal(item.answer,answer);
    assert(engine.grade(item,answer));
    assert(!engine.grade(item,'0'));
  }
  assert.equal(advanced.compose('HF-MAT-C-07-10','linearSolution',{before:50,after:40,mode:'points'}).answer,'-10');
  const repeated=chapter.compose('HF-MAT-C-07-09',{type:'linearSolution',title:'To ændringer',values:{base:100,first:20,second:-20}},1,0);
  assert.match(chapter.wrongFeedback(repeated,'100'),/anden procentændring/);
  const points=chapter.compose('HF-MAT-C-07-10',{type:'linearSolution',title:'Procentpoint',values:{before:20,after:25,mode:'points'}},1,0);
  assert.match(chapter.wrongFeedback(points,'25'),/relative ændring/);
  assert.throws(()=>advanced.compose('HF-MAT-C-07-09','linearSolution',{base:100,first:20,second:0}),/Ugyldig/);
});

test('all three advanced percent lessons accept checked Qwen batches',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const n of [8,9,10]) {
    const id=`HF-MAT-C-07-${String(n).padStart(2,'0')}`,lesson=engine.lessonDetail(id);let call=0;
    const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),async()=>{
      const start=call++*4;
      return {tasks:sequence.slice(start,start+4).map((type,index)=>{
        const slot=start+index;
        const values=n===8?{base:100+100*(slot%10),change:10+10*(slot%3)}:n===9?{base:100+100*(slot%10),first:10,second:-20}:{before:[20,25,40,50][slot%4],after:[25,30,45,55][slot%4]};
        return {type,title:`Procentopgave ${slot+1}`,focus:`Undersøg ændring i eksempel ${slot+1}`,values};
      })};
    });
    assert.equal(items.length,12,id);
    assert.equal(items[8].answer,'Ja',id);
    assert.equal(items[9].answer,'Nej',id);
    assert(items.every(item=>chapter.validate(item)));
  }
});
