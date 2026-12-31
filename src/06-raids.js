/* ---------- raids: skeletons attack the 3D village, towers and walls defend it ---------- */
let RS=null;
const raidLive=()=>!!(RS&&RS.live&&!RS.over);
function raidState(){if(!S.vil)return null;if(!S.vil.raid)S.vil.raid={lvl:1,next:Date.now()+20*60e3,wins:0,losses:0};return S.vil.raid}
const raidGap=()=>rnd(3,5)*3600e3;
const TOW={archer:{rg:3.2,dmg:7,cd:.9,spl:0,c:0xffe08a,sz:.12},mage:{rg:2.8,dmg:15,cd:1.7,spl:1.1,c:0xff7a2e,sz:.2},cata:{rg:4.8,min:1.2,dmg:40,cd:3.6,spl:1.6,c:0x7a6a5a,sz:.3,arc:1},hall:{rg:2.6,dmg:5,cd:1,spl:0,c:0xbfe8ff,sz:.12},trap:{rg:1.6,dmg:9,cd:1,spl:1,c:0xdfe6ee,sz:.1},barracks:{rg:2,dmg:6,cd:1,spl:0,c:0xff5d73,sz:.1},
  frost:{rg:3,dmg:9,cd:1.1,spl:1.3,c:0x9fe6ff,sz:.16,slow:1,slowK:.45},ballista:{rg:5,dmg:110,cd:2.6,spl:0,c:0xd9c27a,sz:.1,strong:1},storm:{rg:3.2,dmg:22,cd:1.4,spl:0,c:0xfff36b,sz:.15,chain:1},
  tdgivre:{rg:2.8,dmg:3,cd:1,spl:1.2,c:0x9fe6ff,sz:.16,slow:.45},tdfeu:{rg:2.6,dmg:4,cd:.8,spl:0,c:0xff8a2e,sz:.14,burn:7},tdbal:{rg:5.6,dmg:60,cd:2.8,spl:0,c:0xd9c27a,sz:.1,strong:1},tdecl:{rg:3,dmg:18,cd:1.6,spl:0,c:0xfff36b,sz:.15,chain:3}};
