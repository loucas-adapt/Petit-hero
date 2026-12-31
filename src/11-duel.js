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

/* ===== fight (v1.15) =====
   Attack: tap in rhythm (combo up to x3, too fast breaks it), each tap costs stamina; weak points; allies hit on their own.
   Defense: heavy attacks are announced, swipe to dodge (then x2 for 2 s) or hold to guard (-70 %); swipe the arrow to counter an ultimate.
   Allies: 3 round buttons with cooldowns (heal, shield, stun, poison, ultimate steal). */
const DAB={soin:{n:'Soin',cd:15,ic:'✚'},bouclier:{n:'Bouclier',cd:14,ic:'🛡'},etourdir:{n:'Étourdir',cd:16,ic:'✦'},poison:{n:'Poison',cd:13,ic:'☠'},vol:{n:'Vol d\'ultime',cd:18,ic:'⚡'}};
const DABK=Object.keys(DAB),DARR={l:'←',r:'→',u:'↑',d:'↓'};
function dAbils(al){const used=new Set(),r=[];for(const i of al){let j=i%5;while(used.has(DABK[j]))j=(j+1)%5;used.add(DABK[j]);r.push({i,k:DABK[j],cd:5})}return r}
/* arenas: the region backdrops (rendered from the 3D models), a different one each fight; both players of an online duel get the same one */
const DARN=['Arène des Prairies','Arène de la Forêt sombre','Arène du Désert','Arène de glace','Arène de la Crypte','Arène du Volcan','Arène du Cosmos','Arène des Abysses','Arène céleste','Arène du Marais','Arène des Tyrans'];
const DARFX=['leaf','leaf','ember','snow','mist','ember','star','bubble','star','mist','ember'];
function dArena(net){const ok=DARN.map((_,i)=>i).filter(i=>BGI&&BGI[i]);if(!ok.length)return -1;
  if(net){let h=0;for(const c of String(net))h=(h*31+c.charCodeAt(0))>>>0;return ok[h%ok.length]}
  let i=pick(ok);if(ok.length>1)while(i===DM.lastAr)i=pick(ok);DM.lastAr=i;return i}
