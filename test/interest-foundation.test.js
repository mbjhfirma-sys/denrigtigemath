const test=require('node:test');
const assert=require('node:assert/strict');
const chapter=require('../chapter1');
const engine=require('../engine');
const interest=require('../interest-foundation');
const advanced=require('../interest-advanced');

test('interest, compounding and capital formula round only at the end',()=>{
  assert.equal(interest.capitalCents(1000,5,1),105000);
  assert.equal(interest.capitalCents(1000,10,2),121000);
  assert.equal(interest.capitalCents(2000,5,3),231525);
  const examples=[['01',{principal:1000,rate:5,years:1,mode:'interest'},'50'],['02',{principal:1000,rate:10,years:2},'1210'],['03',{principal:2000,rate:5,years:3},'2315,25'],['04',{principal:1000,rate:10,years:3},'1331'],['05',{principal:1000,rate:10,years:2},'1000']];
  for(const [n,values,answer] of examples) {
    const item=chapter.compose(`HF-MAT-C-08-${n}`,{type:'linearSolution',title:'Beregn renter',values},1,0);
    assert.equal(item.answer,answer);
    assert(engine.grade(item,answer));
    assert(!engine.grade(item,'0'));
    if(n==='05') {assert(!item.prompt.includes('1000'));assert.equal(item.visual.kind,'interestReverse');}
  }
  assert.throws(()=>interest.compose('HF-MAT-C-08-02','linearSolution',{principal:1000,rate:5,years:1}),/Ugyldig/);
  for(const [rate,final] of [[10,'1210'],[-10,'810']]) {
    const item=chapter.compose('HF-MAT-C-08-06',{type:'linearSolution',title:'Find renten',values:{principal:1000,rate,years:2}},1,0);
    assert.equal(item.answer,String(rate));
    assert(item.prompt.includes(final));
    assert(!item.prompt.includes(`${rate} %`));
    assert.equal(item.visual.kind,'interestRate');
    assert(engine.grade(item,String(rate)));
  }
  const terms=chapter.compose('HF-MAT-C-08-07',{type:'linearSolution',title:'Find terminerne',values:{principal:1000,rate:10,years:3}},1,0);
  assert.equal(terms.answer,'3');
  assert(!terms.prompt.includes('1331'));
  assert.equal(terms.visual.kind,'interestTarget');
  assert(engine.grade(terms,'3'));
});

test('monthly and annual effective rates are checked in both directions',()=>{
  assert.equal(advanced.annualHundredths(1),1268);
  assert.equal(advanced.monthlyHundredths(12),95);
  for(const [mode,rate,expected] of [['toAnnual',1,'12,68'],['toMonthly',12,'0,95']]) {
    const item=chapter.compose('HF-MAT-C-08-08',{type:'linearSolution',title:'Omregn rente',values:{mode,rate}},1,0);
    assert.equal(item.answer,expected);
    assert.equal(item.visual.kind,'interestMonthly');
    assert(engine.grade(item,expected));
    assert(!engine.grade(item,mode==='toAnnual'?'12':'1'));
  }
});

test('negative interest checks capital and first whole term below a limit',()=>{
  assert.equal(interest.capitalCents(1000,-5,2),90250);
  const capital=chapter.compose('HF-MAT-C-08-09',{type:'linearSolution',title:'Beregn kapitalen',values:{principal:1000,rate:-5,years:2,mode:'capital'}},1,0);
  assert.equal(capital.answer,'902,50');
  assert(engine.grade(capital,'902,5'));
  const threshold=chapter.compose('HF-MAT-C-08-09',{type:'linearSolution',title:'Find grænsen',values:{principal:1000,rate:-5,years:5,mode:'threshold'}},4,0);
  assert.equal(threshold.answer,'5');
  assert(!threshold.prompt.includes('773,78'));
  assert.equal(threshold.visual.kind,'interestDecline');
  assert(engine.grade(threshold,'5'));
  assert(!engine.grade(threshold,'4'));
});

test('two savings models cross at a checked whole term',()=>{
  const values={principal:1000,gap:100,rate:5,otherRate:10};
  assert.equal(advanced.crossing(values),3);
  const item=chapter.compose('HF-MAT-C-08-10',{type:'linearSolution',title:'Sammenlign opsparinger',values},1,0);
  assert.equal(item.answer,'3');
  assert.equal(item.visual.kind,'interestCompare');
  assert(!item.prompt.includes('3 hele'));
  assert(engine.grade(item,'3'));
  assert(!engine.grade(item,'2'));
  assert.throws(()=>advanced.crossing({...values,gap:500}),/Ugyldige/);
});

test('Qwen batches for all ten interest lessons have checked varied slots',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const n of ['01','02','03','04','05','06','07','08','09','10']) {
    const id=`HF-MAT-C-08-${n}`,lesson=engine.lessonDetail(id);let call=0;
    const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),async()=>{
      const start=call++*4;
      return {tasks:sequence.slice(start,start+4).map((type,index)=>({type,title:`Renteopgave ${start+index+1}`,focus:`Undersøg rente i eksempel ${start+index+1}`,values:{principal:500+100*(start+index),rate:[2,5,10,15][(start+index)%4]}}))};
    });
    assert.equal(items.length,12,id);
    assert.equal(items[8].answer,'Ja',id);
    assert.equal(items[9].answer,'Nej',id);
    assert(items.every(item=>chapter.validate(item)));
  }
});
