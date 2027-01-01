/* ===== 1.44 Screen without scrolling: every long tab gets compact sub-tabs (one group shown at a time).
   Groups are given by markers: an element that matches a marker starts a group, the next elements follow it.
   The chosen sub-tab is kept in S.ui.sub. A dot shows a group that has something to collect. ===== */
const SUBT={
  hero:[['ent','Entraîner',e=>e.classList.contains('ph')&&e.querySelector('#dmgsum')],['tal','Talents',e=>e.id==='talbox'],['eq','Équipement',e=>e.id==='gearbox'],['fam','Familiers',e=>e.id==='fambox'],['duel','Duel',e=>e.id==='duelbox'],
    ['rel','Reliques',e=>e.tagName==='H4'&&/Reliques/.test(e.textContent)],['st','Stats',e=>e.tagName==='H4'&&/Statistiques/.test(e.textContent)]],
  mis:[['mis','Missions',e=>e.id==='chlist'],['sea','Saison',e=>e.id==='sealist'],['pt','Portail',e=>e.id==='ptlist'],['dg','Donjons',e=>e.id==='dglist'],['ev','Événements',e=>e.id==='xmlist'],['ach','Succès',e=>e.id==='achlist']],
  evo:[['evo','Évolution',e=>e.id==='evobox'],['tree','Arbre',e=>e.tagName==='H4'&&/Arbre/.test(e.textContent)],['aura','Aura',e=>e.tagName==='H4'&&/aura/i.test(e.textContent)],['reb','Renaissance',e=>e.id==='reb']]};
/* the order in the page is not the order of the groups: the first child goes in the group of the first marker met before it, or the first group */
function subMark(t){const tab=$('t-'+t);if(!tab||!SUBT[t])return;const L=SUBT[t];let cur=null;const kids=[...tab.children].filter(e=>!e.classList.contains('subseg'));
  /* in Missions the page starts with events, portal, dungeon then missions: markers decide, unknown leading nodes go to the first group */
  for(const e of kids){const m=L.find(x=>x[2](e));if(m)cur=m[0];
    if(t==='mis'){if(e.id==='xmlist')cur='ev';else if(e.id==='ptlist')cur='pt';else if(e.id==='dglist')cur='dg';else if(e.id==='chlist'||e.id==='dlylist'||e.id==='mislist'||e.classList.contains('ph')||e.classList.contains('note'))cur='mis'}
    e.dataset.sg=cur||L[0][0]}}
function subGet(t){S.ui=S.ui||{};S.ui.sub=S.ui.sub||{};const k=S.ui.sub[t];return SUBT[t].some(x=>x[0]===k)?k:SUBT[t][0][0]}
function subSet(t,k){S.ui=S.ui||{};S.ui.sub=S.ui.sub||{};S.ui.sub[t]=k;dirty=true;subApply(t);const tab=$('t-'+t);if(tab)tab.scrollTop=0;$('panel').scrollTop=0}
function subApply(t){const tab=$('t-'+t);if(!tab)return;let seg=tab.querySelector(':scope>.subseg');
  if(!seg){seg=document.createElement('div');seg.className='seg subseg';seg.innerHTML=SUBT[t].map(([k,n])=>`<button data-sub="${t}:${k}">${n}<i class="subdot"></i></button>`).join('');tab.prepend(seg)}
  subMark(t);const k=subGet(t);tab.dataset.sub=k;for(const e of tab.children)if(e.dataset.sg)e.toggleAttribute('data-hid',e.dataset.sg!==k);seg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.sub===t+':'+k))}