function duelStart(o,net,mode){
  if(!o){toast('Code de duel invalide','');sfx('miss');return}
  gearInit();const me=dProf(),k=Math.min(4,Math.max(.25,1.08**(me.p-o.p))),h=[duelHp(me.a,me.o,me.ol)*9,duelHp(o.a,o.o,o.ol)*9];
  DU={o,me,net:net||null,train:mode==='train',hp:h.slice(),max:h.slice(),shown:[-1,-1],t:50,atk:[60*k,60/k],ch:0,cdn:3,acc:0,sendT:0,allyT:1.2,last:performance.now(),lastTap:0,seen:Date.now(),fin:null,qte:null,busy:0,over:false,taps:0,pg:0,
    sta:1,exh:0,combo:0,fastT:0,cnt:0,grd:false,gd:1,pd:null,hv:null,hvOut:null,hvT:6+Math.random()*2,ud:null,wk:null,wkT:4+Math.random()*2,ab:dAbils(me.al),shd:0,shdT:0,poi:0,poiP:0,stun:0,ogrd:false,
    bot:{t:.6,ch:0,al:1.2,hv:7,stun:0,cnt:0,heal:12,poi:16,pt:0}};
  const c=DCOL[me.c]||'#ffd23f',ai=dArena(net);DU.ar=ai;
  $('duel').classList.add('on');
  $('duel').innerHTML=`<div class="dtop"><div class="dside"><b>${dEsc(me.n)}</b><small>Puissance ${me.p}</small><div class="dhp"><s id="dt0"></s><i id="dh0"></i><em id="dshd"></em></div><div class="dsta" title="Endurance"><i id="dsta"></i></div></div><div id="dtime">50</div><div class="dside r"><b>${dEsc(o.n)}</b><small>Puissance ${o.p}</small><div class="dhp"><s id="dt1"></s><i id="dh1"></i></div></div></div>
  <div class="darena${ai>=0?' ar-'+DARFX[ai]:''}" id="darena"${ai>=0?` style="--arbg:url(${BGI[ai]})"`:''}><div class="darbg"></div><div class="darfl"></div>${ai>=0?`<div id="darname">${DARN[ai]}</div>`:''}${net?'<div class="dlive">● En direct</div>':DU.train?'<div class="dlive tr">Entraînement</div>':''}
  <div class="dfig" id="df0"><div class="dfi">${HB&&HB.cv?'<canvas id="dcv" width="220" height="240"></canvas>':heroImg(curForm())}</div><span class="dgrd"></span><span class="dstn">✦ ✦ ✦</span></div><div class="dfig r" id="df1"><div class="dfi">${heroImg(o.f)}</div><span class="dgrd"></span><span class="dstn">✦ ✦ ✦</span></div>
  <div class="dal" id="dal0">${dAllies(me.al)}</div><div class="dal r" id="dal1">${dAllies(o.al)}</div>
  <div id="dcombo"><i></i><b>×1.0</b><small>Combo</small></div><div id="dwk"></div>
  <div id="dhv"></div><div id="dud"><b></b><small>Glisse dans ce sens !</small></div>
  <div id="dfx"></div><div id="dtap"><b>TAPE EN RYTHME !</b><small>Glisse pour esquiver · Maintiens pour te protéger</small></div><div id="dcd">3</div></div>
  <div class="dabs">${DU.ab.map((a,j)=>`<button class="dab" data-dab="${j}" style="--p:0"><span class="dabi">${compImg(a.i)}</span><em>${DAB[a.k].ic}</em><small>${DAB[a.k].n}</small></button>`).join('')||'<p class="note">Recrute des alliés pour débloquer leurs pouvoirs</p>'}</div>
  <div class="dult" style="--uc:${c}"><div class="dug"><i id="dug"></i><span id="dul">Ultime 0 %</span></div><button id="dub" class="big epic" disabled>ULTIME<small>${DCLS[me.c].n}</small></button></div>
  <div id="dqte" style="--uc:${c}"><div class="dqt"></div><div class="dqr" id="dqr"></div><b>Tape quand le cercle touche la cible !</b></div>
  <div id="dufx"></div><button id="dquit" aria-label="Abandonner">✕</button>`;
  const f1=$('df1').querySelector('img,svg');if(f1)f1.style.filter=`drop-shadow(0 0 8px ${COLORS[o.k]?COLORS[o.k].c:'#fff'})`;
  sfx('boss');vib(40);requestAnimationFrame(duelLoop)}
function dPop(side,txt,cls){const fx=$('dfx');if(!fx)return;if(fx.childElementCount>18)fx.firstChild.remove();
  const d=document.createElement('div');d.className='dnum '+(cls||'');d.textContent=txt;d.style.left=(side?70:28)+(Math.random()*16-8)+'%';d.style.top=(30+Math.random()*16)+'%';fx.appendChild(d);setTimeout(()=>d.remove(),800)}
function dSay(side,txt,cls){const fx=$('dfx');if(!fx)return;const d=document.createElement('div');d.className='dsay '+(cls||'');d.textContent=txt;d.style.left=(side?70:28)+'%';fx.appendChild(d);setTimeout(()=>d.remove(),1000)}
function dAnim(id,kf,ms){const e=$(id);if(e&&e.animate)try{e.animate(kf,{duration:ms,easing:'ease-out'})}catch(x){}}
const dLunge=s=>{const e=$('df'+s);if(e&&e.firstElementChild&&e.firstElementChild.animate)e.firstElementChild.animate([{transform:'translateX(0)'},{transform:'translateX(16px)'},{transform:'translateX(0)'}],{duration:120})};
const dOuch=s=>dAnim('df'+s,[{filter:'brightness(2.2)'},{filter:'brightness(1)'}],180);
function dSpark(x,y,big){const a=$('darena');if(!a)return;const r=a.getBoundingClientRect(),d=document.createElement('i');d.className='dspk'+(big?' big':'');d.style.left=(x-r.left)+'px';d.style.top=(y-r.top)+'px';a.appendChild(d);setTimeout(()=>d.remove(),350)}
const dCls=(s,c,on)=>{const e=$('df'+s);if(e)e.classList.toggle(c,!!on)};
const dCanAct=()=>DU&&!DU.over&&DU.cdn<=0&&!DU.qte&&DU.busy<=0&&DU.t>0&&DU.stun<=0;
/* damage I deal to the other side */
function dDeal(d){if(!DU||DU.over||!(d>0))return;if(DU.net){if(DU.ogrd)d*=.3;DU.hp[1]=Math.max(1,DU.hp[1]-d);DU.acc+=d}else{if(DU.bot.grd)d*=.3;DU.hp[1]=Math.max(0,DU.hp[1]-d);if(DU.hp[1]<=0)duelEnd(true)}dOuch(1)}
/* damage I take (from the network or from the training shadow): guard and shield are applied here, by the owner of the health */
function dHurt(d,label,big,cap){if(!DU||DU.over||DU.t<=0||!(d>0))return;d=Math.min(d,DU.max[0]*(cap||.25));
  if(DU.grd){d*=.3;label='Bloqué'}
  if(DU.shd>0){const a=Math.min(DU.shd,d);DU.shd-=a;d-=a;if(d<=0){dPop(0,'Bouclier','al');return}}
  DU.hp[0]=Math.max(0,DU.hp[0]-d);dPop(0,(label?label+' ':'')+fmt(Math.round(d)),big?'hvy':'');dLunge(1);dOuch(0);if(big)sfx('crit');
  if(DU.net){const now=Date.now();if(now-(DU.hpT||0)>250||DU.hp[0]<=0){DU.hpT=now;lvCast(DU.net,'hp',{f:DU.hp[0]/DU.max[0]})}}
  if(DU.hp[0]<=0){if(DU.net)lvCast(DU.net,'ko',{});duelEnd(false,DU.net?`${DU.o.n} t'a vaincu en direct.`:'')}}
