/* Robot du donjon : joue de vrais donjons en accéléré (sans dessiner l'image), avec un héros à la puissance
   recommandée du niveau, et mesure victoires, temps, chutes, potions et ce qui blesse le plus.
   Il se déplace de salle en salle vers le boss, frappe, esquive les coups annoncés, boit, lance sorts et cartes.
   Rien n'est envoyé en ligne. Lancer :
     NODE_PATH=$(npm root -g) node outils/robot-donjon.js [parties par cas, 8 par défaut] [puissance ×, 1 par défaut]
   Résultat : outils/robot-donjon.json */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),N=+(process.argv[2]||8),PW=+(process.argv[3]||1);
const CASES=process.env.ONLY?process.env.ONLY.split(',').map(x=>[x.split(':')[0],+x.split(':')[1]]):[['guerrier',1],['guerrier',3],['guerrier',6],['guerrier',10],['mage',3],['mage',6]];
const HOOK=`;window.__d={
  start:(L,th,pw)=>{const p=cdProf();p.p=Math.round(cdRec(L)*pw);p.a=0;p.ph=0;p.pd=0;p.t={};p.ov=0;p.of=0;p.pc={};CD.D=0;CD.K=0;
    window.__r={L,hurt:{},hits:0,pots:0,dash:0,dodged:0,end:null};cdStart([p],L,th,null)},
  res:()=>window.__r,busy:()=>!!CG};
cdHurt=(o=>function(d,mid,k){const G=CG,h=G&&G.heroes[cdId()];if(h&&!h.down&&!G.over&&d>0&&!(G.dashT>0)){const R=window.__r,q=mid&&G.mon.find(x=>x.id===mid);
  const n=q?((CDMON[q.ty]||{}).n||q.ty)+(k?' (coup annoncé)':''):'piège ou zone';const h0=h.hp;const r=o.apply(this,arguments);R.hurt[n]=(R.hurt[n]||0)+Math.max(0,h0-h.hp);R.hits++;return r}
  else{if(G&&G.dashT>0&&d>0)window.__r.dodged++;return o.apply(this,arguments)}})(cdHurt);
cdEnd=(o=>function(win,why){const G=CG;if(G&&!G.over&&window.__r){const h=cdMine(G);window.__r.end={minHp:Math.round(100*(window.__r.minHp??1)),win:!!win,why,t:Math.round(G.t),deaths:G.deaths,pot:3-G.pot,kills:G.kills,
  rooms:Object.keys(G.clr).length+'/'+G.map.rooms.length,lim:cdTimeS(G.L),hp:h?Math.round(100*h.hp/h.max):0}}return o.apply(this,arguments)})(cdEnd);
window.__pilot=()=>{const G=CG;if(!G||G.over||!G.r)return;if(G.r.R&&!G.r.nr){G.r.nr=1;G.r.R.render=()=>{}}
  const h=cdMine(G);if(!h)return;if(G.t>900){cdEnd(false,'temps');return}if(h.down){G.joy=null;return}window.__r.minHp=Math.min(window.__r.minHp??1,h.hp/h.max);
  const B=window.__b||(window.__b={st:0,sx:0,sz:0,wig:0});
  if(h.hp<h.max*.45&&G.pot>0&&G.potCd<=0){cdPotion();window.__r.pots++}
  if(G.fv>=100)cdCommunion();
  let mx=0,mz=0,dodge=0;
  for(const t of G.tele){const d=Math.hypot(h.x-t.x,h.z-t.z);if(d<t.r+.6&&t.t<t.d){dodge=1;const l=d||1;mx+=(h.x-t.x)/l;mz+=(h.z-t.z)/l;if(t.d-t.t<.55&&!(G.dashCd>0)){G.joy={x:mx,y:mz};cdDash();window.__r.dash++}}}
  for(const m of G.mon)if(!m.dead&&m.cast&&Math.hypot(h.x-m.rx,h.z-m.rz)<3.2){dodge=1;const l=Math.hypot(h.x-m.rx,h.z-m.rz)||1;mx+=(h.x-m.rx)/l;mz+=(h.z-m.rz)/l}
  const here=cdRoomAt(G,h.x,h.z,7),live=G.mon.filter(m=>!m.dead&&(m.room===here||Math.hypot(m.rx-h.x,m.rz-h.z)<7));
  let tx=null,tz=null;
  if(live.length){let b=live[0],bd=1e9;for(const m of live){const d=Math.hypot(m.rx-h.x,m.rz-h.z);if(d<bd){bd=d;b=m}}
    const want=h.rng>3?h.rng*.75:h.rng*.7;if(bd>want){tx=b.rx;tz=b.rz}
    if(bd<h.rng+.6&&G.tapCd<=0){G.tapCd=.22;cdStrike(G,true);window.__r.hits++}
    if(bd<6)for(let j=0;j<3;j++)if(G.ccd[j]<=0&&G.cls[j]){cdClass(j);break}
    if(bd<6)for(let j=0;j<G.deck.length;j++){const c=G.deck[j],cost=CEF[c.k]?CEF[c.k].c:3;if(G.e>=cost&&!((G.cast[j]||0)>0)){cdCast(j);break}}}
  else{const R=G.map.rooms,E=G.map.edges,boss=R.findIndex(o=>o.t==='boss'),from=here>=0?here:B.last||0;B.last=from;
    const prev={},q=[from];prev[from]=-1;while(q.length){const a=q.shift();if(a===boss)break;for(const e of E){if(e.sec)continue;const o=e.a===a?e.b:e.b===a?e.a:-1;if(o<0||o in prev)continue;if(!cdOpen(G,e)&&!(G.clr[a]))continue;prev[o]=a;q.push(o)}}
    let nx=boss in prev?boss:(Object.keys(prev).map(Number).find(o=>!G.clr[o])??from);if(nx!==from){while(prev[nx]!==from&&prev[nx]!==-1)nx=prev[nx]}const o=R[nx];tx=cdRX(o);tz=cdRZ(o)}
  if(tx!=null){const dx=tx-h.x,dz=tz-h.z,l=Math.hypot(dx,dz);if(l>.3){mx+=dodge?dx/l*.4:dx/l;mz+=dodge?dz/l*.4:dz/l}}
  if(G.t-B.st>1.2){const mv=Math.hypot(h.x-B.sx,h.z-B.sz);if(mv<.25&&(mx||mz))B.wig=.6;B.st=G.t;B.sx=h.x;B.sz=h.z}
  if(B.wig>0){B.wig-=.05;const a=mx;mx=-mz;mz=a}
  const l=Math.hypot(mx,mz);G.joy=l>.05?{x:mx/l,y:mz/l,ox:0,oy:0,id:-1}:null};`;
