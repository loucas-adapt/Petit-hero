/* ===== 1.35 Pièces d'équipement : casques, capes et gants, butin des donjons, aperçu 3D du héros dans l'inventaire.
   The helmets, hats and capes are the KayKit Adventurers props (Knight, Mage, Barbarian, Rogue): rigid meshes under the
   head and chest bones, so they are cloned onto the hero's own bones and tinted for the rarer versions. The gloves are
   small low-poly shapes on the hand bones, in the same flat look. Old saves: S.gear.pc and S.eqg.h/c/g are optional. ===== */
var PCS={
  h:{n:'Casque',ns:'Casques',st:'hp',sd:'PV en donjon',list:[
    {k:'fer',n:'Casque de fer',r:0,src:'Knight',node:'Knight_Helmet'},
    {k:'mage',n:'Chapeau de mage',r:0,src:'Mage',node:'Mage_Hat'},
    {k:'cornes',n:'Casque à cornes',r:1,src:'Barbarian',node:'Barbarian_Hat'},
    {k:'bronze',n:'Heaume de bronze',r:1,src:'Knight',node:'Knight_Helmet',t:[1.15,.62,.22]},
    {k:'or',n:'Heaume doré',r:2,src:'Knight',node:'Knight_Helmet',t:[1.5,1.12,.25]},
    {k:'etoile',n:'Chapeau étoilé',r:2,src:'Mage',node:'Mage_Hat',t:[.55,.5,1.6]},
    {k:'givre',n:'Cornes de givre',r:2,src:'Barbarian',node:'Barbarian_Hat',t:[.5,1.1,1.6]},
    {k:'dragon',n:'Heaume du dragon',r:3,src:'Knight',node:'Knight_Helmet',t:[1.5,.22,.18]},
    {k:'ombre',n:'Chapeau d\'ombre',r:3,src:'Mage',node:'Mage_Hat',t:[.32,.18,.62]}]},
  c:{n:'Cape',ns:'Capes',st:'spd',sd:'vitesse et roulade en donjon',list:[
    {k:'voyage',n:'Cape de voyage',r:0,src:'Rogue',node:'Rogue_Cape'},
    {k:'chev',n:'Cape de chevalier',r:0,src:'Knight',node:'Knight_Cape'},
    {k:'mage',n:'Cape de mage',r:1,src:'Mage',node:'Mage_Cape'},
    {k:'fourrure',n:'Cape de fourrure',r:1,src:'Barbarian',node:'Barbarian_Cape'},
    {k:'royale',n:'Cape royale',r:2,src:'Knight',node:'Knight_Cape',t:[.5,.72,1.6]},
    {k:'braise',n:'Cape de braise',r:2,src:'Mage',node:'Mage_Cape',t:[1.6,.5,.25]},
    {k:'foret',n:'Cape sylvestre',r:2,src:'Rogue',node:'Rogue_Cape',t:[.5,1.3,.5]},
    {k:'ombre',n:'Cape d\'ombre',r:3,src:'Rogue',node:'Rogue_Cape',t:[.3,.18,.55]},
    {k:'astre',n:'Cape astrale',r:3,src:'Mage',node:'Mage_Cape',t:[1.6,1.25,.4]}]},
  g:{n:'Gants',ns:'Gants',st:'dmg',sd:'dégâts en aventure et en donjon',list:[
    {k:'cuir',n:'Gants de cuir',r:0,c:0x8a5a32},
    {k:'laine',n:'Mitaines de laine',r:0,c:0xb84a4a},
    {k:'fer',n:'Gantelets de fer',r:1,c:0xaab4c4,m:1},
    {k:'bronze',n:'Gantelets de bronze',r:1,c:0xc8803a,m:1},
    {k:'or',n:'Gantelets d\'or',r:2,c:0xffc83a,m:1},
    {k:'givre',n:'Gants de givre',r:2,c:0x7fd8ff,m:1},
    {k:'lave',n:'Poings de lave',r:3,c:0xff5a2a,m:1,e:0x661100},
    {k:'ombre',n:'Gantelets d\'ombre',r:3,c:0x5a3a9a,m:1,e:0x220044}]}};
