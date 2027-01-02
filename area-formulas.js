const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function compose(type,v) {
  const {shape,width,height}=v;
  if(!['rectangle','triangle'].includes(shape)||shape==='rectangle'&&(!integer(width,2,12)||!integer(height,2,9))||shape==='triangle'&&(!integer(width,4,16)||width%2||!integer(height,2,10))) throw new Error('Ugyldige arealmål');
  const rectangle=shape==='rectangle';
  const unit=rectangle?'m':'cm',unitSquare=rectangle?'m²':'cm²';
  const area=rectangle?width*height:width*height/2;
  const formula=rectangle?'A = b × h':'A = (g × h)/2';
  const dimensions=rectangle?`Et rektangel er ${width} m bredt og ${height} m højt.`:`En trekant har grundlinje ${width} cm og vinkelret højde ${height} cm.`;
  const visual={kind:'areaShape',shape,width,height,unit};
  const solution=rectangle?`A = b × h = ${width} × ${height} = ${area} ${unitSquare}.`:`A = (g × h)/2 = (${width} × ${height})/2 = ${area} ${unitSquare}.`;
  if(type==='linearBalance') {
    if(!['meaning','formula','unit'].includes(v.target)) throw new Error('Formlens delfærdighed mangler');
    if(v.target==='meaning') return rectangle?{prompt:`I formlen A = b × h for et rektangel, hvad betyder b?`,answer:'Bredden',input:'choice',options:['Bredden','Højden','Arealet'],visual,hint:'Bogstavet b står ved den vandrette længde i figuren.',solution:`b er bredden på ${width} m; h er højden på ${height} m. A er arealet i m².`}:{prompt:`I formlen A = (g × h)/2 for en trekant, hvad betyder h?`,answer:'Den vinkelrette højde',input:'choice',options:['Den vinkelrette højde','En skrå sidelængde','Arealet'],visual,hint:'Højden står vinkelret på grundlinjen.',solution:`h er den vinkelrette højde på ${height} cm. g er grundlinjen på ${width} cm. A er arealet i cm².`};
    return v.target==='formula'?{prompt:`${dimensions} Hvilken formel beskriver arealet?`,answer:formula,input:'choice',options:[formula,rectangle?'A = b + h':'A = g × h',rectangle?'A = 2(b + h)':'A = (g + h)/2'],visual,hint:rectangle?'Arealet tæller kvadratiske felter: bredde gange højde.':'En trekant er halvdelen af et parallelogram med samme grundlinje og højde.',solution}:
      {prompt:`${dimensions} Hvilken enhed får arealet?`,answer:unitSquare,input:'choice',options:[unitSquare,unit,rectangle?'cm²':'m²'],visual,hint:'Når to længder ganges, bliver enheden kvadreret.',solution:`Begge længder er i ${unit}. Areal måles derfor i ${unitSquare}. ${solution}`};
  }
  if(type==='linearSolution') return {prompt:`${dimensions} Beregn arealet. Skriv kun tallet uden enhed.`,answer:String(area),input:'number',visual,hint:rectangle?'Gang bredde og højde.':'Gang grundlinje og højde, og divider med 2.',solution};
  if(type==='linearClaim') {
    if(!integer(v.claim,1,160)) throw new Error('Ugyldigt foreslået areal');
    const answer=v.claim===area?'Ja':'Nej';
    return {prompt:`${dimensions} En elev siger, at arealet er ${v.claim} ${unitSquare}. Passer det?`,answer,input:'choice',options:['Ja','Nej'],visual,hint:rectangle?'Kontrollér med bredde gange højde.':'Husk at tage halvdelen af grundlinje gange højde.',solution:`${solution} Påstanden om ${v.claim} ${unitSquare} er ${answer.toLowerCase()}.`};
  }
  throw new Error('Ugyldig arealopgave');
}
function composeInverse(type,v) {
  const {shape,width,height}=v;
  if(!['rectangle','triangle'].includes(shape)||shape==='rectangle'&&(!integer(width,2,12)||!integer(height,2,9))||shape==='triangle'&&(!integer(width,4,16)||width%2||!integer(height,2,10))) throw new Error('Ugyldige mål til formelomskrivning');
  const rectangle=shape==='rectangle';
  const area=rectangle?width*height:width*height/2;
  const unit=rectangle?'m':'cm',unitSquare=rectangle?'m²':'cm²';
  const formula=rectangle?'h = A/b':'h = 2A/g';
  const visual={kind:'areaShape',shape,width,height,unit,unknownHeight:true};
  const solution=rectangle?`A = b × h. Divider begge sider med b, som ikke er nul: h = A/b = ${area}/${width} = ${height} ${unit}.`:`A = (g × h)/2. Gang begge sider med 2 og divider med g, som ikke er nul: h = 2A/g = 2 × ${area}/${width} = ${height} ${unit}.`;
  if(type==='linearBalance') {
    if(!['step','formula','unit'].includes(v.target)) throw new Error('Delfærdighed for isolation mangler');
    if(v.target==='step') return rectangle?{prompt:'I formlen A = b × h vil du isolere h. Hvilken regneoperation udfører du på begge sider?',answer:'Divider med b',input:'choice',options:['Divider med b','Træk b fra','Gang med b'],visual,hint:'h er ganget med b. Brug den modsatte regneart.',solution}:{prompt:'I formlen A = (g × h)/2 vil du isolere h. Hvad gør du først for at fjerne brøken?',answer:'Gang med 2',input:'choice',options:['Gang med 2','Divider med 2','Træk 2 fra'],visual,hint:'Halvdelen ophæves ved at gange hele ligningen med 2.',solution};
    if(v.target==='formula') return {prompt:`Højden h skal stå alene i ${rectangle?'A = b × h':'A = (g × h)/2'}. Hvilken omskrevet formel er rigtig?`,answer:formula,input:'choice',options:[formula,rectangle?'h = A × b':'h = A/g',rectangle?'h = A - b':'h = 2Ag'],visual,hint:rectangle?'Divider med bredden på begge sider.':'Gang først med 2, og divider derefter med grundlinjen.',solution};
    return {prompt:`Arealet er angivet i ${unitSquare}, og bredden eller grundlinjen er i ${unit}. Hvilken enhed får højden?`,answer:unit,input:'choice',options:[unit,unitSquare,rectangle?'cm':'m'],visual,hint:'Areal divideret med længde giver en længde.',solution:`${unitSquare} divideret med ${unit} giver ${unit}.`};
  }
  if(type==='linearSolution') return {prompt:`${rectangle?`Et rektangel har areal ${area} m² og bredde ${width} m.`:`En trekant har areal ${area} cm² og grundlinje ${width} cm.`} Bestem den ukendte højde h. Skriv kun tallet.`,answer:String(height),input:'number',visual,hint:rectangle?'Brug h = A/b.':'Brug h = 2A/g.',solution};
  if(type==='linearClaim') {
    if(!integer(v.claim,1,12)) throw new Error('Ugyldig påstået højde');
    const candidateArea=rectangle?width*v.claim:width*v.claim/2;
    const answer=candidateArea===area?'Ja':'Nej';
    return {prompt:`${rectangle?`Et rektangel har areal ${area} m² og bredde ${width} m.`:`En trekant har areal ${area} cm² og grundlinje ${width} cm.`} En elev siger, at højden er ${v.claim} ${unit}. Passer det?`,answer,input:'choice',options:['Ja','Nej'],visual,hint:rectangle?'Gang den foreslåede højde med bredden.':'Tag halvdelen af grundlinje gange den foreslåede højde.',solution:`Med h = ${v.claim} ${unit} bliver arealet ${candidateArea} ${unitSquare}. Det oplyste areal er ${area} ${unitSquare}. Svaret er ${answer.toLowerCase()}.`};
  }
  throw new Error('Ugyldig isoleringsopgave');
}
module.exports={compose,composeInverse};
