const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');

const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mathhub-generated-test-'));
process.env.MATHHUB_DB_PATH=path.join(dir,'mathhub.sqlite');
const storage=require('../storage');
const engine=require('../engine');
const generated=require('../generated_exercise');
const stock=require('../ai_stock');
const types=['sum','sumNumerator','commonDenominator','rewriteFirst','sum','sum','sum','sum','whySameDenominator','estimateOne','sum','sum'];

function batch(variant) {
  return {exercises:types.map((objective,slot)=>{
    const equal=['sumNumerator','whySameDenominator'].includes(objective);
    const values={n1:1+variant,d1:4+variant,n2:1,d2:equal?4+variant:3+variant};
    const {input,answer}=generated.expected(objective,values);
    return {objective,values,visual:{kind:'addBars',partsA:values.d1,filledA:values.n1,partsB:values.d2,filledB:values.n2,theme:slot===6?'journey':'plain'},
      title:`Regn på brøkerne ${slot}`,prompt:slot===6?`På en cykeltur kører Ida ${values.n1}/${values.d1} af ruten og derefter ${values.n2}/${values.d2} af den samme rute. Hvor meget er det?`:`Hvor meget giver ${values.n1}/${values.d1} plus ${values.n2}/${values.d2} i opgave ${slot}?`,input,answer,
      hint:'Find først en fællesnævner for de to brøker.',solution:`Brug en fællesnævner. Det korrekte svar er ${answer}.`,misconception:'Stykkerne skal først have samme størrelse.',
      ...(input==='choice'?{options:[answer,'Et andet svar','Et tredje svar']}: {})};
  })};
}

test('checked solutions handle common denominators and sums around one whole',async()=>{
  assert.match(generated.workedSolution('sum',{n1:1,d1:2,n2:1,d2:3}),/3\/6 \+ 2\/6 = 5\/6/);
  assert.equal(generated.expected('estimateOne',{n1:2,d1:3,n2:3,d2:4}).answer,'Større end 1');
  assert.equal(generated.expected('estimateOne',{n1:1,d1:2,n2:1,d2:2}).answer,'Præcis 1');
  assert.match(generated.workedSolution('findDenominatorError',{n1:1,d1:2,n2:1,d2:3}),/fællesnævner/);
});

test('model-authored batch is mathematically checked and activates the lesson only when stocked',async()=>{
  const manuscript=engine.lessonDetail(generated.lessonId);
  assert.match(generated.instruction(manuscript,0),/fællesnævner/i);
  assert.equal((await engine.view('first-student-01')).curriculum.chapters[1].lessons[2].ready,false);
  await assert.rejects(generated.importBatch({...batch(0),exercises:batch(0).exercises.map((e,i)=>i===4?{...e,answer:'9/10'}:e)},0,'synthetic-model',storage),/Answer does not match/);
  assert.equal(await storage.exercise(`${generated.lessonId}-0-0`),null);
  for(let variant=0;variant<3;variant++){
    const exercises=await generated.importBatch(batch(variant),variant,'synthetic-model',storage);
    assert.equal(exercises.length,12);
    assert.notEqual(exercises[0].solution,exercises[0].authoredSolution);
    assert.match(exercises[0].solution,/Fællesnævneren/);
    assert.equal(await storage.lessonReady(generated.lessonId),variant===2);
    if(variant===0){
      const wrongSkill=batch(1);
      wrongSkill.exercises[0].objective='commonDenominator';
      Object.assign(wrongSkill.exercises[0],generated.expected('commonDenominator',wrongSkill.exercises[0].values));
      wrongSkill.exercises[0].solution=`Fællesnævneren er ${wrongSkill.exercises[0].answer}.`;
      await assert.rejects(generated.importBatch(wrongSkill,1,'synthetic-model',storage),/same skill/);
      assert.equal(await storage.exercise(`${generated.lessonId}-0-1`),null);
      const wrongProfile=batch(1);
      const task=wrongProfile.exercises[0];
      task.values.d2=task.values.d1;
      task.visual.partsB=task.values.d2;
      Object.assign(task,generated.expected(task.objective,task.values));
      task.prompt=`Hvad giver ${task.values.n1}/${task.values.d1} plus ${task.values.n2}/${task.values.d2} tilsammen?`;
      task.solution=`Summen er ${task.answer}.`;
      await assert.rejects(generated.importBatch(wrongProfile,1,'synthetic-model',storage),/denominator pattern/);
      assert.equal(await storage.exercise(`${generated.lessonId}-0-1`),null);
    }
  }
  assert.equal((await engine.view('first-student-01')).curriculum.chapters[1].lessons[2].ready,true);
  await assert.rejects(generated.importBatch(batch(2),2,'synthetic-model',storage),/already exists/);
  const corrupted=batch(4);
  corrupted.exercises[0].visual.filledA=3;
  await assert.rejects(generated.importBatch(corrupted,4,'synthetic-model',storage),/Visual does not match/);
});

