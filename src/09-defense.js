/* ---------- defense mode ---------- */
let D=null;
const dcv=$('dcv'),dx=dcv.getContext('2d');
const FONT='"Luckiest Guy","Lilita One",sans-serif';
const sprites={};
/* the defense only draws 3D renders (SPR, ICN); the old hand-drawn sprites are gone */
const NOSPR={ok:false,img:null};
function monSpr(){return NOSPR}
function icoSpr(){return NOSPR}
function foxSpr(){return NOSPR}
const IMG3={};
function icImg(k){if(!ICN[k])return null;let i=IMG3[k];if(!i){i=new Image();i.src=ICN[k];IMG3[k]=i}return i.complete&&i.naturalWidth?i:null}
/* the defense draws at a sharpness that follows the phone: below 40 images a second it steps down (to 60 % at least),
   when it runs easily again it steps back up */
let DRES=1,dFt={ema:1/60,lo:0,hi:0};
function dResTick(raw){const f=dFt;f.ema=f.ema*.95+Math.min(.1,raw)*.05;if(f.ema>1/40){f.lo+=raw;f.hi=0}else if(f.ema<1/55){f.hi+=raw;f.lo=0}else{f.lo=f.hi=0}
  if(f.lo>2&&DRES>.6){DRES=Math.max(.6,DRES-.15);f.lo=0;dGeo()}else if(f.hi>6&&DRES<1){DRES=Math.min(1,DRES+.1);f.hi=0;dGeo()}}
function dGeo(){
  const r=dcv.getBoundingClientRect(),dpr=Math.max(.75,gdpr()*DRES);
  dcv.width=Math.round(r.width*dpr);dcv.height=Math.round(r.height*dpr);dx.setTransform(dpr,0,0,dpr,0,0);
  if(D){D.W=r.width;D.H=r.height;D.ayMax=D.H-124;D.ayMin=D.H*.4;D.ay=Math.max(D.ayMin,Math.min(D.ayMax,D.ay||D.ayMax));D.wallY=D.H-56;placeUnits()}
}
const hw=y=>D.W*(.2+.24*Math.max(0,y)/D.H);
const sx=(u,y)=>D.W/2+u*hw(y);
const sc=y=>.48+.52*Math.max(0,y)/D.H;
const ETYPE={
  norm:{hp:1,v:1,pw:1,r:17},fast:{hp:.55,v:1.9,pw:1,r:15},shield:{hp:1,v:.85,pw:1,r:18,sh:2.4},split:{hp:1.3,v:1,pw:1,r:20},
  big:{hp:4.5,v:.7,pw:3,r:27},archer:{hp:1.8,v:1,pw:1,r:18},mini:{hp:.35,v:1.3,pw:1,r:12},flyer:{hp:.7,v:1.25,pw:1,r:16},healer:{hp:1.4,v:.9,pw:1,r:18},
  bomb:{hp:.8,v:1.45,pw:4,r:17},mole:{hp:1.2,v:1.1,pw:2,r:16},chief:{hp:14,v:.75,pw:6,r:26},
  /* yeti: the cold does not slow it; spectre: the troop's shots go through it, only towers and explosions hurt it */
  yeti:{hp:2.4,v:.95,pw:2,r:23,noslow:1},wisp:{hp:.9,v:1.1,pw:1,r:16,ghost:1}
};
const PERKS=[
  {k:'rate',n:'Cadence',d:'+15 % de tirs',i:'lightning-helix',f:()=>{if(D.inf)D.bR+=.15;else D.bR*=1.15}},
  {k:'dmg',n:'Puissance',d:'+25 % de dégâts',i:'broadsword',f:()=>{if(D.inf)D.bD+=.25*D.bD0;else D.bD*=1.25}},
  {k:'multi',n:'Tir multiple',d:'+1 projectile à chaque tir',i:'ninja-star',f:()=>{D.multi++},max:()=>D.multi>=6},
  {k:'pierce',n:'Perforation',d:'Les tirs traversent un monstre de plus',i:'crossbow',f:()=>{D.pierce++},max:()=>D.pierce>=6},
  {k:'boom',n:'Balles explosives',d:'Chaque impact touche aussi les voisins',i:'burning-meteor',f:()=>{D.boom++},max:()=>D.boom>=4},
  {k:'recruit',n:'Renforts',d:'+6 soldats tout de suite',i:'village',f:()=>{D.n+=6}},
  {k:'shield',n:'Bouclier',d:'Les 6 prochaines pertes sont évitées',i:'templar-shield',f:()=>{D.shield+=6}},
  {k:'frost',n:'Givre',d:'Les monstres avancent 20 % moins vite',i:'ice-bolt',f:()=>{D.slow=Math.min(.6,D.slow+.2)},max:()=>D.slow>=.6},
  {k:'repair',n:'Réparation',d:'Le village récupère la moitié de sa vie',i:'stone-tower',f:()=>{D.wall=Math.min(D.wallMax,D.wall+D.wallMax*.5)}},
  {k:'ally',n:'Archer allié',d:'Un archer de plus au bord de la route',i:'bow-arrow',f:()=>{D.units.push({k:'archer',l:Math.max(1,hallL()),temp:1,cd:0});placeUnits()}},
  {k:'hero',n:'Héros entraîné',d:'La capacité de Lumi recharge 2 fois plus vite',i:'spell-book',f:()=>{D.hcd*=.5},max:()=>D.hcd<=.125}
];
const MODS=[
  {n:'Ruée',d:'Les monstres rapides déferlent',w:{fast:70}},
  {n:'Armure lourde',d:'Les boucliers sont partout',w:{shield:55}},
  {n:'Nuée',d:'Des monstres volants passent au-dessus de ta troupe',w:{flyer:50}},
  {n:'Pluie de caisses',d:'Deux fois plus de caisses à casser',crates:2},
  {n:'Géants',d:'Des brutes dans chaque groupe',w:{big:30}},
  {n:'Prisonniers',d:'Beaucoup de renards à libérer',cages:2},
  {n:'Guérisseurs',d:'Des monstres soignent leurs voisins',w:{healer:30}},
  {n:'Kamikazes',d:'Des monstres explosifs foncent sur ta troupe',w:{bomb:35}},
  {n:'Taupes',d:'Des monstres creusent sous la route',w:{mole:30}},
  {n:'Avalanche',d:'Deux fois plus de troncs dévalent la route',logs:2}
];
const ESPR={norm:'sk_min',mini:'sk_min',split:'sk_min',fast:'sk_rog',shield:'sk_war',big:'sk_war',archer:'sk_mag',healer:'sk_mag',boss:'sk_war',bomb:'sk_rog',mole:'sk_min',chief:'sk_war'};
const FLYK=['fl_skull','fl_pump','fl_skullc','fl_pumpy'];
const SOLK=['so_rog','so_kni','so_rog','so_bar','so_rog','so_mag','so_kni'];
const HSK={
  base:{n:'Frénésie',i:'lightning-helix',cd:16,d:'Cadence ×2 pendant 6 s'},
  guerrier:{n:'Onde de choc',i:'sword-spin',cd:14,d:'Repousse et blesse tout ce qui est devant la troupe'},
  mage:{n:'Pluie de météores',i:'burning-meteor',cd:16,d:'Six météores tombent sur les monstres'},
  rodeur:{n:'Volée de flèches',i:'bow-arrow',cd:13,d:'Une pluie de flèches sur toute la route'}
};
const BOSSK=[{k:'brute',n:'La Brute : frappe le sol'},{k:'invoc',n:'L\'Invocateur : appelle des renforts'},{k:'tireur',n:'Le Bombardier : bombarde ta troupe'},{k:'furtif',n:'Le Furtif : change de côté'},{k:'jumeau',n:'Le Jumeau : se divise en deux'}];
const heroSk=()=>HSK[S.path[2]]||HSK.base;
function genGate(){
  const L=D.L,good=()=>Math.random()<.07?{op:'×',v:2}:{op:'+',v:1+Math.floor(Math.random()*(2+L*.35))},bad=()=>Math.random()<.25?{op:'÷',v:2}:{op:'−',v:3+Math.floor(Math.random()*(3+L*.8))};
  const pair=Math.random()<.07?[good(),good()]:[good(),bad()];
  if(Math.random()<.5)pair.reverse();
  return{y:-50,s:pair};
}
function placeUnits(){
  if(!D||!D.W)return;
  /* towers along the two sides of the road, evenly spaced; many towers are staggered (inner and outer row) and drawn a little smaller */
  const side=D.units.filter(u=>u.k!=='cata'&&u.k!=='ballista'),per=Math.ceil(side.length/2),st=per>6;D.uSc=per>6?.82:1;let si=0;
  for(const u of D.units){
    if(u.k==='cata'){u.x=D.W*[.18,.82,.5][u.ci||0];u.y=D.wallY+30;continue}
    if(u.k==='ballista'){u.x=D.W*[.34,.66,.42][u.ci||0];u.y=D.wallY+26;continue}
    const i=si++,sd=i%2?1:-1,j=Math.floor(i/2),f=per>1?j/(per-1):.5;u.y=D.H*(.22+.62*f);u.x=Math.max(22,Math.min(D.W-22,sx(sd*(st&&j%2?1.45:1.27),u.y)));
  }
}
/* events of one wave, starting at t0 (the infinite mode chains them) */
function defEvents(t0){
  const L=D.L,T=D.T;
  /* high waves: groups a little further apart, so the road never turns into a single crowd */
  for(let t=1;t<T;t+=rnd(.9,1.5)*(1+Math.min(L,40)/60)/(D.we?1.25:1))D.ev.push({t:t0+t,k:'grp'});
  for(let t=3;t<T-3;t+=rnd(4,5.5))D.ev.push({t:t0+t,k:'gate'});
  const cr=D.mod&&D.mod.crates?2:1;for(let t=6;t<T-2;t+=rnd(7,9)/cr)D.ev.push({t:t0+t,k:'crate'});
  if(L>=2){for(let t=5;t<T-2;t+=rnd(6,9))D.ev.push({t:t0+t,k:'barrel'});for(let t=8;t<T-3;t+=rnd(7,10))D.ev.push({t:t0+t,k:'spike'});const cg=D.mod&&D.mod.cages?2:1;for(let t=4;t<T-3;t+=rnd(9,13)/cg)D.ev.push({t:t0+t,k:'cage'})}
  if(L>=4)for(let t=7;t<T-4;t+=rnd(8,12))D.ev.push({t:t0+t,k:'archer'});
  if(L>=2){const lg=D.mod&&D.mod.logs||1;for(let t=9;t<T-3;t+=rnd(9,13)/lg)D.ev.push({t:t0+t,k:'log'})}
  for(let t=4;t<T-2;t+=rnd(6,9)/(D.wx==='etoiles'?2:1))D.ev.push({t:t0+t,k:'bonus'});
  if(L>=3)D.ev.push({t:t0+T*.55,k:'chief'});
  D.ev.push({t:t0+T,k:'boss'});D.ev.sort((a,c)=>a.t-c.t);
}
/* prepares the next wave's terrain while the player is in the village, so "Préparation du terrain" is rarely seen */
function preDef(){if(D||!$('vill').classList.contains('on'))return;const d=$('def');d.style.visibility='hidden';d.classList.add('on');const r=dcv.getBoundingClientRect();d.classList.remove('on');d.style.visibility='';
  if(r.width<50||r.height<50)return;const L=S.def.lvl,bi=Math.floor((L-1)/3)%DEFB,v=(L-1)%3;if(!RBC[roadKey(bi,v,r.width,r.height)])bakeRoad(bi,r.width,r.height,v).catch(()=>{});bakeSprites()}
async function startDef(opt={}){
  unlockAudio();
  {const L=opt.inf?infL():S.def.lvl,bi=Math.floor((L-1)/3)%DEFB,v=(L-1)%3;$('def').classList.add('on');const r=dcv.getBoundingClientRect();const key=roadKey(bi,v,r.width,r.height);
    if(!RBC[key]){$('dtitle').textContent='Préparation du terrain…';await Promise.race([bakeRoad(bi,r.width,r.height,v).catch(e=>console.error(e)),new Promise(x=>setTimeout(x,12000))])}}
  if(!SPR){$('def').classList.add('on');$('dtitle').textContent='Préparation des troupes…';const c=dx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,dcv.width,dcv.height);
    await Promise.race([bakeSprites(),new Promise(r=>setTimeout(r,12000))])}
  startDefRun(opt);
}
/* infinite mode: the monsters follow the player's real strength. Each level measures how long the boss stayed on screen
   and how much the village and the troop suffered; an easy level makes the next one much harder, so the run always ends */
