/* ---------- challenge zones (v1.1): 3 per day, each with a special rule ---------- */
const CHUNLOCK=15;
const CHP=[
  {k:'solo',n:'Bras seuls',d:'Tes alliés se reposent : seuls tes coups comptent.',need:10,T:60,zo:-8,noAllies:1},
  {k:'rush',n:'Course folle',d:'Bats 20 monstres en 45 secondes.',need:20,T:45,zo:-12},
  {k:'armor',n:'Mur de boucliers',d:'Tous les monstres sont blindés : tes coups font ×0,4.',need:12,T:60,zo:-6,af:'armor'},
  {k:'regen',n:'Increvables',d:'Tous les monstres se régénèrent.',need:12,T:60,zo:-6,af:'regen'},
  {k:'weak',n:'Œil de lynx',d:'Seuls les points faibles blessent les monstres, mais ils apparaissent souvent.',need:8,T:60,zo:-14,weakOnly:1},
  {k:'boss',n:'Boss enragé',d:'Un boss deux fois plus fort, et seulement 25 secondes.',need:1,T:25,zo:-4,boss:1,hpM:2},
  {k:'agile',n:'Insaisissables',d:'Tous les monstres esquivent 30 % de tes coups.',need:12,T:60,zo:-6,af:'agile'},
  {k:'giant',n:'Pays des géants',d:'Uniquement des géants : PV ×3, mais or ×3.',need:8,T:60,zo:-6,af:'giant'},
  {k:'glass',n:'Canon de verre',d:'Tes coups font ×3, mais tu n\'as que 30 secondes.',need:15,T:30,zo:-4,tapM:3}
];
let CH=null;
function ensureCh(){const d=dayKey();if(S.chd&&S.chd.day===d)return;const r=rng([...d].reduce((a,c)=>a*37+c.charCodeAt(0)|0,11)>>>0),pool=CHP.slice(),l=[];while(l.length<3){l.push(pool.splice(Math.floor(r()*pool.length),1)[0].k)}S.chd={day:d,list:l,done:{},bonus:false}}
function chZone(c){let z=Math.max(1,S.maxZone+c.zo);if(c.boss)z=Math.max(5,Math.floor(z/5)*5);else if(isBoss(z))z=Math.max(1,z-1);return z}
function chReward(c){const z=chZone(c);return{stars:3+Math.floor(z/25),gold:Math.round(goldOf(z)*goldMult()*40),dust:40+z*2}}
function chStart(k){
  ensureCh();if(CH||S.maxZone<CHUNLOCK||S.chd.done[k])return;const c=CHP.find(x=>x.k===k);if(!c)return;
  CH={c,z:chZone(c),prev:S.zone,prevAuto:S.auto,kills:0,t:c.T};S.auto=false;S.zone=CH.z;S.kills=0;applyBiome();spawn();
  if(c.weakOnly){hideWeak();nextWeak=Date.now()+300}
  if(S.opt.full===false){}$('chbar').classList.add('on');sfx('boss');vib(30);toast('Défi : '+c.n,'');full=true;
}
function chEnd(win){
  if(!CH)return;if(CH.dg){dgEnd(win);return}if(CH.cbg){cbEnd();return}const c=CH.c,z=CH.z;S.zone=CH.prev;S.auto=CH.prevAuto;S.kills=0;CH=null;$('chbar').classList.remove('on');applyBiome();spawn();full=true;dirty=true;
  if(!win){sfx('fail');showModal(`<h2>Défi raté</h2><p><b>${c.n}</b> : ${c.d}</p><p class="note">Renforce-toi et retente-le : tu as jusqu'à minuit.</p><button class="big" data-close>D'accord</button>`);return}
  const rw=chReward({...c,zo:z-S.maxZone});S.chd.done[c.k]=1;S.stars+=rw.stars;S.gold+=rw.gold;S.stats.earned+=rw.gold;S.dust=(S.dust||0)+rw.dust;
  let extra='';if(!S.chd.bonus&&S.chd.list.every(k=>S.chd.done[k])){S.chd.bonus=true;S.epacks=(S.epacks||0)+1;extra=`<span>${mpk(1)}Paquet épique (3 défis)</span>`}
  sfx('evolve');vib(60);giveGear('du défi');save();
  showModal(`<h2>Défi réussi !</h2><p><b>${c.n}</b></p><div class="chips" style="justify-content:center;margin:8px 0"><span>${STAR}+${rw.stars}</span><span>${COIN}+${fmt(rw.gold)}</span><span><i class="dusti" style="width:16px;height:16px;display:inline-block"></i>+${rw.dust}</span>${extra}</div><button class="big" data-close>Super !</button>`);
}

/* ---------- dungeons: 5 rooms in a row, the last one with a boss, 3 runs a day ---------- */
const DGUNLOCK=10,DGRUNS=3,DGROOMS=5;
let DGI=null,dgP=null;
function dgGet(){const d=dayKey();if(!S.dg)S.dg={lvl:1,best:0};if(S.dg.day!==d){S.dg.day=d;S.dg.runs=0}return S.dg}
function dgZone(){return Math.max(5,S.maxZone-12+2*Math.min(dgGet().lvl,10))}
function dgRoom(i,th=dgTheme(),L=dgGet().lvl){const boss=i===DGROOMS;return{k:'dg',dg:1,n:boss?`${th.n} · boss`:`${th.n} · salle ${i} / ${DGROOMS}`,d:'',need:boss?1:5+i,T:boss?35:40,zo:0,boss,hpM:(1+.12*(L-1))*(boss?1.5:1)}}
/* the dungeon rooms are rendered from KayKit Dungeon pieces: stone floor, walls, torches, banners and furniture */
function bakeDungeon(){
  if(dgP)return dgP;
  dgP=(async()=>{
    let out=await cget('dgi2');if(!out){
    await three();const T=G3.T,W=720,H=760;
    const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;
    out=[];
    for(let vv=0;vv<DGTH.length*2;vv++){const v=vv&1,th=DGTH[vv>>1];
      const sc=new T.Scene(),bg=new T.Color(v?0x1c0d14:0x120e1c);sc.background=bg;sc.fog=new T.Fog(bg,12,30);
      sc.add(new T.HemisphereLight(0x8a90c0,0x2a1a10,.55));const mn=new T.DirectionalLight(0xbfc8ff,.35);mn.position.set(4,10,6);sc.add(mn);
      const room=new T.Group();sc.add(room);const k=.5;
      const add=async(n,x,z,ry=0,s2=1,y=0)=>{const m=await model(n);m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(k*s2);room.add(m);return m};
      const size=async n=>{const m=await model(n);const b=new T.Box3().setFromObject(m);return b.getSize(new T.Vector3()).multiplyScalar(k)};
      const fs=await size('dg_floor'),fw=Math.max(.5,fs.x),fd=Math.max(.5,fs.z);
      for(let x=-14;x<=14;x+=fw)for(let z=-12;z<=8;z+=fd)await add('dg_floor',x,z);
      const ws=await size('dg_wall'),ww=Math.max(.5,ws.x);
      let i=0;for(let x=-14;x<=14;x+=ww,i++)await add(i%3===1?'dg_wall_arched':'dg_wall',x,-9);
      for(const x of [-ww*1.5,ww*1.5]){const t=await add('dg_torch_mounted',x,-8.7,0,1,1.4);const L=new T.PointLight(th.light||0xff9a40,2.2,9,1.6);L.position.set(x,1.9,-8);sc.add(L)}
      for(const x of [-5.2,5.2])for(const z of [-5,-1])await add('dg_column',x,z);
      await add(v?'dg_banner_patternA_red':'dg_banner_shield_blue',-ww*.5,-8.75);await add(v?'dg_banner_patternA_red':'dg_banner_shield_blue',ww*.5,-8.75);
      await add('dg_barrel_large',-4.3,-7.4,.4);await add('dg_box_stacked',4.2,-7.3,-.3);await add('dg_shelf_candles',-2.6,-8.6);
      await add('dg_table',3.6,-3.2,.5);await add('dg_candle_triple',-3.8,-2.6);
      if(v){const c=await add('dg_chest_gold',0,-7.6,0,1.4);const L=new T.PointLight(0xffc040,1.6,6,1.5);L.position.set(0,1.2,-6.5);sc.add(L)}
      room.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
      const cam=new T.PerspectiveCamera(38,W/H,.1,80);cam.position.set(0,3.4,9.5);cam.lookAt(0,1.4,-4);
      if(th.light){const L2=new T.PointLight(th.light,1.4,16,1.2);L2.position.set(0,3,-2);sc.add(L2)}
      R.render(sc,cam);out[vv]=R.domElement.toDataURL('image/jpeg',.86);
    }
    R.dispose();cset('dgi2',out)}
    DGI=out;return out;
  })().catch(e=>{console.error(e);dgP=null});
  return dgP;
}
async function dgStart(){
  const g=dgGet();if(CH||S.maxZone<DGUNLOCK||g.runs>=DGRUNS)return;
  toast('Préparation du donjon…','');await bakeDungeon();if(CH)return;
  g.runs++;const c=dgRoom(1),z=dgZone();
  CH={c,z,prev:S.zone,prevAuto:S.auto,kills:0,t:c.T,dg:{room:1,gold:0,stars:0,dust:0,th:dgTheme(),L:g.lvl}};S.auto=false;S.zone=z;S.kills=0;applyBiome();spawn();
  $('chbar').classList.add('on');sfx('boss');vib(30);toast('Donjon : salle 1','');full=true;dirty=true;
}
function dgRoomDone(){
  const d=CH.dg,z=CH.z;d.gold+=Math.round(goldOf(z)*goldMult()*15*d.room);d.dust+=20+5*d.room;d.stars+=d.room>=3?2:1;
  if(d.room>=DGROOMS){dgEnd(true);return}
  d.room++;CH.c=dgRoom(d.room,d.th,d.L);CH.kills=0;CH.t=CH.c.T;applyBiome();spawn();sfx('chest');vib(20);
  toast(d.room===DGROOMS?'La salle du boss !':`Salle ${d.room} / ${DGROOMS}`,'');full=true;
}
function dgEnd(win){
  if(!CH||!CH.dg)return;if(CH.dg.pt){ptEnd(win);return}const d=CH.dg,g=dgGet(),done=win?DGROOMS:d.room-1;
  S.zone=CH.prev;S.auto=CH.prevAuto;S.kills=0;CH=null;$('chbar').classList.remove('on');applyBiome();spawn();
  S.gold+=d.gold;S.stats.earned+=d.gold;S.stars+=d.stars;S.dust=(S.dust||0)+d.dust;g.best=Math.max(g.best||0,done);
  let ext='';if(win){g.lvl++;S.packs=(S.packs||0)+1;giveGear('dans le donjon');if(Math.random()<.5)giveRelic();ext=`<span>${mpk()}1</span>`;seaAdd(15)}
  sfx(win?'evolve':'fail');save();full=true;dirty=true;
  showModal(`<h2>${win?'Donjon terminé !':'Le donjon t\'a repoussé…'}</h2><p>${done} salle${done>1?'s':''} sur ${DGROOMS}${win?` · prochain donjon : niveau ${g.lvl}`:''}</p>
    <div class="chips" style="justify-content:center;margin:8px 0">${d.gold?`<span>${COIN}+${fmt(d.gold)}</span>`:''}${d.stars?`<span>${STAR}+${d.stars}</span>`:''}${d.dust?`<span>+${d.dust} poussière</span>`:''}${ext}</div>
    <p class="note">${DGRUNS-g.runs} entrée${DGRUNS-g.runs>1?'s':''} restante${DGRUNS-g.runs>1?'s':''} aujourd'hui.</p><button class="big" data-close>Continuer</button>`);
}

