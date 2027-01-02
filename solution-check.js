const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace(/-/g,'−');
const linear=(a,b)=>`${a===1?'':a}x${b===0?'':` ${b<0?'−':'+'} ${Math.abs(b)}`}`;

function compose(type,v) {
  const {form,a,root,claim}=v;
  if(!['standard','both','parentheses'].includes(form)||!integer(a,2,6)||!integer(root,-6,9)||!integer(claim,-9,12)) throw new Error('Invalid solution check values');
  let left,right,display,visual;
  if(form==='parentheses') {
    if(a>5||!integer(v.inside,-5,5)||v.inside===0||v.b!==undefined||v.d!==undefined) throw new Error('Invalid parenthesis check values');
    const e=a*(root+v.inside);
    left=a*(claim+v.inside);right=e;
    display=`${a}(x ${v.inside<0?'−':'+'} ${Math.abs(v.inside)}) = ${shown(e)}`;
    visual={kind:'solutionCheck',form,a,inside:v.inside,e,claim};
  } else {
    if(!integer(v.b,-9,9)||v.inside!==undefined) throw new Error('Invalid linear check values');
    if(form==='standard'&&v.d!==undefined||form==='both'&&(!integer(v.d,1,5)||v.d===a)) throw new Error('Invalid right-hand x coefficient');
    const d=form==='both'?v.d:0,e=(a-d)*root+v.b;
    left=a*claim+v.b;right=d*claim+e;
    display=`${linear(a,v.b)} = ${d?linear(d,e):shown(e)}`;
    visual={kind:'solutionCheck',form,a,b:v.b,d,e,claim};
  }
  const solution=`Sæt x = ${shown(claim)} ind i den oprindelige ligning ${display}. Venstresiden bliver ${shown(left)}, og højresiden bliver ${shown(right)}. ${left===right?'De er ens, så tallet er en løsning.':'De er forskellige, så tallet er ikke en løsning.'}`;
  const hint='Indsæt tallet i den oprindelige ligning, og beregn hver side for sig.';
  if(type==='linearBalance') return {prompt:`I den oprindelige ligning ${display} foreslås x = ${shown(claim)}. Hvad bliver venstresidens værdi?`,answer:String(left),input:'number',visual,hint,solution};
  if(type==='linearSolution') return {prompt:`I den oprindelige ligning ${display} foreslås x = ${shown(claim)}. Hvad bliver højresidens værdi?`,answer:String(right),input:'number',visual,hint,solution};
  if(type==='linearClaim') return {prompt:`I den oprindelige ligning ${display} foreslås x = ${shown(claim)}. Er tallet en løsning?`,answer:left===right?'Ja':'Nej',input:'choice',options:['Ja','Nej'],visual,hint,solution};
  throw new Error('Invalid solution check task');
}
module.exports={compose};
