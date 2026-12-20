/* ---------- audio unlock, sound button, title ---------- */
let silentEl=null;
function silentURL(){const n=4000,b=new ArrayBuffer(44+n),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
  for(let i=0;i<n;i++)v.setUint8(44+i,128);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
let audT=0;
function resetAudio(){try{if(ac)ac.close()}catch(e){}ac=null;SMP=null;smpP=null;ambBuf=null;ambP=null;ambSrc=null;try{if(silentEl){silentEl.pause();silentEl.src=''}}catch(e){}silentEl=null;songKey='';audT=Date.now();unlockAudio()}
function unlockAudio(){
  const ty=S.opt.mix?'ambient':'playback';try{if(navigator.audioSession&&navigator.audioSession.type!==ty)navigator.audioSession.type=ty}catch(e){}
  const a=audio();
  if(a&&a.state!=='running'&&Date.now()-audT>4000){const st=Date.now();setTimeout(()=>{if(ac===a&&a.state!=='running'&&Date.now()-audT>4000&&st>audT)resetAudio()},400)}
  if(S.opt.mix){try{if(silentEl){silentEl.pause();silentEl.src='';silentEl=null}}catch(e){}}
  else try{if(!silentEl){silentEl=new Audio(silentURL());silentEl.loop=true;silentEl.setAttribute('playsinline','')}if(silentEl.paused){const pr=silentEl.play();if(pr)pr.catch(()=>{})}}catch(e){}
  if(a){try{const bf=a.createBuffer(1,1,22050),src=a.createBufferSource();src.buffer=bf;src.connect(a.destination);src.start(0)}catch(e){}}
}
['click','touchend','keydown'].forEach(ev=>document.addEventListener(ev,unlockAudio,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{silentEl&&silentEl.pause()}catch(e){}}else if(ac&&ac.state!=='running'){ac.resume().catch(()=>{})}});
window.addEventListener('pageshow',()=>{if(ac&&ac.state!=='running')ac.resume().catch(()=>{})});
function sndIcon(){const on=S.opt.sfx||S.opt.mus;$('snd').classList.toggle('off',!on);
  $('snd').innerHTML=`<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z" fill="#fff" stroke="#24122e" stroke-width="2" stroke-linejoin="round"/>${on?'<path d="M16 8q3 4 0 8M18.5 5q5.5 7 0 14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>':'<path d="M16 9l5 6M21 9l-5 6" stroke="#ff8a7e" stroke-width="2.8" stroke-linecap="round"/>'}</svg>`}
