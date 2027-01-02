const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const value=(v,x)=>v.form==='square'?x*x+v.b:v.a*x+v.b;

function compose(type,v) {
  if(!['linear','square'].includes(v.form)||!integer(v.a,v.form==='square'?1:1,v.form==='square'?1:4)||!integer(v.b,-4,4)||!integer(v.start,-3,1)||!integer(v.missing,0,4)) throw new Error('Ugyldig værditabel');
  const x=v.start+v.missing,y=value(v,x),name=v.form==='square'?'g':'f';
  const rule=v.form==='square'?`x² ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`:`${v.a}x ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`;
  const visual={kind:'functionTable',form:v.form,a:v.a,b:v.b,start:v.start,missing:v.missing};
  const calculation=v.form==='square'?`(${x})² ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`:`${v.a} · (${x}) ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`;
  const solution=`${name}(${x}) = ${calculation} = ${y}. Kolonnen svarer til punktet (${x}; ${y}) på grafen.`;
  const hint='Indsæt x-værdien øverst i kolonnen i forskriften. Hver kolonne giver ét punkt (x; y).';
  let prompt,answer,input='number',options;
  if(type==='linearSolution') {
    answer=String(y);prompt=`${name}(x) = ${rule}. Hvilket tal mangler i værditabellen under x = ${x}? Skriv kun tallet.`;
  } else if(type==='linearBalance') {
    input='choice';
    if(v.target==='pair') {answer=`(${x}; ${y})`;options=[answer,`(${y===x?y+1:y}; ${x})`,`(${x}; ${y+1})`];prompt=`${name}(x) = ${rule}. Hvilket punkt svarer til den tomme kolonne i værditabellen?`;}
    else if(v.target==='rows') {answer='Øverst står x-værdierne; nederst står funktionsværdierne';options=[answer,'Øverst står funktionsværdierne; nederst står x-værdierne','Begge rækker viser kun x-værdier'];prompt='Hvad viser de to rækker i værditabellen?';}
    else if(v.target==='pattern') {answer=v.form==='linear'?'Forskellen mellem naboværdierne er konstant':'Forskellen mellem naboværdierne behøver ikke være konstant';options=[answer,v.form==='linear'?'Forskellen mellem naboværdierne vokser altid':'Forskellen mellem naboværdierne er altid konstant','Funktionsværdien er altid lig x-værdien'];prompt=`${name}(x) = ${rule}. Hvad kan du sige om funktionsværdiernes ændring, når x stiger med 1?`;}
    else throw new Error('Ugyldigt tabelmål');
  } else if(type==='linearClaim') {
    if(!integer(v.claim,-30,40)) throw new Error('Ugyldigt tabelforslag');
    input='choice';answer=v.claim===y?'Ja':'Nej';options=['Ja','Nej'];prompt=`${name}(x) = ${rule}. En elev vil skrive ${v.claim} i den tomme kolonne under x = ${x}. Passer det?`;
  } else throw new Error('Ugyldig tabelopgave');
  if(options&&new Set(options).size!==options.length) throw new Error('Gentagne svarmuligheder');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,value};
