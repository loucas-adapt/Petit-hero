/* ---------- co-op dungeon (v1.18): a branching 3D dungeon with friends, side treasure rooms, boss slams, class spells ----------
   Solo or up to 4 players over Supabase Realtime. The group leader (host) runs the monsters; each player owns their hero
   (position, health) and sends the damage they deal. Monster health grows slower than the group: the more you are, the easier.
   Spells are the cards of the combat deck, with their own effect (rage, haste, shield, freeze, bomb...). */
const CDMAX=4,CDROOMS=5,CDSC=.5;
const CDTH=[{n:'Crypte oubliée',bg:0x120e1c,l:0xff9a40},{n:'Caveau maudit',bg:0x14101e,l:0x9b5bff},{n:'Forge des os',bg:0x1c0d0d,l:0xff5b3b},{n:'Puits glacé',bg:0x0d1420,l:0x7cc8ff},
  /* 1.37: dungeons with their own creatures (Quaternius models), room pools by depth, side champion, patrol and boss */
  {n:'Nid des araignées',bg:0x0e140c,l:0x9cff6a,p:[['spi','rat','spi'],['spi','rat','sna'],['spi','sna','spi','mag','rat']],ch:'spi',pt:['spi','rat'],b:'reine',bs:['spi','spi','rat'],bn:'La Reine des araignées',mi:['spi','rat']},
  {n:'Égouts des rats',bg:0x0f130f,l:0x7fd06b,p:[['rat','rat','min'],['rat','fro','sna'],['rat','fro','sna','war','rat']],ch:'fro',pt:['rat','rat'],b:'crapo',bs:['fro','rat','rat'],bn:'Le Crapaud roi',mi:['rat','fro']},
  {n:'Repaire des loups',bg:0x13110e,l:0xffc27a,p:[['lou','rog','lou'],['lou','rog','rap'],['lou','rap','war','lou','mag']],ch:'lou',pt:['lou','lou'],b:'alpha',bs:['lou','lou','rog'],bn:'Le Grand Loup',mi:['lou','lou']},
  {n:'Antre du dragon',bg:0x1a0b08,l:0xff6a2a,p:[['gue','min','rap'],['gue','rap','mag'],['gue','rap','war','mag','gue']],ch:'rap',pt:['gue','rap'],b:'drag',bs:['gue','rap','gue'],bn:'Le Dragon des cendres',mi:['gue','rap']},
  {n:'Vallée des tyrans',bg:0x101208,l:0xe8d66a,p:[['rap','sna','rap'],['rap','gue','sna'],['rap','tyr','sna','rap','gue']],ch:'tyr',pt:['rap','sna'],b:'tyran',bs:['rap','rap','sna'],bn:'Le Tyran des profondeurs',mi:['rap','sna']}];
const CDMON={min:{n:'Sbire',m:'Skeleton_Minion',w:'Walking_D_Skeletons',hp:1,dmg:1,sp:2.1,rng:1.15,sc:.5},
  rog:{n:'Coupe-jarret',m:'Skeleton_Rogue',w:'Running_C',hp:.7,dmg:.9,sp:3.2,rng:1.1,sc:.5},
  war:{n:'Guerrier d\'os',m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:2.2,dmg:1.4,sp:1.7,rng:1.25,sc:.56},
  mag:{n:'Mage d\'os',m:'Skeleton_Mage',w:'Walking_A',hp:.8,dmg:1.1,sp:1.9,rng:5.5,sc:.5,bolt:0x9b5bff},
  boss:{n:'Roi d\'os',m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:11,dmg:2,sp:1.6,rng:1.7,sc:1.05,boss:1,tint:[1.5,1.2,.55]},
  /* 1.37: creatures. q: Quaternius model with its own Idle/Walk/Attack, h: height; slow: the hit slows, poi: the hit poisons, fly: flies */
  spi:{n:'Araignée géante',q:'q_spider',h:.9,hp:.9,dmg:.9,sp:2.6,rng:1.2,slow:1},
  rat:{n:'Rat des égouts',q:'q_rat',h:.6,hp:.45,dmg:.6,sp:3.4,rng:1,pack:1},
  sna:{n:'Serpent des cavernes',q:'q_snake',h:.55,hp:.8,dmg:.8,sp:2,rng:1.3,poi:1},
  fro:{n:'Crapaud venimeux',q:'q_frog',h:.8,hp:1.1,dmg:1,sp:1.6,rng:5,bolt:0x7cff5b,poi:1},
  lou:{n:'Loup des ombres',q:'q_wolf',h:1,hp:1,dmg:1.1,sp:3.6,rng:1.2,pack:1},
  rap:{n:'Raptor',q:'q_raptor',h:1.15,hp:1.3,dmg:1.25,sp:3.1,rng:1.3},
  gue:{n:'Guêpe royale',q:'q_wasp',h:.7,hp:.55,dmg:.8,sp:3,rng:4.5,bolt:0xffd23f,fly:1},
  tyr:{n:'Jeune tyran',q:'q_trex',h:1.5,hp:2.6,dmg:1.6,sp:1.7,rng:1.6},
  reine:{n:'Reine des araignées',q:'q_spider',h:2,hp:11,dmg:2,sp:1.9,rng:2,boss:1,slow:1,tint:[1.5,.55,.9]},
  crapo:{n:'Crapaud roi',q:'q_frog',h:2,hp:11,dmg:2,sp:1.3,rng:6,boss:1,bolt:0x7cff5b,poi:1,tint:[1.2,1.4,.6]},
  alpha:{n:'Grand Loup',q:'q_wolf',h:2.1,hp:10,dmg:2.1,sp:2.4,rng:2,boss:1,tint:[.7,.75,1.1]},
  drag:{n:'Dragon des cendres',q:'q_dragon',h:2.4,hp:12,dmg:2.1,sp:1.5,rng:6,boss:1,bolt:0xff6a2a,fly:1},
  tyran:{n:'Tyran des profondeurs',q:'q_trex',h:2.6,hp:13,dmg:2.3,sp:1.6,rng:2.2,boss:1,tint:[1.3,1,.7]}};
/* the minions a boss calls and the patrols: from the dungeon's own creatures */
const cdMi=(G,k)=>G.th.mi?G.th.mi[k%G.th.mi.length]:(k%2?'war':'mag');
const CDSP={rage:{n:'Rage',d:'Toute l\'équipe frappe ×2 (8 s)',team:1},hate:{n:'Hâte',d:'Toute l\'équipe court et frappe plus vite (8 s)',team:1},
  galva:{n:'Héros galvanisé',d:'Tu te soignes de 40 % et frappes ×2 (10 s)'},saut:{n:'Saut héroïque',d:'Bond en avant et gros coup à l\'arrivée'},
  renf:{n:'Renforts',d:'Deux chevaliers combattent avec toi (15 s)'},leurre:{n:'Leurre',d:'Les monstres proches visent le leurre (6 s)'},
  fleches:{n:'Pluie de flèches',d:'Dégâts sur tous les monstres autour de la cible'},perce:{n:'Tir perçant',d:'Énorme dégât sur le monstre le plus fort'},
  bouclier:{n:'Bouclier',d:'L\'équipe prend 2 fois moins de dégâts (10 s)',team:1},soin:{n:'Soin',d:'Soigne toute l\'équipe de 40 %',team:1},
  gel:{n:'Gel',d:'Les monstres proches sont gelés (4 s)'},bombe:{n:'Bombardement',d:'Grosse explosion autour de la cible'},
  belier:{n:'Bélier',d:'Repousse et blesse les monstres devant toi'},sort:{n:'Sort',d:'Ton sort de classe frappe tout autour de toi'},
  mythe:{n:'Pouvoir mythique',d:'L\'équipe frappe ×2 et se soigne de 50 %',team:1}};
const CD={st:'',lob:null,room:null,host:false,mem:[],id:'',seekT:0,annT:0,open:{},pend:null,L:0,inv:null};
let CG=null;
const cdId=()=>{try{return dMyId()}catch(e){return CD.id||(CD.id='g'+Math.random().toString(36).slice(2,12))}};
const cdName=()=>{try{return dMyName()}catch(e){return 'Lumi'}};
/* each level has a recommended power, like an item level: stronger heroes clear it faster, weaker ones struggle */
const cdRec=L=>Math.round(15+6*(L-1));
const cdLvP=P=>{let L=1;while(L<200&&cdRec(L+1)<=P)L++;return L};
const CDDIF=[{n:'Normal',hp:1,dmg:1,rw:1},{n:'Héroïque',hp:1.75,dmg:1.45,rw:1.6},{n:'Mythique',hp:2.8,dmg:1.9,rw:2.6,aff:1}];
/* ===== Mythique+ : weekly affixes, the same for every player ===== */
const CDAFF={explo:{n:'Explosif',ic:'💥',d:'les monstres tués explosent 1,5 s plus tard'},fort:{n:'Fortifié',ic:'🛡',d:'monstres normaux +40 % de PV'},corr:{n:'Corrompu',ic:'☠',d:'une potion sur deux au sol est corrompue (le Healer les purifie)'},
  sang:{n:'Sanguin',ic:'🩸',d:'les morts laissent une mare qui soigne les monstres : éloignez-les'},tyr:{n:'Tyrannique',ic:'👑',d:'boss +30 % de PV, frappe plus souvent'},necro:{n:'Nécrotique',ic:'🦴',d:'chaque coup reçu réduit tes soins reçus'},volc:{n:'Volcanique',ic:'🌋',d:'des zones de feu jaillissent sous vos pieds'}};
const cdWeek=()=>Math.floor((Date.now()/864e5+3)/7);
function cdAffixes(K){if(!K)return[];const w=cdWeek(),a=[['explo','fort','corr'][w%3]];if(K>=4)a.push(['sang','tyr','necro'][Math.floor(w/3)%3]);if(K>=7)a.push('volc');return a}
/* ===== roguelite economy: bone dust (permanent stats, adventure too), boss shards (talents), emblems (earned by idle play, they open the tiers) ===== */
function cdEco(){if(!S.cde||typeof S.cde!=='object')S.cde={};const E=S.cde;E.os=E.os||0;E.ecl=E.ecl||0;E.k=Math.max(1,E.k|0);E.f=E.f|0;E.v=E.v|0;if(!E.t)E.t={tank:0,heal:0,dps:0};return E}
function cdOsMul(){return 1+.04*((S&&S.cde&&S.cde.f)|0)}
function cdEmb(){const st=S.stats||{};return Math.floor((S.maxZone||0)/5)+Math.floor((st.bosses||0)/10)+(st.defwins||0)}
const CDEMB=[0,10,40];const cdKeyMax=()=>Math.max(1,1+Math.floor((cdEmb()-40)/5));const cdOsCost=l=>Math.round(30*1.35**l);const cdTalCost=i=>5*2**i;
const CDTAL={tank:[{n:'Coup de bouclier',d:'L\'attraction auto étourdit 0,5 s et donne +3 Ferveur'},{n:'Rempart',d:'Les alliés à moins de 5 m de toi prennent 15 % de dégâts en moins'},{n:'Riposte',d:'Chaque coup reçu renvoie 20 % des dégâts'},{n:'Phalange',d:'Pendant la Communion, alliés proches : −25 % de dégâts'}],
  heal:[{n:'Chaîne de lumière',d:'Le soin auto rebondit sur un allié de plus'},{n:'Égide',d:'Le soin auto protège la cible (−50 % de dégâts 1 s)'},{n:'Prière vive',d:'Le soin auto peut donner +2 Ferveur'},{n:'Purification',d:'Le soin auto efface les effets Nécrotique'}],
  dps:[{n:'Marque du chasseur',d:'La frappe auto marque : +10 % de dégâts de tous'},{n:'Exécution',d:'Sous 20 % de PV, la frappe auto frappe deux fois'},{n:'Coupe-sort',d:'La frappe auto interrompt une incantation (toutes les 20 s)'},{n:'Frénésie',d:'Chaque frappe auto accélère la suivante (+5 %, 5 fois)'}]};