var PCV={hp:[.08,.15,.25,.4],spd:[.04,.07,.1,.14],dmg:[.05,.1,.18,.3]};
function pcInit(){gearInit();if(!S.gear.pc)S.gear.pc={h:{},c:{},g:{}};for(const s of 'hcg'){if(!S.gear.pc[s])S.gear.pc[s]={};if(S.eqg[s]===undefined)S.eqg[s]=null}}
function pcLv(s,k){return (S.gear&&S.gear.pc&&S.gear.pc[s]&&S.gear.pc[s][k])||0}
function pcIt(s,k){return PCS[s]&&PCS[s].list.find(x=>x.k===k)}
function pcVal(s,it,l){return PCV[PCS[s].st][it.r]*(1+.12*(Math.max(1,l)-1))}
/* bonus of the equipped pieces; eq lets the inventory try an item on without equipping it */
function pcStat(st,eq){try{const E=eq||S.eqg||{};let v=0;for(const s of 'hcg'){if(PCS[s].st!==st||!E[s])continue;const it=pcIt(s,E[s]);if(it&&pcLv(s,it.k))v+=pcVal(s,it,pcLv(s,it.k))}return v}catch(e){return 0}}
function pcGive(s,k){pcInit();const it=pcIt(s,k);if(!it)return null;const l=pcLv(s,k);S.gear.pc[s][k]=Math.min(10,l+1);if(!l&&!S.eqg[s])S.eqg[s]=k;HB=null;full=true;dirty=true;return it}
function pcName(s,k){const it=pcIt(s,k);return it?it.n:''}
/* ---------- 3D: clone the props onto the hero's bones ---------- */
var PCSRC={};function pcSrc(n){if(!PCSRC[n])PCSRC[n]=loadGLB('ch_'+n).catch(e=>{delete PCSRC[n];throw e});return PCSRC[n]}
function pcTint(o,t){o.traverse(x=>{if(x.isMesh){x.material=x.material.clone();x.material.color.setRGB(x.material.color.r*t[0],x.material.color.g*t[1],x.material.color.b*t[2])}})}
async function pcNode(s,it){const src=await pcSrc(it.src);const n=src.scene.getObjectByName(it.node);if(!n)return null;const c=n.clone(true);c.visible=true;c.traverse(x=>{x.visible=true;if(x.isMesh){x.castShadow=true;x.material=x.material.clone()}});if(it.t)pcTint(c,it.t);c.userData.pc=1;return {o:c,bone:n.parent?n.parent.name:'head'}}
function pcGlove(T,it){const g=new T.Group(),mat=new T.MeshStandardMaterial({color:it.c,roughness:it.m?.45:.85,metalness:it.m?.55:0,flatShading:true,emissive:it.e||0});
  const fist=new T.Mesh(new T.IcosahedronGeometry(.15,1),mat);fist.scale.set(1.05,.95,1.05);fist.position.y=.06;g.add(fist);
  const cuff=new T.Mesh(new T.CylinderGeometry(.14,.12,.11,8),mat);cuff.position.y=-.07;g.add(cuff);
  if(it.m){const k=new T.Mesh(new T.BoxGeometry(.2,.05,.07),mat);k.position.set(0,.13,.09);g.add(k)}g.userData.pc=1;g.traverse(x=>{if(x.isMesh)x.castShadow=true});return g}
/* pc = {h,c,g} piece keys; T = the three.js namespace of the scene */
async function pcApply(g,pc,T){if(!pc||!T)return;const bone=n=>{let b=null;g.scene.traverse(o=>{if(!b&&o.isBone&&o.name.replace(/[^a-z]/gi,'').toLowerCase()===n)b=o});return b};
  if(pc.h&&pcIt('h',pc.h)){g.scene.traverse(o=>{if(!o.userData.pc&&/_Helmet$|_Hat$/.test(o.name))o.visible=false});try{const r=await pcNode('h',pcIt('h',pc.h));const b=r&&bone(r.bone.replace(/[^a-z]/gi,'').toLowerCase());if(b)b.add(r.o)}catch(e){}}
  if(pc.c&&pcIt('c',pc.c)){g.scene.traverse(o=>{if(!o.userData.pc&&/_Cape$/.test(o.name))o.visible=false});try{const r=await pcNode('c',pcIt('c',pc.c));const b=r&&bone(r.bone.replace(/[^a-z]/gi,'').toLowerCase());if(b)b.add(r.o)}catch(e){}}
  if(pc.g&&pcIt('g',pc.g)){const it=pcIt('g',pc.g);for(const n of ['handl','handr']){const b=bone(n);if(b){const m=pcGlove(T,it);const ws=b.getWorldScale(new T.Vector3());const gs=g.scene.getWorldScale(new T.Vector3());m.scale.setScalar(gs.x/Math.max(1e-4,ws.x));b.add(m)}}}}
