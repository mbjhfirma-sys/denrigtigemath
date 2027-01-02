const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−');
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const slope=v=>v.rise/v.run;
const value=v=>slope(v)*v.x+v.b;
const coefficient=v=>{const d=gcd(v.rise,v.run),n=v.rise/d,r=v.run/d;return r===1?String(n):`${n}/${r}`;};

function compose(type,v) {
  if(![1,2].includes(v.run)||!integer(v.rise,-4,4)||Math.abs(slope(v))>3||!integer(v.b,-3,3)||![-2,-1,0,1,2].includes(v.x)||v.rise%v.run!==0&&v.x%v.run!==0||!integer(value(v),-6,6)) throw new Error('Ugyldig tegnegraf');
  const a=coefficient(v),ax=a==='1'?'x':a==='-1'?'−x':a.includes('/')?`${v.rise<0?'−':''}${Math.abs(v.rise)===1?'':Math.abs(v.rise)}x/${v.run}`:`${shown(a)}x`;
  const rule=`${ax} ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`;
  const visual={kind:'linePointInput',run:v.run,rise:v.rise,b:v.b,x:v.x};
  const context=`Du skal tegne grafen for f(x) = ${rule}.`;
  const solution=`Ved x = ${shown(v.x)} er f(${shown(v.x)}) = (${shown(a)}) · (${shown(v.x)}) ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b} = ${shown(value(v))}. Punktet er (${shown(v.x)}; ${shown(value(v))}). Markér mindst to forskellige x-værdier, og tegn en ret linje gennem punkterne.`;
  const hint='Start ved x = 0, hvor y = b. Beregn derefter y ved det angivne x, og placér punktet ud for aksernes tal.';
  let prompt,answer,input='choice',answerRule,options;
  if(type==='linearSolution') {
    input='graphPoint';answerRule='graphPoint';answer=`${v.x};${value(v)}`;
    prompt=`${context} Tryk i koordinatsystemet, hvor punktet med x = ${shown(v.x)} skal placeres.`;
  } else if(type==='linearBalance') {
    if(v.target==='start') {answer=`(0; ${shown(v.b)})`;options=[answer,`(0; ${shown(v.b+1)})`,`(1; ${shown(v.b)})`];prompt=`${context} Hvilket punkt på y-aksen tegner du først?`;}
    else if(v.target==='step') {answer=`Gå ${v.run} til højre og ${Math.abs(v.rise)} ${v.rise<0?'ned':'op'}`;options=[answer,'Brug b som lodret ændring for hvert skridt','Byt x- og y-aksens retning om'];prompt=`${context} Hvordan kan du bruge hældningen fra et kendt punkt?`;}
    else if(v.target==='method') {answer='Find to punkter med forskellige x-værdier, og tegn en ret linje';options=[answer,'Ét vilkårligt punkt bestemmer hele linjen','Forbind kun punkter med en buet kurve'];prompt=`${context} Hvad er nok til at tegne hele grafen?`;}
    else throw new Error('Ugyldigt tegnemål');
  } else if(type==='linearClaim') {
    if(!integer(v.claim,-8,8)) throw new Error('Ugyldigt punktforslag');
    answer=v.claim===value(v)?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${context} En elev vil sætte punktet (${shown(v.x)}; ${shown(v.claim)}) på linjen. Passer det?`;
  } else throw new Error('Ugyldig tegneopgave');
  if(options&&new Set(options).size!==options.length) throw new Error('Gentagne svarmuligheder');
  return {prompt,answer,input,answerRule,options,visual,hint,solution};
}
module.exports={compose,slope,value};
