/* ---------- weekly event: one bonus a week, the same for every player (it follows the week number) ---------- */
const WEV=[
  {k:'td',n:'Semaine des Tours',d:'Les vagues des Tours rapportent deux fois plus de pierre.'},
  {k:'rare',n:'Semaine des collectionneurs',d:'Les cartes rares, épiques et légendaires tombent 50 % plus souvent dans les paquets.'},
  {k:'raid',n:'Semaine des raids',d:'Les raids de squelettes sont 30 % plus solides, mais rapportent deux fois plus.'},
  {k:'mine',n:'Semaine des carrières',d:'Les carrières produisent 50 % de pierre en plus.'},
  {k:'story',n:'Semaine des héros',d:'Le mode histoire rapporte deux fois plus de pierre.'},
  {k:'online',n:'Semaine des conquérants',d:'Les attaques en ligne gagnées rapportent deux fois plus d\'étoiles et de poussière.'}];
const wev=()=>WEV[((weekId()%WEV.length)+WEV.length)%WEV.length];
const wevOn=k=>wev().k===k;
function wevShow(){if(S.wevSeen===weekId())return;S.wevSeen=weekId();dirty=true;const e=wev();
  setTimeout(()=>{if($('modal').classList.contains('on')||RS)return;showModal(`<h2>${e.n}</h2><p>${e.d}</p><p class="note">Toute la semaine, jusqu'à lundi. Un nouvel événement arrive chaque semaine.</p><button class="big" data-close>Super !</button>`)},900)}

/* ---------- winter festival (7 January to the end of February): snowflakes won in defenses, raids and attacks
   unlock three rewards, the last one the "Givre" look for the buildings; the snowy decorations stay buildable ---------- */
const wfYear=(d=new Date())=>d.getFullYear();
const WFG=[{n:30,t:()=>`${fmt(150*hallL())} pierres`,f:()=>{S.stone=(S.stone||0)+150*hallL()}},{n:80,t:()=>'1 paquet épique',f:()=>{S.epacks=(S.epacks||0)+1}},{n:150,t:()=>'Apparence « Givre » + 50 étoiles',f:()=>{if(!S.skins)S.skins={};S.skins.hiver=Date.now();S.stars+=50}}];
function wfGet(){if(!S.wf||S.wf.y!==wfYear())S.wf={y:wfYear(),f:0,got:[]};return S.wf}
function wfAdd(n){if(!isWinter()||CLOCKBAD||!(n>0))return;const w=wfGet();const b=WFG.findIndex((g,i)=>!w.got[i]&&w.f<g.n);w.f+=n;dirty=true;toast(`❄ +${n} flocon${n>1?'s':''} (${w.f})`,'');if(b>=0&&w.f>=WFG[b].n)setTimeout(()=>toast('Festival d\'hiver : une récompense t\'attend !',''),1200)}
function wfShow(){const w=wfGet(),mx=WFG[WFG.length-1].n;
  showModal(`<h2>Festival d'hiver ❄</h2><p>Gagne des flocons jusqu'à fin février : <b>3</b> par défense gagnée, <b>2</b> par raid repoussé ou village pillé, et jusqu'à <b>10</b> en mode infini.</p>
  <div class="wfbar"><i style="width:${Math.min(100,100*w.f/mx)}%"></i><span>${w.f} / ${mx}</span></div>
  ${WFG.map((g,i)=>`<div class="plrow"><div><b>${g.n} flocons</b><small>${g.t()}</small></div>${w.got[i]?'<span class="ok">Reçu ✓</span>':`<button class="buy" data-wfg="${i}" ${w.f<g.n?'disabled':''}><span>Récupérer</span></button>`}</div>`).join('')}
  <button class="big" data-close style="margin-top:8px">Fermer</button>`)}
function wfIntro(){if(!isWinter())return;const w=wfGet();if(w.seen)return;w.seen=1;dirty=true;setTimeout(()=>{if($('modal').classList.contains('on')||RS)return;wfShow()},1600)}
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-wfg]');if(!b)return;const i=+b.dataset.wfg,w=wfGet(),g=WFG[i];if(!g||w.got[i]||w.f<g.n)return;w.got[i]=1;g.f();save();sfx('relic');vib(30);toast('Récompense : '+g.t(),'');wfShow()});
