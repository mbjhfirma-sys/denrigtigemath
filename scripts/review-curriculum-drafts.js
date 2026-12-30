#!/usr/bin/env node
// Structural review of every chapter draft. Mathematical and editorial review still follows.
const fs=require('node:fs');
const path=require('node:path');
const curriculum=require('../data/curriculum.json');
const {validate}=require('./draft-curriculum');
const destination=process.env.MATHHUB_DRAFT_DIR||path.join(__dirname,'..','scratch','curriculum-drafts');

function review() {
  const chapters=[],issues=[],inputKinds={},visualKinds={},checkKinds={};
  for(const chapter of curriculum.chapters) {
    const file=path.join(destination,`${chapter.id}.json`);
    if(!fs.existsSync(file)) {chapters.push({id:chapter.id,status:'missing',lessons:chapter.lessons.length});issues.push(`${chapter.id}: missing draft`);continue;}
    try {
      const draft=validate(chapter,JSON.parse(fs.readFileSync(file,'utf8')));
      for(const row of draft.lessons) {
        for(const kind of row.input.split('|')) inputKinds[kind]=(inputKinds[kind]||0)+1;
        for(const kind of row.visual.split('|')) visualKinds[kind]=(visualKinds[kind]||0)+1;
        for(const kind of row.check.split('|')) checkKinds[kind]=(checkKinds[kind]||0)+1;
        if(row.activities.some(activity=>/^(beregn|forklar|undersøg) (et resultat|en beregning|tallene)$/i.test(activity))) issues.push(`${row.id}: generic activity`);
        if(row.check==='deterministic'&&row.input==='text') issues.push(`${row.id}: written answer marked deterministic`);
        if(row.check==='deterministic'&&row.activities.some(activity=>/^(forklar|begrund|argumentér)\b/i.test(activity))) issues.push(`${row.id}: explanation needs a rubric or a specific choice format`);
      }
      chapters.push({id:chapter.id,status:'draft-unreviewed',lessons:draft.lessons.length,reviewFlags:issues.filter(issue=>issue.startsWith(chapter.id)).length});
    } catch(error) {chapters.push({id:chapter.id,status:'invalid',lessons:chapter.lessons.length});issues.push(`${chapter.id}: ${error.message}`);}
  }
  return {summary:{chapters:chapters.length,lessons:curriculum.chapters.reduce((n,c)=>n+c.lessons.length,0),completeDrafts:chapters.filter(c=>c.status==='draft-unreviewed').length,missing:chapters.filter(c=>c.status==='missing').length,invalid:chapters.filter(c=>c.status==='invalid').length,reviewFlags:issues.length,inputs:inputKinds,visuals:visualKinds,checks:checkKinds},issues,chapters,note:'These are unreviewed activity plans, not finished student exercises or verified mathematical content.'};
}
if(require.main===module) console.log(JSON.stringify(review(),null,2));
module.exports={review};
