/* ---------- 1v1 duels (v1.14): your hero and allies against a real player, clicker style, over Supabase Realtime ----------
   Tap anywhere to hit (spam allowed), each tap fills the ultimate gauge; when full, the ultimate asks for a well-timed tap.
   Each player owns their own health: the attacker sends the damage, the defender applies it and sends back its health.
   Everyone online listens on the lobby topic atk-duel, so a player searching is announced to the others. */
const DM={st:'',lob:null,room:null,id:'',to:0,seekT:0,hiT:0,inv:null,peer:null,pend:null,lastHi:0,ads:{}};
const DULT=55,DCOL={base:'#ffd23f',guerrier:'#ff8a3d',mage:'#b07cff',rodeur:'#5fd068'};
const dMyId=()=>S.acct&&S.acct.id?String(S.acct.id).slice(0,40):(DM.id||(DM.id='g'+Math.random().toString(36).slice(2,12)));
const dMyName=()=>String(S.acct&&S.acct.name||S.pname||'Lumi').replace(/[<>&"]/g,'').slice(0,16);
const dAlN=()=>(S.comp||[]).filter(x=>x>0).length;
const dAlMult=()=>.35+.05*Math.min(8,dAlN());
const dMyAl=()=>COMPS.map((_,i)=>i).filter(i=>S.comp[i]>0).sort((a,b)=>compDps(b)-compDps(a)).slice(0,3);
function dAllies(a){return (Array.isArray(a)?a:[]).filter(i=>COMPS[i|0]).slice(0,3).map(i=>`<span>${compImg(i|0)}</span>`).join('')}
function dProf(){const o=myDuel();o.n=dMyName();o.al=dMyAl();return o}
function dOk(o){if(!o||typeof o!=='object'||!FORMS[o.f]||typeof o.p!=='number'||!isFinite(o.p))return null;
  return{v:1,n:String(o.n||'Joueur').replace(/[<>&"]/g,'').slice(0,16),f:o.f,p:Math.max(0,Math.min(9999,o.p)),a:Math.max(0,Math.min(20,o.a|0)),o:OFFH.find(x=>x.k===o.o)?o.o:'',ol:Math.max(0,Math.min(10,o.ol|0)),c:DCLS[o.c]?o.c:'base',k:COLORS[o.k]?o.k:S.color,l:o.l|0,al:Array.isArray(o.al)?o.al.slice(0,3).map(x=>x|0):[]}}
const dRoomId=()=>'dv'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const dEsc=t=>String(t==null?'':t).replace(/[<>&"]/g,'');

/* ===== fight ===== */
function duelStart(o,net,mode){
  if(!o){toast('Code de duel invalide','');sfx('miss');return}
  gearInit();const me=dProf(),k=Math.min(4,Math.max(.25,1.08**(me.p-o.p))),h=[duelHp(me.a,me.o,me.ol)*6,duelHp(o.a,o.o,o.ol)*6];
  DU={o,me,net:net||null,train:mode==='train',hp:h.slice(),max:h.slice(),shown:[-1,-1],t:45,atk:[60*k,60/k],ch:0,cdn:3,acc:0,sendT:0,allyT:1.2,last:performance.now(),lastTap:0,seen:Date.now(),fin:null,qte:null,busy:0,botT:.6,botCh:0,botAl:1.2,over:false,taps:0,pg:0};
  const c=DCOL[me.c]||'#ffd23f';
  $('duel').classList.add('on');
  $('duel').innerHTML=`<div class="dtop"><div class="dside"><b>${dEsc(me.n)}</b><small>Puissance ${me.p}</small><div class="dhp"><s id="dt0"></s><i id="dh0"></i></div></div><div id="dtime">45</div><div class="dside r"><b>${dEsc(o.n)}</b><small>Puissance ${o.p}</small><div class="dhp"><s id="dt1"></s><i id="dh1"></i></div></div></div>
  <div class="darena" id="darena">${net?'<div class="dlive">● En direct</div>':DU.train?'<div class="dlive tr">Entraînement</div>':''}
  <div class="dfig" id="df0"><div class="dfi">${HB&&HB.cv?'<canvas id="dcv" width="220" height="240"></canvas>':heroImg(curForm())}</div></div><div class="dfig r" id="df1"><div class="dfi">${heroImg(o.f)}</div></div>
  <div class="dal" id="dal0">${dAllies(me.al)}</div><div class="dal r" id="dal1">${dAllies(o.al)}</div>
  <div id="dfx"></div><div id="dtap"><b>TAPE !</b><small>Tape partout, le plus vite possible</small></div><div id="dcd">3</div></div>
  <div class="dult" style="--uc:${c}"><div class="dug"><i id="dug"></i><span id="dul">Ultime 0 %</span></div><button id="dub" class="big epic" disabled>ULTIME<small>${DCLS[me.c].n}</small></button></div>
  <div id="dqte" style="--uc:${c}"><div class="dqt"></div><div class="dqr" id="dqr"></div><b>Tape quand le cercle touche la cible !</b></div>
  <div id="dufx"></div><button id="dquit" aria-label="Abandonner">✕</button>`;
  const f1=$('df1').querySelector('img,svg');if(f1)f1.style.filter=`drop-shadow(0 0 8px ${COLORS[o.k]?COLORS[o.k].c:'#fff'})`;
  sfx('boss');vib(40);requestAnimationFrame(duelLoop)}
function dPop(side,txt,cls){const fx=$('dfx');if(!fx)return;if(fx.childElementCount>18)fx.firstChild.remove();
  const d=document.createElement('div');d.className='dnum '+(cls||'');d.textContent=txt;d.style.left=(side?70:28)+(Math.random()*16-8)+'%';d.style.top=(30+Math.random()*16)+'%';fx.appendChild(d);setTimeout(()=>d.remove(),800)}
function dAnim(id,kf,ms){const e=$(id);if(e&&e.animate)try{e.animate(kf,{duration:ms,easing:'ease-out'})}catch(x){}}
const dLunge=s=>{const e=$('df'+s);if(e&&e.firstElementChild&&e.firstElementChild.animate)e.firstElementChild.animate([{transform:'translateX(0)'},{transform:'translateX(16px)'},{transform:'translateX(0)'}],{duration:120})};
const dOuch=s=>dAnim('df'+s,[{filter:'brightness(2.2)'},{filter:'brightness(1)'}],180);
function dSpark(x,y,big){const a=$('darena');if(!a)return;const r=a.getBoundingClientRect(),d=document.createElement('i');d.className='dspk'+(big?' big':'');d.style.left=(x-r.left)+'px';d.style.top=(y-r.top)+'px';a.appendChild(d);setTimeout(()=>d.remove(),350)}
/* damage I deal to the other side */
function dDeal(d){if(DU.net){DU.hp[1]=Math.max(1,DU.hp[1]-d);DU.acc+=d}else{DU.hp[1]=Math.max(0,DU.hp[1]-d);if(DU.hp[1]<=0)duelEnd(true)}dOuch(1)}
/* damage I take (from the network or from the training shadow) */
function dHurt(d,label,big,cap){if(!DU||DU.over||DU.t<=0||!(d>0))return;d=Math.min(d,DU.max[0]*(cap||.25));
  DU.hp[0]=Math.max(0,DU.hp[0]-d);dPop(0,(label?label+' ':'')+fmt(Math.round(d)),big?'big':'');dLunge(1);dOuch(0);if(big)sfx('crit');
  if(DU.net){const now=Date.now();if(now-(DU.hpT||0)>250||DU.hp[0]<=0){DU.hpT=now;lvCast(DU.net,'hp',{f:DU.hp[0]/DU.max[0]})}}
  if(DU.hp[0]<=0){if(DU.net)lvCast(DU.net,'ko',{});duelEnd(false,DU.net?`${DU.o.n} t'a vaincu en direct.`:'')}}
function dTap(e){if(!DU||DU.over||DU.cdn>0||DU.qte||DU.busy>0||DU.t<=0)return;const now=performance.now();if(now-DU.lastTap<55)return;DU.lastTap=now;
  const cr=Math.random()<.1,d=DU.atk[0]*.3*(cr?2:1)*(.9+Math.random()*.2);dDeal(d);DU.ch=Math.min(1,DU.ch+1/DULT);DU.taps++;
  dLunge(0);dPop(1,fmt(Math.round(d)),cr?'crit':'');if(e&&e.clientX!=null)dSpark(e.clientX,e.clientY,cr);
  if(DU.taps%2===0||cr)sfx(cr?'crit':'hit');vib(5);if(DU.taps===6){const t=$('dtap');if(t)t.classList.add('off')}}
/* ultimate: a ring shrinks onto the target, tap when they meet */
function dUltOpen(){if(!DU||DU.over||DU.ch<1||DU.qte||DU.busy>0||DU.t<=0)return;DU.qte={t:0,d:1.15};$('dqte').classList.add('on');sfx('skill');vib(20)}
function dUltHit(){const q=DU.qte;if(!q)return;const s=2.6-2*(q.t/q.d),e=Math.abs(s-1);dUltGo(e<.1?1.6:e<.26?1:.35)}
function dUltGo(q){DU.qte=null;$('dqte').classList.remove('on');DU.ch=0;const m=DCLS[DU.me.c].m,d=Math.round(DU.atk[0]*m*6*q*(.95+Math.random()*.1));
  DU.busy=1.3;if(DU.net)lvCast(DU.net,'ult',{d,q,c:DU.me.c});dUltFx(0,DU.me.c,q,d,()=>dDeal(d))}
const DQ=q=>q>=1.5?'PARFAIT !':q>=1?'BIEN !':'RATÉ…';
function dUltFx(side,cls,q,d,hit){const fx=$('dufx');if(!fx)return;cls=DCOL[cls]?cls:'base';const c=DCOL[cls],nm=DCLS[cls].n;
  const w=document.createElement('div');w.className='duo '+(side?'r':'l')+' u-'+cls;w.style.setProperty('--uc',c);
  w.innerHTML=`<div class="duv"></div><div class="dut"><b>${nm}</b><small class="${q>=1.5?'pf':q>=1?'ok':'ko'}">${DQ(q)}</small></div><div class="dum">${cls==='rodeur'?'<i></i><i></i><i></i><i></i><i></i>':cls==='mage'?'<i></i>':cls==='guerrier'?'<i></i><i></i>':'<i></i><i></i><i></i>'}</div><div class="dui"></div>`;
  fx.appendChild(w);sfx(side?'boss':'skill');vib(side?[30,30,60]:30);
  const fg=$('df'+side);if(fg&&fg.firstElementChild&&fg.firstElementChild.animate)fg.firstElementChild.animate([{transform:'translateX(0) scale(1)'},{transform:'translateX(-14px) scale(1.08)',offset:.35},{transform:'translateX(70px) scale(1.15)',offset:.6},{transform:'translateX(0) scale(1)'}],{duration:1000,easing:'ease-in-out'});
  setTimeout(()=>{if(!DU||DU.over)return;w.classList.add('hit');hit&&hit();sfx('boom');vib(side?120:60);const du=$('duel');if(du){du.classList.remove('dshk');void du.offsetWidth;du.classList.add('dshk')}
    const n=document.createElement('div');n.className='dnum ult';n.textContent=fmt(d);n.style.left=(side?28:70)+'%';n.style.top='34%';const x=$('dfx');if(x){x.appendChild(n);setTimeout(()=>n.remove(),1100)}},680);
  setTimeout(()=>w.remove(),1450)}
/* training shadow: taps a few times a second and uses its ultimate */
function dBot(dt){DU.botT-=dt;if(DU.botT<=0){DU.botT=1/(4+Math.random()*2.5);const cr=Math.random()<.1;dHurt(DU.atk[1]*.3*(cr?2:1)*(.9+Math.random()*.2),'',cr);DU.botCh+=1/DULT;
    if(DU.botCh>=1&&!DU.over){DU.botCh=0;const r=Math.random(),q=r<.3?1.6:r<.75?1:.35,d=DU.atk[1]*DCLS[DU.o.c].m*6*q;dUltFx(1,DU.o.c,q,Math.round(d),()=>dHurt(d,'',1,.45))}}
  DU.botAl-=dt;if(DU.botAl<=0){DU.botAl=1.2;dHurt(DU.atk[1]*.5,'Alliés')}}
function duelLoop(now){
  if(!DU||DU.over)return;const dt=Math.min(.1,(now-DU.last)/1000);DU.last=now;
  for(let s=0;s<2;s++){const f=Math.max(0,DU.hp[s]/DU.max[s]);if(Math.abs(f-DU.shown[s])>.001){DU.shown[s]=f;$('dh'+s).style.transform=`scaleX(${f})`;$('dt'+s).style.transform=`scaleX(${f})`}}
  const ug=DU.ch;$('dug').style.transform=`scaleX(${ug})`;$('dul').textContent=ug>=1?'Ultime prête !':'Ultime '+Math.floor(ug*100)+' %';const ub=$('dub');ub.disabled=ug<1||DU.busy>0||!!DU.qte;ub.classList.toggle('ready',ug>=1);
  if(HB&&HB.cv&&$('dcv')){const c=$('dcv').getContext('2d'),s2=HB.idle,f=Math.floor(now/110)%s2.n;c.clearRect(0,0,220,240);c.drawImage(s2.cv,f*s2.fw,0,s2.fw,s2.fh,0,0,s2.fw,s2.fh)}
  if(DU.cdn>0){DU.cdn-=dt;DU.seen=Date.now();const e=$('dcd');if(e){const v=DU.cdn>0?String(Math.ceil(DU.cdn)):'Combat !';if(e.textContent!==v){e.textContent=v;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');sfx(DU.cdn>0?'ui':'level')}if(DU.cdn<=0)setTimeout(()=>e.remove(),600)}return requestAnimationFrame(duelLoop)}
  if(DU.net){if(Date.now()-DU.seen>10000){duelEnd(true,`${DU.o.n} s'est déconnecté : victoire par forfait.`);return}
    DU.sendT-=dt;if(DU.sendT<=0){DU.sendT=.12;if(DU.acc>0){lvCast(DU.net,'hit',{d:Math.round(DU.acc)});DU.acc=0}}
    DU.pg+=dt;if(DU.pg>2){DU.pg=0;lvCast(DU.net,'hp',{f:DU.hp[0]/DU.max[0]})}
    if(DU.t<=0){dNetFin();return requestAnimationFrame(duelLoop)}}
  else dBot(dt);
  if(DU.over)return;
  DU.t-=dt;$('dtime').textContent=Math.max(0,Math.ceil(DU.t));$('dtime').classList.toggle('low',DU.t<10);
  DU.busy=Math.max(0,DU.busy-dt);
  if(DU.qte){DU.qte.t+=dt;const s=Math.max(.5,2.6-2*(DU.qte.t/DU.qte.d));$('dqr').style.transform=`translate(-50%,-50%) scale(${s})`;if(DU.qte.t>=DU.qte.d+.12)dUltGo(.35)}
  DU.allyT-=dt;if(DU.allyT<=0&&DU.t>0){DU.allyT=1.2;const d=DU.atk[0]*dAlMult()*1.2;dDeal(d);dPop(1,'Alliés '+fmt(Math.round(d)),'al');const a=$('dal0');if(a&&a.animate)a.animate([{transform:'translateY(0)'},{transform:'translateY(-10px)'},{transform:'translateY(0)'}],{duration:260})}
  if(DU.over)return;
  if(DU.t<=0&&!DU.net){duelEnd(DU.hp[0]/DU.max[0]>=DU.hp[1]/DU.max[1],'Temps écoulé : le héros avec le plus de vie l\'emporte.');return}
  requestAnimationFrame(duelLoop)}
function dNetFin(){if(DU.over)return;if(!DU.finS){DU.finS=Date.now();if(DU.acc>0){lvCast(DU.net,'hit',{d:Math.round(DU.acc)});DU.acc=0}DU.myF=DU.hp[0]/DU.max[0];lvCast(DU.net,'fin',{f:DU.myF});$('dtime').textContent='0'}
  if(DU.fin==null&&Date.now()-DU.finS<3000)return;const th=DU.fin!=null?DU.fin:DU.hp[1]/DU.max[1],me=DU.myF;
  duelEnd(me>th||(me===th&&DM.peer&&dMyId()<DM.peer.id),'Temps écoulé : le héros avec le plus de vie l\'emporte.')}
function duelEnd(win,why){
  if(!DU||DU.over)return;DU.over=true;const o=DU.o,n=String(o.n).slice(0,16),net=DU.net,train=DU.train;
  if(net){if(!win&&!DU.finS&&!why)lvCast(net,'ko',{q:1});DM.st='';DM.peer=null;setTimeout(()=>{lvLeave(net);if(DM.room===net)DM.room=null},1500)}
  let rw='',r={w:0,l:0};
  if(!train){if(!S.duels)S.duels={};r=S.duels[n]||{w:0,l:0,day:''};const today=dayKey();
    if(win){r.w++;if(r.day!==today){r.day=today;S.stars+=5;S.dust=(S.dust||0)+50;rw=`<span class="chips" style="justify-content:center"><span>${STAR}+5</span><span>+50 poussière</span></span><br><small>1re victoire du jour contre ${n}</small>`}}else{r.l++;S.stars+=1;rw=`<span class="chips" style="justify-content:center"><span>${STAR}+1</span></span><br><small>pour l'effort</small>`}
    S.duels[n]=r;if(net&&win)S.stats.dvw=(S.stats.dvw||0)+1;save()}
  sfx(win?'evolve':'fail');vib(win?[60,40,120]:80);const du=$('duel');if(du)du.classList.add(win?'dwin':'dlose');
  setTimeout(()=>{$('duel').classList.remove('on','dwin','dlose','dshk');$('duel').innerHTML='';DU=null;
    showModal(`<h2>${win?'Victoire !':'Défaite…'}</h2><p>${win?`Tu as battu <b>${n}</b> !`:`<b>${n}</b> t'a battu.`}${train?'':`<br>Bilan : ${r.w} victoire${r.w>1?'s':''}, ${r.l} défaite${r.l>1?'s':''}`}</p>${rw?`<p>${rw}</p>`:''}<p class="note">${why||(train?'Entraînement terminé : tu es prêt pour un vrai adversaire !':'Tu as abandonné le duel.')}</p><div class="vbtns"><button class="big" data-dvs>${train?'Trouver un vrai adversaire':'Nouveau duel'}</button><button class="vb2" data-close>Fermer</button></div>`);full=true},900)}
$('duel').addEventListener('pointerdown',e=>{if(!DU||DU.over)return;
  if(e.target.closest('#dquit')){duelEnd(false);return}
  if(DU.qte){e.preventDefault();dUltHit();return}
  if(e.target.closest('#dub')){e.preventDefault();dUltOpen();return}
  if(e.target.closest('#darena')){e.preventDefault();dTap(e)}});

/* ===== matchmaking: everyone online listens to the lobby; searching players send "seek"; the smaller id picks the room ===== */
function dvListen(){if(DM.lob||typeof WebSocket==='undefined'||!navigator.onLine)return;DM.lob=lvJoin('duel',dvLobby)}
function dvUI(txt,train){showModal(`<h2>Duel 1 contre 1</h2><p class="dvst">${txt}</p><div class="dvspin"></div><div class="vbtns">${train?'<button class="vb2" data-dvt>S\'entraîner en attendant</button>':''}<button class="vb2" data-dvx>Annuler</button></div>`)}
function dvStop(){clearInterval(DM.seekT);clearInterval(DM.hiT);if(DM.room&&!DU){lvLeave(DM.room);DM.room=null}DM.st='';DM.pair=null;DM.peer=null;DM.inv=null}
function dvCancel(msg){dvStop();if(msg)showModal(`<h2>Duel 1 contre 1</h2><p>${msg}</p><div class="vbtns"><button class="big" data-dvs>Réessayer</button><button class="vb2" data-dvt>Entraînement</button><button class="vb2" data-close>Fermer</button></div>`);else $('modal').classList.remove('on')}
function dvCan(){if(typeof WebSocket==='undefined'||!navigator.onLine){toast('Il faut une connexion internet pour un duel en direct','');sfx('miss');return false}
  if(DU||playBusy()){toast('Termine d\'abord ta partie','');return false}return true}
function dvSeek(again){if(!again){if(!dvCan())return;dvStop();DM.to=Date.now()+90000}
  dvListen();DM.st='seek';dvUI('Recherche d\'un adversaire en direct…<br><small>Les joueurs connectés sont prévenus que tu cherches un duel.</small>',true);
  const ping=()=>lvCast(DM.lob,'seek',{id:dMyId(),n:dMyName(),p:duelPow()});ping();
  clearInterval(DM.seekT);DM.seekT=setInterval(()=>{if(DM.st!=='seek'){clearInterval(DM.seekT);return}
    if(Date.now()>DM.to){dvCancel('Personne n\'est disponible pour le moment. Réessaie un peu plus tard, défie un ami ou entraîne-toi.');return}ping()},1500)}
function dvLobby(ev,p){if(!p)return;
  if(ev==='seek'&&DM.st!=='seek'&&typeof p.id==='string'&&p.id!==dMyId()){dvAd(p);return}
  if(DM.st!=='seek')return;if(ev==='pair'){if(p.to===dMyId()&&typeof p.room==='string'&&/^dv[a-z0-9]{4,20}$/.test(p.room))dvRoom(p.room);return}if(typeof p.id!=='string'||p.id===dMyId())return;
  if(ev==='seek'&&dMyId()<p.id){const room=dRoomId();DM.pair={to:p.id,from:dMyId(),room};lvCast(DM.lob,'pair',DM.pair);dvRoom(room)}}
/* a player is searching: tell the others with a small banner */
function dvAd(p){const now=Date.now();if(DU||DM.st||playBusy()||$('modal').classList.contains('on')||now-(DM.ads[p.id]||0)<30000)return;DM.ads[p.id]=now;
  let b=$('dvad');if(!b){b=document.createElement('div');b.id='dvad';document.body.appendChild(b)}
  b.innerHTML=`<span>⚔ <b>${dEsc(p.n||'Un joueur')}</b> cherche un duel 1v1</span><button class="big" data-dvs>Combattre</button><button class="dvadx" data-dvadx aria-label="Fermer">✕</button>`;b.classList.add('on');sfx('ui');
  clearTimeout(DM.adT);DM.adT=setTimeout(()=>b.classList.remove('on'),9000)}
/* both players greet each other in the room with their profile, then the fight starts */
function dvRoom(room,txt){clearInterval(DM.seekT);
  DM.st='room';DM.peer=null;DM.room=lvJoin(room,dvMsg);DM.rt=Date.now();dvUI(txt||'Adversaire trouvé ! Connexion…');
  const hi=()=>lvCast(DM.room,'hi',{id:dMyId(),pf:dProf()});hi();
  clearInterval(DM.hiT);DM.hiT=setInterval(()=>{if(DM.st!=='room'){clearInterval(DM.hiT);return}
    if(Date.now()-DM.rt>(DM.inv?60000:7000)){if(DM.inv){dvCancel(`${esc(DM.inv.n)} n'a pas répondu à ton défi.`);return}clearInterval(DM.hiT);lvLeave(DM.room);DM.room=null;DM.pair=null;dvSeek(true);return}hi();if(DM.pair&&DM.lob)lvCast(DM.lob,'pair',DM.pair)},1000)}
function dvGo(){DM.st='fight';clearInterval(DM.hiT);DM.pair=null;$('modal').classList.remove('on');const b=$('dvad');if(b)b.classList.remove('on');DM.inv=null;duelStart(DM.peer.o,DM.room)}
function dvMsg(ev,p){if(!p||typeof p!=='object')return;
  if(ev==='hi'){if(typeof p.id!=='string'||p.id===dMyId())return;
    if(DM.st==='room'&&!DM.peer){const o=dOk(p.pf);if(!o)return;DM.peer={id:p.id.slice(0,40),o};DM.lastHi=Date.now();lvCast(DM.room,'hi',{id:dMyId(),pf:dProf()});dvGo()}
    else if(DM.peer&&p.id===DM.peer.id&&DU&&DU.cdn>0&&Date.now()-DM.lastHi>800){DM.lastHi=Date.now();lvCast(DM.room,'hi',{id:dMyId(),pf:dProf()})}return}
  if(ev==='no'&&DM.st==='room'){dvCancel(`${esc(DM.inv?DM.inv.n:'Ton ami')} a refusé le duel.`);return}
  if(!DU||!DU.net||DU.net!==DM.room||DU.over)return;
  DU.seen=Date.now();const n=DU.o.n;
  if(ev==='hit')dHurt(+p.d,'',0);
  else if(ev==='ult'){const d=+p.d,q=+p.q||1;if(d>0&&DU.t>0)dUltFx(1,DCOL[p.c]?p.c:DU.o.c,q,Math.round(d),()=>dHurt(d,'',1,.45))}
  else if(ev==='hp'){const f=+p.f;if(f>=0&&f<=1)DU.hp[1]=Math.min(DU.hp[1],Math.max(f>0?1:0,f*DU.max[1]))}
  else if(ev==='ko')duelEnd(true,p.q?`${n} a abandonné.`:`Tu as vaincu ${n} en direct !`);
  else if(ev==='fin'){const f=+p.f;if(f>=0&&f<=1)DU.fin=f}}
/* training against a shadow of your own strength */
function dvTrain(){if(DU||playBusy()){toast('Termine d\'abord ta partie','');return}dvStop();$('modal').classList.remove('on');
  const me=dProf(),cl=Object.keys(DCLS),o=Object.assign({},me,{n:'Ombre',c:pick(cl),al:me.al});duelStart(o,null,'train')}
/* invitations between friends */
function dvInvite(fid){if(!S.acct||!S.acct.id){toast('Crée ton compte en ligne pour défier un ami','');return}if(fid===S.acct.id||!dvCan())return;
  dvStop();dvListen();const room=dRoomId(),t=lvJoin(fid,()=>{});lvCast(t,'duel',{id:dMyId(),n:dMyName(),room});setTimeout(()=>lvLeave(t),4000);
  DM.inv={id:fid,n:pName(fid)};dvRoom(room,`Défi envoyé à <b>${esc(DM.inv.n)}</b>. En attente de sa réponse…`)}
function dvInvited(p){if(!p||typeof p.room!=='string'||!/^dv[a-z0-9]{4,20}$/.test(p.room))return;const n=dEsc(p.n||'Un joueur').slice(0,16);
  if(DU||DM.st||playBusy())return;
  DM.pend={room:p.room,n,t:Date.now()};sfx('boss');vib([60,40,60]);
  showModal(`<h2>Duel 1 contre 1 !</h2><p><b>${n}</b> te défie : ton héros et tes alliés contre les siens.</p><div class="vbtns"><button class="big" data-dvok>Accepter</button><button class="vb2" data-dvno>Refuser</button></div>`)}
function dvFriends(){const fr=frGet().filter(id=>!S.acct||id!==S.acct.id).slice(0,8),pl=ONL.players||[];
  return fr.length?`<div class="dvfr">${fr.map(id=>{const q=pl.find(x=>x.id===id),on=q&&Date.now()-Date.parse(q.updated_at||0)<6e5;return `<div class="drow"><span>${on?'<i class="ondot" title="en ligne"></i>':''}${esc(pName(id))}</span><button class="vb2" data-dvf="${esc(id)}">Défier</button></div>`}).join('')}</div>`:''}
function dvMenu(){if(DU)return;dvListen();
  showModal(`<h2>Duel 1 contre 1</h2><div class="dvrules"><div><i>👆</i><span><b>Tape partout</b> pour frapper, aussi vite que tu peux.</span></div><div><i>⚡</i><span>Chaque coup remplit la <b>jauge d'ultime</b>.</span></div><div><i>🎯</i><span>Jauge pleine : lance l'<b>ultime</b> et tape quand le cercle touche la cible.</span></div></div>
  <p class="note">Puissance <b>${duelPow()}</b> · Alliés <b>${dAlN()}</b>${S.stats.dvw?` · Victoires en direct <b>${S.stats.dvw}</b>`:''}</p>
  <button class="big" data-dvs>Trouver un adversaire</button>${dvFriends()}<div class="vbtns"><button class="vb2" data-dvt>Entraînement</button><button class="vb2" data-close>Fermer</button></div>`);sfx('ui')}
function dvHtml(){return `<div class="ph"><div><h2>Duel 1 contre 1</h2><p>Affronte un vrai joueur en direct avec ton héros et tes alliés : tape vite, remplis ta jauge et place ton ultime au bon moment !</p></div></div>
  <div class="duelb"><div class="drow"><span>Puissance <b>${duelPow()}</b> · Alliés <b>${dAlN()}</b></span><button class="big" data-dvs>Trouver un adversaire</button></div>${dvFriends()}<button class="vb2" data-dvt>Entraînement</button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dvs],[data-dvf],[data-dvx],[data-dvok],[data-dvno],[data-dvt],[data-dvm],[data-dvadx]');if(!b)return;
  const ad=$('dvad');if(ad&&b.closest('#dvad'))ad.classList.remove('on');
  if(b.dataset.dvs!==undefined){$('modal').classList.remove('on');dvSeek()}
  else if(b.dataset.dvf)dvInvite(b.dataset.dvf);
  else if(b.dataset.dvt!==undefined)dvTrain();
  else if(b.dataset.dvm!==undefined)dvMenu();
  else if(b.dataset.dvx!==undefined)dvCancel();
  else if(b.dataset.dvok!==undefined){const p=DM.pend;DM.pend=null;$('modal').classList.remove('on');if(!p||Date.now()-p.t>55000){toast('Ce défi a expiré','');return}if(!dvCan())return;dvStop();DM.inv=null;dvListen();dvRoom(p.room,`Connexion au duel contre <b>${esc(p.n)}</b>…`)}
  else if(b.dataset.dvno!==undefined){const p=DM.pend;DM.pend=null;$('modal').classList.remove('on');if(p){const t=lvJoin(p.room,()=>{});lvCast(t,'no',{});setTimeout(()=>lvLeave(t),2000)}}});
setTimeout(dvListen,4000);window.addEventListener('online',()=>setTimeout(dvListen,1000));
