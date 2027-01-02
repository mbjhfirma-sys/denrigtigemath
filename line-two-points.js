const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−');
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const polynomial=require('./polynomial');
const linearExpression=require('./linear-expression');
const fraction=(rise,run)=>{const d=gcd(rise,run);return run===d?String(rise/d):`${rise/d}/${run/d}`;};
const slope=v=>v.rise/v.run;
const y1=v=>slope(v)*v.x1+v.b;
const y2=v=>y1(v)+v.rise;

function compose(lessonId,type,v) {
  if(!['HF-MAT-C-10-05','HF-MAT-C-10-06','HF-MAT-C-10-07','HF-MAT-C-10-08','HF-MAT-C-10-09','HF-MAT-C-10-10'].includes(lessonId)) throw new Error('Ugyldig topunktslektion');
  const graphRead=lessonId.endsWith('05'),proof=lessonId.endsWith('07'),onePointFormula=lessonId.endsWith('10'),intercept=lessonId.endsWith('08')||onePointFormula,formula=lessonId.endsWith('09')||onePointFormula;
  if(graphRead) {
    if(![2,3,4].includes(v.run)||!integer(v.rise,-6,6)||!integer(v.b,-5,5)||v.x1!==0) throw new Error('Ugyldig aflæsningsgraf');
  } else if(!integer(v.run,1,3)||!integer(v.rise,-9,9)||!onePointFormula&&v.rise%v.run!==0||Math.abs(slope(v))>3||!integer(v.b,-5,5)||!integer(v.x1,-2,onePointFormula?2:1)||intercept&&v.x1===0) throw new Error('Ugyldige lineære punkter');
  if(!Number.isInteger(y1(v))||!Number.isInteger(y2(v))) throw new Error('Punkterne skal ligge på gitteret');
  const a=fraction(v.rise,v.run),p1=`(${shown(v.x1)}; ${shown(y1(v))})`,p2=`(${shown(v.x1+v.run)}; ${shown(y2(v))})`;
  const visual={kind:'lineTwoPoint',run:v.run,rise:v.rise,b:v.b,x1:v.x1,onePoint:intercept};
  const intro=graphRead?'Grafen viser en ret linje gennem punkterne P₁ og P₂.':intercept?`En ret linje har hældningen a = ${shown(a)} og går gennem punktet ${p1}.`:`En ret linje går gennem punkterne ${p1} og ${p2}.`;
  const solution=onePointFormula?`Indsæt ${p1} og a = ${shown(a)} i y = ax + b. Så er b = y₁ − ax₁ = ${shown(y1(v))} − (${shown(a)}) · (${shown(v.x1)}) = ${shown(v.b)}. Forskriften er f(x) = ${linearExpression.format(a,v.b)}.`:intercept?`Punktet opfylder y₁ = ax₁ + b. Derfor er b = y₁ − ax₁ = ${shown(y1(v))} − (${shown(a)}) · (${shown(v.x1)}) = ${shown(v.b)}.`:graphRead&&(v.mode==='b'||v.target==='intercept')?`Grafen skærer y-aksen, hvor x = 0. Her er y = ${shown(v.b)}, så b = f(0) = ${shown(v.b)}.`:proof?`Begge punkter opfylder y = ax + b. Træk ligningerne fra hinanden: y₂ − y₁ = (ax₂ + b) − (ax₁ + b) = a(x₂ − x₁). Da x₂ ≠ x₁, er a = (y₂ − y₁)/(x₂ − x₁) = ${shown(v.rise)}/${v.run} = ${shown(a)}.`:formula?`Først a = (y₂ − y₁)/(x₂ − x₁) = ${shown(v.rise)}/${v.run} = ${shown(a)}. Brug derefter ${p1}: b = y₁ − ax₁ = ${shown(y1(v))} − (${shown(a)}) · (${shown(v.x1)}) = ${shown(v.b)}. Derfor f(x) = ${polynomial.format([v.b,slope(v),0])}. Kontrol: f(${shown(v.x1+v.run)}) = ${shown(y2(v))}.`:`Δy = ${shown(y2(v))} − (${shown(y1(v))}) = ${shown(v.rise)}, og Δx = ${shown(v.x1+v.run)} − (${shown(v.x1)}) = ${v.run}. Derfor er a = Δy/Δx = ${shown(a)}. Linjens b er ${shown(v.b)}.`;
  const hint=intercept?'Indsæt punktets x og y i y = ax + b, og isolér b.':graphRead&&(v.mode==='b'||v.target==='intercept')?'Find punktet, hvor linjen skærer y-aksen. Her er x = 0.':formula?'Beregn først a = Δy/Δx. Brug derefter ét punkt til at finde b = y₁ − ax₁.':'Find først Δy og Δx i samme rækkefølge. Divider derefter Δy med Δx.';
  let prompt,answer,input='number',options,answerRule;
  if(type==='linearSolution') {
    if(graphRead&&!['a','b'].includes(v.mode)) throw new Error('Ugyldigt grafmål');
    answer=graphRead&&v.mode==='b'||intercept&&!formula?String(v.b):onePointFormula?linearExpression.format(a,v.b):formula?polynomial.format([v.b,slope(v),0]):a;
    if(formula) {input='expression';answerRule=onePointFormula?'linearFunction':'polynomial';}
    prompt=graphRead?`${intro} Aflæs ${v.mode==='a'?'hældningskoefficienten a':'begyndelsesværdien b'} på grafen. Skriv kun tallet eller en brøk.`:formula?`${intro} Bestem hele forskriften f(x) = ax + b. Skriv kun udtrykket efter lighedstegnet.`:intercept?`${intro} Beregn begyndelsesværdien b. Skriv kun tallet.`:proof?`${intro} Brug trinnet y₂ − y₁ = a(x₂ − x₁). Hvad er a? Skriv kun tallet eller en brøk.`:`${intro} Beregn hældningen med a = (y₂ − y₁)/(x₂ − x₁). Skriv kun tallet eller en brøk.`;
  } else if(type==='linearBalance') {
    input='choice';
    if(graphRead) {
      if(v.target==='intercept') {answer=`${shown(v.b)}`;options=[answer,shown(v.b+1),shown(v.b-1)];prompt=`${intro} Hvilken værdi har b ved grafens skæring med y-aksen?`;}
      else if(v.target==='slope') {answer=shown(a);options=[answer,shown(fraction(v.rise+v.run,v.run)),shown(fraction(v.rise-v.run,v.run))];prompt=`${intro} Hvilken værdi har a = Δy/Δx?`;}
      else if(v.target==='scale') {answer='Brug ændringen i aksernes talværdier, ikke kun antal tern';options=[answer,'Tæl kun ternene på y-aksen','Brug altid den lodrette ændring som a'];prompt=`${intro} Hvordan bruger du aksernes inddeling til at aflæse a?`;}
      else throw new Error('Ugyldigt aflæsningsmål');
    } else if(formula&&!onePointFormula) {
      if(v.target==='slope') {answer='Find først a = (y₂ − y₁)/(x₂ − x₁)';options=[answer,'Brug y₁ som b uden at se på x₁','Læg punkternes koordinater sammen'];prompt=`${intro} Hvilket trin kommer først?`;}
      else if(v.target==='intercept') {answer='Beregn b = y₁ − ax₁, når a er fundet';options=[answer,'Sæt altid b = y₁','Divider b med x₁'];prompt=`${intro} Hvordan finder du b efter hældningen?`;}
      else if(v.target==='check') {answer='Indsæt begge punkter i den fundne forskrift';options=[answer,'Kontrollér kun, at a er positiv','Brug et nyt punkt uden for grafen'];prompt=`${intro} Hvordan kontrollerer du forskriften?`;}
      else throw new Error('Ugyldigt forskriftsmål');
    } else if(proof) {
      if(v.target==='equations') {answer='Begge punkter opfylder den samme forskrift y = ax + b';options=[answer,'Punkterne kan have hver sin begyndelsesværdi b','Indekstallene 1 og 2 er potenser'];prompt=`${intro} Hvad er udgangspunktet for beviset?`;}
      else if(v.target==='cancel') {answer='De to b-led ophæver hinanden ved subtraktion';options=[answer,'De to a-led ophæver altid hinanden','Man må fjerne b uden at trække ligningerne fra'];prompt=`${intro} Hvorfor forsvinder b i differensen?`;}
      else if(v.target==='condition') {answer='x₂ − x₁ må ikke være nul';options=[answer,'y₂ − y₁ må ikke være nul','Begyndelsesværdien b må ikke være nul'];prompt=`${intro} Hvilken forudsætning gør divisionen lovlig?`;}
      else throw new Error('Ugyldigt bevismål');
    } else if(intercept) {
      if(v.target==='substitute') {answer='Sæt punktets x og y ind i y = ax + b';options=[answer,'Brug kun punktets x-værdi','Sæt altid x = 0, også når det kendte punkt har et andet x'];prompt=`${intro} Hvad er første trin for at finde b?`;}
      else if(v.target==='isolate') {answer='b = y₁ − ax₁';options=[answer,'b = y₁ + ax₁','b = ax₁ − y₁'];prompt=`${intro} Hvordan isoleres b?`;}
      else if(v.target==='check') {answer='Indsæt x₁ i den fundne forskrift, og kontrollér y₁';options=[answer,'Kontrollér kun om b har samme fortegn som a','Vælg et tilfældigt x og kræv samme y₁'];prompt=`${intro} Hvordan kontrollerer du resultatet?`;}
      else throw new Error('Ugyldigt begyndelsesværdimål');
    } else {
      if(v.target==='order') {answer='Træk punkterne fra i samme rækkefølge i tæller og nævner';options=[answer,'Byt kun rækkefølgen i tælleren','Læg de to y-værdier sammen'];prompt=`${intro} Hvad er vigtigt ved topunktsformlen?`;}
      else if(v.target==='denominator') {answer='x₂ − x₁';options=[answer,'y₂ − y₁','x₂ + x₁'];prompt=`${intro} Hvad står i nævneren i topunktsformlen?`;}
      else if(v.target==='vertical') {answer='To ens x-værdier giver division med nul';options=[answer,'To ens y-værdier giver altid division med nul','En negativ hældning gør division umulig'];prompt=`${intro} Hvorfor må de to x-koordinater være forskellige?`;}
      else throw new Error('Ugyldigt topunktsmål');
    }
  } else if(type==='linearClaim') {
    input='choice';options=['Ja','Nej'];
    if(graphRead&&!['a','b'].includes(v.mode)) throw new Error('Ugyldigt grafmål');
    if(graphRead&&v.mode==='b'||intercept||formula) {if(!integer(v.claimB,-15,15)) throw new Error('Ugyldig begyndelsesværdi');answer=v.claimB===v.b?'Ja':'Nej';prompt=`${intro} En elev har beregnet a = ${shown(a)} og siger, at b = ${shown(v.claimB)}. Passer begyndelsesværdien?`;}
    else {if(!integer(v.claimRise,-15,15)) throw new Error('Ugyldig hældning');answer=v.claimRise===v.rise?'Ja':'Nej';prompt=`${intro} En elev siger, at a = ${shown(fraction(v.claimRise,v.run))}. Passer det?`;}
  } else throw new Error('Ugyldig topunktsopgave');
  if(options&&new Set(options).size!==options.length) throw new Error('Gentagne svarmuligheder');
  return {prompt,answer,input,answerRule,options,visual,hint,solution};
}
module.exports={compose,slope,fraction,y1,y2};
