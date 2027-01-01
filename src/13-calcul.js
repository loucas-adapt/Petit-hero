/* ===== 1.43 Damage engine, made explicit and checkable.
   RULE 1 — inside one line, bonuses ADD: two hero cards at +60 % make +120 % (×2.2), two pieces of gear +10 % and +15 % make +25 %.
   RULE 2 — the lines MULTIPLY each other: a +60 % hero card (×1.6) and a +60 % deck slot (×1.6) make ×2.56, never one replacing the other.
   RULE 3 — short powers (Frénésie ×3, Rage ×5…) are one more multiplying line while they last; casting another power only extends them.
   RULE 4 — monsters no longer grow with Lumi's damage (they did up to 1.5 s, boss 12 s): only a floor of 0.25 s (boss 3 s) against instant kills.
   dmgParts() lists the exact factors used by tapDmg() / dps(): their product is checked against the real value (tests and the panel). ===== */
function dmgParts(kind){
  const L=[],m=(g,n,v)=>{if(isFinite(v)&&Math.abs(v-1)>1e-9)L.push({g,n,v})},boss=!!(M&&M.boss);
  const G=[['Évolutions de Lumi (×2 par étape)',2**stage()],['Niveau de Lumi',lvlMult()],['Espèces maîtrisées',1+.01*mast()],['Os du donjon',cdOsMul()],['Entraînement : Puissance',1+.05*hTr('pow')],['Talents et ensemble d\'objets',1+talB('dmg')/100]];
  if(kind==='tap'){
    L.push({g:'Base',n:'Force des coups (achat « Coups »)',v:tapBase(),base:1});
    for(const [n,v] of G)m('Progression',n,v);
    m('Équipement','Armure',1+armTap());m('Équipement','Casque, cape et gants',1+pcStat('dmg'));m('Équipement','Arme portée',1+eqTap());m('Équipement','Relique Gant',1+.15*rl('gant'));
    m('Renaissance','Âmes (+10 % chacune)',soulMult());m('Renaissance','Talent Frappe',1+.3*rbT('frappe'));
    m('Forme','Bonus de la forme actuelle',P().tap);
    m('Cartes','Collection : cartes Héros (additionnées)',1+cBonus('h'));m('Cartes','Deck : cartes Héros (additionnées)',1+deckB('h'));m('Cartes','Famille Héros complète',setB('h',1.5));m('Cartes','Collection globale (régions, mythes, village, saisons finies)',setMult());
    m('Famille','Famille choisie',1+famB('tap'));if(boss)m('Famille','Famille contre les boss',1+famB('boss'));
    m('Pouvoirs actifs','Frénésie',buff('frenesie')?3:1);m('Pouvoirs actifs','Rage',buff('rage')?5:1);
  }else{
    L.push({g:'Base',n:'Compagnons (somme de leurs dégâts)',v:COMPS.reduce((s,_,i)=>s+compDps(i),0),base:1});
    for(const [n,v] of G)m('Progression',n,v);
    m('Renaissance','Âmes (+10 % chacune)',soulMult());m('Renaissance','Talent Alliés',1+.3*rbT('allies'));
    m('Forme','Bonus de la forme actuelle',P().dps);m('Équipement','Relique Plume',1+.15*rl('plume'));
    m('Cartes','Collection : cartes Alliés (additionnées)',1+cBonus('a'));m('Cartes','Deck : cartes Alliés (additionnées)',1+deckB('a'));m('Cartes','Famille Alliés complète',setB('a',1.5));m('Cartes','Collection globale (régions, mythes, village)',setMult());
    m('Village','Tavernes (+8 % par niveau)',1+.08*vSum('tavern'));m('Famille','Famille choisie',1+famB('dps'));if(boss)m('Famille','Famille contre les boss',1+famB('boss'));
    m('Pouvoirs actifs','Frénésie',buff('frenesie')?3:1);m('Pouvoirs actifs','Cri de guerre',buff('cri')?10:1);m('Pouvoirs actifs','Renaissance',buff('renaissance')?6:1);m('Pouvoirs actifs','Horde',buff('horde')?4:1);
  }
  const prod=L.reduce((a,x)=>a*x.v,1);
  return {L,prod,extra:kind==='dps'&&S.cards?tapDmg()*mythAuto():0}}
