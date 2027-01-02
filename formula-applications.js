const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const decimal=n=>String(Math.round(n*100)/100).replace('.',',');

function circle(type,v) {
  if(!['exact','numeric'].includes(v.mode)||v.mode==='exact'&&!integer(v.radius,2,12)||v.mode==='numeric'&&!integer(v.area,50,300)) throw new Error('Ugyldige cirkelværdier');
  const exact=v.mode==='exact';
  const area=exact?`${v.radius*v.radius}π`:String(v.area);
  const answer=exact?String(v.radius):decimal(Math.sqrt(v.area/Math.PI));
  const visual={kind:'circleFormula',area,unknownRadius:true};
  const statement=`En cirkel har areal A = ${area} cm².`;
  const solution=exact?`A = πr². Divider med π: r² = ${v.radius*v.radius}. Den positive radius er r = ${v.radius} cm.`:`A = πr². Derfor er r = √(A/π) = √(${v.area}/π) ≈ ${answer} cm.`;
  if(type==='linearBalance') {
    if(!['step','formula','sign'].includes(v.target)) throw new Error('Cirklens delfærdighed mangler');
    if(v.target==='step') return {prompt:'I A = πr² vil du isolere r. Hvad gør du først?',answer:'Divider med π',input:'choice',options:['Divider med π','Træk π fra','Tag kvadratroden af A alene'],visual,hint:'π er en faktor, der ganges med r².',solution};
    if(v.target==='formula') return {prompt:'Hvilken formel giver en positiv radius ud fra cirklens areal A?',answer:'r = √(A/π)',input:'choice',options:['r = √(A/π)','r = √A/π','r = A/π'],visual,hint:'Divider først arealet med π; tag derefter kvadratroden af hele kvotienten.',solution};
    return {prompt:'Hvorfor vælges den positive rod, når vi beregner en cirkels radius?',answer:'Radius er en længde og kan ikke være negativ',input:'choice',options:['Radius er en længde og kan ikke være negativ','Den negative rod giver et andet areal','π er altid negativt'],visual,hint:'En geometrisk længde må ikke være negativ.',solution:'Både et positivt og et negativt tal kan have samme kvadrat, men radius er en længde. Derfor vælges den positive rod.'};
  }
  if(type==='linearSolution') return {prompt:`${statement} Beregn den positive radius r${exact?'.':', og afrund til to decimaler.'} Skriv kun tallet i cm.`,answer,input:'number',visual,hint:'Brug r = √(A/π). Tag kvadratroden af hele brøken.',solution};
  if(type==='linearClaim') {
    if(!exact||!integer(v.claim,-12,12)) throw new Error('Ugyldigt radiusforslag');
    const correct=v.claim===v.radius,answer=correct?'Ja':'Nej';
    return {prompt:`${statement} En elev siger, at radius er ${v.claim} cm. Passer det som geometrisk radius?`,answer,input:'choice',options:['Ja','Nej'],visual,hint:'Kontrollér både arealet πr² og at radius er en positiv længde.',solution:`Arealet kræver r² = ${v.radius*v.radius}. Den geometriske radius er ${v.radius} cm. Forslaget ${v.claim} cm er ${correct?'rigtigt':'forkert'}${v.claim<0?', fordi en længde ikke er negativ':''}.`};
  }
  throw new Error('Ugyldig cirkelopgave');
}

function remaining(type,v) {
  const {start,rate,time}=v;
  if(!integer(start,100,300)||start%10||!integer(rate,5,20)||rate%5||!integer(time,1,10)||rate*time>=start) throw new Error('Ugyldige arbejdsdata');
  const result=start-rate*time;
  const visual={kind:'remainingWork',start,rate,time};
  const story=`Et område på ${start} m² skal luges. Der luges ${rate} m² i timen. Hvor meget mangler efter ${time} timer?`;
  const solution=`Lad x være antal timer og R det resterende areal. R = ${start} − ${rate}x. Ved x = ${time} er R = ${start} − ${rate} × ${time} = ${result} m².`;
  if(type==='linearBalance') {
    if(!['meaning','formula','unit'].includes(v.target)) throw new Error('Arbejdsformlens delfærdighed mangler');
    if(v.target==='meaning') return {prompt:`${story} I formlen R = ${start} − ${rate}x, hvad står x for?`,answer:'Antal timer',input:'choice',options:['Antal timer','Arealet der mangler','Arbejdstempoet'],visual,hint:'Se på, hvad der ganges med arealet pr. time.',solution:'x er antal timer. R er arealet, der stadig mangler at blive luget.'};
    if(v.target==='formula') return {prompt:`${story} Lad x være antal timer og R være resterende areal. Hvilken formel passer?`,answer:`R = ${start} − ${rate}x`,input:'choice',options:[`R = ${start} − ${rate}x`,`R = ${start} + ${rate}x`,`R = ${rate} − ${start}x`],visual,hint:'Startarealet bliver mindre med det samme antal kvadratmeter hver time.',solution};
    return {prompt:`${story} Hvilken enhed får R?`,answer:'m²',input:'choice',options:['m²','m','timer'],visual,hint:'R beskriver et areal, ikke en længde eller tid.',solution:'R er det resterende areal og måles i m².'};
  }
  if(type==='linearSolution') return {prompt:`${story} Brug R = ${start} − ${rate}x. Hvor mange m² mangler? Skriv kun tallet.`,answer:String(result),input:'number',visual,hint:'Gang arbejdstempoet med antallet af timer, og træk fra startarealet.',solution};
  if(type==='linearClaim') {
    if(!integer(v.claim,0,300)) throw new Error('Ugyldigt restareal');
    const answer=v.claim===result?'Ja':'Nej';
    return {prompt:`${story} En elev siger, at der mangler ${v.claim} m². Passer det?`,answer,input:'choice',options:['Ja','Nej'],visual,hint:`Beregn ${start} − ${rate} × ${time}.`,solution:`R = ${start} − ${rate} × ${time} = ${result} m². Påstanden om ${v.claim} m² er ${answer.toLowerCase()}.`};
  }
  throw new Error('Ugyldig arbejdsopgave');
}
module.exports={circle,remaining};
