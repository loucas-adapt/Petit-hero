/* ===== 1.46 Weekly siege: once the 20 raid levels are beaten, the player may launch a siege himself (never automatic).
   Levels climb from 21 within the week; a lost siege costs one of the 3 lives of the week and never damages the village.
   The best level of the week goes to the online ranking "Siège (semaine)". ===== */
var SIEGEON=false;
const SIEGE_LIVES=3;
function siegeSt(){if(!S.siege||S.siege.w!==weekId())S.siege={w:weekId(),lv:0,lives:SIEGE_LIVES,best:(S.siege&&S.siege.best)||0};return S.siege}
const siegeL=()=>RAIDMAX+1+siegeSt().lv;
function siegeHtml(){const G=siegeSt(),L=siegeL(),ok=G.lives>0;
  return `<div class="siegeb"><h4 style="margin:12px 0 4px">⚔️ Siège de la semaine</h4>
  <p class="note" style="margin:0 0 6px">Tu lances le siège quand tu veux. Chaque victoire fait monter le niveau ; une défaite coûte une vie, sans abîmer ton village. Tout repart lundi.</p>
  <div class="chips" style="margin:0 0 8px"><span>Niveau ${L}</span><span>${'❤️'.repeat(G.lives)}${'🖤'.repeat(SIEGE_LIVES-G.lives)}</span><span>Cette semaine : ${G.lv} vaincu${G.lv>1?'s':''}</span><span>Record : ${Math.max(G.best,G.lv?RAIDMAX+G.lv:0)||'—'}</span></div>
  ${ok?`<button class="big" data-siegego>Lancer le siège niveau ${L}</button>`:'<p class="note"><b>Plus de vie cette semaine.</b> Reviens lundi pour un nouveau siège.</p>'}</div>`}
async function siegeStart(){const G=siegeSt();if(RS||G.lives<=0||!raidDone())return;SIEGEON=true;
  try{if(!V3){raidMake(false);let k=0;while(RS&&!RS.over&&k++<2000)raidStep(.1)}else{vSheet='';vSel=-1;vMode=null;await raidStart(true)}}finally{SIEGEON=false}}
