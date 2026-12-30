const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const contexts={sandwich:{noun:'sandwiches',input:'Antal sandwiches',output:'Samlet pris i kr',unit:'kr',rates:[25,30,35,40]},water:{noun:'minutter',input:'Tid i minutter',output:'Vandmængde i liter',unit:'liter',rates:[5,10,15]}};

function composeVariables(type,v) {
  const c=contexts[v.context];
  if(!c||!c.rates.includes(v.rate)||!integer(v.x,1,8)) throw new Error('Ugyldig variabelsituation');
  const y=v.rate*v.x,statement=v.context==='sandwich'?`En sandwich koster ${v.rate} kr. Du vælger at købe ${v.x} sandwiches.`:`En tom beholder fyldes med ${v.rate} liter vand pr. minut. Du vælger at vente ${v.x} minutter.`;
  const visual={kind:'functionContext',context:v.context,rate:v.rate,x:v.x};
  const solution=`${c.input} er den uafhængige variabel x, fordi du vælger input. ${c.output} er den afhængige variabel y = f(x) = ${v.rate}x. Ved x = ${v.x} bliver y = ${v.rate} × ${v.x} = ${y} ${c.unit}.`;
  const hint='Vælg først input. Den afhængige størrelse beregnes derefter med reglen y = pris eller mængde pr. enhed gange x.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const cases={
      independent:[`${statement} Hvad er den uafhængige variabel?`,c.input,c.output,'Prisen eller hastigheden pr. enhed'],
      dependent:[`${statement} Hvad er den afhængige variabel?`,c.output,c.input,'Antal opgaver i lektionen'],
      point:[`${statement} Hvilket punkt (x; y) passer til situationen?`,`(${v.x}; ${y})`,`(${y}; ${v.x})`,`(${v.x}; ${y+v.rate})`]
    };
    if(!cases[v.target]) throw new Error('Ugyldigt variabelmål');
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    input='number';answer=String(y);prompt=`${statement} Hvad er ${v.context==='sandwich'?'den samlede pris i kroner':'vandmængden i liter'}? Skriv kun tallet.`;
  } else if(type==='linearClaim') {
    if(!integer(v.claim,0,500)) throw new Error('Ugyldigt variabelforslag');
    answer=v.claim===y?'Ja':'Nej';options=['Ja','Nej'];prompt=`${statement} En elev siger, at output y er ${v.claim} ${c.unit}. Passer det?`;
  } else throw new Error('Ugyldig variabelopgave');
  if(type==='linearBalance'&&new Set(options).size!==3) throw new Error('Svarmulighederne gentages');
  return {prompt,answer,input,options,visual,hint,solution};
}

const functionValue=v=>v.kind==='square'?v.x*v.x+v.b:v.a*v.x+v.b;
function composeNotation(type,v) {
  if(!['f','g'].includes(v.name)||!['linear','square'].includes(v.kind)||!integer(v.a,1,4)||v.kind==='square'&&v.a!==1||!integer(v.b,-5,5)||!integer(v.x,-3,5)) throw new Error('Ugyldig funktionsnotation');
  const y=functionValue(v),rule=v.kind==='square'?`x² ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`:`${v.a}x ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`;
  const statement=`Funktionen hedder ${v.name} og har forskriften ${v.name}(x) = ${rule}. Vi bruger input ${v.x}.`;
  const visual={kind:'functionMachine',form:v.kind,name:v.name,a:v.a,b:v.b,x:v.x,conflict:false};
  const solution=`${v.name}(x) er forskriften, mens ${v.name}(${v.x}) er en bestemt funktionsværdi. Sæt ${v.x} ind: ${v.name}(${v.x}) = ${v.kind==='square'?`(${v.x})²`:`${v.a} × (${v.x})`} ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b} = ${y}. Parentesen efter funktionsnavnet angiver input; den betyder ikke multiplikation.`;
  const hint=`Udskift x i forskriften med ${v.x}. Navnet ${v.name} fortæller hvilken regel du bruger.`;
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const cases={
      name:[`${statement} Hvad angiver bogstavet ${v.name}?`,'Funktionens navn','Inputtallet','Et gangetegn'],
      argument:[`${statement} Hvad angiver tallet i ${v.name}(${v.x})?`,'Inputværdien','Funktionens navn','Resultatet af udregningen'],
      meaning:[`${statement} Hvad betyder ${v.name}(${v.x})?`,'Funktionens værdi ved det valgte input',`${v.name} ganget med ${v.x}`,'At forskriften kun virker for ét input']
    };
    if(!cases[v.target]) throw new Error('Ugyldigt notationsmål');
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    input='number';answer=String(y);prompt=`${statement} Beregn ${v.name}(${v.x}). Skriv kun tallet.`;
  } else if(type==='linearClaim') {
    if(!integer(v.claim,-100,100)) throw new Error('Ugyldigt funktionsforslag');
    answer=v.claim===y?'Ja':'Nej';options=['Ja','Nej'];prompt=`${statement} En elev siger, at ${v.name}(${v.x}) = ${v.claim}. Passer det?`;
  } else throw new Error('Ugyldig notationsopgave');
  if(type==='linearBalance'&&new Set(options).size!==3) throw new Error('Svarmulighederne gentages');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={composeVariables,composeNotation,functionValue};
