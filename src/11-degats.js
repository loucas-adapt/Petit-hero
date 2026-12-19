/* ---------- being attacked: some buildings are damaged (they stop working until repaired) and some stone is lost;
   afterwards a 6-hour shield protects the village, so losses never pile up without end ---------- */
const SHIELD_H=6,DMG_MAX=5;
const shieldLeft=()=>Math.max(0,(S.shield||0)-Date.now());
const repCost=b=>Math.max(5,Math.ceil(bCost(b.t,Math.max(1,b.l))*.2));
const dmgList=()=>S.vil.b.filter(b=>b.dmg);
/* hits the village: pct 0..100 of the attack, stars 0..3; returns what was lost, or null under the shield */
function villageHit(pct,stars,seed,who){if(shieldLeft()>0)return null;
  const R2=rng(Math.floor(seed)%2147483647||7),pool=S.vil.b.filter(b=>b.t!=='hall'&&b.t!=='wall'&&!isDeco(b.t)&&!b.bt&&!b.dmg&&b.l>0);
  const n=Math.min(DMG_MAX,pool.length,Math.max(pct>0?1:0,Math.round(pool.length*.3*pct/100)));
  for(let i=0;i<n;i++){const k=Math.floor(R2()*pool.length);const b=pool.splice(k,1)[0];b.dmg=1}
  const share=Math.min(.15,.02+.04*stars),stone=Math.floor((S.stone||0)*share);S.stone=Math.max(0,(S.stone||0)-stone);
  let mines=0;for(const b of S.vil.b)if(b.t==='mine'&&b.st){const g=Math.floor(b.st*.5);mines+=g;b.st-=g}
  S.shield=Date.now()+SHIELD_H*3600e3;dirty=true;try{if(V3)syncV3()}catch(e){}try{vBubbles()}catch(e){}
  return {who,pct,stars,n,stone,mines}}
function hitReport(r){const c=dmgList().reduce((a,b)=>a+repCost(b),0);
  showModal(`<h2>${r.who?esc(r.who)+' t\'a attaqué !':'Ton village a été attaqué !'}</h2><div class="rstars">${[0,1,2].map(i=>`<span class="rs ${i<r.stars?'on':''}">★</span>`).join('')}</div>
  <p>${r.pct} % du village détruit.</p><div class="chips" style="justify-content:center;margin:8px 0">${r.stone?`<span class="no">${STONE}−${fmt(r.stone)}</span>`:''}${r.mines?`<span class="no">Carrières −${fmt(r.mines)}</span>`:''}${r.n?`<span class="no">${r.n} bâtiment${r.n>1?'s':''} endommagé${r.n>1?'s':''}</span>`:''}</div>
  <p class="note">Les bâtiments endommagés ne produisent plus et ne défendent plus tant qu'ils ne sont pas réparés. Un <b>bouclier de ${SHIELD_H} h</b> protège maintenant ton village : les attaques pendant ce temps ne te font rien perdre.</p>
  ${c?`<button class="big" data-vrepall ${S.stone<c?'disabled':''}>Tout réparer · <span class="cost">${STONE}${fmt(c)}</span></button>`:''}<button class="big alt" data-close style="margin-top:8px">D'accord</button>`)}
