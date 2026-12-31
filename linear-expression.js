const math=require('./math-expression');

function parse(source) {
  let value=String(source).trim().toLowerCase().replace(/−/g,'-').replace(/[×·]/g,'*').replace(/\s/g,'');
  if(value.length>100) throw new Error('Udtrykket er for langt.');
  value=value.replace(/^(?:f\(x\)|y)=/,'');
  const match=value.match(/^([+-]?(?:(?:\d+(?:[.,]\d+)?(?:\/\d+(?:[.,]\d+)?)?)\*?)?)x(?:\/(\d+))?([+-]\d+(?:[.,]\d+)?(?:\/\d+(?:[.,]\d+)?)?)?$/);
  if(!match) throw new Error('Skriv forskriften som ax + b, fx −x/2 + 9.');
  const coefficient=match[1].replace(/\*$/,'')||'1';
  const signed=coefficient==='+'?'1':coefficient==='-'?'-1':coefficient;
  const a=math.evaluate(match[2]?`(${signed})/${match[2]}`:signed).fraction;
  const b=math.evaluate(match[3]||'0').fraction;
  return {a,b};
}
function equivalent(left,right) {
  const a=parse(left),b=parse(right);
  return a.a===b.a&&a.b===b.b;
}
function format(a,b) {
  const [numerator,denominator]=a.split('/');
  const coefficient=a==='1'?'':a==='-1'?'-':denominator?(numerator==='1'?'':numerator==='-1'?'-':numerator):a;
  return `${coefficient}x${denominator?`/${denominator}`:''}${Number(b)<0?` − ${Math.abs(Number(b))}`:Number(b)>0?` + ${b}`:''}`;
}
module.exports={parse,equivalent,format};
