// Exact integer polynomials through x² for the introductory algebra lessons.
const clean = a => { if (a.some(n=>!Number.isSafeInteger(n)||Math.abs(n)>100000)) throw new Error('Udtrykket er for stort.'); return a; };
const add=(a,b)=>clean(a.map((n,i)=>n+b[i]));
const negate=a=>clean(a.map(n=>-n));
const multiply=(a,b)=>{
  const out=[0,0,0];
  for(let i=0;i<3;i++) for(let j=0;j<3;j++) {
    if(i+j>2&&a[i]&&b[j]) throw new Error('Skriv et udtryk med højst x².');
    if(i+j<=2) out[i+j]+=a[i]*b[j];
  }
  return clean(out);
};
function parse(source) {
  const text=String(source).trim().toLowerCase().replace(/−/g,'-').replace(/[×·]/g,'*').replace(/²/g,'^2');
  if(!text||text.length>100||/[^0-9x()+*^\s-]/.test(text)) throw new Error('Brug hele tal, x, parenteser, +, −, × og x².');
  const raw=text.match(/\d+|x|[()+*^-]/g)||[];
  if(raw.join('')!==text.replace(/\s/g,'')) throw new Error('Ugyldigt udtryk.');
  const tokens=[];
  const atomEnd=t=>/^(?:\d+|x|\))$/.test(t||'');
  const atomStart=t=>/^(?:\d+|x|\()$/.test(t||'');
  for(const token of raw) { if(atomEnd(tokens.at(-1))&&atomStart(token)) tokens.push('*'); tokens.push(token); }
  let pos=0;
  const peek=()=>tokens[pos], take=()=>tokens[pos++];
  function primary() {
    if(peek()==='(') { take();const result=sum();if(take()!==')') throw new Error('Der mangler en parentes.');return result; }
    const token=take();
    if(token==='x') return [0,1,0];
    if(/^\d+$/.test(token||'')) return clean([Number(token),0,0]);
    throw new Error('Ufuldstændigt udtryk.');
  }
  function power() {
    let value=primary();
    if(peek()==='^') {take();const exponent=take();if(!/^[012]$/.test(exponent||'')) throw new Error('Kun potenser til og med x² er med her.');value=exponent==='0'?[1,0,0]:exponent==='1'?value:multiply(value,value);}
    return value;
  }
  function unary() {if(peek()==='+') {take();return unary();} if(peek()==='-') {take();return negate(unary());} return power();}
  function product() {let value=unary();while(peek()==='*') {take();value=multiply(value,unary());}return value;}
  function sum() {let value=product();while(peek()==='+'||peek()==='-') {const op=take(),right=product();value=add(value,op==='+'?right:negate(right));}return value;}
  const result=sum();if(pos!==tokens.length) throw new Error('Ugyldigt udtryk.');return result;
}
function equivalent(a,b) {const left=parse(a),right=parse(b);return left.every((value,i)=>value===right[i]);}
function format(coefficients) {
  let out='';
  for(const [degree,index] of [[2,2],[1,1],[0,0]]) {
    const value=coefficients[index];if(!value) continue;
    const term=degree?(Math.abs(value)===1?'':String(Math.abs(value)))+'x'+(degree===2?'²':''):String(Math.abs(value));
    out+=out?(value<0?' − ':' + ')+term:(value<0?'−':'')+term;
  }
  return out||'0';
}
module.exports={parse,equivalent,format};