function repairOne(b){const c=repCost(b);if(!b.dmg||S.stone<c){sfx('miss');vToast('Pas assez de pierre pour réparer');return false}S.stone-=c;delete b.dmg;S.stats.reps=(S.stats.reps||0)+1;sfx('repair');dirty=true;try{if(V3)syncV3()}catch(e){}return true}
function repairAll(){const L=dmgList();if(!L.length)return;const c=L.reduce((a,b)=>a+repCost(b),0);if(S.stone<c){sfx('miss');vToast('Pas assez de pierre pour tout réparer');return}
  S.stone-=c;for(const b of L)delete b.dmg;S.stats.reps=(S.stats.reps||0)+L.length;sfx('repair');vib(20);dirty=true;try{if(V3)syncV3()}catch(e){}try{vBubbles()}catch(e){}vToast(`${L.length} bâtiment${L.length>1?'s':''} réparé${L.length>1?'s':''}`)}
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-vrepall]')){$('modal').classList.remove('on');repairAll();if($('vill').classList.contains('on'))vRender()}});
/* online attacks against me, seen at each refresh of the players list: only new ones count, the first look only remembers where we are */
function onlDefCheck(){if(!S.acct||!Array.isArray(ONL.atk))return;const me=S.acct.id,mine=ONL.atk.filter(a=>a.defender===me);
  if(!S.dlog){S.dlog={t:mine.reduce((m,a)=>Math.max(m,Date.parse(a.created_at)||0),Date.now())};dirty=true;return}
  const nw=mine.filter(a=>(Date.parse(a.created_at)||0)>S.dlog.t).sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at));if(!nw.length)return;
  S.dlog.t=Date.parse(nw[nw.length-1].created_at);dirty=true;let rep=null;
  for(const a of nw){const r=villageHit(a.pct|0,a.stars|0,Date.parse(a.created_at),pName(a.attacker));if(r)rep=r;dlogAdd({t:Date.parse(a.created_at)||Date.now(),id:a.attacker,who:pName(a.attacker),stars:a.stars|0,pct:a.pct|0,stone:r?r.stone:0,n:r?r.n:0,sh:!r})}
  if(rep&&!RS&&!$('modal').classList.contains('on'))hitReport(rep);else if(rep)vToast(`${rep.who} t'a attaqué : ${rep.n} bâtiment${rep.n>1?'s':''} endommagé${rep.n>1?'s':''}`);else vToast('Ton bouclier a protégé ton village d\'une attaque')}

/* attack journal: the last 20 attacks received (players and lost raids), with what they cost and a way to strike back */
/* replay viewer: the village seen from above, the skeletons as red dots, Lumi in gold, buildings fading when they fall */
function rpShow(){let R=null;try{R=JSON.parse(localStorage.getItem('ph_rp')||'null')}catch(e){}if(!R||!R.f||!R.f.length){toast('Aucun raid enregistré','');return}
  showModal(`<h2>Rejeu du raid niv ${R.L}</h2><p class="note">${agoTxt(R.t)} · ${'★'.repeat(R.stars)}${'☆'.repeat(3-R.stars)} · points rouges : squelettes · point doré : Lumi · carrés violets : tes tours.</p><canvas id="rpcv" width="320" height="320" style="width:100%;max-width:320px;background:#cfe7a8;border:3px solid #24122e;border-radius:14px"></canvas><div class="rpbar"><button class="vb2" data-rpp>⏸</button><input id="rpsl" type="range" min="0" max="${R.f.length-1}" value="0" step="0.1"><button class="vb2" data-rpx>×2</button></div><button class="big" data-close>Fermer</button>`);
  const cv=$('rpcv'),c=cv.getContext('2d'),P=R.b.map(([t,q,r])=>hx(q,r));let mn=1e9,mx=-1e9;for(const [x,z] of P){mn=Math.min(mn,x,z);mx=Math.max(mx,x,z)}
  const pad=2.2,sc2=300/((mx-mn)+pad*2),X=v=>10+(v-mn+pad)*sc2,col=t=>t==='hall'?'#c9a25a':TOW[t]&&t!=='hall'&&t!=='barracks'?'#7a5ce0':t==='wall'?'#6a5a4a':'#8fb0d0';
  const st={t:0,play:true,spd:1,last:performance.now()};cv.__rp=st;
  const draw=()=>{const i=Math.floor(st.t),k=st.t-i,f=R.f[i],g=R.f[Math.min(R.f.length-1,i+1)];c.clearRect(0,0,320,320);
    const dead=new Set(f.d);R.b.forEach(([t],j)=>{const [x,z]=P[j];c.globalAlpha=dead.has(j)?.25:1;c.fillStyle=col(t);c.strokeStyle='#24122e';c.lineWidth=2;const w=t==='hall'?20:t==='wall'?7:13;c.beginPath();c.rect(X(x)-w/2,X(z)-w/2,w,w);c.fill();c.stroke()});c.globalAlpha=1;
    const lerp=(a,b)=>a+(b-a)*k;f.e.forEach((e,j)=>{const n=g.e[j]||e;c.fillStyle='#24122e';c.beginPath();c.arc(X(lerp(e[0],n[0])),X(lerp(e[1],n[1])),e[2]?8:5,0,7);c.fill();c.fillStyle=e[2]?'#a020f0':'#ef3b4a';c.beginPath();c.arc(X(lerp(e[0],n[0])),X(lerp(e[1],n[1])),e[2]?6:3.5,0,7);c.fill()});
    if(f.h){const n=g.h||f.h;c.fillStyle='#24122e';c.beginPath();c.arc(X(lerp(f.h[0],n[0])),X(lerp(f.h[1],n[1])),7,0,7);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.arc(X(lerp(f.h[0],n[0])),X(lerp(f.h[1],n[1])),5,0,7);c.fill()}
    c.fillStyle='#24122e';c.font='bold 14px sans-serif';c.fillText(i+' s',10,310)};
  const loop=now=>{if(!document.body.contains(cv))return;const dt=(now-st.last)/1000;st.last=now;if(st.play){st.t=Math.min(R.f.length-1,st.t+dt*st.spd);if(st.t>=R.f.length-1)st.play=false;const sl=$('rpsl');if(sl)sl.value=st.t}draw();requestAnimationFrame(loop)};requestAnimationFrame(loop);
  $('rpsl').oninput=e=>{st.t=+e.target.value;st.play=false};}