function infAdapt(){
  const tb=D.bvis||0,hurt=(D.wl0-D.wall)/D.wallMax+(D.nl||0)/Math.max(10,D.n0||10);
  const g=tb<3?2.6:tb<6?1.9:tb<10?1.4:tb<16?1.15:1;
  D.eh*=1.32*g*(hurt<.05?1.25:1);
  D.bmul*=tb<3?2.4:tb<6?1.7:tb<10?1.25:tb>22?.85:1;
  D.wdm=1+.12*D.seg;D.bvis=0;D.crP=0;D.nl=0;D.n0=D.n;D.wl0=Math.min(D.wallMax,D.wall+D.wallMax*.2);
}
/* the defense roads keep the first ten regions */
const DEFB=10;
const INFU=30,infL=()=>Math.max(10,S.def.cleared-10);
function startDefRun(opt={}){
  setTimeout(()=>sfx('mdef'),200);
  const L=opt.inf?infL():S.def.lvl,bi=Math.floor((L-1)/3)%DEFB,b=BIOMES[bi];
  D={L,bi,b,t:0,n:vSoldiers(),u:0,wall:vWallMax(),en:[],gates:[],crates:[],barrels:[],spikes:[],cages:[],shots:[],bul:[],proj:[],fx:[],txt:[],ev:[],
    bD:1,bR:1,multi:0,pierce:0,boom:0,shield:0,slow:0,acc:0,boss:null,over:false,paused:false,loot:[],perks:[],kills:0,scroll:0,eh:4.6*1.32**(L-1),
    units:[],traps:levels('trap').slice(0,4),hcd:1,hcdT:0,frz:0,mod:null,banner:2.6,v:(L-1)%3,inf:!!opt.inf,seg:1,bD0:1,bmul:1,wdm:1,bvis:0,nl:0};
  D.wx=isXmas()||isWinter()&&Math.random()<.6?'neige':L>=2&&Math.random()<.45?pick(WXB[bi]||['pluie']):null;D.xm=isXmas();
  Object.assign(D,{logs:[],pk:[],zones:[],combo:0,lastK:-9,bestC:0,dbl:0,gel:0,pendPerk:0,wind:0,metT2:3,wv:{pluie:.85,neige:.8}[D.wx]||1});if(D.v===2)D.eh*=1.15;
  D.wallMax=D.wall;D.wl0=D.wall;D.n0=D.n;
  /* each tower keeps its specialty (level 5+) */
  const tw=(t,n)=>S.vil.b.filter(b=>b.t===t&&b.l>0).sort((a,c)=>c.l-a.l).slice(0,n).map(b=>({l:b.l,P:vSpec(b)}));
  tw('archer',8).forEach(({l,P})=>D.units.push({k:'archer',l,P,cd:Math.random()}));
  tw('mage',4).forEach(({l,P})=>D.units.push({k:'mage',l,P,cd:Math.random()}));
  tw('cata',3).forEach(({l,P},ci)=>D.units.push({k:'cata',l,P,ci,cd:1+Math.random()}));
  tw('frost',4).forEach(({l,P})=>D.units.push({k:'frost',l,P,cd:Math.random()}));
  tw('ballista',3).forEach(({l,P},ci)=>D.units.push({k:'ballista',l,P,ci,cd:1+Math.random()}));
  tw('storm',3).forEach(({l,P})=>D.units.push({k:'storm',l,P,cd:Math.random()}));
  D.bolts=[];if(D.units.length&&!S.tuto?.surch){S.tuto=S.tuto||{};S.tuto.surch=1;dirty=true;setTimeout(()=>{if(D)dTxt('Touche une tour : elle tire 3 fois plus vite pendant 5 s !',D.W/2,D.H*.45,'#ffc93c',16)},3500)}
  if(L>=3&&Math.random()<.6)D.mod=pick(MODS);
  /* a village far stronger than its wave killed every monster the moment it showed up: nothing to see, nothing to do.
     As in the adventure, monsters then get a little more life (5 % of a second of all the village's fire: up to 15 come each second) */
  /* normal waves follow the results: an easy win makes the next ones tougher, a defeat easier (between ×0.4 and ×30) */
  if(!opt.inf){D.adj=Math.max(.4,Math.min(30,S.def.adj||1));D.eh*=D.adj}
  {const fl=(dpsTotal()+towerDps())*.05;if(fl>D.eh){D.ehAdapt=fl/D.eh;D.eh=fl}}
  const T=28+Math.min(L,25)*1.1;D.T=T;
  D.we=isWE();defEvents(0);
  D.pendPerk=1;
  $('def').classList.add('on');$('dtitle').textContent=D.inf?`Mode infini · ${b.n}`:`Vague ${L} · ${D.we?'Horde du week-end':b.n}`;$('perks').classList.remove('on');
  dGeo();
  {const k=roadKey(bi,D.v,D.W,D.H);D.bgc=RBC[k]||null;D.lights=RBL[k]||[];if(!D.bgc)bakeRoad(bi,D.W,D.H,D.v).then(cv=>{if(D&&D.bi===bi){D.bgc=cv;D.lights=RBL[k]||[]}}).catch(()=>{})}
  atmoInit();
  const w=eqW(),col=COLORS[S.color].c;
  D.sold=foxSpr(col,RAR[w.r].c,null);D.lead=foxSpr(col,'#ffc93c',w);
  D.arch=foxSpr('#c58a52','#3f7d5b',{i:'bow-arrow',col:'#c99a6a'});D.mag=foxSpr('#9b7bff','#3b2a8a',{i:'crystal-wand',col:'#7cf5ff'});
  b.mons.concat(b.boss).forEach(m=>monSpr(m,SPEC[m].col));icoSpr('wooden-crate','#d49a5a');
  const hs=heroSk();$('dsk').innerHTML=`<i class="cd"></i>${i3('hs_'+(S.path[2]||'base'),icon(hs.i,'#ffc93c'))}<b>${hs.n.split(' ')[0]}</b>`;
  dLast=performance.now();requestAnimationFrame(dLoop);
}
let dLast=0,drag=null;
/* touching a tower overcharges it: it shoots 3 times faster for 5 s, then rests 20 s */
function dTowerTap(e){const r=dcv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=34;
  for(const u of D.units){const uy=u.k==='cata'||u.k==='ballista'?u.y:u.y-18,d=Math.hypot(u.x-x,uy-y);if(d<bd){bd=d;best=u}}if(!best)return false;
  if(best.bcd>D.t){dTxt('Recharge : '+Math.ceil(best.bcd-D.t)+' s',best.x,best.y-50,'#9aa5b1',14);return true}
  best.boost=D.t+5;best.bcd=D.t+20;best.cd=0;dTxt('Surcharge !',best.x,best.y-50,'#ffc93c',17);sfx('skill');vib(15);return true}
dcv.addEventListener('pointerdown',e=>{if(!D)return;if(!D.paused&&!D.over&&dTowerTap(e)){drag=null;return}drag={x:e.clientX,y:e.clientY,u:D.u,ay:D.ay};try{dcv.setPointerCapture(e.pointerId)}catch(_){}});
dcv.addEventListener('pointermove',e=>{if(!D||!drag)return;D.u=Math.max(-.85,Math.min(.85,drag.u+(e.clientX-drag.x)*1.3/hw(D.ay)));D.ay=Math.max(D.ayMin,Math.min(D.ayMax,drag.ay+(e.clientY-drag.y)*1.1))});
const endDrag=()=>{drag=null};dcv.addEventListener('pointerup',endDrag);dcv.addEventListener('pointercancel',endDrag);
document.addEventListener('keydown',e=>{if(!D||D.over||D.paused)return;const a=kAct(e);if(a)e.preventDefault();if(a==='left')D.u=Math.max(-.85,D.u-.15);if(a==='right')D.u=Math.min(.85,D.u+.15);if(a==='up')D.ay=Math.max(D.ayMin,D.ay-30);if(a==='down')D.ay=Math.min(D.ayMax,D.ay+30);if(a==='main'&&!e.repeat)heroSkill()});
$('dquit').onclick=()=>{if(D&&!D.over)endDef(false)};
$('dspd').onclick=e=>{e.stopPropagation();spdToggle()};$('vspd').onclick=e=>{e.stopPropagation();spdToggle()};spdBtns();
$('dsk').addEventListener('pointerdown',e=>e.stopPropagation());
$('dsk').onclick=()=>heroSkill();
/* messages that pop at the same place stack instead of being drawn on top of each other */
/* the same text again near by ("Taupe !" twice): one text with ×2 instead of a stack; in reduced effects, only the big texts */
function dTxt(t,x,y,c,s=20){{const o=D.txt.find(o=>o.t===t&&o.l>.3&&Math.abs(o.x-x)<170&&Math.abs(o.y-y)<140);if(o){o.n=(o.n||1)+1;o.l=1;return}}if(S.opt.lowfx&&s<19&&D.txt.length>4)return;for(let k=0;k<6;k++){const o=D.txt.find(o=>Math.abs(o.x-x)<140&&Math.abs(o.y-y)<(o.s+s)*.55);if(!o)break;y=o.y+(o.s+s)*.6}D.txt.push({t,x,y,c,s,l:1})}
function dPuff(x,y,c,n=6,sp=1){if(S.opt.lowfx){n=Math.ceil(n/3);if(D.fx.length>60)return}for(let i=0;i<n;i++)D.fx.push({x,y,vx:rnd(-90,90)*sp,vy:rnd(-140,-20)*sp,c,l:.55,r:rnd(2,4.5)*sp})}
function lose(n){const a=Math.min(D.shield,n);D.shield-=a;n-=a;if(a)dTxt('Bouclier !',sx(D.u,D.ay),D.ay-80,'#7cc8ff',16);D.nl=(D.nl||0)+Math.min(D.n,n);D.n=Math.max(0,D.n-n);return n}
function spawnEnemy(sp,u,y,type,hpm=1){
  const T=ETYPE[type],hp=D.eh*T.hp*hpm;
  const e={sp,u:Math.max(-.92,Math.min(.92,u)),y,type,hp,max:hp,pw:T.pw,r:T.r,v:(66+Math.min(D.L,60)*1.2)*T.v*rnd(.92,1.08),col:SPEC[sp].col,sh:T.sh?D.eh*T.sh:0,ph:Math.random()*6};
  e.u0=e.u;e.shMax=e.sh;if(type==='mole')e.burrow=true;if(T.noslow)e.noslow=1;if(T.ghost)e.ghost=1;
  if((T.noslow||T.ghost)&&!(D.seen||(D.seen={}))[type]){D.seen[type]=1;dTxt(T.noslow?'Yéti : le givre ne le ralentit pas !':'Spectre : seules les tours le touchent !',D.W/2,D.H*(.16+.05*Object.keys(D.seen).length),'#bdf0ff',17)}if(D.xm&&type!=='boss'&&(D.giftN||0)<3&&Math.random()<.08){e.gift=true;D.giftN=(D.giftN||0)+1}D.en.push(e);return e;
}
function pickType(){
  const L=D.L,m=(D.mod&&D.mod.w)||{};
  const w=[['norm',50],['fast',(L>=2?22:0)+(m.fast||0)],['shield',(L>=3?14:0)+(m.shield||0)],['split',L>=4?12:0],['big',(L>=3?8:0)+(m.big||0)],['flyer',(L>=3?10:0)+(m.flyer||0)],['healer',(L>=6?6:0)+(m.healer||0)],['bomb',(L>=2?8:0)+(m.bomb||0)],['mole',(L>=4?7:0)+(m.mole||0)],['yeti',L>=7?6:0],['wisp',L>=9?6:0]];
  let t=Math.random()*w.reduce((a,x)=>a+x[1],0);for(const [k,v] of w){if((t-=v)<0)return k}return 'norm';
}
const OBST=['gate','spike','log','cage','crate','barrel'];
function dEvent(e){
  const L=D.L,b=D.b;
  if(OBST.includes(e.k)&&(e.tries||0)<4){const top=[].concat(D.gates,D.spikes,D.logs,D.cages,D.crates,D.barrels).some(o=>o.y<45);
    if(top){e.tries=(e.tries||0)+1;e.t=D.t+.85;D.ev.push(e);D.ev.sort((a,c)=>a.t-c.t);return}}
  if(e.k==='grp'){
    const k=Math.min(10,5+Math.floor(L*.5)+Math.floor(Math.random()*3)),cu=rnd(-.6,.6),sps=[pick(b.mons),pick(b.mons)];
    for(let i=0;i<k;i++)spawnEnemy(pick(sps),cu+rnd(-.3,.3),-20-rnd(0,80),pickType());
  }
  if(e.k==='gate')D.gates.push(genGate());
  if(e.k==='log')D.logs.push({side:Math.random()<.5?0:1,y:-40,hp:D.eh*6,max:D.eh*6,rot:0});
  if(e.k==='bonus')D.pk.push({u:rnd(-.7,.7),y:-20,k:pick(['double','gel','bombe','repar']),ph:Math.random()*6});
  if(e.k==='chief'){spawnEnemy(pick(b.mons),rnd(-.4,.4),-30,'chief');for(let i=0;i<6;i++)spawnEnemy(pick(b.mons),rnd(-.6,.6),-40-rnd(0,60),pickType());sfx('boss');dTxt('Un chef de horde !',D.W/2,D.H*.32,'#ffc93c',22)}
  /* a crate stands about 1.2 s of the troop's fire (never more than 4 monsters): it can always be opened by standing under it */
  if(e.k==='crate'){const h=Math.max(D.eh*1.5,Math.min(D.eh*4,dpsTotal()*1.2));D.crates.push({u:rnd(-.65,.65),y:-40,hp:h,max:h})}
  if(e.k==='barrel')D.barrels.push({u:rnd(-.7,.7),y:-30,hp:D.eh*1.5});
  if(e.k==='spike')D.spikes.push({y:-30,side:Math.random()<.5?0:1});
  if(e.k==='cage')D.cages.push({u:rnd(-.65,.65),y:-30,hp:D.eh*5,max:D.eh*5,n:3+Math.floor(L/2)});
  if(e.k==='archer'&&D.en.filter(x=>x.type==='archer').length<2){const a=spawnEnemy(pick(b.mons),rnd(-.7,.7),-30,'archer');a.cd=1.5}
  if(e.k==='boss'){const sp=b.boss[D.L%2];let hp=Math.max(D.eh*60,dpsTotal()*11*(1+.15*D.units.length));D.en=D.en.filter(x=>x.type!=='boss');const kind=BOSSK[(D.L+(D.seg||0))%BOSSK.length];if(D.inf)hp*=D.bmul;D.boss={sp,u:0,y:-60,type:'boss',ph:0,hp,max:hp,pw:999,r:56,v:24+D.L*.5,col:SPEC[sp].col,sh:0,phase:0,kind:kind.k,tu:0};D.en.push(D.boss);sfx('boss');vib(40);dTxt('BOSS !',D.W/2,D.H*.33,'#ff4d6d',40);dTxt(kind.n,D.W/2,D.H*.33+34,'#ffc93c',22)}
}
const dPow=()=>affMul('feu',.06)*trB('dmg')*(1+cBonus('w'))*(1+deckB('w'))*setB('w',1.5)*vForge()*(1+.3*stage())*(1+.02*(S.lvl-1))*D.bD;
const DEFK=.55;
const dpsTotal=()=>{const w=eqW();return wDmg(w)*w.rate*(D.n+3)*dPow()*DEFK};
function fire(){
  const w=eqW(),m=Math.min(D.n,40);
  const vd=wDmg(w)*(D.n+3)*dPow()*DEFK/(1+m*.3);
  const lead=Math.random()<1/(m+1);
  let ox=0,oy=0;
  if(!lead&&m){const i=Math.floor(Math.random()*m),r=7*Math.sqrt(i+1);ox=r*Math.cos(i*2.4);oy=8+r*.55*Math.sin(i*2.4)}
  const y0=D.ay+oy-14,u0=D.u+ox/hw(D.ay);
  let tg=null,best=-1e9;
  for(const e of D.en){if(e.y<y0-20&&e.y>18&&!e.burrow){const s2=e.y-Math.abs(e.u-u0)*220+Math.random()*90+(e.type==='archer'||e.type==='healer'?120:0);if(s2>best){best=s2;tg=e}}}
  if(!tg)for(const c of D.crates.concat(D.cages))if(c.y<y0&&c.y>-20)tg=c;
  /* a crate or a cage right above the troop comes first: standing under it is how you open it */
  {let ct=null;for(const c of D.crates.concat(D.cages))if(c.hp>0&&c.y>20&&c.y<y0-30&&Math.abs(c.u-u0)<.35&&(!ct||c.y>ct.y))ct=c;if(ct)tg=ct}
  if(!tg||Math.random()<.15)for(const c of D.barrels)if(c.y<y0-30&&c.y>0){tg=c;break}
  /* a gate just ahead: the troop shoots straight into it (that is how its number goes up), then back to the monsters */
  const gAhead=D.gates.some(g=>!g.done&&g.y>D.ay-320&&g.y<D.ay-30);
  const tt=tg?Math.max(.12,(y0-tg.y)/760):1,du=tg&&!gAhead?(tg.u-u0)/tt:0;
  const base=w.pat==='two'?2:w.pat==='three'?3:1,n=base+D.multi+(D.t<D.dbl?base:0),spread=w.pat==='three'?.32:.1;
  /* at most 3 arrows a volley: the others add their damage to these */
  const nv=Math.min(n,3),per=vd*(D.fm||1)*(1+.2*(n-1))/nv,pr=(w.pat==='pierce'?3:1)+D.pierce;
  const wgt=(D.fm||1)*n/nv;for(let i=0;i<nv;i++){const o=i-(nv-1)/2;D.bul.push({u:u0+o*.025,y:y0,du:du+o*spread,d:per,p:pr,hit:[],w:wgt})}
  if(Math.random()<.2)sfx('shot');
}
function heroSkill(){
  if(!D||D.over||D.paused||D.t<D.hcdT)return;
  const hs=heroSk(),k=S.path[2]||'base',ax=sx(D.u,D.ay),tot=dpsTotal();
  D.hcdT=D.t+hs.cd*D.hcd;sfx('skill');vib(25);dShake(.2);
  if(k==='guerrier'){D.ring={x:ax,y:D.ay-60,R:190,l:.35};for(const e of D.en){const ex=sx(e.u,e.y);if(e.y<D.ay&&e.y>D.ay-230&&Math.abs(ex-ax)<150){dmgEnemy(e,tot*2.2);if(e!==D.boss)e.y-=60}}dTxt('Onde de choc !',ax,D.ay-120,'#ffc93c',24)}
  else if(k==='mage'){const t=D.en.filter(e=>e.y>0&&e.y<D.ay);for(let i=0;i<6;i++){setTimeout(()=>{if(!D||D.over)return;const e=pick(D.en.filter(x=>x.y>0&&x.y<D.ay))||null;const x=e?sx(e.u,e.y):rnd(D.W*.2,D.W*.8),y=e?e.y-e.r:rnd(50,D.ay-100);explode(x,y,75,tot*1.6)},i*140)}}
  else if(k==='rodeur'){for(let i=0;i<36;i++)D.bul.push({u:-1+i/17.5,y:D.ay-10-Math.random()*40,du:0,d:tot*.15,p:2,hit:[],arrow:1});dTxt('Volée !',ax,D.ay-120,'#ffc93c',24)}
  else{D.frz=D.t+6;dTxt('Frénésie !',ax,D.ay-120,'#ffc93c',24)}
}
function dKill(e){
  e.dead=true;D.kills++;const s=sc(e.y);dPuff(sx(e.u,e.y),e.y-e.r*s,e.col,e===D.boss?30:7,e===D.boss?2:1);
  if(e.type==='split')for(const o of [-.07,.07])spawnEnemy(e.sp,e.u+o,e.y-5,'mini');
  if(e.gift){D.pk.push({u:e.u,y:e.y-10,k:'gift',ph:0});dTxt('Un cadeau !',sx(e.u,e.y),e.y-40,'#ff4d6d',18)}
  if(e.type==='bomb'){const s2=sc(e.y);dTxt('BOUM',sx(e.u,e.y),e.y-30,'#ff7a3c',20);explode(sx(e.u,e.y),e.y-e.r*s2,70*s2,D.eh*2.5)}
  if(e.type==='chief'){D.pendPerk++;dTxt('Chef vaincu ! Bonus',sx(e.u,e.y),e.y-50,'#ffc93c',22)}
  if(e!==D.boss){if(D.t-D.lastK<1.6)D.combo++;else D.combo=1;D.lastK=D.t;if(D.combo>D.bestC)D.bestC=D.combo;if(D.combo%25===0){dTxt('Combo ×'+D.combo+' !',D.W/2,D.H*.42,'#ffc93c',26);sfx('claim')}}
  if(e===D.boss){D.boss=null;sfx('bosskill');vib(60);if(D.inf){infAdapt();D.seg++;D.L++;defEvents(D.t+2);D.ev.sort((a,c)=>a.t-c.t);D.wall=Math.min(D.wallMax,D.wall+D.wallMax*.2);D.pendPerk++;dTxt('Palier '+D.seg+' !',D.W/2,D.H*.35,'#ffc93c',34)}else endDef(true)}else if(Math.random()<.35)sfx('coin');
}
/* the village's own spike rows sit in a narrow strip right in front of the wall, never where the troop stands */
const trapY=k=>D.wallY-10-k*12;
function dmgEnemy(e,d){
  if(e===D.boss&&e.y<25)return; /* the boss can't be hit before it has entered the screen */
  if(e.dead)return;
  if(e.sh>0){e.sh-=d;if(e.sh<=0){dPuff(sx(e.u,e.y),e.y-e.r,'#7cc8ff',8);sfx('miss')}return}
  e.hp-=e.aura?d*.7:d;e.fl=.08;
  /* the Twin splits in two at half life: a big chief walks away with part of its life */
  if(e===D.boss&&e.kind==='jumeau'&&!e.split&&e.hp>0&&e.hp<e.max*.5){e.split=1;const t=spawnEnemy(e.sp,Math.max(-.8,Math.min(.8,e.u+(e.u>0?-.45:.45))),e.y-6,'chief');t.hp=t.max=e.hp*.45;e.hp*=.6;dTxt('Le Jumeau se divise !',sx(e.u,e.y),e.y-90,'#ff4d6d',22);sfx('boss');dShake(.3)}
  if(e.hp<=0)dKill(e);
}
/* the screen shakes only for what really matters (wall hit, boss, trunk), at most once a second and gently */
function dShake(t){if(S.opt.lowfx)return;if(D.t-(D.shT||-9)<1)return;D.shT=D.t;D.shake=Math.min(.25,t)}
function explode(x,y,R,d){
  dPuff(x,y,'#ff9f1c',22,2.2);dPuff(x,y,'#ffd23f',12,1.6);if(DUSTIMG&&D.fx.length<120&&!S.opt.lowfx)for(let k=0;k<2;k++)D.fx.push({x:x+rnd(-R*.3,R*.3),y:y+rnd(-R*.2,R*.2),vx:rnd(-30,30),vy:rnd(-50,-10),l:.45,r:R*rnd(.4,.6),img:1});D.ring={x,y,R,l:.35};sfx('boom');
  for(const e of D.en){if(e.dead||e.burrow)continue;const ex=sx(e.u,e.y),ey=e.y-e.r*sc(e.y);if((ex-x)**2+(ey-y)**2<R*R)dmgEnemy(e,e===D.boss?d*.3:d)}
}
const PKB={gift:['Cadeau de Noël !','locked-chest','#ff4d6d'],double:['Double tir !','ninja-star','#ffc93c'],gel:['Gel !','ice-bolt','#7cc8ff'],bombe:['Bombe !','burning-meteor','#ff7a3c'],repar:['Réparation !','stone-tower','#9be26b']};
function pkApply(k,x){const [n,,col]=PKB[k.k];dTxt(n,x,k.y-40,col,22);dPuff(x,k.y-26,col,14,1.3);sfx('claim');vib(15);
  if(k.k==='gift'){const x=xmGet();x.gifts++;const r=Math.random();if(r<.3)S.stars+=2;else if(r<.6){const el=D.b.el;S.ess[el]+=3;S.stats.essG+=3}else if(r<.7)S.packs=(S.packs||0)+1;else{const g=goldOf(Math.max(1,S.maxZone))*goldMult()*30;S.gold+=g;S.stats.earned+=g}sfx('xmas');return}
  if(k.k==='double')D.dbl=D.t+8;else if(k.k==='gel'){D.gel=D.t+4;sfx('skill')}
  else if(k.k==='repar')D.wall=Math.min(D.wallMax,D.wall+D.wallMax*.25);
  else{const tot=dpsTotal();D.en.filter(e=>!e.dead&&!e.burrow&&e.y>0).slice(0,12).forEach((e,i)=>setTimeout(()=>{if(D&&!D.over&&!e.dead)explode(sx(e.u,e.y),e.y-e.r,60,tot*1.2)},i*70))}}
