/* ---------- live attacks (1.10): the attacker sends the fight about 3 times a second on a Supabase Realtime channel named after
   the defender (no database change needed); a defender who has the game open is told and can watch it in his own village.
   Only positions are sent: the result still comes from the attack recorded on the server ---------- */
const LV={ws:null,ref:0,hb:0,q:[],open:false,cb:{}};
const LVTY=['pk','pr','pb','pm','pz','pf','lumi','leurre'];
function lvConn(){if(LV.ws&&LV.ws.readyState<2)return;if(typeof WebSocket==='undefined'||!navigator.onLine)return;
  try{const ws=new WebSocket(SB.replace('https','wss')+'/realtime/v1/websocket?apikey='+SBK+'&vsn=1.0.0');LV.ws=ws;LV.open=false;
    ws.onopen=()=>{LV.open=true;for(const t of Object.keys(LV.cb))lvJoinSend(t);LV.q.splice(0).forEach(m=>ws.send(m));clearInterval(LV.hb);LV.hb=setInterval(()=>lvSend({topic:'phoenix',event:'heartbeat',payload:{}}),25000)};
    ws.onmessage=m=>{let d;try{d=JSON.parse(m.data)}catch(e){return}if(d.event==='broadcast'&&LV.cb[d.topic]&&d.payload)try{LV.cb[d.topic](d.payload.event,d.payload.payload||{})}catch(e){console.error(e)}};
    ws.onclose=()=>{LV.open=false;clearInterval(LV.hb);if(Object.keys(LV.cb).length)setTimeout(lvConn,5000)}}catch(e){}}
function lvSend(o){o.ref=String(++LV.ref);const s=JSON.stringify(o);if(LV.open&&LV.ws.readyState===1)LV.ws.send(s);else{if(LV.q.length<40)LV.q.push(s);lvConn()}}
function lvJoinSend(t){lvSend({topic:t,event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''},postgres_changes:[],private:false}}})}
function lvJoin(id,cb){const t='realtime:atk-'+id;LV.cb[t]=cb||(()=>{});if(LV.open)lvJoinSend(t);else lvConn();return t}
function lvLeave(t){if(!t||!LV.cb[t])return;delete LV.cb[t];if(LV.open)lvSend({topic:t,event:'phx_leave',payload:{}})}
function lvCast(t,ev,p){if(t)lvSend({topic:t,event:'broadcast',payload:{type:'broadcast',event:ev,payload:p}})}

/* attacker: start, frames, end */
function lvAtkStart(R){if(!WAR||!WAR.o||!WAR.o.onlineId||!S.acct)return;R.lvT=lvJoin(WAR.o.onlineId);R.lvF=0;lvCast(R.lvT,'start',{n:String(S.acct.name||S.pname||'Un joueur').slice(0,16),id:S.acct.id})}
function lvAtkFrame(R,dt){if(!R.lvT||R.scout||R.over)return;R.lvF+=dt;if(R.lvF<.3)return;R.lvF=0;let k=0;
  const q=v=>Math.round(v*100)/100,cnt=R.bl.filter(x=>x.t!=='wall');
  const e=R.en.filter(x=>x.on&&!x.dead).map(x=>{if(!x.lid)x.lid=++k+R.en.indexOf(x)*1000;return [x.lid,q(x.x),q(x.z),Math.max(0,LVTY.indexOf(x.hero?'lumi':x.ty)),Math.round(100*x.hp/x.max),x.atk||x.fightH||x.shooting?1:0]});
  const b=R.bl.filter(x=>x.hp<x.max||x.dead).map(x=>[x.q,x.r,x.t==='wall'?1:0,x.dead?0:Math.max(1,Math.round(100*x.hp/x.max))]);
  lvCast(R.lvT,'f',{e,b,pc:Math.round(cnt.filter(x=>x.dead).length/Math.max(1,cnt.length)*100)})}
function lvAtkEnd(R,stars,pct){if(!R||!R.lvT)return;const t=R.lvT;lvCast(t,'end',{stars,pct});R.lvT=null;setTimeout(()=>lvLeave(t),1500)}