/* ---------- the portal to the Wild Lands: a new region with its own creatures (Quaternius models) ---------- */
const PTUNLOCK=30,PTRUNS=3;
const PTA=[
  {k:'marais',n:'Marais brumeux',mons:['rat','frog','snake'],boss:'frog',d:'Des rats, des serpents et des crapauds géants rôdent entre les saules.'},
  {k:'foret',n:'Forêt des géants',mons:['spider','wasp','rat'],boss:'spider',d:'Sous les arbres immenses, les araignées tissent leurs toiles.'},
  {k:'vallee',n:'Vallée du Tyran',mons:['raptor','wasp','snake'],boss:'trex',d:'Le territoire des raptors et de leur maître, le Tyran.'}];
let PTI=null,ptP=null;
function ptGet(){const d=dayKey();if(!S.pt)S.pt={area:0,lvl:1,best:0};if(S.pt.day!==d){S.pt.day=d;S.pt.runs=0}return S.pt}
const ptArea=()=>PTA[ptGet().area%PTA.length];
const ptZone=()=>Math.max(10,S.maxZone-8+3*Math.min(ptGet().lvl-1,10)+2*(ptGet().area%PTA.length));
/* rendered from Quaternius nature models (CC0): marsh, giant trees, palm valley, and the portal itself */
function bakePortal(){
  if(ptP)return ptP;
  ptP=(async()=>{
    let out=await cget('pti');if(!out){
    await three();const T=G3.T,W=720,H=760;
    const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;
    const SET=[{sky:0x9fb7a8,gr:0x4d6b3c,water:0x3d6f74,trees:['qn_willow_1','qn_willow_2','qn_commontree_dead_1'],small:['qn_plant_1','qn_plant_3','qn_rock_moss_1','qn_rock_moss_3','qn_treestump_moss','qn_woodlog_moss','qn_grass'],pads:1},
      {sky:0x8fd3ff,gr:0x5e8f3b,trees:['qn_commontree_1','qn_commontree_3','qn_birchtree_1'],small:['qn_bush_1','qn_bushberries_1','qn_flowers','qn_rock_1','qn_plant_2','qn_grass']},
      {sky:0xffd8a0,gr:0xc9a467,trees:['qn_palmtree_1','qn_palmtree_2','qn_commontree_dead_1'],small:['qn_rock_3','qn_rock_5','qn_plant_5','qn_grass_2']},
      {sky:0x2a1f4a,gr:0x4f7a3a,trees:['qn_commontree_1','qn_birchtree_1'],small:['qn_bush_1','qn_flowers','qn_rock_moss_1'],portal:1}];
    out=[];
    for(const [i,P] of SET.entries()){
      const sc=new T.Scene(),sky=new T.Color(P.sky);sc.background=sky;sc.fog=new T.Fog(sky,14,38);
      sc.add(new T.HemisphereLight(0xeaf4ff,0x4a4030,P.portal?.45:.75));const sun=new T.DirectionalLight(0xfff0d8,P.portal?.4:1);sun.position.set(-6,14,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20});sc.add(sun);
      const gnd=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:P.gr,roughness:1}));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;sc.add(gnd);
      if(P.water){const w=new T.Mesh(new T.CircleGeometry(4.5,40),new T.MeshStandardMaterial({color:P.water,roughness:.3}));w.rotation.x=-Math.PI/2;w.position.set(-4,.02,-7);sc.add(w)}
      const rr=rng(7+i*31),add=async(n,x,z,s2)=>{const m=await model(n);m.position.set(x,0,z);m.rotation.y=rr()*6;m.scale.setScalar(s2);m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});sc.add(m);return m};
      for(let k=0;k<22;k++){const z=-22+rr()*20,x=(rr()<.5?-1:1)*(3+rr()*12);await add(P.trees[k%P.trees.length],x,z,.55+rr()*.35)}
      for(let k=0;k<40;k++){const z=-14+rr()*16,x=(rr()*2-1)*12;if(Math.abs(x)<2.6&&z>-5)continue;await add(P.small[k%P.small.length],x,z,.5+rr()*.5)}
      if(P.pads)for(let k=0;k<7;k++)await add('qn_lilypad',-4+(rr()*2-1)*3.2,-7+(rr()*2-1)*3.2,.6);
      if(P.portal){const a=await add('hw_arch',0,-5,1);a.rotation.y=0;a.updateMatrixWorld(true);let bx=new T.Box3().setFromObject(a),sz=bx.getSize(new T.Vector3());a.scale.setScalar(3.4/Math.max(sz.x,.01));a.updateMatrixWorld(true);bx=new T.Box3().setFromObject(a);sz=bx.getSize(new T.Vector3());a.position.y-=bx.min.y;const cy=sz.y*.42;
        const disc=new T.Mesh(new T.CircleGeometry(sz.x*.3,40),new T.MeshBasicMaterial({color:0xb06bff,transparent:true,opacity:.8}));disc.position.set(0,cy,-5+(bx.max.z-bx.min.z)*.1);sc.add(disc);
        const L=new T.PointLight(0xc08bff,3,12,1.4);L.position.set(0,cy,-3.5);sc.add(L)}
      const cam=new T.PerspectiveCamera(38,W/H,.1,80);cam.position.set(0,3.4,9.5);cam.lookAt(0,1.4,-4);
      R.render(sc,cam);out[i]=R.domElement.toDataURL('image/jpeg',.86);
    }
    R.dispose();cset('pti',out)}
    PTI=out;return out;
  })().catch(e=>{console.error(e);ptP=null});
  return ptP;
}
async function ptStart(){
  const g=ptGet();if(CH||S.maxZone<PTUNLOCK||g.runs>=PTRUNS)return;
  toast('Lumi traverse le portail…','');await Promise.all([bakePortal(),bakeCreatures()]);if(CH)return;
  g.runs++;const th=ptArea(),L=g.lvl+g.area%PTA.length,c=dgRoom(1,th,L),z=ptZone();
  CH={c,z,prev:S.zone,prevAuto:S.auto,kills:0,t:c.T,dg:{room:1,gold:0,stars:0,dust:0,th,L,pt:1}};S.auto=false;S.zone=z;S.kills=0;applyBiome();spawn();
  $('chbar').classList.add('on');sfx('door');vib(30);toast(th.n+' : salle 1','');full=true;dirty=true;
}
function ptEnd(win){
  const d=CH.dg,g=ptGet(),done=win?DGROOMS:d.room-1,th=d.th;
  S.zone=CH.prev;S.auto=CH.prevAuto;S.kills=0;CH=null;$('chbar').classList.remove('on');applyBiome();spawn();
  const ess=done*2,el=biome(S.maxZone).el;S.gold+=d.gold;S.stats.earned+=d.gold;S.stars+=d.stars;S.dust=(S.dust||0)+d.dust;S.ess[el]+=ess;S.stats.essG+=ess;g.best=Math.max(g.best||0,done);
  let ext='',next='';if(win){g.area++;if(g.area%PTA.length===0){g.lvl++;S.epacks=(S.epacks||0)+1;ext=`<span>${mpk(1)}1</span>`}else{S.packs=(S.packs||0)+1;ext=`<span>${mpk()}1</span>`}giveGear('dans les Terres sauvages');seaAdd(20);
    next=g.area%PTA.length===0?`Les Terres sauvages deviennent plus dangereuses : niveau ${g.lvl}.`:`Nouvelle zone ouverte : ${ptArea().n}.`}
  sfx(win?'evolve':'fail');save();full=true;dirty=true;
  showModal(`${PTI?`<div class="plimg" style="background-image:url(${PTI[PTA.indexOf(th)]})"></div>`:''}<h2>${win?th.n+' : terminé !':'Retour au village…'}</h2><p>${done} salle${done>1?'s':''} sur ${DGROOMS}. ${next}</p>
    <div class="chips" style="justify-content:center;margin:8px 0">${d.gold?`<span>${COIN}+${fmt(d.gold)}</span>`:''}${d.stars?`<span>${STAR}+${d.stars}</span>`:''}${ess?`<span>${elIcon(el)}+${ess}</span>`:''}${ext}</div>
    <p class="note">${PTRUNS-g.runs} passage${PTRUNS-g.runs>1?'s':''} restant${PTRUNS-g.runs>1?'s':''} aujourd'hui.</p><button class="big" data-close>Continuer</button>`);
}
function ptHtml(){
  if(S.maxZone<PTUNLOCK)return `<div class="ph"><div><h2>Portail</h2><p>Un éclat de l'Étoile ouvrira un passage à la zone ${PTUNLOCK}…</p></div></div>`;
  const g=ptGet(),left=PTRUNS-g.runs,cur=g.area%PTA.length;
  return `<div class="ph"><div><h2>Portail des Terres sauvages</h2><p>Une région au-delà du portail · niveau ${g.lvl} · ${left} passage${left>1?'s':''} aujourd'hui</p></div></div>
  ${PTA.map((a,i)=>`<div class="mis ${i===cur&&left&&!CH?'done':''}" ${i>cur&&g.lvl===1?'style="opacity:.5"':''}><h3>${i<cur||g.lvl>1&&i!==cur?'✓ ':''}${a.n}</h3><p class="note" style="margin:0 0 6px">${a.d}</p>
    ${i===cur?`<div class="ft"><div class="chips"><span>Zone ${ptZone()}</span><span>5 salles et un boss</span></div>${left?`<button class="claim" data-pt ${CH?'disabled':''}>Traverser</button>`:'<span>Reviens demain</span>'}</div>`:''}</div>`).join('')}`;
}
function ptIntro(){if(S.ptIntro||S.maxZone<PTUNLOCK)return;S.ptIntro=1;dirty=true;bakePortal().then(()=>{
  helpModal(`${PTI?`<div class="plimg" style="background-image:url(${PTI[3]})"></div>`:''}<h2>Un portail s'est ouvert !</h2><p class="plx">Un éclat de l'Étoile est tombé près du village et a ouvert un passage vers les <b>Terres sauvages</b>, un monde oublié où vivent des créatures que personne n'a jamais vues : crapauds géants, araignées, raptors… et le terrible Tyran.</p>
    <p class="plx">Traverse le portail depuis le village (bouton « Portail ») ou l'onglet Missions. Chaque zone libérée ouvre la suivante.</p><button class="big" data-close>En route !</button>`);sfx('xmas')})}
