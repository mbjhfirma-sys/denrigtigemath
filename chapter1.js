// Qwen proposes values. The application computes answers and draws trusted diagrams.
const storage = require('./storage');
const math = require('./math-expression');
const ids = Array.from({length:7},(_,i)=>`HF-MAT-C-01-0${i+1}`);
const types = {
  'HF-MAT-C-01-01':['classify','compare'],
  'HF-MAT-C-01-02':['compare','calculate'],
  'HF-MAT-C-01-03':['calculate','claim'],
  'HF-MAT-C-01-04':['calculate','compare','claim'],
  'HF-MAT-C-01-05':['calculate','claim'],
  'HF-MAT-C-01-06':['convert','compare'],
  'HF-MAT-C-01-07':['round','compare']
};
const independentType = {
  'HF-MAT-C-01-01':'classify','HF-MAT-C-01-02':'calculate',
  'HF-MAT-C-01-03':'calculate','HF-MAT-C-01-04':'calculate',
  'HF-MAT-C-01-05':'calculate','HF-MAT-C-01-06':'convert',
  'HF-MAT-C-01-07':'round'
};
const typeExamples = {
  classify:{type:'classify',title:'Vælg talmængde',values:{value:'√2'}},
  compare:{type:'compare',title:'Sammenlign tal',values:{left:'-2',right:'3'}},
  calculate:{type:'calculate',title:'Beregn udtrykket',values:{expression:'2+3*4'}},
  claim:{type:'claim',title:'Kontrollér en påstand',values:{expression:'2+3*4',claim:'20'}},
  convert:{type:'convert',title:'Skift talform',values:{numerator:1,denominator:4,target:'percent'}},
  round:{type:'round',title:'Afrund tallet',values:{value:'7,468',places:2}}
};
const pending = new Map();
const fail = message => { throw new Error(message); };
const shown = value => String(value).replace(/-/g,'−');
function valueOf(text) {
  const result=math.evaluate(text), number=Number(result.numerator)/Number(result.denominator);
  if (!Number.isFinite(number)||Math.abs(number)>10000) fail('Value out of range');
  return {result,number};
}
function comparisonNumber(text) {
  if (/^√\d{1,2}$/.test(text)) return Math.sqrt(Number(text.slice(1)));
  if (text==='π') return Math.PI;
  return valueOf(text).number;
}
function normalizedNumber(value) {
  return String(value||'').trim().replace(/−/g,'-').replace(/\\sqrt\{(\d{1,2})\}|sqrt\((\d{1,2})\)/gi,(_,a,b)=>`√${a||b}`).replace(/^\\pi$/,'π');
}
function classify(value) {
  if (value==='π') return 'Irrationalt tal';
  if (!/^(?:-?\d{1,2}(?:[.,]\d{1,3})?|-?\d{1,2}\/\d{1,2}|√\d{1,2})$/.test(value)) fail('Invalid classification value');
  if (value.startsWith('√')) return Number.isInteger(Math.sqrt(Number(value.slice(1))))?'Naturligt tal':'Irrationalt tal';
  const n=valueOf(value).number;
  return Number.isInteger(n)?n>0?'Naturligt tal':'Helt tal':'Rationalt tal';
}
function rounded(value, places) {
  if (!/^\d{1,2}[,.]\d{2,4}$/.test(value)||!Number.isInteger(places)||places<0||places>2) fail('Invalid rounding value');
  const [whole,decimals]=value.replace('.',',').split(',');
  const unit=10n**BigInt(decimals.length-places);
  const n=BigInt(whole)*10n**BigInt(decimals.length)+BigInt(decimals);
  const text=((n+unit/2n)/unit).toString().padStart(places+1,'0');
  return places?`${text.slice(0,-places)},${text.slice(-places)}`:text;
}
function compose(lessonId, raw, slot, variant) {
  if (!ids.includes(lessonId)||!Number.isInteger(slot)||slot<0||slot>11||!Number.isInteger(variant)||variant<0||variant>10000) fail('Invalid lesson exercise');
  const type=raw?.type, v=raw?.values||{}, title=String(raw?.title||'').trim();
  if (!types[lessonId].includes(type)||title.length<5||title.length>70||/[<>]/.test(title)||(slot>=10&&type==='claim')) fail('Invalid activity');
  let prompt,answer,input,options,visual,hint,solution;
  if (type==='classify') {
    const value=normalizedNumber(v.value);v.value=value;answer=classify(value);input='choice';options=['Naturligt tal','Helt tal','Rationalt tal','Irrationalt tal'];
    prompt=`Hvilken er den mindste talmængde, som ${shown(value)} hører til?`;
    visual={kind:'numberSets'};hint='Naturlige tal ligger inde i hele tal, som ligger inde i de rationale tal.';
    solution=`${shown(value)} hører til den mindste mængde: ${answer}.`;
  } else if (type==='compare') {
    const left=normalizedNumber(v.left),right=normalizedNumber(v.right);v.left=left;v.right=right;
    if (![left,right].every(x=>/^-?\d{1,2}(?:[.,]\d{1,3}|\/\d{1,2})?$/.test(x)||/^√\d{1,2}$/.test(x)||x==='π'||(/^[\d\s()+\-*/^.,×÷]{3,48}$/.test(x)&&/[+\-*/^×÷]/.test(x)))) fail('Invalid comparison');
    const a=comparisonNumber(left),b=comparisonNumber(right);
    answer=a<b?'<':a>b?'>':'=';
    input='choice';options=['<','=','>'];prompt=`Hvilket tegn passer mellem ${shown(left)} og ${shown(right)}?`;
    visual={kind:'signedLine',left,right};hint='Tallet længst til højre på tallinjen er det største.';
    solution=`${shown(left)} ${answer} ${shown(right)}.`;
  } else if (type==='calculate'||type==='claim') {
    const expression=String(v.expression||'');
    if (!/^[\d\s()+\-*/^.,×÷−]{3,48}$/.test(expression)||!/[+\-*/^×÷−]/.test(expression)) fail('Invalid expression');
    const result=valueOf(expression).result;visual={kind:'expressionCard',expression};
    hint='Brug regnerækkefølgen: parenteser, potenser, gange og division, så plus og minus.';
    if (type==='calculate') {
      answer=result.fraction;input=result.denominator==='1'?'number':'fraction';
      prompt=`Beregn ${shown(expression)}.`;solution=`${shown(expression)} = ${shown(answer)}.`;
    } else {
      const claim=String(v.claim||'');
      if (!/^-?\d{1,3}(?:[.,]\d{1,3}|\/\d{1,2})?$/.test(claim)) fail('Invalid claim');
      answer=math.equivalent(claim,result.fraction)?'Ja':'Nej';input='choice';options=['Ja','Nej'];
      prompt=`En elev skriver ${shown(expression)} = ${shown(claim)}. Er beregningen rigtig?`;
      solution=`${answer}. ${shown(expression)} = ${shown(result.fraction)}.`;
    }
  } else if (type==='convert') {
    const n=v.numerator,d=v.denominator,target=v.target;
    if (!Number.isInteger(n)||!Number.isInteger(d)||n<1||n>=d||![2,4,5,8,10].includes(d)||!['decimal','percent'].includes(target)) fail('Invalid conversion');
    const fraction=`${n}/${d}`;answer=math.evaluate(target==='percent'?`100*(${fraction})`:fraction).decimal;input='number';
    prompt=target==='percent'?`Skriv ${fraction} som procenttal. Skriv kun tallet uden %-tegnet.`:`Skriv ${fraction} som decimaltal.`;
    visual={kind:'fractionBar',parts:d,filled:n};hint=target==='percent'?'Procent betyder pr. hundrede.':'Brøkstregen betyder division.';
    solution=`${fraction} = ${math.evaluate(fraction).decimal}${target==='percent'?` = ${answer} %`:''}.`;
  } else if (type==='round') {
    const value=String(v.value||''),places=v.places;answer=rounded(value,places);input='number';
    prompt=`Afrund ${value} til ${places===1?'én decimal':places===2?'to decimaler':'nærmeste hele tal'}.`;
    visual={kind:'roundingLine',value};hint='Se på det første ciffer, du ikke beholder. Er det 5 eller større, runder du op.';
    solution=`${value} ≈ ${answer} ved den ønskede afrunding.`;
  }
  return {id:`${lessonId}-${slot}-${variant}`,lessonId,slot,variant,source:'ai',status:'validated',model:'qwen3.8-flash',objective:type,values:v,title,prompt,answer,input,options,visual,hint,solution,misconception:hint,difficulty:slot<4?1:slot<8?2:3};
}
function validate(draft) {
  const expected=compose(draft?.lessonId,{type:draft?.objective,title:draft?.title,values:draft?.values},draft?.slot,draft?.variant);
  for (const key of ['id','prompt','answer','input','solution']) if (draft[key]!==expected[key]) fail(`Chapter exercise ${key} disagrees with checked mathematics`);
  if (JSON.stringify(draft.visual)!==JSON.stringify(expected.visual)) fail('Chapter diagram disagrees with values');
  return draft;
}
async function request(instruction,limit) {
  const key=process.env.qwen_apikey||process.env.QWEN_API_KEY||process.env.DASHSCOPE_API_KEY;
  if (!key) fail('Qwen-nøglen er ikke tilgængelig. Gemte opgaver virker stadig.');
  const {callModel,outputText}=require('./ai_author');
  const response=await callModel(key,process.env.QWEN_MODEL||'qwen3.8-flash',instruction,'qwen',limit,{maxCalls:16,maxTokens:100000,timeoutMs:90000});
  const text=outputText(response)?.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  if (!text) fail('Qwen returnerede ingen opgaver');
  return JSON.parse(text);
}
async function available(lessonId) {
  const slots=await Promise.all(Array.from({length:12},(_,i)=>storage.slotVariants(lessonId,i)));
  return slots.every(items=>items.length>0);
}
async function pick(lessonId,slot,seen,studentId) {
  const all=await storage.slotVariants(lessonId,slot);
  const wanted=slot>=10?independentType[lessonId]:null;
  const eligible=all.filter(item=>!seen.includes(item.id));
  const preferred=wanted?eligible.filter(item=>item.objective===wanted):eligible;
  const unseen=preferred.length?preferred:eligible;
  if (!unseen.length) return null;
  let hash=0;
  for (const char of `${studentId||''}:${lessonId}:${slot}`) hash=(hash*31+char.charCodeAt(0))>>>0;
  return unseen[hash%unseen.length];
}
function instruction(lesson) {
  return `Du vælger data til 12 varierede danske matematikopgaver for lektionen "${lesson.title}" i HF Matematik C. Manuskript: ${lesson.manuscript.slice(0,1600)}. Læringsmål: ${lesson.objectives}. Returnér KUN JSON som {"tasks":[12 objekter]}. Hvert objekt har type, title på dansk (5-70 tegn) og values. Tilladte typer: ${types[lesson.id].join(', ')}. Vælg mindst to forskellige typer og forskellige værdier. Position 0-7 er træning, 8-9 kontrollerer forståelse. Position 10 og 11 er selvstændige opgaver og SKAL begge have type ${independentType[lesson.id]}. Kontrakter: classify values={"value":"-3"} eller "3/4", "0,75", "√2", "√9"; compare values={"left":"-4","right":"-2"} eller "√3"; calculate values={"expression":"(2+3)*4"}; claim values={"expression":"2+3*4","claim":"20"}; convert values={"numerator":1,"denominator":4,"target":"percent" eller "decimal"}, nævner kun 2,4,5,8,10 og 0<tæller<nævner; round values={"value":"7,468","places":2}, positivt tal med 2-4 decimaler og places 0-2. Brug små tal og gyldige regneudtryk. For talmængder: naturlige tal 1,2,..., nul er helt tal. Brug variation i relevante begreber, fortegn og svar. Skriv ikke facit, spørgsmål, SVG eller kode: appen beregner facit og tegner figurer. Kun JSON.`;
}
async function ensureLesson(lesson) {
  if (!ids.includes(lesson.id)) fail('Unknown chapter lesson');
  if (await available(lesson.id)) return;
  if (pending.has(lesson.id)) return pending.get(lesson.id);
  const task=(async()=>{
    const raw=await request(instruction(lesson),6000);
    if (process.env.MATHHUB_CAPTURE_CANDIDATE==='1') require('node:fs').writeFileSync(`scratch/${lesson.id}-last-response.json`,JSON.stringify(raw,null,2));
    if (!Array.isArray(raw?.tasks)||raw.tasks.length!==12) fail('Qwen skal levere præcis 12 opgaver');
    for (const slot of [10,11]) if (raw.tasks[slot].type!==independentType[lesson.id]) {
      const donor=raw.tasks.findIndex((item,index)=>index<8&&item.type===independentType[lesson.id]);
      if (donor<0) fail('Qwen mangler selvstændige opgaver med lektionens centrale færdighed');
      [raw.tasks[slot],raw.tasks[donor]]=[raw.tasks[donor],raw.tasks[slot]];
    }
    const items=raw.tasks.map((item,slot)=>{
      try { return compose(lesson.id,item,slot,0); }
      catch (error) { fail(`Opgave ${slot+1}: ${error.message}; data ${JSON.stringify(item?.values).slice(0,150)}`); }
    });
    if (new Set(items.map(item=>`${item.objective}:${JSON.stringify(item.values)}`)).size!==12) fail('Qwen gentog en opgave');
    if (new Set(items.map(item=>item.objective)).size<2) fail('For lidt variation i opgaverne');
    await storage.addExercises(items);
  })();
  pending.set(lesson.id,task);
  try { await task; } finally { pending.delete(lesson.id); }
}
async function ensureReplacement(lesson,slot) {
  const key=`${lesson.id}:${slot}`;
  if (pending.has(key)) return pending.get(key);
  const task=(async()=>{
    const previous=await storage.slotVariants(lesson.id,slot);
    if (!previous.length) fail('Opgavepositionen mangler');
    const variant=await storage.nextVariant(lesson.id,slot),wanted=previous[0].objective;
    const first=previous.find(item=>item.objective===wanted)||typeExamples[wanted];
    let raw;
    try { raw=await request(`Returnér KUN JSON som {"candidates":[3 objekter]}. Hvert objekt har type, title og values til en ny dansk matematikopgave. Lektion: ${lesson.title}. Manuskript: ${lesson.manuscript.slice(0,600)}. Brug præcis type ${wanted} i alle tre. Vælg andre værdier end ${JSON.stringify(previous.map(item=>item.values))}. Eksempel på format: ${JSON.stringify({type:wanted,title:first.title,values:first.values})}. Ved classify må value kun være et heltal mellem −20 og 20, en simpel brøk som 3/4, et decimaltal som 0,75, π eller en kvadratrod skrevet √2, √3 eller √9. Ved compare må left og right være tal mellem −20 og 20, brøker eller kvadratrødder. Ingen facit eller forklarende tekst.`,1600); }
    catch (error) { console.warn(`Chapter Qwen replacement unavailable: ${error.message}`); }
    let item;
    for (const candidate of raw?.candidates|| (raw ? [raw] : [])) {
      try {
        const proposed=compose(lesson.id,candidate,slot,variant);
        if (!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) { item=proposed; break; }
      } catch { /* Try the next candidate from the same bounded call. */ }
    }
    if (!item) {
      const positions=Array.from({length:12},(_,i)=>i).filter(i=>i!==slot).sort((a,b)=>(a>slot?0:1)-(b>slot?0:1)||Math.abs(a-slot)-Math.abs(b-slot));
      for (const position of positions) {
        const seeds=await storage.slotVariants(lesson.id,position);
        for (const seed of seeds) {
          if (seed.objective!==wanted) continue;
          try {
            const proposed=compose(lesson.id,{type:wanted,title:seed.title,values:{...seed.values}},slot,variant);
            if (!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {
              item={...proposed,source:'ai-bank-remix'};break;
            }
          } catch { /* The other slot may have different phase rules. */ }
        }
        if (item) break;
      }
    }
    if (!item && wanted==='compare') {
      const {left,right}=first.values;
      if (left!==right) {
        const proposed=compose(lesson.id,{type:wanted,title:first.title,values:{left:right,right:left}},slot,variant);
        if (!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) item={...proposed,source:'ai-bank-remix'};
      }
    }
    if (!item && wanted==='claim') {
      const {expression,claim}=first.values;
      const actual=math.evaluate(expression).fraction;
      const alternate=math.equivalent(claim,actual)?math.evaluate(`(${claim})+1`).fraction:actual;
      const proposed=compose(lesson.id,{type:wanted,title:first.title,values:{expression,claim:alternate}},slot,variant);
      if (!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) item={...proposed,source:'ai-bank-remix'};
    }
    if (!item) fail('Der findes endnu ingen anden valideret opgave til dette mål');
    await storage.addExercise(item);
  })();
  pending.set(key,task);
  try { await task; } finally { pending.delete(key); }
}
module.exports={ids,types,compose,validate,ensureLesson,ensureReplacement,pick,classify,rounded};
