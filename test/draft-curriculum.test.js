const test=require('node:test');
const assert=require('node:assert/strict');
const curriculum=require('../data/curriculum.json');
const draft=require('../scripts/draft-curriculum');

test('batch draft input covers every chapter and actual manuscript',()=>{
  assert.equal(curriculum.chapters.length,24);
  assert.equal(curriculum.chapters.reduce((sum,c)=>sum+c.lessons.length,0),287);
  for(const chapter of curriculum.chapters) {
    const instruction=draft.prompt(chapter);
    for(const lesson of chapter.lessons) {
      assert(instruction.includes(lesson.id));
      assert(instruction.includes(lesson.manuscript.slice(0,40)));
    }
  }
});

test('batch drafts cannot omit a lesson or silently claim validation',()=>{
  const chapter=curriculum.chapters[0];
  assert.throws(()=>draft.validate(chapter,{lessons:[]}),/count/);
  const rows=chapter.lessons.map(l=>({id:l.id,skill:'Beregn og forklar et matematisk resultat',activities:['Beregn et resultat','Sammenlign to værdier','Forklar en beregning'],input:'number',check:'deterministic',visual:'number-line',misconception:'Bytter rækkefølgen af tallene'}));
  assert.equal(draft.validate(chapter,{lessons:rows}).status,'draft-unreviewed');
  rows[0].id='other';
  assert.throws(()=>draft.validate(chapter,{lessons:rows}),/Invalid draft/);
});
