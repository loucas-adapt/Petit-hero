/* ---------- village wars between friends (v1.2): attack the friend's village, he attacks yours ---------- */
let WAR=null;
function warCode(){
  const b=S.vil.b.filter(x=>!isDeco(x.t)&&x.l>0).map(x=>[BWIRE.indexOf(x.t),x.q,x.r,x.l]);
  return b64e({v:2,n:(S.pname||'Lumi').slice(0,16),b,ex:S.vil.ex||0,pc:S.vil.pc||[],f:curForm(),l:S.lvl,st:stage(),h:hallL(),res:S.warRes||{}});
}
function warDecode(t){const o=b64d2(t);if(o&&o.v===2&&Array.isArray(o.b)&&o.b.length&&FORMS[o.f])return o;return null}
function b64d2(t){try{t=t.trim().replace(/^.*[?&]guerre=/,'').replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';return JSON.parse(decodeURIComponent(escape(atob(t))))}catch(e){return null}}
const warLink=()=>{const c=warCode(),u=location.href.split('?')[0].split('#')[0];return /^https?:/.test(u)&&!/claude\.ai|claudeusercontent/.test(u)?u+'?guerre='+c:c};
/* the attack army: the player picks how many of each troop, within the camp's places. Each troop has a role */
const TRP={pk:{n:'Chevalier',pl:1,d:'Solide, attaque le plus proche',pref:''},pr:{n:'Voleuse',pl:1,d:'Rapide, vise les mines et le marché',pref:'R'},
  pb:{n:'Barbare',pl:2,d:'Casse les remparts 4 fois plus vite',pref:'',need:()=>sumL('barracks')>0,how:'Caserne'},pm:{n:'Mage',pl:2,d:'Tire de loin, vise les tours',pref:'D',need:()=>sumL('mage')>0,how:'Tour de mage'},
  pz:{n:'Artificier',pl:2,d:'Lance des bombes : dégâts de zone, très fort contre les remparts (encore plus en l\'améliorant)',pref:'',need:()=>sumL('lab')>0,how:'Laboratoire (château 3)'},
  pf:{n:'Dragon',pl:3,d:'Vole par-dessus les remparts et fonce sur les tours',pref:'D',need:()=>sumL('archery')>0,how:'Stand de tir (château 5)'}};
/* army places: training camps (+2 per level) and the barracks (+1 per level), never more than the castle allows (10 + 5 per castle level) */
const armyMax=(h=hallL())=>10+5*h;
const armyCap=()=>Math.min(armyMax(),6+2*sumL('camp')+sumL('barracks'));
const trpSt=(k,lv)=>{const F=1.35**(hallL()-1)*(1+.12*sumL('forge'))*(1+deckB('a')),E=ETY[k],lm=1+.25*(lv-1);return{hp:60*F*E.hp*lm,dps:7*F*E.dps*lm}};
const armyUsed=a=>Object.entries(a).reduce((x,[k,n])=>x+(TRP[k]?TRP[k].pl*n:0),0);
function armyGet(){let a=S.army&&typeof S.army==='object'?{...S.army}:null;for(const k in TRP)if(a&&TRP[k].need&&!TRP[k].need())a[k]=0;
  if(!a||!armyUsed(a)){const cap=armyCap();a={pk:Math.ceil(cap*.4),pr:Math.floor(cap*.2),pb:0,pm:0};if(TRP.pb.need())a.pb=Math.floor(cap*.1);if(TRP.pm.need())a.pm=Math.floor(cap*.1)}
  while(armyUsed(a)>armyCap()){const k=Object.keys(a).filter(x=>a[x]>0).sort((x,y)=>TRP[y].pl-TRP[x].pl)[0];if(!k)break;a[k]--}return a}
function myArmy(){
  const a=armyGet(),F=1.35**(hallL()-1)*(1+.12*sumL('forge'))*(1+deckB('a'))*trB('arm'),tys=[];
  for(const k of ['pk','pb','pr','pm','pz','pf'])for(let i=0;i<(a[k]||0);i++)tys.push(k);
  return {tys,F,a};
}
function warImport(o){
  if(!o){toast('Code de village invalide','');sfx('miss');return null}
  const me=(S.pname||'Lumi').slice(0,16),n=String(o.n).slice(0,16);if(!S.war)S.war={};const w=S.war[n]||{};
  if(o.res&&o.res[me]){w.them=o.res[me]}S.war[n]=w;return o;
}
function warStart(o){
  if(!o||RS||!V3)return;setTimeout(()=>sfx(o.story!==undefined?'mstory':'matk'),300);
  const army=o.dj?djArmy():myArmy();WAR={o,saved:S.vil,foe:String(o.n).slice(0,16)};
  S.vil={b:o.b.filter(x=>Array.isArray(x)&&x.length>=4&&x.slice(0,4).every(Number.isFinite)).map(([ti,q,r,l])=>({t:BWIRE[ti]||'home',q,r,l:Math.max(1,Math.min(LVMAX,l|0))})),hex:1,ex:Math.min(EXMAX,o.ex||0),pc:Array.isArray(o.pc)?o.pc.slice(0,200):[],raid:WAR.saved.raid};
  vSheet='';vSel=-1;vMode=null;vGrid();vBuildBg();syncV3();
  const bl=S.vil.b.map(b=>({b,t:b.t,q:b.q,r:b.r,l:b.l,hp:bHp(b),max:bHp(b),cd:Math.random(),dead:false}));
  const hb=bl.find(x=>x.t==='hall'),[hx0,hz0]=hb?hx(hb.q,hb.r):[0,0],H=o.h||1,hdps=6.5*1.45**(H-1)*(1+.02*((o.l||1)-1))*(1+.2*(o.st||0)),hhp=160*1.5**(H-1)*(1+.02*((o.l||1)-1));
  const en=army.tys.map(ty=>{const E=ETY[ty],lv=o.dj?5:tLvl(ty),lm=1+.25*(lv-1),hp=60*army.F*E.hp*lm;return{ty,lv,wallM:ty==='pz'?5+3*(lv-1):null,pref:(TRP[ty]&&TRP[ty].pref)||'',q:0,r:0,x:0,z:0,hp,max:hp,dps:7*army.F*E.dps*lm,sp:E.sp,t0:Infinity,on:false,dead:false}});
  if(!o.dj){const hp=heroRaidHp()*1.2,dp=heroRaidDps()*.9;en.push({ty:'lumi',hero:1,q:0,r:0,x:0,z:0,hp,max:hp,dps:dp,sp:ETY.lumi.sp,t0:Infinity,on:false,dead:false})}
  RS={L:0,war:true,scout:true,cards:o.dj?[]:cdeckGet(),cused:{},nrg:NRG0,hand:[],pile:[],F:army.F,mode:'troops',used:{},buffT:0,frz:0,foe:WAR.foe,heroForm:o.f,en,bl,t:0,T:120,shots:[],live:true,over:false,field:null,stolen:0,res:null,
    hero:{x:hx0+.9,z:hz0+.9,hp:hhp,max:hhp,dps:hdps,cd:0,dead:false,resp:0,tg:null,focus:null,hx0,hz0:hz0+.9,ry:0,kills:0}};
  {const n=RS.cards.length,o=[...Array(n).keys()];for(let k=n-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[o[k],o[j]]=[o[j],o[k]]}RS.hand=o.slice(0,3);RS.pile=o.slice(3)}
  $('vill').classList.add('raid');sfx('boss');vib(60);heroVisLoad();warUI();
  warRanges(true);vToast('Éclaireur : observe le village. Les cercles rouges montrent la portée des tours. Prépare ton plan, puis lance l\'attaque.');vRender();
}
const WSP={dmg:['tourbillon','foudre','jugement','brasier','eclipse'],quake:['meteore','cosmos'],jump:['distorsion','spectre'],buff:['frenesie','rage','cri','horde','renaissance','potion','lame'],frz:['gel','boucle','bouclier'],heal:['pluie','midas','tresors','benediction']};
const wspT=k=>{for(const t in WSP)if(WSP[t].includes(k))return t;return 'buff'};
const WSPD={dmg:'Touche une zone : gros dégâts aux bâtiments',buff:'Touche une zone : les troupes dedans frappent ×2 pendant 8 s',frz:'Touche une zone : les tours dedans ne tirent plus pendant 6 s',heal:'Touche une zone : soigne les troupes dedans de 50 %',jump:'Touche une zone : les troupes dedans sautent par-dessus les remparts pendant 8 s',quake:'Touche une zone : séisme, les remparts dedans perdent la moitié de leurs PV'};
const SPR3=2.6;
/* scouting: red rings show how far each defense shoots */
function warRanges(on){if(!V3)return;if(V3.rng){freeObj(V3.rng);V3.rng=null}if(!on||!RS)return;const T=V3.T,g=new T.Group();
  for(const b of RS.bl){const D=TOW[b.t];if(!D||b.dead||b.t==='hall')continue;const [x,z]=hx(b.q,b.r),m=new T.Mesh(new T.RingGeometry(D.rg-.06,D.rg,48),new T.MeshBasicMaterial({color:b.t==='cata'?0xff9a3c:b.t==='mage'?0xc05bff:b.t==='frost'?0x8fe3ff:b.t==='ballista'?0xd9c27a:b.t==='storm'?0xffe14a:0xff4d6d,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.12,z);g.add(m)}
  V3.rng=g;V3.scene.add(g)}
function warUI(){
  const R=RS;if(!R||!R.war){$('warui').classList.remove('on','war');$('vill').classList.remove('warm');return}
  if(R.scout){tutoOnce('atk',...TUTO.atk);const n=t=>R.bl.filter(b=>b.t===t&&!b.dead).length;$('warui').classList.add('on','war');$('vill').classList.add('warm');
    /* scouting and placing: the time is stopped, every troop can be put on the shore before the attack starts */
    const tys=['pk','pr','pb','pm','pz','pf'].filter(t=>R.en.some(e=>e.ty===t&&!e.hero)),me=R.en.find(e=>e.hero),grp=(t,h)=>h?`<div class="wgrp"><i>${t}</i>${h}</div>`:'';
    const placed=R.en.filter(e=>!e.hero&&e.t0!==Infinity).length,all=R.en.filter(e=>!e.hero).length;
    setH($('warui'),grp(`Placer · ${placed}/${all}`,tys.map(t=>{const k=R.en.filter(e=>e.ty===t&&e.t0===Infinity).length;return `<button data-wm="t:${t}" class="${R.mode==='t:'+t?'on':''} ${k?'':'off'}"><b>${k}</b><small>${TRP[t].n}</small></button>`}).join('')+`<button data-wm="hero" class="${R.mode==='hero'?'on':''} ${me&&me.t0!==Infinity?'off':''}">${heroImg(curForm())}<small>${me&&me.t0!==Infinity?'Placé':'Lumi'}</small></button>`)
      +`<button data-wm="go" class="on wgo"><b>Lancer !</b><small>${placed?placed+' prête'+(placed>1?'s':''):'place tes troupes'}</small></button><div class="wcol">${placed||(me&&me.t0!==Infinity)?'<button data-wm="undo"><small>Retirer tout</small></button>':''}<button data-wm="cancel"><small>Quitter</small></button></div>`);return}
  const left=R.en.filter(e=>e.t0===Infinity&&!e.hero).length,me=R.en.find(e=>e.hero),sk=mySkills().slice(0,4);
  $('warui').classList.add('on');
  const tys=['pk','pr','pb','pm','pz','pf'].filter(t=>R.en.some(e=>e.ty===t&&!e.hero));
  /* one row, in labelled groups, that scrolls sideways: the map stays visible */
  $('warui').classList.add('war');$('vill').classList.add('warm');
  const grp=(t,h)=>h?`<div class="wgrp"><i>${t}</i>${h}</div>`:'';
  /* once every troop is on the field, their buttons give their place to the cards */
  const anyLeft=R.en.some(e=>!e.hero&&e.t0===Infinity);
  setH($('warui'),(anyLeft?grp('Troupes',tys.map(t=>{const n=R.en.filter(e=>e.ty===t&&e.t0===Infinity).length;return `<button data-wm="t:${t}" class="${R.mode==='t:'+t?'on':''} ${n?'':'off'}"><b>${n}</b><small>${TRP[t].n}</small></button>`}).join(''))
  :'')+grp('Lumi',`<button data-wm="hero" class="${R.mode==='hero'?'on':''} ${me&&me.dead?'off':''}">${heroImg(curForm())}<small>${!me||me.t0===Infinity?'Placer':me.dead?'K.O.':'Diriger'}</small></button>`)
  +grp(`Cartes ⚡${Math.floor(R.nrg)}`,(R.hand||[]).map(i=>{const c=CBYID[R.cards[i]];if(!c)return '';const e=CEF[cdEff(c)];return `<button data-wm="cd:${i}" class="wcard r${c.r} ${R.mode==='cd:'+i?'on':''} ${R.nrg<e.c?'off':''}"><b>⚡${e.c}</b><small>${e.n}</small></button>`}).join('')+(R.cards&&R.cards.length?`<span class="wnrg"><i style="height:${Math.round(100*R.nrg/NRGMAX)}%"></i></span>`:''))
  +grp('Capacités',sk.map(k=>`<button data-wm="sp:${k}" class="${R.mode==='sp:'+k?'on':''} ${R.used[k]?'off':''}">${i3('sk_'+k,icon(SKILLS[k].i,'#ffd23f','#000'))}<small>${SKILLS[k].s}</small></button>`).join('')));
}
/* leave before the attack starts: nothing is lost, nothing is recorded */
function warCancel(){const R=RS;if(!R||!R.war||!R.scout||R.over)return;R.over=true;warRanges(false);raidCleanVis();S.vil=WAR.saved;WAR=null;RS=null;vGrid();vBuildBg();syncV3();save();vRender();sfx('ui');vToast('Attaque annulée')}
function warMode(m){
  const R=RS;if(!R||!R.war||R.over)return;
  if(m==='cancel'){warCancel();return}
  if(m.startsWith('cd:')){const i=+m.slice(3),c=CBYID[R.cards[i]];if(!c||!R.hand.includes(i))return;const e=CEF[cdEff(c)];if(R.nrg<e.c){vToast(`Pas assez d'énergie : ⚡${e.c}`);sfx('miss');return}if(e.z){R.mode=m;vToast(e.n+' : '+e.d);sfx('ui');warUI()}else cdPlay(i,0,0);return}
  if(m.startsWith('t:')){R.mode=m;sfx('ui');warUI();vToast('Touche le bord de l\'île pour envoyer : '+TRP[m.slice(2)].n);return}
  if(m==='undo'){if(!R.scout)return;for(const e of R.en)e.t0=Infinity;warPrepVis();R.mode='troops';sfx('ui');warUI();vToast('Troupes retirées');return}
  if(m==='go'){R.scout=false;warRanges(false);warPrepVis(true);try{lvAtkStart(R)}catch(e){}{const t0=['pk','pr','pb','pm','pz','pf'].find(t=>R.en.some(e=>e.ty===t));if(t0)R.mode='t:'+t0}sfx('boss');vToast('Touche l\'eau au bord de l\'île pour envoyer tes troupes, fais entrer Lumi et pose tes sorts !');warUI();return}
  if(m.startsWith('sp:')){const k=m.slice(3);if(R.used[k]){vToast('Sort déjà utilisé dans cette attaque');return}const t=wspT(k);
    R.mode=m;vToast(WSPD[t])
  }else{R.mode=m;if(m==='hero'){const me=R.en.find(e=>e.hero);vToast(me&&me.t0!==Infinity?'Touche un bâtiment ou un endroit : Lumi y va':'Touche le bord de l\'île pour faire entrer Lumi')}}
  sfx('ui');warUI();
}
function warTap(x,z){
  const R=RS;if(!R||!R.war||R.over)return;const m=R.mode;
  /* while scouting only troops and Lumi can be placed (the spells and cards wait for the attack) */
  if(R.scout){if(m.startsWith('t:')){warDeploy(x,z,m.slice(2));warPrepVis();warUI()}else if(m==='hero'){const me=R.en.find(e=>e.hero);if(me&&me.t0===Infinity){const p=warEdge(x,z);if(!p)return;const [bx,bz]=hx(...p);me.q=p[0];me.r=p[1];me.x=bx;me.z=bz;me.t0=0;raidPuff(bx,bz,0xffd23f,1.2);sfx('evolve');R.mode='troops';warPrepVis();warUI()}}else vToast('Choisis une troupe en bas, puis touche le bord de l\'île');return}
  if(m==='troops'){warDeploy(x,z);return}
  if(m.startsWith('t:')){warDeploy(x,z,m.slice(2));warUI();return}
  if(m.startsWith('cd:')){cdPlay(+m.slice(3),x,z);return}
  if(m==='hero'){const me=R.en.find(e=>e.hero);if(!me||me.dead)return;
    if(me.t0===Infinity){const p=warEdge(x,z);if(!p)return;const [bx,bz]=hx(...p);me.q=p[0];me.r=p[1];me.x=bx;me.z=bz;me.t0=R.t;raidPuff(bx,bz,0xffd23f,1.2);sfx('evolve');warUI();return}
    let best=null,bd=1.6;for(const b of R.bl){if(b.dead)continue;const [bx,bz]=hx(b.q,b.r),d=Math.hypot(bx-x,bz-z);if(d<bd){bd=d;best=b}}
    if(best){me.tgtB=best;me.dest=null;const [bx,bz]=hx(best.q,best.r);raidPuff(bx,bz,0xff4d6d,.7)}else{me.tgtB=null;me.dest={x,z};raidPuff(x,z,0xffd23f,.5)}sfx('ui');return}
  if(m.startsWith('sp:')){const k=m.slice(3),t=wspT(k);R.used[k]=1;R.mode='troops';
    if(t==='dmg'){const dmg=R.F*220;for(const b of R.bl){if(b.dead)continue;const [bx,bz]=hx(b.q,b.r);if(Math.hypot(bx-x,bz-z)<2.2)raidDmgBld(R,b,dmg)}raidPuff(x,z,0xff7a2e,2.6);sfx('boom');shakeV()}
    const inZ=(px,pz)=>Math.hypot(px-x,pz-z)<SPR3;
    if(t==='frz'){let n=0;for(const b of R.bl){if(b.dead||!TOW[b.t])continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz)){b.frzT=R.t+6;n++}}raidPuff(x,z,0x7cf5ff,SPR3);sfx('skill');vToast(n?`${n} tour${n>1?'s':''} gelée${n>1?'s':''} 6 s`:'Aucune tour dans la zone')}
    if(t==='buff'){for(const e of R.en)if(e.on&&!e.dead&&inZ(e.x,e.z)){e.bufT=R.t+8;raidPuff(e.x,e.z,0xffc93c,.8)}raidPuff(x,z,0xffc93c,SPR3);sfx('skill')}
    if(t==='heal'){for(const e of R.en)if(e.on&&!e.dead&&inZ(e.x,e.z)){e.hp=Math.min(e.max,e.hp+e.max*.5);raidPuff(e.x,e.z,0x5fd068,.8)}raidPuff(x,z,0x5fd068,SPR3);sfx('claim')}
    if(t==='jump'){for(const e of R.en)if(e.on&&!e.dead&&inZ(e.x,e.z))e.jumpT=R.t+8;raidPuff(x,z,0xb07cff,SPR3);sfx('skill');R.field=null}
    if(t==='quake'){for(const b of R.bl){if(b.dead||b.t!=='wall')continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz))raidDmgBld(R,b,b.max*.5)}raidPuff(x,z,0x9a7a5a,SPR3);sfx('boom');shakeV();R.field=null}
    warUI()}
}
/* blue flags on the shore where troops wait (a gold ring where Lumi waits); removed when the attack starts */
function warPrepVis(clear){if(!V3)return;if(V3.prepG){freeObj(V3.prepG);V3.prepG=null}if(clear||!RS||!RS.scout)return;
  const T=V3.T,g=new T.Group(),pts=new Map();for(const e of RS.en){if(e.t0===Infinity)continue;const k=e.q+','+e.r;const o=pts.get(k)||{x:e.x,z:e.z,n:0,h:0};if(e.hero)o.h=1;else o.n++;pts.set(k,o)}
  for(const o of pts.values()){model('flag_blue').then(m=>{if(V3.prepG!==g)return;m.position.set(o.x,0,o.z);m.scale.setScalar(1.3);g.add(m)}).catch(()=>{});
    const ring=new T.Mesh(new T.RingGeometry(.35,.55,24),new T.MeshBasicMaterial({color:o.h?0xffd23f:0x7cf5ff,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(o.x,.1,o.z);g.add(ring);}
  V3.prepG=g;V3.scene.add(g)}
function warEdge(x,z){let best=null,bd=Infinity;for(const [q,r] of BORDER){const [hx1,hz1]=hx(q,r),d=Math.hypot(hx1-x,hz1-z);if(d<bd){bd=d;best=[q,r]}}return best}
function warHeroStep(R,e,dt){
  const H=R.hero,bf=R.buffT>R.t||e.bufT>R.t?2:1;e.moving=false;
  if(H&&!H.dead&&Math.hypot(e.x-H.x,e.z-H.z)<1.1){e.atk=null;e.fightH=true;e.ry=Math.atan2(H.x-e.x,H.z-e.z);e.hcd=(e.hcd||0)-dt;if(e.hcd<=0){e.hcd=.6;raidDmgHero(R,e.dps*.6*bf)}return}
  e.fightH=false;let tg=e.tgtB&&!e.tgtB.dead?e.tgtB:null;
  if(!tg&&!e.dest){let bd=Infinity;for(const x of R.bl){if(x.dead||x.t==='wall')continue;const [bx,bz]=hx(x.q,x.r),d=Math.hypot(bx-e.x,bz-e.z);if(d<bd){bd=d;tg=x}}}
  if(tg){const [bx,bz]=hx(tg.q,tg.r),dx=bx-e.x,dz=bz-e.z,d=Math.hypot(dx,dz);e.ry=Math.atan2(dx,dz);
    if(d>1.05){const st=Math.min(d-1,e.sp*2*dt);e.x+=dx/d*st;e.z+=dz/d*st;e.atk=null;e.moving=true}
    else{e.atk=tg;e.cd=(e.cd||0)-dt;if(e.cd<=0){e.cd=.6;raidDmgBld(R,tg,e.dps*.6*bf*(tg.t==='wall'?2:1))}}}
  else if(e.dest){const dx=e.dest.x-e.x,dz=e.dest.z-e.z,d=Math.hypot(dx,dz);e.ry=Math.atan2(dx,dz);e.atk=null;if(d<.1)e.dest=null;else{e.moving=true;const st=Math.min(d,e.sp*2*dt);e.x+=dx/d*st;e.z+=dz/d*st}}
}
function warDeploy(x,z,ty){
  const R=RS;if(!R||!R.war||R.over)return;const left=R.en.filter(e=>e.t0===Infinity&&!e.hero&&(!ty||e.ty===ty));if(!left.length){vToast(ty?'Plus de '+TRP[ty].n.toLowerCase()+' à envoyer':'Toutes tes troupes sont déjà envoyées');return}
  let best=null,bd=Infinity;for(const [q,r] of BORDER){const [hx1,hz1]=hx(q,r),d=Math.hypot(hx1-x,hz1-z);if(d<bd){bd=d;best=[q,r]}}
  if(!best)return;const [bx,bz]=hx(...best);
  /* placed while scouting: they enter one after another once the attack starts */
  const base=R.scout?R.en.filter(e=>!e.hero&&e.t0!==Infinity).length*.15:R.t;
  left.slice(0,ty&&TRP[ty].pl>=3?1:3).forEach((e,i)=>{e.q=best[0];e.r=best[1];e.x=bx;e.z=bz;e.t0=base+i*.35});raidPuff(bx,bz,0x7cf5ff,1);sfx('ui');vib(10);
}
/* ---------- story mode: the villages taken by the Bone King's army, freed one after another ---------- */
const STORY=[
  {n:'Les plaines envahies',d:'L\'armée du Roi d\'os a pris les villages autour de chez toi.',v:['Hameau des Os','Moulin hanté','Ferme des Corbeaux','Pont des Squelettes','Fort du Sergent d\'os']},
  {n:'La forêt des ombres',d:'Sous les grands arbres, les squelettes se cachent et tendent des pièges.',v:['Clairière maudite','Campement des pillards','Tour du guetteur','Village des lianes','Bastion de la Liche verte']},
  {n:'Le désert brûlant',d:'Les oasis sont tombées une à une. Leurs puits sont gardés par des catapultes.',v:['Oasis perdue','Caravane volée','Puits des sables','Cité ensablée','Palais du Roi des sables']},
  {n:'Les glaces éternelles',d:'Le froid a figé les villages du nord, et leurs murailles sont épaisses.',v:['Camp gelé','Port pris par les glaces','Village du blizzard','Citadelle de givre','Forteresse du Roi givré']},
  {n:'Les cryptes',d:'Sous la terre, les morts ne dorment plus. Les remparts y sont doubles.',v:['Cimetière ouvert','Chapelle hantée','Catacombes','Nécropole','Donjon de la Liche']},
  {n:'Le château du Roi d\'os',d:'Le cœur de l\'armée d\'os. Libère-le pour briser le premier général du Roi-Liche.',v:['Avant-poste noir','Remparts d\'os','Cour des ombres','Tour du Roi','Trône du Roi d\'os']},
  /* after the Bone King, his master: the Lich King, whose defeat rekindles the Star (as the prologue tells) */
  {n:'Le volcan des éclats',d:'Le Roi d\'os vaincu, le Roi-Liche envoie ses dernières troupes au volcan, là où les éclats de l\'Étoile ont enflammé la roche.',v:['Coulée de lave','Forge des cendres','Mine d\'éclats','Caldeira','Bastion du Seigneur des braises']},
  {n:'La Citadelle du Néant',d:'La forteresse du Roi-Liche, au-delà du ciel éteint. Bats-le pour rallumer l\'Étoile.',v:['Pont du Néant','Jardins noirs','Bibliothèque interdite','Salle des liches','Trône du Roi-Liche']}];
const STN=STORY.length*5,storyName=i=>STORY[Math.floor(i/5)].v[i%5];
const stGet=()=>{if(!S.story||typeof S.story!=='object')S.story={best:{}};if(!S.story.best)S.story.best={};return S.story};
const stOpen=i=>i===0||(stGet().best[i-1]||0)>=1;
/* each village is drawn the same way every time (seeded), and grows with the stage: castle level, more towers, wall rings */
function storyVillage(i){
  const R2=rng(7919*(i+1)+13),H=i<30?Math.min(15,1+Math.floor(i*14/29)):15,big=i>=15;
  const lv=()=>i>=30?H:Math.max(1,Math.min(H,H-1+Math.floor(R2()*2))),K=t=>BWIRE.indexOf(t);
  const ring=r=>{const o=[];for(let q=-r;q<=r;q++)for(let r2=-r;r2<=r;r2++)if(hdist(q,r2)===r)o.push([q,r2]);return o};
  const shuffle=a=>{for(let k=a.length-1;k>0;k--){const j=Math.floor(R2()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
  const b=[[K('hall'),0,0,H]];
  /* defenses and other buildings, the defenses closest to the castle */
  const def=[];const add=(t,n)=>{for(let k=0;k<n;k++)def.push(t)};
  add('mage',i>=4?Math.min(4,1+Math.floor((i-4)/6)):0);add('cata',i>=10?Math.min(3,1+Math.floor((i-10)/7)):0);
  add('archer',Math.min(8,1+Math.floor(i/3)));add('frost',i>=14?Math.min(3,1+Math.floor((i-14)/8)):0);add('ballista',i>=18?Math.min(2,1+Math.floor((i-18)/10)):0);add('storm',i>=22?Math.min(2,1+Math.floor((i-22)/10)):0);add('trap',i>=6?Math.min(4,1+Math.floor((i-6)/6)):0);
  /* the Lich King's lands: more towers each village */
  if(i>=30){add('mage',2+Math.floor((i-30)/3));add('cata',2+Math.floor((i-30)/4));add('archer',4+Math.floor((i-30)/2));add('trap',2)}
  const fill=shuffle(['home','mine','barracks','market','tavern','forge','windmill','church','well','store','home','mine','camp','lumbermill'].filter(t=>BKEYS.includes(t))).slice(0,Math.min(14,3+Math.floor(i/2)));
  const slots=shuffle(ring(1)).concat(shuffle(ring(3)),big?shuffle(ring(5)):[]);
  for(const t of def.concat(fill)){const p=slots.shift();if(!p)break;b.push([K(t),p[0],p[1],t==='trap'?Math.min(lv(),4):lv()])}
  /* wall rings: a few gaps at first, closed later; a second ring in the late chapters */
  const wl=i>=30?H-1:Math.max(1,H-2);
  if(i>=2){const w=shuffle(ring(2)),gaps=Math.max(0,4-Math.floor(i/4));w.slice(gaps).forEach(([q,r])=>b.push([K('wall'),q,r,wl]))}
  if(big){const w=shuffle(ring(4)),gaps=Math.max(0,6-Math.floor((i-15)/3));w.slice(gaps).forEach(([q,r])=>b.push([K('wall'),q,r,Math.max(1,wl-1)]))}
  return {n:storyName(i),v:2,b,ex:big?2:0,pc:[],h:H,l:5+i*4,st:Math.floor(i/6),f:['guerrier','mage','rodeur'][i%3],story:i};
}
function storyHtml(){const st=stGet();let h=`<div class="vs-h"><div><h3>Mode histoire</h3><span class="lv">${Object.values(st.best).filter(x=>x>0).length} / ${STN} villages libérés</span></div><button class="vx" data-vclose aria-label="Fermer">✕</button></div>
  <p class="note">L'armée du Roi d'os, au service du Roi-Liche, a pris les villages du royaume. Attaque-les avec ton armée (réglée dans « Amis ») pour les libérer, un par un. Chaque village libéré ouvre le suivant.</p>`;
  STORY.forEach((c,ci)=>{const open=stOpen(ci*5);h+=`<div class="stch ${open?'':'off'}"><b>Chapitre ${ci+1} · ${c.n}</b><small>${c.d}</small><div class="stv">${c.v.map((n,k)=>{const i=ci*5+k,o=stOpen(i),bs=st.best[i]||0,H=storyVillage(i).h;
    return `<button class="stn ${o?'':'off'} ${bs?'done':''} ${k===4?'boss':''}" data-story="${i}" ${o?'':'disabled'}><b>${k===4?'Boss · ':''}${n}</b><small>Château ${H} · ${'★'.repeat(bs)}${'☆'.repeat(3-bs)}</small></button>`}).join('')}</div></div>`});
  return h}
function storyAttack(i){if(!stOpen(i)||RS)return;if(!V3){vToast('Le village se charge encore…');return}vSheet='';warStart(storyVillage(i))}
/* daily challenge (1.11): the same village and the same army for everybody today; 3 tries; the best score is sent with the stats
   (no server change) and ranked in the "Défi du jour" tab. Score: stars ×1000 + destruction ×10 + seconds left */
const DJT=3,djDay=()=>dayKey();
function djGet(){if(!S.dj||S.dj.d!==djDay())S.dj={d:djDay(),best:0,n:0};return S.dj}
function djSeed(){let h=0;for(const c of djDay())h=(h*31+c.charCodeAt(0))>>>0;return h}
function djVillage(){const i=12+djSeed()%22,o=storyVillage(i);delete o.story;return Object.assign(o,{n:'Défi du jour',dj:1})}
function djArmy(){const sd=djSeed(),a={pk:14+sd%7,pr:6+(sd>>3)%6,pb:4+(sd>>6)%5,pm:(sd>>9)%4},tys=[];for(const k of ['pk','pb','pr','pm'])for(let i=0;i<(a[k]||0);i++)tys.push(k);return {tys,F:1.35**8,a}}
function djHtml(){const g=djGet();return `<div class="djbox"><div><b>Défi du jour</b><small>Même village et même armée pour tous · ${Math.max(0,DJT-g.n)} essai${DJT-g.n>1?'s':''} restant${DJT-g.n>1?'s':''}${g.best?` · ton record : ${g.best}`:''}</small></div><button class="claim" data-djgo ${g.n>=DJT?'disabled':''}>Jouer</button></div>`}
function djStart(){const g=djGet();if(g.n>=DJT){vToast('Plus d\'essai aujourd\'hui : reviens demain');return}if(RS||!V3){vToast('Le village se charge encore…');return}g.n++;dirty=true;vSheet='';warStart(djVillage())}
function djEnd(R){warRanges(false);const cnt=R.bl.filter(x=>x.t!=='wall'),dest=cnt.filter(x=>x.dead).length,pct=Math.round(dest/Math.max(1,cnt.length)*100),hall=R.bl.find(x=>x.t==='hall');
  const stars=(hall&&hall.dead?1:0)+(pct>=50?1:0)+(pct>=100?1:0),score=stars*1000+pct*10+Math.max(0,Math.round(R.T-R.t)),g=djGet(),rec=score>g.best;if(rec)g.best=score;
  endFx(stars>=1,rec?'Nouveau record du jour !':'Défi terminé',stars);
  setTimeout(()=>{raidCleanVis();S.vil=WAR.saved;WAR=null;RS=null;vGrid();vBuildBg();syncV3();save();vSheet='';vRender();if(S.acct)onlUpload(true).catch(()=>{});
    const sv=[0,1,2].map(k=>`<span class="rs ${k<stars?'on':''}">★</span>`).join('');
    showModal(`<h2>Défi du jour</h2><div class="rstars">${sv}</div><p><b>${pct} %</b> détruit · score <b>${score}</b>${rec?' (record !)':''}</p><p class="note">Meilleur score aujourd'hui : ${g.best} · essais restants : ${Math.max(0,DJT-g.n)}. Compare-toi dans Amis &gt; Classement &gt; Défi du jour.</p><button class="big" data-close>D'accord</button>`)},1400)}
function storyEnd(R){warRanges(false);
  const o=WAR.o,i=o.story,st=stGet(),cnt=R.bl.filter(x=>x.t!=='wall'),dest=cnt.filter(x=>x.dead).length,pct=Math.round(dest/Math.max(1,cnt.length)*100),hall=R.bl.find(x=>x.t==='hall');
  const stars=(hall&&hall.dead?1:0)+(pct>=50?1:0)+(pct>=100?1:0),old=st.best[i]||0,nw=Math.max(0,stars-old);if(stars>=1){wfAdd(2);wkAdd('a',1)}
  /* rewards: each star is paid once; replays give a little stone */
  const per=Math.round(60*1.22**i*(wevOn('story')?2:1)),stn=nw*per+(stars?Math.round(per*.15*stars):0),strs=3*nw;let pk='';
  if(stars>old){st.best[i]=stars;seaAdd(5*(stars-old))}
  if(!old&&stars&&i%5===4){if(i>=10){S.epacks=(S.epacks||0)+1;pk='Paquet épique'}else{S.packs=(S.packs||0)+1;pk='Paquet de cartes'}}
  const fin=!old&&stars&&i===STN-1;if(fin){S.epacks=(S.epacks||0)+3;S.stars+=100;st.done=Date.now()}
  S.stone=(S.stone||0)+stn;S.stars+=strs;
  endFx(stars>=1,stars?(old?'Village repris !':'Village libéré !'):'Attaque repoussée…',stars);
  setTimeout(()=>{raidCleanVis();S.vil=WAR.saved;WAR=null;RS=null;vGrid();vBuildBg();syncV3();save();vSheet='story';vRender();
    const sv=[0,1,2].map(k=>`<span class="rs ${k<stars?'on':''}">★</span>`).join(''),next=i+1<STN&&stars&&!old?storyName(i+1):'';
    showModal(`<h2>${stars?(old?'Village repris !':'Village libéré !'):'Attaque repoussée…'}</h2><div class="rstars">${sv}</div><p><b>${o.n}</b> : <b>${pct} %</b> détruit.</p>${cuHtml(R)}
      <div class="chips" style="justify-content:center;margin:8px 0">${stn?`<span>${STONE}+${fmt(stn)}</span>`:''}${strs?`<span>${STAR}+${strs}</span>`:''}${pk?`<span>${pk}</span>`:''}</div>
      ${fin?`<h3 style="margin:10px 0 4px">L'Étoile brille de nouveau !</h3><p class="plx">Le Roi-Liche est tombé. Sa citadelle s'effondre et, au-dessus du royaume, l'Étoile se rallume. Lumi rentre au village, acclamé par tous… mais au loin, d'autres éclats brillent encore.</p><div class="chips" style="justify-content:center;margin:8px 0"><span>${mpk(1)}3 paquets épiques</span><span>${STAR}+100</span></div>`:''}${next?`<p class="note">Nouveau village à libérer : <b>${next}</b>.</p>`:stars<3?`<p class="note">Reviens avec une armée plus forte pour gagner ${3-stars} étoile${3-stars>1?'s':''} de plus.</p>`:''}<button class="big" data-close>D'accord</button>`)},1400)}
function warEnd(R){if(WAR&&WAR.o.dj){djEnd(R);return}if(WAR&&WAR.o.story!==undefined){storyEnd(R);return}warRanges(false);
  const online=!!(WAR&&WAR.o.onlineId);
  const cnt=R.bl.filter(x=>x.t!=='wall'),dest=cnt.filter(x=>x.dead).length,pct=Math.round(dest/Math.max(1,cnt.length)*100),hall=R.bl.find(x=>x.t==='hall');
  const stars=(hall&&hall.dead?1:0)+(pct>=50?1:0)+(pct>=100?1:0),n=WAR.foe;if(stars>=1){wfAdd(2);wkAdd('a',1)}try{lvAtkEnd(R,stars,pct)}catch(e){}
  if(!S.war)S.war={};if(!S.warRes)S.warRes={};const w=S.war[n]||{};w.me={s:stars,p:pct};S.war[n]=w;S.warRes[n]={s:stars,p:pct};
  const stn=stars*Math.round(40+25*Math.max(1,WAR.o.h||1));S.stone=(S.stone||0)+stn;
  {const k=WAR.o.onlineId&&wevOn('online')?2:1;S.stars+=stars*2*k;S.dust=(S.dust||0)+20*stars*k}if(stars>=1&&WAR.o.onlineId){S.stats.onlWins=(S.stats.onlWins||0)+1;seaAdd(4+3*stars)}
  if(WAR.o.onlineId&&S.acct){const base={p_id:S.acct.id,p_secret:S.acct.secret,p_defender:WAR.o.onlineId,p_stars:stars,p_pct:pct};
    /* the stricter check (army size against the saved castle, fight length, daily limit) once the server has v2.0; the older one otherwise */
    sbRpc('record_attack2',Object.assign({p_army:armyUsed(armyGet()),p_secs:Math.round(R.t||0)},base)).catch(e=>{if(/record_attack2|function|schema|not find|404/i.test(String(e.message)))return sbRpc('record_attack',base);throw e})
      .then(()=>onlRefresh(true)).catch(e=>vToast('Résultat non envoyé : '+e.message))}
  endFx(stars>=1,stars>=1?'Victoire !':'Défaite…',stars);
  setTimeout(()=>{raidCleanVis();S.vil=WAR.saved;WAR=null;RS=null;vGrid();vBuildBg();syncV3();save();vRender();
    const sv=[0,1,2].map(i=>`<span class="rs ${i<stars?'on':''}">★</span>`).join('');
    showModal(`<h2>${stars?'Attaque réussie !':'Attaque repoussée…'}</h2><div class="rstars">${sv}</div><p>Village de <b>${n}</b> : <b>${pct} %</b> détruit.</p>${cuHtml(R)}
      <div class="chips" style="justify-content:center;margin:8px 0">${stn?`<span>${STONE}+${fmt(stn)}</span>`:''}<span>${STAR}+${stars*2}</span><span>+${20*stars} poussière</span></div>
      ${online?`<p class="note">Ton attaque est enregistrée : ${n} la verra en ouvrant le jeu et pourra riposter.</p>`:`${warMatch(n)}<p class="note">Envoie maintenant ton code à ${n} (bouton « Partager mon village ») : il pourra t'attaquer à son tour, et le jeu comparera vos résultats.</p>`}<button class="big" data-close>D'accord</button>`)},1400);
}
function warMatch(n){const w=S.war&&S.war[n];if(!w||!w.me||!w.them)return w&&w.me?`<p class="note">En attente de l'attaque de ${n} sur ton village.</p>`:'';
  const a=w.me,b=w.them,win=a.s>b.s||(a.s===b.s&&a.p>b.p),eq=a.s===b.s&&a.p===b.p;
  if(win&&w.paid!==JSON.stringify([a,b])){w.paid=JSON.stringify([a,b]);S.packs=(S.packs||0)+1;toast('Guerre gagnée : +1 paquet','')}
  return `<p class="wmatch ${win?'w':eq?'':'l'}">Toi ${a.s}★ ${a.p} % · ${n} ${b.s}★ ${b.p} % → <b>${eq?'Égalité':win?'Tu gagnes la guerre !':n+' gagne la guerre'}</b></p>`}
/* ---------- online accounts (Supabase): players list, attacks without codes ---------- */
const SB='https://iilyaburazauktqtxbim.supabase.co',SBK='sb_publishable_9g0Cwyrqr1enU96KbSCjdw_GluLyII7';
async function sbq(path,opt={}){const r=await fetch(SB+path,Object.assign({headers:{apikey:SBK,'Content-Type':'application/json'}},opt));const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}if(!r.ok)throw new Error((j&&j.message)||('HTTP '+r.status));return j}
const sbRpc=(fn,args)=>sbq('/rest/v1/rpc/'+fn,{method:'POST',body:JSON.stringify(args)});
let ONL={players:null,atk:null,err:null,busy:false,t:0,lastUp:0,v15:false,clans:[],sent:[],lb:'z'};
const weekId=()=>Math.floor((Date.now()/864e5+3)/7);
function wkBoss(){if(!S.wkb||S.wkb.w!==weekId())S.wkb={w:weekId(),n:0};S.wkb.n++}
/* weekly counters, sent with the stats: they feed the clan quests and the weekly infinite ranking (no server change needed) */
function wkc(){if(!S.wkc||S.wkc.w!==weekId())S.wkc={w:weekId(),d:0,r:0,i:0,a:0};return S.wkc}
function wkAdd(k,n,max){const c=wkc();c[k]=max?Math.max(c[k]||0,n):(c[k]||0)+n;dirty=true}
const myStats=()=>{const c=wkc(),dj=S.dj&&S.dj.d===dayKey()?S.dj.best:0;return {dj,dd:dayKey(),z:S.stats.zmax||S.maxZone,d:S.def.cleared||0,inf:(S.def.rec&&S.def.rec.inf)||0,lvl:S.lvl,w:weekId(),wb:S.wkb&&S.wkb.w===weekId()?S.wkb.n:0,wd:c.d,wr:c.r,wi:c.i,wa:c.a,ws:c.s||0}};
/* clan quests: one more goal each week, after the 300 bosses */
const CQ=[{k:'wd',n:'défenses gagnées',g:60},{k:'wr',n:'raids de squelettes repoussés',g:25},{k:'wi',n:'paliers en mode infini (meilleur de chacun)',g:40},{k:'wa',n:'attaques gagnées (histoire et en ligne)',g:30}];
const cqNow=()=>CQ[((weekId()%CQ.length)+CQ.length)%CQ.length];
function myVillageObj(){const b=S.vil.b.filter(x=>!isDeco(x.t)&&x.l>0).map(x=>[BWIRE.indexOf(x.t),x.q,x.r,x.l]);return{v:2,n:S.acct?S.acct.name:(S.pname||'Lumi'),b,ex:S.vil.ex||0,pc:S.vil.pc||[],f:curForm(),l:S.lvl,st:stage(),h:hallL()}}
async function onlRegister(name){
  name=(name||'').trim().slice(0,16);if(name.length<2){vToast('Pseudo trop court (2 lettres minimum)');return}
  const sec=Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,'0')).join('');
  try{ONL.busy=true;vRender();const id=await sbRpc('register_player',{p_name:name,p_secret:sec});S.acct={id,secret:sec,name,seen:new Date().toISOString()};S.pname=name;save();await onlUpload(true);cloudBackup(true);vToast('Compte créé : bienvenue '+name+' !');sfx('evolve');setTimeout(()=>showModal(`<h2>Compte créé !</h2><p>Ta partie est maintenant sauvegardée en ligne automatiquement.</p><p>Note ton <b>code de récupération</b> pour retrouver ta partie sur un autre téléphone (Réglages → Sauvegarde) :</p><div class="rcode">${fmtCode(sec)}</div><button class="vb2" data-ccopy>Copier le code</button><button class="big" data-close style="margin-top:10px">C'est noté</button>`),400);await onlRefresh(true)}
  catch(e){vToast(/duplicate|unique/i.test(e.message)?'Ce pseudo est déjà pris':'Connexion impossible : '+e.message);sfx('miss')}
  finally{ONL.busy=false;vRender()}
}
async function onlUpload(force){
  if(!S.acct||WAR||(RS&&RS.war)||VED)return;if(!force&&Date.now()-ONL.lastUp<60000)return;ONL.lastUp=Date.now();
  try{await sbRpc('save_village',{p_id:S.acct.id,p_secret:S.acct.secret,p_village:myVillageObj(),p_power:Math.max(0,Math.round(duelPow()))})}catch(e){ONL.err=e.message}
  if(ONL.v15)try{await sbRpc('save_stats',{p_id:S.acct.id,p_secret:S.acct.secret,p_stats:myStats()})}catch(e){}
}
async function onlRefresh(force,manual){try{lvMine()}catch(e){}
  if(ONL.busy&&!force)return;if(!force&&Date.now()-ONL.t<20000)return;if(ONL.loading)return;ONL.t=Date.now();ONL.loading=true;if($('vill').classList.contains('on'))vRender();
  try{const at=sbq('/rest/v1/attacks?select=attacker,defender,stars,pct,created_at&order=created_at.desc&limit=300');let pl;
    /* the 1.5 server update adds stats, clans and gifts; without it the older list still works */
    try{pl=await sbq('/rest/v1/public_players?select=id,name,power,updated_at,stats,clan&order=power.desc&limit=100');ONL.v15=true}catch(e){ONL.v15=false;pl=await sbq('/rest/v1/public_players?select=id,name,power,updated_at&order=power.desc&limit=50')}
    ONL.players=pl;ONL.atk=await at;ONL.err=null;try{onlDefCheck()}catch(e){console.error(e)}
    if(ONL.v15&&S.acct){{const me=pl.find(p=>p.id===S.acct.id);if(me&&me.clan)await cbLoad(me.clan)}const [cl,sent]=await Promise.all([sbq('/rest/v1/clans?select=id,name').catch(()=>[]),sbRpc('sent_gifts_today',{p_id:S.acct.id}).catch(()=>[])]);ONL.clans=cl||[];ONL.sent=(sent||[]).map(x=>typeof x==='string'?x:x.sent_gifts_today||Object.values(x)[0]);
      onlUpload(true);
      const got=await sbRpc('claim_gifts',{p_id:S.acct.id,p_secret:S.acct.secret}).catch(()=>[]);
      if(got&&got.length){S.stars+=5*got.length;const el=biome(S.maxZone).el;S.ess[el]+=3*got.length;S.stats.essG+=3*got.length;dirty=true;save();
        showModal(`<h2>Cadeaux reçus !</h2><p>${got.map(g=>String(g.sender_name||'Un ami').replace(/</g,'')).join(', ')} ${got.length>1?'t\'ont':'t\'a'} envoyé un cadeau.</p><div class="chips" style="justify-content:center;margin:8px 0"><span>${STAR}+${5*got.length}</span><span>${elIcon(el)}+${3*got.length}</span></div><button class="big" data-close>Merci !</button>`)}}}
  catch(e){ONL.err=e.message}
  ONL.loading=false;if(manual)vToast(ONL.err?'Connexion impossible':'Liste des joueurs à jour');
  if($('vill').classList.contains('on'))vRender();
}
const pName=id=>{const p=ONL.players&&ONL.players.find(x=>x.id===id);return p?p.name:'?'};
function onlNews(){
  if(!S.acct||!ONL.atk)return;const seen=S.acct.seen||'';const mine=ONL.atk.filter(a=>a.defender===S.acct.id&&a.created_at>seen);
  if(!mine.length)return;S.acct.seen=mine[0].created_at;save();
  showModal(`<h2>Ton village a été attaqué !</h2>${mine.slice(0,5).map(a=>`<p><b>${pName(a.attacker).replace(/</g,'')}</b> : ${a.stars}★, ${a.pct} % détruit</p>`).join('')}<p class="note">Va au village, bouton « Amis », pour riposter.</p><button class="big" data-close>Riposter plus tard</button>`);
}
function onlMatch(oid){
  const me=S.acct.id,a=ONL.atk||[],mine=a.find(x=>x.attacker===me&&x.defender===oid),their=a.find(x=>x.attacker===oid&&x.defender===me);
  if(!mine&&!their)return '';
  const f=x=>x?`${x.stars}★ ${x.pct} %`:'—';let res='';
  if(mine&&their){const w=mine.stars>their.stars||(mine.stars===their.stars&&mine.pct>their.pct),eq=mine.stars===their.stars&&mine.pct===their.pct;res=` → <b>${eq?'Égalité':w?'Tu mènes':'Il mène'}</b>`}
  return `<small>Toi ${f(mine)} · Lui ${f(their)}${res}</small>`;
}
async function onlAttack(id){
  try{vToast('Chargement du village…');const r=await sbq('/rest/v1/public_players?id=eq.'+id+'&select=id,name,village');const p=r&&r[0];
    if(!p||!p.village||!Array.isArray(p.village.b)||!p.village.b.length){vToast('Ce joueur n\'a pas encore de village');return}
    const o=Object.assign({},p.village,{n:p.name,v:2});if(!FORMS[o.f])o.f='egg';o.onlineId=p.id;warStart(o)}
  catch(e){vToast('Connexion impossible : '+e.message)}
}

/* ---------- clan boss: a shared boss each week, its HP are kept on the server ---------- */
let CB={row:null,err:null};
async function cbLoad(clan){try{const r=await sbq(`/rest/v1/clan_boss?clan=eq.${clan}&week=eq.${weekId()}&select=hp,max`);CB.row=r&&r[0]||null;CB.err=null}catch(e){CB.err=e.message}}
function cbHtml(clan,n){const r=CB.row,max=r?r.max:150*Math.max(1,n),hp=r?r.hp:max,dead=hp<=0,got=S.cbW===weekId(),d=S.cbD&&S.cbD.day===dayKey()?S.cbD.n:0;
  return `<div class="mis ${dead&&!got?'done':''}"><h3>Boss du clan : le Colosse d'os</h3><div class="bar"><i style="width:${Math.max(0,hp/max*100)}%;background:#ef3b4a"></i></div>
  <div class="ft"><span>${Math.ceil(hp)} / ${max} PV</span>${dead?(got?'<span>Vaincu ✓</span>':'<button class="claim" data-cbclaim>Récompense</button>'):`<button class="claim" data-cbgo ${d>=3||CH?'disabled':''}>Attaquer (${3-d}/3)</button>`}</div>
  <p class="note" style="margin:4px 0 0">Tous les membres frappent le même boss pendant la semaine : 30 secondes par attaque, 3 attaques par jour. Vaincu, il donne à chacun un paquet épique et 25 étoiles.</p></div>`}
function cbStart(){if(CH||!S.acct)return;const d=S.cbD&&S.cbD.day===dayKey()?S.cbD.n:0;if(d>=3)return;
  closeVillage();const c={k:'cb',cb:1,n:'Boss du clan',need:1,T:30,boss:true,hpM:8};const z=Math.max(5,Math.floor(S.maxZone/5)*5);
  CH={c,z,prev:S.zone,prevAuto:S.auto,kills:0,t:c.T,cbg:1};S.auto=false;S.zone=z;S.kills=0;applyBiome();spawn();$('chbar').classList.add('on');sfx('boss');toast('Le Colosse d\'os arrive : frappe-le 30 secondes !','');full=true}
async function cbEnd(){const f=M&&M.max?Math.max(0,Math.min(1,1-Math.max(0,M.hp)/M.max)):1,pts=Math.round(f*100)/10;
  S.zone=CH.prev;S.auto=CH.prevAuto;S.kills=0;CH=null;$('chbar').classList.remove('on');applyBiome();spawn();
  if(!S.cbD||S.cbD.day!==dayKey())S.cbD={day:dayKey(),n:0};S.cbD.n++;const g=goldOf(Math.max(1,S.maxZone))*goldMult()*20;S.gold+=g;S.stats.earned+=g;save();
  let msg='';try{const left=await sbRpc('hit_clan_boss',{p_id:S.acct.id,p_secret:S.acct.secret,p_dmg:pts});msg=left<=0?'Le Colosse d\'os est vaincu ! Récupère ta récompense dans le clan.':`Il lui reste ${Math.ceil(left)} PV.`}
  catch(e){msg=/trop tôt/.test(e.message)?'Attaque trop rapprochée : réessaie dans 10 minutes.':/aujourd/.test(e.message)?'Plus d\'attaque aujourd\'hui.':'Le serveur n\'a pas pu enregistrer le coup.'}
  showModal(`<h2>Attaque terminée</h2><p>Tu as infligé <b>${pts}</b> points au boss du clan.<br>${msg}</p><div class="chips" style="justify-content:center;margin:8px 0"><span>${COIN}+${fmt(g)}</span></div><button class="big" data-close>Continuer</button>`);sfx('claim');full=true}
/* ---------- notifications while the game is in the background (the page must stay open) ---------- */
let NTF=[];
function notifPlan(){NTF.forEach(clearTimeout);NTF=[];if(!S.opt.notif||!('Notification' in window)||Notification.permission!=='granted')return;
  const say=(t,b)=>{if(!document.hidden)return;navigator.serviceWorker&&navigator.serviceWorker.ready.then(r=>r.showNotification(t,{body:b,icon:'icon-192.png',tag:'ph-'+t})).catch(()=>{try{new Notification(t,{body:b,icon:'icon-192.png'})}catch(e){}})};
  const now=Date.now(),at=(ms,t,b)=>{if(ms>0&&ms<2**31)NTF.push(setTimeout(()=>say(t,b),ms))};
  S.vil&&S.vil.b.filter(b=>b.bt).forEach(b=>at(b.bt-now,'Construction terminée',`${BLD[b.t].n} niveau ${b.nl} est prêt !`));
  const R=S.vil&&S.vil.raid;if(R&&R.next&&!raidDone())at(R.next-now,'Les squelettes attaquent !','Un raid arrive sur ton village.');
  if(isXmas())at(new Date(new Date().setHours(24,0,5,0))-now,'Calendrier de l\'Avent','Une nouvelle case t\'attend.');
  if(S.labR&&S.labR.end)at(S.labR.end-now,'Recherche terminée',`${TRP[S.labR.k]?TRP[S.labR.k].n:'Ta troupe'} passe au niveau ${S.labR.to} !`);
  /* the first quarry to fill up, the end of the shield, and the next daily chest */
  if(S.vil){const t=S.vil.b.filter(b=>b.t==='mine'&&!b.bt&&!b.dmg&&b.l>0).map(b=>Math.max(0,(mineCap(b.l)-(b.st||0))/mineRate(b.l)*1000)).sort((a,b)=>a-b)[0];if(t>60000)at(t,'Carrière pleine','Une de tes carrières est pleine : récolte la pierre avant qu\'elle ne s\'arrête.')}
  if(S.shield&&S.shield>now)at(S.shield-now,'Bouclier terminé','Ton village n\'est plus protégé : les attaques peuvent de nouveau te faire perdre de la pierre.');
  if(S.dch&&S.dch.last===dayKey())at(new Date(new Date().setHours(24,0,10,0))-now,'Coffre du jour','Ton coffre du jour est prêt : garde ta série !');
  if(S.exp&&S.exp.t1>now)at(S.exp.t1-now,'Expédition terminée','Tes compagnons sont rentrés avec leur butin.');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)notifPlan();else{NTF.forEach(clearTimeout);NTF=[]}});
function lbHtml(){
  if(!ONL.v15)return '';const k=ONL.lb,ws=Date.now()-((Date.now()/864e5+3)%7)*864e5,ps=ONL.players||[];
  const val=p=>k==='j'?((p.stats||{}).dd===dayKey()?(p.stats.dj||0):0):k==='i'?((p.stats||{}).w===weekId()?(p.stats.wi||0):0):k==='s'?((p.stats||{}).w===weekId()?(p.stats.ws||0):0):k==='w'?(ONL.atk||[]).filter(a=>a.attacker===p.id&&Date.parse(a.created_at)>=ws).reduce((t,a)=>t+a.stars,0):k==='d'?((p.stats||{}).d||0):((p.stats||{}).z||0);
  const rows=ps.map(p=>({p,v:val(p)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,10);
  return `<h4 style="margin:10px 0 4px">Classement</h4><div class="seg lbseg">${[['z','Zone max'],['d','Défense'],['j','Défi du jour'],['i','Infini (semaine)'],['s','Siège (semaine)'],['w','Étoiles de guerre (semaine)']].map(([q,n])=>`<button class="${k===q?'on':''}" data-olb="${q}">${n}</button>`).join('')}</div>
    ${rows.length?rows.map((x,i)=>`<div class="wrow ${x.p.id===S.acct.id?'me':''}"><b>${i+1}. ${x.p.name.replace(/</g,'')}</b><span>${x.v}</span></div>`).join(''):'<p class="note">Pas encore de scores ici.</p>'}`;
}
function clanHtml(){
  if(!ONL.v15)return '<p class="note">Classement, cadeaux et clans arrivent dès que le serveur est mis à jour.</p>';
  const me=(ONL.players||[]).find(p=>p.id===S.acct.id),cid=me&&me.clan,ps=ONL.players||[];
  if(cid){const c=ONL.clans.find(x=>x.id===cid)||{name:'Mon clan'},mem=ps.filter(p=>p.clan===cid),tot=mem.reduce((t,p)=>t+((p.stats||{}).w===weekId()?(p.stats.wb||0):0),0),goal=300,done=tot>=goal,got=S.clanW===weekId();
    return `<h4 style="margin:10px 0 4px">Clan ${c.name.replace(/</g,'')}</h4><p class="note" style="margin:0 0 4px">${mem.map(p=>{const on=Date.now()-Date.parse(p.updated_at||0)<6e5;return `${on?'<i class="ondot" title="en ligne"></i>':''}${p.name.replace(/</g,'')}`}).join(', ')}</p>${lcHtml()}
      <div class="mis ${done&&!got?'done':''}"><h3>Objectif de la semaine : ${goal} boss ensemble</h3><div class="bar"><i style="width:${Math.min(100,tot/goal*100)}%"></i></div>
      <div class="ft"><span>${tot} / ${goal}</span>${done&&!got?'<button class="claim" data-oclanw>Récupérer (paquet épique)</button>':got?'<span>Récompense prise</span>':''}</div></div>
      ${(()=>{const q=cqNow(),t2=mem.reduce((t,p)=>t+((p.stats||{}).w===weekId()?(p.stats[q.k]||0):0),0),g2=q.g*Math.max(1,Math.ceil(mem.length/3)),d2=t2>=g2,got2=S.clanQ===weekId();return `<div class="mis ${d2&&!got2?'done':''}"><h3>Quête de clan : ${g2} ${q.n}</h3><div class="bar"><i style="width:${Math.min(100,t2/g2*100)}%"></i></div><div class="ft"><span>${t2} / ${g2}</span>${d2&&!got2?'<button class="claim" data-oclanq>Récupérer (pierre + étoiles)</button>':got2?'<span>Récompense prise</span>':''}</div></div>`})()}
      ${cbHtml(cid,mem.length)}<button class="vb2" data-oleave>Quitter le clan</button>`}
  const cnt=id=>ps.filter(p=>p.clan===id).length;
  return `<h4 style="margin:10px 0 4px">Clans (5 joueurs maximum)</h4>${ONL.clans.map(c=>`<div class="wrow"><b>${c.name.replace(/</g,'')}</b><span>${cnt(c.id)} / 5</span><button class="claim" data-ojoin="${c.id}" ${cnt(c.id)>=5?'disabled':''}>Rejoindre</button></div>`).join('')}
    <label>Créer un clan <input id="clanname" maxlength="20" placeholder="Nom du clan"></label><button class="vb2" data-oclan>Créer</button>`;
}
async function onlCall(fn,args,ok){try{await sbRpc(fn,Object.assign({p_id:S.acct.id,p_secret:S.acct.secret},args));if(ok)vToast(ok);sfx('claim');await onlRefresh(true)}catch(e){vToast(/complet/.test(e.message)?'Ce clan est complet':/unique|duplicate/.test(e.message)?'Ce nom est déjà pris':'Impossible : '+e.message);sfx('miss')}}
/* matchmaking: no list of everyone; a random opponent among the players whose power is closest to yours, and « Suivant » for another one */
function matchPick(pl){const me=(ONL.players||[]).find(x=>S.acct&&x.id===S.acct.id),mp=me?me.power:0;
  const c=pl.filter(p=>p.id!==ONL.mLast).map(p=>[p,Math.abs((p.power||0)-mp)+Math.random()*3]).sort((a,b)=>a[1]-b[1]).slice(0,5);
  if(!c.length)return pl[0];return c[Math.floor(Math.random()*c.length)][0]}
function matchHtml(pl){const p=ONL.match&&pl.find(x=>x.id===ONL.match);
  if(!p)return `<div class="wmatch"><b>Trouver un adversaire</b><small>Le jeu cherche au hasard un joueur de ta force.</small><button class="big" data-osearch>Chercher un adversaire</button></div>`;
  const me=pl.length&&(ONL.players||[]).find(x=>S.acct&&x.id===S.acct.id);
  return `<div class="wmatch"><b>Adversaire trouvé</b><div class="wrow"><b>${p.name.replace(/</g,'')}</b><span>Puissance ${p.power}${me?` (toi : ${me.power})`:''}</span>${onlMatch(p.id)}</div>
    <div class="drow"><button class="claim" data-oatk="${p.id}">Attaquer</button><button class="vb2" data-osearch>Suivant</button>${ONL.v15?`<button class="vb2" data-ogift="${p.id}" ${ONL.sent.includes(p.id)?'disabled':''}>${ONL.sent.includes(p.id)?'Envoyé':'Cadeau'}</button>`:''}</div></div>`}
function onlHtml(){
  if(!S.acct)return `<div class="duelb"><b>Mode en ligne</b>${canGoogle()?`<div class="vglog">${googleBtn()}<small>ou crée un compte avec un simple pseudo :</small></div>`:''}<p class="note" style="margin:0">Crée ton compte (juste un pseudo) pour voir les villages de tes amis et les attaquer sans échanger de code.</p>
    <label>Ton pseudo <input id="pname" maxlength="16" value="${(S.pname||'').replace(/"/g,'')}" placeholder="2 à 16 lettres"></label><button class="big" data-oreg ${ONL.busy?'disabled':''}>Créer mon compte</button></div>`;
  const pl=(ONL.players||[]).filter(x=>x.id!==S.acct.id);
  return `<div class="duelb"><div class="drow"><span>Connecté : <b>${S.acct.name.replace(/</g,'')}</b></span><button class="vb2" data-orefresh ${ONL.loading?'disabled':''}>${ONL.loading?'<span class="spin"></span>Actualisation…':'Actualiser'}</button></div>
    ${ONL.err?`<p class="note">Connexion impossible pour l'instant (${String(ONL.err).replace(/</g,'')}).</p>`:''}
    ${ONL.players===null?'<p class="note">Chargement des joueurs…</p>':pl.length?matchHtml(pl):'<p class="note">Aucun autre joueur pour l\'instant : invite tes amis à créer leur compte !</p>'}
    ${(ONL.atk||[]).filter(a=>a.defender===S.acct.id).slice(0,3).map(a=>`<div class="wrow"><span>${pName(a.attacker).replace(/</g,'')} t'a attaqué : ${a.stars}★ ${a.pct} %</span><button class="claim" data-oatk="${a.attacker}">Revanche</button></div>`).join('')}
    ${ONL.showLb?lbHtml()+'<button class="vb2" data-olbhide>Masquer le classement</button>':'<button class="vb2" data-olbshow style="margin-top:6px">Voir le classement</button>'}${clanHtml()}</div>`;
}
/* laboratory: troop levels, one research at a time, no worker needed. Each level: +25 % life and damage; the artificer breaks walls faster */
const tLvl=k=>Math.max(1,(S.tlv&&S.tlv[k])||1);
const labMax=()=>1+sumL('lab');const labMaxAll=()=>99;
const labCost=(k,l)=>Math.ceil(200*(TRP[k]?TRP[k].pl:1)*1.7**(l-1));
const labTime=l=>Math.min(8*3600,900*2**(l-1));
function labTick(){if(S.labR&&Date.now()>=S.labR.end){if(!S.tlv)S.tlv={};S.tlv[S.labR.k]=S.labR.to;const k=S.labR.k;S.labR=null;try{if(V3){syncWorkers();vBubbles()}}catch(e){}try{vToast(`Recherche terminée : ${TRP[k].n} niveau ${tLvl(k)}`)}catch(e){}sfx('evolve');dirty=true}}
function labHtml(){const R=S.labR;tutoOnce('lab',...TUTO.lab);
  return `<div class="army"><b>Recherches (niveau max ${labMax()})</b><small>Une recherche à la fois. Chaque niveau ajoute 25 % de la force de base (vie et dégâts) ; l'artificier casse aussi les remparts plus vite. Améliore le laboratoire pour débloquer les niveaux suivants.</small>
  ${R?`<p class="note">En cours : <b>${TRP[R.k].n} → niveau ${R.to}</b> · <span class="vtmL">${fmtT((R.end-Date.now())/1000)}</span> <button class="vb2" data-labskip>Finir (${Math.max(2,Math.ceil((R.end-Date.now())/120000))} ★)</button></p>`:''}
  ${Object.entries(TRP).map(([k,T])=>{const l=tLvl(k),lk=T.need&&!T.need(),mx=l>=labMax(),c=labCost(k,l+1),a=trpSt(k,l),b=trpSt(k,l+1);return `<div class="arow ${lk?'off':''}"><span><b>${T.n} · niv ${l}</b> <small>${lk?'Il faut : '+T.how:`${T.d}<br>Maintenant : ${fmt(a.hp)} PV · ${fmt(a.dps)} dégâts/s${k==='pz'?` · remparts ×${5+3*(l-1)}`:''}<br>${mx?(l>=labMaxAll()?'Niveau maximum':`Niveau ${l+1} : il faut améliorer le laboratoire`):`<b class="lnext">Niveau ${l+1}</b> : ${fmt(b.hp)} PV (+${fmt(b.hp-a.hp)}) · ${fmt(b.dps)} dégâts/s (+${fmt(b.dps-a.dps)})${k==='pz'?` · remparts ×${5+3*l}`:''} · ${fmtT(labTime(l+1))}`}`}</small></span>${lk||mx||R?'':`<button class="buy" data-lab="${k}" ${S.stone<c?'disabled':''}><small>Rechercher</small><span>${STONE}${fmt(c)}</span></button>`}</div>`}).join('')}</div>`}
function armyHtml(){const a=armyGet(),cap=armyCap(),u=armyUsed(a);
  return `<div class="army"><b>Mon armée d'attaque : ${u} / ${cap} places</b><small>Places : camps d'entraînement (+2 par niveau) et caserne (+1 par niveau), jusqu'à ${armyMax()} places avec ton château niveau ${hallL()}${cap>=armyMax()?' (maximum atteint : améliore le château pour aller plus loin)':''}. Le laboratoire rend chaque troupe plus forte ; les cartes Alliés de ton deck aussi.</small>
  ${Object.entries(TRP).map(([k,T])=>{const lk=T.need&&!T.need();const st=trpSt(k,tLvl(k));return `<div class="arow ${lk?'off':''}"><span><b>${T.n}${lk?'':' · niv '+tLvl(k)}</b> <small>${T.pl} place${T.pl>1?'s':''} · ${lk?'Il faut : '+T.how:`${T.d}<br>${fmt(st.hp)} PV · ${fmt(st.dps)} dégâts/s`}</small></span>${lk?'':`<span class="astep"><button data-arm="${k}:-1">−</button><b>${a[k]||0}</b><button data-arm="${k}:1" ${u+T.pl>cap?'disabled':''}>+</button></span>`}</div>`}).join('')}</div>`}
/* combat cards (1.9): an energy bar fills during the attack; the deck holds 5 cards, 3 of them in hand. A played card costs
   energy and goes under the deck, the next one comes into the hand. Each card has its own effect (15 kinds), chosen by its family;
   rarity and level make it stronger, never cheaper: the strategy is to play the right card at the right time */
const CEF={
  rage:{n:'Rage',d:'Les troupes dans la zone frappent ×2 pendant 8 s',c:3,z:1},
  hate:{n:'Hâte',d:'Les troupes dans la zone vont 60 % plus vite pendant 8 s',c:2,z:1},
  galva:{n:'Héros galvanisé',d:'Lumi est soigné et frappe ×2 pendant 10 s',c:3},
  saut:{n:'Saut héroïque',d:'Lumi bondit à l\'endroit touché, par-dessus les remparts',c:2,z:1},
  renf:{n:'Renforts',d:'Des chevaliers arrivent au bord de l\'île touché',c:4,z:1},
  leurre:{n:'Leurre',d:'Un mannequin attire les tirs des tours pendant 8 s',c:3,z:1},
  fleches:{n:'Pluie de flèches',d:'Dégâts aux bâtiments de la zone (pas les remparts)',c:3,z:1},
  perce:{n:'Tir perçant',d:'Énorme dégât sur la tour la plus proche',c:4,z:1},
  bouclier:{n:'Bouclier',d:'Les troupes dans la zone prennent 2 fois moins de dégâts pendant 10 s',c:3,z:1},
  soin:{n:'Soin',d:'Soigne de 60 % les troupes dans la zone',c:3,z:1},
  gel:{n:'Gel',d:'Les tours de la zone ne tirent plus pendant 5 s',c:4,z:1},
  bombe:{n:'Bombardement',d:'Gros dégâts dans la zone, remparts compris',c:5,z:1},
  belier:{n:'Bélier',d:'Les remparts de la zone sont détruits',c:3,z:1},
  sort:{n:'Sort',d:'Lance le sort de cette capacité',c:4,z:1},
  mythe:{n:'Pouvoir mythique',d:'Toutes tes troupes frappent ×2 et sont soignées',c:7}};
/* monsters are most of the collection: they draw from a wide pool so a deck is never all the same effect; bosses (legendary) get the strongest ones */
const CFAM={m:['rage','hate','bouclier','gel','fleches','soin','leurre','renf'],mb:['bombe','rage','gel','perce','belier','bouclier'],h:['galva','saut'],a:['renf','leurre'],w:['fleches','perce'],r:['bouclier','soin','gel'],v:['bombe','belier'],s:['sort'],x:['mythe']};
function cdEff(c){const L=(c.cat==='m'&&c.r>=2?CFAM.mb:CFAM[c.cat])||['rage'];let h=0;for(const ch of String(c.id))h=(h*31+ch.charCodeAt(0))>>>0;return L[h%L.length]}
const CDECK=5,NRG0=4,NRGMAX=10,NRGS=.5;
/* kept for the older screens that name a card by its family */
const CDK=Object.fromEntries(Object.entries(CFAM).map(([k,L])=>[k,[CEF[L[0]].n,CEF[L[0]].d]]));
/* attack summary: which cards were played */
function cuHtml(R){const u=R&&R.cu;if(!u||!Object.keys(u).length)return (R&&R.cards&&R.cards.length)?'<p class="note">Aucune carte jouée : pense à ton énergie ⚡.</p>':'';return `<p class="note">Cartes jouées : ${Object.entries(u).map(([n,k])=>n+(k>1?' ×'+k:'')).join(' · ')}</p>`}
function cdeckGet(){return (Array.isArray(S.cdeck)?S.cdeck:[]).filter(id=>CBYID[id]&&cCount(id)).slice(0,CDECK)}
function cdeckHtml(){const d=cdeckGet(),own=CARDS.filter(c=>cCount(c.id)&&!c.ev).sort((a,b)=>deckPct(b)-deckPct(a)).slice(0,30);
  const fx=[...new Set(d.map(id=>cdEff(CBYID[id])))];
  return `<div class="army"><b>Deck de combat : ${d.length} / ${CDECK}</b><small>Pendant l'attaque, l'<b>énergie ⚡</b> monte toute seule (${NRG0} au départ, +1 toutes les ${1/NRGS} s, ${NRGMAX} au plus). Tu as 3 cartes en main : une carte jouée coûte de l'énergie, repart sous le deck, et la suivante arrive. Varie les effets : ${fx.length} différent${fx.length>1?'s':''} dans ton deck.</small>
  <div class="cdk">${own.map(c=>{const e=CEF[cdEff(c)];return `<button data-cdk="${c.id}" class="${d.includes(c.id)?'on':''} r${c.r}"><b>${e.n} ⚡${e.c}</b><small>${c.n} · ${RARC[c.r].n}</small><small class="cdd">${e.d}</small></button>`}).join('')||'<small>Ouvre des paquets de cartes pour remplir ton deck de combat.</small>'}</div></div>`}
function cdPlay(i,x,z){const R=RS;if(!R||R.over||R.scout)return;const c=CBYID[R.cards[i]];if(!c||!R.hand.includes(i))return;const k=cdEff(c),E=CEF[k];
  if(R.nrg<E.c){vToast(`Pas assez d'énergie : ⚡${E.c} (tu as ${Math.floor(R.nrg)})`);sfx('miss');return}
  const p=deckPct(c)/100,inZ=(px,pz,rr)=>Math.hypot(px-x,pz-z)<(rr||SPR3),mine=R.en.filter(e=>e.on&&!e.dead&&!e.decoy),me=R.en.find(e=>e.hero);
  if(k==='rage'){for(const e of mine)if(inZ(e.x,e.z))e.bufT=R.t+8+4*p;raidPuff(x,z,0xffc93c,SPR3)}
  else if(k==='hate'){for(const e of mine)if(inZ(e.x,e.z))e.hasteT=R.t+8+4*p;raidPuff(x,z,0x7cf5ff,SPR3)}
  else if(k==='galva'){if(!me||me.dead||!me.on){vToast('Lumi doit être sur le terrain');return}me.hp=me.max;me.bufT=R.t+10+5*p;raidPuff(me.x,me.z,0xffd23f,1.2)}
  else if(k==='saut'){if(!me||me.dead||!me.on){vToast('Lumi doit être sur le terrain');return}me.x=x;me.z=z;me.tgtB=null;me.dest=null;raidPuff(x,z,0xffd23f,1.4);sfx('evolve')}
  else if(k==='mythe'){for(const e of mine){e.bufT=R.t+12;e.hp=e.max;raidPuff(e.x,e.z,0xff7cf5,.8)}}
  else if(k==='renf'){const p0=warEdge(x,z);if(!p0)return;const [bx,bz]=hx(...p0),n=2+Math.round(3*p),T=ETY.pk;for(let q=0;q<n;q++){const hp=60*R.F*T.hp;R.en.push({ty:'pk',pref:'',q:p0[0],r:p0[1],x:bx,z:bz,hp,max:hp,dps:7*R.F*T.dps,sp:T.sp,t0:R.t+q*.3,on:false,dead:false})}raidPuff(bx,bz,0x7cf5ff,1.5)}
  else if(k==='leurre'){const hp=60*R.F*(4+4*p);R.en.push({ty:'leurre',decoy:1,end:R.t+8,q:0,r:0,x,z,hp,max:hp,dps:0,sp:0,t0:R.t,on:false,dead:false});raidPuff(x,z,0xffe08a,1.2)}
  else if(k==='fleches'){const d=R.F*120*(1+p);for(const b of R.bl){if(b.dead||b.t==='wall')continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz))raidDmgBld(R,b,d)}raidPuff(x,z,0xffe08a,SPR3);shakeV()}
  else if(k==='perce'){let tg=null,bd=3.2;for(const b of R.bl){if(b.dead||!TOW[b.t]||b.t==='hall')continue;const [bx,bz]=hx(b.q,b.r),d=Math.hypot(bx-x,bz-z);if(d<bd){bd=d;tg=b}}if(!tg){vToast('Aucune tour près de cet endroit');return}const [bx,bz]=hx(tg.q,tg.r);raidDmgBld(R,tg,tg.max*(.5+.3*p));raidPuff(bx,bz,0xd9c27a,1.2);sfx('shot');shakeV()}
  else if(k==='bouclier'){for(const e of mine)if(inZ(e.x,e.z))e.shT=R.t+10+5*p;raidPuff(x,z,0x7cc8ff,SPR3)}
  else if(k==='soin'){for(const e of mine)if(inZ(e.x,e.z)){e.hp=Math.min(e.max,e.hp+e.max*(.6+.2*p));raidPuff(e.x,e.z,0x5fd068,.8)}raidPuff(x,z,0x5fd068,SPR3);sfx('claim')}
  else if(k==='gel'){let n=0;for(const b of R.bl){if(b.dead||!TOW[b.t])continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz)){b.frzT=R.t+5+2*p;n++}}raidPuff(x,z,0x7cf5ff,SPR3);vToast(n?`${n} tour${n>1?'s':''} gelée${n>1?'s':''}`:'Aucune tour dans la zone')}
  else if(k==='bombe'){const d=R.F*200*(1+p);for(const b of R.bl){if(b.dead)continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz))raidDmgBld(R,b,b.t==='wall'?Math.max(d,b.max*.6):d)}raidPuff(x,z,0xff7a2e,SPR3);sfx('boom');shakeV();R.field=null}
  else if(k==='belier'){let n=0;for(const b of R.bl){if(b.dead||b.t!=='wall')continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz)){raidDmgBld(R,b,b.max*2);n++}}raidPuff(x,z,0x9a7a5a,SPR3);sfx('boom');shakeV();R.field=null;if(!n)vToast('Aucun rempart dans la zone')}
  else if(k==='sort'){const sk=c.k;R.used[sk]=0;R.mode='sp:'+sk;warTap(x,z)}
  R.cu=R.cu||{};R.cu[E.n]=(R.cu[E.n]||0)+1;R.nrg-=E.c;R.hand=R.hand.filter(h=>h!==i);R.pile.push(i);R.hand.push(R.pile.shift());R.cplay=(R.cplay||0)+1;
  R.mode='troops';sfx('relic');vib(30);vToast(E.n+' !');warUI()}
