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
function loopDone(L){const st=loopSt();st.n[L.k]=(st.n[L.k]||0)+1;let t='';
  if(L.k==='a'){if(M&&!M.dead)hit(tapDmg()*5,false,false);const g=Math.ceil(loopG()*.3);S.gold+=g;S.stats.earned+=g;loopFx('a','+'+fmt(g));return}
  if(L.k==='b'){const g=loopG()*8;S.gold+=g;S.stats.earned+=g;try{seaAdd(1)}catch(e){}t=`Chasse finie : +${fmt(g)} or`}
  if(L.k==='c'){const s=2+Math.floor(Math.random()*3),d=5+Math.floor(Math.random()*11),pk=Math.random()<.25;S.stars+=s;S.dust=(S.dust||0)+d;if(pk)S.packs=(S.packs||0)+1;t=`Coffre ouvert : +${s} étoiles, +${d} poussière${pk?', +1 paquet':''}`}
  if(L.k==='d'){const ep=st.n.d%3===0;S.stars+=10;S.dust=(S.dust||0)+50;if(ep)S.epacks=(S.epacks||0)+1;else S.packs=(S.packs||0)+1;try{seaAdd(5)}catch(e){}t=`Grand trésor : +10 étoiles, +50 poussière, +1 paquet${ep?' épique':''} !`}
  sfx(L.k==='d'?'relic':'claim');vib(L.k==='d'?60:25);toast(t,'');loopFx(L.k);dirty=true}
function loopFx(k,txt){const e=document.querySelector(`#loops [data-lp="${k}"]`);if(!e)return;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');
  if(txt){const f=document.createElement('i');f.className='lpg';f.textContent=txt;e.appendChild(f);setTimeout(()=>f.remove(),900)}}
function loopHud(){let h=$('loops');if(!h){h=document.createElement('div');h.id='loops';h.innerHTML=LOOPS.map(L=>`<div class="lp" data-lp="${L.k}" style="--lc:${L.c}" title="${L.n}"><span>${L.i}</span><div class="lpb"><i></i></div><small></small></div>`).join('');scene.appendChild(h)}
  const st=loopSt();let best=null;
  for(const L of LOOPS){const v=st[L.k],e=h.querySelector(`[data-lp="${L.k}"]`);e.querySelector('.lpb>i').style.width=Math.min(100,v*100)+'%';
    const left=Math.ceil((1-v)*L.T);e.querySelector('small').textContent=L.k==='a'?'':left>=60?Math.ceil(left/60)+' min':left+' s';if(L.k!=='a'&&(!best||v>st[best.k]))best=L}
  h.querySelectorAll('.lp').forEach(e=>e.classList.toggle('near',!!best&&e.dataset.lp===best.k&&st[best.k]>=.8))}
let loopT=performance.now();
setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-loopT)/1000);loopT=now;document.body.classList.toggle('lowfx',!!(S.opt&&S.opt.lowfx));if(!loopOn()){try{loopHud()}catch(e){}return}
  const st=loopSt();for(const L of LOOPS){st[L.k]+=dt/L.T;if(st[L.k]>=1){st[L.k]-=1;try{loopDone(L)}catch(e){console.error(e)}}}
  try{loopHud()}catch(e){}},100);
/* taps and kills push the two short loops a little: playing actively is faster than waiting */
{const h0=hit;hit=function(a,fromTap,crit,wk){const alive=M&&!M.dead,r=h0.apply(this,arguments);try{const st=loopSt();if(fromTap)st.a=Math.min(.999,st.a+.04);if(alive&&M&&M.dead)st.b=Math.min(.999,st.b+2/60)}catch(e){}return r}}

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
