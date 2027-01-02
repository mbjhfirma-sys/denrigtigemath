const test=require('node:test');
const assert=require('node:assert/strict');
const properties=require('../linear-properties');
const chapter=require('../chapter1');
const engine=require('../engine');

test('one linear model checks slope, intercept and direction',()=>{
  const v={a:3,b:2,x:0,dx:2};
  assert.equal(properties.compose('HF-MAT-C-10-02','linearSolution',v).answer,'3');
  assert.equal(properties.compose('HF-MAT-C-10-02','linearSolution',v).visual.targetX,null);
  assert.match(properties.compose('HF-MAT-C-10-02','linearSolution',v).solution,/Δy\/Δx = 3/);
  assert.equal(properties.compose('HF-MAT-C-10-03','linearSolution',v).answer,'2');
  assert.equal(properties.compose('HF-MAT-C-10-04','linearBalance',{...v,target:'sign'}).answer,'voksende');
  assert.equal(properties.compose('HF-MAT-C-10-04','linearClaim',{...v,claimBehavior:'aftagende'}).answer,'Nej');
  const falling={a:-2,b:4,x:-1,dx:1};
  assert.equal(properties.compose('HF-MAT-C-10-02','linearSolution',falling).answer,'-2');
  assert.equal(properties.compose('HF-MAT-C-10-04','linearBalance',{...falling,target:'sign'}).answer,'aftagende');
  const flat={a:0,b:-3,x:0,dx:2};
  assert.equal(properties.compose('HF-MAT-C-10-04','linearBalance',{...flat,target:'sign'}).answer,'konstant');
  assert.equal(new Set(properties.compose('HF-MAT-C-10-02','linearBalance',{...flat,target:'step'}).options).size,3);
});

test('untrusted values outside bounded graph model are rejected',()=>{
  assert.throws(()=>properties.compose('HF-MAT-C-10-02','linearSolution',{a:100,b:2,x:0,dx:1}));
  assert.throws(()=>properties.compose('HF-MAT-C-10-04','linearClaim',{a:1,b:2,x:0,dx:1,claimBehavior:'tilfældig'}));
});

test('one checked Qwen flow prepares all three linear property lessons',async()=>{
  const sequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
  for(const id of ['HF-MAT-C-10-02','HF-MAT-C-10-03','HF-MAT-C-10-04']) {
    let call=0;
    const items=await chapter.generateSmallBatches(engine.lessonDetail(id),Array(12).fill(0),async()=>{
      const start=call++*4;
      return {tasks:sequence.slice(start,start+4).map((type,i)=>({type,title:`Lineær opgave ${start+i+1}`,focus:`Undersøg egenskab ${start+i+1}`,values:{a:2,b:3,x:0,dx:1}}))};
    });
    assert.equal(items.length,12,id);
    assert.equal(items[8].answer,'Ja',id);
    assert.equal(items[9].answer,'Nej',id);
    assert.equal(new Set(items.slice(0,8).map(item=>Math.sign(id.endsWith('03')?item.values.b:item.values.a))).size,3,id);
    assert(items.every(item=>chapter.validate(item)),id);
  }
});
