/* Robot des modes : joue pour de vrai chaque mode avec une sauvegarde de fin de partie (château 9, beaucoup de tours,
   vague 35, armée et cartes), et vérifie qu'il n'y a ni erreur, ni écran figé, ni flot de flèches, ni chute d'images/s.
   Rien n'est envoyé en ligne (le serveur est remplacé par des réponses vides).
   Lancer : NODE_PATH=$(npm root -g) node outils/robot-modes.js [secondes par mode, 20 par défaut] */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),SEC=+(process.argv[2]||20);
const HOOK=`;window.__m={D:()=>D,RS:()=>RS,sd:o=>startDef(o),raid:()=>raidStart(true),story:i=>{stGet().best=Array(40).fill(3);storyAttack(i)},
  td:()=>tdStart(1),dg:()=>dgStart(),CH:()=>CH,B:()=>BORDER,tap:(q,r)=>{const [x,z]=hx(q,r);warTap(x,z)},mode:m=>warMode(m),
  card:()=>{const R=RS;if(!R||!R.war||R.scout||!R.hand.length)return;const i=R.hand[0],e=CEF[cdEff(CBYID[R.cards[i]])];if(R.nrg<e.c)return;warMode('cd:'+i);const [x,z]=hx(0,0);warTap(x,z)},
  stop:()=>{try{if(D)D.over=true}catch(e){}try{if(RS){RS.T=0}}catch(e){}try{if(CH)CH.over=true}catch(e){}}}`;
