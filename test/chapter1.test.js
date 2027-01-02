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
const polynomial=require('../polynomial');

test('introductory algebra checks equivalent expressions exactly',()=>{
  assert(polynomial.equivalent('3x+5','x+x+x+5'));
  assert(polynomial.equivalent('4x+7+2x-3','6x+4'));
  assert(polynomial.equivalent('2(x+3)','2x+6'));
  assert(polynomial.equivalent('x²','x*x'));
  assert(!polynomial.equivalent('3x+5','8x'));
  assert.throws(()=>polynomial.parse('x^3'),/højst x²|Kun potenser/);
  assert.throws(()=>polynomial.parse('x/2'),/Brug hele tal/);
});

test('algebraic expressions and reduction accept student-written equivalent answers',()=>{
  const first=chapter.compose('HF-MAT-C-04-02',{type:'expressionForm',title:'Skriv et udtryk',values:{bags:3,loose:5,inside:4}},0,0);
  const second=chapter.compose('HF-MAT-C-04-03',{type:'reduceExpression',title:'Saml ens led',values:{first:4,second:2,loose:7,change:-3,inside:2}},0,0);
  assert.equal(first.answer,'3x + 5');
  assert.equal(second.answer,'6x + 4');
  assert.equal(first.answerRule,'polynomial');
  assert(engine.grade(first,'x+x+x+5'));
  assert(engine.grade(second,'2(3x+2)'));
  assert(!engine.grade(second,'6x + 7'));
  assert.throws(()=>engine.validate({...second,answerRule:undefined}),/answer rule/);
  assert.equal(chapter.compose('HF-MAT-C-04-02',{type:'expressionValue',title:'Beregn værdien',values:{bags:3,loose:5,inside:4}},1,0).answer,'17');
  assert.equal(chapter.compose('HF-MAT-C-04-03',{type:'reducePart',title:'Find det konstante led',values:{first:4,second:2,loose:7,change:-3,inside:2,target:'constant'}},1,0).answer,'4');
});
test('both algebra lessons accept varied complete plans with reasoning and independent work',()=>{
  for(const [lessonId,kinds] of [
    ['HF-MAT-C-04-02',['expressionForm','expressionPart','expressionValue','expressionClaim']],
    ['HF-MAT-C-04-03',['reduceExpression','reducePart','reduceValue','reduceClaim']]
  ]) {
    const sequence=[...kinds,...kinds,kinds[3],kinds[3],kinds[0],kinds[0]];
    const tasks=sequence.map((type,i)=>{
      const values=lessonId.endsWith('02')?{bags:2+i%6,loose:1+i%9,inside:2+i%5}:{first:1+i%8,second:2+i%6,loose:1+i%9,change:i%2?-3:2,inside:2+i%4};
      if(type==='expressionPart') values.target=i%2?'coefficient':'constant';
      if(type==='reducePart') values.target=i%2?'constant':'coefficient';
      if(type==='expressionClaim') values.claim=values.bags*values.inside+values.loose+(i===9?0:1);
      if(type==='reduceClaim') {values.claimCoefficient=values.first+values.second;values.claimConstant=values.loose+values.change+(i===9?0:1);}
      return {type,title:`Algebraopgave ${i+1}`,values};
    });
    const raw={tasks,plan:tasks.map((task,i)=>({type:task.type,focus:`Undersøg ${task.type} i eksempel ${i+1}`}))};
    const lesson=engine.lessonDetail(lessonId),items=chapter.plannedItems(lesson,raw,Array(12).fill(0));
    assert.equal(items.length,12);
    assert.notEqual(items[8].answer,items[9].answer);
    assert(items.slice(10).every(item=>item.input==='expression'));
    for(const slot of [8,9]) assert.equal(chapter.compose(lessonId,{type:'reason',title:'Forklar svaret',values:{baseType:kinds[3],baseValues:items[slot].values}},slot,1).input,'choice');
  }
});
test('symbolic algebra replacements keep the same target during a Qwen outage',async()=>{
  const examples=[
    ['HF-MAT-C-04-02','expressionForm',{bags:3,loose:5,inside:4}],
    ['HF-MAT-C-04-03','reducePart',{first:4,second:2,loose:7,change:-3,inside:2,target:'constant'}]
  ];
  const key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    for(const [lessonId,type,values] of examples) {
      const first=chapter.compose(lessonId,{type,title:'Testopgave i algebra',values},0,0);
      await storage.addExercise(first);
      await chapter.ensureReplacement(engine.lessonDetail(lessonId),0,type,first.id);
      const next=await chapter.pick(lessonId,0,[first.id],'algebra-test');
      assert(next);
      assert.equal(next.objective,type);
      if(values.target) assert.equal(next.values.target,values.target);
      assert.notDeepEqual(next.values,values);
    }
  } finally {process.env.qwen_apikey=key;}
});
test('three bracket lessons derive expansions and reject a missing product',()=>{
  const examples=[
    ['HF-MAT-C-04-04',{factor:3,coefficient:1,constant:2},'3x + 6'],
    ['HF-MAT-C-04-05',{leading:5,inside:2,constant:-3},'3x + 3'],
    ['HF-MAT-C-04-06',{left:2,right:3},'x² + 5x + 6']
  ];
  for(const [lessonId,values,answer] of examples) {
    const task=chapter.compose(lessonId,{type:'transformExpression',title:'Omskriv udtrykket',values},0,0);
    assert.equal(task.answer,answer);
    assert(engine.grade(task,answer.replace('²','^2')));
    assert(!engine.grade(task,answer+' + 1'));
    assert.equal(task.answerRule,'polynomial');
  }
  const negative=chapter.compose('HF-MAT-C-04-04',{type:'transformExpression',title:'Gang negativt ind',values:{factor:-2,coefficient:3,constant:-4}},0,0);
  assert.equal(negative.answer,'−6x + 8');
  const binomial=chapter.compose('HF-MAT-C-04-06',{type:'transformPart',title:'Find koefficienten',values:{left:-2,right:4,target:'x'}},1,0);
  assert.equal(binomial.answer,'2');
});

test('parenthesis lessons accept complete varied plans with checked claims',()=>{
  const kinds=['transformExpression','transformPart','transformValue','transformClaim'];
  for(const lessonId of ['HF-MAT-C-04-04','HF-MAT-C-04-05','HF-MAT-C-04-06']) {
    const sequence=[...kinds,...kinds,kinds[3],kinds[3],kinds[0],kinds[0]];
    const tasks=sequence.map((type,i)=>{
      const values=lessonId.endsWith('04')?{factor:i%2?-2:3,coefficient:1+i%4,constant:i%3===0?-2:1+Math.floor(i/4)%4}:lessonId.endsWith('05')?{leading:2+i%7,inside:1+i%6,constant:i%2?-3:2}:{left:i%2?-2:2+Math.floor(i/2)%4,right:i%3?-3:3};
      if(type==='transformPart') values.target=lessonId.endsWith('06')&&i===5?'x2':i%2?'x':'constant';
      if(type==='transformValue') values.at=i%5-2;
      if(type==='transformClaim') {const actual=polynomial.parse(require('../algebra-transform').compose(lessonId,'transformExpression',values).answer);values.claimX2=actual[2];values.claimX=actual[1];values.claimConstant=actual[0]+(i===9?0:1);}
      return {type,title:`Parentesopgave ${i+1}`,values};
    });
    const raw={tasks,plan:tasks.map((task,i)=>({type:task.type,focus:`Undersøg ${task.type} ved omskrivning ${i+1}`}))};
    const items=chapter.plannedItems(engine.lessonDetail(lessonId),raw,Array(12).fill(0));
    assert.equal(items.length,12);
    assert.notEqual(items[8].answer,items[9].answer);
    assert(items.slice(10).every(item=>item.answerRule==='polynomial'));
  }
});
test('parenthesis lessons replace a wrong symbolic answer with the same sign skill',async()=>{
  const examples=[
    ['HF-MAT-C-04-04',{factor:-2,coefficient:3,constant:-4}],
    ['HF-MAT-C-04-05',{leading:5,inside:2,constant:-3}],
    ['HF-MAT-C-04-06',{left:-2,right:3}]
  ];
  const key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    for(const [lessonId,values] of examples) {
      const first=chapter.compose(lessonId,{type:'transformExpression',title:'Omskriv udtrykket',values},0,0);
      await storage.addExercise(first);
      await chapter.ensureReplacement(engine.lessonDetail(lessonId),0,'transformExpression',first.id);
      const next=await chapter.pick(lessonId,0,[first.id],'test');
      assert(next);
      assert.notEqual(next.answer,first.answer);
      if(values.factor) assert.equal(Math.sign(next.values.factor),Math.sign(values.factor));
      if(values.left) assert.equal(Math.sign(next.values.left),Math.sign(values.left));
      if(values.constant) assert.equal(Math.sign(next.values.constant),Math.sign(values.constant));
    }
  } finally {process.env.qwen_apikey=key;}
});
test('substitution lesson keeps parentheses around negative values and checks every term',()=>{
  const lessonId='HF-MAT-C-04-07',values={square:2,linear:3,constant:-4,at:-2};
  const task=chapter.compose(lessonId,{type:'substituteValue',title:'Indsæt tallet',values},0,0);
  assert.equal(task.answer,'-2');
  assert.match(task.solution,/\(-2\)²/);
  assert.equal(chapter.compose(lessonId,{type:'substituteTerm',title:'Beregn kvadratleddet',values:{...values,target:'square'}},1,0).answer,'8');
  assert.equal(chapter.compose(lessonId,{type:'substituteTerm',title:'Beregn x-leddet',values:{...values,target:'linear'}},2,0).answer,'-6');
  assert.equal(chapter.compose(lessonId,{type:'substituteClaim',title:'Kontrollér resultatet',values:{...values,claim:10}},8,0).answer,'Nej');
  const negative=chapter.compose(lessonId,{type:'substituteTerm',title:'Beregn kvadratleddet',values:{square:-1,linear:4,constant:2,at:-3,target:'square'}},1,0);
  assert.match(negative.prompt,/−x²/);
  assert.doesNotMatch(negative.prompt,/−1x²|-1x²/);
});

