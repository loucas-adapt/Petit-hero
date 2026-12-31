/* ===== 1.31 unified inventory: equipment (weapons, shields, armours, spells, relics), resources, cards and decks, rewards.
   It only reads S; the two small additions are optional and old saves work as before:
   S.invSeen {"w:epee":level seen} for the "Nouveau" badge, S.invPin {"w:epee":1} for items pinned at the top. ===== */
let invC='eq';const INVV=[];
const INVK=['w','o','a','s','r'];
/* the first time, everything already owned counts as seen (no wall of "Nouveau" on an old save) */
function invSeen0(){if(S.invSeen)return;S.invSeen={};const t0=invT;for(const t of INVK){invT=t;for(const x of invItems())if(x.l)S.invSeen[x.eq]=x.l}invT=t0}
const invNew=x=>x.l>0&&S.invSeen&&(S.invSeen[x.eq]||0)<x.l;
function invMarkSeen(){if(!S.invSeen||!INVV.length)return;for(const [k,l] of INVV.splice(0))S.invSeen[k]=Math.max(S.invSeen[k]||0,l);dirty=true}
function invNewCount(){invSeen0();const t0=invT;let n=0;for(const t of INVK){invT=t;for(const x of invItems())if(invNew(x))n++}invT=t0;return n}
/* difference with the worn item of the same kind (shields only against the same kind of bonus) */
function invCmp(x,cur){if(x.v===undefined||!x.l)return'';const cv=cur&&cur.l?cur.v:0;if(x.vd&&cur&&cur.vd!==x.vd)return'';
  let d,u;if(invT==='w'){if(!cv)return'';d=(x.v/cv-1)*100;u=' %'}else{d=(x.v-cv)*100;u=' pts'}
  if(Math.abs(d)<.5)return'<em class="invcmp eq">=</em>';return `<em class="invcmp ${d>0?'up':'dn'}">${d>0?'▲ +':'▼ '}${Math.round(d)}${u}</em>`}