function siegeEnd(R){const G=siegeSt(),L=R.L,hall=R.bl.find(x=>x.t==='hall'),cnt=R.bl.filter(x=>x.t!=='wall'),dest=cnt.filter(x=>x.dead).length,f=cnt.length?dest/cnt.length:0;
  const stars=hall&&hall.dead?0:dest===0?3:f<.34?2:1,won=stars>=2,base=dBase();let gold=0,stn=0,st=0,epic=false;
  if(won){G.lv++;G.best=Math.max(G.best||0,L);stn=Math.round((30+15*L)*(stars===3?1.5:1));gold=Math.round(base*(15+5*L)*(stars===3?1.5:1));st=3+Math.floor(L/5);
    if(G.lv%5===0){S.epacks=(S.epacks||0)+1;epic=true}wkAdd('s',L,true);seaAdd(5)}else G.lives--;
  S.gold+=gold;S.stats.earned+=gold;S.stone=(S.stone||0)+stn;S.stars+=st;
  /* nothing of the village is lost: buildings knocked down in the siege stand again */
  R.res={L,stars,won,gold,stn,st,epic,lives:G.lives,dest,tot:cnt.length,kills:R.en.filter(e=>e.dead).length,n:R.en.length};save();dirty=true;full=true;
  const show=()=>showModal(`<h2>${won?'Siège repoussé !':'Le siège a percé…'}</h2><div class="rstars">${[0,1,2].map(i=>`<span class="rs ${i<stars?'on':''}">★</span>`).join('')}</div>
    <p>Siège niveau ${L} : ${R.res.kills} / ${R.res.n} ennemis vaincus · ${dest} bâtiment${dest>1?'s':''} tombé${dest>1?'s':''} sur ${cnt.length}.</p>
    <div class="chips" style="justify-content:center;margin:8px 0">${stn?`<span>${STONE}+${fmt(stn)}</span>`:''}${gold?`<span>${COIN}+${fmt(gold)}</span>`:''}${st?`<span>${STAR}+${st}</span>`:''}${epic?`<span>${mpk(1)}Paquet épique</span>`:''}</div>
    <p class="note">${won?`Le prochain siège sera niveau ${L+1}.`:G.lives?`Il te reste ${G.lives} vie${G.lives>1?'s':''} cette semaine. Ton village n'a rien perdu.`:'Plus de vie cette semaine : rendez-vous lundi. Ton village n\'a rien perdu.'}</p><button class="big" data-close>D'accord</button>`);
  if(R.live){endFx(won,won?'Siège repoussé !':'Le siège a percé…',won?stars:null);setTimeout(()=>{raidCleanVis();show();RS=null;vRender()},1400)}else{RS=null;show()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-siegego]')){sfx('ui');siegeStart()}});

/* ===== 1.46 Talents: one point every 10 hero levels, 6 talents of the class (5 ranks) and a capstone of the specialisation
   (needs 15 points spent). Every effect goes through the damage engine hooks (all damage, critical, recharge, gold, combo). Reset is free. ===== */
const TALK={dmg:'de tous les dégâts',critD:'de dégâts critiques',crit:'de chances de critique',cd:'de recharge des pouvoirs',gold:'d\'or',combo:'de combo maximum'};
const TALT={
  guerrier:[['force','Force brute','dmg',4],['lourd','Coups lourds','critD',15],['rage','Rage','combo',5],['pillage','Pillage','gold',4],['instinct','Instinct','crit',1],['endu','Endurance','cd',-2]],
  mage:[['arcanes','Arcanes','dmg',4],['sagesse','Sagesse','cd',-3],['focal','Focalisation','critD',10],['alchimie','Alchimie','gold',5],['flux','Flux','combo',4],['voyance','Clairvoyance','crit',1]],
  rodeur:[['precis','Précision','crit',1.5],['embus','Embuscade','critD',15],['agil','Agilité','combo',6],['chasse','Chasseur','gold',6],['vivac','Vivacité','cd',-2],['affut','Affûtage','dmg',3]]};
const TALC={berserker:['furie','Furie','dmg',25],paladin:['lumiere','Lumière sacrée','cd',-10],pyro:['embras','Embrasement','critD',50],chrono:['distor','Distorsion','cd',-12],assassin:['exec','Exécution','crit',5],chasseur:['royal','Butin royal','gold',30]};
const TALMAX=5,TALCAP=15;
const talPts=()=>Math.floor((S.lvl||1)/10);
const talR=k=>(S.tal&&S.tal[k])||0;
const talUsed=()=>Object.values(S.tal||{}).reduce((a,b)=>a+b,0);
function talList(){const c=heroCls(),L=(TALT[c]||[]).slice(),cap=TALC[heroSub()];return {L,cap}}
/* sum of the effect of one kind (in %) over the talents of the current class only: talents of another class sleep */
function talB(k){try{const {L,cap}=talList();let v=eqSetB(k);for(const t of L)if(t[2]===k)v+=t[3]*talR(t[0]);if(cap&&cap[2]===k&&talR(cap[0]))v+=cap[3];return v}catch(e){return 0}}
function talHtml(){const c=heroCls();if(!c||!TALT[c])return `<div class="ph"><div><h2>Talents</h2><p>Choisis une classe (guerrier, mage ou rôdeur) dans Évolution pour débloquer tes talents.</p></div></div>`;
  const {L,cap}=talList(),free=talPts()-talUsed(),row=(t,mx,lock)=>{const r=talR(t[0]),can=!lock&&r<mx&&free>0;
    return `<div class="row talr"><div class="tx"><b>${t[1]}</b><span class="lv">${r} / ${mx}</span><small>${(t[3]>0?'+':'')+String(t[3]*(mx>1?Math.max(1,r):1)).replace('.',',')} % ${TALK[t[2]]}${mx>1&&!r?' par rang':''}${lock?` · après ${TALCAP} points placés`:''}</small></div><button class="buy" data-tal="${t[0]}" ${can?'':'disabled'}>${r>=mx?'Max':'+1'}</button></div>`};
  return `<div class="ph"><div><h2>Talents de ${CLSN[c]}</h2><p>${free} point${free>1?'s':''} à placer · 1 point tous les 10 niveaux (niveau ${S.lvl||1})</p></div>${talUsed()?'<button class="seg" data-talreset>Tout rendre</button>':''}</div>
  ${L.map(t=>row(t,TALMAX,false)).join('')}${cap?`<h4 style="margin:10px 0 4px">Talent ultime de la spécialité</h4>${row(cap,1,talUsed()-talR(cap[0])<TALCAP)}`:'<p class="note">Choisis une spécialité pour débloquer le talent ultime.</p>'}`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tal],[data-talreset]');if(!b)return;
  if(b.dataset.talreset!==undefined){S.tal={};sfx('ui')}
  else{const k=b.dataset.tal,{L,cap}=talList(),t=L.find(x=>x[0]===k)||(cap&&cap[0]===k?cap:null);if(!t)return;const mx=t===cap?1:TALMAX;
    if(talR(k)>=mx||talPts()-talUsed()<=0||(t===cap&&talUsed()<TALCAP))return;S.tal=S.tal||{};S.tal[k]=talR(k)+1;sfx('buy')}
  dirty=true;full=true;save();try{setH($('talbox'),talHtml())}catch(x){}});
{const rp=renderPanel;renderPanel=function(){const r=rp.apply(this,arguments);try{const t=$('talbox');if(t)setH(t,talHtml())}catch(e){}return r}}

