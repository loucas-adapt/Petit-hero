/* ---------- village builder (3D, KayKit models) ---------- */
const BLD={
  hall:{n:'Château de Lumi',i:'village',base:400,m:5,d:'Le cœur du village. Son niveau fixe le niveau maximum des autres bâtiments et débloque de nouvelles constructions.',eff:l=>`Village +${25*l} PV · Aventure : or +${10*(l-1)} % · Lumi défend avec ${fmt(heroRaidDps(l))} dégâts/s`},
  wall:{n:'Rempart',i:'stone-tower',base:25,m:2.6,d:'Chaque morceau de rempart rend le village plus solide pendant les défenses. Il passe du bois à la pierre en montant de niveau.',eff:l=>`+${20*l} PV au village`},
  archer:{n:'Tour d\'archer',i:'bow-arrow',base:120,m:2.8,d:'Un archer se poste au bord de la route et tire sur les monstres.',eff:l=>`Flèches : ${4+3*l} fois les dégâts de ton arme`},
  mage:{n:'Tour du mage',i:'crystal-wand',base:1500,m:2.8,d:'Un mage au bord de la route lance des boules de feu qui explosent.',eff:l=>`Boule de feu : ${6+4*l} fois les dégâts, en zone`},
  cata:{n:'Tour à catapulte',i:'burning-meteor',base:6000,m:2.8,d:'Tire de gros rochers depuis le village sur les groupes de monstres.',eff:l=>`Rocher : ${20+12*l} fois les dégâts, grande zone`},
  frost:{n:'Tour de glace',i:'ice-bolt',base:2500,m:2.8,d:'Un cristal de glace gèle la route : les monstres touchés avancent deux fois moins vite.',eff:l=>`Ralentit de 50 % pendant ${(2+.3*l).toFixed(1)} s, en zone`},
  ballista:{n:'Baliste',i:'crossbow',base:4000,m:2.8,d:'Une énorme arbalète qui vise toujours le monstre le plus solide, et d\'abord les boss.',eff:l=>`Carreau : ${30+15*l} fois les dégâts, sur une seule cible`},
  storm:{n:'Tour de foudre',i:'lightning-helix',base:8000,m:2.8,d:'Un éclair saute d\'un monstre à l\'autre.',eff:l=>`Éclair : ${8+5*l} fois les dégâts, rebondit sur ${stormN(l)} monstres`},
  barracks:{n:'Caserne',i:'broadsword',base:200,m:2.8,d:'Forme des soldats pour la troupe de Lumi, et ajoute 1 place dans ton armée d\'attaque par niveau.',eff:l=>`+${2*l} soldats au départ · +${l} places d'armée`},
  home:{n:'Maison',i:'village',base:80,m:2.5,d:'Des villageois rejoignent la troupe quand le village est attaqué.',eff:l=>`+${l} soldat${l>1?'s':''} au départ`},
  forge:{n:'Forge',i:'battle-axe',base:300,m:2.8,d:'Aiguise les armes de toute la troupe.',eff:l=>`Dégâts des armes +${15*l} %`},
  mine:{n:'Carrière',i:'coins-pile',base:100,m:2.6,d:'Produit de la pierre même quand tu ne joues pas : la pierre paie les bâtiments, les remparts et les recherches. Touche la bulle au-dessus pour récolter.',eff:l=>`${fmt(mineRate(l)*3600)} pierres par heure`},
  windmill:{n:'Moulin',i:'star-cycle',base:900,m:2.7,d:'Fait tourner l\'économie : toutes les mines produisent plus.',eff:l=>`Mines +${10*l} %`},
  well:{n:'Puits d\'essence',i:'gems',base:2500,m:2.8,d:'Produit des essences de la région la plus lointaine que tu as atteinte.',eff:l=>`1 essence toutes les ${Math.round(30/l)} min`},
  trap:{n:'Atelier de pièges',i:'shining-claw',base:400,m:2.7,d:'Pose une rangée de pointes sur la route. Chaque monstre qui passe dessus est blessé.',eff:l=>`Retire ${25+5*l} % des PV d'un monstre`},
  tree:{n:'Arbres',i:'flamed-leaf',base:15,m:1,maxL:1,d:'Pour faire joli.',eff:()=>'Décoration'},
  tavern:{n:'Taverne',i:'village',base:1200,m:2.8,d:'Les aventuriers s\'y reposent puis rejoignent tes compagnons.',eff:l=>`Aventure : compagnons +${8*l} % · +${l} soldat${l>1?'s':''} en défense`,parts:[['building_tavern_blue']]},
  market:{n:'Marché',i:'coins-pile',base:2000,m:2.8,d:'Les marchands font grimper le prix de tes trouvailles.',eff:l=>`Aventure : or +${6*l} %`,parts:[['building_market_blue']]},
  church:{n:'Église',i:'sunbeams',base:3000,m:2.8,d:'Les prières protègent le village.',eff:l=>`Village +${10*l} % PV en défense`,parts:[['building_church_blue']]},
  watermill:{n:'Moulin à eau',i:'star-cycle',base:1800,m:2.7,d:'La roue tourne jour et nuit pour les mines.',eff:l=>`Mines +${8*l} %`,parts:[['building_watermill_blue']]},
  archery:{n:'Stand de tir',i:'bow-arrow',base:2500,m:2.8,d:'Les archers du village s\'y entraînent chaque jour.',eff:l=>`Tours d'archer : dégâts +${12*l} %`,parts:[['building_archeryrange_blue']]},
  camp:{n:'Camp d\'entraînement',i:'broadsword',base:400,m:2.7,d:'Loge les troupes d\'attaque : chaque niveau ajoute 2 places dans ton armée (dans la limite permise par ton château).',eff:l=>`+${2*l} places d'armée`,parts:[['tent',0,0,0,1.5],['flag_blue',0,.62,-.5,.8],['weaponrack',0,-.6,.42,.9],['target',0,.6,.5,.8]]},
  lab:{n:'Laboratoire',i:'burning-meteor',base:1500,m:2.8,d:'Améliore tes troupes d\'attaque, une recherche à la fois, sans prendre d\'ouvrier.',eff:l=>`Troupes jusqu'au niveau ${l+1}`,parts:[['building_home_B_blue'],['dg_shelf_candles',0,.62,.5,.32],['dg_table',0,-.58,.52,.3]]},
  hut:{n:'Cabane d\'ouvrier',i:'stone-tower',base:800,m:3,maxL:1,d:'Loge un ouvrier de plus : un chantier de plus en même temps.',eff:()=>'+1 ouvrier',parts:[['building_scaffolding',0,0,0,.85],['resource_lumber',0,.55,.45,.9]]},
  store:{n:'Entrepôt',i:'coins-pile',base:600,m:2.7,d:'Les mines gardent plus d\'or quand tu ne joues pas.',eff:l=>`Mines : +${l} h de réserve`,parts:[['dg_box_stacked',0,-.25,-.05,.38],['dg_barrel_large',0,.42,.3,.4],['crate_A_big',0,.38,-.42,.9],['sack',0,-.48,.45,1]]}
};
/* decorations: cheap, built at once, each one gives +0.5 % gold in the adventure (up to 40) */
const DECO=[
  ['tent','Tente',[['tent',0,0,0,1.5]]],['crates','Caisses',[['crate_A_big',0,-.25,.1,.9],['crate_A_small',0,.45,-.2,.6]]],['barrels','Tonneaux',[['barrel',0,-.35,0,.6],['barrel',0,.3,.25,.6],['sack',0,.1,-.45,.5]]],
  ['cart','Brouette',[['wheelbarrow',0,0,0,1.1]]],['wood','Tas de bois',[['resource_lumber',0,0,0,1.2]]],['stone','Tas de pierres',[['resource_stone',0,0,0,1]]],['flag','Drapeau',[['flag_red',0,0,0,.5]]],
  ['target','Cible',[['target',0,0,0,.8]]],['bucket','Seau d\'eau',[['bucket_water',0,0,0,.5]]],['rocks','Rochers',[['rock_single_B',0,-.3,0,.8],['rock_single_D',0,.35,.2,.6]]],
  ['hill','Colline',[['hill_single_A',0,0,0,1.6]]],['stage','Estrade',[['building_stage_A',0,0,0,1.5]]],['bigtree','Grand arbre',[['trees_B_large',0,0,0,1.6]]],['stumps','Souches',[['trees_A_cut',0,0,0,1.3]]],
  ['plants','Buissons',[['waterplant_A',0,-.3,0,.6],['waterplant_A',0,.35,.25,.5]]],['pumpkins','Citrouilles',[['hw_pumpkin_orange',0,-.3,0,.6],['hw_pumpkin_orange_jackolantern',0,.35,.15,.6],['hw_pumpkin_orange_small',0,0,-.45,.4]]],
  ['grave','Tombes',[['hw_gravestone',0,-.3,0,.6],['hw_grave_A',0,.35,.1,.8]]],['arch','Arche',[['hw_arch',0,0,0,1.4]]],['bench','Banc',[['hw_bench',0,0,0,1.2]]],['pine','Sapin d\'automne',[['hw_tree_pine_orange_large',0,0,0,1]]],
  ['coffin','Cercueil',[['hw_coffin',0,0,0,1]]],['lamp','Lanterne',[['hw_post_lantern',0,0,0,.5]]],['shrine','Autel',[['hw_shrine_candles',0,0,0,.9]]],['keg','Tonneau de bière',[['dg_barrel_large',0,0,0,.7]]],
  ['column','Colonne',[['dg_column',0,0,0,.6]]],['table','Table de banquet',[['dg_table',0,0,0,1.3]]],['banner','Bannière',[['dg_banner_shield_blue',0,0,0,.8]]],
  ['candles','Chandelier',[['dg_candle_triple',0,0,0,.5]]],['boxes','Pile de caisses',[['dg_box_stacked',0,0,0,1]]],['tower','Tour de guet',[['building_tower_B_blue',0,0,0,1.3]]]
];
DECO.push(['xtree','Sapin de Noël',[['q_xmas_tree',0,0,0,1.2]],1],['snowman','Bonhomme de neige',[['q_snowman',0,0,0,.9]],2],['igloo','Igloo',[['q_igloo',0,0,0,1.5]],2],['elk','Élan',[['q_elk',0,0,0,1.3]],2],
  ['snowpine','Sapin enneigé',[['q_pine_snow',0,0,0,1.2]],2],['snowtree','Arbre enneigé',[['q_tree_snow',0,0,0,1.3]],2],['snowbush','Buisson enneigé',[['q_bush_snow',0,0,0,.9]],2],['snowrock','Rocher enneigé',[['q_rock_snow',0,0,0,.9]],2],
  ['gifts','Cadeaux',[['q_box',0,-.25,0,.5],['q_box',0,.3,.2,.4],['q_box',0,0,-.35,.35]],1]);
/* 1: Christmas only, 2: the whole winter (Christmas and the winter festival) */
DECO.forEach(([k,n,parts,ev])=>{BLD['d_'+k]={n:ev===1?n+' (Noël)':ev===2?n+' (hiver)':n,xm:ev||0,i:'flamed-leaf',base:40,m:1,maxL:1,deco:1,d:'Pour embellir le village. Chaque décoration donne +0,5 % d\'or dans l\'aventure (40 au maximum).',eff:()=>'Décoration · or +0,5 %',parts}});
const isDeco=t=>t==='tree'||!!(BLD[t]&&BLD[t].deco);
const decoN=()=>S.vil.b.filter(b=>isDeco(b.t)).length;
for(const t of ['forge','barracks','archer','mage','cata']){const f=BLD[t].eff;BLD[t].eff=l=>f(l)+` · Aventure : dégâts +${4*l} %`}
const BKEYS=Object.keys(BLD);
/* building numbers used to send villages online: the order of the first versions never changes, new buildings go at the end
   (1.7.4 put the new towers in the middle and shifted every number after them) */
const BNEW=['frost','ballista','storm'],BWIRE=BKEYS.filter(t=>!BNEW.includes(t)).concat(BNEW);
const hallL=()=>{const h=S.vil.b.find(b=>b.t==='hall');return h?h.l:1};
/* counts per castle level; tables stop at 8, later castle levels keep growing a little */
const hv=(a,h)=>h<a.length?a[h]:a[a.length-1]+Math.floor((h-a.length+1)/2);
function bMax(t,h){h=h||hallL();if(BLD[t]&&BLD[t].deco)return BLD[t].xm===1&&!isXmas()||BLD[t].xm===2&&!isXmas()&&!isWinter()?0:6;return{hall:1,wall:25*h,archer:hv([0,1,2,3,4,5,6,7,8],h),mage:hv([0,0,0,1,1,2,2,3,4],h),cata:hv([0,0,0,0,1,1,2,2,3],h),frost:Math.min(4,hv([0,0,0,0,1,1,2,2,3],h)),ballista:Math.min(3,hv([0,0,0,0,0,1,1,2,2],h)),storm:Math.min(3,hv([0,0,0,0,0,0,1,1,2],h)),barracks:1,home:Math.min(8,1+h),forge:h>=2?1:0,mine:hv([0,1,1,2,2,2,3,3,3],h),windmill:h>=2?1:0,well:h>=6?2:h>=3?1:0,tavern:h>=3?1:0,market:h>=3?1:0,church:h>=4?1:0,watermill:h>=4?1:0,archery:h>=5?1:0,camp:hv([0,1,1,2,2,3,3,4,4],h),lab:h>=3?1:0,hut:Math.min(5,hv([0,0,1,1,2,2,2,3,3],h)),store:hv([0,1,1,1,2,2,2,3,3],h),trap:h>=2?Math.min(12,h):0,tree:14}[t]}
/* the lightning tower bounces on more monsters as it levels up */
const stormN=l=>2+Math.min(4,Math.ceil(l/2));
/* tower specialties: from level 5, each defense tower picks one of two ways to fight (free the first time) */
const VSPEC={
  archer:[{n:'Tireurs d\'élite',d:'Portée +40 %',m:{rg:1.4}},{n:'Mitrailleurs',d:'Tire 2 fois plus vite, dégâts −30 %',m:{cd:.5,dmg:.7}}],
  mage:[{n:'Pyromancien',d:'Zone de la boule de feu +50 %',m:{spl:1.5}},{n:'Arcaniste',d:'Une seule cible, dégâts ×2,5',m:{dmg:2.5,spl:0}}],
  cata:[{n:'Bombarde',d:'Dégâts ×1,6, tire un peu moins vite',m:{dmg:1.6,cd:1.3}},{n:'Mortier léger',d:'Tire 2 fois plus vite, zone −25 %',m:{cd:.5,spl:.75}}],
  frost:[{n:'Blizzard',d:'Zone +50 %, ralentit de 60 %',m:{spl:1.5},s:{slowK:.4}},{n:'Pic de glace',d:'Dégâts ×3, ralentit de 30 %',m:{dmg:3},s:{slowK:.7}}],
  ballista:[{n:'Perce-armure',d:'Le carreau touche aussi 2 ennemis derrière la cible',s:{pierce:2}},{n:'Tueuse de géants',d:'Dégâts ×2 contre les boss',s:{bossx:2}}],
  storm:[{n:'Tempête',d:'Rebondit sur 3 monstres de plus',s:{chainP:3}},{n:'Foudre pure',d:'Dégâts ×2, rebondit sur 2 de moins',m:{dmg:2},s:{chainP:-2}}]};
const SPECL=5,vSpec=b=>b&&b.sp!=null&&b.l>=SPECL&&VSPEC[b.t]?VSPEC[b.t][b.sp]:null;
const specCost=b=>Math.ceil(bCost(b.t,b.l)*.25);
/* a tower's numbers once its specialty is applied (used by raids and attacks) */
function specT(base,P){if(!P)return base;const o=Object.assign({},base);for(const k in P.m||{})o[k]=(o[k]||0)*P.m[k];Object.assign(o,P.s||{});return o}
/* king's treasure (1.11): late in the game gold piles up with nothing to buy; it pays permanent bonuses here.
   Prices follow the adventure (the gold of the current zone), so it stays a choice at every stage */
const TRES={dmg:{n:'Arsenal royal',d:'Dégâts de la troupe et des tours en défense',p:5},stn:{n:'Carrières royales',d:'Pierre produite par les carrières',p:4},arm:{n:'Écuries royales',d:'Vie et dégâts des troupes d\'attaque',p:4}};
const trL=k=>((S.tres||{})[k]|0),trB=k=>1+TRES[k].p/100*trL(k),trCost=k=>Math.ceil(goldOf(Math.max(1,S.maxZone))*goldMult()*60*1.55**trL(k)),TRMAX=60;
const bUnlock=t=>{for(let h=1;h<=15;h++)if(bMax(t,h)>0)return h;return 16};
/* village prices follow the adventure economy, so upgrades always cost a few minutes of play */
/* village prices are fixed: they depend only on the building and the level you buy, never on how far you went in the adventure
   or on the rest of the village. Each level is priced for the stage of the game where it is usually reached (zone 8·level + 2). */
const vEcoZ=z=>Math.max(1,goldOf(Math.max(1,Math.round(z)))/20);
const lvlZ=l=>8*Math.max(1,l)+2;
const vEco=()=>vEcoZ(lvlZ(hallL()));
/* the village has its own currency, the stone (gold stays the adventure's money, which grows without end and resets at rebirth).
   Stone prices are fixed and small: they only depend on the building and the level bought */
