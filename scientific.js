const math=require('./math-expression');
function compose(type,v) {
  const mantissa=String(v.mantissa||'').trim().replace('.',',');
  const exponent=v.exponent;
  if (!/^[1-9](?:,\d{1,2})?$/.test(mantissa)||!Number.isInteger(exponent)||exponent< -6||exponent>6||exponent===0) throw new Error('Invalid scientific notation');
  const result=math.evaluate(`${mantissa}*10^${exponent}`);
  const decimal=result.decimal.replace(/[.\s]/g,'');
  const [whole,fraction]=decimal.split(',');
  const shown=whole.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(fraction===undefined?'':','+fraction);
  const representation=`${mantissa} × 10^${exponent}`;
  const visual={kind:'scientificShift',decimal,mantissa,exponent,mode:type==='scientificValue'?'toDecimal':'fromDecimal'};
  const direction=exponent>0?'højre':'venstre';
  const solution=`${representation} = ${shown}. Flyt kommaet ${Math.abs(exponent)} pladser mod ${direction}.`;
  if (type==='scientificValue') return {prompt:`Skriv ${representation} som et almindeligt tal.`,answer:decimal,input:'number',visual,
    hint:`En ${exponent>0?'positiv':'negativ'} eksponent flytter kommaet mod ${direction}.`,solution};
  if (type==='scientificCoefficient') return {prompt:`Skriv ${shown} i videnskabelig notation. Hvilket tal skal stå foran tierpotensen?`,answer:mantissa,input:'number',visual,
    hint:'Sæt kommaet efter det første ciffer, der ikke er nul.',solution};
  if (type==='scientificExponent') return {prompt:`Skriv ${shown} i videnskabelig notation. Hvilken eksponent skal 10 have?`,answer:String(exponent),input:'number',visual,
    hint:'Tæl hvor mange pladser kommaet flyttes. Små tal får en negativ eksponent.',solution};
  if (type==='scientificClaim') {
    const claimExponent=v.claimExponent;
    if (!Number.isInteger(claimExponent)||claimExponent< -6||claimExponent>6) throw new Error('Invalid claimed exponent');
    const answer=claimExponent===exponent?'Ja':'Nej';
    return {prompt:`En elev skriver ${shown} = ${mantissa} × 10^${claimExponent}. Er det rigtigt?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Kontrollér både tallet foran tierpotensen og hvor kommaet skal flyttes hen.',solution:`${shown} = ${representation}. Elevens eksponent er ${claimExponent}, så svaret er ${answer.toLowerCase()}.`};
  }
  throw new Error('Invalid scientific task');
}
module.exports={compose};