const cdTal=(h,b,i)=>!!(h&&h.role===b&&h.tal&&(h.tal[b]|0)>i);
const cdBossN=G=>G.th.bn?G.th.bn:/glac/i.test(G.th.n)?'La Liche':/Forge/.test(G.th.n)?'Le Forgeron des os':'Le Roi d\'os';
function cdSayAll(G,t,c){cdSay(t,c);if(G.net)lvCast(G.net,'say',{t,c})}
function cdTeleAdd(G,o){const tl=Object.assign({id:G.tid++,t:0,k:0},o);G.tele.push(tl);cdTeleVis(G,tl);return tl}
const cdRecCls=(p,L)=>p>=cdRec(L)*1.15?'ok':p>=cdRec(L)*.85?'mid':'hard';
function cdGet(){const d=dayKey();if(!S.cdg)S.cdg={best:0,runs:0,day:d};if(S.cdg.day!==d){S.cdg.day=d;S.cdg.runs=0}return S.cdg}
const cdCls=()=>S.path[2]||'base';
const CDROLE={tank:{n:'Tank',ic:'🛡',d:'Attire les monstres et encaisse'},heal:{n:'Healer',ic:'✚',d:'Soigne le plus blessé'},dps:{n:'DPS',ic:'⚔',d:'Frappe plus fort'}};
const cdRoleDef=()=>({guerrier:'tank',base:'heal'})[cdCls()]||'dps';
const cdRoleMy=()=>CDROLE[S.cdRole]?S.cdRole:cdRoleDef();
function cdProf(){gearInit();const off=S.eqg.off&&OFFH.find(o=>o.k===S.eqg.off);return{id:cdId(),n:cdName(),f:curForm(),p:duelPow(),c:cdCls(),a:(S.eqg&&S.eqg.arm)||0,w:(WMOD[eqW().k]||[])[0]||'',oh:off?off.m:'',k:S.color,r:cdRoleMy(),t:Object.assign({},cdEco().t),ov:cdEco().v,of:cdEco().f,wk:eqW().k,pc:pcMine(),ph:+pcStat('hp').toFixed(3),pd:+pcStat('dmg').toFixed(3),ps:+pcStat('spd').toFixed(3),tr:cdTroN()}}
let CDWM=null;const cdWOk=n=>{if(!CDWM)CDWM=new Set(Object.values(WMOD).map(v=>v[0]).concat(OFFH.map(o=>o.m)));return typeof n==='string'&&CDWM.has(n)?n:''};
function cdOkProf(o){if(!o||typeof o!=='object'||typeof o.id!=='string'||!FORMS[o.f])return null;return{id:o.id.slice(0,40),n:String(o.n||'Joueur').replace(/[<>&"]/g,'').slice(0,16),f:o.f,p:Math.max(1,Math.min(9999,+o.p||10)),c:DCLS[o.c]?o.c:'base',a:Math.max(0,Math.min(20,o.a|0)),w:cdWOk(o.w),oh:cdWOk(o.oh),k:COLORS[o.k]?o.k:'',r:CDROLE[o.r]?o.r:'dps',t:(()=>{const t=o.t||{},c=v=>Math.max(0,Math.min(4,v|0));return{tank:c(t.tank),heal:c(t.heal),dps:c(t.dps)}})(),ov:Math.max(0,Math.min(300,o.ov|0)),of:Math.max(0,Math.min(300,o.of|0)),wk:typeof o.wk==='string'&&WMOD[o.wk]?o.wk:'',pc:(()=>{const r={},p=o.pc||{};for(const s of 'hcg')if(typeof p[s]==='string'&&pcIt(s,p[s]))r[s]=p[s];return r})(),ph:Math.max(0,Math.min(.6,+o.ph||0)),pd:Math.max(0,Math.min(.5,+o.pd||0)),ps:Math.max(0,Math.min(.25,+o.ps||0)),tr:Math.max(0,Math.min(60,o.tr|0))}}
/* ===== lobby: solo, create a group, join an open group, invite friends ===== */
const cdMaxL=()=>Math.max(cdGet().best+1,cdLvP(duelPow()));
function cdMenu(){if(CG)return;try{dvListen()}catch(e){}cdListen();const g=cdGet(),P=duelPow();const L=Math.max(1,Math.min(cdMaxL(),CD.L||cdLvP(P)));CD.L=L;CD.D=CD.D||0;if(cdEmb()<CDEMB[CD.D])CD.D=0;const Eco=cdEco();CD.K=CD.D===2?Math.min(Eco.k,cdKeyMax()):0;
  const open=Object.values(CD.open).filter(o=>Date.now()-o.t<6000);
  showModal(`<h2>Donjon en groupe</h2><p class="note cdintro">Avance salle après salle jusqu'au Roi d'os. Seul ou jusqu'à 4 joueurs en direct : plus vous êtes, plus le donjon est facile.</p>
  <div class="cdlv"><button class="vb2" data-cdl="-1">−</button><span>Niveau <b>${L}</b><small>Record : ${g.best||0}</small></span><button class="vb2" data-cdl="1" ${L>=cdMaxL()?'disabled':''}>+</button></div>
  <div class="cddif">${CDDIF.map((d,i)=>`<button class="${i===CD.D?'on':''}" data-cdd="${i}" ${cdEmb()<CDEMB[i]?'disabled':''}><b>${d.n}${i===2?'+':''}</b><small>${cdEmb()<CDEMB[i]?'🎖 '+CDEMB[i]+' emblèmes':['boss à 1 phase','boss à 2 phases','3 phases · affixes'][i]}</small></button>`).join('')}</div>
  <p class="cdrec ${cdRecCls(P,L)}">Puissance conseillée <b>${cdRec(L)}</b> · la tienne <b>${P}</b>${cdRecCls(P,L)==='hard'?' · trop difficile seul : joue en groupe !':cdRecCls(P,L)==='ok'?' · tu es prêt':''}</p><p class="note cdchr">Chrono à battre : <b>${cdTime(L)}</b> → coffre bonus.</p>
  ${CD.K?`<div class="cdaff"><b>Clé Mythique +${CD.K}</b> ${cdAffixes(CD.K).map(k=>`<span>${CDAFF[k].ic} ${CDAFF[k].n}</span>`).join('')}<small>${cdAffixes(CD.K).map(k=>`<b>${CDAFF[k].n}</b> : ${CDAFF[k].d}`).join(' · ')}</small><small>Réussite : chrono battu et moins de 5 morts → clé +1 (+2 avec 30 % d'avance) et éclats ×2. Sinon clé −1.${Eco.k>CD.K?` Clé limitée à +${CD.K} par tes emblèmes.`:''}</small></div>`:''}
  <div class="cdeco"><span>🦴 ${fmt(Eco.os)}</span><span>💠 ${Eco.ecl}</span><span>🎖 ${cdEmb()}</span><button class="vb2" data-cdtal>Talents</button></div>
  <div class="cdroles">${Object.entries(CDROLE).map(([k,r])=>`<button class="${k===cdRoleMy()?'on':''}" data-cdrole="${k}"><b>${r.ic} ${r.n}</b><small>${r.d}</small></button>`).join('')}</div>
  <div class="cdbtns"><button class="big" data-cdsolo>Jouer seul</button><div class="vbtns"><button class="vb2" data-cdnew>Créer un groupe</button><button class="vb2" data-close>Fermer</button></div></div>
  <h4 style="margin:10px 0 4px">Groupes ouverts</h4><div id="cdopen">${cdOpenHtml(open)}</div>
  <details class="dvhow"><summary>Comment jouer ?</summary><div class="dvrules"><div><i>🕹️</i><span><b>Déplace-toi</b> avec le joystick (ou les flèches / ZQSD sur ordinateur, modifiables dans Réglages → Touches du clavier).</span></div><div><i>⚔️</i><span>Ton héros frappe tout seul ; <b>tape « Frapper »</b> pour des coups en plus.</span></div><div><i>🃏</i><span>Tes <b>cartes du deck</b> sont tes sorts, elles coûtent de l'énergie ⚡.</span></div><div><i>💠</i><span><b>Paliers</b> : Héroïque et Mythique ont des boss à phases (bouclier et gardes, runes vertes où se placer, enclume à éloigner du groupe). Mythique+ ajoute les affixes de la semaine.</span></div><div><i>✦</i><span><b>Ferveur</b> : frappe en rythme, interromps les incantations, esquive les zones rouges (bouton 💨 pour une roulade), relève tes alliés. Elle renforce les rôles automatiques ; à 100, lance la <b>Communion</b>.</span></div><div><i>🧪</i><span><b>Potions</b> : bouton rouge (touche E). Les monstres en lâchent, les coffres en donnent.</span></div><div><i>❤️</i><span>À terre ? Un coéquipier près de toi te relève. Seul, tu te relèves une fois.</span></div></div></details>`);sfx('ui')}
const cdTimeS=L=>150+4*Math.min(10,L);const cdTime=L=>{const s=cdTimeS(L);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function cdOpenHtml(open){return open.length?open.map(o=>`<div class="drow"><span><b>${esc(o.n)}</b> · niveau ${o.L} · ${o.c}/${CDMAX}</span><button class="vb2" data-cdjoin="${esc(o.room)}">Rejoindre</button></div>`).join(''):'<p class="note">Aucun groupe ouvert pour l\'instant. Crée le tien : les joueurs connectés le verront.</p>'}
function cdListen(){if(CD.lob||typeof WebSocket==='undefined'||!navigator.onLine)return;CD.lob=lvJoin('dgl',(ev,p)=>{if(ev!=='open'||!p||typeof p.room!=='string'||!/^cg[a-z0-9]{4,20}$/.test(p.room))return;
  if(p.id===cdId())return;CD.open[p.room]={room:p.room,n:String(p.n||'Joueur').replace(/[<>&"]/g,'').slice(0,16),L:Math.max(1,p.L|0),c:Math.max(1,Math.min(CDMAX,p.c|0)),t:Date.now()};
  const el=$('cdopen');if(el&&!CD.st)el.innerHTML=cdOpenHtml(Object.values(CD.open).filter(o=>Date.now()-o.t<6000))})}
function cdLobbyUI(){const host=CD.host,m=CD.mem;
  const avg=Math.round(m.reduce((a,x)=>a+x.p,0)/Math.max(1,m.length));
  showModal(`<h2>Groupe · niveau ${CD.L} · ${CDDIF[CD.D||0].n}</h2><p class="cdrec ${cdRecCls(avg*(1+.25*(m.length-1)),CD.L)}">Puissance conseillée <b>${cdRec(CD.L)}</b> · moyenne du groupe <b>${avg}</b></p><div class="cdmem">${m.map(x=>`<div><b>${esc(x.n)}</b><small>${DCLS[x.c]?DCLS[x.c].n:''} · puissance ${x.p}${x.id===cdId()?' · toi':''}</small></div>`).join('')}${Array.from({length:CDMAX-m.length},()=>'<div class="free">Place libre</div>').join('')}</div>
  <p class="note">${host?'Les joueurs connectés voient ton groupe. Tu peux aussi inviter des amis.':'En attente du chef du groupe…'}</p>
  ${host?`<button class="big" data-cdgo>Lancer le donjon (${m.length} joueur${m.length>1?'s':''})</button>${cdFriendsHtml()}`:''}<button class="vb2" data-cdquit>Quitter le groupe</button>`)}
/* invite list: every player of the game (friends first, then those online), with a search box */
function cdFriendsHtml(){if(!S.acct)return '<p class="note">Crée ton compte en ligne (onglet Village → Amis) pour inviter des joueurs.</p>';
  try{if(!ONL.players&&!ONL.busy)onlRefresh().then(()=>{if(CD.st==='lobby'&&CD.host)cdLobbyUI()})}catch(e){}
  const fr=new Set(frGet()),now=Date.now(),on=p=>now-Date.parse(p.updated_at||0)<6e5,inG=new Set(CD.mem.map(m=>m.id));
  const L=(ONL.players||[]).filter(p=>p.id!==S.acct.id).map(p=>({id:p.id,n:p.name||'?',f:fr.has(p.id),o:on(p)})).sort((a,b)=>(b.f-a.f)||(b.o-a.o)||a.n.localeCompare(b.n));
  if(!L.length)return `<p class="note">${ONL.players===null?'Chargement des joueurs…':'Aucun autre joueur pour l\'instant.'}</p>`;
  return `<h4 class="cdinvh">Inviter des joueurs</h4><input id="cdsearch" class="cdsearch" placeholder="Rechercher un joueur…" autocomplete="off"><div class="dvfr cdinv">${L.map(p=>`<div class="drow" data-cdn="${esc(p.n.toLowerCase())}"><span>${p.o?'<i class="ondot" title="en ligne"></i>':''}${esc(p.n)}${p.f?' <small class="cdf">ami</small>':''}</span><button class="vb2" data-cdinv="${esc(p.id)}" ${inG.has(p.id)?'disabled':''}>${inG.has(p.id)?'Dans le groupe':'Inviter'}</button></div>`).join('')}</div>`}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='cdsearch'){const q=e.target.value.trim().toLowerCase();document.querySelectorAll('.cdinv [data-cdn]').forEach(r=>r.hidden=!!q&&!r.dataset.cdn.includes(q))}});
function cdCreate(){if(!navigator.onLine||typeof WebSocket==='undefined'){toast('Il faut une connexion internet pour jouer en groupe','');return}
  if(!CD.L)CD.L=Math.max(1,Math.min(cdMaxL(),cdLvP(duelPow())));CD.D=CD.D||0;
  cdLeave();CD.host=true;CD.st='lobby';CD.mem=[cdProf()];const room='cg'+Math.random().toString(36).slice(2,10);CD.room=lvJoin(room,cdMsg);CD.rid=room;cdListen();
  clearInterval(CD.annT);CD.annT=setInterval(()=>{if(CD.st!=='lobby'||!CD.host){clearInterval(CD.annT);return}lvCast(CD.lob,'open',{room,id:cdId(),n:cdName(),L:CD.L,c:CD.mem.length});lvCast(CD.room,'ros',{m:CD.mem,L:CD.L,D:CD.D||0});
    const now=Date.now();CD.mem=CD.mem.filter(x=>x.id===cdId()||now-(x.t||now)<8000)},1500);cdLobbyUI()}
function cdJoin(room){if(!/^cg[a-z0-9]{4,20}$/.test(room))return;cdLeave();CD.host=false;CD.st='lobby';CD.rid=room;CD.room=lvJoin(room,cdMsg);CD.mem=[];CD.jt=Date.now();
  clearInterval(CD.annT);CD.annT=setInterval(()=>{if(CD.st!=='lobby'||CD.host){clearInterval(CD.annT);return}lvCast(CD.room,'join',cdProf());
    if(Date.now()-(CD.rt||CD.jt)>9000){cdLeave();showModal('<h2>Donjon en groupe</h2><p>Le groupe n\'existe plus.</p><button class="big" data-close>D\'accord</button>')}},1200);
  lvCast(CD.room,'join',cdProf());showModal('<h2>Donjon en groupe</h2><p>Connexion au groupe…</p><div class="dvspin"></div><button class="vb2" data-cdquit>Annuler</button>')}
function cdLeave(){clearInterval(CD.annT);if(CD.room){if(!CG)lvCast(CD.room,'bye',{id:cdId()});const t=CD.room;setTimeout(()=>lvLeave(t),600)}CD.room=null;CD.st='';CD.host=false;CD.mem=[]}
function cdInvite(fid){if(!CD.host||!CD.rid)return;const t=lvJoin(fid,()=>{});lvCast(t,'dgi',{id:cdId(),n:cdName(),room:CD.rid,L:CD.L});setTimeout(()=>lvLeave(t),4000);toast('Invitation envoyée','');const bt=document.querySelector(`[data-cdinv="${fid}"]`);if(bt){bt.textContent='Invité ✓';bt.disabled=true}}
function cdInvited(p){if(!p||typeof p.room!=='string'||!/^cg[a-z0-9]{4,20}$/.test(p.room)||CG||CD.st||playBusy())return;CD.pend={room:p.room,t:Date.now()};sfx('boss');vib([40,30,40]);
  showModal(`<h2>Donjon en groupe</h2><p><b>${String(p.n||'Un ami').replace(/[<>&"]/g,'').slice(0,16)}</b> t'invite dans un donjon de niveau ${Math.max(1,p.L|0)}.</p><div class="vbtns"><button class="big" data-cdacc>Rejoindre</button><button class="vb2" data-close>Plus tard</button></div>`)}
/* messages of the group room */
function cdMsg(ev,p){if(!p||typeof p!=='object')return;
  if(CD.st==='lobby'){
    if(ev==='join'&&CD.host){const o=cdOkProf(p);if(!o)return;const e=CD.mem.find(x=>x.id===o.id);if(e){e.t=Date.now();return}if(CD.mem.length>=CDMAX)return;o.t=Date.now();CD.mem.push(o);sfx('claim');cdLobbyUI();lvCast(CD.room,'ros',{m:CD.mem,L:CD.L,D:CD.D||0});return}
    if(ev==='bye'&&CD.host){CD.mem=CD.mem.filter(x=>x.id!==p.id);cdLobbyUI();return}
    if(ev==='ros'&&!CD.host&&Array.isArray(p.m)){CD.rt=Date.now();const m=p.m.map(cdOkProf).filter(Boolean).slice(0,CDMAX);if(!m.some(x=>x.id===cdId()))return;const ch=JSON.stringify(m.map(x=>x.id))!==JSON.stringify(CD.mem.map(x=>x.id));CD.mem=m;CD.L=Math.max(1,p.L|0);const dch=CD.D!==(p.D|0);CD.D=Math.max(0,Math.min(2,p.D|0));CD.K=Math.max(0,Math.min(60,p.K|0));if(ch||dch)cdLobbyUI();return}
    if(ev==='go'&&!CD.host&&Array.isArray(p.m)){const m=p.m.map(cdOkProf).filter(Boolean);if(!m.some(x=>x.id===cdId()))return;CD.mem=m;CD.L=Math.max(1,p.L|0);CD.D=Math.max(0,Math.min(2,p.D|0));CD.K=Math.max(0,Math.min(60,p.K|0));cdStart(m,CD.L,+p.th|0,CD.room,p.host,p.sd>>>0);return}
    return}
  if(!CG||CG.net!==CD.room||CG.over)return;const G=CG;
  if(ev==='p'){const h=G.heroes[p.id];if(!h||p.id===cdId())return;if(p.n!=null){if((p.n|0)<=(h.pn||0)&&(h.pn||0)-(p.n|0)<1e6)return;h.pn=p.n|0}h.seen=Date.now();h.rt=performance.now();h.gal=Array.isArray(p.al)?p.al.slice(0,6).filter(Array.isArray):[];h.vx=Math.max(-12,Math.min(12,+p.vx||0));h.vz=Math.max(-12,Math.min(12,+p.vz||0));h.tx=+p.x||0;h.tz=+p.z||0;h.ry=+p.r||0;h.hpF=Math.max(0,Math.min(1,+p.h||0));h.down=!!p.dn;h.mv=!!p.mv;if(p.a)h.atkT=.35;h.bf=p.b|0;return}
  if(ev==='s'&&!G.host){G.seenH=Date.now();cdApplySnap(G,p);return}
  if(ev==='hit'&&p.to===cdId()){cdHurt(+p.d||0,p.m,p.k);return}
  if(ev==='dmg'&&G.host&&Array.isArray(p.l)){for(const [id,d] of p.l.slice(0,40)){const v=Math.min(+d||0,1e15);G.rxd=(G.rxd||0)+v;cdDmgMon(G,id|0,v,p.id)}return}
  if(ev==='cast'&&G.host){cdCastHost(G,String(p.k||''),+p.x||0,+p.z||0,p.id,+p.r||0,+p.rad||0,p.mid|0,+p.t||0);return}
  if(ev==='fx'){cdTeamFx(String(p.k||''),p.id);return}
  if(ev==='fv'){cdFv(Math.max(0,Math.min(20,+p.a||0)),'',1);return}
  if(ev==='com'){cdCommunion(1);return}
  if(ev==='ping'){cdPing(G,p.i|0,String(p.n||'').slice(0,20));return}
  if(ev==='sec'){cdSecOpen(G,p.i|0,0);return}
  if(ev==='say'){cdSay(String(p.t||'').slice(0,90),p.c==='good'?'good':'bad');return}
  if(ev==='intr'){cdIntr(String(p.n||'').slice(0,16));return}
  if(ev==='heal'&&p.to===cdId()){const h=cdMine(G);if(h&&!h.down){if(p.eg)G.buf.shd=Math.max(G.buf.shd,1.2);if(p.pu)G.nec=0;const v=h.max*Math.min(.25,+p.f||0)*(1-(G.nec||0));h.hp=Math.min(h.max,h.hp+v);cdPop(h.x,h.z,'+'+fmt(Math.round(v)),'heal');cdVfx('heal',h.x,h.z)}return}
  if(ev==='vfx'){cdVfx(String(p.k||''),+p.x||0,+p.z||0,+p.x2,+p.z2,p.c);return}
  if(ev==='end'&&!G.host){cdEnd(!!p.win,p.win?'':'Toute l\'équipe est tombée…');return}
  if(ev==='bye'){const h=G.heroes[p.id];if(h&&p.id!==cdId()){cdDropHero(G,p.id);if(p.id===G.hostId&&!G.host)cdEnd(false,'Le chef du groupe est parti.')}}}
/* ===== the dungeon map: a winding main path to the boss, with side rooms holding a chest and an elite ===== */
const CDSP_=18,cdRX=r=>r.gx*CDSP_,cdRZ=r=>-r.gz*CDSP_;
function cdGen(seed){const r=rng(seed||1),rooms=[{gx:0,gz:0,t:'start',d:0}],edges=[],at=(x,z)=>rooms.findIndex(o=>o.gx===x&&o.gz===z);
  let cur=0;const main=[0],N=5+Math.floor(r()*2);let last=null;
  for(let k=0;k<N;k++){const c=rooms[cur];let opts=[[0,1],[0,1],[1,0],[-1,0]].filter(([dx,dz])=>at(c.gx+dx,c.gz+dz)<0&&!(last&&dx&&last[0]===-dx));
    if(!opts.length)opts=[[0,1]];const [dx,dz]=opts[Math.floor(r()*opts.length)];last=[dx,dz];
    rooms.push({gx:c.gx+dx,gz:c.gz+dz,t:k===N-1?'boss':'fight',d:k+1});edges.push([cur,rooms.length-1]);cur=rooms.length-1;main.push(cur)}
  for(let tries=0,s=0;tries<40&&s<3;tries++){const mi=main[1+Math.floor(r()*(main.length-2))],c=rooms[mi],[dx,dz]=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(r()*4)];
    if(at(c.gx+dx,c.gz+dz)>=0)continue;rooms.push({gx:c.gx+dx,gz:c.gz+dz,t:'side',d:c.d});edges.push([mi,rooms.length-1]);s++}
  /* 1.38: secret rooms behind a cracked wall, next to a fight room (one, two in a long dungeon) */
  for(let tries=0,s=0;tries<40&&s<(N>5?2:1);tries++){const mi=main[1+Math.floor(r()*(main.length-2))],c=rooms[mi],[dx,dz]=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(r()*4)];
    if(at(c.gx+dx,c.gz+dz)>=0)continue;rooms.push({gx:c.gx+dx,gz:c.gz+dz,t:'secret',d:c.d});edges.push([mi,rooms.length-1,1]);s++}
  const E=edges.map(([a,b,s])=>{const A=rooms[a],B=rooms[b],ns=A.gx===B.gx;return{a,b,ns,sec:s?1:0,x:(cdRX(A)+cdRX(B))/2,z:(cdRZ(A)+cdRZ(B))/2}});
  return{rooms,edges:E}}
const cdOpen=(G,e)=>e.sec?!!(G.sec&&G.sec[e.b]):!!(G.clr[e.a]||G.clr[e.b]);
function cdRoomAt(G,x,z,m){m=m||5.5;for(let i=0;i<G.map.rooms.length;i++){const o=G.map.rooms[i],cx=cdRX(o),cz=cdRZ(o);if(Math.abs(x-cx)<m&&Math.abs(z-cz)<m)return i}return -1}
/* objects in the rooms (columns, barrels, tables...) are solid: nobody walks through them */
function cdHit(x,z,G){const L=G.obs;if(!L)return false;for(let i=0;i<L.length;i++){const o=L[i],dx=x-o[0],dz=z-o[1];if(dx*dx+dz*dz<o[2]*o[2])return true}return false}
function cdWalk(x,z,G,ig){if(!ig&&cdHit(x,z,G))return false;if(cdRoomAt(G,x,z)>=0)return true;for(const e of G.map.edges){if(!cdOpen(G,e))continue;
  if(e.ns?(Math.abs(x-e.x)<1.5&&Math.abs(z-e.z)<6.8):(Math.abs(z-e.z)<1.5&&Math.abs(x-e.x)<6.8))return true}return false}
/* ===== class spells (cooldowns), next to the deck cards (energy) ===== */
const CDCL={guerrier:[{k:'charge',n:'Charge',cd:8,ic:'➶',d:'Fonce sur un ennemi et l\'étourdit'},{k:'tourb',n:'Tourbillon',cd:9,ic:'🌀',d:'Frappe tout autour de toi'},{k:'cri',n:'Cri de guerre',cd:22,ic:'📯',d:'L\'équipe frappe +40 % (10 s)'}],
  mage:[{k:'feu',n:'Boule de feu',cd:4,ic:'🔥',d:'Gros dégât et brûlure'},{k:'nova',n:'Nova de givre',cd:12,ic:'❄',d:'Gèle les ennemis autour de toi'},{k:'meteor',n:'Météores',cd:18,ic:'☄',d:'Trois météores sur la cible'}],
  rodeur:[{k:'multi',n:'Tir multiple',cd:5,ic:'➹',d:'Touche 3 ennemis'},{k:'piege',n:'Piège de glace',cd:13,ic:'⛓',d:'Immobilise les ennemis sur la cible'},{k:'volee',n:'Volée',cd:16,ic:'🏹',d:'Pluie de flèches sur la zone'}],
  base:[{k:'frappe',n:'Frappe héroïque',cd:5,ic:'⚔',d:'Un coup très puissant'},{k:'egide',n:'Égide',cd:16,ic:'🛡',d:'Absorbe les dégâts (6 s)'},{k:'lumiere',n:'Lumière',cd:22,ic:'✚',d:'Soigne l\'équipe de 25 %'}]};
const CDSP2={cri:{n:'Cri de guerre'},lumiere:{n:'Lumière'}};
/* ===== horror ambience made live (no recording): deep drone, cold wind, creaks, distant whispers and thuds, a heartbeat when health is low ===== */
const CDA={on:false};
function cdHorror(on){if(!on){clearTimeout(CDA.t);if(CDA.nodes)for(const n of CDA.nodes)try{n.stop()}catch(e){}if(CDA.out&&ac)try{CDA.out.gain.setTargetAtTime(0,ac.currentTime,.3);const o=CDA.out;setTimeout(()=>{try{o.disconnect()}catch(e){}},1500)}catch(e){}CDA.nodes=null;CDA.on=false;CDA.boss=0;return}
  const a=audio();if(!a||CDA.on||!S.opt.sfx)return;CDA.on=true;amb(false);
  const out=a.createGain();out.gain.value=0;out.gain.setTargetAtTime(1,a.currentTime,1.5);out.connect(musG);CDA.out=out;const N=[];
  const drone=(f,t,v)=>{const o=a.createOscillator();o.type=t;o.frequency.value=f;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;const g=a.createGain();g.gain.value=v;o.connect(lp);lp.connect(g);g.connect(out);o.start();N.push(o);return g};
  drone(43.65,'sawtooth',.07);drone(44.2,'sawtooth',.07);drone(65.4,'sine',.14);
  const nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;CDA.nb=nb;
  const ns=a.createBufferSource();ns.buffer=nb;ns.loop=true;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=.9;const wg=a.createGain();wg.gain.value=.05;ns.connect(bp);bp.connect(wg);wg.connect(out);ns.start();N.push(ns);
  const lfo=(f,amt,par)=>{const o=a.createOscillator();o.frequency.value=f;const g=a.createGain();g.gain.value=amt;o.connect(g);g.connect(par);o.start();N.push(o)};lfo(.07,260,bp.frequency);lfo(.11,.035,wg.gain);
  const ir=a.createBuffer(2,a.sampleRate*2.6,a.sampleRate);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,2.4)}
  const cv=a.createConvolver();cv.buffer=ir;cv.connect(out);CDA.rv=cv;CDA.nodes=N;
  const shot=()=>{if(!CDA.on)return;const t=a.currentTime,r=Math.random();
    if(r<.38){const o=a.createOscillator(),f0=pick([311,370,415,466,554]);o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.7,t+3);const v=a.createOscillator();v.frequency.value=5.5;const vg=a.createGain();vg.gain.value=7;v.connect(vg);vg.connect(o.frequency);
      const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.9);g.gain.linearRampToValueAtTime(0,t+3);o.connect(g);g.connect(cv);o.start(t);v.start(t);o.stop(t+3.1);v.stop(t+3.1)}
    else if(r<.72){const sN=a.createBufferSource();sN.buffer=nb;const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=14;f.frequency.setValueAtTime(240,t);f.frequency.linearRampToValueAtTime(110,t+1);const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+.12);g.gain.linearRampToValueAtTime(0,t+1);sN.connect(f);f.connect(g);g.connect(cv);sN.start(t,Math.random());sN.stop(t+1.1)}
    else{const o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(32,t+1.3);const g=a.createGain();g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+1.4);o.connect(g);g.connect(cv);o.start(t);o.stop(t+1.5)}
    CDA.t=setTimeout(shot,4000+Math.random()*7000)};CDA.t=setTimeout(shot,2500)}
/* the boss room: a dissonant note joins the drone */
function cdHorrorBoss(){if(!CDA.on||CDA.boss||!ac)return;CDA.boss=1;const a=ac,o=a.createOscillator();o.type='sawtooth';o.frequency.value=46.25;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=220;const g=a.createGain();g.gain.value=0;g.gain.setTargetAtTime(.09,a.currentTime,2);o.connect(lp);lp.connect(g);g.connect(CDA.out);o.start();CDA.nodes.push(o)}
function cdBeat(){const a=ac;if(!a||!CDA.on)return;const t=a.currentTime;for(const [dt,v] of [[0,.55],[.22,.38]]){const o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(62,t+dt);o.frequency.exponentialRampToValueAtTime(38,t+dt+.18);const g=a.createGain();g.gain.setValueAtTime(v,t+dt);g.gain.exponentialRampToValueAtTime(.001,t+dt+.26);o.connect(g);g.connect(CDA.out);o.start(t+dt);o.stop(t+dt+.3)}}
/* ===== the game ===== */
function cdStart(mem,L,th,net,hostId,seed){if(CG)return;if(DU||playBusy()){toast('Termine d\'abord ta partie','');return}
  try{if($('vill').classList.contains('on'))closeVillage()}catch(e){}
  $('modal').classList.remove('on');clearInterval(CD.annT);CD.st='game';
  const host=!net||CD.host,n=mem.length,avg=mem.reduce((a,m)=>a+m.p,0)/n,sd=seed||(Math.random()*1e9>>>0);
  const G=CG={dif:CDDIF[CD.D||0],net:net||null,host,hostId:hostId||(host?cdId():''),L,th:CDTH[th%CDTH.length],thi:th,n,avg,mem,map:cdGen(sd),sd,heroes:{},mon:[],mid:1,clr:{0:1},spawned:{0:1},seen:{0:1},tele:[],tid:1,t:0,over:false,
    e:4,em:10,deck:[],buf:{dmg:0,spd:0,shd:0,cri:0,ab:0},abT:0,dq:[],dqT:0,pT:0,sT:0,joy:null,keys:{},tapCd:0,revT:0,selfRev:1,downT:0,fx:[],pops:[],allies:[],decoy:null,kills:0,cast:{},ccd:[0,0,0],dots:[],chest:{},loot:0,coins:[],pot:3,potCd:0,hot:0,orbs:[],fv:0,roleT:1.5};
  G.K=CD.D===2?Math.max(1,CD.K||1):0;G.af=new Set(cdAffixes(G.K));G.km=G.K?1.1**(G.K-1):1;G.deaths=0;G.nec=0;G.runeDone={};
  G.cls=CDCL[cdCls()]||CDCL.base;
  G.deck=cdeckGet().map(id=>({id,k:cdEff(CBYID[id])})).filter(c=>CDSP[c.k]);if(!G.deck.length)G.deck=[{id:'',k:'rage'},{id:'',k:'soin'},{id:'',k:'bombe'}];
  for(const [i,m] of mem.entries()){const me=m.id===cdId(),pw=m.p,x0=(i-(n-1)/2)*1.4,z0=2.5;G.heroes[m.id]={id:m.id,n:m.n,f:m.f,c:m.c,w:cdWOk(m.w),oh:cdWOk(m.oh),k:m.k,a:m.a|0,wk:m.wk||'',pc:m.pc||{},ps:+m.ps||0,role:CDROLE[m.r]?m.r:'dps',tal:m.t||{},me,x:x0,z:z0,tx:x0,tz:z0,ry:Math.PI,hpF:1,
    max:Math.round(400*(1+pw/40)*(1+.1*m.a)*(m.c==='guerrier'?1.3:1)*(1+.05*(m.ov|0))*(1+(+m.ph||0))*(1+.015*(m.tr|0))),dmg:10*(1+pw/25)*(1+.04*(m.of|0))*(1+(+m.pd||0))*(1+.015*(m.tr|0)),rng:m.c==='mage'?6:m.c==='rodeur'?7:1.6,atkCd:0,down:false,seen:Date.now(),vis:null}}
  const me=G.heroes[cdId()];me.hp=me.max;
  cdBuildUI(G);cdBuild(G).then(()=>{if(CG!==G)return;G.last=performance.now();requestAnimationFrame(cdLoop);cdHorror(true);sfx('boss');cdSay(G.th.n,'')}).catch(e=>{console.error(e);cdEnd(false,'Le donjon n\'a pas pu se charger.')})}
function cdBuildUI(G){const d=document.createElement('div');d.id='cdg';const pc=matchMedia('(pointer:fine)').matches;if(!pc)d.className='dkm';
  d.innerHTML=`<div id="cdcv"></div><div id="cdbars"></div><div id="cdfx"></div>
  <div class="cdtop"><div id="cdteam"></div><div class="cdmid"><div id="cdroom">${G.th.n}</div><div id="cdtime"></div></div><div class="cdtr"><button id="cdx" aria-label="Quitter">✕</button><div id="cdmap"></div></div></div>
  <div id="cdmsg"></div><div id="cdjoy"><i></i></div>
  <div id="cdfv"><i></i><span>Ferveur 0</span></div><button id="cdcom">✦ Communion ✦</button>
  <div class="cdbot"><button id="cddk" aria-label="Cartes du deck">🃏<b></b></button><div id="cdcards">${G.deck.map((c,j)=>`<button class="cdc" data-cdc="${j}"><b>${CDSP[c.k].n}</b><small>⚡${CEF[c.k]?CEF[c.k].c:3}</small>${pc?`<kbd>${j+4}</kbd>`:''}</button>`).join('')}</div>
  <div class="cdnrg"><i id="cdnrg"></i><span id="cdnrgt">⚡ 4</span></div></div>
  <div class="cdact">${G.cls.map((s,j)=>`<button class="cds cds${j}" data-cds="${j}" style="--p:0"><em>${s.ic}</em><small>${s.n}</small>${pc?`<kbd>${j+1}</kbd>`:''}</button>`).join('')}<button id="cdhit">Frapper${pc?'<kbd>espace</kbd>':''}</button><button id="cddash" style="--p:0" aria-label="Roulade"><em>💨</em>${pc?'<kbd>Maj</kbd>':''}</button></div>
  <button id="cdpot" style="--p:0"><em>🧪</em><b id="cdpotn">3</b>${pc?'<kbd>E</kbd>':''}</button>`;
  document.getElementById('app').appendChild(d)}
