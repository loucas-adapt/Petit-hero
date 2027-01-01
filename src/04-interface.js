/* ---------- HUD ---------- */
/* writes to the page only when the value changed: a text or style written each frame costs a style recalculation, even when it is the same */
const setT=(e,v)=>{if(e&&e._t!==v){e._t=v;e.textContent=v}},setS=(e,k,v)=>{if(e&&e['_'+k]!==v){e['_'+k]=v;e.style[k]=v}},setP=(e,k,v)=>{if(e&&e['_'+k]!==v){e['_'+k]=v;e.style.setProperty(k,v)}};
let SKB=null;
function hud(){
  const now=Date.now();
  setT($('gold'),fmt(S.gold));setT($('stars'),fmt(S.stars));
  setT($('lvl'),String(S.lvl));setS($('xpf'),'width',(S.xp/xpNeed(S.lvl)*100).toFixed(1)+'%');
  setT($('zn'),String(S.zone));
  setT($('killc'),CH?`Défi : ${CH.c.n}`:isBoss(S.zone)?'Combat de boss':(S.zone<S.maxZone?'Zone terminée':`${S.kills} / ${KPZ} monstres`));
  $('zprev').disabled=S.zone<=1;$('znext').disabled=S.zone>=S.maxZone;
  $('auto').classList.toggle('on',S.auto);$('auto').setAttribute('aria-pressed',S.auto);
  if(now-lastTap>1100&&combo&&!buff('rage'))combo=0;
  const c=$('combo');
  if(combo>=5){c.classList.add('on');const k=combo+'|'+comboCap();if(c._k!==k){c._k=k;c.textContent='Combo '+combo;const sm=document.createElement('small');sm.textContent='×'+(1+Math.min(combo,comboCap())/100).toFixed(2);c.append(sm)}}else{c.classList.remove('on');c._k=''}
  /* the skill buttons are looked up again only when the bar was redrawn */
  const bar=$('skills');if(!SKB||SKB.bar!==bar.firstElementChild||SKB.n!==bar.childElementCount)SKB={bar:bar.firstElementChild,n:bar.childElementCount,b:[...document.querySelectorAll('.sk')].map(b=>({b,k:b.dataset.sk,cd:b.querySelector('.cd'),t:b.querySelector('b')}))};
  for(const o of SKB.b){const {b,k}=o,sk=SKILLS[k];if(!sk)continue;const rem=(S.cds[k]||0)-now,act=buff(k);
    b.classList.toggle('act',act);
    setP(o.cd,'--p',rem>0&&!act?Math.min(100,rem/(skCd(sk)*1000)*100).toFixed(1)+'%':'0%');
    setT(o.t,act?Math.ceil(((S.buffs[k]||0)-now)/1000)+' s':rem>0?Math.ceil(rem/1000)+' s':sk.s);
    if(b.disabled!==rem>0)b.disabled=rem>0;
  }
  $('mon').classList.toggle('burn',buff('brasier')||buff('renaissance'));
  ensureMissions();
  ensureDaily();const ready=S.missions.filter(mdone).length+S.dly.q.filter(q=>!q.c&&dqProg(q)>=q.n).length+(dqBonusReady()?1:0)+(S.dly.tb&&!S.dly.tour&&tourDone().every(x=>x)?1:0)+(S.maxZone>=CHUNLOCK&&S.chd&&S.chd.day===dayKey()?S.chd.list.filter(k=>!S.chd.done[k]).length:S.maxZone>=CHUNLOCK?3:0);
  if(!$('dbtn')._i&&chestImg()){$('dbtn')._i=1;$('dbtn').querySelector('.dimg').style.backgroundImage=`url(${chestImg()})`}
  $('dbtn').classList.toggle('on',chestReady()&&(S.tut>=99||S.tut>=4));
  $('misbadge').style.display=ready?'block':'none';$('misbadge').textContent=ready;
  {const R=S.vil&&S.vil.raid,w=R&&R.warn&&!RS;const vb=document.querySelector('#tabs [data-t=vil]');if(vb)vb.classList.toggle('alert',!!w)}
  /* the number counts only the packs to open; a collection goal to claim or a free deck slot shows a "!" */
  {const np=(S.packs||0)+(S.epacks||0),ex=(S.colObj?COBJ.some(o=>!S.colObj[o.k]&&o.ok()):false)||deckFree();const bd=$('pkbadge');bd.style.display=np||ex?'block':'none';bd.textContent=np||'!';bd.title=np?np+' paquet'+(np>1?'s':'')+' à ouvrir':'Objectif de collection à réclamer ou place libre dans le deck'}
  $('evobadge').style.display=kids(curForm()).some(reqOk)||rebGood()?'block':'none';
  $('dmgsum').textContent='Dégâts par coup : '+fmt(tapDmg());
  $('dpssum').textContent='Ils attaquent tout seuls : '+fmt(dps())+' / s';
}

/* ---------- save ---------- */
let cloud=null,cloudBusy=false,lastCloud=0,cloudDirty=false;
function save(){if(restoring||INTRO)return;S.savedAt=Date.now();S.tmax=Math.max(S.tmax||0,Date.now());try{let o=CH?Object.assign({},S,{zone:CH.prev,auto:CH.prevAuto}):S;if(WAR)o=Object.assign({},o,{vil:WAR.saved});const str=JSON.stringify(o);localStorage.setItem(KEY,str);localStorage.setItem(KEY+'.h',seal(str))}catch(e){}cloudDirty=true}
function seal(t){let h=0x811c9dc5;t='ph-lumi-'+t;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)}
async function cloudSave(force){if(restoring||INTRO)return;
  if(!cloud||cloudBusy||!cloudDirty)return;
  if(!force&&Date.now()-lastCloud<20000)return;
  cloudBusy=true;cloudDirty=false;lastCloud=Date.now();
  try{await cloud.set({json:JSON.stringify(S),savedAt:S.savedAt})}catch(e){cloudDirty=true}
  cloudBusy=false;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();SYNC.hid=S.savedAt;cloudSave(true);try{cloudBackup(true)}catch(e){}}else{if($('title').classList.contains('off'))offline();if(S.acct&&SYNC.hid){SYNC.ok=false;cloudSync(SYNC.hid)}}});
