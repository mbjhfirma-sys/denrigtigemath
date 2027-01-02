// A deliberately small symbolic solver for the equation forms in 05-12.
// It never evaluates student input as JavaScript.
const MAX = 10000;

function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
function rational(n, d) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || !d) throw new Error('Ugyldig ligning');
  const factor = gcd(n, d), sign = d < 0 ? -1 : 1;
  return { numerator: sign * n / factor, denominator: sign * d / factor };
}
function shown(value) {
  return value.denominator === 1 ? String(value.numerator) : `${value.numerator}/${value.denominator}`;
}
function parseSide(input) {
  const side = input.replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/×/g, '*');
  if (!side || side.length > 32 || !/^[0-9xX²^+*\-]+$/.test(side)) throw new Error('Skriv en enkel ligning med x');
  const terms = side.replace(/-/g, '+-').split('+').filter(Boolean);
  if (!terms.length || terms.length > 3) throw new Error('Ligningen er for kompleks');
  let quadratic = 0, linear = 0, constant = 0;
  for (const term of terms) {
    const square = /^(-?)(?:(\d{1,3})\*?)?[xX](?:\^2|²)$/.exec(term);
    const variable = /^(-?)(?:(\d{1,3})\*?)?[xX]$/.exec(term);
    if (square) quadratic += (square[1] ? -1 : 1) * Number(square[2] || 1);
    else if (variable) linear += (variable[1] ? -1 : 1) * Number(variable[2] || 1);
    else if (/^-?\d{1,5}$/.test(term)) constant += Number(term);
    else throw new Error('Brug hele tal, x eller x²');
  }
  if ([quadratic, linear, constant].some(n => Math.abs(n) > MAX)) throw new Error('Tallene er for store');
  return { quadratic, linear, constant };
}

function solveEquation(equation) {
  if (typeof equation !== 'string' || equation.length > 80) throw new Error('Skriv en kort ligning');
  const sides = equation.split('=');
  if (sides.length !== 2) throw new Error('Ligningen skal have ét lighedstegn');
  const left = parseSide(sides[0]), right = parseSide(sides[1]);
  const quadratic = left.quadratic - right.quadratic;
  const linear = left.linear - right.linear;
  const constant = right.constant - left.constant;
  if (![quadratic, linear, constant].every(Number.isSafeInteger)) throw new Error('Tallene er for store');
  if (!quadratic) {
    if (!linear) return { kind: constant ? 'none' : 'all', solutions: [] };
    return { kind: 'finite', solutions: [shown(rational(constant, linear))] };
  }
  // Only pure square equations are part of this lesson's bounded CAS model.
  if (linear) throw new Error('Denne CAS-øvelse understøtter endnu ikke blandede andengradsligninger');
  const radicand = rational(constant, quadratic);
  if (radicand.numerator < 0) return { kind: 'none', solutions: [] };
  const numeratorRoot = Math.sqrt(radicand.numerator);
  const denominatorRoot = Math.sqrt(radicand.denominator);
  if (!Number.isInteger(numeratorRoot) || !Number.isInteger(denominatorRoot)) throw new Error('Denne CAS-øvelse viser kun eksakte rationale rødder');
  const root = shown(rational(numeratorRoot, denominatorRoot));
  return { kind: 'finite', solutions: numeratorRoot === 0 ? ['0'] : [`-${root}`, root] };
}

function runSolve(command) {
  if (typeof command !== 'string' || command.length > 100) throw new Error('Skriv Solve(ligning, x)');
  const match = /^\s*Solve\s*\(\s*([^(),]+?)\s*,\s*x\s*\)\s*$/i.exec(command);
  if (!match) throw new Error('Brug Solve(ligning, x)');
  return solveEquation(match[1]);
}

module.exports = { solveEquation, runSolve };
