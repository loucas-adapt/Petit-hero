/* ---------- card collection & pack opening ---------- */
const RARC=[{n:'Commune',c:'#8a96a3',bg:'#e9ecef'},{n:'Rare',c:'#2f86ff',bg:'#dbeaff'},{n:'Épique',c:'#9b5bff',bg:'#efe2ff'},{n:'Légendaire',c:'#ff9f1c',bg:'#fff0d4'},{n:'Mythique',c:'#ff3df0',bg:'#ffe0fb'}];
const CARDS=[];
BIOMES.forEach((b,bi)=>b.mons.concat(b.boss).forEach((sp,i)=>CARDS.push({id:'m_'+sp,cat:'m',sp,r:i>=8?(bi>=4?3:2):i>=4?1:0,n:SPEC[sp].n,bi})));
Object.keys(FORMS).forEach(f=>{const st=(()=>{let n=0,x=FORMS[f];while(x.from){n++;x=FORMS[x.from]}return n})();CARDS.push({id:'h_'+f,cat:'h',f,r:st<=1?0:Math.min(3,st-1),n:FORMS[f].n})});
COMPS.forEach((c,i)=>CARDS.push({id:'a_'+i,cat:'a',i,r:[0,0,0,1,1,1,2,2,3,3,1,1,2,2,2,3,3,3][i]||0,n:c.n}));
WEAP.forEach(w=>CARDS.push({id:'w_'+w.k,cat:'w',k:w.k,r:w.r,n:(WMOD[w.k]&&WMOD[w.k][1])||w.n}));
RELICS.forEach((r,i)=>CARDS.push({id:'r_'+r.k,cat:'r',k:r.k,r:i<3?0:i<6?1:i<8?2:3,n:r.n}));
BKEYS.filter(t=>!isDeco(t)).forEach(t=>{const u=t==='hall'?7:bUnlock(t);CARDS.push({id:'v_'+t,cat:'v',k:t,r:u<=1?0:u<=3?1:u<=5?2:3,n:BLD[t].n})});
Object.keys(SKILLS).forEach(k=>{const f=Object.keys(FORMS).find(x=>FORMS[x].sk===k);let st=0,x=FORMS[f];while(x&&x.from){st++;x=FORMS[x.from]}CARDS.push({id:'s_'+k,cat:'s',k,r:Math.max(0,Math.min(3,st-1)),n:SKILLS[k].n})});
[['x_lumi','Lumi l\'Éternel','h_champion','sepia(1) saturate(4) hue-rotate(-12deg) brightness(1.15)'],['x_liche','Roi-Liche du Néant','m_'+BIOMES[6].boss[1],'hue-rotate(160deg) saturate(3) brightness(1.1)'],
 ['x_dragon','Dragon des origines','a_9','sepia(1) saturate(5) hue-rotate(-40deg)'],['x_phenix','Phénix stellaire','h_phenix','hue-rotate(200deg) saturate(2.5) brightness(1.2)'],
 ['x_zeus','Foudre de Zeus','w_zeus','saturate(3) brightness(1.3) drop-shadow(0 0 6px #fff)'],['x_ombre','Ombre primordiale','h_ombre','invert(1) hue-rotate(180deg) saturate(2)']
].forEach(([id,n,ref,f])=>CARDS.push({id,cat:'x',r:4,n,ref,f}));
CARDS.push({id:'x_noel',cat:'x',r:4,n:'Lumi des neiges',ref:'h_lumi',f:'grayscale(.35) brightness(1.3) hue-rotate(175deg) saturate(1.4) drop-shadow(0 0 6px #fff)',ev:1});
const CBYID={};CARDS.forEach(c=>CBYID[c.id]=c);
const CATN={m:'Monstre',h:'Héros',a:'Allié',w:'Arme',r:'Relique',v:'Bâtiment',s:'Capacité',x:'Mythique'},CATB={m:"d'or",h:'de coups',a:'compagnons',w:'de dégâts en défense',r:'contre les boss',v:'aux tours du village',s:'de vitesse de recharge',x:'à tous les dégâts'};
const cCount=id=>(S.cards&&S.cards[id])||0;
const cLvl=id=>{const n=cCount(id);return n>=16?5:n>=8?4:n>=4?3:n>=2?2:n>=1?1:0};
const cNext=l=>[1,2,4,8,16][l]||0;
const shiny=id=>!!(S.shiny&&S.shiny[id]);
/* % bonus per card level by rarity: rare cards really matter */
const RMULT=[1,2,4,10,25];
const cPer=c=>RMULT[c.r]*(shiny(c.id)?2:1);
let cbC={t:0,v:{}};
const cBonus=cat=>{const now=Date.now();if(now-cbC.t>2000){const v={};for(const c of CARDS)v[c.cat]=(v[c.cat]||0)+cLvl(c.id)*cPer(c);cbC={t:now,v}}return (cbC.v[cat]||0)*.01};
/* special powers: each legendary owned = +1 % crit chance, each mythic level = 1 automatic hit per second */
const legCount=()=>CARDS.filter(c=>c.r===3&&cCount(c.id)).length;
const mythAuto=()=>CARDS.filter(c=>c.r===4).reduce((a,c)=>a+cLvl(c.id),0);
const DUSTV=[1,2,6,20,60],CRAFT=[25,80,300,1200,2500];
function SETS(){return BIOMES.map((b,bi)=>({k:'b'+bi,n:b.n,ids:CARDS.filter(c=>c.cat==='m'&&c.bi===bi).map(c=>c.id),cat:'m'}))
  .concat([['h','Toutes les formes du héros'],['a','Tous les alliés'],['w','L\'armurerie complète'],['r','Toutes les reliques'],['v','Le village entier'],['s','Toutes les capacités'],['x','Les six mythes']].map(([k,n])=>({k,n,ids:CARDS.filter(c=>c.cat===k).map(c=>c.id),cat:k})))}
