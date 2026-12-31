/* ---------- tower defense: skeletons walk a winding path to the castle; place and upgrade towers between and during waves ---------- */
const TDT={archer:{n:'Archers',c:60,d:'Tire vite sur le squelette le plus avancé'},mage:{n:'Mage',c:100,d:'Boule de feu : dégâts de zone'},cata:{n:'Catapulte',c:160,d:'Tire très loin, touche les groupes'},
  tdgivre:{n:'Givre',c:80,d:'Ralentit les squelettes de 45 % pendant 2 s'},tdfeu:{n:'Brasier',c:90,d:'Enflamme : brûlure pendant 3 s'},tdbal:{n:'Baliste',c:140,d:'Très longue portée, vise le plus solide'},
  tdecl:{n:'Éclair',c:150,d:'La foudre rebondit sur 3 squelettes de plus'},tdor:{n:'Comptoir',c:120,d:'Ne tire pas : +25 or de siège par vague et par niveau'},tdcas:{n:'Caserne',c:110,d:'3 soldats bloquent le chemin et se battent au corps à corps'}};
/* looks of the tower-defense-only towers (existing library models) */
const TDX={tdgivre:[['building_tower_B_blue'],['q_rock_snow',0,.6,.42,.8]],tdfeu:[['building_tower_A_blue'],['dg_torch',0,.58,.42,1.25]],tdbal:[['building_archeryrange_blue']],tdecl:[['building_church_blue']],tdor:[['building_market_blue']],tdcas:[['building_barracks_blue']]};
const tdGet=()=>{if(!S.td||typeof S.td!=='object')S.td={best:0};if(S.td.best===undefined)S.td.best=0;return S.td};
/* checkpoints every 5 waves: you can start again from the last one reached */
const tdCk=()=>Math.floor(tdGet().best/5)*5;
/* the path: a random but repeatable winding way from the shore to the castle (cheapest route over random tile costs) */
/* several roads from the shore to the castle: two at first, a third opens at wave 15 */
const TDP3=15;
/* each road keeps to its own third of the island, with a few bends, and only meets the others next to the castle */
/* the maps of the towers mode: ground colour, scenery (on tiles you cannot build on), road style and favourite enemies */
const TDMAPS={
  pre:{n:'Prairie',d:'La carte classique, sans surprise.',col:null,deco:[],fav:[],w:.42,sp:1},
  for:{n:'Forêt',d:'Des routes très sinueuses ; spectres et nécromanciens rôdent sous les arbres.',col:0x4f8f3e,op:.42,deco:['qn_commontree_1','qn_birchtree_1','qn_commontree_3','qn_bush_1'],fav:['spectre','heal'],w:.6,sp:1},
  des:{n:'Désert',d:'Des routes droites où les squelettes courent plus vite ; enragés et ossuaires en nombre.',col:0xe2bd78,op:.5,deco:['qn_palmtree_1','qn_palmtree_2','rock_single_A','hw_tree_dead_small'],fav:['fury','split'],w:.25,sp:1.1},
  gla:{n:'Glace',d:'Le froid durcit les squelettes : squelettes de givre et porte-étendards, que le givre ne ralentit pas.',col:0xd4ecff,op:.55,deco:['q_pine_snow','q_rock_snow','q_bush_snow','q_tree_snow'],fav:['frost','banner'],w:.42,sp:1}};
const tdMap=()=>TDMAPS[(RS&&RS.mp)||'pre']||TDMAPS.pre;
function tdTheme(R,g){const M=tdMap();R.blocked=new Set();if(!M.col)return;const T=V3.T,land=[];
  for(let q=-8;q<=8;q++)for(let r=-8;r<=8;r++){if(!inLand(q,r)||R.pset.has(q+','+r)||(q===0&&r===0))continue;land.push([q,r])}
  const im=new T.InstancedMesh(V3.hexGeo,new T.MeshBasicMaterial({color:M.col,transparent:true,opacity:M.op,depthWrite:false}),land.length),m4=new T.Matrix4();
  land.forEach(([q,r],k)=>{const [x,z]=hx(q,r);m4.makeTranslation(x,.045,z);im.setMatrixAt(k,m4)});g.add(im);
  /* scenery far from the roads, so it never takes a good building spot */
  const R2=rng(R.paths[0].length*977+R.paths.length),far=land.filter(([q,r])=>R.pall.every(([a,b])=>Math.max(Math.abs(q-a),Math.abs(r-b),Math.abs(q+r-a-b))>=2));
  for(let k=0;k<Math.min(10,far.length);k++){const i=Math.floor(R2()*far.length),[q,r]=far.splice(i,1)[0];R.blocked.add(q+','+r);
    model(M.deco[k%M.deco.length]).then(o=>{if(!RS||RS!==R||R.over)return;const [x,z]=hx(q,r);o.position.set(x,0,z);o.rotation.y=R2()*6.28;o.scale.setScalar(fitScale?fitScale(o,1.1):1);g.add(o)}).catch(()=>{})}}
function tdLane(R2,a,used,w0){const at=(rad,b)=>{const x=Math.sin(b)*rad*HS*1.73,z=Math.cos(b)*rad*HS*1.73;return hexAt(x,z)},w=w0||.42,s1=R2()<.5?1:-1;
  const pts=[at(5.2,a),at(4.3,a+s1*w),at(3.4,a-s1*w),at(2.4,a+s1*w*.8),at(1.4,a),[0,0]];
  const out=[];for(let i=0;i<pts.length-1;i++)for(const h of hexLine(pts[i],pts[i+1])){const k=h.join(',');if(!out.length||out[out.length-1].join(',')!==k)out.push(h)}
  const seen=new Set(),res=[];for(const h of out){const k=h.join(',');if(seen.has(k)||!inLand(...h))continue;const near=Math.max(Math.abs(h[0]),Math.abs(h[1]),Math.abs(h[0]+h[1]))<=1;
    if(!near&&used.has(k))continue;seen.add(k);res.push(h)}
  /* keep it a connected road: drop a gap by walking straight to the next kept tile */
  const fin=[res[0]];for(let i=1;i<res.length;i++){const p=fin[fin.length-1],h=res[i];if(Math.max(Math.abs(h[0]-p[0]),Math.abs(h[1]-p[1]),Math.abs(h[0]+h[1]-p[0]-p[1]))>1){for(const g of hexLine(p,h).slice(1,-1))fin.push(g)}fin.push(h)}
  return fin}
function tdPaths(L,n,w){const R2=rng(L*31+5),a0=R2()*Math.PI*2,out=[],used=new Set();n=Math.min(3,n);for(let k=0;k<n;k++){const p=tdLane(R2,a0+k*Math.PI*2/n,used,w);if(p.length>4){out.push(p);for(const h of p)used.add(h.join(','))}}return out.length?out:[tdPath(L)]}
const tdNp=R=>Math.min(R.paths.length,R.paths.length>2&&R.wave<TDP3?2:R.paths.length);
function tdPath(L,a1,d1){const R2=rng(4243*L+7),a0=a1!=null?a1:R2()*Math.PI*2,dir=d1||(R2()<.5?1:-1);
  /* a winding road: from the shore around the island through a few waypoints, then to the castle */
  const at=(rad,a)=>{const x=Math.sin(a)*rad*HS*1.73,z=Math.cos(a)*rad*HS*1.73;return hexAt(x,z)};
  const pts=[at(5,a0),at(4,a0+dir*1.4),at(4,a0+dir*2.6),at(2.6,a0+dir*3.6),at(2,a0+dir*4.8),[0,0]];
  const out=[];for(let i=0;i<pts.length-1;i++){const seg=hexLine(pts[i],pts[i+1]);for(const h of seg){const k=h.join(',');if(!out.length||out[out.length-1].join(',')!==k)out.push(h)}}
  /* no tile twice, and stay on the island */
  const seen=new Set(),res=[];for(const h of out){const k=h.join(',');if(seen.has(k)||!inLand(...h))continue;seen.add(k);res.push(h)}return res}
