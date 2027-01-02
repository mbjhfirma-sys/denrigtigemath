// One checked root model shared by the square-root and higher-root lessons.
const lessons = {'HF-MAT-C-03-04':[2], 'HF-MAT-C-03-05':[3,4]};
const symbol = degree => degree===2?'√':degree===3?'∛':'∜';
const root = (degree,n) => {
  for (let value=-10;value<=10;value++) if(value**degree===n && (degree%2 || value>=0)) return value;
  return null;
};
function compose(lessonId,type,v) {
  const degree=v.degree,radicand=v.radicand;
  if (!lessons[lessonId]?.includes(degree)||!Number.isInteger(radicand)||radicand< -125||radicand>144) throw new Error('Invalid root values');
  if (degree===2&&radicand>100||degree===4&&Math.abs(radicand)>81) throw new Error('Root outside lesson range');
  const notation=`${symbol(degree)}${radicand<0?`(${radicand})`:radicand}`;
  const visual={kind:'rootFigure',degree,radicand};
  const actual=root(degree,radicand);
  if (type==='rootExact') {
    if (actual===null||degree%2===0&&radicand<0) throw new Error('Root must have an exact real answer');
    const context=degree===2?'sidelængden af et kvadrat med dette areal':degree===3&&radicand<0?'det negative tal, hvis tredje potens giver tallet under roden':degree===3?'kanten af en terning med dette rumfang':'den ikke-negative værdi af fjerderoden';
    return {prompt:`Beregn ${notation}. Det svarer til at finde ${context}.`,answer:String(actual),input:'number',visual,
      hint:`Hvilket tal opløftet i ${degree}. potens giver ${radicand}?`,solution:`${notation} = ${actual}, fordi ${actual<0?`(${actual})`:actual}^${degree} = ${radicand}.`};
  }
  if (type==='rootBounds') {
    if (radicand<=0||actual!==null||!['lower','upper'].includes(v.target)||degree===4) throw new Error('Invalid root interval');
    let lower=0;
    while ((lower+1)**degree<radicand) lower++;
    const answer=v.target==='lower'?lower:lower+1;
    return {prompt:`${notation} er ikke et helt tal. Hvad er det ${v.target==='lower'?'største hele tal under':'mindste hele tal over'} roden?`,answer:String(answer),input:'number',visual,
      hint:`Find to hele tal, hvis ${degree}. potenser ligger på hver side af ${radicand}.`,solution:`${lower}^${degree} = ${lower**degree} < ${radicand} < ${(lower+1)**degree} = ${lower+1}^${degree}. Derfor ligger ${notation} mellem ${lower} og ${lower+1}.`};
  }
  if (type==='rootClaim') {
    const claim=v.claim;
    if (!Number.isInteger(claim)||claim< -10||claim>10||actual===null&&radicand>=0) throw new Error('Invalid root claim');
    const answer=actual!==null&&claim===actual?'Ja':'Nej';
    const solution=actual===null?`${notation} har ingen reel værdi, fordi en lige potens ikke kan være negativ.`:
      `${notation} = ${actual}, fordi ${actual<0?`(${actual})`:actual}^${degree} = ${radicand}. ${degree%2===0?'Rodtegnet angiver den ikke-negative værdi.':''}`;
    return {prompt:`En elev skriver ${notation} = ${claim}. Er påstanden korrekt?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:degree%2===0?'En lige rod af et negativt tal er ikke reel. Ellers er rodens værdi ikke-negativ.':'Kontrollér ved at opløfte elevens tal i den angivne potens.',solution};
  }
  throw new Error('Invalid root task');
}
module.exports={compose,root};
