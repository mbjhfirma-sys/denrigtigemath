const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const value=v=>v.form==='square'?v.x*v.x+v.b:v.a*v.x+v.b;
const shown=n=>String(n).replace('-', '−');

function compose(lessonId,type,v) {
  const graphLesson=lessonId==='HF-MAT-C-09-07';
  if(graphLesson) {
    if(!['linear','square'].includes(v.form)||!integer(v.a,v.form==='square'?1:1,v.form==='square'?1:3)||!integer(v.b,-2,2)||!integer(v.x,-2,2)) throw new Error('Ugyldig grafopgave');
  } else if(lessonId==='HF-MAT-C-10-01') {
    if(!['taxi','tank'].includes(v.form)||!integer(v.x,0,5)||v.form==='taxi'&&(![8,12,16].includes(v.a)||![30,40,50].includes(v.b))||v.form==='tank'&&(![-2,-3,-4].includes(v.a)||![30,40,50].includes(v.b))) throw new Error('Ugyldig lineær model');
  } else throw new Error('Ugyldig graflektion');
  const y=value(v),name=graphLesson&&v.form==='square'?'g':'f';
  const coefficient=v.a===1?'x':v.a===-1?'−x':v.a<0?`−${Math.abs(v.a)}x`:`${v.a}x`;
  const rule=v.form==='square'?`x² ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`:`${coefficient} ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b}`;
  const context=v.form==='taxi'?`En taxa koster ${v.b} kr i startpris og ${v.a} kr pr. kilometer. Prisen er f(x) = ${rule}.`:v.form==='tank'?`En tank indeholder ${v.b} liter og mister ${Math.abs(v.a)} liter pr. minut. Vandmængden er f(x) = ${rule}, indtil tanken er tom.`:`${name}(x) = ${rule}.`;
  const visual={kind:'functionPlot',form:v.form,a:v.a,b:v.b,targetX:v.x};
  const solution=`${name}(${shown(v.x)}) = ${v.form==='square'?`(${shown(v.x)})²`:`${shown(v.a)} · (${shown(v.x)})`} ${v.b<0?'− '+Math.abs(v.b):'+ '+v.b} = ${shown(y)}${v.form==='taxi'?' kr':v.form==='tank'?' liter':''}. Det giver punktet (${shown(v.x)}; ${shown(y)}) på grafen.`;
  const hint='Beregn y for det givne x. Punktet er (x; y). En lineær forskrift ændrer sig med det samme beløb for hvert trin i x.';
  let prompt,answer,input='number',options;
  if(type==='linearSolution') {
    answer=String(y);prompt=graphLesson?`${context} Beregn y-værdien til punktet på grafen ved x = ${shown(v.x)}. Skriv kun tallet.`:`${context} Hvad er ${v.form==='taxi'?'prisen i kroner':'vandmængden i liter'} ved x = ${shown(v.x)}? Skriv kun tallet.`;
  } else if(type==='linearBalance') {
    input='choice';
    if(graphLesson) {
      if(v.target==='point') {answer=`(${shown(v.x)}; ${shown(y)})`;options=[answer,`(${shown(y===v.x?y+1:y)}; ${shown(v.x)})`,`(${shown(v.x)}; ${shown(y+1)})`];prompt=`${context} Hvilket punkt hører til input x = ${shown(v.x)}?`;}
      else if(v.target==='shape') {answer=v.form==='square'?'En glat kurve':'En ret linje';options=[answer,v.form==='square'?'En ret linje':'En glat kurve','En cirkel'];prompt=`${context} Hvordan forløber grafen mellem de beregnede punkter?`;}
      else if(v.target==='steps') {answer='Beregn talpar, placér punkterne, og tegn grafens forløb';options=[answer,'Tegn altid en ret linje gennem tilfældige punkter','Byt x- og y-koordinaterne før punkterne placeres'];prompt=`${context} Hvordan bygger du grafen fra forskriften?`;}
      else throw new Error('Ugyldigt grafmål');
    } else {
      if(v.target==='start') {answer=`${v.b}${v.form==='taxi'?' kr':' liter'}`;options=[answer,`${Math.abs(v.a)}${v.form==='taxi'?' kr':' liter'}`,`${v.b+Math.abs(v.a)}${v.form==='taxi'?' kr':' liter'}`];prompt=`${context} Hvad er begyndelsesværdien ved x = 0?`;}
      else if(v.target==='rate') {answer=`${shown(v.a)}${v.form==='taxi'?' kr/km':' liter/min'}`;options=[answer,`${shown(v.b)}${v.form==='taxi'?' kr/km':' liter/min'}`,`${shown(-v.a)}${v.form==='taxi'?' kr/km':' liter/min'}`];prompt=`${context} Hvor meget ændrer y sig, når x stiger med én?`;}
      else if(v.target==='line') {answer='Ændringen er den samme for hvert trin i x';options=[answer,'Begyndelsesværdien skal være nul','x og y skal altid være samme tal'];prompt=`${context} Hvorfor er grafen en ret linje?`;}
      else throw new Error('Ugyldigt lineært mål');
    }
  } else if(type==='linearClaim') {
    if(!integer(v.claim,graphLesson?-10:0,graphLesson?20:150)) throw new Error('Ugyldigt grafforslag');
    input='choice';answer=v.claim===y?'Ja':'Nej';options=['Ja','Nej'];prompt=`${context} En elev vil sætte punktet (${shown(v.x)}; ${shown(v.claim)}) på grafen. Passer punktet?`;
  } else throw new Error('Ugyldig grafaktivitet');
  if(options&&new Set(options).size!==options.length) throw new Error('Gentagne svarmuligheder');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose,value};
