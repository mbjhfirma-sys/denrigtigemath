const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function compose(type,v) {
  if(!integer(v.x,-5,5)||!integer(v.y,-5,5)||v.x===0&&v.y===0&&type!=='linearBalance') throw new Error('Ugyldige koordinater');
  const visual={kind:'coordinateGrid',x:v.x,y:v.y};
  const solution=`Punktet A er (${v.x}; ${v.y}). Først aflæser du x vandret fra origo, dernæst y lodret. Positive x-værdier ligger mod højre, positive y-værdier opad. På x-aksen er y = 0, og på y-aksen er x = 0.`;
  const hint='Start i origo. Aflæs først den vandrette x-koordinat og derefter den lodrette y-koordinat.';
  let prompt,answer,input='choice',options;
  if(type==='linearBalance') {
    const cases={
      axes:['Hvilken akse er vandret i koordinatsystemet?','x-aksen','y-aksen','Begge akser er lodrette'],
      origin:['Hvad er koordinaterne til origo, hvor akserne krydser hinanden?','(0; 0)','(1; 1)','(0; 1)'],
      order:[`Punktet A ligger ved (${v.x}; ${v.y}). Hvilken koordinat skrives først?`,'x-koordinaten, som aflæses vandret','y-koordinaten, som aflæses lodret','Den største af de to koordinater']
    };
    if(!cases[v.target]) throw new Error('Ugyldigt koordinatmål');
    [prompt,answer,...options]=cases[v.target];options=[answer,...options];
  } else if(type==='linearSolution') {
    if(!['x','y'].includes(v.mode)) throw new Error('Ugyldigt koordinatsvar');
    input='number';answer=String(v[v.mode]);prompt=`Punktet A er markeret i koordinatsystemet. Hvad er ${v.mode}-koordinaten? Skriv kun tallet.`;
  } else if(type==='linearClaim') {
    if(!integer(v.claimX,-5,5)||!integer(v.claimY,-5,5)) throw new Error('Ugyldigt koordinatforslag');
    answer=v.claimX===v.x&&v.claimY===v.y?'Ja':'Nej';options=['Ja','Nej'];prompt=`Punktet A er markeret. En elev siger, at A har koordinaterne (${v.claimX}; ${v.claimY}). Passer det?`;
  } else throw new Error('Ugyldig koordinatopgave');
  if(type==='linearBalance'&&new Set(options).size!==3) throw new Error('Svarmulighederne gentages');
  return {prompt,answer,input,options,visual,hint,solution};
}
module.exports={compose};