$('snd').onclick=()=>{const on=!(S.opt.sfx||S.opt.mus);S.opt.sfx=on;S.opt.mus=on;unlockAudio();if(on)sfx('claim');sndIcon();dirty=true};
/* the 3D hero (three.js and the character model, ~1.3 MB) is prepared once the loading screen is gone, so it does not slow the first images down */
cget0('icn4').then(v=>{if(!v)['hth3','icn4','spr','bg'].forEach(preFetch)});orientBtn();
$('tart').innerHTML=heroImg(curForm());prefetchModels();bakeHeroThumbs();
/* the adventure hero is prepared during the loading screen (it used to wait for the end of it) */
setTimeout(()=>{try{bakeHero()}catch(e){}},50);
$('title').addEventListener('click',e=>{if(e.target.closest('.tfoot,#tinst,#tgoogle'))return;unlockAudio();sfx('evolve');$('title').classList.add('off');try{if(sessionStorage.getItem('ph_reopen')==='vil'){sessionStorage.removeItem('ph_reopen');setTimeout(()=>{if(!$('vill').classList.contains('on'))openVillage()},400)}}catch(e){}if(!offDone){offDone=true;const tryOff=()=>{if($('modal').classList.contains('on'))return setTimeout(tryOff,700);offline(OFFT)};setTimeout(tryOff,400)}applyOpt();newsCheck();clockCheck();try{crashCheck()}catch(e){}try{liteAuto()}catch(e){}setTimeout(()=>{try{lvMine()}catch(e){}},3000);if(!S.prolog&&S.tut<99&&S.maxZone<=2)setTimeout(()=>prologue(0),350);if(S.maxZone>=PTUNLOCK&&!S.ptIntro)setTimeout(()=>{if(!$('modal').classList.contains('on'))ptIntro()},3500);setTimeout(googleCheck,500);{const q2=new URLSearchParams(location.search).get('guerre');if(q2){const o=warImport(warDecode(q2));if(o){history.replaceState(null,'',location.pathname);window.__warO=o;setTimeout(()=>showModal(`<h2>Guerre de villages !</h2><p><b>${String(o.n).replace(/</g,'')}</b> t'envoie son village. Attaque-le, puis renvoie-lui ton code pour qu'il t'attaque à son tour.</p>${warMatch(String(o.n).slice(0,16))}<button class="big" data-wacc>Attaquer son village</button><button class="big alt" data-close style="margin-top:8px">Plus tard</button>`),600)}}}{const q=new URLSearchParams(location.search).get('duel');if(q){const o=b64d(q);if(o){history.replaceState(null,'',location.pathname);setTimeout(()=>showModal(`<h2>Défi reçu !</h2><p><b>${String(o.n).replace(/</g,'')}</b> te défie en duel (puissance ${o.p}, toi ${duelPow()}).</p><button class="big" data-dacc>Combattre</button><button class="big alt" data-close style="margin-top:8px">Plus tard</button>`),600);window.__duelO=o}}}setTimeout(()=>{if(chestReady()&&S.tut>=4&&!$('modal').classList.contains('on'))showChest()},900);setTimeout(()=>bakeSprites().then(()=>bakeBackdrops()),300)});

