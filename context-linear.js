const linearExpression=require('./linear-expression');
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−');
const contexts={
  taxi:{noun:'en taxatur',unit:'kilometer',short:'km',start:'startpris',rate:'pris pr. kilometer',variable:'kørte kilometer'},
  rental:{noun:'leje af en cykel',unit:'dag',short:'dage',start:'oprettelsespris',rate:'pris pr. dag',variable:'lejedage'},
  subscription:{noun:'et mobilabonnement',unit:'ekstra dataenhed',short:'enheder',start:'månedspris',rate:'pris pr. ekstra dataenhed',variable:'ekstra dataenheder'}
};

function compose(type,v) {
  if(!contexts[v.context]||!integer(v.a,5,40)||v.a%5||!integer(v.b,10,100)||v.b%5||v.a===v.b||!integer(v.x,1,8)) throw new Error('Ugyldige modelværdier');
  const c=contexts[v.context],total=v.a*v.x+v.b,expression=linearExpression.format(String(v.a),v.b);
  const scenario=`Ved ${c.noun} betaler du ${v.b} kr. i ${c.start} og ${v.a} kr. pr. ${c.unit}. Lad x være antal ${c.variable}, og lad f(x) være den samlede pris i kroner.`;
  const visual={kind:'linearContext',context:v.context,a:v.a,b:v.b,x:v.x};
  const solution=`${c.start[0].toUpperCase()+c.start.slice(1)} er b = ${v.b}. Prisen pr. ${c.unit} er a = ${v.a}. Derfor er modellen f(x) = ${expression}. Ved x = ${v.x} fås f(${v.x}) = ${v.a} · ${v.x} + ${v.b} = ${total} kr.`;
  const hint='Find først den faste pris b. Find derefter ændringen a for hver ekstra enhed. Skriv f(x) = ax + b.';
  let prompt,answer,input='number',options,answerRule;
  if(type==='linearBalance') {
    input='choice';
    if(v.target==='rate') {answer=`${v.a} kr. pr. ${c.unit}`;options=[answer,`${v.b} kr. pr. ${c.unit}`,`${v.a+v.b} kr. pr. ${c.unit}`];prompt=`${scenario} Hvad er hældningen a i modellen?`;}
    else if(v.target==='start') {answer=`${v.b} kr.`;options=[answer,`${v.a} kr.`,`${v.a+v.b} kr.`];prompt=`${scenario} Hvad er begyndelsesværdien b?`;}
    else if(v.target==='assumption') {answer='Den ekstra pris er den samme pr. enhed';options=[answer,'Den ekstra pris vokser for hver enhed','Startprisen betales for hver enhed'];prompt=`${scenario} Hvilken antagelse gør modellen lineær?`;}
    else throw new Error('Ugyldigt modelbegreb');
  } else if(type==='linearSolution') {
    if(v.mode==='expression') {input='expression';answerRule='linearFunction';answer=expression;prompt=`${scenario} Skriv modellen f(x) som et udtryk i x.`;}
    else if(v.mode==='value') {answer=String(total);prompt=`${scenario} Hvad koster ${v.x} ${c.short}? Skriv tallet i kroner.`;}
    else if(v.mode==='reverse') {answer=String(v.x);prompt=`${scenario} En samlet pris er ${total} kr. Hvor mange ${c.short} svarer det til? Skriv tallet.`;}
    else throw new Error('Ugyldigt modelmål');
  } else if(type==='linearClaim') {
    if(!integer(v.claim,0,500)) throw new Error('Ugyldig påstået pris');
    input='choice';answer=v.claim===total?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${scenario} En elev siger, at ${v.x} ${c.short} koster ${v.claim} kr. Har eleven ret?`;
  } else throw new Error('Ugyldig modelopgave');
  return {prompt,answer,input,answerRule,options,visual,hint,solution};
}
module.exports={compose,contexts};