test('AI bank supports a whole lesson, wrong answer replacement and saved progress',async()=>{
  const id='generated-student-01',lessonId=generated.lessonId;
  let page=await engine.view(id,lessonId);
  assert.equal(page.progress.phase,'video');
  page=await engine.advance(id,lessonId);
  page=await engine.advance(id,lessonId);
  const first=page.exercise.id;
  const firstValues=(await storage.exercise(first)).values;
  page=await engine.check(id,{lessonId,exerciseId:first,answer:`${firstValues.n1+firstValues.n2}/${firstValues.d1+firstValues.d2}`});
  assert.equal(page.progress.feedback.correct,false);
  assert.match(page.progress.feedback.text,/lagt nævnerne sammen/);
  assert.equal((await engine.view(id,lessonId)).progress.feedback.correct,false);
  page=await engine.next(id,lessonId);
  assert.equal(page.progress.index,0);
  assert.notEqual(page.exercise.id,first);
  for(let slot=0;slot<12;slot++){
    const stored=await storage.exercise(page.exercise.id);
    assert.equal(generated.validate(stored).answer,stored.answer);
    page=await engine.check(id,{lessonId,exerciseId:page.exercise.id,answer:stored.answer});
    assert.equal(page.progress.feedback.correct,true);
    page=await engine.next(id,lessonId);
  }
  assert.equal(page.progress.phase,'done');
  assert.equal(page.progress.completed.length,12);
  assert.equal(page.progress.independentSuccess,2);
  assert.equal((await engine.view(id,lessonId)).progress.phase,'done');
});

test('exhaustion keeps feedback and position until a validated replacement arrives',async()=>{
  const id='stock-student-01',lessonId=generated.lessonId;
  await engine.advance(id,lessonId);
  let page=await engine.advance(id,lessonId);
  for(let attempt=0;attempt<3;attempt++){
    page=await engine.check(id,{lessonId,exerciseId:page.exercise.id,answer:'99/100'});
    assert.equal(page.progress.feedback.correct,false);
    if(attempt<2){
      page=await engine.next(id,lessonId);
      assert.equal(page.progress.index,0);
    }
  }
  const exhaustedId=page.exercise.id;
  assert.equal(await engine.replacementNeeded(id,lessonId),0);
  await assert.rejects(engine.next(id,lessonId),error=>error.status===503);
  page=await engine.view(id,lessonId);
  assert.equal(page.exercise.id,exhaustedId);
  assert.equal(page.progress.feedback.correct,false);
  assert.equal(page.progress.attempts,3);
  const newExercise=await generated.importOne(batch(3).exercises[0],0,3,'synthetic-model',storage);
  assert.equal(newExercise.objective,(await storage.exercise(exhaustedId)).objective);
  page=await engine.next(id,lessonId);
  assert.equal(page.progress.index,0);
  assert.equal(page.progress.feedback,null);
  assert.equal(page.exercise.id,newExercise.id);
});

