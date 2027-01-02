const { runSolve } = require('./cas-solve');
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace(/-/g,'−');

function compose(type,v) {
  if(!['linear','square'].includes(v.form)) throw new Error('CAS-form mangler');
  const {form,a,b,root}=v;
  let equation,solutions;
  if(form==='linear') {
    if(!integer(a,2,6)||!integer(b,-9,9)||!integer(root,-6,9)) throw new Error('Ugyldig lineær CAS-ligning');
    equation=`${a}x${b<0?b:`+${b}`}=${a*root+b}`;
  } else {
    if(a!==1||b!==0||!integer(root,2,9)) throw new Error('Ugyldig kvadratisk CAS-ligning');
    equation=`x²=${root*root}`;
  }
  solutions=runSolve(`Solve(${equation},x)`).solutions;
  const visual={kind:'casEquation',equation,form};
  const command=`Solve(${equation}, x)`;
  if(type==='linearBalance') return {prompt:`Du vil løse ${equation} for x med CAS. Hvilken kommando indtaster både ligningen og den ubekendte korrekt?`,answer:command,input:'choice',options:[command,`Solve(${equation.replace('=','+')} , x)`,`Solve(${equation}, y)`],visual,
    hint:'Ligheden og x skal med i Solve-kommandoen.',solution:`Den korrekte kommando er ${command}. Lighedstegnet skal blive i ligningen, og x er den ubekendte.`};
  if(type==='linearSolution') {
    if(form==='square') return {prompt:`Brug CAS til at løse ${equation}. Hvilke reelle x-værdier skal med i dit svar?`,answer:`−${root} og ${root}`,input:'choice',options:[`−${root} og ${root}`,String(root),String(-root),String(root*root)],visual,
      hint:'Et positivt tal og det tilsvarende negative tal har samme kvadrat.',solution:`${command} giver x = −${root} eller x = ${root}. Begge opfylder den oprindelige ligning.`};
    return {prompt:`Brug CAS til at løse ${equation}. Hvad er x?`,answer:String(root),input:'number',visual,
      hint:'Indtast hele ligningen med Solve(ligning, x). Kontrollér derefter tallet i den oprindelige ligning.',solution:`${command} giver x = ${shown(root)}. Kontrol: ${a} × (${shown(root)}) ${b<0?'−':'+'} ${Math.abs(b)} = ${shown(a*root+b)}.`};
  }
  if(type==='linearClaim') {
    if(!integer(v.claim,-9,12)) throw new Error('Ugyldigt løsningsforslag');
    const right=form==='square'?root*root:a*root+b;
    const left=form==='square'?v.claim*v.claim:a*v.claim+b;
    const answer=left===right?'Ja':'Nej';
    return {prompt:`CAS foreslår x = ${shown(v.claim)} som løsning til ${equation}. Opfylder tallet den oprindelige ligning?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Sæt den foreslåede x-værdi ind på begge sider af lighedstegnet.',solution:`Ved x = ${shown(v.claim)} er venstresiden ${shown(left)} og højresiden ${shown(right)}. ${answer==='Ja'?'De er ens; tallet er en løsning.':'De er forskellige; tallet er ikke en løsning.'}${form==='square'?` Hele løsningsmængden er x = −${root} eller x = ${root}.`:''}`};
  }
  throw new Error('Ugyldig CAS-opgavetype');
}
module.exports={compose};