/* friends tab: a home page (online attack button, friends / clan / ranking), and the attack in 3 steps: troops, cards, search */
let warV='home',warTab='f',frQ='';
const esc=t=>String(t==null?'':t).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const frGet=()=>Array.isArray(S.friends)?S.friends:(S.friends=[]);
function seenAgo(t){const m=(Date.now()-Date.parse(t||0))/6e4;if(!isFinite(m))return '';return m<10?'en ligne':m<60?`vu il y a ${Math.round(m)} min`:m<1440?`vu il y a ${Math.round(m/60)} h`:`vu il y a ${Math.round(m/1440)} j`}
function warSteps(n){return `<div class="wsteps">${['Troupes','Cartes','Adversaire'].map((t,i)=>`<span class="${i+1===n?'on':i+1<n?'ok':''}"><i>${i+1<n?'✓':i+1}</i>${t}</span>`).join('')}</div>`}
function warHtml(){
  if(!ONL.players&&!ONL.err)onlRefresh(true);
  const hd=(t,back)=>`<div class="vs-h">${back?`<button class="vx wback" data-wv="${back}" aria-label="Retour">‹</button>`:''}<h3>${t}</h3><button class="vx" data-vclose aria-label="Fermer">✕</button></div>`;
  if(!S.acct)return hd('Amis')+onlHtml();
  const tg=ONL.tgt&&(ONL.players||[]).find(x=>x.id===ONL.tgt);
  if(warV==='t'){const u=armyUsed(armyGet());
    return hd('Attaque en ligne','home')+warSteps(1)+armyHtml()+`<div class="wnav"><button class="vb2" data-wv="home">Annuler</button><button class="big" data-wv="c" ${u?'':'disabled'}>Suivant : les cartes</button></div>${u?'':'<p class="note">Ajoute au moins une troupe pour continuer.</p>'}`}
  if(warV==='c')return hd('Attaque en ligne','t')+warSteps(2)+cdeckHtml()+`<div class="wnav"><button class="vb2" data-wv="t">Retour</button><button class="big" data-wv="s">Suivant : l'adversaire</button></div>`;
  if(warV==='s'){const pl=(ONL.players||[]).filter(x=>x.id!==S.acct.id);
    const body=tg?`<div class="wmatch"><b>Ton ami ${esc(tg.name)}</b><div class="wrow"><span>Puissance ${tg.power}</span>${onlMatch(tg.id)}</div><div class="drow"><button class="claim" data-oatk="${tg.id}">Attaquer</button><button class="vb2" data-wtgt="">Chercher quelqu'un d'autre</button></div></div>`
      :ONL.players===null?'<p class="note">Chargement des joueurs…</p>':pl.length?matchHtml(pl):'<p class="note">Aucun autre joueur pour l\'instant : invite tes amis à créer leur compte !</p>';
    return hd('Attaque en ligne','c')+warSteps(3)+`<div class="army"><small>${armyUsed(armyGet())} places de troupes · ${cdeckGet().length} carte${cdeckGet().length>1?'s':''} de combat</small></div>`+body+`<div class="wnav"><button class="vb2" data-wv="c">Retour</button></div>`}
  /* home */
  const ps=ONL.players||[],me=ps.find(p=>p.id===S.acct.id),fr=frGet(),clanOf=p=>p&&p.clan&&(ONL.clans.find(c=>c.id===p.clan)||{}).name;
  const rev=(ONL.atk||[]).filter(a=>a.defender===S.acct.id).slice(0,3);
  let h=hd('Amis')+`<div class="drow wme"><span>Connecté : <b>${esc(S.acct.name)}</b>${me?` · puissance ${me.power}`:''}</span><button class="vb2" data-orefresh ${ONL.loading?'disabled':''}>${ONL.loading?'<span class="spin"></span>…':'Actualiser'}</button></div>
    ${ONL.err?`<p class="note">Connexion impossible pour l'instant (${esc(ONL.err)}).</p>`:''}${djHtml()}
    <button class="big watk" data-wv="t"><b>Attaque en ligne</b><small>Prépare tes troupes, choisis tes cartes, puis trouve un adversaire</small></button>
    ${(S.dhist&&S.dhist.length)?dlogHtml(3):rev.map(a=>`<div class="wrow"><span>${esc(pName(a.attacker))} t'a attaqué : ${a.stars}★ ${a.pct} %</span><button class="claim" data-oatk="${a.attacker}">Revanche</button></div>`).join('')}
    <div class="seg wtabs">${[['f',`Amis (${fr.length})`],['c','Clan'],['l','Classement']].map(([k,n])=>`<button class="${warTab===k?'on':''}" data-wtab="${k}">${n}</button>`).join('')}</div>`;
  if(warTab==='c')h+=clanHtml();
  else if(warTab==='l')h+=lbHtml()||'<p class="note">Le classement arrive dès que le serveur est mis à jour.</p>';
  else{const mine=fr.map(id=>ps.find(p=>p.id===id)).filter(Boolean),others=ps.filter(p=>p.id!==S.acct.id&&!fr.includes(p.id));
    h+=`<h4 style="margin:10px 0 4px">Mes amis</h4>`+(mine.length?mine.map(p=>{const cn=clanOf(p),canJoin=ONL.v15&&p.clan&&!(me&&me.clan)&&ps.filter(x=>x.clan===p.clan).length<5;
      return `<div class="wrow fr"><span class="frn"><b>${esc(p.name)}</b><small>Puissance ${p.power} · ${seenAgo(p.updated_at)}${cn?' · clan '+esc(cn):''}</small></span><span class="frb"><button class="claim" data-wtgt="${p.id}">Attaquer</button>${ONL.v15?`<button class="vb2" data-ogift="${p.id}" ${ONL.sent.includes(p.id)?'disabled':''}>${ONL.sent.includes(p.id)?'Envoyé':'Cadeau'}</button>`:''}${canJoin?`<button class="vb2" data-ojoin="${p.clan}">Rejoindre son clan</button>`:''}<button class="vb2 frx" data-ofdel="${p.id}" aria-label="Retirer des amis">✕</button></span></div>`}).join('')
      :'<p class="note">Pas encore d\'amis : ajoute des joueurs ci-dessous pour les retrouver ici, les attaquer et leur envoyer des cadeaux.</p>');
    h+=`<h4 style="margin:12px 0 4px">Ajouter des amis</h4><input id="fsearch" class="fsearch" placeholder="Chercher un pseudo" autocomplete="off" value="${esc(frQ)}">`+(ONL.players===null?'<p class="note">Chargement des joueurs…</p>':others.length?`<div class="frlist">${others.map(p=>`<div class="wrow fr" data-fname="${esc(p.name.toLowerCase())}" ${frQ&&!p.name.toLowerCase().includes(frQ.toLowerCase())?'hidden':''}><span class="frn"><b>${esc(p.name)}</b><small>Puissance ${p.power}${clanOf(p)?' · clan '+esc(clanOf(p)):''}</small></span><button class="claim" data-ofadd="${p.id}">Ajouter</button></div>`).join('')}</div>`:'<p class="note">Aucun autre joueur pour l\'instant : invite tes amis à créer leur compte !</p>')}
  return h;
}
async function warShare(){
  const t=warLink(),msg=`Attaque mon village dans Lumi et l'Étoile ! ${/^https?:/.test(t)?t:'Code : '+t}`;
  try{if(navigator.share&&/^https?:/.test(t)){await navigator.share({title:'Lumi et l\'Étoile : guerre de villages',text:msg});return}}catch(e){}
  try{await navigator.clipboard.writeText(t);vToast('Code de ton village copié : envoie-le à ton ami')}catch(e){showModal(`<h2>Code de ton village</h2><textarea class="dcodebox" readonly>${t}</textarea><p class="note">Copie ce code et envoie-le à ton ami.</p><button class="big" data-close>OK</button>`)}
}
function raidReport(r){
  const sv=[0,1,2].map(i=>`<span class="rs ${i<r.stars?'on':''}">★</span>`).join('');
  showModal(`<h2>${r.king&&r.stars>=2?'Le Roi est vaincu !':r.stars>=2?'Raid repoussé !':r.stars===1?'Village pillé…':'Le château est tombé !'}</h2><div class="rstars">${sv}</div>
  <p>Raid niveau ${r.L} : ${r.kills} / ${r.n} squelettes vaincus${r.hk?` (dont ${r.hk} par Lumi)`:''} · ${r.dest} bâtiment${r.dest>1?'s':''} détruit${r.dest>1?'s':''} sur ${r.tot}.</p>
  <div class="chips" style="justify-content:center;margin:8px 0">${r.stn?`<span>${STONE}+${fmt(r.stn)}</span>`:''}${r.gold?`<span>${COIN}+${fmt(r.gold)}</span>`:''}${r.st?`<span>${STAR}+${r.st}</span>`:''}${r.pack?`<span>${mpk()}Paquet</span>`:''}${r.epic?`<span>${mpk(1)}Paquet épique</span>`:''}${r.lost?`<span class="no">${STONE}−${fmt(r.lost)}</span>`:''}${r.dmgN?`<span class="no">${r.dmgN} bâtiment${r.dmgN>1?'s':''} à réparer</span>`:''}</div>
  <p class="note">${r.stars>=2?'Le prochain raid sera plus fort. Améliore tes tours et tes remparts !':'Les squelettes ont pillé tes mines. Construis des remparts autour du village et améliore tes tours d\'archer, de mage et à catapulte.'}</p>
  <button class="big alt" data-rplay style="margin-bottom:8px">Revoir le raid</button><button class="big" data-close>D'accord</button>`);
}
/* 1.45: automatic raids stop after level 20 is beaten: the village is safe for good */
const RAIDMAX=20,raidDone=()=>{const R=S.vil&&S.vil.raid;return !!R&&R.lvl>RAIDMAX};
function raidCheck(){if(VED)return;
  const R=raidState();if(!R||!tabOpen('vil')||RS||raidDone())return;
  const now=Date.now();
  if(R.report&&!$('modal').classList.contains('on')&&$('title').classList.contains('off')){const r=R.report;delete R.report;raidReport(r);return}
  if(now<R.next)return;
  if($('vill').classList.contains('on')&&!(D&&!D.over)&&V3){raidStart(true);return}
  if(!R.warn){R.warn=now;toast('Un raid attaque ton village ! Va le défendre (1 min)','');sfx('boss');vib(80);return}
  if(now-R.warn>60000){raidMake(false);let k=0;while(RS&&!RS.over&&k++<2000)raidStep(.1)}
}
async function raidStart(live){
  if(RS||(raidDone()&&!SIEGEON))return;if(!live||!V3){raidMake(false);let k=0;while(RS&&!RS.over&&k++<2000)raidStep(.1);return}
  vSheet='';vSel=-1;vMode=null;raidMake(true);RS.wait=true;vRender();
  $('vill').classList.add('raid');sfx('boss');vib(80);
  const ty=[...new Set(RS.en.map(e=>ETY[e.ty].m))];await Promise.all(ty.map(m=>loadGLB('ch_'+m).catch(()=>null)));heroVisLoad();vToast('Lumi part défendre le village ! Touche un squelette pour le cibler.');
  RS.wait=false;
}
function raidTint(o,c){if(!c)return;o.traverse(m=>{if(m.isMesh&&m.material){m.material=m.material.clone();m.material.userData={};m.material.color.setRGB(m.material.color.r*c[0],m.material.color.g*c[1],m.material.color.b*c[2])}})}
function raidBoltVis(x0,z0,x1,z1,c){const T=V3.T,m=new T.Mesh(new T.SphereGeometry(.16,8,6),new T.MeshBasicMaterial({color:c}));m.position.set(x0,1,z0);V3.scene.add(m);
  V3.anim.push({g:m,t:0,d:.4,f:(o,k)=>{o.position.set(x0+(x1-x0)*k,1+(.6-1)*k+Math.sin(k*Math.PI)*.8,z0+(z1-z0)*k)},end:()=>{freeObj(m);raidPuff(x1,z1,c,.6)},keep:1})}