let setC={t:0,v:1};
const setsDone=()=>SETS().filter(st=>st.ids.every(id=>cCount(id))).length;
/* each complete family gives its own permanent bonus: monster regions +25 % gold (and +10 % damage), the other families ×1.5 in their own mode */
let sdC={t:0,v:{}};
const setOkMap=()=>{const now=Date.now();if(now-sdC.t>3000){const v={};for(const st of SETS())v[st.k]=st.ids.length>0&&st.ids.every(id=>cCount(id));sdC={t:now,v}}return sdC.v};
const setB=(k,m)=>setOkMap()[k]?m:1;
const bioSets=()=>Object.entries(setOkMap()).filter(([k,v])=>v&&k[0]==='b').length;
const SETBN={m:'+25 % d\'or et +10 % de dégâts',h:'coups ×1,5',a:'alliés ×1,5',w:'dégâts en défense ×1,5',r:'dégâts contre les boss ×1,5',v:'tours ×1,5 et mines ×1,25',s:'recharge des capacités ×1,25 plus rapide',x:'tous les dégâts ×2'};
/* deck: up to 5 chosen cards, each with a strong effect in its own mode (multiplies, so it stays useful all game long) */
const DECKU=[0,8,20,40,70];
const deckSlots=()=>DECKU.filter(n=>ownN()>=n).length;
const deckIds=()=>{if(!Array.isArray(S.deck))S.deck=[];return S.deck.filter(id=>CBYID[id]&&cCount(id)).slice(0,deckSlots())};
const deckPw=c=>(1+cLvl(c.id))*RMULT[c.r]*(shiny(c.id)?2:1);
const DECKK={m:5,h:5,a:5,w:5,r:5,v:5,s:2,x:2};
const DECKD={m:'d\'or en aventure',h:'de dégâts des coups',a:'de dégâts des alliés (et du héros en raid)',w:'de dégâts en défense',r:'de dégâts contre les boss',v:'aux tours du village (et +moitié à la production des mines)',s:'de vitesse de recharge des capacités',x:'à tous les effets du deck'};
const deckPct=c=>deckPw(c)*DECKK[c.cat];
let dkC={t:0,v:{}};
const deckB=cat=>{const now=Date.now();if(now-dkC.t>1500){const v={};try{for(const id of deckIds()){const c=CBYID[id];v[c.cat]=(v[c.cat]||0)+deckPct(c)/100}}catch(e){}dkC={t:now,v}}return (1+(dkC.v[cat]||0))*(1+(dkC.v.x||0))-1};
function deckHtml(){const ids=deckIds(),n=deckSlots(),nx=DECKU[n];
  const sl=[0,1,2,3,4].map(i=>i<n?(ids[i]?`<div class="dks">${cardHTML(CBYID[ids[i]])}<small>+${deckPct(CBYID[ids[i]])} %</small></div>`:'<div class="dks empty"><span>+</span><small>Libre</small></div>'):`<div class="dks lock"><small>Dès ${DECKU[i]} cartes</small></div>`).join('');
  const sum=Object.keys(DECKD).filter(k=>k!=='x').map(k=>[k,deckB(k)]).filter(x=>x[1]>0).map(([k,v])=>`+${Math.round(v*100)} % ${DECKD[k].replace(/ \(.*\)/,'')}`).join(' · ');
  return `<h4>Mon deck</h4><div class="deck">${sl}</div><p class="note">${sum||'Touche une carte de ta collection puis « Mettre dans le deck ». Chaque carte du deck agit fort dans son mode : monstres en aventure, armes en défense, bâtiments au village…'}${nx?` · Emplacement suivant à ${nx} cartes différentes.`:''}</p>`}
