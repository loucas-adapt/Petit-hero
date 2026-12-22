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
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{silentEl&&silentEl.pause()}catch(e){}try{if(ac&&ac.state==='running')ac.suspend()}catch(e){}}else if(ac&&ac.state!=='running'){ac.resume().catch(()=>{})}});
window.addEventListener('pageshow',()=>{if(ac&&ac.state!=='running')ac.resume().catch(()=>{})});
function sndIcon(){const on=(S.opt.sfx||S.opt.mus)&&volOf('vg')>0,lo=volOf('vg')<.45;$('snd').classList.toggle('off',!on);
  $('snd').innerHTML=`<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z" fill="#fff" stroke="#24122e" stroke-width="2" stroke-linejoin="round"/>${on?(lo?'<path d="M16 8q3 4 0 8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>':'<path d="M16 8q3 4 0 8M18.5 5q5.5 7 0 14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'):'<path d="M16 9l5 6M21 9l-5 6" stroke="#ff8a7e" stroke-width="2.8" stroke-linecap="round"/>'}</svg>`}
/* volume panel: overall, effects and ambience sliders, plus a quick mute */
function volHtml(){const sl=(k,n,ic)=>`<label class="vrow"><span>${ic} ${n}</span><input type="range" min="0" max="100" step="5" value="${Math.round(volOf(k)*100)}" data-vol="${k}"><b>${Math.round(volOf(k)*100)} %</b></label>`,muted=!(S.opt.sfx||S.opt.mus);
  return `<div class="vols${muted?' muted':''}">${sl('vg','Volume général','🔊')}${sl('vs','Effets','💥')}${S.opt.mix?'':sl('va','Ambiance','🎵')}</div>`}
function volPop(){let p=$('sndpop');if(p&&p.classList.contains('on')){p.classList.remove('on');return}unlockAudio();
  if(!p){p=document.createElement('div');p.id='sndpop';document.getElementById('app').appendChild(p)}
  const muted=!(S.opt.sfx||S.opt.mus);const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  p.innerHTML=`${volHtml()}<div class="vbtns"><button class="vb2" data-vmute>${muted?'Remettre le son':'Couper le son'}</button><button class="vb2" data-vset>Plus de réglages</button></div><button class="vfix" data-vfix>Le son ne marche pas ?</button>${ios&&S.opt.mix?'<p class="vnote">Sur iPhone, le bouton silencieux coupe le son du jeu tant que « Garder ma musique » est activé.</p>':''}<p class="vnote" id="vmsg"></p>`;p.classList.add('on');sfx('ui')}
$('snd').onclick=e=>{e.stopPropagation();volPop()};
document.addEventListener('pointerdown',e=>{const p=$('sndpop');if(p&&p.classList.contains('on')&&!e.target.closest('#sndpop,#snd'))p.classList.remove('on')},true);
document.addEventListener('input',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.vol;if(!k)return;const v=Math.max(0,Math.min(100,+e.target.value||0))/100;S.opt[k]=v;
  if(v>0&&(k==='vg'||k==='vs'))S.opt.sfx=true;if(v>0&&k==='va')S.opt.mus=true;
  const b=e.target.parentNode.querySelector('b');if(b)b.textContent=Math.round(v*100)+' %';e.target.closest('.vols')&&e.target.closest('.vols').classList.remove('muted');
  audio();audVol();sndIcon();dirty=true});
