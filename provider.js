// Clearly labeled local fallback for the first lesson while live model use is gated.
const MODES = ["model", "numerator", "denominator", "construct", "whole", "improper", "numberLine", "story", "reason", "zero", "independentModel", "remaining"];
const secondLesson = require('./lesson02');
const MODES_BY_LESSON = { 'HF-MAT-C-02-01':MODES, 'HF-MAT-C-02-02':secondLesson.MODES };

function fraction(n, d) { return `${n}/${d}`; }

function authorFixture({ lesson, slot, variant }) {
  if (lesson.id === 'HF-MAT-C-02-02') return secondLesson.author({ lesson, slot, variant });
  if (lesson.id !== "HF-MAT-C-02-01") throw new Error("This lesson has no validated exercise set yet");
  const mode = MODES[slot];
  const den = [8, 6, 5, 8, 4, 4, 8, 6][(slot + variant) % 8];
  const num = mode === "construct" ? 1 + ((variant + 3) % (den - 1)) : 1 + ((slot * 2 + variant) % (den - 1));
  const base = { lessonId: lesson.id, objective: mode, slot, variant, source: "local-demo", status: "validated", difficulty: slot < 4 ? 1 : slot < 8 ? 2 : 3, hint: "Tænk på, hvor mange lige store dele der udgør én hel, og hvor mange der er valgt.", solution: "", misconception: "Se igen på helheden og de valgte dele." };
  let draft;
  switch (mode) {
    case "model": draft = { title: "Læs den farvede del", prompt: "Hvor stor en del af modellen er farvet?", answer: fraction(num, den), input: "fraction", visual: { kind: "fractionCircle", parts: den, filled: num }, solution: `Der er ${den} lige store dele, og ${num} er farvet. Svaret er ${fraction(num, den)}.` }; break;
    case "numerator": draft = { title: "Find tælleren", prompt: `Hvilket tal er tælleren i brøken ${fraction(num, den)}?`, answer: String(num), input: "number", visual: { kind: "fractionSymbol", numerator: num, denominator: den }, solution: `Tælleren står over brøkstregen. Her er den ${num}.`, hint: "Se på tallet over brøkstregen." }; break;
    case "denominator": draft = { title: "Find nævneren", prompt: `Hvilket tal er nævneren i brøken ${fraction(num, den)}?`, answer: String(den), input: "number", visual: { kind: "fractionSymbol", numerator: num, denominator: den }, solution: `Nævneren står under brøkstregen. Her er den ${den}.`, hint: "Se på tallet under brøkstregen." }; break;
    case "construct": draft = { title: "Byg brøken", prompt: `Markér ${num} af cirklens ${den} lige store dele, så figuren viser ${fraction(num, den)}.`, answer: fraction(num, den), input: "interactive", visual: { kind: "fractionCircleInteractive", parts: den }, values: { numerator: num }, solution: `Du skulle farve ${num} af ${den} lige store dele.`, hint: `Der skal være ${num} farvede felter, og cirklen har ${den} felter i alt.` }; break;
    case "whole": draft = { title: "Alle delene", prompt: `En helhed er delt i ${den} lige store dele, og alle er valgt. Hvad er brøkens værdi?`, answer: "1", input: "number", visual: { kind: "fractionBar", parts: den, filled: den }, solution: `${fraction(den, den)} er én hel.` }; break;
    case "improper": draft = { title: "Mere end én hel", prompt: `Du har ${den + num} stykker. Hver helhed består af ${den} stykker. Skriv det som en brøk.`, answer: fraction(den + num, den), input: "fraction", visual: { kind: "fractionBars", parts: den, filled: den + num }, solution: `En hel er ${den} stykker. Yderligere ${num} giver ${fraction(den + num, den)}.` }; break;
    case "numberLine": draft = { title: "Brøken på tallinjen", prompt: `Punktet ligger ${num} af ${den} lige store skridt fra 0 mod 1. Skriv brøken.`, answer: fraction(num, den), input: "fraction", visual: { kind: "numberLine", parts: den, point: num }, solution: `Efter ${num} skridt à 1/${den} er vi ved ${fraction(num, den)}.` }; break;
    case "story": { const contexts = [
      { title: "Festivalplanen", prompt: `Amalie vil høre ${den} koncerter på en festival. Hun har hørt ${num}. Hvilken brøkdel af de planlagte koncerter har hun hørt?`, icon: "music", unit: "koncerter" },
      { title: "Studieplanen", prompt: `Noah har planlagt ${den} øveopgaver til sin studiedag. Han har løst ${num}. Hvilken brøkdel af planen er gennemført?`, icon: "study", unit: "opgaver" },
      { title: "Træningsugen", prompt: `Sara har planlagt ${den} træningspas denne måned. Hun har gennemført ${num}. Hvilken brøkdel af passene er gennemført?`, icon: "fitness", unit: "pas" },
      { title: "Rejseplanen", prompt: `Elias har ${den} stop på sin togrejse. Han har passeret ${num}. Hvilken brøkdel af stoppene har han passeret?`, icon: "travel", unit: "stop" }
    ]; const c=contexts[variant%contexts.length]; draft = { title:c.title, prompt:c.prompt, answer:fraction(num,den), input:"fraction", visual:{kind:"iconGrid",parts:den,filled:num,icon:c.icon}, solution:`${num} af ${den} ${c.unit} svarer til ${fraction(num,den)}.`, hint:`Tæl de ${num} gennemførte og sammenlign med alle ${den}.` }; break; }
    case "reason": draft = { title: "Hvorfor lige store dele?", prompt: `Modellen viser ${num} af ${den} dele. Hvilken forklaring skal altid gælde, for at den kan vise en brøkdel af en helhed?`, answer: "Delene skal være lige store", input: "choice", options: ["Delene skal være lige store", "Delene må gerne være forskellige", "Tælleren skal være større end nævneren"], visual: { kind: "fractionBar", parts: den, filled: num }, solution: "Nævneren tæller lige store dele af samme helhed." }; break;
    case "zero": { const n = 3 + variant; draft = { title: "Hvorfor må nævneren ikke være nul?", prompt: `Hvad er den bedste forklaring på, at ${n}/0 ikke er defineret?`, answer: `Intet tal ganget med 0 giver ${n}`, input: "choice", options: [`Intet tal ganget med 0 giver ${n}`, "Tælleren er for stor", `${n}/0 er altid 0`], visual: { kind: "fractionSymbol", numerator: n, denominator: 0 }, solution: `Division med nul er ikke defineret: intet tal ganget med nul giver ${n}.` }; break; }
    case "independentModel": draft = { title: "Vis hvad du kan", prompt: "Skriv den farvede del som en brøk.", answer: fraction(num, den), input: "fraction", visual: { kind: "fractionCircle", parts: den, filled: num }, solution: `${num} af ${den} lige store dele er farvede.` }; break;
    default: draft = { title: "Hvad er tilbage?", prompt: `${num} af ${den} lige store dele er markeret. Hvilken brøkdel er ikke markeret?`, answer: fraction(den-num, den), input: "fraction", visual: { kind: "fractionBar", parts: den, filled: num }, solution: `Der er ${den-num} umarkerede af ${den} dele. Det er ${fraction(den-num,den)}.` };
  }
  return { ...base, ...draft, id: `${lesson.id}-${slot}-${variant}` };
}

function createProvider() {
  return { name: "local-demo", authorExercise: authorFixture };
}

module.exports = { createProvider, MODES, MODES_BY_LESSON };
