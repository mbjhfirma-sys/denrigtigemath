const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
process.env.MATHHUB_STORAGE='sqlite';
process.env.MATHHUB_DB_PATH=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'mathhub-exponential-table-')),'bank.sqlite');
const chapter=require('../chapter1');
const storage=require('../storage');
const curriculum=require('../data/curriculum.json');
const lesson=curriculum.chapters.find(c=>c.id==='HF-MAT-C-11').lessons.find(l=>l.id==='HF-MAT-C-11-07');

test('table contract checks forward, backward and per-unit factor',()=>{
  const values={b:800,rate:20,x:2};
  for(const [mode,answer] of [['forward','1152'],['backward','960'],['factor','1.2']]){
    const item=chapter.compose(lesson.id,{type:'linearSolution',title:'Udfyld tabellen',values:{...values,mode}},mode==='factor'?3:1,0);
    assert.equal(item.answer,answer);
    assert.equal(item.visual.kind,'exponentialTable');
    assert.equal(chapter.validate(item).answer,answer);
  }
  assert.equal(chapter.compose(lesson.id,{type:'linearClaim',title:'Kontrollér faktor',values:{...values,claimFactor100:120}},8,0).answer,'Ja');
  assert.equal(chapter.compose(lesson.id,{type:'linearClaim',title:'Kontrollér faktor',values:{...values,claimFactor100:125}},9,0).answer,'Nej');
  assert.throws(()=>chapter.compose(lesson.id,{type:'linearSolution',title:'Dårlig tabel',values:{...values,rate:-100,mode:'forward'}},0,0));
});

test('Qwen batch plan yields varied checked table tasks',async()=>{
  const sequence=['linearSolution','linearSolution','linearBalance','linearSolution','linearClaim','linearSolution','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{
    calls++;
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    return {tasks:Array.from({length:4},(_,index)=>{const slot=start+index;return {type:sequence[slot],title:`Tabel opgave ${slot+1}`,focus:`Undersøg tabelværdi ${slot+1}`,values:{b:100+slot*100,rate:slot%2?20:-20,x:slot%2?3:2}};})};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.slice(0,8).filter(e=>e.input==='number').length>=5);
  items.forEach(chapter.validate);
});

test('wrong table answer gets a checked replacement at the same skill',async()=>{
  const lessonId=lesson.id,slot=0,previousKey=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    const first=chapter.compose(lessonId,{type:'linearSolution',title:'Udfyld tabellen',values:{b:300,rate:20,x:2,mode:'forward'}},slot,70);
    await storage.addExercise(first);
    await chapter.ensureReplacement(lesson,slot,'linearSolution',first.id);
    const next=await chapter.pick(lessonId,slot,[first.id],'table-replacement-student');
    assert(next);
    assert.notEqual(next.id,first.id);
    assert.equal(next.values.mode,'forward');
    assert.equal(next.values.x,2);
    assert.equal(Math.sign(next.values.rate),1);
    chapter.validate(next);
  } finally {process.env.qwen_apikey=previousKey;}
});

test('beginning value contract divides by the full power',()=>{
  const lessonId='HF-MAT-C-11-10',values={b:500,rate:20,x:3};
  for(const [mode,answer] of [['fromPoint','500'],['backward','720'],['power','1.728']]){
    const item=chapter.compose(lessonId,{type:'linearSolution',title:'Find begyndelsesværdien',values:{...values,mode}},mode==='power'?3:1,0);
    assert.equal(item.answer,answer);
    assert.equal(item.visual.missing,0);
    chapter.validate(item);
  }
  assert.equal(chapter.compose(lessonId,{type:'linearClaim',title:'Tjek begyndelsesværdien',values:{...values,claimB:500}},8,0).answer,'Ja');
  assert.equal(chapter.compose(lessonId,{type:'linearClaim',title:'Tjek begyndelsesværdien',values:{...values,claimB:600}},9,0).answer,'Nej');
});