const bCost=(t,l)=>Math.ceil(BLD[t].base*.2*(t==='hall'?1.75:t==='wall'?1.5:1.6)**(l-1));
const refundOf=x=>{let r=0;for(let l=1;l<=x.l;l++)r+=bCost(x.t,l);if(x.sp>0)r=Math.min(r,x.sp);return Math.floor(r*.5)};
const bCap=t=>t==='hall'?15:(BLD[t].maxL||hallL());
/* the castle goes up a level only once every other building is at the highest level the castle allows (walls and decorations aside) */
const hallWait=()=>S.vil.b.filter(b=>b.t!=='hall'&&b.t!=='wall'&&!isDeco(b.t)&&Math.max(b.l,b.bt?b.nl||0:0)<Math.min(bCap(b.t),hallL())&&!(b.bt&&(b.nl||0)>=Math.min(bCap(b.t),hallL())));
const bCount=t=>S.vil.b.filter(b=>b.t===t).length;
const sumL=t=>S.vil.b.filter(b=>b.t===t).reduce((a,b)=>a+b.l,0);
const levels=t=>S.vil.b.filter(b=>b.t===t&&b.l>0).map(b=>b.l).sort((a,c)=>c-a);
const BT={camp:40,lab:80,hut:30,store:40,hall:60,wall:5,archer:30,mage:60,cata:90,barracks:30,home:20,forge:40,mine:20,windmill:45,well:60,trap:40,tree:0,tavern:60,market:60,church:90,watermill:60,archery:75};
const bTime=(t,l)=>isDeco(t)?0:Math.min(21600,Math.round((BT[t]||60)*1.9**(l-1)));
const busyB=()=>S.vil.b.filter(b=>b.bt).length;
const fmtT=x=>{x=Math.max(0,Math.ceil(x));const h=Math.floor(x/3600),m=Math.floor(x%3600/60),s2=x%60;return h?`${h} h ${String(m).padStart(2,'0')}`:m?`${m} min ${String(s2).padStart(2,'0')}`:`${s2} s`};
const skipCost=b=>Math.max(2,Math.ceil((b.bt-Date.now())/120000));
const mineCap=l=>mineRate(l)*3600*(2+sumL('store'));
const mineRate=l=>l*1.3**(l-1)*450/3600*trB('stn')*(wevOn('mine')?1.5:1)*(1+.1*sumL('windmill')+.08*sumL('watermill'))*(1+.5*deckB('v'))*setB('v',1.25)*affMul('nature',.05);
const vWallMax=()=>Math.round((100+25*hallL()+20*sumL('wall'))*(1+.1*sumL('church')));
const vSoldiers=()=>3+2*sumL('barracks')+sumL('home')+sumL('tavern');
const vForge=()=>1+.15*sumL('forge');
/* hex grid (pointy-top, KayKit tile size) */
const HS=1.1547,SQ3=Math.sqrt(3);let VR=4;
const hx=(q,r)=>[SQ3*HS*(q+r/2),1.5*HS*r];
const hdist=(q,r)=>(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2;
const NB6=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const HEXES=[];
/* land: the starting hexagon (radius 4, plus the rings bought before 3.1) and the parcels bought since, where the player chose.
   A parcel is a tile and its 6 neighbours. LAND holds every tile, BORDER the water tiles that touch the land (where raids land) */
const LAND=new Set(),BORDER=[];let LANDSIG='';
const inLand=(q,r)=>LAND.has(q+','+r);
function vGrid(){const R0=4+((S.vil&&S.vil.ex)||0);LAND.clear();HEXES.length=0;BORDER.length=0;
  for(let q=-R0;q<=R0;q++)for(let r=-R0;r<=R0;r++)if(hdist(q,r)<=R0)LAND.add(q+','+r);
  for(const [q,r] of (S.vil&&Array.isArray(S.vil.pc)?S.vil.pc:[])){LAND.add(q+','+r);for(const [a,c] of NB6)LAND.add((q+a)+','+(r+c))}
  VR=0;for(const k of LAND){const [q,r]=k.split(',').map(Number);HEXES.push([q,r]);VR=Math.max(VR,hdist(q,r))}
  const bs=new Set();for(const [q,r] of HEXES)for(const [a,c] of NB6){const k=(q+a)+','+(r+c);if(!LAND.has(k)&&!bs.has(k)){bs.add(k);BORDER.push([q+a,r+c])}}
  LANDSIG=[...LAND].sort().join(';');
  HEXES.sort((a,b)=>hdist(...a)-hdist(...b)||Math.atan2(...hx(...a))-Math.atan2(...hx(...b)))}
/* the land tiles on the edge (a neighbour is water) */
const landEdge=()=>HEXES.filter(([q,r])=>NB6.some(([a,c])=>!inLand(q+a,r+c)));
vGrid();
/* bigger villages for real builds: one more ring of land per castle level, up to 8 (radius 12) */
const EXMAX=8,exCap=()=>Math.min(EXMAX,hallL());
/* land parcels: price grows with the land already owned; each parcel may hide something */
const pcCount=()=>((S.vil&&S.vil.pc)||[]).length+6*((S.vil&&S.vil.ex)||0);
const pcCost=()=>Math.ceil(200*1.4**pcCount());
const PCFIND=[[35,'Terrain dégagé',null],[25,'Une petite forêt pousse sur ta parcelle','trees'],[15,'Un coffre enterré !','chest'],[10,'Un filon d\'or !','vein'],[8,'Des cristaux d\'essence','ess'],[5,'Un paquet de cartes oublié','pack'],[2,'Une étoile filante tombée ici : 10 étoiles !','stars']];
function buyParcel(q,r){if(!BORDER.some(b=>b[0]===q&&b[1]===r)){vToast('Touche l\'eau au bord de ton île');sfx('miss');return}if(hdist(q,r)>30){vToast('Trop loin du château');sfx('miss');return}
  const c=pcCost();if(S.stone<c){vToast('Pas assez de pierre');sfx('miss');vMode=null;return}S.stone-=c;if(!Array.isArray(S.vil.pc))S.vil.pc=[];S.vil.pc.push([q,r]);vGrid();
  let x=Math.random()*100,f=PCFIND[0];for(const p of PCFIND){if(x<p[0]){f=p;break}x-=p[0]}
  let extra='';const fresh=[[q,r],...NB6.map(([a,b])=>[q+a,r+b])].filter(h=>hexFree(...h));
  if(f[2]==='trees'){const n=2+Math.floor(Math.random()*2);for(const h of fresh.slice(0,n))S.vil.b.push({t:'tree',q:h[0],r:h[1],l:1})}
  else if(f[2]==='chest'){const g=Math.round(c*(.6+Math.random()));S.stone+=g;extra=` +${fmt(g)} pierres`}
  else if(f[2]==='vein'){const g=Math.round(c*2.2);S.stone+=g;extra=` +${fmt(g)} pierres`}
  else if(f[2]==='ess'){const el=biome(S.maxZone).el,n=5+hallL();S.ess[el]+=n;S.stats.essG+=n;extra=` +${n} essences`}
  else if(f[2]==='pack'){S.packs=(S.packs||0)+1}
  else if(f[2]==='stars'){S.stars+=10}
  sfx(f[2]?'chest':'evolve');vib(30);vToast(f[1]+extra);if(V3)vBuildBg();save();dirty=true;
  if(S.stone<pcCost())vMode=null}
const exCost=e=>Math.ceil(150*4**Math.min(e,4)*2**Math.max(0,e-4));
function hexAt(x,z){const q=(SQ3/3*x-z/3)/HS,r=(2/3*z)/HS,s=-q-r;let rq=Math.round(q),rr=Math.round(r);const rs=Math.round(s),dq=Math.abs(rq-q),dr=Math.abs(rr-r),ds=Math.abs(rs-s);if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;return[rq,rr]}
/* a tile can hold one building and one wall: the wall's fences stand on the tile edges, the building in the middle. Tapping the tile picks the building first */
const bAt=(q,r)=>{const i=S.vil.b.findIndex(b=>b.q===q&&b.r===r&&b.t!=='wall');return i>=0?i:S.vil.b.findIndex(b=>b.q===q&&b.r===r)};
const hexFree=(q,r,ignore)=>inLand(q,r)&&S.vil.b.every(b=>b===ignore||b.q!==q||b.r!==r);
/* free for a building of type t: a wall only needs a tile without another wall, a building a tile without another building */
const hexFreeFor=(q,r,t,ignore)=>inLand(q,r)&&S.vil.b.every(b=>b===ignore||b.q!==q||b.r!==r||((b.t==='wall')!==(t==='wall')));
function newVillage(){
  const up=(S.def&&S.def.up)||{},now=Date.now();
  const b=[{t:'hall',q:0,r:0,l:1},{t:'mine',q:-2,r:1,l:1,st:0,ts:now},{t:'barracks',q:2,r:-1,l:Math.max(1,up.tower||0)},{t:'archer',q:0,r:-2,l:1},{t:'home',q:1,r:1,l:1},
    {t:'tree',q:-4,r:2,l:1},{t:'tree',q:4,r:-3,l:1},{t:'tree',q:-1,r:4,l:1},{t:'tree',q:3,r:1,l:1},{t:'tree',q:-3,r:-1,l:1}];
  if(up.forge)b.push({t:'forge',q:-1,r:-1,l:up.forge});
  const ring=HEXES.filter(h=>hdist(...h)===3);const nw=Math.min(6,(up.wall||0)*2);
  for(let k=0,n=0;n<nw&&k<ring.length;k++){const [q,r]=ring[k];if(!b.some(x=>x.q===q&&x.r===r)){b.push({t:'wall',q,r,l:1});n++}}
  return{b,hex:1};
}
function migrateVil(){
  if(S.vil.hex)return;
  const old=S.vil.b;S.vil={b:[],hex:1};
  const h=old.find(x=>x.t==='hall');S.vil.b.push({t:'hall',q:0,r:0,l:h?h.l:1});
  const spots=HEXES.filter(x=>hdist(...x)>=1);let k=0;
  old.filter(x=>x.t!=='hall'&&BLD[x.t]).sort((a,c)=>(a.t==='tree')-(c.t==='tree')).forEach(x=>{while(k<spots.length&&!hexFree(...spots[k]))k++;if(k>=spots.length)return;const [q,r]=spots[k++];const n=Object.assign({},x,{q,r});delete n.i;delete n.j;S.vil.b.push(n)});
}
/* chantiers finished before this page was opened are kept for the return summary */
const AWT=Date.now(),AWF=[];
function vTick(){try{labTick()}catch(e){}
  const now=Date.now();
  for(const b of S.vil.b){if(b.bt&&now>=b.bt&&!CLOCKBAD){if(b.bt<AWT)AWF.push(`${BLD[b.t].n} niv ${b.nl||b.l+1}`);b.l=b.nl||b.l+1;delete b.bt;delete b.nl;if(b.t==='mine'||b.t==='well'){b.ts=now;b.st=b.st||0}vToast(`${BLD[b.t].n} niveau ${b.l} terminé !`);if(!$('vill').classList.contains('on'))toast(`Village : ${BLD[b.t].n} niveau ${b.l} terminé`,'');sfx('claim');dirty=true}}
  for(const b of S.vil.b){
    if(b.t!=='mine'&&b.t!=='well')continue;
    const dt=b.dmg?0:Math.max(0,(now-(b.ts||now))/1000);b.ts=now;
    if(b.t==='mine')b.st=Math.min(mineCap(b.l),(b.st||0)+mineRate(b.l)*dt);
    else b.st=Math.min(3*b.l,(b.st||0)+dt*b.l/1800);
  }
}
function fitScale(m,size){const T=G3.T,z=new T.Box3().setFromObject(m).getSize(new T.Vector3());return size/Math.max(z.x,z.z,.01)}
const REDB=new Set(['castle','barracks','home_A','home_B','blacksmith','mine','windmill','well','lumbermill','tower_A','tower_B','tower_catapult','tavern','market','church','watermill','archeryrange'].map(n=>'building_'+n+'_blue'));
/* walls: which edges of its tile a wall fences.
   Automatic (as before): the edges facing away from the castle, except an edge shared with another wall.
   By hand: b.ed holds the 6 edges chosen in the wall's sheet (one bit per edge, edge k faces neighbour NB6[k]). */
const wallAt=(q,r)=>S.vil.b.find(x=>x.t==='wall'&&x.q===q&&x.r===r);
function wallEdges(b){if(b.ed!==undefined)return [0,1,2,3,4,5].filter(k=>b.ed>>k&1);
  /* like the joints of Clash of Clans walls, every wall shows and joins its neighbours on the same ring:
     fences on the edges facing away from the castle that are free; when another wall stands right outside (a thick wall),
     on all its outer edges, so each ring of a thick wall keeps its own line */
  const N=[0,1,2,3,4,5].filter(k=>wallAt(b.q+NB6[k][0],b.r+NB6[k][1]));
  /* a row of walls is one continuous fence: the edges of each wall between its two neighbours, on the side facing away from the castle
     (both walls of a pair pick the same side, so the fence runs through the corner they share). b.nl: the player chose a separated row */
  if(!b.nl&&(N.length===1||N.length===2)){const r=wallRows().get(b);if(r)return r}
  const out=[0,1,2,3,4,5].filter(k=>edSide(b,k)==='out');if(!out.length)return [0];
  const free=out.filter(k=>!wallAt(b.q+NB6[k][0],b.r+NB6[k][1]));return free.length?free:out}
const edMask=ks=>ks.reduce((m,k)=>m|1<<k,0);
/* rows of walls: each wall with one or two wall neighbours is part of a row, followed from one end to the other.
   The first wall takes the side facing away from the castle; each next wall starts its fence at the corner where the previous one ended,
   so a row is always one unbroken fence, even through bends. Recomputed only when the walls change. */
let wrC={sig:'',m:new Map()};
function wallRows(){const ws=S.vil.b.filter(x=>x.t==='wall');const sig=ws.map(x=>x.q+','+x.r+(x.nl?'n':'')+(x.ed!==undefined?'e'+x.ed:'')).join(';');if(sig===wrC.sig)return wrC.m;
  const m=new Map(),nbs=b=>[0,1,2,3,4,5].filter(k=>wallAt(b.q+NB6[k][0],b.r+NB6[k][1])),at=(b,k)=>wallAt(b.q+NB6[k][0],b.r+NB6[k][1]);
  const ok=b=>!b.nl&&b.ed===undefined&&(nbs(b).length===1||nbs(b).length===2);
  const arc=(a,c)=>{const r=[];for(let k=(a+1)%6;k!==c;k=(k+1)%6)r.push(k);return r};
  const far=e=>e.length?e.reduce((x,k)=>x+hdist(...[0,1].map(i=>[b0.q,b0.r][i]+NB6[k][i])),0)/e.length:-1;let b0=null;
  /* edges of wall b entering from direction back (or -1) and leaving to fwd (or -1); side +1: the fence runs from corner (back, back+1) to corner (fwd-1, fwd) */
  const pick=(b,back,fwd,side)=>{if(back<0){const n=fwd;return side>0?[(n+5)%6,(n+4)%6]:[(n+1)%6,(n+2)%6]}
    if(fwd<0)return side>0?[(back+1)%6,(back+2)%6]:[(back+5)%6,(back+4)%6];
    return side>0?arc(back,fwd):arc(fwd,back)};
  for(const s0 of ws){if(m.has(s0)||!ok(s0))continue;
    /* walk back to an end of the row (or around a closed ring) */
    let start=s0,prev=null,k=0;while(k++<500){const n=nbs(start).map(d=>at(start,d)).filter(x=>x!==prev&&ok(x));if(nbs(start).length!==2||!n.length)break;const nx=n[0];if(nx===s0){break}prev=start;start=nx}
    /* walk forward, choosing the side at the first wall */
    let cur=start,from=-1,side=0;prev=null;k=0;
    {const d=nbs(cur).filter(x=>ok(at(cur,x))||nbs(cur).length===1);const fwd=d.length?d[0]:nbs(cur)[0],back=nbs(cur).length===2?nbs(cur).find(x=>x!==fwd):-1;
      b0=cur;const P=pick(cur,back,fwd,1),Q=pick(cur,back,fwd,-1);side=far(P)>=far(Q)?1:-1;from=back}
    while(cur&&!m.has(cur)&&k++<500){const ds=nbs(cur);let fwd=-1;for(const d of ds){const x=at(cur,d);if(d!==from&&x!==prev&&ok(x)&&!m.has(x)){fwd=d;break}}
      if(fwd<0&&ds.length===2)fwd=ds.find(d=>d!==from);
      const e=pick(cur,from,fwd,side);m.set(cur,e.sort((x,y)=>x-y));if(fwd<0)break;
      /* the fence leaves through the corner shared with the next wall, which sees that corner on the same side: the side stays the same all along the row */
      const nxt=at(cur,fwd);prev=cur;from=(fwd+3)%6;cur=ok(nxt)?nxt:null}
  }
  wrC={sig,m};return m}
/* side of an edge seen from the castle: 'out' (away), 'in' (towards) or 'side' (along the ring) */
const edSide=(b,k)=>{const d=hdist(b.q,b.r),d2=hdist(b.q+NB6[k][0],b.r+NB6[k][1]);return d2>d?'out':d2<d?'in':'side'};
function wallEdgeToggle(b,k){b.ed=edMask(wallEdges(b))^(1<<k)}
/* copies this wall's choice (outer / inner / side edges) to every wall of the same enclosure: walls at the same distance that touch each other */
/* the enclosure of a wall: the walls at the same distance from the castle that touch each other (like a row in Clash of Clans) */
function wallRingOf(b){const d=hdist(b.q,b.r),seen=new Set([b]),q=[b];while(q.length){const x=q.pop();for(const o of NB6){const y=wallAt(x.q+o[0],x.r+o[1]);if(y&&!seen.has(y)&&hdist(y.q,y.r)===d){seen.add(y);q.push(y)}}}return [...seen]}
function wallEdgeRing(b){const d=hdist(b.q,b.r),want={out:0,in:0,side:0},have={out:0,in:0,side:0},on=wallEdges(b);
  for(let k=0;k<6;k++){const sd=edSide(b,k);have[sd]++;if(on.includes(k))want[sd]++}
  const pick=sd=>have[sd]&&want[sd]*2>=have[sd];
  const seen=new Set([b]),q=[b];while(q.length){const x=q.pop();for(const o of NB6){const y=wallAt(x.q+o[0],x.r+o[1]);if(y&&!seen.has(y)&&hdist(y.q,y.r)===d){seen.add(y);q.push(y)}}}
  for(const x of seen)x.ed=edMask([0,1,2,3,4,5].filter(k=>pick(edSide(x,k))&&!(edSide(x,k)==='side'&&wallAt(x.q+NB6[k][0],x.r+NB6[k][1]))));
  return seen.size}
/* building skins. The Christmas pack is given only to those who play during the Christmas period (1 Dec - 6 Jan) and cannot be obtained afterwards:
   a frosty tint and a small Christmas tree next to each building (a tree and a snowman next to the castle) */
const SKINS={xmas:{n:'Noël ❄',d:'Pack exclusif de Noël 2026'},hiver:{n:'Givre',d:'Récompense du Festival d\'hiver'}};
const skinOk=b=>b.t!=='wall'&&!isDeco(b.t)&&b.t!=='trap';
function skinParts(b){if(b.sk==='hiver'&&skinOk(b)&&!b.bt)return [['q_bush_snow',0,.62,.55,.32]];if(b.sk!=='xmas'||!skinOk(b)||b.bt)return [];return b.t==='hall'?[['q_xmas_tree',0,-.75,.55,.45],['q_snowman',0,.78,.5,.3]]:[['q_xmas_tree',0,.62,.55,.32]]}
function skinGrant(){if(!isXmas()||CLOCKBAD)return;if(!$('title').classList.contains('off'))return;if(!S.skins)S.skins={};if(S.skins.xmas)return;S.skins.xmas=Date.now();dirty=true;
  setTimeout(()=>{if(!$('modal').classList.contains('on'))helpModal(`<h2>Pack de Noël débloqué !</h2><p>Parce que tu joues pendant les fêtes, tu gagnes une apparence de Noël pour tes bâtiments : givre et petit sapin. Elle ne pourra plus être obtenue après le 6 janvier.<br><br>Touche un bâtiment du village, puis « Apparence ».</p><button class="big" data-close>Super !</button>`)},2500)}
function bParts(b){const p=bParts0(b).concat(skinParts(b)).concat(b.dmg&&!WAR?[['dg_rubble',0,.38,.3,.55],['dg_rubble',2,-.36,-.22,.45]]:[]);return WAR&&!WAR.o.td?p.map(x=>REDB.has(x[0])?[x[0].replace('_blue','_red')].concat(x.slice(1)):x):p}
function bParts0(b){
  if(TDX[b.t])return TDX[b.t];
  if(b.bt)return [['building_scaffolding']];
  if(BLD[b.t]&&BLD[b.t].parts)return BLD[b.t].parts;
  const l=b.l,v=Math.abs(b.q*7+b.r*13);
  switch(b.t){
    case 'hall':return [['building_castle_blue']].concat(l>=3?[['flag_blue',0,.75,.62,.8]]:[]).concat(l>=5?[['flag_blue',0,-.75,-.6,.8]]:[]).concat(l>=7?[['barrel',0,.7,-.5,1]]:[]);
    case 'wall':{/* a wall puts fences on the edges of its own tile (see wallEdges): by default the edges facing away from the castle */
      const n=l>=3?'fence_stone_straight':'fence_wood_straight',e=wallEdges(b);return e.map(k=>[n,'e'+k,undefined,undefined,l>=5?1.35:undefined])}
    case 'archer':return [[l>=4?'building_tower_B_blue':'building_tower_A_blue']].concat(l>=2?[['bucket_arrows',0,.62,.35,1]]:[]);
    case 'mage':return [['building_church_blue']];
    case 'cata':return [['building_tower_catapult_blue']];
    /* the new defenses are made of library models: a tower tinted ice blue or storm purple with a crystal on its roof,
       and a big crossbow on a wooden platform (part: name, rotation, x, z, size, tint, height) */
    case 'frost':return [['building_tower_B_blue',0,0,0,1,[.75,.95,1.4]],['q_rock_snow',0,.6,.45,.6],['q_bush_snow',0,-.6,.45,.5],['q_gem',0,0,0,.3,0x8fe3ff,2.1]].concat(l>=4?[['q_pine_snow',0,-.62,-.4,.35]]:[]);
    case 'ballista':return [['building_stage_A'],['wp_crossbow_2handed',0,0,0,l>=4?1.6:1.35,null,.9]].concat(l>=3?[['wp_arrow_bundle',0,.6,.45,1]]:[]);
    case 'storm':return [['building_tower_A_blue',0,0,0,1,[1.15,.85,1.45]],['q_gem',0,0,0,.3,0xffe14a,2.1]].concat(l>=3?[['hw_post_lantern',0,.62,.42,.55]]:[]);
    case 'barracks':return [['building_barracks_blue']].concat(l>=3?[['weaponrack',0,.62,.4,.9]]:[]).concat(l>=5?[['target',0,-.6,.45,.9]]:[]);
    case 'home':return [[v%2?'building_home_A_blue':'building_home_B_blue']].concat(l>=3?[['barrel',0,.55,.4,1]]:[]);
    case 'forge':return [['building_blacksmith_blue']];
    case 'mine':return [['building_mine_blue']].concat(l>=3?[['wheelbarrow',0,.6,.45,1]]:[]);
    case 'windmill':return [['building_windmill_blue']];
    case 'well':return [['building_well_blue']];
    case 'trap':return [['building_lumbermill_blue']];
    case 'tree':return [[['tree_single_A','tree_single_B','trees_A_small','trees_A_medium','trees_B_medium'][v%5]]].concat(v%3===0?[['rock_single_A',0,.55,.4,1]]:[]);
  }
  return [];
}
let V3=null,v3p=null,vSel=-1,vMode=null,vSheet='';
/* model files are fetched once and shared; on a first visit they are all requested together instead of one after the other */
const MJ={};
function mfetch(name){if(!MJ[name])MJ[name]=fetch('kk/'+name+'.json').then(r=>{if(!r.ok)throw new Error(name);return r.text()}).catch(e=>{delete MJ[name];throw e});return MJ[name]}
async function prefetchModels(){
  if(await cget('bg'))return;
  const n=new Set(['ch_SH_Mage','ch_SH_Warrior','ch_SH_Rogue','ch_Knight','ch_Barbarian','ch_Mage','ch_Rogue','ch_RogueNH','ch_Skeleton_Minion','ch_Skeleton_Warrior','ch_Skeleton_Rogue','ch_Skeleton_Mage','hex_grass','cloud_big','cloud_small']);
  Object.values(ICONDEF).forEach(v=>n.add(v[0]));Object.values(PROPDEF).forEach(v=>n.add(v));Object.values(WMOD).forEach(v=>n.add(v[0]));
  BGDEF.forEach(d=>{d.pool.forEach(p=>n.add(p[0]));d.far.forEach(f=>n.add(f))});
  for(const m of n)mfetch(m).catch(()=>{});
}
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error(src));document.head.appendChild(s)})}
let G3=null,g3p=null;
function three(){
  if(g3p)return g3p;
  g3p=(async()=>{
    const CDN='https://cdn.jsdelivr.net/npm/three@0.147.0/';
    const L=window.claude?null:'lib/';
    const ld=async(cdn,loc)=>{if(L){try{await loadScript(L+loc);return}catch(e){}}await loadScript(CDN+cdn)};
    await ld('build/three.min.js','three.min.js');
    /* a renderer made to bake a picture must give its WebGL context back to the phone, or after many bakes the browser drops the oldest one: the village */
    {const TH=window.THREE,R0=TH.WebGLRenderer;if(!R0.__ctxFree){const R1=function(o){const r=new R0(o),d0=r.dispose;r.dispose=function(){d0.call(r);try{if(!r.__keep)r.forceContextLoss()}catch(e){}};return r};R1.prototype=R0.prototype;R1.__ctxFree=1;TH.WebGLRenderer=R1}}await ld('examples/js/loaders/GLTFLoader.js','GLTFLoader.js');await ld('examples/js/controls/OrbitControls.js','OrbitControls.js');
    G3={T:window.THREE,loader:new window.THREE.GLTFLoader(),cache:{},json:{}};return G3;
  })().catch(e=>{g3p=null;throw e});
  return g3p;
}
/* GPU memory: troops, dragons and heroes are loaded whole for each battle; they must be freed afterwards or the phone
   runs out of graphics memory after a few attacks and the page crashes. Shared models (the cache, level tints) are marked and kept. */
