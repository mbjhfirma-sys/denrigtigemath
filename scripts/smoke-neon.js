const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const server = require('../server');
const engine = require('../engine');
const storage = require('../storage');

async function main() {
  assert.equal(process.env.MATHHUB_STORAGE, 'neon');
  assert.equal(storage.dbPath, null);
  await engine.ready();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const studentId = `neon-smoke-${randomUUID()}`;
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = async (path, body) => {
    const response = await fetch(`${base}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'x-demo-id': studentId, 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const result = await response.json();
    assert.equal(response.status, 200, result.error);
    return result;
  };
  try {
    let page = await request('/api/bootstrap');
    assert.equal(page.progress.phase,'video');
    page = await request('/api/advance',{});
    page = await request('/api/advance',{});
    assert.equal(page.progress.phase,'practice');
    const original = page.exercise.id;
    const duplicateChecks=await Promise.all([0,1].map(()=>fetch(`${base}/api/check`,{
      method:'POST', headers:{'x-demo-id':studentId,'Content-Type':'application/json'},
      body:JSON.stringify({exerciseId:original,answer:'8/1'})
    })));
    assert.deepEqual(duplicateChecks.map(response=>response.status).sort(),[200,400]);
    page = await duplicateChecks.find(response=>response.status===200).json();
    assert.equal(page.progress.feedback.correct,false);
    page = await request('/api/next',{});
    assert.equal(page.progress.index,0);
    assert.notEqual(page.exercise.id,original);
    const replacement=page.exercise.id;
    page = await request('/api/bootstrap');
    assert.equal(page.exercise.id,replacement);
    for(let slot=0;slot<12;slot++) {
      const answer=(await storage.exercise(page.exercise.id)).answer;
      page=await request('/api/check',{exerciseId:page.exercise.id,answer});
      assert.equal(page.progress.feedback.correct,true);
      page=await request('/api/next',{});
    }
    assert.equal(page.progress.phase,'done');
    assert.equal(page.progress.completed.length,12);
    assert.equal(page.progress.wrong,1);
    assert.equal(page.progress.independentSuccess,2);
    assert.equal((await storage.totals(studentId)).attempts,13);
    console.log('Neon lesson smoke passed: 12 exercises, wrong-answer replacement, reload, independent work, persisted attempts.');
  } finally { await new Promise(resolve=>server.close(resolve)); }
}

main().catch(error=>{ console.error(error.message); process.exitCode=1; });