/* ===== 3D: instanced dungeon pieces, warm torches, dust in the air ===== */
let cdGlowT=null;
function cdGlow(T){if(cdGlowT)return cdGlowT;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);cdGlowT=new T.CanvasTexture(c);return cdGlowT}
async function cdBuild(G){await three();const T=G3.T;const host=$('cdcv'),lite=!!S.opt.lite;
  const R=new T.WebGLRenderer({antialias:!lite,powerPreference:'high-performance'});const prMax=lite?1:Math.min(gdpr(),matchMedia('(pointer:coarse)').matches?1.5:2);R.setPixelRatio(prMax);G.q={ema:1/60,lo:0,hi:0,pr:prMax,prMax,lite:lite?1:0};R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=!lite;R.shadowMap.type=T.PCFSoftShadowMap;
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.82;setTimeout(()=>gpuSoft(R),1500);
  host.appendChild(R.domElement);const sc=new T.Scene(),bg=new T.Color(G.th.bg);sc.background=bg;sc.fog=new T.FogExp2(bg,.045);
  sc.add(new T.HemisphereLight(0x7880c0,0x140c06,.3));const sun=new T.DirectionalLight(0xa8b4ff,.32);sun.position.set(4,12,6);sun.castShadow=!lite;sun.shadow.mapSize.set(1024,1024);
  const sh=sun.shadow.camera;sh.left=-12;sh.right=12;sh.top=12;sh.bottom=-12;sh.near=1;sh.far=40;sc.add(sun);sc.add(sun.target);
  const cam=new T.PerspectiveCamera(48,1,.1,90);G.r={T,R,sc,cam,sun,torch:[],tpos:[],glow:cdGlow(T),lite};
  const inst=async(name,list,cast,s2)=>{if(!list.length)return;const m=await model(name);m.scale.setScalar(CDSC*(s2||1));m.updateMatrixWorld(true);const ms=[];m.traverse(o=>{if(o.isMesh)ms.push(o)});
    const tmp=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1);for(const o of ms){const im=new T.InstancedMesh(o.geometry,o.material,list.length);im.castShadow=!!cast&&!lite;im.receiveShadow=true;
      list.forEach(([x,z,ry,y],k)=>{tmp.compose(new T.Vector3(x,y||0,z),q.setFromAxisAngle(up,ry||0),one);im.setMatrixAt(k,tmp.clone().multiply(o.matrixWorld))});im.instanceMatrix.needsUpdate=true;sc.add(im)}};
  const M=G.map,fl=[],wa=[],ar=[],co=[],to=[],props=[],rn=rng(G.sd+7);
  const sides=[[0,-1,'n'],[0,1,'s'],[1,0,'e'],[-1,0,'w']];
  M.rooms.forEach((o,i)=>{const cx=cdRX(o),cz=cdRZ(o);for(let x=-5;x<=5;x+=2)for(let z=-5;z<=5;z+=2)fl.push([cx+x,cz+z,Math.floor(rn()*4)*Math.PI/2]);
    for(const [sx,sz] of sides){const door=M.edges.some(e=>(e.a===i||e.b===i)&&Math.abs(e.x-(cx+sx*9))<.1&&Math.abs(e.z-(cz+sz*9))<.1);
      for(const t of [-5,-3,-1,1,3,5]){if(door&&Math.abs(t)<2)continue;const wx=sx?cx+sx*6.2:cx+t,wz=sz?cz+sz*6.2:cz+t,ry=sx?Math.PI/2:0;(door&&Math.abs(t)===3?ar:wa).push([wx,wz,ry])}
      if(!door){to.push([sx?cx+sx*5.9:cx-2,sz?cz+sz*5.9:cz-2,sx===1?-Math.PI/2:sx===-1?Math.PI/2:sz===1?Math.PI:0,1.3]);G.r.tpos.push([sx?cx+sx*5.3:cx-2,sz?cz+sz*5.3:cz-2])}}
    for(const [x,z] of [[-4.4,-4.4],[4.4,-4.4],[-4.4,4.4],[4.4,4.4]])co.push([cx+x,cz+z]);
    const pr=['dg_barrel_large','dg_box_stacked','dg_keg','dg_candle_triple','dg_table','dg_rubble','dg_shelf_candles','dg_candle_lit'];
    if(o.t!=='start')for(let k=0;k<5;k++){const a=rn()*Math.PI*2,rr=3.6+rn()*1.3;props.push([pr[Math.floor(rn()*pr.length)],cx+Math.cos(a)*rr,cz+Math.sin(a)*rr,rn()*6])}
    if(o.t==='secret')props.push(['dg_coin_stack',cx-1.6,cz+1.2,0],['dg_coin_stack',cx+1.8,cz+.8,1],['dg_coins',cx+.6,cz+2.2,0],['dg_candle_triple',cx-2.6,cz-2.4,0],['dg_candle_triple',cx+2.6,cz-2.4,0],['dg_keyring',cx-.8,cz+2.6,0]);
    if(o.t==='boss')props.push(['hw_ribcage',cx-2.5,cz-3.5,.4],['hw_skull_candle',cx+2.6,cz-3.6,0],['hw_skull_candle',cx-3.4,cz+2.6,0],['dg_banner_patternA_red',cx-1.6,cz-5.95,0],['dg_banner_patternA_red',cx+1.6,cz-5.95,0]);
    else props.push([i%2?'dg_banner_patternA_red':'dg_banner_shield_blue',cx+3.2,cz-5.95,0])});
  for(const e of M.edges){for(const t of [-2,0,2]){const a=t;if(e.ns){fl.push([e.x-1,e.z+a],[e.x+1,e.z+a]);wa.push([e.x-2.2,e.z+a,Math.PI/2],[e.x+2.2,e.z+a,Math.PI/2])}else{fl.push([e.x+a,e.z-1],[e.x+a,e.z+1]);wa.push([e.x+a,e.z-2.2,0],[e.x+a,e.z+2.2,0])}}}
  const OBR={dg_barrel_large:.55,dg_box_stacked:.6,dg_keg:.5,dg_table:.7,dg_rubble:.45,dg_shelf_candles:.45,hw_ribcage:.7};
  G.obs=co.map(([x,z])=>[x,z,.45]).concat(props.filter(p=>OBR[p[0]]).map(([n,x,z])=>[x,z,OBR[n]]));
  const byN={};for(const [n,x,z,ry] of props)(byN[n]=byN[n]||[]).push([x,z,ry]);
  await Promise.all([inst('dg_floor',fl,0),inst('dg_wall',wa,1),inst('dg_wall_arched',ar,1),inst('dg_column',co,1),inst('dg_torch_mounted',to,0),...Object.entries(byN).map(([n,l])=>inst(n,l,1,n.startsWith('hw_')?1.2:1))]);
  /* gates in the corridors, raised when one of the two rooms is cleared */
  G.r.gates=[];G.r.sw={};for(const e of M.edges){if(e.sec){G.r.gates.push(await cdSecWall(G,T,sc,e));continue}const g=await model('dg_gate');g.scale.set(CDSC*1.05,CDSC,CDSC);g.position.set(e.x,0,e.z);if(!e.ns)g.rotation.y=Math.PI/2;sc.add(g);G.r.gates.push(g)}
  /* chests in the side rooms */
  G.r.chests={};for(let i=0;i<M.rooms.length;i++)if(M.rooms[i].t==='side'||M.rooms[i].t==='secret'){const c=await model('dg_chest_gold');c.scale.setScalar(CDSC*1.3);c.position.set(cdRX(M.rooms[i]),0,cdRZ(M.rooms[i])-2);c.visible=false;sc.add(c);G.r.chests[i]=c}
  /* spike traps: they come out of the floor every few seconds and hurt whoever stands on them, heroes and monsters alike */
  G.spk=[];M.rooms.forEach((o,i)=>{if(o.t==='start'||o.t==='secret')return;const n=o.t==='boss'?3:2;for(let k=0;k<n;k++){const a=rn()*Math.PI*2,rr=1.8+rn()*2.4;G.spk.push({x:cdRX(o)+Math.cos(a)*rr,z:cdRZ(o)+Math.sin(a)*rr,ph:rn()*3.6,room:i,cy:{},o:null})}});
  for(const sp of G.spk){const m=await model('dg_spikes');m.scale.setScalar(CDSC*.9);m.position.set(sp.x,-.6,sp.z);sc.add(m);sp.o=m}
  cdTrapBuild(G,T,sc,rn);
  for(let k=0;k<4;k++){const L2=new T.PointLight(G.th.l,2.2,10,1.6);sc.add(L2);G.r.torch.push(L2)}
  /* flames on the torches and dust floating in the light */
  const fm=new T.SpriteMaterial({map:G.r.glow,color:G.th.l,blending:T.AdditiveBlending,depthWrite:false,transparent:true});G.r.flames=to.map(([x,z,ry])=>{const s=new T.Sprite(fm);const off=.35;s.position.set(x+Math.sin(ry)*off,1.95,z+Math.cos(ry)*off);s.scale.setScalar(.7);sc.add(s);return s});
  if(!lite){const n=160,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=rn()*24-12;pos[i*3+1]=rn()*3.5;pos[i*3+2]=rn()*24-12}const gq=new T.BufferGeometry();gq.setAttribute('position',new T.BufferAttribute(pos,3));
    G.r.dust=new T.Points(gq,new T.PointsMaterial({size:.06,color:0xffe6b0,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}));sc.add(G.r.dust)}
  G.r.impact=new T.PointLight(0xffaa55,0,7,2);sc.add(G.r.impact);
  for(const h of Object.values(G.heroes))cdHeroVis(G,h);
  cdResize();window.addEventListener('resize',cdResize)}
function cdResize(){const G=CG;if(!G||!G.r)return;const el=$('cdcv'),w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;const q=G.q;if(q){const cap=Math.max(1,Math.sqrt(2.4e6/(w*h)));q.prMax=Math.min(q.prMax0||(q.prMax0=q.prMax),cap);if(q.pr>q.prMax){q.pr=q.prMax;G.r.R.setPixelRatio(q.pr)}}G.r.R.setSize(w,h,false);G.r.R.domElement.style.width='100%';G.r.R.domElement.style.height='100%';G.r.cam.aspect=w/h;G.r.cam.updateProjectionMatrix()}
function cdAnim(v,n){if(!v||!v.acts)return;const a=v.acts[n]||v.acts.Idle||v.acts.Idle_Combat;if(!a||v.cur===a)return;a.reset().fadeIn(.15).play();if(v.cur)v.cur.fadeOut(.15);v.cur=a}
async function cdArm(g,h){let hr=null,hl=null;g.scene.traverse(o=>{if(/handslot/i.test(o.name)){const n=o.name.toLowerCase();if(n.endsWith('r'))hr=hr||o;if(n.endsWith('l'))hl=hl||o}});
  if(h.w&&hr){g.scene.traverse(o=>{if(PROPS.includes(o.name)&&!/Offhand|Shield|Spellbook|Mug/.test(o.name))o.visible=false});try{const m=await model(h.w);if(WSC[h.w])m.scale.setScalar(WSC[h.w]);if(h.wk&&WMOD[h.wk]&&WMOD[h.wk][3])pcTint(m,WMOD[h.wk][3]);hr.add(m)}catch(e){}}
  if(h.oh&&hl){g.scene.traverse(o=>{if(/Offhand|Shield|Spellbook/.test(o.name))o.visible=false});try{const m=await model(h.oh);hl.add(m)}catch(e){}}
  /* armour: cape, helmet and colour of the equipped armour, as on the adventure hero */
  const A=ARM[h.a||0]||ARM[0];g.scene.traverse(o=>{if(/_Cape$/.test(o.name)&&A.cape&&!(h.pc&&h.pc.c))o.visible=true;if(o.name==='Knight_Helmet'&&A.helm)o.visible=true});
  if(A.tint){const done=new Set();g.scene.traverse(o=>{if(/_(ArmLeft|ArmRight|Body|LegLeft|LegRight|Cape|Helmet)/.test(o.name))o.traverse(m=>{if(m.isMesh&&!done.has(m)){done.add(m);m.material=m.material.clone();m.material.color.setRGB(m.material.color.r*A.tint[0],m.material.color.g*A.tint[1],m.material.color.b*A.tint[2])}})})}
  /* 1.38: the pieces go on last, so the armour colour does not paint them again and the knight's own helmet stays hidden */
  try{await pcApply(g,h.pc,(CG&&CG.r&&CG.r.T)||(G3&&G3.T))}catch(e){}}
function cdHeroVis(G,h){const H3=HERO3D[h.f]||HERO3D.lumi;charModel(H3).then(async g=>{await cdArm(g,h);if(CG!==G){freeObj(g.scene);return}g.scene.scale.setScalar(.5);g.scene.traverse(o=>{if(o.isMesh)o.castShadow=true});G.r.sc.add(g.scene);
  const mx=new G.r.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);const atk=acts[H3.atk]?H3.atk:Object.keys(acts).find(k=>/Attack|Shoot|Spellcast_Shoot/.test(k));
  if(acts[atk]){acts[atk].setLoop(G.r.T.LoopOnce);acts[atk].clampWhenFinished=false}h.vis={o:g.scene,mx,acts,cur:null,atk};cdAnim(h.vis,'Idle');
  const T=G.r.T,au=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:0xffffff,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));au.scale.set(1.8,1.8,1);au.position.y=.15;g.scene.add(au);h.vis.aura=au;
  const kc=COLORS[h.k]?COLORS[h.k].c:null;if(kc){const c=new T.Color(kc),ha=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.42}));ha.scale.set(3.4,4.4,1);ha.position.y=1.6;g.scene.add(ha);
    const rg=new T.Mesh(new T.RingGeometry(.9,1.25,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));rg.rotation.x=-Math.PI/2;rg.position.y=.06;g.scene.add(rg);h.vis.halo=ha;h.vis.ring=rg}
  const b=document.createElement('div');b.className='cdbar hero'+(h.me?' me':'');b.innerHTML=`<em>${esc(h.n)}</em><i></i>`;$('cdbars').appendChild(b);h.bar=b}).catch(e=>console.error(e))}
/* the skeletons only ship walking and guard clips: they borrow the adventurers' attack and spell clips (same KayKit rig) */
let CDCLIPS=null;function cdClips(){if(!CDCLIPS)CDCLIPS=Promise.all([loadChar('Knight'),loadChar('Mage'),loadChar('Barbarian')]).then(([k,m,b])=>{const f=(g,n)=>g.animations.find(a=>a.name===n);
  return{atk:f(k,'1H_Melee_Attack_Chop'),atk2:f(b,'2H_Melee_Attack_Chop'),cast:f(m,'Spellcast_Shoot'),idle:f(b,'Idle'),cheer:f(b,'Cheer')}}).catch(()=>({}));return CDCLIPS}
const CDQ={};
async function cdQLoad(n){if(!CDQ[n])CDQ[n]=loadGLB(n).then(g=>{const T=G3.T;g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;keepRes(o)}});g.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g.scene),z=b.getSize(new T.Vector3());g.hh=Math.max(z.y,.01);g.y0=b.min.y;return g}).catch(e=>{delete CDQ[n];throw e});
  const t=await CDQ[n],o=new G3.T.Group(),s=skClone(t.scene);o.add(s);o.userData.k=1/t.hh;s.position.y=-t.y0;return {scene:o,animations:t.animations}}
function cdMonVis(G,m){const E=CDMON[m.ty];if(E.q)return cdQVis(G,m,E);Promise.all([loadChar(E.m),cdClips()]).then(([g,C])=>{if(CG!==G||m.dead){freeObj(g.scene);return}if(E.tint||m.el||m.af)raidTint(g.scene,m.el?[1.6,.7,.5]:m.af?CDAFN[m.af].t:E.tint);g.scene.scale.setScalar(E.sc*(m.el?1.35:m.af?1.2:1));g.scene.position.set(m.x,0,m.z);G.r.sc.add(g.scene);
  const mx=new G.r.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);
  const T0=G.r.T,ak=E.bolt?C.cast:(E.boss||m.ty==='war'?C.atk2:C.atk);if(ak){acts.Atk=mx.clipAction(ak);acts.Atk.setLoop(T0.LoopOnce);acts.Atk.clampWhenFinished=false;acts.Atk.timeScale=1.5}if(C.idle)acts.Idle=mx.clipAction(C.idle);if(C.cheer){acts.Cheer=mx.clipAction(C.cheer)}
  m.vis={o:g.scene,mx,acts,cur:null,w:E.w,sp:0};cdAnim(m.vis,'Idle_Combat');m.riseY=-1.2;cdBurst(G,m.x,.2,m.z,0x8a7a6a,8,2);
  const T=G.r.T,ey=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:E.boss||m.el?0xff3b2e:0x9fe0ff,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.7}));ey.scale.setScalar(E.boss?.9:.45);ey.position.y=E.boss?1.9:1.05;ey.position.z=.15;g.scene.add(ey);
  const b=document.createElement('div');b.className='cdbar'+(E.boss?' boss':m.el||m.af?' elite':'');if(E.boss||m.el)setTimeout(()=>{if(m.bar)m.bar.insertAdjacentHTML('beforeend','<u class="cdcast"><b></b><span></span></u>')});b.innerHTML=E.boss||m.el||m.af?`<em>${m.el?'Champion d\'os':m.af?'Élite · '+CDAFN[m.af].n:E.n}</em><i></i>`:'<i></i>';$('cdbars').appendChild(b);m.bar=b}).catch(()=>{})}
function cdQVis(G,m,E){cdQLoad(E.q).then(g=>{if(CG!==G||m.dead){freeObj(g.scene);return}if(E.tint||m.el||m.af)raidTint(g.scene,m.el?[1.6,.7,.5]:m.af?CDAFN[m.af].t:E.tint);
  g.scene.scale.setScalar(E.h*g.scene.userData.k*(m.el?1.35:m.af?1.2:1));g.scene.position.set(m.x,0,m.z);G.r.sc.add(g.scene);
  const T0=G.r.T,mx=new T0.AnimationMixer(g.scene),acts={},f=n=>g.animations.find(a=>a.name===n);const id=f('Idle')||f('Walk'),wk=f('Walk')||id,at=f('Attack');
  if(id){acts.Idle=mx.clipAction(id);acts.Idle_Combat=acts.Idle}if(wk)acts.QWalk=mx.clipAction(wk);if(at){acts.Atk=mx.clipAction(at);acts.Atk.setLoop(T0.LoopOnce);acts.Atk.timeScale=1.4}
  m.vis={o:g.scene,mx,acts,cur:null,w:'QWalk',sp:0,fly:E.fly?(E.boss?1.4:.9):0};cdAnim(m.vis,'Idle');m.riseY=-1.2;cdBurst(G,m.x,.2,m.z,0x6a5a4a,8,2);
  const b=document.createElement('div');b.className='cdbar'+(E.boss?' boss':m.el||m.af?' elite':'');if(E.boss||m.el)setTimeout(()=>{if(m.bar)m.bar.insertAdjacentHTML('beforeend','<u class="cdcast"><b></b><span></span></u>')});b.innerHTML=E.boss||m.el||m.af?`<em>${m.el?'Champion · '+E.n:m.af?'Élite · '+CDAFN[m.af].n:E.n}</em><i></i>`:'<i></i>';$('cdbars').appendChild(b);m.bar=b}).catch(e=>console.error(e))}
/* ===== 1.38: traps and secret rooms =====
   Traps run on every player from the shared map and the game clock, like the spikes: each one checks its own hero,
   the host checks the monsters (they get hurt too, so luring them in is a plan). */
const CDTR={feu:{n:'Jet de flammes',h:'Jet de flammes : attends qu\'il s\'éteigne pour passer'},lame:{n:'Lame tournante',h:'Lame tournante : passe juste derrière elle'},
  dalle:{n:'Dalle piégée',h:'Dalle piégée : quitte-la vite, des flèches arrivent !'},gaz:{n:'Nuage de poison',h:'Nuage de poison : il ralentit et empoisonne quand il gonfle'}};
const cdFeuOn=(G,p)=>(G.t+p.ph)%5>3.6,cdGazOn=(G,p)=>(G.t+p.ph)%7<3.2,cdLameA=(G,p)=>G.t*2.1+p.ph;
function cdTrapBuild(G,T,sc,rn){G.trp=[];const th=G.th.n,pool=['feu','lame','dalle','gaz'].concat(/Forge|dragon/i.test(th)?['feu','feu']:/gouts|araign|Caveau/i.test(th)?['gaz','gaz']:/loups|tyran/i.test(th)?['lame','lame']:['dalle']);
  G.map.rooms.forEach((o,i)=>{if(o.t==='start'||o.t==='secret'||o.t==='side')return;const n=o.t==='boss'?1:o.d>=3?2:1;for(let k=0;k<n;k++){const a=rn()*Math.PI*2,rr=2.2+rn()*1.6;
    G.trp.push({k:pool[Math.floor(rn()*pool.length)],x:cdRX(o)+Math.cos(a)*rr,z:cdRZ(o)+Math.sin(a)*rr,ph:rn()*7,room:i,hit:-9,fire:-9})}});
  const stone=new T.MeshStandardMaterial({color:0x4a4550,roughness:.9}),metal=new T.MeshStandardMaterial({color:0xc9ccd6,metalness:.7,roughness:.3});
  for(const p of G.trp){const g=new T.Group();g.position.set(p.x,0,p.z);
    if(p.k==='feu'){const b=new T.Mesh(new T.CylinderGeometry(.5,.6,.22,10),stone);b.position.y=.11;g.add(b);const gr=new T.Mesh(new T.CylinderGeometry(.34,.34,.24,10),new T.MeshBasicMaterial({color:0xff5a1a}));gr.position.y=.12;g.add(gr);p.gr=gr;
      const f=new T.Mesh(new T.ConeGeometry(.6,2.4,12,1,true),new T.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));f.position.y=1.2;f.scale.set(1,.01,1);g.add(f);p.f=f}
    else if(p.k==='lame'){const po=new T.Mesh(new T.CylinderGeometry(.14,.2,.9,8),stone);po.position.y=.45;g.add(po);const pv=new T.Group();pv.position.y=.75;const bl=new T.Mesh(new T.BoxGeometry(2.9,.07,.3),metal);pv.add(bl);
      for(const s of [-1,1]){const tip=new T.Mesh(new T.ConeGeometry(.16,.35,4),metal);tip.rotation.z=-s*Math.PI/2;tip.position.x=s*1.6;pv.add(tip)}g.add(pv);p.pv=pv}
    else if(p.k==='dalle'){const pl=new T.Mesh(new T.BoxGeometry(1.4,.07,1.4),new T.MeshStandardMaterial({color:0x6b5a48,roughness:.8,emissive:0x000000}));pl.position.y=.035;g.add(pl);p.pl=pl;
      for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const h=new T.Mesh(new T.CylinderGeometry(.05,.05,.08,6),new T.MeshStandardMaterial({color:0x222}));h.position.set(sx*.4,.06,sz*.4);g.add(h)}}
    else{const c=new T.Mesh(new T.CircleGeometry(1.7,28),new T.MeshBasicMaterial({color:0x6dff5b,transparent:true,opacity:.12,blending:T.AdditiveBlending,depthWrite:false}));c.rotation.x=-Math.PI/2;c.position.y=.05;g.add(c);p.c=c;
      const ps=[];for(let k=0;k<6;k++){const b=new T.Mesh(new T.SphereGeometry(.22,8,6),new T.MeshBasicMaterial({color:0x9bff7a,transparent:true,opacity:.0,depthWrite:false}));b.position.set((Math.random()-.5)*2.2,.3,(Math.random()-.5)*2.2);g.add(b);ps.push(b)}p.bub=ps}
    sc.add(g);p.o=g}}
function cdTrapVis(G,dt){for(const p of G.trp){if(!p.o)continue;
  if(p.k==='feu'){const ph=(G.t+p.ph)%5,on=ph>3.6,warn=ph>2.8&&!on;p.f.scale.y+=((on?1+.12*Math.sin(G.t*30):warn?.12+.05*Math.sin(G.t*40):.01)-p.f.scale.y)*Math.min(1,dt*12);p.gr.material.color.setHex(on?0xffd23f:warn?0xff8a2a:0x5a1a0a)}
  else if(p.k==='lame')p.pv.rotation.y=cdLameA(G,p);
  else if(p.k==='dalle'){const a=G.t-p.fire<.6;p.pl.material.emissive.setHex(a&&Math.floor(G.t*12)%2?0xff2a1a:0);p.pl.position.y=a?.01:.035}
  else{const on=cdGazOn(G,p);p.c.material.opacity+=((on?.42+.08*Math.sin(G.t*5):.1)-p.c.material.opacity)*Math.min(1,dt*4);p.c.scale.setScalar(on?1:.75);
    p.bub.forEach((b,k)=>{b.material.opacity=on?.35:0;b.position.y=.2+((G.t*.8+k*.37)%1)*1.4;b.scale.setScalar(on?1+.3*Math.sin(G.t*4+k):.5)})}}
  if(G.r&&G.r.sw)for(const s of Object.values(G.r.sw))if(s.gl&&s.gl.visible)s.gl.material.opacity=.18+.16*Math.sin(G.t*3)}
