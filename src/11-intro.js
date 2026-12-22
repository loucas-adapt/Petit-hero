/* ===== "L'étincelle du début": the scripted intro for new players (about 2 minutes).
   It plays in a sandbox: S is copied when it starts, nothing is saved while it runs (save() and cloudSave() check INTRO),
   and the copy is put back at scene 5 or on "Passer le tuto", so the player starts from the normal first state
   (castle level 1 and the first buildings). S.intro=1 marks it as seen. ===== */
var INTRO=null;
const IFX=html=>{const s=$('istage');if(!s)return;s.innerHTML=html;s.classList.toggle('on',!!html);const o=$('intro');if(o)o.classList.toggle('st',!!html)};
const iTaps=()=>S.stats.taps-INTRO.b.taps;
const ISTEPS=[
  /* Scene 1: the spark and the first blow */
  {sc:1,t:'Lumi, jeune villageois, part à l\'aventure à mains nues. Un squelette ! <b>Tape-le.</b>',el:'#mon',
    in(){INTRO_MON='skeleton';try{spawn()}catch(e){}},done:()=>iTaps()>=3,max:14},
  {sc:1,t:'Tape vite et sans t\'arrêter : c\'est un <b>combo</b>, chaque coup frappe plus fort.',el:'#mon',done:()=>combo>=5,max:9},
  {sc:1,t:'Un <b>point faible</b> brille sur le monstre : touche-le pour un gros coup !',el:()=>$('weak').style.display==='block'?'#weak':'#mon',
    in(){nextWeak=0},done:()=>S.stats.weak>INTRO.b.weak,max:9},
  {sc:1,t:'Un <b>coffre volant</b> ! Attrape-le avant qu\'il ne s\'envole.',el:'.chest',
    in(){try{spawnChest()}catch(e){}},done:()=>!document.querySelector('.chest'),max:9},
  /* Scene 2: village and evolution (preview) */
  {sc:2,t:'Voici ton <b>village</b> : le Château, la mine, la caserne, la tour d\'archer… Tu le feras grandir.',el:'#vmapw',next:1,
    in(){try{openVillage()}catch(e){}},max:9},
  {sc:2,t:'Aperçu : avec des étoiles, Lumi <b>évolue</b>. Le voici en Guerrier ! Lance <b>Tourbillon</b>.',el:'[data-sk=tourbillon]',
    in(){try{closeVillage()}catch(e){}S.path=['egg','lumi','guerrier'];S.cds={};try{renderHero();renderSkills()}catch(e){}full=true;iFlash();sfx('evolve')},
    done:()=>(S.cds.tourbillon||0)>Date.now(),max:10,out(){if(!((S.cds.tourbillon||0)>Date.now()))try{useSkill('tourbillon')}catch(e){}}},
  {sc:2,t:'Et voici un <b>paquet de 5 cartes</b>. Chaque carte donne un bonus pour toujours. Retourne-les !',el:null,
    in(){try{openPack()}catch(e){}},done:()=>!$('open').classList.contains('on'),max:20,out(){if($('open').classList.contains('on')){$('open').classList.remove('on');OPEN=null;full=true}}},
  /* Scene 3: the other modes (preview) */
  {sc:3,t:'<b>Défendre</b> : ta troupe de soldats et d\'aventuriers passe par des portes. Choisis la bonne !',el:null,stage:()=>`<div class="iprev idef"><h4>Défendre</h4><div class="igates"><button data-igate="1" class="ok">×2</button><button data-igate="0" class="ko">−5</button></div><div class="itroop">${'<i></i>'.repeat(6)}</div><p id="igm">Quelle porte prendre ?</p></div>`,done:()=>INTRO.gate,max:10},
  {sc:3,t:'<b>Tours</b> : place des tours le long de la voie pour que rien n\'atteigne le Château.',el:null,next:1,max:8,stage:()=>`<div class="iprev itd"><h4>Tours</h4><div class="ilane">${i3('vb_td','🗼')}<span class="imob">${i3('soul','💀')}</span><span class="imob d2">${i3('soul','💀')}</span>${i3('tab_vil','🏰')}</div><p>Voie des monstres → Château</p></div>`},
  {sc:3,t:'<b>Donjon en groupe</b> : de 1 à 4 joueurs, chacun son rôle. Le Roi d\'os incante : <b>interromps-le !</b>',el:null,max:12,done:()=>INTRO.intr,
    stage:()=>`<div class="iprev idg"><h4>Donjon en groupe · 1 à 4 joueurs</h4><div class="iroles"><span>🛡 Tank</span><span>✚ Healer</span><span>⚔ DPS</span></div><div class="iboss">${i3('sk_eclipse','💀')}<b>Roi d'os</b><u><i id="icast"></i></u></div><button class="big" data-iintr>Interrompre !</button></div>`},
  /* Scene 4: the surprise raid */
  {sc:4,t:'Alerte ! Le <b>Roi d\'os</b>, aux ordres du Roi-Liche, lance un raid surprise !',el:null,max:6,
    in(){document.body.classList.add('iraid');sfx('boss');try{shake()}catch(e){}vib([60,40,90])},
    stage:()=>`<div class="iraidv"><div class="iwave">${Array.from({length:14},(_,i)=>`<span style="--d:${(i%7)*.25}s;--y:${(i*37)%70}%">${i3('soul','💀')}</span>`).join('')}</div><div class="iking">${i3('sk_eclipse','💀')}<b>👑 Roi d'os</b></div><p class="ialert">⚠ RAID</p></div>`},
  {sc:4,t:'Bien trop fort pour l\'instant… On se replie au village !',el:null,max:4},
  /* Scene 5: back to castle level 1 */
  {sc:5,t:'',el:null,in(){iRestore();document.body.classList.remove('iraid')},
    stage:()=>`<div class="iprev iend"><h4>Le calme revient</h4><p>Lumi repart avec son <b>Château niveau 1</b> et ses premiers bâtiments. Deviens plus fort dans l'aventure, et un jour, tu repousseras le Roi d'os !</p><p class="ibeta">Bêta gratuite, jouable dans le navigateur : le jeu évolue encore.</p><button class="big" data-iend>C'est parti !</button></div>`,done:()=>INTRO.end,max:600}
];
function iFlash(){const f=$('flash');f.style.background='#fff';f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>{f.style.transition='opacity 1s';f.style.opacity=0})}
function introStart(){if(INTRO||(typeof CG!=='undefined'&&CG)||DU||D||CH)return;
  $('modal').classList.remove('on');
  INTRO={snap:JSON.stringify(S),i:-1,t0:Date.now(),b:{taps:S.stats.taps,weak:S.stats.weak||0},gate:0,intr:0,end:0};
  let o=$('intro');if(!o){o=document.createElement('div');o.id='intro';o.innerHTML=`<div class="ispot"></div><div class="itop"><div class="iprog">${[1,2,3,4,5].map(n=>`<i data-isc="${n}"></i>`).join('')}</div><button class="iskip" data-iskip>Passer le tuto</button></div><div id="istage"></div><div class="ibub"><p></p><button class="vb2" data-inext>Suivant</button></div>`;document.body.appendChild(o)}
  o.classList.add('on');introNext();INTRO.iv=setInterval(introTick,150)}