test('substitution lesson accepts a varied full plan and replaces negative-value tasks',async()=>{
  const lessonId='HF-MAT-C-04-07',sequence=['substituteValue','substituteTerm','substituteClaim','substituteValue','substituteTerm','substituteClaim','substituteValue','substituteTerm','substituteClaim','substituteClaim','substituteValue','substituteValue'];
  const tasks=sequence.map((type,i)=>{const values={square:i%2?-1:2,linear:1+i%5,constant:-4+i%7,at:i%2?-2:3};if(type==='substituteTerm')values.target=i===1?'square':'linear';if(type==='substituteClaim'){const actual=values.square*values.at*values.at+values.linear*values.at+values.constant;values.claim=actual+(i===9?0:1);}return {type,title:`Indsættelse ${i+1}`,values};});
  const raw={tasks,plan:tasks.map((task,i)=>({type:task.type,focus:`Undersøg ${task.type} ved indsættelse ${i+1}`}))};
  const items=chapter.plannedItems(engine.lessonDetail(lessonId),raw,Array(12).fill(0));
  assert.notEqual(items[8].answer,items[9].answer);
  assert(items.slice(10).every(item=>item.input==='number'));
  const first=chapter.compose(lessonId,{type:'substituteValue',title:'Indsæt tallet',values:{square:2,linear:3,constant:-4,at:-2}},0,0);
  await storage.addExercise(first);
  const key=process.env.qwen_apikey;
  try {process.env.qwen_apikey='';await chapter.ensureReplacement(engine.lessonDetail(lessonId),0,'substituteValue',first.id);const next=await chapter.pick(lessonId,0,[first.id],'test');assert(next);assert.equal(Math.sign(next.values.at),-1);} finally {process.env.qwen_apikey=key;}
});
test('all seven algebra lessons are ready in the curriculum',()=>{
  const chapterFour=engine.curriculum.chapters.find(chapter=>chapter.id==='HF-MAT-C-04');
  assert.equal(chapterFour.lessons.length,7);
  assert(chapterFour.lessons.every(lesson=>chapter.ids.includes(lesson.id)));
  assert(chapter.ids.includes('HF-MAT-C-05-01'));
});
test('three equation foundations use checked answers and reject invalid balance operations',()=>{
  const first=chapter.compose('HF-MAT-C-05-02',{type:'linearParts',title:'Læs ligningen',values:{a:3,b:-2,root:4,target:'b'}},0,0);
  assert.equal(first.answer,'-2');
  assert.match(first.prompt,/3x − 2 = 10/);
  const left=chapter.compose('HF-MAT-C-05-01',{type:'linearParts',title:'Læs ligningen',values:{a:3,b:-2,root:4,target:'left'}},0,0);
  assert.equal(left.answerRule,'polynomial');
  assert(engine.grade(left,'x+x+x-2'));
  assert.equal(chapter.compose('HF-MAT-C-05-01',{type:'linearParts',title:'Læs ligningen',values:{a:3,b:-2,root:4,target:'unknown'}},0,0).answer,'Den ubekendte');
  const noZero=chapter.compose('HF-MAT-C-05-01',{type:'linearSolution',title:'Find tallet',values:{a:3,b:0,root:2}},10,0);
  assert.match(noZero.prompt,/3x = 6/);
  assert.doesNotMatch(noZero.prompt,/\+ 0/);
  const solved=chapter.compose('HF-MAT-C-05-01',{type:'linearSolution',title:'Find tallet',values:{a:3,b:-2,root:4}},10,0);
  assert.equal(solved.answer,'4');
  assert.match(solved.solution,/Læg 2 til/);
  assert.equal(chapter.compose('HF-MAT-C-05-01',{type:'linearClaim',title:'Kontrollér',values:{a:3,b:-2,root:4,claim:3}},8,0).answer,'Nej');
  assert.equal(chapter.compose('HF-MAT-C-05-02',{type:'linearKind',title:'Genkend',values:{a:3,b:2,root:4,degree:2}},8,0).answer,'Nej');
  assert.equal(chapter.compose('HF-MAT-C-05-03',{type:'linearBalance',title:'Bevar balancen',values:{a:3,b:2,root:4,operation:'subtract',amount:2}},0,0).answer,'12');
  assert.throws(()=>chapter.compose('HF-MAT-C-05-03',{type:'linearBalance',title:'Bevar balancen',values:{a:3,b:2,root:4,operation:'divide',amount:3}},0,0),/exact answer/);
  assert.throws(()=>engine.validate({...first,answer:'2'}),/disagrees/);
});
test('Qwen plans for the first three equation lessons have varied checked tasks and reasoning',()=>{
  for(const [lessonId,kinds] of [
    ['HF-MAT-C-05-01',['linearParts','linearSolution','linearClaim','linearParts','linearSolution','linearClaim','linearParts','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution']],
    ['HF-MAT-C-05-02',['linearParts','linearSolution','linearKind','linearParts','linearSolution','linearKind','linearParts','linearSolution','linearKind','linearKind','linearSolution','linearSolution']],
    ['HF-MAT-C-05-03',['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearBalance','linearBalance']]
  ]) {
    const tasks=kinds.map((type,i)=>({type,title:`Ligning ${i+1}`,values:{a:1+i%6,b:2,root:1+i%5,...(type==='linearParts'?{target:(lessonId==='HF-MAT-C-05-01'?['left','right','unknown']:['a','b','c'])[i%3]}:{}),...(type==='linearClaim'?{claim:i===9?1+i%5:0}:{}),...(type==='linearKind'?{degree:i===9?2:1}:{}),...(type==='linearBalance'?{operation:i%2?'add':'subtract',amount:2}:{})}}));
    const raw={tasks,plan:tasks.map((task,i)=>({type:task.type,focus:`Undersøg ligningens metode ${i+1}`}))};
    const items=chapter.plannedItems(engine.lessonDetail(lessonId),raw,Array(12).fill(0));
    assert.equal(items.length,12);
    assert.notEqual(items[8].answer,items[9].answer);
    const reason=chapter.compose(lessonId,{type:'reason',title:'Forklar metoden',values:{baseType:items[8].objective,baseValues:items[8].values}},8,1);
    assert.equal(reason.input,'choice');
    assert.equal(new Set(reason.options).size,3);
    if(lessonId==='HF-MAT-C-05-02') {
      const repeated=JSON.parse(JSON.stringify(raw));
      repeated.tasks[1].values={a:tasks[0].values.a,b:tasks[0].values.b,root:tasks[0].values.root};
      assert.throws(()=>chapter.plannedItems(engine.lessonDetail(lessonId),repeated,Array(12).fill(0)),/samme ligning/);
    }
  }
});
test('equation retries preserve the same mathematical goal during a Qwen outage',async()=>{
  const examples=[
    ['HF-MAT-C-05-01','linearParts',{a:2,b:3,root:4,target:'left'}],
    ['HF-MAT-C-05-02','linearKind',{a:3,b:2,root:4,degree:2}],
    ['HF-MAT-C-05-03','linearBalance',{a:3,b:2,root:4,operation:'subtract',amount:2}]
  ];
  const key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    for(const [lessonId,type,values] of examples) {
      const first=chapter.compose(lessonId,{type,title:'Løs ligningen',values},0,0);
      await storage.addExercise(first);
      await chapter.ensureReplacement(engine.lessonDetail(lessonId),0,type,first.id);
      const next=await chapter.pick(lessonId,0,[first.id],'student');
      assert(next);
      assert.equal(next.objective,type);
      assert.notEqual(next.id,first.id);
      if(type==='linearParts') assert.equal(next.values.target,values.target);
      if(type==='linearKind') assert.equal(next.answer,first.answer);
      if(type==='linearBalance') assert.equal(next.values.operation,values.operation);
    }
  } finally {process.env.qwen_apikey=key;}
});
test('one and two step equations use the inverse operation and check both forms',()=>{
  const task=(id,type,values)=>chapter.compose(id,{type,title:'Løs ligningen',values},0,0);
  assert.equal(task('HF-MAT-C-05-04','linearSolution',{a:1,b:5,root:7}).answer,'7');
  assert.equal(task('HF-MAT-C-05-04','linearBalance',{a:1,b:-4,root:14,operation:'add',amount:4}).answer,'14');
  assert.throws(()=>task('HF-MAT-C-05-04','linearSolution',{a:1,b:-4,root:21}),/Invalid linear/);
  assert.equal(task('HF-MAT-C-05-04','linearBalance',{a:1,b:-4,root:10-2,operation:'add',amount:4}).answer,'8');
  assert.throws(()=>task('HF-MAT-C-05-04','linearSolution',{a:2,b:5,root:7}),/does not match/);
  assert.equal(task('HF-MAT-C-05-05','linearBalance',{a:4,b:0,root:5,form:'product',operation:'divide',amount:4}).answer,'5');
  const quotient=task('HF-MAT-C-05-05','linearSolution',{a:3,b:0,root:6,form:'quotient'});
  assert.match(quotient.prompt,/x ÷ 3 = 2/);
  assert.equal(quotient.answer,'6');
  assert.equal(task('HF-MAT-C-05-05','linearBalance',{a:3,b:0,root:6,form:'quotient',operation:'multiply',amount:3}).answer,'6');
  assert.equal(task('HF-MAT-C-05-05','linearSolution',{a:3,b:0,root:24,form:'quotient'}).answer,'24');
  assert.equal(task('HF-MAT-C-05-05','linearClaim',{a:3,b:0,root:24,form:'quotient',claim:24}).answer,'Ja');
  assert.throws(()=>task('HF-MAT-C-05-05','linearSolution',{a:3,b:0,root:5,form:'quotient'}),/does not match/);
  const two=task('HF-MAT-C-05-06','linearSolution',{a:3,b:7,root:5});
  assert.equal(two.answer,'5');
  assert.match(two.solution,/3x = 15/);
  assert.equal(task('HF-MAT-C-05-06','linearBalance',{a:3,b:7,root:5,operation:'subtract',amount:7}).answer,'15');
  assert.throws(()=>task('HF-MAT-C-05-06','linearBalance',{a:3,b:7,root:5,operation:'divide',amount:3}),/inverse/);
});
test('three calculation lessons accept varied Qwen plans with independent solutions',()=>{
  for(const id of ['HF-MAT-C-05-04','HF-MAT-C-05-05','HF-MAT-C-05-06']) {
    const kinds=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
    const tasks=kinds.map((type,i)=>{
      const a=id.endsWith('04')?1:2+i%5;
      const b=id.endsWith('05')?0:i%2?-3:4;
      const form=id.endsWith('05')?(i%2?'quotient':'product'):undefined;
      const root=form==='quotient'?a*(i>=10&&a<=4?2:1):1+i%8;
      const operation=id.endsWith('05')?(form==='quotient'?'multiply':'divide'):(b<0?'add':'subtract');
      const values={a,b,root,...(form?{form}:{}),...(type==='linearBalance'?{operation,amount:id.endsWith('05')?a:Math.abs(b)}:{}),...(type==='linearClaim'?{claim:i===9?root:0}:{})};
      return {type,title:`Ligningsopgave ${i+1}`,values};
    });
    const raw={tasks,plan:tasks.map((task,i)=>({type:task.type,focus:`Løs ligningens delmål ${i+1}`}))};
    const items=chapter.plannedItems(engine.lessonDetail(id),raw,Array(12).fill(0));
    assert.equal(items.length,12);
    assert(items.slice(10).every(item=>item.objective==='linearSolution'));
    assert.notEqual(items[8].answer,items[9].answer);
  }
});
test('a few repeated two-step equations are replaced with checked values',()=>{
  const id='HF-MAT-C-05-06';
  const kinds=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  const tasks=kinds.map((type,i)=>({type,title:`Ligning ${i+1}`,values:{a:2+i%4,b:i%2?3:-4,root:i%8-2,
    ...(type==='linearBalance'?{operation:i%2?'subtract':'add',amount:i%2?3:4}:{}),
    ...(type==='linearClaim'?{claim:i%8-2}:{} )}}));
  tasks[3].values={...tasks[0].values};
  const plan=tasks.map((task,i)=>({type:task.type,focus:`Undersøg ligningens deltrin ${i+1}`}));
  const result=chapter.plannedItems(engine.lessonDetail(id),{tasks,plan},Array(12).fill(0));
  assert.equal(result[3].adjustedValues,true);
  assert.equal(result[3].title,'Løs ligningen');
  assert.equal(result[3].answer,String(result[3].values.a*result[3].values.root));
  assert.equal(new Set(result.slice(0,8).map(x=>`${x.values.a}:${x.values.b}:${x.values.root}`)).size,8);
  chapter.validate(result[3]);
});
test('small Qwen batches retry only the invalid group and yield a complete checked plan',async()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-05-06');
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{
    calls++;
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    const tasks=sequence.slice(start,start+4).map((type,index)=>{
      const slot=start+index,b=slot%2?3:-4,root=slot%8-2;
      const values={a:2+slot%4,b,root,
        ...(type==='linearBalance'?{operation:b<0?'add':'subtract',amount:Math.abs(b)}:{}),
        ...(type==='linearClaim'?{claim:slot===9?root:0}:{})};
      return {type,title:`Ligning ${slot+1}`,focus:`Undersøg matematisk trin ${slot+1}`,values};
    });
    if(calls===1) tasks[1].values.b=0;
    return {tasks};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,4);
  assert.equal(items.length,12);
  assert.equal(new Set(items.slice(0,8).map(x=>`${x.values.a}:${x.values.b}:${x.values.root}`)).size,8);
  items.forEach(chapter.validate);
});
test('one repeated equation in a small batch receives a checked new value',async()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-05-07');
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{
    calls++;
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    const tasks=sequence.slice(start,start+4).map((type,index)=>{
      const slot=start+index,a=3+slot%4,d=1+slot%2,root=slot%8-2;
      const values=slot===8||slot===9?{a,b:slot===8?2:-2,d:a,claim:slot%5,mode:slot===8?'identity':'contradiction'}:
        {a,b:slot%2?3:-2,d,root,...(type==='linearBalance'?{operation:'subtractX',amount:d}:{}),...(type==='linearClaim'?{claim:0}:{})};
      return {type,title:`Ligning ${slot+1}`,focus:`Undersøg matematisk trin ${slot+1}`,values};
    });
    if(start===4) tasks[0].values={...tasks[0].values,...{a:3,b:-2,d:1,root:-2}};
    if(start===4) tasks[1].type='linearSolution';
    return {tasks};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items[4].adjustedValues,true);
  assert.equal(items[5].adjustedType,true);
  assert.equal(items[4].title,'Løs ligningen');
  assert.equal(new Set(items.slice(0,8).map(x=>`${x.values.a}:${x.values.b}:${x.values.d}:${x.values.root}`)).size,8);
  items.forEach(chapter.validate);
});
test('both-sides equations derive the right side, subtraction step and checked solution',()=>{
  const id='HF-MAT-C-05-07',base={a:5,b:-1,d:3,root:9};
  const task=(type,values)=>chapter.compose(id,{type,title:'Løs ligningen',values},0,0);
  const step=task('linearBalance',{...base,operation:'subtractX',amount:3});
  assert.equal(step.answer,'2');
  assert.match(step.prompt,/5x − 1 = 3x \+ 17/);
  assert.equal(step.visual.kind,'linearBothSides');
  const solution=task('linearSolution',base);
  assert.equal(solution.answer,'9');
  assert.match(solution.solution,/2x = 18/);
  assert.equal(task('linearClaim',{...base,claim:9}).answer,'Ja');
  assert.equal(task('linearClaim',{...base,claim:8}).answer,'Nej');
  const all=task('linearClaim',{a:3,b:2,d:3,claim:8,mode:'identity'});
  const none=task('linearClaim',{a:3,b:2,d:3,claim:8,mode:'contradiction'});
  assert.equal(all.answer,'Ja');
  assert.match(all.solution,/alle reelle tal/);
  assert.equal(none.answer,'Nej');
  assert.match(none.solution,/ingen løsning/);
  assert.throws(()=>task('linearBalance',{...base,operation:'subtractX',amount:2}),/Subtract/);
  assert.throws(()=>task('linearSolution',{...base,d:5}),/Invalid both-sides/);
});
test('a Qwen batch plan for both-sides equations keeps all twelve tasks varied',async()=>{
  const id='HF-MAT-C-05-07',lesson=engine.lessonDetail(id);
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{
    calls++;
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    return {tasks:sequence.slice(start,start+4).map((type,index)=>{
      const slot=start+index,a=3+slot%4,d=1+slot%2,root=slot%8-2;
      const values=slot===8||slot===9?{a,b:slot===8?2:-2,d:a,claim:slot%5,mode:slot===8?'identity':'contradiction'}:
        {a,b:slot%2?3:-2,d,root,...(type==='linearBalance'?{operation:'subtractX',amount:d}:{}),...(type==='linearClaim'?{claim:0}:{})};
      return {type,title:`Ligning ${slot+1}`,focus:`Saml x-led og kontrollér trin ${slot+1}`,values};
    })};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert(items.every(item=>item.visual.kind==='linearBothSides'));
  assert.equal(new Set(items.slice(0,8).map(item=>`${item.values.a}:${item.values.b}:${item.values.d}:${item.values.root}`)).size,8);
  items.forEach(chapter.validate);
});
test('special equation cases keep their meaning after a wrong answer',async()=>{
  const lessonId='HF-MAT-C-05-07';
  const originalKey=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    for(const [slot,mode] of [[8,'identity'],[9,'contradiction']]) {
      const first=chapter.compose(lessonId,{type:'linearClaim',title:'Kontrollér ligningen',values:{a:3,b:2,d:3,claim:4,mode}},slot,50);
      await storage.addExercise(first);
      await chapter.ensureReplacement(engine.lessonDetail(lessonId),slot,'linearClaim',first.id);
      const next=await chapter.pick(lessonId,slot,[first.id],'special-case-student');
      assert(next);
      assert.equal(next.values.mode,mode);
      assert.equal(next.answer,first.answer);
      assert.notEqual(next.id,first.id);
      chapter.validate(next);
    }
  } finally {process.env.qwen_apikey=originalKey;}
});
test('parenthesis equations expand both terms and check the original equation',()=>{
  const id='HF-MAT-C-05-08',base={a:3,inside:2,d:4,root:-5};
  const task=(type,values)=>chapter.compose(id,{type,title:'Løs ligningen',values},0,0);
  const step=task('linearBalance',{...base,operation:'expand'});
  assert.equal(step.answer,'6');
  assert.match(step.prompt,/3\(x \+ 2\) = 4x \+ 11/);
  assert.equal(step.visual.kind,'linearParentheses');
  const result=task('linearSolution',base);
  assert.equal(result.answer,'-5');
  assert.match(result.solution,/−x = 5/);
  assert.equal(task('linearClaim',{...base,claim:-5}).answer,'Ja');
  assert.equal(task('linearClaim',{...base,claim:-4}).answer,'Nej');
  assert.throws(()=>task('linearSolution',{...base,d:3}),/Invalid parenthesis/);
  assert.throws(()=>task('linearBalance',{...base,operation:'subtract'}),/Expand/);
});
test('Qwen batches for parenthesis equations yield twelve checked tasks',async()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-05-08');
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{
    calls++;
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    return {tasks:sequence.slice(start,start+4).map((type,index)=>{
      const slot=start+index,a=2+slot%4,d=slot%5===a?0:slot%5,inside=slot%2?2:-2,root=slot-3;
      return {type,title:`Ligning ${slot+1}`,focus:`Undersøg parentestrin ${slot+1}`,values:{a,inside,d,root,...(type==='linearBalance'?{operation:'expand'}:{}),...(type==='linearClaim'?{claim:root}:{})}};
    })};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(new Set(items.slice(0,8).map(item=>`${item.values.a}:${item.values.inside}:${item.values.d}:${item.values.root}`)).size,8);
  items.forEach(chapter.validate);
});
test('fraction equations clear every term with the least common denominator',()=>{
  const id='HF-MAT-C-05-09';
  const task=(type,values)=>chapter.compose(id,{type,title:'Løs ligningen',values},0,0);
  const sum={form:'sum',p:2,q:3,root:12};
  assert.equal(task('linearBalance',{...sum,operation:'clear'}).answer,'5');
  assert.equal(task('linearSolution',sum).answer,'12');
  assert.match(task('linearSolution',sum).solution,/3x \+ 2x = 60/);
  const constants={form:'constants',p:4,q:6,k:2,root:12};
  assert.equal(task('linearBalance',{...constants,operation:'clear'}).answer,'24');
  assert.match(task('linearSolution',constants).solution,/3x \+ 24 = 2x \+ 36/);
  assert.equal(task('linearClaim',{...constants,claim:12}).answer,'Ja');
  assert.equal(task('linearClaim',{...constants,claim:8}).answer,'Nej');
  assert.throws(()=>task('linearSolution',{...sum,p:3,q:3}),/Invalid fraction/);
  assert.throws(()=>task('linearBalance',{...sum,operation:'multiply'}),/Clear/);
});
test('Qwen batches for fraction equations cover both manuscript forms',async()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-05-09');
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{
    calls++;
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    return {tasks:sequence.slice(start,start+4).map((type,index)=>{
      const slot=start+index,form=slot%2?'constants':'sum',root=slot-5;
      return {type,title:`Brøkligning ${slot+1}`,focus:`Fjern nævnerne i trin ${slot+1}`,values:{form,p:2+slot%3,q:5+slot%2,...(slot===5?{e:3}: {root}),...(form==='constants'?{k:2}:{}),...(type==='linearBalance'?{operation:'clear'}:{}),...(type==='linearClaim'?{claim:root}:{})}};
    })};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(new Set(items.slice(0,8).map(item=>item.values.form)).size,2);
  assert.equal(items[5].values.root,0);
  assert.equal(items[5].values.e,undefined);
  items.forEach(chapter.validate);
});
test('checking a solution evaluates both sides of the original equation',()=>{
  const id='HF-MAT-C-05-10';
  const task=(type,values)=>chapter.compose(id,{type,title:'Kontrollér',values},0,0);
  const standard={form:'standard',a:4,b:-3,root:5,claim:5};
  assert.equal(task('linearBalance',standard).answer,'17');
  assert.equal(task('linearSolution',standard).answer,'17');
  assert.equal(task('linearClaim',standard).answer,'Ja');
  assert.equal(task('linearClaim',{...standard,claim:4}).answer,'Nej');
  const both={form:'both',a:3,b:2,d:2,root:7,claim:7};
  assert.equal(task('linearBalance',both).answer,'23');
  assert.equal(task('linearSolution',both).answer,'23');
  const parentheses={form:'parentheses',a:2,inside:3,root:5,claim:8};
  assert.equal(task('linearBalance',parentheses).answer,'22');
  assert.equal(task('linearSolution',parentheses).answer,'16');
  assert.equal(task('linearClaim',parentheses).answer,'Nej');
  assert.throws(()=>task('linearClaim',{...both,d:3}),/Invalid right-hand/);
});
test('Qwen batches for solution checking cover three original equation forms',async()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-05-10');
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearClaim','linearClaim'];
  let calls=0;
  const model=async prompt=>{
    calls++;
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    return {tasks:sequence.slice(start,start+4).map((type,index)=>{
      const slot=start+index,form=['standard','both','parentheses'][slot%3],a=2+slot%4,root=slot-5,claim=root+(slot%2);
      const values={form,a,root,claim,...(form==='parentheses'?{inside:2}: {b:slot%2?3:-2}),...(form==='both'?{d:1}:{})};
      return {type,title:`Kontrol ${slot+1}`,focus:`Beregn begge sider i trin ${slot+1}`,values};
    })};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(new Set(items.slice(0,8).map(item=>item.values.form)).size,3);
  items.forEach(chapter.validate);
});
test('graph equations use the x-coordinate and distinguish intersecting and parallel lines',()=>{
  const id='HF-MAT-C-05-11';
  const task=(type,values)=>chapter.compose(id,{type,title:'Aflæs grafen',values},0,0);
  const base={a:2,b:1,d:1,root:3};
  assert.equal(task('linearBalance',{...base,probe:0}).answer,'1');
  const solved=task('linearSolution',base);
  assert.equal(solved.answer,'3');
  assert.match(solved.solution,/\(3; 7\)/);
  assert.equal(solved.visual.kind,'linearGraph');
  assert.equal(task('linearClaim',{...base,claim:3}).answer,'Ja');
  assert.equal(task('linearClaim',{...base,claim:4}).answer,'Nej');
  const all=task('linearClaim',{a:2,b:1,d:2,claim:0,mode:'coincident'});
  const none=task('linearClaim',{a:2,b:1,d:2,claim:0,mode:'parallel'});
  assert.equal(all.answer,'Ja');
  assert.equal(none.answer,'Nej');
  assert.match(all.solution,/Alle x-værdier/);
  assert.match(none.solution,/ingen løsning/);
  assert.throws(()=>task('linearSolution',{...base,d:2}),/Invalid graph/);
});
test('Qwen graph batches include checked parallel and coincident understanding',async()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-05-11');
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{
    calls++;
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    return {tasks:sequence.slice(start,start+4).map((type,index)=>{
      const slot=start+index,a=1+slot%3,d=a-1,root=-3+slot%7,b=-3+slot%7;
      return {type,title:`Graf ${slot+1}`,focus:`Aflæs skæringen i trin ${slot+1}`,values:{a,b,d,root,...(type==='linearBalance'?{probe:0}:{}),...(type==='linearClaim'?{claim:root}:{})}};
    })};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(items[8].values.mode,'coincident');
  assert.equal(items[9].values.mode,'parallel');
  items.forEach(chapter.validate);
});
test('a wrong graph explanation gets a fresh explanation for the same special case',async()=>{
  const lessonId='HF-MAT-C-05-11',slot=8,key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    const first=chapter.compose(lessonId,{type:'reason',title:'Forklar metoden',values:{baseType:'linearClaim',baseValues:{a:2,b:1,d:2,claim:0,mode:'coincident'}}},slot,80);
    await storage.addExercise(first);
    await chapter.ensureReplacement(engine.lessonDetail(lessonId),slot,'reason',first.id);
    const next=await chapter.pick(lessonId,slot,[first.id],'graph-reason-student');
    assert(next);
    assert.equal(next.values.baseValues.mode,'coincident');
    assert.notEqual(next.id,first.id);
    chapter.validate(next);
  } finally {process.env.qwen_apikey=key;}
});
test('CAS lesson keeps linear and square tasks distinct through Qwen planning',async()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-05-12');
  let calls=0;
  const model=async prompt=>{
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    calls++;
    const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
    return {tasks:Array.from({length:4},(_,index)=>{
      const slot=start+index,type=sequence[slot],square=slot%2===1,root=square?2+slot%7:slot-3;
      return {type,title:`CAS trin ${slot+1}`,focus:`Undersøg CAS-løsning i trin ${slot+1}`,values:{form:square?'square':'linear',a:square?1:3,b:square?0:slot-4,root,claim:slot===9?root+1:root}};
    })};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert.deepEqual(items.slice(0,8).map(item=>item.values.form),['linear','square','linear','square','linear','square','linear','square']);
  items.forEach(chapter.validate);
});
test('a wrong square CAS answer gets a new square equation',async()=>{
  const lessonId='HF-MAT-C-05-12',slot=1,key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    const first=chapter.compose(lessonId,{type:'linearSolution',title:'Læs CAS',values:{form:'square',a:1,b:0,root:4}},slot,70);
    await storage.addExercise(first);
    await chapter.ensureReplacement(engine.lessonDetail(lessonId),slot,'linearSolution',first.id);
    const next=await chapter.pick(lessonId,slot,[first.id],'cas-replacement-student');
    assert(next);
    assert.equal(next.values.form,'square');
    assert.notEqual(next.values.root,4);
    chapter.validate(next);
  } finally {process.env.qwen_apikey=key;}
});
test('word problems keep the fixed fee and use both manuscript contexts',async()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-05-13');
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  let calls=0;
  const model=async prompt=>{
    calls++;
    const start=Number(prompt.match(/position (\d+)-/)[1])-1;
    return {tasks:Array.from({length:4},(_,index)=>{
      const slot=start+index,tickets=slot%2===1,root=tickets?25+slot*5:1+slot%9;
      return {type:sequence[slot],title:`Tekstopgave ${slot+1}`,focus:`Oversæt og fortolk trin ${slot+1}`,values:{context:tickets?'tickets':'rental',a:tickets?4:25,b:tickets?20:40,root,claim:slot===9?root+5:root}};
    })};
  };
  const items=await chapter.generateSmallBatches(lesson,Array(12).fill(0),model);
  assert.equal(calls,3);
  assert.equal(items.length,12);
  assert.equal(items[8].answer,'Ja');
  assert.equal(items[9].answer,'Nej');
  assert.deepEqual(items.slice(0,8).map(item=>item.values.context),['rental','tickets','rental','tickets','rental','tickets','rental','tickets']);
  items.forEach(chapter.validate);
});
test('a wrong ticket answer gets a new ticket problem with the same goal',async()=>{
  const lessonId='HF-MAT-C-05-13',slot=1,key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    const first=chapter.compose(lessonId,{type:'linearSolution',title:'Find billetprisen',values:{context:'tickets',a:4,b:20,root:60}},slot,70);
    await storage.addExercise(first);
    await chapter.ensureReplacement(engine.lessonDetail(lessonId),slot,'linearSolution',first.id);
    const next=await chapter.pick(lessonId,slot,[first.id],'ticket-replacement-student');
    assert(next);
    assert.equal(next.values.context,'tickets');
    assert.notEqual(next.values.root,60);
    chapter.validate(next);
  } finally {process.env.qwen_apikey=key;}
});
test('one checked area plan works for four area and inverse manuscripts',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const [lessonId,shape] of [['HF-MAT-C-06-01','rectangle'],['HF-MAT-C-06-02','triangle'],['HF-MAT-C-06-03','rectangle'],['HF-MAT-C-06-04','triangle']]) {
    const inverse=['HF-MAT-C-06-03','HF-MAT-C-06-04'].includes(lessonId);
    let calls=0;
    const model=async prompt=>{
      calls++;
      const start=Number(prompt.match(/position (\d+)-/)[1])-1;
      return {tasks:Array.from({length:4},(_,index)=>{
        const slot=start+index,width=shape==='rectangle'?2+slot:4+2*(slot%7),height=2+slot%7;
        const answer=inverse?height:shape==='rectangle'?width*height:width*height/2;
        return {type:sequence[slot],title:`Areal trin ${slot+1}`,focus:`Undersøg areal i trin ${slot+1}`,values:{shape,width,height,target:slot===3?'unit':'formula',claim:slot===9?answer+1:answer}};
      })};
    };
    const items=await chapter.generateSmallBatches(engine.lessonDetail(lessonId),Array(12).fill(0),model);
    assert.equal(calls,3);
    assert.equal(items.length,12);
    assert.equal(items[0].values.target,inverse?'step':'meaning');
    assert.equal(items[3].values.target,inverse?'formula':'unit');
    assert.equal(items[8].answer,'Ja');
    assert.equal(items[9].answer,'Nej');
    items.forEach(chapter.validate);
  }
});
test('a wrong area-unit answer keeps the same formula skill',async()=>{
  const lessonId='HF-MAT-C-06-02',slot=3,key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    const first=chapter.compose(lessonId,{type:'linearBalance',title:'Vælg enhed',values:{shape:'triangle',width:8,height:5,target:'unit'}},slot,70);
    await storage.addExercise(first);
    await chapter.ensureReplacement(engine.lessonDetail(lessonId),slot,'linearBalance',first.id);
    const next=await chapter.pick(lessonId,slot,[first.id],'area-replacement-student');
    assert(next);
    assert.equal(next.values.shape,'triangle');
    assert.equal(next.values.target,'unit');
    assert.notEqual(next.id,first.id);
    chapter.validate(next);
  } finally {process.env.qwen_apikey=key;}
});
test('one chapter plan validates circle roots and real-world work formulas',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const lessonId of ['HF-MAT-C-06-05','HF-MAT-C-06-06']) {
    let calls=0;
    const model=async prompt=>{
      calls++;
      const start=Number(prompt.match(/position (\d+)-/)[1])-1;
      return {tasks:Array.from({length:4},(_,index)=>{
        const slot=start+index,type=sequence[slot];
        const values=lessonId.endsWith('05')?{mode:slot===1||slot===7||slot===11?'numeric':'exact',radius:2+slot%11,area:100+slot*7,claim:slot===9?-(2+slot%11):2+slot%11,target:'step'}:{start:150+slot*10,rate:10,time:4,claim:slot===9?999:150+slot*10-40,target:'formula'};
        return {type,title:`Formel trin ${slot+1}`,focus:`Undersøg formel i trin ${slot+1}`,values};
      })};
    };
    const items=await chapter.generateSmallBatches(engine.lessonDetail(lessonId),Array(12).fill(0),model);
    assert.equal(calls,3);
    assert.equal(items.length,12);
    assert.equal(items[8].answer,'Ja');
    assert.equal(items[9].answer,'Nej');
    items.forEach(chapter.validate);
  }
});
test('new formula tasks preserve the same skill after a wrong answer',async()=>{
  const key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    for(const [lessonId,slot,type,values] of [
      ['HF-MAT-C-06-05',1,'linearSolution',{mode:'numeric',area:100}],
      ['HF-MAT-C-06-06',0,'linearBalance',{start:150,rate:10,time:4,target:'meaning'}]
    ]) {
      const first=chapter.compose(lessonId,{type,title:'Kontrollér formlen',values},slot,70);
      await storage.addExercise(first);
      await chapter.ensureReplacement(engine.lessonDetail(lessonId),slot,type,first.id);
      const next=await chapter.pick(lessonId,slot,[first.id],`formula-replacement-${slot}`);
      assert(next);
      assert.notEqual(next.id,first.id);
      if(values.mode) assert.equal(next.values.mode,values.mode);
      if(values.target) assert.equal(next.values.target,values.target);
      chapter.validate(next);
    }
  } finally {process.env.qwen_apikey=key;}
});
test('a wrong multiplication or division answer gets a new problem in the same form',async()=>{
  const lessonId='HF-MAT-C-05-05';
  const key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    for(const [slot,form,operation] of [[0,'product','divide'],[1,'quotient','multiply']]) {
      const values={a:3,b:0,root:6,form,operation,amount:3};
      const first=chapter.compose(lessonId,{type:'linearBalance',title:'Bevar balancen',values},slot,0);
      await storage.addExercise(first);
      await chapter.ensureReplacement(engine.lessonDetail(lessonId),slot,'linearBalance',first.id);
      const next=await chapter.pick(lessonId,slot,[first.id],'student');
      assert(next);
      assert.equal(next.values.form,form);
      assert.equal(next.values.operation,operation);
      assert.notEqual(next.id,first.id);
    }
  } finally {process.env.qwen_apikey=key;}
});

