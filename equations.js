// Deterministic checks for simple power equations. Qwen chooses bounded values.
const roots=require('./roots');
function compose(type,v) {
  const {degree,coefficient,offset,radicand,target,claim}=v;
  if (![2,3].includes(degree)||!Number.isInteger(coefficient)||coefficient<1||coefficient>4||!Number.isInteger(offset)||offset< -10||offset>10||!Number.isInteger(radicand)||radicand< -125||radicand>125) throw new Error('Invalid power equation');
  const root=roots.root(degree,radicand);
  if (degree===2&&!(radicand<0&&radicand>= -10||root!==null&&root>=1&&root<=6)) throw new Error('Square equation outside lesson range');
  if (degree===3&&(root===null||root< -5||root>5)) throw new Error('Cube equation needs an exact root');
  const total=coefficient*radicand+offset;
  const term=coefficient===1?`x^${degree}`:`${coefficient} × x^${degree}`;
  const left=offset===0?term:`${term} ${offset>0?'+':'−'} ${Math.abs(offset)}`;
  const equation=`${left} = ${total}`;
  const visual={kind:'equationBalance',degree,coefficient,offset,total};
  const solutions=degree===2?(root===null?'ingen reelle løsninger':`x = ${-root} eller x = ${root}`):`x = ${root}`;
  const solution=`${equation}. Isolér først potensen: x^${degree} = ${radicand}. ${degree===2&&root===null?'Et kvadrat kan ikke være negativt, så ligningen har ingen reelle løsninger.':`Derfor er ${solutions}.`}`;
  if (type==='isolatePower') return {prompt:`Isolér potensen i ligningen ${equation}. Hvad er x^${degree} lig med?`,answer:String(radicand),input:'number',visual,
    hint:'Træk konstanten fra på begge sider, og divider derefter med koefficienten foran potensen.',solution};
  if (type==='powerEquation') {
    if (!['positive','negative','only','count'].includes(target)||degree===3&&target!=='only'&&target!=='count'||degree===2&&root===null&&target!=='count'||degree===2&&root!==null&&target==='only') throw new Error('Invalid equation target');
    const answer=target==='count'?degree===2&&root===null?'0':degree===2?'2':'1':target==='positive'?String(root):target==='negative'?String(-root):String(root);
    const prompt=target==='count'?`Hvor mange reelle løsninger har ${equation}?`:target==='positive'?`Find den positive løsning til ${equation}.`:target==='negative'?`Find den negative løsning til ${equation}.`:`Løs ${equation}. Hvad er x?`;
    return {prompt,answer,input:'number',visual,hint:'Isolér potensen, og brug derefter den passende rod. Ved x² skal du undersøge begge fortegn.',solution};
  }
  if (type==='equationClaim') {
    if (!Number.isInteger(claim)||claim< -10||claim>10) throw new Error('Invalid proposed solution');
    const answer=claim**degree===radicand?'Ja':'Nej';
    return {prompt:`En elev siger, at x = ${claim} løser ${equation}. Passer det?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Sæt elevens værdi ind i den oprindelige ligning og regn begge sider ud.',solution:`Indsæt x = ${claim}: ${coefficient} × (${claim})^${degree} ${offset>=0?'+':'−'} ${Math.abs(offset)} = ${coefficient*claim**degree+offset}. Højre side er ${total}, så svaret er ${answer.toLowerCase()}. ${solution}`};
  }
  throw new Error('Invalid equation task');
}
module.exports={compose};