function raidBoomVis(e){sfx('boom');shakeV();raidPuff(e.x,e.z,0xff7a2e,2);if(e.bar)e.bar.remove();if(e.vis){freeObj(e.vis.o);e.vis=null}}
function raidSpawnVis(e){
  const E=ETY[e.ty];e.vis=null;
  if(E.stat){model(E.m).then(m=>{if(!RS||RS.over||e.dead){freeObj(m);return}m.scale.setScalar(E.sc);m.position.set(e.x,0,e.z);V3.scene.add(m);e.vis={o:m,stat:1};const bar=document.createElement('div');bar.className='rbar ally';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(()=>{});return}
  if(E.hero){heroModel(curForm()).then(g=>{if(!RS||RS.over||e.dead){freeObj(g.scene);return}g.scene.traverse(o=>{if(o.isMesh)o.castShadow=true});g.scene.scale.setScalar(E.sc);g.scene.position.set(e.x,0,e.z);V3.scene.add(g.scene);
    const mx=new V3.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);e.vis={o:g.scene,mx,acts,cur:null,w:'Walking_A'};
    const bar=document.createElement('div');bar.className='rbar hero';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(er=>console.error(er));return}
  if(E.fly&&E.anim){loadGLB(E.m).then(gl=>{if(!RS||RS.over||e.dead){freeObj(gl.scene);return}const m=gl.scene,g=new V3.T.Group();g.add(m);const sz=new V3.T.Box3().setFromObject(m).getSize(new V3.T.Vector3());m.scale.setScalar(E.sc/Math.max(.01,sz.x,sz.y,sz.z));g.position.set(e.x,1.3,e.z);V3.scene.add(g);
    const mx=new V3.T.AnimationMixer(m);const a=gl.animations.find(x=>x.name==='Walk')||gl.animations[0];if(a)mx.clipAction(a).play();e.vis={o:g,fly:1,mx};const bar=document.createElement('div');bar.className='rbar';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(er=>console.error(er));return}
  if(E.fly){model(E.m).then(m=>{if(!RS||RS.over||e.dead)return;const g=new V3.T.Group();g.add(m);const bx=new V3.T.Box3().setFromObject(m),sz=bx.getSize(new V3.T.Vector3());m.scale.setScalar(E.sc/Math.max(.01,sz.y));g.position.set(e.x,1.3,e.z);V3.scene.add(g);
    e.vis={o:g,fly:1};const bar=document.createElement('div');bar.className='rbar';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(()=>{});return}
  loadChar(E.m).then(g=>{raidTint(g.scene,E.tint);if(!RS||RS.over||e.dead){freeObj(g.scene);return}if(V3.mob&&RS.en.length+(RS.sol||[]).length>20)g.scene.traverse(o=>{if(o.isMesh)o.castShadow=false});g.scene.scale.setScalar(E.sc);g.scene.position.set(e.x,0,e.z);V3.scene.add(g.scene);
    const mx=new V3.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);
    e.vis={o:g.scene,mx,acts,cur:null,w:E.w};if(E.ghost){const ms=[];g.scene.traverse(o=>{if(o.isMesh&&o.material){o.material.transparent=true;o.material.opacity=.6;ms.push(o.material)}});e.vis.gm=ms}const a=acts[E.w]||acts.Idle_Combat;if(a){a.play();e.vis.cur=a}
    const bar=document.createElement('div');bar.className='rbar'+(e.ty==='boss'||e.ty==='liche'?' boss':'');bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(()=>{});
}
function heroVisLoad(){
  const R=RS;if(!R||!R.hero)return;const id=R.heroForm||curForm(),H3=HERO3D[id];
  charModel(H3).then(g=>{if(!RS||RS!==R||R.over){freeObj(g.scene);return}g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true}});g.scene.scale.setScalar(.5);V3.scene.add(g.scene);
    const mx=new V3.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);
    R.hvis={o:g.scene,mx,acts,cur:null,atk:H3.atk};const bar=document.createElement('div');bar.className='rbar hero';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);R.hbar=bar}).catch(e=>console.error(e));
}
function heroVisDown(){const v=RS&&RS.hvis;if(v)v.o.visible=false;vToast('Lumi est K.O. ! Retour dans 8 s');sfx('fail')}
function heroVisRevive(){const v=RS&&RS.hvis;if(v)v.o.visible=true;vToast('Lumi revient au combat !')}
function raidKillVis(e){sfx(e.ty==='boss'?'bosskill':'coin');if(e.bar)e.bar.remove();const v=e.vis;if(v){const o=v.o;V3.anim.push({g:o,t:0,d:.5,f:(g,k)=>{g.scale.setScalar(ETY[e.ty].sc*(1-k));g.position.y=k*.6},end:()=>{try{v.mx&&v.mx.stopAllAction()}catch(x){}freeObj(o);if(e.vis===v)e.vis=null}})}}
function raidHitBld(a){const g=V3.groups.get(bKey(a.b));if(g&&!a.dead)V3.anim.push({g,t:0,d:.25,f:(o,k)=>{o.position.x=hx(a.q,a.r)[0]+Math.sin(k*30)*.06},end:()=>{g.position.x=hx(a.q,a.r)[0]},keep:1});
  if(!a.bar){a.bar=document.createElement('div');a.bar.className='rbar bld';a.bar.innerHTML='<i></i>';$('vraidui').appendChild(a.bar)}}
function raidDestroyVis(a){sfx('boom');shakeV();const g=V3.groups.get(bKey(a.b));if(g){g.userData.ruin=1;V3.anim.push({g,t:0,d:.5,f:(o,k)=>{o.scale.set(1,1-.7*k,1);o.rotation.z=.15*k},keep:1})}if(a.bar){a.bar.remove();a.bar=null}raidPuff(...hx(a.q,a.r),0x5a4a3a,1.4)}
function shakeV(){const c=$('v3d');c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}
function raidShotVis(sh,x){const T=V3.T,m=new T.Mesh(sh.T.arc?new T.DodecahedronGeometry(sh.T.sz):new T.SphereGeometry(sh.T.sz,8,6),new T.MeshStandardMaterial({color:sh.T.c,emissive:sh.T===TOW.mage?0xff4a00:0,emissiveIntensity:.8}));
  m.position.set(sh.x0,x.t==='hall'?2.6:1.9,sh.z0);V3.scene.add(m);sh.vis=m;sh.vt=1;if(x.t==='cata')sfx('boom');else if(Math.random()<.5)sfx('shot')}
function raidLandVis(sh){if(sh.vis){freeObj(sh.vis);sh.vis=null}sh.vt=0;if(sh.spl)raidPuff(sh.tx,sh.tz,sh.T.c,sh.spl*.8)}
function raidPuff(x,z,c,s){const T=V3.T,m=new T.Mesh(new T.SphereGeometry(.5,10,8),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.7,depthWrite:false}));m.position.set(x,.4,z);V3.scene.add(m);
  V3.anim.push({g:m,t:0,d:.45,f:(o,k)=>{o.scale.setScalar(.3+s*k);o.material.opacity=.7*(1-k)},end:()=>{freeObj(m)}})}
function raidCleanVis(){{const ie=$('tdinfo');if(ie)ie.remove()}if(RS&&RS.rng){freeObj(RS.rng.g);RS.rng=null}
  $('warui').classList.remove('on','td','war');$('vill').classList.remove('warm');$('warui').innerHTML='';$('warui')._h='';
  if(!RS)return;for(const e of (RS.sol?RS.en.concat(RS.sol):RS.en)){if(e.vis){try{e.vis.mx&&e.vis.mx.stopAllAction()}catch(x){}freeObj(e.vis.o);e.vis=null}if(e.bar)e.bar.remove()}for(const s of RS.shots)if(s.vis){freeObj(s.vis);s.vis=null}
  for(const x of RS.bl)if(x.bar)x.bar.remove();
  if(RS.hvis){freeObj(RS.hvis.o);RS.hvis=null}if(RS.hbar)RS.hbar.remove();
  $('vraidui').innerHTML='';$('vill').classList.remove('raid');
  for(const g of V3.groups.values()){if(g.userData.ruin){g.userData.ruin=0;g.scale.set(1,1,1);g.rotation.z=0}}
}
/* ×2: raids, attacks, story villages and towers run twice as fast (the choice is kept) */
const gSpd=()=>S&&S.opt&&S.opt.spd===2?2:1;
function spdBtns(){const on=gSpd()===2;for(const id of ['vspd','dspd']){const b=$(id);if(b){b.classList.toggle('on',on);b.textContent=on?'×2':'×1'}}}
function spdToggle(){S.opt.spd=gSpd()===2?1:2;spdBtns();sfx('ui');dirty=true}
function raidFrame(dt){
  const R=RS;if(!R||!R.live)return;dt*=gSpd();
  if(!R.wait&&!R.over){let left=Math.min(dt,.3*gSpd());while(left>0&&!R.over){const st=Math.min(left,.05);raidStep(st);left-=st}}
  if(R.lvT)try{lvAtkFrame(R,dt)}catch(e){}
  const cam=V3.cam,rc=V3.renderer.domElement.getBoundingClientRect(),v=new V3.T.Vector3();
  const place=(el,x,y,z)=>{v.set(x,y,z).project(cam);el.style.left=((v.x+1)/2*rc.width)+'px';el.style.top=((1-v.y)/2*rc.height)+'px'};
  R.fp=(R.fp||0)+1;const many=R.en.length>14;let ei=0;
  for(const e of (R.sol&&R.sol.length?R.en.concat(R.sol):R.en)){const vi=e.vis;if(!vi||e.dead)continue;if(e.ally&&e.bar&&!e.barA){e.barA=1;e.bar.classList.add('ally')}if(many&&(ei++ +R.fp)%2){vi.o.position.set(e.x,vi.fly?vi.o.position.y:0,e.z);vi.o.rotation.y=e.ry||0;continue}const dt2=many?dt*2:dt;
    if(vi.fly){if(vi.mx)vi.mx.update(dt2);vi.o.position.set(e.x,1.3+Math.sin(R.t*4+e.t0)*.2,e.z);vi.o.rotation.y=e.ry||0;if(e.bar){place(e.bar,e.x,2.2,e.z);e.bar.firstChild.style.width=Math.max(0,e.hp/e.max*100)+'%'}continue}
    if(vi.stat){if(e.bar){place(e.bar,e.x,1.6,e.z);e.bar.firstChild.style.width=Math.max(0,e.hp/e.max*100)+'%'}continue}
    vi.mx.update(dt2);
    const want=e.atk||e.fightH||e.shooting?(e.hero?HERO3D[curForm()].atk:(ETY[e.ty].atkA||'Idle_Combat')):(e.hero&&!e.dest&&!e.moving?'Idle':vi.w);const a=vi.acts[want];if(a&&vi.cur!==a){a.reset().fadeIn(.2).play();if(vi.cur)vi.cur.fadeOut(.2);vi.cur=a}
    const lunge=e.atk||e.fightH?Math.max(0,Math.sin(R.t*6))*.25:0;vi.o.position.set(e.x+Math.sin(e.ry||0)*lunge,0,e.z+Math.cos(e.ry||0)*lunge);vi.o.rotation.y=e.ry||0;
    if(e.flash>0){e.flash-=dt;vi.o.position.y=.08}
    if(vi.gm){const op=R.td&&tdGhost(e,R)?.15:.6;if(vi.gop!==op){vi.gop=op;for(const m of vi.gm)m.opacity=op}}
    if(e.bar){place(e.bar,e.x,ETY[e.ty].sc*4.2,e.z);e.bar.firstChild.style.width=Math.max(0,e.hp/e.max*100)+'%'}}
  {const H=R.hero,v=R.hvis;if(H&&v){v.mx.update(dt);const want=H.atk?v.atk:(H.tg||Math.hypot(H.hx0-H.x,H.hz0-H.z)>.1)?'Walking_A':'Idle';const a=v.acts[want]||v.acts.Idle;if(a&&v.cur!==a){a.reset().fadeIn(.15).play();if(v.cur)v.cur.fadeOut(.15);v.cur=a}
    v.o.position.set(H.x,0,H.z);let da=H.ry-v.o.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));v.o.rotation.y+=da*Math.min(1,dt*10);
    if(R.hbar){R.hbar.style.display=H.dead?'none':'';place(R.hbar,H.x,2.3,H.z);R.hbar.firstChild.style.width=Math.max(0,H.hp/H.max*100)+'%'}}}
  for(const x of R.bl)if(x.bar){if(x.dead){x.bar.remove();x.bar=null;continue}const [bx,bz]=hx(x.q,x.r);place(x.bar,bx,2.4,bz);x.bar.firstChild.style.width=Math.max(0,x.hp/x.max*100)+'%'}
  for(const s of R.shots){if(!s.vis||s.done)continue;const k=Math.min(1,s.t/s.d),y0=s.vis.userData.y0||(s.vis.userData.y0=s.vis.position.y);
    s.vis.position.set(s.x0+(s.tx-s.x0)*k,y0+(0.5-y0)*k+(s.T.arc?Math.sin(k*Math.PI)*3:0),s.z0+(s.tz-s.z0)*k)}
  const left=R.en.filter(e=>!e.dead).length,tl=Math.max(0,Math.ceil(R.T-R.t));
  if(R.spect){const pc=LS.f?LS.f.pc|0:0;setH($('vraidhud'),`<b>En direct : ${esc(LS.n)}</b><span>${pc} %</span><span>${R.en.filter(e=>!e.dead).length} troupes</span>`);return}
  if(R.td){setH($('vraidhud'),R.over?'':`<b>Tours · vague ${Math.max(1,R.wave)}</b><span>Record ${tdGet().best}</span><span>Vies ${Math.max(0,R.lives)}</span><span>Or ${R.gold}</span>`);return}
  if(R.war){const cnt=R.bl.filter(x=>x.t!=='wall'),pc=Math.round(cnt.filter(x=>x.dead).length/Math.max(1,cnt.length)*100),dep=R.en.filter(e=>e.t0===Infinity&&!e.hero).length;warUI();if(R.scout){const n=t=>R.bl.filter(b=>b.t===t&&!b.dead).length,d=[['archer','archers'],['mage','mages'],['cata','catapultes'],['frost','glace'],['ballista','balistes'],['storm','foudre'],['trap','pièges']].filter(([t])=>n(t)).map(([t,w])=>n(t)+' '+w).join(' · ');setH($('vraidhud'),`<b>Éclaireur : ${R.foe} · temps arrêté</b><span class="hscout">${d||'aucune défense'}</span>`);$('vraidhud').classList.add('scout');return}$('vraidhud').classList.remove('scout');setH($('vraidhud'),R.over?'':`<b>Guerre : ${R.foe}</b><span>${pc} %</span><span>${dep?dep+' à envoyer':'Tous envoyés'}</span><span>${Math.floor(tl/60)}:${String(tl%60).padStart(2,'0')}</span>`);return}
  setH($('vraidhud'),R.over?'':`<b>${R.king?'Raid du Roi':'Raid niveau '+R.L}</b><span>${left} squelette${left>1?'s':''}</span><span>${R.wait?'Ils arrivent…':`${Math.floor(tl/60)}:${String(tl%60).padStart(2,'0')}`}</span>`);
}
function raidBtn(){const R=raidState();if(!R)return;const b=$('vraidb');for(const id of ['vwarb','vdgb','vstb','vptb','vtdb','vmodeb'])$(id).style.display=raidLive()||vMode?'none':'';$('vupall').style.display=$('vcolall').style.display=$('vnext').style.display=raidLive()||vMode||vSheet?'none':'';if(raidLive()||vMode){b.style.display='none';return}b.style.display='';
  if(raidDone()){const h=`${i3('vb_raid','')}<span>Raids<br><b>finis</b></span>`;b.classList.remove('soon');if(b._h!==h){b._h=h;b.innerHTML=h}return}
  {const s=Math.max(0,(R.next-Date.now())/1000),tt=s>=3600?Math.floor(s/3600)+' h '+String(Math.floor(s%3600/60)).padStart(2,'0'):Math.max(1,Math.floor(s/60))+' min',h=`${i3('vb_raid','')}<span>Raid<br><b>${tt}</b></span>`;b.classList.toggle('soon',s<600);if(b._h!==h){b._h=h;b.innerHTML=h}return}
  const s=Math.max(0,(R.next-Date.now())/1000);const t=`Raid niv ${R.lvl} dans ${fmtT(s)} · Défendre maintenant`;if(b.textContent!==t)b.textContent=t}
