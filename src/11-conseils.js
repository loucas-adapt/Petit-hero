/* ---------- help: a short guide the first time you meet a mode, and "Que faire maintenant ?" in the village ---------- */
/* help windows that have nothing to do with the game in progress wait until it is over (defense, attack, raid, towers,
   dungeon, pack opening, live attack) and until no other window is open */
const playBusy=()=>{try{return !!(RS||D||CH||$('open').classList.contains('on'))}catch(e){return false}};
function helpModal(html){if(playBusy()||$('modal').classList.contains('on')){setTimeout(()=>helpModal(html),2500);return}showModal(html)}
function tutoOnce(k,title,lines){if(!S.tuto||typeof S.tuto!=='object')S.tuto={};if(S.tuto[k])return;S.tuto[k]=1;dirty=true;
  setTimeout(()=>showModal(`<h2>${title}</h2><p class="note" style="text-align:left">${lines.map(l=>'• '+l).join('<br>')}</p><button class="big" data-close>Compris !</button>`),350)}
const TUTO={
  atk:['Attaquer un village',['D\'abord l\'<b>éclaireur</b> : le temps est arrêté, regarde les défenses (ou « Quitter » pour partir sans rien perdre).','<b>Place toutes tes troupes</b> : choisis-en une en bas, puis touche l\'<b>eau au bord de l\'île</b>. Un drapeau bleu marque l\'endroit. Place aussi Lumi, puis touche « Lancer l\'attaque ».','<b>Lumi</b> : place-le, puis touche un bâtiment pour le diriger.','<b>Cartes</b> : l\'<b>énergie ⚡</b> monte pendant l\'attaque. Chaque carte a son coût ; jouée, elle repart sous le deck et la suivante arrive. Garde de l\'énergie pour le bon moment (Gel avant d\'entrer dans les tours, Soin quand tes troupes faiblissent…).','<b>Capacités</b> : une fois chacune, touche-les puis touche le terrain.','Étoiles : château détruit, 50 % du village, 100 % du village.']],
  lab:['Le laboratoire',['Une <b>recherche</b> à la fois, payée en pierre, sans ouvrier.','Chaque niveau rend une troupe plus solide et plus forte (les chiffres du niveau suivant sont affichés).','Améliore le laboratoire pour débloquer les niveaux suivants.']],
  story:['Le mode histoire',['30 villages pris par l\'armée du Roi d\'os, à libérer dans l\'ordre.','Chaque étoile se gagne une seule fois ; rejouer rapporte un peu de pierre.','Prépare ton armée dans l\'onglet Amis (camps d\'entraînement et laboratoire).']]};
/* what to do now: the most useful next steps, each with a button that goes there */
function nextList(){const L=[],free=maxB()-busyB(),hall=S.vil.b.find(b=>b.t==='hall');
  {const d=dmgList();if(d.length)L.push(['rep','Réparer le village',`${d.length} bâtiment${d.length>1?'s':''} endommagé${d.length>1?'s':''} : ${fmt(d.reduce((a,b)=>a+repCost(b),0))} pierres pour tout réparer.`])}
  const col=S.vil.b.some(x=>!x.bt&&(x.t==='mine'||x.t==='well')&&(x.st||0)>=1);if(col)L.push(['col','Récolter','Tes carrières et tes puits ont des ressources à récolter.']);
  if(hall&&!hall.bt&&hall.l<bCap('hall')){const w=hallWait();if(!w.length&&S.stone>=bCost('hall',hall.l+1)&&free>0)L.push(['hall','Améliorer le château',`Niveau ${hall.l+1} : plus de bâtiments, des tours plus fortes, une armée plus grande.`]);
    else if(w.length)L.push(['upall','Préparer le château',`Améliore encore ${w.length} bâtiment${w.length>1?'s':''} au niveau ${hallL()} pour pouvoir monter le château.`])}
  if(free>0&&upShow().size)L.push(['upall','Lancer des chantiers',`${free} ouvrier${free>1?'s':''} libre${free>1?'s':''} : « Tout améliorer » les met au travail.`]);
  else if(free<=0)L.push(['','Ouvriers occupés','Tous tes ouvriers travaillent : reviens quand un chantier est fini.']);
  const lab=S.vil.b.findIndex(b=>b.t==='lab'&&b.l>0);if(lab>=0&&!S.labR&&Object.keys(TRP).some(k=>(!TRP[k].need||TRP[k].need())&&tLvl(k)<labMax()&&S.stone>=labCost(k,tLvl(k)+1)))L.push(['lab','Lancer une recherche','Le laboratoire est libre : rends une troupe plus forte.']);
  if((S.packs||0)+(S.epacks||0)>0)L.push(['packs','Ouvrir tes paquets',`${(S.packs||0)+(S.epacks||0)} paquet${(S.packs||0)+(S.epacks||0)>1?'s':''} de cartes t\'attend${(S.packs||0)+(S.epacks||0)>1?'ent':''}.`]);
  L.push(['story','Mode histoire','Libère le prochain village du Roi d\'os.']);
  L.push(['tours','Tours',`Ton record : vague ${tdGet().best}. Les vagues rapportent de la pierre.`]);
  if(isWinter()){const w=wfGet(),nx=WFG.find((g,i)=>!w.got[i]);L.unshift(['wf','Festival d\'hiver',nx?`${w.f} flocons : prochaine récompense à ${nx.n}.`:'Toutes les récompenses sont gagnées !'])}
  {const e=wev();return L.slice(0,6).concat([['','Cette semaine : '+e.n,e.d]])}}
function nextShow(){const L=nextList();sfx('ui');
  showModal(`<h2>Que faire maintenant ?</h2><div class="nxl">${L.map(([k,t,d])=>`<div class="nxr"><span><b>${t}</b><small>${d}</small></span>${k?`<button class="claim" data-nx="${k}">Y aller</button>`:''}</div>`).join('')}</div><button class="big alt" data-close style="margin-top:8px">Fermer</button>`)}
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-nx]');if(!b)return;const k=b.dataset.nx;$('modal').classList.remove('on');
  if(k==='wf'){wfShow();return}
  if(k==='col')colAll();else if(k==='upall')upAll();else if(k==='rep'){repairAll();vRender()}
  else if(k==='hall'||k==='lab'){const i=S.vil.b.findIndex(x=>x.t===k);if(i>=0){vSel=i;vSheet='info';vRender()}}
  else if(k==='packs'){closeVillage();setTimeout(()=>{const t=document.querySelector('#tabs [data-t="best"]');if(t)t.click()},250)}
  else if(k==='story'){vSheet='story';vSel=-1;vMode=null;vRender()}
  else if(k==='tours')tdAsk()});