(async()=>{
  const browser=await chromium.launch();const out=[];
  for(const [cls,L] of CASES){
    const ctx=await browser.newContext({viewport:{width:390,height:844}});
    await ctx.route('http://game.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});
      let body=fs.readFileSync(f);if(f.endsWith('jeu.js')){const t=body.toString(),i=t.lastIndexOf('}');body=t.slice(0,i)+HOOK+t.slice(i)}r.fulfill({status:200,body})});
    await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(r.request().url()).pathname))),contentType:'application/javascript'}));
    await ctx.route('https://*.supabase.co/**',r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
    const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
    const save={v:2,path:['egg','lumi',cls],zone:60,maxZone:60,lvl:80,stars:50,gold:1e9,tut:99,tutV:1,seenVer:'9',hint:{tour:1,deck:1,slot:1,slots:9,sets:{},setsMsg:1},tutos:{atk:1,vil:1,def:1,td:1,dg:1,cd:1},tuto:{cdc:1,cdfoc:1},stoneTip:1,ptIntro:1,savedAt:Date.now()};
    await p.addInitScript(`localStorage.setItem('petitheros.v2',${JSON.stringify(JSON.stringify(save))});
      {let f=0,fast=0;const rn=performance.now.bind(performance),raf=window.requestAnimationFrame.bind(window);window.__fast=v=>{fast=v};
       performance.now=()=>fast?f:(f=rn());window.requestAnimationFrame=cb=>fast?setTimeout(()=>{f+=50;try{window.__pilot&&window.__pilot()}catch(e){window.__perr=String(e).slice(0,200)};cb(f)},0):raf(t=>{f=rn();cb(t)})}`);
    await p.goto('http://game.local/index.html');await p.waitForFunction(()=>!document.getElementById('boot'),null,{timeout:180000});
    await p.click('#play');await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
    const runs=[];
    for(let i=0;i<N;i++){
      await p.evaluate(([L,i,pw])=>{__d.start(L,(L+i)%5,pw)},[L,i,PW]);
      await p.waitForFunction(()=>{try{return CG_ready()}catch(e){return true}},null,{timeout:5000}).catch(()=>{});
      for(let k=0;k<60;k++){const ok=await p.evaluate(()=>{const r=__d.res();return !!r&&!!document.querySelector('#cdcv canvas')});if(ok)break;await p.waitForTimeout(500)}
      await p.waitForTimeout(1500);await p.evaluate(()=>window.__fast(1));
      const t0=Date.now();let r=null;while(Date.now()-t0<240000){r=await p.evaluate(()=>__d.res().end);if(r)break;await p.waitForTimeout(500)}
      await p.evaluate(()=>window.__fast(0));
      const R=await p.evaluate(()=>__d.res());if(!R.end){R.end={win:false,why:'robot bloqué',t:-1};await p.evaluate(()=>{try{cdEnd(false,'robot')}catch(e){}})}
      R.perr=await p.evaluate(()=>window.__perr||'');if(R.perr)console.log('pilote:',R.perr);runs.push(R);process.stdout.write(`${cls} N${L} #${i+1}: ${R.end.win?'VICTOIRE':'défaite'} ${R.end.t}s ${R.end.rooms||''} chutes ${R.end.deaths} potions ${R.pots} — ${R.end.why||''}\n`);
      await p.waitForTimeout(800);await p.evaluate(()=>document.querySelectorAll('[data-close],[data-cdresx]').forEach(b=>b.click()));
      for(let k=0;k<20&&await p.evaluate(()=>__d.busy());k++)await p.waitForTimeout(300)}
    const w=runs.filter(r=>r.end.win),hurt={};for(const r of runs)for(const k in r.hurt)hurt[k]=(hurt[k]||0)+r.hurt[k];const tot=Object.values(hurt).reduce((a,b)=>a+b,0)||1;
    const sum={cls,L,parties:runs.length,victoires:w.length,taux:Math.round(100*w.length/runs.length)+'%',tempsMoyenVictoire:w.length?Math.round(w.reduce((a,r)=>a+r.end.t,0)/w.length)+'s':'-',
      limiteOr:runs[0]&&runs[0].end.lim,chutesMoy:+(runs.reduce((a,r)=>a+(r.end.deaths||0),0)/runs.length).toFixed(2),pvMiniMoy:Math.round(runs.reduce((a,r)=>a+(r.end.minHp??100),0)/runs.length)+'%',potionsMoy:+(runs.reduce((a,r)=>a+r.pots,0)/runs.length).toFixed(1),
      bloques:runs.filter(r=>r.end.t<0).length,blessures:Object.fromEntries(Object.entries(hurt).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>[k,Math.round(100*v/tot)+'%'])),erreurs:[...new Set(errs)].slice(0,5)};
    out.push(sum);console.log(JSON.stringify(sum));await ctx.close()}
  fs.writeFileSync(path.join(__dirname,'robot-donjon.json'),JSON.stringify({date:new Date().toISOString().slice(0,10),puissance:PW,res:out},null,1));
  await browser.close()})();
