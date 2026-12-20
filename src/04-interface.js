/* ---------- HUD ---------- */
function hud(){
  const now=Date.now();
  $('gold').textContent=fmt(S.gold);$('stars').textContent=fmt(S.stars);
  $('lvl').textContent=S.lvl;$('xpf').style.width=(S.xp/xpNeed(S.lvl)*100)+'%';
  $('zn').textContent=S.zone;
  $('killc').textContent=CH?`Défi : ${CH.c.n}`:isBoss(S.zone)?'Combat de boss':(S.zone<S.maxZone?'Zone terminée':`${S.kills} / ${KPZ} monstres`);
  $('zprev').disabled=S.zone<=1;$('znext').disabled=S.zone>=S.maxZone;
  $('auto').classList.toggle('on',S.auto);$('auto').setAttribute('aria-pressed',S.auto);
  if(now-lastTap>1100&&combo&&!buff('rage'))combo=0;
  const c=$('combo');
  if(combo>=5){c.classList.add('on');c.textContent='Combo '+combo;const sm=document.createElement('small');sm.textContent='×'+(1+Math.min(combo,comboCap())/100).toFixed(2);c.append(sm)}else c.classList.remove('on');
  document.querySelectorAll('.sk').forEach(b=>{
    const k=b.dataset.sk,sk=SKILLS[k],rem=(S.cds[k]||0)-now,act=buff(k);
    b.classList.toggle('act',act);
    b.querySelector('.cd').style.setProperty('--p',rem>0&&!act?Math.min(100,rem/(sk.cd*1000*cdMult())*100)+'%':'0%');
    b.querySelector('b').textContent=act?Math.ceil(((S.buffs[k]||0)-now)/1000)+' s':rem>0?Math.ceil(rem/1000)+' s':sk.s;
    b.disabled=rem>0;
  });
  $('mon').classList.toggle('burn',buff('brasier')||buff('renaissance'));
  ensureMissions();
  ensureDaily();const ready=S.missions.filter(mdone).length+S.dly.q.filter(q=>!q.c&&dqProg(q)>=q.n).length+(dqBonusReady()?1:0)+(S.dly.tb&&!S.dly.tour&&tourDone().every(x=>x)?1:0)+(S.maxZone>=CHUNLOCK&&S.chd&&S.chd.day===dayKey()?S.chd.list.filter(k=>!S.chd.done[k]).length:S.maxZone>=CHUNLOCK?3:0);
  if(!$('dbtn')._i&&chestImg()){$('dbtn')._i=1;$('dbtn').querySelector('.dimg').style.backgroundImage=`url(${chestImg()})`}
  $('dbtn').classList.toggle('on',chestReady()&&(S.tut>=99||S.tut>=4));
  $('misbadge').style.display=ready?'block':'none';$('misbadge').textContent=ready;
  {const R=S.vil&&S.vil.raid,w=R&&R.warn&&!RS;const vb=document.querySelector('#tabs [data-t=vil]');if(vb)vb.classList.toggle('alert',!!w)}
  {const np=(S.packs||0)+(S.epacks||0)+(S.colObj?COBJ.filter(o=>!S.colObj[o.k]&&o.ok()).length:0)+(deckFree()?1:0);$('pkbadge').style.display=np?'block':'none';$('pkbadge').textContent=np}
  $('evobadge').style.display=kids(curForm()).some(reqOk)||rebGood()?'block':'none';
  $('dmgsum').textContent='Dégâts par coup : '+fmt(tapDmg());
  $('dpssum').textContent='Ils attaquent tout seuls : '+fmt(dps())+' / s';
}

