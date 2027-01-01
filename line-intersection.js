const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−');
const rule=(a,b)=>`${a===1?'x':a===-1?'−x':a===0?'0':`${shown(a)}x`}${b===0?'':b<0?' − '+Math.abs(b):' + '+b}`;

function compose(type,v) {
  if(!integer(v.a,-3,3)||!integer(v.b,-6,6)||!integer(v.c,-3,3)||!['cross','parallel','same'].includes(v.relation)) throw new Error('Ugyldige linjer');
  if(v.relation==='cross'&&(!integer(v.root,-2,2)||v.a===v.c)||v.relation!=='cross'&&v.a!==v.c) throw new Error('Linjer og relation stemmer ikke');
  if(v.relation==='parallel'&&!integer(v.gap,-3,3)) throw new Error('Ugyldig afstand mellem linjerne');
  const d=v.relation==='cross'?v.b+(v.a-v.c)*v.root:v.relation==='same'?v.b:v.b+v.gap;
  if(!integer(d,-6,6)||v.relation==='parallel'&&d===v.b) throw new Error('Anden linje uden for området');
  const y=v.relation==='cross'?v.a*v.root+v.b:null;
  const intro=`f(x) = ${rule(v.a,v.b)} og g(x) = ${rule(v.c,d)}.`;
  const visual={kind:'twoLines',a:v.a,b:v.b,c:v.c,d};
  const solution=v.relation==='cross'?`Sæt forskrifterne lig: ${rule(v.a,v.b)} = ${rule(v.c,d)}. Saml x-leddene: (${shown(v.a)} − (${shown(v.c)}))x = ${shown(d-v.b)}. Derfor x = ${shown(v.root)}. Indsæt i f: y = (${shown(v.a)}) · (${shown(v.root)}) + (${shown(v.b)}) = ${shown(y)}. Skæringspunktet er (${shown(v.root)}; ${shown(y)}).`:v.relation==='parallel'?`Hældningerne er ens, men begyndelsesværdierne er ${shown(v.b)} og ${shown(d)}. Linjerne er parallelle og har intet skæringspunkt.`:'Begge forskrifter er ens. Graferne falder sammen og har uendeligt mange fælles punkter.';
  const hint='Sæt f(x) = g(x). Find først x, og indsæt derefter i en forskrift for at finde y.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    if(v.target==='equation') {answer='Sæt f(x) = g(x)';options=[answer,'Sæt x = 0','Sæt hældningerne lig med begyndelsesværdierne'];prompt=`${intro} Hvilken ligning finder et skæringspunkt?`;}
    else if(v.target==='ordinate') {answer='Indsæt x i en af forskrifterne';options=[answer,'Brug x som y uden beregning','Læg de to hældninger sammen'];prompt=`${intro} Når du har fundet skæringspunktets x, hvordan finder du y?`;}
    else if(v.target==='classify') {answer=v.relation==='cross'?'Ét skæringspunkt':v.relation==='parallel'?'Intet skæringspunkt':'Uendeligt mange fælles punkter';options=['Ét skæringspunkt','Intet skæringspunkt','Uendeligt mange fælles punkter'];prompt=`${intro} Hvor mange fælles punkter har graferne?`;}
    else throw new Error('Ugyldigt skæringsbegreb');
  } else if(type==='linearSolution') {
    if(v.relation!=='cross') throw new Error('Talværdi kræver et skæringspunkt');
    input='number';
    if(v.mode==='x') {answer=String(v.root);prompt=`${intro} Find skæringspunktets x-koordinat ved at løse f(x) = g(x). Skriv kun tallet.`;}
    else if(v.mode==='y') {answer=String(y);prompt=`${intro} Linjerne skærer hinanden ved x = ${shown(v.root)}. Find skæringspunktets y-koordinat. Skriv kun tallet.`;}
    else throw new Error('Ugyldigt skæringsmål');
  } else if(type==='linearClaim') {
    if(!['cross','parallel','same'].includes(v.claimRelation)) throw new Error('Ugyldig påstand');
    answer=v.claimRelation===v.relation?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${intro} En elev siger, at linjerne ${v.claimRelation==='cross'?'har ét skæringspunkt':v.claimRelation==='parallel'?'ikke har noget fælles punkt':'har alle punkter fælles'}. Passer det?`;
  } else throw new Error('Ugyldig skæringsopgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose};
