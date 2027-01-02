// Bounded values from a lesson plan; answers and diagrams are derived locally.
function compose(type,v) {
  const {price,fee,trips,claim,target}=v;
  if (!Number.isInteger(price)||price<5||price>30||!Number.isInteger(fee)||fee<0||fee>50||!Number.isInteger(trips)||trips<1||trips>12) throw new Error('Invalid variable context');
  const total=price*trips+fee;
  const expression=`${price} × t${fee?` + ${fee}`:''}`;
  const visual={kind:'variableJourney',price,fee,mode:type==='variableUnknown'?'unknown':'variable'};
  const context=`En bustur koster ${price} kr.${fee?` Der er et fast oprettelsesgebyr på ${fee} kr.`:''} Lad t være antallet af ture.`;
  const solution=`Prisen for t ture er ${expression} kr. Ved t = ${trips} får vi ${price} × ${trips}${fee?` + ${fee}`:''} = ${total} kr.`;
  if (type==='variableValue') return {prompt:`${context} Hvad koster ${trips} ture i alt? Skriv kun beløbet.`,answer:String(total),input:'number',visual,
    hint:'Gang prisen pr. tur med antallet af ture, og læg et eventuelt fast gebyr til.',solution};
  if (type==='variableUnknown') return {prompt:`${context} En rejsende betaler ${total} kr. Hvor mange ture købte personen?`,answer:String(trips),input:'number',visual,
    hint:'Træk først det faste gebyr fra. Divider derefter med prisen pr. tur.',solution:`${expression} = ${total}. Træk ${fee} fra og divider med ${price}: t = ${trips}.`};
  if (type==='variableRole') {
    if (!['variable','constant','unknown'].includes(target)) throw new Error('Invalid variable role');
    const prompt=target==='variable'?`${context} Hvad kalder vi t, når antallet af ture kan ændre sig?`:target==='constant'?`${context} Hvad kalder vi prisen ${price} kr. pr. tur i denne sammenhæng?`:`${context} Vi ved, at den samlede pris er ${total} kr., og søger én bestemt værdi af t. Hvad kalder vi t i denne ligning?`;
    const answer={variable:'Variabel',constant:'Konstant',unknown:'Ubekendt'}[target];
    return {prompt,answer,input:'choice',options:['Variabel','Konstant','Ubekendt'],visual,
      hint:'Spørg om størrelsen kan skifte, er fast, eller er en bestemt værdi du skal finde.',solution:target==='variable'?'t kan have forskellige værdier. Derfor er t en variabel.':target==='constant'?`${price} kr. pr. tur er fast i eksemplet. Derfor er prisen en konstant.`:`I ligningen ${expression} = ${total} søger vi én bestemt værdi af t. Derfor er t en ubekendt.`};
  }
  if (type==='variableClaim') {
    if (!Number.isInteger(claim)||claim<0||claim>500) throw new Error('Invalid variable claim');
    const answer=claim===total?'Ja':'Nej';
    return {prompt:`${context} En elev siger, at ${trips} ture koster ${claim} kr. Passer det?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Indsæt antallet af ture i prisudtrykket og sammenlign med elevens beløb.',solution:`${solution} Elevens beløb på ${claim} kr. er ${answer==='Ja'?'korrekt':'forkert'}.`};
  }
  throw new Error('Invalid variable task');
}
module.exports={compose};
