/* Robot de test de Petit Héros : il joue au vrai jeu, en accéléré, avec plusieurs styles de jeu,
   et note où il en est toutes les 10 minutes de jeu. Rien n'est envoyé en ligne.
   Lancer : NODE_PATH=$(npm root -g) node outils/robot.js [minutes de jeu par style] [style1,style2,...] */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const MIN=+(process.argv[2]||120);
const STY={
  clicker:{n:'Clicker pur',taps:6,deck:false,vil:false,def:false},
  cartes:{n:'Clicker + deck',taps:6,deck:true,vil:false,def:false},
  village:{n:'Village',taps:2,deck:true,vil:true,vilFirst:true,def:false},
  defense:{n:'Défense',taps:2,deck:true,vil:true,def:true,defEvery:20},
  mixte:{n:'Un peu de tout',taps:4,deck:true,vil:true,def:true,defEvery:240}};
const ONLY=process.argv[3]?process.argv[3].split(','):Object.keys(STY);
/* the bot itself, run inside the page every second of game time */
const BOT=`;window.__bot=(st)=>{const B={st,log:[],stars:0,lastStars:null,packsO:0,defR:0,defW:0,raids:0,lastZ:0,lastZt:Date.now(),reb:0};window.__B=B;B.src={};{let v=S.stars;Object.defineProperty(S,'stars',{configurable:true,enumerable:true,get:()=>v,set:n=>{if(n>v){const l=(new Error().stack||'').split(String.fromCharCode(10))[2]||'';const k=l.trim().split(' ')[1]||'?';B.src[k]=(B.src[k]||0)+(n-v)}v=n}})}
 const act=(k,v,box)=>{const b=document.createElement('button');b.dataset[k]=v===undefined?'':v;(box||$('panel')).appendChild(b);b.click();b.remove()};
 const relevant={clicker:'hamrsx',cartes:'hamrsx',village:'vaxm',defense:'wxva',mixte:'hamwvx'}[st.k];
 function buyHero(budget){let n=0;while(n++<60){const opts=[];const c0=costN(TAPC.b,TAPC.r,S.tap,1);opts.push(['tap',c0,tapDmg()/(1+S.tap)*st.taps*1.2]);
   if(S.crit<25)opts.push(['crit',costN(CRITC.b,CRITC.r,S.crit,1),tapDmg()*st.taps*.05*4]);
   COMPS.forEach((c,i)=>{if(i>0&&!S.comp[i-1]&&!S.comp[i])return;const l=S.comp[i],m=[10,25,50,100,200].includes(l+1)?2:1;opts.push(['c'+i,costN(c.c,COMPR,l,1),(compDps(i,l+1)-compDps(i,l))*dpsMult()*m])});
   opts.sort((a,b)=>b[2]/b[1]-a[2]/a[1]);const o=opts[0];if(!o||o[1]>S.gold-budget)break;
   /* 1.47: buys like a player with the ×Max button: as many levels of the best choice as half the gold allows */
   const lv=o[0]==='tap'?S.tap:o[0]==='crit'?S.crit:S.comp[+o[0].slice(1)],bb=o[0]==='tap'?TAPC:o[0]==='crit'?CRITC:{b:COMPS[+o[0].slice(1)].c,r:COMPR};
   let nn=Math.max(1,Math.min(1000,maxN(bb.b,bb.r,lv,(S.gold-budget)*.5)));if(o[0]==='crit')nn=Math.min(nn,25-S.crit);
   const bt=document.createElement('button');bt.dataset.buy=o[0];bt.dataset.n=nn;$('panel').appendChild(bt);bt.click();bt.remove()}
   /* new hero training and talents (1.45/1.46): a share of the gold on Puissance and Flair de l'or, the rest follows */
   try{for(const k of ['pow','gold','crd','cd','rythme']){const T=HTR[k],l=hTr(k);if(l>=T.max)continue;const n=Math.min(T.max-l,1000,maxN(T.b,T.r,l,S.gold*(k==='pow'?.25:.08)));if(n>0){const bt=document.createElement('button');bt.dataset.buy='tr:'+k;bt.dataset.n=n;$('panel').appendChild(bt);bt.click();bt.remove()}}}catch(e){}
   try{const {L,cap}=talList();const pri=['dmg','crit','critD','gold','combo','cd'];for(const k of pri)for(const t of L)if(t[2]===k)while(talR(t[0])<TALMAX&&talPts()-talUsed()>0){S.tal=S.tal||{};S.tal[t[0]]=talR(t[0])+1}
     if(cap&&!talR(cap[0])&&talUsed()>=TALCAP&&talPts()-talUsed()>0)S.tal[cap[0]]=1}catch(e){}}
 const PRI=['mine','market','archer','tavern','mage','windmill','cata','watermill','barracks','forge','well','lumbermill','blacksmith','church','tower'];
 function village(){if(!S.vil||!tabOpen('vil'))return;S.vil.b.forEach(b=>{if((b.t==='mine'||b.t==='well')&&(b.st||0)>=1)vCollect(b)});
   const free=()=>maxB()-busyB();
   for(let k=0;k<3&&free()>0;k++){let did=false;
     const hall=S.vil.b.find(b=>b.t==='hall');
     const cands=[];if(hall&&!hall.bt&&hall.l<bCap('hall')&&!hallWait().length)cands.push([hall,bCost('hall',hall.l+1)*.7]);
     for(const t of Object.keys(BLD)){if(isDeco(t)||t==='wall'||t==='hall')continue;if(bCount(t)<bMax(t))cands.push([t,bCost(t,1)])}
     for(const b of S.vil.b){if(b.bt||b.t==='wall'||b.t==='hall'||isDeco(b.t))continue;if(b.l<bCap(b.t))cands.push([b,bCost(b.t,b.l+1)*(1+PRI.indexOf(b.t)/20)])}
     cands.sort((a,b)=>a[1]-b[1]);
     for(const [x,c0] of cands){if(typeof x==='string'){const c=bCost(x,1);if(S.stone<c)continue;const h=HEXES.find(([q,r])=>hexFree(q,r)&&hdist(q,r)<=VR-1);if(!h)continue;S.stone-=c;S.vil.b.push({t:x,q:h[0],r:h[1],l:0,nl:1,bt:Date.now()+bTime(x,1)*1000,sp:c,st:0,ts:Date.now()});S.stats.buys++;S.stats.builds=(S.stats.builds||0)+1;did=true;break}
       else{const c=bCost(x.t,x.l+1);if(S.stone<c)continue;S.stone-=c;x.sp=(x.sp||0)+c;x.nl=x.l+1;x.bt=Date.now()+bTime(x.t,x.nl)*1000;S.stats.buys++;S.stats.builds=(S.stats.builds||0)+1;did=true;break}}
     if(!did)break}}
 function deck(){const own=CARDS.filter(c=>cCount(c.id));own.sort((a,b)=>(relevant.includes(b.cat)?1:.1)*deckPct(b)-(relevant.includes(a.cat)?1:.1)*deckPct(a));S.deck=own.slice(0,deckSlots()).map(c=>c.id);dkC.t=0}
 let sec=0;
 B.iv=setInterval(()=>{try{sec++;if(sec%600===0)B.log.push(snap());
  if(!$('title').classList.contains('off')){$('play').click();return}
  if($('modal').classList.contains('on')){const c=$('modal').querySelector('[data-close]');if(c)c.click();else $('modal').classList.remove('on')}
  if(D&&!D.over&&$('def').classList.contains('on')){defBot();return}
  if(B.lastStars!==null&&S.stars>B.lastStars)B.stars+=S.stars-B.lastStars;B.lastStars=S.stars;
  const r=scene.getBoundingClientRect();
  for(let i=0;i<st.taps;i++){let x=r.left+r.width*.6,y=r.top+r.height*.5;if(weak&&Math.random()<.5){x=r.left+weak.x;y=r.top+weak.y}tap({target:scene,clientX:x,clientY:y})}
  if(sec%2===0){if(st.vil&&tabOpen('vil')&&xchLeft()>0&&S.gold>=xchPrice()*(st.vilFirst?1:3)){const n=Math.min(xchLeft(),xchLot());S.gold-=xchPrice();S.stone+=n;S.xch.n+=n}const budget=0;buyHero(budget)}
  if(sec%3===0){for(let i=S.missions.length-1;i>=0;i--)if(mdone(S.missions[i]))act('claim',i);ensureDaily();S.dly.q.forEach((q,i)=>{if(!q.c&&dqProg(q)>=q.n)act('dq',i)});act('dbonus');act('dtour');
    const nx=Object.keys(FORMS).filter(k=>FORMS[k].from===curForm()&&reqOk(k));if(nx.length)act('evo',nx[0]);
    for(const k of Object.keys(SKILLS)){const el=document.querySelector('[data-sk="'+k+'"]');if(el&&!el.disabled&&!el.classList.contains('cd'))el.click()}}
  if(sec%60===0&&!S.auto&&!CH)$('auto').click();
  if(chestEl&&Math.random()<.5)openChest();
  if(sec%300===0){B.mp=B.mp||{};S.missions.forEach((m,i)=>{const k=m.k+m.target,pr=mprog(m);if(B.mp[k]!==undefined&&pr<=B.mp[k]&&!mdone(m))act('reroll',i);B.mp[k]=pr})}
  if(sec%5===0){const o=S.stats.packs||0;if(S.epacks>0)act('pk','epic');if(S.packs>1)act('pk','all');else if(S.packs>0)act('pk','free');B.packsO+=Math.max(0,(S.stats.packs||0)-o)}
  if(st.deck&&sec%30===0)deck();
  if(st.vil&&sec%5===0)village();
  if(st.def&&sec%st.defEvery===0&&tabOpen('vil')&&S.maxZone>=6&&!RS)defStart();
  if(S.maxZone>B.lastZ){B.lastZ=S.maxZone;B.lastZt=Date.now()}
  if(Date.now()-B.lastZt>15*60e3&&soulsFor()>0&&rebGood&&rebGood()){doRebirth();B.reb++;B.lastZt=Date.now();B.lastZ=0}
 }catch(e){B.err=(B.err||0)+1;B.lastErr=String(e&&e.stack||e).slice(0,300)}},1000);
 function snap(){const h=S.vil?S.vil.b.find(b=>b.t==='hall'):null;const ge=S.stats.earned||0,gpm=(ge-(B.ge0||0))/10;B.ge0=ge;const cn=Math.min(costN(TAPC.b,TAPC.r,S.tap,1),...COMPS.map((c,i)=>costN(c.c,COMPR,S.comp[i],1)));return {gold:S.gold,gpm,cheap:cn,kill:M&&!M.dead?M.max/Math.max(1,dps()+tapDmg()*3):0,bank:S.gold/Math.max(1,cn),min:sec/60,zone:S.maxZone,lvl:S.lvl,form:curForm(),stars:B.stars,starsNow:S.stars,
   hall:h?h.l:0,vil:S.vil?S.vil.b.filter(b=>!isDeco(b.t)&&b.t!=='wall').reduce((a,b)=>a+b.l,0):0,cards:ownN(),deck:deckIds().length,packs:S.stats.packs||0,
   def:S.def.cleared||0,defRuns:B.defR,defWins:S.stats.defwins||0,raids:(S.vil&&S.vil.raid?S.vil.raid.wins+'/'+(S.vil.raid.wins+S.vil.raid.losses):'-'),reb:B.reb,dust:S.dust||0,stone:Math.round(S.stone||0),mis:S.missions.map(m=>m.k+':'+Math.floor(mprog(m))+'/'+m.target).join(' '),gold:S.gold,tap:tapDmg(),dps:dps()}}
 function defStart(){try{startDef({});B.defR++}catch(e){B.defErr=String(e).slice(0,200)}}
 /* defense: go to the better side of the next gate, take the first perk offered */
 function defBot(){try{if($('perks').classList.contains('on')){const b=$('perkl').querySelector('[data-perk]');if(b)b.click();return}
   const val=(o,n)=>o.op==='+'?n+o.v:o.op==='×'?n*2:o.op==='−'?n-o.v:n/2;
   const ahead=D.gates.filter(g=>!g.dead&&g.y<(D.ay||9e9)).sort((a,b)=>b.y-a.y)[0];
   if(ahead){const L=val(ahead.s[0],D.n),R=val(ahead.s[1],D.n);D.u=L>=R?-.5:.5}else D.u=D.u*.8}catch(e){B.defErr=String(e).slice(0,200)}}
 return B};window.__snap=()=>window.__B&&window.__B.log`;