function vLight(){
  if(!V3)return;const d=new Date(),h=d.getHours()+d.getMinutes()/60;
  const day=Math.max(0,Math.min(1,(Math.cos((h-13)/24*Math.PI*2)+.3)/.85)),n=1-day,dusk=Math.max(0,1-Math.abs(day-.45)/.3);
  const {sun,hemi,lamp,scene}=V3;
  sun.intensity=.18+.82*day;sun.color.setRGB(1-.35*n,.94-.25*n-.15*dusk,.85+.15*n-.35*dusk);
  hemi.intensity=.2+.42*day;hemi.color.setRGB(.87-.35*n,.94-.3*n,1);
  lamp.intensity=n*2.2;
  scene.fog.color.setRGB(.66-.5*n+.2*dusk,.86-.62*n,1-.6*n-.3*dusk);
  V3.renderer.setClearColor(scene.fog.color,n>.05?Math.min(1,n*1.2):0);
  $('vill').style.background=`var(--noise),rgb(${Math.round(79-50*n)},${Math.round(163-120*n)},${Math.round(94-30*n)})`;
  $('vill').classList.toggle('night',n>.6);
}
/* static scenery: its position never changes, so three.js need not recompute it each frame */
function v3Static(o){o.traverse(x=>{x.updateMatrix();x.matrixAutoUpdate=false})}
/* quality guard: if the phone struggles (slow frames), lower the sharpness step by step, then draw one frame out of two;
   go back up when it is comfortable again */
