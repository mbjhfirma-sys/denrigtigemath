const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−');
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const slope=v=>v.rise/v.run;
const slopeText=v=>{const d=gcd(v.rise,v.run);return v.run===d?String(v.rise/d):`${v.rise/d}/${v.run/d}`;};
const y1=v=>slope(v)*v.x1+v.b;
const y2=v=>y1(v)+v.rise;

function compose(type,v) {
  if(![1,2,3].includes(v.run)||!integer(v.rise,-9,9)||Math.abs(slope(v))>4||!integer(v.b,-5,5)||!integer(v.x1,-2,2)||v.x1+v.run>5||!Number.isInteger(y1(v))||!Number.isInteger(y2(v))||Math.abs(y1(v))>20||Math.abs(y2(v))>20) throw new Error('Ugyldig tilvækstmodel');
  const a=slopeText(v),visual={kind:'lineTwoPoint',run:v.run,rise:v.rise,b:v.b,x1:v.x1,onePoint:false};
  const ax=a==='1'?'x':a==='-1'?'−x':a==='0'?'0':a.includes('/')?`(${shown(a)})x`:`${shown(a)}x`;
  const context=`For den lineære funktion f(x) = ${ax} ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b} går x fra ${shown(v.x1)} til ${shown(v.x1+v.run)}.`;
  const solution=`Δx = ${shown(v.x1+v.run)} − (${shown(v.x1)}) = ${v.run}. Δy = f(${shown(v.x1+v.run)}) − f(${shown(v.x1)}) = ${shown(y2(v))} − (${shown(y1(v))}) = ${shown(v.rise)}. Også a · Δx = (${shown(a)}) · ${v.run} = ${shown(v.rise)}. Begyndelsesværdien b forsvinder i differensen.`;
  const hint='Find Δx først. Gang derefter hældningen a med Δx for at få Δy. Brug fortegnet til at se, om y stiger eller falder.';
  let prompt,answer,input='number',options;
  if(type==='linearSolution') {
    if(v.mode==='delta') {answer=String(v.rise);prompt=`${context} Hvad er tilvæksten Δy? Skriv tallet med fortegn.`;}
    else if(v.mode==='slope') {answer=a;prompt=`${context} Δy er ${shown(v.rise)}. Hvad er a = Δy/Δx? Skriv tallet eller en brøk.`;}
    else if(v.mode==='final') {answer=String(y2(v));prompt=`${context} Hvad er f(${shown(v.x1+v.run)})? Skriv kun tallet.`;}
    else throw new Error('Ugyldigt tilvækstmål');
  } else if(type==='linearBalance') {
    input='choice';
    if(v.target==='meaning') {answer='Sidste y-værdi minus første';options=[answer,'Værdien ved x = 0','Grafens største y-værdi'];prompt=`${context} Hvad betyder Δy?`;}
    else if(v.target==='cancel') {answer='b indgår i begge funktionsværdier og går ud ved subtraktion';options=[answer,'b er altid nul i en lineær funktion','a og b bliver begge nul, når x ændres'];prompt=`${context} Hvorfor afhænger Δy ikke af b?`;}
    else if(v.target==='rule') {answer='Δy = a · Δx';options=[answer,'Δy = b · Δx','Δy = a + Δx'];prompt=`${context} Hvilken sammenhæng gælder for en lineær funktion?`;}
    else throw new Error('Ugyldigt begrebsmål');
  } else if(type==='linearClaim') {
    if(!integer(v.claimDelta,-15,15)) throw new Error('Ugyldigt tilvækstforslag');
    input='choice';answer=v.claimDelta===v.rise?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${context} En elev siger, at Δy = ${shown(v.claimDelta)}. Passer det?`;
  } else throw new Error('Ugyldig tilvækstopgave');
  if(options&&new Set(options).size!==options.length) throw new Error('Gentagne svarmuligheder');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,slope,y1,y2};