let CLOCKBAD=false;
async function clockCheck(){
  try{const r=await fetch('index.html?horloge='+Date.now(),{method:'HEAD',cache:'no-store'}),d=Date.parse(r.headers.get('date')||'');if(!d)return;
    const off=Date.now()-d;CLOCKBAD=Math.abs(off)>15*60000;
    if(CLOCKBAD){S.savedAt=Date.now();showModal(`<h2>L'heure de ton téléphone n'est pas bonne</h2><p>Elle a ${Math.round(Math.abs(off)/60000)} minutes ${off>0?'d\'avance':'de retard'}. Mets l'heure automatique dans les réglages du téléphone, puis réessaie.</p><button class="big" data-clock>Réessayer</button>`)}}catch(e){}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-clock]')){$('modal').classList.remove('on');clockCheck()}});
function awayList(from){const now=Date.now(),L=[];if(!S.vil)return L;
  const fin=S.vil.b.filter(b=>b.bt&&b.bt<=now&&b.bt>from-1000).map(b=>`${BLD[b.t].n} niv ${b.nl||b.l+1}`).concat(AWF.splice(0));
  if(fin.length)L.push(['🏗️',fin.length>1?fin.length+' chantiers terminés':'Chantier terminé',fin.join(', ')]);
  const run=S.vil.b.filter(b=>b.bt&&b.bt>now);if(run.length)L.push(['⏳',run.length+' chantier'+(run.length>1?'s':'')+' en cours','prochain fini dans '+fmtT((Math.min(...run.map(b=>b.bt))-now)/1000)]);
  if(S.labR&&S.labR.end&&S.labR.end<=now&&S.labR.end>from-1000)L.push(['⚗️','Recherche terminée',(TRP[S.labR.k]?TRP[S.labR.k].n:'Troupe')+' niveau '+S.labR.to]);
  let st=0;for(const b of S.vil.b)if(b.t==='mine'&&b.l>0&&!b.dmg&&!b.bt)st+=Math.min(mineCap(b.l),(b.st||0)+mineRate(b.l)*Math.max(0,(now-(b.ts||now))/1000));
  if(st>=1)L.push([STONE,fmt(Math.floor(st))+' pierres à récolter','dans tes carrières']);
  if(S.exp&&S.exp.t1<=now)L.push(['🧭','Expédition rentrée','va chercher le butin dans Missions']);
  try{const n=dmgList().length;if(n)L.push(['🔥',n+' bâtiment'+(n>1?'s':'')+' abîmé'+(n>1?'s':''),'répare-les au village'])}catch(e){}
  try{if(S.shield>now)L.push(['🛡️','Bouclier actif','encore '+fmtT((S.shield-now)/1000)])}catch(e){}
  try{const z=seaLeft();if(z<=3)L.push(['🏆','La saison finit bientôt',z>1?'dans '+z+' jours':'aujourd\'hui ou demain : récupère tes paliers'])}catch(e){}
  return L}
function offline(from){
  if(CLOCKBAD||Date.now()<(S.tmax||0)-120000){S.savedAt=Date.now();return}
  const secs=Math.min(6*3600,(Date.now()-(from||S.savedAt))/1000);
  if(secs<30)return;
  const d=COMPS.reduce((s,_,i)=>s+compDps(i),0)*glob()*soulMult()*(1+.3*rbT('allies'))*P().dps*(1+.15*rl('plume'));
  const g=d>0?Math.floor(Math.min(d/hpOf(S.zone),1/(ADAPT.mon+.6))*secs*goldOf(S.zone)*goldMult()*offP()):0;
  /* 1.46 return summary: everything that moved while the game was closed, read before the village tick finishes it */
  let rs=[];try{rs=awayList(from||S.savedAt)}catch(e){}
  if(g<1&&!rs.length){S.savedAt=Date.now();return}
  if(g>0){S.gold+=g;S.stats.earned+=g}save();
  const real=(Date.now()-(from||S.savedAt))/1000,h=Math.floor(real/3600),mn=Math.floor(real%3600/60),dd=Math.floor(h/24);
  showModal(`<div class="pic">${heroImg(curForm())}</div><h2>Bon retour !</h2><p>Pendant ton absence (${dd?dd+' j '+(h%24)+' h':(h?h+' h ':'')+mn+' min'}) :</p>
  <div class="awl">${g>0?`<div class="awr"><span class="awi">${COIN}</span><b>+${fmt(g)} or</b><small>récolté par tes compagnons${secs<real-60?' (6 h max)':''}</small></div>`:''}${rs.map(r=>`<div class="awr"><span class="awi">${r[0]}</span><b>${r[1]}</b><small>${r[2]||''}</small></div>`).join('')}</div>
  <button class="big" data-close>Super !</button>`);
  full=true;
}

/* ---------- loop ---------- */
let dirty=true,full=true,last=performance.now(),saveT=0,panelT=0,vT=0,covAcc=0,hudT=0;
/* the adventure is covered by another screen (village, defense, duel, group dungeon, cards, pack): it keeps earning, but is computed
   only 4 times a second and nothing of it is drawn, so the screen in front gets the phone's power (battery, smoothness) */
