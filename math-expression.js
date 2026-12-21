// Shared, exact arithmetic for the calculator and answer checking. No eval or code execution.
const MathhubMath = (() => {
  const LIMIT = 10n ** 18n;
  const abs = n => n < 0n ? -n : n;
  function gcd(a, b) { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a || 1n; }
  function rational(n, d = 1n) {
    if (d === 0n) throw new Error('Division med nul er ikke defineret.');
    if (d < 0n) { n = -n; d = -d; }
    const g = gcd(n, d); n /= g; d /= g;
    if (abs(n) > LIMIT || d > LIMIT) throw new Error('Tallet er for stort til lommeregneren.');
    return { n, d };
  }
  const add = (a,b) => rational(a.n*b.d+b.n*a.d,a.d*b.d);
  const subtract = (a,b) => rational(a.n*b.d-b.n*a.d,a.d*b.d);
  const multiply = (a,b) => rational(a.n*b.n,a.d*b.d);
  const divide = (a,b) => rational(a.n*b.d,a.d*b.n);
  function power(a,b) {
    if (b.d !== 1n || abs(b.n) > 8n) throw new Error('Potensen skal være et helt tal mellem −8 og 8.');
    if (b.n < 0n) return rational(a.d ** -b.n, a.n ** -b.n);
    return rational(a.n ** b.n, a.d ** b.n);
  }
  function number(token) {
    const [whole, fraction=''] = token.replace(',', '.').split('.');
    return rational(BigInt(whole+fraction), 10n ** BigInt(fraction.length));
  }
  function tokenize(value) {
    const source = String(value).trim().replace(/−/g,'-').replace(/[·×]/g,'*').replace(/÷/g,'/');
    if (!source || source.length > 120) throw new Error('Skriv et regneudtryk på højst 120 tegn.');
    const tokens = [];
    const pattern = /\s*(\d+(?:[.,]\d+)?|[()+\-*/^])/y;
    let position = 0;
    while (position < source.length) {
      pattern.lastIndex = position;
      const match = pattern.exec(source);
      if (!match) {
        if (!source.slice(position).trim()) break;
        throw new Error('Udtrykket indeholder et tegn, lommeregneren ikke kender.');
      }
      tokens.push(match[1]);
      position = pattern.lastIndex;
      if (tokens.length > 80) throw new Error('Udtrykket er for langt.');
    }
    return tokens;
  }
  function parse(value) {
    const tokens = tokenize(value);
    let cursor = 0;
    const peek = () => tokens[cursor];
    const consume = () => tokens[cursor++];
    function primary() {
      if (peek() === '(') {
        consume(); const result = sum();
        if (consume() !== ')') throw new Error('Der mangler en afsluttende parentes.');
        return result;
      }
      const token = consume();
      if (token && /^\d/.test(token)) {
        let value=number(token);
        if (peek()==='/' && /^\d/.test(tokens[cursor+1]||'')) {
          consume(); value=divide(value,number(consume()));
        }
        return value;
      }
      throw new Error('Skriv et færdigt regneudtryk.');
    }
    function exponent() {
      const base = primary();
      return peek() === '^' ? (consume(), power(base, unary())) : base;
    }
    function unary() {
      if (peek() === '+') { consume(); return unary(); }
      if (peek() === '-') { consume(); const v=unary(); return rational(-v.n,v.d); }
      return exponent();
    }
    function product() {
      let result = unary();
      while (peek() === '*' || peek() === '/') {
        const operator = consume(), right = unary();
        result = operator === '*' ? multiply(result,right) : divide(result,right);
      }
      return result;
    }
    function sum() {
      let result = product();
      while (peek() === '+' || peek() === '-') {
        const operator = consume(), right = product();
        result = operator === '+' ? add(result,right) : subtract(result,right);
      }
      return result;
    }
    const result = sum();
    if (cursor !== tokens.length) throw new Error('Kontrollér regnetegn og parenteser i udtrykket.');
    return result;
  }
  function evaluate(value) {
    const { n, d } = parse(value);
    let reduced = d, twos = 0, fives = 0;
    while (reduced % 2n === 0n) { reduced /= 2n; twos++; }
    while (reduced % 5n === 0n) { reduced /= 5n; fives++; }
    const exactDecimal = reduced === 1n && Math.max(twos,fives) <= 8;
    const decimal = (Number(n)/Number(d)).toLocaleString('da-DK',{maximumFractionDigits:8});
    return { numerator:n.toString(), denominator:d.toString(), fraction:d===1n?n.toString():`${n}/${d}`, decimal, exactDecimal };
  }
  function equivalent(a,b) { const x=parse(a),y=parse(b); return x.n===y.n && x.d===y.d; }
  return { evaluate, equivalent };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = MathhubMath;
if (typeof globalThis !== 'undefined') globalThis.MathhubMath = MathhubMath;