function tdAsk(){if(RS||!V3)return;const c=tdCk(),b=tdGet().best,rn=tdGet().run;
  if(rn){showModal(`<h2>Tours</h2><p>Ta partie t'attend${rn.mp&&rn.mp!=='pre'?` (carte ${TDMAPS[rn.mp].n})`:''} : <b>vague ${rn.wave+1}</b>, ${rn.tw.length} tour${rn.tw.length>1?'s':''}, ${rn.lives} vie${rn.lives>1?'s':''}, ${fmt(rn.gold)} or de siège.</p><button class="big" data-tdrun>Continuer ma partie</button><button class="big alt" data-tdnew style="margin-top:8px">Nouvelle partie</button><p class="note">Une nouvelle partie efface celle en cours. Record : vague ${b}.</p><button class="big alt" data-close style="margin-top:8px">Fermer</button>`);return}
  tdChoose()}
/* a new game: pick the map, and where to start (the last checkpoint or wave 1) */
function tdChoose(){const c=tdCk(),b=tdGet().best;
  showModal(`<h2>Tours : nouvelle partie</h2><p class="note">Record : vague ${b}. Choisis ta carte :</p><div class="tdmaps">${Object.entries(TDMAPS).map(([k,M])=>`<button class="tdmap" data-tdmap="${k}" style="--mc:#${(M.col||0x8fd36a).toString(16).padStart(6,'0')}"><b>${M.n}</b><small>${M.d}</small></button>`).join('')}</div>
  ${c?`<label class="tdw1"><input type="checkbox" id="tdw1"> Repartir de la vague 1 (sinon : vague ${c+1}, ton dernier palier)</label>`:''}<button class="big alt" data-close style="margin-top:8px">Fermer</button>`)}
$('mbox').addEventListener('click',e=>{const r=e.target.closest('[data-tdrun]');if(r){$('modal').classList.remove('on');tdStart(0,tdGet().run);return}
  if(e.target.closest('[data-tdnew]')){tdChoose();return}
  const m=e.target.closest('[data-tdmap]');if(m){const c=tdCk(),w1=$('tdw1')&&$('tdw1').checked;$('modal').classList.remove('on');tdStart(c&&!w1?c+1:1,null,m.dataset.tdmap);return}
  const b=e.target.closest('[data-tdfrom]');if(!b)return;$('modal').classList.remove('on');tdStart(+b.dataset.tdfrom)});
/* starting from a checkpoint gives the siege gold a good player would have earned on the way */
const tdGold0=f=>{let g=120;for(let w=1;w<f;w++)g+=.9*(Math.min(45,7+2*w)*Math.round(5+w*.9)+18+4*w+(w%10===0?40+5*w:0));return Math.round(g)};
function tdStart(from,run,mp){if(RS||!V3)return;setTimeout(()=>sfx('mtd'),300);if(!run)delete tdGet().run;mp=(run&&run.mp)||mp||'pre';if(!TDMAPS[mp])mp='pre';from=Math.max(1,run?run.wave+1:from||1);const L=1+Math.floor((from-1)/10);
  WAR={o:{td:1,n:'Tours'},saved:S.vil,foe:'Tours'};S.vil={b:[{t:'hall',q:0,r:0,l:hallLv0w()}],hex:1,ex:1,pc:[],raid:WAR.saved.raid};
  vSheet='';vSel=-1;vMode=null;vGrid();vBuildBg();syncV3();
  const paths=run&&run.pv===2&&Array.isArray(run.paths)&&run.paths.length?run.paths:tdPaths(Math.floor(Math.random()*1e6),3,TDMAPS[mp].w),path=paths[0],pall=[...new Map(paths.flat().map(h=>[h.join(','),h])).values()],hb={b:S.vil.b[0],t:'hall',q:0,r:0,l:S.vil.b[0].l,hp:1,max:1,cd:1,dead:false};
  RS={td:1,mp,L,en:[],bl:[hb],t:0,T:Infinity,shots:[],live:true,over:false,field:null,res:null,path,paths,pall,pset:new Set(pall.map(h=>h.join(','))),wave:from-1,from:run?run.from||1:from,waves:Infinity,gold:run?run.gold:tdGold0(from),lives:run?run.lives:20,seen:run?run.seen||{}:{},sol:[],cds:{},sel:null,heroForm:curForm(),next:true,hero:null,auto:!!tdGet().auto,earned:{stn:0,st:0,pk:0}};
  if(run)for(const [t,q,r,l,sp,spc,rp0] of run.tw||[]){const rp=run.pv===2?rp0:null;if(!TDT[t])continue;if(RS.pset.has(q+','+r)){RS.gold+=sp||TDT[t].c;continue}const b={t,q,r,l:Math.max(1,Math.min(5,l|0))};S.vil.b.push(b);const o={b,t,q,r,l:b.l,hp:1,max:1,cd:.5,dead:false,spent:sp||TDT[t].c};if((spc===0||spc===1)&&TDSPEC[t]&&o.l>=4)o.sp=spc;if(Array.isArray(rp))o.rp=rp;RS.bl.push(o)}
  {const [x0,z0]=hx(0,0);RS.hero={hero:1,x:x0,z:z0+.9,dx:x0,dz:z0+.9,hx0:x0,hz0:z0+.9,hp:1,max:0,dmg:1,cd:0,dead:false,rsp:0,tg:null,atk:false,ry:0,go:false};RS.wave=Math.max(0,RS.wave);tdHeroStats(RS);heroVisLoad()}
  if(run)syncV3();
  V3.hexGeo.userData.keep=1;
  /* the path on the ground */
  V3.hexGeo.userData.keep=1;
  /* each road has its own colour; the third one stays pale until it opens */
  {const T=V3.T,g=new T.Group(),cols=[0xc08a4a,0xb0564f,0x5a86b8],mats=cols.map((c,k)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:k===2&&RS.wave<TDP3&&paths.length>2?.3:.85,depthWrite:false}));V3.tdm3=mats[2];const done=new Set();
    paths.forEach((pp,k)=>{for(const [q,r] of pp){const kk=q+','+r;if(done.has(kk))continue;done.add(kk);const m=new T.Mesh(V3.hexGeo,mats[k]||mats[0]);const [x,z]=hx(q,r);m.position.set(x,.05,z);g.add(m)}});tdTheme(RS,g);V3.scene.add(g);V3.tdg=g}
  $('vill').classList.add('raid');sfx('boss');vToast('Touche une case libre pour construire une tour, puis lance la première vague !');tdUI();vRender()
  if(tdGet().seen&&!tdGet().kr3){tdGet().kr=tdGet().kr2=tdGet().kr3=1;showModal(`<h2>Tours : nouveautés</h2><p class="note" style="text-align:left">• <b>Caserne</b> : 3 soldats bloquent le chemin et se battent ; morts, ils reviennent après 10 s.<br>• <b>Sorts</b> : Météores (gros dégâts de zone) et Renforts (2 chevaliers pendant 15 s). Touche le sort, puis le terrain.<br>• <b>Appel anticipé</b> : la vague suivante part toute seule après 30 s ; lance-la plus tôt pour gagner de l'or de siège et recharger tes sorts plus vite.<br>• <b>Armure et magie</b> : les tirs magiques (mage, éclair, givre, brasier) traversent l'armure des gardes et des colosses, mais les spectres et les mages d'os y résistent.<br>• <b>Spécialités</b> : au niveau 3, chaque tour choisit l'une de deux voies (par exemple Tireurs d'élite ou Arbalétriers).<br>• <b>Lumi</b> : touche le bouton Lumi puis le terrain pour l'envoyer bloquer et combattre ; K.O., il revient après 8 s.<br>• <b>Ralliement</b> : touche une caserne puis « Rallier » pour placer ses soldats sur une autre case du chemin.<br>• <b>Plusieurs entrées</b> : les squelettes arrivent par 2 chemins, puis par 3 à partir de la vague 15 (le 3e chemin est plus pâle tant qu'il est fermé).<br>• <b>Portée</b> : touche une tour à construire pour voir son cercle de portée, puis touche-la encore pour la construire.</p><button class="big" data-close>Compris !</button>`)}
  if(!tdGet().seen){tdGet().seen=1;tdGet().kr=tdGet().kr2=tdGet().kr3=1;showModal(`<h2>Tours</h2><p>Les squelettes suivent le chemin jusqu'à ton château. Arrête-les avec des tours !</p><p class="note" style="text-align:left">• Les vagues s'enchaînent sans fin, de plus en plus dures, avec un boss toutes les 10 vagues. Chaque vague repoussée rapporte de la pierre ; un palier est gardé toutes les 5 vagues.<br>• Touche une case libre à côté du chemin pour y construire une tour : archers (rapides), mage (dégâts de zone), catapulte (très loin), givre (ralentit), brasier (brûle), baliste (vise le plus solide), éclair (rebondit sur plusieurs squelettes) comptoir (rapporte de l'or de siège à chaque vague) ou caserne (des soldats bloquent le chemin).<br>• Touche une tour pour l'améliorer (jusqu'au niveau 5) ou la vendre.<br>• Chaque squelette vaincu rapporte de l'or de siège ; chaque squelette qui passe te coûte une vie (5 pour le boss).<br>• Le niveau de ton château du village renforce toutes les tours.<br>• <b>Caserne</b> : 3 soldats bloquent le chemin et se battent ; morts, ils reviennent après 10 s.<br>• <b>Sorts</b> : Météores (gros dégâts de zone) et Renforts (2 chevaliers pendant 15 s). Touche le sort, puis le terrain.<br>• <b>Appel anticipé</b> : la vague suivante part toute seule après 30 s ; lance-la plus tôt pour gagner de l'or de siège et recharger tes sorts plus vite.<br>• <b>Armure et magie</b> : les tirs magiques (mage, éclair, givre, brasier) traversent l'armure des gardes et des colosses, mais les spectres et les mages d'os y résistent.<br>• <b>Spécialités</b> : au niveau 3, chaque tour choisit l'une de deux voies (par exemple Tireurs d'élite ou Arbalétriers).<br>• <b>Lumi</b> : touche le bouton Lumi puis le terrain pour l'envoyer bloquer et combattre ; K.O., il revient après 8 s.<br>• <b>Ralliement</b> : touche une caserne puis « Rallier » pour placer ses soldats sur une autre case du chemin.<br>• <b>Plusieurs entrées</b> : les squelettes arrivent par 2 chemins, puis par 3 à partir de la vague 15 (le 3e chemin est plus pâle tant qu'il est fermé).<br>• <b>Portée</b> : touche une tour à construire pour voir son cercle de portée, puis touche-la encore pour la construire.</p><button class="big" data-close>C'est parti !</button>`)}}
