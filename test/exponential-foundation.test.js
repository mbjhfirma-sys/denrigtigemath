const test=require('node:test');
const assert=require('node:assert/strict');
const exponential=require('../exponential-foundation');
const chapter=require('../chapter1');
const engine=require('../engine');

test('exact arithmetic distinguishes fixed amount and fixed percent',()=>{
  assert.equal(exponential.linear(100,20,2),'140');
  assert.equal(exponential.exponential(100,20,2),'144');
  assert.equal(exponential.exponential(100,20,3),'172.8');
  assert.equal(exponential.difference(100,20,2),'4');
  assert.equal(exponential.factor(-8),'0.92');
  assert.equal(exponential.exponential(100,-25,3),'42.1875');
  assert.equal(exponential.compose('HF-MAT-C-11-01','linearClaim',{b:100,rate:20,x:2,claimValue:'144'}).answer,'Ja');
  assert.throws(()=>exponential.compose('HF-MAT-C-11-01','linearSolution',{b:100,rate:-50,x:3,mode:'linear'}),/Ugyldige/);
  const task=chapter.compose('HF-MAT-C-11-01',{type:'linearSolution',title:'Beregn',values:{b:100,rate:20,x:2,mode:'exponential'}},0,0);
  assert.match(chapter.wrongFeedback(task,'140'),/samme beløb/);
  const factor=chapter.compose('HF-MAT-C-11-02',{type:'linearSolution',title:'Find faktor',values:{b:100,rate:20,x:2,mode:'factor'}},0,0);
  assert.match(chapter.wrongFeedback(factor,'0,2'),/Læg 1 til/);
  const decline=chapter.compose('HF-MAT-C-11-01',{type:'linearSolution',title:'Beregn',values:{b:100,rate:-10,x:2,mode:'linear'}},0,0);
  assert.match(chapter.studentPrompt(decline),/træk 10 % af STARTVÆRDIEN fra/);
  assert.equal(exponential.compose('HF-MAT-C-11-04','linearSolution',{b:100,rate:0,x:3,mode:'change'}).answer,'0');
  assert.equal(exponential.compose('HF-MAT-C-11-04','linearBalance',{b:100,rate:-20,x:2,target:'direction'}).answer,'aftagende');
  assert.equal(exponential.compose('HF-MAT-C-11-04','linearClaim',{b:100,rate:0,x:2,claimDirection:'voksende'}).answer,'Nej');
  const changed=chapter.compose('HF-MAT-C-11-04',{type:'linearSolution',title:'Ændring',values:{b:100,rate:20,x:2,mode:'change'}},0,0);
  assert.match(chapter.wrongFeedback(changed,'144'),/træk f\(0\) fra/);
  assert.equal(exponential.compose('HF-MAT-C-11-05','linearSolution',{b:500,rate:0.5,x:3,mode:'factor'}).answer,'1.005');
  assert.equal(exponential.compose('HF-MAT-C-11-05','linearSolution',{b:500,rate:-3.5,x:2,mode:'rate'}).answer,'-0.035');
  assert.equal(exponential.compose('HF-MAT-C-11-05','linearSolution',{b:500,rate:0.5,x:3,mode:'value'}).answer,'507.5375625');
  assert.equal(exponential.compose('HF-MAT-C-11-05','linearClaim',{b:500,rate:-3.5,x:2,claimTenths:-35}).answer,'Ja');
  const discount=chapter.compose('HF-MAT-C-11-05',{type:'linearSolution',title:'Vækstrate',values:{b:500,rate:-3.5,x:2,mode:'factor'}},0,0);
  assert.match(chapter.studentPrompt(discount),/falder med 3,5 %/);
  assert.match(chapter.wrongFeedback(discount,'-0,035'),/Læg 1 til/);
  assert.equal(exponential.compose('HF-MAT-C-11-06','linearSolution',{b:500,rate:20,x:3,mode:'power'}).answer,'1.728');
  assert.equal(exponential.compose('HF-MAT-C-11-06','linearSolution',{b:500,rate:20,x:3,mode:'value'}).answer,'864');
  assert.equal(exponential.compose('HF-MAT-C-11-06','linearSolution',{b:500,rate:-20,x:2,mode:'change'}).answer,'-180');
  const functionValue=chapter.compose('HF-MAT-C-11-06',{type:'linearSolution',title:'Værdi',values:{b:500,rate:20,x:3,mode:'value'}},0,0);
  assert.match(chapter.wrongFeedback(functionValue,'1,728'),/Gang også med begyndelsesværdien/);
});

test('Qwen batches for exponential introductions cover positive and negative growth',async()=>{
  const sequence=['linearSolution','linearSolution','linearBalance','linearSolution','linearClaim','linearSolution','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const id of exponential.lessons) {
    let call=0;
    const items=await chapter.generateSmallBatches(engine.lessonDetail(id),Array(12).fill(0),async()=>{
      const start=call++*4;
      return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Eksponentiel udvikling ${start+i+1}`,focus:`Undersøg væksten ved trin ${start+i+1}`,values:{b:100,rate:20,x:2}}))};
    });
    assert.equal(items.length,12);
    assert.equal(new Set(items.slice(0,8).map(item=>Math.sign(item.values.rate))).size,id.endsWith('04')?3:2);
    assert.equal(items.slice(0,8).filter(item=>item.input==='number').length,id.endsWith('11')?3:5);
    if(id.endsWith('11')) assert.equal(items.slice(0,8).filter(item=>item.answerRule==='exponentialFunction').length,2);
    if(id.endsWith('04')) {assert.equal(items[3].values.rate,0);assert.equal(items[6].values.rate,0);assert.equal(items[3].answer,'0');}
    if(id.endsWith('05')) {assert.equal(items[3].values.rate,-0.5);assert.equal(items[3].answer,'-0.5');}
    assert.equal(items[4].answer,'Nej');
    assert.equal(items[8].answer,'Ja');
    assert.equal(items[9].answer,'Nej');
    assert(items.every(item=>chapter.validate(item)));
  }
});
