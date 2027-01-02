const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const decimal100=n=>(n/100).toFixed(2).replace('.',',');
const annualHundredths=rate=>{
  const numerator=BigInt(100+rate)**12n,denominator=100n**12n;
  return Number(((numerator-denominator)*10000n+denominator/2n)/denominator);
};
const monthlyHundredths=annual=>Math.round((Math.pow(1+annual/100,1/12)-1)*10000);
const {capitalCents,money}=require('./interest-foundation');

function composeMonthly(type,v) {
  if(!['toAnnual','toMonthly'].includes(v.mode)||!valid(v.rate,1,24)||v.mode==='toAnnual'&&![1,2,3,4].includes(v.rate)||v.mode==='toMonthly'&&![6,12,18,24].includes(v.rate)) throw new Error('Ugyldig renteomregning');
  const forward=v.mode==='toAnnual',answer100=forward?annualHundredths(v.rate):monthlyHundredths(v.rate);
  const visual={kind:'interestMonthly',mode:v.mode,rate:v.rate};
  const statement=forward?`En konto giver ${v.rate} % rente hver måned, og renterne bliver stående. Hvad er den effektive rente over 12 måneder?`:`En konto skal give ${v.rate} % effektiv rente over et år. Hvilken fast månedlig rente giver samme vækst over 12 måneder?`;
  const solution=forward?`Den månedlige faktor er 1 + ${v.rate}/100. Over 12 måneder er den samlede rente R = ((1 + ${v.rate}/100)^12 − 1) × 100 = ${decimal100(answer100)} %. Gang ikke blot ${v.rate} med 12.`:`Den årlige faktor er 1 + ${v.rate}/100. Den månedlige faktor er den positive 12.-rod af dette tal. Derfor er r = ((1 + ${v.rate}/100)^(1/12) − 1) × 100 = ${decimal100(answer100)} % pr. måned. Brug den uafrundede faktor ved kontrol.`;
  const hint=forward?'Gang den månedlige faktor 12 gange med sig selv, træk 1 fra og omregn til procent.':'Tag den positive 12.-rod af den årlige faktor, træk 1 fra og omregn til procent.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const cases={
      factor:[`${statement} Hvad er fremskrivningsfaktoren pr. måned?`,forward?decimal100(100+v.rate):'12.-roden af den årlige faktor',forward?String(v.rate):decimal100(100+v.rate),'12 gange den årlige faktor'],
      compound:[`${statement} Hvorfor kan man ikke blot gange den månedlige rente med 12?`,'Hver måneds rente beregnes også af tidligere renter','Renten er kun aktiv den første måned','Et år har færre end 12 måneder'],
      reverse:[`${statement} Hvilken operation finder en månedlig faktor fra en kendt årlig faktor?`,'Tag den positive 12.-rod','Divider den årlige faktor med 12','Træk 12 fra den årlige faktor']
    };
    if(!cases[v.target]) throw new Error('Ugyldigt rentemål');
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    input='number';answer=decimal100(answer100);prompt=`${statement} Skriv renten i procent afrundet til to decimaler, uden %-tegn.`;
  } else if(type==='linearClaim') {
    if(!valid(v.claimRate100,0,5000)) throw new Error('Ugyldigt renteforslag');
    answer=v.claimRate100===answer100?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${statement} En elev svarer ${decimal100(v.claimRate100)} %. Passer det afrundet til to decimaler?`;
  } else throw new Error('Ugyldig renteopgave');
  if(type==='linearBalance'&&new Set(options).size!==3) throw new Error('Svarmulighederne gentages');
  return {prompt,answer,input,options,visual,hint,solution};
}
function negativeTarget(v) {
  const before=capitalCents(v.principal,v.rate,v.years-1),after=capitalCents(v.principal,v.rate,v.years);
  const targetCents=Math.ceil((before+after)/200)*100;
  if(!(after<targetCents&&targetCents<=before)) throw new Error('Grænsen ligger ikke mellem terminerne');
  return {before,after,targetCents};
}
function composeNegative(type,v) {
  if(!valid(v.principal,500,5000)||v.principal%100||![-5,-10,-20].includes(v.rate)||!valid(v.years,2,5)||!['capital','threshold'].includes(v.mode)) throw new Error('Ugyldige værdier for negativ rente');
  const {before,after,targetCents}=negativeTarget(v),target=money(targetCents),factor=decimal100(100+v.rate);
  const visual={kind:'interestDecline',principal:v.principal,rate:v.rate,years:v.mode==='capital'?v.years:null,target:v.mode==='threshold'?target:null};
  const statement=v.mode==='capital'?`En tænkt konto starter med ${v.principal} kr og får ${v.rate} % rente pr. år uden andre ændringer.`:`En tænkt konto starter med ${v.principal} kr og får ${v.rate} % rente pr. år uden andre ændringer. Hvornår er kapitalen første gang under ${target} kr?`;
  const solution=v.mode==='capital'?`Den årlige faktor er ${factor}. Efter ${v.years} år er kapitalen K = ${v.principal} × ${factor}^${v.years} = ${money(after)} kr. Procenten trækkes fra det aktuelle beløb hver gang.`:`Den årlige faktor er ${factor}. Efter ${v.years-1} år står der ${money(before)} kr, stadig ikke under ${target} kr. Efter ${v.years} år står der ${money(after)} kr, som er under grænsen. Første hele termin er derfor ${v.years}.`;
  const hint=v.mode==='capital'?'En negativ rente giver en faktor mellem 0 og 1. Gang med faktoren for hvert år.':'Undersøg kapitalen efter de hele terminer omkring grænsen. Find første beløb, som er strengt mindre end grænsen.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const cases={
      factor:[`${statement} Hvilken faktor ganges med pr. år?`,factor,decimal100(100-v.rate),String(Math.abs(v.rate))],
      decline:[`${statement} Hvorfor bliver faldet i kroner mindre efter hvert år?`,'Procenten beregnes af en stadig mindre kapital','Rentesatsen bliver mindre for hvert år','Der trækkes samme beløb fra hvert år'],
      limit:[`${statement} Hvad betyder "første gang under" en grænse?`,'Den første hele termin hvor kapitalen er strengt mindre end grænsen','Den termin hvor kapitalen er lig med grænsen eller større','At alle tidligere terminer ignoreres']
    };
    if(!cases[v.target]) throw new Error('Ugyldigt rentemål');
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    input='number';answer=v.mode==='capital'?money(after):String(v.years);
    prompt=v.mode==='capital'?`${statement} Hvor mange kroner er der efter ${v.years} hele år? Skriv beløbet afrundet til øre.`:`${statement} Skriv det første hele antal rentetilskrivninger.`;
  } else if(type==='linearClaim') {
    if(v.mode==='capital') {
      if(!valid(v.claimCents,0,1000000)) throw new Error('Ugyldigt kapitalforslag');
      answer=v.claimCents===after?'Ja':'Nej';prompt=`${statement} En elev siger, at kapitalen efter ${v.years} år er ${money(v.claimCents)} kr. Passer det?`;
    } else {
      if(!valid(v.claimYears,0,10)) throw new Error('Ugyldigt terminsforslag');
      answer=v.claimYears===v.years?'Ja':'Nej';prompt=`${statement} En elev siger, at kapitalen er under grænsen første gang efter ${v.claimYears} hele terminer. Passer det?`;
    }
    options=['Ja','Nej'];
  } else throw new Error('Ugyldig renteopgave');
  if(type==='linearBalance'&&new Set(options).size!==3) throw new Error('Svarmulighederne gentages');
  return {prompt,answer,input,options,visual,hint,solution};
}
function crossing(v) {
  if(!valid(v.principal,1000,3000)||v.principal%100||!valid(v.gap,100,600)||v.gap%100||v.gap>v.principal/5||![2,5].includes(v.rate)||![10,15,20].includes(v.otherRate)||v.otherRate<=v.rate) throw new Error('Ugyldige opsparinger');
  const other=v.principal-v.gap;
  for(let n=1;n<=12;n++) if(capitalCents(other,v.otherRate,n)>capitalCents(v.principal,v.rate,n)) return n;
  throw new Error('Opsparingerne krydser ikke inden for modellen');
}
function composeComparison(type,v) {
  const n=crossing(v),other=v.principal-v.gap;
  const beforeA=capitalCents(v.principal,v.rate,n-1),beforeB=capitalCents(other,v.otherRate,n-1);
  const afterA=capitalCents(v.principal,v.rate,n),afterB=capitalCents(other,v.otherRate,n);
  const exact=Math.log(v.principal/other)/Math.log((100+v.otherRate)/(100+v.rate));
  const statement=`Konto A starter med ${v.principal} kr og får ${v.rate} % rente om året. Konto B starter med ${other} kr og får ${v.otherRate} % om året. Ingen andre ændringer sker.`;
  const solution=`A(t) = ${v.principal}(1 + ${v.rate}/100)^t og B(t) = ${other}(1 + ${v.otherRate}/100)^t. De sammenhængende modeller er lige store omkring t = ${exact.toFixed(2).replace('.',',')}. Efter ${n-1} hele terminer har A ${money(beforeA)} kr og B ${money(beforeB)} kr. Efter ${n} terminer har A ${money(afterA)} kr og B ${money(afterB)} kr. B er derfor først større efter ${n} hele terminer.`;
  const visual={kind:'interestCompare',principal:v.principal,other,rate:v.rate,otherRate:v.otherRate};
  const hint='Opstil en kapitalformel for hver konto. Sammenlign beløbene ved hele terminer omkring skæringen.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const cases={
      models:[`${statement} Hvilke to modeller beskriver kontiene?`,`A(t) = ${v.principal}(1 + ${v.rate}/100)^t og B(t) = ${other}(1 + ${v.otherRate}/100)^t`,`A(t) = ${v.principal} + ${v.rate}t og B(t) = ${other} + ${v.otherRate}t`,`A(t) = ${v.principal}(1 + ${v.otherRate}/100)^t og B(t) = ${other}(1 + ${v.rate}/100)^t`],
      start:[`${statement} Hvilken konto er størst ved t = 0?`,'Konto A','Konto B','De er lige store'],
      interpret:[`${statement} En digital løsning af A(t) = B(t) kan give et decimaltal. Hvordan bruges det ved årlig rentetilskrivning?`,'Sammenlign beløbene ved hele terminer omkring skæringen','Rund altid til nærmeste heltal','Læg de to renter sammen']
    };
    if(!cases[v.target]) throw new Error('Ugyldigt opsparingsmål');
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    input='number';answer=String(n);prompt=`${statement} Efter hvor mange hele rentetilskrivninger er B for første gang større end A?`;
  } else if(type==='linearClaim') {
    if(!valid(v.claimYears,0,12)) throw new Error('Ugyldigt overhalingsforslag');
    answer=v.claimYears===n?'Ja':'Nej';options=['Ja','Nej'];
    prompt=`${statement} En elev siger, at B er større end A første gang efter ${v.claimYears} hele terminer. Passer det?`;
  } else throw new Error('Ugyldig opsparingsopgave');
  if(type==='linearBalance'&&new Set(options).size!==3) throw new Error('Svarmulighederne gentages');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={composeMonthly,composeNegative,composeComparison,annualHundredths,monthlyHundredths,negativeTarget,crossing};