document.addEventListener('click',e=>{if(e.target.closest('[data-rplay]')){sfx('page');rpShow();return}const cv=$('rpcv');if(!cv||!cv.__rp)return;const st=cv.__rp;
  const p=e.target.closest('[data-rpp]');if(p){st.play=!st.play;if(st.play&&st.t>=+$('rpsl').max)st.t=0;p.textContent=st.play?'⏸':'▶';return}
  const x=e.target.closest('[data-rpx]');if(x){st.spd=st.spd===1?2:st.spd===2?4:1;x.textContent='×'+(st.spd===4?1:st.spd*2)}});
function dlogAdd(e){if(!Array.isArray(S.dhist))S.dhist=[];S.dhist.unshift(e);S.dhist=S.dhist.slice(0,20);dirty=true}
const agoTxt=t=>{const m=(Date.now()-t)/6e4;return m<1?'à l\'instant':m<60?`il y a ${Math.round(m)} min`:m<1440?`il y a ${Math.round(m/60)} h`:`il y a ${Math.round(m/1440)} j`};
function dlogRow(e){return `<div class="wrow dlr"><span class="frn"><b>${esc(e.who||'?')} · ${'★'.repeat(e.stars)}${'☆'.repeat(3-e.stars)} ${e.pct} %</b><small>${agoTxt(e.t)} · ${e.sh?'bouclier : rien perdu':[e.stone?`−${fmt(e.stone)} pierres`:'',e.n?`${e.n} bâtiment${e.n>1?'s':''} endommagé${e.n>1?'s':''}`:''].filter(Boolean).join(' · ')||'rien perdu'}</small></span>${e.id?`<button class="claim" data-oatk="${e.id}">Revanche</button>`:''}</div>`}
function dlogHtml(n){const L=S.dhist||[];if(!L.length)return '';const sh=shieldLeft();
  return `<h4 style="margin:10px 0 4px">Attaques subies</h4>${sh>0?`<p class="note" style="margin:0 0 4px">Bouclier actif encore ${fmtT(sh/1000)} : les attaques ne te font rien perdre.</p>`:''}${L.slice(0,n).map(dlogRow).join('')}${localStorage.getItem('ph_rp')?'<button class="vb2" data-rplay style="margin-top:6px">Revoir le dernier raid de squelettes</button>':''}${L.length>n?`<button class="vb2" data-dlogall style="margin-top:6px">Tout voir (${L.length})</button>`:''}`}
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-oatk]');if(!b||!$('mbox').querySelector('.dlogfull'))return;$('modal').classList.remove('on');onlAttack(b.dataset.oatk)});

/* end of a fight: a big banner (victory with rays and stars, or defeat) before the report */
function endFx(win,title,stars){const o=document.createElement('div');o.id='endfx';o.className=win?'win':'lose';
  o.innerHTML=`<div class="efr"></div><div class="eft">${title}</div>${win&&stars!=null?`<div class="efs">${[0,1,2].map(i=>`<span class="${i<stars?'on':''}" style="--d:${.25+i*.18}s">★</span>`).join('')}</div>`:''}`;
  document.body.appendChild(o);if(win){sfx('win');try{confetti(['#ffd23f','#fff3a8','#ff9f1c','#fff'],40)}catch(e){}}else sfx('fail');vib(win?[40,40,90]:120);setTimeout(()=>o.classList.add('out'),1150);setTimeout(()=>o.remove(),1500)}