const dMult=()=>(1+DU.combo*.1)*(DU.cnt>0?2:1);
function dTap(e){if(!dCanAct()||DU.grd)return;const now=performance.now(),iv=now-DU.lastTap;if(iv<55)return;DU.lastTap=now;DU.taps++;
  let d;if(DU.exh>0){d=DU.atk[0]*.3*.3;dPop(1,fmt(Math.round(d)),'weak')}
  else{if(iv<150){if(DU.combo>2&&now-DU.fastT>900){DU.fastT=now;dSay(0,'Trop vite !','bad')}DU.combo=0}else if(iv<=380)DU.combo=Math.min(20,DU.combo+1);
    DU.sta-=.045;if(DU.sta<=0){DU.sta=0;DU.exh=1.6;DU.combo=0;dSay(0,'Essoufflé !','bad');sfx('miss')}
    const cr=Math.random()<.1;d=DU.atk[0]*.3*(cr?2:1)*dMult()*(.9+Math.random()*.2);dPop(1,fmt(Math.round(d)),cr?'crit':DU.cnt>0?'hvy':'');if(e&&e.clientX!=null)dSpark(e.clientX,e.clientY,cr);if(DU.taps%2===0||cr)sfx(cr?'crit':'hit')}
  dDeal(d);DU.ch=Math.min(1,DU.ch+1/DULT);dLunge(0);vib(5);if(DU.taps===8){const t=$('dtap');if(t)t.classList.add('off')}}
function dWeak(e){const w=DU.wk;if(!w||!dCanAct())return;DU.wk=null;$('dwk').classList.remove('on');const d=DU.atk[0]*.3*3*dMult();dDeal(d);DU.ch=Math.min(1,DU.ch+.08);
  dPop(1,'Point faible ! '+fmt(Math.round(d)),'crit');if(e)dSpark(e.clientX,e.clientY,1);sfx('weak');vib(20)}
function dGuard(on){if(!DU||DU.grd===on)return;if(on&&(DU.gd<.15||!dCanAct()))return;DU.grd=on;dCls(0,'grd',on);if(DU.net)lvCast(DU.net,'g',{on:on?1:0});if(on)sfx('ui')}
function dSwipe(dir){if(!DU||DU.over||DU.cdn>0)return;
  if(DU.ud&&!DU.ud.r){DU.ud.r=dir===DU.ud.dir?(DU.ud.t<.5?'pf':'ok'):'ko';$('dud').classList.add(DU.ud.r);dSay(0,DU.ud.r==='pf'?'Contre parfait !':DU.ud.r==='ok'?'Contré !':'Mauvais sens…',DU.ud.r==='ko'?'bad':'good');sfx(DU.ud.r==='ko'?'miss':'claim');return}
  if(DU.hv&&!DU.hv.dodge&&(dir==='l'||dir==='r')&&DU.stun<=0){DU.hv.dodge=true;dHvEnd('dodge');const f=$('df0');if(f&&f.firstElementChild.animate)f.firstElementChild.animate([{transform:'translateX(0)'},{transform:`translateX(${dir==='l'?-60:60}px) rotate(${dir==='l'?-12:12}deg)`},{transform:'translateX(0)'}],{duration:380,easing:'ease-out'});return}
  DU.sta=Math.max(0,DU.sta-.08)}
