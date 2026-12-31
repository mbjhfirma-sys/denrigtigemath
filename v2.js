const root = document.querySelector('#app');
const demoId = localStorage.getItem('mathhub-demo-id') || crypto.randomUUID();
localStorage.setItem('mathhub-demo-id', demoId);
const ui = { data: null, detail: null, preview: null, route: location.hash.slice(1).split('/')[0] || 'dashboard', chapter: 'HF-MAT-C-02', lesson: 'HF-MAT-C-02-01', answer: '', selection: [], hint: '', busy: false, error: '', replacementReady: false, notes: {}, noteOpen: false, noteSaveTimers: {}, search: '', menu: false, calcOpen: false, calcExpression: '', casCommand: '', casResult: '', casBusy: false, casOpen: false };

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const phaseLabels = { video:'Video', example:'Løst eksempel', practice:'Udforsk og løs', understanding:'Forstå hvorfor', independent:'Vis hvad du kan', done:'Færdig' };
const initialLessonId = 'HF-MAT-C-02-01';
const alwaysReadyLessonIds = [initialLessonId, 'HF-MAT-C-02-02'];
const section = () => ui.data?.curriculum.chapters.find(c => c.id === ui.chapter);
const activeLesson = () => ui.data?.curriculum.chapters.flatMap(c => c.lessons).find(l => l.id === ui.lesson);
const overall = () => ui.data?.progress.completed.length || 0;

async function api(url, body) {
  const controller = new AbortController();
  const chapterRequest = (url.includes('HF-MAT-C-01-') || (url === '/api/next' && ui.lesson.startsWith('HF-MAT-C-01-')));
  const timeout = setTimeout(() => controller.abort(), chapterRequest ? 110000 : 12000);
  try {
    const res = await fetch(url, { method: body === undefined ? 'GET' : 'POST', headers: { 'x-demo-id': demoId, 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), signal: controller.signal });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Noget gik galt');
    return data;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Serveren svarer ikke. Prøv igen om lidt.');
    throw error;
  } finally { clearTimeout(timeout); }
}
async function refresh() {
  const [route,id] = location.hash.slice(1).split('/');
  const requested = (route==='section'||route==='lesson') && id ? id : null;
  const recent = localStorage.getItem('mathhub-last-lesson');
  const initial = [requested,recent].find(candidate=>alwaysReadyLessonIds.includes(candidate)) || initialLessonId;
  ui.data = await api('/api/bootstrap?lessonId='+encodeURIComponent(initial));
  const lessons = ui.data.curriculum.chapters.flatMap(chapter=>chapter.lessons);
  const selected = [requested,recent].find(candidate=>lessons.find(lesson=>lesson.id===candidate)?.ready) || initial;
  if (selected !== initial) ui.data = await api('/api/bootstrap?lessonId='+encodeURIComponent(selected));
  ui.lesson = selected;
  ui.notes = (await api('/api/notes')).notes;
  await syncHash();
}
async function mutate(endpoint, body = {}) {
  if (ui.busy) return;
  ui.busy = true; ui.error = '';
  if (endpoint !== '/api/hint') ui.replacementReady = false;
  const replacingWrong = endpoint === '/api/next' && ui.data?.progress?.feedback?.correct === false;
  render();
  let openLesson = false;
  let succeeded = false;
  try { const result = await api(endpoint, {lessonId:ui.lesson,...body}); succeeded = true; if (endpoint === '/api/hint') { ui.hint = result.hint; ui.data.progress.activeHint = result.hint; ui.data.progress.hintCount = result.hintCount; } else { ui.data = result; ui.answer = ''; ui.selection = []; ui.hint = ''; ui.calcOpen = false; ui.calcExpression = ''; ui.replacementReady = replacingWrong; openLesson = endpoint === '/api/advance' && ui.route === 'section'; } }
  catch (error) {
    ui.error = error.message;
    if (endpoint === '/api/next') {
      try {
        const latest = await api('/api/bootstrap?lessonId=' + encodeURIComponent(ui.lesson));
        if (latest.progress.index !== ui.data.progress.index || latest.exercise?.id !== ui.data.exercise?.id || !latest.progress.feedback) {
          ui.data = latest; ui.error = ''; ui.answer = ''; ui.selection = []; ui.hint = '';
          ui.replacementReady = replacingWrong;
          succeeded = true;
        }
      } catch { /* Keep the retry button available if the server is still unreachable. */ }
    }
  }
  ui.busy = false;
  if (openLesson) navigate('lesson'); else render();
  if (succeeded && endpoint === '/api/next') root.querySelector('.mh-exercise')?.scrollIntoView({block:'start',behavior:'instant'});
  else if (!succeeded) root.querySelector('.mh-exercise-error, .mh-alert')?.scrollIntoView({block:'nearest',behavior:'instant'});
  else if (endpoint === '/api/advance') window.scrollTo({top:0,behavior:'instant'});
}
function navigate(route) { if (route==='dashboard' && ui.data?.lesson.id) ui.lesson=ui.data.lesson.id; ui.route = route; ui.menu = false; ui.calcOpen = false; if ((route==='section'||route==='lesson') && ui.data?.lesson.id!==ui.lesson) ui.data=null; location.hash = route === 'chapter' ? `chapter/${ui.chapter}` : route === 'section' || route === 'lesson' ? `${route}/${ui.lesson}` : route; ui.error = ''; render(); window.scrollTo({top:0,behavior:'instant'}); }
async function syncHash() {
  const [route, id] = (location.hash.slice(1) || 'dashboard').split('/');
  ui.route = route;
  if (route === 'preview' && !ui.preview) ui.preview = await api('/api/qwen-preview');
  if (!ui.data) ui.data=await api('/api/bootstrap?lessonId='+encodeURIComponent(initialLessonId));
  if (route === 'dashboard') ui.lesson = ui.data.lesson.id;
  const selectedReady=ui.data.curriculum.chapters.flatMap(c=>c.lessons).find(l=>l.id===id)?.ready;
  if ((route==='section'||route==='lesson') && selectedReady && ui.data.lesson.id!==id) {
    ui.data=await api('/api/bootstrap?lessonId='+encodeURIComponent(id));
  }
  if (route === 'chapter' && id) ui.chapter = id;
  if ((route === 'section' || route === 'lesson') && id) {
    ui.lesson = id;
    if (selectedReady) localStorage.setItem('mathhub-last-lesson',id);
    const owner = ui.data.curriculum.chapters.find(c => c.lessons.some(l => l.id === id));
    if (owner) ui.chapter = owner.id;
    if (!activeLesson()?.ready && ui.detail?.id !== id) {
      ui.detail = null; render();
      try { ui.detail = await api('/api/lesson?id=' + encodeURIComponent(id)); }
      catch (error) { ui.error = error.message; }
    }
  }
  render();
}

