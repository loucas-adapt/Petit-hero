/* ---------- expeditions (1.11): Lumi's companions leave on an expedition while you play or are away.
   Three destinations a day; a safe route always brings its reward, a risky one brings more but can go wrong
   (decided when they leave, so closing the game changes nothing) ---------- */
const EXPD=[
  {n:'Ruines de la Prairie',d:'De vieilles pierres taillées à rapporter au village.',k:'stone'},
  {n:'Grottes de cristal',d:'Des essences brillent au fond des grottes.',k:'ess'},
  {n:'Camp des marchands',d:'Les marchands paient bien les escortes.',k:'gold'},
  {n:'Tour oubliée',d:'Un grimoire de cartes dort en haut de la tour.',k:'pack'},
  {n:'Lac des étoiles',d:'Les étoiles tombent dans ce lac la nuit.',k:'stars'},
  {n:'Marais sauvage',d:'Les bêtes du portail gardent des trésors.',k:'stone'}];
const EXPT=[[30,'30 min'],[120,'2 h'],[360,'6 h']];
function expDay(){const d=dayKey();let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const o=[...EXPD.keys()];for(let i=o.length-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=h%(i+1);[o[i],o[j]]=[o[j],o[i]]}return o.slice(0,3).map((di,i)=>({di,ti:i}))}
const expOpen=()=>(S.comp||[]).filter(l=>l>0).length>=1;
function expRew(di,ti,risk,ok){const E=EXPD[di],m=EXPT[ti][0]/30,ncomp=(S.comp||[]).filter(l=>l>0).length,f=m*(1+ncomp*.04)*(risk?(ok?2.2:.3):1),hl=typeof hallL==='function'?hallL():1;
  return E.k==='stone'?{stone:Math.round(60*hl**1.5*f)}:E.k==='ess'?{ess:Math.max(1,Math.round(3*f))}:E.k==='gold'?{gold:Math.ceil(goldOf(Math.max(1,S.maxZone))*goldMult()*8*f)}:E.k==='pack'?{packs:Math.max(1,Math.round(f/4)),stone:Math.round(15*hl*f)}:{stars:Math.max(1,Math.round(2*f))}}
function expTxt(r){return [r.stone?fmt(r.stone)+' pierres':'',r.ess?r.ess+' essences':'',r.gold?fmt(r.gold)+' or':'',r.packs?r.packs+' paquet'+(r.packs>1?'s':''):'',r.stars?r.stars+' étoiles':''].filter(Boolean).join(' · ')}
function expHtml(){if(!expOpen())return '';const x=S.exp,now=Date.now();
  if(x){const E=EXPD[x.di],left=x.t1-now;return `<div class="expb"><div class="eh"><b>Expédition : ${E.n}</b><small>${x.risk?'Route risquée':'Route sûre'} · ${left>0?'retour dans '+fmtT(left/1000):'tes compagnons sont rentrés !'}</small></div>${left>0?`<div class="bar"><i style="width:${Math.round(100*(1-left/(x.t1-x.t0)))}%"></i></div>`:'<button class="claim" data-expok>Voir le butin</button>'}</div>`}
  const g=S.expD===dayKey()?S.expN|0:0;if(g>=3)return `<div class="expb"><div class="eh"><b>Expéditions</b><small>Tes compagnons se reposent : 3 expéditions par jour, reviens demain.</small></div></div>`;
  return `<div class="expb"><div class="eh"><b>Expéditions du jour (${3-g} restante${3-g>1?'s':''})</b><small>Tes compagnons partent explorer, même quand tu ne joues pas. Plus tu as de compagnons, plus ils rapportent.</small></div>
  ${expDay().map(({di,ti})=>{const E=EXPD[di];return `<div class="expr"><div><b>${E.n} · ${EXPT[ti][1]}</b><small>${E.d}<br>Sûre : ${expTxt(expRew(di,ti,0,1))}<br>Risquée (6 chances sur 10) : ${expTxt(expRew(di,ti,1,1))}</small></div><div class="exbtn"><button class="vb2" data-expgo="${di}:${ti}:0">Sûre</button><button class="vb2 risk" data-expgo="${di}:${ti}:1">Risquée</button></div></div>`}).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-expgo],[data-expok]');if(!b)return;
  if(b.dataset.expgo){if(S.exp)return;const [di,ti,r]=b.dataset.expgo.split(':').map(Number);if(!EXPD[di]||!EXPT[ti])return;if(S.expD!==dayKey()){S.expD=dayKey();S.expN=0}if(S.expN>=3)return;S.expN++;
    const now=Date.now();S.exp={di,ti,risk:r?1:0,ok:r?Math.random()<.6:true,t0:now,t1:now+EXPT[ti][0]*60000};dirty=true;save();sfx('march');toast('Tes compagnons partent en expédition !','');renderPanel();try{notifPlan()}catch(x){}return}
  if(b.dataset.expok!==undefined){const x=S.exp;if(!x||Date.now()<x.t1)return;const r=expRew(x.di,x.ti,x.risk,x.ok);S.exp=null;
    if(r.stone)S.stone=(S.stone||0)+r.stone;if(r.gold){S.gold+=r.gold;S.stats.earned+=r.gold}if(r.stars)S.stars+=r.stars;if(r.packs)S.packs=(S.packs||0)+r.packs;
    if(r.ess){const el=biome(S.maxZone).el;S.ess[el]=(S.ess[el]||0)+r.ess}dirty=true;save();sfx(x.risk&&!x.ok?'fail':'relic');
    showModal(`<h2>${x.risk?(x.ok?'Expédition réussie !':'Expédition difficile…'):'Retour d\'expédition'}</h2><p>${x.risk&&!x.ok?'La route risquée a mal tourné : tes compagnons rapportent quand même un peu.':'Tes compagnons rentrent de : <b>'+EXPD[x.di].n+'</b>.'}</p><p><b>${expTxt(r)}</b></p><button class="big" data-close>Super !</button>`);renderPanel()}});
setInterval(()=>{if(S&&S.exp&&typeof tabNow!=='undefined'&&tabNow==='comp')renderPanel()},30000);
