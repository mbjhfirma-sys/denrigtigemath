const test=require('node:test');
const assert=require('node:assert/strict');
const chapter=require('../chapter1');
const engine=require('../engine');
const percent=require('../percent-foundation');

const ids=Array.from({length:4},(_,i)=>`HF-MAT-C-07-0${i+1}`);
test('four percent lessons derive answers and reject invalid values',()=>{
  const examples=[
    ['HF-MAT-C-07-01',{percent:25,target:'fraction',mode:'toDecimal',claim:24},'0,25'],
    ['HF-MAT-C-07-02',{percent:20,whole:500,target:'operation',claim:99},'100'],
    ['HF-MAT-C-07-03',{percent:30,whole:100,target:'denominator',claim:31},'30'],
    ['HF-MAT-C-07-04',{percent:25,whole:600,target:'factor',claim:601},'600']
  ];
  for(const [id,values,answer] of examples) {
    const calculation=chapter.compose(id,{type:'linearSolution',title:'Beregn procent',values},1,0);
    assert.equal(calculation.answer,answer);
    assert(engine.grade(calculation,answer));
    assert(!engine.grade(calculation,String(Number(answer.replace(',','.'))+1)));
    const claim=chapter.compose(id,{type:'linearClaim',title:'Kontrollér procent',values},2,0);
    assert.equal(claim.answer,'Nej');
    assert.equal(new Set(chapter.compose(id,{type:'linearBalance',title:'Forstå procent',values},0,0).options).size,3);
  }
  assert.throws(()=>percent.compose(ids[3],'linearSolution',{percent:75,whole:600}),/Ugyldig/);
  assert.throws(()=>percent.compose(ids[2],'linearSolution',{percent:25,whole:0}),/Ugyldig/);
});

test('small Qwen batches stock each percent lesson with twelve checked varied tasks',async()=>{
  for(const id of ids) {
    let call=0;
    const lesson=engine.lessonDetail(id);
    const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),async()=>{
      const start=call++*4,sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
      return {tasks:sequence.slice(start,start+4).map((type,index)=>{
        const slot=start+index,percent=[5,10,15,20,25,30,40,50,60,75,80,5][slot];
        return {type,title:`Procentopgave ${slot+1}`,focus:`Undersøg procent i eksempel ${slot+1}`,values:{percent,whole:id.endsWith('03')?20+20*(slot%10):100+100*(slot%9)}};
      })};
    });
    assert.equal(items.length,12,id);
    assert.equal(items[8].answer,'Ja',id);
    assert.equal(items[9].answer,'Nej',id);
    assert(items.every(item=>chapter.validate(item)));
    assert.equal(new Set(items.slice(0,8).map(item=>`${item.values.percent}:${item.values.whole??''}`)).size,8,id);
  }
});
