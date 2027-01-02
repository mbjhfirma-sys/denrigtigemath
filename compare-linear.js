const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const contexts={
  mobile:{label:'To mobilabonnementer',unit:'ekstra dataenheder',one:'ekstra dataenhed'},
  gym:{label:'To træningsaftaler',unit:'holdtimer',one:'holdtime'},
  transport:{label:'To delebilsordninger',unit:'kørte timer',one:'kørt time'}
};
function prices(v) {const bB=v.bA+(v.aA-v.aB)*v.cross;return {bB,A:v.aA*v.probe+v.bA,B:v.aB*v.probe+bB};}
function cheaper(v) {const {A,B}=prices(v);return A<B?'A':A>B?'B':'Lige dyre';}
function compose(type,v) {
  if(!contexts[v.context]||!integer(v.aA,5,40)||v.aA%5||!integer(v.aB,0,35)||v.aB%5||v.aA<=v.aB||!integer(v.bA,20,80)||v.bA%5||!integer(v.cross,2,8)||!integer(v.probe,0,12)) throw new Error('Ugyldige sammenligningsværdier');
  const {bB,A,B}=prices(v);
  if(bB>180) throw new Error('Anden startpris er for høj');
  const c=contexts[v.context],intro=`${c.label}: A koster ${v.bA} kr. i startpris og ${v.aA} kr. pr. ${c.one}. B koster ${bB} kr. i startpris og ${v.aB} kr. pr. ${c.one}. Lad x være antal ${c.unit}.`;
  const visual={kind:'twoPlans',context:v.context,aA:v.aA,bA:v.bA,aB:v.aB,bB};
  const solution=`A: f(x) = ${v.aA}x + ${v.bA}. B: g(x) = ${v.aB}x + ${bB}. Ved samme pris er ${v.aA}x + ${v.bA} = ${v.aB}x + ${bB}, altså ${v.aA-v.aB}x = ${bB-v.bA}, så x = ${v.cross}. Ved x = ${v.probe} er priserne A = ${A} kr. og B = ${B} kr. ${cheaper(v)==='Lige dyre'?'De er lige dyre.':`${cheaper(v)} er billigst.`}`;
  const hint='Skriv en prisfunktion for hver aftale. Sammenlign priserne ved samme x; sæt dem lig for at finde skæringen.';
  let prompt,answer,input='number',options;
  if(type==='linearBalance') {
    input='choice';
    if(v.target==='start') {answer='A starter billigere';options=[answer,'B starter billigere','De har samme startpris'];prompt=`${intro} Hvilken aftale er billigst ved x = 0?`;}
    else if(v.target==='rate') {answer='B stiger langsommere pr. enhed';options=[answer,'A stiger langsommere pr. enhed','Begge stiger lige hurtigt'];prompt=`${intro} Hvilken aftale har den laveste prisstigning pr. enhed?`;}
    else if(v.target==='rule') {answer='Sæt f(x) = g(x) og løs for x';options=[answer,'Sammenlign kun startpriserne','Gang de to priser sammen'];prompt=`${intro} Hvordan finder du forbruget, hvor priserne er ens?`;}
    else throw new Error('Ugyldigt sammenligningsbegreb');
  } else if(type==='linearSolution') {
    if(v.mode==='breakEven') {answer=String(v.cross);prompt=`${intro} Ved hvor mange ${c.unit} koster aftalerne det samme? Skriv tallet.`;}
    else if(v.mode==='priceA') {answer=String(A);prompt=`${intro} Hvad koster A ved x = ${v.probe}? Skriv tallet i kroner.`;}
    else if(v.mode==='priceB') {answer=String(B);prompt=`${intro} Hvad koster B ved x = ${v.probe}? Skriv tallet i kroner.`;}
    else if(v.mode==='difference') {answer=String(A-B);prompt=`${intro} Ved x = ${v.probe}, hvor meget koster A minus B? Skriv et tal med fortegn.`;}
    else throw new Error('Ugyldigt sammenligningsmål');
  } else if(type==='linearClaim') {
    if(!['A','B','Lige dyre'].includes(v.claimCheaper)) throw new Error('Ugyldig påstand om billigste aftale');
    input='choice';answer=v.claimCheaper===cheaper(v)?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${intro} Ved x = ${v.probe} siger en elev, at ${v.claimCheaper==='Lige dyre'?'aftalerne er lige dyre':`${v.claimCheaper} er billigst`}. Passer det?`;
  } else throw new Error('Ugyldig sammenligningsopgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,prices,cheaper,contexts};