function choosePerk(){
  D.paused=true;
  const opts=[];const pool=PERKS.filter(p=>!p.max||!p.max());while(opts.length<3&&pool.length)opts.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  $('perkl').innerHTML=opts.map(p=>`<button class="perk" data-perk="${p.k}">${i3('pk_'+p.k,icon(p.i,'#ffc93c'))}<b>${p.n}</b><small>${p.d}</small></button>`).join('');
  $('perks').classList.add('on');sfx('chest');
}
$('perkl').addEventListener('click',e=>{const b=e.target.closest('[data-perk]');if(!b||!D)return;const p=PERKS.find(x=>x.k===b.dataset.perk);p.f();D.perks.push(p.n);$('perks').classList.remove('on');D.paused=false;dLast=performance.now();sfx('claim')});
/* lightning: hits at once and jumps to the nearest monsters, a bit weaker at each jump */
function stormHit(u,tg,dm){const pts=[[u.x,u.y-40]],hit=new Set();let e=tg;
  for(let k=0;e&&k<=Math.max(0,stormN(u.l)+(((u.P&&u.P.s)||{}).chainP||0));k++){hit.add(e);pts.push([sx(e.u,e.y),e.y-e.r*sc(e.y)]);dmgEnemy(e,dm);dm*=.8;
    const ex=sx(e.u,e.y);let nb=null,bd=120;for(const o of D.en){if(o.dead||o.burrow||hit.has(o)||o.y<10)continue;const d=Math.hypot(sx(o.u,o.y)-ex,o.y-e.y);if(d<bd){bd=d;nb=o}}e=nb}
  D.bolts.push({pts,l:.25});if(Math.random()<.5)sfx('skill')}
/* what all the towers deal per second together (estimate used to keep the monsters visible) */
function towerDps(){const base=wDmg(eqW())*dPow();let s=0;for(const u of D.units){const pm=(u.P&&u.P.m)||{},l=u.l;
  let dm=u.k==='archer'?base*(4+3*l)*(1+.12*sumL('archery')):u.k==='mage'?base*(6+4*l):u.k==='frost'?base*(2+l):u.k==='ballista'?base*(30+15*l):u.k==='storm'?base*(8+5*l)*2:base*(20+12*l);
  const rate=(u.k==='archer'?1.2:u.k==='mage'?.6:u.k==='frost'?.7:u.k==='ballista'?.35:u.k==='storm'?.5:.28)/(pm.cd||1);s+=dm*(pm.dmg||1)*rate}return s}
