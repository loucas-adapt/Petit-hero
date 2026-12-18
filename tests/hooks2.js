/* hooks for the newer tests (inserted into the game's block, like the hooks of run.js) */
window.__t2={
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
  boot:()=>!document.getElementById('boot')
};