test('chapter answers come from checked values and reject mismatched content',()=>{
  const id='HF-MAT-C-01-01';
  const classified=chapter.compose(id,{type:'classify',title:'Kend talmængden',values:{value:'√2'}},0,0);
  assert.equal(classified.answer,'Irrationalt tal');
  assert.equal(chapter.studentTitle({...classified,title:'Irrationalt tal'}),'Find talmængden');
  assert.throws(()=>engine.validate({...classified,answer:'Rationalt tal'}),/disagrees/);
  assert.equal(chapter.compose(id,{type:'compare',title:'Sammenlign tallene',values:{left:'√3',right:'3'}},1,0).answer,'<');
  assert.equal(chapter.compose('HF-MAT-C-01-06',{type:'convert',title:'Skift talform',values:{numerator:1,denominator:4,target:'percent'}},0,0).answer,'25');
  assert.equal(chapter.compose('HF-MAT-C-01-07',{type:'round',title:'Afrund resultatet',values:{value:'2,995',places:2}},0,0).answer,'3,00');
  assert.equal(chapter.compose('HF-MAT-C-01-05',{type:'calculate',title:'Brug regnerækkefølgen',values:{expression:'2+3*4'}},0,0).answer,'14');
  const power=chapter.compose('HF-MAT-C-03-01',{type:'powerParts',title:'Undersøg potensen',values:{base:2,exponent:4,target:'value'}},0,0);
  assert.equal(power.answer,'16');
  assert.deepEqual(power.visual,{kind:'powerModel',base:2,exponent:4});
  const calculation=chapter.compose('HF-MAT-C-03-01',{type:'calculate',title:'Beregn potensen',values:{expression:'4^2'}},1,0);
  assert.deepEqual(chapter.studentVisual(calculation),{kind:'powerModel',base:4,exponent:2});
  const sum=chapter.compose('HF-MAT-C-03-01',{type:'calculate',title:'Beregn potenser',values:{expression:'3^2+3^3'}},2,0);
  assert.equal(chapter.studentVisual(sum).kind,'expressionCard');
  assert.throws(()=>chapter.compose('HF-MAT-C-03-01',{type:'powerParts',title:'Undersøg potensen',values:{base:2,exponent:40,target:'value'}},0,0),/Invalid power model/);
});
test('feedback explains the mathematical mistake using the checked task values',()=>{
  const lesson='HF-MAT-C-01-01';
  const zero=chapter.compose(lesson,{type:'classify',title:'Klassificér nul',values:{value:'0'}},0,0);
  assert.match(chapter.wrongFeedback(zero,'Naturligt tal'),/ikke positivt/);
  const equal=chapter.compose(lesson,{type:'compare',title:'Sammenlign brøker',values:{left:'1/2',right:'0,5'}},1,0);
  assert.match(chapter.explanation(equal),/lige/);
  const percent=chapter.compose('HF-MAT-C-01-06',{type:'convert',title:'Skriv som procent',values:{numerator:3,denominator:4,target:'percent'}},0,0);
  assert.match(chapter.wrongFeedback(percent,'0,75'),/Gang med 100/);
  const negative=chapter.compose('HF-MAT-C-01-04',{type:'calculate',title:'Beregn fortegn',values:{expression:'5-(-3)'}},0,0);
  assert.match(chapter.explanation(negative),/trække et negativt tal/);
  const product=chapter.compose('HF-MAT-C-01-04',{type:'calculate',title:'Beregn fortegn',values:{expression:'3*(-2)'}},0,0);
  assert.doesNotMatch(chapter.explanation(product),/trække et negativt tal/);
});
test('variable lesson derives price, unknown and role from the bus context',()=>{
  const lesson='HF-MAT-C-04-01';
  const values={price:12,fee:20,trips:4};
  const cost=chapter.compose(lesson,{type:'variableValue',title:'Beregn prisen',values},0,0);
  assert.equal(cost.answer,'68');
  assert.deepEqual(cost.visual,{kind:'variableJourney',price:12,fee:20,mode:'variable'});
  const unknown=chapter.compose(lesson,{type:'variableUnknown',title:'Find antallet',values},1,0);
  assert.equal(unknown.answer,'4');
  assert.match(unknown.prompt,/68 kr/);
  for (const [target,answer] of [['variable','Variabel'],['constant','Konstant'],['unknown','Ubekendt']]) {
    assert.equal(chapter.compose(lesson,{type:'variableRole',title:'Forstå bogstavet',values:{...values,target}},2,0).answer,answer);
  }
  const claim=chapter.compose(lesson,{type:'variableClaim',title:'Kontrollér prisen',values:{...values,claim:60}},8,0);
  assert.equal(claim.answer,'Nej');
  const reason=chapter.compose(lesson,{type:'reason',title:'Begrund svaret',values:{baseType:'variableClaim',baseValues:{...values,claim:60}}},8,1);
  assert.equal(reason.input,'choice');
  assert.equal(new Set(reason.options).size,3);
  assert.throws(()=>engine.validate({...cost,answer:'48'}),/disagrees/);
});
test('variable lesson accepts a varied twelve-task plan with two reasoning checks',()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-04-01');
  const sequence=['variableRole','variableValue','variableUnknown','variableClaim','variableRole','variableValue','variableUnknown','variableClaim','variableClaim','variableClaim','variableUnknown','variableUnknown'];
  const tasks=sequence.map((type,i)=>({type,title:`Busture og bogstaver ${i+1}`,values:{price:10+i,fee:i%3*5,trips:2+i%5,...(type==='variableRole'?{target:i===0?'variable':'constant'}:{}),...(type==='variableClaim'?{claim:i===9?((10+i)*(2+i%5)+i%3*5):((10+i)*(2+i%5)+i%3*5+1)}:{})}}));
  const raw={tasks,plan:tasks.map((task,i)=>({type:task.type,focus:`Undersøg ${task.type} i bustur ${i+1}`}))};
  const planned=chapter.plannedItems(lesson,raw,Array(12).fill(0));
  assert.equal(planned.length,12);
  assert.equal(planned[8].answer,'Nej');
  assert.equal(planned[9].answer,'Ja');
  for (const slot of [8,9]) {
    const reason=chapter.compose(lesson.id,{type:'reason',title:'Forklar prisen',values:{baseType:'variableClaim',baseValues:planned[slot].values}},slot,1);
    assert.equal(reason.input,'choice');
  }
});
test('variable lesson replaces an incorrect answer without Qwen',async()=>{
  const id='HF-MAT-C-04-01';
  const first=chapter.compose(id,{type:'variableRole',title:'Find bogstavets rolle',values:{price:10,fee:0,trips:2,target:'variable'}},0,0);
  await storage.addExercise(first);
  const key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    await chapter.ensureReplacement(engine.lessonDetail(id),0,'variableRole',first.id);
    const next=await chapter.pick(id,0,[first.id],'test');
    assert(next);
    assert.equal(next.values.target,'variable');
    assert.notEqual(next.values.price,first.values.price);
  } finally { process.env.qwen_apikey=key; }
});
test('understanding asks for a mathematical reason and keeps the reason after a mistake',()=>{
  const task=chapter.compose('HF-MAT-C-01-02',{type:'reason',title:'Forklar tallinjen',values:{baseType:'calculate',baseValues:{expression:'-6+4'}}},8,0);
  assert.equal(task.input,'choice');
  assert.equal(new Set(task.options).size,3);
  assert.match(task.answer,/Start ved −6 og gå 4 skridt mod højre/);
  assert.match(chapter.wrongFeedback(task,task.options[1]),/Du ender ved −2/);
  assert.equal(chapter.studentTitle(task),'Forstå metoden');
});
test('power replacement preserves whether the student is finding the base or exponent',async()=>{
  const lessonId='HF-MAT-C-03-01';
  const first=chapter.compose(lessonId,{type:'powerParts',title:'Find grundtallet',values:{base:2,exponent:4,target:'base'}},0,0);
  const other=chapter.compose(lessonId,{type:'powerParts',title:'Find eksponenten',values:{base:3,exponent:2,target:'exponent'}},3,0);
  await storage.addExercises([first,other]);
  const key=process.env.qwen_apikey;
  try {
    process.env.qwen_apikey='';
    assert.equal(await chapter.pick(lessonId,0,[first.id],'test'),null);
    await chapter.ensureReplacement(engine.lessonDetail(lessonId),0,'powerParts',first.id);
    const replacement=await chapter.pick(lessonId,0,[first.id],'test');
    assert.equal(replacement.values.target,'base');
    assert.notEqual(replacement.values.base,first.values.base);
  } finally { process.env.qwen_apikey=key; }
});

