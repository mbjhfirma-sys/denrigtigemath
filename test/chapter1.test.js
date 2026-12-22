const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mathhub-chapter1-'));
process.env.MATHHUB_STORAGE='sqlite';
process.env.MATHHUB_DB_PATH=path.join(dir,'chapter.sqlite');
process.env.MATHHUB_LOCAL_FRACTIONS='1';
process.env.qwen_apikey='synthetic-key';
const chapter=require('../chapter1');
const engine=require('../engine');
const storage=require('../storage');

test('chapter answers come from checked values and reject mismatched content',()=>{
  const id='HF-MAT-C-01-01';
  const classified=chapter.compose(id,{type:'classify',title:'Kend talmængden',values:{value:'√2'}},0,0);
  assert.equal(classified.answer,'Irrationalt tal');
  assert.throws(()=>engine.validate({...classified,answer:'Rationalt tal'}),/disagrees/);
  assert.equal(chapter.compose(id,{type:'compare',title:'Sammenlign tallene',values:{left:'√3',right:'3'}},1,0).answer,'<');
  assert.equal(chapter.compose('HF-MAT-C-01-06',{type:'convert',title:'Skift talform',values:{numerator:1,denominator:4,target:'percent'}},0,0).answer,'25');
  assert.equal(chapter.compose('HF-MAT-C-01-07',{type:'round',title:'Afrund resultatet',values:{value:'2,995',places:2}},0,0).answer,'3,00');
  assert.equal(chapter.compose('HF-MAT-C-01-05',{type:'calculate',title:'Brug regnerækkefølgen',values:{expression:'2+3*4'}},0,0).answer,'14');
});

test('a Qwen lesson is generated on entry, saved, and replaces a wrong answer',async()=>{
  const lessonId='HF-MAT-C-01-01',student='chapter-one-test-student';
  const tasks=Array.from({length:12},(_,i)=>i%3===0
    ?{type:'compare',title:`Sammenlign tal ${i}`,values:{left:String(i%5-2),right:String(i%5+1)}}
    :{type:'classify',title:`Find talmængde ${i}`,values:{value:String(i+1)}});
  const original=global.fetch;
  let calls=0;
  try {
    global.fetch=async (url,options)=>{
      calls++;
      assert.match(url,/qwencloudapi.com\/compatible-mode\/v1\/chat\/completions/);
      const request=JSON.parse(options.body);
      assert.equal(request.model,'qwen3.8-flash');
      const result=calls===1?{tasks}:{type:'compare',title:'Sammenlign på ny',values:{left:'-9',right:'-8'}};
      return {ok:true,status:200,json:async()=>({choices:[{message:{content:JSON.stringify(result)}}],usage:{prompt_tokens:100,completion_tokens:100,total_tokens:200}})};
    };
    const first=await engine.view(student,lessonId);
    assert.equal(first.progress.phase,'video');
    assert.equal((await storage.slotVariants(lessonId,0)).length,1);
    await engine.advance(student,lessonId);
    const practice=await engine.advance(student,lessonId);
    const wrong=await engine.check(student,{lessonId,exerciseId:practice.exercise.id,answer:'>'});
    assert.equal(wrong.progress.feedback.correct,false);
    const replacement=await engine.next(student,lessonId);
    assert.equal(replacement.progress.index,0);
    assert.notEqual(replacement.exercise.id,practice.exercise.id);
    const saved=await storage.exercise(replacement.exercise.id);
    await engine.check(student,{lessonId,exerciseId:saved.id,answer:saved.answer});
    const next=await engine.next(student,lessonId);
    assert.equal(next.progress.index,1);
    assert.equal((await engine.view(student,lessonId)).progress.index,1);
    assert.equal(calls,2);
  } finally {global.fetch=original;}
});
test('a wrong answer continues from stored Qwen material when the provider is unavailable',async()=>{
  const lessonId='HF-MAT-C-01-01',student='chapter-one-test-student';
  const original=global.fetch, key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    global.fetch=async()=>{throw new Error('The model must not be called without a key');};
    const current=await engine.view(student,lessonId);
    assert.equal(current.progress.index,1);
    const exercise=await storage.exercise(current.exercise.id);
    const wrong=exercise.answer==='Helt tal'?'Naturligt tal':'Helt tal';
    await engine.check(student,{lessonId,exerciseId:exercise.id,answer:wrong});
    const next=await engine.next(student,lessonId);
    assert.equal(next.progress.index,1);
    assert.notEqual(next.exercise.id,exercise.id);
    assert.equal((await storage.exercise(next.exercise.id)).source,'ai-bank-remix');
  } finally { process.env.qwen_apikey=key;global.fetch=original; }
});
test.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