/* defender: told when someone attacks, can watch */
const LS={on:false,n:'',f:null,last:0,watch:false};
function lvMine(){if(!S.acct||!S.acct.id||LS.sub===S.acct.id)return;LS.sub=S.acct.id;lvJoin(S.acct.id,lvOnAtk)}
function lvOnAtk(ev,p){
  if(ev==='start'){LS.on=true;LS.n=String(p.n||'Un joueur').replace(/</g,'').slice(0,16);LS.f=null;LS.last=Date.now();lvBanner();sfx('boss');vib(80);return}
  if(!LS.on)return;LS.last=Date.now();
  if(ev==='f'){LS.f=p;if(LS.watch)lvApply(p);lvBanner();return}
  if(ev==='end'){LS.on=false;const st=Math.max(0,Math.min(3,p.stars|0));toast(`${LS.n} a fini son attaque : ${'★'.repeat(st)}${'☆'.repeat(3-st)} · ${p.pct|0} %`,'');lvBanner();if(LS.watch)setTimeout(lvStop,2500)}}
setInterval(()=>{if(LS.on&&Date.now()-LS.last>20000){LS.on=false;lvBanner();if(LS.watch)lvStop()}},5000);
function lvBanner(){let b=$('lvban');if(!LS.on&&!LS.watch){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.id='lvban';document.body.appendChild(b);b.onclick=()=>{if(LS.watch)lvStop();else lvWatch()}}
  b.classList.toggle('w',LS.watch);const pc=LS.f?LS.f.pc|0:0;b.innerHTML=LS.watch?`<b>⚔ ${esc(LS.n)} · ${pc} %</b><small>Arrêter de regarder</small>`:`<b>⚔ ${esc(LS.n)} t'attaque en direct !</b><small>${pc} % détruit · Regarder</small>`}
function lvWatch(){if(LS.watch||!LS.on)return;if(RS||D){toast('Termine d\'abord ta partie pour regarder','');return}
  if(!$('vill').classList.contains('on'))openVillage();const go=()=>{if(!LS.on)return;if(!V3||V3.lost){setTimeout(go,400);return}if(RS)return;
    RS={spect:1,live:true,over:false,war:false,en:[],bl:S.vil.b.filter(b=>!isDeco(b.t)&&b.l>0).map(b=>({b,t:b.t,q:b.q,r:b.r,l:b.l,hp:1,max:1,dead:false})),t:0,T:1e9,shots:[],hero:null};
    vSheet='';vSel=-1;vMode=null;vRender();$('modal').classList.remove('on');$('vill').classList.add('raid','lvw');LS.watch=true;lvBanner();if(LS.f)lvApply(LS.f);sfx('ui')};go()}
function lvApply(p){const R=RS;if(!R||!R.spect)return;const seen=new Set(),by=new Map(R.en.map(e=>[e.lid,e]));
  for(const [id,x,z,ti,hp,a] of (p.e||[])){seen.add(id);let e=by.get(id);const ty=LVTY[ti]||'pk';
    if(!e){e={lid:id,ty,hero:ty==='lumi'?1:0,x,z,tx:x,tz:z,hp:Math.max(1,hp),max:100,on:true,dead:false,sp:1,t0:0};if(ty==='leurre')e.decoy=1;R.en.push(e);raidSpawnVis(e)}
    e.tx=x;e.tz=z;e.hp=Math.max(1,hp);e.atk=a?1:null}
  for(const e of R.en)if(!e.dead&&!seen.has(e.lid)){e.dead=true;raidKillVis(e)}
  for(const [q,r,w,pc] of (p.b||[])){const a=R.bl.find(x=>x.q===q&&x.r===r&&(x.t==='wall')===!!w);if(!a||a.dead)continue;const nh=pc/100;
    if(pc<=0){a.hp=0;a.dead=true;raidDestroyVis(a)}else if(nh<a.hp-.001){a.hp=nh;raidHitBld(a)}}
  R.en=R.en.filter(e=>!e.dead||e.vis)}
function lvStep(R,dt){R.t+=dt;for(const e of R.en){if(e.dead)continue;const dx=e.tx-e.x,dz=e.tz-e.z,d=Math.hypot(dx,dz);e.moving=d>.02;if(d>.02){e.ry=Math.atan2(dx,dz);const k=Math.min(1,dt*7);e.x+=dx*k;e.z+=dz*k}}}
function lvStop(){if(!LS.watch)return;LS.watch=false;const R=RS;if(R&&R.spect){raidCleanVis();RS=null;$('vill').classList.remove('raid','lvw');setH($('vraidhud'),'');
  if(V3)for(const g of V3.groups.values())if(g.userData.ruin){delete g.userData.ruin;g.scale.set(1,1,1);g.rotation.z=0}vRender()}lvBanner()}
/* back in the game: the phone may have closed the connection in the background; reconnecting joins the channels again */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S&&S.acct){if(!LV.open)lvConn();lvMine()}});
