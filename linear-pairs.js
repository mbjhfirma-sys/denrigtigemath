const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−');
const rule=(a,b)=>`${a===1?'x':a===-1?'−x':a===0?'0':`${shown(a)}x`}${b===0?'':b<0?' − '+Math.abs(b):' + '+b}`;
const relation=v=>v.a===v.c?(v.b===v.d?'sammenfaldende':'parallelle'):'skærende';

function compose(lessonId,type,v) {
  if(lessonId!=='HF-MAT-C-10-14'||![v.a,v.b,v.c,v.d].every(Number.isInteger)||!integer(v.a,-3,3)||!integer(v.c,-3,3)||!integer(v.b,-6,6)||!integer(v.d,-6,6)) throw new Error('Ugyldige lineære grafer');
  if(v.mode==='through'&&(!integer(v.x,-2,2)||!integer(v.y,-10,10)||v.c!==v.a||v.d!==v.y-v.a*v.x||v.d===v.b)) throw new Error('Punkt og parallel forskrift er uenige');
  const visual={kind:'twoLines',a:v.a,b:v.b,c:v.c,d:v.d,...(v.mode==='through'?{form:'through',x:v.x,y:v.y}:{})};
  const intro=`Linjerne er f(x) = ${rule(v.a,v.b)} og g(x) = ${rule(v.c,v.d)}.`;
  const solution=v.mode==='through'?`En parallel linje har hældningen a = ${shown(v.a)}. Punktet (${shown(v.x)}; ${shown(v.y)}) opfylder y = ax + d, så d = y − ax = ${shown(v.y)} − (${shown(v.a)}) · (${shown(v.x)}) = ${shown(v.d)}.`:`f har hældning ${shown(v.a)} og begyndelsesværdi ${shown(v.b)}. g har hældning ${shown(v.c)} og begyndelsesværdi ${shown(v.d)}. ${v.a===v.c?v.b===v.d?'Begge parametre er ens, så graferne falder sammen.':`Hældningerne er ens, men begyndelsesværdierne er forskellige. Graferne er parallelle, og forskellen g(x) − f(x) er altid ${shown(v.d-v.b)}.`:'Hældningerne er forskellige, så de to rette linjer skærer hinanden i ét punkt.'}`;
  const hint='Sammenlign først tallene foran x. Se derefter, om begyndelsesværdierne også er ens.';
  let prompt,answer,input='choice',options;
  if(type==='linearSolution') {
    input='number';
    if(v.mode==='difference') {if(v.a!==v.c) throw new Error('Konstant forskel kræver samme hældning');answer=String(v.d-v.b);prompt=`${intro} Hvor stor er den konstante forskel g(x) − f(x)? Skriv tallet med fortegn.`;}
    else if(v.mode==='through') {if(!integer(v.x,-2,2)||!integer(v.y,-10,10)||v.y-v.a*v.x===v.b) throw new Error('Punktet skal give en anden parallel linje');answer=String(v.y-v.a*v.x);prompt=`f(x) = ${rule(v.a,v.b)}. En linje parallel med f går gennem (${shown(v.x)}; ${shown(v.y)}). Hvad er dens begyndelsesværdi? Skriv kun tallet.`;}
    else throw new Error('Ugyldigt parallelmål');
  } else if(type==='linearBalance') {
    if(v.target==='slope') {answer='Samme hældning a og forskellige begyndelsesværdier b';options=[answer,'Begge hældninger er blot positive','Samme begyndelsesværdi b, uanset hældning'];prompt=`${intro} Hvornår er to forskellige rette linjer parallelle?`;}
    else if(v.target==='coincident') {answer='Begge hældninger og begge begyndelsesværdier er ens';options=[answer,'Kun hældningerne er ens','Kun begyndelsesværdierne er ens'];prompt=`${intro} Hvornår falder to lineære grafer helt sammen?`;}
    else if(v.target==='classify') {answer=relation(v);options=['parallelle','sammenfaldende','skærende'];prompt=`${intro} Hvilken relation har graferne?`;}
    else throw new Error('Ugyldigt parallelbegreb');
  } else if(type==='linearClaim') {
    if(!['parallelle','sammenfaldende','skærende'].includes(v.claimRelation)) throw new Error('Ugyldig påstand om linjer');
    answer=v.claimRelation===relation(v)?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${intro} En elev siger, at graferne er ${v.claimRelation}. Passer det?`;
  } else throw new Error('Ugyldig linjeopgave');
  if(options&&new Set(options).size!==options.length) throw new Error('Gentagne svarmuligheder');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,relation};