test('a Qwen lesson is generated on entry, saved, and replaces a wrong answer',async()=>{
  const lessonId='HF-MAT-C-01-01',student='chapter-one-test-student';
  const tasks=Array.from({length:12},(_,i)=>i<10&&i%2===0||i===9
    ?{type:'compare',title:`Sammenlign tal ${i}`,values:{left:String(i-6),right:String(i+1)}}
    :{type:'classify',title:`Find talmængde ${i}`,values:{value:String(i+1)}});
  const plan=tasks.map((task,i)=>({type:task.type,focus:`Undersøg tal og repræsentation ${i+1}`}));
  const original=global.fetch;
  let calls=0;
  try {
    global.fetch=async (url,options)=>{
      calls++;
      assert.match(url,/qwencloudapi.com\/compatible-mode\/v1\/chat\/completions/);
      const request=JSON.parse(options.body);
      assert.equal(request.model,'qwen3.8-flash');
      assert.equal(request.enable_thinking,false);
      const result=calls===1?{plan,tasks}:{type:'compare',title:'Sammenlign på ny',values:{left:'-9',right:'-8'}};
      return {ok:true,status:200,json:async()=>({choices:[{message:{content:JSON.stringify(result)}}],usage:{prompt_tokens:100,completion_tokens:100,total_tokens:200}})};
    };
    const first=await engine.view(student,lessonId);
    assert.equal(first.progress.phase,'video');
    assert.equal((await storage.slotVariants(lessonId,0)).length,1);
    const planned=await Promise.all(Array.from({length:12},async(_,i)=>(await storage.slotVariants(lessonId,i))[0]));
    assert(new Set(planned.filter(item=>item.objective==='compare').map(item=>item.answer)).size>=2);
    assert(planned.every(item=>item.planVersion>=3));
    const practice=await engine.advance(student,lessonId);
    assert.equal(practice.exercise.title,'Sammenlign tallene');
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
test('one invalid Qwen plan is repaired before any of its exercises are stored',async()=>{
  const lessonId='HF-MAT-C-03-07';
  const kinds=['scientificCoefficient','scientificExponent','scientificValue','scientificClaim','scientificCoefficient','scientificExponent','scientificValue','scientificClaim','scientificClaim','scientificClaim','scientificValue','scientificValue'];
  const tasks=kinds.map((type,i)=>({type,title:`Tierpotens ${i+1}`,values:{mantissa:`${2+i%7},${i%9+1}`,exponent:i%2?-(i%5+1):i%5+1,...(type==='scientificClaim'?{claimExponent:i===9?-(i%5+1):0}:{})}}));
  const plan=tasks.map((task,i)=>({type:task.type,focus:`Undersøg tierpotensen i situation ${i+1}`}));
  const original=global.fetch;
  let calls=0;
  try {
    global.fetch=async (_url,options)=>{
      calls++;
      if(calls===2) assert.match(JSON.parse(options.body).messages[0].content,/forrige svar blev afvist/);
      const content=JSON.stringify(calls===1?{plan:[],tasks:[]}:{plan,tasks});
      return {ok:true,status:200,json:async()=>({choices:[{message:{content}}],usage:{prompt_tokens:100,completion_tokens:100,total_tokens:200}})};
    };
    await chapter.ensureLesson(engine.lessonDetail(lessonId));
    assert.equal(calls,2);
    assert.equal((await storage.slotVariants(lessonId,0)).length,1);
    assert.equal((await storage.slotVariants(lessonId,11)).length,1);
  } finally {global.fetch=original;}
});
test('the chapter rejects repetitive plans before storing exercises',()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-01-01');
  const plan=Array.from({length:12},(_,i)=>({type:i<8?'classify':i<10?'compare':'classify',focus:`Undersøg tal ${i}`}));
  const tasks=plan.map((step,i)=>({type:step.type,title:`Arbejd med tal ${i}`,values:step.type==='classify'?{value:String(i+1)}:{left:String(i),right:String(i+1)}}));
  assert.throws(()=>chapter.plannedItems(lesson,{plan,tasks},Array(12).fill(0)),/varierer for lidt/);
});
test('planned error-checking tasks include both true and false claims',()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-01-03');
  const kinds=['calculate','claim','calculate','claim','calculate','claim','calculate','claim','claim','claim','calculate','calculate'];
  const plan=kinds.map((type,i)=>({type,focus:`Undersøg regnestykke og metode ${i+1}`}));
  const tasks=kinds.map((type,i)=>({type,title:`Kontrollér opgave ${i+1}`,values:type==='claim'?{expression:`${i}+2`,claim:String(i+3)}:{expression:`${i}+2`}}));
  const items=chapter.plannedItems(lesson,{plan,tasks},Array(12).fill(0));
  assert.deepEqual(new Set(items.filter(item=>item.objective==='claim').map(item=>item.answer)),new Set(['Nej','Ja']));
  assert.notEqual(items[8].answer,items[9].answer);
});
test('one invalid Qwen task is repaired without regenerating the whole lesson',async()=>{
  const lesson=engine.lessonDetail('HF-MAT-C-01-03');
  const kinds=['calculate','claim','calculate','claim','calculate','claim','calculate','claim','claim','claim','calculate','calculate'];
  const plan=kinds.map((type,i)=>({type,focus:`Undersøg regnestykke og metode ${i+1}`}));
  const tasks=kinds.map((type,i)=>({type,title:`Kontrollér opgave ${i+1}`,values:type==='claim'?{expression:`${i}+2`,claim:String(i+3)}:{expression:`${i}+2`}}));
  tasks[9].values={expression:'5/0',claim:'0'};
  let calls=0;
  const items=await chapter.generatePlanned(lesson,Array(12).fill(0),async instruction=>{
    calls++;
    if(calls===1) return {plan,tasks};
    assert.match(instruction,/Ret KUN én ugyldig matematikopgave/);
    return {task:{type:'claim',title:'Kontrollér et nyt regnestykke',values:{expression:'19+2',claim:'21'}}};
  });
  assert.equal(calls,2);
  assert.equal(items.length,12);
  assert.equal(items[9].values.expression,'19+2');
  assert(items.every(item=>chapter.validate(item)));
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
    await storage.addExercise(chapter.compose(lessonId,{type:'compare',title:'Gammel opgavetype',values:{left:'-7',right:'2'}},1,1));
    const wrong=exercise.answer==='Helt tal'?'Naturligt tal':'Helt tal';
    await engine.check(student,{lessonId,exerciseId:exercise.id,answer:wrong});
    const next=await engine.next(student,lessonId);
    assert.equal(next.progress.index,1);
    assert.notEqual(next.exercise.id,exercise.id);
    const saved=await storage.exercise(next.exercise.id);
    assert.equal(saved.source,'ai-bank-remix');
    assert.equal(saved.objective,exercise.objective);
  } finally { process.env.qwen_apikey=key;global.fetch=original; }
});
test('a wrong explanation stays in understanding and gets a new explanation',async()=>{
  const lessonId='HF-MAT-C-01-01',student='chapter-reasoning-student';
  let state=await engine.view(student,lessonId);
  state=await engine.advance(student,lessonId);
  for(let i=0;i<8;i++) {
    const item=await storage.exercise(state.exercise.id);
    await engine.check(student,{lessonId,exerciseId:item.id,answer:item.answer});
    state=await engine.next(student,lessonId);
  }
  const first=await storage.exercise(state.exercise.id);
  assert.equal(first.objective,'reason');
  await engine.check(student,{lessonId,exerciseId:first.id,answer:first.options.find(option=>option!==first.answer)});
  state=await engine.next(student,lessonId);
  const replacement=await storage.exercise(state.exercise.id);
  assert.equal(state.progress.phase,'understanding');
  assert.equal(state.progress.index,8);
  assert.equal(replacement.objective,'reason');
  assert.notEqual(replacement.id,first.id);
});
test.after(()=>fs.rmSync(dir,{recursive:true,force:true}));