const advCovered=()=>$('vill').classList.contains('on')||$('def').classList.contains('on')||$('open').classList.contains('on')||$('duel').classList.contains('on')||!!document.getElementById('cdg')||document.body.classList.contains('cardsfull');
function loop(now){
  /* 1.47.5 (phone heat): the adventure is worked out and drawn 30 times a second, not 60: its pictures have 8 steps and the fight counts real time */
  if(now-last<31){requestAnimationFrame(loop);return}
  const cov=advCovered();let raw=Math.min(1,(now-last)/1000);last=now;
  if(cov){covAcc+=raw;if(covAcc<.25){requestAnimationFrame(loop);return}raw=Math.min(2,covAcc);covAcc=0}else covAcc=0;
  /* test mode, only on the copy used for testing (the page sets PH_TEST): gold, stars and dust never run out */
  if(window.PH_TEST&&S){S.gold=Math.max(S.gold,1e300);S.stars=Math.max(S.stars,1e6);S.dust=Math.max(S.dust||0,1e6);S.stone=Math.max(S.stone||0,1e9)}
  const dt=raw*(buff('boucle')?3:1);
  const t=Date.now();
  try{
    if(M&&!M.dead){
      let d=CH&&(CH.c.noAllies||CH.c.weakOnly)?0:dps()*dt;
      if(M.boss)d*=P().bossDmg*(1+cBonus('r'))*(1+deckB('r'))*setB('r',1.5)*(buff('bouclier')?3:1);
      if(buff('brasier'))d+=M.max*(M.boss?.015:.06)*dt;
      if(buff('renaissance'))d+=M.max*(M.boss?.01:.03)*dt;
      if(M.af==='regen')d-=M.max*.03*raw;
      if(d>0)hit(d,false,false);else if(d<0){M.hp=Math.min(M.max,M.hp-d);drawHp()}
      if(M&&M.boss&&!M.dead){if(!buff('freeze'))M.t-=raw;$('btf').style.width=Math.max(0,M.t/bossTime()*100)+'%';if(M.t<=0)bossFail()}
      if(M&&!M.dead&&!weak&&t>nextWeak)showWeak();
    }
    if(t-vT>2000){vT=t;vTick();try{vUpCheck()}catch(e){}try{skinGrant()}catch(e){}try{hintTick()}catch(e){console.error(e)}try{raidCheck()}catch(e){console.error(e)}
      if(S.acct&&$('title').classList.contains('off')){onlUpload();cloudBackup();if(Date.now()-ONL.t>60000)onlRefresh(true).then(()=>{if(!$('modal').classList.contains('on')&&!RS)onlNews()})}if($('vill').classList.contains('on')){vRender();raidBtn()}}
    if(weak&&t>weak.until){hideWeak();nextWeak=t+(CH&&CH.c.weakOnly?rnd(300,700):rnd(2500,5500))}
    if(CH&&!CH.c.boss){CH.t-=raw;if(CH.t<=0)chEnd(false)}
    if(CH){const tl=Math.max(0,Math.ceil(CH.c.boss&&M?M.t:CH.t)),h=`<b>${CH.c.n}</b><span>${CH.kills} / ${CH.c.need}</span><span>${tl} s</span><button id="chquit">Abandonner</button>`;if($('chbar')._h!==h){$('chbar')._h=h;$('chbar').innerHTML=h}}
    if(!chestEl&&(chestQ>0||t>nextChest)&&S.maxZone>=2){if(chestQ>0)chestQ--;spawnChest();nextChest=t+rnd(45000,95000)/chestMult()}
    /* the adventure is not drawn while something covers it (village, defense, cards, pack): the fight goes on, only the drawing stops (battery) */
    const covered=cov;
    if(!covered){monFrame();heroFrame();petFrame(performance.now());tutTick()}
    /* the counters and buttons are refreshed 10 times a second (it was every frame) */
    if(t-hudT>95||full){hudT=t;hud()}
    panelT+=raw;
    /* the cards window is the panel itself, shown full screen: it is always kept up to date */
    if(!covered||document.body.classList.contains('cardsfull')){if(full){renderPanel();full=false;panelT=0}else if(panelT>.5){panelT=0;renderPanel()}}
    saveT+=raw;if(saveT>5){saveT=0;save();cloudSave()}
  }catch(e){console.error(e)}
  requestAnimationFrame(loop);
}

/* ---------- village & weapons ---------- */
const isWE=()=>[0,6].includes(new Date().getDay());
const RAR=[{n:'Commun',c:'#5f6b7a'},{n:'Rare',c:'#3d8bff'},{n:'Épique',c:'#9b5bff'},{n:'Légendaire',c:'#ff8a1c'}];
const WEAP=[
  {k:'fronde',n:'Fronde',i:'slingshot',r:0,dmg:1,rate:3,pat:'one',col:'#c99a6a'},
  {k:'dague',n:'Dague',i:'plain-dagger',r:0,dmg:1.3,rate:2.6,pat:'one',col:'#dfe6ee'},
  {k:'arc',n:'Arc court',i:'pocket-bow',r:0,dmg:.75,rate:3,pat:'two',col:'#c99a6a'},
  {k:'boomerang',n:'Boomerang',i:'boomerang',r:0,dmg:1.5,rate:2.2,pat:'pierce',col:'#ff8a3d'},
  {k:'arbalete',n:'Arbalète',i:'crossbow',r:1,dmg:2.6,rate:2.4,pat:'pierce',col:'#b98a5a'},
  {k:'hache',n:'Hache de guerre',i:'war-axe',r:1,dmg:3.4,rate:2,pat:'one',col:'#dfe6ee'},
  {k:'shuriken',n:'Shuriken',i:'ninja-star',r:1,dmg:1.4,rate:3,pat:'three',col:'#dfe6ee'},
  {k:'baguette',n:'Baguette de cristal',i:'crystal-wand',r:1,dmg:1.6,rate:3.4,pat:'two',col:'#7fe3ff'},
  {k:'marteau',n:'Marteau du tonnerre',i:'thor-hammer',r:2,dmg:7,rate:2,pat:'pierce',col:'#ffd23f'},
  {k:'sabre',n:'Sabre éclair',i:'lightning-saber',r:2,dmg:3.2,rate:3.2,pat:'three',col:'#7cf5ff'},
  {k:'arctonnerre',n:'Arc tonnerre',i:'lightning-bow',r:2,dmg:4,rate:3,pat:'two',col:'#ffd23f'},
  {k:'epee',n:'Épée d\'énergie',i:'energy-sword',r:2,dmg:9,rate:2,pat:'one',col:'#ff6fa8'},
  {k:'trident',n:'Trident des marées',i:'magic-trident',r:3,dmg:9,rate:2.6,pat:'three',col:'#4ec9b0'},
  {k:'zeus',n:'Épée de Zeus',i:'zeus-sword',r:3,dmg:14,rate:2.6,pat:'pierce',col:'#ffe680'},
  {k:'orbe',n:'Sceptre astral',i:'orb-wand',r:3,dmg:8,rate:3.4,pat:'three',col:'#c9b8ff'},
  {k:'torche',n:'Torche ardente',i:'flame',r:0,dmg:1.2,rate:2.8,pat:'one',col:'#ff9f1c'},
  {k:'lameos',n:'Lame d\'os',i:'broadsword',r:1,dmg:2.2,rate:2.8,pat:'one',col:'#e9e2d0'},
  {k:'hacheos',n:'Hache d\'os',i:'battle-axe',r:1,dmg:3,rate:2.2,pat:'pierce',col:'#e9e2d0'},
  {k:'batonos',n:'Bâton d\'os',i:'wizard-staff',r:2,dmg:3.5,rate:3,pat:'two',col:'#c9b8ff'},
  {k:'arbaos',n:'Arbalète d\'os',i:'crossbow',r:2,dmg:4.5,rate:2.6,pat:'pierce',col:'#e9e2d0'},
  {k:'baguetted',n:'Baguette dorée',i:'crystal-wand',r:2,dmg:3,rate:3.6,pat:'three',col:'#ffd23f'},
  {k:'berserk',n:'Hache du berserker',i:'battle-axe',r:3,dmg:12,rate:2.2,pat:'pierce',col:'#ff4d6d'},
  {k:'batonastral',n:'Bâton des étoiles',i:'wizard-staff',r:3,dmg:10,rate:3,pat:'three',col:'#c9b8ff'},
  {k:'masse',n:'Masse à crâne',i:'thor-hammer',r:2,dmg:8.5,rate:1.8,pat:'pierce',col:'#e9e2d0'},
  {k:'lanterne',n:'Lanterne des âmes',i:'flame',r:2,dmg:3.8,rate:3,pat:'two',col:'#9fe0ff'},
  /* 1.36: new weapons (KayKit Halloween bones, recoloured KayKit weapons) */
  {k:'gourdin',n:'Gourdin d\'os',i:'thor-hammer',r:0,dmg:1.6,rate:2.4,pat:'one',col:'#e9e2d0'},
  {k:'femur',n:'Fémur du géant',i:'thor-hammer',r:1,dmg:3.2,rate:2,pat:'pierce',col:'#e9e2d0'},
  {k:'dagueg',n:'Dague de givre',i:'plain-dagger',r:1,dmg:2,rate:3,pat:'two',col:'#9fe0ff'},
  {k:'arbalg',n:'Arbalète de givre',i:'crossbow',r:2,dmg:5,rate:2.6,pat:'two',col:'#9fe0ff'},
  {k:'hachel',n:'Hache de lave',i:'war-axe',r:2,dmg:6.5,rate:2,pat:'pierce',col:'#ff7a3d'},
  {k:'epeeo',n:'Épée d\'ombre',i:'energy-sword',r:3,dmg:13,rate:2.4,pat:'three',col:'#b07cff'},
  {k:'bonroi',n:'Sceptre du Roi d\'os',i:'wizard-staff',r:3,dmg:11,rate:3,pat:'pierce',col:'#ffd23f'}
];
const TAPW=[.1,.2,.4,.8];
/* 1.45 class affinity: an item made for Lumi's class works better (weapon ×2, item of the left hand ×1.5), and the signature
   weapon of the specialisation even more (×3): a mage wants a wand or a sceptre, a berserker the berserker's axe. No malus otherwise. */
