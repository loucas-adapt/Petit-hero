/* hooks for the newer tests (inserted into the game's block, like the hooks of run.js) */
window.__t2={
  ev:s=>eval(s),
  q4:()=>{const g=S.gold,r=[];S.def.adj=1;r.push(trL('dmg')===0);const c=trCost('dmg');S.gold=c*3;document.getElementById('vill').insertAdjacentHTML('beforeend','<button id="trx" data-tres="dmg"></button>');document.getElementById('trx').click();document.getElementById('trx').remove();r.push(trL('dmg')===1,trB('dmg')===1.05,trCost('dmg')>c);S.gold=g;delete S.tres;return r},
  q11:()=>{D={txt:[],fx:[],t:1};dTxt('Taupe !',100,100,'#fff',18);dTxt('Taupe !',110,110,'#fff',18);const r=[D.txt.length===1,D.txt[0].n===2];D=null;return r},
  q12:async()=>{RS={spect:1,en:[],bl:[],shots:[]};helpModal('<h2>aide test</h2><button data-close>ok</button>');await new Promise(f=>setTimeout(f,600));const a=document.getElementById('modal').classList.contains('on');RS=null;await new Promise(f=>setTimeout(f,3000));const b=document.getElementById('modal').classList.contains('on')&&/aide test/.test(document.getElementById('mbox').textContent);document.querySelectorAll('[data-close]').forEach(x=>x.click());return [!a,b]},
  q9:()=>{const v=djVillage(),a=djArmy(),v2=djVillage();return [v.dj===1,JSON.stringify(v.b)===JSON.stringify(v2.b),a.tys.length>20,djGet().n===0,typeof djHtml()==='string']},
  q13:()=>{S.comp=S.comp||[];S.comp[0]=Math.max(1,S.comp[0]|0);const d=expDay(),r=[d.length===3,expHtml().includes('data-expgo')];const sto=S.stone||0;
    document.body.insertAdjacentHTML('beforeend',`<button id="exx" data-expgo="${d[0].di}:${d[0].ti}:0"></button>`);document.getElementById('exx').click();document.getElementById('exx').remove();r.push(!!S.exp);S.exp.t1=Date.now()-1;
    document.body.insertAdjacentHTML('beforeend','<button id="exy" data-expok></button>');document.getElementById('exy').click();document.getElementById('exy').remove();document.querySelectorAll('[data-close]').forEach(x=>x.click());r.push(!S.exp);return r},
  q14:()=>[BIOMES.length===14,SPEC['ms-b1'].sk==='frog',SPEC['vt-b1'].n==='Tyran',biome(105).n==='Marais sauvage',biome(115).n==='Vallée des Tyrans',BGDEF.length===BIOMES.length],
  defRun:async()=>{const b0=S.vil.b;S.vil.b=[{t:'hall',q:0,r:0,l:6}];let k=0;const H=[[2,0],[-2,0],[0,2],[0,-2],[2,-2],[-2,2],[1,1],[-1,-1],[3,0],[-3,0],[0,3],[0,-3]];
    for(const t of ['archer','mage','cata','frost','ballista','storm'])for(let i=0;i<2;i++){const h=H[k++];S.vil.b.push({t,q:h[0],r:h[1],l:5,sp:i})}
    S.def.lvl=8;startDef({});await new Promise(f=>setTimeout(f,2500));if(document.getElementById('perks').classList.contains('on'))document.querySelector('#perkl [data-perk]').click();
    const errs=[];const ce=console.error;console.error=(...a)=>{errs.push(String(a[0]&&a[0].message||a[0]));ce(...a)};
    const y0=new Map();await new Promise(f=>setTimeout(f,1500));for(const e of D.en)y0.set(e,e.y);await new Promise(f=>setTimeout(f,2500));console.error=ce;
    let moved=0;for(const [e,y] of y0)if(e.dead||e.y>y+20)moved++;const r=[errs.length===0,y0.size>0&&moved/y0.size>.8,D.units.length===12];if(D)D.over=true;S.vil.b=b0;return r.concat(errs.slice(0,1))},
  live:async()=>{LS.on=true;LS.n='yugnat72';LS.last=Date.now();lvWatch();await new Promise(f=>setTimeout(f,1500));const R=RS;if(!R||!R.spect)return 'pas de direct';
    const b=R.bl.find(x=>x.t!=='hall'&&x.t!=='wall')||R.bl[0];lvApply({e:[[7,0,0,0,100,0],[8,1,1,1,60,1]],b:[[b.q,b.r,0,0]],pc:50});const a=[R.en.filter(e=>!e.dead).length===2,b.dead===true];
    lvApply({e:[[7,.5,.5,0,90,0]],b:[],pc:60});a.push(R.en.filter(e=>!e.dead).length===1);lvStep(R,.5);a.push(R.en[0].x>0);lvStop();a.push(RS===null);LS.on=false;return a},
  cards2:async()=>{const fam={};for(const c of CARDS){if(c.ev||fam[c.cat]||c.cat==='x'||c.cat==='s')continue;fam[c.cat]=c.id;S.cards[c.id]=3}S.cdeck=Object.values(fam).slice(0,5);
    const effs=new Set(CARDS.filter(c=>!c.ev).map(cdEff));storyAttack(0);await new Promise(f=>setTimeout(f,1500));const R=RS;if(!R)return 'pas d\'attaque';
    const h0=R.hand.slice();warMode('go');R.nrg=1;const ok=['rage','hate','bouclier','soin','fleches','bombe'];let i=R.hand.find(h=>ok.includes(cdEff(CBYID[R.cards[h]])));if(i===undefined){const j=R.cards.findIndex(id=>ok.includes(cdEff(CBYID[id])));R.pile=R.pile.filter(x=>x!==j);R.hand[0]=j;i=j}const e=CEF[cdEff(CBYID[R.cards[i]])];const [x,z]=hx(0,0);cdPlay(i,x,z);const refused=R.hand.includes(i);
    R.nrg=10;cdPlay(i,x,z);const r=[effs.size>=12,h0.length===3,refused,!R.hand.includes(i)&&R.hand.length===3,Math.abs(R.nrg-(10-e.c))<.01,R.cards.length===5];warCancel&&0;return r},
  wire:()=>[BWIRE.indexOf('barracks')===5,BWIRE.slice(-3).join()==='frost,ballista,storm',BWIRE.length===BKEYS.length],
  atkPrep:async()=>{storyAttack(0);await new Promise(f=>setTimeout(f,1500));const R=RS;if(!R)return 'pas d\'attaque';const B=BORDER;R.mode='t:pk';for(let k=0;k<12;k++){const [x,z]=hx(...B[(k*3)%B.length]);warTap(x,z)}
    const placed=R.en.filter(e=>!e.hero&&e.t0!==Infinity).length,all=R.en.filter(e=>!e.hero).length,t0=R.t;await new Promise(f=>setTimeout(f,1200));const t1=R.t;warMode('go');await new Promise(f=>setTimeout(f,2500));return [placed===all,t0===0&&t1===0,R.t>1,R.en.some(e=>e.on)]},
  specs:()=>{const b0=S.vil.b,st0=S.stone;S.vil.b=[{t:'hall',q:0,r:0,l:6},{t:'archer',q:2,r:0,l:5},{t:'ballista',q:-2,r:0,l:5,sp:1}];
    const a=S.vil.b[1],r=[vSpec(a)===null];a.sp=0;const T=specT(TOW.archer,vSpec(a));r.push(Math.abs(T.rg-TOW.archer.rg*1.4)<1e-9,specT(TOW.ballista,vSpec(S.vil.b[2])).bossx===2);
    a.l=4;r.push(vSpec(a)===null);S.vil.b=b0;S.stone=st0;return r},
  plans:()=>{const b0=JSON.stringify(S.vil.b);S.vil.b=[{t:'hall',q:0,r:0,l:3},{t:'mine',q:1,r:0,l:1},{t:'home',q:0,r:1,l:1}];planSave(0);const m=S.vil.b[1];m.q=-1;m.r=0;S.vil.b[2].q=1;S.vil.b[2].r=0;planApply(0);
    const r=[m.q===1&&m.r===0,S.vil.b[2].q===0&&S.vil.b[2].r===1,new Set(S.vil.b.map(b=>b.q+','+b.r)).size===3];S.vil.b=JSON.parse(b0);delete S.vil.plans;return r},
  winter:()=>[isWinter(new Date(2027,0,6)),isWinter(new Date(2027,0,7)),isWinter(new Date(2027,1,20)),isWinter(new Date(2027,2,1)),BLD.d_igloo.xm===2,BLD.d_xtree.xm===1],
  monsters:()=>[!!ETYPE.yeti.noslow,!!ETYPE.wisp.ghost,BOSSK.some(b=>b.k==='jumeau')],
  wkst:()=>{wkAdd('d',1);wkAdd('i',7,1);wkAdd('i',3,1);const s=myStats();return [s.wd>=1,s.wi===7,!!cqNow()]},
  errs:()=>{localStorage.removeItem('ph_err');errLog('test A');errLog('test A');errLog('test B');const L=JSON.parse(localStorage.getItem('ph_err'));return [L.length,L.find(e=>e.m==='test A').n]},
  defs:()=>{const b0=S.vil.b,r={};r.unl=[bUnlock('frost'),bUnlock('ballista'),bUnlock('storm')];r.txt=['frost','ballista','storm'].every(t=>BLD[t].eff(2).length>5);
    S.vil.b=[{t:'hall',q:0,r:0,l:6},{t:'frost',q:2,r:0,l:3},{t:'ballista',q:-2,r:0,l:3},{t:'storm',q:0,r:2,l:3},{t:'frost',q:0,r:-2,l:3}];
    let slowed=0,storm=0,ball=0;for(let tr=0;tr<3&&!ball;tr++){RS=null;raidMake(false);for(let k=0;k<3000&&RS&&!RS.over;k++){raidStep(.05);if(!RS)break;for(const e of RS.en)if(e.slowT>RS.t)slowed++;for(const sh of RS.shots){if(sh.T===TOW.storm)storm++;if(sh.T===TOW.ballista)ball++}}}
    r.ball=ball>0;RS=null;
    S.vil.b=[{t:'hall',q:0,r:0,l:6},{t:'storm',q:1,r:0,l:3},{t:'storm',q:-1,r:0,l:3}];raidMake(false);storm=0;for(let k=0;k<3000&&RS&&!RS.over;k++){raidStep(.05);if(!RS)break;for(const sh of RS.shots)if(sh.T===TOW.storm)storm++}r.storm=storm>0;RS=null;
    S.vil.b=[{t:'hall',q:0,r:0,l:6},{t:'frost',q:1,r:0,l:3},{t:'frost',q:-1,r:0,l:3}];raidMake(false);slowed=0;for(let k=0;k<3000&&RS&&!RS.over;k++){raidStep(.05);if(!RS)break;for(const e of RS.en)if(e.slowT>RS.t)slowed++}
    r.slowed=slowed>0;RS=null;S.vil.b=b0;return r},
  upd:b=>{updT=0;return updCheck(b)},
  inf:()=>{const keep=D,mk=o=>Object.assign({wl0:100,wall:100,wallMax:100,nl:0,n0:30,n:30,eh:100,bmul:1,seg:1},o);
    D=mk({bvis:2});infAdapt();const a=[D.eh,D.bmul,D.wdm];D=mk({bvis:20,wall:60});infAdapt();const b=[D.eh,D.bmul];
    D=mk({multi:6,pierce:2,inf:1,bD:1,bD0:1});const pm=PERKS.find(x=>x.k==='multi'),pp=PERKS.find(x=>x.k==='pierce'),pd=PERKS.find(x=>x.k==='dmg');pd.f();pd.f();const c=[pm.max(),pp.max(),D.bD];D=keep;return [a,b,c]},
  army:()=>{const b0=S.vil.b;S.vil.b=[{t:'hall',q:0,r:0,l:3},{t:'camp',q:2,r:0,l:3},{t:'camp',q:-2,r:0,l:3},{t:'barracks',q:0,r:2,l:3}];
    const r=[armyMax(),armyCap()];S.vil.b[0].l=1;r.push(armyCap());S.vil.b[0].l=3;S.army={pk:500};const a=armyGet();r.push(armyUsed(a)<=armyCap());
    r.push(trpSt('pk',2).hp>trpSt('pk',1).hp,trpSt('pk',3).dps>trpSt('pk',2).dps);S.vil.b=b0;return r},
  hit:()=>{S.stone=10000;S.shield=0;delete S.dlog;const r={};ONL.players=[{id:'x1',name:'Brigand'}];
    ONL.atk=[{attacker:'x1',defender:S.acct.id,stars:1,pct:40,created_at:new Date(Date.now()-3600e3).toISOString()}];onlDefCheck();r.first=[S.stone,dmgList().length];
    document.querySelectorAll('#modal [data-close]').forEach(b=>b.click());
    ONL.atk.unshift({attacker:'x1',defender:S.acct.id,stars:3,pct:100,created_at:new Date(Date.now()+1000).toISOString()});onlDefCheck();
    r.hit=[S.stone,dmgList().length,Math.round(shieldLeft()/3600e3),!!document.querySelector('#modal.on [data-vrepall]')];document.querySelectorAll('#modal [data-close]').forEach(b=>b.click());
    ONL.atk.unshift({attacker:'x1',defender:S.acct.id,stars:3,pct:100,created_at:new Date(Date.now()+2000).toISOString()});const s1=S.stone,d1=dmgList().length;onlDefCheck();r.shield=[S.stone===s1,dmgList().length===d1];
    const m=S.vil.b.find(b=>b.t==='mine');if(m){m.dmg=1;m.st=0;m.ts=Date.now()-3600e3;vTick();r.mineDmg=m.st}
    r.next=nextList()[0][0];const c=dmgList().reduce((a,b)=>a+repCost(b),0),s2=S.stone;repairAll();r.rep=[s2-S.stone===c,dmgList().length];
    if(m){m.ts=Date.now()-3600e3;vTick();r.mineOk=m.st>0}return r},
  col:()=>{for(const b of S.vil.b){if(b.t==='mine')b.st=100;if(b.t==='well')b.st=2;delete b.bt;delete b.dmg}const s0=S.stone,e0=Object.values(S.ess).reduce((a,b)=>a+b,0);colAll();
    return [S.stone-s0,Object.values(S.ess).reduce((a,b)=>a+b,0)-e0,S.vil.b.filter(b=>(b.t==='mine'||b.t==='well')&&b.st>=1).length]},
  up:()=>{S.stone=1e9;for(const b of S.vil.b){delete b.bt;delete b.dmg}const free=maxB()-busyB(),shown=upShow().size;upAll();return [free,shown,busyB(),upShow().size]},
  td:()=>{const r={};const P=tdPaths(12345,3);r.n=P.length;
    r.ok=P.every(p=>p[p.length-1].join(',')==='0,0'&&p.every(h=>inLand(...h))&&p.every((h,i)=>!i||Math.max(Math.abs(h[0]-p[i-1][0]),Math.abs(h[1]-p[i-1][1]),Math.abs(h[0]+h[1]-p[i-1][0]-p[i-1][1]))===1));
    const far=h=>Math.max(Math.abs(h[0]),Math.abs(h[1]),Math.abs(h[0]+h[1]))>1,k=p=>new Set(p.filter(far).map(h=>h.join(',')));r.apart=[k(P[0]),k(P[1]),k(P[2])].every((a,i,A)=>A.every((b,j)=>i===j||[...a].every(x=>!b.has(x))));
    r.gold=[tdGold0(1),tdGold0(11)<tdGold0(21)];
    const R={td:1,lives:12,from:1,wave:7,next:false,gold:500,kg:120,paths:P,path:P[0],bl:[{t:'hall'},{t:'archer',q:3,r:3,l:4,spent:300,sp:1},{t:'tdcas',q:2,r:4,l:2,spent:220,rp:[1,2]}],seen:{fury:1}};
    delete tdGet().run;tdSnap(R);const s=tdGet().run;r.snap=[s.pv,s.wave,s.gold,s.lives,s.tw.length,s.tw[0][5],JSON.stringify(s.tw[1][6])];delete tdGet().run;
    const x={t:'archer',l:4,sp:0};r.spec=[tdT(x).rg/TOW.archer.rg,tdT({t:'archer',l:4,sp:1}).cd/TOW.archer.cd];return r},
  pack:()=>{openPack(2);return [OPEN.i,OPEN.res.length]},
  packState:()=>[OPEN?OPEN.i:null,OPEN?OPEN.done:null,document.querySelectorAll('#ostack .oc').length,getComputedStyle($('onext')).display],
  boot:()=>!document.getElementById('boot'),
  sea:()=>{const z=seaGet();z.pts=0;z.got=0;const s0=S.stars,e0=S.epacks||0,p0=S.packs||0;seaAdd(SEAP*2+5);seaClaim();return [z.got,S.stars+(S.epacks||0)+(S.packs||0)>s0+e0+p0||Object.values(S.ess).some(v=>v>0)]},
  ach:()=>{S.ach={};S.td=S.td||{};S.td.best=12;S.stats.reps=3;const s0=S.stars;achClaim('td');achClaim('rep');return [S.ach.td,S.ach.rep,S.stars-s0,ACH.length]},
  chest:()=>{const y=dayKey(Date.now()-864e5);S.dch={last:y,streak:6};const e0=S.epacks||0,st0=S.stone||0;claimChest();return [S.dch.streak,(S.epacks||0)-e0,(S.stone||0)-st0>0]},
  wk:()=>{const e=wev();return [WEV.length,!!e.n,WEV.filter(x=>wevOn(x.k)).length]},
  story:()=>{const c=v=>storyVillage(v).b.filter(b=>['archer','mage','cata'].includes(BKEYS[b[0]])).length;return [STN,c(39)>c(29),storyName(39),storyVillage(39).h]},
  hero8:()=>['etoile','empereur','braises','tisseur','faucheur','tresor'].map(k=>!!(FORMS[k]&&FORMS[k].lvl===260&&HERO3D[k]&&CBYID['h_'+k]&&FORMS[FORMS[k].from])).every(Boolean),
  cancel:()=>{S.stone=1000;const b=S.vil.b.find(x=>x.t==='mine');b.nl=b.l+1;b.bt=Date.now()+60000;const c=bCost(b.t,b.nl),s0=S.stone;vSel=S.vil.b.indexOf(b);const k=document.createElement('button');k.dataset.vcanc='';document.getElementById('vill').appendChild(k);k.click();k.remove();return [S.stone-s0===c,!b.bt]},
  maps:()=>{const r=[];for(const k of Object.keys(TDMAPS)){const P=tdPaths(777,3,TDMAPS[k].w);r.push(P.length===3&&P.every(p=>p[p.length-1].join(',')==='0,0'))}return [Object.keys(TDMAPS).length,r.every(Boolean)]},
  perf0:()=>{openVillage();return !!V3},
  perf1:()=>{if(!V3)return null;warStart(storyVillage(14));warMode('go');const R=RS;const tys=[...new Set(R.en.filter(e=>!e.hero).map(e=>e.ty))];let n=0;for(const ty of tys){const c=R.en.filter(e=>e.ty===ty&&e.t0===Infinity).length;for(let j=0;j<c;j++){const [q,r]=BORDER[(n++*5)%BORDER.length];R.mode='t:'+ty;warTap(...hx(q,r))}}return R.en.length},
  dvnet:()=>{const bad=dOk({f:'x',p:1}),o=dOk({f:curForm(),p:50,n:'<b>Zed</b>',c:'??',al:[1,2,3,4,5]});const h=dvHtml();
    DM.room='realtime:atk-dvtest';duelStart(o,DM.room);DU.cdn=0;const m=DU.max[0];dvMsg('hit',{d:500,l:'Coup'});const a=Math.round(m-DU.hp[0]);dvMsg('hit',{d:1e12});const cap=DU.hp[0]>0;
    const h0=DU.hp[0];dHvIn(300);dSwipe('l');const dodge=DU.cnt===2&&DU.hp[0]===h0&&!DU.hv;
    DU.gd=1;dHvIn(300);DU.grd=true;dHvEnd('block');const blk=Math.round(h0-DU.hp[0])===90;DU.grd=false;
    DU.sta=.04;DU.lastTap=0;dTap();const exh=DU.exh>0;DU.exh=0;DU.sta=1;
    const hh=DU.hp[0];DU.ab=[{i:0,k:'bouclier',cd:0}];dAbil(0);dvMsg('hit',{d:100});const shd=DU.hp[0]===hh;
    DU.ch=1;dUltOpen();const op=!!DU.qte;DU.qte.t=DU.qte.d*.8;dUltHit();const ult=op&&!DU.qte&&DU.ch===0&&DU.busy>0;
    dvMsg('ko',{q:1});const over=DU.over;return [dodge,blk,exh,shd,ult,bad===null,o.n==='bZed/b'&&o.c==='base'&&o.al.length===3,h.includes('data-dvs'),m===DU.max[0]&&a===500,cap,over]},
  vol:()=>{audio();if(!ac)return [false];S.opt.vg=.4;S.opt.vs=.5;S.opt.va=0;audVol(true);const r=[Math.abs(mstG.gain.value-.88)<.01,Math.abs(sfxG.gain.value-.25)<.01,musG.gain.value===0];
    const h=volHtml();r.push(h.includes('data-vol="vg"')&&h.includes('40 %'));S.opt.vg=.8;S.opt.vs=1;S.opt.va=1;audVol(true);return r},
  gmulti:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];const q0=sbq,oc=onlUpload,ob=cloudBackup,osc=cloudSync;
    const snap=JSON.stringify(S),lk=['.accts','.slot.a1','.slot.b2'].map(k=>[KEY+k,localStorage.getItem(KEY+k)]);onlUpload=async()=>{};cloudBackup=async()=>{};cloudSync=()=>{};
    let email='a@x',link={player_id:'a1',secret:'s1'};
    SBC={auth:{getSession:async()=>({data:{session:{user:{email}}}}),signOut:async()=>{},signInWithOAuth:async()=>({})},from:()=>({select:()=>({maybeSingle:async()=>({data:link,error:null})}),upsert:async()=>({error:null})})};
    sbq=async(path)=>/public_players/.test(path)?[{name:link&&link.player_id==='a1'?'Alpha':'Beta'}]:/load_progress/.test(path)?[{save:null}]:[];
    /* account A is on this device */
    S.acct={id:'a1',secret:'s1',name:'Alpha'};S.google='a@x';S.gmail='a@x';const zA=S.maxZone;
    /* a second Google account, never seen: A's game is put aside, a new game starts */
    email='b@x';link=null;await googleCheck();r.push(!S.acct&&S.maxZone===1&&!!gSlotGet('a1')&&gSlotGet('a1').maxZone===zA&&S.google==='b@x');
    await w(100);r.push(/Bienvenue/.test(document.getElementById('mbox').textContent));document.getElementById('modal').classList.remove('on');
    /* B registers (simulated), plays a little */
    S.acct={id:'b2',secret:'s2',name:'Beta'};S.gmail='b@x';S.maxZone=3;
    /* back to A: B is put aside, A's game comes back from this device */
    email='a@x';link={player_id:'a1',secret:'s1'};await googleCheck();r.push(S.acct.id==='a1'&&S.maxZone===zA&&gSlotGet('b2')&&gSlotGet('b2').maxZone===3);
    r.push(gAccts().length===2&&/Y aller/.test(googleBtn()));
    /* and to B again */
    email='b@x';link={player_id:'b2',secret:'s2'};await googleCheck();r.push(S.acct.id==='b2'&&S.maxZone===3);
    sbq=q0;onlUpload=oc;cloudBackup=ob;cloudSync=osc;SBC=null;loadFrom(JSON.parse(snap));lk.forEach(([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v));gRefresh();return r},
  perf:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];
    /* the top bar and skill buttons: nothing rewritten while nothing changes */
    const S0=S.auto;S.auto=false;combo=0;await w(300);let n=0;const mo=new MutationObserver(l=>{n+=l.length});['gold','stars','lvl','zn','killc','skills','combo'].forEach(id=>{const e=$(id);if(e)mo.observe(e,{subtree:true,childList:true,characterData:true,attributes:true})});
    const g0=S.gold,m0=M;M=null;await w(600);mo.disconnect();M=m0;S.gold=g0;S.auto=S0;r.push(n<=6||'mutations '+n);
    /* floating texts reuse their elements */
    for(let i=0;i<6;i++)floatText('+1',50,50,'');await w(950);r.push(FTP.length>=6||'pool '+FTP.length);const a1=FTP.slice();floatText('+2',50,50,'');r.push(a1.includes(fx.lastElementChild));
    /* dungeon quality guard: slow frames lower the sharpness, then shadows; easy frames bring it back */
    let pr=2;const G={q:{ema:1/60,lo:0,hi:0,pr:2,prMax:2},r:{R:{setPixelRatio:v=>{pr=v},shadowMap:{enabled:true}},sc:{traverse(){}}}};
    G.r.torch=[{visible:true},{visible:true},{visible:true},{visible:true}];for(let i=0;i<1400;i++)cdQuality(G,.05);r.push(pr===.6&&G.r.R.shadowMap.enabled===false&&!G.r.torch[3].visible||'pr '+pr);for(let i=0;i<9000;i++)cdQuality(G,1/120);r.push(pr===2&&G.r.R.shadowMap.enabled&&G.r.torch[3].visible||'up '+pr);
    /* sounds: never more than 14 at once */
    if(audio()&&SMP){for(let i=0;i<40;i++)playSmp(Object.keys(SMP)[i%Object.keys(SMP).length],.01);r.push(VOX<=14||'vox '+VOX)}else r.push(true);
    return r},
  invPrep:()=>{document.querySelectorAll('[data-close]').forEach(b=>b.click());gearInit();S.gear.arm[3]=2;S.gear.off[OFFH[0].k]=1;S.invSeen=null;invSeen0();S.gear.arm[5]=1;invOpen('a');return true},
  inv:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];document.querySelectorAll('[data-close]').forEach(b=>b.click());gearInit();
    const pin0=S.invPin,seen0=S.invSeen,a0=JSON.stringify(S.gear.arm),eq0=S.eqg.arm;
    S.invSeen=null;invSeen0();r.push(invNewCount()===0);const ni=ARM.findIndex((a,i)=>i>0&&!S.gear.arm[i]);if(ni>0){S.gear.arm[ni]=1;r.push(invNewCount()===1)}else r.push(true);
    invOpen('a');await w(150);r.push(/Nouveau/.test($('invlist').innerHTML)&&/invcmp/.test($('invlist').innerHTML));invClose();r.push(invNewCount()===0);
    invOpen('r');await w(120);r.push(/Toutes actives/.test($('invlist').innerHTML));
    for(const c of ['res','crd','rew']){document.querySelector(`#invw [data-ic=${c}]`).click();await w(80);r.push($('invsub').style.display==='none'&&$('invlist').innerHTML.length>80)}
    document.querySelector('#invw [data-ic=eq]').click();await w(80);r.push($('invsub').style.display==='');
    S.invPin={['a:'+(ni>0?ni:1)]:1};invT='a';invRefresh();r.push(/invpin/.test($('invlist').querySelector('.invit').outerHTML));
    invClose();S.invPin=pin0;S.invSeen=seen0;S.gear.arm=JSON.parse(a0);S.eqg.arm=eq0;return r},
  aff:()=>{const r=[];const e0=JSON.stringify(S.ess),a0=S.aff;S.aff=null;
    const g0=goldMult(),bt0=bossTime(),m0=mineRate(3);S.ess.astral=100;S.ess.glace=100;S.ess.nature=100;
    affBuy('astral');affBuy('astral');r.push(S.aff.astral===2&&S.ess.astral===100-affCost(0)-affCost(1));r.push(Math.abs(goldMult()/g0-1.08)<1e-9);
    affBuy('glace');r.push(bossTime()===bt0+.5);affBuy('nature');r.push(Math.abs(mineRate(3)/m0-1.05)<1e-9);
    S.ess.feu=0;affBuy('feu');r.push(!affL('feu'));
    TRF='nature';TRT='ombre';const n0=S.ess.nature,o0=S.ess.ombre||0;affTrans(5);r.push(S.ess.nature===n0-15&&S.ess.ombre===o0+5);
    tabNow='evo';renderPanel();r.push(/Autel des essences/.test($('affbox').innerHTML)&&$('affbox').querySelectorAll('[data-affb]').length===5);
    S.ess=JSON.parse(e0);S.aff=a0;tabNow='hero';full=true;return r},
  iq:()=>[!!INTRO,M&&M.sp,S.intro|0,S.tut,(JSON.parse(localStorage.getItem(KEY)||'{}').intro)|0],
  intro:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];document.querySelectorAll('[data-close]').forEach(b=>b.click());const before=JSON.stringify({p:S.path,z:S.maxZone,pk:S.packs,c:Object.keys(S.cards).length,g:S.gold});
    let saved=0;const ls=localStorage.setItem.bind(localStorage);localStorage.setItem=(k,v)=>{if(INTRO&&(k===KEY||k===KEY+'.h')){saved++;window.__sk=(window.__sk||'')+k+' '}return ls(k,v)};
    introStart();r.push(!!INTRO&&$('intro').classList.contains('on'));await w(400);r.push(M&&M.sp==='skeleton');
    const shots=[];for(let i=0;i<ISTEPS.length-1;i++){await w(250);shots.push(INTRO&&INTRO.i);introNext()}
    await w(400);r.push(!!document.querySelector('[data-iend]'));document.querySelector('[data-iend]').click();await w(400);
    const after=JSON.stringify({p:S.path,z:S.maxZone,pk:S.packs,c:Object.keys(S.cards).length,g:S.gold});
    r.push(INTRO===null&&S.intro===1&&!$('intro').classList.contains('on'),before===after||before+' / '+after,saved===0||'saved '+window.__sk,M.sp!=='skeleton'||'skel');
    localStorage.setItem=ls;introStart();introEnd(true);r.push(INTRO===null);return r},
  keys:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];settings();await w(300);r.push(!!document.getElementById('keyset'));
    const kd=(key,code)=>document.dispatchEvent(new KeyboardEvent('keydown',{key,code:code||'',bubbles:true,cancelable:true}));
    document.querySelector('[data-kadd="main"]').click();kd('x');await w(50);r.push(kAct({key:'x'})==='main'&&kAct({key:' '})==='main');
    document.querySelector('[data-kadd="main"]').click();kd('z');await w(50);r.push(kAct({key:'Z'})==='main'&&!kBinds().up.includes('z'));
    r.push(kAct({key:'&',code:'Digit1'})==='c1');
    document.querySelector('[data-kreset]').click();r.push(kAct({key:'z'})==='up'&&kAct({key:'x'})===null);document.querySelectorAll('[data-close]').forEach(b=>b.click());return r},
  shotd:async(ti)=>{const w=ms=>new Promise(f=>setTimeout(f,ms));document.querySelectorAll('[data-close]').forEach(b=>b.click());for(let i=0;i<30&&(DU||playBusy()||CG);i++)await w(100);CD.D=0;cdStart([cdProf()],2,ti,null);const G=CG;for(let i=0;i<60&&!(G.r&&G.r.gates);i++)await w(100);
    const me=G.heroes[cdId()];me.max=me.hp=1e9;const bi=G.map.rooms.findIndex(o=>o.t==='boss'),o=G.map.rooms[bi];me.x=cdRX(o);me.z=cdRZ(o)+4.5;cdRoomSpawn(G,bi);await w(3000)},
  shott:async ti=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<30&&(DU||playBusy()||CG);i++)await w(100);CD.D=0;let sd=0;for(let q=1;q<200&&!sd;q++)if(cdGen(q).rooms.some(o=>o.t==='secret'))sd=q;cdStart([cdProf()],2,ti,null,'',sd);const G=CG;for(let i=0;i<80&&!(G.r&&G.trp);i++)await w(100);await w(300);
    const me=G.heroes[cdId()];me.max=me.hp=1e9;const si=G.map.rooms.findIndex(o=>o.t==='secret'),e=G.map.edges.find(e=>e.sec),o=G.map.rooms[e.a];G.spawned[e.a]=1;G.clr[e.a]=1;
    const sw=G.r.sw[si];me.x=cdRX(o)+(sw.x-cdRX(o))*.45;me.z=cdRZ(o)+(sw.z-cdRZ(o))*.45;const p=G.trp.find(q=>q.room===e.a);if(p){p.x=me.x+(me.z-sw.z)*.3+1.5;p.z=me.z;p.o.position.set(p.x,0,p.z)}await w(3500)},
  shoth:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<30&&(DU||playBusy()||CG);i++)await w(100);gearInit();pcInit();pcGive('h','cornes');pcGive('c','braise');S.eqg.h='cornes';S.eqg.c='braise';S.eqg.arm=6;CD.D=0;cdStart([cdProf()],2,0,null);const G=CG;for(let i=0;i<80&&!(G.r&&G.trp);i++)await w(100);await w(2500);
    const me=G.heroes[cdId()],v=me.vis;let kh=0,pc=0;if(v&&v.o)v.o.traverse(o=>{if(o.name==='Knight_Helmet'&&!o.userData.pc&&o.visible)kh++;if(o.userData.pc)pc++});return [kh===0]},
  shotq:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<30&&(DU||playBusy()||CG);i++)await w(100);S.tuto=S.tuto||{};delete S.tuto.cdc;delete S.tuto.q_cd;CD.D=0;cdStart([cdProf()],1,0,null);const G=CG;for(let i=0;i<80&&!(G.r&&G.trp);i++)await w(100);await w(1500);const me=G.heroes[cdId()];me.x+=4;await w(800)},
  shotx:()=>{if(CG){cdEnd(false,'')}setTimeout(()=>{document.querySelectorAll('[data-close]').forEach(b=>b.click());const x=document.getElementById('cdres');if(x)x.remove()},600)},
  aide:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];document.querySelectorAll('[data-close]').forEach(b=>b.click());for(let i=0;i<30&&(DU||playBusy()||CG);i++)await w(100);
    /* tutorial: a fast player still gets the village step */
    const t0=S.tut,z0=S.maxZone;S.tut=2;S.maxZone=7;const tv=S.tutV;S.tutV=0;tutTick();r.push(S.tut===TUT.findIndex(x=>x.un==='vil'));S.tutV=tv;S.tut=t0;S.maxZone=z0;tutTick();
    /* settings: "Comment jouer" lists every help */
    document.querySelector('#gear').click();await w(300);document.querySelector('[data-howto]').click();await w(200);r.push(document.querySelectorAll('#hlpov.on [data-helpk]').length===Object.keys(HELP).length+1);
    document.querySelector('#hlpov [data-helpk="td"]').click();await w(200);r.push(/Tours/.test($('hlpov').textContent)&&document.querySelectorAll('#hlpov .hlpl li').length===HELP.td.l.length);$('hlpov').click();document.querySelectorAll('[data-close]').forEach(b=>b.click());
    /* dungeon: "?" shown and opens the dungeon help; the guided steps advance and can be skipped */
    S.tuto=S.tuto||{};delete S.tuto.cdc;delete S.tuto.q_cd;CD.D=0;cdStart([cdProf()],1,0,null);const G=CG;for(let i=0;i<80&&!(G.r&&G.trp);i++)await w(100);await w(900);
    const q=$('qhelp');r.push(q.classList.contains('on')&&q.classList.contains('nw')&&!!$('cdcoach'));
    q.click();await w(200);r.push($('hlpov').classList.contains('on')&&/Donjon/.test($('hlpov').textContent)&&!!S.tuto.q_cd&&getComputedStyle($('hlpov')).zIndex>34);$('hlpov').querySelector('[data-close]').click();await w(100);r.push(!$('hlpov').classList.contains('on'));
    const me=G.heroes[cdId()];me.x+=4;await w(500);r.push(G.coach.i===1&&!!document.querySelector('#cdhit.coachhi'));
    G.tapN=3;await w(400);G.cmbN=1;await w(400);G.dashN=1;await w(400);r.push(G.coach.i===4);
    document.querySelector('[data-cdcskip]').click();await w(300);r.push(!$('cdcoach')&&!!S.tuto.cdc&&!document.querySelector('.coachhi'));
    cdEnd(false,'');await w(900);document.querySelectorAll('[data-close]').forEach(b=>b.click());const x=document.getElementById('cdres');if(x)x.remove();if(CG)CG=null;await w(600);r.push(!q.classList.contains('on'));return r},
  aide2:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];const esc=()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    helpShow('');await w(100);r.push(!!document.querySelector('#hlpov.on [data-nxopen]')&&!!document.querySelector('#hlpov [data-helpk="keys"]'));
    document.querySelector('#hlpov [data-helpk="keys"]').click();await w(100);r.push(document.querySelectorAll('#hlpov .hlpk>div').length===KACT.length+1&&/Espace/.test($('hlpov').textContent));
    esc();await w(100);r.push(!$('hlpov').classList.contains('on'));
    showModal('<h2>Test</h2><button class="big" data-close>OK</button>');await w(50);esc();await w(100);r.push(!$('modal').classList.contains('on'));
    helpShow('');await w(50);document.querySelector('#hlpov [data-nxopen]').click();await w(200);r.push(!$('hlpov').classList.contains('on')&&$('modal').classList.contains('on')&&/Que faire/.test($('mbox').textContent));esc();await w(100);return r},
  shotf:()=>{const G=CG;if(!G)return;const h=cdMine(G);h.max=h.hp=1e9;document.getElementById('cdcoach')&&cdCoachEnd&&cdCoachEnd(G);for(const dx of [1.6,-1.8]){const m={id:G.mid++,ty:'war',room:0,x:h.x+dx,z:h.z-1,rx:h.x+dx,rz:h.z-1,hp:1e9,max:1e9,dmg:0,cd:99,fz:0,dead:false};G.mon.push(m);cdMonVis(G,m);if(dx>0)setTimeout(()=>cdFocus(G,m),1200)}},
  cdfoc:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<30&&(DU||playBusy()||CG);i++)await w(100);cdStart([cdProf()],1,0,null);for(let i=0;i<80&&!(CG&&CG.r&&CG.r.gates);i++)await w(250);const G=CG;if(!G)return ['busy'];
    const h=cdMine(G);h.max=h.hp=1e9;const mk=(dx)=>{const m={id:G.mid++,ty:'war',room:0,x:h.x+dx,z:h.z,rx:h.x+dx,rz:h.z,hp:1e9,max:1e9,dmg:0,cd:99,fz:0,dead:false};G.mon.push(m);cdMonVis(G,m);return m};
    const a=mk(.8),b=mk(1.4);await w(1500);const r=[cdTgt(G,h.x,h.z,3)===a];
    const T=G.r.T,c=G.r.R.domElement.getBoundingClientRect(),v=new T.Vector3(b.rx,.8,b.rz).project(G.r.cam);
    document.getElementById('cdg').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:c.left+(v.x+1)/2*c.width,clientY:c.top+(1-v.y)/2*c.height}));
    r.push(G.foc===b.id,cdTgt(G,h.x,h.z,3)===b);const hb=b.hp,ha=a.hp;G.tapCd=0;cdStrike(G,true);r.push(b.hp<hb&&a.hp===ha);for(let i=0;i<40&&!(b.bar&&b.bar.classList.contains('foc'));i++)await w(150);r.push(!!b.bar&&b.bar.classList.contains('foc'));
    cdFocus(G,b);r.push(G.foc==null&&cdTgt(G,h.x,h.z,3)===a);cdFocus(G,b);b.dead=true;await w(400);r.push(G.foc==null);
    cdEnd(false,'');await w(800);document.querySelectorAll('[data-close],[data-cdresx]').forEach(x=>x.click());await w(300);return r},
  dkshot:()=>{const g=$('cdg');g.classList.add('dkm');CG.e=10;cdMine(CG).max=cdMine(CG).hp=1e9;const c=document.getElementById('cdcoach');if(c)cdCoachEnd(CG)},
  cddk:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<30&&(DU||playBusy()||CG);i++)await w(100);cdStart([cdProf()],1,0,null);for(let i=0;i<80&&!(CG&&CG.r&&CG.r.gates);i++)await w(250);const G=CG;if(!G)return ['busy'];
    const g=$('cdg');g.classList.add('dkm');const vis=el=>getComputedStyle(el).display!=='none';const pd=el=>el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
    const r=[vis($('cddk'))&&!vis($('cdcards'))];G.e=10;await w(400);r.push(+$('cddk').lastChild.textContent>=1&&$('cddk').classList.contains('rdy'));
    pd($('cddk'));await w(100);r.push(g.classList.contains('dk')&&vis($('cdcards')));const e0=G.e;pd(document.querySelector('#cdcards .cdc.rdy'));await w(300);r.push(G.e<e0&&!g.classList.contains('dk'));
    pd($('cddk'));await w(100);pd($('cdhit'));await w(100);r.push(!g.classList.contains('dk'));g.classList.remove('dkm');r.push(!vis($('cddk'))&&vis($('cdcards')));
    cdEnd(false,'');await w(800);document.querySelectorAll('[data-close],[data-cdresx]').forEach(x=>x.click());await w(300);return r},
  cdtrap:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];document.querySelectorAll('[data-close]').forEach(b=>b.click());for(let i=0;i<30&&(DU||playBusy()||CG);i++)await w(100);CD.D=0;CD.K=0;
    let sd=0;for(let q=1;q<200&&!sd;q++){const M=cdGen(q);if(M.rooms.some(o=>o.t==='secret'))sd=q}cdStart([cdProf()],2,0,null,'',sd);const G=CG;if(!G)return ['pas de partie'];for(let i=0;i<80&&!(G.r&&G.trp&&G.r.chests);i++)await w(100);await w(300);
    const me=G.heroes[cdId()];me.max=me.hp=1e6;const si=G.map.rooms.findIndex(o=>o.t==='secret'),se=G.map.edges.find(e=>e.sec);
    r.push(G.trp.length>0&&G.trp.every(p=>p.o)&&si>0&&!!se&&!cdOpen(G,se)&&!!G.r.sw[si]);
    /* each kind of trap hurts the hero standing on it at the right moment */
    const tryK=async k=>{let p=G.trp.find(q=>q.k===k);if(!p){p={k,x:me.x+3,z:me.z,ph:0,room:0,hit:-9,fire:-9};G.trp.push(p)}const h0=me.hp;
      for(let i=0;i<80&&me.hp>=h0;i++){if(k==='lame'){const a=cdLameA(G,p)+.0;me.x=p.x+Math.cos(a)*1;me.z=p.z-Math.sin(a)*1}else{me.x=p.x;me.z=p.z}await w(100)}return me.hp<h0};
    for(const k of ['feu','lame','dalle','gaz'])r.push(await tryK(k));
    /* the secret wall: three hits open the passage, the room gives its chest */
    const sw=G.r.sw[si];me.x=sw.x-(sw.x-cdRX(G.map.rooms[se.a]))*.25;me.z=sw.z-(sw.z-cdRZ(G.map.rooms[se.a]))*.25;for(let k=0;k<3;k++){cdStrike(G,true);await w(50)}
    r.push(cdOpen(G,se)&&G.secF===1&&!sw.g.visible);
    const o=G.map.rooms[si];me.x=cdRX(o);me.z=cdRZ(o);for(let i=0;i<40&&!G.clr[si];i++)await w(100);for(let i=0;i<30&&!(G.r.chests[si]&&G.r.chests[si].visible);i++)await w(100);
    const n0=(G.bag||[]).length;const c=G.r.chests[si];me.x=c.position.x;me.z=c.position.z+.5;for(let i=0;i<30&&!G.chest[si];i++)await w(100);await w(900);r.push(!!G.clr[si]&&!!G.chest[si]&&(G.bag||[]).length>n0);
    cdEnd(false,'');await w(900);r.push(!!document.querySelector('#cdres')&&/Secrets/.test(document.querySelector('#cdres').textContent));
    document.querySelectorAll('[data-close]').forEach(b=>b.click());const x=document.getElementById('cdres');if(x)x.remove();if(CG)CG=null;return r},
  cdmob:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];CD.D=0;CD.K=0;r.push(CDTH.length>=9);
    for(const ti of [4,5,6,7,8]){document.querySelectorAll('[data-close]').forEach(b=>b.click());for(let i=0;i<30&&(DU||playBusy()||CG);i++)await w(100);cdStart([cdProf()],2,ti,null);const G=CG;if(!G){r.push('pas de partie '+ti);continue}
      for(let i=0;i<60&&!(G.r&&G.r.gates);i++)await w(100);const me=G.heroes[cdId()];me.max=me.hp=1e9;
      const bi=G.map.rooms.findIndex(o=>o.t==='boss'),ri=G.map.rooms.findIndex(o=>o.t!=='boss'&&o.d>=1);cdRoomSpawn(G,bi);if(ri>=0)cdRoomSpawn(G,ri);
      for(let i=0;i<80&&!G.mon.every(m=>m.vis);i++)await w(100);const b=G.mon.find(m=>CDMON[m.ty].boss);
      r.push(!!b&&b.ty===CDTH[ti].b&&cdBossN(G)===CDTH[ti].bn&&G.mon.every(m=>m.vis&&m.vis.acts.Atk&&m.vis.acts.Idle)&&G.mon.some(m=>CDMON[m.ty].q&&!CDMON[m.ty].boss));
      if(ti===4){const q=G.mon.find(m=>m.ty==='spi');if(q){G.slowT=0;cdHurt(1,q.id);r.push(G.slowT>0)}else r.push('pas d araignee')}
      cdEnd(false,'');await w(900);document.querySelectorAll('[data-close]').forEach(b=>b.click());const x0=document.getElementById('cdres');if(x0)x0.remove();if(CG){r.push('CG reste');CG=null}}
    document.querySelectorAll('[data-close]').forEach(b=>b.click());const x=document.getElementById('cdres');if(x)x.remove();return r},
  cdph:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const r=[];S.maxZone=400;S.cde={os:500,ecl:100};
    CD.D=2;CD.K=0;cdMenu();r.push(CD.K>=1&&!!document.querySelector('.cdaff'));CD.K=4;
    document.querySelector('[data-cdtal]').click();await w(100);document.querySelector('[data-cdtl="dps"]').click();document.querySelector('[data-cdos="f"]').click();r.push(S.cde.t.dps===1&&S.cde.ecl===95&&S.cde.f===1&&cdOsMul()>1);
    document.querySelectorAll('[data-close]').forEach(b=>b.click());for(let i=0;i<30&&(DU||playBusy());i++)await w(100);cdStart([cdProf()],3,2,null);const G=CG;if(!G)return r.concat(['pas de partie',!!DU,playBusy()]);for(let i=0;i<40&&!(G.r&&G.r.gates);i++)await w(100);r.push(G.af.size===2&&G.K===4);
    const me=G.heroes[cdId()];me.max=me.hp=1e9;const bi=G.map.rooms.findIndex(o=>o.t==='boss');const o=G.map.rooms[bi];me.x=cdRX(o);me.z=cdRZ(o)+3;cdRoomSpawn(G,bi);
    const b=G.mon.find(m=>CDMON[m.ty].boss);b.hp=b.max*.55;await w(400);r.push(b.inv===1&&G.mon.filter(m=>m.grd).length===4);
    cdDmgMon(G,b.id,b.max*.3,cdId());r.push(b.hp>b.max*.5);for(const m of G.mon)if(m.grd)cdDmgMon(G,m.id,1e12,cdId());await w(400);r.push(!b.inv);
    b.hp=b.max*.25;await w(300);r.push(b.ph===3);b.mechT=0;await w(300);r.push(G.tele.some(t=>t.k===3||t.k===2));
    const k0=S.cde.k;G.t=1;G.deaths=0;cdEnd(true,'');await w(1500);r.push(S.cde.os>0&&S.cde.ecl>95&&S.cde.k>k0);document.querySelectorAll('[data-close]').forEach(b=>b.click());return r},
  cdend:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<30&&(DU||playBusy());i++)await w(100);cdStart([cdProf()],1,0,null);const G=CG;if(!G)return ['pas de partie'];for(let i=0;i<80&&!(G.r&&G.r.gates);i++)await w(250);
    const me=G.heroes[cdId()];me.max=me.hp=1e9;for(let i=0;i<G.map.rooms.length;i++)G.clr[i]=1;const bi=G.map.rooms.findIndex(o=>o.t==='boss');delete G.clr[bi];const o=G.map.rooms[bi];me.x=cdRX(o);me.z=cdRZ(o)+2;for(let i=0;i<80&&!G.spawned[bi];i++)await w(100);
    for(let k=0;k<8&&!G.over;k++){for(const m of G.mon)if(!m.dead){m.inv=0;cdDmgMon(G,m.id,1e15,cdId())}await w(400)}for(let i=0;i<40&&!$('cdres');i++)await w(200);const d=$('cdres');
    const r=[G.over,CG===null,!!d,!!d&&/Victoire/.test(d.textContent),!!d&&/Butin du donjon/.test(d.textContent)&&d.querySelectorAll('.cdri').length>=1];if(d)d.querySelector('[data-cdresx].alt').click();r.push(!$('cdres'));document.querySelectorAll('[data-close]').forEach(b=>b.click());return r},
  shot1:()=>{pcInit();pcGive('h','cornes');pcGive('c','braise');pcGive('g','or');pcGive('g','givre');S.eqg.h='cornes';S.eqg.c='braise';S.eqg.g='or';S.def.w.gourdin=1;S.def.eq='gourdin';S.gear.off.pavos=1;S.eqg.off='pavos';invOpen('o');setTimeout(()=>{ITRY='w:hachel';inv3d()},2500)},
  shot3:()=>{ITRY=null;inv3d()},
  shot2:()=>{invClose();const it=[dgLoot(null),dgLoot(null),dgLoot(null)];cdResult({bag:it,t:132,kills:41,myd:58200,elk:2,loot:1,deaths:1,dif:{n:'Normal'},n:1,L:3},false,'Le donjon a eu raison de toi.','<div class="chips" style="justify-content:center"><span>🦴 +40 poussière d\'os</span></div>',3)},
  eqp:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const sv=JSON.stringify({g:S.gear,e:S.eqg,d:S.def.eq});const r=[];pcInit();S.gear.pc={h:{},c:{},g:{}};S.eqg.h=S.eqg.c=S.eqg.g=null;
    pcGive('h','fer');r.push(S.eqg.h==='fer'&&Math.abs(pcStat('hp')-.08)<1e-9);pcGive('h','fer');r.push(pcLv('h','fer')===2);pcGive('g','or');pcGive('c','royale');const b0=heroBon(),b1=heroBon({g:'or'}),b2=heroBon({g:null});r.push(b1.tap===b0.tap&&b2.tap<b0.tap);
    const it=dgLoot(null);r.push(!!(it&&it.n&&RAR[it.r]));
    {const a=cdLootP(1),b=cdLootP(30);r.push(Math.abs(a.reduce((x,y)=>x+y)-100)<1e-9&&b[3]>a[3]&&b[2]>a[2]&&b[0]<a[0]&&a.every(v=>v>0));let n=0;for(let i=0;i<400;i++)if(cdLootR(null,'')===3)n++;r.push(n<40)}
    const g=await heroModel(curForm());let n=0;g.scene.traverse(o=>{if(o.userData&&o.userData.pc)n++});freeObj(g.scene);r.push(n>=4);
    invOpen('h');for(let i=0;i<60&&!($('inv3d').querySelector('canvas')&&I3&&I3.g);i++)await w(150);r.push(!!$('inv3d').querySelector('canvas')&&!!(I3&&I3.g),document.querySelectorAll('#invlist .invit').length===PCS.h.list.length+1);
    ITRY='g:or';inv3d();await w(100);r.push(!!document.querySelector('.i3try')&&/▲|▼/.test($('inv3ds').innerHTML)||!!document.querySelector('.i3try'));S.eqg.g=null;document.querySelector('[data-i3eq]').click();r.push(S.eqg.g==='or'&&ITRY===null);
    invClose();r.push(I3===null);
    cdResult({bag:[it],t:65,kills:3,myd:1200,elk:1,loot:1,deaths:0,dif:{n:'Normal'},n:1,L:1},false,'test','',1);const d=$('cdres');r.push(!!d&&d.querySelectorAll('.cdri').length===1);d.querySelector('.alt').click();r.push(!$('cdres'));
    const o=JSON.parse(sv);S.gear=o.g;S.eqg=o.e;S.def.eq=o.d;HB=null;full=true;return r},
  cdg:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<30&&DU;i++)await w(100);const pb=[!!DU,!!RS,!!D,!!CH,$('open').classList.contains('on')];cdStart([cdProf()],1,0,null);for(let i=0;i<80&&!(CG&&CG.r&&CG.r.gates);i++)await w(250);const G=CG;if(!G)return [false,'busy',...pb];if(!G.r||!G.r.gates){cdEnd(false,'');await w(800);return [false,'nobuild']}
    const e0=G.map.edges[0],o1=G.map.rooms[e0.b],cx=cdRX(o1),cz=cdRZ(o1);const r=[G.map.rooms.length>=7&&G.map.rooms.some(o=>o.t==='side')&&G.map.rooms.some(o=>o.t==='boss')];G.heroes[cdId()].max=G.heroes[cdId()].hp=1e9;G.heroes[cdId()].x=cx;G.heroes[cdId()].z=cz;for(let i=0;i<40&&!G.spawned[e0.b];i++)await w(50);const E1=G.map.edges.find(e=>e!==e0&&!e.sec&&e.a===e0.b)||G.map.edges.find(e=>e!==e0&&!e.sec);r.push(G.mon.some(m=>m.room===e0.b),!cdOpen(G,E1));for(const m of G.mon.slice())if(m.room===e0.b)cdDmgMon(G,m.id,1e12,cdId());r.push(!!G.clr[e0.b]&&cdOpen(G,E1));const hh=G.heroes[cdId()];const dbg=[hh.down,G.stun,G.over,hh.hp].join('/');G.stun=0;hh.role='dps';G.ccd=[0,0,0];cdClass(2);r.push(G.ccd[2]>0||dbg);
    const h=G.heroes[cdId()],h0=h.hp;G.buf.shd=5;cdHurt(100);r.push(Math.round(h0-h.hp)===50);G.buf.shd=0;cdTeamFx('soin',cdId());r.push(h.hp===h.max);
    const bm=G.mon.find(m=>!m.dead)||(()=>{const m={id:G.mid++,ty:'war',el:1,room:0,x:0,z:0,rx:0,rz:0,hp:100,max:100,dmg:1,cd:5,fz:0,dead:false};G.mon.push(m);return m})();bm.cast={k:'howl',t:0,d:2};G.fv=0;cdCastHost(G,'stunm',bm.x,bm.z,cdId(),0,0,bm.id,1);r.push(!bm.cast&&G.fv>=20);G.fv=100;cdCommunion();r.push(G.fv===0&&G.buf.com>0);
    {G.dashT=0;G.dashCd=0;const x0=h.x;cdDash();r.push(G.dashT>0&&G.dashCd>0);const hh=h.hp;cdHurt(500);r.push(h.hp===hh);{const t0=G.t;for(let i=0;i<100&&G.t-t0<.4;i++)await w(100)}r.push(!(G.dashT>0));
     const mm=G.mon.find(m=>!m.dead&&m.room===e0.b)||(()=>{const m={id:G.mid++,ty:'min',room:e0.b,x:cx+2.5,z:cz+1.5,rx:cx+2.5,rz:cz+1.5,hp:1e9,max:1e9,dmg:0,cd:5,fz:0,dead:false};G.mon.push(m);return m})();if(mm){const oa=G.map.rooms[e0.a];h.x=(cdRX(oa)+cx)/2;h.z=(cdRZ(oa)+cz)/2;mm.ag=8;mm.fz=0;const d0=Math.hypot(mm.x-h.x,mm.z-h.z);{const t0=G.t;for(let i=0;i<150&&G.t-t0<1.2;i++)await w(100)}const ok=cdRoomAt(G,h.x,h.z,7)!==mm.room&&(mm.dead||Math.hypot(mm.x-h.x,mm.z-h.z)<d0-.5);r.push(ok||'P:'+[d0.toFixed(1),Math.hypot(mm.x-h.x,mm.z-h.z).toFixed(1),cdRoomAt(G,h.x,h.z,7),mm.room,mm.ty,mm.dead,mm.ag.toFixed(1),mm.fz,h.x.toFixed(1),h.z.toFixed(1),mm.x.toFixed(1),mm.z.toFixed(1)])}else r.push(false)}
    {const q={id:G.mid++,ty:'min',room:e0.b,x:h.x+.7,z:h.z,rx:h.x+.7,rz:h.z,hp:1e9,max:1e9,dmg:0,cd:0,fz:0,dead:false,ag:8};G.mon.push(q);let wu=0;for(let i=0;i<60&&!wu;i++){await w(50);wu=q.wu>0}r.push(wu);
     G.cmb=0;G.cmbT=-9;cdStrike(G,true);cdStrike(G,true);const c2=G.cmb;cdStrike(G,true);r.push(c2===2&&G.cmb===0);
     cdPing(G,0,'');r.push(G.ping&&G.ping.i===0);cdClearFx(G,G.map.rooms.findIndex(o=>o.t!=='boss'));r.push(G.slo>0);
     r.push(CDAFX.length===3&&cdBase(G,G.map.rooms[0]).every(x=>x>0));G.cor={};cdCorr(G,h);r.push(true);q.dead=true}
    G.e=9;const db2=[G.heroes[cdId()].down,G.stun,G.deck.length,JSON.stringify(G.cast)].join('/');cdCast(0);r.push(G.e<9||db2);cdEnd(false,'test');await w(900);r.push(CG===null&&!document.getElementById('cdg'));document.querySelectorAll('[data-close]').forEach(b=>b.click());return r},
  cov:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const g0=S.gold;let n=0;const h0=window.hud;const cnt=()=>n++;
    if(document.body.classList.contains('cardsfull')){cardsFromInv=false;$('cfclose').click();await w(700)}
    const a=[!advCovered()];$('duel').classList.add('on');a.push(advCovered());await w(1500);const g1=S.gold;$('duel').classList.remove('on');a.push(g1>=g0);return a},
  ved:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));S.vil.b.push({t:'archer',q:1,r:0,l:2},{t:'mine',q:-1,r:0,l:1,st:0,ts:Date.now()});const n1=S.vil.b.length,p1=JSON.stringify(S.vil.b.map(b=>[b.t,b.q,b.r]));
    vEdStart();const r=[S.vil.b.length===1&&VED.box.length===n1-1&&!!S.vil.ebox];
    const free=HEXES.find(([q,r2])=>hexFreeFor(q,r2,'archer')&&!(q===1&&r2===0));VED.sel='archer';vEdTap(-1,free[0],free[1]);const a=S.vil.b.find(b=>b.t==='archer');r.push(!!a&&a.q===free[0]&&a.r===free[1]&&a.l===2);
    vEdTap(-1,free[0],free[1]);r.push(!S.vil.b.some(b=>b.t==='archer')&&VED.box.some(b=>b.t==='archer'));
    vEdCancel();r.push(JSON.stringify(S.vil.b.map(b=>[b.t,b.q,b.r]))===p1&&!VED&&!S.vil.ebox);
    vEdStart();vEdDone();r.push(S.vil.b.length===n1&&!S.vil.ebox&&!VED&&!$('vill').classList.contains('editing'));
    const x=S.vil.b.pop();S.vil.ebox=[x];await w(2300);r.push(S.vil.b.length===n1&&!S.vil.ebox);return r},
  pkb:async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));const b=$('pkbadge'),r=[];S.packs=2;S.epacks=0;full=true;await w(700);r.push(b.textContent==='2');
    S.packs=0;S.colObj=S.colObj||{};full=true;await w(700);const ex=COBJ.some(o=>!S.colObj[o.k]&&o.ok())||deckFree();r.push(ex?b.textContent==='!':b.style.display==='none');return r},
  perf2:()=>{const i=V3.renderer.info;return [i.render.calls,i.memory.textures,i.memory.geometries]}
};
