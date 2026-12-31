/* ---------- daily chest and daily quests ---------- */
const dayKey=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const toMidnight=()=>{const d=new Date();d.setHours(24,0,0,0);const m=Math.max(0,Math.floor((d-Date.now())/60000));return `${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`};
const chestReady=()=>S.dch.last!==dayKey();
const dBase=()=>Math.max(50,goldOf(S.maxZone)*goldMult());
const DCH=[
  {r:[['g',60],['st',1]]},{r:[['s',3],['g',30]]},{r:[['p',1],['st',2]]},{r:[['e',3],['g',40]]},{r:[['s',5],['st',3]]},{r:[['g',150],['e',2],['st',4]]},{r:[['ep',1],['p',1],['s',10],['rl',1],['st',6]],big:1}
];
/* village stone in the daily chest: grows with the castle (one unit is about an hour of a quarry of its level) */
const dchStone=n=>Math.round(n*120*1.45**(hallL()-1));
function rewIc(t,n){const el=biome(S.maxZone).el;return t==='g'?`${COIN}`:t==='s'?STAR:t==='st'?STONE:t==='ep'?mpk(1):t==='p'?mpk().repeat(Math.min(n,2)):t==='e'?elIcon(el):i3('rl_cle',icon('key','#ffd23f'))}
function rewTxt(t,n){return t==='g'?fmt(Math.round(dBase()*n)):t==='st'?'+'+fmt(dchStone(n)):t==='ep'?'Paquet épique':t==='s'?'+'+n:t==='p'?(n>1?n+' paquets':'Paquet'):t==='e'?'+'+n:'Relique'}
function chestImg(){return ICN.sk_tresors||(SPR&&SPR.p_chest?(SPR.p_chest.url||(SPR.p_chest.url=SPR.p_chest.cv.toDataURL())):'')}
function showChest(){
  if(!chestReady())return;
  const st=S.dch.last===dayKey(Date.now()-864e5)?S.dch.streak:0,cur=st%7;
  const cal=DCH.map((d,i)=>`<div class="${i<cur?'got':''} ${i===cur?'now':''} ${d.big?'big':''}"><b>Jour ${i+1}</b><span class="ri">${d.r.map(([t,n])=>rewIc(t,n)).join('')}</span>${d.r.map(([t,n])=>rewTxt(t,n)).join(' · ')}</div>`).join('');
  const im=chestImg();
  showModal(`<h2>Coffre du jour</h2><p>Reviens chaque jour : la récompense grandit jusqu'au 7<sup>e</sup> jour.${st?`<br>Série actuelle : <b>${st} jour${st>1?'s':''}</b>`:''}</p><div class="cal">${cal}</div>${im?`<div class="dchest" style="background-image:url(${im})"></div>`:''}<button class="big" data-dchest>Ouvrir le coffre</button>`);
}
function claimChest(){
  if(!chestReady())return;
  const y=dayKey(Date.now()-864e5);S.dch.streak=S.dch.last===y?S.dch.streak+1:1;S.dch.last=dayKey();
  const d=DCH[(S.dch.streak-1)%7],out=[];
  for(const [t,n] of d.r){
    if(t==='g'){const g=Math.round(dBase()*n);S.gold+=g;S.stats.earned+=g}
    if(t==='s')S.stars+=n;
    if(t==='p')S.packs=(S.packs||0)+n;
    if(t==='ep')S.epacks=(S.epacks||0)+n;
    if(t==='st')S.stone=(S.stone||0)+dchStone(n);
    if(t==='e'){const el=biome(S.maxZone).el;S.ess[el]+=n;S.stats.essG+=n}
    if(t==='rl'&&!giveRelic()){S.stars+=5}
    out.push(`<span>${rewIc(t,n)}${rewTxt(t,n)}</span>`);
  }
  sfx('chest');setTimeout(()=>sfx('claim'),250);vib(50);save();full=true;dirty=true;
  showModal(`<h2>Jour ${(S.dch.streak-1)%7+1} !</h2><div class="rew">${out.join('')}</div><p class="note">Série : ${S.dch.streak} jour${S.dch.streak>1?'s':''}. Prochain coffre dans ${toMidnight()}.</p><button class="big" data-close>Super !</button>`);
}
$('dbtn').onclick=e=>{e.stopPropagation();audio();sfx('ui');showChest()};
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-dchest]'))claimChest()});
const DQT=[
  {k:'taps',t:n=>`Donne ${n} coups`,n:()=>300},
  {k:'kills',t:n=>`Bats ${n} monstres`,n:()=>60},
  {k:'crits',t:n=>`Fais ${n} coups critiques`,n:()=>40},
  {k:'weak',t:n=>`Touche ${n} points faibles`,n:()=>12},
  {k:'buys',t:n=>`Achète ${n} améliorations`,n:()=>15},
  {k:'bosses',t:n=>`Bats ${n} boss`,n:()=>2,need:()=>S.maxZone>=12},
  {k:'chests',t:n=>`Attrape ${n} coffres volants`,n:()=>2,need:()=>S.maxZone>=3},
  {k:'skills',t:n=>`Utilise ${n} capacités`,n:()=>5,need:()=>stage()>=1},
  {k:'mdone',t:n=>`Termine ${n} missions`,n:()=>3},
  {k:'defwins',t:n=>n>1?`Gagne ${n} défenses du village`:'Gagne une défense du village',n:()=>1,need:()=>S.maxZone>=6&&tabOpen('vil')},
  {k:'essG',t:n=>`Récolte ${n} essences`,n:()=>4}
];
const dqCur=k=>k==='mdone'?S.mdone:(S.stats[k]||0);
const dqProg=q=>Math.max(0,dqCur(q.k)-(S.dly.base[q.k]||0));
const dqGold=()=>Math.round(dBase()*40);
/* tour of the day: one action in each mode (adventure, defense, village, cards) gives an epic pack and 10 stars */
const TOURK=[['bosses','Bats un boss en aventure',()=>S.stats.bosses||0],['defwins','Gagne une défense du village',()=>S.stats.defwins||0],['vil','Lance une construction ou repousse un raid',()=>(S.stats.builds||0)+((S.vil&&S.vil.raid&&S.vil.raid.wins)||0)],['packs','Ouvre un paquet de cartes',()=>S.stats.packs||0]];
const tourDone=()=>TOURK.map(([k,,f])=>f()>((S.dly.tb||{})[k]||0));
function tourHtml(){const d=tourDone(),all=d.every(x=>x);
  return `<div class="dqb tour"><div class="tourl">${TOURK.map(([k,n],i)=>`<span class="${d[i]?'ok':''}">${d[i]?'✓':'○'} ${n}</span>`).join('')}</div><p>${S.dly.tour?'Tour du jour terminé. À demain !':'Tour du jour : une action dans chaque mode donne un paquet épique et 10 étoiles.'}</p>${S.dly.tour?'':`<button class="claim" data-dtour ${all?'':'disabled'}>Prendre</button>`}</div>`}