function tdWave(R){R.wave++;if(R.paths.length>2&&R.wave===TDP3){vToast('Une nouvelle entrée s\'ouvre : les squelettes arrivent par 3 chemins !');if(V3.tdm3)V3.tdm3.opacity=.85}R.next=false;R.autoT=0;R.kg=0;R.nt=0;tdHeroStats(R);const w=R.wave,L=1+Math.floor((w-1)/10),n=Math.min(45,7+2*w),hp=36*1.165**(w-1),last=w%10===0;
  const spc=w>=6?Math.min(.3,.1+w*.006):0;for(let i=0;i<n;i++){const ty=i<3?'min':Math.random()<spc?pickTdType(w):pickRaidType(Math.max(1,Math.round(L/2+w/2))),E=ETY[ty],pa=i%tdNp(R),P0=R.paths[pa][0];R.en.push({ty,pa,q:P0[0],r:P0[1],pi:0,hp:hp*E.hp,max:hp*E.hp,dps:1,sp:E.sp*(1+Math.min(.35,w*.007))*tdMap().sp,t0:R.t+1+i*Math.max(.45,.75-w*.006),on:false,dead:false,gold:Math.round(5+w*.9)})}
  if(last){const E=ETY.boss,pa=Math.floor(Math.random()*tdNp(R)),P0=R.paths[pa][0];R.en.push({ty:'boss',pa,q:P0[0],r:P0[1],pi:0,hp:hp*E.hp*2.6,max:hp*E.hp*2.6,dps:1,sp:E.sp,t0:R.t+2+n*Math.max(.45,.75-w*.006),on:false,dead:false,gold:40+5*w})}
  for(const e of R.en)if(e.x===undefined)[e.x,e.z]=hx(e.q,e.r);sfx('boss');vToast(last?`Vague ${w} : un boss arrive !`:`Vague ${w}`);
  R.seen=R.seen||{};for(const e of R.en){const E=ETY[e.ty];if(E.td&&!R.seen[e.ty]){R.seen[e.ty]=1;vToast(`Nouvel ennemi : ${E.n}. ${E.d}`)}}}
const hallLv0w=()=>{const h=S.vil&&Array.isArray(S.vil.b)&&S.vil.b.find(b=>b.t==='hall');return h?h.l:1};
const hallLv0=()=>{const v=WAR&&WAR.saved;const h=v&&Array.isArray(v.b)&&v.b.find(b=>b.t==='hall');return h?h.l:1};
/* ---- tower defense: soldiers that hold the road, two spells, calling a wave early ---- */
/* at level 3 each tower picks one of two specialities (levels 4 and 5 follow it) */
const TDSPEC={
  archer:[{n:'Tireurs d\'élite',d:'Portée +40 %, dégâts ×2, tirs plus lents',m:{rg:1.4,dmg:2,cd:1.5}},{n:'Arbalétriers',d:'Tirent presque deux fois plus vite',m:{cd:.55,dmg:.95}}],
  mage:[{n:'Arcaniste',d:'Vise un seul squelette, dégâts ×2,5',m:{dmg:2.5,spl:0}},{n:'Sorcier',d:'Zone ×1,6 et ralentit les squelettes touchés',m:{spl:1.6},s:{slow:1,slowK:.75}}],
  cata:[{n:'Bombarde',d:'Explosions plus larges, dégâts ×1,3',m:{spl:1.5,dmg:1.3}},{n:'Trébuchet',d:'Portée +35 %, dégâts ×1,7, plus lent',m:{rg:1.35,dmg:1.7,cd:1.3}}],
  tdgivre:[{n:'Blizzard',d:'Ralentit de 70 % sur une zone plus large',m:{spl:1.4},s:{slowK:.3}},{n:'Pic de glace',d:'Dégâts ×4, ralentit un peu moins',m:{dmg:4},s:{slowK:.7}}],
  tdfeu:[{n:'Fournaise',d:'Brûlure deux fois plus forte',m:{burn:2}},{n:'Lance-flammes',d:'Tire plus vite et brûle en zone',m:{cd:.6},s:{spl:.8}}],
  tdbal:[{n:'Perce-armure',d:'Dégâts ×1,5, ignore l\'armure et la magie',m:{dmg:1.5},s:{pierce:1}},{n:'Double baliste',d:'Tire deux fois plus vite',m:{cd:.5}}],
  tdecl:[{n:'Tempête',d:'Rebondit sur 6 squelettes',s:{chain:6}},{n:'Foudre pure',d:'Dégâts ×2, rebondit sur 2',m:{dmg:2},s:{chain:2}}],
  tdcas:[{n:'Paladins',d:'Soldats deux fois plus solides, se soignent vite',sol:{hp:2,reg:3}},{n:'Bretteurs',d:'Soldats qui frappent deux fois plus fort',sol:{dmg:2}}],
  tdor:[{n:'Banque',d:'75 or de siège par vague et par niveau au lieu de 25',s:{gold:75}},{n:'Pillards',d:'Chaque squelette tué rapporte 30 % d\'or en plus',s:{loot:.3}}]};