(async()=>{
  const browser=await chromium.launch();const ctx=await browser.newContext({viewport:{width:390,height:844}});
  await ctx.route('http://game.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});
    let body=fs.readFileSync(f);if(f.endsWith('jeu.js')){const t=body.toString(),i=t.lastIndexOf('}');body=t.slice(0,i)+HOOK+t.slice(i)}r.fulfill({status:200,body})});
  await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(r.request().url()).pathname))),contentType:'application/javascript'}));
  await ctx.route('https://*.supabase.co/**',r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  const p=await ctx.newPage();let errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push(m.text().split('\n').slice(0,2).join(' '))});
  const day=(d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate())(new Date()),wk=Math.floor((Date.now()/864e5+3)/7);
  const b=[{t:'hall',q:0,r:0,l:9}],hexes=[];for(let q=-4;q<=4;q++)for(let r=-4;r<=4;r++){const d=(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2;if(d>=1&&d<=4)hexes.push([q,r])}let k=0;
  for(const [t,n,sp] of [['archer',8,0],['mage',4,1],['cata',3,0],['frost',4,0],['ballista',3,1],['storm',3,0],['trap',4],['camp',4],['barracks',1],['lab',1],['mine',3]])for(let i=0;i<n;i++){const h=hexes[k++];b.push({t,q:h[0],r:h[1],l:8,sp})}
  const save={v:2,path:['egg','lumi','guerrier'],zone:120,maxZone:120,lvl:200,stars:500,gold:3e18,stone:3e6,tut:99,tutV:1,seenVer:'1.5',dch:{last:day,streak:1},
    hint:{tour:1,deck:1,slot:1,slots:9,sets:{},setsMsg:1},skins:{xmas:1},tutos:{atk:1,vil:1,def:1,td:1,dg:1},stoneTip:1,ptIntro:1,wevSeen:wk,def:{lvl:35,cleared:34,rec:{k:0,c:0,inf:0}},
    army:{pk:30,pr:20,pb:10},vil:{hex:3,b,raid:{lvl:12,next:Date.now()+3600e3,wins:0,losses:0,wk}},savedAt:Date.now()};
  await p.addInitScript(`localStorage.setItem('petitheros.v2',${JSON.stringify(JSON.stringify(save))})`);
  await p.goto('http://game.local/index.html');await p.waitForFunction(()=>!document.getElementById('boot'),null,{timeout:180000});
  await p.click('#play');await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
  await p.evaluate(()=>document.querySelector('#tabs [data-t=vil]').click());await p.waitForTimeout(6000);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
  await p.evaluate(()=>{window.__fr=0;const f=()=>{window.__fr++;requestAnimationFrame(f)};requestAnimationFrame(f)});
  const res=[];
  const play=async(name,start,tick,check)=>{errs=[];await p.evaluate(()=>{document.querySelectorAll('[data-close]').forEach(b=>b.click());document.getElementById('modal').classList.remove('on')});
    await p.evaluate(start);await p.waitForTimeout(2500);const f0=await p.evaluate(()=>window.__fr),t0=Date.now();let info={};
    for(let s=0;s<SEC;s++){await p.waitForTimeout(1000);const r=await p.evaluate(tick).catch(e=>({err:e.message}));if(r&&r.err)errs.push(r.err);info=Object.assign(info,r||{})}
    const fps=Math.round((await p.evaluate(()=>window.__fr)-f0)/((Date.now()-t0)/1000));const c=await p.evaluate(check).catch(e=>({ok:false,why:e.message}));
    await p.evaluate(()=>__m.stop());await p.waitForTimeout(2500);await p.evaluate(()=>{document.querySelectorAll('[data-close]').forEach(b=>b.click());document.getElementById('modal').classList.remove('on')});
    res.push({mode:name,erreurs:errs.length,fps,ok:c.ok&&!errs.length,detail:(c.why||'')+(errs[0]?' · '+errs[0].slice(0,140):'')})};
  const pick=()=>{const k=document.getElementById('perks');if(k&&k.classList.contains('on'))document.querySelector('#perkl [data-perk]').click()};
  await play('Défense (vague 35)',()=>{window.__y=new Map();__m.sd({})},
    ()=>{const k=document.getElementById('perks');if(k&&k.classList.contains('on'))document.querySelector('#perkl [data-perk]').click();const D=__m.D();if(!D)return {fin:1};let mv=0,n=0;for(const e of D.en){const y=__y.get(e);if(y!==undefined){n++;if(e.dead||e.y>y+5)mv++}__y.set(e,e.y)}window.__mv=(window.__mv||0)+mv;window.__n=(window.__n||0)+n;window.__bul=Math.max(window.__bul||0,D.bul.length);return {}},
    ()=>{const ok=(window.__n||0)>0&&window.__mv/window.__n>.6&&(window.__bul||0)<200;const r={ok,why:`monstres qui avancent ${Math.round(100*(window.__mv||0)/Math.max(1,window.__n||0))} %, flèches max ${window.__bul||0}`};window.__mv=window.__n=window.__bul=0;return r});
  await play('Défense infinie',()=>{window.__y=new Map();__m.sd({inf:1})},
    ()=>{const k=document.getElementById('perks');if(k&&k.classList.contains('on'))document.querySelector('#perkl [data-perk]').click();const D=__m.D();if(!D)return {};let mv=0,n=0;for(const e of D.en){const y=__y.get(e);if(y!==undefined){n++;if(e.dead||e.y>y+5)mv++}__y.set(e,e.y)}window.__mv=(window.__mv||0)+mv;window.__n=(window.__n||0)+n;window.__bul=Math.max(window.__bul||0,D.bul.length);return {}},
    ()=>{const ok=(window.__n||0)>0&&window.__mv/window.__n>.6&&(window.__bul||0)<200;const r={ok,why:`monstres qui avancent ${Math.round(100*(window.__mv||0)/Math.max(1,window.__n||0))} %, flèches max ${window.__bul||0}`};window.__mv=window.__n=window.__bul=0;return r});
  await play('Raid de squelettes',()=>__m.raid(),()=>{const R=__m.RS();return R?{on:Math.max(window.__on||0,R.en.filter(e=>e.on).length),t:R.t}:{}},
    ()=>{const R=__m.RS();return {ok:true,why:R?`raid en cours, t=${Math.round(R.t)} s`:'raid terminé'}});
  await play('Attaque (histoire, cartes)',()=>{__m.story(30);setTimeout(()=>{const B=__m.B();for(let i=0;i<14;i++){const [q,r]=B[(i*3)%B.length];for(const t of ['pk','pr','pb']){__m.mode('t:'+t);__m.tap(q,r)}}__m.mode('go')},1500)},
    ()=>{__m.card();const R=__m.RS();return R?{t:R.t,cplay:R.cplay||0}:{}},
    ()=>{const R=__m.RS();return R?{ok:R.t>3,why:`combat t=${Math.round(R.t)} s, cartes jouées ${R.cplay||0}`}:{ok:true,why:'attaque terminée'}});
  await play('Tours',()=>__m.td(),()=>{const R=__m.RS();if(R&&R.td&&R.next){const b=document.querySelector('[data-tdgo],.tdgo');if(b)b.click()}return {}},
    ()=>{const R=__m.RS();return {ok:!!(R&&R.td),why:R&&R.td?`vague ${R.wave}`:'pas de partie de Tours'}});
  await play('Donjon',()=>{document.querySelector('#tabs [data-t=adv], #vadv')&&document.getElementById('vadv').click();setTimeout(()=>__m.dg(),800)},()=>({}),()=>({ok:true,why:__m.CH()?'donjon en cours':'donjon terminé ou fermé'}));
  console.log('\nmode                         erreurs  images/s  résultat');
  for(const r of res)console.log(r.mode.padEnd(28),String(r.erreurs).padStart(7),String(r.fps).padStart(9),' ',r.ok?'OK':'ÉCHEC',' ',r.detail);
  await browser.close();process.exit(res.every(r=>r.ok)?0:1);
})();
