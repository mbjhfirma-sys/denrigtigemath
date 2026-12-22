const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');

const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mathhub-ai-test-'));
process.env.MATHHUB_DB_PATH=path.join(dir,'mathhub.sqlite');
const {callModel,outputText,tokenUsage,buildCandidate}=require('../ai_author');
const storage=require('../storage');
const engine=require('../engine');
const provider=require('../provider').createProvider();

test('Interactions response selects model output and records bounded usage without a live call',async()=>{
  const body={steps:[{type:'thought',summary:[{text:'internal'}]},{type:'model_output',content:[{type:'text',text:'{"title":"Brøker"}'}]}],usage:{input_tokens:12,output_tokens:8,total_tokens:20}};
  assert.equal(outputText(body),'{"title":"Brøker"}');
  assert.deepEqual(tokenUsage(body,'test'),{inputTokens:12,outputTokens:8,totalTokens:20});
  const originalFetch=global.fetch;
  let calls=0;
  try{
    global.fetch=async (url,options)=>{
      calls++;
      assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/interactions');
      assert.equal(options.method,'POST');
      assert.equal(options.headers['x-goog-api-key'],'synthetic-test-key');
      assert.deepEqual(JSON.parse(options.body),{model:'gemini-4-hydrogen',input:'Skriv en brøkhistorie'});
      return {ok:true,status:200,json:async()=>body};
    };
    assert.equal(outputText(await callModel('synthetic-test-key','gemini-4-hydrogen','Skriv en brøkhistorie')),'{"title":"Brøker"}');
  }finally{global.fetch=originalFetch;}
  assert.equal(calls,1);
  const usage=await storage.usageSince(new Date().toISOString().slice(0,10)+'T00:00:00.000Z');
  assert.equal(usage.calls,1);
  assert.equal(usage.tokens,20);
});

test('a synthetic second-lesson story keeps the checked mathematics and visual',async()=>{
  const scaffold=provider.authorExercise({lesson:engine.lessonDetail('HF-MAT-C-02-02'),slot:6,variant:3});
  const story={title:'Togturene',prompt:`Sofie har kørt ${scaffold.visual.filled} af sine ${scaffold.visual.parts} planlagte togture. Hvilken brøkdel af turene er det, forkortet helt?`,hint:'Forkort tæller og nævner med den samme faktor.'};
  const candidate=buildCandidate(scaffold,story,'gemini-4-hydrogen');
  assert.equal(candidate.source,'ai');
  assert.equal(candidate.answer,scaffold.answer);
  assert.deepEqual(candidate.visual,scaffold.visual);
  assert.throws(()=>buildCandidate(scaffold,{...story,prompt:'Sofie har kørt 99 af sine ture. Hvor stor en del?'},'gemini-4-hydrogen'),/quantities/);
  assert.throws(()=>buildCandidate(scaffold,{...story,prompt:`På en arbejdsplads drikker ${scaffold.visual.filled} af ${scaffold.visual.parts} kolleger kaffe. Hvilken brøkdel er det?`},'gemini-4-hydrogen'),/context/);
});

test('OpenAI Responses adapter reads JSON output without a paid request',async()=>{
  const originalFetch=global.fetch;
  try{
    global.fetch=async (url,options)=>{
      assert.equal(url,'https://api.openai.com/v1/responses');
      assert.equal(options.headers.Authorization,'Bearer synthetic-test-key');
      const request=JSON.parse(options.body);
      assert.equal(request.model,'gpt-6-luna');
      assert.equal(request.text.format.type,'json_object');
      return {ok:true,status:200,json:async()=>({output:[{type:'message',content:[{type:'output_text',text:'{"exercises":[]}'}]}],usage:{input_tokens:23,output_tokens:9,total_tokens:32}})};
    };
    const body=await callModel('synthetic-test-key','gpt-6-luna','Return JSON','openai');
    assert.equal(outputText(body),'{"exercises":[]}');
  }finally{global.fetch=originalFetch;}
});

test('Qwen compatible adapter uses the EU endpoint and reads chat output',async()=>{
  const originalFetch=global.fetch;
  try{
    global.fetch=async (url,options)=>{
      assert.equal(url,'https://eu-central-1.maas.qwencloudapi.com/compatible-mode/v1/chat/completions');
      assert.equal(options.headers.Authorization,'Bearer synthetic-test-key');
      assert.deepEqual(JSON.parse(options.body).messages,[{role:'user',content:'Skriv én brøkopgave'}]);
      assert.equal(JSON.parse(options.body).model,'qwen3.8-flash');
      assert.equal(JSON.parse(options.body).enable_thinking,true);
      return {ok:true,status:200,json:async()=>({choices:[{message:{content:'{"exercises":[]}'}}],usage:{prompt_tokens:20,completion_tokens:10,total_tokens:30}})};
    };
    const body=await callModel('synthetic-test-key','qwen3.8-flash','Skriv én brøkopgave','qwen',1000);
    assert.equal(outputText(body),'{"exercises":[]}');
    assert.deepEqual(tokenUsage(body,'test'),{inputTokens:20,outputTokens:10,totalTokens:30});
  }finally{global.fetch=originalFetch;}
});

test.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
