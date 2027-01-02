const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const shown=n=>String(n).replace(/-/g,'−');
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const fraction=(n,d)=>{if(d<0){n=-n;d=-d;}const divisor=gcd(Math.abs(n),d);n/=divisor;d/=divisor;return d===1?shown(n):`${shown(n)}/${d}`;};
const term=d=>`x/${d}`;

function compose(type,v) {
  const {p,q,root,form}=v;
  if(!['sum','constants'].includes(form)||!integer(p,2,6)||!integer(q,2,6)||p===q||!integer(root,-20,20)) throw new Error('Invalid fraction equation values');
  const common=p*q/gcd(p,q),first=common/p,second=common/q;
  const k=form==='constants'?v.k:0;
  if(form==='constants'&&(!integer(k,-5,5)||k===0)||form==='sum'&&v.k!==undefined) throw new Error('Invalid constant in fraction equation');
  const display=form==='sum'?`${term(p)} + ${term(q)} = ${fraction(root*(p+q),p*q)}`:
    `${term(p)} ${k<0?'−':'+'} ${Math.abs(k)} = ${term(q)} ${root*(q-p)+k*p*q<0?'−':'+'} ${fraction(Math.abs(root*(q-p)+k*p*q),p*q)}`;
  const visual={kind:'fractionEquation',p,q,form,k,common,...(form==='constants'?{e:fraction(root*(q-p)+k*p*q,p*q)}:{})};
  const lhsAt=x=>form==='sum'?fraction(x*(p+q),p*q):fraction(x+k*p,p);
  const rhsAt=x=>form==='sum'?fraction(root*(p+q),p*q):fraction(root*(q-p)+k*p*q+x*p,p*q);
  const cleared=form==='sum'?`${first}x + ${second}x = ${fraction(root*(p+q)*common,p*q)}`:
    `${first}x ${k<0?'−':'+'} ${Math.abs(k*common)} = ${second}x ${root*(q-p)+k*p*q<0?'−':'+'} ${fraction(Math.abs(root*(q-p)+k*p*q)*common,p*q)}`;
  const solution=`${display}. Mindste fællesnævner er ${common}. Gang alle led på begge sider med ${common}: ${cleared}. Saml x-leddene og isolér x: x = ${shown(root)}. Kontrol i den oprindelige ligning: venstresiden er ${lhsAt(root)}, og højresiden er ${rhsAt(root)}.`;
  if(type==='linearBalance') {
    if(v.operation!=='clear') throw new Error('Clear all fractions with the common denominator');
    return form==='sum'?{prompt:`I ${display}: Du ganger hele ligningen med den mindste fællesnævner ${common}. Hvad bliver koefficienten foran x, når de to brøkled på venstresiden samles?`,answer:String(first+second),input:'number',visual,
      hint:`${common} ÷ ${p} giver koefficienten for første brøkled; ${common} ÷ ${q} giver den anden.`,
      solution:`Begge led skal ganges: ${common} × x/${p} = ${first}x og ${common} × x/${q} = ${second}x. Tilsammen ${first+second}x.`}:
      {prompt:`I ${display}: Du ganger hele ligningen med den mindste fællesnævner ${common}. Hvilket tal får det konstante led ${shown(k)} på venstresiden?`,answer:String(k*common),input:'number',visual,
      hint:`Også led uden brøkstreg ganges med ${common}.`,
      solution:`Hele venstresiden ganges med ${common}. Det konstante led bliver ${common} × (${shown(k)}) = ${shown(k*common)}.`};
  }
  if(type==='linearSolution') return {prompt:`Løs ligningen ${display}. Hvilken værdi har x?`,answer:String(root),input:'number',visual,
    hint:`Gang hele ligningen med den mindste fællesnævner ${common}. Husk alle led på begge sider.`,solution};
  if(type==='linearClaim') {
    if(!integer(v.claim,-20,20)) throw new Error('Invalid claimed solution');
    const answer=v.claim===root?'Ja':'Nej';
    return {prompt:`En elev foreslår x = ${shown(v.claim)} som løsning til ${display}. Er forslaget rigtigt?`,answer,input:'choice',options:['Ja','Nej'],visual,
      hint:'Sæt tallet ind i begge sider af den oprindelige ligning og sammenlign.',
      solution:`Ved x = ${shown(v.claim)} er venstresiden ${lhsAt(v.claim)}, mens højresiden er ${rhsAt(v.claim)}. ${answer==='Ja'?'De er ens.':'De er forskellige.'}`};
  }
  throw new Error('Invalid fraction equation task');
}
module.exports={compose};
