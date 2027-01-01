/* ===== 1.47 Four nested loops in the adventure, each inside the next: 2 s, 1 min, 3 min and 10 min.
   They only fill while the adventure is on screen; they start staggered so something is always nearly done. ===== */
const LOOPS=[
  {k:'a',n:'Étincelle',i:'✨',T:2,c:'#ffd23f'},
  {k:'b',n:'Chasse',i:'🎯',T:60,c:'#ff8a5e'},
  {k:'c',n:'Coffre',i:'🎁',T:180,c:'#7cf5ff'},
  {k:'d',n:'Grand trésor',i:'👑',T:600,c:'#c38bff'}];
function loopSt(){if(!S.loop)S.loop={a:0,b:.6,c:.35,d:.8,n:{a:0,b:0,c:0,d:0}};if(!S.loop.n)S.loop.n={a:0,b:0,c:0,d:0};return S.loop}
const loopOn=()=>!document.hidden&&$('title').classList.contains('off')&&!$('vill').classList.contains('on')&&!document.body.classList.contains('invfull')&&!document.body.classList.contains('cardsfull')&&!(typeof D!=='undefined'&&D&&!D.over&&$('def')&&$('def').classList.contains('on'))&&!!M;
/* income of one ordinary kill here, the unit of the gold rewards */
const loopG=()=>Math.max(1,Math.floor(goldOf(S.zone)*goldMult()));
/* Each loop is an action in the fight, never a bar:
   2 s  Coup étoile : keep tapping and every ~2 s of combo lands a star strike that bursts gold;
   1 min Proie : a marked monster appears, kill it for a shower of gold;
   3 min Coffre fuyard : a chest runs across the scene, tap it 3 times before it escapes (it comes back if missed);
   10 min Gardien : a crowned guardian takes the next monster's place, beat it for the grand treasure.
   A line in the scene says which one is about to happen, in words of the world, so something is always nearly there. */
let lpTap=0,lpCombo=0,lpRun=null;
function loopDone(L){const st=loopSt();st.n[L.k]=(st.n[L.k]||0)+1;
  if(L.k==='a'){if(M&&!M.dead){const [x,y]=monCenter();floatText('Coup étoile !',x,y-50,'weak');hit(tapDmg()*5,false,true)}const g=Math.ceil(loopG()*.3);S.gold+=g;S.stats.earned+=g;lpCoins(6);return}
  if(L.k==='b'){st.pb=1;lpSay(1);return}
  if(L.k==='c'){lpRunner();return}
  if(L.k==='d'){st.pd=1;lpSay(1);return}}
function lpReward(k){const st=loopSt();let t='';
  if(k==='b'){const g=loopG()*8;S.gold+=g;S.stats.earned+=g;try{seaAdd(1)}catch(e){}lpCoins(18);t=`Proie abattue : +${fmt(g)} or`}
  if(k==='c'){const s=Math.random()<.34?1:0,d=10+Math.floor(Math.random()*11),pk=Math.random()<.1;S.stars+=s;S.dust=(S.dust||0)+d;if(pk)S.packs=(S.packs||0)+1;t=`Coffre fuyard attrapé : ${s?'+1 étoile, ':''}+${d} poussière${pk?', +1 paquet':''}`}
  if(k==='d'){const ep=(st.n.d||0)%5===0;S.stars+=3;S.dust=(S.dust||0)+50;if(ep)S.epacks=(S.epacks||0)+1;else S.packs=(S.packs||0)+1;try{seaAdd(5)}catch(e){}lpCoins(30);t=`Gardien vaincu ! Grand trésor : +3 étoiles, +50 poussière, +1 paquet${ep?' épique':''}`}
  sfx(k==='d'?'relic':'chest');vib(k==='d'?70:30);toast(t,'');dirty=true;lpSay(1)}
function lpCoins(n){if(document.body.classList.contains('lowfx'))n=Math.min(n,4);const [x,y]=monCenter();
  for(let i=0;i<n;i++){const c=document.createElement('i');c.className='lpcoin';c.textContent='🪙';c.style.left=x+'px';c.style.top=y+'px';
    c.style.setProperty('--dx',(Math.random()*160-80)+'px');c.style.setProperty('--dy',(-40-Math.random()*90)+'px');c.style.animationDelay=(i*25)+'ms';fx.appendChild(c);setTimeout(()=>c.remove(),1100+i*25)}}
function lpRunner(){if(lpRun)return;const st=loopSt(),b=document.createElement('button');b.className='lpchest';b.setAttribute('aria-label','Coffre fuyard : tape-le 3 fois');
  b.innerHTML=(SPR&&SPR.p_chest?`<img src="${SPR.p_chest.url||(SPR.p_chest.url=SPR.p_chest.cv.toDataURL())}" alt="">`:'🎁')+'<b>3</b>';
  let n=3;b.addEventListener('pointerdown',e=>{e.stopPropagation();if(!lpRun)return;n--;b.querySelector('b').textContent=n;b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');sfx('coin');vib(12);
    if(n<=0){clearTimeout(b._t);lpRun=null;b.classList.add('got');setTimeout(()=>b.remove(),400);lpReward('c')}});
  scene.appendChild(b);lpRun=b;
  b._t=setTimeout(()=>{if(lpRun===b){lpRun=null;b.remove();st.c=.9;toast('Le coffre fuyard s\'est échappé… il revient bientôt !','')}},7500);lpSay(1)}
