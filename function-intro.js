const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const value=v=>v.kind==='square'?v.x*v.x+v.b:v.a*v.x+v.b;
function compose(type,v) {
  if(!['linear','square'].includes(v.kind)||!integer(v.a,1,4)||v.kind==='square'&&v.a!==1||!integer(v.b,-5,5)||!integer(v.x,-3,5)) throw new Error('Ugyldig funktionsregel');
  const y=value(v),rule=v.kind==='square'?`x² ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`:`${v.a}x ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`;
  const visual={kind:'functionMachine',form:v.kind,a:v.a,b:v.b,x:v.x,conflict:type==='linearBalance'&&v.target==='unique'?Boolean(v.conflict):false};
  const statement=`En maskine bruger reglen f(x) = ${rule}. Vi sender ${v.x} ind.`;
  const solution=type==='linearBalance'&&v.target==='unique'?(v.conflict?`Input ${v.x} har to forskellige output: ${y} og ${y+1}. Det er derfor ikke en funktion.`:`Hvert input har præcis ét output. To forskellige input må gerne have samme output, så sammenhængen er en funktion.`):`${statement} f(${v.x}) = ${v.kind==='square'?`${v.x}²`:`${v.a} × (${v.x})`} ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b} = ${y}. Hvert tilladt input har præcis ét output.`;
  const hint='Erstat x med inputtallet. Hvert bestemt input skal have præcis ét output.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    if(!['input','output','unique'].includes(v.target)) throw new Error('Ugyldigt funktionsmål');
    if(v.target==='input') {prompt=`${statement} Hvad er input i dette eksempel?`;answer=String(v.x);options=[answer,String(y===v.x?v.x+1:y),'Funktionsnavnet f'];}
    if(v.target==='output') {prompt=`${statement} Hvad er f(${v.x})?`;answer=String(y);options=[answer,String(v.x===y?y+1:v.x),String(y+v.a===v.x||y+v.a===y+1?y-1:y+v.a)];}
    if(v.target==='unique') {
      const other=v.conflict?`Samme input ${v.x} peger både på ${y} og ${y+1}.`:`Input ${v.x} giver ${y}, og input ${-v.x} giver ${v.kind==='square'?v.x*v.x+v.b:v.a*(-v.x)+v.b}.`;
      prompt=`${other} Er denne sammenhæng en funktion?`;
      answer=v.conflict?'Nej':'Ja';options=['Ja','Nej','Kun hvis alle output er forskellige'];
    }
  } else if(type==='linearSolution') {
    input='number';answer=String(y);prompt=`${statement} Beregn f(${v.x}). Skriv kun tallet.`;
  } else if(type==='linearClaim') {
    if(!integer(v.claim,-100,100)) throw new Error('Ugyldigt funktionsforslag');
    answer=v.claim===y?'Ja':'Nej';options=['Ja','Nej'];prompt=`${statement} En elev siger, at f(${v.x}) = ${v.claim}. Passer det?`;
  } else throw new Error('Ugyldig funktionsopgave');
  if(new Set(options||[]).size!==(type==='linearBalance'?3:type==='linearClaim'?2:0)) throw new Error('Svarmulighederne gentages');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,value};
