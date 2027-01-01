/* ===== 1.48 Dungeons: boss signatures, trophies and records, altar and ambush rooms ===== */
/* trophies: the first victory over each dungeon's boss at each difficulty. Each one: +1,5 % health and damage in the dungeons */
function cdTro(){const E=cdEco();if(!E.tro||typeof E.tro!=='object')E.tro={};if(!E.rt||typeof E.rt!=='object')E.rt={};return E}
function cdTroN(){try{return Object.keys(cdTro().tro).length}catch(e){return 0}}
const cdThBn=i=>{const t=CDTH[i%CDTH.length];return t.bn||'Le Roi d\'os'};
const cdFmtT=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');

/* boss signature attacks (the host runs them; the ground marks reach every player with the snapshot) */
function cdBossSig(G,m,hs){if(!hs.length)return;const D=m.dmg*2.4,pick=()=>hs[Math.floor(Math.random()*hs.length)],T=o=>cdTeleAdd(G,Object.assign({k:0},o)),okAt=(x,z)=>cdWalk(x,z,G)&&cdRoomAt(G,x,z,0)===m.room;
  const h=pick(),ty=m.ty;
  if(ty==='reine'){for(const q of hs)T({x:q.x,z:q.z,r:1.8,d:1.8,dmg:D});for(let k=0;k<2;k++){const a=Math.random()*6.28,mm={id:G.mid++,ty:'spi',room:m.room,x:m.x+Math.cos(a)*2,z:m.z+Math.sin(a)*2,hp:m.max*.04,max:m.max*.04,dmg:m.dmg*.35,cd:1.2,fz:0,dead:false,sl:0,ag:8};mm.rx=mm.x;mm.rz=mm.z;if(cdWalk(mm.x,mm.z,G)){G.mon.push(mm);cdMonVis(G,mm)}}
    cdSayAll(G,'La Reine pond ses œufs : sors des toiles !','bad')}
  else if(ty==='crapo'){let n=0;for(let t=0;t<40&&n<8;t++){const q=hs[t%hs.length],x=q.x+(Math.random()-.5)*7,z=q.z+(Math.random()-.5)*7;if(!okAt(x,z))continue;T({x,z,r:1.3,d:1.9,dmg:D});n++}cdSayAll(G,'Pluie de venin : évite les flaques !','bad')}
  else if(ty==='alpha'){const dx=h.x-m.x,dz=h.z-m.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,len=Math.min(9,l+2);let ex=m.x,ez=m.z;
    for(let s=1.2;s<=len;s+=1.4){const x=m.x+ux*s,z=m.z+uz*s;if(!okAt(x,z))break;T({x,z,r:1.2,d:1.4,dmg:D*.8});ex=x;ez=z}m.dash={x:ex,z:ez,t:1.4};cdSayAll(G,`Le Grand Loup va charger ${h.n} : écarte-toi de la ligne !`,'bad')}
  else if(ty==='drag'){const a0=Math.atan2(h.x-m.x,h.z-m.z);for(let row=1;row<=3;row++)for(let c=-row+1;c<=row-1;c+=1){const a=a0+c*.32,x=m.x+Math.sin(a)*row*2,z=m.z+Math.cos(a)*row*2;if(okAt(x,z))T({x,z,r:1.25,d:1.7,dmg:D})}
    cdSayAll(G,'Souffle de feu : passe derrière le dragon !','bad')}
  else if(ty==='tyran'){T({x:m.x,z:m.z,r:4.6,d:2.3,dmg:D*1.2});m.dash={x:m.x,z:m.z,t:2.3};cdSayAll(G,'Séisme : éloigne-toi du Tyran !','bad')}
  else{for(let k=0;k<8;k++){const a=k*.785+Math.random()*.2,x=m.x+Math.cos(a)*4,z=m.z+Math.sin(a)*4;if(okAt(x,z))T({x,z,r:1.6,d:2,dmg:D})}cdSayAll(G,'Cercle d\'os : colle-toi au boss !','bad')}
  sfx('boss')}

/* the special rooms of a dungeon: the same for every player (chosen from the seed) */
function cdSpecial(G){if(G.spc)return G.spc;const R=G.map.rooms,f=[];R.forEach((o,i)=>{if(i&&o.t!=='boss'&&o.t!=='side'&&o.t!=='secret'&&o.t!=='start')f.push(i)});const r=rng(G.sd+4242);
  const alt=f.length?f[Math.floor(r()*f.length)]:-1,rest=f.filter(i=>i!==alt&&R[i].d>=2),amb=rest.length?rest[Math.floor(r()*rest.length)]:-1;
  return G.spc={alt,amb,bl:['force','vie','pot'][Math.floor(r()*3)]}}
const CDBL={force:{n:'Bénédiction de force',d:'+30 % de dégâts pour toute l\'équipe jusqu\'à la fin du donjon',c:0xff7a3b},vie:{n:'Bénédiction de vie',d:'+20 % de vie et soin complet pour toute l\'équipe',c:0x4dff88},pot:{n:'Bénédiction des potions',d:'+2 potions pour chaque héros',c:0x7cc8ff}};
function cdBless(G,quiet){if(G.blD)return;G.blD=1;const sp=cdSpecial(G),b=CDBL[sp.bl],me=G.heroes[cdId()];
  if(sp.bl==='force')G.blF=1.3;else if(sp.bl==='vie'&&me){me.max=Math.round(me.max*1.2);me.hp=me.max}else if(sp.bl==='pot'){G.pot=(G.pot||0)+2}
  if(G.altV){freeObj(G.altV);G.altV=null}cdSay(b.n+' !','good');sfx('relic');vib(20);if(me)cdVfx('heal',me.x,me.z);if(!quiet&&G.net)lvCast(G.net,'alt',{id:cdId()})}