function unitFire(u){
  const pm=(u.P&&u.P.m)||{},ps=(u.P&&u.P.s)||{};
  const range=(u.k==='cata'||u.k==='ballista'?D.H:u.k==='archer'||u.k==='mage'?360:320)*(pm.rg||1);let tg=null,bd=1e9;
  for(const e of D.en){if(e.dead||e.y<10||e.burrow)continue;const ex=sx(e.u,e.y),ey=e.y-e.r,d=Math.hypot(ex-u.x,ey-u.y);
    /* the ballista aims at the toughest monster (the boss first), the ice tower at monsters not yet slowed */
    const sco=u.k==='cata'?-D.en.filter(o=>Math.abs(o.y-e.y)<50&&Math.abs(o.u-e.u)<.3).length*100+d*.1:u.k==='ballista'?-(e===D.boss?1e30:e.hp):u.k==='frost'?d+(e.slT>D.t?400:0):d;
    if(d<range&&sco<bd){bd=sco;tg=e}}
  if(!tg)return false;
  const base=wDmg(eqW())*dPow();
  let dm=u.k==='archer'?base*(4+3*u.l)*(1+.12*sumL('archery')):u.k==='mage'?base*(6+4*u.l):u.k==='frost'?base*(2+u.l):u.k==='ballista'?base*(30+15*u.l):u.k==='storm'?base*(8+5*u.l):base*(20+12*u.l);
  dm*=pm.dmg||1;if(u.k==='ballista'&&ps.bossx&&tg===D.boss)dm*=ps.bossx;
  if(u.k==='storm'){stormHit(u,tg,dm);return true}
  D.proj.push({k:u.k,l:u.l,P:u.P,x:u.x,y:u.y-20,tg,tx:sx(tg.u,tg.y),ty:tg.y-tg.r,t:0,T:u.k==='cata'?.9:u.k==='mage'||u.k==='frost'?.5:.3,d:dm});
  if(u.k==='ballista')sfx('shot');
  if(u.k==='archer'&&Math.random()<.4)sfx('shot');
  return true;
}
function dUpdate(dt){
  D.t+=dt;if(D.boss&&D.boss.y>=25)D.bvis+=dt;D.scroll=(D.scroll+90*dt)%40;if(D.banner>0)D.banner-=dt;
  while(D.ev.length&&D.ev[0].t<=D.t)dEvent(D.ev.shift());
  const w=eqW(),slow=1-D.slow;
  /* past 6 volleys a second (real time, whatever the speed) the extra speed makes the arrows hit harder instead of filling the screen (and slowing the phone) */
  {const r=w.rate*(1+Math.min(D.n,40)*.3)*D.bR*(D.t<D.frz?2:1)*(D.t-D.lastK<1.6?1+Math.min(D.combo,50)*.01:1),cap=6/gSpd();D.fm=Math.max(1,r/cap);D.acc+=dt*Math.min(r,cap)}
  if(D.wx==='petales')D.wall=Math.min(D.wallMax,D.wall+D.wallMax*.008*dt);
  D.wind=D.wx==='sable'?Math.sin(D.t*.45)*.55:0;
  let guard=0;while(D.acc>=1&&guard++<60){D.acc--;fire()}
  if(D.acc>60)D.acc=0;
  for(const u of D.units){u.cd-=dt;if(u.cd<=0){const rate=(u.k==='archer'?1.2:u.k==='mage'?.6:u.k==='frost'?.7:u.k==='ballista'?.35:u.k==='storm'?.5:.28)/(((u.P&&u.P.m)||{}).cd||1)*(u.boost>D.t?3:1);u.cd=unitFire(u)?1/rate:.3}}
  for(const p of D.proj){p.t+=dt;if(p.tg&&!p.tg.dead&&p.k!=='cata'){p.tx=sx(p.tg.u,p.tg.y);p.ty=p.tg.y-p.tg.r}
    if(p.t>=p.T){p.dead=1;if(p.k==='archer'){if(p.tg&&!p.tg.dead)dmgEnemy(p.tg,p.d)}
      else{const pm=(p.P&&p.P.m)||{},ps=(p.P&&p.P.s)||{},near=(R,f)=>{for(const e of D.en){if(e.dead||e.burrow)continue;if(Math.hypot(sx(e.u,e.y)-p.tx,e.y-e.r*sc(e.y)-p.ty)<R)f(e)}};
      if(p.k==='ballista'){if(p.tg&&!p.tg.dead){dmgEnemy(p.tg,p.d);dPuff(p.tx,p.ty,'#d9c27a',8)}if(ps.pierce){let n=0;near(55,e=>{if(e!==p.tg&&n<ps.pierce){n++;dmgEnemy(e,p.d)}})}}
      else if(p.k==='frost'){dPuff(p.tx,p.ty,'#bdf0ff',14,1.4);const k=ps.slowK||.5;near(62*(pm.spl||1),e=>{dmgEnemy(e,p.d);if(!e.noslow){e.slT=D.t+2+.3*p.l;e.slK=e===D.boss?Math.max(k,.75):k}})}
      else if(pm.spl===0){if(p.tg&&!p.tg.dead){dmgEnemy(p.tg,p.d);dPuff(p.tx,p.ty,'#ff9f1c',10)}}
      else explode(p.tx,p.ty,(p.k==='cata'?90:50)*(pm.spl||1),p.d)}}}
  D.proj=D.proj.filter(p=>!p.dead);
  for(const b of D.bul){
    b.y-=760*dt;b.u+=(b.du+D.wind)*dt;
    if(b.y<-20||Math.abs(b.u)>1.2){b.dead=1;continue}
    const bx=sx(b.u,b.y);
    if(!b.arrow)for(const g of D.gates){if(Math.abs(b.y-g.y)<14*sc(g.y)&&Math.abs(b.u)<=1){const s=g.s[b.u<0?0:1];if(s.op==='+'||s.op==='−'){let v=s.op==='+'?s.v:-s.v;v=Math.min(6+D.L,v+.18*Math.min(4,b.w||1));s.op=v>=0?'+':'−';s.v=Math.abs(v);s.fl=.12}b.dead=1;break}}
    if(b.dead)continue;
    for(const c of D.barrels){const s=sc(c.y);if(Math.abs(bx-sx(c.u,c.y))<18*s&&Math.abs(b.y-(c.y-18*s))<20*s){c.hp-=b.d;b.dead=1;break}}
    if(b.dead)continue;
    for(const l of D.logs){const s=sc(l.y);if((b.u<0?0:1)===l.side&&Math.abs(b.u)<=1&&Math.abs(b.y-(l.y-10*s))<16*s){l.hp-=b.d;b.dead=1;break}}
    if(b.dead)continue;
    for(const k of D.pk){const s=sc(k.y);if(!k.got&&Math.abs(bx-sx(k.u,k.y))<22*s&&Math.abs(b.y-(k.y-26*s))<22*s){k.got=1;b.dead=1;break}}
    if(b.dead)continue;
    for(const c of D.crates.concat(D.cages)){const s=sc(c.y);if(Math.abs(bx-sx(c.u,c.y))<24*s&&Math.abs(b.y-(c.y-20*s))<24*s){c.hp-=b.d;b.dead=1;break}}
    if(b.dead)continue;
    for(const e of D.en){if(e.dead||e.burrow||e.ghost||e.y<18||b.hit.includes(e))continue;const s=sc(e.y),r=e.r*s,ey=e.y-(e.type==='flyer'?18*s:0);
      if(Math.abs(bx-sx(e.u,e.y))<r&&Math.abs(b.y-(ey-r))<r*1.1){
        dmgEnemy(e,b.d);b.hit.push(e);if(Math.random()<.3)dPuff(bx,b.y,'#fff3a8',2);
        if(D.boom){const R=36+14*D.boom;for(const o of D.en){if(o===e||o.dead)continue;const ox=sx(o.u,o.y),oy=o.y-o.r*sc(o.y);if((ox-bx)**2+(oy-b.y)**2<R*R)dmgEnemy(o,b.d*.35*Math.min(3,D.boom))}}
        if(--b.p<=0){b.dead=1;break}}}
  }
  D.bul=D.bul.filter(b=>!b.dead);
  for(const c of D.barrels){c.y+=80*sc(c.y)*slow*dt;
    if(c.hp<=0){c.dead=1;const s=sc(c.y);explode(sx(c.u,c.y),c.y-18*s,110*s,D.eh*14)}
    else if(c.y>D.ay+10)c.dead=1}
  D.barrels=D.barrels.filter(c=>!c.dead);
  for(const c of D.cages){c.y+=85*sc(c.y)*dt;
    if(c.hp<=0){c.dead=1;D.n+=c.n;const x=sx(c.u,c.y);dTxt(`+${c.n} renards libérés !`,x,c.y-40,'#7cf5ff',18);dPuff(x,c.y-20,'#c58a52',12);sfx('claim')}
    else if(c.y>D.ay+10)c.dead=1}
  D.cages=D.cages.filter(c=>!c.dead);
  for(const c of D.crates){
    c.y+=88*sc(c.y)*dt;
    if(c.hp<=0){c.dead=1;const x=sx(c.u,c.y),y=c.y-30;const wpn=rollWeapon(D.L);const msg=giveWeapon(wpn);D.loot.push({w:wpn,msg});
      dTxt(msg,x,y,RAR[wpn.r].c,15);dPuff(x,y,'#ffd23f',16);vib(20);D.crates=D.crates.filter(o=>o!==c);if(!D.inf||(D.crP=(D.crP||0)+1)<=2)choosePerk();return}
    else if(c.y>D.ay+10)c.dead=1;
  }
  D.crates=D.crates.filter(c=>!c.dead);
  for(const g of D.gates){
    g.y+=100*sc(g.y)*dt;
    if(!g.done&&g.y>=D.ay-10){g.done=1;const s=g.s[D.u<0?0:1],v=Math.round(s.v),o=D.n;
      if(s.op==='+')D.n+=v;else if(s.op==='×')D.n*=v;else{const ls=s.op==='−'?v:Math.floor(D.n/2);lose(ls)}
      D.n=Math.min(999,D.n);const dlt=D.n-o;g.pass=D.u<0?0:1;g.pt=.6;D.npulse=.5;
      dPuff(sx(D.u,D.ay),D.ay-30,dlt>=0?'#7cf5ff':'#ff4d6d',18,1.4);
      dTxt((dlt>=0?'+':'')+dlt+(dlt>=0?' soldats':''),sx(D.u,D.ay),D.ay-80,dlt>=0?'#7cf5ff':'#ff4d6d',34);sfx(dlt>=0?'claim':'fail');vib(dlt>=0?15:40)}
    if(g.pt>0)g.pt-=dt;for(const sd of g.s)if(sd.fl>0)sd.fl-=dt;
    if(g.y>D.H)g.dead=1;
  }
  D.gates=D.gates.filter(g=>!g.dead);
  for(const p of D.spikes){
    p.y+=100*sc(p.y)*dt;
    if(!p.done&&p.y>=D.ay-6){p.done=1;if((D.u<0?0:1)===p.side&&D.n>0){const k=Math.ceil(D.n*.35);lose(k);dTxt('Aïe ! −'+k,sx(D.u,D.ay),D.ay-70,'#ff4d6d',26);sfx('fail');vib(40);dShake(.25)}}
    if(p.y>D.H)p.dead=1;
  }
  D.spikes=D.spikes.filter(p=>!p.dead);
  const aR=14+Math.sqrt(Math.min(D.n,40))*7,ax=sx(D.u,D.ay);
  for(const l of D.logs){l.y+=150*sc(l.y)*dt;l.rot+=dt*8;
    if(l.hp<=0){l.dead=1;const x=sx(l.side?.5:-.5,l.y);dPuff(x,l.y-10,'#8a5a34',14,1.4);dTxt('Tronc brisé !',x,l.y-30,'#ffc93c',17);sfx('boom');continue}
    if(!l.done&&l.y>=D.ay-6){l.done=1;if((D.u<0?0:1)===l.side&&D.n>0){const k=Math.ceil(D.n*.3);lose(k);dTxt('Écrasés ! −'+k,ax,D.ay-70,'#ff4d6d',24);sfx('fail');vib(40);dShake(.3)}}
    if(l.y>D.H)l.dead=1}
  D.logs=D.logs.filter(l=>!l.dead);
  for(const k of D.pk){k.y+=70*sc(k.y)*dt;const kx=sx(k.u,k.y);
    if(!k.got&&k.y>D.ay-30&&k.y<D.ay+20&&Math.abs(kx-ax)<aR+20)k.got=1;
    if(k.got){k.dead=1;pkApply(k,kx)}else if(k.y>D.ay+30)k.dead=1}
  D.pk=D.pk.filter(k=>!k.dead);
  const chiefs=D.en.filter(e=>e.type==='chief'&&!e.dead);
  for(const e of D.en){
    if(e.dead)continue;
    if(e.fl)e.fl=Math.max(0,e.fl-dt);
    e.aura=e.type!=='chief'&&chiefs.some(ch=>Math.abs(ch.y-e.y)<130&&Math.abs(ch.u-e.u)<.5);
    if(e.burrow){e.u+=Math.sign(D.u-e.u)*Math.min(Math.abs(D.u-e.u),.35*dt);if(e.y>D.ay-140){e.burrow=false;dPuff(sx(e.u,e.y),e.y,'#8a5a34',12,1.3);dTxt('Taupe !',sx(e.u,e.y),e.y-40,'#ffc93c',18);sfx('miss')}}
    if(e===D.boss){const f=e.hp/e.max;if((e.phase===0&&f<.66)||(e.phase===1&&f<.33)){e.phase++;e.v*=1.3;sfx('boss');dTxt('Le boss appelle des renforts !',D.W/2,D.H*.3,'#ffc93c',17);for(let i=0;i<7;i++)spawnEnemy(pick(D.b.mons),e.u+rnd(-.5,.5),e.y-rnd(10,60),i%2?'fast':'norm')}
      if(e.kind==='furtif'){e.tT=(e.tT||0)-dt;if(e.tT<=0){e.tT=rnd(1.6,2.6);e.tu=rnd(-.75,.75)}e.u+=(e.tu-e.u)*Math.min(1,dt*2.2)}
      if(e.y>30){e.atkT=(e.atkT===undefined?3:e.atkT)-dt;if(e.atkT<=0){e.atkT=(e.kind==='tireur'?rnd(2.8,3.6):e.kind==='invoc'?rnd(3.2,4):rnd(3.8,5.2))/(1+e.phase*.25);
        if(e.kind==='invoc'){for(let i=0;i<4;i++){const m=spawnEnemy(pick(D.b.mons),e.u+rnd(-.4,.4),e.y-rnd(5,40),'mini');m.sh=D.eh*.6;m.shMax=m.sh}dTxt('Renforts !',sx(e.u,e.y),e.y-90,'#ffc93c',18);sfx('boss')}
        else if(e.kind==='tireur'){for(const o of [-60,0,60])D.zones.push({x:ax+o+rnd(-15,15),y:D.ay+rnd(-25,15),R:45,t:0,T:1.4,k:'met',frac:.12});dTxt('Bombardement !',ax,D.ay-90,'#ff4d6d',20)}
        else if(e.phase>=1&&Math.random()<.4){D.logs.push({side:D.u<0?0:1,y:e.y+10,hp:D.eh*6,max:D.eh*6,rot:0});dTxt('Il lance un tronc !',D.W/2,D.H*.32,'#ffc93c',18);sfx('boss')}
        else{D.zones.push({x:ax,y:D.ay,R:75,t:0,T:1.3,k:'slam',frac:.25});dTxt('Esquive !',ax,D.ay-90,'#ff4d6d',20)}}}}
    if(e.type==='archer'){const stopY=Math.max(40,D.ay-250);if(e.y>=stopY){e.cd-=dt;if(e.cd<=0){e.cd=2.2;D.shots.push({x:sx(e.u,e.y),y:e.y-e.r,tx:ax,ty:D.ay,t:0,T:Math.max(.5,(D.ay-e.y)/330)});sfx('miss')}continue}}
    if(e.type==='healer'){e.hc=(e.hc||0)-dt;if(e.hc<=0){e.hc=1.5;for(const o of D.en)if(o!==e&&!o.dead&&o!==D.boss&&Math.abs(o.y-e.y)<80&&Math.abs(o.u-e.u)<.35){o.hp=Math.min(o.max,o.hp+o.max*.25)}D.fx.push({x:sx(e.u,e.y),y:e.y-e.r,vx:0,vy:-30,c:'#4fd18b',l:.6,r:9})}}
    if(e.type==='flyer')e.u=Math.max(-.95,Math.min(.95,e.u0+Math.sin(D.t*2.2+e.ph)*.35));
    const near=e.y>D.ay-170&&e.y<D.ay+20;
    if(near&&D.n>0&&e.type!=='boss'&&e.type!=='flyer'){const d=D.u-e.u;e.u+=Math.sign(d)*Math.min(Math.abs(d),.45*dt)}
    let v=e.v*(e.noslow?1:slow)*D.wv*(e.aura?1.3:1)*(D.t<D.gel?(e===D.boss?.3:0):1)*(e.slT>D.t&&!e.noslow?e.slK:1);
    if(e===D.boss&&e.y<50)v=Math.max(v,130/Math.max(.2,sc(Math.max(0,e.y)))); /* the boss walks onto the screen quickly, then slows to its normal pace */
    const ex=sx(e.u,e.y);
    if(e.type!=='flyer'&&e.y>=D.ay-6&&e.y<D.ay+30&&Math.abs(ex-ax)<aR+e.r*sc(e.y)&&D.n>0){
      if(e===D.boss){v=5;e.eat=(e.eat||0)+dt*12;while(e.eat>=1&&D.n>0){e.eat--;lose(1)}}
      else{lose(e.pw);dKill(e);dTxt('−'+e.pw,ax,D.ay-40,'#ff4d6d',18);continue}
    }
    const py=e.y;e.y+=v*sc(e.y)*dt;
    D.traps.forEach((l,k)=>{const ty=trapY(k);if(py<ty&&e.y>=ty){dmgEnemy(e,e===D.boss?e.max*.03:e.max*(.25+.05*l));dPuff(ex,ty,'#dfe6ee',5)}});
    if(e.dead)continue;
    /* the boss stops at the wall and pounds it (12 % every 1.5 s): there is still time to finish it off */
    if(e===D.boss&&e.y>=D.wallY-8){e.y=D.wallY-8;e.pound=(e.pound||0)-dt;if(e.pound<=0){e.pound=1.5;D.wall-=D.wallMax*.12*(D.wdm||1);dPuff(ex,D.wallY,'#a8774f',16,1.5);sfx('boom');vib(30);dShake(.3);if(D.wall<=0){endDef(false);return}}continue}
    if(e.y>=D.wallY){e.dead=1;D.wall-=e.pw*10*(1+D.L*.04)*(D.wdm||1);dPuff(ex,D.wallY,'#a8774f',10)
      sfx('miss');vib(25);dShake(.25);if(D.wall<=0){endDef(false);return}}
  }
  D.en=D.en.filter(e=>!e.dead);
  for(const s of D.shots){s.t+=dt;if(s.t>=s.T){s.dead=1;const hx=s.tx;if(Math.abs(hx-sx(D.u,D.ay))<aR+6&&Math.abs(s.ty-D.ay)<40&&D.n>0){lose(2);dTxt('−2',hx,D.ay-40,'#ff4d6d',18);dPuff(hx,D.ay,'#ff4d6d',6)}else dPuff(hx,s.ty,'#8a7a66',5)}}
  D.shots=D.shots.filter(s=>!s.dead);
  if(D.wx==='cendres'){D.metT2-=dt;if(D.metT2<=0){D.metT2=rnd(2.8,4.2);D.zones.push({x:ax+rnd(-70,70),y:D.ay+rnd(-70,10),R:55,t:0,T:1.4,k:'met',frac:.2})}}
  for(const z of D.zones){z.t+=dt;if(z.t>=z.T){z.dead=1;if(z.k==='met')explode(z.x,z.y,z.R,D.eh*8);else{dPuff(z.x,z.y,'#a8774f',20,1.8);D.ring={x:z.x,y:z.y,R:z.R,l:.35};dShake(.35);sfx('boom')}
    if(D.n>0&&Math.hypot(ax-z.x,D.ay-z.y)<z.R+aR*.4){const k=Math.max(1,Math.ceil(D.n*z.frac));lose(k);dTxt('−'+k,ax,D.ay-60,'#ff4d6d',24);vib(40)}}}
  D.zones=D.zones.filter(z=>!z.dead);
  for(const p of D.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.img)p.vy+=320*dt;p.l-=dt}
  D.fx=D.fx.filter(p=>p.l>0);
  for(const t of D.txt){t.y-=45*dt;t.l-=dt*.8}
  D.txt=D.txt.filter(t=>t.l>0);
  if(D.ring){D.ring.l-=dt;if(D.ring.l<=0)D.ring=null}
  if(D.bolts&&D.bolts.length){for(const b of D.bolts)b.l-=dt;D.bolts=D.bolts.filter(b=>b.l>0)}
  if(D.shake)D.shake=Math.max(0,D.shake-dt);if(D.npulse>0)D.npulse-=dt;
  /* no soldier left: after 2.5 s (time to cross a + gate) the defense is lost instead of going on with nothing to do */
  if(D.n<=0&&!D.over){D.zeroT=(D.zeroT||0)+dt;if(D.zeroT>2.5){D.troopKO=1;endDef(false);return}}else D.zeroT=0;
  if(D.pendPerk>0&&!D.paused&&!D.over){D.pendPerk--;choosePerk()}
}
function rr(x,y,w,h,r){dx.beginPath();if(dx.roundRect)dx.roundRect(x,y,w,h,r);else dx.rect(x,y,w,h)}
function otext(t,x,y,size,fill,lw=5){const c=dx;c.font=`${size}px ${FONT}`;
  /* never let a label run off the side of the screen (the combo counter used to be cut) */
  if(c.textAlign==='center'&&D&&D.W){const w=c.measureText(t).width/2+lw+4;x=Math.max(w,Math.min(D.W-w,x))}c.lineJoin='round';c.lineWidth=lw;c.strokeStyle='#24122e';c.strokeText(t,x,y);c.fillStyle=fill;c.fillText(t,x,y)}