const vDmgB=()=>S.vil&&S.vil.b?1+.04*(sumL('forge')+sumL('barracks')+sumL('archer')+sumL('mage')+sumL('cata')):1;
const setMult=()=>{const now=Date.now();if(now-setC.t>3000){setC={t:now,v:(1+.1*bioSets())*(1+cBonus('x'))*vDmgB()*setB('x',2)*(1+.02*((S.seaH||[]).length))*seaModB('dmg')}}return setC.v};
function cardPower(c,l){if(c.r===3)return `<br><b class="cpow">Pouvoir légendaire : +1 % de chance de critique</b>`;if(c.r===4)return `<br><b class="cpow myth">Pouvoir mythique : +${25*Math.max(1,l)} % de tous les dégâts et ${Math.max(1,l)} coup${l>1?'s':''} automatique${l>1?'s':''} par seconde</b>`;return ''}
function cardArt(c){
  if(c.cat==='x'){const b=CBYID[c.ref];return `<span class="xart" style="filter:${c.f}">${b?cardArt(b):''}</span>`}
  if(c.cat==='w'){const w=WEAP.find(x=>x.k===c.k);return WTH[c.k]?`<img src="${WTH[c.k]}" alt="" style="filter:${(WMOD[c.k]&&WMOD[c.k][2])||'none'}">`:icon(w.i,w.col)}
  if(c.cat==='r'){const r=RELICS.find(x=>x.k===c.k);return i3('rl_'+c.k,icon(r.i,'#ffd23f'))}
  if(c.cat==='v')return V3&&V3.thumbs&&V3.thumbs[c.k]?`<img src="${V3.thumbs[c.k]}" alt="">`:icon(BLD[c.k].i,'#ffc93c');
  if(c.cat==='s')return i3('sk_'+c.k,icon(SKILLS[c.k].i,'#fff'));
  if(c.cat==='h')return HTH[c.f]?`<img src="${HTH[c.f]}" alt="" style="filter:${heroFilter(c.f,1)}">`:heroSVG(c.f,COLORS[S.color].c);
  if(c.cat==='a')return CTH[c.i]?`<img src="${CTH[c.i]}" alt="" style="filter:${CMOD[c.i].f||'none'}">`:compSVG(c.i);
  const sp=SPEC[c.sp],s2=SPR&&SPR['ad_'+sp.sk];
  return s2&&s2.thumb?`<img src="${s2.thumb}" alt="" style="filter:${sp.tint==='none'?'':sp.tint}${sp.boss?' drop-shadow(0 0 8px #ff4d6d)':''}">`:monSVG(c.sp,sp.col,{boss:sp.boss});
}
function cardHTML(c,opt={}){
  const l=opt.lvl!==undefined?opt.lvl:cLvl(c.id),R2=RARC[c.r],bg={m:c.bi!==undefined?BIOMES[c.bi].sky:'#ddd',h:'#bfe8ff',a:'#ffe9c2',w:'#e3e8ef',r:'#fff0c2',v:'#d6f0c8',s:'#ffd9e8',x:'#ffd6fb'}[c.cat];
  if(!l&&!opt.show)return `<div class="card back" data-craft="${c.id}"><div class="cb"><span>?</span></div></div>`;
  const sh=opt.shiny!==undefined?opt.shiny:shiny(c.id);
  return `<div class="card r${c.r} ${opt.big?'big':''} ${sh?'shiny':''}" style="--rc:${R2.c}" data-card="${c.id}">
    <div class="cn">${c.n}</div><div class="ca" style="background:radial-gradient(circle at 50% 40%,#ffffffaa,${bg})">${cardArt(c).replace(/<img /g,'<img loading="lazy" decoding="async" ')}</div>
    <div class="cf"><span>${CATN[c.cat]}</span><span>${R2.n}</span></div>
    <div class="cl">${'★'.repeat(Math.max(1,l))}${'☆'.repeat(5-Math.max(1,l))}</div>${opt.lvl===undefined&&!opt.big&&l&&l<5?`<div class="cpb"><i style="width:${Math.round(100*(cCount(c.id)-[0,1,2,4,8][l])/(cNext(l)-[0,1,2,4,8][l]))}%"></i></div>`:''}${c.r>=2?'<i class="foil"></i>':''}</div>`;
}
function packCost(){return Math.ceil(goldOf(Math.max(1,S.maxZone))*goldMult()*250)}
/* drop rates per card: legendary 0.6 %, epic 4 %, rare 18 %, common the rest; mythic: one roll per pack, 0.1 % (about 1 pack in 1000) */
const MYTHP=.001;
function rollCard(minR){
  const m=wevOn('rare')?1.5:1,x=Math.random();let r=x<.006*m?3:x<.046*m?2:x<.226*m?1:0;if(minR!==undefined)r=Math.max(r,minR);
  return pick(CARDS.filter(c=>c.r===r));
}
const PITY=40;
let OPEN=null;
function rollPackRes(minR){
  const got=[];for(let i=0;i<5;i++)got.push(rollCard(i===4?Math.max(minR||0,got.some(c=>c.r>=1)?0:1):undefined));
  S.pity=(S.pity||0)+1;if(!got.some(c=>c.r>=3)&&S.pity>=PITY)got[4]=rollCard(3);if(got.some(c=>c.r>=3))S.pity=0;
  if(Math.random()<MYTHP)got[4]=pick(CARDS.filter(c=>c.r===4&&!c.ev));
  got.sort((a,b)=>a.r-b.r);
  if(!S.shiny)S.shiny={};let dust=0;
  const res=got.map(c=>{const before=cLvl(c.id),isNew=!cCount(c.id),mx=cCount(c.id)>=16;S.cards[c.id]=cCount(c.id)+1;
    if(!isNew){const d=DUSTV[c.r]*(mx?5:1);dust+=d}
    const sh=!shiny(c.id)&&Math.random()<.008;if(sh)S.shiny[c.id]=1;
    return {c,isNew,sh,up:cLvl(c.id)>before&&!isNew}});
  S.dust=(S.dust||0)+dust;setC.t=0;cbC.t=0;
  S.stats.packs=(S.stats.packs||0)+1;
  return {res,dust,best:Math.max(...got.map(c=>c.r))};
}
/* opening a pack: swipe along the top of the pack to tear it, then swipe each card of the pile to turn it over */
function openPack(minR){
  const {res,dust,best}=rollPackRes(minR);save();
  OPEN={res,i:-1,dust,busy:false,done:0};
  const pk=$('opack');pk.className='';pk.dataset.best=best;pk.style.removeProperty('--tp');
  /* a real foil booster: crimped edges top and bottom, the cards hidden inside rise out when the top is torn off */
  pk.innerHTML=`<div class="pkfan"><i></i><i></i><i></i></div><div class="pkb bst"><div class="pkart">${STAR}</div><span>Lumi<br>et l'Étoile</span><small>Booster · 5 cartes</small></div><div class="pkt"><i class="tl"></i></div><div class="crb"></div><div class="tfg"></div>`;
  $('open').classList.add('on');$('ocards').innerHTML='';$('ostack').innerHTML='';$('onext').style.display='none';$('oall').style.display='none';
  $('ohint').textContent='Glisse ton doigt sur l\'écran pour déchirer le paquet';
  sfx('chest');
}
function packTear(){
  if(!OPEN||OPEN.i>=0)return;OPEN.i=0;$('ohint').textContent='Le paquet s\'ouvre…';const pk=$('opack'),b=+pk.dataset.best||0;pk.classList.add('ripped');pk.style.setProperty('--tp',1);sfx('boom');vib(b>=3?[40,30,90]:30);
  const f=$('oflash');f.style.background=b>=4?'#ffd6fb':b>=3?'#fff3c4':'#ffffff';f.style.opacity=.9;setTimeout(()=>{f.style.opacity=0},120);
  if(b>=2)confetti(b>=4?['#ff3df0','#7a5bff','#3dd8ff','#fff']:b>=3?['#ffd23f','#ff9f1c','#fff']:['#c9a8ff','#9b5bff','#fff'],b>=3?40:18);
  setTimeout(()=>{if(OPEN)pk.classList.add('sink')},1000);
  setTimeout(()=>{if(!OPEN)return;pk.classList.add('gone');$('oall').style.display='';
    $('ostack').innerHTML=OPEN.res.map((x,k)=>`<div class="oc st ${x.c.r>=2?'hint'+x.c.r:''}" data-k="${k}" style="--d:${k*.09}s;--z:${OPEN.res.length-k};--o:${k}"><div class="flip"><div class="fb"><div class="card back"><div class="cb"><span>?</span></div></div></div><div class="ff">${cardHTML(x.c,{show:1,lvl:cLvl(x.c.id),shiny:x.sh})}${x.c.r===4?'<b class="tagn myth">Mythique !</b>':x.sh?'<b class="tagn sh">Brillante !</b>':x.isNew?'<b class="tagn">Nouvelle !</b>':x.up?'<b class="tagn up">Niveau +1</b>':''}</div></div></div>`).join('');
    $('ohint').textContent='Glisse ton doigt sur l\'écran pour retourner la carte'},1400)}
