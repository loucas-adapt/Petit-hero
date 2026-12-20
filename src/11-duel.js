/* ---------- live 1v1 duels (v1.13): your hero and allies against a real player, clicker style, over Supabase Realtime ----------
   Each player owns their own health: the attacker sends the damage, the defender applies it and sends back its health.
   Lobby topic atk-duel pairs two players who search at the same time; a friend can also be invited on their own atk-<id> topic. */
const DM={st:'',lob:null,room:null,id:'',to:0,seekT:0,hiT:0,inv:null,peer:null,pend:null,lastHi:0};
const dMyId=()=>S.acct&&S.acct.id?String(S.acct.id).slice(0,40):(DM.id||(DM.id='g'+Math.random().toString(36).slice(2,12)));
const dAlN=()=>(S.comp||[]).filter(x=>x>0).length;
const dAlMult=()=>.35+.05*Math.min(8,dAlN());
const dMyAl=()=>COMPS.map((_,i)=>i).filter(i=>S.comp[i]>0).sort((a,b)=>compDps(b)-compDps(a)).slice(0,3);
function dAllies(a){return (Array.isArray(a)?a:[]).filter(i=>COMPS[i|0]).slice(0,3).map(i=>`<span>${compImg(i|0)}</span>`).join('')}
function dProf(){const o=myDuel();if(S.acct&&S.acct.name)o.n=String(S.acct.name).slice(0,16);o.al=dMyAl();return o}
function dOk(o){if(!o||typeof o!=='object'||!FORMS[o.f]||typeof o.p!=='number'||!isFinite(o.p))return null;
  return{v:1,n:String(o.n||'Joueur').replace(/[<>&"]/g,'').slice(0,16),f:o.f,p:Math.max(0,Math.min(9999,o.p)),a:Math.max(0,Math.min(20,o.a|0)),o:OFFH.find(x=>x.k===o.o)?o.o:'',ol:Math.max(0,Math.min(10,o.ol|0)),c:DCLS[o.c]?o.c:'base',k:COLORS[o.k]?o.k:S.color,l:o.l|0,al:Array.isArray(o.al)?o.al.slice(0,3).map(x=>x|0):[]}}
const dRoomId=()=>'dv'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
function dvUI(txt){showModal(`<h2>Duel en direct</h2><p class="dvst">${txt}</p><div class="dvspin"></div><button class="vb2" data-dvx>Annuler</button>`)}
function dvStop(){clearInterval(DM.seekT);clearInterval(DM.hiT);if(DM.lob){lvLeave(DM.lob);DM.lob=null}if(DM.room&&!DU){lvLeave(DM.room);DM.room=null}DM.st='';DM.pair=null;DM.peer=null;DM.inv=null}
function dvCancel(msg){dvStop();if(msg)showModal(`<h2>Duel en direct</h2><p>${msg}</p><div class="vbtns"><button class="big" data-dvs>Réessayer</button><button class="vb2" data-close>Fermer</button></div>`);else $('modal').classList.remove('on')}
function dvCan(){if(typeof WebSocket==='undefined'||!navigator.onLine){toast('Il faut une connexion internet pour un duel en direct','');sfx('miss');return false}
  if(DU||playBusy()){toast('Termine d\'abord ta partie','');return false}return true}
/* matchmaking: everyone searching sends "seek"; the smaller id picks the room and sends "pair" */
function dvSeek(again){if(!again){if(!dvCan())return;dvStop();DM.to=Date.now()+60000}
  DM.st='seek';DM.lob=lvJoin('duel',dvLobby);dvUI('Recherche d\'un adversaire en direct…');
  const ping=()=>lvCast(DM.lob,'seek',{id:dMyId(),p:duelPow()});ping();
  clearInterval(DM.seekT);DM.seekT=setInterval(()=>{if(DM.st!=='seek'){clearInterval(DM.seekT);return}
    if(Date.now()>DM.to){dvCancel('Personne n\'est disponible pour le moment. Réessaie un peu plus tard ou défie un ami.');return}ping()},1500)}
function dvLobby(ev,p){if(DM.st!=='seek'||!p)return;if(ev==='pair'){if(p.to===dMyId()&&typeof p.room==='string'&&/^dv[a-z0-9]{4,20}$/.test(p.room))dvRoom(p.room);return}if(typeof p.id!=='string'||p.id===dMyId())return;
  if(ev==='seek'&&dMyId()<p.id){const room=dRoomId();DM.pair={to:p.id,from:dMyId(),room};lvCast(DM.lob,'pair',DM.pair);dvRoom(room)}}
/* both players greet each other in the room with their profile, then the fight starts */
function dvRoom(room,txt){clearInterval(DM.seekT);if(DM.lob&&!DM.pair){lvLeave(DM.lob);DM.lob=null}
  DM.st='room';DM.peer=null;DM.room=lvJoin(room,dvMsg);DM.rt=Date.now();dvUI(txt||'Adversaire trouvé ! Connexion…');
  const hi=()=>lvCast(DM.room,'hi',{id:dMyId(),pf:dProf()});hi();
  clearInterval(DM.hiT);DM.hiT=setInterval(()=>{if(DM.st!=='room'){clearInterval(DM.hiT);return}
    if(Date.now()-DM.rt>(DM.inv?60000:7000)){if(DM.inv){dvCancel(`${esc(DM.inv.n)} n'a pas répondu à ton défi.`);return}clearInterval(DM.hiT);lvLeave(DM.room);DM.room=null;DM.pair=null;dvSeek(true);return}hi();if(DM.pair&&DM.lob)lvCast(DM.lob,'pair',DM.pair)},1000)}
function dvGo(){DM.st='fight';clearInterval(DM.hiT);if(DM.lob){lvLeave(DM.lob);DM.lob=null}DM.pair=null;$('modal').classList.remove('on');DM.inv=null;duelStart(DM.peer.o,DM.room)}
function dvMsg(ev,p){if(!p||typeof p!=='object')return;
  if(ev==='hi'){if(typeof p.id!=='string'||p.id===dMyId())return;
    if(DM.st==='room'&&!DM.peer){const o=dOk(p.pf);if(!o)return;DM.peer={id:p.id.slice(0,40),o};DM.lastHi=Date.now();lvCast(DM.room,'hi',{id:dMyId(),pf:dProf()});dvGo()}
    else if(DM.peer&&p.id===DM.peer.id&&DU&&DU.cdn>0&&Date.now()-DM.lastHi>800){DM.lastHi=Date.now();lvCast(DM.room,'hi',{id:dMyId(),pf:dProf()})}return}
  if(ev==='no'&&DM.st==='room'){dvCancel(`${esc(DM.inv?DM.inv.n:'Ton ami')} a refusé le duel.`);return}
  if(!DU||!DU.net||DU.net!==DM.room||DU.over)return;
  DU.seen=Date.now();const n=DU.o.n;
  if(ev==='hit')dRecv(+p.d,p.l,p.b);
  else if(ev==='hp'){const f=+p.f;if(f>=0&&f<=1)DU.hp[1]=f*DU.max[1]}
  else if(ev==='sp'){if(DU.cdn<=0&&DU.warn<=0&&DU.t>0){DU.warn=1.1;DU.wd=+p.d;DU.wn=String(p.n||'').slice(0,20);DU.parried=false;$('dwarn').classList.add('on');sfx('boss');vib(40)}else dRecv(+p.d,p.n,1)}
  else if(ev==='par'){dFloat(1,'Paré !','big');sfx('miss')}
  else if(ev==='ko')duelEnd(true,p.q?`${n} a abandonné.`:`Tu as vaincu ${n} en direct !`);
  else if(ev==='fin'){const f=+p.f;if(f>=0&&f<=1)DU.fin=f}}
/* damage sent by the other player lands on my own health, which I own and report */
function dRecv(d,l,b){if(!DU||DU.over||DU.t<=0||!(d>0))return;d=Math.min(d,DU.max[0]*.4);
  DU.hp[0]=Math.max(0,DU.hp[0]-d);dFloat(0,(l?String(l).replace(/[<>&]/g,'').slice(0,20)+' ':'')+Math.round(d),b?'big':'');
  const f=$('df1'),g=$('df0');if(f&&g){f.classList.remove('lunge');void f.offsetWidth;f.classList.add('lunge');g.classList.remove('ouch');void g.offsetWidth;g.classList.add('ouch')}
  sfx(b?'crit':'hit');const now=Date.now();if(now-(DU.hpT||0)>250||DU.hp[0]<=0){DU.hpT=now;lvCast(DU.net,'hp',{f:DU.hp[0]/DU.max[0]})}
  if(DU.hp[0]<=0)duelEnd(false,`${DU.o.n} t'a vaincu en direct.`)}
/* called each frame by duelLoop: countdown, keep-alive, opponent lost, end of time. Returns true to skip the normal step */
function dNetStep(dt){const n=DU.o.n;
  $('dh0').style.width=DU.hp[0]/DU.max[0]*100+'%';$('dh1').style.width=DU.hp[1]/DU.max[1]*100+'%';
  if(DU.cdn>0){DU.cdn-=dt;DU.seen=Date.now();const e=$('dcd');if(e){e.textContent=DU.cdn>0?Math.ceil(DU.cdn):'Combat !';if(DU.cdn<=0)setTimeout(()=>e.remove(),700)}return DU.cdn>0}
  if(Date.now()-DU.seen>10000){duelEnd(true,`${n} s'est déconnecté : victoire par forfait.`);return true}
  DU.pg=(DU.pg||0)+dt;if(DU.pg>2){DU.pg=0;lvCast(DU.net,'hp',{f:DU.hp[0]/DU.max[0]})}
  if(DU.t<=0){dNetFin();return true}return false}
function dNetFin(){if(DU.over)return;if(!DU.finS){DU.finS=Date.now();DU.myF=DU.hp[0]/DU.max[0];lvCast(DU.net,'fin',{f:DU.myF});$('dtime').textContent='0'}
  if(DU.fin==null&&Date.now()-DU.finS<3000)return;const th=DU.fin!=null?DU.fin:DU.hp[1]/DU.max[1],me=DU.myF;
  duelEnd(me>th||(me===th&&DM.peer&&dMyId()<DM.peer.id),'Temps écoulé : le héros avec le plus de vie l\'emporte.')}
function dNetEnd(win,why){const t=DU.net;if(!win&&!DU.finS)lvCast(t,'ko',why?{}:{q:1});DM.st='';DM.peer=null;setTimeout(()=>{lvLeave(t);if(DM.room===t)DM.room=null},1500)}
/* invitations between friends */
function dvInvite(fid){if(!S.acct||!S.acct.id){toast('Crée ton compte en ligne pour défier un ami','');return}if(fid===S.acct.id||!dvCan())return;
  dvStop();const room=dRoomId(),t=lvJoin(fid,()=>{});lvCast(t,'duel',{id:dMyId(),n:String(S.acct.name||S.pname||'Un joueur').slice(0,16),room});setTimeout(()=>lvLeave(t),4000);
  DM.inv={id:fid,n:pName(fid)};dvRoom(room,`Défi envoyé à <b>${esc(DM.inv.n)}</b>. En attente de sa réponse…`)}
function dvInvited(p){if(!p||typeof p.room!=='string'||!/^dv[a-z0-9]{4,20}$/.test(p.room))return;const n=String(p.n||'Un joueur').replace(/[<>&"]/g,'').slice(0,16);
  if(DU||DM.st||playBusy())return;
  DM.pend={room:p.room,n,t:Date.now()};sfx('boss');vib([60,40,60]);
  showModal(`<h2>Duel en direct !</h2><p><b>${n}</b> te défie en 1 contre 1 : ton héros et tes alliés contre les siens.</p><div class="vbtns"><button class="big" data-dvok>Accepter</button><button class="vb2" data-dvno>Refuser</button></div>`)}
function dvHtml(){const fr=frGet().filter(id=>!S.acct||id!==S.acct.id).slice(0,8),pl=ONL.players||[];
  return `<div class="ph"><div><h2>Duel en direct</h2><p>Affronte un vrai joueur en 1 contre 1 avec ton héros et tes alliés. Frappe au bon moment, pare ses attaques spéciales !</p></div></div>
  <div class="duelb"><div class="drow"><span>Puissance <b>${duelPow()}</b> · Alliés <b>${dAlN()}</b></span><button class="big" data-dvs>Trouver un adversaire</button></div>
  ${fr.length?`<div class="dvfr">${fr.map(id=>{const q=pl.find(x=>x.id===id),on=q&&Date.now()-Date.parse(q.updated_at||0)<6e5;return `<div class="drow"><span>${on?'<i class="ondot" title="en ligne"></i>':''}${esc(pName(id))}</span><button class="vb2" data-dvf="${esc(id)}">Défier</button></div>`}).join('')}</div>`:`<p class="note">Ajoute des amis dans l'onglet Alliés pour les défier directement.</p>`}
  ${S.stats.dvw?`<p class="note">Victoires en direct : ${S.stats.dvw}</p>`:''}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dvs],[data-dvf],[data-dvx],[data-dvok],[data-dvno]');if(!b)return;
  if(b.dataset.dvs!==undefined){$('modal').classList.remove('on');dvSeek()}
  else if(b.dataset.dvf)dvInvite(b.dataset.dvf);
  else if(b.dataset.dvx!==undefined)dvCancel();
  else if(b.dataset.dvok!==undefined){const p=DM.pend;DM.pend=null;$('modal').classList.remove('on');if(!p||Date.now()-p.t>55000){toast('Ce défi a expiré','');return}if(!dvCan())return;dvStop();DM.inv=null;dvRoom(p.room,`Connexion au duel contre <b>${esc(p.n)}</b>…`)}
  else if(b.dataset.dvno!==undefined){const p=DM.pend;DM.pend=null;$('modal').classList.remove('on');if(p){const t=lvJoin(p.room,()=>{});lvCast(t,'no',{});setTimeout(()=>lvLeave(t),2000)}}});