const MAPK=['map','normalMap','emissiveMap','roughnessMap','metalnessMap','aoMap','alphaMap'];
function keepRes(m){if(m.geometry)m.geometry.userData.keep=1;for(const mt of [].concat(m.material||[])){mt.userData.keep=1;for(const k of MAPK)if(mt[k])mt[k].userData.keep=1}}
function freeObj(o){if(!o)return;if(o.parent)o.parent.remove(o);
  o.traverse(m=>{if(m.isSkinnedMesh&&m.skeleton)m.skeleton.dispose();if(m.geometry&&!m.geometry.userData.keep)m.geometry.dispose();
    for(const mt of [].concat(m.material||[])){if(mt.userData.keep)continue;for(const k of MAPK)if(mt[k]&&!mt[k].userData.keep)mt[k].dispose();mt.dispose()}})}
function model(name){
  if(!G3.cache[name])G3.cache[name]=loadGLB(name).then(g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;keepRes(o)}});return g.scene});
  return G3.cache[name].then(s=>s.clone(true));
}
async function loadGLB(name){
  const j=JSON.parse(await mfetch(name));
  /* some library models were exported with their own lamps: drop them, the game lights its scenes itself */
  if(j.extensions&&j.extensions.KHR_lights_punctual){delete j.extensions.KHR_lights_punctual;for(const nd of j.nodes||[])if(nd.extensions)delete nd.extensions.KHR_lights_punctual}
  const s64=atob(j.buffers[0].uri.split(',')[1]),bin=new Uint8Array(s64.length);for(let i=0;i<s64.length;i++)bin[i]=s64.charCodeAt(i);
  delete j.buffers[0].uri;
  const js=new TextEncoder().encode(JSON.stringify(j)),jl=Math.ceil(js.length/4)*4,bl=Math.ceil(bin.length/4)*4;
  const buf=new ArrayBuffer(12+8+jl+8+bl),dv=new DataView(buf),u8=new Uint8Array(buf);
  dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,buf.byteLength,true);
  dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);u8.set(js,20);for(let i=js.length;i<jl;i++)u8[20+i]=32;
  dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004E4942,true);u8.set(bin,28+jl);
  /* one texture for one picture: the KayKit buildings all use the same colour sheet (as a file for the blue ones, inside each
     file for the red ones); without this every model sent its own copy to the graphics memory, and an attack on a big
     red village could make an iPhone close the game */
  let tkey=null;if(j.images&&j.images.length===1){const im=j.images[0];if(im.uri&&!/^data:/.test(im.uri))tkey='u:'+im.uri;
    else if(im.bufferView!=null&&j.bufferViews&&j.bufferViews[im.bufferView]){const bv=j.bufferViews[im.bufferView],o=bv.byteOffset||0,n=bv.byteLength;let h=2166136261;for(let i=0;i<n;i+=Math.max(1,n>>12))h=Math.imul(h^bin[o+i],16777619);tkey='b:'+n+':'+(h>>>0)}}
  return new Promise((res,rej)=>G3.loader.parse(buf,'kk/',g=>{if(tkey)texShare(g.scene,tkey);res(g)},rej));
}
const TEXC={};
function texShare(root,key){root.traverse(m=>{if(!m.isMesh)return;for(const mt of [].concat(m.material||[])){const t=mt.map;if(!t)continue;
  if(!TEXC[key]){TEXC[key]=t;t.userData.keep=1;continue}if(t!==TEXC[key]){mt.map=TEXC[key];mt.needsUpdate=true;t.dispose()}}})}
/* KayKit characters: which props each one holds */
const CHAR={
  Knight:{show:['1H_Sword','Round_Shield']},Barbarian:{show:['2H_Axe']},Mage:{show:['2H_Staff']},Rogue:{show:['2H_Crossbow']},
  RogueNH:{show:[]},Skeleton_Minion:{w:[['Skeleton_Blade','r']]},Skeleton_Warrior:{w:[['Skeleton_Axe','r'],['Skeleton_Shield_Small_A','l']]},Skeleton_Rogue:{w:[['Skeleton_Blade','r']]},Skeleton_Mage:{w:[['Skeleton_Staff','r']]}
};
const PROPS=['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Round_Shield','Spike_Shield','1H_Sword','2H_Sword','1H_Axe_Offhand','Barbarian_Round_Shield','1H_Axe','2H_Axe','Mug','Spellbook','Spellbook_open','1H_Wand','2H_Staff','Knife_Offhand','1H_Crossbow','2H_Crossbow','Knife','Throwable'];
/* characters are loaded once per kind and then cloned with their own skeleton: 60 soldiers share one set of meshes and textures,
   instead of 60 full copies that used to fill the phone's memory and crash the page */
const CHC={};
function skClone(src){const look=new Map(),clone=src.clone(),pt=(a,b)=>{look.set(a,b);for(let i=0;i<a.children.length;i++)pt(a.children[i],b.children[i])};pt(src,clone);
  /* the pieces of one character share one skeleton copy (one bone texture per character instead of one per piece: much less memory on phones) */
  const sks=new Map(),back=new Map([...look].map(([a,b])=>[b,a]));clone.traverse(n=>{if(!n.isSkinnedMesh)return;const s0=back.get(n);let sk=sks.get(s0.skeleton);if(!sk){sk=s0.skeleton.clone();sk.bones=s0.skeleton.bones.map(b=>look.get(b));sks.set(s0.skeleton,sk)}n.bindMatrix.copy(s0.bindMatrix);n.bind(sk,n.bindMatrix)});
  return clone}
/* the animated pieces of a character (body, head, arms, legs) that share a material, a parent and a skeleton are merged into one mesh:
   half as many draws per character, same look and same animations */
function mergeSkinned(root){const groups=new Map();
  root.traverse(o=>{if(!o.isSkinnedMesh||!o.visible||o.morphTargetInfluences||!o.geometry.index)return;const k=[o.parent.uuid,o.material.uuid,o.skeleton.uuid,o.matrix.elements.map(v=>v.toFixed(5)).join(','),o.bindMatrix.elements.map(v=>v.toFixed(5)).join(',')].join('|');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)});
  const T=window.THREE;let n=0;
  for(const list of groups.values()){if(list.length<2)continue;const names=['position','normal','uv','skinIndex','skinWeight'];if(!list.every(m=>names.every(a=>m.geometry.attributes[a])))continue;
    let nv=0,ni=0;for(const m of list){nv+=m.geometry.attributes.position.count;ni+=m.geometry.index.count}
    const g=new T.BufferGeometry(),idx=new Uint32Array(ni);let vo=0,io=0;
    for(const a of names){const sz=list[0].geometry.attributes[a].itemSize,arr=new Float32Array(nv*sz);let o2=0;for(const m of list){const at=m.geometry.attributes[a];for(let i=0;i<at.count;i++){for(let c=0;c<sz;c++)arr[o2++]=c===0?at.getX(i):c===1?at.getY(i):c===2?at.getZ(i):at.getW(i)}}g.setAttribute(a,new T.BufferAttribute(arr,sz))}
    for(const m of list){const ix=m.geometry.index;for(let i=0;i<ix.count;i++)idx[io++]=ix.getX(i)+vo;vo+=m.geometry.attributes.position.count}
    g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();g.computeBoundingBox();
    const m0=list[0],mm=new T.SkinnedMesh(g,m0.material);mm.name=m0.name+'_merged';mm.position.copy(m0.position);mm.quaternion.copy(m0.quaternion);mm.scale.copy(m0.scale);mm.castShadow=m0.castShadow;mm.receiveShadow=m0.receiveShadow;mm.frustumCulled=false;
    m0.parent.add(mm);mm.bind(m0.skeleton,m0.bindMatrix);for(const m of list){m.parent.remove(m);m.geometry.dispose()}keepRes(mm);n++}
  return n}
async function loadChar(name){
  if(!CHC[name])CHC[name]=(async()=>{const g=await loadGLB('ch_'+name),c=CHAR[name]||{};
    g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;keepRes(o)}if(PROPS.includes(o.name)&&!(c.show||[]).includes(o.name))o.visible=false});
    for(const [w,side] of c.w||[]){let bone=null;g.scene.traverse(o=>{if(!bone&&/handslot/i.test(o.name)&&o.name.toLowerCase().endsWith(side))bone=o});
      if(bone){const m=await model('w_'+w);bone.add(m)}}
    try{mergeSkinned(g.scene)}catch(e){console.error(e)}
    return g})().catch(e=>{delete CHC[name];throw e});
  const t=await CHC[name];return {scene:skClone(t.scene),animations:t.animations};
}
/* pre-rendered sprite sheets for the 2D defense */
/* baked images are kept in IndexedDB so the 3D preparation only happens once */
const BAKEV='b27_';let idbP=null,firstBake=false;
function idb(){return idbP||(idbP=new Promise(res=>{try{const q=indexedDB.open('petitheros',1);q.onupgradeneeded=()=>q.result.createObjectStore('bake');
  q.onsuccess=()=>{const db=q.result;res(db);try{const c=db.transaction('bake','readwrite').objectStore('bake').openCursor();c.onsuccess=()=>{const k=c.result;if(!k)return;if(!String(k.key).startsWith(BAKEV))k.delete();k.continue()}}catch(e){}};
  q.onerror=()=>res(null)}catch(e){res(null)}}))}
async function cget0(k){const db=await idb();if(!db)return null;return new Promise(r=>{try{const q=db.transaction('bake').objectStore('bake').get(BAKEV+k);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)}catch(e){r(null)}})}
/* images prepared in advance and shipped with the game (outils/precalcul.js): on a first visit the phone downloads them instead of rendering them in 3D */
const PRE=['icn5','hth3','xth3','spr','bg','dgi2','vth7','crs5','pti'];
async function revive(v){if(v&&typeof v==='object'){if(v.__b)return await (await fetch(v.__b)).blob();if(Array.isArray(v))return Promise.all(v.map(revive));const o={};for(const k in v)o[k]=await revive(v[k]);return o}return v}
/* precomputed images: one download per key, started early and in parallel on a first launch */
const PREP={};
const preFetch=k=>PREP[k]||(PREP[k]=fetch('pre/'+BAKEV+k+'.json').then(r=>r.ok?r.json():null).catch(()=>null));
/* 1.47: two callers of the same key share one download (the backgrounds were downloaded twice at first launch) */
const PRR={};
async function preGet(k){if(!PRE.includes(k))return null;if(!PRR[k]){PRR[k]=preFetch(k).then(j=>{delete PREP[k];return j?revive(j):null}).catch(()=>null);setTimeout(()=>{delete PRR[k]},60000)}try{return await PRR[k]}catch(e){return null}}
async function cget(k){let v=await cget0(k);if(v)return v;v=await preGet(k);if(v){cset(k,v);return v}firstBake=true;return null}
/* the value is fully prepared before the transaction opens: a transaction left waiting closes by itself and the save was silently lost */
async function cset(k,v){try{const val=await v,db=await idb();if(!db)return;const tx=db.transaction('bake','readwrite');tx.onabort=tx.onerror=()=>console.warn('cache',k,tx.error&&tx.error.name);tx.objectStore('bake').put(val,BAKEV+k)}catch(e){console.warn('cache',k,e&&e.name)}}
const cv2b=cv=>new Promise(r=>cv.toBlob(b=>r(b),'image/png'));
async function b2cv(b){const im=await createImageBitmap(b),c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);if(im.close)im.close();return c}
const encS=async s=>({b:await cv2b(s.cv),fw:s.fw,fh:s.fh,n:s.n,thumb:s.thumb});
/* sprite sheets stay compressed: an <img> the browser may un-decode when it is not drawn, instead of a canvas that keeps every pixel in memory (~50 MB before) */
const decS=async s=>{const url=URL.createObjectURL(s.b),im=new Image();im.src=url;try{await im.decode()}catch(e){}return{cv:im,url,fw:s.fw,fh:s.fh,n:s.n,thumb:s.thumb}};
async function encMap(o){const r={};for(const k in o)r[k]=await encS(o[k]);return r}
async function decMap(o){const r={};await Promise.all(Object.keys(o).map(async k=>{r[k]=await decS(o[k])}));return r}
const TST=new Set();
const BOOTK=['hth','icn','spr','bg','xth','hero'];
function tstep(k){TST.add(k);if(BOOTK.every(x=>TST.has(x)))setTimeout(bootDone,150);const e=$('tload');if(e&&e.style.display!=='none')e.textContent=`${firstBake?'Première préparation des modèles 3D':'Chargement'}… ${Math.min(99,Math.round(TST.size/6*100))} %`;bootTick()}
/* loading screen at start: real progress (with a slow creep so it never looks frozen), tips, then a fade to the title */
const BTIPS=['Astuce : « Tout améliorer » lance autant de chantiers que tu as d\'ouvriers libres.','Astuce : dans les Tours, appelle la vague plus tôt pour gagner de l\'or de siège.','Astuce : les tirs magiques traversent l\'armure, mais les spectres y résistent.','Astuce : les camps d\'entraînement agrandissent ton armée d\'attaque.','Astuce : le laboratoire rend chaque troupe plus forte.','Astuce : glisse ton doigt sur l\'écran pour déchirer un paquet de cartes.','Astuce : ton château renforce toutes les tours de défense.','Astuce : les cartes de ton deck donnent des bonus dans chaque mode.'];
let BOOT={t0:Date.now(),p:0,done:false,tip:Math.floor(Math.random()*BTIPS.length),tt:0};
function bootTick(){const b=$('boot');if(!b||BOOT.done)return;const real=Math.min(.99,TST.size/6),creep=Math.min(.9,(Date.now()-BOOT.t0)/14000);BOOT.p=Math.max(BOOT.p,real,creep*.85);
  $('bbarf').style.width=Math.round(BOOT.p*100)+'%';$('btxt').textContent=`${firstBake?'Première préparation des modèles 3D (une seule fois)':'Chargement'}… ${Math.round(BOOT.p*100)} %`;
  if(Date.now()-BOOT.tt>3500){BOOT.tt=Date.now();BOOT.tip=(BOOT.tip+1)%BTIPS.length;const t=$('btip');t.classList.remove('in');void t.offsetWidth;t.textContent=BTIPS[BOOT.tip];t.classList.add('in')}}
function bootDone(){if(BOOT.done)return;BOOT.done=true;const b=$('boot');if(!b)return;$('bbarf').style.width='100%';$('btxt').textContent='Prêt !';setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),600)},250)}
{const loop=()=>{if(BOOT.done)return;bootTick();if(Date.now()-BOOT.t0>30000){bootDone();return}setTimeout(loop,200)};setTimeout(loop,50)}
let SPR=null,sprP=null;
const SPRDEF={
  sk_min:['Skeleton_Minion','Walking_D_Skeletons',0],sk_war:['Skeleton_Warrior','Walking_D_Skeletons',0],sk_rog:['Skeleton_Rogue','Running_C',0],sk_mag:['Skeleton_Mage','Walking_A',0],
  ad_min:['Skeleton_Minion','Idle_Combat',2],ad_war:['Skeleton_Warrior','Idle_Combat',2],ad_rog:['Skeleton_Rogue','Idle_Combat',2],ad_mag:['Skeleton_Mage','Idle_Combat',2],
  so_rog:['Rogue','2H_Ranged_Shooting',1],so_kni:['Knight','Walking_A',1],so_bar:['Barbarian','Walking_A',1],so_mag:['Mage','Spellcasting',1]
};
const PROPDEF={p_tree:'tree_single_A',p_trees:'trees_A_small',p_rock:'rock_single_C',p_barrel:'barrel',p_crate:'crate_A_small',p_home:'building_home_A_blue',p_tower:'building_tower_A_blue',p_chest:'dg_chest_gold',p_banB:'dg_banner_blue',p_arrow:'wp_arrow',p_banR:'dg_banner_red',p_spikes:'dg_spikes',p_pillar:'dg_pillar',p_gate:'dg_gate',p_bomb:'wp_smokebomb',p_tower2:'building_tower_B_blue',p_cata:'building_tower_catapult_blue',p_frost:{t:'frost',l:2},p_ball:{t:'ballista',l:2},p_storm:{t:'storm',l:2},p_wall:'wall_straight',p_log:'resource_lumber',p_mound:'dg_rubble'};
/* a prop is one library model, or a whole building (its parts, tints and crystals) */
async function propModel(n){if(typeof n==='string')return model(n);const T=G3.T,g=new T.Group();
  for(const [pn,,ox,oz,s,tc,py] of bParts({t:n.t,q:1,r:0,l:n.l})){const m=await model(pn);m.position.set(ox||0,py||0,oz||0);if(s)m.scale.setScalar(s);if(tc!=null)partTint(m,tc);g.add(m)}return g}
async function bakeProps(out,keys,T,R,sc,FW){const pc=new T.PerspectiveCamera(30,1,.1,60);
  for(const k of keys){const m=await propModel(PROPDEF[k]);sc.add(m);const box=new T.Box3().setFromObject(m),c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3()).length();
    R.setSize(FW,FW);pc.aspect=1;pc.updateProjectionMatrix();pc.position.set(c.x,c.y+s*.75,c.z+s*1.55);pc.lookAt(c);R.render(sc,pc);
    const cv=document.createElement('canvas');cv.width=FW;cv.height=FW;cv.getContext('2d').drawImage(R.domElement,0,0);out[k]={cv,fw:FW,fh:FW,n:1};sc.remove(m)}}
/* the creatures' pictures are kept in their own cache: they are not saved a second time with these */
const sprOwn=o=>{const r={};for(const k in o)if(!(CRS&&k in CRS&&CRS[k]===o[k]))r[k]=o[k];return r};
async function bakePropsMissing(o,keys){await three();const T=G3.T,FW=128,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.outputEncoding=T.sRGBEncoding;R.setClearColor(0,0);
  const sc=new T.Scene();sc.add(new T.HemisphereLight(0xeaf4ff,0x55463a,.75));const l=new T.DirectionalLight(0xfff0d8,1.05);l.position.set(-3,6,5);sc.add(l);
  const add={};await bakeProps(add,keys,T,R,sc,FW);R.dispose();Object.assign(o,add);cset('spr',encMap(sprOwn(o)))}