function cdLameD(G,p,x,z){const a=cdLameA(G,p),ux=Math.cos(a),uz=-Math.sin(a),dx=x-p.x,dz=z-p.z,al=dx*ux+dz*uz;if(Math.abs(al)>1.6)return 9;return Math.abs(-dx*uz+dz*ux)}
function cdTrapMe(G,me,dt){G.trH=G.trH||{};for(const p of G.trp){const d2=(me.x-p.x)**2+(me.z-p.z)**2;if(d2>30)continue;
    if(!G.trH[p.k]&&d2<20){G.trH[p.k]=1;cdSay(CDTR[p.k].h,'bad')}
    if(p.k==='feu'){if(cdFeuOn(G,p)&&d2<1.4&&G.t-p.hit>.6){p.hit=G.t;cdHurt(me.max*.07,0,1);cdPop(me.x,me.z,'Brûlure','al');G.trN=(G.trN||0)+1}}
    else if(p.k==='lame'){if(G.t-p.hit>1&&cdLameD(G,p,me.x,me.z)<.5){p.hit=G.t;cdHurt(me.max*.1,0,1);const l=Math.sqrt(d2)||1;const nx=me.x+(me.x-p.x)/l*1.1,nz=me.z+(me.z-p.z)/l*1.1;if(cdWalk(nx,nz,G)){me.x=nx;me.z=nz}G.shk=Math.max(G.shk||0,.5);sfx('crit');G.trN=(G.trN||0)+1}}
    else if(p.k==='dalle'){if(d2<.6&&G.t-p.fire>5){p.fire=G.t;sfx('door');if(G.r&&typeof cdRing==='function')cdRing(G,p.x,p.z,0xff3b2e,1.8,.6);
        setTimeout(()=>{if(CG!==G||G.over||me.down)return;for(const [ox,oz] of [[5,0],[-5,0],[0,5]])if(G.r)cdProj(G,p.x+ox,p.z+oz,p.x,p.z,0xd8d0c0,null);if((me.x-p.x)**2+(me.z-p.z)**2<3.2){cdHurt(me.max*.16,0,1);cdPop(me.x,me.z,'Flèches !','al');G.trN=(G.trN||0)+1}},600)}}
    else if(cdGazOn(G,p)&&d2<2.9){G.slowT=Math.max(G.slowT||0,.4);if(G.t-p.hit>.7){p.hit=G.t;cdHurt(me.max*.025,0,1);if(!p.said){p.said=1;cdPop(me.x,me.z,'Poison','al')}}}}}
function cdTrapMon(G){for(let j=0;j<G.trp.length;j++){const p=G.trp[j];let on=0;if(p.k==='feu')on=cdFeuOn(G,p);else if(p.k==='lame')on=1;else if(p.k==='gaz')on=cdGazOn(G,p);if(!on)continue;
  for(const m of G.mon){if(m.dead||CDMON[m.ty].boss)continue;const d2=(m.x-p.x)**2+(m.z-p.z)**2;if(d2>9)continue;const touch=p.k==='lame'?cdLameD(G,p,m.x,m.z)<.5:d2<(p.k==='gaz'?2.9:1.4);if(!touch)continue;
    m.tc=m.tc||{};if(G.t-(m.tc[j]??-9)<1)continue;m.tc[j]=G.t;cdDmgMon(G,m.id,m.max*(p.k==='gaz'?.04:.12),'')}}}
/* the cracked wall of a secret room: two wall pieces in the doorway, a faint light; three hits break it */
async function cdSecWall(G,T,sc,e){const A=G.map.rooms[e.a],B=G.map.rooms[e.b],ax=cdRX(A),az=cdRZ(A),dx=Math.sign(cdRX(B)-ax),dz=Math.sign(cdRZ(B)-az),g=new T.Group();
  for(const t of [-1,1]){const w=await model('dg_wall');w.scale.setScalar(CDSC);w.position.set(dx?ax+dx*6.2:ax+t,0,dz?az+dz*6.2:az+t);w.rotation.y=dx?Math.PI/2:0;raidTint(w,[1.12,1.02,.86]);g.add(w)}
  const x=dx?ax+dx*5.9:ax,z=dz?az+dz*5.9:az;try{const rb=await model('dg_rubble');rb.scale.setScalar(CDSC*.8);rb.position.set(x-dz*.6,0,z-dx*.6);g.add(rb)}catch(_){}
  const gl=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:0xffd28a,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.25}));gl.scale.setScalar(1.6);gl.position.set(x,1.3,z);g.add(gl);
  sc.add(g);G.r.sw[e.b]={g,gl,x,z,hp:3};return g}
function cdSecHit(G,h){if(!G.r||!G.r.sw)return;for(const [ri,s] of Object.entries(G.r.sw)){if(G.sec&&G.sec[ri])continue;if((h.x-s.x)**2+(h.z-s.z)**2>7.3)continue;
  s.hp--;vib(30);G.shk=Math.max(G.shk||0,.45);cdBurst(G,s.x,1,s.z,0xb8a890,14,3);sfx('crit');if(s.hp>0)cdPop(s.x,s.z,s.hp===2?'Craac !':'Il cède…','al');else cdSecOpen(G,+ri,1);return}}
function cdSecOpen(G,ri,send){const o=G.map.rooms[ri];if(!o||o.t!=='secret')return;G.sec=G.sec||{};if(G.sec[ri])return;G.sec[ri]=1;G.secF=(G.secF||0)+1;
  const s=G.r&&G.r.sw&&G.r.sw[ri];if(s){cdBurst(G,s.x,1.2,s.z,0xd8c8a8,30,6);cdBurst(G,s.x,1,s.z,0xffd23f,14,4);s.g.visible=false}
  cdSay('Un passage secret s\'ouvre !','good');sfx('door');vib([40,30,80]);if(send&&G.net)lvCast(G.net,'sec',{i:ri})}
function cdSecNear(G,me){if(!G.r||!G.r.sw)return;G.secH=G.secH||{};for(const [ri,s] of Object.entries(G.r.sw)){if(G.secH[ri]||(G.sec&&G.sec[ri]))continue;if((me.x-s.x)**2+(me.z-s.z)**2<16){G.secH[ri]=1;cdSay('Ce mur sonne creux… frappe-le !','good')}}}
/* host: the monsters of a room, tougher with the level and the group (but less than the group's strength) */
/* 1.34: elites with a power, corridors with patrols and traps, combo, end-of-room moment */
const CDAFX=['fonce','double','glace'],CDAFN={fonce:{n:'Fonceur',t:[1.7,1,.5]},double:{n:'Dédoublé',t:[1.2,.8,1.7]},glace:{n:'Givrant',t:[.7,1.3,1.8]}};
/* 1.42 balance (dungeon robot): monsters barely hurt a hero at the advised power, so their hits grow with the level; the first dungeon stays gentle */
const CDBAL={dm:L=>1.5+.15*Math.min(Math.max(0,L-1),6),hp:L=>1+.03*Math.min(Math.max(0,L-1),10)};
function cdBase(G,o){const rp=cdRec(G.L);return [CDBAL.hp(G.L)*55*(1+rp/25)*1.05**(G.L-1)*(1+.5*(G.n-1))*(1+.05*o.d)*G.dif.hp*G.km,6*(1+rp/40)*1.05**(G.L-1)*(1+.03*o.d)*G.dif.dmg*G.km*CDBAL.dm(G.L)]}
function cdCorr(G,h){const L=G.map.edges;for(let j=0;j<L.length;j++){const e=L[j];if(!cdOpen(G,e)||e.sec)continue;const on=e.ns?(Math.abs(h.x-e.x)<1.5&&Math.abs(h.z-e.z)<6.8):(Math.abs(h.z-e.z)<1.5&&Math.abs(h.x-e.x)<6.8);if(!on)continue;
  G.cor=G.cor||{};if(G.cor[j])return;G.cor[j]=1;const to=G.clr[e.a]?e.b:e.a;if(G.spawned[to])return;const o=G.map.rooms[to],tx=cdRX(o),tz=cdRZ(o),q=rng(G.sd+j*13)(),dl=Math.hypot(tx-h.x,tz-h.z)||1,ux=(tx-h.x)/dl,uz=(tz-h.z)/dl;
  if(q<.45){const [hb,db]=cdBase(G,o);for(let k=0;k<2;k++){const ty=G.th.pt?G.th.pt[k]:k?'rog':'min',E=CDMON[ty],x=h.x+ux*(3.6+k*.9)+(k?.5:-.5)*(e.ns?1:0),z=h.z+uz*(3.6+k*.9)+(k?.5:-.5)*(e.ns?0:1);if(!cdWalk(x,z,G))continue;const m={id:G.mid++,ty,room:to,x,z,rx:x,rz:z,hp:hb*E.hp*.8,max:hb*E.hp*.8,dmg:db*E.dmg,cd:.8,fz:0,dead:false,sl:0,ag:8};G.mon.push(m);cdMonVis(G,m)}cdSayAll(G,'Une patrouille dans le couloir !','bad')}
  else if(q<.85){for(let k=0;k<3;k++){const x=h.x+ux*(1.8+k*2.2),z=h.z+uz*(1.8+k*2.2);if(!cdWalk(x,z,G))break;setTimeout(()=>{if(CG===G&&!G.over)cdTeleAdd(G,{x,z,r:1.3,d:1.1,dmg:Object.values(G.heroes)[0].max*.14})},k*350)}cdSayAll(G,'Piège : des pics sortent du sol !','bad')}
  return}}
function cdComboUi(G){const b=$('cdhit');if(!b)return;b.dataset.cmb=G.cmb?G.cmb+'/3':'';b.classList.toggle('cmb',G.cmb>0)}
function cdClearFx(G,i){const o=G.map.rooms[i];if(!o||o.t==='boss')return;const x=cdRX(o),z=cdRZ(o);G.slo=.45;if(G.r){cdRing(G,x,z,0xffd23f,8,.7);for(let k=0;k<4;k++)cdCoin(G,x+(Math.random()-.5)*3,z+(Math.random()-.5)*3);cdBurst(G,x,1.2,z,0xffe07a,18,4)}cdDrop(G,x,z,true);sfx('claim')}
function cdRoomSpawn(G,i){if(G.spawned[i])return;G.spawned[i]=1;const o=G.map.rooms[i],cx=cdRX(o),cz=cdRZ(o),r=rng(G.sd+i*7),boss=o.t==='boss',side=o.t==='side';
  if(o.t==='secret'){G.clr[i]=1;for(let k=0;k<6;k++)cdCoin(G,cx+(Math.random()-.5)*4,cz+(Math.random()-.5)*4);cdSayAll(G,'Salle secrète : un trésor caché !','good');sfx('claim');return}
  let list=[];const th=G.th;if(boss)list=th.b?[th.b].concat(th.bs):['boss','min','mag','war'];else if(side)list=th.ch?[th.ch+'*'].concat(th.pt):['war*','min','rog'];else{const n=Math.min(8,2+Math.min(3,o.d)+Math.floor(G.L/4)+(G.dif.aff?1:0));const pool=th.p?th.p[Math.min(2,Math.max(0,o.d-1))]:o.d<2?['min','min','rog']:o.d<3?['min','rog','mag']:['min','rog','war','mag','war'];for(let k=0;k<n;k++){const t=pool[Math.floor(r()*pool.length)];list.push(t);if(CDMON[t].pack&&list.length<n+3&&r()<.6)list.push(t)}}
  const rp=cdRec(G.L),hpB=CDBAL.hp(G.L)*55*(1+rp/25)*1.05**(G.L-1)*(1+.5*(G.n-1))*(1+.05*o.d)*G.dif.hp*G.km,dmB=6*(1+rp/40)*1.05**(G.L-1)*(1+.03*o.d)*G.dif.dmg*G.km*CDBAL.dm(G.L);
  list.forEach((t0,k)=>{const el=t0.endsWith('*'),ty=t0.replace('*',''),E=CDMON[ty],a=r()*Math.PI*2,rr=k===0&&(boss||el)?0:1.5+r()*3;
    const af=(G.af.has('fort')&&!E.boss?1.4:1)*(G.af.has('tyr')&&E.boss?1.3:1),afx=!E.boss&&!el&&r()<.07+.025*Math.min(4,o.d)?CDAFX[Math.floor(r()*3)]:'',ak=afx?2.2:1,m={id:G.mid++,ty,el,af:afx,room:i,x:cx+Math.cos(a)*rr,z:cz+Math.sin(a)*rr,hp:hpB*E.hp*(el?4.5:ak)*af,max:hpB*E.hp*(el?4.5:ak)*af,dmg:dmB*E.dmg*(el?1.6:afx?1.2:1),cd:1+r(),fz:0,dead:false,sl:E.boss?(G.af.has('tyr')?3.8:5):el?6:0,sum:0};for(let t=0;t<12&&cdHit(m.x,m.z,G);t++){m.x=cx+(r()*7-3.5);m.z=cz+(r()*7-3.5)}m.rx=m.x;m.rz=m.z;G.mon.push(m);cdMonVis(G,m)});
  if(boss)cdSay(cdBossN(G)+' se réveille !','bad');else if(side)cdSay('Un champion garde ce trésor','bad');sfx('boss')}
function cdDmgMon(G,id,d,by){const m=G.mon.find(x=>x.id===id);if(!m||m.dead||!(d>0)||m.inv)return;m.ag=8;m.hp-=d;if(by&&G.heroes[by]){m.thr=m.thr||{};m.thr[by]=(m.thr[by]||0)+d*(G.heroes[by].c==='guerrier'?2.5:1)}if(m.hp<=0){m.hp=0;m.dead=true;m.dieT=0;G.kills++;cdCoin(G,m.x,m.z);if(!CDMON[m.ty].boss){if(G.af.has('explo'))cdTeleAdd(G,{x:m.x,z:m.z,r:1.8,d:1.5,dmg:m.dmg*2.2});if(G.af.has('sang'))cdTeleAdd(G,{x:m.x,z:m.z,r:1.7,d:8,k:1})}cdDrop(G,m.x,m.z,m.el||m.af||CDMON[m.ty].boss);if(m.af){G.elk=(G.elk||0)+1;cdSay('Élite vaincue : butin +10 %','good');if(Math.random()<.2)dgLoot(G,'elite');if(m.af==='double'&&G.host)for(let k=0;k<2;k++){const a=k*3.14+.5,mm={id:G.mid++,ty:'min',room:m.room,x:m.x+Math.cos(a)*1.2,z:m.z+Math.sin(a)*1.2,hp:m.max*.18,max:m.max*.18,dmg:m.dmg*.45,cd:1,fz:0,dead:false,sl:0,ag:8};mm.rx=mm.x;mm.rz=mm.z;if(cdWalk(mm.x,mm.z,G)){G.mon.push(mm);cdMonVis(G,mm)}}}if(G.host)cdRoomCheck(G,m.room)}}
function cdRoomCheck(G,i){if(G.clr[i]||!G.spawned[i])return;if(G.mon.some(m=>!m.dead&&m.room===i))return;G.clr[i]=1;cdClearFx(G,i);const o=G.map.rooms[i];
  if(o.t==='boss'){if(G.net)lvCast(G.net,'end',{win:1});setTimeout(()=>cdEnd(true,''),900);cdSay(cdBossN(G)+' est vaincu !','good');return}
  cdSay(o.t==='side'?'Le trésor est à toi !':'Les portes s\'ouvrent !','good');sfx('door')}
function cdApplySnap(G,p){if(Array.isArray(p.c))for(const k of p.c){if(!G.clr[k]&&G.map.rooms[k])cdClearFx(G,k);G.clr[k]=1}if(Array.isArray(p.sp))for(const k of p.sp)G.spawned[k]=1;const seen=new Set();
  for(const a of (Array.isArray(p.m)?p.m:[]).slice(0,40)){const [id,ty,x,z,hp,st,cp]=a;if(!CDMON[ty])continue;seen.add(id);let m=G.mon.find(q=>q.id===id);
    if(!m){m={id,ty,x:x/10,z:z/10,rx:x/10,rz:z/10,hp:1,max:1,dead:false,el:!!(st&4),af:st&64?'fonce':st&128?'double':st&256?'glace':''};G.mon.push(m);cdMonVis(G,m)}
    m.cp=cp|0;m.x=x/10;m.z=z/10;m.hpF=hp/1000;m.fz=st&1?1:0;m.iv=st&16;m.wuS=st&32;if(st&2)m.atkT=.3;if(st&8)m.chg=.2}
  for(const m of G.mon)if(!m.dead&&!seen.has(m.id)){m.dead=true;m.dieT=0;G.kills++;if(m.af){G.elk=(G.elk||0)+1;if(Math.random()<.2)dgLoot(G,'elite')}cdCoin(G,m.rx,m.rz);cdDrop(G,m.rx,m.rz,m.el)}
  if(Array.isArray(p.tl)){const ids=new Set();for(const [id,x,z,r,t,d,k] of p.tl.slice(0,20)){ids.add(id);let tl=G.tele.find(q=>q.id===id);if(!tl){tl={id,x:x/10,z:z/10,r:r/10,t:t/10,d:d/10,k:k|0};G.tele.push(tl);cdTeleVis(G,tl)}else{tl.t=t/10;if(tl.k===3){tl.x=x/10;tl.z=z/10;if(tl.vis)tl.vis.g.position.set(tl.x,.1,tl.z)}}}
    for(const tl of G.tele)if(!ids.has(tl.id)&&!tl.done){tl.done=1;cdTeleBoom(G,tl)}}}
/* damage to my hero: from the host's monsters (or my own monsters when alone) */
function cdHurt(d,mid,k){const G=CG,h=G&&G.heroes[cdId()];if(!h||h.down||G.over||!(d>0))return;if(G.dashT>0){if(!G.dodP||G.t-G.dodP>.4){G.dodP=G.t;cdPop(h.x,h.z,'Esquive !','al')}return}if(k&&G.comImm){G.comImm=0;cdPop(h.x,h.z,'Immunisé','al');return}if(mid){const q=G.mon.find(x=>x.id===mid);if(q&&(q.af==='glace'||CDMON[q.ty].slow)){G.slowT=2;cdPop(h.x,h.z,q.af==='glace'?'Ralenti':'Toile !','al')}if(q&&CDMON[q.ty].poi&&!G.poiT){G.poiT=1;const pd=d*.15;cdPop(h.x,h.z,'Poison','al');[700,1400,2100].forEach((t,i)=>setTimeout(()=>{if(CG===G&&!G.over&&!h.down)cdHurt(pd,0,1);if(i===2)G.poiT=0},t))}}if(h.role==='tank')d*=.7/cdFvM(G);if(d>h.max*.12)G.shk=Math.max(G.shk||0,.6);{const hs=Object.values(G.heroes),near=(t,r)=>t!==h&&!t.down&&(t.x-h.x)**2+(t.z-h.z)**2<r*r;if(hs.some(t=>near(t,5)&&cdTal(t,'tank',1)))d*=.85;if(G.buf.com>0&&hs.some(t=>near(t,3)&&cdTal(t,'tank',3)))d*=.75}
  if(G.af.has('necro')){G.nec=Math.min(.6,(G.nec||0)+.04);G.necT=4}if(mid&&cdTal(h,'tank',2)){const mm=G.mon.find(q=>q.id===mid);if(mm)cdDeal(G,mm,d*.2)}d=Math.min(d,h.max*(k?.6:.35));if(G.buf.shd>0)d*=.5;
  if(G.buf.ab>0){const a=Math.min(G.abs||0,d);G.abs-=a;d-=a;if(d<=0){cdPop(h.x,h.z,'Absorbé','al');return}}
  h.hp=Math.max(0,h.hp-d);cdPop(h.x,h.z,'-'+fmt(Math.round(d)),'hurt');vib(k?60:15);const v=$('cdcv');v.classList.remove('hurt');void v.offsetWidth;v.classList.add('hurt');
  if(h.hp<=0){h.down=true;G.downT=0;G.revT=0;cdSay(G.n>1?'À terre ! Un coéquipier peut te relever':'À terre !','bad');sfx('fail');vib(80)}}
/* my attacks: the damage is applied by the host (or right away when I am the host) */
function cdDeal(G,m,d){if(!m||m.dead)return;d*=affMul('ombre',.05);if(m.mk>G.t)d*=1.1;G.myd=(G.myd||0)+d;if(G.host)cdDmgMon(G,m.id,d,cdId());else{G.dq.push([m.id,Math.round(d)]);m.hpF=Math.max(0,(m.hpF??1)-d/Math.max(1,m.max>1?m.max:d*20))}}
const cdMine=G=>G.heroes[cdId()];
/* 1.41: right-click target. The hero's own hits and spells go to it first while it is in reach */
function cdTgt(G,x,z,r){const f=G.foc!=null&&G.mon.find(m=>m.id===G.foc);if(f&&!f.dead&&(f.rx-x)**2+(f.rz-z)**2<r*r)return f;return cdNear(G,x,z,r)}
function cdNear(G,x,z,r){let b=null,bd=r*r;for(const m of G.mon){if(m.dead)continue;const d=(m.rx-x)**2+(m.rz-z)**2;if(d<bd){bd=d;b=m}}return b}
const cdMul=G=>(G.buf.dmg>0?2:1)*(G.buf.cri>0?1.4:1)*(G.buf.com>0?1.3:1);
/* ===== Ferveur: manual play (rhythm hits, interrupts, dodges, revives) fills a gauge shared by the group; it powers the automatic roles ===== */
const cdFvM=G=>(G.fv>=25?1.15:1)*(G.buf.com>0?1.3:1);
function cdFv(a,why,remote){const G=CG;if(!G||G.over)return;const was=G.fv;G.fv=Math.max(0,Math.min(100,G.fv+a));if(!remote&&G.net&&a>0)lvCast(G.net,'fv',{a});
  if(why&&a>=5){const h=cdMine(G);if(h)cdPop(h.x,h.z,'+'+a+' Ferveur '+why,'fv')}if(was<100&&G.fv>=100){cdSay('Communion prête !','good');sfx('level')}}
function cdCommunion(remote){const G=CG;if(!G||G.over||(!remote&&G.fv<100))return;G.fv=0;G.buf.com=8;G.comImm=1;const h=cdMine(G);if(h)cdVfx('holy',h.x,h.z);cdSay('Communion ! L\'équipe est galvanisée','good');sfx('evolve');vib([30,30,60]);if(!remote&&G.net)lvCast(G.net,'com',{})}
function cdIntr(n){const G=CG;if(!G)return;cdFv(20,'',1);cdSay(`Interrompu${n?' par '+n:''} ! +20 Ferveur`,'good');sfx('claim')}
function cdHeroDmg(G){const h=cdMine(G);return h.dmg*cdMul(G)*(.9+Math.random()*.2)}
function cdStrike(G,manual){const h=cdMine(G);if(!h||h.down)return;if(manual){G.tapN=(G.tapN||0)+1;cdSecHit(G,h)}const m=cdTgt(G,h.x,h.z,h.rng+(manual?.6:0));if(!m){if(manual){h.atkT=.3;h.atkF=1;sfx('sword')}return}
  h.ry=Math.atan2(m.rx-h.x,m.rz-h.z);const cr=Math.random()<.12;let d=cdHeroDmg(G)*(manual?.8:1)*(cr?2:1);h.atkT=.3;h.atkF=1;if(cr)G.shk=Math.max(G.shk||0,.5);let fin=0;
  if(manual){G.cmb=G.t-(G.cmbT||-9)<1?(G.cmb||0)+1:1;G.cmbT=G.t;if(G.cmb>=3){G.cmb=0;fin=1;G.cmbN=(G.cmbN||0)+1;d*=2.5;G.shk=Math.max(G.shk||0,.75);cdPop(h.x,h.z,'COMBO !','crit');cdRing(G,m.rx,m.rz,0xffd23f,3,.35);if(!CDMON[m.ty].boss){if(G.host)cdCastHost(G,'stunm',m.rx,m.rz,cdId(),0,0,m.id,.9);else if(G.net)lvCast(G.net,'cast',{k:'stunm',x:m.rx,z:m.rz,id:cdId(),mid:m.id,t:.9})}}cdComboUi(G)}
  if(h.rng>3){const col=h.c==='mage'?0xb07cff:0xffe07a;cdProj(G,h.x,h.z,m.rx,m.rz,col,()=>{cdDeal(G,m,d);cdPop(m.rx,m.rz,fmt(Math.round(d)),cr?'crit':'');cdBurst(G,m.rx,1,m.rz,col,cr?10:5,2.5)});if(G.net&&Math.random()<.5)lvCast(G.net,'vfx',{k:'pj',x:+h.x.toFixed(1),z:+h.z.toFixed(1),x2:+m.rx.toFixed(1),z2:+m.rz.toFixed(1),c:col})}
  else{cdDeal(G,m,d);if(G.host&&!CDMON[m.ty].boss){const kx=m.x-h.x,kz=m.z-h.z,kl=Math.hypot(kx,kz)||1,nx=m.x+kx/kl*(fin?1.3:cr?.55:.25),nz=m.z+kz/kl*(fin?1.3:cr?.55:.25);if(cdWalk(nx,nz,G))(m.x=nx,m.z=nz)}cdPop(m.rx,m.rz,fmt(Math.round(d)),cr?'crit':'');cdSwing(G,h,cr?0xffd23f:0xffffff);cdBurst(G,m.rx,1,m.rz,cr?0xffd23f:0xffeedd,cr?10:4,2)}
  sfx(cr?'crit':'hit')}
