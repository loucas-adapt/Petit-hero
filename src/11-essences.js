/* ===== 1.32 Autel des essences: essences were only spent on a few evolutions, then piled up.
   Each element now strengthens one part of the game for good (an affinity level, bought with that element),
   and 3 essences of one element can be turned into 1 of another.
   The bonuses act where the adventure's adaptive monsters do not cancel them: village, defense, towers, group dungeon, gold.
   S.aff {nature,feu,glace,ombre,astral} is optional: old saves start at 0. Function declarations only (used early by the village). ===== */
var AFF={
  nature:{n:'Sève des carrières',d:l=>`+${5*l} % de pierre dans les carrières du village`,s:'+5 % pierre'},
  feu:{n:'Ardeur des remparts',d:l=>`+${6*l} % de dégâts en Défense`,s:'+6 % Défense'},
  glace:{n:'Givre des tours',d:l=>`+${6*l} % de dégâts des tours (mode Tours) · +${(l*.5).toFixed(1).replace('.',',')} s contre les boss`,s:'+6 % tours, +0,5 s boss'},
  ombre:{n:'Lame d\'ombre',d:l=>`+${5*l} % de dégâts de Lumi dans le donjon en groupe`,s:'+5 % donjon'},
  astral:{n:'Faveur des étoiles',d:l=>`+${4*l} % d'or partout`,s:'+4 % or'}
};
function affL(k){return (S&&S.aff&&S.aff[k])||0}
function affCost(l){return Math.ceil(3*Math.pow(1.4,l))}
function affMul(k,p){return 1+p*affL(k)}
function affBuy(k){if(!AFF[k])return;const c=affCost(affL(k));if((S.ess[k]||0)<c){toast('Pas assez d\'essence '+EL[k].n,elIcon(k));sfx('miss');return}
  S.ess[k]-=c;if(!S.aff)S.aff={};S.aff[k]=affL(k)+1;sfx('relic');vib(20);toast(`${AFF[k].n} niveau ${S.aff[k]}`,elIcon(k));full=true;dirty=true;save()}
/* transmutation: 3 of one element give 1 of another, to unblock an evolution */
let TRF='nature',TRT='feu';
function affTrans(n){if(TRF===TRT)return;const k=3*n;if((S.ess[TRF]||0)<k){toast('Pas assez d\'essence '+EL[TRF].n,elIcon(TRF));sfx('miss');return}
  S.ess[TRF]-=k;S.ess[TRT]=(S.ess[TRT]||0)+n;sfx('claim');toast(`+${n} essence ${EL[TRT].n}`,elIcon(TRT));full=true;dirty=true;save()}
function affHtml(){
  const sel=(id,v)=>`<select id="${id}" aria-label="${id==='trf'?'Donner':'Recevoir'}">${ELK.map(k=>`<option value="${k}" ${k===v?'selected':''}>${EL[k].n} (${S.ess[k]||0})</option>`).join('')}</select>`;
  return `<div class="ph"><div><h2>Autel des essences</h2><p>Chaque essence renforce pour toujours une partie du jeu. Les évolutions en demandent aussi : garde-en un peu !</p></div></div>
  <div class="affl">${ELK.map(k=>{const l=affL(k),c=affCost(l),ok=(S.ess[k]||0)>=c,a=AFF[k];return `<div class="affr" style="--ec:${EL[k].c}"><span class="affi">${elIcon(k)}</span><div><b>${a.n} <small>niv ${l}</small></b><small>${l?a.d(l):'Pas encore éveillée'}</small><span class="nx">Niveau suivant : ${a.s}</span></div><button class="vb2 ${ok?'':'off'}" data-affb="${k}" ${ok?'':'aria-disabled="true"'}>${elIcon(k)} ${c}</button></div>`}).join('')}</div>
  <div class="afft"><b>Transmuter</b><span>3 ${sel('trf',TRF)} → 1 ${sel('trt',TRT)}</span><button class="vb2" data-afft="1">×1</button><button class="vb2" data-afft="5">×5</button></div>`}
onPanel(e=>{const b=e.target.closest('[data-affb]');if(b){affBuy(b.dataset.affb);return}const t=e.target.closest('[data-afft]');if(t)affTrans(+t.dataset.afft)});
document.addEventListener('change',e=>{if(e.target.id==='trf'){TRF=e.target.value;full=true}if(e.target.id==='trt'){TRT=e.target.value;full=true}});