function bakeSprites(){
  if(sprP)return sprP;
  sprP=(async()=>{
    const ch=await cget('spr');if(ch){const o=await decMap(ch);SPR=o;if(CRS)crApply();bestT=0;if(M&&!M.dead)spawnArt();tstep('spr');
      /* images added to the game later are made alone, the others come from the cache */
      const miss=Object.keys(PROPDEF).filter(k=>!o[k]);if(miss.length)setTimeout(()=>bakePropsMissing(o,miss).catch(e=>console.warn(e)),2500);return o}
    await three();const T=G3.T,FW=128,FH=150,NF=8;
    const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(FW,FH);R.outputEncoding=T.sRGBEncoding;R.setClearColor(0,0);
    const sc=new T.Scene();sc.add(new T.HemisphereLight(0xeaf4ff,0x55463a,.75));const l=new T.DirectionalLight(0xfff0d8,1.05);l.position.set(-3,6,5);sc.add(l);
    const cam=new T.PerspectiveCamera(30,FW/FH,.1,50);cam.position.set(0,3.2,6.6);cam.lookAt(0,1.05,0);
    const out={};
    const names=[...new Set(Object.values(SPRDEF).map(v=>v[0]))];
    const chars={};await Promise.all(names.map(async n=>{chars[n]=await loadChar(n)}));
    const BW=220,BH=240,cam2=new T.PerspectiveCamera(28,BW/BH,.1,50);cam2.position.set(0,1.9,6.2);cam2.lookAt(0,1.12,0);
    for(const [k,[n,anim,back]] of Object.entries(SPRDEF)){
      const big=back===2,fw=big?BW:FW,fh=big?BH:FH,cm=big?cam2:cam;R.setSize(fw,fh);
      const g=chars[n],clip=g.animations.find(a=>a.name===anim)||g.animations[0];
      const holder=new T.Group();holder.add(g.scene);holder.rotation.y=back===1?Math.PI:back===2?-Math.PI/3:0;sc.add(holder);
      const mx=new T.AnimationMixer(g.scene),act=mx.clipAction(clip);act.play();
      const cv=document.createElement('canvas');cv.width=fw*NF;cv.height=fh;const cx=cv.getContext('2d');
      for(let f=0;f<NF;f++){mx.setTime(clip.duration*f/NF);R.render(sc,cm);cx.drawImage(R.domElement,f*fw,0)}
      sc.remove(holder);out[k]={cv,fw,fh,n:NF};if(big){const t=document.createElement('canvas');t.width=fw;t.height=fh;t.getContext('2d').drawImage(cv,0,0,fw,fh,0,0,fw,fh);out[k].thumb=t.toDataURL('image/png')}
    }
    const pc=new T.PerspectiveCamera(30,1,.1,60);
    await bakeProps(out,Object.keys(PROPDEF),T,R,sc,FW);
    const FLYDEF={fl_skull:'hw_skull',fl_skullc:'hw_skull_candle',fl_pump:'hw_pumpkin_orange_jackolantern',fl_pumpy:'hw_pumpkin_yellow_jackolantern'};
    for(const [k,n] of Object.entries(FLYDEF)){
      const m=await model(n),g=new T.Group();g.add(m);sc.add(g);const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).length();
      R.setSize(FW,FW);pc.aspect=1;pc.updateProjectionMatrix();pc.position.set(c.x,c.y+sz*.45,c.z+sz*1.7);pc.lookAt(c);
      const cv=document.createElement('canvas');cv.width=FW*NF;cv.height=FW;const cx=cv.getContext('2d');
      for(let f=0;f<NF;f++){const a=f/NF*Math.PI*2;g.rotation.set(Math.sin(a+1)*.12,Math.sin(a)*.5,Math.sin(a+2)*.15);R.render(sc,pc);cx.drawImage(R.domElement,f*FW,0)}
      out[k]={cv,fw:FW,fh:FW,n:NF};sc.remove(g);
    }
    R.dispose();SPR=out;if(CRS)crApply();cset('spr',encMap(sprOwn(out)));tstep('spr');bestT=0;if(M&&!M.dead)spawnArt();return out;
  })().catch(e=>{console.error(e);sprP=null;return null});
  return sprP;
}

/* 3D backdrops for the adventure (one per region, rendered once) */
let BGI=null,bgP=null;
const BGDEF=[
  {g:[.62,.86,.42],pool:[['tree_single_A',3],['trees_A_small',3],['tree_single_B',2],['rock_single_A',1],['building_home_A_blue',1],['building_home_B_blue',1],['building_windmill_blue',1]],far:['hills_A_trees','mountain_A_grass_trees'],n:20},
  {g:[.38,.62,.32],pool:[['trees_A_medium',4],['trees_B_medium',4],['tree_single_B',3],['trees_A_small',2],['rock_single_C',1]],far:['mountain_A_grass_trees','hills_A_trees'],n:30},
  {g:[1,.8,.48],flat:0xe2bd78,t:[1.1,.85,.55],pool:[['rock_single_A',3],['rock_single_C',3],['hw_tree_dead_small',2],['tent',1],['barrel',1],['crate_A_small',1]],far:['mountain_B_grass'],n:16},
  {g:[.86,.95,1.05],flat:0xe9f3fb,t:[1.25,1.35,1.5],pool:[['tree_single_A',3],['trees_A_small',2],['rock_single_C',2]],far:['mountain_A_grass_trees','mountain_B_grass'],n:18},
  {g:[.32,.34,.46],flat:0x55536e,t:[.75,.75,.95],pool:[['hw_gravestone',4],['hw_grave_A',2],['hw_tree_dead_large',2],['hw_tree_dead_medium',2],['hw_lantern_standing',2],['hw_pumpkin_orange',1],['hw_fence',2]],far:['hw_crypt'],n:22},
  {g:[.42,.22,.2],flat:0x5e2e28,t:[.7,.4,.35],pool:[['rock_single_A',3],['rock_single_C',3],['hw_tree_dead_medium',2],['hw_tree_dead_small',2],['hw_skull_candle',1]],far:['mountain_B_grass'],n:16},
  {g:[.3,.26,.55],flat:0x3d3272,t:[.75,.6,1.4],pool:[['rock_single_A',3],['rock_single_C',3],['hw_tree_dead_small',1],['tree_single_A',1]],far:['mountain_B_grass','mountain_A_grass_trees'],n:14},
  {g:[.25,.45,.6],flat:0x1f5a73,t:[.55,.85,1.25],pool:[['rock_single_A',4],['rock_single_C',4],['hw_tree_dead_small',2],['hw_skull_candle',1]],far:['mountain_B_grass'],n:16,last:1},
  {g:[.22,.16,.3],flat:0x2a1d3a,t:[.6,.5,.75],pool:[['hw_gravestone',3],['hw_tree_dead_large',3],['hw_lantern_standing',2],['hw_crypt',1],['hw_fence',2]],far:['hw_crypt','mountain_B_grass'],n:20,last:1},
  {g:[.95,.88,1],flat:0xf0e2ff,t:[1.2,1.12,1.4],pool:[['tree_single_A',3],['trees_A_small',3],['rock_single_C',2],['building_tower_A_blue',1]],far:['mountain_A_grass_trees','hills_A_trees'],n:20,last:1},
  {g:[.45,.62,.36],pool:[['qn_willow_1',3],['qn_willow_2',2],['qn_lilypad',3],['waterplant_A',3],['hw_tree_dead_medium',2],['qn_bush_1',2],['qn_treestump_moss',1]],far:['hills_A_trees','mountain_A_grass_trees'],n:24,last:1},
  {g:[.85,.6,.36],flat:0xc98a4e,t:[1.1,.8,.6],pool:[['qn_palmtree_1',3],['qn_palmtree_2',2],['qn_plant_1',3],['qn_plant_3',2],['rock_single_A',2],['rock_single_C',2],['qn_bushberries_1',1]],far:['mountain_B_grass','hills_A_trees'],n:22,last:1},
  {g:[.9,.96,1.05],flat:0xeef6fc,t:[1.25,1.35,1.5],pool:[['q_pine_snow',4],['q_tree_snow',3],['q_rock_snow',3],['q_bush_snow',2],['q_igloo',1],['q_snowman',1]],far:['mountain_B_grass','mountain_A_grass_trees'],n:22,last:1},
  {g:[.4,.2,.18],flat:0x4a2420,t:[.7,.38,.32],pool:[['rock_single_A',3],['rock_single_C',3],['hw_skull',2],['hw_ribcage',2],['hw_bone_A',2],['hw_tree_dead_medium',2],['dg_chest_gold',1],['dg_coin_stack',1]],far:['mountain_B_grass'],n:20,last:1},
];
function bakeBackdrops(){
  if(bgP)return bgP;
  bgP=(async()=>{
    /* only the regions missing from the saved pictures are drawn (1.11 added two) */
    let out=await cget('bg');const miss=out?[...BIOMES.keys()].filter(i=>!out[i]):null;if(!out||miss.length){if(out&&miss.length){tstep('bg');BGI=out;applyBiome()}
    await three();const T=G3.T,W=720,H=760;
    const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
    out=out||[];
    for(const bi of (miss||[...BIOMES.keys()])){
      const B=BIOMES[bi],D2=BGDEF[bi],sc=new T.Scene(),sky=new T.Color(B.sky);sc.background=sky;sc.fog=new T.Fog(sky,16,40);
      sc.add(new T.HemisphereLight(0xe4f0ff,0x4a4030,bi===4||bi===6?.5:.7));const sun=new T.DirectionalLight(bi===5?0xffb080:0xfff0d8,bi===4?.6:1);sun.position.set(-8,14,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60});sc.add(sun);
      const rr=rng(bi*131+5),tint=(o,c)=>{if(!c)return;o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.setRGB(m.material.color.r*c[0],m.material.color.g*c[1],m.material.color.b*c[2])}})};
      const add=async(n,x,z,ry,s,c)=>{const m=await model(n);m.position.set(x,0,z);m.rotation.y=ry;m.scale.setScalar(s);tint(m,c);sc.add(m);return m};
      const g0=await model('hex_grass');g0.traverse(m=>{if(m.isMesh){m.material=m.material.clone();if(D2.flat){m.material.map=null;m.material.color.setHex(D2.flat)}else m.material.color.setRGB(...D2.g);m.material.needsUpdate=true}});
      for(let q=-14;q<=14;q++)for(let r=-12;r<=4;r++){const [x,z]=hx(q,r);if(Math.abs(x)>17||z<-24||z>5)continue;const g=g0.clone();g.position.set(x,-(Math.abs(q*7+r*3)%5)*.02,z);sc.add(g)}
      for(let i=0;i<5;i++)await add(pick2(D2.far,rr),-16+i*8+rr()*3,-19-rr()*4,rr()*6,1.6+rr()*.8,D2.t);
      const tot=D2.pool.reduce((a,p)=>a+p[1],0);
      for(let i=0;i<D2.n;i++){let t=rr()*tot,n=D2.pool[0][0];for(const [k,w] of D2.pool){if((t-=w)<0){n=k;break}}
        let x,z;if(rr()<.55){x=(rr()*2-1)*13;z=-6-rr()*10}else{x=(rr()<.5?-1:1)*(5.2+rr()*6);z=-4+rr()*6}
        const big=/building|crypt|mountain|hills/.test(n);await add(n,x,z,rr()*6,(big?1:1.1)+rr()*.35,/^hw_|rock|mountain/.test(n)?D2.t:(bi===3?D2.t:null))}
      for(let i=0;i<3;i++){const c=await model(rr()<.5?'cloud_big':'cloud_small');c.position.set(-10+i*9+rr()*3,7+rr()*2,-16-rr()*4);c.traverse(m=>{if(m.isMesh)m.castShadow=false});if(bi===4||bi===6)tint(c,[.6,.6,.8]);sc.add(c)}
      const cam=new T.PerspectiveCamera(38,W/H,.1,80);cam.position.set(0,3.4,9.5);cam.lookAt(0,1.4,-4);
      R.render(sc,cam);out[bi]=R.domElement.toDataURL('image/jpeg',.86);
    }
    R.dispose();cset('bg',out)}
    BGI=out;tstep('bg');setTimeout(()=>three().catch(()=>{}),2500);applyBiome();$('title').style.background=`url(${out[0]}) 50% 100%/cover`;$('tload').style.display='none';return out;
  })().catch(e=>{console.error(e);bgP=null});
  return bgP;
}
function pick2(a,r){return a[Math.floor(r()*a.length)]}

/* 3D hero (KayKit adventurers) */
const HERO3D={
  egg:{c:'Knight',show:[],hide:['Knight_Helmet','Knight_Cape'],atk:'1H_Melee_Attack_Chop'},
  lumi:{c:'Knight',show:['1H_Sword'],hide:['Knight_Helmet','Knight_Cape'],atk:'1H_Melee_Attack_Chop'},
  guerrier:{c:'Knight',show:['1H_Sword','Round_Shield'],hide:['Knight_Cape'],atk:'1H_Melee_Attack_Chop'},
  paladin:{c:'Knight',show:['1H_Sword','Badge_Shield'],atk:'1H_Melee_Attack_Chop',glow:'#7cc8ff'},
  champion:{c:'Knight',show:['2H_Sword'],atk:'2H_Melee_Attack_Chop',f:'sepia(.55) saturate(2.2) brightness(1.12)',glow:'#ffd23f'},
  berserker:{c:'Barbarian',show:['2H_Axe'],atk:'2H_Melee_Attack_Chop'},
  seigneur:{c:'Barbarian',show:['1H_Axe','1H_Axe_Offhand'],atk:'Dualwield_Melee_Attack_Chop',f:'saturate(1.5) contrast(1.1)',glow:'#ff4d6d'},
  mage:{c:'Mage',show:['1H_Wand','Spellbook'],atk:'Spellcast_Shoot'},
  pyro:{c:'Mage',show:['2H_Staff'],atk:'Spellcast_Shoot',f:'sepia(.45) hue-rotate(-25deg) saturate(2.4)',glow:'#ff7a3d'},
  phenix:{c:'Mage',show:['2H_Staff','Spellbook_open'],atk:'Spellcast_Shoot',f:'sepia(.7) hue-rotate(-15deg) saturate(3) brightness(1.1)',glow:'#ff9f1c'},
  chrono:{c:'Mage',show:['2H_Staff'],atk:'Spellcast_Shoot',f:'hue-rotate(35deg) saturate(1.5)',glow:'#c9b8ff'},
  temps:{c:'Mage',show:['1H_Wand','Spellbook_open'],atk:'Spellcast_Shoot',f:'hue-rotate(70deg) saturate(1.7)',glow:'#7cf5ff'},
  rodeur:{c:'RogueNH',show:['1H_Crossbow'],atk:'1H_Ranged_Shoot'},
  assassin:{c:'Rogue',show:['Knife','Knife_Offhand'],atk:'Dualwield_Melee_Attack_Stab'},
  ombre:{c:'Rogue',show:['Knife','Knife_Offhand'],atk:'Dualwield_Melee_Attack_Stab',f:'brightness(.7) saturate(1.5) hue-rotate(210deg)',glow:'#b06bff'},
  chasseur:{c:'RogueNH',show:['2H_Crossbow'],atk:'2H_Ranged_Shoot'},
  roidor:{c:'RogueNH',show:['2H_Crossbow'],atk:'2H_Ranged_Shoot',f:'sepia(.8) saturate(2.6) brightness(1.12)',glow:'#ffc93c'},
  archange:{c:'Knight',show:['2H_Sword','Knight_Cape'],atk:'2H_Melee_Attack_Chop',f:'sepia(.35) saturate(1.6) brightness(1.25)',glow:'#fff3a8'},
  avatar:{c:'Knight',show:['2H_Sword','Knight_Cape'],atk:'2H_Melee_Attack_Chop',f:'grayscale(.5) brightness(1.55) sepia(.25)',glow:'#ffffff'},
  titan:{c:'Barbarian',show:['2H_Axe'],atk:'2H_Melee_Attack_Chop',f:'sepia(.5) hue-rotate(-30deg) saturate(2.6) contrast(1.15)',glow:'#ff2d2d'},
  roios:{c:'SH_Warrior',show:[],atk:'2H_Melee_Attack_Chop',f:'sepia(.4) hue-rotate(-25deg) saturate(2)',glow:'#ff4d6d'},
  soleil:{c:'Mage',show:['2H_Staff'],atk:'Spellcast_Shoot',f:'sepia(.9) saturate(4) brightness(1.25)',glow:'#ffe23d'},
  liche:{c:'SH_Mage',show:[],atk:'Spellcast_Shoot',f:'sepia(.7) hue-rotate(-20deg) saturate(3)',glow:'#ff7a1c'},
  eternel:{c:'Mage',show:['1H_Wand','Spellbook_open'],atk:'Spellcast_Shoot',f:'hue-rotate(150deg) saturate(1.8) brightness(1.1)',glow:'#7cf5ff'},
  astre:{c:'SH_Mage',show:[],atk:'Spellcast_Shoot',f:'hue-rotate(220deg) saturate(2.5) brightness(1.15)',glow:'#c9b8ff'},
  neant:{c:'Rogue',show:['Knife','Knife_Offhand'],atk:'Dualwield_Melee_Attack_Stab',f:'brightness(.55) saturate(1.8) hue-rotate(240deg)',glow:'#7b3dc8'},
  spectre:{c:'SH_Rogue',show:[],atk:'Dualwield_Melee_Attack_Stab',f:'hue-rotate(250deg) saturate(2) brightness(.9)',glow:'#e07bff'},
  eldorado:{c:'RogueNH',show:['2H_Crossbow'],atk:'2H_Ranged_Shoot',f:'sepia(1) saturate(3.5) brightness(1.2)',glow:'#ffd23f'},
  midas:{c:'Knight',show:['1H_Sword','Badge_Shield'],atk:'1H_Melee_Attack_Chop',f:'sepia(1) saturate(4) brightness(1.3) contrast(1.1)',glow:'#ffe680'},
  etoile:{c:'Knight',show:['2H_Sword','Knight_Cape'],atk:'2H_Melee_Attack_Chop',f:'grayscale(.3) brightness(1.7) sepia(.5) saturate(2)',glow:'#ffe23d'},
  empereur:{c:'SH_Warrior',show:[],atk:'2H_Melee_Attack_Chop',f:'sepia(.6) hue-rotate(260deg) saturate(2.4) brightness(1.05)',glow:'#b06bff'},
  braises:{c:'SH_Mage',show:[],atk:'Spellcast_Shoot',f:'sepia(.9) hue-rotate(-35deg) saturate(4) brightness(1.15)',glow:'#ff3d1c'},
  tisseur:{c:'SH_Mage',show:[],atk:'Spellcast_Shoot',f:'hue-rotate(170deg) saturate(2.6) brightness(1.3)',glow:'#7cf5ff'},
  faucheur:{c:'SH_Rogue',show:[],atk:'Dualwield_Melee_Attack_Stab',f:'grayscale(.6) brightness(.75) contrast(1.4)',glow:'#ffffff'},
  tresor:{c:'Knight',show:['2H_Sword','Knight_Cape'],atk:'2H_Melee_Attack_Chop',f:'sepia(1) hue-rotate(10deg) saturate(5) brightness(1.4) contrast(1.15)',glow:'#fff3a8'}
};
let HB=null,hbP=null,HTH={},htP=null,heroAtkT=0;
/* your hero glows with the aura you chose; a form's own glow is only for its card */
const heroFilter=(id,card)=>{const H=HERO3D[id];return `${H.f||''} drop-shadow(0 0 7px ${card?H.glow||COLORS[S.color].c:COLORS[S.color].c}) drop-shadow(0 3px 0 #24122e55)`};
function heroImg(id,cls=''){
  if(HTH[id])return `<span class="hwrap"><img class="himg" src="${HTH[id]}" alt="" style="filter:${/sil/.test(cls)?'brightness(0) opacity(.4)':heroFilter(id)}"></span>`;
  return heroSVG(id,COLORS[S.color].c,cls);
}
async function heroModel(id){const g=await charModel(HERO3D[id]);await applyGear(g,HERO3D[id]);return g}
/* how each kind of object is held. Orientations are given in the hero's own frame (facing +Z, right side -X)
   and converted into the hand's frame using the Idle pose, so every class (knight, mage, rogue...) holds things the same way */
const GRIP={up:{t:[0,.033,0],e:[.35,0,.25]},upl:{t:[0,.033,0],e:[.35,0,-.25]},xb:{t:[-.105,-.01,0],e:[.1,0,0]},sh:{t:[0,.017,.156],keep:[0,0,0,1]},
  bk:{t:[0,.05,0],e:[0,0,-.2]},bko:{t:[0,.08,.05],e:[-.2,-.5,0],s:.8},pot:{t:[0,.02,0],e:[.15,0,-.15],s:.6},torch:{t:[0,.02,0],e:[.25,0,.2],s:.85},back:{bone:'hips',p:[-.36,.12,-.18],e:[-.45,0,.2],s:.8},club:{t:[0,.02,0],e:[.35,0,.25],s:.42},bone:{t:[0,.04,0],e:[.35,0,1.82],s:1.15}};
