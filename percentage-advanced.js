const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const fmt=n=>String(Math.round(n*100)/100).replace('.',',');
const changes=[-30,-20,-10,10,20,30];

function compose(lessonId,type,v) {
  const lesson=Number(lessonId.slice(-2));
  if(lesson<8||lesson>10) throw new Error('Ugyldig procentlektion');
  let prompt,answer,input='choice',options,visual,hint,solution;
  if(lesson===8) {
    if(!valid(v.base,100,1000)||v.base%100||![-40,-30,-25,-20,-15,-10,-5,5,10,15,20,25,30,40].includes(v.change)) throw new Error('Ugyldige ændringsværdier');
    const final=v.base*(100+v.change)/100,difference=final-v.base;
    visual={kind:'compareValues',before:v.base,after:final,unit:'kr'};
    solution=`Ændringen er ${final} − ${v.base} = ${difference} kr. Divider med begyndelsesværdien: (${final} − ${v.base})/${v.base} × 100 = ${v.change} %.`;
    hint='Sammenlign ændringen med den værdi, du begyndte med.';
    if(type==='linearBalance') {
      if(!['difference','reference','sign'].includes(v.target)) throw new Error('Ugyldigt ændringsmål');
      const cases={difference:[`Prisen går fra ${v.base} kr til ${final} kr. Hvilket regnestykke finder ændringen i kroner?`,`${final} − ${v.base}`,`${v.base} − ${final}`,`${final} + ${v.base}`],reference:[`Prisen går fra ${v.base} kr til ${final} kr. Hvilken værdi skal procentændringen sammenlignes med?`,`${v.base} kr`,`${final} kr`,`${Math.abs(difference)} kr`],sign:[`Prisen går fra ${v.base} kr til ${final} kr. Hvilket fortegn har den procentvise ændring?`,v.change>0?'Positivt':'Negativt',v.change>0?'Negativt':'Positivt','Altid nul']};
      [prompt,answer,...options]=cases[v.target];options=[answer,...options];
    } else if(type==='linearSolution') {input='number';answer=String(v.change);prompt=`Prisen går fra ${v.base} kr til ${final} kr. Hvad er den procentvise ændring? Skriv tallet med fortegn, uden %-tegnet.`;}
    else if(type==='linearClaim') {if(!valid(v.claim,-100,100)) throw new Error('Ugyldigt forslag');answer=v.claim===v.change?'Ja':'Nej';options=['Ja','Nej'];prompt=`Prisen går fra ${v.base} kr til ${final} kr. En elev siger, at ændringen er ${v.claim} %. Passer det?`;}
  } else if(lesson===9) {
    if(!valid(v.base,100,1000)||v.base%100||!changes.includes(v.first)||!changes.includes(v.second)) throw new Error('Ugyldige gentagne ændringer');
    const intermediate=v.base*(100+v.first)/100,final=v.base*(100+v.first)*(100+v.second)/10000;
    visual={kind:'successiveChanges',base:v.base,first:v.first,second:v.second};
    solution=`Først ${v.base} × ${fmt(1+v.first/100)} = ${intermediate} kr. Derefter ${intermediate} × ${fmt(1+v.second/100)} = ${final} kr. Den anden ændring beregnes af den nye værdi.`;
    hint='Brug den første nye værdi som grundlag for den anden procentændring.';
    if(type==='linearBalance') {
      if(!['firstFactor','secondFactor','order'].includes(v.target)) throw new Error('Ugyldigt ændringsmål');
      const cases={firstFactor:[`En pris på ${v.base} kr ændres først med ${v.first} % og dernæst med ${v.second} %. Hvilken faktor bruges først?`,fmt(1+v.first/100),fmt(v.first/100),fmt(1-v.first/100)],secondFactor:[`Efter en ændring på ${v.first} % følger ${v.second} %. Hvilken faktor bruges ved den anden ændring?`,fmt(1+v.second/100),fmt(v.second/100),fmt(1-v.second/100)],order:[`En pris ændres først med ${v.first} % og derefter med ${v.second} %. Hvad beregnes den anden procentændring af?`,'Værdien efter første ændring','Den oprindelige værdi','Forskellen mellem procenttallene']};
      [prompt,answer,...options]=cases[v.target];options=[answer,...options];
    } else if(type==='linearSolution') {input='number';answer=String(final);prompt=`En pris er ${v.base} kr. Først ændres den med ${v.first} %, derefter med ${v.second} %. Hvad er slutprisen? Skriv kun tallet i kroner.`;}
    else if(type==='linearClaim') {if(!valid(v.claim,0,1800)) throw new Error('Ugyldigt forslag');answer=v.claim===final?'Ja':'Nej';options=['Ja','Nej'];prompt=`En pris på ${v.base} kr ændres først med ${v.first} % og dernæst med ${v.second} %. En elev får ${v.claim} kr. Passer det?`;}
  } else {
    if(![20,25,40,50].includes(v.before)||!valid(v.after,5,90)||v.after===v.before||Math.abs(v.after-v.before)>20||v.after%5) throw new Error('Ugyldige procentandele');
    const points=v.after-v.before,relative=fmt(points/v.before*100);
    visual={kind:'percentPoints',before:v.before,after:v.after};
    solution=`Forskellen er ${v.after} − ${v.before} = ${points} procentpoint. Relativt til ${v.before} % er ændringen (${points}/${v.before}) × 100 = ${relative} %.`;
    hint='Procentpoint er forskellen mellem to procenttal. Relativ procentændring sammenlignes med den første andel.';
    if(type==='linearBalance') {
      if(!['points','reference','relative'].includes(v.target)) throw new Error('Ugyldigt ændringsmål');
      const cases={points:[`Andelen går fra ${v.before} % til ${v.after} %. Hvilket regnestykke finder ændringen i procentpoint?`,`${v.after} − ${v.before}`,`${v.before} − ${v.after}`,`${v.after} + ${v.before}`],reference:[`Andelen går fra ${v.before} % til ${v.after} %. Hvilken andel er grundlaget for den relative procentændring?`,`${v.before} %`,`${v.after} %`,'100 %'],relative:[`Andelen går fra ${v.before} % til ${v.after} %. Hvad er forskellen mellem procentpoint og relativ procent?`,'Procentpoint er direkte forskel; relativ procent sammenlignes med startandelen','De er altid det samme tal','Procentpoint findes ved at gange med 100']};
      [prompt,answer,...options]=cases[v.target];options=[answer,...options];
    } else if(type==='linearSolution') {
      if(!['points','relative'].includes(v.mode)) throw new Error('Ugyldigt beregningsmål');
      input='number';answer=v.mode==='points'?String(points):relative;
      prompt=`Andelen går fra ${v.before} % til ${v.after} %. Hvad er ændringen i ${v.mode==='points'?'procentpoint':'procent relativt til startandelen'}? Skriv kun tallet med fortegn${v.mode==='relative'?', afrundet til to decimaler':''}.`;
    } else if(type==='linearClaim') {if(!valid(v.claim,-50,50)) throw new Error('Ugyldigt forslag');answer=v.claim===points?'Ja':'Nej';options=['Ja','Nej'];prompt=`Andelen går fra ${v.before} % til ${v.after} %. En elev siger, at det er en ændring på ${v.claim} procentpoint. Passer det?`;}
  }
  if(!prompt||!answer||type==='linearBalance'&&new Set(options).size!==3) throw new Error('Ugyldig procentopgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,changes};
