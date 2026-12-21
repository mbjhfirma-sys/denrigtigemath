// Local, deterministic demo content grounded in HF-MAT-C-02-02's manuscript.
// It supplies reusable candidates without making paid model calls.
const MODES = ['visualSimplify','divideTogether','extendTogether','missingNumerator','simplifyFully','findFactor','storySimplify','spotMistake','whySame','compareValues','independentSimplify','independentExtend'];
const gcd = (a,b) => b ? gcd(b,a%b) : a;
const fraction = (n,d) => `${n}/${d}`;
const reduced = (n,d) => fraction(n/gcd(n,d),d/gcd(n,d));
const pick = (items,variant) => items[variant % items.length];

function author({ lesson, slot, variant }) {
  const mode = MODES[slot];
  if (!mode) throw new Error('Unknown lesson slot');
  const base = { id:`${lesson.id}-${slot}-${variant}`, lessonId:lesson.id, slot, variant, objective:mode, source:'local-demo', status:'validated', difficulty:slot<4?1:slot<8?2:3,
    hint:'Når du forkorter eller forlænger, skal du ændre både tæller og nævner med den samme faktor.', misconception:'Se på, om både tæller og nævner blev ændret med samme faktor.' };
  let n,d,f,other, draft;
  switch (mode) {
    case 'visualSimplify':
      [n,d]=pick([[2,4],[3,6],[4,8],[6,9],[8,12]],variant);
      draft={title:'Samme farvede område',prompt:`${n} af ${d} lige store dele er farvet. Skriv brøken forkortet helt.`,input:'fraction',answer:reduced(n,d),answerRule:'simplified',values:{n,d},visual:{kind:'fractionBar',parts:d,filled:n},solution:`${fraction(n,d)} = ${reduced(n,d)}. Det farvede areal er det samme, selv om vi samler delene i større stykker.`,hint:`Find et tal, som både ${n} og ${d} kan divideres med.`}; break;
    case 'divideTogether':
      [n,d,f]=pick([[12,18,3],[18,24,2],[20,30,5],[42,56,7]],variant);
      draft={title:'Divider begge tal',prompt:`Divider både tæller og nævner i ${fraction(n,d)} med ${f}. Skriv den brøk, du får i dette trin.`,input:'fraction',answer:fraction(n/f,d/f),answerRule:'exactFraction',values:{n,d,f},visual:{kind:'fractionSymbol',numerator:n,denominator:d},solution:`${n} ÷ ${f} = ${n/f}, og ${d} ÷ ${f} = ${d/f}. Derfor bliver ${fraction(n,d)} til ${fraction(n/f,d/f)}.`,hint:`Divider tæller og nævner hver for sig med ${f}.`}; break;
    case 'extendTogether': case 'independentExtend':
      [n,d,f]=pick([[1,2,3],[2,3,2],[3,4,2],[2,5,2]],variant+slot);
      draft={title:mode==='independentExtend'?'Forlæng selv':'Gør delene mindre',prompt:`Forlæng ${fraction(n,d)} med ${f}. Skriv brøken med nævneren ${d*f}.`,input:'fraction',answer:fraction(n*f,d*f),answerRule:'exactFraction',values:{n,d,f},visual:{kind:'fractionBar',parts:d,filled:n},solution:`Gang begge tal med ${f}: ${n} × ${f} = ${n*f} og ${d} × ${f} = ${d*f}. Så ${fraction(n,d)} = ${fraction(n*f,d*f)}.`,hint:`Gang både ${n} og ${d} med ${f}.`}; break;
    case 'missingNumerator':
      [n,d,f]=pick([[2,3,3],[3,4,2],[2,5,2],[1,2,4]],variant);
      draft={title:'Find det manglende tal',prompt:`${fraction(n,d)} = ?/${d*f}. Hvilket tal skal stå i tælleren?`,input:'number',answer:String(n*f),values:{n,d,f},visual:{kind:'fractionBar',parts:d,filled:n},solution:`Nævneren er ganget med ${f}. Gang derfor også tælleren med ${f}: ${n} × ${f} = ${n*f}.`,hint:`Hvad er ${d*f} divideret med ${d}? Brug samme faktor på tælleren.`}; break;
    case 'simplifyFully': case 'independentSimplify':
      [n,d]=pick([[12,18],[18,24],[42,56],[15,25],[20,30],[28,42]],variant+(mode==='simplifyFully'?1:3));
      draft={title:mode==='independentSimplify'?'Forkort helt selv':'Forkort helt',prompt:`Forkort ${fraction(n,d)} helt, så tæller og nævner ikke længere har en fælles divisor større end 1.`,input:'fraction',answer:reduced(n,d),answerRule:'simplified',values:{n,d},visual:{kind:'fractionSymbol',numerator:n,denominator:d},solution:`Begge tal kan divideres med ${gcd(n,d)}: ${fraction(n,d)} = ${reduced(n,d)}.`,hint:`Find den største fælles divisor for ${n} og ${d}.`}; break;
    case 'findFactor':
      [n,d]=pick([[42,56],[30,45],[24,36],[36,48]],variant);
      f=gcd(n,d);
      draft={title:'Ét trin eller flere?',prompt:`Hvilket største hele tal kan du dividere både ${n} og ${d} med for at forkorte ${fraction(n,d)} helt i ét trin?`,input:'number',answer:String(f),values:{n,d},visual:{kind:'fractionSymbol',numerator:n,denominator:d},solution:`Den største fælles divisor er ${f}. Derfor er ${fraction(n,d)} = ${reduced(n,d)}.`,hint:`Se efter fælles faktorer i ${n} og ${d}.`}; break;
    case 'storySimplify':
      [n,d]=pick([[6,9],[8,12],[4,6]],variant);
      {
        const contexts=[
          {title:'Øveplanen',icon:'study',unit:'øveblokke',prompt:`Lea har løst ${n} af ${d} lige store øveblokke i sin plan. Hvilken brøkdel af øveblokkene har hun løst?`},
          {title:'Træningsplanen',icon:'fitness',unit:'træningspas',prompt:`Mira har gennemført ${n} af ${d} planlagte træningspas denne måned. Hvilken brøkdel af træningspassene har hun gennemført?`},
          {title:'Festivalprogrammet',icon:'music',unit:'koncerter',prompt:`Jonas har hørt ${n} af de ${d} koncerter, han planlagde at høre på festivalen. Hvilken brøkdel af de planlagte koncerter har han hørt?`},
          {title:'Rejseplanen',icon:'travel',unit:'ture',prompt:`Sofie har gennemført ${n} af ${d} planlagte togture i denne måned. Hvilken brøkdel af de planlagte ture har hun gennemført?`}
        ];
        const context=pick(contexts,variant);
        draft={title:context.title,prompt:`${context.prompt} Skriv brøken forkortet helt.`,input:'fraction',answer:reduced(n,d),answerRule:'simplified',values:{n,d},visual:{kind:'iconGrid',parts:d,filled:n,icon:context.icon},solution:`${n} af ${d} ${context.unit} er ${fraction(n,d)} af planen. Forkort begge tal med ${gcd(n,d)}: ${reduced(n,d)}.`,hint:`Start med ${fraction(n,d)}, og find en fælles divisor.`};
      }
      break;
    case 'spotMistake':
      [n,d]=pick([[4,8],[6,9],[8,12]],variant);
      draft={title:'Find fejlen',prompt:`En elev skriver ${fraction(n,d)} = ${fraction(n/2,d)} og siger, at brøken er forkortet med 2. Hvad gik galt?`,input:'choice',answer:'Kun tælleren blev divideret med 2',options:['Kun tælleren blev divideret med 2','Kun nævneren blev divideret med 2','Begge tal blev divideret med 2','Ingen fejl'],values:{n,d},visual:{kind:'compareBars',partsA:d,filledA:n,partsB:d,filledB:n/2},solution:`Kun tælleren blev halveret. Så ændres værdien. For at forkorte med 2 skal både ${n} og ${d} divideres med 2.`,hint:'Sammenlign tælleren og nævneren før og efter lighedstegnet.'}; break;
    case 'whySame':
      [n,d,f]=pick([[1,2,3],[2,3,2],[1,3,3]],variant);
      draft={title:'Hvorfor er værdien den samme?',prompt:`Hvorfor har ${fraction(n,d)} og ${fraction(n*f,d*f)} samme værdi?`,input:'choice',answer:'Begge tal er ganget med samme tal, som ikke er nul',options:['Begge tal er ganget med samme tal, som ikke er nul','Kun tælleren er blevet større','Nævneren bestemmer alene brøkens værdi','Man kan gange med nul og beholde værdien'],values:{n,d,f},visual:{kind:'compareBars',partsA:d,filledA:n,partsB:d*f,filledB:n*f},solution:`Vi deler hver del i ${f} mindre dele. Det farvede areal er uændret, og både tæller og nævner ganges med ${f}.`,hint:'Se på arealet, ikke kun antallet af små dele.'}; break;
    case 'compareValues':
      [n,d,...other]=pick([[1,2,2,4],[2,3,4,6],[1,2,2,6],[3,4,3,8]],variant);
      draft={title:'Samme værdi?',prompt:`Har ${fraction(n,d)} og ${fraction(other[0],other[1])} samme værdi?`,input:'choice',answer:n*other[1]===other[0]*d?'Ja, samme værdi':'Nej, forskellig værdi',options:['Ja, samme værdi','Nej, forskellig værdi'],values:{n,d,n2:other[0],d2:other[1]},visual:{kind:'compareBars',partsA:d,filledA:n,partsB:other[1],filledB:other[0]},solution:n*other[1]===other[0]*d?'Begge modeller har samme farvede areal. Tæller og nævner er ændret med samme faktor.':'De farvede arealer er forskellige. Brøkerne har derfor ikke samme værdi.',hint:'Sammenlign de farvede arealer eller gang på tværs.'}; break;
  }
  return {...base,...draft};
}