/* 1.47: the group dungeon is found where the dungeon is (Missions > Donjons), not only behind the village's Aventures button */
const cdCard=()=>`<div class="cdcard"><span class="mgi">🗝️</span><div><b>Donjon en groupe</b><small>En 3D, seul ou jusqu'à 4 amis en direct, salle après salle jusqu'au Roi d'os. Ton deck de cartes sert de sorts.</small></div><button class="big" data-cdmenu>Jouer</button></div>`;
function dgHtml(){return cdCard()+dgHtml0()}
function dgHtml0(){
  if(S.maxZone<DGUNLOCK)return `<div class="ph"><div><h2>Donjon</h2><p>Débloqué à la zone ${DGUNLOCK}.</p></div></div>`;
  const g=dgGet(),left=DGRUNS-g.runs;
  return `<div class="ph"><div><h2>Donjon</h2><p>5 salles de squelettes, un boss au bout · ${left} entrée${left>1?'s':''} aujourd'hui</p></div></div>
  <div class="mis ${left&&!CH?'done':''}"><h3>${dgTheme().n} · niveau ${g.lvl}</h3><p class="note" style="margin:0 0 6px">Chaque salle franchie rapporte or, étoiles et poussière, même si tu échoues plus loin. Au bout : un paquet, un équipement et peut-être une relique.</p>
  <div class="ft"><div class="chips"><span>Zone ${dgZone()}</span><span>Record : ${g.best||0} / ${DGROOMS}</span></div>${left?`<button class="claim" data-dg ${CH?'disabled':''}>Entrer</button>`:'<span>Reviens demain</span>'}</div></div>`;
}
function chKill(){if(!CH)return;CH.kills++;if(CH.kills>=CH.c.need){if(CH.dg){if(!CH.dg.busy){CH.dg.busy=1;setTimeout(()=>{if(CH&&CH.dg){CH.dg.busy=0;dgRoomDone()}},300)}}else setTimeout(()=>chEnd(true),300)}}
function chHtml(){
  if(S.maxZone<CHUNLOCK)return `<div class="ph"><div><h2>Zones de défi</h2><p>Débloquées à la zone ${CHUNLOCK}.</p></div></div>`;
  ensureCh();
  return `<div class="ph"><div><h2>Zones de défi</h2><p>3 nouveaux défis chaque jour · réussis les 3 pour un paquet épique</p></div></div>`+S.chd.list.map(k=>{const c=CHP.find(x=>x.k===k),done=S.chd.done[k],rw=chReward(c);
    return `<div class="mis chm ${done?'':'open'}" ${done?'style="opacity:.55"':''}><h3>${c.n}</h3><p class="note" style="margin:0 0 6px">${c.d}</p>
    <div class="ft"><div class="chips"><span>Zone ${chZone(c)}</span><span>${c.need} ${c.boss?'boss':'monstres'} · ${c.T} s</span></div></div>
    <div class="ft"><div class="chips"><span>${STAR}${rw.stars}</span><span>${COIN}${fmt(rw.gold)}</span><span>+${rw.dust} poussière</span></div>${done?'<span>Réussi ✓</span>':`<button class="claim" data-ch="${k}" ${CH?'disabled':''}>Lancer</button>`}</div></div>`}).join('')+
    (S.chd.bonus?'<p class="note">Paquet épique du jour obtenu. Nouveaux défis à minuit.</p>':'');
}
function bossFail(){
  if(CH){chEnd(false);return}
  floatText('Trop lent !',scene.clientWidth/2,scene.clientHeight/2,'weak');sfx('fail');
  S.zone=Math.max(1,S.zone-1);S.kills=0;S.auto=false;applyBiome();spawn();full=true;
  toast('Renforce-toi puis retente le boss avec ›','');
}
function gainXp(n){
  S.xp+=n*(1+.1*rl('grimoire'))*(1+famB('xp'));
  let up=false;
  while(S.xp>=xpNeed(S.lvl)){S.xp-=xpNeed(S.lvl);S.lvl++;up=true}
  if(up){const r=$('hero').getBoundingClientRect(),s=scene.getBoundingClientRect();floatText('Niveau '+S.lvl+' !',r.left-s.left+r.width/2,r.top-s.top+10,'crit');sfx('level');full=true}
}
function goZone(d){
  if(CH){toast('Termine ou abandonne le défi d\'abord','');return}
  const nz=S.zone+d;if(nz<1||nz>S.maxZone)return;
  S.zone=nz;S.kills=nz<S.maxZone?KPZ:0;
  applyBiome();spawn();dirty=true;
}
$('zprev').onclick=()=>{goZone(-1);S.tutZ=1;sfx('ui')};
$('znext').onclick=()=>{goZone(1);sfx('ui')};
$('auto').onclick=()=>{if(CH)return;S.auto=!S.auto;S.tutA=(S.tutA||0)+1;if(S.auto&&S.zone<S.maxZone)goZone(S.maxZone-S.zone);dirty=true;sfx('ui')};

/* ---------- chests ---------- */
function spawnChest(){
  if(chestEl)return;
  const b=document.createElement('button');b.className='chest';b.setAttribute('aria-label','Coffre volant');
  b.innerHTML=SPR&&SPR.p_chest?`<img src="${SPR.p_chest.url||(SPR.p_chest.url=SPR.p_chest.cv.toDataURL())}" alt="">`:icon('locked-chest','#ffd23f','#6b4a0a');
  const sw=scene.clientWidth,sh=scene.clientHeight;
  b.style.left=rnd(.32,.52)*sw+'px';b.style.top=rnd(.14,.26)*sh+'px';
  b.addEventListener('pointerdown',e=>{e.stopPropagation();openChest()});
  scene.appendChild(b);chestEl=b;
  b._t=setTimeout(()=>{if(chestEl===b){b.remove();chestEl=null}},7000);
}
function openChest(){
  if(!chestEl)return;
  audio();
  const r=chestEl.getBoundingClientRect(),s=scene.getBoundingClientRect(),x=r.left-s.left+r.width/2,y=r.top-s.top;
  clearTimeout(chestEl._t);chestEl.remove();chestEl=null;
  S.stats.chests++;sfx('chest');vib(20);
  const roll=Math.random();
  if(roll<.5){const g=goldOf(S.maxZone)*goldMult()*rnd(15,30);S.gold+=g;S.stats.earned+=g;floatText('+'+fmt(g)+' or',x,y,'gold')}
  else if(roll<.72){const el=biome().el,a=Math.max(2,Math.round(2*essMult()));S.ess[el]+=a;S.stats.essG+=a;floatText(`+${a} essences`,x,y,'gold');toast(`+${a} essence ${EL[el].n}`,elIcon(el))}
  /* 1.48: stars are rarer (1 chest in 20 instead of 1 in 4), the rest is dust */
  else if(roll<.77){S.stars++;floatText('+1 étoile',x,y,'crit')}
  else if(roll<.9){const d=2+Math.floor(Math.random()*3);S.dust=(S.dust||0)+d;floatText(`+${d} poussière`,x,y,'gold')}
  else if(!giveRelic()){S.stars++;floatText('+1 étoile',x,y,'crit')}
  dirty=true;full=true;
}

/* ---------- skills ---------- */
function renderSkills(){
  $('skills').innerHTML=mySkills().map(k=>`<button class="sk" data-sk="${k}" aria-label="${SKILLS[k].n}"><i class="cd"></i>${i3('sk_'+k,icon(SKILLS[k].i,'#ffd23f','#000'))}<b></b></button>`).join('');
}
$('skills').addEventListener('pointerdown',e=>e.stopPropagation());
$('skills').addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(b)useSkill(b.dataset.sk)});
function useSkill(k){
  const sk=SKILLS[k],now=Date.now();
  if(now<(S.cds[k]||0)||!M)return;
  audio();
  S.cds[k]=now+skCd(sk)*1000;S.stats.skills++;
  if(sk.dur)buffAt(k,now+sk.dur*1000);
  const fl=$('flash');fl.style.transition='none';fl.style.opacity=.5;fl.style.background=k==='eclipse'?'#2a1f3d':k==='brasier'||k==='renaissance'?'#ff9f1c':'#fff';
  requestAnimationFrame(()=>{fl.style.transition='opacity .5s';fl.style.opacity=0});
  sfx('skill');
  const [x,y]=monCenter();
  if(k==='tourbillon'){const h=$('hero');h.classList.remove('spin');void h.offsetWidth;h.classList.add('spin');setTimeout(()=>h.classList.remove('spin'),520);if(!M.dead)hit(tapDmg()*40*(M.boss?P().bossDmg:1),true,true)}
  const SL=1+.2*((S.gear&&S.gear.spl&&S.gear.spl[k]||1)-1);
  if(k==='foudre'){if(!M.dead)hit(tapDmg()*60*SL*(M.boss?P().bossDmg:1),true,true);sfx('boom');const fl2=$('flash');fl2.style.background='#bfe8ff'}
  if(k==='gel'){buffAt('freeze',now+8000*SL);if(!M.dead)hit(tapDmg()*20*SL,true,true)}
  if(k==='meteore')meteor(()=>{if(M&&!M.dead)hit((dps()*45+tapDmg()*10)*(M.boss?P().bossDmg:1),true,true);sfx('boom')});
  if(k==='bouclier'&&M.boss){M.t+=20;floatText('+20 s',x,y,'crit')}
  if(k==='rage')combo=comboCap();
  if(k==='distorsion'){for(const o in S.cds)if(o!=='distorsion')S.cds[o]=0;buffAt('freeze',now+10000)}
  if(k==='midas'){S.midas=15;toast('Les 15 prochains monstres valent ×8 en or','')}
  if(k==='jugement'){sfx('boom');if(!M.dead){if(M.boss)hit(M.max*.25,true,true);else{S.judge=4;hit(M.hp,true,true)}}}
  if(k==='boucle')buffAt('freeze',now+20000);
  if(k==='tresors'){chestQ+=3;spawnChest()}
  /* ascension and legend skills combine the effects of the earlier ones */
  const bf=(ks,ms)=>ks.forEach(b=>buffAt(b,now+ms));
  if(k==='aube')bf(['frenesie','cri'],20000);
  if(k==='apotheose'){bf(['frenesie','cri','spectre'],25000);if(!M.dead)hit(tapDmg()*100*(M.boss?P().bossDmg:1),true,true)}
  if(k==='seisme'){combo=comboCap();bf(['rage'],15000);if(!M.dead)hit(tapDmg()*150*(M.boss?P().bossDmg:1),true,true);sfx('boom')}
  if(k==='armee')bf(['horde','cri'],20000);
  if(k==='soleil')for(let i=0;i<3;i++)setTimeout(()=>meteor(()=>{if(M&&!M.dead)hit(dps()*60*(M.boss?P().bossDmg:1),true,true);sfx('boom')}),i*250);
  if(k==='tombe')bf(['brasier','renaissance'],20000);
  if(k==='eternite'){for(const o in S.cds)if(o!=='eternite')S.cds[o]=0;buffAt('freeze',now+25000)}
  if(k==='cosmos'){bf(['boucle'],20000);buffAt('freeze',now+20000);meteor(()=>{if(M&&!M.dead)hit(dps()*40,true,true);sfx('boom')})}
  if(k==='neant')bf(['eclipse','lame'],20000);
  if(k==='hantise')bf(['eclipse','lame','spectre'],25000);
  if(k==='eldorado'){bf(['benediction'],30000);chestQ+=2;spawnChest()}
  if(k==='orpur'){S.midas=40;bf(['benediction','pluie'],30000)}
  dirty=true;full=true;
}
function shake(){if(S.opt&&(S.opt.noshake||S.opt.lowfx))return;scene.classList.remove('shake');void scene.offsetWidth;scene.classList.add('shake')}
function meteor(cb){
  const m=document.createElement('div');m.className='met'+(FIREIMG?' m3':'');if(FIREIMG)m.style.backgroundImage=`url(${FIREIMG.src})`;
  const [x,y]=monCenter();m.style.left=(x-150)+'px';m.style.top='-40px';m.style.setProperty('--dx','120px');m.style.setProperty('--dy',(y+10)+'px');
  fx.appendChild(m);setTimeout(()=>{m.remove();cb()},440);
}

