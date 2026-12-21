const test=require('node:test');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');

test('all remaining fraction lessons complete with checked local variants and saved replacement',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mathhub-fractions-'));
  const script=`
    const assert=require('node:assert/strict');
    const engine=require('./engine'),storage=require('./storage');
    const {ids}=require('./fraction-local');
    (async()=>{
      for(const id of ids){
        const student='test-'+id;
        let page=await engine.view(student,id);
        assert.equal(page.curriculum.chapters.find(c=>c.id==='HF-MAT-C-02').lessons.find(l=>l.id===id).ready,true);
        page=await engine.advance(student,id);
        page=await engine.advance(student,id);
        const original=page.exercise.id;
        const wrong=id.endsWith('07')?'4x/6':page.exercise.input==='number'?'99':'99/1';
        page=await engine.check(student,{lessonId:id,exerciseId:original,answer:wrong});
        assert.equal(page.progress.feedback.correct,false);
        page=await engine.next(student,id);
        assert.equal(page.progress.index,0);
        assert.notEqual(page.exercise.id,original);
        assert.equal((await engine.view(student,id)).exercise.id,page.exercise.id);
        for(let slot=0;slot<12;slot++){
          const exercise=await storage.exercise(page.exercise.id);
          if(!id.endsWith('07')&&slot===5) assert.equal(exercise.input,'choice');
          if(slot>=10) assert.notEqual(exercise.input,'choice');
          page=await engine.check(student,{lessonId:id,exerciseId:exercise.id,answer:exercise.answer});
          assert.equal(page.progress.feedback.correct,true,id+' '+slot);
          page=await engine.next(student,id);
        }
        assert.equal(page.progress.phase,'done');
        assert.equal(page.progress.completed.length,12);
      }
    })().catch(error=>{console.error(error);process.exitCode=1});
  `;
  try{
    execFileSync(process.execPath,['-e',script],{cwd:path.join(__dirname,'..'),env:{...process.env,MATHHUB_LOCAL_FRACTIONS:'1',MATHHUB_STORAGE:'sqlite',MATHHUB_DB_PATH:path.join(dir,'data.sqlite'),DATABASE_URL:''},stdio:'pipe'});
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