test('beginning value Qwen plan yields a complete checked lesson',async()=>{
  const lesson10=curriculum.chapters.find(c=>c.id==='HF-MAT-C-11').lessons.find(l=>l.id==='HF-MAT-C-11-10');
  const sequence=['linearSolution','linearSolution','linearBalance','linearSolution','linearClaim','linearSolution','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{calls++;const start=Number(prompt.match(/position (\d+)-/)[1])-1;return {tasks:Array.from({length:4},(_,index)=>{const slot=start+index;return {type:sequence[slot],title:`Begyndelsesværdi ${slot+1}`,focus:`Undersøg begyndelsesværdi ${slot+1}`,values:{b:100+slot*100,rate:slot%2?20:-20,x:slot%2?3:2}};})};};
  const items=await chapter.generateSmallBatches(lesson10,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert.equal(items[10].values.mode,'fromPoint');
  items.forEach(chapter.validate);
});

test('multi-step percent is compounded and accepts decrease',()=>{
  const lessonId='HF-MAT-C-11-12',values={b:1000,rate:5,x:3};
  for(const [mode,answer] of [['factor','1.157625'],['percent','15.7625'],['value','1157.625']]){
    const item=chapter.compose(lessonId,{type:'linearSolution',title:'Beregn væksten',values:{...values,mode}},mode==='percent'?1:0,0);
    assert.equal(item.answer,answer);
    chapter.validate(item);
  }
  assert.equal(require('../exponential-foundation').intervalPercent(-20,3),'-48.8');
  assert.equal(chapter.compose(lessonId,{type:'linearClaim',title:'Kontrollér væksten',values:{...values,claimPercent:'15.7625'}},8,0).answer,'Ja');
  assert.equal(chapter.compose(lessonId,{type:'linearClaim',title:'Kontrollér væksten',values:{...values,claimPercent:'15'}},9,0).answer,'Nej');
});

test('multi-step lesson has checked factor, percent, value and reasoning positions',async()=>{
  const lesson12=curriculum.chapters.find(c=>c.id==='HF-MAT-C-11').lessons.find(l=>l.id==='HF-MAT-C-11-12');
  const sequence=['linearSolution','linearSolution','linearBalance','linearSolution','linearClaim','linearSolution','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{calls++;const start=Number(prompt.match(/position (\d+)-/)[1])-1;return {tasks:Array.from({length:4},(_,index)=>{const slot=start+index;return {type:sequence[slot],title:`Vækst over tid ${slot+1}`,focus:`Undersøg samlet vækst ${slot+1}`,values:{b:100+slot*100,rate:slot%2?20:-20,x:slot%2?3:2}};})};};
  const items=await chapter.generateSmallBatches(lesson12,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert(items.some(item=>item.values.mode==='percent'));
  items.forEach(chapter.validate);
});

test('two-point contract uses the root matching x distance',()=>{
  const lessonId='HF-MAT-C-11-09',values={b:200,rate:20,x:3};
  for(const [mode,answer] of [['ratio','1.44'],['factor','1.2'],['percent','20']]){
    const item=chapter.compose(lessonId,{type:'linearSolution',title:'Find faktor',values:{...values,mode}},mode==='factor'?0:1,0);
    assert.equal(item.answer,answer);
    chapter.validate(item);
  }
  assert.equal(chapter.compose(lessonId,{type:'linearClaim',title:'Kontrollér faktor',values:{...values,claimFactor100:120}},8,0).answer,'Ja');
  assert.equal(chapter.compose(lessonId,{type:'linearClaim',title:'Kontrollér faktor',values:{...values,claimFactor100:144}},9,0).answer,'Nej');
});

test('two-point Qwen plan varies ratios and checks each task',async()=>{
  const lesson9=curriculum.chapters.find(c=>c.id==='HF-MAT-C-11').lessons.find(l=>l.id==='HF-MAT-C-11-09');
  const sequence=['linearSolution','linearSolution','linearBalance','linearSolution','linearClaim','linearSolution','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{calls++;const start=Number(prompt.match(/position (\d+)-/)[1])-1;return {tasks:Array.from({length:4},(_,index)=>{const slot=start+index;return {type:sequence[slot],title:`To punkter ${slot+1}`,focus:`Undersøg punkter ${slot+1}`,values:{b:100+slot*100,rate:slot%2?20:-20,x:slot%2?3:2}};})};};
  const items=await chapter.generateSmallBatches(lesson9,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(items[0].values.x,3);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  items.forEach(chapter.validate);
});

test('full exponential rule accepts equivalent Danish notation',()=>{
  const notation=require('../exponential-expression');
  assert(notation.equivalent('f(x) = 800 · 1,2^x','800*1.2^x'));
  assert(notation.equivalent('800(1,2)^x','800*1.2^x'));
  assert(notation.equivalent('(1,2)^x · 800','800*1.2^x'));
  assert(!notation.equivalent('800*1.44^x','800*1.2^x'));
  assert.throws(()=>notation.parse('800*process.exit()^x'));
  const lessonId='HF-MAT-C-11-11',values={b:800,rate:20,x:3,mode:'function'};
  const item=chapter.compose(lessonId,{type:'linearSolution',title:'Skriv forskriften',values},3,0);
  assert.equal(item.answerRule,'exponentialFunction');
  assert.equal(item.input,'expression');
  assert.equal(item.answer,'800*1.2^x');
  chapter.validate(item);
  const engine=require('../engine');
  assert(engine.grade(item,'f(x) = 800 · 1,2^x'));
  assert(!engine.grade(item,'f(x) = 800 · 1,44^x'));
});

test('full-rule Qwen plan includes independent written expressions',async()=>{
  const lesson11=curriculum.chapters.find(c=>c.id==='HF-MAT-C-11').lessons.find(l=>l.id==='HF-MAT-C-11-11');
  const sequence=['linearSolution','linearSolution','linearBalance','linearSolution','linearClaim','linearSolution','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{calls++;const start=Number(prompt.match(/position (\d+)-/)[1])-1;return {tasks:Array.from({length:4},(_,index)=>{const slot=start+index;return {type:sequence[slot],title:`Fuld forskrift ${slot+1}`,focus:`Undersøg forskrift ${slot+1}`,values:{b:100+slot*100,rate:slot%2?20:-20,x:slot%2?3:2}};})};};
  const items=await chapter.generateSmallBatches(lesson11,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(items[10].answerRule,'exponentialFunction');
  assert.equal(items[11].answerRule,'exponentialFunction');
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  items.forEach(chapter.validate);
});