function brand() { return `<span class="brand-mark" aria-hidden="true">∑</span><span class="brand-text"><strong>Mathhub</strong><small>Matematik, der giver mening</small></span>`; }
function calculatorResult() {
  if (!ui.calcExpression.trim()) return { valid:false, html:'Skriv et regneudtryk, fx 1/2 + 1/4' };
  try {
    const result = MathhubMath.evaluate(ui.calcExpression);
    return { valid:true, value:result.fraction, html:`<strong>${mathText(result.fraction)}</strong>${result.denominator==='1'?'':`<span>${result.exactDecimal?'=':'≈'} ${esc(result.decimal)}</span>`}` };
  } catch (error) { return { valid:false, html:esc(error.message) }; }
}
function calculatorAnswerActive() {
  return ui.route==='lesson' && ['number','fraction'].includes(ui.data?.exercise?.input) && !ui.data?.progress?.feedback;
}
function syncCalculatorAnswer() {
  if (!calculatorAnswerActive()) return;
  ui.answer=ui.calcExpression;
  const field=root.querySelector('#mh-answer');
  if (field) field.value=ui.answer;
  updateAnswerPreview();
}
function calculateIntoAnswer() {
  const result=calculatorResult();
  if (!result.valid || ui.data?.exercise?.answerRule==='exactFraction') return;
  ui.calcExpression=ui.data?.exercise?.input==='fraction' && !result.value.includes('/') ? `${result.value}/1` : result.value;
  syncCalculatorAnswer();
}
function casTool() {
  return `<details class="mh-cas-tool" ${ui.casOpen?'open':''}><summary>CAS · løs en ligning</summary><label for="mh-cas-input">Ligning og ubekendt</label><input id="mh-cas-input" type="text" autocomplete="off" spellcheck="false" value="${esc(ui.casCommand)}" placeholder="Solve(3x + 7 = 22, x)"/><button type="button" data-cas-solve ${ui.casBusy?'disabled':''}>${ui.casBusy?'Løser…':'Kør Solve'}</button><div class="mh-cas-result" aria-live="polite">${ui.casResult}</div><small>Understøtter lineære ligninger og enkle ligninger med x². Kontrollér selv løsningen i den oprindelige ligning.</small></details>`;
}
async function solveInCas() {
  if (ui.casBusy) return;
  ui.casBusy = true;
  ui.casResult = 'Løser…';
  render();
  try {
    const result = await api('/api/cas/solve', { command: ui.casCommand });
    ui.casResult = result.kind === 'all' ? 'Alle reelle tal er løsninger.' : result.kind === 'none' ? 'Ingen reelle løsninger.' : `Løsning${result.solutions.length > 1 ? 'er' : ''}: ${result.solutions.map(value=>`x = ${mathText(value)}`).join(' eller ')}`;
  } catch (error) { ui.casResult = esc(error.message); }
  finally { ui.casBusy = false; render(); root.querySelector('.mh-cas-result')?.scrollIntoView({block:'end'}); }
}
function calculator() {
  if (ui.route !== 'lesson') return '';
  const result = calculatorResult();
  const note=calculatorAnswerActive() ? ui.data.exercise.answerRule==='exactFraction' ? 'Det du skriver, overføres direkte. = ændrer ikke den krævede brøkform.' : 'Det du skriver, står også i opgavens svarfelt.' : 'Brug +, −, ×, ÷, parenteser og brøker.';
  const keys = ['C','(',')','⌫','7','8','9','÷','4','5','6','×','1','2','3','−','0',',','/','+','^','='];
  return `${ui.calcOpen?'':`<button class="mh-calc-launch" data-calc-toggle aria-expanded="false" aria-controls="mh-calculator"><span aria-hidden="true">▦</span>Lommeregner</button>`}${ui.calcOpen?`<section class="mh-calc-panel" id="mh-calculator" role="dialog" aria-modal="false" aria-label="Lommeregner"><div class="mh-calc-head"><strong>Lommeregner</strong><button data-calc-close aria-label="Luk lommeregner">×</button></div><label for="mh-calc-input">Regneudtryk</label><input id="mh-calc-input" type="text" inputmode="text" autocomplete="off" spellcheck="false" value="${esc(ui.calcExpression)}" placeholder="1/2 + 1/4" /><div class="mh-calc-result" aria-live="polite">${result.html}</div><div class="mh-calc-keys">${keys.map(key=>`<button class="${key==='='?'equals':''} ${'÷×−+^/'.includes(key)?'operator':''}" data-calc-key="${key}" aria-label="${key==='⌫'?'Slet sidste tegn':key==='C'?'Ryd':key==='='?'Beregn':key}">${key}</button>`).join('')}</div><small>${note}</small>${casTool()}</section>`:''}`;
}
function shell(content) {
  const nav = [['dashboard','Min side','⌂'],['curriculum','Pensum','▦'],['notes','Noter','✎']];
  const activeRoute = ['dashboard','notes'].includes(ui.route) ? ui.route : 'curriculum';
  const crumbs = ui.route==='dashboard' ? ['Min side'] : ui.route==='preview' ? ['Forhåndsvisning'] : ui.route==='notes' ? ['Noter'] : ui.route==='curriculum' ? ['Pensum'] : ui.route==='chapter' ? ['Pensum',section()?.title||'Kapitel'] : ['Pensum',section()?.title||'Kapitel',activeLesson()?.title||'Lektion'];
  const breadcrumb = crumbs.map(esc).join('<span>›</span>');
  return `<div class="mh-shell"><aside class="mh-sidebar"><button class="mh-brand" data-route="dashboard">${brand()}</button><div class="mh-navlabel">DIN LÆRING</div>${nav.map(([route,label,icon])=>`<button class="mh-navitem ${route===activeRoute?'active':''}" data-route="${route}"><span class="mh-navicon">${icon}</span>${label}</button>`).join('')}<div class="mh-sidebottom"><span class="mh-statusdot"></span> HF Matematik C <small>Manuskriptdata indlæst</small></div></aside><div class="mh-content"><header class="mh-topbar"><button class="mh-menu" data-menu aria-label="Åbn menu">☰</button><div class="mh-breadcrumb">HF Matematik C <span>›</span> ${breadcrumb}</div><div class="mh-topright"><span class="mh-data-pill">287 lektioner</span><span class="mh-avatar">M</span></div></header>${ui.menu?`<div class="mh-mobile-nav">${nav.map(([route,label])=>`<button data-route="${route}">${label}</button>`).join('')}</div>`:''}<main class="mh-main">${ui.error && !(ui.route==='lesson' && ['practice','understanding','independent'].includes(ui.data?.progress?.phase))?`<div class="mh-alert" role="alert">${esc(ui.error)}</div>`:''}${content}</main>${calculator()}</div></div>`;
}
function eyebrow(text) { return `<span class="mh-eyebrow">${esc(text)}</span>`; }
function progressBar(done,total) { return `<div class="mh-progress" role="progressbar" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${total}"><span style="width:${total?Math.round(done/total*100):0}%"></span></div>`; }
function dashboard() {
  const p=ui.data.progress;
  const chapter=ui.data.curriculum.chapters.find(c=>c.lessons.some(l=>l.id===ui.data.lesson.id));
  const visual=extraLessons[ui.data.lesson.id]?.visual||{kind:'fractionCircle',parts:8,filled:3};
  return `<div class="mh-pagehead">${eyebrow('DIN LÆRING')}<h1>Godt at se dig igen.</h1><p>Fortsæt, hvor du slap, eller find et nyt emne i pensum.</p></div><div class="mh-grid mh-grid-dashboard"><div class="mh-card mh-feature"><div>${eyebrow('FORTSÆT HVOR DU SLAP')}<h2>${esc(ui.data.lesson.title)}</h2><p>Kapitel ${String(chapter?.number||2).padStart(2,'0')} · ${esc(chapter?.title||'Brøkregning')} · ${esc(phaseLabels[p.phase])}</p><div class="mh-feature-progress"><span>${overall()} af 12 opgaver</span>${progressBar(overall(),12)}</div><button class="btn btn-primary" data-route="section">Åbn læringsstien →</button></div><div class="mh-feature-art">${svg(visual)}</div></div><div class="mh-card"><span class="mh-icon teal">▦</span><h3>Pensum</h3><p>${ui.data.curriculum.chapters.length} hovedemner og 287 lektioner fra dine manuskripter.</p><button class="mh-textbutton" data-route="curriculum">Se hele pensum →</button></div><div class="mh-card"><span class="mh-icon amber">✦</span><h3>Din fremgang</h3><p>${p.attempts} svar gemt · ${p.wrong} svar til repetition · ${p.hintCount} ${p.hintCount===1?'hint':'hints'} brugt.</p><button class="mh-textbutton" data-route="section">Se afsnittet →</button></div></div><section class="mh-lower"><div class="mh-section-heading"><h2>Start med dit emne</h2><button class="mh-textbutton" data-route="curriculum">Alle kapitler →</button></div><button class="mh-course-row" data-chapter="${esc(chapter?.id||'HF-MAT-C-02')}"><span class="mh-row-number">${String(chapter?.number||2).padStart(2,'0')}</span><span><strong>${esc(chapter?.title||'Brøkregning')}</strong><small>${chapter?.lessons.length||7} lektioner · undervisning fra originalmanuskripterne</small></span><span class="mh-row-arrow">→</span></button></section>`;
}
function curriculumPage() {
  const chapters=ui.data.curriculum.chapters.filter(c=>`${c.title} ${c.lessons.map(l=>l.title).join(' ')}`.toLowerCase().includes(ui.search.toLowerCase()));
  return `<div class="mh-pagehead">${eyebrow('HF MATEMATIK C')}<h1>Dit pensum, i overskuelige trin.</h1><p>Vælg et kapitel. Hver lektion har sit eget manuskript og læringsmål.</p></div><label class="mh-search"><span>⌕</span><input id="chapter-search" type="search" placeholder="Søg i 24 hovedemner og 287 lektioner" value="${esc(ui.search)}" /></label><div class="mh-chapter-grid">${chapters.map(c=>`<button class="mh-chapter-card" data-chapter="${esc(c.id)}"><span class="mh-chapter-number">KAPITEL ${String(c.number).padStart(2,'0')}</span><span class="mh-chapter-art">${c.number%3===0?'◯':c.number%3===1?'✳':'▧'}</span><strong>${esc(c.title)}</strong><span class="mh-chapter-meta">${c.lessons.length} lektioner <span>→</span></span></button>`).join('')}</div>`;
}
function chapterPage() {
  const c=section(); if(!c) return curriculumPage();
  const progressOf = id => ui.data.lessonProgress?.[id] || {phase:'video',completed:0};
  const ready = c.lessons.filter(l=>l.ready);
  const completed = c.lessons.filter(l=>progressOf(l.id).phase==='done').length;
  const next = ready.find(l=>progressOf(l.id).phase!=='done');
  const started = next && progressOf(next.id).phase!=='video';
  const steps = c.lessons.map((l,i)=>{
    const progress = progressOf(l.id);
    const done = progress.phase==='done';
    const current = l.id===next?.id;
    const state = done?'passed':current?'current':'upcoming';
    const status = done?'Gennemført':!l.ready?'Under udvikling':progress.phase!=='video'?'I gang':current?'Klar til start':'Klar når du er';
    const action = l.ready ? `<button class="btn ${current?'btn-primary':'mh-chapter-revisit'}" data-lesson="${esc(l.id)}">${done?'Se lektionen':progress.phase!=='video'?'Fortsæt lektionen':'Start lektionen'} →</button>` : '';
    return `<div class="mh-path-step mh-chapter-step ${state}"><div class="mh-path-rail"><span class="mh-path-node">${done?'✓':i+1}</span></div><div class="mh-path-card"><div class="mh-path-card-top"><span>LEKTION ${i+1} AF ${c.lessons.length}</span><span class="mh-path-state">${status}</span></div><div class="mh-path-card-main"><div class="mh-path-card-copy"><h3>${esc(l.title)}</h3><p>${l.ready?'Lær begrebet, løs opgaver og vis hvad du kan.':'Denne lektion får en interaktiv læringssti senere.'}</p>${progress.completed?`<span class="mh-chapter-mini-progress">${progress.completed} af 12 opgaver gennemført</span>`:''}${action}</div><span class="mh-path-glyph" aria-hidden="true">${done?'✓':i+1}</span></div></div></div>`;
  }).join('');
  const start = next ? `<button class="btn btn-primary" data-lesson="${esc(next.id)}">${started?'Fortsæt':'Start'} læringsstien →</button>` : '';
  return `<button class="mh-back" data-route="curriculum">← Tilbage til pensum</button><div class="mh-path-hero mh-chapter-hero"><div class="mh-path-hero-copy">${eyebrow(`HF MATEMATIK C · KAPITEL ${String(c.number).padStart(2,'0')}`)}<h1>${esc(c.title)}</h1><p>Følg kapitlets lektioner i rækkefølge. Du kan fortsætte fra det trin, hvor du slap.</p><div class="mh-path-progress-label"><strong>${completed} af ${c.lessons.length} lektioner gennemført</strong><span>${next?'Næste: '+esc(next.title):'Flere lektioner er under udvikling'}</span></div>${progressBar(completed,c.lessons.length)}${start}</div><div class="mh-path-hero-art" aria-hidden="true">${c.id==='HF-MAT-C-02'?circle(8,3):'<span class="mh-chapter-symbol">∑</span>'}</div></div><div class="mh-chapter-path"><div class="mh-path-heading"><div>${eyebrow('DIN RUTE')}<h2>Læringssti</h2></div><span>${c.lessons.length} lektioner · ét trin ad gangen</span></div><div class="mh-path-steps">${steps}</div></div>`;
}
const extraLessons = {
  'HF-MAT-C-02-04': {title:'Subtraktion af brøker',example:'3/4 − 1/3 = 5/12',practice:'Fællesnævner, differens og forkortning',reason:'Hvorfor nævneren bevares',goals:['Træk brøker med ens nævnere fra','Find fællesnævner ved forskellige nævnere','Forkort resultatet','Kontrollér med addition'],visual:{kind:'operationBars',op:'−',partsA:4,filledA:3,partsB:3,filledB:1},explanation:'Fjerdele og tredjedele er forskellige stykker. Omskriv 3/4 til 9/12 og 1/3 til 4/12. Træk tællerne fra: 9/12 − 4/12 = 5/12.'},
  'HF-MAT-C-02-05': {title:'Multiplikation af brøker',example:'1/2 × 2/3 = 1/3',practice:'Gang brøker og forkort produktet',reason:'Forstå brøkdelen af en brøkdel',goals:['Gang tæller med tæller','Gang nævner med nævner','Forkort produktet','Gang også med hele tal'],visual:{kind:'operationBars',op:'×',partsA:2,filledA:1,partsB:3,filledB:2},explanation:'Halvdelen af 2/3 er 2/6. Gang tællerne og nævnerne hver for sig: 1/2 × 2/3 = 2/6 = 1/3. Du skal ikke finde fællesnævner.'},
  'HF-MAT-C-02-06': {title:'Division af brøker',example:'2/3 ÷ 1/4 = 8/3',practice:'Vend anden brøk og gang',reason:'Forstå hvor mange portioner der er plads til',goals:['Behold den første brøk','Vend kun den anden brøk','Gang og forkort','Undgå division med nul'],visual:{kind:'operationBars',op:'÷',partsA:3,filledA:2,partsB:4,filledB:1},explanation:'Division spørger, hvor mange fjerdedele der kan være i 2/3. Behold 2/3, vend 1/4 til 4/1 og gang: 2/3 × 4/1 = 8/3.'},
  'HF-MAT-C-02-07': {title:'Brøker med bogstaver',example:'6x/9 = 2x/3',practice:'Forkort, indsæt tal og læg udtryk sammen',reason:'Skeln mellem faktorer og led',goals:['Forkort fælles faktorer','Bevar betingelsen x ≠ 0','Læg brøker med x sammen','Undgå at forkorte led i en sum'],visual:{kind:'algebraFraction',numerator:'6x',denominator:'9'},explanation:'6x/9 er et produkt i tælleren. Divider både 6 og 9 med 3: 6x/9 = 2x/3. I (x + 2)/x må x ikke streges ud, fordi tælleren er en sum.'}
};
Object.assign(extraLessons, {
  'HF-MAT-C-01-01': {title:'Talmængder',example:'−3 er et helt tal',practice:'Klassificér og sammenlign tal',reason:'Forstå mængdernes forhold',goals:['Naturlige, hele og rationale tal','Irrationale og reelle tal','Den mindste passende talmængde'],visual:{kind:'numberSets'},explanation:'−3 er et helt tal. Det kan også skrives som −3/1 og er derfor rationalt. Den mindste passende talmængde er de hele tal.'},
  'HF-MAT-C-01-02': {title:'Tallinjen og negative tal',example:'−2 + 5 = 3',practice:'Placér, sammenlign og regn',reason:'Forstå retningen på tallinjen',goals:['Positive og negative tal','Størrelse og placering','Skridt mod højre og venstre'],visual:{kind:'signedLine'},explanation:'Start ved −2 på tallinjen. Fem skridt mod højre fører til 3. Et tal længere til højre er større.'},
  'HF-MAT-C-01-03': {title:'De fire regningsarter',example:'3 × 4 = 12',practice:'Regn med de fire regningsarter',reason:'Kontrollér en beregning',goals:['Læg sammen og træk fra','Gang og dividér','Kontrollér med den modsatte regneart'],visual:{kind:'expressionCard',expression:'3 × 4'},explanation:'Tre lige store grupper med fire i hver giver 4 + 4 + 4 = 12. Division kan kontrollere svaret: 12 ÷ 3 = 4.'},
  'HF-MAT-C-01-04': {title:'Regning med negative tal',example:'5 − (−3) = 8',practice:'Regn med fortegn',reason:'Skeln mellem fortegn og regnetegn',goals:['Plus og minus med negative tal','Gange og division med fortegn','Forstå minus minus'],visual:{kind:'expressionCard',expression:'5 − (−3)'},explanation:'At trække −3 fra er det samme som at lægge 3 til. Derfor bliver 5 − (−3) = 5 + 3 = 8.'},
  'HF-MAT-C-01-05': {title:'Regningsarternes hierarki',example:'2 + 3 × 4 = 14',practice:'Brug regnerækkefølgen',reason:'Forklar hvorfor rækkefølgen betyder noget',goals:['Parenteser først','Potenser','Gange og division før plus og minus'],visual:{kind:'expressionCard',expression:'2 + 3 × 4'},explanation:'Gang først: 3 × 4 = 12. Læg derefter 2 til: 2 + 12 = 14. Med parentesen (2 + 3) × 4 ville resultatet være 20.'},
  'HF-MAT-C-01-06': {title:'Forskellige måder at skrive tal',example:'1/4 = 0,25 = 25 %',practice:'Skift mellem brøk, decimal og procent',reason:'Forstå samme størrelse i forskellige former',goals:['Brøk som division','Decimaltal','Procent pr. hundrede'],visual:{kind:'fractionBar',parts:4,filled:1},explanation:'Én fjerdedel er 1 ÷ 4 = 0,25. Gang med 100 for at skrive værdien i procent: 25 %.'},
  'HF-MAT-C-01-07': {title:'Afrunding og præcision',example:'7,468 ≈ 7,47',practice:'Afrund til ønsket præcision',reason:'Skeln mellem eksakt og tilnærmet',goals:['Afrund til decimaler','Brug ≈ ved tilnærmelse','Afrund først ved slutresultatet'],visual:{kind:'roundingLine',value:'7,468'},explanation:'Ved to decimaler beholder vi 4 og 6. Det næste ciffer er 8, så 6 rundes op til 7: 7,468 ≈ 7,47.'},
  'HF-MAT-C-03-01': {title:'Hvad er en potens?',example:'2^4 = 2 × 2 × 2 × 2 = 16',practice:'Grundtal, eksponent og værdi',reason:'Forstå gentagen multiplikation',goals:['Kend grundtal og eksponent','Skriv en potens som et produkt','Beregn enkle potenser'],visual:{kind:'powerModel',base:2,exponent:4},explanation:'I 2^4 er 2 grundtallet og 4 eksponenten. Det betyder, at fire 2-taller ganges sammen: 2 × 2 × 2 × 2 = 16.'},
  'HF-MAT-C-03-02': {title:'Potensregneregler',example:'2^3 × 2^2 = 2^5 = 32',practice:'Gang, dividér og opløft potenser',reason:'Forstå hvorfor eksponenterne ændres',goals:['Læg eksponenter sammen ved gange med samme grundtal','Træk eksponenter fra ved division med samme grundtal','Gang eksponenter, når en potens opløftes i en ny potens'],visual:{kind:'powerRule',base:2,exponentA:3,exponentB:2,operation:'multiply'},explanation:'Skriv 2^3 som tre totaller og 2^2 som to totaller. Når de ganges sammen, har vi fem faktorer med værdien 2. Derfor er 2^3 × 2^2 = 2^5 = 32.'},
  'HF-MAT-C-03-03': {title:'Nulte og negative eksponenter',example:'2^−3 = (1/2)^3 = 1/8',practice:'Beregn nulte og negative potenser',reason:'Forstå den reciprokke værdi',goals:['Forklar hvorfor a^0 = 1 når a ≠ 0','Skriv negative potenser som reciprokke brøker','Skeln mellem negativ eksponent og negativt resultat'],visual:{kind:'reciprocal',base:2,exponent:-3},explanation:'Hver gang eksponenten falder med én, dividerer vi værdien med grundtallet. Derfor er 2^0 = 1 og 2^−3 = (1/2)^3 = 1/8. Minustegnet i eksponenten gør ikke svaret negativt.'},
  'HF-MAT-C-03-04': {title:'Kvadratrødder',example:'√25 = 5, fordi 5^2 = 25',practice:'Find rødder og indkreds ikke-perfekte kvadrater',reason:'Skeln mellem kvadratrod og ligning',goals:['Forstå kvadratroden som ikke-negativ','Bestem sider ud fra areal','Indkreds rødder, der ikke er hele tal'],visual:{kind:'rootFigure',degree:2,radicand:25},explanation:'Et kvadrat med arealet 25 har sidelængden 5, fordi 5 × 5 = 25. Derfor er √25 = 5. Rodtegnet giver den ikke-negative værdi; ligningen x^2 = 25 har derimod to løsninger.'},
  'HF-MAT-C-03-05': {title:'Kubikrødder og n-te rødder',example:'∛27 = 3, fordi 3^3 = 27',practice:'Find kubikrødder og fjerderødder',reason:'Forstå lige og ulige rødder',goals:['Bestem en terningkant ud fra rumfang','Beregn kubikrødder og fjerderødder','Skeln mellem lige og ulige rødder af negative tal'],visual:{kind:'rootFigure',degree:3,radicand:27},explanation:'En terning med rumfanget 27 har kanten 3, fordi 3 × 3 × 3 = 27. Derfor er ∛27 = 3. En kubikrod af et negativt tal kan også være negativ, mens en lige rod af et negativt tal ikke er reel.'},
  'HF-MAT-C-03-06': {title:'Potensligninger',example:'2 × x^2 + 3 = 35, derfor x = −4 eller x = 4',practice:'Isolér potensen og løs ligningen',reason:'Kontrollér både positive og negative løsninger',goals:['Isolér x² eller x³','Find alle reelle løsninger','Kontrollér ved indsættelse'],visual:{kind:'equationBalance',degree:2,coefficient:2,offset:3,total:35},explanation:'Træk 3 fra på begge sider, og divider med 2. Så er x² = 16. Både 4 og −4 giver 16, når de kvadreres. Derfor har ligningen to løsninger.'},
  'HF-MAT-C-03-07': {title:'Videnskabelig notation',example:'3.600.000 = 3,6 × 10^6',practice:'Find koefficient, eksponent og almindelig værdi',reason:'Forstå hvad eksponentens fortegn betyder',goals:['Skriv store og små tal med tierpotenser','Hold koefficienten mellem 1 og 10','Flyt kommaet korrekt tilbage'],visual:{kind:'scientificShift',decimal:'3600000',mantissa:'3,6',exponent:6,mode:'fromDecimal'},explanation:'Flyt kommaet seks pladser mod venstre i 3.600.000, så tallet foran tierpotensen er 3,6. Ganges 3,6 med 10⁶, får vi det oprindelige tal tilbage.'},
  'HF-MAT-C-04-01': {title:'Hvad er en variabel?',example:'12 × t + 20 = 68, når t = 4',practice:'Skeln mellem variabel, konstant og ubekendt',reason:'Forstå bogstavets rolle i en sammenhæng',goals:['Brug et bogstav for en størrelse, der kan variere','Find faste størrelser i en model','Indsæt en værdi og find en ubekendt'],visual:{kind:'variableJourney',price:12,fee:20,mode:'variable'},explanation:'t står for antallet af ture og kan ændre sig. De 12 kr. pr. tur og oprettelsesgebyret på 20 kr. er faste. Ved fire ture bliver prisen 12 × 4 + 20 = 68 kr.'},
  'HF-MAT-C-04-02': {title:'Algebraiske udtryk',example:'3x + 5 = 3 × 4 + 5 = 17, når x = 4',practice:'Skriv og læs udtryk med bogstaver',reason:'Forstå led, faktor og koefficient',goals:['Skriv antal poser og løse kugler som et udtryk','Find led, faktorer, koefficient og konstant','Indsæt en værdi for x'],visual:{kind:'algebraBags',bags:3,loose:5},explanation:'3x betyder tre poser med x kugler i hver. Tallet 3 er koefficienten, x er en faktor, og 5 er et konstant led. Hvis x = 4, får vi 3 × 4 + 5 = 17.'},
  'HF-MAT-C-04-03': {title:'Reduktion af algebraiske udtryk',example:'4x + 7 + 2x − 3 = 6x + 4',practice:'Saml ens led og kontrollér værdien',reason:'Forstå hvorfor kun ens led kan samles',goals:['Saml x-led med x-led','Saml konstante led for sig','Kontrollér en reduktion ved indsættelse'],visual:{kind:'algebraCombine',first:4,second:2,loose:7,change:-3},explanation:'De to x-led er ens slags led: 4x + 2x = 6x. Tallene uden x samles for sig: 7 − 3 = 4. Derfor bliver udtrykket 6x + 4.'},
  'HF-MAT-C-04-04': {title:'Multiplikation ind i parenteser',example:'3(x + 2) = 3x + 6',practice:'Gang på hvert led i parentesen',reason:'Forstå hvorfor hvert led skal ganges',goals:['Brug den distributive lov','Gang både x-led og konstant led','Vær opmærksom på negative faktorer'],visual:{kind:'algebraArrows',factor:3,coefficient:1,constant:2},explanation:'Der er tre ens grupper med x + 2 i hver. Gang 3 med begge led: 3 × x = 3x og 3 × 2 = 6. Derfor er 3(x + 2) = 3x + 6.'},
  'HF-MAT-C-04-05': {title:'Minus foran parenteser',example:'5x − (2x − 3) = 3x + 3',practice:'Skift fortegn på alle led',reason:'Forstå minus som gange med −1',goals:['Skift fortegn på hvert led i parentesen','Saml x-led og tal for sig','Kontrollér ved at indsætte en værdi'],visual:{kind:'algebraMinus',leading:5,inside:2,constant:-3},explanation:'Minus foran parentesen betyder, at begge led trækkes fra: 5x − 2x + 3. Saml x-leddene: 3x + 3.'},
  'HF-MAT-C-04-06': {title:'Multiplikation af to parenteser',example:'(x + 2)(x + 3) = x² + 5x + 6',practice:'Find alle fire produkter',reason:'Forstå den opdelte arealmodel',goals:['Gang hvert led med begge led i den anden parentes','Saml de to x-led','Håndtér fortegn ved negative led'],visual:{kind:'algebraGrid',left:2,right:3},explanation:'De fire produkter er x², 3x, 2x og 6. De to x-led samles til 5x. Derfor er (x + 2)(x + 3) = x² + 5x + 6.'},
  'HF-MAT-C-04-07': {title:'Indsættelse af tal i algebraiske udtryk',example:'2x² + 3x − 4 = −2, når x = −2',practice:'Indsæt negative og positive tal korrekt',reason:'Forstå hvorfor parenteser er vigtige',goals:['Erstat alle x med den oplyste værdi','Sæt parentes om negative tal','Beregn potenser før de øvrige regnearter'],visual:{kind:'algebraSubstitution',square:2,linear:3,constant:-4,at:-2},explanation:'Sæt −2 ind begge steder: 2 × (−2)² + 3 × (−2) − 4. Kvadratet er 4, så vi får 8 − 6 − 4 = −2.'},
  'HF-MAT-C-05-01': {title:'Hvad er en ligning?',example:'x + 3 = 7, derfor x = 4',practice:'Læs ligningens dele og prøv løsninger',reason:'Forstå hvorfor begge sider skal være ens',goals:['Kend venstre- og højresiden','Find den ubekendte','Kontrollér en løsning ved indsættelse'],visual:{kind:'linearBalance',a:1,b:3,c:7},explanation:'En ligning har et lighedstegn. I x + 3 = 7 er x + 3 venstresiden og 7 højresiden. Når x = 4, er begge sider 7. Derfor er 4 en løsning.'},
  'HF-MAT-C-05-02': {title:'Hvad er en førstegradsligning?',example:'3x + 2 = 14, derfor x = 4',practice:'Genkend formen ax + b = c',reason:'Skeln mellem første og anden grad',goals:['Genkend x i første potens','Find a, b og c i ligningen','Løs og kontrollér en enkel førstegradsligning'],visual:{kind:'linearDegree',a:3,b:2,c:14,degree:1},explanation:'I 3x + 2 = 14 står x i første potens, og tallet foran x er 3. Træk 2 fra på begge sider og divider med 3: x = 4. x² = 16 er derimod ikke en førstegradsligning.'},
  'HF-MAT-C-05-03': {title:'Ligningsregler og balanceprincippet',example:'3x + 2 = 14 → 3x = 12 → x = 4',practice:'Udfør samme operation på begge sider',reason:'Forklar hvorfor balancen bevares',goals:['Læg til og træk fra på begge sider','Gang eller divider med samme tal, forskelligt fra nul','Kontrollér hvert trin'],visual:{kind:'linearBalance',a:3,b:2,c:14,operation:'subtract',amount:2},explanation:'Fjern 2 fra begge sider af 3x + 2 = 14. Så står 3x = 12. Divider begge sider med 3, og få x = 4. Samme operation på begge sider bevarer løsningen.'},
  'HF-MAT-C-05-04': {title:'Ligninger med addition og subtraktion',example:'x + 5 = 12 → x = 7',practice:'Brug den modsatte regningsart',reason:'Forklar hvorfor begge sider ændres',goals:['Isolér x i x + b = c','Isolér x i x − b = c','Kontrollér løsningen i den oprindelige ligning'],visual:{kind:'linearBalance',a:1,b:5,c:12,operation:'subtract',amount:5},explanation:'Træk 5 fra begge sider af x + 5 = 12. Så er x = 7. Kontrol: 7 + 5 = 12. Ved x − 5 = 12 skal du i stedet lægge 5 til på begge sider.'},
  'HF-MAT-C-05-05': {title:'Ligninger med multiplikation og division',example:'x ÷ 3 = 8 → x = 24',practice:'Gang eller divider på begge sider',reason:'Vælg den modsatte regningsart',goals:['Løs ax = c ved division','Løs x ÷ a = c ved multiplikation','Kontrollér løsningen'],visual:{kind:'linearBalance',a:3,b:0,c:8,form:'quotient',operation:'multiply',amount:3},explanation:'I x ÷ 3 = 8 ganger du begge sider med 3 og får x = 24. I 4x = 20 dividerer du i stedet begge sider med 4 og får x = 5.'},
  'HF-MAT-C-05-06': {title:'Ligninger med flere regnetrin',example:'3x + 7 = 22 → 3x = 15 → x = 5',practice:'Løs i to trin og kontrollér',reason:'Begrund rækkefølgen af trinene',goals:['Fjern det konstante led først','Divider derefter med tallet foran x','Kontrollér x i den oprindelige ligning'],visual:{kind:'linearBalance',a:3,b:7,c:22,operation:'subtract',amount:7},explanation:'Træk først 7 fra begge sider af 3x + 7 = 22. Så står 3x = 15. Divider begge sider med 3 og få x = 5. Kontrol: 3 × 5 + 7 = 22.'},
  'HF-MAT-C-05-07': {title:'Ligninger med x på begge sider',example:'5x − 1 = 3x + 17 → 2x = 18 → x = 9',practice:'Saml x-led på én side',reason:'Kontrollér løsningen på begge sider',goals:['Træk samme x-led fra på begge sider','Saml konstanterne på den anden side','Kontrollér løsningen i den oprindelige ligning'],visual:{kind:'linearBothSides',a:5,b:-1,d:3,e:17,operation:'subtractX',amount:3},explanation:'Træk 3x fra på begge sider af 5x − 1 = 3x + 17. Så står 2x − 1 = 17. Læg 1 til på begge sider og få 2x = 18. Divider med 2: x = 9. Kontrol: 5 × 9 − 1 = 44 og 3 × 9 + 17 = 44.'},
  'HF-MAT-C-05-08': {title:'Ligninger med parenteser',example:'3(x + 2) = 4x − 11 → 3x + 6 = 4x − 11 → x = 17',practice:'Gang ind i parentesen og løs ligningen',reason:'Kontrollér at hvert led bliver ganget',goals:['Gang faktoren på begge led i parentesen','Saml x-led og tal på hver sin side','Kontrollér løsningen ved indsættelse'],visual:{kind:'linearParentheses',a:3,inside:2,d:4,e:-11,operation:'expand'},explanation:'Gang 3 med både x og 2: 3x + 6 = 4x − 11. Træk 3x fra: 6 = x − 11. Læg 11 til: x = 17. Kontrol: 3 × (17 + 2) = 57 og 4 × 17 − 11 = 57.'},
  'HF-MAT-C-05-09': {title:'Ligninger med brøker',example:'x/2 + x/3 = 10 → 3x + 2x = 60 → x = 12',practice:'Gang hele ligningen med fællesnævneren',reason:'Forstå hvorfor alle led skal ganges',goals:['Find mindste fællesnævner','Gang hvert led på begge sider','Løs og kontrollér i den oprindelige ligning'],visual:{kind:'fractionEquation',p:2,q:3,form:'sum',k:0,common:6},explanation:'Nævnerne 2 og 3 har mindste fællesnævner 6. Gang begge brøkled og højresiden med 6: 3x + 2x = 60. Derfor er 5x = 60 og x = 12. Kontrol: 12/2 + 12/3 = 6 + 4 = 10.'},
  'HF-MAT-C-05-10': {title:'Kontrol af ligningens løsning',example:'4x − 3 = 17; prøv x = 5: 4 × 5 − 3 = 17',practice:'Beregn begge sider i den oprindelige ligning',reason:'Afgør om en kandidat virkelig er en løsning',goals:['Sæt den foreslåede værdi ind for x','Beregn begge sider hver for sig','Sammenlign værdierne i den oprindelige ligning'],visual:{kind:'solutionCheck',form:'standard',a:4,b:-3,d:0,e:17,claim:5},explanation:'Sæt x = 5 ind i den oprindelige ligning. Venstresiden er 4 × 5 − 3 = 17, og højresiden er 17. De er ens, så 5 er en løsning. Ved x = 4 bliver venstresiden 13 og forslaget er forkert.'},
  'HF-MAT-C-05-11': {title:'Grafisk ligningsløsning',example:'2x + 1 = x + 4 → skæring (3; 7) → x = 3',practice:'Aflæs x-koordinaten ved grafernes skæring',reason:'Forstå parallelle og sammenfaldende linjer',goals:['Tegn hver side som en funktion','Aflæs skæringspunktets x-koordinat','Skeln mellem én, ingen og alle løsninger'],visual:{kind:'linearGraph',a:2,b:1,d:1,e:4},explanation:'Tegn f(x) = 2x + 1 og g(x) = x + 4. De mødes i (3; 7). x-koordinaten 3 er ligningens løsning; 7 er den fælles y-værdi. Kontrol: 2 × 3 + 1 = 7 og 3 + 4 = 7.'}
  ,'HF-MAT-C-05-12': {title:'Ligningsløsning med CAS',example:'Solve(3x + 7 = 22, x) → x = 5',practice:'Indtast ligninger og læs CAS-svar',reason:'Kontrollér og dokumentér løsninger',goals:['Skriv hele ligningen og den ubekendte','Læs alle løsninger','Kontrollér i den oprindelige ligning'],visual:{kind:'casEquation',equation:'3x+7=22',form:'linear'},explanation:'Skriv Solve(3x + 7 = 22, x) i CAS-værktøjet under lommeregneren. Resultatet x = 5 kontrolleres i originalen: 3 × 5 + 7 = 22. For x² = 16 giver CAS både −4 og 4.'}
  ,'HF-MAT-C-05-13': {title:'Opstilling af ligninger ud fra tekst',example:'25x + 40 = 140 → x = 4 timer',practice:'Oversæt tekst til ligning og løs den',reason:'Kontrollér resultat og enhed',goals:['Vælg en ubekendt med tydelig betydning','Skeln mellem fast beløb og beløb pr. enhed','Løs og fortolk resultatet'],visual:{kind:'wordEquation',context:'rental',a:25,b:40,total:140},explanation:'Lad x være antal timer. 25 kr. pr. time giver 25x, og oprettelsen koster 40 kr. Derfor er 25x + 40 = 140. Træk 40 fra, divider med 25, og få x = 4 timer. Kontrol: 25 × 4 + 40 = 140.'}
  ,'HF-MAT-C-06-01': {title:'Hvad er en formel?',example:'A = b × h → 4 m × 3 m = 12 m²',practice:'Læs og anvend arealformlen',reason:'Forstå variable og enheder',goals:['Forklar A, b og h','Brug A = b × h','Angiv areal i kvadratenheder'],visual:{kind:'areaShape',shape:'rectangle',width:4,height:3,unit:'m'},explanation:'Formlen A = b × h gælder for alle rektangler. Her er bredden 4 m og højden 3 m, så A = 4 × 3 = 12 m². Bogstaverne viser størrelser, der kan ændre sig.'}
  ,'HF-MAT-C-06-02': {title:'Indsættelse i formler',example:'A = (g × h)/2 → (8 cm × 5 cm)/2 = 20 cm²',practice:'Indsæt mål i trekantens arealformel',reason:'Forklar hvorfor vi dividerer med to',goals:['Find grundlinje og vinkelret højde','Indsæt i A = (g × h)/2','Skriv svaret i cm²'],visual:{kind:'areaShape',shape:'triangle',width:8,height:5,unit:'cm'},explanation:'En trekant er halvdelen af et parallelogram med samme grundlinje og højde. Derfor er A = (g × h)/2. Med g = 8 cm og h = 5 cm bliver arealet 20 cm².'}
  ,'HF-MAT-C-06-03': {title:'Isolering af en variabel',example:'A = b × h → h = A/b → 24/6 = 4 m',practice:'Isolér og beregn højden',reason:'Kontrollér ved at gange tilbage',goals:['Brug samme operation på begge sider','Isolér h som A/b','Kontrollér længde og enhed'],visual:{kind:'areaShape',shape:'rectangle',width:6,height:4,unit:'m',unknownHeight:true},explanation:'Når A = b × h, divideres begge sider med b, som ikke må være nul. Så er h = A/b. Med A = 24 m² og b = 6 m fås h = 4 m. Kontrol: 6 × 4 = 24.'}
  ,'HF-MAT-C-06-04': {title:'Formler med brøker',example:'A = (g × h)/2 → h = 2A/g → 60/12 = 5 cm',practice:'Fjern brøken og isolér højden',reason:'Forklar de to omskrivningstrin',goals:['Gang med 2 på begge sider','Divider med grundlinjen','Kontrollér højden i originalformlen'],visual:{kind:'areaShape',shape:'triangle',width:12,height:5,unit:'cm',unknownHeight:true},explanation:'Når A = (g × h)/2, ganges begge sider først med 2. Derefter divideres med g, som ikke må være nul. Altså h = 2A/g. Med A = 30 cm² og g = 12 cm fås h = 5 cm.'}
  ,'HF-MAT-C-06-05': {title:'Formler med potenser og rødder',example:'A = πr² → r = √(A/π) → √(100/π) ≈ 5,64 cm',practice:'Isolér og beregn cirklens radius',reason:'Forklar den positive rod',goals:['Divider med π','Tag kvadratroden af hele kvotienten','Vælg en positiv radius og afrund korrekt'],visual:{kind:'circleFormula',area:'100',unknownRadius:true},explanation:'Cirklens areal er A = πr². Først divideres med π, derefter tages kvadratroden af A/π. En radius er en længde og vælges positiv. For A = 100 cm² fås r ≈ 5,64 cm.'}
  ,'HF-MAT-C-06-06': {title:'Opstilling af formler fra virkeligheden',example:'R = 150 − 10x → R(4) = 110 m²',practice:'Opstil og anvend en arbejdsformel',reason:'Forklar variabler og enheder',goals:['Lad x være antal timer','Træk udført arbejde fra startarealet','Kontrollér restareal og enhed'],visual:{kind:'remainingWork',start:150,rate:10,time:4},explanation:'Start med 150 m². Hver time bliver 10 m² luget, så det resterende areal efter x timer er R = 150 − 10x. Efter 4 timer er R = 110 m². x er tid, R er areal.'}
  ,'HF-MAT-C-07-01': {title:'Hvad betyder procent?',example:'25 % = 25/100 = 0,25 = 1/4',practice:'Læs hundrededele og omregn',reason:'Forklar hvad helheden er',goals:['Forstå procent som hundrededele','Omregn mellem procent og decimaltal','Forstå procent over 100'],visual:{kind:'percentGrid',percent:25},explanation:'Procent betyder pr. hundrede. 25 % er 25 ud af 100, altså 25/100 = 0,25 = 1/4. En procent over 100 beskriver mere end én hel figur.'}
  ,'HF-MAT-C-07-02': {title:'Beregning af en procentdel',example:'20 % af 500 kr = 500 × 0,20 = 100 kr',practice:'Beregn en del af et beløb',reason:'Skeln mellem rabat og pris efter rabat',goals:['Omskriv procenten til decimaltal','Gang med hele beløbet','Kontrollér at delen passer til helheden'],visual:{kind:'percentBar',percent:20,label:'500 kr',partLabel:'? kr'},explanation:'20 % er 0,20 som decimaltal. Derfor er 20 % af 500 kr lig med 500 × 0,20 = 100 kr. Hvis beløbet er en rabat, betaler man derefter 400 kr.'}
  ,'HF-MAT-C-07-03': {title:'Beregning af procentandelen',example:'9 af 30 = 9/30 × 100 = 30 %',practice:'Find procenten ud fra del og helhed',reason:'Begrund hvilken størrelse der er helheden',goals:['Sæt delen over helheden','Gang forholdet med 100','Kontrollér procentandelen'],visual:{kind:'partOfWhole',whole:30,part:9},explanation:'Delen er 9, og helheden er 30. Beregn 9/30 × 100 = 30 %. Sætter man helheden over delen, svarer man på et andet spørgsmål.'}
  ,'HF-MAT-C-07-04': {title:'Beregning af den oprindelige størrelse',example:'450 kr efter 25 % rabat → 450/0,75 = 600 kr før rabat',practice:'Find helheden bag en procentdel',reason:'Forklar hvorfor division giver startprisen',goals:['Find procentdelen der er tilbage','Omregn til faktor','Divider den betalte pris med faktoren'],visual:{kind:'percentBar',percent:75,label:'Oprindelig pris: ? kr',partLabel:'450 kr',unknownWhole:true},explanation:'Efter 25 % rabat betaler man 75 % af den oprindelige pris. Derfor er 450 kr = 0,75 × startprisen, så startprisen er 450/0,75 = 600 kr.'}
  ,'HF-MAT-C-07-05': {title:'Vækstrate',example:'10 % stigning → r = 0,10; 10 % fald → r = −0,10',practice:'Skriv ændringer som vækstrater',reason:'Forklar fortegnets betydning',goals:['Skriv procenttallet med fortegn','Divider med 100','Skeln mellem stigning og fald'],visual:{kind:'changeBars',base:200,change:10},explanation:'Vækstraten er procentændringen skrevet som decimaltal. Ved 10 % stigning er r = 10/100 = 0,10. Ved 10 % fald er r = −10/100 = −0,10.'}
  ,'HF-MAT-C-07-06': {title:'Fremskrivningsfaktor',example:'15 % stigning → F = 1 + 0,15 = 1,15',practice:'Find faktoren ved stigning og fald',reason:'Forklar hvorfor 1 er med i formlen',goals:['Find vækstraten','Brug F = 1 + r','Fortolk faktorer over og under 1'],visual:{kind:'changeBars',base:200,change:15},explanation:'F = 1 + r. Tallet 1 repræsenterer hele begyndelsesværdien. Ved 15 % stigning bliver F = 1,15. Ved 15 % fald bliver F = 0,85.'}
  ,'HF-MAT-C-07-07': {title:'Procentvis stigning og fald',example:'800 kr stiger 12 % → 800 × 1,12 = 896 kr',practice:'Beregn den nye værdi',reason:'Forklar hvilken størrelse procenten beregnes af',goals:['Bestem fremskrivningsfaktoren','Gang begyndelsesværdi med faktor','Skeln mellem stigning og fald'],visual:{kind:'changeBars',base:800,change:12},explanation:'En stigning på 12 % giver faktoren 1,12. Den nye pris er 800 × 1,12 = 896 kr. Et fald på 12 % giver faktoren 0,88 og prisen 704 kr.'}
  ,'HF-MAT-C-07-08': {title:'Beregning af procentvis ændring',example:'250 kr → 300 kr: (300 − 250)/250 × 100 = 20 %',practice:'Find ændringen ud fra to værdier',reason:'Forklar hvorfor startværdien er nævneren',goals:['Find forskellen mellem slut og start','Divider med startværdien','Sæt korrekt fortegn på procenten'],visual:{kind:'compareValues',before:250,after:300,unit:'kr'},explanation:'Forskellen er 300 − 250 = 50 kr. Sammenlign med startprisen 250 kr: 50/250 × 100 = 20 %. Ved fald skal startprisen stadig stå i nævneren.'}
  ,'HF-MAT-C-07-09': {title:'Gentagne procentvise ændringer',example:'100 kr × 1,20 × 0,80 = 96 kr',practice:'Brug to fremskrivningsfaktorer i rækkefølge',reason:'Forklar hvorfor plus og minus 20 % ikke ophæver hinanden',goals:['Find første nye værdi','Anvend anden procent på den nye værdi','Beregn samlet ændring'],visual:{kind:'successiveChanges',base:100,first:20,second:-20},explanation:'Efter en stigning på 20 % er 100 kr blevet til 120 kr. Faldet på 20 % beregnes af 120 kr og er 24 kr. Slutprisen er 96 kr.'}
  ,'HF-MAT-C-07-10': {title:'Procent og procentpoint',example:'20 % → 25 % er 5 procentpoint, men 25 % relativ stigning',practice:'Beregn begge slags ændringer',reason:'Forklar hvad de sammenlignes med',goals:['Find forskellen i procentpoint','Sammenlign med begyndelsesandelen','Skeln mellem de to betegnelser'],visual:{kind:'percentPoints',before:20,after:25},explanation:'25 % − 20 % = 5 procentpoint. Sammenlignet med de oprindelige 20 % er stigningen 5/20 × 100 = 25 %. Procentpoint og relativ procent er forskellige mål.'}
  ,'HF-MAT-C-08-01': {title:'Hvad er rente?',example:'1.000 kr × 0,05 = 50 kr i rente → 1.050 kr',practice:'Find rente og slutkapital efter én termin',reason:'Skeln mellem rente og kapital',goals:['Kend startkapital og termin','Beregn renten i kroner','Læg renten til kapitalen'],visual:{kind:'interestTimeline',principal:1000,rate:5,years:1},explanation:'En rente på 5 % af 1.000 kr er 50 kr. Efter én termin bliver kapitalen 1.050 kr. Terminen er den periode, renten gælder for; her er det ét år.'}
  ,'HF-MAT-C-08-02': {title:'Rentes rente',example:'1.000 kr → 1.100 kr → 1.210 kr ved 10 % årlig rente',practice:'Følg kapitalen gennem flere terminer',reason:'Forklar hvorfor andet års rente er større',goals:['Beregn renten af den aktuelle kapital','Gang med samme faktor igen','Forstå rente af tidligere renter'],visual:{kind:'interestTimeline',principal:1000,rate:10,years:2},explanation:'Efter ét år med 10 % rente har du 1.100 kr. Andet års rente er 10 % af 1.100 kr, altså 110 kr. Efter to år er kapitalen 1.210 kr.'}
  ,'HF-MAT-C-08-03': {title:'Kapitalfremskrivningsformlen',example:'K = K₀(1 + r)ⁿ → 2.000 × 1,05³ = 2.315,25 kr',practice:'Brug kapitalformlen',reason:'Forklar symbolerne og eksponenten',goals:['Kend K₀, r og n','Brug én faktor pr. termin','Afrund først slutbeløbet til øre'],visual:{kind:'interestTimeline',principal:2000,rate:5,years:3},explanation:'K₀ er startkapitalen, r er renten pr. termin som decimaltal, og n er antal terminer. Efter tre år med 5 % rente er K = 2.000 × 1,05³ = 2.315,25 kr.'}
  ,'HF-MAT-C-08-04': {title:'Udledning af renteformlen',example:'K₁ = K₀(1 + r) → K₂ = K₀(1 + r)² → Kₙ = K₀(1 + r)ⁿ',practice:'Følg faktoren gennem flere terminer',reason:'Forklar hvorfor eksponenten vokser',goals:['Vis første rentetilskrivning','Gang samme faktor på igen','Skriv gentagelsen som potens'],visual:{kind:'interestTimeline',principal:1000,rate:10,years:3},explanation:'Efter én termin er kapitalen K₀(1 + r). Efter endnu en termin ganges med 1 + r igen, så kapitalen er K₀(1 + r)². Efter n terminer er samme faktor ganget på n gange.'}
  ,'HF-MAT-C-08-05': {title:'Beregning af startkapital',example:'1.210 kr efter to år ved 10 % rente → K₀ = 1.210 ÷ 1,10² = 1.000 kr',practice:'Regn baglæns til startbeløbet',reason:'Forklar division med hele vækstfaktoren',goals:['Skeln mellem K og K₀','Beregn (1 + r)ⁿ','Divider slutkapitalen med faktoren'],visual:{kind:'interestReverse',final:'1210',rate:10,years:2},explanation:'Slutkapitalen er startkapitalen ganget med (1 + r)ⁿ. Derfor divideres slutkapitalen med hele denne faktor. 1.210 ÷ 1,10² = 1.000 kr.'}
  ,'HF-MAT-C-08-06': {title:'Beregning af renten',example:'1.000 kr → 1.210 kr på to år: √(1.210/1.000) − 1 = 0,10 → 10 % pr. år',practice:'Find renten pr. termin',reason:'Forklar hvorfor vi tager en rod',goals:['Beregn K/K₀','Tag den positive n-te rod','Træk 1 fra og omregn til procent'],visual:{kind:'interestRate',principal:1000,final:'1210',years:2},explanation:'Forholdet K/K₀ er den samlede faktor. Ved to lige lange terminer får vi faktoren pr. år ved at tage den positive kvadratrod. Træk derefter 1 fra og gang med 100. Den samlede procentændring kan ikke blot divideres med to.'}
  ,'HF-MAT-C-08-07': {title:'Beregning af antal terminer',example:'1.000 kr ved 10 % rente: efter 2 år 1.210 kr, efter 3 år 1.331 kr → mindst 1.300 kr efter 3 hele terminer',practice:'Find første hele termin, der når målet',reason:'Fortolk et decimaltal fra en logaritme',goals:['Opstil K₀(1 + r)ⁿ','Undersøg terminer omkring målbeløbet','Vælg første hele termin der når målet'],visual:{kind:'interestTarget',principal:1000,rate:10,target:'1300'},explanation:'Når n står i eksponenten, kan du finde et omtrentligt tal med logaritmer: n = log(K/K₀)/log(1 + r). For hele rentetilskrivninger skal du kontrollere terminerne omkring tallet. 1.210 kr efter to er under 1.300 kr, mens 1.331 kr efter tre er over.'}
  ,'HF-MAT-C-08-08': {title:'Omregning mellem månedlig og årlig rente',example:'1 % pr. måned → (1,01¹² − 1) × 100 ≈ 12,68 % effektiv rente pr. år',practice:'Omregn rente begge veje',reason:'Forklar hvorfor renterne forrentes hver måned',goals:['Brug månedlig fremskrivningsfaktor','Beregn effektiv årlig rente','Find månedlig rente med 12.-rod'],visual:{kind:'interestMonthly',mode:'toAnnual',rate:1},explanation:'For hver måned ganges kapitalen med 1 + r. Efter 12 måneder er den samlede faktor (1 + r)¹². For at gå baglæns fra årlig til månedlig faktor tager vi den positive 12.-rod.'}
  ,'HF-MAT-C-08-09': {title:'Negativ rente',example:'1.000 kr ved −5 % pr. år → 950 kr efter ét år → 902,50 kr efter to år',practice:'Beregn kapital og første termin under en grænse',reason:'Forklar hvorfor faldet i kroner bliver mindre',goals:['Brug en faktor mellem 0 og 1','Beregn kapital efter flere terminer','Find første hele termin under grænsen'],visual:{kind:'interestDecline',principal:1000,rate:-5,years:2,target:null},explanation:'Ved −5 % rente er faktoren 0,95. Hver termin ganges den aktuelle kapital med 0,95. Kapitalen falder, men faldet i kroner bliver mindre, fordi procenten beregnes af et mindre beløb.'}
  ,'HF-MAT-C-08-10': {title:'Sammenligning af to opsparinger',example:'A: 1.000 kr ved 5 % · B: 900 kr ved 10 % → B overhaler A efter 3 hele terminer',practice:'Sammenlign to kapitalmodeller',reason:'Fortolk skæring og hele terminer',goals:['Opstil en formel for hver konto','Sammenlign kapital efter hele terminer','Find første gang B overhaler A'],visual:{kind:'interestCompare',principal:1000,other:900,rate:5,otherRate:10},explanation:'A starter højest, men B har den større vækstfaktor. Sæt modellerne lig med hinanden for at finde den omtrentlige skæring, og kontrollér derefter de hele rentetilskrivninger omkring skæringen.'}
  ,'HF-MAT-C-09-01': {title:'Hvad er en funktion?',example:'f(x) = 2x + 3 → input 4 giver output f(4) = 11',practice:'Undersøg input, output og funktionsregler',reason:'Afgør om hvert input har præcis ét output',goals:['Kend input og output','Beregn en funktionsværdi','Skeln mellem én og flere værdier for samme input'],visual:{kind:'functionMachine',form:'linear',a:2,b:3,x:4,conflict:false},explanation:'En funktion er en regel, som giver præcis ét output for hvert tilladt input. Forskellige input må gerne give samme output. Hvis samme input derimod peger på to forskellige output, er sammenhængen ikke en funktion.'}
  ,'HF-MAT-C-09-02': {title:'Uafhængig og afhængig variabel',example:'3 sandwiches à 30 kr → x = 3 er antal, y = 30x = 90 kr er pris',practice:'Vælg input og beregn output',reason:'Forklar hvorfor prisen afhænger af antallet',goals:['Udpeg den uafhængige variabel','Udpeg den afhængige variabel','Beregn sammenhængens output'],visual:{kind:'functionContext',context:'sandwich',rate:30,x:3},explanation:'Vi vælger antallet x først. Den samlede pris bestemmes af dette valg og er derfor den afhængige variabel y = f(x). Ved 30 kr pr. sandwich er f(x) = 30x.'}
  ,'HF-MAT-C-09-03': {title:'Funktionsnotation og forskrifter',example:'f(x) = 2x + 3 → f(3) = 2 · 3 + 3 = 9',practice:'Læs og beregn f(x) og g(x)',reason:'Skeln mellem forskrift og funktionsværdi',goals:['Forstå funktionsnavn og input','Beregn f(a) fra forskriften','Skeln mellem f(x) og f · x'],visual:{kind:'functionMachine',form:'linear',name:'f',a:2,b:3,x:3,conflict:false},explanation:'f er funktionens navn, og tallet i parentesen er input. f(3) betyder resultatet af funktionen ved input 3. Det betyder ikke f ganget med 3.'}
  ,'HF-MAT-C-09-04': {title:'Koordinatsystemet',example:'A(3; 5) → 3 enheder mod højre og 5 enheder op fra origo',practice:'Aflæs punkters koordinater',reason:'Forklar hvorfor rækkefølgen betyder noget',goals:['Find x- og y-akse','Aflæs negative og positive koordinater','Skeln mellem (x; y) og (y; x)'],visual:{kind:'coordinateGrid',x:3,y:5},explanation:'Koordinater skrives som (x; y). x aflæses vandret, og y aflæses lodret. Origo er (0; 0). Et negativt x ligger til venstre for origo; et negativt y ligger nedenfor.'}
  ,'HF-MAT-C-09-05': {title:'Beregning af funktionsværdier',example:'f(x) = 2x + 3 → f(4) = 2 · 4 + 3 = 11',practice:'Indsæt x i flere slags forskrifter',reason:'Forklar regnerækkefølgen og punktet på grafen',goals:['Indsæt et givet x','Beregn lineære og kvadratiske værdier','Fortolk et resultat i en prisopgave'],visual:{kind:'functionMachine',form:'linear',name:'f',a:2,b:3,x:4,conflict:false},explanation:'For at finde f(4) erstatter du x med 4 og beregner forskriften. Ved negativt input i en potens sættes hele tallet i parentes. Input og output danner punktet (x; f(x)) på grafen.'}
  ,'HF-MAT-C-09-06': {title:'Værditabeller',example:'f(x) = 2x + 3 · x = −2, −1, 0, 1, 2 → f(x) = −1, 1, 3, 5, 7',practice:'Udfyld én kolonne ad gangen',reason:'Forbind tabelkolonner med punkter på grafen',goals:['Beregn funktionsværdier i en tabel','Find punktet (x; f(x))','Skeln mellem lineært og kvadratisk mønster'],visual:{kind:'functionTable',form:'linear',a:2,b:3,start:-2,missing:4},explanation:'Den øverste række indeholder de valgte x-værdier. Nederst indsættes hver x-værdi i forskriften. Kolonnen med x = 2 og f(x) = 7 svarer til punktet (2; 7). For en lineær funktion er forskellen mellem naboværdier konstant, men det gælder ikke generelt for x².'}
  ,'HF-MAT-C-09-07': {title:'Fra funktionsforskrift til graf',example:'f(x) = x + 2 → (−2; 0), (0; 2), (2; 4) ligger på en ret linje',practice:'Beregn og placér punkter',reason:'Vælg ret linje eller glat kurve',goals:['Beregn talpar fra forskriften','Placér punkter som (x; y)','Skeln mellem lineær og kvadratisk graf'],visual:{kind:'functionPlot',form:'linear',a:1,b:2,targetX:1},explanation:'Beregn først flere sammenhørende talpar. Placér hvert punkt med x vandret og y lodret. En lineær forskrift giver en ret linje. For g(x) = x² følger punkterne en glat kurve; fem punkter skal ikke blot forbindes med rette stykker.'}
  ,'HF-MAT-C-10-01': {title:'Hvad er en lineær funktion?',example:'Taxa: f(x) = 12x + 40 → f(0) = 40 kr, f(1) = 52 kr, f(2) = 64 kr',practice:'Find startpris og ændring pr. kilometer',reason:'Forklar hvorfor grafen er en ret linje',goals:['Kend forskriften f(x) = ax + b','Fortolk a og b i kontekst','Beregn punkter ved stigende og faldende udvikling'],visual:{kind:'functionPlot',form:'taxi',a:12,b:40,targetX:5},explanation:'I f(x) = ax + b er b værdien ved x = 0, og a er ændringen for hver x-enhed. Når ændringen er den samme hele tiden, ligger punkterne på en ret linje. En negativ a giver en faldende ret linje, så længe modellen gælder.'}
  ,'HF-MAT-C-10-02': {title:'Hældningskoefficienten a',example:'Fra (0; 2) til (2; 8): Δy = 6 og Δx = 2 → a = 6/2 = 3',practice:'Find ændring pr. x-enhed',reason:'Forklar hvorfor Δy skal divideres med Δx',goals:['Beregn Δy og Δx','Find a = Δy/Δx','Fortolk positiv, negativ og nul hældning'],visual:{kind:'functionPlot',form:'property',a:3,b:2,targetX:null},explanation:'Hældningen a er ændringen i y pr. x-enhed. Fra (0; 2) til (2; 8) er Δy = 6 og Δx = 2. Derfor er a = 3. En lodret ændring på 6 alene er ikke hældningen, når x er steget med 2.'}
  ,'HF-MAT-C-10-03': {title:'Begyndelsesværdien b',example:'f(x) = 2x + 5 → f(0) = 5, så b = 5',practice:'Find grafens skæring med y-aksen',reason:'Forklar hvorfor b = f(0)',goals:['Aflæs y-aksens skæring','Beregn f(0)','Skeln mellem b og hældningen a'],visual:{kind:'functionPlot',form:'property',a:2,b:5,targetX:null},explanation:'På y-aksen er x = 0. I f(x) = ax + b forsvinder leddet a · 0, så f(0) = b. Hvis kun b ændres, flyttes grafen lodret uden at ændre hældning.'}
  ,'HF-MAT-C-10-04': {title:'Voksende, aftagende og konstante funktioner',example:'a = 2 → voksende · a = −2 → aftagende · a = 0 → konstant',practice:'Afgør grafens retning',reason:'Skeln mellem fortegnet for a og b',goals:['Genkend voksende funktion','Genkend aftagende funktion','Forstå konstant funktion ved a = 0'],visual:{kind:'functionPlot',form:'property',a:-2,b:4,targetX:null},explanation:'Det er fortegnet for hældningen a, der afgør retningen: a > 0 giver voksende, a < 0 giver aftagende, og a = 0 giver en vandret graf. b fortæller kun, hvor grafen starter på y-aksen.'}
  ,'HF-MAT-C-10-05': {title:'Aflæsning af a og b på grafen',example:'Fra (0; 2) til (4; 8): b = 2 og a = (8 − 2)/(4 − 0) = 1,5',practice:'Aflæs linjens to parametre',reason:'Brug aksernes tal, ikke blot tern',goals:['Find b på y-aksen','Beregn a fra hældningstrekanten','Håndtér brøkhældninger'],visual:{kind:'lineTwoPoint',run:4,rise:6,b:2,x1:0,onePoint:false},explanation:'Begyndelsesværdien b aflæses ved x = 0. Hældningen a er lodret ændring divideret med vandret ændring. Fra (0; 2) til (4; 8) får du a = 6/4 = 3/2 = 1,5.'}
  ,'HF-MAT-C-10-06': {title:'Beregning af hældningskoefficient ud fra to punkter',example:'P₁(2; 7), P₂(5; 19) → a = (19 − 7)/(5 − 2) = 4',practice:'Brug topunktsformlen med korrekt rækkefølge',reason:'Forklar hvorfor x₁ og x₂ skal være forskellige',goals:['Find Δy og Δx','Beregn a = (y₂ − y₁)/(x₂ − x₁)','Bevar samme punktrækkefølge'],visual:{kind:'lineTwoPoint',run:3,rise:12,b:-1,x1:2,onePoint:false},explanation:'Træk y-værdierne fra hinanden og x-værdierne fra hinanden i samme rækkefølge. Divider ændringerne: 12/3 = 4. Hvis x₂ = x₁, bliver nævneren nul, og topunktsformlen kan ikke bruges.'}
  ,'HF-MAT-C-10-07': {title:'Bevis for topunktsformlen',example:'y₂ − y₁ = (ax₂ + b) − (ax₁ + b) = a(x₂ − x₁) → a = (y₂ − y₁)/(x₂ − x₁)',practice:'Følg og anvend bevisets trin',reason:'Forklar hvorfor b forsvinder og nævneren ikke må være nul',goals:['Skriv begge punktligninger','Træk ligningerne fra hinanden','Isolér a under x₂ ≠ x₁'],visual:{kind:'lineTwoPoint',run:3,rise:12,b:-1,x1:2,onePoint:false},explanation:'Begge punkter ligger på samme graf og opfylder y = ax + b. Ved at trække den første punktligning fra den anden ophæves de to b-led. Divider derefter med x₂ − x₁, som skal være forskellig fra nul.'}
  ,'HF-MAT-C-10-08': {title:'Beregning af begyndelsesværdien',example:'a = 2 og punktet (3; 11) → b = 11 − 2 · 3 = 5',practice:'Find b fra ét punkt og hældningen',reason:'Kontrollér punktet i den fundne forskrift',goals:['Indsæt x og y i y = ax + b','Isolér b = y − ax','Kontrollér ved indsættelse'],visual:{kind:'lineTwoPoint',run:2,rise:4,b:5,x1:3,onePoint:true},explanation:'Når du kender a og punktet (x₁; y₁), er b = y₁ − ax₁. For a = 2 og punktet (3; 11) får du b = 11 − 6 = 5. Kontrol: 2 · 3 + 5 = 11.'}
  ,'HF-MAT-C-10-09': {title:'Bestemmelse af forskrift ud fra to punkter',example:'P₁(2; 8), P₂(5; 20) → a = (20 − 8)/(5 − 2) = 4, b = 8 − 4 · 2 = 0, altså f(x) = 4x',practice:'Find både a og b, og skriv forskriften',reason:'Kontrollér begge punkter i forskriften',goals:['Beregn a fra de to punkter','Find b fra ét punkt','Skriv og kontrollér f(x) = ax + b'],visual:{kind:'lineTwoPoint',run:3,rise:12,b:0,x1:2,onePoint:false},explanation:'Begynd med a = Δy/Δx = 12/3 = 4. Indsæt punktet (2; 8): b = 8 − 4 · 2 = 0. Den færdige forskrift er f(x) = 4x. Kontrol med det andet punkt: f(5) = 20.'}
  ,'HF-MAT-C-10-10': {title:'Bestemmelse af forskrift ud fra hældning og ét punkt',example:'a = −1/2 og punktet (4; 7) → b = 7 − (−1/2) · 4 = 9, altså f(x) = −x/2 + 9',practice:'Brug hældningen og punktet til at finde b',reason:'Skeln punktets y-værdi fra begyndelsesværdien',goals:['Indsæt kendt a, x og y','Isolér b = y − ax','Skriv og kontrollér hele forskriften'],visual:{kind:'lineTwoPoint',run:2,rise:-1,b:9,x1:4,onePoint:true},explanation:'Punktet opfylder y = ax + b. Her er 7 = −1/2 · 4 + b = −2 + b, så b = 9. Derfor f(x) = −x/2 + 9. Kontrol: f(4) = 7.'}
});
function sectionPage() {
  const l = activeLesson();
  if (!l) return chapterPage();
  if (!l.ready) return `<button class="mh-back" data-route="chapter">← Tilbage til kapitel</button><div class="mh-pagehead">${eyebrow(l.id)}<h1>${esc(l.title)}</h1><p>${esc(l.objectives)}</p></div><div class="mh-card mh-manuscript-preview"><h2>Manuskript</h2><p>Opgaver og video er endnu ikke udgivet for denne lektion.</p><div class="mh-manuscript-text">${ui.detail?.id===l.id?esc(ui.detail.manuscript):'Indlæser manuskript…'}</div></div>`;

  const second = l.id==='HF-MAT-C-02-02';
  const third = l.id==='HF-MAT-C-02-03';
  const extra = extraLessons[l.id];
  const p = ui.data.progress;
  const completed = p.completed.length;
  const steps = [
    { phase:'video', title:'Mød begrebet', detail:extra?.title|| (third?'Kort introduktion til at lægge brøker sammen':second?'Kort introduktion til ækvivalente brøker':'Kort introduktion til brøker'), icon:'▶', total:0 },
    { phase:'example', title:'Se et løst eksempel', detail:extra?.example|| (third?'1/2 + 1/3 med fællesnævneren 6':second?'2/4 og 1/2 fylder det samme areal':'3 ud af 8 lige store pizzastykker'), icon:third?'⅚':second?'½':'⅜', total:0 },
    { phase:'practice', title:'Udforsk og løs', detail:extra?.practice|| (third?'Find fællesnævneren og læg tællerne sammen':second?'Forkort, forlæng og find manglende tal':'Arbejd med figurer, tallinje og en historie'), icon:'✎', total:8 },
    { phase:'understanding', title:'Forstå hvorfor', detail:extra?.reason|| (third?'Forklar hvad fællesnævneren betyder':second?'Forklar hvorfor brøkens værdi bevares':'Forklar lige store dele og nævneren nul'), icon:'?', total:2 },
    { phase:'independent', title:'Vis hvad du kan', detail:'To friske opgaver uden hints', icon:'★', total:2 }
  ];
  const path = steps.map((step,i) => {
    const current = p.phase === step.phase;
    const passed = i > 0 && phasesIndex(p.phase) > i;
    const unavailable = step.phase === 'video';
    const count = step.phase === 'practice' ? p.completed.filter(n=>n<8).length : step.phase === 'understanding' ? p.completed.filter(n=>n>=8&&n<10).length : step.phase === 'independent' ? p.completed.filter(n=>n>=10).length : 0;
    const state = unavailable ? 'unavailable' : passed ? 'passed' : current ? 'current' : 'upcoming';
    const label = unavailable ? 'Video under produktion' : passed ? 'Gennemført' : current ? 'Her er du' : 'Senere i stien';
    const action = !current ? '' : unavailable ? `<button class="btn btn-primary" data-advance>Start med eksemplet →</button>` : `<button class="btn btn-primary" data-route="lesson">${step.phase==='example'?'Se eksemplet':`Fortsæt ${count+1} af ${step.total} opgaver`} →</button>`;
    const dots = step.total ? `<div class="mh-path-dots" aria-label="${count} af ${step.total} opgaver gennemført">${Array.from({length:step.total},(_,n)=>`<span class="${n<count?'filled':''} ${current&&n===count?'next':''}"></span>`).join('')}</div>` : '';
    return `<div class="mh-path-step ${state} ${current?'is-current':''}"><div class="mh-path-rail"><span class="mh-path-node">${passed?'✓':i+1}</span></div><div class="mh-path-card"><div class="mh-path-card-top"><span>TRIN ${i+1} AF 5</span><span class="mh-path-state">${label}</span></div><div class="mh-path-card-main"><div class="mh-path-card-copy"><h3>${step.title}</h3><p>${mathText(step.detail)}</p>${dots}${action}</div><span class="mh-path-glyph" aria-hidden="true">${step.icon}</span></div></div></div>`;
  }).join('');
  const goals=extra?.goals||(third?['Læg brøker med ens nævnere sammen','Find en fællesnævner','Omskriv brøker med forskellige nævnere','Vurdér om et svar giver mening']:second?['Forkort ved at dividere begge tal med samme faktor','Forlæng ved at gange begge tal med samme faktor','Find en brøk, der er forkortet helt','Forklar hvorfor værdien er uændret']:['Hvad tæller og nævner fortæller','Hvordan en brøk viser en del af en helhed','At en brøk kan være større end én','Hvorfor nævneren ikke må være nul']);
  const heroArt=extra?svg(extra.visual):third?svg({kind:'addBars',partsA:2,filledA:1,partsB:3,filledB:1,theme:'chocolate'}):second?svg({kind:'compareBars',partsA:4,filledA:2,partsB:2,filledB:1}):circle(8,3);
  return `<button class="mh-back" data-route="chapter">← ${esc(section()?.title||'Kapitel')}</button><div class="mh-path-hero ${second?'mh-lesson-two-hero':''}"><div class="mh-path-hero-copy">${eyebrow(`HF MATEMATIK C · KAPITEL ${String(section()?.number||2).padStart(2,'0')}`)}<h1>${esc(l.title)}</h1><p>Følg en kort sti fra det første eksempel til dine egne løsninger. Du kan holde pause og fortsætte præcis, hvor du slap.</p><div class="mh-path-progress-label"><strong>${completed} af 12 opgaver</strong><span>${p.phase==='done'?'Læringsstien er gennemført':p.phase==='video'?'Start med eksemplet':`Nu: ${phaseLabels[p.phase]}`}</span></div>${progressBar(completed,12)}</div><div class="mh-path-hero-art" aria-hidden="true">${heroArt}</div></div><div class="mh-path-layout"><div><div class="mh-path-heading"><div>${eyebrow('DIN RUTE')}<h2>Læringsstien</h2></div><span>5 trin · én opgave ad gangen</span></div><div class="mh-path-steps">${path}</div>${p.phase==='done'?`<div class="mh-path-finish"><strong>Godt arbejde — du er igennem stien.</strong><span>${p.independentSuccess} af 2 afsluttende opgaver løst i første forsøg.</span><button class="mh-textbutton" data-route="lesson">Se din afslutning →</button></div>`:''}</div><aside class="mh-path-aside"><span class="mh-path-aside-icon">∑</span><h3>Det lærer du</h3><ul>${goals.map(goal=>`<li>${esc(goal)}</li>`).join('')}</ul><div class="mh-path-aside-note">Videoen er endnu ikke klar. Du kan starte med eksemplet, og videoen registreres ikke som set.</div></aside></div>`;
}

