const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const engine = require('./engine');
const stock = require('./ai_stock');
const chapter1 = require('./chapter1');
const cas = require('./cas-solve');
const port = Number(process.env.PORT || 3000);
const root = __dirname;
const files = { '/': ['index.html', 'text/html; charset=utf-8'], '/index.html': ['index.html', 'text/html; charset=utf-8'], '/v2.css': ['v2.css', 'text/css; charset=utf-8'], '/math-expression.js': ['math-expression.js', 'text/javascript; charset=utf-8'], '/v2.js': ['v2.js', 'text/javascript; charset=utf-8'] };

function reply(res, status, value) { const body = JSON.stringify(value); res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(body); }
const studentLocks = new Map();
async function withStudentLock(id, task) {
  const key=String(id || '');
  const previous=studentLocks.get(key) || Promise.resolve();
  let release;
  const current=new Promise(resolve=>{ release=resolve; });
  studentLocks.set(key,current);
  await previous;
  try { return await task(); }
  finally { release(); if (studentLocks.get(key)===current) studentLocks.delete(key); }
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/api/health') return reply(res, 200, { ok: true });
  if (req.method === 'GET' && files[url.pathname]) {
    const [file, type] = files[url.pathname];
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    return fs.createReadStream(path.join(root, file)).pipe(res);
  }
  if (url.pathname.startsWith('/api/')) {
    const id = req.headers['x-demo-id'];
    return withStudentLock(id, async()=>{
    try {
      if (req.method === 'GET' && url.pathname === '/api/bootstrap') return reply(res, 200, await engine.view(id, url.searchParams.get('lessonId') || undefined));
      if (req.method === 'GET' && url.pathname === '/api/lesson') return reply(res, 200, engine.lessonDetail(url.searchParams.get('id')));
      if (req.method === 'GET' && url.pathname === '/api/qwen-preview') {
        const draft = JSON.parse(fs.readFileSync(path.join(root, 'data/qwen_preview.json'), 'utf8'));
        const exercise = engine.validate(draft);
        return reply(res, 200, { title: exercise.title, prompt: exercise.prompt, hint: exercise.hint, visual: exercise.visual, model: exercise.model });
      }
      if (req.method === 'GET' && url.pathname === '/api/notes') return reply(res, 200, { notes: await engine.notes(id) });
      if (req.method !== 'POST') return reply(res, 405, { error: 'Method not allowed' });
      let raw = '';
      for await (const chunk of req) { raw += chunk; if (raw.length > 14000) throw Object.assign(new Error('Request too large'), { status: 413 }); }
      const body = raw ? JSON.parse(raw) : {};
      if (url.pathname === '/api/cas/solve') {
        try { return reply(res, 200, cas.runSolve(body?.command)); }
        catch (error) { return reply(res, 400, { error: error.message }); }
      }
      const handlers = { '/api/advance': () => engine.advance(id, body.lessonId), '/api/hint': () => engine.hint(id, body.lessonId), '/api/check': () => engine.check(id, body), '/api/next': () => engine.next(id, body.lessonId), '/api/notes': () => engine.saveNote(id, body) };
      if (!handlers[url.pathname]) return reply(res, 404, { error: 'Not found' });
      if (url.pathname === '/api/next') {
        const slot = await engine.replacementNeeded(id, body.lessonId);
        if (slot !== null) {
          try { await stock.refill(slot); }
          catch (error) { console.warn(`Exercise replenishment failed: ${error.message}`); }
        }
      }
      const result = await handlers[url.pathname]();
      if (url.pathname === '/api/check' && body.lessonId === 'HF-MAT-C-02-03' && !result.progress.feedback.correct) stock.prepareAfterWrong(result.progress.index).catch(error=>console.warn(`Exercise replenishment failed: ${error.message}`));
      if (url.pathname === '/api/check' && chapter1.ids.includes(body.lessonId) && !result.progress.feedback.correct) {
        chapter1.ensureReplacement(engine.lessonDetail(body.lessonId),result.progress.index,result.exercise?.objective,result.exercise?.id).catch(error=>console.warn(`Chapter replacement failed: ${error.message}`));
      }
      return reply(res, 200, result);
    } catch (error) {
      if (error.status) return reply(res, error.status, { error: error.message });
      if (error instanceof SyntaxError) return reply(res, 400, { error: 'Ugyldig anmodning.' });
      console.error('Mathhub API failure:', error.name, error.code || '');
      return reply(res, 500, { error: 'Der opstod en fejl. Prøv igen om lidt.' });
    }
    });
  }
  reply(res, 404, { error: 'Not found' });
});
if (require.main === module) engine.ready().then(()=>server.listen(port, '0.0.0.0', () => console.log(`Mathhub listening on ${port}`))).catch(error=>{ console.error(`Mathhub startup failed: ${error.message}`); process.exitCode=1; });
module.exports = server;