const tdSpec=x=>x.sp!=null&&TDSPEC[x.t]?TDSPEC[x.t][x.sp]:null;
function tdT(x){const B=TOW[x.t];if(!B)return null;const P=tdSpec(x);if(!P)return B;if(x.T&&x.Tk===x.sp)return x.T;const o=Object.assign({},B);for(const k in P.m||{})o[k]=(o[k]||0)*P.m[k];Object.assign(o,P.s||{});x.T=o;x.Tk=x.sp;return o}
const TDSP={met:{n:'Météores',cd:45,d:'Touche le terrain : 3 météores frappent la zone'},ren:{n:'Renforts',cd:22,d:'Touche le chemin : 2 chevaliers viennent bloquer pendant 15 s'}};
const tdHall=()=>1+.08*(hallLv0()-1);
function tdRally(x){if(x.rp)return x.rp;const [bx,bz]=hx(x.q,x.r);let b=null,bd=1e9;for(const [q,r] of RS.pall){const [px,pz]=hx(q,r),d=Math.hypot(px-bx,pz-bz);if(d<bd){bd=d;b=[px,pz]}}x.rp=b||[bx,bz];return x.rp}
function tdSoldier(rx,rz,l,ox,oz,from,P){P=P||{};const hp=45*1.55**(l-1)*tdHall()*(P.hp||1);const s={ally:1,ty:'pk',hp,max:hp,reg:P.reg||1,dmg:9*1.55**(l-1)*tdHall()*(P.dmg||1),x:from?from[0]:rx,z:from?from[1]:rz,rx:rx+ox,rz:rz+oz,tg:null,atk:false,dead:false,on:true,cd:.5,t0:0,ry:0};RS.sol.push(s);if(RS.live)raidSpawnVis(s);return s}
function tdSolKill(s){s.dead=true;if(s.tg&&s.tg.blk===s)s.tg.blk=null;s.tg=null;if(s.bar){s.bar.remove();s.bar=null}if(s.vis){try{s.vis.mx&&s.vis.mx.stopAllAction()}catch(e){}freeObj(s.vis.o);s.vis=null}}
const TDOFF=[[0,-.28],[.3,.2],[-.3,.2]];
function tdSoldiers(R,dt){if(!R.sol)R.sol=[];
  for(const x of R.bl){if(x.t!=='tdcas')continue;if(!x.sq)x.sq=[null,null,null];const [rx,rz]=tdRally(x);
    for(let i=0;i<3;i++){const s=x.sq[i];if(s&&!s.dead){s.rx=rx+TDOFF[i][0];s.rz=rz+TDOFF[i][1];continue}if(s&&s.dead&&R.t<s.rsp)continue;x.sq[i]=tdSoldier(rx,rz,x.l,TDOFF[i][0],TDOFF[i][1],hx(x.q,x.r),(tdSpec(x)||{}).sol)}}
  for(const s of R.sol){if(s.dead)continue;
    if(s.exp&&R.t>=s.exp){tdSolKill(s);continue}
    const t=s.tg;if(t&&(t.dead||!t.on||Math.hypot(t.x-s.rx,t.z-s.rz)>2.4)){if(t.blk===s)t.blk=null;s.tg=null}
    if(!s.tg){let b=null,bd=1.9;for(const e of R.en){if(!e.on||e.dead||e.blk||ETY[e.ty].fly||tdGhost(e,R))continue;const d=Math.hypot(e.x-s.rx,e.z-s.rz);if(d<bd){bd=d;b=e}}if(b){s.tg=b;b.blk=s}}
    const g=s.tg,tx=g?g.x:s.rx,tz=g?g.z:s.rz,dx=tx-s.x,dz=tz-s.z,d=Math.hypot(dx,dz);
    if(g&&d<.5){s.atk=true;s.ry=Math.atan2(dx,dz);s.cd-=dt;if(s.cd<=0){s.cd=1;raidHitEnemy(g,s.dmg,'p');if(R.live&&Math.random()<.2)sfx('sword')}}
    else{s.atk=false;if(d>.05){const st=Math.min(d,2.4*dt);s.x+=dx/d*st;s.z+=dz/d*st;s.ry=Math.atan2(dx,dz)}if(!g&&s.hp<s.max)s.hp=Math.min(s.max,s.hp+s.max*.06*(s.reg||1)*dt)}}
  R.sol=R.sol.filter(s=>!s.dead||s.vis)}
/* Lumi walks where you send him, holds the road and fights; he grows stronger with the waves */
function tdHeroStats(R){const H=R.hero;if(!H)return;const w=Math.max(1,R.wave),f=H.max?H.hp/H.max:1;H.max=50*1.15**(w-1)*tdHall()*(1+.01*Math.min(100,S.lvl));H.hp=H.max*f;H.dmg=8*1.16**(w-1)*tdHall()*(1+.15*stage())}
function tdHero(R,dt){const H=R.hero;if(!H)return;
  if(H.dead){if(R.t>=H.rsp){H.dead=false;H.hp=H.max;[H.x,H.z]=[H.dx,H.dz]=[H.hx0,H.hz0]=hx(0,0).map((v,i)=>v+(i?.9:0));if(R.live)heroVisRevive()}return}
  const t=H.tg;if(t&&(t.dead||!t.on||Math.hypot(t.x-H.dx,t.z-H.dz)>2.6)){if(t.blk===H)t.blk=null;H.tg=null}
  if(!H.tg&&!H.go){let b=null,bd=1.9;for(const e of R.en){if(!e.on||e.dead||e.blk||ETY[e.ty].fly||tdGhost(e,R))continue;const d=Math.hypot(e.x-H.dx,e.z-H.dz);if(d<bd){bd=d;b=e}}if(b){H.tg=b;b.blk=H}}
  const g=H.tg,tx=g?g.x:H.dx,tz=g?g.z:H.dz,dx=tx-H.x,dz=tz-H.z,d=Math.hypot(dx,dz);H.hx0=H.dx;H.hz0=H.dz;
  if(g&&d<.55){H.atk=true;H.ry=Math.atan2(dx,dz);H.cd-=dt;if(H.cd<=0){H.cd=.8;raidHitEnemy(g,H.dmg*.8,'p');for(const e of R.en)if(e!==g&&e.on&&!e.dead&&Math.hypot(e.x-g.x,e.z-g.z)<.8)raidHitEnemy(e,H.dmg*.3,'p')}}
  else{H.atk=false;if(d>.05){const st=Math.min(d,(H.go?3.2:2.6)*dt);H.x+=dx/d*st;H.z+=dz/d*st;H.ry=Math.atan2(dx,dz)}else H.go=false;if(!g&&H.hp<H.max)H.hp=Math.min(H.max,H.hp+H.max*.04*dt)}}