function v3Quality(rdt){const q=V3.q;q.ema=q.ema*.92+Math.min(.2,rdt)*.08;q.t+=rdt;if(q.t<2)return;q.t=0;
  /* only a phone really below ~22 images a second steps down (a phone in power saving runs at 30 and that is fine):
     sharpness down to normal (never below), then smaller shadows, then no shadows; back up when it is easy again. No image is ever skipped here. */
  if(q.ema>.045){if(V3.pr>1){V3.pr=Math.max(1,V3.pr-.25);V3.renderer.setPixelRatio(V3.pr)}else if(!q.small){q.small=true;V3.sun.shadow.mapSize.set(512,512);if(V3.sun.shadow.map){V3.sun.shadow.map.dispose();V3.sun.shadow.map=null}V3.shDirty=true}else if(!q.eco)v3Eco(true);else if(V3.pr>.7){V3.pr=Math.max(.7,+(V3.pr-.1).toFixed(2));V3.renderer.setPixelRatio(V3.pr)}}
  else if(q.ema<.028){if(V3.pr<1){V3.pr=Math.min(1,+(V3.pr+.1).toFixed(2));V3.renderer.setPixelRatio(V3.pr)}else if(q.eco&&!(S.opt&&S.opt.lite))v3Eco(false);else if(V3.pr<V3.prMax){V3.pr=Math.min(V3.prMax,V3.pr+.25);V3.renderer.setPixelRatio(V3.pr)}}}
