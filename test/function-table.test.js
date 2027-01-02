const test=require('node:test');
const assert=require('node:assert/strict');
const table=require('../function-table');
const chapter=require('../chapter1');
const engine=require('../engine');

test('a value table computes the missing value and matching graph point',()=>{
  const v={form:'linear',a:2,b:3,start:-2,missing:4};
  assert.equal(table.compose('linearSolution',v).answer,'7');
  assert.equal(table.compose('linearBalance',{...v,target:'pair'}).answer,'(2; 7)');
  assert.equal(table.compose('linearClaim',{...v,claim:6}).answer,'Nej');
});

test('quadratic table does not assume constant neighboring differences',()=>{
  const v={form:'square',a:1,b:0,start:-2,missing:0};
  assert.equal(table.compose('linearSolution',v).answer,'4');
  assert.match(table.compose('linearBalance',{...v,target:'pattern'}).answer,/ikke være konstant/);
  assert.equal(table.compose('linearClaim',{...v,claim:4}).answer,'Ja');
});

test('checked table candidates stock a complete lesson',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let call=0;
  const items=await chapter.generateSmallBatches(engine.lessonDetail('HF-MAT-C-09-06'),Array(12).fill(0),async()=>{
    const start=call++*4;
    return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Værditabel ${start+i+1}`,focus:`Undersøg kolonnen i tabel ${start+i+1}`,values:{form:'linear',a:1+(start+i)%4,b:-4+(start+i)%9,start:-3+(start+i)%5,missing:(start+i)%5}}))};
  });
  assert.equal(items.length,12);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.every(item=>chapter.validate(item)));
  assert(new Set(items.slice(0,8).map(item=>item.values.form)).size===2);
  assert(items.slice(0,8).filter(item=>item.objective==='linearSolution').every(item=>item.input==='number'));
});