/* ===== 1.46 Item sets: a weapon and an item of the left hand made to go together give one more bonus ===== */
const SHIELDS=['rond','blason','pointes','bois','glace','lave','royal','carre','nord','ecu','blasonr','givreecu','egide'];
const EQSET=[{n:'Savoir astral',w:['orbe','batonastral','baguetted','baguette'],o:['livre','livreo'],k:'cd',v:-15},
  {n:'Rempart du chevalier',w:['epee','marteau','zeus','masse','sabre','epeeo'],o:SHIELDS,k:'dmg',v:20},
  {n:'Carnage',w:['hache','berserk','hacheos','hachel'],o:['pointes','lave','nord'],k:'combo',v:20},
  {n:'Pluie de flèches',w:['arc','arbalete','arctonnerre','arbaos','arbalg'],o:['carquois'],k:'crit',v:5},
  {n:'Lames jumelles',w:['dague','dagueg','shuriken'],o:['parade'],k:'critD',v:40},
  {n:'Brasier',w:['torche','lanterne','hachel'],o:['torcheg','lave'],k:'dmg',v:15}];
const eqOffK=()=>S.eqg&&S.eqg.off||'';
function eqSetOn(){const w=eqW().k,o=eqOffK();return EQSET.find(s=>s.w.includes(w)&&s.o.includes(o))||null}
function eqSetB(k){const s=eqSetOn();return s&&s.k===k?s.v:0}
function eqSetTxt(k,o){const s=EQSET.find(x=>(o?x.o:x.w).includes(k));if(!s)return '';const on=eqSetOn()===s;
  return ` · <span class="${on?'clsok':''}">ensemble ${s.n} (${(s.v>0?'+':'')+s.v} % ${TALK[s.k]})${on?' ✔':''}</span>`}

/* ===== 1.46 Boss special attack: a boss winds up a big blow; cast any power during the warning to counter it
   (the boss loses 8 % of its life), otherwise it heals 8 %. One wind-up every 7 s, never during a freeze. ===== */
const BSP={m:null,next:0,end:0,hit:false};
function bspBan(on,txt){let b=$('bspban');if(!b){b=document.createElement('div');b.id='bspban';scene.appendChild(b)}b.textContent=txt||'';b.classList.toggle('on',!!on)}
setInterval(()=>{try{if(document.hidden||!M||!M.boss||M.dead||(typeof CH!=='undefined'&&CH)||!mySkills().length){if(BSP.end){BSP.end=0;bspBan(false)}return}
  const now=Date.now();if(BSP.m!==M){BSP.m=M;BSP.next=now+3000;BSP.end=0;bspBan(false);return}
  if(buff('freeze'))return;
  if(!BSP.end&&now>=BSP.next){BSP.end=now+2600;BSP.hit=false;bspBan(true,'⚠️ Le boss prépare un coup : lance un pouvoir !');sfx('boss');return}
  if(BSP.end&&BSP.hit){BSP.end=0;BSP.next=now+7000;bspBan(true,'Contré ! Le boss perd 8 % de sa vie');setTimeout(()=>bspBan(false),1200);hit(M.max*.08,false,false);return}
  if(BSP.end&&now>=BSP.end){BSP.end=0;BSP.next=now+7000;M.hp=Math.min(M.max,M.hp+M.max*.08);drawHp();bspBan(true,'Le boss se soigne…');setTimeout(()=>bspBan(false),1200)}}catch(e){}},200);
{const us=useSkill;useSkill=function(k){const c0=S.cds&&S.cds[k],r=us.apply(this,arguments);if(BSP.end&&Date.now()<BSP.end&&S.cds&&S.cds[k]!==c0)BSP.hit=true;return r}}
