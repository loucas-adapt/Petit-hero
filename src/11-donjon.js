/* ---------- co-op dungeon (v1.17): walk through a 3D dungeon with friends, room after room, up to the bone king ----------
   Solo or up to 4 players over Supabase Realtime. The group leader (host) runs the monsters; each player owns their hero
   (position, health) and sends the damage they deal. Monster health grows slower than the group: the more you are, the easier.
   Spells are the cards of the combat deck, with their own effect (rage, haste, shield, freeze, bomb...). */
const CDMAX=4,CDROOMS=5,CDSC=.5;
const CDTH=[{n:'Crypte oubliée',bg:0x120e1c,l:0xff9a40},{n:'Caveau maudit',bg:0x14101e,l:0x9b5bff},{n:'Forge des os',bg:0x1c0d0d,l:0xff5b3b},{n:'Puits glacé',bg:0x0d1420,l:0x7cc8ff}];
const CDMON={min:{n:'Sbire',m:'Skeleton_Minion',w:'Walking_D_Skeletons',hp:1,dmg:1,sp:2.1,rng:1.15,sc:.5},
  rog:{n:'Coupe-jarret',m:'Skeleton_Rogue',w:'Running_C',hp:.7,dmg:.9,sp:3.2,rng:1.1,sc:.5},
  war:{n:'Guerrier d\'os',m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:2.2,dmg:1.4,sp:1.7,rng:1.25,sc:.56},
  mag:{n:'Mage d\'os',m:'Skeleton_Mage',w:'Walking_A',hp:.8,dmg:1.1,sp:1.9,rng:5.5,sc:.5,bolt:0x9b5bff},
  boss:{n:'Roi d\'os',m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:11,dmg:2,sp:1.6,rng:1.7,sc:1.05,boss:1,tint:[1.5,1.2,.55]}};
const CDSP={rage:{n:'Rage',d:'Toute l\'équipe frappe ×2 (8 s)',team:1},hate:{n:'Hâte',d:'Toute l\'équipe court et frappe plus vite (8 s)',team:1},
  galva:{n:'Héros galvanisé',d:'Tu te soignes de 40 % et frappes ×2 (10 s)'},saut:{n:'Saut héroïque',d:'Bond en avant et gros coup à l\'arrivée'},
  renf:{n:'Renforts',d:'Deux chevaliers combattent avec toi (15 s)'},leurre:{n:'Leurre',d:'Les monstres proches visent le leurre (6 s)'},
  fleches:{n:'Pluie de flèches',d:'Dégâts sur tous les monstres autour de la cible'},perce:{n:'Tir perçant',d:'Énorme dégât sur le monstre le plus fort'},
  bouclier:{n:'Bouclier',d:'L\'équipe prend 2 fois moins de dégâts (10 s)',team:1},soin:{n:'Soin',d:'Soigne toute l\'équipe de 40 %',team:1},
  gel:{n:'Gel',d:'Les monstres proches sont gelés (4 s)'},bombe:{n:'Bombardement',d:'Grosse explosion autour de la cible'},
  belier:{n:'Bélier',d:'Repousse et blesse les monstres devant toi'},sort:{n:'Sort',d:'Ton sort de classe frappe tout autour de toi'},
  mythe:{n:'Pouvoir mythique',d:'L\'équipe frappe ×2 et se soigne de 50 %',team:1}};