/* the card on top of the pile is the first one not yet turned */
const stackTop=()=>{const els=[...$('ostack').querySelectorAll('.oc.st:not(.on):not(.fly)')];return els.sort((a,b)=>+a.dataset.k-+b.dataset.k)[0]||null};
async function stackReveal(el,dx,dy){if(!el||!OPEN||OPEN.busy||el.classList.contains('fly'))return;const k=+el.dataset.k;el.classList.add('fly');el.style.transform='';el.style.setProperty('--fx',Math.max(-60,Math.min(60,dx))+'px');
  await flipCard(k);await new Promise(r=>setTimeout(r,OPEN&&OPEN.all?250:900));if(!OPEN)return;
  el.classList.remove('st','fly','hint2','hint3','hint4','charge');el.classList.add('mini');el.style.cssText='';$('ocards').appendChild(el);
  OPEN.done++;if(OPEN.done>=OPEN.res.length){$('onext').style.display='block';$('oall').style.display='none';$('ohint').textContent=OPEN.dust?`Doublons : +${OPEN.dust} poussière d'étoile`:''}}
/* finger tracking: tearing the pack and pushing a card away */
{let drag=null;const op=$('open');
  /* the gesture works anywhere on the screen, not only on the pack or the card (buttons keep their own taps) */
  op.addEventListener('pointerdown',e=>{if(!OPEN||e.target.closest('button,#oshow.on'))return;const pk=$('opack');
    if(OPEN.i<0){const r=pk.getBoundingClientRect(),w=Math.max(r.width,Math.min(innerWidth*.55,320));drag={k:'tear',r:{width:w},x0:e.clientX,max:0,dir:0};pk.classList.add('tearing');try{op.setPointerCapture(e.pointerId)}catch(x){}return}
    const c=stackTop();if(c&&!OPEN.busy&&!OPEN.all){drag={k:'card',el:c,x0:e.clientX,y0:e.clientY};c.classList.add('drag');try{op.setPointerCapture(e.pointerId)}catch(x){}}});
  op.addEventListener('pointermove',e=>{if(!drag)return;
    if(drag.k==='tear'){const dx=e.clientX-drag.x0;if(!drag.dir&&Math.abs(dx)>6)drag.dir=dx>0?1:-1;const p=Math.max(0,Math.min(1,Math.abs(dx)/(drag.r.width*.85)));if(drag.dir&&Math.sign(dx)===drag.dir&&p>drag.max){drag.max=p;const pk=$('opack');pk.style.setProperty('--tp',p.toFixed(3));pk.classList.toggle('rtl',drag.dir<0);if(Math.random()<.35)sfx('ui');if(p>=1){drag=null;pk.classList.remove('tearing');packTear()}}return}
    const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;drag.el.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/12}deg)`;drag.dx=dx;drag.dy=dy});
  const up=()=>{if(!drag)return;const d=drag;drag=null;
    if(d.k==='tear'){const pk=$('opack');pk.classList.remove('tearing');if(OPEN&&OPEN.i<0&&d.max<.75){pk.style.setProperty('--tp',0);$('ohint').textContent=d.max>.05?'Encore un peu : glisse jusqu\'au bout !':'Glisse ton doigt sur l\'écran pour déchirer le paquet'}else if(OPEN&&OPEN.i<0)packTear();return}
    d.el.classList.remove('drag');if(Math.hypot(d.dx||0,d.dy||0)>45)stackReveal(d.el,d.dx||0,d.dy||0);else{d.el.style.transform='';if(OPEN&&!OPEN.busy)$('ohint').textContent='Glisse ton doigt (pas juste toucher) pour retourner la carte'}};
  op.addEventListener('pointerup',up);op.addEventListener('pointercancel',up)}
function confetti(cols,n){const box=$('oconf');for(let i=0;i<n;i++){const d=document.createElement('i');d.style.left=Math.random()*100+'%';d.style.background=cols[i%cols.length];d.style.animationDelay=Math.random()*.6+'s';d.style.animationDuration=1.6+Math.random()*1.4+'s';d.style.setProperty('--rx',(Math.random()*720-360)+'deg');box.appendChild(d);setTimeout(()=>d.remove(),3400)}}
function showcase(x){return new Promise(res=>{
  const r=x.c.r,el=$('oshow'),myth=r===4;
  const go=()=>{el.className='on r'+r;
    el.innerHTML=`<div class="orays"></div><div class="otitle">${myth?'MYTHIQUE !':'LÉGENDAIRE !'}</div><div class="ocard">${cardHTML(x.c,{big:1,show:1,lvl:cLvl(x.c.id),shiny:x.sh})}</div><div class="oeff">+${cPer(x.c)} % ${CATB[x.c.cat]} par niveau${cardPower(x.c,cLvl(x.c.id))}</div><small>Touche pour continuer</small>`;
    confetti(myth?['#ff3df0','#7a5bff','#3dd8ff','#ffe23d','#fff']:['#ffd23f','#ff9f1c','#fff3c4','#fff'],myth?90:55);
    sfx('evolve');setTimeout(()=>sfx(myth?'relic':'claim'),250);setTimeout(()=>sfx('claim'),550);vib(myth?[80,60,160]:[60,40,100]);
    const f=$('oflash');f.style.background=myth?'#ffd6fb':'#fff7c2';f.style.opacity=1;setTimeout(()=>{f.style.opacity=0},90);
    setTimeout(()=>{el.onclick=()=>{el.className='';el.innerHTML='';el.onclick=null;res()}},700)};
  if(myth){el.className='on dark';el.innerHTML='<div class="odark">Quelque chose d\'immense arrive…</div>';sfx('boss');vib(200);$('open').classList.add('quake');setTimeout(()=>{$('open').classList.remove('quake');go()},1500)}
  else go();
})}
function flipCard(k){
  const el=$('open').querySelector(`.oc[data-k="${k}"]`);if(!el||el.classList.contains('on')||OPEN.busy)return Promise.resolve();
  const x=OPEN.res[k];
  const reveal=()=>{
    el.classList.add('on');
    let p=Promise.resolve();
    if(x.c.r>=3){OPEN.busy=true;p=new Promise(r=>setTimeout(r,520)).then(()=>showcase(x)).then(()=>{OPEN.busy=false})}
    else if(x.c.r===2){sfx('relic');vib(25);el.classList.add('burst')}else sfx(x.c.r?'claim':'coin');
    if(x.sh){setTimeout(()=>{sfx('evolve');vib(80)},300);el.classList.add('burst','shb')}
    return p;
  };
  if(x.c.r>=3){OPEN.busy=true;el.classList.add('charge');sfx('skill');vib(40);return new Promise(r=>setTimeout(r,x.c.r===4?1100:800)).then(()=>{el.classList.remove('charge');OPEN.busy=false;return reveal()})}
  return reveal();
}
async function flipAll(){if(!OPEN||OPEN.all||OPEN.i<0)return;OPEN.all=true;let el,g=0;while(OPEN&&(el=stackTop())&&g++<40){if(OPEN.busy){await new Promise(r=>setTimeout(r,200));continue}await stackReveal(el,0,-1)}if(OPEN)OPEN.all=false}
$('open').addEventListener('click',e=>{
  if(e.target.closest('#onext')){$('open').classList.remove('on');OPEN=null;full=true;bestT=0;return}
  if(e.target.closest('#oshow'))return;
  if(OPEN&&OPEN.i>=0&&e.target.closest('#oall'))flipAll();
});
function craftH(e){
  if(e.target.closest('[data-docraft]')){const id=e.target.closest('[data-docraft]').dataset.docraft,c=CBYID[id],cost=CRAFT[c.r];
    if((S.dust||0)>=cost&&cCount(id)>0&&cCount(id)<16){S.dust-=cost;const isNew=!cCount(id);S.cards[id]=cCount(id)+1;setC.t=0;cbC.t=0;sfx('relic');vib(30);bestT=0;full=true;dirty=true;
      showModal(`<div class="cbig">${cardHTML(c,{big:1})}</div><h2>${isNew?'Carte fabriquée !':'Exemplaire ajouté !'}</h2><p>${c.n} · niveau ${cLvl(id)}/5</p><button class="big" data-close>Super</button>`)}}
}
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-docraft]'))craftH(e);
  const da=e.target.closest('[data-deckadd],[data-deckrm]');if(da){const id=da.dataset.deckadd||da.dataset.deckrm;S.deck=deckIds();
    if(da.dataset.deckadd){if(!S.deck.includes(id)&&S.deck.length<deckSlots()&&cCount(id)){S.deck.push(id);toast('Carte ajoutée au deck','');sfx('relic')}}else{S.deck=S.deck.filter(x=>x!==id);sfx('ui')}
    dkC.t=0;$('modal').classList.remove('on');bestT=0;full=true;dirty=true;save()}});
const COBJ=[
  {k:'c10',n:'10 cartes différentes',ok:()=>ownN()>=10,rw:'1 paquet',f:()=>{S.packs++}},
  {k:'c25',n:'25 cartes différentes',ok:()=>ownN()>=25,rw:'300 poussière',f:()=>{S.dust=(S.dust||0)+300}},
  {k:'l3',n:'3 légendaires',ok:()=>legCount()>=3,rw:'20 étoiles',f:()=>{S.stars+=20}},
  {k:'c50',n:'50 cartes différentes',ok:()=>ownN()>=50,rw:'1 paquet épique',f:()=>{S.epacks=(S.epacks||0)+1}},
  {k:'c100',n:'100 cartes différentes',ok:()=>ownN()>=100,rw:'1000 poussière + aura « Collection »',f:()=>{S.dust=(S.dust||0)+1000}},
  {k:'l10',n:'10 légendaires',ok:()=>legCount()>=10,rw:'2 paquets épiques + aura « Légende »',f:()=>{S.epacks=(S.epacks||0)+2}},
  {k:'m1',n:'1 mythique',ok:()=>CARDS.some(c=>c.r===4&&cCount(c.id)),rw:'aura « Mythe »',f:()=>{}},
  {k:'all',n:'Collection complète',ok:()=>ownN()>=CARDS.length,rw:'5 paquets épiques',f:()=>{S.epacks=(S.epacks||0)+5}}
];
const ownN=()=>CARDS.filter(c=>cCount(c.id)).length;
function cobjHtml(){if(!S.colObj)S.colObj={};return `<h4>Objectifs de collection</h4><div class="cobj">${COBJ.map(o=>{const got=S.colObj[o.k],ok=o.ok();return `<div class="${got?'got':ok?'ready':''}"><b>${o.n}</b><small>${o.rw}</small>${got?'<span>✓</span>':ok?`<button class="claim" data-cobj="${o.k}">Prendre</button>`:''}</div>`}).join('')}</div>`}
let colCat='all',colView='packs',colQ='',colSort='r',colOwn=false;
/* text search ignores accents and capitals */
const fold=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function colHtml(){
  if(!S.cards)S.cards={};
  const own=CARDS.filter(c=>cCount(c.id)).length,pc=packCost();
  const pct=x=>Math.round(x*100);
  /* money always in sight at the top of the cards window: gold and stars buy packs, dust crafts cards */
  const cfTop=()=>setH($('bestsum'),`<span class="cfm">${COIN}<b>${fmt(S.gold)}</b></span><span class="cfm">${STAR}<b>${fmt(S.stars)}</b></span><span class="cfm"><i class="dusti"></i><b>${fmt(S.dust||0)}</b></span><span class="cfn">${own} / ${CARDS.length} cartes</span>`);
  try{const n=(S.packs||0)+(S.epacks||0);$('cfpk').textContent=n?n:'';$('cfpk').style.display=n?'':'none'}catch(e){}
  if(colView==='deck'){cfTop();return deckHtml()}
  if(colView==='best'){const bh=bestHtml();cfTop();return bh}
  cfTop();
  if(colView==='packs'){let h=`<div class="packs"><div class="pk3d"><div class="pkb"><span>Lumi<br>et l\'Étoile</span><small>Paquet de 5 cartes</small></div></div>
    <div class="pkt"><b>${own} / ${CARDS.length} cartes</b><small>Rareté : ${RARC.map((r,i)=>`${r.n.toLowerCase()} +${RMULT[i]} %`).join(' · ')} par niveau.<br>${legCount()?`Légendaires : +${legCount()} % critique. `:''}${mythAuto()?`Mythiques : ${mythAuto()} coups auto/s. `:''}Bonus : or +${pct(cBonus('m'))} % · coups +${pct(cBonus('h'))} % · alliés +${pct(cBonus('a'))} % · défense +${pct(cBonus('w'))} % · boss +${pct(cBonus('r'))} % · tours +${pct(cBonus('v'))} % · recharge +${pct(cBonus('s'))} %${cBonus('x')?` · tout +${pct(cBonus('x'))} %`:''}</small>
    <div class="pkbtn">${S.epacks?`<button class="big epic" data-pk="epic">Paquet épique (${S.epacks})</button>`:''}${S.packs?`<button class="big" data-pk="free">Ouvrir (${S.packs} gratuit${S.packs>1?'s':''})</button>`:''}${S.packs>1?`<button class="big alt" data-pk="all">Tout ouvrir d'un coup</button>`:''}
    <button class="buy" data-pk="star" ${S.stars<20?'disabled':''}><small>Acheter un paquet</small><span>${STAR}20</span></button>
    <button class="buy" data-pk="gold" data-c="${pc}" ${S.gold<pc?'disabled':''}><small>Acheter un paquet</small><span>${COIN}${fmt(pc)}</span></button>
</div>
    <small class="note">Chances par carte : rare 18 %, épique 4 %, légendaire 0,6 %. Mythique : 0,1 % par paquet (environ 1 sur 1000). Légendaire garantie dans ${PITY-(S.pity||0)} paquet${PITY-(S.pity||0)>1?'s':''}. Les paquets s'achètent avec de l'or ou des étoiles, et les boss, les missions, la saison et les défenses en donnent. Une carte précise ne s'achète pas : le contenu d'un paquet est toujours une surprise. Les doublons font monter les cartes de niveau et donnent de la poussière d'étoile, qui sert à <b>améliorer</b> les cartes que tu as déjà.</small></div></div>`;
  h+=`<div class="dustb"><i class="dusti"></i><b>${fmt(S.dust||0)}</b> poussière d'étoile<small>Touche une de tes cartes pour lui ajouter un exemplaire (amélioration)</small></div>`;return h+cobjHtml()}
  /* collection: category chips, search, sort, owned only */
  let h=`<div class="seg cseg">${[['all','Toutes'],['m','Monstres'],['h','Héros'],['a','Alliés'],['w','Armes'],['r','Reliques'],['v','Village'],['s','Capacités'],['x','Mythiques']].map(([k,n])=>`<button data-cc="${k}" class="${colCat===k?'on':''}">${n}</button>`).join('')}</div>`;
  const q=fold(colQ.trim());
  let list=CARDS.filter(c=>(colCat==='all'||c.cat===colCat)&&(!colOwn||cCount(c.id))&&(!q||(cCount(c.id)&&fold(c.n).includes(q))||fold(CATN[c.cat]).includes(q)||fold(RARC[c.r].n).includes(q)));
  const by={r:(a,b)=>b.r-a.r||cLvl(b.id)-cLvl(a.id)||a.n.localeCompare(b.n,'fr'),l:(a,b)=>cLvl(b.id)-cLvl(a.id)||cCount(b.id)-cCount(a.id)||b.r-a.r,n:(a,b)=>a.n.localeCompare(b.n,'fr'),o:(a,b)=>(cCount(a.id)?1:0)-(cCount(b.id)?1:0)||b.r-a.r}[colSort]||((a,b)=>0);
  list=list.slice().sort(by);
  if(colCat!=='all'&&!q){const sets=SETS().filter(st=>st.cat===colCat);
    if(sets.length)h+=`<div class="sets">${sets.map(st=>{const n=st.ids.filter(id=>cCount(id)).length,ok=n===st.ids.length;return `<div class="${ok?'ok':''}"><b>${st.n}</b><span>${ok?'Série complète ✓':n+' / '+st.ids.length}</span><small>${SETBN[st.cat]}</small></div>`}).join('')}</div>`}
  const base=CARDS.filter(c=>colCat==='all'||c.cat===colCat);
  h+=`<p class="note cfcount">${list.length} carte${list.length>1?'s':''} affichée${list.length>1?'s':''} · ${base.filter(c=>cCount(c.id)).length} / ${base.length} possédées${colCat!=='all'?` · chaque niveau donne +1 % ${CATB[colCat]} (plus pour les cartes rares)`:''}</p>`;
  h+=list.length?`<div class="cgrid">`+list.map(c=>cardHTML(c)).join('')+'</div>':`<p class="note" style="text-align:center;margin:24px 0">Aucune carte ne correspond.</p>`;
  return h;
}
/* the cards screen: views, search, sort, owned only, close */
function colRefresh(){$('cftool').style.display=colView==='col'?'':'none';document.querySelectorAll('.cfview [data-cv]').forEach(b=>b.classList.toggle('on',b.dataset.cv===colView));setH($('bestlist'),colHtml());bestT=Date.now()}
document.querySelector('.cfview').addEventListener('click',e=>{const b=e.target.closest('[data-cv]');if(!b)return;colView=b.dataset.cv;sfx('ui');$('t-best').scrollTop=0;colRefresh()});
$('csearch').addEventListener('input',e=>{colQ=e.target.value;colRefresh()});
$('csort').addEventListener('change',e=>{colSort=e.target.value;sfx('ui');colRefresh()});
$('cown').addEventListener('change',e=>{colOwn=e.target.checked;sfx('ui');colRefresh()});
$('cfback').addEventListener('click',()=>$('cfclose').click());
$('cfclose').addEventListener('click',()=>{const b=document.querySelector(`#tabs [data-t="${colPrev&&colPrev!=='best'?colPrev:'hero'}"]`);if(b)b.click();
  /* the closed window lets go of its 242 cards and their pictures; they are drawn again when it reopens */
  setTimeout(()=>{const bl=$('bestlist');if(bl&&!document.body.classList.contains('cardsfull')){bl.innerHTML='';bl._h=''}},400)});