function lpSay(force){let e=$('lphint');if(!e){e=document.createElement('div');e.id='lphint';scene.appendChild(e)}
  const st=loopSt();let t='';
  if(lpRun)t='🎁 Un coffre fuyard ! Tape-le 3 fois !';
  else if(st.pd)t='👑 Le Gardien est là : abats-le !';
  else if(st.pb)t='🎯 La proie est là : abats-la !';
  else{const c=[['d',.9,'👑 Le Gardien s\'éveille…'],['c',.85,'👣 Des bruits de pas… un coffre fuyard rôde'],['b',.8,'🎯 Une proie approche…']].filter(([k,v])=>st[k]>=v).sort((a,b)=>st[b[0]]-st[a[0]])[0];if(c)t=c[2]}
  if(e.textContent!==t){e.textContent=t;e.classList.toggle('on',!!t)}}
let loopT=performance.now();
setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-loopT)/1000);loopT=now;document.body.classList.toggle('lowfx',!!(S.opt&&S.opt.lowfx));if(!loopOn())return;
  const st=loopSt();
  /* the star strike only builds while you keep tapping */
  if(now-lpTap<700)st.a+=dt/2;else{st.a=Math.max(0,st.a-dt);lpCombo=0}
  if(st.a>=1){st.a=0;try{loopDone(LOOPS[0])}catch(e){console.error(e)}}
  if(!st.pb){st.b+=dt/60;if(st.b>=1){st.b=0;loopDone(LOOPS[1])}}
  if(!lpRun){st.c+=dt/180;if(st.c>=1){st.c=0;loopDone(LOOPS[2])}}
  if(!st.pd){st.d+=dt/600;if(st.d>=1){st.d=0;loopDone(LOOPS[3])}}
  try{lpSay()}catch(e){}},100);
/* the next ordinary monster becomes the prey or the guardian */
{const sp0=spawn;spawn=function(){const r=sp0.apply(this,arguments);try{const st=loopSt();if(M&&!M.boss&&!CH){
  const tag=(t,c)=>{const s=document.createElement('span');s.textContent=t;s.className=c;$('tags').append(s)};
  if(st.pd){M.guard=1;M.hp=M.max=Math.ceil(M.max*6);$('mon').classList.add('lpguard');tag('👑 Gardien · grand trésor','g');drawHp()}
  else if(st.pb){M.prey=1;$('mon').classList.add('lpprey');tag('🎯 Proie · or ×8','g')}}}catch(e){}return r}}
{const h0=hit;hit=function(a,fromTap){const m=M,alive=m&&!m.dead,r=h0.apply(this,arguments);try{
  if(fromTap){lpTap=performance.now();lpCombo++;if(lpCombo%10===0&&M){const [x,y]=monCenter();floatText('Combo ×'+lpCombo,x+40,y-70,'gold')}}
  if(alive&&m.dead){const st=loopSt();if(m.prey){st.pb=0;lpReward('b')}if(m.guard){st.pd=0;lpReward('d')}}}catch(e){}return r}}

/* ===== 1.47 Backgrounds differ from one zone to the next inside the same biome: another part of the panorama,
   a time of day (dawn, day, dusk, night, mist) and a weather that suits the biome. The same zone always looks the same. ===== */
const BGTOD=['','aube','','crepus','','nuit','brume','','aube','crepus'];
const BGWX={nature:['','pluie','lucioles','feuilles'],feu:['','braises','sable',''],glace:['','neige','neige','brume'],ombre:['','brume','lucioles',''],astral:['','etoiles','etoiles','lucioles']};
function bgVary(){let o=$('bgvar');if(!o){o=document.createElement('div');o.id='bgvar';scene.prepend(o)}
  const z=S.zone,v=(z-1)%10,c=Math.floor((z-1)/(10*BIOMES.length)),b=biome();
  let l=$('bgl');if(!l){l=document.createElement('div');l.id='bgl';scene.prepend(l)}
  if(!scene.classList.contains('b3d')||(CH&&CH.dg)){o.className='';l.style.display='none';return}
  /* the panorama is drawn again on a wider layer: each zone shows another part of it, mirrored one zone in two */
  const sh=[0,-9,9,-5,5,-12,12,-3,7,-7][(v+c*3)%10],fl=(v+c)%2?-1:1,tod=BGTOD[(v+c*4)%10],wx=(BGWX[b.el]||[''])[(v*7+c)%4];
  l.style.display='';l.style.backgroundImage=scene.style.backgroundImage;l.style.transform=`translateX(${sh}%) scaleX(${fl})`;
  o.className=[tod&&'t-'+tod,wx&&'w-'+wx].filter(Boolean).join(' ')}
{const ab=applyBiome;applyBiome=function(){const r=ab.apply(this,arguments);try{bgVary()}catch(e){}return r}}

/* ===== 1.47.7 The infinite defense has its own button beside « Défendre » (it was only offered at the end of a defense won past wave 30):
   locked, it says how many waves are left before it opens ===== */
function infBtn(){const d=$('vdef');if(!d)return;let b=$('vinf');if(!b){b=document.createElement('button');b.id='vinf';b.className='vbb';d.after(b)}
  const ok=S.def.cleared>=INFU,rec=(S.def.rec&&S.def.rec.inf)||0,h=ok?`<b>∞</b>Infini<small>${rec?'record '+rec:'nouveau'}</small>`:`<b>∞</b>Infini<small>vague ${INFU}</small>`;
  if(b._h!==h){b._h=h;b.innerHTML=h}b.classList.toggle('lock',!ok)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#vinf');if(!b)return;e.stopPropagation();
  if(S.def.cleared>=INFU){if(typeof raidLive==='function'&&raidLive())return;vSheet='';vMode=null;sfx('ui');startDef({inf:1});return}
  sfx('miss');vToast(`Mode infini : repousse la vague ${INFU} pour le débloquer (encore ${INFU-S.def.cleared} vague${INFU-S.def.cleared>1?'s':''})`)},true);
setInterval(()=>{try{if($('vill').classList.contains('on'))infBtn()}catch(e){}},1000);
