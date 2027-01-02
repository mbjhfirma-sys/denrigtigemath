const test=require('node:test');
const assert=require('node:assert/strict');
const chapter=require('../chapter1');
const engine=require('../engine');

test('independent input determines contextual price or water amount',()=>{
  const sandwich=chapter.compose('HF-MAT-C-09-02',{type:'linearSolution',title:'Beregn prisen',values:{context:'sandwich',rate:30,x:3}},1,0);
  assert.equal(sandwich.answer,'90');
  assert(engine.grade(sandwich,'90'));
  const water=chapter.compose('HF-MAT-C-09-02',{type:'linearBalance',title:'Vælg variablen',values:{context:'water',rate:5,x:4,target:'dependent'}},3,0);
  assert.equal(water.answer,'Vandmængde i liter');
  assert.equal(water.visual.kind,'functionContext');
});

test('function notation uses name and input without treating f(x) as multiplication',()=>{
  const linear=chapter.compose('HF-MAT-C-09-03',{type:'linearSolution',title:'Beregn værdien',values:{kind:'linear',name:'f',a:2,b:3,x:3}},1,0);
  assert.equal(linear.answer,'9');
  const square=chapter.compose('HF-MAT-C-09-03',{type:'linearSolution',title:'Beregn værdien',values:{kind:'square',name:'g',a:1,b:1,x:3}},4,0);
  assert.equal(square.answer,'10');
  assert.equal(square.visual.name,'g');
  const meaning=chapter.compose('HF-MAT-C-09-03',{type:'linearBalance',title:'Læs notationen',values:{kind:'linear',name:'f',a:2,b:3,x:3,target:'meaning'}},6,0);
  assert.equal(meaning.answer,'Funktionens værdi ved det valgte input');
  assert(engine.grade(square,'10'));
});

test('function values cover signed input, squares and rental fees',()=>{
  const linear=chapter.compose('HF-MAT-C-09-05',{type:'linearSolution',title:'Beregn værdien',values:{form:'linear',a:2,b:3,x:-3}},1,0);
  assert.equal(linear.answer,'-3');
  const square=chapter.compose('HF-MAT-C-09-05',{type:'linearSolution',title:'Beregn værdien',values:{form:'square',a:1,b:7,x:-2}},4,0);
  assert.equal(square.answer,'11');
  const rental=chapter.compose('HF-MAT-C-09-05',{type:'linearSolution',title:'Beregn prisen',values:{form:'rental',a:20,b:30,x:3}},7,0);
  assert.equal(rental.answer,'90');
  assert.equal(rental.visual.kind,'rentalFunction');
  assert(engine.grade(rental,'90'));
});

test('function reasoning asks about the actual function mistake',()=>{
  const reason=chapter.compose('HF-MAT-C-09-05',{type:'reason',title:'Forstå metoden',values:{baseType:'linearClaim',baseValues:{form:'square',a:1,b:2,x:-2,claim:6}}},8,0);
  assert.match(reason.prompt,/funktionsværdien/);
  assert.match(reason.options[1],/inputtallet/);
  assert(engine.grade(reason,reason.answer));
});

test('Qwen contracts cover both situations and both function names',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const id of ['HF-MAT-C-09-02','HF-MAT-C-09-03','HF-MAT-C-09-05']) {
    let call=0;
    const items=await chapter.generateSmallBatches(engine.lessonDetail(id),Array(12).fill(0),async()=>{
      const start=call++*4;
      return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Funktionsopgave ${start+i+1}`,focus:`Undersøg situationen i eksempel ${start+i+1}`,values:id.endsWith('02')?{context:'sandwich',rate:30,x:1+(start+i)%8}:id.endsWith('03')?{kind:'linear',name:'f',a:2,b:start+i,x:-3+(start+i)%9}:{form:'linear',a:2,b:3,x:-3+(start+i)%9}}))};
    });
    assert.equal(items.length,12,id);
    assert.equal(items[8].answer,'Ja',id);
    assert.equal(items[9].answer,'Nej',id);
    assert(items.every(item=>chapter.validate(item)));
  }
});