onPanel(e=>{
  {const cb=e.target.closest('[data-cobj]');if(cb){const o=COBJ.find(x=>x.k===cb.dataset.cobj);if(!S.colObj)S.colObj={};if(o&&!S.colObj[o.k]&&o.ok()){S.colObj[o.k]=1;o.f();sfx('relic');vib(40);toast('Objectif atteint : '+o.rw,'');bestT=0;full=true;dirty=true}return}}
  const b=e.target.closest('[data-pk],[data-cc],[data-card],[data-craft]');if(!b)return;
  if(b.dataset.craft){const c=CBYID[b.dataset.craft];
    showModal(`<div class="cbig"><div class="card back big" style="box-shadow:0 0 0 3px ${RARC[c.r].c},0 3px 0 var(--ink)"><div class="cb"><span>?</span></div></div></div><h2>Carte inconnue</h2><p>${CATN[c.cat]} ${RARC[c.r].n.toLowerCase()}.<br>Trouve-la dans un paquet (boss, missions, saison, défense). Ensuite tu pourras l'<b>améliorer</b> avec la poussière d'étoile.</p><button class="big alt" data-close>Fermer</button>`);return}
  if(b.dataset.cc){colCat=b.dataset.cc;sfx('ui');colRefresh();return}
  if(b.dataset.card){const c=CBYID[b.dataset.card],l=cLvl(c.id),n=cCount(c.id),nx=cNext(l);
    showModal(`<div class="cbig">${cardHTML(c,{big:1})}</div><h2>${c.n}</h2><p>${CATN[c.cat]} ${RARC[c.r].n.toLowerCase()} · niveau ${l}/5<br>${n} exemplaire${n>1?'s':''}${nx?` · niveau suivant à ${nx}`:' · niveau maximum'}<br>Bonus : +${l*cPer(c)} % ${CATB[c.cat]} (+${cPer(c)} % par niveau)${shiny(c.id)?' · brillante ×2':''}${cardPower(c,l)}<br><b class="cpow">Dans le deck : +${deckPct(c)} % ${DECKD[c.cat]}</b></p>${n?(deckIds().includes(c.id)?`<button class="big alt" data-deckrm="${c.id}" style="margin-bottom:8px">Retirer du deck</button>`:deckIds().length<deckSlots()?`<button class="big" data-deckadd="${c.id}" style="margin-bottom:8px">Mettre dans le deck</button>`:'<p class="note">Deck plein : retire d\'abord une carte.</p>'):''}${l<5?`<button class="big" data-docraft="${c.id}" ${(S.dust||0)>=CRAFT[c.r]?'':'disabled'}>Améliorer · +1 exemplaire (${CRAFT[c.r]} poussière)</button>`:''}<button class="big alt" data-close style="margin-top:8px">Fermer</button>`);return}
  const k=b.dataset.pk;
  if(k==='epic'&&S.epacks>0){S.epacks--;openPack(2)}
  else if(k==='free'&&S.packs>0){S.packs--;openPack()}
  else if(k==='all'&&S.packs>1)openAllPacks();
  /* 1.45.1: packs can be bought again (random content); a chosen single card still cannot */
  else if(k==='star'&&S.stars>=20){S.stars-=20;openPack()}
  else if(k==='gold'){const c=packCost();if(S.gold<c)return;S.gold-=c;openPack()}
  dirty=true;
});
/* opens every free pack at once and shows a summary instead of one animation per pack */
function openAllPacks(){
  const n=S.packs;S.packs=0;let dust=0,newC=[],ups=0,sh=0;const top=[];
  for(let i=0;i<n;i++){const r=rollPackRes();dust+=r.dust;for(const x of r.res){if(x.isNew)newC.push(x.c);if(x.up)ups++;if(x.sh)sh++;if(x.c.r>=3)top.push(x.c)}}
  save();sfx('chest');setTimeout(()=>sfx('claim'),250);vib([40,30,60]);full=true;
  const show=[...new Map(newC.concat(top).sort((a,b)=>b.r-a.r).map(c=>[c.id,c])).values()].slice(0,12);
  showModal(`<h2>${n} paquets ouverts</h2><p>${n*5} cartes : <b>${newC.length}</b> nouvelle${newC.length>1?'s':''}, <b>${ups}</b> montée${ups>1?'s':''} de niveau${sh?`, <b>${sh}</b> brillante${sh>1?'s':''}`:''}${top.length?`, <b>${top.length}</b> légendaire${top.length>1?'s':''} ou mieux`:''}.<br>+${fmt(dust)} poussière d'étoile.</p>
    ${show.length?`<div class="cgrid" style="margin:10px 0">${show.map(c=>`<div>${cardHTML(c,{lvl:cLvl(c.id)})}</div>`).join('')}</div>`:''}<button class="big" data-close>Super !</button>`);
}
function givePack(why){S.packs=(S.packs||0)+1;toast(`Paquet de cartes gagné ${why} !`,'');sfx('chest')}