async function run(k){
  const st=Object.assign({k},STY[k]);
  const browser=await chromium.launch();const ctx=await browser.newContext({viewport:{width:390,height:780}});
  await ctx.route('http://game.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});let body=fs.readFileSync(f);
    if(f.endsWith('jeu.js')){const t=body.toString(),i=t.lastIndexOf('}');body=t.slice(0,i)+BOT+t.slice(i)}r.fulfill({status:200,body})});
  await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(r.request().url()).pathname))),contentType:'application/javascript'}));
  await ctx.route('https://*.supabase.co/**',r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  /* virtual clock: timers, Date and performance.now follow a game time that the robot moves forward as fast as it can.
     While the game loads it follows real time; the loop runs 4 times per second instead of 60 (same rules, far less drawing) */
  await p.addInitScript(()=>{
    const rST=window.setTimeout.bind(window),RD=Date,rNow=()=>RD.now(),P0=rNow()-performance.now();let virt=false,vnow=0;
    const now=()=>virt?vnow:rNow();const ts=new Map();let id=1;
    const add=(fn,ms,rep,a)=>{if(typeof fn!=='function')return 0;ms=Math.max(0,+ms||0);const i=id++;ts.set(i,{fn,ms:rep?Math.max(ms,1):ms,at:now()+ms,rep,a});return i};
    window.setTimeout=(fn,ms,...a)=>add(fn,ms,false,a);window.setInterval=(fn,ms,...a)=>add(fn,ms,true,a);
    window.clearTimeout=window.clearInterval=i=>{ts.delete(i)};
    window.requestAnimationFrame=fn=>add(()=>fn(now()-P0),250,false,[]);window.cancelAnimationFrame=i=>{ts.delete(i)};
    performance.now=()=>now()-P0;
    class FD extends RD{constructor(...a){if(a.length)super(...a);else super(now())}static now(){return now()}}window.Date=FD;
    const fire=(i,t)=>{if(t.rep)t.at+=t.ms;else ts.delete(i);try{t.fn(...t.a)}catch(e){console.error(e)}};
    const pump=()=>{if(virt)return;const n=rNow();for(const [i,t] of [...ts])if(t.at<=n)fire(i,t);rST(pump,10)};pump();
    window.__adv=ms=>{if(!virt){virt=true;vnow=rNow()}const end=vnow+ms;let k=0;
      while(k++<5e6){let bi=0,bt=null;for(const [i,t] of ts)if(!bt||t.at<bt.at){bt=t;bi=i}if(!bt||bt.at>end)break;vnow=Math.max(vnow,bt.at);fire(bi,bt)}vnow=end};
    localStorage.setItem('petitheros.v2',JSON.stringify({v:2,tut:99,seenVer:'99',savedAt:Date.now()}))});
  await p.goto('http://game.local/index.html');await p.waitForFunction(()=>document.getElementById('tload').style.display==='none',null,{timeout:300000});
  await p.evaluate(s=>window.__bot(s),st);
  const t0=Date.now();
  for(let t=0;t<MIN*60;t+=10){await p.evaluate(()=>window.__adv(10000))}
  const res=await p.evaluate(()=>({src:__B.src,log:__B.log,err:__B.err,lastErr:__B.lastErr,defErr:__B.defErr}));
  res.wall=Math.round((Date.now()-t0)/1000);res.errs=errs.slice(0,5);res.n=st.n;
  await browser.close();return res;
}
(async()=>{const out={};
  for(const k of ONLY){process.stdout.write('Style '+STY[k].n+'… ');out[k]=await run(k);console.log(out[k].wall+' s');}
  fs.writeFileSync(path.join(__dirname,'robot-resultats.json'),JSON.stringify(out,null,1));
  for(const [k,r] of Object.entries(out)){console.log('\n== '+r.n+(r.err?` (${r.err} erreurs : ${r.lastErr})`:''));
    console.log('min  zone niv  forme        étoiles château village cartes deck paquets défense(gagnées/jouées) raids renais');
    console.log('Étoiles gagnées par source : '+JSON.stringify(r.src));
    for(const s of r.log)console.log([s.min,s.zone,s.lvl,s.form.padEnd(12),s.stars,s.hall,s.vil,s.cards,s.deck,s.packs,s.def+' ('+s.defWins+'/'+s.defRuns+')',s.raids,s.reb].map(String).map(x=>x.padStart(4)).join(' '))}
})();
