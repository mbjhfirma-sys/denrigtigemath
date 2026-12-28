const polynomial=require('./polynomial');
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function compose(lessonId,type,v) {
  if(lessonId==='HF-MAT-C-04-02') {
    const {bags,loose,inside,target,claim}=v;
    if(!integer(bags,2,7)||!integer(loose,1,9)||!integer(inside,1,8)) throw new Error('Invalid algebra expression values');
    const expression=`${bags}x + ${loose}`,result=bags*inside+loose;
    const visual={kind:'algebraBags',bags,loose};
    const context=`Der er ${bags} ens poser med x kugler i hver og ${loose===1?'én løs kugle':`${loose} løse kugler`}.`;
    const solution=`${bags}x betyder ${bags} × x. Ved x = ${inside} er ${expression} = ${bags} × ${inside} + ${loose} = ${result}.`;
    if(type==='expressionForm') return {prompt:`${context} Skriv et algebraisk udtryk for det samlede antal kugler.`,answer:expression,input:'expression',answerRule:'polynomial',visual,
      hint:'Skriv først antal poser gange x. Læg derefter de løse kugler til.',solution};
    if(type==='expressionPart') {
      if(!['coefficient','constant','terms'].includes(target)) throw new Error('Invalid expression part');
      const answer=String(target==='coefficient'?bags:target==='constant'?loose:2);
      const prompt=target==='coefficient'?`I udtrykket ${expression}, hvad er koefficienten foran x?`:target==='constant'?`I udtrykket ${expression}, hvad er det konstante led?`:`Hvor mange led består ${expression} af?`;
      return {prompt,answer,input:'number',visual,hint:'Led er adskilt af plus eller minus. Koefficienten står foran x; konstanten har intet x.',solution:`${expression} har to led: ${bags}x og ${loose}. Koefficienten er ${bags}, og det konstante led er ${loose}.`};
    }
    if(type==='expressionValue') return {prompt:`${context} Hvis x = ${inside}, hvor mange kugler er der så i alt?`,answer:String(result),input:'number',visual,
      hint:'Sæt tallet ind i stedet for x. Gang før du lægger til.',solution};
    if(type==='expressionClaim') {
      if(!integer(claim,0,100)) throw new Error('Invalid expression claim');
      const answer=claim===result?'Ja':'Nej';
      return {prompt:`En elev siger, at ${expression} giver ${claim}, når x = ${inside}. Er det rigtigt?`,answer,input:'choice',options:['Ja','Nej'],visual,
        hint:'Indsæt x og beregn udtrykket. Et udtryk er ikke en ligning før et lighedstegn er tilføjet.',solution:`${solution} Elevens svar er ${answer==='Ja'?'rigtigt':'forkert'}.`};
    }
  }
  if(lessonId==='HF-MAT-C-04-03') {
    const {first,second,loose,change,inside,target,claimCoefficient,claimConstant}=v;
    if(!integer(first,1,8)||!integer(second,1,8)||!integer(loose,1,9)||!integer(change,-8,8)||!integer(inside,1,6)) throw new Error('Invalid reduction values');
    const coefficient=first+second,constant=loose+change;
    const firstTerm=first===1?'x':`${first}x`,secondTerm=second===1?'x':`${second}x`;
    const expression=`${firstTerm} + ${loose} + ${secondTerm} ${change<0?'−':'+'} ${Math.abs(change)}`;
    const reduced=polynomial.format([constant,coefficient,0]);
    const visual={kind:'algebraCombine',first,second,loose,change};
    const solution=`Saml x-leddene: ${firstTerm} + ${secondTerm} = ${coefficient}x. Saml tallene: ${loose} ${change<0?'−':'+'} ${Math.abs(change)} = ${constant}. Derfor er ${expression} = ${reduced}.`;
    if(type==='reduceExpression') return {prompt:`Reducér ${expression}. Skriv et udtryk med x.`,answer:reduced,input:'expression',answerRule:'polynomial',visual,
      hint:'Saml kun led med samme bogstavdel. Saml de almindelige tal for sig.',solution};
    if(type==='reducePart') {
      if(!['coefficient','constant'].includes(target)) throw new Error('Invalid reduction part');
      return {prompt:target==='coefficient'?`Hvad er koefficienten foran x efter reduktion af ${expression}?`:`Hvad er det konstante led efter reduktion af ${expression}?`,
        answer:String(target==='coefficient'?coefficient:constant),input:'number',visual,hint:'x-led og tal uden x samles hver for sig.',solution};
    }
    if(type==='reduceValue') return {prompt:`Beregn værdien af ${expression}, når x = ${inside}.`,answer:String(coefficient*inside+constant),input:'number',visual,
      hint:'Reducér først udtrykket, og indsæt derefter værdien af x.',solution:`${solution} Ved x = ${inside} er værdien ${coefficient} × ${inside} ${constant<0?'−':'+'} ${Math.abs(constant)} = ${coefficient*inside+constant}.`};
    if(type==='reduceClaim') {
      if(!integer(claimCoefficient,-12,16)||!integer(claimConstant,-16,17)) throw new Error('Invalid reduction claim');
      const proposed=polynomial.format([claimConstant,claimCoefficient,0]),answer=claimCoefficient===coefficient&&claimConstant===constant?'Ja':'Nej';
      return {prompt:`En elev reducerer ${expression} til ${proposed}. Er det korrekt?`,answer,input:'choice',options:['Ja','Nej'],visual,
        hint:'Sammenlign koefficienten foran x og det konstante led hver for sig.',solution:`${solution} Påstanden om ${proposed} er ${answer==='Ja'?'rigtig':'forkert'}.`};
    }
  }
  throw new Error('Invalid algebra task');
}
module.exports={compose};