const ETY={
  /* the Decoy card: a training dummy the towers shoot at; it never moves nor attacks */
  leurre:{n:'Leurre',m:'target',stat:1,hp:1,sp:0,dps:0,wall:1,sc:1.4,u:99,wt:0},
  min:{n:'Sbire',d:'Le soldat de base',u:1,wt:40,m:'Skeleton_Minion',w:'Walking_D_Skeletons',hp:1,sp:.75,dps:1,wall:1,sc:.48},
  rog:{n:'Coupe-jarret',d:'Rapide mais fragile',u:2,wt:18,m:'Skeleton_Rogue',w:'Running_C',hp:.7,sp:1.35,dps:.8,wall:1,sc:.48},
  war:{n:'Guerrier d\'os',d:'Costaud, casse les remparts 3 fois plus vite',u:3,wt:14,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:2.4,sp:.55,dps:1.3,wall:3,sc:.55},
  pz:{n:'Artificier',m:'RogueNH',w:'Walking_A',atkA:'1H_Ranged_Shoot',hp:.9,sp:.75,dps:1.15,wall:5,sc:.42,spl:1.4,tint:[1.5,.85,.55]},
  pf:{n:'Dragon',m:'q_dragon',fly:1,anim:1,hp:1.3,sp:1.05,dps:1.4,wall:1,sc:2.1,fire:0xff7a2e},
  fly:{n:'Crâne volant',d:'Vole par-dessus les remparts',u:3,wt:10,m:'hw_skull',fly:1,hp:.55,sp:1.1,dps:.9,wall:1,sc:.55},
  mag:{n:'Mage d\'os',d:'Tire des boules d\'ombre de loin',u:4,wt:12,m:'Skeleton_Mage',w:'Walking_A',hp:.8,sp:.7,dps:1.1,wall:1,sc:.48,rng:4.2,bolt:0x9b5bff},
  bomb:{n:'Kamikaze',d:'Explose contre le premier obstacle',u:5,wt:8,m:'Skeleton_Rogue',w:'Running_C',hp:.6,sp:1.55,dps:1,wall:1,sc:.44,bomb:9,tint:[1.7,.55,.45]},
  heal:{n:'Nécromancien',d:'Soigne les squelettes autour de lui',u:6,wt:6,m:'Skeleton_Mage',w:'Walking_A',hp:1.1,sp:.65,dps:.6,wall:1,sc:.5,heal:1,tint:[.6,1.6,.7]},
  shield:{n:'Garde de fer',d:'Armure : encaisse 45 % de dégâts en moins',u:7,wt:10,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:1.6,sp:.6,dps:1.1,wall:1.5,sc:.52,arm:.55,tint:[.7,.85,1.5]},
  brute:{n:'Colosse',d:'Énorme, pulvérise les remparts',u:8,wt:5,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:4.5,sp:.42,dps:2.2,wall:5,sc:.8,tint:[.7,.62,.6]},
  boss:{n:'Roi d\'os',d:'Boss des niveaux 5, 15, 25…',m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:10,sp:.5,dps:3,wall:3,sc:.8},
  liche:{n:'Liche',d:'Boss des niveaux 10, 20…, tire et soigne',m:'Skeleton_Mage',w:'Walking_A',hp:9,sp:.5,dps:2.5,wall:2,sc:.82,rng:5,bolt:0x3dd8ff,heal:1,tint:[1.2,.7,1.7]}
};
Object.assign(ETY,{
  pk:{n:'Chevalier',m:'Knight',w:'Walking_A',atkA:'1H_Melee_Attack_Chop',hp:1.2,sp:.7,dps:1,wall:1.5,sc:.42},
  pb:{n:'Barbare',m:'Barbarian',w:'Walking_A',atkA:'2H_Melee_Attack_Chop',hp:1.6,sp:.6,dps:1.3,wall:4,sc:.44},
  pr:{n:'Voleuse',m:'Rogue',w:'Walking_A',atkA:'Dualwield_Melee_Attack_Stab',hp:.8,sp:1.2,dps:.9,wall:1,sc:.42},
  lumi:{n:'Lumi',hero:1,w:'Walking_A',atkA:'1H_Melee_Attack_Chop',hp:1,sp:1.1,dps:1,wall:2,sc:.5},
  pm:{n:'Mage',m:'Mage',w:'Walking_A',atkA:'Spellcast_Shoot',hp:.7,sp:.65,dps:1.1,wall:1,sc:.42,rng:4,bolt:0xff7a2e}
});
const RTYPES=['min','rog','war','fly','mag','bomb','heal','shield','brute'];
/* enemies that only come in the tower defense (td: first wave they can appear) */
Object.assign(ETY,{
  fury:{n:'Enragé',d:'Court deux fois plus vite une fois blessé',td:6,m:'Skeleton_Rogue',w:'Running_C',hp:1.2,sp:.8,dps:1,wall:1,sc:.5,rage:1,tint:[1.8,.6,.6]},
  spectre:{n:'Spectre',d:'Devient intouchable par moments',td:9,m:'Skeleton_Mage',w:'Walking_A',hp:.9,sp:.85,dps:1,wall:1,sc:.48,ghost:1,mr:.5,tint:[1.3,1.6,1.9]},
  split:{n:'Ossuaire',d:'Se brise en 3 sbires quand il tombe',td:12,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:2,sp:.55,dps:1,wall:1,sc:.62,split:3,tint:[1.35,1.15,.75]},
  banner:{n:'Porte-étendard',d:'Les squelettes autour de lui avancent 20 % plus vite',td:16,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:1.8,sp:.6,dps:1,wall:1,sc:.56,aura:1,tint:[1.7,1.45,.5]},
  frost:{n:'Squelette de givre',d:'Insensible au givre et au feu',td:20,m:'Skeleton_Minion',w:'Walking_D_Skeletons',hp:1.4,sp:.8,dps:1,wall:1,sc:.52,immune:1,tint:[.65,1.15,2]}});