function v3Eco(on){if(!V3)return;V3.q.eco=on;V3.sun.castShadow=!on;V3.shDirty=true}
function v3Frame(){
  if(!V3)return;
  if(!V3.lT||performance.now()-V3.lT>5000){V3.lT=performance.now();vLight()}
  const {ctr,cam}=V3,t=performance.now()/1000,rdt=Math.min(.3,t-(V3.lt||t)),dt=Math.min(.05,rdt);V3.lt=t;villagersStep(dt);
  ctr.update();const tg=ctr.target,rd=Math.hypot(tg.x,tg.z),RM=VR*2;if(rd>RM){tg.x*=RM/rd;tg.z*=RM/rd}tg.y=0;
  raidFrame(rdt);try{labFx(dt)}catch(e){}
  for(const a of V3.anim){a.t+=dt;a.f(a.g,Math.min(1,a.t/a.d));if(a.t>=a.d){if(!a.keep&&a.g.scale)a.g.scale.set(1,1,1);if(a.end)a.end();a.done=1}}
  V3.anim=V3.anim.filter(a=>!a.done);
  for(const c of V3.clouds){const u=c.userData;u.a+=u.sp*dt;c.position.set(Math.cos(u.a)*u.rad,u.h,Math.sin(u.a)*u.rad)}
  if(V3.selMesh.visible)V3.selMesh.material.opacity=.35+Math.sin(t*5)*.2;
  v3Quality(rdt);V3.q.n++;
  /* phones: 30 images a second are enough while the camera is still (a big village otherwise heats the phone); full speed while you move it */
  const ce0=cam.matrixWorld.elements,cm=ce0[12].toFixed(2)+ce0[13].toFixed(2)+ce0[14].toFixed(2)+ce0[8].toFixed(3),moving=cm!==V3.cm0;V3.cm0=cm;if(moving)V3.mvT=t;
  /* a still camera on a phone draws one image in two, only when the screen runs at 60 (never down to 15 a second) */
  if(V3.mob&&t-(V3.mvT||0)>.6&&V3.q.ema<.022&&V3.q.n%2&&!RS)return;
  if(V3.shDirty||V3.anim.length||(RS&&V3.q.n%3===0)){V3.renderer.shadowMap.needsUpdate=true;V3.shDirty=false}
  V3.renderer.render(V3.scene,cam);
  /* bubbles follow the buildings only when the camera has moved (reading the layout every frame is costly) */
  const ce=cam.matrixWorld.elements,cs=ce[12].toFixed(2)+ce[13].toFixed(2)+ce[14].toFixed(2)+ce[8].toFixed(3)+ce[10].toFixed(3)+cam.zoom+$('vbubs').childElementCount;
  if(cs===V3.bsig&&V3.q.n%15)return;V3.bsig=cs;
  const r=V3.renderer.domElement.getBoundingClientRect(),v=new V3.T.Vector3();
  document.querySelectorAll('#vbubs .vbub').forEach(el=>{const b=S.vil.b[+el.dataset.i];if(!b)return;if(b.bt&&el.classList.contains('vtm')){const t2=fmtT((b.bt-Date.now())/1000);if(el.textContent!==t2)el.textContent=t2}else if(S.labR&&el.classList.contains('vlab')){const t2=fmtT(Math.max(0,(S.labR.end-Date.now())/1000));if(el.textContent!==t2)el.textContent=t2}const [x,z]=hx(b.q,b.r);v.set(x,2.3,z).project(cam);el.style.left=((v.x+1)/2*r.width-22)+'px';el.style.top=((1-v.y)/2*r.height-22)+'px';if(el.style.visibility!=='visible')el.style.visibility='visible'});
  document.querySelectorAll('.vtm2').forEach(el=>{const b=S.vil.b[+el.dataset.i];if(b&&b.bt){const t2=fmtT((b.bt-Date.now())/1000);if(el.textContent!==t2)el.textContent=t2}});
}
/* a green arrow over each building that can be upgraded right now (enough gold, a free worker, castle rule met) */
const canUpB=b=>!WAR&&!RS&&!b.dmg&&b.t!=='wall'&&!isDeco(b.t)&&!b.bt&&b.l<bCap(b.t)&&S.stone>=bCost(b.t,b.l+1)&&busyB()<maxB()&&(b.t!=='hall'||!hallWait().length);
function upAllList(){return S.vil.b.filter(b=>!WAR&&!RS&&!b.dmg&&b.t!=='wall'&&!isDeco(b.t)&&!b.bt&&b.l<bCap(b.t)&&(b.t!=='hall'||!hallWait().length)).sort((x,y)=>bCost(x.t,x.l+1)-bCost(y.t,y.l+1))}
function upAll(){if(WAR||RS)return;let n=0,sp=0;const ws=[];for(const x of upAllList()){if(busyB()>=maxB())break;const c=bCost(x.t,x.l+1);if(S.stone<c)continue;if(x.t==='hall'&&n)continue;S.stone-=c;sp+=c;x.sp=(x.sp||0)+c;x.nl=x.l+1;x.bt=Date.now()+bTime(x.t,x.nl)*1000;S.stats.buys++;S.stats.builds=(S.stats.builds||0)+1;n++}
  if(n){sfx('build');vib(20);vToast(`${n} amélioration${n>1?'s':''} lancée${n>1?'s':''} · ${fmt(sp)} pierre`);try{if(V3)syncWorkers()}catch(e){}vBubbles();upAllBtn()}
  else{sfx('miss');vToast(busyB()>=maxB()?'Tes ouvriers sont tous occupés : attends la fin d\'un chantier':!upAllList().length?'Tout est déjà au niveau maximum':'Pas assez de pierre')}}
/* collect every quarry and essence well at once */
function colAll(){if(WAR||RS)return;let st=0,es=0;const el=biome(S.maxZone).el;
  for(const b of S.vil.b){if(b.bt)continue;if(b.t==='mine'){const g=Math.floor(b.st||0);if(g>=1){st+=g;b.st=0}}else if(b.t==='well'){const n=Math.floor(b.st||0);if(n>=1){es+=n;b.st-=n}}}
  if(!st&&!es){sfx('miss');vToast('Rien à récolter pour l\'instant');return}
  if(st)S.stone=(S.stone||0)+st;if(es){S.ess[el]+=es;S.stats.essG+=es}sfx('coin');if(es)setTimeout(()=>sfx('chest'),150);vib(15);dirty=true;
  vToast([st?`+${fmt(st)} pierres`:'',es?`+${es} essence ${EL[el].n}`:''].filter(Boolean).join(' · '));vBubbles();colAllBtn()}
function colAllBtn(){const b=$('vcolall');if(!b)return;const ic=b.querySelector('.colic');if(ic&&!ic.innerHTML)ic.innerHTML=STONE;b.classList.toggle('ok',S.vil.b.some(x=>!x.bt&&(x.t==='mine'||x.t==='well')&&(x.st||0)>=1))}
function upAllBtn(){const b=$('vupall');if(!b)return;const ok=S.vil.b.some(canUpB);b.classList.toggle('ok',ok)}
/* green arrows only on what can really start now: one per free worker, the castle first, then the cheapest */
function upShow(){const free=Math.max(0,maxB()-busyB());if(!free)return new Set();return new Set(S.vil.b.filter(canUpB).sort((a,c)=>(a.t==='hall'?-1:0)-(c.t==='hall'?-1:0)||bCost(a.t,a.l+1)-bCost(c.t,c.l+1)).slice(0,free))}
let vUpSig='';function vUpCheck(){if(!$('vill').classList.contains('on'))return;const us=upShow(),sg=S.vil.b.map(b=>us.has(b)?1:0).join('');if(sg!==vUpSig){vUpSig=sg;vBubbles();upAllBtn()}colAllBtn()}
/* a limited bridge between the two currencies: some adventure gold can be turned into stone each day, never enough to buy the whole village */
const xchCap=()=>Math.round(300*1.5**(hallL()-1)),xchLot=()=>Math.ceil(xchCap()/4),xchPrice=()=>Math.ceil(xchLot()*goldOf(Math.max(1,S.maxZone))*.5);
const xchLeft=()=>{if(!S.xch||S.xch.day!==dayKey())S.xch={day:dayKey(),n:0};return Math.max(0,xchCap()-S.xch.n)};
function xchHtml(){const l=xchLeft(),n=Math.min(l,xchLot()),p=xchPrice();return `<div class="vexp vxch"><div><b>Échanger de l'or contre de la pierre</b><small>${l?`Encore ${fmt(l)} pierres échangeables aujourd'hui.`:'Limite du jour atteinte, reviens demain.'} La pierre se gagne surtout avec les carrières, la défense et les attaques.</small></div><button class="buy" data-xch ${!n||S.gold<p?'disabled':''}><small>${COIN}${fmt(p)}</small><span>${STONE}+${fmt(n)}</span></button></div>`}
function vBubbles(){
  const UPS=upShow();const h=S.vil.b.map((b,i)=>{if(b.bt)return `<button class="vbub vtm" data-i="${i}" data-sel="1" aria-label="En construction">${fmtT((b.bt-Date.now())/1000)}</button>`;if(labBusy(b))return `<button class="vbub vtm vlab" data-i="${i}" aria-label="Recherche en cours">${fmtT((S.labR.end-Date.now())/1000)}</button>`;if(b.t==='mine'&&(b.st||0)>=Math.max(1,mineRate(b.l)*30))return `<button class="vbub" data-i="${i}" aria-label="Récolter la pierre">${STONE}</button>`;
    if(b.t==='well'&&(b.st||0)>=1)return `<button class="vbub" data-i="${i}" aria-label="Récolter les essences">${elIcon(biome(S.maxZone).el)}</button>`;
    if(b.dmg)return `<button class="vbub vrep" data-i="${i}" data-sel="1" aria-label="À réparer"><span class="rpic"></span></button>`;
    if(UPS.has(b))return `<button class="vbub vup" data-i="${i}" data-sel="1" aria-label="Amélioration possible"><span class="uparr"></span></button>`;return ''}).join('');
  /* rebuilt only when the bubbles themselves change: the timers tick in place (rebuilding every second made them blink) */
  const sig=h.replace(/(class="vbub (?:vtm|vtm vlab)"[^>]*>)[^<]*/g,'$1');if(sig===vBubSig&&$('vbubs').childElementCount)return;vBubSig=sig;
  setH($('vbubs'),h);if(V3)V3.bsig=null;
}
let vBubSig='';
$('vbubs').addEventListener('click',e=>{const b=e.target.closest('.vbub');if(!b)return;const x=S.vil.b[+b.dataset.i];if(x&&(x.bt||b.classList.contains('vlab')||b.classList.contains('vup')||b.classList.contains('vrep'))){vSel=+b.dataset.i;vSheet='info';vRender();return}if(x){vCollect(x);vBounce(x);vRender()}});
async function makeThumbs(){
  /* only the buildings missing from the saved pictures are drawn (a new building does not redraw all the others) */
  let need=BKEYS.filter(t=>t!=='hall');{const ch=await cget('vth7');if(ch){Object.assign(V3.thumbs,ch);need=need.filter(t=>!ch[t]);vSheetRender();if(!need.length)return}}
  const T=V3.T,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(140,140);R.outputEncoding=T.sRGBEncoding;
  const sc=new T.Scene();sc.add(new T.HemisphereLight(0xdfefff,0x4a5a3a,.75));const l=new T.DirectionalLight(0xfff0d8,1.0);l.position.set(-4,8,6);sc.add(l);
  const cam=new T.PerspectiveCamera(30,1,.1,100);
  for(const t of need){
    const g=new T.Group();const parts=bParts({t,q:t==='wall'?0:1,r:t==='wall'?2:0,l:isDeco(t)?1:2});
    for(const [n,rot,ox,oz,s,tc,py] of parts){const m=await model(n);if(tc!=null)partTint(m,tc);if(t==='wall'){if(rot==='tan')m.rotation.y=0;else m.rotation.y=Math.PI/2+(rot==='out-'?-Math.PI/3:rot==='out+'?Math.PI/3:0)}if(ox!==undefined)m.position.set(ox,py||0,oz);if(BLD[t].deco)m.scale.setScalar(fitScale(m,s||1.2));else if(t==='wall'&&s)m.scale.set(1,s,1);else if(s)m.scale.setScalar(s);g.add(m)}
    const tile=await model('hex_grass');g.add(tile);sc.add(g);
    const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).length();
    cam.position.set(c.x+sz*.55,c.y+sz*.62,c.z+sz*.95);cam.lookAt(c);R.render(sc,cam);V3.thumbs[t]=R.domElement.toDataURL('image/png');sc.remove(g);
  }
  R.dispose();cset('vth7',{...V3.thumbs});vSheetRender();
}
function specHtml(b){const L=VSPEC[b.t];if(b.l<SPECL)return `<div class="specbox off"><b>Spécialité au niveau ${SPECL}</b><small>${L.map(p=>p.n).join(' ou ')}</small></div>`;
  return `<div class="specbox"><b>Spécialité</b>${b.sp==null?'<small>Choisis comment cette tour se bat (gratuit).</small>':`<small>Changer coûte ${fmt(specCost(b))} pierres.</small>`}<div class="skrow">${L.map((p,i)=>`<button class="${b.sp===i?'on':''}" data-vspec="${i}"><b>${p.n}</b><small>${p.d}</small></button>`).join('')}</div></div>`}
