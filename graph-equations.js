const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace(/-/g,'−');
const expression=(a,b)=>`${a===1?'':a}x${b===0?'':` ${b<0?'−':'+'} ${Math.abs(b)}`}`;

function compose(type,v) {
  const {a,b,d,root}=v;
  if(v.mode!==undefined) {
    if(type!=='linearClaim'||!['coincident','parallel'].includes(v.mode)||!integer(a,1,3)||d!==a||!integer(b,-4,4)||!integer(v.claim,-6,6)) throw new Error('Invalid special graph values');
    const e=b+(v.mode==='parallel'?1:0),answer=v.mode==='coincident'?'Ja':'Nej';
    const visual={kind:'linearGraph',a,b,d,e,mode:v.mode};
    return {prompt:`Graferne for f(x) = ${expression(a,b)} og g(x) = ${expression(d,e)} er tegnet. Er x = ${shown(v.claim)} en løsning til f(x) = g(x)?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Undersøg, om linjerne ligger oven i hinanden eller aldrig mødes.',
      solution:`Linjerne har samme hældning ${a}. ${answer==='Ja'?`De har også samme begyndelsesværdi ${shown(b)} og ligger oven i hinanden. Alle x-værdier er løsninger.`:`Begyndelsesværdierne er ${shown(b)} og ${shown(e)}. Linjerne er parallelle og mødes ikke, så der er ingen løsning.`}`};
  }
  if(!integer(a,1,3)||!integer(b,-4,4)||!integer(d,0,2)||a<=d||!integer(root,-5,5)) throw new Error('Invalid graph equation values');
  const e=(a-d)*root+b,y=a*root+b;
  const f=expression(a,b),g=d?expression(d,e):shown(e);
  const visual={kind:'linearGraph',a,b,d,e};
  const solution=`Graferne for f(x) = ${f} og g(x) = ${g} mødes i (${shown(root)}; ${shown(y)}). Skæringspunktets x-koordinat er løsningen: x = ${shown(root)}. Kontrol: ${f} og ${g} giver begge ${shown(y)}, når x = ${shown(root)}.`;
  if(type==='linearBalance') {
    if(!integer(v.probe,-2,2)) throw new Error('Invalid graph probe');
    const value=a*v.probe+b;
    return {prompt:`På grafen er f(x) = ${f}. Hvilken y-værdi har f ved x = ${shown(v.probe)}?`,answer:String(value),input:'number',visual,
      hint:'Indsæt x-værdien i forskriften for f. Resultatet er punktets y-koordinat.',
      solution:`f(${shown(v.probe)}) = ${a} × (${shown(v.probe)}) ${b<0?'−':'+'} ${Math.abs(b)} = ${shown(value)}. Punktet er (${shown(v.probe)}; ${shown(value)}).`};
  }
  if(type==='linearSolution') return {prompt:`Graferne for f(x) = ${f} og g(x) = ${g} er tegnet. Hvad er skæringspunktets x-koordinat, som løser f(x) = g(x)?`,answer:String(root),input:'number',visual,
    hint:'Find hvor linjerne mødes, og aflæs den vandrette x-koordinat. y-koordinaten er ikke løsningen.',solution};
  if(type==='linearClaim') {
    if(!integer(v.claim,-6,6)) throw new Error('Invalid claimed graph solution');
    const answer=v.claim===root?'Ja':'Nej';
    return {prompt:`En elev siger, at skæringspunktets x-koordinat er ${shown(v.claim)} for f(x) = ${f} og g(x) = ${g}. Passer det?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Sammenlign f og g ved elevens x-værdi. De skal have samme y-værdi.',
      solution:`Ved x = ${shown(v.claim)} er f(x) = ${shown(a*v.claim+b)} og g(x) = ${shown(d*v.claim+e)}. ${answer==='Ja'?`De er ens; skæringspunktet er (${shown(root)}; ${shown(y)}).`:'De er forskellige, så x-værdien passer ikke.'}`};
  }
  throw new Error('Invalid graph equation task');
}
module.exports={compose};
