#!/usr/bin/env node
// Draft activity plans for every manuscript chapter without publishing student tasks.
const fs=require('node:fs');
const path=require('node:path');
const curriculum=require('../data/curriculum.json');
const {callModel,outputText}=require('../ai_author');

const destination=process.env.MATHHUB_DRAFT_DIR||path.join(__dirname,'..','scratch','curriculum-drafts');
const allowedInputs=new Set(['number','fraction','expression','choice','graph','text']);
const allowedChecks=new Set(['deterministic','rubric-review']);
const allowedVisuals=new Set(['none','number-line','fraction-model','coordinate-grid','function-graph','geometry','data-chart','context-svg']);
const safeText=(value,min,max)=>typeof value==='string'&&value.trim().length>=min&&value.length<=max;
const allowedList=(value,allowed)=>typeof value==='string'&&value.split('|').every(item=>allowed.has(item.trim()));

function prompt(chapter) {
  const lessons=chapter.lessons.map(l=>({id:l.id,title:l.title,objectives:l.objectives,manuscriptExcerpt:l.manuscript.slice(0,850)}));
  return `Du planlægger interaktive matematiklektioner på dansk. Dette er KUN interne kladder. Brug de faktiske læringsmål og manuskriptuddrag. Ingen facit eller påstand om kvalitetssikring. Kapitel: ${chapter.title}. Returnér KUN JSON som {"lessons":[{"id":"...","skill":"konkret matematisk færdighed","activities":["kort aktivitet 1","kort aktivitet 2","kort aktivitet 3"],"input":"number|fraction|expression|choice|graph|text","check":"deterministic|rubric-review","visual":"none|number-line|fraction-model|coordinate-grid|function-graph|geometry|data-chart|context-svg","misconception":"konkret typisk fejl"}]}. Præcis én post pr. lektion i samme rækkefølge. Aktiviteter skal kræve matematik og være forskellige. Vælg rubric-review når facit ikke kan afgøres entydigt af et program. Undgå uunderbyggede historier og giv ikke et facit. Lektioner: ${JSON.stringify(lessons)}`;
}
function validate(chapter,result) {
  if(!result||!Array.isArray(result.lessons)||result.lessons.length!==chapter.lessons.length) throw Error('Wrong lesson count');
  for(const [i,row] of result.lessons.entries()) {
    if(typeof row?.input==='string') row.input=row.input.split('|').map(x=>x.trim()==='table'?'number':x.trim()).filter(x=>allowedInputs.has(x)).join('|');
    if(row?.id!==chapter.lessons[i].id||!safeText(row.skill,8,180)||!Array.isArray(row.activities)||row.activities.length!==3||!row.activities.every(x=>safeText(x,8,180))||new Set(row.activities).size!==3||!allowedList(row.input,allowedInputs)||!allowedList(row.check,allowedChecks)||!allowedList(row.visual,allowedVisuals)||!safeText(row.misconception,8,180)) throw Error(`Invalid draft at ${chapter.lessons[i].id}`);
  }
  return {chapterId:chapter.id,chapterTitle:chapter.title,status:'draft-unreviewed',source:'qwen3.8-flash',lessons:result.lessons};
}
async function generate(chapter) {
  const file=path.join(destination,`${chapter.id}.json`);
  if(fs.existsSync(file)) {try {validate(chapter,JSON.parse(fs.readFileSync(file,'utf8')));return {id:chapter.id,status:'existing'};}catch { /* Replace an invalid draft. */ }}
  const rejected=path.join(destination,'rejected',`${chapter.id}.txt`);
  const key=process.env.qwen_apikey||process.env.QWEN_API_KEY||process.env.DASHSCOPE_API_KEY;
  if(!key) throw Error('Qwen key unavailable');
  if(fs.existsSync(rejected)) {
    const raw=JSON.parse(fs.readFileSync(rejected,'utf8'));
    try {const draft=validate(chapter,raw);fs.writeFileSync(file,JSON.stringify(draft,null,2)+'\n');return {id:chapter.id,status:'recovered',lessons:draft.lessons.length};}
    catch { /* A missing lesson can be requested alone. */ }
    const present=new Set(raw?.lessons?.map(row=>row.id));
    const missing=chapter.lessons.filter(lesson=>!present.has(lesson.id));
    if(Array.isArray(raw?.lessons)&&missing.length>=1&&missing.length<=3&&raw.lessons.length+missing.length===chapter.lessons.length) {
      try {
        const partialChapter={...chapter,lessons:missing};
        const response=await callModel(key,process.env.QWEN_MODEL||'qwen3.8-flash',prompt(partialChapter),'qwen',1600,{maxCalls:40,maxTokens:300000,timeoutMs:90000,thinking:false});
        const addition=JSON.parse(outputText(response)?.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));
        validate(partialChapter,addition);
        const byId=new Map([...raw.lessons,...addition.lessons].map(row=>[row.id,row]));
        const draft=validate(chapter,{lessons:chapter.lessons.map(lesson=>byId.get(lesson.id))});
        fs.writeFileSync(file,JSON.stringify(draft,null,2)+'\n');
        return {id:chapter.id,status:'recovered',lessons:draft.lessons.length};
      } catch { /* Request the full chapter again. */ }
    }
  }
  const response=await callModel(key,process.env.QWEN_MODEL||'qwen3.8-flash',prompt(chapter),'qwen',Math.min(8000,1600+chapter.lessons.length*220),{maxCalls:40,maxTokens:300000,timeoutMs:90000,thinking:false});
  const raw=outputText(response)?.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  let draft;
  try {draft=validate(chapter,JSON.parse(raw));}
  catch(error) {
    fs.mkdirSync(path.join(destination,'rejected'),{recursive:true});
    fs.writeFileSync(rejected,raw||'');
    throw error;
  }
  fs.mkdirSync(destination,{recursive:true});
  fs.writeFileSync(file,JSON.stringify(draft,null,2)+'\n');
  return {id:chapter.id,status:'drafted',lessons:draft.lessons.length};
}
async function main(args=process.argv.slice(2)) {
  const chapters=curriculum.chapters.filter(c=>!args.includes('--chapter')||c.id===args[args.indexOf('--chapter')+1]);
  if(!chapters.length) throw Error('Unknown chapter');
  if(!args.includes('--generate')) {console.log(JSON.stringify({chapters:chapters.length,lessons:chapters.reduce((n,c)=>n+c.lessons.length,0),drafts:chapters.filter(c=>fs.existsSync(path.join(destination,`${c.id}.json`))).length,destination},null,2));return;}
  if(process.env.MATHHUB_AI_AUTHORING!=='1'||process.env.MATHHUB_STORAGE!=='sqlite'||!process.env.MATHHUB_DB_PATH) throw Error('Use explicit AI authoring with isolated SQLite usage tracking');
  const results=[];
  for(let start=0;start<chapters.length;start+=3) {
    const batch=await Promise.all(chapters.slice(start,start+3).map(async chapter=>{
      try {return await generate(chapter);}
      catch(error) {return {id:chapter.id,status:'failed',reason:error.message};}
    }));
    for(const result of batch) {
      results.push(result);
      (result.status==='failed'?console.error:console.log)(JSON.stringify(result));
    }
  }
  const summary={chapters:chapters.length,drafted:results.filter(x=>['drafted','existing','recovered'].includes(x.status)).length,failed:results.filter(x=>x.status==='failed').length};
  console.log(JSON.stringify({summary}));
  if(summary.failed) process.exitCode=1;
}
if(require.main===module) main().catch(error=>{console.error(error.message);process.exitCode=1});
module.exports={prompt,validate,main};