const GRIPOF={wp_crossbow_1handed:'xb',wp_crossbow_2handed:'xb',w_Skeleton_Crossbow:'xb',wp_shield_badge:'sh',wp_shield_spikes_color:'sh',w_Skeleton_Shield_Small_A:'sh',wp_shield_round_color:'sh',
  wp_spellbook_closed:'bk',wp_spellbook_open:'bko',dg_potion_green:'pot',dg_potion_brown:'pot',dg_torch:'torch',wp_quiver:'back',hw_post_skull:'club',hw_post_lantern:'club',hw_bone_A:'bone',hw_bone_B:'bone',wp_shield_square:'sh',wp_shield_square_color:'sh',wp_shield_badge_color:'sh',wp_shield_round_barbarian:'sh',w_Skeleton_Shield_Small_B:'sh',w_Skeleton_Shield_Large_A:'sh',w_Skeleton_Shield_Large_B:'sh',w_Skeleton_Quiver:'back',wp_mug_full:'pot'};
function gripPose(g){const T=G3.T,c=(g.animations||[]).find(a=>a.name==='Idle');if(c){const mx=new T.AnimationMixer(g.scene);mx.clipAction(c).play();mx.setTime(.2)}g.scene.updateMatrixWorld(true)}
function grip(g,hand,m,name,left){const T=G3.T,G=GRIP[GRIPOF[name]||(left?'upl':'up')];let par=hand;
  if(G.bone)g.scene.traverse(o=>{if(o.name===G.bone)par=o});
  const rootQ=g.scene.getWorldQuaternion(new T.Quaternion()).invert(),parQ=rootQ.clone().multiply(par.getWorldQuaternion(new T.Quaternion()));
  if(G.keep)m.quaternion.set(...G.keep);else m.quaternion.copy(parQ.clone().invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(...G.e))));
  if(G.p){const w=par.getWorldPosition(new T.Vector3()).add(new T.Vector3(...G.p).applyQuaternion(g.scene.getWorldQuaternion(new T.Quaternion())));m.position.copy(par.worldToLocal(w))}else m.position.set(...G.t);
  if(G.s)m.scale.setScalar(G.s);par.add(m);return m}
async function applyGear(g,H){
  gearInit();const eq=S.eqg,W=eqW(),wm=WMOD[W.k]&&WMOD[W.k][0],off=eq.off&&OFFH.find(o=>o.k===eq.off),A=ARM[eq.arm||0]||ARM[0];
  gripPose(g);let hr=null,hl=null;g.scene.traverse(o=>{if(/handslot/i.test(o.name)){if(o.name.toLowerCase().endsWith('r'))hr=hr||o;if(o.name.toLowerCase().endsWith('l'))hl=hl||o}});
  if(wm&&hr){g.scene.traverse(o=>{if(PROPS.includes(o.name)&&!/Offhand|Shield|Spellbook|Mug/.test(o.name))o.visible=false});const m=await model(wm);if(WMOD[W.k][3])pcTint(m,WMOD[W.k][3]);grip(g,hr,m,wm,0)}
  if(off&&hl){g.scene.traverse(o=>{if(/Offhand|Shield|Spellbook/.test(o.name))o.visible=false});const m=await model(off.m);if(off.tint)m.traverse(x=>{if(x.isMesh){x.material=x.material.clone();x.material.color.setRGB(x.material.color.r*off.tint[0],x.material.color.g*off.tint[1],x.material.color.b*off.tint[2])}});grip(g,hl,m,off.m,1)}
  g.scene.traverse(o=>{
    if(/_Cape$/.test(o.name)&&A.cape&&!(S.eqg.c&&pcLv('c',S.eqg.c)))o.visible=true;
    if(o.name==='Knight_Helmet'&&A.helm)o.visible=true;
  });
  if(A.tint){const done=new Set();g.scene.traverse(o=>{if(/_(ArmLeft|ArmRight|Body|LegLeft|LegRight|Cape|Helmet)/.test(o.name))o.traverse(m=>{if(m.isMesh&&!done.has(m)){done.add(m);m.material=m.material.clone();m.material.color.setRGB(m.material.color.r*A.tint[0],m.material.color.g*A.tint[1],m.material.color.b*A.tint[2])}})})}
  try{await pcApply(g,pcMine(),G3&&G3.T)}catch(e){console.error(e)}
}
async function charModel(H){
  const g=await loadGLB('ch_'+H.c);
  g.scene.traverse(o=>{if(PROPS.includes(o.name))o.visible=(H.show||[]).includes(o.name);if((H.hide||[]).includes(o.name))o.visible=false});
  if((H.show||[]).some(n=>/Spellbook/.test(n))){gripPose(g);{const nb=[];g.scene.traverse(o=>{if(/^Spellbook(_open)?$/.test(o.name)&&o.visible)nb.push(o)});for(const o of nb)grip(g,o.parent,o,o.name==='Spellbook'?'wp_spellbook_closed':'wp_spellbook_open',1)}}
  return g;
}
function heroRig(T){
  const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.outputEncoding=T.sRGBEncoding;R.setClearColor(0,0);
  const sc=new T.Scene();sc.add(new T.HemisphereLight(0xeaf4ff,0x55463a,.75));const l=new T.DirectionalLight(0xfff0d8,1.05);l.position.set(-3,6,5);sc.add(l);
  return {R,sc};
}
function sheet(T,R,sc,cam,g,clipName,nf,fw,fh,ry){
  R.setSize(fw,fh);cam.aspect=fw/fh;cam.updateProjectionMatrix();
  const holder=new T.Group();holder.add(g.scene);holder.rotation.y=ry;sc.add(holder);
  const clip=g.animations.find(a=>a.name===clipName)||g.animations.find(a=>a.name==='Idle');const mx=new T.AnimationMixer(g.scene);mx.clipAction(clip).play();
  const cv=document.createElement('canvas');cv.width=fw*nf;cv.height=fh;const cx=cv.getContext('2d');
  for(let f=0;f<nf;f++){mx.setTime(clip.duration*f/nf);R.render(sc,cam);cx.drawImage(R.domElement,f*fw,0)}
  sc.remove(holder);return {cv,fw,fh,n:nf};
}
function bakeHero(){
  const id=curForm(),key=heroKey();if(HB&&HB.key===key)return Promise.resolve(HB);
  if(hbP&&hbP.key===key)return hbP;
  const pr=(async()=>{
    let idle,atk,back;const ch=await cget('hb2_'+key);
    if(ch){[idle,atk,back]=await Promise.all([decS(ch.idle),decS(ch.atk),decS(ch.back)])}
    else{
      await three();const T=G3.T,{R,sc}=heroRig(T);
      const cam=new T.PerspectiveCamera(28,1,.1,50);cam.position.set(0,1.9,6.2);cam.lookAt(0,1.12,0);
      const g=await heroModel(id),H=HERO3D[id];
      idle=sheet(T,R,sc,cam,g,'Idle',8,220,240,Math.PI/3);atk=sheet(T,R,sc,cam,g,H.atk,6,220,240,Math.PI/3);
      const bc=new T.PerspectiveCamera(30,1,.1,50);bc.position.set(0,3.2,6.6);bc.lookAt(0,1.05,0);
      back=sheet(T,R,sc,bc,g,'Walking_A',8,128,150,Math.PI);
      R.dispose();cset('hb2_'+key,(async()=>({idle:await encS(idle),atk:await encS(atk),back:await encS(back)}))());
    }
    tstep('hero');if(heroKey()===key){HB={form:id,key,idle,atk,back};renderHero()}return HB;
  })().catch(e=>{console.error(e);hbP=null});
  pr.key=key;hbP=pr;return pr;
}
function bakeHeroThumbs(){
  if(htP)return htP;
  htP=(async()=>{
    const ch=await cget('hth3');if(ch)Object.assign(HTH,ch);let miss=Object.keys(HERO3D).filter(id=>!HTH[id]);
    /* a form added by an update: its picture comes ready-made with the game (pre/), so nothing is rendered while loading */
    if(miss.length&&ch){const pre=await preGet('hth3');if(pre){for(const id of miss)if(pre[id])HTH[id]=pre[id];miss=miss.filter(id=>!HTH[id]);if(!miss.length)cset('hth3',{...HTH})}}
    if(miss.length){
    await three();const T=G3.T,{R,sc}=heroRig(T);R.setSize(200,220);
    const cam=new T.PerspectiveCamera(28,200/220,.1,50);cam.position.set(0,1.75,6.4);cam.lookAt(0,1.1,0);
    for(const id of miss){
      const g=await heroModel(id),holder=new T.Group();holder.add(g.scene);holder.rotation.y=.45;sc.add(holder);
      const clip=g.animations.find(a=>a.name==='Idle');if(clip){const mx=new T.AnimationMixer(g.scene);mx.clipAction(clip).play();mx.setTime(.2)}
      R.render(sc,cam);HTH[id]=R.domElement.toDataURL('image/png');sc.remove(holder);
    }
    R.dispose();cset('hth3',{...HTH})}
    tstep('hth');$('tart').innerHTML=heroImg(curForm());full=true;Promise.all([bakeIcons(),bakeSprites(),bakeBackdrops(),bakeExtraThumbs(),bakeCreatures()].map(p=>Promise.resolve(p).catch(e=>console.error(e))));return HTH;
  })().catch(e=>{console.error(e);htP=null});
  return htP;
}
function drawSheet(c,s,f,x,yBottom,h){const w=h*s.fw/s.fh,fi=((f%s.n)+s.n)%s.n;c.drawImage(s.cv,fi*s.fw,0,s.fw,s.fh,x-w/2,yBottom-h,w,h)}
function heroFrame(){
  if(!HB||!HB.cv)return;const now=performance.now(),a=now-heroAtkT;let s,f;
  if(a<340){s=HB.atk;f=Math.min(s.n-1,Math.floor(a/340*s.n))}else{s=HB.idle;f=Math.floor(now/110)%s.n}
  const k=(s===HB.atk?'a':'i')+f;if(k===HB.last)return;HB.last=k;
  const c=HB.cv.getContext('2d');c.clearRect(0,0,HB.cv.width,HB.cv.height);c.drawImage(s.cv,f*s.fw,0,s.fw,s.fh,0,0,s.fw,s.fh);
}

/* 3D road for the defense, rendered with KayKit tiles and matched to the 2D gameplay perspective.
   Each biome has three moods (day, dusk, night) that rotate from one wave to the next. */
const ROADC=['#a8804e','#8a6642','#caa264','#b4c8da','#55516a','#3a221e','#2a2450','#1f4d63','#2a1a3c','#d9c2f0'];
const RBC={},RBL={};
const MOODN=['Jour','Crépuscule','Nuit'];
const roadKey=(bi,v,W,H)=>bi+'_'+v+'_'+Math.round(W)+'x'+Math.round(H)+'_'+(hallL()>=5?2:hallL()>=3?1:0);
const DARKB=[4,6,8];
async function bakeRoad(bi,W,H,v=0){
  const key=roadKey(bi,v,W,H);if(RBC[key])return RBC[key];
  {const ch=await cget('road2_'+key+'_'+gdpr());if(ch){const cv=await b2cv(ch);RBL[key]=(await cget('road2L_'+key))||[];RBC[key]=cv;return cv}}
  await three();const T=G3.T,dpr=gdpr(),pw=Math.round(W*dpr),ph=Math.round(H*dpr);
  const B=BIOMES[bi],D2=BGDEF[bi],f=50*Math.PI/180,asp=W/H,hgt=10,dark=DARKB.includes(bi);
  let lo=f/2+.02,hi=Math.PI/2-f/2-.01,th=0;
  for(let k=0;k<40;k++){th=(lo+hi)/2;const r=Math.sin(th-f/2)/Math.sin(th+f/2);if(r<.2/.44)lo=th;else hi=th}
  const dBot=hgt/Math.sin(th+f/2)*Math.cos(f/2),Rw=.88*dBot*Math.tan(f/2)*asp*1.04;
  const MD=[{h:1,s:1,c:0xfff0d8,p:[-10,20,6]},{h:.8,s:1.1,c:0xffa868,p:[-18,9,-8],sky:'#ff9a66',k:.55},{h:.5,s:.55,c:0x8fa6ff,p:[9,18,3],sky:'#0b1236',k:.8,night:1}][v];
  const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(pw,ph);R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const sc=new T.Scene(),sky=new T.Color(B.sky);if(MD.sky)sky.lerp(new T.Color(MD.sky),MD.k);sc.background=sky;sc.fog=new T.Fog(sky,30,70);
  sc.add(new T.HemisphereLight(MD.night?0x9fb0ff:0xe4f0ff,MD.sky&&!MD.night?0x6a3a20:0x4a4030,(dark?.55:.72)*MD.h));
  const sun=new T.DirectionalLight(MD.c,(bi===4?.65:1)*MD.s);sun.position.set(...MD.p);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:70});sc.add(sun);
  const cam=new T.PerspectiveCamera(f*180/Math.PI,asp,.1,120);cam.position.set(0,hgt,0);cam.rotation.set(-th,0,0);cam.updateMatrixWorld();
  const ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),0),hit=(nx,ny)=>{ray.setFromCamera(new T.Vector2(nx,ny),cam);const p=new T.Vector3();ray.ray.intersectPlane(pl,p);return p};
  const zTop=hit(0,.98).z,zBot=hit(0,-1).z,edge=z=>{const t=(z-zBot)/(zTop-zBot);return hit(1,-1).x+(hit(1,.98).x-hit(1,-1).x)*Math.max(0,Math.min(1,t))};
  const rr=rng(bi*977+31+v*131),tint=(o,c)=>{if(!c)return;o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.setRGB(m.material.color.r*c[0],m.material.color.g*c[1],m.material.color.b*c[2])}})};
  const add=async(n,x,z,ry,s2,c,y=0)=>{const m=await model(n);m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(s2);tint(m,c);sc.add(m);return m};
  /* a river (or lava flow) winding along one side */
  const WTR={0:0,1:0,3:0,5:1,7:0,9:0}[bi];let isW=()=>false;
  if(WTR!==undefined){const side=rr()<.5?-1:1,ph0=rr()*6;isW=(x,z)=>Math.abs(x-side*(Rw+2.9+1.1*Math.sin(z*.18+ph0)))<1.25}
  const tileSrc=await model('hex_grass');let geo=null,bmat=null;tileSrc.traverse(o=>{if(o.isMesh&&!geo){geo=o.geometry;bmat=o.material}});
  const gm=bmat.clone();if(D2.flat){gm.map=null;gm.color.setHex(D2.flat)}else gm.color.setRGB(...D2.g);
  const rm=bmat.clone();rm.map=null;rm.color.set(ROADC[bi]);
  const pos=[];for(let q=-24;q<=24;q++)for(let r=-60;r<=10;r++){const x=1.5*HS*q,z=SQ3*HS*(r+q/2);if(z>4||z<-80||Math.abs(x)>8+(-z)*1.1)continue;pos.push([x,z])}
  const roadP=pos.filter(([x])=>Math.abs(x)<Rw+.3),side=pos.filter(([x])=>Math.abs(x)>=Rw+.3),waterP=side.filter(([x,z])=>isW(x,z)),grassP=side.filter(([x,z])=>!isW(x,z));
  const m4=new T.Matrix4(),q4=new T.Quaternion().setFromEuler(new T.Euler(0,Math.PI/6,0)),col=new T.Color();
  const roadP0=roadP,lay=(arr,mat,g,y0,jit)=>{if(!arr.length)return;const im=new T.InstancedMesh(g,mat,arr.length);arr.forEach(([x,z],k)=>{m4.compose(new T.Vector3(x,y0-((k*7)%5)*.015,z),q4,new T.Vector3(1,1,1));im.setMatrixAt(k,m4);const j=(arr===roadP0?.87:1)-jit/2+rr()*jit;im.setColorAt(k,col.setRGB(j,j*(.98+rr()*.04),j))});im.receiveShadow=true;sc.add(im)};
  lay(grassP,gm,geo,0,.16);lay(roadP,rm,geo,-.04,.22);
  if(waterP.length){const ws=await model('hex_water');let wg=null,wmat=null;ws.traverse(o=>{if(o.isMesh&&!wg){wg=o.geometry;wmat=o.material.clone()}});
    if(WTR){wmat.map=null;wmat.color.setHex(0x9a1a08);wmat.emissive=new T.Color(0xff3a00);wmat.emissiveIntensity=.55}else if(bi===3||bi===9)wmat.color.setRGB(.85,.95,1.1);
    lay(waterP,wmat,wg,-.06,.08)}
  /* fences, lanterns and banners along the road */
  const fence=bi===4?'hw_fence':'fence_wood_straight',lights=[];
  for(let z=3;z>-60;z-=bi===4?3.9:1.12){if(bi===4){await add(fence,-(Rw+.5),z,Math.PI/2,1,D2.t);await add(fence,Rw+.5,z,Math.PI/2,1,D2.t)}else{await add(fence,-(Rw+.45)+1,z,0,1,bi===3?D2.t:null);await add(fence,Rw+.45-1,z,Math.PI,1,bi===3?D2.t:null)}}
  let li=0;for(let z=zBot-1;z>zTop-6;z-=3.6,li++){const s=li%2?1:-1,x=s*(Rw+.95);
    if(!dark&&li%4===1&&!MD.night){await add('flag_blue',x,z,s>0?Math.PI:0,.75);continue}
    await add('hw_lantern_standing',x,z,rr()*6,.8);
    if(z>zTop-1){const p=new T.Vector3(x,1.25,z),pp=p.clone().project(cam);lights.push({x:+((pp.x+1)/2*W).toFixed(1),y:+((1-pp.y)/2*H).toFixed(1)});
      if(MD.night||dark){const L=new T.PointLight(0xffa24a,MD.night?1.2:.7,5.5,1.6);L.position.copy(p);sc.add(L)}}}
  /* scenery: dense in the visible band next to the road, sparse beyond */
  const tot=D2.pool.reduce((a,p)=>a+p[1],0),pickN=()=>{let t=rr()*tot,n=D2.pool[0][0];for(const [kk,w] of D2.pool){if((t-=w)<0){n=kk;break}}return n},placed=[];
  const free=(x,z,r)=>!isW(x,z)&&placed.every(([a,b,c])=>(a-x)**2+(b-z)**2>(r+c)**2);
  const tc=n=>/^hw_|rock|mountain/.test(n)?D2.t:(bi===3?D2.t:null);
  for(let k=0,tries=0;k<70&&tries<600;tries++){const z=zBot+.5-rr()*(zBot-zTop+5),s=rr()<.5?-1:1,e=edge(z),x=s*(Rw+1.1+rr()*Math.max(.4,e-Rw+.6));
    let n=pickN();if(/building|crypt/.test(n)&&rr()<.75)n=D2.pool[0][0];const r0=/building|crypt|tent/.test(n)?1.3:.55;
    if(!free(x,z,r0))continue;placed.push([x,z,r0]);k++;await add(n,x,z,rr()*6,.85+rr()*.45,tc(n))}
  /* small camps that tell a story: a tent with supplies, or a little graveyard */
  for(let k=0;k<2;k++){const z=zBot-3-rr()*(zBot-zTop-4),s=rr()<.5?-1:1,x=s*(Rw+1.6+rr()*Math.max(.3,edge(z)-Rw-1.4));
    if(!free(x,z,1.4))continue;placed.push([x,z,1.4]);
    const set=dark?[['hw_gravestone',0,0],['hw_grave_A',.8,.4],['hw_pumpkin_orange_jackolantern',-.7,.5],['hw_post_skull',.6,-.7]]:bi===2||bi===5?[['tent',0,0],['barrel',.9,.5],['hw_ribcage',-.8,.6],['crate_A_small',.7,-.6]]:[['tent',0,0],['barrel',.9,.5],['crate_A_small',-.8,.6],['sack',.7,-.7],['resource_lumber',-.7,-.6]];
    for(const [n,dx2,dz] of set)await add(n,x+dx2,z+dz,rr()*6,n==='tent'?.9:1,tc(n))}
  for(let k=0;k<50;k++){const z=2-rr()*48,s=rr()<.5?-1:1,x=s*(edge(z)+1.5+rr()*(3+(-z)*.4)),n=pickN();if(!free(x,z,.6))continue;await add(n,x,z,rr()*6,1+rr()*.4,tc(n))}
  for(let k=0;k<4;k++)await add(pick2(D2.far,rr),(rr()*2-1)*20,-46-rr()*10,rr()*6,2.2,D2.t);
  {const wz=hit(0,1-2*(H-44)/H).z,xl=hit(-1,1-2*(H-44)/H).x-1,xr=-xl,hl=hallL(),wn=hl>=5?'wall_straight':hl>=3?'fence_stone_straight':'fence_wood_straight';
    for(let x=xl;x<=xr+2;x+=wn==='wall_straight'?2:1.15){const m=await model(wn);if(wn==='wall_straight'){m.position.set(x,0,wz);m.scale.set(1,1.7,1.3)}else{m.position.set(x,0,wz-1);m.rotation.y=Math.PI/2;m.scale.set(1,2.2,1.4)}sc.add(m)}
    for(const fx of [-.88,.88]){const m=await model('building_tower_A_blue');m.position.set(xr*fx,0,wz-.3);m.rotation.y=Math.PI;sc.add(m)}
    if(MD.night)for(const fx of [-.88,.88]){const L=new T.PointLight(0xffb060,1.4,6,1.5);L.position.set(xr*fx,2.4,wz+.6);sc.add(L)}}
  R.render(sc,cam);const cv=document.createElement('canvas');cv.width=pw;cv.height=ph;const cx=cv.getContext('2d');cx.drawImage(R.domElement,0,0);
  if(v){cx.globalCompositeOperation='multiply';cx.fillStyle=v===1?'#ffd4ac':'#5866b0';cx.fillRect(0,0,pw,ph);cx.globalCompositeOperation='lighter';for(const l of lights){const z=(70+90*l.y/H)*dpr;cx.globalAlpha=v===1?.18:.5;cx.drawImage(glowSpr('#ff9a40'),l.x*dpr-z/2,l.y*dpr-z/2,z,z)}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  R.dispose();gm.dispose();rm.dispose();RBC[key]=cv;RBL[key]=lights;cset('road2_'+key+'_'+gdpr(),cv2b(cv));cset('road2L_'+key,lights);return cv;
}