const nf=v=>fmt(Math.floor(v||0));
function invRow(ic,n,v,d,go,lab){return `<div class="invrow"><span class="invric">${ic}</span><div><b>${n}</b><small>${d}</small></div><strong>${v}</strong>${go?`<button class="vb2" data-igo="${go}">${lab||'Voir'}</button>`:''}</div>`}
function invView(c){
  if(c==='res'){const e=S.ess||{},ce=typeof cdEco==='function'?cdEco():{};
    return `<p class="note">Tout ce que Lumi a dans ses poches, et à quoi ça sert.</p><div class="invrows">
    ${invRow(COIN,'Or',nf(S.gold),'Compagnons, améliorations, paquets','tab:comp','Dépenser')}
    ${invRow(STAR,'Étoiles',nf(S.stars),'Évolutions de Lumi, paquets','tab:evo','Évoluer')}
    ${invRow(STONE,'Pierre',nf(S.stone),'Bâtiments, remparts et laboratoire du village','tab:vil','Village')}
    ${[['nature','🌿','Nature'],['feu','🔥','Feu'],['glace','❄️','Glace'],['ombre','🌑','Ombre'],['astral','✨','Astral']].map(([k,i,n])=>invRow(i,'Essence '+n,nf(e[k]),'Évolutions et Autel des essences (niv '+affL(k)+' : '+AFF[k].n+')','tab:evo','Autel')).join('')}
    ${invRow('💫','Poussière d\'étoile',nf(S.dust),'Améliore les cartes que tu possèdes','tab:best','Cartes')}
    ${invRow(SOUL,'Âmes',nf(S.reb&&S.reb.souls),'Talents de Renaissance, gardés pour toujours','tab:evo','Renaissance')}
    ${invRow('🦴','Os',nf(ce.os),'Monnaie du donjon en groupe','dg','Donjon')}
    ${invRow('💠','Éclats',nf(ce.ecl),'Gagnés en réussissant un donjon · talents de rôle Tank, Soin, Dégâts (5, 10, 20, 40)','dg','Donjon')}
    ${invRow('🗝️','Clé mythique',ce.k?'+'+ce.k:'—','Niveau de ta clé Mythique+','dg','Donjon')}</div>`}
  if(c==='crd'){const own=ownN(),dk=deckIds(),cd=typeof cdeckGet==='function'?cdeckGet():[],nm=id=>esc((CBYID[id]||{}).n||'?');
    return `<div class="invrows">
    ${invRow('🃏','Collection',`${own} / ${CARDS.length}`,'Chaque carte donne un bonus pour toujours','tab:best','Collection')}
    ${invRow('📦','Paquets à ouvrir',nf((S.packs||0)+(S.epacks||0)),'Normaux'+(S.epacks?` et ${S.epacks} épique${S.epacks>1?'s':''}`:''),'tab:best','Ouvrir')}</div>
    <h3 class="invh">Deck de Lumi <small>${dk.length} / ${deckSlots()} places</small></h3><p class="note">Effets forts dans l'aventure, le village et la défense.</p>
    <div class="invchips">${dk.map(id=>`<span>${nm(id)}</span>`).join('')||'<span class="no">Vide : choisis tes cartes</span>'}</div>
    <h3 class="invh">Deck de combat <small>${cd.length} / ${typeof CDECK!=='undefined'?CDECK:3}</small></h3><p class="note">Les sorts que tu lances dans le donjon en groupe.</p>
    <div class="invchips">${cd.map(id=>`<span>${nm(id)}</span>`).join('')||'<span class="no">Vide : des sorts par défaut sont utilisés</span>'}</div>
    <button class="big" data-igo="tab:best" style="margin-top:10px">🃏 Ouvrir ma collection de cartes</button>`}
  /* rewards waiting: packs, missions and daily quests, the daily chest */
  const np=(S.packs||0)+(S.epacks||0),mb=$('misbadge'),nm=mb&&mb.style.display!=='none'?+mb.textContent||0:0,ch=typeof chestReady==='function'&&chestReady();
  const rows=[np&&invRow('📦','Paquets de cartes',np,'Ouvre-les tous d\'un coup dans Cartes','tab:best','Ouvrir'),nm&&invRow('📜','Missions et quêtes du jour',nm,'Récompenses prêtes à récupérer','tab:mis','Récupérer'),ch&&invRow('🎁','Coffre du jour','prêt','Une récompense chaque jour','chest','Ouvrir'),S.cde&&S.cde.k&&invRow('🗝️','Clé mythique',`+${S.cde.k}`,'Prête pour un donjon Mythique+','dg','Donjon')].filter(Boolean);
  return rows.length?`<p class="note">Ce qui t'attend. Les coffres volants s'ouvrent dès que tu les attrapes.</p><div class="invrows">${rows.join('')}</div>`:`<div class="invempty"><b>Rien en attente</b><p>Tout est récupéré, bravo ! Les boss, les missions et les donjons en donnent de nouvelles.</p></div>`}
function invGo(g){invClose();setTimeout(()=>{
  if(g.startsWith('tab:')){const b=document.querySelector(`#tabs [data-t=${g.slice(4)}]`);if(b)b.click()}
  else if(g==='dg'){try{cdMenu()}catch(e){}}else if(g==='chest'){const b=$('dbtn');if(b)b.click()}},80)}
/* the Inventaire button in the hero tab shows how many items are new */
function invBadge(){const b=document.querySelector('#gearbox .invbtn');if(!b)return;const n=invNewCount();b.dataset.n=n||'';b.classList.toggle('hasnew',n>0)}
setInterval(()=>{try{if(tabNow==='hero'&&!document.body.classList.contains('invfull'))invBadge()}catch(e){}},1500);
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-ipin]');if(!b)return;const k=b.dataset.ipin;if(!S.invPin)S.invPin={};if(S.invPin[k])delete S.invPin[k];else S.invPin[k]=1;dirty=true;save();$('modal').classList.remove('on');sfx('ui');if(document.body.classList.contains('invfull'))invRefresh()});
/* PC: the I key opens and closes it (not while typing, not during a fight) */
document.addEventListener('keydown',e=>{if(e.key!=='i'&&e.key!=='I')return;if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||'')))return;
  if((typeof CG!=='undefined'&&CG)||DU||D||INTRO||!$('title').classList.contains('off'))return;
  if(document.body.classList.contains('invfull'))invClose();else{$('modal').classList.remove('on');invOpen()}});