/* ---------- save ---------- */
let cloud=null,cloudBusy=false,lastCloud=0,cloudDirty=false;
function save(){if(restoring)return;S.savedAt=Date.now();S.tmax=Math.max(S.tmax||0,Date.now());try{let o=CH?Object.assign({},S,{zone:CH.prev,auto:CH.prevAuto}):S;if(WAR)o=Object.assign({},o,{vil:WAR.saved});const str=JSON.stringify(o);localStorage.setItem(KEY,str);localStorage.setItem(KEY+'.h',seal(str))}catch(e){}cloudDirty=true}
function seal(t){let h=0x811c9dc5;t='ph-lumi-'+t;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)}
async function cloudSave(force){if(restoring)return;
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
function offline(from){
  if(CLOCKBAD||Date.now()<(S.tmax||0)-120000){S.savedAt=Date.now();return}
  const secs=Math.min(6*3600,(Date.now()-(from||S.savedAt))/1000);
  if(secs<30)return;
  const d=COMPS.reduce((s,_,i)=>s+compDps(i),0)*glob()*soulMult()*(1+.3*rbT('allies'))*P().dps*(1+.15*rl('plume'));
  if(d<=0){S.savedAt=Date.now();return}
  const g=Math.floor(Math.min(d/hpOf(S.zone),1/(ADAPT.mon+.6))*secs*goldOf(S.zone)*goldMult()*offP());
  if(g<1)return;
  S.gold+=g;S.stats.earned+=g;save();
  const h=Math.floor(secs/3600),mn=Math.floor(secs%3600/60);
  showModal(`<div class="pic">${heroImg(curForm())}</div><h2>Bon retour !</h2><p>Pendant ton absence (${h?h+' h ':''}${mn} min), tes compagnons ont récolté</p><h2 style="display:flex;justify-content:center;gap:8px;align-items:center"><span style="width:30px;display:inline-block">${COIN}</span>${fmt(g)}</h2><p></p><button class="big" data-close>Récupérer</button>`);
  full=true;
}

/* ---------- loop ---------- */
let dirty=true,full=true,last=performance.now(),saveT=0,panelT=0,vT=0;
function loop(now){
  const raw=Math.min(1,(now-last)/1000);last=now;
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
    const covered=$('vill').classList.contains('on')||$('def').classList.contains('on')||$('open').classList.contains('on')||document.body.classList.contains('cardsfull');
    if(!covered){monFrame();heroFrame();petFrame(performance.now())}hud();tutTick();
    panelT+=raw;
    if(full){renderPanel();full=false;panelT=0}
    else if(panelT>(covered?2:.5)){panelT=0;renderPanel()}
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
  {k:'batonastral',n:'Bâton des étoiles',i:'wizard-staff',r:3,dmg:10,rate:3,pat:'three',col:'#c9b8ff'}
];
const TAPW=[.1,.2,.4,.8];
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
  {k:'royal',n:'Pavois royal',r:3,m:'wp_shield_badge',hp:.8,gold:.1,tint:[.55,.75,1.6],d:'PV en duel et or'}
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
const gearStat=st=>{const o=S.eqg&&S.eqg.off&&OFFH.find(x=>x.k===S.eqg.off);return o&&o[st]?o[st]*(1+.15*(gLv('off',o.k)-1)):0};
const armTap=()=>{const a=S.eqg?S.eqg.arm||0:0;return ARM[a]?ARM[a].tap*(1+.1*(gLv('arm',a)-1)):0};
const heroKey=()=>curForm()+'|'+((S.def&&S.def.eq)||'')+'|'+((S.eqg&&S.eqg.off)||'')+'|'+((S.eqg&&S.eqg.arm)||0);
function offImg(o){return `<span class="gi3">${i3('off_'+o.k,icon('round-shield','#cfd6de'))}</span>`}
function gearHtml(){
  gearInit();const W=eqW(),o=S.eqg.off&&OFFH.find(x=>x.k===S.eqg.off),A=ARM[S.eqg.arm||0],sp=S.eqg.spl;
  const slot=(k,lab,img,name,sub)=>`<button class="gslot" data-gslot="${k}"><span class="gimg">${img}</span><b>${lab}</b><span>${name}</span><small>${sub}</small></button>`;
  return `<div class="ph"><div><h2>Équipement</h2><p>Ce que porte Lumi se voit sur lui, en aventure comme en raid.</p></div><button class="vb2 invbtn" data-gslot="w">Inventaire</button></div><div class="gslots">
  ${slot('w','Arme',weaponImg(W),W.n,`Coups +${Math.round(eqTap()*100)} %`)}
  ${slot('o','Main gauche',o?offImg(o):'<span class="gnone">—</span>',o?o.n:'Rien',o?`+${Math.round(((o.hp||o.cd||o.crit||o.gold)||0)*(1+.15*(gLv('off',o.k)-1))*100)} % ${o.d}`:'Gagne-en sur les boss')}
  ${slot('a','Armure',`<span class="garm" style="background:${A.tint?`rgb(${A.tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span>`,A.n,`Coups +${Math.round(armTap()*100)} %`)}
  ${slot('s','Sort',sp?i3('sk_'+sp,icon(SKILLS[sp].i,'#fff')):'<span class="gnone">—</span>',sp?SKILLS[sp].n:'Aucun',sp?'Bouton de capacité en plus':'Équipe un parchemin')}
  </div><p class="note">Les boss, les défis et les raids donnent parfois de l'équipement. Les doublons le font monter de niveau.</p>`;
}
/* ---------- inventory: weapons, shields (left hand), spells and armours, shown like the cards ---------- */
let invT='w',invQ='',invSort='p',invOwn=false;
const offVal=o=>((o.hp||o.cd||o.crit||o.gold)||0)*(1+.15*(Math.max(1,gLv('off',o.k))-1));
function invItems(){gearInit();
  if(invT==='w')return WEAP.map(w=>({k:w.k,n:w.n,r:w.r,l:wLvl(w.k),on:S.def.eq===w.k,img:weaponImg(w,!wLvl(w.k)),eq:'w:'+w.k,sub:`Défense ×${w.dmg} · ${PATN[w.pat]}`}));
  if(invT==='o')return OFFH.map(o=>({k:o.k,n:o.n,r:o.r,l:gLv('off',o.k),on:S.eqg.off===o.k,img:offImg(o),eq:'o:'+o.k,sub:`+${Math.round(offVal(o)*100)} % ${o.d}`}));
  if(invT==='s')return SPELLS.filter(k=>SKILLS[k]).map(k=>({k,n:SKILLS[k].n,r:SPR_R[k]||0,l:gLv('spl',k),on:S.eqg.spl===k,img:i3('sk_'+k,icon(SKILLS[k].i,'#fff')),eq:'s:'+k,sub:SKILLS[k].d||''}));
  return ARM.map((a,i)=>({k:String(i),n:a.n,r:a.r,l:gLv('arm',i),on:(S.eqg.arm||0)===i,img:`<span class="garm" style="background:${a.tint?`rgb(${a.tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span>`,eq:'a:'+i,sub:`Coups +${Math.round(a.tap*100)} %`}))}
function invHtml(){const all=invItems(),q=fold(invQ.trim());
  let list=all.filter(x=>(!invOwn||x.l)&&(!q||(x.l&&fold(x.n).includes(q))||fold(RAR[x.r].n).includes(q)));
  const by={p:(a,b)=>(b.l?1:0)-(a.l?1:0)||b.r-a.r||b.l-a.l,r:(a,b)=>b.r-a.r||b.l-a.l||a.n.localeCompare(b.n,'fr'),l:(a,b)=>b.l-a.l||b.r-a.r,n:(a,b)=>a.n.localeCompare(b.n,'fr'),o:(a,b)=>(a.l?1:0)-(b.l?1:0)||b.r-a.r}[invSort];list=list.slice().sort(by);
  const cur=all.find(x=>x.on);
  return `<div class="invcur">${cur?`<span class="invcimg">${cur.img}</span><div><small>Équipé</small><b>${cur.n}</b><span>${cur.sub}</span></div>`:`<div><small>Équipé</small><b>Rien</b></div>`}</div>
  <p class="note cfcount">${list.length} affiché${list.length>1?'s':''} · ${all.filter(x=>x.l).length} / ${all.length} possédés · les doublons font monter le niveau (max 10)</p>
  <div class="invgrid">${list.map(x=>`<button class="invit r${x.r} ${x.on?'on':''} ${x.l?'':'lock'}" data-invi="${x.eq}" style="--rc:${RAR[x.r].c}"><span class="invimg">${x.img}</span><b>${x.l?x.n:'???'}</b><small>${RAR[x.r].n}${x.l?' · niv '+x.l:''}</small>${x.on?'<i class="invon">Équipé</i>':''}</button>`).join('')||'<p class="note">Aucun objet ne correspond.</p>'}</div>`}
function invRefresh(){document.querySelectorAll('#invw [data-it]').forEach(b=>b.classList.toggle('on',b.dataset.it===invT));setH($('invlist'),invHtml());
  $('invsum').textContent=`Armes ${WEAP.filter(w=>wLvl(w.k)).length}/${WEAP.length} · Boucliers ${OFFH.filter(o=>gLv('off',o.k)).length}/${OFFH.length} · Sorts ${SPELLS.filter(k=>gLv('spl',k)).length}/${SPELLS.length}`}
function invOpen(t){invT=t||invT;document.body.classList.add('invfull');$('invw').scrollTop=0;sfx('ui');setTimeout(invRefresh,60)}
function invClose(){document.body.classList.remove('invfull');sfx('ui')}
function invDetail(eq){const x=invItems().find(i=>i.eq===eq);if(!x)return;
  if(!x.l){showModal(`<div class="invbig lock" style="--rc:${RAR[x.r].c}">${x.img}</div><h2>Objet inconnu</h2><p>${RAR[x.r].n} · ${{w:'arme',o:'bouclier',s:'sort',a:'armure'}[invT]}</p><p class="note">Les boss, les défis, les raids et les caisses de la défense donnent de l'équipement.</p><button class="big alt" data-close>Fermer</button>`);return}
  showModal(`<div class="invbig" style="--rc:${RAR[x.r].c}">${x.img}</div><h2>${x.n}</h2><p><b style="color:${RAR[x.r].c}">${RAR[x.r].n}</b> · niveau ${x.l}/10</p><p>${x.sub}</p>${x.on?'<button class="big alt" disabled>Déjà équipé</button>':`<button class="big" data-geq="${x.eq}">Équiper</button>`}<button class="big alt" data-close style="margin-top:8px">Fermer</button>`)}
$('invw').addEventListener('click',e=>{const t=e.target.closest('[data-it]');if(t){invT=t.dataset.it;sfx('ui');$('invw').scrollTop=0;invRefresh();return}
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
  if(t==='w'&&wLvl(v))S.def.eq=v;if(t==='o')S.eqg.off=v||null;if(t==='a')S.eqg.arm=+v||0;if(t==='s'){S.eqg.spl=v||null;renderSkills()}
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
function duelStart(o,net){
  if(!o){toast('Code de duel invalide','');sfx('miss');return}
  gearInit();const me=myDuel();
  const ratio=1.08**(me.p-o.p);
  DU={o,me,hp:[duelHp(me.a,me.o,me.ol),duelHp(o.a,o.o,o.ol)],t:45,atk:[60*Math.min(4,Math.max(.25,ratio)),60/Math.min(4,Math.max(.25,ratio))],ch:[0,0],cd:0,auto:[1.4,1.1],warn:0,over:false,mark:0,last:performance.now()};
  DU.max=DU.hp.slice();if(net){DU.net=net;DU.cdn=3;DU.hp=DU.hp.map(h=>h*3);DU.max=DU.hp.slice();DU.auto=[1.2,1e9];const k=Math.min(4,Math.max(.25,ratio));DU.atk=[60*k,60/k];DU.seen=Date.now();DU.fin=null}
  $('duel').classList.add('on');
  $('duel').innerHTML=`<div class="dtop"><div class="dside"><b>${me.n}</b><small>Puissance ${me.p}</small><div class="dhp"><i id="dh0"></i></div></div><div id="dtime">45</div><div class="dside r"><b>${String(o.n).replace(/</g,'')}</b><small>Puissance ${o.p}</small><div class="dhp"><i id="dh1"></i></div></div></div>
  <div class="darena"><div class="dfig" id="df0">${HB&&HB.cv?'<canvas id="dcv" width="220" height="240"></canvas>':heroImg(curForm())}</div><div class="dfig r" id="df1">${heroImg(o.f)}</div><div id="dfx"></div><div id="dwarn">Attaque spéciale ! Pare !</div>${net?`<div class="dal">${dAllies(dMyAl())}</div><div class="dal r">${dAllies(o.al)}</div><div id="dcd">3</div><div class="dlive">● En direct</div>`:''}</div>
  <div class="dbar"><div class="dgauge"><i id="dmark"></i><span class="dzone"></span></div>
  <div class="dbtns"><button id="dhit" class="big">Frapper</button><button id="dpar" class="big alt">Parer</button><button id="dsp" class="big epic">${DCLS[me.c].n}<i id="dspc"></i></button></div>
  <button id="dquit" class="vb2">Abandonner</button></div>`;
  $('df1').querySelector('img,svg')&&($('df1').style.filter=`drop-shadow(0 0 8px ${COLORS[o.k]?COLORS[o.k].c:'#fff'})`);
  sfx('boss');vib(40);requestAnimationFrame(duelLoop);
}
function dFloat(side,txt,cls){const d=document.createElement('div');d.className='dnum '+(cls||'');d.textContent=txt;d.style.left=(side?68:22)+'%';$('dfx').appendChild(d);setTimeout(()=>d.remove(),900)}
function dHit(from,mult,label){
  if(!DU||DU.over)return;const to=1-from;let d=DU.atk[from]*mult*(0.9+Math.random()*.2);
  const offTo=OFFH.find(x=>x.k===(to?DU.o.o:DU.me.o));
  if(DU.net){if(from)return;DU.hp[1]=Math.max(1,DU.hp[1]-d);lvCast(DU.net,'hit',{d:Math.round(d),l:label||'',b:mult>=2?1:0})}else DU.hp[to]=Math.max(0,DU.hp[to]-d);dFloat(to,(label?label+' ':'')+Math.round(d),mult>=2?'big':'');
  if(offTo&&offTo.thorn&&!DU.net){DU.hp[from]=Math.max(0,DU.hp[from]-d*offTo.thorn)}
  const f=$('df'+from);f.classList.remove('lunge');void f.offsetWidth;f.classList.add('lunge');const g=$('df'+to);g.classList.remove('ouch');void g.offsetWidth;g.classList.add('ouch');
  DU.ch[from]=Math.min(1,DU.ch[from]+.12*mult);sfx(mult>=2?'crit':'hit');
  if(!DU.net&&DU.hp[to]<=0)duelEnd(from===0);
}
function duelLoop(now){
  if(!DU||DU.over)return;const dt=Math.min(.1,(now-DU.last)/1000);DU.last=now;
  if(DU.net&&dNetStep(dt))return requestAnimationFrame(duelLoop);
  DU.t-=dt;
  DU.mark=(DU.mark+dt*1.3)%2;const mk=DU.mark<1?DU.mark:2-DU.mark;$('dmark').style.left=(mk*100)+'%';
  DU.auto[0]-=dt;if(DU.auto[0]<=0){DU.auto[0]=DU.net?1.2:1.5;dHit(0,DU.net?dAlMult():.6,DU.net?'Alliés':'')}
  DU.auto[1]-=dt;if(DU.auto[1]<=0){DU.auto[1]=1.1;dHit(1,Math.random()<.5?2:1)}
  if(DU.net){if(DU.warn>0){DU.warn-=dt;if(DU.warn<=0){$('dwarn').classList.remove('on');if(!DU.parried)dRecv(DU.wd,DU.wn,1);DU.parried=false}}}
  else if(DU.warn>0){DU.warn-=dt;if(DU.warn<=0){$('dwarn').classList.remove('on');if(!DU.parried)dHit(1,DCLS[DU.o.c]?DCLS[DU.o.c].m:2.5,DCLS[DU.o.c]?DCLS[DU.o.c].n:'');DU.parried=false;DU.ch[1]=0}}
  else if(DU.ch[1]>=1&&!DU.over){DU.warn=.9;DU.parried=false;$('dwarn').classList.add('on');sfx('boss')}
  DU.cd=Math.max(0,DU.cd-dt);
  $('dh0').style.width=DU.hp[0]/DU.max[0]*100+'%';$('dh1').style.width=DU.hp[1]/DU.max[1]*100+'%';$('dtime').textContent=Math.max(0,Math.ceil(DU.t));
  $('dspc').style.width=DU.ch[0]*100+'%';$('dsp').disabled=DU.ch[0]<1;$('dhit').disabled=DU.cd>0;
  if(HB&&HB.cv&&$('dcv')){const c=$('dcv').getContext('2d'),s2=HB.idle,f=Math.floor(now/110)%s2.n;c.clearRect(0,0,220,240);c.drawImage(s2.cv,f*s2.fw,0,s2.fw,s2.fh,0,0,s2.fw,s2.fh)}
  if(DU.t<=0){if(DU.net){dNetFin();return requestAnimationFrame(duelLoop)}duelEnd(DU.hp[0]/DU.max[0]>=DU.hp[1]/DU.max[1]);return}
  requestAnimationFrame(duelLoop);
}
function duelEnd(win,why){
  if(!DU||DU.over)return;DU.over=true;const o=DU.o,n=String(o.n).slice(0,16),net=DU.net;if(net)dNetEnd(win,why);if(!S.duels)S.duels={};const r=S.duels[n]||{w:0,l:0,day:''};
  let rw='';const today=dayKey();
  if(win){r.w++;if(r.day!==today){r.day=today;S.stars+=5;S.dust=(S.dust||0)+50;rw=`<span class="chips" style="justify-content:center"><span>${STAR}+5</span><span>+50 poussière</span></span><br><small>1re victoire du jour contre ${n}</small>`}}else{r.l++;S.stars+=1;rw=`<span class="chips" style="justify-content:center"><span>${STAR}+1</span></span><br><small>pour l'effort</small>`}
  S.duels[n]=r;if(net&&win)S.stats.dvw=(S.stats.dvw||0)+1;save();sfx(win?'evolve':'fail');vib(win?[60,40,120]:80);
  setTimeout(()=>{$('duel').classList.remove('on');$('duel').innerHTML='';DU=null;
    showModal(`<h2>${win?'Victoire !':'Défaite…'}</h2><p>${win?`Tu as battu <b>${n}</b> !`:`<b>${n}</b> t'a battu.`}<br>Bilan : ${r.w} victoire${r.w>1?'s':''}, ${r.l} défaite${r.l>1?'s':''}</p><p>${rw}</p>${net?`<p class="note">${why||'Tu as abandonné le duel.'}</p><div class="vbtns"><button class="big" data-dvs>Nouveau duel en direct</button><button class="vb2" data-close>Fermer</button></div>`:`<p class="note">${win?'Envoie-lui ton code pour qu\'il tente sa revanche !':'Améliore ton héros et ton équipement, puis retente ta chance.'}</p><button class="big" data-close>D'accord</button>`}`);full=true},700);
}
$('duel').addEventListener('click',e=>{
  if(!DU||DU.over)return;const b=e.target.closest('button');if(!b)return;
  if(b.id==='dquit'){duelEnd(false);return}
  if(b.id==='dhit'&&DU.cd<=0){const mk=DU.mark<1?DU.mark:2-DU.mark,perfect=mk>.42&&mk<.58,good=mk>.3&&mk<.7;DU.cd=.8;dHit(0,perfect?2.4:good?1.4:.8,perfect?'Parfait !':'')}
  if(DU.net&&DU.cdn>0)return;
  if(b.id==='dpar'&&DU.net){if(DU.warn>0){DU.parried=true;DU.warn=.01;$('dwarn').classList.remove('on');lvCast(DU.net,'par',{});dFloat(0,'Paré !','big');sfx('claim');dHit(0,1.2,'Riposte')}else{DU.cd=Math.max(DU.cd,.8);dFloat(0,'Raté','')}return}
  if(b.id==='dsp'&&DU.net){if(DU.ch[0]>=1){DU.ch[0]=0;const m=DCLS[DU.me.c].m,d=Math.round(DU.atk[0]*m*(0.9+Math.random()*.2));lvCast(DU.net,'sp',{d,n:DCLS[DU.me.c].n});dFloat(1,DCLS[DU.me.c].n+' !','big');sfx('boss');shake()}return}
  if(b.id==='dpar'){if(DU.warn>0){DU.parried=true;dFloat(0,'Paré !','big');sfx('claim');DU.warn=.01;dHit(0,1.2,'Riposte')}else{DU.cd=Math.max(DU.cd,.8);dFloat(0,'Raté','')}}
  if(b.id==='dsp'&&DU.ch[0]>=1){DU.ch[0]=0;dHit(0,DCLS[DU.me.c].m,DCLS[DU.me.c].n);shake()}
});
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
const eqTap=()=>{const w=eqW();return TAPW[w.r]*Math.max(1,wLvl(w.k))};
const wDmg=w=>w.dmg*(1+.25*(Math.max(1,wLvl(w.k))-1));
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