function tdAllyDown(R,sd){if(sd.hero){sd.dead=true;sd.rsp=R.t+8;if(sd.tg&&sd.tg.blk===sd)sd.tg.blk=null;sd.tg=null;if(R.live)heroVisDown()}else{sd.rsp=R.t+10;tdSolKill(sd)}}
function tdCast(R,k,q,r){const [x,z]=hx(q,r),w=Math.max(1,R.wave);R.cds=R.cds||{};
  if(k==='met'){if(R.live)sfx('meteor');const dm=70*1.165**(w-1)*tdHall();for(let i=0;i<3;i++){const ox=(i-1)*.7,oz=(i%2)*.5-.25;setTimeout(()=>{if(RS!==R||R.over)return;for(const e of R.en)if(e.on&&!e.dead&&Math.hypot(e.x-x-ox,e.z-z-oz)<1.5)raidHitEnemy(e,dm,'m');if(R.live){raidPuff(x+ox,z+oz,0xff7a2e,1.6);sfx('boom');shakeV()}},i*350)}
    if(R.live)for(let i=0;i<3;i++)raidBoltVis(x-3+i,z-4,x+(i-1)*.7,z+(i%2)*.5-.25,0xff8a2e)}
  else{const p=R.pall.reduce((b,h)=>{const [px,pz]=hx(...h),d=Math.hypot(px-x,pz-z);return d<b[0]?[d,px,pz]:b},[1e9,x,z]);const l=Math.min(5,1+Math.floor(w/6));
    for(let i=0;i<2;i++){const sd=tdSoldier(p[1],p[2],l,i?.25:-.25,0,[p[1]+(i?.6:-.6),p[2]+.8]);sd.exp=R.t+15}if(R.live)sfx('march')}
  R.cds[k]=R.t+TDSP[k].cd;R.spell=null;tdUI()}
function tdStep(dt){const R=RS;if(R.over)return;R.t+=dt;
  const bans=R.en.filter(e=>e.on&&!e.dead&&ETY[e.ty].aura);R.hT=(R.hT||0)+dt;const healNow=R.hT>=1;if(healNow)R.hT=0;
  for(const e of R.en){if(e.dead){if(!e.paid){e.paid=1;if(!e.leak){const lg=Math.round(e.gold*(1+Math.min(1,R.bl.reduce((a,x)=>a+(x.t==='tdor'&&x.sp===1?.3:0),0))));R.gold+=lg;R.kg=(R.kg||0)+lg;const E=ETY[e.ty];
      if(E.split)for(let k=0;k<E.split;k++){const m={ty:'min',pa:e.pa||0,q:e.q,r:e.r,pi:e.pi,hp:e.max*.18,max:e.max*.18,dps:1,sp:ETY.min.sp*1.25,t0:R.t,on:true,dead:false,gold:2,x:e.x+(k-1)*.35,z:e.z+(k-1)*.25};R.en.push(m);if(R.live)raidSpawnVis(m)}}}continue}
    if(!e.on){if(R.t>=e.t0){e.on=true;if(R.live)raidSpawnVis(e)}else continue}
    const nx=R.paths[e.pa||0][e.pi+1];if(!nx){e.dead=true;e.leak=1;R.lives-=e.ty==='boss'?5:1;if(R.live){raidBoomVis(e);vToast('Un squelette atteint le château !')}continue}
    if(e.burnT>R.t){raidHitEnemy(e,e.burnD*dt,'m');if(e.dead)continue}
    const E0=ETY[e.ty];e.atk=false;
    if(e.blk){const sd=e.blk;if(sd.dead)e.blk=null;else if(Math.hypot(sd.x-e.x,sd.z-e.z)<.6){e.atk=true;e.ry=Math.atan2(sd.x-e.x,sd.z-e.z);sd.hp-=3*1.145**(Math.max(1,R.wave)-1)*(E0.dps||1)*(e.ty==='boss'?3:1)*dt;if(sd.hp<=0){tdAllyDown(R,sd);e.blk=null}continue}}
    if(healNow&&E0.heal)for(const o of R.en)if(o.on&&!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.z-e.z)<2.6)o.hp=Math.min(o.max,o.hp+o.max*.02);
    const [tx,tz]=hx(...nx),dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz),st=e.sp*1.1*dt*(e.slowT>R.t?(e.slowK||.55):1)*(E0.rage&&e.hp<e.max*.5?1.6:1)*(bans.some(b=>b!==e&&Math.hypot(b.x-e.x,b.z-e.z)<2.6)?1.2:1);e.ry=Math.atan2(dx,dz);
    if(d<=st){e.x=tx;e.z=tz;e.pi++;e.q=nx[0];e.r=nx[1]}else{e.x+=dx/d*st;e.z+=dz/d*st}}
  tdSoldiers(R,dt);tdHero(R,dt);
  /* the real village helps: each castle level adds 8 % tower damage */
  const vb=(1+cBonus('v'))*(1+deckB('v'))*(1+.08*(hallLv0()-1))*affMul('glace',.06);
  for(const x of R.bl){const T=tdT(x);if(!T)continue;x.cd-=dt;if(x.cd>0)continue;const [bx,bz]=hx(x.q,x.r);let tg=null,best=-1;
    for(const e of R.en){if(!e.on||e.dead||tdGhost(e,R))continue;const d2=Math.hypot(e.x-bx,e.z-bz),sc2=T.strong?e.hp:e.pi;if(d2<=T.rg*2&&d2>=(T.min||0)*2&&sc2>best){best=sc2;tg=e}}
    if(!tg){x.cd=.2;continue}x.cd=T.cd;const sh={x0:bx,z0:bz,tg,tx:tg.x,tz:tg.z,t:0,d:T.arc?.9:.35,dmg:T.dmg*1.6**(x.l-1)*vb*(x.t==='hall'?.6:1),spl:T.spl*2,T,k:T.pierce?'t':TDMAG[x.t]?'m':'p'};R.shots.push(sh);if(R.live)raidShotVis(sh,x)}
  for(const sh of R.shots){sh.t+=dt;if(!sh.tg.dead){sh.tx=sh.tg.x;sh.tz=sh.tg.z}
    if(sh.t>=sh.d&&!sh.done){sh.done=true;const T=sh.T,hitE=e=>{if(tdGhost(e,R))return;raidHitEnemy(e,sh.dmg,sh.k);if(ETY[e.ty].immune)return;if(T.slow){e.slowK=e.slowT>R.t?Math.min(e.slowK||.55,T.slowK||.55):(T.slowK||.55);e.slowT=R.t+2}if(T.burn){e.burnT=R.t+3;e.burnD=Math.max(e.burnD||0,T.burn*sh.dmg/T.dmg*1.6**0)}};
      if(sh.spl){for(const e of R.en)if(e.on&&!e.dead&&Math.hypot(e.x-sh.tx,e.z-sh.tz)<=sh.spl)hitE(e)}else hitE(sh.tg);
      if(T.chain){let from=sh.tg,hit=new Set([sh.tg]);for(let c=0;c<T.chain;c++){let nb=null,bd=1.6*2;for(const e of R.en){if(!e.on||e.dead||hit.has(e))continue;const d=Math.hypot(e.x-from.x,e.z-from.z);if(d<bd){bd=d;nb=e}}if(!nb)break;hit.add(nb);raidHitEnemy(nb,sh.dmg*.7,'m');if(R.live)raidPuff(nb.x,nb.z,0xfff36b,.5);from=nb}}
      if(R.live)raidLandVis(sh)}}
  R.shots=R.shots.filter(s=>!s.done||(s.vis&&s.vt>0));
  if(R.lives<=0){tdEnd();return}
  if(R.wave>0&&!R.next&&R.en.every(e=>e.dead)){R.next=true;R.en=R.en.filter(e=>!e.dead);const w=R.wave,b=18+4*w+R.bl.filter(x=>x.t==='tdor').reduce((a,x)=>a+((tdSpec(x)||{}).s||{gold:25}).gold*x.l||a+25*x.l,0);R.gold+=b;tdPay(R,w);R.kg=0;R.nt=R.t+30;tdSnap(R);vToast(`Vague ${w} repoussée : +${b} or de siège`);tdUI()}
  if(R.next&&R.wave>0){if(R.auto){R.autoT=(R.autoT||0)+dt;if(R.autoT>=3){tdWave(R);tdUI()}}else if(R.nt&&R.t>=R.nt){tdWave(R);tdUI()}else if(R.live&&Math.floor(R.t*2)!==R.uiT){R.uiT=Math.floor(R.t*2);tdUI()}}
  if(R.live&&R.cds&&Object.values(R.cds).some(c=>c>R.t)&&Math.floor(R.t)!==R.uiC){R.uiC=Math.floor(R.t);tdUI()}}
