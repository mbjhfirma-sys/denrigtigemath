// A small mathematical contract for AI-authored fraction addition exercises.
// The model writes the question, context, hint and explanation; code checks the math.
const MathhubMath = require('./math-expression');

const lessonId = 'HF-MAT-C-02-03';
const kinds = new Set(['sum','sumNumerator','commonDenominator','rewriteFirst','estimateOne','findDenominatorError','whySameDenominator']);
const gcd = (a,b) => b ? gcd(b,a%b) : a;
const lcm = (a,b) => a*b/gcd(a,b);
const fail = message => { throw new Error(message); };
const clean = value => String(value || '').trim().toLowerCase().replace(/\s+/g,' ');
function denominatorProfile(v) {
  if (v.d1===v.d2) return 'equal';
  if (v.d1%v.d2===0 || v.d2%v.d1===0) return 'one-divides-other';
  return gcd(v.d1,v.d2)===1 ? 'coprime' : 'shared-factor';
}

function expected(type, v) {
  const cd=lcm(v.d1,v.d2), numerator=v.n1*cd/v.d1+v.n2*cd/v.d2;
  switch(type) {
    case 'sum': return {input:'fraction', answer:`${numerator}/${cd}`};
    case 'sumNumerator': return {input:'number', answer:String(v.n1+v.n2)};
    case 'commonDenominator': return {input:'number', answer:String(cd)};
    case 'rewriteFirst': return {input:'number', answer:String(v.n1*cd/v.d1)};
    case 'estimateOne': return {input:'choice', answer:numerator>cd?'Større end 1':numerator===cd?'Præcis 1':'Mindre end 1'};
    case 'findDenominatorError': return {input:'choice', answer:'Nævnerne blev lagt sammen i stedet for at bruge en fællesnævner'};
    case 'whySameDenominator': return {input:'choice', answer:'Stykkerne har stadig samme størrelse'};
    default: fail('Unknown problem type');
  }
}

function workedSolution(type,v) {
  const cd=lcm(v.d1,v.d2), first=v.n1*cd/v.d1, second=v.n2*cd/v.d2, total=first+second;
  switch(type) {
    case 'sum': return `Fællesnævneren er ${cd}. ${v.n1}/${v.d1} = ${first}/${cd} og ${v.n2}/${v.d2} = ${second}/${cd}. Derfor er summen ${first}/${cd} + ${second}/${cd} = ${total}/${cd}.`;
    case 'sumNumerator': return `Nævnerne er begge ${v.d1}, så stykkerne er lige store. Læg kun tællerne sammen: ${v.n1} + ${v.n2} = ${v.n1+v.n2}.`;
    case 'commonDenominator': return `Det mindste positive tal, som både ${v.d1} og ${v.d2} går op i, er ${cd}. Fællesnævneren er ${cd}.`;
    case 'rewriteFirst': return `For at få nævneren ${cd} ganges både tæller og nævner i ${v.n1}/${v.d1} med ${cd/v.d1}. Den nye tæller er ${v.n1} × ${cd/v.d1} = ${first}.`;
    case 'estimateOne': return `Med fællesnævneren ${cd} bliver summen ${first}/${cd} + ${second}/${cd} = ${total}/${cd}. Det er ${total>cd?'Større end 1':total===cd?'Præcis 1':'Mindre end 1'}.`;
    case 'findDenominatorError': return `Nævnerne blev lagt sammen i stedet for at bruge en fællesnævner. Brug ${cd}: ${v.n1}/${v.d1} + ${v.n2}/${v.d2} = ${first}/${cd} + ${second}/${cd} = ${total}/${cd}.`;
    case 'whySameDenominator': return `Stykkerne har stadig samme størrelse. Begge brøker er ${v.d1}.-dele, så tællerne lægges sammen, mens nævneren forbliver ${v.d1}.`;
    default: fail('Unknown problem type');
  }
}