/* KayKit weapons and companions */
const WMOD={fronde:['wp_sword_1handed','Épée courte',''],dague:['wp_dagger','Dague',''],arc:['wp_crossbow_1handed','Arbalète légère',''],boomerang:['wp_smokebomb','Bombe fumigène',''],
  arbalete:['wp_crossbow_2handed','Arbalète lourde',''],hache:['wp_axe_2handed','Hache de guerre',''],shuriken:['wp_axe_1handed','Hachette',''],baguette:['wp_wand','Baguette de cristal','hue-rotate(160deg) saturate(1.6)'],
  marteau:['wp_shield_spikes_color','Bouclier du tonnerre','sepia(.35) saturate(1.8)'],sabre:['wp_sword_2handed','Épée longue',''],arctonnerre:['wp_crossbow_2handed','Arbalète tonnerre','sepia(.8) saturate(3) brightness(1.1)'],
  epee:['wp_sword_2handed_color','Épée royale',''],trident:['wp_staff','Bâton des marées','hue-rotate(150deg) saturate(2)'],zeus:['wp_sword_2handed','Épée de Zeus','sepia(.9) saturate(3.5) brightness(1.15) drop-shadow(0 0 5px #ffd23f)'],orbe:['wp_spellbook_open','Grimoire astral','hue-rotate(220deg) saturate(2)'],
  torche:['dg_torch','Torche ardente',''],lameos:['w_Skeleton_Blade','Lame d\'os',''],hacheos:['w_Skeleton_Axe','Hache d\'os',''],batonos:['w_Skeleton_Staff','Bâton d\'os','hue-rotate(250deg) saturate(2)'],
  arbaos:['w_Skeleton_Crossbow','Arbalète d\'os',''],baguetted:['wp_wand','Baguette dorée','sepia(1) saturate(4) brightness(1.2)'],berserk:['wp_axe_2handed','Hache du berserker','sepia(.6) hue-rotate(-40deg) saturate(3.5)'],batonastral:['wp_staff','Bâton des étoiles','hue-rotate(260deg) saturate(2.5) brightness(1.15)'],
  masse:['hw_post_skull','Masse à crâne',''],lanterne:['hw_post_lantern','Lanterne des âmes','hue-rotate(160deg) saturate(1.5)'],
  gourdin:['hw_bone_A','Gourdin d\'os',''],femur:['hw_bone_B','Fémur du géant','sepia(.3) brightness(1.05)'],dagueg:['wp_dagger','Dague de givre','hue-rotate(170deg) saturate(2.2) brightness(1.15)',[.6,1.1,1.7]],
  arbalg:['wp_crossbow_1handed','Arbalète de givre','hue-rotate(170deg) saturate(2) brightness(1.1)',[.6,1.1,1.7]],hachel:['wp_axe_1handed','Hache de lave','sepia(1) hue-rotate(-35deg) saturate(5)',[1.7,.5,.25]],
  epeeo:['wp_sword_1handed','Épée d\'ombre','hue-rotate(250deg) saturate(2.4) brightness(.9)',[.55,.35,1.3]],bonroi:['w_Skeleton_Staff','Sceptre du Roi d\'os','sepia(1) saturate(3.5) brightness(1.2)',[1.5,1.15,.4]]};
/* big scenery pieces used as weapons are scaled down to fit in the hand */
const WSC={hw_post_skull:.42,hw_post_lantern:.4,hw_bone_A:1.15,hw_bone_B:1.3};
WEAP.forEach(w=>{if(WMOD[w.k])w.n=WMOD[w.k][1]});
const CMOD=[
  {c:'Knight',show:['1H_Sword'],hide:['Knight_Helmet','Knight_Cape'],n:'Écuyer',d:'Fidèle et toujours prêt'},
  {c:'RogueNH',show:['1H_Crossbow'],n:'Archère',d:'Tire des carreaux sans relâche'},
  {c:'Barbarian',show:['2H_Axe'],n:'Barbare',d:'Lent mais très costaud'},
  {c:'Mage',show:['1H_Wand','Spellbook'],n:'Apprentie mage',d:'Lance des sorts pendant ta sieste'},
  {c:'Knight',show:['1H_Sword','Round_Shield'],n:'Chevalier',d:'Armure lourde, coups précis'},
  {c:'Rogue',show:['Knife','Knife_Offhand'],n:'Voleuse de l\'ombre',d:'Frappe là où ça fait mal'},
  {c:'Mage',show:['2H_Staff'],n:'Mage de feu',d:'Tout finit en cendres',f:'sepia(.45) hue-rotate(-25deg) saturate(2.4)'},
  {c:'Barbarian',show:['1H_Axe','1H_Axe_Offhand'],n:'Berserker',d:'Deux haches, zéro peur',f:'saturate(1.5) contrast(1.1)'},
  {c:'Knight',show:['2H_Sword'],n:'Paladin céleste',d:'Béni par la lumière',f:'sepia(.55) saturate(2.2) brightness(1.12)'},
  {c:'Mage',show:['2H_Staff','Spellbook_open'],n:'Archimage',d:'Le plus grand des mages',f:'hue-rotate(70deg) saturate(1.7)'},
  {c:'Knight',show:['1H_Sword','Spike_Shield'],n:'Garde royal',d:'Ne recule jamais d\'un pas',f:'hue-rotate(200deg) saturate(1.3)'},
  {c:'Rogue',show:['Knife','Throwable'],n:'Lanceuse de dagues',d:'Trois dagues avant que tu cligneras des yeux',f:'hue-rotate(300deg) saturate(1.5)'},
  {c:'Barbarian',show:['1H_Axe','Barbarian_Round_Shield'],n:'Bouclier du Nord',d:'Venu des glaces avec sa hache',f:'hue-rotate(175deg) saturate(1.2) brightness(1.1)'},
  {c:'Mage',show:['1H_Wand','Spellbook_open'],n:'Druidesse',d:'Les arbres lui obéissent',f:'hue-rotate(95deg) saturate(1.8)'},
  {c:'SH_Warrior',n:'Squelette repenti',d:'Un ancien guerrier d\'os qui a choisi le camp de Lumi',f:'sepia(.35) saturate(1.4) brightness(1.08)'},
  {c:'SH_Rogue',n:'Ombre libérée',d:'Libérée du Roi d\'os par l\'Étoile',f:'hue-rotate(250deg) saturate(1.6)'},
  {c:'Knight',show:['2H_Sword'],hide:['Knight_Cape'],n:'Champion des glaces',d:'Son épée ne fond jamais',f:'hue-rotate(170deg) saturate(1.5) brightness(1.15)'},
  {c:'SH_Mage',n:'Liche de l\'Étoile',d:'Ses sorts brillent comme l\'Étoile',f:'sepia(.6) hue-rotate(250deg) saturate(2.4) brightness(1.15)'}];
COMPS.forEach((c,i)=>{if(CMOD[i]){c.n=CMOD[i].n;c.d=CMOD[i].d}});
const WTH={},CTH={};let xtP=null;
function weaponImg(w,locked){
  if(WTH[w.k])return `<img class="wimg" src="${WTH[w.k]}" alt="" style="filter:${locked?'brightness(0) opacity(.3)':(WMOD[w.k][3]?'none':WMOD[w.k][2]||'none')}">`;
  return locked?icon(w.i,'#24122e33','#24122e33'):icon(w.i,w.col);
}
function compImg(i,locked){
  if(CTH[i])return `<img class="cimg" src="${CTH[i]}" alt="" style="filter:${locked?'brightness(0) opacity(.35)':(CMOD[i].f||'none')}">`;
  return PH;
}
function bakeExtraThumbs(){
  if(xtP)return xtP;
  xtP=(async()=>{
    const ch=await cget('xth4');if(ch){Object.assign(CTH,ch.c);Object.assign(WTH,ch.w)}else{
    await three();const T=G3.T,{R,sc}=heroRig(T);R.setSize(160,176);
    const cam=new T.PerspectiveCamera(28,160/176,.1,50);cam.position.set(0,1.75,6.4);cam.lookAt(0,1.1,0);
    for(let i=0;i<CMOD.length;i++){const g=await charModel(CMOD[i]),h=new T.Group();h.add(g.scene);h.rotation.y=.5;sc.add(h);
      const clip=g.animations.find(a=>a.name==='Idle');if(clip){const mx=new T.AnimationMixer(g.scene);mx.clipAction(clip).play();mx.setTime(.3)}
      R.render(sc,cam);CTH[i]=R.domElement.toDataURL('image/png');sc.remove(h)}
    R.setSize(140,140);const pc=new T.PerspectiveCamera(30,1,.1,50);
    for(const [k,[m,,,tn]] of Object.entries(WMOD)){const o=await model(m),g=new T.Group();if(tn)pcTint(o,tn);g.add(o);g.rotation.set(.35,.5,-.75);sc.add(g);
      const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).length();
      pc.position.set(c.x,c.y+sz*.15,c.z+sz*1.25);pc.lookAt(c);R.render(sc,pc);WTH[k]=R.domElement.toDataURL('image/png');sc.remove(g)}
    R.dispose();cset('xth4',{c:{...CTH},w:{...WTH}})}
    tstep('xth');renderPets();full=true;if($('vill').classList.contains('on'))vSheetRender();
  })().catch(e=>{console.error(e);xtP=null});
  return xtP;
}

/* 3D icons (KayKit) for every in-game object shown in the interface */
const ICONDEF={
  star:['q_star','hue-rotate(-75deg) saturate(1.6) brightness(1.05)'],soul:['hw_skull_candle','hue-rotate(250deg) saturate(2)'],fire:['projectile_catapult',null,[1.6,.5,.15]],pack:['dg_chest'],
  tab_hero:['wp_sword_1handed'],tab_comp:['wp_shield_round_color'],tab_mis:['hw_plaque'],tab_evo:['hw_shrine'],tab_vil:['building_home_A_blue'],tab_best:['dg_chest'],
  v_adv:['wp_sword_1handed'],v_shop:['building_scaffolding'],v_arm:['weaponrack'],v_war:['wp_axe_2handed'],ui_gear:['dg_keyring'],snd_on:['dg_candle_lit'],snd_off:['dg_candle'],ui_full:['dg_window'],ui_raid:['wp_shield_spikes_color'],
  pk3_gift:['q_box',null,[1.5,.35,.35]],pk3_double:['wp_arrow_bundle'],pk3_gel:['rock_single_C',null,[.55,.9,1.6]],pk3_bombe:['wp_smokebomb'],pk3_repar:['building_tower_A_blue'],
  coin:['kn_coin'],stone:['resource_stone'],vb_war:['wp_sword_2handed'],vb_dg:['dg_gate'],vb_st:['wp_spellbook_open','hue-rotate(-30deg) saturate(1.4)'],vb_pt:['hw_arch','hue-rotate(160deg) saturate(1.7) brightness(1.1)'],vb_raid:['wp_shield_spikes_color'],vb_td:['building_tower_A_blue'],ui_target:['target'],dust:['kn_dust'],ui_tap:['wp_sword_1handed'],ui_crit:['wp_crossbow_1handed'],ui_combo:['dg_potion_brown','sepia(1) hue-rotate(-30deg) saturate(4)'],ui_book:['wp_spellbook_closed'],
  sk_frenesie:['dg_potion_brown','sepia(1) hue-rotate(-30deg) saturate(4)'],sk_tourbillon:['wp_sword_2handed'],sk_meteore:['rock_single_A','sepia(1) hue-rotate(-20deg) saturate(5) brightness(1.1)'],sk_pluie:['dg_coins'],
  sk_bouclier:['wp_shield_badge'],sk_rage:['wp_axe_2handed','sepia(.6) hue-rotate(-40deg) saturate(3)'],sk_brasier:['dg_torch'],sk_distorsion:['hw_lantern_standing','hue-rotate(200deg) saturate(1.8)'],
  sk_lame:['wp_dagger'],sk_midas:['dg_coin'],sk_jugement:['wp_sword_2handed_color','sepia(.7) saturate(3) brightness(1.15)'],sk_cri:['dg_banner_red'],sk_renaissance:['dg_torch','sepia(.5) saturate(3) brightness(1.15)'],
  off_carre:['wp_shield_square'],off_nord:['wp_shield_round_barbarian'],off_oss:['w_Skeleton_Shield_Small_B'],off_ecu:['wp_shield_square_color'],off_chope:['wp_mug_full'],off_blasonr:['wp_shield_badge_color'],off_pavos:['w_Skeleton_Shield_Large_A'],off_remos:['w_Skeleton_Shield_Large_B'],off_carqos:['w_Skeleton_Quiver'],off_givreecu:['wp_shield_square_color',null,[.6,1.1,1.7]],
  off_rond:['w_Skeleton_Shield_Small_A'],off_livre:['wp_spellbook_closed'],off_parade:['wp_dagger'],off_torcheg:['dg_torch'],off_blason:['wp_shield_badge'],off_livreo:['wp_spellbook_open'],off_pointes:['wp_shield_spikes_color'],off_carquois:['wp_quiver'],off_potionv:['dg_potion_green'],off_egide:['wp_shield_badge','sepia(1) saturate(4) brightness(1.2)'],off_bois:['wp_shield_round_color'],off_os:['w_Skeleton_Shield_Small_A',null,[1.25,1.2,1.05]],off_glace:['wp_shield_round_color',null,[.6,1.1,1.6]],off_lave:['wp_shield_spikes_color',null,[1.6,.55,.3]],off_royal:['wp_shield_badge',null,[.55,.75,1.6]],
  sk_foudre:['wp_wand','sepia(1) saturate(4) brightness(1.3)'],sk_gel:['rock_single_C','sepia(1) hue-rotate(160deg) saturate(3) brightness(1.3)'],sk_horde:['wp_arrow_bundle'],sk_benediction:['dg_coins'],sk_spectre:['wp_sword_1handed','hue-rotate(180deg) saturate(2) brightness(1.3)'],sk_potion:['dg_potion_brown','sepia(1) hue-rotate(-30deg) saturate(4)'],
  sk_boucle:['wp_spellbook_open','hue-rotate(70deg) saturate(1.7)'],sk_eclipse:['hw_skull','brightness(.7) hue-rotate(220deg) saturate(2)'],sk_tresors:['dg_chest_gold'],
  rl_plume:['wp_wand'],rl_gant:['wp_sword_1handed'],rl_piece:['dg_coin'],rl_oeil:['wp_crossbow_1handed'],rl_sablier:['hw_lantern_standing'],rl_cristal:['dg_potion_green','hue-rotate(120deg) saturate(1.6)'],
  rl_corne:['dg_keg'],rl_cle:['dg_key'],rl_grimoire:['wp_spellbook_closed'],rl_totem:['dg_banner_blue'],
  el_nature:['trees_A_small'],el_feu:['dg_torch'],el_glace:['rock_single_C','sepia(1) hue-rotate(160deg) saturate(3) brightness(1.3)'],el_ombre:['hw_skull','brightness(.75) hue-rotate(230deg) saturate(2)'],el_astral:['dg_potion_green','hue-rotate(200deg) saturate(2.5) brightness(1.1)'],
  hs_base:['dg_potion_brown','sepia(1) hue-rotate(-30deg) saturate(4)'],hs_guerrier:['wp_sword_2handed'],hs_mage:['rock_single_A','sepia(1) hue-rotate(-20deg) saturate(5)'],hs_rodeur:['wp_arrow_bundle'],
  pk_rate:['wp_crossbow_2handed'],pk_dmg:['wp_sword_2handed'],pk_multi:['wp_arrow_bundle'],pk_pierce:['wp_arrow'],pk_boom:['dg_keg'],pk_recruit:['building_home_A_blue'],pk_shield:['wp_shield_badge'],
  pk_frost:['rock_single_C','sepia(1) hue-rotate(160deg) saturate(3) brightness(1.3)'],pk_repair:['building_tower_A_blue'],pk_ally:['wp_quiver'],pk_hero:['wp_spellbook_open']
};
for(const [n,v] of Object.entries(GI2M))ICONDEF['gi_'+n]=v;
let icP=null,FIREIMG=null,DUSTIMG=null;
function i3(key,fb){const d=ICONDEF[key];return ICN[key]?`<img class="i3d" src="${ICN[key]}" alt=""${d&&d[1]?` style="filter:${d[1]}"`:''}>`:fb}
/* cartoon look for the 3D icons: a dark outline and a small drop shadow around the render */
function inkOutline(src){const w=src.width,h=src.height,o=document.createElement('canvas');o.width=w;o.height=h;const c=o.getContext('2d'),t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d');
  for(let a=0;a<16;a++){const r=3.2;x.drawImage(src,Math.cos(a*Math.PI/8)*r,Math.sin(a*Math.PI/8)*r)}x.drawImage(src,0,4);x.globalCompositeOperation='source-in';x.fillStyle='#24122e';x.fillRect(0,0,w,h);
  c.drawImage(t,0,0);c.drawImage(src,0,0);return o.toDataURL('image/png')}
function bakeIcons(){
  if(icP)return icP;
  icP=(async()=>{
    const ch=await cget('icn5');if(ch)Object.assign(ICN,ch);
    /* bake only what the cache lacks (a new icon added after the cache was made, like the village stone) */
    const todo=Object.entries(ICONDEF).filter(([k])=>!ICN[k]);if(todo.length){
    await three();const T=G3.T,{R,sc}=heroRig(T);R.setSize(112,112);const pc=new T.PerspectiveCamera(30,1,.1,60);
    const done={};
    for(const [k,[m,,tn]] of todo){
      const dk=m+(tn?tn.join():'');if(done[dk]){ICN[k]=done[dk];continue}
      const o=await model(m),g=new T.Group();g.add(o);
      if(tn)o.traverse(x=>{if(x.isMesh){x.material=x.material.clone();x.material.color.setRGB(x.material.color.r*tn[0],x.material.color.g*tn[1],x.material.color.b*tn[2])}});
      const tall=/arrow|quiver|sword|dagger|wand|staff|torch|axe|banner/.test(m);g.rotation.set(.25,.55,tall?-.7:0);sc.add(g);
      const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).length();
      pc.position.set(c.x,c.y+sz*.35,c.z+sz*1.25);pc.lookAt(c);R.render(sc,pc);ICN[k]=done[dk]=inkOutline(R.domElement);sc.remove(g);
    }
    R.dispose();
    cset('icn5',{...ICN})}
    COIN=img3(ICN.coin);STONE=img3(ICN.stone);STAR=img3(ICN.star,ICONDEF.star[1]);SOUL=`<span class="soul">${img3(ICN.soul,ICONDEF.soul[1])}</span>`;
    fillIcons();sndIcon();
    renderSkills();full=true;if($('vill').classList.contains('on'))vRender();
    tstep('icn');
    FIREIMG=new Image();FIREIMG.src=ICN.fire;DUSTIMG=new Image();DUSTIMG.src=ICN.dust;
    $('weak').innerHTML=`<img src="${ICN.ui_target}" alt="">`;$('weak').classList.add('k3');
  })().catch(e=>{console.error(e);icP=null});
  return icP;
}
function drawSpr(c,k,f,x,yBottom,h,flip){
  const s=SPR&&SPR[k];if(!s)return false;
  const w=h*s.fw/s.fh,fi=Number.isFinite(f)?((Math.floor(f)%s.n)+s.n)%s.n:0;
  if(flip){c.save();c.translate(x,0);c.scale(-1,1);c.drawImage(s.cv,fi*s.fw,0,s.fw,s.fh,-w/2,yBottom-h,w,h);c.restore()}
  else c.drawImage(s.cv,fi*s.fw,0,s.fw,s.fh,x-w/2,yBottom-h,w,h);
  return true;
}
/* villagers walking around the 3D village */
async function spawnVillagers(){
  const T=G3.T;V3.vill=[];
  /* four villagers and two animals (Quaternius alpaca and shiba) wander between the houses */
  for(const n of ['Knight','Rogue','Mage','Barbarian']){
    const g=await loadChar(n);g.scene.scale.setScalar(.3);g.scene.traverse(o=>{o.castShadow=false});
    const mx=new T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);
    const free=HEXES.filter(h=>hexFree(...h));const [q,r]=pick(free.length?free:HEXES);const [x,z]=hx(q,r);
    g.scene.position.set(x+rnd(-.3,.3),0,z+rnd(-.3,.3));V3.scene.add(g.scene);
    const v={o:g.scene,mx,acts,cur:null,q,r,tgt:null,wait:rnd(.5,3)};vAct(v,'Idle');V3.vill.push(v);
  }
  for(const n of ['q_alpaca','q_shiba']){try{
    const g=await loadGLB(n),o=g.scene,sz=new T.Box3().setFromObject(o).getSize(new T.Vector3());o.scale.setScalar(.32/Math.max(.01,sz.y));o.traverse(m=>{m.castShadow=false});
    const mx=new T.AnimationMixer(o),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);if(acts.Walk)acts.Walking_A=acts.Walk;
    const free=HEXES.filter(h=>hexFree(...h));const [q,r]=pick(free.length?free:HEXES);const [x,z]=hx(q,r);o.position.set(x+rnd(-.3,.3),0,z+rnd(-.3,.3));V3.scene.add(o);
    const v={o,mx,acts,cur:null,q,r,tgt:null,wait:rnd(.5,3),pet:1};vAct(v,'Idle');V3.vill.push(v)}catch(e){}}
}
function vAct(v,n){const a=v.acts[n]||v.acts.Idle;if(!a||v.cur===a)return;a.reset().fadeIn(.25).play();if(v.cur)v.cur.fadeOut(.25);v.cur=a}
/* workers: one villager per working building, doing that building's job */
const WROLE={build:['Knight','1H_Melee_Attack_Chop'],lab:['Mage','Spellcasting'],mine:['Barbarian','2H_Melee_Attack_Chop','hall'],forge:['Knight','1H_Melee_Attack_Chop'],trap:['Barbarian','2H_Melee_Attack_Chop'],
  windmill:['Knight','Cheer','hall'],well:['Mage','Spellcasting','hall'],barracks:['Knight','2H_Melee_Attack_Chop'],archer:['Rogue','2H_Ranged_Shooting'],mage:['Mage','Spellcast_Shoot'],cata:['Barbarian','2H_Melee_Attack_Chop'],home:['Knight','Cheer']};