/* dodge roll: a short dash (0,25 s) in the stick's direction, or forward; nothing hurts you while you roll */
function cdDash(){const G=CG,h=cdMine(G);if(!G||!h||h.down||G.over||G.dashCd>0||G.dashT>0)return;let ix=0,iz=0;if(G.joy){ix=G.joy.x;iz=G.joy.y}const K=G.keys;if(K.l)ix-=1;if(K.r)ix+=1;if(K.u)iz-=1;if(K.d)iz+=1;
  let l=Math.hypot(ix,iz);if(l<.15){ix=Math.sin(h.ry||0);iz=Math.cos(h.ry||0);l=1}G.dashX=ix/l;G.dashZ=iz/l;h.ry=Math.atan2(G.dashX,G.dashZ);G.dashT=.25;G.dashN=(G.dashN||0)+1;G.dashCd=2.2*(1-(h.ps||0)*1.5);G.rollA=0;sfx('swish');vib(12);if(G.r)cdBurst(G,h.x,.2,h.z,0xd8c8a8,7,2)}
/* ===== healing potions: 3 to start, more dropped by monsters and found in chests ===== */
function cdPotion(){const G=CG,h=G&&cdMine(G);if(!h||h.down||G.over)return;if(G.pot<=0){cdSay('Plus de potion !','bad');sfx('miss');return}if(G.potCd>0)return;
  if(h.hp>=h.max){cdSay('Ta vie est déjà pleine','');return}G.pot--;G.potCd=12;h.hp=Math.min(h.max,h.hp+h.max*.4*(1-(G.nec||0)));G.hot=5;cdPop(h.x,h.z,'+'+fmt(Math.round(h.max*.4)),'heal');cdVfx('heal',h.x,h.z);sfx('claim');vib(20)}
function cdDrop(G,x,z,sure){if(!G.r||(!sure&&Math.random()>.14))return;model('dg_potion_green').then(m=>{if(CG!==G){freeObj(m);return}m.scale.setScalar(CDSC*1.6);m.position.set(x,.2,z);G.r.sc.add(m);
  const gl=cdSpr(G,0x7cff9a,1.1,.55);gl.position.set(x,.45,z);const cor=!!(G.af&&G.af.has('corr')&&Math.random()<.5);if(cor)gl.material.color.set(0xb02bff);G.orbs.push({o:m,g:gl,x,z,t:0,cor})}).catch(()=>{})}
/* ===== spells: deck cards (energy) and class spells (cooldown) ===== */
function cdAoe(G,x,z,r,mul,col){const hd=cdHeroDmg(G);for(const m of G.mon)if(!m.dead&&(m.rx-x)**2+(m.rz-z)**2<r*r){const d=hd*mul;cdDeal(G,m,d);cdPop(m.rx,m.rz,fmt(Math.round(d)),'crit');cdBurst(G,m.rx,1,m.rz,col||0xffaa55,6,3)}}
function cdHostCast(G,k,x,z,o){o=o||{};if(G.host)cdCastHost(G,k,x,z,cdId(),o.r||0,o.rad||0,o.mid||0,o.t||0);else lvCast(G.net,'cast',{k,x:+x.toFixed(2),z:+z.toFixed(2),id:cdId(),r:o.r||0,rad:o.rad||0,mid:o.mid||0,t:o.t||0})}
function cdCast(j){const G=CG;if(!G||G.over)return;const c=G.deck[j],h=cdMine(G);if(!c||!h||h.down||G.stun>0)return;const cost=CEF[c.k]?CEF[c.k].c:3;if(G.e<cost){cdSay('Pas assez d\'énergie ⚡','bad');sfx('miss');return}
  if((G.cast[j]||0)>0)return;G.e-=cost;G.cast[j]=2;const k=c.k,S2=CDSP[k],tg=cdTgt(G,h.x,h.z,9),tx=tg?tg.rx:h.x,tz=tg?tg.rz:h.z;sfx('skill');vib(15);cdSay(S2.n+' !','good');
  if(S2.team){if(G.net)lvCast(G.net,'fx',{k,id:cdId()});cdTeamFx(k,cdId());return}
  if(k==='galva'){h.hp=Math.min(h.max,h.hp+h.max*.4);G.buf.dmg=Math.max(G.buf.dmg,10);cdVfxL('heal',h.x,h.z)}
  else if(k==='saut'){const dx=Math.sin(h.ry),dz=Math.cos(h.ry);let nx=h.x+dx*4.5,nz=h.z+dz*4.5;if(!cdWalk(nx,nz,G)){nx=tx;nz=tz}if(cdWalk(nx,nz,G)){h.x=nx;h.z=nz}cdAoe(G,h.x,h.z,2.6,4);cdVfxL('boom',h.x,h.z)}
  else if(k==='renf'){for(let a=0;a<2;a++)G.allies.push({x:h.x+(a?1:-1),z:h.z+.8,t:15,cd:.5,vis:null});cdAllyVis(G);cdVfxL('holy',h.x,h.z)}
  else if(k==='leurre'||k==='gel'||k==='belier'){cdHostCast(G,k,h.x,h.z,{r:h.ry,rad:5,t:4});if(k==='belier')cdAoe(G,h.x+Math.sin(h.ry)*1.5,h.z+Math.cos(h.ry)*1.5,2.4,2.5);cdVfxL(k==='gel'?'ice':k==='leurre'?'decoy':'boom',h.x,h.z)}
  else if(k==='fleches'){cdAoe(G,tx,tz,3,3,0xffe07a);cdVfxL('arrows',tx,tz)}
  else if(k==='perce'){let b=null;for(const m of G.mon)if(!m.dead&&(m.rx-h.x)**2+(m.rz-h.z)**2<100&&(!b||(m.max||1)>(b.max||1)))b=m;if(b){const d=cdHeroDmg(G)*8;cdProj(G,h.x,h.z,b.rx,b.rz,0xfff0a0,()=>{cdDeal(G,b,d);cdPop(b.rx,b.rz,fmt(Math.round(d)),'crit');cdBurst(G,b.rx,1,b.rz,0xfff0a0,14,4)},2)}}
  else if(k==='bombe'){cdAoe(G,tx,tz,3.5,6);cdVfxL('boom',tx,tz)}
  else if(k==='sort'){cdAoe(G,h.x,h.z,3.8,4,0xb07cff);cdVfxL('arcane',h.x,h.z)}}
function cdClass(j){const G=CG;if(!G||G.over)return;const s=G.cls[j],h=cdMine(G);if(!s||!h||h.down||G.ccd[j]>0||G.stun>0)return;G.ccd[j]=s.cd;sfx('skill');vib(12);
  const tg=cdTgt(G,h.x,h.z,9),tx=tg?tg.rx:h.x+Math.sin(h.ry)*3,tz=tg?tg.rz:h.z+Math.cos(h.ry)*3,hd=()=>cdHeroDmg(G);cdSay(s.n+' !','good');
  if(s.k==='charge'){const m=cdTgt(G,h.x,h.z,8);if(!m){G.ccd[j]=1;return}const d=Math.hypot(m.rx-h.x,m.rz-h.z),nx=m.rx-(m.rx-h.x)/d*1,nz=m.rz-(m.rz-h.z)/d*1;cdTrail(G,h.x,h.z,nx,nz,0xffb060);if(cdWalk(nx,nz,G)){h.x=nx;h.z=nz}h.ry=Math.atan2(m.rx-h.x,m.rz-h.z);const dd=hd()*2.5;cdDeal(G,m,dd);cdPop(m.rx,m.rz,fmt(Math.round(dd)),'crit');cdHostCast(G,'stunm',m.rx,m.rz,{mid:m.id,t:1.5});cdBurst(G,m.rx,1,m.rz,0xffb060,12,4);h.atkT=.35}
  else if(s.k==='tourb'){cdAoe(G,h.x,h.z,2.9,2.6,0xffd0a0);G.spin=.5;cdVfxL('whirl',h.x,h.z)}
  else if(s.k==='cri'){if(G.net)lvCast(G.net,'fx',{k:'cri',id:cdId()});cdTeamFx('cri',cdId())}
  else if(s.k==='feu'){if(!tg){G.ccd[j]=.5;return}const d=hd()*5;cdProj(G,h.x,h.z,tg.rx,tg.rz,0xff7a2e,()=>{cdDeal(G,tg,d);cdPop(tg.rx,tg.rz,fmt(Math.round(d)),'crit');cdBurst(G,tg.rx,1,tg.rz,0xff7a2e,18,4);G.dots.push({m:tg,t:3,d:hd()*.6});G.r.impact.intensity=3;G.r.impact.position.set(tg.rx,1.2,tg.rz)},1.6);if(G.net)lvCast(G.net,'vfx',{k:'pf',x:+h.x.toFixed(1),z:+h.z.toFixed(1),x2:+tg.rx.toFixed(1),z2:+tg.rz.toFixed(1)});h.atkT=.4}
  else if(s.k==='nova'){cdAoe(G,h.x,h.z,4,1.5,0x9fe0ff);cdHostCast(G,'gel',h.x,h.z,{rad:4,t:3});cdVfxL('ice',h.x,h.z)}
  else if(s.k==='meteor'){for(let q=0;q<3;q++)setTimeout(()=>{if(CG!==G||G.over)return;const mx=tx+(Math.random()-.5)*2,mz=tz+(Math.random()-.5)*2;cdVfxL('meteor',mx,mz);setTimeout(()=>{if(CG===G){cdAoe(G,mx,mz,2.5,2.8,0xff5b2e)}},380)},q*420)}
  else if(s.k==='multi'){const ts=G.mon.filter(m=>!m.dead&&(m.rx-h.x)**2+(m.rz-h.z)**2<64).sort((a,b)=>((a.rx-h.x)**2+(a.rz-h.z)**2)-((b.rx-h.x)**2+(b.rz-h.z)**2)).slice(0,3);for(const m of ts){const d=hd()*2.2;cdProj(G,h.x,h.z,m.rx,m.rz,0xffe07a,()=>{cdDeal(G,m,d);cdPop(m.rx,m.rz,fmt(Math.round(d)),'crit');cdBurst(G,m.rx,1,m.rz,0xffe07a,6,3)})}h.atkT=.4}
  else if(s.k==='piege'){cdHostCast(G,'gel',tx,tz,{rad:2.6,t:4});cdVfxL('ice',tx,tz)}
  else if(s.k==='volee'){cdVfxL('arrows',tx,tz);setTimeout(()=>{if(CG===G)cdAoe(G,tx,tz,3.2,4,0xffe07a)},300)}
  else if(s.k==='frappe'){const m=cdTgt(G,h.x,h.z,h.rng+.8);if(!m){G.ccd[j]=.5;return}const d=hd()*4.5;cdDeal(G,m,d);cdHostCast(G,'stunm',m.rx,m.rz,{mid:m.id,t:.6});cdPop(m.rx,m.rz,fmt(Math.round(d)),'crit');cdSwing(G,h,0xffd23f,1.5);cdBurst(G,m.rx,1,m.rz,0xffd23f,16,4);h.atkT=.4;G.r.impact.intensity=2.5;G.r.impact.position.set(m.rx,1.2,m.rz)}
  else if(s.k==='egide'){G.buf.ab=6;G.abs=h.max*.3;cdVfxL('shield',h.x,h.z)}
  else if(s.k==='lumiere'){if(G.net)lvCast(G.net,'fx',{k:'lumiere',id:cdId()});cdTeamFx('lumiere',cdId())}}
function cdVfxL(k,x,z){cdVfx(k,x,z);const G=CG;if(G&&G.net)lvCast(G.net,'vfx',{k,x:+x.toFixed(1),z:+z.toFixed(1)})}
function cdTeamFx(k,by){const G=CG;if(!G)return;const h=cdMine(G);
  if(k==='rage')G.buf.dmg=Math.max(G.buf.dmg,8);else if(k==='hate')G.buf.spd=Math.max(G.buf.spd,8);else if(k==='bouclier')G.buf.shd=Math.max(G.buf.shd,10);else if(k==='cri')G.buf.cri=Math.max(G.buf.cri,10);
  else if((k==='soin'||k==='mythe'||k==='lumiere')&&h&&!h.down){h.hp=Math.min(h.max,h.hp+h.max*(k==='mythe'?.5:k==='lumiere'?.25:.4))}
  if(k==='mythe')G.buf.dmg=Math.max(G.buf.dmg,10);
  const who=G.heroes[by],nm=(CDSP[k]||CDSP2[k]||{n:k}).n;if(by!==cdId()&&who)cdSay(`${who.n} : ${nm} !`,'good');if(h)cdVfx(k==='soin'||k==='mythe'||k==='lumiere'?'heal':k==='bouclier'?'shield':'buff',h.x,h.z)}
/* host: spells that change the monsters (freeze, stun, decoy, knock back) */
function cdCastHost(G,k,x,z,by,ry,rad,mid,t){const ic=m=>{if(m.cast){m.cast=null;const n=(G.heroes[by]||{}).n||'';if(G.net)lvCast(G.net,'intr',{n});cdIntr(n)}};
  if(k==='gel'){const R2=(rad||5)**2;for(const m of G.mon)if(!m.dead&&(m.x-x)**2+(m.z-z)**2<R2){m.fz=Math.max(m.fz,Math.min(5,t||4)*(CDMON[m.ty].boss?.5:1));ic(m)}}
  else if(k==='stunm'){const m=G.mon.find(q=>q.id===mid);if(m&&!m.dead){m.fz=Math.max(m.fz,Math.min(2,t||1.5)*(CDMON[m.ty].boss?.5:1));ic(m)}}
  else if(k==='leurre')G.decoy={x,z,t:6};
  else if(k==='belier'){const dx=Math.sin(ry||0),dz=Math.cos(ry||0);for(const m of G.mon)if(!m.dead&&(m.x-x)**2+(m.z-z)**2<12){const nx=m.x+dx*2.5,nz=m.z+dz*2.5;if(cdWalk(nx,nz,G)){m.x=nx;m.z=nz}}}}
function cdAllyVis(G){for(const a of G.allies)if(!a.vis&&!a.ld){a.ld=1;loadChar('Knight').then(g=>{if(CG!==G||a.t<=0){freeObj(g.scene);return}g.scene.scale.setScalar(.42);raidTint(g.scene,[.8,1,1.6]);G.r.sc.add(g.scene);const mx=new G.r.T.AnimationMixer(g.scene),acts={};for(const c of g.animations)acts[c.name]=mx.clipAction(c);a.vis={o:g.scene,mx,acts,cur:null};cdAnim(a.vis,'Idle')}).catch(()=>{})}}
/* ===== effects: glowing particles, projectiles with trails, ground runes, weapon swings ===== */
function cdSpr(G,col,sz,op){const T=G.r.T,s=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op??1}));s.scale.setScalar(sz);G.r.sc.add(s);return s}
function cdBurst(G,x,y,z,col,n,sp){if(!G.r||G.fx.length>220)return;if(G.r.lite)n=Math.ceil(n/2);for(let i=0;i<n;i++){const s=cdSpr(G,col,.22+Math.random()*.2);s.position.set(x,y,z);const a=Math.random()*Math.PI*2,u=Math.random()*1.5+.5;
  G.fx.push({o:s,t:0,d:.35+Math.random()*.3,v:[Math.cos(a)*sp*(.4+Math.random()*.6),u*sp*.6,Math.sin(a)*sp*(.4+Math.random()*.6)],g:1})}}
function cdProj(G,x0,z0,x1,z1,col,hit,sz){if(!G.r){hit&&hit();return}const s=cdSpr(G,col,.55*(sz||1));s.position.set(x0,1,z0);const d=Math.hypot(x1-x0,z1-z0);G.fx.push({o:s,t:0,d:Math.max(.12,d/16),pj:[x0,z0,x1,z1],col,hit,tr:0})}
function cdTrail(G,x0,z0,x1,z1,col){for(let i=0;i<8;i++){const k=i/7,s=cdSpr(G,col,.5,.7);s.position.set(x0+(x1-x0)*k,.7,z0+(z1-z0)*k);G.fx.push({o:s,t:-i*.02,d:.4,fade:1})}}
function cdSwing(G,h,col,big){if(!G.r)return;const T=G.r.T,m=new T.Mesh(new T.TorusGeometry(.95*(big||1),.06,6,24,Math.PI*.9),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false}));
  m.position.set(h.x,.9,h.z);m.rotation.set(Math.PI/2,0,-h.ry+Math.PI*.05);G.r.sc.add(m);G.fx.push({o:m,t:0,d:.2,sw:1,s:.4})}
