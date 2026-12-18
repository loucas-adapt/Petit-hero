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
function repairOne(b){const c=repCost(b);if(!b.dmg||S.stone<c){sfx('miss');vToast('Pas assez de pierre pour réparer');return false}S.stone-=c;delete b.dmg;sfx('build');dirty=true;try{if(V3)syncV3()}catch(e){}return true}
function repairAll(){const L=dmgList();if(!L.length)return;const c=L.reduce((a,b)=>a+repCost(b),0);if(S.stone<c){sfx('miss');vToast('Pas assez de pierre pour tout réparer');return}
  S.stone-=c;for(const b of L)delete b.dmg;sfx('build');vib(20);dirty=true;try{if(V3)syncV3()}catch(e){}try{vBubbles()}catch(e){}vToast(`${L.length} bâtiment${L.length>1?'s':''} réparé${L.length>1?'s':''}`)}
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-vrepall]')){$('modal').classList.remove('on');repairAll();if($('vill').classList.contains('on'))vRender()}});
/* online attacks against me, seen at each refresh of the players list: only new ones count, the first look only remembers where we are */
function onlDefCheck(){if(!S.acct||!Array.isArray(ONL.atk))return;const me=S.acct.id,mine=ONL.atk.filter(a=>a.defender===me);
  if(!S.dlog){S.dlog={t:mine.reduce((m,a)=>Math.max(m,Date.parse(a.created_at)||0),Date.now())};dirty=true;return}
  const nw=mine.filter(a=>(Date.parse(a.created_at)||0)>S.dlog.t).sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at));if(!nw.length)return;
  S.dlog.t=Date.parse(nw[nw.length-1].created_at);dirty=true;let rep=null;
  for(const a of nw){const r=villageHit(a.pct|0,a.stars|0,Date.parse(a.created_at),pName(a.attacker));if(r)rep=r}
  if(rep&&!RS&&!$('modal').classList.contains('on'))hitReport(rep);else if(rep)vToast(`${rep.who} t'a attaqué : ${rep.n} bâtiment${rep.n>1?'s':''} endommagé${rep.n>1?'s':''}`);else vToast('Ton bouclier a protégé ton village d\'une attaque')}