function pcMine(){pcInit();const o={};for(const s of 'hcg')if(S.eqg[s]&&pcLv(s,S.eqg[s]))o[s]=S.eqg[s];return o}
/* ---------- icons of the pieces, baked once like the other 3D icons ---------- */
let pcIcP=null;
function pcIcons(){if(pcIcP)return pcIcP;pcIcP=(async()=>{const ch=await cget('pcicn1');if(ch){Object.assign(ICN,ch);return}
  await three();const T=G3.T,{R,sc}=heroRig(T);R.setSize(112,112);const cam=new T.PerspectiveCamera(30,1,.1,60),out={};
  for(const s of 'hcg')for(const it of PCS[s].list){let o;if(s==='g')o=pcGlove(T,it);else{const r=await pcNode(s,it);if(!r)continue;o=r.o;o.position.set(0,0,0);o.rotation.set(0,0,0)}
    const g=new T.Group();g.add(o);g.rotation.set(.25,s==='c'?Math.PI+.5:.55,0);sc.add(g);g.updateMatrixWorld(true);const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).length()||1;
    cam.position.set(c.x,c.y+sz*.3,c.z+sz*1.3);cam.lookAt(c);R.render(sc,cam);out['pc_'+s+'_'+it.k]=inkOutline(R.domElement);sc.remove(g)}
  R.dispose();Object.assign(ICN,out);cset('pcicn1',out);full=true;if(document.body.classList.contains('invfull'))invRefresh()})().catch(e=>{pcIcP=null;console.error(e)});return pcIcP}
const PCIC={h:'⛑️',c:'🧥',g:'🧤'};
function pcImg(s,k,lock){const src=ICN['pc_'+s+'_'+k];return src?`<img class="i3d" src="${src}" alt="" style="${lock?'filter:brightness(0) opacity(.3)':''}">`:`<span class="pcem" style="${lock?'opacity:.3;filter:grayscale(1)':''}">${PCIC[s]}</span>`}
/* ---------- loot ---------- */
function pcRoll(L){const x=Math.random(),leg=Math.min(.1,.015+L*.004),epi=Math.min(.25,.06+L*.01),rar=.35,r=x<leg?3:x<leg+epi?2:x<leg+epi+rar?1:0;
  const s='hcg'[Math.floor(Math.random()*3)],li=PCS[s].list.filter(i=>i.r===r);return [s,pick(li.length?li:PCS[s].list).k]}
/* 1.36 loot odds: a harder dungeon (level, difficulty, mythic key) gives rarer items; the boss counts as 5 levels higher.
   D=1 (level 1 normal): 66 / 27 / 7 / 1 %; D=14 (level 10 heroic): 38 / 34 / 23 / 5 %; D=33: 18 / 40 / 30 / 12 %; capped at 12 % legendary and 30 % epic */