function vRender(){
  $('vstone').textContent=fmt(Math.floor(S.stone||0));$('vgold').textContent=fmt(S.gold);$('vstars').textContent=fmt(S.stars);$('vtitle').textContent=`Château ${hallL()} · Ouvriers ${maxB()-busyB()}/${maxB()}`;
  $('vhint').style.display=vMode?'flex':'none';
  $('vring').style.display='none';$('vcancel').style.display=vMode&&vMode.k==='wall'?'none':'';
  if(vMode&&vMode.k==='wall'){const tl=vMode.tool;$('vhintt').textContent=tl==='erase'?'Touche un rempart (en rouge) pour le retirer : la moitié du prix est rendue.':tl==='one'?'Touche une case libre pour y poser un rempart.':!vMode.a?'Ligne : touche la case de départ.':!vMode.prev?'Ligne : touche maintenant la case d\'arrivée.':`Le tracé est en jaune : appuie sur « Construire » en bas.`}
  else if(vMode&&vMode.k==='expand'){$('vhintt').textContent=`Touche l'eau en jaune pour acheter une parcelle de 7 cases (${fmt(pcCost())} pierres)`}
  else if(vMode&&vMode.k==='edit'){$('vhintt').textContent=VED&&VED.sel?'Touche une case libre : '+(BLD[VED.sel]?BLD[VED.sel].n:''):'Touche un bâtiment pour le reprendre'}
  else if(vMode){$('vhintt').textContent=vMode.k==='place'?`Touche une case libre pour placer : ${BLD[vMode.t].n} (${fmt(bCost(vMode.t,1))} pierres)`:'Touche une case libre pour déplacer le bâtiment'}
  $('vdefn').textContent='Vague '+S.def.lvl+(isWE()?' · ×2':'');$('vdef').classList.toggle('we',isWE());
  syncV3();vBubbles();vSheetRender();try{raidBtn()}catch(e){}
}

/* village plans: three saved layouts; applying one moves every building it knows back to its saved place
   (a building built after the plan stays where it is, and nothing is ever placed outside the land) */
const PLANN=3;
function bId(b){if(!b.id){S.vil.nid=(S.vil.nid||0)+1;b.id=S.vil.nid}return b.id}
function planSave(i){if(!S.vil.plans)S.vil.plans=[];const pos={};for(const b of S.vil.b)pos[bId(b)]=[b.q,b.r,b.rot||0];S.vil.plans[i]={t:Date.now(),pos,n:S.vil.b.length};dirty=true;save();sfx('claim');vToast('Plan '+(i+1)+' enregistré');vRender()}
function planApply(i){const P=S.vil.plans&&S.vil.plans[i];if(!P)return;const key=(q,r,w)=>q+','+r+','+(w?1:0),cl=new Set(),mv=[],k0=b=>key(b.q,b.r,b.t==='wall');
  for(const b of S.vil.b){const p=b.id&&P.pos[b.id];if(p)mv.push([b,p]);else cl.add(k0(b))}
  const later=[];for(const [b,p] of mv){const k=key(p[0],p[1],b.t==='wall');if(inLand(p[0],p[1])&&!cl.has(k)){cl.add(k);b.q=p[0];b.r=p[1];b.rot=p[2]||0}else later.push(b)}
  for(const b of later){if(!cl.has(k0(b))){cl.add(k0(b));continue}const h=HEXES.find(([q,r])=>!cl.has(key(q,r,b.t==='wall')));if(h){b.q=h[0];b.r=h[1];cl.add(k0(b))}}
  dirty=true;save();sfx('build');vib(20);vToast('Plan '+(i+1)+' appliqué'+(later.length?` (${later.length} bâtiment${later.length>1?'s':''} gardé${later.length>1?'s':''} ailleurs)`:''));vSheet='';vRender()}
function plansHtml(){const L=S.vil.plans||[];return `<div class="vs-h"><div><h3>Plans du village</h3><span class="lv">${PLANN} dispositions</span></div><button class="vx" data-vclose aria-label="Fermer">✕</button></div>
  <p class="note">Enregistre la place de tous tes bâtiments, essaie autre chose, puis reviens à ton plan en un geste. Gratuit.</p><button class="vb2" data-vedit style="width:100%;margin-bottom:8px">Éditer le village : tout retirer puis replacer</button>
  ${[...Array(PLANN)].map((_,i)=>{const p=L[i];return `<div class="plrow"><div><b>Plan ${i+1}</b><small>${p?`${agoTxt(p.t)} · ${Object.keys(p.pos).length} bâtiments`:'Vide'}</small></div><button class="vb2" data-plsave="${i}">${p?'Remplacer':'Enregistrer'}</button>${p?`<button class="buy" data-plgo="${i}"><span>Appliquer</span></button>`:''}</div>`}).join('')}`}
function tresHtml(){return `<div class="tres"><b>Trésor du roi</b><small>Dépense ton or contre des bonus permanents.</small>${Object.entries(TRES).map(([k,T])=>{const l=trL(k),c=trCost(k);return `<div class="plrow"><div><b>${T.n} · niv ${l}</b><small>${T.d} : +${T.p*l} %${l<TRMAX?` → +${T.p*(l+1)} %`:''}</small></div>${l<TRMAX?`<button class="buy" data-tres="${k}" ${S.gold<c?'disabled':''}><span>${COIN}${fmt(c)}</span></button>`:'<span class="ok">Max</span>'}</div>`}).join('')}</div>`}
let vShopTab='b';
/* the six edges of the selected wall, placed as they look from the village camera: tap one to put or take away its fence */
function wallLinkHtml(b){const E=wallEdges(b);
  const bt=NB6.map(([q,r],k)=>{const [x,z]=hx(q,r),on=E.includes(k);return `<button class="wlk ${on?'on':''}" data-wed="${k}" style="left:${50+x*19}%;top:${50+z*19}%">${on?'Palissade':'Vide'}</button>`}).join('');
  return `<div class="wlinks"><b>Palissades de ce rempart</b><small>Touche un bord pour poser ou enlever sa palissade.</small><div class="wlhex"><span class="wlc">Ici</span>${bt}</div>
    <button class="vb2" data-wnl>${b.nl?'Rangée séparée · relier':'Rangée reliée · séparer'}</button><button class="vb2" data-wedring>Pareil pour toute l'enceinte</button>${(()=>{const R=wallRingOf(b),up=R.filter(x=>x.l<bCap('wall')),c=up.reduce((a,x)=>a+bCost('wall',x.l+1),0);
      return `<div class="wring"><b>Toute l'enceinte : ${R.length} rempart${R.length>1?'s':''}</b>${up.length?`<button class="buy" data-wringup data-c="${c}"><small>Améliorer les ${up.length}</small><span>${STONE}${fmt(c)}</span></button>`:''}<button class="vb2" data-wringdel>Retirer l'enceinte (+${fmt(R.reduce((a,x)=>a+refundOf(x),0))} or)</button></div>`})()}${b.ed!==undefined?'<button class="vb2" data-wedauto>Revenir en automatique</button>':'<small>Réglage automatique</small>'}</div>`}
