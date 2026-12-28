const polynomial=require('./polynomial');
const valid=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
function compose(type,v) {
  const {square,linear,constant,at,target,claim}=v;
  if(!valid(square,-4,4)||square===0||!valid(linear,-5,5)||linear===0||!valid(constant,-8,8)||!valid(at,-5,5)) throw new Error('Invalid substitution values');
  const expression=polynomial.format([constant,linear,square]);
  const displayExpression=expression.replace(/-/g,'−');
  const squared=square*at*at,straight=linear*at,result=squared+straight+constant;
  const visual={kind:'algebraSubstitution',square,linear,constant,at};
  const solution=`Sæt x = ${at} ind med parentes om tallet: ${square} × (${at})² ${linear<0?'−':'+'} ${Math.abs(linear)} × (${at}) ${constant<0?'−':'+'} ${Math.abs(constant)} = ${squared} ${straight<0?'−':'+'} ${Math.abs(straight)} ${constant<0?'−':'+'} ${Math.abs(constant)} = ${result}.`;
  if(type==='substituteValue') return {prompt:`Beregn ${displayExpression}, når x = ${at}.`,answer:String(result),input:'number',visual,
    hint:'Erstat begge x med tallet. Brug parentes om et negativt tal, og regn potensen først.',solution};
  if(type==='substituteTerm') {
    if(!['square','linear'].includes(target)) throw new Error('Invalid substitution target');
    const answer=String(target==='square'?squared:straight);
    const squareTerm=square===1?'x²':square===-1?'−x²':`${square}x²`;
    const linearTerm=linear===1?'x':linear===-1?'−x':`${linear}x`;
    return {prompt:target==='square'?`Hvad bliver leddet ${squareTerm} i ${displayExpression}, når x = ${at}?`:`Hvad bliver x-leddet ${linearTerm} i ${displayExpression}, når x = ${at}?`,
      answer,input:'number',visual,hint:target==='square'?'Kvadrér først tallet, og gang derefter med koefficienten foran x².':'Gang koefficienten foran x med den indsatte værdi.',solution};
  }
  if(type==='substituteClaim') {
    if(!valid(claim,-200,200)) throw new Error('Invalid substitution claim');
    const answer=claim===result?'Ja':'Nej';
    return {prompt:`En elev får ${claim} for ${displayExpression}, når x = ${at}. Er resultatet rigtigt?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Sæt tallet i parentes ved hvert x og kontrollér fortegn og regnerækkefølge.',solution:`${solution} Elevens resultat er ${answer==='Ja'?'rigtigt':'forkert'}.`};
  }
  throw new Error('Invalid substitution task');
}
module.exports={compose};
