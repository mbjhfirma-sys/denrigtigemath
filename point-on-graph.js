const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−');
const rule=(a,b)=>`${a===1?'x':a===-1?'−x':a===0?'0':`${shown(a)}x`}${b===0?'':b<0?' − '+Math.abs(b):' + '+b}`;

function compose(type,v) {
  if(!integer(v.a,-3,3)||!integer(v.b,-5,5)||!integer(v.x,-4,4)||!integer(v.offset,-2,2)) throw new Error('Ugyldige værdier for punkt og graf');
  const actual=v.a*v.x+v.b,y=actual+v.offset;
  if(!integer(y,-10,10)) throw new Error('Punktet ligger uden for grafen');
  const intro=`f(x) = ${rule(v.a,v.b)} og P = (${shown(v.x)}; ${shown(y)}).`;
  const visual={kind:'pointLine',a:v.a,b:v.b,x:v.x,y,showPoint:v.mode!=='correctY'};
  const solution=`Indsæt x = ${shown(v.x)}: f(${shown(v.x)}) = (${shown(v.a)}) · (${shown(v.x)}) + (${shown(v.b)}) = ${shown(actual)}. Punktets y-koordinat er ${shown(y)}. ${actual===y?'De to tal er ens, så P ligger på grafen.':'Tallene er forskellige, så P ligger ikke på grafen.'}`;
  const hint='Indsæt punktets første koordinat som x. Sammenlign funktionsværdien med den anden koordinat.';
  let prompt,answer,input='number',options;
  if(type==='linearBalance') {
    input='choice';
    if(v.target==='coordinate') {answer='Punktets x-koordinat';options=[answer,'Punktets y-koordinat','Begyndelsesværdien b'];prompt=`${intro} Hvilket tal indsætter du i forskriften for at teste P?`;}
    else if(v.target==='criterion') {answer='f(x) skal være lig punktets y-koordinat';options=[answer,'f(x) skal være lig punktets x-koordinat','x og y skal være ens'];prompt=`${intro} Hvad skal være opfyldt, for at P ligger på grafen?`;}
    else if(v.target==='compare') {answer=actual===y?'De er ens':'De er forskellige';options=['De er ens','De er forskellige'];prompt=`${intro} Beregn f(${shown(v.x)}) og sammenlign med P's y-koordinat. Hvad finder du?`;}
    else throw new Error('Ugyldigt punktbegreb');
  } else if(type==='linearSolution') {
    if(v.mode==='value') {answer=String(actual);prompt=`${intro} Beregn f(${shown(v.x)}). Skriv kun tallet.`;}
    else if(v.mode==='gap') {answer=String(y-actual);prompt=`${intro} Beregn P's lodrette forskel fra grafen: y − f(x). Skriv et tal med fortegn.`;}
    else if(v.mode==='correctY') {answer=String(actual);prompt=`f(x) = ${rule(v.a,v.b)}. Hvilken y-koordinat skal punktet (${shown(v.x)}; y) have for at ligge på grafen?`;}
    else throw new Error('Ugyldigt punktmål');
  } else if(type==='linearClaim') {
    input='choice';answer=v.offset===0?'Ja':'Nej';options=['Ja','Nej'];prompt=`${intro} Ligger P på grafen? Kontrollér ved indsættelse.`;
  } else throw new Error('Ugyldig punktopgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose};