function validate(draft, fail) {
  const v=draft.values||{}, visual=draft.visual||{}, mode=draft.objective;
  if (MODES[draft.slot]!==mode || !Number.isInteger(draft.slot)) fail('Invalid second-lesson objective');
  if (![v.n,v.d].every(Number.isInteger) || v.n<1 || v.d<2 || v.n>100 || v.d>100 || v.n>=v.d) fail('Invalid fraction values');
  const f=v.f;
  if (['divideTogether','extendTogether','independentExtend','missingNumerator','whySame'].includes(mode) && (!Number.isInteger(f)||f<2||f>12)) fail('Invalid factor');
  if (mode==='divideTogether' && (v.n%f||v.d%f)) fail('Factor does not divide both values');
  let answer, kind, input, rule;
  switch(mode) {
    case 'visualSimplify': case 'simplifyFully': case 'independentSimplify': case 'storySimplify': answer=reduced(v.n,v.d); input='fraction'; rule='simplified'; kind=mode==='visualSimplify'?'fractionBar':mode==='storySimplify'?'iconGrid':'fractionSymbol'; if(gcd(v.n,v.d)===1) fail('Nothing to simplify'); break;
    case 'divideTogether': answer=fraction(v.n/f,v.d/f); input='fraction'; rule='exactFraction'; kind='fractionSymbol'; break;
    case 'extendTogether': case 'independentExtend': answer=fraction(v.n*f,v.d*f); input='fraction'; rule='exactFraction'; kind='fractionBar'; break;
    case 'missingNumerator': answer=String(v.n*f); input='number'; kind='fractionBar'; break;
    case 'findFactor': answer=String(gcd(v.n,v.d)); input='number'; kind='fractionSymbol'; break;
    case 'spotMistake': answer='Kun tælleren blev divideret med 2'; input='choice'; kind='compareBars'; if(v.n%2) fail('Numerator must be even'); break;
    case 'whySame': answer='Begge tal er ganget med samme tal, som ikke er nul'; input='choice'; kind='compareBars'; break;
    case 'compareValues': if(![v.n2,v.d2].every(Number.isInteger)||v.n2<0||v.d2<2||v.n2>v.d2||v.d2>12) fail('Invalid comparison'); answer=v.n*v.d2===v.n2*v.d?'Ja, samme værdi':'Nej, forskellig værdi'; input='choice'; kind='compareBars'; break;
  }
  if (draft.answer!==answer || draft.input!==input || draft.answerRule!==rule || visual.kind!==kind) fail('Second-lesson answer or visual disagrees with values');
  const matches = kind==='fractionBar'||kind==='iconGrid' ? visual.parts===v.d && visual.filled===v.n : kind==='fractionSymbol' ? visual.numerator===v.n && visual.denominator===v.d : visual.partsA===v.d && visual.filledA===v.n && visual.partsB===(mode==='missingNumerator'?v.d*f:mode==='spotMistake'?v.d:mode==='whySame'?v.d*f:v.d2) && visual.filledB===(mode==='missingNumerator'?0:mode==='spotMistake'?v.n/2:mode==='whySame'?v.n*f:v.n2);
  if (!matches) fail('Visual and answer disagree');
  return draft;
}

module.exports={MODES,author,validate};