/* heavy attack against me: announced, then dodged / blocked / taken */
function dHvIn(d){if(!DU||DU.over||DU.hv||DU.t<=0)return;DU.hv={t:0,d:.95,dmg:d};const b=$('dhv');b.innerHTML='<b>⚠ ATTAQUE LOURDE</b><small>← Glisse pour esquiver → ou maintiens pour te protéger</small>';b.classList.add('on');dCls(1,'chg',1);sfx('boss');vib([20,30,20])}
function dHvEnd(r){const h=DU.hv;if(!h)return;DU.hv=null;$('dhv').classList.remove('on');dCls(1,'chg',0);
  if(r==='dodge'){DU.cnt=2;DU.ch=Math.min(1,DU.ch+.1);dSay(0,'Esquive ! Contre ×2','good');sfx('claim');vib(15)}
  else if(r==='stop')dSay(1,'Interrompu !','good');
  else{dLunge(1);dHurt(h.dmg,r==='block'?'Bloqué':'Lourd',1,.3);if(r==='block')sfx('ui')}
  if(DU.net)lvCast(DU.net,'hvr',{r})}
/* my heavy attack: announced on my side, resolved by the defender */
function dHvOut(){DU.hvT=5+Math.random()*3;if(DU.stun>0)return;const d=DU.atk[0]*3.5*(DU.cnt>0?2:1);DU.hvOut={t:0};dCls(0,'chg',1);dSay(0,'Attaque lourde…','');
  if(DU.net)lvCast(DU.net,'hv',{d:Math.round(d)});else setTimeout(()=>{if(!DU||DU.over)return;const r=DU.bot.stun>0?'stop':Math.random()<.4?'dodge':Math.random()<.4?'block':'hit';dHvRes(r);if(r!=='dodge'&&r!=='stop')dDeal(d*(r==='block'?.3:1));if(r==='dodge')DU.bot.cnt=2},950)}
function dHvRes(r){DU.hvOut=null;dCls(0,'chg',0);dLunge(0);dSay(1,r==='dodge'?'Esquivé…':r==='block'?'Bloqué':r==='stop'?'Interrompu':'Touché !',r==='hit'?'good':'bad');if(r==='hit'){sfx('crit');const du=$('duel');if(du){du.classList.remove('dshk');void du.offsetWidth;du.classList.add('dshk')}}}
/* ultimate: a ring shrinks onto the target, tap when they meet */
function dUltOpen(){if(!DU||DU.ch<1||!dCanAct())return;dGuard(false);DU.qte={t:0,d:1.15};$('dqte').classList.add('on');sfx('skill');vib(20)}
function dUltHit(){const q=DU.qte;if(!q)return;const s=2.6-2*(q.t/q.d),e=Math.abs(s-1);dUltGo(e<.1?1.6:e<.26?1:.35)}
function dUltGo(q){DU.qte=null;$('dqte').classList.remove('on');DU.ch=0;const m=DCLS[DU.me.c].m,d=Math.round(DU.atk[0]*m*6*q*(.95+Math.random()*.1));DU.busy=1.3;
  if(DU.net){lvCast(DU.net,'ult',{d,q,c:DU.me.c});dUltFx(0,DU.me.c,q,d,null)}
  else{const r=Math.random(),res=r<.15?'pf':r<.5?'ok':'ko';dUltFx(0,DU.me.c,q,d,()=>{dDeal(d*(res==='pf'?.2:res==='ok'?.45:1));dUltRes(res);if(res==='pf')dHurt(d*.25,'Renvoi',1,.2)})}}