/* only the sub-tab buttons: the tab itself also carries data-sub (the group shown), a click inside it must not scroll back up */
document.addEventListener('click',e=>{const b=e.target.closest('.subseg>button[data-sub]');if(!b)return;const [t,k]=b.dataset.sub.split(':');sfx('ui');subSet(t,k)});
/* nodes are rebuilt by renderPanel: markers and dots are refreshed every second (cheap: a few dozen elements) */
setInterval(()=>{for(const t in SUBT){const tab=$('t-'+t);if(!tab)continue;subApply(t);
  tab.querySelectorAll(':scope>.subseg button').forEach(b=>{const k=b.dataset.sub.split(':')[1];const has=[...tab.querySelectorAll(`:scope>[data-sg="${k}"]`)].some(g=>g.querySelector('.claim:not([disabled]),[data-sea],.mis.done'));b.classList.toggle('dot',has)})}},1000);
for(const t in SUBT)try{subApply(t)}catch(e){}

/* ===== 1.44 One Inventory: the Cards rubric opens the card window dressed as the inventory (same title, same rubric bar),
   with both decks visible live and one-click deck presets. Closing it, or picking another rubric, comes back to the inventory. ===== */
const INVR=[['eq','Équipement'],['res','Ressources'],['crd','Cartes'],['rew','Récompenses']];
function invNavHtml(on){return `<div class="seg invnav">${INVR.map(([k,n])=>`<button data-invnav="${k}" class="${k===on?'on':''}">${n}</button>`).join('')}</div>`}
function deckStrip(){const dk=deckIds(),cd=typeof cdeckGet==='function'?cdeckGet():[],nm=id=>esc((CBYID[id]||{}).n||'?'),cap=typeof CDECK!=='undefined'?CDECK:5;
  const slot=(l,n)=>Array.from({length:n},(_,i)=>l[i]?`<span class="dks on" title="${nm(l[i])}">${nm(l[i]).slice(0,10)}</span>`:'<span class="dks">—</span>').join('');
  const P=S.dpre||[];
  return `<div class="dkstrip"><div><b>Deck de Lumi</b> <small>${dk.length}/${deckSlots()}</small>${slot(dk,deckSlots())}</div><div><b>Deck de combat</b> <small>${cd.length}/${cap}</small>${slot(cd,cap)}</div>
  <div class="dkpre"><b>Préréglages</b>${[0,1,2].map(i=>`<button class="vb2" data-dpl="${i}" ${P[i]?'':'disabled'} title="${P[i]?'Charger ce deck':'Vide'}">${P[i]?P[i].n:'Vide'}</button><button class="vb2 dpsv" data-dps="${i}" title="Enregistrer les decks actuels ici">💾</button>`).join('')}</div></div>`}
function dpSave(i){S.dpre=S.dpre||[];S.dpre[i]={n:'Deck '+(i+1),d:deckIds().slice(),c:(typeof cdeckGet==='function'?cdeckGet():[]).slice()};dirty=true;toast('Decks enregistrés dans le préréglage '+(i+1),'');sfx('relic')}
function dpLoad(i){const p=(S.dpre||[])[i];if(!p)return;S.deck=p.d.filter(id=>cCount(id)).slice(0,deckSlots());S.cdeck=p.c.filter(id=>CBYID[id]&&cCount(id));try{setC.t=0;cbC.t=0}catch(e){}full=true;dirty=true;toast('Préréglage '+(i+1)+' chargé','');sfx('relic');try{colRefresh()}catch(e){}}
function cardsDress(){const T=$('t-best');if(!T)return;let n=T.querySelector('.invnav');if(!n){T.querySelector('.cfhead').insertAdjacentHTML('afterend',invNavHtml('crd')+'<div id="dkstripw"></div>');const h=T.querySelector('.cfhead h2');if(h)h.textContent='Inventaire'}
  setH($('dkstripw'),deckStrip())}
function cardsOpen(){try{invClose()}catch(e){}cardsFromInv=true;const b=document.querySelector('#tabs [data-t=best]');if(b)b.click();cardsDress()}
document.addEventListener('click',e=>{
  const c=e.target.closest('#invw [data-ic="crd"],[data-igo="tab:best"]');if(c&&document.body.classList.contains('invfull')){e.stopPropagation();e.preventDefault();if(!tabOpen('best')){toast('Continue l\'aventure pour débloquer les cartes','');return}sfx('ui');cardsOpen();return}
  const n=e.target.closest('[data-invnav]');if(n){const k=n.dataset.invnav;if(k==='crd')return;sfx('ui');cardsFromInv=false;$('cfclose').click();setTimeout(()=>{invOpen();invC=k;invRefresh()},380);return}
  const s=e.target.closest('[data-dps]');if(s){dpSave(+s.dataset.dps);cardsDress();return}
  const l=e.target.closest('[data-dpl]');if(l){dpLoad(+l.dataset.dpl);cardsDress();return}},true);