/* atmosphere of the defense: time of day, weather, ambient life */
const WXB={0:['pluie','brume'],1:['pluie','brume'],2:['sable'],3:['neige'],4:['brume'],5:['cendres'],6:['etoiles'],7:['pluie'],8:['brume','cendres'],9:['petales','neige']};
const WXN={pluie:'Pluie',brume:'Brouillard',sable:'Tempête de sable',neige:'Tempête de neige',cendres:'Pluie de cendres',etoiles:'Étoiles filantes',petales:'Pluie de pétales'};
const WXE={pluie:'Pluie : les monstres avancent moins vite',brume:'Brouillard : les monstres sont cachés au loin',sable:'Tempête : le vent dévie tes tirs',neige:'Neige : les monstres sont très ralentis',cendres:'Cendres : esquive les météores !',etoiles:'Étoiles filantes : deux fois plus de bonus',petales:'Pétales : le village se soigne'};
const AMBK=['pollen','feuilles','sable','neige','lucioles','braises','etoiles','bulles','lucioles','petales'];
const GLOWC={};
function glowSpr(col){if(GLOWC[col])return GLOWC[col];const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,col);gr.addColorStop(.35,col+'88');gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(0,0,64,64);return GLOWC[col]=cv}
function atmoTag(){const a=[];if(D.v)a.push(MOODN[D.v]);if(D.wx)a.push(WXN[D.wx]);return a.join(' · ')}
function atmoInit(){
  D.at=D.t;D.adt=0;D.amb=[];D.wxp=[];D.spl=[];D.flash=0;D.flashT=5+Math.random()*6;D.birds=null;D.birdT=3+Math.random()*5;D.met=null;D.metT=2;D.vig=null;
  D.ak=AMBK[D.bi]||'pollen';const day=D.v<2&&!DARKB.includes(D.bi);
  D.clouds=day&&!D.wx?[0,1,2].map(()=>({x:Math.random()*D.W,y:Math.random()*D.H,r:110+Math.random()*90})):[];
  const na=D.ak==='etoiles'?40:D.ak==='lucioles'||D.v===2?30:24;for(let i=0;i<na;i++)D.amb.push(ambNew(D.ak,true));
  if(D.v===2&&D.ak!=='lucioles'&&D.ak!=='braises'&&D.ak!=='bulles')for(let i=0;i<14;i++)D.amb.push(ambNew('lucioles',true));
  const nw={pluie:110,neige:120,sable:80,cendres:70,petales:60,brume:6,etoiles:0}[D.wx]||0;for(let i=0;i<nw;i++)D.wxp.push(ambNew(D.wx==='neige'?'blizzard':D.wx==='sable'?'rafale':D.wx==='petales'?'petales':D.wx,true));
}
function ambNew(k,init){
  const W=D.W,H=D.H,r=Math.random,p={k,x:r()*W,y:init?r()*H:-10,ph:r()*7,s:1,vx:0,vy:0,a:1};
  switch(k){
    case 'pollen':Object.assign(p,{vx:8+r()*16,vy:-4-r()*6,s:1.3+r()*1.4,c:'#fff6c0'});break;
    case 'feuilles':Object.assign(p,{vx:10+r()*20,vy:28+r()*26,s:4+r()*2.5,c:pick(['#6fbf4a','#d9a23a','#c2562c','#8fd14f'])});break;
    case 'petales':Object.assign(p,{vx:14+r()*22,vy:30+r()*30,s:3.5+r()*2,c:pick(['#ffb3d9','#ffd6ec','#fff'])});break;
    case 'sable':Object.assign(p,{vx:60+r()*70,vy:-3+r()*6,s:1+r()*1.5,c:'#f3d9a0'});break;
    case 'neige':Object.assign(p,{vx:-6+r()*12,vy:22+r()*22,s:1.3+r()*1.8,c:'#ffffff'});break;
    case 'blizzard':Object.assign(p,{vx:70+r()*70,vy:70+r()*60,s:1.2+r()*2,c:'#ffffff'});break;
    case 'lucioles':Object.assign(p,{vx:0,vy:0,s:2+r()*1.5,c:D.bi===4?'#8dff9a':D.bi===8?'#c49bff':'#e8ff6a'});break;
    case 'braises':Object.assign(p,{x:r()*W,y:init?r()*H:H+10,vx:-8+r()*16,vy:-28-r()*40,s:1.4+r()*1.8,c:pick(['#ff9a3c','#ffd23f','#ff5a2a'])});break;
    case 'etoiles':Object.assign(p,{s:.8+r()*1.6,c:pick(['#ffffff','#cfe0ff','#ffe9a8'])});break;
    case 'bulles':Object.assign(p,{y:init?r()*H:H+10,vx:0,vy:-18-r()*26,s:2+r()*4,c:'#cff6ff'});break;
    case 'papillon':Object.assign(p,{vx:(r()<.5?-1:1)*(18+r()*16),vy:-6+r()*12,s:5+r()*2,c:pick(['#ffd23f','#ff8fb1','#7ad3ff','#fff'])});break;
    case 'pluie':Object.assign(p,{vx:-70,vy:620+r()*220,s:10+r()*8,c:'#d4e8ff',ty:H*(.15+r()*.85)});break;
    case 'rafale':Object.assign(p,{vx:320+r()*220,vy:10+r()*30,s:10+r()*16,c:'#f0d29a'});break;
    case 'cendres':Object.assign(p,{vx:10+r()*20,vy:30+r()*30,s:1.4+r()*2,c:pick(['#6b6060','#8a7f7a','#ff8a3c'])});break;
    case 'brume':Object.assign(p,{vx:8+r()*14,vy:0,s:160+r()*140,c:'#ffffff',y:r()*H});break;
  }
  return p;
}
function ambStep(p,dt){
  const W=D.W,H=D.H;p.ph+=dt;
  if(p.k==='lucioles'||p.k==='papillon'){p.vx+=Math.sin(p.ph*1.7)*30*dt;p.vy+=Math.cos(p.ph*1.3)*30*dt;const m=p.k==='papillon'?40:22,v=Math.hypot(p.vx,p.vy);if(v>m){p.vx*=m/v;p.vy*=m/v}}
  if(p.k==='feuilles'||p.k==='petales'||p.k==='neige')p.x+=Math.sin(p.ph*2)*18*dt;
  if(p.k==='bulles')p.x+=Math.sin(p.ph*3)*10*dt;
  if(p.k==='rafale'&&D.wind)p.vx=Math.abs(p.vx)*Math.sign(D.wind);
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.k==='pluie'&&p.y>p.ty){D.spl.push({x:p.x,y:p.ty,l:.3});Object.assign(p,ambNew('pluie'),{y:-20-Math.random()*40});return}
  const o=p.k==='brume'?p.s:20;
  if(p.x<-o-40)p.x=W+o;else if(p.x>W+o+40)p.x=-o;
  if(p.y>H+o){Object.assign(p,ambNew(p.k));p.y=-o}else if(p.y<-o-10){Object.assign(p,ambNew(p.k));p.y=H+o}
}
function ambDraw(c,p){
  const k=p.k;
  if(k==='lucioles'||k==='braises'){const a=(k==='braises'?.55:.4)+.4*Math.sin(p.ph*(k==='braises'?9:3));c.globalAlpha=Math.max(0,a);c.globalCompositeOperation='lighter';const z=p.s*(k==='braises'?6:5.5);c.drawImage(glowSpr(p.c),p.x-z/2,p.y-z/2,z,z);c.globalCompositeOperation='source-over';return}
  if(k==='etoiles'){c.globalAlpha=Math.max(0,.3+.7*Math.sin(p.ph*2.2));c.fillStyle=p.c;const z=p.s;c.fillRect(p.x-z*2,p.y-z*.3,z*4,z*.6);c.fillRect(p.x-z*.3,p.y-z*2,z*.6,z*4);return}
  if(k==='pluie'||k==='rafale'){c.globalAlpha=k==='pluie'?.45:.35;c.strokeStyle=p.c;c.lineWidth=k==='pluie'?1.3:1.6;const v=Math.hypot(p.vx,p.vy);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx/v*p.s,p.y-p.vy/v*p.s);c.stroke();return}
  if(k==='brume'){c.globalAlpha=.16;c.drawImage(glowSpr('#ffffff'),p.x-p.s,p.y-p.s*.45,p.s*2,p.s*.9);return}
  if(k==='bulles'){c.globalAlpha=.55;c.strokeStyle=p.c;c.lineWidth=1.2;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.stroke();c.fillStyle='#ffffff';c.fillRect(p.x-p.s*.4,p.y-p.s*.5,1.5,1.5);return}
  if(k==='papillon'){const f=Math.abs(Math.sin(p.ph*14));c.globalAlpha=.95;c.fillStyle=p.c;c.strokeStyle='#24122e';c.lineWidth=1;
    for(const sd of [-1,1]){c.beginPath();c.ellipse(p.x+sd*p.s*.5*f,p.y,p.s*.6*f+.6,p.s*.75,0,0,7);c.fill();c.stroke()}return}
  if(k==='feuilles'||k==='petales'){c.globalAlpha=.9;c.fillStyle=p.c;c.beginPath();c.ellipse(p.x,p.y,p.s,p.s*.45*Math.abs(Math.cos(p.ph*3))+.6,p.ph*2,0,7);c.fill();return}
  c.globalAlpha=k==='sable'?.45:k==='cendres'?.75:.85;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill();
}
function atmoBack(c){
  if(D.at===undefined)atmoInit();
  const dt=Math.min(.05,Math.max(0,D.t-D.at));D.at=D.t;D.adt=dt;const {W,H}=D;
  for(const cl of D.clouds){cl.x+=14*dt;cl.y+=6*dt;if(cl.x-cl.r>W)cl.x=-cl.r;if(cl.y-cl.r>H)cl.y=-cl.r;c.globalAlpha=.075;c.fillStyle='#1a1030';c.beginPath();c.ellipse(cl.x,cl.y,cl.r,cl.r*.42,-.25,0,7);c.ellipse(cl.x+cl.r*.5,cl.y-cl.r*.15,cl.r*.6,cl.r*.3,-.25,0,7);c.fill()}
  const lit=D.v===2?.3:DARKB.includes(D.bi)?.25:D.v===1?.12:0;
  if(lit&&D.lights){c.globalCompositeOperation='lighter';for(const [i,l] of D.lights.entries()){const s=sc(l.y),fl=.85+.15*Math.sin(D.t*9+i*2.1)+.06*Math.sin(D.t*23+i);c.globalAlpha=lit*fl;const z=110*s;c.drawImage(glowSpr('#ffa24a'),l.x-z/2,l.y-z/2,z,z)}c.globalCompositeOperation='source-over'}
  if(D.v===1){const g=c.createLinearGradient(0,0,0,H*.5);g.addColorStop(0,'rgba(255,150,80,.28)');g.addColorStop(1,'rgba(255,150,80,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H*.5)}
  c.globalAlpha=1;
}
function atmoFront(c){
  const dt=D.adt,{W,H}=D,lite=S.opt.lite;
  for(let i=0;i<D.amb.length;i+=lite?3:1){const p=D.amb[i];ambStep(p,dt);ambDraw(c,p)}
  for(let i=0;i<D.wxp.length;i+=lite?3:1){const p=D.wxp[i];ambStep(p,dt);ambDraw(c,p)}
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  if(D.spl.length){c.strokeStyle='#d4e8ff';c.lineWidth=1;for(const s of D.spl){s.l-=dt;c.globalAlpha=Math.max(0,s.l*2);const z=Math.max(0,(.3-s.l)*26*sc(s.y));c.beginPath();c.ellipse(s.x,s.y,z,z*.35,0,0,7);c.stroke()}D.spl=D.spl.filter(s=>s.l>0)}
  /* shooting stars */
  if(D.bi===6||D.wx==='etoiles'||(D.v===2&&D.bi!==7)){D.metT-=dt;if(D.metT<=0&&!D.met){D.met={x:Math.random()*W,y:Math.random()*H*.3,l:.9};D.metT=(D.wx==='etoiles'?.8:4)+Math.random()*(D.wx==='etoiles'?1.5:6)}
    if(D.met){const m=D.met;m.l-=dt*1.4;m.x+=260*dt;m.y+=150*dt;c.globalAlpha=Math.max(0,m.l);const g=c.createLinearGradient(m.x,m.y,m.x-70,m.y-40);g.addColorStop(0,'#ffffff');g.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=g;c.lineWidth=2.5;c.beginPath();c.moveTo(m.x,m.y);c.lineTo(m.x-70,m.y-40);c.stroke();if(m.l<=0)D.met=null}}
  /* weather tint and lightning */
  const tint={pluie:'rgba(20,40,80,.16)',neige:'rgba(230,240,255,.14)',sable:'rgba(220,170,90,.16)',cendres:'rgba(70,20,10,.14)',brume:'rgba(210,220,235,.12)'}[D.wx];
  if(tint){c.globalAlpha=1;c.fillStyle=tint;c.fillRect(0,0,W,H)}
  if(D.wx==='brume'){const yb=Math.max(60,D.ay-230),g=c.createLinearGradient(0,0,0,yb);g.addColorStop(0,'rgba(222,229,238,.93)');g.addColorStop(.7,'rgba(222,229,238,.78)');g.addColorStop(1,'rgba(222,229,238,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,yb)}
  if(D.wx==='sable'&&Math.abs(D.wind)>.08){const d=Math.sign(D.wind),x=W/2,y=24,L2=18+40*Math.abs(D.wind);c.globalAlpha=.9;for(const [cl,lw] of [['#24122e',8],['#ffe9b0',4]]){c.strokeStyle=cl;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(x-d*L2,y);c.lineTo(x+d*L2,y);c.moveTo(x+d*L2-d*10,y-8);c.lineTo(x+d*L2,y);c.lineTo(x+d*L2-d*10,y+8);c.stroke()}c.lineCap='butt'}
  if(D.wx==='pluie'){D.flashT-=dt;if(D.flashT<=0){D.flash=1;D.flashT=7+Math.random()*9}if(D.flash>0){D.flash-=dt*2.5;c.globalAlpha=Math.max(0,D.flash)*(Math.sin(D.flash*40)>0?.55:.3);c.fillStyle='#eef4ff';c.fillRect(0,0,W,H)}}
  if(!D.vig||D.vig.w!==W||D.vig.h!==H){const a=D.v===2?.5:D.v===1?.32:.22,cv=document.createElement('canvas');cv.width=Math.ceil(W/2);cv.height=Math.ceil(H/2);const g=cv.getContext('2d'),gr=g.createRadialGradient(cv.width/2,cv.height*.55,Math.min(cv.width,cv.height)*.3,cv.width/2,cv.height*.55,Math.hypot(cv.width,cv.height)*.62);gr.addColorStop(0,'rgba(12,6,30,0)');gr.addColorStop(1,`rgba(12,6,30,${a})`);g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height);D.vig={cv,w:W,h:H}}
  c.globalAlpha=1;c.drawImage(D.vig.cv,0,0,W,H);
}

function dDraw(){
  const {W,H,b}=D,c=dx;
  c.save();
  if(D.shake)c.translate(rnd(-3,3),rnd(-2,2));
  if(D.bgc)c.drawImage(D.bgc,0,0,W,H);else{
  c.fillStyle=b.near;c.fillRect(-10,-10,W+20,H+20);
  c.fillStyle='#00000014';for(let i=0;i<40;i++){const y=(i*37+D.scroll*2.25)%(H+40)-20;c.fillRect((i*73)%W,y,3,6)}
  for(let i=-1;i<12;i++){const y=(i*70+D.scroll*1.75)%(H+70)-35,s=sc(y);
    for(const [u,dy2] of [[-1.55,0],[1.58,30]]){const x=sx(u,y+dy2);if(SPR){drawSpr(c,(i+(u>0?1:0))%3?'p_tree':'p_trees',0,x,y+dy2+14*s,58*s);continue}c.fillStyle='#24122e';c.beginPath();c.arc(x,y+dy2,18*s,0,7);c.fill();c.fillStyle=b.far;c.beginPath();c.arc(x,y+dy2,15*s,0,7);c.fill();c.fillStyle='#ffffff30';c.beginPath();c.arc(x-5*s,y+dy2-5*s,6*s,0,7);c.fill()}}
  const road=b.el==='ombre'||b.el==='astral'?'#8d86ad':'#e8cf98';
  c.fillStyle='#24122e';c.beginPath();c.moveTo(sx(-1.1,0),0);c.lineTo(sx(1.1,0),0);c.lineTo(sx(1.1,H),H);c.lineTo(sx(-1.1,H),H);c.fill();
  c.fillStyle=road;c.beginPath();c.moveTo(sx(-1.06,0),0);c.lineTo(sx(1.06,0),0);c.lineTo(sx(1.06,H),H);c.lineTo(sx(-1.06,H),H);c.fill();
  c.fillStyle='#00000012';for(let i=0;i<14;i++){const y=(i*61+D.scroll*1.5)%(H+30)-15;c.beginPath();c.ellipse(sx(((i*37)%17)/8.5-1,y),y,9*sc(y),4*sc(y),0,0,7);c.fill()}
  c.strokeStyle='#ffffff99';c.lineWidth=4;c.setLineDash([16,24]);c.lineDashOffset=-D.scroll;c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,H);c.stroke();c.setLineDash([]);
  }
  atmoBack(c);
  c.textAlign='center';c.textBaseline='middle';
  c.strokeStyle='#ffffff30';c.lineWidth=2;c.setLineDash([6,8]);c.beginPath();c.moveTo(sx(-1,D.ayMin),D.ayMin);c.lineTo(sx(1,D.ayMin),D.ayMin);c.stroke();c.setLineDash([]);
  D.traps.forEach((l,k)=>{const ty=trapY(k),x0=sx(-1,ty),x1=sx(1,ty);if(SPR&&SPR.p_spikes){const n=12,w=(x1-x0)/n;for(let i=0;i<n;i++)drawSpr(c,'p_spikes',0,x0+w*(i+.5),ty+w*.2,w*.95);return}c.fillStyle='#4a2a14';c.fillRect(x0,ty-3,x1-x0,6);c.fillStyle='#dfe6ee';for(let x=x0+4;x<x1;x+=12){c.beginPath();c.moveTo(x,ty-2);c.lineTo(x+4,ty-10);c.lineTo(x+8,ty-2);c.fill()}});
  for(const p of D.spikes){const s=sc(p.y),x0=sx(p.side?0:-1,p.y),x1=sx(p.side?1:0,p.y),h=16*s;
    if(SPR&&SPR.p_spikes){const n=3,w=(x1-x0)/n;for(let i=0;i<n;i++)drawSpr(c,'p_spikes',0,x0+w*(i+.5),p.y+w*.25,w*1.1);continue}
    c.fillStyle='#24122e';rr(x0+2,p.y-h-3,x1-x0-4,h+6,5);c.fill();
    c.fillStyle='#8a5530';rr(x0+4,p.y-h,x1-x0-8,h,4);c.fill();
    c.fillStyle='#e6ecf2';const n=Math.floor((x1-x0)/(12*s));for(let i=0;i<n;i++){const x=x0+6+i*(x1-x0-12)/n;c.beginPath();c.moveTo(x,p.y-h);c.lineTo(x+5*s,p.y-h-14*s);c.lineTo(x+10*s,p.y-h);c.fill()}}
  for(const g of D.gates){
    const s=sc(g.y),h=36*s,y=g.y-h;
    g.s.forEach((sd,i)=>{const x0=sx(i?0:-1,g.y),x1=sx(i?1:0,g.y),good=sd.op==='+'||sd.op==='×';
      const bk=good?'p_banB':'p_banR';
      if(SPR&&SPR[bk]){c.strokeStyle='#5b3b26';c.lineWidth=3*s;c.beginPath();c.moveTo(x0,y-6*s);c.lineTo(x1,y-6*s);c.stroke();for(const f of [.25,.75])drawSpr(c,bk,0,x0+(x1-x0)*f,y+h*1.25,h*2.1);c.fillStyle='#24122ee0';rr((x0+x1)/2-30*s,y+h*.12,60*s,h*.78,10*s);c.fill()}
      else{c.fillStyle='#24122e';rr(x0+2,y-3,x1-x0-4,h+6,10*s);c.fill();
      c.fillStyle=good?'#2f86ff':'#ef3b4a';rr(x0+5,y,x1-x0-10,h,8*s);c.fill();
      c.fillStyle='#ffffff40';rr(x0+8,y+3,x1-x0-16,h*.35,6*s);c.fill()}
      if(sd.fl>0){c.fillStyle='#ffffff55';rr(x0+4,y-2,x1-x0-8,h+4,8*s);c.fill()}
      if(g.pt>0&&g.pass===i){c.globalAlpha=Math.min(1,g.pt*2);c.strokeStyle=good?'#7cf5ff':'#ff4d6d';c.lineWidth=6*s;rr(x0+2,y-4,x1-x0-4,h+8,10*s);c.stroke();c.globalAlpha=1}
      otext(sd.op+Math.round(sd.v),(x0+x1)/2,y+h/2+2,Math.round(30*s*(sd.fl>0?1.15:1)),'#fff',5*s)});
    if(SPR&&SPR.p_pillar)[-1,0,1].forEach(u=>drawSpr(c,'p_pillar',0,sx(u,g.y),g.y+6*s,h*2.4));else [-1,0,1].forEach(u=>{c.fillStyle='#24122e';c.fillRect(sx(u,g.y)-4*s,y-12*s,8*s,h+14*s);c.fillStyle='#ffc93c';c.fillRect(sx(u,g.y)-2*s,y-10*s,4*s,6*s)});
  }
  for(const k of D.barrels){const s=sc(k.y),x=sx(k.u,k.y),w2=26*s,h=34*s;
    if(SPR&&drawSpr(c,'p_barrel',0,x,k.y+6*s,50*s)){c.fillStyle='#e8433f';c.beginPath();c.arc(x,k.y-h-6*s,8*s,0,7);c.fill();otext('!',x,k.y-h-5*s,Math.round(14*s),'#ffc93c',3*s);continue}
    c.fillStyle='#24122e';rr(x-w2/2-3,k.y-h-3,w2+6,h+6,7*s);c.fill();c.fillStyle='#e8433f';rr(x-w2/2,k.y-h,w2,h,5*s);c.fill();
    c.fillStyle='#24122e';c.fillRect(x-w2/2,k.y-h*.75,w2,3*s);c.fillRect(x-w2/2,k.y-h*.3,w2,3*s);
    otext('!',x,k.y-h*.5,Math.round(18*s),'#ffc93c',3*s)}
  for(const k of D.cages){const s=sc(k.y),x=sx(k.u,k.y),z=46*s;
    if(D.sold.ok)c.drawImage(D.sold.img,x-z*.4,k.y-z*.95,z*.8,z*.84);
    if(SPR&&SPR.p_gate){drawSpr(c,'so_kni',0,x,k.y,z*1.3);drawSpr(c,'p_gate',0,x,k.y+6*s,z*1.6)}else{
    c.strokeStyle='#24122e';c.lineWidth=4*s;rr(x-z/2,k.y-z,z,z,6*s);c.stroke();c.strokeStyle='#9aa5b1';c.lineWidth=2.5*s;
    for(let i=1;i<5;i++){c.beginPath();c.moveTo(x-z/2+i*z/5,k.y-z);c.lineTo(x-z/2+i*z/5,k.y);c.stroke()}}
    c.fillStyle='#24122e';rr(x-20*s,k.y-z-18*s,40*s,15*s,7*s);c.fill();otext('+'+k.n,x,k.y-z-10*s,Math.round(13*s),'#7cf5ff',2)}
  const cs=sprites['iwooden-crate#d49a5a'];
  for(const k of D.crates){const s=sc(k.y),x=sx(k.u,k.y),z=54*s;
    if(SPR&&drawSpr(c,'p_crate',0,x,k.y+8*s,z*1.3)){}else if(cs&&cs.ok)c.drawImage(cs.img,x-z/2,k.y-z,z,z);else{c.fillStyle='#d49a5a';c.fillRect(x-z/2,k.y-z,z,z)}
    c.fillStyle='#24122e';rr(x-24*s,k.y-z-21*s,48*s,18*s,9*s);c.fill();c.fillStyle='#ffc93c';c.fillRect(x-21*s,k.y-z-18*s,42*s*Math.max(0,k.hp/k.max),12*s)}
  for(const z of D.zones){const p=z.t/z.T;c.fillStyle=`rgba(255,60,60,${.12+.25*p})`;c.beginPath();c.ellipse(z.x,z.y,z.R,z.R*.42,0,0,7);c.fill();c.strokeStyle='#ff4d6d';c.lineWidth=3;c.beginPath();c.ellipse(z.x,z.y,z.R,z.R*.42,0,0,7);c.stroke();c.beginPath();c.ellipse(z.x,z.y,z.R*p,z.R*.42*p,0,0,7);c.stroke();
    if(z.k==='met'&&p>.5){const q=(p-.5)/.5,mx=z.x+(1-q)*60,my=z.y-(1-q)*D.H*.6-10;c.drawImage(glowSpr('#ff9a3c'),mx-30,my-30,60,60);c.fillStyle='#ff7a3c';c.beginPath();c.arc(mx,my,8+6*q,0,7);c.fill()}}
  for(const l of D.logs){const s=sc(l.y),x0=sx(l.side?0:-1,l.y)+4*s,x1=sx(l.side?1:0,l.y)-4*s,h=20*s,y=l.y-h;
    c.fillStyle='#0004';c.beginPath();c.ellipse((x0+x1)/2,l.y,(x1-x0)/2,5*s,0,0,7);c.fill();
    if(SPR&&SPR.p_log)for(let i=0;i<2;i++)drawSpr(c,'p_log',0,x0+(x1-x0)*(i*.5+.25),l.y+4*s,(x1-x0)*.62);
    if(l.hp<l.max){c.fillStyle='#24122e';c.fillRect((x0+x1)/2-20*s,y-10*s,40*s,6*s);c.fillStyle='#ffc93c';c.fillRect((x0+x1)/2-19*s,y-9*s,38*s*Math.max(0,l.hp/l.max),4*s)}}
  for(const k of D.pk){const s=sc(k.y),x=sx(k.u,k.y),y=k.y-26*s+Math.sin(D.t*4+k.ph)*4*s,R=17*s,ic=PKB[k.k][1],col=PKB[k.k][2];
    c.globalCompositeOperation='lighter';c.globalAlpha=.6;c.drawImage(glowSpr(col),x-R*2.2,y-R*2.2,R*4.4,R*4.4);c.globalCompositeOperation='source-over';c.globalAlpha=1;
    c.fillStyle='#24122e';c.beginPath();c.arc(x,y,R+3,0,7);c.fill();c.fillStyle='#fff8e8';c.beginPath();c.arc(x,y,R,0,7);c.fill();
    const im=icImg('pk3_'+k.k);if(im)c.drawImage(im,x-R*.85,y-R*.85,R*1.7,R*1.7)}
  const ens=D.en.slice().sort((a,e)=>a.y-e.y);
  for(const e of ens){c.globalAlpha=1;const s=sc(e.y),r=e.r*s,x=sx(e.u,e.y),sp=sprites['m'+e.sp+e.col],z=r*2.5,fly=e.type==='flyer',wob=Math.sin(D.t*10+e.u*20)*2*s,lift=fly?18*s+Math.sin(D.t*6+e.ph)*4:0;
    if(e.burrow){drawSpr(c,'p_mound',0,x+Math.sin(D.t*12)*1.5*s,e.y+3*s,r*2.4);continue}
    c.fillStyle=fly?'#0002':'#0004';c.beginPath();c.ellipse(x,e.y,r*(fly?.6:.9),r*.25,0,0,7);c.fill();
    if(e.noslow){c.strokeStyle='#ffffffcc';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.ellipse(x,e.y,r*1.15,r*.36,0,0,7);c.stroke();c.setLineDash([])}
    c.globalAlpha=e.ghost?.5+.15*Math.sin(D.t*5+e.ph):1;
    if(e.slT>D.t&&!e.noslow){c.strokeStyle='#8fe3ffcc';c.lineWidth=3;c.beginPath();c.ellipse(x,e.y,r*1.05,r*.32,0,0,7);c.stroke()}
    if(e===D.boss){c.fillStyle='#ff4d6d33';c.beginPath();c.arc(x,e.y-r,r*1.5,0,7);c.fill()}
    if(e.type==='chief'){c.strokeStyle='#ffc93c99';c.lineWidth=3;c.setLineDash([8,6]);c.beginPath();c.ellipse(x,e.y,r*3.2,r*1.1,0,0,7);c.stroke();c.setLineDash([])}
    if(e.type==='healer'){c.strokeStyle='#4fd18b';c.lineWidth=3;c.beginPath();c.arc(x,e.y-r,r*1.25,0,7);c.stroke()}
    if(fly&&!SPR){c.fillStyle='#ffffffcc';c.strokeStyle='#24122e';c.lineWidth=2;const fl=Math.sin(D.t*18+e.ph)*6*s;[-1,1].forEach(d=>{c.beginPath();c.ellipse(x+d*r*.9,e.y-r-lift-fl,r*.6,r*.3,d*.5,0,7);c.fill();c.stroke()})}
    if(e.fl)c.globalAlpha=.6;
    const ek=fly?(SPR?FLYK[Math.floor(e.ph*7)%FLYK.length]:null):ESPR[e.type];
    if(ek&&fly){const gy=e.y-r-lift;const gr=c.createRadialGradient(x,gy,1,x,gy,r*1.6);gr.addColorStop(0,'rgba(190,140,255,.55)');gr.addColorStop(1,'rgba(190,140,255,0)');c.fillStyle=gr;c.beginPath();c.arc(x,gy,r*1.6,0,7);c.fill()}
    if(ek&&drawSpr(c,ek,Math.floor(D.t*(fly?9:e.type==='fast'?16:11)+e.ph*3),x,e.y+3*s-(fly?lift:0),z*(fly?1.75:e===D.boss?1.5:1.7))){}
    else if(sp&&sp.ok)c.drawImage(sp.img,x-z/2,e.y-z+wob-lift,z,z);else{c.fillStyle=e.col;c.beginPath();c.arc(x,e.y-r-lift,r,0,7);c.fill()}
    c.globalAlpha=1;
    if(e.type==='bomb'){const pu=.5+.5*Math.sin(D.t*12+e.ph);c.strokeStyle=`rgba(255,80,40,${.5+.5*pu})`;c.lineWidth=3;c.beginPath();c.arc(x,e.y-r,r*(1.1+.2*pu),0,7);c.stroke();c.fillStyle='#ffd23f';c.beginPath();c.arc(x,e.y-z-4*s,3*s+2*pu,0,7);c.fill()}
    if(e.gift){const im=icImg('pk3_gift');if(im)c.drawImage(im,x-r*.55,e.y-z-r*.9,r*1.1,r*1.1)}
    if(e.aura){c.fillStyle='#ffc93c';c.beginPath();c.arc(x+r*.8,e.y-z,3*s,0,7);c.fill()}
    if(D.t<D.gel){c.fillStyle='#bfe8ff77';c.beginPath();c.arc(x,e.y-r,r*1.15,0,7);c.fill()}
    if(e.type==='fast'){c.strokeStyle='#ffffffaa';c.lineWidth=2;for(const o of[-.4,0,.4]){c.beginPath();c.moveTo(x+o*r,e.y-z-2);c.lineTo(x+o*r,e.y-z-10*s);c.stroke()}}
    if(e.sh>0){c.strokeStyle='#24122e';c.lineWidth=7*s;c.beginPath();c.arc(x,e.y-r,r*1.15,.15*Math.PI,.85*Math.PI);c.stroke();c.strokeStyle='#7cc8ff';c.lineWidth=4*s;c.stroke()}
    if(e.type==='archer'){c.strokeStyle='#ef3b4a';c.lineWidth=3;c.setLineDash([5,4]);c.beginPath();c.ellipse(x,e.y,r*1.3,r*.45,0,0,7);c.stroke();c.setLineDash([])}
    if(e===D.boss)otext(fmt(Math.max(0,e.hp)),x,e.y-z-10*s,Math.round(28*s),'#fff',6);
    else if(e.hp<e.max){c.fillStyle='#24122e';c.fillRect(x-r-1,e.y-z-5-lift,r*2+2,6);c.fillStyle='#ef3b4a';c.fillRect(x-r,e.y-z-4-lift,r*2*Math.max(0,e.hp/e.max),4)}}
  c.globalAlpha=1;
  for(const u of D.units){if(u.boost>D.t){const uy=u.k==='cata'||u.k==='ballista'?u.y:u.y-18;c.strokeStyle='#ffc93c';c.lineWidth=3;c.beginPath();c.arc(u.x,uy,22+Math.sin(D.t*12)*3,0,7);c.stroke()}}
  for(const s of D.shots){const k=s.t/s.T,x=s.x+(s.tx-s.x)*k,y=s.y+(s.ty-s.y)*k-Math.sin(k*Math.PI)*60;
    if(!(SPR&&drawSpr(c,'p_bomb',0,x,y+9,20))){c.fillStyle='#24122e';c.beginPath();c.arc(x,y,6,0,7);c.fill();c.fillStyle='#ef3b4a';c.beginPath();c.arc(x,y,4,0,7);c.fill()}
    c.strokeStyle='#ef3b4a88';c.lineWidth=2;c.beginPath();c.ellipse(s.tx,s.ty,14,5,0,0,7);c.stroke()}
  for(const bl of D.bul){const x=sx(bl.u,bl.y),s=sc(bl.y);
    if(SPR&&SPR.p_arrow){const h=(bl.arrow?46:38)*s,cy=bl.y+18*s-h/2;c.save();c.translate(x,cy);c.scale(1,-1);drawSpr(c,'p_arrow',0,0,h/2,h);c.restore();continue}
    if(bl.arrow){c.strokeStyle='#24122e';c.lineWidth=4;c.beginPath();c.moveTo(x,bl.y);c.lineTo(x,bl.y+16*s);c.stroke();c.strokeStyle='#ffe680';c.lineWidth=2;c.stroke();continue}
    c.fillStyle='#ffb02088';c.beginPath();c.ellipse(x,bl.y,4.5*s,12*s,0,0,7);c.fill();c.fillStyle='#fffbe0';c.beginPath();c.ellipse(x,bl.y,2.2*s,8*s,0,0,7);c.fill()}
  for(const p of D.proj){const k=Math.min(1,p.t/p.T),x=p.x+(p.tx-p.x)*k,y=p.y+(p.ty-p.y)*k-(p.k==='cata'?Math.sin(k*Math.PI)*120:0);
    if(p.k==='ballista'){const a=Math.atan2(p.ty-p.y,p.tx-p.x);c.strokeStyle='#24122e';c.lineWidth=6;c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(a)*26,y-Math.sin(a)*26);c.stroke();c.strokeStyle='#d9c27a';c.lineWidth=3;c.stroke()}
    else if(p.k==='frost'){c.fillStyle='#24122e';c.beginPath();c.arc(x,y,9,0,7);c.fill();c.fillStyle='#bdf0ff';c.beginPath();c.arc(x,y,7,0,7);c.fill()}
    else if(p.k==='archer'){const a=Math.atan2(p.ty-p.y,p.tx-p.x);c.strokeStyle='#24122e';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(a)*14,y-Math.sin(a)*14);c.stroke();c.strokeStyle='#ffe680';c.lineWidth=2;c.stroke()}
    else if(p.k==='cata'&&SPR&&drawSpr(c,'p_rock',0,x,y+10,24)){}
    else if(p.k==='mage'&&FIREIMG&&FIREIMG.complete)c.drawImage(FIREIMG,x-13,y-13,26,26);
    else{const r=p.k==='cata'?10:7;c.fillStyle='#24122e';c.beginPath();c.arc(x,y,r+2,0,7);c.fill();c.fillStyle=p.k==='cata'?'#9aa5b1':'#ff9f1c';c.beginPath();c.arc(x,y,r,0,7);c.fill()}}
  if(D.bolts)for(const b of D.bolts){c.globalAlpha=Math.min(1,b.l*5);for(const [w,col] of [[6,'#24122e'],[3,'#fff36b']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();b.pts.forEach(([x,y],i)=>{if(!i){c.moveTo(x,y);return}const [px,py]=b.pts[i-1];c.lineTo((px+x)/2+rnd(-8,8),(py+y)/2+rnd(-8,8));c.lineTo(x,y)});c.stroke()}c.globalAlpha=1}
  if(D.ring){c.strokeStyle=`rgba(255,201,60,${D.ring.l*2.5})`;c.lineWidth=8;c.beginPath();c.arc(D.ring.x,D.ring.y,D.ring.R*(1.2-D.ring.l*1.5),0,7);c.stroke()}
  for(const u of D.units){if(u.k==='cata'||u.k==='ballista')continue;const s=sc(u.y)*(D.uSc||1);
    if(u.k==='frost'||u.k==='storm'){if(!(SPR&&(drawSpr(c,u.k==='frost'?'p_frost':'p_storm',0,u.x,u.y+46*s,64*s)||drawSpr(c,'p_tower2',0,u.x,u.y+46*s,64*s)))){c.fillStyle='#24122e';rr(u.x-19*s,u.y-4*s,38*s,14*s,4);c.fill();c.fillStyle=u.k==='frost'?'#8fe3ff':'#ffe14a';rr(u.x-16*s,u.y-2*s,32*s,9*s,3);c.fill()}continue}
    if(!(SPR&&drawSpr(c,u.k==='mage'?'p_tower2':'p_tower',0,u.x,u.y+46*s,64*s))){    c.fillStyle='#24122e';rr(u.x-19*s,u.y-4*s,38*s,14*s,4);c.fill();c.fillStyle=u.k==='mage'?'#7a5ce0':'#a0683a';rr(u.x-16*s,u.y-2*s,32*s,9*s,3);c.fill();}
    const sp=u.k==='mage'?D.mag:D.arch,z=40*s;if(!drawSpr(c,u.k==='mage'?'so_mag':'so_rog',Math.floor(D.t*10+u.y),u.x,u.y+4*s,z*1.55)&&sp.ok)c.drawImage(sp.img,u.x-z/2,u.y-z*.95,z,z*1.05);
    if(u.temp){otext('+',u.x+16*s,u.y-z,14,'#7cf5ff',3)}}
  const m=Math.min(D.n,40),ax=sx(D.u,D.ay),so=D.sold,ld=D.lead;
  if(D.shield){c.fillStyle='#7cc8ff33';c.strokeStyle='#7cc8ff';c.lineWidth=3;c.beginPath();c.ellipse(ax,D.ay+8,24+Math.sqrt(m)*8,16+Math.sqrt(m)*5,0,0,7);c.fill();c.stroke()}
  const pos=[];for(let i=0;i<m;i++){const r=7*Math.sqrt(i+1);pos.push([ax+r*Math.cos(i*2.4),D.ay+8+r*.55*Math.sin(i*2.4),0,i])}
  pos.push([ax,D.ay-4,1]);pos.sort((p,q)=>p[1]-q[1]);
  const ss=.8+.2*D.ay/D.H;
  for(const [x,y,l,i] of pos){const z=(l?48:27)*ss,sp=l?ld:so,bob=Math.abs(Math.sin(D.t*12+x))*2.5;
    if(l&&HB&&HB.back){c.fillStyle='#0003';c.beginPath();c.ellipse(x,y+z*.45,z*.35,z*.12,0,0,7);c.fill();drawSheet(c,HB.back,Math.floor(D.t*10),x,y+z*.5,z*1.6);continue}
    if(!l&&SPR){c.fillStyle='#0003';c.beginPath();c.ellipse(x,y+z*.45,z*.35,z*.12,0,0,7);c.fill();drawSpr(c,SOLK[i%SOLK.length],Math.floor(D.t*12+i*1.7),x,y+z*.5,z*1.75);continue}
    c.fillStyle='#0003';c.beginPath();c.ellipse(x,y+z*.45,z*.35,z*.12,0,0,7);c.fill();
    if(sp.ok)c.drawImage(sp.img,x-z/2,y-z*.55-bob,z,z*1.05);else{c.fillStyle=COLORS[S.color].c;c.beginPath();c.arc(x,y,z/3,0,7);c.fill()}}
  /* the troop count swells for a moment after a gate */
  {const k=1+Math.max(0,D.npulse||0)*.9;c.save();c.translate(ax,D.ay-54);c.scale(k,k);c.translate(-ax,-(D.ay-54));
  c.font=`22px ${FONT}`;const lab=String(D.n),lw=c.measureText(lab).width+22;
  c.fillStyle='#24122e';rr(ax-lw/2-3,D.ay-69,lw+6,30,15);c.fill();
  c.fillStyle=D.n?'#2f86ff':'#ef3b4a';rr(ax-lw/2,D.ay-66,lw,24,12);c.fill();otext(lab,ax,D.ay-52,22,'#fff',4);c.restore()}
  const wy=D.wallY;if(!D.bgc){c.fillStyle=b.far;c.fillRect(0,wy+20,W,H-wy);
  if(SPR){[[.08,'p_tower',70],[.27,'p_home',50],[.73,'p_home',50],[.92,'p_tower',70]].forEach(([f,k,h])=>drawSpr(c,k,0,W*f,wy+64,h))}
  else [[.12,'#e8433f'],[.3,'#2f86ff'],[.72,'#ffc93c'],[.9,'#e8433f']].forEach(([f,col])=>{const x=W*f;c.fillStyle='#24122e';c.fillRect(x-20,wy+28,40,34);c.fillStyle='#fff3dc';c.fillRect(x-17,wy+31,34,30);c.fillStyle='#24122e';c.beginPath();c.moveTo(x-28,wy+33);c.lineTo(x,wy+8);c.lineTo(x+28,wy+33);c.fill();c.fillStyle=col;c.beginPath();c.moveTo(x-23,wy+31);c.lineTo(x,wy+13);c.lineTo(x+23,wy+31);c.fill()});
  const wcol=hallL()>=5?'#8f877c':'#a8693a';
  for(let x=0;x<W+14;x+=14){c.fillStyle=wcol;c.strokeStyle='#24122e';c.lineWidth=2;c.beginPath();c.moveTo(x,wy+34);c.lineTo(x,wy+6);c.lineTo(x+7,wy-3);c.lineTo(x+14,wy+6);c.lineTo(x+14,wy+34);c.closePath();c.fill();c.stroke()}
  c.fillStyle='#24122e';c.fillRect(0,wy+14,W,4);}
  for(const u of D.units){if(u.k==='ballista'){if(!(SPR&&drawSpr(c,'p_ball',0,u.x,u.y+16,56))){c.fillStyle='#24122e';rr(u.x-20,u.y-8,40,14,4);c.fill();c.fillStyle='#d9c27a';rr(u.x-17,u.y-5,34,8,3);c.fill()}continue}
    if(u.k!=='cata')continue;if(SPR&&drawSpr(c,'p_cata',0,u.x,u.y+18,62))continue;c.fillStyle='#24122e';rr(u.x-22,u.y-8,44,16,4);c.fill();c.fillStyle='#a0683a';rr(u.x-19,u.y-5,38,10,3);c.fill();c.strokeStyle='#24122e';c.lineWidth=5;c.beginPath();c.moveTo(u.x-10,u.y-4);c.lineTo(u.x+12,u.y-26);c.stroke();c.fillStyle='#9aa5b1';c.beginPath();c.arc(u.x+13,u.y-28,6,0,7);c.fill();c.stroke()}
  atmoFront(c);
  for(const p of D.fx){c.globalAlpha=Math.max(0,p.l*1.8);if(p.img){const z=p.r*(1.7-p.l);c.drawImage(DUSTIMG,p.x-z/2,p.y-z/2,z,z);continue}c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()}
  c.globalAlpha=1;
  for(const t of D.txt){c.globalAlpha=Math.min(1,t.l*2);otext(t.n>1?t.t+' ×'+t.n:t.t,t.x,t.y,t.s,t.c,4)}
  c.globalAlpha=1;
  if(D.combo>=5&&D.t-D.lastK<1.6)otext('Combo ×'+D.combo,W-66,26,Math.round(18+Math.min(8,D.combo/10)),D.combo>=25?'#ffc93c':'#fff',4);
  {const st=[];if(D.t<D.dbl)st.push(['Double tir','#ffc93c']);if(D.t<D.gel)st.push(['Gel','#7cc8ff']);st.forEach(([t2,col],i)=>otext(t2,66,26+i*24,16,col,4))}
  c.globalAlpha=1;
  if(D.banner>0){const tag=atmoTag();c.globalAlpha=Math.min(1,D.banner);c.fillStyle='#24122ed0';c.fillRect(0,H*.28,W,(D.mod?96:70)+(tag?22:0));
    otext(`Vague ${D.L}`,W/2,H*.28+28,30,'#fff',6);if(tag)otext(tag,W/2,H*.28+52,17,'#9fd8ff',4);c.save();c.translate(0,tag?22:0);
    if(D.mod){otext(D.mod.n+' !',W/2,H*.28+58,22,'#ffc93c',5);c.fillStyle='#fff';c.font='700 13px "Baloo 2",sans-serif';c.fillText(D.mod.d,W/2,H*.28+82)}
    else{c.fillStyle='#fff';c.font='700 13px "Baloo 2",sans-serif';c.fillText(D.wx?WXE[D.wx]:D.v===2?'Nuit : monstres plus forts, +25 % d\'or':'Glisse : gauche, droite, avancer, reculer',W/2,H*.28+54)}
    c.restore();c.globalAlpha=1}
  c.restore();
  $('dwallf').style.width=Math.max(0,D.wall/D.wallMax*100)+'%';$('dwallt').textContent=Math.max(0,Math.ceil(D.wall))+' / '+D.wallMax;
  $('dprog').style.width=Math.min(100,D.t/D.T*100)+'%';
  $('dboost').textContent=(D.wx?WXN[D.wx]+' · ':'')+(D.mod?D.mod.n+' · ':'')+(D.perks.length?'Bonus : '+(()=>{/* the same bonus taken many times is shown once with its count (the infinite mode piled up dozens of words over the field) */const c={};for(const p of D.perks)c[p]=(c[p]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([n,k])=>k>1?n+' ×'+k:n).join(' · ')})():'Casse les caisses pour choisir des bonus');
  const rem=D.hcdT-D.t,hs=heroSk();$('dsk').querySelector('.cd').style.setProperty('--p',rem>0?Math.min(100,rem/(hs.cd*D.hcd)*100)+'%':'0%');$('dsk').classList.toggle('ready',rem<=0);
}
function dLoop(now){
  if(!D)return;
  if(D.over){D=null;return}
  /* 1.47.5 (phone heat): never more than 60 images a second, even on 120 Hz screens */
  if(now-(D.lf||0)<14){requestAnimationFrame(dLoop);return}D.lf=now;
  const raw=Math.max(0,(now-dLast)/1000),dt=Math.max(0,Math.min(.05,raw));dLast=now;if(!D.paused&&raw<.5)dResTick(raw);
  if(!D.paused){try{for(let k=0;k<gSpd()&&D&&!D.over&&!D.paused;k++)dUpdate(dt)}catch(e){console.error(e)}}
  if(D&&!D.over)dDraw();
  requestAnimationFrame(dLoop);
}
window.addEventListener('resize',()=>{if(D)dGeo()});
document.addEventListener('click',e=>{if(e.target.closest('[data-dinf]')){$('modal').classList.remove('on');startDef({inf:1})}});
function endDef(win){
  if(!D||D.over)return;D.over=true;
  {const W0=D.W,H0=D.H;setTimeout(()=>{const n=S.def.lvl;bakeRoad(Math.floor((n-1)/3)%DEFB,W0,H0,(n-1)%3).catch(()=>{})},2500)}
  const L=D.L,base=goldOf(Math.max(1,S.maxZone))*goldMult();
  const rec=S.def.rec||(S.def.rec={k:0,c:0,inf:0}),nk=D.kills>rec.k,nc=(D.bestC||0)>rec.c,ni=D.inf&&D.seg-1>rec.inf;rec.k=Math.max(rec.k,D.kills);rec.c=Math.max(rec.c,D.bestC||0);if(D.inf)rec.inf=Math.max(rec.inf,D.seg-1);
  const recTxt=[nk?`monstres vaincus (${D.kills})`:'',nc?`combo (×${D.bestC})`:'',ni?`mode infini (palier ${D.seg-1})`:''].filter(Boolean);
  if(D.inf){wfAdd(Math.min(10,D.seg-1));wkAdd('i',D.seg-1,1)}else if(win){wfAdd(3);wkAdd('d',1)}
  if(!D.inf){const a=S.def.adj||1,lost=1-D.wall/Math.max(1,D.wallMax);S.def.adj=Math.max(.4,Math.min(30,win?(lost<.05?a*1.15:lost>.5?a*.95:a):a*.8))}
  if(D.inf)win=false;
  const g=Math.ceil(base*(12+L*2)*Math.sqrt(Math.max(1,D.adj||1))*(D.inf?Math.max(.25,(D.seg-1)*.8):win?1:.25)*(D.we?2:1)*(1+Math.min(D.bestC||0,100)/200)*(D.v===2?1.25:1));
  S.gold+=g;S.stats.earned+=g;
  /* stone for the village: the main source besides the quarries */
  const stn=Math.round((D.inf?20*Math.max(1,D.seg-1):win?40+12*L:10+3*L)*(D.we?2:1));S.stone=(S.stone||0)+stn;
  let stars=0,ess=0;const el=D.b.el,dust=win?10+2*L:5+L;S.dust=(S.dust||0)+dust;
  if(win){stars=L>S.def.cleared?(L%5===0?3:1):0;ess=2+Math.floor(L/5);S.stars+=stars;S.ess[el]+=ess;S.stats.essG+=ess;S.def.cleared=Math.max(S.def.cleared,L);seaAdd(20);S.def.lvl++;if(Math.random()<.18)S.packs=(S.packs||0)+1;S.def.wins++;S.stats.defwins++;if(D.we){stars+=stars?1:0;ess*=2;S.stars+=stars?1:0;S.ess[el]+=ess/2;S.packs++}}
  sfx(win?'evolve':'fail');
  $('perks').classList.remove('on');
  const loot=D.loot.map(l=>`<div class="lootr">${weaponImg(l.w)}<span style="color:${RAR[l.w.r].c}">${l.msg}</span></div>`).join('');
  showModal(`<div class="vpic" style="overflow:hidden;border-radius:14px;margin-bottom:10px;border:3px solid #24122e">${villageSVG()}</div><h2>${D.inf?`Mode infini : palier ${D.seg-1}`:win?'Village sauvé !':D.troopKO?'Ta troupe est tombée…':'Le village a cédé…'}</h2>${recTxt.length?`<p class="wetag">Nouveau record : ${recTxt.join(', ')} !</p>`:''}${D.we?'<p class="wetag">Horde du week-end : récompenses doublées</p>':''}
    <p>${win?`Vague ${L} repoussée avec ${D.n} soldats et ${D.kills} monstres vaincus.${D.bestC>=10?` Meilleur combo ×${D.bestC} : +${Math.round(Math.min(D.bestC,100)/2)} % d'or.`:''}`:'Améliore tes tours, tes palissades et ta caserne, ramasse de meilleures armes, puis réessaie.'}</p>
    <div class="chips" style="justify-content:center;margin-bottom:10px"><span>${STONE}+${fmt(stn)}</span><span>${COIN}${fmt(g)}</span>${stars?`<span>${STAR}${stars}</span>`:''}${ess?`<span>${elIcon(el)}${ess}</span>`:''}<span><i class="dusti"></i>${dust}</span></div>
    ${loot?`<div class="loot">${loot}</div>`:'<p class="note">Aucune caisse ouverte cette fois.</p>'}
    ${S.def.cleared>=INFU?`<button class="big alt" data-dinf style="margin-bottom:8px">Mode infini (record : palier ${rec.inf})</button>`:`<p class="note">∞ Mode infini : se débloque après la vague ${INFU} (encore ${INFU-S.def.cleared}).</p>`}<button class="big" data-close>Retour au village</button>`);
  $('def').classList.remove('on');full=true;dirty=true;save();if($('vill').classList.contains('on'))vRender();
}

