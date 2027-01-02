const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function compose(type,v) {
  const {context,a,b,root}=v;
  if(!['rental','tickets'].includes(context)||context==='rental'&&(!integer(root,1,9)||!integer(a,10,40)||a%5||!integer(b,10,80)||b%5)||context==='tickets'&&(!integer(root,25,125)||root%5||!integer(a,2,6)||!integer(b,5,50)||b%5)) throw new Error('Ugyldig tekstligning');
  const total=a*root+b;
  const what=context==='rental'?'antal timer':'prisen på én billet';
  const unit=context==='rental'?'timer':'kr. pr. billet';
  const story=context==='rental'?`En cykel koster ${b} kr. i oprettelse og ${a} kr. pr. time. I alt betales ${total} kr. Hvor mange timer blev cyklen lejet?`:`En gruppe køber ${a} billetter til samme pris. De betaler også ét samlet gebyr på ${b} kr. I alt betaler de ${total} kr. Hvad koster én billet?`;
  const equation=`${a}x + ${b} = ${total}`;
  const visual={kind:'wordEquation',context,a,b,total};
  const solution=`Lad x være ${what}. ${equation}. Træk ${b} fra på begge sider: ${a}x = ${total-b}. Divider med ${a}: x = ${root}. ${context==='rental'?`Cyklen blev lejet i ${root} timer.`:`Én billet koster ${root} kr.`} Kontrol: ${a} × ${root} + ${b} = ${total}.`;
  if(type==='linearBalance') return {prompt:`${story} Lad x være ${what}. Hvilken ligning beskriver oplysningerne?`,answer:equation,input:'choice',options:[equation,`${a}x + ${b}x = ${total}`,`${a}x = ${total}`],visual,hint:`${b} kr. er et fast gebyr, der kun skal lægges til én gang.`,solution};
  if(type==='linearSolution') return {prompt:`${story} Brug x for ${what}. Bestem x, og skriv kun tallet.`,answer:String(root),input:'number',visual,hint:`Opstil ${equation}. Fjern først det faste gebyr, og divider derefter med ${a}.`,solution};
  if(type==='linearClaim') {
    if(!integer(v.claim,0,context==='rental'?12:150)) throw new Error('Ugyldig påstået løsning');
    const claimed=a*v.claim+b,answer=claimed===total?'Ja':'Nej';
    return {prompt:`${story} En elev siger, at x = ${v.claim} ${unit}. Passer det med den samlede pris?`,answer,input:'choice',options:['Ja','Nej'],visual,hint:`Beregn ${a} × ${v.claim} + ${b}, og sammenlign med ${total}.`,solution:`Ved x = ${v.claim} bliver prisen ${a} × ${v.claim} + ${b} = ${claimed} kr. Den oplyste pris er ${total} kr. Svaret er ${answer.toLowerCase()}.`};
  }
  throw new Error('Ugyldig type for tekstligning');
}
module.exports={compose};