/* the real value, to check the list against */
const dmgReal=k=>k==='tap'?tapDmg():dps();
function dmgCheck(k){const p=dmgParts(k),r=dmgReal(k),v=p.prod+p.extra;return {ok:Math.abs(v-r)<=1e-9*Math.max(1,Math.abs(r)),v,r}}
const pctTxt=v=>v>=1?`×${v<10?v.toFixed(2).replace('.',','):fmt(v)}`:`×${v.toFixed(2).replace('.',',')}`;
function dmgHtml(){
  const sec=(k,t)=>{const p=dmgParts(k);let g='';const rows=p.L.map(x=>{const h=x.g!==g?`<tr class="dg"><th colspan="2">${x.g}</th></tr>`:'';g=x.g;return h+`<tr><td>${x.n}</td><td>${x.base?fmt(x.v):pctTxt(x.v)}</td></tr>`}).join('');
    return `<h3 class="dmh">${t} <b>${fmt(p.prod+p.extra)}</b></h3><table class="dmt">${rows}${p.extra?`<tr class="dg"><th colspan="2">Cartes mythiques</th></tr><tr><td>Coups automatiques (${mythAuto()} par seconde)</td><td>+${fmt(p.extra)}</td></tr>`:''}</table>`};
  const c=critC(),d=critD();
  return `<h2>Détail des dégâts</h2>
  <p class="note dmr"><b>Règle :</b> sur une même ligne les bonus <b>s'additionnent</b> (2 cartes +60 % = +120 %) ; les lignes <b>se multiplient</b> (carte +60 % et deck +60 % = ×2,56). Un pouvoir lancé ne raccourcit jamais un autre pouvoir.</p>
  ${sec('tap','Un coup')}${sec('dps','Alliés par seconde')}
  <p class="note">Critique : ${Math.round(c*100)} % de chance, ×${fmt(d)} · Les monstres ne grandissent plus avec tes dégâts : seulement un minimum de 0,25 s (boss 3 s) pour ne pas mourir en un instant.</p>
  <button class="big" data-close>Fermer</button>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-dmgd]')){sfx('ui');showModal(dmgHtml())}});
/* the button sits under the hero's statistics */
setInterval(()=>{const st=$('stats');if(st&&!$('dmgdbtn')){const b=document.createElement('button');b.id='dmgdbtn';b.className='vb2';b.dataset.dmgd='';b.textContent='📊 Détail des dégâts';st.after(b)}},1000);

/* ===== 1.43 Taskbar: « Inventaire » replaces « Cartes ». The cards live in the inventory (rubrique Cartes, opened first when
   packs wait); the card window is opened from there and closing it comes back to the inventory. ===== */
let cardsFromInv=false;
{const b=document.querySelector('#tabs [data-t=inv]');if(b)b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();
  if(typeof INTRO!=='undefined'&&INTRO)return;if(S.opt&&S.opt.full)try{setFull(false)}catch(x){}
  $('modal').classList.remove('on');invOpen();invC='eq';setTimeout(invRefresh,70);
  try{if(typeof tutTick==='function')setTimeout(tutTick,200)}catch(x){}})}
/* opening the card window from the inventory */
document.addEventListener('click',e=>{const g=e.target.closest('[data-igo="tab:best"]');if(g&&document.body.classList.contains('invfull'))cardsFromInv=true},true);
$('cfclose').addEventListener('click',()=>{if(!cardsFromInv)return;cardsFromInv=false;setTimeout(()=>{try{invOpen();invC='eq';invRefresh()}catch(e){}},420)});
/* the badge: packs waiting + new equipment */
setInterval(()=>{const bd=$('invtbadge');if(!bd)return;let n=(S.packs||0)+(S.epacks||0);try{n+=invNewCount()}catch(e){}bd.textContent=n>0?(n>99?'99+':n):'';bd.style.display=n>0?'':'none'},1500);

/* ===== 1.43 Monnaies: what each one is for, where it comes from, where it goes (inventory, dungeon, help) ===== */
const MONEY=[
  ['🪙','Or','Monstres de l\'aventure, coffres, boss, gains hors ligne','Coups, compagnons, améliorations du héros','tab:comp'],
  ['⭐','Étoiles','Boss, missions, succès, saison','Évolutions de Lumi, couleurs d\'aura','tab:evo'],
  ['🪨','Pierre','Carrières du village, défenses, raids repoussés, attaques gagnées','Bâtiments, remparts, laboratoire, parcelles (gardée à la Renaissance)','tab:vil'],
  ['🌿','Essences (5 éléments)','Régions de l\'aventure selon leur élément, saison','Évolutions et Autel des essences (bonus permanents)','tab:evo'],
  ['💫','Poussière d\'étoile','Doublons des paquets de cartes','Améliorer une carte que tu possèdes (+1 exemplaire) · une carte seule ne s\'achète pas','tab:best'],
  ['👻','Âmes','Renaissance (plus tu vas loin, plus tu en gagnes)','+10 % de dégâts chacune pour toujours et talents de Renaissance','tab:evo'],
  ['🦴','Poussière d\'os','Chaque donjon en groupe (même perdu, un peu)','Améliorations du donjon','dg'],
  ['💠','Éclats','Donjon gagné : 1 + difficulté (Normal 0, Héroïque 1, Mythique 2) + trésors trouvés · ×2 en Mythique+ réussi','Talents de rôle Tank, Soin et Dégâts : 5, 10, 20 puis 40 éclats par palier, remboursés si tu réinitialises','dg'],
  ['🗝️','Clé mythique','Donjon Mythique+ réussi dans le temps (+1 ou +2)','Ouvre des donjons plus durs avec plus de butin','dg']];
function moneyHtml(focus){return `<h2>À quoi servent mes monnaies ?</h2><div class="mny">${MONEY.map(([i,n,g,s,go])=>`<div class="${focus&&n.startsWith(focus)?'on':''}"><i>${i}</i><div><b>${n}</b><small><u>Gagner :</u> ${g}</small><small><u>Dépenser :</u> ${s}</small></div></div>`).join('')}</div><button class="big" data-close>Compris</button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-money]');if(!b)return;e.stopPropagation();sfx('ui');
  if(document.getElementById('hlpov')&&$('hlpov').classList.contains('on'))$('hlpov').classList.remove('on');showModal(moneyHtml(b.dataset.money||''))});