function cdRing(G,x,z,col,s,d,y){const T=G.r.T,m=new T.Mesh(new T.RingGeometry(.3,.55,40),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.position.set(x,y||.08,z);G.r.sc.add(m);G.fx.push({o:m,t:0,d,s})}
function cdVfx(k,x,z,x2,z2,c){const G=CG;if(!G||!G.r)return;
  if(k==='pj'||k==='pf'){if(isFinite(x2))cdProj(G,x,z,x2,z2,k==='pf'?0xff7a2e:(+c||0xffe07a),()=>cdBurst(G,x2,1,z2,k==='pf'?0xff7a2e:(+c||0xffe07a),k==='pf'?14:5,3),k==='pf'?1.6:1);return}
  const col={heal:0x7cff9a,shield:0x9ff4ff,buff:0xffd23f,boom:0xff7a2e,ice:0x9fe0ff,arrows:0xffe07a,decoy:0xff5bb8,holy:0xfff0a0,arcane:0xb07cff,whirl:0xffd0a0,meteor:0xff5b2e}[k]||0xffffff;
  if(k==='meteor'){const s=cdSpr(G,col,1.1);s.position.set(x+3,9,z-2);G.fx.push({o:s,t:0,d:.38,pj3:[x+3,9,z-2,x,0,z],col,hit:()=>{cdBurst(G,x,.4,z,col,20,5);cdRing(G,x,z,col,7,.5);G.r.impact.intensity=4;G.r.impact.position.set(x,1,z);sfx('boom')}});return}
  cdRing(G,x,z,col,k==='boom'||k==='arrows'?7:k==='ice'?9:k==='whirl'?6:4,k==='boom'?.5:.7);
  if(k==='heal'||k==='holy'||k==='shield'||k==='buff'){for(let i=0;i<14;i++){const s=cdSpr(G,col,.3);const a=i/14*Math.PI*2;s.position.set(x+Math.cos(a)*.7,.2,z+Math.sin(a)*.7);G.fx.push({o:s,t:-i*.02,d:.9,v:[0,2.2,0],fade:1})}}
  else if(k==='arrows'){for(let i=0;i<14;i++){const ax=x+(Math.random()-.5)*5,az=z+(Math.random()-.5)*5,s=cdSpr(G,col,.3);s.position.set(ax,6,az);G.fx.push({o:s,t:-Math.random()*.3,d:.35,v:[0,-17,0],fade:1})}}
  else cdBurst(G,x,.6,z,col,k==='boom'?24:k==='ice'?18:12,k==='boom'?6:4);
  if(k==='boom'){sfx('boom');G.r.impact.intensity=4;G.r.impact.position.set(x,1,z)}else if(k==='ice')sfx('weak')}
/* boss and champion: red runes on the ground before a heavy slam; step out of them */
/* boss tiers: Standard = 1 phase; Héroïque = shield transition at 60 % (kill the 4 guards) then phase 2; Mythique = phase 3 at 30 %.
   Phase mechanics by boss: runes to stand on (forced placement), an anvil mark to carry away from the group */
function cdBossPh(G,m,dt){const D=CDDIF.indexOf(G.dif),f=m.hp/m.max;m.ph=m.ph||1;
  if(D>=1&&m.ph===1&&f<.6){m.ph=2;m.inv=1;m.cast=null;cdSayAll(G,cdBossN(G)+' est invulnérable : tuez ses 4 gardes !','bad');sfx('boss');
    for(let k=0;k<4;k++){const a=k*1.57+.4,mm={id:G.mid++,ty:cdMi(G,k),grd:1,room:m.room,x:m.x+Math.cos(a)*3,z:m.z+Math.sin(a)*3,hp:m.max*.07,max:m.max*.07,dmg:m.dmg*.4,cd:1.5,fz:0,dead:false,sl:0};mm.rx=mm.x;mm.rz=mm.z;if(!cdWalk(mm.x,mm.z,G)){mm.x=m.x;mm.z=m.z;mm.rx=mm.x;mm.rz=mm.z}G.mon.push(mm);cdMonVis(G,mm)}}
  if(m.inv){m.fz=0;if(!G.mon.some(q=>q.grd&&!q.dead)){m.inv=0;m.castT=2.5;m.mechT=5;cdSayAll(G,'Le bouclier se brise ! Phase 2','good')}return}
  if(D>=2&&m.ph===2&&f<.3){m.ph=3;m.mechT=1.5;cdSayAll(G,cdBossN(G)+' se déchaîne !','bad');sfx('boss')}
  if(m.ph>=2){m.mechT=(m.mechT??5)-dt;if(m.mechT<=0){m.mechT=m.ph===3?9:13;cdBossMech(G,m)}}}
function cdBossMech(G,m){const hs=Object.values(G.heroes).filter(h=>!h.down);if(!hs.length)return;const forge=/Forge/.test(G.th.n),ice=/glac/i.test(G.th.n);
  if(forge||(!ice&&m.ph===2&&Math.random()<.5)){const h=hs[Math.floor(Math.random()*hs.length)];cdTeleAdd(G,{k:3,fo:h.id,x:h.x,z:h.z,r:2.4,d:4,dmg:m.dmg*3.2});cdSayAll(G,`Enclume sur ${h.n} : écarte-toi du groupe !`,'bad');return}
  const grp=G.tid;for(let k=0,t=0;k<3&&t<40;t++){const a=Math.random()*6.28,rr=2.5+Math.random()*3.5,x=m.x+Math.cos(a)*rr,z=m.z+Math.sin(a)*rr;if(cdRoomAt(G,x,z,0)!==m.room||!cdWalk(x,z,G))continue;cdTeleAdd(G,{k:2,grp,x,z,r:1.4,d:4.5,dmg:m.dmg*4});k++}
  cdSayAll(G,(ice?'Blizzard':'Souffle des morts')+' : placez-vous sur les runes vertes !','bad')}
function cdTeleVis(G,tl){if(!G.r)return;const T=G.r.T,g=new T.Group(),o=new T.Mesh(new T.RingGeometry(tl.r*.92,tl.r,48),new T.MeshBasicMaterial({color:[0xff2a1a,0x8a0020,0x4dff88,0xffa020][tl.k|0],transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));
  const f=new T.Mesh(new T.CircleGeometry(tl.r,48),new T.MeshBasicMaterial({color:[0xff3b20,0x6a0018,0x2bd66a,0xff8a10][tl.k|0],transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));o.rotation.x=f.rotation.x=-Math.PI/2;g.add(o);g.add(f);g.position.set(tl.x,.1,tl.z);G.r.sc.add(g);tl.vis={g,f}}
function cdTeleBoom(G,tl){if(tl.vis){freeObj(tl.vis.g);tl.vis=null}if(!G.r)return;cdBurst(G,tl.x,.3,tl.z,0xff5b2e,22,6);cdRing(G,tl.x,tl.z,0xff5b2e,tl.r*2.2,.45);G.r.impact.intensity=4;G.r.impact.position.set(tl.x,1,tl.z);sfx('boom');shake()}
function cdCoin(G,x,z){if(!G.r||G.r.lite)return;for(let i=0;i<3;i++){const s=cdSpr(G,0xffd23f,.28);s.position.set(x,.6,z);G.coins.push({o:s,t:0,v:[(Math.random()-.5)*3,4+Math.random()*2,(Math.random()-.5)*3]})}}
function cdPop(x,z,txt,cls){const G=CG;if(!G)return;const el=document.createElement('div');el.className='cdnum '+(cls||'');el.textContent=txt;$('cdfx').appendChild(el);G.pops.push({el,x,z,t:0,dx:(Math.random()-.5)*16});if(G.pops.length>26){const p=G.pops.shift();p.el.remove()}}
function cdSay(t,c){const el=$('cdmsg');if(!el)return;el.textContent=t;el.className='on '+(c||'');clearTimeout(cdSay.t);cdSay.t=setTimeout(()=>{el.className=''},1800)}
function cdGhostAllies(G,dt){for(const h of Object.values(G.heroes)){if(h.me)continue;const L=h.gal||[],gv=h.gv=h.gv||[];
    while(gv.length>L.length){const g=gv.pop();if(g.vis)freeObj(g.vis.o);g.gone=1}
    while(gv.length<L.length){const g={x:L[gv.length][0],z:L[gv.length][1],vis:null};gv.push(g);loadChar('Knight').then(c=>{if(CG!==G||g.gone){freeObj(c.scene);return}c.scene.scale.setScalar(.42);raidTint(c.scene,[.8,1,1.6]);G.r.sc.add(c.scene);const mx=new G.r.T.AnimationMixer(c.scene),acts={};for(const k of c.animations)acts[k.name]=mx.clipAction(k);g.vis={o:c.scene,mx,acts,cur:null};cdAnim(g.vis,'Idle')}).catch(()=>{})}
    const k=Math.min(1,dt*20);
    L.forEach(([x,z,ry,mv,atk],i)=>{const g=gv[i];const px=x,pz=z;if(Math.hypot(px-g.x,pz-g.z)>4){g.x=px;g.z=pz}else{g.x+=(px-g.x)*k;g.z+=(pz-g.z)*k}
      if(!g.vis)return;g.vis.o.position.set(g.x,0,g.z);g.vis.o.rotation.y=ry||0;cdAnim(g.vis,atk?'1H_Melee_Attack_Chop':mv?'Walking_A':'Idle');g.vis.mx.update(dt)})}}
function cdDropHero(G,id){const h=G.heroes[id];if(!h)return;if(h.vis)freeObj(h.vis.o);for(const g of h.gv||[]){g.gone=1;if(g.vis)freeObj(g.vis.o)}h.gv=[];if(h.bar)h.bar.remove();delete G.heroes[id];cdSay(`${h.n} a quitté le donjon`,'bad')}
/* ===== host: monster brains, boss slams, rooms waking up ===== */
function cdHostStep(G,dt){const hs=Object.values(G.heroes).filter(h=>!h.down);if(G.decoy){G.decoy.t-=dt;if(G.decoy.t<=0)G.decoy=null}
  for(const h of hs){const ri=cdRoomAt(G,h.x,h.z,5.2);if(ri>=0){G.seen[ri]=1;if(!G.spawned[ri])cdRoomSpawn(G,ri)}else cdCorr(G,h);
    if(h.role==='tank'){h.tauntT=(h.tauntT??2)-dt;if(h.tauntT<=0){h.tauntT=6/cdFvM(G);let n=0;for(const m of G.mon)if(!m.dead&&(m.x-h.x)**2+(m.z-h.z)**2<36){m.tg2={id:h.id,t:4};n++;if(cdTal(h,'tank',0)&&!CDMON[m.ty].boss)m.fz=Math.max(m.fz,.5)}if(n&&cdTal(h,'tank',0))cdFv(3);if(n){if(h.me)cdVfx('shield',h.x,h.z);else if(G.net)lvCast(G.net,'vfx',{k:'shield',x:+h.x.toFixed(1),z:+h.z.toFixed(1)})}}}}
  for(const m of G.mon){if(m.dead)continue;const E=CDMON[m.ty];m.chg=0;if(m.fz>0){m.fz-=dt;continue}
    if(m.tg2){m.tg2.t-=dt;if(m.tg2.t<=0)m.tg2=null}const tt=m.tg2&&G.heroes[m.tg2.id];let tg=null,bd=1e9;if(tt&&!tt.down){tg=tt;bd=(tt.x-m.x)**2+(tt.z-m.z)**2}else if(G.decoy&&(G.decoy.x-m.x)**2+(G.decoy.z-m.z)**2<64)tg={x:G.decoy.x,z:G.decoy.z,decoy:1};else{let bt=-1;const ag=m.ag>0;if(ag)m.ag-=dt;for(const h of hs){const d=(h.x-m.x)**2+(h.z-m.z)**2;if(d>=(ag?24*24:14*14)||(!ag&&cdRoomAt(G,h.x,h.z,7)!==m.room))continue;const th=(m.thr&&m.thr[h.id]||0)+(h.c==='guerrier'?1:0)-d*.01;if(th>bt){bt=th;bd=d;tg=h}}}
    for(const a of G.allies)if(a.t>0){const d=(a.x-m.x)**2+(a.z-m.z)**2;if(d<bd&&d<4){bd=d;tg={x:a.x,z:a.z,ally:a}}}
    m.mv=false;if(!tg)continue;if(!tg.decoy&&!tg.ally)m.ag=8;const dx=tg.x-m.x,dz=tg.z-m.z,d=Math.hypot(dx,dz);m.ry=Math.atan2(dx,dz);
    /* slam: the boss (and the side-room champion) marks the ground under a hero, then strikes */
    if(m.sl&&!tg.decoy&&!tg.ally){m.slT=(m.slT??m.sl)-dt;if(m.slT<=0){m.slT=m.sl*(m.hp<m.max*.3?.65:1);const r=E.boss?2.8:2.1;G.tele.push({id:G.tid++,x:tg.x,z:tg.z,r,t:0,d:1.6,dmg:m.dmg*2.6});cdTeleVis(G,G.tele[G.tele.length-1]);m.chg=1}}
    if(m.af==='fonce'&&!tg.decoy&&!tg.ally){if(m.dsh>0){m.dsh-=dt;const s=10*dt,nx=m.x+m.dsx*s,nz=m.z+m.dsz*s;if(cdWalk(nx,nz,G,cdHit(m.x,m.z,G))){m.x=nx;m.z=nz}else m.dsh=0;m.chg=1;m.mv=true;
        if(!m.dhit&&(tg.x-m.x)**2+(tg.z-m.z)**2<1.6){m.dhit=1;if(tg.id===cdId())cdHurt(m.dmg*1.6,m.id);else if(G.net)lvCast(G.net,'hit',{to:tg.id,d:Math.round(m.dmg*1.6),m:m.id})}continue}
      if(m.cw>0){m.cw-=dt;if(m.cw<=0){const l=Math.hypot(dx,dz)||1;m.dsx=dx/l;m.dsz=dz/l;m.dsh=.5;m.dhit=0}continue}
      m.chT=(m.chT??3)-dt;if(m.chT<=0&&d>2.6&&d<9){m.chT=5.5;m.cw=.55;continue}}
    if(E.boss)cdBossPh(G,m,dt);
    /* 1.48: each boss has its own signature attack, at every difficulty */
    if(E.boss&&m.dash){m.dash.t-=dt;if(m.dash.t<=0){if(cdWalk(m.dash.x,m.dash.z,G)){m.x=m.dash.x;m.z=m.dash.z}m.dash=null;m.chg=1}else continue}
    if(E.boss&&!m.inv&&!m.cast&&typeof cdBossSig==='function'){m.sigT=(m.sigT??7)-dt;if(m.sigT<=0){m.sigT=m.ph>1?9:12;try{cdBossSig(G,m,hs)}catch(e){console.error(e)}}}
    if(E.boss&&!m.sum&&G.dif===CDDIF[0]&&m.hp<m.max*.5){m.sum=1;cdSay(cdBossN(G)+' appelle ses gardes !','bad');for(let k=0;k<3;k++){const a=k*2.1,mm={id:G.mid++,ty:G.th.mi?cdMi(G,k):k?'min':'mag',room:m.room,x:m.x+Math.cos(a)*2.5,z:m.z+Math.sin(a)*2.5,hp:m.max*.08,max:m.max*.08,dmg:m.dmg*.45,cd:1.5,fz:0,dead:false,sl:0};mm.rx=mm.x;mm.rz=mm.z;if(cdWalk(mm.x,mm.z,G)){G.mon.push(mm);cdMonVis(G,mm)}}}
    const sp=E.sp*1.25*(E.boss&&m.hp<m.max*.25?1.35:1);
    if(d>E.rng*.9){let ax=dx,az=dz;/* chasing a hero out of the room: line up with the doorway first, so the monster does not rub against the wall */
      if(m.ag>0&&!tg.decoy&&!tg.ally&&G.map.rooms[m.room]&&cdRoomAt(G,tg.x,tg.z,5.5)!==m.room){const o=G.map.rooms[m.room],cx=cdRX(o),cz=cdRZ(o);if(cdRoomAt(G,m.x,m.z,5.5)===m.room){if(Math.abs(tg.x-cx)>=Math.abs(tg.z-cz)){if(Math.abs(m.z-cz)>.6){ax=Math.sign(tg.x-m.x)*.6;az=cz-m.z}}else if(Math.abs(m.x-cx)>.6){ax=cx-m.x;az=Math.sign(tg.z-m.z)*.6}}}
      const al=Math.hypot(ax,az)||1,s=sp*dt/al,nx=m.x+ax*s,nz=m.z+az*s;const ig=cdHit(m.x,m.z,G);if(cdWalk(nx,nz,G,ig)){m.x=nx;m.z=nz}else if(cdWalk(nx,m.z,G,ig))m.x=nx;else if(cdWalk(m.x,nz,G,ig))m.z=nz;else{const a=Math.random()*6.28,sx=m.x+Math.cos(a)*.15,sz=m.z+Math.sin(a)*.15;if(cdWalk(sx,sz,G,ig)){m.x=sx;m.z=sz}}m.mv=true}
    if((E.boss||m.el)&&!m.inv){if(m.cast){m.cast.t+=dt;if(m.cast.t>=m.cast.d){const c=m.cast;m.cast=null;
        if(c.k==='march'){m.hp=Math.min(m.max,m.hp+m.max*.12);cdSay(G.th.bn?cdBossN(G)+' se soigne !':'Marche des morts : le Roi se soigne !','bad');for(let k=0;k<2;k++){const mm={id:G.mid++,ty:G.th.mi?cdMi(G,k):'min',room:m.room,x:m.x+(k?2:-2),z:m.z+1.5,hp:m.max*.06,max:m.max*.06,dmg:m.dmg*.4,cd:1.5,fz:0,dead:false,sl:0};mm.rx=mm.x;mm.rz=mm.z;if(cdWalk(mm.x,mm.z,G)){G.mon.push(mm);cdMonVis(G,mm)}}}
        else{cdSay('Hurlement !','bad');cdVfx('boom',m.x,m.z);for(const h of Object.values(G.heroes))if(!h.down&&(h.x-m.x)**2+(h.z-m.z)**2<42){if(h.me)cdHurt(m.dmg*3.5,m.id,1);else if(G.net)lvCast(G.net,'hit',{to:h.id,d:Math.round(m.dmg*3.5),k:1})}}}
        continue}
      m.castT=(m.castT??(E.boss?9:7))-dt;if(m.castT<=0){m.castT=E.boss?13:11;m.cast={k:E.boss?'march':'howl',t:0,d:E.boss?2.8:2.2};cdSay((E.boss?(G.th.bn?cdBossN(G)+' se prépare':'Le Roi incante'):'Le champion incante')+' : interromps-le !','bad');sfx('boss')}}
    m.cd-=dt;if(!(m.wu>0)&&d<=E.rng&&m.cd<=0){m.cd=E.boss?1.6:1.3+Math.random()*.4;m.wu=E.boss?.6:.42}if(m.wu>0){m.wu-=dt;if(m.wu>0)continue;m.wu=0;if(d>E.rng*1.35)continue;m.atk=1;if(tg.decoy||tg.ally)continue;const dmg=m.dmg*(.85+Math.random()*.3);
      if(E.bolt)cdProj(G,m.x,m.z,tg.x,tg.z,E.bolt,null);if(tg.id===cdId())setTimeout(()=>cdHurt(dmg,m.id),E.bolt?250:120);else if(G.net)lvCast(G.net,'hit',{to:tg.id,d:Math.round(dmg),m:m.id})}}
  if(G.af.has('volc')){G.volT=(G.volT??8)-dt;if(G.volT<=0){G.volT=7+Math.random()*3;for(const h of hs){const ri=cdRoomAt(G,h.x,h.z,5.5);if(ri<0||G.clr[ri])continue;const tl={id:G.tid++,x:h.x,z:h.z,r:1.6,t:0,d:1.6,dmg:h.max*.18};G.tele.push(tl);cdTeleVis(G,tl)}}}
  const hit=(h,d)=>{if(h.me)cdHurt(d,0,1);else if(G.net)lvCast(G.net,'hit',{to:h.id,d:Math.round(d),k:1})},inR=(h,t)=>(h.x-t.x)**2+(h.z-t.z)**2<t.r*t.r;
  for(let i=G.tele.length-1;i>=0;i--){const tl=G.tele[i];tl.t+=dt;
    if(tl.k===1){for(const m of G.mon)if(!m.dead&&!CDMON[m.ty].boss&&inR(m,tl))m.hp=Math.min(m.max,m.hp+m.max*.05*dt)}
    if(tl.k===3&&tl.t<tl.d-.7){const h=G.heroes[tl.fo];if(h&&!h.down){tl.x=h.x;tl.z=h.z;if(tl.vis)tl.vis.g.position.set(tl.x,.1,tl.z)}}
    if(tl.t>=tl.d){const hs=Object.values(G.heroes).filter(h=>!h.down);
      if(tl.k===2){if(!G.runeDone[tl.grp]){G.runeDone[tl.grp]=1;const rs=G.tele.filter(q=>q.grp===tl.grp);for(const h of hs)if(!rs.some(q=>inR(h,q)))hit(h,tl.dmg)}}
      else if(tl.k===3){const ins=hs.filter(h=>inR(h,tl));if(ins.length>1)for(const h of ins)hit(h,tl.dmg);else for(const h of ins)hit(h,tl.dmg*.35)}
      else if(!tl.k)for(const h of hs)if(inR(h,tl))hit(h,tl.dmg);
      tl.done=1;if(tl.k===1){if(tl.vis){freeObj(tl.vis.g);tl.vis=null}}else cdTeleBoom(G,tl);G.tele.splice(i,1)}}
  const L=G.mon.filter(m=>!m.dead);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),mn=CDMON[a.ty].boss||CDMON[b.ty].boss?1.4:.8;if(d<mn&&d>.001){const p=(mn-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p}}
  if(G.trp)cdTrapMon(G);
  if(G.spk)for(const sp of G.spk){const ph=(G.t+sp.ph)%3.6,cyc=Math.floor((G.t+sp.ph)/3.6);if(ph<=2.9)continue;for(const m of G.mon)if(!m.dead&&(sp.x-m.x)**2+(sp.z-m.z)**2<1.1&&m.spk!==cyc+sp.x){m.spk=cyc+sp.x;cdDmgMon(G,m.id,m.max*.1,'')}}
  for(const i in G.spawned)cdRoomCheck(G,+i);
  if(!hs.length&&(G.n>1||G.selfRev<=0)){if(G.net)lvCast(G.net,'end',{win:0});cdEnd(false,'Toute l\'équipe est tombée…')}}
/* quality guard: below ~40 images a second for 2 s the sharpness steps down (never under 1), then shadows go;
   after 6 s of easy frames it steps back up. Nothing is capped: a 120/144 Hz screen gets all its frames. */
/* steps, from the cheapest loss to the most visible: sharpness down to 1, shadows off, 2 torch lights instead of 4,
   then the image drawn smaller and stretched (down to 60 %). Each step waits 1.5 s of slow frames; 6 s of easy frames climb back one step. */
/* a browser drawing without the graphics card (hardware acceleration off, or a blocked driver) cannot reach 60: say it once */
let GPUW=0;function gpuSoft(R){if(GPUW||navigator.webdriver)return;try{const gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),n=x?String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';
  if(/swiftshader|llvmpipe|software|microsoft basic/i.test(n)){GPUW=1;showModal(`<h2>Carte graphique non utilisée</h2><p>Ton navigateur dessine le jeu sans la carte graphique, donc la 3D ne peut pas être fluide.</p><p class="note">Dans Chrome : Paramètres → Système → active « Utiliser l'accélération graphique si disponible », puis relance Chrome.</p><button class="big" data-close>Compris</button>`)}}catch(e){}}
function cdQuality(G,raw){const q=G.q,r=G.r;if(!q||!r||!r.R)return;q.ema=q.ema*.9+Math.min(.1,raw)*.1;q.st=q.st||0;
  if(q.ema>1/45){q.lo+=raw;q.hi=0}else if(q.ema<1/57){q.hi+=raw;q.lo=0}else q.lo=q.hi=0;
  const mat=()=>r.sc.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});
  const tor=n=>{(r.torch||[]).forEach((L,i)=>{L.visible=i<n});mat()};
  if(q.lo>1.5){q.lo=0;
    if(q.pr>1){q.pr=Math.max(1,q.pr-.25);r.R.setPixelRatio(q.pr)}
    else if(r.R.shadowMap.enabled){q.nosh=1;r.R.shadowMap.enabled=false;mat()}
    else if(!q.t2){q.t2=1;tor(2)}
    else if(q.pr>.6){q.pr=Math.max(.6,+(q.pr-.1).toFixed(2));r.R.setPixelRatio(q.pr)}}
  else if(q.hi>6){q.hi=0;
    if(q.pr<1){q.pr=Math.min(1,+(q.pr+.1).toFixed(2));r.R.setPixelRatio(q.pr)}
    else if(q.t2){q.t2=0;tor(9)}
    else if(q.nosh&&!q.lite){q.nosh=0;r.R.shadowMap.enabled=true;r.R.shadowMap.needsUpdate=true;mat()}
    else if(q.pr<q.prMax){q.pr=Math.min(q.prMax,q.pr+.25);r.R.setPixelRatio(q.pr)}}}