function introNext(){const I=INTRO;if(!I)return;const cur=ISTEPS[I.i];if(cur&&cur.out)try{cur.out()}catch(e){}
  I.i++;const st=ISTEPS[I.i];if(!st)return introEnd();I.st=Date.now();
  if(st.in)try{st.in()}catch(e){}
  IFX(st.stage?st.stage():'');const o=$('intro');o.querySelector('.ibub p').innerHTML=st.t;o.querySelector('.ibub').style.display=st.t?'':'none';o.querySelector('[data-inext]').style.display=st.next?'':'none';
  o.querySelectorAll('[data-isc]').forEach(e=>{const n=+e.dataset.isc;e.className=n<st.sc?'ok':n===st.sc?'on':''});o.dataset.sc=st.sc;
  if(st.sc===3&&st.stage&&/icast/.test(st.stage()))iCast()}
function iCast(){const I=INTRO;let k=0;const run=()=>{if(INTRO!==I||I.intr)return;const c=$('icast');if(!c)return;k=(k+4)%120;c.style.width=Math.min(100,k)+'%';c.parentNode.classList.toggle('late',k>100);setTimeout(run,60)};run()}
function introTick(){const I=INTRO;if(!I)return;const st=ISTEPS[I.i];if(!st)return;
  /* tips and windows the preview would open wait for real play (their flags come back with the copy) */
  if($('modal').classList.contains('on'))$('modal').classList.remove('on');const o=$('intro'),sp=o.querySelector('.ispot');
  const sel=typeof st.el==='function'?st.el():st.el,e=sel&&document.querySelector(sel),rc=e&&e.getClientRects().length?e.getBoundingClientRect():null;
  if(rc&&rc.width){sp.style.display='block';sp.style.left=rc.left-8+'px';sp.style.top=rc.top-8+'px';sp.style.width=rc.width+16+'px';sp.style.height=rc.height+16+'px';
    const bub=o.querySelector('.ibub'),H=innerHeight;if(rc.top+rc.height/2>H*.55){bub.style.top='auto';bub.style.bottom=Math.max(12,H-rc.top+14)+'px'}else{bub.style.bottom='auto';bub.style.top=Math.min(H-140,rc.bottom+14)+'px'}}
  else{sp.style.display='none';const bub=o.querySelector('.ibub');bub.style.top='auto';bub.style.bottom=($('istage').classList.contains('on')?14:Math.max(14,innerHeight*.12))+'px'}
  const el=(Date.now()-I.st)/1000;if((st.done&&st.done())||el>st.max)introNext()}