setInterval(()=>{if(tabNow==='best')try{cardsDress()}catch(e){}},1200);

/* ===== 1.44 Shard synthesis (rules shown in the UI):
   Conversion: 150 🦴 bone dust → 1 💠 shard.  Forge: 10 💠 → 300 💫 star dust (to upgrade cards you own, never to buy one).
   Re-roll: the role talents can be reset for free in the dungeon, every shard comes back. ===== */
const SYN={os:150,ecl:10,dust:300};
function synHtml(){const E=cdEco();return `<div class="syn"><b>⚗️ Synthèse d'éclats</b>
  <button class="vb2" data-syn="conv" ${E.os>=SYN.os?'':'disabled'}>🦴 ${SYN.os} → 💠 1</button><button class="vb2" data-syn="forge" ${E.ecl>=SYN.ecl?'':'disabled'}>💠 ${SYN.ecl} → 💫 ${SYN.dust}</button>
  <small>Conversion : les os en trop deviennent des éclats. Forge : les éclats en trop deviennent de la poussière pour améliorer tes cartes. Les talents se réinitialisent gratuitement au donjon (tous les éclats reviennent).</small></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-syn]');if(!b)return;const E=cdEco();
  if(b.dataset.syn==='conv'&&E.os>=SYN.os){E.os-=SYN.os;E.ecl+=1;sfx('relic');toast('+1 💠 éclat','')}
  else if(b.dataset.syn==='forge'&&E.ecl>=SYN.ecl){E.ecl-=SYN.ecl;S.dust=(S.dust||0)+SYN.dust;sfx('relic');toast(`+${SYN.dust} poussière d'étoile`,'')}else return;
  dirty=true;try{invRefresh()}catch(x){}const m=b.closest('.syn');if(m)m.outerHTML=synHtml()});
setInterval(()=>{try{const v=$('invlist');if(v&&invC==='res'&&document.body.classList.contains('invfull')&&!v.querySelector('.syn'))v.insertAdjacentHTML('beforeend',synHtml())}catch(e){}},700);

/* ===== 1.44 Complete seasons: countdown, active modifier, free pass + Étoile pass, 5 monthly objectives, milestones, smart reset.
   RESET each month: season points, tiers, objectives, Étoile pass.  KEPT forever: everything else, plus the Héritage
   (+2 % all damage per finished season) and every reward already collected. ===== */
const SEAMOD=[['dmg',.25,'glace','+25 % de dégâts contre les monstres de glace'],['gold',.25,'','+25 % d\'or partout'],['dmg',.25,'nature','+25 % de dégâts contre les monstres de nature'],['gold',.25,'','+25 % d\'or partout'],
  ['dmg',.25,'nature','+25 % de dégâts contre les monstres de nature'],['dmg',.25,'feu','+25 % de dégâts contre les monstres de feu'],['gold',.25,'','+25 % d\'or partout'],['gold',.25,'','+25 % d\'or partout'],
  ['dmg',.25,'ombre','+25 % de dégâts contre les monstres d\'ombre'],['dmg',.25,'ombre','+25 % de dégâts contre les monstres d\'ombre'],['gold',.25,'','+25 % d\'or partout'],['dmg',.25,'glace','+25 % de dégâts contre les monstres de glace']];