/* a "?" next to the resources of the inventory and in the dungeon economy bar */
setInterval(()=>{try{const v=$('invlist');if(v&&invC==='res'&&!v.querySelector('[data-money]'))v.insertAdjacentHTML('afterbegin','<button class="vb2 mnyb" data-money>ℹ️ À quoi servent mes monnaies ?</button>');
  document.querySelectorAll('.cdeco').forEach(d=>{if(!d.querySelector('[data-money]'))d.insertAdjacentHTML('beforeend','<button class="vb2" data-money="Éclats" title="Os, éclats et clé : à quoi ils servent">?</button>')})}catch(e){}},700);

/* ===== 1.43 Adventure keyboard: Espace frappe, 1-6 lancent les pouvoirs (in the order shown), T attaque auto.
   Keys are changed in Settings → Touches du clavier (lines « Aventure : … »), and shown on the power buttons on PC. ===== */
const advKeyOk=()=>!(typeof CG!=='undefined'&&CG)&&!DU&&!D&&!(typeof RS!=='undefined'&&RS)&&!(typeof INTRO!=='undefined'&&INTRO)&&$('title').classList.contains('off')&&!$('modal').classList.contains('on')
  &&!document.body.classList.contains('invfull')&&!document.body.classList.contains('cardsfull')&&!$('vill').classList.contains('on')&&!(document.getElementById('hlpov')&&$('hlpov').classList.contains('on'))&&!KCAP;
let advKT=0;
document.addEventListener('keydown',e=>{if(!advKeyOk())return;const a=kAct(e,'A');if(!a)return;e.preventDefault();
  if(a==='A_atk'){if(e.repeat&&performance.now()-advKT<90)return;advKT=performance.now();const r=$('mon').getBoundingClientRect();try{tap({target:$('mon'),clientX:r.left+r.width/2,clientY:r.top+r.height/2})}catch(x){}return}
  if(a==='A_auto'){$('auto').click();return}
  /* 1.47: a power key held down casts once: the key's auto-repeat used to recast it at every end of recharge, without end */
  if(e.repeat)return;const i=+a.slice(3)-1,k=mySkills()[i];if(k)useSkill(k)});
function skKeys(){if(!matchMedia('(pointer:fine)').matches)return;const b=kBinds();document.querySelectorAll('#skills .sk').forEach((el,i)=>{const k=(b['A_p'+(i+1)]||[])[0];let t=el.querySelector('kbd');
  if(!k){if(t)t.remove();return}if(!t){t=document.createElement('kbd');el.appendChild(t)}const n=kName(k);if(t.textContent!==n)t.textContent=n;el.title=SKILLS[el.dataset.sk].n+' ('+n+')'})}
setInterval(skKeys,1000);