function dUltRes(r){if(r==='pf')dSay(1,'Contre parfait !','bad');else if(r==='ok')dSay(1,'Contré','bad')}
/* opponent's ultimate: swipe in the arrow's direction before the impact to counter it */
function dUltIn(d,q,c){if(!DU||DU.over||DU.t<=0)return;const dir=pick(['l','r','u','d']);DU.ud={dir,t:0,r:null};const u=$('dud');u.className='on';u.querySelector('b').textContent=DARR[dir];
  dUltFx(1,c,q,Math.round(d),()=>{const r=DU.ud?DU.ud.r||'ko':'ko';DU.ud=null;$('dud').className='';const m=r==='pf'?.2:r==='ok'?.45:1;dHurt(d*m,r==='ko'?'':'Contré',1,.45);
    if(r==='pf'){const rf=d*.25;dDeal(rf);dPop(1,'Renvoyé ! '+fmt(Math.round(rf)),'crit')}if(DU&&DU.net)lvCast(DU.net,'ultr',{r})})}
const DQ=q=>q>=1.5?'PARFAIT !':q>=1?'BIEN !':'RATÉ…';
function dUltFx(side,cls,q,d,hit){const fx=$('dufx');if(!fx)return;cls=DCOL[cls]?cls:'base';const c=DCOL[cls],nm=DCLS[cls].n;
  const w=document.createElement('div');w.className='duo '+(side?'r':'l')+' u-'+cls;w.style.setProperty('--uc',c);
  w.innerHTML=`<div class="duv"></div><div class="dut"><b>${nm}</b><small class="${q>=1.5?'pf':q>=1?'ok':'ko'}">${DQ(q)}</small></div><div class="dum">${cls==='rodeur'?'<i></i><i></i><i></i><i></i><i></i>':cls==='mage'?'<i></i>':cls==='guerrier'?'<i></i><i></i>':'<i></i><i></i><i></i>'}</div><div class="dui"></div>`;
  fx.appendChild(w);sfx(side?'boss':'skill');vib(side?[30,30,60]:30);
  const fg=$('df'+side);if(fg&&fg.firstElementChild&&fg.firstElementChild.animate)fg.firstElementChild.animate([{transform:'translateX(0) scale(1)'},{transform:'translateX(-14px) scale(1.08)',offset:.45},{transform:'translateX(70px) scale(1.15)',offset:.75},{transform:'translateX(0) scale(1)'}],{duration:1250,easing:'ease-in-out'});
  setTimeout(()=>{if(!DU||DU.over)return;w.classList.add('hit');hit&&hit();sfx('boom');vib(side?120:60);const du=$('duel');if(du){du.classList.remove('dshk');void du.offsetWidth;du.classList.add('dshk')}
    const n=document.createElement('div');n.className='dnum ult';n.textContent=fmt(d);n.style.left=(side?28:70)+'%';n.style.top='34%';const x=$('dfx');if(x){x.appendChild(n);setTimeout(()=>n.remove(),1100)}},1000);
  setTimeout(()=>w.remove(),1750)}
/* allies' powers */
function dAbil(j){const a=DU&&DU.ab[j];if(!a||a.cd>0||!dCanAct())return;a.cd=DAB[a.k].cd;const net=DU.net;sfx('relic');vib(15);
  const b=document.querySelector(`[data-dab="${j}"]`);if(b&&b.animate)b.animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:250});
  if(a.k==='soin'){const h=DU.max[0]*.12;DU.hp[0]=Math.min(DU.max[0],DU.hp[0]+h);dPop(0,'+'+fmt(Math.round(h)),'heal');if(net)lvCast(net,'hp',{f:DU.hp[0]/DU.max[0]})}
  else if(a.k==='bouclier'){DU.shd=DU.max[0]*.15;DU.shdT=5;dSay(0,'Bouclier !','good')}
  else if(a.k==='etourdir'){if(net)lvCast(net,'stun',{t:1.3});else{DU.bot.stun=1.3;dCls(1,'dstun',1)}if(DU.hv)dHvEnd('stop');dSay(1,'Étourdi !','good')}
  else if(a.k==='poison'){DU.poi=5;dSay(1,'Empoisonné !','good');dCls(1,'poi',1)}
  else if(a.k==='vol'){DU.ch=Math.min(1,DU.ch+.25);if(net)lvCast(net,'drain',{v:.25});else DU.bot.ch=Math.max(0,DU.bot.ch-.25);dSay(1,'-25 % d\'ultime','good')}}
