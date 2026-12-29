const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const fmt=n=>String(Math.round(n*100)/100).replace('.',',');
const allowed=[5,10,15,20,25,30,40,50,60,75,80,125,150];

function compose(lessonId,type,v) {
  const lesson=Number(lessonId.slice(-2));
  if(lesson<1||lesson>4||!allowed.includes(v.percent)) throw new Error('Ugyldig procentværdi');
  const p=v.percent, decimal=fmt(p/100);
  let prompt,answer,input='choice',options,visual,hint,solution;
  if(lesson===1) {
    if(type==='linearBalance'&&!['meaning','fraction','whole'].includes(v.target)) throw new Error('Ugyldigt procentmål');
    if(type==='linearSolution'&&!['toDecimal','toPercent'].includes(v.mode)) throw new Error('Ugyldig omregning');
    if(type==='linearClaim'&&!valid(v.claim,0,200)) throw new Error('Ugyldigt procentforslag');
    visual={kind:'percentGrid',percent:p};
    solution=`${p} % betyder ${p}/100 af helheden og er ${decimal} som decimaltal.`;
    hint='Procent betyder pr. hundrede. Divider procenttallet med 100 for at få decimaltallet.';
    if(type==='linearBalance') {
      const cases={meaning:[`Hvad betyder ${p} %?`,`${p} ud af 100`,`${p} ud af 10`,`${p} hele`],fraction:[`Hvilken brøk svarer direkte til ${p} %?`,`${p}/100`,`${p}/10`,`100/${p}`],whole:[`Hvor mange felter er en hel figur i procentgitteret?`,'100','10','1000']};
      [prompt,answer,...options]=cases[v.target];options=[answer,...options];
    } else if(type==='linearSolution') {
      input='number';answer=v.mode==='toDecimal'?decimal:String(p);
      prompt=v.mode==='toDecimal'?`Skriv ${p} % som decimaltal.`:`Skriv ${decimal} som procenttal. Skriv kun tallet uden %-tegnet.`;
    } else if(type==='linearClaim') {
      answer=v.claim===p?'Ja':'Nej';options=['Ja','Nej'];
      prompt=`En elev siger, at ${decimal} svarer til ${v.claim} %. Er det rigtigt?`;
    }
  } else if(lesson===2) {
    if(!valid(v.whole,100,1000)||v.whole%100||p>80) throw new Error('Ugyldig helhed');
    const part=v.whole*p/100;
    if(type==='linearBalance'&&!['decimal','operation','whole'].includes(v.target)) throw new Error('Ugyldigt procentmål');
    if(type==='linearClaim'&&!valid(v.claim,0,1000)) throw new Error('Ugyldigt forslag');
    visual={kind:'percentBar',percent:p,label:`${v.whole} kr`,partLabel:'? kr'};
    solution=`${p} % = ${decimal}. ${v.whole} × ${decimal} = ${part} kr.`;
    hint='Omregn procenten til decimaltal, og gang derefter med hele beløbet.';
    if(type==='linearBalance') {
      const cases={decimal:[`Hvilket decimaltal bruger du til at finde ${p} %?`,decimal,fmt(p/10),String(p)],operation:[`Hvilket regnestykke finder ${p} % af ${v.whole} kr?`,`${v.whole} × ${decimal}`,`${v.whole} + ${p}`,`${v.whole} − ${p}`],whole:[`Hvad svarer 100 % til i denne opgave?`,`${v.whole} kr`,`${p} kr`,`${part} kr`]};
      [prompt,answer,...options]=cases[v.target];options=[answer,...options];
    } else if(type==='linearSolution') {input='number';answer=String(part);prompt=`En vare koster ${v.whole} kr. Hvor mange kroner er ${p} % af prisen? Skriv kun tallet.`;}
    else if(type==='linearClaim') {answer=v.claim===part?'Ja':'Nej';options=['Ja','Nej'];prompt=`En vare koster ${v.whole} kr. En elev siger, at ${p} % er ${v.claim} kr. Passer det?`;}
  } else if(lesson===3) {
    if(!valid(v.whole,20,200)||v.whole%20||p>80||v.whole*p%100) throw new Error('Ugyldig del og helhed');
    const part=v.whole*p/100;
    if(type==='linearBalance'&&!['numerator','denominator','operation'].includes(v.target)) throw new Error('Ugyldigt procentmål');
    if(type==='linearClaim'&&!valid(v.claim,0,200)) throw new Error('Ugyldigt forslag');
    visual={kind:'partOfWhole',whole:v.whole,part};
    solution=`Delen divideret med helheden: ${part}/${v.whole} × 100 = ${p} %.`;
    hint='Sæt delen over helheden og gang forholdet med 100.';
    if(type==='linearBalance') {
      const cases={numerator:[`${part} af ${v.whole} elever cykler. Hvilket tal skal øverst i brøken?`,String(part),String(v.whole),String(part+1)],denominator:[`${part} af ${v.whole} elever cykler. Hvad er helheden i procentberegningen?`,String(v.whole),String(part),String(v.whole+part)],operation:[`Hvilket regnestykke finder procentandelen af ${part} ud af ${v.whole}?`,`${part}/${v.whole} × 100`,`${v.whole}/${part} × 100`,`${part} × ${v.whole}`]};
      [prompt,answer,...options]=cases[v.target];options=[answer,...options];
    } else if(type==='linearSolution') {input='number';answer=String(p);prompt=`${part} af ${v.whole} elever cykler. Hvor mange procent er det? Skriv kun tallet.`;}
    else if(type==='linearClaim') {answer=v.claim===p?'Ja':'Nej';options=['Ja','Nej'];prompt=`${part} af ${v.whole} elever cykler. En elev svarer ${v.claim} %. Passer det?`;}
  } else {
    if(!valid(v.whole,200,1000)||v.whole%100||p>50) throw new Error('Ugyldig oprindelig pris');
    const paid=v.whole*(100-p)/100,remaining=100-p,factor=fmt(remaining/100);
    if(type==='linearBalance'&&!['remaining','factor','operation'].includes(v.target)) throw new Error('Ugyldigt procentmål');
    if(type==='linearClaim'&&!valid(v.claim,0,1500)) throw new Error('Ugyldigt prisforslag');
    visual={kind:'percentBar',percent:remaining,label:'Oprindelig pris: ? kr',partLabel:`${paid} kr`,unknownWhole:true};
    solution=`Efter ${p} % rabat er ${remaining} % tilbage. ${paid} ÷ ${factor} = ${v.whole} kr.`;
    hint='Den betalte pris er den del af den oprindelige pris, der er tilbage efter rabatten.';
    if(type==='linearBalance') {
      const cases={remaining:[`En vare sættes ned med ${p} %. Hvor mange procent betaler man?`,String(remaining),String(100+p),String(p+1)],factor:[`Hvilken faktor svarer til prisen efter ${p} % rabat?`,factor,fmt(1+p/100),fmt((110-p)/100)],operation:[`Efter ${p} % rabat koster varen ${paid} kr. Hvilket regnestykke finder den oprindelige pris?`,`${paid} ÷ ${factor}`,`${paid} × ${factor}`,`${paid} + ${p}`]};
      [prompt,answer,...options]=cases[v.target];options=[answer,...options];
    } else if(type==='linearSolution') {input='number';answer=String(v.whole);prompt=`Efter ${p} % rabat koster en vare ${paid} kr. Hvad kostede den før rabatten? Skriv kun tallet.`;}
    else if(type==='linearClaim') {answer=v.claim===v.whole?'Ja':'Nej';options=['Ja','Nej'];prompt=`Efter ${p} % rabat koster en vare ${paid} kr. En elev siger, at den oprindelige pris var ${v.claim} kr. Passer det?`;}
  }
  if(!prompt||!answer) throw new Error('Ugyldig procentopgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose};
