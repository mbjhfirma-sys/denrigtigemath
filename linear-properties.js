const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−');
const value=(v,x)=>v.a*x+v.b;
const behavior=a=>a>0?'voksende':a<0?'aftagende':'konstant';

function compose(lessonId,type,v) {
  if(!['HF-MAT-C-10-02','HF-MAT-C-10-03','HF-MAT-C-10-04'].includes(lessonId)||!integer(v.a,-4,4)||!integer(v.b,-5,5)||!integer(v.x,-2,0)||![1,2].includes(v.dx)) throw new Error('Ugyldig lineær egenskab');
  const slope=lessonId.endsWith('02'),intercept=lessonId.endsWith('03'),direction=lessonId.endsWith('04');
  const rule=`f(x) = ${v.a===1?'x':v.a===-1?'−x':v.a===0?'0':`${shown(v.a)}x`} ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`;
  const visual={kind:'functionPlot',form:'property',a:v.a,b:v.b,targetX:null};
  const y0=value(v,v.x),y1=value(v,v.x+v.dx);
  const solution=slope?`Fra (${shown(v.x)}; ${shown(y0)}) til (${shown(v.x+v.dx)}; ${shown(y1)}) er Δy = ${shown(y1-y0)} og Δx = ${v.dx}. Derfor er a = Δy/Δx = ${shown(v.a)}.`:intercept?`Ved x = 0 er f(0) = ${shown(v.a)} · 0 ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b} = ${shown(v.b)}. Grafen skærer y-aksen i (0; ${shown(v.b)}).`:`Når x stiger med 1, ændres y med ${shown(v.a)}. Funktionen er ${behavior(v.a)}.`;
  const hint=slope?'Sammenlign ændringen i y med ændringen i x. Hældning er Δy/Δx.':intercept?'Find værdien på y-aksen, hvor x = 0.':'Se på fortegnet for a, ikke for b.';
  let prompt,answer,input='number',options;
  if(type==='linearSolution') {
    answer=String(slope?v.a:intercept?v.b:v.a);
    prompt=slope?`${rule}. Punkt A er (${shown(v.x)}; ${shown(y0)}), og punkt B er (${shown(v.x+v.dx)}; ${shown(y1)}). Hvad er hældningen a? Skriv kun tallet.`:intercept?`${rule}. Hvad er begyndelsesværdien b, altså f(0)? Skriv kun tallet.`:`${rule}. Hvor meget ændrer f(x) sig, når x stiger med 1? Skriv tallet med fortegn.`;
  } else if(type==='linearBalance') {
    input='choice';
    if(slope) {
      if(v.target==='ratio') {answer='Δy divideret med Δx';options=[answer,'Δx divideret med Δy','Kun den lodrette ændring, uanset Δx'];prompt=`${rule}. Hvordan finder du hældningen fra to punkter?`;}
      else if(v.target==='sign') {answer=behavior(v.a);options=['voksende','aftagende','konstant'];prompt=`${rule}. Hvordan ændrer grafen sig, når x stiger?`;}
      else if(v.target==='step') {answer=`${shown(v.a)} pr. x-enhed`;options=[answer,`${shown(v.a+1)} pr. x-enhed`,`${shown(v.a-1)} pr. x-enhed`];prompt=`${rule}. Hvad betyder hældningen i denne funktion?`;}
      else throw new Error('Ugyldigt hældningsmål');
    } else if(intercept) {
      if(v.target==='axis') {answer='y-aksen, hvor x = 0';options=[answer,'x-aksen, hvor y = 0','Et vilkårligt punkt på linjen'];prompt=`${rule}. Hvor aflæser du b på grafen?`;}
      else if(v.target==='meaning') {answer='Funktionsværdien ved x = 0';options=[answer,'Ændringen pr. x-enhed','Den største funktionsværdi'];prompt=`${rule}. Hvad betyder b?`;}
      else if(v.target==='shift') {answer='Grafen flyttes lodret, når a holdes fast';options=[answer,'Hældningen ændres, når a holdes fast','Grafen bliver altid vandret'];prompt=`${rule}. Hvad sker der, hvis kun b ændres?`;}
      else throw new Error('Ugyldigt startværdimål');
    } else {
      if(v.target==='sign') {answer=behavior(v.a);options=['voksende','aftagende','konstant'];prompt=`${rule}. Er funktionen voksende, aftagende eller konstant?`;}
      else if(v.target==='parameter') {answer='Fortegnet på a';options=[answer,'Fortegnet på b','Størrelsen af x alene'];prompt=`${rule}. Hvad afgør grafens retning?`;}
      else if(v.target==='zero') {answer='a = 0 giver en vandret graf';options=[answer,'b = 0 giver altid en vandret graf','a = 0 giver ingen funktion'];prompt=`${rule}. Hvornår er en lineær funktion konstant?`;}
      else throw new Error('Ugyldigt retningsmål');
    }
  } else if(type==='linearClaim') {
    input='choice';options=['Ja','Nej'];
    if(direction) {if(!['voksende','aftagende','konstant'].includes(v.claimBehavior)) throw new Error('Ugyldig påstand om retning');answer=v.claimBehavior===behavior(v.a)?'Ja':'Nej';prompt=`${rule}. En elev siger, at funktionen er ${v.claimBehavior}. Passer det?`;}
    else {if(!integer(v.claim,-15,15)) throw new Error('Ugyldig påstand om parameter');answer=v.claim===(slope?v.a:v.b)?'Ja':'Nej';prompt=`${rule}. En elev siger, at ${slope?'a':'b'} = ${shown(v.claim)}. Passer det?`;}
  } else throw new Error('Ugyldig opgavetype');
  if(options&&new Set(options).size!==options.length) throw new Error('Gentagne svarmuligheder');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,value,behavior};