const TDTYPES=['fury','spectre','split','banner','frost','heal'];
ETY.mag.mr=.6;ETY.liche.mr=.6;ETY.heal.mr=.7;ETY.brute.arm=.75;ETY.boss.arm=.8;
/* towers whose shots are magic: they go through armour, but spectres, bone mages and liches resist them */
const TDMAG={mage:1,tdecl:1,tdfeu:1,tdgivre:1};
function pickTdType(w){const fav=RS&&RS.td&&TDMAPS[RS.mp]?TDMAPS[RS.mp].fav:[];const ok=TDTYPES.filter(k=>(ETY[k].td||8)-(fav.includes(k)?4:0)<=w);if(!ok.length)return 'min';
  /* the map's favourite enemies come three times as often */
  const L=ok.flatMap(k=>fav.includes(k)?[k,k,k]:[k]);return L[Math.floor(Math.random()*L.length)]}
const tdGhost=(e,R)=>ETY[e.ty].ghost&&((R.t+e.t0*1.7)%4)<1.2;
function pickRaidType(L){const w=RTYPES.filter(k=>ETY[k].u<=L).map(k=>[k,ETY[k].wt]);let t=Math.random()*w.reduce((a,x)=>a+x[1],0);for(const [k,v] of w){if((t-=v)<0)return k}return 'min'}
const bHp=b=>(b.t==='wall'?100:b.t==='hall'?420:130)*1.55**(Math.max(1,b.l)-1);
const hk=(q,r)=>q+','+r;
const heroRaidDps=(h=hallL())=>6.5*1.45**(h-1)*(1+.02*(S.lvl-1))*(1+.2*stage())*(1+cBonus('v'))*(1+deckB('a'));
const heroRaidHp=(h=hallL())=>160*1.5**(h-1)*(1+.02*(S.lvl-1));
const weekKey=()=>Math.floor((Date.now()/864e5+3)/7);
const kingNext=()=>{const R=raidState();return R&&R.wk!==weekKey()};
function raidMake(live){
  const R=raidState(),L=SIEGEON?siegeL():R.lvl,king=!SIEGEON&&R.wk!==weekKey(),n=Math.min(28,Math.round((3+Math.ceil(L*1.3))*(king?1.3:1))),hp=28*1.34**(L-1)*(wevOn('raid')?1.3:1),dps=5*1.3**(L-1);
  const a0=Math.random()*Math.PI*2,ad=h=>{const [x,z]=hx(...h);let d=Math.atan2(x,z)-a0;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))};
  const ring=BORDER.slice();
  const edge=ring.sort((A,B)=>ad(A)-ad(B)).slice(0,Math.max(4,VR+2));
  const en=[];
  for(let i=0;i<n;i++){const ty=i<2?'min':pickRaidType(L),E=ETY[ty],[q,r]=edge[i%edge.length];en.push({ty,q,r,hp:hp*E.hp,max:hp*E.hp,dps:dps*E.dps,sp:E.sp,t0:i*.75,on:false,dead:false})}
  if(L%5===0||king){const bt=L%10===0?'liche':'boss',E=ETY[bt],[q,r]=edge[0];en.push({ty:bt,q,r,hp:hp*E.hp,max:hp*E.hp,dps:dps*E.dps,sp:E.sp,t0:n*.75+1,on:false,dead:false})}
  for(const e of en){[e.x,e.z]=hx(e.q,e.r)}
  const bl=S.vil.b.filter(b=>!isDeco(b.t)).map(b=>({b,t:b.t,q:b.q,r:b.r,l:b.l,hp:bHp(b),max:bHp(b),cd:Math.random(),dead:false}));
  const hb=bl.find(x=>x.t==='hall'),[hx0,hz0]=hb?hx(hb.q,hb.r):[0,0];
  RS={siege:SIEGEON,L,king,en,bl,t:0,T:80,shots:[],live,over:false,field:null,stolen:0,res:null,
    hero:{x:hx0+.9,z:hz0+.9,hp:heroRaidHp(),max:heroRaidHp(),dps:heroRaidDps(),cd:0,dead:false,resp:0,tg:null,focus:null,hx0,hz0:hz0+.9,ry:0,kills:0}};
}
/* path cost of crossing a wall: a few tiles more than walking, never more, so troops break the wall in front of them
   instead of walking all around the island to the weakest one (as in Clash of Clans) */