test('on-demand stock is gated and uses one synthetic provider response per slot',async()=>{
  assert.equal(stock.enabled(),false);
  assert.equal(await stock.refill(1),null);
  const originalFetch=global.fetch;
  const keys=['MATHHUB_AI_AUTHORING','MATHHUB_AI_ON_DEMAND','MATHHUB_AI_PROVIDER','OPENAI_API_KEY','OPENAI_MODEL'];
  const before=Object.fromEntries(keys.map(key=>[key,process.env[key]]));
  let calls=0;
  try{
    Object.assign(process.env,{MATHHUB_AI_AUTHORING:'1',MATHHUB_AI_ON_DEMAND:'1',MATHHUB_AI_PROVIDER:'openai',OPENAI_API_KEY:'synthetic-key',OPENAI_MODEL:'gpt-6-luna'});
    global.fetch=async (url,options)=>{
      calls++;
      assert.equal(url,'https://api.openai.com/v1/responses');
      const request=JSON.parse(options.body);
      assert.equal(request.max_output_tokens,1500);
      assert.doesNotMatch(request.input,/stock-student-01/);
      return {ok:true,status:200,json:async()=>({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(batch(3).exercises[1])}]}],usage:{input_tokens:50,output_tokens:100,total_tokens:150}})};
    };
    const [one,two]=await Promise.all([stock.refill(1),stock.refill(1)]);
    assert.equal(one.id,two.id);
    assert.equal(calls,1);
    assert.equal((await storage.slotVariants(generated.lessonId,1)).length,4);
  }finally{
    global.fetch=originalFetch;
    for(const key of keys) before[key]===undefined?delete process.env[key]:process.env[key]=before[key];
  }
});

test('HTTP next keeps feedback on outage and resumes after safe replenishment',async()=>{
  const server=require('../server');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base=`http://127.0.0.1:${server.address().port}`;
  const id='http-student-01',lessonId=generated.lessonId;
  const originalFetch=global.fetch;
  const keys=['MATHHUB_AI_AUTHORING','MATHHUB_AI_ON_DEMAND','MATHHUB_AI_PROVIDER','OPENAI_API_KEY','OPENAI_MODEL'];
  const before=Object.fromEntries(keys.map(key=>[key,process.env[key]]));
  const send=()=>originalFetch(`${base}/api/next`,{method:'POST',headers:{'x-demo-id':id,'Content-Type':'application/json'},body:JSON.stringify({lessonId})});
  try{
    await engine.advance(id,lessonId);
    let page=await engine.advance(id,lessonId);
    for(let slot=0;slot<2;slot++){
      const answer=(await storage.exercise(page.exercise.id)).answer;
      page=await engine.check(id,{lessonId,exerciseId:page.exercise.id,answer});
      page=await engine.next(id,lessonId);
    }
    assert.equal(page.progress.index,2);
    for(let n=0;n<3;n++){
      page=await engine.check(id,{lessonId,exerciseId:page.exercise.id,answer:'99/100'});
      if(n<2) page=await engine.next(id,lessonId);
    }
    const exhaustedId=page.exercise.id;
    process.env.MATHHUB_AI_AUTHORING='0';
    const unavailable=await send();
    assert.equal(unavailable.status,503);
    assert.equal((await engine.view(id,lessonId)).progress.feedback.correct,false);
    assert.equal((await engine.view(id,lessonId)).exercise.id,exhaustedId);
    Object.assign(process.env,{MATHHUB_AI_AUTHORING:'1',MATHHUB_AI_ON_DEMAND:'1',MATHHUB_AI_PROVIDER:'openai',OPENAI_API_KEY:'synthetic-key',OPENAI_MODEL:'gpt-6-luna'});
    let modelCalls=0;
    global.fetch=async (url,options)=>{
      if(!String(url).startsWith('https://api.openai.com/')) return originalFetch(url,options);
      modelCalls++;
      assert.doesNotMatch(JSON.parse(options.body).input,/http-student-01/);
      return {ok:true,status:200,json:async()=>({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(batch(3).exercises[2])}]}],usage:{input_tokens:50,output_tokens:100,total_tokens:150}})};
    };
    const resumed=await send();
    assert.equal(resumed.status,200);
    const data=await resumed.json();
    assert.equal(data.progress.index,2);
    assert.equal(data.progress.feedback,null);
    assert.notEqual(data.exercise.id,exhaustedId);
    assert.equal(modelCalls,1);
  }finally{
    global.fetch=originalFetch;
    for(const key of keys) before[key]===undefined?delete process.env[key]:process.env[key]=before[key];
    await new Promise(resolve=>server.close(resolve));
  }
});

test.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
