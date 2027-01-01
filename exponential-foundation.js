const lessons=['HF-MAT-C-11-01','HF-MAT-C-11-02','HF-MAT-C-11-03','HF-MAT-C-11-04','HF-MAT-C-11-05','HF-MAT-C-11-06'];
const rates=[-50,-25,-20,-10,-5,5,10,20,25,50];
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace('-', '−').replace('.', ',');
function exact(num,den) {
  const sign=num<0n?'-':'',value=num<0n?-num:num,whole=value/den,rest=value%den;
  if(rest===0n) return `${sign}${whole}`;
  if(!/^10*$/.test(String(den))) throw new Error('Eksakt decimal kræver en tierpotens som nævner');
  return `${sign}${whole}.${String(rest).padStart(String(den).length-1,'0').replace(/0+$/,'')}`;
}
function factor(rate) {return exact(BigInt(100+rate),100n);}
function exponential(b,rate,x) {return exact(BigInt(b)*BigInt(100+rate)**BigInt(x),100n**BigInt(x));}
function linear(b,rate,x) {return String(b+(b*rate/100)*x);}
function difference(b,rate,x) {return exact(BigInt(b)*BigInt(100+rate)**BigInt(x)-BigInt(b+(b*rate/100)*x)*100n**BigInt(x),100n**BigInt(x));}