const wallCost=w=>1+Math.min(3,1+w.hp/Math.max(1,w.max)*2);
function raidField(){
  const N=new Map();for(const h of HEXES)N.set(hk(...h),Infinity);for(const [q,r] of BORDER)if(true)N.set(hk(q,r),Infinity);
  const bm=new Map();for(const x of RS.bl)if(!x.dead){const k=hk(x.q,x.r),o=bm.get(k);if(!o||x.t==='wall')bm.set(k,x)}RS.bm=bm;
  const open=[];for(const x of RS.bl)if(!x.dead&&x.t!=='wall'){N.set(hk(x.q,x.r),0);open.push([x.q,x.r])}
  while(open.length){let bi=0,bv=Infinity;for(let i=0;i<open.length;i++){const v=N.get(hk(...open[i]));if(v<bv){bv=v;bi=i}}const [q,r]=open.splice(bi,1)[0];
    for(const [a,b] of NB6){const k=hk(q+a,r+b);if(!N.has(k))continue;const w=bm.get(k),c=bv+(w&&w.t==='wall'?wallCost(w):1);if(c<N.get(k)){N.set(k,c);open.push([q+a,r+b])}}}
  RS.field=N;
  const F=new Map();for(const k of N.keys())F.set(k,Infinity);const op2=[];for(const x of RS.bl)if(!x.dead&&x.t!=='wall'){F.set(hk(x.q,x.r),0);op2.push([x.q,x.r])}
  while(op2.length){const [q,r]=op2.shift(),bv=F.get(hk(q,r));for(const [a,b] of NB6){const k=hk(q+a,r+b);if(F.has(k)&&bv+1<F.get(k)){F.set(k,bv+1);op2.push([q+a,r+b])}}}
  RS.fieldF=F;
  /* fields towards preferred targets (defenses / resources), used by troops with a role while such targets stand */
  const pf=(test)=>{const M=new Map();for(const k of N.keys())M.set(k,Infinity);const o=[];for(const x of RS.bl)if(!x.dead&&x.t!=='wall'&&test(x.t)){M.set(hk(x.q,x.r),0);o.push([x.q,x.r])}
    if(!o.length)return null;while(o.length){let bi=0,bv=Infinity;for(let i=0;i<o.length;i++){const v=M.get(hk(...o[i]));if(v<bv){bv=v;bi=i}}const [q,r]=o.splice(bi,1)[0];
      for(const [a,b] of NB6){const k=hk(q+a,r+b);if(!M.has(k))continue;const w=bm.get(k),c=bv+(w&&w.t==='wall'?wallCost(w):1);if(c<M.get(k)){M.set(k,c);o.push([q+a,r+b])}}}return M};
  RS.fieldD=RS.war?pf(t=>!!TOW[t]&&t!=='hall'):null;
  /* flyers going for the towers ignore the walls */
  RS.fieldDF=null;if(RS.war){const M=new Map();for(const k of N.keys())M.set(k,Infinity);const o=[];for(const x of RS.bl)if(!x.dead&&TOW[x.t]&&x.t!=='hall'&&x.t!=='wall'){M.set(hk(x.q,x.r),0);o.push([x.q,x.r])}
    if(o.length){while(o.length){const [q,r]=o.shift(),bv=M.get(hk(q,r));for(const [a,b] of NB6){const k=hk(q+a,r+b);if(M.has(k)&&bv+1<M.get(k)){M.set(k,bv+1);o.push([q+a,r+b])}}}RS.fieldDF=M}}RS.fieldR=RS.war?pf(t=>['mine','market','well','windmill','watermill','lumbermill'].includes(t)):null;
}
function raidDmgBld(R,a,d){if(a.dead)return false;a.hp-=d;if(R.live)raidHitBld(a);if(a.hp<=0){a.dead=true;R.field=null;if(a.t==='mine')R.stolen+=a.b.st||0;if(R.live)raidDestroyVis(a);if(a.t==='hall'&&!R.war){raidEnd();return true}}return false}
function raidDmgHero(R,d){const H=R.hero;if(!H||H.dead)return;H.hp-=d;if(H.hp<=0){H.dead=true;H.resp=R.war?Infinity:8;H.focus=null;if(R.live)heroVisDown()}}
function raidHitEnemy(e,d,k){if(e.dead)return;const E=ETY[e.ty];d*=k==='t'?1:k==='m'?(E.mr||1):(E.arm||1);if(RS&&e.shT>RS.t)d*=.5;e.hp-=d;if(e.hp<=0){e.dead=true;if(RS.live)raidKillVis(e)}else if(RS.live)e.flash=.12}
/* replay of a skeleton raid: once a second, where the skeletons and Lumi are and which buildings have fallen */
function rpRec(R,dt){if(!R.rp)R.rp={b:R.bl.map(x=>[x.t,x.q,x.r]),f:[]};R.rpT=(R.rpT||1)+dt;if(R.rpT<1)return;R.rpT=0;
  const q=v=>Math.round(v*10)/10;R.rp.f.push({e:R.en.filter(e=>e.on&&!e.dead).map(e=>[q(e.x),q(e.z),/^(boss|liche)$/.test(e.ty)?1:0]),h:R.hero&&!R.hero.dead?[q(R.hero.x),q(R.hero.z)]:null,d:R.bl.reduce((a,x,i)=>(x.dead&&a.push(i),a),[])})}