/* puts the copy taken at the start back, then refreshes what the intro touched */
function iRestore(){const I=INTRO;if(!I||I.restored)return;I.restored=1;
  try{if($('vill').classList.contains('on'))closeVillage()}catch(e){}
  if($('open').classList.contains('on')){$('open').classList.remove('on');OPEN=null}
  INTRO_MON=null;try{if(chestEl){chestEl.remove();chestEl=null}}catch(e){}try{hideWeak()}catch(e){}
  const o=JSON.parse(I.snap);for(const k of Object.keys(S))delete S[k];Object.assign(S,o);
  try{spawn();renderHero();renderSkills();tabsLock()}catch(e){}full=true}
function introEnd(skip){const I=INTRO;if(!I)return;iRestore();clearInterval(I.iv);INTRO=null;S.intro=1;dirty=true;
  document.body.classList.remove('iraid');const o=$('intro');if(o)o.classList.remove('on');IFX('');try{save()}catch(e){}
  if(skip)toast('Tutoriel passé. Bonne aventure !','');else sfx('claim')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-iskip],[data-inext],[data-igate],[data-iintr],[data-iend],[data-introgo]');if(!b)return;
  if(b.dataset.introgo!==undefined){$('modal').classList.remove('on');introStart();return}
  const I=INTRO;if(!I)return;
  if(b.dataset.iskip!==undefined){introEnd(true);return}
  if(b.dataset.inext!==undefined){introNext();return}
  if(b.dataset.igate!==undefined){const ok=b.dataset.igate==='1';const t=document.querySelector('.itroop');if(t)t.innerHTML='<i></i>'.repeat(ok?12:1);$('igm').textContent=ok?'Bien vu ! Ta troupe double.':'Aïe, −5 soldats… L\'autre porte était meilleure !';sfx(ok?'claim':'ui');setTimeout(()=>{if(INTRO===I)I.gate=1},1100);return}
  if(b.dataset.iintr!==undefined){const c=$('icast');const w=c?parseFloat(c.style.width)||0:0;I.intr=1;b.textContent=w<100?'Interrompu ! +20 Ferveur':'Trop tard… mais bien essayé !';b.disabled=true;sfx('claim');setTimeout(()=>{if(INTRO===I)introNext()},1100);return}
  if(b.dataset.iend!==undefined)I.end=1});
/* new players see it once, right after the title screen */
const introDue=()=>!S.intro&&S.tut===0&&(S.maxZone||1)<=1&&(S.stats.taps||0)<5;
/* a newer save arriving from the cloud wins: the intro stops without putting its copy back */
function introAbort(){const I=INTRO;if(!I)return;clearInterval(I.iv);INTRO=null;INTRO_MON=null;S.intro=1;document.body.classList.remove('iraid');const o=$('intro');if(o)o.classList.remove('on');IFX('')}
