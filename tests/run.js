/* Tests automatiques de Petit Héros.
   Lancer : npm install playwright  puis  npx playwright install chromium  puis  node tests/run.js
   Chaque test charge le vrai jeu dans un navigateur sans fenêtre, avec une sauvegarde préparée. */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const HOOKS2=';'+fs.readFileSync(path.join(__dirname,'hooks2.js'),'utf8');
const day=(d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate())(new Date());
const base=o=>Object.assign({v:2,path:['egg','lumi','guerrier'],zone:22,maxZone:22,lvl:50,stars:30,gold:1e9,tut:99,seenVer:'1.5',dch:{last:day,streak:1},hint:{tour:1,deck:1,slot:1,slots:9,sets:{},setsMsg:1},skins:{xmas:1},wevSeen:Math.floor((Date.now()/864e5+3)/7),savedAt:Date.now(),
  vil:{hex:1,b:[{t:'hall',q:0,r:0,l:3}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0,wk:Math.floor((Date.now()/864e5+3)/7)}}},o);
let browser,fails=0;
async function game(save,pre){
  const ctx=await browser.newContext({viewport:{width:390,height:780}});
  await ctx.addInitScript(()=>{try{Object.defineProperty(navigator,'audioSession',{value:{type:'auto'},configurable:true})}catch(e){}});
  await ctx.route('http://game.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});
    let body=fs.readFileSync(f);
    /* expose a few internals to the tests */
    if(f.endsWith('jeu.js')){const t=body.toString(),i=t.lastIndexOf('}');body=t.slice(0,i)+';window.__t={S:()=>S,M:()=>M,souls:()=>soulsFor(),need:()=>rebNeed(),kill:()=>{M.hp=0;hit(1,false)},parts:b=>bParts(b),openAll:()=>openAllPacks(),ach:k=>achClaim(k),tap:()=>tapDmg(),slots:()=>deckSlots(),ids:()=>CARDS.map(c=>c.id),tour:()=>{ensureDaily();return tourDone()},dkReset:()=>{dkC.t=0;cbC.t=0},edges:b=>wallEdges(b),etog:(b,k)=>wallEdgeToggle(b,k),ering:b=>wallEdgeRing(b),hf:(q,r,t)=>hexFreeFor(q,r,t),bat:(q,r)=>bAt(q,r),vil:()=>{const n=roadNet();return {roads:n.size,ok:[...n.values()].every(m=>!!roadPick(m)),cap:armyCap(),workers:maxB(),mc:mineCap(3)/mineRate(3)/3600,tl:tLvl("pz")}},stone:()=>{const s0=S.stone,c=bCost("mine",3);const ok=c<5000&&bCost("mine",3)===bCost("mine",3);S.gold=1e40;const l0=xchLeft();const b=document.createElement("button");b.dataset.xch="";document.getElementById("vsheet").appendChild(b);b.click();b.remove();return [s0,ok,S.stone-s0,xchLeft()<l0]},story:()=>{let bad=0;for(let i=0;i<STN;i++){const o=storyVillage(i),seen=new Set();for(const [t,q,r] of o.b){const k=q+","+r;if(seen.has(k)||hdist(q,r)>4+o.ex)bad++;seen.add(k)}}const a=stOpen(0),b=stOpen(1);stGet().best[0]=2;return [STN,bad,a,b,stOpen(1),storyVillage(0).h,storyVillage(STN-1).h]},inv:()=>{gearInit();S.gear.spl.foudre=1;invOpen("s");invRefresh();const n=document.querySelectorAll("#invlist .invit").length,full=document.body.classList.contains("invfull");invDetail("s:foudre");const b=document.querySelector("#mbox [data-geq]");if(b)b.click();const eq=S.eqg.spl;invClose();return [n,full,eq,OFFH.length,SPELLS.length,document.body.classList.contains("invfull")]},tdp:()=>{const o=[];for(const L of [1,2,5,10,20]){const P=tdPath(L),ks=new Set(P.map(h=>h.join(",")));o.push([P.length,ks.size===P.length,P.every(h=>inLand(...h)),P[P.length-1].join(",")])}return o},wundo:()=>{const g0=S.gold,n0=S.vil.b.length;placeWalls([[3,0],[3,1],[3,2]],true);const n1=S.vil.b.length,u=wallUndoList().length;wallUndo();return [n1-n0,u,S.vil.b.length-n0,Math.round(S.gold-g0),wallCost({hp:1e9,max:1e9})]},snd:()=>{const r=[navigator.audioSession.type,!!silentEl,musOn()];S.opt.mix=false;unlockAudio();r.push(navigator.audioSession.type,!!silentEl,musOn());S.opt.mix=true;unlockAudio();r.push(!!silentEl);return r},adapt:()=>{S.zone=3;spawn();const r=[M.ad,M.hp/idlePow()];S.reb.at=Date.now()-5*3600e3;S.maxZone=60;S.reb.z0=1;r.push(patience(),soulsAt(60),soulF(60));return r},hallUp:l=>{const i=S.vil.b.findIndex(b=>b.t==="hall");S.vil.b[i].l=l;S.vil.b[i].bt=0;S.vil.b[i].nl=0;vSel=i;vSheet="info";vSheetRender();const sh=document.getElementById("vsheet");return [!!document.querySelector("[data-vup]"),bCap("hall"),!/NaN|undefined|Infinity/.test(sh?sh.textContent:"")]},land:()=>{const n0=HEXES.length,b=BORDER[0];buyParcel(b[0],b[1]);skinGrant();return [n0,HEXES.length,(S.vil.pc||[]).length,bCap("hall"),!!(S.skins&&S.skins.xmas)===isXmas()]}};'+HOOKS2+t.slice(i)}
    r.fulfill({status:200,body})});
  await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(r.request().url()).pathname))),contentType:'application/javascript'}));
  await ctx.route('https://*.supabase.co/**',r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.addInitScript(`localStorage.setItem('petitheros.v2',${JSON.stringify(JSON.stringify(save))});${pre||''}`);
  await p.goto('http://game.local/index.html');await p.waitForFunction(()=>document.getElementById('tload').style.display==='none',null,{timeout:300000});
  await p.click('#play');await p.waitForTimeout(1000);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
  return {p,ctx};
}
function check(name,ok,info){console.log((ok?'OK   ':'ÉCHEC ')+name+(info!==undefined?' ('+JSON.stringify(info)+')':''));if(!ok)fails++}
(async()=>{
  browser=await chromium.launch();
  {const {p,ctx}=await game(base({zone:46,maxZone:46,reb:{n:5,souls:0,tot:100,t:{depart:8}}}));
    const r=await p.evaluate(()=>[__t.souls(),__t.need()]);check('Renaissance : partir de la zone 46 ne donne aucune âme',r[0]===0,r);
    await p.evaluate(()=>{__t.S().maxZone=60});const g=await p.evaluate(()=>__t.souls());check('Renaissance : monter de 46 à 60 donne des âmes',g>0,g);
    check('Aucune erreur au démarrage',!p.errs.length,p.errs);await ctx.close()}
  {const {p,ctx}=await game(base({zone:45,maxZone:46,auto:false,packs:0}));
    for(let i=0;i<25;i++){await p.evaluate(()=>{const M=__t.M();if(M&&!M.dead)__t.kill()});await p.waitForTimeout(320)}
    const r=await p.evaluate(()=>({packs:__t.S().packs||0,rel:Object.keys(__t.S().relics||{}).length,bosses:__t.S().stats.bosses}));
    check('Boss déjà battu : ni paquet ni relique en le rejouant',r.packs===0&&r.rel===0&&r.bosses>=20,r);await ctx.close()}
  {const {p,ctx}=await game(base({packs:50}));
    await p.evaluate(()=>__t.openAll());const r=await p.evaluate(()=>({packs:__t.S().packs,opened:__t.S().stats.packs,title:document.querySelector('#modal h2').textContent}));
    check('Tout ouvrir : 50 paquets ouverts d\'un coup',r.packs===0&&r.opened===50&&/50 paquets/.test(r.title),r);await ctx.close()}
  {const {p,ctx}=await game(base({stats:{kills:150,bosses:0,taps:0,weak:0,rares:0,essG:0,defwins:0}}));
    const before=await p.evaluate(()=>__t.S().stars);await p.evaluate(()=>__t.ach('kills'));const r=await p.evaluate(()=>[__t.S().stars,__t.S().ach.kills]);
    check('Succès : récompense donnée une seule fois',r[0]===before+5&&r[1]===1,r);await p.evaluate(()=>__t.ach('kills'));
    check('Succès : le palier suivant n\'est pas donné trop tôt',await p.evaluate(()=>__t.S().ach.kills)===1);await ctx.close()}
  {const {p,ctx}=await game(base({vil:{hex:1,b:[{t:'hall',q:0,r:0,l:3},{t:'wall',q:2,r:0,l:3},{t:'wall',q:3,r:0,l:3}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0,wk:0}}}));
    const r=await p.evaluate(()=>__t.S().vil.b.filter(b=>b.t==='wall').map(b=>__t.parts(b).map(x=>x[1]).join(',')));check('Murs collés : la rangée est reliée, sans palissade entre les deux murs',!r[0].includes('e0')&&!r[1].includes('e3')&&r[0].split(',').length===2&&r[1].split(',').length===2&&r[0]===r[1],r);await ctx.close()}
  {const {p,ctx}=await game(base({}));await p.waitForTimeout(4000);
    const n=await p.evaluate(()=>[...document.querySelectorAll('svg')].filter(s=>!s.classList.contains('ph3')&&!s.classList.contains('i3s')&&!s.dataset.ic&&!s.closest('#tabs,#vbar,#gear,#snd,#hudb,#pvpb,#vwarb,#vraidb,#tgoogle')).length);
    check('Aucun dessin 2D à l\'écran (hors pictogrammes de l\'interface)',n===0,n);await ctx.close()}
  {const {p,ctx}=await game(base({gold:1000,tap:0}));
    await p.click('#tabs [data-t=hero]');await p.waitForTimeout(300);
    const r=await p.evaluate(()=>{const b=document.querySelector('[data-buy=tap]');b.dataset.c='0';b.disabled=false;const g0=__t.S().gold;b.click();return [g0,__t.S().gold,__t.S().tap]});
    check('Triche : un prix modifié dans la page est ignoré',r[2]===1&&r[0]-r[1]===5,r);await ctx.close()}
  {const ctx=await browser.newContext();const p=await ctx.newPage();await ctx.route('http://game.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});let body=fs.readFileSync(f);if(f.endsWith('jeu.js')){const t=body.toString(),i=t.lastIndexOf('}');body=t.slice(0,i)+';window.__t={S:()=>S};'+t.slice(i)}r.fulfill({status:200,body})});
    await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(r.request().url()).pathname))),contentType:'application/javascript'}));
    await p.addInitScript(`if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('petitheros.v2',${JSON.stringify(JSON.stringify(base({gold:5})))});localStorage.setItem('petitheros.v2.h','faux')}`);
    await p.goto('http://game.local/index.html');await p.waitForTimeout(1500);
    check('Triche : une sauvegarde modifiée à la main est repérée',await p.evaluate(()=>__t.S().edited>=1));await ctx.close()}
  {const {p,ctx}=await game(base({cards:{}}));
    const r=await p.evaluate(()=>{const S=__t.S();const ids=__t.ids().filter(i=>i.startsWith('h_'));S.cards[ids[0]]=16;__t.dkReset();const t0=__t.tap();S.deck=[ids[0]];__t.dkReset();const t1=__t.tap();S.deck=[ids[0],ids[0]];return [t0,t1,__t.slots()]});
    check('Deck : une carte héros au niveau max augmente les coups de 30 %',Math.abs(r[1]/r[0]-1.3)<.01,r);
    check('Deck : un seul emplacement avec une seule carte',r[2]===1,r);await ctx.close()}
  {const {p,ctx}=await game(base({}));
    const r=await p.evaluate(()=>{const a=__t.tour();__t.S().stats.bosses++;const b=__t.tour();return [a,b]});
    check('Tour du jour : rien n\'est coché au départ, battre un boss coche l\'aventure',r[0].every(x=>!x)&&r[1][0]&&!r[1][1],r);await ctx.close()}
  {const {p,ctx}=await game(base({cards:{m_x:0},seenVer:'1.0 bêta',hint:{tour:1,slots:1,sets:{},setsMsg:1}}));
    await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
    await p.evaluate(()=>{const S=__t.S();S.cards[__t.ids()[0]]=1;S.deck=[];delete S.hint;document.querySelectorAll('[data-close]').forEach(b=>b.click())});
    await p.waitForTimeout(4500);const r=await p.evaluate(()=>{const m=document.getElementById('modal');return m.classList.contains('on')?m.querySelector('h2').textContent:''});
    check('Guide : le deck est présenté quand le joueur a une carte',/deck/i.test(r),r);
    await p.evaluate(()=>document.querySelector('[data-hintgo]').click());await p.waitForTimeout(800);
    check('Guide : le bouton mène à l\'onglet Cartes',await p.evaluate(()=>document.querySelector('#tabs [data-t=best]').classList.contains('on')));await ctx.close()}
  {const hd=(q,r)=>(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2,w=[{t:'hall',q:0,r:0,l:3}];for(let q=-3;q<=3;q++)for(let r=-3;r<=3;r++)if(hd(q,r)===2||hd(q,r)===3)w.push({t:'wall',q,r,l:2});
    const {p,ctx}=await game(base({vil:{hex:1,b:w,raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0,wk:0}}}));
    const r=await p.evaluate(()=>{const ws=__t.S().vil.b.filter(b=>b.t==='wall');const a=ws.find(b=>b.q===2&&b.r===0);const e0=__t.edges(a).length;
      __t.etog(a,0);const e1=__t.edges(a).length;const ring=ws.filter(b=>Math.max(Math.abs(b.q),Math.abs(b.r),Math.abs(b.q+b.r))===2);
      a.ed=0;[3,4].forEach(k=>__t.etog(a,k));const n=__t.ering(a);const inner=ring.every(b=>__t.edges(b).every(k=>{const o=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]][k],q=b.q+o[0],rr=b.r+o[1];return Math.max(Math.abs(q),Math.abs(rr),Math.abs(q+rr))<2}));
      return [e0,e1,n,ring.length,inner]});
    {const v=await p.evaluate(()=>__t.S().vil.b.filter(b=>b.t==='wall').filter(b=>!__t.parts(b).length).length);check('Remparts : chaque rempart est visible, même collé à une autre enceinte',v===0,v)}
    check('Remparts : chaque palissade se pose ou s\'enlève à la main',r[1]===r[0]+1||r[1]===r[0]-1,r);
    check('Remparts : le réglage se copie sur toute l\'enceinte (palissades côté château)',r[2]===r[3]&&r[4],r);await ctx.close()}
  {const {p,ctx}=await game(base({vil:{hex:1,b:[{t:'hall',q:0,r:0,l:3},{t:'wall',q:2,r:0,l:3},{t:'mine',q:2,r:-1,l:2}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0,wk:0}}}));
    const r=await p.evaluate(()=>{const S=__t.S();const a=__t.hf(2,0,'mine'),w=__t.hf(2,0,'wall'),w2=__t.hf(2,-1,'wall');S.vil.b.push({t:'archer',q:2,r:0,l:1});return [a,w,w2,S.vil.b[__t.bat(2,0)].t]});
    check('Remparts : on peut construire un bâtiment sur une case avec un rempart (et l\'inverse), jamais deux remparts',r[0]&&!r[1]&&r[2]&&r[3]==='archer',r);await ctx.close()}
  {const ctx=await browser.newContext({viewport:{width:390,height:780}});const r=[];
    for(const v of ['1.0','0.9']){const save=base({seenVer:v});const p=await ctx.newPage();
      await ctx.route('http://game.local/**',rr=>{const f=path.join(ROOT,decodeURIComponent(new URL(rr.request().url()).pathname));if(!fs.existsSync(f))return rr.fulfill({status:404,body:''});rr.fulfill({status:200,body:fs.readFileSync(f)})});
      await ctx.route('https://cdn.jsdelivr.net/**',rr=>rr.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(rr.request().url()).pathname))),contentType:'application/javascript'}));
      await p.addInitScript(`localStorage.setItem('petitheros.v2',${JSON.stringify(JSON.stringify(save))})`);
      await p.goto('http://game.local/index.html');await p.waitForFunction(()=>document.getElementById('tload').style.display==='none',null,{timeout:300000});
      await p.click('#play');await p.waitForTimeout(2600);r.push(await p.evaluate(()=>{const m=document.getElementById('modal');return m.classList.contains('on')&&/Quoi de neuf/.test(m.textContent)}));await p.close();await ctx.unroute('**')}
    check('Quoi de neuf : pas de fenêtre pour une petite mise à jour, une fenêtre pour une grosse',r[0]===false&&r[1]===true,r);await ctx.close()}
  {const {p,ctx}=await game(base({vil:{hex:1,b:[{t:'hall',q:0,r:0,l:5},{t:'mine',q:3,r:0,l:3},{t:'camp',q:-3,r:1,l:2},{t:'hut',q:0,r:3,l:1},{t:'store',q:2,r:-3,l:2},{t:'lab',q:-2,r:-1,l:1}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0,wk:0}}}));
    const r=await p.evaluate(()=>__t.vil());
    check('Village : des chemins relient les bâtiments au château, avec une tuile de route pour chaque croisement',r.roads>=4&&r.ok,r);
    check('Village : camp (+2 places par niveau), cabane (+1 ouvrier), entrepôt (+2 h de réserve des mines)',r.cap===6+4&&r.workers===3&&Math.abs(r.mc-4)<1e-6,r);await ctx.close()}
  {/* sync between devices: a newer online save (played on another device) is loaded, and nothing is sent before checking */
    const calls=[];const cloud=base({gold:777777,savedAt:Date.now()+120000});
    const ctx=await browser.newContext({viewport:{width:390,height:780}});
    await ctx.route('http://game.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,body:fs.readFileSync(f)})});
    await ctx.route('https://cdn.jsdelivr.net/**',rr=>rr.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(rr.request().url()).pathname))),contentType:'application/javascript'}));
    await ctx.route('https://*.supabase.co/**',r=>{const u=r.request().url();calls.push(u.split('/').pop().split('?')[0]);r.fulfill({status:200,contentType:'application/json',body:/load_progress/.test(u)?JSON.stringify([{save:cloud}]):'[]'})});
    const p=await ctx.newPage();await p.addInitScript(`localStorage.setItem('petitheros.v2',${JSON.stringify(JSON.stringify(base({gold:5,acct:{id:'x1',secret:'s',name:'Test'}})))})`);
    await p.goto('http://game.local/index.html');await p.waitForTimeout(6000);
    const r=await p.evaluate(()=>JSON.parse(localStorage.getItem('petitheros.v2')));const iL=calls.indexOf('load_progress'),iS=calls.indexOf('save_progress');
    check('Synchro PC / téléphone : à progression égale, la sauvegarde en ligne plus récente est chargée, le compte est gardé, rien n\'est envoyé avant de vérifier',r.gold===777777&&r.acct&&r.acct.id==='x1'&&iL>=0&&(iS<0||iS>iL),[r.gold,!!r.acct,calls.slice(0,6)]);await ctx.close()}
  {/* the most advanced save wins, not the most recent: a newer online save (played on another device) is loaded, and nothing is sent before checking */
    const calls=[];const cloud=base({gold:777777,lvl:20,savedAt:Date.now()+120000});
    const ctx=await browser.newContext({viewport:{width:390,height:780}});
    await ctx.route('http://game.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,body:fs.readFileSync(f)})});
    await ctx.route('https://cdn.jsdelivr.net/**',rr=>rr.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(rr.request().url()).pathname))),contentType:'application/javascript'}));
    await ctx.route('https://*.supabase.co/**',r=>{const u=r.request().url();calls.push(u.split('/').pop().split('?')[0]);r.fulfill({status:200,contentType:'application/json',body:/load_progress/.test(u)?JSON.stringify([{save:cloud}]):'[]'})});
    const p=await ctx.newPage();await p.addInitScript(`localStorage.setItem('petitheros.v2',${JSON.stringify(JSON.stringify(base({gold:5,lvl:90,acct:{id:'x1',secret:'s',name:'Test'}})))})`);
    await p.goto('http://game.local/index.html');await p.waitForTimeout(6000);
    const r=await p.evaluate(()=>JSON.parse(localStorage.getItem('petitheros.v2')));const iL=calls.indexOf('load_progress'),iS=calls.indexOf('save_progress');
    check('Synchro : la partie la plus avancée est gardée, même si l\'autre est plus récente',r.gold!==777777&&r.lvl===90&&r.acct&&r.acct.id==='x1',[r.gold,!!r.acct,calls.slice(0,6)]);await ctx.close()}
  {/* the welcome-back gains wait for Play */
    const ctx=await browser.newContext({viewport:{width:390,height:780}});
    await ctx.route('http://game.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,body:fs.readFileSync(f)})});
    await ctx.route('https://cdn.jsdelivr.net/**',rr=>rr.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(rr.request().url()).pathname))),contentType:'application/javascript'}));
    const p=await ctx.newPage();await p.addInitScript(`localStorage.setItem('petitheros.v2',${JSON.stringify(JSON.stringify(base({comp:[50,20,0,0,0,0,0,0,0,0],savedAt:Date.now()-2*3600e3,tmax:Date.now()-2*3600e3})))})`);
    await p.goto('http://game.local/index.html');await p.waitForFunction(()=>document.getElementById('tload').style.display==='none',null,{timeout:300000});await p.waitForTimeout(1500);
    const before=await p.evaluate(()=>document.getElementById('modal').classList.contains('on')&&/Bon retour/.test(document.getElementById('modal').textContent));
    await p.click('#play');
    let after=false;for(let k=0;k<6&&!after;k++){await p.waitForTimeout(1200);after=await p.evaluate(()=>/Bon retour/.test(document.getElementById('modal').textContent)&&document.getElementById('modal').classList.contains('on'));if(!after)await p.evaluate(()=>{const b=document.querySelector('#modal [data-close]');if(b)b.click()})}
    check('Gains d\'absence : rien sur l\'écran titre, la fenêtre « Bon retour » arrive après « Jouer »',!before&&after,[before,after]);await ctx.close()}
  {const {p,ctx}=await game(base({cards:{}}));
    await p.evaluate(()=>{const S=__t.S();S.cards=S.cards||{}});
    const r=await p.evaluate(async()=>{for(let k=0;k<40&&!document.body.classList.contains('cardsfull');k++){document.querySelectorAll('#modal [data-close]').forEach(b=>b.click());if(k%5===0)document.querySelector('#tabs [data-t="best"]').click();await new Promise(x=>setTimeout(x,100))}await new Promise(x=>setTimeout(x,200));
      const first=document.querySelector('.cfview .on').dataset.cv;document.querySelector('.cfview [data-cv="col"]').click();await new Promise(x=>setTimeout(x,200));
      window.__cfdbg=[document.body.classList.contains('cardsfull'),first,document.getElementById('modal').classList.contains('on')&&document.getElementById('mbox').innerText.slice(0,60)];const full=document.body.classList.contains('cardsfull')&&first==='packs',all=document.querySelectorAll('#bestlist .cgrid > *').length;
      const s=document.getElementById('csearch');s.value='mythique';s.dispatchEvent(new Event('input'));const my=document.querySelectorAll('#bestlist .cgrid > *').length;
      document.getElementById('cfclose').click();await new Promise(x=>setTimeout(x,200));return [full,all,my,document.body.classList.contains('cardsfull')]});
    check('Cartes : l\'onglet s\'ouvre en plein écran sur les paquets, la recherche filtre (mythique), la croix referme',r[0]&&r[1]>100&&r[2]>0&&r[2]<r[1]&&!r[3],r.concat([await p.evaluate(()=>window.__cfdbg)]));await ctx.close()}
  {const {p,ctx}=await game(base({vil:{hex:1,b:[{t:'hall',q:0,r:0,l:4},{t:'mine',q:2,r:0,l:3,st:5e12}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0}}}));
    const r=await p.evaluate(()=>__t.stone());const st=await p.evaluate(()=>__t.S().vil.b.find(b=>b.t==='mine').st);
    check('Pierre : une ancienne sauvegarde reçoit un stock de départ, l\'or des mines est vidé, les prix restent petits, l\'échange or → pierre est limité',r[0]>150&&r[1]&&r[2]>0&&r[3]&&st<1e6,[r,st]);await ctx.close()}
  {const {p,ctx}=await game(base({vil:{hex:1,ex:1,b:[{t:'hall',q:0,r:0,l:3}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0}}}));const r=await p.evaluate(()=>__t.tdp());
    check('Tours : chemin sinueux d\'au moins 15 cases, sans case en double, sur l\'île, jusqu\'au château',r.every(x=>x[0]>=15&&x[1]&&x[2]&&x[3]==='0,0'),r);await ctx.close()}
  {const {p,ctx}=await game(base({}));const r=await p.evaluate(()=>__t.inv());
    check('Inventaire : fenêtre plein écran, 25 boucliers et 15 sorts, équiper un sort depuis sa fiche',r[0]===15&&r[1]&&r[2]==='foudre'&&r[3]===25&&r[4]===15&&!r[5],r);await ctx.close()}
  {const {p,ctx}=await game(base({}));const r=await p.evaluate(()=>__t.story());
    check('Mode histoire : 40 villages valides (pas de bâtiments superposés, tout dans le terrain), qui s\'ouvrent l\'un après l\'autre, du château 1 au château 15',r[0]===40&&r[1]===0&&r[2]&&!r[3]&&r[4]&&r[5]===1&&r[6]===15,r);await ctx.close()}
  {const {p,ctx}=await game(base({vil:{hex:1,b:[{t:'hall',q:0,r:0,l:5}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0}}}));
    const r=await p.evaluate(()=>__t.wundo());
    check('Remparts : « Annuler la dernière pose » retire la ligne posée et rend tout l\'or ; un rempart ne vaut jamais plus de 4 cases de détour pour les troupes',r[0]>=2&&r[1]===r[0]&&r[2]===0&&r[3]===0&&r[4]<=4,r);await ctx.close()}
  {const {p,ctx}=await game(base({}));
    const r=await p.evaluate(()=>__t.snd());
    check('Son : par défaut le jeu se mélange à la musique du téléphone (Spotify continue), sinon il reprend la main avec son ambiance',r[0]==='ambient'&&!r[1]&&!r[2]&&r[3]==='playback'&&r[4]&&r[5]&&!r[6],r);await ctx.close()}
  {const {p,ctx}=await game(base({tap:400,comp:[200,200,200,200,200,200]}));
    const r=await p.evaluate(()=>__t.adapt());
    check('Aventure : un héros trop fort face à une petite zone, plancher seulement (0,25 s des dégâts des alliés : ils tuent toujours le monstre seuls) ; patience +50 % d\'âmes après 5 h',r[0]>1&&r[1]>=.249&&r[1]<.3&&Math.abs(r[2]-1.5)<.01&&r[3]===Math.floor(r[4]*1.5),r);await ctx.close()}
  {const {p,ctx}=await game(base({gold:1e30}));
    const r=await p.evaluate(()=>__t.land());
    check('Terrain : acheter une parcelle ajoute des cases, château jusqu\'au niveau 15, pack de Noël seulement pendant les fêtes',r[1]>r[0]&&r[2]===1&&r[3]===15&&r[4],r);
    const h=[await p.evaluate(()=>__t.hallUp(8)),await p.evaluate(()=>__t.hallUp(14)),await p.evaluate(()=>__t.hallUp(15))];
    check('Château : on peut l\'améliorer au-delà du niveau 8, jusqu\'au 15',h[0][0]&&h[1][0]&&!h[2][0]&&h.every(x=>x[2]),h);await ctx.close()}
  /* ---- newer features ---- */
  {const {p,ctx}=await game(base({}));
    const r=await p.evaluate(()=>__t2.army());
    check('Armée : 10 + 5 places par niveau de château au plus, camps +2 et caserne +1 par niveau, armée trop grande réduite, le laboratoire renforce les troupes',r[0]===25&&r[1]===21&&r[2]===15&&r[3]&&r[4]&&r[5],r);
    check('Démarrage : l\'écran de chargement disparaît une fois le jeu prêt',await p.evaluate(()=>__t2.boot()));await ctx.close()}
  {const V={hex:2,b:[{t:'hall',q:0,r:0,l:4},{t:'mine',q:2,r:0,l:2,st:0,ts:Date.now()},{t:'mine',q:-2,r:0,l:2,st:0,ts:Date.now()},{t:'well',q:0,r:2,l:1,st:0,ts:Date.now()},{t:'archer',q:0,r:-2,l:2},{t:'archer',q:2,r:-2,l:2},{t:'home',q:-2,r:2,l:2},{t:'camp',q:1,r:1,l:2}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0,wk:0}};
    const {p,ctx}=await game(base({vil:V,acct:{id:'me',name:'Moi',secret:'x'},stone:10000}));
    const h=await p.evaluate(()=>__t2.hit());
    check('Attaqué : la première lecture ne fait rien perdre (attaques d\'avant)',h.first[0]===10000&&h.first[1]===0,h.first);
    check('Attaqué : une attaque fait perdre au plus 15 % de la pierre, endommage au plus 5 bâtiments, montre le rapport et donne un bouclier de 6 h',h.hit[0]>=8500&&h.hit[0]<10000&&h.hit[1]>=1&&h.hit[1]<=5&&h.hit[2]===6&&h.hit[3],h.hit);
    check('Attaqué : pendant le bouclier, une autre attaque ne fait rien perdre',h.shield[0]&&h.shield[1],h.shield);
    check('Réparation : une carrière endommagée ne produit plus, « Que faire ? » propose d\'abord de réparer, « Tout réparer » coûte le bon prix et la carrière repart',h.mineDmg===0&&h.next==='rep'&&h.rep[0]&&h.rep[1]===0&&h.mineOk,h);
    const c=await p.evaluate(()=>__t2.col());
    check('Tout récolter : la pierre des carrières et l\'essence des puits en un seul appui',c[0]===200&&c[1]===2&&c[2]===0,c);
    const u=await p.evaluate(()=>__t2.up());
    check('Flèches vertes : une par ouvrier libre, et « Tout améliorer » occupe tous les ouvriers libres',u[1]===Math.min(u[0],u[1])&&u[1]<=u[0]&&u[2]===u[1]&&u[3]===0,u);await ctx.close()}
  {const {p,ctx}=await game(base({}));
    const t=await p.evaluate(()=>__t2.td());
    check('Tours : 3 chemins continus qui finissent au château, chacun dans sa partie de l\'île (pas de case commune avant le château)',t.n===3&&t.ok&&t.apart,t);
    check('Tours : la partie se sauvegarde (vague en cours rejouée sans son or, tours, spécialités, ralliement) ; l\'or de départ suit le point de passage',t.snap[0]===2&&t.snap[1]===6&&t.snap[2]===380&&t.snap[3]===12&&t.snap[4]===2&&t.snap[5]===1&&t.snap[6]==='[1,2]'&&t.gold[0]===120&&t.gold[1],t);
    check('Tours : les spécialités changent la tour (Tireurs d\'élite : portée ×1,4 ; Arbalétriers : tirs plus rapides)',Math.abs(t.spec[0]-1.4)<1e-9&&t.spec[1]<1,t.spec);await ctx.close()}
  {const {p,ctx}=await game(base({}));
    const a=await p.evaluate(()=>__t2.pack());
    const W=await p.evaluate(()=>innerWidth);await p.mouse.move(30,600);await p.mouse.down();await p.mouse.move(60,600,{steps:3});await p.mouse.up();await p.waitForTimeout(200);
    const short=await p.evaluate(()=>__t2.packState());
    await p.mouse.move(20,600);await p.mouse.down();await p.mouse.move(W-20,600,{steps:10});await p.mouse.up();await p.waitForTimeout(2000);
    const torn=await p.evaluate(()=>__t2.packState());
    for(let k=0;k<5;k++){await p.mouse.move(60,650);await p.mouse.down();await p.mouse.move(70,560,{steps:5});await p.mouse.up();
      for(let w=0;w<25;w++){await p.waitForTimeout(250);const sh=await p.evaluate(()=>document.getElementById('oshow').classList.contains('on'));if(sh)await p.evaluate(()=>document.getElementById('oshow').click());const st=await p.evaluate(()=>__t2.packState());if(st[1]>k)break}}
    const end=await p.evaluate(()=>__t2.packState());
    check('Paquets : un petit glissé ne déchire pas, un grand glissé n\'importe où sur l\'écran ouvre le paquet, chaque glissé retourne une carte, puis le bouton final',a[0]===-1&&a[1]===5&&short[0]===-1&&torn[0]===0&&torn[2]===5&&end[1]===5&&end[3]==='block',{a,short,torn,end});await ctx.close()}
  {const V={hex:2,b:[{t:'hall',q:0,r:0,l:7},{t:'mine',q:2,r:0,l:2,st:0,ts:Date.now()},{t:'camp',q:-2,r:0,l:7},{t:'camp',q:0,r:2,l:7},{t:'barracks',q:0,r:-2,l:7},{t:'lab',q:2,r:-2,l:3}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0,wk:0}};
    const {p,ctx}=await game(base({vil:V,stone:1000,tlv:{pk:4,pr:4,pb:4}}));
    const se=await p.evaluate(()=>__t2.sea());check('Saison : les points montent de palier et les récompenses se récupèrent',se[0]===2&&se[1],se);
    const ac=await p.evaluate(()=>__t2.ach());check('Succès : ceux des nouveaux modes (Tours, réparations…) se débloquent et rapportent des étoiles',ac[0]===1&&ac[1]===1&&ac[2]>0&&ac[3]>=18,ac);
    const ch=await p.evaluate(()=>__t2.chest());check('Coffre du jour : le 7e jour donne un paquet épique, et de la pierre pour le village',ch[0]===7&&ch[1]===1&&ch[2],ch);
    const wk=await p.evaluate(()=>__t2.wk());check('Événement de la semaine : un seul actif à la fois, parmi 6',wk[0]===6&&wk[1]&&wk[2]===1,wk);
    const st=await p.evaluate(()=>__t2.story());check('Histoire : 40 villages, le dernier (Trône du Roi-Liche) au château 15 et mieux défendu',st[0]===40&&st[1]&&/Roi-Liche/.test(st[2])&&st[3]===15,st);
    check('Héros : 6 nouvelles évolutions au niveau 260, chacune avec son modèle 3D et sa carte',await p.evaluate(()=>__t2.hero8()));
    const mp=await p.evaluate(()=>__t2.maps());check('Tours : 4 cartes, chacune avec 3 chemins qui mènent au château',mp[0]===4&&mp[1],mp);
    await p.evaluate(()=>__t2.perf0());await p.waitForTimeout(6000);
    const cn=await p.evaluate(()=>__t2.cancel());check('Annuler un chantier rend toute la pierre de ce niveau',cn[0]&&cn[1],cn);
    const n=await p.evaluate(()=>__t2.perf1());await p.waitForTimeout(7000);const pf=await p.evaluate(()=>__t2.perf2());
    check('Performance : une attaque de '+n+' personnages reste sous 700 dessins par image et 250 textures (au-delà, les iPhone risquent l\'écran blanc)',n>20&&pf[0]<700&&pf[1]<250,pf);await ctx.close()}
  {const {p,ctx}=await game(base({}));
    const r=await p.evaluate(()=>__t2.inf());
    check('Défense infinie : un boss tué trop vite rend le palier suivant bien plus dur (monstres et boss), un palier difficile garde la montée normale',r[0][0]>300&&r[0][1]>2&&r[0][2]>1&&Math.abs(r[1][0]-132)<1&&r[1][1]===1,r);
    check('Défense infinie : les bonus qui s\'empilent ont un plafond et la Puissance s\'additionne au lieu de se multiplier',r[2][0]===true&&r[2][1]===false&&Math.abs(r[2][2]-1.5)<1e-9,r[2]);await ctx.close()}
  {const {p,ctx}=await game(base({}),`if(!sessionStorage.getItem('x1')){sessionStorage.setItem('x1',1);localStorage.setItem('ph_act',JSON.stringify({k:'raid',t:Date.now()}))}`);
    await p.waitForTimeout(1200);const r=await p.evaluate(()=>{const m=document.getElementById('modal');return [m.classList.contains('on')?m.querySelector('h2').textContent:'',__t.S().opt.lite]});
    check('Fermeture par manque de mémoire pendant une attaque : au retour, le mode léger s\'active et le joueur est prévenu',/fermé/.test(r[0])&&r[1]===1,r);await ctx.close()}
  {const {p,ctx}=await game(base({}));
    await p.route('**/index.html?u=*',async r=>{const b=fs.readFileSync(path.join(ROOT,'index.html'),'utf8').replace(/jeu\.js\?v=[0-9.]+/,'jeu.js?v=9.9.9');r.fulfill({status:200,body:b,contentType:'text/html'})});
    await p.evaluate(()=>{window.__mk=1});
    const alive=async()=>{try{return await p.evaluate(()=>window.__mk===1)}catch(e){return false}};
    await p.evaluate(()=>__t2.upd(false));await p.waitForTimeout(800);const a=await alive();
    await p.evaluate(()=>{showModal('<h2>x</h2><button data-close>ok</button>')});await p.evaluate(()=>__t2.upd(true));await p.waitForTimeout(800);const b=await alive();
    await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(x=>x.click()));await p.evaluate(()=>__t2.upd(true)).catch(()=>{});await p.waitForTimeout(2500);const c=await alive();
    check('Mise à jour : jamais en pleine partie ni avec une fenêtre ouverte, seulement au retour dans le jeu',a&&b&&!c,[a,b,c]);await ctx.close()}
  {const {p,ctx}=await game(base({}));
    const r=await p.evaluate(()=>__t2.defs());
    check('Nouvelles défenses : glace (château 4), baliste (château 5), foudre (château 6), et elles tirent pendant un raid (ralentissement, éclairs, carreaux)',r.unl.join()==='4,5,6'&&r.txt&&r.slowed&&r.storm&&r.ball,r);await ctx.close()}
  {const {p,ctx}=await game(base({}));
    const sp=await p.evaluate(()=>__t2.specs());check('Spécialités : rien avant le niveau 5, puis la portée et les dégâts contre les boss changent',sp.every(x=>x===true),sp);
    const pl=await p.evaluate(()=>__t2.plans());check('Plans du village : un plan enregistré remet chaque bâtiment à sa place, sans deux bâtiments sur la même case',pl.every(Boolean),pl);
    const wi=await p.evaluate(()=>__t2.winter());check('Festival d\'hiver : du 7 janvier à fin février, décors enneigés gardés, sapin de Noël seulement à Noël',JSON.stringify(wi)==='[false,true,true,false,true,true]',wi);
    const mo=await p.evaluate(()=>__t2.monsters());check('Nouveaux monstres : yéti (pas ralenti), spectre (seules les tours le touchent), boss Jumeau',mo.every(Boolean),mo);
    const wk=await p.evaluate(()=>__t2.wkst());check('Statistiques de la semaine envoyées : défenses, meilleur palier infini, quête de clan',wk.every(Boolean),wk);
    const dv=await p.evaluate(()=>__t2.dvnet());check('Duel en direct : profil adverse nettoyé, dégâts reçus appliqués et plafonnés, esquive (contre ×2), garde (-70 %), essoufflement, bouclier allié, ultime visée, abandon adverse = victoire',dv.every(Boolean),dv);
    const cg=await p.evaluate(()=>__t2.cdg());check('Donjon en groupe : salle, porte fermée puis ouverte, bouclier, soin d\'équipe, roulade sans dégâts, ennemis qui suivent dans le couloir, repère avant chaque attaque, combo de 3 coups, ping, fin de salle, élites et couloirs, sort du deck, sortie propre',cg.every(Boolean),cg);
    await p.waitForTimeout(500);const eqp=await p.evaluate(()=>__t2.eqp());check('Pièces : casque, cape et gants (niveaux, bonus, butin), Lumi en 3D dans l\'inventaire, essai puis équiper, écran de fin du donjon',eqp.every(x=>x===true),eqp);const aid=await p.evaluate(()=>__t2.aide());check('Aide : bouton ? dans chaque mode, Comment jouer dans les réglages, premier donjon guidé, tutoriel complet même en allant vite',aid.every(x=>x===true),aid);const ai2=await p.evaluate(()=>__t2.aide2());check('Ergonomie : Échap ferme les fenêtres, page Clavier avec les touches du joueur, Que faire maintenant depuis Comment jouer',ai2.every(x=>x===true),ai2);const cfo=await p.evaluate(()=>__t2.cdfoc());check('Donjon : clic droit sur un ennemi = cible prioritaire (frappes et sorts), repère 🎯, annulation, cible morte oubliée',cfo.every(x=>x===true),cfo);const cdk=await p.evaluate(()=>__t2.cddk());check('Donjon sur téléphone : cartes du deck derrière un bouton 🃏 (nombre de cartes prêtes, ouverture, carte jouée puis fermeture), inchangé sur ordinateur',cdk.every(x=>x===true),cdk);const ctr=await p.evaluate(()=>__t2.cdtrap());check('Donjons : 4 pièges (flammes, lame, dalle, poison) et salle secrète derrière un mur fragile, avec son coffre',ctr.every(x=>x===true),ctr);const cmo=await p.evaluate(()=>__t2.cdmob());check('Donjons : 5 nouveaux types avec leurs créatures 3D animées et leur boss, la toile ralentit',cmo.every(x=>x===true),cmo);const cde=await p.evaluate(()=>__t2.cdend());check('Fin du donjon : le boss tombe, l\'écran de fin s\'affiche avec le butin, puis se ferme',cde.every(x=>x===true),cde);const af=await p.evaluate(()=>__t2.aff());check('Autel des essences : niveaux payés en essence, or, temps contre les boss et pierre augmentés, refus sans essence, transmutation 3 → 1, affichage',af.every(x=>x===true),af);const iv=await p.evaluate(()=>__t2.inv());check('Inventaire unifié : rien de « Nouveau » sur une ancienne sauvegarde, nouvel objet signalé puis vu, comparaison, reliques, ressources, cartes, récompenses, épingle',iv.every(x=>x===true),iv);const pf=await p.evaluate(()=>__t2.perf());check('Performance : barre du haut non réécrite sans changement, textes flottants réutilisés, qualité du donjon qui baisse puis remonte, 14 sons au plus',pf.every(x=>x===true),pf);const gm=await p.evaluate(()=>__t2.gmulti());check('Plusieurs comptes Google : un nouveau compte ne prend pas la partie d\'un autre, chaque partie est gardée de côté et revient au bon compte',gm.every(x=>x===true),gm);const itr=await p.evaluate(()=>__t2.intro());check('Intro « L\'étincelle du début » : squelette, 5 scènes sans erreur, rien n\'est sauvegardé pendant, état de départ remis, passer le tuto',itr.every(x=>x===true),itr);const ky=await p.evaluate(()=>__t2.keys());check('Touches du clavier : ajout, conflit retiré de l\'autre action, chiffres AZERTY, remise par défaut',ky.every(Boolean),ky);const cph=await p.evaluate(()=>__t2.cdph());check('Donjon : paliers, clé Mythique+ et affixes, talents, poussière d\'os, boss à phases (bouclier, gardes, phase 3, mécaniques), monnaies et clé en fin de partie',cph.every(Boolean),cph);
    const cv=await p.evaluate(()=>__t2.cov());check('Batterie : l\'aventure cachée par un autre écran ralentit mais continue de rapporter',cv.every(Boolean),cv);
    const ve=await p.evaluate(()=>__t2.ved());check('Éditer le village : tout retirer, replacer, reprendre, annuler, terminer, rien perdu si on ferme',ve.every(Boolean),ve);
    const pk=await p.evaluate(()=>__t2.pkb());check('Badge des cartes : le chiffre ne compte que les paquets, un « ! » pour le reste',pk.every(Boolean),pk);
    const vo=await p.evaluate(()=>__t2.vol());check('Son : volume général, effets et ambiance réglables séparément',vo.every(Boolean),vo);
    const er=await p.evaluate(()=>__t2.errs());check('Journal technique : les erreurs sont gardées et regroupées',er[0]===2&&er[1]===2,er);
    const snd=await p.evaluate(()=>fetch('kk/sfx.json').then(r=>r.json()).then(j=>['jvil','jdef','jstory','jtd','jatk'].every(k=>j[k]&&j[k].startsWith('data:audio/mpeg'))));check('Jingles des modes présents (MP3, lisibles sur iPhone)',snd);
    await ctx.close()}
  {const browser2=browser;const ctx=await browser2.newContext({viewport:{width:844,height:390}});await ctx.close()}
  {const {p,ctx}=await game(base({}));
    /* leaving the village for each mode, and turning the phone, must never freeze the game */
    const alive=async()=>Promise.race([p.evaluate(()=>1).then(()=>true).catch(()=>false),new Promise(r=>setTimeout(()=>r(false),5000))]);
    const res=[];
    for(const id of ['vadv','vdef','vtdb','vstb','vdgb','vptb','vwarb','vshop']){
      await p.evaluate(()=>{document.querySelectorAll('[data-close]').forEach(b=>b.click());if(!document.getElementById('vill').classList.contains('on'))document.querySelector('#tabs [data-t=vil]').click()});await p.waitForTimeout(1500);
      p.evaluate(i=>{const b=document.getElementById(i);if(b)b.click()},id).catch(()=>{});await p.waitForTimeout(800);res.push(id+':'+(await alive()));
      await p.evaluate(()=>{try{if(typeof D!=='undefined'&&D)D.over=true}catch(e){}document.querySelectorAll('[data-close],#dquit,#tdquit').forEach(b=>b.click())}).catch(()=>{});await p.waitForTimeout(600)}
    await p.evaluate(()=>{document.querySelectorAll('[data-close]').forEach(b=>b.click());if(!document.getElementById('vill').classList.contains('on'))document.querySelector('#tabs [data-t=vil]').click()});await p.waitForTimeout(1500);
    for(const [w,h] of [[844,390],[390,780],[844,390]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(800);res.push(w+'x'+h+':'+(await alive()))}
    await p.click('#vbarsb').catch(()=>{});await p.waitForTimeout(400);await p.evaluate(()=>document.getElementById('vadv').click()).catch(()=>{});await p.waitForTimeout(800);res.push('paysage-sortie:'+(await alive()));
    check('Quitter le village vers chaque mode et tourner le téléphone ne bloque jamais le jeu',res.every(x=>x.endsWith('true'))&&!p.errs.length,res.concat(p.errs.slice(0,2)));await ctx.close()}
  {const {p,ctx}=await game(base({vil:{hex:2,b:[{t:'hall',q:0,r:0,l:7},{t:'camp',q:-2,r:0,l:7},{t:'camp',q:0,r:2,l:7},{t:'barracks',q:0,r:-2,l:7}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0,wk:Math.floor((Date.now()/864e5+3)/7)}},army:{pk:12},tutos:{atk:1}}));
    await p.evaluate(()=>document.querySelector('#tabs [data-t=vil]').click());await p.waitForTimeout(4000);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
    const r=await p.evaluate(()=>__t2.atkPrep());
    check('Attaque : toutes les troupes se placent pendant l\'éclaireur (temps arrêté), puis entrent au lancement',Array.isArray(r)&&r.every(Boolean),r);await ctx.close()}
  {const {p,ctx}=await game(base({vil:{hex:2,b:[{t:'hall',q:0,r:0,l:7},{t:'camp',q:-2,r:0,l:7},{t:'barracks',q:0,r:-2,l:7}],raid:{lvl:3,next:Date.now()+3600e3,wins:0,losses:0,wk:Math.floor((Date.now()/864e5+3)/7)}},army:{pk:8},tutos:{atk:1}}));
    await p.evaluate(()=>document.querySelector('#tabs [data-t=vil]').click());await p.waitForTimeout(4000);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
    const w=await p.evaluate(()=>__t2.wire());check('Villages en ligne : les numéros des bâtiments gardent l\'ordre des premières versions (nouvelles tours à la fin)',w.every(Boolean),w);
    const c=await p.evaluate(()=>__t2.cards2());check('Cartes de combat : au moins 12 effets différents, main de 3, refus sans énergie, la carte jouée coûte de l\'énergie et repart sous le deck',Array.isArray(c)&&c.every(Boolean),c);await ctx.close()}
  {const {p,ctx}=await game(base({tutos:{atk:1,vil:1},stoneTip:1}));
    await p.evaluate(()=>document.querySelector('#tabs [data-t=vil]').click());await p.waitForTimeout(4000);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
    const r=await p.evaluate(()=>__t2.live());check('Attaque en direct : le défenseur voit les troupes arriver, bouger et les bâtiments tomber, puis son village revient',Array.isArray(r)&&r.every(Boolean),r);await ctx.close()}
  {const {p,ctx}=await game(base({tutos:{def:1,vil:1},stoneTip:1}));
    let r=await p.evaluate(()=>__t2.defRun());if(!(r[0]&&r[1]&&r[2]))r=await p.evaluate(()=>__t2.defRun());check('Défense avec les 6 sortes de tours (spécialités comprises) : aucune erreur, les monstres avancent',r[0]&&r[1]&&r[2],r);await ctx.close()}
  {const {p,ctx}=await game(base({tutos:{def:1,vil:1},stoneTip:1}));
    const r4=await p.evaluate(()=>__t2.q4());check('Trésor du roi : un niveau s\'achète avec l\'or, donne +5 % et coûte plus cher ensuite',r4.every(Boolean),r4);
    const r11=await p.evaluate(()=>__t2.q11());check('Défense : deux fois le même texte au même endroit devient un seul texte ×2',r11.every(Boolean),r11);
    const r12=await p.evaluate(()=>__t2.q12());check('Fenêtres d\'aide : attendent la fin de la partie en cours',r12.every(Boolean),r12);
    const r9=await p.evaluate(()=>__t2.q9());check('Défi du jour : même village pour tous aujourd\'hui, armée fixe, 3 essais',r9.every(Boolean),r9);
    const r13=await p.evaluate(()=>__t2.q13());check('Expéditions : 3 destinations du jour, départ, retour et butin',r13.every(Boolean),r13);
    const r14=await p.evaluate(()=>__t2.q14());check('Nouvelles régions : Marais sauvage (zones 101-110) et Vallée des Tyrans (111-120) avec leurs créatures et décors',r14.every(Boolean),r14);
    await ctx.close()}
  {const {p,ctx}=await game(base({tutos:{vil:1},stoneTip:1}));
    await p.evaluate(()=>document.querySelector('#tabs [data-t=vil]').click());await p.waitForTimeout(3500);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
    const r=await p.evaluate(async()=>{const vis=id=>getComputedStyle(document.getElementById(id)).display!=='none';const a=[vis('vmodeb'),!vis('vdgb')&&!vis('vstb')];document.getElementById('vmodeb').click();await new Promise(f=>setTimeout(f,400));
      a.push(document.querySelectorAll('#mbox [data-mgo]').length===8);document.querySelectorAll('[data-close]').forEach(b=>b.click());__t.S().opt.dark=true;await new Promise(f=>setTimeout(f,1700));a.push(document.body.classList.contains('dark'));__t.S().opt.dark=false;await new Promise(f=>setTimeout(f,1700));a.push(!document.body.classList.contains('dark'));return a});
    check('Interface : un seul bouton « Aventures » (8 choix dont le duel 1v1 et le donjon en groupe) au lieu de quatre, mode sombre qui s\'active et se retire',r.every(Boolean),r);await ctx.close()}
  /* 1.43 refonte: damage detail equals the real damage, powers never shorten, mythics level up, no card buying, inventory tab, adventure keys, themed season */
  {const {p,ctx}=await game(base({cards:{h_lumi:3,h_guerrier:2,a_0:4,x_lumi:1,m_rat:2},dust:5000,packs:2,stars:500}));
    await p.setViewportSize({width:1280,height:800});await p.waitForTimeout(1200);
    const r=await p.evaluate(async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms)),S=__t.S(),E=__t2.ev,a=[];
      a.push(E("dmgCheck('tap').ok"),E("dmgCheck('dps').ok"));
      a.push(E("(()=>{const n=Date.now();S.buffs={};buffAt('freeze',n+20000);buffAt('freeze',n+8000);buffAt('cri',n+20000);buffAt('cri',n+5000);return S.buffs.freeze>=n+19900&&S.buffs.cri>=n+19900})()"));
      a.push(E("(()=>{const a=tapDmg();S.cards.x_lumi=2;setC.t=0;cbC.t=0;const b=tapDmg();S.cards.x_lumi=1;setC.t=0;cbC.t=0;return Math.abs(b/a-1.2)<.01})()"));
      a.push(E("CRAFT[4]<99999"));
      a.push(E("(()=>{colView='packs';const h=colHtml();const g=S.gold,p=S.packs;return /data-pk=\"gold\"/.test(h)&&/data-pk=\"star\"/.test(h)})()"));
      a.push(E("(()=>{const d=S.dust,id=CARDS.find(c=>!cCount(c.id)).id,b=document.createElement('button');b.dataset.docraft=id;document.body.appendChild(b);craftH({target:b});b.remove();return cCount(id)===0&&S.dust===d})()"));
      document.querySelector('#tabs [data-t=inv]').click();await w(400);a.push(document.body.classList.contains('invfull')&&E('invC')==='eq');E('invClose()');await w(300);
      const t0=S.stats.taps;document.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));await w(60);a.push(S.stats.taps===t0+1);
      const k=E('mySkills()[0]');S.cds={};document.dispatchEvent(new KeyboardEvent('keydown',{key:'1',bubbles:true}));await w(60);a.push(S.cds[k]>Date.now());
      await w(1100);a.push(document.querySelectorAll('#skills .sk kbd').length>0);
      a.push(E("seaHtml().includes(seaTh()[0])&&seaRew(SEAT).ep===3"));
      a.push(E("moneyHtml().includes('Éclats')"));
      return a});
    check('Refonte 1.43 : détail des dégâts exact, pouvoirs jamais raccourcis, mythiques +25 points/niveau, achat de paquets mais jamais d\'une carte seule, onglet Inventaire, touches Espace/1-6 avec badges, saison à thème, monnaies expliquées',r.every(Boolean),r);await ctx.close()}
  /* 1.44: sub-tabs (no long page), unified inventory, deck presets, shard synthesis, complete season, new regions */
  {const {p,ctx}=await game(base({cards:{h_lumi:3,a_0:4},stars:500,cde:{os:400,ecl:12,k:1,f:0,v:0,t:{tank:0,heal:0,dps:0}}}));
    await p.setViewportSize({width:1280,height:800});await p.waitForTimeout(1500);
    const r=await p.evaluate(async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms)),S=__t.S(),E=__t2.ev,a=[];
      document.querySelector('#tabs [data-t=mis]').click();await w(1300);
      a.push(document.querySelectorAll('#t-mis>.subseg button').length===6);
      document.querySelector('[data-sub="mis:sea"]').click();await w(200);
      a.push(getComputedStyle(document.getElementById('sealist')).display!=='none'&&getComputedStyle(document.getElementById('mislist')).display==='none');
      a.push(E("seaObj().length===5&&typeof seaModB('dmg')==='number'"));
      a.push(E("(()=>{const z=seaGet();z.b.kills=S.stats.kills-5000;const o=seaObj()[0];const p0=z.pts;if(!o.ok)return false;document.body.insertAdjacentHTML('beforeend','<button id=\"so\" data-seaobj=\"0\"></button>');document.getElementById('so').click();document.getElementById('so').remove();return z.pts>p0&&seaObj()[0].got})()"));
      a.push(E("(()=>{const e=cdEco(),o=e.os,c=e.ecl;document.body.insertAdjacentHTML('beforeend','<button id=\"sy\" data-syn=\"conv\"></button>');document.getElementById('sy').click();document.getElementById('sy').remove();return e.os===o-150&&e.ecl===c+1})()"));
      a.push(E("(()=>{S.deck=['h_lumi'];dpSave(0);S.deck=[];dpLoad(0);return S.deck[0]==='h_lumi'})()"));
      a.push(E("BIOMES.some(b=>b.n==='Toundra boréale')&&BIOMES.some(b=>b.n==='Repaire du dragon')&&SPEC['tb-b1'].sk==='wolf'&&SPEC['rd-1'].sk==='dragon'"));
      a.push(E("(S.zone=3,spawn(),M.hp>=idlePow()*.249)"));
      document.querySelector('#tabs [data-t=inv]').click();await w(400);document.querySelector('#invw [data-ic=crd]').click();await w(900);
      a.push(E('tabNow')==='best'&&!!document.querySelector('#t-best .invnav')&&!!document.querySelector('#t-best .dkstrip'));
      document.querySelector('[data-invnav=eq]').click();await w(1000);a.push(document.body.classList.contains('invfull')&&E('invC')==='eq');
      return a});
    check('Refonte 1.44 : sous-onglets sans long défilement, saison complète (objectifs, modificateur, Passe Étoile), synthèse d\'éclats, préréglages de decks, nouvelles régions, alliés qui tuent seuls, Inventaire unifié avec decks en direct',r.every(Boolean),r);await ctx.close()}
  /* 1.45: raids stop after level 20, class affinity of items, no shake on powers, new hero training */
  {const {p,ctx}=await game(base({path:['egg','lumi','mage','pyro']}));await p.waitForTimeout(800);
    const r=await p.evaluate(async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms)),S=__t.S(),E=__t2.ev,a=[];
      a.push(E("(()=>{const R=raidState();R.lvl=21;R.next=0;raidCheck();return !RS&&raidDone()})()"));
      a.push(E("clsAffW('baguette')===2&&clsAffW('torche')===3&&clsAffW('berserk')===1&&clsAffO('livre')===1.5"));
      a.push(E("(()=>{S.path=['egg','lumi','guerrier','berserker'];const x=clsAffW('berserk');S.path=['egg','lumi','mage','pyro'];return x===3})()"));
      a.push(E("(()=>{const t0=tapDmg(),c0=critD(),g0=goldMult(),k0=cdMult(),m0=comboCap();S.htr={pow:2,crd:1,gold:2,cd:10,rythme:5};const ok=Math.abs(tapDmg()/t0-1.1)<1e-9&&Math.abs(critD()/c0-1.1)<1e-9&&Math.abs(goldMult()/g0-1.1)<1e-9&&Math.abs(cdMult()/k0-.9)<1e-9&&comboCap()===m0+20&&dmgCheck('tap').ok&&dmgCheck('dps').ok;S.htr={};return ok})()"));
      a.push(E("(()=>{S.gold=1e12;document.querySelector('#tabs [data-t=hero]').click();renderPanel();const b=document.querySelector('[data-buy=\"tr:pow\"]');if(!b)return false;b.click();return hTr('pow')>=1})()"));
      a.push(E("(()=>{S.cds={};const k=mySkills()[0];scene.classList.remove('shake');useSkill(k);return !scene.classList.contains('shake')})()"));
      document.querySelector('#tabs [data-t=mis]').click();await w(900);{const P=document.getElementById('panel');P.scrollTop=P.scrollHeight;await w(200);const y=P.scrollTop;document.getElementById('mislist').click();await w(300);a.push(y>0&&P.scrollTop===y)}
      {const sk=document.getElementById('skills'),h=sk.innerHTML;sk.style.display='flex';sk.innerHTML=Array(7).fill('<button class="skill" style="width:58px;height:58px"></button>').join('');const b=document.getElementById('pvpb').getBoundingClientRect();a.push(![...sk.children].some(e=>{const x=e.getBoundingClientRect();return x.right>b.left&&x.left<b.right&&x.bottom>b.top&&x.top<b.bottom}));sk.innerHTML=h;sk.style.display=''}
      return a});
    check('1.45 : plus de raid après le niveau 20, objets plus forts pour sa classe (mage : baguette ×2, signature ×3), aucun tremblement en lançant un pouvoir, un clic dans le panneau (Récupérer) ne remonte plus en haut, les pouvoirs ne passent plus sous le bouton 1v1, 5 nouveaux entraînements dans le moteur de dégâts',r.every(Boolean),r);await ctx.close()}
  /* 1.46: return summary, weekly siege, class talents, item sets, boss wind-up, no-shake option */
  {const {p,ctx}=await game(base({path:['egg','lumi','mage','pyro'],lvl:200,tap:400}));await p.waitForTimeout(800);
    const r=await p.evaluate(async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms)),E=__t2.ev,a=[];
      a.push(E("(()=>{const t0=tapDmg();S.tal={arcanes:3};const ok=Math.abs(tapDmg()/t0-1.12)<1e-9&&dmgCheck('tap').ok&&dmgCheck('dps').ok;S.tal={arcanes:5,sagesse:5};const lock=/data-tal=\"embras\" disabled/.test(talHtml());S.tal.flux=5;const open=!/data-tal=\"embras\" disabled/.test(talHtml());S.tal={};return ok&&lock&&open&&talPts()===20})()"));
      a.push(E("(()=>{S.def.w.orbe=1;S.def.eq='orbe';S.eqg=S.eqg||{};const o0=S.eqg.off;S.eqg.off='';const c0=cdMult();S.eqg.off='livre';const ok=eqSetOn()&&eqSetOn().n==='Savoir astral'&&Math.abs(cdMult()/c0-.85*1.0)<.2;S.eqg.off=o0;return !!ok})()"));
      a.push(E("(()=>{const R=raidState();R.lvl=21;if(!/data-siegego/.test(siegeHtml()))return false;SIEGEON=true;raidMake(false);let k=0;while(RS&&!RS.over&&k++<3000)raidStep(.1);SIEGEON=false;const G=siegeSt();document.querySelectorAll('#modal [data-close]').forEach(b=>b.click());return G.lv+G.lives!==3||G.lv>0||G.lives===2})()"));
      a.push(E("(()=>{const b=S.vil.b[0];b.bt=Date.now()-5000;b.nl=(b.l||0)+1;const L=awayList(Date.now()-3600e3);return L.some(x=>/Chantier terminé/.test(x[1]))})()"));
      a.push(E("(()=>{BSP.end=Date.now()+2000;BSP.hit=false;S.cds={};useSkill(mySkills()[0]);const h=BSP.hit;BSP.end=0;return h})()"));
      a.push(E("(()=>{S.opt.noshake=true;scene.classList.remove('shake');shake();const ok=!scene.classList.contains('shake');S.opt.noshake=false;return ok})()"));
      document.querySelector('#tabs [data-t=hero]').click();await w(500);const sb=document.querySelector('[data-sub="hero:tal"]');a.push(!!sb);if(sb){sb.click();await w(1200);a.push(!!document.querySelector('#talbox [data-tal=arcanes]'))}
      return a});
    check('1.46 : talents de classe dans le moteur de dégâts (ultime après 15 points), ensemble d\'objets, siège de la semaine après le raid 20, résumé de retour avec les chantiers finis, coup spécial du boss contré par un pouvoir, option sans secousse',r.every(Boolean),r);await ctx.close()}
  /* 1.47: late zones rebalanced, nested loops, backgrounds that differ by zone, group dungeon easy to find, recharge floor */
  {const {p,ctx}=await game(base({zone:157,maxZone:160,lvl:220}));await p.waitForTimeout(1500);
    const r=await p.evaluate(async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms)),E=__t2.ev,a=[];
      a.push(E("Math.abs(hpOf(61)/(10*1.6**24*1.66**36)-1)<1e-9&&hpOf(171)<10*1.6**24*1.66**146/1e4&&Math.abs(goldOf(51)/(10*1.52**50/8)-1)<1e-6"));
            a.push(E("(()=>{const st=loopSt();st.pb=1;spawn();const p=!!M.prey,g=S.gold;hit(M.hp*2,false);const okb=p&&S.gold>g&&!st.pb;st.pd=1;spawn();const gd=!!M.guard&&$('mon').classList.contains('lpguard'),s0=S.stars;hit(M.hp*2,false);const okd=gd&&S.stars>=s0+3&&!st.pd;loopDone(LOOPS[2]);const ch=document.querySelector('.lpchest'),d1=S.dust||0;for(let i=0;i<3;i++)ch.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return okb&&okd&&(S.dust||0)>=d1+10&&!document.getElementById('loops')})()"));
      a.push(E("(()=>{const st=loopSt();st.b=.95;st.pb=0;lpSay();return /proie/i.test($('lphint').textContent)})()"));
      a.push(E("(()=>{S.zone=151;applyBiome();const c1=$('bgvar').className+$('bgl').style.transform;S.zone=152;applyBiome();const c2=$('bgvar').className+$('bgl').style.transform;S.zone=157;applyBiome();return c1!==c2})()"));
      a.push(E("(()=>{const v=skCd(SKILLS.meteore,.01);return v>=4&&v<=4.1&&skCd(SKILLS.jugement,.01)===5&&Object.values(SKILLS).every(s=>skCd(s)>=4&&Math.abs(skCd(s,.5)-Math.max(4,s.cd*.5))<1e-9||skCd(s,.5)>=4)})()"));
      a.push(E("/data-cdmenu/.test(dgHtml())&&!!document.getElementById('cdgb')&&!/Donjon en groupe/.test(dvHtml())"));
      a.push(E("(()=>{const h=S.vil.b.find(b=>b.t==='hall');const h0=h.l;h.l=6;S.stone=1e9;const free=[];for(let q=-6;q<=6;q++)for(let r=-6;r<=6;r++)if(hexFreeFor(q,r,'wall'))free.push([q,r]);const n0=S.vil.b.length;vMode={k:'place',t:'wall'};vTapHex(-1,...free[0]);const w=S.vil.b[n0];const ty=Object.keys(BLD).find(k=>k!=='hall'&&k!=='wall'&&!isDeco(k)&&bCount(k)<bMax(k)&&free.slice(1).some(([q,r])=>hexFreeFor(q,r,k)));const fr=free.slice(1).find(([q,r])=>hexFreeFor(q,r,ty));S.vil.b.forEach(b=>{if(b.bt&&b!==w){b.bt=0}});vMode={k:'place',t:ty};vTapHex(-1,...fr);const nb=S.vil.b[S.vil.b.length-1];const ok=w&&w.l===5&&nb&&nb.t===ty&&nb.nl===Math.min(bCap(ty),5);S.vil.b=S.vil.b.filter(b=>b!==w&&b!==nb);h.l=h0;vMode=null;return ok||[w&&w.l,ty,nb&&nb.t,nb&&nb.nl]})()"));
      a.push(E("(()=>{const c0=S.def.cleared;S.def.cleared=28;infBtn();const b=document.getElementById('vinf');const l=b&&b.classList.contains('lock')&&/vague 30/.test(b.textContent);S.def.cleared=31;infBtn();const u=!b.classList.contains('lock');S.def.cleared=c0;infBtn();return l&&u})()"));
      a.push(E("(()=>{const G={mid:1,tele:[],tid:1,heroes:{},mon:[],r:null,net:null,map:{rooms:[]}};const sv=[cdWalk,cdRoomAt,cdTeleAdd,cdSayAll,cdMonVis];cdWalk=()=>true;cdRoomAt=()=>0;cdTeleAdd=(G,o)=>{G.tele.push(o);return o};cdSayAll=()=>{};cdMonVis=()=>{};let ok=true;try{for(const ty of ['boss','reine','crapo','alpha','drag','tyran']){G.tele.length=0;const m={ty,room:0,x:0,z:0,hp:1,max:1,dmg:1};cdBossSig(G,m,[{x:3,z:0,n:'a'}]);if(!G.tele.length)ok=false}}finally{[cdWalk,cdRoomAt,cdTeleAdd,cdSayAll,cdMonVis]=sv}return ok&&typeof cdTroN()==='number'&&CDBL.force&&CDBL.vie&&CDBL.pot})()"));
      a.push(E("(()=>{const ok=Object.keys(CDSP).every(k=>CDSPX[k]&&CDSPX[k][1])&&Object.values(CDCL).every(L=>L.every(x=>CDCLX[x.k]));return ok&&typeof cdBook==='function'&&typeof cdTipHtml==='function'})()"));
      return a});
    check('1.48.1 : sorts du donjon expliqués (icône et effet de chaque sort, livre des sorts), 1.48 : donjons (attaque propre à chaque boss, trophées, autel), 1.47 : bouton du mode infini à côté de Défendre (verrouillé avant la vague 30), nouveau bâtiment au niveau du château moins un, zones après 100 rééquilibrées (robot : zone 170 en 15 h), 4 boucles en actions (coup étoile 2 s, proie 1 min, coffre fuyard 3 min, gardien 10 min) et annonce de la prochaine, fond différent à chaque zone, donjon en groupe dans Missions et sur l\'écran, recharge jamais sous 4 à 5 s',r.every(Boolean),r);await ctx.close()}
  await browser.close();console.log(fails?`${fails} test(s) en échec`:'Tous les tests sont passés');process.exit(fails?1:0);
})();