function compose(lessonId,type,v) {
  if(lessonId==='HF-MAT-C-11-05') return composeRateConnection(type,v);
  if(lessonId==='HF-MAT-C-11-06') return composeFunctionValue(type,v);
  if(!lessons.includes(lessonId)||!integer(v.b,100,1000)||v.b%100||!(rates.includes(v.rate)||lessonId.endsWith('04')&&v.rate===0)||!integer(v.x,2,3)||lessonId.endsWith('01')&&Number(linear(v.b,v.rate,v.x))<0) throw new Error('Ugyldige eksponentielle værdier');
  if(lessonId.endsWith('04')) return composeDirection(type,v);
  const startLesson=lessonId.endsWith('03');
  const intro=startLesson?`En eksponentiel funktion har fremskrivningsfaktoren a = ${shown(factor(v.rate))}. Efter ét trin er f(1) = ${shown(exponential(v.b,v.rate,1))}.`:`Startværdien er ${v.b}. Ændringen pr. trin er ${shown(v.rate)} %. Vi ser på trin x = ${v.x}.`;
  const visual={kind:'exponentialGrowth',b:v.b,rate:v.rate,x:v.x,compareLinear:lessonId.endsWith('01')};
  const exp=exponential(v.b,v.rate,v.x),lin=linear(v.b,v.rate,v.x),a=factor(v.rate);
  const solution=lessonId.endsWith('01')?`Lineær ændring bruger det samme beløb: ${v.b} · (${shown(v.rate)}/100) = ${shown(v.b*v.rate/100)} pr. trin. Ved x = ${v.x} er værdien ${shown(lin)}. Eksponentiel ændring ganger hver gang med ${shown(a)}: ${v.b} · ${shown(a)}^${v.x} = ${shown(exp)}. Procenten er konstant, men beløbet der lægges til eller trækkes fra ændrer sig.`:startLesson?`I f(x) = b · a^x gælder a^0 = 1. Derfor er f(0) = b. Med f(1) = ${shown(exponential(v.b,v.rate,1))} og a = ${shown(a)} får vi b = f(1)/a = ${shown(v.b)}. Kontrol: ${shown(v.b)} · ${shown(a)} = ${shown(exponential(v.b,v.rate,1))}.`:`Fremskrivningsfaktoren er a = 1 + r = 1 + (${shown(v.rate)}/100) = ${shown(a)}. Hvert trin ganges den aktuelle værdi med ${shown(a)}. Ved x = ${v.x} er værdien ${v.b} · ${shown(a)}^${v.x} = ${shown(exp)}.`;
  const hint=lessonId.endsWith('01')?'Ved lineær ændring lægger du samme beløb til hver gang. Ved eksponentiel ændring ganger du den aktuelle værdi med samme faktor.':startLesson?'Brug f(0) = b · a^0 = b. Hvis du kender en senere værdi, dividerer du med den tilsvarende potens af a.':'Skriv procenten som decimaltal r, og beregn a = 1 + r. Gang med a for hvert trin.';
  let prompt,answer,input='number',options;
  if(type==='linearBalance') {
    input='choice';
    if(lessonId.endsWith('01')) {
      if(v.target==='linear') {answer='Samme beløb pr. trin';options=[answer,'Samme procent af den aktuelle værdi pr. trin','Samme slutværdi ved alle trin'];prompt=`${intro} Hvad kendetegner lineær udvikling?`;}
      else if(v.target==='exponential') {answer='Samme procent af den aktuelle værdi pr. trin';options=[answer,'Samme beløb pr. trin','Samme startværdi er nok'];prompt=`${intro} Hvad kendetegner eksponentiel udvikling?`;}
      else if(v.target==='formula') {answer='f(x) = b · a^x';options=[answer,'f(x) = ax + b','f(x) = b + a^x'];prompt=`${intro} Hvilken forskrift beskriver eksponentiel udvikling?`;}
      else throw new Error('Ugyldigt vækstmål');
    } else if(startLesson) {
      if(v.target==='zero') {answer='a^0 = 1, når a > 0';options=[answer,'a^0 = 0','a^0 = a'];prompt=`${intro} Hvorfor er f(0) lig begyndelsesværdien b?`;}
      else if(v.target==='axis') {answer='Grafen skærer y-aksen ved x = 0';options=[answer,'Grafen skærer x-aksen ved x = 0','Begyndelsesværdien findes ved x = 1'];prompt=`${intro} Hvor kan b aflæses på grafen?`;}
      else if(v.target==='meaning') {answer='Værdien før det første trin';options=[answer,'Ændringen pr. trin','Antallet af trin'];prompt=`${intro} Hvad betyder b i situationen?`;}
      else throw new Error('Ugyldigt begyndelsesværdimål');
    } else {
      if(v.target==='meaning') {answer='Værdien ganges med samme faktor for hvert trin';options=[answer,'Det samme tal lægges til hvert trin','Faktoren er altid startværdien'];prompt=`${intro} Hvad betyder fremskrivningsfaktoren a?`;}
      else if(v.target==='comparison') {answer=v.rate>0?'Større end 1':'Mellem 0 og 1';options=['Større end 1','Mellem 0 og 1','Lig 0'];prompt=`${intro} Hvor ligger fremskrivningsfaktoren a?`;}
      else if(v.target==='rule') {answer='a = 1 + r, når r er skrevet som decimaltal';options=[answer,'a = r, når r er skrevet som procenttal','a = b + r'];prompt=`${intro} Hvordan beregner du a ud fra vækstraten r?`;}
      else throw new Error('Ugyldigt faktormål');
    }
  } else if(type==='linearSolution') {
    if(lessonId.endsWith('01')) {
      if(v.mode==='linear') {answer=lin;prompt=`${intro} Start ved ${v.b} og læg ${shown(v.rate)} % af STARTVÆRDIEN til ved hvert trin. Hvad bliver værdien ved x = ${v.x}?`;}
      else if(v.mode==='exponential') {answer=exp;prompt=`${intro} Brug ${shown(v.rate)} % af den AKTUELLE værdi ved hvert trin. Hvad bliver værdien ved x = ${v.x}?`;}
      else if(v.mode==='difference') {answer=difference(v.b,v.rate,v.x);prompt=`${intro} Beregn eksponentiel værdi minus lineær værdi ved x = ${v.x}. Skriv et tal med fortegn.`;}
      else throw new Error('Ugyldigt vækstregnestykke');
    } else if(startLesson) {
      answer=String(v.b);
      if(v.mode==='fromOne') prompt=`${intro} Hvad var begyndelsesværdien b? Brug f(1) = b · a.`;
      else if(v.mode==='fromX') prompt=`En eksponentiel funktion har a = ${shown(a)} og f(${v.x}) = ${shown(exp)}. Hvad var begyndelsesværdien b? Skriv tallet.`;
      else throw new Error('Ugyldigt begyndelsesværdiregnestykke');
    } else {
      if(v.mode==='factor') {answer=a;prompt=`${intro} Hvad er fremskrivningsfaktoren a? Skriv tallet som decimaltal.`;}
      else if(v.mode==='value') {answer=exp;prompt=`${intro} Beregn værdien efter ${v.x} trin med fremskrivningsfaktoren. Skriv kun tallet.`;}
      else throw new Error('Ugyldigt faktorregnestykke');
    }
  } else if(type==='linearClaim') {
    input='choice';options=['Ja','Nej'];
    if(lessonId.endsWith('01')) {
      if(typeof v.claimValue!=='string'||!/^-?\d+(?:\.\d{1,6})?$/.test(v.claimValue)) throw new Error('Ugyldig påstået værdi');
      answer=v.claimValue===exp?'Ja':'Nej';prompt=`${intro} En elev siger, at den eksponentielle værdi ved x = ${v.x} er ${shown(v.claimValue)}. Har eleven ret?`;
    } else if(startLesson) {
      if(!integer(v.claimB,0,1200)) throw new Error('Ugyldig påstået begyndelsesværdi');
      answer=v.claimB===v.b?'Ja':'Nej';prompt=`${intro} En elev siger, at begyndelsesværdien er ${v.claimB}. Har eleven ret?`;
    } else {
      if(!integer(v.claimFactor100,50,150)) throw new Error('Ugyldig påstået faktor');
      answer=v.claimFactor100===100+v.rate?'Ja':'Nej';prompt=`${intro} En elev siger, at fremskrivningsfaktoren er ${shown(exact(BigInt(v.claimFactor100),100n))}. Har eleven ret?`;
    }
  } else throw new Error('Ugyldig eksponentiel opgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
function composeFunctionValue(type,v) {
  if(!integer(v.b,100,1000)||v.b%100||!rates.includes(v.rate)||!integer(v.x,2,3)) throw new Error('Ugyldige funktionsværdier');
  const a=factor(v.rate), f1=exponential(v.b,v.rate,1), fx=exponential(v.b,v.rate,v.x);
  const power=exact(BigInt(100+v.rate)**BigInt(v.x),100n**BigInt(v.x));
  const change=exact(BigInt(v.b)*BigInt(100+v.rate)**BigInt(v.x)-BigInt(v.b)*100n**BigInt(v.x),100n**BigInt(v.x));
  const intro=`f(x) = ${v.b} · ${shown(a)}^x. x er antal trin, og f(x) er værdien efter x trin.`;
  const visual={kind:'exponentialGrowth',b:v.b,rate:v.rate,x:v.x,compareLinear:false};
  const solution=`Sæt x = ${v.x} i forskriften. Potensen er ${shown(a)}^${v.x} = ${shown(power)}. Gang med begyndelsesværdien: f(${v.x}) = ${v.b} · ${shown(power)} = ${shown(fx)}. Ændringen fra start er ${shown(fx)} − ${v.b} = ${shown(change)}.`;
  const hint='Indsæt x i forskriften, beregn potensen først, og gang derefter med begyndelsesværdien b.';
  let prompt,answer,input='number',options;
  if(type==='linearBalance') {
    input='choice';
    if(v.target==='exponent') {answer=`Faktoren ${shown(a)} ganges ${v.x} gange`;options=[answer,`Begyndelsesværdien ${v.b} lægges til ${v.x} gange`,'Eksponenten ganges direkte med begyndelsesværdien'];prompt=`${intro} Hvad betyder eksponenten ${v.x} i ${shown(a)}^${v.x}?`;}
    else if(v.target==='order') {answer='Beregn potensen, og gang derefter med b';options=[answer,'Læg b til eksponenten','Gang først b med x, og læg a til'];prompt=`${intro} Hvilken regnerækkefølge giver f(${v.x})?`;}
    else throw new Error('Ugyldigt funktionsværdimål');
  } else if(type==='linearSolution') {
    if(v.mode==='power') {answer=power;prompt=`${intro} Beregn kun potensen ${shown(a)}^${v.x}. Skriv tallet.`;}
    else if(v.mode==='value') {answer=fx;prompt=`${intro} Beregn f(${v.x}). Skriv tallet.`;}
    else if(v.mode==='first') {answer=f1;prompt=`${intro} Beregn f(1) som første trin. Skriv tallet.`;}
    else if(v.mode==='change') {answer=change;prompt=`${intro} Beregn f(${v.x}) − f(0). Skriv ændringen med fortegn.`;}
    else throw new Error('Ugyldigt funktionsværdiregnestykke');
  } else if(type==='linearClaim') {
    if(typeof v.claimValue!=='string'||!/^-?\d+(?:\.\d{1,6})?$/.test(v.claimValue)) throw new Error('Ugyldig påstået funktionsværdi');
    input='choice';options=['Ja','Nej'];answer=v.claimValue===fx?'Ja':'Nej';prompt=`${intro} En elev siger, at f(${v.x}) = ${shown(v.claimValue)}. Har eleven ret?`;
  } else throw new Error('Ugyldig eksponentiel opgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
function composeRateConnection(type,v) {
  const allowed=[-25,-20,-10,-5,-4.2,-3.5,-0.5,0.5,3.5,4.2,5,10,20,25];
  if(!integer(v.b,100,1000)||v.b%100||!allowed.includes(v.rate)||!integer(v.x,2,3)) throw new Error('Ugyldige vækstrateværdier');
  const tenths=Math.round(v.rate*10),factorValue=exact(BigInt(1000+tenths),1000n),rateValue=exact(BigInt(tenths),1000n);
  const finalValue=exact(BigInt(v.b)*BigInt(1000+tenths)**BigInt(v.x),1000n**BigInt(v.x));
  const intro=`En værdi ændres med ${shown(v.rate)} % pr. trin. Begyndelsesværdien er ${v.b}.`;
  const visual={kind:'exponentialGrowth',b:v.b,rate:v.rate,x:v.x,compareLinear:false};
  const solution=`Vækstraten som decimaltal er r = ${shown(rateValue)}. Derfor er a = 1 + r = ${shown(factorValue)}. Omvendt er r = a − 1, og ændringen i procent er 100 · r = ${shown(v.rate)} %. Efter ${v.x} trin er værdien ${v.b} · ${shown(factorValue)}^${v.x} = ${shown(finalValue)}.`;
  const hint='Skriv procenten som decimaltal. Læg 1 til for at få a, eller træk 1 fra a og gang med 100 for at få procenten.';
  let prompt,answer,input='number',options;
  if(type==='linearBalance') {
    input='choice';
    if(v.target==='rule') {answer='a = 1 + r';options=[answer,'a = r','a = 100 + r'];prompt=`${intro} Hvilken formel forbinder fremskrivningsfaktoren a og vækstraten r som decimaltal?`;}
    else if(v.target==='direction') {answer=v.rate>0?'Stigning':'Fald';options=['Stigning','Fald','Ingen ændring'];prompt=`a er ${shown(factorValue)}. Hvad betyder det for værdien ved hvert trin?`;}
    else throw new Error('Ugyldigt vækstratemål');
  } else if(type==='linearSolution') {
    if(v.mode==='factor') {answer=factorValue;prompt=`${intro} Beregn fremskrivningsfaktoren a. Skriv decimaltallet.`;}
    else if(v.mode==='rate') {answer=rateValue;prompt=`Fremskrivningsfaktoren er a = ${shown(factorValue)}. Beregn vækstraten r som decimaltal med fortegn.`;}
    else if(v.mode==='percent') {answer=String(v.rate);prompt=`Fremskrivningsfaktoren er a = ${shown(factorValue)}. Hvad er den procentvise ændring pr. trin? Skriv procenttallet med fortegn.`;}
    else if(v.mode==='value') {answer=finalValue;prompt=`${intro} Beregn værdien efter ${v.x} trin ved hjælp af a. Skriv tallet.`;}
    else throw new Error('Ugyldigt vækstrateregnestykke');
  } else if(type==='linearClaim') {
    if(!integer(v.claimTenths,-250,250)) throw new Error('Ugyldig påstået vækstrate');
    input='choice';options=['Ja','Nej'];answer=v.claimTenths===tenths?'Ja':'Nej';prompt=`Fremskrivningsfaktoren er a = ${shown(factorValue)}. En elev siger, at ændringen er ${shown(exact(BigInt(v.claimTenths),10n))} % pr. trin. Har eleven ret?`;
  } else throw new Error('Ugyldig eksponentiel opgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
function composeDirection(type,v) {
  const a=factor(v.rate), f1=exponential(v.b,v.rate,1), fx=exponential(v.b,v.rate,v.x);
  const direction=v.rate>0?'voksende':v.rate<0?'aftagende':'konstant';
  const intro=`f(x) = ${v.b} · ${shown(a)}^x. Begyndelsesværdien er positiv, og a = ${shown(a)}.`;
  const visual={kind:'exponentialGrowth',b:v.b,rate:v.rate,x:v.x,compareLinear:false};
  const solution=`Når x øges med 1, ganges den aktuelle værdi med a = ${shown(a)}. ${shown(a)} er ${v.rate>0?'større end 1':v.rate<0?'mellem 0 og 1':'lig 1'}, så grafen er ${direction}. f(0) = ${v.b}, f(1) = ${shown(f1)}, og f(${v.x}) = ${shown(fx)}.`;
  const hint='Sammenlign a med 1. Beregn derefter værdier ved at gange med a for hvert trin.';
  let prompt,answer,input='number',options;
  if(type==='linearBalance') {
    input='choice';
    if(v.target==='direction') {answer=direction;options=['voksende','aftagende','konstant'];prompt=`${intro} Hvordan udvikler grafen sig, når x vokser?`;}
    else if(v.target==='reason') {answer=v.rate>0?'a > 1':v.rate<0?'0 < a < 1':'a = 1';options=['a > 1','0 < a < 1','a = 1'];prompt=`${intro} Hvilken sammenligning med 1 forklarer grafens retning?`;}
    else throw new Error('Ugyldigt retningsmål');
  } else if(type==='linearSolution') {
    if(v.mode==='first') {answer=f1;prompt=`${intro} Beregn f(1). Skriv tallet.`;}
    else if(v.mode==='later') {answer=fx;prompt=`${intro} Beregn f(${v.x}) ved gentagen multiplikation. Skriv tallet.`;}
    else if(v.mode==='change') {answer=exact(BigInt(v.b)*BigInt(100+v.rate)**BigInt(v.x)-BigInt(v.b)*100n**BigInt(v.x),100n**BigInt(v.x));prompt=`${intro} Beregn ændringen f(${v.x}) − f(0). Skriv et tal med fortegn.`;}
    else throw new Error('Ugyldigt retningsregnestykke');
  } else if(type==='linearClaim') {
    if(!['voksende','aftagende','konstant'].includes(v.claimDirection)) throw new Error('Ugyldig påstået retning');
    input='choice';options=['Ja','Nej'];answer=v.claimDirection===direction?'Ja':'Nej';prompt=`${intro} En elev påstår, at grafen er ${v.claimDirection}. Har eleven ret?`;
  } else throw new Error('Ugyldig eksponentiel opgave');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,lessons,rates,factor,exponential,linear,difference};
