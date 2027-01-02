const math=require('./math-expression');
const number='\\d+(?:[.,]\\d+)?(?:/\\d+(?:[.,]\\d+)?)?';
const coefficientFirst=new RegExp(`^(${number})(?:\\*|(?=\\())\\(?(${number})\\)?\\^x$`);
const factorFirst=new RegExp(`^\\(?(${number})\\)?\\^x\\*(${number})$`);
function parse(source) {
  const value=String(source).trim().toLowerCase().replace(/−/g,'-').replace(/[×·]/g,'*').replace(/\s/g,'').replace(/^(?:f\(x\)|y)=/,'');
  if(value.length>100) throw new Error('Udtrykket er for langt.');
  const match=coefficientFirst.exec(value),reversed=match?null:factorFirst.exec(value);
  if(!match&&!reversed) throw new Error('Skriv forskriften som b · a^x, fx 500 · 1,2^x.');
  const b=math.evaluate(match?match[1]:reversed[2]).fraction,a=math.evaluate(match?match[2]:reversed[1]).fraction;
  if(math.evaluate(b).number<=0||math.evaluate(a).number<=0) throw new Error('b og a skal være positive.');
  return {b,a};
}
function equivalent(left,right) {
  const a=parse(left),b=parse(right);
  return a.a===b.a&&a.b===b.b;
}
module.exports={parse,equivalent};