function vSheetRender(){
  let h='';if(VED)vSheet='edit';
  if(vSheet==='edit'&&VED){h=vEdHtml()}
  else if(vSheet==='plans'){h=plansHtml()}
  else if(vSheet==='info'&&S.vil.b[vSel]){
    const b=S.vil.b[vSel],B=BLD[b.t],cap=bCap(b.t),c=bCost(b.t,b.l+1),hw=b.t==='hall'?hallWait():[],canUp=!b.bt&&b.l<cap&&!hw.length;
    h=`<div class="vs-h"><div><h3>${B.n}</h3><span class="lv">niv ${b.l}${b.t!=='wall'&&!isDeco(b.t)&&LVLN[b.l]?' · '+LVLN[b.l]:''}</span></div><button class="vx" data-vclose aria-label="Fermer">✕</button></div><p class="note">${B.d}</p>
    ${b.dmg?`<div class="hwait vdmg"><b>Endommagé par une attaque</b><small>Il ne produit plus et ne défend plus tant qu'il n'est pas réparé.</small><button class="vb2" data-vrep ${S.stone<repCost(b)?'disabled':''}>Réparer · <span class="cost">${STONE}${fmt(repCost(b))}</span></button>${dmgList().length>1?`<button class="vb2" data-vrepall2>Tout réparer (${dmgList().length}) · <span class="cost">${STONE}${fmt(dmgList().reduce((a,y)=>a+repCost(y),0))}</span></button>`:''}</div>`:''}
    <div class="chips" style="margin:8px 0"><span class="ok">${B.eff(b.l)}</span>${canUp?`<span>Niveau ${b.l+1} : ${B.eff(b.l+1)}</span>`:''}</div>
    ${canUp&&b.t!=='wall'&&!isDeco(b.t)?`<p class="uptime">⏱ Amélioration vers le niveau ${b.l+1} : <b>${fmtT(bTime(b.t,b.l+1))}</b> · occupe 1 ouvrier (${maxB()-busyB()}/${maxB()} libres)</p>`:''}
    ${VSPEC[b.t]?specHtml(b):''}${b.t==='mine'?`<p class="note">En stock : ${fmt(b.st||0)} pierres (max ${fmt(mineCap(b.l))})</p>`:''}${b.t==='well'?`<p class="note">En stock : ${Math.floor(b.st||0)} essence${(b.st||0)>=2?'s':''} (max ${3*b.l})</p>`:''}
    ${b.bt?`<div class="cons"><b>En construction vers le niveau ${b.nl} · <span class="vtm2" data-i="${vSel}">${fmtT((b.bt-Date.now())/1000)}</span></b><div class="bar"><i style="width:${Math.round(100*(1-(b.bt-Date.now())/1000/bTime(b.t,b.nl)))}%"></i></div><button class="buy" data-vskip ${S.stars<skipCost(b)?'disabled':''}><small>Terminer maintenant</small><span>${STAR}${skipCost(b)}</span></button><button class="vb2 vcancelb" data-vcanc>Annuler · rendre <span class="cost">${STONE}${fmt(bCost(b.t,b.nl))}</span></button></div>`:''}
    <div class="vbtns">${(b.t==='mine'||b.t==='well')?`<button class="buy" data-vcol><span>Récolter</span></button>`:''}
    ${hw.length&&!b.bt&&b.l<cap?`<div class="hwait"><b>Améliore d'abord les autres bâtiments (${hw.length})</b><small>Ils doivent être au niveau maximum du château (${hallL()}) : ${[...new Set(hw.map(x=>BLD[x.t].n))].slice(0,6).join(', ')}${hw.length>6?'…':''}</small><button class="vb2" data-vnext>Voir le suivant</button></div>`:''}
    ${canUp?`<button class="buy" data-vup data-c="${c}"><small>Améliorer${b.t!=='wall'?' · '+fmtT(bTime(b.t,b.l+1)):''}</small><span>${STONE}${fmt(c)}</span></button>`:!isDeco(b.t)&&!b.bt?`<button class="buy" disabled>${b.l>=cap?`<small>${b.t==='hall'?'Niveau max':'Améliore le Château'}</small><span>niv ${cap} max</span>`:hw.length?`<small>Château niveau ${b.l+1}</small><span>${STONE}${fmt(c)}</span>`:`<small>Améliorer</small><span>${STONE}${fmt(c)}</span>`}</button>`:''}
    ${b.t==='wall'?(()=>{const ws=S.vil.b.filter(x=>x.t==='wall'&&x.l<bCap('wall'));if(!ws.length)return '';const lo=Math.min(...ws.map(x=>x.l)),n=ws.filter(x=>x.l===lo).length,c=bCost('wall',lo+1);return `<button class="buy" data-vwallall data-c="${c}"><small>Tous niv ${lo} → ${lo+1} (${n})</small><span>${STONE}${fmt(c)} ch.</span></button>`})():''}
    ${skinOk(b)&&S.skins&&Object.keys(SKINS).some(k=>S.skins[k])?`<div class="skinbox"><b>Apparence</b><div class="skrow"><button class="${!b.sk?'on':''}" data-skin="">Normale</button>${Object.keys(SKINS).filter(k=>S.skins[k]).map(k=>`<button class="${b.sk===k?'on':''}" data-skin="${k}">${SKINS[k].n}</button>`).join('')}</div><button class="vb2" data-skinall="${b.sk||''}">Pareil pour tout le village</button><small>${Object.keys(SKINS).filter(k=>S.skins[k]).map(k=>SKINS[k].d).join(' · ')}</small></div>`:''}${b.t==='lab'&&b.l>0&&!b.bt?labHtml():''}${b.t==='wall'?wallLinkHtml(b):''}${b.t!=='wall'&&wallAt(b.q,b.r)?'<button class="vb2" data-vselwall>Rempart de cette case</button>':''}${b.t==='wall'?'<button class="vb2" data-vwalls>Outils remparts</button>':''}<button class="vb2" data-vrot>Tourner ↻</button><button class="vb2" data-vmove>Déplacer</button>${b.t!=='hall'?`<button class="vb2" data-vsell>Démolir</button>`:''}</div>`;
  }else if(vSheet==='wall'&&vMode&&vMode.k==='wall'){
    const n=bCount('wall'),mx=bMax('wall'),c=bCost('wall',1),left=mx-n,tl=vMode.tool;
    const ringFree=landEdge().filter(h=>hexFreeFor(...h,'wall')).length,rn=Math.max(0,Math.min(ringFree,left,Math.floor(S.stone/c)));
    const ws=S.vil.b.filter(x=>x.t==='wall'&&x.l<bCap('wall')),lo=ws.length?Math.min(...ws.map(x=>x.l)):0,grp=ws.filter(x=>x.l===lo).length,uc=lo?bCost('wall',lo+1):0;
    h=`<div class="vs-h"><div><h3>Remparts</h3><span class="lv">${n} / ${mx}</span></div><button class="vx" data-vclose aria-label="Fermer">✕</button></div>
    <button class="big wbig" data-wring ${rn?'':'disabled'}>Entourer tout le terrain<small>${ringFree?`${rn} morceau${rn>1?'x':''} · ${fmt(rn*c)} pierres`:'Le tour est déjà complet'}</small></button>
    <div class="wtools">${[['one','Un par un','Touche une case'],['line','Ligne','Départ puis arrivée'],['erase','Retirer','Rend 50 %']].map(([k,a,d])=>`<button class="wt ${tl===k?'on':''}" data-wtool="${k}"><b>${a}</b><small>${d}</small></button>`).join('')}</div>
    ${(()=>{const u=wallUndoList();return u.length?`<div class="wconf"><button class="vb2 wundo" data-wundo>↶ Annuler la dernière pose : ${u.length} rempart${u.length>1?'s':''} (+${fmt(u.length*S.vil.wu.c)} or)</button></div>`:''})()}
    ${tl==='line'&&vMode.prev?`<div class="wconf"><button class="buy" data-wok><small>Construire ${vMode.prev.length}</small><span>${STONE}${fmt(vMode.prev.length*c)}</span></button><button class="vb2" data-wredo>Recommencer</button></div>`:''}
    ${grp?`<div class="wconf"><button class="buy" data-vwallall data-c="${uc}"><small>Améliorer ${grp} rempart${grp>1?'s':''} niv ${lo} → ${lo+1}</small><span>${STONE}${fmt(uc)} chacun</span></button></div>`:''}
    <p class="note">${fmt(c)} or le morceau, construit tout de suite. Les remparts bloquent les squelettes pendant les raids (ils doivent les casser pour entrer) et donnent des PV au village en défense. Il en reste ${left} à poser (plus avec un Château plus haut).</p>`;
  }else if(vSheet==='story'){h=storyHtml();
  }else if(vSheet==='war'){
    h=warHtml();
  }else if(vSheet==='raid'){
    const R=raidState(),s=Math.max(0,(R.next-Date.now())/1000);
    h=`<div class="vs-h"><h3>Raids de squelettes</h3><button class="vx" data-vclose aria-label="Fermer">✕</button></div>
    ${raidDone()?'':kingNext()?'<p class="kingtag">Cette semaine : le prochain raid est le <b>Raid du Roi</b> (plus de squelettes et un boss). Gagne-le pour un paquet épique.</p>':'<p class="note">Raid du Roi de la semaine déjà vaincu. Le prochain arrive lundi.</p>'}
    <div class="raidinfo"><div class="rbig">Niv ${Math.min(R.lvl,RAIDMAX)}</div><p class="note" style="margin:0">${raidDone()?'<b>Les 20 niveaux de raids sont vaincus : plus aucun raid ne viendra.</b>':`Prochain raid dans <b>${fmtT(s)}</b> (niveau ${R.lvl} / ${RAIDMAX}).`}<br>${R.wins||0} repoussé${(R.wins||0)>1?'s':''} · ${R.losses||0} perdu${(R.losses||0)>1?'s':''}</p></div>
    <p class="note">Les squelettes arrivent de l'eau et attaquent tes bâtiments. Lumi sort du Château pour les combattre (${fmt(heroRaidDps())} dégâts/s, ${fmt(heroRaidHp())} PV, plus fort avec un Château plus haut) : touche un squelette pour qu'il le cible. Tes tours et tes remparts l'aident. Gagne pour de la pierre, de l'or et des étoiles ; perds et ils pillent tes carrières et une partie de ta pierre.</p>
    <h4 style="margin:12px 0 6px">Squelettes</h4><div class="rtypes">${RTYPES.concat(['boss','liche']).map(k=>{const E=ETY[k],ok=!E.u||E.u<=R.lvl;return `<div class="${ok?'':'off'}"><b>${E.n}</b><small>${ok?E.d:'À partir du raid '+E.u}</small></div>`}).join('')}</div>
    ${raidDone()?siegeHtml():'<button class="big" data-vraidgo style="margin-top:8px">Défendre maintenant</button>'}`;
  }else if(vSheet==='shop'){
    const ex=S.vil.ex||0,ec=exCost(ex);
    h=`<div class="vs-h"><h3>Construire</h3><button class="vb2 vplanb" data-vedit>Éditer le village</button><button class="vb2 vplanb" data-vplans>Plans</button><button class="vx" data-vclose aria-label="Fermer">✕</button></div><div class="vexp"><div><b>Agrandir le terrain</b><small>Choisis où : une parcelle de 7 cases à la fois, sans limite. Chaque parcelle peut cacher une surprise ! (${HEXES.length} cases)</small></div><button class="buy" data-vexp data-c="${pcCost()}"><span>${STONE}${fmt(pcCost())}</span></button></div>${xchHtml()}<div class="seg" style="margin:6px 0"><button class="${vShopTab!=='d'?'on':''}" data-vstab="b">Bâtiments</button><button class="${vShopTab==='d'?'on':''}" data-vstab="d">Décorations (${vDeco()})</button></div>${vShopTab==='d'?'<p class="note">Chaque décoration donne +0,5 % d\'or dans l\'aventure (40 au maximum). Construites tout de suite, sans ouvrier.</p>':''}<div class="shop">`+BKEYS.filter(t=>t!=='hall'&&(vShopTab==='d'?isDeco(t):!isDeco(t))).map(t=>{
      const B=BLD[t],mx=bMax(t),n=bCount(t),lock=mx<=0,full2=n>=mx,c=bCost(t,1);
      return `<button class="sh ${lock||full2?'off':''}" data-vbuy="${t}" ${lock||full2||S.stone<c?'disabled':''}>${V3&&V3.thumbs[t]?`<img src="${V3.thumbs[t]}" alt="">`:icon(B.i,'#ffc93c')}<b>${B.n}</b><small>${lock?`Château niv ${bUnlock(t)}`:`${n} / ${mx}${!isDeco(t)&&t!=='wall'?' · ⏱ '+fmtT(bTime(t,1)):' · immédiat'}`}</small><span>${STONE}${fmt(c)}</span></button>`}).join('')+`</div><p class="note">Améliore le Château de Lumi pour construire plus de bâtiments et monter leur niveau.</p>${lvlLegend()}`;
  }else if(vSheet==='arm'){
    const w=eqW(),owned=WEAP.filter(x=>wLvl(x.k)).length;
    h=`<div class="vs-h"><h3>Armurerie</h3><button class="vx" data-vclose aria-label="Fermer">✕</button></div>${tresHtml()}<p class="note" style="margin-bottom:8px">${owned} / ${WEAP.length} armes. L'arme équipée renforce tes coups dans l'aventure et arme ta troupe en défense. Les caisses des défenses en donnent de nouvelles.</p>
    <div class="row"><div class="ic" style="background:${RAR[w.r].c}">${weaponImg(w)}</div><div class="tx"><b>${w.n}</b><span class="lv">niv ${Math.max(1,wLvl(w.k))}/10</span><small>Aventure : coups +${Math.round(eqTap()*100)} %. Défense : ${fmt(wDmg(w))} dégâts, ${w.rate} tirs/s, ${PATN[w.pat]}.</small></div></div>
    <div class="arm">${WEAP.map(x=>{const l=wLvl(x.k),on=x.k===w.k;return `<button class="wp ${on?'on':''} ${l?'':'lock'}" data-weq="${x.k}" style="--rc:${RAR[x.r].c}">${weaponImg(x,!l)}<b>${l?x.n:'???'}</b><small>${RAR[x.r].n}${l?` · niv ${l}`:''}</small>${on?'<i>Équipée</i>':''}</button>`}).join('')}</div>`;
  }
  if(!(vSheet==='war'&&document.activeElement&&document.activeElement.tagName==='INPUT'&&$('vsheet').contains(document.activeElement)))setH($('vsheet'),h);$('vsheet').classList.toggle('on',!!h);
  document.querySelectorAll('#vsheet [data-c]').forEach(x=>{x.disabled=S.stone<+x.dataset.c});
  document.querySelectorAll('#vsheet [data-vbuy]').forEach(x=>{const t=x.dataset.vbuy;x.disabled=bMax(t)<=0||bCount(t)>=bMax(t)||S.stone<bCost(t,1)});
}
let vilJ=0;function openVillage(){
  if(Date.now()-vilJ>600000){vilJ=Date.now();setTimeout(()=>sfx('mvil'),500)}
  if(!S.vil.hex)migrateVil();
  vGrid();if(V3&&V3.bgR!==LANDSIG)vBuildBg();raidState();
  if(V3&&V3.lost){v3Revive();return}
  if(V3&&S.opt&&S.opt.lite&&!V3.q.eco)v3Eco(true);
  try{wevShow()}catch(e){}try{wfIntro()}catch(e){}
  S.tutV=1;amb(true);vTick();setTimeout(preDef,3000);vSel=-1;vMode=null;vSheet='';$('vill').classList.add('on');sfx('ui');
  if(!S.stoneTip){S.stoneTip=1;setTimeout(()=>{helpModal(`<h2>La pierre</h2><p>Le village a sa propre monnaie : la <b>pierre</b> ${STONE}. Elle paie les bâtiments, les remparts, le laboratoire et les parcelles, et elle n'est pas perdue à la Renaissance.</p><p class="note" style="text-align:left">Pour en gagner : récolte tes <b>carrières</b>, défends le village, repousse les raids et attaque d'autres villages. Tu peux aussi échanger un peu d'or chaque jour (menu Construire).</p><button class="big" data-close>Compris</button>`)},900)}
  initV3().then(()=>{if(V3&&$('vill').classList.contains('on')){V3.renderer.setAnimationLoop(v3Frame);vRender()}});vRender();
}
function closeVillage(){if(VED)vEdDone();if(raidLive()){vToast(RS&&RS.war?'Termine ton attaque d\'abord !':'Impossible de partir pendant un raid !');sfx('miss');return}amb(false);$('vill').classList.remove('on');if(V3)V3.renderer.setAnimationLoop(null)}
function vCollect(b){
  if(b.t==='mine'){const g=Math.floor(b.st||0);if(g<1)return;S.stone=(S.stone||0)+g;b.st=0;sfx('coin');vToast('+'+fmt(g)+' pierres')}
  else{const n=Math.floor(b.st||0);if(n<1)return;const el=biome(S.maxZone).el;S.ess[el]+=n;S.stats.essG+=n;b.st-=n;sfx('chest');vToast(`+${n} essence ${EL[el].n}`)}
  dirty=true;
}
function vToast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;$('vtoasts').appendChild(d);setTimeout(()=>d.remove(),2600)}
$('vill').addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b||b.disabled)return;
  if(b.closest('#warui')){if(b.dataset.wm)warMode(b.dataset.wm);return}
  if(VED&&b.id==='vcancel'){vEdCancel();return}
  if(VED&&!b.closest('#vsheet')&&b.id!=='vadv'){vToast('Termine d\'abord l\'édition du village');sfx('miss');return}
  if(raidLive()&&b.id!=='vadv'){if(b.id!=='vraidb')vToast(RS&&RS.war?'Termine ton attaque d\'abord !':'Défends ton village d\'abord !');return}
  if(b.dataset.vclose!==undefined){vSheet='';vSel=-1;if(vMode&&vMode.k==='wall')vMode=null}
  else if(b.id==='vadv'){closeVillage();sfx('ui');full=true;return}
  else if(b.id==='vshop'){vSheet=vSheet==='shop'?'':'shop';vSel=-1;vMode=null;sfx('ui')}
  else if(b.dataset.tres){const k=b.dataset.tres,c=trCost(k);if(trL(k)>=TRMAX||S.gold<c){sfx('miss');return}S.gold-=c;if(!S.tres)S.tres={};S.tres[k]=trL(k)+1;dirty=true;sfx('relic');vib(20);vToast(TRES[k].n+' niveau '+trL(k))}
  else if(b.id==='varm'){vSheet=vSheet==='arm'?'':'arm';vSel=-1;vMode=null;sfx('ui')}
  else if(b.id==='vdef'){vSheet='';vMode=null;startDef();return}
  else if(b.id==='vcancel'){vMode=null}
  else if(b.dataset.vbuy==='wall'||b.dataset.vwalls!==undefined){vMode={k:'wall',tool:'one',a:null,prev:null};vSheet='wall';vSel=-1;sfx('ui')}
  else if(b.dataset.vbuy){vMode={k:'place',t:b.dataset.vbuy};vSheet='';vSel=-1;sfx('ui')}
  else if(b.dataset.wtool){vMode={k:'wall',tool:b.dataset.wtool,a:null,prev:null};sfx('ui')}
  else if(b.dataset.wring!==undefined){wallRing()}
  else if(b.dataset.wundo!==undefined){wallUndo()}
  else if(b.dataset.story!==undefined){storyAttack(+b.dataset.story);return}
  else if(b.dataset.xch!==undefined){const n=Math.min(xchLeft(),xchLot()),p=xchPrice();if(!n||S.gold<p)return;S.gold-=p;S.stone=(S.stone||0)+n;S.xch.n+=n;sfx('coin');vToast(`+${fmt(n)} pierres`);dirty=true}
  else if(b.dataset.vnext!==undefined){const w=hallWait()[0];if(w){vSel=S.vil.b.indexOf(w);vSheet='info';sfx('ui')}}
  else if(b.dataset.wok!==undefined){if(vMode&&vMode.prev){placeWalls(vMode.prev);vMode.a=null;vMode.prev=null}}
  else if(b.dataset.wredo!==undefined){if(vMode){vMode.a=null;vMode.prev=null}}
  else if(b.id==='vring'){wallRing();if(bCount('wall')>=bMax('wall'))vMode=null}
  else if(b.dataset.vexp!==undefined){if(S.stone<pcCost()){vToast('Pas assez de pierre');sfx('miss');return}vMode={k:'expand'};vSheet='';vSel=-1;sfx('ui')}
  else if(b.dataset.vwallall!==undefined){const ws=S.vil.b.filter(x=>x.t==='wall'&&x.l<bCap('wall')),lo=Math.min(...ws.map(x=>x.l)),grp=ws.filter(x=>x.l===lo),c=bCost('wall',lo+1);let n=0;for(const x of grp){if(S.stone<c)break;S.stone-=c;x.sp=(x.sp||0)+c;x.l++;n++}if(n){sfx('build');vib(20);vToast(`${n} rempart${n>1?'s':''} passé${n>1?'s':''} au niveau ${lo+1}`)}}
  else if(b.dataset.glogin!==undefined){googleLogin();return}
  else if(b.dataset.oreg!==undefined){onlRegister($('pname')&&$('pname').value);return}
  else if(b.dataset.orefresh!==undefined){onlRefresh(true,true);return}
  else if(b.dataset.wv){warV=b.dataset.wv;if(warV==='s'&&!ONL.tgt&&!ONL.match){const pl=(ONL.players||[]).filter(x=>x.id!==S.acct.id);const q=pl.length&&matchPick(pl);ONL.match=q&&q.id}sfx('ui');$('vsheet').scrollTop=0}
  else if(b.dataset.wtab){warTab=b.dataset.wtab;sfx('ui')}
  else if(b.dataset.wtgt!==undefined){ONL.tgt=b.dataset.wtgt||null;warV=ONL.tgt?'t':'s';sfx('ui');$('vsheet').scrollTop=0}
  else if(b.dataset.ofadd){const f=frGet();if(!f.includes(b.dataset.ofadd))f.push(b.dataset.ofadd);sfx('coin');vToast(pName(b.dataset.ofadd)+' ajouté à tes amis')}
  else if(b.dataset.dlogall!==undefined){showModal(`<h2>Attaques subies</h2><div class="dlogfull">${(S.dhist||[]).map(dlogRow).join('')}</div><button class="big alt" data-close style="margin-top:8px">Fermer</button>`);return}
  else if(b.dataset.ofdel){S.friends=frGet().filter(x=>x!==b.dataset.ofdel);sfx('miss')}
  else if(b.dataset.osearch!==undefined){const pl=(ONL.players||[]).filter(x=>x.id!==S.acct.id);if(!pl.length)return;ONL.mLast=ONL.match;const p=matchPick(pl);ONL.match=p&&p.id;sfx('ui');vRender();return}
  else if(b.dataset.olbshow!==undefined){ONL.showLb=true;sfx('ui');vRender();return}
  else if(b.dataset.olbhide!==undefined){ONL.showLb=false;sfx('ui');vRender();return}
  else if(b.dataset.oatk){onlAttack(b.dataset.oatk);return}
  else if(b.dataset.ogift){const id=b.dataset.ogift;ONL.sent.push(id);onlCall('send_gift',{p_to:id},'Cadeau envoyé à '+pName(id));return}
  else if(b.dataset.olb){ONL.lb=b.dataset.olb;sfx('ui');vRender();return}
  else if(b.dataset.ojoin){onlCall('join_clan',{p_clan:b.dataset.ojoin},'Bienvenue dans le clan !');return}
  else if(b.dataset.cbgo!==undefined){cbStart();return}
  else if(b.dataset.cbclaim!==undefined){if(S.cbW===weekId())return;S.cbW=weekId();S.epacks=(S.epacks||0)+1;S.stars+=25;toast('Boss du clan vaincu : paquet épique et 25 étoiles !','');sfx('relic');dirty=true;vRender();return}
  else if(b.dataset.oleave!==undefined){onlCall('leave_clan',{},'Tu as quitté le clan');return}
  else if(b.dataset.oclan!==undefined){const n=($('clanname')&&$('clanname').value||'').trim();if(n.length<2){vToast('Nom trop court');return}onlCall('create_clan',{p_name:n},'Clan créé !');return}
  else if(b.dataset.oclanq!==undefined){if(S.clanQ===weekId())return;S.clanQ=weekId();const st=200*hallL();S.stone=(S.stone||0)+st;S.stars+=20;toast(`Quête de clan : +${fmt(st)} pierres, +20 étoiles`,'');sfx('relic');dirty=true;vRender();return}
  else if(b.dataset.oclanw!==undefined){if(S.clanW===weekId())return;S.clanW=weekId();S.epacks=(S.epacks||0)+1;toast('Paquet épique du clan gagné !','');sfx('relic');dirty=true;vRender();return}
  else if(b.id==='vptb'){if(S.maxZone<PTUNLOCK){vToast('Le portail s\'ouvre à la zone '+PTUNLOCK);return}if(ptGet().runs>=PTRUNS){vToast('Plus de passage aujourd\'hui, reviens demain');return}closeVillage();ptStart();return}
  else if(b.id==='vdgb'){if(S.maxZone<DGUNLOCK){vToast('Le donjon s\'ouvre à la zone '+DGUNLOCK);return}if(dgGet().runs>=DGRUNS){vToast('Plus d\'entrée aujourd\'hui, reviens demain');return}closeVillage();dgStart();return}
  else if(b.dataset.lab){const k=b.dataset.lab,l=tLvl(k),c=labCost(k,l+1);if(S.labR||l>=labMax()||S.stone<c)return;S.stone-=c;S.labR={k,to:l+1,end:Date.now()+labTime(l+1)*1000};try{if(V3)syncWorkers()}catch(e){}sfx('build');vToast(`Recherche lancée : ${TRP[k].n} niveau ${l+1}`)}
  else if(b.dataset.labskip!==undefined){const R=S.labR;if(!R)return;const c=Math.max(2,Math.ceil((R.end-Date.now())/120000));if(S.stars<c)return;S.stars-=c;R.end=Date.now();labTick()}
  else if(b.dataset.cdk){const id=b.dataset.cdk;let d=cdeckGet();if(d.includes(id))d=d.filter(x=>x!==id);else if(d.length<CDECK)d.push(id);else{vToast('Deck de combat plein : retire d\'abord une carte');sfx('miss');return}S.cdeck=d;sfx('ui')}
  else if(b.dataset.arm){const [k,d]=b.dataset.arm.split(':'),a=armyGet();a[k]=Math.max(0,(a[k]||0)+(+d));if(armyUsed(a)<=armyCap()){S.army=a;sfx('ui')}else sfx('miss')}
  else if(b.id==='vtdb'){if(RS)return;tdAsk();return}
  else if(b.id==='vupall'){upAll()}
  else if(b.dataset.vrep!==undefined){const x=S.vil.b[vSel];if(x&&repairOne(x))vToast(BLD[x.t].n+' réparé')}
  else if(b.dataset.vrepall2!==undefined){repairAll()}
  else if(b.id==='vcolall'){colAll()}
  else if(b.id==='vstb'){vSheet=vSheet==='story'?'':'story';vSel=-1;vMode=null;sfx('ui');if(vSheet)tutoOnce('story',...TUTO.story)}
  else if(b.id==='vnext'){nextShow();return}
  else if(b.id==='vwarb'){onlRefresh();vSheet=vSheet==='war'?'':'war';warV='home';ONL.tgt=null;vSel=-1;vMode=null;sfx('ui')}
  else if(b.dataset.wshare!==undefined){warShare();return}
  else if(b.dataset.wattack!==undefined){const o=warImport(warDecode($('wcode').value||window.__wcode||''));if(o)warStart(o);return}
  else if(b.id==='vraidb'){vSheet=vSheet==='raid'?'':'raid';vSel=-1;vMode=null;sfx('ui')}
  else if(b.dataset.vraidgo!==undefined){if(!raidLive()){vSheet='';raidStart(true)}}
  else if(b.dataset.vup!==undefined){const x=S.vil.b[vSel],c=bCost(x.t,x.l+1);if(x.dmg){vToast('Répare d\'abord ce bâtiment');sfx('miss');return}if(x.bt||S.stone<c||x.l>=bCap(x.t)||(x.t==='hall'&&hallWait().length))return;if(x.t==='wall'){S.stone-=c;x.sp=(x.sp||0)+c;x.l++;sfx('build');vib(15)}else if(busyB()>=maxB()){vToast('Tes ouvriers sont tous occupés : attends la fin d\'un chantier');sfx('miss')}else{S.stone-=c;x.sp=(x.sp||0)+c;x.nl=x.l+1;x.bt=Date.now()+bTime(x.t,x.nl)*1000;S.stats.buys++;S.stats.builds=(S.stats.builds||0)+1;sfx('build');vib(20);vToast(`Construction lancée : ${fmtT(bTime(x.t,x.nl))}`)}}
  else if(b.dataset.vcanc!==undefined){const x=S.vil.b[vSel];if(!x||!x.bt)return;const c=bCost(x.t,x.nl);S.stone=(S.stone||0)+c;x.sp=Math.max(0,(x.sp||0)-c);
    if(!x.l){S.vil.b.splice(vSel,1);vSel=-1;vSheet=''}else{delete x.bt;delete x.nl}try{if(V3)syncWorkers()}catch(e){}sfx('miss');vToast(`Chantier annulé : +${fmt(c)} pierres`)}
  else if(b.dataset.vskip!==undefined){const x=S.vil.b[vSel];if(!x||!x.bt)return;const k=skipCost(x);if(S.stars<k)return;S.stars-=k;x.bt=Date.now();vTick();sfx('evolve')}
  else if(b.dataset.vstab){vShopTab=b.dataset.vstab;sfx('ui');vSheetRender();return}
  else if(b.dataset.wed!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){wallEdgeToggle(x,+b.dataset.wed);sfx('build');vib(8)}}
  else if(b.dataset.wedring!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){const n=wallEdgeRing(x);vToast(n>1?`Réglage copié sur ${n} remparts de l'enceinte`:'Ce rempart est seul dans son enceinte');sfx('build')}}
  else if(b.dataset.wringup!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){let n=0;for(const y of wallRingOf(x).sort((a,c)=>a.l-c.l)){if(y.l>=bCap('wall'))continue;const c=bCost('wall',y.l+1);if(S.stone<c)break;S.stone-=c;y.sp=(y.sp||0)+c;y.l++;n++}if(n){sfx('build');vib(20);vToast(`${n} rempart${n>1?'s':''} amélioré${n>1?'s':''}`)}else{sfx('miss');vToast('Pas assez de pierre')}}}
  else if(b.dataset.wringdel!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){const R=new Set(wallRingOf(x));let g=0;for(const y of R)g+=refundOf(y);S.stone+=g;S.vil.b=S.vil.b.filter(y=>!R.has(y));vSel=-1;vSheet='';sfx('miss');vib(15);vToast(`${R.size} rempart${R.size>1?'s':''} retiré${R.size>1?'s':''} : +${fmt(g)} pierres`)}}
  else if(b.dataset.wnl!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){const on=!x.nl,seen=new Set([x]),q=[x];while(q.length){const y=q.pop();for(const o of NB6){const z=wallAt(y.q+o[0],y.r+o[1]);if(z&&!seen.has(z)){seen.add(z);q.push(z)}}}
    for(const y of seen){if(on)y.nl=1;else delete y.nl}vToast(on?`${seen.size} remparts : rangée séparée`:`${seen.size} remparts : rangée reliée`);sfx('build')}}
  else if(b.dataset.vselwall!==undefined){const x=S.vil.b[vSel];const w=x&&wallAt(x.q,x.r);if(w){vSel=S.vil.b.indexOf(w);sfx('ui')}}
  else if(b.dataset.skin!==undefined){const x=S.vil.b[vSel];if(x&&skinOk(x)&&(!b.dataset.skin||(S.skins&&S.skins[b.dataset.skin]))){if(b.dataset.skin)x.sk=b.dataset.skin;else delete x.sk;sfx('build')}}
  else if(b.dataset.skinall!==undefined){const k=b.dataset.skinall;if(k&&!(S.skins&&S.skins[k]))return;for(const x of S.vil.b)if(skinOk(x)){if(k)x.sk=k;else delete x.sk}vToast(k?'Tout le village passe en '+SKINS[k].n:'Apparence normale partout');sfx('build')}
  else if(b.dataset.wedauto!==undefined){const x=S.vil.b[vSel];if(x){delete x.ed;sfx('ui')}}
  else if(b.dataset.vspec!==undefined){const x=S.vil.b[vSel],k=+b.dataset.vspec;if(x&&VSPEC[x.t]&&x.l>=SPECL&&x.sp!==k){const c=x.sp==null?0:specCost(x);if(S.stone<c){vToast('Pas assez de pierre');return}S.stone-=c;x.sp=k;dirty=true;save();sfx('relic');vib(20);vToast('Spécialité : '+VSPEC[x.t][k].n)}}
  else if(b.dataset.djgo!==undefined){djStart();return}
  else if(b.dataset.vplans!==undefined){vSheet='plans';vSel=-1;vMode=null;sfx('page')}
  else if(b.dataset.plsave!==undefined){planSave(+b.dataset.plsave)}
  else if(b.dataset.plgo!==undefined){planApply(+b.dataset.plgo)}
  else if(b.dataset.vrot!==undefined){const x=S.vil.b[vSel];x.rot=((x.rot||0)+1)%6;sfx('rotate');vib(8)}
  else if(b.dataset.vmove!==undefined){vMode={k:'move',idx:vSel};vSheet=''}
  else if(b.dataset.vsell!==undefined){const x=S.vil.b[vSel];if(x.t==='hall')return;const r=refundOf(x);S.stone+=r;S.vil.b.splice(vSel,1);vSel=-1;vSheet='';sfx('miss');vToast('+'+fmt(r)+' pierres rendues')}
  else if(b.dataset.vcol!==undefined){vCollect(S.vil.b[vSel])}
  else if(b.dataset.weq&&wLvl(b.dataset.weq)){S.def.eq=b.dataset.weq;sfx('relic');HB=null;renderHero()}
  dirty=true;vRender();
});
function villageSVG(){
  const bi0=Math.floor((S.def.lvl-1)/3)%DEFB,b=BIOMES[bi0];
  if(BGI&&BGI[bi0])return `<img src="${BGI[bi0]}" alt="" style="display:block;width:100%;height:130px;object-fit:cover;object-position:50% 70%">`;
  return '';
}