const dqBonusReady=()=>S.dly.q.length&&!S.dly.bonus&&S.dly.q.every(q=>q.c);
function ensureDaily(){
  const d=dayKey();if(S.dly&&S.dly.day===d&&S.dly.q.length){if(!S.dly.tb)S.dly.tb=Object.fromEntries(TOURK.map(([k,,f])=>[k,f()]));return}
  const r=rng([...d].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0),pool=DQT.filter(t=>!t.need||t.need()),q=[];
  while(q.length<3&&pool.length){const t=pool.splice(Math.floor(r()*pool.length),1)[0];q.push({k:t.k,n:t.n(),st:3+Math.floor(r()*3),c:false})}
  const base={};for(const t of DQT)base[t.k]=dqCur(t.k);
  S.dly={day:d,q,base,bonus:false,tb:Object.fromEntries(TOURK.map(([k,,f])=>[k,f()]))};
}
function dailyHtml(){
  ensureDaily();
  const qs=S.dly.q.map((q,i)=>{const T=DQT.find(x=>x.k===q.k),p=Math.min(dqProg(q),q.n),d=p>=q.n;
    return `<div class="mis dq ${d&&!q.c?'done':''}" ${q.c?'style="opacity:.55"':''}><h3>${T.t(q.n)}</h3><div class="bar"><i style="width:${p/q.n*100}%"></i></div>
    <div class="ft"><div class="chips"><span>${STAR}${q.st}</span><span>${COIN}${fmt(dqGold())}</span></div>${q.c?'<span>Récupérée ✓</span>':d?`<button class="claim" data-dq="${i}">Récupérer</button>`:`<span>${fmt(p)} / ${fmt(q.n)}</span>`}</div></div>`}).join('');
  const all=S.dly.q.every(q=>q.c);
  return `<div class="ph"><div><h2>Quêtes du jour</h2><p>Nouvelles quêtes dans ${toMidnight()}</p></div></div>${qs}
  <div class="dqb">${mpk()}<p>${S.dly.bonus?'Bonus du jour récupéré. À demain !':'Termine les 3 quêtes : un paquet de cartes et 5 étoiles en plus.'}</p>${S.dly.bonus?'':`<button class="claim" data-dbonus ${all?'':'disabled'}>Bonus</button>`}</div>${tourHtml()}`;
}
function setFull(on){S.opt.full=!!on;$('app').classList.toggle('full',S.opt.full);
  $('hudb').innerHTML=S.opt.full?'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  $('hudb').setAttribute('aria-label',S.opt.full?'Afficher le menu':'Agrandir le combat');dirty=true;setTimeout(()=>{if(typeof applyBiome==='function')applyBiome()},50)}
$('chbar').addEventListener('click',e=>{if(e.target.closest('#chquit')){e.stopPropagation();chEnd(false)}});
$('hudb').onclick=e=>{e.stopPropagation();audio();sfx('ui');setFull(!S.opt.full)};
function showModal(h){$('mbox').innerHTML=h;$('modal').classList.add('on')}
let resetArm=false;
$('modal').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if((b&&b.dataset.close!==undefined)||e.target.id==='modal'){$('modal').classList.remove('on');resetArm=false;return}
  if(!b)return;
  if(b.dataset.opt){const k=b.dataset.opt;S.opt[k]=!S.opt[k];if(k==='mix')resetAudio();if(k==='notif'&&S.opt.notif&&'Notification' in window&&Notification.permission!=='granted')Notification.requestPermission().then(p=>{if(p!=='granted'){S.opt.notif=false;toast('Notifications refusées par le téléphone','')}settings()});unlockAudio();sndIcon();applyOpt();if(k==='sfx'&&S.opt.sfx)sfx('claim');settings();dirty=true}
  if(b.dataset.reset!==undefined){
    if(!resetArm){resetArm=true;b.textContent='Toucher encore pour tout effacer';return}
    const opt=S.opt;S=fresh();S.opt=opt;ensureVil();save();applyBiome();renderHero();renderPets();renderSkills();spawn();full=true;$('modal').classList.remove('on');resetArm=false;
  }
});
/* ---------- progress backup: online (account) and recovery code ---------- */
let CS={t:0,busy:false,err:null,at:null};
/* sync between devices (phone, computer): before sending anything, the game checks the online save; if another device saved
   more recently than this one last did, its progress is loaded. Checked at start and each time the game comes back to the screen. */