document.addEventListener('change',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.vol;if(k&&k!=='va')sfx('coin')});
/* sound repair: restart the audio in game mode (heard even with the iPhone silent switch; other apps' music pauses) and play a test sound */
function sndFix(){S.opt.mix=false;S.opt.sfx=true;S.opt.mus=true;if(volOf('vg')<.5)S.opt.vg=.8;if(volOf('vs')<.5)S.opt.vs=1;dirty=true;save();resetAudio();
  let n=0;const go=()=>{const a=audio();if(a&&a.state==='running'){sfx('claim');setTimeout(()=>sfx('coin'),350);sndIcon();const m=$('vmsg');if(m)m.textContent='Son relancé en mode jeu : il passe même en mode silencieux. Si tu n\'entends toujours rien, monte le volume du téléphone (touches sur le côté).';return}
    if(++n<8)setTimeout(go,150);else{const m=$('vmsg');if(m)m.textContent='Le téléphone bloque encore le son : touche l\'écran une fois, puis réessaie.'}};go()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-vfix]');if(!b)return;unlockAudio();sndFix()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-vmute],[data-vset]');if(!b)return;
  if(b.dataset.vset!==undefined){$('sndpop').classList.remove('on');settings();return}
  const on=!(S.opt.sfx||S.opt.mus);S.opt.sfx=on;S.opt.mus=on;if(on&&volOf('vg')===0)S.opt.vg=.8;unlockAudio();audVol();if(on)sfx('claim');sndIcon();dirty=true;$('sndpop').classList.remove('on');volPop()});