function cdLoop(now){const G=CG;if(!G||G.over)return;/* 1.47.5 (phone heat): never more than 60 images a second, even on 120 Hz screens */if(now-(G.lf||0)<14){requestAnimationFrame(cdLoop);return}G.lf=now;const raw=(now-G.last)/1000;if(G.slo>0)G.slo-=raw;const dt=Math.min(.05,raw)*(G.slo>0?.35:1);G.last=now;if(raw<.5)cdQuality(G,raw);G.t+=dt;const me=cdMine(G);G.stun=Math.max(0,(G.stun||0)-dt);
  if(me&&!me.down&&G.dashT>0){G.dashT-=dt;const s=15*dt,nx=me.x+G.dashX*s,nz=me.z+G.dashZ*s,ig=cdHit(me.x,me.z,G);if(cdWalk(nx,nz,G,ig)){me.x=nx;me.z=nz}else if(cdWalk(nx,me.z,G,ig))me.x=nx;else if(cdWalk(me.x,nz,G,ig))me.z=nz;else G.dashT=0}
  if(G.dashCd>0)G.dashCd-=dt;if(G.slowT>0)G.slowT-=dt;if(G.cmb&&G.t-G.cmbT>1){G.cmb=0;cdComboUi(G)}
  if(me&&!me.down&&!(G.dashT>0)){let ix=0,iz=0;if(G.joy){ix=G.joy.x;iz=G.joy.y}const K=G.keys;if(K.l)ix-=1;if(K.r)ix+=1;if(K.u)iz-=1;if(K.d)iz+=1;const il=Math.hypot(ix,iz);
    me.mv=il>.15;if(me.mv){G.calm=!G.mon.some(m=>!m.dead&&(m.rx-me.x)**2+(m.rz-me.z)**2<144);const sp=3.9*(G.buf.spd>0?1.4:1)*(G.calm?1.2:1)*(G.slowT>0?.6:1)*(1+(me.ps||0)*.5)*Math.min(1,il)*dt;if(G.calm&&G.r&&Math.random()<dt*6)cdBurst(G,me.x,.12,me.z,0xd8c8a8,1,1);ix/=Math.max(1,il);iz/=Math.max(1,il);const nx=me.x+ix*sp,nz=me.z+iz*sp;
      const ig=cdHit(me.x,me.z,G);if(cdWalk(nx,nz,G,ig)){me.x=nx;me.z=nz}else if(cdWalk(nx,me.z,G,ig))me.x=nx;else if(cdWalk(me.x,nz,G,ig))me.z=nz;me.ry=Math.atan2(ix,iz)}
    if(!G.mon.some(m=>!m.dead&&(m.rx-me.x)**2+(m.rz-me.z)**2<144)&&me.hp<me.max){me.hp=Math.min(me.max,me.hp+me.max*.06*dt);G.ooc=1}else G.ooc=0;
    me.atkCd-=dt*(G.buf.spd>0?1.5:1);if(me.atkCd<=0){const m=cdTgt(G,me.x,me.z,me.rng);if(m){me.atkCd=(me.c==='guerrier'?.62:.75)/(1+.05*(G.frz&&G.frz.t>G.t?G.frz.n:0));cdStrike(G,false);
      if(me.role==='dps'){if(cdTal(me,'dps',0))m.mk=G.t+4;if(cdTal(me,'dps',1)&&(G.host?m.hp/m.max:(m.hpF??1))<.2){const dx=cdHeroDmg(G);cdDeal(G,m,dx);cdPop(m.rx,m.rz,'Exécution '+fmt(Math.round(dx)),'crit')}
        if(cdTal(me,'dps',2)&&!(G.csT>G.t)&&(m.cast||m.cp)){G.csT=G.t+20;cdHostCast(G,'stunm',m.rx,m.rz,{mid:m.id,t:.3})}if(cdTal(me,'dps',3))G.frz={n:Math.min(5,(G.frz&&G.frz.t>G.t?G.frz.n:0)+1),t:G.t+6}}
      if(me.role==='dps'&&G.fv>=50){const m2=G.mon.find(q=>!q.dead&&q!==m&&(q.rx-me.x)**2+(q.rz-me.z)**2<(me.rng+1)**2);if(m2){const d2=cdHeroDmg(G)*.6;cdDeal(G,m2,d2);cdPop(m2.rx,m2.rz,fmt(Math.round(d2)),'al')}}}}
    if(me.role==='heal'){G.roleT-=dt;if(G.roleT<=0){G.roleT=3/cdFvM(G);const hs2=Object.values(G.heroes).filter(h=>!h.down&&(h.x-me.x)**2+(h.z-me.z)**2<81).map(h=>[h,h.me?h.hp/h.max:h.hpF]).filter(x=>x[1]<.98).sort((a,b)=>a[1]-b[1]).slice(0,(G.fv>=50?2:1)+(cdTal(me,'heal',0)?1:0));if(hs2.length&&cdTal(me,'heal',2)&&Math.random()<.3)cdFv(2);const eg=cdTal(me,'heal',1)?1:0,pu=cdTal(me,'heal',3)?1:0;
      for(const [h] of hs2){const f=.09*cdFvM(G);if(h.me){h.hp=Math.min(h.max,h.hp+h.max*f*(1-(G.nec||0)));if(eg)G.buf.shd=Math.max(G.buf.shd,1.2);if(pu)G.nec=0;cdPop(h.x,h.z,'+'+fmt(Math.round(h.max*f)),'heal')}else if(G.net)lvCast(G.net,'heal',{to:h.id,f:+f.toFixed(3),eg,pu});cdVfx('heal',h.x,h.z)}}}
    for(const [ri,c] of Object.entries(G.r&&G.r.chests||{}))if(c.visible&&!G.chest[ri]&&(c.position.x-me.x)**2+(c.position.z-me.z)**2<6.5){G.chest[ri]=1;G.lids=G.lids||[];{const lid=c.getObjectByName('chest_gold_lid');if(lid)G.lids.push({o:lid,t:0})}setTimeout(()=>{if(CG===G&&!G.over){if(G.map.rooms[ri]&&G.map.rooms[ri].t==='secret'){dgLoot(G,'secret');if(Math.random()<.5)dgLoot(G,'chest')}else if(Math.random()<.5)dgLoot(G,'chest');else cdSay('Le coffre ne contenait que des potions…','bad')}},450);G.e=G.em;me.hp=Math.min(me.max,me.hp+me.max*.3);G.loot++;G.pot=Math.min(5,G.pot+2);cdSay('Trésor : +2 potions, énergie pleine, butin bonus !','good');sfx('chest');cdBurst(G,c.position.x,1,c.position.z,0xffd23f,26,5)}}
  if(me&&!me.down&&G.trp)cdTrapMe(G,me,dt);
  if(me&&!me.down)cdSecNear(G,me);
  if(me&&!G.over)cdCoach(G,me,dt);
  if(me&&!me.down&&G.spk)for(const sp of G.spk){const ph=(G.t+sp.ph)%3.6,cyc=Math.floor((G.t+sp.ph)/3.6);if(ph>2.9&&(sp.x-me.x)**2+(sp.z-me.z)**2<1.1&&sp.cy.me!==cyc){sp.cy.me=cyc;cdHurt(me.max*.12,0,1);cdSay('Aïe, des piques !','bad');sfx('crit')}}
  G.potCd=Math.max(0,G.potCd-dt);if(me&&!me.down&&G.hot>0){G.hot-=dt;me.hp=Math.min(me.max,me.hp+me.max*.03*dt)}
  for(let i=G.orbs.length-1;i>=0;i--){const o=G.orbs[i];o.t+=dt;o.o.rotation.y+=dt*2;o.o.position.y=.2+Math.sin(o.t*3)*.08;o.g.material.opacity=.4+.2*Math.sin(o.t*4);
    if(me&&!me.down&&(o.x-me.x)**2+(o.z-me.z)**2<1){if(o.cor&&me.role!=='heal'){cdHurt(me.max*.12,0,0);cdSay('Potion corrompue !','bad')}else if(G.pot<5){G.pot++;cdSay(o.cor?'Potion purifiée : +1 potion':'+1 potion','good')}else{me.hp=Math.min(me.max,me.hp+me.max*.15);cdPop(me.x,me.z,'+'+fmt(Math.round(me.max*.15)),'heal')}sfx('coin');freeObj(o.o);freeObj(o.g);G.orbs.splice(i,1)}
    else if(o.t>40){freeObj(o.o);freeObj(o.g);G.orbs.splice(i,1)}}
  if(me&&!me.down&&me.hp<me.max*.4){G.hbT=(G.hbT||0)-dt;if(G.hbT<=0){G.hbT=me.hp<me.max*.2?.6:.9;cdBeat()}}
  if(me){const ri2=cdRoomAt(G,me.x,me.z,5.5);if(ri2>=0&&G.map.rooms[ri2].t==='boss')cdHorrorBoss()}
  for(const h of Object.values(G.heroes)){if(h.down&&!h._wd)G.deaths++;h._wd=h.down}
  if(G.nec>0){G.necT-=dt;if(G.necT<=0)G.nec=Math.max(0,G.nec-.15*dt)}
  if(me&&G.ooc)G.fv=Math.max(0,G.fv-2*dt);
  if(me&&!me.down)for(const tl of G.tele){if(tl.fvd)continue;const inside=(tl.x-me.x)**2+(tl.z-me.z)**2<tl.r*tl.r,k=tl.t/tl.d;if(inside&&k>.5)tl.wi=1;else if(!inside&&tl.wi&&k>.85){tl.fvd=1;cdFv(5,'(esquive)')}}
  if(me&&me.down){G.downT+=dt;let near=false;for(const h of Object.values(G.heroes))if(!h.me&&!h.down&&(h.x-me.x)**2+(h.z-me.z)**2<2.4)near=true;
    if(near)G.revT+=dt;const solo=G.n===1;if(G.revT>=2.5||(solo&&G.selfRev>0&&G.downT>6)){if(G.revT>=2.5)cdFv(10,'(relevé)');else G.selfRev--;me.down=false;me.hp=me.max*.4;cdSay('Tu te relèves !','good');sfx('claim');cdVfx('holy',me.x,me.z)}
    else if(solo&&G.selfRev<=0&&!G.net&&G.downT>1.5){cdEnd(false,'Ton héros est tombé…');return}}
  G.tapCd-=dt;G.e=Math.min(G.em,G.e+dt*.6);for(const k in G.buf)G.buf[k]=Math.max(0,G.buf[k]-dt);for(const j in G.cast)G.cast[j]=Math.max(0,G.cast[j]-dt);G.ccd=G.ccd.map(v=>Math.max(0,v-dt));G.spin=Math.max(0,(G.spin||0)-dt);
  for(let i=G.dots.length-1;i>=0;i--){const o=G.dots[i];o.t-=dt;o.a=(o.a||0)+o.d*dt;if(o.a>o.d*.5){cdDeal(G,o.m,o.a);cdPop(o.m.rx,o.m.rz,fmt(Math.round(o.a)),'burn');o.a=0}if(o.t<=0||o.m.dead)G.dots.splice(i,1)}
  for(const a of G.allies){if(a.t<=0)continue;a.t-=dt;const m=cdNear(G,a.x,a.z,9);if(m){const dx=m.rx-a.x,dz=m.rz-a.z,d=Math.hypot(dx,dz);a.ry=Math.atan2(dx,dz);if(d>1.2){a.x+=dx/d*3*dt;a.z+=dz/d*3*dt;a.mv=1}else{a.mv=0;a.cd-=dt;if(a.cd<=0){a.cd=1;const d2=cdHeroDmg(G)*.6;cdDeal(G,m,d2);cdPop(m.rx,m.rz,fmt(Math.round(d2)),'al');a.atk=.3}}}
    else if(me){const dx=me.x+1-a.x,dz=me.z+1-a.z,d=Math.hypot(dx,dz);a.mv=d>1;if(d>1){a.x+=dx/d*3*dt;a.z+=dz/d*3*dt;a.ry=Math.atan2(dx,dz)}}
    if(a.t<=0&&a.vis){freeObj(a.vis.o);a.vis=null}}
  if(G.host)cdHostStep(G,dt);if(G.over)return;
  if(G.net){G.pT-=dt;if(G.pT<=0&&me){const moved=Math.hypot(me.x-(G.lpx??me.x),me.z-(G.lpz??me.z))>.01;const el=Math.max(.03,G.t-(G.lpt??G.t-.1));const vx=moved?(me.x-G.lpx)/el:0,vz=moved?(me.z-G.lpz)/el:0;
    const myAl=G.allies.filter(a=>a.t>0);
    if(!moved&&!me.atkF&&!myAl.length&&G.t-(G.lpt??-9)<.4){G.pT=.066}else{
    G.pT=.066;G.lpx=me.x;G.lpz=me.z;G.lpt=G.t;G.pn=(G.pn||0)+1;lvCast(G.net,'p',{id:cdId(),n:G.pn,al:myAl.slice(0,6).map(a=>[+a.x.toFixed(2),+a.z.toFixed(2),+(a.ry||0).toFixed(2),a.mv?1:0,a.atk>0?1:0]),vx:+vx.toFixed(2),vz:+vz.toFixed(2),x:+me.x.toFixed(2),z:+me.z.toFixed(2),r:+me.ry.toFixed(2),h:+(me.hp/me.max).toFixed(3),dn:me.down?1:0,mv:me.mv?1:0,a:me.atkF?1:0,b:(G.buf.dmg>0?1:0)|(G.buf.shd>0||G.buf.ab>0?2:0)|(G.buf.spd>0?4:0)});me.atkF=0}}
    G.dqT-=dt;if(G.dqT<=0&&G.dq.length&&!G.host){G.dqT=.15;const agg={};for(const [id,d] of G.dq)agg[id]=(agg[id]||0)+d;G.dq=[];lvCast(G.net,'dmg',{id:cdId(),l:Object.entries(agg).map(([id,d])=>[+id,d])})}
    if(G.host){G.sT-=dt;if(G.sT<=0){G.sT=.1;lvCast(G.net,'s',{c:Object.keys(G.clr).map(Number),sp:Object.keys(G.spawned).map(Number),m:G.mon.filter(m=>!m.dead).map(m=>[m.id,m.ty,Math.round(m.x*10),Math.round(m.z*10),Math.round(m.hp/m.max*1000),(m.fz>0?1:0)|(m.atk?2:0)|(m.el?4:0)|(m.chg?8:0)|(m.inv?16:0)|(m.wu>0||m.cw>0?32:0)|(m.af?(m.af==='fonce'?64:m.af==='double'?128:256):0),m.cast?Math.round(m.cast.t/m.cast.d*100)+(m.cast.k==='march'?1000:0):0]),
        tl:G.tele.map(t=>[t.id,Math.round(t.x*10),Math.round(t.z*10),Math.round(t.r*10),Math.round(t.t*10),Math.round(t.d*10),t.k|0])});for(const m of G.mon)m.atk=0}
      const now2=Date.now();for(const h of Object.values(G.heroes))if(!h.me&&now2-h.seen>9000)cdDropHero(G,h.id)}
    else if(Date.now()-(G.seenH||Date.now())>9000&&G.t>10){cdEnd(false,'Connexion perdue avec le chef du groupe.');return}
    if(!G.host&&!G.seenH)G.seenH=Date.now();
    if(!G.host)for(const h of Object.values(G.heroes)){const ri=cdRoomAt(G,h.x,h.z,5.2);if(ri>=0)G.seen[ri]=1}}
  cdDraw(G,dt);requestAnimationFrame(cdLoop)}