/* calling the next wave before the countdown ends pays siege gold and shortens the spells' wait */
function tdCall(R){if(!R.next)return;if(R.wave>0&&R.nt&&!R.auto){const rem=Math.max(0,R.nt-R.t),g=Math.round(rem/30*(10+3*R.wave));if(g>0){R.gold+=g;vToast(`Appel anticipé : +${g} or de siège`)}R.cds=R.cds||{};for(const k in R.cds)R.cds[k]-=rem*.4}tdWave(R)}
/* rewards are paid at each wave: stone each time, stars every 5 waves, a pack the first time you pass each 10th wave */
/* the run is kept in the save: towers, levels, siege gold, lives and the path. Leaving mid-wave replays that wave, without the gold earned in it */
function tdSnap(R){R=R||RS;if(!R||!R.td||R.lives<=0)return;const held=Math.max(R.from-1,R.wave-(R.next?0:1));
  tdGet().run={pv:2,mp:R.mp||'pre',paths:R.paths,wave:held,from:R.from,gold:Math.max(0,Math.round(R.next?R.gold:R.gold-(R.kg||0))),lives:R.lives,tw:R.bl.filter(x=>x.t!=='hall').map(x=>[x.t,x.q,x.r,x.l,x.spent,x.sp==null?null:x.sp,x.rp||null]),seen:R.seen||{},at:Date.now()};dirty=true}
function tdPay(R,w){const td=tdGet(),first=w>td.best,stn=Math.round((4+w*1.5)*(wevOn('td')?2:1));let st=0,pk=0;
  if(w%5===0)st=first?3:1;if(w%10===0&&first){S.packs=(S.packs||0)+1;pk=1}
  S.stone=(S.stone||0)+stn;S.stars+=st;if(first)td.best=w;seaAdd(w%5===0?4:1);R.earned.stn+=stn;R.earned.st+=st;R.earned.pk+=pk;dirty=true;
  if(first&&w%5===0)setTimeout(()=>vToast(`Palier atteint : vague ${w} !`),900)}
function tdTap(q,r){const R=RS;if(!R||!R.td||R.over)return;const k=q+','+r;if(R.spell){if(inLand(q,r))tdCast(R,R.spell,q,r);return}
  if(R.hmove){R.hmove=false;const H=R.hero;if(H&&!H.dead&&inLand(q,r)){[H.dx,H.dz]=hx(q,r);H.go=true;if(H.tg&&H.tg.blk===H)H.tg.blk=null;H.tg=null;sfx('ui')}tdUI();return}
  if(R.rally){const x=R.rally;R.rally=null;const [bx,bz]=hx(x.q,x.r),[px,pz]=hx(q,r);if(R.pset.has(k)&&Math.hypot(px-bx,pz-bz)<=3.2){x.rp=[px,pz];if(x.sq)for(const sd of x.sq)if(sd&&!sd.dead&&sd.tg){if(sd.tg.blk===sd)sd.tg.blk=null;sd.tg=null}sfx('ui');vToast('Les soldats se mettent en place')}else{vToast('Choisis une case du chemin proche de la caserne');sfx('miss')}tdUI();return}if(!inLand(q,r)||R.pset.has(k)||(R.blocked&&R.blocked.has(k))){if(R.blocked&&R.blocked.has(k))vToast('Pas de place ici : choisis une case libre');R.sel=null;R.prev=null;V3.selMesh.visible=false;tdUI();return}
  R.prev=null;R.sel=[q,r];const [x,z]=hx(q,r);V3.selMesh.position.set(x,.05,z);V3.selMesh.visible=true;sfx('ui');tdUI()}
function tdBuild(t){const R=RS;if(!R||!R.sel)return;const [q,r]=R.sel,c=TDT[t].c;if(R.gold<c){vToast('Pas assez d\'or de siège');sfx('miss');return}
  if(R.bl.some(x=>x.q===q&&x.r===r))return;R.gold-=c;const b={t,q,r,l:1};S.vil.b.push(b);R.bl.push({b,t,q,r,l:1,hp:1,max:1,cd:.5,dead:false,spent:c});syncV3();sfx('build');vib(15);tdSnap(R);tdUI()}
function tdUp(sp){const R=RS;const x=R&&R.sel&&R.bl.find(y=>y.q===R.sel[0]&&y.r===R.sel[1]&&y.t!=='hall');if(!x||x.l>=5)return;if(x.l===3&&TDSPEC[x.t]&&x.sp==null){if(sp==null)return;}const c=TDT[x.t].c*x.l;if(R.gold<c){vToast('Pas assez d\'or de siège');sfx('miss');return}
  R.gold-=c;x.spent+=c;x.l++;x.b.l=x.l;if(sp!=null&&x.l===4&&x.sp==null){x.sp=sp;vToast(`${TDT[x.t].n} : ${TDSPEC[x.t][sp].n} !`)}if(x.sq)for(const sd of x.sq)if(sd&&!sd.dead){const k=1.55;sd.max*=k;sd.hp=sd.max;sd.dmg*=k}if(x.sp!=null&&x.l===4&&x.sq){for(const sd of x.sq)if(sd&&!sd.dead)tdSolKill(sd);x.sq=null}syncV3();sfx('build');tdSnap(R);tdUI()}
function tdSell(){const R=RS;const i=R&&R.sel?R.bl.findIndex(y=>y.q===R.sel[0]&&y.r===R.sel[1]&&y.t!=='hall'):-1;if(i<0)return;const x=R.bl[i];if(x.sq)for(const sd of x.sq)if(sd&&!sd.dead)tdSolKill(sd);R.gold+=Math.floor(x.spent*.6);R.bl.splice(i,1);S.vil.b=S.vil.b.filter(b=>b!==x.b);syncV3();sfx('miss');tdSnap(R);tdUI()}
/* the circle shows how far a tower defends (or where a barracks' soldiers hold the road) */
function tdRing(R,x,z,rad,col){if(!R.live||!V3)return;const T=V3.T;
  if(!R.rng){const g=new T.Group(),fill=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.13,depthWrite:false})),edge=new T.Mesh(new T.RingGeometry(.96,1,64),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false}));
    fill.rotation.x=edge.rotation.x=-Math.PI/2;g.add(fill,edge);g.position.y=.08;g.renderOrder=5;V3.scene.add(g);R.rng={g,fill,edge}}
  const G=R.rng;if(rad==null){G.g.visible=false;return}G.g.visible=true;G.g.position.set(x,.08,z);G.g.scale.set(rad,1,rad);G.fill.material.color.setHex(col);G.edge.material.color.setHex(col)}