function validate(draft) {
  if (!draft || draft.lessonId!==lessonId || !Number.isInteger(draft.slot) || draft.slot<0 || draft.slot>11 || !kinds.has(draft.objective)) fail('Invalid lesson, slot or objective');
  const {slot,objective,values:v,visual}=draft;
  if (!v || ![v.n1,v.d1,v.n2,v.d2].every(Number.isInteger) || v.n1<1 || v.n2<1 || v.d1<2 || v.d2<2 || v.d1>12 || v.d2>12 || v.n1>=v.d1 || v.n2>=v.d2) fail('Invalid fraction values');
  if (!visual || visual.kind!=='addBars' || visual.partsA!==v.d1 || visual.filledA!==v.n1 || visual.partsB!==v.d2 || visual.filledB!==v.n2 || !['plain','chocolate','journey'].includes(visual.theme)) fail('Visual does not match the addends');
  if (slot>=10 && objective!=='sum') fail('Independent work must check the full sum');
  if (slot>=8 && slot<10 && !['estimateOne','findDenominatorError','whySameDenominator'].includes(objective)) fail('Understanding task must check reasoning');
  if (slot<8 && ['estimateOne','findDenominatorError','whySameDenominator'].includes(objective)) fail('Reasoning task is in the wrong phase');
  if (['sumNumerator','whySameDenominator'].includes(objective) && v.d1!==v.d2) fail('This task needs equal denominators');
  if (objective==='commonDenominator' && v.d1===v.d2) fail('Finding a common denominator needs different denominators');
  if (objective==='rewriteFirst' && lcm(v.d1,v.d2)===v.d1) fail('The first fraction must actually be rewritten');
  if (objective==='findDenominatorError' && v.d1===v.d2) fail('This error analysis needs different denominators');
  for (const field of ['title','prompt','hint','solution','misconception']) {
    if (typeof draft[field]!=='string' || draft[field].trim().length<8 || draft[field].length>(field==='prompt'?550:field==='solution'?600:240)) fail(`Invalid ${field}`);
  }
  if (!draft.prompt.includes('?') || !draft.prompt.includes(`${v.n1}/${v.d1}`) || !draft.prompt.includes(`${v.n2}/${v.d2}`)) fail('The question must state both addends');
  if (visual.theme==='chocolate' && !/chokolade|plade/i.test(draft.prompt)) fail('Chocolate visual needs a matching story');
  if (visual.theme==='journey' && !/rute|rejse|tur|strækning|etape/i.test(draft.prompt)) fail('Journey visual needs a matching story');
  const expectedAnswer=expected(objective,v);
  if (draft.input!==expectedAnswer.input || draft.answer!==expectedAnswer.answer) fail('Answer does not match the mathematics');
  if (draft.input==='choice' && (!Array.isArray(draft.options) || draft.options.length<2 || draft.options.length>4 || !draft.options.includes(draft.answer) || new Set(draft.options).size!==draft.options.length || draft.options.some(o=>typeof o!=='string'||o.length>150))) fail('Invalid answer choices');
  if (draft.input!=='choice' && draft.options!==undefined) fail('Unexpected answer choices');
  if (draft.input==='fraction' && !MathhubMath.equivalent(draft.answer, `${v.n1}/${v.d1}+${v.n2}/${v.d2}`)) fail('Sum is not equivalent to addends');
  if (!draft.solution.includes(draft.answer)) fail('Worked solution must contain the checked answer');
  if (draft.answerRule!==undefined) fail('Unexpected answer rule');
  return { ...draft, authoredSolution:draft.authoredSolution||draft.solution, solution:workedSolution(objective,v) };
}

async function importBatch(raw, variant, model, storage) {
  if (!Array.isArray(raw?.exercises) || raw.exercises.length!==12 || !Number.isInteger(variant) || variant<0 || variant>10000) fail('Expected twelve exercises and a valid variant');
  const exercises=raw.exercises.map((item,slot)=>validate({ ...item, id:`${lessonId}-${slot}-${variant}`, lessonId, slot, variant, source:'ai', status:'validated', model }));
  if (new Set(exercises.map(e=>clean(e.prompt))).size!==12) fail('Repeated question in batch');
  if (new Set(exercises.slice(0,8).map(e=>e.objective)).size<4) fail('Practice needs varied mathematical activity types');
  if (!exercises.slice(0,8).some(e=>e.visual.theme!=='plain')) fail('Practice needs a contextual visual');
  for (const exercise of exercises) {
    if (await storage.exercise(exercise.id)) fail('Variant already exists');
    await checkReplacement(exercise,storage);
  }
  await storage.addExercises(exercises);
  return exercises;
}

async function checkReplacement(exercise,storage) {
  // Local fallback tasks establish the student path; AI variants form their own
  // comparable replacement series when authoring is enabled later.
  const previous=(await storage.slotVariants(lessonId,exercise.slot)).filter(old=>old.source==='ai');
  if (previous.some(old=>old.objective!==exercise.objective || denominatorProfile(old.values)!==denominatorProfile(exercise.values))) fail('Replacement must test the same skill and denominator pattern');
  if (previous.some(old=>JSON.stringify(old.values)===JSON.stringify(exercise.values))) fail('Mathematically duplicate exercise in this slot');
}