function cdLootD(G,why){return (G?Math.max(1,G.L|0):1)+4*Math.max(0,G&&G.dif?CDDIF.indexOf(G.dif):0)+2*((G&&G.K)|0)+(why==='boss'?5:why==='secret'?8:0)}
function cdLootP(D){const leg=Math.min(12,.6+.33*D),epi=Math.min(30,5.5+1.25*D),rar=Math.min(40,26+.55*D);return [100-leg-epi-rar,rar,epi,leg]}
function cdLootR(G,why){const p=cdLootP(cdLootD(G,why));let x=Math.random()*100;for(let r=3;r>=1;r--){if(x<p[r])return r;x-=p[r]}return 0}
/* one item for the dungeon bag: a piece (55 %), a weapon (25 %) or a left-hand item / armour (20 %), its rarity from cdLootR */
function dgLoot(G,why){const L=G?G.L|0:1,x=Math.random(),R=cdLootR(G,why);let it=null;const byR=(li,f)=>{const a=li.filter(f);return a.length?a:li};
  if(x<.55){const s='hcg'[Math.floor(Math.random()*3)],k=pick(byR(PCS[s].list,i=>i.r===R)).k;const l0=pcLv(s,k),o=pcGive(s,k);it={n:o.n,r:o.r,img:pcImg(s,k),t:PCS[s].n,eq:s+':'+k,nw:!l0}}
  else if(x<.8){const w=pick(byR(WEAP,w=>w.r===R)),l0=wLvl(w.k);giveWeapon(w);it={n:w.n,r:w.r,img:weaponImg(w),t:'Arme',eq:'w:'+w.k,nw:!l0}}
  else{gearInit();if(Math.random()<.6){const o=pick(byR(OFFH,o=>o.r===R)),l0=gLv('off',o.k);S.gear.off[o.k]=Math.min(10,l0+1);it={n:o.n,r:o.r,img:offImg(o),t:'Main gauche',eq:'o:'+o.k,nw:!l0}}
    else{const idx=ARM.map((a,i)=>i).filter(i=>i>0&&ARM[i].r===R),i=pick(idx.length?idx:[1]),l0=gLv('arm',i);S.gear.arm[i]=Math.min(10,l0+1);it={n:ARM[i].n,r:ARM[i].r,img:`<span class="garm" style="background:${ARM[i].tint?`rgb(${ARM[i].tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span>`,t:'Armure',eq:'a:'+i,nw:!l0}}}
  dirty=true;full=true;if(G){G.bag=G.bag||[];G.bag.push(it);cdSay(`Butin : ${it.n} (${RAR[it.r].n})`,'good');try{const h=cdMine(G);if(h&&G.r)cdBurst(G,h.x,1.4,h.z,parseInt(RAR[it.r].c.slice(1),16),16,3)}catch(e){}}return it}
/* ---------- hero bonuses, for the inventory comparison: eq = a trial equipment ---------- */
function heroBon(tr){gearInit();pcInit();const E0={eq:S.def.eq,off:S.eqg.off,arm:S.eqg.arm,h:S.eqg.h,c:S.eqg.c,g:S.eqg.g};let r;
  try{if(tr){if(tr.w!==undefined)S.def.eq=tr.w;for(const k of ['off','arm','h','c','g'])if(tr[k]!==undefined)S.eqg[k]=tr[k]}
    r={tap:Math.round((eqTap()+armTap()+pcStat('dmg'))*100),hp:Math.round((.1*(S.eqg.arm||0)+gearStat('hp')+pcStat('hp'))*100),spd:Math.round(pcStat('spd')*100),crit:Math.round(gearStat('crit')*100),gold:Math.round(gearStat('gold')*100)}}
  finally{S.def.eq=E0.eq;S.eqg.off=E0.off;S.eqg.arm=E0.arm;S.eqg.h=E0.h;S.eqg.c=E0.c;S.eqg.g=E0.g}return r}
const HBL={tap:'Coups',hp:'Vie',spd:'Vitesse',crit:'Critique',gold:'Or'};
function heroBonHtml(tr){const a=heroBon(),b=tr?heroBon(tr):null;return `<div class="i3st">${Object.keys(HBL).map(k=>{const d=b?b[k]-a[k]:0;return `<span><small>${HBL[k]}</small><b>+${(b||a)[k]} %</b>${d?`<i class="${d>0?'up':'dn'}">${d>0?'▲ +':'▼ '}${d}</i>`:''}</span>`}).join('')}</div>`}
/* ---------- live 3D hero in the inventory, turning slowly; drag to turn it ---------- */
var I3=null,ITRY=null;
function i3Trial(){if(!ITRY)return null;const [t,v]=ITRY.split(':');return t==='w'?{w:v}:t==='o'?{off:v}:t==='a'?{arm:+v||0}:'hcg'.includes(t)?{[t]:v}:null}
async function inv3d(){const el=$('inv3d');if(!el||!document.body.classList.contains('invfull'))return;const tr=i3Trial(),key=heroKey()+'|'+JSON.stringify(pcMine())+'|'+(ITRY||'');
  $('inv3ds').innerHTML=heroBonHtml(tr)+(ITRY?`<div class="i3try"><b>Essai : ${esc(invItemName(ITRY))}</b><button class="vb2" data-i3eq="${esc(ITRY)}">Équiper</button><button class="vb2 alt" data-i3no>Annuler</button></div>`:'');
  if(I3&&I3.key===key)return;await three();const T=G3.T;
  if(!I3){const {R,sc}=heroRig(T);R.setPixelRatio(Math.min(2,devicePixelRatio||1));const cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,1.5,5.6);cam.lookAt(0,1,0);I3={R,sc,cam,T,g:null,mx:null,ry:.5,drag:null,raf:0,key:''};el.appendChild(R.domElement);
    const cv=R.domElement;cv.addEventListener('pointerdown',e=>{I3.drag=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(I3&&I3.drag!=null){I3.ry+=(e.clientX-I3.drag)*.012;I3.drag=e.clientX}});cv.addEventListener('pointerup',()=>{if(I3)I3.drag=null});
    let last=performance.now();const loop=now=>{if(!I3)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(I3.drag==null)I3.ry+=dt*.35;if(I3.g){I3.g.scene.rotation.y=I3.ry;I3.mx&&I3.mx.update(dt)}
      const w=el.clientWidth,h=el.clientHeight;if(w&&h&&(I3.w!==w||I3.h!==h)){I3.w=w;I3.h=h;I3.R.setSize(w,h);I3.cam.aspect=w/h;I3.cam.updateProjectionMatrix()}I3.R.render(I3.sc,I3.cam);I3.raf=requestAnimationFrame(loop)};I3.raf=requestAnimationFrame(loop)}
  I3.key=key;const id=curForm(),H=HERO3D[id];
  const E0=tr?{eq:S.def.eq,off:S.eqg.off,arm:S.eqg.arm,h:S.eqg.h,c:S.eqg.c,g:S.eqg.g}:null;let g;
  try{if(tr){if(tr.w!==undefined)S.def.eq=tr.w;for(const k of ['off','arm','h','c','g'])if(tr[k]!==undefined)S.eqg[k]=tr[k]}g=await charModel(H);await applyGear(g,H)}
  finally{if(E0){S.def.eq=E0.eq;S.eqg.off=E0.off;S.eqg.arm=E0.arm;S.eqg.h=E0.h;S.eqg.c=E0.c;S.eqg.g=E0.g}}
  if(!I3||I3.key!==key){freeObj(g.scene);return}if(I3.g){I3.sc.remove(I3.g.scene);freeObj(I3.g.scene)}I3.g=g;I3.sc.add(g.scene);const mx=new T.AnimationMixer(g.scene),cl=g.animations.find(a=>a.name==='Idle');if(cl)mx.clipAction(cl).play();I3.mx=mx}
function inv3dStop(){if(!I3)return;cancelAnimationFrame(I3.raf);if(I3.g)freeObj(I3.g.scene);try{I3.R.dispose();I3.R.forceContextLoss&&I3.R.forceContextLoss()}catch(e){}I3.R.domElement.remove();I3=null;ITRY=null}
function invItemName(eq){const [t,v]=eq.split(':');if(t==='w'){const w=WEAP.find(x=>x.k===v);return w?w.n:''}if(t==='o'){const o=OFFH.find(x=>x.k===v);return o?o.n:'Rien'}if(t==='a')return (ARM[+v]||ARM[0]).n;if('hcg'.includes(t))return v?pcName(t,v):'Rien';return ''}
document.addEventListener('click',e=>{const a=e.target.closest('[data-i3eq]');if(a){const [t,v]=a.dataset.i3eq.split(':');ITRY=null;gearInit();pcInit();if(t==='w'&&wLvl(v))S.def.eq=v;if(t==='o')S.eqg.off=v||null;if(t==='a')S.eqg.arm=+v||0;if('hcg'.includes(t))S.eqg[t]=v||null;
    sfx('relic');vib(15);HB=null;renderHero();full=true;dirty=true;save();invRefresh();return}
  if(e.target.closest('[data-i3no]')){ITRY=null;inv3d();return}
  const tr=e.target.closest('[data-itry]');if(tr){ITRY=tr.dataset.itry;$('modal').classList.remove('on');inv3d();$('invw').scrollTop=0;return}});