function cdAltVis(G){const sp=cdSpecial(G),o=G.map.rooms[sp.alt];if(!o||!G.r||G.altV||G.blD)return;const T=G.r.T,g=new T.Group(),c=CDBL[sp.bl].c;
  const ring=new T.Mesh(new T.RingGeometry(1.05,1.25,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.08;g.add(ring);
  const ped=new T.Mesh(new T.CylinderGeometry(.42,.55,.7,10),new T.MeshStandardMaterial({color:0x8a7a6a,roughness:.8}));ped.position.y=.35;g.add(ped);
  const s=cdSpr(G,c,1.4,.9);G.r.sc.remove(s);s.position.y=1.05;g.add(s);g.position.set(cdRX(o),0,cdRZ(o));G.r.sc.add(g);G.altV=g;G.altS=s}
/* the altar shows up once its room is cleared; the ambush room sends a second wave first, then gives a treasure */
cdClearFx=(f=>function(G,i){f(G,i);try{const sp=cdSpecial(G);if(i===sp.alt&&!G.blD){cdAltVis(G);cdSay('Un autel s\'allume : marche dessus !','good')}
  if(i===sp.amb&&!G.ambR){G.ambR=1;G.loot=(G.loot||0)+1;try{dgLoot(G,'elite')}catch(e){}cdSay('Embuscade repoussée : trésor bonus !','good')}}catch(e){}})(cdClearFx);
cdRoomCheck=(f=>function(G,i){try{const sp=cdSpecial(G);if(G.host&&i===sp.amb&&!G.ambD&&!G.clr[i]&&G.spawned[i]&&!G.mon.some(m=>!m.dead&&m.room===i)){G.ambD=1;G.spawned[i]=0;cdRoomSpawn(G,i);cdSayAll(G,'Embuscade ! Une deuxième vague arrive','bad');return}}catch(e){}return f(G,i)})(cdRoomCheck);
cdDeal=(f=>function(G,m,d){return f(G,m,d*(G&&G.blF||1))})(cdDeal);
cdMsg=(f=>function(ev,p){if(ev==='alt'){const G=CG;if(G&&p&&typeof p==='object')cdBless(G,1);return}return f(ev,p)})(cdMsg);
/* my hero on the altar */
setInterval(()=>{const G=CG;if(!G||G.over||G.blD||!G.map)return;const sp=cdSpecial(G),o=G.map.rooms[sp.alt];if(!o||!G.clr[sp.alt])return;if(!G.altV)cdAltVis(G);const me=G.heroes[cdId()];if(!me||me.down)return;
  if(G.altS)G.altS.material.opacity=.6+.35*Math.sin(performance.now()/260);if((me.x-cdRX(o))**2+(me.z-cdRZ(o))**2<1.7)cdBless(G)},150);

/* trophies and records, at the end of a won dungeon */
cdEnd=(f=>function(win,why){const G=CG;let extra='';if(G&&!G.over&&win){try{const E=cdTro(),D=CDDIF.indexOf(G.dif),key=G.thi%CDTH.length+':'+D,t=Math.round(G.t),rk=String(G.thi%CDTH.length),old=E.rt[rk];
    if(!E.tro[key]){E.tro[key]=Date.now();S.stars+=5;S.packs=(S.packs||0)+1;extra+=`<p class="note cdtrowin">🏆 <b>Nouveau trophée : ${esc(cdThBn(G.thi))} (${G.dif.n})</b> · ${STAR}+5 · ${mpk()}1 · +1,5 % de vie et de dégâts en donjon (${Object.keys(E.tro).length} trophée${Object.keys(E.tro).length>1?'s':''})</p>`}
    if(!old||t<old){E.rt[rk]=t;extra+=`<p class="note">⏱ <b>Record du ${esc(G.th.n)} : ${cdFmtT(t)}</b>${old?` (avant ${cdFmtT(old)})`:''}</p>`}else extra+=`<p class="note">⏱ Record du ${esc(G.th.n)} : ${cdFmtT(old)}</p>`}catch(e){console.error(e)}}
  if(extra){const r0=cdResult;cdResult=function(G2,w,y,rw,L){cdResult=r0;return r0(G2,w,y,rw+extra,L)}}
  return f(win,why)})(cdEnd);

/* the trophy hall in the dungeon menu */
cdMenu=(f=>function(){const r=f.apply(this,arguments);try{const m=document.querySelector('#modal .cdintro');if(m&&!document.getElementById('cdtro')){const E=cdTro(),n=Object.keys(E.tro).length,tot=CDTH.length*CDDIF.length;
  const rows=CDTH.map((t,i)=>`<span class="cdtr"><b>${esc(t.n)}</b><i>${CDDIF.map((d,D)=>E.tro[i+':'+D]?'🏆':'·').join('')}</i><small>${E.rt[i]?'⏱ '+cdFmtT(E.rt[i]):'—'}</small></span>`).join('');
  const d=document.createElement('details');d.id='cdtro';d.innerHTML=`<summary>🏆 Trophées ${n}/${tot} · +${(n*1.5).toFixed(1).replace('.',',')} % de vie et de dégâts</summary><p class="note">Bats le boss de chaque donjon dans chaque difficulté pour gagner son trophée (${STAR}5 et un paquet la première fois). Le record est ton meilleur temps.</p><div class="cdtrs">${rows}</div>`;m.after(d)}}catch(e){console.error(e)}return r})(cdMenu);