const WPRIO=['build','lab','mine','forge','trap','well','windmill','barracks','archer','mage','cata','frost','ballista','storm','home'];
function wSpot(b){const ns=NB6.map(([a,c])=>[b.q+a,b.r+c]).filter(([q,r])=>inLand(q,r)&&hexFree(q,r));if(!ns.length)return null;ns.sort((A,B)=>hdist(...A)-hdist(...B));return ns[0]}
function hexPath(a,b){const k=h=>h[0]+','+h[1],seen=new Map([[k(a),null]]),qu=[a];
  while(qu.length){const c=qu.shift();if(c[0]===b[0]&&c[1]===b[1])break;for(const [x,y] of NB6){const n=[c[0]+x,c[1]+y],kk=k(n);if(seen.has(kk)||!inLand(...n))continue;if(!(hexFree(...n)||(n[0]===b[0]&&n[1]===b[1])))continue;seen.set(kk,c);qu.push(n)}}
  if(!seen.has(k(b)))return [b];const out=[];let c=b;while(c&&k(c)!==k(a)){out.unshift(c);c=seen.get(k(c))}return out}
const wPos=(sp,b)=>{const [sx,sz]=hx(...sp),[bx,bz]=hx(b.q,b.r);return [sx+(bx-sx)*.4,sz+(bz-sz)*.4]};
let wBusy=false;
/* lab research shows in the village like a building site: a mage casting at the lab, a spinning gem with sparkles and a timer bubble */
const labBusy=b=>b.t==='lab'&&b.l>0&&!b.bt&&!!S.labR&&!WAR;
function labFx(dt){const lab=!RS&&S.labR&&S.vil.b.find(labBusy);
  if(!lab){if(V3.labGem)V3.labGem.visible=false;return}
  if(!V3.labGem){if(!V3.labGemP)V3.labGemP=model('q_gem').then(m=>{const g=new V3.T.Group();g.add(m);m.scale.setScalar(fitScale(m,.6));g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.material=o.material.clone();o.material.emissive&&o.material.emissive.setRGB(.55,.2,.9)}});V3.scene.add(g);V3.labGem=g}).catch(()=>{});return}
  const g=V3.labGem,[x,z]=hx(lab.q,lab.r),t=performance.now()/1000;g.visible=true;g.position.set(x,1.75+Math.sin(t*2.2)*.1,z);g.rotation.y+=dt*2.4;
  V3.labSp=(V3.labSp||0)-dt;if(V3.labSp<=0){V3.labSp=.7;raidPuff(x+rnd(-.35,.35),z+rnd(-.35,.35),[0xc05bff,0x7cf5ff,0xffd23f][Math.floor(Math.random()*3)],.25)}}
async function syncWorkers(){
  if(!V3||wBusy)return;if(!V3.work)V3.work=[];
  const want=[];for(const b of S.vil.b){const role=b.bt?'build':labBusy(b)?'lab':(WROLE[b.t]&&b.l>0&&b.t!=='lab'?b.t:null);if(role)want.push({b,role})}
  want.sort((x,y)=>WPRIO.indexOf(x.role)-WPRIO.indexOf(y.role));const keep=want.slice(0,10);
  for(const w of V3.work.slice())if(!keep.some(x=>x.b===w.b&&x.role===w.role)){freeObj(w.o);V3.work.splice(V3.work.indexOf(w),1)}
  wBusy=true;
  try{for(const k of keep){if(V3.work.some(w=>w.b===k.b&&w.role===k.role))continue;
    const g=await loadChar(WROLE[k.role][0]);if(!V3||!S.vil.b.includes(k.b)||(k.role==='build')!==!!k.b.bt){freeObj(g.scene);continue}
    g.scene.scale.setScalar(.37);g.scene.traverse(o=>{o.castShadow=false});const mx=new V3.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);
    const hall=S.vil.b.find(x=>x.t==='hall'),st=(hall&&wSpot(hall))||[0,1],[x,z]=hx(...st);g.scene.position.set(x,0,z);V3.scene.add(g.scene);
    const w={o:g.scene,mx,acts,cur:null,b:k.b,role:k.role,q:st[0],r:st[1],path:[],st:'walk',t:0,bq:k.b.q,br:k.b.r};vAct(w,'Idle');V3.work.push(w);wGo(w,'work')}}
  catch(e){console.error(e)}finally{wBusy=false}
}
function wGo(w,dest){
  const tb=dest==='hall'?S.vil.b.find(x=>x.t==='hall'):w.b,sp=tb&&wSpot(tb);
  if(!sp){w.tb=w.b;w.st='work';w.t=4;vAct(w,WROLE[w.role][1]);return}
  w.path=hexPath([w.q,w.r],sp);w.dest=dest;w.tb=tb;w.st='walk';vAct(w,'Walking_A');
}
function workersStep(dt){
  if(!V3||!V3.work)return;
  for(const w of V3.work){
    w.mx.update(dt);
    if(w.b.q!==w.bq||w.b.r!==w.br){w.bq=w.b.q;w.br=w.b.r;wGo(w,'work')}
    if(raidLive()){if(w.st!=='walk')vAct(w,'Idle');continue}
    const p=w.o.position;
    if(w.st==='walk'){
      const nx=w.path[0];let tx,tz;
      if(nx)[tx,tz]=w.path.length===1?wPos(nx,w.tb):hx(...nx);else [tx,tz]=wPos([w.q,w.r],w.tb);
      const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
      if(d<.05){if(nx){w.q=nx[0];w.r=nx[1];w.path.shift()}
        if(!w.path.length){const [bx,bz]=hx(w.tb.q,w.tb.r);w.o.rotation.y=Math.atan2(bx-p.x,bz-p.z);
          if(w.dest==='hall'){w.st='deliver';w.t=1.6;vAct(w,'Cheer')}else{w.st='work';w.t=rnd(5,8);vAct(w,WROLE[w.role][1])}}}
      else{const sp=Math.min(d,.8*dt);p.x+=dx/d*sp;p.z+=dz/d*sp;let da=Math.atan2(dx,dz)-w.o.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));w.o.rotation.y+=da*Math.min(1,dt*8)}
    }else if((w.t-=dt)<=0){
      if(w.st==='work'){if(WROLE[w.role][2]==='hall'&&!w.b.bt)wGo(w,'hall');else{w.st='rest';w.t=rnd(1.5,3);vAct(w,'Idle')}}
      else if(w.st==='deliver')wGo(w,'work');
      else{w.st='work';w.t=rnd(5,8);vAct(w,WROLE[w.role][1])}
    }
  }
}
function villagersStep(dt){
  workersStep(dt);
  if(!V3||!V3.vill)return;
  const nb=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
  for(const v of V3.vill){
    v.mx.update(dt);
    if(v.tgt){const [x,z]=v.tgt,p=v.o.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
      if(d<.05){v.tgt=null;v.wait=Math.random()<.3?rnd(2,4):rnd(.2,1);vAct(v,Math.random()<.25&&v.acts.Cheer?'Cheer':'Idle')}
      else{const s=Math.min(d,.55*dt);p.x+=dx/d*s;p.z+=dz/d*s;const ang=Math.atan2(dx,dz);let da=ang-v.o.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));v.o.rotation.y+=da*Math.min(1,dt*8)}}
    else if((v.wait-=dt)<=0){
      const opts=nb.map(([a,b])=>[v.q+a,v.r+b]).filter(([q,r])=>hexFree(q,r));
      if(opts.length){const [q,r]=pick(opts);v.q=q;v.r=r;const [x,z]=hx(q,r);v.tgt=[x+rnd(-.35,.35),z+rnd(-.35,.35)];vAct(v,'Walking_A')}else v.wait=1;
    }
  }
}

function v3Revive(){if(!V3||!V3.lost||RS||(D&&!D.over))return;try{save()}catch(e){}try{sessionStorage.setItem('ph_reopen','vil')}catch(e){}location.reload()}
function initV3(){
  if(v3p)return v3p;
  v3p=(async()=>{
    $('vload').classList.add('on');
    await three();
    const T=window.THREE,wrap=$('v3d');
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.__keep=1;setTimeout(()=>{try{gpuSoft(renderer)}catch(e){}},2500);
    /* if the phone still drops the village's 3D, draw again when it comes back, else reload the village cleanly */
    renderer.domElement.addEventListener('webglcontextlost',()=>{if(!V3)return;V3.lost=Date.now();setTimeout(()=>{if(V3&&V3.lost&&$('vill').classList.contains('on'))v3Revive()},2500)});
    renderer.domElement.addEventListener('webglcontextrestored',()=>{if(!V3)return;V3.lost=0;V3.shDirty=true;try{syncV3()}catch(e){}});
    /* phones: start a bit less sharp than the screen allows, and let the quality guard adjust (see v3Quality) */
    const prMax=Math.min(gdpr(),matchMedia('(pointer:coarse)').matches?1.5:2);
    renderer.setPixelRatio(prMax);renderer.outputEncoding=T.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=matchMedia('(pointer:coarse)').matches?T.PCFShadowMap:T.PCFSoftShadowMap;
    /* shadows are drawn again only when the village changes, not on every frame */
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
    wrap.appendChild(renderer.domElement);
    const scene=new T.Scene();scene.fog=new T.Fog(0xa9dcff,55,110);
    const cam=new T.PerspectiveCamera(34,1,.1,240);
    const ctr=new T.OrbitControls(cam,renderer.domElement);
    ctr.enableDamping=true;ctr.dampingFactor=.12;ctr.minDistance=10;ctr.maxDistance=90;ctr.minPolarAngle=.4;ctr.maxPolarAngle=1.08;ctr.screenSpacePanning=false;ctr.rotateSpeed=.6;
    ctr.touches={ONE:T.TOUCH.PAN,TWO:T.TOUCH.DOLLY_ROTATE};ctr.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.ROTATE};
    const hemi=new T.HemisphereLight(0xdfefff,0x4a5a3a,.62);scene.add(hemi);
    const lamp=new T.PointLight(0xffb45a,0,16,1.6);lamp.position.set(0,3.2,0);scene.add(lamp);
    const sun=new T.DirectionalLight(0xfff0d8,1.0);sun.position.set(-10,22,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(sun);
    V3={T,renderer,scene,cam,ctr,sun,hemi,lamp,prMax,pr:prMax,mob:matchMedia('(pointer:coarse)').matches,q:{ema:.016,t:0,skip:false,n:0},shDirty:true,bg:new T.Group(),bl:new T.Group(),ui:new T.Group(),groups:new Map(),anim:[],clouds:[],first:true,ray:new T.Raycaster(),thumbs:{}};
    scene.add(V3.bg,V3.bl,V3.ui);
    const hexGeo=new T.CylinderGeometry(HS*.93,HS*.93,.06,6);
    V3.selMesh=new T.Mesh(hexGeo,new T.MeshBasicMaterial({color:0xffc93c,transparent:true,opacity:.55,depthWrite:false}));V3.selMesh.visible=false;V3.ui.add(V3.selMesh);
    V3.freeMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false});V3.hexGeo=hexGeo;
    const ns=['hex_grass','hex_water','mountain_A_grass_trees','mountain_B_grass','hills_A_trees','cloud_big','cloud_small','rock_single_C','trees_A_small'];
    let done=0;await Promise.all(ns.map(n=>model(n).then(()=>{$('vloadt').textContent=`Chargement du village… ${Math.round(++done/ns.length*100)} %`})));
    const gt=await G3.cache['hex_grass'];gt.traverse(o=>{if(o.isMesh){if(isXmas()){o.material.map=null;o.material.color.setRGB(.9,.94,1);o.material.needsUpdate=true}else o.material.color.setRGB(.72,.95,.55)}});
    await vBuildBg();
    for(let k=0;k<4;k++){const c=await model(k%2?'cloud_small':'cloud_big');c.traverse(o=>{if(o.isMesh)o.castShadow=false});c.userData={a:k*1.6,rad:13+k*2,h:5+k*.7,sp:.025+k*.008};V3.scene.add(c);V3.clouds.push(c)}
    const dist=()=>{const w=wrap.clientWidth||360,h=wrap.clientHeight||480;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h)};
    dist();const ro=new ResizeObserver(dist);ro.observe(wrap);
    const fovH=2*Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),D0=Math.min(60,Math.max(26,11*VR/4/Math.tan(fovH/2)));
    cam.position.set(0,D0*.72,D0*.7);ctr.target.set(0,0,.6);ctr.update();
    let down=null;
    renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()}});
    renderer.domElement.addEventListener('pointerup',e=>{if(!down)return;const m=Math.hypot(e.clientX-down.x,e.clientY-down.y),dt=performance.now()-down.t;down=null;if(m<9&&dt<450)v3Tap(e)});
    $('vload').classList.remove('on');
    syncV3();makeThumbs();spawnVillagers().catch(e=>console.error(e));setTimeout(bakeSprites,1500);
  })().catch(err=>{console.error(err);$('vloadt').textContent='Impossible de charger le village 3D. Vérifie ta connexion puis rouvre le village.';v3p=null});
  return v3p;
}
async function vBuildBg(){
  V3.bg.traverse(o=>{if(o.isInstancedMesh)try{o.dispose()}catch(e){}});V3.bg.clear();V3.bgR=LANDSIG;V3.shDirty=true;
  const grass=[],water=[];
    for(const [q,r] of HEXES){const [x,z]=hx(q,r);grass.push({x,z,hk:q+','+r})}V3.roadSig='';
    /* water around the land, islands a bit farther: distance to the land measured tile by tile */
    const dl=new Map();let fr=HEXES.map(h=>h.join(','));for(const k of fr)dl.set(k,0);
    for(let step=1;step<=3;step++){const nf=[];for(const k of fr){const [q,r]=k.split(',').map(Number);for(const [a2,c2] of NB6){const kk=(q+a2)+','+(r+c2);if(!dl.has(kk)){dl.set(kk,step);nf.push(kk)}}}fr=nf}
    for(const [kk,dd] of dl){if(!dd)continue;const [q,r]=kk.split(',').map(Number),d=VR+dd;const [x,z]=hx(q,r),a=Math.atan2(x,z),deco=dd>=2&&Math.abs(Math.sin(a*3+q))>.86;
      (deco?grass:water).push({x,z});
      if(deco){const m=await model(['mountain_A_grass_trees','hills_A_trees','mountain_B_grass'][Math.abs(q*3+r)%3]);m.position.set(x,0,z);m.rotation.y=(q*r)%6*Math.PI/3;V3.bg.add(m)}
      else if(dd===1&&(q*5+r*3)%7===0){const m=await model('rock_single_C');m.position.set(x,-.15,z);V3.bg.add(m)}}
  V3.tg=await tileInst('hex_grass',grass);V3.bg.add(V3.tg,await tileInst('hex_water',water));
  v3Static(V3.bg);V3.shDirty=true;
}
/* the ground: hundreds of identical tiles drawn in one go per kind (instancing) instead of one by one */
async function tileInst(name,list){const T=V3.T,tpl=await model(name);tpl.updateMatrixWorld(true);const out=new T.Group();out.userData.inst=[];
  const P=new T.Matrix4(),M=new T.Matrix4(),pos=new T.Vector3(),q=new T.Quaternion(),one=new T.Vector3(1,1,1);
  tpl.traverse(o=>{if(!o.isMesh)return;const im=new T.InstancedMesh(o.geometry,o.material,Math.max(1,list.length));im.castShadow=o.castShadow;im.receiveShadow=o.receiveShadow;im.frustumCulled=false;
    im.userData.base=list.map((t,i)=>{pos.set(t.x,0,t.z);P.compose(pos,q,one);const m=new T.Matrix4().multiplyMatrices(P,o.matrixWorld);im.setMatrixAt(i,m);return m});
    im.count=list.length;im.instanceMatrix.needsUpdate=true;out.add(im);out.userData.inst.push(im)});
  out.userData.idx=new Map(list.map((t,i)=>[t.hk,i]).filter(x=>x[0]));return out}
/* hide or show the grass tile under a road */
function tileShow(hide){const g=V3.tg;if(!g)return;const Z=new V3.T.Matrix4().makeScale(0,0,0);
  for(const im of g.userData.inst){for(const [hk,i] of g.userData.idx)im.setMatrixAt(i,hide.has(hk)?Z:im.userData.base[i]);im.instanceMatrix.needsUpdate=true}V3.shDirty=true}
 function v3Tap(e){
  const T=V3.T,r=V3.renderer.domElement.getBoundingClientRect(),p=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
  V3.ray.setFromCamera(p,V3.cam);
  if(raidLive()&&RS.td){const pt=new T.Vector3();if(V3.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),pt))tdTap(...hexAt(pt.x,pt.z));return}
  if(raidLive()&&RS.war){const pt=new T.Vector3();if(V3.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),pt))warTap(pt.x,pt.z);return}
  if(raidLive()&&RS.hero){const pt=new T.Vector3();if(V3.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),pt)){let best=null,bd=2.2;for(const en of RS.en)if(en.on&&!en.dead){const d=Math.hypot(en.x-pt.x,en.z-pt.z);if(d<bd){bd=d;best=en}}
    if(best&&!RS.hero.dead){RS.hero.focus=best;sfx('ui');vib(10);raidPuff(best.x,best.z,0xffc93c,.6)}}return}
  let hitIdx=-1;
  if(!vMode){const hits=V3.ray.intersectObjects(V3.bl.children,true);for(const h of hits){let o=h.object;while(o&&!o.userData.key)o=o.parent;if(o){hitIdx=S.vil.b.findIndex(b=>bKey(b)===o.userData.key);break}}}
  let q,rr;
  if(hitIdx<0){const pt=new T.Vector3();if(!V3.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),pt))return;[q,rr]=hexAt(pt.x,pt.z)}
  vTapHex(hitIdx,q,rr);
}
function hexLine(a,b){const n=hdist(a[0]-b[0],a[1]-b[1]),out=[];
  for(let i=0;i<=n;i++){const k=n?i/n:0,fq=a[0]+(b[0]-a[0])*k+1e-6,fr=a[1]+(b[1]-a[1])*k+1e-6,fs=-fq-fr;let rq=Math.round(fq),rr=Math.round(fr);const rs=Math.round(fs),dq=Math.abs(rq-fq),dr=Math.abs(rr-fr),ds=Math.abs(rs-fs);if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;out.push([rq,rr])}
  return out}
