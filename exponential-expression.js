const math=require('./math-expression');
function parse(source) {
  const value=String(source).trim().toLowerCase().replace(/−/g,'-').replace(/[×·]/g,'*').replace(/\s/g,'').replace(/^(?:f\(x\)|y)=/,'');
  if(value.length>100) throw new Error('Udtrykket er for langt.');
  const match=value.match(/^(\d+(?:[.,]\d+)?(?:\/\d+)?)\*(\d+(?:[.,]\d+)?(?:\/\d+)?)\^x$/);
  if(!match) throw new Error('Skriv forskriften som b · a^x, fx 500 · 1,2^x.');
  const b=math.evaluate(match[1]).fraction,a=math.evaluate(match[2]).fraction;
  if(math.evaluate(b).number<=0||math.evaluate(a).number<=0) throw new Error('b og a skal være positive.');
  return {b,a};
}
function equivalent(left,right) {
  const a=parse(left),b=parse(right);
  return a.a===b.a&&a.b===b.b;
}
module.exports={parse,equivalent};