/* the 3D hero (three.js and the character model, ~1.3 MB) is prepared once the loading screen is gone, so it does not slow the first images down */
cget0('icn4').then(v=>{if(!v)['hth3','icn4','spr','bg'].forEach(preFetch)});orientBtn();
$('tart').innerHTML=heroImg(curForm());prefetchModels();bakeHeroThumbs();
/* the adventure hero is prepared during the loading screen (it used to wait for the end of it) */
setTimeout(()=>{try{bakeHero()}catch(e){}},50);
$('title').addEventListener('click',e=>{if(e.target.closest('.tfoot,#tinst,#tgoogle'))return;unlockAudio();sfx('evolve');$('title').classList.add('off');if(introDue()){let n=0;const w=()=>{if(!introDue())return;if($('modal').classList.contains('on')&&n++<60)return setTimeout(w,1000);introStart()};setTimeout(w,900)}try{if(sessionStorage.getItem('ph_reopen')==='vil'){sessionStorage.removeItem('ph_reopen');setTimeout(()=>{if(!$('vill').classList.contains('on'))openVillage()},400)}}catch(e){}if(!offDone){offDone=true;const tryOff=()=>{if($('modal').classList.contains('on'))return setTimeout(tryOff,700);offline(OFFT)};setTimeout(tryOff,400)}applyOpt();newsCheck();clockCheck();try{crashCheck()}catch(e){}try{liteAuto()}catch(e){}setTimeout(()=>{try{lvMine()}catch(e){}},3000);if(!S.prolog&&S.tut<99&&S.maxZone<=2)setTimeout(()=>prologue(0),350);if(S.maxZone>=PTUNLOCK&&!S.ptIntro)setTimeout(()=>{if(!$('modal').classList.contains('on'))ptIntro()},3500);setTimeout(googleCheck,500);{const q2=new URLSearchParams(location.search).get('guerre');if(q2){const o=warImport(warDecode(q2));if(o){history.replaceState(null,'',location.pathname);window.__warO=o;setTimeout(()=>showModal(`<h2>Guerre de villages !</h2><p><b>${String(o.n).replace(/</g,'')}</b> t'envoie son village. Attaque-le, puis renvoie-lui ton code pour qu'il t'attaque à son tour.</p>${warMatch(String(o.n).slice(0,16))}<button class="big" data-wacc>Attaquer son village</button><button class="big alt" data-close style="margin-top:8px">Plus tard</button>`),600)}}}{const q=new URLSearchParams(location.search).get('duel');if(q){const o=b64d(q);if(o){history.replaceState(null,'',location.pathname);setTimeout(()=>showModal(`<h2>Défi reçu !</h2><p><b>${String(o.n).replace(/</g,'')}</b> te défie en duel (puissance ${o.p}, toi ${duelPow()}).</p><button class="big" data-dacc>Combattre</button><button class="big alt" data-close style="margin-top:8px">Plus tard</button>`),600);window.__duelO=o}}}setTimeout(()=>{if(chestReady()&&S.tut>=4&&!$('modal').classList.contains('on'))showChest()},900);setTimeout(()=>bakeSprites().then(()=>bakeBackdrops()),300)});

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
        try{introAbort()}catch(e){}loadFrom(JSON.parse(d.json));ensureVil();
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
  let lt=performance.now(),mx=0,mn=1e9;
  const f=now=>{n++;const ft=now-lt;lt=now;if(ft>mx)mx=ft;if(ft<mn)mn=ft;if(now-t0>=1000){const v=Math.round(n*1000/(now-t0)),on=!!(S&&S.opt&&S.opt.fps);el.style.display=on?'block':'none';
    if(on){const R=(typeof CG!=='undefined'&&CG&&CG.r&&CG.r.R)||(typeof V3!=='undefined'&&V3&&$('vill').classList.contains('on')&&V3.renderer),dc=R?' · '+R.info.render.calls+' dessins':'',hp=performance.memory?' · '+Math.round(performance.memory.usedJSHeapSize/1048576)+' Mo':'';
      const gq=(typeof CG!=='undefined'&&CG&&CG.q)?' · net '+CG.q.pr:(typeof V3!=='undefined'&&V3&&R)?' · net '+V3.pr:'';
      if(R&&!f.gpu){try{const gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');f.gpu=x?String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)).replace(/ANGLE \(|\)$|Direct3D11|vs_5_0 ps_5_0|, D3D11/g,'').slice(0,46):'?'}catch(e){f.gpu='?'}}
      el.textContent=v+' i/s'+(v<25?' ⚠':'')+' · '+(1000/Math.max(1,mx)|0)+'–'+(1000/Math.max(1,mn)|0)+' · '+mx.toFixed(0)+' ms max'+dc+gq+hp+(f.gpu?' · '+f.gpu:'');window.__perf={fps:v,min:1000/Math.max(1,mx),max:1000/Math.max(1,mn),ftMax:mx}}
    n=0;t0=now;mx=0;mn=1e9}requestAnimationFrame(f)};requestAnimationFrame(f)}

/* 1.12: the village's adventure buttons are gathered behind one "Aventures" button (the right column was a wall of six) */
function modesShow(){const it=[['vstb','Histoire','Libère les villages du Roi d\'os'],['vdgb','Donjon','Salles et trésors, 3 entrées par jour'],['vptb','Portail','Les Terres sauvages'],['vtdb','Tours','Vagues sans fin, record à battre']];
  showModal(`<h2>Aventures</h2><div class="mgrid">${it.map(([id,n,d])=>{const e=$(id),ic=e?e.querySelector('svg').outerHTML:'';return `<button class="mgb" data-mgo="${id}">${ic}<b>${n}</b><small>${d}</small></button>`}).join('')}
    <button class="mgb" data-mgo="dj">${$('vwarb')?$('vwarb').querySelector('svg').outerHTML:''}<b>Défi du jour</b><small>Même village pour tous</small></button>
    <button class="mgb" data-mgo="cdg"><span class="mgi">🗝️</span><b>Donjon en groupe</b><small>Seul ou à 4, en direct</small></button>
    <button class="mgb" data-mgo="pvp"><span class="mgi">⚔️</span><b>Duel 1v1</b><small>Contre un vrai joueur</small></button>
    <button class="mgb" data-mgo="exp"><span class="mgi">🧭</span><b>Expéditions</b><small>Tes compagnons explorent</small></button></div><button class="big alt" data-close style="margin-top:8px">Fermer</button>`);sfx('ui')}
$('vmodeb').addEventListener('click',e=>{e.stopPropagation();modesShow()});
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-mgo]');if(!b)return;const k=b.dataset.mgo;$('modal').classList.remove('on');
  if(k==='pvp'){dvMenu();return}
  if(k==='cdg'){cdMenu();return}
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
