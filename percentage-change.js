const changes=[-40,-30,-25,-20,-15,-10,-5,5,10,15,20,25,30,40];
const fmt=n=>String(Math.round(n*100)/100).replace('.',',');

function compose(lessonId,type,v) {
  const lesson=Number(lessonId.slice(-2));
  if(lesson<5||lesson>7||!changes.includes(v.change)||!Number.isInteger(v.base)||v.base<100||v.base>1000||v.base%100) throw new Error('Ugyldig procentændring');
  const p=v.change,rate=p/100,factor=1+rate,final=v.base*(100+p)/100,up=p>0;
  const signed=p>0?`+${p}`:String(p),rateText=fmt(rate),factorText=fmt(factor);
  const story=`En pris er ${v.base} kr og ${up?'stiger':'falder'} med ${Math.abs(p)} %.`;
  const visual={kind:'changeBars',base:v.base,change:p};
  const solution=`Vækstraten er r = ${signed}/100 = ${rateText}. Fremskrivningsfaktoren er F = 1 + r = ${factorText}. Slutprisen er ${v.base} × ${factorText} = ${final} kr.`;
  const hint='Skriv procentændringen med fortegn, divider med 100, og læg 1 til for at få fremskrivningsfaktoren.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const targets={5:['sign','rule','meaning'],6:['factorRule','compare','whole'],7:['factor','operation','direction']};
    if(!targets[lesson].includes(v.target)) throw new Error('Ugyldigt delfærdighedsmål');
    const cases={
      sign:[`${story} Hvilket fortegn har vækstraten?`,up?'Positivt':'Negativt',up?'Negativt':'Positivt','Altid nul'],
      rule:[`${story} Hvilket regnestykke giver vækstraten r?`,`${signed}/100`,`${signed} × 100`,`1 + ${signed}`],
      meaning:[`${story} Hvad beskriver r?`,'Ændringen som decimaltal','Den nye pris i kroner','Antallet af varer'],
      factorRule:[`${story} Hvilken formel giver fremskrivningsfaktoren?`,'F = 1 + r','F = 100 + r','F = 1 − r for alle ændringer'],
      compare:[`${story} Hvor ligger fremskrivningsfaktoren?`,up?'Over 1':'Under 1',up?'Under 1':'Over 1','Præcis 1'],
      whole:[`${story} Hvad repræsenterer 1-tallet i F = 1 + r?`,'Hele begyndelsesværdien','Én krone','Én procent'],
      factor:[`${story} Hvilken faktor skal bruges?`,factorText,fmt(1-rate),fmt(rate)],
      operation:[`${story} Hvilket regnestykke finder slutprisen?`,`${v.base} × ${factorText}`,`${v.base} + ${factorText}`,`${v.base} × ${rateText}`],
      direction:[`${story} Hvordan skal slutprisen være i forhold til startprisen?`,up?'Højere':'Lavere',up?'Lavere':'Højere','Altid den samme']
    };
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    input='number';answer=lesson===5?rateText:lesson===6?factorText:String(final);
    prompt=lesson===5?`${story} Hvad er vækstraten r som decimaltal?`:lesson===6?`${story} Hvad er fremskrivningsfaktoren F?`:`${story} Hvad er den nye pris? Skriv kun tallet i kroner.`;
  } else if(type==='linearClaim') {
    if(!Number.isInteger(v.claim)||v.claim< -100||v.claim>1500) throw new Error('Ugyldigt procentforslag');
    const value=lesson===5?fmt(v.claim/100):lesson===6?fmt(1+v.claim/100):`${v.claim} kr`;
    answer=v.claim===(lesson===7?final:p)?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${story} En elev siger, at ${lesson===5?'vækstraten r':lesson===6?'fremskrivningsfaktoren F':'slutprisen'} er ${value}. Passer det?`;
  } else throw new Error('Ugyldig procentopgave');
  if(options&&new Set(options).size!==3&&type==='linearBalance') throw new Error('Svarmuligheder gentager hinanden');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,changes};