const CLSW={mage:['baguette','orbe','batonos','baguetted','batonastral','lanterne','bonroi','trident','torche'],
  guerrier:['hache','marteau','epee','zeus','sabre','lameos','hacheos','berserk','masse','gourdin','femur','hachel','epeeo'],
  rodeur:['fronde','dague','arc','boomerang','arbalete','shuriken','arctonnerre','arbaos','dagueg','arbalg']};
const CLSSIG={berserker:['berserk','hache','hachel','hacheos'],paladin:['marteau','zeus','masse'],pyro:['torche','lanterne','hachel'],chrono:['orbe','batonastral','baguetted'],assassin:['dague','dagueg','shuriken','epeeo'],chasseur:['arc','arctonnerre','arbalete','arbaos','arbalg']};
const CLSO={mage:['livre','livreo'],guerrier:['rond','blason','pointes','bois','glace','lave','royal','carre','nord','ecu','blasonr','givreecu','egide'],rodeur:['parade','carquois','torcheg']};
const CLSN={mage:'mage',guerrier:'guerrier',rodeur:'rôdeur'};
const heroCls=()=>(S.path&&S.path[2])||'',heroSub=()=>(S.path&&S.path[3])||'';
function clsAffW(k){const c=heroCls();if(!c||!CLSW[c])return 1;if((CLSSIG[heroSub()]||[]).includes(k))return 3;return CLSW[c].includes(k)?2:1}
function clsAffO(k){const c=heroCls();return c&&CLSO[c]&&CLSO[c].includes(k)?1.5:1}
function clsFor(k,o){for(const c in (o?CLSO:CLSW))if((o?CLSO:CLSW)[c].includes(k))return CLSN[c];return ''}
function clsTxt(k,o){const a=o?clsAffO(k):clsAffW(k),f=clsFor(k,o);let s=a>1?` · <b class="clsok">★ ×${String(a).replace('.',',')} pour ta classe</b>`:f?` · pour ${f}`:'';try{s+=eqSetTxt(k,o)}catch(e){}return s}
/* ---------- hero equipment (v1.2): left hand, armour, spell ---------- */
const OFFH=[
  {k:'rond',n:'Bouclier rond',r:0,m:'w_Skeleton_Shield_Small_A',hp:.15,d:'PV en duel'},
  {k:'livre',n:'Grimoire',r:0,m:'wp_spellbook_closed',cd:.05,d:'capacités plus rapides'},
  {k:'parade',n:'Dague de parade',r:1,m:'wp_dagger',crit:.03,d:'chance de critique'},
  {k:'torcheg',n:'Torche',r:1,m:'dg_torch',gold:.1,d:'or gagné'},
  {k:'blason',n:'Bouclier à blason',r:1,m:'wp_shield_badge',hp:.3,d:'PV en duel'},
  {k:'livreo',n:'Grimoire ouvert',r:2,m:'wp_spellbook_open',cd:.1,d:'capacités plus rapides'},
  {k:'pointes',n:'Bouclier à pointes',r:2,m:'wp_shield_spikes_color',hp:.4,thorn:.15,d:'PV en duel, renvoie 15 % des coups'},
  {k:'carquois',n:'Carquois',r:2,m:'wp_quiver',crit:.06,d:'chance de critique'},
  {k:'potionv',n:'Fiole de vie',r:3,m:'dg_potion_green',hp:.6,gold:.1,d:'PV en duel et or'},
  {k:'egide',n:'Égide dorée',r:3,m:'wp_shield_badge',hp:.7,crit:.04,tint:[1.5,1.15,.5],d:'PV en duel et critique'},
  {k:'bois',n:'Bouclier de bois',r:0,m:'wp_shield_round_color',hp:.2,d:'PV en duel'},
  {k:'os',n:'Bouclier d\'os',r:1,m:'w_Skeleton_Shield_Small_A',hp:.25,crit:.02,tint:[1.25,1.2,1.05],d:'PV en duel et critique'},
  {k:'glace',n:'Bouclier de glace',r:2,m:'wp_shield_round_color',hp:.45,cd:.05,tint:[.6,1.1,1.6],d:'PV en duel, capacités plus rapides'},
  {k:'lave',n:'Bouclier de lave',r:3,m:'wp_shield_spikes_color',hp:.6,thorn:.25,tint:[1.6,.55,.3],d:'PV en duel, renvoie 25 % des coups'},
  {k:'royal',n:'Pavois royal',r:3,m:'wp_shield_badge',hp:.8,gold:.1,tint:[.55,.75,1.6],d:'PV en duel et or'},
  /* 1.36: KayKit Adventurers and Skeletons pieces added to the game */
  {k:'carre',n:'Bouclier carré',r:0,m:'wp_shield_square',hp:.22,d:'PV en duel'},
  {k:'nord',n:'Bouclier du Nord',r:1,m:'wp_shield_round_barbarian',hp:.32,d:'PV en duel'},
  {k:'oss',n:'Rondache d\'os',r:1,m:'w_Skeleton_Shield_Small_B',hp:.26,crit:.02,d:'PV en duel et critique'},
  {k:'ecu',n:'Écu du chevalier',r:1,m:'wp_shield_square_color',hp:.3,cd:.03,d:'PV en duel, capacités plus rapides'},
  {k:'chope',n:'Chope de taverne',r:2,m:'wp_mug_full',gold:.15,d:'or gagné'},
  {k:'blasonr',n:'Blason royal',r:2,m:'wp_shield_badge_color',hp:.45,gold:.05,d:'PV en duel et or'},
  {k:'pavos',n:'Grand pavois d\'os',r:2,m:'w_Skeleton_Shield_Large_A',hp:.5,thorn:.1,d:'PV en duel, renvoie 10 % des coups'},
  {k:'remos',n:'Rempart d\'os',r:3,m:'w_Skeleton_Shield_Large_B',hp:.75,thorn:.2,d:'PV en duel, renvoie 20 % des coups'},
  {k:'carqos',n:'Carquois d\'os',r:3,m:'w_Skeleton_Quiver',crit:.08,d:'chance de critique'},
  {k:'givreecu',n:'Écu de givre',r:3,m:'wp_shield_square_color',hp:.7,cd:.08,tint:[.6,1.1,1.7],d:'PV en duel, capacités plus rapides'}
];
const ARM=[
  {n:'Tenue de voyage',r:0,tap:0},
  {n:'Armure de cuir',r:0,tap:.08,tint:[0.78,0.45,0.16]},
  {n:'Armure de bronze',r:1,tap:.15,tint:[1.15,0.59,0.16],cape:1},
  {n:'Armure de fer',r:1,tap:.25,tint:[0.68,0.77,0.93],cape:1,helm:1},
  {n:'Armure d\'or',r:2,tap:.4,tint:[1.51,1.12,0.2],cape:1,helm:1},
  {n:'Armure de cristal',r:2,tap:.6,tint:[0.42,1.15,1.65],cape:1,helm:1},
  {n:'Armure d\'ombre',r:3,tap:.85,tint:[0.28,0.15,0.64],cape:1,helm:1},
  {n:'Armure du dragon',r:3,tap:1.2,tint:[1.51,0.16,0.15],cape:1,helm:1}
];
const SPELLS=['foudre','tourbillon','pluie','gel','benediction','bouclier','lame','horde','spectre','meteore','rage','tresors','potion','boucle','eclipse'],SPR_R={foudre:0,tourbillon:0,pluie:0,gel:1,benediction:1,bouclier:1,lame:1,horde:2,spectre:2,meteore:2,rage:2,tresors:2,potion:3,boucle:3,eclipse:3};
function gearInit(){if(!S.gear)S.gear={off:{},arm:{0:1},spl:{}};if(!S.eqg)S.eqg={off:null,arm:0,spl:null};if(!S.gear.arm[0])S.gear.arm[0]=1}
const gLv=(t,k)=>(S.gear&&S.gear[t]&&S.gear[t][k])||0;
const gearStat=st=>{const o=S.eqg&&S.eqg.off&&OFFH.find(x=>x.k===S.eqg.off);return o&&o[st]?o[st]*(1+.15*(gLv('off',o.k)-1))*clsAffO(o.k):0};
const armTap=()=>{const a=S.eqg?S.eqg.arm||0:0;return ARM[a]?ARM[a].tap*(1+.1*(gLv('arm',a)-1)):0};
const heroKey=()=>curForm()+'|'+((S.def&&S.def.eq)||'')+'|'+((S.eqg&&S.eqg.off)||'')+'|'+((S.eqg&&S.eqg.arm)||0)+'|'+((S.eqg&&S.eqg.h)||'')+((S.eqg&&S.eqg.c)||'')+((S.eqg&&S.eqg.g)||'');
function offImg(o){return `<span class="gi3">${i3('off_'+o.k,icon('round-shield','#cfd6de'))}</span>`}
function gearHtml(){
  gearInit();const W=eqW(),o=S.eqg.off&&OFFH.find(x=>x.k===S.eqg.off),A=ARM[S.eqg.arm||0],sp=S.eqg.spl;
  const slot=(k,lab,img,name,sub)=>`<button class="gslot" data-gslot="${k}"><span class="gimg">${img}</span><b>${lab}</b><span>${name}</span><small>${sub}</small></button>`;
  return `<div class="ph"><div><h2>Équipement</h2><p>Ce que porte Lumi se voit sur lui, en aventure comme en raid.</p></div></div><div class="gslots">
  ${slot('w','Arme',weaponImg(W),W.n,`Coups +${Math.round(eqTap()*100)} %`)}
  ${slot('o','Main gauche',o?offImg(o):'<span class="gnone">—</span>',o?o.n:'Rien',o?`+${Math.round(((o.hp||o.cd||o.crit||o.gold)||0)*(1+.15*(gLv('off',o.k)-1))*100)} % ${o.d}`:'Gagne-en sur les boss')}
  ${slot('a','Armure',`<span class="garm" style="background:${A.tint?`rgb(${A.tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span>`,A.n,`Coups +${Math.round(armTap()*100)} %`)}
  ${slot('s','Sort',sp?i3('sk_'+sp,icon(SKILLS[sp].i,'#fff')):'<span class="gnone">—</span>',sp?SKILLS[sp].n:'Aucun',sp?'Bouton de capacité en plus':'Équipe un parchemin')}
  </div><p class="note">Les boss, les défis et les raids donnent parfois de l'équipement. Les doublons le font monter de niveau.</p>`;
}
/* ---------- inventory: weapons, shields (left hand), spells and armours, shown like the cards ---------- */
let invT='w',invQ='',invSort='p',invOwn=false;
const offVal=o=>((o.hp||o.cd||o.crit||o.gold)||0)*(1+.15*(Math.max(1,gLv('off',o.k))-1))*clsAffO(o.k);
function invItems(){gearInit();pcInit();
  if('hcg'.includes(invT)&&invT.length===1){const s=invT;return [{k:'',n:'Rien',r:0,l:1,v:0,vd:PCS[s].sd,on:!S.eqg[s],img:'<span class="gnone">—</span>',eq:s+':',sub:'Aucun '+PCS[s].n.toLowerCase()}].concat(PCS[s].list.map(it=>{const l=pcLv(s,it.k);return {k:it.k,n:it.n,r:it.r,l,v:l?pcVal(s,it,l):0,vd:PCS[s].sd,on:S.eqg[s]===it.k,img:pcImg(s,it.k,!l),eq:s+':'+it.k,sub:`+${Math.round(pcVal(s,it,l)*100)} % ${PCS[s].sd}`}}))}
  if(invT==='r')return RELICS.map(o=>({k:o.k,n:o.n,r:Math.min(3,Math.floor(rl(o.k)/4)),l:rl(o.k),on:false,rel:1,img:icon(o.i,'#ffd23f'),eq:'r:'+o.k,sub:o.d+(rl(o.k)>1?` (×${rl(o.k)})`:'')+' · toujours active'}));
  if(invT==='w')return WEAP.map(w=>({k:w.k,n:w.n,r:w.r,l:wLvl(w.k),v:wLvl(w.k)?wDmg(w):0,on:S.def.eq===w.k,img:weaponImg(w,!wLvl(w.k)),eq:'w:'+w.k,sub:`Défense ×${w.dmg} · ${PATN[w.pat]}${clsTxt(w.k)}`}));
  if(invT==='o')return OFFH.map(o=>({k:o.k,n:o.n,r:o.r,l:gLv('off',o.k),v:gLv('off',o.k)?offVal(o):0,vd:o.d,on:S.eqg.off===o.k,img:offImg(o),eq:'o:'+o.k,sub:`+${Math.round(offVal(o)*100)} % ${o.d}${clsTxt(o.k,1)}`}));
  if(invT==='s')return SPELLS.filter(k=>SKILLS[k]).map(k=>({k,n:SKILLS[k].n,r:SPR_R[k]||0,l:gLv('spl',k),on:S.eqg.spl===k,img:i3('sk_'+k,icon(SKILLS[k].i,'#fff')),eq:'s:'+k,sub:SKILLS[k].d||''}));
  return ARM.map((a,i)=>({k:String(i),n:a.n,r:a.r,l:gLv('arm',i),v:gLv('arm',i)?a.tap*(1+.1*(gLv('arm',i)-1)):0,on:(S.eqg.arm||0)===i,img:`<span class="garm" style="background:${a.tint?`rgb(${a.tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span>`,eq:'a:'+i,sub:`Coups +${Math.round(a.tap*100)} %`}))}
function invHtml(){const all=invItems(),q=fold(invQ.trim());
  let list=all.filter(x=>(!invOwn||x.l)&&(!q||(x.l&&fold(x.n).includes(q))||fold(RAR[x.r].n).includes(q)));
  const by={p:(a,b)=>(b.l?1:0)-(a.l?1:0)||b.r-a.r||b.l-a.l,r:(a,b)=>b.r-a.r||b.l-a.l||a.n.localeCompare(b.n,'fr'),l:(a,b)=>b.l-a.l||b.r-a.r,n:(a,b)=>a.n.localeCompare(b.n,'fr'),o:(a,b)=>(a.l?1:0)-(b.l?1:0)||b.r-a.r}[invSort];invSeen0();const pin=x=>S.invPin&&S.invPin[x.eq]?1:0;list=list.slice().sort((a,b)=>pin(b)-pin(a)||by(a,b));
  const cur=all.find(x=>x.on);INVV.push(...all.filter(x=>x.l).map(x=>[x.eq,x.l]));
  return `<div class="invcur">${invT==='r'?'<div><small>Reliques</small><b>Toutes actives en même temps</b><span>Plusieurs exemplaires : effet multiplié</span></div>':cur?`<span class="invcimg">${cur.img}</span><div><small>Équipé</small><b>${cur.n}</b><span>${cur.sub}</span></div>`:`<div><small>Équipé</small><b>Rien</b></div>`}</div>
  <p class="note cfcount">${list.length} affiché${list.length>1?'s':''} · ${all.filter(x=>x.l).length} / ${all.length} possédés · les doublons font monter le niveau (max 10)</p>
  <div class="invgrid">${list.map(x=>`<button class="invit r${x.r} ${x.on?'on':''} ${x.l?'':'lock'}" data-invi="${x.eq}" style="--rc:${RAR[x.r].c}"><span class="invimg">${x.img}</span><b>${x.l?x.n:'???'}</b><small>${RAR[x.r].n}${x.l?' · niv '+x.l:''}</small>${x.on?'<i class="invon">Équipé</i>':invNew(x)?'<i class="invnew">Nouveau</i>':''}${pin(x)?'<i class="invpin">★</i>':''}${!x.on&&x.l?invCmp(x,cur):''}</button>`).join('')||'<p class="note">Aucun objet ne correspond.</p>'}</div>`}
function invRefresh(){document.querySelectorAll('#invw [data-it]').forEach(b=>b.classList.toggle('on',b.dataset.it===invT));document.querySelectorAll('#invw [data-ic]').forEach(b=>b.classList.toggle('on',b.dataset.ic===invC));
  const eqv=invC==='eq';$('invsub').style.display=eqv?'':'none';$('invtool').style.display=eqv?'':'none';
  {const b=$('inv3');if(b)b.style.display=eqv?'':'none'}if(!eqv){setH($('invlist'),invView(invC));return}setH($('invlist'),invHtml());try{inv3d()}catch(e){console.error(e)}
  $('invsum').textContent=`Armes ${WEAP.filter(w=>wLvl(w.k)).length}/${WEAP.length} · Boucliers ${OFFH.filter(o=>gLv('off',o.k)).length}/${OFFH.length} · Pièces ${'hcg'.split('').reduce((a,s)=>a+PCS[s].list.filter(i=>pcLv(s,i.k)).length,0)}/${'hcg'.split('').reduce((a,s)=>a+PCS[s].list.length,0)} · Sorts ${SPELLS.filter(k=>gLv('spl',k)).length}/${SPELLS.length}`}
function invOpen(t){invT=t||invT;if(t)invC='eq';try{pcIcons()}catch(e){}document.body.classList.add('invfull');$('invw').scrollTop=0;sfx('ui');setTimeout(invRefresh,60)}
function invClose(){invMarkSeen();inv3dStop();document.body.classList.remove('invfull');sfx('ui');full=true}
function invDetail(eq){const x=invItems().find(i=>i.eq===eq);if(!x)return;
  if(!x.l){showModal(`<div class="invbig lock" style="--rc:${RAR[x.r].c}">${x.img}</div><h2>Objet inconnu</h2><p>${RAR[x.r].n} · ${{w:'arme',o:'bouclier',s:'sort',a:'armure',r:'relique',h:'casque',c:'cape',g:'gants'}[invT]}</p><p class="note">Les boss, les défis, les raids et les caisses de la défense donnent de l'équipement.</p><button class="big alt" data-close>Fermer</button>`);return}
  showModal(`<div class="invbig" style="--rc:${RAR[x.r].c}">${x.img}</div><h2>${x.n}</h2><p><b style="color:${RAR[x.r].c}">${RAR[x.r].n}</b> · niveau ${x.l}/10</p><p>${x.sub}</p>${(()=>{const cur=invItems().find(i=>i.on);return !x.on&&cur?`<p class="note">Comparé à ${cur.n} : ${invCmp(x,cur)||'pas comparable'}</p>`:''})()}${x.rel?'':x.on?'<button class="big alt" disabled>Déjà équipé</button>':`<button class="big" data-geq="${x.eq}">Équiper</button>${invT==='s'?'':`<button class="big alt" data-itry="${x.eq}" style="margin-top:8px">👁 Essayer sur Lumi</button>`}`}<button class="big alt" data-ipin="${x.eq}" style="margin-top:8px">${S.invPin&&S.invPin[x.eq]?'Désépingler':'★ Épingler en haut'}</button><button class="big alt" data-close style="margin-top:8px">Fermer</button>`)}
$('invw').addEventListener('click',e=>{const c=e.target.closest('[data-ic]');if(c){invMarkSeen();invC=c.dataset.ic;sfx('ui');$('invw').scrollTop=0;invRefresh();return}
  const g=e.target.closest('[data-igo]');if(g){invGo(g.dataset.igo);return}
  const t=e.target.closest('[data-it]');if(t){invMarkSeen();invT=t.dataset.it;sfx('ui');$('invw').scrollTop=0;invRefresh();return}
  const it=e.target.closest('[data-invi]');if(it){invDetail(it.dataset.invi);return}if(e.target.closest('#invclose'))invClose()});
$('invback').addEventListener('click',invClose);
$('isearch').addEventListener('input',e=>{invQ=e.target.value;invRefresh()});$('isort').addEventListener('change',e=>{invSort=e.target.value;invRefresh()});$('iown').addEventListener('change',e=>{invOwn=e.target.checked;invRefresh()});
function gearPick(slot){
  gearInit();let h='';
  if(slot==='w'){h=`<h2>Armes</h2><div class="glist">${WEAP.map(w=>{const l=wLvl(w.k),on=S.def.eq===w.k;return `<button class="gitem ${on?'on':''} ${l?'':'lock'}" ${l?`data-geq="w:${w.k}"`:''} style="--rc:${RAR[w.r].c}">${weaponImg(w,!l)}<b>${l?w.n:'???'}</b><small>${RAR[w.r].n}${l?' · niv '+l:''}</small></button>`}).join('')}</div><p class="note">Les armes se gagnent dans les caisses des défenses du village.</p>`}
  if(slot==='o'){h=`<h2>Main gauche</h2><div class="glist"><button class="gitem ${!S.eqg.off?'on':''}" data-geq="o:"><span class="gnone">—</span><b>Rien</b></button>${OFFH.map(o=>{const l=gLv('off',o.k),on=S.eqg.off===o.k;return `<button class="gitem ${on?'on':''} ${l?'':'lock'}" ${l?`data-geq="o:${o.k}"`:''} style="--rc:${RAR[o.r].c}">${offImg(o)}<b>${l?o.n:'???'}</b><small>${RAR[o.r].n}${l?` · niv ${l} · ${o.d}`:''}</small></button>`}).join('')}</div>`}
  if(slot==='a'){h=`<h2>Armures</h2><div class="glist">${ARM.map((a,i)=>{const l=gLv('arm',i),on=(S.eqg.arm||0)===i;return `<button class="gitem ${on?'on':''} ${l?'':'lock'}" ${l?`data-geq="a:${i}"`:''} style="--rc:${RAR[a.r].c}"><span class="garm" style="background:${a.tint?`rgb(${a.tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span><b>${l?a.n:'???'}</b><small>${RAR[a.r].n}${l?` · coups +${Math.round(a.tap*(1+.1*(l-1))*100)} %`:''}</small></button>`}).join('')}</div>`}
  if(slot==='s'){h=`<h2>Sorts</h2><div class="glist"><button class="gitem ${!S.eqg.spl?'on':''}" data-geq="s:"><span class="gnone">—</span><b>Aucun</b></button>${SPELLS.map(k=>{const l=gLv('spl',k),on=S.eqg.spl===k;return `<button class="gitem ${on?'on':''} ${l?'':'lock'}" ${l?`data-geq="s:${k}"`:''} style="--rc:${RAR[SPR_R[k]].c}">${i3('sk_'+k,icon(SKILLS[k].i,'#fff'))}<b>${l?SKILLS[k].n:'???'}</b><small>${l?SKILLS[k].d+' Niv '+l:RAR[SPR_R[k]].n}</small></button>`}).join('')}</div>`}
  showModal(h+'<button class="big alt" data-close style="margin-top:10px">Fermer</button>');
}
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-wacc]')&&window.__warO){$('modal').classList.remove('on');openVillage();const o=window.__warO;const go=()=>{if(V3)warStart(o);else setTimeout(go,500)};setTimeout(go,800)}});
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-dacc]')&&window.__duelO){$('modal').classList.remove('on');duelStart(window.__duelO)}});
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-geq]');if(!b)return;const [t,v]=b.dataset.geq.split(':');gearInit();
  if(t==='w'&&wLvl(v))S.def.eq=v;if(t==='o')S.eqg.off=v||null;if(t==='a')S.eqg.arm=+v||0;if(t==='s'){S.eqg.spl=v||null;renderSkills()}if('hcg'.includes(t)&&t.length===1){pcInit();S.eqg[t]=v&&pcLv(t,v)?v:null}ITRY=null;
  sfx('relic');vib(15);$('modal').classList.remove('on');HB=null;renderHero();full=true;dirty=true;save();if(document.body.classList.contains('invfull'))invRefresh()});
/* ---------- duels between friends (v1.2): share a code, fight the friend's hero ---------- */
const duelPow=()=>Math.round(10*Math.log10(1+tapDmg()*5+dps()))+5*(S.eqg?S.eqg.arm||0:0);
const duelHp=(arm,off,ol)=>{const o=OFFH.find(x=>x.k===off);return Math.round(1000*(1+.12*(arm||0))*(1+(o&&o.hp?o.hp*(1+.15*((ol||1)-1)):0)))};
const DCLS={base:{n:'Frénésie',m:2.2},guerrier:{n:'Onde de choc',m:3},mage:{n:'Boule de feu',m:2.6},rodeur:{n:'Volée de flèches',m:2.8}};
function myDuel(){gearInit();return{v:1,n:(S.pname||'Lumi').slice(0,16),f:curForm(),p:duelPow(),a:S.eqg.arm||0,o:S.eqg.off||'',ol:S.eqg.off?gLv('off',S.eqg.off):0,c:S.path[2]||'base',k:S.color,l:S.lvl}}
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function b64d(t){try{t=t.trim().replace(/^.*[?&]duel=/,'').replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const o=JSON.parse(decodeURIComponent(escape(atob(t))));if(o&&o.v===1&&FORMS[o.f]&&typeof o.p==='number')return o}catch(e){}return null}
const duelLink=()=>{const u=location.href.split('?')[0].split('#')[0];return /^https?:/.test(u)&&!/claude\.ai|claudeusercontent/.test(u)?u+'?duel='+b64e(myDuel()):b64e(myDuel())};
function duelHtml(){
  const rec=S.duels||{},list=Object.entries(rec).slice(-4);
  return `<div class="ph"><div><h2>Duel entre amis</h2><p>Envoie ton code à un ami : il affronte ton héros, et toi le sien avec son code.</p></div></div>
  <div class="duelb"><label>Ton pseudo <input id="pname" maxlength="16" value="${(S.pname||'Lumi').replace(/"/g,'')}"></label>
  <div class="drow"><span>Puissance de duel : <b>${duelPow()}</b></span><button class="vb2" data-dshare>Partager mon défi</button></div>
  <label>Code ou lien de ton ami <input id="dcode" placeholder="Colle le code ici" value="${(window.__dcode||'').replace(/"/g,'')}"></label><button class="big" data-dfight>Combattre</button>
  ${list.length?`<p class="note">${list.map(([n,r])=>`${n} : ${r.w} victoire${r.w>1?'s':''}, ${r.l} défaite${r.l>1?'s':''}`).join(' · ')}</p>`:''}</div>`;
}
let DU=null;
document.addEventListener('input',e=>{if(e.target&&e.target.id==='fsearch'){frQ=e.target.value;const q=frQ.trim().toLowerCase();document.querySelectorAll('.frlist [data-fname]').forEach(r=>r.hidden=!!q&&!r.dataset.fname.includes(q))}if(e.target&&e.target.id==='pname'){S.pname=e.target.value.slice(0,16);dirty=true}if(e.target&&e.target.id==='dcode')window.__dcode=e.target.value;if(e.target&&e.target.id==='wcode')window.__wcode=e.target.value});
async function duelShare(){
  const t=duelLink(),msg=`Affronte mon héros dans Lumi et l'Étoile ! ${/^https?:/.test(t)?t:'Code : '+t}`;
  try{if(navigator.share&&/^https?:/.test(t)){await navigator.share({title:'Lumi et l\'Étoile : duel',text:msg});return}}catch(e){}
  try{await navigator.clipboard.writeText(/^https?:/.test(t)?t:t);toast('Code de duel copié : envoie-le à ton ami','')}catch(e){showModal(`<h2>Ton code de duel</h2><textarea class="dcodebox" readonly>${t}</textarea><p class="note">Copie ce code et envoie-le à ton ami.</p><button class="big" data-close>OK</button>`)}
}
function giveGear(why){
  gearInit();const x=Math.random(),r=x<.04?3:x<.2?2:x<.55?1:0,ty=Math.random();let name='';
  if(ty<.45){const it=pick(OFFH.filter(o=>o.r===r));S.gear.off[it.k]=Math.min(10,gLv('off',it.k)+1);name=it.n}
  else if(ty<.7){const idx=ARM.map((a,i)=>i).filter(i=>ARM[i].r===r&&i>0);const i=pick(idx);S.gear.arm[i]=Math.min(10,gLv('arm',i)+1);name=ARM[i].n}
  else{const ks=SPELLS.filter(k=>SPR_R[k]===r);const k=pick(ks.length?ks:SPELLS);S.gear.spl[k]=Math.min(10,gLv('spl',k)+1);name='Sort : '+SKILLS[k].n}
  toast(`Équipement ${why||''} : ${name}`,'');sfx('relic');full=true;dirty=true;
}
const PATN={one:'tir simple',two:'tir double',three:'tir en éventail',pierce:'transperce 3 monstres'};
const wLvl=k=>S.def.w[k]||0;
const eqW=()=>WEAP.find(w=>w.k===S.def.eq&&wLvl(w.k))||WEAP[0];
const eqTap=()=>{const w=eqW();return TAPW[w.r]*Math.max(1,wLvl(w.k))*clsAffW(w.k)};
const wDmg=w=>w.dmg*(1+.25*(Math.max(1,wLvl(w.k))-1))*(1+(clsAffW(w.k)-1)/2);
function rollWeapon(L){
  const leg=Math.min(.08,.01+L*.003),epi=Math.min(.22,.05+L*.009),rar=.32;
  const x=Math.random(),r=x<leg?3:x<leg+epi?2:x<leg+epi+rar?1:0;
  return pick(WEAP.filter(w=>w.r===r));
}
function giveWeapon(w){
  const l=wLvl(w.k);
  if(l>=10){const g=goldOf(Math.max(1,S.maxZone))*10;S.gold+=g;return `${w.n} (max) : +${fmt(g)} or`}
  S.def.w[w.k]=l+1;
  if(!l&&w.r>eqW().r){S.def.eq=w.k}
  return l?`${w.n} niv ${l+1}`:`Nouvelle arme : ${w.n}`;
}