/* training shadow: rhythm taps, heavy attacks, ultimate, heals and poison, dodges and blocks */
function dBot(dt){const B=DU.bot;B.stun=Math.max(0,B.stun-dt);if(B.stun<=0)dCls(1,'dstun',0);B.cnt=Math.max(0,B.cnt-dt);
  if(B.stun>0)return;B.t-=dt;
  if(B.t<=0){B.t=1/(3.8+Math.random()*1.8);const cr=Math.random()<.1;dHurt(DU.atk[1]*.3*1.6*(cr?2:1)*(B.cnt>0?2:1)*(.9+Math.random()*.2),'',cr);B.ch+=1/DULT;
    if(B.ch>=1&&!DU.over){B.ch=0;const r=Math.random(),q=r<.3?1.6:r<.75?1:.35;dUltIn(DU.atk[1]*DCLS[DU.o.c].m*6*q,q,DU.o.c)}}
  B.hv-=dt;if(B.hv<=0){B.hv=5+Math.random()*3;dHvIn(DU.atk[1]*3.5)}
  B.heal-=dt;if(B.heal<=0&&DU.hp[1]/DU.max[1]<.45){B.heal=16;const h=DU.max[1]*.12;DU.hp[1]=Math.min(DU.max[1],DU.hp[1]+h);dPop(1,'+'+fmt(Math.round(h)),'heal')}
  B.poi-=dt;if(B.poi<=0){B.poi=18;B.pt=5;dSay(0,'Empoisonné !','bad')}if(B.pt>0){B.pt-=dt;B.pa=(B.pa||0)+DU.atk[1]*.7*dt;if(B.pa>DU.atk[1]*.7){dHurt(B.pa,'☠',0);B.pa=0}}
  B.al-=dt;if(B.al<=0){B.al=1.2;dHurt(DU.atk[1]*.5,'Alliés')}}
