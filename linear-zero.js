const math=require('./math-expression');
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−');
const root=v=>v.a===0?null:math.evaluate(`${-v.b}/${v.a}`).fraction;

function compose(type,v) {
  if(!integer(v.a,-3,3)||!integer(v.b,-8,8)||v.term!==undefined&&(!integer(v.term,0,5)||v.term!==0&&(v.a!==0||v.b!==0||v.term<2))||v.a!==0&&Math.abs(Number(math.evaluate(`${-v.b}/${v.a}`).numerator)/Number(math.evaluate(`${-v.b}/${v.a}`).denominator))>4) throw new Error('Ugyldig nulpunktmodel');
  const ax=v.a===1?'x':v.a===-1?'−x':v.a===0?'0':`${shown(v.a)}x`;
  const rule=v.a===0&&v.b===0&&v.term?`f(x) = ${v.term}x − ${v.term}x`:v.a===0?`f(x) = ${shown(v.b)}`:`f(x) = ${ax}${v.b===0?'':v.b<0?' − '+Math.abs(v.b):' + '+v.b}`;
  const visual={kind:'zeroLine',a:v.a,b:v.b};
  const constant=v.a===0;
  const solution=constant?v.b===0?`${v.term?`${v.term}x − ${v.term}x = 0 for enhver x. `:''}Grafen ligger på hele x-aksen: f(x) = 0 for enhver x-værdi. Derfor er alle x-værdier nulpunkter.`:'Grafen er vandret med f(x) forskellig fra 0. Den rammer aldrig x-aksen, så der er ingen nulpunkter.':`Sæt f(x) = 0: ${shown(v.a)}x ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b} = 0. Træk b fra, og divider med a = ${shown(v.a)}: x = −b/a = ${shown(root(v))}. Kontrol: f(${shown(root(v))}) = 0.`;
  const hint=constant?'Når a = 0, er grafen vandret. Se om b er nul eller forskellig fra nul.':'Sæt f(x) = 0. Flyt b over på den anden side, og divider derefter med a.';
  let prompt,answer,input='number',options;
  if(type==='linearSolution') {
    if(constant) throw new Error('Konstante funktioner bruger begrebsopgaver');
    answer=root(v);prompt=`${rule}. Bestem nulpunktets x-værdi ved at løse f(x) = 0. Skriv kun tallet eller en brøk.`;
  } else if(type==='linearBalance') {
    input='choice';
    if(v.target==='axis') {answer='x-aksen, hvor y = 0';options=[answer,'y-aksen, hvor x = 0','Grafens højeste punkt'];prompt=`${rule}. Hvor ligger et nulpunkt på grafen?`;}
    else if(v.target==='equation') {answer='Sæt f(x) = 0, og løs for x';options=[answer,'Sæt x = 0, og aflæs b','Sæt a = 0 i alle tilfælde'];prompt=`${rule}. Hvordan finder du et nulpunkt algebraisk?`;}
    else if(v.target==='constant') {if(!constant) throw new Error('Konstant eksempel kræves');answer=v.b===0?'Alle x-værdier':'Ingen nulpunkter';options=['Alle x-værdier','Ingen nulpunkter','Præcis ét nulpunkt'];prompt=`${rule}. Hvor mange nulpunkter har den konstante funktion?`;}
    else throw new Error('Ugyldigt nulpunktmål');
  } else if(type==='linearClaim') {
    if(constant||!integer(v.claimRoot,-8,8)) throw new Error('Ugyldigt nulpunktforslag');
    input='choice';answer=math.equivalent(v.claimRoot,root(v))?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${rule}. En elev siger, at x = ${shown(v.claimRoot)} er et nulpunkt. Passer det?`;
  } else throw new Error('Ugyldig nulpunktaktivitet');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,root};