/* ---------- panels ---------- */
let mult=1;
function heroRows(){
  const tn=mult||Math.max(1,maxN(TAPC.b,TAPC.r,S.tap,S.gold)),cn=Math.max(1,Math.min(25-S.crit,mult||Math.max(1,maxN(CRITC.b,CRITC.r,S.crit,S.gold))));
  const tc=costN(TAPC.b,TAPC.r,S.tap,tn),cc=costN(CRITC.b,CRITC.r,S.crit,cn);
  const nextTap=(2+S.tap)*2**Math.floor((S.tap+1)/25)*glob()*P().tap*(1+.15*rl('gant'))*(1+eqTap());
  return `<div class="row"><div class="ic">${i3('ui_tap',icon('broadsword','#e5ecf2'))}</div>
    <div class="tx"><b>Force du coup</b><span class="lv">niv ${S.tap}</span><small>Prochain : ${fmt(nextTap)} par coup${(S.tap+1)%25===0?' (×2 bonus !)':''}</small></div>
    <button class="buy" data-buy="tap" data-n="${tn}" data-c="${tc}"><span>${COIN}${fmt(tc)}</span>${tn>1?`<small>×${tn}</small>`:''}</button></div>
  <div class="row"><div class="ic">${i3('ui_crit',icon('crystal-eye','#ffd23f'))}</div>
    <div class="tx"><b>Œil critique</b><span class="lv">niv ${S.crit}</span><small>${Math.round(critC()*100)} % de chance, dégâts ×${critD()}${S.crit<25?'':' (max)'}</small></div>
    ${S.crit<25?`<button class="buy" data-buy="crit" data-n="${cn}" data-c="${cc}"><span>${COIN}${fmt(cc)}</span>${cn>1?`<small>×${cn}</small>`:''}</button>`:''}</div>
  ${Object.entries(HTR).map(([k,T])=>{const l=hTr(k),mx=l>=T.max,n=Math.max(1,Math.min(T.max-l,mult||Math.max(1,maxN(T.b,T.r,l,S.gold)))),c=costN(T.b,T.r,l,n);
    return `<div class="row"><div class="ic" style="background:${T.c}">${icon(T.i,'#fff')}</div><div class="tx"><b>${T.n}</b><span class="lv">niv ${l}${T.max<1e9?' / '+T.max:''}</span><small>${l?T.d(l):'Pas encore entraîné'}${mx?' (max)':` · prochain : ${T.d(l+1)}`}</small></div>${mx?'':`<button class="buy" data-buy="tr:${k}" data-n="${n}" data-c="${c}"><span>${COIN}${fmt(c)}</span>${n>1?`<small>×${n}</small>`:''}</button>`}</div>`}).join('')}
  <div class="row"><div class="ic" style="background:${RAR[eqW().r].c}">${weaponImg(eqW())}</div><div class="tx"><b>Arme : ${eqW().n}</b><small>Coups +${Math.round(eqTap()*100)} %. Trouve de meilleures armes en défendant le village.</small></div></div>
  <div class="row"><div class="ic" style="background:#ff5d73">${i3('ui_combo',icon('lightning-helix','#ffd23f'))}</div>
    <div class="tx"><b>Combo et points faibles</b><small>Tape vite : jusqu'à ×${(1+comboCap()/100).toFixed(1)} de dégâts. Une cible lumineuse touchée fait ×${critD()*2}.</small></div></div>`;
}
function skillRows(){
  let h=mySkills().map(k=>{const s=SKILLS[k];return `<div class="row"><div class="ic" style="background:var(--sun)">${i3('sk_'+k,icon(s.i,'#fff'))}</div><div class="tx"><b>${s.n}</b><small>${s.d} Recharge ${Math.round(skCd(s)*10)/10} s.</small></div></div>`}).join('');
  const nx=kids(curForm());
  if(nx.length)h+=`<div class="row locked"><div class="ic">${i3('ui_book',icon('spell-book','#fff'))}</div><div class="tx"><b>Prochaine capacité</b><small>${nx.map(k=>SKILLS[FORMS[k].sk].n+' ('+FORMS[k].n+')').join(', ')}</small></div></div>`;
  return h;
}
function relicHtml(){
  return RELICS.map(r=>`<div class="relic ${rl(r.k)?'':'off'}">${i3('rl_'+r.k,icon(r.i,rl(r.k)?'#ffd23f':'#cfc6b4'))}<b>${rl(r.k)}/10</b><br>${r.n}<br><span style="opacity:.7">${r.d}</span></div>`).join('');
}
function compRows(){
  return COMPS.map((c,i)=>{
    const l=S.comp[i];
    const shown=i===0||S.comp[i-1]>0||l>0;
    if(!shown)return `<div class="row locked"><div class="ic">${compImg(i,1)}</div><div class="tx"><b>???</b><small>Recrute le compagnon précédent</small></div></div>`;
    const n=mult||Math.max(1,maxN(c.c,COMPR,l,S.gold));
    const cost=costN(c.c,COMPR,l,n);
    const next=(compDps(i,l+n)-compDps(i,l))*dpsMult();
    const ms=[10,25,50,100,200].find(x=>x>l)||(Math.floor(l/100)+1)*100;
    return `<div class="row"><div class="ic">${compImg(i)}</div>
      <div class="tx"><b>${c.n}</b><span class="lv">niv ${l}</span><small>${l?fmt(compDps(i)*dpsMult())+' / s':c.d}${ms?` · ×2 au niv ${ms}`:''}</small></div>
      <button class="buy" data-buy="c${i}" data-n="${n}" data-c="${cost}"><small>${l?'+'+fmt(next)+'/s':'Recruter'}</small><span>${COIN}${fmt(cost)}</span>${n>1?`<small>×${n}</small>`:''}</button></div>`;
  }).join('');
}
/* ---------- achievements: 3 tiers each, rewards on claim ---------- */
const ACH=[
  {k:'kills',n:'Chasseur',d:'monstres vaincus',v:()=>S.stats.kills,t:[100,5000,100000]},
  {k:'bosses',n:'Tueur de boss',d:'boss vaincus',v:()=>S.stats.bosses,t:[10,200,2000]},
  {k:'taps',n:'Doigts de fer',d:'coups portés',v:()=>S.stats.taps,t:[1000,50000,1000000]},
  {k:'zone',n:'Explorateur',d:'zone la plus loin',v:()=>S.stats.zmax||S.maxZone,t:[25,100,250]},
  {k:'reb',n:'Phénix',d:'renaissances',v:()=>S.reb.n,t:[1,5,20]},
  {k:'def',n:'Rempart',d:'vagues repoussées',v:()=>S.stats.defwins,t:[5,25,100]},
  {k:'col',n:'Collectionneur',d:'cartes différentes',v:()=>CARDS.filter(c=>cCount(c.id)).length,t:[25,100,200]},
  {k:'packs',n:'Déballeur',d:'paquets ouverts',v:()=>S.stats.packs||0,t:[10,100,1000]},
  {k:'weak',n:'Œil de lynx',d:'points faibles touchés',v:()=>S.stats.weak,t:[50,500,5000]},
  {k:'rares',n:'Chercheur d\'or',d:'monstres dorés',v:()=>S.stats.rares,t:[5,50,300]},
  {k:'mis',n:'Aventurier dévoué',d:'missions réussies',v:()=>S.mdone,t:[10,100,500]},
  {k:'ess',n:'Alchimiste',d:'essences récoltées',v:()=>S.stats.essG,t:[100,2000,50000]},
  /* the newer modes */
  {k:'td',n:'Gardien des tours',d:'vague record aux Tours',v:()=>(S.td&&S.td.best)||0,t:[10,25,50]},
  {k:'onl',n:'Conquérant',d:'attaques en ligne gagnées',v:()=>S.stats.onlWins||0,t:[1,10,50]},
  {k:'story',n:'Libérateur',d:'étoiles du mode histoire',v:()=>Object.values((S.story&&S.story.best)||{}).reduce((a,b)=>a+(b|0),0),t:[15,60,120]},
  {k:'raid',n:'Défenseur',d:'raids repoussés',v:()=>(S.vil&&S.vil.raid&&S.vil.raid.wins)||0,t:[5,25,100]},
  {k:'build',n:'Architecte',d:'chantiers lancés',v:()=>S.stats.builds||0,t:[20,100,400]},
  {k:'rep',n:'Reconstructeur',d:'bâtiments réparés',v:()=>S.stats.reps||0,t:[1,10,50]}
];
const ACHR=[{st:5},{st:15,pk:1},{st:40,ep:1}];
function achHtml(){
  if(!S.ach)S.ach={};
  return `<div class="ph"><div><h2>Succès</h2><p>${ACH.reduce((a,x)=>a+(S.ach[x.k]||0),0)} / ${ACH.length*3} paliers</p></div></div>`+ACH.map(a=>{const c=S.ach[a.k]||0,v=a.v()||0,mx=c>=3,tg=a.t[Math.min(c,2)],ok=!mx&&v>=tg,r=ACHR[Math.min(c,2)];
    return `<div class="mis ${ok?'done':''}"><h3>${a.n} ${'★'.repeat(c)}${'☆'.repeat(3-c)}</h3><div class="bar"><i style="width:${mx?100:Math.min(100,v/tg*100)}%"></i></div>
      <div class="ft"><div class="chips">${mx?'<span>Terminé</span>':`<span>${STAR}${r.st}</span>${r.pk?`<span>${mpk()}1</span>`:''}${r.ep?`<span>${mpk(1)}1</span>`:''}`}</div>
      ${ok?`<button class="claim" data-ach="${a.k}">Récupérer</button>`:`<span>${fmt(Math.min(v,tg))} / ${fmt(tg)} ${a.d}</span>`}</div></div>`}).join('');
}
function achClaim(k){const a=ACH.find(x=>x.k===k);if(!a)return;if(!S.ach)S.ach={};const c=S.ach[k]||0;if(c>=3||(a.v()||0)<a.t[c])return;
  const r=ACHR[c];S.ach[k]=c+1;S.stars+=r.st;if(r.pk)givePack('grâce au succès');if(r.ep){S.epacks=(S.epacks||0)+1;toast('Paquet épique gagné !','')}seaAdd(10);sfx('relic');full=true;dirty=true}
