const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace(/-/g,'−');
const leftSide=(a,b,degree=1)=>`${a===1?'':a}${degree===2?'x²':'x'}${b===0?'':` ${b<0?'−':'+'} ${Math.abs(b)}`}`;
const equation=(a,b,c,degree=1)=>`${leftSide(a,b,degree)} = ${shown(c)}`;
const substituted=(a,b,x)=>`${a} × (${shown(x)})${b===0?'':` ${b<0?'−':'+'} ${Math.abs(b)}`}`;

function compose(lessonId,type,v) {
  if(lessonId==='HF-MAT-C-05-07') return bothSides(type,v);
  if(lessonId==='HF-MAT-C-05-08') return withParentheses(type,v);
  const {a,b,root}=v;
  const form=v.form||'standard';
  const rootMin=form==='quotient'?-36:lessonId==='HF-MAT-C-05-04'?-20:-6;
  const rootMax=form==='quotient'?36:lessonId==='HF-MAT-C-05-04'?20:9;
  if(!integer(a,1,6)||!integer(b,-9,9)||!integer(root,rootMin,rootMax)) throw new Error('Invalid linear equation values');
  if(lessonId==='HF-MAT-C-05-04'&&(a!==1||b===0||form!=='standard')||
     lessonId==='HF-MAT-C-05-05'&&(a<2||b!==0||!['product','quotient'].includes(form)||form==='quotient'&&root%a!==0)||
     lessonId==='HF-MAT-C-05-06'&&(a<2||b===0||form!=='standard')||
     !['HF-MAT-C-05-04','HF-MAT-C-05-05','HF-MAT-C-05-06'].includes(lessonId)&&form!=='standard') throw new Error('Equation form does not match the lesson');
  const c=form==='quotient'?root/a:a*root+b;
  const display=form==='quotient'?`x ÷ ${a} = ${shown(c)}`:equation(a,b,c);
  const visual={kind:'linearBalance',a,b,c,...(form==='standard'?{}:{form})};
  const simplify=b===0?'':`${b<0?`Læg ${Math.abs(b)} til`:`Træk ${b} fra`} på begge sider: ${a===1?'x':`${a}x`} = ${shown(c-b)}. `;
  const finish=a===1?b===0?`x står allerede alene: x = ${shown(root)}. `:'':`Divider med ${a}: x = ${shown(root)}. `;
  const solution=form==='quotient'?`${display}. Gang begge sider med ${a}: x = ${shown(root)}. Kontrol: ${shown(root)} ÷ ${a} = ${shown(c)}.`:
    `${display}. ${simplify}${finish}Kontrol: ${substituted(a,b,root)} = ${shown(c)}.`;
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
    const claimMin=lessonId==='HF-MAT-C-05-05'?-40:lessonId==='HF-MAT-C-05-04'?-21:-9;
    const claimMax=lessonId==='HF-MAT-C-05-05'?40:lessonId==='HF-MAT-C-05-04'?21:12;
    if(!integer(v.claim,claimMin,claimMax)) throw new Error('Invalid claimed solution');
    const left=form==='quotient'?v.claim/a:a*v.claim+b,answer=v.claim===root?'Ja':'Nej';
    return {prompt:`En elev siger, at x = ${shown(v.claim)} er en løsning til ${display}. Har eleven ret?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Sæt elevens tal ind for x. En løsning skal gøre begge sider lige store.',
      solution:`Når x = ${shown(v.claim)}, er venstresiden ${form==='quotient'?`${shown(v.claim)} ÷ ${a}`:substituted(a,b,v.claim)} = ${form==='quotient'&&left%1!==0?`${v.claim}/${a}`:shown(left)}. Højresiden er ${shown(c)}. Påstanden er ${answer==='Ja'?'rigtig':'forkert'}.`};
  }
  if(type==='linearKind') {
    if(lessonId!=='HF-MAT-C-05-02'||![1,2].includes(v.degree)) throw new Error('Invalid equation degree');
    const displayKind=equation(a,b,c,v.degree),answer=v.degree===1?'Ja':'Nej';
    return {prompt:`Er ${displayKind} en førstegradsligning?`,answer,input:'choice',options:['Ja','Nej'],visual:{kind:'linearDegree',a,b,c,degree:v.degree},
      hint:'Se på den højeste potens af x. I en førstegradsligning står x i første potens.',
      solution:`${displayKind} er ${answer==='Ja'?'en førstegradsligning, fordi x står i første potens og koefficienten foran x ikke er nul':'ikke en førstegradsligning, fordi x² står i anden potens'}.`};
  }
  if(type==='linearBalance') {
    if(!['HF-MAT-C-05-03','HF-MAT-C-05-04','HF-MAT-C-05-05','HF-MAT-C-05-06'].includes(lessonId)||!['add','subtract','multiply','divide'].includes(v.operation)||!integer(v.amount,1,lessonId==='HF-MAT-C-05-03'?5:9)) throw new Error('Invalid balance operation');
    if(lessonId==='HF-MAT-C-05-04'||lessonId==='HF-MAT-C-05-06') {
      if(v.operation!==(b<0?'add':'subtract')||v.amount!==Math.abs(b)) throw new Error('Use the inverse of the constant on both sides');
    }
    if(lessonId==='HF-MAT-C-05-05'&&(v.operation!==(form==='quotient'?'multiply':'divide')||v.amount!==a)) throw new Error('Use the inverse multiplication rule');
    if(v.operation==='divide'&&c%v.amount!==0) throw new Error('Division must have an exact answer');
    const rhs={add:c+v.amount,subtract:c-v.amount,multiply:c*v.amount,divide:c/v.amount}[v.operation];
    const action={add:`lægger ${v.amount} til`,subtract:`trækker ${v.amount} fra`,multiply:`ganger med ${v.amount}`,divide:`dividerer med ${v.amount}`}[v.operation];
    return {prompt:`Du ${action} på begge sider af ${display}. Hvad bliver tallet på højresiden?`,answer:String(rhs),input:'number',visual:{...visual,operation:v.operation,amount:v.amount},
      hint:'Den samme regneoperation skal udføres på hver side af lighedstegnet.',
      solution:`Højresiden var ${shown(c)}. Når du ${action} på begge sider, bliver højresiden ${shown(rhs)}. Samme operation på venstresiden bevarer løsningen.`};
  }
  throw new Error('Invalid linear equation task');
}
function withParentheses(type,v) {
  const {a,inside,d,root}=v;
  if(!integer(a,2,5)||!integer(inside,-5,5)||inside===0||!integer(d,0,4)||a===d||!integer(root,-6,9)) throw new Error('Invalid parenthesis equation values');
  const expanded=a*inside,e=(a-d)*root+expanded;
  const signedX=n=>n===1?'x':n===-1?'−x':`${shown(n)}x`;
  const signedSide=(n,c)=>`${signedX(n)}${c===0?'':` ${c<0?'−':'+'} ${Math.abs(c)}`}`;
  const inner=`x ${inside<0?'−':'+'} ${Math.abs(inside)}`;
  const rhs=leftSide(d,e).replace(/^0x/,'');
  const display=`${a}(${inner}) = ${d===0?shown(e):rhs}`;
  const visual={kind:'linearParentheses',a,inside,d,e,...(type==='linearBalance'?{operation:'expand'}:{})};
  const expandedDisplay=`${leftSide(a,expanded)} = ${d===0?shown(e):rhs}`;
  const moveX=d===0?expandedDisplay:`${signedSide(a-d,expanded)} = ${shown(e)}`;
  const isolated=`${signedX(a-d)} = ${shown(e-expanded)}`;
  const solution=`${display}. Gang ${a} på begge led i parentesen: ${expandedDisplay}. ${d===0?'':`Træk ${d}x fra på begge sider: ${moveX}. `}${expanded<0?`Læg ${Math.abs(expanded)} til`:`Træk ${expanded} fra`} på begge sider: ${isolated}. Divider med ${shown(a-d)}: x = ${shown(root)}. Kontrol: ${a} × (${shown(root)} ${inside<0?'−':'+'} ${Math.abs(inside)}) = ${shown(d*root+e)}.`;
  if(type==='linearBalance') {
    if(v.operation!=='expand') throw new Error('Expand both terms in the parentheses');
    return {prompt:`Når du ganger ind i parentesen i ${display}, hvilket konstant led får venstresiden?`,answer:String(expanded),input:'number',visual,
      hint:`Gang ${a} med både x og ${shown(inside)}.`,solution:`${a} × (${shown(inside)}) = ${shown(expanded)}. Derfor bliver venstresiden ${leftSide(a,expanded)}.`};
  }
  if(type==='linearSolution') return {prompt:`Løs ligningen ${display}. Hvilken værdi har x?`,answer:String(root),input:'number',visual,
    hint:'Gang først ind i parentesen. Saml derefter x-led og tal på hver sin side.',solution};
  if(type==='linearClaim') {
    if(!integer(v.claim,-9,12)) throw new Error('Invalid claimed solution');
    const lhs=a*(v.claim+inside),right=d*v.claim+e,answer=lhs===right?'Ja':'Nej';
    return {prompt:`En elev foreslår x = ${shown(v.claim)} som løsning til ${display}. Er forslaget rigtigt?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Sæt tallet ind i den oprindelige ligning. Beregn parentesen før du ganger.',
      solution:`Ved x = ${shown(v.claim)} giver venstresiden ${a} × (${shown(v.claim+inside)}) = ${shown(lhs)} og højresiden ${shown(right)}. ${answer==='Ja'?'De er ens.':'De er forskellige.'}`};
  }
  throw new Error('Invalid parenthesis equation task');
}
function bothSides(type,v) {
  const {a,b,d,root}=v;
  if(v.mode!==undefined) {
    if(type!=='linearClaim'||!['identity','contradiction'].includes(v.mode)||!integer(a,1,6)||d!==a||!integer(b,-9,9)||b===0||!integer(v.claim,-9,12)) throw new Error('Invalid special equation values');
    const e=b+(v.mode==='contradiction'?1:0),display=`${leftSide(a,b)} = ${leftSide(d,e)}`;
    const visual={kind:'linearBothSides',a,b,d,e};
    const answer=v.mode==='identity'?'Ja':'Nej';
    return {prompt:`En elev foreslår x = ${shown(v.claim)} som løsning til ${display}. Er forslaget rigtigt?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:`Træk ${a===1?'x':`${a}x`} fra på begge sider. Hvad står der så tilbage?`,
      solution:`Når x-leddene fjernes fra ${display}, står ${shown(b)} = ${shown(e)}. ${answer==='Ja'?'Det er altid sandt, så alle reelle tal er løsninger.':'Det er aldrig sandt, så ligningen har ingen løsning.'}`};
  }
  if(!integer(a,2,6)||!integer(d,1,5)||a<=d||!integer(b,-9,9)||b===0||!integer(root,-6,9)) throw new Error('Invalid both-sides equation values');
  const e=(a-d)*root+b;
  const left=leftSide(a,b),right=leftSide(d,e),display=`${left} = ${right}`;
  const rightX=d===1?'x':`${d}x`;
  const visual={kind:'linearBothSides',a,b,d,e,...(type==='linearBalance'?{operation:'subtractX',amount:d}:{})};
  const afterX=`${leftSide(a-d,b)} = ${shown(e)}`;
  const afterConstant=`${a-d===1?'':a-d}x = ${shown(e-b)}`;
  const solution=`${display}. Træk ${rightX} fra på begge sider: ${afterX}. ${b<0?`Læg ${Math.abs(b)} til`:`Træk ${b} fra`} på begge sider: ${afterConstant}. ${a-d===1?`Så er x = ${shown(root)}.`:`Divider med ${a-d}: x = ${shown(root)}.`} Kontrol: ${shown(a*root+b)} = ${shown(d*root+e)}.`;
  if(type==='linearBalance') {
    if(v.operation!=='subtractX'||v.amount!==d) throw new Error('Subtract the right-hand x term on both sides');
    return {prompt:`Du trækker ${rightX} fra på begge sider af ${display}. Hvilket tal står nu foran x på venstresiden?`,answer:String(a-d),input:'number',visual,
      hint:`Træk koefficienten foran x på højresiden fra koefficienten på venstresiden.`,
      solution:`${a}x − ${rightX} = ${a-d===1?'':a-d}x. Efter samme operation på begge sider står ${afterX}.`};
  }
  if(type==='linearSolution') return {prompt:`Løs ligningen ${display}. Hvilken værdi har x?`,answer:String(root),input:'number',visual,
    hint:`Saml x-leddene på én side ved at trække ${rightX} fra på begge sider. Fjern derefter det konstante led.`,solution};
  if(type==='linearClaim') {
    if(!integer(v.claim,-9,12)) throw new Error('Invalid claimed solution');
    const lhs=a*v.claim+b,rhs=d*v.claim+e,answer=lhs===rhs?'Ja':'Nej';
    return {prompt:`En elev foreslår x = ${shown(v.claim)} som løsning til ${display}. Er forslaget rigtigt?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Sæt tallet ind på begge sider af den oprindelige ligning og sammenlign værdierne.',
      solution:`Ved x = ${shown(v.claim)} er venstresiden ${shown(lhs)} og højresiden ${shown(rhs)}. ${lhs===rhs?'De er ens, så forslaget passer.':'De er forskellige, så forslaget passer ikke.'}`};
  }
  throw new Error('Invalid both-sides task');
}
module.exports={compose};
