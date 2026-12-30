const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const money=cents=>cents%100===0?String(cents/100):`${Math.floor(cents/100)},${String(cents%100).padStart(2,'0')}`;
const capitalCents=(principal,rate,years)=>{const denominator=100n**BigInt(years),numerator=BigInt(principal)*BigInt(100+rate)**BigInt(years)*100n;return Number((numerator+denominator/2n)/denominator);};

function compose(lessonId,type,v) {
  const index=Number(lessonId.slice(-2));
  if(index===6) return composeRate(type,v);
  if(index===7) return composeTerms(type,v);
  if(index<1||index>5||!valid(v.principal,500,5000)||v.principal%100||![2,5,10,15].includes(v.rate)||!valid(v.years,index===1?1:[2,4].includes(index)?2:1,index===1?1:[2,4,5].includes(index)?3:4)) throw new Error('Ugyldige renteværdier');
  const firstInterest=v.principal*v.rate,final=capitalCents(v.principal,v.rate,v.years);
  const visual=index===5?{kind:'interestReverse',final:money(final),rate:v.rate,years:v.years}:{kind:'interestTimeline',principal:v.principal,rate:v.rate,years:v.years};
  const statement=index===5?`Efter ${v.years} år står der ${money(final)} kr på en konto med ${v.rate} % årlig rente. Der var ingen andre indbetalinger.`:`Du sætter ${v.principal} kr på en konto med ${v.rate} % rente pr. år. Der er ingen andre indbetalinger eller gebyrer.`;
  const solution=index===1?`Renten efter første år er ${v.principal} × ${v.rate}/100 = ${money(firstInterest)} kr. Slutkapitalen er ${v.principal} + ${money(firstInterest)} = ${money(final)} kr.`:index===5?`K = K₀(1 + r)^n. Divider med hele faktoren: K₀ = K/(1 + r)^n. Med K = ${money(final)} kr bliver startkapitalen cirka ${v.principal} kr, afrundet til nærmeste krone.`:`Faktoren pr. år er 1 + ${v.rate}/100. Efter ${v.years} år er kapitalen K = ${v.principal} × (1 + ${v.rate}/100)^${v.years} = ${money(final)} kr. Hvert års rente beregnes af kapitalen efter forrige år.`;
  const hint=index===1?'Beregn rente i kroner ved at gange startkapitalen med renten som decimaltal.':index===5?'Divider slutkapitalen med den samlede fremskrivningsfaktor.':'Gang med samme fremskrivningsfaktor én gang for hvert år.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const targets={1:['start','term','interest'],2:['nextBase','factor','reason'],3:['formula','start','exponent'],4:['firstStep','repeat','exponent'],5:['unknown','factor','divide']};
    if(!targets[index].includes(v.target)) throw new Error('Ugyldigt rentemål');
    const cases={
      start:[`${statement} Hvad er startkapitalen?`,`${v.principal} kr`,`${v.rate} kr`,'Antallet af år'],
      term:[`${statement} Hvad betyder én termin her?`,'Ét år','Én krone','Hele opsparingens levetid'],
      interest:[`${statement} Hvilket regnestykke finder renten efter første år?`,`${v.principal} × ${v.rate}/100`,`${v.principal} + ${v.rate}`,`${v.principal} × ${v.rate}`],
      nextBase:[`${statement} Hvilket beløb beregnes renten af i år 2?`,'Kapitalen efter år 1','Den oprindelige startkapital','Kun renten fra år 1'],
      factor:[`${statement} Hvilken faktor ganges med for hvert år?`,money(100+v.rate).replace(/^1,/, '1,'),`${v.rate}/100`,String(v.rate)],
      reason:[`${statement} Hvorfor vokser renteindtægten over flere år?`,'Tidligere renter bliver en del af kapitalen','Rentesatsen stiger automatisk','Der lægges samme antal kroner til hvert år'],
      formula:[`${statement} Hvilken formel finder kapitalen efter n år?`,'K = K₀(1 + r)ⁿ','K = K₀ + r × n','K = r/K₀'],
      exponent:[`${statement} Hvad er n i K = K₀(1 + r)ⁿ?`,'Antal rentetilskrivninger','Renten i kroner','Startkapitalen']
      ,firstStep:[`${statement} Hvordan skrives kapitalen efter første termin?`,'K₁ = K₀(1 + r)','K₁ = K₀ + r','K₁ = K₀r²']
      ,repeat:[`${statement} Hvorfor står (1 + r) som en potens efter flere terminer?`,'Samme faktor ganges på én gang pr. termin','Renten lægges kun til én gang','Startkapitalen fordobles hvert år']
      ,unknown:[`Efter ${v.years} år står der ${money(final)} kr på kontoen med ${v.rate} % årlig rente. Hvilken størrelse søger vi?`,'Startkapitalen','Slutkapitalen','Antal terminer']
      ,divide:[`Efter ${v.years} år er kapitalen ${money(final)} kr med ${v.rate} % rente. Hvilket regnestykke finder startkapitalen?`,`${money(final)} ÷ (1 + ${v.rate}/100)^${v.years}`,`${money(final)} × (1 + ${v.rate}/100)^${v.years}`,`${money(final)} − ${v.rate}`]
    };
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    if(index===1&&!['interest','capital'].includes(v.mode)) throw new Error('Ugyldigt beregningsmål');
    input='number';answer=index===1&&v.mode==='interest'?money(firstInterest):money(final);
    prompt=index===1?`${statement} Hvor mange kroner er ${v.mode==='interest'?'renten efter første år':'kapitalen efter første år'}? Skriv kun tallet.`:index===5?`Efter ${v.years} år står der ${money(final)} kr på en konto med ${v.rate} % årlig rente. Der var ingen andre indbetalinger. Hvor mange kroner stod der ved begyndelsen? Afrund til nærmeste hele krone.`:`${statement} Hvad er kapitalen efter ${v.years} år? Skriv kun beløbet i kroner, afrundet til øre.`;
    if(index===5) answer=String(v.principal);
  } else if(type==='linearClaim') {
    if(!valid(v.claimCents,0,1000000)) throw new Error('Ugyldigt renteforslag');
    const expected=index===1&&v.mode==='interest'?firstInterest:index===5?v.principal*100:final;
    answer=v.claimCents===expected?'Ja':'Nej';options=['Ja','Nej'];
    prompt=index===5?`Efter ${v.years} år står der ${money(final)} kr på kontoen med ${v.rate} % årlig rente. En elev siger, at startkapitalen var ${money(v.claimCents)} kr. Passer det?`:`${statement} En elev siger, at ${index===1&&v.mode==='interest'?'renten efter første år':'kapitalen efter '+v.years+' år'} er ${money(v.claimCents)} kr. Passer det?`;
  } else throw new Error('Ugyldig renteopgave');
  if(!prompt||!answer||type==='linearBalance'&&new Set(options).size!==3) throw new Error('Ugyldig renteopgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
function composeRate(type,v) {
  if(!valid(v.principal,500,5000)||v.principal%100||![-10,-5,2,5,10,15].includes(v.rate)||!valid(v.years,2,3)) throw new Error('Ugyldige renteværdier');
  const final=capitalCents(v.principal,v.rate,v.years),shownFinal=money(final),factor=(1+v.rate/100).toFixed(2).replace('.',',');
  const visual={kind:'interestRate',principal:v.principal,final:shownFinal,years:v.years};
  const statement=`En konto ændrer sig fra ${v.principal} kr til ${shownFinal} kr på ${v.years} år uden andre indbetalinger. Renten er den samme hvert år.`;
  const solution=`K/K₀ = ${shownFinal}/${v.principal}. Den positive ${v.years===2?'kvadrat':'kubik'}rod giver faktoren ${factor} pr. år. Derfor er r = ${factor} − 1 = ${v.rate} %. Ved afrundede slutbeløb kontrolleres renten ved at indsætte den i kapitalformlen.`;
  const hint='Divider slutkapitalen med startkapitalen, tag roden svarende til antal terminer, træk 1 fra og gang med 100.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const cases={
      ratio:[`${statement} Hvad beregner K/K₀?`,'Den samlede fremskrivningsfaktor','Renten i kroner efter første år','Antal rentetilskrivninger'],
      root:[`${statement} Hvilken regneoperation giver faktoren for ét år?`,v.years===2?'Tag kvadratroden af K/K₀':'Tag kubikroden af K/K₀','Divider den samlede procentændring med antal år','Træk startkapitalen fra slutkapitalen'],
      subtract:[`${statement} Efter at have fundet faktoren pr. år, hvordan finder du renten i procent?`,'Træk 1 fra faktoren og gang med 100','Gang faktoren med antal år','Træk 100 fra slutkapitalen']
    };
    if(!cases[v.target]) throw new Error('Ugyldigt rentemål');
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    input='number';answer=String(v.rate);
    prompt=`${statement} Hvad er renten pr. år i procent? Afrund til nærmeste hele procent. Skriv kun tallet.`;
  } else if(type==='linearClaim') {
    if(!valid(v.claimRate,-50,50)) throw new Error('Ugyldigt renteforslag');
    answer=v.claimRate===v.rate?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${statement} En elev siger, at renten er ${v.claimRate} % pr. år. Passer det?`;
  } else throw new Error('Ugyldig renteopgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
function composeTerms(type,v) {
  if(!valid(v.principal,500,5000)||v.principal%100||![2,5,10,15].includes(v.rate)||!valid(v.years,2,5)) throw new Error('Ugyldige renteværdier');
  const before=capitalCents(v.principal,v.rate,v.years-1),after=capitalCents(v.principal,v.rate,v.years);
  const targetCents=Math.floor((before+after)/200)*100;
  if(targetCents<=before||targetCents>after) throw new Error('Målbeløbet ligger ikke mellem to terminer');
  const target=money(targetCents),visual={kind:'interestTarget',principal:v.principal,rate:v.rate,target};
  const statement=`Du sætter ${v.principal} kr på en konto med ${v.rate} % rente pr. år. Der er ingen andre indbetalinger. Hvornår er der mindst ${target} kr?`;
  const solution=`K = K₀(1 + r)ⁿ. Efter ${v.years-1} hele terminer er der ${money(before)} kr, stadig under målet ${target} kr. Efter ${v.years} terminer er der ${money(after)} kr, mindst målet. Svaret er derfor ${v.years} terminer. Et decimaltal fra logaritmer skal her omsættes til første hele termin, der opfylder uligheden.`;
  const hint='Sammenlign kapitalen efter hele terminer omkring målbeløbet. Vælg den første termin, hvor kapitalen når målet.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const cases={
      exponent:[`${statement} Hvilken størrelse er ubekendt i K = K₀(1 + r)ⁿ?`,'Eksponenten n','Startkapitalen K₀','Renten r'],
      logarithm:[`${statement} Hvilket værktøj kan isolere n i ligningen?`,'Logaritmer','Kvadratroden af K alene','At lægge r til K'],
      interpretation:[`${statement} Hvordan bruges et beregnet n med decimaler her?`,'Kontrollér de hele terminer omkring tallet og vælg den første, der når målet','Afrund altid til nærmeste heltal','Brug tallet som kroner i stedet for terminer']
    };
    if(!cases[v.target]) throw new Error('Ugyldigt rentemål');
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    input='number';answer=String(v.years);prompt=`${statement} Skriv det første hele antal rentetilskrivninger.`;
  } else if(type==='linearClaim') {
    if(!valid(v.claimYears,0,10)) throw new Error('Ugyldigt terminsforslag');
    answer=v.claimYears===v.years?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${statement} En elev siger, at målet nås første gang efter ${v.claimYears} hele terminer. Passer det?`;
  } else throw new Error('Ugyldig renteopgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,capitalCents,money};