function cdDraw(G,dt){const r=G.r;if(!r)return;const me=cdMine(G),T=r.T;if(G.lids)for(const l of G.lids)if(l.t<1){l.t=Math.min(1,l.t+dt*2.2);l.o.rotation.x=-1.9*(1-(1-l.t)**3)}
  for(const h of Object.values(G.heroes)){if(!h.me){/* 1.47.4: the ally is drawn where he is now (last position + speed × (time since it came + 0.08 s for the trip), at most 0.32 s ahead), not where he was */
    const age=h.rt?Math.min(.32,.08+(performance.now()-h.rt)/1000):0,px=h.tx+(h.mv?(h.vx||0)*age:0),pz=h.tz+(h.mv?(h.vz||0)*age:0),d=Math.hypot(px-h.x,pz-h.z);
    if(d>4){h.x=px;h.z=pz}else{const k=Math.min(1,dt*24);h.x+=(px-h.x)*k;h.z+=(pz-h.z)*k}}const v=h.vis;if(!v)continue;v.o.position.set(h.x,0,h.z);
    const spin=h.me&&G.spin>0;v.o.rotation.y=spin?v.o.rotation.y+dt*28:v.o.rotation.y+((h.ry-v.o.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*12);v.o.rotation.z=h.down?Math.PI/2:0;v.o.position.y=h.down?.3:0;if(h.me){if(G.dashT>0){G.rollA=(G.rollA||0)+dt*25;v.o.rotation.x=G.rollA;v.o.position.y=.35;if(Math.random()<.4)cdBurst(G,h.x,.15,h.z,0xd8c8a8,2,1.5)}else if(v.o.rotation.x){v.o.rotation.x=0}}
    h.atkT=Math.max(0,(h.atkT||0)-dt);cdAnim(v,h.down?'Idle':h.atkT>0&&v.atk?v.atk:h.mv?'Walking_A':'Idle');v.mx.update(dt*(G.buf.spd>0&&h.me?1.4:1)*(h.me&&G.calm&&h.mv?1.45:1));
    if(v.halo){v.halo.material.opacity=.32+.12*Math.sin(G.t*2.4+h.x);v.ring.rotation.z+=dt*.8;v.ring.material.opacity=.4+.15*Math.sin(G.t*3)}
    if(v.aura){const b=h.me?(G.buf.dmg>0||G.buf.cri>0?1:0)|(G.buf.shd>0||G.buf.ab>0?2:0)|(G.buf.spd>0?4:0):h.bf|0;v.aura.material.opacity=b?.55+.15*Math.sin(G.t*6):0;v.aura.material.color.setHex(b&1?0xff5b3b:b&2?0x7ce8ff:0xffd23f)}}
  for(const m of G.mon){if(!G.host){const k=Math.min(1,dt*9);const ox=m.rx,oz=m.rz;m.rx+=(m.x-m.rx)*k;m.rz+=(m.z-m.rz)*k;m.mv=Math.hypot(m.rx-ox,m.rz-oz)>dt*.3}else{m.rx=m.x;m.rz=m.z}
    const v=m.vis;if(!v)continue;if(m.dead){m.dieT=(m.dieT||0)+dt;v.o.rotation.x=-Math.min(1.45,m.dieT*5);v.o.position.y=Math.max(-1.2,-(m.dieT-.35)*2.4)*(m.dieT>.35?1:0);if(m.dieT<.05)cdBurst(G,m.rx,.6,m.rz,0xd8d0c0,10,3);if(m.dieT>.9){freeObj(v.o);m.vis=null;if(m.bar){m.bar.remove();m.bar=null}}continue}
    v.o.position.set(m.rx,0,m.rz);if(m.ry!=null&&G.host)v.o.rotation.y=m.ry;else if(me){const ty=Math.atan2(me.x-m.rx,me.z-m.rz);v.o.rotation.y+=((ty-v.o.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*8)}
    if(m.atk&&G.host){m.atkT=.55;if(!G.net)m.atk=0}if(m.atkT>0&&!m.atkS){m.atkS=1;if(v.acts.Atk){v.acts.Atk.reset();v.cur&&v.cur!==v.acts.Atk&&v.cur.fadeOut(.08);v.acts.Atk.fadeIn(.08).play();v.cur=v.acts.Atk}}
    m.atkT=Math.max(0,(m.atkT||0)-dt);if(m.atkT<=0)m.atkS=0;
    m.riseY=Math.min(0,(m.riseY??0)+dt*4.2);v.o.position.y=m.riseY+(v.fly?v.fly+.15*Math.sin(G.t*5+m.id):0);
    const hf=m.hpF??(m.max?m.hp/m.max:1);if(m.lhp!=null&&hf<m.lhp-.001)m.hitT=.22;m.lhp=hf;m.hitT=Math.max(0,(m.hitT||0)-dt);v.o.rotation.x=m.hitT>0?-.35*m.hitT/.22:0;
    if(!(m.atkT>0))cdAnim(v,m.mv?v.w:(Math.floor((G.t+m.id)/3.2)%3===2&&v.acts.Idle?'Idle':'Idle_Combat'));v.mx.update(m.fz>0?0:dt);
    if(m.fz>0!==!!m.fzv){m.fzv=m.fz>0;v.o.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive){if(!o.userData.fzm){o.material=o.material.clone();o.userData.fzm=1}o.material.emissive.setHex(m.fzv?0x3a7cff:0)}})}}
  /* 1.47.6: the reinforcements of a teammate are drawn too (they fight on his side, here they are only seen) */
  try{cdGhostAllies(G,dt)}catch(e){}
  for(const a of G.allies){if(!a.vis)continue;a.vis.o.position.set(a.x,0,a.z);a.vis.o.rotation.y=a.ry||0;a.atk=Math.max(0,(a.atk||0)-dt);cdAnim(a.vis,a.atk>0?'1H_Melee_Attack_Chop':a.mv?'Walking_A':'Idle');a.vis.mx.update(dt)}
  for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];f.t+=dt;if(f.t<0)continue;const k=Math.min(1,f.t/f.d);
    if(f.pj){const [x0,z0,x1,z1]=f.pj;f.o.position.set(x0+(x1-x0)*k,1+Math.sin(k*Math.PI)*.4,z0+(z1-z0)*k);f.tr+=dt;if(f.tr>.025&&G.fx.length<240){f.tr=0;const s=cdSpr(G,f.col,f.o.scale.x*.6,.8);s.position.copy(f.o.position);G.fx.push({o:s,t:0,d:.25,fade:1})}}
    else if(f.pj3){const [x0,y0,z0,x1,y1,z1]=f.pj3;f.o.position.set(x0+(x1-x0)*k,y0+(y1-y0)*k,z0+(z1-z0)*k);if(G.fx.length<240){const s=cdSpr(G,f.col,.7,.8);s.position.copy(f.o.position);G.fx.push({o:s,t:0,d:.3,fade:1})}}
    else if(f.v){f.o.position.x+=f.v[0]*dt;f.o.position.y+=f.v[1]*dt;f.o.position.z+=f.v[2]*dt;if(f.g)f.v[1]-=9*dt;f.o.material.opacity=1-k}
    else if(f.sw){f.o.material.opacity=.95*(1-k);f.o.rotation.z-=dt*14}
    else if(f.fade){f.o.material.opacity=(f.o.material.opacity||1)*(1-k*.2)*(1-k)}
    else{f.o.scale.setScalar(1+k*f.s);f.o.material.opacity=.9*(1-k)}
    if(k>=1){const cb=f.hit;freeObj(f.o);G.fx.splice(i,1);if(cb)cb()}}
  for(let i=G.coins.length-1;i>=0;i--){const c=G.coins[i];c.t+=dt;if(c.t<.45){c.o.position.x+=c.v[0]*dt;c.o.position.y+=c.v[1]*dt;c.o.position.z+=c.v[2]*dt;c.v[1]-=14*dt;if(c.o.position.y<.2){c.o.position.y=.2;c.v[1]=0}}
    else if(me){const k=Math.min(1,dt*7);c.o.position.x+=(me.x-c.o.position.x)*k;c.o.position.y+=(1-c.o.position.y)*k;c.o.position.z+=(me.z-c.o.position.z)*k}if(c.t>1.1){freeObj(c.o);G.coins.splice(i,1)}}
  for(const tl of G.tele){if(!tl.vis)continue;const k=Math.min(1,tl.t/tl.d);tl.vis.f.scale.setScalar(Math.max(.05,k));tl.vis.f.material.opacity=.25+.35*k;if(G.host)tl.t+=0}
  if(!G.host)for(const tl of G.tele)if(!tl.done)tl.t+=dt;
  r.gates.forEach((g,i)=>{if(G.map.edges[i].sec)return;const up=cdOpen(G,G.map.edges[i]);g.position.y+=((up?-2.2:0)-g.position.y)*Math.min(1,dt*3)});
  for(const [ri,c] of Object.entries(r.chests))if(!c.visible&&G.clr[ri]){c.visible=true;cdBurst(G,c.position.x,1,c.position.z,0xffd23f,20,4)}
  /* nearest torches light the scene and flicker */
  if(me){const tp=r.tpos.map(p=>[p,(p[0]-me.x)**2+(p[1]-me.z)**2]).sort((a,b)=>a[1]-b[1]).slice(0,r.torch.length);r.torch.forEach((L,i)=>{const p=tp[i];if(!p){L.intensity=0;return}L.position.set(p[0][0],2,p[0][1]);L.intensity=2.2+Math.sin(G.t*11+i*3)*.25+Math.sin(G.t*23+i)*.12})}
  for(const f of r.flames){f.scale.setScalar(.62+Math.sin(G.t*13+f.position.x)*.08)}
  if(G.trp)cdTrapVis(G,dt);
  if(G.spk)for(const sp of G.spk){if(!sp.o)continue;const ph=(G.t+sp.ph)%3.6;sp.o.position.y=ph>2.9?Math.min(0,sp.o.position.y+dt*9):ph>2.3?-.42+Math.sin(G.t*60)*.03:Math.max(-.6,sp.o.position.y-dt*2)}
  r.impact.intensity=Math.max(0,r.impact.intensity-dt*10);
  if(r.dust&&me){r.dust.position.set(me.x,0,me.z);r.dust.rotation.y+=dt*.03}
  if(me){const cx=me.x,cz=me.z;r.cam.position.x+=(cx-r.cam.position.x)*Math.min(1,dt*5);const ch=r.cam.aspect<1?8.6:r.cam.aspect>1.7?6.3:7.2,cd=ch*.72;r.cam.position.y=ch;r.cam.position.z+=(cz+cd-r.cam.position.z)*Math.min(1,dt*5);if(G.shk>0){G.shk=Math.max(0,G.shk-dt*2.5);const a=G.shk*G.shk*.35;r.cam.position.x+=(Math.random()-.5)*a;r.cam.position.y+=(Math.random()-.5)*a}r.cam.lookAt(r.cam.position.x,.6,r.cam.position.z-cd);
    r.sun.position.set(me.x+4,12,me.z+6);r.sun.target.position.set(me.x,0,me.z);r.sun.target.updateMatrixWorld()}
  r.R.render(r.sc,r.cam);
  const W=r.R.domElement.clientWidth,H=r.R.domElement.clientHeight,v3=r.v3||(r.v3=new T.Vector3()),pr=(x,y,z)=>{v3.set(x,y,z).project(r.cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H,v3.z<1]};
  for(const h of Object.values(G.heroes)){if(!h.bar)continue;const [sx,sy,ok]=pr(h.x,1.55,h.z);h.bar.style.transform=`translate(${sx}px,${sy}px)`;h.bar.style.display=ok?'':'none';h.bar.querySelector('i').style.setProperty('--f',h.me?h.hp/h.max:h.hpF);h.bar.classList.toggle('down',!!h.down)}
  for(const m of G.mon){if(!m.bar)continue;m.bar.classList.toggle('inv',!!(m.inv||m.iv));m.bar.classList.toggle('wu',!!(G.host?(m.wu>0||m.cw>0):m.wuS));{const cb=m.bar.querySelector('.cdcast');if(cb){const cp=G.host?(m.cast?Math.round(m.cast.t/m.cast.d*100)+(m.cast.k==='march'?1000:0):0):(m.cp|0);cb.style.display=cp?'':'none';if(cp){cb.firstChild.style.width=(cp%1000)+'%';cb.lastChild.textContent=(cp>=1000?'Marche des morts':'Hurlement')+' · INTERROMPS !'}}}const [sx,sy,ok]=pr(m.rx,CDMON[m.ty].boss?2.6:m.el?1.9:1.35,m.rz);m.bar.style.transform=`translate(${sx}px,${sy}px)`;m.bar.style.display=ok?'':'none';m.bar.querySelector('i').style.setProperty('--f',G.host?m.hp/m.max:(m.hpF??1));m.bar.classList.toggle('fz',m.fz>0)}
  for(let i=G.pops.length-1;i>=0;i--){const p=G.pops[i];p.t+=dt;const [sx,sy]=pr(p.x,1.6+p.t*1.2,p.z);p.el.style.transform=`translate(${sx+p.dx}px,${sy}px) scale(${p.t<.1?1.3:1})`;p.el.style.opacity=1-p.t/.9;if(p.t>.9){p.el.remove();G.pops.splice(i,1)}}
  if(!G.uiT||G.t-G.uiT>.1){G.uiT=G.t;const ri=me?cdRoomAt(G,me.x,me.z,6.5):-1,o=ri>=0?G.map.rooms[ri]:null;$('cdroom').textContent=o?(o.t==='boss'?(G.th.bn?'Salle du boss : '+CDMON[G.th.b].n:'Salle du Roi d\'os'):o.t==='side'?'Salle au trésor':o.t==='secret'?'Salle secrète':o.t==='start'?G.th.n:G.th.n+' · salle '+o.d):'Couloir';
    $('cdteam').innerHTML=Object.values(G.heroes).map(h=>`<div class="${h.down?'down':''}"><b>${(CDROLE[h.role]||{}).ic||''} ${esc(h.n)}</b><i style="--f:${h.me?h.hp/h.max:h.hpF}"></i></div>`).join('');
    {const fb=$('cdfv');fb.firstElementChild.style.transform=`scaleX(${G.fv/100})`;fb.lastElementChild.textContent='Ferveur '+Math.floor(G.fv)+(G.fv>=50?' · palier 2':G.fv>=25?' · palier 1':'');fb.classList.toggle('full',G.fv>=100);$('cdcom').classList.toggle('on',G.fv>=100)}
    $('cdnrg').style.transform=`scaleX(${G.e/G.em})`;$('cdnrgt').textContent='⚡ '+Math.floor(G.e);
    document.querySelectorAll('#cdcards .cdc').forEach((b,j)=>{const c=G.deck[j],cost=CEF[c.k]?CEF[c.k].c:3;b.disabled=G.e<cost||(G.cast[j]||0)>0||(me&&me.down);b.classList.toggle('rdy',!b.disabled)});{const k=$('cddk');if(k){const n=document.querySelectorAll('#cdcards .cdc.rdy').length;k.lastChild.textContent=n||'';k.classList.toggle('rdy',n>0)}}
    document.querySelectorAll('.cdact .cds').forEach((b,j)=>{const s=G.cls[j];b.style.setProperty('--p',G.ccd[j]/s.cd);b.classList.toggle('rdy',G.ccd[j]<=0);b.dataset.cd=G.ccd[j]>0?Math.ceil(G.ccd[j]):''});
    $('cdhit').classList.toggle('off',!!(me&&me.down));{const db=$('cddash');if(db){db.style.setProperty('--p',Math.max(0,G.dashCd||0)/2.2);db.classList.toggle('rdy',!(G.dashCd>0))}}const pb=$('cdpot');$('cdpotn').textContent=G.pot;pb.style.setProperty('--p',G.potCd/12);pb.classList.toggle('empty',G.pot<=0);pb.classList.toggle('low',!!(me&&!me.down&&me.hp<me.max*.4&&G.pot>0&&G.potCd<=0));const bf=$('cdcv');bf.classList.toggle('rage',G.buf.dmg>0||G.buf.cri>0);bf.classList.toggle('shd',G.buf.shd>0||G.buf.ab>0);cdMapDraw(G,ri);const lim=cdTimeS(G.L),s2=Math.floor(G.t),f=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');const te=$('cdtime');const lg=Math.floor(lim*.6);te.textContent=s2<=lg?`⏱ ${f(s2)} · or ${f(lg)}`:`⏱ ${f(s2)} / ${f(lim)}`;te.classList.toggle('gold',s2<=lg);te.classList.toggle('late',s2>lim)}}
/* minimap: rooms you have seen, the one you are in, the boss and the chests */
function cdMapRoom(G,el,e){const sv=el.querySelector('svg');if(!sv)return -1;const R=G.map.rooms;let x0=1e9,z1=-1e9;R.forEach(o=>{x0=Math.min(x0,o.gx);z1=Math.max(z1,o.gz)});const vb=sv.viewBox.baseVal,b=sv.getBoundingClientRect(),c=14;
  const px=(e.clientX-b.left)/b.width*vb.width+vb.x,py=(e.clientY-b.top)/b.height*vb.height+vb.y,gx=Math.floor(px/c)+x0,gz=z1-Math.floor(py/c);return R.findIndex(o=>o.gx===gx&&o.gz===gz)}
function cdPing(G,i,n){const o=G.map.rooms[i];if(!o)return;G.ping={i,t:G.t};const x=cdRX(o),z=cdRZ(o);if(G.r){cdRing(G,x,z,0x5bd8ff,6,.9);cdBurst(G,x,2,z,0x5bd8ff,14,3)}cdSay(`📍 ${n?n+' montre':'Tu montres'} ${o.t==='boss'?'la salle du boss':o.t==='side'?'la salle au trésor':'une salle'}`,'good');sfx('tap');const el=$('cdmap');if(el)el.dataset.k=''}
function cdMapDraw(G,ri){const el=$('cdmap');if(!el)return;const R=G.map.rooms;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;R.forEach(o=>{x0=Math.min(x0,o.gx);x1=Math.max(x1,o.gx);z0=Math.min(z0,o.gz);z1=Math.max(z1,o.gz)});
  const c=14,W=(x1-x0+1)*c,H=(z1-z0+1)*c,pg=G.ping&&G.t-G.ping.t<6?G.ping.i:-1,key=ri+'|'+pg+'|'+Object.keys(G.seen).join()+'|'+Object.keys(G.clr).join()+'|'+Object.keys(G.sec||{}).join();if(el.dataset.k===key)return;el.dataset.k=key;
  const vis=i=>R[i].t==='secret'?!!(G.sec&&G.sec[i]):G.seen[i]||G.map.edges.some(e=>!e.sec&&((e.a===i&&G.seen[e.b])||(e.b===i&&G.seen[e.a])));
  let h=`<svg viewBox="-2 -2 ${W+4} ${H+4}" width="${W+4}" height="${H+4}">`;for(const e of G.map.edges){const A=R[e.a],B=R[e.b];if(!vis(e.a)||!vis(e.b))continue;h+=`<line x1="${(A.gx-x0)*c+c/2}" y1="${(z1-A.gz)*c+c/2}" x2="${(B.gx-x0)*c+c/2}" y2="${(z1-B.gz)*c+c/2}" stroke="#fff8" stroke-width="2"/>`}
  R.forEach((o,i)=>{if(!vis(i))return;const fill=i===ri?'#ffd23f':G.clr[i]?'#7cff9a55':G.seen[i]?'#ff5b6d88':'#fff2',st=o.t==='boss'?'#ff3b2e':o.t==='side'?'#ffd23f':o.t==='secret'?'#c08cff':'#fff8';h+=`<rect x="${(o.gx-x0)*c+2}" y="${(z1-o.gz)*c+2}" width="${c-4}" height="${c-4}" rx="2" fill="${fill}" stroke="${st}" stroke-width="1.4"/>`});
  if(pg>=0){const o=R[pg];h+=`<circle cx="${(o.gx-x0)*c+c/2}" cy="${(z1-o.gz)*c+c/2}" r="${c*.62}" fill="none" stroke="#5bd8ff" stroke-width="2.4"><animate attributeName="r" values="${c*.3};${c*.75};${c*.3}" dur="1s" repeatCount="indefinite"/></circle>`}
  el.innerHTML=h+'</svg>'}
function cdEnd(win,why){const G=CG;if(!G||G.over)return;G.over=true;cdHorror(false);window.removeEventListener('resize',cdResize);
  const g=cdGet(),L=G.L;let rw='';const fast=win&&G.t<=cdTimeS(L),gold2=win&&G.t<=cdTimeS(L)*.6;if(win){g.runs++;if(gold2)S.packs=(S.packs||0)+1;const k=(g.runs<=3?1:.25)*(gold2?1.8:fast?1.5:1)*G.dif.rw*(1+.1*Math.min(5,G.elk||0)),gold=Math.round(goldOf(Math.max(5,S.maxZone))*goldMult()*40*(1+L*.3)*(1+.25*G.loot)*k),st=Math.round((4+L+G.loot)*k),du=Math.round((40+10*L+15*G.loot)*k);
    dgLoot(G,'boss');if(gold2&&Math.random()<.5)dgLoot(G,'boss');S.gold+=gold;S.stats.earned+=gold;S.stars+=st;S.dust=(S.dust||0)+du;if(L>g.best){g.best=L;S.packs=(S.packs||0)+1}if(G.n>1)S.stats.cdco=(S.stats.cdco||0)+1;S.stats.cdw=(S.stats.cdw||0)+1;try{seaAdd(10)}catch(e){}
    rw=`<div class="chips" style="justify-content:center"><span>${COIN}+${fmt(gold)}</span><span>${STAR}+${st}</span><span>+${du} poussière</span>${L===g.best&&k===1?`<span>${mpk()}1</span>`:''}</div>${gold2?`<p class="note"><b>Chrono d'or !</b> Récompenses ×1,8 et ${mpk()}1 paquet en plus.</p>`:fast?'<p class="note"><b>Chrono battu !</b> Coffre bonus : récompenses ×1,5.</p>':''}${G.elk?`<p class="note">${G.elk} élite${G.elk>1?'s':''} vaincue${G.elk>1?'s':''} : butin +${10*Math.min(5,G.elk)} %.</p>`:''}${G.loot?`<p class="note">${G.loot} trésor${G.loot>1?'s':''} ouvert${G.loot>1?'s':''} : butin augmenté.</p>`:''}${k<1?'<p class="note">Récompenses réduites après 3 victoires dans la journée.</p>':''}`}
  {const E=cdEco(),D=CDDIF.indexOf(G.dif),os=Math.round((15+6*L+(G.kills||0)*.6)*G.dif.rw*(win?1:.35)*(G.K?1+.1*G.K:1));let ecl=win?1+D+G.loot:0,km='';
    if(G.K){const lim=cdTimeS(L),ok=win&&G.t<=lim&&G.deaths<5;if(ok){const up=G.t<=lim*.7?2:1;ecl*=2;E.k=Math.max(E.k,G.K+up);km=`<p class="note"><b>Mythique +${G.K} réussi !</b> Clé +${up} → +${E.k} · éclats ×2.</p>`}else{E.k=Math.max(1,G.K-1);km=`<p class="note">Mythique +${G.K} ${win?'terminé hors délai ou avec trop de morts ('+G.deaths+')':'échoué'} : clé −1 → +${E.k}.</p>`}}
    E.os+=os;E.ecl+=ecl;rw+=`<div class="chips" style="justify-content:center"><span>🦴 +${os} poussière d'os</span>${ecl?`<span>💠 +${ecl} éclat${ecl>1?'s':''}</span>`:''}</div>${km}`}
  save();sfx(win?'win':'fail');
  setTimeout(()=>{const d=$('cdg');if(d){if(G.r){for(const h of Object.values(G.heroes))if(h.vis)freeObj(h.vis.o);for(const m of G.mon)if(m.vis)freeObj(m.vis.o);G.r.R.dispose()}d.remove()}
    CG=null;if(G.net){cdLeave()}CD.st='';
    cdResult(G,win,why,rw,L)},win?1200:600)}
/* 1.35: its own end screen, over everything: time, kills, damage, loot of the run, rewards */
function cdResult(G,win,why,rw,L){const old=$('cdres');if(old)old.remove();const f=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0'),bag=G.bag||[];
  const d=document.createElement('div');d.id='cdres';d.className=win?'win':'lose';d.setAttribute('role','dialog');d.setAttribute('aria-label','Fin du donjon');
  d.innerHTML=`<div class="cdrw"><div class="cdrh"><b>${win?'Victoire !':'Défaite…'}</b><span>${win?`${esc(cdBossN(G))} du niveau ${L} (${G.dif.n}) est vaincu${G.n>1?' grâce à ton équipe':''} !`:esc(why||'Le donjon a eu raison de toi.')}</span></div>
  <div class="cdrs"><span><small>Temps</small><b>${f(G.t)}</b></span><span><small>Monstres</small><b>${G.kills||0}</b></span><span><small>Dégâts</small><b>${fmt(Math.round(G.myd||0))}</b></span><span><small>Élites</small><b>${G.elk||0}</b></span><span><small>Trésors</small><b>${G.loot||0}</b></span><span><small>Secrets</small><b>${G.secF||0}/${G.map?G.map.rooms.filter(o=>o.t==='secret').length:0}</b></span><span><small>Chutes</small><b>${G.deaths||0}</b></span></div>
  ${rw}<h4>Butin du donjon</h4><p class="note cdodds">Chances à ce niveau : ${cdLootP(cdLootD(G,'')).map((v,i)=>`<b style="color:${RAR[i].c}">${RAR[i].n} ${v.toFixed(v<10?1:0).replace('.',',')} %</b>`).join(' · ')}<br>Boss : ${cdLootP(cdLootD(G,'boss'))[3].toFixed(1).replace('.',',')} % de légendaire · plus le niveau, la difficulté et la clé mythique sont hauts, meilleur est le butin.</p>${bag.length?`<div class="cdrb">${bag.map(x=>`<div class="cdri r${x.r}" style="--rc:${RAR[x.r].c}"><span class="invimg">${x.img}</span><b>${esc(x.n)}</b><small>${x.t} · ${RAR[x.r].n}${x.nw?' · Nouveau !':''}</small></div>`).join('')}</div>`:'<p class="note">Pas d\'objet cette fois : ouvre les coffres et bats les élites pour en trouver.</p>'}
  <div class="vbtns"><button class="big" data-cdmenu data-cdresx>Rejouer</button>${bag.length?'<button class="vb2" data-cdresinv>Voir l\'inventaire</button>':''}<button class="vb2 alt" data-cdresx>Fermer</button></div></div>`;
  document.getElementById('app').appendChild(d)}
document.addEventListener('click',e=>{if(e.target.closest('[data-cdresinv]')){const d=$('cdres');if(d)d.remove();invOpen('h');return}if(e.target.closest('[data-cdresx]')){const d=$('cdres');if(d)d.remove()}});
function cdTalUI(){const E=cdEco(),c=cdOsCost;
  showModal(`<h2>Talents et poussière d'os</h2><div class="cdeco"><span>🦴 ${fmt(E.os)}</span><span>💠 ${E.ecl}</span><span>🎖 ${cdEmb()}</span></div>
  <h4>Poussière d'os : bonus permanents</h4>
  <div class="drow"><span><b>Force d'os</b> · niv. ${E.f}<small> +4 % de dégâts par niveau, en aventure (toi et tes alliés) et en donjon</small></span><button class="vb2" data-cdos="f" ${E.os<c(E.f)?'disabled':''}>🦴 ${c(E.f)}</button></div>
  <div class="drow"><span><b>Vigueur d'os</b> · niv. ${E.v}<small> +5 % de PV par niveau en donjon</small></span><button class="vb2" data-cdos="v" ${E.os<c(E.v)?'disabled':''}>🦴 ${c(E.v)}</button></div>
  <h4>Arbre de talents (éclats de boss)</h4><p class="note">Une branche agit quand tu joues ce rôle. Chaque talent change ce que fait ton héros tout seul. Réinitialiser est gratuit.</p>
  <div class="cdtal">${Object.entries(CDTAL).map(([br,ns])=>`<div><b>${CDROLE[br].ic} ${CDROLE[br].n}</b>${ns.map((n,i)=>{const own=(E.t[br]|0)>i,nx=(E.t[br]|0)===i;return `<button class="${own?'on':''}" ${nx&&E.ecl>=cdTalCost(i)?`data-cdtl="${br}"`:'disabled'}><b>${n.n}</b><small>${n.d}</small>${own?'':`<i>💠 ${cdTalCost(i)}</i>`}</button>`}).join('')}</div>`).join('')}</div>
  <h4>Emblèmes 🎖 ${cdEmb()}</h4><p class="note">Gagnés hors donjon : 1 toutes les 5 zones d'aventure, 1 tous les 10 boss, 1 par défense du village gagnée. Ils ouvrent les paliers : Héroïque à 10, Mythique à 40, puis +5 par niveau de clé Mythique+.</p>
  <div class="vbtns"><button class="vb2" data-cdreset>Réinitialiser les talents</button><button class="big" data-cdmenu>Retour</button></div>`)}
/* ===== controls ===== */
document.addEventListener('click',e=>{const b=e.target.closest('[data-cdtal],[data-cdos],[data-cdtl],[data-cdreset],[data-cdrole],[data-cdd],[data-cdsolo],[data-cdnew],[data-cdjoin],[data-cdgo],[data-cdquit],[data-cdinv],[data-cdacc],[data-cdmenu],[data-cdl]');if(!b)return;
  if(b.dataset.cdl){CD.L=Math.max(1,Math.min(cdMaxL(),(CD.L||1)+(+b.dataset.cdl)));cdMenu();return}
  if(b.dataset.cdtal!==undefined){cdTalUI();return}
  if(b.dataset.cdos){const E=cdEco(),k=b.dataset.cdos==='v'?'v':'f',c=cdOsCost(E[k]);if(E.os<c)return;E.os-=c;E[k]++;sfx('level');full=true;dirty=true;cdTalUI();return}
  if(b.dataset.cdtl){const E=cdEco(),br=b.dataset.cdtl;if(!CDTAL[br])return;const i=E.t[br]|0,c=cdTalCost(i);if(i>=4||E.ecl<c)return;E.ecl-=c;E.t[br]=i+1;sfx('evolve');dirty=true;cdTalUI();return}
  if(b.dataset.cdreset!==undefined){const E=cdEco();for(const br in E.t){for(let i=0;i<(E.t[br]|0);i++)E.ecl+=cdTalCost(i);E.t[br]=0}dirty=true;cdTalUI();return}
  if(b.dataset.cdrole){S.cdRole=b.dataset.cdrole;dirty=true;cdMenu();return}
  if(b.dataset.cdd){CD.D=+b.dataset.cdd|0;cdMenu();return}
  if(b.dataset.cdsolo!==undefined){const L=CD.L||1;cdStart([cdProf()],L,Math.floor(Math.random()*CDTH.length),null);return}
  if(b.dataset.cdnew!==undefined){cdCreate();return}
  if(b.dataset.cdjoin){cdJoin(b.dataset.cdjoin);return}
  if(b.dataset.cdgo!==undefined&&CD.host){const th=Math.floor(Math.random()*CDTH.length),sd=Math.random()*1e9>>>0;lvCast(CD.room,'go',{m:CD.mem,L:CD.L,th,host:cdId(),sd,D:CD.D||0,K:CD.K||0});cdStart(CD.mem.slice(),CD.L,th,CD.room,cdId(),sd);return}
  if(b.dataset.cdquit!==undefined){cdLeave();$('modal').classList.remove('on');return}
  if(b.dataset.cdinv){cdInvite(b.dataset.cdinv);return}
  if(b.dataset.cdacc!==undefined){const p=CD.pend;CD.pend=null;if(p&&Date.now()-p.t<60000)cdJoin(p.room);else{toast('Cette invitation a expiré','');$('modal').classList.remove('on')}return}
  if(b.dataset.cdmenu!==undefined){cdMenu();return}});
/* joystick: always shown bottom-left; a thumb anywhere on the left half moves it under the thumb */
function cdJoyAt(x,y){const g=$('cdg'),j=$('cdjoy');if(!g||!j)return;const r=g.getBoundingClientRect();j.style.left=(x-r.left)+'px';j.style.top=(y-r.top)+'px'}
function cdJoyHome(){const j=$('cdjoy');if(!j)return;j.style.left='';j.style.top='';j.classList.remove('on');j.firstElementChild.style.transform=''}
document.addEventListener('pointerdown',e=>{const G=CG;if(!G||G.over)return;
  if(e.target.closest('#cdx')){if(G.net)lvCast(G.net,'bye',{id:cdId()});if(G.host&&G.net)lvCast(G.net,'end',{win:0});cdEnd(false,'Tu as quitté le donjon.');return}
  if(e.target.closest('#cdhit')){e.preventDefault();if(G.tapCd<=0){G.tapCd=.2;const now=performance.now(),iv=now-(G.lastTap||0);G.lastTap=now;
    if(iv>300&&iv<700&&cdNear(G,cdMine(G).x,cdMine(G).z,cdMine(G).rng+.6)){G.rhy=(G.rhy||0)+1;if(G.rhy%2===0)cdFv(1);$('cdhit').classList.add('rh')}else{G.rhy=0;$('cdhit').classList.remove('rh')}cdStrike(G,true)}return}
  if(e.target.closest('#cdcom')){e.preventDefault();cdCommunion();return}
  if(e.target.closest('#cdpot')){e.preventDefault();cdPotion();return}
  if(e.target.closest('#cddash')){e.preventDefault();cdDash();return}
  {const mp=e.target.closest('#cdmap');if(mp){e.preventDefault();const i=cdMapRoom(G,mp,e);if(i>=0){cdPing(G,i,'');if(G.net)lvCast(G.net,'ping',{i,n:(cdMine(G)||{}).n||''})}return}}
  const s=e.target.closest('[data-cds]');if(s){e.preventDefault();cdClass(+s.dataset.cds);return}
  const c=e.target.closest('[data-cdc]');if(c){e.preventDefault();cdCast(+c.dataset.cdc);return}
  const g=$('cdg');if(!g||!g.contains(e.target)||G.joy)return;const r=g.getBoundingClientRect();
  if(e.clientX-r.left<r.width*.5&&!e.target.closest('button,.cdtop')){e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch(x){}G.joy={x:0,y:0,ox:e.clientX,oy:e.clientY,id:e.pointerId};cdJoyAt(e.clientX,e.clientY);$('cdjoy').classList.add('on')}},{passive:false});
document.addEventListener('pointermove',e=>{const G=CG,j=G&&G.joy;if(!j||j.id!==e.pointerId)return;const dx=e.clientX-j.ox,dy=e.clientY-j.oy,d=Math.hypot(dx,dy),R=50;j.x=dx/R;j.y=dy/R;if(d>R){j.x=dx/d;j.y=dy/d}
  const k=$('cdjoy').firstElementChild;k.style.transform=`translate(${j.x*R}px,${j.y*R}px)`});
{const up=e=>{const G=CG;if(G&&G.joy&&G.joy.id===e.pointerId){G.joy=null;cdJoyHome()}};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);window.addEventListener('blur',()=>{if(CG){CG.joy=null;CG.keys={};cdJoyHome()}})}
{const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',q:'l',a:'l',d:'r',z:'u',w:'u',s:'d'};
  const KDIR={up:'u',down:'d',left:'l',right:'r'};
document.addEventListener('keydown',e=>{const G=CG;if(!G)return;const a=kAct(e);if(!a)return;e.preventDefault();if(KDIR[a]){G.keys[KDIR[a]]=1;return}if(e.repeat&&a!=='main')return;
  if(a==='main'){if(G.tapCd<=0){G.tapCd=.2;cdStrike(G,true)}}else if(a[0]==='c'&&a.length===2)cdClass(+a[1]-1);else if(a==='pot')cdPotion();else if(a==='dash')cdDash();else if(a==='com')cdCommunion();else if(a[0]==='d')cdCast(+a[1]-1)});
  document.addEventListener('keyup',e=>{const G=CG;if(!G)return;const a=kAct(e);if(KDIR[a])G.keys[KDIR[a]]=0})}

/* ---------- 1.41: right-click (PC) on an enemy = priority target; again, or on the ground, clears it ---------- */
function cdPick(G,cx,cy,px){const c=G.r&&G.r.R&&G.r.R.domElement;if(!c)return null;const rc=c.getBoundingClientRect(),T=G.r.T,v=new T.Vector3();let b=null,bd=px*px;
  for(const m of G.mon){if(m.dead)continue;const E=CDMON[m.ty]||{};v.set(m.rx,E.boss?1.4:.8,m.rz).project(G.r.cam);if(v.z>1)continue;
    const sx=rc.left+(v.x+1)/2*rc.width,sy=rc.top+(1-v.y)/2*rc.height,d=(sx-cx)**2+(sy-cy)**2;if(d<bd){bd=d;b=m}}return b}
function cdFocus(G,m){const o=G.foc!=null&&G.mon.find(x=>x.id===G.foc);if(o&&o.bar)o.bar.classList.remove('foc');
  if(!m||m.id===G.foc){G.foc=null;return}G.foc=m.id;if(m.bar)m.bar.classList.add('foc');cdRing(G,m.rx,m.rz,0xffd23f,1.6,.3);sfx('ui');
  if(!S.tuto.cdfoc){S.tuto.cdfoc=1;cdSay('🎯 Cible choisie : ton héros la frappe en premier. Clic droit à nouveau pour annuler.','')}}
document.addEventListener('contextmenu',e=>{const G=CG;if(!G||G.over||!$('cdg')||!$('cdg').contains(e.target))return;e.preventDefault();cdFocus(G,cdPick(G,e.clientX,e.clientY,70))});
setInterval(()=>{const G=CG;if(!G||G.foc==null)return;const f=G.mon.find(m=>m.id===G.foc);if(!f||f.dead)G.foc=null;else if(f.bar&&!f.bar.classList.contains('foc'))f.bar.classList.add('foc')},300);

/* ---------- 1.42: on phones the deck cards sit behind one 🃏 button: a tap opens the hand above it, a card or a tap elsewhere closes it ---------- */
function cdDk(on){const g=$('cdg');if(!g)return;g.classList.toggle('dk',on);clearTimeout(cdDk.t);if(on)cdDk.t=setTimeout(()=>cdDk(false),5000)}
document.addEventListener('pointerdown',e=>{const g=$('cdg');if(!CG||!g||!g.classList.contains('dkm'))return;
  if(e.target.closest('#cddk')){e.preventDefault();sfx('ui');cdDk(!g.classList.contains('dk'));return}
  if(g.classList.contains('dk')){if(e.target.closest('[data-cdc]'))setTimeout(()=>cdDk(false),60);else cdDk(false)}},true);