async function cloudSync(ref,quiet){
  if(!S.acct||!S.acct.secret||!S.acct.name||SYNC.busy)return;if(RS||CH||D){setTimeout(()=>cloudSync(ref,quiet),15000);return}
  try{if(localStorage.getItem('petitheros.restore')){localStorage.removeItem('petitheros.restore');SYNC.ok=true;cloudBackup('new');return}}catch(e){}SYNC.busy=true;
  try{const r=await sbRpc('load_progress',{p_name:S.acct.name,p_secret:S.acct.secret});const row=Array.isArray(r)?r[0]:r,cs=row&&row.save;
    const cH=progScore(cs),lH=progScore(S);
    if(cs&&cs.v&&(cH>lH||(cH===lH&&(cs.savedAt||0)>ref+5000))&&!(RS||CH||D)){const acct=S.acct,g=S.google;loadFrom(cs);S.acct=acct;if(g)S.google=g;
      ensureVil();gearInit();save();applyBiome();renderHero();renderPets();renderSkills();spawn();full=true;dirty=true;
      if(V3){try{vGrid();vBuildBg();syncV3();vRender()}catch(e){}}
      toast('Partie synchronisée : ta partie la plus avancée (sur ton autre appareil) est chargée','');sfx('evolve')}
    SYNC.ok=true;SYNC.fail=0}
  catch(e){if(++SYNC.fail>=3)SYNC.ok=true}finally{SYNC.busy=false}
}
const saveBlob=()=>{const o=Object.assign({},S);delete o.acct;if(WAR)o.vil=WAR.saved;if(CH)Object.assign(o,{zone:CH.prev,auto:CH.prevAuto});return o};
async function cloudBackup(force){
  if(restoring||!S.acct||CS.busy)return;if(force==='new')SYNC.ok=true;if(!SYNC.ok){cloudSync(SYNC.ref);return}if(!force&&Date.now()-CS.t<120000)return;CS.t=Date.now();CS.busy=true;
  try{await sbRpc('save_progress',{p_id:S.acct.id,p_secret:S.acct.secret,p_save:saveBlob()});CS.at=new Date();CS.err=null;S.acct.lastBackup=Date.now()}
  catch(e){CS.err=e.message}finally{CS.busy=false}
}
async function cloudRestore(name,code){
  name=(name||'').trim();code=(code||'').replace(/\s|-/g,'').trim();if(!name||!code){toast('Pseudo et code de récupération requis','');return}
  try{const r=await sbRpc('load_progress',{p_name:name,p_secret:code});const row=Array.isArray(r)?r[0]:r;
    if(!row||!row.id){toast('Pseudo ou code incorrect','');sfx('miss');return}
    if(row.save&&row.save.v){loadFrom(row.save)}S.acct={id:row.id,secret:code,name,seen:new Date().toISOString()};S.pname=name;
    ensureVil();gearInit();save();applyBiome();renderHero();renderPets();renderSkills();spawn();full=true;$('modal').classList.remove('on');
    toast(row.save?'Partie récupérée !':'Compte reconnecté (aucune sauvegarde en ligne pour l\'instant)','');sfx('evolve')}
  catch(e){toast(/function|does not exist|schema cache/i.test(e.message)?'La sauvegarde en ligne n\'est pas encore activée sur le serveur':'Connexion impossible : '+e.message,'');sfx('miss')}
}
const fmtCode=c=>(c||'').match(/.{1,6}/g).join('-');
function exportCode(){return b64e(saveBlob())}
function importCode(t){try{t=t.trim().replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const o=JSON.parse(decodeURIComponent(escape(atob(t))));if(!o||!o.v||!o.path)throw 0;const acct=S.acct;loadFrom(o);if(acct)S.acct=acct;ensureVil();gearInit();save();applyBiome();renderHero();renderPets();renderSkills();spawn();full=true;$('modal').classList.remove('on');toast('Sauvegarde importée !','');sfx('evolve')}catch(e){toast('Code de sauvegarde invalide','');sfx('miss')}}
/* ---------- Google sign-in: the Google account keeps the game account (id + secret) ---------- */
let SBC=null;
async function sbClient(){if(SBC)return SBC;if(!window.supabase){try{await loadScript('lib/supabase.js')}catch(e){await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js')}}SBC=window.supabase.createClient(SB,SBK,{auth:{persistSession:true,detectSessionInUrl:true,flowType:'pkce'}});return SBC}
const canGoogle=()=>/^https?:/.test(location.protocol)&&!/claude\.ai|claudeusercontent/.test(location.host);
/* several Google accounts on one device: each game account keeps its own copy here, so switching never mixes two games */
const gSlot=id=>KEY+'.slot.'+id;
function gAccts(){try{const l=JSON.parse(localStorage.getItem(KEY+'.accts')||'[]');return Array.isArray(l)?l.filter(a=>a&&typeof a.id==='string'):[]}catch(e){return[]}}
function gStash(){if(!S.acct||!S.acct.id)return;try{S.savedAt=Date.now();localStorage.setItem(gSlot(S.acct.id),JSON.stringify(S));
  const l=gAccts().filter(a=>a.id!==S.acct.id);l.unshift({id:S.acct.id,name:S.acct.name||S.pname||'',email:S.google||'',t:Date.now()});localStorage.setItem(KEY+'.accts',JSON.stringify(l.slice(0,8)))}catch(e){}}
function gSlotGet(id){try{const o=JSON.parse(localStorage.getItem(gSlot(id))||'null');return o&&o.v?o:null}catch(e){return null}}
function gRefresh(){ensureVil();gearInit();save();applyBiome();renderHero();renderPets();renderSkills();spawn();full=true}
async function googleSwitch(){save();gStash();try{const c=await sbClient();await c.auth.signOut()}catch(e){}delete S.google;googleLogin()}
async function googleLogin(){
  if(!canGoogle()){toast('La connexion Google marche sur le site du jeu (GitHub), pas ici','');return}
  try{save();const c=await sbClient();const {error}=await c.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}});if(error)throw error}
  catch(e){toast('Connexion Google impossible : '+e.message,'');sfx('miss')}
}
async function googleLogout(){gStash();try{const c=await sbClient();await c.auth.signOut()}catch(e){}delete S.google;save();toast('Déconnecté de Google (ta partie reste sur ce téléphone)','');settings()}
async function linkAccount(c){const {error}=await c.from('account_links').upsert({player_id:S.acct.id,secret:S.acct.secret},{onConflict:'user_id'});if(error)throw error}
async function googleCheck(){
  if(!canGoogle())return;let c;
  try{c=await sbClient();const {data}=await c.auth.getSession();const sess=data&&data.session;if(!sess)return;
    const email=sess.user.email||'Google',prev=S.google,other=!!((prev&&prev!==email)||(S.gmail&&S.gmail!==email));
    S.google=email;try{googleBtnT()}catch(e){}
    const {data:l,error}=await c.from('account_links').select('player_id,secret').maybeSingle();if(error)throw error;
    if(l){
      if(S.acct&&S.acct.id===l.player_id){cloudSync(SYNC.ref);return}
      const pl=await sbq('/rest/v1/public_players?id=eq.'+l.player_id+'&select=name');const name=pl&&pl[0]&&pl[0].name;if(!name)return;
      const r=await sbRpc('load_progress',{p_name:name,p_secret:l.secret});const row=Array.isArray(r)?r[0]:r;
      /* the game on this device belongs to another account: it is put aside, and this account's game is loaded
         (its copy on this device or the one saved online, whichever is newer) */
      const mine=!S.acct&&!other;if(!mine)gStash();
      const cloud=row&&row.save&&row.save.v?row.save:null,slot=gSlotGet(l.player_id),best=slot&&(!cloud||(slot.savedAt||0)>(cloud.savedAt||0))?slot:cloud;
      /* a game without account on this device joins this Google account if it went further */
      const keepLocal=mine&&(!best||progScore(S)>progScore(best));
      if(!keepLocal)loadFrom(best||fresh());
      S.acct={id:l.player_id,secret:l.secret,name,seen:new Date().toISOString()};S.pname=name;S.google=email;S.gmail=email;SYNC.ok=true;
      ensureVil();gearInit();save();applyBiome();renderHero();renderPets();renderSkills();spawn();full=true;
      if(keepLocal)cloudBackup('new');
      toast(keepLocal?`Connecté avec Google (${name}) : ta partie de cet appareil est plus avancée, c'est elle qui est gardée`:`Connecté avec Google : partie de ${name} chargée (la plus avancée)`,'');sfx('evolve');return}
    /* a Google account seen for the first time while this device holds someone else's game: that game is put aside and a new one starts */
    if(S.acct&&other){gStash();const em=S.google;loadFrom(fresh());S.google=em;S.intro=1;gRefresh()}
    else if(S.acct){await linkAccount(c);S.gmail=email;save();toast('Ton compte Google est relié à '+S.acct.name+' : ta partie le suit partout','');cloudBackup('new');return}
    if(!S.acct)showModal(`<h2>Bienvenue !</h2><p>Connecté avec <b>${String(S.google).replace(/</g,'')}</b>.<br>Choisis ton pseudo de joueur :</p><div class="duelb"><label>Pseudo <input id="gname" maxlength="16" placeholder="2 à 16 lettres"></label><button class="big" data-greg>Créer mon compte</button></div>`);
  }catch(e){console.warn('google',e&&e.message)}
}
async function googleRegister(name){
  name=(name||'').trim().slice(0,16);if(name.length<2){toast('Pseudo trop court','');return}
  const sec=Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,'0')).join('');
  try{const id=await sbRpc('register_player',{p_name:name,p_secret:sec});S.acct={id,secret:sec,name,seen:new Date().toISOString()};S.pname=name;S.gmail=S.google;save();
    const c=await sbClient();await linkAccount(c);await onlUpload(true);await cloudBackup('new');$('modal').classList.remove('on');toast('Compte créé et relié à Google !','');sfx('evolve')}
  catch(e){toast(/duplicate|unique/i.test(e.message)?'Ce pseudo est déjà pris':'Erreur : '+e.message,'');sfx('miss')}
}
function googleBtn(){const ot=gAccts().filter(a=>!S.acct||a.id!==S.acct.id),e=x=>String(x||'').replace(/[<>&"]/g,'');
  return (S.google?`<div class="drow"><span>Google : <b>${e(S.google)}</b>${S.acct?` · ${e(S.acct.name)}`:''}</span><button class="vb2" data-glogout>Se déconnecter</button></div><p class="note" style="margin:2px 0 4px">Sauvegarde du compte : ${lastCloud?'il y a '+fmtT(Math.max(1,(Date.now()-lastCloud)/1000)):'en attente'}${typeof cloudDirty!=='undefined'&&cloudDirty?' · des changements attendent d\'être envoyés':' · à jour'}</p><button class="vb2" data-gswitch style="margin:4px 0">Changer de compte Google</button>`:`<button class="gbtn" data-glogin>Se connecter avec Google</button>`)
   +(ot.length?`<p class="note" style="margin:6px 0 2px">Autres comptes déjà utilisés sur cet appareil (leur partie est gardée de côté) :</p>${ot.map(a=>`<div class="drow"><span><b>${e(a.name)}</b>${a.email?` · ${e(a.email)}`:''}</span><button class="vb2" data-gswitch>Y aller</button></div>`).join('')}`:'')}
$('mbox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.glogin!==undefined)googleLogin();if(b.dataset.glogout!==undefined)googleLogout();if(b.dataset.gswitch!==undefined)googleSwitch();if(b.dataset.greg!==undefined)googleRegister($('gname').value)});
/* ---------- gift codes: stored as SHA-256 hashes, each usable once per game ---------- */
const GIFTS={'62ce002baee2f7a473bed255dfffa51d6c35157ba6acbef9f1b8ab47b739c6d5':{gold:1e11,n:'100 MD'},'24e38fb53024fca67b0d0f354f53738d6018500d21de6b07d7567701f82d99d4':{packs:10,n:'10 paquets de cartes'},'458d2f840c99d1b3b63bd07e03c0892fb3ebf506c104b318e5b9f46a16371317':{myth:1,n:'une carte mythique'},'36c5601f47222dcb95670594b707194517014cbd9fb3bad3851f0887707530c7':{myth:1,n:'une carte mythique'}};
function sha256hex(str){
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const b=Array.from(new TextEncoder().encode(str)),l=b.length*8;b.push(0x80);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(l/2**(i*8))&255);
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const r=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let o=0;o<b.length;o+=64){const w=new Array(64);for(let i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];
    for(let i=16;i<64;i++){const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3),s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
    let [a,bb,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){const S1=r(e,6)^r(e,11)^r(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[i]+w[i])|0,S0=r(a,2)^r(a,13)^r(a,22),mj=(a&bb)^(a&c)^(bb&c),t2=(S0+mj)|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=bb;bb=a;a=(t1+t2)|0}
    H=H.map((x,i)=>(x+[a,bb,c,d,e,f,g,h][i])|0)}
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
async function redeemGift(code){
  code=(code||'').trim().toUpperCase();if(!code)return;
  let h;try{const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));h=Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('')}catch(e){h=sha256hex(code)}
  const g=GIFTS[h];if(!g){toast('Code cadeau invalide','');sfx('miss');return}
  if(!S.gifts)S.gifts={};if(S.gifts[h]){toast('Code cadeau déjà utilisé','');sfx('miss');return}
  S.gifts[h]=Date.now();if(g.gold){S.gold+=g.gold;S.stats.earned+=g.gold}if(g.packs)S.packs=(S.packs||0)+g.packs;
  /* a mythic card, one the player does not have yet when possible */
  let mc=null;if(g.myth){const all=CARDS.filter(c=>c.r===4&&!c.ev),nw=all.filter(c=>!cCount(c.id));mc=pick(nw.length?nw:all);S.cards[mc.id]=cCount(mc.id)+1;setC.t=0;cbC.t=0}
  save();try{cloudBackup(true)}catch(e){}
  sfx('evolve');vib([60,40,120]);$('modal').classList.remove('on');if(mc){showModal(`<h2>Carte mythique !</h2><div style="max-width:180px;margin:0 auto 12px">${cardHTML(mc,{show:1,lvl:cLvl(mc.id)})}</div><p><b>${mc.n}</b> rejoint ta collection.</p><button class="big" data-close>Super !</button>`);try{confetti(['#ff3df0','#ffd23f','#7cf5ff'],60)}catch(e){}}else toast('Code cadeau : +'+g.n+(g.gold?' d\'or':'')+' !','');full=true;dirty=true;
}
function saveHtml(){
  const a=S.acct;
  return `<h4>Sauvegarde</h4><div class="duelb">${googleBtn()}<p class="note" style="margin:0">${S.google?'Ta partie est liée à ton compte Google : reconnecte-toi sur n\'importe quel téléphone pour la retrouver.':'Connecte-toi avec Google pour retrouver ta partie sur n\'importe quel téléphone, sans code à noter.'}</p></div>${a?`<div class="duelb"><p style="margin:0"><b>Sauvegarde en ligne active</b> pour <b>${a.name.replace(/</g,'')}</b>.<br><small>Dernière : ${CS.at?CS.at.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):(a.lastBackup?new Date(a.lastBackup).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'pas encore')}${CS.err?' · erreur : '+String(CS.err).replace(/</g,''):''}</small></p>
    <button class="big" data-cbk>Sauvegarder maintenant</button>
    <p class="note" style="margin:0">Ton <b>code de récupération</b> (garde-le secret, il permet de récupérer ta partie sur un autre téléphone) :</p><div class="rcode">${fmtCode(a.secret)}</div><button class="vb2" data-ccopy>Copier le code</button></div>`
  :`<div class="duelb"><p class="note" style="margin:0">Crée un compte (village, bouton « Amis ») pour activer la sauvegarde en ligne automatique.</p></div>`}
  <details class="duelb"><summary><b>Code cadeau</b></summary><label>Code <input id="gcode" autocomplete="off" autocapitalize="characters"></label><button class="big" data-gift>Valider</button></details>
  <details class="duelb"><summary><b>Récupérer ma partie sur ce téléphone</b></summary><label>Pseudo <input id="rname" maxlength="16"></label><label>Code de récupération <input id="rcode" placeholder="xxxxxx-xxxxxx-…"></label><button class="big alt" data-crest>Récupérer</button><p class="note" style="margin:0">Attention : remplace la partie de ce téléphone.</p></details>
  <details class="duelb"><summary><b>Sauvegarde sans compte (code)</b></summary><button class="vb2" data-cexp>Copier ma sauvegarde</button><label>Coller une sauvegarde <input id="icode" placeholder="Colle le code ici"></label><button class="big alt" data-cimp>Importer</button></details>`;
}
$('mbox').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.gift!==undefined){redeemGift($('gcode').value);return}
  if(b.dataset.sndreset!==undefined){S.opt.sfx=true;S.opt.mus=true;sndIcon();resetAudio();setTimeout(()=>sfx('claim'),200);toast('Son relancé. Toujours rien ? Coupe le mode silencieux de l\'iPhone et monte le volume.','');return}
  if(b.dataset.cbk!==undefined){b.disabled=true;if(!SYNC.ok)await cloudSync(SYNC.ref);await cloudBackup(true);toast(CS.err?'Sauvegarde impossible : '+CS.err:'Partie sauvegardée en ligne','');settings()}
  if(b.dataset.ccopy!==undefined&&S.acct){try{await navigator.clipboard.writeText(fmtCode(S.acct.secret));toast('Code de récupération copié','')}catch(er){toast('Sélectionne le code pour le copier','')}}
  if(b.dataset.crest!==undefined){if(confirm('Remplacer la partie de ce téléphone par la partie récupérée ?'))cloudRestore($('rname').value,$('rcode').value)}
  if(b.dataset.cexp!==undefined){const c=exportCode();try{await navigator.clipboard.writeText(c);toast('Sauvegarde copiée : colle-la dans tes notes','')}catch(er){showModal(`<h2>Ta sauvegarde</h2><textarea class="dcodebox" readonly>${c}</textarea><button class="big" data-close>OK</button>`)}}
  if(b.dataset.cimp!==undefined){if(confirm('Remplacer la partie de ce téléphone par cette sauvegarde ?'))importCode($('icode').value)}
});