const CD={st:'',lob:null,room:null,host:false,mem:[],id:'',seekT:0,annT:0,open:{},pend:null,L:1,inv:null};
let CG=null;
const cdId=()=>{try{return dMyId()}catch(e){return CD.id||(CD.id='g'+Math.random().toString(36).slice(2,12))}};
const cdName=()=>{try{return dMyName()}catch(e){return 'Lumi'}};
function cdGet(){const d=dayKey();if(!S.cdg)S.cdg={best:0,runs:0,day:d};if(S.cdg.day!==d){S.cdg.day=d;S.cdg.runs=0}return S.cdg}
const cdCls=()=>S.path[2]||'base';
function cdProf(){return{id:cdId(),n:cdName(),f:curForm(),p:duelPow(),c:cdCls(),a:(S.eqg&&S.eqg.arm)||0}}
function cdOkProf(o){if(!o||typeof o!=='object'||typeof o.id!=='string'||!FORMS[o.f])return null;return{id:o.id.slice(0,40),n:String(o.n||'Joueur').replace(/[<>&"]/g,'').slice(0,16),f:o.f,p:Math.max(1,Math.min(9999,+o.p||10)),c:DCLS[o.c]?o.c:'base',a:Math.max(0,Math.min(20,o.a|0))}}
/* layout: room i is 12x12 around (0, -18 i); a 2-wide corridor joins it to the next one behind a gate */
const cdZ=i=>-18*i;
function cdWalk(x,z,G){for(let i=0;i<CDROOMS;i++){const c=cdZ(i);if(x>-5.5&&x<5.5&&z>c-5.5&&z<c+5.5)return true;
  if(i<CDROOMS-1&&G.gate[i]&&x>-1.5&&x<1.5&&z>c-12.6&&z<c-5.3)return true}return false}
/* ===== lobby: solo, create a group, join an open group, invite friends ===== */
function cdMenu(){if(CG)return;try{dvListen()}catch(e){}cdListen();const g=cdGet(),L=Math.max(1,Math.min(g.best+1,CD.L||g.best+1));CD.L=L;
  const open=Object.values(CD.open).filter(o=>Date.now()-o.t<6000);
  showModal(`<h2>Donjon en groupe</h2><p class="note">Avance salle après salle jusqu'au Roi d'os. Seul ou jusqu'à 4 joueurs en direct : plus vous êtes, plus le donjon est facile.</p>
  <div class="cdlv"><button class="vb2" data-cdl="-1">−</button><span>Niveau <b>${L}</b><small>Record : ${g.best||0}</small></span><button class="vb2" data-cdl="1" ${L>g.best?'disabled':''}>+</button></div>
  <button class="big" data-cdsolo>Jouer seul</button><div class="vbtns"><button class="vb2" data-cdnew>Créer un groupe</button><button class="vb2" data-close>Fermer</button></div>
  <h4 style="margin:10px 0 4px">Groupes ouverts</h4><div id="cdopen">${cdOpenHtml(open)}</div>
  <details class="dvhow"><summary>Comment jouer ?</summary><div class="dvrules"><div><i>🕹️</i><span><b>Déplace-toi</b> avec le joystick (ou les flèches / ZQSD sur ordinateur).</span></div><div><i>⚔️</i><span>Ton héros frappe tout seul ; <b>tape « Frapper »</b> pour des coups en plus.</span></div><div><i>🃏</i><span>Tes <b>cartes du deck</b> sont tes sorts, elles coûtent de l'énergie ⚡.</span></div><div><i>❤️</i><span>À terre ? Un coéquipier près de toi te relève. Seul, tu te relèves une fois.</span></div></div></details>`);sfx('ui')}
function cdOpenHtml(open){return open.length?open.map(o=>`<div class="drow"><span><b>${esc(o.n)}</b> · niveau ${o.L} · ${o.c}/${CDMAX}</span><button class="vb2" data-cdjoin="${esc(o.room)}">Rejoindre</button></div>`).join(''):'<p class="note">Aucun groupe ouvert pour l\'instant. Crée le tien : les joueurs connectés le verront.</p>'}
function cdListen(){if(CD.lob||typeof WebSocket==='undefined'||!navigator.onLine)return;CD.lob=lvJoin('dgl',(ev,p)=>{if(ev!=='open'||!p||typeof p.room!=='string'||!/^cg[a-z0-9]{4,20}$/.test(p.room))return;
  if(p.id===cdId())return;CD.open[p.room]={room:p.room,n:String(p.n||'Joueur').replace(/[<>&"]/g,'').slice(0,16),L:Math.max(1,p.L|0),c:Math.max(1,Math.min(CDMAX,p.c|0)),t:Date.now()};
  const el=$('cdopen');if(el&&!CD.st)el.innerHTML=cdOpenHtml(Object.values(CD.open).filter(o=>Date.now()-o.t<6000))})}
function cdLobbyUI(){const host=CD.host,m=CD.mem;
  showModal(`<h2>Groupe · niveau ${CD.L}</h2><div class="cdmem">${m.map(x=>`<div><b>${esc(x.n)}</b><small>${DCLS[x.c]?DCLS[x.c].n:''} · puissance ${x.p}${x.id===cdId()?' · toi':''}</small></div>`).join('')}${Array.from({length:CDMAX-m.length},()=>'<div class="free">Place libre</div>').join('')}</div>
  <p class="note">${host?'Les joueurs connectés voient ton groupe. Tu peux aussi inviter des amis.':'En attente du chef du groupe…'}</p>
  ${host?`<button class="big" data-cdgo>Lancer le donjon (${m.length} joueur${m.length>1?'s':''})</button>${cdFriendsHtml()}`:''}<button class="vb2" data-cdquit>Quitter le groupe</button>`)}
function cdFriendsHtml(){let fr=[];try{fr=frGet().filter(id=>!S.acct||id!==S.acct.id).slice(0,6)}catch(e){}if(!fr.length)return '';
  return `<div class="dvfr">${fr.map(id=>`<div class="drow"><span>${esc(pName(id))}</span><button class="vb2" data-cdinv="${esc(id)}">Inviter</button></div>`).join('')}</div>`}
function cdCreate(){if(!navigator.onLine||typeof WebSocket==='undefined'){toast('Il faut une connexion internet pour jouer en groupe','');return}
  cdLeave();CD.host=true;CD.st='lobby';CD.mem=[cdProf()];const room='cg'+Math.random().toString(36).slice(2,10);CD.room=lvJoin(room,cdMsg);CD.rid=room;cdListen();
  clearInterval(CD.annT);CD.annT=setInterval(()=>{if(CD.st!=='lobby'||!CD.host){clearInterval(CD.annT);return}lvCast(CD.lob,'open',{room,id:cdId(),n:cdName(),L:CD.L,c:CD.mem.length});lvCast(CD.room,'ros',{m:CD.mem,L:CD.L});
    const now=Date.now();CD.mem=CD.mem.filter(x=>x.id===cdId()||now-(x.t||now)<8000)},1500);cdLobbyUI()}
function cdJoin(room){if(!/^cg[a-z0-9]{4,20}$/.test(room))return;cdLeave();CD.host=false;CD.st='lobby';CD.rid=room;CD.room=lvJoin(room,cdMsg);CD.mem=[];CD.jt=Date.now();
  clearInterval(CD.annT);CD.annT=setInterval(()=>{if(CD.st!=='lobby'||CD.host){clearInterval(CD.annT);return}lvCast(CD.room,'join',cdProf());
    if(Date.now()-(CD.rt||CD.jt)>9000){cdLeave();showModal('<h2>Donjon en groupe</h2><p>Le groupe n\'existe plus.</p><button class="big" data-close>D\'accord</button>')}},1200);
  lvCast(CD.room,'join',cdProf());showModal('<h2>Donjon en groupe</h2><p>Connexion au groupe…</p><div class="dvspin"></div><button class="vb2" data-cdquit>Annuler</button>')}
function cdLeave(){clearInterval(CD.annT);if(CD.room){if(!CG)lvCast(CD.room,'bye',{id:cdId()});const t=CD.room;setTimeout(()=>lvLeave(t),600)}CD.room=null;CD.st='';CD.host=false;CD.mem=[]}
function cdInvite(fid){if(!CD.host||!CD.rid)return;const t=lvJoin(fid,()=>{});lvCast(t,'dgi',{id:cdId(),n:cdName(),room:CD.rid,L:CD.L});setTimeout(()=>lvLeave(t),4000);toast('Invitation envoyée','')}
function cdInvited(p){if(!p||typeof p.room!=='string'||!/^cg[a-z0-9]{4,20}$/.test(p.room)||CG||CD.st||playBusy())return;CD.pend={room:p.room,t:Date.now()};sfx('boss');vib([40,30,40]);
  showModal(`<h2>Donjon en groupe</h2><p><b>${String(p.n||'Un ami').replace(/[<>&"]/g,'').slice(0,16)}</b> t'invite dans un donjon de niveau ${Math.max(1,p.L|0)}.</p><div class="vbtns"><button class="big" data-cdacc>Rejoindre</button><button class="vb2" data-close>Plus tard</button></div>`)}
/* messages of the group room */
function cdMsg(ev,p){if(!p||typeof p!=='object')return;
  if(CD.st==='lobby'){
    if(ev==='join'&&CD.host){const o=cdOkProf(p);if(!o)return;const e=CD.mem.find(x=>x.id===o.id);if(e){e.t=Date.now();return}if(CD.mem.length>=CDMAX)return;o.t=Date.now();CD.mem.push(o);sfx('claim');cdLobbyUI();lvCast(CD.room,'ros',{m:CD.mem,L:CD.L});return}
    if(ev==='bye'&&CD.host){CD.mem=CD.mem.filter(x=>x.id!==p.id);cdLobbyUI();return}
    if(ev==='ros'&&!CD.host&&Array.isArray(p.m)){CD.rt=Date.now();const m=p.m.map(cdOkProf).filter(Boolean).slice(0,CDMAX);if(!m.some(x=>x.id===cdId()))return;const ch=JSON.stringify(m.map(x=>x.id))!==JSON.stringify(CD.mem.map(x=>x.id));CD.mem=m;CD.L=Math.max(1,p.L|0);if(ch)cdLobbyUI();return}
    if(ev==='go'&&!CD.host&&Array.isArray(p.m)){const m=p.m.map(cdOkProf).filter(Boolean);if(!m.some(x=>x.id===cdId()))return;CD.mem=m;CD.L=Math.max(1,p.L|0);cdStart(m,CD.L,+p.th|0,CD.room,p.host);return}
    return}
  if(!CG||CG.net!==CD.room||CG.over)return;const G=CG;
  if(ev==='p'){const h=G.heroes[p.id];if(!h||p.id===cdId())return;h.seen=Date.now();h.tx=+p.x||0;h.tz=+p.z||0;h.ry=+p.r||0;h.hpF=Math.max(0,Math.min(1,+p.h||0));h.down=!!p.dn;h.mv=!!p.mv;if(p.a)h.atkT=.35;return}
  if(ev==='s'&&!G.host){G.seenH=Date.now();cdApplySnap(G,p);return}
  if(ev==='hit'&&p.to===cdId()){cdHurt(+p.d||0,p.m);return}
  if(ev==='dmg'&&G.host&&Array.isArray(p.l)){for(const [id,d] of p.l.slice(0,40)){const v=Math.min(+d||0,1e15);G.rxd=(G.rxd||0)+v;cdDmgMon(G,id|0,v,p.id)}return}
  if(ev==='cast'&&G.host){cdCastHost(G,String(p.k||''),+p.x||0,+p.z||0,p.id);return}
  if(ev==='fx'){cdTeamFx(String(p.k||''),p.id,+p.x,+p.z);return}
  if(ev==='vfx'){cdVfx(String(p.k||''),+p.x||0,+p.z||0);return}
  if(ev==='end'&&!G.host){cdEnd(!!p.win,p.win?'':'Toute l\'équipe est tombée…');return}
  if(ev==='bye'){const h=G.heroes[p.id];if(h&&p.id!==cdId()){cdDropHero(G,p.id);if(p.id===G.hostId&&!G.host)cdEnd(false,'Le chef du groupe est parti.')}}}
/* ===== the game ===== */
function cdStart(mem,L,th,net,hostId){if(CG)return;if(DU||playBusy()){toast('Termine d\'abord ta partie','');return}
  try{if($('vill').classList.contains('on'))closeVillage()}catch(e){}
  $('modal').classList.remove('on');clearInterval(CD.annT);CD.st='game';
  const host=!net||CD.host,n=mem.length,avg=mem.reduce((a,m)=>a+m.p,0)/n;
  const G=CG={net:net||null,host,hostId:hostId||(host?cdId():''),L,th:CDTH[th%CDTH.length],thi:th,n,avg,mem,heroes:{},mon:[],mid:1,room:0,act:0,gate:{},t:0,over:false,
    e:3,em:10,deck:[],buf:{dmg:0,spd:0,shd:0},dq:[],dqT:0,pT:0,sT:0,joy:null,keys:{},tapCd:0,revT:0,selfRev:1,downT:0,fx:[],pops:[],allies:[],decoy:null,kills:0,cast:{}};
  G.deck=cdeckGet().map(id=>({id,k:cdEff(CBYID[id])})).filter(c=>CDSP[c.k]);if(!G.deck.length)G.deck=[{id:'',k:'rage'},{id:'',k:'soin'},{id:'',k:'bombe'}];
  for(const [i,m] of mem.entries()){const me=m.id===cdId(),pw=m.p;const x0=(i-(n-1)/2)*1.4,z0=cdZ(0)+2.5;G.heroes[m.id]={id:m.id,n:m.n,f:m.f,c:m.c,me,x:x0,z:z0,tx:x0,tz:z0,ry:Math.PI,hpF:1,
    max:Math.round(400*(1+pw/40)*(1+.1*m.a)*(m.c==='guerrier'?1.3:1)),dmg:10*(1+pw/25),rng:m.c==='mage'?6:m.c==='rodeur'?7:1.6,atkCd:0,down:false,seen:Date.now(),vis:null}}
  const me=G.heroes[cdId()];me.hp=me.max;
  cdBuildUI(G);cdBuild(G).then(()=>{if(CG!==G)return;if(G.host)cdRoomSpawn(G,0);G.last=performance.now();requestAnimationFrame(cdLoop);sfx('mstory')}).catch(e=>{console.error(e);cdEnd(false,'Le donjon n\'a pas pu se charger.')})}
function cdBuildUI(G){const d=document.createElement('div');d.id='cdg';d.innerHTML=`<div id="cdcv"></div><div id="cdbars"></div><div id="cdfx"></div>
  <div class="cdtop"><div id="cdteam"></div><div id="cdroom">${G.th.n} · salle 1 / ${CDROOMS}</div><button id="cdx" aria-label="Quitter">✕</button></div>
  <div id="cdmsg"></div><div id="cdjoy"><i></i></div>
  <div class="cdbot"><div id="cdcards">${G.deck.map((c,j)=>`<button class="cdc" data-cdc="${j}"><b>${CDSP[c.k].n}</b><small>⚡${CEF[c.k]?CEF[c.k].c:3}</small></button>`).join('')}</div>
  <div class="cdnrg"><i id="cdnrg"></i><span id="cdnrgt">⚡ 3</span></div></div><button id="cdhit">Frapper</button>`;document.getElementById('app').appendChild(d)}
async function cdBuild(G){await three();const T=G3.T;const host=$('cdcv');
  const R=new T.WebGLRenderer({antialias:!V3||!V3.mob,powerPreference:'high-performance'});const lite=!!S.opt.lite;R.setPixelRatio(lite?1:Math.min(2,window.devicePixelRatio||1));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=!lite;R.shadowMap.type=T.PCFSoftShadowMap;
  host.appendChild(R.domElement);const sc=new T.Scene(),bg=new T.Color(G.th.bg);sc.background=bg;sc.fog=new T.Fog(bg,14,34);
  sc.add(new T.HemisphereLight(0x9aa0d0,0x2a1a10,.42));const sun=new T.DirectionalLight(0xfff0dd,.55);sun.position.set(4,12,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  const sh=sun.shadow.camera;sh.left=-12;sh.right=12;sh.top=12;sh.bottom=-12;sh.near=1;sh.far=40;sc.add(sun);sc.add(sun.target);
  const cam=new T.PerspectiveCamera(50,1,.1,90);G.r={T,R,sc,cam,sun,mx:[],torch:[]};
  /* static pieces drawn as instanced meshes: one draw call per piece type */
  const inst=async(name,list,cast)=>{if(!list.length)return;const m=await model(name);m.scale.setScalar(CDSC);m.updateMatrixWorld(true);const ms=[];m.traverse(o=>{if(o.isMesh)ms.push(o)});
    const tmp=new T.Matrix4();for(const o of ms){const im=new T.InstancedMesh(o.geometry,o.material,list.length);im.castShadow=!!cast;im.receiveShadow=true;
      list.forEach(([x,z,ry,y],k)=>{tmp.compose(new T.Vector3(x,y||0,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry||0),new T.Vector3(1,1,1));im.setMatrixAt(k,tmp.clone().multiply(o.matrixWorld))});
      im.instanceMatrix.needsUpdate=true;sc.add(im)}};
  const fl=[],wa=[],wal=[],co=[],to=[];
  for(let i=0;i<CDROOMS;i++){const c=cdZ(i);for(let x=-5;x<=5;x+=2)for(let z=-5;z<=5;z+=2)fl.push([x,c+z]);
    for(let x=-5;x<=5;x+=2){if(i===0)wa.push([x,c+6.2,0]);if(i===CDROOMS-1||Math.abs(x)>1)wa.push([x,c-6.2,0]);else if(i<CDROOMS-1){}}
    for(let z=-5;z<=5;z+=2){wa.push([-6.2,c+z,Math.PI/2]);wa.push([6.2,c+z,Math.PI/2])}
    if(i>0)for(const x of [-5,-3,3,5])wal.push([x,c+6.2,0]);if(i>0)for(const x of [-1,1]){}
    for(const [x,z] of [[-4.4,-4.4],[4.4,-4.4],[-4.4,4.4],[4.4,4.4]])co.push([x,c+z]);
    to.push([-3,c-5.9,0,1.3],[3,c-5.9,0,1.3]);
    if(i<CDROOMS-1)for(const z of [-7,-9,-11]){fl.push([-1,c+z],[1,c+z]);wa.push([-2.2,c+z,Math.PI/2]);wa.push([2.2,c+z,Math.PI/2])}}
  /* room fronts (after the first room) use the arched wall around the door */
  await Promise.all([inst('dg_floor',fl,0),inst('dg_wall',wa.filter(w=>!wal.some(v=>v[0]===w[0]&&v[1]===w[1])),1),inst('dg_wall_arched',wal,1),inst('dg_column',co,1),inst('dg_torch_mounted',to,0)]);
  const props=[];for(let i=0;i<CDROOMS;i++){const c=cdZ(i),r=rng(G.L*97+i*13+G.thi);
    const pr=['dg_barrel_large','dg_box_stacked','dg_keg','dg_candle_triple','dg_table','dg_rubble','dg_shelf_candles'];
    for(let k=0;k<4;k++){const side=k%2?1:-1;props.push([pr[Math.floor(r()*pr.length)],side*(4.6-r()*.6),c+(r()*8-4),r()*6])}
    props.push([i%2?'dg_banner_patternA_red':'dg_banner_shield_blue',-1.6,c-5.95,0],[i%2?'dg_banner_patternA_red':'dg_banner_shield_blue',1.6,c-5.95,0])}
  const byN={};for(const [n,x,z,ry] of props)(byN[n]=byN[n]||[]).push([x,z,ry]);await Promise.all(Object.entries(byN).map(([n,l])=>inst(n,l,1)));
  /* gates: one per door, raised when the room is cleared */
  G.r.gates=[];for(let i=0;i<CDROOMS-1;i++){const g=await model('dg_gate');g.scale.set(CDSC*2,CDSC,CDSC);g.position.set(0,0,cdZ(i)-6.2);sc.add(g);G.r.gates.push(g)}
  for(let k=0;k<3;k++){const L2=new T.PointLight(G.th.l,1.5,10,1.7);sc.add(L2);G.r.torch.push(L2)}
  /* heroes */
  for(const h of Object.values(G.heroes))cdHeroVis(G,h);
  cdResize();window.addEventListener('resize',cdResize)}
function cdResize(){const G=CG;if(!G||!G.r)return;const el=$('cdcv'),w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;G.r.R.setSize(w,h,false);G.r.R.domElement.style.width='100%';G.r.R.domElement.style.height='100%';G.r.cam.aspect=w/h;G.r.cam.updateProjectionMatrix()}
function cdAnim(v,n){if(!v||!v.acts)return;const a=v.acts[n]||v.acts.Idle||v.acts.Idle_Combat;if(!a||v.cur===a)return;a.reset().fadeIn(.18).play();if(v.cur)v.cur.fadeOut(.18);v.cur=a}
function cdHeroVis(G,h){const H3=HERO3D[h.f]||HERO3D.lumi;(h.me?heroModel(h.f):charModel(H3)).then(g=>{if(CG!==G){freeObj(g.scene);return}g.scene.scale.setScalar(.5);g.scene.traverse(o=>{if(o.isMesh)o.castShadow=true});G.r.sc.add(g.scene);
  const mx=new G.r.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);const atk=acts[H3.atk]?H3.atk:Object.keys(acts).find(k=>/Attack|Shoot|Spellcast_Shoot/.test(k));
  if(acts[atk]){acts[atk].setLoop(G.r.T.LoopOnce);acts[atk].clampWhenFinished=false}h.vis={o:g.scene,mx,acts,cur:null,atk};cdAnim(h.vis,'Idle');
  const b=document.createElement('div');b.className='cdbar hero'+(h.me?' me':'');b.innerHTML=`<em>${esc(h.n)}</em><i></i>`;$('cdbars').appendChild(b);h.bar=b}).catch(e=>console.error(e))}
function cdMonVis(G,m){const E=CDMON[m.ty];loadChar(E.m).then(g=>{if(CG!==G||m.dead){freeObj(g.scene);return}if(E.tint)raidTint(g.scene,E.tint);g.scene.scale.setScalar(E.sc);g.scene.position.set(m.x,0,m.z);G.r.sc.add(g.scene);
  const mx=new G.r.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);m.vis={o:g.scene,mx,acts,cur:null,w:E.w};cdAnim(m.vis,'Idle_Combat');
  const b=document.createElement('div');b.className='cdbar'+(E.boss?' boss':'');b.innerHTML=E.boss?`<em>${E.n}</em><i></i>`:'<i></i>';$('cdbars').appendChild(b);m.bar=b}).catch(()=>{})}
/* host: monsters of a room, tougher with the level and with the group (but less than the group's strength) */
function cdRoomSpawn(G,i){if(G.spawned&&G.spawned[i])return;G.spawned=G.spawned||{};G.spawned[i]=1;const c=cdZ(i),boss=i===CDROOMS-1,r=rng(G.L*31+i*7+G.thi);
  const list=boss?['boss','min','min','mag','war']:[];if(!boss){const n=3+i+Math.min(3,Math.floor(G.L/3));const pool=i<1?['min','min','rog']:i<2?['min','rog','mag']:['min','rog','war','mag','war'];for(let k=0;k<n;k++)list.push(pool[Math.floor(r()*pool.length)])}
  const hpB=55*(1+G.avg/25)*1.16**(G.L-1)*(1+.5*(G.n-1)),dmB=7*(1+G.avg/40)*1.12**(G.L-1);
  list.forEach((ty,k)=>{const E=CDMON[ty],m={id:G.mid++,ty,room:i,x:(r()*8-4)*(boss&&k===0?0:1),z:c-1-r()*4+(boss&&k===0?-1:0),hp:hpB*E.hp,max:hpB*E.hp,dmg:dmB*E.dmg,cd:1+r(),fz:0,kb:null,dead:false,tg:null,rx:0,rz:0};m.rx=m.x;m.rz=m.z;G.mon.push(m);cdMonVis(G,m)});
  if(boss)cdSay('Le Roi d\'os se réveille !','bad')}
function cdDmgMon(G,id,d,by){const m=G.mon.find(x=>x.id===id);if(!m||m.dead||!(d>0))return;m.hp-=d;if(m.hp<=0){m.hp=0;m.dead=true;m.dieT=0;G.kills++;if(G.host)cdRoomCheck(G)}}
function cdRoomCheck(G){const left=G.mon.filter(m=>!m.dead&&m.room===G.act).length;if(left)return;
  if(G.act>=CDROOMS-1){if(G.net)lvCast(G.net,'end',{win:1});cdEnd(true,'');return}
  G.gate[G.act]=1;cdSay('La porte s\'ouvre !','good');sfx('door');G.act++}
function cdApplySnap(G,p){G.act=p.r|0;if(p.g)for(const k of p.g)G.gate[k]=1;const seen=new Set();
  for(const a of (Array.isArray(p.m)?p.m:[]).slice(0,40)){const [id,ty,x,z,hp,st]=a;if(!CDMON[ty])continue;seen.add(id);let m=G.mon.find(q=>q.id===id);
    if(!m){m={id,ty,x:x/10,z:z/10,rx:x/10,rz:z/10,hp:1,max:1,dead:false};G.mon.push(m);cdMonVis(G,m)}
    m.x=x/10;m.z=z/10;m.hpF=hp/1000;m.pend=0;m.fz=st&1?1:0;if(st&2)m.atkT=.3;m.boss=!!CDMON[ty].boss}
  for(const m of G.mon)if(!m.dead&&!seen.has(m.id)){m.dead=true;m.dieT=0;G.kills++}}
/* damage to my hero: from the host's monsters (or my own monsters when alone) */
function cdHurt(d,mid){const G=CG,h=G&&G.heroes[cdId()];if(!h||h.down||G.over||!(d>0))return;d=Math.min(d,h.max*.35);if(G.buf.shd>0)d*=.5;
  h.hp=Math.max(0,h.hp-d);h.hpF=h.hp/h.max;cdPop(h.x,h.z,'-'+fmt(Math.round(d)),'hurt');vib(15);
  if(h.hp<=0){h.down=true;G.downT=0;G.revT=0;cdSay(G.n>1?'À terre ! Un coéquipier peut te relever':'À terre !','bad');sfx('fail');vib(80)}}
/* my hero's attacks: the damage is applied by the host (or right away when I am the host) */
function cdDeal(G,m,d){if(!m||m.dead)return;G.myd=(G.myd||0)+d;if(G.host)cdDmgMon(G,m.id,d,cdId());else{G.dq.push([m.id,Math.round(d)]);m.hpF=Math.max(0,(m.hpF??1)-d/Math.max(1,m.max||d*20));m.pend=1}}
const cdMine=G=>G.heroes[cdId()];
function cdNear(G,x,z,r){let b=null,bd=r*r;for(const m of G.mon){if(m.dead)continue;const d=(m.rx-x)**2+(m.rz-z)**2;if(d<bd){bd=d;b=m}}return b}
function cdHeroDmg(G){const h=cdMine(G);return h.dmg*(G.buf.dmg>0?2:1)*(.9+Math.random()*.2)}
function cdStrike(G,manual){const h=cdMine(G);if(!h||h.down)return;const m=cdNear(G,h.x,h.z,h.rng+(manual?.6:0));if(!m){if(manual){h.atkT=.3;h.atkF=1;sfx('sword')}return}
  h.ry=Math.atan2(m.rx-h.x,m.rz-h.z);const cr=Math.random()<.12,d=cdHeroDmg(G)*(manual?.8:1)*(cr?2:1);cdDeal(G,m,d);cdPop(m.rx,m.rz,fmt(Math.round(d)),cr?'crit':'');h.atkT=.35;h.atkF=1;
  if(h.rng>3)cdBolt(G,h.x,h.z,m.rx,m.rz,h.c==='mage'?0xb07cff:0xffe07a);sfx(cr?'crit':'hit')}
/* spells from the deck */
function cdCast(j){const G=CG;if(!G||G.over)return;const c=G.deck[j],h=cdMine(G);if(!c||!h||h.down)return;const cost=CEF[c.k]?CEF[c.k].c:3;if(G.e<cost){cdSay('Pas assez d\'énergie ⚡','bad');sfx('miss');return}
  if((G.cast[j]||0)>0)return;G.e-=cost;G.cast[j]=2;const k=c.k,S2=CDSP[k],tg=cdNear(G,h.x,h.z,9),tx=tg?tg.rx:h.x,tz=tg?tg.rz:h.z,hd=cdHeroDmg(G);sfx('skill');vib(15);cdSay(S2.n+' !','good');
  const aoe=(x,z,r,mul)=>{for(const m of G.mon)if(!m.dead&&(m.rx-x)**2+(m.rz-z)**2<r*r){const d=hd*mul;cdDeal(G,m,d);cdPop(m.rx,m.rz,fmt(Math.round(d)),'crit')}};
  if(S2.team){if(G.net)lvCast(G.net,'fx',{k,id:cdId()});cdTeamFx(k,cdId());return}
  if(k==='galva'){h.hp=Math.min(h.max,h.hp+h.max*.4);G.buf.dmg=Math.max(G.buf.dmg,10);cdVfxL('heal',h.x,h.z)}
  else if(k==='saut'){const dx=Math.sin(h.ry),dz=Math.cos(h.ry);let nx=h.x+dx*4.5,nz=h.z+dz*4.5;if(!cdWalk(nx,nz,G)){nx=tx;nz=tz}if(cdWalk(nx,nz,G)){h.x=nx;h.z=nz}aoe(h.x,h.z,2.6,4);cdVfxL('boom',h.x,h.z)}
  else if(k==='renf'){for(let a=0;a<2;a++)G.allies.push({x:h.x+(a?1:-1),z:h.z+.8,t:15,cd:.5,vis:null});cdAllyVis(G)}
  else if(k==='leurre'||k==='gel'||k==='belier'){if(G.host)cdCastHost(G,k,h.x,h.z,cdId(),h.ry);else lvCast(G.net,'cast',{k,x:h.x,z:h.z,id:cdId(),r:h.ry});if(k==='belier')aoe(h.x+Math.sin(h.ry)*1.5,h.z+Math.cos(h.ry)*1.5,2.4,2.5);cdVfxL(k==='gel'?'ice':k==='leurre'?'decoy':'boom',h.x,h.z)}
  else if(k==='fleches'){aoe(tx,tz,3,3);cdVfxL('arrows',tx,tz)}
  else if(k==='perce'){let b=null;for(const m of G.mon)if(!m.dead&&(m.rx-h.x)**2+(m.rz-h.z)**2<100&&(!b||(m.max||1)>(b.max||1)))b=m;if(b){const d=hd*8;cdDeal(G,b,d);cdPop(b.rx,b.rz,fmt(Math.round(d)),'crit');cdBolt(G,h.x,h.z,b.rx,b.rz,0xfff0a0)}}
  else if(k==='bombe'){aoe(tx,tz,3.5,6);cdVfxL('boom',tx,tz)}
  else if(k==='sort'){aoe(h.x,h.z,3.8,4);cdVfxL(h.c==='mage'?'ice':'boom',h.x,h.z)}}
function cdVfxL(k,x,z){cdVfx(k,x,z);const G=CG;if(G&&G.net)lvCast(G.net,'vfx',{k,x:+x.toFixed(1),z:+z.toFixed(1)})}
function cdTeamFx(k,by){const G=CG;if(!G)return;const h=cdMine(G);
  if(k==='rage')G.buf.dmg=Math.max(G.buf.dmg,8);else if(k==='hate')G.buf.spd=Math.max(G.buf.spd,8);else if(k==='bouclier')G.buf.shd=Math.max(G.buf.shd,10);
  else if(k==='soin'||k==='mythe'){if(h&&!h.down){h.hp=Math.min(h.max,h.hp+h.max*(k==='mythe'?.5:.4));h.hpF=h.hp/h.max}if(k==='mythe')G.buf.dmg=Math.max(G.buf.dmg,10)}
  const who=G.heroes[by];if(by!==cdId()&&who)cdSay(`${who.n} : ${CDSP[k]?CDSP[k].n:k} !`,'good');if(h)cdVfx(k==='soin'||k==='mythe'?'heal':k==='bouclier'?'shield':'buff',h.x,h.z)}
/* host: spells that change the monsters (freeze, decoy, knock back) */
function cdCastHost(G,k,x,z,by,ry){if(k==='gel'){for(const m of G.mon)if(!m.dead&&(m.x-x)**2+(m.z-z)**2<25)m.fz=4}
  else if(k==='leurre')G.decoy={x,z,t:6};
  else if(k==='belier'){const dx=Math.sin(ry||0),dz=Math.cos(ry||0);for(const m of G.mon)if(!m.dead&&(m.x-x)**2+(m.z-z)**2<12){const nx=m.x+dx*2.5,nz=m.z+dz*2.5;if(cdWalk(nx,nz,G)){m.x=nx;m.z=nz}}}}
function cdAllyVis(G){for(const a of G.allies)if(!a.vis&&!a.ld){a.ld=1;loadChar('Knight').then(g=>{if(CG!==G||a.t<=0){freeObj(g.scene);return}g.scene.scale.setScalar(.42);G.r.sc.add(g.scene);const mx=new G.r.T.AnimationMixer(g.scene),acts={};for(const c of g.animations)acts[c.name]=mx.clipAction(c);a.vis={o:g.scene,mx,acts,cur:null};cdAnim(a.vis,'Idle')}).catch(()=>{})}}
/* effects: rings, bolts, floating numbers */
function cdVfx(k,x,z){const G=CG;if(!G||!G.r)return;const T=G.r.T,col={heal:0x7cff9a,shield:0x9ff4ff,buff:0xffd23f,boom:0xff7a2e,ice:0x9fe0ff,arrows:0xffe07a,decoy:0xff5bb8}[k]||0xffffff;
  const m=new T.Mesh(new T.RingGeometry(.3,.55,32),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.08,z);G.r.sc.add(m);
  G.fx.push({o:m,t:0,d:k==='boom'?.5:.7,s:k==='boom'||k==='arrows'?7:k==='ice'?9:4});if(k==='boom'){sfx('boom');shake()}}
function cdBolt(G,x0,z0,x1,z1,c){const T=G.r.T,m=new T.Mesh(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({color:c}));m.position.set(x0,.9,z0);G.r.sc.add(m);G.fx.push({o:m,t:0,d:.25,bolt:[x0,z0,x1,z1]})}
function cdPop(x,z,txt,cls){const G=CG;if(!G)return;const el=document.createElement('div');el.className='cdnum '+(cls||'');el.textContent=txt;$('cdfx').appendChild(el);G.pops.push({el,x,z,t:0});if(G.pops.length>24){const p=G.pops.shift();p.el.remove()}}
function cdSay(t,c){const el=$('cdmsg');if(!el)return;el.textContent=t;el.className='on '+(c||'');clearTimeout(cdSay.t);cdSay.t=setTimeout(()=>{el.className=''},1800)}
function cdDropHero(G,id){const h=G.heroes[id];if(!h)return;if(h.vis)freeObj(h.vis.o);if(h.bar)h.bar.remove();delete G.heroes[id];cdSay(`${h.n} a quitté le donjon`,'bad')}
/* host: monster brains */
function cdHostStep(G,dt){const hs=Object.values(G.heroes).filter(h=>!h.down);if(G.decoy){G.decoy.t-=dt;if(G.decoy.t<=0)G.decoy=null}
  for(const m of G.mon){if(m.dead||m.room!==G.act&&!(m.room<G.act))continue;const E=CDMON[m.ty];if(m.fz>0){m.fz-=dt;continue}
    let tg=null,bd=1e9;if(G.decoy&&(G.decoy.x-m.x)**2+(G.decoy.z-m.z)**2<64)tg={x:G.decoy.x,z:G.decoy.z,decoy:1};else for(const h of hs){const d=(h.x-m.x)**2+(h.z-m.z)**2;if(d<bd&&d<14*14){bd=d;tg=h}}
    for(const a of G.allies)if(a.t>0){const d=(a.x-m.x)**2+(a.z-m.z)**2;if(d<bd&&d<4){bd=d;tg={x:a.x,z:a.z,ally:a}}}
    m.mv=false;if(!tg)continue;const dx=tg.x-m.x,dz=tg.z-m.z,d=Math.hypot(dx,dz);m.ry=Math.atan2(dx,dz);
    if(d>E.rng*.9){const s=E.sp*dt/Math.max(.01,d),nx=m.x+dx*s,nz=m.z+dz*s;if(cdWalk(nx,nz,G)){m.x=nx;m.z=nz}else if(cdWalk(nx,m.z,G))m.x=nx;else if(cdWalk(m.x,nz,G))m.z=nz;m.mv=true}
    m.cd-=dt;if(d<=E.rng&&m.cd<=0){m.cd=E.boss?1.6:1.3+Math.random()*.4;m.atk=1;if(tg.decoy||tg.ally)continue;const dmg=m.dmg*(.85+Math.random()*.3);
      if(E.bolt)cdBolt(G,m.x,m.z,tg.x,tg.z,E.bolt);if(tg.id===cdId())setTimeout(()=>cdHurt(dmg,m.id),E.bolt?250:120);else if(G.net)lvCast(G.net,'hit',{to:tg.id,d:Math.round(dmg),m:m.id})}}
  /* keep monsters apart */
  const L=G.mon.filter(m=>!m.dead);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),mn=CDMON[a.ty].boss||CDMON[b.ty].boss?1.4:.8;if(d<mn&&d>.001){const p=(mn-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p}}
  /* next room starts when a hero walks in */
  const nx=G.act;if(!(G.spawned&&G.spawned[nx])&&hs.some(h=>h.z<cdZ(nx)+5.4))cdRoomSpawn(G,nx);
  if(G.spawned&&G.spawned[nx])cdRoomCheck(G);
  if(!hs.length&&(G.n>1||G.selfRev<=0)){if(G.net)lvCast(G.net,'end',{win:0});cdEnd(false,'Toute l\'équipe est tombée…')}}
function cdLoop(now){const G=CG;if(!G||G.over)return;const dt=Math.min(.05,(now-G.last)/1000);G.last=now;G.t+=dt;const me=cdMine(G);
  /* my hero: joystick / keys, auto attack, revive */
  if(me&&!me.down){let ix=0,iz=0;if(G.joy){ix=G.joy.x;iz=G.joy.y}const K=G.keys;if(K.l)ix-=1;if(K.r)ix+=1;if(K.u)iz-=1;if(K.d)iz+=1;const il=Math.hypot(ix,iz);
    me.mv=il>.15;if(me.mv){const sp=3.6*(G.buf.spd>0?1.6:1)*Math.min(1,il)*dt;ix/=Math.max(1,il);iz/=Math.max(1,il);const nx=me.x+ix*sp,nz=me.z+iz*sp;
      if(cdWalk(nx,nz,G)){me.x=nx;me.z=nz}else if(cdWalk(nx,me.z,G))me.x=nx;else if(cdWalk(me.x,nz,G))me.z=nz;me.ry=Math.atan2(ix,iz)}
    me.atkCd-=dt*(G.buf.spd>0?1.5:1);if(me.atkCd<=0){const m=cdNear(G,me.x,me.z,me.rng);if(m){me.atkCd=me.c==='guerrier'?.8:.95;cdStrike(G,false)}}}
  if(me&&me.down){G.downT+=dt;let near=false;for(const h of Object.values(G.heroes))if(!h.me&&!h.down&&(h.x-me.x)**2+(h.z-me.z)**2<2.4)near=true;
    if(near)G.revT+=dt;const solo=G.n===1;if(G.revT>=2.5||(solo&&G.selfRev>0&&G.downT>6)){if(!(G.revT>=2.5))G.selfRev--;me.down=false;me.hp=me.max*.4;me.hpF=.4;cdSay('Tu te relèves !','good');sfx('claim')}
    else if(solo&&G.selfRev<=0&&!G.net&&G.downT>1.5){cdEnd(false,'Ton héros est tombé…');return}}
  G.tapCd-=dt;G.e=Math.min(G.em,G.e+dt*.55);for(const k in G.buf)G.buf[k]=Math.max(0,G.buf[k]-dt);for(const j in G.cast)G.cast[j]=Math.max(0,G.cast[j]-dt);
  for(const a of G.allies){if(a.t<=0)continue;a.t-=dt;const m=cdNear(G,a.x,a.z,9);if(m){const dx=m.rx-a.x,dz=m.rz-a.z,d=Math.hypot(dx,dz);a.ry=Math.atan2(dx,dz);if(d>1.2){a.x+=dx/d*3*dt;a.z+=dz/d*3*dt;a.mv=1}else{a.mv=0;a.cd-=dt;if(a.cd<=0){a.cd=1;const d2=cdHeroDmg(G)*.6;cdDeal(G,m,d2);cdPop(m.rx,m.rz,fmt(Math.round(d2)),'al');a.atk=.3}}}
    else if(me){const dx=me.x+1-a.x,dz=me.z+1-a.z,d=Math.hypot(dx,dz);a.mv=d>1;if(d>1){a.x+=dx/d*3*dt;a.z+=dz/d*3*dt;a.ry=Math.atan2(dx,dz)}}
    if(a.t<=0&&a.vis){freeObj(a.vis.o);a.vis=null}}
  if(G.host)cdHostStep(G,dt);if(G.over)return;
  /* network */
  if(G.net){G.pT-=dt;if(G.pT<=0&&me){G.pT=.12;lvCast(G.net,'p',{id:cdId(),x:+me.x.toFixed(2),z:+me.z.toFixed(2),r:+me.ry.toFixed(2),h:+(me.hp/me.max).toFixed(3),dn:me.down?1:0,mv:me.mv?1:0,a:me.atkF?1:0});me.atkF=0}
    G.dqT-=dt;if(G.dqT<=0&&G.dq.length&&!G.host){G.dqT=.15;const agg={};for(const [id,d] of G.dq)agg[id]=(agg[id]||0)+d;G.dq=[];lvCast(G.net,'dmg',{id:cdId(),l:Object.entries(agg).map(([id,d])=>[+id,d])})}
    if(G.host){G.sT-=dt;if(G.sT<=0){G.sT=.12;lvCast(G.net,'s',{r:G.act,g:Object.keys(G.gate).map(Number),m:G.mon.filter(m=>!m.dead).map(m=>[m.id,m.ty,Math.round(m.x*10),Math.round(m.z*10),Math.round(m.hp/m.max*1000),(m.fz>0?1:0)|(m.atk?2:0)])});for(const m of G.mon)m.atk=0}
      const now2=Date.now();for(const h of Object.values(G.heroes))if(!h.me&&now2-h.seen>9000)cdDropHero(G,h.id)}
    else if(Date.now()-(G.seenH||Date.now())>9000&&G.t>10){cdEnd(false,'Connexion perdue avec le chef du groupe.');return}
    if(!G.host&&!G.seenH)G.seenH=Date.now()}
  cdDraw(G,dt);requestAnimationFrame(cdLoop)}
function cdDraw(G,dt){const r=G.r;if(!r)return;const me=cdMine(G);const T=r.T;
  for(const h of Object.values(G.heroes)){if(!h.me){const k=Math.min(1,dt*10);h.x+=(h.tx-h.x)*k;h.z+=(h.tz-h.z)*k}const v=h.vis;if(!v)continue;v.o.position.set(h.x,0,h.z);
    v.o.rotation.y+=((h.ry-v.o.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*12);v.o.rotation.z=h.down?Math.PI/2:0;v.o.position.y=h.down?.3:0;
    h.atkT=Math.max(0,(h.atkT||0)-dt);cdAnim(v,h.down?'Idle':h.atkT>0&&v.atk?v.atk:h.mv?'Walking_A':'Idle');v.mx.update(dt*(G.buf.spd>0&&h.me?1.4:1))}
  for(const m of G.mon){if(!G.host){const k=Math.min(1,dt*9);const ox=m.rx,oz=m.rz;m.rx+=(m.x-m.rx)*k;m.rz+=(m.z-m.rz)*k;m.mv=Math.hypot(m.rx-ox,m.rz-oz)>dt*.3}else{m.rx=m.x;m.rz=m.z}
    const v=m.vis;if(!v)continue;if(m.dead){m.dieT=(m.dieT||0)+dt;v.o.scale.setScalar(CDMON[m.ty].sc*Math.max(0,1-m.dieT*2.5));v.o.position.y=-m.dieT;if(m.dieT>.45){freeObj(v.o);m.vis=null;if(m.bar){m.bar.remove();m.bar=null}}continue}
    v.o.position.set(m.rx,0,m.rz);if(m.ry!=null)v.o.rotation.y=m.ry;else if(me)v.o.rotation.y=Math.atan2(me.x-m.rx,me.z-m.rz);
    m.atkT=Math.max(0,(m.atkT||0)-dt);if(m.atk&&G.host)m.atkT=.3;v.o.position.y=m.atkT>0?.12:0;cdAnim(v,m.mv?v.w:'Idle_Combat');v.mx.update(m.fz>0?0:dt)}
  for(const a of G.allies){if(!a.vis)continue;a.vis.o.position.set(a.x,0,a.z);a.vis.o.rotation.y=a.ry||0;a.atk=Math.max(0,(a.atk||0)-dt);cdAnim(a.vis,a.atk>0?'1H_Melee_Attack_Chop':a.mv?'Walking_A':'Idle');a.vis.mx.update(dt)}
  for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];f.t+=dt;const k=f.t/f.d;if(f.bolt){const [x0,z0,x1,z1]=f.bolt;f.o.position.set(x0+(x1-x0)*k,.9,z0+(z1-z0)*k)}else{f.o.scale.setScalar(1+k*f.s);f.o.material.opacity=.9*(1-k)}if(k>=1){freeObj(f.o);G.fx.splice(i,1)}}
  /* gates rise, torches of the current room, camera follows my hero */
  r.gates.forEach((g,i)=>{const up=G.gate[i]?1:0;g.position.y+=((up?-2.2:0)-g.position.y)*Math.min(1,dt*3)});
  const ri=me?Math.max(0,Math.min(CDROOMS-1,Math.round(-me.z/18))):0;r.torch[0].position.set(-3,2,cdZ(ri)-5);r.torch[1].position.set(3,2,cdZ(ri)-5);r.torch[2].position.set(0,2.4,cdZ(ri)+2);
  if(me){const cx=me.x*.6,cz=me.z;r.cam.position.x+=(cx-r.cam.position.x)*Math.min(1,dt*5);const ch=r.cam.aspect<1?8.6:7.2,cd=ch*.72;r.cam.position.y=ch;r.cam.position.z+=(cz+cd-r.cam.position.z)*Math.min(1,dt*5);r.cam.lookAt(r.cam.position.x,.6,r.cam.position.z-cd);
    r.sun.position.set(me.x+4,12,me.z+6);r.sun.target.position.set(me.x,0,me.z);r.sun.target.updateMatrixWorld()}
  r.R.render(r.sc,r.cam);
  /* screen overlays */
  const W=r.R.domElement.clientWidth,H=r.R.domElement.clientHeight,v3=new T.Vector3(),pr=(x,y,z)=>{v3.set(x,y,z).project(r.cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H,v3.z<1]};
  for(const h of Object.values(G.heroes)){if(!h.bar)continue;const [sx,sy,ok]=pr(h.x,1.55,h.z);h.bar.style.transform=`translate(${sx}px,${sy}px)`;h.bar.style.display=ok?'':'none';h.bar.querySelector('i').style.setProperty('--f',h.me?h.hp/h.max:h.hpF);h.bar.classList.toggle('down',!!h.down)}
  for(const m of G.mon){if(!m.bar)continue;const [sx,sy,ok]=pr(m.rx,CDMON[m.ty].boss?2.6:1.35,m.rz);m.bar.style.transform=`translate(${sx}px,${sy}px)`;m.bar.style.display=ok?'':'none';m.bar.querySelector('i').style.setProperty('--f',G.host?m.hp/m.max:(m.hpF??1));m.bar.classList.toggle('fz',m.fz>0)}
  for(let i=G.pops.length-1;i>=0;i--){const p=G.pops[i];p.t+=dt;const [sx,sy]=pr(p.x,1.6+p.t*1.2,p.z);p.el.style.transform=`translate(${sx}px,${sy}px)`;p.el.style.opacity=1-p.t/.9;if(p.t>.9){p.el.remove();G.pops.splice(i,1)}}
  if(!G.uiT||G.t-G.uiT>.1){G.uiT=G.t;$('cdroom').textContent=`${G.th.n} · ${G.act>=CDROOMS-1?'salle du boss':'salle '+(G.act+1)+' / '+CDROOMS}`;
    $('cdteam').innerHTML=Object.values(G.heroes).map(h=>`<div class="${h.down?'down':''}"><b>${esc(h.n)}</b><i style="--f:${h.me?h.hp/h.max:h.hpF}"></i></div>`).join('');
    $('cdnrg').style.transform=`scaleX(${G.e/G.em})`;$('cdnrgt').textContent='⚡ '+Math.floor(G.e);
    document.querySelectorAll('#cdcards .cdc').forEach((b,j)=>{const c=G.deck[j],cost=CEF[c.k]?CEF[c.k].c:3;b.disabled=G.e<cost||(G.cast[j]||0)>0||(me&&me.down);});
    $('cdhit').classList.toggle('off',!!(me&&me.down));const bf=$('cdcv');bf.classList.toggle('rage',G.buf.dmg>0);bf.classList.toggle('shd',G.buf.shd>0)}}
function cdEnd(win,why){const G=CG;if(!G||G.over)return;G.over=true;window.removeEventListener('resize',cdResize);
  const g=cdGet(),L=G.L;let rw='';if(win){g.runs++;const k=g.runs<=3?1:.25,gold=Math.round(goldOf(Math.max(5,S.maxZone))*goldMult()*40*(1+L*.3)*k),st=Math.round((4+L)*k),du=Math.round((40+10*L)*k);
    S.gold+=gold;S.stats.earned+=gold;S.stars+=st;S.dust=(S.dust||0)+du;if(L>g.best){g.best=L;S.packs=(S.packs||0)+1}if(G.n>1)S.stats.cdco=(S.stats.cdco||0)+1;S.stats.cdw=(S.stats.cdw||0)+1;try{seaAdd(10)}catch(e){}
    rw=`<div class="chips" style="justify-content:center"><span>${COIN}+${fmt(gold)}</span><span>${STAR}+${st}</span><span>+${du} poussière</span>${L===g.best&&k===1?`<span>${mpk()}1</span>`:''}</div>${k<1?'<p class="note">Récompenses réduites après 3 victoires dans la journée.</p>':''}`}
  save();sfx(win?'win':'fail');
  setTimeout(()=>{const d=$('cdg');if(d){if(G.r){for(const h of Object.values(G.heroes))if(h.vis)freeObj(h.vis.o);for(const m of G.mon)if(m.vis)freeObj(m.vis.o);G.r.R.dispose()}d.remove()}
    CG=null;if(G.net){cdLeave()}CD.st='';
    showModal(`<h2>${win?'Donjon terminé !':'Défaite…'}</h2><p>${win?`Le Roi d'os du niveau ${L} est vaincu${G.n>1?' grâce à ton équipe':''} !`:why||'Le donjon a eu raison de toi.'}</p>${rw}<p class="note">${G.kills} monstres vaincus</p><div class="vbtns"><button class="big" data-cdmenu>Rejouer</button><button class="vb2" data-close>Fermer</button></div>`)},win?1200:600)}
/* controls */
document.addEventListener('click',e=>{const b=e.target.closest('[data-cdsolo],[data-cdnew],[data-cdjoin],[data-cdgo],[data-cdquit],[data-cdinv],[data-cdacc],[data-cdmenu],[data-cdl]');if(!b)return;
  if(b.dataset.cdl){const g=cdGet();CD.L=Math.max(1,Math.min(g.best+1,(CD.L||1)+(+b.dataset.cdl)));cdMenu();return}
  if(b.dataset.cdsolo!==undefined){const L=CD.L||1;cdStart([cdProf()],L,Math.floor(Math.random()*CDTH.length),null);return}
  if(b.dataset.cdnew!==undefined){cdCreate();return}
  if(b.dataset.cdjoin){cdJoin(b.dataset.cdjoin);return}
  if(b.dataset.cdgo!==undefined&&CD.host){const th=Math.floor(Math.random()*CDTH.length);lvCast(CD.room,'go',{m:CD.mem,L:CD.L,th,host:cdId()});cdStart(CD.mem.slice(),CD.L,th,CD.room,cdId());return}
  if(b.dataset.cdquit!==undefined){cdLeave();$('modal').classList.remove('on');return}
  if(b.dataset.cdinv){cdInvite(b.dataset.cdinv);return}
  if(b.dataset.cdacc!==undefined){const p=CD.pend;CD.pend=null;if(p&&Date.now()-p.t<60000)cdJoin(p.room);else{toast('Cette invitation a expiré','');$('modal').classList.remove('on')}return}
  if(b.dataset.cdmenu!==undefined){cdMenu();return}});
document.addEventListener('pointerdown',e=>{const G=CG;if(!G||G.over)return;
  if(e.target.closest('#cdx')){if(G.net)lvCast(G.net,'bye',{id:cdId()});if(G.host&&G.net)lvCast(G.net,'end',{win:0});cdEnd(false,'Tu as quitté le donjon.');return}
  if(e.target.closest('#cdhit')){e.preventDefault();if(G.tapCd<=0){G.tapCd=.28;cdStrike(G,true)}return}
  const c=e.target.closest('[data-cdc]');if(c){e.preventDefault();cdCast(+c.dataset.cdc);return}
  if(e.target.closest('#cdcv,#cdjoy')&&e.clientX<innerWidth*.6){e.preventDefault();G.joy={x:0,y:0,ox:e.clientX,oy:e.clientY,id:e.pointerId};const j=$('cdjoy');j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.classList.add('on')}});
document.addEventListener('pointermove',e=>{const G=CG,j=G&&G.joy;if(!j||j.id!==e.pointerId)return;const dx=e.clientX-j.ox,dy=e.clientY-j.oy,d=Math.hypot(dx,dy),R=50;j.x=dx/R;j.y=dy/R;if(d>R){j.x=dx/d;j.y=dy/d}
  const k=$('cdjoy').firstElementChild;k.style.transform=`translate(${j.x*R}px,${j.y*R}px)`});
{const up=e=>{const G=CG;if(G&&G.joy&&G.joy.id===e.pointerId){G.joy=null;const j=$('cdjoy');j.classList.remove('on');j.firstElementChild.style.transform=''}};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)}
{const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',q:'l',a:'l',d:'r',z:'u',w:'u',s:'d'};
  document.addEventListener('keydown',e=>{const G=CG;if(!G)return;const k=KM[e.key]||KM[e.key&&e.key.toLowerCase()];if(k){G.keys[k]=1;e.preventDefault()}else if(e.key===' '){e.preventDefault();if(G.tapCd<=0){G.tapCd=.28;cdStrike(G,true)}}else if(/^[1-5]$/.test(e.key))cdCast(+e.key-1)});
  document.addEventListener('keyup',e=>{const G=CG;if(!G)return;const k=KM[e.key]||KM[e.key&&e.key.toLowerCase()];if(k)G.keys[k]=0})}