/* ---------- monthly season: free pass with 30 tiers ---------- */
const SEAT=30,SEAP=100,MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
/* 1.43: each month has its theme: a featured mode whose season points count double, and a big themed reward at tier 30 */
const SEATH=[['Festival d\'hiver','❄️','def','Défense'],['Lune des loups','🐺','dg','Donjon'],['Éveil du printemps','🌱','adv','Aventure'],['Tempête d\'avril','⚡','tw','Tours'],['Floraison','🌸','adv','Aventure'],['Soleil de minuit','☀️','dg','Donjon'],['Vagues d\'été','🌊','def','Défense'],['Moisson d\'or','🌾','tw','Tours'],['Retour des héros','🛡️','dg','Donjon'],['Nuit des citrouilles','🎃','def','Défense'],['Brumes d\'automne','🍂','adv','Aventure'],['Étoiles de Noël','🎄','tw','Tours']];
const seaLeft=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth()+1,1).getDate()&&Math.ceil((new Date(d.getFullYear(),d.getMonth()+1,1)-d)/864e5)};
const seaTh=()=>SEATH[new Date().getMonth()];
const seaCtx=()=>(typeof CG!=='undefined'&&CG)?'dg':(typeof RS!=='undefined'&&RS&&RS.td)?'tw':D?'def':'adv';
const seaId=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)};
function seaGet(){if(!S.sea||S.sea.id!==seaId())S.sea={id:seaId(),pts:0,got:0};return S.sea}
function seaAdd(n){const z=seaGet(),b=Math.floor(z.pts/SEAP);try{if(seaCtx()===seaTh()[2])n*=2}catch(e){}z.pts+=n;if(Math.floor(z.pts/SEAP)>b&&b<SEAT)toast('Palier de saison atteint !','');dirty=true}
function seaRew(i){return i===SEAT?{ep:3,st:100}:i%10===0?{ep:1}:i%5===0?{pk:1}:i%2===0?{st:10}:{ess:3+Math.floor(i/3)}}
function seaRewTxt(r){return r.ep>1?`${mpk(1)} ${r.ep} paquets épiques + ${STAR} ${r.st} (grand prix ${seaTh()[1]})`:r.ep?`${mpk(1)} Paquet épique`:r.pk?`${mpk()} Paquet`:r.st?`${STAR} ${r.st}`:`${elIcon(biome(S.maxZone).el)} ${r.ess} essences`}
function seaHtml(){const z=seaGet(),tier=Math.min(SEAT,Math.floor(z.pts/SEAP)),pend=tier-z.got,nx=z.got+1;
  return `<div class="ph"><div><h2>${seaTh()[1]} ${seaTh()[0]}</h2><p>Saison de ${MOIS[new Date().getMonth()]} · palier ${tier} / ${SEAT} · ${z.pts % SEAP} / ${SEAP} points · fin dans ${seaLeft()} j</p><p class="seaf">Mode vedette : <b>${seaTh()[3]}</b> (points ×2) · Grand prix palier ${SEAT} : 3 paquets épiques + 100 ⭐${(S.seaH||[]).length?` · saisons finies : ${S.seaH.length}`:''}</p></div></div>
  <div class="mis ${pend?'done':''}"><div class="bar"><i style="width:${tier>=SEAT?100:(z.pts%SEAP)/SEAP*100}%"></i></div>
  <div class="ft"><div class="chips">${nx<=SEAT?`<span>Palier ${nx} : ${seaRewTxt(seaRew(nx))}</span>`:'<span>Saison terminée, bravo !</span>'}</div>${pend?`<button class="claim" data-sea>Récupérer (${pend})</button>`:''}</div>
  <div class="seatr">${Array.from({length:SEAT},(_,j)=>{const i=j+1,r=seaRew(i),st=i<=z.got?'got':i<=tier?'rdy':'';return `<span class="${st} ${i%10===0?'big':''}" title="Palier ${i} : ${seaRewTxt(r).replace(/<[^>]*>/g,'')}"><b>${i}</b>${r.ep?'🎁':r.pk?'🃏':r.st?'⭐':'🌿'}</span>`}).join('')}</div>
  <p class="note" style="margin:6px 0 0">Saison finie (palier ${SEAT}) : <b>+2 % de tous les dégâts pour toujours</b> par saison. Gagne des points avec les missions, les quêtes du jour, les succès, les vagues de défense, les nouveaux boss, les vagues des Tours, les étoiles du mode histoire, les attaques en ligne gagnées et les raids repoussés. Tout recommence le 1er du mois.</p></div>`}
function seaClaim(){const z=seaGet(),tier=Math.min(SEAT,Math.floor(z.pts/SEAP));while(z.got<tier){z.got++;const r=seaRew(z.got);
  if(r.ep){S.epacks=(S.epacks||0)+r.ep;if(r.st)S.stars+=r.st;if(z.got===SEAT){S.seaH=S.seaH||[];if(!S.seaH.includes(z.id))S.seaH.push(z.id)}}else if(r.pk)S.packs=(S.packs||0)+1;else if(r.st)S.stars+=r.st;else{const el=biome(S.maxZone).el;S.ess[el]+=r.ess;S.stats.essG+=r.ess}}
  toast('Récompenses de saison récupérées !','');sfx('relic');full=true;dirty=true}
