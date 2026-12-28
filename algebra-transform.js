const polynomial=require('./polynomial');
const valid=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
function compose(lessonId,type,v) {
  let expression,visual,steps;
  if(lessonId==='HF-MAT-C-04-04') {
    const {factor,coefficient,constant}=v;
    if(!valid(factor,-4,4)||factor===0||!valid(coefficient,1,4)||!valid(constant,-5,5)||constant===0) throw new Error('Invalid distribution values');
    const inside=`${coefficient===1?'':coefficient}x ${constant<0?'−':'+'} ${Math.abs(constant)}`;
    expression=`${factor}(${inside})`;
    visual={kind:'algebraArrows',factor,coefficient,constant};
    steps=`Gang ${factor} med begge led: ${factor} × ${coefficient}x = ${factor*coefficient}x og ${factor} × (${constant}) = ${factor*constant}.`;
  } else if(lessonId==='HF-MAT-C-04-05') {
    const {leading,inside,constant}=v;
    if(!valid(leading,1,8)||!valid(inside,1,6)||!valid(constant,-5,5)||constant===0) throw new Error('Invalid bracket subtraction');
    expression=`${leading}x − (${inside===1?'':inside}x ${constant<0?'−':'+'} ${Math.abs(constant)})`;
    visual={kind:'algebraMinus',leading,inside,constant};
    steps=`Minus foran parentesen skifter begge fortegn: ${leading}x − ${inside}x ${constant<0?'+':'−'} ${Math.abs(constant)}.`;
  } else if(lessonId==='HF-MAT-C-04-06') {
    const {left,right}=v;
    if(!valid(left,-4,5)||left===0||!valid(right,-4,5)||right===0) throw new Error('Invalid binomials');
    expression=`(x ${left<0?'−':'+'} ${Math.abs(left)})(x ${right<0?'−':'+'} ${Math.abs(right)})`;
    visual={kind:'algebraGrid',left,right};
    steps=`Gang alle fire led: x², ${right}x, ${left}x og ${left*right}. Saml derefter de to x-led.`;
  } else throw new Error('Invalid algebra lesson');
  const coefficients=polynomial.parse(expression),result=polynomial.format(coefficients);
  const solution=`${steps} Derfor er ${expression} = ${result}.`;
  if(type==='transformExpression') return {prompt:`Gang ud og reducér ${expression}. Skriv et udtryk med x.`,answer:result,input:'expression',answerRule:'polynomial',visual,
    hint:lessonId.endsWith('06')?'Gang hvert led i den første parentes med hvert led i den anden.':'Husk at gange eller skifte fortegn på alle led i parentesen.',solution};
  if(type==='transformPart') {
    const target=v.target;
    if(!['x','constant','x2'].includes(target)||target==='x2'&&!lessonId.endsWith('06')) throw new Error('Invalid transformed part');
    const index={constant:0,x:1,x2:2}[target];
    const prompt=target==='constant'?`Hvad er det konstante led efter omskrivning af ${expression}?`:`Hvad er koefficienten foran ${target==='x2'?'x²':'x'} efter omskrivning af ${expression}?`;
    return {prompt,answer:String(coefficients[index]),input:'number',visual,
      hint:'Omskriv først hele udtrykket, og læs derefter det ønskede led.',solution};
  }
  if(type==='transformValue') {
    if(!valid(v.at,-3,5)) throw new Error('Invalid substitution value');
    const answer=String(coefficients[0]+coefficients[1]*v.at+coefficients[2]*v.at*v.at);
    return {prompt:`Hvad er værdien af ${expression}, når x = ${v.at}?`,answer,input:'number',visual,
      hint:'Sæt x ind i udtrykket og husk parentes om negative tal.',solution:`${solution} Ved x = ${v.at} bliver værdien ${answer}.`};
  }
  if(type==='transformClaim') {
    const {claimX2=0,claimX,claimConstant}=v;
    if(!valid(claimX2,-2,2)||!valid(claimX,-30,30)||!valid(claimConstant,-30,30)) throw new Error('Invalid transformed claim');
    const proposed=polynomial.format([claimConstant,claimX,claimX2]);
    const answer=coefficients.every((number,index)=>number===[claimConstant,claimX,claimX2][index])?'Ja':'Nej';
    return {prompt:`En elev skriver ${expression} = ${proposed}. Er omskrivningen rigtig?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Kontrollér hvert produkt og saml kun ens led.',solution:`${solution} Elevens forslag ${proposed} er ${answer==='Ja'?'rigtigt':'forkert'}.`};
  }
  throw new Error('Invalid transform task');
}
module.exports={compose};
