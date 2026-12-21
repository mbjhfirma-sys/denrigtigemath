// Deterministic local fallback. Gemini can later author validated variants for the same slots.
const math=require('./math-expression');
const ids=Array.from({length:5},(_,i)=>`HF-MAT-C-02-0${i+3}`);
const ops=['+','−','×','÷'];
const gcd=(a,b)=>b?gcd(b,a%b):a;
const lcm=(a,b)=>a*b/gcd(a,b);
function author({lesson,slot,variant}) {
  const lessonId=lesson.id, kind=ids.indexOf(lessonId);
  if(kind<0||!Number.isInteger(slot)||slot<0||slot>11||!Number.isInteger(variant)||variant<0) throw Error('Invalid local exercise request');
  const base={id:`${lessonId}-${slot}-${variant}`,lessonId,slot,variant,source:'local-demo',status:'validated',difficulty:slot<4?1:slot<8?2:3};
  if(kind===4) return algebra(base);
  const op=ops[kind];
  let d1=[4,3,5,6,8,7][(slot+variant)%6];
  let d2=kind<2&&[0,6,8].includes(slot)?d1:[4,6,3,8,5,7][(slot+variant*2)%6];
  let n1=1+(slot+variant*2)%(d1-1),n2=1+(slot*2+variant)%(d2-1);
  if(kind===1&&slot===4){d1=8;n1=6+variant%2;d2=[3,4,5,6][variant%4];n2=1+variant%2;}
  const v={n1,d1,n2,d2}, shown=`${n1}/${d1} ${op} ${n2}/${d2}`;
  const result=math.evaluate(shown), value=result.fraction, common=lcm(d1,d2);
  let objective='calculate',input=result.denominator==='1'?'number':'fraction',answer=value,options;
  let title='Regn med brøker',prompt=`Beregn ${shown}. Skriv en brøk, hvis resultatet ikke er et helt tal.`;
  let hint=kind<2?'Find først en fællesnævner.':kind===2?'Gang tæller med tæller og nævner med nævner.':'Vend kun den anden brøk, og gang derefter.';
  let solution=kind<2?`Fællesnævneren er ${common}. ${n1*common/d1}/${common} ${op} ${n2*common/d2}/${common} = ${value}.`:kind===2?`${n1*n2}/${d1*d2} = ${value}.`:`${n1}/${d1} × ${d2}/${n2} = ${value}.`;
  if(slot===2){
    objective='intermediate';input='number';answer=kind<2?String(common):kind===2?String(n1*n2):String(d2);
    title=kind<2?'Find fællesnævneren':kind===2?'Gang tællerne':'Vend den anden brøk';
    prompt=kind<2?`Hvilken mindste fællesnævner bruger du til ${shown}?`:kind===2?`Hvad bliver tælleren i produktet ${shown}?`:`Når du regner ${shown}, hvad bliver tælleren i den omvendte anden brøk?`;
    solution=kind<2?`Både ${d1} og ${d2} går op i ${common}.`:kind===2?`${n1} × ${n2} = ${answer}.`:`Den omvendte af ${n2}/${d2} er ${d2}/${n2}.`;
  }
  if(slot===4){
    title=['To strækninger','Mælk til opskriften','En del af budgettet','Hvor mange portioner?'][kind];
    prompt=[`Du går ${n1}/${d1} km og derefter ${n2}/${d2} km. Hvor langt er det i alt? Regn ${shown}.`,`Du har ${n1}/${d1} liter mælk og bruger ${n2}/${d2} liter. Hvor meget er tilbage? Regn ${shown}.`,`Du bruger ${n1}/${d1} af et budget og derefter ${n2}/${d2} af den del. Hvilken del af hele budgettet er det? Regn ${shown}.`,`Du har ${n1}/${d1} liter og hælder portioner på ${n2}/${d2} liter. Hvor mange portioner svarer det til? Regn ${shown}.`][kind];
  }
  if(slot===5){
    objective='judgeResult';input='choice';answer=value;title='Vurdér resultatet';
    options=[value,math.evaluate(`(${shown}) + 1`).fraction,math.evaluate(`(${shown}) − 1`).fraction];
    prompt=`Hvilket resultat passer til ${shown}? Brug størrelsen på brøkerne til at udelukke de andre svar.`;
    solution=`${hint} Den præcise beregning giver ${value}.`;
  }
  const rules=[
    'Nævnerne skal være ens, før tællerne kan lægges sammen',
    'Nævnerne skal være ens, før tællerne trækkes fra',
    'Gang tæller med tæller og nævner med nævner',
    'Behold første brøk, og gang med den andens omvendte brøk'
  ];
  if([6,8,9].includes(slot)){
    objective=slot===9?'error':'reason';input='choice';
    const pitfalls=['At lægge nævnerne sammen','At trække nævnerne fra hinanden','At finde fællesnævner i stedet for at gange','At vende den første brøk om'];
    options=slot===9?[pitfalls[kind],rules[kind],'At kontrollere resultatet med et overslag']:[rules[kind],'Læg både tællere og nævnere sammen','Vend altid den første brøk'];
    answer=options[0];title=slot===9?'Undgå den typiske fejl':'Forstå regnereglen';
    prompt=slot===9?`Hvilken handling er en fejl, når du regner ${shown}?`:`Hvilken regel passer til regnestykket ${shown}?`;
    solution=`${answer}. Den korrekte beregning giver ${value}.`;
  }
  return {...base,objective,input,answer,options,title,prompt,hint,solution,
    visual:{kind:'operationBars',op,partsA:d1,filledA:n1,partsB:d2,filledB:n2},values:v,
    misconception:`Kontrollér regnereglen for ${op} trin for trin.`};
}
function algebra(base){
  const {slot,variant}=base,a=2+(slot+variant)%4,k=2+(variant+slot)%3;
  let d=3+(slot+variant*2)%5;
  while(gcd(a,d)>1) d++;
  let objective='simplify',input='expression',answer=`${a}x/${d}`,title='Forkort brøken';
  let prompt=`Forkort ${a*k}x/${d*k} helt. Skriv svaret med x.`;
  let visual={kind:'algebraFraction',numerator:`${a*k}x`,denominator:String(d*k)};
  let hint=`Divider både tæller og nævner med ${k}.`;
  let solution=`${a*k}x/${d*k} = ${answer}.`;
  let options;
  if([1,5].includes(slot)){objective='substitute';input='number';answer=String(a);title='Sæt et tal ind';prompt=`Hvad er værdien af ${a*k}x/${d*k}, når x = ${d}?`;solution=`Indsæt x = ${d}: ${a*k} × ${d} / ${d*k} = ${answer}.`;}
  if([3,7].includes(slot)){objective='addLetters';input='expression';answer=`${a*(2*d+1)}x/${d*(d+1)}`;title='Læg algebraiske brøker sammen';prompt=`Beregn ${a}x/${d} + ${a}x/${d+1}. Skriv én brøk.`;visual={kind:'algebraSum',n:a,d};hint=`Brug ${d*(d+1)} som fællesnævner.`;solution=`${a}x/${d} + ${a}x/${d+1} = ${answer}.`;}
  if([4,8].includes(slot)){objective='factor';input='choice';options=['Man må kun forkorte fælles faktorer, ikke enkelte led i en sum','Man kan altid strege x ud','En sum kan forkortes led for led'];answer=options[0];title='Faktorer og led';prompt=`Hvorfor kan man ikke forkorte x væk i (x + ${a})/x?`;visual={kind:'algebraFraction',numerator:`x + ${a}`,denominator:'x'};solution=`${answer}. x må heller ikke være nul.`;}
  if([6,9].includes(slot)){objective='nonzero';input='choice';options=['x må ikke være nul','x skal være positiv','x skal være større end nævneren'];answer=options[0];title='Husk betingelsen';prompt=`Hvilken betingelse gælder, når ${a*k}x/${d*k}x forkortes til ${a}/${d}?`;visual={kind:'algebraFraction',numerator:`${a*k}x`,denominator:`${d*k}x`};solution=`${answer}. Den oprindelige nævner må ikke være nul.`;}
  return {...base,objective,input,answer,options,title,prompt,hint,solution,visual,values:{a,d,k},misconception:'Skeln mellem faktorer og led, og kontrollér nævneren.'};
}
function validate(draft){
  if(!ids.includes(draft?.lessonId)||draft.source!=='local-demo') throw Error('Invalid local exercise');
  const expected=author({lesson:{id:draft.lessonId},slot:draft.slot,variant:draft.variant});
  for(const key of ['id','objective','input','answer','prompt','solution']) if(draft[key]!==expected[key]) throw Error(`Local ${key} disagrees with checked mathematics`);
  if(JSON.stringify(draft.visual)!==JSON.stringify(expected.visual)) throw Error('Local visual disagrees with values');
  return draft;
}
module.exports={ids,author,validate};