/* a boss beaten for the first time always gives its own card when it is missing */
function bossCard(sp){const id='m_'+sp;if(typeof CBYID==='undefined'||!CBYID[id]||cCount(id))return;S.cards[id]=1;toast('Nouvelle carte : '+CBYID[id].n,'');full=true}
function misRows(){
  ensureMissions();
  const cd=Math.max(0,Math.ceil((S.lastReroll+60000-Date.now())/1000));
  return S.missions.map((m,i)=>{
    const T=MT.find(x=>x.k===m.k),p=Math.min(mprog(m),m.target),d=mdone(m);
    return `<div class="mis ${d?'done':''}"><h3>${T.t(m.target)}</h3>
      <div class="bar"><i style="width:${p/m.target*100}%"></i></div>
      <div class="ft"><div class="chips"><span>${STAR}${m.stars}</span><span>${COIN}${fmt(m.gold)}</span>${m.el?`<span>${elIcon(m.el)}${m.en}</span>`:''}<span>+${fmt(m.xp)} XP</span></div>
      ${d?`<button class="claim" data-claim="${i}">Récupérer</button>`:`<span>${fmt(p)} / ${fmt(m.target)}</span>`}</div>
      ${d?'':`<button class="reroll" data-reroll="${i}" ${cd?'disabled':''}>${cd?`Changer (${cd} s)`:'Changer de mission'}</button>`}</div>`;
  }).join('');
}
function reqOk(id){const f=FORMS[id];return S.lvl>=f.lvl&&S.stars>=f.stars&&Object.keys(f.ess).every(k=>S.ess[k]>=f.ess[k])}
function evoHtml(){
  const col=COLORS[S.color].c,cur=curForm(),f=FORMS[cur];
  const pas=pasText(P());
  setH($('evobox'),`<div>${heroImg(cur)}</div><div><h3>${f.n}</h3><p>Stade ${stage()} sur 6 · ${f.d}</p><ul><li>Dégâts ×${2**stage()}</li>${pas.map(x=>`<li>${x}</li>`).join('')}</ul></div>`);
  setH($('esslist'),ELK.map(k=>`<div title="${EL[k].n}">${elIcon(k)}${S.ess[k]}</div>`).join(''));
  const ks=kids(cur);
  setH($('choices'),ks.length?`<h4>${ks.length>1?'Choisis ta voie':'Prochaine évolution'}</h4>`+ks.map(k=>{
    const g=FORMS[k],sk=SKILLS[g.sk];
    const chips=[`<span class="${S.lvl>=g.lvl?'ok':'no'}">Niv ${g.lvl}</span>`,`<span class="${S.stars>=g.stars?'ok':'no'}">${STAR}${Math.min(S.stars,g.stars)}/${g.stars}</span>`]
      .concat(Object.keys(g.ess).map(e=>`<span class="${S.ess[e]>=g.ess[e]?'ok':'no'}">${elIcon(e)}${Math.min(S.ess[e],g.ess[e])}/${g.ess[e]}</span>`)).join('');
    return `<div class="choice"><div class="pv">${heroImg(k)}</div><div><h3>${g.n}</h3><p>${g.d}</p>
      <div class="pas">${['dégâts ×2'].concat(pasText(g.pas)).join(' · ')}</div>
      <p><b>Capacité : ${sk.n}.</b> ${sk.d}</p><div class="chips">${chips}</div>
      <button class="big" data-evo="${k}" ${reqOk(k)?'':'disabled'}>Évoluer</button></div></div>`;
  }).join('')+(ks.length>1?'<p class="note">Les essences viennent des monstres de chaque région, des coffres et des missions.</p>':''):`<h4>Forme ultime atteinte</h4><p class="note">Lumi est au sommet de sa voie. Tu peux en explorer une autre en recommençant (bas de page).</p>`);
  const rows=[['egg'],['lumi'],['guerrier','mage','rodeur'],['paladin','berserker','pyro','chrono','assassin','chasseur'],['champion','seigneur','phenix','temps','ombre','roidor'],['archange','titan','soleil','eternel','neant','eldorado'],['avatar','roios','liche','astre','spectre','midas'],['etoile','empereur','braises','tisseur','faucheur','tresor']];
  setH($('tree'),rows.map(r=>`<div class="tr">${r.map(k=>{
    const mine=S.path.includes(k),seen=S.seenPaths.includes(k),nx=ks.includes(k);
    return `<div class="tn ${mine?'mine':''} ${nx?'next':''}">${heroImg(k,mine||seen||nx?'':'sil')}${FORMS[k].n}</div>`}).join('')}</div>`).join(''));
  setH($('swatches'),COLORS.map((c,i)=>`<button data-col="${i}" class="${i===S.color?'on':''}" style="background:${c.c}" aria-label="Couleur ${i+1}">${S.owned.includes(i)?'':`<span class="lk">${c.req?c.lab:c.p+'★'}</span>`}</button>`).join(''));
  setH($('respec'),stage()>=2?`<h4>Recommencer la voie</h4><p class="note" style="margin-bottom:8px">Lumi redevient apprenti et peut choisir une autre voie. Les étoiles et essences dépensées ne sont pas rendues.</p><button class="big alt" data-respec ${S.stars>=10?'':'disabled'}>Recommencer (10 ★)</button>`:'');
}
function statsHtml(){
  const st=S.stats;
  setH($('stats'),[['Coups',st.taps],['Monstres vaincus',st.kills],['Boss vaincus',st.bosses],['Critiques',st.crits],['Points faibles',st.weak],['Coffres',st.chests],['Monstres dorés',st.rares],['Or gagné',st.earned],['Zone max',S.maxZone],['Missions',S.mdone]]
    .map(([a,b])=>`<div>${a}<b>${fmt(b)}</b></div>`).join(''));
}
function bestHtml(){
  return `<p class="note"><b>${disc()} / ${ALLSPEC.length} espèces · or +${disc()*2} % · dégâts +${mast()} %</b><br>Chaque squelette découvert donne +2 % d'or. Bats 25 fois une espèce (3 fois un boss) pour la maîtriser : +1 % de dégâts.</p>`+BIOMES.map((b,bi)=>{
    const list=b.mons.concat(b.boss),n=list.filter(k=>S.best[k]).length;
    return `<div class="bh">${elIcon(b.el)}<h4>${b.n}</h4><span>${n}/10 · zones ${bi*10+1} à ${bi*10+10}</span></div><div class="best">${list.map(k=>{
      const c=S.best[k]||0,sp=SPEC[k],m=c>=(sp.boss?3:25);
      return `<div class="bt ${m?'m':''} ${sp.boss?'boss':''}">${SPR&&SPR['ad_'+sp.sk]?`<img class="bimg" src="${SPR['ad_'+sp.sk].thumb}" alt="" style="filter:${c?(sp.tint==='none'?'none':sp.tint):'brightness(0) opacity(.25)'}">`:c?monSVG(k,sp.col,{boss:sp.boss}):monSVG(k,'',{sil:1})}${c?sp.n:'???'}<small>${c?fmt(c)+(c>1?' vaincus':' vaincu')+(m?' · maîtrisé':''):sp.boss?'Boss':''}</small></div>`}).join('')}</div>`;
  }).join('');
}
let tabNow='hero',bestT=0;
function setH(el,h){if(el._h!==h){el._h=h;el.innerHTML=h}}
function renderPanel(){
  if(tabNow==='hero'){setH($('gearbox'),gearHtml());setH($('fambox'),famHtml());setH($('duelbox'),dvHtml()+`<div class="ph"><div><h2>Guerre entre amis</h2><p>Attaque le village de ton ami, il attaque le tien : rendez-vous au village, bouton « Amis ».</p></div></div><button class="big" data-gowar>Aller au village</button>`);setH($('herolist'),heroRows());setH($('skilllist'),skillRows());setH($('relics'),relicHtml());statsHtml()}
  if(tabNow==='comp'){setH($('explist'),expHtml());setH($('complist'),compRows())}
  if(tabNow==='mis'){setH($('xmlist'),xmasHtml());setH($('ptlist'),ptHtml());setH($('dglist'),dgHtml());setH($('sealist'),seaHtml());setH($('achlist'),achHtml());setH($('chlist'),chHtml());setH($('dlylist'),dailyHtml());setH($('mislist'),misRows());$('misdone').textContent=S.mdone+' missions réussies'}
  if(tabNow==='evo'){evoHtml();try{setH($('affbox'),affHtml())}catch(e){}setH($('reb'),rebHtml())}
  if(tabNow==='best'&&Date.now()-bestT>3000)colRefresh();
  updateButtons();
}
function updateButtons(){document.querySelectorAll('[data-buy]').forEach(b=>{b.disabled=S.gold<+b.dataset.c});document.querySelectorAll('[data-vup]').forEach(b=>{b.disabled=(S.stone||0)<+b.dataset.c})}
let colPrev='hero';
/* clicks in the panel, and in the cards window when it has moved to its own layer */
function onPanel(f){$('panel').addEventListener('click',f);$('cflayer').addEventListener('click',f)}
function cardsLayer(on){const L=$('cflayer'),P=$('panel');if(on){if($('t-best').parentNode!==L)L.append($('cfback'),$('t-best'))}else if($('t-best').parentNode===L)P.append($('cfback'),$('t-best'))}
$('tabs').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(S.opt.full&&b.dataset.t!=='vil')setFull(false);
  if(!tabOpen(b.dataset.t)){toast('Continue l\'aventure pour débloquer cet onglet','');sfx('miss');return}
  if(b.dataset.t==='vil'){openVillage();return}
  if(b.dataset.t==='best'&&tabNow!=='best')colPrev=tabNow;
  tabNow=b.dataset.t;bestT=0;sfx('ui');document.body.classList.toggle('cardsfull',tabNow==='best');cardsLayer(tabNow==='best');
  /* the card list is built just after the opening animation, not during it */
  if(tabNow==='best'){bestT=Date.now();setTimeout(()=>{if(tabNow==='best')colRefresh()},$('bestlist').childElementCount?240:60)}
  document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x.id==='t-'+tabNow));
  $('panel').scrollTop=0;renderPanel();
};
/* ×1 / ×10 / Max: one choice shared by the hero's training and the allies */
for(const id of ['mult','mult2'])$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;mult=+b.dataset.m;document.querySelectorAll('#mult button,#mult2 button').forEach(x=>x.classList.toggle('on',+x.dataset.m===mult));renderPanel()};
onPanel(e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  audio();
  if(b.dataset.buy){
    const id=b.dataset.buy;let c,n=1,i=-1;
    if(id==='tap'){n=Math.max(1,Math.min(1000,Math.floor(+b.dataset.n)||1));c=costN(TAPC.b,TAPC.r,S.tap,n)}
    else if(id==='crit'){if(S.crit>=25)return;n=Math.max(1,Math.min(25-S.crit,Math.floor(+b.dataset.n)||1));c=costN(CRITC.b,CRITC.r,S.crit,n)}
    else if(id.startsWith('tr:')){const k=id.slice(3),T=HTR[k];if(!T)return;const l=hTr(k);if(l>=T.max)return;n=Math.max(1,Math.min(T.max-l,1000,Math.floor(+b.dataset.n)||1));c=costN(T.b,T.r,l,n)}
    else{i=+id.slice(1);if(!COMPS[i]||(i>0&&!S.comp[i-1]&&!S.comp[i]))return;n=Math.max(1,Math.min(1000,Math.floor(+b.dataset.n)||1));c=costN(COMPS[i].c,COMPR,S.comp[i],n)}
    if(!(c>0)||S.gold<c)return;
    S.gold-=c;sfx('buy');
    if(id==='tap'){S.tap+=n;S.stats.buys+=n}
    else if(id==='crit'){S.crit+=n;S.stats.buys+=n}
    else if(id.startsWith('tr:')){S.htr=S.htr||{};S.htr[id.slice(3)]=hTr(id.slice(3))+n;S.stats.buys+=n}
    else{S.comp[i]+=n;S.stats.buys+=n;renderPets()}
    full=true;
  }
  if(b.dataset.dg!==undefined){dgStart();return}
  if(b.dataset.pt!==undefined){ptStart();return}
  if(b.dataset.xm){xmOpen(+b.dataset.xm);return}
  if(b.dataset.fam){const f=FAMS.find(x=>x.k===b.dataset.fam);if(!f)return;if(!S.fams)S.fams=[];if(!S.fams.includes(f.k)){if(S.stars<f.c)return;S.stars-=f.c;S.fams.push(f.k);sfx('relic');toast(f.n+' rejoint Lumi !','')}S.fam=f.k;renderPets();full=true;dirty=true;return}
  if(b.dataset.ch){chStart(b.dataset.ch);return}
  if(b.dataset.gslot){invOpen({w:'w',o:'o',a:'a',s:'s'}[b.dataset.gslot]||'w');return}
  if(b.dataset.gowar!==undefined){openVillage();vSheet='war';vRender();return}
  if(b.dataset.dshare!==undefined){duelShare();return}
  if(b.dataset.dfight!==undefined){const v=$('dcode').value||window.__dcode||'';duelStart(b64d(v));return}
  if(b.dataset.dq!==undefined){const q=S.dly.q[+b.dataset.dq];if(q&&!q.c&&dqProg(q)>=q.n){q.c=true;const g=dqGold();S.stars+=q.st;S.gold+=g;S.stats.earned+=g;sfx('claim');toast(`+${q.st} étoiles et ${fmt(g)} or`,STAR);full=true}}
  if(b.dataset.dtour!==undefined&&S.dly&&!S.dly.tour&&S.dly.tb&&tourDone().every(x=>x)){S.dly.tour=true;S.stars+=10;S.epacks=(S.epacks||0)+1;sfx('claim');toast('Tour du jour : paquet épique et 10 étoiles !','');full=true}
  if(b.dataset.dbonus!==undefined&&dqBonusReady()){S.dly.bonus=true;S.stars+=5;seaAdd(15);givePack('pour tes quêtes du jour');full=true}
  if(b.dataset.ach){achClaim(b.dataset.ach);return}
  if(b.dataset.sea!==undefined){seaClaim();return}
  if(b.dataset.claim){
    const i=+b.dataset.claim,m=S.missions[i];if(!m||!mdone(m))return;
    S.stars+=m.stars;S.gold+=m.gold;S.mdone++;gainXp(m.xp);seaAdd(5);if(Math.random()<.07)givePack('grâce à la mission');
    if(m.el){S.ess[m.el]+=m.en;S.stats.essG+=m.en}
    S.missions.splice(i,1);
    S.missions.push(newMission(S.missions.map(x=>x.k).concat(m.k)));
    sfx('claim');full=true;
  }
  if(b.dataset.reroll){
    if(Date.now()<S.lastReroll+60000)return;
    const i=+b.dataset.reroll;S.missions[i]=newMission(S.missions.map(x=>x.k));S.lastReroll=Date.now();sfx('ui');full=true;
  }
  if(b.dataset.col){
    const i=+b.dataset.col,c=COLORS[i];
    if(!S.owned.includes(i)){if(c.req){if(!c.req()){toast('Aura spéciale : '+c.how,'');sfx('miss');return}S.owned.push(i);sfx('relic')}else{if(S.stars<c.p)return;S.stars-=c.p;S.owned.push(i);sfx('claim')}}else sfx('ui');
    S.color=i;renderHero();full=true;
  }
  if(b.dataset.evo)evolve(b.dataset.evo);
  if(b.dataset.reb!==undefined&&soulsFor()>0){const g=soulsFor();showModal(`<div class="pic rebpic">${heroImg(curForm())}</div><h2>Renaître ?</h2><p>Tu gagnes <b>${g} âmes</b>${SOUL}. Chaque âme gagnée donne pour toujours +10 % de dégâts et +5 % d'or.</p>${patience()>1.01?`<p class="note">Bonus de patience : <b>+${Math.round(100*(patience()-1))} %</b> d'âmes (partie de ${Math.floor(runH())} h).</p>`:''}<p class="note" style="text-align:left;margin:10px 0">Tu repars de la zone ${1+5*rbT('depart')+(S.reb.n+1>=3?5:0)} : or, entraînement et alliés sont remis à zéro.<br>Tu gardes ton niveau, tes évolutions, étoiles, essences, reliques, cartes, armes et ton village.</p><button class="big" data-rebok>Renaître</button><button class="big alt" data-close style="margin-top:10px">Plus tard</button>`)}
  if(b.dataset.rt){const t=RT.find(x=>x.k===b.dataset.rt),l=rbT(t.k),c=rtCost(t,l);if(l<t.max&&S.reb.souls>=c){S.reb.souls-=c;S.reb.t[t.k]=l+1;sfx('relic');toast(`${t.n} niveau ${l+1}`,SOUL);full=true}}
  if(b.dataset.respec!==undefined&&stage()>=2&&S.stars>=10){S.stars-=10;S.path=['egg','lumi'];renderHero();renderSkills();sfx('fail');full=true}
  dirty=true;
});
function evolve(k){
  const g=FORMS[k];if(!g||g.from!==curForm()||!reqOk(k))return;
  S.stars-=g.stars;for(const e in g.ess)S.ess[e]-=g.ess[e];
  S.path.push(k);if(!S.seenPaths.includes(k))S.seenPaths.push(k);
  renderHero();renderSkills();full=true;dirty=true;
  sfx('evolve');vib(80);
  const f=$('flash');f.style.background='#fff';f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>{f.style.transition='opacity 1.2s';f.style.opacity=0});
  const sk=SKILLS[g.sk],pt=pasText(g.pas);
  showModal(`<div class="pic">${heroImg(k)}</div><h2>${g.n} !</h2><p>${g.d}<br>Tous tes dégâts sont doublés.${pt.length?'<br>'+pt.join(' · '):''}${sk?`<br><br>Nouvelle capacité : <b>${sk.n}</b><br>${sk.d}`:''}</p><button class="big" data-close>En avant !</button>`);
}
function rebHtml(){
  const R=S.reb,g=soulsFor();
  if(S.maxZone<25&&!R.tot)return '';
  let h=`<h4>Renaissance</h4><div class="rebbox"><p><b>${R.souls}</b> ${SOUL} âmes à dépenser · ${R.tot} gagnées au total<br>Bonus permanent : <b>+${R.tot*10} %</b> de dégâts et <b>+${R.tot*5} %</b> d'or${R.n?` · ${R.n} renaissance${R.n>1?'s':''}`:''}</p>`;
  h+=g?`<button class="big" data-reb>Renaître (+${g} âmes)</button><p class="rebprev">Dégâts après renaissance : <b>×${((1+.1*(R.tot+g))/(1+.1*R.tot)).toFixed(2)}</b> ${rebGood()?'<span class="good">Bon moment pour renaître !</span>':'<span>Avance encore un peu pour gagner plus.</span>'}</p><p class="note">Plus tu vas loin et plus ta partie dure, plus tu gagnes d'âmes : à la zone ${S.maxZone+10} tu en aurais ${soulsAt(S.maxZone+10)}. Bonus de patience : <b>+${Math.round(100*(patience()-1))} %</b> (+10 % par heure de partie, jusqu'à +100 %).</p>`
    :`<button class="big alt" disabled>Renaître (zone ${rebNeed()})</button><p class="note">Atteins la zone ${rebNeed()} pour renaître : tu repars de zéro mais beaucoup plus fort.</p>`;
  h+='</div>';
  h+=`<div class="rebm">${REBM.map(m=>`<div class="${R.n>=m.n?'ok':''}"><b>${m.n}</b><span>${m.t}</span></div>`).join('')}</div>`;
  if(R.tot)h+=RT.map(t=>{const l=rbT(t.k),c=rtCost(t,l),mx=l>=t.max;return `<div class="row"><div class="ic" style="background:#5b3d8a">${SOUL}</div><div class="tx"><b>${t.n}</b><span class="lv">${l}/${t.max}</span><small>${t.d}</small></div>${mx?'':`<button class="buy" data-rt="${t.k}" ${R.souls>=c?'':'disabled'}><span>${SOUL}${c}</span></button>`}</div>`}).join('');
  return h;
}
function doRebirth(){
  if(CH)chEnd(false);
  const g=soulsFor();if(!g)return;
  S.reb.souls+=g;S.reb.tot+=g;S.reb.n++;S.reb.at=Date.now();
  const z=1+5*rbT('depart')+(S.reb.n>=3?5:0);S.reb.z0=z;
  Object.assign(S,{gold:0,zone:z,maxZone:z,kills:0,tap:0,crit:0,cds:{},buffs:{},midas:0,judge:0,auto:true});
  S.comp=COMPS.map(()=>0);
  S.missions=S.missions.filter(m=>m.k!=='zone');ensureMissions();
  applyBiome();spawn();renderPets();renderSkills();renderHero();save();full=true;dirty=true;
  sfx('evolve');vib(120);
  const f=$('flash');f.style.background='#d9b8ff';f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>{f.style.transition='opacity 1.6s';f.style.opacity=0});
  showModal(`<div class="pic rebpic">${heroImg(curForm())}</div><h2>Renaissance !</h2><p>+${g} âmes ${SOUL}<br>Ton héros fait désormais <b>+${S.reb.tot*10} %</b> de dégâts et gagne <b>+${S.reb.tot*5} %</b> d'or.<br><br>Dépense tes âmes dans l'onglet Évolution.</p><button class="big" data-close>Repartir à l'aventure</button>`);
}
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-rebok]'))doRebirth()});
/* guide: short tips shown once, at the moment a new feature becomes useful */
const deckFree=()=>{try{return deckIds().length<deckSlots()&&CARDS.some(c=>cCount(c.id)&&!deckIds().includes(c.id))}catch(e){return false}};
let hintT=0;
function hintShow(h,txt,tab,btn){S.hint[h]=1;hintT=Date.now();showModal(`<h2>${txt[0]}</h2><p>${txt[1]}</p>${tab?`<button class="big" data-close data-hintgo="${tab}">${btn}</button>`:''}<button class="big alt" data-close style="margin-top:8px">${tab?'Plus tard':'Super !'}</button>`);sfx('claim');return true}
function hintTick(){
  if(S.tut<99||!$('title').classList.contains('off')||$('modal').classList.contains('on')||$('vill').classList.contains('on')||(D&&!D.over)||RS||CH)return;
  const now=Date.now();if(now-hintT<20000)return;
  if(!S.hint){S.hint={slots:1,sets:{}};for(const st of SETS())if(st.ids.every(id=>cCount(id)))S.hint.sets[st.k]=1;S.hint.setsOld=Object.keys(S.hint.sets).length}
  const H=S.hint;
  if(!H.deck&&ownN()>=1&&!deckIds().length)return hintShow('deck',['Nouveau : ton deck !','Choisis jusqu\'à 5 cartes. Chacune donne un gros bonus dans son mode : les monstres rapportent plus d\'or en aventure, les armes frappent plus fort en défense, les bâtiments renforcent le village…<br><br>Dans l\'onglet Cartes, touche une carte puis « Mettre dans le deck ».'],'best','Voir mes cartes');
  if(deckSlots()>(H.slots||1)){const n=deckSlots();H.slots=n;return hintShow('slot'+n,[`Emplacement de deck n°${n} !`,`Tu as assez de cartes différentes pour mettre ${n} cartes dans ton deck. Ajoute la meilleure de ta collection.`],'best','Choisir une carte')}
  if(H.setsOld&&!H.setsMsg){H.setsMsg=1;return hintShow('setsMsg',['Tes familles complètes','Chaque famille de cartes complète donne maintenant son propre bonus permanent : +25 % d\'or pour une région de monstres, défense ×1,5 pour les armes, tours ×1,5 pour le village…'],'best','Voir')}
  for(const st of SETS())if(!H.sets[st.k]&&st.ids.every(id=>cCount(id))){H.sets[st.k]=1;return hintShow('set_'+st.k,['Famille complète : '+st.n+' !','Bonus permanent : '+SETBN[st.cat]+'.'],null)}
  if(!H.tour&&S.maxZone>=6&&tabOpen('mis')&&tabOpen('vil'))return hintShow('tour',['Nouveau : le Tour du jour','Chaque jour, fais une action dans chaque mode : bats un boss, gagne une défense, construis au village et ouvre un paquet de cartes. Tu gagnes un paquet épique et 10 étoiles.'],'mis','Voir les missions');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hintgo]');if(b){const t=document.querySelector('#tabs [data-t='+b.dataset.hintgo+']');if(t)setTimeout(()=>t.click(),50)}});