/* ---------- lore: a short prologue for new players, and the full story in the settings ---------- */
const PROLOG=[
  {t:'Le royaume de l\'Étoile',x:'Il y a bien longtemps, une Étoile veillait sur le royaume. Sa lumière protégeait dix régions, des prés verts jusqu\'à l\'Éden céleste, et dans chaque village on vivait en paix.',bg:0,img:()=>ICN.star,cls:'pls'},
  {t:'Le Roi-Liche',x:'Mais au fond de la Citadelle d\'ombre, le Roi-Liche du Néant s\'est réveillé. Il a brisé l\'Étoile en mille éclats. Partout où un éclat est tombé, les squelettes se sont relevés.',bg:8,img:()=>SPR&&SPR.ad_war&&SPR.ad_war.thumb,f:SKTINT[8],cls:'plm'},
  {t:'Lumi',x:'Dans un petit village, un jeune garçon a ramassé le premier éclat. Il s\'appelle Lumi. Il n\'a pas encore d\'épée, mais l\'éclat brille dans sa main… et il peut grandir.',bg:0,img:()=>HTH.egg},
  {t:'Ton aventure',x:'Tape sur les squelettes pour les vaincre, gagne de l\'or et recrute des compagnons. Traverse les dix régions et bats leurs boss. Chaque étoile ramassée te permet de faire évoluer Lumi : guerrier, mage ou rôdeur, puis bien plus encore.',bg:2,img:()=>HTH.guerrier,img2:()=>HTH.mage,img3:()=>HTH.rodeur},
  {t:'Protège ton village',x:'Le Roi-Liche envoie ses armées vers ton village. Construis des tours et des remparts, défends-le, explore les donjons et collectionne les cartes des héros et des monstres rencontrés. Ton but : rallumer l\'Étoile en battant le Roi-Liche.',bg:9,img:()=>HTH.champion}
];
function prologue(i=0){
  const P2=PROLOG[i];if(!P2){S.prolog=1;dirty=true;$('modal').classList.remove('on');return}
  const im=f=>{const u=f&&f();return u?`<img src="${u}" alt=""${P2.f&&P2.f!=='none'?` style="filter:${P2.f}"`:''}>`:''};
  showModal(`<div class="plimg ${P2.cls||''}" style="${BGI&&BGI[P2.bg]?`background-image:url(${BGI[P2.bg]})`:''}">${im(P2.img2)}${im(P2.img)}${im(P2.img3)}</div>
    <h2>${P2.t}</h2><p class="plx">${P2.x}</p><div class="pldots">${PROLOG.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>
    <div class="plb">${i<PROLOG.length-1?`<button class="vb2" data-plskip>Passer</button><button class="big" data-pl="${i+1}">Suivant</button>`:`<button class="big" data-pl="${i+1}">Commencer l'aventure</button>`}</div>`);
}
const REGL=[['Prairie','Les prés où tout a commencé. Les squelettes y sont encore maladroits.'],['Forêt sombre','Des arbres si serrés que le soleil n\'y entre plus.'],['Désert','Les dunes cachent des os blanchis par le soleil.'],['Glacier','Un froid qui fige même les morts.'],['Crypte','Les tombes du vieux royaume se sont ouvertes.'],['Volcan','Les éclats de l\'Étoile y ont enflammé la roche.'],['Cosmos','Là où l\'Étoile brillait autrefois, il ne reste que le vide.'],['Abysses','Les squelettes noyés remontent des profondeurs.'],['Citadelle d\'ombre','La forteresse du Roi-Liche du Néant.'],['Éden céleste','Le dernier refuge de la lumière, assiégé à son tour.'],['Marais sauvage','Par le portail, les bêtes des Terres sauvages ont envahi les marais : crapauds géants, serpents et araignées.'],['Vallée des Tyrans','Au fond de la vallée brûlante règnent les raptors et le Tyran, le plus grand des monstres sortis du portail.']];
function lore(){showModal(`<h2>L'histoire du royaume</h2>${PROLOG.map(p=>`<h4 style="margin:10px 0 2px">${p.t}</h4><p class="plx" style="text-align:left">${p.x}</p>`).join('')}
  <h4 style="margin:12px 0 4px">Les dix régions</h4>${REGL.map(([n,d],i)=>`<p class="note" style="text-align:left;margin:0 0 4px"><b>${i+1}. ${n}</b> · ${d}</p>`).join('')}
  <h4 style="margin:12px 0 2px">Le portail des Terres sauvages</h4><p class="plx" style="text-align:left">En tombant, un éclat de l'Étoile a déchiré le ciel près du village. Le passage mène aux Terres sauvages, un monde oublié : le Marais brumeux, la Forêt des géants et la Vallée du Tyran.</p>
  <h4 style="margin:12px 0 2px">La Renaissance</h4><p class="plx" style="text-align:left">Quand le chemin devient trop dur, Lumi peut confier son éclat à l'Étoile et renaître au début de l'aventure. Il garde ses âmes, qui le rendent plus fort à chaque nouvelle vie.</p>
  <button class="vb2" data-plagain style="margin:8px 0">Revoir le prologue</button><button class="big" data-close>Fermer</button>`)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pl],[data-plskip],[data-plagain],[data-lore]');if(!b)return;
  if(b.dataset.plskip!==undefined){prologue(99)}else if(b.dataset.plagain!==undefined)prologue(0);else if(b.dataset.lore!==undefined)lore();else prologue(+b.dataset.pl);sfx('ui')});