function duelLoop(now){
  if(!DU||DU.over)return;const dt=Math.min(.1,(now-DU.last)/1000);DU.last=now;
  for(let s=0;s<2;s++){const f=Math.max(0,DU.hp[s]/DU.max[s]);if(Math.abs(f-DU.shown[s])>.001){DU.shown[s]=f;$('dh'+s).style.transform=`scaleX(${f})`;$('dt'+s).style.transform=`scaleX(${f})`}}
  const ug=DU.ch;$('dug').style.transform=`scaleX(${ug})`;$('dul').textContent=ug>=1?'Ultime prête !':'Ultime '+Math.floor(ug*100)+' %';const ub=$('dub');ub.disabled=ug<1||DU.busy>0||!!DU.qte||DU.stun>0;ub.classList.toggle('ready',ug>=1);
  $('dsta').style.transform=`scaleX(${DU.sta})`;$('dsta').parentNode.classList.toggle('exh',DU.exh>0);$('dshd').style.transform=`scaleX(${Math.min(1,DU.shd/(DU.max[0]*.15))})`;
  const cb=$('dcombo');cb.querySelector('b').textContent='×'+dMult().toFixed(1);cb.classList.toggle('hot',DU.combo>=10);cb.classList.toggle('cnt',DU.cnt>0);
  for(let j=0;j<DU.ab.length;j++){const a=DU.ab[j],b=document.querySelector(`[data-dab="${j}"]`);if(b){b.style.setProperty('--p',a.cd>0?a.cd/DAB[a.k].cd:0);b.classList.toggle('rdy',a.cd<=0)}}
  if(HB&&HB.cv&&$('dcv')){const c=$('dcv').getContext('2d'),s2=HB.idle,f=Math.floor(now/110)%s2.n;c.clearRect(0,0,220,240);c.drawImage(s2.cv,f*s2.fw,0,s2.fw,s2.fh,0,0,s2.fw,s2.fh)}
  if(DU.cdn>0){DU.cdn-=dt;DU.seen=Date.now();const e=$('dcd');if(e){const v=DU.cdn>0?String(Math.ceil(DU.cdn)):'Combat !';if(e.textContent!==v){e.textContent=v;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');sfx(DU.cdn>0?'ui':'level')}if(DU.cdn<=0)setTimeout(()=>e.remove(),600)}return requestAnimationFrame(duelLoop)}
  if(DU.net){if(Date.now()-DU.seen>10000){duelEnd(true,`${DU.o.n} s'est déconnecté : victoire par forfait.`);return}
    DU.sendT-=dt;if(DU.sendT<=0){DU.sendT=.12;if(DU.acc>0){lvCast(DU.net,'hit',{d:Math.round(DU.acc)});DU.acc=0}}
    DU.pg+=dt;if(DU.pg>2){DU.pg=0;lvCast(DU.net,'hp',{f:DU.hp[0]/DU.max[0]})}
    if(DU.t<=0){dNetFin();return requestAnimationFrame(duelLoop)}}
  else dBot(dt);
  if(DU.over)return;
  DU.t-=dt;$('dtime').textContent=Math.max(0,Math.ceil(DU.t));$('dtime').classList.toggle('low',DU.t<10);
  DU.busy=Math.max(0,DU.busy-dt);DU.cnt=Math.max(0,DU.cnt-dt);DU.exh=Math.max(0,DU.exh-dt);
  if(DU.stun>0){DU.stun-=dt;if(DU.stun<=0)dCls(0,'dstun',0)}
  const idle=now-DU.lastTap;if(idle>700&&DU.combo)DU.combo=0;
  DU.sta=Math.min(1,DU.sta+dt*(DU.grd?.6:idle>400?.45:.22));
  if(DU.pd&&!DU.pd.sw&&!DU.grd&&now-DU.pd.t>230)dGuard(true);
  if(DU.grd){DU.gd-=dt*.45;if(DU.gd<=0){DU.gd=0;dGuard(false);dSay(0,'Garde brisée','bad')}}else DU.gd=Math.min(1,DU.gd+dt*.3);
  $('df0').style.setProperty('--gd',DU.gd);
  if(DU.hv){DU.hv.t+=dt;if(DU.hv.t>=DU.hv.d)dHvEnd(DU.grd?'block':'hit')}
  if(DU.ud&&!DU.ud.r)DU.ud.t+=dt;
  if(!DU.hvOut){DU.hvT-=dt;if(DU.hvT<=0)dHvOut()}
  DU.wkT-=dt;if(DU.wkT<=0&&!DU.wk){DU.wkT=4+Math.random()*3;const w=$('dwk'),a=$('darena').getBoundingClientRect(),f=$('df1').getBoundingClientRect();DU.wk={t:1.4};
    w.style.left=(f.left-a.left+f.width*(.25+Math.random()*.5))+'px';w.style.top=(f.top-a.top+f.height*(.2+Math.random()*.55))+'px';w.classList.add('on')}
  if(DU.wk){DU.wk.t-=dt;if(DU.wk.t<=0){DU.wk=null;$('dwk').classList.remove('on')}}
  for(const a of DU.ab)a.cd=Math.max(0,a.cd-dt);
  if(DU.shdT>0){DU.shdT-=dt;if(DU.shdT<=0)DU.shd=0}
  if(DU.poi>0){DU.poi-=dt;DU.poiP+=DU.atk[0]*.7*dt;if(DU.poiP>=DU.atk[0]*.7){dDeal(DU.poiP);dPop(1,'☠ '+fmt(Math.round(DU.poiP)),'poi');DU.poiP=0}if(DU.poi<=0)dCls(1,'poi',0)}
  DU.allyT-=dt;if(DU.allyT<=0&&DU.t>0){DU.allyT=1.2;const d=DU.atk[0]*dAlMult()*.8;dDeal(d);dPop(1,'Alliés '+fmt(Math.round(d)),'al');const a=$('dal0');if(a&&a.animate)a.animate([{transform:'translateY(0)'},{transform:'translateY(-10px)'},{transform:'translateY(0)'}],{duration:260})}
  if(DU.qte){DU.qte.t+=dt;const s=Math.max(.5,2.6-2*(DU.qte.t/DU.qte.d));$('dqr').style.transform=`translate(-50%,-50%) scale(${s})`;if(DU.qte.t>=DU.qte.d+.12)dUltGo(.35)}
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
  const ab=e.target.closest('[data-dab]');if(ab){e.preventDefault();dAbil(+ab.dataset.dab);return}
  if(e.target.closest('#darena')){e.preventDefault();DU.pd={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,sw:false};
    if(e.target.closest('#dwk')){dWeak(e);return}if(!DU.hv&&!DU.ud)dTap(e)}});
$('duel').addEventListener('pointermove',e=>{const p=DU&&DU.pd;if(!p||p.sw||p.id!==e.pointerId)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(Math.hypot(dx,dy)>40){p.sw=true;if(performance.now()-p.t<450){if(DU.grd)dGuard(false);dSwipe(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'))}}});
{const up=e=>{if(DU&&DU.pd&&DU.pd.id===e.pointerId){DU.pd=null;if(DU.grd)dGuard(false)}};$('duel').addEventListener('pointerup',up);$('duel').addEventListener('pointercancel',up)}
document.addEventListener('keydown',e=>{if(!DU||DU.over)return;const a=kAct(e),k={left:'l',right:'r',up:'u',down:'d'}[a];if(k){e.preventDefault();dSwipe(k)}else if(a==='main'){e.preventDefault();dTap()}});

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
function dvAd(p){const now=Date.now();if(DU||DM.st||playBusy()||now-(DM.ads[p.id]||0)<20000)return;DM.ads[p.id]=now;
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
  else if(ev==='ult'){const d=+p.d,q=Math.min(1.6,+p.q||1);if(d>0)dUltIn(d,q,DCOL[p.c]?p.c:DU.o.c)}
  else if(ev==='ultr'){if(['pf','ok','ko'].includes(p.r))dUltRes(p.r)}
  else if(ev==='hv'){const d=+p.d;if(d>0)dHvIn(Math.min(d,DU.max[0]*.3))}
  else if(ev==='hvr'){if(DU.hvOut&&['dodge','block','hit','stop'].includes(p.r))dHvRes(p.r)}
  else if(ev==='g'){DU.ogrd=!!p.on;dCls(1,'grd',DU.ogrd)}
  else if(ev==='stun'){const t=Math.min(1.5,+p.t||0);if(t>0){DU.stun=t;dGuard(false);dCls(0,'dstun',1);dSay(0,'Étourdi !','bad');sfx('miss')}}
  else if(ev==='drain'){const v=Math.min(.3,+p.v||0);DU.ch=Math.max(0,DU.ch-v);dSay(0,'Ultime volée !','bad')}
  else if(ev==='hp'){const f=+p.f;if(f>=0&&f<=1)DU.hp[1]=Math.max(f>0?1:0,f*DU.max[1]-DU.acc)}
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
function dvMenu(){if(DU)return;dvListen();const first=!S.dvHow;S.dvHow=1;
  showModal(`<h2>Duel 1 contre 1</h2><p class="note">Puissance <b>${duelPow()}</b> · Alliés <b>${dAlN()}</b>${S.stats.dvw?` · Victoires en direct <b>${S.stats.dvw}</b>`:''}</p>
  <button class="big" data-dvs>Trouver un adversaire</button><div class="vbtns"><button class="vb2" data-dvt>Entraînement</button><button class="vb2" data-close>Fermer</button></div>${dvFriends()}
  <details class="dvhow"${first?' open':''}><summary>Comment jouer ?</summary><div class="dvrules"><div><i>👆</i><span><b>Tape en rythme</b> : combo jusqu'à ×3. Trop vite, tu perds le combo et ton endurance.</span></div><div><i>↔️</i><span><b>Attaque lourde annoncée</b> : glisse pour esquiver et contre-attaquer ×2.</span></div><div><i>✋</i><span><b>Maintiens le doigt</b> pour te protéger (−70 % de dégâts).</span></div><div><i>🎯</i><span>Touche les <b>points faibles</b> lumineux.</span></div><div><i>🐾</i><span>Tes <b>alliés</b> : soin, bouclier, étourdir, poison, vol d'ultime.</span></div><div><i>⚡</i><span><b>Ultime</b> : vise au bon moment. Contre celui de l'adversaire en glissant dans le sens de la flèche.</span></div></div></details>`);sfx('ui')}
function dvHtml(){return `<div class="ph"><div><h2>Duel 1 contre 1</h2><p>Affronte un vrai joueur en direct avec ton héros et tes alliés : tape vite, remplis ta jauge et place ton ultime au bon moment !</p></div></div>
  <div class="duelb"><div class="drow"><span>Puissance <b>${duelPow()}</b> · Alliés <b>${dAlN()}</b></span><button class="big" data-dvs>Trouver un adversaire</button></div>${dvFriends()}<button class="vb2" data-dvt>Entraînement</button></div><div class="ph"><div><h2>Donjon en groupe</h2><p>Avance dans un donjon en 3D avec tes amis, salle après salle, jusqu'au Roi d'os. Tes cartes du deck sont tes sorts.</p></div></div><button class="big" data-cdmenu style="margin-bottom:18px">Entrer dans le donjon</button>`}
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