/* the last batch of walls can be taken back for its full price (a misplaced line or ring is easy to undo) */
function placeWalls(list,quiet){const c=bCost('wall',1);let n=0;const put=[];
  for(const [q,r] of list){if(bCount('wall')>=bMax('wall')||S.stone<c)break;if(!hexFreeFor(q,r,'wall'))continue;S.stone-=c;S.vil.b.push({t:'wall',q,r,l:1,sp:c});put.push([q,r]);n++}
  if(n)S.vil.wu={h:put,c};
  if(n){S.stats.buys+=n;sfx('build');vib(15);if(!quiet)vToast(`${n} morceau${n>1?'x':''} de rempart posé${n>1?'s':''} (${fmt(n*c)} pierres)`)}
  else{sfx('miss');vToast(bCount('wall')>=bMax('wall')?'Nombre maximum de remparts atteint':S.stone<c?'Pas assez de pierre':'Aucune case libre sur ce tracé')}
  return n}
function wallUndoList(){const u=S.vil.wu;if(!u||!Array.isArray(u.h))return [];return u.h.map(([q,r])=>S.vil.b.find(b=>b.t==='wall'&&b.q===q&&b.r===r&&b.l===1)).filter(Boolean)}
function wallUndo(){const l=wallUndoList(),c=(S.vil.wu&&S.vil.wu.c)||0;if(!l.length)return;S.vil.b=S.vil.b.filter(b=>!l.includes(b));S.stone+=l.length*c;S.vil.wu=null;
  sfx('miss');vToast(`${l.length} rempart${l.length>1?'s':''} retiré${l.length>1?'s':''} : +${fmt(l.length*c)} pierres`);dirty=true;vRender()}
function wallRing(){
  placeWalls(landEdge())}
function vTapHex(idx,q,r){
  if(vMode&&vMode.k==='edit'){vEdTap(idx,q,r);return}
  if(vMode&&vMode.k==='expand'){buyParcel(q,r);vRender();return}
  if(vMode&&vMode.k==='wall'){
    if(!inLand(q,r)){sfx('miss');return}
    const tl=vMode.tool;
    if(tl==='one'){if(bCount('wall')&&!NB6.some(o=>wallAt(q+o[0],r+o[1]))){sfx('miss');vToast('Un rempart doit toucher un autre rempart. Pour commencer une nouvelle enceinte, utilise « Ligne ».');return}placeWalls([[q,r]],true)}
    else if(tl==='erase'){const i=S.vil.b.findIndex(b=>b.t==='wall'&&b.q===q&&b.r===r);if(i<0){sfx('miss');vToast('Touche un rempart pour le retirer');return}
      const x=S.vil.b[i];const g=refundOf(x);S.stone+=g;S.vil.b.splice(i,1);sfx('miss');vib(8);vToast('Rempart retiré : +'+fmt(g)+' pierres')}
    else{
      if(!vMode.a||vMode.prev){vMode.a=[q,r];vMode.prev=null;sfx('ui')}
      else{const c=bCost('wall',1),left=bMax('wall')-bCount('wall');vMode.prev=hexLine(vMode.a,[q,r]).filter(h=>hexFreeFor(...h,'wall')).slice(0,Math.max(0,Math.min(left,Math.floor(S.stone/c))));
        if(!vMode.prev.length){vToast(left<=0?'Nombre maximum de remparts atteint':S.stone<c?'Pas assez de pierre':'Aucune case libre sur ce tracé');vMode.prev=null;vMode.a=null;sfx('miss')}else sfx('ui')}
    }
    dirty=true;vRender();return;
  }
  if(raidLive()){return}
  if(vMode){
    if(vMode.k==='place'){const t=vMode.t,c=bCost(t,1);
      if(!hexFreeFor(q,r,t)){sfx('miss');return}
      if(S.stone<c||bCount(t)>=bMax(t)){vMode=null;vRender();return}
      if(!isDeco(t)&&t!=='wall'&&busyB()>=maxB()){vToast('Tes ouvriers sont tous occupés');sfx('miss');vMode=null;vRender();return}
      /* 1.47.5: a new building starts at the level of the castle minus one (at least 1, never above its own limit): it is built in the time of a level 1 */
      const L0=isDeco(t)?1:Math.max(1,Math.min(bCap(t),hallL()-1));
      S.stone-=c;const nb=isDeco(t)||t==='wall'?{t,q,r,l:L0}:{t,q,r,l:L0-1,nl:L0,bt:Date.now()+bTime(t,1)*1000};nb.sp=c;if(t==='mine'||t==='well'){nb.st=0;nb.ts=Date.now()}S.vil.b.push(nb);S.stats.buys++;sfx('build');vib(10);V3&&(V3.popKey=bKey(nb));
      if(!(t==='wall'||isDeco(t))||bCount(t)>=bMax(t)||S.stone<c)vMode=null;
    }else{const b=S.vil.b[vMode.idx];if(b&&hexFreeFor(q,r,b.t,b)){b.q=q;b.r=r;sfx('ui');V3&&(V3.popKey=bKey(b))}vMode=null}
    dirty=true;vRender();return;
  }
  if(idx<0)idx=bAt(q,r);
  if(idx>=0){const b=S.vil.b[idx];if((b.t==='mine'||b.t==='well')&&(b.st||0)>=1)vCollect(b);vSel=idx;vSheet='info';sfx('ui')}
  else{vSel=-1;vSheet=''}
  vRender();
}
/* roof colour by building level: KayKit only ships blue, so the blue part of the texture atlas is recoloured */
const LVLCOL=[null,[200,.75,.14],null,[222,1,-.16],[125,.85,-.04],[30,1.1,.02],[355,1,-.05],[275,.9,-.04],[46,1.25,.08],[320,.95,.02],[175,.95,-.02],[0,0,-.3],[0,0,.28],[345,1.2,-.14],[145,1.15,-.08],[50,1.45,.16]];
const LVMAX=15;LVLCOL.x=[205,.35,.24];
const LVLN=['','Bleu clair','Bleu','Bleu foncé','Vert','Orange','Rouge','Violet','Doré','Rose','Turquoise','Noir','Blanc','Cramoisi','Émeraude','Légendaire'];
const tintTex={},tintMat=new Map();
function lvlTex(map,lv){
  const key=map.uuid+'_'+lv;if(tintTex[key])return tintTex[key];
  const img=map.image,c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
  const d=x.getImageData(0,0,c.width,c.height),a=d.data,[th,sm,lo]=LVLCOL[lv];
  for(let i=0;i<a.length;i+=4){const r=a[i]/255,g=a[i+1]/255,bl=a[i+2]/255,mx=Math.max(r,g,bl),mn=Math.min(r,g,bl),l=(mx+mn)/2,dd=mx-mn;if(dd<.08){if(lv==='x'){a[i]+=(228-a[i])*.3;a[i+1]+=(240-a[i+1])*.3;a[i+2]+=(255-a[i+2])*.3}continue}
    const s=l>.5?dd/(2-mx-mn):dd/(mx+mn);let h=mx===r?((g-bl)/dd)%6:mx===g?(bl-r)/dd+2:(r-g)/dd+4;h*=60;if(h<0)h+=360;if(h<188||h>248||s<.25){if(lv==='x'){a[i]+=(228-a[i])*.42;a[i+1]+=(240-a[i+1])*.42;a[i+2]+=(255-a[i+2])*.42}continue}
    const H=th/360,S=Math.min(1,s*sm),L=Math.max(0,Math.min(1,l+lo)),q=L<.5?L*(1+S):L+S-L*S,pp=2*L-q,f=t=>{t=(t+1)%1;return t<1/6?pp+(q-pp)*6*t:t<.5?q:t<2/3?pp+(q-pp)*(2/3-t)*6:pp};
    a[i]=f(H+1/3)*255;a[i+1]=f(H)*255;a[i+2]=f(H-1/3)*255}
  x.putImageData(d,0,0);const T=V3.T,t=new T.CanvasTexture(c);t.flipY=map.flipY;t.encoding=map.encoding;t.wrapS=map.wrapS;t.wrapT=map.wrapT;t.magFilter=map.magFilter;t.minFilter=map.minFilter;
  return tintTex[key]=t;
}
function lvlLegend(){return `<div class="lvlleg">${LVLN.slice(1).map((n,i)=>{const c=LVLCOL[i+1];return `<span><i style="background:${c?`hsl(${c[0]},${Math.min(100,60*c[1])}%,${45+c[2]*100}%)`:'hsl(210,60%,45%)'}"></i>${i+1}</span>`}).join('')}<small>Couleur des toits = niveau</small></div>`}
/* colour of one part of a building: an [r,g,b] factor on its own colours, or one plain colour (the crystals) */
const ptMat=new Map();
function partTint(o,tc){o.traverse(m=>{if(!m.isMesh||!m.material)return;const k=m.material.uuid+'|'+tc;
  if(!ptMat.has(k)){const nm=m.material.clone();nm.userData={keep:1};if(Array.isArray(tc))nm.color.setRGB(nm.color.r*tc[0],nm.color.g*tc[1],nm.color.b*tc[2]);else{nm.color.setHex(tc);if(nm.emissive)nm.emissive.setHex(tc).multiplyScalar(.35)}ptMat.set(k,nm)}m.material=ptMat.get(k)})}
/* one building = as few drawings as possible: its pieces that share a material are merged into one mesh
   (the building stays its own group, so popping up, shaking and falling down still work) */
function v3Merge(g){const T=V3.T;g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),by=new Map();
  g.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||Array.isArray(o.material)||!o.geometry||!o.geometry.attributes.position||o.geometry.morphAttributes&&Object.keys(o.geometry.morphAttributes).length)return;const k=o.material.uuid;if(!by.has(k))by.set(k,[]);by.get(k).push(o)});
  for(const L of by.values()){if(L.length<2)continue;const sig=o=>Object.keys(o.geometry.attributes).sort().join();if(L.some(o=>sig(o)!==sig(L[0])))continue;
    const geos=L.map(o=>{const gg=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();gg.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));return gg});
    const out=new T.BufferGeometry();for(const nm of Object.keys(geos[0].attributes)){const a0=geos[0].attributes[nm];let tot=0;for(const gg of geos)tot+=gg.attributes[nm].array.length;const arr=new a0.array.constructor(tot);let off=0;for(const gg of geos){arr.set(gg.attributes[nm].array,off);off+=gg.attributes[nm].array.length}out.setAttribute(nm,new T.BufferAttribute(arr,a0.itemSize,a0.normalized))}
    geos.forEach(gg=>gg.dispose());out.computeBoundingSphere();
    const mm=new T.Mesh(out,L[0].material);mm.castShadow=L.some(o=>o.castShadow);mm.receiveShadow=L.some(o=>o.receiveShadow);
    for(const o of L)o.parent.remove(o);g.add(mm);mm.updateMatrix();mm.matrixAutoUpdate=false}}
function tintLvl(o,lv){
  if(!LVLCOL[lv])return;
  o.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map||!m.material.map.image)return;const k=m.material.uuid+'_'+lv;
    if(!tintMat.has(k)){const nm=m.material.clone();nm.map=lvlTex(m.material.map,lv);nm.userData.keep=1;nm.map.userData.keep=1;tintMat.set(k,nm)}m.material=tintMat.get(k)});
}
const bKey=b=>`${b.t}|${b.q}|${b.r}|${b.rot||0}|${b.t==='wall'||isDeco(b.t)?'':b.l}|${bParts(b).map(p=>p[0]+(p[1]||'')+(p[4]||'')).join(',')}`;
/* roads: each building is joined to the castle by the shortest way over free tiles, drawn with the KayKit road tiles.
   RDV: exits of each road tile (edge k faces neighbour NB6[k]); a tile turned by r steps of 60° has exits k+r */
const RDV={A:[0,3],B:[1,3],C:[2,3],D:[1,3,5],E:[0,1,3],F:[0,3,5],G:[2,3,4],H:[0,2,3,4],I:[1,2,4,5],J:[0,3,4,5],K:[1,2,3,4,5],L:[0,1,2,3,4,5],M:[3]};
function roadPick(mask){for(const [v,ks] of Object.entries(RDV))for(let r=0;r<6;r++){if(ks.reduce((a,k)=>a|1<<((k+r)%6),0)===mask)return [v,r]}return null}
function roadNet(){if(WAR&&WAR.o&&WAR.o.td)return new Map();const out=new Map();if(!S.vil||!Array.isArray(S.vil.b))return out;const hall=S.vil.b.find(b=>b.t==='hall');if(!hall)return out;
  const key=(q,r)=>q+','+r,occ=new Map();for(const b of S.vil.b)if(b.t!=='wall')occ.set(key(b.q,b.r),b);
  /* breadth-first search from the castle over free tiles */
  const par=new Map(),Q=[[hall.q,hall.r]];par.set(key(hall.q,hall.r),null);
  while(Q.length){const [q,r]=Q.shift();for(const [a,c] of NB6){const n=[q+a,r+c],k=key(...n);if(par.has(k)||!inLand(...n)||occ.has(k))continue;par.set(k,[q,r]);Q.push(n)}}
  const link=(t,k)=>{const kk=key(...t);out.set(kk,(out.get(kk)||0)|1<<k)};
  const dirTo=(a,b)=>NB6.findIndex(([x,y])=>a[0]+x===b[0]&&a[1]+y===b[1]);
  for(const b of S.vil.b){if(b.t==='wall'||b.t==='hall'||isDeco(b.t))continue;
    if(NB6.some(([x,y])=>x+b.q===hall.q&&y+b.r===hall.r))continue;
    /* the free neighbour closest to the castle */
    let best=null,bl=Infinity;for(const [x,y] of NB6){const n=[b.q+x,b.r+y];if(!par.has(key(...n))||occ.has(key(...n)))continue;let l=0,t=n;while(t&&l<999){t=par.get(key(...t));l++}if(l<bl){bl=l;best=n}}
    if(!best)continue;let prev=[b.q,b.r],cur=best;
    while(cur){const nx=par.get(key(...cur));const d1=dirTo(cur,prev);if(d1>=0)link(cur,d1);if(nx){const d2=dirTo(cur,nx);if(d2>=0)link(cur,d2)}prev=cur;cur=nx&&!(nx[0]===hall.q&&nx[1]===hall.r)?nx:null}}
  return out}
let rdTex=null;
function roadTexXmas(tex){if(rdTex)return rdTex;const im=tex&&tex.image;if(!im||!im.width)return null;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;
  for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];if(g>150&&b<130&&g>b+70&&r>90){p[i]=230;p[i+1]=238;p[i+2]=248}else if(r>150&&g>120&&b>80&&r>=b){p[i]=Math.round(r*.6);p[i+1]=Math.round(g*.52);p[i+2]=Math.round(b*.48)}}x.putImageData(d,0,0);rdTex=new G3.T.CanvasTexture(c);rdTex.flipY=tex.flipY;rdTex.encoding=tex.encoding;return rdTex}
async function roadSync(){if(!V3)return;const net=roadNet();const sig=LANDSIG.length+'|'+[...net].map(([k,m])=>k+':'+m).join(';');if(V3.roadSig===sig)return;V3.roadSig=sig;
  if(V3.roadG)V3.scene.remove(V3.roadG);const g=new V3.T.Group();V3.roadG=g;V3.scene.add(g);
  /* the road tile replaces the grass tile under it (its road is slightly sunk, the grass would show through) */
  tileShow(net);
  for(const [k,m] of net){const pk=roadPick(m);if(!pk)continue;const [q,r]=k.split(',').map(Number),[x,z]=hx(q,r);const t=await model('hex_road_'+pk[0]);if(V3.roadG!==g)return;
    t.position.set(x,0,z);t.rotation.y=pk[1]*Math.PI/3;if(isXmas())t.traverse(o=>{if(o.isMesh&&o.material&&o.material.map){const tx=roadTexXmas(o.material.map);if(tx){o.material=o.material.clone();o.material.map=tx}}});t.traverse(o=>{if(o.isMesh)o.receiveShadow=true});g.add(t);v3Static(t)}V3.shDirty=true}
function syncV3(){
  if(!V3)return;V3.shDirty=true;
  const T=V3.T,want=new Set(S.vil.b.map(bKey));
  for(const [k,g] of V3.groups)if(!want.has(k)){V3.bl.remove(g);V3.groups.delete(k)}
  for(const b of S.vil.b){
    const k=bKey(b);if(V3.groups.has(k))continue;
    const g=new T.Group();g.userData.key=k;const [x,z]=hx(b.q,b.r);g.position.set(x,0,z);g.rotation.y=(b.rot||0)*Math.PI/3;V3.groups.set(k,g);V3.bl.add(g);
    const a=Math.atan2(x,z),snap=v=>Math.round(v/(Math.PI/3))*Math.PI/3;
    const pop=!V3.first&&(V3.popKey===k||true);
    Promise.all(bParts(b).map(async([n,rot,ox,oz,s,tc,py])=>{const m=await model(n);
      if(typeof rot==='string'&&rot[0]==='e'){const o=NB6[+rot.slice(1)],[nx,nz]=hx(o[0],o[1]);m.rotation.y=Math.atan2(nx,nz)+Math.PI/2}
      else if(rot==='tan')m.rotation.y=snap(a);else if(typeof rot==='string'&&rot.startsWith('out'))m.rotation.y=snap(a+Math.PI/2)+(rot==='out-'?-Math.PI/3:rot==='out+'?Math.PI/3:0);
      else if(b.t!=='wall')m.rotation.y=snap(a+Math.PI)-Math.PI/6*0;
      if(ox!==undefined)m.position.set(ox,0,oz);if(/^q_(xmas_tree|snowman)$/.test(n))m.scale.setScalar(fitScale(m,s));else if(BLD[b.t]&&BLD[b.t].deco&&!b.bt)m.scale.setScalar(fitScale(m,s||1.2));else if(b.t==='wall'&&s)m.scale.set(1,s,1);else if(s)m.scale.setScalar(s);if(b.t!=='wall'&&!isDeco(b.t)&&!b.bt&&!/^q_(xmas_tree|snowman)$/.test(n))tintLvl(m,b.sk==='xmas'||b.sk==='hiver'?'x':b.l);if(py)m.position.y=py;if(tc!=null)partTint(m,tc);g.add(m);v3Static(m);V3.shDirty=true})).then(()=>{try{v3Merge(g)}catch(e){console.warn(e)}if(pop)vPop(g)});
  }
  V3.first=false;roadSync().catch(e=>console.error(e));
  V3.ui.children.filter(c=>c.userData.free).forEach(c=>V3.ui.remove(c));
  if(!V3.prevMat){V3.prevMat=new T.MeshBasicMaterial({color:0xffc93c,transparent:true,opacity:.75,depthWrite:false});V3.eraseMat=new T.MeshBasicMaterial({color:0xff4d6d,transparent:true,opacity:.6,depthWrite:false})}
  const hl=(q,r,mat,y)=>{const m=new T.Mesh(V3.hexGeo,mat);const [x,z]=hx(q,r);m.position.set(x,y||.04,z);m.userData.free=1;V3.ui.add(m)};
  if(vMode&&vMode.k==='wall'){
    if(vMode.tool==='erase'){for(const b of S.vil.b)if(b.t==='wall')hl(b.q,b.r,V3.eraseMat,.3)}
    else{for(const [q,r] of HEXES)if(hexFreeFor(q,r,'wall'))hl(q,r,V3.freeMat);for(const h of vMode.prev||[])hl(...h,V3.prevMat,.06)}
  }
  else if(vMode&&vMode.k==='expand'){for(const [q,r] of BORDER)if(hdist(q,r)<=30)hl(q,r,V3.prevMat,-.02)}
  else if(vMode)for(const [q,r] of HEXES){const b=vMode.k==='move'?S.vil.b[vMode.idx]:null;if(!hexFreeFor(q,r,b?b.t:vMode.t,b))continue;hl(q,r,V3.freeMat)}
  const sb=S.vil.b[vSel];V3.selMesh.visible=!!sb&&!vMode;if(sb){const [x,z]=hx(sb.q,sb.r);V3.selMesh.position.set(x,.05,z)}
  syncWorkers();
  if(vMode&&vMode.k==='wall'&&vMode.tool==='line'&&vMode.a){const [x,z]=hx(...vMode.a);V3.selMesh.position.set(x,.05,z);V3.selMesh.visible=true}
}
function vPop(g){V3.anim.push({g,t:0,d:.45,f:(o,k)=>{const e=k<1?1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2):1;o.scale.set(1,Math.max(.01,e),1)}})}
function vBounce(b){if(!V3)return;const g=V3.groups.get(bKey(b));if(g)V3.anim.push({g,t:0,d:.5,f:(o,k)=>{const s=1+Math.sin(k*Math.PI)*.18;o.scale.set(1/(1+(s-1)*.5),s,1/(1+(s-1)*.5))}})}