const TUT=[
  {t:'Tape sur le squelette pour l\'attaquer !',el:'#mon',ok:()=>S.stats.taps>=8},
  {t:'Chaque monstre vaincu donne de l\'or. Achète « Force du coup » pour frapper plus fort.',el:()=>tabNow==='hero'?'[data-buy=tap]':'#tabs [data-t=hero]',ok:()=>S.tap>=1},
  {t:'Une cible lumineuse apparaît parfois sur le monstre : touche-la pour faire de gros dégâts !',el:()=>weak?'#weak':null,ok:()=>S.stats.weak>=1},
  {t:'Recrute ton premier allié : il attaque tout seul, même quand tu ne joues pas.',el:()=>tabNow==='comp'?'[data-buy=c0]':'#tabs [data-t=comp]',ok:()=>S.comp[0]>=1,un:'comp'},
  {t:'Bats 10 monstres pour passer à la zone suivante. Atteins la zone 3 !',el:'.zt',ok:()=>S.maxZone>=3},
  {t:'Les missions donnent des étoiles, de l\'or et des essences. Ouvre l\'onglet Missions.',el:'#tabs [data-t=mis]',ok:()=>tabNow==='mis',un:'mis'},
  {t:'Ouvre l\'onglet Évolution : ton héros y devient plus fort.',el:'#tabs [data-t=evo]',ok:()=>tabNow==='evo',un:'evo'},
  {t:'Continue l\'aventure jusqu\'à la zone 5 pour débloquer ton village.',el:null,ok:()=>S.maxZone>=5,quiet:1},
  {t:'Ton village est débloqué ! Ouvre-le : le bouton « ? » y explique tout.',el:'#tabs [data-t=vil]',ok:()=>S.tutV,un:'vil'},
  {t:'Tu as un paquet de cartes ! Ouvre l\'Inventaire, rubrique Cartes : chaque carte donne un bonus permanent.',el:'#tabs [data-t=inv]',ok:()=>tabNow==='best'||document.body.classList.contains('invfull'),un:'best'}
];
const VER='1.0 bêta',NEWS=['Bienvenue dans la première version de Lumi et l\'Étoile ! Le jeu est encore en développement : de nouvelles choses arrivent régulièrement','1.48.2 : donjon, le nom du sort lancé s\'affiche en petit en haut de l\'écran, plus au milieu','1.48.1 : sorts du donjon plus clairs · chaque carte montre son icône et ce qu\'elle fait · un bandeau dit quel sort part et son effet · toucher un sort pas prêt explique pourquoi (énergie qui manque, recharge) · effets actifs affichés avec leur temps · bouton 📖 Sorts qui explique tout','1.48 : donjons améliorés · chaque boss a son attaque à lui (cercle d\'os, toiles de la Reine, pluie de venin, charge du Grand Loup, souffle du Dragon, séisme du Tyran) · trophées de boss (+1,5 % de vie et de dégâts chacun, étoiles et paquet la première fois) et record de temps par donjon · nouvelles salles : autel de bénédiction et embuscade avec trésor','1.47.7 : le mode infini de la défense a son bouton ∞ à côté de « Défendre » (il s\'ouvre après la vague 30)','1.47.6 : donjon en groupe, tes coéquipiers voient tes renforts (et toi les leurs)','1.47.5 : le téléphone chauffe moins (aventure dessinée 30 fois par seconde, jamais plus de 60 ailleurs, effets plus légers) · un nouveau bâtiment arrive au niveau du château moins un','1.47.4 : donjon en groupe plus fluide, ton allié ne traîne plus derrière sa vraie position','1.47.3 : les pouvoirs se rechargent plus vite en fin de partie (jusqu\'à 4 à 5 secondes)','1.47.2 : les étoiles sont plus rares et ont plus de valeur (coffres volants, missions, coffre fuyard, Gardien) · plus de poussière à la place','1.47 : 4 boucles dans le combat : coup étoile en enchaînant les coups (2 s), proie à abattre (1 min), coffre fuyard à attraper (3 min), Gardien couronné et son grand trésor (10 min), avec l\'annonce de ce qui arrive · chaque zone a son fond (moment de la journée, météo, décor) · zones après 100 rééquilibrées · donjon en groupe dans Missions › Donjons et bouton « Groupe » · garder un pouvoir appuyé ne le relance plus sans fin · premier chargement plus rapide','1.46 : talents de classe (1 point tous les 10 niveaux, talent ultime de spécialité) · siège de la semaine après le raid 20, avec classement · résumé de retour (chantiers, pierre, expédition…) · ensembles d\'objets (arme + main gauche) · les boss préparent un coup spécial : contre-le avec un pouvoir · option « Aucune secousse » · date de la dernière sauvegarde du compte','1.45.1 : les paquets de cartes s\'achètent de nouveau (or ou étoiles), les cartes seules non · récupérer une récompense ne remonte plus en haut de la page · le bouton 1v1 ne cache plus de pouvoir','1.45 : 5 nouveaux entraînements (Puissance, Coup dévastateur, Concentration, Flair de l\'or, Rythme) · les objets de ta classe sont plus forts (arme ×2, signature de ta spécialité ×3) · les raids du village s\'arrêtent après le niveau 20 · plus de tremblement d\'écran en lançant un sort','1.44 : écran sans long défilement (sous-onglets Missions, Saison, Portail, Donjon, Événements, Succès) · Inventaire unifié avec tes decks en direct et 3 préréglages en 1 clic','Saison complète : modificateur du mois, 5 objectifs, Passe Étoile gratuit, Héritage +2 % par saison finie · Synthèse d\'éclats (os → éclats → poussière) · 2 nouvelles régions : Toundra boréale et Repaire du dragon','Nouveau : tous tes bonus comptent vraiment (les monstres ne grandissent plus avec tes dégâts) · 📊 Détail des dégâts sous les statistiques · un pouvoir ne raccourcit plus jamais un autre','Inventaire dans la barre : tes cartes y sont rangées · plus d\'achat de carte, la poussière améliore celles que tu as · les mythiques montent enfin de niveau (+25 % de tous les dégâts par niveau)','PC : Espace frappe, 1 à 6 lancent les pouvoirs (touches affichées) · saisons à thème chaque mois avec un mode vedette · « À quoi servent mes monnaies ? » dans l\'Inventaire','Aventure : tape sur les monstres, fais évoluer Lumi, recrute des alliés, explore les donjons et le portail des Terres sauvages','Village : agrandis ton île parcelle par parcelle, construis, monte tes bâtiments jusqu\'au niveau 15, relie-les par des chemins et défends-les contre les raids','Armée : compose tes troupes (chevaliers, voleuses, barbares, mages, artificiers, dragons), améliore-les au laboratoire et attaque des joueurs de ta force','Cartes : collectionne-les, construis ton deck et ton deck de combat, complète les familles','Noël : calendrier de l\'Avent et pack d\'apparences exclusif pour ceux qui jouent pendant les fêtes'];
/* the "what's new" window opens by itself only for big updates (a new first number: 2.x → 3.0); small updates are listed in the settings */
const newsHtml=()=>`<h2>Quoi de neuf ?</h2><p style="text-align:left">${NEWS.map(n=>'• '+n).join('<br>')}</p><button class="big" data-close>C'est parti !</button>`;
/* legal notice, reachable from the title screen */
function legalHtml(){return `<h2>Mentions légales</h2><div style="text-align:left;font-size:.9rem;line-height:1.45">
<p><b>Éditeur</b><br>Lumi et l'Étoile est un jeu amateur, gratuit et non commercial, réalisé par un particulier avec l'aide de Claude (Anthropic). Contact : par le dépôt GitHub du jeu (onglet « Issues »).</p>
<p><b>Hébergement</b><br>GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. Le mode en ligne (facultatif) utilise Supabase, Inc.</p>
<p><b>Données personnelles</b><br>Ta partie est enregistrée sur ton appareil. Si tu crées un compte : ton pseudo, ton village et ta progression sont envoyés au serveur du jeu ; avec Google, seuls ton adresse e-mail et ton identifiant servent à retrouver ta partie. Pas de publicité, pas d'achat, pas de pistage. Tu peux demander la suppression de tes données par le dépôt GitHub. <a href="privacy.html" target="_blank" rel="noopener">Politique de confidentialité</a></p>
<p><b>Contenus</b><br>Modèles 3D : KayKit (Kay Lousberg), Quaternius et Kenney, sous licence CC0. Sons : Kenney (CC0 et MIT). Moteur 3D : three.js (licence MIT). Polices : Luckiest Guy et Baloo 2 (SIL Open Font License). Le code et l'histoire du jeu appartiennent à leur auteur.</p>
</div><button class="big" data-close>Fermer</button>`}
/* screen orientation: landscape is handier to manage the village. Android can lock it (in full screen); on iPhone the player just turns the phone, the layout follows */
async function setOrient(land){S.opt.land=!!land;save();
  if(land){try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){toast('Tourne ton téléphone : le jeu s\'adapte au mode paysage','')}}
  else{try{screen.orientation.unlock()}catch(e){}try{if(document.fullscreenElement)await document.exitFullscreen()}catch(e){}}
  orientBtn()}