const seaMod=()=>SEAMOD[new Date().getMonth()];
function seaModB(k){try{const m=seaMod();if(m[0]!==k)return 1;if(m[2]&&biome().el!==m[2])return 1;return 1+m[1]}catch(e){return 1}}
const SEAOBJ=[['kills',2000,'Vaincre 2 000 monstres'],['bosses',40,'Battre 40 boss'],['skills',150,'Lancer 150 pouvoirs'],['chests',25,'Ouvrir 25 coffres'],['defwins',8,'Gagner 8 défenses']];
const SEAOP=150;
function seaObj(){const z=seaGet();if(!z.b){z.b={};for(const [k] of SEAOBJ)z.b[k]=S.stats[k]||0;z.oc=[];dirty=true}z.oc=z.oc||[];
  return SEAOBJ.map(([k,n,t],i)=>{const v=Math.max(0,(S.stats[k]||0)-z.b[k]);return {i,t,v:Math.min(v,n),n,ok:v>=n,got:z.oc.includes(i)}})}
const seaEtoOn=()=>seaObj().filter(o=>o.got).length>=3;
const seaEto=i=>({dust:20+i*6});
function seaEtoClaim(){const z=seaGet();if(!seaEtoOn())return;z.eg=z.eg||0;let d=0;while(z.eg<z.got){z.eg++;d+=seaEto(z.eg).dust}if(d){S.dust=(S.dust||0)+d;toast(`Passe Étoile : +${d} poussière d'étoile`,'');sfx('relic');dirty=true}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-seaobj]');if(b){const i=+b.dataset.seaobj,o=seaObj()[i],z=seaGet();if(!o||!o.ok||o.got)return;z.oc.push(i);seaAdd(SEAOP);sfx('relic');toast(`Objectif de saison : +${SEAOP} points`,'');dirty=true;full=true;return}
  if(e.target.closest('[data-seaeto]')){seaEtoClaim();full=true}});
{const base=seaHtml;seaHtml=function(){const z=seaGet(),O=seaObj(),on=seaEtoOn(),m=seaMod(),eg=z.eg||0;
  return base()+`<div class="seax">
  <div class="seamod">⚡ <b>Modificateur du mois :</b> ${m[3]}</div>
  <h4>Objectifs de saison <small>${O.filter(o=>o.got).length}/5 · 3 ouvrent le Passe Étoile</small></h4>
  <div class="seaobj">${O.map(o=>`<div class="${o.got?'got':''}"><span>${o.t}</span><i style="--p:${o.v/o.n*100}%"></i><small>${fmt(o.v)}/${fmt(o.n)}</small>${o.got?'✔':o.ok?`<button class="claim" data-seaobj="${o.i}">+${SEAOP}</button>`:''}</div>`).join('')}</div>
  <div class="seaeto ${on?'on':''}"><b>✦ Passe Étoile</b> ${on?`gratuit, débloqué : chaque palier donne aussi de la poussière d'étoile (${eg}/${z.got} récupérés)${z.got>eg?` <button class="claim" data-seaeto>Récupérer</button>`:''}`:'se débloque avec 3 objectifs de saison (aucun achat).'}</div>
  <details class="seamx"><summary>Ce qui repart à zéro le 1er du mois</summary><table><tr><th>Repart à zéro</th><th>Reste pour toujours</th></tr>
  <tr><td>Points et paliers de saison</td><td>Toutes les récompenses déjà récupérées</td></tr><tr><td>Objectifs de saison</td><td>Héritage : +2 % de dégâts par saison finie (${(S.seaH||[]).length})</td></tr>
  <tr><td>Passe Étoile (à redébloquer)</td><td>Or, étoiles, cartes, poussière, village, évolutions, âmes, donjon</td></tr><tr><td>Modificateur du mois</td><td>Zones, succès, bestiaire, classements passés</td></tr></table></details></div>`}}

/* ===== 1.44 save migration: every new field is optional; this only fills the defaults once and records the layout version ===== */
(function migrate(){try{S.ui=S.ui||{};S.ui.sub=S.ui.sub||{};if(!Array.isArray(S.dpre))S.dpre=[];if(!(S.layout>=144)){S.layout=144;dirty=true}}catch(e){}})();
