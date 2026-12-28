const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace(/-/g,'−');
const leftSide=(a,b,degree=1)=>`${a===1?'':a}${degree===2?'x²':'x'}${b===0?'':` ${b<0?'−':'+'} ${Math.abs(b)}`}`;
const equation=(a,b,c,degree=1)=>`${leftSide(a,b,degree)} = ${shown(c)}`;
const substituted=(a,b,x)=>`${a} × (${shown(x)})${b===0?'':` ${b<0?'−':'+'} ${Math.abs(b)}`}`;

function compose(lessonId,type,v) {
  const {a,b,root}=v;
  if(!integer(a,1,6)||!integer(b,-9,9)||!integer(root,-6,9)) throw new Error('Invalid linear equation values');
  const c=a*root+b;
  const display=equation(a,b,c);
  const visual={kind:'linearBalance',a,b,c};
  const simplify=b===0?'':`${b<0?`Læg ${Math.abs(b)} til`:`Træk ${b} fra`} på begge sider: ${a}x = ${shown(c-b)}. `;
  const solution=`${display}. ${simplify}Divider med ${a}: x = ${shown(root)}. Kontrol: ${substituted(a,b,root)} = ${shown(c)}.`;
  if(type==='linearParts') {
    const targets=lessonId==='HF-MAT-C-05-01'?['left','right','unknown']:['a','b','c'];
    if(!targets.includes(v.target)) throw new Error('Invalid equation part');
    if(v.target==='left') return {prompt:`Skriv hele venstresiden af ligningen ${display}.`,answer:leftSide(a,b).replace(/−/g,'-'),input:'expression',answerRule:'polynomial',visual,
      hint:'Venstresiden er hele udtrykket før lighedstegnet.',solution:`Venstresiden af ${display} er ${leftSide(a,b)}.`};
    if(v.target==='right') return {prompt:`Hvilket tal står på højresiden af ${display}?`,answer:String(c),input:'number',visual,
      hint:'Højresiden står efter lighedstegnet.',solution:`I ${display} står ${shown(c)} på højresiden.`};
    if(v.target==='unknown') return {prompt:`Hvad kaldes bogstavet x i ${display}?`,answer:'Den ubekendte',input:'choice',options:['Den ubekendte','Lighedstegnet','Højresiden'],visual,
      hint:'x står for den værdi, vi skal finde.',solution:'Bogstavet x kaldes den ubekendte, fordi vi endnu ikke kender dets værdi.'};
    const answer=String({a,b,c}[v.target]);
    const label={a:'tallet foran x',b:b===0?'værdien af b i formen ax + b = c':'det konstante led på venstresiden',c:'tallet på højresiden'}[v.target];
    return {prompt:`I ligningen ${display}: Hvad er ${label}?`,answer,input:'number',visual,
      hint:'Venstresiden står før lighedstegnet. Højresiden står efter. Læs fortegnet sammen med tallet.',
      solution:`I ${display} er a = ${shown(a)}, b = ${shown(b)} og c = ${shown(c)}.`};
  }
  if(type==='linearSolution') return {prompt:`Hvilken værdi af x gør ligningen ${display} sand?`,answer:String(root),input:'number',visual,
    hint:'Find det tal, der får venstresiden til at være lig med højresiden. Kontrollér ved indsættelse.',solution};
  if(type==='linearClaim') {
    if(!integer(v.claim,-9,12)) throw new Error('Invalid claimed solution');
    const left=a*v.claim+b,answer=left===c?'Ja':'Nej';
    return {prompt:`En elev siger, at x = ${shown(v.claim)} er en løsning til ${display}. Har eleven ret?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Sæt elevens tal ind for x. En løsning skal gøre begge sider lige store.',
      solution:`Når x = ${shown(v.claim)}, er venstresiden ${substituted(a,b,v.claim)} = ${shown(left)}. Højresiden er ${shown(c)}. Påstanden er ${answer==='Ja'?'rigtig':'forkert'}.`};
  }
  if(type==='linearKind') {
    if(lessonId!=='HF-MAT-C-05-02'||![1,2].includes(v.degree)) throw new Error('Invalid equation degree');
    const displayKind=equation(a,b,c,v.degree),answer=v.degree===1?'Ja':'Nej';
    return {prompt:`Er ${displayKind} en førstegradsligning?`,answer,input:'choice',options:['Ja','Nej'],visual:{kind:'linearDegree',a,b,c,degree:v.degree},
      hint:'Se på den højeste potens af x. I en førstegradsligning står x i første potens.',
      solution:`${displayKind} er ${answer==='Ja'?'en førstegradsligning, fordi x står i første potens og koefficienten foran x ikke er nul':'ikke en førstegradsligning, fordi x² står i anden potens'}.`};
  }
  if(type==='linearBalance') {
    if(lessonId!=='HF-MAT-C-05-03'||!['add','subtract','multiply','divide'].includes(v.operation)||!integer(v.amount,1,5)) throw new Error('Invalid balance operation');
    if(v.operation==='divide'&&c%v.amount!==0) throw new Error('Division must have an exact answer');
    const rhs={add:c+v.amount,subtract:c-v.amount,multiply:c*v.amount,divide:c/v.amount}[v.operation];
    const action={add:`lægger ${v.amount} til`,subtract:`trækker ${v.amount} fra`,multiply:`ganger med ${v.amount}`,divide:`dividerer med ${v.amount}`}[v.operation];
    return {prompt:`Du ${action} på begge sider af ${display}. Hvad bliver tallet på højresiden?`,answer:String(rhs),input:'number',visual:{...visual,operation:v.operation,amount:v.amount},
      hint:'Den samme regneoperation skal udføres på hver side af lighedstegnet.',
      solution:`Højresiden var ${shown(c)}. Når du ${action} på begge sider, bliver højresiden ${shown(rhs)}. Samme operation på venstresiden bevarer løsningen.`};
  }
  throw new Error('Invalid linear equation task');
}
module.exports={compose};
