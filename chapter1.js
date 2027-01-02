// Qwen proposes values. The application computes answers and draws trusted diagrams.
const storage = require('./storage');
const math = require('./math-expression');
const roots = require('./roots');
const equations = require('./equations');
const scientific = require('./scientific');
const algebra = require('./algebra');
const algebraIntro = require('./algebra-intro');
const algebraTransform = require('./algebra-transform');
const algebraSubstitute = require('./algebra-substitute');
const linearFoundation = require('./linear-foundation');
const fractionEquations = require('./fraction-equations');
const solutionCheck = require('./solution-check');
const graphEquations = require('./graph-equations');
const casLesson = require('./cas-lesson');
const wordEquations = require('./word-equations');
const areaFormulas = require('./area-formulas');
const formulaApplications = require('./formula-applications');
const percentFoundation = require('./percent-foundation');
const percentageChange = require('./percentage-change');
const percentageAdvanced = require('./percentage-advanced');
const interestFoundation = require('./interest-foundation');
const interestAdvanced = require('./interest-advanced');
const functionIntro = require('./function-intro');
const functionFollowup = require('./function-followup');
const functionCoordinate = require('./function-coordinate');
const functionTable = require('./function-table');
const functionGraph = require('./function-graph');
const linearProperties = require('./linear-properties');
const propertyIds = ['HF-MAT-C-10-02','HF-MAT-C-10-03','HF-MAT-C-10-04'];
const lineTwoPoints = require('./line-two-points');
const linePlot = require('./line-plot');
const plotIds = ['HF-MAT-C-10-11'];
const linearGrowth = require('./linear-growth');
const growthIds = ['HF-MAT-C-10-12'];
const linearZero = require('./linear-zero');
const zeroIds = ['HF-MAT-C-10-13'];
const linearPairs = require('./linear-pairs');
const pairIds = ['HF-MAT-C-10-14'];
const pointOnGraph = require('./point-on-graph');
const pointIds = ['HF-MAT-C-10-15'];
const intersection = require('./line-intersection');
const intersectionIds = ['HF-MAT-C-10-16'];
const contextLinear = require('./context-linear');
const contextIds = ['HF-MAT-C-10-17'];
const compareLinear = require('./compare-linear');
const comparisonIds = ['HF-MAT-C-10-18'];
const exponentialFoundation = require('./exponential-foundation');
const exponentialIds = ['HF-MAT-C-11-01','HF-MAT-C-11-02','HF-MAT-C-11-03','HF-MAT-C-11-04','HF-MAT-C-11-05','HF-MAT-C-11-06','HF-MAT-C-11-07','HF-MAT-C-11-10','HF-MAT-C-11-12','HF-MAT-C-11-09','HF-MAT-C-11-11'];
const twoPointIds = ['HF-MAT-C-10-05','HF-MAT-C-10-06','HF-MAT-C-10-07','HF-MAT-C-10-08','HF-MAT-C-10-09','HF-MAT-C-10-10'];
const polynomial = require('./polynomial');
const ids = require('./qwen-lessons');
const types = {
  'HF-MAT-C-01-01':['classify','compare'],
  'HF-MAT-C-01-02':['compare','calculate'],
  'HF-MAT-C-01-03':['calculate','claim'],
  'HF-MAT-C-01-04':['calculate','compare','claim'],
  'HF-MAT-C-01-05':['calculate','claim'],
  'HF-MAT-C-01-06':['convert','compare'],
  'HF-MAT-C-01-07':['round','compare'],
  'HF-MAT-C-03-01':['powerParts','calculate','claim'],
  'HF-MAT-C-03-02':['powerRule','calculate','claim'],
  'HF-MAT-C-03-03':['reciprocal','calculate','claim'],
  'HF-MAT-C-03-04':['rootExact','rootBounds','rootClaim'],
  'HF-MAT-C-03-05':['rootExact','rootBounds','rootClaim'],
  'HF-MAT-C-03-06':['powerEquation','isolatePower','equationClaim'],
  'HF-MAT-C-03-07':['scientificCoefficient','scientificExponent','scientificValue','scientificClaim'],
  'HF-MAT-C-04-01':['variableRole','variableValue','variableUnknown','variableClaim'],
  'HF-MAT-C-04-02':['expressionForm','expressionPart','expressionValue','expressionClaim'],
  'HF-MAT-C-04-03':['reduceExpression','reducePart','reduceValue','reduceClaim'],
  'HF-MAT-C-04-04':['transformExpression','transformPart','transformValue','transformClaim'],
  'HF-MAT-C-04-05':['transformExpression','transformPart','transformValue','transformClaim'],
  'HF-MAT-C-04-06':['transformExpression','transformPart','transformValue','transformClaim'],
  'HF-MAT-C-04-07':['substituteValue','substituteTerm','substituteClaim'],
  'HF-MAT-C-05-01':['linearParts','linearSolution','linearClaim'],
  'HF-MAT-C-05-02':['linearParts','linearSolution','linearKind'],
  'HF-MAT-C-05-03':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-04':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-05':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-06':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-07':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-08':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-09':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-10':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-11':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-12':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-05-13':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-06-01':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-06-02':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-06-03':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-06-04':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-06-05':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-06-06':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-01':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-02':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-03':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-04':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-05':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-06':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-07':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-08':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-09':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-07-10':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-01':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-02':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-03':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-04':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-05':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-06':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-07':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-08':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-09':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-08-10':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-09-01':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-09-02':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-09-03':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-09-04':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-09-05':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-09-06':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-09-07':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-01':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-02':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-03':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-04':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-05':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-06':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-07':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-08':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-09':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-10':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-11':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-12':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-13':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-14':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-15':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-16':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-17':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-10-18':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-01':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-02':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-03':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-04':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-05':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-06':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-07':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-10':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-12':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-09':['linearBalance','linearSolution','linearClaim'],
  'HF-MAT-C-11-11':['linearBalance','linearSolution','linearClaim']
};
const independentType = {
  'HF-MAT-C-01-01':'classify','HF-MAT-C-01-02':'calculate',
  'HF-MAT-C-01-03':'calculate','HF-MAT-C-01-04':'calculate',
  'HF-MAT-C-01-05':'calculate','HF-MAT-C-01-06':'convert',
  'HF-MAT-C-01-07':'round','HF-MAT-C-03-01':'calculate',
  'HF-MAT-C-03-02':'powerRule','HF-MAT-C-03-03':'calculate',
  'HF-MAT-C-03-04':'rootExact','HF-MAT-C-03-05':'rootExact',
  'HF-MAT-C-03-06':'powerEquation','HF-MAT-C-03-07':'scientificValue',
  'HF-MAT-C-04-01':'variableUnknown',
  'HF-MAT-C-04-02':'expressionForm','HF-MAT-C-04-03':'reduceExpression',
  'HF-MAT-C-04-04':'transformExpression','HF-MAT-C-04-05':'transformExpression','HF-MAT-C-04-06':'transformExpression',
  'HF-MAT-C-04-07':'substituteValue',
  'HF-MAT-C-05-01':'linearSolution','HF-MAT-C-05-02':'linearSolution','HF-MAT-C-05-03':'linearBalance',
  'HF-MAT-C-05-04':'linearSolution','HF-MAT-C-05-05':'linearSolution','HF-MAT-C-05-06':'linearSolution','HF-MAT-C-05-07':'linearSolution','HF-MAT-C-05-08':'linearSolution','HF-MAT-C-05-09':'linearSolution','HF-MAT-C-05-10':'linearClaim','HF-MAT-C-05-11':'linearSolution','HF-MAT-C-05-12':'linearSolution','HF-MAT-C-05-13':'linearSolution','HF-MAT-C-06-01':'linearSolution','HF-MAT-C-06-02':'linearSolution','HF-MAT-C-06-03':'linearSolution','HF-MAT-C-06-04':'linearSolution','HF-MAT-C-06-05':'linearSolution','HF-MAT-C-06-06':'linearSolution','HF-MAT-C-07-01':'linearSolution','HF-MAT-C-07-02':'linearSolution','HF-MAT-C-07-03':'linearSolution','HF-MAT-C-07-04':'linearSolution','HF-MAT-C-07-05':'linearSolution','HF-MAT-C-07-06':'linearSolution','HF-MAT-C-07-07':'linearSolution','HF-MAT-C-07-08':'linearSolution','HF-MAT-C-07-09':'linearSolution','HF-MAT-C-07-10':'linearSolution','HF-MAT-C-08-01':'linearSolution','HF-MAT-C-08-02':'linearSolution','HF-MAT-C-08-03':'linearSolution','HF-MAT-C-08-04':'linearSolution','HF-MAT-C-08-05':'linearSolution','HF-MAT-C-08-06':'linearSolution','HF-MAT-C-08-07':'linearSolution','HF-MAT-C-08-08':'linearSolution','HF-MAT-C-08-09':'linearSolution','HF-MAT-C-08-10':'linearSolution','HF-MAT-C-09-01':'linearSolution','HF-MAT-C-09-02':'linearSolution','HF-MAT-C-09-03':'linearSolution','HF-MAT-C-09-04':'linearSolution','HF-MAT-C-09-05':'linearSolution','HF-MAT-C-09-06':'linearSolution','HF-MAT-C-09-07':'linearSolution','HF-MAT-C-10-01':'linearSolution','HF-MAT-C-10-02':'linearSolution','HF-MAT-C-10-03':'linearSolution','HF-MAT-C-10-04':'linearSolution','HF-MAT-C-10-05':'linearSolution','HF-MAT-C-10-06':'linearSolution','HF-MAT-C-10-07':'linearSolution','HF-MAT-C-10-08':'linearSolution','HF-MAT-C-10-09':'linearSolution','HF-MAT-C-10-10':'linearSolution','HF-MAT-C-10-11':'linearSolution','HF-MAT-C-10-12':'linearSolution','HF-MAT-C-10-13':'linearSolution','HF-MAT-C-10-14':'linearSolution','HF-MAT-C-10-15':'linearSolution','HF-MAT-C-10-16':'linearSolution','HF-MAT-C-10-17':'linearSolution','HF-MAT-C-10-18':'linearSolution','HF-MAT-C-11-01':'linearSolution','HF-MAT-C-11-02':'linearSolution','HF-MAT-C-11-03':'linearSolution','HF-MAT-C-11-04':'linearSolution','HF-MAT-C-11-05':'linearSolution','HF-MAT-C-11-06':'linearSolution','HF-MAT-C-11-07':'linearSolution','HF-MAT-C-11-10':'linearSolution','HF-MAT-C-11-12':'linearSolution','HF-MAT-C-11-09':'linearSolution','HF-MAT-C-11-11':'linearSolution'
};
const typeExamples = {
  classify:{type:'classify',title:'Vælg talmængde',values:{value:'√2'}},
  compare:{type:'compare',title:'Sammenlign tal',values:{left:'-2',right:'3'}},
  calculate:{type:'calculate',title:'Beregn udtrykket',values:{expression:'2+3*4'}},
  claim:{type:'claim',title:'Kontrollér en påstand',values:{expression:'2+3*4',claim:'20'}},
  convert:{type:'convert',title:'Skift talform',values:{numerator:1,denominator:4,target:'percent'}},
  round:{type:'round',title:'Afrund tallet',values:{value:'7,468',places:2}},
  powerParts:{type:'powerParts',title:'Undersøg potensen',values:{base:2,exponent:3,target:'value'}},
  powerRule:{type:'powerRule',title:'Brug potensreglen',values:{base:2,exponentA:2,exponentB:3,operation:'multiply',target:'exponent'}},
  reciprocal:{type:'reciprocal',title:'Find den reciprokke værdi',values:{base:2,exponent:-3,target:'denominator'}},
  rootExact:{type:'rootExact',title:'Beregn roden',values:{degree:2,radicand:25}},
  rootBounds:{type:'rootBounds',title:'Indkreds roden',values:{degree:2,radicand:20,target:'lower'}},
  rootClaim:{type:'rootClaim',title:'Kontrollér en rod',values:{degree:2,radicand:25,claim:-5}},
  powerEquation:{type:'powerEquation',title:'Løs potensligningen',values:{degree:2,coefficient:2,offset:3,radicand:16,target:'positive'}},
  isolatePower:{type:'isolatePower',title:'Isolér potensen',values:{degree:2,coefficient:2,offset:3,radicand:16}},
  equationClaim:{type:'equationClaim',title:'Kontrollér løsningen',values:{degree:2,coefficient:2,offset:3,radicand:16,claim:-4}},
  scientificCoefficient:{type:'scientificCoefficient',title:'Find tallet foran tierpotensen',values:{mantissa:'3,6',exponent:6}},
  scientificExponent:{type:'scientificExponent',title:'Find eksponenten',values:{mantissa:'3,6',exponent:6}},
  scientificValue:{type:'scientificValue',title:'Skriv som decimaltal',values:{mantissa:'7,2',exponent:-4}},
  scientificClaim:{type:'scientificClaim',title:'Kontrollér tierpotensen',values:{mantissa:'7,2',exponent:-4,claimExponent:4}},
  variableRole:{type:'variableRole',title:'Find bogstavets rolle',values:{price:12,fee:20,trips:4,target:'variable'}},
  variableValue:{type:'variableValue',title:'Beregn prisen',values:{price:12,fee:20,trips:4}},
  variableUnknown:{type:'variableUnknown',title:'Find antallet af ture',values:{price:12,fee:20,trips:4}},
  variableClaim:{type:'variableClaim',title:'Kontrollér prisen',values:{price:12,fee:20,trips:4,claim:68}},
  expressionForm:{type:'expressionForm',title:'Skriv et udtryk',values:{bags:3,loose:5,inside:4}},
  expressionPart:{type:'expressionPart',title:'Find et led',values:{bags:3,loose:5,inside:4,target:'coefficient'}},
  expressionValue:{type:'expressionValue',title:'Beregn værdien',values:{bags:3,loose:5,inside:4}},
  expressionClaim:{type:'expressionClaim',title:'Kontrollér udtrykket',values:{bags:3,loose:5,inside:4,claim:17}},
  reduceExpression:{type:'reduceExpression',title:'Saml ens led',values:{first:4,second:2,loose:7,change:-3,inside:2}},
  reducePart:{type:'reducePart',title:'Find leddet',values:{first:4,second:2,loose:7,change:-3,inside:2,target:'coefficient'}},
  reduceValue:{type:'reduceValue',title:'Beregn værdien',values:{first:4,second:2,loose:7,change:-3,inside:2}},
  reduceClaim:{type:'reduceClaim',title:'Kontrollér reduktionen',values:{first:4,second:2,loose:7,change:-3,inside:2,claimCoefficient:6,claimConstant:4}},
  transformExpression:{type:'transformExpression',title:'Gang ind i parentesen',values:{factor:3,coefficient:1,constant:2}},
  transformPart:{type:'transformPart',title:'Find et led',values:{factor:3,coefficient:1,constant:2,target:'x'}},
  transformValue:{type:'transformValue',title:'Beregn værdien',values:{factor:3,coefficient:1,constant:2,at:4}},
  transformClaim:{type:'transformClaim',title:'Kontrollér omskrivningen',values:{factor:3,coefficient:1,constant:2,claimX:3,claimConstant:6}},
  substituteValue:{type:'substituteValue',title:'Indsæt tallet',values:{square:2,linear:3,constant:-4,at:-2}},
  substituteTerm:{type:'substituteTerm',title:'Beregn et led',values:{square:2,linear:3,constant:-4,at:-2,target:'square'}},
  substituteClaim:{type:'substituteClaim',title:'Kontrollér indsættelsen',values:{square:2,linear:3,constant:-4,at:-2,claim:-2}},
  linearParts:{type:'linearParts',title:'Læs ligningen',values:{a:3,b:2,root:4,target:'a'}},
  linearSolution:{type:'linearSolution',title:'Find den ubekendte',values:{a:3,b:2,root:4}},
  linearClaim:{type:'linearClaim',title:'Kontrollér løsningen',values:{a:3,b:2,root:4,claim:4}},
  linearKind:{type:'linearKind',title:'Genkend ligningen',values:{a:3,b:2,root:4,degree:1}},
  linearBalance:{type:'linearBalance',title:'Bevar balancen',values:{a:3,b:2,root:4,operation:'subtract',amount:2}}
};
const pending = new Map();
const PLAN_VERSION = 5;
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
function reasonParts(lessonId,base) {
  const v=base.values;
  if(lessonId.startsWith('HF-MAT-C-06-')&&base.objective==='linearClaim') {
    const correct=explanation(base);
    if(lessonId==='HF-MAT-C-06-05') return {prompt:'Hvordan kontrollerer du elevens radius?',options:[correct,'Den negative radius er også en fysisk længde.','Man tager kun kvadratroden af A og ignorerer π.'],answer:correct};
    if(lessonId==='HF-MAT-C-06-06') return {prompt:'Hvordan kontrollerer du det resterende areal?',options:[correct,'Læg arbejdet til startarealet.','Arealet pr. time skal ikke ganges med antallet af timer.'],answer:correct};
    return lessonId.endsWith('03')||lessonId.endsWith('04')?{prompt:'Hvordan kontrollerer du elevens højde?',options:[correct,'Arealet og højden har altid samme talværdi.','Enheden er kvadratmeter eller kvadratcentimeter, fordi højden er en længde.'],answer:correct}:{prompt:'Hvordan kontrollerer du elevens areal?',options:[correct,'Læg sidelængderne sammen og skriv enheden som en længde.','Brug kun den længste side og ignorer højden.'],answer:correct};
  }
  if(lessonId.startsWith('HF-MAT-C-07-')&&base.objective==='linearClaim') {
    const correct=explanation(base);
    return {prompt:'Hvordan kontrollerer du elevens procentregning?',options:[correct,'Byt delen og helheden om.','Brug procenttallet direkte uden at dividere med 100.'],answer:correct};
  }
  if(lessonId.startsWith('HF-MAT-C-09-')&&base.objective==='linearClaim') {
    const correct=explanation(base);
    if(lessonId==='HF-MAT-C-09-07') return {prompt:'Hvordan kontrollerer du et punkt på grafen?',options:[correct,'Byt x og y om, når punktet placeres.','Forbind altid beregnede punkter med en ret linje.'],answer:correct};
    if(lessonId==='HF-MAT-C-09-06') return {prompt:'Hvordan kontrollerer du tabellens værdi?',options:[correct,'Læs kun rækken med x-værdier; den anden række behøves ikke.','Brug samme ændring i y-rækken for alle slags funktioner.'],answer:correct};
    if(lessonId==='HF-MAT-C-09-05') return {prompt:'Hvordan kontrollerer du funktionsværdien?',options:[correct,'Læg inputtallet direkte til konstanten uden at gange eller opløfte.','Hvis input er negativt, er en potens altid negativ.'],answer:correct};
    if(lessonId==='HF-MAT-C-09-04') return {prompt:'Hvordan kontrollerer du punktets koordinater?',options:[correct,'Skriv altid den lodrette koordinat først.','Et punkt på en akse kan ikke have koordinaten 0.'],answer:correct};
    if(lessonId==='HF-MAT-C-09-02') return {prompt:'Hvordan kontrollerer du den afhængige variabel?',options:[correct,'Byt input og output om uden at følge modellen.','Det samlede beløb er altid lig prisen pr. enhed.'],answer:correct};
    if(lessonId==='HF-MAT-C-09-03') return {prompt:'Hvordan kontrollerer du funktionsværdien?',options:[correct,'Læs f(x) som f ganget med x.','Brug en anden funktions regel end den, der står i opgaven.'],answer:correct};
    if(lessonId==='HF-MAT-C-09-01') return {prompt:'Hvordan kontrollerer du maskinens output?',options:[correct,'Byt input og output om uden at bruge reglen.','Et output må aldrig forekomme for to forskellige input.'],answer:correct};
  }
  if(exponentialIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return lessonId.endsWith('04')?{prompt:'Hvordan bestemmer du grafens retning ud fra a?',options:[correct,'En positiv begyndelsesværdi gør altid grafen voksende.','Grafen er konstant, når a er 0.'],answer:correct}:lessonId.endsWith('05')?{prompt:'Hvordan finder du procentændringen ud fra a?',options:[correct,'Gang a direkte med 100 for at få ændringen i procent.','Træk 100 fra a uden at omregne til procent.'],answer:correct}:lessonId.endsWith('11')?{prompt:'Hvordan finder og kontrollerer du hele forskriften?',options:[correct,'Brug y₂/y₁ som b og vælg a frit.','Find kun a; begyndelsesværdien er altid det første punkts y-værdi.'],answer:correct}:lessonId.endsWith('09')?{prompt:'Hvordan finder du a fra to punkter?',options:[correct,'Brug altid y₂/y₁ direkte som faktor pr. enhed.','Træk y-værdierne fra hinanden og divider med x-afstanden.'],answer:correct}:lessonId.endsWith('12')?{prompt:'Hvordan beregner du den samlede procentændring?',options:[correct,'Gang den årlige procent direkte med antal trin.','Brug a opløftet i antal trin uden at trække 1 fra.'],answer:correct}:lessonId.endsWith('10')?{prompt:'Hvordan finder du begyndelsesværdien ud fra et kendt punkt?',options:[correct,'Gang den kendte funktionsværdi med a opløftet i x.','Træk a fra den kendte funktionsværdi én gang.'],answer:correct}:lessonId.endsWith('07')?{prompt:'Hvordan genkender du eksponentiel udvikling i en værditabel?',options:[correct,'Se kun på forskellene mellem naboværdierne.','Divider værdier uden at kontrollere afstanden mellem x-værdierne.'],answer:correct}:lessonId.endsWith('06')?{prompt:'Hvordan finder du f(x) fra forskriften?',options:[correct,'Gang eksponenten med begyndelsesværdien og læg a til.','Beregn kun a opløftet i x og glem begyndelsesværdien.'],answer:correct}:{prompt:'Hvorfor giver gentagen procentvis ændring en eksponentiel model?',options:[correct,'Den samme kroneværdi lægges til ved hvert trin.','Fremskrivningsfaktoren skal lægges til i stedet for at ganges på.'],answer:correct};}
  if(comparisonIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan finder du den billigste aftale ved et bestemt forbrug?',options:[correct,'Den laveste startpris er altid billigst.','Den laveste pris pr. enhed er altid billigst.'],answer:correct};}
  if(contextIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan kontrollerer du prisen i modellen?',options:[correct,'Gang også startprisen med antallet af enheder.','Brug kun prisen pr. enhed og ignorer startprisen.'],answer:correct};}
  if(intersectionIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan undersøger du antallet af fælles punkter?',options:[correct,'To linjer med samme hældning har altid ét skæringspunkt.','Man skal kun undersøge deres begyndelsesværdier.'],answer:correct};}
  if(pointIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan undersøger du præcist, om punktet ligger på grafen?',options:[correct,'Indsæt punktets y-koordinat i stedet for x.','Afgør det alene ved at se på figuren.'],answer:correct};}
  if(pairIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan afgør du, om linjerne er parallelle eller sammenfaldende?',options:[correct,'Det er nok, at begge hældninger er positive.','Det er nok, at begge grafer skærer y-aksen.'],answer:correct};}
  if(zeroIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan kontrollerer du et nulpunkt?',options:[correct,'Indsæt 0 for x i stedet for det foreslåede tal.','Et negativt x kan ikke være et nulpunkt.'],answer:correct};}
  if(growthIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvorfor er tilvæksten den samme, uanset b?',options:[correct,'Begyndelsesværdien b er altid nul.','Man skal lægge de to funktionsværdier sammen.'],answer:correct};}
  if(plotIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan kontrollerer du et punkt på grafen?',options:[correct,'Byt x og y om, og tegn derefter en buet kurve.','Sæt altid y lig med b, uanset hvilken x-værdi punktet har.'],answer:correct};}
  if(twoPointIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan kontrollerer du linjens parametre?',options:[correct,'Byt kun de to y-værdier om i tælleren.','Brug et punkt uden at kontrollere, om det ligger på linjen.'],answer:correct};}
  if(propertyIds.includes(lessonId)&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan kontrollerer du den lineære egenskab?',options:[correct,'Byt hældning og begyndelsesværdi om.','Se kun på fortegnet for b for at afgøre retningen.'],answer:correct};}
  if(lessonId==='HF-MAT-C-10-01'&&base.objective==='linearClaim') {const correct=explanation(base);return {prompt:'Hvordan kontrollerer du den lineære model?',options:[correct,'Startprisen er altid nul.','Gang begyndelsesværdien med x i stedet for ændringen pr. enhed.'],answer:correct};}
  if(lessonId.startsWith('HF-MAT-C-08-')&&base.objective==='linearClaim') {
    const correct=explanation(base);
    if(lessonId==='HF-MAT-C-08-10') return {prompt:'Hvordan kontrollerer du, hvornår B overhaler A?',options:[correct,'Den konto med den største startkapital er altid størst.','Rund en skæring til nærmeste heltal uden at sammenligne de faktiske terminer.'],answer:correct};
    if(lessonId==='HF-MAT-C-08-09') return {prompt:'Hvordan kontrollerer du den negative rente?',options:[correct,'Træk det samme antal kroner fra kapitalen hvert år.','Brug en faktor over 1, når renten er negativ.'],answer:correct};
    if(lessonId==='HF-MAT-C-08-08') return {prompt:'Hvordan kontrollerer du omregningen af renten?',options:[correct,'Gang den månedlige rente med 12 i begge retninger.','Divider den årlige faktor med 12 for at få en månedsfaktor.'],answer:correct};
    if(lessonId==='HF-MAT-C-08-07') return {prompt:'Hvordan kontrollerer du elevens antal terminer?',options:[correct,'Afrund altid logaritmens resultat til nærmeste heltal uden at kontrollere kapitalen.','Gang målbeløbet med antallet af terminer.'],answer:correct};
    if(lessonId==='HF-MAT-C-08-06') return {prompt:'Hvordan kontrollerer du elevens rente pr. år?',options:[correct,'Divider den samlede procentændring direkte med antal år.','Tag n-te rod af slutkapitalen alene uden at dividere med startkapitalen.'],answer:correct};
    return {prompt:'Hvordan kontrollerer du elevens renteberegning?',options:[correct,'Beregn altid renten af den oprindelige kapital.','Læg renteprocenten direkte til kronebeløbet.'],answer:correct};
  }
  if (['linearClaim','linearKind'].includes(base.objective)) {
    const correct=explanation(base);
    return {prompt:base.objective==='linearKind'?'Hvordan afgør du, om ligningen er af første grad?':'Hvordan kontrollerer du, om elevens tal løser ligningen?',
      options:[correct,'Man kan afgøre det alene ved at se på tallet på højresiden.','Lighedstegnet betyder, at man altid kan vælge et vilkårligt tal for x.'],answer:correct};
  }
  if (['variableClaim','expressionClaim','reduceClaim','transformClaim','substituteClaim'].includes(base.objective)) {
    const correct=explanation(base);
    const prompt=base.objective==='variableClaim'?'Hvordan kontrollerer du elevens pris for busturene?':base.objective==='expressionClaim'?'Hvordan kontrollerer du værdien af det algebraiske udtryk?':base.objective==='reduceClaim'?'Hvordan kontrollerer du reduktionen af ens led?':base.objective==='substituteClaim'?'Hvordan kontrollerer du indsættelsen af et negativt tal?':'Hvordan kontrollerer du omskrivningen af parenteserne?';
    return {prompt,options:[correct,'Man lægger alle tal og bogstaver sammen som om de var ens led.','Det er nok at se på ét af leddene; resten behøver ikke kontrolleres.'],answer:correct};
  }
  if (base.objective==='rootClaim') {
    const correct=explanation(base);
    return {prompt:`Hvorfor er påstanden om ${v.degree===2?'kvadratroden':v.degree===3?'kubikroden':'fjerderoden'} af ${shown(v.radicand)} ${base.answer==='Ja'?'rigtig':'forkert'}?`,
      options:[correct,'Rodtegnet betyder altid, at tallet under roden divideres med rodens orden.','Alle rødder har både en positiv og en negativ værdi.'],answer:correct};
  }
  if (base.objective==='equationClaim'||base.objective==='scientificClaim') {
    const correct=explanation(base);
    return {prompt:base.objective==='equationClaim'?'Hvordan kontrollerer du elevens løsning i den oprindelige ligning?':'Hvordan kontrollerer du elevens videnskabelige notation?',
      options:[correct,'Man kan nøjes med at se på fortegnet og behøver ikke indsætte eller beregne værdien.','Alle forslag med en potens er rigtige, hvis tallet foran potensen er større end nul.'],answer:correct};
  }
  if (base.objective==='compare') {
    const left=shown(v.left),right=shown(v.right),relation=base.answer;
    const prompt=`Hvorfor gælder ${left} ${relation} ${right}?`;
    const correct=explanation(base);
    const options=relation==='='?[correct,'Tallene er lige store, fordi de står på samme side af nul.','Alle brøker og decimaltal har altid samme værdi.']:
      [correct,'Tallet, der står først i opgaven, er altid størst.','Man sammenligner kun tallenes fortegn og behøver ikke deres værdi.'];
    return {prompt,options,answer:correct};
  }
  if (base.objective==='calculate'&&lessonId==='HF-MAT-C-01-02') {
    const match=String(v.expression).replace(/\s/g,'').match(/^(-?\d{1,2})([+-])(-?\d{1,2})$/);
    if (!match) fail('Tallinjeopgaven kræver en enkel addition eller subtraktion');
    const start=Number(match[1]),delta=(match[2]==='+'?1:-1)*Number(match[3]),steps=Math.abs(delta);
    if (!steps) fail('Tallinjebevægelsen skal have mindst ét skridt');
    const direction=delta>0?'højre':'venstre',other=delta>0?'venstre':'højre';
    const prompt=`Hvilken bevægelse på tallinjen svarer til ${shown(v.expression)}?`;
    const correct=`Start ved ${shown(start)} og gå ${steps} skridt mod ${direction}.`;
    return {prompt,options:[correct,`Start ved ${shown(start)} og gå ${steps} skridt mod ${other}.`,`Start ved ${shown(base.answer)} og gå ${steps} skridt mod ${direction}.`],answer:correct};
  }
  if (base.objective==='claim') {
    const expression=shown(v.expression),actual=math.evaluate(v.expression).fraction;
    const prompt=`En elev skriver ${expression} = ${shown(v.claim)}. Hvilken kontrol er korrekt?`;
    const option=result=>`${expression} = ${shown(result)}, så påstanden er ${math.equivalent(result,v.claim)?'rigtig':'forkert'}.`;
    const correct=option(actual);
    return {prompt,options:[correct,option(math.evaluate(`(${actual})+1`).fraction),option(math.evaluate(`(${actual})-1`).fraction)],answer:correct};
  }
  fail('Ingen begrundelsesopgave kan dannes af denne opgave');
}
function composePowerRule(v) {
  const {base,exponentA,exponentB,operation,target}=v;
  if (!Number.isInteger(base)||base<2||base>4||!Number.isInteger(exponentA)||exponentA<1||exponentA>4||!Number.isInteger(exponentB)||exponentB<1||exponentB>3||!['multiply','divide','nested'].includes(operation)||!['exponent','value'].includes(target)) fail('Invalid power rule');
  const exponent=operation==='multiply'?exponentA+exponentB:operation==='divide'?exponentA-exponentB:exponentA*exponentB;
  if (exponent<1||exponent>6||base**exponent>10000) fail('Power rule outside lesson range');
  const expression=operation==='multiply'?`${base}^${exponentA} × ${base}^${exponentB}`:operation==='divide'?`${base}^${exponentA} ÷ ${base}^${exponentB}`:`(${base}^${exponentA})^${exponentB}`;
  const rule=operation==='multiply'? `${exponentA} + ${exponentB}` : operation==='divide'? `${exponentA} − ${exponentB}` : `${exponentA} × ${exponentB}`;
  const verb=operation==='multiply'?'læg eksponenterne sammen':operation==='divide'?'træk eksponenterne fra hinanden':'gang eksponenterne';
  return {prompt:target==='exponent'?`Hvilken eksponent får grundtallet ${base}, når du omskriver ${expression} til én potens?`:`Beregn ${expression}.`,
    answer:String(target==='exponent'?exponent:base**exponent),input:'number',
    visual:{kind:'powerRule',base,exponentA,exponentB,operation},
    hint:`Grundtallet er det samme i begge potenser. Du skal ${verb}.`,
    solution:`${expression} = ${base}^${exponent} = ${base**exponent}. Eksponenten findes ved ${rule}.`};
}
function composeReciprocal(v) {
  const {base,exponent,target}=v;
  if (!Number.isInteger(base)||base<2||base>6||!Number.isInteger(exponent)||exponent>0||exponent< -3||!['value','denominator'].includes(target)||(exponent===0&&target==='denominator')) fail('Invalid reciprocal');
  const denominator=base**-exponent;
  return {prompt:target==='denominator'?`Hvilket tal er nævneren, når ${base}^${exponent} skrives som en brøk med tælleren 1?`:`Beregn ${base}^${exponent}.`,
    answer:target==='denominator'?String(denominator):exponent===0?'1':`1/${denominator}`,
    input:target==='value'&&exponent<0?'fraction':'number',
    visual:{kind:'reciprocal',base,exponent},
    hint:exponent===0?'Et grundtal forskelligt fra nul opløftet i nulte er 1.':'En negativ eksponent betyder den reciprokke værdi af den tilsvarende positive potens.',
    solution:exponent===0?`${base}^0 = 1, fordi ${base}^1 ÷ ${base}^1 = 1.`:`${base}^${exponent} = 1/${base}^${-exponent} = 1/${denominator}.`};
}
function compose(lessonId, raw, slot, variant) {
  if (!ids.includes(lessonId)||!Number.isInteger(slot)||slot<0||slot>11||!Number.isInteger(variant)||variant<0||variant>10000) fail('Invalid lesson exercise');
  const type=raw?.type, v=raw?.values||{}, title=String(raw?.title||'').trim();
  if (!(types[lessonId].includes(type)||(type==='reason'&&[8,9].includes(slot)))||title.length<3||title.length>70||/[<>]/.test(title)||(slot>=10&&type==='claim')) fail('Invalid activity');
  let prompt,answer,input,answerRule,options,visual,hint,solution;
  if (type==='reason') {
    if (!['compare','calculate','claim','rootClaim','equationClaim','scientificClaim','variableClaim','expressionClaim','reduceClaim','transformClaim','substituteClaim','linearClaim','linearKind'].includes(v.baseType)||!v.baseValues||typeof v.baseValues!=='object') fail('Invalid reasoning source');
    const base=compose(lessonId,{type:v.baseType,title:'Matematisk grundopgave',values:{...v.baseValues}},slot,variant);
    v.baseValues=base.values;
    ({prompt,answer,options}=reasonParts(lessonId,base));
    input='choice';visual=base.visual;hint='Undersøg først, hvad tallene eller regneudtrykket faktisk betyder.';solution=explanation(base);
  } else if (type==='powerParts') {
    const {base,exponent,target}=v;
    if (!Number.isInteger(base)||base<2||base>6||!Number.isInteger(exponent)||exponent<2||exponent>4||!['base','exponent','value'].includes(target)) fail('Invalid power model');
    visual={kind:'powerModel',base,exponent};input='number';
    answer=String(target==='base'?base:target==='exponent'?exponent:base**exponent);
    prompt=target==='base'?`Hvad er grundtallet i ${base}^${exponent}?`:target==='exponent'?`Hvad er eksponenten i ${base}^${exponent}?`:`Beregn ${base}^${exponent}.`;
    hint='Grundtallet er tallet, der ganges med sig selv. Eksponenten fortæller hvor mange faktorer der er.';
    solution=`${base}^${exponent} betyder ${Array(exponent).fill(base).join(' × ')} = ${base**exponent}. Grundtallet er ${base}, og eksponenten er ${exponent}.`;
  } else if (type==='powerRule') {
    ({prompt,answer,input,visual,hint,solution}=composePowerRule(v));
  } else if (type==='reciprocal') {
    ({prompt,answer,input,visual,hint,solution}=composeReciprocal(v));
  } else if (['rootExact','rootBounds','rootClaim'].includes(type)) {
    ({prompt,answer,input,options,visual,hint,solution}=roots.compose(lessonId,type,v));
  } else if (['powerEquation','isolatePower','equationClaim'].includes(type)) {
    ({prompt,answer,input,options,visual,hint,solution}=equations.compose(type,v));
  } else if (['scientificCoefficient','scientificExponent','scientificValue','scientificClaim'].includes(type)) {
    ({prompt,answer,input,options,visual,hint,solution}=scientific.compose(type,v));
  } else if (['variableRole','variableValue','variableUnknown','variableClaim'].includes(type)) {
    ({prompt,answer,input,options,visual,hint,solution}=algebra.compose(type,v));
  } else if (['expressionForm','expressionPart','expressionValue','expressionClaim','reduceExpression','reducePart','reduceValue','reduceClaim'].includes(type)) {
    ({prompt,answer,input,answerRule,options,visual,hint,solution}=algebraIntro.compose(lessonId,type,v));
  } else if (['transformExpression','transformPart','transformValue','transformClaim'].includes(type)) {
    ({prompt,answer,input,answerRule,options,visual,hint,solution}=algebraTransform.compose(lessonId,type,v));
  } else if (['substituteValue','substituteTerm','substituteClaim'].includes(type)) {
    ({prompt,answer,input,options,visual,hint,solution}=algebraSubstitute.compose(type,v));
  } else if (['linearParts','linearSolution','linearClaim','linearKind','linearBalance'].includes(type)) {
    ({prompt,answer,input,answerRule,options,visual,hint,solution}=lessonId==='HF-MAT-C-09-01'?functionIntro.compose(type,v):lessonId==='HF-MAT-C-09-02'?functionFollowup.composeVariables(type,v):lessonId==='HF-MAT-C-09-03'?functionFollowup.composeNotation(type,v):lessonId==='HF-MAT-C-09-04'?functionCoordinate.compose(type,v):lessonId==='HF-MAT-C-09-05'?functionFollowup.composeValue(type,v):lessonId==='HF-MAT-C-09-06'?functionTable.compose(type,v):['HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(lessonId)?functionGraph.compose(lessonId,type,v):propertyIds.includes(lessonId)?linearProperties.compose(lessonId,type,v):twoPointIds.includes(lessonId)?lineTwoPoints.compose(lessonId,type,v):plotIds.includes(lessonId)?linePlot.compose(type,v):growthIds.includes(lessonId)?linearGrowth.compose(type,v):zeroIds.includes(lessonId)?linearZero.compose(type,v):pairIds.includes(lessonId)?linearPairs.compose(lessonId,type,v):pointIds.includes(lessonId)?pointOnGraph.compose(type,v):intersectionIds.includes(lessonId)?intersection.compose(type,v):contextIds.includes(lessonId)?contextLinear.compose(type,v):comparisonIds.includes(lessonId)?compareLinear.compose(type,v):exponentialIds.includes(lessonId)?exponentialFoundation.compose(lessonId,type,v):lessonId==='HF-MAT-C-08-08'?interestAdvanced.composeMonthly(type,v):lessonId==='HF-MAT-C-08-09'?interestAdvanced.composeNegative(type,v):lessonId==='HF-MAT-C-08-10'?interestAdvanced.composeComparison(type,v):lessonId.startsWith('HF-MAT-C-08-')?interestFoundation.compose(lessonId,type,v):lessonId.startsWith('HF-MAT-C-07-')?(Number(lessonId.slice(-2))<=4?percentFoundation.compose(lessonId,type,v):Number(lessonId.slice(-2))<=7?percentageChange.compose(lessonId,type,v):percentageAdvanced.compose(lessonId,type,v)):lessonId==='HF-MAT-C-05-09'?fractionEquations.compose(type,v):lessonId==='HF-MAT-C-05-10'?solutionCheck.compose(type,v):lessonId==='HF-MAT-C-05-11'?graphEquations.compose(type,v):lessonId==='HF-MAT-C-05-12'?casLesson.compose(type,v):lessonId==='HF-MAT-C-05-13'?wordEquations.compose(type,v):lessonId==='HF-MAT-C-06-05'?formulaApplications.circle(type,v):lessonId==='HF-MAT-C-06-06'?formulaApplications.remaining(type,v):['HF-MAT-C-06-03','HF-MAT-C-06-04'].includes(lessonId)?areaFormulas.composeInverse(type,v):lessonId.startsWith('HF-MAT-C-06-')?areaFormulas.compose(type,v):linearFoundation.compose(lessonId,type,v));
  } else if (type==='classify') {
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
    const normalized=expression.replace(/\s/g,'').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
    if (lessonId==='HF-MAT-C-03-02'&&!(/^([2-5])\^[1-4][*/][2-5]\^[1-4]$/.test(normalized)||/^\([2-5]\^[1-4]\)\^[1-3]$/.test(normalized)||/^\([2-6][*/][2-6]\)\^[2-3]$/.test(normalized)||(type==='claim'&&/^\([2-6]\+[2-6]\)\^[2-3]$/.test(normalized)))) fail('Potensudtrykket følger ikke potensreglerne i manuskriptet');
    if (lessonId==='HF-MAT-C-03-03'&&!/^(?:[2-6]|\(-[2-6]\))\^(?:0|-[1-3])$/.test(normalized)) fail('Nulte eller negative eksponenter kræves');
    if (!/^[\d\s()+\-*/^.,×÷−]{3,48}$/.test(expression)||!/[+\-*/^×÷−]/.test(expression)) fail('Invalid expression');
    const result=valueOf(expression).result;visual={kind:'expressionCard',expression};
    hint=lessonId==='HF-MAT-C-03-02'?'Undersøg, om grundtallene er ens, eller om hele parentesen opløftes i en potens.':lessonId==='HF-MAT-C-03-03'?'Et ikke-nul grundtal i nulte giver 1. En negativ eksponent betyder den reciprokke værdi.':'Brug regnerækkefølgen: parenteser, potenser, gange og division, så plus og minus.';
    if (type==='calculate') {
      answer=result.fraction;input=result.denominator==='1'?'number':'fraction';
      prompt=`Beregn ${shown(expression)}.`;solution=`${shown(expression)} = ${shown(answer)}.`;
    } else {
      const claim=String(v.claim||'');
      if (!/^-?\d{1,4}(?:[.,]\d{1,4}|\/\d{1,4})?$/.test(claim)) fail('Invalid claim');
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
  return {id:`${lessonId}-${slot}-${variant}`,lessonId,slot,variant,source:'ai',status:'validated',model:'qwen3.8-flash',objective:type,values:v,title,prompt,answer,input,answerRule,options,visual,hint,solution,misconception:hint,difficulty:slot<4?1:slot<8?2:3};
}
function validate(draft) {
  const expected=compose(draft?.lessonId,{type:draft?.objective,title:draft?.title,values:draft?.values},draft?.slot,draft?.variant);
  for (const key of ['id','prompt','answer','input','solution']) if (draft[key]!==expected[key]) fail(`Chapter exercise ${key} disagrees with checked mathematics`);
  if (JSON.stringify(draft.visual)!==JSON.stringify(expected.visual)) fail('Chapter diagram disagrees with values');
  if (draft.answerRule!==expected.answerRule) fail('Chapter answer rule disagrees with checked mathematics');
  return draft;
}
function studentTitle(exercise) {
  if(exercise.lessonId==='HF-MAT-C-05-08'&&exercise.objective==='linearBalance') return 'Gang ind i parentesen';
  if(exercise.lessonId==='HF-MAT-C-05-09'&&exercise.objective==='linearBalance') return 'Fjern brøkerne';
  if(exercise.lessonId==='HF-MAT-C-05-10') return {linearBalance:'Beregn venstresiden',linearSolution:'Beregn højresiden',linearClaim:'Kontrollér løsningen'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-05-11') return {linearBalance:'Find y-værdien',linearSolution:'Aflæs x-koordinaten',linearClaim:'Undersøg graferne'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-05-12') return {linearBalance:'Skriv CAS-kommandoen',linearSolution:'Læs løsningerne',linearClaim:'Kontrollér CAS-svaret'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-05-13') return {linearBalance:'Opstil ligningen',linearSolution:'Find og fortolk x',linearClaim:'Kontrollér tekstsvaret'}[exercise.objective]||exercise.title;
  if(['HF-MAT-C-06-03','HF-MAT-C-06-04'].includes(exercise.lessonId)) return {linearBalance:'Isolér højden',linearSolution:'Beregn højden',linearClaim:'Kontrollér højden'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-06-05') return {linearBalance:'Isolér radius',linearSolution:'Beregn radius',linearClaim:'Kontrollér radius'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-06-06') return {linearBalance:'Forstå arbejdsformlen',linearSolution:'Beregn resten',linearClaim:'Kontrollér restarealet'}[exercise.objective]||exercise.title;
  if(exercise.lessonId.startsWith('HF-MAT-C-06-')) return {linearBalance:'Forstå formlen',linearSolution:'Beregn arealet',linearClaim:'Kontrollér arealet'}[exercise.objective]||exercise.title;
  if(exercise.lessonId.startsWith('HF-MAT-C-07-')) return {linearBalance:'Forstå procenten',linearSolution:'Beregn procentopgaven',linearClaim:'Kontrollér svaret'}[exercise.objective]||exercise.title;
  if(exponentialIds.includes(exercise.lessonId)) return (exercise.lessonId.endsWith('05')?{linearBalance:'Forstå sammenhængen',linearSolution:'Omregn faktor og vækstrate',linearClaim:'Kontrollér procentændringen'}:{linearBalance:'Forstå udviklingen',linearSolution:'Beregn udviklingen',linearClaim:'Kontrollér en påstand'})[exercise.objective]||exercise.title;
  if(comparisonIds.includes(exercise.lessonId)) return {linearBalance:'Forstå priserne',linearSolution:'Beregn og sammenlign',linearClaim:'Vælg den billigste'}[exercise.objective]||exercise.title;
  if(contextIds.includes(exercise.lessonId)) return {linearBalance:'Forstå modellen',linearSolution:'Opstil og brug modellen',linearClaim:'Kontrollér en pris'}[exercise.objective]||exercise.title;
  if(intersectionIds.includes(exercise.lessonId)) return {linearBalance:'Forstå skæringen',linearSolution:'Beregn koordinaten',linearClaim:'Undersøg graferne'}[exercise.objective]||exercise.title;
  if(pointIds.includes(exercise.lessonId)) return {linearBalance:'Forstå punktprøven',linearSolution:'Beregn og sammenlign',linearClaim:'Undersøg punktet'}[exercise.objective]||exercise.title;
  if(pairIds.includes(exercise.lessonId)) return {linearBalance:'Forstå linjerne',linearSolution:'Beregn den parallelle linje',linearClaim:'Sammenlign linjerne'}[exercise.objective]||exercise.title;
  if(zeroIds.includes(exercise.lessonId)) return {linearBalance:'Forstå nulpunktet',linearSolution:'Find nulpunktet',linearClaim:'Kontrollér nulpunktet'}[exercise.objective]||exercise.title;
  if(growthIds.includes(exercise.lessonId)) return {linearBalance:'Forstå tilvæksten',linearSolution:'Beregn ændringen',linearClaim:'Kontrollér tilvæksten'}[exercise.objective]||exercise.title;
  if(plotIds.includes(exercise.lessonId)) return {linearBalance:'Forstå grafen',linearSolution:'Placér punktet',linearClaim:'Kontrollér punktet'}[exercise.objective]||exercise.title;
  if(twoPointIds.includes(exercise.lessonId)) return {linearBalance:'Forstå punkterne',linearSolution:['09','10'].some(n=>exercise.lessonId.endsWith(n))?'Bestem forskriften':'Beregn linjen',linearClaim:'Kontrollér linjen'}[exercise.objective]||exercise.title;
  if(propertyIds.includes(exercise.lessonId)) return {linearBalance:'Forstå linjen',linearSolution:'Beregn egenskaben',linearClaim:'Kontrollér egenskaben'}[exercise.objective]||exercise.title;
  if(['HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(exercise.lessonId)) return {linearBalance:'Forstå grafen',linearSolution:'Beregn punktet',linearClaim:'Kontrollér punktet'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-09-06') return {linearBalance:'Læs værditabellen',linearSolution:'Udfyld tabellen',linearClaim:'Kontrollér tabellen'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-09-05') return {linearBalance:'Indsæt input',linearSolution:'Beregn værdien',linearClaim:'Kontrollér værdien'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-09-04') return {linearBalance:'Forstå akserne',linearSolution:'Aflæs koordinaten',linearClaim:'Kontrollér punktet'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-09-02') return {linearBalance:'Vælg variablen',linearSolution:'Beregn output',linearClaim:'Kontrollér output'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-09-03') return {linearBalance:'Læs notationen',linearSolution:'Beregn funktionsværdien',linearClaim:'Kontrollér funktionsværdien'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-09-01') return {linearBalance:'Forstå funktionen',linearSolution:'Beregn output',linearClaim:'Kontrollér output'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-08-10') return {linearBalance:'Opstil modellerne',linearSolution:'Find overhalingen',linearClaim:'Kontrollér terminen'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-08-09') return {linearBalance:'Forstå negativ rente',linearSolution:'Beregn faldet',linearClaim:'Kontrollér faldet'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-08-08') return {linearBalance:'Forstå renten',linearSolution:'Omregn renten',linearClaim:'Kontrollér renten'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-08-07') return {linearBalance:'Forstå antallet af terminer',linearSolution:'Find første termin',linearClaim:'Kontrollér terminen'}[exercise.objective]||exercise.title;
  if(exercise.lessonId==='HF-MAT-C-08-06') return {linearBalance:'Find faktoren',linearSolution:'Beregn renten',linearClaim:'Kontrollér renten'}[exercise.objective]||exercise.title;
  if(exercise.lessonId.startsWith('HF-MAT-C-08-')) return {linearBalance:'Forstå renten',linearSolution:'Beregn kapitalen',linearClaim:'Kontrollér beløbet'}[exercise.objective]||exercise.title;
  return {
    classify:'Find talmængden',
    compare:'Sammenlign tallene',
    calculate:'Beregn udtrykket',
    claim:'Kontrollér påstanden',
    convert:'Skift talform',
    round:'Afrund tallet',
    powerParts:'Undersøg potensen',
    powerRule:'Brug potensreglen',
    reciprocal:'Find den reciprokke værdi',
    rootExact:'Beregn roden',
    rootBounds:'Indkreds roden',
    rootClaim:'Kontrollér roden',
    powerEquation:'Løs potensligningen',
    isolatePower:'Isolér potensen',
    equationClaim:'Kontrollér løsningen',
    scientificCoefficient:'Find koefficienten',
    scientificExponent:'Find eksponenten',
    scientificValue:'Skriv som decimaltal',
    scientificClaim:'Kontrollér tierpotensen',
    variableRole:'Find bogstavets rolle',
    variableValue:'Beregn prisen',
    variableUnknown:'Find antallet af ture',
    variableClaim:'Kontrollér prisen',
    expressionForm:'Skriv et udtryk',expressionPart:'Find udtrykkets dele',expressionValue:'Beregn værdien',expressionClaim:'Kontrollér værdien',
    reduceExpression:'Saml ens led',reducePart:'Find et led',reduceValue:'Beregn værdien',reduceClaim:'Kontrollér reduktionen',
    transformExpression:'Omskriv parenteserne',transformPart:'Find et led',transformValue:'Beregn værdien',transformClaim:'Kontrollér omskrivningen',
    substituteValue:'Indsæt tallet',substituteTerm:'Beregn et led',substituteClaim:'Kontrollér indsættelsen',
    linearParts:'Læs ligningen',linearSolution:'Find den ubekendte',linearClaim:'Kontrollér løsningen',linearKind:'Genkend ligningen',linearBalance:'Bevar balancen',
    reason:'Forstå metoden'
  }[exercise.objective]||exercise.title;
}
function studentVisual(exercise) {
  if (contextIds.includes(exercise.lessonId)&&exercise.objective==='linearSolution'&&['reverse','expression'].includes(exercise.values?.mode)) return {...exercise.visual,hideCount:true};
  if (comparisonIds.includes(exercise.lessonId)&&exercise.objective==='linearSolution'&&exercise.values?.mode==='breakEven') return {...exercise.visual,hideXTicks:true};
  if (exercise.lessonId==='HF-MAT-C-03-01'&&['calculate','claim'].includes(exercise.objective)) {
    const match=String(exercise.values?.expression||'').replace(/\s/g,'').match(/^([2-6])\^([2-4])$/);
    if (match) return {kind:'powerModel',base:Number(match[1]),exponent:Number(match[2])};
  }
  return exercise.visual;
}
function studentPrompt(exercise) {
  if(exercise.lessonId==='HF-MAT-C-11-05'&&exercise.values?.rate<0) {
    const percent=String(Math.abs(exercise.values.rate)).replace('.',',');
    return exercise.prompt.replace(`En værdi ændres med −${percent} % pr. trin.`,`En værdi falder med ${percent} % pr. trin.`);
  }
  if(exercise.lessonId==='HF-MAT-C-11-01'&&exercise.objective==='linearSolution'&&exercise.values?.rate<0) {
    const percent=Math.abs(exercise.values.rate);
    if(exercise.values.mode==='linear') return exercise.prompt.replace(`læg −${percent} % af STARTVÆRDIEN til`,`træk ${percent} % af STARTVÆRDIEN fra`);
    if(exercise.values.mode==='exponential') return exercise.prompt.replace(`Brug −${percent} % af den AKTUELLE værdi`,`Træk ${percent} % af den AKTUELLE værdi fra`);
  }
  return exercise.prompt;
}
function explanation(exercise) {
  const v=exercise.values||{}, answer=exercise.answer;
  if (exercise.objective==='reason') {
    const base=compose(exercise.lessonId,{type:v.baseType,title:'Matematisk grundopgave',values:{...v.baseValues}},exercise.slot,exercise.variant);
    const reason=reasonParts(exercise.lessonId,base).answer;
    return v.baseType==='calculate'?`${reason} Du ender ved ${shown(base.answer)}.`:reason;
  }
  if (exercise.objective==='powerRule') return exercise.solution;
  if (exercise.objective==='reciprocal') return exercise.solution;
  if (['rootExact','rootBounds','rootClaim'].includes(exercise.objective)) return exercise.solution;
  if (['powerEquation','isolatePower','equationClaim','scientificCoefficient','scientificExponent','scientificValue','scientificClaim','variableRole','variableValue','variableUnknown','variableClaim','expressionForm','expressionPart','expressionValue','expressionClaim','reduceExpression','reducePart','reduceValue','reduceClaim','transformExpression','transformPart','transformValue','transformClaim','substituteValue','substituteTerm','substituteClaim','linearParts','linearSolution','linearClaim','linearKind','linearBalance'].includes(exercise.objective)) return exercise.solution;
  if (exercise.objective==='powerParts') return `${v.base}^${v.exponent} betyder ${Array(v.exponent).fill(v.base).join(' × ')} = ${v.base**v.exponent}. Grundtallet er ${v.base}; eksponenten er ${v.exponent}.`;
  if (exercise.objective==='classify') {
    const value=shown(v.value);
    if (answer==='Naturligt tal') return `${value} er et positivt heltal. Naturlige tal er den mindste passende talmængde.`;
    if (answer==='Helt tal') return `${value} er et helt tal, men ikke et positivt naturligt tal. Det hører derfor først til de hele tal.`;
    if (answer==='Rationalt tal') return `${value} kan skrives som en brøk mellem hele tal. Derfor er den mindste passende talmængde de rationale tal.`;
    return `${value} kan ikke skrives som en brøk mellem hele tal. Det er irrationalt og hører til de reelle tal.`;
  }
  if (exercise.objective==='compare') {
    const format=value=>Number.isInteger(value)?String(value).replace('-','−'):value.toLocaleString('da-DK',{maximumFractionDigits:3});
    const left=shown(v.left),right=shown(v.right),a=format(comparisonNumber(v.left)),b=format(comparisonNumber(v.right));
    return answer==='='?`Begge tal har værdien ${a} og er lige store. Derfor er ${left} = ${right}.`:`Værdierne er ${a} og ${b}. På tallinjen ligger det mindste tal til venstre: ${left} ${answer} ${right}.`;
  }
  if (exercise.objective==='calculate') {
    const expression=shown(v.expression);
    if (exercise.lessonId==='HF-MAT-C-03-03') {
      const match=String(v.expression).replace(/−/g,'-').replace(/\s/g,'').match(/^(\(-[2-6]\)|[2-6])\^(-[1-3]|0)$/);
      if (match) {
        const base=Number(match[1].replace(/[()]/g,'')),exponent=Number(match[2]);
        return exponent===0?`${expression} = 1. Når eksponenten er nul, er værdien 1 for alle grundtal forskelligt fra nul.`:`${expression} = 1/(${base<0?`(${base})`:base}^${-exponent}) = ${shown(answer)}. Den negative eksponent giver en reciprok værdi; grundtallets fortegn afgør resultatets fortegn.`;
      }
    }
    if (exercise.lessonId==='HF-MAT-C-03-02') {
      const normalized=String(v.expression).replace(/\s/g,'').replace(/[×·]/g,'*').replace(/÷/g,'/');
      const match=normalized.match(/^\(([2-6])([*/])([2-6])\)\^([2-3])$/);
      if (match) {
        const [,a,operation,b,power]=match;
        return `Opløft hver faktor ${operation==='/'?'i tæller og nævner':'i produktet'}: ${expression} = ${a}^${power} ${operation==='/'?'÷':'×'} ${b}^${power} = ${shown(answer)}.`;
      }
    }
    const sign=/-\s*\(\s*-/.test(v.expression)?' At trække et negativt tal fra svarer til at lægge det positive tal til.':'';
    return `Regn parenteser og potenser før gange og division, og til sidst plus og minus.${sign} ${expression} = ${shown(answer)}.`;
  }
  if (exercise.objective==='claim') {
    const result=math.evaluate(v.expression).fraction;
    if (exercise.lessonId==='HF-MAT-C-03-02'&&/\+/.test(v.expression)) return `En potens kan ikke fordeles over addition. ${shown(v.expression)} = ${shown(result)}. Påstanden om ${shown(v.claim)} er ${answer.toLowerCase()}.`;
    if (exercise.lessonId==='HF-MAT-C-03-03'&&/\^[-−]/.test(v.expression)) return `En negativ eksponent betyder reciprok værdi. ${shown(v.expression)} = ${shown(result)}. Påstanden om ${shown(v.claim)} er ${answer.toLowerCase()}.`;
    return `${shown(v.expression)} = ${shown(result)}. Påstanden siger ${shown(v.claim)}, så svaret er ${answer.toLowerCase()}.`;
  }
  if (exercise.objective==='convert') {
    const fraction=`${v.numerator}/${v.denominator}`,decimal=math.evaluate(fraction).decimal;
    return v.target==='percent'?`${fraction} = ${decimal}. Gang decimaltallet med 100: ${answer} %.`:`Brøkstregen betyder division: ${v.numerator} ÷ ${v.denominator} = ${answer}.`;
  }
  if (exercise.objective==='round') {
    const digits=String(v.value).replace('.',',').split(',')[1]||'';
    const next=digits[v.places];
    return `Cifferet lige efter den ønskede plads er ${next}. ${Number(next)>=5?'Rund det sidste beholdte ciffer op.':'Behold det sidste ciffer.'} Derfor er ${v.value} ≈ ${answer}.`;
  }
  return exercise.solution;
}
function wrongFeedback(exercise,written) {
  const v=exercise.values||{}, answer=String(written).trim();
  if(exponentialIds.includes(exercise.lessonId)&&exercise.objective==='linearSolution') {
    const n=Number(answer.replace(',','.'));
    if(Number.isFinite(n)) {
      const near=value=>Math.abs(n-Number(value))<1e-8;
      if(exercise.lessonId.endsWith('01')&&v.mode==='exponential'&&near(exponentialFoundation.linear(v.b,v.rate,v.x))) return 'Du har brugt det samme beløb ved hvert trin. Beregn i stedet procenten af den nye værdi for hvert trin.';
      if(exercise.lessonId.endsWith('01')&&v.mode==='difference'&&(near(exponentialFoundation.exponential(v.b,v.rate,v.x))||near(exponentialFoundation.linear(v.b,v.rate,v.x)))) return 'Du har fundet én af værdierne. Træk den lineære værdi fra den eksponentielle værdi.';
      if(exercise.lessonId.endsWith('02')&&v.mode==='factor'&&near(v.rate/100)) return 'Du har fundet vækstraten som decimaltal. Læg 1 til for at få fremskrivningsfaktoren.';
      if(exercise.lessonId.endsWith('02')&&v.mode==='value'&&near(exponentialFoundation.linear(v.b,v.rate,v.x))) return 'Det er den lineære beregning. Gang den aktuelle værdi med samme faktor ved hvert trin.';
      if(exercise.lessonId.endsWith('03')&&near(exponentialFoundation.exponential(v.b,v.rate,v.mode==='fromOne'?1:v.x))) return 'Du har skrevet den kendte funktionsværdi. Divider med fremskrivningsfaktoren opløftet i antallet af trin for at finde b.';
      if(exercise.lessonId.endsWith('04')&&v.mode==='change'&&near(exponentialFoundation.exponential(v.b,v.rate,v.x))) return 'Du har beregnet f(x). Opgaven spørger efter ændringen, så træk f(0) fra.';
      if(exercise.lessonId.endsWith('04')&&['first','later'].includes(v.mode)&&near(v.b)) return 'Du har skrevet begyndelsesværdien f(0). Gang med fremskrivningsfaktoren for hvert trin.';
      if(exercise.lessonId.endsWith('05')&&v.mode==='factor'&&near(v.rate/100)) return 'Du har fundet r som decimaltal. Læg 1 til for at få a.';
      if(exercise.lessonId.endsWith('05')&&v.mode==='rate'&&near(1+v.rate/100)) return 'Du har skrevet a. Træk 1 fra for at finde r.';
      if(exercise.lessonId.endsWith('05')&&v.mode==='percent'&&near(v.rate/100)) return 'Du har fundet r som decimaltal. Gang med 100 for at skrive ændringen i procent.';
      if(exercise.lessonId.endsWith('06')&&v.mode==='value'&&near(exponentialFoundation.exponential(1,v.rate,v.x))) return 'Du har beregnet potensen a^x. Gang også med begyndelsesværdien b for at finde f(x).';
      if(exercise.lessonId.endsWith('06')&&v.mode==='change'&&near(exponentialFoundation.exponential(v.b,v.rate,v.x))) return 'Du har fundet f(x). Træk begyndelsesværdien f(0) fra for at få ændringen.';
      if(exercise.lessonId.endsWith('06')&&v.mode==='first'&&near(v.b)) return 'Du har skrevet begyndelsesværdien. Gang én gang med fremskrivningsfaktoren.';
    }
  }
  if(exercise.lessonId==='HF-MAT-C-09-01'&&exercise.objective==='linearSolution'&&Number(answer.replace(',','.'))===v.x) return `Det er inputtallet. Sæt ${v.x} ind i funktionsreglen for at beregne outputtet f(${v.x}).`;
  if(exercise.lessonId==='HF-MAT-C-08-08'&&exercise.objective==='linearSolution') {
    const n=Number(answer.replace(',','.'));
    if(Number.isFinite(n)&&v.mode==='toAnnual'&&Math.abs(n-v.rate*12)<0.02) return 'Du har ganget den månedlige rente med 12. Brug den månedlige fremskrivningsfaktor opløftet i 12 og træk 1 fra.';
    if(Number.isFinite(n)&&v.mode==='toMonthly'&&Math.abs(n-v.rate/12)<0.02) return 'Du har divideret den årlige procent med 12. Tag i stedet 12.-roden af den årlige faktor og træk 1 fra.';
  }
  if(exercise.lessonId==='HF-MAT-C-08-10'&&exercise.objective==='linearSolution') {
    const n=Number(answer.replace(',','.')),correct=interestAdvanced.crossing(v);
    if(n===correct-1) return 'På denne termin er konto A stadig størst. Sammenlign begge konti efter endnu en hel rentetilskrivning.';
    if(n===correct+1) return 'Konto B havde allerede overhalet A på den foregående termin. Find den første termin, hvor B er større.';
  }
  if(exercise.lessonId?.startsWith('HF-MAT-C-08-')&&exercise.objective==='linearSolution') {
    const n=Number(answer.replace(',','.'));
    if(Number.isFinite(n)) {
      const firstInterest=v.principal*v.rate/100;
      if(exercise.lessonId.endsWith('07')) {
        if(n===v.years-1) return 'Det er én termin for tidligt. Beregn kapitalen efter den termin og sammenlign med målbeløbet.';
        if(n===v.years+1) return 'Målet var allerede nået ved den foregående termin. Find den første hele termin, som opfylder kravet.';
      }
      if(exercise.lessonId.endsWith('06')) {
        const total=(interestFoundation.capitalCents(v.principal,v.rate,v.years)/100/v.principal-1)*100;
        if(Math.abs(n-total)<0.02) return `Det er ændringen over alle ${v.years} år. Find først faktoren pr. år med den positive ${v.years===2?'kvadrat':'kubik'}rod af K/K₀.`;
        if(Math.abs(n-total/v.years)<0.02) return `Den samlede procentændring kan ikke deles ligeligt mellem årene ved rentes rente. Tag ${v.years===2?'kvadrat':'kubik'}roden af K/K₀, og træk derefter 1 fra.`;
      }
      if(exercise.lessonId.endsWith('01')&&v.mode==='interest'&&n===v.principal+firstInterest) return `Det er kapitalen efter første år. Opgaven spørger efter renten alene: ${v.principal} × ${v.rate}/100.`;
      if(exercise.lessonId.endsWith('01')&&v.mode==='capital'&&n===firstInterest) return `Det er renten efter første år. Læg den til startkapitalen for at få slutkapitalen.`;
      if(exercise.lessonId.endsWith('05')&&n===interestFoundation.capitalCents(v.principal,v.rate,v.years)/100) return `Det er slutkapitalen. Divider med hele fremskrivningsfaktoren for at finde beløbet ved begyndelsen.`;
      if(!exercise.lessonId.endsWith('01')&&n===v.principal+v.years*firstInterest) return `Du har lagt samme rentebeløb til hvert år. Ved rentes rente beregnes renten af den nye kapital efter hver termin.`;
    }
  }
  if(exercise.lessonId?.startsWith('HF-MAT-C-07-')&&exercise.objective==='linearSolution') {
    const n=Number(answer.replace(',','.'));
    if(Number.isFinite(n)) {
      if(exercise.lessonId.endsWith('01')) {
        if(v.mode==='toDecimal'&&n===v.percent) return `Du har skrevet procenttallet. Divider ${v.percent} med 100 for at få decimaltallet.`;
        if(v.mode==='toPercent'&&n===v.percent/100) return `Du har skrevet decimaltallet. Gang med 100 for at få procenttallet.`;
      }
      if(exercise.lessonId.endsWith('02')&&n===v.whole*(100-v.percent)/100) return `Det er prisen efter ${v.percent} % rabat. Opgaven spørger efter selve procentdelen: gang hele prisen med ${v.percent}/100.`;
      if(exercise.lessonId.endsWith('03')&&n===v.whole/(v.whole*v.percent/100)*100) return `Du har byttet del og helhed om. Divider antallet i delen med alle elever, og gang med 100.`;
      if(exercise.lessonId.endsWith('04')&&n===v.whole*(100-v.percent)/100) return `Det er den betalte pris. Find startprisen ved at dividere den betalte pris med ${(100-v.percent)/100}.`;
      if(exercise.lessonId.endsWith('05')&&n===v.change) return `Du har skrevet procenttallet. Divider ${v.change} med 100 for at få vækstraten.`;
      if(exercise.lessonId.endsWith('06')&&n===v.change/100) return `Du har fundet vækstraten. Læg 1 til for at få fremskrivningsfaktoren.`;
      if(exercise.lessonId.endsWith('07')&&n===v.base*v.change/100) return `Du har fundet ændringen i kroner. Læg den til begyndelsesprisen for at få slutprisen.`;
      if(exercise.lessonId.endsWith('08')&&n===-v.change) return `Fortegnet er vendt. Træk startprisen fra slutprisen, og divider med startprisen.`;
      if(exercise.lessonId.endsWith('09')&&n===v.base*(100+v.first+v.second)/100) return `Den anden procentændring skal beregnes af værdien efter den første. Gang med de to fremskrivningsfaktorer i rækkefølge.`;
      if(exercise.lessonId.endsWith('10')) {const points=v.after-v.before,relative=Math.round(points/v.before*10000)/100;if(v.mode==='points'&&n===relative) return `Du har beregnet den relative ændring i procent. Procentpoint er blot ${v.after} − ${v.before}.`;if(v.mode==='relative'&&n===points) return `Du har fundet procentpoint. Divider forskellen med startandelen ${v.before} %, og gang med 100.`;}
    }
  }
  if (exercise.objective==='reason') return `Se på tallene og metoden én gang til: ${explanation(exercise)}`;
  if (exercise.objective==='classify') {
    if (exercise.answer==='Helt tal'&&answer==='Naturligt tal') return `Naturlige tal er positive hele tal. ${shown(v.value)} er ikke positivt, så vælg hele tal.`;
    if (exercise.answer==='Rationalt tal'&&answer==='Irrationalt tal') return `${shown(v.value)} kan skrives som en brøk mellem hele tal. Det gør tallet rationalt.`;
    if (exercise.answer==='Irrationalt tal'&&answer==='Rationalt tal') return `${shown(v.value)} er ikke en brøk mellem hele tal. Se på forskellen mellem rationale og irrationale tal.`;
    return `Se på tallets egenskaber, og vælg den mindste passende mængde: ${explanation(exercise)}`;
  }
  if (exercise.objective==='compare') return answer==='='&&exercise.answer!=='='?`Tallene har ikke samme værdi. ${explanation(exercise)}`:explanation(exercise);
  if (exercise.objective==='convert') {
    try {
      const decimal=math.evaluate(`${v.numerator}/${v.denominator}`).fraction;
      if (v.target==='percent'&&math.equivalent(answer,decimal)) return `Du har fundet decimaltallet. Gang med 100 for at få procent: ${explanation(exercise)}`;
      if (v.target==='decimal'&&math.equivalent(answer,`100*(${decimal})`)) return `Du har fundet procenttallet. Divider med 100 for at få decimaltallet: ${explanation(exercise)}`;
    } catch { /* The submitted number was already checked; use the standard explanation. */ }
  }
  return explanation(exercise);
}
async function request(instruction,limit) {
  const key=process.env.qwen_apikey||process.env.QWEN_API_KEY||process.env.DASHSCOPE_API_KEY;
  if (!key) fail('Qwen-nøglen er ikke tilgængelig. Gemte opgaver virker stadig.');
  const {callModel,outputText}=require('./ai_author');
  const response=await callModel(key,process.env.QWEN_MODEL||'qwen3.8-flash',instruction,'qwen',limit,{maxCalls:Number(process.env.MATHHUB_CHAPTER_MAX_CALLS_PER_DAY||24),maxTokens:Number(process.env.MATHHUB_CHAPTER_MAX_TOKENS_PER_DAY||120000),timeoutMs:90000,thinking:false});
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
  const last=seen.length?await storage.exercise(seen[seen.length-1]):null;
  const retryType=last?.lessonId===lessonId&&last.slot===slot?last.objective:null;
  const sameDetail=item=>{
    if (retryType==='round') return item.values.places===last.values.places;
    if (['rootExact','rootBounds','rootClaim'].includes(retryType)) return item.values.degree===last.values.degree&&(retryType!=='rootBounds'||item.values.target===last.values.target)&&(retryType!=='rootClaim'||(item.values.radicand<0&&item.values.degree%2===0)===(last.values.radicand<0&&last.values.degree%2===0));
    if (['powerEquation','isolatePower','equationClaim'].includes(retryType)) return item.values.degree===last.values.degree&&(retryType!=='powerEquation'||item.values.target===last.values.target)&&(retryType!=='equationClaim'||(item.values.degree===2&&item.values.radicand<0)===(last.values.degree===2&&last.values.radicand<0));
    if (retryType?.startsWith('scientific')) return Math.sign(item.values.exponent)===Math.sign(last.values.exponent);
    if (retryType==='variableRole') return item.values.target===last.values.target;
    if (retryType==='variableClaim') return item.answer===last.answer;
    if (['expressionPart','reducePart'].includes(retryType)) return item.values.target===last.values.target;
    if (['expressionClaim','reduceClaim'].includes(retryType)) return item.answer===last.answer;
    if (retryType==='transformPart') return item.values.target===last.values.target;
    if (retryType==='transformClaim') return item.answer===last.answer;
    if (retryType==='substituteTerm') return item.values.target===last.values.target&&Math.sign(item.values.at)===Math.sign(last.values.at);
    if (retryType==='substituteClaim') return item.answer===last.answer&&Math.sign(item.values.at)===Math.sign(last.values.at);
    if (retryType==='substituteValue') return Math.sign(item.values.at)===Math.sign(last.values.at);
    if (retryType==='linearParts') return item.values.target===last.values.target;
    if (lessonId.startsWith('HF-MAT-C-07-')&&retryType?.startsWith('linear')) {const index=Number(lessonId.slice(-2));return (retryType==='linearBalance'?item.values.target===last.values.target:retryType==='linearSolution'?item.values.mode===last.values.mode:item.answer===last.answer)&&(index<5||index>8||Math.sign(item.values.change)===Math.sign(last.values.change))&&(index!==9||Math.sign(item.values.first)===Math.sign(last.values.first)&&Math.sign(item.values.second)===Math.sign(last.values.second))&&(index!==10||Math.sign(item.values.after-item.values.before)===Math.sign(last.values.after-last.values.before));}
    if (exponentialIds.includes(lessonId)&&retryType?.startsWith('linear')) return Math.sign(item.values.rate)===Math.sign(last.values.rate)&&(lessonId!=='HF-MAT-C-11-05'||(Math.abs(item.values.rate)<5)===(Math.abs(last.values.rate)<5))&&item.values.x===last.values.x&&(retryType!=='linearBalance'||item.values.target===last.values.target)&&(retryType!=='linearSolution'||item.values.mode===last.values.mode)&&(retryType!=='linearClaim'||item.answer===last.answer);
    if (comparisonIds.includes(lessonId)&&retryType?.startsWith('linear')) return item.values.context===last.values.context&&(retryType!=='linearBalance'||item.values.target===last.values.target)&&(retryType!=='linearSolution'||item.values.mode===last.values.mode)&&Math.sign(item.values.probe-item.values.cross)===Math.sign(last.values.probe-last.values.cross)&&(retryType!=='linearClaim'||item.answer===last.answer);
    if (contextIds.includes(lessonId)&&retryType?.startsWith('linear')) return item.values.context===last.values.context&&(retryType!=='linearBalance'||item.values.target===last.values.target)&&(retryType!=='linearSolution'||item.values.mode===last.values.mode)&&(retryType!=='linearClaim'||item.answer===last.answer);
    if (intersectionIds.includes(lessonId)&&retryType?.startsWith('linear')) return item.values.relation===last.values.relation&&(retryType!=='linearBalance'||item.values.target===last.values.target)&&(retryType!=='linearSolution'||item.values.mode===last.values.mode)&&Math.sign(item.values.a-item.values.c)===Math.sign(last.values.a-last.values.c);
    if (pointIds.includes(lessonId)&&retryType?.startsWith('linear')) return (retryType!=='linearBalance'||item.values.target===last.values.target)&&(retryType!=='linearSolution'||item.values.mode===last.values.mode)&&(item.values.offset===0)===(last.values.offset===0)&&Math.sign(item.values.offset)===Math.sign(last.values.offset)&&Math.sign(item.values.a)===Math.sign(last.values.a);
    if (pairIds.includes(lessonId)&&retryType?.startsWith('linear')) return (retryType!=='linearBalance'||item.values.target===last.values.target)&&(retryType!=='linearSolution'||item.values.mode===last.values.mode)&&linearPairs.relation(item.values)===linearPairs.relation(last.values)&&Math.sign(item.values.a)===Math.sign(last.values.a)&&(retryType!=='linearSolution'||last.values.mode!=='difference'||Math.sign(item.values.d-item.values.b)===Math.sign(last.values.d-last.values.b));
    if (zeroIds.includes(lessonId)&&retryType?.startsWith('linear')) return (retryType!=='linearBalance'||item.values.target===last.values.target)&&(item.values.a===0)===(last.values.a===0)&&(last.values.a!==0||(item.values.b===0)===(last.values.b===0))&&(last.values.a===0||Math.sign(item.values.a)===Math.sign(last.values.a)&&(item.values.b%item.values.a!==0)===(last.values.b%last.values.a!==0));
    if (growthIds.includes(lessonId)&&retryType?.startsWith('linear')) return (retryType!=='linearBalance'||item.values.target===last.values.target)&&(retryType!=='linearSolution'||item.values.mode===last.values.mode)&&Math.sign(item.values.rise)===Math.sign(last.values.rise)&&(item.values.rise%item.values.run!==0)===(last.values.rise%last.values.run!==0);
    if (plotIds.includes(lessonId)&&retryType?.startsWith('linear')) return (retryType!=='linearBalance'||item.values.target===last.values.target)&&item.values.x===last.values.x&&Math.sign(item.values.rise)===Math.sign(last.values.rise)&&(item.values.rise%item.values.run!==0)===(last.values.rise%last.values.run!==0);
    if (twoPointIds.includes(lessonId)&&retryType?.startsWith('linear')) return (retryType!=='linearBalance'||item.values.target===last.values.target)&&(lessonId!=='HF-MAT-C-10-05'||item.values.mode===last.values.mode)&&(lessonId!=='HF-MAT-C-10-10'||(item.values.rise%item.values.run!==0)===(last.values.rise%last.values.run!==0))&&(['HF-MAT-C-10-08','HF-MAT-C-10-09','HF-MAT-C-10-10'].includes(lessonId)||lessonId==='HF-MAT-C-10-05'&&last.values.mode==='b'?Math.sign(item.values.b)===Math.sign(last.values.b):Math.sign(item.values.rise)===Math.sign(last.values.rise));
    if (propertyIds.includes(lessonId)&&retryType?.startsWith('linear')) return (retryType!=='linearBalance'||item.values.target===last.values.target)&&(lessonId==='HF-MAT-C-10-03'?Math.sign(item.values.b)===Math.sign(last.values.b):Math.sign(item.values.a)===Math.sign(last.values.a));
    if (['HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(lessonId)&&retryType?.startsWith('linear')) return item.values.form===last.values.form&&(retryType!=='linearBalance'||item.values.target===last.values.target);
    if (lessonId==='HF-MAT-C-09-06'&&retryType?.startsWith('linear')) return item.values.form===last.values.form&&(retryType!=='linearBalance'||item.values.target===last.values.target);
    if (lessonId==='HF-MAT-C-09-05'&&retryType?.startsWith('linear')) return item.values.form===last.values.form&&(retryType!=='linearBalance'||item.values.target===last.values.target);
    if (lessonId==='HF-MAT-C-09-04'&&retryType?.startsWith('linear')) return (retryType!=='linearBalance'||item.values.target===last.values.target)&&(retryType!=='linearSolution'||item.values.mode===last.values.mode);
    if (lessonId==='HF-MAT-C-09-02'&&retryType?.startsWith('linear')) return item.values.context===last.values.context&&(retryType!=='linearBalance'||item.values.target===last.values.target);
    if (lessonId==='HF-MAT-C-09-03'&&retryType?.startsWith('linear')) return item.values.kind===last.values.kind&&item.values.name===last.values.name&&(retryType!=='linearBalance'||item.values.target===last.values.target);
    if (lessonId==='HF-MAT-C-09-01'&&retryType?.startsWith('linear')) return item.values.kind===last.values.kind&&(retryType!=='linearBalance'||item.values.target===last.values.target&&item.values.conflict===last.values.conflict);
    if (lessonId==='HF-MAT-C-08-10'&&retryType?.startsWith('linear')) return (retryType!=='linearBalance'||item.values.target===last.values.target)&&(retryType!=='linearSolution'||interestAdvanced.crossing(item.values)===interestAdvanced.crossing(last.values));
    if (lessonId==='HF-MAT-C-08-09'&&retryType?.startsWith('linear')) return item.values.mode===last.values.mode&&item.values.years===last.values.years&&(retryType!=='linearBalance'||item.values.target===last.values.target);
    if (lessonId==='HF-MAT-C-08-08'&&retryType?.startsWith('linear')) return item.values.mode===last.values.mode&&(retryType!=='linearBalance'||item.values.target===last.values.target);
    if (lessonId.startsWith('HF-MAT-C-08-')&&retryType?.startsWith('linear')) return (lessonId!=='HF-MAT-C-08-06'||Math.sign(item.values.rate)===Math.sign(last.values.rate))&&item.values.years===last.values.years&&(retryType==='linearBalance'?item.values.target===last.values.target:retryType==='linearSolution'?item.values.mode===last.values.mode:item.answer===last.answer);
    if (retryType==='linearKind'||retryType==='linearClaim') return item.answer===last.answer&&item.values.form===last.values.form&&item.values.mode===last.values.mode&&(lessonId!=='HF-MAT-C-05-08'||(item.values.d===0)===(last.values.d===0));
    if (retryType==='linearBalance') return item.values.operation===last.values.operation&&item.values.form===last.values.form&&(lessonId!=='HF-MAT-C-05-08'||(item.values.d===0)===(last.values.d===0));
    if (retryType==='linearSolution') return item.values.form===last.values.form&&(lessonId!=='HF-MAT-C-05-08'||(item.values.d===0)===(last.values.d===0));
    if (['powerParts','convert','powerRule','reciprocal'].includes(retryType)) return item.values.target===last.values.target&&(retryType!=='powerRule'||item.values.operation===last.values.operation)&&(retryType!=='reciprocal'||(item.values.exponent===0)===(last.values.exponent===0));
    return true;
  };
  const eligible=all.filter(item=>!seen.includes(item.id)&&(!retryType||item.objective===retryType)&&sameDetail(item));
  const preferred=wanted?eligible.filter(item=>item.objective===wanted):eligible;
  const selected=preferred.length?preferred:eligible;
  const newest=Math.max(0,...selected.map(item=>item.planVersion||0));
  const planned=selected.filter(item=>item.planVersion===newest);
  const unseen=planned.length?planned:selected;
  if (!unseen.length) return null;
  let hash=0;
  for (const char of `${studentId||''}:${lessonId}:${slot}`) hash=(hash*31+char.charCodeAt(0))>>>0;
  return unseen[hash%unseen.length];
}
function instruction(lesson) {
  const contracts={
    classify:'value er et heltal, en simpel brøk, et decimaltal, π eller √2/√3/√9; naturlige tal starter ved 1',
    compare:'left og right er små hele tal, brøker eller enkle kvadratrødder',
    calculate:'expression er et kort regneudtryk med små tal',
    claim:'expression er et kort regneudtryk; claim er elevens foreslåede tal',
    convert:'numerator 1..denominator-1, denominator er 2,4,5,8 eller 10, target decimal eller percent',
    round:'value er et positivt decimaltal med 2-4 decimaler; places er 0,1 eller 2',
    powerParts:'base 2-6, exponent 2-4, target base, exponent eller value',
    powerRule:'base 2-4, exponentA 1-4, exponentB 1-3, operation multiply/divide/nested, target exponent/value; sluteksponenten 1-6',
    reciprocal:'base 2-6, exponent -3..0, target value/denominator; denominator kun ved negativ eksponent',
    rootExact:'degree 2/3/4, radicand har en eksakt hel rod',
    rootBounds:'degree 2/3, radicand er positivt uden heltalsrod, target lower eller upper',
    rootClaim:'degree 2/3/4, radicand er en perfekt potens eller negativt under en lige rod, claim er et heltal -10..10',
    powerEquation:'degree 2/3, coefficient 1..4, offset -10..10, radicand er et perfekt kvadrat 1,4,9,16,25,36 eller et kubiktal -125..125; degree 2 må også bruge -1..-10 for ingen reelle løsninger; target positive/negative/count ved degree 2 og only/count ved degree 3; ved negativt kvadrattal kun count',
    isolatePower:'samme values som powerEquation uden target',
    equationClaim:'samme values som isolatePower, plus claim som heltal -10..10',
    scientificCoefficient:'mantissa er 1..9,99 med højst to decimaler, exponent er heltal -6..6 uden nul',
    scientificExponent:'samme values som scientificCoefficient',
    scientificValue:'samme values som scientificCoefficient',
    scientificClaim:'samme values som scientificCoefficient, plus claimExponent -6..6',
    variableRole:'price 5..30, fee 0..50, trips 1..12, target variable/constant/unknown',
    variableValue:'price 5..30, fee 0..50, trips 1..12',
    variableUnknown:'samme values som variableValue',
    variableClaim:'samme values som variableValue, plus claim 0..500; skift mellem korrekt og forkert påstand',
    expressionForm:'bags 2..7, loose 1..9, inside 1..8',
    expressionPart:'samme values som expressionForm, plus target coefficient/constant/terms',
    expressionValue:'samme values som expressionForm',
    expressionClaim:'samme values som expressionForm, plus claim 0..100; varier rigtige og forkerte påstande',
    reduceExpression:'first og second 1..8, loose 1..9, change -8..8, inside 1..6',
    reducePart:'samme values som reduceExpression, plus target coefficient/constant',
    reduceValue:'samme values som reduceExpression',
    reduceClaim:'samme values som reduceExpression, plus claimCoefficient -12..16 og claimConstant -16..17; varier rigtige og forkerte påstande',
    transformExpression:'lektion 04-04: factor -4..4 uden nul, coefficient 1..4, constant -5..5 uden nul; lektion 04-05: leading 1..8, inside 1..6, constant -5..5 uden nul; lektion 04-06: left og right -4..5 uden nul',
    transformPart:'samme values som transformExpression, plus target x/constant eller x2 kun i lektion 04-06',
    transformValue:'samme values som transformExpression, plus at -3..5',
    transformClaim:'samme values som transformExpression, plus claimX2 -2..2, claimX -30..30, claimConstant -30..30; varier rigtige og forkerte påstande',
    substituteValue:'square -4..4 uden nul, linear -5..5 uden nul, constant -8..8, at -5..5',
    substituteTerm:'samme values som substituteValue, plus target square/linear',
    substituteClaim:'samme values som substituteValue, plus claim -200..200; varier rigtige og forkerte påstande',
    linearParts:'a 1..6, b -9..9, root -6..9; target left/right/unknown i lektion 05-01 og a/b/c i lektion 05-02; højresiden beregnes som a*root+b',
    linearSolution:'a 1..6, b -9..9, root -6..9; højresiden beregnes som a*root+b. I lektion 05-04 må root være -20..20. I lektion 05-05 kræves b=0 og form product eller quotient; ved quotient må root være -36..36 og skal være delelig med a, fx x ÷ 3 = 8 giver root 24. I lektion 05-07 kræves a=2..6, d=1..5, a>d, b=-9..-1 eller 1..9 og root=-6..9; højresiden er dx+e, hvor e=(a-d)*root+b',
    linearClaim:'samme værdier som linearSolution, plus claim -9..12, eller -21..21 i lektion 05-04, eller -40..40 i lektion 05-05; varier rigtige og forkerte påstande',
    linearKind:'samme værdier som linearSolution, plus degree 1 eller 2; varier førstegrads- og andengradsligninger',
    linearBalance:'samme værdier som linearSolution, plus operation add/subtract/multiply/divide og amount; i 05-03 amount 1..5, ellers den modsatte operation til b eller a. Ved divide skal højresiden være delelig med amount'
  };
  const special={
    'HF-MAT-C-03-02':'calculate/claim expression kun 2^3*2^2, 2^4/2^2, (2^3)^2, (2*3)^2 eller (2/3)^2; claim må også bruge (2+3)^2',
    'HF-MAT-C-03-03':'calculate/claim expression kun 2^0, 2^-3 eller (-2)^-3; claim kan være 1/8 eller en forkert påstand som -1/8',
    'HF-MAT-C-03-04':'degree er altid 2; rootExact radicand 0..100; rootBounds positive ikke-perfekte tal; skeln mellem rodtegnet og ligningen x²=a',
    'HF-MAT-C-03-05':'degree er 3 eller 4; rootBounds bruger kun 3; negative radicander kun ved degree 3, bortset fra falske påstande om lige rødder af negative tal',
    'HF-MAT-C-03-06':'ved x²=a>0 findes to løsninger; ved x²<0 ingen reelle; ved x³=a én reel',
    'HF-MAT-C-03-07':'variér positive og negative eksponenter; i videnskabelig notation er 1 ≤ mantissa < 10',
    'HF-MAT-C-04-01':'hold t som antal busture; variér mellem at forstå variabel, konstant og ubekendt samt at beregne pris eller finde antal ture. Gebyr er fast, ikke pr. tur.',
    'HF-MAT-C-04-02':'Skriv algebraiske udtryk med x fra poser og løse kugler. Skeln mellem led, koefficient og konstant. Bland symbolske svar og værdiberegning.',
    'HF-MAT-C-04-03':'Saml kun ens x-led og konstante led. Bland selvstændig reduktion, koefficienter, beregning og fejl i påstande.',
    'HF-MAT-C-04-04':'Gang faktoren uden for parentesen på alle led. Brug både positive og negative faktorer og konstanter.',
    'HF-MAT-C-04-05':'Minus foran parentesen skifter fortegn på alle led. Variér fortegnet på konstanten inde i parentesen.',
    'HF-MAT-C-04-06':'Gang hvert af de fire produkter, før ens led samles. Ved negative led brug firefeltsmodellen frem for negativt geometrisk areal.',
    'HF-MAT-C-04-07':'Indsæt tal i alle x. Brug især negative værdier og parentes om dem, så forskellen på -x² og (-x)² læres.',
    'HF-MAT-C-05-01':'Skeln mellem ligning og udtryk, venstre/højre side og ubekendt. Ved linearParts skal target være left/right/unknown. Brug små tal og kontrollér løsningen ved indsættelse.',
    'HF-MAT-C-05-02':'Sammenlign x i første potens med x². Koefficienten foran x må ikke være nul. Veksle mellem at genkende formen og finde løsningen. Brug en ny ligning med andre a, b eller root i hver opgave; gentag aldrig samme ligning i to typer.',
    'HF-MAT-C-05-03':'Udfør samme operation på begge sider. Ved division må divisor aldrig være nul. Vælg kun delelige tal ved opgaver med division.',
    'HF-MAT-C-05-04':'Brug kun a=1 og b forskellig fra nul. Ved linearBalance: er b positiv, træk b fra; er b negativ, læg |b| til. amount er |b|. Variér begge fortegn.',
    'HF-MAT-C-05-05':'Brug a=2..6, b=0, form product eller quotient. Ved product er ligningen ax=c og linearBalance dividerer med a; ved quotient er den x ÷ a=c og linearBalance ganger med a. amount=a. Ved quotient skal root være delelig med a og kan være op til 36, som i x ÷ 3 = 8 med root 24. Variér begge former.',
    'HF-MAT-C-05-06':'Hvert af de 12 tasks skal have a=2..6, b fra -9..-1 eller 1..9 (ALDRIG 0), root -6..9 og form standard eller udelad form. De første OTTE tasks skal have OTTE forskellige kombinationer af (a,b,root); genbrug aldrig samme ligning til forskellige typer. Løs i to trin: fjern b på begge sider, divider derefter med a. Ved linearBalance skal operation være subtract når b>0 og add når b<0, og amount=|b|. Kontrollér disse krav for ALLE 12 tasks før du svarer.',
    'HF-MAT-C-05-07':'Begge sider indeholder x: ax+b=dx+e. Vælg a>d. Ved linearBalance skal operation være subtractX og amount=d, så koefficienten foran x på venstresiden bliver a-d. Brug forskellige ligninger.',
    'HF-MAT-C-05-08':'Ligninger med parenteser: a(x+inside)=dx+e. Gang ind i parentesen først. Vælg a forskellig fra d, og brug både positive og negative led inde i parentesen.',
    'HF-MAT-C-05-09':'Brug faste nævnere p og q og gang hele ligningen med mindste fællesnævner. Brug både x/p+x/q=c og x/p+k=x/q+e. Variér nævnerpar og positive og negative løsninger.',
    'HF-MAT-C-05-10':'Kontrollér en foreslået løsning i den oprindelige ligning. Beregn venstre og højre side hver for sig, også med x på begge sider og en parentes.',
    'HF-MAT-C-05-11':'Tegn de to sider som grafer. Find skæringspunktets x-koordinat, og skeln mellem løsningen x og den fælles y-værdi.',
    'HF-MAT-C-05-12':'Brug Solve(ligning, x). Med x² = n² har ligningen både -n og n som løsninger. Kontrollér altid ved indsættelse i originalen.',
    'HF-MAT-C-05-13':'Lad x betegne antal timer eller prisen på én billet. Et fast gebyr lægges kun til én gang. Løs ligningen, og fortolk svaret med enhed.',
    'HF-MAT-C-06-01':'Rektanglets areal A=b×h; skeln mellem variable, formel, længdeenhed og kvadratenhed. Varier bredde og højde.',
    'HF-MAT-C-06-02':'Trekantens areal A=(g×h)/2; brug den vinkelrette højde og husk halvdelen. Varier grundlinje og højde.',
    'HF-MAT-C-06-03':'Isolér h i A=b×h ved at dividere begge sider med b. Beregn højden fra areal og bredde, og kontrollér ved at gange tilbage.',
    'HF-MAT-C-06-04':'Isolér h i A=(g×h)/2 ved først at gange med 2 og dernæst dividere med g. Beregn og kontrollér højden.',
    'HF-MAT-C-06-05':'Isolér r i A=πr². Brug både eksakte arealer kπ og numeriske arealer i cm². Ved numeriske svar afrund radius til to decimaler. Radius er positiv.',
    'HF-MAT-C-06-06':'Lad x være timer og R resterende areal. Formel R=start−rate×x. Startarealet bliver mindre og må ikke overskrides i opgaven.',
    'HF-MAT-C-07-01':'Procent betyder pr. hundrede. Omregn mellem procent, hundrededele og decimal; vis også procenter over 100 med to gitre.',
    'HF-MAT-C-07-02':'Beregn p procent af et kendt beløb: helhed × p/100. Skeln mellem beløbets procentdel og en pris efter rabat.',
    'HF-MAT-C-07-03':'Beregn procentandelen som del/helhed × 100. Byt ikke del og helhed om.',
    'HF-MAT-C-07-04':'Efter rabat er 100−p procent tilbage. Find oprindelig pris ved at dividere den betalte pris med (100−p)/100.',
    'HF-MAT-C-07-05':'Vækstraten er den procentvise ændring med fortegn divideret med 100. Stigning giver positiv r, fald negativ r.',
    'HF-MAT-C-07-06':'Fremskrivningsfaktoren er F=1+r. Over 1 ved stigning, under 1 ved fald.',
    'HF-MAT-C-07-07':'Slutværdi S=B×(1+r). Brug både stigninger og fald, og skeln mellem procent og kronebeløb.',
    'HF-MAT-C-07-08':'Find procentvis ændring som (slut−start)/start × 100 med korrekt fortegn. Startværdien er reference.',
    'HF-MAT-C-07-09':'Gentagne ændringer kræver multiplikation af fremskrivningsfaktorer; den anden procent beregnes af den nye værdi.',
    'HF-MAT-C-07-10':'Procentpoint er direkte forskel mellem procenttal; relativ procentændring dividerer forskellen med startandelen.',
    'HF-MAT-C-08-01':'Rente er procent af startkapitalen efter én termin. Skeln mellem rentebeløb og slutkapital.',
    'HF-MAT-C-08-02':'Rentes rente: hvert års rente beregnes af kapitalen inklusive tidligere renter. Følg to til tre terminer.',
    'HF-MAT-C-08-03':'Kapitalformlen K=K₀(1+r)^n: betydning af K₀, r og n og beregning efter flere terminer.',
    'HF-MAT-C-08-04':'Vis hvorfor K₀(1+r) gentages én gang pr. termin og bliver K₀(1+r)^n. Brug flere terminer.',
    'HF-MAT-C-08-05':'Find startkapitalen ud fra kendt slutkapital K og rente r: K₀=K/(1+r)^n. Afrund til nærmeste hele krone.',
    'HF-MAT-C-08-06':'Find renten pr. termin fra K og K₀ med positiv n-te rod: r=(K/K₀)^(1/n)−1. Medtag både positiv og negativ rente.',
    'HF-MAT-C-08-07':'Find antal rentetilskrivninger før et mål nås: n=log(K/K₀)/log(1+r). Kontroller derefter de hele terminer omkring tallet; vælg den første som opfylder målet.',
    'HF-MAT-C-08-08':'Omregn månedlig til effektiv årlig rente med (1+r)^12−1 og årlig til månedlig med 12.-rod. Begge retninger, afrund procent til to decimaler.',
    'HF-MAT-C-08-09':'Negativ rente: faktor mellem 0 og 1, kapital falder med rentes rente. Find også første hele termin hvor kapitalen er strengt under en grænse.',
    'HF-MAT-C-08-10':'To opsparinger: A starter størst, B har større vækstfaktor. Find første hele termin hvor B er strengt større end A. Skeln fra kontinuerlig skæring.',
    'HF-MAT-C-09-01':'En funktion giver præcis ét output for hvert tilladt input. Maskinen kan være lineær eller kvadratisk; to forskellige input må give samme output. Skeln fra samme input med to output.',
    'HF-MAT-C-09-02':'Uafhængig variabel er input x, afhængig variabel er output y=f(x). Brug pris for sandwiches og vandmængde efter tid som konkrete modeller.',
    'HF-MAT-C-09-03':'Læs f(x), g(x), f(3) og y=f(x). Skeln mellem generel forskrift og én funktionsværdi; f(x) betyder ikke f ganget med x.',
    'HF-MAT-C-09-04':'Koordinatsystem: aflæs x vandret og y lodret, med negative værdier og origo. Skeln mellem (x;y) og (y;x).',
    'HF-MAT-C-09-05':'Beregn funktionsværdier ved at indsætte givet x. Brug lineære og kvadratiske forskrifter, negative input i parentes og en cykeludlejning med startgebyr og timepris.',
    'HF-MAT-C-09-06':'Udfyld værditabeller for f(x)=ax+b og g(x)=x²+b. Forbind hver kolonne med punktet (x; f(x)), og skeln mellem konstant forskel for lineære og varierende forskel for kvadratiske funktioner.',
    'HF-MAT-C-09-07':'Beregn punkter fra f(x)=ax+b og g(x)=x²+b. Placér (x; y) i koordinatsystemet, og skeln mellem den rette linje og den glatte kurve.',
    'HF-MAT-C-10-01':'Lineære funktioner f(x)=ax+b med konstant ændring. Brug en taxa med startpris og kilometerpris og en tank med faldende vandmængde. Fortolk a og b samt punkt på grafen.',
    'HF-MAT-C-10-02':'Hældningen a er Δy/Δx og ændringen i y pr. x-enhed. Inkluder positiv, negativ og nul hældning og en hældningstrekant.',
    'HF-MAT-C-10-03':'Begyndelsesværdien b er f(0) og grafens skæring med y-aksen. Skeln b fra hældningen og undersøg lodret flytning.',
    'HF-MAT-C-10-04':'Fortegnet for a afgør, om en lineær funktion er voksende, aftagende eller konstant. Skeln fra fortegnet for b.',
    'HF-MAT-C-10-05':'Aflæs a og b på en graf. Brug hældningstrekanten Δy/Δx, også når hældningen er en brøk eller et decimaltal.',
    'HF-MAT-C-10-06':'Beregn a ud fra to punkter med samme rækkefølge i tæller og nævner. x-koordinaterne skal være forskellige.',
    'HF-MAT-C-10-07':'Bevis topunktsformlen ved at trække y₁=ax₁+b fra y₂=ax₂+b, ophæve b og dividere med x₂−x₁.',
    'HF-MAT-C-10-08':'Beregn b fra kendt hældning a og et punkt (x₁;y₁) med b=y₁−ax₁. Kontrollér ved indsættelse.',
    'HF-MAT-C-10-09':'Bestem hele forskriften fra to punkter: først a=(y₂−y₁)/(x₂−x₁), derefter b=y₁−ax₁. Kontrollér begge punkter.',
    'HF-MAT-C-10-10':'Bestem forskriften fra én kendt hældning og ét punkt. Indsæt x₁ og y₁ i y=ax+b; medtag hældninger som −1/2 og kontroller resultatet.',
    'HF-MAT-C-10-11':'Tegn lineære funktioner: start ved (0;b), brug hældningens stigning/fald, beregn et andet punkt, og placer det på koordinatsystemet. Medtag en halv hældning.',
    'HF-MAT-C-10-12':'Lineær tilvækst: Δy = a·Δx. Beregn forskel mellem to tidspunkter, vis hvorfor b forsvinder, og medtag stigende, faldende og halvtals hældning.',
    'HF-MAT-C-10-13':'Nulpunkt er x hvor f(x)=0. Løs ax+b=0 med a≠0 og kontrollér. Skeln fra a=0,b≠0 uden nulpunkt og a=b=0 med alle x som nulpunkter.',
    'HF-MAT-C-11-01':'Sammenlign fast absolut ændring med fast procentvis ændring fra samme begyndelsesværdi. Lineær model lægger det samme beløb til; eksponentiel model ganger den aktuelle værdi med samme faktor. Kend formen b·a^x.',
    'HF-MAT-C-11-03':'Begyndelsesværdien b er f(0), fordi a^0=1. Aflæs skæring med y-aksen og find b ud fra en senere funktionsværdi og kendt fremskrivningsfaktor.',
    'HF-MAT-C-11-04':'Når b er positiv, er b·a^x voksende for a>1, aftagende for 0<a<1 og konstant for a=1. Beregn værdier og genkend de tre grafiske forløb.',
    'HF-MAT-C-11-05':'Omregn mellem vækstraten r som decimaltal og fremskrivningsfaktoren a med a=1+r og r=a−1. Gang r med 100 for procentvis stigning eller fald.',
    'HF-MAT-C-11-06':'Beregn funktionsværdier ved at indsætte x i b·a^x. Forklar at eksponenten er antallet af gentagne multiplikationer, og fortolk resultatet som værdien efter x trin.',
    'HF-MAT-C-11-02':'Fremskrivningsfaktoren a er 1+r, hvor r er procentvis ændring skrevet som decimaltal. a>1 giver vækst, 0<a<1 giver fald. Gang den aktuelle værdi med a hvert trin.',
    'HF-MAT-C-10-18':'Sammenlign to modeller A og B med forskellige startpriser og prisstigninger. Find skæringspunktet ved f(x)=g(x), beregn begge priser og afgør billigst før, ved og efter skæringen. x er ikke-negativt heltal.',
    'HF-MAT-C-10-17':'Oversæt en praktisk pris med startpris og fast pris pr. enhed til f(x)=ax+b. Skeln a fra b, beregn priser og find antal enheder ud fra en pris. Gør modellens antagelse tydelig.',
    'HF-MAT-C-10-16':'Sæt to lineære forskrifter lig med hinanden, isolér skæringspunktets x, og indsæt x for at finde y. Samme hældning giver parallelle eller sammenfaldende linjer; behandl dem særskilt.',
    'HF-MAT-C-10-15':'Et punkt (x;y) ligger på f(x)=ax+b præcis når f(x)=y. Indsæt x, beregn funktionsværdien og sammenlign med y. Medtag punkter på og tæt ved grafen samt negative koordinater.',
    'HF-MAT-C-10-14':'Adskilte parallelle linjer har samme hældning og forskellige begyndelsesværdier. Samme a og b giver sammenfaldende linjer; forskellige a giver skæring. Beregn også parallel linje gennem et punkt.'
  };
  const example=type=>{
    if(lesson.id==='HF-MAT-C-05-01'&&type==='linearParts') return {a:1,b:3,root:4,target:'left'};
    if(lesson.id==='HF-MAT-C-05-07'&&type.startsWith('linear')) return {a:5,b:-1,d:3,root:9,...(type==='linearBalance'?{operation:'subtractX',amount:3}:{}),...(type==='linearClaim'?{claim:9}:{})};
    if(lesson.id==='HF-MAT-C-05-08'&&type.startsWith('linear')) return {a:3,inside:2,d:4,root:-5,...(type==='linearBalance'?{operation:'expand'}:{}),...(type==='linearClaim'?{claim:-5}:{})};
    if(lesson.id==='HF-MAT-C-05-09'&&type.startsWith('linear')) return {form:'sum',p:2,q:3,root:12,...(type==='linearBalance'?{operation:'clear'}:{}),...(type==='linearClaim'?{claim:12}:{})};
    if(lesson.id==='HF-MAT-C-05-10'&&type.startsWith('linear')) return {form:'standard',a:4,b:-3,root:5,claim:5};
    if(lesson.id==='HF-MAT-C-05-11'&&type.startsWith('linear')) return {a:2,b:1,d:1,root:3,...(type==='linearBalance'?{probe:0}:{}),...(type==='linearClaim'?{claim:3}:{})};
    if(lesson.id==='HF-MAT-C-05-12'&&type.startsWith('linear')) return {form:'linear',a:3,b:7,root:5,...(type==='linearClaim'?{claim:5}:{})};
    if(lesson.id==='HF-MAT-C-05-13'&&type.startsWith('linear')) return {context:'rental',a:25,b:40,root:4,...(type==='linearClaim'?{claim:4}:{})};
    if(lesson.id==='HF-MAT-C-06-05'&&type.startsWith('linear')) return {mode:'exact',radius:4,...(type==='linearBalance'?{target:'step'}:{}),...(type==='linearClaim'?{claim:4}:{})};
    if(lesson.id==='HF-MAT-C-06-06'&&type.startsWith('linear')) return {start:150,rate:10,time:4,...(type==='linearBalance'?{target:'formula'}:{}),...(type==='linearClaim'?{claim:110}:{})};
    if(lesson.id.startsWith('HF-MAT-C-07-')&&type.startsWith('linear')) {const index=Number(lesson.id.slice(-2));return index<=4?{percent:25,...(index===2?{whole:500}:{}),...(index===3?{whole:100}:{}),...(index===4?{whole:600}:{}),...(type==='linearBalance'?{target:index===1?'meaning':index===2?'decimal':index===3?'numerator':'remaining'}:{}),...(index===1&&type==='linearSolution'?{mode:'toDecimal'}:{}),...(type==='linearClaim'?{claim:index===1?25:index===2?125:index===3?25:600}:{})}:index<=7?{base:200,change:10,...(type==='linearBalance'?{target:index===5?'sign':index===6?'factorRule':'factor'}:{}),...(type==='linearClaim'?{claim:index===7?220:10}:{})}:index===8?{base:200,change:10,...(type==='linearBalance'?{target:'difference'}:{}),...(type==='linearClaim'?{claim:10}:{})}:index===9?{base:100,first:20,second:-20,...(type==='linearBalance'?{target:'firstFactor'}:{}),...(type==='linearClaim'?{claim:96}:{})}:{before:20,after:25,...(type==='linearBalance'?{target:'points'}:{}),...(type==='linearSolution'?{mode:'points'}:{}),...(type==='linearClaim'?{claim:5}:{})};}
    if(lesson.id==='HF-MAT-C-09-07'&&type.startsWith('linear')) return {form:'linear',a:1,b:2,x:1,...(type==='linearBalance'?{target:'steps'}:{}),...(type==='linearClaim'?{claim:3}:{})};
    if(exponentialIds.includes(lesson.id)&&type.startsWith('linear')) return {b:100,rate:20,x:2,...(type==='linearBalance'?{target:lesson.id.endsWith('01')?'linear':lesson.id.endsWith('03')?'zero':lesson.id.endsWith('04')?'direction':lesson.id.endsWith('05')?'rule':lesson.id.endsWith('06')?'exponent':'meaning'}:{}),...(type==='linearSolution'?{mode:lesson.id.endsWith('01')?'exponential':lesson.id.endsWith('03')?'fromOne':lesson.id.endsWith('04')?'later':lesson.id.endsWith('05')?'rate':lesson.id.endsWith('06')?'value':'factor'}:{}),...(type==='linearClaim'?lesson.id.endsWith('01')?{claimValue:'144'}:lesson.id.endsWith('03')?{claimB:100}:lesson.id.endsWith('04')?{claimDirection:'voksende'}:lesson.id.endsWith('05')?{claimTenths:200}:lesson.id.endsWith('06')?{claimValue:'144'}:{claimFactor100:120}:{})};
    if(comparisonIds.includes(lesson.id)&&type.startsWith('linear')) return {context:'mobile',aA:10,aB:5,bA:40,cross:6,probe:3,...(type==='linearBalance'?{target:'start'}:{}),...(type==='linearSolution'?{mode:'breakEven'}:{}),...(type==='linearClaim'?{claimCheaper:'A'}:{})};
    if(contextIds.includes(lesson.id)&&type.startsWith('linear')) return {context:'taxi',a:10,b:45,x:3,...(type==='linearBalance'?{target:'rate'}:{}),...(type==='linearSolution'?{mode:'expression'}:{}),...(type==='linearClaim'?{claim:75}:{})};
    if(intersectionIds.includes(lesson.id)&&type.startsWith('linear')) return {a:2,b:1,c:0,root:1,relation:'cross',...(type==='linearBalance'?{target:'equation'}:{}),...(type==='linearSolution'?{mode:'x'}:{}),...(type==='linearClaim'?{claimRelation:'cross'}:{})};
    if(pointIds.includes(lesson.id)&&type.startsWith('linear')) return {a:3,b:-2,x:2,offset:0,...(type==='linearBalance'?{target:'coordinate'}:{}),...(type==='linearSolution'?{mode:'value'}:{})};
    if(pairIds.includes(lesson.id)&&type.startsWith('linear')) return {a:2,b:1,c:2,d:3,...(type==='linearBalance'?{target:'slope'}:{}),...(type==='linearSolution'?{mode:'difference'}:{}),...(type==='linearClaim'?{claimRelation:'parallelle'}:{})};
    if(zeroIds.includes(lesson.id)&&type.startsWith('linear')) return {a:-2,b:4,...(type==='linearBalance'?{target:'axis'}:{}),...(type==='linearClaim'?{claimRoot:2}:{})};
    if(growthIds.includes(lesson.id)&&type.startsWith('linear')) return {run:2,rise:4,b:2,x1:0,...(type==='linearBalance'?{target:'meaning'}:{}),...(type==='linearSolution'?{mode:'delta'}:{}),...(type==='linearClaim'?{claimDelta:4}:{})};
    if(plotIds.includes(lesson.id)&&type.startsWith('linear')) return {run:1,rise:-2,b:2,x:0,...(type==='linearBalance'?{target:'start'}:{}),...(type==='linearClaim'?{claim:2}:{})};
    if(twoPointIds.includes(lesson.id)&&type.startsWith('linear')) return {run:2,rise:lesson.id.endsWith('05')?3:4,b:2,x1:lesson.id.endsWith('05')?0:1,...(type==='linearBalance'?{target:lesson.id.endsWith('05')?'intercept':lesson.id.endsWith('06')?'order':lesson.id.endsWith('07')?'equations':lesson.id.endsWith('09')?'slope':'substitute'}:{}),...(lesson.id.endsWith('05')&&type!=='linearBalance'?{mode:'a'}:{}),...(type==='linearClaim'?(['08','09','10'].some(n=>lesson.id.endsWith(n))?{claimB:2}:{claimRise:lesson.id.endsWith('05')?3:4}):{})};
    if(propertyIds.includes(lesson.id)&&type.startsWith('linear')) return {a:lesson.id.endsWith('04')?2:3,b:lesson.id.endsWith('03')?2:2,x:0,dx:1,...(type==='linearBalance'?{target:lesson.id.endsWith('02')?'ratio':lesson.id.endsWith('03')?'axis':'sign'}:{}),...(type==='linearClaim'?(lesson.id.endsWith('04')?{claimBehavior:'voksende'}:{claim:lesson.id.endsWith('02')?3:2}):{})};
    if(lesson.id==='HF-MAT-C-10-01'&&type.startsWith('linear')) return {form:'taxi',a:12,b:40,x:3,...(type==='linearBalance'?{target:'start'}:{}),...(type==='linearClaim'?{claim:76}:{})};
    if(lesson.id==='HF-MAT-C-09-06'&&type.startsWith('linear')) return {form:'linear',a:2,b:3,start:-2,missing:4,...(type==='linearBalance'?{target:'rows'}:{}),...(type==='linearClaim'?{claim:7}:{})};
    if(lesson.id==='HF-MAT-C-09-05'&&type.startsWith('linear')) return {form:'linear',a:2,b:3,x:4,...(type==='linearBalance'?{target:'substitute'}:{}),...(type==='linearClaim'?{claim:11}:{})};
    if(lesson.id==='HF-MAT-C-09-04'&&type.startsWith('linear')) return {x:3,y:5,...(type==='linearBalance'?{target:'axes'}:{}),...(type==='linearSolution'?{mode:'x'}:{}),...(type==='linearClaim'?{claimX:3,claimY:5}:{})};
    if(lesson.id==='HF-MAT-C-09-02'&&type.startsWith('linear')) return {context:'sandwich',rate:30,x:3,...(type==='linearBalance'?{target:'independent'}:{}),...(type==='linearClaim'?{claim:90}:{})};
    if(lesson.id==='HF-MAT-C-09-03'&&type.startsWith('linear')) return {kind:'linear',name:'f',a:2,b:3,x:3,...(type==='linearBalance'?{target:'name'}:{}),...(type==='linearClaim'?{claim:9}:{})};
    if(lesson.id==='HF-MAT-C-09-01'&&type.startsWith('linear')) return {kind:'linear',a:2,b:3,x:4,...(type==='linearBalance'?{target:'input',conflict:false}:{}),...(type==='linearClaim'?{claim:11}:{})};
    if(lesson.id==='HF-MAT-C-08-10'&&type.startsWith('linear')) return {principal:1000,gap:100,rate:5,otherRate:10,...(type==='linearBalance'?{target:'models'}:{}),...(type==='linearClaim'?{claimYears:3}:{})};
    if(lesson.id==='HF-MAT-C-08-09'&&type.startsWith('linear')) return {principal:1000,rate:-5,years:2,mode:'capital',...(type==='linearBalance'?{target:'factor'}:{}),...(type==='linearClaim'?{claimCents:90250}:{})};
    if(lesson.id==='HF-MAT-C-08-08'&&type.startsWith('linear')) return {mode:'toAnnual',rate:1,...(type==='linearBalance'?{target:'factor'}:{}),...(type==='linearClaim'?{claimRate100:1268}:{})};
    if(lesson.id==='HF-MAT-C-08-07'&&type.startsWith('linear')) return {principal:1000,rate:10,years:3,...(type==='linearBalance'?{target:'exponent'}:{}),...(type==='linearClaim'?{claimYears:3}:{})};
    if(lesson.id==='HF-MAT-C-08-06'&&type.startsWith('linear')) return {principal:1000,rate:10,years:2,...(type==='linearBalance'?{target:'ratio'}:{}),...(type==='linearClaim'?{claimRate:10}:{})};
    if(lesson.id.startsWith('HF-MAT-C-08-')&&type.startsWith('linear')) {const index=Number(lesson.id.slice(-2));return {principal:1000,rate:[2,4,5].includes(index)?10:5,years:index===1?1:[2,5].includes(index)?2:3,...(type==='linearBalance'?{target:index===1?'start':index===2?'nextBase':index===3?'formula':index===4?'firstStep':'unknown'}:{}),...(index===1&&type!=='linearBalance'?{mode:'capital'}:{}),...(type==='linearClaim'?{claimCents:index===1?105000:[2,5].includes(index)?index===5?100000:121000:index===4?133100:115763}:{})};}
    if(lesson.id.startsWith('HF-MAT-C-06-')&&type.startsWith('linear')) {const rectangle=['HF-MAT-C-06-01','HF-MAT-C-06-03'].includes(lesson.id),inverse=['HF-MAT-C-06-03','HF-MAT-C-06-04'].includes(lesson.id),width=rectangle?4:8,height=rectangle?3:5;return {shape:rectangle?'rectangle':'triangle',width,height,...(type==='linearBalance'?{target:inverse?'step':'meaning'}:{}),...(type==='linearClaim'?{claim:inverse?height:rectangle?12:20}:{})};}
    if(['HF-MAT-C-05-04','HF-MAT-C-05-05','HF-MAT-C-05-06'].includes(lesson.id)&&type.startsWith('linear')) {
      const base=lesson.id==='HF-MAT-C-05-04'?{a:1,b:3,root:4}:lesson.id==='HF-MAT-C-05-05'?{a:3,b:0,root:6,form:'quotient'}:{a:3,b:2,root:4};
      return {...base,...(type==='linearBalance'?{operation:lesson.id==='HF-MAT-C-05-05'?'multiply':'subtract',amount:lesson.id==='HF-MAT-C-05-05'?3:base.b}:{}) ,...(type==='linearClaim'?{claim:base.root}:{})};
    }
    if(lesson.id==='HF-MAT-C-04-05'&&type.startsWith('transform')) return {leading:5,inside:2,constant:-3,...(type==='transformPart'?{target:'x'}:{}),...(type==='transformValue'?{at:4}:{}),...(type==='transformClaim'?{claimX:3,claimConstant:3}: {})};
    if(lesson.id==='HF-MAT-C-04-06'&&type.startsWith('transform')) return {left:2,right:3,...(type==='transformPart'?{target:'x'}:{}),...(type==='transformValue'?{at:2}:{}),...(type==='transformClaim'?{claimX2:1,claimX:5,claimConstant:6}: {})};
    if (lesson.id==='HF-MAT-C-03-05'&&type==='rootExact') return {degree:3,radicand:27};
    if (lesson.id==='HF-MAT-C-03-05'&&type==='rootBounds') return {degree:3,radicand:10,target:'lower'};
    if (lesson.id==='HF-MAT-C-03-05'&&type==='rootClaim') return {degree:4,radicand:81,claim:3};
    return typeExamples[type].values;
  };
  const sequence=types[lesson.id].length===2&&lesson.id.startsWith('HF-MAT-C-01-')
    ? [...Array.from({length:8},(_,i)=>types[lesson.id][i%2]),types[lesson.id][1],types[lesson.id][1],independentType[lesson.id],independentType[lesson.id]]
    : types[lesson.id].length===3&&lesson.id.startsWith('HF-MAT-C-05-')
      ? [...Array.from({length:8},(_,i)=>types[lesson.id][i%3]),types[lesson.id][2],types[lesson.id][2],independentType[lesson.id],independentType[lesson.id]]
      : null;
  return `Du er en dansk matematikunderviser. Brug kun lektionens manuskript og læringsmål. Lektion: ${lesson.title}. Manuskript: ${lesson.manuscript.slice(0,1600)}. Læringsmål: ${lesson.objectives}. Returnér KUN JSON som {"plan":[12 objekter med type og focus],"tasks":[12 objekter med type,title,values]}. Arrays følger samme rækkefølge og type. Focus er en konkret matematisk delfærdighed på dansk, 5-90 tegn; mindst fem forskellige focus. Tilladte typer: ${types[lesson.id].join(', ')}. ${sequence?`Brug PRÆCIS denne type i position 0 til 11 i både plan og tasks: ${JSON.stringify(sequence)}.`:''} Værdiformater: ${types[lesson.id].map(type=>`${type}: ${contracts[type]}; eksempel ${JSON.stringify(example(type))}`).join('; ')}. ${special[lesson.id]||''}. Position 0-7: hver type mindst ${types[lesson.id].length===2?3:2} gange, højst to ens typer i træk, og varier tal, fortegn og metode. Position 8-9: type ${types[lesson.id].at(-1)}, to forskellige værdier og én sand og én falsk påstand, når typen er en påstand. Position 10-11: nye selvstændige opgaver med type ${independentType[lesson.id]}. Skriv ikke facit, spørgsmål, SVG eller kode: appen beregner facit og tegner figurer. Kun JSON.`;
}
function plannedItems(lesson,raw,variants) {
  if (!Array.isArray(raw?.plan)||raw.plan.length!==12||!Array.isArray(raw.tasks)||raw.tasks.length!==12) fail('Qwen skal levere en plan og præcis 12 opgaver');
  const plan=raw.plan;
  for (let slot=0;slot<12;slot++) {
    const step=plan[slot],focus=String(step?.focus||'').trim();
    if (step?.type!==raw.tasks[slot]?.type||!types[lesson.id].includes(step.type)||focus.length<5||focus.length>90||/[<>]/.test(focus)) fail(`Ugyldigt plantrin ${slot+1}`);
    if (slot>=8&&slot<10&&step.type!==types[lesson.id].at(-1)) fail('Forståelsesopgaverne følger ikke planen');
    if (slot>=10&&step.type!==independentType[lesson.id]) fail('Selvstændige opgaver følger ikke planen');
  }
  const practice=plan.slice(0,8);
  if (exponentialIds.includes(lesson.id)?practice.filter(step=>step.type==='linearSolution').length<5||practice.filter(step=>step.type==='linearBalance').length<2||practice.filter(step=>step.type==='linearClaim').length<1:types[lesson.id].some(type=>practice.filter(step=>step.type===type).length<(types[lesson.id].length===2?3:2))) fail('Opgaveplanen varierer for lidt');
  if (practice.some((step,index)=>index>=2&&step.type===practice[index-1].type&&step.type===practice[index-2].type)) fail('For mange ens opgaver i træk');
  if (new Set(practice.map(step=>step.focus.trim().toLocaleLowerCase('da-DK'))).size<5) fail('Opgaveplanen gentager samme delfærdighed');
  const items=raw.tasks.map((task,slot)=>{
    try { return {...compose(lesson.id,task,slot,variants[slot]),planVersion:PLAN_VERSION,planFocus:plan[slot].focus.trim()}; }
    catch(error) { fail(`Opgave ${slot+1}: ${error.message}; data ${JSON.stringify(task?.values).slice(0,150)}`); }
  });
  if(lesson.id.startsWith('HF-MAT-C-05-')) {
    if(lesson.id==='HF-MAT-C-05-07'&&(items[8].values.mode!=='identity'||items[9].values.mode!=='contradiction')) fail('Forståelsesdelen skal undersøge alle og ingen løsninger');
    if(lesson.id==='HF-MAT-C-05-11'&&(items[8].values.mode!=='coincident'||items[9].values.mode!=='parallel')) fail('Grafdelen skal undersøge sammenfaldende og parallelle linjer');
    if(lesson.id==='HF-MAT-C-05-06') {
      const seen=new Set();let repaired=0;
      for(let slot=0;slot<8;slot++) {
        const old=items[slot];
        const key=item=>`${item.values.a}:${item.values.b}:${item.values.root}:${item.values.degree||1}:${item.values.form||'standard'}`;
        if(!seen.has(key(old))) {seen.add(key(old));continue;}
        if(++repaired>2) fail('Qwen gentog for mange ligninger i øveopgaverne');
        let replacement;
        for(const offset of [1,-1,2,-2,3,-3,4,-4]) {
          const values={...old.values,root:old.values.root+offset};
          if(old.objective==='linearClaim') values.claim+=offset;
          try {
            const candidate=compose(lesson.id,{type:old.objective,title:'Løs ligningen',values},old.slot,old.variant);
            if(!seen.has(key(candidate))&&(old.objective!=='linearClaim'||candidate.answer===old.answer)) {
              replacement={...candidate,planVersion:old.planVersion,planFocus:old.planFocus,adjustedValues:true};break;
            }
          } catch { /* Try another small, checked change. */ }
        }
        if(!replacement) fail('En gentaget ligning kunne ikke erstattes sikkert');
        items[slot]=replacement;seen.add(key(replacement));
      }
    }
    const equations=items.slice(0,8).map(item=>equationKey(item.values));
    if(new Set(equations).size!==equations.length) fail('Qwen gentog den samme ligning i flere øveopgaver; brug nye a, b eller root for hvert trin');
    if(lesson.id==='HF-MAT-C-05-09'&&new Set(items.slice(0,8).map(item=>item.values.form)).size!==2) fail('Brug begge brøkligningsformer');
    if(lesson.id==='HF-MAT-C-05-10'&&new Set(items.slice(0,8).map(item=>item.values.form)).size!==3) fail('Brug alle tre kontrolformer');
    if(lesson.id==='HF-MAT-C-05-10'&&(items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Forståelsesdelen skal kontrollere både et rigtigt og et forkert forslag');
    if(lesson.id==='HF-MAT-C-05-12'&&(new Set(items.slice(0,8).map(item=>item.values.form)).size!==2||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('CAS-delen skal have begge ligningsformer og både rigtig og forkert kontrol');
    if(lesson.id==='HF-MAT-C-05-13'&&(new Set(items.slice(0,8).map(item=>item.values.context)).size!==2||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Tekstligningerne skal have begge sammenhænge og både rigtig og forkert kontrol');
    if(lesson.id.startsWith('HF-MAT-C-06-')&&(items[8].answer!=='Ja'||items[9].answer!=='Nej'||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3)) fail('Formelplanen skal dække tre delfærdigheder og både rigtig og forkert kontrol');
    if(lesson.id==='HF-MAT-C-06-05'&&new Set(items.slice(0,8).map(item=>item.values.mode)).size!==2) fail('Cirkelopgaverne skal have både eksakte og numeriske arealer');
    if(lesson.id==='HF-MAT-C-05-05'&&new Set(items.slice(0,8).map(item=>item.values.form)).size<2) fail('Brug både multiplikation og division i ligningsopgaverne');
  }
  if(lesson.id.startsWith('HF-MAT-C-07-')) {
    if(items[8].answer!=='Ja'||items[9].answer!=='Nej') fail('Procentplanen skal kontrollere både et rigtigt og et forkert svar');
    if(new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3) fail('Procentplanen skal dække tre delfærdigheder');
    if(lesson.id.endsWith('01')&&new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size!==2) fail('Procentplanen skal omregne begge veje');
    if(Number(lesson.id.slice(-2))>=5&&Number(lesson.id.slice(-2))<=8&&new Set(items.slice(0,8).map(item=>Math.sign(item.values.change))).size!==2) fail('Procentplanen skal have både stigninger og fald');
    if(lesson.id.endsWith('10')&&new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size!==2) fail('Procentpointplanen skal beregne både point og relativ procent');
  }
  if(lesson.id.startsWith('HF-MAT-C-08-')) {
    if(lesson.id==='HF-MAT-C-08-08'&&new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size!==2) fail('Renteomregning skal regne begge veje');
    if(lesson.id==='HF-MAT-C-08-09'&&new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size!==2) fail('Negativ rente skal regne både kapital og grænse');
    if(lesson.id==='HF-MAT-C-08-10'&&new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.answer)).size<2) fail('Opsparingerne skal krydse ved forskellige terminer');
    if(items[8].answer!=='Ja'||items[9].answer!=='Nej') fail('Renteplanen skal have rigtig og forkert kontrol');
    if(new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3) fail('Renteplanen skal dække tre begreber');
    if(lesson.id.endsWith('01')&&new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size!==2) fail('Renteplanen skal skelne mellem rente og kapital');
    if(lesson.id.endsWith('02')&&new Set(items.slice(0,8).map(item=>item.values.years)).size!==2) fail('Rentes rente skal arbejde med to og tre terminer');
    if(lesson.id.endsWith('06')&&new Set(items.slice(0,8).map(item=>Math.sign(item.values.rate))).size!==2) fail('Renteplanen skal have både positiv og negativ rente');
    if(lesson.id.endsWith('04')&&new Set(items.slice(0,8).map(item=>item.values.years)).size!==2) fail('Udledningen skal arbejde med både to og tre terminer');
  }
  if(lesson.id==='HF-MAT-C-09-01'&&(new Set(items.slice(0,8).map(item=>item.values.kind)).size!==2||items[8].answer!=='Ja'||items[9].answer!=='Nej'||items[3].answer!=='Ja'||items[6].answer!=='Nej')) fail('Funktionsplanen skal vise begge regler, en gyldig og en ugyldig relation');
  if(lesson.id==='HF-MAT-C-09-02'&&(new Set(items.slice(0,8).map(item=>item.values.context)).size!==2||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Variabelplanen skal dække begge situationer og tre begreber');
  if(lesson.id==='HF-MAT-C-09-03'&&(new Set(items.slice(0,8).map(item=>item.values.name)).size!==2||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Notationsplanen skal dække begge funktionsnavne og tre begreber');
  if(lesson.id==='HF-MAT-C-09-04'&&(new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size!==2||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Koordinatplanen skal dække akserne og begge koordinater');
  if(exponentialIds.includes(lesson.id)&&(new Set(items.slice(0,8).map(item=>Math.sign(item.values.rate))).size!==(lesson.id.endsWith('04')?3:2)||items.slice(0,8).filter(item=>item.input==='number'||lesson.id==='HF-MAT-C-11-11'&&item.input==='expression').length<5||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==2||new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size<2||new Set(items.slice(0,8).map(item=>item.values.x)).size!==2||items[4].answer!=='Nej'||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Eksponentialplanen skal kræve beregninger og dække vækst og fald');
  if(comparisonIds.includes(lesson.id)&&(new Set(items.slice(0,8).map(item=>item.values.context)).size!==3||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size!==3||!items.slice(0,8).some(item=>item.values.probe<item.values.cross)||!items.slice(0,8).some(item=>item.values.probe>item.values.cross)||items[2].answer!=='Ja'||items[5].answer!=='Nej'||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Sammenligningsplanen skal dække skæring og begge sider');
  if(contextIds.includes(lesson.id)&&(new Set(items.slice(0,8).map(item=>item.values.context)).size!==3||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Modelplanen skal dække tre situationer, begreber og beregninger');
  if(intersectionIds.includes(lesson.id)&&(new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||new Set(items.slice(0,8).map(item=>item.values.relation)).size!==3||!items.slice(0,8).some(item=>item.objective==='linearSolution'&&item.values.mode==='y')||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Skæringsplanen skal dække x, y og særtilfælde');
  if(pointIds.includes(lesson.id)&&(new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size<2||new Set(items.slice(0,8).map(item=>item.values.offset===0)).size!==2||!items.slice(0,8).some(item=>item.values.x<0)||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Punktplanen skal dække indsættelse, sammenligning og afvigelse');
  if(pairIds.includes(lesson.id)&&(new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||new Set(items.slice(0,8).map(item=>linearPairs.relation(item.values))).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej'||!items.some(item=>item.objective==='linearSolution'&&item.values.mode==='through'))) fail('Parallelplanen skal dække tre relationer og punktmetoden');
  if(zeroIds.includes(lesson.id)&&(items[3].values.a!==0||items[3].values.b===0||items[6].values.a!==0||items[6].values.b!==0||items[7].values.a===0||items[7].values.b%items[7].values.a===0||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Nulpunktplanen skal dække ét, ingen og alle nulpunkter samt brøksvar');
  if(growthIds.includes(lesson.id)&&(new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||new Set(items.slice(0,8).map(item=>Math.sign(item.values.rise))).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej'||!items.some(item=>item.objective==='linearSolution'&&item.values.rise%item.values.run!==0))) fail('Tilvækstplanen skal dække fortegn og brøkhældning');
  if(plotIds.includes(lesson.id)&&(new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||new Set(items.slice(0,8).map(item=>Math.sign(item.values.rise))).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej'||!items.some(item=>item.input==='graphPoint'&&item.values.run===2))) fail('Tegneplanen skal dække punkter, hældning og grafvalg');
  if(twoPointIds.includes(lesson.id)&&(new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||new Set(items.slice(0,8).map(item=>Math.sign(item.values.rise))).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej'||lesson.id==='HF-MAT-C-10-05'&&new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.mode)).size!==2)) fail('Topunktsplanen skal dække fortegn og tre begreber');
  if(propertyIds.includes(lesson.id)&&(new Set(items.slice(0,8).map(item=>Math.sign(lesson.id==='HF-MAT-C-10-03'?item.values.b:item.values.a))).size!==3||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Lineære egenskaber skal dække positive, negative og nul værdier');
  if(['HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(lesson.id)&&(new Set(items.slice(0,8).map(item=>item.values.form)).size!==2||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Grafplanen skal dække begge former og tre begreber');
  if(lesson.id==='HF-MAT-C-09-06'&&(new Set(items.slice(0,8).map(item=>item.values.form)).size!==2||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Værditabellen skal vise begge forskrifter, punkter og mønstre');
  if(lesson.id==='HF-MAT-C-09-05'&&(new Set(items.slice(0,8).map(item=>item.values.form)).size!==3||new Set(items.slice(0,8).filter(item=>item.objective==='linearSolution').map(item=>item.values.form)).size!==3||new Set(items.slice(0,8).filter(item=>item.objective==='linearBalance').map(item=>item.values.target)).size!==3||items[8].answer!=='Ja'||items[9].answer!=='Nej')) fail('Funktionsværdierne skal dække alle tre former og trin');
  if (new Set(items.map(item=>`${item.objective}:${JSON.stringify(item.values)}`)).size!==12) fail('Qwen gentog en opgave');
  const comparisons=items.filter(item=>item.objective==='compare');
  if (comparisons.length>=3&&new Set(comparisons.map(item=>item.answer)).size===1) {
    for (const index of [1,3]) {
      const old=comparisons[index];
      if (!old) continue;
      const values=old.answer==='='?
        {left:old.values.left,right:String(Math.round((comparisonNumber(old.values.right)+(index===1?0.1:-0.1))*100)/100).replace('.',',')}:
        {left:old.values.right,right:old.values.left};
      const adjusted=compose(lesson.id,{type:'compare',title:old.title,values},old.slot,old.variant);
      items[old.slot]={...adjusted,planVersion:PLAN_VERSION,planFocus:old.planFocus};
    }
  }
  if (comparisons.length>=3&&new Set(items.filter(item=>item.objective==='compare').map(item=>item.answer)).size<2) fail('Sammenligningsopgaverne har for ens svar');
  const claims=items.filter(item=>item.objective==='claim');
  if (claims.length>=3&&new Set(claims.map(item=>item.answer)).size===1) {
    for (const index of [1,3]) {
      const old=claims[index];
      if (!old) continue;
      const actual=math.evaluate(old.values.expression).fraction;
      const claim=old.answer==='Nej'?actual:math.evaluate(`(${actual})+1`).fraction;
      const adjusted=compose(lesson.id,{type:'claim',title:old.title,values:{expression:old.values.expression,claim}},old.slot,old.variant);
      items[old.slot]={...adjusted,planVersion:PLAN_VERSION,planFocus:old.planFocus};
    }
  }
  if (claims.length>=3&&new Set(items.filter(item=>item.objective==='claim').map(item=>item.answer)).size<2) fail('Påstandene har for ens svar');
  if (items[8].objective==='claim'&&items[9].objective==='claim'&&items[8].answer===items[9].answer) {
    const old=items[9],actual=math.evaluate(old.values.expression).fraction;
    const claim=old.answer==='Nej'?actual:math.evaluate(`(${actual})+1`).fraction;
    const adjusted=compose(lesson.id,{type:'claim',title:old.title,values:{expression:old.values.expression,claim}},old.slot,old.variant);
    items[9]={...adjusted,planVersion:PLAN_VERSION,planFocus:old.planFocus};
  }
  const rootClaims=items.filter(item=>item.objective==='rootClaim');
  const flipRootClaim=old=>{
    const actual=roots.root(old.values.degree,old.values.radicand);
    if (actual===null&&old.answer==='Nej') return null;
    const claim=old.answer==='Ja'?(actual===10?9:actual+1):actual;
    const adjusted=compose(lesson.id,{type:'rootClaim',title:old.title,values:{...old.values,claim}},old.slot,old.variant);
    return {...adjusted,planVersion:PLAN_VERSION,planFocus:old.planFocus};
  };
  if (rootClaims.length>=3&&new Set(rootClaims.map(item=>item.answer)).size===1) {
    const old=rootClaims.find(item=>roots.root(item.values.degree,item.values.radicand)!==null);
    if (!old) fail('Rodpåstandene kan ikke varieres');
    items[old.slot]=flipRootClaim(old);
  }
  if (items[8].objective==='rootClaim'&&items[9].objective==='rootClaim'&&items[8].answer===items[9].answer) {
    const changed=flipRootClaim(items[9])||flipRootClaim(items[8]);
    if (!changed) fail('Forståelsesopgaverne om rødder har for ens svar');
    items[changed.slot]=changed;
  }
  for (const kind of ['equationClaim','scientificClaim','variableClaim','expressionClaim','reduceClaim','transformClaim','substituteClaim','linearClaim','linearKind']) {
    const claims=items.filter(item=>item.objective===kind);
    const flip=old=>{
      const values={...old.values};
      if (kind==='equationClaim') {
        const root=roots.root(values.degree,values.radicand);
        if (root===null) return null;
        values.claim=old.answer==='Ja'?(root===10?9:root+1):root;
      } else if (kind==='scientificClaim') values.claimExponent=old.answer==='Ja'?(values.exponent===6?5:values.exponent+1):values.exponent;
      else if(kind==='variableClaim') values.claim=old.answer==='Ja'?(values.claim===500?499:values.claim+1):values.price*values.trips+values.fee;
      else if(kind==='expressionClaim') values.claim=old.answer==='Ja'?values.bags*values.inside+values.loose+1:values.bags*values.inside+values.loose;
      else if(kind==='reduceClaim') {values.claimCoefficient=values.first+values.second;const actual=values.loose+values.change;values.claimConstant=actual+(old.answer==='Ja'?(actual===17?-1:1):0);}
      else if(kind==='transformClaim') {const exact=polynomial.parse(algebraTransform.compose(lesson.id,'transformExpression',values).answer);values.claimX2=exact[2];values.claimX=exact[1];values.claimConstant=exact[0]+(old.answer==='Ja'?(exact[0]===30?-1:1):0);}
      else if(kind==='substituteClaim') {const exact=values.square*values.at*values.at+values.linear*values.at+values.constant;values.claim=exact+(old.answer==='Ja'?(exact===200?-1:1):0);}
      else if(kind==='linearClaim') values.claim=old.answer==='Ja'?(values.root===(lesson.id==='HF-MAT-C-05-04'?20:12)?values.root-1:values.root+1):values.root;
      else values.degree=old.answer==='Ja'?2:1;
      const adjusted=compose(lesson.id,{type:kind,title:old.title,values},old.slot,old.variant);
      return {...adjusted,planVersion:PLAN_VERSION,planFocus:old.planFocus};
    };
    if (claims.length>=3&&new Set(claims.map(item=>item.answer)).size===1) {
      const old=claims.find(item=>kind!=='equationClaim'||roots.root(item.values.degree,item.values.radicand)!==null);
      if (!old) fail('Påstandene kan ikke varieres');
      items[old.slot]=flip(old);
    }
    if (items[8].objective===kind&&items[9].objective===kind&&items[8].answer===items[9].answer) {
      const changed=flip(items[9])||flip(items[8]);
      if (!changed) fail('Forståelsesopgaverne har for ens svar');
      items[changed.slot]=changed;
    }
  }
  return items;
}
function reasoningFrom(base,slot,variant) {
  const item=compose(base.lessonId,{type:'reason',title:'Forklar metoden',values:{baseType:base.objective,baseValues:{...base.values}}},slot,variant);
  if (new Set(item.options).size!==3||!item.options.includes(item.answer)) fail('Ugyldige begrundelser');
  return {...item,source:'ai-bank-reasoning',planVersion:6,planFocus:'Begrund den matematiske metode'};
}
function reasoningItems(items,variants) {
  return [8,9].map(slot=>reasoningFrom(items[slot],slot,variants[slot]));
}
async function ensureReasoning(lesson) {
  const key=`${lesson.id}:reasoning`;
  if (pending.has(key)) return pending.get(key);
  const task=(async()=>{
    const slots=await Promise.all([8,9].map(slot=>storage.slotVariants(lesson.id,slot)));
    const missing=[8,9].filter((slot,index)=>!slots[index].some(item=>item.objective==='reason'));
    if (!missing.length) return;
    const items=[];
    for (const slot of missing) {
      const source=slots[slot-8].filter(item=>item.planVersion>=3&&item.objective!=='reason').sort((a,b)=>b.planVersion-a.planVersion)[0];
      if (!source) return;
      items.push(reasoningFrom(source,slot,await storage.nextVariant(lesson.id,slot)));
    }
    await storage.addExercises(items);
  })();
  pending.set(key,task);
  try { await task; } finally { pending.delete(key); }
}
async function generatePlanned(lesson,variants,ask=request) {
  if(['HF-MAT-C-05-06','HF-MAT-C-05-07','HF-MAT-C-05-08','HF-MAT-C-05-09','HF-MAT-C-05-10','HF-MAT-C-05-11','HF-MAT-C-05-12','HF-MAT-C-05-13','HF-MAT-C-06-01','HF-MAT-C-06-02','HF-MAT-C-06-03','HF-MAT-C-06-04','HF-MAT-C-06-05','HF-MAT-C-06-06'].includes(lesson.id)||lesson.id.startsWith('HF-MAT-C-07-')||lesson.id.startsWith('HF-MAT-C-08-')||(['HF-MAT-C-09-01','HF-MAT-C-09-02','HF-MAT-C-09-03','HF-MAT-C-09-04','HF-MAT-C-09-05','HF-MAT-C-09-06','HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(lesson.id)||propertyIds.includes(lesson.id)||twoPointIds.includes(lesson.id)||plotIds.includes(lesson.id)||growthIds.includes(lesson.id)||zeroIds.includes(lesson.id)||pairIds.includes(lesson.id)||pointIds.includes(lesson.id)||intersectionIds.includes(lesson.id)||contextIds.includes(lesson.id)||comparisonIds.includes(lesson.id)||exponentialIds.includes(lesson.id))) return generateSmallBatches(lesson,variants);
  const prompt=instruction(lesson);
  const accept=(items,raw)=>{
    if (process.env.MATHHUB_CAPTURE_CANDIDATE==='1') require('node:fs').writeFileSync(`scratch/${lesson.id}-planned-response.json`,JSON.stringify(raw,null,2));
    return items;
  };
  let issue;
  for(let attempt=0;attempt<2;attempt++) {
    let raw;
    try {
      raw=await ask(attempt?`${prompt}\nDit forrige svar blev afvist: ${issue}. Ret planen og alle 12 opgaver. Returnér kun komplet JSON.`:prompt,7500);
      return accept(plannedItems(lesson,raw,variants),raw);
    } catch(error) {
      if(raw) {
        issue=String(error.message).slice(0,240);
        let attemptedRepair=false;
        for(let repair=0;repair<2;repair++) {
          const match=/^Opgave (\d+):/.exec(issue);
          if(!match) break;
          const slot=Number(match[1])-1,original=raw.tasks?.[slot];
          if(!original||slot<0||slot>=12) break;
          attemptedRepair=true;
          const arithmeticRule=lesson.id.startsWith('HF-MAT-C-01-')&&['calculate','claim'].includes(original.type)
            ? 'values.expression skal være et rent regneudtryk som "(5+2)*3", uden lighedstegn og uden division med nul. Ved claim skal values.claim være en numerisk streng som "21". Skriv aldrig "undefined".' : '';
          const patch=await ask(`Ret KUN én ugyldig matematikopgave til lektionen ${lesson.title}. Behold type ${original.type} og samme delfærdighed: ${raw.plan?.[slot]?.focus||''}. Appen beregner selv facit og tegner SVG. ${arithmeticRule} Fejl: ${issue}. Oprindelig opgave: ${JSON.stringify(original).slice(0,500)}. Returnér KUN JSON som {"task":{"type":"${original.type}","title":"kort dansk titel","values":{...}}}. Værdierne skal være matematisk definerede og forskellige fra de øvrige opgaver.`,1200);
          if(patch?.task?.type!==original.type||typeof patch.task.title!=='string'||!patch.task.values||typeof patch.task.values!=='object') {issue='Den rettede opgave havde ugyldig struktur';break;}
          raw.tasks[slot]=patch.task;
          try {return accept(plannedItems(lesson,raw,variants),raw);}
          catch(repairedError) {issue=String(repairedError.message).slice(0,240);}
        }
        if(attemptedRepair) throw new Error(issue);
      }
      if((!raw&&!(error instanceof SyntaxError))||attempt) throw error;
      issue ||= String(error.message).slice(0,240);
    }
  }
}
const twoStepSequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
const checkSequence=['linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearBalance','linearSolution','linearClaim','linearClaim','linearClaim','linearClaim'];
const exponentialSequence=['linearSolution','linearSolution','linearBalance','linearSolution','linearClaim','linearSolution','linearBalance','linearSolution','linearClaim','linearClaim','linearSolution','linearSolution'];
const equationKey=values=>Number.isInteger(values.b)&&Number.isFinite(values.rate)&&Number.isInteger(values.x)&&Object.keys(values).every(key=>['b','rate','x','target','mode','claimValue','claimFactor100','claimB','claimDirection','claimTenths'].includes(key))?`exponential:${values.b}:${values.rate}:${values.x}`:['mobile','gym','transport'].includes(values.context)&&Number.isInteger(values.aA)?`comparison:${values.context}:${values.aA}:${values.aB}:${values.bA}:${values.cross}:${values.probe}`:['taxi','rental','subscription'].includes(values.context)&&Number.isInteger(values.a)&&Number.isInteger(values.b)&&Number.isInteger(values.x)?`context:${values.context}:${values.a}:${values.b}:${values.x}`:Number.isInteger(values.a)&&Number.isInteger(values.b)&&Number.isInteger(values.c)&&['cross','parallel','same'].includes(values.relation)?`intersection:${values.a}:${values.b}:${values.c}:${values.root??''}:${values.gap??''}:${values.relation}`:Number.isInteger(values.a)&&Number.isInteger(values.b)&&Number.isInteger(values.x)&&Number.isInteger(values.offset)?`pointLine:${values.a}:${values.b}:${values.x}:${values.offset}`:Number.isInteger(values.a)&&Number.isInteger(values.b)&&Number.isInteger(values.c)&&Number.isInteger(values.d)?`pair:${values.a}:${values.b}:${values.c}:${values.d}:${values.x??''}`:Number.isInteger(values.a)&&Number.isInteger(values.b)&&Object.keys(values).every(key=>['a','b','target','claimRoot','term'].includes(key))?`zero:${values.a}:${values.b}:${values.term||0}`:Number.isInteger(values.run)&&Number.isInteger(values.rise)&&Number.isInteger(values.x)?`plot:${values.run}:${values.rise}:${values.b}:${values.x}`:Number.isInteger(values.run)&&Number.isInteger(values.rise)&&Number.isInteger(values.x1)?`twoPoint:${values.run}:${values.rise}:${values.b}:${values.x1}`:Number.isInteger(values.dx)&&Number.isInteger(values.a)&&Number.isInteger(values.b)?`property:${values.a}:${values.b}:${values.x}:${values.dx}`:['taxi','tank'].includes(values.form)&&Number.isInteger(values.x)?`graph:${values.form}:${values.a}:${values.b}:${values.x}`:Number.isInteger(values.missing)&&Number.isInteger(values.start)&&['linear','square'].includes(values.form)?`table:${values.form}:${values.a}:${values.b}:${values.start}:${values.missing}`:['linear','square','rental'].includes(values.form)&&Number.isInteger(values.x)?`functionValue:${values.form}:${values.a}:${values.b}:${values.x}`:Number.isInteger(values.x)&&Number.isInteger(values.y)&&!values.kind&&!values.context?`point:${values.x}:${values.y}`:values.context==='sandwich'||values.context==='water'?`variables:${values.context}:${values.rate}:${values.x}`:['linear','square'].includes(values.kind)?`function:${values.kind}:${values.name??'f'}:${values.a}:${values.b}:${values.x}:${values.target??''}:${values.conflict??''}`:Number.isInteger(values.otherRate)?`compare:${values.principal}:${values.gap}:${values.rate}:${values.otherRate}`:values.mode==='capital'&&values.rate<0||values.mode==='threshold'?`decline:${values.principal}:${values.rate}:${values.years}:${values.mode}`:values.mode==='toAnnual'||values.mode==='toMonthly'?`monthly:${values.mode}:${values.rate}`:Number.isInteger(values.principal)?`interest:${values.principal}:${values.rate}:${values.years}`:Number.isInteger(values.first)?`successive:${values.base}:${values.first}:${values.second}`:Number.isInteger(values.before)?`points:${values.before}:${values.after}`:Number.isInteger(values.change)?`change:${values.change}:${values.base}`:Number.isInteger(values.percent)?`percent:${values.percent}:${values.whole??''}`:values.shape?`${values.shape}:${values.width}:${values.height}`:values.mode==='exact'||values.mode==='numeric'?`circle:${values.mode}:${values.radius??values.area}`:Number.isInteger(values.start)&&Number.isInteger(values.rate)?`work:${values.start}:${values.rate}:${values.time}`:values.form==='sum'||values.form==='constants'?`${values.form}:${values.p}:${values.q}:${values.k??''}:${values.root}`:['standard','both','parentheses','linear','square'].includes(values.form)?`${values.form}:${values.a}:${values.b??values.inside}:${values.d??''}:${values.root}`:`${values.context??''}:${values.a}:${values.b??values.inside}:${values.d??''}:${values.root}`;
function variedValues(lessonId,base,shift,objective,truth) {
  if(exponentialIds.includes(lessonId)) {
    if(lessonId.endsWith('05')) {
      const magnitudes=Math.abs(base.rate)<5?[0.5,3.5,4.2]:[5,10,20,25];
      const magnitude=magnitudes[(magnitudes.indexOf(Math.abs(base.rate))+shift+magnitudes.length*10)%magnitudes.length];
      const rate=Math.sign(base.rate)*magnitude,b=100*(1+((base.b/100-1+shift+40)%10));
      const values={...base,b,rate};
      if(objective==='linearClaim') {const tenths=Math.round(rate*10);values.claimTenths=truth==='Ja'?tenths:tenths+10;}
      return values;
    }
    const rates=[5,10,20,25],sign=Math.sign(base.rate),rate=sign*rates[(rates.indexOf(Math.abs(base.rate))+shift+40)%rates.length],b=100*(1+((base.b/100-1+shift+40)%10));
    const values={...base,b,rate};
    if(objective==='linearClaim') {if(lessonId.endsWith('01')||lessonId.endsWith('06')) {const actual=exponentialFoundation.exponential(b,rate,base.x);values.claimValue=truth==='Ja'?actual:String(Number(actual)+1);}else if(lessonId.endsWith('03')||lessonId.endsWith('10')||lessonId.endsWith('11')) values.claimB=truth==='Ja'?b:b+100;else if(lessonId.endsWith('12')) {const total=exponentialFoundation.intervalPercent(rate,base.x);values.claimPercent=truth==='Ja'?total:String(Number(total)+1);}else if(lessonId.endsWith('04')) {const direction=rate>0?'voksende':rate<0?'aftagende':'konstant';values.claimDirection=truth==='Ja'?direction:direction==='voksende'?'aftagende':'voksende';}else values.claimFactor100=100+rate+(truth==='Ja'?0:5);}
    return values;
  }
  if(comparisonIds.includes(lessonId)) {
    const cross=2+((base.cross-2+shift+28)%7),bA=20+5*((base.bA/5-4+shift+28)%9);
    const side=Math.sign(base.probe-base.cross),probe=side<0?Math.max(0,cross-1):side>0?Math.min(12,cross+2):cross;
    const values={...base,cross,bA,probe};
    if(objective==='linearClaim') {const correct=compareLinear.cheaper(values);values.claimCheaper=truth==='Ja'?correct:correct==='A'?'B':'A';}
    return values;
  }
  if(contextIds.includes(lessonId)) {
    const a=5*(1+(base.a/5+shift)%8),b=5*(2+(base.b/5+shift+40)%19),x=1+(base.x+shift)%8;
    const values={...base,a,b:a===b?b+5:b,x};
    if(objective==='linearClaim') values.claim=truth==='Ja'?a*x+values.b:a*x+values.b+5;
    return values;
  }
  if(intersectionIds.includes(lessonId)) {
    const relation=base.relation,a=base.a===0?0:Math.sign(base.a)*(1+(Math.abs(base.a)+shift)%3),c=relation==='cross'?(a===3?2:a+1):a;
    const b=-3+(base.b+3+shift+40)%7,root=relation==='cross'?-2+(base.root+2+shift+40)%5:base.root;
    const values={...base,a,b,c,root};
    if(objective==='linearClaim') values.claimRelation=truth==='Ja'?relation:relation==='cross'?'parallel':'cross';
    return values;
  }
  if(pointIds.includes(lessonId)) {
    const a=base.a===0?0:Math.sign(base.a)*(1+(Math.abs(base.a)+shift)%3),b=-4+(base.b+4+shift+40)%9,x=-2+(base.x+2+shift+40)%5;
    return {...base,a,b,x};
  }
  if(pairIds.includes(lessonId)) {
    const relation=linearPairs.relation(base),sign=Math.sign(base.a),a=sign===0?0:sign*(1+(Math.abs(base.a)+shift)%3),b=-4+(base.b+4+shift+40)%9;
    const c=relation==='skærende'?a===3?2:a+1:a;
    const gap=relation==='sammenfaldende'?0:relation==='parallelle'?Math.sign(base.d-base.b)*(1+(Math.abs(base.d-base.b)+shift)%3):2;
    let d=b+gap;if(d>6||d< -6)d=b-gap;
    const x=base.x??1,y=a*x+d,values={...base,a,b,c,d,...(base.mode==='through'?{x,y}:{})};
    if(objective==='linearClaim') values.claimRelation=truth==='Ja'?relation:relation==='parallelle'?'skærende':'parallelle';
    return values;
  }
  if(zeroIds.includes(lessonId)) {
    if(base.a===0) return {...base,b:base.b===0?0:Math.sign(base.b)*(1+(Math.abs(base.b)+shift)%8),...(base.b===0?{term:2+(shift+Math.abs(base.term||0))%4}:{})};
    const sign=Math.sign(base.a),fraction=base.b%base.a!==0;
    const a=sign*(fraction?2:1+(Math.abs(base.a)+shift)%3);
    const rootSign=Math.sign(-base.b/base.a),size=1+(Math.abs(Math.trunc(-base.b/base.a))+shift)%2;
    const b=fraction?-a*rootSign*(size-0.5):-a*rootSign*size;
    const values={...base,a,b};
    if(objective==='linearClaim') values.claimRoot=truth==='Ja'?-b/a:-b/a+1;
    return values;
  }
  if(growthIds.includes(lessonId)) {
    const sign=Math.sign(base.rise),fraction=base.rise%base.run!==0,run=fraction?2:1+(base.run-1+shift)%3;
    const rise=sign===0?0:sign*(fraction?[1,3,5][(Math.abs(base.rise)+shift)%3]:run*(1+(Math.abs(base.rise/base.run)+shift)%3));
    const x1=fraction?0:-2+(base.x1+2+shift+30)%5,b=-5+(base.b+5+shift+30)%11;
    const values={...base,run,rise,x1,b};
    if(objective==='linearClaim') values.claimDelta=truth==='Ja'?rise:rise+1;
    return values;
  }
  if(plotIds.includes(lessonId)) {
    const sign=Math.sign(base.rise),fraction=base.rise%base.run!==0,run=fraction?2:1;
    const rise=sign===0?0:sign*(fraction?[1,3][(Math.abs(base.rise)+shift)%2]:1+(Math.abs(base.rise)+shift)%2);
    const x=base.x,b=-3+(base.b+3+shift+30)%7;
    const safeB=Math.abs(rise/run*x+b)<=6?b:0,values={...base,run,rise,b:safeB,x};
    if(objective==='linearClaim') values.claim=truth==='Ja'?linePlot.value(values):linePlot.value(values)+1;
    return values;
  }
  if(twoPointIds.includes(lessonId)) {
    const graph=lessonId==='HF-MAT-C-10-05',onePointFormula=lessonId==='HF-MAT-C-10-10',intercept=lessonId==='HF-MAT-C-10-08'||onePointFormula,formula=lessonId==='HF-MAT-C-10-09'||onePointFormula,sign=Math.sign(base.rise),signB=Math.sign(base.b);
    const run=onePointFormula&&base.rise%base.run!==0?2:graph?2+(base.run-2+shift)%3:1+(base.run-1+shift)%3;
    const a=sign===0?0:sign*(1+(Math.abs(base.rise/base.run)-1+shift+30)%3);
    const rise=onePointFormula&&base.rise%base.run!==0?sign*[1,3,5][(Math.abs(base.rise)+shift+12)%3]:graph?sign===0?0:sign*(1+(Math.abs(base.rise)-1+shift)%6):a*run;
    const b=intercept||formula||graph&&base.mode==='b'?signB===0?0:signB*(1+(Math.abs(base.b)-1+shift)%5):-5+(base.b+5+shift+110)%11;
    const x1=graph?0:onePointFormula?rise%run!==0?[-2,2][(Math.abs(base.x1)+shift)%2]:[-2,-1,1,2][(Math.abs(base.x1)+shift)%4]:intercept?[-2,-1,1][(Math.abs(base.x1)+shift)%3]:-2+(base.x1+2+shift+40)%4;
    const values={...base,run,rise,b,x1};
    if(objective==='linearClaim') {if(intercept||formula||graph&&base.mode==='b') values.claimB=truth==='Ja'?b:b+1;else values.claimRise=truth==='Ja'?rise:rise+run;}
    return values;
  }
  if(propertyIds.includes(lessonId)) {
    const signA=Math.sign(base.a),signB=Math.sign(base.b);
    const a=lessonId==='HF-MAT-C-10-03'?-4+(base.a+4+shift+90)%9:signA===0?0:signA*(1+(Math.abs(base.a)-1+shift)%4);
    const b=lessonId==='HF-MAT-C-10-03'?signB===0?0:signB*(1+(Math.abs(base.b)-1+shift)%5):-5+(base.b+5+shift+110)%11;
    const values={...base,a,b,x:-2+(base.x+2+shift+30)%3,dx:1+(base.dx-1+shift)%2};
    if(objective==='linearClaim') {if(lessonId==='HF-MAT-C-10-04') values.claimBehavior=truth==='Ja'?linearProperties.behavior(a):linearProperties.behavior(a)==='voksende'?'aftagende':'voksende';else values.claim=truth==='Ja'?(lessonId==='HF-MAT-C-10-02'?a:b):(lessonId==='HF-MAT-C-10-02'?a:b)+1;}
    return values;
  }
  if(['HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(lessonId)) {
    const x=lessonId==='HF-MAT-C-09-07'?-2+(base.x+2+shift+50)%5:(base.x+shift+60)%6;
    const values={...base,x};
    if(objective==='linearClaim') {const actual=functionGraph.value(values);values.claim=truth==='Ja'?actual:actual+1;}
    return values;
  }
  if(lessonId==='HF-MAT-C-09-06') {
    const values={...base,start:-3+(base.start+3+shift)%5};
    if(objective==='linearClaim') {const actual=functionTable.value(values,values.start+values.missing);values.claim=truth==='Ja'?actual:actual+1;}
    return values;
  }
  if(lessonId==='HF-MAT-C-09-05') {
    const x=base.form==='rental'?1+(base.x-1+shift+50)%5:-3+(base.x+3+shift+90)%9;
    const values={...base,x};
    if(objective==='linearClaim') {const actual=functionFollowup.valueAt(values);values.claim=truth==='Ja'?actual:actual+1;}
    return values;
  }
  if(lessonId==='HF-MAT-C-09-04') {
    const vary=n=>n===0?0:Math.sign(n)*(1+(Math.abs(n)-1+shift)%5);
    const values={...base,x:vary(base.x),y:vary(base.y)};
    if(objective==='linearClaim') {values.claimX=truth==='Ja'?values.x:values.x===5?4:values.x+1;values.claimY=values.y;}
    return values;
  }
  if(lessonId==='HF-MAT-C-09-02') {
    const x=1+(base.x-1+shift+80)%8,values={...base,x};
    if(objective==='linearClaim') {const actual=base.rate*x;values.claim=truth==='Ja'?actual:actual+base.rate;}
    return values;
  }
  if(lessonId==='HF-MAT-C-09-03') {
    const x=-3+(base.x+3+shift+90)%9,values={...base,x};
    if(objective==='linearClaim') {const actual=functionFollowup.functionValue(values);values.claim=truth==='Ja'?actual:actual+1;}
    return values;
  }
  if(lessonId==='HF-MAT-C-09-01') {
    const values={...base,x:-3+((base.x+3+shift+90)%9)};
    if(objective==='linearClaim') {const actual=functionIntro.value(values);values.claim=truth==='Ja'?actual:actual+1;}
    return values;
  }
  if(lessonId==='HF-MAT-C-08-10') {
    const principal=1000+100*((base.principal/100-10+shift+210)%21),gap=Math.min(base.gap,Math.floor(principal/500)*100);
    const values={...base,principal,gap};
    if(objective==='linearClaim') {const n=interestAdvanced.crossing(values);values.claimYears=truth==='Ja'?n:n===1?2:n-1;}
    return values;
  }
  if(lessonId==='HF-MAT-C-08-09') {
    const rates=[-5,-10,-20],principal=500+100*((base.principal/100-5+shift+460)%46),rate=rates[(rates.indexOf(base.rate)+Math.floor(shift/46)+30)%rates.length];
    const values={...base,principal,rate};
    if(objective==='linearClaim') {if(base.mode==='capital') {const actual=interestFoundation.capitalCents(principal,rate,base.years);values.claimCents=truth==='Ja'?actual:actual+100;} else values.claimYears=truth==='Ja'?base.years:base.years-1;}
    return values;
  }
  if(lessonId==='HF-MAT-C-08-08') {
    const rates=base.mode==='toAnnual'?[1,2,3,4]:[6,12,18,24],rate=rates[(rates.indexOf(base.rate)+shift+40)%rates.length];
    const values={...base,rate};
    if(objective==='linearClaim') values.claimRate100=truth==='Ja'?(base.mode==='toAnnual'?interestAdvanced.annualHundredths(rate):interestAdvanced.monthlyHundredths(rate)):(base.mode==='toAnnual'?interestAdvanced.annualHundredths(rate):interestAdvanced.monthlyHundredths(rate))+1;
    return values;
  }
  if(lessonId.startsWith('HF-MAT-C-08-')) {
    const rates=lessonId.endsWith('06')?[-10,-5,2,5,10,15]:[2,5,10,15],principal=500+100*((base.principal/100-5+shift+460)%46),rate=rates[(rates.indexOf(base.rate)+Math.floor(shift/46)+60)%rates.length];
    const values={...base,principal,rate};
    if(objective==='linearClaim'&&lessonId.endsWith('07')) values.claimYears=truth==='Ja'?values.years:values.years-1;
    else if(objective==='linearClaim'&&lessonId.endsWith('06')) values.claimRate=truth==='Ja'?rate:rate+1;
    else if(objective==='linearClaim') {const actual=lessonId.endsWith('01')&&values.mode==='interest'?principal*rate:lessonId.endsWith('05')?principal*100:interestFoundation.capitalCents(principal,rate,values.years);values.claimCents=truth==='Ja'?actual:actual+100;}
    return values;
  }
  if(lessonId==='HF-MAT-C-07-09') {
    const magnitudes=[10,20,30],first=Math.sign(base.first)*magnitudes[(magnitudes.indexOf(Math.abs(base.first))+shift)%3],second=Math.sign(base.second)*magnitudes[(magnitudes.indexOf(Math.abs(base.second))+Math.floor(shift/3))%3];
    const values={...base,base:100+100*((base.base/100-1+Math.floor(shift/9))%10),first,second};
    if(objective==='linearClaim') {const result=values.base*(100+first)*(100+second)/10000;values.claim=truth==='Ja'?result:result+1;}
    return values;
  }
  if(lessonId==='HF-MAT-C-07-10') {
    const starts=[20,25,40,50],before=starts[(starts.indexOf(base.before)+shift)%4],difference=Math.sign(base.after-base.before)*[5,10,15,20][Math.floor(shift/4)%4],after=before+difference;
    const values={...base,before,after};
    if(objective==='linearClaim') values.claim=truth==='Ja'?difference:difference+1;
    return values;
  }
  if(lessonId==='HF-MAT-C-07-08') {
    const magnitudes=[5,10,15,20,25,30,40],change=Math.sign(base.change)*magnitudes[(magnitudes.indexOf(Math.abs(base.change))+shift)%magnitudes.length];
    const values={...base,change,base:100+100*((base.base/100-1+Math.floor(shift/7))%10)};
    if(objective==='linearClaim') values.claim=truth==='Ja'?change:change+1;
    return values;
  }
  if(lessonId.startsWith('HF-MAT-C-07-')&&Number(lessonId.slice(-2))>=5) {
    const choices=percentageChange.changes,change=choices[(choices.indexOf(base.change)+shift+choices.length*10)%choices.length];
    const values={...base,change,base:100+100*((base.base/100-1+Math.floor(shift/choices.length)+10)%10)};
    if(objective==='linearClaim') values.claim=truth==='Ja'?(lessonId.endsWith('07')?values.base*(100+change)/100:change):(lessonId.endsWith('07')?values.base*(100+change)/100+1:change+1);
    return values;
  }
  if(lessonId.startsWith('HF-MAT-C-07-')) {
    const choices=lessonId.endsWith('01')?[5,10,15,20,25,30,40,50,60,75,80,125,150]:lessonId.endsWith('04')?[5,10,15,20,25,30,40,50]:[5,10,15,20,25,30,40,50,60,75,80];
    const percent=choices[(choices.indexOf(base.percent)+shift+choices.length*10)%choices.length];
    const values={...base,percent};
    if(lessonId.endsWith('02')) values.whole=100+100*((base.whole/100-1+Math.floor(shift/choices.length)+10)%10);
    if(lessonId.endsWith('04')) values.whole=200+100*((base.whole/100-2+Math.floor(shift/choices.length)+9)%9);
    if(lessonId.endsWith('03')) values.whole=20+20*((base.whole/20-1+Math.floor(shift/choices.length)+10)%10);
    if(lessonId.endsWith('03')&&values.whole*percent%100) values.whole=100;
    if(objective==='linearClaim') {const result=lessonId.endsWith('01')?values.percent:lessonId.endsWith('02')?values.whole*values.percent/100:lessonId.endsWith('03')?values.percent:values.whole;values.claim=truth==='Ja'?result:result+1;}
    return values;
  }
  if(base.shape) {
    const rectangle=base.shape==='rectangle';
    const values={...base,width:rectangle?2+(base.width-2+shift+22)%11:4+2*((base.width/2-2+shift+14)%7)};
    const result=['HF-MAT-C-06-03','HF-MAT-C-06-04'].includes(lessonId)?values.height:(rectangle?values.width:values.width/2)*values.height;
    if(objective==='linearClaim') values.claim=truth==='Ja'?result:result+1;
    return values;
  }
  if(lessonId==='HF-MAT-C-06-05') {
    const values=base.mode==='exact'?{...base,radius:2+(base.radius-2+shift+22)%11}:{...base,area:50+(base.area-50+shift+502)%251};
    if(objective==='linearClaim') values.claim=truth==='Ja'?values.radius:-values.radius;
    return values;
  }
  if(lessonId==='HF-MAT-C-06-06') {
    const start=100+10*((base.start/10-10+shift+42)%21),time=Math.min(base.time,Math.floor((start-1)/base.rate));
    const values={...base,start,time};
    if(objective==='linearClaim') {const result=start-base.rate*time;values.claim=truth==='Ja'?result:result+base.rate;}
    return values;
  }
  const step=lessonId==='HF-MAT-C-05-13'&&base.context==='tickets'?shift*5:shift;
  const values={...base,root:base.root+step};
  if(objective==='linearClaim') values.claim+=step;
  return values;
}
async function generateSmallBatches(lesson,variants,requestBatch=request) {
  if(!['HF-MAT-C-05-06','HF-MAT-C-05-07','HF-MAT-C-05-08','HF-MAT-C-05-09','HF-MAT-C-05-10','HF-MAT-C-05-11','HF-MAT-C-05-12','HF-MAT-C-05-13','HF-MAT-C-06-01','HF-MAT-C-06-02','HF-MAT-C-06-03','HF-MAT-C-06-04','HF-MAT-C-06-05','HF-MAT-C-06-06'].includes(lesson.id)&&!lesson.id.startsWith('HF-MAT-C-07-')&&!lesson.id.startsWith('HF-MAT-C-08-')&&!(['HF-MAT-C-09-01','HF-MAT-C-09-02','HF-MAT-C-09-03','HF-MAT-C-09-04','HF-MAT-C-09-05','HF-MAT-C-09-06','HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(lesson.id)||propertyIds.includes(lesson.id)||twoPointIds.includes(lesson.id)||plotIds.includes(lesson.id)||growthIds.includes(lesson.id)||zeroIds.includes(lesson.id)||pairIds.includes(lesson.id)||pointIds.includes(lesson.id)||intersectionIds.includes(lesson.id)||contextIds.includes(lesson.id)||comparisonIds.includes(lesson.id)||exponentialIds.includes(lesson.id))) fail('Small-batch generation is not configured for this lesson');
  const plan=[],tasks=[],seen=new Set(),adjustedSlots=new Set(),adjustedTypes=new Set(),derivedSlots=new Set();
  for(const start of ['HF-MAT-C-05-07','HF-MAT-C-05-11'].includes(lesson.id)?[0,4,10]:[0,4,8]) {
    if(start===10) for(const [slot,sourceSlot,mode] of [[8,2,'identity'],[9,5,'contradiction']]) {
      const base=tasks[sourceSlot].values;
      const graph=lesson.id==='HF-MAT-C-05-11',specialMode=graph?(mode==='identity'?'coincident':'parallel'):mode;
      tasks.push({type:'linearClaim',title:graph?'Undersøg grafernes skæring':'Undersøg ligningens løsninger',values:{a:base.a,b:base.b,d:base.a,claim:base.claim,mode:specialMode}});
      plan.push({type:'linearClaim',focus:mode==='identity'?'Forklar hvorfor alle tal opfylder ligningen':'Forklar hvorfor ingen tal opfylder ligningen'});
      derivedSlots.add(slot);
    }
    const required=(exponentialIds.includes(lesson.id)?exponentialSequence:lesson.id==='HF-MAT-C-05-10'?checkSequence:twoStepSequence).slice(start,start+(start===10?2:4));
    let valuesContract=lesson.id==='HF-MAT-C-05-10'?'ALLE opgaver kræver form, a, root og claim. form=standard: a 2..6, b -9..9, root -6..9, claim -9..12. form=both: samme samt d 1..5 forskellig fra a. form=parentheses: a 2..5, inside -5..-1 eller 1..5, root og claim som før; UDELAD b og d. Appen beregner højresiden og venstre/højre værdi. Ingen operation. Brug ALLE tre former blandt de første 8; claim skal både være rigtig og forkert. Eksempel values: {"form":"both","a":3,"b":2,"d":2,"root":7,"claim":7}.':lesson.id==='HF-MAT-C-05-09'?'form er sum eller constants; p og q er FORSKELLIGE heltal 2..6; root er heltal -20..20. Ved form=sum er ligningen x/p+x/q=c, og k skal UDELADES. Ved form=constants er ligningen x/p+k=x/q+e; k er heltal -5..-1 eller 1..5. Appen beregner c og e eksakt. Ved linearBalance: operation=clear. Ved linearClaim: claim heltal -20..20. Bland begge former i de første 8 opgaver; brug mindst to nævnerpar. Eksempel values: {"form":"sum","p":2,"q":3,"root":12,"operation":"clear"}.':lesson.id==='HF-MAT-C-05-08'?'a=2..5, inside=-5..-1 eller 1..5, d=0..4 og d må IKKE være lig a, root=-6..9, claim=-9..12 ved linearClaim. Ligningen er a(x+inside)=dx+e; appen beregner e=(a-d)*root+a*inside. Ved linearBalance: operation=expand. Eksempel values: {"a":3,"inside":2,"d":4,"root":-5,"operation":"expand"}. Variér fortegn for inside og brug både d=0 og d>0.':lesson.id==='HF-MAT-C-05-07'?'a=2..6, d=1..5, a>d, b=-9..-1 eller 1..9, root=-6..9, claim=-9..12 ved linearClaim. Ligningen er ax+b=dx+e, og appen beregner e=(a-d)*root+b. Ved linearBalance: operation=subtractX og amount=d. Eksempel values: {"a":5,"b":-1,"d":3,"root":9,"operation":"subtractX","amount":3}. Lav kun ligninger med præcis én løsning; appen står selv for specialtilfælde.': 'a=2..6, b=-9..-1 eller 1..9 (ALDRIG 0), root=-6..9, claim=-9..12 ved linearClaim. Højresiden er a*root+b. Ved linearBalance: operation=subtract hvis b>0 og add hvis b<0, amount=|b|. Eksempel values: {"a":3,"b":7,"root":5,"operation":"subtract","amount":7}.';
    if(lesson.id==='HF-MAT-C-05-11') valuesContract='a=1..3, d=0..2, a>d, b=-4..4, root=-5..5. Appen beregner g(x)=dx+e, hvor e=(a-d)*root+b. Ved linearBalance: probe=-2..2. Ved linearClaim: claim=-6..6. Lav kun grafer med præcis ét skæringspunkt; appen skaber selv parallelle og sammenfaldende linjer. Eksempel values: {\"a\":2,\"b\":1,\"d\":1,\"root\":3,\"probe\":0}. Variér hældning, skæring og fortegn.';
    if(lesson.id==='HF-MAT-C-05-12') valuesContract='CAS-opgaver. Brug form=linear med a=2..6, b=-9..9, root=-6..9 ELLER form=square med a=1,b=0,root=2..9. For linearClaim: claim=-9..12, både sand og falsk. Den kvadratiske form x²=root² har TO løsninger. Appen beregner ligning, CAS-kommando, facit og kontrol. Brug begge former og varier tallene. Eksempel values: {"form":"linear","a":3,"b":7,"root":5,"claim":5}. Ingen andre felter.';
    if(lesson.id==='HF-MAT-C-05-13') valuesContract='Tekstligninger. context=rental: a er pris pr. time, et multiplum af 5 fra 10..40; b er fast oprettelse, multiplum af 5 fra 10..80; root er antal timer 1..9. context=tickets: a er antal billetter 2..6; b er et samlet gebyr, multiplum af 5 fra 5..50; root er billetprisen 25..125 i trin på 5. Appen beregner total, spørgsmål, korrekt ligning og facit. Ved linearClaim: claim er en foreslået værdi, både sand og falsk. Brug begge kontekster. Eksempel values: {"context":"tickets","a":4,"b":20,"root":60,"claim":60}. Ingen andre felter.';
    if(lesson.id.startsWith('HF-MAT-C-06-')) {const rectangle=['HF-MAT-C-06-01','HF-MAT-C-06-03'].includes(lesson.id),inverse=['HF-MAT-C-06-03','HF-MAT-C-06-04'].includes(lesson.id);valuesContract=`${rectangle?'Rektangel: shape=rectangle, width=2..12 m, height=2..9 m.':'Trekant: shape=triangle, width er lige grundlinje 4..16 cm, height=2..10 cm.'} ${inverse?'Eleven isolerer og beregner den ukendte højde fra arealet. Ved linearBalance: target=step, formula eller unit. Ved linearClaim er claim=1..12 en foreslået højde.':'Eleven lærer og bruger arealformlen. Ved linearBalance: target=meaning, formula eller unit. Ved linearClaim er claim=1..160 et foreslået areal.'} Appen udregner facit og tegner figuren. Eksempel values: ${JSON.stringify({shape:rectangle?'rectangle':'triangle',width:rectangle?4:8,height:rectangle?3:5,target:inverse?'step':'meaning',claim:inverse?rectangle?3:5:rectangle?12:20})}. Variér målene.`;}
    if(lesson.id==='HF-MAT-C-06-05') valuesContract='Cirkel A=πr². mode=exact: radius er heltal 2..12, appen bruger A=radius²π. mode=numeric: area er heltal 50..300 cm², appen beregner r=√(area/π) afrundet til to decimaler. Ved linearBalance: target=step, formula eller sign. Ved linearClaim er mode altid exact og claim et heltal -12..12, fx -radius er IKKE en geometrisk radius. Brug både exact og numeric i de første 8. Eksempler values: {"mode":"exact","radius":4,"target":"step","claim":-4} eller {"mode":"numeric","area":100}. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-06-06') valuesContract='Restarbejde: start er heltal 100..300 og multiplum af 10 m², rate er 5,10,15 eller 20 m² pr. time, time er heltal 1..10, og rate*time skal være MINDRE end start. Appen beregner R=start-rate*time. Ved linearBalance: target=meaning,formula eller unit. Ved linearClaim: claim heltal 0..300 som foreslået restareal. Eksempel values: {"start":150,"rate":10,"time":4,"target":"formula","claim":110}. Variér start, rate og tid.';
    if(lesson.id.startsWith('HF-MAT-C-07-')) valuesContract={
      'HF-MAT-C-07-01':'Hvad betyder procent: percent=5,10,15,20,25,30,40,50,60,75,80,125 eller 150. linearBalance target=meaning,fraction eller whole. linearSolution mode=toDecimal eller toPercent. linearClaim claim er foreslået procenttal. Appen laver facit og procentgitter.',
      'HF-MAT-C-07-02':'Beregn procentdel: percent=5,10,15,20,25,30,40,50,60,75 eller 80; whole=100,200,...,1000 kr. linearBalance target=decimal,operation eller whole. linearClaim claim er foreslået kronebeløb. Appen beregner delen.',
      'HF-MAT-C-07-03':'Beregn procentandel: percent=5,10,15,20,25,30,40,50,60,75 eller 80; whole=20,40,...,200 elever. Appen beregner delen=whole*percent/100. linearBalance target=numerator,denominator eller operation. linearClaim claim er foreslået procenttal.',
      'HF-MAT-C-07-04':'Oprindelig pris efter rabat: percent=5,10,15,20,25,30,40 eller 50 i rabat; whole=200,300,...,1000 kr oprindelig pris. Appen beregner ny pris; vis IKKE den oprindelige pris i opgaveteksten. linearBalance target=remaining,factor eller operation. linearClaim claim er foreslået oprindelig pris.',
      'HF-MAT-C-07-05':'Vækstrate: change er procentvis ændring med fortegn, -40,-30,-25,-20,-15,-10,-5 eller 5,10,15,20,25,30,40. base=100,200,...,1000 kr. Appen beregner r=change/100. linearBalance target=sign,rule eller meaning. linearClaim claim er foreslået change, som svarer til r=claim/100.',
      'HF-MAT-C-07-06':'Fremskrivningsfaktor: samme change og base som ovenfor. Appen beregner F=1+change/100. linearBalance target=factorRule,compare eller whole. linearClaim claim er foreslået change, som svarer til F=1+claim/100.',
      'HF-MAT-C-07-07':'Slutpris efter procentændring: samme change og base som ovenfor. Appen beregner slutprisen=base×(1+change/100). linearBalance target=factor,operation eller direction. linearClaim claim er foreslået slutpris i kroner.'
      ,'HF-MAT-C-07-08':'Find procentvis ændring: base er begyndelsespris 100,200,...,1000 kr, change er -40,-30,-25,-20,-15,-10,-5 eller 5,10,15,20,25,30,40 procent. Appen beregner slutpris og (slut−start)/start×100. linearBalance target=difference,reference eller sign. linearClaim claim er foreslået procentændring.'
      ,'HF-MAT-C-07-09':'Gentagne procentændringer: base=100,200,...,1000 kr; first og second er hver -30,-20,-10,10,20 eller 30 procent. Appen beregner slutpris med to faktorer. linearBalance target=firstFactor,secondFactor eller order. linearClaim claim er foreslået slutpris i kroner. Brug både stigninger og fald.'
      ,'HF-MAT-C-07-10':'Procentpoint: before er 20,25,40 eller 50 procent; after er en anden andel 5..90 procent i trin på 5, højst 20 procentpoint væk. Appen beregner forskel i procentpoint og relativ ændring i procent. linearBalance target=points,reference eller relative. linearSolution mode=points eller relative. linearClaim claim er foreslået forskel i procentpoint.'
    }[lesson.id];
    if(lesson.id==='HF-MAT-C-09-07') valuesContract='Byg graf fra forskrift. form=linear: f(x)=a*x+b med a=1..3 og b=-2..2. form=square: g(x)=x²+b med a=1 og b=-2..2. x=-2..2. Appen beregner punkter og tegner koordinatsystem. linearBalance target=steps,shape eller point. linearClaim claim er foreslået y -10..20. Brug begge former og varier punkterne. Ingen facit eller SVG.';
    if(exponentialIds.includes(lesson.id)) valuesContract=lesson.id.endsWith('03')?'Begyndelsesværdi b i f(x)=b*a^x. b=100..1000 i trin 100, rate=-25,-20,-10,-5 eller 5,10,20,25 procent, x=2 eller 3. Appen beregner a=1+rate/100, f(1) og f(x) eksakt; eleven finder b ved at dividere den kendte funktionsværdi med a eller a^x. linearBalance target=zero,axis eller meaning. linearSolution mode=fromOne eller fromX. linearClaim claimB er foreslået startværdi. Variér b og positiv/negativ udvikling. Ingen facit eller SVG.':lesson.id.endsWith('01')?'Sammenlign lineær og eksponentiel ændring fra b=100..1000 i trin 100. rate er -25,-20,-10,-5 eller 5,10,20,25 procent. x er 2 eller 3. Appen beregner begge eksakte værdier. linearBalance target=linear,exponential eller formula. linearSolution mode=linear,exponential eller difference. linearClaim claimValue er foreslået eksponentiel værdi som decimaltekst. Variér stigning, fald, x og b. Ingen facit eller SVG.':'Fremskrivningsfaktor: b=100..1000 i trin 100, rate=-25,-20,-10,-5 eller 5,10,20,25 procent, x=2 eller 3. Appen beregner a=1+rate/100 og eksakt værdi b*a^x. linearBalance target=meaning,comparison eller rule. linearSolution mode=factor eller value. linearClaim claimFactor100 er foreslået faktor gange 100, fx 108 for 1,08. Variér stigning og fald. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-11-04') valuesContract='Retning for f(x)=b*a^x med positivt b=100..1000 i trin 100, rate=-25,-20,-10,-5,0,5,10,20,25 procent og x=2 eller 3. Appen beregner a=1+rate/100, f(1) og f(x) eksakt samt SVG. Ved rate>0 er grafen voksende, rate<0 aftagende, rate=0 konstant. linearBalance target=direction eller reason. linearSolution mode=first, later eller change (f(x)-f(0)). linearClaim claimDirection=voksende,aftagende eller konstant. Variér b og fortegn. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-11-05') valuesContract='Sammenhæng mellem a og r. b=100..1000 i trin 100, rate som procenttal i -25,-20,-10,-5,-4.2,-3.5,-0.5,0.5,3.5,4.2,5,10,20,25; x=2 eller 3. Appen beregner r=rate/100, a=1+r, f(x) eksakt og SVG. linearBalance target=rule eller direction. linearSolution mode=factor,rate (decimaltal),percent eller value. linearClaim claimTenths er den foreslåede procentændring gange 10, fx 42 betyder 4,2 %. Brug både stigning og fald, små decimalprocenter og begge omregningsretninger. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-11-11') valuesContract='Bestem fuld eksponentiel forskrift ud fra to punkter: b=100..1000 i trin 100, rate=-25,-20,-10,10,20 eller 25 procent, punkter ved x1=1 og x2=2 eller 3. Appen beregner y1,y2,a,b og f(x)=b*a^x eksakt. linearBalance target=order eller check. linearSolution mode=factor,beginning eller function; function kræver hele forskriften skrevet som b*a^x. linearClaim claimB er foreslået begyndelsesværdi heltal 0..1200. Variér punkter, vækst/fald og skriftlige forskrifter. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-11-09') valuesContract='To punkter på eksponentiel graf: b=100..1000 i trin 100, rate=-25,-20,-10,10,20 eller 25 procent, punkter ved x1=1 og x2=2 eller 3. Appen beregner y1=b*a, y2=b*a^x2, forholdet og a eksakt. linearBalance target=rule eller interval. linearSolution mode=ratio,factor eller percent. linearClaim claimFactor100 er foreslået faktor gange 100. Med x2=3 skal kvadratroden af forholdet tages; forholdet er ikke faktoren pr. enhed. Variér vækst og fald. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-11-12') valuesContract='Samlet eksponentiel ændring over flere trin: b=100..1000 i trin 100, rate=-25,-20,-10,5,10,20 eller 25 procent, x=2 eller 3. Appen beregner a=1+rate/100, a^x, slutværdi og samlet procentændring 100*(a^x-1) eksakt. linearBalance target=rule eller meaning. linearSolution mode=factor,percent eller value. linearClaim claimPercent er foreslået samlet procentændring som decimalstreng mellem -200 og 200. Variér stigning/fald, samlet faktor og ændring. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-11-10') valuesContract='Find begyndelsesværdi b i f(x)=b*a^x. b=100..1000 i trin 100, rate=-25,-20,-10,10,20 eller 25 procent, x=2 eller 3. Appen beregner f(x), a^x og b eksakt. linearBalance target=formula eller zero. linearSolution mode=fromPoint,backward eller power. linearClaim claimB er foreslået begyndelsesværdi som heltal 0..1200. Variér vækst/fald og opgaver med at gå baglæns, beregne potensen og finde b. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-11-07') valuesContract='Eksponentielle værditabeller: b=100..1000 i trin 100, rate=-25,-20,-10,10,20 eller 25 procent, x=2 eller 3. Appen beregner f(0)..f(3) eksakt og skjuler ét felt i SVG. linearBalance target=ratio eller interval (to x-enheder giver a²). linearSolution mode=forward,backward eller factor (find a fra f(0) og f(2)). linearClaim claimFactor100 er foreslået faktor gange 100, fx 120 betyder a=1,20. Variér fremad, baglæns, faktor, vækst og fald. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-11-06') valuesContract='Beregn funktionsværdier i f(x)=b*a^x. b=100..1000 i trin 100, rate=-25,-20,-10,-5 eller 5,10,20,25 procent, x=2 eller 3. Appen beregner a=1+rate/100, a^x, f(1), f(x), ændringen f(x)-b eksakt og SVG. linearBalance target=exponent eller order. linearSolution mode=power,value,first eller change. linearClaim claimValue er foreslået f(x) som decimaltekst. Variér b, x, vækst/fald og regneoperation. Ingen facit eller SVG.';
    if(comparisonIds.includes(lesson.id)) valuesContract='Sammenlign aftale A og B. context=mobile,gym eller transport. A starter billigere men har højere pris pr. enhed: aA=10,15,20 eller 25; aB=0..20 i trin 5 og aA-aB=5,10 eller 15. bA=20..60 i trin 5. cross=2..8 er det hele antal hvor priserne er ens; appen udleder bB=bA+(aA-aB)*cross. probe=0..12 er et konkret forbrug. linearBalance target=start,rate eller rule. linearSolution mode=breakEven,priceA,priceB eller difference (A minus B). linearClaim claimCheaper=A,B eller Lige dyre. Appen beregner facit og SVG. Ingen facit eller SVG.';
    if(contextIds.includes(lesson.id)) valuesContract='Praktisk lineær model. context=taxi,rental eller subscription. a er fast pris pr. enhed, 5..40 kr i trin 5; b er startpris, 10..100 kr i trin 5 og forskellig fra a; x er antal enheder 1..8. Appen beregner f(x)=ax+b, facit og dynamisk illustration. linearBalance target=rate,start eller assumption. linearSolution mode=expression,value eller reverse. linearClaim claim er foreslået pris i kr. Brug alle tre kontekster og forskellige tal. Ingen facit eller SVG.';
    if(intersectionIds.includes(lesson.id)) valuesContract='To linjer f(x)=ax+b og g(x)=cx+d. Giv a,c heltal -3..3, b heltal -6..6. Ved relation=cross skal a≠c og root -2..2 være skæringens x; appen udleder d=b+(a-c)root. Ved relation=parallel eller same skal a=c; parallel får gap -3..3 (ikke 0), same får d=b. linearBalance target=equation,ordinate eller classify. linearSolution mode=x eller y kræver cross. linearClaim claimRelation=cross,parallel eller same. Appen beregner facit og SVG. Variér begge linjer, og medtag alle tre relationer. Ingen facit eller SVG.';
    if(pointIds.includes(lesson.id)) valuesContract='Punktprøve for f(x)=ax+b. a heltal -3..3, b -5..5, x -4..4, offset -2..2. Appen beregner punktet P=(x;ax+b+offset), facit og SVG. offset=0 betyder på grafen; andre offset betyder over eller under. linearBalance target=coordinate,criterion eller compare. linearSolution mode=value,gap eller correctY. linearClaim spørger om P ligger på grafen. Variér positive og negative koordinater og punkter på og udenfor grafen. Ingen facit eller SVG.';
    if(pairIds.includes(lesson.id)) valuesContract='To rette linjer f(x)=ax+b og g(x)=cx+d, a,c heltal -3..3, b,d heltal -6..6. Samme a=c og b≠d er parallelle; samme a=c og b=d er sammenfaldende; a≠c skærer de hinanden. linearBalance target=slope,coincident eller classify. linearSolution mode=difference spørger efter d-b, kræver a=c. mode=through giver en parallel linje gennem punkt (x,y), appen beregner d=y-ax. linearClaim claimRelation er parallelle,sammenfaldende eller skærende. Ingen facit eller SVG.';
    if(zeroIds.includes(lesson.id)) valuesContract='Nulpunkt for f(x)=ax+b. a heltal -3..3, b heltal -8..8. Ved a≠0 beregner appen x=-b/a og kontrollerer algebraisk. linearBalance target=axis,equation eller constant. Ved target=constant skal a=0, b=0 giver ALLE x som nulpunkter, b≠0 giver INGEN. linearClaim claimRoot er foreslået heltalsnulpunkt. Medtag positivt og negativt nulpunkt og en halvbrøk. Ingen facit eller SVG.';
    if(growthIds.includes(lesson.id)) valuesContract='Lineær tilvækst f(x)=(rise/run)x+b. run=1..3 er Δx, rise=-9..9 er Δy, b=-5..5, x1=-2..2 er første x. Begge y-værdier skal være heltal. Med halv hældning bruges run=2, ulige rise og x1=0 eller 2. Appen beregner Δy, a og slutværdi. linearBalance target=meaning,cancel eller rule. linearSolution mode=delta,slope eller final. linearClaim claimDelta er foreslået Δy. Vis positiv, negativ og nul tilvækst. Ingen facit eller SVG.';
    if(plotIds.includes(lesson.id)) valuesContract='Tegn grafen for f(x)=(rise/run)x+b. run=1 eller 2, rise=-4..4, b=-3..3, x=-2..2 er punktets x-koordinat. Når run=2 og rise er ulige, skal x være et lige tal. Appen beregner punktets y-værdi og tilbyder interaktiv placering. linearBalance target=start,step eller method. linearClaim claim er foreslået y. Vis positiv, negativ og nul hældning, og medtag halv hældning. Ingen facit eller SVG.';
    if(twoPointIds.includes(lesson.id)) valuesContract=lesson.id.endsWith('10')?'Bestem forskriften f(x)=ax+b ud fra kendt hældning a og ét punkt. run=1..3 og rise=a*run er heltal, b=-5..5, x1=-2,-1,1 eller 2. Nogle opgaver skal have a som halvbrøk, fx −1/2: brug da run=2, rise ulige og x1=−2 eller 2. Appen beregner punktet, b og tjekker algebraisk ækvivalens. linearBalance target=substitute,isolate eller check. linearClaim claimB er foreslået b. Ingen facit eller SVG.':lesson.id.endsWith('09')?'Bestem hele forskriften f(x)=ax+b ud fra to punkter. a er heltal -3..3, run=1..3 er Δx, b=-5..5, x1=-2..1. Appen beregner rise=a*run, begge punkter, a, b og tjekker hele forskriften algebraisk. linearBalance target=slope,intercept eller check. linearClaim claimB er foreslået b. Vis positiv, negativ og nul hældning. Ingen facit eller SVG.':lesson.id.endsWith('05')?'Aflæs a og b på graf med to heltalspunkter. run=2,3 eller 4 er Δx; rise heltal -6..6 er Δy; b heltal -5..5; x1=0. a=rise/run kan være brøk, appen beregner facit. linearBalance target=intercept,slope eller scale. linearSolution mode=a eller b. linearClaim mode=a med claimRise foreslået Δy eller mode=b med claimB foreslået b. Vis stigende, faldende og vandrette linjer.':lesson.id.endsWith('06')?'Topunktsformel. a heltal -3..3, run=1..3 er Δx, b=-5..5, x1=-2..1. Appen beregner rise=a*run, begge punkter og a. linearBalance target=order,denominator eller vertical. linearClaim claimRise er foreslået Δy. Vis positiv, negativ og nul hældning.':lesson.id.endsWith('07')?'Bevis topunktsformlen med konkrete punkter. a heltal -3..3, run=1..3, b=-5..5, x1=-2..1. Appen beregner rise=a*run. linearBalance target=equations,cancel eller condition. linearClaim claimRise er foreslået Δy. Brug positive, negative og nul hældninger.':'Beregn b ud fra a og ét punkt. a heltal -3..3, run=1..3, b=-5..5, x1=-2,-1 eller 1 (aldrig 0). Appen beregner rise=a*run og punktet. linearBalance target=substitute,isolate eller check. linearClaim claimB er foreslået b. Brug både positiv, negativ og nul hældning.';
    if(propertyIds.includes(lesson.id)) valuesContract=lesson.id.endsWith('02')?'Hældningskoefficient: a heltal -4..4, b heltal -5..5, x heltal -2..0, dx=1 eller 2. Appen beregner punkter og a=Δy/Δx. linearBalance target=ratio,sign eller step. linearClaim claim er foreslået a -15..15. Inkluder positiv, negativ og nul hældning.':lesson.id.endsWith('03')?'Begyndelsesværdi: a heltal -4..4, b heltal -5..5, x heltal -2..0, dx=1 eller 2. Appen beregner b=f(0). linearBalance target=axis,meaning eller shift. linearClaim claim er foreslået b -15..15. Inkluder positiv, negativ og nul b.':'Retning: a heltal -4..4, b heltal -5..5, x heltal -2..0, dx=1 eller 2. Appen afgør voksende/aftagende/konstant fra fortegnet for a. linearBalance target=sign,parameter eller zero. linearClaim claimBehavior er voksende,aftagende eller konstant. Inkluder positiv, negativ og nul a.';
    if(lesson.id==='HF-MAT-C-10-01') valuesContract='Lineær kontekst. form=taxi: f(x)=a*x+b, a=8,12,16 kr/km og b=30,40,50 kr startpris. form=tank: f(x)=a*x+b, a=-2,-3,-4 liter/min og b=30,40,50 liter. x=0..5. Appen beregner alle punkter. linearBalance target=start,rate eller line. linearClaim claim er foreslået y 0..150. Brug både taxa og tank, stigende og faldende graf. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-09-06') valuesContract='Værditabel med fem på hinanden følgende x-værdier. form=linear: f(x)=a*x+b med a=1..4; form=square: g(x)=x²+b med a=1. b=-4..4, start=-3..1 er første x-værdi, missing=0..4 er positionen med skjult y-værdi. Appen beregner alle y-værdier og facit. linearBalance target=rows,pair eller pattern. linearClaim claim er foreslået værdi -30..40. Brug begge former og varier tabelkolonner. Ingen facit eller SVG.';
    if(lesson.id==='HF-MAT-C-09-05') valuesContract='Beregn funktionsværdi fra givet x. form=linear: f(x)=a*x+b med a=2..5, b=-5..5, x=-3..5. form=square: g(x)=x²+b med a=1, b=0..7, x=-3..5. form=rental: p(t)=a*t+b med a=10,20,30 kr pr. time, b=20,30,40 kr i startgebyr, x=1..5 timer. Appen beregner facit. linearBalance target=substitute,sign eller point. linearClaim claim er foreslået output -100..300. Brug alle tre former.';
    if(lesson.id==='HF-MAT-C-09-04') valuesContract='Koordinatsystem: x og y er heltal -5..5. Appen tegner punkt A(x;y), med akser og origo. linearBalance target=axes,origin eller order. linearSolution mode=x eller y, og eleven aflæser koordinaten fra diagrammet. linearClaim claimX og claimY er foreslåede koordinater fra -5..5. Variér kvadranter og punkter på akserne.';
    if(lesson.id==='HF-MAT-C-09-02') valuesContract='Variabler i kontekst: context=sandwich, rate=25,30,35 eller 40 kr pr. sandwich, x=1..8 antal sandwiches ELLER context=water, rate=5,10 eller 15 liter pr. minut, x=1..8 antal minutter. Appen beregner y=rate*x. linearBalance target=independent,dependent eller point. linearClaim claim er foreslået y, heltal 0..500. Brug begge kontekster.';
    if(lesson.id==='HF-MAT-C-09-03') valuesContract='Funktionsnotation: name=f eller g; kind=linear med navn(x)=a*x+b hvor a=1..4, ELLER kind=square med navn(x)=x²+b og a=1. b=-5..5, x=-3..5. Appen beregner output. linearBalance target=name,argument eller meaning. linearClaim claim er foreslået funktionsværdi, heltal -100..100. Brug begge funktionsnavne og begge slags forskrift.';
    if(lesson.id==='HF-MAT-C-09-01') valuesContract='Funktionsmaskine: kind=linear med f(x)=a*x+b ELLER kind=square med f(x)=x²+b; a er heltal 1..4, b heltal -5..5, x heltal -3..5. Appen beregner output. linearBalance target=input,output eller unique; ved unique betyder conflict=true at samme input har to forskellige output og derfor IKKE er en funktion. linearClaim claim er foreslået output, heltal -100..100. Brug begge former og varier input.';
    if(lesson.id.startsWith('HF-MAT-C-08-')) valuesContract={
      'HF-MAT-C-08-01':'En termin med rente: principal er startkapital 500..5000 kr i trin på 100; rate er 2,5,10 eller 15 procent; years er altid 1. linearBalance target=start,term eller interest. linearSolution mode=interest eller capital. linearClaim mode=interest eller capital og claimCents foreslået beløb i øre. Appen beregner facit.',
      'HF-MAT-C-08-02':'Rentes rente: principal 500..5000 kr i trin på 100; rate=2,5,10 eller 15 procent; years=2 eller 3. linearBalance target=nextBase,factor eller reason. linearClaim claimCents foreslået slutkapital i øre. Appen beregner facit.',
      'HF-MAT-C-08-03':'Kapitalformlen: samme principal og rate; years=1..4. linearBalance target=formula,start eller exponent. linearClaim claimCents foreslået slutkapital i øre. Appen beregner facit og afrunder til øre.',
      'HF-MAT-C-08-04':'Udledning af kapitalformlen: principal=500..5000 i trin på 100, rate=2,5,10 eller 15 procent, years=2 eller 3. linearBalance target=firstStep,repeat eller exponent. linearClaim claimCents foreslået slutkapital i øre. Vis gentagelsen af faktoren.',
      'HF-MAT-C-08-05':'Beregning baglæns: principal=500..5000 i trin på 100 er den SKJULTE startkapital, rate=2,5,10 eller 15 procent, years=1..3. Appen beregner slutkapital afrundet til øre og spørger efter oprindelig kapital. linearBalance target=unknown,factor eller divide. linearClaim claimCents er foreslået startkapital i øre.',
      'HF-MAT-C-08-06':'Find renten pr. år: principal=500..5000 kr i trin på 100, rate=-10,-5,2,5,10 eller 15 procent, years=2 eller 3. Appen beregner slutkapitalen og facit. linearBalance target=ratio,root eller subtract. linearClaim claimRate er foreslået rente i hele procent. Medtag både vækst og fald.',
      'HF-MAT-C-08-07':'Find første HELE termin der når et målbeløb: principal=500..5000 kr i trin på 100, rate=2,5,10 eller 15 procent, years=2..5 er det skjulte korrekte antal terminer. Appen beregner målet mellem kapital efter years−1 og years. linearBalance target=exponent,logarithm eller interpretation. linearClaim claimYears er foreslået antal hele terminer.',
      'HF-MAT-C-08-08':'Omregn rente begge veje. values mode=toAnnual med rate=1,2,3 eller 4 procent pr. måned; eller mode=toMonthly med rate=6,12,18 eller 24 procent pr. år. Appen beregner korrekt rente afrundet til 2 decimaler. linearBalance target=factor,compound eller reverse. linearClaim claimRate100 er foreslået rente målt i hundrededele procent.',
      'HF-MAT-C-08-09':'Negativ rente: principal=500..5000 i trin på 100, rate=-5,-10 eller -20 procent, years=2..5. mode=capital: beregn beløb efter years. mode=threshold: appen beregner grænse mellem kapital efter years−1 og years, og years er første hele termin under grænsen. linearBalance target=factor,decline eller limit. linearClaim claimCents for capital eller claimYears for threshold.',
      'HF-MAT-C-08-10':'Sammenlign to opsparinger. principal er start på A, 1000..3000 kr i trin 100; gap er forskellen til B, 100..600 kr i trin 100 og højst principal/5; rate er A-rente 2 eller 5 procent; otherRate er B-rente 10,15 eller 20 procent. B starter lavere og vokser hurtigere. Appen beregner første hele termin B>A. linearBalance target=models,start eller interpret. linearClaim claimYears er foreslået første hele termin.'
    }[lesson.id];
    const prompt=`Du er dansk matematikunderviser. Læringsmål: ${lesson.objectives}. Manuskript: ${lesson.manuscript.slice(0,1100)}. Lav præcis ${required.length===2?'TO':'FIRE'} forskellige opgaver til position ${start+1}-${start+required.length}. Returnér KUN JSON som {"tasks":[{"type":"linearBalance","title":"kort dansk titel","focus":"konkret matematisk delfærdighed","values":{}}]}. Type-rækkefølgen er PRÆCIS ${JSON.stringify(required)}. Hver opgave har kun type,title,focus,values. Alle værdier: ${valuesContract} Ved linearClaim er claim et foreslået svar, som kan være rigtigt eller forkert. Første otte opgaver skal have forskellige ${lesson.id.startsWith('HF-MAT-C-08-')?'(principal,rate,years)':lesson.id.startsWith('HF-MAT-C-07-')?(Number(lesson.id.slice(-2))>=9?(lesson.id.endsWith('09')?'(base,first,second)':'(before,after)'):(Number(lesson.id.slice(-2))>=5?'(change,base)':'(percent,whole)')):lesson.id==='HF-MAT-C-06-05'?'(mode,radius eller area)':lesson.id==='HF-MAT-C-06-06'?'(start,rate,time)':lesson.id.startsWith('HF-MAT-C-06-')?'(shape,width,height)':lesson.id==='HF-MAT-C-05-09'?'(form,p,q,k,root)':lesson.id==='HF-MAT-C-05-10'?'(form,a,b,d,inside,root)':`(a,${lesson.id==='HF-MAT-C-05-08'?'inside':'b'},${['HF-MAT-C-05-07','HF-MAT-C-05-08','HF-MAT-C-05-11'].includes(lesson.id)?'d,':''}root)`}. Tidligere brugte kombinationer: ${JSON.stringify([...seen])}. Giv ${required.length} forskellige konkrete focus, 5-90 tegn. Ingen facit, SVG eller løsninger; appen beregner dem.`;
    let issue,accepted=false;
    for(let attempt=0;attempt<3;attempt++) {
      let raw;
      try {
        raw=await requestBatch(attempt?`${prompt}\nForrige svar blev afvist: ${issue}. Returnér præcis gyldig JSON med dobbelte anførselstegn om nøgler og tekst. Ingen tekst uden for JSON.`:prompt,2400);
        if(!Array.isArray(raw?.tasks)||raw.tasks.length!==required.length) fail(`Qwen skal levere præcis ${required.length} opgaver`);
        const groupSeen=new Set(seen),proposed=[],adjustedInGroup=[],adjustedTypeInGroup=[];
        const taskSeen=new Set(tasks.map((existing,index)=>{const checked=compose(lesson.id,existing,index,variants[index]);return `${checked.objective}:${JSON.stringify(checked.values)}`;}));
        let adjusted=0;
        for(const [index,original] of raw.tasks.entries()) {
          const slot=start+index;
          if(!original||typeof original!=='object') fail(`Opgave ${slot+1} mangler data`);
          let focus=String(original.focus||'').trim();
          if(lesson.id==='HF-MAT-C-08-10'&&(focus.length<5||focus.length>90||/[<>]/.test(focus))) focus={linearBalance:'Forstå de to kapitalmodeller',linearSolution:'Find første hele termin hvor B overhaler A',linearClaim:'Kontrollér en foreslået overhalingstermin'}[required[index]];
          if(focus.length<5||focus.length>90||/[<>]/.test(focus)) fail(`Opgave ${slot+1} mangler et konkret fokus`);
          let task=original;
          if(task.type!==required[index]) {task={...task,type:required[index],title:'Løs ligningen'};adjustedTypeInGroup.push(slot);}
          if(lesson.id==='HF-MAT-C-05-09') {
            const supplied=task.values||{},form=supplied.form;
            const root=Number.isInteger(supplied.root)?supplied.root:Number.isInteger(supplied.claim)&&supplied.claim>=-20&&supplied.claim<=20?supplied.claim:-5+slot;
            task={...task,values:{form,p:supplied.p,q:supplied.q,root,...(form==='constants'?{k:supplied.k}:{}),...(task.type==='linearBalance'?{operation:'clear'}:{}),...(task.type==='linearClaim'?{claim:Number.isInteger(supplied.claim)?supplied.claim:root}:{})}};
          }
          if(lesson.id==='HF-MAT-C-05-10') {
            const supplied=task.values||{},form=supplied.form;
            const root=Number.isInteger(supplied.root)&&supplied.root>=-6&&supplied.root<=9?supplied.root:Number.isInteger(supplied.claim)&&supplied.claim>=-6&&supplied.claim<=9?supplied.claim:-5+slot;
            const claim=slot===8?root:slot===9?root===9?8:root+1:Number.isInteger(supplied.claim)&&supplied.claim>=-9&&supplied.claim<=12?supplied.claim:root;
            task={...task,values:{form,a:supplied.a,root,claim,...(form==='parentheses'?{inside:supplied.inside}:{b:supplied.b}),...(form==='both'?{d:supplied.d}:{})}};
          }
          if(lesson.id==='HF-MAT-C-05-11') {
            const supplied=task.values||{};
            task={...task,values:{a:supplied.a,b:supplied.b,d:supplied.d,root:supplied.root,...(task.type==='linearBalance'?{probe:Number.isInteger(supplied.probe)?supplied.probe:0}:{}),...(task.type==='linearClaim'?{claim:Number.isInteger(supplied.claim)?supplied.claim:supplied.root}:{})}};
          }
          if(lesson.id==='HF-MAT-C-05-12') {
            const supplied=task.values||{},form=slot%2===0?'linear':'square';
            const root=Number.isInteger(supplied.root)&&supplied.root>=(form==='square'?2:-6)&&supplied.root<=9?supplied.root:form==='square'?2+slot%7:-5+slot;
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===root:false;
            task={...task,values:{form,a:form==='square'?1:Number.isInteger(supplied.a)&&supplied.a>=2&&supplied.a<=6?supplied.a:2+slot%5,b:form==='square'?0:Number.isInteger(supplied.b)&&Math.abs(supplied.b)<=9?supplied.b:-4+slot,root,...(task.type==='linearClaim'?{claim:correct?root:root===9?root-1:root+1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-05-13') {
            const supplied=task.values||{},context=slot%2===0?'rental':'tickets';
            const root=context==='rental'?(Number.isInteger(supplied.root)&&supplied.root>=1&&supplied.root<=9?supplied.root:1+slot%9):(Number.isInteger(supplied.root)&&supplied.root>=25&&supplied.root<=125&&supplied.root%5===0?supplied.root:25+5*(slot%21));
            const a=context==='rental'?(Number.isInteger(supplied.a)&&supplied.a>=10&&supplied.a<=40&&supplied.a%5===0?supplied.a:10+5*(slot%7)):(Number.isInteger(supplied.a)&&supplied.a>=2&&supplied.a<=6?supplied.a:2+slot%5);
            const b=Number.isInteger(supplied.b)&&supplied.b%5===0&&supplied.b>=(context==='rental'?10:5)&&supplied.b<=(context==='rental'?80:50)?supplied.b:(context==='rental'?20+5*(slot%9):5+5*(slot%8));
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===root:false;
            task={...task,values:{context,a,b,root,...(task.type==='linearClaim'?{claim:correct?root:root+(context==='rental'?(root===9?-1:1):(root===125?-5:5))}:{})}};
          }
          if(exponentialIds.includes(lesson.id)) {
            const supplied=task.values||{},positive=[0,1,2,6,8,10].includes(slot);
            const allowed=[5,10,20,25],magnitude=allowed.includes(Math.abs(supplied.rate))?Math.abs(supplied.rate):allowed[slot%4],rate=(positive?1:-1)*magnitude;
            const b=Number.isInteger(supplied.b)&&supplied.b>=100&&supplied.b<=1000&&supplied.b%100===0?supplied.b:100*(1+slot%10);
            const x=[3,4,7,9,11].includes(slot)?3:2;
            const target=lesson.id.endsWith('01')?slot===2?'linear':'formula':lesson.id.endsWith('03')?slot===2?'zero':'axis':slot===2?'meaning':'rule';
            const mode=lesson.id.endsWith('01')?slot===0||slot===7?'linear':slot===3||slot===11?'difference':'exponential':lesson.id.endsWith('03')?slot===0||slot===3||slot===7||slot===10?'fromOne':'fromX':slot===0||slot===3||slot===7||slot===10?'factor':'value';
            const correct=slot===8,actual=exponentialFoundation.exponential(b,rate,x),wrong=String(Number(actual)+1);
            task={...task,values:{b,rate,x,...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?lesson.id.endsWith('01')?{claimValue:correct?actual:wrong}:lesson.id.endsWith('03')?{claimB:correct?b:b+100}:{claimFactor100:100+rate+(correct?0:5)}:{})}};
            if(lesson.id.endsWith('04')) {
              const dirRate=[3,6].includes(slot)?0:[0,1,2,8,10].includes(slot)?magnitude:-magnitude;
              const direction=dirRate>0?'voksende':dirRate<0?'aftagende':'konstant';
              const dirTarget=slot===2?'direction':'reason';
              const dirMode=[0,7,10].includes(slot)?'first':slot===3?'change':'later';
              const claimDirection=correct?direction:direction==='voksende'?'aftagende':'voksende';
              task={...task,values:{b,rate:dirRate,x,...(task.type==='linearBalance'?{target:dirTarget}:{}),...(task.type==='linearSolution'?{mode:dirMode}:{}),...(task.type==='linearClaim'?{claimDirection}:{})}};
            }
            if(lesson.id.endsWith('05')) {
              const allowedRates=[0.5,3.5,4.2,5,10,20,25];
              const rateMagnitude=[3,5,6,7,11].includes(slot)?[0.5,3.5,4.2][slot%3]:allowedRates.includes(Math.abs(supplied.rate))?Math.abs(supplied.rate):allowedRates[slot%allowedRates.length];
              const conversionRate=([0,1,2,8,10].includes(slot)?1:-1)*rateMagnitude;
              const conversionTarget=slot===2?'rule':'direction';
              const conversionMode=[0,7].includes(slot)?'factor':[1,10].includes(slot)?'rate':slot===5?'value':'percent';
              const tenths=Math.round(conversionRate*10);
              task={...task,values:{b,rate:conversionRate,x,...(task.type==='linearBalance'?{target:conversionTarget}:{}),...(task.type==='linearSolution'?{mode:conversionMode}:{}),...(task.type==='linearClaim'?{claimTenths:correct?tenths:tenths+10}:{})}};
            }
            if(lesson.id.endsWith('11')) {
              const pairX=[0,3,5,10,11].includes(slot)?3:x;
              const target=slot===2?'order':'check';
              const mode=slot===0?'factor':[1,7].includes(slot)?'beginning':'function';
              task={...task,values:{b,rate,x:pairX,...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claimB:correct?b:b+100}:{})}};
            }
            if(lesson.id.endsWith('09')) {
              const pairX=[0,1,7,10,11].includes(slot)?3:x;
              const target=slot===2?'rule':'interval';
              const mode=[1,5].includes(slot)?'ratio':[3,7].includes(slot)?'percent':'factor';
              task={...task,values:{b,rate,x:pairX,...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claimFactor100:100+rate+(correct?0:5)}:{})}};
            }
            if(lesson.id.endsWith('12')) {
              const target=slot===2?'rule':'meaning';
              const mode=[0,3].includes(slot)?'factor':[1,7,10].includes(slot)?'percent':'value';
              const total=exponentialFoundation.intervalPercent(rate,x);
              task={...task,values:{b,rate,x,...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claimPercent:correct?total:String(Number(total)+1)}:{})}};
            }
            if(lesson.id.endsWith('10')) {
              const target=slot===2?'formula':'zero';
              const mode=[1,7].includes(slot)?'backward':[3,5].includes(slot)?'power':'fromPoint';
              task={...task,values:{b,rate,x,...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claimB:correct?b:b+100}:{})}};
            }
            if(lesson.id.endsWith('07')) {
              const target=slot===2?'ratio':'interval';
              const mode=[1,7].includes(slot)?'backward':[3,10].includes(slot)?'factor':'forward';
              task={...task,values:{b,rate,x,...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claimFactor100:100+rate+(correct?0:5)}:{})}};
            }
            if(lesson.id.endsWith('06')) {
              const valueTarget=slot===2?'exponent':'order';
              const valueMode=slot===0||slot===10?'power':slot===3?'first':slot===5?'change':'value';
              task={...task,values:{b,rate,x,...(task.type==='linearBalance'?{target:valueTarget}:{}),...(task.type==='linearSolution'?{mode:valueMode}:{}),...(task.type==='linearClaim'?{claimValue:correct?actual:wrong}:{})}};
            }
          }
          if(comparisonIds.includes(lesson.id)) {
            const supplied=task.values||{},context=['mobile','mobile','mobile','gym','gym','gym','transport','transport','mobile','gym','transport','mobile'][slot];
            const aA=[10,15,20,25].includes(supplied.aA)?supplied.aA:10+5*(slot%4);
            const aB=Number.isInteger(supplied.aB)&&supplied.aB>=0&&supplied.aB<aA&&supplied.aB%5===0&&aA-supplied.aB<=15?supplied.aB:aA-5;
            const bA=Number.isInteger(supplied.bA)&&supplied.bA>=20&&supplied.bA<=60&&supplied.bA%5===0?supplied.bA:30+5*(slot%6);
            const cross=Number.isInteger(supplied.cross)&&supplied.cross>=2&&supplied.cross<=8?supplied.cross:2+slot%7;
            const probe=[2,4,9].includes(slot)?cross-1:[5,7,11].includes(slot)?cross+2:slot===8?cross:Number.isInteger(supplied.probe)&&supplied.probe>=0&&supplied.probe<=12?supplied.probe:cross;
            const target=slot===0?'start':slot===3?'rate':'rule',mode=slot===1||slot===10?'breakEven':slot===4?'priceA':slot===11?'priceB':'difference';
            const base={context,aA,aB,bA,cross,probe},cheaper=compareLinear.cheaper(base);
            const correct=slot===2||slot===8?true:slot===5||slot===9?false:supplied.claimCheaper===cheaper;
            task={...task,values:{...base,...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claimCheaper:correct?cheaper:cheaper==='A'?'B':'A'}:{})}};
          }
          if(contextIds.includes(lesson.id)) {
            const supplied=task.values||{},context=['taxi','rental','subscription','rental','taxi','subscription','subscription','taxi','rental','subscription','rental','taxi'][slot];
            const a=Number.isInteger(supplied.a)&&supplied.a>=5&&supplied.a<=40&&supplied.a%5===0?supplied.a:10+5*(slot%6);
            let b=Number.isInteger(supplied.b)&&supplied.b>=10&&supplied.b<=100&&supplied.b%5===0?supplied.b:45+5*(slot%7);
            if(a===b)b=b===100?95:b+5;
            const x=Number.isInteger(supplied.x)&&supplied.x>=1&&supplied.x<=8?supplied.x:1+slot%8;
            const target=slot===0?'rate':slot===3?'start':'assumption',mode=slot===1||slot===10?'expression':slot===7||slot===11?'reverse':'value';
            const total=a*x+b,correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)&&supplied.claim===total;
            task={...task,values:{context,a,b,x,...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claim:correct?total:total===500?total-5:total+5}:{})}};
          }
          if(intersectionIds.includes(lesson.id)) {
            const supplied=task.values||{},relation=slot===3?'parallel':slot===5?'same':'cross';
            const expectedA=[2,2,-2,2,-1,-2,1,-1,2,2,-2,2][slot],a=Number.isInteger(supplied.a)&&Math.abs(supplied.a)<=3&&Math.sign(supplied.a)===Math.sign(expectedA)?supplied.a:expectedA;
            const expectedC=relation==='cross'?(a>0?a-1:a+1):a;
            let c=relation==='cross'&&Number.isInteger(supplied.c)&&Math.abs(supplied.c)<=3&&supplied.c!==a?supplied.c:expectedC;
            const expectedRoot=[1,-1,0,0,2,-1,0,1,1,-1,2,0][slot],root=relation==='cross'&&Number.isInteger(supplied.root)&&Math.abs(supplied.root)<=2?supplied.root:expectedRoot;
            if(relation==='cross'&&Math.abs((a-c)*root)>6)c=expectedC;
            let b=Number.isInteger(supplied.b)&&Math.abs(supplied.b)<=4?supplied.b:-2+slot%5;
            if(relation==='cross'&&Math.abs(b+(a-c)*root)>6) b=0;
            const gap=relation==='parallel'?(Number.isInteger(supplied.gap)&&Math.abs(supplied.gap)<=2&&supplied.gap!==0?supplied.gap:2):undefined;
            const target=slot===0?'equation':slot===3?'classify':'ordinate',mode=slot===4||slot===11?'y':'x';
            const claimRelation=slot===8?'cross':slot===9?'parallel':relation;
            task={...task,values:{a,b,c,relation,...(relation==='cross'?{root}:{gap}),...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claimRelation}:{})}};
          }
          if(pointIds.includes(lesson.id)) {
            const supplied=task.values||{},expectedA=slot===3||slot===7?-2:slot===5?-1:slot===6?0:2;
            const a=Number.isInteger(supplied.a)&&Math.abs(supplied.a)<=3&&Math.sign(supplied.a)===Math.sign(expectedA)?supplied.a:expectedA;
            const expectedX=slot===6?-1:slot===7?-2:slot===2?-2:slot===4?1:slot===10?-1:2;
            const x=Number.isInteger(supplied.x)&&Math.abs(supplied.x)<=3&&Math.sign(supplied.x)===Math.sign(expectedX)?supplied.x:expectedX;
            const b=Number.isInteger(supplied.b)&&Math.abs(supplied.b)<=3?supplied.b:-2+slot%5;
            const expectedOffset=[0,1,-1,0,2,-2,0,1,0,1,-1,0][slot];
            const offset=Number.isInteger(supplied.offset)&&Math.abs(supplied.offset)<=2&&Math.sign(supplied.offset)===Math.sign(expectedOffset)?supplied.offset:expectedOffset;
            const target=slot===0?'coordinate':slot===3?'criterion':'compare';
            const mode=[4,10].includes(slot)?'correctY':slot===7?'gap':'value';
            task={...task,values:{a,b,x,offset,...(task.type==='linearBalance'?{target}:{}),...(task.type==='linearSolution'?{mode}:{})}};
          }
          if(pairIds.includes(lesson.id)) {
            const supplied=task.values||{},aSign=[1,1,1,-1,-1,1,-1,-1,1,1,-1,-1][slot];
            const a=aSign*(Number.isInteger(supplied.a)&&Math.abs(supplied.a)>=1&&Math.abs(supplied.a)<=3&&Math.sign(supplied.a)===aSign?Math.abs(supplied.a):1+slot%3);
            const b=Number.isInteger(supplied.b)&&Math.abs(supplied.b)<=4?supplied.b:-3+slot%7;
            const coincident=slot===6,intersect=[3,5].includes(slot),c=intersect?a===3?2:a+1:a;
            const preferredGap=slot===7||slot===11?-2:2,requestedGap=Number.isInteger(supplied.d)&&supplied.d!==b&&Math.abs(supplied.d)<=6?supplied.d-b:preferredGap;
            const gap=coincident?0:Math.abs(b+requestedGap)<=6?requestedGap:preferredGap,d=coincident?b:b+gap;
            const mode=[4,10].includes(slot)?'through':'difference',x=mode==='through'?slot===4?1:2:undefined,y=mode==='through'?a*x+d:undefined;
            const relation=coincident?'sammenfaldende':intersect?'skærende':'parallelle';
            const correct=slot===8?true:slot===9?false:supplied.claimRelation===relation;
            task={...task,values:{a,b,c,d,...(task.type==='linearBalance'?{target:slot===0?'slope':slot===3?'classify':'coincident'}:{}),...(task.type==='linearSolution'?{mode,...(mode==='through'?{x,y}:{})}:{}),...(task.type==='linearClaim'?{claimRelation:correct?relation:relation==='parallelle'?'skærende':'parallelle'}:{})}};
          }
          if(zeroIds.includes(lesson.id)) {
            const supplied=task.values||{},constant=slot===3||slot===6,fraction=slot===7;
            const sign=[-1,-1,1,0,2,-1,0,2,-2,3,-3,2][slot],a=constant?0:fraction?2:Math.sign(sign)*(Number.isInteger(supplied.a)&&Math.abs(supplied.a)>=1&&Math.abs(supplied.a)<=3&&Math.sign(supplied.a)===Math.sign(sign)?Math.abs(supplied.a):Math.abs(sign));
            const wantedRoot=[2,-2,-1,0,-2,1,0,1.5,2,-1,-2,2][slot];
            const root=Number.isInteger(supplied.root)&&Math.abs(supplied.root)<=3&&Math.abs(a*supplied.root)<=8?supplied.root:wantedRoot;
            const b=constant?slot===6?0:5:fraction?-3:Math.abs(a*root)<=8?-a*root:-a*Math.sign(root)*2;
            const actual=a===0?null:-b/a,correct=slot===8?true:slot===9?false:supplied.claimRoot===actual;
            task={...task,values:{a,b,...(task.type==='linearBalance'?{target:constant?'constant':slot===0?'axis':'equation'}:{}),...(task.type==='linearClaim'?{claimRoot:correct?actual:actual+1}:{})}};
          }
          if(growthIds.includes(lesson.id)) {
            const supplied=task.values||{},fractionSlot=[7,11].includes(slot),sign=[1,1,1,-1,-1,-1,0,1,1,-1,1,-1][slot];
            const run=fractionSlot?2:Number.isInteger(supplied.run)&&supplied.run>=1&&supplied.run<=3?supplied.run:1+slot%3;
            const a=sign===0?0:sign*(Number.isInteger(supplied.a)&&Math.abs(supplied.a)>=1&&Math.abs(supplied.a)<=3&&Math.sign(supplied.a)===sign?Math.abs(supplied.a):1+slot%3);
            const rise=fractionSlot?slot===7?5:-3:a*run,x1=fractionSlot?0:Number.isInteger(supplied.x1)&&supplied.x1>=-2&&supplied.x1<=2&&supplied.x1+run<=5?supplied.x1:-2+slot%5;
            const b=Number.isInteger(supplied.b)&&Math.abs(supplied.b)<=5?supplied.b:-3+slot%7;
            const values={run,rise,b,x1},mode=slot===7?'slope':slot===4?'final':'delta',correct=slot===8?true:slot===9?false:supplied.claimDelta===rise;
            task={...task,values:{...values,...(task.type==='linearBalance'?{target:slot===0?'meaning':slot===3?'cancel':'rule'}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claimDelta:correct?rise:rise+1}:{})}};
          }
          if(plotIds.includes(lesson.id)) {
            const supplied=task.values||{},fractionSlot=[7,11].includes(slot),sign=[-1,-1,1,1,1,-1,0,1,1,-1,1,-1][slot];
            const run=fractionSlot?2:1,rise=fractionSlot?slot===7?1:-1:sign===0?0:sign*(Number.isInteger(supplied.rise)&&Math.abs(supplied.rise)>=1&&Math.abs(supplied.rise)<=2&&Math.sign(supplied.rise)===sign?Math.abs(supplied.rise):1+slot%2);
            const x=[0,0,1,1,1,2,2,2,0,2,0,2][slot];
            const proposedB=Number.isInteger(supplied.b)&&Math.abs(supplied.b)<=3?supplied.b:-2+slot%5,b=Math.abs(rise/run*x+proposedB)<=6?proposedB:0;
            const y=rise/run*x+b,correct=slot===8?true:slot===9?false:supplied.claim===y;
            task={...task,values:{run,rise,b,x,...(task.type==='linearBalance'?{target:slot===0?'start':slot===3?'step':'method'}:{}),...(task.type==='linearClaim'?{claim:correct?y:y+1}:{})}};
          }
          if(twoPointIds.includes(lesson.id)) {
            const supplied=task.values||{},graph=lesson.id.endsWith('05'),proof=lesson.id.endsWith('07'),onePointFormula=lesson.id.endsWith('10'),intercept=lesson.id.endsWith('08')||onePointFormula,formula=lesson.id.endsWith('09')||onePointFormula;
            const fractionSlot=onePointFormula&&[1,4,7,10].includes(slot);
            const run=fractionSlot?2:graph?[2,3,4].includes(supplied.run)?supplied.run:2+slot%3:Number.isInteger(supplied.run)&&supplied.run>=1&&supplied.run<=3?supplied.run:1+slot%3;
            const preferredA=[3,2,1,-2,-3,-1,0,2,3,-2,2,-3][slot],preferredRise=[3,4,-3,-4,-5,-2,0,5,3,-4,5,-3][slot];
            const a=Number.isInteger(supplied.a)&&Math.abs(supplied.a)<=3&&Math.sign(supplied.a)===Math.sign(preferredA)?supplied.a:preferredA;
            const rise=fractionSlot?[1,-3,3,1][[1,4,7,10].indexOf(slot)]:graph&&Number.isInteger(supplied.rise)&&Math.abs(supplied.rise)<=6&&Math.sign(supplied.rise)===Math.sign(preferredRise)?supplied.rise:graph?preferredRise:a*run;
            const preferredB=intercept?[2,3,4,-3,-4,-5,0,1,2,-2,4,-4][slot]:-5+slot%11;
            const b=Number.isInteger(supplied.b)&&supplied.b>=-5&&supplied.b<=5&&(!intercept||Math.sign(supplied.b)===Math.sign(preferredB))?supplied.b:preferredB;
            const x1=graph?0:onePointFormula?fractionSlot?[-2,2][slot%2]:[-2,-1,1,2][slot%4]:intercept?[-2,-1,1][slot%3]:Number.isInteger(supplied.x1)&&supplied.x1>=-2&&supplied.x1<=1?supplied.x1:-2+slot%4;
            const values={run,rise,b,x1},mode=graph?(slot===4||slot===5||slot===9||slot===11?'b':'a'):null;
            const correct=slot===8?true:slot===9?false:intercept||formula||graph&&mode==='b'?supplied.claimB===b:supplied.claimRise===rise;
            task={...task,values:{...values,...(task.type==='linearBalance'?{target:slot===0?graph?'intercept':proof?'equations':intercept?'substitute':formula?'slope':'order':slot===3?graph?'slope':proof?'cancel':intercept?'isolate':formula?'intercept':'denominator':graph?'scale':proof?'condition':intercept||formula?'check':'vertical'}:{}),...(graph&&task.type!=='linearBalance'?{mode}:{}),...(task.type==='linearClaim'?(intercept||formula||graph&&mode==='b'?{claimB:correct?b:b+1}:{claimRise:correct?rise:rise+run}):{})}};
          }
          if(propertyIds.includes(lesson.id)) {
            const supplied=task.values||{},slope=lesson.id.endsWith('02'),intercept=lesson.id.endsWith('03'),direction=lesson.id.endsWith('04');
            const a=intercept?Number.isInteger(supplied.a)&&supplied.a>=-4&&supplied.a<=4?supplied.a:2+slot%3:[3,2,1,-2,-3,-4,0,4,2,-2,3,-3][slot]*(slot===6?0:1);
            const b=intercept?[2,3,4,-3,-4,-5,0,1,2,-2,4,-4][slot]:Number.isInteger(supplied.b)&&supplied.b>=-5&&supplied.b<=5?supplied.b:-5+slot%11;
            const x=Number.isInteger(supplied.x)&&supplied.x>=-2&&supplied.x<=0?supplied.x:-2+slot%3,dx=[1,2].includes(supplied.dx)?supplied.dx:1+slot%2;
            const values={a,b,x,dx},actual=slope?a:intercept?b:linearProperties.behavior(a);
            const correct=slot===8?true:slot===9?false:direction?supplied.claimBehavior===actual:supplied.claim===actual;
            task={...task,values:{...values,...(task.type==='linearBalance'?{target:slot===0?slope?'ratio':intercept?'axis':'sign':slot===3?slope?'sign':intercept?'meaning':'parameter':slope?'step':intercept?'shift':'zero'}:{}),...(task.type==='linearClaim'?(direction?{claimBehavior:correct?actual:actual==='voksende'?'aftagende':'voksende'}:{claim:correct?actual:actual+1}):{})}};
          }
          if(['HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(lesson.id)) {
            const supplied=task.values||{},graph=lesson.id==='HF-MAT-C-09-07';
            const form=graph?([3,4,5,9,10].includes(slot)?'square':'linear'):([3,4,5,9,10].includes(slot)?'tank':'taxi');
            const a=graph?(form==='square'?1:Number.isInteger(supplied.a)&&supplied.a>=1&&supplied.a<=3?supplied.a:1+slot%3):(form==='taxi'?[8,12,16]:[-2,-3,-4]).includes(supplied.a)?supplied.a:(form==='taxi'?[8,12,16]:[-2,-3,-4])[slot%3];
            const b=graph?Number.isInteger(supplied.b)&&supplied.b>=-2&&supplied.b<=2?supplied.b:-2+slot%5:[30,40,50].includes(supplied.b)?supplied.b:[30,40,50][slot%3];
            const x=graph?Number.isInteger(supplied.x)&&supplied.x>=-2&&supplied.x<=2?supplied.x:-2+slot%5:Number.isInteger(supplied.x)&&supplied.x>=0&&supplied.x<=5?supplied.x:slot%6;
            const values={form,a,b,x},actual=functionGraph.value(values),correct=slot===8?true:slot===9?false:supplied.claim===actual;
            task={...task,values:{...values,...(task.type==='linearBalance'?{target:slot===0?graph?'steps':'start':slot===3?graph?'shape':'rate':graph?'point':'line'}:{}),...(task.type==='linearClaim'?{claim:correct?actual:actual+1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-09-06') {
            const supplied=task.values||{},form=[3,4,5,9,10].includes(slot)?'square':'linear';
            const a=form==='square'?1:Number.isInteger(supplied.a)&&supplied.a>=1&&supplied.a<=4?supplied.a:1+slot%4;
            const b=Number.isInteger(supplied.b)&&supplied.b>=-4&&supplied.b<=4?supplied.b:-4+slot%9;
            const start=Number.isInteger(supplied.start)&&supplied.start>=-3&&supplied.start<=1?supplied.start:-3+slot%5;
            const missing=Number.isInteger(supplied.missing)&&supplied.missing>=0&&supplied.missing<=4?supplied.missing:slot%5;
            const values={form,a,b,start,missing},actual=functionTable.value(values,start+missing),correct=slot===8?true:slot===9?false:supplied.claim===actual;
            task={...task,values:{...values,...(task.type==='linearBalance'?{target:slot===0?'rows':slot===3?'pattern':'pair'}:{}),...(task.type==='linearClaim'?{claim:correct?actual:actual+1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-09-05') {
            const supplied=task.values||{},form=[3,4,5,10].includes(slot)?'square':[6,7,11].includes(slot)?'rental':'linear';
            const rates=form==='rental'?[10,20,30]:[2,3,4,5],a=form==='square'?1:rates.includes(supplied.a)?supplied.a:rates[slot%rates.length];
            const b=form==='rental'?[20,30,40].includes(supplied.b)?supplied.b:[20,30,40][slot%3]:form==='square'?Number.isInteger(supplied.b)&&supplied.b>=0&&supplied.b<=7?supplied.b:slot%8:Number.isInteger(supplied.b)&&supplied.b>=-5&&supplied.b<=5?supplied.b:-5+slot%11;
            const x=slot===3?-2:form==='rental'?Number.isInteger(supplied.x)&&supplied.x>=1&&supplied.x<=5?supplied.x:1+slot%5:Number.isInteger(supplied.x)&&supplied.x>=-3&&supplied.x<=5?supplied.x:-3+slot%9;
            const values={form,a,b,x},actual=functionFollowup.valueAt(values),correct=slot===8?true:slot===9?false:supplied.claim===actual;
            task={...task,values:{...values,...(task.type==='linearBalance'?{target:slot===0?'substitute':slot===3?'sign':'point'}:{}),...(task.type==='linearClaim'?{claim:correct?actual:actual+1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-09-04') {
            const supplied=task.values||{},x=Number.isInteger(supplied.x)&&supplied.x>=-5&&supplied.x<=5?supplied.x:-5+slot%11;
            const y=Number.isInteger(supplied.y)&&supplied.y>=-5&&supplied.y<=5?supplied.y:5-slot%11;
            const mode=[1,7,11].includes(slot)?'x':'y',actualX=x===0&&y===0&&task.type!=='linearBalance'?1:x;
            const correct=slot===8?true:slot===9?false:supplied.claimX===actualX&&supplied.claimY===y;
            task={...task,values:{x:actualX,y,...(task.type==='linearBalance'?{target:slot===0?'axes':slot===3?'origin':'order'}:{}),...(task.type==='linearSolution'?{mode}:{}),...(task.type==='linearClaim'?{claimX:correct?actualX:actualX===5?4:actualX+1,claimY:y}:{})}};
          }
          if(lesson.id==='HF-MAT-C-09-02') {
            const supplied=task.values||{},context=[0,1,2,6,8,11].includes(slot)?'sandwich':'water';
            const rates=context==='sandwich'?[25,30,35,40]:[5,10,15],rate=rates.includes(supplied.rate)?supplied.rate:rates[slot%rates.length];
            const x=Number.isInteger(supplied.x)&&supplied.x>=1&&supplied.x<=8?supplied.x:1+slot%8,actual=rate*x;
            const correct=slot===8?true:slot===9?false:supplied.claim===actual;
            task={...task,values:{context,rate,x,...(task.type==='linearBalance'?{target:slot===0?'independent':slot===3?'dependent':'point'}:{}),...(task.type==='linearClaim'?{claim:correct?actual:actual+rate}:{})}};
          }
          if(lesson.id==='HF-MAT-C-09-03') {
            const supplied=task.values||{},kind=[3,4,5].includes(slot)?'square':'linear',name=[3,4,5,9,10].includes(slot)?'g':'f';
            const a=kind==='square'?1:Number.isInteger(supplied.a)&&supplied.a>=1&&supplied.a<=4?supplied.a:2+slot%3;
            const b=Number.isInteger(supplied.b)&&supplied.b>=-5&&supplied.b<=5?supplied.b:-4+slot%9;
            const x=Number.isInteger(supplied.x)&&supplied.x>=-3&&supplied.x<=5?supplied.x:-3+slot%9;
            const values={name,kind,a,b,x},actual=functionFollowup.functionValue(values),correct=slot===8?true:slot===9?false:supplied.claim===actual;
            task={...task,values:{...values,...(task.type==='linearBalance'?{target:slot===0?'name':slot===3?'argument':'meaning'}:{}),...(task.type==='linearClaim'?{claim:correct?actual:actual+1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-09-01') {
            const supplied=task.values||{},kind=[2,3,4].includes(slot)?'square':'linear',a=kind==='square'?1:Number.isInteger(supplied.a)&&supplied.a>=1&&supplied.a<=4?supplied.a:1+slot%4;
            const b=Number.isInteger(supplied.b)&&supplied.b>=-5&&supplied.b<=5?supplied.b:-5+slot%11;
            const x=slot===3?2:Number.isInteger(supplied.x)&&supplied.x>=-3&&supplied.x<=5?supplied.x:-3+slot%9;
            const values={kind,a,b,x},actual=functionIntro.value(values),correct=slot===8?true:slot===9?false:supplied.claim===actual;
            task={...task,values:{...values,...(task.type==='linearBalance'?{target:slot===0?'input':slot===3||slot===6?'unique':'output',conflict:slot===6}:{}),...(task.type==='linearClaim'?{claim:correct?actual:actual+1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-08-10') {
            const supplied=task.values||{},principal=Number.isInteger(supplied.principal)&&supplied.principal>=1000&&supplied.principal<=3000&&supplied.principal%100===0?supplied.principal:1000+100*(slot%21);
            const gap=Number.isInteger(supplied.gap)&&supplied.gap>=100&&supplied.gap<=600&&supplied.gap%100===0&&supplied.gap<=principal/5?supplied.gap:100+100*(slot%Math.max(1,Math.floor(principal/500)));
            const rate=[2,5].includes(supplied.rate)?supplied.rate:[2,5][slot%2],otherRate=[10,15,20].includes(supplied.otherRate)?supplied.otherRate:[10,15,20][slot%3];
            let values={principal,gap,rate,otherRate};
            if(task.type==='linearSolution'&&slot<8) {
              const usedYears=new Set([...tasks,...proposed.map(entry=>entry.task)].filter(previous=>previous.type==='linearSolution').map(previous=>interestAdvanced.crossing(previous.values)));
              if(usedYears.has(interestAdvanced.crossing(values))) {
                for(const aRate of [2,5]) for(const bRate of [10,15,20]) for(let candidateGap=100;candidateGap<=Math.min(600,principal/5);candidateGap+=100) {
                  const candidate={principal,gap:candidateGap,rate:aRate,otherRate:bRate};
                  if(!usedYears.has(interestAdvanced.crossing(candidate))){values=candidate;break;}
                }
              }
            }
            const n=interestAdvanced.crossing(values);
            const correct=slot===8?true:slot===9?false:supplied.claimYears===n;
            task={...task,values:{...values,...(task.type==='linearBalance'?{target:slot===0?'models':slot===3?'start':'interpret'}:{}),...(task.type==='linearClaim'?{claimYears:correct?n:n===1?2:n-1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-08-09') {
            const supplied=task.values||{},principal=Number.isInteger(supplied.principal)&&supplied.principal>=500&&supplied.principal<=5000&&supplied.principal%100===0?supplied.principal:500+100*(slot%46);
            const rate=[-5,-10,-20].includes(supplied.rate)?supplied.rate:[-5,-10,-20][slot%3];
            const years=Number.isInteger(supplied.years)&&supplied.years>=2&&supplied.years<=5?supplied.years:2+slot%4;
            const mode=[4,5,7,10].includes(slot)?'threshold':'capital';
            const result=interestFoundation.capitalCents(principal,rate,years);
            const correct=slot===8?true:slot===9?false:mode==='capital'?supplied.claimCents===result:supplied.claimYears===years;
            task={...task,values:{principal,rate,years,mode,...(task.type==='linearBalance'?{target:slot===0?'factor':slot===3?'decline':'limit'}:{}),...(task.type==='linearClaim'?(mode==='capital'?{claimCents:correct?result:result+100}:{claimYears:correct?years:years-1}):{})}};
          }
          if(lesson.id==='HF-MAT-C-08-08') {
            const supplied=task.values||{},mode=[0,1,2,7,8,11].includes(slot)?'toAnnual':'toMonthly';
            const preferred={0:1,1:2,2:3,3:6,4:12,5:18,6:24,7:4,8:1,9:6,10:12,11:4}[slot];
            const rate=mode===supplied.mode&&(mode==='toAnnual'?[1,2,3,4]:[6,12,18,24]).includes(supplied.rate)?supplied.rate:preferred;
            const answer100=mode==='toAnnual'?interestAdvanced.annualHundredths(rate):interestAdvanced.monthlyHundredths(rate);
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claimRate100)&&supplied.claimRate100===answer100;
            task={...task,values:{mode,rate,...(task.type==='linearBalance'?{target:slot===0?'factor':slot===3?'compound':'reverse'}:{}),...(task.type==='linearClaim'?{claimRate100:correct?answer100:answer100+1}:{})}};
          }
          if(lesson.id.startsWith('HF-MAT-C-08-')&&!['HF-MAT-C-08-08','HF-MAT-C-08-09','HF-MAT-C-08-10'].includes(lesson.id)) {
            const supplied=task.values||{},index=Number(lesson.id.slice(-2));
            const principal=Number.isInteger(supplied.principal)&&supplied.principal>=500&&supplied.principal<=5000&&supplied.principal%100===0?supplied.principal:500+100*(slot%46);
            const rate=index===6?[-10,-5,2,5,10,15][slot%6]:[2,5,10,15].includes(supplied.rate)?supplied.rate:[2,5,10,15][slot%4];
            const years=index===1?1:[2,4,6].includes(index)?2+slot%2:index===5?1+slot%3:index===7?2+slot%4:1+slot%4;
            const mode=index===1&&task.type!=='linearBalance'?(slot===1||slot===7||slot===11?'interest':'capital'):undefined;
            const result=mode==='interest'?principal*rate:index===5?principal*100:interestFoundation.capitalCents(principal,rate,years);
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claimCents)?supplied.claimCents===result:false;
            const targets={1:['start','term','interest'],2:['nextBase','factor','reason'],3:['formula','start','exponent'],4:['firstStep','repeat','exponent'],5:['unknown','factor','divide'],6:['ratio','root','subtract'],7:['exponent','logarithm','interpretation']};
            task={...task,values:{principal,rate,years,...(task.type==='linearBalance'?{target:slot===0?targets[index][0]:slot===3?targets[index][1]:targets[index][2]}:{}),...(mode?{mode}:{}),...(task.type==='linearClaim'?(index===7?{claimYears:slot===8?years:years-1}:index===6?{claimRate:slot===8?rate:slot===9?rate+1:Number.isInteger(supplied.claimRate)&&supplied.claimRate===rate?rate:rate+1}:{claimCents:correct?result:result+100}):{})}};
          }
          if(lesson.id==='HF-MAT-C-07-08') {
            const supplied=task.values||{},suggested=percentageChange.changes.includes(supplied.change)?supplied.change:percentageChange.changes[slot%percentageChange.changes.length];
            const change=slot<8?(slot%2?Math.abs(suggested):-Math.abs(suggested)):suggested;
            const base=Number.isInteger(supplied.base)&&supplied.base>=100&&supplied.base<=1000&&supplied.base%100===0?supplied.base:100+100*(slot%10);
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===change:false;
            task={...task,values:{base,change,...(task.type==='linearBalance'?{target:slot===0?'difference':slot===3?'reference':'sign'}:{}),...(task.type==='linearClaim'?{claim:correct?change:change+1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-07-09') {
            const supplied=task.values||{},base=Number.isInteger(supplied.base)&&supplied.base>=100&&supplied.base<=1000&&supplied.base%100===0?supplied.base:100+100*(slot%10);
            const suggestedFirst=percentageAdvanced.changes.includes(supplied.first)?supplied.first:percentageAdvanced.changes[slot%6],suggestedSecond=percentageAdvanced.changes.includes(supplied.second)?supplied.second:percentageAdvanced.changes[(slot+2)%6];
            const first=slot<8?(slot%2?-Math.abs(suggestedFirst):Math.abs(suggestedFirst)):suggestedFirst,second=slot<8?(slot%3?Math.abs(suggestedSecond):-Math.abs(suggestedSecond)):suggestedSecond;
            const result=base*(100+first)*(100+second)/10000,correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===result:false;
            task={...task,values:{base,first,second,...(task.type==='linearBalance'?{target:slot===0?'firstFactor':slot===3?'secondFactor':'order'}:{}),...(task.type==='linearClaim'?{claim:correct?result:result+1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-07-10') {
            const supplied=task.values||{},before=[20,25,40,50].includes(supplied.before)?supplied.before:[20,25,40,50][slot%4];
            const rawDifference=Number.isInteger(supplied.after)&&supplied.after>=5&&supplied.after<=90&&supplied.after%5===0&&Math.abs(supplied.after-before)<=20&&supplied.after!==before?Math.abs(supplied.after-before):5+5*(slot%4);
            const suggested=slot>=4&&slot<8?Math.min(20,rawDifference+5):rawDifference;
            const difference=(slot<8?(slot%2?-1:1):slot%2?-1:1)*suggested,after=before+difference;
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===difference:false;
            task={...task,values:{before,after,...(task.type==='linearBalance'?{target:slot===0?'points':slot===3?'reference':'relative'}:{}),...(task.type==='linearSolution'?{mode:slot===1||slot===7||slot===11?'points':'relative'}:{}),...(task.type==='linearClaim'?{claim:correct?difference:difference+1}:{})}};
          }
          if(lesson.id.startsWith('HF-MAT-C-07-')&&[5,6,7].includes(Number(lesson.id.slice(-2)))) {
            const supplied=task.values||{},index=Number(lesson.id.slice(-2));
            const suggested=percentageChange.changes.includes(supplied.change)?supplied.change:percentageChange.changes[slot%percentageChange.changes.length];
            const change=slot<8?(slot%2?Math.abs(suggested):-Math.abs(suggested)):suggested;
            const base=Number.isInteger(supplied.base)&&supplied.base>=100&&supplied.base<=1000&&supplied.base%100===0?supplied.base:100+100*(slot%10);
            const result=index===7?base*(100+change)/100:change;
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===result:false;
            const targets={5:['sign','rule','meaning'],6:['factorRule','compare','whole'],7:['factor','operation','direction']};
            task={...task,values:{change,base,...(task.type==='linearBalance'?{target:slot===0?targets[index][0]:slot===3?targets[index][1]:targets[index][2]}:{}),...(task.type==='linearClaim'?{claim:correct?result:result+1}:{})}};
          }
          if(lesson.id.startsWith('HF-MAT-C-07-')&&Number(lesson.id.slice(-2))<=4) {
            const supplied=task.values||{},index=Number(lesson.id.slice(-2));
            const choices=index===1?[5,10,15,20,25,30,40,50,60,75,80,125,150]:index===4?[5,10,15,20,25,30,40,50]:[5,10,15,20,25,30,40,50,60,75,80];
            const percent=choices.includes(supplied.percent)?supplied.percent:choices[slot%choices.length];
            const whole=index===3?(Number.isInteger(supplied.whole)&&supplied.whole>=20&&supplied.whole<=200&&supplied.whole%20===0?supplied.whole:20+20*(slot%10)):(Number.isInteger(supplied.whole)&&supplied.whole>=(index===4?200:100)&&supplied.whole<=1000&&supplied.whole%100===0?supplied.whole:200+100*(slot%9));
            const answer=index===1?percent:index===2?whole*percent/100:index===3?percent:whole;
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===answer:false;
            const targets={1:['meaning','fraction','whole'],2:['decimal','operation','whole'],3:['numerator','denominator','operation'],4:['remaining','factor','operation']};
            const target=slot===0?targets[index][0]:slot===3?targets[index][1]:targets[index][2];
            task={...task,values:{percent,...(index===1?{}:{whole}),...(task.type==='linearBalance'?{target}:{}),...(index===1&&task.type==='linearSolution'?{mode:slot===4||slot===11?'toPercent':'toDecimal'}:{}),...(task.type==='linearClaim'?{claim:correct?answer:answer+1}:{})}};
          }
          if(['HF-MAT-C-06-01','HF-MAT-C-06-02','HF-MAT-C-06-03','HF-MAT-C-06-04'].includes(lesson.id)) {
            const supplied=task.values||{},rectangle=['HF-MAT-C-06-01','HF-MAT-C-06-03'].includes(lesson.id),inverse=['HF-MAT-C-06-03','HF-MAT-C-06-04'].includes(lesson.id),shape=rectangle?'rectangle':'triangle';
            const width=Number.isInteger(supplied.width)&&supplied.width>=(rectangle?2:4)&&supplied.width<=(rectangle?12:16)&&(rectangle||supplied.width%2===0)?supplied.width:rectangle?2+slot%11:4+2*(slot%7);
            const height=Number.isInteger(supplied.height)&&supplied.height>=2&&supplied.height<=(rectangle?9:10)?supplied.height:2+(slot*2)%(rectangle?8:9);
            const answer=inverse?height:rectangle?width*height:width*height/2;
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===answer:false;
            task={...task,values:{shape,width,height,...(task.type==='linearBalance'?{target:inverse?slot===0?'step':slot===3?'formula':'unit':slot===0?'meaning':slot===3?'unit':'formula'}:{}),...(task.type==='linearClaim'?{claim:correct?answer:answer===160?answer-1:answer+1}:{})}};
          }
          if(lesson.id==='HF-MAT-C-06-05') {
            const supplied=task.values||{},mode=[1,7,11].includes(slot)?'numeric':'exact';
            const radius=Number.isInteger(supplied.radius)&&supplied.radius>=2&&supplied.radius<=12?supplied.radius:2+slot%11;
            const area=Number.isInteger(supplied.area)&&supplied.area>=50&&supplied.area<=300?supplied.area:100+slot*7;
            const correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===radius:false;
            task={...task,values:{mode,...(mode==='exact'?{radius}:{area}),...(task.type==='linearBalance'?{target:slot===0?'step':slot===3?'formula':'sign'}:{}),...(task.type==='linearClaim'?{claim:correct?radius:-radius}:{})}};
          }
          if(lesson.id==='HF-MAT-C-06-06') {
            const supplied=task.values||{};
            const start=Number.isInteger(supplied.start)&&supplied.start>=100&&supplied.start<=300&&supplied.start%10===0?supplied.start:150+10*(slot%8);
            const rate=[5,10,15,20].includes(supplied.rate)?supplied.rate:5+5*(slot%4);
            const time=Number.isInteger(supplied.time)&&supplied.time>=1&&supplied.time<=10&&rate*supplied.time<start?supplied.time:Math.min(1+slot%8,Math.floor((start-1)/rate));
            const result=start-rate*time,correct=slot===8?true:slot===9?false:Number.isInteger(supplied.claim)?supplied.claim===result:false;
            task={...task,values:{start,rate,time,...(task.type==='linearBalance'?{target:slot===0?'meaning':slot===3?'formula':'unit'}:{}),...(task.type==='linearClaim'?{claim:correct?result:result+rate}:{})}};
          }
          let item;
          try {item=compose(lesson.id,task,slot,variants[slot]);}
          catch(error) {fail(`Opgave ${slot+1}: ${error.message}; data ${JSON.stringify(task.values).slice(0,150)}`);}
          if(slot<8&&groupSeen.has(equationKey(item.values))) {
            if(++adjusted>(twoPointIds.includes(lesson.id)||growthIds.includes(lesson.id)||zeroIds.includes(lesson.id)||pairIds.includes(lesson.id)||pointIds.includes(lesson.id)||intersectionIds.includes(lesson.id)||contextIds.includes(lesson.id)||comparisonIds.includes(lesson.id)||exponentialIds.includes(lesson.id)?4:lesson.id==='HF-MAT-C-08-03'?4:lesson.id.startsWith('HF-MAT-C-07-')||lesson.id.startsWith('HF-MAT-C-08-')?2:1)) fail(`Opgave ${slot+1} gentager en opgave`);
            let repair;
            for(const shift of [1,-1,2,-2,3,-3]) {
              const values=variedValues(lesson.id,task.values,shift,task.type,item.answer);
              const candidate={...task,title:'Løs ligningen',values};
              try {
                const checked=compose(lesson.id,candidate,slot,variants[slot]);
                if(!groupSeen.has(equationKey(checked.values))&&(task.type!=='linearClaim'||checked.answer===item.answer)) {repair={task:candidate,item:checked};break;}
              } catch { /* Try another small change within the validated ranges. */ }
            }
            if(!repair) fail(`Opgave ${slot+1} kunne ikke varieres sikkert`);
            ({task,item}=repair);adjustedInGroup.push(slot);
          }
          const signature=checked=>`${checked.objective}:${JSON.stringify(checked.values)}`;
          if(taskSeen.has(signature(item))) {
            let repair;
            for(const shift of [1,-1,2,-2,3,-3,4,-4]) {
              const values=variedValues(lesson.id,task.values,shift,task.type,item.answer);
              const candidate={...task,title:'Løs ligningen',values};
              try {
                const checked=compose(lesson.id,candidate,slot,variants[slot]);
                if(!taskSeen.has(signature(checked))&&(slot>=8||!groupSeen.has(equationKey(checked.values)))&&(task.type!=='linearClaim'||checked.answer===item.answer)) {repair={task:candidate,item:checked};break;}
              } catch { /* Stay within validated ranges. */ }
            }
            if(!repair) fail(`Opgave ${slot+1} gentager en tidligere opgave`);
            ({task,item}=repair);adjustedInGroup.push(slot);
          }
          if(slot<8) groupSeen.add(equationKey(item.values));
          taskSeen.add(signature(item));
          proposed.push({task,focus,item});
        }
        for(const entry of proposed) {
          plan.push({type:entry.task.type,focus:entry.focus});tasks.push(entry.task);
          if(tasks.length<=8) seen.add(equationKey(entry.item.values));
        }
        adjustedInGroup.forEach(slot=>adjustedSlots.add(slot));
        adjustedTypeInGroup.forEach(slot=>adjustedTypes.add(slot));
        accepted=true;break;
      } catch(error) {
        if(!raw&&!(error instanceof SyntaxError)) throw error;
        if(attempt===2) throw error;
        issue=String(error.message).slice(0,240);
      }
    }
    if(!accepted) fail('Qwen kunne ikke levere en gyldig opgavegruppe');
  }
  return plannedItems(lesson,{plan,tasks},variants).map((item,slot)=>({...item,...(adjustedSlots.has(slot)?{adjustedValues:true}:{}),...(adjustedTypes.has(slot)?{adjustedType:true}:{}),...(derivedSlots.has(slot)?{source:'ai-derived',derivedValues:true}:{})}));
}
async function ensureLesson(lesson) {
  if (!ids.includes(lesson.id)) fail('Unknown chapter lesson');
  if (await available(lesson.id)) return ensureReasoning(lesson);
  if (pending.has(lesson.id)) return pending.get(lesson.id);
  const task=(async()=>{
    const items=await generatePlanned(lesson,Array(12).fill(0));
    await storage.addExercises([...items,...reasoningItems(items,Array(12).fill(1))]);
  })();
  pending.set(lesson.id,task);
  try { await task; } finally { pending.delete(lesson.id); }
}
async function improveLesson(lesson) {
  if (!ids.includes(lesson.id)) fail('Unknown chapter lesson');
  const key=`${lesson.id}:planned`;
  if (pending.has(key)) return pending.get(key);
  const task=(async()=>{
    const slots=await Promise.all(Array.from({length:12},(_,i)=>storage.slotVariants(lesson.id,i)));
    if (!slots.every(items=>items.length)) fail('Lektionen mangler sin oprindelige opgavebank');
    if (slots.every(items=>items.some(item=>item.planVersion>=3))) return;
    const variants=await Promise.all(Array.from({length:12},(_,i)=>storage.nextVariant(lesson.id,i)));
    const items=await generatePlanned(lesson,variants);
    await storage.addExercises([...items,...reasoningItems(items,variants.map(value=>value+1))]);
  })();
  pending.set(key,task);
  try { await task; } finally { pending.delete(key); }
}
async function ensureReplacement(lesson,slot,objective,assignedId) {
  const key=`${lesson.id}:${slot}:${objective||''}:${assignedId||''}`;
  if (pending.has(key)) return pending.get(key);
  const task=(async()=>{
    const previous=await storage.slotVariants(lesson.id,slot);
    if (!previous.length) fail('Opgavepositionen mangler');
    const variant=await storage.nextVariant(lesson.id,slot),wanted=(types[lesson.id].includes(objective)||objective==='reason')?objective:previous[0].objective;
    const active=assignedId?await storage.exercise(assignedId):null;
    const skillValues=active?.objective===wanted?active.values:previous.find(item=>item.objective===wanted)?.values;
    if (wanted==='reason') {
      const current=previous.find(item=>item.objective==='reason');
      if (!current) fail('Begrundelsesopgaven mangler');
      const used=new Set(previous.filter(item=>item.objective==='reason').map(item=>JSON.stringify(item.values)));
      const baseType=current.values.baseType;
      const currentMode=current.values.baseValues?.mode;
      for (const position of Array.from({length:12},(_,i)=>i)) {
        const seeds=await storage.slotVariants(lesson.id,position);
        for (const seed of seeds.filter(item=>item.objective===baseType).sort((a,b)=>(b.planVersion||0)-(a.planVersion||0))) {
          if(currentMode&&seed.values.mode!==currentMode) continue;
          if(lesson.id==='HF-MAT-C-05-12'&&seed.values.form!==current.values.baseValues?.form) continue;
          if(lesson.id==='HF-MAT-C-05-13'&&seed.values.context!==current.values.baseValues?.context) continue;
          if(lesson.id.startsWith('HF-MAT-C-06-')&&seed.values.shape!==current.values.baseValues?.shape) continue;
          if(lesson.id.startsWith('HF-MAT-C-08-')&&(seed.values.years!==current.values.baseValues?.years||lesson.id==='HF-MAT-C-08-06'&&Math.sign(seed.values.rate)!==Math.sign(current.values.baseValues?.rate))) continue;
          try {
            const proposed=reasoningFrom(seed,slot,variant);
            if (!used.has(JSON.stringify(proposed.values))) { await storage.addExercise(proposed);return; }
          } catch { /* Continue to another checked Qwen task. */ }
        }
      }
      if(currentMode&&['HF-MAT-C-05-07','HF-MAT-C-05-11'].includes(lesson.id)) {
        const base=current.values.baseValues,graph=lesson.id==='HF-MAT-C-05-11';
        for(let shift=1;shift<=40;shift++) {
          const a=graph?1+(base.a-1+shift)%3:1+(base.a-1+shift)%6;
          const b=graph?-4+(base.b+4+Math.floor(shift/3))%9:Math.sign(base.b)*(1+(Math.abs(base.b)-1+Math.floor(shift/6))%9);
          const claim=graph?-6+(base.claim+6+shift)%13:-9+(base.claim+9+shift)%22;
          try {
            const source=compose(lesson.id,{type:baseType,title:'Undersøg ligningen',values:{...base,a,b,d:a,claim}},slot,variant);
            const proposed=reasoningFrom(source,slot,variant);
            if(!used.has(JSON.stringify(proposed.values))) {await storage.addExercise({...proposed,source:'ai-bank-remix'});return;}
          } catch { /* Continue with another checked special case. */ }
        }
      }
      fail('Der findes endnu ingen anden begrundelsesopgave til dette mål');
    }
    const first=previous.find(item=>item.objective===wanted)||typeExamples[wanted];
    let raw;
    try { raw=await request(`Returnér KUN JSON som {"candidates":[3 objekter]}. Hvert objekt har type, title og values til en ny dansk matematikopgave. Lektion: ${lesson.title}. Manuskript: ${lesson.manuscript.slice(0,600)}. Brug præcis type ${wanted} i alle tre. Vælg andre værdier end ${JSON.stringify(previous.map(item=>item.values))}. Eksempel på format: ${JSON.stringify({type:wanted,title:first.title,values:first.values})}. Bevar samme delmål: ${JSON.stringify(skillValues)}. Ved variableRole og linearParts bevar target; ved variableClaim, linearClaim og linearKind bevar om påstanden er sand eller falsk; ved linearBalance bevar operation. Ved potensligninger bevar degree og ved powerEquation også target; ved scientific-opgaver bevar om exponent er positiv eller negativ. Ved rootExact, rootBounds og rootClaim bevar degree; ved rootBounds bevar target, og ved rootClaim bevar om den lige rod er af et negativt tal. Ved powerRule bevar operation og target, men skift tallene. Ved reciprocal bevar target og om eksponenten er nul eller negativ, men skift tallene. Ved powerParts skal target være ${skillValues?.target||'uændret'}, base 2-6 og exponent 2-4. Ved classify må value kun være et heltal mellem −20 og 20, en simpel brøk som 3/4, et decimaltal som 0,75, π eller en kvadratrod skrevet √2, √3 eller √9. Ved compare må left og right være tal mellem −20 og 20, brøker eller kvadratrødder. Ingen facit eller forklarende tekst.`,1600); }
    catch (error) { console.warn(`Chapter Qwen replacement unavailable: ${error.message}`); }
    let item;
    const sameRootSkill=proposed=>!['rootExact','rootBounds','rootClaim'].includes(wanted)||proposed.values.degree===skillValues?.degree&&(wanted!=='rootBounds'||proposed.values.target===skillValues?.target)&&(wanted!=='rootClaim'||(proposed.values.radicand<0&&proposed.values.degree%2===0)===(skillValues?.radicand<0&&skillValues?.degree%2===0));
    const sameEquationSkill=proposed=>!['powerEquation','isolatePower','equationClaim'].includes(wanted)||proposed.values.degree===skillValues?.degree&&(wanted!=='powerEquation'||proposed.values.target===skillValues?.target)&&(wanted!=='equationClaim'||(proposed.values.degree===2&&proposed.values.radicand<0)===(skillValues?.degree===2&&skillValues?.radicand<0));
    const sameScientificSkill=proposed=>!wanted.startsWith('scientific')||Math.sign(proposed.values.exponent)===Math.sign(skillValues?.exponent);
    const sameVariableSkill=proposed=>wanted!=='variableRole'&&wanted!=='variableClaim'||(wanted!=='variableRole'||proposed.values.target===skillValues?.target)&&(wanted!=='variableClaim'||(proposed.values.claim===proposed.values.price*proposed.values.trips+proposed.values.fee)===(skillValues?.claim===skillValues?.price*skillValues?.trips+skillValues?.fee));
    const algebraTruth=active?.answer||(['expressionClaim','reduceClaim'].includes(wanted)?compose(lesson.id,{type:wanted,title:first.title,values:skillValues},slot,variant).answer:null);
    const sameAlgebraSkill=proposed=>!['expressionPart','reducePart','expressionClaim','reduceClaim'].includes(wanted)||(['expressionPart','reducePart'].includes(wanted)?proposed.values.target===skillValues?.target:proposed.answer===algebraTruth);
    const transformTruth=active?.answer|| (wanted==='transformClaim'?compose(lesson.id,{type:wanted,title:first.title,values:skillValues},slot,variant).answer:null);
    const sameTransformSkill=proposed=>!wanted.startsWith('transform')||
      (wanted!=='transformPart'||proposed.values.target===skillValues?.target)&&
      (wanted!=='transformClaim'||proposed.answer===transformTruth)&&
      (lesson.id!=='HF-MAT-C-04-04'||Math.sign(proposed.values.factor)===Math.sign(skillValues?.factor))&&
      (lesson.id!=='HF-MAT-C-04-05'||Math.sign(proposed.values.constant)===Math.sign(skillValues?.constant))&&
      (lesson.id!=='HF-MAT-C-04-06'||Math.sign(proposed.values.left)===Math.sign(skillValues?.left)&&Math.sign(proposed.values.right)===Math.sign(skillValues?.right));
    const substituteTruth=active?.answer|| (wanted==='substituteClaim'?compose(lesson.id,{type:wanted,title:first.title,values:skillValues},slot,variant).answer:null);
    const sameSubstitutionSkill=proposed=>!wanted.startsWith('substitute')||
      Math.sign(proposed.values.at)===Math.sign(skillValues?.at)&&
      (wanted!=='substituteTerm'||proposed.values.target===skillValues?.target)&&
      (wanted!=='substituteClaim'||proposed.answer===substituteTruth);
    const linearTruth=active?.answer||(['linearClaim','linearKind'].includes(wanted)?compose(lesson.id,{type:wanted,title:first.title,values:skillValues},slot,variant).answer:null);
    const sameLinearSkill=proposed=>!wanted.startsWith('linear')||
      proposed.values.form===skillValues?.form&&
      (lesson.id!=='HF-MAT-C-05-13'||proposed.values.context===skillValues?.context)&&
      (!lesson.id.startsWith('HF-MAT-C-06-')||proposed.values.shape===skillValues?.shape&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target))&&
      (lesson.id!=='HF-MAT-C-06-05'||proposed.values.mode===skillValues?.mode)&&
      (!lesson.id.startsWith('HF-MAT-C-07-')||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode)&&([5,6,7,8].includes(Number(lesson.id.slice(-2)))?Math.sign(proposed.values.change)===Math.sign(skillValues?.change):true)&&(lesson.id.endsWith('09')?Math.sign(proposed.values.first)===Math.sign(skillValues?.first)&&Math.sign(proposed.values.second)===Math.sign(skillValues?.second):true)&&(lesson.id.endsWith('10')?Math.sign(proposed.values.after-proposed.values.before)===Math.sign(skillValues?.after-skillValues?.before):true))&&
      (!['HF-MAT-C-08-08','HF-MAT-C-08-09'].includes(lesson.id)||proposed.values.mode===skillValues?.mode&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target))&&
      (lesson.id!=='HF-MAT-C-08-10'||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||interestAdvanced.crossing(proposed.values)===interestAdvanced.crossing(skillValues)))&&
      (lesson.id!=='HF-MAT-C-09-01'||proposed.values.kind===skillValues?.kind&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target&&proposed.values.conflict===skillValues?.conflict))&&
      (lesson.id!=='HF-MAT-C-09-02'||proposed.values.context===skillValues?.context&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target))&&
      (lesson.id!=='HF-MAT-C-09-03'||proposed.values.kind===skillValues?.kind&&proposed.values.name===skillValues?.name&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target))&&
      (lesson.id!=='HF-MAT-C-09-04'||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode))&&
      (!exponentialIds.includes(lesson.id)||Math.sign(proposed.values.rate)===Math.sign(skillValues?.rate)&&(lesson.id!=='HF-MAT-C-11-05'||(Math.abs(proposed.values.rate)<5)===(Math.abs(skillValues?.rate)<5))&&proposed.values.x===skillValues?.x&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode)&&(wanted!=='linearClaim'||proposed.answer===linearTruth))&&
      (!comparisonIds.includes(lesson.id)||proposed.values.context===skillValues?.context&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode)&&Math.sign(proposed.values.probe-proposed.values.cross)===Math.sign(skillValues?.probe-skillValues?.cross)&&(wanted!=='linearClaim'||proposed.answer===linearTruth))&&
      (!contextIds.includes(lesson.id)||proposed.values.context===skillValues?.context&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode)&&(wanted!=='linearClaim'||proposed.answer===linearTruth))&&
      (!intersectionIds.includes(lesson.id)||proposed.values.relation===skillValues?.relation&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode)&&Math.sign(proposed.values.a-proposed.values.c)===Math.sign(skillValues?.a-skillValues?.c))&&
      (!pointIds.includes(lesson.id)||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode)&&(proposed.values.offset===0)===(skillValues?.offset===0)&&Math.sign(proposed.values.offset)===Math.sign(skillValues?.offset)&&Math.sign(proposed.values.a)===Math.sign(skillValues?.a))&&
      (!pairIds.includes(lesson.id)||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode)&&linearPairs.relation(proposed.values)===linearPairs.relation(skillValues)&&Math.sign(proposed.values.a)===Math.sign(skillValues?.a)&&(wanted!=='linearSolution'||skillValues?.mode!=='difference'||Math.sign(proposed.values.d-proposed.values.b)===Math.sign(skillValues.d-skillValues.b)))&&
      (!zeroIds.includes(lesson.id)||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(proposed.values.a===0)===(skillValues?.a===0)&&(skillValues?.a!==0||(proposed.values.b===0)===(skillValues?.b===0))&&(skillValues?.a===0||Math.sign(proposed.values.a)===Math.sign(skillValues?.a)&&(proposed.values.b%proposed.values.a!==0)===(skillValues?.b%skillValues?.a!==0)))&&
      (!growthIds.includes(lesson.id)||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode)&&Math.sign(proposed.values.rise)===Math.sign(skillValues?.rise)&&(proposed.values.rise%proposed.values.run!==0)===(skillValues?.rise%skillValues?.run!==0))&&
      (!plotIds.includes(lesson.id)||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&proposed.values.x===skillValues?.x&&Math.sign(proposed.values.rise)===Math.sign(skillValues?.rise)&&(proposed.values.rise%proposed.values.run!==0)===(skillValues?.rise%skillValues?.run!==0))&&
      (!twoPointIds.includes(lesson.id)||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(lesson.id!=='HF-MAT-C-10-05'||proposed.values.mode===skillValues?.mode)&&(lesson.id!=='HF-MAT-C-10-10'||(proposed.values.rise%proposed.values.run!==0)===(skillValues?.rise%skillValues?.run!==0))&&(['HF-MAT-C-10-08','HF-MAT-C-10-09','HF-MAT-C-10-10'].includes(lesson.id)||lesson.id==='HF-MAT-C-10-05'&&skillValues?.mode==='b'?Math.sign(proposed.values.b)===Math.sign(skillValues?.b):Math.sign(proposed.values.rise)===Math.sign(skillValues?.rise)))&&
      (!propertyIds.includes(lesson.id)||(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(lesson.id==='HF-MAT-C-10-03'?Math.sign(proposed.values.b)===Math.sign(skillValues?.b):Math.sign(proposed.values.a)===Math.sign(skillValues?.a)))&&
      (!['HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(lesson.id)||proposed.values.form===skillValues?.form&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target))&&
      (lesson.id!=='HF-MAT-C-09-06'||proposed.values.form===skillValues?.form&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target))&&
      (lesson.id!=='HF-MAT-C-09-05'||proposed.values.form===skillValues?.form&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target))&&
      (!lesson.id.startsWith('HF-MAT-C-08-')||['HF-MAT-C-08-08','HF-MAT-C-08-09','HF-MAT-C-08-10'].includes(lesson.id)||(lesson.id!=='HF-MAT-C-08-06'||Math.sign(proposed.values.rate)===Math.sign(skillValues?.rate))&&proposed.values.years===skillValues?.years&&(wanted!=='linearBalance'||proposed.values.target===skillValues?.target)&&(wanted!=='linearSolution'||proposed.values.mode===skillValues?.mode))&&
      (lesson.id!=='HF-MAT-C-05-08'||(proposed.values.d===0)===(skillValues?.d===0))&&
      (wanted!=='linearClaim'||proposed.values.mode===skillValues?.mode)&&
      (wanted!=='linearParts'||proposed.values.target===skillValues?.target)&&
      (!['linearClaim','linearKind'].includes(wanted)||proposed.answer===linearTruth)&&
      (wanted!=='linearBalance'||proposed.values.operation===skillValues?.operation);
    for (const candidate of raw?.candidates|| (raw ? [raw] : [])) {
      try {
        const proposed=compose(lesson.id,candidate,slot,variant);
        if (sameRootSkill(proposed)&&sameEquationSkill(proposed)&&sameScientificSkill(proposed)&&sameVariableSkill(proposed)&&sameAlgebraSkill(proposed)&&sameTransformSkill(proposed)&&sameSubstitutionSkill(proposed)&&sameLinearSkill(proposed)&&(!['powerParts','convert','powerRule','reciprocal'].includes(wanted)||proposed.values.target===skillValues?.target)&&(wanted!=='powerRule'||proposed.values.operation===skillValues?.operation)&&(wanted!=='reciprocal'||(proposed.values.exponent===0)===(skillValues?.exponent===0))&&(wanted!=='round'||proposed.values.places===skillValues?.places)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) { item=proposed; break; }
      } catch { /* Try the next candidate from the same bounded call. */ }
    }
    if (!item) {
      const positions=Array.from({length:12},(_,i)=>i).filter(i=>i!==slot).sort((a,b)=>(a>slot?0:1)-(b>slot?0:1)||Math.abs(a-slot)-Math.abs(b-slot));
      for (const position of positions) {
        const seeds=await storage.slotVariants(lesson.id,position);
        for (const seed of seeds) {
          if (seed.objective!==wanted) continue;
          try {
            const values={...seed.values};
            if (['rootExact','rootBounds','rootClaim'].includes(wanted)) values.degree=skillValues?.degree??values.degree;
            if (wanted==='rootBounds') values.target=skillValues?.target??values.target;
            if (wanted==='rootClaim'&&(skillValues?.radicand<0&&skillValues?.degree%2===0)!==(values.radicand<0&&values.degree%2===0)) continue;
            if (['powerEquation','isolatePower','equationClaim'].includes(wanted)) values.degree=skillValues?.degree??values.degree;
            if (wanted==='powerEquation') values.target=skillValues?.target??values.target;
            if (wanted==='equationClaim'&&(skillValues?.degree===2&&skillValues?.radicand<0)!==(values.degree===2&&values.radicand<0)) continue;
            if (wanted.startsWith('scientific')&&Math.sign(skillValues?.exponent)!==Math.sign(values.exponent)) continue;
            if (wanted==='variableRole') values.target=skillValues?.target||values.target;
            if (wanted==='variableClaim') values.claim=skillValues?.claim===skillValues?.price*skillValues?.trips+skillValues?.fee?values.price*values.trips+values.fee:(values.price*values.trips+values.fee===values.claim?values.claim+1:values.claim);
            if (['expressionPart','reducePart'].includes(wanted)) values.target=skillValues?.target||values.target;
            if (wanted==='expressionClaim') values.claim=active?.answer==='Ja'?values.bags*values.inside+values.loose:values.bags*values.inside+values.loose+1;
            if (wanted==='reduceClaim') { values.claimCoefficient=values.first+values.second;const actual=values.loose+values.change;values.claimConstant=actual+(active?.answer==='Ja'?0:actual===17?-1:1); }
            if (wanted==='transformPart') values.target=skillValues?.target||values.target;
            if (wanted==='transformClaim') {const actual=polynomial.parse(algebraTransform.compose(lesson.id,'transformExpression',values).answer);values.claimX2=actual[2];values.claimX=actual[1];values.claimConstant=actual[0]+(transformTruth==='Ja'?0:actual[0]===30?-1:1);}
            if (wanted.startsWith('substitute')) {
              if (Math.sign(values.at)!==Math.sign(skillValues?.at)) continue;
              if (wanted==='substituteTerm') values.target=skillValues?.target;
              if (wanted==='substituteClaim') {const exact=values.square*values.at*values.at+values.linear*values.at+values.constant;values.claim=exact+(substituteTruth==='Ja'?0:1);}
            }
            if (wanted==='linearParts') values.target=skillValues?.target;
            if (wanted==='linearKind') values.degree=linearTruth==='Ja'?1:2;
            if (wanted==='linearClaim') values.claim=linearTruth==='Ja'?values.root:values.root+1;
            if (wanted==='linearBalance') {values.operation=skillValues?.operation;if(lesson.id==='HF-MAT-C-05-05') values.amount=values.a;}
            if (['powerParts','convert','powerRule','reciprocal'].includes(wanted)) values.target=skillValues?.target||values.target;
            if (wanted==='powerRule') values.operation=skillValues?.operation||values.operation;
            if (wanted==='reciprocal'&&(skillValues?.exponent===0)!==(values.exponent===0)) values.exponent=skillValues?.exponent||-1;
            if (wanted==='round') values.places=skillValues?.places??values.places;
            const proposed=compose(lesson.id,{type:wanted,title:seed.title,values},slot,variant);
            if (sameRootSkill(proposed)&&sameEquationSkill(proposed)&&sameScientificSkill(proposed)&&sameVariableSkill(proposed)&&sameAlgebraSkill(proposed)&&sameTransformSkill(proposed)&&sameSubstitutionSkill(proposed)&&sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {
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
    if (!item && wanted.startsWith('variable')) {
      const base=skillValues||first.values;
      for (let shift=1;shift<=26;shift++) {
        const price=5+(base.price-5+shift)%26;
        const values={...base,price};
        if (wanted==='variableClaim') values.claim=base.claim===base.price*base.trips+base.fee?price*base.trips+base.fee:price*base.trips+base.fee+1;
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if (!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) { item={...proposed,source:'ai-bank-remix'};break; }
        } catch { /* Try another bounded value from the checked source. */ }
      }
    }
    if (!item && ['expressionForm','expressionPart','expressionValue','expressionClaim','reduceExpression','reducePart','reduceValue','reduceClaim'].includes(wanted)) {
      const base=skillValues||first.values;
      for(let shift=1;shift<=54;shift++) {
        const values={...base};
        if(wanted.startsWith('expression')) {
          values.bags=2+(base.bags-2+shift)%6;
          values.loose=1+(base.loose-1+Math.floor(shift/6))%9;
          if(wanted==='expressionClaim') values.claim=algebraTruth==='Ja'?values.bags*values.inside+values.loose:values.bags*values.inside+values.loose+1;
        } else {
          values.first=1+(base.first-1+shift)%8;
          values.loose=1+(base.loose-1+Math.floor(shift/8))%9;
          if(wanted==='reduceClaim') {values.claimCoefficient=values.first+values.second;const actual=values.loose+values.change;values.claimConstant=actual+(algebraTruth==='Ja'?0:actual===17?-1:1);}
        }
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameAlgebraSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Continue with another bounded variation. */ }
      }
    }
    if (!item && wanted.startsWith('transform')) {
      const base=skillValues||first.values;
      for(let shift=1;shift<=40;shift++) {
        const values={...base};
        if(lesson.id==='HF-MAT-C-04-04') {values.coefficient=1+(base.coefficient-1+shift)%4;values.constant=Math.sign(base.constant)*(1+(Math.abs(base.constant)-1+Math.floor(shift/4))%5);}
        if(lesson.id==='HF-MAT-C-04-05') {values.leading=1+(base.leading-1+shift)%8;values.inside=1+(base.inside-1+Math.floor(shift/8))%6;}
        if(lesson.id==='HF-MAT-C-04-06') {const leftRange=base.left<0?4:5,rightRange=base.right<0?4:5;values.left=Math.sign(base.left)*(1+(Math.abs(base.left)-1+shift)%leftRange);values.right=Math.sign(base.right)*(1+(Math.abs(base.right)-1+Math.floor(shift/leftRange))%rightRange);}
        if(wanted==='transformClaim') {const actual=polynomial.parse(algebraTransform.compose(lesson.id,'transformExpression',values).answer);values.claimX2=actual[2];values.claimX=actual[1];values.claimConstant=actual[0]+(transformTruth==='Ja'?0:actual[0]===30?-1:1);}
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameTransformSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Continue with another bounded variation. */ }
      }
    }
    if (!item && wanted.startsWith('substitute')) {
      const base=skillValues||first.values;
      for(let shift=1;shift<=40;shift++) {
        const values={...base,square:Math.sign(base.square)*(1+(Math.abs(base.square)-1+shift)%4),constant:-8+(base.constant+8+Math.floor(shift/4))%17};
        if(wanted==='substituteClaim') {const exact=values.square*values.at*values.at+values.linear*values.at+values.constant;values.claim=exact+(substituteTruth==='Ja'?0:1);}
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameSubstitutionSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Continue with another bounded variation. */ }
      }
    }
    if (!item && lesson.id==='HF-MAT-C-05-07'&&wanted==='linearClaim'&&skillValues?.mode) {
      const base=skillValues;
      for(let shift=1;shift<=40;shift++) {
        const a=1+(base.a+shift)%6;
        const values={...base,a,d:a,b:Math.sign(base.b)*(1+(Math.abs(base.b)-1+Math.floor(shift/6))%9),claim:-9+(base.claim+9+shift)%22};
        try {
          const proposed=compose(lesson.id,{type:wanted,title:'Kontrollér ligningen',values},slot,variant);
          if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Continue with another bounded variation. */ }
      }
    }
    if (!item && lesson.id==='HF-MAT-C-05-09'&&wanted.startsWith('linear')) {
      const base=skillValues||first.values;
      for(let shift=1;shift<=24;shift++) {
        const values={...base,root:-12+(base.root+12+shift)%25};
        if(wanted==='linearClaim') values.claim=linearTruth==='Ja'?values.root:values.root===12?values.root-1:values.root+1;
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Continue with another checked root. */ }
      }
    }
    if (!item && lesson.id==='HF-MAT-C-05-11'&&wanted==='linearClaim'&&skillValues?.mode) {
      const base=skillValues;
      for(let shift=1;shift<=24;shift++) {
        const a=1+(base.a-1+shift)%3;
        const values={...base,a,d:a,b:-4+(base.b+4+Math.floor(shift/3))%9,claim:-5+(base.claim+5+shift)%11};
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Continue with another checked graph. */ }
      }
    }
    if (!item && lesson.id==='HF-MAT-C-05-11'&&wanted.startsWith('linear')) {
      const base=skillValues||first.values;
      for(let shift=1;shift<=40;shift++) {
        const values={...base,root:-4+(base.root+4+shift)%9,b:-4+(base.b+4+Math.floor(shift/9))%9};
        if(wanted==='linearClaim') values.claim=linearTruth==='Ja'?values.root:values.root===4?values.root-1:values.root+1;
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Continue with another checked graph. */ }
      }
    }
    if (!item && lesson.id==='HF-MAT-C-05-12'&&wanted.startsWith('linear')) {
      const base=skillValues||first.values;
      for(let shift=1;shift<=60;shift++) {
        const square=base.form==='square';
        const root=square?2+(base.root-2+shift)%8:-6+(base.root+6+shift)%16;
        const values={...base,root,a:square?1:2+(base.a-2+Math.floor(shift/8))%5,b:square?0:-9+(base.b+9+Math.floor(shift/5))%19};
        if(wanted==='linearClaim') values.claim=linearTruth==='Ja'?root:root===9?root-1:root+1;
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Try another checked equation. */ }
      }
    }
    if (!item && lesson.id==='HF-MAT-C-05-13'&&wanted.startsWith('linear')) {
      const base=skillValues||first.values;
      for(let shift=1;shift<=60;shift++) {
        const rental=base.context==='rental';
        const values={...base,root:rental?1+(base.root-1+shift)%9:25+5*((base.root/5-5+shift)%21),a:rental?10+5*((base.a/5-2+Math.floor(shift/9))%7):2+(base.a-2+Math.floor(shift/9))%5,b:rental?10+5*((base.b/5-2+Math.floor(shift/7))%15):5+5*((base.b/5-1+Math.floor(shift/7))%10)};
        if(wanted==='linearClaim') values.claim=linearTruth==='Ja'?values.root:values.root+(rental?(values.root===9?-1:1):(values.root===125?-5:5));
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Try another checked context value. */ }
      }
    }
    if (!item && lesson.id.startsWith('HF-MAT-C-06-')&&wanted.startsWith('linear')) {
      if(['HF-MAT-C-06-05','HF-MAT-C-06-06'].includes(lesson.id)) {
        const base=skillValues||first.values;
        for(let shift=1;shift<=60;shift++) {
          const values=variedValues(lesson.id,base,shift,wanted,linearTruth);
          try {
            const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
            if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
          } catch { /* Try another checked formula value. */ }
        }
      }
      if(item) { await storage.addExercise(item);return; }
      if(['HF-MAT-C-06-05','HF-MAT-C-06-06'].includes(lesson.id)) fail('Der findes endnu ingen anden valideret opgave til dette mål');
      const base=skillValues||first.values,rectangle=base.shape==='rectangle';
      for(let shift=1;shift<=60;shift++) {
        const width=rectangle?2+(base.width-2+shift)%11:4+2*((base.width/2-2+shift)%7);
        const height=2+(base.height-2+Math.floor(shift/10))%(rectangle?8:9);
        const area=['HF-MAT-C-06-03','HF-MAT-C-06-04'].includes(lesson.id)?height:(rectangle?width:width/2)*height;
        const values={...base,width,height};
        if(wanted==='linearClaim') values.claim=linearTruth==='Ja'?area:area+1;
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Try another checked rectangle or triangle. */ }
      }
    }
    if (!item && (lesson.id.startsWith('HF-MAT-C-07-')||lesson.id.startsWith('HF-MAT-C-08-')||(['HF-MAT-C-09-01','HF-MAT-C-09-02','HF-MAT-C-09-03','HF-MAT-C-09-04','HF-MAT-C-09-05','HF-MAT-C-09-06','HF-MAT-C-09-07','HF-MAT-C-10-01'].includes(lesson.id)||propertyIds.includes(lesson.id)||twoPointIds.includes(lesson.id)||plotIds.includes(lesson.id)||growthIds.includes(lesson.id)||zeroIds.includes(lesson.id)||pairIds.includes(lesson.id)||pointIds.includes(lesson.id)||intersectionIds.includes(lesson.id)||contextIds.includes(lesson.id)||comparisonIds.includes(lesson.id)||exponentialIds.includes(lesson.id)))&&wanted.startsWith('linear')) {
      const base=skillValues||first.values;
      for(let shift=1;shift<=60;shift++) {
        const values=variedValues(lesson.id,base,shift,wanted,linearTruth);
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Continue with another checked percent value. */ }
      }
    }
    if (!item && wanted.startsWith('linear')) {
      const base=skillValues||first.values;
      for(let shift=1;shift<=60;shift++) {
        const values={...base,a:1+(base.a-1+shift)%6,root:-6+(base.root+6+Math.floor(shift/6))%16};
        if(wanted==='linearClaim') values.claim=linearTruth==='Ja'?values.root:values.root+1;
        if(wanted==='linearKind') values.degree=linearTruth==='Ja'?1:2;
        if(wanted==='linearBalance'&&lesson.id==='HF-MAT-C-05-05') values.amount=values.a;
        try {
          const proposed=compose(lesson.id,{type:wanted,title:first.title,values},slot,variant);
          if(sameLinearSkill(proposed)&&!previous.some(old=>JSON.stringify(old.values)===JSON.stringify(proposed.values))) {item={...proposed,source:'ai-bank-remix'};break;}
        } catch { /* Continue with another bounded variation. */ }
      }
    }
    if (!item) fail('Der findes endnu ingen anden valideret opgave til dette mål');
    await storage.addExercise(item);
  })();
  pending.set(key,task);
  try { await task; } finally { pending.delete(key); }
}
module.exports={ids,types,compose,validate,studentTitle,studentVisual,studentPrompt,explanation,wrongFeedback,ensureLesson,improveLesson,plannedItems,generatePlanned,generateSmallBatches,ensureReplacement,pick,classify,rounded};