/* "install on my phone": the site can live on the home screen like an app (full screen, own icon) */
let instEvt=null;const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEvt=e});
window.addEventListener('appinstalled',()=>{instEvt=null;instBtn();toast('Lumi est sur ton écran d\'accueil !','')});
function instBtn(){const b=$('tinst');if(b)b.style.display=isStandalone()?'none':''}
/* Google sign-in offered on the title screen, before playing: a returning player gets the saved game back at once */
function googleBtnT(){const b=$('tgoogle');if(b)b.style.display=S.google?'none':''}
document.addEventListener('click',e=>{if(e.target.closest('#tgoogle')){sfx('ui');googleLogin()}});
function installHtml(){const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),and=/Android/.test(ua);
  const I=`<div class="ibox"><h4>Sur iPhone ou iPad</h4><ol class="isteps"><li>Ouvre le site dans <b>Safari</b>.</li><li>Touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut, en bas de l'écran).</li><li>Descends et choisis <b>« Sur l'écran d'accueil »</b>.</li><li>Touche <b>Ajouter</b> : l'icône de Lumi apparaît sur ton bureau.</li></ol><p class="note" style="margin:0">Sur iPhone, l'application garde sa propre sauvegarde : avant, connecte-toi avec Google dans les Réglages du jeu (roue dentée en haut) pour retrouver ta partie dedans.</p></div>`;
  const A=`<div class="ibox"><h4>Sur Android</h4><ol class="isteps"><li>Ouvre le site dans <b>Chrome</b>.</li><li>Touche le menu <kbd>⋮</kbd> en haut à droite.</li><li>Choisis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.</li><li>Confirme : l'icône de Lumi apparaît sur ton bureau.</li></ol></div>`;
  const fold=h=>h.replace('<div class="ibox"><h4>','<details class="ibox"><summary><b>').replace('</h4>','</b></summary>').replace(/<\/div>$/,'</details>');
  return `<h2>Installer le jeu</h2><p>Mets Lumi sur l'écran d'accueil de ton téléphone : le jeu s'ouvre en plein écran comme une vraie application, et marche même sans réseau.</p>${instEvt?`<button class="big" data-instnow style="margin-bottom:12px">Installer maintenant</button>`:''}${ios?I+fold(A):and?A+fold(I):fold(A)+fold(I)}<button class="big alt" data-close>Fermer</button>`}
document.addEventListener('click',async e=>{if(e.target.closest('#tinst')){showModal(installHtml());sfx('ui')}else if(e.target.closest('[data-instnow]')&&instEvt){const ev=instEvt;instEvt=null;$('modal').classList.remove('on');try{ev.prompt();await ev.userChoice}catch(x){}}});
instBtn();googleBtnT();
setTimeout(()=>{if(S.acct)cloudSync(SYNC.ref)},1500);
/* silent updates: a game left open on the phone keeps its old version; when it comes back to the screen (and every 10 min)
   it checks the site, and if a newer version is out it saves and reloads by itself (never during a battle) */
const MYV=((document.querySelector('script[src*="jeu.js"]')||{}).src||'').split('v=')[1]||'';
/* an update never interrupts the game: it is installed only on the title screen or when the player comes back to the app,
   and never during a fight, a pack opening, an attack or an open window */
const updBusy=()=>!!(RS||CH||D||WAR||$('open').classList.contains('on')||$('modal').classList.contains('on')||$('vill').classList.contains('raid'));
let updT=0;async function updCheck(back){if(!MYV||window.claude||!/^https?:/.test(location.protocol)||Date.now()-updT<15000)return;updT=Date.now();
  try{const t=await (await fetch('index.html?u='+Date.now(),{cache:'no-store'})).text(),m=t.match(/jeu\.js\?v=([0-9a-z.]+)/i);
    if(m&&m[1]!==MYV){const onTitle=!$('title').classList.contains('off');if(!(onTitle||back)||updBusy()){updT=0;return}/* never loop: at most 2 reloads for the same new version in 10 minutes (the site's cache can lag behind), and the page is asked for fresh */
      let u={};try{u=JSON.parse(sessionStorage.getItem('ph_upd')||'{}')}catch(e){}if(u.v===m[1]&&Date.now()-u.t<600000&&u.n>=2)return;
      try{sessionStorage.setItem('ph_upd',JSON.stringify({v:m[1],t:u.v===m[1]?u.t:Date.now(),n:u.v===m[1]?(u.n||0)+1:1}))}catch(e){}
      actMark('');save();try{await cloudBackup(true)}catch(e){}location.replace(location.pathname+'?u='+Date.now())}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>updCheck(true),800);else actMark('')});setInterval(()=>updCheck(false),600000);
/* memory guard: what the player is doing is noted every 2 s; if the phone closed the page in the middle of an attack or a
   pack opening (it does that when memory runs out), the next start switches to the light mode and says why */
let PREVACT=null;try{PREVACT=JSON.parse(localStorage.getItem('ph_act')||'null')}catch(e){}
const actNow=()=>RS?'raid':$('open').classList.contains('on')?'pack':D?'def':'';
function actMark(k){try{localStorage.setItem('ph_act',JSON.stringify({k,t:Date.now()}))}catch(e){}}
window.addEventListener('pagehide',()=>actMark(''));
setInterval(()=>{if(!document.hidden)actMark(actNow())},2000);
function crashCheck(){const a=PREVACT;PREVACT=null;
  if(!a||!a.k||Date.now()-a.t>180000||!S||!S.opt)return;S.crashN=(S.crashN||0)+1;dirty=true;
  const what={raid:'une attaque',pack:"l'ouverture d'un paquet",def:'une défense'}[a.k]||'une partie';
  if(!S.opt.lite){S.opt.lite=1;applyOpt();setTimeout(()=>showModal(`<h2>Le jeu s'est fermé</h2><p>Ton téléphone a fermé le jeu pendant ${what}, sans doute faute de mémoire. Le <b>mode léger</b> est maintenant activé pour que ça ne se reproduise pas. Tu peux le retirer dans les Réglages.</p><button class="big" data-close>D'accord</button>`),1500)}}
function orientBtn(){const b=$('torient');if(b)b.textContent=S.opt.land?'Écran : paysage':'Écran : portrait'}
document.addEventListener('click',e=>{if(e.target.closest('#tlegal')){showModal(legalHtml());sfx('ui')}else if(e.target.closest('#torient')){setOrient(!S.opt.land);sfx('ui')}});
function newsCheck(){if(S.tut<99){S.seenVer=VER;return}if(S.seenVer===VER)return;const big=String(S.seenVer||'0').split('.')[0]!==VER.split('.')[0];S.seenVer=VER;dirty=true;if(!big)return;setTimeout(()=>{if($('modal').classList.contains('on'))return;showModal(newsHtml())},1400)}
document.addEventListener('click',e=>{if(e.target.closest('[data-newsopen]'))showModal(newsHtml())});
function applyOpt(){document.body.classList.toggle('bigtxt',!!S.opt.big);document.body.classList.toggle('lite',!!S.opt.lite)}
const tabOpen=t=>t==='hero'||S.tut>=99||TUT.findIndex(x=>x.un===t)<=S.tut;
function tabsLock(){document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('lk',!tabOpen(b.dataset.t)))}
let tutLast=-1;
function tutTick(){
  const b=$('tutb'),r=$('tutr'),hide=()=>{b.classList.remove('on');r.style.display='none'};
  /* 1.39: a fast player jumps over the adventure steps, not over the village and cards ones */
  if(S.tut<99&&S.maxZone>=6){const vi=TUT.findIndex(x=>x.un==='vil');if(vi>=0&&S.tut<vi){S.tut=vi;tabsLock();dirty=true}}
  if(S.tut>=99||INTRO)return hide();
  if($('modal').classList.contains('on'))return hide();
  let st=TUT[S.tut],adv=false;
  while(st&&st.ok()){S.tut++;st=TUT[S.tut];adv=true}
  if(adv){tabsLock();dirty=true;full=true;sfx('claim')}
  if(!st){S.tut=99;tabsLock();hide();toast('Tu connais l\'essentiel. Bonne aventure !','');return}
  if(!$('title').classList.contains('off')||$('modal').classList.contains('on')||$('vill').classList.contains('on')||$('open').classList.contains('on'))return hide();
  if(tutLast!==S.tut){tutLast=S.tut;b.querySelector('p').textContent=st.t}
  const sel=typeof st.el==='function'?st.el():st.el,e=sel&&document.querySelector(sel);
  const rc=e&&e.getClientRects().length?e.getBoundingClientRect():null,H=innerHeight;
  if(rc&&rc.width){r.style.display='block';r.style.left=rc.left-6+'px';r.style.top=rc.top-6+'px';r.style.width=rc.width+12+'px';r.style.height=rc.height+12+'px'}else r.style.display='none';
  b.classList.add('on');
  if(rc&&rc.width&&rc.top+rc.height/2>H*.5){b.style.top='auto';b.style.bottom=(H-rc.top+16)+'px'}
  else if(rc&&rc.width&&!st.quiet){b.style.bottom='auto';b.style.top=Math.min(H-150,rc.bottom+16)+'px'}
  else{b.style.top='auto';b.style.bottom=(H-$('panel').getBoundingClientRect().top+10)+'px'}
}
$('tutskip').onclick=()=>{S.tut=99;tabsLock();tutTick();sfx('ui');dirty=true};