function tdRingUpd(R){const x=R.sel&&R.bl.find(y=>y.q===R.sel[0]&&y.r===R.sel[1]&&y.t!=='hall');
  if(x&&x.t==='tdcas'){const [rx,rz]=tdRally(x);tdRing(R,rx,rz,1.9,0x5fd068);return}
  if(x&&tdT(x)){const [bx,bz]=hx(x.q,x.r);tdRing(R,bx,bz,tdT(x).rg*2,0xffd23f);return}
  if(R.sel&&R.prev){const [bx,bz]=hx(...R.sel);if(R.prev==='tdcas'){const o={q:R.sel[0],r:R.sel[1]};const [rx,rz]=tdRally(o);tdRing(R,rx,rz,1.9,0x5fd068)}else if(TOW[R.prev])tdRing(R,bx,bz,TOW[R.prev].rg*2,0x7cf5ff);else tdRing(R,null);return}
  tdRing(R,null)}
/* the towers bar: one row of labelled groups that scrolls sideways; the description sits in a bubble above it */
/* the guide of the towers mode: who resists what, and which tower to use against whom */
function tdGuide(){sfx('page');const tag=k=>{const E=ETY[k],t=[];if(E.fly)t.push('vole (les soldats ne le bloquent pas)');if(E.arm&&E.arm<1)t.push(`armure −${Math.round((1-E.arm)*100)} % aux tirs physiques`);if(E.mr&&E.mr<1)t.push(`résiste à la magie −${Math.round((1-E.mr)*100)} %`);if(E.immune)t.push('insensible au givre et au feu');if(E.ghost)t.push('intouchable par moments');if(E.heal)t.push('soigne les autres');if(E.split)t.push('se brise en sbires');if(E.aura)t.push('accélère les autres');if(E.rage)t.push('plus rapide blessé');return t.join(' · ')};
  const best={shield:'Mage, Éclair, Perce-armure',brute:'Mage, Éclair, Perce-armure',boss:'Mage, Éclair, Perce-armure',spectre:'Archers, Catapulte, Baliste, soldats',mag:'Archers, Catapulte, soldats',heal:'Baliste (vise le plus solide), Archers',fly:'Archers, Mage, Éclair (pas les soldats)',frost:'Archers, Baliste (le givre ne le ralentit pas)',fury:'Givre, soldats',split:'Mage, Catapulte (zone)',banner:'Baliste, Éclair'};
  const ens=['min','rog','war','fly','mag','bomb','heal','shield','brute'].concat(TDTYPES.filter(k=>k!=='heal'),['boss']).filter((k,i,a)=>ETY[k]&&a.indexOf(k)===i);
  showModal(`<h2>Guide des Tours</h2><h4 style="margin:6px 0 4px">Les squelettes</h4><div class="gdl">${ens.map(k=>{const E=ETY[k];return `<div class="gdr"><b>${E.n}</b><small>${E.d||''}${tag(k)?'<br>'+tag(k):''}${best[k]?`<br><i>Contre lui : ${best[k]}</i>`:''}</small></div>`}).join('')}</div>
  <h4 style="margin:10px 0 4px">Les tours</h4><div class="gdl">${Object.entries(TDT).map(([k,T])=>`<div class="gdr"><b>${T.n} · ${T.c} or</b><small>${T.d}${TOW[k]?` · ${TDMAG[k]?'magique (traverse l\'armure)':'physique'} · portée ${TOW[k].rg}`:''}</small></div>`).join('')}</div>
  <p class="note">Physique contre les spectres et les mages d'os, magique contre les armures. Les soldats et Lumi bloquent tout sauf ce qui vole.</p><button class="big" data-close>Fermer</button>`)}
function tdUI(){const R=RS;if(!R||!R.td)return;tdRingUpd(R);$('warui').classList.add('on','td');$('vill').classList.add('warm');const x=R.sel&&R.bl.find(y=>y.q===R.sel[0]&&y.r===R.sel[1]&&y.t!=='hall');
  const grp=(t,h)=>h?`<div class="wgrp"><i>${t}</i>${h}</div>`:'';let info='',g1='';
  if(R.sel&&!x){if(R.prev)info=`<b>${TDT[R.prev].n} · ${TDT[R.prev].c} or</b><small>${TDT[R.prev].d}. Le cercle montre sa portée : touche encore pour construire.</small>`;else info='<small>Choisis une tour à construire ici</small>';
    g1=grp('Construire',Object.entries(TDT).map(([t,T])=>`<button data-td="b:${t}" class="tdb ${R.gold<T.c?'off':''} ${R.prev===t?'on':''}"><b>${T.c}</b><small>${R.prev===t?'Construire':T.n}</small></button>`).join(''))}
  else if(x){const P=tdSpec(x),c=TDT[x.t].c*x.l,ch=x.l===3&&TDSPEC[x.t]&&x.sp==null;info=`<b>${P?P.n:TDT[x.t].n} · niv ${x.l}</b><small>${P?P.d:TDT[x.t].d}${TOW[x.t]?(TDMAG[x.t]&&!(P&&P.s&&P.s.pierce)?' · magique : traverse l\'armure':' · physique'):''}${ch?' · choisis sa spécialité':''}</small>`;
    g1=grp('Tour',(ch?TDSPEC[x.t].map((o,i)=>`<button data-td="sp${i}" class="tdspec ${R.gold<c?'off':''}"><b>${c}</b><small>${o.n}</small></button>`).join(''):`<button data-td="u" class="${x.l>=5||R.gold<c?'off':''}"><b>${x.l>=5?'Max':c}</b><small>${x.l>=5?'Niveau 5':'Améliorer'}</small></button>`)+(x.t==='tdcas'?`<button data-td="rally" class="${R.rally===x?'on':''}"><b>Rallier</b><small>${R.rally===x?'le chemin':'soldats'}</small></button>`:'')+`<button data-td="s"><b>+${Math.floor(x.spent*.6)}</b><small>Vendre</small></button>`)}
  else if(R.spell)info=`<small>${TDSP[R.spell].d}</small>`;else if(R.hmove)info='<small>Touche le terrain : Lumi y va</small>';else if(R.rally)info='<small>Touche une case du chemin proche de la caserne</small>';
  let gw='';if(R.next){const rem=R.wave>0&&R.nt&&!R.auto?Math.max(0,Math.ceil(R.nt-R.t)):0,bon=rem?Math.round(rem/30*(10+3*R.wave)):0;gw=`<button data-td="go" class="on tdgo"><b>${R.wave>=R.from?(rem?`${rem} s`:'Suivante'):'Lancer'}</b><small>${bon?`+${bon} or`:'vague '+(R.wave+1)}</small></button>`}
  const cd=R.cds||{},gs=Object.entries(TDSP).map(([k,P])=>{const w=Math.max(0,Math.ceil((cd[k]||0)-R.t));return `<button data-td="sp:${k}" class="tdsp ${R.spell===k?'on':''} ${w?'off':''}"><b>${w?w+' s':P.n}</b><small>${R.spell===k?'le terrain':w?P.n:'sort'}</small></button>`}).join('')
    +(R.hero?`<button data-td="hero" class="tdhero ${R.hmove?'on':''} ${R.hero.dead?'off':''}"><b>Lumi</b><small>${R.hero.dead?Math.ceil(R.hero.rsp-R.t)+' s':R.hmove?'le terrain':'déplacer'}</small></button>`:'');
  const gp=`<button data-td="guide"><b>Guide</b><small>ennemis</small></button><button data-td="auto" class="${R.auto?'on':''}"><b>Auto</b><small>${R.auto?'activé':'non'}</small></button><button data-td="adv" class="tdq"><b>Quitter</b><small>aventure</small></button>`;
  setH($('warui'),g1+grp('Vague',gw)+grp('Sorts',gs)+grp('Partie',gp));
  let ie=$('tdinfo');if(!ie){ie=document.createElement('div');ie.id='tdinfo';$('vill').appendChild(ie)}if(ie._h!==info){ie._h=info;ie.innerHTML=info}ie.style.display=info?'':'none'}