function circle(parts,filled,interactive=false) {
  const cx=110, cy=110, r=78;
  const paths=Array.from({length:parts},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/parts,b=-Math.PI/2+(i+1)*2*Math.PI/parts; const x1=cx+r*Math.cos(a),y1=cy+r*Math.sin(a),x2=cx+r*Math.cos(b),y2=cy+r*Math.sin(b);const selected=interactive?ui.selection.includes(i):i<filled;return `<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${selected?'#ffd965':'#fff'}" stroke="#90bacb" stroke-width="2" ${interactive?`data-sector="${i}" tabindex="0" role="button" aria-label="Del ${i+1} af ${parts}" aria-pressed="${selected}"`:''}/>`;}).join('');
  return `<svg viewBox="0 0 220 220" role="${interactive?'group':'img'}" aria-label="${interactive?`Vælg dele af en cirkel med ${parts} dele`:`${filled} af ${parts} lige store dele er farvet`}">${paths}</svg>`;
}
function bar(parts,filled) {
  const count=Math.ceil(filled/parts); const rows=Math.max(1,count); const width=260/parts;
  return `<svg viewBox="0 0 300 ${rows*68+32}" role="img" aria-label="${filled} af ${parts} lige store dele er farvet">${Array.from({length:rows},(_,row)=>Array.from({length:parts},(_,i)=>`<rect x="${20+i*width}" y="${20+row*68}" width="${width}" height="48" rx="${i===0||i===parts-1?3:0}" fill="${row*parts+i<filled?'#ffd965':'#fff'}" stroke="#90bacb" stroke-width="2"/>`).join('')).join('')}</svg>`;
}
function numberLine(parts,point) {
  const x=22+point*(256/(parts*2));
  return `<svg viewBox="0 0 300 150" role="img" aria-label="Tallinje fra nul til to med en markering"><line x1="22" y1="82" x2="278" y2="82" stroke="#145c83" stroke-width="3"/>${Array.from({length:parts*2+1},(_,i)=>`<line x1="${22+i*256/(parts*2)}" y1="74" x2="${22+i*256/(parts*2)}" y2="90" stroke="#145c83" stroke-width="2"/>`).join('')}<circle cx="${x}" cy="82" r="11" fill="#ffce48" stroke="#145c83" stroke-width="3"/><text x="22" y="116" text-anchor="middle">0</text><text x="150" y="116" text-anchor="middle">1</text><text x="278" y="116" text-anchor="middle">2</text></svg>`;
}
function iconGrid(parts,filled,icon) {
  const context={music:['♫','FESTIVALPLAN'],study:['✎','ØVEPLAN'],fitness:['●','TRÆNINGSPLAN'],travel:['◆','REJSEPLAN']}[icon]||['●','PLAN'];
  const height=Math.max(230,42+Math.ceil(parts/4)*82);
  return `<svg class="mh-context-svg" viewBox="0 0 320 ${height}" role="img" aria-label="${filled} af ${parts} planlagte aktiviteter er gennemført"><rect x="4" y="4" width="312" height="${height-8}" rx="18" fill="#e8f6f7"/><text class="mh-context-title" x="18" y="28">${context[1]}</text>${Array.from({length:parts},(_,i)=>{const col=i%4,row=Math.floor(i/4),x=16+col*76,y=42+row*82,done=i<filled;return `<g><rect x="${x}" y="${y}" width="66" height="69" rx="11" fill="${done?'#d5f3e9':'#fff'}" stroke="${done?'#20a99a':'#b4d2dd'}" stroke-width="2"/><text class="mh-context-icon" x="${x+33}" y="${y+45}" text-anchor="middle" fill="${done?'#178b83':'#a3c4d0'}">${context[0]}</text><circle cx="${x+54}" cy="${y+11}" r="3" fill="${done?'#1bae9b':'#d7e8ee'}"/></g>`;}).join('')}</svg>`;
}
function svg(v) {
  if(v?.kind==='lineTwoPoint') {
    const {run,rise,b,x1,onePoint}=v;
    if(!Number.isInteger(run)||run<1||run>4||!Number.isInteger(rise)||rise< -12||rise>12||!Number.isInteger(b)||b< -5||b>10||!Number.isInteger(x1)||x1< -2||x1>4||typeof onePoint!=='boolean'||onePoint&&x1===0||rise%run!==0&&x1%run!==0) return '';
    const a=rise/run,y1=a*x1+b,y2=y1+rise,x2=x1+run;
    if(!Number.isInteger(y1)||!Number.isInteger(y2)||Math.abs(y1)>20||Math.abs(y2)>20||x2>6) return '';
    const wide=Math.max(Math.abs(y1),Math.abs(y2))>11,scale=wide?3.5:6,ticksY=wide?[-20,-10,0,10,20]:[-10,-8,-6,-4,-2,0,2,4,6,8,10];
    const px=x=>128+x*27,py=y=>119-y*scale;
    const gridX=[-2,-1,0,1,2,3,4,5,6].map(x=>`M${px(x)} 39 V192`).join(' '),gridY=(wide?ticksY:Array.from({length:23},(_,i)=>i-11)).map(y=>`M45 ${py(y).toFixed(1)} H297`).join(' ');
    const labelsX=[-2,-1,0,1,2,3,4,5,6].map(x=>`<text x="${px(x)}" y="211" text-anchor="middle" fill="#477084" font-size="11">${String(x).replace('-', '−')}</text>`).join('');
    const labelsY=ticksY.map(y=>`<text x="119" y="${(py(y)+4).toFixed(1)}" text-anchor="end" fill="#477084" font-size="11">${String(y).replace('-', '−')}</text>`).join('');
    const line=onePoint?'':`<path d="M${px(x1)} ${py(y1).toFixed(1)} L${px(x2)} ${py(y2).toFixed(1)}" stroke="#20a99a" stroke-width="2" fill="none"/>`;
    const second=onePoint?'':`<circle cx="${px(x2)}" cy="${py(y2).toFixed(1)}" r="5" fill="#145c83"/><text x="${px(x2)+8}" y="${(py(y2)-7).toFixed(1)}" fill="#145c83" font-size="12">P₂</text>`;
    return `<svg viewBox="0 0 310 225" role="img" aria-label="Koordinatsystem med ${onePoint?'punkt P₁':'punkterne P₁ og P₂'} på en ret linje"><rect x="5" y="5" width="300" height="215" rx="18" fill="#e6f4f6"/><path d="${gridX} ${gridY}" stroke="#d0e4e9" stroke-width="1" fill="none"/><path d="M128 32 V192 M45 119 H297" stroke="#477084" stroke-width="2" fill="none"/>${labelsX}${labelsY}${line}<circle cx="${px(x1)}" cy="${py(y1).toFixed(1)}" r="5" fill="#145c83"/><text x="${px(x1)+8}" y="${(py(y1)-7).toFixed(1)}" fill="#145c83" font-size="12">P₁</text>${second}<text x="298" y="123" fill="#145c83" font-size="13">x</text><text x="126" y="25" fill="#145c83" font-size="13">y</text></svg>`;
  }
  if(v?.kind==='functionPlot') {
    const {form,a,b,targetX}=v,context=form==='taxi'||form==='tank';
    const validProperty=form==='property'&&targetX===null&&Number.isInteger(a)&&a>=-4&&a<=4&&Number.isInteger(b)&&b>=-5&&b<=5;
    const validOther=['linear','square','taxi','tank'].includes(form)&&[a,b,targetX].every(Number.isInteger)&&!(form==='square'&&a!==1)&&!(form==='linear'&&(a<1||a>3||b< -2||b>2))&&!(form==='square'&&(b< -2||b>2))&&!(form==='taxi'&&(![8,12,16].includes(a)||![30,40,50].includes(b)))&&!(form==='tank'&&(![-2,-3,-4].includes(a)||![30,40,50].includes(b)))&&(context?targetX>=0&&targetX<=5:targetX>=-2&&targetX<=2);
    if(!validProperty&&!validOther) return '';
    const minX=context?0:-3,maxX=context?5:3,minY=context?0:form==='property'?-15:-5,maxY=form==='taxi'?150:form==='tank'?60:form==='property'?15:9;
    const px=x=>45+(x-minX)*220/(maxX-minX),py=y=>193-(y-minY)*154/(maxY-minY);
    const at=x=>form==='square'?x*x+b:a*x+b;
    const xs=context?[0,1,2,3,4,5]:[-2,-1,0,1,2],axisX=px(0),axisY=py(0);
    const dots=xs.filter(x=>x!==targetX).map(x=>`<circle cx="${px(x).toFixed(1)}" cy="${py(at(x)).toFixed(1)}" r="4.5" fill="#168f86"/>`).join('');
    const xLabels=xs.map(x=>`<text x="${px(x).toFixed(1)}" y="212" text-anchor="middle" fill="#477084" font-size="11">${String(x).replace('-', '−')}</text>`).join('');
    const yTicks=context?(form==='taxi'?[0,50,100,150]:[0,20,40,60]):form==='property'?[-10,0,10]:[-5,0,5];
    const yLabels=yTicks.map(y=>`<text x="${(axisX-8).toFixed(1)}" y="${(py(y)+4).toFixed(1)}" text-anchor="end" fill="#477084" font-size="11">${String(y).replace('-', '−')}</text>`).join('');
    const grid=xs.map(x=>`M${px(x).toFixed(1)} 39 V193`).join(' ')+yTicks.map(y=>` M45 ${py(y).toFixed(1)} H269`).join('');
    return `<svg viewBox="0 0 310 225" role="img" aria-label="Koordinatsystem med beregnede punkter for ${form==='square'?'g(x)':'f(x)'}${targetX===null?'':`; punktet ved x ${targetX} er skjult`}"><rect x="5" y="5" width="300" height="215" rx="18" fill="#e6f4f6"/><path d="${grid}" fill="none" stroke="#d0e4e9" stroke-width="1"/><path d="M${axisX.toFixed(1)} 32 V193 M45 ${axisY.toFixed(1)} H269" fill="none" stroke="#477084" stroke-width="2"/>${targetX===null?'':`<path d="M${px(targetX).toFixed(1)} 39 V193" stroke="#b4d2dd" stroke-dasharray="4 4"/>`}${xLabels}${yLabels}${dots}<text x="275" y="${(axisY+4).toFixed(1)}" fill="#145c83" font-size="13">x</text><text x="${(axisX-2).toFixed(1)}" y="24" fill="#145c83" font-size="13">y</text></svg>`;
  }
  if(v?.kind==='functionTable') {
    const {form,a,b,start,missing}=v;
    if(!['linear','square'].includes(form)||!Number.isInteger(a)||a<1||a>4||form==='square'&&a!==1||!Number.isInteger(b)||b< -4||b>4||!Number.isInteger(start)||start< -3||start>1||!Number.isInteger(missing)||missing<0||missing>4) return '';
    const name=form==='square'?'g':'f',rule=form==='square'?`x² ${b<0?'− '+Math.abs(b):'+ '+b}`:`${a}x ${b<0?'− '+Math.abs(b):'+ '+b}`;
    const cells=Array.from({length:5},(_,i)=>{const x=start+i,y=form==='square'?x*x+b:a*x+b,center=87+i*43;return `<text x="${center}" y="106" text-anchor="middle" fill="#145c83" font-size="16">${x}</text><text x="${center}" y="151" text-anchor="middle" fill="${i===missing?'#168f86':'#145c83'}" font-size="16" font-weight="${i===missing?'700':'400'}">${i===missing?'?':y}</text>`;}).join('');
    return `<svg viewBox="0 0 310 185" role="img" aria-label="Værditabel for ${name}(x) lig ${rule}, hvor én funktionsværdi mangler"><rect x="5" y="5" width="300" height="175" rx="18" fill="#e6f4f6"/><text x="20" y="35" fill="#145c83" font-size="16">${name}(x) = ${rule}</text><rect x="17" y="65" width="276" height="103" rx="11" fill="#fff"/><path d="M17 117 H293 M65 65 V168" stroke="#d0e4e9" stroke-width="2"/><text x="41" y="106" text-anchor="middle" fill="#477084" font-size="15">x</text><text x="41" y="151" text-anchor="middle" fill="#477084" font-size="15">${name}(x)</text>${cells}</svg>`;
  }
  if(v?.kind==='rentalFunction') {
    const {fee,rate,hours}=v;
    if(![20,30,40].includes(fee)||![10,20,30].includes(rate)||!Number.isInteger(hours)||hours<1||hours>5) return '';
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Cykeludlejning med ${fee} kroner i startgebyr og ${rate} kroner pr. time i ${hours} timer; samlet pris ukendt"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><circle cx="55" cy="110" r="23" fill="none" stroke="#145c83" stroke-width="3"/><circle cx="124" cy="110" r="23" fill="none" stroke="#145c83" stroke-width="3"/><path d="M55 110 L84 67 L124 110 L55 110 M84 67 H102" fill="none" stroke="#20a99a" stroke-width="3"/><text x="160" y="53" fill="#145c83" font-size="15">${fee} kr + ${rate} kr/time</text><text x="160" y="83" fill="#477084" font-size="15">${hours} timer</text><rect x="158" y="102" width="131" height="43" rx="10" fill="#d5f3e9"/><text x="224" y="129" text-anchor="middle" fill="#145c83" font-size="16">I alt: ? kr</text></svg>`;
  }
  if(v?.kind==='coordinateGrid') {
    const {x,y}=v;
    if(!Number.isInteger(x)||!Number.isInteger(y)||x< -5||x>5||y< -5||y>5) return '';
    const grid=Array.from({length:11},(_,i)=>{const p=55+i*20;return `<path d="M${p} 20 V220 M55 ${20+i*20} H255" stroke="#d0e4e9" stroke-width="1"/>`;}).join('');
    const xLabels=Array.from({length:11},(_,i)=>{const n=i-5;return `<text x="${55+i*20}" y="132" text-anchor="middle" fill="#477084" font-size="11">${n}</text>`;}).join('');
    const yLabels=Array.from({length:11},(_,i)=>{const n=5-i;return `<text x="46" y="${24+i*20}" text-anchor="end" fill="#477084" font-size="11">${n}</text>`;}).join('');
    const px=155+x*20,py=120-y*20;
    return `<svg viewBox="0 0 310 240" role="img" aria-label="Koordinatsystem med punkt A ved x ${x} og y ${y}"><rect x="5" y="5" width="300" height="230" rx="18" fill="#e6f4f6"/>${grid}<path d="M155 20 V220 M55 120 H255" stroke="#477084" stroke-width="2"/>${xLabels}${yLabels}<path d="M${px} ${py} V120 M${px} ${py} H155" stroke="#20a99a" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="${px}" cy="${py}" r="5" fill="#145c83"/><text x="${px+8}" y="${py-7}" fill="#145c83" font-size="13">A</text><text x="262" y="124" fill="#145c83" font-size="13">x</text><text x="154" y="16" fill="#145c83" font-size="13">y</text></svg>`;
  }
  if(v?.kind==='functionContext') {
    const {context,rate,x}=v;
    if(!['sandwich','water'].includes(context)||!Number.isInteger(rate)||!(context==='sandwich'?[25,30,35,40]:[5,10,15]).includes(rate)||!Number.isInteger(x)||x<1||x>8) return '';
    const icon=context==='sandwich'?'◒':'◉',unit=context==='sandwich'?'kr / stk.':'liter / min.';
    return `<svg viewBox="0 0 310 180" role="img" aria-label="${x} ${context==='sandwich'?'sandwiches':'minutter'} ved ${rate} ${unit}; samlet output ukendt"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="20" y="38" fill="#477084" font-size="14">${context==='sandwich'?'KØB':'VANDFYLDNING'}</text><circle cx="58" cy="93" r="29" fill="#d5f3e9"/><text x="58" y="102" text-anchor="middle" fill="#145c83" font-size="24">${icon}</text><text x="108" y="78" fill="#145c83" font-size="16">x = ${x}</text><text x="108" y="102" fill="#477084" font-size="14">${rate} ${unit}</text><path d="M214 94 H236" stroke="#20a99a" stroke-width="3"/><rect x="239" y="68" width="50" height="52" rx="10" fill="#fff" stroke="#b4d2dd"/><text x="264" y="101" text-anchor="middle" fill="#145c83" font-size="18">y = ?</text></svg>`;
  }
  if(v?.kind==='functionMachine') {
    const {form,a,b,x,conflict}=v,name=v.name||'f';
    if(!['f','g'].includes(name)||!['linear','square'].includes(form)||![a,b,x].every(Number.isInteger)||a<1||a>5||b< -5||b>7||x< -3||x>5||typeof conflict!=='boolean') return '';
    const rule=form==='square'?`x² ${b<0?'− '+Math.abs(b):'+ '+b}`:`${a}x ${b<0?'− '+Math.abs(b):'+ '+b}`;
    if(conflict) return `<svg viewBox="0 0 310 180" role="img" aria-label="Samme input ${x} peger på to forskellige output"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><rect x="25" y="65" width="65" height="50" rx="10" fill="#fff"/><text x="57" y="96" text-anchor="middle" fill="#145c83" font-size="17">${x}</text><path d="M94 89 L185 58 M94 91 L185 126" stroke="#20a99a" stroke-width="3"/><rect x="190" y="36" width="93" height="45" rx="10" fill="#d5f3e9"/><rect x="190" y="103" width="93" height="45" rx="10" fill="#d5f3e9"/><text x="236" y="64" text-anchor="middle" fill="#145c83" font-size="15">output 1</text><text x="236" y="131" text-anchor="middle" fill="#145c83" font-size="15">output 2</text></svg>`;
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Input ${x} går gennem funktionsreglen ${esc(rule)}; output er ukendt"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><rect x="18" y="63" width="58" height="55" rx="10" fill="#fff" stroke="#b4d2dd"/><text x="47" y="96" text-anchor="middle" fill="#145c83" font-size="16">${x}</text><path d="M80 91 H100 M204 91 H226" stroke="#20a99a" stroke-width="3"/><rect x="102" y="52" width="100" height="78" rx="15" fill="#d5f3e9"/><text x="152" y="79" text-anchor="middle" fill="#477084" font-size="12">${name}(x)</text><text x="152" y="105" text-anchor="middle" fill="#145c83" font-size="16">${esc(rule)}</text><rect x="230" y="63" width="60" height="55" rx="10" fill="#fff" stroke="#b4d2dd"/><text x="260" y="96" text-anchor="middle" fill="#145c83" font-size="16">?</text></svg>`;
  }
  if(v?.kind==='interestCompare') {
    const {principal,other,rate,otherRate}=v;
    if(!Number.isInteger(principal)||principal<1000||principal>3000||principal%100||!Number.isInteger(other)||other<400||other>=principal||other%100||![2,5].includes(rate)||![10,15,20].includes(otherRate)) return '';
    const aWidth=Math.round(185*principal/3000),bWidth=Math.round(185*other/3000);
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Konto A starter med ${principal} kroner og vokser ${rate} procent årligt; konto B starter med ${other} kroner og vokser ${otherRate} procent årligt; overhalingstidspunkt ukendt"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="22" y="37" fill="#477084" font-size="14">TO OPSPARINGER · t = 0</text><text x="22" y="70" fill="#145c83" font-size="14">A · ${principal} kr · ${rate} %</text><rect x="22" y="78" width="${aWidth}" height="18" rx="6" fill="#a8d1d8"/><text x="22" y="125" fill="#145c83" font-size="14">B · ${other} kr · ${otherRate} %</text><rect x="22" y="133" width="${bWidth}" height="18" rx="6" fill="#20a99a"/><text x="216" y="110" fill="#477084" font-size="13">B &gt; A: ?</text></svg>`;
  }
  if(v?.kind==='interestDecline') {
    const {principal,rate,years,target}=v;
    if(!Number.isInteger(principal)||principal<500||principal>5000||principal%100||![-5,-10,-20].includes(rate)||!(target===null&&Number.isInteger(years)&&years>=2&&years<=5||years===null&&typeof target==='string'&&/^[0-9]{1,5}(?:,[0-9]{2})?$/.test(target))) return '';
    const bars=Array.from({length:4},(_,i)=>{const height=Math.round(84*(1+rate/100)**i);return `<rect x="${25+i*70}" y="${137-height}" width="46" height="${height}" rx="7" fill="${i===0?'#a8d1d8':'#20a99a'}" opacity="${1-i*0.12}"/>`;}).join('');
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Startkapital ${principal} kroner falder med ${Math.abs(rate)} procent pr. år; ${target===null?'kapital efter '+years+' år ukendt':'første termin under '+esc(target)+' kroner ukendt'}"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="22" y="38" fill="#145c83" font-size="15">${principal} kr · ${rate} % pr. år</text>${bars}<text x="22" y="159" fill="#477084" font-size="14">${target===null?'Efter '+years+' år: ? kr':'Første gang under '+esc(target)+' kr: ?'}</text></svg>`;
  }
  if(v?.kind==='interestMonthly') {
    const {mode,rate}=v;
    if(!['toAnnual','toMonthly'].includes(mode)||!Number.isInteger(rate)||mode==='toAnnual'&&![1,2,3,4].includes(rate)||mode==='toMonthly'&&![6,12,18,24].includes(rate)) return '';
    return `<svg viewBox="0 0 310 180" role="img" aria-label="${rate} procent ${mode==='toAnnual'?'pr. måned, effektiv årlig rente ukendt':'pr. år, tilsvarende månedlig rente ukendt'}"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="22" y="41" fill="#477084" font-size="14">12 RENTETILSKRIVNINGER</text><rect x="19" y="65" width="93" height="60" rx="11" fill="#fff" stroke="#b4d2dd"/><text x="65" y="93" text-anchor="middle" fill="#145c83" font-size="15">${mode==='toAnnual'?rate+' % / md.':'r / md. = ?'}</text><path d="M118 95 H192" stroke="#20a99a" stroke-width="3"/><text x="155" y="83" text-anchor="middle" fill="#477084" font-size="13">12 terminer</text><rect x="197" y="65" width="94" height="60" rx="11" fill="#d5f3e9"/><text x="244" y="93" text-anchor="middle" fill="#145c83" font-size="15">${mode==='toAnnual'?'R / år = ?':rate+' % / år'}</text></svg>`;
  }
  if(v?.kind==='interestTarget') {
    const {principal,rate,target}=v;
    if(!Number.isInteger(principal)||principal<500||principal>5000||principal%100||![2,5,10,15].includes(rate)||typeof target!=='string'||!/^[0-9]{1,5}(?:,[0-9]{2})?$/.test(target)) return '';
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Startkapital ${principal} kroner med ${rate} procent rente pr. år; find første hele termin med mindst ${esc(target)} kroner"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><rect x="20" y="57" width="77" height="59" rx="10" fill="#fff" stroke="#b4d2dd"/><text x="58" y="90" text-anchor="middle" fill="#145c83" font-size="14">${principal} kr</text><path d="M103 88 H205" stroke="#20a99a" stroke-width="3"/><text x="154" y="73" text-anchor="middle" fill="#477084" font-size="14">${rate} % · n = ?</text><rect x="210" y="57" width="82" height="59" rx="10" fill="#d5f3e9"/><text x="251" y="90" text-anchor="middle" fill="#145c83" font-size="14">≥ ${esc(target)} kr</text></svg>`;
  }
  if(v?.kind==='interestRate') {
    const {principal,final,years}=v;
    if(!Number.isInteger(principal)||principal<500||principal>5000||principal%100||typeof final!=='string'||!/^[0-9]{1,5}(?:,[0-9]{2})?$/.test(final)||!Number.isInteger(years)||years<2||years>3) return '';
    return `<svg viewBox="0 0 310 180" role="img" aria-label="${principal} kroner bliver til ${esc(final)} kroner på ${years} år; rente pr. år ukendt"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><rect x="18" y="64" width="75" height="53" rx="10" fill="#fff" stroke="#b4d2dd"/><text x="55" y="95" text-anchor="middle" fill="#145c83" font-size="14">${principal} kr</text><path d="M98 91 H212" stroke="#20a99a" stroke-width="3"/><text x="155" y="73" text-anchor="middle" fill="#477084" font-size="14">${years} år · r = ?</text><rect x="216" y="64" width="78" height="53" rx="10" fill="#d5f3e9"/><text x="255" y="95" text-anchor="middle" fill="#145c83" font-size="14">${esc(final)} kr</text></svg>`;
  }
  if(v?.kind==='interestReverse') {
    const {final,rate,years}=v;
    if(typeof final!=='string'||!/^[0-9]{1,5}(?:,[0-9]{2})?$/.test(final)||!Number.isInteger(rate)||rate<1||rate>20||!Number.isInteger(years)||years<1||years>3) return '';
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Ukendt startkapital, ${rate} procent rente i ${years} år, slutkapital ${esc(final)} kroner"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><rect x="22" y="55" width="80" height="62" rx="11" fill="#fff" stroke="#b4d2dd"/><text x="62" y="84" text-anchor="middle" fill="#145c83" font-size="16">K₀ = ?</text><text x="155" y="82" text-anchor="middle" fill="#477084" font-size="15">${rate} % · ${years} år</text><rect x="213" y="55" width="75" height="62" rx="11" fill="#d5f3e9"/><text x="250" y="84" text-anchor="middle" fill="#145c83" font-size="15">${esc(final)} kr</text><path d="M104 88 L119 88 M188 88 L210 88" stroke="#20a99a" stroke-width="3"/></svg>`;
  }
  if(v?.kind==='interestTimeline') {
    const {principal,rate,years}=v;
    if(![principal,rate,years].every(Number.isInteger)||principal<500||principal>5000||principal%100||rate<1||rate>20||years<1||years>4) return '';
    const steps=Array.from({length:years},(_,i)=>`<g><circle cx="${66+i*58}" cy="103" r="16" fill="#d5f3e9" stroke="#20a99a"/><text x="${66+i*58}" y="108" text-anchor="middle" fill="#145c83" font-size="13">${i+1}</text></g>`).join('');
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Startkapital ${principal} kroner, rente ${rate} procent pr. år, ${years} rentetilskrivninger, slutkapital ukendt"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="26" y="42" fill="#145c83" font-size="16">${principal} kr · ${rate} % pr. år</text><line x1="42" y1="103" x2="270" y2="103" stroke="#a8d1d8" stroke-width="3"/>${steps}<text x="26" y="151" fill="#477084" font-size="15">Efter ${years} år: ? kr</text></svg>`;
  }
  if(v?.kind==='compareValues') {
    const {before,after,unit}=v;
    if(![before,after].every(Number.isInteger)||before<0||after<0||before>2000||after>2000||!['kr'].includes(unit)) return '';
    const scale=Math.max(before,after),first=Math.round(220*before/scale),second=Math.round(220*after/scale);
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Før ${before} kroner, efter ${after} kroner"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="28" y="42" fill="#477084" font-size="15">FØR · ${before} kr</text><rect x="28" y="52" width="${first}" height="25" rx="7" fill="#a8d1d8"/><text x="28" y="111" fill="#477084" font-size="15">EFTER · ${after} kr</text><rect x="28" y="121" width="${second}" height="25" rx="7" fill="#20a99a"/></svg>`;
  }
  if(v?.kind==='successiveChanges') {
    const {base,first,second}=v;
    if(![base,first,second].every(Number.isInteger)||base<100||base>1000||Math.abs(first)>40||Math.abs(second)>40) return '';
    const signed=n=>`${n<0?'−':'+'}${Math.abs(n)}`;
    return `<svg viewBox="0 0 310 165" role="img" aria-label="Begyndelsespris ${base} kroner, derefter ${signed(first)} procent og ${signed(second)} procent, slutpris ukendt"><rect x="5" y="5" width="300" height="155" rx="18" fill="#e6f4f6"/><rect x="23" y="56" width="75" height="55" rx="10" fill="#fff" stroke="#b4d2dd"/><rect x="117" y="56" width="75" height="55" rx="10" fill="#d5f3e9"/><rect x="211" y="56" width="75" height="55" rx="10" fill="#fff" stroke="#b4d2dd"/><text x="60" y="86" text-anchor="middle" fill="#145c83" font-size="15">${base} kr</text><text x="154" y="86" text-anchor="middle" fill="#145c83" font-size="15">${signed(first)} %</text><text x="248" y="86" text-anchor="middle" fill="#145c83" font-size="15">? kr</text><text x="155" y="140" text-anchor="middle" fill="#477084" font-size="15">Derefter ${signed(second)} % af den nye værdi</text></svg>`;
  }
  if(v?.kind==='percentPoints') {
    const {before,after}=v;
    if(![before,after].every(Number.isInteger)||before<0||after<0||before>100||after>100) return '';
    return `<svg viewBox="0 0 310 190" role="img" aria-label="Andel før ${before} procent, andel efter ${after} procent"><rect x="5" y="5" width="300" height="180" rx="18" fill="#e6f4f6"/><rect x="69" y="${140-before}" width="60" height="${before}" rx="6" fill="#a8d1d8"/><rect x="183" y="${140-after}" width="60" height="${after}" rx="6" fill="#20a99a"/><text x="99" y="158" text-anchor="middle" fill="#145c83" font-size="15">FØR ${before} %</text><text x="213" y="158" text-anchor="middle" fill="#145c83" font-size="15">EFTER ${after} %</text></svg>`;
  }
  if(v?.kind==='changeBars') {
    const {base,change}=v;
    if(!Number.isInteger(base)||base<100||base>1000||base%100||!Number.isInteger(change)||Math.abs(change)>50) return '';
    const after=Math.round(180*(1+change/100));
    const changeLabel=`${change<0?'−':'+'}${Math.abs(change)}`;
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Før ${base} kroner, ændring ${changeLabel} procent, ny pris ukendt"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="28" y="41" fill="#477084" font-size="14">FØR · ${base} kr</text><rect x="28" y="51" width="180" height="28" rx="7" fill="#a8d1d8"/><text x="28" y="112" fill="#477084" font-size="14">EFTER · ? kr</text><rect x="28" y="122" width="${after}" height="28" rx="7" fill="#20a99a"/><text x="225" y="72" fill="#145c83" font-size="16">${changeLabel} %</text></svg>`;
  }
  if(v?.kind==='percentGrid') {
    const p=v.percent;
    if(!Number.isInteger(p)||p<0||p>200) return '';
    const grids=Array.from({length:p>100?2:1},(_,g)=>Array.from({length:100},(_,i)=>`<rect x="${(p>100?25:100)+g*145+(i%10)*11}" y="${40+Math.floor(i/10)*11}" width="9" height="9" rx="1" fill="${i<p-g*100?'#20a99a':'#fff'}" stroke="#b4d2dd"/>`).join('')).join('');
    return `<svg viewBox="0 0 310 170" role="img" aria-label="${p} af 100 felter farvet; ved mere end 100 vises to gitre"><rect x="5" y="5" width="300" height="160" rx="18" fill="#e6f4f6"/>${grids}</svg>`;
  }
  if(v?.kind==='percentBar'||v?.kind==='partOfWhole') {
    const part=v.kind==='partOfWhole'?v.part:v.percent,whole=v.kind==='partOfWhole'?v.whole:100;
    if(!Number.isInteger(part)||!Number.isInteger(whole)||whole<=0||part<0||part>whole) return '';
    const fill=Math.round(250*part/whole),label=v.kind==='partOfWhole'?`${part} af ${whole}`:String(v.label||''),partLabel=v.kind==='partOfWhole'?'Hvilken procent?':String(v.partLabel||'');
    return `<svg viewBox="0 0 310 155" role="img" aria-label="${esc(label)}, markeret del ${esc(partLabel)}"><rect x="5" y="5" width="300" height="145" rx="18" fill="#e6f4f6"/><text x="30" y="40" fill="#145c83" font-size="16">${esc(label)}</text><rect x="30" y="57" width="250" height="37" rx="9" fill="#fff" stroke="#b4d2dd"/><rect x="30" y="57" width="${fill}" height="37" rx="9" fill="#b9eee0"/><text x="30" y="123" fill="#145c83" font-size="16">${esc(partLabel)}</text></svg>`;
  }
  if(v?.kind==='circleFormula') {
    if(typeof v.area!=='string'||!/^\d{1,3}(?:π)?$/.test(v.area)||!v.unknownRadius) return '';
    return `<svg viewBox="0 0 310 205" role="img" aria-label="Cirkel med areal ${esc(v.area)} kvadratcentimeter og ukendt radius"><rect x="5" y="5" width="300" height="195" rx="18" fill="#e6f4f6"/><circle cx="135" cy="104" r="68" fill="#d5f3e9" stroke="#126388" stroke-width="3"/><line x1="135" y1="104" x2="203" y2="104" stroke="#df8756" stroke-width="3"/><text x="165" y="94" fill="#145c83" font-size="16">r = ?</text><text x="223" y="98" fill="#145c83" font-size="17">A</text><text x="216" y="122" fill="#145c83" font-size="15">${esc(v.area)} cm²</text></svg>`;
  }
  if(v?.kind==='remainingWork') {
    const {start,rate,time}=v;
    if(![start,rate,time].every(Number.isInteger)||start<100||start>300||rate<5||rate>20||time<1||time>10) return '';
    return `<svg viewBox="0 0 310 205" role="img" aria-label="Startareal ${start} kvadratmeter, ${rate} kvadratmeter pr. time i ${time} timer; resterende areal ukendt"><rect x="5" y="5" width="300" height="195" rx="18" fill="#e6f4f6"/><text x="155" y="34" text-anchor="middle" fill="#477084" font-size="13">AREAL DER MANGLER</text><rect x="25" y="57" width="260" height="68" rx="12" fill="#fff" stroke="#a8d1d8"/><text x="82" y="99" text-anchor="middle" fill="#145c83" font-size="20">${start} m²</text><text x="154" y="98" text-anchor="middle" fill="#df8756" font-size="24">−</text><text x="228" y="99" text-anchor="middle" fill="#145c83" font-size="19">${rate} × ${time}</text><text x="155" y="165" text-anchor="middle" fill="#145c83" font-size="17">R = ? m²</text></svg>`;
  }
  if(v?.kind==='areaShape') {
    const {shape,width,height,unit}=v;
    if(!['rectangle','triangle'].includes(shape)||![width,height].every(Number.isInteger)||width<2||width>16||height<2||height>10||!['m','cm'].includes(unit)) return '';
    const scale=Math.min(190/width,110/height),w=Math.round(width*scale),h=Math.round(height*scale),x=Math.round((310-w)/2),top=155-h;
    const figure=shape==='rectangle'?`<rect x="${x}" y="${top}" width="${w}" height="${h}" rx="3" fill="#d5f3e9" stroke="#126388" stroke-width="3"/>`:`<polygon points="${x},155 ${x+w},155 155,${top}" fill="#d5f3e9" stroke="#126388" stroke-width="3"/><line x1="155" y1="${top}" x2="155" y2="155" stroke="#df8756" stroke-width="2" stroke-dasharray="6 4"/>`;
    return `<svg viewBox="0 0 310 205" role="img" aria-label="${shape==='rectangle'?'Rektangel':'Trekant'} med grundlinje eller bredde ${width} ${unit} og ${v.unknownHeight?'ukendt højde':`højde ${height} ${unit}`}"><rect x="5" y="5" width="300" height="195" rx="18" fill="#e6f4f6"/>${figure}<text x="155" y="179" text-anchor="middle" fill="#145c83" font-size="16">${width} ${unit}</text><text x="${x+w+8}" y="${Math.round(top+h/2)}" fill="#145c83" font-size="16">${v.unknownHeight?'h = ?':`${height} ${unit}`}</text></svg>`;
  }
  if(v?.kind==='wordEquation') {
    const {context,a,b,total}=v;
    if(!['rental','tickets'].includes(context)||![a,b,total].every(Number.isInteger)||a<2||a>40||b<5||b>80||total<1||total>1200) return '';
    const unit=context==='rental'?'kr. pr. time':'billetter';
    return `<svg viewBox="0 0 310 200" role="img" aria-label="${context==='rental'?'Cykelleje':'Billetkøb'}: ${a} ${unit}, fast gebyr ${b} kr., samlet pris ${total} kr."><rect x="5" y="5" width="300" height="190" rx="18" fill="#e6f4f6"/><text x="155" y="30" text-anchor="middle" fill="#477084" font-size="13">${context==='rental'?'CYKELLEJE':'BILLETKØB'}</text><rect x="18" y="52" width="125" height="92" rx="13" fill="#fff" stroke="#a8d1d8"/><rect x="167" y="52" width="125" height="92" rx="13" fill="#fff" stroke="#a8d1d8"/><text x="80" y="93" text-anchor="middle" fill="#145c83" font-size="21">${a}</text><text x="80" y="116" text-anchor="middle" fill="#477084" font-size="12">${unit}</text><text x="229" y="93" text-anchor="middle" fill="#145c83" font-size="21">${b} kr.</text><text x="229" y="116" text-anchor="middle" fill="#477084" font-size="12">FAST GEBYR</text><text x="155" y="174" text-anchor="middle" fill="#145c83" font-size="17">I alt ${total} kr.</text></svg>`;
  }
  if(v?.kind==='casEquation') {
    if(!['linear','square'].includes(v.form)||typeof v.equation!=='string'||!/^[0-9x²+=-]{5,32}$/.test(v.equation)) return '';
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Ligningen ${esc(v.equation)} til CAS"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="155" y="38" text-anchor="middle" fill="#477084" font-size="13">SKRIV HELE LIGNINGEN</text><rect x="20" y="56" width="270" height="67" rx="12" fill="#fff" stroke="#a8d1d8"/><text x="155" y="96" text-anchor="middle" fill="#145c83" font-size="22">${esc(v.equation).replace(/-/g,'−')}</text><text x="155" y="150" text-anchor="middle" fill="#477084" font-size="13">ANGIV x SOM UBEKENDT</text></svg>`;
  }
  if(v?.kind==='linearGraph') {
    const {a,b,d,e,mode}=v;
    if(![a,b,d,e].every(Number.isInteger)||a<1||a>3||Math.abs(b)>4||d<0||d>3||Math.abs(e)>20||mode&&!['coincident','parallel'].includes(mode)||mode&&(a!==d||e!==b+(mode==='parallel'?1:0))||!mode&&a<=d) return '';
    const y=n=>120-n*5;
    const gridX=Array.from({length:11},(_,i)=>i-5).map(x=>`<line x1="${160+x*26}" y1="20" x2="${160+x*26}" y2="220" stroke="#d8e8ec" stroke-width="1"/>`).join('');
    const gridY=Array.from({length:9},(_,i)=>(i-4)*5).map(n=>`<line x1="30" y1="${y(n)}" x2="290" y2="${y(n)}" stroke="#d8e8ec" stroke-width="1"/>`).join('');
    const ticksX=Array.from({length:11},(_,i)=>i-5).map(x=>`<text x="${160+x*26}" y="135" text-anchor="middle" fill="#527787" font-size="11">${x}</text>`).join('');
    const ticksY=[-15,-10,-5,5,10,15].map(n=>`<text x="151" y="${y(n)+3}" text-anchor="end" fill="#527787" font-size="11">${n}</text>`).join('');
    const path=(slope,offset)=>`M30 ${y(slope*-5+offset)} L290 ${y(slope*5+offset)}`;
    const label=(slope,offset)=>`${slope===1?'':slope}x${offset===0?'':` ${offset<0?'−':'+'} ${Math.abs(offset)}`}`;
    return `<svg viewBox="0 0 320 240" role="img" aria-label="Koordinatsystem med f(x) lig ${label(a,b)} og g(x) lig ${d?label(d,e):e}"><rect x="5" y="5" width="310" height="230" rx="18" fill="#e6f4f6"/><defs><clipPath id="mh-graph-clip"><rect x="30" y="20" width="260" height="200"/></clipPath></defs>${gridX}${gridY}<line x1="30" y1="120" x2="290" y2="120" stroke="#527787" stroke-width="2"/><line x1="160" y1="20" x2="160" y2="220" stroke="#527787" stroke-width="2"/>${ticksX}${ticksY}<g clip-path="url(#mh-graph-clip)"><path d="${path(a,b)}" fill="none" stroke="#126388" stroke-width="3"/><path d="${path(d,e)}" fill="none" stroke="#df8756" stroke-width="3" stroke-dasharray="${mode==='coincident'?'8 5':'none'}"/></g><text x="295" y="116" fill="#527787" font-size="12">x</text><text x="164" y="17" fill="#527787" font-size="12">y</text><text x="55" y="228" fill="#126388" font-size="12">f(x)</text><text x="235" y="228" fill="#a9582f" font-size="12">g(x)</text></svg>`;
  }
  if(v?.kind==='solutionCheck') {
    const {form,a,b,d,e,inside,claim}=v;
    if(!['standard','both','parentheses'].includes(form)||![a,e,claim].every(Number.isInteger)||a<2||a>6||Math.abs(e)>80||claim< -9||claim>12||form==='parentheses'&&(!Number.isInteger(inside)||inside===0||Math.abs(inside)>5)||form!=='parentheses'&&(!Number.isInteger(b)||Math.abs(b)>9||!Number.isInteger(d)||d<0||d>5)) return '';
    const left=form==='parentheses'?`${a}(x ${inside<0?'−':'+'} ${Math.abs(inside)})`:`${a}x${b===0?'':` ${b<0?'−':'+'} ${Math.abs(b)}`}`;
    const right=d?`${d===1?'':d}x${e===0?'':` ${e<0?'−':'+'} ${Math.abs(e)}`}`:String(e).replace(/-/g,'−');
    return `<svg viewBox="0 0 310 210" role="img" aria-label="Kontrollér x lig ${claim} i ${left} lig ${right}"><rect x="5" y="5" width="300" height="200" rx="18" fill="#e6f4f6"/><text x="155" y="31" text-anchor="middle" fill="#477084" font-size="13">KONTROLLÉR I ORIGINALEN</text><rect x="21" y="54" width="268" height="63" rx="13" fill="#fff" stroke="#a8d1d8"/><text x="155" y="92" text-anchor="middle" fill="#145c83" font-size="${left.length+right.length>22?16:19}">${left} = ${right}</text><text x="155" y="147" text-anchor="middle" fill="#145c83" font-size="18">Prøv x = ${String(claim).replace(/-/g,'−')}</text><text x="155" y="181" text-anchor="middle" fill="#477084" font-size="13">VENSTRE SIDE · HØJRE SIDE</text></svg>`;
  }
  if(v?.kind==='fractionEquation') {
    const {p,q,form,k,common,e}=v;
    if(![p,q,common].every(Number.isInteger)||p<2||p>6||q<2||q>6||p===q||!['sum','constants'].includes(form)||form==='constants'&&(!Number.isInteger(k)||k===0||Math.abs(k)>5||!/^−?\d+(?:\/\d+)?$/.test(e))||common!==p*q/(function gcd(a,b){return b?gcd(b,a%b):a})(p,q)) return '';
    const fractions=[60,250].map((x,index)=>`<text x="${x}" y="83" text-anchor="middle" fill="#145c83" font-size="24">x</text><line x1="${x-25}" y1="93" x2="${x+25}" y2="93" stroke="#145c83" stroke-width="2"/><text x="${x}" y="120" text-anchor="middle" fill="#145c83" font-size="22">${index?q:p}</text>`).join('');
    return `<svg viewBox="0 0 310 210" role="img" aria-label="Brøkled med nævnerne ${p} og ${q}; mindste fællesnævner ${common}"><rect x="5" y="5" width="300" height="200" rx="18" fill="#e6f4f6"/><text x="155" y="31" text-anchor="middle" fill="#477084" font-size="13">FIND FÆLLESNÆVNER</text><rect x="18" y="49" width="83" height="88" rx="12" fill="#fff" stroke="#a8d1d8"/><rect x="209" y="49" width="83" height="88" rx="12" fill="#fff" stroke="#a8d1d8"/>${fractions}<text x="155" y="96" text-anchor="middle" fill="#145c83" font-size="17">${form==='sum'?'+':'='}</text>${form==='constants'?`<text x="59" y="152" text-anchor="middle" fill="#145c83" font-size="13">${k<0?'−':'+'} ${Math.abs(k)}</text><text x="250" y="152" text-anchor="middle" fill="#145c83" font-size="13">${e.startsWith('−')?'−':'+'} ${e.replace(/^−/,'')}</text>`:''}<text x="155" y="175" text-anchor="middle" fill="#477084" font-size="15">Fællesnævner: ${common}</text><text x="155" y="195" text-anchor="middle" fill="#477084" font-size="12">GANG HELE LIGNINGEN</text></svg>`;
  }
  if(v?.kind==='linearParentheses') {
    const {a,inside,d,e}=v;
    if(![a,inside,d,e].every(Number.isInteger)||a<2||a>5||inside===0||Math.abs(inside)>5||d<0||d>4||a===d||Math.abs(e)>70||v.operation&&v.operation!=='expand') return '';
    const right=d===0?String(e):`${d===1?'':d}x${e===0?'':` ${e<0?'−':'+'} ${Math.abs(e)}`}`;
    const inner=`x ${inside<0?'−':'+'} ${Math.abs(inside)}`;
    return `<svg viewBox="0 0 310 210" role="img" aria-label="${a} gange parentesen ${inner} er lig ${right}"><rect x="5" y="5" width="300" height="200" rx="18" fill="#e6f4f6"/><text x="155" y="31" text-anchor="middle" fill="#477084" font-size="13">GANG IND I PARENTESEN</text><rect x="20" y="68" width="270" height="72" rx="15" fill="#fff" stroke="#a8d1d8"/><text x="155" y="108" text-anchor="middle" fill="#145c83" font-size="21">${a}(${inner}) = ${right}</text><path d="M80 150 Q120 174 145 150 M80 150 Q158 196 215 150" fill="none" stroke="#ef9855" stroke-width="2"/><text x="155" y="193" text-anchor="middle" fill="#477084" font-size="13">${v.operation?'GANG MED BEGGE LED':'UDVID FØRST PARENTESEN'}</text></svg>`;
  }
  if(v?.kind==='linearBothSides') {
    const {a,b,d,e}=v;
    if(![a,b,d,e].every(Number.isInteger)||a<1||a>6||d<1||d>a||b===0||Math.abs(b)>9||Math.abs(e)>65||a===d&&v.operation||v.operation&&v.operation!=='subtractX'||v.amount!==undefined&&v.amount!==d) return '';
    const label=(n,k)=>`${n===1?'':n}x${k===0?'':` ${k<0?'−':'+'} ${Math.abs(k)}`}`;
    const left=label(a,b),right=label(d,e);
    return `<svg viewBox="0 0 310 210" role="img" aria-label="Ligning med ${left} på venstre side og ${right} på højre side"><rect x="5" y="5" width="300" height="200" rx="18" fill="#e6f4f6"/><text x="155" y="29" text-anchor="middle" fill="#477084" font-size="13">x PÅ BEGGE SIDER</text><line x1="155" y1="70" x2="155" y2="165" stroke="#145c83" stroke-width="4"/><line x1="35" y1="119" x2="275" y2="119" stroke="#145c83" stroke-width="5"/><rect x="18" y="80" width="121" height="60" rx="12" fill="#fff" stroke="#a8d1d8"/><rect x="171" y="80" width="121" height="60" rx="12" fill="#fff" stroke="#a8d1d8"/><text x="78" y="117" text-anchor="middle" fill="#145c83" font-size="18">${left}</text><text x="231" y="117" text-anchor="middle" fill="#145c83" font-size="18">${right}</text><text x="155" y="185" text-anchor="middle" fill="#477084" font-size="13">${v.operation?`TRÆK ${d===1?'x':`${d}x`} FRA BEGGE SIDER`:'VENSTRE = HØJRE'}</text></svg>`;
  }
  if(v?.kind==='linearBalance'||v?.kind==='linearDegree') {
    const {a,b,c,degree=1}=v;
    if(!Number.isInteger(a)||a<1||a>6||!Number.isInteger(b)||Math.abs(b)>9||!Number.isInteger(c)||Math.abs(c)>65||![1,2].includes(degree)) return '';
    if(v.operation&&!['add','subtract','multiply','divide'].includes(v.operation)) return '';
    if(v.amount!==undefined&&(!Number.isInteger(v.amount)||v.amount<1||v.amount>9)) return '';
    if(v.form&&!['product','quotient'].includes(v.form)) return '';
    const left=v.form==='quotient'?`x ÷ ${a}`:`${a===1?'':a}${degree===2?'x²':'x'}${b===0?'':` ${b<0?'−':'+'} ${Math.abs(b)}`}`;
    const operation=v.operation?{add:'+ ',subtract:'− ',multiply:'× ',divide:'÷ '}[v.operation]+v.amount:'';
    return `<svg viewBox="0 0 310 210" role="img" aria-label="Ligning med venstresiden ${left} og højresiden ${String(c).replace('-','−')}"><rect x="5" y="5" width="300" height="200" rx="18" fill="#e6f4f6"/><text x="155" y="29" text-anchor="middle" fill="#477084" font-size="13">${v.kind==='linearDegree'?'SE PÅ x-LEDDET':'SAMME VÆRDI PÅ BEGGE SIDER'}</text><line x1="155" y1="70" x2="155" y2="165" stroke="#145c83" stroke-width="4"/><line x1="35" y1="119" x2="275" y2="119" stroke="#145c83" stroke-width="5"/><rect x="27" y="80" width="112" height="60" rx="12" fill="#fff" stroke="#a8d1d8"/><rect x="171" y="80" width="112" height="60" rx="12" fill="#fff" stroke="#a8d1d8"/><text x="83" y="117" text-anchor="middle" fill="#145c83" font-size="19">${left}</text><text x="227" y="117" text-anchor="middle" fill="#145c83" font-size="19">${String(c).replace('-','−')}</text><text x="155" y="185" text-anchor="middle" fill="#477084" font-size="14">${operation?`GØR ${operation} PÅ BEGGE SIDER`:'VENSTRE = HØJRE'}</text></svg>`;
  }
  if(v?.kind==='algebraSubstitution') {
    const {square,linear,constant,at}=v;
    if(![square,linear,constant,at].every(Number.isInteger)||Math.abs(square)>4||Math.abs(linear)>5||Math.abs(constant)>8||Math.abs(at)>5||square===0||linear===0) return '';
    const format=value=>String(value).replace('-','−');
    const squareLabel=square===1?'x²':square===-1?'−x²':`${format(square)}x²`;
    const linearLabel=Math.abs(linear)===1?'x':`${Math.abs(linear)}x`;
    return `<svg viewBox="0 0 310 180" role="img" aria-label="Indsæt ${format(at)} i et udtryk med x² og x"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="155" y="32" text-anchor="middle" fill="#477084" font-size="13">INDSÆT I BEGGE LED</text><rect x="22" y="52" width="266" height="52" rx="11" fill="#fff" stroke="#a8d1d8"/><text x="155" y="84" text-anchor="middle" fill="#145c83" font-size="18">${squareLabel} ${linear<0?'−':'+'} ${linearLabel} ${constant<0?'−':'+'} ${Math.abs(constant)}</text><text x="155" y="142" text-anchor="middle" fill="#145c83" font-size="20">x = ${format(at)}</text></svg>`;
  }
  if(v?.kind==='algebraArrows'||v?.kind==='algebraMinus') {
    const minus=v.kind==='algebraMinus',factor=minus?-1:v.factor,coefficient=minus?v.inside:v.coefficient,constant=v.constant;
    if(!Number.isInteger(factor)||factor< -4||factor>4||factor===0||!Number.isInteger(coefficient)||coefficient<1||coefficient>6||!Number.isInteger(constant)||Math.abs(constant)>5) return '';
    const left=minus?'−1':String(factor),middle=`${coefficient===1?'':coefficient}x`,right=String(constant).replace('-','−');
    return `<svg viewBox="0 0 310 180" role="img" aria-label="${minus?'Minus foran parentesen':'Faktor uden for parentesen'} fordeles til begge led"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="150" y="30" text-anchor="middle" fill="#477084" font-size="13">${minus?'SKIFT BEGGE FORTEGN':'GANG PÅ BEGGE LED'}</text><rect x="26" y="55" width="54" height="50" rx="12" fill="#fff3d4"/><text x="53" y="87" text-anchor="middle" fill="#145c83" font-size="20">${left}</text><path d="M80 80 Q130 35 164 72 M80 80 Q180 145 244 72" fill="none" stroke="#199da1" stroke-width="2"/><rect x="145" y="55" width="55" height="50" rx="12" fill="#fff"/><text x="172" y="87" text-anchor="middle" fill="#145c83" font-size="19">${middle}</text><rect x="227" y="55" width="55" height="50" rx="12" fill="#fff"/><text x="254" y="87" text-anchor="middle" fill="#145c83" font-size="19">${right}</text><text x="150" y="145" text-anchor="middle" fill="#477084" font-size="14">${minus?'−1 × hvert led':'faktor × hvert led'}</text></svg>`;
  }
  if(v?.kind==='algebraGrid') {
    const {left,right}=v;
    if(!Number.isInteger(left)||left< -4||left>5||left===0||!Number.isInteger(right)||right< -4||right>5||right===0) return '';
    const a=String(left).replace('-','−'),b=String(right).replace('-','−');
    return `<svg viewBox="0 0 310 190" role="img" aria-label="Firefeltsmodel for parenteserne x plus ${a} og x plus ${b}"><rect x="5" y="5" width="300" height="180" rx="18" fill="#e6f4f6"/><text x="155" y="27" text-anchor="middle" fill="#477084" font-size="13">FIRE PRODUKTER</text>${[[24,40,'x × x'],[157,40,`x × (${b})`],[24,107,`(${a}) × x`],[157,107,`(${a}) × (${b})`]].map(([x,y,label])=>`<g><rect x="${x}" y="${y}" width="127" height="57" rx="9" fill="#fff" stroke="#a8d1d8"/><text x="${x+63}" y="${y+35}" text-anchor="middle" fill="#145c83" font-size="15">${label}</text></g>`).join('')}</svg>`;
  }
  if(v?.kind==='algebraBags'||v?.kind==='algebraCombine') {
    const combine=v.kind==='algebraCombine';
    const first=combine?v.first:v.bags,second=combine?v.second:0,loose=v.loose,change=combine?v.change:0;
    if(!Number.isInteger(first)||first<1||first>8||!Number.isInteger(second)||second<0||second>8||!Number.isInteger(loose)||loose<1||loose>9||!Number.isInteger(change)||Math.abs(change)>8) return '';
    const bag=(count,y,fill)=>Array.from({length:count},(_,i)=>`<g><rect x="${18+i*33}" y="${y}" width="27" height="34" rx="8" fill="${fill}" stroke="#82b8c5"/><text x="${31.5+i*33}" y="${y+23}" text-anchor="middle" fill="#145c83" font-size="16">x</text></g>`).join('');
    const looseText=loose===1?'én løs kugle':`${loose} løse kugler`;
    const bagText=count=>count===1?'én pose':`${count} poser`;
    return `<svg viewBox="0 0 310 180" role="img" aria-label="${combine?`${bagText(first)} med x, ${looseText}, ${bagText(second)} mere med x og ${change} løse kugler`:`${bagText(first)} med x kugler og ${looseText}`}"><rect x="5" y="5" width="300" height="170" rx="18" fill="#e6f4f6"/><text x="18" y="26" fill="#477084" font-size="13">${combine?'SAML ENS LED':'POSER MED x KUGLER'}</text>${bag(first,36,'#d7f0eb')}${combine?bag(second,78,'#d7f0eb'):''}<text x="18" y="${combine?145:112}" fill="#145c83" font-size="16">${looseText}${combine?` ${change<0?'−':'+'} ${Math.abs(change)} løse`:''}</text></svg>`;
  }
  if(v?.kind==='variableJourney') {
    const {price,fee,mode}=v;
    if(!Number.isInteger(price)||price<5||price>30||!Number.isInteger(fee)||fee<0||fee>50||!['variable','unknown'].includes(mode)) return '';
    return `<svg viewBox="0 0 300 180" role="img" aria-label="Pris for busture: ${price} kroner pr. tur${fee?` og ${fee} kroner i fast gebyr`:''}"><rect x="12" y="22" width="276" height="136" rx="18" fill="#e6f4f6" stroke="#9fd4dc"/><text x="150" y="56" text-anchor="middle" fill="#477084" font-size="13">BUSTURE</text><text x="150" y="96" text-anchor="middle" fill="#145c83" font-size="23">${price} × t${fee?` + ${fee}`:''}</text><text x="150" y="129" text-anchor="middle" fill="#477084" font-size="14">t = antal ture · pris i kr.</text></svg>`;
  }
  if(v?.kind==='equationBalance') {
    const {degree,coefficient,offset,total}=v;
    if(![2,3].includes(degree)||!Number.isInteger(coefficient)||coefficient<1||coefficient>4||!Number.isInteger(offset)||Math.abs(offset)>10||!Number.isInteger(total)||Math.abs(total)>510) return '';
    const left=`${coefficient===1?'':coefficient+' × '}x`,sign=offset<0?'−':'+';
    return `<svg viewBox="0 0 300 160" role="img" aria-label="Potensligning med ukendt x"><rect x="12" y="34" width="124" height="90" rx="16" fill="#e6f4f6" stroke="#9fd4dc"/><text x="74" y="84" text-anchor="middle" fill="#145c83" font-size="19">${left}<tspan baseline-shift="super" font-size="12">${degree}</tspan></text>${offset?`<text x="74" y="110" text-anchor="middle" fill="#477084" font-size="15">${sign} ${Math.abs(offset)}</text>`:''}<text x="150" y="86" text-anchor="middle" fill="#477084" font-size="22">=</text><rect x="164" y="34" width="124" height="90" rx="16" fill="#fff3d4" stroke="#e1c47b"/><text x="226" y="89" text-anchor="middle" fill="#145c83" font-size="25">${String(total).replace('-','−')}</text></svg>`;
  }
  if(v?.kind==='scientificShift') {
    const {decimal,mantissa,exponent,mode}=v;
    if(!/^\d{1,8}(?:,\d{1,8})?$/.test(String(decimal))||!/^\d(?:,\d{1,2})?$/.test(String(mantissa))||!Number.isInteger(exponent)||Math.abs(exponent)>6||!['fromDecimal','toDecimal'].includes(mode)) return '';
    const formatted=String(decimal).replace(/^(\d+)(,.*)?$/,(_,whole,fraction='')=>whole.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+fraction);
    const label=mode==='toDecimal'?`${mantissa} gange ti i ${exponent}. potens`:formatted;
    const shown=mode==='toDecimal'?`${mantissa} × 10`:formatted;
    return `<svg viewBox="0 0 300 160" role="img" aria-label="${esc(label)}"><rect x="12" y="20" width="276" height="120" rx="18" fill="#e6f4f6" stroke="#9fd4dc"/><text x="150" y="51" text-anchor="middle" fill="#477084" font-size="14">${mode==='toDecimal'?'VIDENSKABELIG NOTATION':'ALMINDELIGT TAL'}</text><text x="150" y="102" text-anchor="middle" fill="#145c83" font-size="25">${esc(shown)}${mode==='toDecimal'?`<tspan baseline-shift="super" font-size="14">${String(exponent).replace('-','−')}</tspan>`:''}</text></svg>`;
  }
  if(v?.kind==='rootFigure') {
    const {degree,radicand}=v;
    if(![2,3,4].includes(degree)||!Number.isInteger(radicand)||radicand< -125||radicand>144) return '';
    if(degree===2) return `<svg viewBox="0 0 300 180" role="img" aria-label="Kvadrat med areal ${radicand} og ukendt sidelængde"><rect x="80" y="20" width="120" height="120" rx="8" fill="#e6f4f6" stroke="#145c83" stroke-width="3"/><text x="140" y="86" text-anchor="middle" fill="#145c83" font-size="19">A = ${radicand}</text><text x="140" y="166" text-anchor="middle" fill="#477084" font-size="16">side = ?</text></svg>`;
    if(degree===3&&radicand<0) return `<svg viewBox="0 0 300 180" role="img" aria-label="Tre ens faktorer giver ${radicand}"><rect x="16" y="22" width="268" height="136" rx="18" fill="#e6f4f6" stroke="#9fd4dc"/><text x="150" y="58" text-anchor="middle" fill="#477084" font-size="14">TRE ENS FAKTORER</text><text x="150" y="103" text-anchor="middle" fill="#145c83" font-size="26">? × ? × ?</text><text x="150" y="137" text-anchor="middle" fill="#477084" font-size="18">= −${Math.abs(radicand)}</text></svg>`;
    if(degree===3) return `<svg viewBox="45 8 210 162" role="img" aria-label="Terning med rumfang ${radicand} og ukendt kant"><path d="M90 62 L148 28 L211 62 L152 98 Z" fill="#d5f3e9" stroke="#145c83" stroke-width="2"/><path d="M90 62 L152 98 L152 157 L90 121 Z" fill="#e6f4f6" stroke="#145c83" stroke-width="2"/><path d="M152 98 L211 62 L211 121 L152 157 Z" fill="#c7e4eb" stroke="#145c83" stroke-width="2"/><text x="150" y="122" text-anchor="middle" fill="#145c83" font-size="16">V = ${radicand}</text><text x="76" y="146" fill="#477084" font-size="16">?</text></svg>`;
    return `<svg viewBox="0 0 300 180" role="img" aria-label="Fjerderod af ${radicand} med ukendt værdi"><rect x="22" y="22" width="256" height="136" rx="18" fill="#e6f4f6" stroke="#9fd4dc"/><text x="150" y="66" text-anchor="middle" fill="#477084" font-size="15">FIRE ENS FAKTORER</text><text x="150" y="112" text-anchor="middle" fill="#145c83" font-size="27">? × ? × ? × ?</text><text x="150" y="140" text-anchor="middle" fill="#477084" font-size="15">${radicand}</text></svg>`;
  }
  if(v?.kind==='powerRule') {
    const {base,exponentA,exponentB,operation}=v;
    if(!Number.isInteger(base)||base<2||base>4||!Number.isInteger(exponentA)||exponentA<1||exponentA>4||!Number.isInteger(exponentB)||exponentB<1||exponentB>3||!['multiply','divide','nested'].includes(operation)) return '';
    const sign=operation==='multiply'?'×':operation==='divide'?'÷':'^';
    const mark=n=>`${base}<tspan baseline-shift="super" font-size="13">${n}</tspan>`;
    const first=operation==='nested'?`(${mark(exponentA)})`:mark(exponentA),second=operation==='nested'?String(exponentB):mark(exponentB);
    const label=operation==='nested'?`(${base} i ${exponentA}. potens) i ${exponentB}. potens`:`${base} i ${exponentA}. potens ${sign} ${base} i ${exponentB}. potens`;
    return `<svg viewBox="0 0 300 142" role="img" aria-label="${label}"><rect x="14" y="34" width="104" height="72" rx="14" fill="#e6f4f6" stroke="#9fd4dc"/><text x="66" y="80" text-anchor="middle" fill="#145c83" font-size="24">${first}</text><text x="150" y="79" text-anchor="middle" fill="#477084" font-size="25">${sign}</text><rect x="182" y="34" width="104" height="72" rx="14" fill="#fff3d4" stroke="#e1c47b"/><text x="234" y="80" text-anchor="middle" fill="#145c83" font-size="24">${second}</text></svg>`;
  }
  if(v?.kind==='reciprocal') {
    const {base,exponent}=v;
    if(!Number.isInteger(base)||base<2||base>6||!Number.isInteger(exponent)||exponent>0||exponent< -3) return '';
    const powers=[0,-1,-2,-3].filter(n=>n>=exponent);
    return `<svg viewBox="0 0 300 140" role="img" aria-label="Når eksponenten falder, divideres med ${base}"><text x="150" y="24" text-anchor="middle" fill="#477084" font-size="13">HVER GANG: ÷ ${base}</text>${powers.map((n,i)=>`<rect x="${13+i*72}" y="48" width="57" height="57" rx="12" fill="${n===exponent?'#fff3d4':'#e6f4f6'}" stroke="#9fd4dc"/><text x="${41+i*72}" y="83" text-anchor="middle" fill="#145c83" font-size="20">${base}<tspan baseline-shift="super" font-size="12">${n<0?'−'+Math.abs(n):n}</tspan></text>${i<powers.length-1?`<text x="${78+i*72}" y="83" fill="#477084">→</text>`:''}`).join('')}</svg>`;
  }
  if(v.kind==='powerModel') {const base=Number(v.base),exponent=Number(v.exponent);if(!Number.isInteger(base)||base<2||base>6||!Number.isInteger(exponent)||exponent<2||exponent>4)return '';const gap=220/exponent;return `<svg viewBox="0 0 300 150" role="img" aria-label="${exponent} faktorer med værdien ${base}"><text x="150" y="30" text-anchor="middle" fill="#477084" font-size="13">GENTAGEN MULTIPLIKATION</text>${Array.from({length:exponent},(_,i)=>`<rect x="${40+i*gap}" y="54" width="35" height="50" rx="10" fill="#e6f4f6" stroke="#9fd4dc"/><text x="${57.5+i*gap}" y="87" text-anchor="middle" fill="#145c83" font-size="23" font-weight="700">${base}</text>${i<exponent-1?`<text x="${40+i*gap+gap-9}" y="86" text-anchor="middle" fill="#497284" font-size="15">×</text>`:''}`).join('')}</svg>`;}
  if(!v) return '';
  if(v.kind==='numberSets') return `<svg viewBox="0 0 300 230" role="img" aria-label="Talmængderne ligger inden i hinanden"><rect x="8" y="8" width="284" height="212" rx="25" fill="#dceff5" stroke="#8bbdcf"/><text x="25" y="34">Reelle tal ℝ</text><text x="188" y="34">Irrationale</text><rect x="27" y="46" width="246" height="155" rx="23" fill="#e6f8f2" stroke="#64bba9"/><text x="43" y="71">Rationale tal ℚ</text><rect x="48" y="80" width="203" height="104" rx="21" fill="#fff4d8" stroke="#d8b15c"/><text x="64" y="105">Hele tal ℤ</text><rect x="68" y="115" width="162" height="51" rx="19" fill="#fff" stroke="#d8b15c"/><text x="85" y="145">Naturlige tal ℕ</text></svg>`;
  if(v.kind==='signedLine') {const numeric=x=>String(x)==='π'?Math.PI:String(x).startsWith('√')?Math.sqrt(Number(String(x).slice(1))):Number(MathhubMath.evaluate(x).numerator)/Number(MathhubMath.evaluate(x).denominator);const values=v.left===undefined?[-10,10]:[numeric(v.left),numeric(v.right)];const low=Math.floor(Math.min(...values))-1,high=Math.ceil(Math.max(...values))+1,step=Math.max(1,Math.ceil((high-low)/10)),ticks=Math.ceil((high-low)/step);return `<svg viewBox="0 0 300 135" role="img" aria-label="Tallinje fra ${low} til ${high}"><line x1="20" y1="70" x2="280" y2="70" stroke="#145c83" stroke-width="3"/>${Array.from({length:ticks+1},(_,i)=>{const x=20+i*260/ticks,n=low+i*step;return `<line x1="${x}" y1="60" x2="${x}" y2="80" stroke="#145c83" stroke-width="2"/><text x="${x}" y="105" text-anchor="middle">${n<0?'−':''}${Math.abs(n)}</text>`;}).join('')}</svg>`;}
  if(v.kind==='expressionCard'&&String(v.expression).includes('^')) return `<div class="mh-symbol" role="img" aria-label="Regneudtrykket ${esc(v.expression)}">${mathText(v.expression)}</div>`;
  if(v.kind==='expressionCard') return `<svg viewBox="0 0 300 135" role="img" aria-label="Regneudtrykket ${esc(v.expression)}"><rect x="12" y="12" width="276" height="111" rx="19" fill="#e8f6f7" stroke="#b4d2dd"/><text x="150" y="78" text-anchor="middle" style="font-size:25px">${esc(String(v.expression).replace(/-/g,'−'))}</text></svg>`;
  if(v.kind==='roundingLine') {const value=Number(String(v.value).replace(',','.')),low=Math.floor(value),x=30+(value-low)*240;return `<svg viewBox="0 0 300 145" role="img" aria-label="Tallet ${esc(v.value)} på en tallinje"><line x1="30" y1="76" x2="270" y2="76" stroke="#145c83" stroke-width="3"/><line x1="30" y1="62" x2="30" y2="90" stroke="#145c83"/><line x1="270" y1="62" x2="270" y2="90" stroke="#145c83"/><circle cx="${x}" cy="76" r="9" fill="#ffce48" stroke="#145c83" stroke-width="2"/><text x="30" y="113" text-anchor="middle">${low}</text><text x="270" y="113" text-anchor="middle">${low+1}</text></svg>`;}
  if(v.kind==='fractionCircle') return circle(v.parts,v.filled);
  if(v.kind==='fractionCircleInteractive') return circle(v.parts,0,true);
  if(v.kind==='fractionBar'||v.kind==='fractionBars') return bar(v.parts,v.filled);
  if(v.kind==='compareBars') return `<div class="mh-compare-bars" role="group" aria-label="Sammenlign to lige store helheder"><div><strong>A</strong>${bar(v.partsA,v.filledA)}</div><div><strong>B</strong>${bar(v.partsB,v.filledB)}</div></div>`;
  if(v.kind==='addBars') return `<div class="mh-add-bars theme-${esc(v.theme||'plain')}" role="group" aria-label="${v.filledA} af ${v.partsA} dele plus ${v.filledB} af ${v.partsB} dele"><div class="mh-add-bars-slab"><strong>${v.theme==='journey'?'FØRSTE ETAPE':v.theme==='chocolate'?'FØRSTE PLADE':'FØRSTE DEL'}</strong>${bar(v.partsA,v.filledA)}</div><span class="mh-add-bars-plus" aria-hidden="true">+</span><div class="mh-add-bars-slab"><strong>${v.theme==='journey'?'ANDEN ETAPE':v.theme==='chocolate'?'ANDEN PLADE':'ANDEN DEL'}</strong>${bar(v.partsB,v.filledB)}</div></div>`;
  if(v.kind==='operationBars') return `<div class="mh-add-bars" role="group" aria-label="${v.filledA} af ${v.partsA} dele ${esc(v.op)} ${v.filledB} af ${v.partsB} dele"><div class="mh-add-bars-slab"><strong>FØRSTE BRØK</strong>${bar(v.partsA,v.filledA)}</div><span class="mh-add-bars-plus" aria-hidden="true">${esc(v.op)}</span><div class="mh-add-bars-slab"><strong>ANDEN BRØK</strong>${bar(v.partsB,v.filledB)}</div></div>`;
  if(v.kind==='algebraFraction') return `<svg viewBox="0 0 280 150" role="img" aria-label="${esc(v.numerator)} over ${esc(v.denominator)}"><text x="140" y="61" text-anchor="middle">${esc(v.numerator)}</text><line x1="72" y1="74" x2="208" y2="74" stroke="#145c83" stroke-width="3"/><text x="140" y="111" text-anchor="middle">${esc(v.denominator)}</text></svg>`;
  if(v.kind==='algebraSum') return `<div class="mh-symbol" role="img" aria-label="${esc(v.n)}x over ${esc(v.d)} plus ${esc(v.n)}x over ${esc(v.d+1)}">${mathFrac(v.n+'x',v.d)} + ${mathFrac(v.n+'x',v.d+1)}</div>`;
  if(v.kind==='iconGrid') return iconGrid(v.parts,v.filled,v.icon);
  if(v.kind==='numberLine') return numberLine(v.parts,v.point);
  if(v.kind==='fractionSymbol') return `<div class="mh-symbol" role="img" aria-label="Brøken ${v.numerator} over ${v.denominator}">${mathFrac(v.numerator,v.denominator)}</div>`;
  return '';
}
function mathFrac(n,d) { return `<math xmlns="http://www.w3.org/1998/Math/MathML" class="mh-inline-fraction" aria-label="${esc(n)} over ${esc(d)}"><mfrac><mtext>${esc(n)}</mtext><mtext>${esc(d)}</mtext></mfrac></math>`; }
function mathText(value) {
  return esc(value).replace(/−/g,'-')
    .replace(/\((-?\d+)\s*([*×/+÷])\s*(-?\d+)\)\^(-?\d+)/g,(_,a,op,b,power)=>{
      const symbol=op==='*'?'×':op==='/'?'÷':op;
      const base=op==='/'?`<mfrac><mn>${a}</mn><mn>${b}</mn></mfrac>`:`<mn>${a}</mn><mo>${symbol}</mo><mn>${b}</mn>`;
      return `<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="(${a} ${symbol} ${b}) i ${power}. potens"><msup><mrow><mo>(</mo>${base}<mo>)</mo></mrow><mn>${power}</mn></msup></math>`;
    })
    .replace(/\((-?\d+)\)\^(-?\d+)/g,(_,base,power)=>`<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="(${base}) i ${power}. potens"><msup><mrow><mo>(</mo><mn>${base}</mn><mo>)</mo></mrow><mn>${power}</mn></msup></math>`)
    .replace(/(?<![\w])((?:\d*)x|x\s*\+\s*\d+|[-]?\d+(?:[.,]\d+)?)\s*\/\s*((?:\d*)x|\d+(?:[.,]\d+)?)(?![\w.,])/gi,(_,n,d)=>mathFrac(n,d))
    .replace(/(?<![\w])(\d+)\^([-]?\d+)(?![\w])/g,(_,base,power)=>`<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${base} i ${power}. potens"><msup><mn>${base}</mn><mn>${power}</mn></msup></math>`)
    .replace(/(?<![\w])x\^([-]?\d+)(?![\w])/gi,(_,power)=>`<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="x i ${power}. potens"><msup><mi>x</mi><mn>${power}</mn></msup></math>`)
    .replace(/\*/g,'×').replace(/-(?=\s*\d)/g,'−')
    .replace(/\(g × h\)\/2/g,()=>mathFrac('g × h','2'))
    .replace(/\((\d+) × (\d+)\)\/2/g,(_,a,b)=>mathFrac(`${a} × ${b}`,'2'))
    .replace(/2A\/g/g,()=>mathFrac('2A','g'))
    .replace(/A\/b/g,()=>mathFrac('A','b'))
    .replace(/√\((A|\d+)\/π\)/g,(_,a)=>`<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="kvadratroden af ${a} over pi"><msqrt><mfrac><mtext>${a}</mtext><mi>π</mi></mfrac></msqrt></math>`);
}
function answerPreview(value) {
  const expression=String(value||'').trim();
  if(['polynomial','linearFunction'].includes(ui.data?.exercise?.answerRule) && /^[\d\s+x×*()^−,./-]{1,100}$/i.test(expression) && /x/i.test(expression)) return `<div class="mh-answer-preview"><span>DIT UDTRYK</span><strong>${mathText(expression)}</strong></div>`;
  if (/^\d*\s*\*?\s*x\s*(?:\/\s*\d+)?$/i.test(expression)) return `<div class="mh-answer-preview"><span>DIT UDTRYK</span><strong>${mathText(expression)}</strong></div>`;
  if (!expression || !/[\/÷×+−*^]/.test(expression)) return '';
  try { MathhubMath.evaluate(expression); }
  catch { return ''; }
  return `<div class="mh-answer-preview"><span>DIT UDTRYK</span><strong>${mathText(expression)}</strong></div>`;
}
function updateAnswerPreview() {
  const slot=root.querySelector('.mh-answer-preview-slot');
  if (slot) slot.innerHTML=answerPreview(ui.answer);
}
function phaseIntro(p) {
  const extra=extraLessons[ui.lesson];
  if(extra) {
    if(p.phase==='video') return `<div class="mh-study-card"><div class="mh-video-unavailable"><span>▶</span><strong>Video under produktion</strong><p>Undervisningsvideoen er endnu ikke klar.</p></div><div class="mh-study-copy">${eyebrow('FASE 1 AF 5')}<h2>${esc(extra.title)}</h2><p>${esc(extra.explanation)}</p><button class="btn btn-primary" data-advance>Gå til løst eksempel →</button></div></div>`;
    if(p.phase==='example') return `<div class="mh-study-card"><div class="mh-example-art ${extra.visual?.kind==='linearGraph'?'mh-graph-art':''}">${svg(extra.visual)}</div><div class="mh-study-copy">${eyebrow('FASE 2 AF 5')}<h2>${mathText(extra.example)}</h2><p>${mathText(extra.explanation)}</p><button class="btn btn-primary" data-advance>Prøv opgaverne →</button></div></div>`;
  }
  if (ui.lesson==='HF-MAT-C-02-03') {
    if(p.phase==='video') return `<div class="mh-study-card"><div class="mh-video-unavailable"><span>▶</span><strong>Video under produktion</strong><p>Undervisningsvideoen til denne lektion er ikke uploadet endnu.</p></div><div class="mh-study-copy">${eyebrow('FASE 1 AF 5')}<h2>Hvordan lægger man brøker sammen?</h2><p>Manuskriptet begynder med to lige store chokoladeplader. Stykkerne skal have samme størrelse, før vi kan lægge dem sammen. Du kan gå videre til det løste eksempel nu. Videoen registreres ikke som set.</p><button class="btn btn-primary" data-advance>Gå til løst eksempel →</button></div></div>`;
    if(p.phase==='example') return `<div class="mh-study-card"><div class="mh-example-art">${svg({kind:'addBars',partsA:2,filledA:1,partsB:3,filledB:1,theme:'chocolate'})}</div><div class="mh-study-copy">${eyebrow('FASE 2 AF 5')}<h2>${mathText('1/2 + 1/3')}</h2><p>En halv og en tredjedel er stykker af forskellig størrelse. Vi deler begge helheder i sjettedele, så stykkerne kan lægges sammen.</p><ol class="mh-steps"><li><strong>Find fællesnævneren:</strong> Både 2 og 3 går op i 6.</li><li><strong>Omskriv:</strong> ${mathFrac(1,2)} = ${mathFrac(3,6)} og ${mathFrac(1,3)} = ${mathFrac(2,6)}.</li><li><strong>Læg tællerne sammen:</strong> ${mathFrac(3,6)} + ${mathFrac(2,6)} = ${mathFrac(5,6)}.</li></ol><p>Nævneren bliver 6, fordi alle stykker nu er sjettedele. Vi lægger ikke nævnerne sammen.</p><button class="btn btn-primary" data-advance>Prøv opgaverne →</button></div></div>`;
  }
  if (ui.lesson==='HF-MAT-C-02-02') {
    if(p.phase==='video') return `<div class="mh-study-card"><div class="mh-video-unavailable"><span>▶</span><strong>Video under produktion</strong><p>Undervisningsvideoen til denne lektion er ikke uploadet endnu.</p></div><div class="mh-study-copy">${eyebrow('FASE 1 AF 5')}<h2>Den samme brøkdel på flere måder</h2><p>Manuskriptet begynder med to farvede felter ud af fire. Når felterne samles, fylder farven stadig halvdelen. Du kan gå videre til det løste eksempel nu. Videoen registreres ikke som set.</p><button class="btn btn-primary" data-advance>Gå til løst eksempel →</button></div></div>`;
    if(p.phase==='example') return `<div class="mh-study-card"><div class="mh-example-art">${svg({kind:'compareBars',partsA:4,filledA:2,partsB:2,filledB:1})}</div><div class="mh-study-copy">${eyebrow('FASE 2 AF 5')}<h2>${mathFrac(2,4)} = ${mathFrac(1,2)}</h2><p>Begge modeller viser præcis samme farvede areal. I den nederste model er de små felter samlet til større dele.</p><ol class="mh-steps"><li><strong>Forkort:</strong> Divider både tæller og nævner med 2: ${mathFrac(2,4)} = ${mathFrac(1,2)}.</li><li><strong>Forlæng:</strong> Gå den anden vej, og gang begge tal med 3: ${mathFrac(1,2)} = ${mathFrac(3,6)}.</li><li><strong>Hvorfor?</strong> Vi ændrer antallet og størrelsen af delene med samme faktor. Det samlede farvede område er uændret.</li></ol><p>Hvis du kun ændrer tælleren eller kun nævneren, ændrer du brøkens værdi. Faktoren må ikke være nul.</p><button class="btn btn-primary" data-advance>Prøv opgaverne →</button></div></div>`;
  }
  if(p.phase==='video') return `<div class="mh-study-card"><div class="mh-video-unavailable"><span>▶</span><strong>Video under produktion</strong><p>Den færdige undervisningsvideo er ikke uploadet endnu.</p></div><div class="mh-study-copy">${eyebrow('FASE 1 AF 5')}<h2>Hvad er en brøk?</h2><p>Manuskriptets første model bruger tre ud af otte lige store pizzastykker. Du kan fortsætte til det gennemarbejdede eksempel nu. Videoen registreres ikke som set.</p><button class="btn btn-primary" data-advance>Gå til løst eksempel →</button></div></div>`;
  if(p.phase==='example') return `<div class="mh-study-card"><div class="mh-example-art">${circle(8,3)}</div><div class="mh-study-copy">${eyebrow('FASE 2 AF 5')}<h2>3 af 8 lige store dele</h2><p>Forestil dig en pizza delt i otte lige store stykker. Vi tager tre stykker.</p><ol class="mh-steps"><li><strong>Nævneren er 8.</strong> Den viser, hvor mange lige store dele der er i hele pizzaen.</li><li><strong>Tælleren er 3.</strong> Den viser, hvor mange stykker vi tager.</li><li><strong>Brøken er ${mathFrac(3,8)}.</strong> Brøkstregen betyder division: 3 divideret med 8.</li></ol><p>Alle otte stykker er ${mathFrac(8,8)} = 1 hel. Fire stykker er ${mathFrac(4,8)} = ${mathFrac(1,2)}.</p><button class="btn btn-primary" data-advance>Prøv opgaverne →</button></div></div>`;
  return '';
}
function feedbackCard(feedback) {
  if (!feedback) return '';
  const submitted = typeof feedback.answer === 'string'
    ? `<div class="mh-feedback-answer"><span>Dit svar</span><strong>${mathText(feedback.answer)}</strong></div>`
    : '';
  const solution = feedback.correct && feedback.solution
    ? `<div class="mh-feedback-solution"><span>Sådan hænger det sammen</span><p>${mathText(feedback.solution)}</p></div>`
    : '';
  return `<div class="mh-feedback ${feedback.correct?'correct':'incorrect'}"><strong>${feedback.correct?'Det er rigtigt':'Prøv en ny variant'}</strong>${submitted}<p>${mathText(feedback.text)}</p>${solution}</div>`;
}
function noteEditor(exerciseId) {
  const saved = ui.notes[exerciseId];
  return `<section class="mh-note-editor"><button class="mh-note-toggle" data-note-toggle aria-expanded="${ui.noteOpen}">✎ ${saved?.text?'Redigér dine noter':'Tag noter til opgaven'} ${ui.noteOpen?'−':'+'}</button>${ui.noteOpen?`<label for="mh-note">Dine mellemregninger og tanker</label><textarea id="mh-note" data-note-id="${esc(exerciseId)}" rows="6" maxlength="10000" placeholder="Skriv dine mellemregninger her…">${esc(saved?.text||'')}</textarea><small class="mh-note-status" role="status">Noten gemmes automatisk</small>`:''}</section>`;
}
function previewPage() {
  const e=ui.preview;
  if (!e) return '<div class="mh-loading">Forhåndsvisning indlæses…</div>';
  return `<button class="mh-back" data-route="dashboard">← Til Mathhub</button><div class="mh-pagehead">${eyebrow('AFGRÆNSET FORHÅNDSVISNING')}<h1>En opgave skrevet med Qwen</h1><p>Opgaven er gennemgået og matematisk valideret. Den er endnu ikke en del af elevens læringssti.</p></div><div class="mh-exercise"><div class="mh-exercise-top"><span>HF MATEMATIK C · BRØKREGNING</span><span>${esc(e.model)}</span></div><div class="mh-exercise-grid"><div class="mh-question"><span class="mh-tag">Eksempel</span><h2>${mathText(e.title)}</h2><p>${mathText(e.prompt)}</p><button class="mh-hint" data-preview-hint>💡 Se et hint</button><div class="mh-hinttext mh-preview-hint" hidden>${mathText(e.hint)}</div></div><div class="mh-visual ${e.visual?.kind==='linearGraph'?'mh-graph-visual':''}"><span class="mh-visual-caption">MODELLEN FØLGER OPGAVEN</span>${svg(e.visual)}</div></div></div><p class="mh-preview-caption">Figuren viser ${e.visual.filled} af ${e.visual.parts} planlagte træningspas. Tekst, tal og figur er kontrolleret sammen.</p>`;
}
function notesPage() {
  const entries = Object.values(ui.notes).filter(note=>note.text?.trim()).sort((a,b)=>a.lessonId.localeCompare(b.lessonId)||a.updatedAt.localeCompare(b.updatedAt));
  return `<div class="mh-pagehead">${eyebrow('DINE NOTER')}<h1>Noter til matematik</h1><p>Dine mellemregninger er samlet her, så du kan vende tilbage til dem før eksamen.</p></div><div class="mh-notes-actions"><span>${entries.length} ${entries.length===1?'note':'noter'}</span><button class="btn btn-primary" data-download-notes ${entries.length?'':'disabled'}>Download noter (.txt) ↓</button></div>${entries.length?entries.map(note=>`<section class="mh-card mh-note-card"><span class="mh-eyebrow">${esc(note.lessonId)}</span><h2>${esc(note.title)}</h2><p>${mathText(note.prompt)}</p><textarea data-note-id="${esc(note.exerciseId)}" aria-label="Note til ${esc(note.title)}" rows="6" maxlength="10000">${esc(note.text)}</textarea><small class="mh-note-status" role="status">Gemmes automatisk ved ændringer</small></section>`).join(''):'<div class="mh-card"><h2>Her kommer dine noter</h2><p>Åbn en opgave i læringsstien, og vælg “Tag noter til opgaven”.</p><button class="btn btn-primary" data-route="curriculum">Gå til pensum →</button></div>'}`;
}
function downloadNotes() {
  const entries = Object.values(ui.notes).filter(note=>note.text?.trim()).sort((a,b)=>a.lessonId.localeCompare(b.lessonId)||a.updatedAt.localeCompare(b.updatedAt));
  const content = 'MATHHUB · MINE MATEMATIKNOTER\n' + entries.map(note=>`\n${note.lessonId} · ${note.title}\nOpgave: ${note.prompt}\n\n${note.text.trim()}\n`).join('\n'+'─'.repeat(48)+'\n');
  const link=document.createElement('a'); link.href=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/plain;charset=utf-8'})); link.download='mathhub-noter.txt'; link.click(); setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
function saveNote(exerciseId, text, status) {
  const existing=ui.notes[exerciseId];
  ui.notes[exerciseId]={...existing,exerciseId,lessonId:exerciseId.slice(0,14),title:existing?.title||ui.data?.exercise?.title||'Opgave',prompt:existing?.prompt||ui.data?.exercise?.prompt||'',text,updatedAt:new Date().toISOString()};
  if (status) status.textContent='Gemmer…';
  clearTimeout(ui.noteSaveTimers[exerciseId]);
  ui.noteSaveTimers[exerciseId]=setTimeout(async()=>{
    try { await api('/api/notes',{exerciseId,lessonId:exerciseId.slice(0,14),text}); if(status?.isConnected) status.textContent='Gemt'; }
    catch { if(status?.isConnected) status.textContent='Kunne ikke gemme. Prøv at skrive igen.'; }
  },450);
}
function exerciseCard() {
  const p=ui.data.progress, e=ui.data.exercise, start=p.phase==='practice'?0:p.phase==='understanding'?8:10, total=p.phase==='practice'?8:2, position=p.index-start+1;
  const visibleHint = ui.hint || p.activeHint;
  const answerHelp=e.answerRule==='linearFunction'?'Skriv hele forskriften, fx −x/2 + 9. Skriv gerne brøker og decimalkomma.':e.answerRule==='polynomial'?'Skriv et udtryk med x, fx 3x + 5. Ækvivalente udtryk accepteres.':e.input==='expression'?'Skriv udtrykket med x, fx 2x/3.':e.answerRule==='exactFraction'?'Skriv brøken med præcis den nævner, opgaven beder om.':e.answerRule==='simplified'?'Skriv svaret som en brøk, der er forkortet helt.':'Du kan skrive brøker og regneudtryk med +, −, ×, ÷ og parenteser.';
  const options=e.input==='choice'?`<div class="mh-answers">${e.options.map(o=>`<button class="mh-answer ${ui.answer===o?'selected':''}" data-choice="${esc(o)}" ${p.feedback?'disabled':''}>${mathText(o)}</button>`).join('')}</div>`:e.input==='interactive'?`<div class="mh-selection-count" aria-live="polite">${ui.selection.length} af ${e.visual.parts} dele markeret</div>`:`<div class="mh-answer-entry"><input id="mh-answer" class="mh-answer-input" type="text" inputmode="text" maxlength="120" spellcheck="false" placeholder="${e.answerRule==='linearFunction'?'Fx −x/2 + 9':e.answerRule==='polynomial'?'Fx 3x + 5':e.input==='expression'?'Fx 2x/3':e.answerRule?'Fx 2/3':e.input==='fraction'?'Fx 1/2 + 1/4':'Fx 2 + 3'}" value="${esc(ui.answer)}" ${p.feedback?'disabled':''} autocomplete="off" />${e.input==='expression'?'':`<button class="mh-input-calculator" type="button" data-calc-toggle aria-label="Åbn lommeregner" ${p.feedback?'disabled':''}>▦</button>`}</div><div class="mh-answer-preview-slot">${answerPreview(ui.answer)}</div><div class="mh-answer-help">${answerHelp}</div>`;
  const status = ui.replacementReady && !p.feedback ? '<div class="mh-replacement-ready" role="status">Ny opgave er klar. Prøv igen med samme mål.</div>' : '';
  const error = ui.error ? `<div class="mh-alert mh-exercise-error" role="alert">${esc(ui.error)}</div>` : '';
  const buttonText = ui.busy ? (p.feedback ? 'Henter næste opgave…' : 'Tjekker svar…') : p.feedback ? (p.feedback.correct ? 'Næste opgave' : 'Ny opgave, samme mål') : 'Tjek svar';
  return `<div class="mh-exercise ${e.visual?.kind==='linearGraph'?'mh-graph-exercise':''}"><div class="mh-exercise-top"><span>OPGAVE ${position} AF ${total}</span><span>${esc(phaseLabels[p.phase])}</span></div>${progressBar(position-1,total)}${status}<div class="mh-exercise-grid"><div class="mh-question"><span class="mh-tag">${p.phase==='independent'?'Uden hints':'Tænk og prøv'}</span><h2>${mathText(e.title)}</h2><p>${mathText(e.prompt)}</p><label class="mh-input-label" ${e.input==='choice'||e.input==='interactive'?'':'for="mh-answer"'}>${e.input==='choice'?'Vælg dit svar':e.input==='interactive'?'Tryk på cirklens dele':'Skriv dit svar'}</label>${options}${p.phase!=='independent'&&!p.feedback&&!visibleHint?`<button class="mh-hint" data-hint>💡 Se et hint</button>`:''}${visibleHint?`<div class="mh-hinttext">${mathText(visibleHint)}</div>`:''}</div><div class="mh-visual ${e.visual?.kind==='linearGraph'?'mh-graph-visual':''}"><span class="mh-visual-caption">${e.input==='interactive'?'MARKÉR DELE':'SE PÅ MODELLEN'}</span>${svg(e.visual)}</div></div>${feedbackCard(p.feedback)}${error}${noteEditor(e.id)}<div class="mh-exercise-footer"><span>${p.phase==='independent'?'Dit svar viser selvstændig forståelse.':'Brug modellen til at kontrollere din tanke.'}</span><button class="btn btn-primary" ${ui.busy?'disabled':''} ${p.feedback?'data-next':'data-check'}>${buttonText}${ui.busy?'':' →'}</button></div></div>`;
}
function lessonPage() {
  if (!activeLesson()?.ready) return sectionPage();
  const p=ui.data.progress;
  return `<button class="mh-back" data-route="section">← Til lektionsstien</button><div class="mh-lesson-head"><div>${eyebrow(`${ui.lesson} · ${section()?.title||'MATEMATIK'}`)}<h1>${esc(activeLesson().title).replace('Kapitalfremskrivningsformlen','Kapitalfrem&shy;skrivningsformlen')}</h1><p>${p.phase==='done'?'Læringsstien er gennemført.':`${esc(phaseLabels[p.phase])} · ${overall()} af 12 opgaver gennemført`}</p></div><span class="mh-phase-pill">${esc(phaseLabels[p.phase])}</span></div><div class="mh-lesson-layout"><aside class="mh-phase-list">${['video','example','practice','understanding','independent'].map((phase,i)=>`<div class="mh-phase ${phase===p.phase?'active':''} ${i>0&&phasesIndex(p.phase)>i?'past':''}"><span>${i>0&&phasesIndex(p.phase)>i?'✓':i+1}</span><div><strong>${phaseLabels[phase]}</strong><small>${['Under produktion','Følg metoden','8 opgaver','2 begrundelser','2 selvstændige'][i]}</small></div></div>`).join('')}</aside><div>${p.phase==='done'?`<div class="mh-done"><span>✓</span><h2>Du har gennemført stien</h2><p>Du løste otte træningsopgaver og to spørgsmål om forståelse. I de afsluttende opgaver løste du ${p.independentSuccess} af 2 i første forsøg. Dine forsøg er gemt.</p><button class="btn btn-primary" data-route="section">Se lektionsstien →</button></div>`:phaseIntro(p)||exerciseCard()}</div></div>`;
}
function phasesIndex(phase) { return ['video','example','practice','understanding','independent','done'].indexOf(phase); }
function render() {
  if(!ui.data){root.innerHTML=ui.error?`<div class="mh-loading" role="alert">${esc(ui.error)} <button class="btn btn-primary" onclick="location.reload()">Prøv igen</button></div>`:`<div class="mh-loading">${ui.lesson.startsWith('HF-MAT-C-01-')?'Qwen forbereder lektionen og kontrollerer opgaverne…':'Mathhub indlæses…'}</div>`;return;}
  const page=ui.route==='preview'?previewPage():ui.route==='notes'?notesPage():ui.route==='curriculum'?curriculumPage():ui.route==='chapter'?chapterPage():ui.route==='section'?sectionPage():ui.route==='lesson'?lessonPage():dashboard();
  root.innerHTML=shell(page);
  root.querySelectorAll('[data-route]').forEach(x=>x.addEventListener('click',()=>navigate(x.dataset.route)));
  root.querySelectorAll('[data-chapter]').forEach(x=>x.addEventListener('click',()=>{ui.chapter=x.dataset.chapter;navigate('chapter');}));
  root.querySelectorAll('[data-lesson]').forEach(x=>x.addEventListener('click',()=>{ui.lesson=x.dataset.lesson;ui.detail=null;navigate('section');}));
  root.querySelector('[data-download-notes]')?.addEventListener('click',downloadNotes);
  root.querySelector('[data-note-toggle]')?.addEventListener('click',()=>{ui.noteOpen=!ui.noteOpen;render();if(ui.noteOpen)root.querySelector('#mh-note')?.focus();});
  root.querySelectorAll('[data-note-id]').forEach(field=>field.addEventListener('input',()=>saveNote(field.dataset.noteId,field.value,field.nextElementSibling)));
  root.querySelector('[data-menu]')?.addEventListener('click',()=>{ui.menu=!ui.menu;render();});
  root.querySelector('[data-preview-hint]')?.addEventListener('click',()=>{root.querySelector('.mh-preview-hint').hidden=false;root.querySelector('[data-preview-hint]').style.display='none';});
  root.querySelectorAll('[data-calc-toggle]').forEach(x=>x.addEventListener('click',()=>{ui.calcOpen=!ui.calcOpen;if(ui.calcOpen&&calculatorAnswerActive())ui.calcExpression=ui.answer;render();if(ui.calcOpen)root.querySelector('#mh-calc-input')?.focus();}));
  root.querySelector('[data-calc-close]')?.addEventListener('click',()=>{ui.calcOpen=false;render();});
  root.querySelectorAll('[data-calc-key]').forEach(x=>x.addEventListener('click',()=>{const key=x.dataset.calcKey;if(key==='C')ui.calcExpression='';else if(key==='⌫')ui.calcExpression=ui.calcExpression.slice(0,-1);else if(key==='=')calculateIntoAnswer();else ui.calcExpression+=key;syncCalculatorAnswer();render();root.querySelector('#mh-calc-input')?.focus();}));
  root.querySelector('#mh-calc-input')?.addEventListener('input',ev=>{ui.calcExpression=ev.target.value;syncCalculatorAnswer();root.querySelector('.mh-calc-result').innerHTML=calculatorResult().html;});
  root.querySelector('#mh-calc-input')?.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();calculateIntoAnswer();render();root.querySelector('#mh-calc-input')?.focus();}if(ev.key==='Escape'){ui.calcOpen=false;render();}});
  root.querySelector('.mh-cas-tool')?.addEventListener('toggle',ev=>{ui.casOpen=ev.target.open;});
  root.querySelector('#mh-cas-input')?.addEventListener('input',ev=>{ui.casCommand=ev.target.value;});
  root.querySelector('#mh-cas-input')?.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();solveInCas();}});
  root.querySelector('[data-cas-solve]')?.addEventListener('click',solveInCas);
  root.querySelector('#chapter-search')?.addEventListener('input',ev=>{ui.search=ev.target.value;const cursor=ev.target.selectionStart;render();const field=root.querySelector('#chapter-search');field.focus();field.setSelectionRange(cursor,cursor);});
  root.querySelector('[data-advance]')?.addEventListener('click',()=>mutate('/api/advance'));
  root.querySelector('[data-hint]')?.addEventListener('click',()=>mutate('/api/hint'));
  root.querySelector('[data-check]')?.addEventListener('click',()=>{const answer=root.querySelector('#mh-answer')?.value ?? ui.answer;mutate('/api/check',{exerciseId:ui.data.exercise.id,answer});});
  root.querySelector('[data-next]')?.addEventListener('click',()=>mutate('/api/next'));
  root.querySelectorAll('[data-choice]').forEach(x=>x.addEventListener('click',()=>{ui.answer=x.dataset.choice;render();}));
  root.querySelectorAll('[data-sector]').forEach(x=>{const toggle=()=>{if(ui.data.progress.feedback)return;const i=Number(x.dataset.sector);ui.selection=ui.selection.includes(i)?ui.selection.filter(n=>n!==i):[...ui.selection,i];ui.answer=`${ui.selection.length}/${ui.data.exercise.visual.parts}`;render();root.querySelector(`[data-sector="${i}"]`)?.focus();};x.addEventListener('click',toggle);x.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();toggle();}});});
  root.querySelector('#mh-answer')?.addEventListener('input',ev=>{ui.answer=ev.target.value;updateAnswerPreview();if(ui.calcOpen){ui.calcExpression=ui.answer;const field=root.querySelector('#mh-calc-input');if(field)field.value=ui.answer;root.querySelector('.mh-calc-result').innerHTML=calculatorResult().html;}});
}
window.addEventListener('hashchange',()=>{syncHash().catch(error=>{ui.error=error.message;render();});});
refresh().catch(error=>{root.innerHTML=`<div class="mh-loading" role="alert">Kunne ikke indlæse Mathhub: ${esc(error.message)}. Start serveren med <code>npm start</code>.</div>`;});