function rpSave(R){if(!R.rp)return;rpRec(R,1);try{localStorage.setItem('ph_rp',JSON.stringify(Object.assign({t:Date.now(),L:R.L,stars:R.res?R.res.stars:0},R.rp)))}catch(e){}}
function raidStep(dt){
  if(RS&&RS.td){tdStep(dt);return}
  if(RS&&RS.spect){lvStep(RS,dt);return}
  const R=RS;if(R.over||R.scout)return;R.t+=dt;if(R.war&&R.nrg!=null)R.nrg=Math.min(NRGMAX,R.nrg+dt*NRGS);
  if(!R.field)raidField();
  const H=R.hero;
  if(H){
    if(H.dead){H.resp-=dt;if(H.resp<=0){H.dead=false;H.hp=H.max;H.x=H.hx0;H.z=H.hz0;if(R.live)heroVisRevive()}}
    else{
      if(H.focus&&(H.focus.dead||!H.focus.on))H.focus=null;
      let tg=H.focus;if(!tg){let bd=Infinity;for(const e of R.en)if(e.on&&!e.dead){const d=Math.hypot(e.x-H.x,e.z-H.z);if(d<bd){bd=d;tg=e}}}
      H.tg=tg;
      if(tg){const dx=tg.x-H.x,dz=tg.z-H.z,d=Math.hypot(dx,dz);H.ry=Math.atan2(dx,dz);
        if(d>.85){const st=Math.min(d-.8,2.4*dt);H.x+=dx/d*st;H.z+=dz/d*st;H.atk=false}
        else{H.atk=true;H.cd-=dt;if(H.cd<=0){H.cd=.6;raidHitEnemy(tg,H.dps*.6);if(tg.dead)H.kills++;if(R.live&&Math.random()<.5)sfx('hit')}}}
      else{H.atk=false;const dx=H.hx0-H.x,dz=H.hz0-H.z,d=Math.hypot(dx,dz);if(d>.1){H.x+=dx/d*Math.min(d,2*dt);H.z+=dz/d*Math.min(d,2*dt);H.ry=Math.atan2(dx,dz)}}
    }
  }
  for(const e of R.en){
    if(e.dead)continue;if(!e.on){if(R.t>=e.t0){e.on=true;if(R.live)raidSpawnVis(e)}else continue}
    if(e.hero){warHeroStep(R,e,dt);continue}
    if(e.decoy){if(R.t>=e.end){e.dead=true;if(R.live)raidKillVis(e)}continue}
    const E=ETY[e.ty];
    if(E.heal){e.hl=(e.hl||0)-dt;if(e.hl<=0){e.hl=2;let n=0;for(const o of R.en)if(o!==e&&o.on&&!o.dead&&o.hp<o.max&&Math.hypot(o.x-e.x,o.z-e.z)<3){o.hp=Math.min(o.max,o.hp+o.max*.12);n++}if(n&&R.live)raidPuff(e.x,e.z,0x5fd068,1.2)}}
    if(E.rng){let tg=null,td=E.rng;if(H&&!H.dead){const d=Math.hypot(H.x-e.x,H.z-e.z);if(d<td){td=d;tg='hero'}}
      if(!tg)for(const x of R.bl){if(x.dead||x.t==='wall')continue;const [bx,bz]=hx(x.q,x.r),d=Math.hypot(bx-e.x,bz-e.z);if(d<td){td=d;tg=x}}
      if(tg){e.dest=null;e.atk=null;e.shooting=true;const [tx,tz]=tg==='hero'?[H.x,H.z]:hx(tg.q,tg.r);e.ry=Math.atan2(tx-e.x,tz-e.z);e.rcd=(e.rcd||0)-dt;
        if(e.rcd<=0){e.rcd=1.6;if(R.live)raidBoltVis(e.x,e.z,tx,tz,E.bolt);if(tg==='hero')raidDmgHero(R,e.dps*1.6);else if(raidDmgBld(R,tg,e.dps*1.6))return}continue}}
    e.shooting=false;
    if(H&&!H.dead&&Math.hypot(e.x-H.x,e.z-H.z)<1){e.hcd=(e.hcd||0)-dt;e.ry=Math.atan2(H.x-e.x,H.z-e.z);e.fightH=true;if(e.hcd<=0){e.hcd=1;if(E.bomb){raidDmgHero(R,e.dps*E.bomb*.5);e.dead=true;if(R.live)raidBoomVis(e)}else raidDmgHero(R,e.dps)}continue}
    e.fightH=false;
    if(e.atk){if(e.atk.dead){e.atk=null;continue}e.cd=(e.cd||0)-dt;if(e.cd<=0){e.cd=1;const a=e.atk;let d=e.dps*(a.t==='wall'?(e.wallM||E.wall):1)*(R.war&&(R.buffT>R.t||e.bufT>R.t)?2:1);if(E.spl){const [ax,az]=hx(a.q,a.r);for(const o of R.bl){if(o===a||o.dead)continue;const [ox,oz]=hx(o.q,o.r);if(Math.hypot(ox-ax,oz-az)<E.spl)raidDmgBld(R,o,e.dps*.6*(o.t==='wall'?(e.wallM||E.wall):1))}if(R.live)raidPuff(ax,az,0xff9a3c,.9)}if(E.bomb){d=e.dps*E.bomb*(a.t==='wall'?1.5:1);e.dead=true;if(R.live)raidBoomVis(e)}if(raidDmgBld(R,a,d))return}continue}
    if(e.dest){const [x,z]=hx(...e.dest),dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz),st=e.sp*2*dt*(e.slowT>R.t?e.slowK||.5:1)*(e.hasteT>R.t?1.6:1);e.ry=Math.atan2(dx,dz);if(d<=st){e.x=x;e.z=z;e.q=e.dest[0];e.r=e.dest[1];e.dest=null}else{e.x+=dx/d*st;e.z+=dz/d*st}continue}
    if(!R.field)raidField();
    const here=R.bl.find(x=>!x.dead&&x.t!=='wall'&&x.q===e.q&&x.r===e.r);if(here){e.atk=here;continue}
    const FL=E.fly?((e.pref==='D'&&R.fieldDF)||R.fieldF):(e.jumpT>R.t)?R.fieldF:(e.pref==='D'&&R.fieldD)||(e.pref==='R'&&R.fieldR)||R.field;let best=null,bv=FL.get(hk(e.q,e.r));
    for(const [a,b] of NB6){const k=hk(e.q+a,e.r+b),v=FL.get(k);if(v!==undefined&&v<bv){bv=v;best=[e.q+a,e.r+b]}}
    if(!best){continue}
    const nb=R.bm.get(hk(...best));if(nb&&!nb.dead&&!((E.fly||e.jumpT>R.t)&&nb.t==='wall')){e.atk=nb;const [x,z]=hx(nb.q,nb.r);e.ry=Math.atan2(x-e.x,z-e.z);continue}
    e.dest=best;
  }
  for(const x of R.bl){const T=TOW[x.t]&&(x.T||(x.T=specT(TOW[x.t],vSpec(x.b))));if(!T||x.dead||x.l<1||x.b.bt||x.b.dmg||(R.war&&R.frz>R.t)||x.frzT>R.t)continue;x.cd-=dt;if(x.cd>0)continue;
    const [bx,bz]=hx(x.q,x.r);let tg=null,td=Infinity;
    for(const e of R.en){if(!e.on||e.dead)continue;const d=Math.hypot(e.x-bx,e.z-bz),sc2=e.decoy?-1e9:T.strong?-e.hp:d;if(d<=T.rg*2&&d>=(T.min||0)*2&&sc2<td){td=sc2;tg=e}}
    if(!tg){x.cd=.2;continue}
    x.cd=T.cd;const sh={x0:bx,z0:bz,tg,tx:tg.x,tz:tg.z,t:0,d:T.arc?.9:.35,dmg:T.dmg*1.5**(x.l-1)*(R.war?1:(1+cBonus('v'))*(1+deckB('v'))*setB('v',1.5)),spl:T.spl*2,T,l:x.l};R.shots.push(sh);if(R.live)raidShotVis(sh,x);
  }
  for(const sh of R.shots){sh.t+=dt;if(!sh.tg.dead){sh.tx=sh.tg.x;sh.tz=sh.tg.z}
    if(sh.t>=sh.d&&!sh.done){sh.done=true;const T=sh.T,hitE=e=>{raidHitEnemy(e,sh.dmg*(T.bossx&&/^(boss|liche)$/.test(e.ty)?T.bossx:1));if(T.slow&&!e.dead){e.slowK=T.slowK;e.slowT=R.t+2+.3*(sh.l||1)}};
      if(sh.spl){for(const e of R.en)if(e.on&&!e.dead&&Math.hypot(e.x-sh.tx,e.z-sh.tz)<=sh.spl)hitE(e)}else hitE(sh.tg);
      if(T.pierce){let n=0;for(const e of R.en){if(n>=T.pierce)break;if(e!==sh.tg&&e.on&&!e.dead&&Math.hypot(e.x-sh.tx,e.z-sh.tz)<=1.4){hitE(e);n++}}}
      /* lightning: jumps to the nearest enemies, a bit weaker at each jump */
      if(T.chain){let from=sh.tg,hit=new Set([sh.tg]),dm=sh.dmg;for(let c=0;c<Math.max(0,stormN(sh.l||1)+(T.chainP||0));c++){let nb=null,bd=1.6*2;for(const e of R.en){if(!e.on||e.dead||hit.has(e))continue;const d=Math.hypot(e.x-from.x,e.z-from.z);if(d<bd){bd=d;nb=e}}if(!nb)break;hit.add(nb);dm*=.8;raidHitEnemy(nb,dm);if(R.live&&typeof raidBoltVis==='function')raidBoltVis(from.x,from.z,nb.x,nb.z,0xfff36b);from=nb}}
      if(R.live)raidLandVis(sh)}}
  R.shots=R.shots.filter(s=>!s.done||(s.vis&&s.vt>0));
  if(!R.war)rpRec(R,dt);
  if(R.war){const cnt=R.bl.filter(x=>x.t!=='wall');if(!R.en.some(e=>!e.dead&&!e.decoy&&!(e.hero&&e.t0===Infinity))||cnt.every(x=>x.dead)||R.t>=R.T)raidEnd()}
  else if(R.en.every(e=>e.dead)||R.t>=R.T)raidEnd();
}