$('warui').addEventListener('click',e=>{const b=e.target.closest('[data-td]');if(!b||!RS||!RS.td)return;const v=b.dataset.td;if(v==='guide'){tdGuide();return}
  if(v==='auto'){RS.auto=!RS.auto;tdGet().auto=RS.auto;RS.autoT=0;sfx('ui')}
  else if(v==='go'&&RS.next)tdCall(RS);else if(v.startsWith('sp:')){const k=v.slice(3);if(((RS.cds||{})[k]||0)>RS.t){sfx('miss');return}RS.spell=RS.spell===k?null:k;RS.sel=null;V3.selMesh.visible=false;sfx('ui');if(RS.spell)vToast(TDSP[k].d)}else if(v.startsWith('b:')){const t=v.slice(2);if(RS.prev===t){RS.prev=null;tdBuild(t)}else{RS.prev=t;sfx('ui')}}else if(v==='u')tdUp();else if(v==='sp0'||v==='sp1')tdUp(+v[2]);else if(v==='rally'){const x=RS.sel&&RS.bl.find(y=>y.q===RS.sel[0]&&y.r===RS.sel[1]&&y.t==='tdcas');RS.rally=RS.rally?null:x||null;if(RS.rally)vToast('Touche une case du chemin proche de la caserne')}else if(v==='hero'){if(RS.hero&&!RS.hero.dead){RS.hmove=!RS.hmove;RS.spell=null;RS.sel=null;V3.selMesh.visible=false;if(RS.hmove)vToast('Touche le terrain : Lumi y va')}}else if(v==='s')tdSell();else if(v==='quit')tdEnd();else if(v==='adv')tdEnd(true);tdUI()});
function tdEnd(toAdv){const R=RS;if(!R||R.over)return;const quit=R.lives>0;if(quit)tdSnap(R);else{delete tdGet().run;if(R.live)endFx(false,'Le château est tombé…')}R.over=true;const td=tdGet(),held=Math.max(0,R.wave-(R.next?0:1)),E=R.earned;sfx(quit?'ui':'fail');vib(quit?10:80);save();
  setTimeout(()=>{raidCleanVis();if(V3.tdg){freeObj(V3.tdg);V3.tdg=null}V3.selMesh.visible=false;S.vil=WAR.saved;WAR=null;RS=null;vGrid();vBuildBg();syncV3();save();vRender();if(toAdv)closeVillage();
    const rn=td.run;showModal(`<h2>${quit?'Partie sauvegardée':held>=R.from?'Belle défense !':'Le château est tombé…'}</h2><p>${quit&&rn?`Tes ${rn.tw.length} tour${rn.tw.length>1?'s':''}, ton or et tes ${rn.lives} vies sont gardés : tu reprendras à la <b>vague ${rn.wave+1}</b>.`:`Tu as tenu jusqu'à la <b>vague ${held}</b>.`} Record : vague ${td.best}.</p>
      <div class="chips" style="justify-content:center;margin:8px 0">${E.stn?`<span>${STONE}+${fmt(E.stn)}</span>`:''}${E.st?`<span>${STAR}+${E.st}</span>`:''}${E.pk?`<span>${E.pk} paquet${E.pk>1?'s':''}</span>`:''}</div>
      <p class="note">${quit?'Reviens quand tu veux par le bouton Tours du village. ':tdCk()?`Tu pourras reprendre à la vague ${tdCk()+1}. `:''}Place tes tours dans les virages, et améliore ton château du village : il renforce toutes les tours.</p><button class="big" data-close>D'accord</button>`)},1200)}
function raidEnd(){
  const R=RS;if(R.over)return;R.over=true;
  if(R.war){warEnd(R);return}
  if(R.siege){siegeEnd(R);return}
  const RR=raidState(),L=R.L,hall=R.bl.find(x=>x.t==='hall'),cnt=R.bl.filter(x=>x.t!=='wall'),dest=cnt.filter(x=>x.dead).length,f=cnt.length?dest/cnt.length:0;
  const stars=hall&&hall.dead?0:dest===0?3:f<.34?2:1,won=R.en.every(e=>e.dead);
  const base=dBase();let gold=0,st=0,pack=false,lost=0,stn=0;
  for(const x of R.bl)if(x.dead&&x.t==='mine'){x.b.st=0}
  if(stars===3&&Math.random()<.5)setTimeout(()=>giveGear('du raid'),1600);
  if(stars>=2){stn=Math.round((30+15*L)*(stars===3?1.5:1)*(wevOn('raid')?2:1));gold=Math.round(base*(15+5*L)*(stars===3?1.5:1));st=stars===3?2+Math.floor(L/5):1;pack=stars===3||Math.random()<.3;RR.lvl++;RR.wins++;seaAdd(5);wfAdd(2);wkAdd('r',1)}
  else if(stars===1){stn=8*L;gold=Math.round(base*4*L)}
  else{if(shieldLeft()<=0){lost=Math.round(Math.min((S.stone||0)*.1,40+20*L));S.stone=Math.max(0,(S.stone||0)-lost);for(const b of S.vil.b)if(b.t==='mine')b.st=0;
    /* the buildings knocked down must be repaired; then a shield protects the village for a while */
    const d=R.bl.filter(x=>x.dead&&x.b&&x.t!=='hall'&&x.t!=='wall'&&!isDeco(x.t)&&!x.b.dmg).slice(0,DMG_MAX);for(const x of d)x.b.dmg=1;R.dmgN=d.length;S.shield=Date.now()+SHIELD_H*3600e3;dlogAdd({t:Date.now(),who:`Raid de squelettes niv ${L}`,stars:3,pct:Math.round(f*100),stone:lost,n:d.length})}RR.lvl=Math.max(1,L-1);RR.losses++}
  S.gold+=gold;S.stats.earned+=gold;S.stone=(S.stone||0)+stn;S.stars+=st;if(pack)S.packs=(S.packs||0)+1;
  let epic=false;if(R.king&&stars>=2){S.epacks=(S.epacks||0)+1;RR.wk=weekKey();epic=true}
  RR.next=Date.now()+raidGap();delete RR.warn;
  R.res={L,stars,won,gold,stn,st,pack,epic,king:R.king,lost,dmgN:R.dmgN||0,dest,hk:R.hero?R.hero.kills:0,tot:cnt.length,kills:R.en.filter(e=>e.dead).length,n:R.en.length};
  rpSave(R);save();dirty=true;full=true;
  if(R.live){endFx(stars>=2,stars>=2?'Raid repoussé !':'Le château est tombé…',stars>=2?stars:null);setTimeout(()=>{raidCleanVis();raidReport(R.res);RS=null;vRender()},1400)}
  else{RS=null;RR.report=R.res}
}