/* ---------- start ---------- */
if(!window.claude&&'serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
ensureVil();gearInit();
ensureMissions();
applyBiome();renderHero();renderPets();renderSkills();spawn();
if(S.stats.taps>0||S.tut<99)$('hint').style.display='none';
tabsLock();setFull(S.opt.full);
sndIcon();
/* the "welcome back" gains wait for the player to press Play (they used to pop up over the title screen); the time away is noted now */
const OFFT=S.savedAt;let offDone=false;
requestAnimationFrame(loop);

(async()=>{
  try{
    if(!window.claude||!claude.use)return;
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    if(!db||!user)return;
    const id=await user.id();if(!id)return;
    const ref=db.doc('data/users/'+id+'/save');
    const snap=await ref.get();
    if(snap.exists){
      const d=snap.data();
      if(d&&d.json&&(d.savedAt||0)>S.savedAt+2000){
        loadFrom(JSON.parse(d.json));ensureVil();
        try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
        applyBiome();renderHero();renderPets();renderSkills();spawn();full=true;
      }
    }
    cloud=ref;cloudDirty=true;cloudSave(true);
  }catch(e){}
})();
/* landscape village: full screen; the Menu button or a swipe up from the bottom edge shows the bars, a swipe down hides them */
{const V=$('vill'),bt=$('vbarsb');const set=on=>{V.classList.toggle('vbars',on);if(on){const h=$('vbar').offsetHeight;V.style.setProperty('--vbh',h+'px')}};
  bt.addEventListener('click',e=>{e.stopPropagation();set(!V.classList.contains('vbars'));sfx('ui')});
  let sy=null,sx0=0,fromBar=false;
  V.addEventListener('pointerdown',e=>{const r=V.getBoundingClientRect();fromBar=!!e.target.closest('#vbar,#vtop');sy=(e.clientY>r.bottom-56||fromBar)?e.clientY:null;sx0=e.clientX},true);
  V.addEventListener('pointermove',e=>{if(sy===null)return;const dy=e.clientY-sy;if(Math.abs(e.clientX-sx0)>Math.abs(dy))return;
    if(dy<-40&&!V.classList.contains('vbars')){set(true);sy=null}else if(dy>40&&V.classList.contains('vbars')&&fromBar){set(false);sy=null}},true);
  V.addEventListener('pointerup',()=>{sy=null},true);
  /* a building's sheet or a mode button keeps the bars where they are; opening the village starts in full screen */
  /* only when the class is really there: removing a missing class still rewrites the attribute, and the observer would call itself forever */
  new MutationObserver(()=>{if(!V.classList.contains('on')&&V.classList.contains('vbars'))V.classList.remove('vbars')}).observe(V,{attributes:true,attributeFilter:['class']});}

/* images per second (Settings > Affichage): to see where the phone struggles */
{let n=0,t0=performance.now();const el=document.createElement('div');el.id='fpsc';document.body.appendChild(el);
  const f=now=>{n++;if(now-t0>=1000){const v=Math.round(n*1000/(now-t0));n=0;t0=now;const on=!!(S&&S.opt&&S.opt.fps);el.style.display=on?'block':'none';if(on)el.textContent=v+' i/s'+(v<25?' ⚠':'')}requestAnimationFrame(f)};requestAnimationFrame(f)}

/* 1.12: the village's adventure buttons are gathered behind one "Aventures" button (the right column was a wall of six) */
function modesShow(){const it=[['vstb','Histoire','Libère les villages du Roi d\'os'],['vdgb','Donjon','Salles et trésors, 3 entrées par jour'],['vptb','Portail','Les Terres sauvages'],['vtdb','Tours','Vagues sans fin, record à battre']];
  showModal(`<h2>Aventures</h2><div class="mgrid">${it.map(([id,n,d])=>{const e=$(id),ic=e?e.querySelector('svg').outerHTML:'';return `<button class="mgb" data-mgo="${id}">${ic}<b>${n}</b><small>${d}</small></button>`}).join('')}
    <button class="mgb" data-mgo="dj">${$('vwarb')?$('vwarb').querySelector('svg').outerHTML:''}<b>Défi du jour</b><small>Même village pour tous</small></button>
    <button class="mgb" data-mgo="pvp"><span class="mgi">⚔️</span><b>Duel 1v1</b><small>Contre un vrai joueur</small></button>
    <button class="mgb" data-mgo="exp"><span class="mgi">🧭</span><b>Expéditions</b><small>Tes compagnons explorent</small></button></div><button class="big alt" data-close style="margin-top:8px">Fermer</button>`);sfx('ui')}
$('vmodeb').addEventListener('click',e=>{e.stopPropagation();modesShow()});
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-mgo]');if(!b)return;const k=b.dataset.mgo;$('modal').classList.remove('on');
  if(k==='pvp'){dvMenu();return}
  if(k==='dj'){if(!S.acct){vSheet='war';vRender();return}djStart();return}
  if(k==='exp'){document.querySelector('#tabs [data-t=comp]').click();setTimeout(()=>{const x=$('explist');if(x)x.scrollIntoView({behavior:'smooth'})},300);return}
  const t=$(k);if(t)t.click()});
/* 9: bottom sheets have a handle: drag it down to close */
{const sh=$('vsheet');let y0=null;sh.addEventListener('pointerdown',e=>{const r=sh.getBoundingClientRect();y0=(e.clientY-r.top<34||e.target.closest('.vs-h'))&&!e.target.closest('button')&&sh.scrollTop<=0?e.clientY:null});
  sh.addEventListener('pointermove',e=>{if(y0===null)return;const dy=e.clientY-y0;sh.style.transform=dy>0?`translateY(${dy}px)`:'';if(dy>80){y0=null;sh.style.transform='';vSheet='';vSel=-1;vMode=null;vRender();sfx('ui')}});
  const end=()=>{y0=null;sh.style.transform=''};sh.addEventListener('pointerup',end);sh.addEventListener('pointercancel',end)}
/* 14: dark mode */
function darkApply(){document.body.classList.toggle('dark',!!(S&&S.opt&&S.opt.dark))}
setInterval(darkApply,1500);setTimeout(darkApply,300);