function bakInfo(){try{return JSON.parse(localStorage.getItem(KEY+'.bak')||'null')}catch(e){return null}}
function settings(){sfx('page');
  const t=(k,n)=>`<div class="opt">${n}<button class="tog ${S.opt[k]?'on':''}" data-opt="${k}">${S.opt[k]?'Oui':'Non'}</button></div>`,bk=bakInfo();
  showModal(`<h2>Réglages</h2><button class="vb2" data-howto style="margin:0 0 8px">📖 Comment jouer</button>
  <details class="sset" open><summary>Son et vibrations</summary>${volHtml()}${t('sfx','Effets sonores')}${t('mix','Garder ma musique (Spotify…) : le jeu ne la coupe plus')}${S.opt.mix?'':t('mus','Ambiance sonore du jeu')}<p class="note" style="margin:-2px 0 8px;text-align:left">${S.opt.mix?'Les effets du jeu se mélangent à ta musique ; l\'ambiance du jeu est coupée. Sur iPhone, le bouton silencieux coupe aussi les effets.':'Le jeu joue son ambiance et met en pause la musique des autres applis.'}</p>${t('vib','Vibrations')}<button class="vb2" data-sndreset style="margin:6px 0 2px">Le son ne marche pas ? Relancer le son</button></details>
  <details class="sset"><summary>Affichage</summary>${t('lite','Mode économie (graphismes allégés, pour les vieux téléphones)')}${t('lowfx','Effets réduits (moins de fumées, de textes et de secousses)')}${t('noshake','Aucune secousse de l\'écran')}${t('fps','Afficher les images par seconde')}${t('dark','Mode sombre (le soir, économise la batterie)')}${t('big','Grand texte')}${'Notification' in window?t('notif','Notifications (constructions, raids)'):''}</details>
  <details class="sset"><summary>Touches du clavier</summary>${keysHtml()}</details>
  <details class="sset"><summary>Compte et sauvegarde</summary>${saveHtml()}
    <div class="bakbox"><b>Copie de secours</b><small>${bk&&bk.raw?`Ta partie telle qu'elle était au premier lancement du jour (${new Date(bk.t).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}). Si un problème abîme ta partie, tu peux y revenir.`:'Une copie de ta partie est faite chaque jour au premier lancement.'}</small>${bk&&bk.raw?'<button class="vb2" data-bakask>Revenir à cette copie</button>':''}</div>
    <button class="big alt" data-reset style="font-size:17px;margin:10px 0 4px">Recommencer la partie</button></details>
  <details class="sset"><summary>Aide et histoire</summary><button class="vb2" data-introgo style="margin:4px 0 8px">Revoir l'introduction (2 min)</button><button class="vb2" data-lore style="margin:6px 0 2px">L'histoire du royaume</button><button class="vb2" data-newsopen style="margin:6px 0 2px">Quoi de neuf (version ${VER})</button></details>
  <details class="sset"><summary>Journal technique</summary>${errHtml()}</details>
  <details class="sset"><summary>Crédits</summary><p class="note" style="margin-bottom:8px">Toutes les images du jeu sont des rendus de modèles 3D libres (sauf l'étoile, modélisée pour le jeu, et les petits pictogrammes de l'interface ; engrenage des réglages : game-icons.net, CC BY 3.0) : village, personnages, monstres, armes, icônes et décors : packs <a href="https://kaylousberg.com">KayKit</a> de Kay Lousberg (Medieval Hexagon, Adventurers, Skeletons, Halloween Bits, Dungeon Remastered, licence CC0) et kit 3D Platformer de <a href="https://kenney.nl">Kenney</a> (pièce, poussière, CC0). Les décors de l'aventure sont rendus à partir de ces modèles, affichés avec three.js. Animaux, créatures et décors des Terres sauvages, dragon, décorations de Noël et étoile : <a href="https://quaternius.com">Quaternius</a> (CC0). Jingles et sons RPG : <a href="https://kenney.nl">Kenney</a> (CC0). Tous les sons (bruitages et ambiance) : Starter Kits de <a href="https://github.com/KenneyNL">Kenney</a> (licence MIT).</p><p class="note" style="margin:0 0 6px"><a href="privacy.html" target="_blank" rel="noopener">Politique de confidentialité</a></p></details>
  <button class="big" data-close style="margin-top:10px">Fermer</button>`);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-bakask],[data-bakgo]');if(!b)return;const bk=bakInfo();if(!bk||!bk.raw)return;
  if(b.dataset.bakask!==undefined){showModal(`<h2>Revenir à la copie ?</h2><p>Ta partie reviendra à son état du ${new Date(bk.t).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}. Tout ce qui a été fait depuis sera perdu${S.acct?', et ta sauvegarde en ligne sera remplacée par cette copie':''}.</p><button class="big" data-bakgo>Oui, revenir à la copie</button><button class="big alt" data-close style="margin-top:8px">Annuler</button>`);return}
  restoring=true;try{localStorage.setItem(KEY,bk.raw);localStorage.setItem(KEY+'.h',seal(bk.raw));localStorage.setItem('petitheros.restore','1')}catch(x){toast('Impossible de restaurer la copie','');return}
  location.reload()});
$('gear').onclick=()=>{audio();sfx('ui');settings()};

function renderHero(){const id=curForm();if(HB&&HB.key===heroKey()){$('heroart').innerHTML=`<canvas class="hcv" width="220" height="240" style="filter:${heroFilter(id)};transform:scale(${(.95+.05*stage()).toFixed(2)})"></canvas>`;HB.cv=$('heroart').firstChild;HB.last=''}else{$('heroart').innerHTML=heroImg(id);if($('tload').style.display==='none')bakeHero()}}
const PETPOS=[[47,24,1],[2,25,.95],[56,31,.85],[37,33,.8],[12,36,.78],[64,37,.72],[26,40,.7],[0,40,.7],[50,42,.66],[16,45,.62]];

/* ---------- living creatures: animated companions, pets (Quaternius animals) and dungeon monsters ---------- */
/* Quaternius models (CC0) are framed automatically: scaled to a set height and placed on the ground */
const FAMS=[
  {k:'fox',n:'Renard',m:'q_fox',c:40,b:'Or +10 %',bk:'gold',v:.1},{k:'husky',n:'Husky',m:'q_husky',c:70,b:'Compagnons +10 %',bk:'dps',v:.1},
  {k:'shiba',n:'Shiba',m:'q_shiba',c:110,b:'Coups +10 %',bk:'tap',v:.1},{k:'wolf',n:'Loup',m:'q_wolf',c:160,b:'Dégâts aux boss +15 %',bk:'boss',v:.15},
  {k:'deer',n:'Cerf',m:'q_deer',s:.7,c:220,b:'Expérience +20 %',bk:'xp',v:.2},{k:'alpaca',n:'Alpaga',m:'q_alpaca',s:.62,c:300,b:'Or +15 % et compagnons +10 %',bk:'all',v:.1}];
const famB=k=>{const f=FAMS.find(x=>x.k===S.fam);if(!f)return 0;if(f.bk==='all')return k==='gold'?.15:k==='dps'?.1:0;return f.bk===k?f.v:0};
const DGMON={spider:{n:'Araignée géante',m:'q_spider',h:1},rat:{n:'Rat des égouts',m:'q_rat',h:1},snake:{n:'Serpent des cavernes',m:'q_snake',h:.9},wasp:{n:'Guêpe royale',m:'q_wasp',h:.9,fly:1},
  frog:{n:'Crapaud venimeux',m:'q_frog',h:1},raptor:{n:'Raptor',m:'q_raptor',h:1.05},trex:{n:'Tyran des profondeurs',m:'q_trex',h:1.25}};
/* 1.43.1 creatures of the new regions (the dragon has no idle: it hovers with its walk) */
const ADMON={wolf:{m:'q_wolf',h:.95},husky:{m:'q_husky',h:.9},fox:{m:'q_fox',h:.8},deer:{m:'q_deer',h:1.1},dragon:{m:'q_dragon',h:1.35,a:'Walk'}};
const DGTH=[{k:'crypte',n:'Crypte'}];
const dgTheme=()=>DGTH[(dgGet().lvl-1)%DGTH.length];
let CRS=null,crP=null;
for(const [k,d] of Object.entries(DGMON)){SPEC['dg_'+k]={n:d.n,bi:0,boss:false,sk:k,tint:'none',scl:1,col:'#8a6b4a'};SPEC['dg_'+k+'_b']={n:{spider:'Reine des araignées',frog:'Crapaud roi',trex:'Tyran des Terres sauvages'}[k]||d.n,bi:0,boss:true,sk:k,tint:k==='spider'?'hue-rotate(320deg) saturate(2)':'none',scl:k==='trex'?1.25:1.4,col:'#ff4d6d'}}
function bakeCreatures(){
  if(crP)return crP;
  crP=(async()=>{
    const ch=await cget('crs4');if(ch){CRS=await decMap(ch);crApply();return CRS}
    await three();const T=G3.T,out={};
    const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.outputEncoding=T.sRGBEncoding;R.setClearColor(0,0);
    const sc=new T.Scene();sc.add(new T.HemisphereLight(0xeaf4ff,0x55463a,.8));const l=new T.DirectionalLight(0xfff0d8,1.05);l.position.set(-3,6,5);sc.add(l);
    const cam=new T.PerspectiveCamera(28,1,.1,50);cam.position.set(0,1.9,6.2);cam.lookAt(0,1.12,0);
    const fit=(g,h)=>{g.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g.scene),z=b.getSize(new T.Vector3());const k=h/Math.max(z.x,z.y,z.z,.01);g.scene.scale.setScalar(k);g.scene.updateMatrixWorld(true);const b2=new T.Box3().setFromObject(g.scene);g.scene.position.y-=b2.min.y;const c=b2.getCenter(new T.Vector3());g.scene.position.x-=c.x;g.scene.position.z-=c.z};
    /* companions: idle and attack, seen slightly from the side */
    const atkOf=C=>C.c==='Mage'?'Spellcast_Shoot':C.c==='RogueNH'?'1H_Ranged_Shoot':C.c==='Rogue'?'Dualwield_Melee_Attack_Stab':(C.show||[]).some(x=>/2H/.test(x))?'2H_Melee_Attack_Chop':C.c==='Barbarian'?'Dualwield_Melee_Attack_Chop':'1H_Melee_Attack_Chop';
    for(let i=0;i<CMOD.length;i++){const g=await charModel(CMOD[i]);out['cp'+i]=sheet(T,R,sc,cam,g,'Idle',6,96,110,.55);out['cq'+i]=sheet(T,R,sc,cam,g,atkOf(CMOD[i]),6,96,110,.55)}
    /* pets */
    const pcam=new T.PerspectiveCamera(28,1,.1,50);pcam.position.set(0,1.5,7.2);pcam.lookAt(0,.75,0);
    for(const f of FAMS){const g=await loadGLB(f.m);fit(g,3.6*(f.s||1));out['fa_'+f.k]=sheet(T,R,sc,pcam,g,'Idle',6,110,96,.9);out['fw_'+f.k]=sheet(T,R,sc,pcam,g,'Attack',6,110,96,.9);const t=document.createElement('canvas');t.width=110;t.height=96;t.getContext('2d').drawImage(out['fa_'+f.k].cv,0,0,110,96,0,0,110,96);out['fa_'+f.k].thumb=t.toDataURL('image/png')}
    /* dungeon monsters, framed like the skeletons of the adventure */
    for(const [k,d] of Object.entries(Object.assign({},DGMON,ADMON))){const g=await loadGLB(d.m);fit(g,2.5*d.h);const s2=sheet(T,R,sc,cam,g,d.a||'Idle',8,220,240,-Math.PI/3);const t=document.createElement('canvas');t.width=220;t.height=240;t.getContext('2d').drawImage(s2.cv,0,0,220,240,0,0,220,240);s2.thumb=t.toDataURL('image/png');out['ad_'+k]=s2}
    R.dispose();CRS=out;cset('crs4',encMap(out));crApply();return out;
  })().catch(e=>{console.error(e);crP=null;return null});
  return crP;
}
function crApply(){if(SPR&&CRS)for(const k in CRS)if(k.startsWith('ad_'))SPR[k]=CRS[k];renderPets();
  /* a monster of the Wild Lands shown before its picture arrived is drawn again */
  try{if(M&&!M.dead&&SPEC[M.sp]&&!SPR[M.sk])spawnArt()}catch(e){}}
let famT=0;
function petFrame(now){
  if(!CRS)return;
  document.querySelectorAll('#pets canvas[data-s]').forEach((c,j)=>{const k=c.dataset.s,per=1600+j*230,ph=(now+j*400)%per,atk=ph<420&&CRS[c.dataset.a];
    const sh=atk?CRS[c.dataset.a]:CRS[k];if(!sh)return;const f=atk?Math.min(sh.n-1,Math.floor(ph/420*sh.n)):Math.floor(now/140+j)%sh.n,key=(atk?'a':'i')+f;if(c._k===key)return;c._k=key;
    const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(sh.cv,f*sh.fw,0,sh.fw,sh.fh,0,0,c.width,c.height)});
}

/* ---------- Christmas event: 1 December to 6 January ---------- */
function errHtml(){let L=[];try{L=JSON.parse(localStorage.getItem('ph_err')||'[]')}catch(e){}
  if(!L.length)return '<p class="note">Aucune erreur enregistrée. Si le jeu plante, la cause s\'affichera ici (rien n\'est envoyé en ligne).</p>';
  return `<p class="note">Les ${L.length} derniers problèmes, gardés sur ce téléphone seulement. Copie le journal pour le transmettre.</p><div class="errl">${L.slice(0,10).map(e=>`<div><b>${new Date(e.t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}${e.n>1?` · ×${e.n}`:''}${e.a?` · ${e.a}`:''}</b><small>${esc(e.m)}</small></div>`).join('')}</div><button class="vb2" data-errcp>Copier le journal</button><button class="vb2" data-errclr>Effacer</button>`}
document.addEventListener('click',async e=>{if(e.target.closest('[data-errcp]')){let t='';try{t=JSON.parse(localStorage.getItem('ph_err')||'[]').map(x=>`${new Date(x.t).toISOString()} v${x.v} ${x.a||'-'} ×${x.n} ${x.m}`).join('\n')}catch(x){}
  try{await navigator.clipboard.writeText(t);toast('Journal copié','')}catch(x){showModal(`<h2>Journal technique</h2><textarea class="dcodebox" readonly>${esc(t)}</textarea><button class="big" data-close>Fermer</button>`)}}
  else if(e.target.closest('[data-errclr]')){localStorage.removeItem('ph_err');toast('Journal effacé','');const d=e.target.closest('details');if(d)d.innerHTML='<summary>Journal technique</summary>'+errHtml();d&&(d.open=true)}});
/* first launch on a small or old phone: the light mode is switched on by itself (it can be switched off in Settings) */
function liteAuto(){if(!S.opt||S.opt.liteChk)return;S.opt.liteChk=1;dirty=true;const ua=navigator.userAgent,mem=navigator.deviceMemory,cpu=navigator.hardwareConcurrency,small=/iPhone|iPod/.test(ua)&&Math.max(screen.width,screen.height)<=667;
  if(!S.opt.lite&&((mem&&mem<=2)||(cpu&&cpu<=2)||small)){S.opt.lite=1;applyOpt();setTimeout(()=>toast('Mode économie activé pour ton téléphone (Réglages, Affichage)',''),2500)}}
const isXmas=(d=new Date())=>d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=6);
/* winter festival: from the end of Christmas (7 January) to the end of February */
const isWinter=(d=new Date())=>(d.getMonth()===0&&d.getDate()>6)||d.getMonth()===1;
const xmasYear=()=>{const d=new Date();return d.getMonth()===0?d.getFullYear()-1:d.getFullYear()};
function xmGet(){const y=xmasYear();if(!S.xm||S.xm.y!==y)S.xm={y,open:{},gifts:0};return S.xm}
const xmDay=()=>{const d=new Date();return d.getMonth()===11?Math.min(24,d.getDate()):24};
function xmRew(d){return d===24?{card:1,ep:2}:d%6===0?{ep:1}:d%3===0?{pk:2}:d%2===0?{st:15+d}:{gold:40+d*5}}
function xmRewTxt(r){return r.card?`Carte « Lumi des neiges » + ${r.ep} paquets épiques`:r.ep?`${mpk(1)} Paquet épique`:r.pk?`${mpk()} ${r.pk} paquets`:r.st?`${STAR} ${r.st}`:`${COIN} ${r.gold} min d'or`}
function xmOpen(d){const x=xmGet();if(!isXmas()||d>xmDay()||x.open[d])return;x.open[d]=1;const r=xmRew(d);
  if(r.card){S.cards.x_noel=(S.cards.x_noel||0)+1;toast('Carte de Noël : Lumi des neiges !','')}
  if(r.ep)S.epacks=(S.epacks||0)+r.ep;if(r.pk)S.packs=(S.packs||0)+r.pk;if(r.st)S.stars+=r.st;if(r.gold){const g=goldOf(S.maxZone)*goldMult()*r.gold*6;S.gold+=g;S.stats.earned+=g}
  /* a short message says what the box held (no big picture) */
  let g0=0;if(r.gold)g0=goldOf(S.maxZone)*goldMult()*r.gold*6;
  const msg=r.card?`Lumi des neiges + ${r.ep} paquets épiques`:r.ep?`${r.ep} paquet épique`:r.pk?`${r.pk} paquets de cartes`:r.st?`${r.st} étoiles`:`${fmt(g0)} d'or`;
  toast(`Calendrier, jour ${d} : ${msg} !`,'');
  sfx('xmas');vib([30,30,60]);seaAdd(5);full=true;dirty=true;save()}
function xmasHtml(){if(!isXmas())return '';const x=xmGet(),today=xmDay();
  return `<div class="ph"><div><h2>Calendrier de l'Avent</h2><p>Une case par jour jusqu'au 24 décembre. Les cases oubliées s'ouvrent encore jusqu'au 6 janvier.</p></div></div>
  <div class="advent">${Array.from({length:24},(_,i)=>{const d=i+1,o=x.open[d],can=d<=today&&!o;return `<button class="adv ${o?'op':''} ${can?'can':''} ${d===24?'big24':''}" data-xm="${d}" ${can?'':'disabled'}>${o?'✓':d}</button>`}).join('')}</div>
  <p class="note">Prochaine case : ${(()=>{const n=Array.from({length:24},(_,i)=>i+1).find(d=>!x.open[d]);return n?`jour ${n} : ${xmRewTxt(xmRew(n))}`:'tout est ouvert, joyeux Noël !'})()} · Cadeaux trouvés en défense : ${x.gifts}</p>`}
function famHtml(){if(!S.fams)S.fams=[];
  return `<div class="ph"><div><h2>Familiers</h2><p>Un animal suit Lumi partout et lui donne un bonus. Un seul à la fois.</p></div></div><div class="famg">${FAMS.map(f=>{const own=S.fams.includes(f.k),on=S.fam===f.k,th=CRS&&CRS['fa_'+f.k]&&CRS['fa_'+f.k].thumb;
    return `<button class="famc ${on?'on':''}" data-fam="${f.k}" ${!own&&S.stars<f.c?'disabled':''}>${th?`<img src="${th}" alt="">`:PH}<b>${f.n}</b><small>${f.b}</small><span>${on?'Avec Lumi':own?'Choisir':`${STAR}${f.c}`}</span></button>`}).join('')}</div>`}
function renderPets(){const ids=COMPS.map((_,i)=>i).filter(i=>S.comp[i]).slice(-PETPOS.length);$('pets').innerHTML=ids.map((i,k)=>{const [l,bt,sc2]=PETPOS[k%PETPOS.length];return `<span class="pet" style="left:${l}%;bottom:${bt}%;transform:scale(${sc2});z-index:${Math.round(sc2*10)}">${CRS&&CRS['cp'+i]?`<canvas class="pcv" data-s="cp${i}" data-a="cq${i}" width="96" height="110" style="filter:${CMOD[i].f||'none'}"></canvas>`:compImg(i)}</span>`}).join('')+(S.fam&&CRS&&CRS['fa_'+S.fam]?`<span class="pet fam" style="left:40%;bottom:8%;transform:scale(1.15);z-index:12"><canvas class="pcv" data-s="fa_${S.fam}" data-a="fw_${S.fam}" width="110" height="96"></canvas></span>`:'')}