test('power rules derive exact answers and reject invalid exponent ranges',()=>{
  const id='HF-MAT-C-03-02',make=(values,slot=0)=>chapter.compose(id,{type:'powerRule',title:'Brug potensreglen',values},slot,0);
  const product=make({base:2,exponentA:3,exponentB:2,operation:'multiply',target:'exponent'});
  assert.equal(product.answer,'5');
  assert.equal(product.visual.operation,'multiply');
  assert.equal(make({base:3,exponentA:4,exponentB:2,operation:'divide',target:'value'}).answer,'9');
  assert.equal(make({base:2,exponentA:2,exponentB:3,operation:'nested',target:'value'}).answer,'64');
  assert.throws(()=>make({base:2,exponentA:1,exponentB:3,operation:'divide',target:'value'}),/range/);
  const fraction=chapter.compose(id,{type:'calculate',title:'Fordel potensen',values:{expression:'(2/3)^2'}},4,0);
  assert.equal(fraction.answer,'4/9');
  assert.throws(()=>chapter.compose(id,{type:'calculate',title:'Uden potens',values:{expression:'2+3'}},4,0),/potensreglerne/);
  assert.throws(()=>chapter.validate({...product,answer:'6'}),/disagrees/);
});
test('negative and zero exponents stay within the manuscript and preserve signs',()=>{
  const id='HF-MAT-C-03-03',make=(values)=>chapter.compose(id,{type:'reciprocal',title:'Beregn eksponenten',values},0,0);
  assert.equal(make({base:2,exponent:-3,target:'value'}).answer,'1/8');
  assert.equal(make({base:5,exponent:0,target:'value'}).answer,'1');
  assert.equal(make({base:3,exponent:-2,target:'denominator'}).answer,'9');
  assert.throws(()=>make({base:3,exponent:0,target:'denominator'}),/Invalid reciprocal/);
  const negative=chapter.compose(id,{type:'calculate',title:'Beregn eksponenten',values:{expression:'(-3)^-3'}},2,0);
  assert.equal(negative.answer,'-1/27');
  assert.throws(()=>chapter.compose(id,{type:'calculate',title:'Uden negativ eksponent',values:{expression:'3^2'}},2,0),/Nulte eller negative/);
});
test('square and higher roots use exact checked values and explanatory claims',()=>{
  const cases=[
    ['HF-MAT-C-03-04','rootExact',{degree:2,radicand:25},'5'],
    ['HF-MAT-C-03-04','rootBounds',{degree:2,radicand:20,target:'lower'},'4'],
    ['HF-MAT-C-03-04','rootClaim',{degree:2,radicand:25,claim:-5},'Nej'],
    ['HF-MAT-C-03-05','rootExact',{degree:3,radicand:-64},'-4'],
    ['HF-MAT-C-03-05','rootExact',{degree:4,radicand:81},'3'],
    ['HF-MAT-C-03-05','rootClaim',{degree:4,radicand:-16,claim:2},'Nej']
  ];
  for(const [id,type,values,answer] of cases) {
    const item=chapter.compose(id,{type,title:'Undersøg roden',values},0,0);
    assert.equal(item.answer,answer);
    assert.equal(item.visual.radicand,values.radicand);
    assert.doesNotThrow(()=>chapter.validate(item));
    assert.throws(()=>chapter.validate({...item,answer:'999'}),/disagrees/);
  }
  assert.doesNotMatch(chapter.compose('HF-MAT-C-03-05',{type:'rootExact',title:'Negativ kubikrod',values:{degree:3,radicand:-64}},0,1).prompt,/terning med dette rumfang/);
  const claim=chapter.compose('HF-MAT-C-03-05',{type:'rootClaim',title:'Vurdér roden',values:{degree:3,radicand:-8,claim:-2}},8,0);
  const reason=chapter.compose('HF-MAT-C-03-05',{type:'reason',title:'Forklar roden',values:{baseType:'rootClaim',baseValues:claim.values}},8,1);
  assert.equal(new Set(reason.options).size,3);
  assert.match(reason.answer,/-2/);
  assert.throws(()=>chapter.compose('HF-MAT-C-03-04',{type:'rootExact',title:'Ugyldig rod',values:{degree:2,radicand:-4}},0,0),/exact real/);
});
test('power equations isolate correctly and distinguish zero, one and two solutions',()=>{
  const id='HF-MAT-C-03-06',make=(type,values,slot=0)=>chapter.compose(id,{type,title:'Løs potensligningen',values},slot,0);
  const values={degree:2,coefficient:2,offset:3,radicand:16};
  assert.equal(make('isolatePower',values).answer,'16');
  assert.equal(make('powerEquation',{...values,target:'count'}).answer,'2');
  assert.equal(make('powerEquation',{...values,target:'negative'}).answer,'-4');
  assert.equal(make('equationClaim',{...values,claim:-4}).answer,'Ja');
  assert.equal(make('equationClaim',{...values,claim:5}).answer,'Nej');
  assert.equal(make('powerEquation',{degree:2,coefficient:1,offset:0,radicand:-8,target:'count'}).answer,'0');
  assert.equal(make('powerEquation',{degree:3,coefficient:1,offset:0,radicand:-8,target:'only'}).answer,'-2');
  assert.throws(()=>make('powerEquation',{...values,radicand:15,target:'positive'}),/outside lesson range/);
});
test('scientific notation keeps exact decimal values and checks exponent claims',()=>{
  const id='HF-MAT-C-03-07',make=(type,values,slot=0)=>chapter.compose(id,{type,title:'Arbejd med tierpotenser',values},slot,0);
  const large={mantissa:'3,6',exponent:6},small={mantissa:'7,2',exponent:-4};
  assert.equal(make('scientificCoefficient',large).answer,'3,6');
  assert.equal(make('scientificExponent',large).answer,'6');
  assert.equal(make('scientificValue',large).answer,'3600000');
  assert.equal(make('scientificValue',small).answer,'0,00072');
  assert.equal(make('scientificClaim',{...small,claimExponent:4}).answer,'Nej');
  assert.equal(make('scientificClaim',{...small,claimExponent:-4}).answer,'Ja');
  assert.throws(()=>make('scientificValue',{mantissa:'12,5',exponent:3}),/Invalid scientific/);
  const claim=make('scientificClaim',{...small,claimExponent:-4},8);
  assert.equal(new Set(make('reason',{baseType:'scientificClaim',baseValues:claim.values},8).options).size,3);
});