async function importOne(raw, slot, variant, model, storage) {
  if (!Number.isInteger(slot) || slot<0 || slot>11 || !Number.isInteger(variant) || variant<0 || variant>10000) fail('Invalid slot or variant');
  if (!await storage.lessonReady(lessonId)) fail('Stock the first three complete batches before replenishing individual slots');
  const exercise=validate({ ...raw, id:`${lessonId}-${slot}-${variant}`, lessonId, slot, variant, source:'ai', status:'validated', model });
  if (await storage.exercise(exercise.id)) fail('Variant already exists');
  await checkReplacement(exercise,storage);
  await storage.addExercise(exercise);
  return exercise;
}

function instructionForSlot(lesson, slot, previous) {
  if (lesson.id!==lessonId || !Number.isInteger(slot) || slot<0 || slot>11 || !Array.isArray(previous) || !previous.length) fail('Missing lesson plan for this slot');
  const example=previous[0];
  const plan={objective:example.objective,denominatorPattern:denominatorProfile(example.values),usedValues:previous.map(e=>e.values)};
  return `Du skriver én NY dansk matematikopgave som JSON til Mathhub. Lektion: ${lesson.title}. Læringsmål: ${lesson.objectives}. Fagligt grundlag: ${lesson.manuscript.slice(0,6000)}. Opgaveplads ${slot} har denne fastlagte plan: ${JSON.stringify(plan)}. Behold præcis samme objective og nævnerstruktur, men vælg nye tal og en ny, naturlig formulering. equal betyder ens nævnere; one-divides-other betyder at den ene nævner går op i den anden; coprime betyder indbyrdes primiske nævnere; shared-factor betyder fælles faktor uden at den ene nævner går op i den anden. Returnér ét JSON-objekt med objective, values {n1,d1,n2,d2} (positive heltal, d mellem 2 og 12, n<d), visual {kind:"addBars",partsA:d1,filledA:n1,partsB:d2,filledB:n2,theme:"plain"|"chocolate"|"journey"}, title, prompt, input (fraction, number, choice), answer, hint, solution og misconception. Til choice: også options med facit og plausible distraktorer. Spørgsmålet skal indeholde begge brøker skrevet som n1/d1 og n2/d2 og et spørgsmålstegn. Skriv kun de tal, der hører til matematikken. Løsningen skal indeholde facit. chocolate kræver chokolade eller plade i historien; journey kræver rute, rejse, tur eller etape. Ingen SVG-kode, JavaScript eller persondata. Returnér kun JSON.`;
}

function instruction(lesson, variant) {
  if (lesson.id!==lessonId) fail('This authoring contract is currently for fraction addition');
  return `Du skriver JSON til Mathhub. Forfat 12 forskellige opgaver på naturligt dansk ud fra dette faktiske manuskript. Ingen persondata.\nLektion: ${lesson.title}\nLæringsmål: ${lesson.objectives}\nManuskript: ${lesson.manuscript}\nReturnér ét JSON-objekt med nøglen "exercises", et array på 12 elementer i rækkefølge. Position 0-7 er øvelse, 8-9 er begrebsforståelse, 10-11 er selvstændig demonstration uden hints i opgaveteksten. Variér regnearbejde, fællesnævner, omskrivning, rimelighedskontrol og naturlige hverdagshistorier. Variant ${variant} skal bruge nye tal og formuleringer.\nHvert element skal have objective (sum, sumNumerator, commonDenominator, rewriteFirst, estimateOne, findDenominatorError, whySameDenominator), values {n1,d1,n2,d2} med positive heltal, d1 og d2 mellem 2 og 12 og n<d, visual {kind:"addBars",partsA:d1,filledA:n1,partsB:d2,filledB:n2,theme:"plain"|"chocolate"|"journey"}, title, prompt, input (fraction, number, choice), answer, hint, solution, misconception; options kun for choice. Spørgsmålet skal skrive begge brøker som n1/d1 og n2/d2. Løsningen skal indeholde facit præcis som angivet. Temaet chocolate kræver en historie om chokolade eller plader; journey kræver rute, rejse, tur eller etape. Til sum skal facit være summen med mindste fællesnævner uden krav om forkortning. Til sumNumerator skal nævnerne være ens og facit være tællersummen. Til commonDenominator skal facit være mindste fællesnævner. Til rewriteFirst skal facit være første tæller efter omskrivning til mindste fællesnævner. Til estimateOne skal facit være "Mindre end 1", "Præcis 1" eller "Større end 1". Til findDenominatorError skal facit være "Nævnerne blev lagt sammen i stedet for at bruge en fællesnævner"; nævnerne skal være forskellige. Til whySameDenominator skal facit være "Stykkerne har stadig samme størrelse"; nævnerne skal være ens. For choice skal options indeholde facit og plausible distraktorer. Returnér kun JSON. Ingen SVG-kode eller JavaScript.`;
}

module.exports={ lessonId, expected, denominatorProfile, workedSolution, validate, importBatch, importOne, instruction, instructionForSlot };
