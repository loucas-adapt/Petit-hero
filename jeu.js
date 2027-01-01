/* Lumi et l'Étoile (ex Petit Héros) : tout le code du jeu (l'interface est dans index.html, le style dans style.css) */
{
const $=id=>document.getElementById(id);
/* technical journal: the game's errors are kept on the phone only (nothing is sent); Settings can show and copy them */
function errLog(m){try{const L=JSON.parse(localStorage.getItem('ph_err')||'[]'),k=String(m||'?').slice(0,240),x=L.find(e=>e.m===k);
  const v=((document.querySelector('script[src*="jeu.js"]')||{}).src||'').split('v=')[1]||'',a=typeof actNow==='function'?(()=>{try{return actNow()}catch(e){return ''}})():'';
  if(x){x.n++;x.t=Date.now()}else L.unshift({t:Date.now(),m:k,v,a,n:1});L.sort((p,q)=>q.t-p.t);localStorage.setItem('ph_err',JSON.stringify(L.slice(0,30)))}catch(e){}}
window.addEventListener('error',e=>errLog((e.message||'erreur')+(e.filename?' @'+String(e.filename).split('/').pop().split('?')[0]+':'+e.lineno:'')));
window.addEventListener('unhandledrejection',e=>{const r=e.reason;errLog('promesse : '+(r&&(r.message||r.name)||r))});
{const ce=console.error.bind(console);console.error=(...a)=>{ce(...a);const e=a.find(x=>x instanceof Error);errLog(e?e.message+' '+String(e.stack||'').split('\n')[1]:a.map(String).join(' '))}}
/* Every picture in the game is a render of a free 3D model from the KayKit and Kenney libraries.
   Until the renders are ready an empty slot (PH) is shown. GI2M maps the game's icon names to those models. */
const ICN={};
const PH='<svg class="ph3" viewBox="0 0 1 1"></svg>';
const img3=(src,f)=>`<svg class="i3s" viewBox="0 0 1 1"${f?` style="filter:${f}"`:''}><image href="${src}" width="1" height="1"/></svg>`;
const GI2M={
'crystal-wand':['wp_wand'],'lightning-helix':['dg_potion_brown','sepia(1) hue-rotate(-30deg) saturate(4)'],'burning-meteor':['projectile_catapult','sepia(1) hue-rotate(-25deg) saturate(5)'],
'broadsword':['wp_sword_2handed'],'bow-arrow':['wp_crossbow_1handed'],'village':['building_home_A_blue'],'stone-tower':['building_tower_A_blue'],
'ice-bolt':['rock_single_C','sepia(1) hue-rotate(160deg) saturate(3) brightness(1.3)'],'flame':['dg_torch'],'crossbow':['wp_crossbow_2handed'],'coins-pile':['dg_coin_stack'],
'battle-axe':['wp_axe_2handed'],'wizard-staff':['wp_staff'],'templar-shield':['wp_shield_badge'],'sword-spin':['wp_sword_2handed'],'star-cycle':['hw_lantern_standing','hue-rotate(200deg) saturate(1.8)'],
'spell-book':['wp_spellbook_closed'],'shining-claw':['w_Skeleton_Blade'],'ninja-star':['wp_axe_1handed'],'gems':['dg_potion_green','hue-rotate(120deg) saturate(1.6)'],
'flamed-leaf':['trees_A_small'],'evil-moon':['hw_skull','brightness(.75) hue-rotate(230deg) saturate(2)'],'zeus-sword':['wp_sword_2handed','sepia(.9) saturate(3.5) brightness(1.15)'],
'war-axe':['wp_axe_1handed'],'two-coins':['dg_coin'],'totem-head':['dg_banner_blue'],'thor-hammer':['wp_shield_spikes_color'],'sunbeams':['dg_candle_lit'],
'star-swirl':['wp_spellbook_open','hue-rotate(200deg) saturate(2.5)'],'slingshot':['wp_sword_1handed'],'skeleton-key':['dg_key'],'pocket-bow':['wp_crossbow_1handed'],
'plain-dagger':['wp_dagger'],'orb-wand':['wp_spellbook_open','hue-rotate(220deg) saturate(2)'],'open-treasure-chest':['dg_chest_gold'],'magic-trident':['wp_staff','hue-rotate(150deg) saturate(2)'],
'lightning-shout':['dg_banner_red'],'lightning-saber':['wp_sword_1handed','sepia(1) saturate(4) brightness(1.3)'],'lightning-bow':['wp_crossbow_2handed','sepia(.8) saturate(3) brightness(1.1)'],
'hourglass':['hw_lantern_standing'],'empty-hourglass':['hw_lantern_standing','grayscale(1)'],'flying-dagger':['wp_dagger'],'fluffy-flame':['dg_torch','sepia(.5) saturate(3) brightness(1.15)'],
'floating-crystal':['dg_potion_green','hue-rotate(200deg) saturate(2.5) brightness(1.1)'],'feather':['wp_wand','grayscale(.6) brightness(1.2)'],'energy-sword':['wp_sword_2handed_color'],
'crystal-eye':['wp_crossbow_1handed'],'crown-coin':['dg_coin_stack'],'brutal-helm':['w_Skeleton_Shield_Small_A'],'boomerang':['wp_smokebomb'],'cog':['dg_keyring'],'key':['dg_key'],
'locked-chest':['dg_chest'],'round-shield':['wp_shield_round_color'],'wooden-crate':['crate_A_small']
};
function icon(n,fill){const k='gi_'+(GI2M[n]?n:'locked-chest'),src=ICN[k];if(!src)return PH;const lk=typeof fill==='string'&&fill.length===9&&/33$/.test(fill);return img3(src,lk?'brightness(0) opacity(.3)':(GI2M[n]||[])[1]||'')}
let COIN=PH,STONE=PH,STAR=PH,SOUL='<span class="soul">'+PH+'</span>';
const mpk=(ep)=>`<span class="mpk3">${ICN.pack?img3(ICN.pack,ep?'hue-rotate(200deg) saturate(1.6)':''):PH}</span>`;
function fillIcons(){document.querySelectorAll('[data-ic]').forEach(e=>{const k=e.dataset.ic;if(ICN[k]&&e.dataset.done!==k){const d=ICONDEF[k];e.innerHTML=`<image href="${ICN[k]}" width="1" height="1"/>`;if(d&&d[1])e.style.filter=d[1];e.dataset.done=k}})}
/* ---------- helpers ---------- */
const UNITS=['K','M','Md','Bn','Bd','Tn','Td','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(n){
  if(!isFinite(n))return '∞';
  if(n<1000)return n<10&&n%1?n.toFixed(1):Math.floor(n).toString();
  const e=Math.floor(Math.log10(n)/3);
  if(e>UNITS.length)return n.toExponential(2).replace('+','');
  const v=n/1000**e;
  return (v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v))+' '+UNITS[e-1];
}
function shade(hex,a){
  const n=parseInt(hex.slice(1),16),c=x=>Math.max(0,Math.min(255,x+a));
  return '#'+((1<<24)+(c(n>>16)<<16)+(c((n>>8)&255)<<8)+c(n&255)).toString(16).slice(1);
}
const gdpr=()=>S&&S.opt&&S.opt.lite?1:Math.min(2,window.devicePixelRatio||1);
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- data ---------- */
const EL={nature:{n:'Nature',i:'flamed-leaf',c:'#4fd18b'},feu:{n:'Feu',i:'flame',c:'#ff7a3d'},glace:{n:'Glace',i:'ice-bolt',c:'#5bb8ff'},ombre:{n:'Ombre',i:'evil-moon',c:'#9b7bff'},astral:{n:'Astral',i:'star-swirl',c:'#ffd23f'}};
const ELK=Object.keys(EL);
const elIcon=k=>i3('el_'+k,icon(EL[k].i,EL[k].c));
const BIOMES=[
  {n:'Prairie',el:'nature',sky:'#8fd3ff',far:'#7ccf7f',near:'#4fa35e',gr:'#9b6a3e',sun:'#fff3a8',mc:['#7ad3ff','#ff8fb1','#9be26b','#ffb347'],
   mons:['slime','frog','rat','bee','boar','snail-eyes','super-mushroom','flying-beetle'],boss:['gorilla','carnivorous-plant'],
   names:['Gluant','Crapaud ronchon','Rat des champs','Abeille furax','Sanglier','Escargot','Champignard','Scarabée volant','Gorille des collines','Plante vorace']},
  {n:'Forêt sombre',el:'nature',sky:'#ffc98a',far:'#3f7d5b',near:'#2c5e45',gr:'#5b3b26',sun:'#fff0c2',mc:['#c46bff','#ff7a45','#f2c94c','#8fd3ff'],
   mons:['wolf-head','fox','spider-face','owl','bear-head','goblin','mantrap','scarecrow'],boss:['troll','werewolf'],
   names:['Loup gris','Renard rusé','Araignée velue','Hibou hanté','Ours brun','Gobelin','Gueule-de-mousse','Épouvantail','Troll des bois','Loup-garou']},
  {n:'Désert',el:'feu',sky:'#ffe2a8',far:'#f0b467',near:'#dc8f48',gr:'#b86a2e',sun:'#fffbe0',mc:['#4ec9b0','#e85d5d','#8f6bff','#3d8bff'],
   mons:['scorpion','cobra','rattlesnake','gold-scarab','mummy-head','sand-snake','cactus','lizardman'],boss:['egyptian-sphinx','minotaur'],
   names:['Scorpion','Cobra','Crotale','Scarabée d\'or','Momie','Ver des sables','Cactus grognon','Homme-lézard','Sphinx','Minotaure']},
  {n:'Glacier',el:'glace',sky:'#c9ecff',far:'#ffffff',near:'#a9d6f0',gr:'#6fa6cc',sun:'#ffffff',mc:['#5b7cff','#ff6fa8','#33b6a6','#8f6bff'],
   mons:['penguin','polar-bear','walrus-head','ice-golem','jellyfish','giant-squid','piranha','manta-ray'],boss:['mammoth','sea-dragon'],
   names:['Manchot pirate','Ours polaire','Morse','Golem de glace','Méduse givrée','Calmar géant','Piranha','Raie manta','Mammouth','Dragon des mers']},
  {n:'Crypte',el:'ombre',sky:'#2d2a4a',far:'#45406b',near:'#35304f',gr:'#221e35',sun:'#e8e6ff',mc:['#9be26b','#c9b8ff','#ff8fb1','#7cf5ff'],
   mons:['skeleton','ghost','spectre','evil-bat','vampire-dracula','shambling-zombie','witch-face','floating-ghost'],boss:['grim-reaper','female-vampire'],
   names:['Squelette','Fantôme','Spectre','Chauve-souris','Vampire','Zombie','Sorcière','Âme errante','Faucheuse','Reine vampire']},
  {n:'Volcan',el:'feu',sky:'#4a1f35',far:'#7a2d3f',near:'#53202e',gr:'#2e1219',sun:'#ff7a3d',mc:['#ff9f1c','#ffd23f','#ff4d6d','#c46bff'],
   mons:['imp','ogre','orc-head','oni','gargoyle','rock-golem','wyvern','daemon-skull'],boss:['dragon-head','hydra'],
   names:['Diablotin','Ogre','Orc','Oni','Gargouille','Golem de lave','Wyverne','Crâne démoniaque','Dragon rouge','Hydre']},
  {n:'Cosmos',el:'astral',sky:'#1b1546',far:'#3b2d7a',near:'#2a2160',gr:'#18123a',sun:'#c9b8ff',mc:['#7cf5ff','#ff8af0','#b6ff6e','#ffd23f'],
   mons:['alien-stare','alien-bug','cyclops','eyestalk','octopus','robot-golem','six-eyes','djinn'],boss:['brain-tentacle','double-dragon'],
   names:['Petit gris','Insecte stellaire','Cyclope','Œil rôdeur','Poulpe cosmique','Robot gardien','Observateur','Djinn','Cerveau ancien','Dragon jumeau']},
  {n:'Abysses',el:'glace',sky:'#123f63',far:'#1d5f7a',near:'#164a63',gr:'#0d2c3d',sun:'#7cf5ff',mc:['#3dd8ff','#5bffc8','#7a9bff','#c9f0ff'],
   mons:['ab-1','ab-2','ab-3','ab-4','ab-5','ab-6','ab-7','ab-8'],boss:['ab-b1','ab-b2'],names:[]},
  {n:'Citadelle d\'ombre',el:'ombre',sky:'#1c1028',far:'#3a2350',near:'#2a1a3c',gr:'#140b1e',sun:'#ff5ddb',mc:['#ff5ddb','#9b5bff','#ff4d6d','#c9b8ff'],
   mons:['om-1','om-2','om-3','om-4','om-5','om-6','om-7','om-8'],boss:['om-b1','om-b2'],names:[]},
  {n:'Éden céleste',el:'astral',sky:'#ffd9f2',far:'#f3c6ff',near:'#d9b0ff',gr:'#a88ad9',sun:'#fff7c2',mc:['#ffd23f','#ff9ff3','#9ff4ff','#ffffff'],
   mons:['ce-1','ce-2','ce-3','ce-4','ce-5','ce-6','ce-7','ce-8'],boss:['ce-b1','ce-b2'],names:[]},
  /* 1.11: the creatures of the Wild Lands came through the portal (KayKit / Quaternius models, already used by the portal) */
  {n:'Marais sauvage',el:'nature',sky:'#b9d7a0',far:'#5f8f55',near:'#3f6b3c',gr:'#4a3a24',sun:'#f4ffd0',mc:['#9be26b','#4ec9b0','#c9b8ff','#ffd23f'],
   mons:['ms-1','ms-2','ms-3','ms-4','ms-5','ms-6','ms-7','ms-8'],boss:['ms-b1','ms-b2'],
   sks:['frog','snake','rat','wasp','spider','min','rog','mag','frog','spider'],scl:[1,1,.9,1,1,1,1,1,1.4,1.35],
   names:['Crapaud des marais','Serpent d\'eau','Rat des roseaux','Guêpe des tourbières','Araignée des saules','Noyé','Rôdeur des brumes','Sorcier des marais','Crapaud roi','Reine des araignées']},
  {n:'Vallée des Tyrans',el:'feu',sky:'#ffcf8a',far:'#c07a3e',near:'#8f5a2e',gr:'#5e3a1c',sun:'#fff0b0',mc:['#ff9f1c','#ff4d6d','#9be26b','#ffd23f'],
   mons:['vt-1','vt-2','vt-3','vt-4','vt-5','vt-6','vt-7','vt-8'],boss:['vt-b1','vt-b2'],
   sks:['raptor','snake','wasp','raptor','rat','war','rog','spider','trex','raptor'],scl:[1,1.1,1.05,1.15,1.1,1.05,1,1.15,1.45,1.6],
   names:['Raptor','Serpent des laves','Guêpe ardente','Raptor chasseur','Rat des cendres','Guerrier de la vallée','Pilleur d\'os','Araignée de feu','Tyran','Grand raptor']},
  /* 1.43.1: two new regions (zones 121-140) with creatures new to the adventure (Quaternius CC0 models: wolf, husky, fox, deer, dragon) */
  {n:'Toundra boréale',el:'glace',sky:'#d7ecff',far:'#f4fbff',near:'#bcd9ee',gr:'#7fa9c8',sun:'#ffffff',mc:['#5b7cff','#33b6a6','#ff6fa8','#8f6bff'],
   mons:['tb-1','tb-2','tb-3','tb-4','tb-5','tb-6','tb-7','tb-8'],boss:['tb-b1','tb-b2'],
   sks:['wolf','husky','fox','deer','wolf','min','war','mag','wolf','dragon'],scl:[1,1,.9,1.05,1.1,1,1.05,1,1.5,1.45],
   tnt:['saturate(.4) brightness(1.25)','none','saturate(0) brightness(1.5)','hue-rotate(170deg) saturate(.7) brightness(1.2)','hue-rotate(190deg) saturate(1.6)','sepia(.6) hue-rotate(150deg) saturate(2.4)','sepia(.6) hue-rotate(150deg) saturate(2.4)','sepia(.6) hue-rotate(150deg) saturate(2.4)','saturate(0) brightness(1.6) drop-shadow(0 0 6px #9ff4ff)','hue-rotate(160deg) saturate(1.4) brightness(1.15)'],
   names:['Loup des neiges','Husky sauvage','Renard polaire','Renne givré','Loup du blizzard','Sbire gelé','Garde de glace','Mage du givre','Fenrir','Dragon de givre']},
  {n:'Repaire du dragon',el:'feu',sky:'#3a1520',far:'#6e2730',near:'#4a1c24',gr:'#2a1014',sun:'#ff9a4a',mc:['#ff9f1c','#ffd23f','#ff4d6d','#c46bff'],
   mons:['rd-1','rd-2','rd-3','rd-4','rd-5','rd-6','rd-7','rd-8'],boss:['rd-b1','rd-b2'],
   sks:['dragon','raptor','wasp','snake','spider','war','rog','mag','dragon','trex'],scl:[.85,1.1,1.05,1.1,1.1,1.05,1,1.05,1.6,1.55],
   tnt:['saturate(1.3)','hue-rotate(-30deg) saturate(1.8)','hue-rotate(-20deg) saturate(2)','hue-rotate(-40deg) saturate(2)','sepia(.5) hue-rotate(-30deg) saturate(2.6)','sepia(.8) hue-rotate(-40deg) saturate(3)','sepia(.8) hue-rotate(-40deg) saturate(3)','sepia(.8) hue-rotate(-40deg) saturate(3)','hue-rotate(-25deg) saturate(1.6) drop-shadow(0 0 8px #ff7a3d)','sepia(.4) hue-rotate(-30deg) saturate(2.2)'],
   names:['Dragonnet','Raptor des braises','Guêpe de cendre','Vipère de lave','Araignée de braise','Chevalier du dragon','Pillard du repaire','Prêtre du feu','Dragon ancestral','Tyran cuirassé']}
];
const SPEC={};
const SKT=['min','min','rog','war','mag','min','rog','war','war','mag'];
const SKN=['Sbire','Squelette errant','Voleur d\'os','Garde squelette','Mage d\'os','Sbire bossu','Coupe-jarret','Chevalier d\'os','Roi squelette','Liche'];
const SKSUF=[' des prés',' sylvestre',' des sables',' givré',' maudit',' ardent',' astral',' abyssal',' de l\'ombre',' céleste'];
const SKTINT=['none','sepia(.5) hue-rotate(50deg) saturate(2.2)','sepia(.7) hue-rotate(-10deg) saturate(1.8)','sepia(.6) hue-rotate(150deg) saturate(2.4)','sepia(.6) hue-rotate(220deg) saturate(2.6)','sepia(.8) hue-rotate(-40deg) saturate(3)','sepia(.6) hue-rotate(260deg) saturate(3) brightness(1.05)','sepia(.6) hue-rotate(170deg) saturate(3.2) brightness(.95)','sepia(.7) hue-rotate(280deg) saturate(2.6) brightness(.8)','sepia(.4) hue-rotate(10deg) saturate(1.6) brightness(1.25)'];
const SKSC=[1,1.05,1,1.05,1,.85,1.05,1.12,1.25,1.25];
BIOMES.forEach((b,bi)=>{b.mons.concat(b.boss).forEach((m,i)=>{SPEC[m]={n:b.sks?b.names[i]:SKN[i]+SKSUF[bi],bi,boss:i>=8,sk:b.sks?b.sks[i]:SKT[i],tint:b.sks?(b.tnt?b.tnt[i]:'none'):SKTINT[bi],scl:b.sks?b.scl[i]:SKSC[i],col:i>=8?['#ff4d6d','#8f6bff'][i-8]:b.mc[i%b.mc.length]}})});
const ALLSPEC=Object.keys(SPEC);

const SKILLS={
  foudre:{s:'Foudre',n:'Foudre',i:'lightning-helix',cd:50,d:'Un éclair inflige 60 fois tes dégâts de coup.',spell:1},
  gel:{s:'Blizzard',n:'Blizzard',i:'ice-bolt',cd:70,dur:8,d:'Gèle le chrono des boss 8 s et inflige 20 fois tes coups.',spell:1},
  horde:{s:'Renforts',n:'Appel aux armes',i:'stone-tower',cd:80,dur:12,d:'Tes alliés frappent 4 fois plus fort pendant 12 s.',spell:1},
  benediction:{s:'Fortune',n:'Bénédiction d\'or',i:'coins-pile',cd:120,dur:15,d:'L\'or gagné est triplé pendant 15 s.',spell:1},
  spectre:{s:'Spectre',n:'Lame spectrale',i:'broadsword',cd:60,dur:10,d:'Chaque coup frappe deux fois pendant 10 s.',spell:1},
  potion:{s:'Rage',n:'Potion de rage',i:'crystal-wand',cd:90,dur:12,d:'Tous tes coups sont critiques pendant 12 s.',spell:1},
  frenesie:{s:'Frénésie',n:'Frénésie',i:'lightning-helix',cd:90,dur:15,d:'Tous les dégâts ×3 pendant 15 s.'},
  tourbillon:{s:'Tourbillon',n:'Tourbillon',i:'sword-spin',cd:40,d:'Un coup tournoyant qui inflige 40 fois tes dégâts de coup.'},
  meteore:{s:'Météore',n:'Météore',i:'burning-meteor',cd:45,d:'Une météore inflige 45 s de dégâts de tes compagnons.'},
  pluie:{s:'Or',n:'Pluie d\'or',i:'coins-pile',cd:60,dur:12,d:'Chaque coup rapporte de l\'or pendant 12 s.'},
  bouclier:{s:'Bouclier',n:'Bouclier sacré',i:'templar-shield',cd:120,dur:15,d:'Boss : +20 s au chrono et dégâts ×3 pendant 15 s.'},
  rage:{s:'Rage',n:'Rage',i:'brutal-helm',cd:75,dur:10,d:'Combo au maximum et coups ×5 pendant 10 s.'},
  brasier:{s:'Brasier',n:'Brasier',i:'flame',cd:60,dur:10,d:'Le monstre brûle : 6 % de ses PV par seconde (1,5 % pour un boss).'},
  distorsion:{s:'Temps',n:'Distorsion',i:'hourglass',cd:150,dur:10,d:'Recharge tes autres capacités et fige le chrono des boss 10 s.'},
  lame:{s:'Lame',n:'Lame fantôme',i:'flying-dagger',cd:75,dur:10,d:'100 % de coups critiques pendant 10 s.'},
  midas:{s:'Midas',n:'Toucher de Midas',i:'two-coins',cd:120,d:'Les 15 prochains monstres donnent 8 fois plus d\'or.'},
  jugement:{s:'Jugement',n:'Jugement',i:'sunbeams',cd:180,d:'Pulvérise 5 monstres d\'un coup, ou retire 25 % des PV d\'un boss.'},
  cri:{s:'Cri',n:'Cri de guerre',i:'lightning-shout',cd:150,dur:20,d:'Tes compagnons font ×10 dégâts pendant 20 s.'},
  renaissance:{s:'Phénix',n:'Renaissance',i:'fluffy-flame',cd:150,dur:20,d:'Compagnons ×6 et flammes éternelles pendant 20 s.'},
  boucle:{s:'Boucle',n:'Boucle temporelle',i:'star-cycle',cd:180,dur:20,d:'Le temps va 3 fois plus vite pour toi et s\'arrête pour les boss (20 s).'},
  eclipse:{s:'Éclipse',n:'Éclipse',i:'evil-moon',cd:150,dur:15,d:'Chaque coup frappe 3 fois, toujours en critique (15 s).'},
  tresors:{s:'Trésors',n:'Pluie de trésors',i:'open-treasure-chest',cd:180,d:'Fait apparaître 4 coffres volants.'},
  aube:{s:'Aube',n:'Aube sacrée',i:'sunbeams',cd:180,dur:20,d:'Tous les dégâts ×3 et compagnons ×10 pendant 20 s.'},
  apotheose:{s:'Apothéose',n:'Apothéose',i:'zeus-sword',cd:240,dur:25,d:'Coups doubles, dégâts ×3 et compagnons ×10 pendant 25 s, plus un coup divin.'},
  seisme:{s:'Séisme',n:'Séisme',i:'battle-axe',cd:150,dur:15,d:'Un coup de 150 fois tes dégâts, puis rage pendant 15 s.'},
  armee:{s:'Armée',n:'Armée des morts',i:'shining-claw',cd:200,dur:20,d:'Compagnons ×40 pendant 20 s.'},
  soleil:{s:'Soleil',n:'Soleil vivant',i:'burning-meteor',cd:150,d:'Trois météores de 60 s de dégâts de tes compagnons.'},
  tombe:{s:'Tombe',n:'Flammes d\'outre-tombe',i:'fluffy-flame',cd:200,dur:20,d:'Le monstre brûle et tes compagnons font ×6 dégâts pendant 20 s.'},
  eternite:{s:'Éternité',n:'Éternité',i:'empty-hourglass',cd:200,dur:25,d:'Recharge toutes tes capacités et fige le chrono des boss 25 s.'},
  cosmos:{s:'Cosmos',n:'Chute des astres',i:'star-swirl',cd:220,dur:20,d:'Le temps s\'accélère, les boss s\'arrêtent et une étoile s\'écrase (20 s).'},
  neant:{s:'Néant',n:'Lame du néant',i:'evil-moon',cd:180,dur:20,d:'Chaque coup frappe 3 fois, toujours en critique, pendant 20 s.'},
  hantise:{s:'Hantise',n:'Hantise',i:'flying-dagger',cd:240,dur:25,d:'Coups triples, critiques et doublés par un spectre pendant 25 s.'},
  eldorado:{s:'Eldorado',n:'Eldorado',i:'crown-coin',cd:200,dur:30,d:'Or ×3 pendant 30 s et 3 coffres volants.'},
  orpur:{s:'Or pur',n:'Toucher d\'or pur',i:'coins-pile',cd:240,dur:30,d:'Les 40 prochains monstres valent ×8 en or, or ×3 pendant 30 s.'}
};
const FORMS={
  egg:{n:'Recrue',d:'Lumi, jeune villageois, part à l\'aventure à mains nues.',pas:{}},
  lumi:{n:'Apprenti',from:'egg',lvl:3,stars:2,ess:{},d:'Lumi a trouvé sa première épée.',pas:{},sk:'frenesie',hat:'scarf'},
  guerrier:{n:'Guerrier',from:'lumi',lvl:10,stars:6,ess:{nature:3},d:'Fonce dans le tas, épée en avant.',pas:{tap:2},sk:'tourbillon',hat:'bandana',wpn:['broadsword','#e5ecf2'],off:['round-shield','#e8434f']},
  mage:{n:'Mage',from:'lumi',lvl:10,stars:6,ess:{nature:3},d:'Ses sorts renforcent les compagnons.',pas:{dps:2},sk:'meteore',hat:'wizard',wpn:['wizard-staff','#b98a5a']},
  rodeur:{n:'Rôdeur',from:'lumi',lvl:10,stars:6,ess:{nature:3},d:'Précis, malin et toujours à l\'affût d\'un butin.',pas:{critC:.1,gold:1.5},sk:'pluie',hat:'hood',hood:'#3f7d5b',wpn:['bow-arrow','#b98a5a']},
  paladin:{n:'Paladin',from:'guerrier',lvl:25,stars:15,ess:{nature:6,feu:4},d:'Le fléau des boss.',pas:{bossDmg:3,bossTime:10},sk:'bouclier',hat:'helm',wpn:['flanged-mace','#e5ecf2'],off:['templar-shield','#f3f6fb'],cape:'#3b6fd8'},
  berserker:{n:'Berserker',from:'guerrier',lvl:25,stars:15,ess:{feu:8},d:'Plus il tape vite, plus il tape fort.',pas:{tap:2,combo:4},sk:'rage',hat:'horns',paint:1,wpn:['battle-axe','#cfd6de']},
  pyro:{n:'Pyromancien',from:'mage',lvl:25,stars:15,ess:{feu:10},d:'Tout finit en cendres.',pas:{dps:2.5},sk:'brasier',hat:'flamehat',wpn:['crescent-staff','#ff9f1c'],aura:'#ff7a3d'},
  chrono:{n:'Chronomancien',from:'mage',lvl:25,stars:15,ess:{nature:8,feu:2},d:'Plie le temps à sa volonté.',pas:{cd:.6,dps:1.5,bossTime:5},sk:'distorsion',hat:'chood',wpn:['hourglass','#ffd23f'],rings:1},
  assassin:{n:'Assassin',from:'rodeur',lvl:25,stars:15,ess:{nature:6,feu:4},d:'Chaque critique est fatal.',pas:{critC:.1,critD:2},sk:'lame',hat:'mask',hood:'#2e2e3a',wpn:['daggers','#cfd6de']},
  chasseur:{n:'Chasseur de trésors',from:'rodeur',lvl:25,stars:15,ess:{feu:6,nature:4},d:'Flaire l\'or, les coffres et les essences.',pas:{gold:2,chest:2,ess:2},sk:'midas',hat:'fedora',wpn:['war-pick','#cfd6de'],off:['knapsack','#a8774f']},
  champion:{n:'Champion céleste',from:'paladin',lvl:50,stars:40,ess:{glace:10,astral:3},d:'Béni par la lumière.',pas:{tap:3,dps:2,bossDmg:2},sk:'jugement',hat:'halohelm',wings:'angel',wpn:['winged-sword','#ffe680'],off:['templar-shield','#ffe680'],cape:'#f3f6fb',aura:'#fff3a8'},
  seigneur:{n:'Seigneur de guerre',from:'berserker',lvl:50,stars:40,ess:{feu:15,ombre:5},d:'Son cri fait trembler les montagnes.',pas:{tap:3,dps:3},sk:'cri',hat:'spikecrown',paint:1,wpn:['sharp-axe','#ff8a8a'],cape:'#7a1f2b',aura:'#ff4d6d'},
  phenix:{n:'Phénix incarné',from:'pyro',lvl:50,stars:40,ess:{feu:20},d:'Il renaît de chaque flamme.',pas:{dps:4},sk:'renaissance',hat:'flamecrest',wings:'fire',wpn:['sun-spear','#ffd23f'],aura:'#ff9f1c'},
  temps:{n:'Maître du temps',from:'chrono',lvl:50,stars:40,ess:{glace:8,astral:5},d:'Passé, présent et futur lui obéissent.',pas:{cd:.5,dps:3},sk:'boucle',hat:'starhood',wpn:['winged-scepter','#ffd23f'],rings:2,cape:'#2a2160',aura:'#c9b8ff'},
  ombre:{n:'Ombre',from:'assassin',lvl:50,stars:40,ess:{ombre:15},d:'On ne la voit jamais venir.',pas:{critC:.1,critD:2,tap:2},sk:'eclipse',hat:'mask',hood:'#1b1546',wpn:['moon-claws','#c9b8ff'],aura:'#7b3dc8',eyes:'#e07bff',smoke:1},
  archange:{n:'Archange',from:'champion',lvl:100,stars:80,ess:{astral:15,glace:10},d:'Ses ailes de lumière couvrent le champ de bataille.',pas:{tap:3,dps:2,bossDmg:2},sk:'aube'},
  avatar:{n:'Avatar de lumière',from:'archange',lvl:180,stars:150,ess:{astral:30,glace:20},d:'La lumière elle-même a pris forme humaine.',pas:{tap:4,dps:3,bossDmg:3},sk:'apotheose'},
  titan:{n:'Titan',from:'seigneur',lvl:100,stars:80,ess:{feu:25,ombre:10},d:'Chaque pas fait trembler le sol.',pas:{tap:4,dps:3},sk:'seisme'},
  roios:{n:'Roi des os',from:'titan',lvl:180,stars:150,ess:{ombre:35,feu:20},d:'Revenu d\'entre les morts, il commande une armée de squelettes.',pas:{tap:4,dps:5},sk:'armee'},
  soleil:{n:'Soleil vivant',from:'phenix',lvl:100,stars:80,ess:{feu:35},d:'Sa chaleur fait fondre les armures.',pas:{dps:6},sk:'soleil'},
  liche:{n:'Liche ardente',from:'soleil',lvl:180,stars:150,ess:{feu:40,ombre:20},d:'Un sorcier immortel aux flammes éternelles.',pas:{dps:9},sk:'tombe'},
  eternel:{n:'Gardien de l\'éternité',from:'temps',lvl:100,stars:80,ess:{glace:15,astral:12},d:'Il voit chaque instant à la fois.',pas:{cd:.4,dps:4},sk:'eternite'},
  astre:{n:'Esprit des astres',from:'eternel',lvl:180,stars:150,ess:{astral:35,glace:20},d:'Un squelette d\'étoiles qui plie le cosmos.',pas:{cd:.35,dps:6},sk:'cosmos'},
  neant:{n:'Lame du néant',from:'ombre',lvl:100,stars:80,ess:{ombre:30},d:'Elle frappe depuis l\'autre côté des ombres.',pas:{critC:.1,critD:3,tap:3},sk:'neant'},
  spectre:{n:'Spectre royal',from:'neant',lvl:180,stars:150,ess:{ombre:45,astral:10},d:'Un roi-squelette invisible, plus rapide que la peur.',pas:{critC:.1,critD:4,tap:4},sk:'hantise'},
  eldorado:{n:'Empereur d\'Eldorado',from:'roidor',lvl:100,stars:80,ess:{feu:15,glace:12,ombre:10},d:'Sa cité d\'or attire tous les trésors.',pas:{gold:4,chest:3,dps:3},sk:'eldorado'},
  midas:{n:'Roi Midas',from:'eldorado',lvl:180,stars:150,ess:{feu:25,glace:20,ombre:20},d:'La légende : tout ce qu\'il touche devient or pur.',pas:{gold:6,chest:3,ess:2,dps:4},sk:'orpur'},
  /* tier 8, level 260: the last forms, one per branch (each keeps the power of its branch, stronger) */
  etoile:{n:'Gardien de l\'Étoile',from:'avatar',lvl:260,stars:250,ess:{astral:50,glace:30},d:'Il porte en lui l\'éclat rallumé de l\'Étoile.',pas:{tap:5,dps:4,bossDmg:4},sk:'apotheose'},
  empereur:{n:'Empereur des morts',from:'roios',lvl:260,stars:250,ess:{ombre:50,feu:30},d:'Toutes les armées d\'os s\'inclinent devant lui.',pas:{tap:5,dps:6},sk:'armee'},
  braises:{n:'Dieu des braises',from:'liche',lvl:260,stars:250,ess:{feu:60,ombre:25},d:'Le volcan des éclats lui obéit.',pas:{dps:12},sk:'tombe'},
  tisseur:{n:'Tisseur d\'étoiles',from:'astre',lvl:260,stars:250,ess:{astral:50,glace:30},d:'Il recoud le ciel, étoile après étoile.',pas:{cd:.3,dps:8},sk:'cosmos'},
  faucheur:{n:'Faucheur d\'ombre',from:'spectre',lvl:260,stars:250,ess:{ombre:60,astral:20},d:'Sa lame tranche le jour et la nuit.',pas:{critC:.12,critD:5,tap:5},sk:'hantise'},
  tresor:{n:'Gardien du trésor céleste',from:'midas',lvl:260,stars:250,ess:{feu:35,glace:30,ombre:30},d:'Le trésor du ciel tout entier lui revient.',pas:{gold:8,chest:4,ess:3,dps:5},sk:'orpur'},
  roidor:{n:'Roi d\'or',from:'chasseur',lvl:50,stars:40,ess:{ombre:6,feu:8,glace:6},d:'Tout ce qu\'il touche se change en or.',pas:{gold:3,chest:2,dps:2},sk:'tresors',hat:'crown',wpn:['sparkling-sabre','#ffe680'],cape:'#e8b931',aura:'#ffd23f',coins:1}
};
const FK=Object.keys(FORMS);
const kids=id=>FK.filter(k=>FORMS[k].from===id);
const PASN={tap:'Coups',dps:'Compagnons',gold:'Or',bossDmg:'Dégâts aux boss',critD:'Dégâts critiques'};
function pasText(p){
  const o=[];
  for(const k in p){
    if(k==='critC'){if(p[k])o.push(`+${Math.round(p[k]*100)} % critique`)}
    else if(k==='bossTime'){if(p[k])o.push(`+${p[k]} s contre les boss`)}
    else if(k==='cd'){if(p[k]!==1)o.push(`recharges −${Math.round((1-p[k])*100)} %`)}
    else if(k==='combo'){if(p[k]>2)o.push(`combo jusqu'à ×${p[k]}`)}
    else if(k==='chest'){if(p[k]!==1)o.push(`coffres ×${p[k]}`)}
    else if(k==='ess'){if(p[k]!==1)o.push(`essences ×${p[k]}`)}
    else if(p[k]!==1)o.push(`${PASN[k]} ×${p[k]}`);
  }
  return o;
}
const RELICS=[
  {k:'plume',n:'Plume de phénix',i:'feather',d:'+15 % compagnons'},
  {k:'gant',n:'Griffe d\'acier',i:'shining-claw',d:'+15 % coups'},
  {k:'piece',n:'Pièce porte-bonheur',i:'crown-coin',d:'+10 % or'},
  {k:'oeil',n:'Œil de lynx',i:'crystal-eye',d:'+1 % critique'},
  {k:'sablier',n:'Sablier fêlé',i:'empty-hourglass',d:'+2 s contre les boss'},
  {k:'cristal',n:'Cristal d\'écho',i:'floating-crystal',d:'−4 % recharges'},
  {k:'corne',n:'Corne d\'abondance',i:'gems',d:'+15 % essences'},
  {k:'cle',n:'Clé du trésor',i:'skeleton-key',d:'+10 % coffres'},
  {k:'grimoire',n:'Grimoire',i:'spell-book',d:'+10 % expérience'},
  {k:'totem',n:'Totem tribal',i:'totem-head',d:'+10 % combo max'}
];
const COLORS=[{c:'#ff8a3d',p:0},{c:'#5bb8ff',p:0},{c:'#9b7bff',p:3},{c:'#ff6fa8',p:3},{c:'#4fd18b',p:5},{c:'#ffcb3d',p:5},{c:'#3ad1d1',p:8},{c:'#f2f2f2',p:10},{c:'#4a4466',p:12},{c:'#e8434f',p:15},
  {c:'#b06bff',p:0,req:()=>S.reb&&S.reb.n>=1,lab:'R1',how:'1 renaissance'},{c:'#ff3df0',p:0,req:()=>S.reb&&S.reb.n>=10,lab:'R10',how:'10 renaissances'},
  {c:'#3dd8ff',p:0,req:()=>S.colObj&&S.colObj.c100,lab:'100',how:'objectif 100 cartes'},{c:'#ffc93c',p:0,req:()=>S.colObj&&S.colObj.l10,lab:'L10',how:'objectif 10 légendaires'},{c:'#fffbe6',p:0,req:()=>S.colObj&&S.colObj.m1,lab:'M',how:'objectif 1 mythique'}];
const COMPS=[
  {n:'Luciole',d:'Petite lumière qui pique',c:5,dps:1,col:'#ffd23f'},
  {n:'Renard archer',d:'Tire des flèches sans relâche',c:60,dps:5,col:'#ff8a3d'},
  {n:'Golem de mousse',d:'Lent mais très costaud',c:750,dps:28,col:'#8fa58a'},
  {n:'Chouette savante',d:'Lance des sorts pendant ta sieste',c:9000,dps:140,col:'#a8774f'},
  {n:'Dragonnet',d:'Crache de petites flammes',c:120000,dps:800,col:'#ff4d6d'},
  {n:'Esprit ancien',d:'Venu des étoiles',c:1.8e6,dps:4800,col:'#7cf5ff'},
  {n:'Phénix',d:'Renaît à chaque attaque',c:3e7,dps:32000,col:'#ff9f1c'},
  {n:'Kraken apprivoisé',d:'Huit bras, huit fois plus de coups',c:6e8,dps:2.4e5,col:'#9b7bff'},
  {n:'Golem astral',d:'Taillé dans une étoile filante',c:1.2e10,dps:1.8e6,col:'#5bb8ff'},
  {n:'Dragon ancien',d:'Le plus vieux des dragons',c:3e11,dps:1.5e7,col:'#4fd18b'},
  /* new allies for the long game: each costs about 25 times the previous one and hits about 8 times harder */
  {n:'a10',d:'',c:7.5e12,dps:1.2e8,col:'#5b8bff'},{n:'a11',d:'',c:1.9e14,dps:9.6e8,col:'#ff5bb8'},{n:'a12',d:'',c:4.7e15,dps:7.7e9,col:'#7cf5ff'},
  {n:'a13',d:'',c:1.2e17,dps:6.1e10,col:'#5fd068'},{n:'a14',d:'',c:2.9e18,dps:4.9e11,col:'#e8d9b0'},{n:'a15',d:'',c:7.3e19,dps:3.9e12,col:'#9b7bff'},
  {n:'a16',d:'',c:1.8e21,dps:3.1e13,col:'#bfe8ff'},{n:'a17',d:'',c:4.6e22,dps:2.5e14,col:'#ffd23f'}
];

/* ---------- missions table ---------- */
const MT=[
  {k:'taps',t:n=>`Frappe ${fmt(n)} fois`,base:()=>Math.round(40*1.15**Math.min(S.mdone,20)/10)*10},
  {k:'kills',t:n=>`Vaincs ${fmt(n)} monstres`,base:()=>Math.round(8+S.mdone*3)},
  {k:'earned',t:n=>`Gagne ${fmt(n)} pièces d'or`,base:()=>Math.ceil(goldOf(S.maxZone)*goldMult()*18)},
  {k:'bosses',t:n=>n>1?`Bats ${n} boss`:'Bats un boss',base:()=>1+Math.floor(S.mdone/12),need:()=>S.maxZone>=4},
  {k:'crits',t:n=>`Réussis ${fmt(n)} coups critiques`,base:()=>Math.round(6+S.mdone*1.5)},
  {k:'buys',t:n=>`Achète ${n} améliorations`,base:()=>Math.round(5+S.mdone*1.2)},
  {k:'zone',t:n=>`Atteins la zone ${n}`,base:()=>S.maxZone+2+Math.floor(S.mdone/8),abs:true},
  {k:'skills',t:n=>n>1?`Utilise ${n} capacités`:'Utilise une capacité',base:()=>1+Math.floor(S.mdone/10),need:()=>stage()>=1},
  {k:'weak',t:n=>`Touche ${n} points faibles`,base:()=>3+Math.floor(S.mdone/3)},
  {k:'chests',t:n=>n>1?`Attrape ${n} coffres volants`:'Attrape un coffre volant',base:()=>1+Math.floor(S.mdone/15),need:()=>S.maxZone>=2},
  {k:'essG',t:n=>`Récolte ${n} essences`,base:()=>2+Math.floor(S.mdone/6)},
  {k:'defwins',t:n=>n>1?`Défends le village ${n} fois`:'Défends le village (onglet Village)',base:()=>1+Math.floor(S.mdone/20)},
  {k:'species',t:n=>`Découvre ${n} espèces`,base:()=>disc()+2,abs:true,need:()=>disc()<ALLSPEC.length-2}
];

/* ---------- state ---------- */
const KEY='petitheros.v2',OLD='petitheros.v1';let restoring=false;
function fresh(){return{v:2,cards:{},packs:1,gold:0,stars:0,ess:{nature:0,feu:0,glace:0,ombre:0,astral:0},zone:1,maxZone:1,kills:0,tap:0,crit:0,comp:COMPS.map(()=>0),lvl:1,xp:0,
  path:['egg'],color:0,owned:[0,1],relics:{},best:{},missions:[],mdone:0,
  stats:{taps:0,kills:0,bosses:0,crits:0,buys:0,skills:0,earned:0,weak:0,chests:0,essG:0,rares:0,defwins:0},
  def:{lvl:1,wins:0,cleared:0,w:{fronde:1},eq:'fronde',up:{wall:0,tower:0,forge:0}},auto:true,cds:{},buffs:{},midas:0,judge:0,opt:{sfx:true,mus:true,vib:true,mix:true},lastReroll:0,seenPaths:['egg'],savedAt:Date.now(),tut:0,stone:300,stoneV:1,reb:{n:0,souls:0,tot:0,t:{},at:Date.now()},dly:{day:'',q:[],base:{},bonus:false},dch:{last:'',streak:0}}}
let S=fresh();
function migrate(o){
  if((o.v||1)>=2)return o;
  const n=fresh(),st=o.stage||0,refund=[0,2,8,23,53,108,198][Math.min(st,6)];
  Object.assign(n,{gold:o.gold||0,stars:(o.stars||0)+refund,zone:Math.min(o.zone||1,o.maxZone||1),maxZone:o.maxZone||1,kills:0,tap:o.tap||0,crit:o.crit||0,lvl:o.lvl||1,xp:o.xp||0,
    color:o.color||0,owned:o.owned||[0,1],mdone:o.mdone||0,auto:o.auto!==false,savedAt:o.savedAt||Date.now()});
  n.comp=COMPS.map((_,i)=>(o.comp&&o.comp[i])||0);
  Object.assign(n.stats,o.stats||{});
  if(st>=1){n.path=['egg','lumi'];n.seenPaths=['egg','lumi']}
  if(st>=2)n.ess.nature=5;
  return n;
}
function loadFrom(o){
  o=migrate(o);
  const f=fresh();
  S=Object.assign(f,o);
  for(const k of ['stats','ess','opt'])S[k]=Object.assign(fresh()[k],o[k]||{});
  S.comp=COMPS.map((_,i)=>(o.comp&&o.comp[i])||0);
  if(S.reb&&!S.reb.at)S.reb.at=Date.now();
  /* the stone arrives: a player who already built a village gets a start in stone matching it, and the old mine stocks (gold) are emptied */
  if(!o.stoneV){S.stoneV=1;const h=S.vil&&Array.isArray(S.vil.b)?(S.vil.b.find(b=>b.t==='hall')||{l:1}).l:1;S.stone=Math.round(150+250*1.5**(h-1));if(S.vil&&Array.isArray(S.vil.b))for(const b of S.vil.b)if(b.t==='mine'){b.st=0;b.ts=Date.now()}}
  if(typeof S.stone!=='number'||!isFinite(S.stone))S.stone=0;
  if(!Array.isArray(S.path)||!S.path.every(k=>FORMS[k]))S.path=['egg'];
  if(!Array.isArray(S.seenPaths))S.seenPaths=S.path.slice();
  if(!Array.isArray(S.owned))S.owned=[0,1];
  if(!Array.isArray(S.missions))S.missions=[];
  S.missions=S.missions.filter(m=>MT.some(t=>t.k===m.k));
  if(!COLORS[S.color])S.color=0;
  S.reb=Object.assign({n:0,souls:0,tot:0},o.reb||{});S.reb.t=Object.assign({},(o.reb&&o.reb.t)||{});
  S.tut=(o.maxZone||1)>=6?99:o.tut!==undefined?o.tut:((o.maxZone||1)>3||(o.stats&&o.stats.taps>30)?99:0);
  S.cards=o.cards||{};S.packs=o.packs===undefined?1:o.packs;
  S.vil=o.vil&&Array.isArray(o.vil.b)?o.vil:null;
  const fd=fresh().def,od=o.def||{};S.def=Object.assign(fd,od);S.def.w=Object.assign({fronde:1},od.w||{});S.def.up=Object.assign({wall:0,tower:0,forge:0},od.up||{});
}
const SYNC={ref:0,hid:0,ok:false,fail:0,busy:false};
/* how far a save has gone: the game keeps the most advanced save (not the most recent one) when two devices or accounts meet.
   Level, best zone, souls, castle, cards and defense all count; they only grow, so the higher save is the one that played more. */
function progScore(o){if(!o)return -1;const st=o.stats||{},h=o.vil&&Array.isArray(o.vil.b)?o.vil.b.filter(b=>b.t!=='wall').reduce((a,b)=>a+(b.l||0),0):0,hall=o.vil&&Array.isArray(o.vil.b)?((o.vil.b.find(b=>b.t==='hall')||{}).l||1):1;
  return (o.lvl||1)*100+(st.zmax||o.maxZone||1)*20+((o.reb&&o.reb.tot)||0)*5+hall*300+h*10+Object.keys(o.cards||{}).length*3+((o.def&&o.def.cleared)||0)*15}
try{const raw=localStorage.getItem(KEY)||localStorage.getItem(OLD);if(raw){loadFrom(JSON.parse(raw));SYNC.ref=S.savedAt||0;const h=localStorage.getItem(KEY+'.h');if(h&&h!==seal(raw))S.edited=(S.edited||0)+1;
  /* backup copy: the save as it was at the first launch of each day, to go back to if something goes wrong */
  try{const d=new Date().toDateString(),bk=JSON.parse(localStorage.getItem(KEY+'.bak')||'null');if(!bk||bk.d!==d)localStorage.setItem(KEY+'.bak',JSON.stringify({d,t:S.savedAt||Date.now(),raw}))}catch(e){}}}catch(e){}
function ensureVil(){if(!S.vil||!Array.isArray(S.vil.b))S.vil=newVillage()}

/* ---------- formulas ---------- */
const stage=()=>S.path.length-1;
/* renaissance (prestige) */
const RT=[
  {k:'or',n:'Bourse des anciens',d:'+30 % d\'or par niveau',max:25,b:1},
  {k:'frappe',n:'Bras des anciens',d:'+30 % de dégâts des coups par niveau',max:25,b:1},
  {k:'allies',n:'Esprits alliés',d:'+30 % de dégâts des alliés par niveau',max:25,b:1},
  {k:'vite',n:'Sablier béni',d:'+3 s contre les boss par niveau',max:5,b:3},
  {k:'cartes',n:'Œil du collectionneur',d:'+3 % de chance de paquet sur les boss',max:5,b:3},
  {k:'depart',n:'Raccourci',d:'Recommence 5 zones plus loin par niveau',max:8,b:4}
];
const REBZ=40;
const rbT=k=>(S.reb&&S.reb.t&&S.reb.t[k])||0;
/* souls: +10 % damage and +5 % gold each, for good */
const soulMult=()=>1+.1*((S.reb&&S.reb.tot)||0);
const soulGold=()=>1+.05*((S.reb&&S.reb.tot)||0);
const rtCost=(t,l)=>Math.ceil(t.b*1.6**l);
const REBM=[{n:1,t:'Aura « Âme » débloquée'},{n:2,t:'+1 ouvrier au village'},{n:3,t:'Recommence 5 zones plus loin'},{n:5,t:'Gains hors connexion 30 % au lieu de 20 %'},{n:8,t:'+1 ouvrier au village'},{n:10,t:'Aura « Éternelle » débloquée'}];
const maxB=()=>2+((S.reb&&S.reb.n)>=2?1:0)+((S.reb&&S.reb.n)>=8?1:0)+(S.vil&&Array.isArray(S.vil.b)?S.vil.b.filter(b=>b.t==='hut'&&b.l>0).length:0);
const offP=()=>(S.reb&&S.reb.n>=5)?.3:.2;
const rebGood=()=>{const g=soulsFor();return g>0&&g>=Math.max(8,.5*((S.reb&&S.reb.tot)||0))};
const soulF=z=>z>30?Math.floor((z-30)**1.8/4):0;
/* patience: each hour spent in the current run adds 10 % souls, up to +100 % after 10 h */
const runH=()=>Math.max(0,(Date.now()-((S.reb&&S.reb.at)||Date.now()))/3600e3);
const patience=()=>1+Math.min(1,.1*runH());
const rebZ0=()=>S.reb.z0!==undefined?S.reb.z0:S.reb.n?1+5*rbT('depart')+(S.reb.n>=3?5:0):1;
const rebNeed=()=>Math.max(REBZ,rebZ0()+10);
/* souls only count the zones climbed since the last rebirth, so a shortcut start gives none by itself */
const soulsAt=z=>Math.floor(Math.max(0,soulF(z)-soulF(rebZ0()))*patience());
const soulsFor=()=>S.maxZone>=rebNeed()?soulsAt(S.maxZone):0;
const curForm=()=>S.path[S.path.length-1];
const rl=k=>S.relics[k]||0;
function P(){
  const p={tap:1,dps:1,gold:1,critC:0,critD:1,bossDmg:1,bossTime:0,cd:1,combo:2,chest:1,ess:1};
  for(const id of S.path){const f=FORMS[id].pas;for(const k in f){if(k==='critC'||k==='bossTime')p[k]+=f[k];else if(k==='combo')p.combo=Math.max(p.combo,f[k]);else p[k]*=f[k]}}
  return p;
}
let NOBUF=false;const buff=n=>!NOBUF&&Date.now()<(S.buffs[n]||0);
/* 1.43: a power only ever extends an effect: casting Gel (8 s) during Boucle (20 s) used to cut the freeze to 8 s */
function buffAt(n,t){if(!S.buffs)S.buffs={};if(!(+S.buffs[n]>t))S.buffs[n]=t;return S.buffs[n]}
/* 1.43: the adventure used to raise a monster's HP to 1.5 s (boss 12 s) of Lumi's current damage, so for a strong hero
   every permanent bonus (cards, gear, souls…) was eaten by the monster: +60 % and +60 % changed nothing.
   Now it is only a floor against instant kills (0.25 s, boss 3 s): below it, every bonus counts in full. */
const ADAPT={mon:.25,boss:3};
/* 1.43.1: what kills a monster without tapping (allies + mythic auto hits); the floor of the monster HP uses it, so allies always finish a monster */
function idlePow(){NOBUF=true;try{const c=critC(),m=1+c*(critD()-1);return (CH&&CH.c.noAllies?3*tapDmg():dps())*m}catch(e){return 0}finally{NOBUF=false}}
function powerNow(){NOBUF=true;try{const c=critC(),m=1+c*(critD()-1);return ((CH&&CH.c.noAllies?0:dps())+3*tapDmg())*m}catch(e){return 0}finally{NOBUF=false}}
/* timed challenges keep enough room: a third of the time per monster at most, less again when the rule itself slows you down */
function adaptT(boss){if(!CH)return boss?ADAPT.boss:ADAPT.mon;const c=CH.c,hard=c.af==='armor'||c.af==='agile'||c.af==='regen'||c.weakOnly?.5:1;
  return (boss?Math.min(ADAPT.boss,.4*c.T):Math.min(ADAPT.mon,.35*c.T/Math.max(1,c.need)))*hard}
const disc=()=>Object.keys(S.best).length;
const mast=()=>Object.keys(S.best).filter(k=>S.best[k]>=(SPEC[k]&&SPEC[k].boss?3:25)).length;
const lvlMult=()=>1+0.06*(S.lvl-1);
/* 1.45 hero training beyond the strike: power (all damage), critical blow, focus (power recharge), gold sense, rhythm (combo) */
const HTR={pow:{n:'Puissance',i:'battle-axe',c:'#ff8a5e',b:400,r:1.16,max:1e9,d:l=>`+${5*l} % de tous les dégâts (coups et alliés)`},
  crd:{n:'Coup dévastateur',i:'zeus-sword',c:'#ffd23f',b:900,r:1.5,max:40,d:l=>`Dégâts critiques +${10*l} %`},
  cd:{n:'Concentration',i:'hourglass',c:'#7cf5ff',b:1500,r:1.6,max:30,d:l=>`Recharge des pouvoirs −${l} %`},
  gold:{n:'Flair de l\'or',i:'coins-pile',c:'#ffd23f',b:300,r:1.17,max:1e9,d:l=>`+${5*l} % d'or`},
  rythme:{n:'Rythme',i:'lightning-helix',c:'#ff6fa8',b:600,r:1.45,max:25,d:l=>`Combo maximum +${4*l} %`}};
const hTr=k=>(S.htr&&S.htr[k])||0;
const glob=()=>2**stage()*lvlMult()*(1+0.01*mast())*cdOsMul()*(1+.05*hTr('pow'))*(1+talB('dmg')/100);
const tapBase=()=>(1+S.tap)*2**Math.floor(S.tap/25);
const tapDmg=()=>tapBase()*glob()*(1+armTap())*(1+pcStat('dmg'))*soulMult()*(1+.3*rbT('frappe'))*P().tap*(1+.15*rl('gant'))*(1+eqTap())*(1+cBonus('h'))*(1+deckB('h'))*setB('h',1.5)*setMult()*(buff('frenesie')?3:1)*(buff('rage')?5:1)*(1+famB('tap'))*(M&&M.boss?1+famB('boss'):1);
function compDps(i,l=S.comp[i]){if(!l)return 0;/* 1.47: after 200, one more ×2 every 100 levels */const m=[10,25,50,100,200].filter(x=>l>=x).length+(l>=300?Math.floor((l-200)/100):0);return COMPS[i].dps*l*2**m}
const dpsMult=()=>glob()*soulMult()*(1+.3*rbT('allies'))*P().dps*(1+.15*rl('plume'))*(1+cBonus('a'))*(1+deckB('a'))*setB('a',1.5)*setMult()*(buff('frenesie')?3:1)*(buff('cri')?10:1)*(buff('renaissance')?6:1)*(buff('horde')?4:1);
const vSum=t=>S&&S.vil&&Array.isArray(S.vil.b)?S.vil.b.filter(b=>b.t===t).reduce((a,b)=>a+b.l,0):0;
const vDeco=()=>S&&S.vil&&Array.isArray(S.vil.b)?S.vil.b.filter(b=>b.t==='tree'||(b.t.startsWith('d_'))).length:0;
const dps=()=>COMPS.reduce((s,_,i)=>s+compDps(i),0)*dpsMult()*(1+.08*vSum('tavern'))*(1+famB('dps'))*(M&&M.boss?1+famB('boss'):1)+(S.cards?tapDmg()*mythAuto():0);
const critC=()=>buff('lame')||buff('eclipse')||buff('potion')?1:Math.min(.9,.05+.01*S.crit+P().critC+.01*rl('oeil')+.01*legCount()+gearStat('crit')+talB('crit')/100);
const critD=()=>5*P().critD*(1+.1*hTr('crd'))*(1+talB('critD')/100);
const vHallB=()=>S.vil&&S.vil.b?1+.1*(hallL()-1):1;
const goldMult=()=>(1+.05*hTr('gold'))*(1+talB('gold')/100)*seaModB('gold')*(1+famB('gold'))*(1+.06*vSum('market'))*(1+.005*Math.min(40,vDeco()))*vHallB()*(buff('benediction')?3:1)*(1+gearStat('gold'))*soulGold()*(1+.3*rbT('or'))*affMul('astral',.04)*P().gold*(1+.1*rl('piece'))*(1+.02*disc())*(1+cBonus('m'))*(1+deckB('m'))*(1+.25*bioSets());
const comboCap=()=>Math.round(100*(P().combo-1)*(1+.1*rl('totem')))+4*hTr('rythme')+Math.round(talB('combo'));
/* 1.47.3: a power's recharge never goes under 4 s (light powers) to 5 s (the big ones, 180 s at the start), whatever the bonuses */
const cdMult=()=>cdMult0();
const skCd=(s,m=cdMult0())=>Math.max(4+Math.max(0,s.cd-40)/140,s.cd*m);
const cdMult0=()=>P().cd*(1-.04*rl('cristal'))/(1+cBonus('s'))/(1+deckB('s'))/setB('s',1.25)*(1-Math.min(.4,gearStat('cd')))*(1-.01*Math.min(30,hTr('cd')))*Math.max(.5,1+talB('cd')/100);
const bossTime=()=>30+P().bossTime+.5*affL('glace')+2*rl('sablier')+3*rbT('vite');
const essMult=()=>P().ess*(1+.15*rl('corne'));
const chestMult=()=>P().chest*(1+.1*rl('cle'));
const isBoss=z=>z%5===0;
const KPZ=10;
/* balance (v24): monster HP grows a bit faster than gold, so the game gets harder and the Renaissance matters */
/* balance (1.7): a gentler climb over the first 25 zones so new players are not stuck, same pace afterwards; bosses ×8 */
/* 1.47 late zones: life grows more slowly after zone 100, then 120, so a steady player reaches zones 170-180 instead of a wall at 135-140
   (measured with outils/robot.js); gold grows a little more slowly after 120 so numbers do not explode. Zones up to 100 are unchanged. */
const zcl=(z,a,b)=>Math.max(0,Math.min(z,b)-a);
const hpOf=z=>Math.ceil(10*1.6**(Math.min(z,25)-1)*1.66**zcl(z,25,100)*1.55**zcl(z,100,120)*1.36**Math.max(0,z-120)*(isBoss(z)?8:1));
const goldOf=z=>Math.ceil(10*1.52**(Math.min(z,120)-1)*1.4**Math.max(0,z-120)*(isBoss(z)?16:1)/8)+1;
const COMPR=1.14;
const xpNeed=l=>Math.floor(8*l**1.55);
const xpOf=z=>(1+Math.floor(z*0.6))*(isBoss(z)?5:1);
const TAPC={b:5,r:1.12},CRITC={b:60,r:2.1};
const costN=(b,r,l,n)=>b*r**l*(r**n-1)/(r-1);
const maxN=(b,r,l,g)=>Math.max(0,Math.floor(Math.log(g*(r-1)/(b*r**l)+1)/Math.log(r)));
const mySkills=()=>[...new Set(S.path.map(id=>FORMS[id].sk).filter(Boolean).concat(S.eqg&&S.eqg.spl&&SKILLS[S.eqg.spl]?[S.eqg.spl]:[]))];

/* ---------- sound ---------- */
let ac=null,sfxG,musG,mstG,nbuf,lastHitS=0;
function audio(){
  if(!ac){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    try{ac=new AC();const m=mstG=ac.createGain();
      /* a limiter lets the game be louder on phone speakers without crackling */
      try{const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.knee.value=8;c.ratio.value=6;c.attack.value=.003;c.release.value=.18;m.connect(c);c.connect(ac.destination)}catch(e){m.connect(ac.destination)}
      sfxG=ac.createGain();sfxG.gain.value=.5;sfxG.connect(m);
      musG=ac.createGain();musG.gain.value=.55;musG.connect(m);
      audVol(true);nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }catch(e){ac=null;return null}
  }
  if(ac.state==='closed'){ac=null;return audio()}
  if(ac.state!=='running')ac.resume().catch(()=>{});
  return ac;
}
/* volumes chosen by the player (0..1): overall, effects, ambience; the gains glide to avoid clicks */
const volOf=k=>{const v=S.opt[k];return typeof v==='number'&&isFinite(v)?Math.max(0,Math.min(1,v)):k==='vg'?.8:1};
function audVol(now){if(!ac||!mstG)return;const t=ac.currentTime,set=(g,v)=>{try{if(now)g.gain.value=v;else g.gain.setTargetAtTime(v,t,.04)}catch(e){g.gain.value=v}};
  set(mstG,volOf('vg')*2.2);set(sfxG,.5*volOf('vs'));set(musG,.5*volOf('va'))}
/* recorded sounds (Kenney starter kits, MIT) layered over the synth effects */
let SMP=null,smpP=null,ambSrc=null,ambBuf=null,ambP=null;
const SMAP={coin:['coin',.55],xmas:['jxmas',.6],coins:['coins',.6],door:['door',.6],ui:['ui',.7],buy:['buy',.8],chest:['latch',.7],shot:['shot',.22],hit:['hurt',.22],crit:['slice',.5,0,1.1],weak:['brk',.5,0,1.3],miss:['tog',.35,0,.8],
  /* a short Kenney jingle (CC0) when a mode starts */
  mvil:['jvil',.45],mdef:['jdef',.5],mstory:['jstory',.5],mtd:['jtd',.45],matk:['jatk',.5],
  boss:['jboss',.6],bosskill:['edie',.6],level:['jlvl',.55],evolve:['jevo',.6],skill:['draw',.6],boom:['destroy',.5],claim:['jclaim',.5],
  fail:['jfail',.6],rare:['coin',.5,0,1.6],relic:['equip',.55],build:['build',.8],rotate:['rotate',.8],
  win:['jwin',.6],sword:['chop',.35],meteor:['fall',.6],march:['land',.55],repair:['wpn',.6],page:['page',.5]};
const b64buf=u=>Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0)).buffer;
const decA=buf=>new Promise((res,rej)=>ac.decodeAudioData(buf,res,rej));
function loadSmp(){if(smpP||!ac)return smpP;smpP=fetch('kk/sfx.json').then(r=>r.json()).then(async j=>{const o={};for(const k in j){try{o[k]=await decA(b64buf(j[k]))}catch(e){}}SMP=o}).catch(()=>{});return smpP}
let VOX=0;const SMPT={};
function playSmp(k,vol,rate=1){const b=SMP&&SMP[k];if(!b)return false;const t=ac.currentTime;
  /* the same sound twice within 25 ms adds nothing but loudness, and past 14 voices the mix only clips */
  if(t-(SMPT[k]||-1)<.025||VOX>=14)return true;SMPT[k]=t;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);g.connect(sfxG);VOX++;
  s.onended=()=>{VOX=Math.max(0,VOX-1);try{s.disconnect();g.disconnect()}catch(e){}};s.start();return true}
/* "keep my music" (on by default): the game mixes its sound effects with Spotify or any other app instead of stopping it,
   and leaves its own ambience out so the two do not clash */
const musOn=()=>!!S.opt.mus&&!S.opt.mix;
function amb(on){
  if(!on||!musOn()||!audio()||(()=>{try{return !!CG}catch(e){return false}})()){if(ambSrc){try{ambSrc.stop()}catch(e){}ambSrc=null}return}
  if(ambSrc)return;
  if(!ambBuf){if(!ambP)ambP=fetch('kk/amb.json').then(r=>r.json()).then(j=>decA(b64buf(j.amb))).then(b=>{ambBuf=b;amb(musOn())}).catch(()=>{});return}
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=ambBuf;s.loop=true;g.gain.value=.45;s.connect(g);g.connect(musG);s.start();ambSrc=s;
}
function sfx(n){
  if(!S.opt.sfx||!audio())return;
  const t=ac.currentTime;
  const m=SMAP[n];if(!m)return;if(!SMP)loadSmp();
  if(n==='hit'){if(t-lastHitS<.04)return;lastHitS=t}
  playSmp(m[0],m[1],(m[3]||1)*(.92+Math.random()*.16));
}
let touched=false;document.addEventListener('pointerdown',()=>{touched=true},true);
function vib(ms){if(S.opt.vib&&touched)try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
function rng(seed){return()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}}
/* background: the recorded Kenney ambience loop (no generated music) */
function musicTick(){
  if(!ac)return;
  amb(musOn()&&ac.state==='running'&&!document.hidden);
}
/* the music timer stops while the game is in the background (battery) */
let mtI=setInterval(musicTick,60);document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInterval(mtI);mtI=0;try{musicTick()}catch(e){}}else if(!mtI)mtI=setInterval(musicTick,60)});

/* ---------- art ---------- */
/* the hero, monsters and companions are only shown as 3D renders; PH holds their place while those load */
function heroSVG(){return PH}
function monSVG(){return PH}
function compSVG(){return PH}

/* ---------- missions ---------- */
function newMission(exclude){
  const pool=MT.filter(m=>!exclude.includes(m.k)&&(!m.need||m.need()));
  const m=pick(pool),target=Math.max(1,m.base());
  const stars=(['bosses','zone','chests','species'].includes(m.k)?1:0)+(Math.random()<.4?1:0);
  const b=BIOMES[Math.floor((S.maxZone-1)/10)%BIOMES.length];
  return{k:m.k,target,start:m.abs?0:S.stats[m.k],stars,gold:Math.ceil(goldOf(S.maxZone)*goldMult()*rnd(6,12)),xp:Math.ceil(xpNeed(S.lvl)*0.25),
    el:Math.random()<.45?b.el:null,en:1+(Math.random()<.4?1:0)};
}
function ensureMissions(){
  if(!S.missions.length&&S.mdone===0)
    S.missions=[{k:'taps',target:30,start:S.stats.taps,stars:1,gold:20,xp:6},{k:'weak',target:2,start:S.stats.weak,stars:1,gold:30,xp:8},{k:'buys',target:3,start:S.stats.buys,stars:1,gold:40,xp:8,el:'nature',en:1}];
  while(S.missions.length<3)S.missions.push(newMission(S.missions.map(m=>m.k)));
}
const mprog=m=>m.k==='zone'?S.maxZone:m.k==='species'?disc():S.stats[m.k]-m.start;
const mdone=m=>mprog(m)>=m.target;

/* ---------- monster ---------- */
let INTRO_MON=null,M=null,weak=null,nextWeak=0,combo=0,lastTap=0,chestEl=null,nextChest=Date.now()+30000,chestQ=0;
const fx=$('fx'),scene=$('scene');
function biome(z=S.zone){return BIOMES[Math.floor((z-1)/10)%BIOMES.length]}
const AFX=[{k:'armor',n:'Blindé',c:'b',d:'coups ×0,4'},{k:'agile',n:'Agile',c:'a',d:'esquive'},{k:'regen',n:'Régénère',c:'v',d:'se soigne'},{k:'giant',n:'Géant',c:'',d:'PV et or ×3'}];
function spawn(){
  const z=S.zone,b=biome(z),boss=CH?!!CH.c.boss:isBoss(z);
  const th=CH&&CH.dg&&CH.dg.th,sp=INTRO_MON&&!CH?INTRO_MON:th&&th.mons?(boss?'dg_'+th.boss+'_b':'dg_'+pick(th.mons)):boss?b.boss[z%10===5?0:1]:pick(b.mons);
  /* the strength step stays every 100 zones (the two regions of 1.11 did not make the monsters weaker) */
  const tier=Math.floor((z-1)/100);
  const rare=!boss&&z>=3&&Math.random()<.025;
  const af=CH&&CH.c.af?CH.c.af:boss?(z>=25?pick(AFX.filter(a=>a.k!=='giant')).k:null):!rare&&z>=6&&Math.random()<.28?pick(AFX).k:null;
  const h0=hpOf(z)*(af==='giant'?3:1)*(rare?2:1)*(CH&&CH.c.hpM||1);
  const ad=Math.max(1,adaptT(boss)*idlePow()*(af==='giant'?2:1)/h0),hp=Math.ceil(h0*ad);
  M={sp,hp,max:hp,boss,rare,af,ad,t:boss?(CH?CH.c.T:bossTime()):0,dead:false};
  const col=SPEC[sp].col;
  const el=$('mon');
  spawnArt();
  el.style.width=boss?'52%':af==='giant'?'54%':'';
  el.style.maxWidth=boss||af==='giant'?'250px':'';
  el.className='in'+(rare?' rare':'');
  $('mname').textContent=SPEC[sp].n+(tier?' '+'+'.repeat(Math.min(tier,3)):'');
  const tg=[];
  if(boss)tg.push(['BOSS','']);
  if(rare)tg.push(['Doré · or ×12','g']);
  if(af){const a=AFX.find(x=>x.k===af);tg.push([a.n+' · '+a.d,a.c])}
  if(ad>=1.5)tg.push(['Adapté à ta force','']);
  if(!S.best[sp])tg.push(['Nouveau !','g']);
  $('tags').innerHTML='';
  tg.forEach(([t,c])=>{const s=document.createElement('span');s.textContent=t;if(c)s.className=c;$('tags').append(s)});
  $('btimer').style.display=boss?'block':'none';
  hideWeak();nextWeak=Date.now()+rnd(900,2500);
  if(boss){sfx('boss');vib(40)}
  if(rare)sfx('rare');
  drawHp();
  if(S.judge>0&&!boss){S.judge--;setTimeout(()=>{if(M&&!M.dead){const [x,y]=monCenter();floatText('Jugement !',x,y,'weak');hit(M.hp,false)}},260)}
}
function spawnArt(){
  const el=$('mon'),sp=M.sp,S2=SPEC[sp],k='ad_'+S2.sk;
  if(SPR&&SPR[k]){
    const f=[S2.tint==='none'?'':S2.tint];
    if(M.rare)f.push('sepia(1) saturate(4) hue-rotate(5deg) brightness(1.15) drop-shadow(0 0 10px #ffc93c)');
    if(M.af==='armor')f.push('drop-shadow(0 0 0 #5b6f86) drop-shadow(0 0 4px #9fb3c8)');
    if(M.af==='regen')f.push('drop-shadow(0 0 6px #2fbf71)');
    if(M.boss)f.push('drop-shadow(0 0 14px #ff4d6d)');
    el.innerHTML=`<div style="width:100%;height:100%;transform:scale(${S2.scl});transform-origin:50% 100%"><canvas class="skc" width="${SPR[k].fw}" height="${SPR[k].fh}" style="filter:${f.join(' ')||'none'}"></canvas></div>`;
    M.cv=el.querySelector('canvas');M.sk=k;M.fr=-1;
  }else{el.innerHTML=monSVG(sp,S2.col,{boss:M.boss,gold:M.rare,armor:M.af==='armor',out:M.af==='armor'?'#3d4a5c':M.af==='regen'?'#1c7a45':null});M.cv=null}
}
function monFrame(){
  if(!M||!M.cv)return;const s=SPR[M.sk],f=Math.floor(performance.now()/90)%s.n;if(f===M.fr)return;M.fr=f;
  const c=M.cv.getContext('2d');c.clearRect(0,0,s.fw,s.fh);c.drawImage(s.cv,f*s.fw,0,s.fw,s.fh,0,0,s.fw,s.fh);
}
function drawHp(){$('hpf').style.width=Math.max(0,M.hp/M.max*100)+'%';$('hpt').textContent=fmt(Math.max(0,M.hp))+' PV'}
function applyBiome(){
  const b=biome(),r=document.documentElement.style;
  r.setProperty('--sky',b.sky);r.setProperty('--far',b.far);r.setProperty('--near',b.near);r.setProperty('--ground',b.gr);r.setProperty('--sunc',b.sun);
  $('biome').textContent=b.n;
  const bi=Math.floor((S.zone-1)/10)%BIOMES.length;
  if(CH&&CH.dg&&CH.dg.pt&&PTI){scene.style.backgroundImage=`url(${PTI[PTA.indexOf(CH.dg.th)]})`;scene.classList.add('b3d');$('biome').textContent=CH.dg.th.n;return}
  if(CH&&CH.dg&&DGI){const ti=DGTH.indexOf(CH.dg.th);scene.style.backgroundImage=`url(${DGI[Math.max(0,ti)*2+(CH.c.boss?1:0)]||DGI[0]})`;scene.classList.add('b3d');$('biome').textContent=CH.dg.th.n;return}
  if(BGI&&BGI[bi]){scene.style.backgroundImage=`url(${BGI[bi]})`;scene.classList.add('b3d')}else{scene.style.backgroundImage='';scene.classList.remove('b3d')}
}
function showWeak(){
  const m=$('mon').getBoundingClientRect(),s=scene.getBoundingClientRect();
  const x=m.left-s.left+m.width*rnd(.28,.72),y=m.top-s.top+m.height*rnd(.25,.7);
  weak={x,y,until:Date.now()+1700};
  const w=$('weak');w.style.left=x+'px';w.style.top=y+'px';w.style.display='block';
}
function hideWeak(){weak=null;$('weak').style.display='none'}

/* ---------- combat ---------- */
let lastGoldF=null;const FTP=[];
function floatText(txt,x,y,cls,val){
  /* gold won in quick succession is added up in one text instead of stacking */
  if(val!==undefined&&lastGoldF&&performance.now()-lastGoldF.t<700&&lastGoldF.d.isConnected){const L=lastGoldF;L.v+=val;L.n++;L.t=performance.now();L.d.textContent='+'+fmt(L.v)+' or'+(L.n>1?' ×'+L.n:'');L.d.style.animation='none';void L.d.offsetWidth;L.d.style.animation='';clearTimeout(L.to);L.to=setTimeout(()=>L.d.remove(),820);return}
  const d=FTP.pop()||document.createElement('div');d.className='dmg '+(cls||'');d.textContent=txt;d.style.animation='';
  d.style.left=x+'px';d.style.top=y+'px';fx.appendChild(d);const to=setTimeout(()=>{d.remove();if(FTP.length<40)FTP.push(d)},820);
  if(val!==undefined)lastGoldF={d,v:val,n:1,t:performance.now(),to};
}
function toast(txt,ic){
  /* the same kind of message (for example "+5 essence Feu") is added up in the toast already shown */
  const m=/^\+(\d+) (.+)$/.exec(txt);
  if(m)for(const o of $('toasts').children){if(o._k===m[2]){o._v+=+m[1];o.lastChild.textContent='+'+o._v+' '+m[2];clearTimeout(o._to);o._to=setTimeout(()=>o.remove(),2600);return}}
  const d=document.createElement('div');d.className='toast';d.innerHTML=ic||'';d.append(txt);if(m){d._k=m[2];d._v=+m[1]}
  $('toasts').appendChild(d);d._to=setTimeout(()=>d.remove(),2600);
  while($('toasts').children.length>3)$('toasts').firstChild.remove();
}
function monCenter(){const r=$('mon').getBoundingClientRect(),s=scene.getBoundingClientRect();return[r.left-s.left+r.width/2,r.top-s.top+r.height*0.4]}
function hit(amount,fromTap,crit,wk){
  if(!M||M.dead)return;
  M.hp-=amount;
  if(fromTap){
    const [x,y]=monCenter();
    floatText((wk?'POINT FAIBLE ':crit?'CRIT ':'')+fmt(amount),x+rnd(-40,40),y+rnd(-20,20),wk?'weak':crit?'crit':'');
    const m=$('mon');m.classList.remove('ouch','in');void m.offsetWidth;m.classList.add('ouch');
  }
  if(M.hp<=0)kill();else drawHp();
}
function tap(ev){
  if(ev.target.closest('button'))return;
  audio();
  const now=Date.now();
  combo=now-lastTap<1000?combo+1:1;lastTap=now;
  if(buff('rage'))combo=Math.max(combo,comboCap());
  S.stats.taps++;dirty=true;
  $('hint').style.display='none';
  const h=$('hero');h.classList.remove('hit');void h.offsetWidth;h.classList.add('hit');if(performance.now()-heroAtkT>170)heroAtkT=performance.now();
  if(!M||M.dead)return;
  if(M.af==='agile'&&Math.random()<.3){const [x,y]=monCenter();floatText('Esquive !',x+rnd(-30,30),y,'info');sfx('miss');return}
  let wk=false;
  if(weak){const s=scene.getBoundingClientRect(),dx=ev.clientX-s.left-weak.x,dy=ev.clientY-s.top-weak.y;if(dx*dx+dy*dy<48*48){wk=true;S.stats.weak++;hideWeak();nextWeak=now+(CH&&CH.c.weakOnly?rnd(250,600):rnd(2500,5000));vib(15)}}
  const hits=buff('eclipse')?3:buff('spectre')?2:1;
  const cm=1+Math.min(combo,comboCap())/100;
  for(let i=0;i<hits;i++){
    if(!M||M.dead)break;
    const crit=wk||Math.random()<critC();
    if(crit)S.stats.crits++;
    let d=tapDmg()*cm*(crit?critD():1)*(wk?2:1)*(CH&&CH.c.tapM||1);
    if(CH&&CH.c.weakOnly&&!wk){if(i===0){const [x,y]=monCenter();floatText('Vise la cible !',x,y-20,'info')}d=0}
    if(M.af==='armor')d*=.4;
    if(M.boss)d*=P().bossDmg*(1+cBonus('r'))*(1+deckB('r'))*setB('r',1.5)*(buff('bouclier')?3:1);
    if(buff('pluie')){const g=goldOf(S.zone)*goldMult()*.06;S.gold+=g;S.stats.earned+=g}
    if(i===0)sfx(wk?'weak':crit?'crit':'hit');
    hit(d,true,crit,wk);
  }
}
scene.addEventListener('pointerdown',tap);
function kill(){
  M.dead=true;M.hp=0;drawHp();hideWeak();
  const z=S.zone;
  let g=goldOf(z)*goldMult()*(M.af==='giant'?3:1)*(M.rare?12:1)*Math.sqrt(M.ad||1);
  if(S.midas>0){g*=8;S.midas--}
  S.gold+=g;S.stats.earned+=g;S.stats.kills++;
  const [x,y]=monCenter();floatText('+'+fmt(g)+' or',x,y-30,'gold',g);
  const sp=M.sp;
  if(!S.best[sp]){S.best[sp]=0;toast('Nouvelle espèce : '+SPEC[sp].n,'');bestT=0}
  S.best[sp]++;
  if(M.rare)S.stats.rares++;
  const el=biome(z).el;
  const replay=M.boss&&!CH&&S.zone<S.maxZone,bossD=M.boss&&!replay;
  const ch=bossD||M.rare?1:Math.min(1,.05*essMult());
  if(Math.random()<ch){
    const amt=Math.max(1,Math.round((bossD?2+Math.round(Math.random()):M.rare?2:1)*(bossD||M.rare?essMult():1)));
    S.ess[el]+=amt;S.stats.essG+=amt;toast(`+${amt} essence ${EL[el].n}`,elIcon(el));
  }
  if(M.boss){S.stats.bosses++;wkBoss();sfx('bosskill');vib(60);if(bossD){seaAdd(5);bossCard(M.sp);if(Math.random()<.35)giveRelic();/* 1.47.2: the pack of every 10th zone is for a zone never reached before (after a Rebirth, only every 50th zone gives it again) */
    if((S.zone%10===0&&(S.zone>(S.stats.zpk||0)||S.zone%50===0))||Math.random()<.06+.03*rbT('cartes')){if(S.zone%10===0)S.stats.zpk=Math.max(S.stats.zpk||0,S.zone);givePack('sur le boss')};if(Math.random()<.1)giveGear('sur le boss')}}
  else sfx('coin');
  gainXp(xpOf(z)*(M.rare?5:1));
  if(CH)chKill();
  else if(M.boss||++S.kills>=KPZ){
    S.kills=M.boss?KPZ:S.kills;
    if(S.zone===S.maxZone){S.maxZone++;S.stats.zmax=Math.max(S.stats.zmax||0,S.maxZone);if(S.maxZone===PTUNLOCK)setTimeout(ptIntro,900);if(S.maxZone===REBZ&&!S.reb.n)setTimeout(()=>toast('La Renaissance est disponible (onglet Évolution) !',SOUL),600);S.kills=0;if(S.auto){S.zone++;applyBiome()}}
    else if(S.auto&&S.zone<S.maxZone){S.zone++;S.kills=0;applyBiome()}
  }
  $('mon').className='die';
  setTimeout(spawn,280);
  dirty=true;full=true;
}
function giveRelic(){
  const av=RELICS.filter(r=>rl(r.k)<10);if(!av.length)return false;
  const r=pick(av);S.relics[r.k]=rl(r.k)+1;sfx('relic');
  toast(`Relique : ${r.n} niv ${S.relics[r.k]}`,i3('rl_'+r.k,icon(r.i,'#ffd23f')));full=true;return true;
}
/* ---------- challenge zones (v1.1): 3 per day, each with a special rule ---------- */
const CHUNLOCK=15;
const CHP=[
  {k:'solo',n:'Bras seuls',d:'Tes alliés se reposent : seuls tes coups comptent.',need:10,T:60,zo:-8,noAllies:1},
  {k:'rush',n:'Course folle',d:'Bats 20 monstres en 45 secondes.',need:20,T:45,zo:-12},
  {k:'armor',n:'Mur de boucliers',d:'Tous les monstres sont blindés : tes coups font ×0,4.',need:12,T:60,zo:-6,af:'armor'},
  {k:'regen',n:'Increvables',d:'Tous les monstres se régénèrent.',need:12,T:60,zo:-6,af:'regen'},
  {k:'weak',n:'Œil de lynx',d:'Seuls les points faibles blessent les monstres, mais ils apparaissent souvent.',need:8,T:60,zo:-14,weakOnly:1},
  {k:'boss',n:'Boss enragé',d:'Un boss deux fois plus fort, et seulement 25 secondes.',need:1,T:25,zo:-4,boss:1,hpM:2},
  {k:'agile',n:'Insaisissables',d:'Tous les monstres esquivent 30 % de tes coups.',need:12,T:60,zo:-6,af:'agile'},
  {k:'giant',n:'Pays des géants',d:'Uniquement des géants : PV ×3, mais or ×3.',need:8,T:60,zo:-6,af:'giant'},
  {k:'glass',n:'Canon de verre',d:'Tes coups font ×3, mais tu n\'as que 30 secondes.',need:15,T:30,zo:-4,tapM:3}
];
let CH=null;
function ensureCh(){const d=dayKey();if(S.chd&&S.chd.day===d)return;const r=rng([...d].reduce((a,c)=>a*37+c.charCodeAt(0)|0,11)>>>0),pool=CHP.slice(),l=[];while(l.length<3){l.push(pool.splice(Math.floor(r()*pool.length),1)[0].k)}S.chd={day:d,list:l,done:{},bonus:false}}
function chZone(c){let z=Math.max(1,S.maxZone+c.zo);if(c.boss)z=Math.max(5,Math.floor(z/5)*5);else if(isBoss(z))z=Math.max(1,z-1);return z}
function chReward(c){const z=chZone(c);return{stars:3+Math.floor(z/25),gold:Math.round(goldOf(z)*goldMult()*40),dust:40+z*2}}
function chStart(k){
  ensureCh();if(CH||S.maxZone<CHUNLOCK||S.chd.done[k])return;const c=CHP.find(x=>x.k===k);if(!c)return;
  CH={c,z:chZone(c),prev:S.zone,prevAuto:S.auto,kills:0,t:c.T};S.auto=false;S.zone=CH.z;S.kills=0;applyBiome();spawn();
  if(c.weakOnly){hideWeak();nextWeak=Date.now()+300}
  if(S.opt.full===false){}$('chbar').classList.add('on');sfx('boss');vib(30);toast('Défi : '+c.n,'');full=true;
}
function chEnd(win){
  if(!CH)return;if(CH.dg){dgEnd(win);return}if(CH.cbg){cbEnd();return}const c=CH.c,z=CH.z;S.zone=CH.prev;S.auto=CH.prevAuto;S.kills=0;CH=null;$('chbar').classList.remove('on');applyBiome();spawn();full=true;dirty=true;
  if(!win){sfx('fail');showModal(`<h2>Défi raté</h2><p><b>${c.n}</b> : ${c.d}</p><p class="note">Renforce-toi et retente-le : tu as jusqu'à minuit.</p><button class="big" data-close>D'accord</button>`);return}
  const rw=chReward({...c,zo:z-S.maxZone});S.chd.done[c.k]=1;S.stars+=rw.stars;S.gold+=rw.gold;S.stats.earned+=rw.gold;S.dust=(S.dust||0)+rw.dust;
  let extra='';if(!S.chd.bonus&&S.chd.list.every(k=>S.chd.done[k])){S.chd.bonus=true;S.epacks=(S.epacks||0)+1;extra=`<span>${mpk(1)}Paquet épique (3 défis)</span>`}
  sfx('evolve');vib(60);giveGear('du défi');save();
  showModal(`<h2>Défi réussi !</h2><p><b>${c.n}</b></p><div class="chips" style="justify-content:center;margin:8px 0"><span>${STAR}+${rw.stars}</span><span>${COIN}+${fmt(rw.gold)}</span><span><i class="dusti" style="width:16px;height:16px;display:inline-block"></i>+${rw.dust}</span>${extra}</div><button class="big" data-close>Super !</button>`);
}

/* ---------- dungeons: 5 rooms in a row, the last one with a boss, 3 runs a day ---------- */
const DGUNLOCK=10,DGRUNS=3,DGROOMS=5;
let DGI=null,dgP=null;
function dgGet(){const d=dayKey();if(!S.dg)S.dg={lvl:1,best:0};if(S.dg.day!==d){S.dg.day=d;S.dg.runs=0}return S.dg}
function dgZone(){return Math.max(5,S.maxZone-12+2*Math.min(dgGet().lvl,10))}
function dgRoom(i,th=dgTheme(),L=dgGet().lvl){const boss=i===DGROOMS;return{k:'dg',dg:1,n:boss?`${th.n} · boss`:`${th.n} · salle ${i} / ${DGROOMS}`,d:'',need:boss?1:5+i,T:boss?35:40,zo:0,boss,hpM:(1+.12*(L-1))*(boss?1.5:1)}}
/* the dungeon rooms are rendered from KayKit Dungeon pieces: stone floor, walls, torches, banners and furniture */
function bakeDungeon(){
  if(dgP)return dgP;
  dgP=(async()=>{
    let out=await cget('dgi2');if(!out){
    await three();const T=G3.T,W=720,H=760;
    const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;
    out=[];
    for(let vv=0;vv<DGTH.length*2;vv++){const v=vv&1,th=DGTH[vv>>1];
      const sc=new T.Scene(),bg=new T.Color(v?0x1c0d14:0x120e1c);sc.background=bg;sc.fog=new T.Fog(bg,12,30);
      sc.add(new T.HemisphereLight(0x8a90c0,0x2a1a10,.55));const mn=new T.DirectionalLight(0xbfc8ff,.35);mn.position.set(4,10,6);sc.add(mn);
      const room=new T.Group();sc.add(room);const k=.5;
      const add=async(n,x,z,ry=0,s2=1,y=0)=>{const m=await model(n);m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(k*s2);room.add(m);return m};
      const size=async n=>{const m=await model(n);const b=new T.Box3().setFromObject(m);return b.getSize(new T.Vector3()).multiplyScalar(k)};
      const fs=await size('dg_floor'),fw=Math.max(.5,fs.x),fd=Math.max(.5,fs.z);
      for(let x=-14;x<=14;x+=fw)for(let z=-12;z<=8;z+=fd)await add('dg_floor',x,z);
      const ws=await size('dg_wall'),ww=Math.max(.5,ws.x);
      let i=0;for(let x=-14;x<=14;x+=ww,i++)await add(i%3===1?'dg_wall_arched':'dg_wall',x,-9);
      for(const x of [-ww*1.5,ww*1.5]){const t=await add('dg_torch_mounted',x,-8.7,0,1,1.4);const L=new T.PointLight(th.light||0xff9a40,2.2,9,1.6);L.position.set(x,1.9,-8);sc.add(L)}
      for(const x of [-5.2,5.2])for(const z of [-5,-1])await add('dg_column',x,z);
      await add(v?'dg_banner_patternA_red':'dg_banner_shield_blue',-ww*.5,-8.75);await add(v?'dg_banner_patternA_red':'dg_banner_shield_blue',ww*.5,-8.75);
      await add('dg_barrel_large',-4.3,-7.4,.4);await add('dg_box_stacked',4.2,-7.3,-.3);await add('dg_shelf_candles',-2.6,-8.6);
      await add('dg_table',3.6,-3.2,.5);await add('dg_candle_triple',-3.8,-2.6);
      if(v){const c=await add('dg_chest_gold',0,-7.6,0,1.4);const L=new T.PointLight(0xffc040,1.6,6,1.5);L.position.set(0,1.2,-6.5);sc.add(L)}
      room.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
      const cam=new T.PerspectiveCamera(38,W/H,.1,80);cam.position.set(0,3.4,9.5);cam.lookAt(0,1.4,-4);
      if(th.light){const L2=new T.PointLight(th.light,1.4,16,1.2);L2.position.set(0,3,-2);sc.add(L2)}
      R.render(sc,cam);out[vv]=R.domElement.toDataURL('image/jpeg',.86);
    }
    R.dispose();cset('dgi2',out)}
    DGI=out;return out;
  })().catch(e=>{console.error(e);dgP=null});
  return dgP;
}
async function dgStart(){
  const g=dgGet();if(CH||S.maxZone<DGUNLOCK||g.runs>=DGRUNS)return;
  toast('Préparation du donjon…','');await bakeDungeon();if(CH)return;
  g.runs++;const c=dgRoom(1),z=dgZone();
  CH={c,z,prev:S.zone,prevAuto:S.auto,kills:0,t:c.T,dg:{room:1,gold:0,stars:0,dust:0,th:dgTheme(),L:g.lvl}};S.auto=false;S.zone=z;S.kills=0;applyBiome();spawn();
  $('chbar').classList.add('on');sfx('boss');vib(30);toast('Donjon : salle 1','');full=true;dirty=true;
}
function dgRoomDone(){
  const d=CH.dg,z=CH.z;d.gold+=Math.round(goldOf(z)*goldMult()*15*d.room);d.dust+=20+5*d.room;d.stars+=d.room>=3?2:1;
  if(d.room>=DGROOMS){dgEnd(true);return}
  d.room++;CH.c=dgRoom(d.room,d.th,d.L);CH.kills=0;CH.t=CH.c.T;applyBiome();spawn();sfx('chest');vib(20);
  toast(d.room===DGROOMS?'La salle du boss !':`Salle ${d.room} / ${DGROOMS}`,'');full=true;
}
function dgEnd(win){
  if(!CH||!CH.dg)return;if(CH.dg.pt){ptEnd(win);return}const d=CH.dg,g=dgGet(),done=win?DGROOMS:d.room-1;
  S.zone=CH.prev;S.auto=CH.prevAuto;S.kills=0;CH=null;$('chbar').classList.remove('on');applyBiome();spawn();
  S.gold+=d.gold;S.stats.earned+=d.gold;S.stars+=d.stars;S.dust=(S.dust||0)+d.dust;g.best=Math.max(g.best||0,done);
  let ext='';if(win){g.lvl++;S.packs=(S.packs||0)+1;giveGear('dans le donjon');if(Math.random()<.5)giveRelic();ext=`<span>${mpk()}1</span>`;seaAdd(15)}
  sfx(win?'evolve':'fail');save();full=true;dirty=true;
  showModal(`<h2>${win?'Donjon terminé !':'Le donjon t\'a repoussé…'}</h2><p>${done} salle${done>1?'s':''} sur ${DGROOMS}${win?` · prochain donjon : niveau ${g.lvl}`:''}</p>
    <div class="chips" style="justify-content:center;margin:8px 0">${d.gold?`<span>${COIN}+${fmt(d.gold)}</span>`:''}${d.stars?`<span>${STAR}+${d.stars}</span>`:''}${d.dust?`<span>+${d.dust} poussière</span>`:''}${ext}</div>
    <p class="note">${DGRUNS-g.runs} entrée${DGRUNS-g.runs>1?'s':''} restante${DGRUNS-g.runs>1?'s':''} aujourd'hui.</p><button class="big" data-close>Continuer</button>`);
}

/* ---------- the portal to the Wild Lands: a new region with its own creatures (Quaternius models) ---------- */
const PTUNLOCK=30,PTRUNS=3;
const PTA=[
  {k:'marais',n:'Marais brumeux',mons:['rat','frog','snake'],boss:'frog',d:'Des rats, des serpents et des crapauds géants rôdent entre les saules.'},
  {k:'foret',n:'Forêt des géants',mons:['spider','wasp','rat'],boss:'spider',d:'Sous les arbres immenses, les araignées tissent leurs toiles.'},
  {k:'vallee',n:'Vallée du Tyran',mons:['raptor','wasp','snake'],boss:'trex',d:'Le territoire des raptors et de leur maître, le Tyran.'}];
let PTI=null,ptP=null;
function ptGet(){const d=dayKey();if(!S.pt)S.pt={area:0,lvl:1,best:0};if(S.pt.day!==d){S.pt.day=d;S.pt.runs=0}return S.pt}
const ptArea=()=>PTA[ptGet().area%PTA.length];
const ptZone=()=>Math.max(10,S.maxZone-8+3*Math.min(ptGet().lvl-1,10)+2*(ptGet().area%PTA.length));
/* rendered from Quaternius nature models (CC0): marsh, giant trees, palm valley, and the portal itself */
function bakePortal(){
  if(ptP)return ptP;
  ptP=(async()=>{
    let out=await cget('pti');if(!out){
    await three();const T=G3.T,W=720,H=760;
    const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;
    const SET=[{sky:0x9fb7a8,gr:0x4d6b3c,water:0x3d6f74,trees:['qn_willow_1','qn_willow_2','qn_commontree_dead_1'],small:['qn_plant_1','qn_plant_3','qn_rock_moss_1','qn_rock_moss_3','qn_treestump_moss','qn_woodlog_moss','qn_grass'],pads:1},
      {sky:0x8fd3ff,gr:0x5e8f3b,trees:['qn_commontree_1','qn_commontree_3','qn_birchtree_1'],small:['qn_bush_1','qn_bushberries_1','qn_flowers','qn_rock_1','qn_plant_2','qn_grass']},
      {sky:0xffd8a0,gr:0xc9a467,trees:['qn_palmtree_1','qn_palmtree_2','qn_commontree_dead_1'],small:['qn_rock_3','qn_rock_5','qn_plant_5','qn_grass_2']},
      {sky:0x2a1f4a,gr:0x4f7a3a,trees:['qn_commontree_1','qn_birchtree_1'],small:['qn_bush_1','qn_flowers','qn_rock_moss_1'],portal:1}];
    out=[];
    for(const [i,P] of SET.entries()){
      const sc=new T.Scene(),sky=new T.Color(P.sky);sc.background=sky;sc.fog=new T.Fog(sky,14,38);
      sc.add(new T.HemisphereLight(0xeaf4ff,0x4a4030,P.portal?.45:.75));const sun=new T.DirectionalLight(0xfff0d8,P.portal?.4:1);sun.position.set(-6,14,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20});sc.add(sun);
      const gnd=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:P.gr,roughness:1}));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;sc.add(gnd);
      if(P.water){const w=new T.Mesh(new T.CircleGeometry(4.5,40),new T.MeshStandardMaterial({color:P.water,roughness:.3}));w.rotation.x=-Math.PI/2;w.position.set(-4,.02,-7);sc.add(w)}
      const rr=rng(7+i*31),add=async(n,x,z,s2)=>{const m=await model(n);m.position.set(x,0,z);m.rotation.y=rr()*6;m.scale.setScalar(s2);m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});sc.add(m);return m};
      for(let k=0;k<22;k++){const z=-22+rr()*20,x=(rr()<.5?-1:1)*(3+rr()*12);await add(P.trees[k%P.trees.length],x,z,.55+rr()*.35)}
      for(let k=0;k<40;k++){const z=-14+rr()*16,x=(rr()*2-1)*12;if(Math.abs(x)<2.6&&z>-5)continue;await add(P.small[k%P.small.length],x,z,.5+rr()*.5)}
      if(P.pads)for(let k=0;k<7;k++)await add('qn_lilypad',-4+(rr()*2-1)*3.2,-7+(rr()*2-1)*3.2,.6);
      if(P.portal){const a=await add('hw_arch',0,-5,1);a.rotation.y=0;a.updateMatrixWorld(true);let bx=new T.Box3().setFromObject(a),sz=bx.getSize(new T.Vector3());a.scale.setScalar(3.4/Math.max(sz.x,.01));a.updateMatrixWorld(true);bx=new T.Box3().setFromObject(a);sz=bx.getSize(new T.Vector3());a.position.y-=bx.min.y;const cy=sz.y*.42;
        const disc=new T.Mesh(new T.CircleGeometry(sz.x*.3,40),new T.MeshBasicMaterial({color:0xb06bff,transparent:true,opacity:.8}));disc.position.set(0,cy,-5+(bx.max.z-bx.min.z)*.1);sc.add(disc);
        const L=new T.PointLight(0xc08bff,3,12,1.4);L.position.set(0,cy,-3.5);sc.add(L)}
      const cam=new T.PerspectiveCamera(38,W/H,.1,80);cam.position.set(0,3.4,9.5);cam.lookAt(0,1.4,-4);
      R.render(sc,cam);out[i]=R.domElement.toDataURL('image/jpeg',.86);
    }
    R.dispose();cset('pti',out)}
    PTI=out;return out;
  })().catch(e=>{console.error(e);ptP=null});
  return ptP;
}
async function ptStart(){
  const g=ptGet();if(CH||S.maxZone<PTUNLOCK||g.runs>=PTRUNS)return;
  toast('Lumi traverse le portail…','');await Promise.all([bakePortal(),bakeCreatures()]);if(CH)return;
  g.runs++;const th=ptArea(),L=g.lvl+g.area%PTA.length,c=dgRoom(1,th,L),z=ptZone();
  CH={c,z,prev:S.zone,prevAuto:S.auto,kills:0,t:c.T,dg:{room:1,gold:0,stars:0,dust:0,th,L,pt:1}};S.auto=false;S.zone=z;S.kills=0;applyBiome();spawn();
  $('chbar').classList.add('on');sfx('door');vib(30);toast(th.n+' : salle 1','');full=true;dirty=true;
}
function ptEnd(win){
  const d=CH.dg,g=ptGet(),done=win?DGROOMS:d.room-1,th=d.th;
  S.zone=CH.prev;S.auto=CH.prevAuto;S.kills=0;CH=null;$('chbar').classList.remove('on');applyBiome();spawn();
  const ess=done*2,el=biome(S.maxZone).el;S.gold+=d.gold;S.stats.earned+=d.gold;S.stars+=d.stars;S.dust=(S.dust||0)+d.dust;S.ess[el]+=ess;S.stats.essG+=ess;g.best=Math.max(g.best||0,done);
  let ext='',next='';if(win){g.area++;if(g.area%PTA.length===0){g.lvl++;S.epacks=(S.epacks||0)+1;ext=`<span>${mpk(1)}1</span>`}else{S.packs=(S.packs||0)+1;ext=`<span>${mpk()}1</span>`}giveGear('dans les Terres sauvages');seaAdd(20);
    next=g.area%PTA.length===0?`Les Terres sauvages deviennent plus dangereuses : niveau ${g.lvl}.`:`Nouvelle zone ouverte : ${ptArea().n}.`}
  sfx(win?'evolve':'fail');save();full=true;dirty=true;
  showModal(`${PTI?`<div class="plimg" style="background-image:url(${PTI[PTA.indexOf(th)]})"></div>`:''}<h2>${win?th.n+' : terminé !':'Retour au village…'}</h2><p>${done} salle${done>1?'s':''} sur ${DGROOMS}. ${next}</p>
    <div class="chips" style="justify-content:center;margin:8px 0">${d.gold?`<span>${COIN}+${fmt(d.gold)}</span>`:''}${d.stars?`<span>${STAR}+${d.stars}</span>`:''}${ess?`<span>${elIcon(el)}+${ess}</span>`:''}${ext}</div>
    <p class="note">${PTRUNS-g.runs} passage${PTRUNS-g.runs>1?'s':''} restant${PTRUNS-g.runs>1?'s':''} aujourd'hui.</p><button class="big" data-close>Continuer</button>`);
}
function ptHtml(){
  if(S.maxZone<PTUNLOCK)return `<div class="ph"><div><h2>Portail</h2><p>Un éclat de l'Étoile ouvrira un passage à la zone ${PTUNLOCK}…</p></div></div>`;
  const g=ptGet(),left=PTRUNS-g.runs,cur=g.area%PTA.length;
  return `<div class="ph"><div><h2>Portail des Terres sauvages</h2><p>Une région au-delà du portail · niveau ${g.lvl} · ${left} passage${left>1?'s':''} aujourd'hui</p></div></div>
  ${PTA.map((a,i)=>`<div class="mis ${i===cur&&left&&!CH?'done':''}" ${i>cur&&g.lvl===1?'style="opacity:.5"':''}><h3>${i<cur||g.lvl>1&&i!==cur?'✓ ':''}${a.n}</h3><p class="note" style="margin:0 0 6px">${a.d}</p>
    ${i===cur?`<div class="ft"><div class="chips"><span>Zone ${ptZone()}</span><span>5 salles et un boss</span></div>${left?`<button class="claim" data-pt ${CH?'disabled':''}>Traverser</button>`:'<span>Reviens demain</span>'}</div>`:''}</div>`).join('')}`;
}
function ptIntro(){if(S.ptIntro||S.maxZone<PTUNLOCK)return;S.ptIntro=1;dirty=true;bakePortal().then(()=>{
  helpModal(`${PTI?`<div class="plimg" style="background-image:url(${PTI[3]})"></div>`:''}<h2>Un portail s'est ouvert !</h2><p class="plx">Un éclat de l'Étoile est tombé près du village et a ouvert un passage vers les <b>Terres sauvages</b>, un monde oublié où vivent des créatures que personne n'a jamais vues : crapauds géants, araignées, raptors… et le terrible Tyran.</p>
    <p class="plx">Traverse le portail depuis le village (bouton « Portail ») ou l'onglet Missions. Chaque zone libérée ouvre la suivante.</p><button class="big" data-close>En route !</button>`);sfx('xmas')})}
/* 1.47: the group dungeon is found where the dungeon is (Missions > Donjons), not only behind the village's Aventures button */
const cdCard=()=>`<div class="cdcard"><span class="mgi">🗝️</span><div><b>Donjon en groupe</b><small>En 3D, seul ou jusqu'à 4 amis en direct, salle après salle jusqu'au Roi d'os. Ton deck de cartes sert de sorts.</small></div><button class="big" data-cdmenu>Jouer</button></div>`;
function dgHtml(){return cdCard()+dgHtml0()}
function dgHtml0(){
  if(S.maxZone<DGUNLOCK)return `<div class="ph"><div><h2>Donjon</h2><p>Débloqué à la zone ${DGUNLOCK}.</p></div></div>`;
  const g=dgGet(),left=DGRUNS-g.runs;
  return `<div class="ph"><div><h2>Donjon</h2><p>5 salles de squelettes, un boss au bout · ${left} entrée${left>1?'s':''} aujourd'hui</p></div></div>
  <div class="mis ${left&&!CH?'done':''}"><h3>${dgTheme().n} · niveau ${g.lvl}</h3><p class="note" style="margin:0 0 6px">Chaque salle franchie rapporte or, étoiles et poussière, même si tu échoues plus loin. Au bout : un paquet, un équipement et peut-être une relique.</p>
  <div class="ft"><div class="chips"><span>Zone ${dgZone()}</span><span>Record : ${g.best||0} / ${DGROOMS}</span></div>${left?`<button class="claim" data-dg ${CH?'disabled':''}>Entrer</button>`:'<span>Reviens demain</span>'}</div></div>`;
}
function chKill(){if(!CH)return;CH.kills++;if(CH.kills>=CH.c.need){if(CH.dg){if(!CH.dg.busy){CH.dg.busy=1;setTimeout(()=>{if(CH&&CH.dg){CH.dg.busy=0;dgRoomDone()}},300)}}else setTimeout(()=>chEnd(true),300)}}
function chHtml(){
  if(S.maxZone<CHUNLOCK)return `<div class="ph"><div><h2>Zones de défi</h2><p>Débloquées à la zone ${CHUNLOCK}.</p></div></div>`;
  ensureCh();
  return `<div class="ph"><div><h2>Zones de défi</h2><p>3 nouveaux défis chaque jour · réussis les 3 pour un paquet épique</p></div></div>`+S.chd.list.map(k=>{const c=CHP.find(x=>x.k===k),done=S.chd.done[k],rw=chReward(c);
    return `<div class="mis chm ${done?'':'open'}" ${done?'style="opacity:.55"':''}><h3>${c.n}</h3><p class="note" style="margin:0 0 6px">${c.d}</p>
    <div class="ft"><div class="chips"><span>Zone ${chZone(c)}</span><span>${c.need} ${c.boss?'boss':'monstres'} · ${c.T} s</span></div></div>
    <div class="ft"><div class="chips"><span>${STAR}${rw.stars}</span><span>${COIN}${fmt(rw.gold)}</span><span>+${rw.dust} poussière</span></div>${done?'<span>Réussi ✓</span>':`<button class="claim" data-ch="${k}" ${CH?'disabled':''}>Lancer</button>`}</div></div>`}).join('')+
    (S.chd.bonus?'<p class="note">Paquet épique du jour obtenu. Nouveaux défis à minuit.</p>':'');
}
function bossFail(){
  if(CH){chEnd(false);return}
  floatText('Trop lent !',scene.clientWidth/2,scene.clientHeight/2,'weak');sfx('fail');
  S.zone=Math.max(1,S.zone-1);S.kills=0;S.auto=false;applyBiome();spawn();full=true;
  toast('Renforce-toi puis retente le boss avec ›','');
}
function gainXp(n){
  S.xp+=n*(1+.1*rl('grimoire'))*(1+famB('xp'));
  let up=false;
  while(S.xp>=xpNeed(S.lvl)){S.xp-=xpNeed(S.lvl);S.lvl++;up=true}
  if(up){const r=$('hero').getBoundingClientRect(),s=scene.getBoundingClientRect();floatText('Niveau '+S.lvl+' !',r.left-s.left+r.width/2,r.top-s.top+10,'crit');sfx('level');full=true}
}
function goZone(d){
  if(CH){toast('Termine ou abandonne le défi d\'abord','');return}
  const nz=S.zone+d;if(nz<1||nz>S.maxZone)return;
  S.zone=nz;S.kills=nz<S.maxZone?KPZ:0;
  applyBiome();spawn();dirty=true;
}
$('zprev').onclick=()=>{goZone(-1);S.tutZ=1;sfx('ui')};
$('znext').onclick=()=>{goZone(1);sfx('ui')};
$('auto').onclick=()=>{if(CH)return;S.auto=!S.auto;S.tutA=(S.tutA||0)+1;if(S.auto&&S.zone<S.maxZone)goZone(S.maxZone-S.zone);dirty=true;sfx('ui')};

/* ---------- chests ---------- */
function spawnChest(){
  if(chestEl)return;
  const b=document.createElement('button');b.className='chest';b.setAttribute('aria-label','Coffre volant');
  b.innerHTML=SPR&&SPR.p_chest?`<img src="${SPR.p_chest.url||(SPR.p_chest.url=SPR.p_chest.cv.toDataURL())}" alt="">`:icon('locked-chest','#ffd23f','#6b4a0a');
  const sw=scene.clientWidth,sh=scene.clientHeight;
  b.style.left=rnd(.32,.52)*sw+'px';b.style.top=rnd(.14,.26)*sh+'px';
  b.addEventListener('pointerdown',e=>{e.stopPropagation();openChest()});
  scene.appendChild(b);chestEl=b;
  b._t=setTimeout(()=>{if(chestEl===b){b.remove();chestEl=null}},7000);
}
function openChest(){
  if(!chestEl)return;
  audio();
  const r=chestEl.getBoundingClientRect(),s=scene.getBoundingClientRect(),x=r.left-s.left+r.width/2,y=r.top-s.top;
  clearTimeout(chestEl._t);chestEl.remove();chestEl=null;
  S.stats.chests++;sfx('chest');vib(20);
  const roll=Math.random();
  if(roll<.5){const g=goldOf(S.maxZone)*goldMult()*rnd(15,30);S.gold+=g;S.stats.earned+=g;floatText('+'+fmt(g)+' or',x,y,'gold')}
  else if(roll<.72){const el=biome().el,a=Math.max(2,Math.round(2*essMult()));S.ess[el]+=a;S.stats.essG+=a;floatText(`+${a} essences`,x,y,'gold');toast(`+${a} essence ${EL[el].n}`,elIcon(el))}
  /* 1.48: stars are rarer (1 chest in 20 instead of 1 in 4), the rest is dust */
  else if(roll<.77){S.stars++;floatText('+1 étoile',x,y,'crit')}
  else if(roll<.9){const d=2+Math.floor(Math.random()*3);S.dust=(S.dust||0)+d;floatText(`+${d} poussière`,x,y,'gold')}
  else if(!giveRelic()){S.stars++;floatText('+1 étoile',x,y,'crit')}
  dirty=true;full=true;
}

/* ---------- skills ---------- */
function renderSkills(){
  $('skills').innerHTML=mySkills().map(k=>`<button class="sk" data-sk="${k}" aria-label="${SKILLS[k].n}"><i class="cd"></i>${i3('sk_'+k,icon(SKILLS[k].i,'#ffd23f','#000'))}<b></b></button>`).join('');
}
$('skills').addEventListener('pointerdown',e=>e.stopPropagation());
$('skills').addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(b)useSkill(b.dataset.sk)});
function useSkill(k){
  const sk=SKILLS[k],now=Date.now();
  if(now<(S.cds[k]||0)||!M)return;
  audio();
  S.cds[k]=now+skCd(sk)*1000;S.stats.skills++;
  if(sk.dur)buffAt(k,now+sk.dur*1000);
  const fl=$('flash');fl.style.transition='none';fl.style.opacity=.5;fl.style.background=k==='eclipse'?'#2a1f3d':k==='brasier'||k==='renaissance'?'#ff9f1c':'#fff';
  requestAnimationFrame(()=>{fl.style.transition='opacity .5s';fl.style.opacity=0});
  sfx('skill');
  const [x,y]=monCenter();
  if(k==='tourbillon'){const h=$('hero');h.classList.remove('spin');void h.offsetWidth;h.classList.add('spin');setTimeout(()=>h.classList.remove('spin'),520);if(!M.dead)hit(tapDmg()*40*(M.boss?P().bossDmg:1),true,true)}
  const SL=1+.2*((S.gear&&S.gear.spl&&S.gear.spl[k]||1)-1);
  if(k==='foudre'){if(!M.dead)hit(tapDmg()*60*SL*(M.boss?P().bossDmg:1),true,true);sfx('boom');const fl2=$('flash');fl2.style.background='#bfe8ff'}
  if(k==='gel'){buffAt('freeze',now+8000*SL);if(!M.dead)hit(tapDmg()*20*SL,true,true)}
  if(k==='meteore')meteor(()=>{if(M&&!M.dead)hit((dps()*45+tapDmg()*10)*(M.boss?P().bossDmg:1),true,true);sfx('boom')});
  if(k==='bouclier'&&M.boss){M.t+=20;floatText('+20 s',x,y,'crit')}
  if(k==='rage')combo=comboCap();
  if(k==='distorsion'){for(const o in S.cds)if(o!=='distorsion')S.cds[o]=0;buffAt('freeze',now+10000)}
  if(k==='midas'){S.midas=15;toast('Les 15 prochains monstres valent ×8 en or','')}
  if(k==='jugement'){sfx('boom');if(!M.dead){if(M.boss)hit(M.max*.25,true,true);else{S.judge=4;hit(M.hp,true,true)}}}
  if(k==='boucle')buffAt('freeze',now+20000);
  if(k==='tresors'){chestQ+=3;spawnChest()}
  /* ascension and legend skills combine the effects of the earlier ones */
  const bf=(ks,ms)=>ks.forEach(b=>buffAt(b,now+ms));
  if(k==='aube')bf(['frenesie','cri'],20000);
  if(k==='apotheose'){bf(['frenesie','cri','spectre'],25000);if(!M.dead)hit(tapDmg()*100*(M.boss?P().bossDmg:1),true,true)}
  if(k==='seisme'){combo=comboCap();bf(['rage'],15000);if(!M.dead)hit(tapDmg()*150*(M.boss?P().bossDmg:1),true,true);sfx('boom')}
  if(k==='armee')bf(['horde','cri'],20000);
  if(k==='soleil')for(let i=0;i<3;i++)setTimeout(()=>meteor(()=>{if(M&&!M.dead)hit(dps()*60*(M.boss?P().bossDmg:1),true,true);sfx('boom')}),i*250);
  if(k==='tombe')bf(['brasier','renaissance'],20000);
  if(k==='eternite'){for(const o in S.cds)if(o!=='eternite')S.cds[o]=0;buffAt('freeze',now+25000)}
  if(k==='cosmos'){bf(['boucle'],20000);buffAt('freeze',now+20000);meteor(()=>{if(M&&!M.dead)hit(dps()*40,true,true);sfx('boom')})}
  if(k==='neant')bf(['eclipse','lame'],20000);
  if(k==='hantise')bf(['eclipse','lame','spectre'],25000);
  if(k==='eldorado'){bf(['benediction'],30000);chestQ+=2;spawnChest()}
  if(k==='orpur'){S.midas=40;bf(['benediction','pluie'],30000)}
  dirty=true;full=true;
}
function shake(){if(S.opt&&(S.opt.noshake||S.opt.lowfx))return;scene.classList.remove('shake');void scene.offsetWidth;scene.classList.add('shake')}
function meteor(cb){
  const m=document.createElement('div');m.className='met'+(FIREIMG?' m3':'');if(FIREIMG)m.style.backgroundImage=`url(${FIREIMG.src})`;
  const [x,y]=monCenter();m.style.left=(x-150)+'px';m.style.top='-40px';m.style.setProperty('--dx','120px');m.style.setProperty('--dy',(y+10)+'px');
  fx.appendChild(m);setTimeout(()=>{m.remove();cb()},440);
}

/* ---------- panels ---------- */
let mult=1;
function heroRows(){
  const tn=mult||Math.max(1,maxN(TAPC.b,TAPC.r,S.tap,S.gold)),cn=Math.max(1,Math.min(25-S.crit,mult||Math.max(1,maxN(CRITC.b,CRITC.r,S.crit,S.gold))));
  const tc=costN(TAPC.b,TAPC.r,S.tap,tn),cc=costN(CRITC.b,CRITC.r,S.crit,cn);
  const nextTap=(2+S.tap)*2**Math.floor((S.tap+1)/25)*glob()*P().tap*(1+.15*rl('gant'))*(1+eqTap());
  return `<div class="row"><div class="ic">${i3('ui_tap',icon('broadsword','#e5ecf2'))}</div>
    <div class="tx"><b>Force du coup</b><span class="lv">niv ${S.tap}</span><small>Prochain : ${fmt(nextTap)} par coup${(S.tap+1)%25===0?' (×2 bonus !)':''}</small></div>
    <button class="buy" data-buy="tap" data-n="${tn}" data-c="${tc}"><span>${COIN}${fmt(tc)}</span>${tn>1?`<small>×${tn}</small>`:''}</button></div>
  <div class="row"><div class="ic">${i3('ui_crit',icon('crystal-eye','#ffd23f'))}</div>
    <div class="tx"><b>Œil critique</b><span class="lv">niv ${S.crit}</span><small>${Math.round(critC()*100)} % de chance, dégâts ×${critD()}${S.crit<25?'':' (max)'}</small></div>
    ${S.crit<25?`<button class="buy" data-buy="crit" data-n="${cn}" data-c="${cc}"><span>${COIN}${fmt(cc)}</span>${cn>1?`<small>×${cn}</small>`:''}</button>`:''}</div>
  ${Object.entries(HTR).map(([k,T])=>{const l=hTr(k),mx=l>=T.max,n=Math.max(1,Math.min(T.max-l,mult||Math.max(1,maxN(T.b,T.r,l,S.gold)))),c=costN(T.b,T.r,l,n);
    return `<div class="row"><div class="ic" style="background:${T.c}">${icon(T.i,'#fff')}</div><div class="tx"><b>${T.n}</b><span class="lv">niv ${l}${T.max<1e9?' / '+T.max:''}</span><small>${l?T.d(l):'Pas encore entraîné'}${mx?' (max)':` · prochain : ${T.d(l+1)}`}</small></div>${mx?'':`<button class="buy" data-buy="tr:${k}" data-n="${n}" data-c="${c}"><span>${COIN}${fmt(c)}</span>${n>1?`<small>×${n}</small>`:''}</button>`}</div>`}).join('')}
  <div class="row"><div class="ic" style="background:${RAR[eqW().r].c}">${weaponImg(eqW())}</div><div class="tx"><b>Arme : ${eqW().n}</b><small>Coups +${Math.round(eqTap()*100)} %. Trouve de meilleures armes en défendant le village.</small></div></div>
  <div class="row"><div class="ic" style="background:#ff5d73">${i3('ui_combo',icon('lightning-helix','#ffd23f'))}</div>
    <div class="tx"><b>Combo et points faibles</b><small>Tape vite : jusqu'à ×${(1+comboCap()/100).toFixed(1)} de dégâts. Une cible lumineuse touchée fait ×${critD()*2}.</small></div></div>`;
}
function skillRows(){
  let h=mySkills().map(k=>{const s=SKILLS[k];return `<div class="row"><div class="ic" style="background:var(--sun)">${i3('sk_'+k,icon(s.i,'#fff'))}</div><div class="tx"><b>${s.n}</b><small>${s.d} Recharge ${Math.round(skCd(s)*10)/10} s.</small></div></div>`}).join('');
  const nx=kids(curForm());
  if(nx.length)h+=`<div class="row locked"><div class="ic">${i3('ui_book',icon('spell-book','#fff'))}</div><div class="tx"><b>Prochaine capacité</b><small>${nx.map(k=>SKILLS[FORMS[k].sk].n+' ('+FORMS[k].n+')').join(', ')}</small></div></div>`;
  return h;
}
function relicHtml(){
  return RELICS.map(r=>`<div class="relic ${rl(r.k)?'':'off'}">${i3('rl_'+r.k,icon(r.i,rl(r.k)?'#ffd23f':'#cfc6b4'))}<b>${rl(r.k)}/10</b><br>${r.n}<br><span style="opacity:.7">${r.d}</span></div>`).join('');
}
function compRows(){
  return COMPS.map((c,i)=>{
    const l=S.comp[i];
    const shown=i===0||S.comp[i-1]>0||l>0;
    if(!shown)return `<div class="row locked"><div class="ic">${compImg(i,1)}</div><div class="tx"><b>???</b><small>Recrute le compagnon précédent</small></div></div>`;
    const n=mult||Math.max(1,maxN(c.c,COMPR,l,S.gold));
    const cost=costN(c.c,COMPR,l,n);
    const next=(compDps(i,l+n)-compDps(i,l))*dpsMult();
    const ms=[10,25,50,100,200].find(x=>x>l)||(Math.floor(l/100)+1)*100;
    return `<div class="row"><div class="ic">${compImg(i)}</div>
      <div class="tx"><b>${c.n}</b><span class="lv">niv ${l}</span><small>${l?fmt(compDps(i)*dpsMult())+' / s':c.d}${ms?` · ×2 au niv ${ms}`:''}</small></div>
      <button class="buy" data-buy="c${i}" data-n="${n}" data-c="${cost}"><small>${l?'+'+fmt(next)+'/s':'Recruter'}</small><span>${COIN}${fmt(cost)}</span>${n>1?`<small>×${n}</small>`:''}</button></div>`;
  }).join('');
}
/* ---------- achievements: 3 tiers each, rewards on claim ---------- */
const ACH=[
  {k:'kills',n:'Chasseur',d:'monstres vaincus',v:()=>S.stats.kills,t:[100,5000,100000]},
  {k:'bosses',n:'Tueur de boss',d:'boss vaincus',v:()=>S.stats.bosses,t:[10,200,2000]},
  {k:'taps',n:'Doigts de fer',d:'coups portés',v:()=>S.stats.taps,t:[1000,50000,1000000]},
  {k:'zone',n:'Explorateur',d:'zone la plus loin',v:()=>S.stats.zmax||S.maxZone,t:[25,100,250]},
  {k:'reb',n:'Phénix',d:'renaissances',v:()=>S.reb.n,t:[1,5,20]},
  {k:'def',n:'Rempart',d:'vagues repoussées',v:()=>S.stats.defwins,t:[5,25,100]},
  {k:'col',n:'Collectionneur',d:'cartes différentes',v:()=>CARDS.filter(c=>cCount(c.id)).length,t:[25,100,200]},
  {k:'packs',n:'Déballeur',d:'paquets ouverts',v:()=>S.stats.packs||0,t:[10,100,1000]},
  {k:'weak',n:'Œil de lynx',d:'points faibles touchés',v:()=>S.stats.weak,t:[50,500,5000]},
  {k:'rares',n:'Chercheur d\'or',d:'monstres dorés',v:()=>S.stats.rares,t:[5,50,300]},
  {k:'mis',n:'Aventurier dévoué',d:'missions réussies',v:()=>S.mdone,t:[10,100,500]},
  {k:'ess',n:'Alchimiste',d:'essences récoltées',v:()=>S.stats.essG,t:[100,2000,50000]},
  /* the newer modes */
  {k:'td',n:'Gardien des tours',d:'vague record aux Tours',v:()=>(S.td&&S.td.best)||0,t:[10,25,50]},
  {k:'onl',n:'Conquérant',d:'attaques en ligne gagnées',v:()=>S.stats.onlWins||0,t:[1,10,50]},
  {k:'story',n:'Libérateur',d:'étoiles du mode histoire',v:()=>Object.values((S.story&&S.story.best)||{}).reduce((a,b)=>a+(b|0),0),t:[15,60,120]},
  {k:'raid',n:'Défenseur',d:'raids repoussés',v:()=>(S.vil&&S.vil.raid&&S.vil.raid.wins)||0,t:[5,25,100]},
  {k:'build',n:'Architecte',d:'chantiers lancés',v:()=>S.stats.builds||0,t:[20,100,400]},
  {k:'rep',n:'Reconstructeur',d:'bâtiments réparés',v:()=>S.stats.reps||0,t:[1,10,50]}
];
const ACHR=[{st:5},{st:15,pk:1},{st:40,ep:1}];
function achHtml(){
  if(!S.ach)S.ach={};
  return `<div class="ph"><div><h2>Succès</h2><p>${ACH.reduce((a,x)=>a+(S.ach[x.k]||0),0)} / ${ACH.length*3} paliers</p></div></div>`+ACH.map(a=>{const c=S.ach[a.k]||0,v=a.v()||0,mx=c>=3,tg=a.t[Math.min(c,2)],ok=!mx&&v>=tg,r=ACHR[Math.min(c,2)];
    return `<div class="mis ${ok?'done':''}"><h3>${a.n} ${'★'.repeat(c)}${'☆'.repeat(3-c)}</h3><div class="bar"><i style="width:${mx?100:Math.min(100,v/tg*100)}%"></i></div>
      <div class="ft"><div class="chips">${mx?'<span>Terminé</span>':`<span>${STAR}${r.st}</span>${r.pk?`<span>${mpk()}1</span>`:''}${r.ep?`<span>${mpk(1)}1</span>`:''}`}</div>
      ${ok?`<button class="claim" data-ach="${a.k}">Récupérer</button>`:`<span>${fmt(Math.min(v,tg))} / ${fmt(tg)} ${a.d}</span>`}</div></div>`}).join('');
}
function achClaim(k){const a=ACH.find(x=>x.k===k);if(!a)return;if(!S.ach)S.ach={};const c=S.ach[k]||0;if(c>=3||(a.v()||0)<a.t[c])return;
  const r=ACHR[c];S.ach[k]=c+1;S.stars+=r.st;if(r.pk)givePack('grâce au succès');if(r.ep){S.epacks=(S.epacks||0)+1;toast('Paquet épique gagné !','')}seaAdd(10);sfx('relic');full=true;dirty=true}
/* ---------- monthly season: free pass with 30 tiers ---------- */
const SEAT=30,SEAP=100,MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
/* 1.43: each month has its theme: a featured mode whose season points count double, and a big themed reward at tier 30 */
const SEATH=[['Festival d\'hiver','❄️','def','Défense'],['Lune des loups','🐺','dg','Donjon'],['Éveil du printemps','🌱','adv','Aventure'],['Tempête d\'avril','⚡','tw','Tours'],['Floraison','🌸','adv','Aventure'],['Soleil de minuit','☀️','dg','Donjon'],['Vagues d\'été','🌊','def','Défense'],['Moisson d\'or','🌾','tw','Tours'],['Retour des héros','🛡️','dg','Donjon'],['Nuit des citrouilles','🎃','def','Défense'],['Brumes d\'automne','🍂','adv','Aventure'],['Étoiles de Noël','🎄','tw','Tours']];
const seaLeft=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth()+1,1).getDate()&&Math.ceil((new Date(d.getFullYear(),d.getMonth()+1,1)-d)/864e5)};
const seaTh=()=>SEATH[new Date().getMonth()];
const seaCtx=()=>(typeof CG!=='undefined'&&CG)?'dg':(typeof RS!=='undefined'&&RS&&RS.td)?'tw':D?'def':'adv';
const seaId=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)};
function seaGet(){if(!S.sea||S.sea.id!==seaId())S.sea={id:seaId(),pts:0,got:0};return S.sea}
function seaAdd(n){const z=seaGet(),b=Math.floor(z.pts/SEAP);try{if(seaCtx()===seaTh()[2])n*=2}catch(e){}z.pts+=n;if(Math.floor(z.pts/SEAP)>b&&b<SEAT)toast('Palier de saison atteint !','');dirty=true}
function seaRew(i){return i===SEAT?{ep:3,st:100}:i%10===0?{ep:1}:i%5===0?{pk:1}:i%2===0?{st:10}:{ess:3+Math.floor(i/3)}}
function seaRewTxt(r){return r.ep>1?`${mpk(1)} ${r.ep} paquets épiques + ${STAR} ${r.st} (grand prix ${seaTh()[1]})`:r.ep?`${mpk(1)} Paquet épique`:r.pk?`${mpk()} Paquet`:r.st?`${STAR} ${r.st}`:`${elIcon(biome(S.maxZone).el)} ${r.ess} essences`}
function seaHtml(){const z=seaGet(),tier=Math.min(SEAT,Math.floor(z.pts/SEAP)),pend=tier-z.got,nx=z.got+1;
  return `<div class="ph"><div><h2>${seaTh()[1]} ${seaTh()[0]}</h2><p>Saison de ${MOIS[new Date().getMonth()]} · palier ${tier} / ${SEAT} · ${z.pts % SEAP} / ${SEAP} points · fin dans ${seaLeft()} j</p><p class="seaf">Mode vedette : <b>${seaTh()[3]}</b> (points ×2) · Grand prix palier ${SEAT} : 3 paquets épiques + 100 ⭐${(S.seaH||[]).length?` · saisons finies : ${S.seaH.length}`:''}</p></div></div>
  <div class="mis ${pend?'done':''}"><div class="bar"><i style="width:${tier>=SEAT?100:(z.pts%SEAP)/SEAP*100}%"></i></div>
  <div class="ft"><div class="chips">${nx<=SEAT?`<span>Palier ${nx} : ${seaRewTxt(seaRew(nx))}</span>`:'<span>Saison terminée, bravo !</span>'}</div>${pend?`<button class="claim" data-sea>Récupérer (${pend})</button>`:''}</div>
  <div class="seatr">${Array.from({length:SEAT},(_,j)=>{const i=j+1,r=seaRew(i),st=i<=z.got?'got':i<=tier?'rdy':'';return `<span class="${st} ${i%10===0?'big':''}" title="Palier ${i} : ${seaRewTxt(r).replace(/<[^>]*>/g,'')}"><b>${i}</b>${r.ep?'🎁':r.pk?'🃏':r.st?'⭐':'🌿'}</span>`}).join('')}</div>
  <p class="note" style="margin:6px 0 0">Saison finie (palier ${SEAT}) : <b>+2 % de tous les dégâts pour toujours</b> par saison. Gagne des points avec les missions, les quêtes du jour, les succès, les vagues de défense, les nouveaux boss, les vagues des Tours, les étoiles du mode histoire, les attaques en ligne gagnées et les raids repoussés. Tout recommence le 1er du mois.</p></div>`}
function seaClaim(){const z=seaGet(),tier=Math.min(SEAT,Math.floor(z.pts/SEAP));while(z.got<tier){z.got++;const r=seaRew(z.got);
  if(r.ep){S.epacks=(S.epacks||0)+r.ep;if(r.st)S.stars+=r.st;if(z.got===SEAT){S.seaH=S.seaH||[];if(!S.seaH.includes(z.id))S.seaH.push(z.id)}}else if(r.pk)S.packs=(S.packs||0)+1;else if(r.st)S.stars+=r.st;else{const el=biome(S.maxZone).el;S.ess[el]+=r.ess;S.stats.essG+=r.ess}}
  toast('Récompenses de saison récupérées !','');sfx('relic');full=true;dirty=true}
/* a boss beaten for the first time always gives its own card when it is missing */
function bossCard(sp){const id='m_'+sp;if(typeof CBYID==='undefined'||!CBYID[id]||cCount(id))return;S.cards[id]=1;toast('Nouvelle carte : '+CBYID[id].n,'');full=true}
function misRows(){
  ensureMissions();
  const cd=Math.max(0,Math.ceil((S.lastReroll+60000-Date.now())/1000));
  return S.missions.map((m,i)=>{
    const T=MT.find(x=>x.k===m.k),p=Math.min(mprog(m),m.target),d=mdone(m);
    return `<div class="mis ${d?'done':''}"><h3>${T.t(m.target)}</h3>
      <div class="bar"><i style="width:${p/m.target*100}%"></i></div>
      <div class="ft"><div class="chips"><span>${STAR}${m.stars}</span><span>${COIN}${fmt(m.gold)}</span>${m.el?`<span>${elIcon(m.el)}${m.en}</span>`:''}<span>+${fmt(m.xp)} XP</span></div>
      ${d?`<button class="claim" data-claim="${i}">Récupérer</button>`:`<span>${fmt(p)} / ${fmt(m.target)}</span>`}</div>
      ${d?'':`<button class="reroll" data-reroll="${i}" ${cd?'disabled':''}>${cd?`Changer (${cd} s)`:'Changer de mission'}</button>`}</div>`;
  }).join('');
}
function reqOk(id){const f=FORMS[id];return S.lvl>=f.lvl&&S.stars>=f.stars&&Object.keys(f.ess).every(k=>S.ess[k]>=f.ess[k])}
function evoHtml(){
  const col=COLORS[S.color].c,cur=curForm(),f=FORMS[cur];
  const pas=pasText(P());
  setH($('evobox'),`<div>${heroImg(cur)}</div><div><h3>${f.n}</h3><p>Stade ${stage()} sur 6 · ${f.d}</p><ul><li>Dégâts ×${2**stage()}</li>${pas.map(x=>`<li>${x}</li>`).join('')}</ul></div>`);
  setH($('esslist'),ELK.map(k=>`<div title="${EL[k].n}">${elIcon(k)}${S.ess[k]}</div>`).join(''));
  const ks=kids(cur);
  setH($('choices'),ks.length?`<h4>${ks.length>1?'Choisis ta voie':'Prochaine évolution'}</h4>`+ks.map(k=>{
    const g=FORMS[k],sk=SKILLS[g.sk];
    const chips=[`<span class="${S.lvl>=g.lvl?'ok':'no'}">Niv ${g.lvl}</span>`,`<span class="${S.stars>=g.stars?'ok':'no'}">${STAR}${Math.min(S.stars,g.stars)}/${g.stars}</span>`]
      .concat(Object.keys(g.ess).map(e=>`<span class="${S.ess[e]>=g.ess[e]?'ok':'no'}">${elIcon(e)}${Math.min(S.ess[e],g.ess[e])}/${g.ess[e]}</span>`)).join('');
    return `<div class="choice"><div class="pv">${heroImg(k)}</div><div><h3>${g.n}</h3><p>${g.d}</p>
      <div class="pas">${['dégâts ×2'].concat(pasText(g.pas)).join(' · ')}</div>
      <p><b>Capacité : ${sk.n}.</b> ${sk.d}</p><div class="chips">${chips}</div>
      <button class="big" data-evo="${k}" ${reqOk(k)?'':'disabled'}>Évoluer</button></div></div>`;
  }).join('')+(ks.length>1?'<p class="note">Les essences viennent des monstres de chaque région, des coffres et des missions.</p>':''):`<h4>Forme ultime atteinte</h4><p class="note">Lumi est au sommet de sa voie. Tu peux en explorer une autre en recommençant (bas de page).</p>`);
  const rows=[['egg'],['lumi'],['guerrier','mage','rodeur'],['paladin','berserker','pyro','chrono','assassin','chasseur'],['champion','seigneur','phenix','temps','ombre','roidor'],['archange','titan','soleil','eternel','neant','eldorado'],['avatar','roios','liche','astre','spectre','midas'],['etoile','empereur','braises','tisseur','faucheur','tresor']];
  setH($('tree'),rows.map(r=>`<div class="tr">${r.map(k=>{
    const mine=S.path.includes(k),seen=S.seenPaths.includes(k),nx=ks.includes(k);
    return `<div class="tn ${mine?'mine':''} ${nx?'next':''}">${heroImg(k,mine||seen||nx?'':'sil')}${FORMS[k].n}</div>`}).join('')}</div>`).join(''));
  setH($('swatches'),COLORS.map((c,i)=>`<button data-col="${i}" class="${i===S.color?'on':''}" style="background:${c.c}" aria-label="Couleur ${i+1}">${S.owned.includes(i)?'':`<span class="lk">${c.req?c.lab:c.p+'★'}</span>`}</button>`).join(''));
  setH($('respec'),stage()>=2?`<h4>Recommencer la voie</h4><p class="note" style="margin-bottom:8px">Lumi redevient apprenti et peut choisir une autre voie. Les étoiles et essences dépensées ne sont pas rendues.</p><button class="big alt" data-respec ${S.stars>=10?'':'disabled'}>Recommencer (10 ★)</button>`:'');
}
function statsHtml(){
  const st=S.stats;
  setH($('stats'),[['Coups',st.taps],['Monstres vaincus',st.kills],['Boss vaincus',st.bosses],['Critiques',st.crits],['Points faibles',st.weak],['Coffres',st.chests],['Monstres dorés',st.rares],['Or gagné',st.earned],['Zone max',S.maxZone],['Missions',S.mdone]]
    .map(([a,b])=>`<div>${a}<b>${fmt(b)}</b></div>`).join(''));
}
function bestHtml(){
  return `<p class="note"><b>${disc()} / ${ALLSPEC.length} espèces · or +${disc()*2} % · dégâts +${mast()} %</b><br>Chaque squelette découvert donne +2 % d'or. Bats 25 fois une espèce (3 fois un boss) pour la maîtriser : +1 % de dégâts.</p>`+BIOMES.map((b,bi)=>{
    const list=b.mons.concat(b.boss),n=list.filter(k=>S.best[k]).length;
    return `<div class="bh">${elIcon(b.el)}<h4>${b.n}</h4><span>${n}/10 · zones ${bi*10+1} à ${bi*10+10}</span></div><div class="best">${list.map(k=>{
      const c=S.best[k]||0,sp=SPEC[k],m=c>=(sp.boss?3:25);
      return `<div class="bt ${m?'m':''} ${sp.boss?'boss':''}">${SPR&&SPR['ad_'+sp.sk]?`<img class="bimg" src="${SPR['ad_'+sp.sk].thumb}" alt="" style="filter:${c?(sp.tint==='none'?'none':sp.tint):'brightness(0) opacity(.25)'}">`:c?monSVG(k,sp.col,{boss:sp.boss}):monSVG(k,'',{sil:1})}${c?sp.n:'???'}<small>${c?fmt(c)+(c>1?' vaincus':' vaincu')+(m?' · maîtrisé':''):sp.boss?'Boss':''}</small></div>`}).join('')}</div>`;
  }).join('');
}
let tabNow='hero',bestT=0;
function setH(el,h){if(el._h!==h){el._h=h;el.innerHTML=h}}
function renderPanel(){
  if(tabNow==='hero'){setH($('gearbox'),gearHtml());setH($('fambox'),famHtml());setH($('duelbox'),dvHtml()+`<div class="ph"><div><h2>Guerre entre amis</h2><p>Attaque le village de ton ami, il attaque le tien : rendez-vous au village, bouton « Amis ».</p></div></div><button class="big" data-gowar>Aller au village</button>`);setH($('herolist'),heroRows());setH($('skilllist'),skillRows());setH($('relics'),relicHtml());statsHtml()}
  if(tabNow==='comp'){setH($('explist'),expHtml());setH($('complist'),compRows())}
  if(tabNow==='mis'){setH($('xmlist'),xmasHtml());setH($('ptlist'),ptHtml());setH($('dglist'),dgHtml());setH($('sealist'),seaHtml());setH($('achlist'),achHtml());setH($('chlist'),chHtml());setH($('dlylist'),dailyHtml());setH($('mislist'),misRows());$('misdone').textContent=S.mdone+' missions réussies'}
  if(tabNow==='evo'){evoHtml();try{setH($('affbox'),affHtml())}catch(e){}setH($('reb'),rebHtml())}
  if(tabNow==='best'&&Date.now()-bestT>3000)colRefresh();
  updateButtons();
}
function updateButtons(){document.querySelectorAll('[data-buy]').forEach(b=>{b.disabled=S.gold<+b.dataset.c});document.querySelectorAll('[data-vup]').forEach(b=>{b.disabled=(S.stone||0)<+b.dataset.c})}
let colPrev='hero';
/* clicks in the panel, and in the cards window when it has moved to its own layer */
function onPanel(f){$('panel').addEventListener('click',f);$('cflayer').addEventListener('click',f)}
function cardsLayer(on){const L=$('cflayer'),P=$('panel');if(on){if($('t-best').parentNode!==L)L.append($('cfback'),$('t-best'))}else if($('t-best').parentNode===L)P.append($('cfback'),$('t-best'))}
$('tabs').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(S.opt.full&&b.dataset.t!=='vil')setFull(false);
  if(!tabOpen(b.dataset.t)){toast('Continue l\'aventure pour débloquer cet onglet','');sfx('miss');return}
  if(b.dataset.t==='vil'){openVillage();return}
  if(b.dataset.t==='best'&&tabNow!=='best')colPrev=tabNow;
  tabNow=b.dataset.t;bestT=0;sfx('ui');document.body.classList.toggle('cardsfull',tabNow==='best');cardsLayer(tabNow==='best');
  /* the card list is built just after the opening animation, not during it */
  if(tabNow==='best'){bestT=Date.now();setTimeout(()=>{if(tabNow==='best')colRefresh()},$('bestlist').childElementCount?240:60)}
  document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x.id==='t-'+tabNow));
  $('panel').scrollTop=0;renderPanel();
};
/* ×1 / ×10 / Max: one choice shared by the hero's training and the allies */
for(const id of ['mult','mult2'])$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;mult=+b.dataset.m;document.querySelectorAll('#mult button,#mult2 button').forEach(x=>x.classList.toggle('on',+x.dataset.m===mult));renderPanel()};
onPanel(e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  audio();
  if(b.dataset.buy){
    const id=b.dataset.buy;let c,n=1,i=-1;
    if(id==='tap'){n=Math.max(1,Math.min(1000,Math.floor(+b.dataset.n)||1));c=costN(TAPC.b,TAPC.r,S.tap,n)}
    else if(id==='crit'){if(S.crit>=25)return;n=Math.max(1,Math.min(25-S.crit,Math.floor(+b.dataset.n)||1));c=costN(CRITC.b,CRITC.r,S.crit,n)}
    else if(id.startsWith('tr:')){const k=id.slice(3),T=HTR[k];if(!T)return;const l=hTr(k);if(l>=T.max)return;n=Math.max(1,Math.min(T.max-l,1000,Math.floor(+b.dataset.n)||1));c=costN(T.b,T.r,l,n)}
    else{i=+id.slice(1);if(!COMPS[i]||(i>0&&!S.comp[i-1]&&!S.comp[i]))return;n=Math.max(1,Math.min(1000,Math.floor(+b.dataset.n)||1));c=costN(COMPS[i].c,COMPR,S.comp[i],n)}
    if(!(c>0)||S.gold<c)return;
    S.gold-=c;sfx('buy');
    if(id==='tap'){S.tap+=n;S.stats.buys+=n}
    else if(id==='crit'){S.crit+=n;S.stats.buys+=n}
    else if(id.startsWith('tr:')){S.htr=S.htr||{};S.htr[id.slice(3)]=hTr(id.slice(3))+n;S.stats.buys+=n}
    else{S.comp[i]+=n;S.stats.buys+=n;renderPets()}
    full=true;
  }
  if(b.dataset.dg!==undefined){dgStart();return}
  if(b.dataset.pt!==undefined){ptStart();return}
  if(b.dataset.xm){xmOpen(+b.dataset.xm);return}
  if(b.dataset.fam){const f=FAMS.find(x=>x.k===b.dataset.fam);if(!f)return;if(!S.fams)S.fams=[];if(!S.fams.includes(f.k)){if(S.stars<f.c)return;S.stars-=f.c;S.fams.push(f.k);sfx('relic');toast(f.n+' rejoint Lumi !','')}S.fam=f.k;renderPets();full=true;dirty=true;return}
  if(b.dataset.ch){chStart(b.dataset.ch);return}
  if(b.dataset.gslot){invOpen({w:'w',o:'o',a:'a',s:'s'}[b.dataset.gslot]||'w');return}
  if(b.dataset.gowar!==undefined){openVillage();vSheet='war';vRender();return}
  if(b.dataset.dshare!==undefined){duelShare();return}
  if(b.dataset.dfight!==undefined){const v=$('dcode').value||window.__dcode||'';duelStart(b64d(v));return}
  if(b.dataset.dq!==undefined){const q=S.dly.q[+b.dataset.dq];if(q&&!q.c&&dqProg(q)>=q.n){q.c=true;const g=dqGold();S.stars+=q.st;S.gold+=g;S.stats.earned+=g;sfx('claim');toast(`+${q.st} étoiles et ${fmt(g)} or`,STAR);full=true}}
  if(b.dataset.dtour!==undefined&&S.dly&&!S.dly.tour&&S.dly.tb&&tourDone().every(x=>x)){S.dly.tour=true;S.stars+=10;S.epacks=(S.epacks||0)+1;sfx('claim');toast('Tour du jour : paquet épique et 10 étoiles !','');full=true}
  if(b.dataset.dbonus!==undefined&&dqBonusReady()){S.dly.bonus=true;S.stars+=5;seaAdd(15);givePack('pour tes quêtes du jour');full=true}
  if(b.dataset.ach){achClaim(b.dataset.ach);return}
  if(b.dataset.sea!==undefined){seaClaim();return}
  if(b.dataset.claim){
    const i=+b.dataset.claim,m=S.missions[i];if(!m||!mdone(m))return;
    S.stars+=m.stars;S.gold+=m.gold;S.mdone++;gainXp(m.xp);seaAdd(5);if(Math.random()<.07)givePack('grâce à la mission');
    if(m.el){S.ess[m.el]+=m.en;S.stats.essG+=m.en}
    S.missions.splice(i,1);
    S.missions.push(newMission(S.missions.map(x=>x.k).concat(m.k)));
    sfx('claim');full=true;
  }
  if(b.dataset.reroll){
    if(Date.now()<S.lastReroll+60000)return;
    const i=+b.dataset.reroll;S.missions[i]=newMission(S.missions.map(x=>x.k));S.lastReroll=Date.now();sfx('ui');full=true;
  }
  if(b.dataset.col){
    const i=+b.dataset.col,c=COLORS[i];
    if(!S.owned.includes(i)){if(c.req){if(!c.req()){toast('Aura spéciale : '+c.how,'');sfx('miss');return}S.owned.push(i);sfx('relic')}else{if(S.stars<c.p)return;S.stars-=c.p;S.owned.push(i);sfx('claim')}}else sfx('ui');
    S.color=i;renderHero();full=true;
  }
  if(b.dataset.evo)evolve(b.dataset.evo);
  if(b.dataset.reb!==undefined&&soulsFor()>0){const g=soulsFor();showModal(`<div class="pic rebpic">${heroImg(curForm())}</div><h2>Renaître ?</h2><p>Tu gagnes <b>${g} âmes</b>${SOUL}. Chaque âme gagnée donne pour toujours +10 % de dégâts et +5 % d'or.</p>${patience()>1.01?`<p class="note">Bonus de patience : <b>+${Math.round(100*(patience()-1))} %</b> d'âmes (partie de ${Math.floor(runH())} h).</p>`:''}<p class="note" style="text-align:left;margin:10px 0">Tu repars de la zone ${1+5*rbT('depart')+(S.reb.n+1>=3?5:0)} : or, entraînement et alliés sont remis à zéro.<br>Tu gardes ton niveau, tes évolutions, étoiles, essences, reliques, cartes, armes et ton village.</p><button class="big" data-rebok>Renaître</button><button class="big alt" data-close style="margin-top:10px">Plus tard</button>`)}
  if(b.dataset.rt){const t=RT.find(x=>x.k===b.dataset.rt),l=rbT(t.k),c=rtCost(t,l);if(l<t.max&&S.reb.souls>=c){S.reb.souls-=c;S.reb.t[t.k]=l+1;sfx('relic');toast(`${t.n} niveau ${l+1}`,SOUL);full=true}}
  if(b.dataset.respec!==undefined&&stage()>=2&&S.stars>=10){S.stars-=10;S.path=['egg','lumi'];renderHero();renderSkills();sfx('fail');full=true}
  dirty=true;
});
function evolve(k){
  const g=FORMS[k];if(!g||g.from!==curForm()||!reqOk(k))return;
  S.stars-=g.stars;for(const e in g.ess)S.ess[e]-=g.ess[e];
  S.path.push(k);if(!S.seenPaths.includes(k))S.seenPaths.push(k);
  renderHero();renderSkills();full=true;dirty=true;
  sfx('evolve');vib(80);
  const f=$('flash');f.style.background='#fff';f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>{f.style.transition='opacity 1.2s';f.style.opacity=0});
  const sk=SKILLS[g.sk],pt=pasText(g.pas);
  showModal(`<div class="pic">${heroImg(k)}</div><h2>${g.n} !</h2><p>${g.d}<br>Tous tes dégâts sont doublés.${pt.length?'<br>'+pt.join(' · '):''}${sk?`<br><br>Nouvelle capacité : <b>${sk.n}</b><br>${sk.d}`:''}</p><button class="big" data-close>En avant !</button>`);
}
function rebHtml(){
  const R=S.reb,g=soulsFor();
  if(S.maxZone<25&&!R.tot)return '';
  let h=`<h4>Renaissance</h4><div class="rebbox"><p><b>${R.souls}</b> ${SOUL} âmes à dépenser · ${R.tot} gagnées au total<br>Bonus permanent : <b>+${R.tot*10} %</b> de dégâts et <b>+${R.tot*5} %</b> d'or${R.n?` · ${R.n} renaissance${R.n>1?'s':''}`:''}</p>`;
  h+=g?`<button class="big" data-reb>Renaître (+${g} âmes)</button><p class="rebprev">Dégâts après renaissance : <b>×${((1+.1*(R.tot+g))/(1+.1*R.tot)).toFixed(2)}</b> ${rebGood()?'<span class="good">Bon moment pour renaître !</span>':'<span>Avance encore un peu pour gagner plus.</span>'}</p><p class="note">Plus tu vas loin et plus ta partie dure, plus tu gagnes d'âmes : à la zone ${S.maxZone+10} tu en aurais ${soulsAt(S.maxZone+10)}. Bonus de patience : <b>+${Math.round(100*(patience()-1))} %</b> (+10 % par heure de partie, jusqu'à +100 %).</p>`
    :`<button class="big alt" disabled>Renaître (zone ${rebNeed()})</button><p class="note">Atteins la zone ${rebNeed()} pour renaître : tu repars de zéro mais beaucoup plus fort.</p>`;
  h+='</div>';
  h+=`<div class="rebm">${REBM.map(m=>`<div class="${R.n>=m.n?'ok':''}"><b>${m.n}</b><span>${m.t}</span></div>`).join('')}</div>`;
  if(R.tot)h+=RT.map(t=>{const l=rbT(t.k),c=rtCost(t,l),mx=l>=t.max;return `<div class="row"><div class="ic" style="background:#5b3d8a">${SOUL}</div><div class="tx"><b>${t.n}</b><span class="lv">${l}/${t.max}</span><small>${t.d}</small></div>${mx?'':`<button class="buy" data-rt="${t.k}" ${R.souls>=c?'':'disabled'}><span>${SOUL}${c}</span></button>`}</div>`}).join('');
  return h;
}
function doRebirth(){
  if(CH)chEnd(false);
  const g=soulsFor();if(!g)return;
  S.reb.souls+=g;S.reb.tot+=g;S.reb.n++;S.reb.at=Date.now();
  const z=1+5*rbT('depart')+(S.reb.n>=3?5:0);S.reb.z0=z;
  Object.assign(S,{gold:0,zone:z,maxZone:z,kills:0,tap:0,crit:0,cds:{},buffs:{},midas:0,judge:0,auto:true});
  S.comp=COMPS.map(()=>0);
  S.missions=S.missions.filter(m=>m.k!=='zone');ensureMissions();
  applyBiome();spawn();renderPets();renderSkills();renderHero();save();full=true;dirty=true;
  sfx('evolve');vib(120);
  const f=$('flash');f.style.background='#d9b8ff';f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>{f.style.transition='opacity 1.6s';f.style.opacity=0});
  showModal(`<div class="pic rebpic">${heroImg(curForm())}</div><h2>Renaissance !</h2><p>+${g} âmes ${SOUL}<br>Ton héros fait désormais <b>+${S.reb.tot*10} %</b> de dégâts et gagne <b>+${S.reb.tot*5} %</b> d'or.<br><br>Dépense tes âmes dans l'onglet Évolution.</p><button class="big" data-close>Repartir à l'aventure</button>`);
}
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-rebok]'))doRebirth()});
/* guide: short tips shown once, at the moment a new feature becomes useful */
const deckFree=()=>{try{return deckIds().length<deckSlots()&&CARDS.some(c=>cCount(c.id)&&!deckIds().includes(c.id))}catch(e){return false}};
let hintT=0;
function hintShow(h,txt,tab,btn){S.hint[h]=1;hintT=Date.now();showModal(`<h2>${txt[0]}</h2><p>${txt[1]}</p>${tab?`<button class="big" data-close data-hintgo="${tab}">${btn}</button>`:''}<button class="big alt" data-close style="margin-top:8px">${tab?'Plus tard':'Super !'}</button>`);sfx('claim');return true}
function hintTick(){
  if(S.tut<99||!$('title').classList.contains('off')||$('modal').classList.contains('on')||$('vill').classList.contains('on')||(D&&!D.over)||RS||CH)return;
  const now=Date.now();if(now-hintT<20000)return;
  if(!S.hint){S.hint={slots:1,sets:{}};for(const st of SETS())if(st.ids.every(id=>cCount(id)))S.hint.sets[st.k]=1;S.hint.setsOld=Object.keys(S.hint.sets).length}
  const H=S.hint;
  if(!H.deck&&ownN()>=1&&!deckIds().length)return hintShow('deck',['Nouveau : ton deck !','Choisis jusqu\'à 5 cartes. Chacune donne un gros bonus dans son mode : les monstres rapportent plus d\'or en aventure, les armes frappent plus fort en défense, les bâtiments renforcent le village…<br><br>Dans l\'onglet Cartes, touche une carte puis « Mettre dans le deck ».'],'best','Voir mes cartes');
  if(deckSlots()>(H.slots||1)){const n=deckSlots();H.slots=n;return hintShow('slot'+n,[`Emplacement de deck n°${n} !`,`Tu as assez de cartes différentes pour mettre ${n} cartes dans ton deck. Ajoute la meilleure de ta collection.`],'best','Choisir une carte')}
  if(H.setsOld&&!H.setsMsg){H.setsMsg=1;return hintShow('setsMsg',['Tes familles complètes','Chaque famille de cartes complète donne maintenant son propre bonus permanent : +25 % d\'or pour une région de monstres, défense ×1,5 pour les armes, tours ×1,5 pour le village…'],'best','Voir')}
  for(const st of SETS())if(!H.sets[st.k]&&st.ids.every(id=>cCount(id))){H.sets[st.k]=1;return hintShow('set_'+st.k,['Famille complète : '+st.n+' !','Bonus permanent : '+SETBN[st.cat]+'.'],null)}
  if(!H.tour&&S.maxZone>=6&&tabOpen('mis')&&tabOpen('vil'))return hintShow('tour',['Nouveau : le Tour du jour','Chaque jour, fais une action dans chaque mode : bats un boss, gagne une défense, construis au village et ouvre un paquet de cartes. Tu gagnes un paquet épique et 10 étoiles.'],'mis','Voir les missions');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hintgo]');if(b){const t=document.querySelector('#tabs [data-t='+b.dataset.hintgo+']');if(t)setTimeout(()=>t.click(),50)}});
const TUT=[
  {t:'Tape sur le squelette pour l\'attaquer !',el:'#mon',ok:()=>S.stats.taps>=8},
  {t:'Chaque monstre vaincu donne de l\'or. Achète « Force du coup » pour frapper plus fort.',el:()=>tabNow==='hero'?'[data-buy=tap]':'#tabs [data-t=hero]',ok:()=>S.tap>=1},
  {t:'Une cible lumineuse apparaît parfois sur le monstre : touche-la pour faire de gros dégâts !',el:()=>weak?'#weak':null,ok:()=>S.stats.weak>=1},
  {t:'Recrute ton premier allié : il attaque tout seul, même quand tu ne joues pas.',el:()=>tabNow==='comp'?'[data-buy=c0]':'#tabs [data-t=comp]',ok:()=>S.comp[0]>=1,un:'comp'},
  {t:'Bats 10 monstres pour passer à la zone suivante. Atteins la zone 3 !',el:'.zt',ok:()=>S.maxZone>=3},
  {t:'Les missions donnent des étoiles, de l\'or et des essences. Ouvre l\'onglet Missions.',el:'#tabs [data-t=mis]',ok:()=>tabNow==='mis',un:'mis'},
  {t:'Ouvre l\'onglet Évolution : ton héros y devient plus fort.',el:'#tabs [data-t=evo]',ok:()=>tabNow==='evo',un:'evo'},
  {t:'Continue l\'aventure jusqu\'à la zone 5 pour débloquer ton village.',el:null,ok:()=>S.maxZone>=5,quiet:1},
  {t:'Ton village est débloqué ! Ouvre-le : le bouton « ? » y explique tout.',el:'#tabs [data-t=vil]',ok:()=>S.tutV,un:'vil'},
  {t:'Tu as un paquet de cartes ! Ouvre l\'Inventaire, rubrique Cartes : chaque carte donne un bonus permanent.',el:'#tabs [data-t=inv]',ok:()=>tabNow==='best'||document.body.classList.contains('invfull'),un:'best'}
];
const VER='1.0 bêta',NEWS=['Bienvenue dans la première version de Lumi et l\'Étoile ! Le jeu est encore en développement : de nouvelles choses arrivent régulièrement','1.48.2 : donjon, le nom du sort lancé s\'affiche en petit en haut de l\'écran, plus au milieu','1.48.1 : sorts du donjon plus clairs · chaque carte montre son icône et ce qu\'elle fait · un bandeau dit quel sort part et son effet · toucher un sort pas prêt explique pourquoi (énergie qui manque, recharge) · effets actifs affichés avec leur temps · bouton 📖 Sorts qui explique tout','1.48 : donjons améliorés · chaque boss a son attaque à lui (cercle d\'os, toiles de la Reine, pluie de venin, charge du Grand Loup, souffle du Dragon, séisme du Tyran) · trophées de boss (+1,5 % de vie et de dégâts chacun, étoiles et paquet la première fois) et record de temps par donjon · nouvelles salles : autel de bénédiction et embuscade avec trésor','1.47.7 : le mode infini de la défense a son bouton ∞ à côté de « Défendre » (il s\'ouvre après la vague 30)','1.47.6 : donjon en groupe, tes coéquipiers voient tes renforts (et toi les leurs)','1.47.5 : le téléphone chauffe moins (aventure dessinée 30 fois par seconde, jamais plus de 60 ailleurs, effets plus légers) · un nouveau bâtiment arrive au niveau du château moins un','1.47.4 : donjon en groupe plus fluide, ton allié ne traîne plus derrière sa vraie position','1.47.3 : les pouvoirs se rechargent plus vite en fin de partie (jusqu\'à 4 à 5 secondes)','1.47.2 : les étoiles sont plus rares et ont plus de valeur (coffres volants, missions, coffre fuyard, Gardien) · plus de poussière à la place','1.47 : 4 boucles dans le combat : coup étoile en enchaînant les coups (2 s), proie à abattre (1 min), coffre fuyard à attraper (3 min), Gardien couronné et son grand trésor (10 min), avec l\'annonce de ce qui arrive · chaque zone a son fond (moment de la journée, météo, décor) · zones après 100 rééquilibrées · donjon en groupe dans Missions › Donjons et bouton « Groupe » · garder un pouvoir appuyé ne le relance plus sans fin · premier chargement plus rapide','1.46 : talents de classe (1 point tous les 10 niveaux, talent ultime de spécialité) · siège de la semaine après le raid 20, avec classement · résumé de retour (chantiers, pierre, expédition…) · ensembles d\'objets (arme + main gauche) · les boss préparent un coup spécial : contre-le avec un pouvoir · option « Aucune secousse » · date de la dernière sauvegarde du compte','1.45.1 : les paquets de cartes s\'achètent de nouveau (or ou étoiles), les cartes seules non · récupérer une récompense ne remonte plus en haut de la page · le bouton 1v1 ne cache plus de pouvoir','1.45 : 5 nouveaux entraînements (Puissance, Coup dévastateur, Concentration, Flair de l\'or, Rythme) · les objets de ta classe sont plus forts (arme ×2, signature de ta spécialité ×3) · les raids du village s\'arrêtent après le niveau 20 · plus de tremblement d\'écran en lançant un sort','1.44 : écran sans long défilement (sous-onglets Missions, Saison, Portail, Donjon, Événements, Succès) · Inventaire unifié avec tes decks en direct et 3 préréglages en 1 clic','Saison complète : modificateur du mois, 5 objectifs, Passe Étoile gratuit, Héritage +2 % par saison finie · Synthèse d\'éclats (os → éclats → poussière) · 2 nouvelles régions : Toundra boréale et Repaire du dragon','Nouveau : tous tes bonus comptent vraiment (les monstres ne grandissent plus avec tes dégâts) · 📊 Détail des dégâts sous les statistiques · un pouvoir ne raccourcit plus jamais un autre','Inventaire dans la barre : tes cartes y sont rangées · plus d\'achat de carte, la poussière améliore celles que tu as · les mythiques montent enfin de niveau (+25 % de tous les dégâts par niveau)','PC : Espace frappe, 1 à 6 lancent les pouvoirs (touches affichées) · saisons à thème chaque mois avec un mode vedette · « À quoi servent mes monnaies ? » dans l\'Inventaire','Aventure : tape sur les monstres, fais évoluer Lumi, recrute des alliés, explore les donjons et le portail des Terres sauvages','Village : agrandis ton île parcelle par parcelle, construis, monte tes bâtiments jusqu\'au niveau 15, relie-les par des chemins et défends-les contre les raids','Armée : compose tes troupes (chevaliers, voleuses, barbares, mages, artificiers, dragons), améliore-les au laboratoire et attaque des joueurs de ta force','Cartes : collectionne-les, construis ton deck et ton deck de combat, complète les familles','Noël : calendrier de l\'Avent et pack d\'apparences exclusif pour ceux qui jouent pendant les fêtes'];
/* the "what's new" window opens by itself only for big updates (a new first number: 2.x → 3.0); small updates are listed in the settings */
const newsHtml=()=>`<h2>Quoi de neuf ?</h2><p style="text-align:left">${NEWS.map(n=>'• '+n).join('<br>')}</p><button class="big" data-close>C'est parti !</button>`;
/* legal notice, reachable from the title screen */
function legalHtml(){return `<h2>Mentions légales</h2><div style="text-align:left;font-size:.9rem;line-height:1.45">
<p><b>Éditeur</b><br>Lumi et l'Étoile est un jeu amateur, gratuit et non commercial, réalisé par un particulier avec l'aide de Claude (Anthropic). Contact : par le dépôt GitHub du jeu (onglet « Issues »).</p>
<p><b>Hébergement</b><br>GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. Le mode en ligne (facultatif) utilise Supabase, Inc.</p>
<p><b>Données personnelles</b><br>Ta partie est enregistrée sur ton appareil. Si tu crées un compte : ton pseudo, ton village et ta progression sont envoyés au serveur du jeu ; avec Google, seuls ton adresse e-mail et ton identifiant servent à retrouver ta partie. Pas de publicité, pas d'achat, pas de pistage. Tu peux demander la suppression de tes données par le dépôt GitHub. <a href="privacy.html" target="_blank" rel="noopener">Politique de confidentialité</a></p>
<p><b>Contenus</b><br>Modèles 3D : KayKit (Kay Lousberg), Quaternius et Kenney, sous licence CC0. Sons : Kenney (CC0 et MIT). Moteur 3D : three.js (licence MIT). Polices : Luckiest Guy et Baloo 2 (SIL Open Font License). Le code et l'histoire du jeu appartiennent à leur auteur.</p>
</div><button class="big" data-close>Fermer</button>`}
/* screen orientation: landscape is handier to manage the village. Android can lock it (in full screen); on iPhone the player just turns the phone, the layout follows */
async function setOrient(land){S.opt.land=!!land;save();
  if(land){try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){toast('Tourne ton téléphone : le jeu s\'adapte au mode paysage','')}}
  else{try{screen.orientation.unlock()}catch(e){}try{if(document.fullscreenElement)await document.exitFullscreen()}catch(e){}}
  orientBtn()}
/* "install on my phone": the site can live on the home screen like an app (full screen, own icon) */
let instEvt=null;const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEvt=e});
window.addEventListener('appinstalled',()=>{instEvt=null;instBtn();toast('Lumi est sur ton écran d\'accueil !','')});
function instBtn(){const b=$('tinst');if(b)b.style.display=isStandalone()?'none':''}
/* Google sign-in offered on the title screen, before playing: a returning player gets the saved game back at once */
function googleBtnT(){const b=$('tgoogle');if(b)b.style.display=S.google?'none':''}
document.addEventListener('click',e=>{if(e.target.closest('#tgoogle')){sfx('ui');googleLogin()}});
function installHtml(){const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),and=/Android/.test(ua);
  const I=`<div class="ibox"><h4>Sur iPhone ou iPad</h4><ol class="isteps"><li>Ouvre le site dans <b>Safari</b>.</li><li>Touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut, en bas de l'écran).</li><li>Descends et choisis <b>« Sur l'écran d'accueil »</b>.</li><li>Touche <b>Ajouter</b> : l'icône de Lumi apparaît sur ton bureau.</li></ol><p class="note" style="margin:0">Sur iPhone, l'application garde sa propre sauvegarde : avant, connecte-toi avec Google dans les Réglages du jeu (roue dentée en haut) pour retrouver ta partie dedans.</p></div>`;
  const A=`<div class="ibox"><h4>Sur Android</h4><ol class="isteps"><li>Ouvre le site dans <b>Chrome</b>.</li><li>Touche le menu <kbd>⋮</kbd> en haut à droite.</li><li>Choisis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.</li><li>Confirme : l'icône de Lumi apparaît sur ton bureau.</li></ol></div>`;
  const fold=h=>h.replace('<div class="ibox"><h4>','<details class="ibox"><summary><b>').replace('</h4>','</b></summary>').replace(/<\/div>$/,'</details>');
  return `<h2>Installer le jeu</h2><p>Mets Lumi sur l'écran d'accueil de ton téléphone : le jeu s'ouvre en plein écran comme une vraie application, et marche même sans réseau.</p>${instEvt?`<button class="big" data-instnow style="margin-bottom:12px">Installer maintenant</button>`:''}${ios?I+fold(A):and?A+fold(I):fold(A)+fold(I)}<button class="big alt" data-close>Fermer</button>`}
document.addEventListener('click',async e=>{if(e.target.closest('#tinst')){showModal(installHtml());sfx('ui')}else if(e.target.closest('[data-instnow]')&&instEvt){const ev=instEvt;instEvt=null;$('modal').classList.remove('on');try{ev.prompt();await ev.userChoice}catch(x){}}});
instBtn();googleBtnT();
setTimeout(()=>{if(S.acct)cloudSync(SYNC.ref)},1500);
/* silent updates: a game left open on the phone keeps its old version; when it comes back to the screen (and every 10 min)
   it checks the site, and if a newer version is out it saves and reloads by itself (never during a battle) */
const MYV=((document.querySelector('script[src*="jeu.js"]')||{}).src||'').split('v=')[1]||'';
/* an update never interrupts the game: it is installed only on the title screen or when the player comes back to the app,
   and never during a fight, a pack opening, an attack or an open window */
const updBusy=()=>!!(RS||CH||D||WAR||$('open').classList.contains('on')||$('modal').classList.contains('on')||$('vill').classList.contains('raid'));
let updT=0;async function updCheck(back){if(!MYV||window.claude||!/^https?:/.test(location.protocol)||Date.now()-updT<15000)return;updT=Date.now();
  try{const t=await (await fetch('index.html?u='+Date.now(),{cache:'no-store'})).text(),m=t.match(/jeu\.js\?v=([0-9a-z.]+)/i);
    if(m&&m[1]!==MYV){const onTitle=!$('title').classList.contains('off');if(!(onTitle||back)||updBusy()){updT=0;return}/* never loop: at most 2 reloads for the same new version in 10 minutes (the site's cache can lag behind), and the page is asked for fresh */
      let u={};try{u=JSON.parse(sessionStorage.getItem('ph_upd')||'{}')}catch(e){}if(u.v===m[1]&&Date.now()-u.t<600000&&u.n>=2)return;
      try{sessionStorage.setItem('ph_upd',JSON.stringify({v:m[1],t:u.v===m[1]?u.t:Date.now(),n:u.v===m[1]?(u.n||0)+1:1}))}catch(e){}
      actMark('');save();try{await cloudBackup(true)}catch(e){}location.replace(location.pathname+'?u='+Date.now())}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>updCheck(true),800);else actMark('')});setInterval(()=>updCheck(false),600000);
/* memory guard: what the player is doing is noted every 2 s; if the phone closed the page in the middle of an attack or a
   pack opening (it does that when memory runs out), the next start switches to the light mode and says why */
let PREVACT=null;try{PREVACT=JSON.parse(localStorage.getItem('ph_act')||'null')}catch(e){}
const actNow=()=>RS?'raid':$('open').classList.contains('on')?'pack':D?'def':'';
function actMark(k){try{localStorage.setItem('ph_act',JSON.stringify({k,t:Date.now()}))}catch(e){}}
window.addEventListener('pagehide',()=>actMark(''));
setInterval(()=>{if(!document.hidden)actMark(actNow())},2000);
function crashCheck(){const a=PREVACT;PREVACT=null;
  if(!a||!a.k||Date.now()-a.t>180000||!S||!S.opt)return;S.crashN=(S.crashN||0)+1;dirty=true;
  const what={raid:'une attaque',pack:"l'ouverture d'un paquet",def:'une défense'}[a.k]||'une partie';
  if(!S.opt.lite){S.opt.lite=1;applyOpt();setTimeout(()=>showModal(`<h2>Le jeu s'est fermé</h2><p>Ton téléphone a fermé le jeu pendant ${what}, sans doute faute de mémoire. Le <b>mode léger</b> est maintenant activé pour que ça ne se reproduise pas. Tu peux le retirer dans les Réglages.</p><button class="big" data-close>D'accord</button>`),1500)}}
function orientBtn(){const b=$('torient');if(b)b.textContent=S.opt.land?'Écran : paysage':'Écran : portrait'}
document.addEventListener('click',e=>{if(e.target.closest('#tlegal')){showModal(legalHtml());sfx('ui')}else if(e.target.closest('#torient')){setOrient(!S.opt.land);sfx('ui')}});
function newsCheck(){if(S.tut<99){S.seenVer=VER;return}if(S.seenVer===VER)return;const big=String(S.seenVer||'0').split('.')[0]!==VER.split('.')[0];S.seenVer=VER;dirty=true;if(!big)return;setTimeout(()=>{if($('modal').classList.contains('on'))return;showModal(newsHtml())},1400)}
document.addEventListener('click',e=>{if(e.target.closest('[data-newsopen]'))showModal(newsHtml())});
function applyOpt(){document.body.classList.toggle('bigtxt',!!S.opt.big);document.body.classList.toggle('lite',!!S.opt.lite)}
const tabOpen=t=>t==='hero'||S.tut>=99||TUT.findIndex(x=>x.un===t)<=S.tut;
function tabsLock(){document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('lk',!tabOpen(b.dataset.t)))}
let tutLast=-1;
function tutTick(){
  const b=$('tutb'),r=$('tutr'),hide=()=>{b.classList.remove('on');r.style.display='none'};
  /* 1.39: a fast player jumps over the adventure steps, not over the village and cards ones */
  if(S.tut<99&&S.maxZone>=6){const vi=TUT.findIndex(x=>x.un==='vil');if(vi>=0&&S.tut<vi){S.tut=vi;tabsLock();dirty=true}}
  if(S.tut>=99||INTRO)return hide();
  if($('modal').classList.contains('on'))return hide();
  let st=TUT[S.tut],adv=false;
  while(st&&st.ok()){S.tut++;st=TUT[S.tut];adv=true}
  if(adv){tabsLock();dirty=true;full=true;sfx('claim')}
  if(!st){S.tut=99;tabsLock();hide();toast('Tu connais l\'essentiel. Bonne aventure !','');return}
  if(!$('title').classList.contains('off')||$('modal').classList.contains('on')||$('vill').classList.contains('on')||$('open').classList.contains('on'))return hide();
  if(tutLast!==S.tut){tutLast=S.tut;b.querySelector('p').textContent=st.t}
  const sel=typeof st.el==='function'?st.el():st.el,e=sel&&document.querySelector(sel);
  const rc=e&&e.getClientRects().length?e.getBoundingClientRect():null,H=innerHeight;
  if(rc&&rc.width){r.style.display='block';r.style.left=rc.left-6+'px';r.style.top=rc.top-6+'px';r.style.width=rc.width+12+'px';r.style.height=rc.height+12+'px'}else r.style.display='none';
  b.classList.add('on');
  if(rc&&rc.width&&rc.top+rc.height/2>H*.5){b.style.top='auto';b.style.bottom=(H-rc.top+16)+'px'}
  else if(rc&&rc.width&&!st.quiet){b.style.bottom='auto';b.style.top=Math.min(H-150,rc.bottom+16)+'px'}
  else{b.style.top='auto';b.style.bottom=(H-$('panel').getBoundingClientRect().top+10)+'px'}
}
$('tutskip').onclick=()=>{S.tut=99;tabsLock();tutTick();sfx('ui');dirty=true};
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
const ADMON={wolf:{m:'q_wolf',h:.95},husky:{m:'q_husky',h:.9},fox:{m:'q_fox',h:.8},deer:{m:'q_deer',h:.98},dragon:{m:'q_dragon',h:.8,a:'Walk'}};
const DGTH=[{k:'crypte',n:'Crypte'}];
const dgTheme=()=>DGTH[(dgGet().lvl-1)%DGTH.length];
let CRS=null,crP=null;
for(const [k,d] of Object.entries(DGMON)){SPEC['dg_'+k]={n:d.n,bi:0,boss:false,sk:k,tint:'none',scl:1,col:'#8a6b4a'};SPEC['dg_'+k+'_b']={n:{spider:'Reine des araignées',frog:'Crapaud roi',trex:'Tyran des Terres sauvages'}[k]||d.n,bi:0,boss:true,sk:k,tint:k==='spider'?'hue-rotate(320deg) saturate(2)':'none',scl:k==='trex'?1.25:1.4,col:'#ff4d6d'}}
function bakeCreatures(){
  if(crP)return crP;
  crP=(async()=>{
    const ch=await cget('crs5');if(ch){CRS=await decMap(ch);crApply();return CRS}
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
    R.dispose();CRS=out;cset('crs5',encMap(out));crApply();return out;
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

/* ---------- HUD ---------- */
/* writes to the page only when the value changed: a text or style written each frame costs a style recalculation, even when it is the same */
const setT=(e,v)=>{if(e&&e._t!==v){e._t=v;e.textContent=v}},setS=(e,k,v)=>{if(e&&e['_'+k]!==v){e['_'+k]=v;e.style[k]=v}},setP=(e,k,v)=>{if(e&&e['_'+k]!==v){e['_'+k]=v;e.style.setProperty(k,v)}};
let SKB=null;
function hud(){
  const now=Date.now();
  setT($('gold'),fmt(S.gold));setT($('stars'),fmt(S.stars));
  setT($('lvl'),String(S.lvl));setS($('xpf'),'width',(S.xp/xpNeed(S.lvl)*100).toFixed(1)+'%');
  setT($('zn'),String(S.zone));
  setT($('killc'),CH?`Défi : ${CH.c.n}`:isBoss(S.zone)?'Combat de boss':(S.zone<S.maxZone?'Zone terminée':`${S.kills} / ${KPZ} monstres`));
  $('zprev').disabled=S.zone<=1;$('znext').disabled=S.zone>=S.maxZone;
  $('auto').classList.toggle('on',S.auto);$('auto').setAttribute('aria-pressed',S.auto);
  if(now-lastTap>1100&&combo&&!buff('rage'))combo=0;
  const c=$('combo');
  if(combo>=5){c.classList.add('on');const k=combo+'|'+comboCap();if(c._k!==k){c._k=k;c.textContent='Combo '+combo;const sm=document.createElement('small');sm.textContent='×'+(1+Math.min(combo,comboCap())/100).toFixed(2);c.append(sm)}}else{c.classList.remove('on');c._k=''}
  /* the skill buttons are looked up again only when the bar was redrawn */
  const bar=$('skills');if(!SKB||SKB.bar!==bar.firstElementChild||SKB.n!==bar.childElementCount)SKB={bar:bar.firstElementChild,n:bar.childElementCount,b:[...document.querySelectorAll('.sk')].map(b=>({b,k:b.dataset.sk,cd:b.querySelector('.cd'),t:b.querySelector('b')}))};
  for(const o of SKB.b){const {b,k}=o,sk=SKILLS[k];if(!sk)continue;const rem=(S.cds[k]||0)-now,act=buff(k);
    b.classList.toggle('act',act);
    setP(o.cd,'--p',rem>0&&!act?Math.min(100,rem/(skCd(sk)*1000)*100).toFixed(1)+'%':'0%');
    setT(o.t,act?Math.ceil(((S.buffs[k]||0)-now)/1000)+' s':rem>0?Math.ceil(rem/1000)+' s':sk.s);
    if(b.disabled!==rem>0)b.disabled=rem>0;
  }
  $('mon').classList.toggle('burn',buff('brasier')||buff('renaissance'));
  ensureMissions();
  ensureDaily();const ready=S.missions.filter(mdone).length+S.dly.q.filter(q=>!q.c&&dqProg(q)>=q.n).length+(dqBonusReady()?1:0)+(S.dly.tb&&!S.dly.tour&&tourDone().every(x=>x)?1:0)+(S.maxZone>=CHUNLOCK&&S.chd&&S.chd.day===dayKey()?S.chd.list.filter(k=>!S.chd.done[k]).length:S.maxZone>=CHUNLOCK?3:0);
  if(!$('dbtn')._i&&chestImg()){$('dbtn')._i=1;$('dbtn').querySelector('.dimg').style.backgroundImage=`url(${chestImg()})`}
  $('dbtn').classList.toggle('on',chestReady()&&(S.tut>=99||S.tut>=4));
  $('misbadge').style.display=ready?'block':'none';$('misbadge').textContent=ready;
  {const R=S.vil&&S.vil.raid,w=R&&R.warn&&!RS;const vb=document.querySelector('#tabs [data-t=vil]');if(vb)vb.classList.toggle('alert',!!w)}
  /* the number counts only the packs to open; a collection goal to claim or a free deck slot shows a "!" */
  {const np=(S.packs||0)+(S.epacks||0),ex=(S.colObj?COBJ.some(o=>!S.colObj[o.k]&&o.ok()):false)||deckFree();const bd=$('pkbadge');bd.style.display=np||ex?'block':'none';bd.textContent=np||'!';bd.title=np?np+' paquet'+(np>1?'s':'')+' à ouvrir':'Objectif de collection à réclamer ou place libre dans le deck'}
  $('evobadge').style.display=kids(curForm()).some(reqOk)||rebGood()?'block':'none';
  $('dmgsum').textContent='Dégâts par coup : '+fmt(tapDmg());
  $('dpssum').textContent='Ils attaquent tout seuls : '+fmt(dps())+' / s';
}

/* ---------- save ---------- */
let cloud=null,cloudBusy=false,lastCloud=0,cloudDirty=false;
function save(){if(restoring||INTRO)return;S.savedAt=Date.now();S.tmax=Math.max(S.tmax||0,Date.now());try{let o=CH?Object.assign({},S,{zone:CH.prev,auto:CH.prevAuto}):S;if(WAR)o=Object.assign({},o,{vil:WAR.saved});const str=JSON.stringify(o);localStorage.setItem(KEY,str);localStorage.setItem(KEY+'.h',seal(str))}catch(e){}cloudDirty=true}
function seal(t){let h=0x811c9dc5;t='ph-lumi-'+t;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)}
async function cloudSave(force){if(restoring||INTRO)return;
  if(!cloud||cloudBusy||!cloudDirty)return;
  if(!force&&Date.now()-lastCloud<20000)return;
  cloudBusy=true;cloudDirty=false;lastCloud=Date.now();
  try{await cloud.set({json:JSON.stringify(S),savedAt:S.savedAt})}catch(e){cloudDirty=true}
  cloudBusy=false;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();SYNC.hid=S.savedAt;cloudSave(true);try{cloudBackup(true)}catch(e){}}else{if($('title').classList.contains('off'))offline();if(S.acct&&SYNC.hid){SYNC.ok=false;cloudSync(SYNC.hid)}}});
let CLOCKBAD=false;
async function clockCheck(){
  try{const r=await fetch('index.html?horloge='+Date.now(),{method:'HEAD',cache:'no-store'}),d=Date.parse(r.headers.get('date')||'');if(!d)return;
    const off=Date.now()-d;CLOCKBAD=Math.abs(off)>15*60000;
    if(CLOCKBAD){S.savedAt=Date.now();showModal(`<h2>L'heure de ton téléphone n'est pas bonne</h2><p>Elle a ${Math.round(Math.abs(off)/60000)} minutes ${off>0?'d\'avance':'de retard'}. Mets l'heure automatique dans les réglages du téléphone, puis réessaie.</p><button class="big" data-clock>Réessayer</button>`)}}catch(e){}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-clock]')){$('modal').classList.remove('on');clockCheck()}});
function awayList(from){const now=Date.now(),L=[];if(!S.vil)return L;
  const fin=S.vil.b.filter(b=>b.bt&&b.bt<=now&&b.bt>from-1000).map(b=>`${BLD[b.t].n} niv ${b.nl||b.l+1}`).concat(AWF.splice(0));
  if(fin.length)L.push(['🏗️',fin.length>1?fin.length+' chantiers terminés':'Chantier terminé',fin.join(', ')]);
  const run=S.vil.b.filter(b=>b.bt&&b.bt>now);if(run.length)L.push(['⏳',run.length+' chantier'+(run.length>1?'s':'')+' en cours','prochain fini dans '+fmtT((Math.min(...run.map(b=>b.bt))-now)/1000)]);
  if(S.labR&&S.labR.end&&S.labR.end<=now&&S.labR.end>from-1000)L.push(['⚗️','Recherche terminée',(TRP[S.labR.k]?TRP[S.labR.k].n:'Troupe')+' niveau '+S.labR.to]);
  let st=0;for(const b of S.vil.b)if(b.t==='mine'&&b.l>0&&!b.dmg&&!b.bt)st+=Math.min(mineCap(b.l),(b.st||0)+mineRate(b.l)*Math.max(0,(now-(b.ts||now))/1000));
  if(st>=1)L.push([STONE,fmt(Math.floor(st))+' pierres à récolter','dans tes carrières']);
  if(S.exp&&S.exp.t1<=now)L.push(['🧭','Expédition rentrée','va chercher le butin dans Missions']);
  try{const n=dmgList().length;if(n)L.push(['🔥',n+' bâtiment'+(n>1?'s':'')+' abîmé'+(n>1?'s':''),'répare-les au village'])}catch(e){}
  try{if(S.shield>now)L.push(['🛡️','Bouclier actif','encore '+fmtT((S.shield-now)/1000)])}catch(e){}
  try{const z=seaLeft();if(z<=3)L.push(['🏆','La saison finit bientôt',z>1?'dans '+z+' jours':'aujourd\'hui ou demain : récupère tes paliers'])}catch(e){}
  return L}
function offline(from){
  if(CLOCKBAD||Date.now()<(S.tmax||0)-120000){S.savedAt=Date.now();return}
  const secs=Math.min(6*3600,(Date.now()-(from||S.savedAt))/1000);
  if(secs<30)return;
  const d=COMPS.reduce((s,_,i)=>s+compDps(i),0)*glob()*soulMult()*(1+.3*rbT('allies'))*P().dps*(1+.15*rl('plume'));
  const g=d>0?Math.floor(Math.min(d/hpOf(S.zone),1/(ADAPT.mon+.6))*secs*goldOf(S.zone)*goldMult()*offP()):0;
  /* 1.46 return summary: everything that moved while the game was closed, read before the village tick finishes it */
  let rs=[];try{rs=awayList(from||S.savedAt)}catch(e){}
  if(g<1&&!rs.length){S.savedAt=Date.now();return}
  if(g>0){S.gold+=g;S.stats.earned+=g}save();
  const real=(Date.now()-(from||S.savedAt))/1000,h=Math.floor(real/3600),mn=Math.floor(real%3600/60),dd=Math.floor(h/24);
  showModal(`<div class="pic">${heroImg(curForm())}</div><h2>Bon retour !</h2><p>Pendant ton absence (${dd?dd+' j '+(h%24)+' h':(h?h+' h ':'')+mn+' min'}) :</p>
  <div class="awl">${g>0?`<div class="awr"><span class="awi">${COIN}</span><b>+${fmt(g)} or</b><small>récolté par tes compagnons${secs<real-60?' (6 h max)':''}</small></div>`:''}${rs.map(r=>`<div class="awr"><span class="awi">${r[0]}</span><b>${r[1]}</b><small>${r[2]||''}</small></div>`).join('')}</div>
  <button class="big" data-close>Super !</button>`);
  full=true;
}

/* ---------- loop ---------- */
let dirty=true,full=true,last=performance.now(),saveT=0,panelT=0,vT=0,covAcc=0,hudT=0;
/* the adventure is covered by another screen (village, defense, duel, group dungeon, cards, pack): it keeps earning, but is computed
   only 4 times a second and nothing of it is drawn, so the screen in front gets the phone's power (battery, smoothness) */
const advCovered=()=>$('vill').classList.contains('on')||$('def').classList.contains('on')||$('open').classList.contains('on')||$('duel').classList.contains('on')||!!document.getElementById('cdg')||document.body.classList.contains('cardsfull');
function loop(now){
  /* 1.47.5 (phone heat): the adventure is worked out and drawn 30 times a second, not 60: its pictures have 8 steps and the fight counts real time */
  if(now-last<31){requestAnimationFrame(loop);return}
  const cov=advCovered();let raw=Math.min(1,(now-last)/1000);last=now;
  if(cov){covAcc+=raw;if(covAcc<.25){requestAnimationFrame(loop);return}raw=Math.min(2,covAcc);covAcc=0}else covAcc=0;
  /* test mode, only on the copy used for testing (the page sets PH_TEST): gold, stars and dust never run out */
  if(window.PH_TEST&&S){S.gold=Math.max(S.gold,1e300);S.stars=Math.max(S.stars,1e6);S.dust=Math.max(S.dust||0,1e6);S.stone=Math.max(S.stone||0,1e9)}
  const dt=raw*(buff('boucle')?3:1);
  const t=Date.now();
  try{
    if(M&&!M.dead){
      let d=CH&&(CH.c.noAllies||CH.c.weakOnly)?0:dps()*dt;
      if(M.boss)d*=P().bossDmg*(1+cBonus('r'))*(1+deckB('r'))*setB('r',1.5)*(buff('bouclier')?3:1);
      if(buff('brasier'))d+=M.max*(M.boss?.015:.06)*dt;
      if(buff('renaissance'))d+=M.max*(M.boss?.01:.03)*dt;
      if(M.af==='regen')d-=M.max*.03*raw;
      if(d>0)hit(d,false,false);else if(d<0){M.hp=Math.min(M.max,M.hp-d);drawHp()}
      if(M&&M.boss&&!M.dead){if(!buff('freeze'))M.t-=raw;$('btf').style.width=Math.max(0,M.t/bossTime()*100)+'%';if(M.t<=0)bossFail()}
      if(M&&!M.dead&&!weak&&t>nextWeak)showWeak();
    }
    if(t-vT>2000){vT=t;vTick();try{vUpCheck()}catch(e){}try{skinGrant()}catch(e){}try{hintTick()}catch(e){console.error(e)}try{raidCheck()}catch(e){console.error(e)}
      if(S.acct&&$('title').classList.contains('off')){onlUpload();cloudBackup();if(Date.now()-ONL.t>60000)onlRefresh(true).then(()=>{if(!$('modal').classList.contains('on')&&!RS)onlNews()})}if($('vill').classList.contains('on')){vRender();raidBtn()}}
    if(weak&&t>weak.until){hideWeak();nextWeak=t+(CH&&CH.c.weakOnly?rnd(300,700):rnd(2500,5500))}
    if(CH&&!CH.c.boss){CH.t-=raw;if(CH.t<=0)chEnd(false)}
    if(CH){const tl=Math.max(0,Math.ceil(CH.c.boss&&M?M.t:CH.t)),h=`<b>${CH.c.n}</b><span>${CH.kills} / ${CH.c.need}</span><span>${tl} s</span><button id="chquit">Abandonner</button>`;if($('chbar')._h!==h){$('chbar')._h=h;$('chbar').innerHTML=h}}
    if(!chestEl&&(chestQ>0||t>nextChest)&&S.maxZone>=2){if(chestQ>0)chestQ--;spawnChest();nextChest=t+rnd(45000,95000)/chestMult()}
    /* the adventure is not drawn while something covers it (village, defense, cards, pack): the fight goes on, only the drawing stops (battery) */
    const covered=cov;
    if(!covered){monFrame();heroFrame();petFrame(performance.now());tutTick()}
    /* the counters and buttons are refreshed 10 times a second (it was every frame) */
    if(t-hudT>95||full){hudT=t;hud()}
    panelT+=raw;
    /* the cards window is the panel itself, shown full screen: it is always kept up to date */
    if(!covered||document.body.classList.contains('cardsfull')){if(full){renderPanel();full=false;panelT=0}else if(panelT>.5){panelT=0;renderPanel()}}
    saveT+=raw;if(saveT>5){saveT=0;save();cloudSave()}
  }catch(e){console.error(e)}
  requestAnimationFrame(loop);
}

/* ---------- village & weapons ---------- */
const isWE=()=>[0,6].includes(new Date().getDay());
const RAR=[{n:'Commun',c:'#5f6b7a'},{n:'Rare',c:'#3d8bff'},{n:'Épique',c:'#9b5bff'},{n:'Légendaire',c:'#ff8a1c'}];
const WEAP=[
  {k:'fronde',n:'Fronde',i:'slingshot',r:0,dmg:1,rate:3,pat:'one',col:'#c99a6a'},
  {k:'dague',n:'Dague',i:'plain-dagger',r:0,dmg:1.3,rate:2.6,pat:'one',col:'#dfe6ee'},
  {k:'arc',n:'Arc court',i:'pocket-bow',r:0,dmg:.75,rate:3,pat:'two',col:'#c99a6a'},
  {k:'boomerang',n:'Boomerang',i:'boomerang',r:0,dmg:1.5,rate:2.2,pat:'pierce',col:'#ff8a3d'},
  {k:'arbalete',n:'Arbalète',i:'crossbow',r:1,dmg:2.6,rate:2.4,pat:'pierce',col:'#b98a5a'},
  {k:'hache',n:'Hache de guerre',i:'war-axe',r:1,dmg:3.4,rate:2,pat:'one',col:'#dfe6ee'},
  {k:'shuriken',n:'Shuriken',i:'ninja-star',r:1,dmg:1.4,rate:3,pat:'three',col:'#dfe6ee'},
  {k:'baguette',n:'Baguette de cristal',i:'crystal-wand',r:1,dmg:1.6,rate:3.4,pat:'two',col:'#7fe3ff'},
  {k:'marteau',n:'Marteau du tonnerre',i:'thor-hammer',r:2,dmg:7,rate:2,pat:'pierce',col:'#ffd23f'},
  {k:'sabre',n:'Sabre éclair',i:'lightning-saber',r:2,dmg:3.2,rate:3.2,pat:'three',col:'#7cf5ff'},
  {k:'arctonnerre',n:'Arc tonnerre',i:'lightning-bow',r:2,dmg:4,rate:3,pat:'two',col:'#ffd23f'},
  {k:'epee',n:'Épée d\'énergie',i:'energy-sword',r:2,dmg:9,rate:2,pat:'one',col:'#ff6fa8'},
  {k:'trident',n:'Trident des marées',i:'magic-trident',r:3,dmg:9,rate:2.6,pat:'three',col:'#4ec9b0'},
  {k:'zeus',n:'Épée de Zeus',i:'zeus-sword',r:3,dmg:14,rate:2.6,pat:'pierce',col:'#ffe680'},
  {k:'orbe',n:'Sceptre astral',i:'orb-wand',r:3,dmg:8,rate:3.4,pat:'three',col:'#c9b8ff'},
  {k:'torche',n:'Torche ardente',i:'flame',r:0,dmg:1.2,rate:2.8,pat:'one',col:'#ff9f1c'},
  {k:'lameos',n:'Lame d\'os',i:'broadsword',r:1,dmg:2.2,rate:2.8,pat:'one',col:'#e9e2d0'},
  {k:'hacheos',n:'Hache d\'os',i:'battle-axe',r:1,dmg:3,rate:2.2,pat:'pierce',col:'#e9e2d0'},
  {k:'batonos',n:'Bâton d\'os',i:'wizard-staff',r:2,dmg:3.5,rate:3,pat:'two',col:'#c9b8ff'},
  {k:'arbaos',n:'Arbalète d\'os',i:'crossbow',r:2,dmg:4.5,rate:2.6,pat:'pierce',col:'#e9e2d0'},
  {k:'baguetted',n:'Baguette dorée',i:'crystal-wand',r:2,dmg:3,rate:3.6,pat:'three',col:'#ffd23f'},
  {k:'berserk',n:'Hache du berserker',i:'battle-axe',r:3,dmg:12,rate:2.2,pat:'pierce',col:'#ff4d6d'},
  {k:'batonastral',n:'Bâton des étoiles',i:'wizard-staff',r:3,dmg:10,rate:3,pat:'three',col:'#c9b8ff'},
  {k:'masse',n:'Masse à crâne',i:'thor-hammer',r:2,dmg:8.5,rate:1.8,pat:'pierce',col:'#e9e2d0'},
  {k:'lanterne',n:'Lanterne des âmes',i:'flame',r:2,dmg:3.8,rate:3,pat:'two',col:'#9fe0ff'},
  /* 1.36: new weapons (KayKit Halloween bones, recoloured KayKit weapons) */
  {k:'gourdin',n:'Gourdin d\'os',i:'thor-hammer',r:0,dmg:1.6,rate:2.4,pat:'one',col:'#e9e2d0'},
  {k:'femur',n:'Fémur du géant',i:'thor-hammer',r:1,dmg:3.2,rate:2,pat:'pierce',col:'#e9e2d0'},
  {k:'dagueg',n:'Dague de givre',i:'plain-dagger',r:1,dmg:2,rate:3,pat:'two',col:'#9fe0ff'},
  {k:'arbalg',n:'Arbalète de givre',i:'crossbow',r:2,dmg:5,rate:2.6,pat:'two',col:'#9fe0ff'},
  {k:'hachel',n:'Hache de lave',i:'war-axe',r:2,dmg:6.5,rate:2,pat:'pierce',col:'#ff7a3d'},
  {k:'epeeo',n:'Épée d\'ombre',i:'energy-sword',r:3,dmg:13,rate:2.4,pat:'three',col:'#b07cff'},
  {k:'bonroi',n:'Sceptre du Roi d\'os',i:'wizard-staff',r:3,dmg:11,rate:3,pat:'pierce',col:'#ffd23f'}
];
const TAPW=[.1,.2,.4,.8];
/* 1.45 class affinity: an item made for Lumi's class works better (weapon ×2, item of the left hand ×1.5), and the signature
   weapon of the specialisation even more (×3): a mage wants a wand or a sceptre, a berserker the berserker's axe. No malus otherwise. */
const CLSW={mage:['baguette','orbe','batonos','baguetted','batonastral','lanterne','bonroi','trident','torche'],
  guerrier:['hache','marteau','epee','zeus','sabre','lameos','hacheos','berserk','masse','gourdin','femur','hachel','epeeo'],
  rodeur:['fronde','dague','arc','boomerang','arbalete','shuriken','arctonnerre','arbaos','dagueg','arbalg']};
const CLSSIG={berserker:['berserk','hache','hachel','hacheos'],paladin:['marteau','zeus','masse'],pyro:['torche','lanterne','hachel'],chrono:['orbe','batonastral','baguetted'],assassin:['dague','dagueg','shuriken','epeeo'],chasseur:['arc','arctonnerre','arbalete','arbaos','arbalg']};
const CLSO={mage:['livre','livreo'],guerrier:['rond','blason','pointes','bois','glace','lave','royal','carre','nord','ecu','blasonr','givreecu','egide'],rodeur:['parade','carquois','torcheg']};
const CLSN={mage:'mage',guerrier:'guerrier',rodeur:'rôdeur'};
const heroCls=()=>(S.path&&S.path[2])||'',heroSub=()=>(S.path&&S.path[3])||'';
function clsAffW(k){const c=heroCls();if(!c||!CLSW[c])return 1;if((CLSSIG[heroSub()]||[]).includes(k))return 3;return CLSW[c].includes(k)?2:1}
function clsAffO(k){const c=heroCls();return c&&CLSO[c]&&CLSO[c].includes(k)?1.5:1}
function clsFor(k,o){for(const c in (o?CLSO:CLSW))if((o?CLSO:CLSW)[c].includes(k))return CLSN[c];return ''}
function clsTxt(k,o){const a=o?clsAffO(k):clsAffW(k),f=clsFor(k,o);let s=a>1?` · <b class="clsok">★ ×${String(a).replace('.',',')} pour ta classe</b>`:f?` · pour ${f}`:'';try{s+=eqSetTxt(k,o)}catch(e){}return s}
/* ---------- hero equipment (v1.2): left hand, armour, spell ---------- */
const OFFH=[
  {k:'rond',n:'Bouclier rond',r:0,m:'w_Skeleton_Shield_Small_A',hp:.15,d:'PV en duel'},
  {k:'livre',n:'Grimoire',r:0,m:'wp_spellbook_closed',cd:.05,d:'capacités plus rapides'},
  {k:'parade',n:'Dague de parade',r:1,m:'wp_dagger',crit:.03,d:'chance de critique'},
  {k:'torcheg',n:'Torche',r:1,m:'dg_torch',gold:.1,d:'or gagné'},
  {k:'blason',n:'Bouclier à blason',r:1,m:'wp_shield_badge',hp:.3,d:'PV en duel'},
  {k:'livreo',n:'Grimoire ouvert',r:2,m:'wp_spellbook_open',cd:.1,d:'capacités plus rapides'},
  {k:'pointes',n:'Bouclier à pointes',r:2,m:'wp_shield_spikes_color',hp:.4,thorn:.15,d:'PV en duel, renvoie 15 % des coups'},
  {k:'carquois',n:'Carquois',r:2,m:'wp_quiver',crit:.06,d:'chance de critique'},
  {k:'potionv',n:'Fiole de vie',r:3,m:'dg_potion_green',hp:.6,gold:.1,d:'PV en duel et or'},
  {k:'egide',n:'Égide dorée',r:3,m:'wp_shield_badge',hp:.7,crit:.04,tint:[1.5,1.15,.5],d:'PV en duel et critique'},
  {k:'bois',n:'Bouclier de bois',r:0,m:'wp_shield_round_color',hp:.2,d:'PV en duel'},
  {k:'os',n:'Bouclier d\'os',r:1,m:'w_Skeleton_Shield_Small_A',hp:.25,crit:.02,tint:[1.25,1.2,1.05],d:'PV en duel et critique'},
  {k:'glace',n:'Bouclier de glace',r:2,m:'wp_shield_round_color',hp:.45,cd:.05,tint:[.6,1.1,1.6],d:'PV en duel, capacités plus rapides'},
  {k:'lave',n:'Bouclier de lave',r:3,m:'wp_shield_spikes_color',hp:.6,thorn:.25,tint:[1.6,.55,.3],d:'PV en duel, renvoie 25 % des coups'},
  {k:'royal',n:'Pavois royal',r:3,m:'wp_shield_badge',hp:.8,gold:.1,tint:[.55,.75,1.6],d:'PV en duel et or'},
  /* 1.36: KayKit Adventurers and Skeletons pieces added to the game */
  {k:'carre',n:'Bouclier carré',r:0,m:'wp_shield_square',hp:.22,d:'PV en duel'},
  {k:'nord',n:'Bouclier du Nord',r:1,m:'wp_shield_round_barbarian',hp:.32,d:'PV en duel'},
  {k:'oss',n:'Rondache d\'os',r:1,m:'w_Skeleton_Shield_Small_B',hp:.26,crit:.02,d:'PV en duel et critique'},
  {k:'ecu',n:'Écu du chevalier',r:1,m:'wp_shield_square_color',hp:.3,cd:.03,d:'PV en duel, capacités plus rapides'},
  {k:'chope',n:'Chope de taverne',r:2,m:'wp_mug_full',gold:.15,d:'or gagné'},
  {k:'blasonr',n:'Blason royal',r:2,m:'wp_shield_badge_color',hp:.45,gold:.05,d:'PV en duel et or'},
  {k:'pavos',n:'Grand pavois d\'os',r:2,m:'w_Skeleton_Shield_Large_A',hp:.5,thorn:.1,d:'PV en duel, renvoie 10 % des coups'},
  {k:'remos',n:'Rempart d\'os',r:3,m:'w_Skeleton_Shield_Large_B',hp:.75,thorn:.2,d:'PV en duel, renvoie 20 % des coups'},
  {k:'carqos',n:'Carquois d\'os',r:3,m:'w_Skeleton_Quiver',crit:.08,d:'chance de critique'},
  {k:'givreecu',n:'Écu de givre',r:3,m:'wp_shield_square_color',hp:.7,cd:.08,tint:[.6,1.1,1.7],d:'PV en duel, capacités plus rapides'}
];
const ARM=[
  {n:'Tenue de voyage',r:0,tap:0},
  {n:'Armure de cuir',r:0,tap:.08,tint:[0.78,0.45,0.16]},
  {n:'Armure de bronze',r:1,tap:.15,tint:[1.15,0.59,0.16],cape:1},
  {n:'Armure de fer',r:1,tap:.25,tint:[0.68,0.77,0.93],cape:1,helm:1},
  {n:'Armure d\'or',r:2,tap:.4,tint:[1.51,1.12,0.2],cape:1,helm:1},
  {n:'Armure de cristal',r:2,tap:.6,tint:[0.42,1.15,1.65],cape:1,helm:1},
  {n:'Armure d\'ombre',r:3,tap:.85,tint:[0.28,0.15,0.64],cape:1,helm:1},
  {n:'Armure du dragon',r:3,tap:1.2,tint:[1.51,0.16,0.15],cape:1,helm:1}
];
const SPELLS=['foudre','tourbillon','pluie','gel','benediction','bouclier','lame','horde','spectre','meteore','rage','tresors','potion','boucle','eclipse'],SPR_R={foudre:0,tourbillon:0,pluie:0,gel:1,benediction:1,bouclier:1,lame:1,horde:2,spectre:2,meteore:2,rage:2,tresors:2,potion:3,boucle:3,eclipse:3};
function gearInit(){if(!S.gear)S.gear={off:{},arm:{0:1},spl:{}};if(!S.eqg)S.eqg={off:null,arm:0,spl:null};if(!S.gear.arm[0])S.gear.arm[0]=1}
const gLv=(t,k)=>(S.gear&&S.gear[t]&&S.gear[t][k])||0;
const gearStat=st=>{const o=S.eqg&&S.eqg.off&&OFFH.find(x=>x.k===S.eqg.off);return o&&o[st]?o[st]*(1+.15*(gLv('off',o.k)-1))*clsAffO(o.k):0};
const armTap=()=>{const a=S.eqg?S.eqg.arm||0:0;return ARM[a]?ARM[a].tap*(1+.1*(gLv('arm',a)-1)):0};
const heroKey=()=>curForm()+'|'+((S.def&&S.def.eq)||'')+'|'+((S.eqg&&S.eqg.off)||'')+'|'+((S.eqg&&S.eqg.arm)||0)+'|'+((S.eqg&&S.eqg.h)||'')+((S.eqg&&S.eqg.c)||'')+((S.eqg&&S.eqg.g)||'');
function offImg(o){return `<span class="gi3">${i3('off_'+o.k,icon('round-shield','#cfd6de'))}</span>`}
function gearHtml(){
  gearInit();const W=eqW(),o=S.eqg.off&&OFFH.find(x=>x.k===S.eqg.off),A=ARM[S.eqg.arm||0],sp=S.eqg.spl;
  const slot=(k,lab,img,name,sub)=>`<button class="gslot" data-gslot="${k}"><span class="gimg">${img}</span><b>${lab}</b><span>${name}</span><small>${sub}</small></button>`;
  return `<div class="ph"><div><h2>Équipement</h2><p>Ce que porte Lumi se voit sur lui, en aventure comme en raid.</p></div></div><div class="gslots">
  ${slot('w','Arme',weaponImg(W),W.n,`Coups +${Math.round(eqTap()*100)} %`)}
  ${slot('o','Main gauche',o?offImg(o):'<span class="gnone">—</span>',o?o.n:'Rien',o?`+${Math.round(((o.hp||o.cd||o.crit||o.gold)||0)*(1+.15*(gLv('off',o.k)-1))*100)} % ${o.d}`:'Gagne-en sur les boss')}
  ${slot('a','Armure',`<span class="garm" style="background:${A.tint?`rgb(${A.tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span>`,A.n,`Coups +${Math.round(armTap()*100)} %`)}
  ${slot('s','Sort',sp?i3('sk_'+sp,icon(SKILLS[sp].i,'#fff')):'<span class="gnone">—</span>',sp?SKILLS[sp].n:'Aucun',sp?'Bouton de capacité en plus':'Équipe un parchemin')}
  </div><p class="note">Les boss, les défis et les raids donnent parfois de l'équipement. Les doublons le font monter de niveau.</p>`;
}
/* ---------- inventory: weapons, shields (left hand), spells and armours, shown like the cards ---------- */
let invT='w',invQ='',invSort='p',invOwn=false;
const offVal=o=>((o.hp||o.cd||o.crit||o.gold)||0)*(1+.15*(Math.max(1,gLv('off',o.k))-1))*clsAffO(o.k);
function invItems(){gearInit();pcInit();
  if('hcg'.includes(invT)&&invT.length===1){const s=invT;return [{k:'',n:'Rien',r:0,l:1,v:0,vd:PCS[s].sd,on:!S.eqg[s],img:'<span class="gnone">—</span>',eq:s+':',sub:'Aucun '+PCS[s].n.toLowerCase()}].concat(PCS[s].list.map(it=>{const l=pcLv(s,it.k);return {k:it.k,n:it.n,r:it.r,l,v:l?pcVal(s,it,l):0,vd:PCS[s].sd,on:S.eqg[s]===it.k,img:pcImg(s,it.k,!l),eq:s+':'+it.k,sub:`+${Math.round(pcVal(s,it,l)*100)} % ${PCS[s].sd}`}}))}
  if(invT==='r')return RELICS.map(o=>({k:o.k,n:o.n,r:Math.min(3,Math.floor(rl(o.k)/4)),l:rl(o.k),on:false,rel:1,img:icon(o.i,'#ffd23f'),eq:'r:'+o.k,sub:o.d+(rl(o.k)>1?` (×${rl(o.k)})`:'')+' · toujours active'}));
  if(invT==='w')return WEAP.map(w=>({k:w.k,n:w.n,r:w.r,l:wLvl(w.k),v:wLvl(w.k)?wDmg(w):0,on:S.def.eq===w.k,img:weaponImg(w,!wLvl(w.k)),eq:'w:'+w.k,sub:`Défense ×${w.dmg} · ${PATN[w.pat]}${clsTxt(w.k)}`}));
  if(invT==='o')return OFFH.map(o=>({k:o.k,n:o.n,r:o.r,l:gLv('off',o.k),v:gLv('off',o.k)?offVal(o):0,vd:o.d,on:S.eqg.off===o.k,img:offImg(o),eq:'o:'+o.k,sub:`+${Math.round(offVal(o)*100)} % ${o.d}${clsTxt(o.k,1)}`}));
  if(invT==='s')return SPELLS.filter(k=>SKILLS[k]).map(k=>({k,n:SKILLS[k].n,r:SPR_R[k]||0,l:gLv('spl',k),on:S.eqg.spl===k,img:i3('sk_'+k,icon(SKILLS[k].i,'#fff')),eq:'s:'+k,sub:SKILLS[k].d||''}));
  return ARM.map((a,i)=>({k:String(i),n:a.n,r:a.r,l:gLv('arm',i),v:gLv('arm',i)?a.tap*(1+.1*(gLv('arm',i)-1)):0,on:(S.eqg.arm||0)===i,img:`<span class="garm" style="background:${a.tint?`rgb(${a.tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span>`,eq:'a:'+i,sub:`Coups +${Math.round(a.tap*100)} %`}))}
function invHtml(){const all=invItems(),q=fold(invQ.trim());
  let list=all.filter(x=>(!invOwn||x.l)&&(!q||(x.l&&fold(x.n).includes(q))||fold(RAR[x.r].n).includes(q)));
  const by={p:(a,b)=>(b.l?1:0)-(a.l?1:0)||b.r-a.r||b.l-a.l,r:(a,b)=>b.r-a.r||b.l-a.l||a.n.localeCompare(b.n,'fr'),l:(a,b)=>b.l-a.l||b.r-a.r,n:(a,b)=>a.n.localeCompare(b.n,'fr'),o:(a,b)=>(a.l?1:0)-(b.l?1:0)||b.r-a.r}[invSort];invSeen0();const pin=x=>S.invPin&&S.invPin[x.eq]?1:0;list=list.slice().sort((a,b)=>pin(b)-pin(a)||by(a,b));
  const cur=all.find(x=>x.on);INVV.push(...all.filter(x=>x.l).map(x=>[x.eq,x.l]));
  return `<div class="invcur">${invT==='r'?'<div><small>Reliques</small><b>Toutes actives en même temps</b><span>Plusieurs exemplaires : effet multiplié</span></div>':cur?`<span class="invcimg">${cur.img}</span><div><small>Équipé</small><b>${cur.n}</b><span>${cur.sub}</span></div>`:`<div><small>Équipé</small><b>Rien</b></div>`}</div>
  <p class="note cfcount">${list.length} affiché${list.length>1?'s':''} · ${all.filter(x=>x.l).length} / ${all.length} possédés · les doublons font monter le niveau (max 10)</p>
  <div class="invgrid">${list.map(x=>`<button class="invit r${x.r} ${x.on?'on':''} ${x.l?'':'lock'}" data-invi="${x.eq}" style="--rc:${RAR[x.r].c}"><span class="invimg">${x.img}</span><b>${x.l?x.n:'???'}</b><small>${RAR[x.r].n}${x.l?' · niv '+x.l:''}</small>${x.on?'<i class="invon">Équipé</i>':invNew(x)?'<i class="invnew">Nouveau</i>':''}${pin(x)?'<i class="invpin">★</i>':''}${!x.on&&x.l?invCmp(x,cur):''}</button>`).join('')||'<p class="note">Aucun objet ne correspond.</p>'}</div>`}
function invRefresh(){document.querySelectorAll('#invw [data-it]').forEach(b=>b.classList.toggle('on',b.dataset.it===invT));document.querySelectorAll('#invw [data-ic]').forEach(b=>b.classList.toggle('on',b.dataset.ic===invC));
  const eqv=invC==='eq';$('invsub').style.display=eqv?'':'none';$('invtool').style.display=eqv?'':'none';
  {const b=$('inv3');if(b)b.style.display=eqv?'':'none'}if(!eqv){setH($('invlist'),invView(invC));return}setH($('invlist'),invHtml());try{inv3d()}catch(e){console.error(e)}
  $('invsum').textContent=`Armes ${WEAP.filter(w=>wLvl(w.k)).length}/${WEAP.length} · Boucliers ${OFFH.filter(o=>gLv('off',o.k)).length}/${OFFH.length} · Pièces ${'hcg'.split('').reduce((a,s)=>a+PCS[s].list.filter(i=>pcLv(s,i.k)).length,0)}/${'hcg'.split('').reduce((a,s)=>a+PCS[s].list.length,0)} · Sorts ${SPELLS.filter(k=>gLv('spl',k)).length}/${SPELLS.length}`}
function invOpen(t){invT=t||invT;if(t)invC='eq';try{pcIcons()}catch(e){}document.body.classList.add('invfull');$('invw').scrollTop=0;sfx('ui');setTimeout(invRefresh,60)}
function invClose(){invMarkSeen();inv3dStop();document.body.classList.remove('invfull');sfx('ui');full=true}
function invDetail(eq){const x=invItems().find(i=>i.eq===eq);if(!x)return;
  if(!x.l){showModal(`<div class="invbig lock" style="--rc:${RAR[x.r].c}">${x.img}</div><h2>Objet inconnu</h2><p>${RAR[x.r].n} · ${{w:'arme',o:'bouclier',s:'sort',a:'armure',r:'relique',h:'casque',c:'cape',g:'gants'}[invT]}</p><p class="note">Les boss, les défis, les raids et les caisses de la défense donnent de l'équipement.</p><button class="big alt" data-close>Fermer</button>`);return}
  showModal(`<div class="invbig" style="--rc:${RAR[x.r].c}">${x.img}</div><h2>${x.n}</h2><p><b style="color:${RAR[x.r].c}">${RAR[x.r].n}</b> · niveau ${x.l}/10</p><p>${x.sub}</p>${(()=>{const cur=invItems().find(i=>i.on);return !x.on&&cur?`<p class="note">Comparé à ${cur.n} : ${invCmp(x,cur)||'pas comparable'}</p>`:''})()}${x.rel?'':x.on?'<button class="big alt" disabled>Déjà équipé</button>':`<button class="big" data-geq="${x.eq}">Équiper</button>${invT==='s'?'':`<button class="big alt" data-itry="${x.eq}" style="margin-top:8px">👁 Essayer sur Lumi</button>`}`}<button class="big alt" data-ipin="${x.eq}" style="margin-top:8px">${S.invPin&&S.invPin[x.eq]?'Désépingler':'★ Épingler en haut'}</button><button class="big alt" data-close style="margin-top:8px">Fermer</button>`)}
$('invw').addEventListener('click',e=>{const c=e.target.closest('[data-ic]');if(c){invMarkSeen();invC=c.dataset.ic;sfx('ui');$('invw').scrollTop=0;invRefresh();return}
  const g=e.target.closest('[data-igo]');if(g){invGo(g.dataset.igo);return}
  const t=e.target.closest('[data-it]');if(t){invMarkSeen();invT=t.dataset.it;sfx('ui');$('invw').scrollTop=0;invRefresh();return}
  const it=e.target.closest('[data-invi]');if(it){invDetail(it.dataset.invi);return}if(e.target.closest('#invclose'))invClose()});
$('invback').addEventListener('click',invClose);
$('isearch').addEventListener('input',e=>{invQ=e.target.value;invRefresh()});$('isort').addEventListener('change',e=>{invSort=e.target.value;invRefresh()});$('iown').addEventListener('change',e=>{invOwn=e.target.checked;invRefresh()});
function gearPick(slot){
  gearInit();let h='';
  if(slot==='w'){h=`<h2>Armes</h2><div class="glist">${WEAP.map(w=>{const l=wLvl(w.k),on=S.def.eq===w.k;return `<button class="gitem ${on?'on':''} ${l?'':'lock'}" ${l?`data-geq="w:${w.k}"`:''} style="--rc:${RAR[w.r].c}">${weaponImg(w,!l)}<b>${l?w.n:'???'}</b><small>${RAR[w.r].n}${l?' · niv '+l:''}</small></button>`}).join('')}</div><p class="note">Les armes se gagnent dans les caisses des défenses du village.</p>`}
  if(slot==='o'){h=`<h2>Main gauche</h2><div class="glist"><button class="gitem ${!S.eqg.off?'on':''}" data-geq="o:"><span class="gnone">—</span><b>Rien</b></button>${OFFH.map(o=>{const l=gLv('off',o.k),on=S.eqg.off===o.k;return `<button class="gitem ${on?'on':''} ${l?'':'lock'}" ${l?`data-geq="o:${o.k}"`:''} style="--rc:${RAR[o.r].c}">${offImg(o)}<b>${l?o.n:'???'}</b><small>${RAR[o.r].n}${l?` · niv ${l} · ${o.d}`:''}</small></button>`}).join('')}</div>`}
  if(slot==='a'){h=`<h2>Armures</h2><div class="glist">${ARM.map((a,i)=>{const l=gLv('arm',i),on=(S.eqg.arm||0)===i;return `<button class="gitem ${on?'on':''} ${l?'':'lock'}" ${l?`data-geq="a:${i}"`:''} style="--rc:${RAR[a.r].c}"><span class="garm" style="background:${a.tint?`rgb(${a.tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span><b>${l?a.n:'???'}</b><small>${RAR[a.r].n}${l?` · coups +${Math.round(a.tap*(1+.1*(l-1))*100)} %`:''}</small></button>`}).join('')}</div>`}
  if(slot==='s'){h=`<h2>Sorts</h2><div class="glist"><button class="gitem ${!S.eqg.spl?'on':''}" data-geq="s:"><span class="gnone">—</span><b>Aucun</b></button>${SPELLS.map(k=>{const l=gLv('spl',k),on=S.eqg.spl===k;return `<button class="gitem ${on?'on':''} ${l?'':'lock'}" ${l?`data-geq="s:${k}"`:''} style="--rc:${RAR[SPR_R[k]].c}">${i3('sk_'+k,icon(SKILLS[k].i,'#fff'))}<b>${l?SKILLS[k].n:'???'}</b><small>${l?SKILLS[k].d+' Niv '+l:RAR[SPR_R[k]].n}</small></button>`}).join('')}</div>`}
  showModal(h+'<button class="big alt" data-close style="margin-top:10px">Fermer</button>');
}
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-wacc]')&&window.__warO){$('modal').classList.remove('on');openVillage();const o=window.__warO;const go=()=>{if(V3)warStart(o);else setTimeout(go,500)};setTimeout(go,800)}});
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-dacc]')&&window.__duelO){$('modal').classList.remove('on');duelStart(window.__duelO)}});
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-geq]');if(!b)return;const [t,v]=b.dataset.geq.split(':');gearInit();
  if(t==='w'&&wLvl(v))S.def.eq=v;if(t==='o')S.eqg.off=v||null;if(t==='a')S.eqg.arm=+v||0;if(t==='s'){S.eqg.spl=v||null;renderSkills()}if('hcg'.includes(t)&&t.length===1){pcInit();S.eqg[t]=v&&pcLv(t,v)?v:null}ITRY=null;
  sfx('relic');vib(15);$('modal').classList.remove('on');HB=null;renderHero();full=true;dirty=true;save();if(document.body.classList.contains('invfull'))invRefresh()});
/* ---------- duels between friends (v1.2): share a code, fight the friend's hero ---------- */
const duelPow=()=>Math.round(10*Math.log10(1+tapDmg()*5+dps()))+5*(S.eqg?S.eqg.arm||0:0);
const duelHp=(arm,off,ol)=>{const o=OFFH.find(x=>x.k===off);return Math.round(1000*(1+.12*(arm||0))*(1+(o&&o.hp?o.hp*(1+.15*((ol||1)-1)):0)))};
const DCLS={base:{n:'Frénésie',m:2.2},guerrier:{n:'Onde de choc',m:3},mage:{n:'Boule de feu',m:2.6},rodeur:{n:'Volée de flèches',m:2.8}};
function myDuel(){gearInit();return{v:1,n:(S.pname||'Lumi').slice(0,16),f:curForm(),p:duelPow(),a:S.eqg.arm||0,o:S.eqg.off||'',ol:S.eqg.off?gLv('off',S.eqg.off):0,c:S.path[2]||'base',k:S.color,l:S.lvl}}
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function b64d(t){try{t=t.trim().replace(/^.*[?&]duel=/,'').replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const o=JSON.parse(decodeURIComponent(escape(atob(t))));if(o&&o.v===1&&FORMS[o.f]&&typeof o.p==='number')return o}catch(e){}return null}
const duelLink=()=>{const u=location.href.split('?')[0].split('#')[0];return /^https?:/.test(u)&&!/claude\.ai|claudeusercontent/.test(u)?u+'?duel='+b64e(myDuel()):b64e(myDuel())};
function duelHtml(){
  const rec=S.duels||{},list=Object.entries(rec).slice(-4);
  return `<div class="ph"><div><h2>Duel entre amis</h2><p>Envoie ton code à un ami : il affronte ton héros, et toi le sien avec son code.</p></div></div>
  <div class="duelb"><label>Ton pseudo <input id="pname" maxlength="16" value="${(S.pname||'Lumi').replace(/"/g,'')}"></label>
  <div class="drow"><span>Puissance de duel : <b>${duelPow()}</b></span><button class="vb2" data-dshare>Partager mon défi</button></div>
  <label>Code ou lien de ton ami <input id="dcode" placeholder="Colle le code ici" value="${(window.__dcode||'').replace(/"/g,'')}"></label><button class="big" data-dfight>Combattre</button>
  ${list.length?`<p class="note">${list.map(([n,r])=>`${n} : ${r.w} victoire${r.w>1?'s':''}, ${r.l} défaite${r.l>1?'s':''}`).join(' · ')}</p>`:''}</div>`;
}
let DU=null;
document.addEventListener('input',e=>{if(e.target&&e.target.id==='fsearch'){frQ=e.target.value;const q=frQ.trim().toLowerCase();document.querySelectorAll('.frlist [data-fname]').forEach(r=>r.hidden=!!q&&!r.dataset.fname.includes(q))}if(e.target&&e.target.id==='pname'){S.pname=e.target.value.slice(0,16);dirty=true}if(e.target&&e.target.id==='dcode')window.__dcode=e.target.value;if(e.target&&e.target.id==='wcode')window.__wcode=e.target.value});
async function duelShare(){
  const t=duelLink(),msg=`Affronte mon héros dans Lumi et l'Étoile ! ${/^https?:/.test(t)?t:'Code : '+t}`;
  try{if(navigator.share&&/^https?:/.test(t)){await navigator.share({title:'Lumi et l\'Étoile : duel',text:msg});return}}catch(e){}
  try{await navigator.clipboard.writeText(/^https?:/.test(t)?t:t);toast('Code de duel copié : envoie-le à ton ami','')}catch(e){showModal(`<h2>Ton code de duel</h2><textarea class="dcodebox" readonly>${t}</textarea><p class="note">Copie ce code et envoie-le à ton ami.</p><button class="big" data-close>OK</button>`)}
}
function giveGear(why){
  gearInit();const x=Math.random(),r=x<.04?3:x<.2?2:x<.55?1:0,ty=Math.random();let name='';
  if(ty<.45){const it=pick(OFFH.filter(o=>o.r===r));S.gear.off[it.k]=Math.min(10,gLv('off',it.k)+1);name=it.n}
  else if(ty<.7){const idx=ARM.map((a,i)=>i).filter(i=>ARM[i].r===r&&i>0);const i=pick(idx);S.gear.arm[i]=Math.min(10,gLv('arm',i)+1);name=ARM[i].n}
  else{const ks=SPELLS.filter(k=>SPR_R[k]===r);const k=pick(ks.length?ks:SPELLS);S.gear.spl[k]=Math.min(10,gLv('spl',k)+1);name='Sort : '+SKILLS[k].n}
  toast(`Équipement ${why||''} : ${name}`,'');sfx('relic');full=true;dirty=true;
}
const PATN={one:'tir simple',two:'tir double',three:'tir en éventail',pierce:'transperce 3 monstres'};
const wLvl=k=>S.def.w[k]||0;
const eqW=()=>WEAP.find(w=>w.k===S.def.eq&&wLvl(w.k))||WEAP[0];
const eqTap=()=>{const w=eqW();return TAPW[w.r]*Math.max(1,wLvl(w.k))*clsAffW(w.k)};
const wDmg=w=>w.dmg*(1+.25*(Math.max(1,wLvl(w.k))-1))*(1+(clsAffW(w.k)-1)/2);
function rollWeapon(L){
  const leg=Math.min(.08,.01+L*.003),epi=Math.min(.22,.05+L*.009),rar=.32;
  const x=Math.random(),r=x<leg?3:x<leg+epi?2:x<leg+epi+rar?1:0;
  return pick(WEAP.filter(w=>w.r===r));
}
function giveWeapon(w){
  const l=wLvl(w.k);
  if(l>=10){const g=goldOf(Math.max(1,S.maxZone))*10;S.gold+=g;return `${w.n} (max) : +${fmt(g)} or`}
  S.def.w[w.k]=l+1;
  if(!l&&w.r>eqW().r){S.def.eq=w.k}
  return l?`${w.n} niv ${l+1}`:`Nouvelle arme : ${w.n}`;
}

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

/* ---------- raids: skeletons attack the 3D village, towers and walls defend it ---------- */
let RS=null;
const raidLive=()=>!!(RS&&RS.live&&!RS.over);
function raidState(){if(!S.vil)return null;if(!S.vil.raid)S.vil.raid={lvl:1,next:Date.now()+20*60e3,wins:0,losses:0};return S.vil.raid}
const raidGap=()=>rnd(3,5)*3600e3;
const TOW={archer:{rg:3.2,dmg:7,cd:.9,spl:0,c:0xffe08a,sz:.12},mage:{rg:2.8,dmg:15,cd:1.7,spl:1.1,c:0xff7a2e,sz:.2},cata:{rg:4.8,min:1.2,dmg:40,cd:3.6,spl:1.6,c:0x7a6a5a,sz:.3,arc:1},hall:{rg:2.6,dmg:5,cd:1,spl:0,c:0xbfe8ff,sz:.12},trap:{rg:1.6,dmg:9,cd:1,spl:1,c:0xdfe6ee,sz:.1},barracks:{rg:2,dmg:6,cd:1,spl:0,c:0xff5d73,sz:.1},
  frost:{rg:3,dmg:9,cd:1.1,spl:1.3,c:0x9fe6ff,sz:.16,slow:1,slowK:.45},ballista:{rg:5,dmg:110,cd:2.6,spl:0,c:0xd9c27a,sz:.1,strong:1},storm:{rg:3.2,dmg:22,cd:1.4,spl:0,c:0xfff36b,sz:.15,chain:1},
  tdgivre:{rg:2.8,dmg:3,cd:1,spl:1.2,c:0x9fe6ff,sz:.16,slow:.45},tdfeu:{rg:2.6,dmg:4,cd:.8,spl:0,c:0xff8a2e,sz:.14,burn:7},tdbal:{rg:5.6,dmg:60,cd:2.8,spl:0,c:0xd9c27a,sz:.1,strong:1},tdecl:{rg:3,dmg:18,cd:1.6,spl:0,c:0xfff36b,sz:.15,chain:3}};
const ETY={
  /* the Decoy card: a training dummy the towers shoot at; it never moves nor attacks */
  leurre:{n:'Leurre',m:'target',stat:1,hp:1,sp:0,dps:0,wall:1,sc:1.4,u:99,wt:0},
  min:{n:'Sbire',d:'Le soldat de base',u:1,wt:40,m:'Skeleton_Minion',w:'Walking_D_Skeletons',hp:1,sp:.75,dps:1,wall:1,sc:.48},
  rog:{n:'Coupe-jarret',d:'Rapide mais fragile',u:2,wt:18,m:'Skeleton_Rogue',w:'Running_C',hp:.7,sp:1.35,dps:.8,wall:1,sc:.48},
  war:{n:'Guerrier d\'os',d:'Costaud, casse les remparts 3 fois plus vite',u:3,wt:14,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:2.4,sp:.55,dps:1.3,wall:3,sc:.55},
  pz:{n:'Artificier',m:'RogueNH',w:'Walking_A',atkA:'1H_Ranged_Shoot',hp:.9,sp:.75,dps:1.15,wall:5,sc:.42,spl:1.4,tint:[1.5,.85,.55]},
  pf:{n:'Dragon',m:'q_dragon',fly:1,anim:1,hp:1.3,sp:1.05,dps:1.4,wall:1,sc:2.1,fire:0xff7a2e},
  fly:{n:'Crâne volant',d:'Vole par-dessus les remparts',u:3,wt:10,m:'hw_skull',fly:1,hp:.55,sp:1.1,dps:.9,wall:1,sc:.55},
  mag:{n:'Mage d\'os',d:'Tire des boules d\'ombre de loin',u:4,wt:12,m:'Skeleton_Mage',w:'Walking_A',hp:.8,sp:.7,dps:1.1,wall:1,sc:.48,rng:4.2,bolt:0x9b5bff},
  bomb:{n:'Kamikaze',d:'Explose contre le premier obstacle',u:5,wt:8,m:'Skeleton_Rogue',w:'Running_C',hp:.6,sp:1.55,dps:1,wall:1,sc:.44,bomb:9,tint:[1.7,.55,.45]},
  heal:{n:'Nécromancien',d:'Soigne les squelettes autour de lui',u:6,wt:6,m:'Skeleton_Mage',w:'Walking_A',hp:1.1,sp:.65,dps:.6,wall:1,sc:.5,heal:1,tint:[.6,1.6,.7]},
  shield:{n:'Garde de fer',d:'Armure : encaisse 45 % de dégâts en moins',u:7,wt:10,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:1.6,sp:.6,dps:1.1,wall:1.5,sc:.52,arm:.55,tint:[.7,.85,1.5]},
  brute:{n:'Colosse',d:'Énorme, pulvérise les remparts',u:8,wt:5,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:4.5,sp:.42,dps:2.2,wall:5,sc:.8,tint:[.7,.62,.6]},
  boss:{n:'Roi d\'os',d:'Boss des niveaux 5, 15, 25…',m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:10,sp:.5,dps:3,wall:3,sc:.8},
  liche:{n:'Liche',d:'Boss des niveaux 10, 20…, tire et soigne',m:'Skeleton_Mage',w:'Walking_A',hp:9,sp:.5,dps:2.5,wall:2,sc:.82,rng:5,bolt:0x3dd8ff,heal:1,tint:[1.2,.7,1.7]}
};
Object.assign(ETY,{
  pk:{n:'Chevalier',m:'Knight',w:'Walking_A',atkA:'1H_Melee_Attack_Chop',hp:1.2,sp:.7,dps:1,wall:1.5,sc:.42},
  pb:{n:'Barbare',m:'Barbarian',w:'Walking_A',atkA:'2H_Melee_Attack_Chop',hp:1.6,sp:.6,dps:1.3,wall:4,sc:.44},
  pr:{n:'Voleuse',m:'Rogue',w:'Walking_A',atkA:'Dualwield_Melee_Attack_Stab',hp:.8,sp:1.2,dps:.9,wall:1,sc:.42},
  lumi:{n:'Lumi',hero:1,w:'Walking_A',atkA:'1H_Melee_Attack_Chop',hp:1,sp:1.1,dps:1,wall:2,sc:.5},
  pm:{n:'Mage',m:'Mage',w:'Walking_A',atkA:'Spellcast_Shoot',hp:.7,sp:.65,dps:1.1,wall:1,sc:.42,rng:4,bolt:0xff7a2e}
});
const RTYPES=['min','rog','war','fly','mag','bomb','heal','shield','brute'];
/* enemies that only come in the tower defense (td: first wave they can appear) */
Object.assign(ETY,{
  fury:{n:'Enragé',d:'Court deux fois plus vite une fois blessé',td:6,m:'Skeleton_Rogue',w:'Running_C',hp:1.2,sp:.8,dps:1,wall:1,sc:.5,rage:1,tint:[1.8,.6,.6]},
  spectre:{n:'Spectre',d:'Devient intouchable par moments',td:9,m:'Skeleton_Mage',w:'Walking_A',hp:.9,sp:.85,dps:1,wall:1,sc:.48,ghost:1,mr:.5,tint:[1.3,1.6,1.9]},
  split:{n:'Ossuaire',d:'Se brise en 3 sbires quand il tombe',td:12,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:2,sp:.55,dps:1,wall:1,sc:.62,split:3,tint:[1.35,1.15,.75]},
  banner:{n:'Porte-étendard',d:'Les squelettes autour de lui avancent 20 % plus vite',td:16,m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:1.8,sp:.6,dps:1,wall:1,sc:.56,aura:1,tint:[1.7,1.45,.5]},
  frost:{n:'Squelette de givre',d:'Insensible au givre et au feu',td:20,m:'Skeleton_Minion',w:'Walking_D_Skeletons',hp:1.4,sp:.8,dps:1,wall:1,sc:.52,immune:1,tint:[.65,1.15,2]}});
const TDTYPES=['fury','spectre','split','banner','frost','heal'];
ETY.mag.mr=.6;ETY.liche.mr=.6;ETY.heal.mr=.7;ETY.brute.arm=.75;ETY.boss.arm=.8;
/* towers whose shots are magic: they go through armour, but spectres, bone mages and liches resist them */
const TDMAG={mage:1,tdecl:1,tdfeu:1,tdgivre:1};
function pickTdType(w){const fav=RS&&RS.td&&TDMAPS[RS.mp]?TDMAPS[RS.mp].fav:[];const ok=TDTYPES.filter(k=>(ETY[k].td||8)-(fav.includes(k)?4:0)<=w);if(!ok.length)return 'min';
  /* the map's favourite enemies come three times as often */
  const L=ok.flatMap(k=>fav.includes(k)?[k,k,k]:[k]);return L[Math.floor(Math.random()*L.length)]}
const tdGhost=(e,R)=>ETY[e.ty].ghost&&((R.t+e.t0*1.7)%4)<1.2;
function pickRaidType(L){const w=RTYPES.filter(k=>ETY[k].u<=L).map(k=>[k,ETY[k].wt]);let t=Math.random()*w.reduce((a,x)=>a+x[1],0);for(const [k,v] of w){if((t-=v)<0)return k}return 'min'}
const bHp=b=>(b.t==='wall'?100:b.t==='hall'?420:130)*1.55**(Math.max(1,b.l)-1);
const hk=(q,r)=>q+','+r;
const heroRaidDps=(h=hallL())=>6.5*1.45**(h-1)*(1+.02*(S.lvl-1))*(1+.2*stage())*(1+cBonus('v'))*(1+deckB('a'));
const heroRaidHp=(h=hallL())=>160*1.5**(h-1)*(1+.02*(S.lvl-1));
const weekKey=()=>Math.floor((Date.now()/864e5+3)/7);
const kingNext=()=>{const R=raidState();return R&&R.wk!==weekKey()};
function raidMake(live){
  const R=raidState(),L=SIEGEON?siegeL():R.lvl,king=!SIEGEON&&R.wk!==weekKey(),n=Math.min(28,Math.round((3+Math.ceil(L*1.3))*(king?1.3:1))),hp=28*1.34**(L-1)*(wevOn('raid')?1.3:1),dps=5*1.3**(L-1);
  const a0=Math.random()*Math.PI*2,ad=h=>{const [x,z]=hx(...h);let d=Math.atan2(x,z)-a0;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))};
  const ring=BORDER.slice();
  const edge=ring.sort((A,B)=>ad(A)-ad(B)).slice(0,Math.max(4,VR+2));
  const en=[];
  for(let i=0;i<n;i++){const ty=i<2?'min':pickRaidType(L),E=ETY[ty],[q,r]=edge[i%edge.length];en.push({ty,q,r,hp:hp*E.hp,max:hp*E.hp,dps:dps*E.dps,sp:E.sp,t0:i*.75,on:false,dead:false})}
  if(L%5===0||king){const bt=L%10===0?'liche':'boss',E=ETY[bt],[q,r]=edge[0];en.push({ty:bt,q,r,hp:hp*E.hp,max:hp*E.hp,dps:dps*E.dps,sp:E.sp,t0:n*.75+1,on:false,dead:false})}
  for(const e of en){[e.x,e.z]=hx(e.q,e.r)}
  const bl=S.vil.b.filter(b=>!isDeco(b.t)).map(b=>({b,t:b.t,q:b.q,r:b.r,l:b.l,hp:bHp(b),max:bHp(b),cd:Math.random(),dead:false}));
  const hb=bl.find(x=>x.t==='hall'),[hx0,hz0]=hb?hx(hb.q,hb.r):[0,0];
  RS={siege:SIEGEON,L,king,en,bl,t:0,T:80,shots:[],live,over:false,field:null,stolen:0,res:null,
    hero:{x:hx0+.9,z:hz0+.9,hp:heroRaidHp(),max:heroRaidHp(),dps:heroRaidDps(),cd:0,dead:false,resp:0,tg:null,focus:null,hx0,hz0:hz0+.9,ry:0,kills:0}};
}
/* path cost of crossing a wall: a few tiles more than walking, never more, so troops break the wall in front of them
   instead of walking all around the island to the weakest one (as in Clash of Clans) */
const wallCost=w=>1+Math.min(3,1+w.hp/Math.max(1,w.max)*2);
function raidField(){
  const N=new Map();for(const h of HEXES)N.set(hk(...h),Infinity);for(const [q,r] of BORDER)if(true)N.set(hk(q,r),Infinity);
  const bm=new Map();for(const x of RS.bl)if(!x.dead){const k=hk(x.q,x.r),o=bm.get(k);if(!o||x.t==='wall')bm.set(k,x)}RS.bm=bm;
  const open=[];for(const x of RS.bl)if(!x.dead&&x.t!=='wall'){N.set(hk(x.q,x.r),0);open.push([x.q,x.r])}
  while(open.length){let bi=0,bv=Infinity;for(let i=0;i<open.length;i++){const v=N.get(hk(...open[i]));if(v<bv){bv=v;bi=i}}const [q,r]=open.splice(bi,1)[0];
    for(const [a,b] of NB6){const k=hk(q+a,r+b);if(!N.has(k))continue;const w=bm.get(k),c=bv+(w&&w.t==='wall'?wallCost(w):1);if(c<N.get(k)){N.set(k,c);open.push([q+a,r+b])}}}
  RS.field=N;
  const F=new Map();for(const k of N.keys())F.set(k,Infinity);const op2=[];for(const x of RS.bl)if(!x.dead&&x.t!=='wall'){F.set(hk(x.q,x.r),0);op2.push([x.q,x.r])}
  while(op2.length){const [q,r]=op2.shift(),bv=F.get(hk(q,r));for(const [a,b] of NB6){const k=hk(q+a,r+b);if(F.has(k)&&bv+1<F.get(k)){F.set(k,bv+1);op2.push([q+a,r+b])}}}
  RS.fieldF=F;
  /* fields towards preferred targets (defenses / resources), used by troops with a role while such targets stand */
  const pf=(test)=>{const M=new Map();for(const k of N.keys())M.set(k,Infinity);const o=[];for(const x of RS.bl)if(!x.dead&&x.t!=='wall'&&test(x.t)){M.set(hk(x.q,x.r),0);o.push([x.q,x.r])}
    if(!o.length)return null;while(o.length){let bi=0,bv=Infinity;for(let i=0;i<o.length;i++){const v=M.get(hk(...o[i]));if(v<bv){bv=v;bi=i}}const [q,r]=o.splice(bi,1)[0];
      for(const [a,b] of NB6){const k=hk(q+a,r+b);if(!M.has(k))continue;const w=bm.get(k),c=bv+(w&&w.t==='wall'?wallCost(w):1);if(c<M.get(k)){M.set(k,c);o.push([q+a,r+b])}}}return M};
  RS.fieldD=RS.war?pf(t=>!!TOW[t]&&t!=='hall'):null;
  /* flyers going for the towers ignore the walls */
  RS.fieldDF=null;if(RS.war){const M=new Map();for(const k of N.keys())M.set(k,Infinity);const o=[];for(const x of RS.bl)if(!x.dead&&TOW[x.t]&&x.t!=='hall'&&x.t!=='wall'){M.set(hk(x.q,x.r),0);o.push([x.q,x.r])}
    if(o.length){while(o.length){const [q,r]=o.shift(),bv=M.get(hk(q,r));for(const [a,b] of NB6){const k=hk(q+a,r+b);if(M.has(k)&&bv+1<M.get(k)){M.set(k,bv+1);o.push([q+a,r+b])}}}RS.fieldDF=M}}RS.fieldR=RS.war?pf(t=>['mine','market','well','windmill','watermill','lumbermill'].includes(t)):null;
}
function raidDmgBld(R,a,d){if(a.dead)return false;a.hp-=d;if(R.live)raidHitBld(a);if(a.hp<=0){a.dead=true;R.field=null;if(a.t==='mine')R.stolen+=a.b.st||0;if(R.live)raidDestroyVis(a);if(a.t==='hall'&&!R.war){raidEnd();return true}}return false}
function raidDmgHero(R,d){const H=R.hero;if(!H||H.dead)return;H.hp-=d;if(H.hp<=0){H.dead=true;H.resp=R.war?Infinity:8;H.focus=null;if(R.live)heroVisDown()}}
function raidHitEnemy(e,d,k){if(e.dead)return;const E=ETY[e.ty];d*=k==='t'?1:k==='m'?(E.mr||1):(E.arm||1);if(RS&&e.shT>RS.t)d*=.5;e.hp-=d;if(e.hp<=0){e.dead=true;if(RS.live)raidKillVis(e)}else if(RS.live)e.flash=.12}
/* replay of a skeleton raid: once a second, where the skeletons and Lumi are and which buildings have fallen */
function rpRec(R,dt){if(!R.rp)R.rp={b:R.bl.map(x=>[x.t,x.q,x.r]),f:[]};R.rpT=(R.rpT||1)+dt;if(R.rpT<1)return;R.rpT=0;
  const q=v=>Math.round(v*10)/10;R.rp.f.push({e:R.en.filter(e=>e.on&&!e.dead).map(e=>[q(e.x),q(e.z),/^(boss|liche)$/.test(e.ty)?1:0]),h:R.hero&&!R.hero.dead?[q(R.hero.x),q(R.hero.z)]:null,d:R.bl.reduce((a,x,i)=>(x.dead&&a.push(i),a),[])})}
function rpSave(R){if(!R.rp)return;rpRec(R,1);try{localStorage.setItem('ph_rp',JSON.stringify(Object.assign({t:Date.now(),L:R.L,stars:R.res?R.res.stars:0},R.rp)))}catch(e){}}
function raidStep(dt){
  if(RS&&RS.td){tdStep(dt);return}
  if(RS&&RS.spect){lvStep(RS,dt);return}
  const R=RS;if(R.over||R.scout)return;R.t+=dt;if(R.war&&R.nrg!=null)R.nrg=Math.min(NRGMAX,R.nrg+dt*NRGS);
  if(!R.field)raidField();
  const H=R.hero;
  if(H){
    if(H.dead){H.resp-=dt;if(H.resp<=0){H.dead=false;H.hp=H.max;H.x=H.hx0;H.z=H.hz0;if(R.live)heroVisRevive()}}
    else{
      if(H.focus&&(H.focus.dead||!H.focus.on))H.focus=null;
      let tg=H.focus;if(!tg){let bd=Infinity;for(const e of R.en)if(e.on&&!e.dead){const d=Math.hypot(e.x-H.x,e.z-H.z);if(d<bd){bd=d;tg=e}}}
      H.tg=tg;
      if(tg){const dx=tg.x-H.x,dz=tg.z-H.z,d=Math.hypot(dx,dz);H.ry=Math.atan2(dx,dz);
        if(d>.85){const st=Math.min(d-.8,2.4*dt);H.x+=dx/d*st;H.z+=dz/d*st;H.atk=false}
        else{H.atk=true;H.cd-=dt;if(H.cd<=0){H.cd=.6;raidHitEnemy(tg,H.dps*.6);if(tg.dead)H.kills++;if(R.live&&Math.random()<.5)sfx('hit')}}}
      else{H.atk=false;const dx=H.hx0-H.x,dz=H.hz0-H.z,d=Math.hypot(dx,dz);if(d>.1){H.x+=dx/d*Math.min(d,2*dt);H.z+=dz/d*Math.min(d,2*dt);H.ry=Math.atan2(dx,dz)}}
    }
  }
  for(const e of R.en){
    if(e.dead)continue;if(!e.on){if(R.t>=e.t0){e.on=true;if(R.live)raidSpawnVis(e)}else continue}
    if(e.hero){warHeroStep(R,e,dt);continue}
    if(e.decoy){if(R.t>=e.end){e.dead=true;if(R.live)raidKillVis(e)}continue}
    const E=ETY[e.ty];
    if(E.heal){e.hl=(e.hl||0)-dt;if(e.hl<=0){e.hl=2;let n=0;for(const o of R.en)if(o!==e&&o.on&&!o.dead&&o.hp<o.max&&Math.hypot(o.x-e.x,o.z-e.z)<3){o.hp=Math.min(o.max,o.hp+o.max*.12);n++}if(n&&R.live)raidPuff(e.x,e.z,0x5fd068,1.2)}}
    if(E.rng){let tg=null,td=E.rng;if(H&&!H.dead){const d=Math.hypot(H.x-e.x,H.z-e.z);if(d<td){td=d;tg='hero'}}
      if(!tg)for(const x of R.bl){if(x.dead||x.t==='wall')continue;const [bx,bz]=hx(x.q,x.r),d=Math.hypot(bx-e.x,bz-e.z);if(d<td){td=d;tg=x}}
      if(tg){e.dest=null;e.atk=null;e.shooting=true;const [tx,tz]=tg==='hero'?[H.x,H.z]:hx(tg.q,tg.r);e.ry=Math.atan2(tx-e.x,tz-e.z);e.rcd=(e.rcd||0)-dt;
        if(e.rcd<=0){e.rcd=1.6;if(R.live)raidBoltVis(e.x,e.z,tx,tz,E.bolt);if(tg==='hero')raidDmgHero(R,e.dps*1.6);else if(raidDmgBld(R,tg,e.dps*1.6))return}continue}}
    e.shooting=false;
    if(H&&!H.dead&&Math.hypot(e.x-H.x,e.z-H.z)<1){e.hcd=(e.hcd||0)-dt;e.ry=Math.atan2(H.x-e.x,H.z-e.z);e.fightH=true;if(e.hcd<=0){e.hcd=1;if(E.bomb){raidDmgHero(R,e.dps*E.bomb*.5);e.dead=true;if(R.live)raidBoomVis(e)}else raidDmgHero(R,e.dps)}continue}
    e.fightH=false;
    if(e.atk){if(e.atk.dead){e.atk=null;continue}e.cd=(e.cd||0)-dt;if(e.cd<=0){e.cd=1;const a=e.atk;let d=e.dps*(a.t==='wall'?(e.wallM||E.wall):1)*(R.war&&(R.buffT>R.t||e.bufT>R.t)?2:1);if(E.spl){const [ax,az]=hx(a.q,a.r);for(const o of R.bl){if(o===a||o.dead)continue;const [ox,oz]=hx(o.q,o.r);if(Math.hypot(ox-ax,oz-az)<E.spl)raidDmgBld(R,o,e.dps*.6*(o.t==='wall'?(e.wallM||E.wall):1))}if(R.live)raidPuff(ax,az,0xff9a3c,.9)}if(E.bomb){d=e.dps*E.bomb*(a.t==='wall'?1.5:1);e.dead=true;if(R.live)raidBoomVis(e)}if(raidDmgBld(R,a,d))return}continue}
    if(e.dest){const [x,z]=hx(...e.dest),dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz),st=e.sp*2*dt*(e.slowT>R.t?e.slowK||.5:1)*(e.hasteT>R.t?1.6:1);e.ry=Math.atan2(dx,dz);if(d<=st){e.x=x;e.z=z;e.q=e.dest[0];e.r=e.dest[1];e.dest=null}else{e.x+=dx/d*st;e.z+=dz/d*st}continue}
    if(!R.field)raidField();
    const here=R.bl.find(x=>!x.dead&&x.t!=='wall'&&x.q===e.q&&x.r===e.r);if(here){e.atk=here;continue}
    const FL=E.fly?((e.pref==='D'&&R.fieldDF)||R.fieldF):(e.jumpT>R.t)?R.fieldF:(e.pref==='D'&&R.fieldD)||(e.pref==='R'&&R.fieldR)||R.field;let best=null,bv=FL.get(hk(e.q,e.r));
    for(const [a,b] of NB6){const k=hk(e.q+a,e.r+b),v=FL.get(k);if(v!==undefined&&v<bv){bv=v;best=[e.q+a,e.r+b]}}
    if(!best){continue}
    const nb=R.bm.get(hk(...best));if(nb&&!nb.dead&&!((E.fly||e.jumpT>R.t)&&nb.t==='wall')){e.atk=nb;const [x,z]=hx(nb.q,nb.r);e.ry=Math.atan2(x-e.x,z-e.z);continue}
    e.dest=best;
  }
  for(const x of R.bl){const T=TOW[x.t]&&(x.T||(x.T=specT(TOW[x.t],vSpec(x.b))));if(!T||x.dead||x.l<1||x.b.bt||x.b.dmg||(R.war&&R.frz>R.t)||x.frzT>R.t)continue;x.cd-=dt;if(x.cd>0)continue;
    const [bx,bz]=hx(x.q,x.r);let tg=null,td=Infinity;
    for(const e of R.en){if(!e.on||e.dead)continue;const d=Math.hypot(e.x-bx,e.z-bz),sc2=e.decoy?-1e9:T.strong?-e.hp:d;if(d<=T.rg*2&&d>=(T.min||0)*2&&sc2<td){td=sc2;tg=e}}
    if(!tg){x.cd=.2;continue}
    x.cd=T.cd;const sh={x0:bx,z0:bz,tg,tx:tg.x,tz:tg.z,t:0,d:T.arc?.9:.35,dmg:T.dmg*1.5**(x.l-1)*(R.war?1:(1+cBonus('v'))*(1+deckB('v'))*setB('v',1.5)),spl:T.spl*2,T,l:x.l};R.shots.push(sh);if(R.live)raidShotVis(sh,x);
  }
  for(const sh of R.shots){sh.t+=dt;if(!sh.tg.dead){sh.tx=sh.tg.x;sh.tz=sh.tg.z}
    if(sh.t>=sh.d&&!sh.done){sh.done=true;const T=sh.T,hitE=e=>{raidHitEnemy(e,sh.dmg*(T.bossx&&/^(boss|liche)$/.test(e.ty)?T.bossx:1));if(T.slow&&!e.dead){e.slowK=T.slowK;e.slowT=R.t+2+.3*(sh.l||1)}};
      if(sh.spl){for(const e of R.en)if(e.on&&!e.dead&&Math.hypot(e.x-sh.tx,e.z-sh.tz)<=sh.spl)hitE(e)}else hitE(sh.tg);
      if(T.pierce){let n=0;for(const e of R.en){if(n>=T.pierce)break;if(e!==sh.tg&&e.on&&!e.dead&&Math.hypot(e.x-sh.tx,e.z-sh.tz)<=1.4){hitE(e);n++}}}
      /* lightning: jumps to the nearest enemies, a bit weaker at each jump */
      if(T.chain){let from=sh.tg,hit=new Set([sh.tg]),dm=sh.dmg;for(let c=0;c<Math.max(0,stormN(sh.l||1)+(T.chainP||0));c++){let nb=null,bd=1.6*2;for(const e of R.en){if(!e.on||e.dead||hit.has(e))continue;const d=Math.hypot(e.x-from.x,e.z-from.z);if(d<bd){bd=d;nb=e}}if(!nb)break;hit.add(nb);dm*=.8;raidHitEnemy(nb,dm);if(R.live&&typeof raidBoltVis==='function')raidBoltVis(from.x,from.z,nb.x,nb.z,0xfff36b);from=nb}}
      if(R.live)raidLandVis(sh)}}
  R.shots=R.shots.filter(s=>!s.done||(s.vis&&s.vt>0));
  if(!R.war)rpRec(R,dt);
  if(R.war){const cnt=R.bl.filter(x=>x.t!=='wall');if(!R.en.some(e=>!e.dead&&!e.decoy&&!(e.hero&&e.t0===Infinity))||cnt.every(x=>x.dead)||R.t>=R.T)raidEnd()}
  else if(R.en.every(e=>e.dead)||R.t>=R.T)raidEnd();
}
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
/* ---------- village wars between friends (v1.2): attack the friend's village, he attacks yours ---------- */
let WAR=null;
function warCode(){
  const b=S.vil.b.filter(x=>!isDeco(x.t)&&x.l>0).map(x=>[BWIRE.indexOf(x.t),x.q,x.r,x.l]);
  return b64e({v:2,n:(S.pname||'Lumi').slice(0,16),b,ex:S.vil.ex||0,pc:S.vil.pc||[],f:curForm(),l:S.lvl,st:stage(),h:hallL(),res:S.warRes||{}});
}
function warDecode(t){const o=b64d2(t);if(o&&o.v===2&&Array.isArray(o.b)&&o.b.length&&FORMS[o.f])return o;return null}
function b64d2(t){try{t=t.trim().replace(/^.*[?&]guerre=/,'').replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';return JSON.parse(decodeURIComponent(escape(atob(t))))}catch(e){return null}}
const warLink=()=>{const c=warCode(),u=location.href.split('?')[0].split('#')[0];return /^https?:/.test(u)&&!/claude\.ai|claudeusercontent/.test(u)?u+'?guerre='+c:c};
/* the attack army: the player picks how many of each troop, within the camp's places. Each troop has a role */
const TRP={pk:{n:'Chevalier',pl:1,d:'Solide, attaque le plus proche',pref:''},pr:{n:'Voleuse',pl:1,d:'Rapide, vise les mines et le marché',pref:'R'},
  pb:{n:'Barbare',pl:2,d:'Casse les remparts 4 fois plus vite',pref:'',need:()=>sumL('barracks')>0,how:'Caserne'},pm:{n:'Mage',pl:2,d:'Tire de loin, vise les tours',pref:'D',need:()=>sumL('mage')>0,how:'Tour de mage'},
  pz:{n:'Artificier',pl:2,d:'Lance des bombes : dégâts de zone, très fort contre les remparts (encore plus en l\'améliorant)',pref:'',need:()=>sumL('lab')>0,how:'Laboratoire (château 3)'},
  pf:{n:'Dragon',pl:3,d:'Vole par-dessus les remparts et fonce sur les tours',pref:'D',need:()=>sumL('archery')>0,how:'Stand de tir (château 5)'}};
/* army places: training camps (+2 per level) and the barracks (+1 per level), never more than the castle allows (10 + 5 per castle level) */
const armyMax=(h=hallL())=>10+5*h;
const armyCap=()=>Math.min(armyMax(),6+2*sumL('camp')+sumL('barracks'));
const trpSt=(k,lv)=>{const F=1.35**(hallL()-1)*(1+.12*sumL('forge'))*(1+deckB('a')),E=ETY[k],lm=1+.25*(lv-1);return{hp:60*F*E.hp*lm,dps:7*F*E.dps*lm}};
const armyUsed=a=>Object.entries(a).reduce((x,[k,n])=>x+(TRP[k]?TRP[k].pl*n:0),0);
function armyGet(){let a=S.army&&typeof S.army==='object'?{...S.army}:null;for(const k in TRP)if(a&&TRP[k].need&&!TRP[k].need())a[k]=0;
  if(!a||!armyUsed(a)){const cap=armyCap();a={pk:Math.ceil(cap*.4),pr:Math.floor(cap*.2),pb:0,pm:0};if(TRP.pb.need())a.pb=Math.floor(cap*.1);if(TRP.pm.need())a.pm=Math.floor(cap*.1)}
  while(armyUsed(a)>armyCap()){const k=Object.keys(a).filter(x=>a[x]>0).sort((x,y)=>TRP[y].pl-TRP[x].pl)[0];if(!k)break;a[k]--}return a}
function myArmy(){
  const a=armyGet(),F=1.35**(hallL()-1)*(1+.12*sumL('forge'))*(1+deckB('a'))*trB('arm'),tys=[];
  for(const k of ['pk','pb','pr','pm','pz','pf'])for(let i=0;i<(a[k]||0);i++)tys.push(k);
  return {tys,F,a};
}
function warImport(o){
  if(!o){toast('Code de village invalide','');sfx('miss');return null}
  const me=(S.pname||'Lumi').slice(0,16),n=String(o.n).slice(0,16);if(!S.war)S.war={};const w=S.war[n]||{};
  if(o.res&&o.res[me]){w.them=o.res[me]}S.war[n]=w;return o;
}
function warStart(o){
  if(!o||RS||!V3)return;setTimeout(()=>sfx(o.story!==undefined?'mstory':'matk'),300);
  const army=o.dj?djArmy():myArmy();WAR={o,saved:S.vil,foe:String(o.n).slice(0,16)};
  S.vil={b:o.b.filter(x=>Array.isArray(x)&&x.length>=4&&x.slice(0,4).every(Number.isFinite)).map(([ti,q,r,l])=>({t:BWIRE[ti]||'home',q,r,l:Math.max(1,Math.min(LVMAX,l|0))})),hex:1,ex:Math.min(EXMAX,o.ex||0),pc:Array.isArray(o.pc)?o.pc.slice(0,200):[],raid:WAR.saved.raid};
  vSheet='';vSel=-1;vMode=null;vGrid();vBuildBg();syncV3();
  const bl=S.vil.b.map(b=>({b,t:b.t,q:b.q,r:b.r,l:b.l,hp:bHp(b),max:bHp(b),cd:Math.random(),dead:false}));
  const hb=bl.find(x=>x.t==='hall'),[hx0,hz0]=hb?hx(hb.q,hb.r):[0,0],H=o.h||1,hdps=6.5*1.45**(H-1)*(1+.02*((o.l||1)-1))*(1+.2*(o.st||0)),hhp=160*1.5**(H-1)*(1+.02*((o.l||1)-1));
  const en=army.tys.map(ty=>{const E=ETY[ty],lv=o.dj?5:tLvl(ty),lm=1+.25*(lv-1),hp=60*army.F*E.hp*lm;return{ty,lv,wallM:ty==='pz'?5+3*(lv-1):null,pref:(TRP[ty]&&TRP[ty].pref)||'',q:0,r:0,x:0,z:0,hp,max:hp,dps:7*army.F*E.dps*lm,sp:E.sp,t0:Infinity,on:false,dead:false}});
  if(!o.dj){const hp=heroRaidHp()*1.2,dp=heroRaidDps()*.9;en.push({ty:'lumi',hero:1,q:0,r:0,x:0,z:0,hp,max:hp,dps:dp,sp:ETY.lumi.sp,t0:Infinity,on:false,dead:false})}
  RS={L:0,war:true,scout:true,cards:o.dj?[]:cdeckGet(),cused:{},nrg:NRG0,hand:[],pile:[],F:army.F,mode:'troops',used:{},buffT:0,frz:0,foe:WAR.foe,heroForm:o.f,en,bl,t:0,T:120,shots:[],live:true,over:false,field:null,stolen:0,res:null,
    hero:{x:hx0+.9,z:hz0+.9,hp:hhp,max:hhp,dps:hdps,cd:0,dead:false,resp:0,tg:null,focus:null,hx0,hz0:hz0+.9,ry:0,kills:0}};
  {const n=RS.cards.length,o=[...Array(n).keys()];for(let k=n-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[o[k],o[j]]=[o[j],o[k]]}RS.hand=o.slice(0,3);RS.pile=o.slice(3)}
  $('vill').classList.add('raid');sfx('boss');vib(60);heroVisLoad();warUI();
  warRanges(true);vToast('Éclaireur : observe le village. Les cercles rouges montrent la portée des tours. Prépare ton plan, puis lance l\'attaque.');vRender();
}
const WSP={dmg:['tourbillon','foudre','jugement','brasier','eclipse'],quake:['meteore','cosmos'],jump:['distorsion','spectre'],buff:['frenesie','rage','cri','horde','renaissance','potion','lame'],frz:['gel','boucle','bouclier'],heal:['pluie','midas','tresors','benediction']};
const wspT=k=>{for(const t in WSP)if(WSP[t].includes(k))return t;return 'buff'};
const WSPD={dmg:'Touche une zone : gros dégâts aux bâtiments',buff:'Touche une zone : les troupes dedans frappent ×2 pendant 8 s',frz:'Touche une zone : les tours dedans ne tirent plus pendant 6 s',heal:'Touche une zone : soigne les troupes dedans de 50 %',jump:'Touche une zone : les troupes dedans sautent par-dessus les remparts pendant 8 s',quake:'Touche une zone : séisme, les remparts dedans perdent la moitié de leurs PV'};
const SPR3=2.6;
/* scouting: red rings show how far each defense shoots */
function warRanges(on){if(!V3)return;if(V3.rng){freeObj(V3.rng);V3.rng=null}if(!on||!RS)return;const T=V3.T,g=new T.Group();
  for(const b of RS.bl){const D=TOW[b.t];if(!D||b.dead||b.t==='hall')continue;const [x,z]=hx(b.q,b.r),m=new T.Mesh(new T.RingGeometry(D.rg-.06,D.rg,48),new T.MeshBasicMaterial({color:b.t==='cata'?0xff9a3c:b.t==='mage'?0xc05bff:b.t==='frost'?0x8fe3ff:b.t==='ballista'?0xd9c27a:b.t==='storm'?0xffe14a:0xff4d6d,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.12,z);g.add(m)}
  V3.rng=g;V3.scene.add(g)}
function warUI(){
  const R=RS;if(!R||!R.war){$('warui').classList.remove('on','war');$('vill').classList.remove('warm');return}
  if(R.scout){tutoOnce('atk',...TUTO.atk);const n=t=>R.bl.filter(b=>b.t===t&&!b.dead).length;$('warui').classList.add('on','war');$('vill').classList.add('warm');
    /* scouting and placing: the time is stopped, every troop can be put on the shore before the attack starts */
    const tys=['pk','pr','pb','pm','pz','pf'].filter(t=>R.en.some(e=>e.ty===t&&!e.hero)),me=R.en.find(e=>e.hero),grp=(t,h)=>h?`<div class="wgrp"><i>${t}</i>${h}</div>`:'';
    const placed=R.en.filter(e=>!e.hero&&e.t0!==Infinity).length,all=R.en.filter(e=>!e.hero).length;
    setH($('warui'),grp(`Placer · ${placed}/${all}`,tys.map(t=>{const k=R.en.filter(e=>e.ty===t&&e.t0===Infinity).length;return `<button data-wm="t:${t}" class="${R.mode==='t:'+t?'on':''} ${k?'':'off'}"><b>${k}</b><small>${TRP[t].n}</small></button>`}).join('')+`<button data-wm="hero" class="${R.mode==='hero'?'on':''} ${me&&me.t0!==Infinity?'off':''}">${heroImg(curForm())}<small>${me&&me.t0!==Infinity?'Placé':'Lumi'}</small></button>`)
      +`<button data-wm="go" class="on wgo"><b>Lancer !</b><small>${placed?placed+' prête'+(placed>1?'s':''):'place tes troupes'}</small></button><div class="wcol">${placed||(me&&me.t0!==Infinity)?'<button data-wm="undo"><small>Retirer tout</small></button>':''}<button data-wm="cancel"><small>Quitter</small></button></div>`);return}
  const left=R.en.filter(e=>e.t0===Infinity&&!e.hero).length,me=R.en.find(e=>e.hero),sk=mySkills().slice(0,4);
  $('warui').classList.add('on');
  const tys=['pk','pr','pb','pm','pz','pf'].filter(t=>R.en.some(e=>e.ty===t&&!e.hero));
  /* one row, in labelled groups, that scrolls sideways: the map stays visible */
  $('warui').classList.add('war');$('vill').classList.add('warm');
  const grp=(t,h)=>h?`<div class="wgrp"><i>${t}</i>${h}</div>`:'';
  /* once every troop is on the field, their buttons give their place to the cards */
  const anyLeft=R.en.some(e=>!e.hero&&e.t0===Infinity);
  setH($('warui'),(anyLeft?grp('Troupes',tys.map(t=>{const n=R.en.filter(e=>e.ty===t&&e.t0===Infinity).length;return `<button data-wm="t:${t}" class="${R.mode==='t:'+t?'on':''} ${n?'':'off'}"><b>${n}</b><small>${TRP[t].n}</small></button>`}).join(''))
  :'')+grp('Lumi',`<button data-wm="hero" class="${R.mode==='hero'?'on':''} ${me&&me.dead?'off':''}">${heroImg(curForm())}<small>${!me||me.t0===Infinity?'Placer':me.dead?'K.O.':'Diriger'}</small></button>`)
  +grp(`Cartes ⚡${Math.floor(R.nrg)}`,(R.hand||[]).map(i=>{const c=CBYID[R.cards[i]];if(!c)return '';const e=CEF[cdEff(c)];return `<button data-wm="cd:${i}" class="wcard r${c.r} ${R.mode==='cd:'+i?'on':''} ${R.nrg<e.c?'off':''}"><b>⚡${e.c}</b><small>${e.n}</small></button>`}).join('')+(R.cards&&R.cards.length?`<span class="wnrg"><i style="height:${Math.round(100*R.nrg/NRGMAX)}%"></i></span>`:''))
  +grp('Capacités',sk.map(k=>`<button data-wm="sp:${k}" class="${R.mode==='sp:'+k?'on':''} ${R.used[k]?'off':''}">${i3('sk_'+k,icon(SKILLS[k].i,'#ffd23f','#000'))}<small>${SKILLS[k].s}</small></button>`).join('')));
}
/* leave before the attack starts: nothing is lost, nothing is recorded */
function warCancel(){const R=RS;if(!R||!R.war||!R.scout||R.over)return;R.over=true;warRanges(false);raidCleanVis();S.vil=WAR.saved;WAR=null;RS=null;vGrid();vBuildBg();syncV3();save();vRender();sfx('ui');vToast('Attaque annulée')}
function warMode(m){
  const R=RS;if(!R||!R.war||R.over)return;
  if(m==='cancel'){warCancel();return}
  if(m.startsWith('cd:')){const i=+m.slice(3),c=CBYID[R.cards[i]];if(!c||!R.hand.includes(i))return;const e=CEF[cdEff(c)];if(R.nrg<e.c){vToast(`Pas assez d'énergie : ⚡${e.c}`);sfx('miss');return}if(e.z){R.mode=m;vToast(e.n+' : '+e.d);sfx('ui');warUI()}else cdPlay(i,0,0);return}
  if(m.startsWith('t:')){R.mode=m;sfx('ui');warUI();vToast('Touche le bord de l\'île pour envoyer : '+TRP[m.slice(2)].n);return}
  if(m==='undo'){if(!R.scout)return;for(const e of R.en)e.t0=Infinity;warPrepVis();R.mode='troops';sfx('ui');warUI();vToast('Troupes retirées');return}
  if(m==='go'){R.scout=false;warRanges(false);warPrepVis(true);try{lvAtkStart(R)}catch(e){}{const t0=['pk','pr','pb','pm','pz','pf'].find(t=>R.en.some(e=>e.ty===t));if(t0)R.mode='t:'+t0}sfx('boss');vToast('Touche l\'eau au bord de l\'île pour envoyer tes troupes, fais entrer Lumi et pose tes sorts !');warUI();return}
  if(m.startsWith('sp:')){const k=m.slice(3);if(R.used[k]){vToast('Sort déjà utilisé dans cette attaque');return}const t=wspT(k);
    R.mode=m;vToast(WSPD[t])
  }else{R.mode=m;if(m==='hero'){const me=R.en.find(e=>e.hero);vToast(me&&me.t0!==Infinity?'Touche un bâtiment ou un endroit : Lumi y va':'Touche le bord de l\'île pour faire entrer Lumi')}}
  sfx('ui');warUI();
}
function warTap(x,z){
  const R=RS;if(!R||!R.war||R.over)return;const m=R.mode;
  /* while scouting only troops and Lumi can be placed (the spells and cards wait for the attack) */
  if(R.scout){if(m.startsWith('t:')){warDeploy(x,z,m.slice(2));warPrepVis();warUI()}else if(m==='hero'){const me=R.en.find(e=>e.hero);if(me&&me.t0===Infinity){const p=warEdge(x,z);if(!p)return;const [bx,bz]=hx(...p);me.q=p[0];me.r=p[1];me.x=bx;me.z=bz;me.t0=0;raidPuff(bx,bz,0xffd23f,1.2);sfx('evolve');R.mode='troops';warPrepVis();warUI()}}else vToast('Choisis une troupe en bas, puis touche le bord de l\'île');return}
  if(m==='troops'){warDeploy(x,z);return}
  if(m.startsWith('t:')){warDeploy(x,z,m.slice(2));warUI();return}
  if(m.startsWith('cd:')){cdPlay(+m.slice(3),x,z);return}
  if(m==='hero'){const me=R.en.find(e=>e.hero);if(!me||me.dead)return;
    if(me.t0===Infinity){const p=warEdge(x,z);if(!p)return;const [bx,bz]=hx(...p);me.q=p[0];me.r=p[1];me.x=bx;me.z=bz;me.t0=R.t;raidPuff(bx,bz,0xffd23f,1.2);sfx('evolve');warUI();return}
    let best=null,bd=1.6;for(const b of R.bl){if(b.dead)continue;const [bx,bz]=hx(b.q,b.r),d=Math.hypot(bx-x,bz-z);if(d<bd){bd=d;best=b}}
    if(best){me.tgtB=best;me.dest=null;const [bx,bz]=hx(best.q,best.r);raidPuff(bx,bz,0xff4d6d,.7)}else{me.tgtB=null;me.dest={x,z};raidPuff(x,z,0xffd23f,.5)}sfx('ui');return}
  if(m.startsWith('sp:')){const k=m.slice(3),t=wspT(k);R.used[k]=1;R.mode='troops';
    if(t==='dmg'){const dmg=R.F*220;for(const b of R.bl){if(b.dead)continue;const [bx,bz]=hx(b.q,b.r);if(Math.hypot(bx-x,bz-z)<2.2)raidDmgBld(R,b,dmg)}raidPuff(x,z,0xff7a2e,2.6);sfx('boom');shakeV()}
    const inZ=(px,pz)=>Math.hypot(px-x,pz-z)<SPR3;
    if(t==='frz'){let n=0;for(const b of R.bl){if(b.dead||!TOW[b.t])continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz)){b.frzT=R.t+6;n++}}raidPuff(x,z,0x7cf5ff,SPR3);sfx('skill');vToast(n?`${n} tour${n>1?'s':''} gelée${n>1?'s':''} 6 s`:'Aucune tour dans la zone')}
    if(t==='buff'){for(const e of R.en)if(e.on&&!e.dead&&inZ(e.x,e.z)){e.bufT=R.t+8;raidPuff(e.x,e.z,0xffc93c,.8)}raidPuff(x,z,0xffc93c,SPR3);sfx('skill')}
    if(t==='heal'){for(const e of R.en)if(e.on&&!e.dead&&inZ(e.x,e.z)){e.hp=Math.min(e.max,e.hp+e.max*.5);raidPuff(e.x,e.z,0x5fd068,.8)}raidPuff(x,z,0x5fd068,SPR3);sfx('claim')}
    if(t==='jump'){for(const e of R.en)if(e.on&&!e.dead&&inZ(e.x,e.z))e.jumpT=R.t+8;raidPuff(x,z,0xb07cff,SPR3);sfx('skill');R.field=null}
    if(t==='quake'){for(const b of R.bl){if(b.dead||b.t!=='wall')continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz))raidDmgBld(R,b,b.max*.5)}raidPuff(x,z,0x9a7a5a,SPR3);sfx('boom');shakeV();R.field=null}
    warUI()}
}
/* blue flags on the shore where troops wait (a gold ring where Lumi waits); removed when the attack starts */
function warPrepVis(clear){if(!V3)return;if(V3.prepG){freeObj(V3.prepG);V3.prepG=null}if(clear||!RS||!RS.scout)return;
  const T=V3.T,g=new T.Group(),pts=new Map();for(const e of RS.en){if(e.t0===Infinity)continue;const k=e.q+','+e.r;const o=pts.get(k)||{x:e.x,z:e.z,n:0,h:0};if(e.hero)o.h=1;else o.n++;pts.set(k,o)}
  for(const o of pts.values()){model('flag_blue').then(m=>{if(V3.prepG!==g)return;m.position.set(o.x,0,o.z);m.scale.setScalar(1.3);g.add(m)}).catch(()=>{});
    const ring=new T.Mesh(new T.RingGeometry(.35,.55,24),new T.MeshBasicMaterial({color:o.h?0xffd23f:0x7cf5ff,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(o.x,.1,o.z);g.add(ring);}
  V3.prepG=g;V3.scene.add(g)}
function warEdge(x,z){let best=null,bd=Infinity;for(const [q,r] of BORDER){const [hx1,hz1]=hx(q,r),d=Math.hypot(hx1-x,hz1-z);if(d<bd){bd=d;best=[q,r]}}return best}
function warHeroStep(R,e,dt){
  const H=R.hero,bf=R.buffT>R.t||e.bufT>R.t?2:1;e.moving=false;
  if(H&&!H.dead&&Math.hypot(e.x-H.x,e.z-H.z)<1.1){e.atk=null;e.fightH=true;e.ry=Math.atan2(H.x-e.x,H.z-e.z);e.hcd=(e.hcd||0)-dt;if(e.hcd<=0){e.hcd=.6;raidDmgHero(R,e.dps*.6*bf)}return}
  e.fightH=false;let tg=e.tgtB&&!e.tgtB.dead?e.tgtB:null;
  if(!tg&&!e.dest){let bd=Infinity;for(const x of R.bl){if(x.dead||x.t==='wall')continue;const [bx,bz]=hx(x.q,x.r),d=Math.hypot(bx-e.x,bz-e.z);if(d<bd){bd=d;tg=x}}}
  if(tg){const [bx,bz]=hx(tg.q,tg.r),dx=bx-e.x,dz=bz-e.z,d=Math.hypot(dx,dz);e.ry=Math.atan2(dx,dz);
    if(d>1.05){const st=Math.min(d-1,e.sp*2*dt);e.x+=dx/d*st;e.z+=dz/d*st;e.atk=null;e.moving=true}
    else{e.atk=tg;e.cd=(e.cd||0)-dt;if(e.cd<=0){e.cd=.6;raidDmgBld(R,tg,e.dps*.6*bf*(tg.t==='wall'?2:1))}}}
  else if(e.dest){const dx=e.dest.x-e.x,dz=e.dest.z-e.z,d=Math.hypot(dx,dz);e.ry=Math.atan2(dx,dz);e.atk=null;if(d<.1)e.dest=null;else{e.moving=true;const st=Math.min(d,e.sp*2*dt);e.x+=dx/d*st;e.z+=dz/d*st}}
}
function warDeploy(x,z,ty){
  const R=RS;if(!R||!R.war||R.over)return;const left=R.en.filter(e=>e.t0===Infinity&&!e.hero&&(!ty||e.ty===ty));if(!left.length){vToast(ty?'Plus de '+TRP[ty].n.toLowerCase()+' à envoyer':'Toutes tes troupes sont déjà envoyées');return}
  let best=null,bd=Infinity;for(const [q,r] of BORDER){const [hx1,hz1]=hx(q,r),d=Math.hypot(hx1-x,hz1-z);if(d<bd){bd=d;best=[q,r]}}
  if(!best)return;const [bx,bz]=hx(...best);
  /* placed while scouting: they enter one after another once the attack starts */
  const base=R.scout?R.en.filter(e=>!e.hero&&e.t0!==Infinity).length*.15:R.t;
  left.slice(0,ty&&TRP[ty].pl>=3?1:3).forEach((e,i)=>{e.q=best[0];e.r=best[1];e.x=bx;e.z=bz;e.t0=base+i*.35});raidPuff(bx,bz,0x7cf5ff,1);sfx('ui');vib(10);
}
/* ---------- story mode: the villages taken by the Bone King's army, freed one after another ---------- */
const STORY=[
  {n:'Les plaines envahies',d:'L\'armée du Roi d\'os a pris les villages autour de chez toi.',v:['Hameau des Os','Moulin hanté','Ferme des Corbeaux','Pont des Squelettes','Fort du Sergent d\'os']},
  {n:'La forêt des ombres',d:'Sous les grands arbres, les squelettes se cachent et tendent des pièges.',v:['Clairière maudite','Campement des pillards','Tour du guetteur','Village des lianes','Bastion de la Liche verte']},
  {n:'Le désert brûlant',d:'Les oasis sont tombées une à une. Leurs puits sont gardés par des catapultes.',v:['Oasis perdue','Caravane volée','Puits des sables','Cité ensablée','Palais du Roi des sables']},
  {n:'Les glaces éternelles',d:'Le froid a figé les villages du nord, et leurs murailles sont épaisses.',v:['Camp gelé','Port pris par les glaces','Village du blizzard','Citadelle de givre','Forteresse du Roi givré']},
  {n:'Les cryptes',d:'Sous la terre, les morts ne dorment plus. Les remparts y sont doubles.',v:['Cimetière ouvert','Chapelle hantée','Catacombes','Nécropole','Donjon de la Liche']},
  {n:'Le château du Roi d\'os',d:'Le cœur de l\'armée d\'os. Libère-le pour briser le premier général du Roi-Liche.',v:['Avant-poste noir','Remparts d\'os','Cour des ombres','Tour du Roi','Trône du Roi d\'os']},
  /* after the Bone King, his master: the Lich King, whose defeat rekindles the Star (as the prologue tells) */
  {n:'Le volcan des éclats',d:'Le Roi d\'os vaincu, le Roi-Liche envoie ses dernières troupes au volcan, là où les éclats de l\'Étoile ont enflammé la roche.',v:['Coulée de lave','Forge des cendres','Mine d\'éclats','Caldeira','Bastion du Seigneur des braises']},
  {n:'La Citadelle du Néant',d:'La forteresse du Roi-Liche, au-delà du ciel éteint. Bats-le pour rallumer l\'Étoile.',v:['Pont du Néant','Jardins noirs','Bibliothèque interdite','Salle des liches','Trône du Roi-Liche']}];
const STN=STORY.length*5,storyName=i=>STORY[Math.floor(i/5)].v[i%5];
const stGet=()=>{if(!S.story||typeof S.story!=='object')S.story={best:{}};if(!S.story.best)S.story.best={};return S.story};
const stOpen=i=>i===0||(stGet().best[i-1]||0)>=1;
/* each village is drawn the same way every time (seeded), and grows with the stage: castle level, more towers, wall rings */
function storyVillage(i){
  const R2=rng(7919*(i+1)+13),H=i<30?Math.min(15,1+Math.floor(i*14/29)):15,big=i>=15;
  const lv=()=>i>=30?H:Math.max(1,Math.min(H,H-1+Math.floor(R2()*2))),K=t=>BWIRE.indexOf(t);
  const ring=r=>{const o=[];for(let q=-r;q<=r;q++)for(let r2=-r;r2<=r;r2++)if(hdist(q,r2)===r)o.push([q,r2]);return o};
  const shuffle=a=>{for(let k=a.length-1;k>0;k--){const j=Math.floor(R2()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
  const b=[[K('hall'),0,0,H]];
  /* defenses and other buildings, the defenses closest to the castle */
  const def=[];const add=(t,n)=>{for(let k=0;k<n;k++)def.push(t)};
  add('mage',i>=4?Math.min(4,1+Math.floor((i-4)/6)):0);add('cata',i>=10?Math.min(3,1+Math.floor((i-10)/7)):0);
  add('archer',Math.min(8,1+Math.floor(i/3)));add('frost',i>=14?Math.min(3,1+Math.floor((i-14)/8)):0);add('ballista',i>=18?Math.min(2,1+Math.floor((i-18)/10)):0);add('storm',i>=22?Math.min(2,1+Math.floor((i-22)/10)):0);add('trap',i>=6?Math.min(4,1+Math.floor((i-6)/6)):0);
  /* the Lich King's lands: more towers each village */
  if(i>=30){add('mage',2+Math.floor((i-30)/3));add('cata',2+Math.floor((i-30)/4));add('archer',4+Math.floor((i-30)/2));add('trap',2)}
  const fill=shuffle(['home','mine','barracks','market','tavern','forge','windmill','church','well','store','home','mine','camp','lumbermill'].filter(t=>BKEYS.includes(t))).slice(0,Math.min(14,3+Math.floor(i/2)));
  const slots=shuffle(ring(1)).concat(shuffle(ring(3)),big?shuffle(ring(5)):[]);
  for(const t of def.concat(fill)){const p=slots.shift();if(!p)break;b.push([K(t),p[0],p[1],t==='trap'?Math.min(lv(),4):lv()])}
  /* wall rings: a few gaps at first, closed later; a second ring in the late chapters */
  const wl=i>=30?H-1:Math.max(1,H-2);
  if(i>=2){const w=shuffle(ring(2)),gaps=Math.max(0,4-Math.floor(i/4));w.slice(gaps).forEach(([q,r])=>b.push([K('wall'),q,r,wl]))}
  if(big){const w=shuffle(ring(4)),gaps=Math.max(0,6-Math.floor((i-15)/3));w.slice(gaps).forEach(([q,r])=>b.push([K('wall'),q,r,Math.max(1,wl-1)]))}
  return {n:storyName(i),v:2,b,ex:big?2:0,pc:[],h:H,l:5+i*4,st:Math.floor(i/6),f:['guerrier','mage','rodeur'][i%3],story:i};
}
function storyHtml(){const st=stGet();let h=`<div class="vs-h"><div><h3>Mode histoire</h3><span class="lv">${Object.values(st.best).filter(x=>x>0).length} / ${STN} villages libérés</span></div><button class="vx" data-vclose aria-label="Fermer">✕</button></div>
  <p class="note">L'armée du Roi d'os, au service du Roi-Liche, a pris les villages du royaume. Attaque-les avec ton armée (réglée dans « Amis ») pour les libérer, un par un. Chaque village libéré ouvre le suivant.</p>`;
  STORY.forEach((c,ci)=>{const open=stOpen(ci*5);h+=`<div class="stch ${open?'':'off'}"><b>Chapitre ${ci+1} · ${c.n}</b><small>${c.d}</small><div class="stv">${c.v.map((n,k)=>{const i=ci*5+k,o=stOpen(i),bs=st.best[i]||0,H=storyVillage(i).h;
    return `<button class="stn ${o?'':'off'} ${bs?'done':''} ${k===4?'boss':''}" data-story="${i}" ${o?'':'disabled'}><b>${k===4?'Boss · ':''}${n}</b><small>Château ${H} · ${'★'.repeat(bs)}${'☆'.repeat(3-bs)}</small></button>`}).join('')}</div></div>`});
  return h}
function storyAttack(i){if(!stOpen(i)||RS)return;if(!V3){vToast('Le village se charge encore…');return}vSheet='';warStart(storyVillage(i))}
/* daily challenge (1.11): the same village and the same army for everybody today; 3 tries; the best score is sent with the stats
   (no server change) and ranked in the "Défi du jour" tab. Score: stars ×1000 + destruction ×10 + seconds left */
const DJT=3,djDay=()=>dayKey();
function djGet(){if(!S.dj||S.dj.d!==djDay())S.dj={d:djDay(),best:0,n:0};return S.dj}
function djSeed(){let h=0;for(const c of djDay())h=(h*31+c.charCodeAt(0))>>>0;return h}
function djVillage(){const i=12+djSeed()%22,o=storyVillage(i);delete o.story;return Object.assign(o,{n:'Défi du jour',dj:1})}
function djArmy(){const sd=djSeed(),a={pk:14+sd%7,pr:6+(sd>>3)%6,pb:4+(sd>>6)%5,pm:(sd>>9)%4},tys=[];for(const k of ['pk','pb','pr','pm'])for(let i=0;i<(a[k]||0);i++)tys.push(k);return {tys,F:1.35**8,a}}
function djHtml(){const g=djGet();return `<div class="djbox"><div><b>Défi du jour</b><small>Même village et même armée pour tous · ${Math.max(0,DJT-g.n)} essai${DJT-g.n>1?'s':''} restant${DJT-g.n>1?'s':''}${g.best?` · ton record : ${g.best}`:''}</small></div><button class="claim" data-djgo ${g.n>=DJT?'disabled':''}>Jouer</button></div>`}
function djStart(){const g=djGet();if(g.n>=DJT){vToast('Plus d\'essai aujourd\'hui : reviens demain');return}if(RS||!V3){vToast('Le village se charge encore…');return}g.n++;dirty=true;vSheet='';warStart(djVillage())}
function djEnd(R){warRanges(false);const cnt=R.bl.filter(x=>x.t!=='wall'),dest=cnt.filter(x=>x.dead).length,pct=Math.round(dest/Math.max(1,cnt.length)*100),hall=R.bl.find(x=>x.t==='hall');
  const stars=(hall&&hall.dead?1:0)+(pct>=50?1:0)+(pct>=100?1:0),score=stars*1000+pct*10+Math.max(0,Math.round(R.T-R.t)),g=djGet(),rec=score>g.best;if(rec)g.best=score;
  endFx(stars>=1,rec?'Nouveau record du jour !':'Défi terminé',stars);
  setTimeout(()=>{raidCleanVis();S.vil=WAR.saved;WAR=null;RS=null;vGrid();vBuildBg();syncV3();save();vSheet='';vRender();if(S.acct)onlUpload(true).catch(()=>{});
    const sv=[0,1,2].map(k=>`<span class="rs ${k<stars?'on':''}">★</span>`).join('');
    showModal(`<h2>Défi du jour</h2><div class="rstars">${sv}</div><p><b>${pct} %</b> détruit · score <b>${score}</b>${rec?' (record !)':''}</p><p class="note">Meilleur score aujourd'hui : ${g.best} · essais restants : ${Math.max(0,DJT-g.n)}. Compare-toi dans Amis &gt; Classement &gt; Défi du jour.</p><button class="big" data-close>D'accord</button>`)},1400)}
function storyEnd(R){warRanges(false);
  const o=WAR.o,i=o.story,st=stGet(),cnt=R.bl.filter(x=>x.t!=='wall'),dest=cnt.filter(x=>x.dead).length,pct=Math.round(dest/Math.max(1,cnt.length)*100),hall=R.bl.find(x=>x.t==='hall');
  const stars=(hall&&hall.dead?1:0)+(pct>=50?1:0)+(pct>=100?1:0),old=st.best[i]||0,nw=Math.max(0,stars-old);if(stars>=1){wfAdd(2);wkAdd('a',1)}
  /* rewards: each star is paid once; replays give a little stone */
  const per=Math.round(60*1.22**i*(wevOn('story')?2:1)),stn=nw*per+(stars?Math.round(per*.15*stars):0),strs=3*nw;let pk='';
  if(stars>old){st.best[i]=stars;seaAdd(5*(stars-old))}
  if(!old&&stars&&i%5===4){if(i>=10){S.epacks=(S.epacks||0)+1;pk='Paquet épique'}else{S.packs=(S.packs||0)+1;pk='Paquet de cartes'}}
  const fin=!old&&stars&&i===STN-1;if(fin){S.epacks=(S.epacks||0)+3;S.stars+=100;st.done=Date.now()}
  S.stone=(S.stone||0)+stn;S.stars+=strs;
  endFx(stars>=1,stars?(old?'Village repris !':'Village libéré !'):'Attaque repoussée…',stars);
  setTimeout(()=>{raidCleanVis();S.vil=WAR.saved;WAR=null;RS=null;vGrid();vBuildBg();syncV3();save();vSheet='story';vRender();
    const sv=[0,1,2].map(k=>`<span class="rs ${k<stars?'on':''}">★</span>`).join(''),next=i+1<STN&&stars&&!old?storyName(i+1):'';
    showModal(`<h2>${stars?(old?'Village repris !':'Village libéré !'):'Attaque repoussée…'}</h2><div class="rstars">${sv}</div><p><b>${o.n}</b> : <b>${pct} %</b> détruit.</p>${cuHtml(R)}
      <div class="chips" style="justify-content:center;margin:8px 0">${stn?`<span>${STONE}+${fmt(stn)}</span>`:''}${strs?`<span>${STAR}+${strs}</span>`:''}${pk?`<span>${pk}</span>`:''}</div>
      ${fin?`<h3 style="margin:10px 0 4px">L'Étoile brille de nouveau !</h3><p class="plx">Le Roi-Liche est tombé. Sa citadelle s'effondre et, au-dessus du royaume, l'Étoile se rallume. Lumi rentre au village, acclamé par tous… mais au loin, d'autres éclats brillent encore.</p><div class="chips" style="justify-content:center;margin:8px 0"><span>${mpk(1)}3 paquets épiques</span><span>${STAR}+100</span></div>`:''}${next?`<p class="note">Nouveau village à libérer : <b>${next}</b>.</p>`:stars<3?`<p class="note">Reviens avec une armée plus forte pour gagner ${3-stars} étoile${3-stars>1?'s':''} de plus.</p>`:''}<button class="big" data-close>D'accord</button>`)},1400)}
function warEnd(R){if(WAR&&WAR.o.dj){djEnd(R);return}if(WAR&&WAR.o.story!==undefined){storyEnd(R);return}warRanges(false);
  const online=!!(WAR&&WAR.o.onlineId);
  const cnt=R.bl.filter(x=>x.t!=='wall'),dest=cnt.filter(x=>x.dead).length,pct=Math.round(dest/Math.max(1,cnt.length)*100),hall=R.bl.find(x=>x.t==='hall');
  const stars=(hall&&hall.dead?1:0)+(pct>=50?1:0)+(pct>=100?1:0),n=WAR.foe;if(stars>=1){wfAdd(2);wkAdd('a',1)}try{lvAtkEnd(R,stars,pct)}catch(e){}
  if(!S.war)S.war={};if(!S.warRes)S.warRes={};const w=S.war[n]||{};w.me={s:stars,p:pct};S.war[n]=w;S.warRes[n]={s:stars,p:pct};
  const stn=stars*Math.round(40+25*Math.max(1,WAR.o.h||1));S.stone=(S.stone||0)+stn;
  {const k=WAR.o.onlineId&&wevOn('online')?2:1;S.stars+=stars*2*k;S.dust=(S.dust||0)+20*stars*k}if(stars>=1&&WAR.o.onlineId){S.stats.onlWins=(S.stats.onlWins||0)+1;seaAdd(4+3*stars)}
  if(WAR.o.onlineId&&S.acct){const base={p_id:S.acct.id,p_secret:S.acct.secret,p_defender:WAR.o.onlineId,p_stars:stars,p_pct:pct};
    /* the stricter check (army size against the saved castle, fight length, daily limit) once the server has v2.0; the older one otherwise */
    sbRpc('record_attack2',Object.assign({p_army:armyUsed(armyGet()),p_secs:Math.round(R.t||0)},base)).catch(e=>{if(/record_attack2|function|schema|not find|404/i.test(String(e.message)))return sbRpc('record_attack',base);throw e})
      .then(()=>onlRefresh(true)).catch(e=>vToast('Résultat non envoyé : '+e.message))}
  endFx(stars>=1,stars>=1?'Victoire !':'Défaite…',stars);
  setTimeout(()=>{raidCleanVis();S.vil=WAR.saved;WAR=null;RS=null;vGrid();vBuildBg();syncV3();save();vRender();
    const sv=[0,1,2].map(i=>`<span class="rs ${i<stars?'on':''}">★</span>`).join('');
    showModal(`<h2>${stars?'Attaque réussie !':'Attaque repoussée…'}</h2><div class="rstars">${sv}</div><p>Village de <b>${n}</b> : <b>${pct} %</b> détruit.</p>${cuHtml(R)}
      <div class="chips" style="justify-content:center;margin:8px 0">${stn?`<span>${STONE}+${fmt(stn)}</span>`:''}<span>${STAR}+${stars*2}</span><span>+${20*stars} poussière</span></div>
      ${online?`<p class="note">Ton attaque est enregistrée : ${n} la verra en ouvrant le jeu et pourra riposter.</p>`:`${warMatch(n)}<p class="note">Envoie maintenant ton code à ${n} (bouton « Partager mon village ») : il pourra t'attaquer à son tour, et le jeu comparera vos résultats.</p>`}<button class="big" data-close>D'accord</button>`)},1400);
}
function warMatch(n){const w=S.war&&S.war[n];if(!w||!w.me||!w.them)return w&&w.me?`<p class="note">En attente de l'attaque de ${n} sur ton village.</p>`:'';
  const a=w.me,b=w.them,win=a.s>b.s||(a.s===b.s&&a.p>b.p),eq=a.s===b.s&&a.p===b.p;
  if(win&&w.paid!==JSON.stringify([a,b])){w.paid=JSON.stringify([a,b]);S.packs=(S.packs||0)+1;toast('Guerre gagnée : +1 paquet','')}
  return `<p class="wmatch ${win?'w':eq?'':'l'}">Toi ${a.s}★ ${a.p} % · ${n} ${b.s}★ ${b.p} % → <b>${eq?'Égalité':win?'Tu gagnes la guerre !':n+' gagne la guerre'}</b></p>`}
/* ---------- online accounts (Supabase): players list, attacks without codes ---------- */
const SB='https://iilyaburazauktqtxbim.supabase.co',SBK='sb_publishable_9g0Cwyrqr1enU96KbSCjdw_GluLyII7';
async function sbq(path,opt={}){const r=await fetch(SB+path,Object.assign({headers:{apikey:SBK,'Content-Type':'application/json'}},opt));const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}if(!r.ok)throw new Error((j&&j.message)||('HTTP '+r.status));return j}
const sbRpc=(fn,args)=>sbq('/rest/v1/rpc/'+fn,{method:'POST',body:JSON.stringify(args)});
let ONL={players:null,atk:null,err:null,busy:false,t:0,lastUp:0,v15:false,clans:[],sent:[],lb:'z'};
const weekId=()=>Math.floor((Date.now()/864e5+3)/7);
function wkBoss(){if(!S.wkb||S.wkb.w!==weekId())S.wkb={w:weekId(),n:0};S.wkb.n++}
/* weekly counters, sent with the stats: they feed the clan quests and the weekly infinite ranking (no server change needed) */
function wkc(){if(!S.wkc||S.wkc.w!==weekId())S.wkc={w:weekId(),d:0,r:0,i:0,a:0};return S.wkc}
function wkAdd(k,n,max){const c=wkc();c[k]=max?Math.max(c[k]||0,n):(c[k]||0)+n;dirty=true}
const myStats=()=>{const c=wkc(),dj=S.dj&&S.dj.d===dayKey()?S.dj.best:0;return {dj,dd:dayKey(),z:S.stats.zmax||S.maxZone,d:S.def.cleared||0,inf:(S.def.rec&&S.def.rec.inf)||0,lvl:S.lvl,w:weekId(),wb:S.wkb&&S.wkb.w===weekId()?S.wkb.n:0,wd:c.d,wr:c.r,wi:c.i,wa:c.a,ws:c.s||0}};
/* clan quests: one more goal each week, after the 300 bosses */
const CQ=[{k:'wd',n:'défenses gagnées',g:60},{k:'wr',n:'raids de squelettes repoussés',g:25},{k:'wi',n:'paliers en mode infini (meilleur de chacun)',g:40},{k:'wa',n:'attaques gagnées (histoire et en ligne)',g:30}];
const cqNow=()=>CQ[((weekId()%CQ.length)+CQ.length)%CQ.length];
function myVillageObj(){const b=S.vil.b.filter(x=>!isDeco(x.t)&&x.l>0).map(x=>[BWIRE.indexOf(x.t),x.q,x.r,x.l]);return{v:2,n:S.acct?S.acct.name:(S.pname||'Lumi'),b,ex:S.vil.ex||0,pc:S.vil.pc||[],f:curForm(),l:S.lvl,st:stage(),h:hallL()}}
async function onlRegister(name){
  name=(name||'').trim().slice(0,16);if(name.length<2){vToast('Pseudo trop court (2 lettres minimum)');return}
  const sec=Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,'0')).join('');
  try{ONL.busy=true;vRender();const id=await sbRpc('register_player',{p_name:name,p_secret:sec});S.acct={id,secret:sec,name,seen:new Date().toISOString()};S.pname=name;save();await onlUpload(true);cloudBackup(true);vToast('Compte créé : bienvenue '+name+' !');sfx('evolve');setTimeout(()=>showModal(`<h2>Compte créé !</h2><p>Ta partie est maintenant sauvegardée en ligne automatiquement.</p><p>Note ton <b>code de récupération</b> pour retrouver ta partie sur un autre téléphone (Réglages → Sauvegarde) :</p><div class="rcode">${fmtCode(sec)}</div><button class="vb2" data-ccopy>Copier le code</button><button class="big" data-close style="margin-top:10px">C'est noté</button>`),400);await onlRefresh(true)}
  catch(e){vToast(/duplicate|unique/i.test(e.message)?'Ce pseudo est déjà pris':'Connexion impossible : '+e.message);sfx('miss')}
  finally{ONL.busy=false;vRender()}
}
async function onlUpload(force){
  if(!S.acct||WAR||(RS&&RS.war)||VED)return;if(!force&&Date.now()-ONL.lastUp<60000)return;ONL.lastUp=Date.now();
  try{await sbRpc('save_village',{p_id:S.acct.id,p_secret:S.acct.secret,p_village:myVillageObj(),p_power:Math.max(0,Math.round(duelPow()))})}catch(e){ONL.err=e.message}
  if(ONL.v15)try{await sbRpc('save_stats',{p_id:S.acct.id,p_secret:S.acct.secret,p_stats:myStats()})}catch(e){}
}
async function onlRefresh(force,manual){try{lvMine()}catch(e){}
  if(ONL.busy&&!force)return;if(!force&&Date.now()-ONL.t<20000)return;if(ONL.loading)return;ONL.t=Date.now();ONL.loading=true;if($('vill').classList.contains('on'))vRender();
  try{const at=sbq('/rest/v1/attacks?select=attacker,defender,stars,pct,created_at&order=created_at.desc&limit=300');let pl;
    /* the 1.5 server update adds stats, clans and gifts; without it the older list still works */
    try{pl=await sbq('/rest/v1/public_players?select=id,name,power,updated_at,stats,clan&order=power.desc&limit=100');ONL.v15=true}catch(e){ONL.v15=false;pl=await sbq('/rest/v1/public_players?select=id,name,power,updated_at&order=power.desc&limit=50')}
    ONL.players=pl;ONL.atk=await at;ONL.err=null;try{onlDefCheck()}catch(e){console.error(e)}
    if(ONL.v15&&S.acct){{const me=pl.find(p=>p.id===S.acct.id);if(me&&me.clan)await cbLoad(me.clan)}const [cl,sent]=await Promise.all([sbq('/rest/v1/clans?select=id,name').catch(()=>[]),sbRpc('sent_gifts_today',{p_id:S.acct.id}).catch(()=>[])]);ONL.clans=cl||[];ONL.sent=(sent||[]).map(x=>typeof x==='string'?x:x.sent_gifts_today||Object.values(x)[0]);
      onlUpload(true);
      const got=await sbRpc('claim_gifts',{p_id:S.acct.id,p_secret:S.acct.secret}).catch(()=>[]);
      if(got&&got.length){S.stars+=5*got.length;const el=biome(S.maxZone).el;S.ess[el]+=3*got.length;S.stats.essG+=3*got.length;dirty=true;save();
        showModal(`<h2>Cadeaux reçus !</h2><p>${got.map(g=>String(g.sender_name||'Un ami').replace(/</g,'')).join(', ')} ${got.length>1?'t\'ont':'t\'a'} envoyé un cadeau.</p><div class="chips" style="justify-content:center;margin:8px 0"><span>${STAR}+${5*got.length}</span><span>${elIcon(el)}+${3*got.length}</span></div><button class="big" data-close>Merci !</button>`)}}}
  catch(e){ONL.err=e.message}
  ONL.loading=false;if(manual)vToast(ONL.err?'Connexion impossible':'Liste des joueurs à jour');
  if($('vill').classList.contains('on'))vRender();
}
const pName=id=>{const p=ONL.players&&ONL.players.find(x=>x.id===id);return p?p.name:'?'};
function onlNews(){
  if(!S.acct||!ONL.atk)return;const seen=S.acct.seen||'';const mine=ONL.atk.filter(a=>a.defender===S.acct.id&&a.created_at>seen);
  if(!mine.length)return;S.acct.seen=mine[0].created_at;save();
  showModal(`<h2>Ton village a été attaqué !</h2>${mine.slice(0,5).map(a=>`<p><b>${pName(a.attacker).replace(/</g,'')}</b> : ${a.stars}★, ${a.pct} % détruit</p>`).join('')}<p class="note">Va au village, bouton « Amis », pour riposter.</p><button class="big" data-close>Riposter plus tard</button>`);
}
function onlMatch(oid){
  const me=S.acct.id,a=ONL.atk||[],mine=a.find(x=>x.attacker===me&&x.defender===oid),their=a.find(x=>x.attacker===oid&&x.defender===me);
  if(!mine&&!their)return '';
  const f=x=>x?`${x.stars}★ ${x.pct} %`:'—';let res='';
  if(mine&&their){const w=mine.stars>their.stars||(mine.stars===their.stars&&mine.pct>their.pct),eq=mine.stars===their.stars&&mine.pct===their.pct;res=` → <b>${eq?'Égalité':w?'Tu mènes':'Il mène'}</b>`}
  return `<small>Toi ${f(mine)} · Lui ${f(their)}${res}</small>`;
}
async function onlAttack(id){
  try{vToast('Chargement du village…');const r=await sbq('/rest/v1/public_players?id=eq.'+id+'&select=id,name,village');const p=r&&r[0];
    if(!p||!p.village||!Array.isArray(p.village.b)||!p.village.b.length){vToast('Ce joueur n\'a pas encore de village');return}
    const o=Object.assign({},p.village,{n:p.name,v:2});if(!FORMS[o.f])o.f='egg';o.onlineId=p.id;warStart(o)}
  catch(e){vToast('Connexion impossible : '+e.message)}
}

/* ---------- clan boss: a shared boss each week, its HP are kept on the server ---------- */
let CB={row:null,err:null};
async function cbLoad(clan){try{const r=await sbq(`/rest/v1/clan_boss?clan=eq.${clan}&week=eq.${weekId()}&select=hp,max`);CB.row=r&&r[0]||null;CB.err=null}catch(e){CB.err=e.message}}
function cbHtml(clan,n){const r=CB.row,max=r?r.max:150*Math.max(1,n),hp=r?r.hp:max,dead=hp<=0,got=S.cbW===weekId(),d=S.cbD&&S.cbD.day===dayKey()?S.cbD.n:0;
  return `<div class="mis ${dead&&!got?'done':''}"><h3>Boss du clan : le Colosse d'os</h3><div class="bar"><i style="width:${Math.max(0,hp/max*100)}%;background:#ef3b4a"></i></div>
  <div class="ft"><span>${Math.ceil(hp)} / ${max} PV</span>${dead?(got?'<span>Vaincu ✓</span>':'<button class="claim" data-cbclaim>Récompense</button>'):`<button class="claim" data-cbgo ${d>=3||CH?'disabled':''}>Attaquer (${3-d}/3)</button>`}</div>
  <p class="note" style="margin:4px 0 0">Tous les membres frappent le même boss pendant la semaine : 30 secondes par attaque, 3 attaques par jour. Vaincu, il donne à chacun un paquet épique et 25 étoiles.</p></div>`}
function cbStart(){if(CH||!S.acct)return;const d=S.cbD&&S.cbD.day===dayKey()?S.cbD.n:0;if(d>=3)return;
  closeVillage();const c={k:'cb',cb:1,n:'Boss du clan',need:1,T:30,boss:true,hpM:8};const z=Math.max(5,Math.floor(S.maxZone/5)*5);
  CH={c,z,prev:S.zone,prevAuto:S.auto,kills:0,t:c.T,cbg:1};S.auto=false;S.zone=z;S.kills=0;applyBiome();spawn();$('chbar').classList.add('on');sfx('boss');toast('Le Colosse d\'os arrive : frappe-le 30 secondes !','');full=true}
async function cbEnd(){const f=M&&M.max?Math.max(0,Math.min(1,1-Math.max(0,M.hp)/M.max)):1,pts=Math.round(f*100)/10;
  S.zone=CH.prev;S.auto=CH.prevAuto;S.kills=0;CH=null;$('chbar').classList.remove('on');applyBiome();spawn();
  if(!S.cbD||S.cbD.day!==dayKey())S.cbD={day:dayKey(),n:0};S.cbD.n++;const g=goldOf(Math.max(1,S.maxZone))*goldMult()*20;S.gold+=g;S.stats.earned+=g;save();
  let msg='';try{const left=await sbRpc('hit_clan_boss',{p_id:S.acct.id,p_secret:S.acct.secret,p_dmg:pts});msg=left<=0?'Le Colosse d\'os est vaincu ! Récupère ta récompense dans le clan.':`Il lui reste ${Math.ceil(left)} PV.`}
  catch(e){msg=/trop tôt/.test(e.message)?'Attaque trop rapprochée : réessaie dans 10 minutes.':/aujourd/.test(e.message)?'Plus d\'attaque aujourd\'hui.':'Le serveur n\'a pas pu enregistrer le coup.'}
  showModal(`<h2>Attaque terminée</h2><p>Tu as infligé <b>${pts}</b> points au boss du clan.<br>${msg}</p><div class="chips" style="justify-content:center;margin:8px 0"><span>${COIN}+${fmt(g)}</span></div><button class="big" data-close>Continuer</button>`);sfx('claim');full=true}
/* ---------- notifications while the game is in the background (the page must stay open) ---------- */
let NTF=[];
function notifPlan(){NTF.forEach(clearTimeout);NTF=[];if(!S.opt.notif||!('Notification' in window)||Notification.permission!=='granted')return;
  const say=(t,b)=>{if(!document.hidden)return;navigator.serviceWorker&&navigator.serviceWorker.ready.then(r=>r.showNotification(t,{body:b,icon:'icon-192.png',tag:'ph-'+t})).catch(()=>{try{new Notification(t,{body:b,icon:'icon-192.png'})}catch(e){}})};
  const now=Date.now(),at=(ms,t,b)=>{if(ms>0&&ms<2**31)NTF.push(setTimeout(()=>say(t,b),ms))};
  S.vil&&S.vil.b.filter(b=>b.bt).forEach(b=>at(b.bt-now,'Construction terminée',`${BLD[b.t].n} niveau ${b.nl} est prêt !`));
  const R=S.vil&&S.vil.raid;if(R&&R.next&&!raidDone())at(R.next-now,'Les squelettes attaquent !','Un raid arrive sur ton village.');
  if(isXmas())at(new Date(new Date().setHours(24,0,5,0))-now,'Calendrier de l\'Avent','Une nouvelle case t\'attend.');
  if(S.labR&&S.labR.end)at(S.labR.end-now,'Recherche terminée',`${TRP[S.labR.k]?TRP[S.labR.k].n:'Ta troupe'} passe au niveau ${S.labR.to} !`);
  /* the first quarry to fill up, the end of the shield, and the next daily chest */
  if(S.vil){const t=S.vil.b.filter(b=>b.t==='mine'&&!b.bt&&!b.dmg&&b.l>0).map(b=>Math.max(0,(mineCap(b.l)-(b.st||0))/mineRate(b.l)*1000)).sort((a,b)=>a-b)[0];if(t>60000)at(t,'Carrière pleine','Une de tes carrières est pleine : récolte la pierre avant qu\'elle ne s\'arrête.')}
  if(S.shield&&S.shield>now)at(S.shield-now,'Bouclier terminé','Ton village n\'est plus protégé : les attaques peuvent de nouveau te faire perdre de la pierre.');
  if(S.dch&&S.dch.last===dayKey())at(new Date(new Date().setHours(24,0,10,0))-now,'Coffre du jour','Ton coffre du jour est prêt : garde ta série !');
  if(S.exp&&S.exp.t1>now)at(S.exp.t1-now,'Expédition terminée','Tes compagnons sont rentrés avec leur butin.');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)notifPlan();else{NTF.forEach(clearTimeout);NTF=[]}});
function lbHtml(){
  if(!ONL.v15)return '';const k=ONL.lb,ws=Date.now()-((Date.now()/864e5+3)%7)*864e5,ps=ONL.players||[];
  const val=p=>k==='j'?((p.stats||{}).dd===dayKey()?(p.stats.dj||0):0):k==='i'?((p.stats||{}).w===weekId()?(p.stats.wi||0):0):k==='s'?((p.stats||{}).w===weekId()?(p.stats.ws||0):0):k==='w'?(ONL.atk||[]).filter(a=>a.attacker===p.id&&Date.parse(a.created_at)>=ws).reduce((t,a)=>t+a.stars,0):k==='d'?((p.stats||{}).d||0):((p.stats||{}).z||0);
  const rows=ps.map(p=>({p,v:val(p)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,10);
  return `<h4 style="margin:10px 0 4px">Classement</h4><div class="seg lbseg">${[['z','Zone max'],['d','Défense'],['j','Défi du jour'],['i','Infini (semaine)'],['s','Siège (semaine)'],['w','Étoiles de guerre (semaine)']].map(([q,n])=>`<button class="${k===q?'on':''}" data-olb="${q}">${n}</button>`).join('')}</div>
    ${rows.length?rows.map((x,i)=>`<div class="wrow ${x.p.id===S.acct.id?'me':''}"><b>${i+1}. ${x.p.name.replace(/</g,'')}</b><span>${x.v}</span></div>`).join(''):'<p class="note">Pas encore de scores ici.</p>'}`;
}
function clanHtml(){
  if(!ONL.v15)return '<p class="note">Classement, cadeaux et clans arrivent dès que le serveur est mis à jour.</p>';
  const me=(ONL.players||[]).find(p=>p.id===S.acct.id),cid=me&&me.clan,ps=ONL.players||[];
  if(cid){const c=ONL.clans.find(x=>x.id===cid)||{name:'Mon clan'},mem=ps.filter(p=>p.clan===cid),tot=mem.reduce((t,p)=>t+((p.stats||{}).w===weekId()?(p.stats.wb||0):0),0),goal=300,done=tot>=goal,got=S.clanW===weekId();
    return `<h4 style="margin:10px 0 4px">Clan ${c.name.replace(/</g,'')}</h4><p class="note" style="margin:0 0 4px">${mem.map(p=>{const on=Date.now()-Date.parse(p.updated_at||0)<6e5;return `${on?'<i class="ondot" title="en ligne"></i>':''}${p.name.replace(/</g,'')}`}).join(', ')}</p>${lcHtml()}
      <div class="mis ${done&&!got?'done':''}"><h3>Objectif de la semaine : ${goal} boss ensemble</h3><div class="bar"><i style="width:${Math.min(100,tot/goal*100)}%"></i></div>
      <div class="ft"><span>${tot} / ${goal}</span>${done&&!got?'<button class="claim" data-oclanw>Récupérer (paquet épique)</button>':got?'<span>Récompense prise</span>':''}</div></div>
      ${(()=>{const q=cqNow(),t2=mem.reduce((t,p)=>t+((p.stats||{}).w===weekId()?(p.stats[q.k]||0):0),0),g2=q.g*Math.max(1,Math.ceil(mem.length/3)),d2=t2>=g2,got2=S.clanQ===weekId();return `<div class="mis ${d2&&!got2?'done':''}"><h3>Quête de clan : ${g2} ${q.n}</h3><div class="bar"><i style="width:${Math.min(100,t2/g2*100)}%"></i></div><div class="ft"><span>${t2} / ${g2}</span>${d2&&!got2?'<button class="claim" data-oclanq>Récupérer (pierre + étoiles)</button>':got2?'<span>Récompense prise</span>':''}</div></div>`})()}
      ${cbHtml(cid,mem.length)}<button class="vb2" data-oleave>Quitter le clan</button>`}
  const cnt=id=>ps.filter(p=>p.clan===id).length;
  return `<h4 style="margin:10px 0 4px">Clans (5 joueurs maximum)</h4>${ONL.clans.map(c=>`<div class="wrow"><b>${c.name.replace(/</g,'')}</b><span>${cnt(c.id)} / 5</span><button class="claim" data-ojoin="${c.id}" ${cnt(c.id)>=5?'disabled':''}>Rejoindre</button></div>`).join('')}
    <label>Créer un clan <input id="clanname" maxlength="20" placeholder="Nom du clan"></label><button class="vb2" data-oclan>Créer</button>`;
}
async function onlCall(fn,args,ok){try{await sbRpc(fn,Object.assign({p_id:S.acct.id,p_secret:S.acct.secret},args));if(ok)vToast(ok);sfx('claim');await onlRefresh(true)}catch(e){vToast(/complet/.test(e.message)?'Ce clan est complet':/unique|duplicate/.test(e.message)?'Ce nom est déjà pris':'Impossible : '+e.message);sfx('miss')}}
/* matchmaking: no list of everyone; a random opponent among the players whose power is closest to yours, and « Suivant » for another one */
function matchPick(pl){const me=(ONL.players||[]).find(x=>S.acct&&x.id===S.acct.id),mp=me?me.power:0;
  const c=pl.filter(p=>p.id!==ONL.mLast).map(p=>[p,Math.abs((p.power||0)-mp)+Math.random()*3]).sort((a,b)=>a[1]-b[1]).slice(0,5);
  if(!c.length)return pl[0];return c[Math.floor(Math.random()*c.length)][0]}
function matchHtml(pl){const p=ONL.match&&pl.find(x=>x.id===ONL.match);
  if(!p)return `<div class="wmatch"><b>Trouver un adversaire</b><small>Le jeu cherche au hasard un joueur de ta force.</small><button class="big" data-osearch>Chercher un adversaire</button></div>`;
  const me=pl.length&&(ONL.players||[]).find(x=>S.acct&&x.id===S.acct.id);
  return `<div class="wmatch"><b>Adversaire trouvé</b><div class="wrow"><b>${p.name.replace(/</g,'')}</b><span>Puissance ${p.power}${me?` (toi : ${me.power})`:''}</span>${onlMatch(p.id)}</div>
    <div class="drow"><button class="claim" data-oatk="${p.id}">Attaquer</button><button class="vb2" data-osearch>Suivant</button>${ONL.v15?`<button class="vb2" data-ogift="${p.id}" ${ONL.sent.includes(p.id)?'disabled':''}>${ONL.sent.includes(p.id)?'Envoyé':'Cadeau'}</button>`:''}</div></div>`}
function onlHtml(){
  if(!S.acct)return `<div class="duelb"><b>Mode en ligne</b>${canGoogle()?`<div class="vglog">${googleBtn()}<small>ou crée un compte avec un simple pseudo :</small></div>`:''}<p class="note" style="margin:0">Crée ton compte (juste un pseudo) pour voir les villages de tes amis et les attaquer sans échanger de code.</p>
    <label>Ton pseudo <input id="pname" maxlength="16" value="${(S.pname||'').replace(/"/g,'')}" placeholder="2 à 16 lettres"></label><button class="big" data-oreg ${ONL.busy?'disabled':''}>Créer mon compte</button></div>`;
  const pl=(ONL.players||[]).filter(x=>x.id!==S.acct.id);
  return `<div class="duelb"><div class="drow"><span>Connecté : <b>${S.acct.name.replace(/</g,'')}</b></span><button class="vb2" data-orefresh ${ONL.loading?'disabled':''}>${ONL.loading?'<span class="spin"></span>Actualisation…':'Actualiser'}</button></div>
    ${ONL.err?`<p class="note">Connexion impossible pour l'instant (${String(ONL.err).replace(/</g,'')}).</p>`:''}
    ${ONL.players===null?'<p class="note">Chargement des joueurs…</p>':pl.length?matchHtml(pl):'<p class="note">Aucun autre joueur pour l\'instant : invite tes amis à créer leur compte !</p>'}
    ${(ONL.atk||[]).filter(a=>a.defender===S.acct.id).slice(0,3).map(a=>`<div class="wrow"><span>${pName(a.attacker).replace(/</g,'')} t'a attaqué : ${a.stars}★ ${a.pct} %</span><button class="claim" data-oatk="${a.attacker}">Revanche</button></div>`).join('')}
    ${ONL.showLb?lbHtml()+'<button class="vb2" data-olbhide>Masquer le classement</button>':'<button class="vb2" data-olbshow style="margin-top:6px">Voir le classement</button>'}${clanHtml()}</div>`;
}
/* laboratory: troop levels, one research at a time, no worker needed. Each level: +25 % life and damage; the artificer breaks walls faster */
const tLvl=k=>Math.max(1,(S.tlv&&S.tlv[k])||1);
const labMax=()=>1+sumL('lab');const labMaxAll=()=>99;
const labCost=(k,l)=>Math.ceil(200*(TRP[k]?TRP[k].pl:1)*1.7**(l-1));
const labTime=l=>Math.min(8*3600,900*2**(l-1));
function labTick(){if(S.labR&&Date.now()>=S.labR.end){if(!S.tlv)S.tlv={};S.tlv[S.labR.k]=S.labR.to;const k=S.labR.k;S.labR=null;try{if(V3){syncWorkers();vBubbles()}}catch(e){}try{vToast(`Recherche terminée : ${TRP[k].n} niveau ${tLvl(k)}`)}catch(e){}sfx('evolve');dirty=true}}
function labHtml(){const R=S.labR;tutoOnce('lab',...TUTO.lab);
  return `<div class="army"><b>Recherches (niveau max ${labMax()})</b><small>Une recherche à la fois. Chaque niveau ajoute 25 % de la force de base (vie et dégâts) ; l'artificier casse aussi les remparts plus vite. Améliore le laboratoire pour débloquer les niveaux suivants.</small>
  ${R?`<p class="note">En cours : <b>${TRP[R.k].n} → niveau ${R.to}</b> · <span class="vtmL">${fmtT((R.end-Date.now())/1000)}</span> <button class="vb2" data-labskip>Finir (${Math.max(2,Math.ceil((R.end-Date.now())/120000))} ★)</button></p>`:''}
  ${Object.entries(TRP).map(([k,T])=>{const l=tLvl(k),lk=T.need&&!T.need(),mx=l>=labMax(),c=labCost(k,l+1),a=trpSt(k,l),b=trpSt(k,l+1);return `<div class="arow ${lk?'off':''}"><span><b>${T.n} · niv ${l}</b> <small>${lk?'Il faut : '+T.how:`${T.d}<br>Maintenant : ${fmt(a.hp)} PV · ${fmt(a.dps)} dégâts/s${k==='pz'?` · remparts ×${5+3*(l-1)}`:''}<br>${mx?(l>=labMaxAll()?'Niveau maximum':`Niveau ${l+1} : il faut améliorer le laboratoire`):`<b class="lnext">Niveau ${l+1}</b> : ${fmt(b.hp)} PV (+${fmt(b.hp-a.hp)}) · ${fmt(b.dps)} dégâts/s (+${fmt(b.dps-a.dps)})${k==='pz'?` · remparts ×${5+3*l}`:''} · ${fmtT(labTime(l+1))}`}`}</small></span>${lk||mx||R?'':`<button class="buy" data-lab="${k}" ${S.stone<c?'disabled':''}><small>Rechercher</small><span>${STONE}${fmt(c)}</span></button>`}</div>`}).join('')}</div>`}
function armyHtml(){const a=armyGet(),cap=armyCap(),u=armyUsed(a);
  return `<div class="army"><b>Mon armée d'attaque : ${u} / ${cap} places</b><small>Places : camps d'entraînement (+2 par niveau) et caserne (+1 par niveau), jusqu'à ${armyMax()} places avec ton château niveau ${hallL()}${cap>=armyMax()?' (maximum atteint : améliore le château pour aller plus loin)':''}. Le laboratoire rend chaque troupe plus forte ; les cartes Alliés de ton deck aussi.</small>
  ${Object.entries(TRP).map(([k,T])=>{const lk=T.need&&!T.need();const st=trpSt(k,tLvl(k));return `<div class="arow ${lk?'off':''}"><span><b>${T.n}${lk?'':' · niv '+tLvl(k)}</b> <small>${T.pl} place${T.pl>1?'s':''} · ${lk?'Il faut : '+T.how:`${T.d}<br>${fmt(st.hp)} PV · ${fmt(st.dps)} dégâts/s`}</small></span>${lk?'':`<span class="astep"><button data-arm="${k}:-1">−</button><b>${a[k]||0}</b><button data-arm="${k}:1" ${u+T.pl>cap?'disabled':''}>+</button></span>`}</div>`}).join('')}</div>`}
/* combat cards (1.9): an energy bar fills during the attack; the deck holds 5 cards, 3 of them in hand. A played card costs
   energy and goes under the deck, the next one comes into the hand. Each card has its own effect (15 kinds), chosen by its family;
   rarity and level make it stronger, never cheaper: the strategy is to play the right card at the right time */
const CEF={
  rage:{n:'Rage',d:'Les troupes dans la zone frappent ×2 pendant 8 s',c:3,z:1},
  hate:{n:'Hâte',d:'Les troupes dans la zone vont 60 % plus vite pendant 8 s',c:2,z:1},
  galva:{n:'Héros galvanisé',d:'Lumi est soigné et frappe ×2 pendant 10 s',c:3},
  saut:{n:'Saut héroïque',d:'Lumi bondit à l\'endroit touché, par-dessus les remparts',c:2,z:1},
  renf:{n:'Renforts',d:'Des chevaliers arrivent au bord de l\'île touché',c:4,z:1},
  leurre:{n:'Leurre',d:'Un mannequin attire les tirs des tours pendant 8 s',c:3,z:1},
  fleches:{n:'Pluie de flèches',d:'Dégâts aux bâtiments de la zone (pas les remparts)',c:3,z:1},
  perce:{n:'Tir perçant',d:'Énorme dégât sur la tour la plus proche',c:4,z:1},
  bouclier:{n:'Bouclier',d:'Les troupes dans la zone prennent 2 fois moins de dégâts pendant 10 s',c:3,z:1},
  soin:{n:'Soin',d:'Soigne de 60 % les troupes dans la zone',c:3,z:1},
  gel:{n:'Gel',d:'Les tours de la zone ne tirent plus pendant 5 s',c:4,z:1},
  bombe:{n:'Bombardement',d:'Gros dégâts dans la zone, remparts compris',c:5,z:1},
  belier:{n:'Bélier',d:'Les remparts de la zone sont détruits',c:3,z:1},
  sort:{n:'Sort',d:'Lance le sort de cette capacité',c:4,z:1},
  mythe:{n:'Pouvoir mythique',d:'Toutes tes troupes frappent ×2 et sont soignées',c:7}};
/* monsters are most of the collection: they draw from a wide pool so a deck is never all the same effect; bosses (legendary) get the strongest ones */
const CFAM={m:['rage','hate','bouclier','gel','fleches','soin','leurre','renf'],mb:['bombe','rage','gel','perce','belier','bouclier'],h:['galva','saut'],a:['renf','leurre'],w:['fleches','perce'],r:['bouclier','soin','gel'],v:['bombe','belier'],s:['sort'],x:['mythe']};
function cdEff(c){const L=(c.cat==='m'&&c.r>=2?CFAM.mb:CFAM[c.cat])||['rage'];let h=0;for(const ch of String(c.id))h=(h*31+ch.charCodeAt(0))>>>0;return L[h%L.length]}
const CDECK=5,NRG0=4,NRGMAX=10,NRGS=.5;
/* kept for the older screens that name a card by its family */
const CDK=Object.fromEntries(Object.entries(CFAM).map(([k,L])=>[k,[CEF[L[0]].n,CEF[L[0]].d]]));
/* attack summary: which cards were played */
function cuHtml(R){const u=R&&R.cu;if(!u||!Object.keys(u).length)return (R&&R.cards&&R.cards.length)?'<p class="note">Aucune carte jouée : pense à ton énergie ⚡.</p>':'';return `<p class="note">Cartes jouées : ${Object.entries(u).map(([n,k])=>n+(k>1?' ×'+k:'')).join(' · ')}</p>`}
function cdeckGet(){return (Array.isArray(S.cdeck)?S.cdeck:[]).filter(id=>CBYID[id]&&cCount(id)).slice(0,CDECK)}
function cdeckHtml(){const d=cdeckGet(),own=CARDS.filter(c=>cCount(c.id)&&!c.ev).sort((a,b)=>deckPct(b)-deckPct(a)).slice(0,30);
  const fx=[...new Set(d.map(id=>cdEff(CBYID[id])))];
  return `<div class="army"><b>Deck de combat : ${d.length} / ${CDECK}</b><small>Pendant l'attaque, l'<b>énergie ⚡</b> monte toute seule (${NRG0} au départ, +1 toutes les ${1/NRGS} s, ${NRGMAX} au plus). Tu as 3 cartes en main : une carte jouée coûte de l'énergie, repart sous le deck, et la suivante arrive. Varie les effets : ${fx.length} différent${fx.length>1?'s':''} dans ton deck.</small>
  <div class="cdk">${own.map(c=>{const e=CEF[cdEff(c)];return `<button data-cdk="${c.id}" class="${d.includes(c.id)?'on':''} r${c.r}"><b>${e.n} ⚡${e.c}</b><small>${c.n} · ${RARC[c.r].n}</small><small class="cdd">${e.d}</small></button>`}).join('')||'<small>Ouvre des paquets de cartes pour remplir ton deck de combat.</small>'}</div></div>`}
function cdPlay(i,x,z){const R=RS;if(!R||R.over||R.scout)return;const c=CBYID[R.cards[i]];if(!c||!R.hand.includes(i))return;const k=cdEff(c),E=CEF[k];
  if(R.nrg<E.c){vToast(`Pas assez d'énergie : ⚡${E.c} (tu as ${Math.floor(R.nrg)})`);sfx('miss');return}
  const p=deckPct(c)/100,inZ=(px,pz,rr)=>Math.hypot(px-x,pz-z)<(rr||SPR3),mine=R.en.filter(e=>e.on&&!e.dead&&!e.decoy),me=R.en.find(e=>e.hero);
  if(k==='rage'){for(const e of mine)if(inZ(e.x,e.z))e.bufT=R.t+8+4*p;raidPuff(x,z,0xffc93c,SPR3)}
  else if(k==='hate'){for(const e of mine)if(inZ(e.x,e.z))e.hasteT=R.t+8+4*p;raidPuff(x,z,0x7cf5ff,SPR3)}
  else if(k==='galva'){if(!me||me.dead||!me.on){vToast('Lumi doit être sur le terrain');return}me.hp=me.max;me.bufT=R.t+10+5*p;raidPuff(me.x,me.z,0xffd23f,1.2)}
  else if(k==='saut'){if(!me||me.dead||!me.on){vToast('Lumi doit être sur le terrain');return}me.x=x;me.z=z;me.tgtB=null;me.dest=null;raidPuff(x,z,0xffd23f,1.4);sfx('evolve')}
  else if(k==='mythe'){for(const e of mine){e.bufT=R.t+12;e.hp=e.max;raidPuff(e.x,e.z,0xff7cf5,.8)}}
  else if(k==='renf'){const p0=warEdge(x,z);if(!p0)return;const [bx,bz]=hx(...p0),n=2+Math.round(3*p),T=ETY.pk;for(let q=0;q<n;q++){const hp=60*R.F*T.hp;R.en.push({ty:'pk',pref:'',q:p0[0],r:p0[1],x:bx,z:bz,hp,max:hp,dps:7*R.F*T.dps,sp:T.sp,t0:R.t+q*.3,on:false,dead:false})}raidPuff(bx,bz,0x7cf5ff,1.5)}
  else if(k==='leurre'){const hp=60*R.F*(4+4*p);R.en.push({ty:'leurre',decoy:1,end:R.t+8,q:0,r:0,x,z,hp,max:hp,dps:0,sp:0,t0:R.t,on:false,dead:false});raidPuff(x,z,0xffe08a,1.2)}
  else if(k==='fleches'){const d=R.F*120*(1+p);for(const b of R.bl){if(b.dead||b.t==='wall')continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz))raidDmgBld(R,b,d)}raidPuff(x,z,0xffe08a,SPR3);shakeV()}
  else if(k==='perce'){let tg=null,bd=3.2;for(const b of R.bl){if(b.dead||!TOW[b.t]||b.t==='hall')continue;const [bx,bz]=hx(b.q,b.r),d=Math.hypot(bx-x,bz-z);if(d<bd){bd=d;tg=b}}if(!tg){vToast('Aucune tour près de cet endroit');return}const [bx,bz]=hx(tg.q,tg.r);raidDmgBld(R,tg,tg.max*(.5+.3*p));raidPuff(bx,bz,0xd9c27a,1.2);sfx('shot');shakeV()}
  else if(k==='bouclier'){for(const e of mine)if(inZ(e.x,e.z))e.shT=R.t+10+5*p;raidPuff(x,z,0x7cc8ff,SPR3)}
  else if(k==='soin'){for(const e of mine)if(inZ(e.x,e.z)){e.hp=Math.min(e.max,e.hp+e.max*(.6+.2*p));raidPuff(e.x,e.z,0x5fd068,.8)}raidPuff(x,z,0x5fd068,SPR3);sfx('claim')}
  else if(k==='gel'){let n=0;for(const b of R.bl){if(b.dead||!TOW[b.t])continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz)){b.frzT=R.t+5+2*p;n++}}raidPuff(x,z,0x7cf5ff,SPR3);vToast(n?`${n} tour${n>1?'s':''} gelée${n>1?'s':''}`:'Aucune tour dans la zone')}
  else if(k==='bombe'){const d=R.F*200*(1+p);for(const b of R.bl){if(b.dead)continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz))raidDmgBld(R,b,b.t==='wall'?Math.max(d,b.max*.6):d)}raidPuff(x,z,0xff7a2e,SPR3);sfx('boom');shakeV();R.field=null}
  else if(k==='belier'){let n=0;for(const b of R.bl){if(b.dead||b.t!=='wall')continue;const [bx,bz]=hx(b.q,b.r);if(inZ(bx,bz)){raidDmgBld(R,b,b.max*2);n++}}raidPuff(x,z,0x9a7a5a,SPR3);sfx('boom');shakeV();R.field=null;if(!n)vToast('Aucun rempart dans la zone')}
  else if(k==='sort'){const sk=c.k;R.used[sk]=0;R.mode='sp:'+sk;warTap(x,z)}
  R.cu=R.cu||{};R.cu[E.n]=(R.cu[E.n]||0)+1;R.nrg-=E.c;R.hand=R.hand.filter(h=>h!==i);R.pile.push(i);R.hand.push(R.pile.shift());R.cplay=(R.cplay||0)+1;
  R.mode='troops';sfx('relic');vib(30);vToast(E.n+' !');warUI()}
/* friends tab: a home page (online attack button, friends / clan / ranking), and the attack in 3 steps: troops, cards, search */
let warV='home',warTab='f',frQ='';
const esc=t=>String(t==null?'':t).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const frGet=()=>Array.isArray(S.friends)?S.friends:(S.friends=[]);
function seenAgo(t){const m=(Date.now()-Date.parse(t||0))/6e4;if(!isFinite(m))return '';return m<10?'en ligne':m<60?`vu il y a ${Math.round(m)} min`:m<1440?`vu il y a ${Math.round(m/60)} h`:`vu il y a ${Math.round(m/1440)} j`}
function warSteps(n){return `<div class="wsteps">${['Troupes','Cartes','Adversaire'].map((t,i)=>`<span class="${i+1===n?'on':i+1<n?'ok':''}"><i>${i+1<n?'✓':i+1}</i>${t}</span>`).join('')}</div>`}
function warHtml(){
  if(!ONL.players&&!ONL.err)onlRefresh(true);
  const hd=(t,back)=>`<div class="vs-h">${back?`<button class="vx wback" data-wv="${back}" aria-label="Retour">‹</button>`:''}<h3>${t}</h3><button class="vx" data-vclose aria-label="Fermer">✕</button></div>`;
  if(!S.acct)return hd('Amis')+onlHtml();
  const tg=ONL.tgt&&(ONL.players||[]).find(x=>x.id===ONL.tgt);
  if(warV==='t'){const u=armyUsed(armyGet());
    return hd('Attaque en ligne','home')+warSteps(1)+armyHtml()+`<div class="wnav"><button class="vb2" data-wv="home">Annuler</button><button class="big" data-wv="c" ${u?'':'disabled'}>Suivant : les cartes</button></div>${u?'':'<p class="note">Ajoute au moins une troupe pour continuer.</p>'}`}
  if(warV==='c')return hd('Attaque en ligne','t')+warSteps(2)+cdeckHtml()+`<div class="wnav"><button class="vb2" data-wv="t">Retour</button><button class="big" data-wv="s">Suivant : l'adversaire</button></div>`;
  if(warV==='s'){const pl=(ONL.players||[]).filter(x=>x.id!==S.acct.id);
    const body=tg?`<div class="wmatch"><b>Ton ami ${esc(tg.name)}</b><div class="wrow"><span>Puissance ${tg.power}</span>${onlMatch(tg.id)}</div><div class="drow"><button class="claim" data-oatk="${tg.id}">Attaquer</button><button class="vb2" data-wtgt="">Chercher quelqu'un d'autre</button></div></div>`
      :ONL.players===null?'<p class="note">Chargement des joueurs…</p>':pl.length?matchHtml(pl):'<p class="note">Aucun autre joueur pour l\'instant : invite tes amis à créer leur compte !</p>';
    return hd('Attaque en ligne','c')+warSteps(3)+`<div class="army"><small>${armyUsed(armyGet())} places de troupes · ${cdeckGet().length} carte${cdeckGet().length>1?'s':''} de combat</small></div>`+body+`<div class="wnav"><button class="vb2" data-wv="c">Retour</button></div>`}
  /* home */
  const ps=ONL.players||[],me=ps.find(p=>p.id===S.acct.id),fr=frGet(),clanOf=p=>p&&p.clan&&(ONL.clans.find(c=>c.id===p.clan)||{}).name;
  const rev=(ONL.atk||[]).filter(a=>a.defender===S.acct.id).slice(0,3);
  let h=hd('Amis')+`<div class="drow wme"><span>Connecté : <b>${esc(S.acct.name)}</b>${me?` · puissance ${me.power}`:''}</span><button class="vb2" data-orefresh ${ONL.loading?'disabled':''}>${ONL.loading?'<span class="spin"></span>…':'Actualiser'}</button></div>
    ${ONL.err?`<p class="note">Connexion impossible pour l'instant (${esc(ONL.err)}).</p>`:''}${djHtml()}
    <button class="big watk" data-wv="t"><b>Attaque en ligne</b><small>Prépare tes troupes, choisis tes cartes, puis trouve un adversaire</small></button>
    ${(S.dhist&&S.dhist.length)?dlogHtml(3):rev.map(a=>`<div class="wrow"><span>${esc(pName(a.attacker))} t'a attaqué : ${a.stars}★ ${a.pct} %</span><button class="claim" data-oatk="${a.attacker}">Revanche</button></div>`).join('')}
    <div class="seg wtabs">${[['f',`Amis (${fr.length})`],['c','Clan'],['l','Classement']].map(([k,n])=>`<button class="${warTab===k?'on':''}" data-wtab="${k}">${n}</button>`).join('')}</div>`;
  if(warTab==='c')h+=clanHtml();
  else if(warTab==='l')h+=lbHtml()||'<p class="note">Le classement arrive dès que le serveur est mis à jour.</p>';
  else{const mine=fr.map(id=>ps.find(p=>p.id===id)).filter(Boolean),others=ps.filter(p=>p.id!==S.acct.id&&!fr.includes(p.id));
    h+=`<h4 style="margin:10px 0 4px">Mes amis</h4>`+(mine.length?mine.map(p=>{const cn=clanOf(p),canJoin=ONL.v15&&p.clan&&!(me&&me.clan)&&ps.filter(x=>x.clan===p.clan).length<5;
      return `<div class="wrow fr"><span class="frn"><b>${esc(p.name)}</b><small>Puissance ${p.power} · ${seenAgo(p.updated_at)}${cn?' · clan '+esc(cn):''}</small></span><span class="frb"><button class="claim" data-wtgt="${p.id}">Attaquer</button>${ONL.v15?`<button class="vb2" data-ogift="${p.id}" ${ONL.sent.includes(p.id)?'disabled':''}>${ONL.sent.includes(p.id)?'Envoyé':'Cadeau'}</button>`:''}${canJoin?`<button class="vb2" data-ojoin="${p.clan}">Rejoindre son clan</button>`:''}<button class="vb2 frx" data-ofdel="${p.id}" aria-label="Retirer des amis">✕</button></span></div>`}).join('')
      :'<p class="note">Pas encore d\'amis : ajoute des joueurs ci-dessous pour les retrouver ici, les attaquer et leur envoyer des cadeaux.</p>');
    h+=`<h4 style="margin:12px 0 4px">Ajouter des amis</h4><input id="fsearch" class="fsearch" placeholder="Chercher un pseudo" autocomplete="off" value="${esc(frQ)}">`+(ONL.players===null?'<p class="note">Chargement des joueurs…</p>':others.length?`<div class="frlist">${others.map(p=>`<div class="wrow fr" data-fname="${esc(p.name.toLowerCase())}" ${frQ&&!p.name.toLowerCase().includes(frQ.toLowerCase())?'hidden':''}><span class="frn"><b>${esc(p.name)}</b><small>Puissance ${p.power}${clanOf(p)?' · clan '+esc(clanOf(p)):''}</small></span><button class="claim" data-ofadd="${p.id}">Ajouter</button></div>`).join('')}</div>`:'<p class="note">Aucun autre joueur pour l\'instant : invite tes amis à créer leur compte !</p>')}
  return h;
}
async function warShare(){
  const t=warLink(),msg=`Attaque mon village dans Lumi et l'Étoile ! ${/^https?:/.test(t)?t:'Code : '+t}`;
  try{if(navigator.share&&/^https?:/.test(t)){await navigator.share({title:'Lumi et l\'Étoile : guerre de villages',text:msg});return}}catch(e){}
  try{await navigator.clipboard.writeText(t);vToast('Code de ton village copié : envoie-le à ton ami')}catch(e){showModal(`<h2>Code de ton village</h2><textarea class="dcodebox" readonly>${t}</textarea><p class="note">Copie ce code et envoie-le à ton ami.</p><button class="big" data-close>OK</button>`)}
}
function raidReport(r){
  const sv=[0,1,2].map(i=>`<span class="rs ${i<r.stars?'on':''}">★</span>`).join('');
  showModal(`<h2>${r.king&&r.stars>=2?'Le Roi est vaincu !':r.stars>=2?'Raid repoussé !':r.stars===1?'Village pillé…':'Le château est tombé !'}</h2><div class="rstars">${sv}</div>
  <p>Raid niveau ${r.L} : ${r.kills} / ${r.n} squelettes vaincus${r.hk?` (dont ${r.hk} par Lumi)`:''} · ${r.dest} bâtiment${r.dest>1?'s':''} détruit${r.dest>1?'s':''} sur ${r.tot}.</p>
  <div class="chips" style="justify-content:center;margin:8px 0">${r.stn?`<span>${STONE}+${fmt(r.stn)}</span>`:''}${r.gold?`<span>${COIN}+${fmt(r.gold)}</span>`:''}${r.st?`<span>${STAR}+${r.st}</span>`:''}${r.pack?`<span>${mpk()}Paquet</span>`:''}${r.epic?`<span>${mpk(1)}Paquet épique</span>`:''}${r.lost?`<span class="no">${STONE}−${fmt(r.lost)}</span>`:''}${r.dmgN?`<span class="no">${r.dmgN} bâtiment${r.dmgN>1?'s':''} à réparer</span>`:''}</div>
  <p class="note">${r.stars>=2?'Le prochain raid sera plus fort. Améliore tes tours et tes remparts !':'Les squelettes ont pillé tes mines. Construis des remparts autour du village et améliore tes tours d\'archer, de mage et à catapulte.'}</p>
  <button class="big alt" data-rplay style="margin-bottom:8px">Revoir le raid</button><button class="big" data-close>D'accord</button>`);
}
/* 1.45: automatic raids stop after level 20 is beaten: the village is safe for good */
const RAIDMAX=20,raidDone=()=>{const R=S.vil&&S.vil.raid;return !!R&&R.lvl>RAIDMAX};
function raidCheck(){if(VED)return;
  const R=raidState();if(!R||!tabOpen('vil')||RS||raidDone())return;
  const now=Date.now();
  if(R.report&&!$('modal').classList.contains('on')&&$('title').classList.contains('off')){const r=R.report;delete R.report;raidReport(r);return}
  if(now<R.next)return;
  if($('vill').classList.contains('on')&&!(D&&!D.over)&&V3){raidStart(true);return}
  if(!R.warn){R.warn=now;toast('Un raid attaque ton village ! Va le défendre (1 min)','');sfx('boss');vib(80);return}
  if(now-R.warn>60000){raidMake(false);let k=0;while(RS&&!RS.over&&k++<2000)raidStep(.1)}
}
async function raidStart(live){
  if(RS||(raidDone()&&!SIEGEON))return;if(!live||!V3){raidMake(false);let k=0;while(RS&&!RS.over&&k++<2000)raidStep(.1);return}
  vSheet='';vSel=-1;vMode=null;raidMake(true);RS.wait=true;vRender();
  $('vill').classList.add('raid');sfx('boss');vib(80);
  const ty=[...new Set(RS.en.map(e=>ETY[e.ty].m))];await Promise.all(ty.map(m=>loadGLB('ch_'+m).catch(()=>null)));heroVisLoad();vToast('Lumi part défendre le village ! Touche un squelette pour le cibler.');
  RS.wait=false;
}
function raidTint(o,c){if(!c)return;o.traverse(m=>{if(m.isMesh&&m.material){m.material=m.material.clone();m.material.userData={};m.material.color.setRGB(m.material.color.r*c[0],m.material.color.g*c[1],m.material.color.b*c[2])}})}
function raidBoltVis(x0,z0,x1,z1,c){const T=V3.T,m=new T.Mesh(new T.SphereGeometry(.16,8,6),new T.MeshBasicMaterial({color:c}));m.position.set(x0,1,z0);V3.scene.add(m);
  V3.anim.push({g:m,t:0,d:.4,f:(o,k)=>{o.position.set(x0+(x1-x0)*k,1+(.6-1)*k+Math.sin(k*Math.PI)*.8,z0+(z1-z0)*k)},end:()=>{freeObj(m);raidPuff(x1,z1,c,.6)},keep:1})}
function raidBoomVis(e){sfx('boom');shakeV();raidPuff(e.x,e.z,0xff7a2e,2);if(e.bar)e.bar.remove();if(e.vis){freeObj(e.vis.o);e.vis=null}}
function raidSpawnVis(e){
  const E=ETY[e.ty];e.vis=null;
  if(E.stat){model(E.m).then(m=>{if(!RS||RS.over||e.dead){freeObj(m);return}m.scale.setScalar(E.sc);m.position.set(e.x,0,e.z);V3.scene.add(m);e.vis={o:m,stat:1};const bar=document.createElement('div');bar.className='rbar ally';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(()=>{});return}
  if(E.hero){heroModel(curForm()).then(g=>{if(!RS||RS.over||e.dead){freeObj(g.scene);return}g.scene.traverse(o=>{if(o.isMesh)o.castShadow=true});g.scene.scale.setScalar(E.sc);g.scene.position.set(e.x,0,e.z);V3.scene.add(g.scene);
    const mx=new V3.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);e.vis={o:g.scene,mx,acts,cur:null,w:'Walking_A'};
    const bar=document.createElement('div');bar.className='rbar hero';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(er=>console.error(er));return}
  if(E.fly&&E.anim){loadGLB(E.m).then(gl=>{if(!RS||RS.over||e.dead){freeObj(gl.scene);return}const m=gl.scene,g=new V3.T.Group();g.add(m);const sz=new V3.T.Box3().setFromObject(m).getSize(new V3.T.Vector3());m.scale.setScalar(E.sc/Math.max(.01,sz.x,sz.y,sz.z));g.position.set(e.x,1.3,e.z);V3.scene.add(g);
    const mx=new V3.T.AnimationMixer(m);const a=gl.animations.find(x=>x.name==='Walk')||gl.animations[0];if(a)mx.clipAction(a).play();e.vis={o:g,fly:1,mx};const bar=document.createElement('div');bar.className='rbar';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(er=>console.error(er));return}
  if(E.fly){model(E.m).then(m=>{if(!RS||RS.over||e.dead)return;const g=new V3.T.Group();g.add(m);const bx=new V3.T.Box3().setFromObject(m),sz=bx.getSize(new V3.T.Vector3());m.scale.setScalar(E.sc/Math.max(.01,sz.y));g.position.set(e.x,1.3,e.z);V3.scene.add(g);
    e.vis={o:g,fly:1};const bar=document.createElement('div');bar.className='rbar';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(()=>{});return}
  loadChar(E.m).then(g=>{raidTint(g.scene,E.tint);if(!RS||RS.over||e.dead){freeObj(g.scene);return}if(V3.mob&&RS.en.length+(RS.sol||[]).length>20)g.scene.traverse(o=>{if(o.isMesh)o.castShadow=false});g.scene.scale.setScalar(E.sc);g.scene.position.set(e.x,0,e.z);V3.scene.add(g.scene);
    const mx=new V3.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);
    e.vis={o:g.scene,mx,acts,cur:null,w:E.w};if(E.ghost){const ms=[];g.scene.traverse(o=>{if(o.isMesh&&o.material){o.material.transparent=true;o.material.opacity=.6;ms.push(o.material)}});e.vis.gm=ms}const a=acts[E.w]||acts.Idle_Combat;if(a){a.play();e.vis.cur=a}
    const bar=document.createElement('div');bar.className='rbar'+(e.ty==='boss'||e.ty==='liche'?' boss':'');bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);e.bar=bar}).catch(()=>{});
}
function heroVisLoad(){
  const R=RS;if(!R||!R.hero)return;const id=R.heroForm||curForm(),H3=HERO3D[id];
  charModel(H3).then(g=>{if(!RS||RS!==R||R.over){freeObj(g.scene);return}g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true}});g.scene.scale.setScalar(.5);V3.scene.add(g.scene);
    const mx=new V3.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);
    R.hvis={o:g.scene,mx,acts,cur:null,atk:H3.atk};const bar=document.createElement('div');bar.className='rbar hero';bar.innerHTML='<i></i>';$('vraidui').appendChild(bar);R.hbar=bar}).catch(e=>console.error(e));
}
function heroVisDown(){const v=RS&&RS.hvis;if(v)v.o.visible=false;vToast('Lumi est K.O. ! Retour dans 8 s');sfx('fail')}
function heroVisRevive(){const v=RS&&RS.hvis;if(v)v.o.visible=true;vToast('Lumi revient au combat !')}
function raidKillVis(e){sfx(e.ty==='boss'?'bosskill':'coin');if(e.bar)e.bar.remove();const v=e.vis;if(v){const o=v.o;V3.anim.push({g:o,t:0,d:.5,f:(g,k)=>{g.scale.setScalar(ETY[e.ty].sc*(1-k));g.position.y=k*.6},end:()=>{try{v.mx&&v.mx.stopAllAction()}catch(x){}freeObj(o);if(e.vis===v)e.vis=null}})}}
function raidHitBld(a){const g=V3.groups.get(bKey(a.b));if(g&&!a.dead)V3.anim.push({g,t:0,d:.25,f:(o,k)=>{o.position.x=hx(a.q,a.r)[0]+Math.sin(k*30)*.06},end:()=>{g.position.x=hx(a.q,a.r)[0]},keep:1});
  if(!a.bar){a.bar=document.createElement('div');a.bar.className='rbar bld';a.bar.innerHTML='<i></i>';$('vraidui').appendChild(a.bar)}}
function raidDestroyVis(a){sfx('boom');shakeV();const g=V3.groups.get(bKey(a.b));if(g){g.userData.ruin=1;V3.anim.push({g,t:0,d:.5,f:(o,k)=>{o.scale.set(1,1-.7*k,1);o.rotation.z=.15*k},keep:1})}if(a.bar){a.bar.remove();a.bar=null}raidPuff(...hx(a.q,a.r),0x5a4a3a,1.4)}
function shakeV(){const c=$('v3d');c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}
function raidShotVis(sh,x){const T=V3.T,m=new T.Mesh(sh.T.arc?new T.DodecahedronGeometry(sh.T.sz):new T.SphereGeometry(sh.T.sz,8,6),new T.MeshStandardMaterial({color:sh.T.c,emissive:sh.T===TOW.mage?0xff4a00:0,emissiveIntensity:.8}));
  m.position.set(sh.x0,x.t==='hall'?2.6:1.9,sh.z0);V3.scene.add(m);sh.vis=m;sh.vt=1;if(x.t==='cata')sfx('boom');else if(Math.random()<.5)sfx('shot')}
function raidLandVis(sh){if(sh.vis){freeObj(sh.vis);sh.vis=null}sh.vt=0;if(sh.spl)raidPuff(sh.tx,sh.tz,sh.T.c,sh.spl*.8)}
function raidPuff(x,z,c,s){const T=V3.T,m=new T.Mesh(new T.SphereGeometry(.5,10,8),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.7,depthWrite:false}));m.position.set(x,.4,z);V3.scene.add(m);
  V3.anim.push({g:m,t:0,d:.45,f:(o,k)=>{o.scale.setScalar(.3+s*k);o.material.opacity=.7*(1-k)},end:()=>{freeObj(m)}})}
function raidCleanVis(){{const ie=$('tdinfo');if(ie)ie.remove()}if(RS&&RS.rng){freeObj(RS.rng.g);RS.rng=null}
  $('warui').classList.remove('on','td','war');$('vill').classList.remove('warm');$('warui').innerHTML='';$('warui')._h='';
  if(!RS)return;for(const e of (RS.sol?RS.en.concat(RS.sol):RS.en)){if(e.vis){try{e.vis.mx&&e.vis.mx.stopAllAction()}catch(x){}freeObj(e.vis.o);e.vis=null}if(e.bar)e.bar.remove()}for(const s of RS.shots)if(s.vis){freeObj(s.vis);s.vis=null}
  for(const x of RS.bl)if(x.bar)x.bar.remove();
  if(RS.hvis){freeObj(RS.hvis.o);RS.hvis=null}if(RS.hbar)RS.hbar.remove();
  $('vraidui').innerHTML='';$('vill').classList.remove('raid');
  for(const g of V3.groups.values()){if(g.userData.ruin){g.userData.ruin=0;g.scale.set(1,1,1);g.rotation.z=0}}
}
/* ×2: raids, attacks, story villages and towers run twice as fast (the choice is kept) */
const gSpd=()=>S&&S.opt&&S.opt.spd===2?2:1;
function spdBtns(){const on=gSpd()===2;for(const id of ['vspd','dspd']){const b=$(id);if(b){b.classList.toggle('on',on);b.textContent=on?'×2':'×1'}}}
function spdToggle(){S.opt.spd=gSpd()===2?1:2;spdBtns();sfx('ui');dirty=true}
function raidFrame(dt){
  const R=RS;if(!R||!R.live)return;dt*=gSpd();
  if(!R.wait&&!R.over){let left=Math.min(dt,.3*gSpd());while(left>0&&!R.over){const st=Math.min(left,.05);raidStep(st);left-=st}}
  if(R.lvT)try{lvAtkFrame(R,dt)}catch(e){}
  const cam=V3.cam,rc=V3.renderer.domElement.getBoundingClientRect(),v=new V3.T.Vector3();
  const place=(el,x,y,z)=>{v.set(x,y,z).project(cam);el.style.left=((v.x+1)/2*rc.width)+'px';el.style.top=((1-v.y)/2*rc.height)+'px'};
  R.fp=(R.fp||0)+1;const many=R.en.length>14;let ei=0;
  for(const e of (R.sol&&R.sol.length?R.en.concat(R.sol):R.en)){const vi=e.vis;if(!vi||e.dead)continue;if(e.ally&&e.bar&&!e.barA){e.barA=1;e.bar.classList.add('ally')}if(many&&(ei++ +R.fp)%2){vi.o.position.set(e.x,vi.fly?vi.o.position.y:0,e.z);vi.o.rotation.y=e.ry||0;continue}const dt2=many?dt*2:dt;
    if(vi.fly){if(vi.mx)vi.mx.update(dt2);vi.o.position.set(e.x,1.3+Math.sin(R.t*4+e.t0)*.2,e.z);vi.o.rotation.y=e.ry||0;if(e.bar){place(e.bar,e.x,2.2,e.z);e.bar.firstChild.style.width=Math.max(0,e.hp/e.max*100)+'%'}continue}
    if(vi.stat){if(e.bar){place(e.bar,e.x,1.6,e.z);e.bar.firstChild.style.width=Math.max(0,e.hp/e.max*100)+'%'}continue}
    vi.mx.update(dt2);
    const want=e.atk||e.fightH||e.shooting?(e.hero?HERO3D[curForm()].atk:(ETY[e.ty].atkA||'Idle_Combat')):(e.hero&&!e.dest&&!e.moving?'Idle':vi.w);const a=vi.acts[want];if(a&&vi.cur!==a){a.reset().fadeIn(.2).play();if(vi.cur)vi.cur.fadeOut(.2);vi.cur=a}
    const lunge=e.atk||e.fightH?Math.max(0,Math.sin(R.t*6))*.25:0;vi.o.position.set(e.x+Math.sin(e.ry||0)*lunge,0,e.z+Math.cos(e.ry||0)*lunge);vi.o.rotation.y=e.ry||0;
    if(e.flash>0){e.flash-=dt;vi.o.position.y=.08}
    if(vi.gm){const op=R.td&&tdGhost(e,R)?.15:.6;if(vi.gop!==op){vi.gop=op;for(const m of vi.gm)m.opacity=op}}
    if(e.bar){place(e.bar,e.x,ETY[e.ty].sc*4.2,e.z);e.bar.firstChild.style.width=Math.max(0,e.hp/e.max*100)+'%'}}
  {const H=R.hero,v=R.hvis;if(H&&v){v.mx.update(dt);const want=H.atk?v.atk:(H.tg||Math.hypot(H.hx0-H.x,H.hz0-H.z)>.1)?'Walking_A':'Idle';const a=v.acts[want]||v.acts.Idle;if(a&&v.cur!==a){a.reset().fadeIn(.15).play();if(v.cur)v.cur.fadeOut(.15);v.cur=a}
    v.o.position.set(H.x,0,H.z);let da=H.ry-v.o.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));v.o.rotation.y+=da*Math.min(1,dt*10);
    if(R.hbar){R.hbar.style.display=H.dead?'none':'';place(R.hbar,H.x,2.3,H.z);R.hbar.firstChild.style.width=Math.max(0,H.hp/H.max*100)+'%'}}}
  for(const x of R.bl)if(x.bar){if(x.dead){x.bar.remove();x.bar=null;continue}const [bx,bz]=hx(x.q,x.r);place(x.bar,bx,2.4,bz);x.bar.firstChild.style.width=Math.max(0,x.hp/x.max*100)+'%'}
  for(const s of R.shots){if(!s.vis||s.done)continue;const k=Math.min(1,s.t/s.d),y0=s.vis.userData.y0||(s.vis.userData.y0=s.vis.position.y);
    s.vis.position.set(s.x0+(s.tx-s.x0)*k,y0+(0.5-y0)*k+(s.T.arc?Math.sin(k*Math.PI)*3:0),s.z0+(s.tz-s.z0)*k)}
  const left=R.en.filter(e=>!e.dead).length,tl=Math.max(0,Math.ceil(R.T-R.t));
  if(R.spect){const pc=LS.f?LS.f.pc|0:0;setH($('vraidhud'),`<b>En direct : ${esc(LS.n)}</b><span>${pc} %</span><span>${R.en.filter(e=>!e.dead).length} troupes</span>`);return}
  if(R.td){setH($('vraidhud'),R.over?'':`<b>Tours · vague ${Math.max(1,R.wave)}</b><span>Record ${tdGet().best}</span><span>Vies ${Math.max(0,R.lives)}</span><span>Or ${R.gold}</span>`);return}
  if(R.war){const cnt=R.bl.filter(x=>x.t!=='wall'),pc=Math.round(cnt.filter(x=>x.dead).length/Math.max(1,cnt.length)*100),dep=R.en.filter(e=>e.t0===Infinity&&!e.hero).length;warUI();if(R.scout){const n=t=>R.bl.filter(b=>b.t===t&&!b.dead).length,d=[['archer','archers'],['mage','mages'],['cata','catapultes'],['frost','glace'],['ballista','balistes'],['storm','foudre'],['trap','pièges']].filter(([t])=>n(t)).map(([t,w])=>n(t)+' '+w).join(' · ');setH($('vraidhud'),`<b>Éclaireur : ${R.foe} · temps arrêté</b><span class="hscout">${d||'aucune défense'}</span>`);$('vraidhud').classList.add('scout');return}$('vraidhud').classList.remove('scout');setH($('vraidhud'),R.over?'':`<b>Guerre : ${R.foe}</b><span>${pc} %</span><span>${dep?dep+' à envoyer':'Tous envoyés'}</span><span>${Math.floor(tl/60)}:${String(tl%60).padStart(2,'0')}</span>`);return}
  setH($('vraidhud'),R.over?'':`<b>${R.king?'Raid du Roi':'Raid niveau '+R.L}</b><span>${left} squelette${left>1?'s':''}</span><span>${R.wait?'Ils arrivent…':`${Math.floor(tl/60)}:${String(tl%60).padStart(2,'0')}`}</span>`);
}
function raidBtn(){const R=raidState();if(!R)return;const b=$('vraidb');for(const id of ['vwarb','vdgb','vstb','vptb','vtdb','vmodeb'])$(id).style.display=raidLive()||vMode?'none':'';$('vupall').style.display=$('vcolall').style.display=$('vnext').style.display=raidLive()||vMode||vSheet?'none':'';if(raidLive()||vMode){b.style.display='none';return}b.style.display='';
  if(raidDone()){const h=`${i3('vb_raid','')}<span>Raids<br><b>finis</b></span>`;b.classList.remove('soon');if(b._h!==h){b._h=h;b.innerHTML=h}return}
  {const s=Math.max(0,(R.next-Date.now())/1000),tt=s>=3600?Math.floor(s/3600)+' h '+String(Math.floor(s%3600/60)).padStart(2,'0'):Math.max(1,Math.floor(s/60))+' min',h=`${i3('vb_raid','')}<span>Raid<br><b>${tt}</b></span>`;b.classList.toggle('soon',s<600);if(b._h!==h){b._h=h;b.innerHTML=h}return}
  const s=Math.max(0,(R.next-Date.now())/1000);const t=`Raid niv ${R.lvl} dans ${fmtT(s)} · Défendre maintenant`;if(b.textContent!==t)b.textContent=t}
function vLight(){
  if(!V3)return;const d=new Date(),h=d.getHours()+d.getMinutes()/60;
  const day=Math.max(0,Math.min(1,(Math.cos((h-13)/24*Math.PI*2)+.3)/.85)),n=1-day,dusk=Math.max(0,1-Math.abs(day-.45)/.3);
  const {sun,hemi,lamp,scene}=V3;
  sun.intensity=.18+.82*day;sun.color.setRGB(1-.35*n,.94-.25*n-.15*dusk,.85+.15*n-.35*dusk);
  hemi.intensity=.2+.42*day;hemi.color.setRGB(.87-.35*n,.94-.3*n,1);
  lamp.intensity=n*2.2;
  scene.fog.color.setRGB(.66-.5*n+.2*dusk,.86-.62*n,1-.6*n-.3*dusk);
  V3.renderer.setClearColor(scene.fog.color,n>.05?Math.min(1,n*1.2):0);
  $('vill').style.background=`var(--noise),rgb(${Math.round(79-50*n)},${Math.round(163-120*n)},${Math.round(94-30*n)})`;
  $('vill').classList.toggle('night',n>.6);
}
/* static scenery: its position never changes, so three.js need not recompute it each frame */
function v3Static(o){o.traverse(x=>{x.updateMatrix();x.matrixAutoUpdate=false})}
/* quality guard: if the phone struggles (slow frames), lower the sharpness step by step, then draw one frame out of two;
   go back up when it is comfortable again */
function v3Quality(rdt){const q=V3.q;q.ema=q.ema*.92+Math.min(.2,rdt)*.08;q.t+=rdt;if(q.t<2)return;q.t=0;
  /* only a phone really below ~22 images a second steps down (a phone in power saving runs at 30 and that is fine):
     sharpness down to normal (never below), then smaller shadows, then no shadows; back up when it is easy again. No image is ever skipped here. */
  if(q.ema>.045){if(V3.pr>1){V3.pr=Math.max(1,V3.pr-.25);V3.renderer.setPixelRatio(V3.pr)}else if(!q.small){q.small=true;V3.sun.shadow.mapSize.set(512,512);if(V3.sun.shadow.map){V3.sun.shadow.map.dispose();V3.sun.shadow.map=null}V3.shDirty=true}else if(!q.eco)v3Eco(true);else if(V3.pr>.7){V3.pr=Math.max(.7,+(V3.pr-.1).toFixed(2));V3.renderer.setPixelRatio(V3.pr)}}
  else if(q.ema<.028){if(V3.pr<1){V3.pr=Math.min(1,+(V3.pr+.1).toFixed(2));V3.renderer.setPixelRatio(V3.pr)}else if(q.eco&&!(S.opt&&S.opt.lite))v3Eco(false);else if(V3.pr<V3.prMax){V3.pr=Math.min(V3.prMax,V3.pr+.25);V3.renderer.setPixelRatio(V3.pr)}}}
function v3Eco(on){if(!V3)return;V3.q.eco=on;V3.sun.castShadow=!on;V3.shDirty=true}
function v3Frame(){
  if(!V3)return;
  if(!V3.lT||performance.now()-V3.lT>5000){V3.lT=performance.now();vLight()}
  const {ctr,cam}=V3,t=performance.now()/1000,rdt=Math.min(.3,t-(V3.lt||t)),dt=Math.min(.05,rdt);V3.lt=t;villagersStep(dt);
  ctr.update();const tg=ctr.target,rd=Math.hypot(tg.x,tg.z),RM=VR*2;if(rd>RM){tg.x*=RM/rd;tg.z*=RM/rd}tg.y=0;
  raidFrame(rdt);try{labFx(dt)}catch(e){}
  for(const a of V3.anim){a.t+=dt;a.f(a.g,Math.min(1,a.t/a.d));if(a.t>=a.d){if(!a.keep&&a.g.scale)a.g.scale.set(1,1,1);if(a.end)a.end();a.done=1}}
  V3.anim=V3.anim.filter(a=>!a.done);
  for(const c of V3.clouds){const u=c.userData;u.a+=u.sp*dt;c.position.set(Math.cos(u.a)*u.rad,u.h,Math.sin(u.a)*u.rad)}
  if(V3.selMesh.visible)V3.selMesh.material.opacity=.35+Math.sin(t*5)*.2;
  v3Quality(rdt);V3.q.n++;
  /* phones: 30 images a second are enough while the camera is still (a big village otherwise heats the phone); full speed while you move it */
  const ce0=cam.matrixWorld.elements,cm=ce0[12].toFixed(2)+ce0[13].toFixed(2)+ce0[14].toFixed(2)+ce0[8].toFixed(3),moving=cm!==V3.cm0;V3.cm0=cm;if(moving)V3.mvT=t;
  /* a still camera on a phone draws one image in two, only when the screen runs at 60 (never down to 15 a second) */
  if(V3.mob&&t-(V3.mvT||0)>.6&&V3.q.ema<.022&&V3.q.n%2&&!RS)return;
  if(V3.shDirty||V3.anim.length||(RS&&V3.q.n%3===0)){V3.renderer.shadowMap.needsUpdate=true;V3.shDirty=false}
  V3.renderer.render(V3.scene,cam);
  /* bubbles follow the buildings only when the camera has moved (reading the layout every frame is costly) */
  const ce=cam.matrixWorld.elements,cs=ce[12].toFixed(2)+ce[13].toFixed(2)+ce[14].toFixed(2)+ce[8].toFixed(3)+ce[10].toFixed(3)+cam.zoom+$('vbubs').childElementCount;
  if(cs===V3.bsig&&V3.q.n%15)return;V3.bsig=cs;
  const r=V3.renderer.domElement.getBoundingClientRect(),v=new V3.T.Vector3();
  document.querySelectorAll('#vbubs .vbub').forEach(el=>{const b=S.vil.b[+el.dataset.i];if(!b)return;if(b.bt&&el.classList.contains('vtm')){const t2=fmtT((b.bt-Date.now())/1000);if(el.textContent!==t2)el.textContent=t2}else if(S.labR&&el.classList.contains('vlab')){const t2=fmtT(Math.max(0,(S.labR.end-Date.now())/1000));if(el.textContent!==t2)el.textContent=t2}const [x,z]=hx(b.q,b.r);v.set(x,2.3,z).project(cam);el.style.left=((v.x+1)/2*r.width-22)+'px';el.style.top=((1-v.y)/2*r.height-22)+'px';if(el.style.visibility!=='visible')el.style.visibility='visible'});
  document.querySelectorAll('.vtm2').forEach(el=>{const b=S.vil.b[+el.dataset.i];if(b&&b.bt){const t2=fmtT((b.bt-Date.now())/1000);if(el.textContent!==t2)el.textContent=t2}});
}
/* a green arrow over each building that can be upgraded right now (enough gold, a free worker, castle rule met) */
const canUpB=b=>!WAR&&!RS&&!b.dmg&&b.t!=='wall'&&!isDeco(b.t)&&!b.bt&&b.l<bCap(b.t)&&S.stone>=bCost(b.t,b.l+1)&&busyB()<maxB()&&(b.t!=='hall'||!hallWait().length);
function upAllList(){return S.vil.b.filter(b=>!WAR&&!RS&&!b.dmg&&b.t!=='wall'&&!isDeco(b.t)&&!b.bt&&b.l<bCap(b.t)&&(b.t!=='hall'||!hallWait().length)).sort((x,y)=>bCost(x.t,x.l+1)-bCost(y.t,y.l+1))}
function upAll(){if(WAR||RS)return;let n=0,sp=0;const ws=[];for(const x of upAllList()){if(busyB()>=maxB())break;const c=bCost(x.t,x.l+1);if(S.stone<c)continue;if(x.t==='hall'&&n)continue;S.stone-=c;sp+=c;x.sp=(x.sp||0)+c;x.nl=x.l+1;x.bt=Date.now()+bTime(x.t,x.nl)*1000;S.stats.buys++;S.stats.builds=(S.stats.builds||0)+1;n++}
  if(n){sfx('build');vib(20);vToast(`${n} amélioration${n>1?'s':''} lancée${n>1?'s':''} · ${fmt(sp)} pierre`);try{if(V3)syncWorkers()}catch(e){}vBubbles();upAllBtn()}
  else{sfx('miss');vToast(busyB()>=maxB()?'Tes ouvriers sont tous occupés : attends la fin d\'un chantier':!upAllList().length?'Tout est déjà au niveau maximum':'Pas assez de pierre')}}
/* collect every quarry and essence well at once */
function colAll(){if(WAR||RS)return;let st=0,es=0;const el=biome(S.maxZone).el;
  for(const b of S.vil.b){if(b.bt)continue;if(b.t==='mine'){const g=Math.floor(b.st||0);if(g>=1){st+=g;b.st=0}}else if(b.t==='well'){const n=Math.floor(b.st||0);if(n>=1){es+=n;b.st-=n}}}
  if(!st&&!es){sfx('miss');vToast('Rien à récolter pour l\'instant');return}
  if(st)S.stone=(S.stone||0)+st;if(es){S.ess[el]+=es;S.stats.essG+=es}sfx('coin');if(es)setTimeout(()=>sfx('chest'),150);vib(15);dirty=true;
  vToast([st?`+${fmt(st)} pierres`:'',es?`+${es} essence ${EL[el].n}`:''].filter(Boolean).join(' · '));vBubbles();colAllBtn()}
function colAllBtn(){const b=$('vcolall');if(!b)return;const ic=b.querySelector('.colic');if(ic&&!ic.innerHTML)ic.innerHTML=STONE;b.classList.toggle('ok',S.vil.b.some(x=>!x.bt&&(x.t==='mine'||x.t==='well')&&(x.st||0)>=1))}
function upAllBtn(){const b=$('vupall');if(!b)return;const ok=S.vil.b.some(canUpB);b.classList.toggle('ok',ok)}
/* green arrows only on what can really start now: one per free worker, the castle first, then the cheapest */
function upShow(){const free=Math.max(0,maxB()-busyB());if(!free)return new Set();return new Set(S.vil.b.filter(canUpB).sort((a,c)=>(a.t==='hall'?-1:0)-(c.t==='hall'?-1:0)||bCost(a.t,a.l+1)-bCost(c.t,c.l+1)).slice(0,free))}
let vUpSig='';function vUpCheck(){if(!$('vill').classList.contains('on'))return;const us=upShow(),sg=S.vil.b.map(b=>us.has(b)?1:0).join('');if(sg!==vUpSig){vUpSig=sg;vBubbles();upAllBtn()}colAllBtn()}
/* a limited bridge between the two currencies: some adventure gold can be turned into stone each day, never enough to buy the whole village */
const xchCap=()=>Math.round(300*1.5**(hallL()-1)),xchLot=()=>Math.ceil(xchCap()/4),xchPrice=()=>Math.ceil(xchLot()*goldOf(Math.max(1,S.maxZone))*.5);
const xchLeft=()=>{if(!S.xch||S.xch.day!==dayKey())S.xch={day:dayKey(),n:0};return Math.max(0,xchCap()-S.xch.n)};
function xchHtml(){const l=xchLeft(),n=Math.min(l,xchLot()),p=xchPrice();return `<div class="vexp vxch"><div><b>Échanger de l'or contre de la pierre</b><small>${l?`Encore ${fmt(l)} pierres échangeables aujourd'hui.`:'Limite du jour atteinte, reviens demain.'} La pierre se gagne surtout avec les carrières, la défense et les attaques.</small></div><button class="buy" data-xch ${!n||S.gold<p?'disabled':''}><small>${COIN}${fmt(p)}</small><span>${STONE}+${fmt(n)}</span></button></div>`}
function vBubbles(){
  const UPS=upShow();const h=S.vil.b.map((b,i)=>{if(b.bt)return `<button class="vbub vtm" data-i="${i}" data-sel="1" aria-label="En construction">${fmtT((b.bt-Date.now())/1000)}</button>`;if(labBusy(b))return `<button class="vbub vtm vlab" data-i="${i}" aria-label="Recherche en cours">${fmtT((S.labR.end-Date.now())/1000)}</button>`;if(b.t==='mine'&&(b.st||0)>=Math.max(1,mineRate(b.l)*30))return `<button class="vbub" data-i="${i}" aria-label="Récolter la pierre">${STONE}</button>`;
    if(b.t==='well'&&(b.st||0)>=1)return `<button class="vbub" data-i="${i}" aria-label="Récolter les essences">${elIcon(biome(S.maxZone).el)}</button>`;
    if(b.dmg)return `<button class="vbub vrep" data-i="${i}" data-sel="1" aria-label="À réparer"><span class="rpic"></span></button>`;
    if(UPS.has(b))return `<button class="vbub vup" data-i="${i}" data-sel="1" aria-label="Amélioration possible"><span class="uparr"></span></button>`;return ''}).join('');
  /* rebuilt only when the bubbles themselves change: the timers tick in place (rebuilding every second made them blink) */
  const sig=h.replace(/(class="vbub (?:vtm|vtm vlab)"[^>]*>)[^<]*/g,'$1');if(sig===vBubSig&&$('vbubs').childElementCount)return;vBubSig=sig;
  setH($('vbubs'),h);if(V3)V3.bsig=null;
}
let vBubSig='';
$('vbubs').addEventListener('click',e=>{const b=e.target.closest('.vbub');if(!b)return;const x=S.vil.b[+b.dataset.i];if(x&&(x.bt||b.classList.contains('vlab')||b.classList.contains('vup')||b.classList.contains('vrep'))){vSel=+b.dataset.i;vSheet='info';vRender();return}if(x){vCollect(x);vBounce(x);vRender()}});
async function makeThumbs(){
  /* only the buildings missing from the saved pictures are drawn (a new building does not redraw all the others) */
  let need=BKEYS.filter(t=>t!=='hall');{const ch=await cget('vth7');if(ch){Object.assign(V3.thumbs,ch);need=need.filter(t=>!ch[t]);vSheetRender();if(!need.length)return}}
  const T=V3.T,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(140,140);R.outputEncoding=T.sRGBEncoding;
  const sc=new T.Scene();sc.add(new T.HemisphereLight(0xdfefff,0x4a5a3a,.75));const l=new T.DirectionalLight(0xfff0d8,1.0);l.position.set(-4,8,6);sc.add(l);
  const cam=new T.PerspectiveCamera(30,1,.1,100);
  for(const t of need){
    const g=new T.Group();const parts=bParts({t,q:t==='wall'?0:1,r:t==='wall'?2:0,l:isDeco(t)?1:2});
    for(const [n,rot,ox,oz,s,tc,py] of parts){const m=await model(n);if(tc!=null)partTint(m,tc);if(t==='wall'){if(rot==='tan')m.rotation.y=0;else m.rotation.y=Math.PI/2+(rot==='out-'?-Math.PI/3:rot==='out+'?Math.PI/3:0)}if(ox!==undefined)m.position.set(ox,py||0,oz);if(BLD[t].deco)m.scale.setScalar(fitScale(m,s||1.2));else if(t==='wall'&&s)m.scale.set(1,s,1);else if(s)m.scale.setScalar(s);g.add(m)}
    const tile=await model('hex_grass');g.add(tile);sc.add(g);
    const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).length();
    cam.position.set(c.x+sz*.55,c.y+sz*.62,c.z+sz*.95);cam.lookAt(c);R.render(sc,cam);V3.thumbs[t]=R.domElement.toDataURL('image/png');sc.remove(g);
  }
  R.dispose();cset('vth7',{...V3.thumbs});vSheetRender();
}
function specHtml(b){const L=VSPEC[b.t];if(b.l<SPECL)return `<div class="specbox off"><b>Spécialité au niveau ${SPECL}</b><small>${L.map(p=>p.n).join(' ou ')}</small></div>`;
  return `<div class="specbox"><b>Spécialité</b>${b.sp==null?'<small>Choisis comment cette tour se bat (gratuit).</small>':`<small>Changer coûte ${fmt(specCost(b))} pierres.</small>`}<div class="skrow">${L.map((p,i)=>`<button class="${b.sp===i?'on':''}" data-vspec="${i}"><b>${p.n}</b><small>${p.d}</small></button>`).join('')}</div></div>`}
function vRender(){
  $('vstone').textContent=fmt(Math.floor(S.stone||0));$('vgold').textContent=fmt(S.gold);$('vstars').textContent=fmt(S.stars);$('vtitle').textContent=`Château ${hallL()} · Ouvriers ${maxB()-busyB()}/${maxB()}`;
  $('vhint').style.display=vMode?'flex':'none';
  $('vring').style.display='none';$('vcancel').style.display=vMode&&vMode.k==='wall'?'none':'';
  if(vMode&&vMode.k==='wall'){const tl=vMode.tool;$('vhintt').textContent=tl==='erase'?'Touche un rempart (en rouge) pour le retirer : la moitié du prix est rendue.':tl==='one'?'Touche une case libre pour y poser un rempart.':!vMode.a?'Ligne : touche la case de départ.':!vMode.prev?'Ligne : touche maintenant la case d\'arrivée.':`Le tracé est en jaune : appuie sur « Construire » en bas.`}
  else if(vMode&&vMode.k==='expand'){$('vhintt').textContent=`Touche l'eau en jaune pour acheter une parcelle de 7 cases (${fmt(pcCost())} pierres)`}
  else if(vMode&&vMode.k==='edit'){$('vhintt').textContent=VED&&VED.sel?'Touche une case libre : '+(BLD[VED.sel]?BLD[VED.sel].n:''):'Touche un bâtiment pour le reprendre'}
  else if(vMode){$('vhintt').textContent=vMode.k==='place'?`Touche une case libre pour placer : ${BLD[vMode.t].n} (${fmt(bCost(vMode.t,1))} pierres)`:'Touche une case libre pour déplacer le bâtiment'}
  $('vdefn').textContent='Vague '+S.def.lvl+(isWE()?' · ×2':'');$('vdef').classList.toggle('we',isWE());
  syncV3();vBubbles();vSheetRender();try{raidBtn()}catch(e){}
}

/* village plans: three saved layouts; applying one moves every building it knows back to its saved place
   (a building built after the plan stays where it is, and nothing is ever placed outside the land) */
const PLANN=3;
function bId(b){if(!b.id){S.vil.nid=(S.vil.nid||0)+1;b.id=S.vil.nid}return b.id}
function planSave(i){if(!S.vil.plans)S.vil.plans=[];const pos={};for(const b of S.vil.b)pos[bId(b)]=[b.q,b.r,b.rot||0];S.vil.plans[i]={t:Date.now(),pos,n:S.vil.b.length};dirty=true;save();sfx('claim');vToast('Plan '+(i+1)+' enregistré');vRender()}
function planApply(i){const P=S.vil.plans&&S.vil.plans[i];if(!P)return;const key=(q,r,w)=>q+','+r+','+(w?1:0),cl=new Set(),mv=[],k0=b=>key(b.q,b.r,b.t==='wall');
  for(const b of S.vil.b){const p=b.id&&P.pos[b.id];if(p)mv.push([b,p]);else cl.add(k0(b))}
  const later=[];for(const [b,p] of mv){const k=key(p[0],p[1],b.t==='wall');if(inLand(p[0],p[1])&&!cl.has(k)){cl.add(k);b.q=p[0];b.r=p[1];b.rot=p[2]||0}else later.push(b)}
  for(const b of later){if(!cl.has(k0(b))){cl.add(k0(b));continue}const h=HEXES.find(([q,r])=>!cl.has(key(q,r,b.t==='wall')));if(h){b.q=h[0];b.r=h[1];cl.add(k0(b))}}
  dirty=true;save();sfx('build');vib(20);vToast('Plan '+(i+1)+' appliqué'+(later.length?` (${later.length} bâtiment${later.length>1?'s':''} gardé${later.length>1?'s':''} ailleurs)`:''));vSheet='';vRender()}
function plansHtml(){const L=S.vil.plans||[];return `<div class="vs-h"><div><h3>Plans du village</h3><span class="lv">${PLANN} dispositions</span></div><button class="vx" data-vclose aria-label="Fermer">✕</button></div>
  <p class="note">Enregistre la place de tous tes bâtiments, essaie autre chose, puis reviens à ton plan en un geste. Gratuit.</p><button class="vb2" data-vedit style="width:100%;margin-bottom:8px">Éditer le village : tout retirer puis replacer</button>
  ${[...Array(PLANN)].map((_,i)=>{const p=L[i];return `<div class="plrow"><div><b>Plan ${i+1}</b><small>${p?`${agoTxt(p.t)} · ${Object.keys(p.pos).length} bâtiments`:'Vide'}</small></div><button class="vb2" data-plsave="${i}">${p?'Remplacer':'Enregistrer'}</button>${p?`<button class="buy" data-plgo="${i}"><span>Appliquer</span></button>`:''}</div>`}).join('')}`}
function tresHtml(){return `<div class="tres"><b>Trésor du roi</b><small>Dépense ton or contre des bonus permanents.</small>${Object.entries(TRES).map(([k,T])=>{const l=trL(k),c=trCost(k);return `<div class="plrow"><div><b>${T.n} · niv ${l}</b><small>${T.d} : +${T.p*l} %${l<TRMAX?` → +${T.p*(l+1)} %`:''}</small></div>${l<TRMAX?`<button class="buy" data-tres="${k}" ${S.gold<c?'disabled':''}><span>${COIN}${fmt(c)}</span></button>`:'<span class="ok">Max</span>'}</div>`}).join('')}</div>`}
let vShopTab='b';
/* the six edges of the selected wall, placed as they look from the village camera: tap one to put or take away its fence */
function wallLinkHtml(b){const E=wallEdges(b);
  const bt=NB6.map(([q,r],k)=>{const [x,z]=hx(q,r),on=E.includes(k);return `<button class="wlk ${on?'on':''}" data-wed="${k}" style="left:${50+x*19}%;top:${50+z*19}%">${on?'Palissade':'Vide'}</button>`}).join('');
  return `<div class="wlinks"><b>Palissades de ce rempart</b><small>Touche un bord pour poser ou enlever sa palissade.</small><div class="wlhex"><span class="wlc">Ici</span>${bt}</div>
    <button class="vb2" data-wnl>${b.nl?'Rangée séparée · relier':'Rangée reliée · séparer'}</button><button class="vb2" data-wedring>Pareil pour toute l'enceinte</button>${(()=>{const R=wallRingOf(b),up=R.filter(x=>x.l<bCap('wall')),c=up.reduce((a,x)=>a+bCost('wall',x.l+1),0);
      return `<div class="wring"><b>Toute l'enceinte : ${R.length} rempart${R.length>1?'s':''}</b>${up.length?`<button class="buy" data-wringup data-c="${c}"><small>Améliorer les ${up.length}</small><span>${STONE}${fmt(c)}</span></button>`:''}<button class="vb2" data-wringdel>Retirer l'enceinte (+${fmt(R.reduce((a,x)=>a+refundOf(x),0))} or)</button></div>`})()}${b.ed!==undefined?'<button class="vb2" data-wedauto>Revenir en automatique</button>':'<small>Réglage automatique</small>'}</div>`}
function vSheetRender(){
  let h='';if(VED)vSheet='edit';
  if(vSheet==='edit'&&VED){h=vEdHtml()}
  else if(vSheet==='plans'){h=plansHtml()}
  else if(vSheet==='info'&&S.vil.b[vSel]){
    const b=S.vil.b[vSel],B=BLD[b.t],cap=bCap(b.t),c=bCost(b.t,b.l+1),hw=b.t==='hall'?hallWait():[],canUp=!b.bt&&b.l<cap&&!hw.length;
    h=`<div class="vs-h"><div><h3>${B.n}</h3><span class="lv">niv ${b.l}${b.t!=='wall'&&!isDeco(b.t)&&LVLN[b.l]?' · '+LVLN[b.l]:''}</span></div><button class="vx" data-vclose aria-label="Fermer">✕</button></div><p class="note">${B.d}</p>
    ${b.dmg?`<div class="hwait vdmg"><b>Endommagé par une attaque</b><small>Il ne produit plus et ne défend plus tant qu'il n'est pas réparé.</small><button class="vb2" data-vrep ${S.stone<repCost(b)?'disabled':''}>Réparer · <span class="cost">${STONE}${fmt(repCost(b))}</span></button>${dmgList().length>1?`<button class="vb2" data-vrepall2>Tout réparer (${dmgList().length}) · <span class="cost">${STONE}${fmt(dmgList().reduce((a,y)=>a+repCost(y),0))}</span></button>`:''}</div>`:''}
    <div class="chips" style="margin:8px 0"><span class="ok">${B.eff(b.l)}</span>${canUp?`<span>Niveau ${b.l+1} : ${B.eff(b.l+1)}</span>`:''}</div>
    ${canUp&&b.t!=='wall'&&!isDeco(b.t)?`<p class="uptime">⏱ Amélioration vers le niveau ${b.l+1} : <b>${fmtT(bTime(b.t,b.l+1))}</b> · occupe 1 ouvrier (${maxB()-busyB()}/${maxB()} libres)</p>`:''}
    ${VSPEC[b.t]?specHtml(b):''}${b.t==='mine'?`<p class="note">En stock : ${fmt(b.st||0)} pierres (max ${fmt(mineCap(b.l))})</p>`:''}${b.t==='well'?`<p class="note">En stock : ${Math.floor(b.st||0)} essence${(b.st||0)>=2?'s':''} (max ${3*b.l})</p>`:''}
    ${b.bt?`<div class="cons"><b>En construction vers le niveau ${b.nl} · <span class="vtm2" data-i="${vSel}">${fmtT((b.bt-Date.now())/1000)}</span></b><div class="bar"><i style="width:${Math.round(100*(1-(b.bt-Date.now())/1000/bTime(b.t,b.nl)))}%"></i></div><button class="buy" data-vskip ${S.stars<skipCost(b)?'disabled':''}><small>Terminer maintenant</small><span>${STAR}${skipCost(b)}</span></button><button class="vb2 vcancelb" data-vcanc>Annuler · rendre <span class="cost">${STONE}${fmt(bCost(b.t,b.nl))}</span></button></div>`:''}
    <div class="vbtns">${(b.t==='mine'||b.t==='well')?`<button class="buy" data-vcol><span>Récolter</span></button>`:''}
    ${hw.length&&!b.bt&&b.l<cap?`<div class="hwait"><b>Améliore d'abord les autres bâtiments (${hw.length})</b><small>Ils doivent être au niveau maximum du château (${hallL()}) : ${[...new Set(hw.map(x=>BLD[x.t].n))].slice(0,6).join(', ')}${hw.length>6?'…':''}</small><button class="vb2" data-vnext>Voir le suivant</button></div>`:''}
    ${canUp?`<button class="buy" data-vup data-c="${c}"><small>Améliorer${b.t!=='wall'?' · '+fmtT(bTime(b.t,b.l+1)):''}</small><span>${STONE}${fmt(c)}</span></button>`:!isDeco(b.t)&&!b.bt?`<button class="buy" disabled>${b.l>=cap?`<small>${b.t==='hall'?'Niveau max':'Améliore le Château'}</small><span>niv ${cap} max</span>`:hw.length?`<small>Château niveau ${b.l+1}</small><span>${STONE}${fmt(c)}</span>`:`<small>Améliorer</small><span>${STONE}${fmt(c)}</span>`}</button>`:''}
    ${b.t==='wall'?(()=>{const ws=S.vil.b.filter(x=>x.t==='wall'&&x.l<bCap('wall'));if(!ws.length)return '';const lo=Math.min(...ws.map(x=>x.l)),n=ws.filter(x=>x.l===lo).length,c=bCost('wall',lo+1);return `<button class="buy" data-vwallall data-c="${c}"><small>Tous niv ${lo} → ${lo+1} (${n})</small><span>${STONE}${fmt(c)} ch.</span></button>`})():''}
    ${skinOk(b)&&S.skins&&Object.keys(SKINS).some(k=>S.skins[k])?`<div class="skinbox"><b>Apparence</b><div class="skrow"><button class="${!b.sk?'on':''}" data-skin="">Normale</button>${Object.keys(SKINS).filter(k=>S.skins[k]).map(k=>`<button class="${b.sk===k?'on':''}" data-skin="${k}">${SKINS[k].n}</button>`).join('')}</div><button class="vb2" data-skinall="${b.sk||''}">Pareil pour tout le village</button><small>${Object.keys(SKINS).filter(k=>S.skins[k]).map(k=>SKINS[k].d).join(' · ')}</small></div>`:''}${b.t==='lab'&&b.l>0&&!b.bt?labHtml():''}${b.t==='wall'?wallLinkHtml(b):''}${b.t!=='wall'&&wallAt(b.q,b.r)?'<button class="vb2" data-vselwall>Rempart de cette case</button>':''}${b.t==='wall'?'<button class="vb2" data-vwalls>Outils remparts</button>':''}<button class="vb2" data-vrot>Tourner ↻</button><button class="vb2" data-vmove>Déplacer</button>${b.t!=='hall'?`<button class="vb2" data-vsell>Démolir</button>`:''}</div>`;
  }else if(vSheet==='wall'&&vMode&&vMode.k==='wall'){
    const n=bCount('wall'),mx=bMax('wall'),c=bCost('wall',1),left=mx-n,tl=vMode.tool;
    const ringFree=landEdge().filter(h=>hexFreeFor(...h,'wall')).length,rn=Math.max(0,Math.min(ringFree,left,Math.floor(S.stone/c)));
    const ws=S.vil.b.filter(x=>x.t==='wall'&&x.l<bCap('wall')),lo=ws.length?Math.min(...ws.map(x=>x.l)):0,grp=ws.filter(x=>x.l===lo).length,uc=lo?bCost('wall',lo+1):0;
    h=`<div class="vs-h"><div><h3>Remparts</h3><span class="lv">${n} / ${mx}</span></div><button class="vx" data-vclose aria-label="Fermer">✕</button></div>
    <button class="big wbig" data-wring ${rn?'':'disabled'}>Entourer tout le terrain<small>${ringFree?`${rn} morceau${rn>1?'x':''} · ${fmt(rn*c)} pierres`:'Le tour est déjà complet'}</small></button>
    <div class="wtools">${[['one','Un par un','Touche une case'],['line','Ligne','Départ puis arrivée'],['erase','Retirer','Rend 50 %']].map(([k,a,d])=>`<button class="wt ${tl===k?'on':''}" data-wtool="${k}"><b>${a}</b><small>${d}</small></button>`).join('')}</div>
    ${(()=>{const u=wallUndoList();return u.length?`<div class="wconf"><button class="vb2 wundo" data-wundo>↶ Annuler la dernière pose : ${u.length} rempart${u.length>1?'s':''} (+${fmt(u.length*S.vil.wu.c)} or)</button></div>`:''})()}
    ${tl==='line'&&vMode.prev?`<div class="wconf"><button class="buy" data-wok><small>Construire ${vMode.prev.length}</small><span>${STONE}${fmt(vMode.prev.length*c)}</span></button><button class="vb2" data-wredo>Recommencer</button></div>`:''}
    ${grp?`<div class="wconf"><button class="buy" data-vwallall data-c="${uc}"><small>Améliorer ${grp} rempart${grp>1?'s':''} niv ${lo} → ${lo+1}</small><span>${STONE}${fmt(uc)} chacun</span></button></div>`:''}
    <p class="note">${fmt(c)} or le morceau, construit tout de suite. Les remparts bloquent les squelettes pendant les raids (ils doivent les casser pour entrer) et donnent des PV au village en défense. Il en reste ${left} à poser (plus avec un Château plus haut).</p>`;
  }else if(vSheet==='story'){h=storyHtml();
  }else if(vSheet==='war'){
    h=warHtml();
  }else if(vSheet==='raid'){
    const R=raidState(),s=Math.max(0,(R.next-Date.now())/1000);
    h=`<div class="vs-h"><h3>Raids de squelettes</h3><button class="vx" data-vclose aria-label="Fermer">✕</button></div>
    ${raidDone()?'':kingNext()?'<p class="kingtag">Cette semaine : le prochain raid est le <b>Raid du Roi</b> (plus de squelettes et un boss). Gagne-le pour un paquet épique.</p>':'<p class="note">Raid du Roi de la semaine déjà vaincu. Le prochain arrive lundi.</p>'}
    <div class="raidinfo"><div class="rbig">Niv ${Math.min(R.lvl,RAIDMAX)}</div><p class="note" style="margin:0">${raidDone()?'<b>Les 20 niveaux de raids sont vaincus : plus aucun raid ne viendra.</b>':`Prochain raid dans <b>${fmtT(s)}</b> (niveau ${R.lvl} / ${RAIDMAX}).`}<br>${R.wins||0} repoussé${(R.wins||0)>1?'s':''} · ${R.losses||0} perdu${(R.losses||0)>1?'s':''}</p></div>
    <p class="note">Les squelettes arrivent de l'eau et attaquent tes bâtiments. Lumi sort du Château pour les combattre (${fmt(heroRaidDps())} dégâts/s, ${fmt(heroRaidHp())} PV, plus fort avec un Château plus haut) : touche un squelette pour qu'il le cible. Tes tours et tes remparts l'aident. Gagne pour de la pierre, de l'or et des étoiles ; perds et ils pillent tes carrières et une partie de ta pierre.</p>
    <h4 style="margin:12px 0 6px">Squelettes</h4><div class="rtypes">${RTYPES.concat(['boss','liche']).map(k=>{const E=ETY[k],ok=!E.u||E.u<=R.lvl;return `<div class="${ok?'':'off'}"><b>${E.n}</b><small>${ok?E.d:'À partir du raid '+E.u}</small></div>`}).join('')}</div>
    ${raidDone()?siegeHtml():'<button class="big" data-vraidgo style="margin-top:8px">Défendre maintenant</button>'}`;
  }else if(vSheet==='shop'){
    const ex=S.vil.ex||0,ec=exCost(ex);
    h=`<div class="vs-h"><h3>Construire</h3><button class="vb2 vplanb" data-vedit>Éditer le village</button><button class="vb2 vplanb" data-vplans>Plans</button><button class="vx" data-vclose aria-label="Fermer">✕</button></div><div class="vexp"><div><b>Agrandir le terrain</b><small>Choisis où : une parcelle de 7 cases à la fois, sans limite. Chaque parcelle peut cacher une surprise ! (${HEXES.length} cases)</small></div><button class="buy" data-vexp data-c="${pcCost()}"><span>${STONE}${fmt(pcCost())}</span></button></div>${xchHtml()}<div class="seg" style="margin:6px 0"><button class="${vShopTab!=='d'?'on':''}" data-vstab="b">Bâtiments</button><button class="${vShopTab==='d'?'on':''}" data-vstab="d">Décorations (${vDeco()})</button></div>${vShopTab==='d'?'<p class="note">Chaque décoration donne +0,5 % d\'or dans l\'aventure (40 au maximum). Construites tout de suite, sans ouvrier.</p>':''}<div class="shop">`+BKEYS.filter(t=>t!=='hall'&&(vShopTab==='d'?isDeco(t):!isDeco(t))).map(t=>{
      const B=BLD[t],mx=bMax(t),n=bCount(t),lock=mx<=0,full2=n>=mx,c=bCost(t,1);
      return `<button class="sh ${lock||full2?'off':''}" data-vbuy="${t}" ${lock||full2||S.stone<c?'disabled':''}>${V3&&V3.thumbs[t]?`<img src="${V3.thumbs[t]}" alt="">`:icon(B.i,'#ffc93c')}<b>${B.n}</b><small>${lock?`Château niv ${bUnlock(t)}`:`${n} / ${mx}${!isDeco(t)&&t!=='wall'?' · ⏱ '+fmtT(bTime(t,1)):' · immédiat'}`}</small><span>${STONE}${fmt(c)}</span></button>`}).join('')+`</div><p class="note">Améliore le Château de Lumi pour construire plus de bâtiments et monter leur niveau.</p>${lvlLegend()}`;
  }else if(vSheet==='arm'){
    const w=eqW(),owned=WEAP.filter(x=>wLvl(x.k)).length;
    h=`<div class="vs-h"><h3>Armurerie</h3><button class="vx" data-vclose aria-label="Fermer">✕</button></div>${tresHtml()}<p class="note" style="margin-bottom:8px">${owned} / ${WEAP.length} armes. L'arme équipée renforce tes coups dans l'aventure et arme ta troupe en défense. Les caisses des défenses en donnent de nouvelles.</p>
    <div class="row"><div class="ic" style="background:${RAR[w.r].c}">${weaponImg(w)}</div><div class="tx"><b>${w.n}</b><span class="lv">niv ${Math.max(1,wLvl(w.k))}/10</span><small>Aventure : coups +${Math.round(eqTap()*100)} %. Défense : ${fmt(wDmg(w))} dégâts, ${w.rate} tirs/s, ${PATN[w.pat]}.</small></div></div>
    <div class="arm">${WEAP.map(x=>{const l=wLvl(x.k),on=x.k===w.k;return `<button class="wp ${on?'on':''} ${l?'':'lock'}" data-weq="${x.k}" style="--rc:${RAR[x.r].c}">${weaponImg(x,!l)}<b>${l?x.n:'???'}</b><small>${RAR[x.r].n}${l?` · niv ${l}`:''}</small>${on?'<i>Équipée</i>':''}</button>`}).join('')}</div>`;
  }
  if(!(vSheet==='war'&&document.activeElement&&document.activeElement.tagName==='INPUT'&&$('vsheet').contains(document.activeElement)))setH($('vsheet'),h);$('vsheet').classList.toggle('on',!!h);
  document.querySelectorAll('#vsheet [data-c]').forEach(x=>{x.disabled=S.stone<+x.dataset.c});
  document.querySelectorAll('#vsheet [data-vbuy]').forEach(x=>{const t=x.dataset.vbuy;x.disabled=bMax(t)<=0||bCount(t)>=bMax(t)||S.stone<bCost(t,1)});
}
let vilJ=0;function openVillage(){
  if(Date.now()-vilJ>600000){vilJ=Date.now();setTimeout(()=>sfx('mvil'),500)}
  if(!S.vil.hex)migrateVil();
  vGrid();if(V3&&V3.bgR!==LANDSIG)vBuildBg();raidState();
  if(V3&&V3.lost){v3Revive();return}
  if(V3&&S.opt&&S.opt.lite&&!V3.q.eco)v3Eco(true);
  try{wevShow()}catch(e){}try{wfIntro()}catch(e){}
  S.tutV=1;amb(true);vTick();setTimeout(preDef,3000);vSel=-1;vMode=null;vSheet='';$('vill').classList.add('on');sfx('ui');
  if(!S.stoneTip){S.stoneTip=1;setTimeout(()=>{helpModal(`<h2>La pierre</h2><p>Le village a sa propre monnaie : la <b>pierre</b> ${STONE}. Elle paie les bâtiments, les remparts, le laboratoire et les parcelles, et elle n'est pas perdue à la Renaissance.</p><p class="note" style="text-align:left">Pour en gagner : récolte tes <b>carrières</b>, défends le village, repousse les raids et attaque d'autres villages. Tu peux aussi échanger un peu d'or chaque jour (menu Construire).</p><button class="big" data-close>Compris</button>`)},900)}
  initV3().then(()=>{if(V3&&$('vill').classList.contains('on')){V3.renderer.setAnimationLoop(v3Frame);vRender()}});vRender();
}
function closeVillage(){if(VED)vEdDone();if(raidLive()){vToast(RS&&RS.war?'Termine ton attaque d\'abord !':'Impossible de partir pendant un raid !');sfx('miss');return}amb(false);$('vill').classList.remove('on');if(V3)V3.renderer.setAnimationLoop(null)}
function vCollect(b){
  if(b.t==='mine'){const g=Math.floor(b.st||0);if(g<1)return;S.stone=(S.stone||0)+g;b.st=0;sfx('coin');vToast('+'+fmt(g)+' pierres')}
  else{const n=Math.floor(b.st||0);if(n<1)return;const el=biome(S.maxZone).el;S.ess[el]+=n;S.stats.essG+=n;b.st-=n;sfx('chest');vToast(`+${n} essence ${EL[el].n}`)}
  dirty=true;
}
function vToast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;$('vtoasts').appendChild(d);setTimeout(()=>d.remove(),2600)}
$('vill').addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b||b.disabled)return;
  if(b.closest('#warui')){if(b.dataset.wm)warMode(b.dataset.wm);return}
  if(VED&&b.id==='vcancel'){vEdCancel();return}
  if(VED&&!b.closest('#vsheet')&&b.id!=='vadv'){vToast('Termine d\'abord l\'édition du village');sfx('miss');return}
  if(raidLive()&&b.id!=='vadv'){if(b.id!=='vraidb')vToast(RS&&RS.war?'Termine ton attaque d\'abord !':'Défends ton village d\'abord !');return}
  if(b.dataset.vclose!==undefined){vSheet='';vSel=-1;if(vMode&&vMode.k==='wall')vMode=null}
  else if(b.id==='vadv'){closeVillage();sfx('ui');full=true;return}
  else if(b.id==='vshop'){vSheet=vSheet==='shop'?'':'shop';vSel=-1;vMode=null;sfx('ui')}
  else if(b.dataset.tres){const k=b.dataset.tres,c=trCost(k);if(trL(k)>=TRMAX||S.gold<c){sfx('miss');return}S.gold-=c;if(!S.tres)S.tres={};S.tres[k]=trL(k)+1;dirty=true;sfx('relic');vib(20);vToast(TRES[k].n+' niveau '+trL(k))}
  else if(b.id==='varm'){vSheet=vSheet==='arm'?'':'arm';vSel=-1;vMode=null;sfx('ui')}
  else if(b.id==='vdef'){vSheet='';vMode=null;startDef();return}
  else if(b.id==='vcancel'){vMode=null}
  else if(b.dataset.vbuy==='wall'||b.dataset.vwalls!==undefined){vMode={k:'wall',tool:'one',a:null,prev:null};vSheet='wall';vSel=-1;sfx('ui')}
  else if(b.dataset.vbuy){vMode={k:'place',t:b.dataset.vbuy};vSheet='';vSel=-1;sfx('ui')}
  else if(b.dataset.wtool){vMode={k:'wall',tool:b.dataset.wtool,a:null,prev:null};sfx('ui')}
  else if(b.dataset.wring!==undefined){wallRing()}
  else if(b.dataset.wundo!==undefined){wallUndo()}
  else if(b.dataset.story!==undefined){storyAttack(+b.dataset.story);return}
  else if(b.dataset.xch!==undefined){const n=Math.min(xchLeft(),xchLot()),p=xchPrice();if(!n||S.gold<p)return;S.gold-=p;S.stone=(S.stone||0)+n;S.xch.n+=n;sfx('coin');vToast(`+${fmt(n)} pierres`);dirty=true}
  else if(b.dataset.vnext!==undefined){const w=hallWait()[0];if(w){vSel=S.vil.b.indexOf(w);vSheet='info';sfx('ui')}}
  else if(b.dataset.wok!==undefined){if(vMode&&vMode.prev){placeWalls(vMode.prev);vMode.a=null;vMode.prev=null}}
  else if(b.dataset.wredo!==undefined){if(vMode){vMode.a=null;vMode.prev=null}}
  else if(b.id==='vring'){wallRing();if(bCount('wall')>=bMax('wall'))vMode=null}
  else if(b.dataset.vexp!==undefined){if(S.stone<pcCost()){vToast('Pas assez de pierre');sfx('miss');return}vMode={k:'expand'};vSheet='';vSel=-1;sfx('ui')}
  else if(b.dataset.vwallall!==undefined){const ws=S.vil.b.filter(x=>x.t==='wall'&&x.l<bCap('wall')),lo=Math.min(...ws.map(x=>x.l)),grp=ws.filter(x=>x.l===lo),c=bCost('wall',lo+1);let n=0;for(const x of grp){if(S.stone<c)break;S.stone-=c;x.sp=(x.sp||0)+c;x.l++;n++}if(n){sfx('build');vib(20);vToast(`${n} rempart${n>1?'s':''} passé${n>1?'s':''} au niveau ${lo+1}`)}}
  else if(b.dataset.glogin!==undefined){googleLogin();return}
  else if(b.dataset.oreg!==undefined){onlRegister($('pname')&&$('pname').value);return}
  else if(b.dataset.orefresh!==undefined){onlRefresh(true,true);return}
  else if(b.dataset.wv){warV=b.dataset.wv;if(warV==='s'&&!ONL.tgt&&!ONL.match){const pl=(ONL.players||[]).filter(x=>x.id!==S.acct.id);const q=pl.length&&matchPick(pl);ONL.match=q&&q.id}sfx('ui');$('vsheet').scrollTop=0}
  else if(b.dataset.wtab){warTab=b.dataset.wtab;sfx('ui')}
  else if(b.dataset.wtgt!==undefined){ONL.tgt=b.dataset.wtgt||null;warV=ONL.tgt?'t':'s';sfx('ui');$('vsheet').scrollTop=0}
  else if(b.dataset.ofadd){const f=frGet();if(!f.includes(b.dataset.ofadd))f.push(b.dataset.ofadd);sfx('coin');vToast(pName(b.dataset.ofadd)+' ajouté à tes amis')}
  else if(b.dataset.dlogall!==undefined){showModal(`<h2>Attaques subies</h2><div class="dlogfull">${(S.dhist||[]).map(dlogRow).join('')}</div><button class="big alt" data-close style="margin-top:8px">Fermer</button>`);return}
  else if(b.dataset.ofdel){S.friends=frGet().filter(x=>x!==b.dataset.ofdel);sfx('miss')}
  else if(b.dataset.osearch!==undefined){const pl=(ONL.players||[]).filter(x=>x.id!==S.acct.id);if(!pl.length)return;ONL.mLast=ONL.match;const p=matchPick(pl);ONL.match=p&&p.id;sfx('ui');vRender();return}
  else if(b.dataset.olbshow!==undefined){ONL.showLb=true;sfx('ui');vRender();return}
  else if(b.dataset.olbhide!==undefined){ONL.showLb=false;sfx('ui');vRender();return}
  else if(b.dataset.oatk){onlAttack(b.dataset.oatk);return}
  else if(b.dataset.ogift){const id=b.dataset.ogift;ONL.sent.push(id);onlCall('send_gift',{p_to:id},'Cadeau envoyé à '+pName(id));return}
  else if(b.dataset.olb){ONL.lb=b.dataset.olb;sfx('ui');vRender();return}
  else if(b.dataset.ojoin){onlCall('join_clan',{p_clan:b.dataset.ojoin},'Bienvenue dans le clan !');return}
  else if(b.dataset.cbgo!==undefined){cbStart();return}
  else if(b.dataset.cbclaim!==undefined){if(S.cbW===weekId())return;S.cbW=weekId();S.epacks=(S.epacks||0)+1;S.stars+=25;toast('Boss du clan vaincu : paquet épique et 25 étoiles !','');sfx('relic');dirty=true;vRender();return}
  else if(b.dataset.oleave!==undefined){onlCall('leave_clan',{},'Tu as quitté le clan');return}
  else if(b.dataset.oclan!==undefined){const n=($('clanname')&&$('clanname').value||'').trim();if(n.length<2){vToast('Nom trop court');return}onlCall('create_clan',{p_name:n},'Clan créé !');return}
  else if(b.dataset.oclanq!==undefined){if(S.clanQ===weekId())return;S.clanQ=weekId();const st=200*hallL();S.stone=(S.stone||0)+st;S.stars+=20;toast(`Quête de clan : +${fmt(st)} pierres, +20 étoiles`,'');sfx('relic');dirty=true;vRender();return}
  else if(b.dataset.oclanw!==undefined){if(S.clanW===weekId())return;S.clanW=weekId();S.epacks=(S.epacks||0)+1;toast('Paquet épique du clan gagné !','');sfx('relic');dirty=true;vRender();return}
  else if(b.id==='vptb'){if(S.maxZone<PTUNLOCK){vToast('Le portail s\'ouvre à la zone '+PTUNLOCK);return}if(ptGet().runs>=PTRUNS){vToast('Plus de passage aujourd\'hui, reviens demain');return}closeVillage();ptStart();return}
  else if(b.id==='vdgb'){if(S.maxZone<DGUNLOCK){vToast('Le donjon s\'ouvre à la zone '+DGUNLOCK);return}if(dgGet().runs>=DGRUNS){vToast('Plus d\'entrée aujourd\'hui, reviens demain');return}closeVillage();dgStart();return}
  else if(b.dataset.lab){const k=b.dataset.lab,l=tLvl(k),c=labCost(k,l+1);if(S.labR||l>=labMax()||S.stone<c)return;S.stone-=c;S.labR={k,to:l+1,end:Date.now()+labTime(l+1)*1000};try{if(V3)syncWorkers()}catch(e){}sfx('build');vToast(`Recherche lancée : ${TRP[k].n} niveau ${l+1}`)}
  else if(b.dataset.labskip!==undefined){const R=S.labR;if(!R)return;const c=Math.max(2,Math.ceil((R.end-Date.now())/120000));if(S.stars<c)return;S.stars-=c;R.end=Date.now();labTick()}
  else if(b.dataset.cdk){const id=b.dataset.cdk;let d=cdeckGet();if(d.includes(id))d=d.filter(x=>x!==id);else if(d.length<CDECK)d.push(id);else{vToast('Deck de combat plein : retire d\'abord une carte');sfx('miss');return}S.cdeck=d;sfx('ui')}
  else if(b.dataset.arm){const [k,d]=b.dataset.arm.split(':'),a=armyGet();a[k]=Math.max(0,(a[k]||0)+(+d));if(armyUsed(a)<=armyCap()){S.army=a;sfx('ui')}else sfx('miss')}
  else if(b.id==='vtdb'){if(RS)return;tdAsk();return}
  else if(b.id==='vupall'){upAll()}
  else if(b.dataset.vrep!==undefined){const x=S.vil.b[vSel];if(x&&repairOne(x))vToast(BLD[x.t].n+' réparé')}
  else if(b.dataset.vrepall2!==undefined){repairAll()}
  else if(b.id==='vcolall'){colAll()}
  else if(b.id==='vstb'){vSheet=vSheet==='story'?'':'story';vSel=-1;vMode=null;sfx('ui');if(vSheet)tutoOnce('story',...TUTO.story)}
  else if(b.id==='vnext'){nextShow();return}
  else if(b.id==='vwarb'){onlRefresh();vSheet=vSheet==='war'?'':'war';warV='home';ONL.tgt=null;vSel=-1;vMode=null;sfx('ui')}
  else if(b.dataset.wshare!==undefined){warShare();return}
  else if(b.dataset.wattack!==undefined){const o=warImport(warDecode($('wcode').value||window.__wcode||''));if(o)warStart(o);return}
  else if(b.id==='vraidb'){vSheet=vSheet==='raid'?'':'raid';vSel=-1;vMode=null;sfx('ui')}
  else if(b.dataset.vraidgo!==undefined){if(!raidLive()){vSheet='';raidStart(true)}}
  else if(b.dataset.vup!==undefined){const x=S.vil.b[vSel],c=bCost(x.t,x.l+1);if(x.dmg){vToast('Répare d\'abord ce bâtiment');sfx('miss');return}if(x.bt||S.stone<c||x.l>=bCap(x.t)||(x.t==='hall'&&hallWait().length))return;if(x.t==='wall'){S.stone-=c;x.sp=(x.sp||0)+c;x.l++;sfx('build');vib(15)}else if(busyB()>=maxB()){vToast('Tes ouvriers sont tous occupés : attends la fin d\'un chantier');sfx('miss')}else{S.stone-=c;x.sp=(x.sp||0)+c;x.nl=x.l+1;x.bt=Date.now()+bTime(x.t,x.nl)*1000;S.stats.buys++;S.stats.builds=(S.stats.builds||0)+1;sfx('build');vib(20);vToast(`Construction lancée : ${fmtT(bTime(x.t,x.nl))}`)}}
  else if(b.dataset.vcanc!==undefined){const x=S.vil.b[vSel];if(!x||!x.bt)return;const c=bCost(x.t,x.nl);S.stone=(S.stone||0)+c;x.sp=Math.max(0,(x.sp||0)-c);
    if(!x.l){S.vil.b.splice(vSel,1);vSel=-1;vSheet=''}else{delete x.bt;delete x.nl}try{if(V3)syncWorkers()}catch(e){}sfx('miss');vToast(`Chantier annulé : +${fmt(c)} pierres`)}
  else if(b.dataset.vskip!==undefined){const x=S.vil.b[vSel];if(!x||!x.bt)return;const k=skipCost(x);if(S.stars<k)return;S.stars-=k;x.bt=Date.now();vTick();sfx('evolve')}
  else if(b.dataset.vstab){vShopTab=b.dataset.vstab;sfx('ui');vSheetRender();return}
  else if(b.dataset.wed!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){wallEdgeToggle(x,+b.dataset.wed);sfx('build');vib(8)}}
  else if(b.dataset.wedring!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){const n=wallEdgeRing(x);vToast(n>1?`Réglage copié sur ${n} remparts de l'enceinte`:'Ce rempart est seul dans son enceinte');sfx('build')}}
  else if(b.dataset.wringup!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){let n=0;for(const y of wallRingOf(x).sort((a,c)=>a.l-c.l)){if(y.l>=bCap('wall'))continue;const c=bCost('wall',y.l+1);if(S.stone<c)break;S.stone-=c;y.sp=(y.sp||0)+c;y.l++;n++}if(n){sfx('build');vib(20);vToast(`${n} rempart${n>1?'s':''} amélioré${n>1?'s':''}`)}else{sfx('miss');vToast('Pas assez de pierre')}}}
  else if(b.dataset.wringdel!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){const R=new Set(wallRingOf(x));let g=0;for(const y of R)g+=refundOf(y);S.stone+=g;S.vil.b=S.vil.b.filter(y=>!R.has(y));vSel=-1;vSheet='';sfx('miss');vib(15);vToast(`${R.size} rempart${R.size>1?'s':''} retiré${R.size>1?'s':''} : +${fmt(g)} pierres`)}}
  else if(b.dataset.wnl!==undefined){const x=S.vil.b[vSel];if(x&&x.t==='wall'){const on=!x.nl,seen=new Set([x]),q=[x];while(q.length){const y=q.pop();for(const o of NB6){const z=wallAt(y.q+o[0],y.r+o[1]);if(z&&!seen.has(z)){seen.add(z);q.push(z)}}}
    for(const y of seen){if(on)y.nl=1;else delete y.nl}vToast(on?`${seen.size} remparts : rangée séparée`:`${seen.size} remparts : rangée reliée`);sfx('build')}}
  else if(b.dataset.vselwall!==undefined){const x=S.vil.b[vSel];const w=x&&wallAt(x.q,x.r);if(w){vSel=S.vil.b.indexOf(w);sfx('ui')}}
  else if(b.dataset.skin!==undefined){const x=S.vil.b[vSel];if(x&&skinOk(x)&&(!b.dataset.skin||(S.skins&&S.skins[b.dataset.skin]))){if(b.dataset.skin)x.sk=b.dataset.skin;else delete x.sk;sfx('build')}}
  else if(b.dataset.skinall!==undefined){const k=b.dataset.skinall;if(k&&!(S.skins&&S.skins[k]))return;for(const x of S.vil.b)if(skinOk(x)){if(k)x.sk=k;else delete x.sk}vToast(k?'Tout le village passe en '+SKINS[k].n:'Apparence normale partout');sfx('build')}
  else if(b.dataset.wedauto!==undefined){const x=S.vil.b[vSel];if(x){delete x.ed;sfx('ui')}}
  else if(b.dataset.vspec!==undefined){const x=S.vil.b[vSel],k=+b.dataset.vspec;if(x&&VSPEC[x.t]&&x.l>=SPECL&&x.sp!==k){const c=x.sp==null?0:specCost(x);if(S.stone<c){vToast('Pas assez de pierre');return}S.stone-=c;x.sp=k;dirty=true;save();sfx('relic');vib(20);vToast('Spécialité : '+VSPEC[x.t][k].n)}}
  else if(b.dataset.djgo!==undefined){djStart();return}
  else if(b.dataset.vplans!==undefined){vSheet='plans';vSel=-1;vMode=null;sfx('page')}
  else if(b.dataset.plsave!==undefined){planSave(+b.dataset.plsave)}
  else if(b.dataset.plgo!==undefined){planApply(+b.dataset.plgo)}
  else if(b.dataset.vrot!==undefined){const x=S.vil.b[vSel];x.rot=((x.rot||0)+1)%6;sfx('rotate');vib(8)}
  else if(b.dataset.vmove!==undefined){vMode={k:'move',idx:vSel};vSheet=''}
  else if(b.dataset.vsell!==undefined){const x=S.vil.b[vSel];if(x.t==='hall')return;const r=refundOf(x);S.stone+=r;S.vil.b.splice(vSel,1);vSel=-1;vSheet='';sfx('miss');vToast('+'+fmt(r)+' pierres rendues')}
  else if(b.dataset.vcol!==undefined){vCollect(S.vil.b[vSel])}
  else if(b.dataset.weq&&wLvl(b.dataset.weq)){S.def.eq=b.dataset.weq;sfx('relic');HB=null;renderHero()}
  dirty=true;vRender();
});
function villageSVG(){
  const bi0=Math.floor((S.def.lvl-1)/3)%DEFB,b=BIOMES[bi0];
  if(BGI&&BGI[bi0])return `<img src="${BGI[bi0]}" alt="" style="display:block;width:100%;height:130px;object-fit:cover;object-position:50% 70%">`;
  return '';
}

/* ---------- defense mode ---------- */
let D=null;
const dcv=$('dcv'),dx=dcv.getContext('2d');
const FONT='"Luckiest Guy","Lilita One",sans-serif';
const sprites={};
/* the defense only draws 3D renders (SPR, ICN); the old hand-drawn sprites are gone */
const NOSPR={ok:false,img:null};
function monSpr(){return NOSPR}
function icoSpr(){return NOSPR}
function foxSpr(){return NOSPR}
const IMG3={};
function icImg(k){if(!ICN[k])return null;let i=IMG3[k];if(!i){i=new Image();i.src=ICN[k];IMG3[k]=i}return i.complete&&i.naturalWidth?i:null}
/* the defense draws at a sharpness that follows the phone: below 40 images a second it steps down (to 60 % at least),
   when it runs easily again it steps back up */
let DRES=1,dFt={ema:1/60,lo:0,hi:0};
function dResTick(raw){const f=dFt;f.ema=f.ema*.95+Math.min(.1,raw)*.05;if(f.ema>1/40){f.lo+=raw;f.hi=0}else if(f.ema<1/55){f.hi+=raw;f.lo=0}else{f.lo=f.hi=0}
  if(f.lo>2&&DRES>.6){DRES=Math.max(.6,DRES-.15);f.lo=0;dGeo()}else if(f.hi>6&&DRES<1){DRES=Math.min(1,DRES+.1);f.hi=0;dGeo()}}
function dGeo(){
  const r=dcv.getBoundingClientRect(),dpr=Math.max(.75,gdpr()*DRES);
  dcv.width=Math.round(r.width*dpr);dcv.height=Math.round(r.height*dpr);dx.setTransform(dpr,0,0,dpr,0,0);
  if(D){D.W=r.width;D.H=r.height;D.ayMax=D.H-124;D.ayMin=D.H*.4;D.ay=Math.max(D.ayMin,Math.min(D.ayMax,D.ay||D.ayMax));D.wallY=D.H-56;placeUnits()}
}
const hw=y=>D.W*(.2+.24*Math.max(0,y)/D.H);
const sx=(u,y)=>D.W/2+u*hw(y);
const sc=y=>.48+.52*Math.max(0,y)/D.H;
const ETYPE={
  norm:{hp:1,v:1,pw:1,r:17},fast:{hp:.55,v:1.9,pw:1,r:15},shield:{hp:1,v:.85,pw:1,r:18,sh:2.4},split:{hp:1.3,v:1,pw:1,r:20},
  big:{hp:4.5,v:.7,pw:3,r:27},archer:{hp:1.8,v:1,pw:1,r:18},mini:{hp:.35,v:1.3,pw:1,r:12},flyer:{hp:.7,v:1.25,pw:1,r:16},healer:{hp:1.4,v:.9,pw:1,r:18},
  bomb:{hp:.8,v:1.45,pw:4,r:17},mole:{hp:1.2,v:1.1,pw:2,r:16},chief:{hp:14,v:.75,pw:6,r:26},
  /* yeti: the cold does not slow it; spectre: the troop's shots go through it, only towers and explosions hurt it */
  yeti:{hp:2.4,v:.95,pw:2,r:23,noslow:1},wisp:{hp:.9,v:1.1,pw:1,r:16,ghost:1}
};
const PERKS=[
  {k:'rate',n:'Cadence',d:'+15 % de tirs',i:'lightning-helix',f:()=>{if(D.inf)D.bR+=.15;else D.bR*=1.15}},
  {k:'dmg',n:'Puissance',d:'+25 % de dégâts',i:'broadsword',f:()=>{if(D.inf)D.bD+=.25*D.bD0;else D.bD*=1.25}},
  {k:'multi',n:'Tir multiple',d:'+1 projectile à chaque tir',i:'ninja-star',f:()=>{D.multi++},max:()=>D.multi>=6},
  {k:'pierce',n:'Perforation',d:'Les tirs traversent un monstre de plus',i:'crossbow',f:()=>{D.pierce++},max:()=>D.pierce>=6},
  {k:'boom',n:'Balles explosives',d:'Chaque impact touche aussi les voisins',i:'burning-meteor',f:()=>{D.boom++},max:()=>D.boom>=4},
  {k:'recruit',n:'Renforts',d:'+6 soldats tout de suite',i:'village',f:()=>{D.n+=6}},
  {k:'shield',n:'Bouclier',d:'Les 6 prochaines pertes sont évitées',i:'templar-shield',f:()=>{D.shield+=6}},
  {k:'frost',n:'Givre',d:'Les monstres avancent 20 % moins vite',i:'ice-bolt',f:()=>{D.slow=Math.min(.6,D.slow+.2)},max:()=>D.slow>=.6},
  {k:'repair',n:'Réparation',d:'Le village récupère la moitié de sa vie',i:'stone-tower',f:()=>{D.wall=Math.min(D.wallMax,D.wall+D.wallMax*.5)}},
  {k:'ally',n:'Archer allié',d:'Un archer de plus au bord de la route',i:'bow-arrow',f:()=>{D.units.push({k:'archer',l:Math.max(1,hallL()),temp:1,cd:0});placeUnits()}},
  {k:'hero',n:'Héros entraîné',d:'La capacité de Lumi recharge 2 fois plus vite',i:'spell-book',f:()=>{D.hcd*=.5},max:()=>D.hcd<=.125}
];
const MODS=[
  {n:'Ruée',d:'Les monstres rapides déferlent',w:{fast:70}},
  {n:'Armure lourde',d:'Les boucliers sont partout',w:{shield:55}},
  {n:'Nuée',d:'Des monstres volants passent au-dessus de ta troupe',w:{flyer:50}},
  {n:'Pluie de caisses',d:'Deux fois plus de caisses à casser',crates:2},
  {n:'Géants',d:'Des brutes dans chaque groupe',w:{big:30}},
  {n:'Prisonniers',d:'Beaucoup de renards à libérer',cages:2},
  {n:'Guérisseurs',d:'Des monstres soignent leurs voisins',w:{healer:30}},
  {n:'Kamikazes',d:'Des monstres explosifs foncent sur ta troupe',w:{bomb:35}},
  {n:'Taupes',d:'Des monstres creusent sous la route',w:{mole:30}},
  {n:'Avalanche',d:'Deux fois plus de troncs dévalent la route',logs:2}
];
const ESPR={norm:'sk_min',mini:'sk_min',split:'sk_min',fast:'sk_rog',shield:'sk_war',big:'sk_war',archer:'sk_mag',healer:'sk_mag',boss:'sk_war',bomb:'sk_rog',mole:'sk_min',chief:'sk_war'};
const FLYK=['fl_skull','fl_pump','fl_skullc','fl_pumpy'];
const SOLK=['so_rog','so_kni','so_rog','so_bar','so_rog','so_mag','so_kni'];
const HSK={
  base:{n:'Frénésie',i:'lightning-helix',cd:16,d:'Cadence ×2 pendant 6 s'},
  guerrier:{n:'Onde de choc',i:'sword-spin',cd:14,d:'Repousse et blesse tout ce qui est devant la troupe'},
  mage:{n:'Pluie de météores',i:'burning-meteor',cd:16,d:'Six météores tombent sur les monstres'},
  rodeur:{n:'Volée de flèches',i:'bow-arrow',cd:13,d:'Une pluie de flèches sur toute la route'}
};
const BOSSK=[{k:'brute',n:'La Brute : frappe le sol'},{k:'invoc',n:'L\'Invocateur : appelle des renforts'},{k:'tireur',n:'Le Bombardier : bombarde ta troupe'},{k:'furtif',n:'Le Furtif : change de côté'},{k:'jumeau',n:'Le Jumeau : se divise en deux'}];
const heroSk=()=>HSK[S.path[2]]||HSK.base;
function genGate(){
  const L=D.L,good=()=>Math.random()<.07?{op:'×',v:2}:{op:'+',v:1+Math.floor(Math.random()*(2+L*.35))},bad=()=>Math.random()<.25?{op:'÷',v:2}:{op:'−',v:3+Math.floor(Math.random()*(3+L*.8))};
  const pair=Math.random()<.07?[good(),good()]:[good(),bad()];
  if(Math.random()<.5)pair.reverse();
  return{y:-50,s:pair};
}
function placeUnits(){
  if(!D||!D.W)return;
  /* towers along the two sides of the road, evenly spaced; many towers are staggered (inner and outer row) and drawn a little smaller */
  const side=D.units.filter(u=>u.k!=='cata'&&u.k!=='ballista'),per=Math.ceil(side.length/2),st=per>6;D.uSc=per>6?.82:1;let si=0;
  for(const u of D.units){
    if(u.k==='cata'){u.x=D.W*[.18,.82,.5][u.ci||0];u.y=D.wallY+30;continue}
    if(u.k==='ballista'){u.x=D.W*[.34,.66,.42][u.ci||0];u.y=D.wallY+26;continue}
    const i=si++,sd=i%2?1:-1,j=Math.floor(i/2),f=per>1?j/(per-1):.5;u.y=D.H*(.22+.62*f);u.x=Math.max(22,Math.min(D.W-22,sx(sd*(st&&j%2?1.45:1.27),u.y)));
  }
}
/* events of one wave, starting at t0 (the infinite mode chains them) */
function defEvents(t0){
  const L=D.L,T=D.T;
  /* high waves: groups a little further apart, so the road never turns into a single crowd */
  for(let t=1;t<T;t+=rnd(.9,1.5)*(1+Math.min(L,40)/60)/(D.we?1.25:1))D.ev.push({t:t0+t,k:'grp'});
  for(let t=3;t<T-3;t+=rnd(4,5.5))D.ev.push({t:t0+t,k:'gate'});
  const cr=D.mod&&D.mod.crates?2:1;for(let t=6;t<T-2;t+=rnd(7,9)/cr)D.ev.push({t:t0+t,k:'crate'});
  if(L>=2){for(let t=5;t<T-2;t+=rnd(6,9))D.ev.push({t:t0+t,k:'barrel'});for(let t=8;t<T-3;t+=rnd(7,10))D.ev.push({t:t0+t,k:'spike'});const cg=D.mod&&D.mod.cages?2:1;for(let t=4;t<T-3;t+=rnd(9,13)/cg)D.ev.push({t:t0+t,k:'cage'})}
  if(L>=4)for(let t=7;t<T-4;t+=rnd(8,12))D.ev.push({t:t0+t,k:'archer'});
  if(L>=2){const lg=D.mod&&D.mod.logs||1;for(let t=9;t<T-3;t+=rnd(9,13)/lg)D.ev.push({t:t0+t,k:'log'})}
  for(let t=4;t<T-2;t+=rnd(6,9)/(D.wx==='etoiles'?2:1))D.ev.push({t:t0+t,k:'bonus'});
  if(L>=3)D.ev.push({t:t0+T*.55,k:'chief'});
  D.ev.push({t:t0+T,k:'boss'});D.ev.sort((a,c)=>a.t-c.t);
}
/* prepares the next wave's terrain while the player is in the village, so "Préparation du terrain" is rarely seen */
function preDef(){if(D||!$('vill').classList.contains('on'))return;const d=$('def');d.style.visibility='hidden';d.classList.add('on');const r=dcv.getBoundingClientRect();d.classList.remove('on');d.style.visibility='';
  if(r.width<50||r.height<50)return;const L=S.def.lvl,bi=Math.floor((L-1)/3)%DEFB,v=(L-1)%3;if(!RBC[roadKey(bi,v,r.width,r.height)])bakeRoad(bi,r.width,r.height,v).catch(()=>{});bakeSprites()}
async function startDef(opt={}){
  unlockAudio();
  {const L=opt.inf?infL():S.def.lvl,bi=Math.floor((L-1)/3)%DEFB,v=(L-1)%3;$('def').classList.add('on');const r=dcv.getBoundingClientRect();const key=roadKey(bi,v,r.width,r.height);
    if(!RBC[key]){$('dtitle').textContent='Préparation du terrain…';await Promise.race([bakeRoad(bi,r.width,r.height,v).catch(e=>console.error(e)),new Promise(x=>setTimeout(x,12000))])}}
  if(!SPR){$('def').classList.add('on');$('dtitle').textContent='Préparation des troupes…';const c=dx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,dcv.width,dcv.height);
    await Promise.race([bakeSprites(),new Promise(r=>setTimeout(r,12000))])}
  startDefRun(opt);
}
/* infinite mode: the monsters follow the player's real strength. Each level measures how long the boss stayed on screen
   and how much the village and the troop suffered; an easy level makes the next one much harder, so the run always ends */
function infAdapt(){
  const tb=D.bvis||0,hurt=(D.wl0-D.wall)/D.wallMax+(D.nl||0)/Math.max(10,D.n0||10);
  const g=tb<3?2.6:tb<6?1.9:tb<10?1.4:tb<16?1.15:1;
  D.eh*=1.32*g*(hurt<.05?1.25:1);
  D.bmul*=tb<3?2.4:tb<6?1.7:tb<10?1.25:tb>22?.85:1;
  D.wdm=1+.12*D.seg;D.bvis=0;D.crP=0;D.nl=0;D.n0=D.n;D.wl0=Math.min(D.wallMax,D.wall+D.wallMax*.2);
}
/* the defense roads keep the first ten regions */
const DEFB=10;
const INFU=30,infL=()=>Math.max(10,S.def.cleared-10);
function startDefRun(opt={}){
  setTimeout(()=>sfx('mdef'),200);
  const L=opt.inf?infL():S.def.lvl,bi=Math.floor((L-1)/3)%DEFB,b=BIOMES[bi];
  D={L,bi,b,t:0,n:vSoldiers(),u:0,wall:vWallMax(),en:[],gates:[],crates:[],barrels:[],spikes:[],cages:[],shots:[],bul:[],proj:[],fx:[],txt:[],ev:[],
    bD:1,bR:1,multi:0,pierce:0,boom:0,shield:0,slow:0,acc:0,boss:null,over:false,paused:false,loot:[],perks:[],kills:0,scroll:0,eh:4.6*1.32**(L-1),
    units:[],traps:levels('trap').slice(0,4),hcd:1,hcdT:0,frz:0,mod:null,banner:2.6,v:(L-1)%3,inf:!!opt.inf,seg:1,bD0:1,bmul:1,wdm:1,bvis:0,nl:0};
  D.wx=isXmas()||isWinter()&&Math.random()<.6?'neige':L>=2&&Math.random()<.45?pick(WXB[bi]||['pluie']):null;D.xm=isXmas();
  Object.assign(D,{logs:[],pk:[],zones:[],combo:0,lastK:-9,bestC:0,dbl:0,gel:0,pendPerk:0,wind:0,metT2:3,wv:{pluie:.85,neige:.8}[D.wx]||1});if(D.v===2)D.eh*=1.15;
  D.wallMax=D.wall;D.wl0=D.wall;D.n0=D.n;
  /* each tower keeps its specialty (level 5+) */
  const tw=(t,n)=>S.vil.b.filter(b=>b.t===t&&b.l>0).sort((a,c)=>c.l-a.l).slice(0,n).map(b=>({l:b.l,P:vSpec(b)}));
  tw('archer',8).forEach(({l,P})=>D.units.push({k:'archer',l,P,cd:Math.random()}));
  tw('mage',4).forEach(({l,P})=>D.units.push({k:'mage',l,P,cd:Math.random()}));
  tw('cata',3).forEach(({l,P},ci)=>D.units.push({k:'cata',l,P,ci,cd:1+Math.random()}));
  tw('frost',4).forEach(({l,P})=>D.units.push({k:'frost',l,P,cd:Math.random()}));
  tw('ballista',3).forEach(({l,P},ci)=>D.units.push({k:'ballista',l,P,ci,cd:1+Math.random()}));
  tw('storm',3).forEach(({l,P})=>D.units.push({k:'storm',l,P,cd:Math.random()}));
  D.bolts=[];if(D.units.length&&!S.tuto?.surch){S.tuto=S.tuto||{};S.tuto.surch=1;dirty=true;setTimeout(()=>{if(D)dTxt('Touche une tour : elle tire 3 fois plus vite pendant 5 s !',D.W/2,D.H*.45,'#ffc93c',16)},3500)}
  if(L>=3&&Math.random()<.6)D.mod=pick(MODS);
  /* a village far stronger than its wave killed every monster the moment it showed up: nothing to see, nothing to do.
     As in the adventure, monsters then get a little more life (5 % of a second of all the village's fire: up to 15 come each second) */
  /* normal waves follow the results: an easy win makes the next ones tougher, a defeat easier (between ×0.4 and ×30) */
  if(!opt.inf){D.adj=Math.max(.4,Math.min(30,S.def.adj||1));D.eh*=D.adj}
  {const fl=(dpsTotal()+towerDps())*.05;if(fl>D.eh){D.ehAdapt=fl/D.eh;D.eh=fl}}
  const T=28+Math.min(L,25)*1.1;D.T=T;
  D.we=isWE();defEvents(0);
  D.pendPerk=1;
  $('def').classList.add('on');$('dtitle').textContent=D.inf?`Mode infini · ${b.n}`:`Vague ${L} · ${D.we?'Horde du week-end':b.n}`;$('perks').classList.remove('on');
  dGeo();
  {const k=roadKey(bi,D.v,D.W,D.H);D.bgc=RBC[k]||null;D.lights=RBL[k]||[];if(!D.bgc)bakeRoad(bi,D.W,D.H,D.v).then(cv=>{if(D&&D.bi===bi){D.bgc=cv;D.lights=RBL[k]||[]}}).catch(()=>{})}
  atmoInit();
  const w=eqW(),col=COLORS[S.color].c;
  D.sold=foxSpr(col,RAR[w.r].c,null);D.lead=foxSpr(col,'#ffc93c',w);
  D.arch=foxSpr('#c58a52','#3f7d5b',{i:'bow-arrow',col:'#c99a6a'});D.mag=foxSpr('#9b7bff','#3b2a8a',{i:'crystal-wand',col:'#7cf5ff'});
  b.mons.concat(b.boss).forEach(m=>monSpr(m,SPEC[m].col));icoSpr('wooden-crate','#d49a5a');
  const hs=heroSk();$('dsk').innerHTML=`<i class="cd"></i>${i3('hs_'+(S.path[2]||'base'),icon(hs.i,'#ffc93c'))}<b>${hs.n.split(' ')[0]}</b>`;
  dLast=performance.now();requestAnimationFrame(dLoop);
}
let dLast=0,drag=null;
/* touching a tower overcharges it: it shoots 3 times faster for 5 s, then rests 20 s */
function dTowerTap(e){const r=dcv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=34;
  for(const u of D.units){const uy=u.k==='cata'||u.k==='ballista'?u.y:u.y-18,d=Math.hypot(u.x-x,uy-y);if(d<bd){bd=d;best=u}}if(!best)return false;
  if(best.bcd>D.t){dTxt('Recharge : '+Math.ceil(best.bcd-D.t)+' s',best.x,best.y-50,'#9aa5b1',14);return true}
  best.boost=D.t+5;best.bcd=D.t+20;best.cd=0;dTxt('Surcharge !',best.x,best.y-50,'#ffc93c',17);sfx('skill');vib(15);return true}
dcv.addEventListener('pointerdown',e=>{if(!D)return;if(!D.paused&&!D.over&&dTowerTap(e)){drag=null;return}drag={x:e.clientX,y:e.clientY,u:D.u,ay:D.ay};try{dcv.setPointerCapture(e.pointerId)}catch(_){}});
dcv.addEventListener('pointermove',e=>{if(!D||!drag)return;D.u=Math.max(-.85,Math.min(.85,drag.u+(e.clientX-drag.x)*1.3/hw(D.ay)));D.ay=Math.max(D.ayMin,Math.min(D.ayMax,drag.ay+(e.clientY-drag.y)*1.1))});
const endDrag=()=>{drag=null};dcv.addEventListener('pointerup',endDrag);dcv.addEventListener('pointercancel',endDrag);
document.addEventListener('keydown',e=>{if(!D||D.over||D.paused)return;const a=kAct(e);if(a)e.preventDefault();if(a==='left')D.u=Math.max(-.85,D.u-.15);if(a==='right')D.u=Math.min(.85,D.u+.15);if(a==='up')D.ay=Math.max(D.ayMin,D.ay-30);if(a==='down')D.ay=Math.min(D.ayMax,D.ay+30);if(a==='main'&&!e.repeat)heroSkill()});
$('dquit').onclick=()=>{if(D&&!D.over)endDef(false)};
$('dspd').onclick=e=>{e.stopPropagation();spdToggle()};$('vspd').onclick=e=>{e.stopPropagation();spdToggle()};spdBtns();
$('dsk').addEventListener('pointerdown',e=>e.stopPropagation());
$('dsk').onclick=()=>heroSkill();
/* messages that pop at the same place stack instead of being drawn on top of each other */
/* the same text again near by ("Taupe !" twice): one text with ×2 instead of a stack; in reduced effects, only the big texts */
function dTxt(t,x,y,c,s=20){{const o=D.txt.find(o=>o.t===t&&o.l>.3&&Math.abs(o.x-x)<170&&Math.abs(o.y-y)<140);if(o){o.n=(o.n||1)+1;o.l=1;return}}if(S.opt.lowfx&&s<19&&D.txt.length>4)return;for(let k=0;k<6;k++){const o=D.txt.find(o=>Math.abs(o.x-x)<140&&Math.abs(o.y-y)<(o.s+s)*.55);if(!o)break;y=o.y+(o.s+s)*.6}D.txt.push({t,x,y,c,s,l:1})}
function dPuff(x,y,c,n=6,sp=1){if(S.opt.lowfx){n=Math.ceil(n/3);if(D.fx.length>60)return}for(let i=0;i<n;i++)D.fx.push({x,y,vx:rnd(-90,90)*sp,vy:rnd(-140,-20)*sp,c,l:.55,r:rnd(2,4.5)*sp})}
function lose(n){const a=Math.min(D.shield,n);D.shield-=a;n-=a;if(a)dTxt('Bouclier !',sx(D.u,D.ay),D.ay-80,'#7cc8ff',16);D.nl=(D.nl||0)+Math.min(D.n,n);D.n=Math.max(0,D.n-n);return n}
function spawnEnemy(sp,u,y,type,hpm=1){
  const T=ETYPE[type],hp=D.eh*T.hp*hpm;
  const e={sp,u:Math.max(-.92,Math.min(.92,u)),y,type,hp,max:hp,pw:T.pw,r:T.r,v:(66+Math.min(D.L,60)*1.2)*T.v*rnd(.92,1.08),col:SPEC[sp].col,sh:T.sh?D.eh*T.sh:0,ph:Math.random()*6};
  e.u0=e.u;e.shMax=e.sh;if(type==='mole')e.burrow=true;if(T.noslow)e.noslow=1;if(T.ghost)e.ghost=1;
  if((T.noslow||T.ghost)&&!(D.seen||(D.seen={}))[type]){D.seen[type]=1;dTxt(T.noslow?'Yéti : le givre ne le ralentit pas !':'Spectre : seules les tours le touchent !',D.W/2,D.H*(.16+.05*Object.keys(D.seen).length),'#bdf0ff',17)}if(D.xm&&type!=='boss'&&(D.giftN||0)<3&&Math.random()<.08){e.gift=true;D.giftN=(D.giftN||0)+1}D.en.push(e);return e;
}
function pickType(){
  const L=D.L,m=(D.mod&&D.mod.w)||{};
  const w=[['norm',50],['fast',(L>=2?22:0)+(m.fast||0)],['shield',(L>=3?14:0)+(m.shield||0)],['split',L>=4?12:0],['big',(L>=3?8:0)+(m.big||0)],['flyer',(L>=3?10:0)+(m.flyer||0)],['healer',(L>=6?6:0)+(m.healer||0)],['bomb',(L>=2?8:0)+(m.bomb||0)],['mole',(L>=4?7:0)+(m.mole||0)],['yeti',L>=7?6:0],['wisp',L>=9?6:0]];
  let t=Math.random()*w.reduce((a,x)=>a+x[1],0);for(const [k,v] of w){if((t-=v)<0)return k}return 'norm';
}
const OBST=['gate','spike','log','cage','crate','barrel'];
function dEvent(e){
  const L=D.L,b=D.b;
  if(OBST.includes(e.k)&&(e.tries||0)<4){const top=[].concat(D.gates,D.spikes,D.logs,D.cages,D.crates,D.barrels).some(o=>o.y<45);
    if(top){e.tries=(e.tries||0)+1;e.t=D.t+.85;D.ev.push(e);D.ev.sort((a,c)=>a.t-c.t);return}}
  if(e.k==='grp'){
    const k=Math.min(10,5+Math.floor(L*.5)+Math.floor(Math.random()*3)),cu=rnd(-.6,.6),sps=[pick(b.mons),pick(b.mons)];
    for(let i=0;i<k;i++)spawnEnemy(pick(sps),cu+rnd(-.3,.3),-20-rnd(0,80),pickType());
  }
  if(e.k==='gate')D.gates.push(genGate());
  if(e.k==='log')D.logs.push({side:Math.random()<.5?0:1,y:-40,hp:D.eh*6,max:D.eh*6,rot:0});
  if(e.k==='bonus')D.pk.push({u:rnd(-.7,.7),y:-20,k:pick(['double','gel','bombe','repar']),ph:Math.random()*6});
  if(e.k==='chief'){spawnEnemy(pick(b.mons),rnd(-.4,.4),-30,'chief');for(let i=0;i<6;i++)spawnEnemy(pick(b.mons),rnd(-.6,.6),-40-rnd(0,60),pickType());sfx('boss');dTxt('Un chef de horde !',D.W/2,D.H*.32,'#ffc93c',22)}
  /* a crate stands about 1.2 s of the troop's fire (never more than 4 monsters): it can always be opened by standing under it */
  if(e.k==='crate'){const h=Math.max(D.eh*1.5,Math.min(D.eh*4,dpsTotal()*1.2));D.crates.push({u:rnd(-.65,.65),y:-40,hp:h,max:h})}
  if(e.k==='barrel')D.barrels.push({u:rnd(-.7,.7),y:-30,hp:D.eh*1.5});
  if(e.k==='spike')D.spikes.push({y:-30,side:Math.random()<.5?0:1});
  if(e.k==='cage')D.cages.push({u:rnd(-.65,.65),y:-30,hp:D.eh*5,max:D.eh*5,n:3+Math.floor(L/2)});
  if(e.k==='archer'&&D.en.filter(x=>x.type==='archer').length<2){const a=spawnEnemy(pick(b.mons),rnd(-.7,.7),-30,'archer');a.cd=1.5}
  if(e.k==='boss'){const sp=b.boss[D.L%2];let hp=Math.max(D.eh*60,dpsTotal()*11*(1+.15*D.units.length));D.en=D.en.filter(x=>x.type!=='boss');const kind=BOSSK[(D.L+(D.seg||0))%BOSSK.length];if(D.inf)hp*=D.bmul;D.boss={sp,u:0,y:-60,type:'boss',ph:0,hp,max:hp,pw:999,r:56,v:24+D.L*.5,col:SPEC[sp].col,sh:0,phase:0,kind:kind.k,tu:0};D.en.push(D.boss);sfx('boss');vib(40);dTxt('BOSS !',D.W/2,D.H*.33,'#ff4d6d',40);dTxt(kind.n,D.W/2,D.H*.33+34,'#ffc93c',22)}
}
const dPow=()=>affMul('feu',.06)*trB('dmg')*(1+cBonus('w'))*(1+deckB('w'))*setB('w',1.5)*vForge()*(1+.3*stage())*(1+.02*(S.lvl-1))*D.bD;
const DEFK=.55;
const dpsTotal=()=>{const w=eqW();return wDmg(w)*w.rate*(D.n+3)*dPow()*DEFK};
function fire(){
  const w=eqW(),m=Math.min(D.n,40);
  const vd=wDmg(w)*(D.n+3)*dPow()*DEFK/(1+m*.3);
  const lead=Math.random()<1/(m+1);
  let ox=0,oy=0;
  if(!lead&&m){const i=Math.floor(Math.random()*m),r=7*Math.sqrt(i+1);ox=r*Math.cos(i*2.4);oy=8+r*.55*Math.sin(i*2.4)}
  const y0=D.ay+oy-14,u0=D.u+ox/hw(D.ay);
  let tg=null,best=-1e9;
  for(const e of D.en){if(e.y<y0-20&&e.y>18&&!e.burrow){const s2=e.y-Math.abs(e.u-u0)*220+Math.random()*90+(e.type==='archer'||e.type==='healer'?120:0);if(s2>best){best=s2;tg=e}}}
  if(!tg)for(const c of D.crates.concat(D.cages))if(c.y<y0&&c.y>-20)tg=c;
  /* a crate or a cage right above the troop comes first: standing under it is how you open it */
  {let ct=null;for(const c of D.crates.concat(D.cages))if(c.hp>0&&c.y>20&&c.y<y0-30&&Math.abs(c.u-u0)<.35&&(!ct||c.y>ct.y))ct=c;if(ct)tg=ct}
  if(!tg||Math.random()<.15)for(const c of D.barrels)if(c.y<y0-30&&c.y>0){tg=c;break}
  /* a gate just ahead: the troop shoots straight into it (that is how its number goes up), then back to the monsters */
  const gAhead=D.gates.some(g=>!g.done&&g.y>D.ay-320&&g.y<D.ay-30);
  const tt=tg?Math.max(.12,(y0-tg.y)/760):1,du=tg&&!gAhead?(tg.u-u0)/tt:0;
  const base=w.pat==='two'?2:w.pat==='three'?3:1,n=base+D.multi+(D.t<D.dbl?base:0),spread=w.pat==='three'?.32:.1;
  /* at most 3 arrows a volley: the others add their damage to these */
  const nv=Math.min(n,3),per=vd*(D.fm||1)*(1+.2*(n-1))/nv,pr=(w.pat==='pierce'?3:1)+D.pierce;
  const wgt=(D.fm||1)*n/nv;for(let i=0;i<nv;i++){const o=i-(nv-1)/2;D.bul.push({u:u0+o*.025,y:y0,du:du+o*spread,d:per,p:pr,hit:[],w:wgt})}
  if(Math.random()<.2)sfx('shot');
}
function heroSkill(){
  if(!D||D.over||D.paused||D.t<D.hcdT)return;
  const hs=heroSk(),k=S.path[2]||'base',ax=sx(D.u,D.ay),tot=dpsTotal();
  D.hcdT=D.t+hs.cd*D.hcd;sfx('skill');vib(25);dShake(.2);
  if(k==='guerrier'){D.ring={x:ax,y:D.ay-60,R:190,l:.35};for(const e of D.en){const ex=sx(e.u,e.y);if(e.y<D.ay&&e.y>D.ay-230&&Math.abs(ex-ax)<150){dmgEnemy(e,tot*2.2);if(e!==D.boss)e.y-=60}}dTxt('Onde de choc !',ax,D.ay-120,'#ffc93c',24)}
  else if(k==='mage'){const t=D.en.filter(e=>e.y>0&&e.y<D.ay);for(let i=0;i<6;i++){setTimeout(()=>{if(!D||D.over)return;const e=pick(D.en.filter(x=>x.y>0&&x.y<D.ay))||null;const x=e?sx(e.u,e.y):rnd(D.W*.2,D.W*.8),y=e?e.y-e.r:rnd(50,D.ay-100);explode(x,y,75,tot*1.6)},i*140)}}
  else if(k==='rodeur'){for(let i=0;i<36;i++)D.bul.push({u:-1+i/17.5,y:D.ay-10-Math.random()*40,du:0,d:tot*.15,p:2,hit:[],arrow:1});dTxt('Volée !',ax,D.ay-120,'#ffc93c',24)}
  else{D.frz=D.t+6;dTxt('Frénésie !',ax,D.ay-120,'#ffc93c',24)}
}
function dKill(e){
  e.dead=true;D.kills++;const s=sc(e.y);dPuff(sx(e.u,e.y),e.y-e.r*s,e.col,e===D.boss?30:7,e===D.boss?2:1);
  if(e.type==='split')for(const o of [-.07,.07])spawnEnemy(e.sp,e.u+o,e.y-5,'mini');
  if(e.gift){D.pk.push({u:e.u,y:e.y-10,k:'gift',ph:0});dTxt('Un cadeau !',sx(e.u,e.y),e.y-40,'#ff4d6d',18)}
  if(e.type==='bomb'){const s2=sc(e.y);dTxt('BOUM',sx(e.u,e.y),e.y-30,'#ff7a3c',20);explode(sx(e.u,e.y),e.y-e.r*s2,70*s2,D.eh*2.5)}
  if(e.type==='chief'){D.pendPerk++;dTxt('Chef vaincu ! Bonus',sx(e.u,e.y),e.y-50,'#ffc93c',22)}
  if(e!==D.boss){if(D.t-D.lastK<1.6)D.combo++;else D.combo=1;D.lastK=D.t;if(D.combo>D.bestC)D.bestC=D.combo;if(D.combo%25===0){dTxt('Combo ×'+D.combo+' !',D.W/2,D.H*.42,'#ffc93c',26);sfx('claim')}}
  if(e===D.boss){D.boss=null;sfx('bosskill');vib(60);if(D.inf){infAdapt();D.seg++;D.L++;defEvents(D.t+2);D.ev.sort((a,c)=>a.t-c.t);D.wall=Math.min(D.wallMax,D.wall+D.wallMax*.2);D.pendPerk++;dTxt('Palier '+D.seg+' !',D.W/2,D.H*.35,'#ffc93c',34)}else endDef(true)}else if(Math.random()<.35)sfx('coin');
}
/* the village's own spike rows sit in a narrow strip right in front of the wall, never where the troop stands */
const trapY=k=>D.wallY-10-k*12;
function dmgEnemy(e,d){
  if(e===D.boss&&e.y<25)return; /* the boss can't be hit before it has entered the screen */
  if(e.dead)return;
  if(e.sh>0){e.sh-=d;if(e.sh<=0){dPuff(sx(e.u,e.y),e.y-e.r,'#7cc8ff',8);sfx('miss')}return}
  e.hp-=e.aura?d*.7:d;e.fl=.08;
  /* the Twin splits in two at half life: a big chief walks away with part of its life */
  if(e===D.boss&&e.kind==='jumeau'&&!e.split&&e.hp>0&&e.hp<e.max*.5){e.split=1;const t=spawnEnemy(e.sp,Math.max(-.8,Math.min(.8,e.u+(e.u>0?-.45:.45))),e.y-6,'chief');t.hp=t.max=e.hp*.45;e.hp*=.6;dTxt('Le Jumeau se divise !',sx(e.u,e.y),e.y-90,'#ff4d6d',22);sfx('boss');dShake(.3)}
  if(e.hp<=0)dKill(e);
}
/* the screen shakes only for what really matters (wall hit, boss, trunk), at most once a second and gently */
function dShake(t){if(S.opt.lowfx)return;if(D.t-(D.shT||-9)<1)return;D.shT=D.t;D.shake=Math.min(.25,t)}
function explode(x,y,R,d){
  dPuff(x,y,'#ff9f1c',22,2.2);dPuff(x,y,'#ffd23f',12,1.6);if(DUSTIMG&&D.fx.length<120&&!S.opt.lowfx)for(let k=0;k<2;k++)D.fx.push({x:x+rnd(-R*.3,R*.3),y:y+rnd(-R*.2,R*.2),vx:rnd(-30,30),vy:rnd(-50,-10),l:.45,r:R*rnd(.4,.6),img:1});D.ring={x,y,R,l:.35};sfx('boom');
  for(const e of D.en){if(e.dead||e.burrow)continue;const ex=sx(e.u,e.y),ey=e.y-e.r*sc(e.y);if((ex-x)**2+(ey-y)**2<R*R)dmgEnemy(e,e===D.boss?d*.3:d)}
}
const PKB={gift:['Cadeau de Noël !','locked-chest','#ff4d6d'],double:['Double tir !','ninja-star','#ffc93c'],gel:['Gel !','ice-bolt','#7cc8ff'],bombe:['Bombe !','burning-meteor','#ff7a3c'],repar:['Réparation !','stone-tower','#9be26b']};
function pkApply(k,x){const [n,,col]=PKB[k.k];dTxt(n,x,k.y-40,col,22);dPuff(x,k.y-26,col,14,1.3);sfx('claim');vib(15);
  if(k.k==='gift'){const x=xmGet();x.gifts++;const r=Math.random();if(r<.3)S.stars+=2;else if(r<.6){const el=D.b.el;S.ess[el]+=3;S.stats.essG+=3}else if(r<.7)S.packs=(S.packs||0)+1;else{const g=goldOf(Math.max(1,S.maxZone))*goldMult()*30;S.gold+=g;S.stats.earned+=g}sfx('xmas');return}
  if(k.k==='double')D.dbl=D.t+8;else if(k.k==='gel'){D.gel=D.t+4;sfx('skill')}
  else if(k.k==='repar')D.wall=Math.min(D.wallMax,D.wall+D.wallMax*.25);
  else{const tot=dpsTotal();D.en.filter(e=>!e.dead&&!e.burrow&&e.y>0).slice(0,12).forEach((e,i)=>setTimeout(()=>{if(D&&!D.over&&!e.dead)explode(sx(e.u,e.y),e.y-e.r,60,tot*1.2)},i*70))}}
function choosePerk(){
  D.paused=true;
  const opts=[];const pool=PERKS.filter(p=>!p.max||!p.max());while(opts.length<3&&pool.length)opts.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  $('perkl').innerHTML=opts.map(p=>`<button class="perk" data-perk="${p.k}">${i3('pk_'+p.k,icon(p.i,'#ffc93c'))}<b>${p.n}</b><small>${p.d}</small></button>`).join('');
  $('perks').classList.add('on');sfx('chest');
}
$('perkl').addEventListener('click',e=>{const b=e.target.closest('[data-perk]');if(!b||!D)return;const p=PERKS.find(x=>x.k===b.dataset.perk);p.f();D.perks.push(p.n);$('perks').classList.remove('on');D.paused=false;dLast=performance.now();sfx('claim')});
/* lightning: hits at once and jumps to the nearest monsters, a bit weaker at each jump */
function stormHit(u,tg,dm){const pts=[[u.x,u.y-40]],hit=new Set();let e=tg;
  for(let k=0;e&&k<=Math.max(0,stormN(u.l)+(((u.P&&u.P.s)||{}).chainP||0));k++){hit.add(e);pts.push([sx(e.u,e.y),e.y-e.r*sc(e.y)]);dmgEnemy(e,dm);dm*=.8;
    const ex=sx(e.u,e.y);let nb=null,bd=120;for(const o of D.en){if(o.dead||o.burrow||hit.has(o)||o.y<10)continue;const d=Math.hypot(sx(o.u,o.y)-ex,o.y-e.y);if(d<bd){bd=d;nb=o}}e=nb}
  D.bolts.push({pts,l:.25});if(Math.random()<.5)sfx('skill')}
/* what all the towers deal per second together (estimate used to keep the monsters visible) */
function towerDps(){const base=wDmg(eqW())*dPow();let s=0;for(const u of D.units){const pm=(u.P&&u.P.m)||{},l=u.l;
  let dm=u.k==='archer'?base*(4+3*l)*(1+.12*sumL('archery')):u.k==='mage'?base*(6+4*l):u.k==='frost'?base*(2+l):u.k==='ballista'?base*(30+15*l):u.k==='storm'?base*(8+5*l)*2:base*(20+12*l);
  const rate=(u.k==='archer'?1.2:u.k==='mage'?.6:u.k==='frost'?.7:u.k==='ballista'?.35:u.k==='storm'?.5:.28)/(pm.cd||1);s+=dm*(pm.dmg||1)*rate}return s}
function unitFire(u){
  const pm=(u.P&&u.P.m)||{},ps=(u.P&&u.P.s)||{};
  const range=(u.k==='cata'||u.k==='ballista'?D.H:u.k==='archer'||u.k==='mage'?360:320)*(pm.rg||1);let tg=null,bd=1e9;
  for(const e of D.en){if(e.dead||e.y<10||e.burrow)continue;const ex=sx(e.u,e.y),ey=e.y-e.r,d=Math.hypot(ex-u.x,ey-u.y);
    /* the ballista aims at the toughest monster (the boss first), the ice tower at monsters not yet slowed */
    const sco=u.k==='cata'?-D.en.filter(o=>Math.abs(o.y-e.y)<50&&Math.abs(o.u-e.u)<.3).length*100+d*.1:u.k==='ballista'?-(e===D.boss?1e30:e.hp):u.k==='frost'?d+(e.slT>D.t?400:0):d;
    if(d<range&&sco<bd){bd=sco;tg=e}}
  if(!tg)return false;
  const base=wDmg(eqW())*dPow();
  let dm=u.k==='archer'?base*(4+3*u.l)*(1+.12*sumL('archery')):u.k==='mage'?base*(6+4*u.l):u.k==='frost'?base*(2+u.l):u.k==='ballista'?base*(30+15*u.l):u.k==='storm'?base*(8+5*u.l):base*(20+12*u.l);
  dm*=pm.dmg||1;if(u.k==='ballista'&&ps.bossx&&tg===D.boss)dm*=ps.bossx;
  if(u.k==='storm'){stormHit(u,tg,dm);return true}
  D.proj.push({k:u.k,l:u.l,P:u.P,x:u.x,y:u.y-20,tg,tx:sx(tg.u,tg.y),ty:tg.y-tg.r,t:0,T:u.k==='cata'?.9:u.k==='mage'||u.k==='frost'?.5:.3,d:dm});
  if(u.k==='ballista')sfx('shot');
  if(u.k==='archer'&&Math.random()<.4)sfx('shot');
  return true;
}
function dUpdate(dt){
  D.t+=dt;if(D.boss&&D.boss.y>=25)D.bvis+=dt;D.scroll=(D.scroll+90*dt)%40;if(D.banner>0)D.banner-=dt;
  while(D.ev.length&&D.ev[0].t<=D.t)dEvent(D.ev.shift());
  const w=eqW(),slow=1-D.slow;
  /* past 6 volleys a second (real time, whatever the speed) the extra speed makes the arrows hit harder instead of filling the screen (and slowing the phone) */
  {const r=w.rate*(1+Math.min(D.n,40)*.3)*D.bR*(D.t<D.frz?2:1)*(D.t-D.lastK<1.6?1+Math.min(D.combo,50)*.01:1),cap=6/gSpd();D.fm=Math.max(1,r/cap);D.acc+=dt*Math.min(r,cap)}
  if(D.wx==='petales')D.wall=Math.min(D.wallMax,D.wall+D.wallMax*.008*dt);
  D.wind=D.wx==='sable'?Math.sin(D.t*.45)*.55:0;
  let guard=0;while(D.acc>=1&&guard++<60){D.acc--;fire()}
  if(D.acc>60)D.acc=0;
  for(const u of D.units){u.cd-=dt;if(u.cd<=0){const rate=(u.k==='archer'?1.2:u.k==='mage'?.6:u.k==='frost'?.7:u.k==='ballista'?.35:u.k==='storm'?.5:.28)/(((u.P&&u.P.m)||{}).cd||1)*(u.boost>D.t?3:1);u.cd=unitFire(u)?1/rate:.3}}
  for(const p of D.proj){p.t+=dt;if(p.tg&&!p.tg.dead&&p.k!=='cata'){p.tx=sx(p.tg.u,p.tg.y);p.ty=p.tg.y-p.tg.r}
    if(p.t>=p.T){p.dead=1;if(p.k==='archer'){if(p.tg&&!p.tg.dead)dmgEnemy(p.tg,p.d)}
      else{const pm=(p.P&&p.P.m)||{},ps=(p.P&&p.P.s)||{},near=(R,f)=>{for(const e of D.en){if(e.dead||e.burrow)continue;if(Math.hypot(sx(e.u,e.y)-p.tx,e.y-e.r*sc(e.y)-p.ty)<R)f(e)}};
      if(p.k==='ballista'){if(p.tg&&!p.tg.dead){dmgEnemy(p.tg,p.d);dPuff(p.tx,p.ty,'#d9c27a',8)}if(ps.pierce){let n=0;near(55,e=>{if(e!==p.tg&&n<ps.pierce){n++;dmgEnemy(e,p.d)}})}}
      else if(p.k==='frost'){dPuff(p.tx,p.ty,'#bdf0ff',14,1.4);const k=ps.slowK||.5;near(62*(pm.spl||1),e=>{dmgEnemy(e,p.d);if(!e.noslow){e.slT=D.t+2+.3*p.l;e.slK=e===D.boss?Math.max(k,.75):k}})}
      else if(pm.spl===0){if(p.tg&&!p.tg.dead){dmgEnemy(p.tg,p.d);dPuff(p.tx,p.ty,'#ff9f1c',10)}}
      else explode(p.tx,p.ty,(p.k==='cata'?90:50)*(pm.spl||1),p.d)}}}
  D.proj=D.proj.filter(p=>!p.dead);
  for(const b of D.bul){
    b.y-=760*dt;b.u+=(b.du+D.wind)*dt;
    if(b.y<-20||Math.abs(b.u)>1.2){b.dead=1;continue}
    const bx=sx(b.u,b.y);
    if(!b.arrow)for(const g of D.gates){if(Math.abs(b.y-g.y)<14*sc(g.y)&&Math.abs(b.u)<=1){const s=g.s[b.u<0?0:1];if(s.op==='+'||s.op==='−'){let v=s.op==='+'?s.v:-s.v;v=Math.min(6+D.L,v+.18*Math.min(4,b.w||1));s.op=v>=0?'+':'−';s.v=Math.abs(v);s.fl=.12}b.dead=1;break}}
    if(b.dead)continue;
    for(const c of D.barrels){const s=sc(c.y);if(Math.abs(bx-sx(c.u,c.y))<18*s&&Math.abs(b.y-(c.y-18*s))<20*s){c.hp-=b.d;b.dead=1;break}}
    if(b.dead)continue;
    for(const l of D.logs){const s=sc(l.y);if((b.u<0?0:1)===l.side&&Math.abs(b.u)<=1&&Math.abs(b.y-(l.y-10*s))<16*s){l.hp-=b.d;b.dead=1;break}}
    if(b.dead)continue;
    for(const k of D.pk){const s=sc(k.y);if(!k.got&&Math.abs(bx-sx(k.u,k.y))<22*s&&Math.abs(b.y-(k.y-26*s))<22*s){k.got=1;b.dead=1;break}}
    if(b.dead)continue;
    for(const c of D.crates.concat(D.cages)){const s=sc(c.y);if(Math.abs(bx-sx(c.u,c.y))<24*s&&Math.abs(b.y-(c.y-20*s))<24*s){c.hp-=b.d;b.dead=1;break}}
    if(b.dead)continue;
    for(const e of D.en){if(e.dead||e.burrow||e.ghost||e.y<18||b.hit.includes(e))continue;const s=sc(e.y),r=e.r*s,ey=e.y-(e.type==='flyer'?18*s:0);
      if(Math.abs(bx-sx(e.u,e.y))<r&&Math.abs(b.y-(ey-r))<r*1.1){
        dmgEnemy(e,b.d);b.hit.push(e);if(Math.random()<.3)dPuff(bx,b.y,'#fff3a8',2);
        if(D.boom){const R=36+14*D.boom;for(const o of D.en){if(o===e||o.dead)continue;const ox=sx(o.u,o.y),oy=o.y-o.r*sc(o.y);if((ox-bx)**2+(oy-b.y)**2<R*R)dmgEnemy(o,b.d*.35*Math.min(3,D.boom))}}
        if(--b.p<=0){b.dead=1;break}}}
  }
  D.bul=D.bul.filter(b=>!b.dead);
  for(const c of D.barrels){c.y+=80*sc(c.y)*slow*dt;
    if(c.hp<=0){c.dead=1;const s=sc(c.y);explode(sx(c.u,c.y),c.y-18*s,110*s,D.eh*14)}
    else if(c.y>D.ay+10)c.dead=1}
  D.barrels=D.barrels.filter(c=>!c.dead);
  for(const c of D.cages){c.y+=85*sc(c.y)*dt;
    if(c.hp<=0){c.dead=1;D.n+=c.n;const x=sx(c.u,c.y);dTxt(`+${c.n} renards libérés !`,x,c.y-40,'#7cf5ff',18);dPuff(x,c.y-20,'#c58a52',12);sfx('claim')}
    else if(c.y>D.ay+10)c.dead=1}
  D.cages=D.cages.filter(c=>!c.dead);
  for(const c of D.crates){
    c.y+=88*sc(c.y)*dt;
    if(c.hp<=0){c.dead=1;const x=sx(c.u,c.y),y=c.y-30;const wpn=rollWeapon(D.L);const msg=giveWeapon(wpn);D.loot.push({w:wpn,msg});
      dTxt(msg,x,y,RAR[wpn.r].c,15);dPuff(x,y,'#ffd23f',16);vib(20);D.crates=D.crates.filter(o=>o!==c);if(!D.inf||(D.crP=(D.crP||0)+1)<=2)choosePerk();return}
    else if(c.y>D.ay+10)c.dead=1;
  }
  D.crates=D.crates.filter(c=>!c.dead);
  for(const g of D.gates){
    g.y+=100*sc(g.y)*dt;
    if(!g.done&&g.y>=D.ay-10){g.done=1;const s=g.s[D.u<0?0:1],v=Math.round(s.v),o=D.n;
      if(s.op==='+')D.n+=v;else if(s.op==='×')D.n*=v;else{const ls=s.op==='−'?v:Math.floor(D.n/2);lose(ls)}
      D.n=Math.min(999,D.n);const dlt=D.n-o;g.pass=D.u<0?0:1;g.pt=.6;D.npulse=.5;
      dPuff(sx(D.u,D.ay),D.ay-30,dlt>=0?'#7cf5ff':'#ff4d6d',18,1.4);
      dTxt((dlt>=0?'+':'')+dlt+(dlt>=0?' soldats':''),sx(D.u,D.ay),D.ay-80,dlt>=0?'#7cf5ff':'#ff4d6d',34);sfx(dlt>=0?'claim':'fail');vib(dlt>=0?15:40)}
    if(g.pt>0)g.pt-=dt;for(const sd of g.s)if(sd.fl>0)sd.fl-=dt;
    if(g.y>D.H)g.dead=1;
  }
  D.gates=D.gates.filter(g=>!g.dead);
  for(const p of D.spikes){
    p.y+=100*sc(p.y)*dt;
    if(!p.done&&p.y>=D.ay-6){p.done=1;if((D.u<0?0:1)===p.side&&D.n>0){const k=Math.ceil(D.n*.35);lose(k);dTxt('Aïe ! −'+k,sx(D.u,D.ay),D.ay-70,'#ff4d6d',26);sfx('fail');vib(40);dShake(.25)}}
    if(p.y>D.H)p.dead=1;
  }
  D.spikes=D.spikes.filter(p=>!p.dead);
  const aR=14+Math.sqrt(Math.min(D.n,40))*7,ax=sx(D.u,D.ay);
  for(const l of D.logs){l.y+=150*sc(l.y)*dt;l.rot+=dt*8;
    if(l.hp<=0){l.dead=1;const x=sx(l.side?.5:-.5,l.y);dPuff(x,l.y-10,'#8a5a34',14,1.4);dTxt('Tronc brisé !',x,l.y-30,'#ffc93c',17);sfx('boom');continue}
    if(!l.done&&l.y>=D.ay-6){l.done=1;if((D.u<0?0:1)===l.side&&D.n>0){const k=Math.ceil(D.n*.3);lose(k);dTxt('Écrasés ! −'+k,ax,D.ay-70,'#ff4d6d',24);sfx('fail');vib(40);dShake(.3)}}
    if(l.y>D.H)l.dead=1}
  D.logs=D.logs.filter(l=>!l.dead);
  for(const k of D.pk){k.y+=70*sc(k.y)*dt;const kx=sx(k.u,k.y);
    if(!k.got&&k.y>D.ay-30&&k.y<D.ay+20&&Math.abs(kx-ax)<aR+20)k.got=1;
    if(k.got){k.dead=1;pkApply(k,kx)}else if(k.y>D.ay+30)k.dead=1}
  D.pk=D.pk.filter(k=>!k.dead);
  const chiefs=D.en.filter(e=>e.type==='chief'&&!e.dead);
  for(const e of D.en){
    if(e.dead)continue;
    if(e.fl)e.fl=Math.max(0,e.fl-dt);
    e.aura=e.type!=='chief'&&chiefs.some(ch=>Math.abs(ch.y-e.y)<130&&Math.abs(ch.u-e.u)<.5);
    if(e.burrow){e.u+=Math.sign(D.u-e.u)*Math.min(Math.abs(D.u-e.u),.35*dt);if(e.y>D.ay-140){e.burrow=false;dPuff(sx(e.u,e.y),e.y,'#8a5a34',12,1.3);dTxt('Taupe !',sx(e.u,e.y),e.y-40,'#ffc93c',18);sfx('miss')}}
    if(e===D.boss){const f=e.hp/e.max;if((e.phase===0&&f<.66)||(e.phase===1&&f<.33)){e.phase++;e.v*=1.3;sfx('boss');dTxt('Le boss appelle des renforts !',D.W/2,D.H*.3,'#ffc93c',17);for(let i=0;i<7;i++)spawnEnemy(pick(D.b.mons),e.u+rnd(-.5,.5),e.y-rnd(10,60),i%2?'fast':'norm')}
      if(e.kind==='furtif'){e.tT=(e.tT||0)-dt;if(e.tT<=0){e.tT=rnd(1.6,2.6);e.tu=rnd(-.75,.75)}e.u+=(e.tu-e.u)*Math.min(1,dt*2.2)}
      if(e.y>30){e.atkT=(e.atkT===undefined?3:e.atkT)-dt;if(e.atkT<=0){e.atkT=(e.kind==='tireur'?rnd(2.8,3.6):e.kind==='invoc'?rnd(3.2,4):rnd(3.8,5.2))/(1+e.phase*.25);
        if(e.kind==='invoc'){for(let i=0;i<4;i++){const m=spawnEnemy(pick(D.b.mons),e.u+rnd(-.4,.4),e.y-rnd(5,40),'mini');m.sh=D.eh*.6;m.shMax=m.sh}dTxt('Renforts !',sx(e.u,e.y),e.y-90,'#ffc93c',18);sfx('boss')}
        else if(e.kind==='tireur'){for(const o of [-60,0,60])D.zones.push({x:ax+o+rnd(-15,15),y:D.ay+rnd(-25,15),R:45,t:0,T:1.4,k:'met',frac:.12});dTxt('Bombardement !',ax,D.ay-90,'#ff4d6d',20)}
        else if(e.phase>=1&&Math.random()<.4){D.logs.push({side:D.u<0?0:1,y:e.y+10,hp:D.eh*6,max:D.eh*6,rot:0});dTxt('Il lance un tronc !',D.W/2,D.H*.32,'#ffc93c',18);sfx('boss')}
        else{D.zones.push({x:ax,y:D.ay,R:75,t:0,T:1.3,k:'slam',frac:.25});dTxt('Esquive !',ax,D.ay-90,'#ff4d6d',20)}}}}
    if(e.type==='archer'){const stopY=Math.max(40,D.ay-250);if(e.y>=stopY){e.cd-=dt;if(e.cd<=0){e.cd=2.2;D.shots.push({x:sx(e.u,e.y),y:e.y-e.r,tx:ax,ty:D.ay,t:0,T:Math.max(.5,(D.ay-e.y)/330)});sfx('miss')}continue}}
    if(e.type==='healer'){e.hc=(e.hc||0)-dt;if(e.hc<=0){e.hc=1.5;for(const o of D.en)if(o!==e&&!o.dead&&o!==D.boss&&Math.abs(o.y-e.y)<80&&Math.abs(o.u-e.u)<.35){o.hp=Math.min(o.max,o.hp+o.max*.25)}D.fx.push({x:sx(e.u,e.y),y:e.y-e.r,vx:0,vy:-30,c:'#4fd18b',l:.6,r:9})}}
    if(e.type==='flyer')e.u=Math.max(-.95,Math.min(.95,e.u0+Math.sin(D.t*2.2+e.ph)*.35));
    const near=e.y>D.ay-170&&e.y<D.ay+20;
    if(near&&D.n>0&&e.type!=='boss'&&e.type!=='flyer'){const d=D.u-e.u;e.u+=Math.sign(d)*Math.min(Math.abs(d),.45*dt)}
    let v=e.v*(e.noslow?1:slow)*D.wv*(e.aura?1.3:1)*(D.t<D.gel?(e===D.boss?.3:0):1)*(e.slT>D.t&&!e.noslow?e.slK:1);
    if(e===D.boss&&e.y<50)v=Math.max(v,130/Math.max(.2,sc(Math.max(0,e.y)))); /* the boss walks onto the screen quickly, then slows to its normal pace */
    const ex=sx(e.u,e.y);
    if(e.type!=='flyer'&&e.y>=D.ay-6&&e.y<D.ay+30&&Math.abs(ex-ax)<aR+e.r*sc(e.y)&&D.n>0){
      if(e===D.boss){v=5;e.eat=(e.eat||0)+dt*12;while(e.eat>=1&&D.n>0){e.eat--;lose(1)}}
      else{lose(e.pw);dKill(e);dTxt('−'+e.pw,ax,D.ay-40,'#ff4d6d',18);continue}
    }
    const py=e.y;e.y+=v*sc(e.y)*dt;
    D.traps.forEach((l,k)=>{const ty=trapY(k);if(py<ty&&e.y>=ty){dmgEnemy(e,e===D.boss?e.max*.03:e.max*(.25+.05*l));dPuff(ex,ty,'#dfe6ee',5)}});
    if(e.dead)continue;
    /* the boss stops at the wall and pounds it (12 % every 1.5 s): there is still time to finish it off */
    if(e===D.boss&&e.y>=D.wallY-8){e.y=D.wallY-8;e.pound=(e.pound||0)-dt;if(e.pound<=0){e.pound=1.5;D.wall-=D.wallMax*.12*(D.wdm||1);dPuff(ex,D.wallY,'#a8774f',16,1.5);sfx('boom');vib(30);dShake(.3);if(D.wall<=0){endDef(false);return}}continue}
    if(e.y>=D.wallY){e.dead=1;D.wall-=e.pw*10*(1+D.L*.04)*(D.wdm||1);dPuff(ex,D.wallY,'#a8774f',10)
      sfx('miss');vib(25);dShake(.25);if(D.wall<=0){endDef(false);return}}
  }
  D.en=D.en.filter(e=>!e.dead);
  for(const s of D.shots){s.t+=dt;if(s.t>=s.T){s.dead=1;const hx=s.tx;if(Math.abs(hx-sx(D.u,D.ay))<aR+6&&Math.abs(s.ty-D.ay)<40&&D.n>0){lose(2);dTxt('−2',hx,D.ay-40,'#ff4d6d',18);dPuff(hx,D.ay,'#ff4d6d',6)}else dPuff(hx,s.ty,'#8a7a66',5)}}
  D.shots=D.shots.filter(s=>!s.dead);
  if(D.wx==='cendres'){D.metT2-=dt;if(D.metT2<=0){D.metT2=rnd(2.8,4.2);D.zones.push({x:ax+rnd(-70,70),y:D.ay+rnd(-70,10),R:55,t:0,T:1.4,k:'met',frac:.2})}}
  for(const z of D.zones){z.t+=dt;if(z.t>=z.T){z.dead=1;if(z.k==='met')explode(z.x,z.y,z.R,D.eh*8);else{dPuff(z.x,z.y,'#a8774f',20,1.8);D.ring={x:z.x,y:z.y,R:z.R,l:.35};dShake(.35);sfx('boom')}
    if(D.n>0&&Math.hypot(ax-z.x,D.ay-z.y)<z.R+aR*.4){const k=Math.max(1,Math.ceil(D.n*z.frac));lose(k);dTxt('−'+k,ax,D.ay-60,'#ff4d6d',24);vib(40)}}}
  D.zones=D.zones.filter(z=>!z.dead);
  for(const p of D.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.img)p.vy+=320*dt;p.l-=dt}
  D.fx=D.fx.filter(p=>p.l>0);
  for(const t of D.txt){t.y-=45*dt;t.l-=dt*.8}
  D.txt=D.txt.filter(t=>t.l>0);
  if(D.ring){D.ring.l-=dt;if(D.ring.l<=0)D.ring=null}
  if(D.bolts&&D.bolts.length){for(const b of D.bolts)b.l-=dt;D.bolts=D.bolts.filter(b=>b.l>0)}
  if(D.shake)D.shake=Math.max(0,D.shake-dt);if(D.npulse>0)D.npulse-=dt;
  /* no soldier left: after 2.5 s (time to cross a + gate) the defense is lost instead of going on with nothing to do */
  if(D.n<=0&&!D.over){D.zeroT=(D.zeroT||0)+dt;if(D.zeroT>2.5){D.troopKO=1;endDef(false);return}}else D.zeroT=0;
  if(D.pendPerk>0&&!D.paused&&!D.over){D.pendPerk--;choosePerk()}
}
function rr(x,y,w,h,r){dx.beginPath();if(dx.roundRect)dx.roundRect(x,y,w,h,r);else dx.rect(x,y,w,h)}
function otext(t,x,y,size,fill,lw=5){const c=dx;c.font=`${size}px ${FONT}`;
  /* never let a label run off the side of the screen (the combo counter used to be cut) */
  if(c.textAlign==='center'&&D&&D.W){const w=c.measureText(t).width/2+lw+4;x=Math.max(w,Math.min(D.W-w,x))}c.lineJoin='round';c.lineWidth=lw;c.strokeStyle='#24122e';c.strokeText(t,x,y);c.fillStyle=fill;c.fillText(t,x,y)}
/* atmosphere of the defense: time of day, weather, ambient life */
const WXB={0:['pluie','brume'],1:['pluie','brume'],2:['sable'],3:['neige'],4:['brume'],5:['cendres'],6:['etoiles'],7:['pluie'],8:['brume','cendres'],9:['petales','neige']};
const WXN={pluie:'Pluie',brume:'Brouillard',sable:'Tempête de sable',neige:'Tempête de neige',cendres:'Pluie de cendres',etoiles:'Étoiles filantes',petales:'Pluie de pétales'};
const WXE={pluie:'Pluie : les monstres avancent moins vite',brume:'Brouillard : les monstres sont cachés au loin',sable:'Tempête : le vent dévie tes tirs',neige:'Neige : les monstres sont très ralentis',cendres:'Cendres : esquive les météores !',etoiles:'Étoiles filantes : deux fois plus de bonus',petales:'Pétales : le village se soigne'};
const AMBK=['pollen','feuilles','sable','neige','lucioles','braises','etoiles','bulles','lucioles','petales'];
const GLOWC={};
function glowSpr(col){if(GLOWC[col])return GLOWC[col];const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,col);gr.addColorStop(.35,col+'88');gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(0,0,64,64);return GLOWC[col]=cv}
function atmoTag(){const a=[];if(D.v)a.push(MOODN[D.v]);if(D.wx)a.push(WXN[D.wx]);return a.join(' · ')}
function atmoInit(){
  D.at=D.t;D.adt=0;D.amb=[];D.wxp=[];D.spl=[];D.flash=0;D.flashT=5+Math.random()*6;D.birds=null;D.birdT=3+Math.random()*5;D.met=null;D.metT=2;D.vig=null;
  D.ak=AMBK[D.bi]||'pollen';const day=D.v<2&&!DARKB.includes(D.bi);
  D.clouds=day&&!D.wx?[0,1,2].map(()=>({x:Math.random()*D.W,y:Math.random()*D.H,r:110+Math.random()*90})):[];
  const na=D.ak==='etoiles'?40:D.ak==='lucioles'||D.v===2?30:24;for(let i=0;i<na;i++)D.amb.push(ambNew(D.ak,true));
  if(D.v===2&&D.ak!=='lucioles'&&D.ak!=='braises'&&D.ak!=='bulles')for(let i=0;i<14;i++)D.amb.push(ambNew('lucioles',true));
  const nw={pluie:110,neige:120,sable:80,cendres:70,petales:60,brume:6,etoiles:0}[D.wx]||0;for(let i=0;i<nw;i++)D.wxp.push(ambNew(D.wx==='neige'?'blizzard':D.wx==='sable'?'rafale':D.wx==='petales'?'petales':D.wx,true));
}
function ambNew(k,init){
  const W=D.W,H=D.H,r=Math.random,p={k,x:r()*W,y:init?r()*H:-10,ph:r()*7,s:1,vx:0,vy:0,a:1};
  switch(k){
    case 'pollen':Object.assign(p,{vx:8+r()*16,vy:-4-r()*6,s:1.3+r()*1.4,c:'#fff6c0'});break;
    case 'feuilles':Object.assign(p,{vx:10+r()*20,vy:28+r()*26,s:4+r()*2.5,c:pick(['#6fbf4a','#d9a23a','#c2562c','#8fd14f'])});break;
    case 'petales':Object.assign(p,{vx:14+r()*22,vy:30+r()*30,s:3.5+r()*2,c:pick(['#ffb3d9','#ffd6ec','#fff'])});break;
    case 'sable':Object.assign(p,{vx:60+r()*70,vy:-3+r()*6,s:1+r()*1.5,c:'#f3d9a0'});break;
    case 'neige':Object.assign(p,{vx:-6+r()*12,vy:22+r()*22,s:1.3+r()*1.8,c:'#ffffff'});break;
    case 'blizzard':Object.assign(p,{vx:70+r()*70,vy:70+r()*60,s:1.2+r()*2,c:'#ffffff'});break;
    case 'lucioles':Object.assign(p,{vx:0,vy:0,s:2+r()*1.5,c:D.bi===4?'#8dff9a':D.bi===8?'#c49bff':'#e8ff6a'});break;
    case 'braises':Object.assign(p,{x:r()*W,y:init?r()*H:H+10,vx:-8+r()*16,vy:-28-r()*40,s:1.4+r()*1.8,c:pick(['#ff9a3c','#ffd23f','#ff5a2a'])});break;
    case 'etoiles':Object.assign(p,{s:.8+r()*1.6,c:pick(['#ffffff','#cfe0ff','#ffe9a8'])});break;
    case 'bulles':Object.assign(p,{y:init?r()*H:H+10,vx:0,vy:-18-r()*26,s:2+r()*4,c:'#cff6ff'});break;
    case 'papillon':Object.assign(p,{vx:(r()<.5?-1:1)*(18+r()*16),vy:-6+r()*12,s:5+r()*2,c:pick(['#ffd23f','#ff8fb1','#7ad3ff','#fff'])});break;
    case 'pluie':Object.assign(p,{vx:-70,vy:620+r()*220,s:10+r()*8,c:'#d4e8ff',ty:H*(.15+r()*.85)});break;
    case 'rafale':Object.assign(p,{vx:320+r()*220,vy:10+r()*30,s:10+r()*16,c:'#f0d29a'});break;
    case 'cendres':Object.assign(p,{vx:10+r()*20,vy:30+r()*30,s:1.4+r()*2,c:pick(['#6b6060','#8a7f7a','#ff8a3c'])});break;
    case 'brume':Object.assign(p,{vx:8+r()*14,vy:0,s:160+r()*140,c:'#ffffff',y:r()*H});break;
  }
  return p;
}
function ambStep(p,dt){
  const W=D.W,H=D.H;p.ph+=dt;
  if(p.k==='lucioles'||p.k==='papillon'){p.vx+=Math.sin(p.ph*1.7)*30*dt;p.vy+=Math.cos(p.ph*1.3)*30*dt;const m=p.k==='papillon'?40:22,v=Math.hypot(p.vx,p.vy);if(v>m){p.vx*=m/v;p.vy*=m/v}}
  if(p.k==='feuilles'||p.k==='petales'||p.k==='neige')p.x+=Math.sin(p.ph*2)*18*dt;
  if(p.k==='bulles')p.x+=Math.sin(p.ph*3)*10*dt;
  if(p.k==='rafale'&&D.wind)p.vx=Math.abs(p.vx)*Math.sign(D.wind);
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.k==='pluie'&&p.y>p.ty){D.spl.push({x:p.x,y:p.ty,l:.3});Object.assign(p,ambNew('pluie'),{y:-20-Math.random()*40});return}
  const o=p.k==='brume'?p.s:20;
  if(p.x<-o-40)p.x=W+o;else if(p.x>W+o+40)p.x=-o;
  if(p.y>H+o){Object.assign(p,ambNew(p.k));p.y=-o}else if(p.y<-o-10){Object.assign(p,ambNew(p.k));p.y=H+o}
}
function ambDraw(c,p){
  const k=p.k;
  if(k==='lucioles'||k==='braises'){const a=(k==='braises'?.55:.4)+.4*Math.sin(p.ph*(k==='braises'?9:3));c.globalAlpha=Math.max(0,a);c.globalCompositeOperation='lighter';const z=p.s*(k==='braises'?6:5.5);c.drawImage(glowSpr(p.c),p.x-z/2,p.y-z/2,z,z);c.globalCompositeOperation='source-over';return}
  if(k==='etoiles'){c.globalAlpha=Math.max(0,.3+.7*Math.sin(p.ph*2.2));c.fillStyle=p.c;const z=p.s;c.fillRect(p.x-z*2,p.y-z*.3,z*4,z*.6);c.fillRect(p.x-z*.3,p.y-z*2,z*.6,z*4);return}
  if(k==='pluie'||k==='rafale'){c.globalAlpha=k==='pluie'?.45:.35;c.strokeStyle=p.c;c.lineWidth=k==='pluie'?1.3:1.6;const v=Math.hypot(p.vx,p.vy);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx/v*p.s,p.y-p.vy/v*p.s);c.stroke();return}
  if(k==='brume'){c.globalAlpha=.16;c.drawImage(glowSpr('#ffffff'),p.x-p.s,p.y-p.s*.45,p.s*2,p.s*.9);return}
  if(k==='bulles'){c.globalAlpha=.55;c.strokeStyle=p.c;c.lineWidth=1.2;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.stroke();c.fillStyle='#ffffff';c.fillRect(p.x-p.s*.4,p.y-p.s*.5,1.5,1.5);return}
  if(k==='papillon'){const f=Math.abs(Math.sin(p.ph*14));c.globalAlpha=.95;c.fillStyle=p.c;c.strokeStyle='#24122e';c.lineWidth=1;
    for(const sd of [-1,1]){c.beginPath();c.ellipse(p.x+sd*p.s*.5*f,p.y,p.s*.6*f+.6,p.s*.75,0,0,7);c.fill();c.stroke()}return}
  if(k==='feuilles'||k==='petales'){c.globalAlpha=.9;c.fillStyle=p.c;c.beginPath();c.ellipse(p.x,p.y,p.s,p.s*.45*Math.abs(Math.cos(p.ph*3))+.6,p.ph*2,0,7);c.fill();return}
  c.globalAlpha=k==='sable'?.45:k==='cendres'?.75:.85;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill();
}
function atmoBack(c){
  if(D.at===undefined)atmoInit();
  const dt=Math.min(.05,Math.max(0,D.t-D.at));D.at=D.t;D.adt=dt;const {W,H}=D;
  for(const cl of D.clouds){cl.x+=14*dt;cl.y+=6*dt;if(cl.x-cl.r>W)cl.x=-cl.r;if(cl.y-cl.r>H)cl.y=-cl.r;c.globalAlpha=.075;c.fillStyle='#1a1030';c.beginPath();c.ellipse(cl.x,cl.y,cl.r,cl.r*.42,-.25,0,7);c.ellipse(cl.x+cl.r*.5,cl.y-cl.r*.15,cl.r*.6,cl.r*.3,-.25,0,7);c.fill()}
  const lit=D.v===2?.3:DARKB.includes(D.bi)?.25:D.v===1?.12:0;
  if(lit&&D.lights){c.globalCompositeOperation='lighter';for(const [i,l] of D.lights.entries()){const s=sc(l.y),fl=.85+.15*Math.sin(D.t*9+i*2.1)+.06*Math.sin(D.t*23+i);c.globalAlpha=lit*fl;const z=110*s;c.drawImage(glowSpr('#ffa24a'),l.x-z/2,l.y-z/2,z,z)}c.globalCompositeOperation='source-over'}
  if(D.v===1){const g=c.createLinearGradient(0,0,0,H*.5);g.addColorStop(0,'rgba(255,150,80,.28)');g.addColorStop(1,'rgba(255,150,80,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H*.5)}
  c.globalAlpha=1;
}
function atmoFront(c){
  const dt=D.adt,{W,H}=D,lite=S.opt.lite;
  for(let i=0;i<D.amb.length;i+=lite?3:1){const p=D.amb[i];ambStep(p,dt);ambDraw(c,p)}
  for(let i=0;i<D.wxp.length;i+=lite?3:1){const p=D.wxp[i];ambStep(p,dt);ambDraw(c,p)}
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  if(D.spl.length){c.strokeStyle='#d4e8ff';c.lineWidth=1;for(const s of D.spl){s.l-=dt;c.globalAlpha=Math.max(0,s.l*2);const z=Math.max(0,(.3-s.l)*26*sc(s.y));c.beginPath();c.ellipse(s.x,s.y,z,z*.35,0,0,7);c.stroke()}D.spl=D.spl.filter(s=>s.l>0)}
  /* shooting stars */
  if(D.bi===6||D.wx==='etoiles'||(D.v===2&&D.bi!==7)){D.metT-=dt;if(D.metT<=0&&!D.met){D.met={x:Math.random()*W,y:Math.random()*H*.3,l:.9};D.metT=(D.wx==='etoiles'?.8:4)+Math.random()*(D.wx==='etoiles'?1.5:6)}
    if(D.met){const m=D.met;m.l-=dt*1.4;m.x+=260*dt;m.y+=150*dt;c.globalAlpha=Math.max(0,m.l);const g=c.createLinearGradient(m.x,m.y,m.x-70,m.y-40);g.addColorStop(0,'#ffffff');g.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=g;c.lineWidth=2.5;c.beginPath();c.moveTo(m.x,m.y);c.lineTo(m.x-70,m.y-40);c.stroke();if(m.l<=0)D.met=null}}
  /* weather tint and lightning */
  const tint={pluie:'rgba(20,40,80,.16)',neige:'rgba(230,240,255,.14)',sable:'rgba(220,170,90,.16)',cendres:'rgba(70,20,10,.14)',brume:'rgba(210,220,235,.12)'}[D.wx];
  if(tint){c.globalAlpha=1;c.fillStyle=tint;c.fillRect(0,0,W,H)}
  if(D.wx==='brume'){const yb=Math.max(60,D.ay-230),g=c.createLinearGradient(0,0,0,yb);g.addColorStop(0,'rgba(222,229,238,.93)');g.addColorStop(.7,'rgba(222,229,238,.78)');g.addColorStop(1,'rgba(222,229,238,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,yb)}
  if(D.wx==='sable'&&Math.abs(D.wind)>.08){const d=Math.sign(D.wind),x=W/2,y=24,L2=18+40*Math.abs(D.wind);c.globalAlpha=.9;for(const [cl,lw] of [['#24122e',8],['#ffe9b0',4]]){c.strokeStyle=cl;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(x-d*L2,y);c.lineTo(x+d*L2,y);c.moveTo(x+d*L2-d*10,y-8);c.lineTo(x+d*L2,y);c.lineTo(x+d*L2-d*10,y+8);c.stroke()}c.lineCap='butt'}
  if(D.wx==='pluie'){D.flashT-=dt;if(D.flashT<=0){D.flash=1;D.flashT=7+Math.random()*9}if(D.flash>0){D.flash-=dt*2.5;c.globalAlpha=Math.max(0,D.flash)*(Math.sin(D.flash*40)>0?.55:.3);c.fillStyle='#eef4ff';c.fillRect(0,0,W,H)}}
  if(!D.vig||D.vig.w!==W||D.vig.h!==H){const a=D.v===2?.5:D.v===1?.32:.22,cv=document.createElement('canvas');cv.width=Math.ceil(W/2);cv.height=Math.ceil(H/2);const g=cv.getContext('2d'),gr=g.createRadialGradient(cv.width/2,cv.height*.55,Math.min(cv.width,cv.height)*.3,cv.width/2,cv.height*.55,Math.hypot(cv.width,cv.height)*.62);gr.addColorStop(0,'rgba(12,6,30,0)');gr.addColorStop(1,`rgba(12,6,30,${a})`);g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height);D.vig={cv,w:W,h:H}}
  c.globalAlpha=1;c.drawImage(D.vig.cv,0,0,W,H);
}

function dDraw(){
  const {W,H,b}=D,c=dx;
  c.save();
  if(D.shake)c.translate(rnd(-3,3),rnd(-2,2));
  if(D.bgc)c.drawImage(D.bgc,0,0,W,H);else{
  c.fillStyle=b.near;c.fillRect(-10,-10,W+20,H+20);
  c.fillStyle='#00000014';for(let i=0;i<40;i++){const y=(i*37+D.scroll*2.25)%(H+40)-20;c.fillRect((i*73)%W,y,3,6)}
  for(let i=-1;i<12;i++){const y=(i*70+D.scroll*1.75)%(H+70)-35,s=sc(y);
    for(const [u,dy2] of [[-1.55,0],[1.58,30]]){const x=sx(u,y+dy2);if(SPR){drawSpr(c,(i+(u>0?1:0))%3?'p_tree':'p_trees',0,x,y+dy2+14*s,58*s);continue}c.fillStyle='#24122e';c.beginPath();c.arc(x,y+dy2,18*s,0,7);c.fill();c.fillStyle=b.far;c.beginPath();c.arc(x,y+dy2,15*s,0,7);c.fill();c.fillStyle='#ffffff30';c.beginPath();c.arc(x-5*s,y+dy2-5*s,6*s,0,7);c.fill()}}
  const road=b.el==='ombre'||b.el==='astral'?'#8d86ad':'#e8cf98';
  c.fillStyle='#24122e';c.beginPath();c.moveTo(sx(-1.1,0),0);c.lineTo(sx(1.1,0),0);c.lineTo(sx(1.1,H),H);c.lineTo(sx(-1.1,H),H);c.fill();
  c.fillStyle=road;c.beginPath();c.moveTo(sx(-1.06,0),0);c.lineTo(sx(1.06,0),0);c.lineTo(sx(1.06,H),H);c.lineTo(sx(-1.06,H),H);c.fill();
  c.fillStyle='#00000012';for(let i=0;i<14;i++){const y=(i*61+D.scroll*1.5)%(H+30)-15;c.beginPath();c.ellipse(sx(((i*37)%17)/8.5-1,y),y,9*sc(y),4*sc(y),0,0,7);c.fill()}
  c.strokeStyle='#ffffff99';c.lineWidth=4;c.setLineDash([16,24]);c.lineDashOffset=-D.scroll;c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,H);c.stroke();c.setLineDash([]);
  }
  atmoBack(c);
  c.textAlign='center';c.textBaseline='middle';
  c.strokeStyle='#ffffff30';c.lineWidth=2;c.setLineDash([6,8]);c.beginPath();c.moveTo(sx(-1,D.ayMin),D.ayMin);c.lineTo(sx(1,D.ayMin),D.ayMin);c.stroke();c.setLineDash([]);
  D.traps.forEach((l,k)=>{const ty=trapY(k),x0=sx(-1,ty),x1=sx(1,ty);if(SPR&&SPR.p_spikes){const n=12,w=(x1-x0)/n;for(let i=0;i<n;i++)drawSpr(c,'p_spikes',0,x0+w*(i+.5),ty+w*.2,w*.95);return}c.fillStyle='#4a2a14';c.fillRect(x0,ty-3,x1-x0,6);c.fillStyle='#dfe6ee';for(let x=x0+4;x<x1;x+=12){c.beginPath();c.moveTo(x,ty-2);c.lineTo(x+4,ty-10);c.lineTo(x+8,ty-2);c.fill()}});
  for(const p of D.spikes){const s=sc(p.y),x0=sx(p.side?0:-1,p.y),x1=sx(p.side?1:0,p.y),h=16*s;
    if(SPR&&SPR.p_spikes){const n=3,w=(x1-x0)/n;for(let i=0;i<n;i++)drawSpr(c,'p_spikes',0,x0+w*(i+.5),p.y+w*.25,w*1.1);continue}
    c.fillStyle='#24122e';rr(x0+2,p.y-h-3,x1-x0-4,h+6,5);c.fill();
    c.fillStyle='#8a5530';rr(x0+4,p.y-h,x1-x0-8,h,4);c.fill();
    c.fillStyle='#e6ecf2';const n=Math.floor((x1-x0)/(12*s));for(let i=0;i<n;i++){const x=x0+6+i*(x1-x0-12)/n;c.beginPath();c.moveTo(x,p.y-h);c.lineTo(x+5*s,p.y-h-14*s);c.lineTo(x+10*s,p.y-h);c.fill()}}
  for(const g of D.gates){
    const s=sc(g.y),h=36*s,y=g.y-h;
    g.s.forEach((sd,i)=>{const x0=sx(i?0:-1,g.y),x1=sx(i?1:0,g.y),good=sd.op==='+'||sd.op==='×';
      const bk=good?'p_banB':'p_banR';
      if(SPR&&SPR[bk]){c.strokeStyle='#5b3b26';c.lineWidth=3*s;c.beginPath();c.moveTo(x0,y-6*s);c.lineTo(x1,y-6*s);c.stroke();for(const f of [.25,.75])drawSpr(c,bk,0,x0+(x1-x0)*f,y+h*1.25,h*2.1);c.fillStyle='#24122ee0';rr((x0+x1)/2-30*s,y+h*.12,60*s,h*.78,10*s);c.fill()}
      else{c.fillStyle='#24122e';rr(x0+2,y-3,x1-x0-4,h+6,10*s);c.fill();
      c.fillStyle=good?'#2f86ff':'#ef3b4a';rr(x0+5,y,x1-x0-10,h,8*s);c.fill();
      c.fillStyle='#ffffff40';rr(x0+8,y+3,x1-x0-16,h*.35,6*s);c.fill()}
      if(sd.fl>0){c.fillStyle='#ffffff55';rr(x0+4,y-2,x1-x0-8,h+4,8*s);c.fill()}
      if(g.pt>0&&g.pass===i){c.globalAlpha=Math.min(1,g.pt*2);c.strokeStyle=good?'#7cf5ff':'#ff4d6d';c.lineWidth=6*s;rr(x0+2,y-4,x1-x0-4,h+8,10*s);c.stroke();c.globalAlpha=1}
      otext(sd.op+Math.round(sd.v),(x0+x1)/2,y+h/2+2,Math.round(30*s*(sd.fl>0?1.15:1)),'#fff',5*s)});
    if(SPR&&SPR.p_pillar)[-1,0,1].forEach(u=>drawSpr(c,'p_pillar',0,sx(u,g.y),g.y+6*s,h*2.4));else [-1,0,1].forEach(u=>{c.fillStyle='#24122e';c.fillRect(sx(u,g.y)-4*s,y-12*s,8*s,h+14*s);c.fillStyle='#ffc93c';c.fillRect(sx(u,g.y)-2*s,y-10*s,4*s,6*s)});
  }
  for(const k of D.barrels){const s=sc(k.y),x=sx(k.u,k.y),w2=26*s,h=34*s;
    if(SPR&&drawSpr(c,'p_barrel',0,x,k.y+6*s,50*s)){c.fillStyle='#e8433f';c.beginPath();c.arc(x,k.y-h-6*s,8*s,0,7);c.fill();otext('!',x,k.y-h-5*s,Math.round(14*s),'#ffc93c',3*s);continue}
    c.fillStyle='#24122e';rr(x-w2/2-3,k.y-h-3,w2+6,h+6,7*s);c.fill();c.fillStyle='#e8433f';rr(x-w2/2,k.y-h,w2,h,5*s);c.fill();
    c.fillStyle='#24122e';c.fillRect(x-w2/2,k.y-h*.75,w2,3*s);c.fillRect(x-w2/2,k.y-h*.3,w2,3*s);
    otext('!',x,k.y-h*.5,Math.round(18*s),'#ffc93c',3*s)}
  for(const k of D.cages){const s=sc(k.y),x=sx(k.u,k.y),z=46*s;
    if(D.sold.ok)c.drawImage(D.sold.img,x-z*.4,k.y-z*.95,z*.8,z*.84);
    if(SPR&&SPR.p_gate){drawSpr(c,'so_kni',0,x,k.y,z*1.3);drawSpr(c,'p_gate',0,x,k.y+6*s,z*1.6)}else{
    c.strokeStyle='#24122e';c.lineWidth=4*s;rr(x-z/2,k.y-z,z,z,6*s);c.stroke();c.strokeStyle='#9aa5b1';c.lineWidth=2.5*s;
    for(let i=1;i<5;i++){c.beginPath();c.moveTo(x-z/2+i*z/5,k.y-z);c.lineTo(x-z/2+i*z/5,k.y);c.stroke()}}
    c.fillStyle='#24122e';rr(x-20*s,k.y-z-18*s,40*s,15*s,7*s);c.fill();otext('+'+k.n,x,k.y-z-10*s,Math.round(13*s),'#7cf5ff',2)}
  const cs=sprites['iwooden-crate#d49a5a'];
  for(const k of D.crates){const s=sc(k.y),x=sx(k.u,k.y),z=54*s;
    if(SPR&&drawSpr(c,'p_crate',0,x,k.y+8*s,z*1.3)){}else if(cs&&cs.ok)c.drawImage(cs.img,x-z/2,k.y-z,z,z);else{c.fillStyle='#d49a5a';c.fillRect(x-z/2,k.y-z,z,z)}
    c.fillStyle='#24122e';rr(x-24*s,k.y-z-21*s,48*s,18*s,9*s);c.fill();c.fillStyle='#ffc93c';c.fillRect(x-21*s,k.y-z-18*s,42*s*Math.max(0,k.hp/k.max),12*s)}
  for(const z of D.zones){const p=z.t/z.T;c.fillStyle=`rgba(255,60,60,${.12+.25*p})`;c.beginPath();c.ellipse(z.x,z.y,z.R,z.R*.42,0,0,7);c.fill();c.strokeStyle='#ff4d6d';c.lineWidth=3;c.beginPath();c.ellipse(z.x,z.y,z.R,z.R*.42,0,0,7);c.stroke();c.beginPath();c.ellipse(z.x,z.y,z.R*p,z.R*.42*p,0,0,7);c.stroke();
    if(z.k==='met'&&p>.5){const q=(p-.5)/.5,mx=z.x+(1-q)*60,my=z.y-(1-q)*D.H*.6-10;c.drawImage(glowSpr('#ff9a3c'),mx-30,my-30,60,60);c.fillStyle='#ff7a3c';c.beginPath();c.arc(mx,my,8+6*q,0,7);c.fill()}}
  for(const l of D.logs){const s=sc(l.y),x0=sx(l.side?0:-1,l.y)+4*s,x1=sx(l.side?1:0,l.y)-4*s,h=20*s,y=l.y-h;
    c.fillStyle='#0004';c.beginPath();c.ellipse((x0+x1)/2,l.y,(x1-x0)/2,5*s,0,0,7);c.fill();
    if(SPR&&SPR.p_log)for(let i=0;i<2;i++)drawSpr(c,'p_log',0,x0+(x1-x0)*(i*.5+.25),l.y+4*s,(x1-x0)*.62);
    if(l.hp<l.max){c.fillStyle='#24122e';c.fillRect((x0+x1)/2-20*s,y-10*s,40*s,6*s);c.fillStyle='#ffc93c';c.fillRect((x0+x1)/2-19*s,y-9*s,38*s*Math.max(0,l.hp/l.max),4*s)}}
  for(const k of D.pk){const s=sc(k.y),x=sx(k.u,k.y),y=k.y-26*s+Math.sin(D.t*4+k.ph)*4*s,R=17*s,ic=PKB[k.k][1],col=PKB[k.k][2];
    c.globalCompositeOperation='lighter';c.globalAlpha=.6;c.drawImage(glowSpr(col),x-R*2.2,y-R*2.2,R*4.4,R*4.4);c.globalCompositeOperation='source-over';c.globalAlpha=1;
    c.fillStyle='#24122e';c.beginPath();c.arc(x,y,R+3,0,7);c.fill();c.fillStyle='#fff8e8';c.beginPath();c.arc(x,y,R,0,7);c.fill();
    const im=icImg('pk3_'+k.k);if(im)c.drawImage(im,x-R*.85,y-R*.85,R*1.7,R*1.7)}
  const ens=D.en.slice().sort((a,e)=>a.y-e.y);
  for(const e of ens){c.globalAlpha=1;const s=sc(e.y),r=e.r*s,x=sx(e.u,e.y),sp=sprites['m'+e.sp+e.col],z=r*2.5,fly=e.type==='flyer',wob=Math.sin(D.t*10+e.u*20)*2*s,lift=fly?18*s+Math.sin(D.t*6+e.ph)*4:0;
    if(e.burrow){drawSpr(c,'p_mound',0,x+Math.sin(D.t*12)*1.5*s,e.y+3*s,r*2.4);continue}
    c.fillStyle=fly?'#0002':'#0004';c.beginPath();c.ellipse(x,e.y,r*(fly?.6:.9),r*.25,0,0,7);c.fill();
    if(e.noslow){c.strokeStyle='#ffffffcc';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.ellipse(x,e.y,r*1.15,r*.36,0,0,7);c.stroke();c.setLineDash([])}
    c.globalAlpha=e.ghost?.5+.15*Math.sin(D.t*5+e.ph):1;
    if(e.slT>D.t&&!e.noslow){c.strokeStyle='#8fe3ffcc';c.lineWidth=3;c.beginPath();c.ellipse(x,e.y,r*1.05,r*.32,0,0,7);c.stroke()}
    if(e===D.boss){c.fillStyle='#ff4d6d33';c.beginPath();c.arc(x,e.y-r,r*1.5,0,7);c.fill()}
    if(e.type==='chief'){c.strokeStyle='#ffc93c99';c.lineWidth=3;c.setLineDash([8,6]);c.beginPath();c.ellipse(x,e.y,r*3.2,r*1.1,0,0,7);c.stroke();c.setLineDash([])}
    if(e.type==='healer'){c.strokeStyle='#4fd18b';c.lineWidth=3;c.beginPath();c.arc(x,e.y-r,r*1.25,0,7);c.stroke()}
    if(fly&&!SPR){c.fillStyle='#ffffffcc';c.strokeStyle='#24122e';c.lineWidth=2;const fl=Math.sin(D.t*18+e.ph)*6*s;[-1,1].forEach(d=>{c.beginPath();c.ellipse(x+d*r*.9,e.y-r-lift-fl,r*.6,r*.3,d*.5,0,7);c.fill();c.stroke()})}
    if(e.fl)c.globalAlpha=.6;
    const ek=fly?(SPR?FLYK[Math.floor(e.ph*7)%FLYK.length]:null):ESPR[e.type];
    if(ek&&fly){const gy=e.y-r-lift;const gr=c.createRadialGradient(x,gy,1,x,gy,r*1.6);gr.addColorStop(0,'rgba(190,140,255,.55)');gr.addColorStop(1,'rgba(190,140,255,0)');c.fillStyle=gr;c.beginPath();c.arc(x,gy,r*1.6,0,7);c.fill()}
    if(ek&&drawSpr(c,ek,Math.floor(D.t*(fly?9:e.type==='fast'?16:11)+e.ph*3),x,e.y+3*s-(fly?lift:0),z*(fly?1.75:e===D.boss?1.5:1.7))){}
    else if(sp&&sp.ok)c.drawImage(sp.img,x-z/2,e.y-z+wob-lift,z,z);else{c.fillStyle=e.col;c.beginPath();c.arc(x,e.y-r-lift,r,0,7);c.fill()}
    c.globalAlpha=1;
    if(e.type==='bomb'){const pu=.5+.5*Math.sin(D.t*12+e.ph);c.strokeStyle=`rgba(255,80,40,${.5+.5*pu})`;c.lineWidth=3;c.beginPath();c.arc(x,e.y-r,r*(1.1+.2*pu),0,7);c.stroke();c.fillStyle='#ffd23f';c.beginPath();c.arc(x,e.y-z-4*s,3*s+2*pu,0,7);c.fill()}
    if(e.gift){const im=icImg('pk3_gift');if(im)c.drawImage(im,x-r*.55,e.y-z-r*.9,r*1.1,r*1.1)}
    if(e.aura){c.fillStyle='#ffc93c';c.beginPath();c.arc(x+r*.8,e.y-z,3*s,0,7);c.fill()}
    if(D.t<D.gel){c.fillStyle='#bfe8ff77';c.beginPath();c.arc(x,e.y-r,r*1.15,0,7);c.fill()}
    if(e.type==='fast'){c.strokeStyle='#ffffffaa';c.lineWidth=2;for(const o of[-.4,0,.4]){c.beginPath();c.moveTo(x+o*r,e.y-z-2);c.lineTo(x+o*r,e.y-z-10*s);c.stroke()}}
    if(e.sh>0){c.strokeStyle='#24122e';c.lineWidth=7*s;c.beginPath();c.arc(x,e.y-r,r*1.15,.15*Math.PI,.85*Math.PI);c.stroke();c.strokeStyle='#7cc8ff';c.lineWidth=4*s;c.stroke()}
    if(e.type==='archer'){c.strokeStyle='#ef3b4a';c.lineWidth=3;c.setLineDash([5,4]);c.beginPath();c.ellipse(x,e.y,r*1.3,r*.45,0,0,7);c.stroke();c.setLineDash([])}
    if(e===D.boss)otext(fmt(Math.max(0,e.hp)),x,e.y-z-10*s,Math.round(28*s),'#fff',6);
    else if(e.hp<e.max){c.fillStyle='#24122e';c.fillRect(x-r-1,e.y-z-5-lift,r*2+2,6);c.fillStyle='#ef3b4a';c.fillRect(x-r,e.y-z-4-lift,r*2*Math.max(0,e.hp/e.max),4)}}
  c.globalAlpha=1;
  for(const u of D.units){if(u.boost>D.t){const uy=u.k==='cata'||u.k==='ballista'?u.y:u.y-18;c.strokeStyle='#ffc93c';c.lineWidth=3;c.beginPath();c.arc(u.x,uy,22+Math.sin(D.t*12)*3,0,7);c.stroke()}}
  for(const s of D.shots){const k=s.t/s.T,x=s.x+(s.tx-s.x)*k,y=s.y+(s.ty-s.y)*k-Math.sin(k*Math.PI)*60;
    if(!(SPR&&drawSpr(c,'p_bomb',0,x,y+9,20))){c.fillStyle='#24122e';c.beginPath();c.arc(x,y,6,0,7);c.fill();c.fillStyle='#ef3b4a';c.beginPath();c.arc(x,y,4,0,7);c.fill()}
    c.strokeStyle='#ef3b4a88';c.lineWidth=2;c.beginPath();c.ellipse(s.tx,s.ty,14,5,0,0,7);c.stroke()}
  for(const bl of D.bul){const x=sx(bl.u,bl.y),s=sc(bl.y);
    if(SPR&&SPR.p_arrow){const h=(bl.arrow?46:38)*s,cy=bl.y+18*s-h/2;c.save();c.translate(x,cy);c.scale(1,-1);drawSpr(c,'p_arrow',0,0,h/2,h);c.restore();continue}
    if(bl.arrow){c.strokeStyle='#24122e';c.lineWidth=4;c.beginPath();c.moveTo(x,bl.y);c.lineTo(x,bl.y+16*s);c.stroke();c.strokeStyle='#ffe680';c.lineWidth=2;c.stroke();continue}
    c.fillStyle='#ffb02088';c.beginPath();c.ellipse(x,bl.y,4.5*s,12*s,0,0,7);c.fill();c.fillStyle='#fffbe0';c.beginPath();c.ellipse(x,bl.y,2.2*s,8*s,0,0,7);c.fill()}
  for(const p of D.proj){const k=Math.min(1,p.t/p.T),x=p.x+(p.tx-p.x)*k,y=p.y+(p.ty-p.y)*k-(p.k==='cata'?Math.sin(k*Math.PI)*120:0);
    if(p.k==='ballista'){const a=Math.atan2(p.ty-p.y,p.tx-p.x);c.strokeStyle='#24122e';c.lineWidth=6;c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(a)*26,y-Math.sin(a)*26);c.stroke();c.strokeStyle='#d9c27a';c.lineWidth=3;c.stroke()}
    else if(p.k==='frost'){c.fillStyle='#24122e';c.beginPath();c.arc(x,y,9,0,7);c.fill();c.fillStyle='#bdf0ff';c.beginPath();c.arc(x,y,7,0,7);c.fill()}
    else if(p.k==='archer'){const a=Math.atan2(p.ty-p.y,p.tx-p.x);c.strokeStyle='#24122e';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(a)*14,y-Math.sin(a)*14);c.stroke();c.strokeStyle='#ffe680';c.lineWidth=2;c.stroke()}
    else if(p.k==='cata'&&SPR&&drawSpr(c,'p_rock',0,x,y+10,24)){}
    else if(p.k==='mage'&&FIREIMG&&FIREIMG.complete)c.drawImage(FIREIMG,x-13,y-13,26,26);
    else{const r=p.k==='cata'?10:7;c.fillStyle='#24122e';c.beginPath();c.arc(x,y,r+2,0,7);c.fill();c.fillStyle=p.k==='cata'?'#9aa5b1':'#ff9f1c';c.beginPath();c.arc(x,y,r,0,7);c.fill()}}
  if(D.bolts)for(const b of D.bolts){c.globalAlpha=Math.min(1,b.l*5);for(const [w,col] of [[6,'#24122e'],[3,'#fff36b']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();b.pts.forEach(([x,y],i)=>{if(!i){c.moveTo(x,y);return}const [px,py]=b.pts[i-1];c.lineTo((px+x)/2+rnd(-8,8),(py+y)/2+rnd(-8,8));c.lineTo(x,y)});c.stroke()}c.globalAlpha=1}
  if(D.ring){c.strokeStyle=`rgba(255,201,60,${D.ring.l*2.5})`;c.lineWidth=8;c.beginPath();c.arc(D.ring.x,D.ring.y,D.ring.R*(1.2-D.ring.l*1.5),0,7);c.stroke()}
  for(const u of D.units){if(u.k==='cata'||u.k==='ballista')continue;const s=sc(u.y)*(D.uSc||1);
    if(u.k==='frost'||u.k==='storm'){if(!(SPR&&(drawSpr(c,u.k==='frost'?'p_frost':'p_storm',0,u.x,u.y+46*s,64*s)||drawSpr(c,'p_tower2',0,u.x,u.y+46*s,64*s)))){c.fillStyle='#24122e';rr(u.x-19*s,u.y-4*s,38*s,14*s,4);c.fill();c.fillStyle=u.k==='frost'?'#8fe3ff':'#ffe14a';rr(u.x-16*s,u.y-2*s,32*s,9*s,3);c.fill()}continue}
    if(!(SPR&&drawSpr(c,u.k==='mage'?'p_tower2':'p_tower',0,u.x,u.y+46*s,64*s))){    c.fillStyle='#24122e';rr(u.x-19*s,u.y-4*s,38*s,14*s,4);c.fill();c.fillStyle=u.k==='mage'?'#7a5ce0':'#a0683a';rr(u.x-16*s,u.y-2*s,32*s,9*s,3);c.fill();}
    const sp=u.k==='mage'?D.mag:D.arch,z=40*s;if(!drawSpr(c,u.k==='mage'?'so_mag':'so_rog',Math.floor(D.t*10+u.y),u.x,u.y+4*s,z*1.55)&&sp.ok)c.drawImage(sp.img,u.x-z/2,u.y-z*.95,z,z*1.05);
    if(u.temp){otext('+',u.x+16*s,u.y-z,14,'#7cf5ff',3)}}
  const m=Math.min(D.n,40),ax=sx(D.u,D.ay),so=D.sold,ld=D.lead;
  if(D.shield){c.fillStyle='#7cc8ff33';c.strokeStyle='#7cc8ff';c.lineWidth=3;c.beginPath();c.ellipse(ax,D.ay+8,24+Math.sqrt(m)*8,16+Math.sqrt(m)*5,0,0,7);c.fill();c.stroke()}
  const pos=[];for(let i=0;i<m;i++){const r=7*Math.sqrt(i+1);pos.push([ax+r*Math.cos(i*2.4),D.ay+8+r*.55*Math.sin(i*2.4),0,i])}
  pos.push([ax,D.ay-4,1]);pos.sort((p,q)=>p[1]-q[1]);
  const ss=.8+.2*D.ay/D.H;
  for(const [x,y,l,i] of pos){const z=(l?48:27)*ss,sp=l?ld:so,bob=Math.abs(Math.sin(D.t*12+x))*2.5;
    if(l&&HB&&HB.back){c.fillStyle='#0003';c.beginPath();c.ellipse(x,y+z*.45,z*.35,z*.12,0,0,7);c.fill();drawSheet(c,HB.back,Math.floor(D.t*10),x,y+z*.5,z*1.6);continue}
    if(!l&&SPR){c.fillStyle='#0003';c.beginPath();c.ellipse(x,y+z*.45,z*.35,z*.12,0,0,7);c.fill();drawSpr(c,SOLK[i%SOLK.length],Math.floor(D.t*12+i*1.7),x,y+z*.5,z*1.75);continue}
    c.fillStyle='#0003';c.beginPath();c.ellipse(x,y+z*.45,z*.35,z*.12,0,0,7);c.fill();
    if(sp.ok)c.drawImage(sp.img,x-z/2,y-z*.55-bob,z,z*1.05);else{c.fillStyle=COLORS[S.color].c;c.beginPath();c.arc(x,y,z/3,0,7);c.fill()}}
  /* the troop count swells for a moment after a gate */
  {const k=1+Math.max(0,D.npulse||0)*.9;c.save();c.translate(ax,D.ay-54);c.scale(k,k);c.translate(-ax,-(D.ay-54));
  c.font=`22px ${FONT}`;const lab=String(D.n),lw=c.measureText(lab).width+22;
  c.fillStyle='#24122e';rr(ax-lw/2-3,D.ay-69,lw+6,30,15);c.fill();
  c.fillStyle=D.n?'#2f86ff':'#ef3b4a';rr(ax-lw/2,D.ay-66,lw,24,12);c.fill();otext(lab,ax,D.ay-52,22,'#fff',4);c.restore()}
  const wy=D.wallY;if(!D.bgc){c.fillStyle=b.far;c.fillRect(0,wy+20,W,H-wy);
  if(SPR){[[.08,'p_tower',70],[.27,'p_home',50],[.73,'p_home',50],[.92,'p_tower',70]].forEach(([f,k,h])=>drawSpr(c,k,0,W*f,wy+64,h))}
  else [[.12,'#e8433f'],[.3,'#2f86ff'],[.72,'#ffc93c'],[.9,'#e8433f']].forEach(([f,col])=>{const x=W*f;c.fillStyle='#24122e';c.fillRect(x-20,wy+28,40,34);c.fillStyle='#fff3dc';c.fillRect(x-17,wy+31,34,30);c.fillStyle='#24122e';c.beginPath();c.moveTo(x-28,wy+33);c.lineTo(x,wy+8);c.lineTo(x+28,wy+33);c.fill();c.fillStyle=col;c.beginPath();c.moveTo(x-23,wy+31);c.lineTo(x,wy+13);c.lineTo(x+23,wy+31);c.fill()});
  const wcol=hallL()>=5?'#8f877c':'#a8693a';
  for(let x=0;x<W+14;x+=14){c.fillStyle=wcol;c.strokeStyle='#24122e';c.lineWidth=2;c.beginPath();c.moveTo(x,wy+34);c.lineTo(x,wy+6);c.lineTo(x+7,wy-3);c.lineTo(x+14,wy+6);c.lineTo(x+14,wy+34);c.closePath();c.fill();c.stroke()}
  c.fillStyle='#24122e';c.fillRect(0,wy+14,W,4);}
  for(const u of D.units){if(u.k==='ballista'){if(!(SPR&&drawSpr(c,'p_ball',0,u.x,u.y+16,56))){c.fillStyle='#24122e';rr(u.x-20,u.y-8,40,14,4);c.fill();c.fillStyle='#d9c27a';rr(u.x-17,u.y-5,34,8,3);c.fill()}continue}
    if(u.k!=='cata')continue;if(SPR&&drawSpr(c,'p_cata',0,u.x,u.y+18,62))continue;c.fillStyle='#24122e';rr(u.x-22,u.y-8,44,16,4);c.fill();c.fillStyle='#a0683a';rr(u.x-19,u.y-5,38,10,3);c.fill();c.strokeStyle='#24122e';c.lineWidth=5;c.beginPath();c.moveTo(u.x-10,u.y-4);c.lineTo(u.x+12,u.y-26);c.stroke();c.fillStyle='#9aa5b1';c.beginPath();c.arc(u.x+13,u.y-28,6,0,7);c.fill();c.stroke()}
  atmoFront(c);
  for(const p of D.fx){c.globalAlpha=Math.max(0,p.l*1.8);if(p.img){const z=p.r*(1.7-p.l);c.drawImage(DUSTIMG,p.x-z/2,p.y-z/2,z,z);continue}c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()}
  c.globalAlpha=1;
  for(const t of D.txt){c.globalAlpha=Math.min(1,t.l*2);otext(t.n>1?t.t+' ×'+t.n:t.t,t.x,t.y,t.s,t.c,4)}
  c.globalAlpha=1;
  if(D.combo>=5&&D.t-D.lastK<1.6)otext('Combo ×'+D.combo,W-66,26,Math.round(18+Math.min(8,D.combo/10)),D.combo>=25?'#ffc93c':'#fff',4);
  {const st=[];if(D.t<D.dbl)st.push(['Double tir','#ffc93c']);if(D.t<D.gel)st.push(['Gel','#7cc8ff']);st.forEach(([t2,col],i)=>otext(t2,66,26+i*24,16,col,4))}
  c.globalAlpha=1;
  if(D.banner>0){const tag=atmoTag();c.globalAlpha=Math.min(1,D.banner);c.fillStyle='#24122ed0';c.fillRect(0,H*.28,W,(D.mod?96:70)+(tag?22:0));
    otext(`Vague ${D.L}`,W/2,H*.28+28,30,'#fff',6);if(tag)otext(tag,W/2,H*.28+52,17,'#9fd8ff',4);c.save();c.translate(0,tag?22:0);
    if(D.mod){otext(D.mod.n+' !',W/2,H*.28+58,22,'#ffc93c',5);c.fillStyle='#fff';c.font='700 13px "Baloo 2",sans-serif';c.fillText(D.mod.d,W/2,H*.28+82)}
    else{c.fillStyle='#fff';c.font='700 13px "Baloo 2",sans-serif';c.fillText(D.wx?WXE[D.wx]:D.v===2?'Nuit : monstres plus forts, +25 % d\'or':'Glisse : gauche, droite, avancer, reculer',W/2,H*.28+54)}
    c.restore();c.globalAlpha=1}
  c.restore();
  $('dwallf').style.width=Math.max(0,D.wall/D.wallMax*100)+'%';$('dwallt').textContent=Math.max(0,Math.ceil(D.wall))+' / '+D.wallMax;
  $('dprog').style.width=Math.min(100,D.t/D.T*100)+'%';
  $('dboost').textContent=(D.wx?WXN[D.wx]+' · ':'')+(D.mod?D.mod.n+' · ':'')+(D.perks.length?'Bonus : '+(()=>{/* the same bonus taken many times is shown once with its count (the infinite mode piled up dozens of words over the field) */const c={};for(const p of D.perks)c[p]=(c[p]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([n,k])=>k>1?n+' ×'+k:n).join(' · ')})():'Casse les caisses pour choisir des bonus');
  const rem=D.hcdT-D.t,hs=heroSk();$('dsk').querySelector('.cd').style.setProperty('--p',rem>0?Math.min(100,rem/(hs.cd*D.hcd)*100)+'%':'0%');$('dsk').classList.toggle('ready',rem<=0);
}
function dLoop(now){
  if(!D)return;
  if(D.over){D=null;return}
  /* 1.47.5 (phone heat): never more than 60 images a second, even on 120 Hz screens */
  if(now-(D.lf||0)<14){requestAnimationFrame(dLoop);return}D.lf=now;
  const raw=Math.max(0,(now-dLast)/1000),dt=Math.max(0,Math.min(.05,raw));dLast=now;if(!D.paused&&raw<.5)dResTick(raw);
  if(!D.paused){try{for(let k=0;k<gSpd()&&D&&!D.over&&!D.paused;k++)dUpdate(dt)}catch(e){console.error(e)}}
  if(D&&!D.over)dDraw();
  requestAnimationFrame(dLoop);
}
window.addEventListener('resize',()=>{if(D)dGeo()});
document.addEventListener('click',e=>{if(e.target.closest('[data-dinf]')){$('modal').classList.remove('on');startDef({inf:1})}});
function endDef(win){
  if(!D||D.over)return;D.over=true;
  {const W0=D.W,H0=D.H;setTimeout(()=>{const n=S.def.lvl;bakeRoad(Math.floor((n-1)/3)%DEFB,W0,H0,(n-1)%3).catch(()=>{})},2500)}
  const L=D.L,base=goldOf(Math.max(1,S.maxZone))*goldMult();
  const rec=S.def.rec||(S.def.rec={k:0,c:0,inf:0}),nk=D.kills>rec.k,nc=(D.bestC||0)>rec.c,ni=D.inf&&D.seg-1>rec.inf;rec.k=Math.max(rec.k,D.kills);rec.c=Math.max(rec.c,D.bestC||0);if(D.inf)rec.inf=Math.max(rec.inf,D.seg-1);
  const recTxt=[nk?`monstres vaincus (${D.kills})`:'',nc?`combo (×${D.bestC})`:'',ni?`mode infini (palier ${D.seg-1})`:''].filter(Boolean);
  if(D.inf){wfAdd(Math.min(10,D.seg-1));wkAdd('i',D.seg-1,1)}else if(win){wfAdd(3);wkAdd('d',1)}
  if(!D.inf){const a=S.def.adj||1,lost=1-D.wall/Math.max(1,D.wallMax);S.def.adj=Math.max(.4,Math.min(30,win?(lost<.05?a*1.15:lost>.5?a*.95:a):a*.8))}
  if(D.inf)win=false;
  const g=Math.ceil(base*(12+L*2)*Math.sqrt(Math.max(1,D.adj||1))*(D.inf?Math.max(.25,(D.seg-1)*.8):win?1:.25)*(D.we?2:1)*(1+Math.min(D.bestC||0,100)/200)*(D.v===2?1.25:1));
  S.gold+=g;S.stats.earned+=g;
  /* stone for the village: the main source besides the quarries */
  const stn=Math.round((D.inf?20*Math.max(1,D.seg-1):win?40+12*L:10+3*L)*(D.we?2:1));S.stone=(S.stone||0)+stn;
  let stars=0,ess=0;const el=D.b.el,dust=win?10+2*L:5+L;S.dust=(S.dust||0)+dust;
  if(win){stars=L>S.def.cleared?(L%5===0?3:1):0;ess=2+Math.floor(L/5);S.stars+=stars;S.ess[el]+=ess;S.stats.essG+=ess;S.def.cleared=Math.max(S.def.cleared,L);seaAdd(20);S.def.lvl++;if(Math.random()<.18)S.packs=(S.packs||0)+1;S.def.wins++;S.stats.defwins++;if(D.we){stars+=stars?1:0;ess*=2;S.stars+=stars?1:0;S.ess[el]+=ess/2;S.packs++}}
  sfx(win?'evolve':'fail');
  $('perks').classList.remove('on');
  const loot=D.loot.map(l=>`<div class="lootr">${weaponImg(l.w)}<span style="color:${RAR[l.w.r].c}">${l.msg}</span></div>`).join('');
  showModal(`<div class="vpic" style="overflow:hidden;border-radius:14px;margin-bottom:10px;border:3px solid #24122e">${villageSVG()}</div><h2>${D.inf?`Mode infini : palier ${D.seg-1}`:win?'Village sauvé !':D.troopKO?'Ta troupe est tombée…':'Le village a cédé…'}</h2>${recTxt.length?`<p class="wetag">Nouveau record : ${recTxt.join(', ')} !</p>`:''}${D.we?'<p class="wetag">Horde du week-end : récompenses doublées</p>':''}
    <p>${win?`Vague ${L} repoussée avec ${D.n} soldats et ${D.kills} monstres vaincus.${D.bestC>=10?` Meilleur combo ×${D.bestC} : +${Math.round(Math.min(D.bestC,100)/2)} % d'or.`:''}`:'Améliore tes tours, tes palissades et ta caserne, ramasse de meilleures armes, puis réessaie.'}</p>
    <div class="chips" style="justify-content:center;margin-bottom:10px"><span>${STONE}+${fmt(stn)}</span><span>${COIN}${fmt(g)}</span>${stars?`<span>${STAR}${stars}</span>`:''}${ess?`<span>${elIcon(el)}${ess}</span>`:''}<span><i class="dusti"></i>${dust}</span></div>
    ${loot?`<div class="loot">${loot}</div>`:'<p class="note">Aucune caisse ouverte cette fois.</p>'}
    ${S.def.cleared>=INFU?`<button class="big alt" data-dinf style="margin-bottom:8px">Mode infini (record : palier ${rec.inf})</button>`:`<p class="note">∞ Mode infini : se débloque après la vague ${INFU} (encore ${INFU-S.def.cleared}).</p>`}<button class="big" data-close>Retour au village</button>`);
  $('def').classList.remove('on');full=true;dirty=true;save();if($('vill').classList.contains('on'))vRender();
}

/* ---------- card collection & pack opening ---------- */
const RARC=[{n:'Commune',c:'#8a96a3',bg:'#e9ecef'},{n:'Rare',c:'#2f86ff',bg:'#dbeaff'},{n:'Épique',c:'#9b5bff',bg:'#efe2ff'},{n:'Légendaire',c:'#ff9f1c',bg:'#fff0d4'},{n:'Mythique',c:'#ff3df0',bg:'#ffe0fb'}];
const CARDS=[];
BIOMES.forEach((b,bi)=>b.mons.concat(b.boss).forEach((sp,i)=>CARDS.push({id:'m_'+sp,cat:'m',sp,r:i>=8?(bi>=4?3:2):i>=4?1:0,n:SPEC[sp].n,bi})));
Object.keys(FORMS).forEach(f=>{const st=(()=>{let n=0,x=FORMS[f];while(x.from){n++;x=FORMS[x.from]}return n})();CARDS.push({id:'h_'+f,cat:'h',f,r:st<=1?0:Math.min(3,st-1),n:FORMS[f].n})});
COMPS.forEach((c,i)=>CARDS.push({id:'a_'+i,cat:'a',i,r:[0,0,0,1,1,1,2,2,3,3,1,1,2,2,2,3,3,3][i]||0,n:c.n}));
WEAP.forEach(w=>CARDS.push({id:'w_'+w.k,cat:'w',k:w.k,r:w.r,n:(WMOD[w.k]&&WMOD[w.k][1])||w.n}));
RELICS.forEach((r,i)=>CARDS.push({id:'r_'+r.k,cat:'r',k:r.k,r:i<3?0:i<6?1:i<8?2:3,n:r.n}));
BKEYS.filter(t=>!isDeco(t)).forEach(t=>{const u=t==='hall'?7:bUnlock(t);CARDS.push({id:'v_'+t,cat:'v',k:t,r:u<=1?0:u<=3?1:u<=5?2:3,n:BLD[t].n})});
Object.keys(SKILLS).forEach(k=>{const f=Object.keys(FORMS).find(x=>FORMS[x].sk===k);let st=0,x=FORMS[f];while(x&&x.from){st++;x=FORMS[x.from]}CARDS.push({id:'s_'+k,cat:'s',k,r:Math.max(0,Math.min(3,st-1)),n:SKILLS[k].n})});
[['x_lumi','Lumi l\'Éternel','h_champion','sepia(1) saturate(4) hue-rotate(-12deg) brightness(1.15)'],['x_liche','Roi-Liche du Néant','m_'+BIOMES[6].boss[1],'hue-rotate(160deg) saturate(3) brightness(1.1)'],
 ['x_dragon','Dragon des origines','a_9','sepia(1) saturate(5) hue-rotate(-40deg)'],['x_phenix','Phénix stellaire','h_phenix','hue-rotate(200deg) saturate(2.5) brightness(1.2)'],
 ['x_zeus','Foudre de Zeus','w_zeus','saturate(3) brightness(1.3) drop-shadow(0 0 6px #fff)'],['x_ombre','Ombre primordiale','h_ombre','invert(1) hue-rotate(180deg) saturate(2)']
].forEach(([id,n,ref,f])=>CARDS.push({id,cat:'x',r:4,n,ref,f}));
CARDS.push({id:'x_noel',cat:'x',r:4,n:'Lumi des neiges',ref:'h_lumi',f:'grayscale(.35) brightness(1.3) hue-rotate(175deg) saturate(1.4) drop-shadow(0 0 6px #fff)',ev:1});
const CBYID={};CARDS.forEach(c=>CBYID[c.id]=c);
const CATN={m:'Monstre',h:'Héros',a:'Allié',w:'Arme',r:'Relique',v:'Bâtiment',s:'Capacité',x:'Mythique'},CATB={m:"d'or",h:'de coups',a:'compagnons',w:'de dégâts en défense',r:'contre les boss',v:'aux tours du village',s:'de vitesse de recharge',x:'à tous les dégâts'};
const cCount=id=>(S.cards&&S.cards[id])||0;
const cLvl=id=>{const n=cCount(id);return n>=16?5:n>=8?4:n>=4?3:n>=2?2:n>=1?1:0};
const cNext=l=>[1,2,4,8,16][l]||0;
const shiny=id=>!!(S.shiny&&S.shiny[id]);
/* % bonus per card level by rarity: rare cards really matter */
const RMULT=[1,2,4,10,25];
const cPer=c=>RMULT[c.r]*(shiny(c.id)?2:1);
let cbC={t:0,v:{}};
const cBonus=cat=>{const now=Date.now();if(now-cbC.t>2000){const v={};for(const c of CARDS)v[c.cat]=(v[c.cat]||0)+cLvl(c.id)*cPer(c);cbC={t:now,v}}return (cbC.v[cat]||0)*.01};
/* special powers: each legendary owned = +1 % crit chance, each mythic level = 1 automatic hit per second */
const legCount=()=>CARDS.filter(c=>c.r===3&&cCount(c.id)).length;
const mythAuto=()=>CARDS.filter(c=>c.r===4).reduce((a,c)=>a+cLvl(c.id),0);
const DUSTV=[1,2,6,20,60],CRAFT=[25,80,300,1200,2500];
function SETS(){return BIOMES.map((b,bi)=>({k:'b'+bi,n:b.n,ids:CARDS.filter(c=>c.cat==='m'&&c.bi===bi).map(c=>c.id),cat:'m'}))
  .concat([['h','Toutes les formes du héros'],['a','Tous les alliés'],['w','L\'armurerie complète'],['r','Toutes les reliques'],['v','Le village entier'],['s','Toutes les capacités'],['x','Les six mythes']].map(([k,n])=>({k,n,ids:CARDS.filter(c=>c.cat===k).map(c=>c.id),cat:k})))}
let setC={t:0,v:1};
const setsDone=()=>SETS().filter(st=>st.ids.every(id=>cCount(id))).length;
/* each complete family gives its own permanent bonus: monster regions +25 % gold (and +10 % damage), the other families ×1.5 in their own mode */
let sdC={t:0,v:{}};
const setOkMap=()=>{const now=Date.now();if(now-sdC.t>3000){const v={};for(const st of SETS())v[st.k]=st.ids.length>0&&st.ids.every(id=>cCount(id));sdC={t:now,v}}return sdC.v};
const setB=(k,m)=>setOkMap()[k]?m:1;
const bioSets=()=>Object.entries(setOkMap()).filter(([k,v])=>v&&k[0]==='b').length;
const SETBN={m:'+25 % d\'or et +10 % de dégâts',h:'coups ×1,5',a:'alliés ×1,5',w:'dégâts en défense ×1,5',r:'dégâts contre les boss ×1,5',v:'tours ×1,5 et mines ×1,25',s:'recharge des capacités ×1,25 plus rapide',x:'tous les dégâts ×2'};
/* deck: up to 5 chosen cards, each with a strong effect in its own mode (multiplies, so it stays useful all game long) */
const DECKU=[0,8,20,40,70];
const deckSlots=()=>DECKU.filter(n=>ownN()>=n).length;
const deckIds=()=>{if(!Array.isArray(S.deck))S.deck=[];return S.deck.filter(id=>CBYID[id]&&cCount(id)).slice(0,deckSlots())};
const deckPw=c=>(1+cLvl(c.id))*RMULT[c.r]*(shiny(c.id)?2:1);
const DECKK={m:5,h:5,a:5,w:5,r:5,v:5,s:2,x:2};
const DECKD={m:'d\'or en aventure',h:'de dégâts des coups',a:'de dégâts des alliés (et du héros en raid)',w:'de dégâts en défense',r:'de dégâts contre les boss',v:'aux tours du village (et +moitié à la production des mines)',s:'de vitesse de recharge des capacités',x:'à tous les effets du deck'};
const deckPct=c=>deckPw(c)*DECKK[c.cat];
let dkC={t:0,v:{}};
const deckB=cat=>{const now=Date.now();if(now-dkC.t>1500){const v={};try{for(const id of deckIds()){const c=CBYID[id];v[c.cat]=(v[c.cat]||0)+deckPct(c)/100}}catch(e){}dkC={t:now,v}}return (1+(dkC.v[cat]||0))*(1+(dkC.v.x||0))-1};
function deckHtml(){const ids=deckIds(),n=deckSlots(),nx=DECKU[n];
  const sl=[0,1,2,3,4].map(i=>i<n?(ids[i]?`<div class="dks">${cardHTML(CBYID[ids[i]])}<small>+${deckPct(CBYID[ids[i]])} %</small></div>`:'<div class="dks empty"><span>+</span><small>Libre</small></div>'):`<div class="dks lock"><small>Dès ${DECKU[i]} cartes</small></div>`).join('');
  const sum=Object.keys(DECKD).filter(k=>k!=='x').map(k=>[k,deckB(k)]).filter(x=>x[1]>0).map(([k,v])=>`+${Math.round(v*100)} % ${DECKD[k].replace(/ \(.*\)/,'')}`).join(' · ');
  return `<h4>Mon deck</h4><div class="deck">${sl}</div><p class="note">${sum||'Touche une carte de ta collection puis « Mettre dans le deck ». Chaque carte du deck agit fort dans son mode : monstres en aventure, armes en défense, bâtiments au village…'}${nx?` · Emplacement suivant à ${nx} cartes différentes.`:''}</p>`}
const vDmgB=()=>S.vil&&S.vil.b?1+.04*(sumL('forge')+sumL('barracks')+sumL('archer')+sumL('mage')+sumL('cata')):1;
const setMult=()=>{const now=Date.now();if(now-setC.t>3000){setC={t:now,v:(1+.1*bioSets())*(1+cBonus('x'))*vDmgB()*setB('x',2)*(1+.02*((S.seaH||[]).length))*seaModB('dmg')}}return setC.v};
function cardPower(c,l){if(c.r===3)return `<br><b class="cpow">Pouvoir légendaire : +1 % de chance de critique</b>`;if(c.r===4)return `<br><b class="cpow myth">Pouvoir mythique : +${25*Math.max(1,l)} % de tous les dégâts et ${Math.max(1,l)} coup${l>1?'s':''} automatique${l>1?'s':''} par seconde</b>`;return ''}
function cardArt(c){
  if(c.cat==='x'){const b=CBYID[c.ref];return `<span class="xart" style="filter:${c.f}">${b?cardArt(b):''}</span>`}
  if(c.cat==='w'){const w=WEAP.find(x=>x.k===c.k);return WTH[c.k]?`<img src="${WTH[c.k]}" alt="" style="filter:${(WMOD[c.k]&&WMOD[c.k][2])||'none'}">`:icon(w.i,w.col)}
  if(c.cat==='r'){const r=RELICS.find(x=>x.k===c.k);return i3('rl_'+c.k,icon(r.i,'#ffd23f'))}
  if(c.cat==='v')return V3&&V3.thumbs&&V3.thumbs[c.k]?`<img src="${V3.thumbs[c.k]}" alt="">`:icon(BLD[c.k].i,'#ffc93c');
  if(c.cat==='s')return i3('sk_'+c.k,icon(SKILLS[c.k].i,'#fff'));
  if(c.cat==='h')return HTH[c.f]?`<img src="${HTH[c.f]}" alt="" style="filter:${heroFilter(c.f,1)}">`:heroSVG(c.f,COLORS[S.color].c);
  if(c.cat==='a')return CTH[c.i]?`<img src="${CTH[c.i]}" alt="" style="filter:${CMOD[c.i].f||'none'}">`:compSVG(c.i);
  const sp=SPEC[c.sp],s2=SPR&&SPR['ad_'+sp.sk];
  return s2&&s2.thumb?`<img src="${s2.thumb}" alt="" style="filter:${sp.tint==='none'?'':sp.tint}${sp.boss?' drop-shadow(0 0 8px #ff4d6d)':''}">`:monSVG(c.sp,sp.col,{boss:sp.boss});
}
function cardHTML(c,opt={}){
  const l=opt.lvl!==undefined?opt.lvl:cLvl(c.id),R2=RARC[c.r],bg={m:c.bi!==undefined?BIOMES[c.bi].sky:'#ddd',h:'#bfe8ff',a:'#ffe9c2',w:'#e3e8ef',r:'#fff0c2',v:'#d6f0c8',s:'#ffd9e8',x:'#ffd6fb'}[c.cat];
  if(!l&&!opt.show)return `<div class="card back" data-craft="${c.id}"><div class="cb"><span>?</span></div></div>`;
  const sh=opt.shiny!==undefined?opt.shiny:shiny(c.id);
  return `<div class="card r${c.r} ${opt.big?'big':''} ${sh?'shiny':''}" style="--rc:${R2.c}" data-card="${c.id}">
    <div class="cn">${c.n}</div><div class="ca" style="background:radial-gradient(circle at 50% 40%,#ffffffaa,${bg})">${cardArt(c).replace(/<img /g,'<img loading="lazy" decoding="async" ')}</div>
    <div class="cf"><span>${CATN[c.cat]}</span><span>${R2.n}</span></div>
    <div class="cl">${'★'.repeat(Math.max(1,l))}${'☆'.repeat(5-Math.max(1,l))}</div>${opt.lvl===undefined&&!opt.big&&l&&l<5?`<div class="cpb"><i style="width:${Math.round(100*(cCount(c.id)-[0,1,2,4,8][l])/(cNext(l)-[0,1,2,4,8][l]))}%"></i></div>`:''}${c.r>=2?'<i class="foil"></i>':''}</div>`;
}
function packCost(){return Math.ceil(goldOf(Math.max(1,S.maxZone))*goldMult()*250)}
/* drop rates per card: legendary 0.6 %, epic 4 %, rare 18 %, common the rest; mythic: one roll per pack, 0.1 % (about 1 pack in 1000) */
const MYTHP=.001;
function rollCard(minR){
  const m=wevOn('rare')?1.5:1,x=Math.random();let r=x<.006*m?3:x<.046*m?2:x<.226*m?1:0;if(minR!==undefined)r=Math.max(r,minR);
  return pick(CARDS.filter(c=>c.r===r));
}
const PITY=40;
let OPEN=null;
function rollPackRes(minR){
  const got=[];for(let i=0;i<5;i++)got.push(rollCard(i===4?Math.max(minR||0,got.some(c=>c.r>=1)?0:1):undefined));
  S.pity=(S.pity||0)+1;if(!got.some(c=>c.r>=3)&&S.pity>=PITY)got[4]=rollCard(3);if(got.some(c=>c.r>=3))S.pity=0;
  if(Math.random()<MYTHP)got[4]=pick(CARDS.filter(c=>c.r===4&&!c.ev));
  got.sort((a,b)=>a.r-b.r);
  if(!S.shiny)S.shiny={};let dust=0;
  const res=got.map(c=>{const before=cLvl(c.id),isNew=!cCount(c.id),mx=cCount(c.id)>=16;S.cards[c.id]=cCount(c.id)+1;
    if(!isNew){const d=DUSTV[c.r]*(mx?5:1);dust+=d}
    const sh=!shiny(c.id)&&Math.random()<.008;if(sh)S.shiny[c.id]=1;
    return {c,isNew,sh,up:cLvl(c.id)>before&&!isNew}});
  S.dust=(S.dust||0)+dust;setC.t=0;cbC.t=0;
  S.stats.packs=(S.stats.packs||0)+1;
  return {res,dust,best:Math.max(...got.map(c=>c.r))};
}
/* opening a pack: swipe along the top of the pack to tear it, then swipe each card of the pile to turn it over */
function openPack(minR){
  const {res,dust,best}=rollPackRes(minR);save();
  OPEN={res,i:-1,dust,busy:false,done:0};
  const pk=$('opack');pk.className='';pk.dataset.best=best;pk.style.removeProperty('--tp');
  /* a real foil booster: crimped edges top and bottom, the cards hidden inside rise out when the top is torn off */
  pk.innerHTML=`<div class="pkfan"><i></i><i></i><i></i></div><div class="pkb bst"><div class="pkart">${STAR}</div><span>Lumi<br>et l'Étoile</span><small>Booster · 5 cartes</small></div><div class="pkt"><i class="tl"></i></div><div class="crb"></div><div class="tfg"></div>`;
  $('open').classList.add('on');$('ocards').innerHTML='';$('ostack').innerHTML='';$('onext').style.display='none';$('oall').style.display='none';
  $('ohint').textContent='Glisse ton doigt sur l\'écran pour déchirer le paquet';
  sfx('chest');
}
function packTear(){
  if(!OPEN||OPEN.i>=0)return;OPEN.i=0;$('ohint').textContent='Le paquet s\'ouvre…';const pk=$('opack'),b=+pk.dataset.best||0;pk.classList.add('ripped');pk.style.setProperty('--tp',1);sfx('boom');vib(b>=3?[40,30,90]:30);
  const f=$('oflash');f.style.background=b>=4?'#ffd6fb':b>=3?'#fff3c4':'#ffffff';f.style.opacity=.9;setTimeout(()=>{f.style.opacity=0},120);
  if(b>=2)confetti(b>=4?['#ff3df0','#7a5bff','#3dd8ff','#fff']:b>=3?['#ffd23f','#ff9f1c','#fff']:['#c9a8ff','#9b5bff','#fff'],b>=3?40:18);
  setTimeout(()=>{if(OPEN)pk.classList.add('sink')},1000);
  setTimeout(()=>{if(!OPEN)return;pk.classList.add('gone');$('oall').style.display='';
    $('ostack').innerHTML=OPEN.res.map((x,k)=>`<div class="oc st ${x.c.r>=2?'hint'+x.c.r:''}" data-k="${k}" style="--d:${k*.09}s;--z:${OPEN.res.length-k};--o:${k}"><div class="flip"><div class="fb"><div class="card back"><div class="cb"><span>?</span></div></div></div><div class="ff">${cardHTML(x.c,{show:1,lvl:cLvl(x.c.id),shiny:x.sh})}${x.c.r===4?'<b class="tagn myth">Mythique !</b>':x.sh?'<b class="tagn sh">Brillante !</b>':x.isNew?'<b class="tagn">Nouvelle !</b>':x.up?'<b class="tagn up">Niveau +1</b>':''}</div></div></div>`).join('');
    $('ohint').textContent='Glisse ton doigt sur l\'écran pour retourner la carte'},1400)}
/* the card on top of the pile is the first one not yet turned */
const stackTop=()=>{const els=[...$('ostack').querySelectorAll('.oc.st:not(.on):not(.fly)')];return els.sort((a,b)=>+a.dataset.k-+b.dataset.k)[0]||null};
async function stackReveal(el,dx,dy){if(!el||!OPEN||OPEN.busy||el.classList.contains('fly'))return;const k=+el.dataset.k;el.classList.add('fly');el.style.transform='';el.style.setProperty('--fx',Math.max(-60,Math.min(60,dx))+'px');
  await flipCard(k);await new Promise(r=>setTimeout(r,OPEN&&OPEN.all?250:900));if(!OPEN)return;
  el.classList.remove('st','fly','hint2','hint3','hint4','charge');el.classList.add('mini');el.style.cssText='';$('ocards').appendChild(el);
  OPEN.done++;if(OPEN.done>=OPEN.res.length){$('onext').style.display='block';$('oall').style.display='none';$('ohint').textContent=OPEN.dust?`Doublons : +${OPEN.dust} poussière d'étoile`:''}}
/* finger tracking: tearing the pack and pushing a card away */
{let drag=null;const op=$('open');
  /* the gesture works anywhere on the screen, not only on the pack or the card (buttons keep their own taps) */
  op.addEventListener('pointerdown',e=>{if(!OPEN||e.target.closest('button,#oshow.on'))return;const pk=$('opack');
    if(OPEN.i<0){const r=pk.getBoundingClientRect(),w=Math.max(r.width,Math.min(innerWidth*.55,320));drag={k:'tear',r:{width:w},x0:e.clientX,max:0,dir:0};pk.classList.add('tearing');try{op.setPointerCapture(e.pointerId)}catch(x){}return}
    const c=stackTop();if(c&&!OPEN.busy&&!OPEN.all){drag={k:'card',el:c,x0:e.clientX,y0:e.clientY};c.classList.add('drag');try{op.setPointerCapture(e.pointerId)}catch(x){}}});
  op.addEventListener('pointermove',e=>{if(!drag)return;
    if(drag.k==='tear'){const dx=e.clientX-drag.x0;if(!drag.dir&&Math.abs(dx)>6)drag.dir=dx>0?1:-1;const p=Math.max(0,Math.min(1,Math.abs(dx)/(drag.r.width*.85)));if(drag.dir&&Math.sign(dx)===drag.dir&&p>drag.max){drag.max=p;const pk=$('opack');pk.style.setProperty('--tp',p.toFixed(3));pk.classList.toggle('rtl',drag.dir<0);if(Math.random()<.35)sfx('ui');if(p>=1){drag=null;pk.classList.remove('tearing');packTear()}}return}
    const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;drag.el.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/12}deg)`;drag.dx=dx;drag.dy=dy});
  const up=()=>{if(!drag)return;const d=drag;drag=null;
    if(d.k==='tear'){const pk=$('opack');pk.classList.remove('tearing');if(OPEN&&OPEN.i<0&&d.max<.75){pk.style.setProperty('--tp',0);$('ohint').textContent=d.max>.05?'Encore un peu : glisse jusqu\'au bout !':'Glisse ton doigt sur l\'écran pour déchirer le paquet'}else if(OPEN&&OPEN.i<0)packTear();return}
    d.el.classList.remove('drag');if(Math.hypot(d.dx||0,d.dy||0)>45)stackReveal(d.el,d.dx||0,d.dy||0);else{d.el.style.transform='';if(OPEN&&!OPEN.busy)$('ohint').textContent='Glisse ton doigt (pas juste toucher) pour retourner la carte'}};
  op.addEventListener('pointerup',up);op.addEventListener('pointercancel',up)}
function confetti(cols,n){const box=$('oconf');for(let i=0;i<n;i++){const d=document.createElement('i');d.style.left=Math.random()*100+'%';d.style.background=cols[i%cols.length];d.style.animationDelay=Math.random()*.6+'s';d.style.animationDuration=1.6+Math.random()*1.4+'s';d.style.setProperty('--rx',(Math.random()*720-360)+'deg');box.appendChild(d);setTimeout(()=>d.remove(),3400)}}
function showcase(x){return new Promise(res=>{
  const r=x.c.r,el=$('oshow'),myth=r===4;
  const go=()=>{el.className='on r'+r;
    el.innerHTML=`<div class="orays"></div><div class="otitle">${myth?'MYTHIQUE !':'LÉGENDAIRE !'}</div><div class="ocard">${cardHTML(x.c,{big:1,show:1,lvl:cLvl(x.c.id),shiny:x.sh})}</div><div class="oeff">+${cPer(x.c)} % ${CATB[x.c.cat]} par niveau${cardPower(x.c,cLvl(x.c.id))}</div><small>Touche pour continuer</small>`;
    confetti(myth?['#ff3df0','#7a5bff','#3dd8ff','#ffe23d','#fff']:['#ffd23f','#ff9f1c','#fff3c4','#fff'],myth?90:55);
    sfx('evolve');setTimeout(()=>sfx(myth?'relic':'claim'),250);setTimeout(()=>sfx('claim'),550);vib(myth?[80,60,160]:[60,40,100]);
    const f=$('oflash');f.style.background=myth?'#ffd6fb':'#fff7c2';f.style.opacity=1;setTimeout(()=>{f.style.opacity=0},90);
    setTimeout(()=>{el.onclick=()=>{el.className='';el.innerHTML='';el.onclick=null;res()}},700)};
  if(myth){el.className='on dark';el.innerHTML='<div class="odark">Quelque chose d\'immense arrive…</div>';sfx('boss');vib(200);$('open').classList.add('quake');setTimeout(()=>{$('open').classList.remove('quake');go()},1500)}
  else go();
})}
function flipCard(k){
  const el=$('open').querySelector(`.oc[data-k="${k}"]`);if(!el||el.classList.contains('on')||OPEN.busy)return Promise.resolve();
  const x=OPEN.res[k];
  const reveal=()=>{
    el.classList.add('on');
    let p=Promise.resolve();
    if(x.c.r>=3){OPEN.busy=true;p=new Promise(r=>setTimeout(r,520)).then(()=>showcase(x)).then(()=>{OPEN.busy=false})}
    else if(x.c.r===2){sfx('relic');vib(25);el.classList.add('burst')}else sfx(x.c.r?'claim':'coin');
    if(x.sh){setTimeout(()=>{sfx('evolve');vib(80)},300);el.classList.add('burst','shb')}
    return p;
  };
  if(x.c.r>=3){OPEN.busy=true;el.classList.add('charge');sfx('skill');vib(40);return new Promise(r=>setTimeout(r,x.c.r===4?1100:800)).then(()=>{el.classList.remove('charge');OPEN.busy=false;return reveal()})}
  return reveal();
}
async function flipAll(){if(!OPEN||OPEN.all||OPEN.i<0)return;OPEN.all=true;let el,g=0;while(OPEN&&(el=stackTop())&&g++<40){if(OPEN.busy){await new Promise(r=>setTimeout(r,200));continue}await stackReveal(el,0,-1)}if(OPEN)OPEN.all=false}
$('open').addEventListener('click',e=>{
  if(e.target.closest('#onext')){$('open').classList.remove('on');OPEN=null;full=true;bestT=0;return}
  if(e.target.closest('#oshow'))return;
  if(OPEN&&OPEN.i>=0&&e.target.closest('#oall'))flipAll();
});
function craftH(e){
  if(e.target.closest('[data-docraft]')){const id=e.target.closest('[data-docraft]').dataset.docraft,c=CBYID[id],cost=CRAFT[c.r];
    if((S.dust||0)>=cost&&cCount(id)>0&&cCount(id)<16){S.dust-=cost;const isNew=!cCount(id);S.cards[id]=cCount(id)+1;setC.t=0;cbC.t=0;sfx('relic');vib(30);bestT=0;full=true;dirty=true;
      showModal(`<div class="cbig">${cardHTML(c,{big:1})}</div><h2>${isNew?'Carte fabriquée !':'Exemplaire ajouté !'}</h2><p>${c.n} · niveau ${cLvl(id)}/5</p><button class="big" data-close>Super</button>`)}}
}
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-docraft]'))craftH(e);
  const da=e.target.closest('[data-deckadd],[data-deckrm]');if(da){const id=da.dataset.deckadd||da.dataset.deckrm;S.deck=deckIds();
    if(da.dataset.deckadd){if(!S.deck.includes(id)&&S.deck.length<deckSlots()&&cCount(id)){S.deck.push(id);toast('Carte ajoutée au deck','');sfx('relic')}}else{S.deck=S.deck.filter(x=>x!==id);sfx('ui')}
    dkC.t=0;$('modal').classList.remove('on');bestT=0;full=true;dirty=true;save()}});
const COBJ=[
  {k:'c10',n:'10 cartes différentes',ok:()=>ownN()>=10,rw:'1 paquet',f:()=>{S.packs++}},
  {k:'c25',n:'25 cartes différentes',ok:()=>ownN()>=25,rw:'300 poussière',f:()=>{S.dust=(S.dust||0)+300}},
  {k:'l3',n:'3 légendaires',ok:()=>legCount()>=3,rw:'20 étoiles',f:()=>{S.stars+=20}},
  {k:'c50',n:'50 cartes différentes',ok:()=>ownN()>=50,rw:'1 paquet épique',f:()=>{S.epacks=(S.epacks||0)+1}},
  {k:'c100',n:'100 cartes différentes',ok:()=>ownN()>=100,rw:'1000 poussière + aura « Collection »',f:()=>{S.dust=(S.dust||0)+1000}},
  {k:'l10',n:'10 légendaires',ok:()=>legCount()>=10,rw:'2 paquets épiques + aura « Légende »',f:()=>{S.epacks=(S.epacks||0)+2}},
  {k:'m1',n:'1 mythique',ok:()=>CARDS.some(c=>c.r===4&&cCount(c.id)),rw:'aura « Mythe »',f:()=>{}},
  {k:'all',n:'Collection complète',ok:()=>ownN()>=CARDS.length,rw:'5 paquets épiques',f:()=>{S.epacks=(S.epacks||0)+5}}
];
const ownN=()=>CARDS.filter(c=>cCount(c.id)).length;
function cobjHtml(){if(!S.colObj)S.colObj={};return `<h4>Objectifs de collection</h4><div class="cobj">${COBJ.map(o=>{const got=S.colObj[o.k],ok=o.ok();return `<div class="${got?'got':ok?'ready':''}"><b>${o.n}</b><small>${o.rw}</small>${got?'<span>✓</span>':ok?`<button class="claim" data-cobj="${o.k}">Prendre</button>`:''}</div>`}).join('')}</div>`}
let colCat='all',colView='packs',colQ='',colSort='r',colOwn=false;
/* text search ignores accents and capitals */
const fold=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function colHtml(){
  if(!S.cards)S.cards={};
  const own=CARDS.filter(c=>cCount(c.id)).length,pc=packCost();
  const pct=x=>Math.round(x*100);
  /* money always in sight at the top of the cards window: gold and stars buy packs, dust crafts cards */
  const cfTop=()=>setH($('bestsum'),`<span class="cfm">${COIN}<b>${fmt(S.gold)}</b></span><span class="cfm">${STAR}<b>${fmt(S.stars)}</b></span><span class="cfm"><i class="dusti"></i><b>${fmt(S.dust||0)}</b></span><span class="cfn">${own} / ${CARDS.length} cartes</span>`);
  try{const n=(S.packs||0)+(S.epacks||0);$('cfpk').textContent=n?n:'';$('cfpk').style.display=n?'':'none'}catch(e){}
  if(colView==='deck'){cfTop();return deckHtml()}
  if(colView==='best'){const bh=bestHtml();cfTop();return bh}
  cfTop();
  if(colView==='packs'){let h=`<div class="packs"><div class="pk3d"><div class="pkb"><span>Lumi<br>et l\'Étoile</span><small>Paquet de 5 cartes</small></div></div>
    <div class="pkt"><b>${own} / ${CARDS.length} cartes</b><small>Rareté : ${RARC.map((r,i)=>`${r.n.toLowerCase()} +${RMULT[i]} %`).join(' · ')} par niveau.<br>${legCount()?`Légendaires : +${legCount()} % critique. `:''}${mythAuto()?`Mythiques : ${mythAuto()} coups auto/s. `:''}Bonus : or +${pct(cBonus('m'))} % · coups +${pct(cBonus('h'))} % · alliés +${pct(cBonus('a'))} % · défense +${pct(cBonus('w'))} % · boss +${pct(cBonus('r'))} % · tours +${pct(cBonus('v'))} % · recharge +${pct(cBonus('s'))} %${cBonus('x')?` · tout +${pct(cBonus('x'))} %`:''}</small>
    <div class="pkbtn">${S.epacks?`<button class="big epic" data-pk="epic">Paquet épique (${S.epacks})</button>`:''}${S.packs?`<button class="big" data-pk="free">Ouvrir (${S.packs} gratuit${S.packs>1?'s':''})</button>`:''}${S.packs>1?`<button class="big alt" data-pk="all">Tout ouvrir d'un coup</button>`:''}
    <button class="buy" data-pk="star" ${S.stars<20?'disabled':''}><small>Acheter un paquet</small><span>${STAR}20</span></button>
    <button class="buy" data-pk="gold" data-c="${pc}" ${S.gold<pc?'disabled':''}><small>Acheter un paquet</small><span>${COIN}${fmt(pc)}</span></button>
</div>
    <small class="note">Chances par carte : rare 18 %, épique 4 %, légendaire 0,6 %. Mythique : 0,1 % par paquet (environ 1 sur 1000). Légendaire garantie dans ${PITY-(S.pity||0)} paquet${PITY-(S.pity||0)>1?'s':''}. Les paquets s'achètent avec de l'or ou des étoiles, et les boss, les missions, la saison et les défenses en donnent. Une carte précise ne s'achète pas : le contenu d'un paquet est toujours une surprise. Les doublons font monter les cartes de niveau et donnent de la poussière d'étoile, qui sert à <b>améliorer</b> les cartes que tu as déjà.</small></div></div>`;
  h+=`<div class="dustb"><i class="dusti"></i><b>${fmt(S.dust||0)}</b> poussière d'étoile<small>Touche une de tes cartes pour lui ajouter un exemplaire (amélioration)</small></div>`;return h+cobjHtml()}
  /* collection: category chips, search, sort, owned only */
  let h=`<div class="seg cseg">${[['all','Toutes'],['m','Monstres'],['h','Héros'],['a','Alliés'],['w','Armes'],['r','Reliques'],['v','Village'],['s','Capacités'],['x','Mythiques']].map(([k,n])=>`<button data-cc="${k}" class="${colCat===k?'on':''}">${n}</button>`).join('')}</div>`;
  const q=fold(colQ.trim());
  let list=CARDS.filter(c=>(colCat==='all'||c.cat===colCat)&&(!colOwn||cCount(c.id))&&(!q||(cCount(c.id)&&fold(c.n).includes(q))||fold(CATN[c.cat]).includes(q)||fold(RARC[c.r].n).includes(q)));
  const by={r:(a,b)=>b.r-a.r||cLvl(b.id)-cLvl(a.id)||a.n.localeCompare(b.n,'fr'),l:(a,b)=>cLvl(b.id)-cLvl(a.id)||cCount(b.id)-cCount(a.id)||b.r-a.r,n:(a,b)=>a.n.localeCompare(b.n,'fr'),o:(a,b)=>(cCount(a.id)?1:0)-(cCount(b.id)?1:0)||b.r-a.r}[colSort]||((a,b)=>0);
  list=list.slice().sort(by);
  if(colCat!=='all'&&!q){const sets=SETS().filter(st=>st.cat===colCat);
    if(sets.length)h+=`<div class="sets">${sets.map(st=>{const n=st.ids.filter(id=>cCount(id)).length,ok=n===st.ids.length;return `<div class="${ok?'ok':''}"><b>${st.n}</b><span>${ok?'Série complète ✓':n+' / '+st.ids.length}</span><small>${SETBN[st.cat]}</small></div>`}).join('')}</div>`}
  const base=CARDS.filter(c=>colCat==='all'||c.cat===colCat);
  h+=`<p class="note cfcount">${list.length} carte${list.length>1?'s':''} affichée${list.length>1?'s':''} · ${base.filter(c=>cCount(c.id)).length} / ${base.length} possédées${colCat!=='all'?` · chaque niveau donne +1 % ${CATB[colCat]} (plus pour les cartes rares)`:''}</p>`;
  h+=list.length?`<div class="cgrid">`+list.map(c=>cardHTML(c)).join('')+'</div>':`<p class="note" style="text-align:center;margin:24px 0">Aucune carte ne correspond.</p>`;
  return h;
}
/* the cards screen: views, search, sort, owned only, close */
function colRefresh(){$('cftool').style.display=colView==='col'?'':'none';document.querySelectorAll('.cfview [data-cv]').forEach(b=>b.classList.toggle('on',b.dataset.cv===colView));setH($('bestlist'),colHtml());bestT=Date.now()}
document.querySelector('.cfview').addEventListener('click',e=>{const b=e.target.closest('[data-cv]');if(!b)return;colView=b.dataset.cv;sfx('ui');$('t-best').scrollTop=0;colRefresh()});
$('csearch').addEventListener('input',e=>{colQ=e.target.value;colRefresh()});
$('csort').addEventListener('change',e=>{colSort=e.target.value;sfx('ui');colRefresh()});
$('cown').addEventListener('change',e=>{colOwn=e.target.checked;sfx('ui');colRefresh()});
$('cfback').addEventListener('click',()=>$('cfclose').click());
$('cfclose').addEventListener('click',()=>{const b=document.querySelector(`#tabs [data-t="${colPrev&&colPrev!=='best'?colPrev:'hero'}"]`);if(b)b.click();
  /* the closed window lets go of its 242 cards and their pictures; they are drawn again when it reopens */
  setTimeout(()=>{const bl=$('bestlist');if(bl&&!document.body.classList.contains('cardsfull')){bl.innerHTML='';bl._h=''}},400)});
onPanel(e=>{
  {const cb=e.target.closest('[data-cobj]');if(cb){const o=COBJ.find(x=>x.k===cb.dataset.cobj);if(!S.colObj)S.colObj={};if(o&&!S.colObj[o.k]&&o.ok()){S.colObj[o.k]=1;o.f();sfx('relic');vib(40);toast('Objectif atteint : '+o.rw,'');bestT=0;full=true;dirty=true}return}}
  const b=e.target.closest('[data-pk],[data-cc],[data-card],[data-craft]');if(!b)return;
  if(b.dataset.craft){const c=CBYID[b.dataset.craft];
    showModal(`<div class="cbig"><div class="card back big" style="box-shadow:0 0 0 3px ${RARC[c.r].c},0 3px 0 var(--ink)"><div class="cb"><span>?</span></div></div></div><h2>Carte inconnue</h2><p>${CATN[c.cat]} ${RARC[c.r].n.toLowerCase()}.<br>Trouve-la dans un paquet (boss, missions, saison, défense). Ensuite tu pourras l'<b>améliorer</b> avec la poussière d'étoile.</p><button class="big alt" data-close>Fermer</button>`);return}
  if(b.dataset.cc){colCat=b.dataset.cc;sfx('ui');colRefresh();return}
  if(b.dataset.card){const c=CBYID[b.dataset.card],l=cLvl(c.id),n=cCount(c.id),nx=cNext(l);
    showModal(`<div class="cbig">${cardHTML(c,{big:1})}</div><h2>${c.n}</h2><p>${CATN[c.cat]} ${RARC[c.r].n.toLowerCase()} · niveau ${l}/5<br>${n} exemplaire${n>1?'s':''}${nx?` · niveau suivant à ${nx}`:' · niveau maximum'}<br>Bonus : +${l*cPer(c)} % ${CATB[c.cat]} (+${cPer(c)} % par niveau)${shiny(c.id)?' · brillante ×2':''}${cardPower(c,l)}<br><b class="cpow">Dans le deck : +${deckPct(c)} % ${DECKD[c.cat]}</b></p>${n?(deckIds().includes(c.id)?`<button class="big alt" data-deckrm="${c.id}" style="margin-bottom:8px">Retirer du deck</button>`:deckIds().length<deckSlots()?`<button class="big" data-deckadd="${c.id}" style="margin-bottom:8px">Mettre dans le deck</button>`:'<p class="note">Deck plein : retire d\'abord une carte.</p>'):''}${l<5?`<button class="big" data-docraft="${c.id}" ${(S.dust||0)>=CRAFT[c.r]?'':'disabled'}>Améliorer · +1 exemplaire (${CRAFT[c.r]} poussière)</button>`:''}<button class="big alt" data-close style="margin-top:8px">Fermer</button>`);return}
  const k=b.dataset.pk;
  if(k==='epic'&&S.epacks>0){S.epacks--;openPack(2)}
  else if(k==='free'&&S.packs>0){S.packs--;openPack()}
  else if(k==='all'&&S.packs>1)openAllPacks();
  /* 1.45.1: packs can be bought again (random content); a chosen single card still cannot */
  else if(k==='star'&&S.stars>=20){S.stars-=20;openPack()}
  else if(k==='gold'){const c=packCost();if(S.gold<c)return;S.gold-=c;openPack()}
  dirty=true;
});
/* opens every free pack at once and shows a summary instead of one animation per pack */
function openAllPacks(){
  const n=S.packs;S.packs=0;let dust=0,newC=[],ups=0,sh=0;const top=[];
  for(let i=0;i<n;i++){const r=rollPackRes();dust+=r.dust;for(const x of r.res){if(x.isNew)newC.push(x.c);if(x.up)ups++;if(x.sh)sh++;if(x.c.r>=3)top.push(x.c)}}
  save();sfx('chest');setTimeout(()=>sfx('claim'),250);vib([40,30,60]);full=true;
  const show=[...new Map(newC.concat(top).sort((a,b)=>b.r-a.r).map(c=>[c.id,c])).values()].slice(0,12);
  showModal(`<h2>${n} paquets ouverts</h2><p>${n*5} cartes : <b>${newC.length}</b> nouvelle${newC.length>1?'s':''}, <b>${ups}</b> montée${ups>1?'s':''} de niveau${sh?`, <b>${sh}</b> brillante${sh>1?'s':''}`:''}${top.length?`, <b>${top.length}</b> légendaire${top.length>1?'s':''} ou mieux`:''}.<br>+${fmt(dust)} poussière d'étoile.</p>
    ${show.length?`<div class="cgrid" style="margin:10px 0">${show.map(c=>`<div>${cardHTML(c,{lvl:cLvl(c.id)})}</div>`).join('')}</div>`:''}<button class="big" data-close>Super !</button>`);
}
function givePack(why){S.packs=(S.packs||0)+1;toast(`Paquet de cartes gagné ${why} !`,'');sfx('chest')}

/* ---------- weekly event: one bonus a week, the same for every player (it follows the week number) ---------- */
const WEV=[
  {k:'td',n:'Semaine des Tours',d:'Les vagues des Tours rapportent deux fois plus de pierre.'},
  {k:'rare',n:'Semaine des collectionneurs',d:'Les cartes rares, épiques et légendaires tombent 50 % plus souvent dans les paquets.'},
  {k:'raid',n:'Semaine des raids',d:'Les raids de squelettes sont 30 % plus solides, mais rapportent deux fois plus.'},
  {k:'mine',n:'Semaine des carrières',d:'Les carrières produisent 50 % de pierre en plus.'},
  {k:'story',n:'Semaine des héros',d:'Le mode histoire rapporte deux fois plus de pierre.'},
  {k:'online',n:'Semaine des conquérants',d:'Les attaques en ligne gagnées rapportent deux fois plus d\'étoiles et de poussière.'}];
const wev=()=>WEV[((weekId()%WEV.length)+WEV.length)%WEV.length];
const wevOn=k=>wev().k===k;
function wevShow(){if(S.wevSeen===weekId())return;S.wevSeen=weekId();dirty=true;const e=wev();
  setTimeout(()=>{helpModal(`<h2>${e.n}</h2><p>${e.d}</p><p class="note">Toute la semaine, jusqu'à lundi. Un nouvel événement arrive chaque semaine.</p><button class="big" data-close>Super !</button>`)},900)}

/* ---------- winter festival (7 January to the end of February): snowflakes won in defenses, raids and attacks
   unlock three rewards, the last one the "Givre" look for the buildings; the snowy decorations stay buildable ---------- */
const wfYear=(d=new Date())=>d.getFullYear();
const WFG=[{n:30,t:()=>`${fmt(150*hallL())} pierres`,f:()=>{S.stone=(S.stone||0)+150*hallL()}},{n:80,t:()=>'1 paquet épique',f:()=>{S.epacks=(S.epacks||0)+1}},{n:150,t:()=>'Apparence « Givre » + 50 étoiles',f:()=>{if(!S.skins)S.skins={};S.skins.hiver=Date.now();S.stars+=50}}];
function wfGet(){if(!S.wf||S.wf.y!==wfYear())S.wf={y:wfYear(),f:0,got:[]};return S.wf}
function wfAdd(n){if(!isWinter()||CLOCKBAD||!(n>0))return;const w=wfGet();const b=WFG.findIndex((g,i)=>!w.got[i]&&w.f<g.n);w.f+=n;dirty=true;toast(`❄ +${n} flocon${n>1?'s':''} (${w.f})`,'');if(b>=0&&w.f>=WFG[b].n)setTimeout(()=>toast('Festival d\'hiver : une récompense t\'attend !',''),1200)}
function wfShow(){const w=wfGet(),mx=WFG[WFG.length-1].n;
  showModal(`<h2>Festival d'hiver ❄</h2><p>Gagne des flocons jusqu'à fin février : <b>3</b> par défense gagnée, <b>2</b> par raid repoussé ou village pillé, et jusqu'à <b>10</b> en mode infini.</p>
  <div class="wfbar"><i style="width:${Math.min(100,100*w.f/mx)}%"></i><span>${w.f} / ${mx}</span></div>
  ${WFG.map((g,i)=>`<div class="plrow"><div><b>${g.n} flocons</b><small>${g.t()}</small></div>${w.got[i]?'<span class="ok">Reçu ✓</span>':`<button class="buy" data-wfg="${i}" ${w.f<g.n?'disabled':''}><span>Récupérer</span></button>`}</div>`).join('')}
  <button class="big" data-close style="margin-top:8px">Fermer</button>`)}
function wfIntro(){if(!isWinter())return;const w=wfGet();if(w.seen)return;w.seen=1;dirty=true;setTimeout(()=>{if(playBusy()||$('modal').classList.contains('on')){w.seen=0;dirty=true;return}wfShow()},1600)}
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-wfg]');if(!b)return;const i=+b.dataset.wfg,w=wfGet(),g=WFG[i];if(!g||w.got[i]||w.f<g.n)return;w.got[i]=1;g.f();save();sfx('relic');vib(30);toast('Récompense : '+g.t(),'');wfShow()});
/* ---------- help: a short guide the first time you meet a mode, and "Que faire maintenant ?" in the village ---------- */
/* help windows that have nothing to do with the game in progress wait until it is over (defense, attack, raid, towers,
   dungeon, pack opening, live attack) and until no other window is open */
const playBusy=()=>{try{return !!(RS||D||CH||$('open').classList.contains('on'))}catch(e){return false}};
function helpModal(html){if(playBusy()||$('modal').classList.contains('on')){setTimeout(()=>helpModal(html),2500);return}showModal(html)}
function tutoOnce(k,title,lines){if(!S.tuto||typeof S.tuto!=='object')S.tuto={};if(S.tuto[k])return;S.tuto[k]=1;dirty=true;
  setTimeout(()=>showModal(`<h2>${title}</h2><p class="note" style="text-align:left">${lines.map(l=>'• '+l).join('<br>')}</p><button class="big" data-close>Compris !</button>`),350)}
const TUTO={
  atk:['Attaquer un village',['D\'abord l\'<b>éclaireur</b> : le temps est arrêté, regarde les défenses (ou « Quitter » pour partir sans rien perdre).','<b>Place toutes tes troupes</b> : choisis-en une en bas, puis touche l\'<b>eau au bord de l\'île</b>. Un drapeau bleu marque l\'endroit. Place aussi Lumi, puis touche « Lancer l\'attaque ».','<b>Lumi</b> : place-le, puis touche un bâtiment pour le diriger.','<b>Cartes</b> : l\'<b>énergie ⚡</b> monte pendant l\'attaque. Chaque carte a son coût ; jouée, elle repart sous le deck et la suivante arrive. Garde de l\'énergie pour le bon moment (Gel avant d\'entrer dans les tours, Soin quand tes troupes faiblissent…).','<b>Capacités</b> : une fois chacune, touche-les puis touche le terrain.','Étoiles : château détruit, 50 % du village, 100 % du village.']],
  lab:['Le laboratoire',['Une <b>recherche</b> à la fois, payée en pierre, sans ouvrier.','Chaque niveau rend une troupe plus solide et plus forte (les chiffres du niveau suivant sont affichés).','Améliore le laboratoire pour débloquer les niveaux suivants.']],
  story:['Le mode histoire',['30 villages pris par l\'armée du Roi d\'os, à libérer dans l\'ordre.','Chaque étoile se gagne une seule fois ; rejouer rapporte un peu de pierre.','Prépare ton armée dans l\'onglet Amis (camps d\'entraînement et laboratoire).']]};
/* what to do now: the most useful next steps, each with a button that goes there */
function nextList(){const L=[],free=maxB()-busyB(),hall=S.vil.b.find(b=>b.t==='hall');
  {const d=dmgList();if(d.length)L.push(['rep','Réparer le village',`${d.length} bâtiment${d.length>1?'s':''} endommagé${d.length>1?'s':''} : ${fmt(d.reduce((a,b)=>a+repCost(b),0))} pierres pour tout réparer.`])}
  const col=S.vil.b.some(x=>!x.bt&&(x.t==='mine'||x.t==='well')&&(x.st||0)>=1);if(col)L.push(['col','Récolter','Tes carrières et tes puits ont des ressources à récolter.']);
  if(hall&&!hall.bt&&hall.l<bCap('hall')){const w=hallWait();if(!w.length&&S.stone>=bCost('hall',hall.l+1)&&free>0)L.push(['hall','Améliorer le château',`Niveau ${hall.l+1} : plus de bâtiments, des tours plus fortes, une armée plus grande.`]);
    else if(w.length)L.push(['upall','Préparer le château',`Améliore encore ${w.length} bâtiment${w.length>1?'s':''} au niveau ${hallL()} pour pouvoir monter le château.`])}
  if(free>0&&upShow().size)L.push(['upall','Lancer des chantiers',`${free} ouvrier${free>1?'s':''} libre${free>1?'s':''} : « Tout améliorer » les met au travail.`]);
  else if(free<=0)L.push(['','Ouvriers occupés','Tous tes ouvriers travaillent : reviens quand un chantier est fini.']);
  const lab=S.vil.b.findIndex(b=>b.t==='lab'&&b.l>0);if(lab>=0&&!S.labR&&Object.keys(TRP).some(k=>(!TRP[k].need||TRP[k].need())&&tLvl(k)<labMax()&&S.stone>=labCost(k,tLvl(k)+1)))L.push(['lab','Lancer une recherche','Le laboratoire est libre : rends une troupe plus forte.']);
  if((S.packs||0)+(S.epacks||0)>0)L.push(['packs','Ouvrir tes paquets',`${(S.packs||0)+(S.epacks||0)} paquet${(S.packs||0)+(S.epacks||0)>1?'s':''} de cartes t\'attend${(S.packs||0)+(S.epacks||0)>1?'ent':''}.`]);
  L.push(['story','Mode histoire','Libère le prochain village du Roi d\'os.']);
  L.push(['tours','Tours',`Ton record : vague ${tdGet().best}. Les vagues rapportent de la pierre.`]);
  if(isWinter()){const w=wfGet(),nx=WFG.find((g,i)=>!w.got[i]);L.unshift(['wf','Festival d\'hiver',nx?`${w.f} flocons : prochaine récompense à ${nx.n}.`:'Toutes les récompenses sont gagnées !'])}
  {const e=wev();return L.slice(0,6).concat([['','Cette semaine : '+e.n,e.d]])}}
function nextShow(){const L=nextList();sfx('ui');
  showModal(`<h2>Que faire maintenant ?</h2><div class="nxl">${L.map(([k,t,d])=>`<div class="nxr"><span><b>${t}</b><small>${d}</small></span>${k?`<button class="claim" data-nx="${k}">Y aller</button>`:''}</div>`).join('')}</div><button class="big alt" data-close style="margin-top:8px">Fermer</button>`)}
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-nx]');if(!b)return;const k=b.dataset.nx;$('modal').classList.remove('on');
  if(k==='wf'){wfShow();return}
  if(k==='col')colAll();else if(k==='upall')upAll();else if(k==='rep'){repairAll();vRender()}
  else if(k==='hall'||k==='lab'){const i=S.vil.b.findIndex(x=>x.t===k);if(i>=0){vSel=i;vSheet='info';vRender()}}
  else if(k==='packs'){closeVillage();setTimeout(()=>{const t=document.querySelector('#tabs [data-t="best"]');if(t)t.click()},250)}
  else if(k==='story'){vSheet='story';vSel=-1;vMode=null;vRender()}
  else if(k==='tours')tdAsk()});
/* ---------- being attacked: some buildings are damaged (they stop working until repaired) and some stone is lost;
   afterwards a 6-hour shield protects the village, so losses never pile up without end ---------- */
const SHIELD_H=6,DMG_MAX=5;
const shieldLeft=()=>Math.max(0,(S.shield||0)-Date.now());
const repCost=b=>Math.max(5,Math.ceil(bCost(b.t,Math.max(1,b.l))*.2));
const dmgList=()=>S.vil.b.filter(b=>b.dmg);
/* hits the village: pct 0..100 of the attack, stars 0..3; returns what was lost, or null under the shield */
function villageHit(pct,stars,seed,who){if(shieldLeft()>0)return null;
  const R2=rng(Math.floor(seed)%2147483647||7),pool=S.vil.b.filter(b=>b.t!=='hall'&&b.t!=='wall'&&!isDeco(b.t)&&!b.bt&&!b.dmg&&b.l>0);
  const n=Math.min(DMG_MAX,pool.length,Math.max(pct>0?1:0,Math.round(pool.length*.3*pct/100)));
  for(let i=0;i<n;i++){const k=Math.floor(R2()*pool.length);const b=pool.splice(k,1)[0];b.dmg=1}
  const share=Math.min(.15,.02+.04*stars),stone=Math.floor((S.stone||0)*share);S.stone=Math.max(0,(S.stone||0)-stone);
  let mines=0;for(const b of S.vil.b)if(b.t==='mine'&&b.st){const g=Math.floor(b.st*.5);mines+=g;b.st-=g}
  S.shield=Date.now()+SHIELD_H*3600e3;dirty=true;try{if(V3)syncV3()}catch(e){}try{vBubbles()}catch(e){}
  return {who,pct,stars,n,stone,mines}}
function hitReport(r){const c=dmgList().reduce((a,b)=>a+repCost(b),0);
  showModal(`<h2>${r.who?esc(r.who)+' t\'a attaqué !':'Ton village a été attaqué !'}</h2><div class="rstars">${[0,1,2].map(i=>`<span class="rs ${i<r.stars?'on':''}">★</span>`).join('')}</div>
  <p>${r.pct} % du village détruit.</p><div class="chips" style="justify-content:center;margin:8px 0">${r.stone?`<span class="no">${STONE}−${fmt(r.stone)}</span>`:''}${r.mines?`<span class="no">Carrières −${fmt(r.mines)}</span>`:''}${r.n?`<span class="no">${r.n} bâtiment${r.n>1?'s':''} endommagé${r.n>1?'s':''}</span>`:''}</div>
  <p class="note">Les bâtiments endommagés ne produisent plus et ne défendent plus tant qu'ils ne sont pas réparés. Un <b>bouclier de ${SHIELD_H} h</b> protège maintenant ton village : les attaques pendant ce temps ne te font rien perdre.</p>
  ${c?`<button class="big" data-vrepall ${S.stone<c?'disabled':''}>Tout réparer · <span class="cost">${STONE}${fmt(c)}</span></button>`:''}<button class="big alt" data-close style="margin-top:8px">D'accord</button>`)}
function repairOne(b){const c=repCost(b);if(!b.dmg||S.stone<c){sfx('miss');vToast('Pas assez de pierre pour réparer');return false}S.stone-=c;delete b.dmg;S.stats.reps=(S.stats.reps||0)+1;sfx('repair');dirty=true;try{if(V3)syncV3()}catch(e){}return true}
function repairAll(){const L=dmgList();if(!L.length)return;const c=L.reduce((a,b)=>a+repCost(b),0);if(S.stone<c){sfx('miss');vToast('Pas assez de pierre pour tout réparer');return}
  S.stone-=c;for(const b of L)delete b.dmg;S.stats.reps=(S.stats.reps||0)+L.length;sfx('repair');vib(20);dirty=true;try{if(V3)syncV3()}catch(e){}try{vBubbles()}catch(e){}vToast(`${L.length} bâtiment${L.length>1?'s':''} réparé${L.length>1?'s':''}`)}
$('mbox').addEventListener('click',e=>{if(e.target.closest('[data-vrepall]')){$('modal').classList.remove('on');repairAll();if($('vill').classList.contains('on'))vRender()}});
/* online attacks against me, seen at each refresh of the players list: only new ones count, the first look only remembers where we are */
function onlDefCheck(){if(!S.acct||!Array.isArray(ONL.atk))return;const me=S.acct.id,mine=ONL.atk.filter(a=>a.defender===me);
  if(!S.dlog){S.dlog={t:mine.reduce((m,a)=>Math.max(m,Date.parse(a.created_at)||0),Date.now())};dirty=true;return}
  const nw=mine.filter(a=>(Date.parse(a.created_at)||0)>S.dlog.t).sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at));if(!nw.length)return;
  S.dlog.t=Date.parse(nw[nw.length-1].created_at);dirty=true;let rep=null;
  for(const a of nw){const r=villageHit(a.pct|0,a.stars|0,Date.parse(a.created_at),pName(a.attacker));if(r)rep=r;dlogAdd({t:Date.parse(a.created_at)||Date.now(),id:a.attacker,who:pName(a.attacker),stars:a.stars|0,pct:a.pct|0,stone:r?r.stone:0,n:r?r.n:0,sh:!r})}
  if(rep&&!RS&&!$('modal').classList.contains('on'))hitReport(rep);else if(rep)vToast(`${rep.who} t'a attaqué : ${rep.n} bâtiment${rep.n>1?'s':''} endommagé${rep.n>1?'s':''}`);else vToast('Ton bouclier a protégé ton village d\'une attaque')}

/* attack journal: the last 20 attacks received (players and lost raids), with what they cost and a way to strike back */
/* replay viewer: the village seen from above, the skeletons as red dots, Lumi in gold, buildings fading when they fall */
function rpShow(){let R=null;try{R=JSON.parse(localStorage.getItem('ph_rp')||'null')}catch(e){}if(!R||!R.f||!R.f.length){toast('Aucun raid enregistré','');return}
  showModal(`<h2>Rejeu du raid niv ${R.L}</h2><p class="note">${agoTxt(R.t)} · ${'★'.repeat(R.stars)}${'☆'.repeat(3-R.stars)} · points rouges : squelettes · point doré : Lumi · carrés violets : tes tours.</p><canvas id="rpcv" width="320" height="320" style="width:100%;max-width:320px;background:#cfe7a8;border:3px solid #24122e;border-radius:14px"></canvas><div class="rpbar"><button class="vb2" data-rpp>⏸</button><input id="rpsl" type="range" min="0" max="${R.f.length-1}" value="0" step="0.1"><button class="vb2" data-rpx>×2</button></div><button class="big" data-close>Fermer</button>`);
  const cv=$('rpcv'),c=cv.getContext('2d'),P=R.b.map(([t,q,r])=>hx(q,r));let mn=1e9,mx=-1e9;for(const [x,z] of P){mn=Math.min(mn,x,z);mx=Math.max(mx,x,z)}
  const pad=2.2,sc2=300/((mx-mn)+pad*2),X=v=>10+(v-mn+pad)*sc2,col=t=>t==='hall'?'#c9a25a':TOW[t]&&t!=='hall'&&t!=='barracks'?'#7a5ce0':t==='wall'?'#6a5a4a':'#8fb0d0';
  const st={t:0,play:true,spd:1,last:performance.now()};cv.__rp=st;
  const draw=()=>{const i=Math.floor(st.t),k=st.t-i,f=R.f[i],g=R.f[Math.min(R.f.length-1,i+1)];c.clearRect(0,0,320,320);
    const dead=new Set(f.d);R.b.forEach(([t],j)=>{const [x,z]=P[j];c.globalAlpha=dead.has(j)?.25:1;c.fillStyle=col(t);c.strokeStyle='#24122e';c.lineWidth=2;const w=t==='hall'?20:t==='wall'?7:13;c.beginPath();c.rect(X(x)-w/2,X(z)-w/2,w,w);c.fill();c.stroke()});c.globalAlpha=1;
    const lerp=(a,b)=>a+(b-a)*k;f.e.forEach((e,j)=>{const n=g.e[j]||e;c.fillStyle='#24122e';c.beginPath();c.arc(X(lerp(e[0],n[0])),X(lerp(e[1],n[1])),e[2]?8:5,0,7);c.fill();c.fillStyle=e[2]?'#a020f0':'#ef3b4a';c.beginPath();c.arc(X(lerp(e[0],n[0])),X(lerp(e[1],n[1])),e[2]?6:3.5,0,7);c.fill()});
    if(f.h){const n=g.h||f.h;c.fillStyle='#24122e';c.beginPath();c.arc(X(lerp(f.h[0],n[0])),X(lerp(f.h[1],n[1])),7,0,7);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.arc(X(lerp(f.h[0],n[0])),X(lerp(f.h[1],n[1])),5,0,7);c.fill()}
    c.fillStyle='#24122e';c.font='bold 14px sans-serif';c.fillText(i+' s',10,310)};
  const loop=now=>{if(!document.body.contains(cv))return;const dt=(now-st.last)/1000;st.last=now;if(st.play){st.t=Math.min(R.f.length-1,st.t+dt*st.spd);if(st.t>=R.f.length-1)st.play=false;const sl=$('rpsl');if(sl)sl.value=st.t}draw();requestAnimationFrame(loop)};requestAnimationFrame(loop);
  $('rpsl').oninput=e=>{st.t=+e.target.value;st.play=false};}
document.addEventListener('click',e=>{if(e.target.closest('[data-rplay]')){sfx('page');rpShow();return}const cv=$('rpcv');if(!cv||!cv.__rp)return;const st=cv.__rp;
  const p=e.target.closest('[data-rpp]');if(p){st.play=!st.play;if(st.play&&st.t>=+$('rpsl').max)st.t=0;p.textContent=st.play?'⏸':'▶';return}
  const x=e.target.closest('[data-rpx]');if(x){st.spd=st.spd===1?2:st.spd===2?4:1;x.textContent='×'+(st.spd===4?1:st.spd*2)}});
function dlogAdd(e){if(!Array.isArray(S.dhist))S.dhist=[];S.dhist.unshift(e);S.dhist=S.dhist.slice(0,20);dirty=true}
const agoTxt=t=>{const m=(Date.now()-t)/6e4;return m<1?'à l\'instant':m<60?`il y a ${Math.round(m)} min`:m<1440?`il y a ${Math.round(m/60)} h`:`il y a ${Math.round(m/1440)} j`};
function dlogRow(e){return `<div class="wrow dlr"><span class="frn"><b>${esc(e.who||'?')} · ${'★'.repeat(e.stars)}${'☆'.repeat(3-e.stars)} ${e.pct} %</b><small>${agoTxt(e.t)} · ${e.sh?'bouclier : rien perdu':[e.stone?`−${fmt(e.stone)} pierres`:'',e.n?`${e.n} bâtiment${e.n>1?'s':''} endommagé${e.n>1?'s':''}`:''].filter(Boolean).join(' · ')||'rien perdu'}</small></span>${e.id?`<button class="claim" data-oatk="${e.id}">Revanche</button>`:''}</div>`}
function dlogHtml(n){const L=S.dhist||[];if(!L.length)return '';const sh=shieldLeft();
  return `<h4 style="margin:10px 0 4px">Attaques subies</h4>${sh>0?`<p class="note" style="margin:0 0 4px">Bouclier actif encore ${fmtT(sh/1000)} : les attaques ne te font rien perdre.</p>`:''}${L.slice(0,n).map(dlogRow).join('')}${localStorage.getItem('ph_rp')?'<button class="vb2" data-rplay style="margin-top:6px">Revoir le dernier raid de squelettes</button>':''}${L.length>n?`<button class="vb2" data-dlogall style="margin-top:6px">Tout voir (${L.length})</button>`:''}`}
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-oatk]');if(!b||!$('mbox').querySelector('.dlogfull'))return;$('modal').classList.remove('on');onlAttack(b.dataset.oatk)});

/* end of a fight: a big banner (victory with rays and stars, or defeat) before the report */
function endFx(win,title,stars){const o=document.createElement('div');o.id='endfx';o.className=win?'win':'lose';
  o.innerHTML=`<div class="efr"></div><div class="eft">${title}</div>${win&&stars!=null?`<div class="efs">${[0,1,2].map(i=>`<span class="${i<stars?'on':''}" style="--d:${.25+i*.18}s">★</span>`).join('')}</div>`:''}`;
  document.body.appendChild(o);if(win){sfx('win');try{confetti(['#ffd23f','#fff3a8','#ff9f1c','#fff'],40)}catch(e){}}else sfx('fail');vib(win?[40,40,90]:120);setTimeout(()=>o.classList.add('out'),1150);setTimeout(()=>o.remove(),1500)}
/* ---------- audio unlock, sound button, title ---------- */
let silentEl=null;
function silentURL(){const n=4000,b=new ArrayBuffer(44+n),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
  for(let i=0;i<n;i++)v.setUint8(44+i,128);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
let audT=0;
function resetAudio(){try{if(ac)ac.close()}catch(e){}ac=null;SMP=null;smpP=null;ambBuf=null;ambP=null;ambSrc=null;try{if(silentEl){silentEl.pause();silentEl.src=''}}catch(e){}silentEl=null;songKey='';audT=Date.now();unlockAudio()}
function unlockAudio(){
  const ty=S.opt.mix?'ambient':'playback';try{if(navigator.audioSession&&navigator.audioSession.type!==ty)navigator.audioSession.type=ty}catch(e){}
  const a=audio();
  if(a&&a.state!=='running'&&Date.now()-audT>4000){const st=Date.now();setTimeout(()=>{if(ac===a&&a.state!=='running'&&Date.now()-audT>4000&&st>audT)resetAudio()},400)}
  if(S.opt.mix){try{if(silentEl){silentEl.pause();silentEl.src='';silentEl=null}}catch(e){}}
  else try{if(!silentEl){silentEl=new Audio(silentURL());silentEl.loop=true;silentEl.setAttribute('playsinline','')}if(silentEl.paused){const pr=silentEl.play();if(pr)pr.catch(()=>{})}}catch(e){}
  if(a){try{const bf=a.createBuffer(1,1,22050),src=a.createBufferSource();src.buffer=bf;src.connect(a.destination);src.start(0)}catch(e){}}
}
['click','touchend','keydown'].forEach(ev=>document.addEventListener(ev,unlockAudio,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{silentEl&&silentEl.pause()}catch(e){}try{if(ac&&ac.state==='running')ac.suspend()}catch(e){}}else if(ac&&ac.state!=='running'){ac.resume().catch(()=>{})}});
window.addEventListener('pageshow',()=>{if(ac&&ac.state!=='running')ac.resume().catch(()=>{})});
function sndIcon(){const on=(S.opt.sfx||S.opt.mus)&&volOf('vg')>0,lo=volOf('vg')<.45;$('snd').classList.toggle('off',!on);
  $('snd').innerHTML=`<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z" fill="#fff" stroke="#24122e" stroke-width="2" stroke-linejoin="round"/>${on?(lo?'<path d="M16 8q3 4 0 8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>':'<path d="M16 8q3 4 0 8M18.5 5q5.5 7 0 14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'):'<path d="M16 9l5 6M21 9l-5 6" stroke="#ff8a7e" stroke-width="2.8" stroke-linecap="round"/>'}</svg>`}
/* volume panel: overall, effects and ambience sliders, plus a quick mute */
function volHtml(){const sl=(k,n,ic)=>`<label class="vrow"><span>${ic} ${n}</span><input type="range" min="0" max="100" step="5" value="${Math.round(volOf(k)*100)}" data-vol="${k}"><b>${Math.round(volOf(k)*100)} %</b></label>`,muted=!(S.opt.sfx||S.opt.mus);
  return `<div class="vols${muted?' muted':''}">${sl('vg','Volume général','🔊')}${sl('vs','Effets','💥')}${S.opt.mix?'':sl('va','Ambiance','🎵')}</div>`}
function volPop(){let p=$('sndpop');if(p&&p.classList.contains('on')){p.classList.remove('on');return}unlockAudio();
  if(!p){p=document.createElement('div');p.id='sndpop';document.getElementById('app').appendChild(p)}
  const muted=!(S.opt.sfx||S.opt.mus);const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  p.innerHTML=`${volHtml()}<div class="vbtns"><button class="vb2" data-vmute>${muted?'Remettre le son':'Couper le son'}</button><button class="vb2" data-vset>Plus de réglages</button></div><button class="vfix" data-vfix>Le son ne marche pas ?</button>${ios&&S.opt.mix?'<p class="vnote">Sur iPhone, le bouton silencieux coupe le son du jeu tant que « Garder ma musique » est activé.</p>':''}<p class="vnote" id="vmsg"></p>`;p.classList.add('on');sfx('ui')}
$('snd').onclick=e=>{e.stopPropagation();volPop()};
document.addEventListener('pointerdown',e=>{const p=$('sndpop');if(p&&p.classList.contains('on')&&!e.target.closest('#sndpop,#snd'))p.classList.remove('on')},true);
document.addEventListener('input',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.vol;if(!k)return;const v=Math.max(0,Math.min(100,+e.target.value||0))/100;S.opt[k]=v;
  if(v>0&&(k==='vg'||k==='vs'))S.opt.sfx=true;if(v>0&&k==='va')S.opt.mus=true;
  const b=e.target.parentNode.querySelector('b');if(b)b.textContent=Math.round(v*100)+' %';e.target.closest('.vols')&&e.target.closest('.vols').classList.remove('muted');
  audio();audVol();sndIcon();dirty=true});
document.addEventListener('change',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.vol;if(k&&k!=='va')sfx('coin')});
/* sound repair: restart the audio in game mode (heard even with the iPhone silent switch; other apps' music pauses) and play a test sound */
function sndFix(){S.opt.mix=false;S.opt.sfx=true;S.opt.mus=true;if(volOf('vg')<.5)S.opt.vg=.8;if(volOf('vs')<.5)S.opt.vs=1;dirty=true;save();resetAudio();
  let n=0;const go=()=>{const a=audio();if(a&&a.state==='running'){sfx('claim');setTimeout(()=>sfx('coin'),350);sndIcon();const m=$('vmsg');if(m)m.textContent='Son relancé en mode jeu : il passe même en mode silencieux. Si tu n\'entends toujours rien, monte le volume du téléphone (touches sur le côté).';return}
    if(++n<8)setTimeout(go,150);else{const m=$('vmsg');if(m)m.textContent='Le téléphone bloque encore le son : touche l\'écran une fois, puis réessaie.'}};go()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-vfix]');if(!b)return;unlockAudio();sndFix()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-vmute],[data-vset]');if(!b)return;
  if(b.dataset.vset!==undefined){$('sndpop').classList.remove('on');settings();return}
  const on=!(S.opt.sfx||S.opt.mus);S.opt.sfx=on;S.opt.mus=on;if(on&&volOf('vg')===0)S.opt.vg=.8;unlockAudio();audVol();if(on)sfx('claim');sndIcon();dirty=true;$('sndpop').classList.remove('on');volPop()});
/* the 3D hero (three.js and the character model, ~1.3 MB) is prepared once the loading screen is gone, so it does not slow the first images down */
cget0('icn4').then(v=>{if(!v)['hth3','icn4','spr','bg'].forEach(preFetch)});orientBtn();
$('tart').innerHTML=heroImg(curForm());prefetchModels();bakeHeroThumbs();
/* the adventure hero is prepared during the loading screen (it used to wait for the end of it) */
setTimeout(()=>{try{bakeHero()}catch(e){}},50);
$('title').addEventListener('click',e=>{if(e.target.closest('.tfoot,#tinst,#tgoogle'))return;unlockAudio();sfx('evolve');$('title').classList.add('off');if(introDue()){let n=0;const w=()=>{if(!introDue())return;if($('modal').classList.contains('on')&&n++<60)return setTimeout(w,1000);introStart()};setTimeout(w,900)}try{if(sessionStorage.getItem('ph_reopen')==='vil'){sessionStorage.removeItem('ph_reopen');setTimeout(()=>{if(!$('vill').classList.contains('on'))openVillage()},400)}}catch(e){}if(!offDone){offDone=true;const tryOff=()=>{if($('modal').classList.contains('on'))return setTimeout(tryOff,700);offline(OFFT)};setTimeout(tryOff,400)}applyOpt();newsCheck();clockCheck();try{crashCheck()}catch(e){}try{liteAuto()}catch(e){}setTimeout(()=>{try{lvMine()}catch(e){}},3000);if(!S.prolog&&S.tut<99&&S.maxZone<=2)setTimeout(()=>prologue(0),350);if(S.maxZone>=PTUNLOCK&&!S.ptIntro)setTimeout(()=>{if(!$('modal').classList.contains('on'))ptIntro()},3500);setTimeout(googleCheck,500);{const q2=new URLSearchParams(location.search).get('guerre');if(q2){const o=warImport(warDecode(q2));if(o){history.replaceState(null,'',location.pathname);window.__warO=o;setTimeout(()=>showModal(`<h2>Guerre de villages !</h2><p><b>${String(o.n).replace(/</g,'')}</b> t'envoie son village. Attaque-le, puis renvoie-lui ton code pour qu'il t'attaque à son tour.</p>${warMatch(String(o.n).slice(0,16))}<button class="big" data-wacc>Attaquer son village</button><button class="big alt" data-close style="margin-top:8px">Plus tard</button>`),600)}}}{const q=new URLSearchParams(location.search).get('duel');if(q){const o=b64d(q);if(o){history.replaceState(null,'',location.pathname);setTimeout(()=>showModal(`<h2>Défi reçu !</h2><p><b>${String(o.n).replace(/</g,'')}</b> te défie en duel (puissance ${o.p}, toi ${duelPow()}).</p><button class="big" data-dacc>Combattre</button><button class="big alt" data-close style="margin-top:8px">Plus tard</button>`),600);window.__duelO=o}}}setTimeout(()=>{if(chestReady()&&S.tut>=4&&!$('modal').classList.contains('on'))showChest()},900);setTimeout(()=>bakeSprites().then(()=>bakeBackdrops()),300)});

/* ---------- start ---------- */
if(!window.claude&&'serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
ensureVil();gearInit();
ensureMissions();
applyBiome();renderHero();renderPets();renderSkills();spawn();
if(S.stats.taps>0||S.tut<99)$('hint').style.display='none';
tabsLock();setFull(S.opt.full);
sndIcon();
/* the "welcome back" gains wait for the player to press Play (they used to pop up over the title screen); the time away is noted now */
const OFFT=S.savedAt;let offDone=false;
requestAnimationFrame(loop);

(async()=>{
  try{
    if(!window.claude||!claude.use)return;
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    if(!db||!user)return;
    const id=await user.id();if(!id)return;
    const ref=db.doc('data/users/'+id+'/save');
    const snap=await ref.get();
    if(snap.exists){
      const d=snap.data();
      if(d&&d.json&&(d.savedAt||0)>S.savedAt+2000){
        try{introAbort()}catch(e){}loadFrom(JSON.parse(d.json));ensureVil();
        try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
        applyBiome();renderHero();renderPets();renderSkills();spawn();full=true;
      }
    }
    cloud=ref;cloudDirty=true;cloudSave(true);
  }catch(e){}
})();
/* landscape village: full screen; the Menu button or a swipe up from the bottom edge shows the bars, a swipe down hides them */
{const V=$('vill'),bt=$('vbarsb');const set=on=>{V.classList.toggle('vbars',on);if(on){const h=$('vbar').offsetHeight;V.style.setProperty('--vbh',h+'px')}};
  bt.addEventListener('click',e=>{e.stopPropagation();set(!V.classList.contains('vbars'));sfx('ui')});
  let sy=null,sx0=0,fromBar=false;
  V.addEventListener('pointerdown',e=>{const r=V.getBoundingClientRect();fromBar=!!e.target.closest('#vbar,#vtop');sy=(e.clientY>r.bottom-56||fromBar)?e.clientY:null;sx0=e.clientX},true);
  V.addEventListener('pointermove',e=>{if(sy===null)return;const dy=e.clientY-sy;if(Math.abs(e.clientX-sx0)>Math.abs(dy))return;
    if(dy<-40&&!V.classList.contains('vbars')){set(true);sy=null}else if(dy>40&&V.classList.contains('vbars')&&fromBar){set(false);sy=null}},true);
  V.addEventListener('pointerup',()=>{sy=null},true);
  /* a building's sheet or a mode button keeps the bars where they are; opening the village starts in full screen */
  /* only when the class is really there: removing a missing class still rewrites the attribute, and the observer would call itself forever */
  new MutationObserver(()=>{if(!V.classList.contains('on')&&V.classList.contains('vbars'))V.classList.remove('vbars')}).observe(V,{attributes:true,attributeFilter:['class']});}

/* images per second (Settings > Affichage): to see where the phone struggles */
{let n=0,t0=performance.now();const el=document.createElement('div');el.id='fpsc';document.body.appendChild(el);
  let lt=performance.now(),mx=0,mn=1e9;
  const f=now=>{n++;const ft=now-lt;lt=now;if(ft>mx)mx=ft;if(ft<mn)mn=ft;if(now-t0>=1000){const v=Math.round(n*1000/(now-t0)),on=!!(S&&S.opt&&S.opt.fps);el.style.display=on?'block':'none';
    if(on){const R=(typeof CG!=='undefined'&&CG&&CG.r&&CG.r.R)||(typeof V3!=='undefined'&&V3&&$('vill').classList.contains('on')&&V3.renderer),dc=R?' · '+R.info.render.calls+' dessins':'',hp=performance.memory?' · '+Math.round(performance.memory.usedJSHeapSize/1048576)+' Mo':'';
      const gq=(typeof CG!=='undefined'&&CG&&CG.q)?' · net '+CG.q.pr:(typeof V3!=='undefined'&&V3&&R)?' · net '+V3.pr:'';
      if(R&&!f.gpu){try{const gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');f.gpu=x?String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)).replace(/ANGLE \(|\)$|Direct3D11|vs_5_0 ps_5_0|, D3D11/g,'').slice(0,46):'?'}catch(e){f.gpu='?'}}
      el.textContent=v+' i/s'+(v<25?' ⚠':'')+' · '+(1000/Math.max(1,mx)|0)+'–'+(1000/Math.max(1,mn)|0)+' · '+mx.toFixed(0)+' ms max'+dc+gq+hp+(f.gpu?' · '+f.gpu:'');window.__perf={fps:v,min:1000/Math.max(1,mx),max:1000/Math.max(1,mn),ftMax:mx}}
    n=0;t0=now;mx=0;mn=1e9}requestAnimationFrame(f)};requestAnimationFrame(f)}

/* 1.12: the village's adventure buttons are gathered behind one "Aventures" button (the right column was a wall of six) */
function modesShow(){const it=[['vstb','Histoire','Libère les villages du Roi d\'os'],['vdgb','Donjon','Salles et trésors, 3 entrées par jour'],['cdg','Donjon en groupe','Seul ou à 4, en direct'],['vptb','Portail','Les Terres sauvages'],['vtdb','Tours','Vagues sans fin, record à battre']];
  showModal(`<h2>Aventures</h2><div class="mgrid">${it.map(([id,n,d])=>{const e=$(id),ic=e?e.querySelector('svg').outerHTML:'<span class="mgi">🗝️</span>';return `<button class="mgb" data-mgo="${id}">${ic}<b>${n}</b><small>${d}</small></button>`}).join('')}
    <button class="mgb" data-mgo="dj">${$('vwarb')?$('vwarb').querySelector('svg').outerHTML:''}<b>Défi du jour</b><small>Même village pour tous</small></button>
    <button class="mgb" data-mgo="pvp"><span class="mgi">⚔️</span><b>Duel 1v1</b><small>Contre un vrai joueur</small></button>
    <button class="mgb" data-mgo="exp"><span class="mgi">🧭</span><b>Expéditions</b><small>Tes compagnons explorent</small></button></div><button class="big alt" data-close style="margin-top:8px">Fermer</button>`);sfx('ui')}
$('vmodeb').addEventListener('click',e=>{e.stopPropagation();modesShow()});
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-mgo]');if(!b)return;const k=b.dataset.mgo;$('modal').classList.remove('on');
  if(k==='pvp'){dvMenu();return}
  if(k==='cdg'){cdMenu();return}
  if(k==='dj'){if(!S.acct){vSheet='war';vRender();return}djStart();return}
  if(k==='exp'){document.querySelector('#tabs [data-t=comp]').click();setTimeout(()=>{const x=$('explist');if(x)x.scrollIntoView({behavior:'smooth'})},300);return}
  const t=$(k);if(t)t.click()});
/* 9: bottom sheets have a handle: drag it down to close */
{const sh=$('vsheet');let y0=null;sh.addEventListener('pointerdown',e=>{const r=sh.getBoundingClientRect();y0=(e.clientY-r.top<34||e.target.closest('.vs-h'))&&!e.target.closest('button')&&sh.scrollTop<=0?e.clientY:null});
  sh.addEventListener('pointermove',e=>{if(y0===null)return;const dy=e.clientY-y0;sh.style.transform=dy>0?`translateY(${dy}px)`:'';if(dy>80){y0=null;sh.style.transform='';vSheet='';vSel=-1;vMode=null;vRender();sfx('ui')}});
  const end=()=>{y0=null;sh.style.transform=''};sh.addEventListener('pointerup',end);sh.addEventListener('pointercancel',end)}
/* 14: dark mode */
function darkApply(){document.body.classList.toggle('dark',!!(S&&S.opt&&S.opt.dark))}
setInterval(darkApply,1500);setTimeout(darkApply,300);
/* ---------- live attacks (1.10): the attacker sends the fight about 3 times a second on a Supabase Realtime channel named after
   the defender (no database change needed); a defender who has the game open is told and can watch it in his own village.
   Only positions are sent: the result still comes from the attack recorded on the server ---------- */
const LV={ws:null,ref:0,hb:0,q:[],open:false,cb:{}};
const LVTY=['pk','pr','pb','pm','pz','pf','lumi','leurre'];
function lvConn(){if(LV.ws&&LV.ws.readyState<2)return;if(typeof WebSocket==='undefined'||!navigator.onLine)return;
  try{const ws=new WebSocket(SB.replace('https','wss')+'/realtime/v1/websocket?apikey='+SBK+'&vsn=1.0.0');LV.ws=ws;LV.open=false;
    ws.onopen=()=>{LV.open=true;for(const t of Object.keys(LV.cb))lvJoinSend(t);LV.q.splice(0).forEach(m=>ws.send(m));clearInterval(LV.hb);LV.hb=setInterval(()=>lvSend({topic:'phoenix',event:'heartbeat',payload:{}}),25000)};
    ws.onmessage=m=>{let d;try{d=JSON.parse(m.data)}catch(e){return}if(d.event==='broadcast'&&LV.cb[d.topic]&&d.payload)try{LV.cb[d.topic](d.payload.event,d.payload.payload||{})}catch(e){console.error(e)}};
    ws.onclose=()=>{LV.open=false;clearInterval(LV.hb);if(Object.keys(LV.cb).length)setTimeout(lvConn,5000)}}catch(e){}}
function lvSend(o){o.ref=String(++LV.ref);const s=JSON.stringify(o);if(LV.open&&LV.ws.readyState===1)LV.ws.send(s);else{
  /* 1.47.4: positions and snapshots are only worth their last value: they are not kept while the connection comes back */
  const ev=o.payload&&o.payload.event;if(ev!=='p'&&ev!=='s'&&LV.q.length<40)LV.q.push(s);lvConn()}}
function lvJoinSend(t){lvSend({topic:t,event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''},postgres_changes:[],private:false}}})}
function lvJoin(id,cb){const t='realtime:atk-'+id;LV.cb[t]=cb||(()=>{});if(LV.open)lvJoinSend(t);else lvConn();return t}
function lvLeave(t){if(!t||!LV.cb[t])return;delete LV.cb[t];if(LV.open)lvSend({topic:t,event:'phx_leave',payload:{}})}
function lvCast(t,ev,p){if(t)lvSend({topic:t,event:'broadcast',payload:{type:'broadcast',event:ev,payload:p}})}

/* attacker: start, frames, end */
function lvAtkStart(R){if(!WAR||!WAR.o||!WAR.o.onlineId||!S.acct)return;const nm=String(S.acct.name||S.pname||'Un joueur').slice(0,16);R.lvT=lvJoin(WAR.o.onlineId);R.lvF=0;lvCast(R.lvT,'start',{n:nm,id:S.acct.id});
  const c=myClan();if(c){R.lvC=lvJoin('c'+c);R.lvCF=0;lvCast(R.lvC,'start',{id:S.acct.id,n:nm,foe:String(WAR.foe||'').slice(0,16)})}}
function lvAtkFrame(R,dt){if(!R.lvT||R.scout||R.over)return;R.lvF+=dt;if(R.lvF<.3)return;R.lvF=0;let k=0;
  const q=v=>Math.round(v*100)/100,cnt=R.bl.filter(x=>x.t!=='wall');
  const e=R.en.filter(x=>x.on&&!x.dead).map(x=>{if(!x.lid)x.lid=++k+R.en.indexOf(x)*1000;return [x.lid,q(x.x),q(x.z),Math.max(0,LVTY.indexOf(x.hero?'lumi':x.ty)),Math.round(100*x.hp/x.max),x.atk||x.fightH||x.shooting?1:0]});
  const b=R.bl.filter(x=>x.hp<x.max||x.dead).map(x=>[x.q,x.r,x.t==='wall'?1:0,x.dead?0:Math.max(1,Math.round(100*x.hp/x.max))]);
  const pc=Math.round(cnt.filter(x=>x.dead).length/Math.max(1,cnt.length)*100);lvCast(R.lvT,'f',{e,b,pc});
  if(R.lvC){R.lvCF=(R.lvCF||0)+1;if(R.lvCF%3===0)lvCast(R.lvC,'p',{id:S.acct.id,pc})}}
function lvAtkEnd(R,stars,pct){if(!R||!R.lvT)return;const t=R.lvT;lvCast(t,'end',{stars,pct});R.lvT=null;setTimeout(()=>lvLeave(t),1500);
  if(R.lvC){const c=R.lvC;lvCast(c,'end',{id:S.acct.id,stars,pct});R.lvC=null;setTimeout(()=>lvLeave(c),1500)}}

/* clan: the members' attacks are followed live (who attacks whom, how far), and who is online */
const LC={sub:null,live:{}};
function myClan(){try{const me=(ONL.players||[]).find(p=>S.acct&&p.id===S.acct.id);return me&&me.clan||null}catch(e){return null}}
function lvClanSub(){const c=myClan();if(!c||LC.sub===c)return;if(LC.sub)lvLeave('realtime:atk-c'+LC.sub);LC.sub=c;LC.live={};lvJoin('c'+c,(ev,p)=>{if(!p||!p.id||(S.acct&&p.id===S.acct.id))return;const id=String(p.id).slice(0,64);
  if(ev==='start'){LC.live[id]={n:String(p.n||'?').replace(/</g,'').slice(0,16),foe:String(p.foe||'?').replace(/</g,'').slice(0,16),pc:0,t:Date.now()};toast(`⚔ ${LC.live[id].n} (ton clan) attaque ${LC.live[id].foe} en direct`,'')}
  else if(ev==='p'&&LC.live[id]){LC.live[id].pc=p.pc|0;LC.live[id].t=Date.now()}
  else if(ev==='end'&&LC.live[id]){const x=LC.live[id];toast(`${x.n} a fini contre ${x.foe} : ${p.pct|0} %`,'');delete LC.live[id]}
  if(typeof vSheet!=='undefined'&&vSheet==='war')vRender()})}
function lcHtml(){const now=Date.now(),L=Object.values(LC.live).filter(x=>now-x.t<30000);if(!L.length)return '';return `<div class="lcl">${L.map(x=>`<div><b>⚔ ${esc(x.n)} attaque ${esc(x.foe)}</b><span>${x.pc} %</span></div>`).join('')}</div>`}

/* defender: told when someone attacks, can watch */
const LS={on:false,n:'',f:null,last:0,watch:false};
function lvMine(){try{lvClanSub()}catch(e){}if(!S.acct||!S.acct.id||LS.sub===S.acct.id)return;LS.sub=S.acct.id;lvJoin(S.acct.id,lvOnAtk)}
function lvOnAtk(ev,p){
  if(ev==='duel'){dvInvited(p);return}
  if(ev==='dgi'){cdInvited(p);return}
  if(ev==='start'){LS.on=true;LS.rev=null;LS.id=typeof p.id==='string'?p.id.slice(0,64):null;LS.n=String(p.n||'Un joueur').replace(/</g,'').slice(0,16);LS.f=null;LS.last=Date.now();lvBanner();sfx('boss');vib(80);return}
  if(!LS.on)return;LS.last=Date.now();
  if(ev==='f'){LS.f=p;if(LS.watch)lvApply(p);lvBanner();return}
  if(ev==='end'){LS.on=false;const st=Math.max(0,Math.min(3,p.stars|0));toast(`${LS.n} a fini son attaque : ${'★'.repeat(st)}${'☆'.repeat(3-st)} · ${p.pct|0} %`,'');if(LS.id){LS.rev={id:LS.id,n:LS.n,t:Date.now()};setTimeout(()=>{if(LS.rev&&Date.now()-LS.rev.t>=59000){LS.rev=null;lvBanner()}},60000)}lvBanner();if(LS.watch)setTimeout(lvStop,2500)}}
setInterval(()=>{if(LS.on&&Date.now()-LS.last>20000){LS.on=false;lvBanner();if(LS.watch)lvStop()}},5000);
function lvBanner(){let b=$('lvban');if(!LS.on&&!LS.watch&&!LS.rev){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.id='lvban';document.body.appendChild(b);b.onclick=()=>{if(LS.watch)lvStop();else if(LS.on)lvWatch();else if(LS.rev)lvRevenge()}}
  if(!LS.on&&!LS.watch&&LS.rev){b.classList.remove('w');b.innerHTML=`<b>⚔ Revanche contre ${esc(LS.rev.n)} !</b><small>Attaquer son village maintenant</small>`;return}
  b.classList.toggle('w',LS.watch);const pc=LS.f?LS.f.pc|0:0;b.innerHTML=LS.watch?`<b>⚔ ${esc(LS.n)} · ${pc} %</b><small>Arrêter de regarder</small>`:`<b>⚔ ${esc(LS.n)} t'attaque en direct !</b><small>${pc} % détruit · Regarder</small>`}
function lvWatch(){if(LS.watch||!LS.on)return;if(RS||D){toast('Termine d\'abord ta partie pour regarder','');return}
  if(!$('vill').classList.contains('on'))openVillage();const go=()=>{if(!LS.on)return;if(!V3||V3.lost){setTimeout(go,400);return}if(RS)return;
    RS={spect:1,live:true,over:false,war:false,en:[],bl:S.vil.b.filter(b=>!isDeco(b.t)&&b.l>0).map(b=>({b,t:b.t,q:b.q,r:b.r,l:b.l,hp:1,max:1,dead:false})),t:0,T:1e9,shots:[],hero:null};
    vSheet='';vSel=-1;vMode=null;vRender();$('modal').classList.remove('on');$('vill').classList.add('raid','lvw');LS.watch=true;lvBanner();if(LS.f)lvApply(LS.f);sfx('ui')};go()}
function lvApply(p){const R=RS;if(!R||!R.spect)return;const seen=new Set(),by=new Map(R.en.map(e=>[e.lid,e]));
  for(const [id,x,z,ti,hp,a] of (p.e||[])){seen.add(id);let e=by.get(id);const ty=LVTY[ti]||'pk';
    if(!e){e={lid:id,ty,hero:ty==='lumi'?1:0,x,z,tx:x,tz:z,hp:Math.max(1,hp),max:100,on:true,dead:false,sp:1,t0:0};if(ty==='leurre')e.decoy=1;R.en.push(e);raidSpawnVis(e)}
    e.tx=x;e.tz=z;e.hp=Math.max(1,hp);e.atk=a?1:null}
  for(const e of R.en)if(!e.dead&&!seen.has(e.lid)){e.dead=true;raidKillVis(e)}
  for(const [q,r,w,pc] of (p.b||[])){const a=R.bl.find(x=>x.q===q&&x.r===r&&(x.t==='wall')===!!w);if(!a||a.dead)continue;const nh=pc/100;
    if(pc<=0){a.hp=0;a.dead=true;raidDestroyVis(a)}else if(nh<a.hp-.001){a.hp=nh;raidHitBld(a)}}
  R.en=R.en.filter(e=>!e.dead||e.vis)}
function lvStep(R,dt){R.t+=dt;for(const e of R.en){if(e.dead)continue;const dx=e.tx-e.x,dz=e.tz-e.z,d=Math.hypot(dx,dz);e.moving=d>.02;if(d>.02){e.ry=Math.atan2(dx,dz);const k=Math.min(1,dt*7);e.x+=dx*k;e.z+=dz*k}}}
/* revenge in one touch, right after the attack */
function lvRevenge(){const r=LS.rev;if(!r)return;if(RS||D){toast('Termine d\'abord ta partie','');return}LS.rev=null;lvBanner();if(!$('vill').classList.contains('on'))openVillage();const go=()=>{if(!V3){setTimeout(go,400);return}onlAttack(r.id)};go()}
function lvStop(){if(!LS.watch)return;LS.watch=false;const R=RS;if(R&&R.spect){raidCleanVis();RS=null;$('vill').classList.remove('raid','lvw');setH($('vraidhud'),'');
  if(V3)for(const g of V3.groups.values())if(g.userData.ruin){delete g.userData.ruin;g.scale.set(1,1,1);g.rotation.z=0}vRender()}lvBanner()}
/* back in the game: the phone may have closed the connection in the background; reconnecting joins the channels again */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S&&S.acct){if(!LV.open)lvConn();lvMine()}});
/* ---------- co-op dungeon (v1.18): a branching 3D dungeon with friends, side treasure rooms, boss slams, class spells ----------
   Solo or up to 4 players over Supabase Realtime. The group leader (host) runs the monsters; each player owns their hero
   (position, health) and sends the damage they deal. Monster health grows slower than the group: the more you are, the easier.
   Spells are the cards of the combat deck, with their own effect (rage, haste, shield, freeze, bomb...). */
const CDMAX=4,CDROOMS=5,CDSC=.5;
const CDTH=[{n:'Crypte oubliée',bg:0x120e1c,l:0xff9a40},{n:'Caveau maudit',bg:0x14101e,l:0x9b5bff},{n:'Forge des os',bg:0x1c0d0d,l:0xff5b3b},{n:'Puits glacé',bg:0x0d1420,l:0x7cc8ff},
  /* 1.37: dungeons with their own creatures (Quaternius models), room pools by depth, side champion, patrol and boss */
  {n:'Nid des araignées',bg:0x0e140c,l:0x9cff6a,p:[['spi','rat','spi'],['spi','rat','sna'],['spi','sna','spi','mag','rat']],ch:'spi',pt:['spi','rat'],b:'reine',bs:['spi','spi','rat'],bn:'La Reine des araignées',mi:['spi','rat']},
  {n:'Égouts des rats',bg:0x0f130f,l:0x7fd06b,p:[['rat','rat','min'],['rat','fro','sna'],['rat','fro','sna','war','rat']],ch:'fro',pt:['rat','rat'],b:'crapo',bs:['fro','rat','rat'],bn:'Le Crapaud roi',mi:['rat','fro']},
  {n:'Repaire des loups',bg:0x13110e,l:0xffc27a,p:[['lou','rog','lou'],['lou','rog','rap'],['lou','rap','war','lou','mag']],ch:'lou',pt:['lou','lou'],b:'alpha',bs:['lou','lou','rog'],bn:'Le Grand Loup',mi:['lou','lou']},
  {n:'Antre du dragon',bg:0x1a0b08,l:0xff6a2a,p:[['gue','min','rap'],['gue','rap','mag'],['gue','rap','war','mag','gue']],ch:'rap',pt:['gue','rap'],b:'drag',bs:['gue','rap','gue'],bn:'Le Dragon des cendres',mi:['gue','rap']},
  {n:'Vallée des tyrans',bg:0x101208,l:0xe8d66a,p:[['rap','sna','rap'],['rap','gue','sna'],['rap','tyr','sna','rap','gue']],ch:'tyr',pt:['rap','sna'],b:'tyran',bs:['rap','rap','sna'],bn:'Le Tyran des profondeurs',mi:['rap','sna']}];
const CDMON={min:{n:'Sbire',m:'Skeleton_Minion',w:'Walking_D_Skeletons',hp:1,dmg:1,sp:2.1,rng:1.15,sc:.5},
  rog:{n:'Coupe-jarret',m:'Skeleton_Rogue',w:'Running_C',hp:.7,dmg:.9,sp:3.2,rng:1.1,sc:.5},
  war:{n:'Guerrier d\'os',m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:2.2,dmg:1.4,sp:1.7,rng:1.25,sc:.56},
  mag:{n:'Mage d\'os',m:'Skeleton_Mage',w:'Walking_A',hp:.8,dmg:1.1,sp:1.9,rng:5.5,sc:.5,bolt:0x9b5bff},
  boss:{n:'Roi d\'os',m:'Skeleton_Warrior',w:'Walking_D_Skeletons',hp:11,dmg:2,sp:1.6,rng:1.7,sc:1.05,boss:1,tint:[1.5,1.2,.55]},
  /* 1.37: creatures. q: Quaternius model with its own Idle/Walk/Attack, h: height; slow: the hit slows, poi: the hit poisons, fly: flies */
  spi:{n:'Araignée géante',q:'q_spider',h:.9,hp:.9,dmg:.9,sp:2.6,rng:1.2,slow:1},
  rat:{n:'Rat des égouts',q:'q_rat',h:.6,hp:.45,dmg:.6,sp:3.4,rng:1,pack:1},
  sna:{n:'Serpent des cavernes',q:'q_snake',h:.55,hp:.8,dmg:.8,sp:2,rng:1.3,poi:1},
  fro:{n:'Crapaud venimeux',q:'q_frog',h:.8,hp:1.1,dmg:1,sp:1.6,rng:5,bolt:0x7cff5b,poi:1},
  lou:{n:'Loup des ombres',q:'q_wolf',h:1,hp:1,dmg:1.1,sp:3.6,rng:1.2,pack:1},
  rap:{n:'Raptor',q:'q_raptor',h:1.15,hp:1.3,dmg:1.25,sp:3.1,rng:1.3},
  gue:{n:'Guêpe royale',q:'q_wasp',h:.7,hp:.55,dmg:.8,sp:3,rng:4.5,bolt:0xffd23f,fly:1},
  tyr:{n:'Jeune tyran',q:'q_trex',h:1.5,hp:2.6,dmg:1.6,sp:1.7,rng:1.6},
  reine:{n:'Reine des araignées',q:'q_spider',h:2,hp:11,dmg:2,sp:1.9,rng:2,boss:1,slow:1,tint:[1.5,.55,.9]},
  crapo:{n:'Crapaud roi',q:'q_frog',h:2,hp:11,dmg:2,sp:1.3,rng:6,boss:1,bolt:0x7cff5b,poi:1,tint:[1.2,1.4,.6]},
  alpha:{n:'Grand Loup',q:'q_wolf',h:2.1,hp:10,dmg:2.1,sp:2.4,rng:2,boss:1,tint:[.7,.75,1.1]},
  drag:{n:'Dragon des cendres',q:'q_dragon',h:2.4,hp:12,dmg:2.1,sp:1.5,rng:6,boss:1,bolt:0xff6a2a,fly:1},
  tyran:{n:'Tyran des profondeurs',q:'q_trex',h:2.6,hp:13,dmg:2.3,sp:1.6,rng:2.2,boss:1,tint:[1.3,1,.7]}};
/* the minions a boss calls and the patrols: from the dungeon's own creatures */
const cdMi=(G,k)=>G.th.mi?G.th.mi[k%G.th.mi.length]:(k%2?'war':'mag');
const CDSP={rage:{n:'Rage',d:'Toute l\'équipe frappe ×2 (8 s)',team:1},hate:{n:'Hâte',d:'Toute l\'équipe court et frappe plus vite (8 s)',team:1},
  galva:{n:'Héros galvanisé',d:'Tu te soignes de 40 % et frappes ×2 (10 s)'},saut:{n:'Saut héroïque',d:'Bond en avant et gros coup à l\'arrivée'},
  renf:{n:'Renforts',d:'Deux chevaliers combattent avec toi (15 s)'},leurre:{n:'Leurre',d:'Les monstres proches visent le leurre (6 s)'},
  fleches:{n:'Pluie de flèches',d:'Dégâts sur tous les monstres autour de la cible'},perce:{n:'Tir perçant',d:'Énorme dégât sur le monstre le plus fort'},
  bouclier:{n:'Bouclier',d:'L\'équipe prend 2 fois moins de dégâts (10 s)',team:1},soin:{n:'Soin',d:'Soigne toute l\'équipe de 40 %',team:1},
  gel:{n:'Gel',d:'Les monstres proches sont gelés (4 s)'},bombe:{n:'Bombardement',d:'Grosse explosion autour de la cible'},
  belier:{n:'Bélier',d:'Repousse et blesse les monstres devant toi'},sort:{n:'Sort',d:'Ton sort de classe frappe tout autour de toi'},
  mythe:{n:'Pouvoir mythique',d:'L\'équipe frappe ×2 et se soigne de 50 %',team:1}};
const CD={st:'',lob:null,room:null,host:false,mem:[],id:'',seekT:0,annT:0,open:{},pend:null,L:0,inv:null};
let CG=null;
const cdId=()=>{try{return dMyId()}catch(e){return CD.id||(CD.id='g'+Math.random().toString(36).slice(2,12))}};
const cdName=()=>{try{return dMyName()}catch(e){return 'Lumi'}};
/* each level has a recommended power, like an item level: stronger heroes clear it faster, weaker ones struggle */
const cdRec=L=>Math.round(15+6*(L-1));
const cdLvP=P=>{let L=1;while(L<200&&cdRec(L+1)<=P)L++;return L};
const CDDIF=[{n:'Normal',hp:1,dmg:1,rw:1},{n:'Héroïque',hp:1.75,dmg:1.45,rw:1.6},{n:'Mythique',hp:2.8,dmg:1.9,rw:2.6,aff:1}];
/* ===== Mythique+ : weekly affixes, the same for every player ===== */
const CDAFF={explo:{n:'Explosif',ic:'💥',d:'les monstres tués explosent 1,5 s plus tard'},fort:{n:'Fortifié',ic:'🛡',d:'monstres normaux +40 % de PV'},corr:{n:'Corrompu',ic:'☠',d:'une potion sur deux au sol est corrompue (le Healer les purifie)'},
  sang:{n:'Sanguin',ic:'🩸',d:'les morts laissent une mare qui soigne les monstres : éloignez-les'},tyr:{n:'Tyrannique',ic:'👑',d:'boss +30 % de PV, frappe plus souvent'},necro:{n:'Nécrotique',ic:'🦴',d:'chaque coup reçu réduit tes soins reçus'},volc:{n:'Volcanique',ic:'🌋',d:'des zones de feu jaillissent sous vos pieds'}};
const cdWeek=()=>Math.floor((Date.now()/864e5+3)/7);
function cdAffixes(K){if(!K)return[];const w=cdWeek(),a=[['explo','fort','corr'][w%3]];if(K>=4)a.push(['sang','tyr','necro'][Math.floor(w/3)%3]);if(K>=7)a.push('volc');return a}
/* ===== roguelite economy: bone dust (permanent stats, adventure too), boss shards (talents), emblems (earned by idle play, they open the tiers) ===== */
function cdEco(){if(!S.cde||typeof S.cde!=='object')S.cde={};const E=S.cde;E.os=E.os||0;E.ecl=E.ecl||0;E.k=Math.max(1,E.k|0);E.f=E.f|0;E.v=E.v|0;if(!E.t)E.t={tank:0,heal:0,dps:0};return E}
function cdOsMul(){return 1+.04*((S&&S.cde&&S.cde.f)|0)}
function cdEmb(){const st=S.stats||{};return Math.floor((S.maxZone||0)/5)+Math.floor((st.bosses||0)/10)+(st.defwins||0)}
const CDEMB=[0,10,40];const cdKeyMax=()=>Math.max(1,1+Math.floor((cdEmb()-40)/5));const cdOsCost=l=>Math.round(30*1.35**l);const cdTalCost=i=>5*2**i;
const CDTAL={tank:[{n:'Coup de bouclier',d:'L\'attraction auto étourdit 0,5 s et donne +3 Ferveur'},{n:'Rempart',d:'Les alliés à moins de 5 m de toi prennent 15 % de dégâts en moins'},{n:'Riposte',d:'Chaque coup reçu renvoie 20 % des dégâts'},{n:'Phalange',d:'Pendant la Communion, alliés proches : −25 % de dégâts'}],
  heal:[{n:'Chaîne de lumière',d:'Le soin auto rebondit sur un allié de plus'},{n:'Égide',d:'Le soin auto protège la cible (−50 % de dégâts 1 s)'},{n:'Prière vive',d:'Le soin auto peut donner +2 Ferveur'},{n:'Purification',d:'Le soin auto efface les effets Nécrotique'}],
  dps:[{n:'Marque du chasseur',d:'La frappe auto marque : +10 % de dégâts de tous'},{n:'Exécution',d:'Sous 20 % de PV, la frappe auto frappe deux fois'},{n:'Coupe-sort',d:'La frappe auto interrompt une incantation (toutes les 20 s)'},{n:'Frénésie',d:'Chaque frappe auto accélère la suivante (+5 %, 5 fois)'}]};
const cdTal=(h,b,i)=>!!(h&&h.role===b&&h.tal&&(h.tal[b]|0)>i);
const cdBossN=G=>G.th.bn?G.th.bn:/glac/i.test(G.th.n)?'La Liche':/Forge/.test(G.th.n)?'Le Forgeron des os':'Le Roi d\'os';
function cdSayAll(G,t,c){cdSay(t,c);if(G.net)lvCast(G.net,'say',{t,c})}
function cdTeleAdd(G,o){const tl=Object.assign({id:G.tid++,t:0,k:0},o);G.tele.push(tl);cdTeleVis(G,tl);return tl}
const cdRecCls=(p,L)=>p>=cdRec(L)*1.15?'ok':p>=cdRec(L)*.85?'mid':'hard';
function cdGet(){const d=dayKey();if(!S.cdg)S.cdg={best:0,runs:0,day:d};if(S.cdg.day!==d){S.cdg.day=d;S.cdg.runs=0}return S.cdg}
const cdCls=()=>S.path[2]||'base';
const CDROLE={tank:{n:'Tank',ic:'🛡',d:'Attire les monstres et encaisse'},heal:{n:'Healer',ic:'✚',d:'Soigne le plus blessé'},dps:{n:'DPS',ic:'⚔',d:'Frappe plus fort'}};
const cdRoleDef=()=>({guerrier:'tank',base:'heal'})[cdCls()]||'dps';
const cdRoleMy=()=>CDROLE[S.cdRole]?S.cdRole:cdRoleDef();
function cdProf(){gearInit();const off=S.eqg.off&&OFFH.find(o=>o.k===S.eqg.off);return{id:cdId(),n:cdName(),f:curForm(),p:duelPow(),c:cdCls(),a:(S.eqg&&S.eqg.arm)||0,w:(WMOD[eqW().k]||[])[0]||'',oh:off?off.m:'',k:S.color,r:cdRoleMy(),t:Object.assign({},cdEco().t),ov:cdEco().v,of:cdEco().f,wk:eqW().k,pc:pcMine(),ph:+pcStat('hp').toFixed(3),pd:+pcStat('dmg').toFixed(3),ps:+pcStat('spd').toFixed(3),tr:cdTroN()}}
let CDWM=null;const cdWOk=n=>{if(!CDWM)CDWM=new Set(Object.values(WMOD).map(v=>v[0]).concat(OFFH.map(o=>o.m)));return typeof n==='string'&&CDWM.has(n)?n:''};
function cdOkProf(o){if(!o||typeof o!=='object'||typeof o.id!=='string'||!FORMS[o.f])return null;return{id:o.id.slice(0,40),n:String(o.n||'Joueur').replace(/[<>&"]/g,'').slice(0,16),f:o.f,p:Math.max(1,Math.min(9999,+o.p||10)),c:DCLS[o.c]?o.c:'base',a:Math.max(0,Math.min(20,o.a|0)),w:cdWOk(o.w),oh:cdWOk(o.oh),k:COLORS[o.k]?o.k:'',r:CDROLE[o.r]?o.r:'dps',t:(()=>{const t=o.t||{},c=v=>Math.max(0,Math.min(4,v|0));return{tank:c(t.tank),heal:c(t.heal),dps:c(t.dps)}})(),ov:Math.max(0,Math.min(300,o.ov|0)),of:Math.max(0,Math.min(300,o.of|0)),wk:typeof o.wk==='string'&&WMOD[o.wk]?o.wk:'',pc:(()=>{const r={},p=o.pc||{};for(const s of 'hcg')if(typeof p[s]==='string'&&pcIt(s,p[s]))r[s]=p[s];return r})(),ph:Math.max(0,Math.min(.6,+o.ph||0)),pd:Math.max(0,Math.min(.5,+o.pd||0)),ps:Math.max(0,Math.min(.25,+o.ps||0)),tr:Math.max(0,Math.min(60,o.tr|0))}}
/* ===== lobby: solo, create a group, join an open group, invite friends ===== */
const cdMaxL=()=>Math.max(cdGet().best+1,cdLvP(duelPow()));
function cdMenu(){if(CG)return;try{dvListen()}catch(e){}cdListen();const g=cdGet(),P=duelPow();const L=Math.max(1,Math.min(cdMaxL(),CD.L||cdLvP(P)));CD.L=L;CD.D=CD.D||0;if(cdEmb()<CDEMB[CD.D])CD.D=0;const Eco=cdEco();CD.K=CD.D===2?Math.min(Eco.k,cdKeyMax()):0;
  const open=Object.values(CD.open).filter(o=>Date.now()-o.t<6000);
  showModal(`<h2>Donjon en groupe</h2><p class="note cdintro">Avance salle après salle jusqu'au Roi d'os. Seul ou jusqu'à 4 joueurs en direct : plus vous êtes, plus le donjon est facile.</p>
  <div class="cdlv"><button class="vb2" data-cdl="-1">−</button><span>Niveau <b>${L}</b><small>Record : ${g.best||0}</small></span><button class="vb2" data-cdl="1" ${L>=cdMaxL()?'disabled':''}>+</button></div>
  <div class="cddif">${CDDIF.map((d,i)=>`<button class="${i===CD.D?'on':''}" data-cdd="${i}" ${cdEmb()<CDEMB[i]?'disabled':''}><b>${d.n}${i===2?'+':''}</b><small>${cdEmb()<CDEMB[i]?'🎖 '+CDEMB[i]+' emblèmes':['boss à 1 phase','boss à 2 phases','3 phases · affixes'][i]}</small></button>`).join('')}</div>
  <p class="cdrec ${cdRecCls(P,L)}">Puissance conseillée <b>${cdRec(L)}</b> · la tienne <b>${P}</b>${cdRecCls(P,L)==='hard'?' · trop difficile seul : joue en groupe !':cdRecCls(P,L)==='ok'?' · tu es prêt':''}</p><p class="note cdchr">Chrono à battre : <b>${cdTime(L)}</b> → coffre bonus.</p>
  ${CD.K?`<div class="cdaff"><b>Clé Mythique +${CD.K}</b> ${cdAffixes(CD.K).map(k=>`<span>${CDAFF[k].ic} ${CDAFF[k].n}</span>`).join('')}<small>${cdAffixes(CD.K).map(k=>`<b>${CDAFF[k].n}</b> : ${CDAFF[k].d}`).join(' · ')}</small><small>Réussite : chrono battu et moins de 5 morts → clé +1 (+2 avec 30 % d'avance) et éclats ×2. Sinon clé −1.${Eco.k>CD.K?` Clé limitée à +${CD.K} par tes emblèmes.`:''}</small></div>`:''}
  <div class="cdeco"><span>🦴 ${fmt(Eco.os)}</span><span>💠 ${Eco.ecl}</span><span>🎖 ${cdEmb()}</span><button class="vb2" data-cdtal>Talents</button></div>
  <div class="cdroles">${Object.entries(CDROLE).map(([k,r])=>`<button class="${k===cdRoleMy()?'on':''}" data-cdrole="${k}"><b>${r.ic} ${r.n}</b><small>${r.d}</small></button>`).join('')}</div>
  <div class="cdbtns"><button class="big" data-cdsolo>Jouer seul</button><div class="vbtns"><button class="vb2" data-cdnew>Créer un groupe</button><button class="vb2" data-close>Fermer</button></div></div>
  <h4 style="margin:10px 0 4px">Groupes ouverts</h4><div id="cdopen">${cdOpenHtml(open)}</div>
  <details class="dvhow"><summary>Comment jouer ?</summary><div class="dvrules"><div><i>🕹️</i><span><b>Déplace-toi</b> avec le joystick (ou les flèches / ZQSD sur ordinateur, modifiables dans Réglages → Touches du clavier).</span></div><div><i>⚔️</i><span>Ton héros frappe tout seul ; <b>tape « Frapper »</b> pour des coups en plus.</span></div><div><i>🃏</i><span>Tes <b>cartes du deck</b> sont tes sorts, elles coûtent de l'énergie ⚡.</span></div><div><i>💠</i><span><b>Paliers</b> : Héroïque et Mythique ont des boss à phases (bouclier et gardes, runes vertes où se placer, enclume à éloigner du groupe). Mythique+ ajoute les affixes de la semaine.</span></div><div><i>✦</i><span><b>Ferveur</b> : frappe en rythme, interromps les incantations, esquive les zones rouges (bouton 💨 pour une roulade), relève tes alliés. Elle renforce les rôles automatiques ; à 100, lance la <b>Communion</b>.</span></div><div><i>🧪</i><span><b>Potions</b> : bouton rouge (touche E). Les monstres en lâchent, les coffres en donnent.</span></div><div><i>❤️</i><span>À terre ? Un coéquipier près de toi te relève. Seul, tu te relèves une fois.</span></div></div></details>`);sfx('ui')}
const cdTimeS=L=>150+4*Math.min(10,L);const cdTime=L=>{const s=cdTimeS(L);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function cdOpenHtml(open){return open.length?open.map(o=>`<div class="drow"><span><b>${esc(o.n)}</b> · niveau ${o.L} · ${o.c}/${CDMAX}</span><button class="vb2" data-cdjoin="${esc(o.room)}">Rejoindre</button></div>`).join(''):'<p class="note">Aucun groupe ouvert pour l\'instant. Crée le tien : les joueurs connectés le verront.</p>'}
function cdListen(){if(CD.lob||typeof WebSocket==='undefined'||!navigator.onLine)return;CD.lob=lvJoin('dgl',(ev,p)=>{if(ev!=='open'||!p||typeof p.room!=='string'||!/^cg[a-z0-9]{4,20}$/.test(p.room))return;
  if(p.id===cdId())return;CD.open[p.room]={room:p.room,n:String(p.n||'Joueur').replace(/[<>&"]/g,'').slice(0,16),L:Math.max(1,p.L|0),c:Math.max(1,Math.min(CDMAX,p.c|0)),t:Date.now()};
  const el=$('cdopen');if(el&&!CD.st)el.innerHTML=cdOpenHtml(Object.values(CD.open).filter(o=>Date.now()-o.t<6000))})}
function cdLobbyUI(){const host=CD.host,m=CD.mem;
  const avg=Math.round(m.reduce((a,x)=>a+x.p,0)/Math.max(1,m.length));
  showModal(`<h2>Groupe · niveau ${CD.L} · ${CDDIF[CD.D||0].n}</h2><p class="cdrec ${cdRecCls(avg*(1+.25*(m.length-1)),CD.L)}">Puissance conseillée <b>${cdRec(CD.L)}</b> · moyenne du groupe <b>${avg}</b></p><div class="cdmem">${m.map(x=>`<div><b>${esc(x.n)}</b><small>${DCLS[x.c]?DCLS[x.c].n:''} · puissance ${x.p}${x.id===cdId()?' · toi':''}</small></div>`).join('')}${Array.from({length:CDMAX-m.length},()=>'<div class="free">Place libre</div>').join('')}</div>
  <p class="note">${host?'Les joueurs connectés voient ton groupe. Tu peux aussi inviter des amis.':'En attente du chef du groupe…'}</p>
  ${host?`<button class="big" data-cdgo>Lancer le donjon (${m.length} joueur${m.length>1?'s':''})</button>${cdFriendsHtml()}`:''}<button class="vb2" data-cdquit>Quitter le groupe</button>`)}
/* invite list: every player of the game (friends first, then those online), with a search box */
function cdFriendsHtml(){if(!S.acct)return '<p class="note">Crée ton compte en ligne (onglet Village → Amis) pour inviter des joueurs.</p>';
  try{if(!ONL.players&&!ONL.busy)onlRefresh().then(()=>{if(CD.st==='lobby'&&CD.host)cdLobbyUI()})}catch(e){}
  const fr=new Set(frGet()),now=Date.now(),on=p=>now-Date.parse(p.updated_at||0)<6e5,inG=new Set(CD.mem.map(m=>m.id));
  const L=(ONL.players||[]).filter(p=>p.id!==S.acct.id).map(p=>({id:p.id,n:p.name||'?',f:fr.has(p.id),o:on(p)})).sort((a,b)=>(b.f-a.f)||(b.o-a.o)||a.n.localeCompare(b.n));
  if(!L.length)return `<p class="note">${ONL.players===null?'Chargement des joueurs…':'Aucun autre joueur pour l\'instant.'}</p>`;
  return `<h4 class="cdinvh">Inviter des joueurs</h4><input id="cdsearch" class="cdsearch" placeholder="Rechercher un joueur…" autocomplete="off"><div class="dvfr cdinv">${L.map(p=>`<div class="drow" data-cdn="${esc(p.n.toLowerCase())}"><span>${p.o?'<i class="ondot" title="en ligne"></i>':''}${esc(p.n)}${p.f?' <small class="cdf">ami</small>':''}</span><button class="vb2" data-cdinv="${esc(p.id)}" ${inG.has(p.id)?'disabled':''}>${inG.has(p.id)?'Dans le groupe':'Inviter'}</button></div>`).join('')}</div>`}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='cdsearch'){const q=e.target.value.trim().toLowerCase();document.querySelectorAll('.cdinv [data-cdn]').forEach(r=>r.hidden=!!q&&!r.dataset.cdn.includes(q))}});
function cdCreate(){if(!navigator.onLine||typeof WebSocket==='undefined'){toast('Il faut une connexion internet pour jouer en groupe','');return}
  if(!CD.L)CD.L=Math.max(1,Math.min(cdMaxL(),cdLvP(duelPow())));CD.D=CD.D||0;
  cdLeave();CD.host=true;CD.st='lobby';CD.mem=[cdProf()];const room='cg'+Math.random().toString(36).slice(2,10);CD.room=lvJoin(room,cdMsg);CD.rid=room;cdListen();
  clearInterval(CD.annT);CD.annT=setInterval(()=>{if(CD.st!=='lobby'||!CD.host){clearInterval(CD.annT);return}lvCast(CD.lob,'open',{room,id:cdId(),n:cdName(),L:CD.L,c:CD.mem.length});lvCast(CD.room,'ros',{m:CD.mem,L:CD.L,D:CD.D||0});
    const now=Date.now();CD.mem=CD.mem.filter(x=>x.id===cdId()||now-(x.t||now)<8000)},1500);cdLobbyUI()}
function cdJoin(room){if(!/^cg[a-z0-9]{4,20}$/.test(room))return;cdLeave();CD.host=false;CD.st='lobby';CD.rid=room;CD.room=lvJoin(room,cdMsg);CD.mem=[];CD.jt=Date.now();
  clearInterval(CD.annT);CD.annT=setInterval(()=>{if(CD.st!=='lobby'||CD.host){clearInterval(CD.annT);return}lvCast(CD.room,'join',cdProf());
    if(Date.now()-(CD.rt||CD.jt)>9000){cdLeave();showModal('<h2>Donjon en groupe</h2><p>Le groupe n\'existe plus.</p><button class="big" data-close>D\'accord</button>')}},1200);
  lvCast(CD.room,'join',cdProf());showModal('<h2>Donjon en groupe</h2><p>Connexion au groupe…</p><div class="dvspin"></div><button class="vb2" data-cdquit>Annuler</button>')}
function cdLeave(){clearInterval(CD.annT);if(CD.room){if(!CG)lvCast(CD.room,'bye',{id:cdId()});const t=CD.room;setTimeout(()=>lvLeave(t),600)}CD.room=null;CD.st='';CD.host=false;CD.mem=[]}
function cdInvite(fid){if(!CD.host||!CD.rid)return;const t=lvJoin(fid,()=>{});lvCast(t,'dgi',{id:cdId(),n:cdName(),room:CD.rid,L:CD.L});setTimeout(()=>lvLeave(t),4000);toast('Invitation envoyée','');const bt=document.querySelector(`[data-cdinv="${fid}"]`);if(bt){bt.textContent='Invité ✓';bt.disabled=true}}
function cdInvited(p){if(!p||typeof p.room!=='string'||!/^cg[a-z0-9]{4,20}$/.test(p.room)||CG||CD.st||playBusy())return;CD.pend={room:p.room,t:Date.now()};sfx('boss');vib([40,30,40]);
  showModal(`<h2>Donjon en groupe</h2><p><b>${String(p.n||'Un ami').replace(/[<>&"]/g,'').slice(0,16)}</b> t'invite dans un donjon de niveau ${Math.max(1,p.L|0)}.</p><div class="vbtns"><button class="big" data-cdacc>Rejoindre</button><button class="vb2" data-close>Plus tard</button></div>`)}
/* messages of the group room */
function cdMsg(ev,p){if(!p||typeof p!=='object')return;
  if(CD.st==='lobby'){
    if(ev==='join'&&CD.host){const o=cdOkProf(p);if(!o)return;const e=CD.mem.find(x=>x.id===o.id);if(e){e.t=Date.now();return}if(CD.mem.length>=CDMAX)return;o.t=Date.now();CD.mem.push(o);sfx('claim');cdLobbyUI();lvCast(CD.room,'ros',{m:CD.mem,L:CD.L,D:CD.D||0});return}
    if(ev==='bye'&&CD.host){CD.mem=CD.mem.filter(x=>x.id!==p.id);cdLobbyUI();return}
    if(ev==='ros'&&!CD.host&&Array.isArray(p.m)){CD.rt=Date.now();const m=p.m.map(cdOkProf).filter(Boolean).slice(0,CDMAX);if(!m.some(x=>x.id===cdId()))return;const ch=JSON.stringify(m.map(x=>x.id))!==JSON.stringify(CD.mem.map(x=>x.id));CD.mem=m;CD.L=Math.max(1,p.L|0);const dch=CD.D!==(p.D|0);CD.D=Math.max(0,Math.min(2,p.D|0));CD.K=Math.max(0,Math.min(60,p.K|0));if(ch||dch)cdLobbyUI();return}
    if(ev==='go'&&!CD.host&&Array.isArray(p.m)){const m=p.m.map(cdOkProf).filter(Boolean);if(!m.some(x=>x.id===cdId()))return;CD.mem=m;CD.L=Math.max(1,p.L|0);CD.D=Math.max(0,Math.min(2,p.D|0));CD.K=Math.max(0,Math.min(60,p.K|0));cdStart(m,CD.L,+p.th|0,CD.room,p.host,p.sd>>>0);return}
    return}
  if(!CG||CG.net!==CD.room||CG.over)return;const G=CG;
  if(ev==='p'){const h=G.heroes[p.id];if(!h||p.id===cdId())return;if(p.n!=null){if((p.n|0)<=(h.pn||0)&&(h.pn||0)-(p.n|0)<1e6)return;h.pn=p.n|0}h.seen=Date.now();h.rt=performance.now();h.gal=Array.isArray(p.al)?p.al.slice(0,6).filter(Array.isArray):[];h.vx=Math.max(-12,Math.min(12,+p.vx||0));h.vz=Math.max(-12,Math.min(12,+p.vz||0));h.tx=+p.x||0;h.tz=+p.z||0;h.ry=+p.r||0;h.hpF=Math.max(0,Math.min(1,+p.h||0));h.down=!!p.dn;h.mv=!!p.mv;if(p.a)h.atkT=.35;h.bf=p.b|0;return}
  if(ev==='s'&&!G.host){G.seenH=Date.now();cdApplySnap(G,p);return}
  if(ev==='hit'&&p.to===cdId()){cdHurt(+p.d||0,p.m,p.k);return}
  if(ev==='dmg'&&G.host&&Array.isArray(p.l)){for(const [id,d] of p.l.slice(0,40)){const v=Math.min(+d||0,1e15);G.rxd=(G.rxd||0)+v;cdDmgMon(G,id|0,v,p.id)}return}
  if(ev==='cast'&&G.host){cdCastHost(G,String(p.k||''),+p.x||0,+p.z||0,p.id,+p.r||0,+p.rad||0,p.mid|0,+p.t||0);return}
  if(ev==='fx'){cdTeamFx(String(p.k||''),p.id);return}
  if(ev==='fv'){cdFv(Math.max(0,Math.min(20,+p.a||0)),'',1);return}
  if(ev==='com'){cdCommunion(1);return}
  if(ev==='ping'){cdPing(G,p.i|0,String(p.n||'').slice(0,20));return}
  if(ev==='sec'){cdSecOpen(G,p.i|0,0);return}
  if(ev==='say'){cdSay(String(p.t||'').slice(0,90),p.c==='good'?'good':'bad');return}
  if(ev==='intr'){cdIntr(String(p.n||'').slice(0,16));return}
  if(ev==='heal'&&p.to===cdId()){const h=cdMine(G);if(h&&!h.down){if(p.eg)G.buf.shd=Math.max(G.buf.shd,1.2);if(p.pu)G.nec=0;const v=h.max*Math.min(.25,+p.f||0)*(1-(G.nec||0));h.hp=Math.min(h.max,h.hp+v);cdPop(h.x,h.z,'+'+fmt(Math.round(v)),'heal');cdVfx('heal',h.x,h.z)}return}
  if(ev==='vfx'){cdVfx(String(p.k||''),+p.x||0,+p.z||0,+p.x2,+p.z2,p.c);return}
  if(ev==='end'&&!G.host){cdEnd(!!p.win,p.win?'':'Toute l\'équipe est tombée…');return}
  if(ev==='bye'){const h=G.heroes[p.id];if(h&&p.id!==cdId()){cdDropHero(G,p.id);if(p.id===G.hostId&&!G.host)cdEnd(false,'Le chef du groupe est parti.')}}}
/* ===== the dungeon map: a winding main path to the boss, with side rooms holding a chest and an elite ===== */
const CDSP_=18,cdRX=r=>r.gx*CDSP_,cdRZ=r=>-r.gz*CDSP_;
function cdGen(seed){const r=rng(seed||1),rooms=[{gx:0,gz:0,t:'start',d:0}],edges=[],at=(x,z)=>rooms.findIndex(o=>o.gx===x&&o.gz===z);
  let cur=0;const main=[0],N=5+Math.floor(r()*2);let last=null;
  for(let k=0;k<N;k++){const c=rooms[cur];let opts=[[0,1],[0,1],[1,0],[-1,0]].filter(([dx,dz])=>at(c.gx+dx,c.gz+dz)<0&&!(last&&dx&&last[0]===-dx));
    if(!opts.length)opts=[[0,1]];const [dx,dz]=opts[Math.floor(r()*opts.length)];last=[dx,dz];
    rooms.push({gx:c.gx+dx,gz:c.gz+dz,t:k===N-1?'boss':'fight',d:k+1});edges.push([cur,rooms.length-1]);cur=rooms.length-1;main.push(cur)}
  for(let tries=0,s=0;tries<40&&s<3;tries++){const mi=main[1+Math.floor(r()*(main.length-2))],c=rooms[mi],[dx,dz]=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(r()*4)];
    if(at(c.gx+dx,c.gz+dz)>=0)continue;rooms.push({gx:c.gx+dx,gz:c.gz+dz,t:'side',d:c.d});edges.push([mi,rooms.length-1]);s++}
  /* 1.38: secret rooms behind a cracked wall, next to a fight room (one, two in a long dungeon) */
  for(let tries=0,s=0;tries<40&&s<(N>5?2:1);tries++){const mi=main[1+Math.floor(r()*(main.length-2))],c=rooms[mi],[dx,dz]=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(r()*4)];
    if(at(c.gx+dx,c.gz+dz)>=0)continue;rooms.push({gx:c.gx+dx,gz:c.gz+dz,t:'secret',d:c.d});edges.push([mi,rooms.length-1,1]);s++}
  const E=edges.map(([a,b,s])=>{const A=rooms[a],B=rooms[b],ns=A.gx===B.gx;return{a,b,ns,sec:s?1:0,x:(cdRX(A)+cdRX(B))/2,z:(cdRZ(A)+cdRZ(B))/2}});
  return{rooms,edges:E}}
const cdOpen=(G,e)=>e.sec?!!(G.sec&&G.sec[e.b]):!!(G.clr[e.a]||G.clr[e.b]);
function cdRoomAt(G,x,z,m){m=m||5.5;for(let i=0;i<G.map.rooms.length;i++){const o=G.map.rooms[i],cx=cdRX(o),cz=cdRZ(o);if(Math.abs(x-cx)<m&&Math.abs(z-cz)<m)return i}return -1}
/* objects in the rooms (columns, barrels, tables...) are solid: nobody walks through them */
function cdHit(x,z,G){const L=G.obs;if(!L)return false;for(let i=0;i<L.length;i++){const o=L[i],dx=x-o[0],dz=z-o[1];if(dx*dx+dz*dz<o[2]*o[2])return true}return false}
function cdWalk(x,z,G,ig){if(!ig&&cdHit(x,z,G))return false;if(cdRoomAt(G,x,z)>=0)return true;for(const e of G.map.edges){if(!cdOpen(G,e))continue;
  if(e.ns?(Math.abs(x-e.x)<1.5&&Math.abs(z-e.z)<6.8):(Math.abs(z-e.z)<1.5&&Math.abs(x-e.x)<6.8))return true}return false}
/* ===== class spells (cooldowns), next to the deck cards (energy) ===== */
const CDCL={guerrier:[{k:'charge',n:'Charge',cd:8,ic:'➶',d:'Fonce sur un ennemi et l\'étourdit'},{k:'tourb',n:'Tourbillon',cd:9,ic:'🌀',d:'Frappe tout autour de toi'},{k:'cri',n:'Cri de guerre',cd:22,ic:'📯',d:'L\'équipe frappe +40 % (10 s)'}],
  mage:[{k:'feu',n:'Boule de feu',cd:4,ic:'🔥',d:'Gros dégât et brûlure'},{k:'nova',n:'Nova de givre',cd:12,ic:'❄',d:'Gèle les ennemis autour de toi'},{k:'meteor',n:'Météores',cd:18,ic:'☄',d:'Trois météores sur la cible'}],
  rodeur:[{k:'multi',n:'Tir multiple',cd:5,ic:'➹',d:'Touche 3 ennemis'},{k:'piege',n:'Piège de glace',cd:13,ic:'⛓',d:'Immobilise les ennemis sur la cible'},{k:'volee',n:'Volée',cd:16,ic:'🏹',d:'Pluie de flèches sur la zone'}],
  base:[{k:'frappe',n:'Frappe héroïque',cd:5,ic:'⚔',d:'Un coup très puissant'},{k:'egide',n:'Égide',cd:16,ic:'🛡',d:'Absorbe les dégâts (6 s)'},{k:'lumiere',n:'Lumière',cd:22,ic:'✚',d:'Soigne l\'équipe de 25 %'}]};
const CDSP2={cri:{n:'Cri de guerre'},lumiere:{n:'Lumière'}};
/* ===== horror ambience made live (no recording): deep drone, cold wind, creaks, distant whispers and thuds, a heartbeat when health is low ===== */
const CDA={on:false};
function cdHorror(on){if(!on){clearTimeout(CDA.t);if(CDA.nodes)for(const n of CDA.nodes)try{n.stop()}catch(e){}if(CDA.out&&ac)try{CDA.out.gain.setTargetAtTime(0,ac.currentTime,.3);const o=CDA.out;setTimeout(()=>{try{o.disconnect()}catch(e){}},1500)}catch(e){}CDA.nodes=null;CDA.on=false;CDA.boss=0;return}
  const a=audio();if(!a||CDA.on||!S.opt.sfx)return;CDA.on=true;amb(false);
  const out=a.createGain();out.gain.value=0;out.gain.setTargetAtTime(1,a.currentTime,1.5);out.connect(musG);CDA.out=out;const N=[];
  const drone=(f,t,v)=>{const o=a.createOscillator();o.type=t;o.frequency.value=f;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;const g=a.createGain();g.gain.value=v;o.connect(lp);lp.connect(g);g.connect(out);o.start();N.push(o);return g};
  drone(43.65,'sawtooth',.07);drone(44.2,'sawtooth',.07);drone(65.4,'sine',.14);
  const nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;CDA.nb=nb;
  const ns=a.createBufferSource();ns.buffer=nb;ns.loop=true;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=.9;const wg=a.createGain();wg.gain.value=.05;ns.connect(bp);bp.connect(wg);wg.connect(out);ns.start();N.push(ns);
  const lfo=(f,amt,par)=>{const o=a.createOscillator();o.frequency.value=f;const g=a.createGain();g.gain.value=amt;o.connect(g);g.connect(par);o.start();N.push(o)};lfo(.07,260,bp.frequency);lfo(.11,.035,wg.gain);
  const ir=a.createBuffer(2,a.sampleRate*2.6,a.sampleRate);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,2.4)}
  const cv=a.createConvolver();cv.buffer=ir;cv.connect(out);CDA.rv=cv;CDA.nodes=N;
  const shot=()=>{if(!CDA.on)return;const t=a.currentTime,r=Math.random();
    if(r<.38){const o=a.createOscillator(),f0=pick([311,370,415,466,554]);o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.7,t+3);const v=a.createOscillator();v.frequency.value=5.5;const vg=a.createGain();vg.gain.value=7;v.connect(vg);vg.connect(o.frequency);
      const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.9);g.gain.linearRampToValueAtTime(0,t+3);o.connect(g);g.connect(cv);o.start(t);v.start(t);o.stop(t+3.1);v.stop(t+3.1)}
    else if(r<.72){const sN=a.createBufferSource();sN.buffer=nb;const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=14;f.frequency.setValueAtTime(240,t);f.frequency.linearRampToValueAtTime(110,t+1);const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+.12);g.gain.linearRampToValueAtTime(0,t+1);sN.connect(f);f.connect(g);g.connect(cv);sN.start(t,Math.random());sN.stop(t+1.1)}
    else{const o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(32,t+1.3);const g=a.createGain();g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+1.4);o.connect(g);g.connect(cv);o.start(t);o.stop(t+1.5)}
    CDA.t=setTimeout(shot,4000+Math.random()*7000)};CDA.t=setTimeout(shot,2500)}
/* the boss room: a dissonant note joins the drone */
function cdHorrorBoss(){if(!CDA.on||CDA.boss||!ac)return;CDA.boss=1;const a=ac,o=a.createOscillator();o.type='sawtooth';o.frequency.value=46.25;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=220;const g=a.createGain();g.gain.value=0;g.gain.setTargetAtTime(.09,a.currentTime,2);o.connect(lp);lp.connect(g);g.connect(CDA.out);o.start();CDA.nodes.push(o)}
function cdBeat(){const a=ac;if(!a||!CDA.on)return;const t=a.currentTime;for(const [dt,v] of [[0,.55],[.22,.38]]){const o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(62,t+dt);o.frequency.exponentialRampToValueAtTime(38,t+dt+.18);const g=a.createGain();g.gain.setValueAtTime(v,t+dt);g.gain.exponentialRampToValueAtTime(.001,t+dt+.26);o.connect(g);g.connect(CDA.out);o.start(t+dt);o.stop(t+dt+.3)}}
/* ===== the game ===== */
function cdStart(mem,L,th,net,hostId,seed){if(CG)return;if(DU||playBusy()){toast('Termine d\'abord ta partie','');return}
  try{if($('vill').classList.contains('on'))closeVillage()}catch(e){}
  $('modal').classList.remove('on');clearInterval(CD.annT);CD.st='game';
  const host=!net||CD.host,n=mem.length,avg=mem.reduce((a,m)=>a+m.p,0)/n,sd=seed||(Math.random()*1e9>>>0);
  const G=CG={dif:CDDIF[CD.D||0],net:net||null,host,hostId:hostId||(host?cdId():''),L,th:CDTH[th%CDTH.length],thi:th,n,avg,mem,map:cdGen(sd),sd,heroes:{},mon:[],mid:1,clr:{0:1},spawned:{0:1},seen:{0:1},tele:[],tid:1,t:0,over:false,
    e:4,em:10,deck:[],buf:{dmg:0,spd:0,shd:0,cri:0,ab:0},abT:0,dq:[],dqT:0,pT:0,sT:0,joy:null,keys:{},tapCd:0,revT:0,selfRev:1,downT:0,fx:[],pops:[],allies:[],decoy:null,kills:0,cast:{},ccd:[0,0,0],dots:[],chest:{},loot:0,coins:[],pot:3,potCd:0,hot:0,orbs:[],fv:0,roleT:1.5};
  G.K=CD.D===2?Math.max(1,CD.K||1):0;G.af=new Set(cdAffixes(G.K));G.km=G.K?1.1**(G.K-1):1;G.deaths=0;G.nec=0;G.runeDone={};
  G.cls=CDCL[cdCls()]||CDCL.base;
  G.deck=cdeckGet().map(id=>({id,k:cdEff(CBYID[id])})).filter(c=>CDSP[c.k]);if(!G.deck.length)G.deck=[{id:'',k:'rage'},{id:'',k:'soin'},{id:'',k:'bombe'}];
  for(const [i,m] of mem.entries()){const me=m.id===cdId(),pw=m.p,x0=(i-(n-1)/2)*1.4,z0=2.5;G.heroes[m.id]={id:m.id,n:m.n,f:m.f,c:m.c,w:cdWOk(m.w),oh:cdWOk(m.oh),k:m.k,a:m.a|0,wk:m.wk||'',pc:m.pc||{},ps:+m.ps||0,role:CDROLE[m.r]?m.r:'dps',tal:m.t||{},me,x:x0,z:z0,tx:x0,tz:z0,ry:Math.PI,hpF:1,
    max:Math.round(400*(1+pw/40)*(1+.1*m.a)*(m.c==='guerrier'?1.3:1)*(1+.05*(m.ov|0))*(1+(+m.ph||0))*(1+.015*(m.tr|0))),dmg:10*(1+pw/25)*(1+.04*(m.of|0))*(1+(+m.pd||0))*(1+.015*(m.tr|0)),rng:m.c==='mage'?6:m.c==='rodeur'?7:1.6,atkCd:0,down:false,seen:Date.now(),vis:null}}
  const me=G.heroes[cdId()];me.hp=me.max;
  cdBuildUI(G);cdBuild(G).then(()=>{if(CG!==G)return;G.last=performance.now();requestAnimationFrame(cdLoop);cdHorror(true);sfx('boss');cdSay(G.th.n,'')}).catch(e=>{console.error(e);cdEnd(false,'Le donjon n\'a pas pu se charger.')})}
function cdBuildUI(G){const d=document.createElement('div');d.id='cdg';const pc=matchMedia('(pointer:fine)').matches;if(!pc)d.className='dkm';
  d.innerHTML=`<div id="cdcv"></div><div id="cdbars"></div><div id="cdfx"></div>
  <div class="cdtop"><div id="cdteam"></div><div class="cdmid"><div id="cdroom">${G.th.n}</div><div id="cdtime"></div></div><div class="cdtr"><button id="cdx" aria-label="Quitter">✕</button><div id="cdmap"></div></div></div>
  <div id="cdmsg"></div><div id="cdjoy"><i></i></div>
  <div id="cdfv"><i></i><span>Ferveur 0</span></div><button id="cdcom">✦ Communion ✦</button>
  <div class="cdbot"><button id="cddk" aria-label="Cartes du deck">🃏<b></b></button><div id="cdcards">${G.deck.map((c,j)=>`<button class="cdc" data-cdc="${j}"><b>${CDSP[c.k].n}</b><small>⚡${CEF[c.k]?CEF[c.k].c:3}</small>${pc?`<kbd>${j+4}</kbd>`:''}</button>`).join('')}</div>
  <div class="cdnrg"><i id="cdnrg"></i><span id="cdnrgt">⚡ 4</span></div></div>
  <div class="cdact">${G.cls.map((s,j)=>`<button class="cds cds${j}" data-cds="${j}" style="--p:0"><em>${s.ic}</em><small>${s.n}</small>${pc?`<kbd>${j+1}</kbd>`:''}</button>`).join('')}<button id="cdhit">Frapper${pc?'<kbd>espace</kbd>':''}</button><button id="cddash" style="--p:0" aria-label="Roulade"><em>💨</em>${pc?'<kbd>Maj</kbd>':''}</button></div>
  <button id="cdpot" style="--p:0"><em>🧪</em><b id="cdpotn">3</b>${pc?'<kbd>E</kbd>':''}</button>`;
  document.getElementById('app').appendChild(d)}
/* ===== 3D: instanced dungeon pieces, warm torches, dust in the air ===== */
let cdGlowT=null;
function cdGlow(T){if(cdGlowT)return cdGlowT;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);cdGlowT=new T.CanvasTexture(c);return cdGlowT}
async function cdBuild(G){await three();const T=G3.T;const host=$('cdcv'),lite=!!S.opt.lite;
  const R=new T.WebGLRenderer({antialias:!lite,powerPreference:'high-performance'});const prMax=lite?1:Math.min(gdpr(),matchMedia('(pointer:coarse)').matches?1.5:2);R.setPixelRatio(prMax);G.q={ema:1/60,lo:0,hi:0,pr:prMax,prMax,lite:lite?1:0};R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=!lite;R.shadowMap.type=T.PCFSoftShadowMap;
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.82;setTimeout(()=>gpuSoft(R),1500);
  host.appendChild(R.domElement);const sc=new T.Scene(),bg=new T.Color(G.th.bg);sc.background=bg;sc.fog=new T.FogExp2(bg,.045);
  sc.add(new T.HemisphereLight(0x7880c0,0x140c06,.3));const sun=new T.DirectionalLight(0xa8b4ff,.32);sun.position.set(4,12,6);sun.castShadow=!lite;sun.shadow.mapSize.set(1024,1024);
  const sh=sun.shadow.camera;sh.left=-12;sh.right=12;sh.top=12;sh.bottom=-12;sh.near=1;sh.far=40;sc.add(sun);sc.add(sun.target);
  const cam=new T.PerspectiveCamera(48,1,.1,90);G.r={T,R,sc,cam,sun,torch:[],tpos:[],glow:cdGlow(T),lite};
  const inst=async(name,list,cast,s2)=>{if(!list.length)return;const m=await model(name);m.scale.setScalar(CDSC*(s2||1));m.updateMatrixWorld(true);const ms=[];m.traverse(o=>{if(o.isMesh)ms.push(o)});
    const tmp=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1);for(const o of ms){const im=new T.InstancedMesh(o.geometry,o.material,list.length);im.castShadow=!!cast&&!lite;im.receiveShadow=true;
      list.forEach(([x,z,ry,y],k)=>{tmp.compose(new T.Vector3(x,y||0,z),q.setFromAxisAngle(up,ry||0),one);im.setMatrixAt(k,tmp.clone().multiply(o.matrixWorld))});im.instanceMatrix.needsUpdate=true;sc.add(im)}};
  const M=G.map,fl=[],wa=[],ar=[],co=[],to=[],props=[],rn=rng(G.sd+7);
  const sides=[[0,-1,'n'],[0,1,'s'],[1,0,'e'],[-1,0,'w']];
  M.rooms.forEach((o,i)=>{const cx=cdRX(o),cz=cdRZ(o);for(let x=-5;x<=5;x+=2)for(let z=-5;z<=5;z+=2)fl.push([cx+x,cz+z,Math.floor(rn()*4)*Math.PI/2]);
    for(const [sx,sz] of sides){const door=M.edges.some(e=>(e.a===i||e.b===i)&&Math.abs(e.x-(cx+sx*9))<.1&&Math.abs(e.z-(cz+sz*9))<.1);
      for(const t of [-5,-3,-1,1,3,5]){if(door&&Math.abs(t)<2)continue;const wx=sx?cx+sx*6.2:cx+t,wz=sz?cz+sz*6.2:cz+t,ry=sx?Math.PI/2:0;(door&&Math.abs(t)===3?ar:wa).push([wx,wz,ry])}
      if(!door){to.push([sx?cx+sx*5.9:cx-2,sz?cz+sz*5.9:cz-2,sx===1?-Math.PI/2:sx===-1?Math.PI/2:sz===1?Math.PI:0,1.3]);G.r.tpos.push([sx?cx+sx*5.3:cx-2,sz?cz+sz*5.3:cz-2])}}
    for(const [x,z] of [[-4.4,-4.4],[4.4,-4.4],[-4.4,4.4],[4.4,4.4]])co.push([cx+x,cz+z]);
    const pr=['dg_barrel_large','dg_box_stacked','dg_keg','dg_candle_triple','dg_table','dg_rubble','dg_shelf_candles','dg_candle_lit'];
    if(o.t!=='start')for(let k=0;k<5;k++){const a=rn()*Math.PI*2,rr=3.6+rn()*1.3;props.push([pr[Math.floor(rn()*pr.length)],cx+Math.cos(a)*rr,cz+Math.sin(a)*rr,rn()*6])}
    if(o.t==='secret')props.push(['dg_coin_stack',cx-1.6,cz+1.2,0],['dg_coin_stack',cx+1.8,cz+.8,1],['dg_coins',cx+.6,cz+2.2,0],['dg_candle_triple',cx-2.6,cz-2.4,0],['dg_candle_triple',cx+2.6,cz-2.4,0],['dg_keyring',cx-.8,cz+2.6,0]);
    if(o.t==='boss')props.push(['hw_ribcage',cx-2.5,cz-3.5,.4],['hw_skull_candle',cx+2.6,cz-3.6,0],['hw_skull_candle',cx-3.4,cz+2.6,0],['dg_banner_patternA_red',cx-1.6,cz-5.95,0],['dg_banner_patternA_red',cx+1.6,cz-5.95,0]);
    else props.push([i%2?'dg_banner_patternA_red':'dg_banner_shield_blue',cx+3.2,cz-5.95,0])});
  for(const e of M.edges){for(const t of [-2,0,2]){const a=t;if(e.ns){fl.push([e.x-1,e.z+a],[e.x+1,e.z+a]);wa.push([e.x-2.2,e.z+a,Math.PI/2],[e.x+2.2,e.z+a,Math.PI/2])}else{fl.push([e.x+a,e.z-1],[e.x+a,e.z+1]);wa.push([e.x+a,e.z-2.2,0],[e.x+a,e.z+2.2,0])}}}
  const OBR={dg_barrel_large:.55,dg_box_stacked:.6,dg_keg:.5,dg_table:.7,dg_rubble:.45,dg_shelf_candles:.45,hw_ribcage:.7};
  G.obs=co.map(([x,z])=>[x,z,.45]).concat(props.filter(p=>OBR[p[0]]).map(([n,x,z])=>[x,z,OBR[n]]));
  const byN={};for(const [n,x,z,ry] of props)(byN[n]=byN[n]||[]).push([x,z,ry]);
  await Promise.all([inst('dg_floor',fl,0),inst('dg_wall',wa,1),inst('dg_wall_arched',ar,1),inst('dg_column',co,1),inst('dg_torch_mounted',to,0),...Object.entries(byN).map(([n,l])=>inst(n,l,1,n.startsWith('hw_')?1.2:1))]);
  /* gates in the corridors, raised when one of the two rooms is cleared */
  G.r.gates=[];G.r.sw={};for(const e of M.edges){if(e.sec){G.r.gates.push(await cdSecWall(G,T,sc,e));continue}const g=await model('dg_gate');g.scale.set(CDSC*1.05,CDSC,CDSC);g.position.set(e.x,0,e.z);if(!e.ns)g.rotation.y=Math.PI/2;sc.add(g);G.r.gates.push(g)}
  /* chests in the side rooms */
  G.r.chests={};for(let i=0;i<M.rooms.length;i++)if(M.rooms[i].t==='side'||M.rooms[i].t==='secret'){const c=await model('dg_chest_gold');c.scale.setScalar(CDSC*1.3);c.position.set(cdRX(M.rooms[i]),0,cdRZ(M.rooms[i])-2);c.visible=false;sc.add(c);G.r.chests[i]=c}
  /* spike traps: they come out of the floor every few seconds and hurt whoever stands on them, heroes and monsters alike */
  G.spk=[];M.rooms.forEach((o,i)=>{if(o.t==='start'||o.t==='secret')return;const n=o.t==='boss'?3:2;for(let k=0;k<n;k++){const a=rn()*Math.PI*2,rr=1.8+rn()*2.4;G.spk.push({x:cdRX(o)+Math.cos(a)*rr,z:cdRZ(o)+Math.sin(a)*rr,ph:rn()*3.6,room:i,cy:{},o:null})}});
  for(const sp of G.spk){const m=await model('dg_spikes');m.scale.setScalar(CDSC*.9);m.position.set(sp.x,-.6,sp.z);sc.add(m);sp.o=m}
  cdTrapBuild(G,T,sc,rn);
  for(let k=0;k<4;k++){const L2=new T.PointLight(G.th.l,2.2,10,1.6);sc.add(L2);G.r.torch.push(L2)}
  /* flames on the torches and dust floating in the light */
  const fm=new T.SpriteMaterial({map:G.r.glow,color:G.th.l,blending:T.AdditiveBlending,depthWrite:false,transparent:true});G.r.flames=to.map(([x,z,ry])=>{const s=new T.Sprite(fm);const off=.35;s.position.set(x+Math.sin(ry)*off,1.95,z+Math.cos(ry)*off);s.scale.setScalar(.7);sc.add(s);return s});
  if(!lite){const n=160,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=rn()*24-12;pos[i*3+1]=rn()*3.5;pos[i*3+2]=rn()*24-12}const gq=new T.BufferGeometry();gq.setAttribute('position',new T.BufferAttribute(pos,3));
    G.r.dust=new T.Points(gq,new T.PointsMaterial({size:.06,color:0xffe6b0,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}));sc.add(G.r.dust)}
  G.r.impact=new T.PointLight(0xffaa55,0,7,2);sc.add(G.r.impact);
  for(const h of Object.values(G.heroes))cdHeroVis(G,h);
  cdResize();window.addEventListener('resize',cdResize)}
function cdResize(){const G=CG;if(!G||!G.r)return;const el=$('cdcv'),w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;const q=G.q;if(q){const cap=Math.max(1,Math.sqrt(2.4e6/(w*h)));q.prMax=Math.min(q.prMax0||(q.prMax0=q.prMax),cap);if(q.pr>q.prMax){q.pr=q.prMax;G.r.R.setPixelRatio(q.pr)}}G.r.R.setSize(w,h,false);G.r.R.domElement.style.width='100%';G.r.R.domElement.style.height='100%';G.r.cam.aspect=w/h;G.r.cam.updateProjectionMatrix()}
function cdAnim(v,n){if(!v||!v.acts)return;const a=v.acts[n]||v.acts.Idle||v.acts.Idle_Combat;if(!a||v.cur===a)return;a.reset().fadeIn(.15).play();if(v.cur)v.cur.fadeOut(.15);v.cur=a}
async function cdArm(g,h){let hr=null,hl=null;g.scene.traverse(o=>{if(/handslot/i.test(o.name)){const n=o.name.toLowerCase();if(n.endsWith('r'))hr=hr||o;if(n.endsWith('l'))hl=hl||o}});
  if(h.w&&hr){g.scene.traverse(o=>{if(PROPS.includes(o.name)&&!/Offhand|Shield|Spellbook|Mug/.test(o.name))o.visible=false});try{const m=await model(h.w);if(WSC[h.w])m.scale.setScalar(WSC[h.w]);if(h.wk&&WMOD[h.wk]&&WMOD[h.wk][3])pcTint(m,WMOD[h.wk][3]);hr.add(m)}catch(e){}}
  if(h.oh&&hl){g.scene.traverse(o=>{if(/Offhand|Shield|Spellbook/.test(o.name))o.visible=false});try{const m=await model(h.oh);hl.add(m)}catch(e){}}
  /* armour: cape, helmet and colour of the equipped armour, as on the adventure hero */
  const A=ARM[h.a||0]||ARM[0];g.scene.traverse(o=>{if(/_Cape$/.test(o.name)&&A.cape&&!(h.pc&&h.pc.c))o.visible=true;if(o.name==='Knight_Helmet'&&A.helm)o.visible=true});
  if(A.tint){const done=new Set();g.scene.traverse(o=>{if(/_(ArmLeft|ArmRight|Body|LegLeft|LegRight|Cape|Helmet)/.test(o.name))o.traverse(m=>{if(m.isMesh&&!done.has(m)){done.add(m);m.material=m.material.clone();m.material.color.setRGB(m.material.color.r*A.tint[0],m.material.color.g*A.tint[1],m.material.color.b*A.tint[2])}})})}
  /* 1.38: the pieces go on last, so the armour colour does not paint them again and the knight's own helmet stays hidden */
  try{await pcApply(g,h.pc,(CG&&CG.r&&CG.r.T)||(G3&&G3.T))}catch(e){}}
function cdHeroVis(G,h){const H3=HERO3D[h.f]||HERO3D.lumi;charModel(H3).then(async g=>{await cdArm(g,h);if(CG!==G){freeObj(g.scene);return}g.scene.scale.setScalar(.5);g.scene.traverse(o=>{if(o.isMesh)o.castShadow=true});G.r.sc.add(g.scene);
  const mx=new G.r.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);const atk=acts[H3.atk]?H3.atk:Object.keys(acts).find(k=>/Attack|Shoot|Spellcast_Shoot/.test(k));
  if(acts[atk]){acts[atk].setLoop(G.r.T.LoopOnce);acts[atk].clampWhenFinished=false}h.vis={o:g.scene,mx,acts,cur:null,atk};cdAnim(h.vis,'Idle');
  const T=G.r.T,au=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:0xffffff,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));au.scale.set(1.8,1.8,1);au.position.y=.15;g.scene.add(au);h.vis.aura=au;
  const kc=COLORS[h.k]?COLORS[h.k].c:null;if(kc){const c=new T.Color(kc),ha=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.42}));ha.scale.set(3.4,4.4,1);ha.position.y=1.6;g.scene.add(ha);
    const rg=new T.Mesh(new T.RingGeometry(.9,1.25,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));rg.rotation.x=-Math.PI/2;rg.position.y=.06;g.scene.add(rg);h.vis.halo=ha;h.vis.ring=rg}
  const b=document.createElement('div');b.className='cdbar hero'+(h.me?' me':'');b.innerHTML=`<em>${esc(h.n)}</em><i></i>`;$('cdbars').appendChild(b);h.bar=b}).catch(e=>console.error(e))}
/* the skeletons only ship walking and guard clips: they borrow the adventurers' attack and spell clips (same KayKit rig) */
let CDCLIPS=null;function cdClips(){if(!CDCLIPS)CDCLIPS=Promise.all([loadChar('Knight'),loadChar('Mage'),loadChar('Barbarian')]).then(([k,m,b])=>{const f=(g,n)=>g.animations.find(a=>a.name===n);
  return{atk:f(k,'1H_Melee_Attack_Chop'),atk2:f(b,'2H_Melee_Attack_Chop'),cast:f(m,'Spellcast_Shoot'),idle:f(b,'Idle'),cheer:f(b,'Cheer')}}).catch(()=>({}));return CDCLIPS}
const CDQ={};
async function cdQLoad(n){if(!CDQ[n])CDQ[n]=loadGLB(n).then(g=>{const T=G3.T;g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;keepRes(o)}});g.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g.scene),z=b.getSize(new T.Vector3());g.hh=Math.max(z.y,.01);g.y0=b.min.y;return g}).catch(e=>{delete CDQ[n];throw e});
  const t=await CDQ[n],o=new G3.T.Group(),s=skClone(t.scene);o.add(s);o.userData.k=1/t.hh;s.position.y=-t.y0;return {scene:o,animations:t.animations}}
function cdMonVis(G,m){const E=CDMON[m.ty];if(E.q)return cdQVis(G,m,E);Promise.all([loadChar(E.m),cdClips()]).then(([g,C])=>{if(CG!==G||m.dead){freeObj(g.scene);return}if(E.tint||m.el||m.af)raidTint(g.scene,m.el?[1.6,.7,.5]:m.af?CDAFN[m.af].t:E.tint);g.scene.scale.setScalar(E.sc*(m.el?1.35:m.af?1.2:1));g.scene.position.set(m.x,0,m.z);G.r.sc.add(g.scene);
  const mx=new G.r.T.AnimationMixer(g.scene),acts={};for(const a of g.animations)acts[a.name]=mx.clipAction(a);
  const T0=G.r.T,ak=E.bolt?C.cast:(E.boss||m.ty==='war'?C.atk2:C.atk);if(ak){acts.Atk=mx.clipAction(ak);acts.Atk.setLoop(T0.LoopOnce);acts.Atk.clampWhenFinished=false;acts.Atk.timeScale=1.5}if(C.idle)acts.Idle=mx.clipAction(C.idle);if(C.cheer){acts.Cheer=mx.clipAction(C.cheer)}
  m.vis={o:g.scene,mx,acts,cur:null,w:E.w,sp:0};cdAnim(m.vis,'Idle_Combat');m.riseY=-1.2;cdBurst(G,m.x,.2,m.z,0x8a7a6a,8,2);
  const T=G.r.T,ey=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:E.boss||m.el?0xff3b2e:0x9fe0ff,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.7}));ey.scale.setScalar(E.boss?.9:.45);ey.position.y=E.boss?1.9:1.05;ey.position.z=.15;g.scene.add(ey);
  const b=document.createElement('div');b.className='cdbar'+(E.boss?' boss':m.el||m.af?' elite':'');if(E.boss||m.el)setTimeout(()=>{if(m.bar)m.bar.insertAdjacentHTML('beforeend','<u class="cdcast"><b></b><span></span></u>')});b.innerHTML=E.boss||m.el||m.af?`<em>${m.el?'Champion d\'os':m.af?'Élite · '+CDAFN[m.af].n:E.n}</em><i></i>`:'<i></i>';$('cdbars').appendChild(b);m.bar=b}).catch(()=>{})}
function cdQVis(G,m,E){cdQLoad(E.q).then(g=>{if(CG!==G||m.dead){freeObj(g.scene);return}if(E.tint||m.el||m.af)raidTint(g.scene,m.el?[1.6,.7,.5]:m.af?CDAFN[m.af].t:E.tint);
  g.scene.scale.setScalar(E.h*g.scene.userData.k*(m.el?1.35:m.af?1.2:1));g.scene.position.set(m.x,0,m.z);G.r.sc.add(g.scene);
  const T0=G.r.T,mx=new T0.AnimationMixer(g.scene),acts={},f=n=>g.animations.find(a=>a.name===n);const id=f('Idle')||f('Walk'),wk=f('Walk')||id,at=f('Attack');
  if(id){acts.Idle=mx.clipAction(id);acts.Idle_Combat=acts.Idle}if(wk)acts.QWalk=mx.clipAction(wk);if(at){acts.Atk=mx.clipAction(at);acts.Atk.setLoop(T0.LoopOnce);acts.Atk.timeScale=1.4}
  m.vis={o:g.scene,mx,acts,cur:null,w:'QWalk',sp:0,fly:E.fly?(E.boss?1.4:.9):0};cdAnim(m.vis,'Idle');m.riseY=-1.2;cdBurst(G,m.x,.2,m.z,0x6a5a4a,8,2);
  const b=document.createElement('div');b.className='cdbar'+(E.boss?' boss':m.el||m.af?' elite':'');if(E.boss||m.el)setTimeout(()=>{if(m.bar)m.bar.insertAdjacentHTML('beforeend','<u class="cdcast"><b></b><span></span></u>')});b.innerHTML=E.boss||m.el||m.af?`<em>${m.el?'Champion · '+E.n:m.af?'Élite · '+CDAFN[m.af].n:E.n}</em><i></i>`:'<i></i>';$('cdbars').appendChild(b);m.bar=b}).catch(e=>console.error(e))}
/* ===== 1.38: traps and secret rooms =====
   Traps run on every player from the shared map and the game clock, like the spikes: each one checks its own hero,
   the host checks the monsters (they get hurt too, so luring them in is a plan). */
const CDTR={feu:{n:'Jet de flammes',h:'Jet de flammes : attends qu\'il s\'éteigne pour passer'},lame:{n:'Lame tournante',h:'Lame tournante : passe juste derrière elle'},
  dalle:{n:'Dalle piégée',h:'Dalle piégée : quitte-la vite, des flèches arrivent !'},gaz:{n:'Nuage de poison',h:'Nuage de poison : il ralentit et empoisonne quand il gonfle'}};
const cdFeuOn=(G,p)=>(G.t+p.ph)%5>3.6,cdGazOn=(G,p)=>(G.t+p.ph)%7<3.2,cdLameA=(G,p)=>G.t*2.1+p.ph;
function cdTrapBuild(G,T,sc,rn){G.trp=[];const th=G.th.n,pool=['feu','lame','dalle','gaz'].concat(/Forge|dragon/i.test(th)?['feu','feu']:/gouts|araign|Caveau/i.test(th)?['gaz','gaz']:/loups|tyran/i.test(th)?['lame','lame']:['dalle']);
  G.map.rooms.forEach((o,i)=>{if(o.t==='start'||o.t==='secret'||o.t==='side')return;const n=o.t==='boss'?1:o.d>=3?2:1;for(let k=0;k<n;k++){const a=rn()*Math.PI*2,rr=2.2+rn()*1.6;
    G.trp.push({k:pool[Math.floor(rn()*pool.length)],x:cdRX(o)+Math.cos(a)*rr,z:cdRZ(o)+Math.sin(a)*rr,ph:rn()*7,room:i,hit:-9,fire:-9})}});
  const stone=new T.MeshStandardMaterial({color:0x4a4550,roughness:.9}),metal=new T.MeshStandardMaterial({color:0xc9ccd6,metalness:.7,roughness:.3});
  for(const p of G.trp){const g=new T.Group();g.position.set(p.x,0,p.z);
    if(p.k==='feu'){const b=new T.Mesh(new T.CylinderGeometry(.5,.6,.22,10),stone);b.position.y=.11;g.add(b);const gr=new T.Mesh(new T.CylinderGeometry(.34,.34,.24,10),new T.MeshBasicMaterial({color:0xff5a1a}));gr.position.y=.12;g.add(gr);p.gr=gr;
      const f=new T.Mesh(new T.ConeGeometry(.6,2.4,12,1,true),new T.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));f.position.y=1.2;f.scale.set(1,.01,1);g.add(f);p.f=f}
    else if(p.k==='lame'){const po=new T.Mesh(new T.CylinderGeometry(.14,.2,.9,8),stone);po.position.y=.45;g.add(po);const pv=new T.Group();pv.position.y=.75;const bl=new T.Mesh(new T.BoxGeometry(2.9,.07,.3),metal);pv.add(bl);
      for(const s of [-1,1]){const tip=new T.Mesh(new T.ConeGeometry(.16,.35,4),metal);tip.rotation.z=-s*Math.PI/2;tip.position.x=s*1.6;pv.add(tip)}g.add(pv);p.pv=pv}
    else if(p.k==='dalle'){const pl=new T.Mesh(new T.BoxGeometry(1.4,.07,1.4),new T.MeshStandardMaterial({color:0x6b5a48,roughness:.8,emissive:0x000000}));pl.position.y=.035;g.add(pl);p.pl=pl;
      for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const h=new T.Mesh(new T.CylinderGeometry(.05,.05,.08,6),new T.MeshStandardMaterial({color:0x222}));h.position.set(sx*.4,.06,sz*.4);g.add(h)}}
    else{const c=new T.Mesh(new T.CircleGeometry(1.7,28),new T.MeshBasicMaterial({color:0x6dff5b,transparent:true,opacity:.12,blending:T.AdditiveBlending,depthWrite:false}));c.rotation.x=-Math.PI/2;c.position.y=.05;g.add(c);p.c=c;
      const ps=[];for(let k=0;k<6;k++){const b=new T.Mesh(new T.SphereGeometry(.22,8,6),new T.MeshBasicMaterial({color:0x9bff7a,transparent:true,opacity:.0,depthWrite:false}));b.position.set((Math.random()-.5)*2.2,.3,(Math.random()-.5)*2.2);g.add(b);ps.push(b)}p.bub=ps}
    sc.add(g);p.o=g}}
function cdTrapVis(G,dt){for(const p of G.trp){if(!p.o)continue;
  if(p.k==='feu'){const ph=(G.t+p.ph)%5,on=ph>3.6,warn=ph>2.8&&!on;p.f.scale.y+=((on?1+.12*Math.sin(G.t*30):warn?.12+.05*Math.sin(G.t*40):.01)-p.f.scale.y)*Math.min(1,dt*12);p.gr.material.color.setHex(on?0xffd23f:warn?0xff8a2a:0x5a1a0a)}
  else if(p.k==='lame')p.pv.rotation.y=cdLameA(G,p);
  else if(p.k==='dalle'){const a=G.t-p.fire<.6;p.pl.material.emissive.setHex(a&&Math.floor(G.t*12)%2?0xff2a1a:0);p.pl.position.y=a?.01:.035}
  else{const on=cdGazOn(G,p);p.c.material.opacity+=((on?.42+.08*Math.sin(G.t*5):.1)-p.c.material.opacity)*Math.min(1,dt*4);p.c.scale.setScalar(on?1:.75);
    p.bub.forEach((b,k)=>{b.material.opacity=on?.35:0;b.position.y=.2+((G.t*.8+k*.37)%1)*1.4;b.scale.setScalar(on?1+.3*Math.sin(G.t*4+k):.5)})}}
  if(G.r&&G.r.sw)for(const s of Object.values(G.r.sw))if(s.gl&&s.gl.visible)s.gl.material.opacity=.18+.16*Math.sin(G.t*3)}
function cdLameD(G,p,x,z){const a=cdLameA(G,p),ux=Math.cos(a),uz=-Math.sin(a),dx=x-p.x,dz=z-p.z,al=dx*ux+dz*uz;if(Math.abs(al)>1.6)return 9;return Math.abs(-dx*uz+dz*ux)}
function cdTrapMe(G,me,dt){G.trH=G.trH||{};for(const p of G.trp){const d2=(me.x-p.x)**2+(me.z-p.z)**2;if(d2>30)continue;
    if(!G.trH[p.k]&&d2<20){G.trH[p.k]=1;cdSay(CDTR[p.k].h,'bad')}
    if(p.k==='feu'){if(cdFeuOn(G,p)&&d2<1.4&&G.t-p.hit>.6){p.hit=G.t;cdHurt(me.max*.07,0,1);cdPop(me.x,me.z,'Brûlure','al');G.trN=(G.trN||0)+1}}
    else if(p.k==='lame'){if(G.t-p.hit>1&&cdLameD(G,p,me.x,me.z)<.5){p.hit=G.t;cdHurt(me.max*.1,0,1);const l=Math.sqrt(d2)||1;const nx=me.x+(me.x-p.x)/l*1.1,nz=me.z+(me.z-p.z)/l*1.1;if(cdWalk(nx,nz,G)){me.x=nx;me.z=nz}G.shk=Math.max(G.shk||0,.5);sfx('crit');G.trN=(G.trN||0)+1}}
    else if(p.k==='dalle'){if(d2<.6&&G.t-p.fire>5){p.fire=G.t;sfx('door');if(G.r&&typeof cdRing==='function')cdRing(G,p.x,p.z,0xff3b2e,1.8,.6);
        setTimeout(()=>{if(CG!==G||G.over||me.down)return;for(const [ox,oz] of [[5,0],[-5,0],[0,5]])if(G.r)cdProj(G,p.x+ox,p.z+oz,p.x,p.z,0xd8d0c0,null);if((me.x-p.x)**2+(me.z-p.z)**2<3.2){cdHurt(me.max*.16,0,1);cdPop(me.x,me.z,'Flèches !','al');G.trN=(G.trN||0)+1}},600)}}
    else if(cdGazOn(G,p)&&d2<2.9){G.slowT=Math.max(G.slowT||0,.4);if(G.t-p.hit>.7){p.hit=G.t;cdHurt(me.max*.025,0,1);if(!p.said){p.said=1;cdPop(me.x,me.z,'Poison','al')}}}}}
function cdTrapMon(G){for(let j=0;j<G.trp.length;j++){const p=G.trp[j];let on=0;if(p.k==='feu')on=cdFeuOn(G,p);else if(p.k==='lame')on=1;else if(p.k==='gaz')on=cdGazOn(G,p);if(!on)continue;
  for(const m of G.mon){if(m.dead||CDMON[m.ty].boss)continue;const d2=(m.x-p.x)**2+(m.z-p.z)**2;if(d2>9)continue;const touch=p.k==='lame'?cdLameD(G,p,m.x,m.z)<.5:d2<(p.k==='gaz'?2.9:1.4);if(!touch)continue;
    m.tc=m.tc||{};if(G.t-(m.tc[j]??-9)<1)continue;m.tc[j]=G.t;cdDmgMon(G,m.id,m.max*(p.k==='gaz'?.04:.12),'')}}}
/* the cracked wall of a secret room: two wall pieces in the doorway, a faint light; three hits break it */
async function cdSecWall(G,T,sc,e){const A=G.map.rooms[e.a],B=G.map.rooms[e.b],ax=cdRX(A),az=cdRZ(A),dx=Math.sign(cdRX(B)-ax),dz=Math.sign(cdRZ(B)-az),g=new T.Group();
  for(const t of [-1,1]){const w=await model('dg_wall');w.scale.setScalar(CDSC);w.position.set(dx?ax+dx*6.2:ax+t,0,dz?az+dz*6.2:az+t);w.rotation.y=dx?Math.PI/2:0;raidTint(w,[1.12,1.02,.86]);g.add(w)}
  const x=dx?ax+dx*5.9:ax,z=dz?az+dz*5.9:az;try{const rb=await model('dg_rubble');rb.scale.setScalar(CDSC*.8);rb.position.set(x-dz*.6,0,z-dx*.6);g.add(rb)}catch(_){}
  const gl=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:0xffd28a,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.25}));gl.scale.setScalar(1.6);gl.position.set(x,1.3,z);g.add(gl);
  sc.add(g);G.r.sw[e.b]={g,gl,x,z,hp:3};return g}
function cdSecHit(G,h){if(!G.r||!G.r.sw)return;for(const [ri,s] of Object.entries(G.r.sw)){if(G.sec&&G.sec[ri])continue;if((h.x-s.x)**2+(h.z-s.z)**2>7.3)continue;
  s.hp--;vib(30);G.shk=Math.max(G.shk||0,.45);cdBurst(G,s.x,1,s.z,0xb8a890,14,3);sfx('crit');if(s.hp>0)cdPop(s.x,s.z,s.hp===2?'Craac !':'Il cède…','al');else cdSecOpen(G,+ri,1);return}}
function cdSecOpen(G,ri,send){const o=G.map.rooms[ri];if(!o||o.t!=='secret')return;G.sec=G.sec||{};if(G.sec[ri])return;G.sec[ri]=1;G.secF=(G.secF||0)+1;
  const s=G.r&&G.r.sw&&G.r.sw[ri];if(s){cdBurst(G,s.x,1.2,s.z,0xd8c8a8,30,6);cdBurst(G,s.x,1,s.z,0xffd23f,14,4);s.g.visible=false}
  cdSay('Un passage secret s\'ouvre !','good');sfx('door');vib([40,30,80]);if(send&&G.net)lvCast(G.net,'sec',{i:ri})}
function cdSecNear(G,me){if(!G.r||!G.r.sw)return;G.secH=G.secH||{};for(const [ri,s] of Object.entries(G.r.sw)){if(G.secH[ri]||(G.sec&&G.sec[ri]))continue;if((me.x-s.x)**2+(me.z-s.z)**2<16){G.secH[ri]=1;cdSay('Ce mur sonne creux… frappe-le !','good')}}}
/* host: the monsters of a room, tougher with the level and the group (but less than the group's strength) */
/* 1.34: elites with a power, corridors with patrols and traps, combo, end-of-room moment */
const CDAFX=['fonce','double','glace'],CDAFN={fonce:{n:'Fonceur',t:[1.7,1,.5]},double:{n:'Dédoublé',t:[1.2,.8,1.7]},glace:{n:'Givrant',t:[.7,1.3,1.8]}};
/* 1.42 balance (dungeon robot): monsters barely hurt a hero at the advised power, so their hits grow with the level; the first dungeon stays gentle */
const CDBAL={dm:L=>1.5+.15*Math.min(Math.max(0,L-1),6),hp:L=>1+.03*Math.min(Math.max(0,L-1),10)};
function cdBase(G,o){const rp=cdRec(G.L);return [CDBAL.hp(G.L)*55*(1+rp/25)*1.05**(G.L-1)*(1+.5*(G.n-1))*(1+.05*o.d)*G.dif.hp*G.km,6*(1+rp/40)*1.05**(G.L-1)*(1+.03*o.d)*G.dif.dmg*G.km*CDBAL.dm(G.L)]}
function cdCorr(G,h){const L=G.map.edges;for(let j=0;j<L.length;j++){const e=L[j];if(!cdOpen(G,e)||e.sec)continue;const on=e.ns?(Math.abs(h.x-e.x)<1.5&&Math.abs(h.z-e.z)<6.8):(Math.abs(h.z-e.z)<1.5&&Math.abs(h.x-e.x)<6.8);if(!on)continue;
  G.cor=G.cor||{};if(G.cor[j])return;G.cor[j]=1;const to=G.clr[e.a]?e.b:e.a;if(G.spawned[to])return;const o=G.map.rooms[to],tx=cdRX(o),tz=cdRZ(o),q=rng(G.sd+j*13)(),dl=Math.hypot(tx-h.x,tz-h.z)||1,ux=(tx-h.x)/dl,uz=(tz-h.z)/dl;
  if(q<.45){const [hb,db]=cdBase(G,o);for(let k=0;k<2;k++){const ty=G.th.pt?G.th.pt[k]:k?'rog':'min',E=CDMON[ty],x=h.x+ux*(3.6+k*.9)+(k?.5:-.5)*(e.ns?1:0),z=h.z+uz*(3.6+k*.9)+(k?.5:-.5)*(e.ns?0:1);if(!cdWalk(x,z,G))continue;const m={id:G.mid++,ty,room:to,x,z,rx:x,rz:z,hp:hb*E.hp*.8,max:hb*E.hp*.8,dmg:db*E.dmg,cd:.8,fz:0,dead:false,sl:0,ag:8};G.mon.push(m);cdMonVis(G,m)}cdSayAll(G,'Une patrouille dans le couloir !','bad')}
  else if(q<.85){for(let k=0;k<3;k++){const x=h.x+ux*(1.8+k*2.2),z=h.z+uz*(1.8+k*2.2);if(!cdWalk(x,z,G))break;setTimeout(()=>{if(CG===G&&!G.over)cdTeleAdd(G,{x,z,r:1.3,d:1.1,dmg:Object.values(G.heroes)[0].max*.14})},k*350)}cdSayAll(G,'Piège : des pics sortent du sol !','bad')}
  return}}
function cdComboUi(G){const b=$('cdhit');if(!b)return;b.dataset.cmb=G.cmb?G.cmb+'/3':'';b.classList.toggle('cmb',G.cmb>0)}
function cdClearFx(G,i){const o=G.map.rooms[i];if(!o||o.t==='boss')return;const x=cdRX(o),z=cdRZ(o);G.slo=.45;if(G.r){cdRing(G,x,z,0xffd23f,8,.7);for(let k=0;k<4;k++)cdCoin(G,x+(Math.random()-.5)*3,z+(Math.random()-.5)*3);cdBurst(G,x,1.2,z,0xffe07a,18,4)}cdDrop(G,x,z,true);sfx('claim')}
function cdRoomSpawn(G,i){if(G.spawned[i])return;G.spawned[i]=1;const o=G.map.rooms[i],cx=cdRX(o),cz=cdRZ(o),r=rng(G.sd+i*7),boss=o.t==='boss',side=o.t==='side';
  if(o.t==='secret'){G.clr[i]=1;for(let k=0;k<6;k++)cdCoin(G,cx+(Math.random()-.5)*4,cz+(Math.random()-.5)*4);cdSayAll(G,'Salle secrète : un trésor caché !','good');sfx('claim');return}
  let list=[];const th=G.th;if(boss)list=th.b?[th.b].concat(th.bs):['boss','min','mag','war'];else if(side)list=th.ch?[th.ch+'*'].concat(th.pt):['war*','min','rog'];else{const n=Math.min(8,2+Math.min(3,o.d)+Math.floor(G.L/4)+(G.dif.aff?1:0));const pool=th.p?th.p[Math.min(2,Math.max(0,o.d-1))]:o.d<2?['min','min','rog']:o.d<3?['min','rog','mag']:['min','rog','war','mag','war'];for(let k=0;k<n;k++){const t=pool[Math.floor(r()*pool.length)];list.push(t);if(CDMON[t].pack&&list.length<n+3&&r()<.6)list.push(t)}}
  const rp=cdRec(G.L),hpB=CDBAL.hp(G.L)*55*(1+rp/25)*1.05**(G.L-1)*(1+.5*(G.n-1))*(1+.05*o.d)*G.dif.hp*G.km,dmB=6*(1+rp/40)*1.05**(G.L-1)*(1+.03*o.d)*G.dif.dmg*G.km*CDBAL.dm(G.L);
  list.forEach((t0,k)=>{const el=t0.endsWith('*'),ty=t0.replace('*',''),E=CDMON[ty],a=r()*Math.PI*2,rr=k===0&&(boss||el)?0:1.5+r()*3;
    const af=(G.af.has('fort')&&!E.boss?1.4:1)*(G.af.has('tyr')&&E.boss?1.3:1),afx=!E.boss&&!el&&r()<.07+.025*Math.min(4,o.d)?CDAFX[Math.floor(r()*3)]:'',ak=afx?2.2:1,m={id:G.mid++,ty,el,af:afx,room:i,x:cx+Math.cos(a)*rr,z:cz+Math.sin(a)*rr,hp:hpB*E.hp*(el?4.5:ak)*af,max:hpB*E.hp*(el?4.5:ak)*af,dmg:dmB*E.dmg*(el?1.6:afx?1.2:1),cd:1+r(),fz:0,dead:false,sl:E.boss?(G.af.has('tyr')?3.8:5):el?6:0,sum:0};for(let t=0;t<12&&cdHit(m.x,m.z,G);t++){m.x=cx+(r()*7-3.5);m.z=cz+(r()*7-3.5)}m.rx=m.x;m.rz=m.z;G.mon.push(m);cdMonVis(G,m)});
  if(boss)cdSay(cdBossN(G)+' se réveille !','bad');else if(side)cdSay('Un champion garde ce trésor','bad');sfx('boss')}
function cdDmgMon(G,id,d,by){const m=G.mon.find(x=>x.id===id);if(!m||m.dead||!(d>0)||m.inv)return;m.ag=8;m.hp-=d;if(by&&G.heroes[by]){m.thr=m.thr||{};m.thr[by]=(m.thr[by]||0)+d*(G.heroes[by].c==='guerrier'?2.5:1)}if(m.hp<=0){m.hp=0;m.dead=true;m.dieT=0;G.kills++;cdCoin(G,m.x,m.z);if(!CDMON[m.ty].boss){if(G.af.has('explo'))cdTeleAdd(G,{x:m.x,z:m.z,r:1.8,d:1.5,dmg:m.dmg*2.2});if(G.af.has('sang'))cdTeleAdd(G,{x:m.x,z:m.z,r:1.7,d:8,k:1})}cdDrop(G,m.x,m.z,m.el||m.af||CDMON[m.ty].boss);if(m.af){G.elk=(G.elk||0)+1;cdSay('Élite vaincue : butin +10 %','good');if(Math.random()<.2)dgLoot(G,'elite');if(m.af==='double'&&G.host)for(let k=0;k<2;k++){const a=k*3.14+.5,mm={id:G.mid++,ty:'min',room:m.room,x:m.x+Math.cos(a)*1.2,z:m.z+Math.sin(a)*1.2,hp:m.max*.18,max:m.max*.18,dmg:m.dmg*.45,cd:1,fz:0,dead:false,sl:0,ag:8};mm.rx=mm.x;mm.rz=mm.z;if(cdWalk(mm.x,mm.z,G)){G.mon.push(mm);cdMonVis(G,mm)}}}if(G.host)cdRoomCheck(G,m.room)}}
function cdRoomCheck(G,i){if(G.clr[i]||!G.spawned[i])return;if(G.mon.some(m=>!m.dead&&m.room===i))return;G.clr[i]=1;cdClearFx(G,i);const o=G.map.rooms[i];
  if(o.t==='boss'){if(G.net)lvCast(G.net,'end',{win:1});setTimeout(()=>cdEnd(true,''),900);cdSay(cdBossN(G)+' est vaincu !','good');return}
  cdSay(o.t==='side'?'Le trésor est à toi !':'Les portes s\'ouvrent !','good');sfx('door')}
function cdApplySnap(G,p){if(Array.isArray(p.c))for(const k of p.c){if(!G.clr[k]&&G.map.rooms[k])cdClearFx(G,k);G.clr[k]=1}if(Array.isArray(p.sp))for(const k of p.sp)G.spawned[k]=1;const seen=new Set();
  for(const a of (Array.isArray(p.m)?p.m:[]).slice(0,40)){const [id,ty,x,z,hp,st,cp]=a;if(!CDMON[ty])continue;seen.add(id);let m=G.mon.find(q=>q.id===id);
    if(!m){m={id,ty,x:x/10,z:z/10,rx:x/10,rz:z/10,hp:1,max:1,dead:false,el:!!(st&4),af:st&64?'fonce':st&128?'double':st&256?'glace':''};G.mon.push(m);cdMonVis(G,m)}
    m.cp=cp|0;m.x=x/10;m.z=z/10;m.hpF=hp/1000;m.fz=st&1?1:0;m.iv=st&16;m.wuS=st&32;if(st&2)m.atkT=.3;if(st&8)m.chg=.2}
  for(const m of G.mon)if(!m.dead&&!seen.has(m.id)){m.dead=true;m.dieT=0;G.kills++;if(m.af){G.elk=(G.elk||0)+1;if(Math.random()<.2)dgLoot(G,'elite')}cdCoin(G,m.rx,m.rz);cdDrop(G,m.rx,m.rz,m.el)}
  if(Array.isArray(p.tl)){const ids=new Set();for(const [id,x,z,r,t,d,k] of p.tl.slice(0,20)){ids.add(id);let tl=G.tele.find(q=>q.id===id);if(!tl){tl={id,x:x/10,z:z/10,r:r/10,t:t/10,d:d/10,k:k|0};G.tele.push(tl);cdTeleVis(G,tl)}else{tl.t=t/10;if(tl.k===3){tl.x=x/10;tl.z=z/10;if(tl.vis)tl.vis.g.position.set(tl.x,.1,tl.z)}}}
    for(const tl of G.tele)if(!ids.has(tl.id)&&!tl.done){tl.done=1;cdTeleBoom(G,tl)}}}
/* damage to my hero: from the host's monsters (or my own monsters when alone) */
function cdHurt(d,mid,k){const G=CG,h=G&&G.heroes[cdId()];if(!h||h.down||G.over||!(d>0))return;if(G.dashT>0){if(!G.dodP||G.t-G.dodP>.4){G.dodP=G.t;cdPop(h.x,h.z,'Esquive !','al')}return}if(k&&G.comImm){G.comImm=0;cdPop(h.x,h.z,'Immunisé','al');return}if(mid){const q=G.mon.find(x=>x.id===mid);if(q&&(q.af==='glace'||CDMON[q.ty].slow)){G.slowT=2;cdPop(h.x,h.z,q.af==='glace'?'Ralenti':'Toile !','al')}if(q&&CDMON[q.ty].poi&&!G.poiT){G.poiT=1;const pd=d*.15;cdPop(h.x,h.z,'Poison','al');[700,1400,2100].forEach((t,i)=>setTimeout(()=>{if(CG===G&&!G.over&&!h.down)cdHurt(pd,0,1);if(i===2)G.poiT=0},t))}}if(h.role==='tank')d*=.7/cdFvM(G);if(d>h.max*.12)G.shk=Math.max(G.shk||0,.6);{const hs=Object.values(G.heroes),near=(t,r)=>t!==h&&!t.down&&(t.x-h.x)**2+(t.z-h.z)**2<r*r;if(hs.some(t=>near(t,5)&&cdTal(t,'tank',1)))d*=.85;if(G.buf.com>0&&hs.some(t=>near(t,3)&&cdTal(t,'tank',3)))d*=.75}
  if(G.af.has('necro')){G.nec=Math.min(.6,(G.nec||0)+.04);G.necT=4}if(mid&&cdTal(h,'tank',2)){const mm=G.mon.find(q=>q.id===mid);if(mm)cdDeal(G,mm,d*.2)}d=Math.min(d,h.max*(k?.6:.35));if(G.buf.shd>0)d*=.5;
  if(G.buf.ab>0){const a=Math.min(G.abs||0,d);G.abs-=a;d-=a;if(d<=0){cdPop(h.x,h.z,'Absorbé','al');return}}
  h.hp=Math.max(0,h.hp-d);cdPop(h.x,h.z,'-'+fmt(Math.round(d)),'hurt');vib(k?60:15);const v=$('cdcv');v.classList.remove('hurt');void v.offsetWidth;v.classList.add('hurt');
  if(h.hp<=0){h.down=true;G.downT=0;G.revT=0;cdSay(G.n>1?'À terre ! Un coéquipier peut te relever':'À terre !','bad');sfx('fail');vib(80)}}
/* my attacks: the damage is applied by the host (or right away when I am the host) */
function cdDeal(G,m,d){if(!m||m.dead)return;d*=affMul('ombre',.05);if(m.mk>G.t)d*=1.1;G.myd=(G.myd||0)+d;if(G.host)cdDmgMon(G,m.id,d,cdId());else{G.dq.push([m.id,Math.round(d)]);m.hpF=Math.max(0,(m.hpF??1)-d/Math.max(1,m.max>1?m.max:d*20))}}
const cdMine=G=>G.heroes[cdId()];
/* 1.41: right-click target. The hero's own hits and spells go to it first while it is in reach */
function cdTgt(G,x,z,r){const f=G.foc!=null&&G.mon.find(m=>m.id===G.foc);if(f&&!f.dead&&(f.rx-x)**2+(f.rz-z)**2<r*r)return f;return cdNear(G,x,z,r)}
function cdNear(G,x,z,r){let b=null,bd=r*r;for(const m of G.mon){if(m.dead)continue;const d=(m.rx-x)**2+(m.rz-z)**2;if(d<bd){bd=d;b=m}}return b}
const cdMul=G=>(G.buf.dmg>0?2:1)*(G.buf.cri>0?1.4:1)*(G.buf.com>0?1.3:1);
/* ===== Ferveur: manual play (rhythm hits, interrupts, dodges, revives) fills a gauge shared by the group; it powers the automatic roles ===== */
const cdFvM=G=>(G.fv>=25?1.15:1)*(G.buf.com>0?1.3:1);
function cdFv(a,why,remote){const G=CG;if(!G||G.over)return;const was=G.fv;G.fv=Math.max(0,Math.min(100,G.fv+a));if(!remote&&G.net&&a>0)lvCast(G.net,'fv',{a});
  if(why&&a>=5){const h=cdMine(G);if(h)cdPop(h.x,h.z,'+'+a+' Ferveur '+why,'fv')}if(was<100&&G.fv>=100){cdSay('Communion prête !','good');sfx('level')}}
function cdCommunion(remote){const G=CG;if(!G||G.over||(!remote&&G.fv<100))return;G.fv=0;G.buf.com=8;G.comImm=1;const h=cdMine(G);if(h)cdVfx('holy',h.x,h.z);cdSay('Communion ! L\'équipe est galvanisée','good');sfx('evolve');vib([30,30,60]);if(!remote&&G.net)lvCast(G.net,'com',{})}
function cdIntr(n){const G=CG;if(!G)return;cdFv(20,'',1);cdSay(`Interrompu${n?' par '+n:''} ! +20 Ferveur`,'good');sfx('claim')}
function cdHeroDmg(G){const h=cdMine(G);return h.dmg*cdMul(G)*(.9+Math.random()*.2)}
function cdStrike(G,manual){const h=cdMine(G);if(!h||h.down)return;if(manual){G.tapN=(G.tapN||0)+1;cdSecHit(G,h)}const m=cdTgt(G,h.x,h.z,h.rng+(manual?.6:0));if(!m){if(manual){h.atkT=.3;h.atkF=1;sfx('sword')}return}
  h.ry=Math.atan2(m.rx-h.x,m.rz-h.z);const cr=Math.random()<.12;let d=cdHeroDmg(G)*(manual?.8:1)*(cr?2:1);h.atkT=.3;h.atkF=1;if(cr)G.shk=Math.max(G.shk||0,.5);let fin=0;
  if(manual){G.cmb=G.t-(G.cmbT||-9)<1?(G.cmb||0)+1:1;G.cmbT=G.t;if(G.cmb>=3){G.cmb=0;fin=1;G.cmbN=(G.cmbN||0)+1;d*=2.5;G.shk=Math.max(G.shk||0,.75);cdPop(h.x,h.z,'COMBO !','crit');cdRing(G,m.rx,m.rz,0xffd23f,3,.35);if(!CDMON[m.ty].boss){if(G.host)cdCastHost(G,'stunm',m.rx,m.rz,cdId(),0,0,m.id,.9);else if(G.net)lvCast(G.net,'cast',{k:'stunm',x:m.rx,z:m.rz,id:cdId(),mid:m.id,t:.9})}}cdComboUi(G)}
  if(h.rng>3){const col=h.c==='mage'?0xb07cff:0xffe07a;cdProj(G,h.x,h.z,m.rx,m.rz,col,()=>{cdDeal(G,m,d);cdPop(m.rx,m.rz,fmt(Math.round(d)),cr?'crit':'');cdBurst(G,m.rx,1,m.rz,col,cr?10:5,2.5)});if(G.net&&Math.random()<.5)lvCast(G.net,'vfx',{k:'pj',x:+h.x.toFixed(1),z:+h.z.toFixed(1),x2:+m.rx.toFixed(1),z2:+m.rz.toFixed(1),c:col})}
  else{cdDeal(G,m,d);if(G.host&&!CDMON[m.ty].boss){const kx=m.x-h.x,kz=m.z-h.z,kl=Math.hypot(kx,kz)||1,nx=m.x+kx/kl*(fin?1.3:cr?.55:.25),nz=m.z+kz/kl*(fin?1.3:cr?.55:.25);if(cdWalk(nx,nz,G))(m.x=nx,m.z=nz)}cdPop(m.rx,m.rz,fmt(Math.round(d)),cr?'crit':'');cdSwing(G,h,cr?0xffd23f:0xffffff);cdBurst(G,m.rx,1,m.rz,cr?0xffd23f:0xffeedd,cr?10:4,2)}
  sfx(cr?'crit':'hit')}
/* dodge roll: a short dash (0,25 s) in the stick's direction, or forward; nothing hurts you while you roll */
function cdDash(){const G=CG,h=cdMine(G);if(!G||!h||h.down||G.over||G.dashCd>0||G.dashT>0)return;let ix=0,iz=0;if(G.joy){ix=G.joy.x;iz=G.joy.y}const K=G.keys;if(K.l)ix-=1;if(K.r)ix+=1;if(K.u)iz-=1;if(K.d)iz+=1;
  let l=Math.hypot(ix,iz);if(l<.15){ix=Math.sin(h.ry||0);iz=Math.cos(h.ry||0);l=1}G.dashX=ix/l;G.dashZ=iz/l;h.ry=Math.atan2(G.dashX,G.dashZ);G.dashT=.25;G.dashN=(G.dashN||0)+1;G.dashCd=2.2*(1-(h.ps||0)*1.5);G.rollA=0;sfx('swish');vib(12);if(G.r)cdBurst(G,h.x,.2,h.z,0xd8c8a8,7,2)}
/* ===== healing potions: 3 to start, more dropped by monsters and found in chests ===== */
function cdPotion(){const G=CG,h=G&&cdMine(G);if(!h||h.down||G.over)return;if(G.pot<=0){cdSay('Plus de potion !','bad');sfx('miss');return}if(G.potCd>0)return;
  if(h.hp>=h.max){cdSay('Ta vie est déjà pleine','');return}G.pot--;G.potCd=12;h.hp=Math.min(h.max,h.hp+h.max*.4*(1-(G.nec||0)));G.hot=5;cdPop(h.x,h.z,'+'+fmt(Math.round(h.max*.4)),'heal');cdVfx('heal',h.x,h.z);sfx('claim');vib(20)}
function cdDrop(G,x,z,sure){if(!G.r||(!sure&&Math.random()>.14))return;model('dg_potion_green').then(m=>{if(CG!==G){freeObj(m);return}m.scale.setScalar(CDSC*1.6);m.position.set(x,.2,z);G.r.sc.add(m);
  const gl=cdSpr(G,0x7cff9a,1.1,.55);gl.position.set(x,.45,z);const cor=!!(G.af&&G.af.has('corr')&&Math.random()<.5);if(cor)gl.material.color.set(0xb02bff);G.orbs.push({o:m,g:gl,x,z,t:0,cor})}).catch(()=>{})}
/* ===== spells: deck cards (energy) and class spells (cooldown) ===== */
function cdAoe(G,x,z,r,mul,col){const hd=cdHeroDmg(G);for(const m of G.mon)if(!m.dead&&(m.rx-x)**2+(m.rz-z)**2<r*r){const d=hd*mul;cdDeal(G,m,d);cdPop(m.rx,m.rz,fmt(Math.round(d)),'crit');cdBurst(G,m.rx,1,m.rz,col||0xffaa55,6,3)}}
function cdHostCast(G,k,x,z,o){o=o||{};if(G.host)cdCastHost(G,k,x,z,cdId(),o.r||0,o.rad||0,o.mid||0,o.t||0);else lvCast(G.net,'cast',{k,x:+x.toFixed(2),z:+z.toFixed(2),id:cdId(),r:o.r||0,rad:o.rad||0,mid:o.mid||0,t:o.t||0})}
function cdCast(j){const G=CG;if(!G||G.over)return;const c=G.deck[j],h=cdMine(G);if(!c||!h||h.down||G.stun>0)return;const cost=CEF[c.k]?CEF[c.k].c:3;if(G.e<cost){cdSay('Pas assez d\'énergie ⚡','bad');sfx('miss');return}
  if((G.cast[j]||0)>0)return;G.e-=cost;G.cast[j]=2;const k=c.k,S2=CDSP[k],tg=cdTgt(G,h.x,h.z,9),tx=tg?tg.rx:h.x,tz=tg?tg.rz:h.z;sfx('skill');vib(15);cdSay(S2.n+' !','good');
  if(S2.team){if(G.net)lvCast(G.net,'fx',{k,id:cdId()});cdTeamFx(k,cdId());return}
  if(k==='galva'){h.hp=Math.min(h.max,h.hp+h.max*.4);G.buf.dmg=Math.max(G.buf.dmg,10);cdVfxL('heal',h.x,h.z)}
  else if(k==='saut'){const dx=Math.sin(h.ry),dz=Math.cos(h.ry);let nx=h.x+dx*4.5,nz=h.z+dz*4.5;if(!cdWalk(nx,nz,G)){nx=tx;nz=tz}if(cdWalk(nx,nz,G)){h.x=nx;h.z=nz}cdAoe(G,h.x,h.z,2.6,4);cdVfxL('boom',h.x,h.z)}
  else if(k==='renf'){for(let a=0;a<2;a++)G.allies.push({x:h.x+(a?1:-1),z:h.z+.8,t:15,cd:.5,vis:null});cdAllyVis(G);cdVfxL('holy',h.x,h.z)}
  else if(k==='leurre'||k==='gel'||k==='belier'){cdHostCast(G,k,h.x,h.z,{r:h.ry,rad:5,t:4});if(k==='belier')cdAoe(G,h.x+Math.sin(h.ry)*1.5,h.z+Math.cos(h.ry)*1.5,2.4,2.5);cdVfxL(k==='gel'?'ice':k==='leurre'?'decoy':'boom',h.x,h.z)}
  else if(k==='fleches'){cdAoe(G,tx,tz,3,3,0xffe07a);cdVfxL('arrows',tx,tz)}
  else if(k==='perce'){let b=null;for(const m of G.mon)if(!m.dead&&(m.rx-h.x)**2+(m.rz-h.z)**2<100&&(!b||(m.max||1)>(b.max||1)))b=m;if(b){const d=cdHeroDmg(G)*8;cdProj(G,h.x,h.z,b.rx,b.rz,0xfff0a0,()=>{cdDeal(G,b,d);cdPop(b.rx,b.rz,fmt(Math.round(d)),'crit');cdBurst(G,b.rx,1,b.rz,0xfff0a0,14,4)},2)}}
  else if(k==='bombe'){cdAoe(G,tx,tz,3.5,6);cdVfxL('boom',tx,tz)}
  else if(k==='sort'){cdAoe(G,h.x,h.z,3.8,4,0xb07cff);cdVfxL('arcane',h.x,h.z)}}
function cdClass(j){const G=CG;if(!G||G.over)return;const s=G.cls[j],h=cdMine(G);if(!s||!h||h.down||G.ccd[j]>0||G.stun>0)return;G.ccd[j]=s.cd;sfx('skill');vib(12);
  const tg=cdTgt(G,h.x,h.z,9),tx=tg?tg.rx:h.x+Math.sin(h.ry)*3,tz=tg?tg.rz:h.z+Math.cos(h.ry)*3,hd=()=>cdHeroDmg(G);cdSay(s.n+' !','good');
  if(s.k==='charge'){const m=cdTgt(G,h.x,h.z,8);if(!m){G.ccd[j]=1;return}const d=Math.hypot(m.rx-h.x,m.rz-h.z),nx=m.rx-(m.rx-h.x)/d*1,nz=m.rz-(m.rz-h.z)/d*1;cdTrail(G,h.x,h.z,nx,nz,0xffb060);if(cdWalk(nx,nz,G)){h.x=nx;h.z=nz}h.ry=Math.atan2(m.rx-h.x,m.rz-h.z);const dd=hd()*2.5;cdDeal(G,m,dd);cdPop(m.rx,m.rz,fmt(Math.round(dd)),'crit');cdHostCast(G,'stunm',m.rx,m.rz,{mid:m.id,t:1.5});cdBurst(G,m.rx,1,m.rz,0xffb060,12,4);h.atkT=.35}
  else if(s.k==='tourb'){cdAoe(G,h.x,h.z,2.9,2.6,0xffd0a0);G.spin=.5;cdVfxL('whirl',h.x,h.z)}
  else if(s.k==='cri'){if(G.net)lvCast(G.net,'fx',{k:'cri',id:cdId()});cdTeamFx('cri',cdId())}
  else if(s.k==='feu'){if(!tg){G.ccd[j]=.5;return}const d=hd()*5;cdProj(G,h.x,h.z,tg.rx,tg.rz,0xff7a2e,()=>{cdDeal(G,tg,d);cdPop(tg.rx,tg.rz,fmt(Math.round(d)),'crit');cdBurst(G,tg.rx,1,tg.rz,0xff7a2e,18,4);G.dots.push({m:tg,t:3,d:hd()*.6});G.r.impact.intensity=3;G.r.impact.position.set(tg.rx,1.2,tg.rz)},1.6);if(G.net)lvCast(G.net,'vfx',{k:'pf',x:+h.x.toFixed(1),z:+h.z.toFixed(1),x2:+tg.rx.toFixed(1),z2:+tg.rz.toFixed(1)});h.atkT=.4}
  else if(s.k==='nova'){cdAoe(G,h.x,h.z,4,1.5,0x9fe0ff);cdHostCast(G,'gel',h.x,h.z,{rad:4,t:3});cdVfxL('ice',h.x,h.z)}
  else if(s.k==='meteor'){for(let q=0;q<3;q++)setTimeout(()=>{if(CG!==G||G.over)return;const mx=tx+(Math.random()-.5)*2,mz=tz+(Math.random()-.5)*2;cdVfxL('meteor',mx,mz);setTimeout(()=>{if(CG===G){cdAoe(G,mx,mz,2.5,2.8,0xff5b2e)}},380)},q*420)}
  else if(s.k==='multi'){const ts=G.mon.filter(m=>!m.dead&&(m.rx-h.x)**2+(m.rz-h.z)**2<64).sort((a,b)=>((a.rx-h.x)**2+(a.rz-h.z)**2)-((b.rx-h.x)**2+(b.rz-h.z)**2)).slice(0,3);for(const m of ts){const d=hd()*2.2;cdProj(G,h.x,h.z,m.rx,m.rz,0xffe07a,()=>{cdDeal(G,m,d);cdPop(m.rx,m.rz,fmt(Math.round(d)),'crit');cdBurst(G,m.rx,1,m.rz,0xffe07a,6,3)})}h.atkT=.4}
  else if(s.k==='piege'){cdHostCast(G,'gel',tx,tz,{rad:2.6,t:4});cdVfxL('ice',tx,tz)}
  else if(s.k==='volee'){cdVfxL('arrows',tx,tz);setTimeout(()=>{if(CG===G)cdAoe(G,tx,tz,3.2,4,0xffe07a)},300)}
  else if(s.k==='frappe'){const m=cdTgt(G,h.x,h.z,h.rng+.8);if(!m){G.ccd[j]=.5;return}const d=hd()*4.5;cdDeal(G,m,d);cdHostCast(G,'stunm',m.rx,m.rz,{mid:m.id,t:.6});cdPop(m.rx,m.rz,fmt(Math.round(d)),'crit');cdSwing(G,h,0xffd23f,1.5);cdBurst(G,m.rx,1,m.rz,0xffd23f,16,4);h.atkT=.4;G.r.impact.intensity=2.5;G.r.impact.position.set(m.rx,1.2,m.rz)}
  else if(s.k==='egide'){G.buf.ab=6;G.abs=h.max*.3;cdVfxL('shield',h.x,h.z)}
  else if(s.k==='lumiere'){if(G.net)lvCast(G.net,'fx',{k:'lumiere',id:cdId()});cdTeamFx('lumiere',cdId())}}
function cdVfxL(k,x,z){cdVfx(k,x,z);const G=CG;if(G&&G.net)lvCast(G.net,'vfx',{k,x:+x.toFixed(1),z:+z.toFixed(1)})}
function cdTeamFx(k,by){const G=CG;if(!G)return;const h=cdMine(G);
  if(k==='rage')G.buf.dmg=Math.max(G.buf.dmg,8);else if(k==='hate')G.buf.spd=Math.max(G.buf.spd,8);else if(k==='bouclier')G.buf.shd=Math.max(G.buf.shd,10);else if(k==='cri')G.buf.cri=Math.max(G.buf.cri,10);
  else if((k==='soin'||k==='mythe'||k==='lumiere')&&h&&!h.down){h.hp=Math.min(h.max,h.hp+h.max*(k==='mythe'?.5:k==='lumiere'?.25:.4))}
  if(k==='mythe')G.buf.dmg=Math.max(G.buf.dmg,10);
  const who=G.heroes[by],nm=(CDSP[k]||CDSP2[k]||{n:k}).n;if(by!==cdId()&&who)cdSay(`${who.n} : ${nm} !`,'good');if(h)cdVfx(k==='soin'||k==='mythe'||k==='lumiere'?'heal':k==='bouclier'?'shield':'buff',h.x,h.z)}
/* host: spells that change the monsters (freeze, stun, decoy, knock back) */
function cdCastHost(G,k,x,z,by,ry,rad,mid,t){const ic=m=>{if(m.cast){m.cast=null;const n=(G.heroes[by]||{}).n||'';if(G.net)lvCast(G.net,'intr',{n});cdIntr(n)}};
  if(k==='gel'){const R2=(rad||5)**2;for(const m of G.mon)if(!m.dead&&(m.x-x)**2+(m.z-z)**2<R2){m.fz=Math.max(m.fz,Math.min(5,t||4)*(CDMON[m.ty].boss?.5:1));ic(m)}}
  else if(k==='stunm'){const m=G.mon.find(q=>q.id===mid);if(m&&!m.dead){m.fz=Math.max(m.fz,Math.min(2,t||1.5)*(CDMON[m.ty].boss?.5:1));ic(m)}}
  else if(k==='leurre')G.decoy={x,z,t:6};
  else if(k==='belier'){const dx=Math.sin(ry||0),dz=Math.cos(ry||0);for(const m of G.mon)if(!m.dead&&(m.x-x)**2+(m.z-z)**2<12){const nx=m.x+dx*2.5,nz=m.z+dz*2.5;if(cdWalk(nx,nz,G)){m.x=nx;m.z=nz}}}}
function cdAllyVis(G){for(const a of G.allies)if(!a.vis&&!a.ld){a.ld=1;loadChar('Knight').then(g=>{if(CG!==G||a.t<=0){freeObj(g.scene);return}g.scene.scale.setScalar(.42);raidTint(g.scene,[.8,1,1.6]);G.r.sc.add(g.scene);const mx=new G.r.T.AnimationMixer(g.scene),acts={};for(const c of g.animations)acts[c.name]=mx.clipAction(c);a.vis={o:g.scene,mx,acts,cur:null};cdAnim(a.vis,'Idle')}).catch(()=>{})}}
/* ===== effects: glowing particles, projectiles with trails, ground runes, weapon swings ===== */
function cdSpr(G,col,sz,op){const T=G.r.T,s=new T.Sprite(new T.SpriteMaterial({map:G.r.glow,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op??1}));s.scale.setScalar(sz);G.r.sc.add(s);return s}
function cdBurst(G,x,y,z,col,n,sp){if(!G.r||G.fx.length>220)return;if(G.r.lite)n=Math.ceil(n/2);for(let i=0;i<n;i++){const s=cdSpr(G,col,.22+Math.random()*.2);s.position.set(x,y,z);const a=Math.random()*Math.PI*2,u=Math.random()*1.5+.5;
  G.fx.push({o:s,t:0,d:.35+Math.random()*.3,v:[Math.cos(a)*sp*(.4+Math.random()*.6),u*sp*.6,Math.sin(a)*sp*(.4+Math.random()*.6)],g:1})}}
function cdProj(G,x0,z0,x1,z1,col,hit,sz){if(!G.r){hit&&hit();return}const s=cdSpr(G,col,.55*(sz||1));s.position.set(x0,1,z0);const d=Math.hypot(x1-x0,z1-z0);G.fx.push({o:s,t:0,d:Math.max(.12,d/16),pj:[x0,z0,x1,z1],col,hit,tr:0})}
function cdTrail(G,x0,z0,x1,z1,col){for(let i=0;i<8;i++){const k=i/7,s=cdSpr(G,col,.5,.7);s.position.set(x0+(x1-x0)*k,.7,z0+(z1-z0)*k);G.fx.push({o:s,t:-i*.02,d:.4,fade:1})}}
function cdSwing(G,h,col,big){if(!G.r)return;const T=G.r.T,m=new T.Mesh(new T.TorusGeometry(.95*(big||1),.06,6,24,Math.PI*.9),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false}));
  m.position.set(h.x,.9,h.z);m.rotation.set(Math.PI/2,0,-h.ry+Math.PI*.05);G.r.sc.add(m);G.fx.push({o:m,t:0,d:.2,sw:1,s:.4})}
function cdRing(G,x,z,col,s,d,y){const T=G.r.T,m=new T.Mesh(new T.RingGeometry(.3,.55,40),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.position.set(x,y||.08,z);G.r.sc.add(m);G.fx.push({o:m,t:0,d,s})}
function cdVfx(k,x,z,x2,z2,c){const G=CG;if(!G||!G.r)return;
  if(k==='pj'||k==='pf'){if(isFinite(x2))cdProj(G,x,z,x2,z2,k==='pf'?0xff7a2e:(+c||0xffe07a),()=>cdBurst(G,x2,1,z2,k==='pf'?0xff7a2e:(+c||0xffe07a),k==='pf'?14:5,3),k==='pf'?1.6:1);return}
  const col={heal:0x7cff9a,shield:0x9ff4ff,buff:0xffd23f,boom:0xff7a2e,ice:0x9fe0ff,arrows:0xffe07a,decoy:0xff5bb8,holy:0xfff0a0,arcane:0xb07cff,whirl:0xffd0a0,meteor:0xff5b2e}[k]||0xffffff;
  if(k==='meteor'){const s=cdSpr(G,col,1.1);s.position.set(x+3,9,z-2);G.fx.push({o:s,t:0,d:.38,pj3:[x+3,9,z-2,x,0,z],col,hit:()=>{cdBurst(G,x,.4,z,col,20,5);cdRing(G,x,z,col,7,.5);G.r.impact.intensity=4;G.r.impact.position.set(x,1,z);sfx('boom')}});return}
  cdRing(G,x,z,col,k==='boom'||k==='arrows'?7:k==='ice'?9:k==='whirl'?6:4,k==='boom'?.5:.7);
  if(k==='heal'||k==='holy'||k==='shield'||k==='buff'){for(let i=0;i<14;i++){const s=cdSpr(G,col,.3);const a=i/14*Math.PI*2;s.position.set(x+Math.cos(a)*.7,.2,z+Math.sin(a)*.7);G.fx.push({o:s,t:-i*.02,d:.9,v:[0,2.2,0],fade:1})}}
  else if(k==='arrows'){for(let i=0;i<14;i++){const ax=x+(Math.random()-.5)*5,az=z+(Math.random()-.5)*5,s=cdSpr(G,col,.3);s.position.set(ax,6,az);G.fx.push({o:s,t:-Math.random()*.3,d:.35,v:[0,-17,0],fade:1})}}
  else cdBurst(G,x,.6,z,col,k==='boom'?24:k==='ice'?18:12,k==='boom'?6:4);
  if(k==='boom'){sfx('boom');G.r.impact.intensity=4;G.r.impact.position.set(x,1,z)}else if(k==='ice')sfx('weak')}
/* boss and champion: red runes on the ground before a heavy slam; step out of them */
/* boss tiers: Standard = 1 phase; Héroïque = shield transition at 60 % (kill the 4 guards) then phase 2; Mythique = phase 3 at 30 %.
   Phase mechanics by boss: runes to stand on (forced placement), an anvil mark to carry away from the group */
function cdBossPh(G,m,dt){const D=CDDIF.indexOf(G.dif),f=m.hp/m.max;m.ph=m.ph||1;
  if(D>=1&&m.ph===1&&f<.6){m.ph=2;m.inv=1;m.cast=null;cdSayAll(G,cdBossN(G)+' est invulnérable : tuez ses 4 gardes !','bad');sfx('boss');
    for(let k=0;k<4;k++){const a=k*1.57+.4,mm={id:G.mid++,ty:cdMi(G,k),grd:1,room:m.room,x:m.x+Math.cos(a)*3,z:m.z+Math.sin(a)*3,hp:m.max*.07,max:m.max*.07,dmg:m.dmg*.4,cd:1.5,fz:0,dead:false,sl:0};mm.rx=mm.x;mm.rz=mm.z;if(!cdWalk(mm.x,mm.z,G)){mm.x=m.x;mm.z=m.z;mm.rx=mm.x;mm.rz=mm.z}G.mon.push(mm);cdMonVis(G,mm)}}
  if(m.inv){m.fz=0;if(!G.mon.some(q=>q.grd&&!q.dead)){m.inv=0;m.castT=2.5;m.mechT=5;cdSayAll(G,'Le bouclier se brise ! Phase 2','good')}return}
  if(D>=2&&m.ph===2&&f<.3){m.ph=3;m.mechT=1.5;cdSayAll(G,cdBossN(G)+' se déchaîne !','bad');sfx('boss')}
  if(m.ph>=2){m.mechT=(m.mechT??5)-dt;if(m.mechT<=0){m.mechT=m.ph===3?9:13;cdBossMech(G,m)}}}
function cdBossMech(G,m){const hs=Object.values(G.heroes).filter(h=>!h.down);if(!hs.length)return;const forge=/Forge/.test(G.th.n),ice=/glac/i.test(G.th.n);
  if(forge||(!ice&&m.ph===2&&Math.random()<.5)){const h=hs[Math.floor(Math.random()*hs.length)];cdTeleAdd(G,{k:3,fo:h.id,x:h.x,z:h.z,r:2.4,d:4,dmg:m.dmg*3.2});cdSayAll(G,`Enclume sur ${h.n} : écarte-toi du groupe !`,'bad');return}
  const grp=G.tid;for(let k=0,t=0;k<3&&t<40;t++){const a=Math.random()*6.28,rr=2.5+Math.random()*3.5,x=m.x+Math.cos(a)*rr,z=m.z+Math.sin(a)*rr;if(cdRoomAt(G,x,z,0)!==m.room||!cdWalk(x,z,G))continue;cdTeleAdd(G,{k:2,grp,x,z,r:1.4,d:4.5,dmg:m.dmg*4});k++}
  cdSayAll(G,(ice?'Blizzard':'Souffle des morts')+' : placez-vous sur les runes vertes !','bad')}
function cdTeleVis(G,tl){if(!G.r)return;const T=G.r.T,g=new T.Group(),o=new T.Mesh(new T.RingGeometry(tl.r*.92,tl.r,48),new T.MeshBasicMaterial({color:[0xff2a1a,0x8a0020,0x4dff88,0xffa020][tl.k|0],transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));
  const f=new T.Mesh(new T.CircleGeometry(tl.r,48),new T.MeshBasicMaterial({color:[0xff3b20,0x6a0018,0x2bd66a,0xff8a10][tl.k|0],transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));o.rotation.x=f.rotation.x=-Math.PI/2;g.add(o);g.add(f);g.position.set(tl.x,.1,tl.z);G.r.sc.add(g);tl.vis={g,f}}
function cdTeleBoom(G,tl){if(tl.vis){freeObj(tl.vis.g);tl.vis=null}if(!G.r)return;cdBurst(G,tl.x,.3,tl.z,0xff5b2e,22,6);cdRing(G,tl.x,tl.z,0xff5b2e,tl.r*2.2,.45);G.r.impact.intensity=4;G.r.impact.position.set(tl.x,1,tl.z);sfx('boom');shake()}
function cdCoin(G,x,z){if(!G.r||G.r.lite)return;for(let i=0;i<3;i++){const s=cdSpr(G,0xffd23f,.28);s.position.set(x,.6,z);G.coins.push({o:s,t:0,v:[(Math.random()-.5)*3,4+Math.random()*2,(Math.random()-.5)*3]})}}
function cdPop(x,z,txt,cls){const G=CG;if(!G)return;const el=document.createElement('div');el.className='cdnum '+(cls||'');el.textContent=txt;$('cdfx').appendChild(el);G.pops.push({el,x,z,t:0,dx:(Math.random()-.5)*16});if(G.pops.length>26){const p=G.pops.shift();p.el.remove()}}
function cdSay(t,c){const el=$('cdmsg');if(!el)return;el.textContent=t;el.className='on '+(c||'');clearTimeout(cdSay.t);cdSay.t=setTimeout(()=>{el.className=''},1800)}
function cdGhostAllies(G,dt){for(const h of Object.values(G.heroes)){if(h.me)continue;const L=h.gal||[],gv=h.gv=h.gv||[];
    while(gv.length>L.length){const g=gv.pop();if(g.vis)freeObj(g.vis.o);g.gone=1}
    while(gv.length<L.length){const g={x:L[gv.length][0],z:L[gv.length][1],vis:null};gv.push(g);loadChar('Knight').then(c=>{if(CG!==G||g.gone){freeObj(c.scene);return}c.scene.scale.setScalar(.42);raidTint(c.scene,[.8,1,1.6]);G.r.sc.add(c.scene);const mx=new G.r.T.AnimationMixer(c.scene),acts={};for(const k of c.animations)acts[k.name]=mx.clipAction(k);g.vis={o:c.scene,mx,acts,cur:null};cdAnim(g.vis,'Idle')}).catch(()=>{})}
    const k=Math.min(1,dt*20);
    L.forEach(([x,z,ry,mv,atk],i)=>{const g=gv[i];const px=x,pz=z;if(Math.hypot(px-g.x,pz-g.z)>4){g.x=px;g.z=pz}else{g.x+=(px-g.x)*k;g.z+=(pz-g.z)*k}
      if(!g.vis)return;g.vis.o.position.set(g.x,0,g.z);g.vis.o.rotation.y=ry||0;cdAnim(g.vis,atk?'1H_Melee_Attack_Chop':mv?'Walking_A':'Idle');g.vis.mx.update(dt)})}}
function cdDropHero(G,id){const h=G.heroes[id];if(!h)return;if(h.vis)freeObj(h.vis.o);for(const g of h.gv||[]){g.gone=1;if(g.vis)freeObj(g.vis.o)}h.gv=[];if(h.bar)h.bar.remove();delete G.heroes[id];cdSay(`${h.n} a quitté le donjon`,'bad')}
/* ===== host: monster brains, boss slams, rooms waking up ===== */
function cdHostStep(G,dt){const hs=Object.values(G.heroes).filter(h=>!h.down);if(G.decoy){G.decoy.t-=dt;if(G.decoy.t<=0)G.decoy=null}
  for(const h of hs){const ri=cdRoomAt(G,h.x,h.z,5.2);if(ri>=0){G.seen[ri]=1;if(!G.spawned[ri])cdRoomSpawn(G,ri)}else cdCorr(G,h);
    if(h.role==='tank'){h.tauntT=(h.tauntT??2)-dt;if(h.tauntT<=0){h.tauntT=6/cdFvM(G);let n=0;for(const m of G.mon)if(!m.dead&&(m.x-h.x)**2+(m.z-h.z)**2<36){m.tg2={id:h.id,t:4};n++;if(cdTal(h,'tank',0)&&!CDMON[m.ty].boss)m.fz=Math.max(m.fz,.5)}if(n&&cdTal(h,'tank',0))cdFv(3);if(n){if(h.me)cdVfx('shield',h.x,h.z);else if(G.net)lvCast(G.net,'vfx',{k:'shield',x:+h.x.toFixed(1),z:+h.z.toFixed(1)})}}}}
  for(const m of G.mon){if(m.dead)continue;const E=CDMON[m.ty];m.chg=0;if(m.fz>0){m.fz-=dt;continue}
    if(m.tg2){m.tg2.t-=dt;if(m.tg2.t<=0)m.tg2=null}const tt=m.tg2&&G.heroes[m.tg2.id];let tg=null,bd=1e9;if(tt&&!tt.down){tg=tt;bd=(tt.x-m.x)**2+(tt.z-m.z)**2}else if(G.decoy&&(G.decoy.x-m.x)**2+(G.decoy.z-m.z)**2<64)tg={x:G.decoy.x,z:G.decoy.z,decoy:1};else{let bt=-1;const ag=m.ag>0;if(ag)m.ag-=dt;for(const h of hs){const d=(h.x-m.x)**2+(h.z-m.z)**2;if(d>=(ag?24*24:14*14)||(!ag&&cdRoomAt(G,h.x,h.z,7)!==m.room))continue;const th=(m.thr&&m.thr[h.id]||0)+(h.c==='guerrier'?1:0)-d*.01;if(th>bt){bt=th;bd=d;tg=h}}}
    for(const a of G.allies)if(a.t>0){const d=(a.x-m.x)**2+(a.z-m.z)**2;if(d<bd&&d<4){bd=d;tg={x:a.x,z:a.z,ally:a}}}
    m.mv=false;if(!tg)continue;if(!tg.decoy&&!tg.ally)m.ag=8;const dx=tg.x-m.x,dz=tg.z-m.z,d=Math.hypot(dx,dz);m.ry=Math.atan2(dx,dz);
    /* slam: the boss (and the side-room champion) marks the ground under a hero, then strikes */
    if(m.sl&&!tg.decoy&&!tg.ally){m.slT=(m.slT??m.sl)-dt;if(m.slT<=0){m.slT=m.sl*(m.hp<m.max*.3?.65:1);const r=E.boss?2.8:2.1;G.tele.push({id:G.tid++,x:tg.x,z:tg.z,r,t:0,d:1.6,dmg:m.dmg*2.6});cdTeleVis(G,G.tele[G.tele.length-1]);m.chg=1}}
    if(m.af==='fonce'&&!tg.decoy&&!tg.ally){if(m.dsh>0){m.dsh-=dt;const s=10*dt,nx=m.x+m.dsx*s,nz=m.z+m.dsz*s;if(cdWalk(nx,nz,G,cdHit(m.x,m.z,G))){m.x=nx;m.z=nz}else m.dsh=0;m.chg=1;m.mv=true;
        if(!m.dhit&&(tg.x-m.x)**2+(tg.z-m.z)**2<1.6){m.dhit=1;if(tg.id===cdId())cdHurt(m.dmg*1.6,m.id);else if(G.net)lvCast(G.net,'hit',{to:tg.id,d:Math.round(m.dmg*1.6),m:m.id})}continue}
      if(m.cw>0){m.cw-=dt;if(m.cw<=0){const l=Math.hypot(dx,dz)||1;m.dsx=dx/l;m.dsz=dz/l;m.dsh=.5;m.dhit=0}continue}
      m.chT=(m.chT??3)-dt;if(m.chT<=0&&d>2.6&&d<9){m.chT=5.5;m.cw=.55;continue}}
    if(E.boss)cdBossPh(G,m,dt);
    /* 1.48: each boss has its own signature attack, at every difficulty */
    if(E.boss&&m.dash){m.dash.t-=dt;if(m.dash.t<=0){if(cdWalk(m.dash.x,m.dash.z,G)){m.x=m.dash.x;m.z=m.dash.z}m.dash=null;m.chg=1}else continue}
    if(E.boss&&!m.inv&&!m.cast&&typeof cdBossSig==='function'){m.sigT=(m.sigT??7)-dt;if(m.sigT<=0){m.sigT=m.ph>1?9:12;try{cdBossSig(G,m,hs)}catch(e){console.error(e)}}}
    if(E.boss&&!m.sum&&G.dif===CDDIF[0]&&m.hp<m.max*.5){m.sum=1;cdSay(cdBossN(G)+' appelle ses gardes !','bad');for(let k=0;k<3;k++){const a=k*2.1,mm={id:G.mid++,ty:G.th.mi?cdMi(G,k):k?'min':'mag',room:m.room,x:m.x+Math.cos(a)*2.5,z:m.z+Math.sin(a)*2.5,hp:m.max*.08,max:m.max*.08,dmg:m.dmg*.45,cd:1.5,fz:0,dead:false,sl:0};mm.rx=mm.x;mm.rz=mm.z;if(cdWalk(mm.x,mm.z,G)){G.mon.push(mm);cdMonVis(G,mm)}}}
    const sp=E.sp*1.25*(E.boss&&m.hp<m.max*.25?1.35:1);
    if(d>E.rng*.9){let ax=dx,az=dz;/* chasing a hero out of the room: line up with the doorway first, so the monster does not rub against the wall */
      if(m.ag>0&&!tg.decoy&&!tg.ally&&G.map.rooms[m.room]&&cdRoomAt(G,tg.x,tg.z,5.5)!==m.room){const o=G.map.rooms[m.room],cx=cdRX(o),cz=cdRZ(o);if(cdRoomAt(G,m.x,m.z,5.5)===m.room){if(Math.abs(tg.x-cx)>=Math.abs(tg.z-cz)){if(Math.abs(m.z-cz)>.6){ax=Math.sign(tg.x-m.x)*.6;az=cz-m.z}}else if(Math.abs(m.x-cx)>.6){ax=cx-m.x;az=Math.sign(tg.z-m.z)*.6}}}
      const al=Math.hypot(ax,az)||1,s=sp*dt/al,nx=m.x+ax*s,nz=m.z+az*s;const ig=cdHit(m.x,m.z,G);if(cdWalk(nx,nz,G,ig)){m.x=nx;m.z=nz}else if(cdWalk(nx,m.z,G,ig))m.x=nx;else if(cdWalk(m.x,nz,G,ig))m.z=nz;else{const a=Math.random()*6.28,sx=m.x+Math.cos(a)*.15,sz=m.z+Math.sin(a)*.15;if(cdWalk(sx,sz,G,ig)){m.x=sx;m.z=sz}}m.mv=true}
    if((E.boss||m.el)&&!m.inv){if(m.cast){m.cast.t+=dt;if(m.cast.t>=m.cast.d){const c=m.cast;m.cast=null;
        if(c.k==='march'){m.hp=Math.min(m.max,m.hp+m.max*.12);cdSay(G.th.bn?cdBossN(G)+' se soigne !':'Marche des morts : le Roi se soigne !','bad');for(let k=0;k<2;k++){const mm={id:G.mid++,ty:G.th.mi?cdMi(G,k):'min',room:m.room,x:m.x+(k?2:-2),z:m.z+1.5,hp:m.max*.06,max:m.max*.06,dmg:m.dmg*.4,cd:1.5,fz:0,dead:false,sl:0};mm.rx=mm.x;mm.rz=mm.z;if(cdWalk(mm.x,mm.z,G)){G.mon.push(mm);cdMonVis(G,mm)}}}
        else{cdSay('Hurlement !','bad');cdVfx('boom',m.x,m.z);for(const h of Object.values(G.heroes))if(!h.down&&(h.x-m.x)**2+(h.z-m.z)**2<42){if(h.me)cdHurt(m.dmg*3.5,m.id,1);else if(G.net)lvCast(G.net,'hit',{to:h.id,d:Math.round(m.dmg*3.5),k:1})}}}
        continue}
      m.castT=(m.castT??(E.boss?9:7))-dt;if(m.castT<=0){m.castT=E.boss?13:11;m.cast={k:E.boss?'march':'howl',t:0,d:E.boss?2.8:2.2};cdSay((E.boss?(G.th.bn?cdBossN(G)+' se prépare':'Le Roi incante'):'Le champion incante')+' : interromps-le !','bad');sfx('boss')}}
    m.cd-=dt;if(!(m.wu>0)&&d<=E.rng&&m.cd<=0){m.cd=E.boss?1.6:1.3+Math.random()*.4;m.wu=E.boss?.6:.42}if(m.wu>0){m.wu-=dt;if(m.wu>0)continue;m.wu=0;if(d>E.rng*1.35)continue;m.atk=1;if(tg.decoy||tg.ally)continue;const dmg=m.dmg*(.85+Math.random()*.3);
      if(E.bolt)cdProj(G,m.x,m.z,tg.x,tg.z,E.bolt,null);if(tg.id===cdId())setTimeout(()=>cdHurt(dmg,m.id),E.bolt?250:120);else if(G.net)lvCast(G.net,'hit',{to:tg.id,d:Math.round(dmg),m:m.id})}}
  if(G.af.has('volc')){G.volT=(G.volT??8)-dt;if(G.volT<=0){G.volT=7+Math.random()*3;for(const h of hs){const ri=cdRoomAt(G,h.x,h.z,5.5);if(ri<0||G.clr[ri])continue;const tl={id:G.tid++,x:h.x,z:h.z,r:1.6,t:0,d:1.6,dmg:h.max*.18};G.tele.push(tl);cdTeleVis(G,tl)}}}
  const hit=(h,d)=>{if(h.me)cdHurt(d,0,1);else if(G.net)lvCast(G.net,'hit',{to:h.id,d:Math.round(d),k:1})},inR=(h,t)=>(h.x-t.x)**2+(h.z-t.z)**2<t.r*t.r;
  for(let i=G.tele.length-1;i>=0;i--){const tl=G.tele[i];tl.t+=dt;
    if(tl.k===1){for(const m of G.mon)if(!m.dead&&!CDMON[m.ty].boss&&inR(m,tl))m.hp=Math.min(m.max,m.hp+m.max*.05*dt)}
    if(tl.k===3&&tl.t<tl.d-.7){const h=G.heroes[tl.fo];if(h&&!h.down){tl.x=h.x;tl.z=h.z;if(tl.vis)tl.vis.g.position.set(tl.x,.1,tl.z)}}
    if(tl.t>=tl.d){const hs=Object.values(G.heroes).filter(h=>!h.down);
      if(tl.k===2){if(!G.runeDone[tl.grp]){G.runeDone[tl.grp]=1;const rs=G.tele.filter(q=>q.grp===tl.grp);for(const h of hs)if(!rs.some(q=>inR(h,q)))hit(h,tl.dmg)}}
      else if(tl.k===3){const ins=hs.filter(h=>inR(h,tl));if(ins.length>1)for(const h of ins)hit(h,tl.dmg);else for(const h of ins)hit(h,tl.dmg*.35)}
      else if(!tl.k)for(const h of hs)if(inR(h,tl))hit(h,tl.dmg);
      tl.done=1;if(tl.k===1){if(tl.vis){freeObj(tl.vis.g);tl.vis=null}}else cdTeleBoom(G,tl);G.tele.splice(i,1)}}
  const L=G.mon.filter(m=>!m.dead);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),mn=CDMON[a.ty].boss||CDMON[b.ty].boss?1.4:.8;if(d<mn&&d>.001){const p=(mn-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p}}
  if(G.trp)cdTrapMon(G);
  if(G.spk)for(const sp of G.spk){const ph=(G.t+sp.ph)%3.6,cyc=Math.floor((G.t+sp.ph)/3.6);if(ph<=2.9)continue;for(const m of G.mon)if(!m.dead&&(sp.x-m.x)**2+(sp.z-m.z)**2<1.1&&m.spk!==cyc+sp.x){m.spk=cyc+sp.x;cdDmgMon(G,m.id,m.max*.1,'')}}
  for(const i in G.spawned)cdRoomCheck(G,+i);
  if(!hs.length&&(G.n>1||G.selfRev<=0)){if(G.net)lvCast(G.net,'end',{win:0});cdEnd(false,'Toute l\'équipe est tombée…')}}
/* quality guard: below ~40 images a second for 2 s the sharpness steps down (never under 1), then shadows go;
   after 6 s of easy frames it steps back up. Nothing is capped: a 120/144 Hz screen gets all its frames. */
/* steps, from the cheapest loss to the most visible: sharpness down to 1, shadows off, 2 torch lights instead of 4,
   then the image drawn smaller and stretched (down to 60 %). Each step waits 1.5 s of slow frames; 6 s of easy frames climb back one step. */
/* a browser drawing without the graphics card (hardware acceleration off, or a blocked driver) cannot reach 60: say it once */
let GPUW=0;function gpuSoft(R){if(GPUW||navigator.webdriver)return;try{const gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),n=x?String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';
  if(/swiftshader|llvmpipe|software|microsoft basic/i.test(n)){GPUW=1;showModal(`<h2>Carte graphique non utilisée</h2><p>Ton navigateur dessine le jeu sans la carte graphique, donc la 3D ne peut pas être fluide.</p><p class="note">Dans Chrome : Paramètres → Système → active « Utiliser l'accélération graphique si disponible », puis relance Chrome.</p><button class="big" data-close>Compris</button>`)}}catch(e){}}
function cdQuality(G,raw){const q=G.q,r=G.r;if(!q||!r||!r.R)return;q.ema=q.ema*.9+Math.min(.1,raw)*.1;q.st=q.st||0;
  if(q.ema>1/45){q.lo+=raw;q.hi=0}else if(q.ema<1/57){q.hi+=raw;q.lo=0}else q.lo=q.hi=0;
  const mat=()=>r.sc.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});
  const tor=n=>{(r.torch||[]).forEach((L,i)=>{L.visible=i<n});mat()};
  if(q.lo>1.5){q.lo=0;
    if(q.pr>1){q.pr=Math.max(1,q.pr-.25);r.R.setPixelRatio(q.pr)}
    else if(r.R.shadowMap.enabled){q.nosh=1;r.R.shadowMap.enabled=false;mat()}
    else if(!q.t2){q.t2=1;tor(2)}
    else if(q.pr>.6){q.pr=Math.max(.6,+(q.pr-.1).toFixed(2));r.R.setPixelRatio(q.pr)}}
  else if(q.hi>6){q.hi=0;
    if(q.pr<1){q.pr=Math.min(1,+(q.pr+.1).toFixed(2));r.R.setPixelRatio(q.pr)}
    else if(q.t2){q.t2=0;tor(9)}
    else if(q.nosh&&!q.lite){q.nosh=0;r.R.shadowMap.enabled=true;r.R.shadowMap.needsUpdate=true;mat()}
    else if(q.pr<q.prMax){q.pr=Math.min(q.prMax,q.pr+.25);r.R.setPixelRatio(q.pr)}}}
function cdLoop(now){const G=CG;if(!G||G.over)return;/* 1.47.5 (phone heat): never more than 60 images a second, even on 120 Hz screens */if(now-(G.lf||0)<14){requestAnimationFrame(cdLoop);return}G.lf=now;const raw=(now-G.last)/1000;if(G.slo>0)G.slo-=raw;const dt=Math.min(.05,raw)*(G.slo>0?.35:1);G.last=now;if(raw<.5)cdQuality(G,raw);G.t+=dt;const me=cdMine(G);G.stun=Math.max(0,(G.stun||0)-dt);
  if(me&&!me.down&&G.dashT>0){G.dashT-=dt;const s=15*dt,nx=me.x+G.dashX*s,nz=me.z+G.dashZ*s,ig=cdHit(me.x,me.z,G);if(cdWalk(nx,nz,G,ig)){me.x=nx;me.z=nz}else if(cdWalk(nx,me.z,G,ig))me.x=nx;else if(cdWalk(me.x,nz,G,ig))me.z=nz;else G.dashT=0}
  if(G.dashCd>0)G.dashCd-=dt;if(G.slowT>0)G.slowT-=dt;if(G.cmb&&G.t-G.cmbT>1){G.cmb=0;cdComboUi(G)}
  if(me&&!me.down&&!(G.dashT>0)){let ix=0,iz=0;if(G.joy){ix=G.joy.x;iz=G.joy.y}const K=G.keys;if(K.l)ix-=1;if(K.r)ix+=1;if(K.u)iz-=1;if(K.d)iz+=1;const il=Math.hypot(ix,iz);
    me.mv=il>.15;if(me.mv){G.calm=!G.mon.some(m=>!m.dead&&(m.rx-me.x)**2+(m.rz-me.z)**2<144);const sp=3.9*(G.buf.spd>0?1.4:1)*(G.calm?1.2:1)*(G.slowT>0?.6:1)*(1+(me.ps||0)*.5)*Math.min(1,il)*dt;if(G.calm&&G.r&&Math.random()<dt*6)cdBurst(G,me.x,.12,me.z,0xd8c8a8,1,1);ix/=Math.max(1,il);iz/=Math.max(1,il);const nx=me.x+ix*sp,nz=me.z+iz*sp;
      const ig=cdHit(me.x,me.z,G);if(cdWalk(nx,nz,G,ig)){me.x=nx;me.z=nz}else if(cdWalk(nx,me.z,G,ig))me.x=nx;else if(cdWalk(me.x,nz,G,ig))me.z=nz;me.ry=Math.atan2(ix,iz)}
    if(!G.mon.some(m=>!m.dead&&(m.rx-me.x)**2+(m.rz-me.z)**2<144)&&me.hp<me.max){me.hp=Math.min(me.max,me.hp+me.max*.06*dt);G.ooc=1}else G.ooc=0;
    me.atkCd-=dt*(G.buf.spd>0?1.5:1);if(me.atkCd<=0){const m=cdTgt(G,me.x,me.z,me.rng);if(m){me.atkCd=(me.c==='guerrier'?.62:.75)/(1+.05*(G.frz&&G.frz.t>G.t?G.frz.n:0));cdStrike(G,false);
      if(me.role==='dps'){if(cdTal(me,'dps',0))m.mk=G.t+4;if(cdTal(me,'dps',1)&&(G.host?m.hp/m.max:(m.hpF??1))<.2){const dx=cdHeroDmg(G);cdDeal(G,m,dx);cdPop(m.rx,m.rz,'Exécution '+fmt(Math.round(dx)),'crit')}
        if(cdTal(me,'dps',2)&&!(G.csT>G.t)&&(m.cast||m.cp)){G.csT=G.t+20;cdHostCast(G,'stunm',m.rx,m.rz,{mid:m.id,t:.3})}if(cdTal(me,'dps',3))G.frz={n:Math.min(5,(G.frz&&G.frz.t>G.t?G.frz.n:0)+1),t:G.t+6}}
      if(me.role==='dps'&&G.fv>=50){const m2=G.mon.find(q=>!q.dead&&q!==m&&(q.rx-me.x)**2+(q.rz-me.z)**2<(me.rng+1)**2);if(m2){const d2=cdHeroDmg(G)*.6;cdDeal(G,m2,d2);cdPop(m2.rx,m2.rz,fmt(Math.round(d2)),'al')}}}}
    if(me.role==='heal'){G.roleT-=dt;if(G.roleT<=0){G.roleT=3/cdFvM(G);const hs2=Object.values(G.heroes).filter(h=>!h.down&&(h.x-me.x)**2+(h.z-me.z)**2<81).map(h=>[h,h.me?h.hp/h.max:h.hpF]).filter(x=>x[1]<.98).sort((a,b)=>a[1]-b[1]).slice(0,(G.fv>=50?2:1)+(cdTal(me,'heal',0)?1:0));if(hs2.length&&cdTal(me,'heal',2)&&Math.random()<.3)cdFv(2);const eg=cdTal(me,'heal',1)?1:0,pu=cdTal(me,'heal',3)?1:0;
      for(const [h] of hs2){const f=.09*cdFvM(G);if(h.me){h.hp=Math.min(h.max,h.hp+h.max*f*(1-(G.nec||0)));if(eg)G.buf.shd=Math.max(G.buf.shd,1.2);if(pu)G.nec=0;cdPop(h.x,h.z,'+'+fmt(Math.round(h.max*f)),'heal')}else if(G.net)lvCast(G.net,'heal',{to:h.id,f:+f.toFixed(3),eg,pu});cdVfx('heal',h.x,h.z)}}}
    for(const [ri,c] of Object.entries(G.r&&G.r.chests||{}))if(c.visible&&!G.chest[ri]&&(c.position.x-me.x)**2+(c.position.z-me.z)**2<6.5){G.chest[ri]=1;G.lids=G.lids||[];{const lid=c.getObjectByName('chest_gold_lid');if(lid)G.lids.push({o:lid,t:0})}setTimeout(()=>{if(CG===G&&!G.over){if(G.map.rooms[ri]&&G.map.rooms[ri].t==='secret'){dgLoot(G,'secret');if(Math.random()<.5)dgLoot(G,'chest')}else if(Math.random()<.5)dgLoot(G,'chest');else cdSay('Le coffre ne contenait que des potions…','bad')}},450);G.e=G.em;me.hp=Math.min(me.max,me.hp+me.max*.3);G.loot++;G.pot=Math.min(5,G.pot+2);cdSay('Trésor : +2 potions, énergie pleine, butin bonus !','good');sfx('chest');cdBurst(G,c.position.x,1,c.position.z,0xffd23f,26,5)}}
  if(me&&!me.down&&G.trp)cdTrapMe(G,me,dt);
  if(me&&!me.down)cdSecNear(G,me);
  if(me&&!G.over)cdCoach(G,me,dt);
  if(me&&!me.down&&G.spk)for(const sp of G.spk){const ph=(G.t+sp.ph)%3.6,cyc=Math.floor((G.t+sp.ph)/3.6);if(ph>2.9&&(sp.x-me.x)**2+(sp.z-me.z)**2<1.1&&sp.cy.me!==cyc){sp.cy.me=cyc;cdHurt(me.max*.12,0,1);cdSay('Aïe, des piques !','bad');sfx('crit')}}
  G.potCd=Math.max(0,G.potCd-dt);if(me&&!me.down&&G.hot>0){G.hot-=dt;me.hp=Math.min(me.max,me.hp+me.max*.03*dt)}
  for(let i=G.orbs.length-1;i>=0;i--){const o=G.orbs[i];o.t+=dt;o.o.rotation.y+=dt*2;o.o.position.y=.2+Math.sin(o.t*3)*.08;o.g.material.opacity=.4+.2*Math.sin(o.t*4);
    if(me&&!me.down&&(o.x-me.x)**2+(o.z-me.z)**2<1){if(o.cor&&me.role!=='heal'){cdHurt(me.max*.12,0,0);cdSay('Potion corrompue !','bad')}else if(G.pot<5){G.pot++;cdSay(o.cor?'Potion purifiée : +1 potion':'+1 potion','good')}else{me.hp=Math.min(me.max,me.hp+me.max*.15);cdPop(me.x,me.z,'+'+fmt(Math.round(me.max*.15)),'heal')}sfx('coin');freeObj(o.o);freeObj(o.g);G.orbs.splice(i,1)}
    else if(o.t>40){freeObj(o.o);freeObj(o.g);G.orbs.splice(i,1)}}
  if(me&&!me.down&&me.hp<me.max*.4){G.hbT=(G.hbT||0)-dt;if(G.hbT<=0){G.hbT=me.hp<me.max*.2?.6:.9;cdBeat()}}
  if(me){const ri2=cdRoomAt(G,me.x,me.z,5.5);if(ri2>=0&&G.map.rooms[ri2].t==='boss')cdHorrorBoss()}
  for(const h of Object.values(G.heroes)){if(h.down&&!h._wd)G.deaths++;h._wd=h.down}
  if(G.nec>0){G.necT-=dt;if(G.necT<=0)G.nec=Math.max(0,G.nec-.15*dt)}
  if(me&&G.ooc)G.fv=Math.max(0,G.fv-2*dt);
  if(me&&!me.down)for(const tl of G.tele){if(tl.fvd)continue;const inside=(tl.x-me.x)**2+(tl.z-me.z)**2<tl.r*tl.r,k=tl.t/tl.d;if(inside&&k>.5)tl.wi=1;else if(!inside&&tl.wi&&k>.85){tl.fvd=1;cdFv(5,'(esquive)')}}
  if(me&&me.down){G.downT+=dt;let near=false;for(const h of Object.values(G.heroes))if(!h.me&&!h.down&&(h.x-me.x)**2+(h.z-me.z)**2<2.4)near=true;
    if(near)G.revT+=dt;const solo=G.n===1;if(G.revT>=2.5||(solo&&G.selfRev>0&&G.downT>6)){if(G.revT>=2.5)cdFv(10,'(relevé)');else G.selfRev--;me.down=false;me.hp=me.max*.4;cdSay('Tu te relèves !','good');sfx('claim');cdVfx('holy',me.x,me.z)}
    else if(solo&&G.selfRev<=0&&!G.net&&G.downT>1.5){cdEnd(false,'Ton héros est tombé…');return}}
  G.tapCd-=dt;G.e=Math.min(G.em,G.e+dt*.6);for(const k in G.buf)G.buf[k]=Math.max(0,G.buf[k]-dt);for(const j in G.cast)G.cast[j]=Math.max(0,G.cast[j]-dt);G.ccd=G.ccd.map(v=>Math.max(0,v-dt));G.spin=Math.max(0,(G.spin||0)-dt);
  for(let i=G.dots.length-1;i>=0;i--){const o=G.dots[i];o.t-=dt;o.a=(o.a||0)+o.d*dt;if(o.a>o.d*.5){cdDeal(G,o.m,o.a);cdPop(o.m.rx,o.m.rz,fmt(Math.round(o.a)),'burn');o.a=0}if(o.t<=0||o.m.dead)G.dots.splice(i,1)}
  for(const a of G.allies){if(a.t<=0)continue;a.t-=dt;const m=cdNear(G,a.x,a.z,9);if(m){const dx=m.rx-a.x,dz=m.rz-a.z,d=Math.hypot(dx,dz);a.ry=Math.atan2(dx,dz);if(d>1.2){a.x+=dx/d*3*dt;a.z+=dz/d*3*dt;a.mv=1}else{a.mv=0;a.cd-=dt;if(a.cd<=0){a.cd=1;const d2=cdHeroDmg(G)*.6;cdDeal(G,m,d2);cdPop(m.rx,m.rz,fmt(Math.round(d2)),'al');a.atk=.3}}}
    else if(me){const dx=me.x+1-a.x,dz=me.z+1-a.z,d=Math.hypot(dx,dz);a.mv=d>1;if(d>1){a.x+=dx/d*3*dt;a.z+=dz/d*3*dt;a.ry=Math.atan2(dx,dz)}}
    if(a.t<=0&&a.vis){freeObj(a.vis.o);a.vis=null}}
  if(G.host)cdHostStep(G,dt);if(G.over)return;
  if(G.net){G.pT-=dt;if(G.pT<=0&&me){const moved=Math.hypot(me.x-(G.lpx??me.x),me.z-(G.lpz??me.z))>.01;const el=Math.max(.03,G.t-(G.lpt??G.t-.1));const vx=moved?(me.x-G.lpx)/el:0,vz=moved?(me.z-G.lpz)/el:0;
    const myAl=G.allies.filter(a=>a.t>0);
    if(!moved&&!me.atkF&&!myAl.length&&G.t-(G.lpt??-9)<.4){G.pT=.066}else{
    G.pT=.066;G.lpx=me.x;G.lpz=me.z;G.lpt=G.t;G.pn=(G.pn||0)+1;lvCast(G.net,'p',{id:cdId(),n:G.pn,al:myAl.slice(0,6).map(a=>[+a.x.toFixed(2),+a.z.toFixed(2),+(a.ry||0).toFixed(2),a.mv?1:0,a.atk>0?1:0]),vx:+vx.toFixed(2),vz:+vz.toFixed(2),x:+me.x.toFixed(2),z:+me.z.toFixed(2),r:+me.ry.toFixed(2),h:+(me.hp/me.max).toFixed(3),dn:me.down?1:0,mv:me.mv?1:0,a:me.atkF?1:0,b:(G.buf.dmg>0?1:0)|(G.buf.shd>0||G.buf.ab>0?2:0)|(G.buf.spd>0?4:0)});me.atkF=0}}
    G.dqT-=dt;if(G.dqT<=0&&G.dq.length&&!G.host){G.dqT=.15;const agg={};for(const [id,d] of G.dq)agg[id]=(agg[id]||0)+d;G.dq=[];lvCast(G.net,'dmg',{id:cdId(),l:Object.entries(agg).map(([id,d])=>[+id,d])})}
    if(G.host){G.sT-=dt;if(G.sT<=0){G.sT=.1;lvCast(G.net,'s',{c:Object.keys(G.clr).map(Number),sp:Object.keys(G.spawned).map(Number),m:G.mon.filter(m=>!m.dead).map(m=>[m.id,m.ty,Math.round(m.x*10),Math.round(m.z*10),Math.round(m.hp/m.max*1000),(m.fz>0?1:0)|(m.atk?2:0)|(m.el?4:0)|(m.chg?8:0)|(m.inv?16:0)|(m.wu>0||m.cw>0?32:0)|(m.af?(m.af==='fonce'?64:m.af==='double'?128:256):0),m.cast?Math.round(m.cast.t/m.cast.d*100)+(m.cast.k==='march'?1000:0):0]),
        tl:G.tele.map(t=>[t.id,Math.round(t.x*10),Math.round(t.z*10),Math.round(t.r*10),Math.round(t.t*10),Math.round(t.d*10),t.k|0])});for(const m of G.mon)m.atk=0}
      const now2=Date.now();for(const h of Object.values(G.heroes))if(!h.me&&now2-h.seen>9000)cdDropHero(G,h.id)}
    else if(Date.now()-(G.seenH||Date.now())>9000&&G.t>10){cdEnd(false,'Connexion perdue avec le chef du groupe.');return}
    if(!G.host&&!G.seenH)G.seenH=Date.now();
    if(!G.host)for(const h of Object.values(G.heroes)){const ri=cdRoomAt(G,h.x,h.z,5.2);if(ri>=0)G.seen[ri]=1}}
  cdDraw(G,dt);requestAnimationFrame(cdLoop)}
function cdDraw(G,dt){const r=G.r;if(!r)return;const me=cdMine(G),T=r.T;if(G.lids)for(const l of G.lids)if(l.t<1){l.t=Math.min(1,l.t+dt*2.2);l.o.rotation.x=-1.9*(1-(1-l.t)**3)}
  for(const h of Object.values(G.heroes)){if(!h.me){/* 1.47.4: the ally is drawn where he is now (last position + speed × (time since it came + 0.08 s for the trip), at most 0.32 s ahead), not where he was */
    const age=h.rt?Math.min(.32,.08+(performance.now()-h.rt)/1000):0,px=h.tx+(h.mv?(h.vx||0)*age:0),pz=h.tz+(h.mv?(h.vz||0)*age:0),d=Math.hypot(px-h.x,pz-h.z);
    if(d>4){h.x=px;h.z=pz}else{const k=Math.min(1,dt*24);h.x+=(px-h.x)*k;h.z+=(pz-h.z)*k}}const v=h.vis;if(!v)continue;v.o.position.set(h.x,0,h.z);
    const spin=h.me&&G.spin>0;v.o.rotation.y=spin?v.o.rotation.y+dt*28:v.o.rotation.y+((h.ry-v.o.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*12);v.o.rotation.z=h.down?Math.PI/2:0;v.o.position.y=h.down?.3:0;if(h.me){if(G.dashT>0){G.rollA=(G.rollA||0)+dt*25;v.o.rotation.x=G.rollA;v.o.position.y=.35;if(Math.random()<.4)cdBurst(G,h.x,.15,h.z,0xd8c8a8,2,1.5)}else if(v.o.rotation.x){v.o.rotation.x=0}}
    h.atkT=Math.max(0,(h.atkT||0)-dt);cdAnim(v,h.down?'Idle':h.atkT>0&&v.atk?v.atk:h.mv?'Walking_A':'Idle');v.mx.update(dt*(G.buf.spd>0&&h.me?1.4:1)*(h.me&&G.calm&&h.mv?1.45:1));
    if(v.halo){v.halo.material.opacity=.32+.12*Math.sin(G.t*2.4+h.x);v.ring.rotation.z+=dt*.8;v.ring.material.opacity=.4+.15*Math.sin(G.t*3)}
    if(v.aura){const b=h.me?(G.buf.dmg>0||G.buf.cri>0?1:0)|(G.buf.shd>0||G.buf.ab>0?2:0)|(G.buf.spd>0?4:0):h.bf|0;v.aura.material.opacity=b?.55+.15*Math.sin(G.t*6):0;v.aura.material.color.setHex(b&1?0xff5b3b:b&2?0x7ce8ff:0xffd23f)}}
  for(const m of G.mon){if(!G.host){const k=Math.min(1,dt*9);const ox=m.rx,oz=m.rz;m.rx+=(m.x-m.rx)*k;m.rz+=(m.z-m.rz)*k;m.mv=Math.hypot(m.rx-ox,m.rz-oz)>dt*.3}else{m.rx=m.x;m.rz=m.z}
    const v=m.vis;if(!v)continue;if(m.dead){m.dieT=(m.dieT||0)+dt;v.o.rotation.x=-Math.min(1.45,m.dieT*5);v.o.position.y=Math.max(-1.2,-(m.dieT-.35)*2.4)*(m.dieT>.35?1:0);if(m.dieT<.05)cdBurst(G,m.rx,.6,m.rz,0xd8d0c0,10,3);if(m.dieT>.9){freeObj(v.o);m.vis=null;if(m.bar){m.bar.remove();m.bar=null}}continue}
    v.o.position.set(m.rx,0,m.rz);if(m.ry!=null&&G.host)v.o.rotation.y=m.ry;else if(me){const ty=Math.atan2(me.x-m.rx,me.z-m.rz);v.o.rotation.y+=((ty-v.o.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*8)}
    if(m.atk&&G.host){m.atkT=.55;if(!G.net)m.atk=0}if(m.atkT>0&&!m.atkS){m.atkS=1;if(v.acts.Atk){v.acts.Atk.reset();v.cur&&v.cur!==v.acts.Atk&&v.cur.fadeOut(.08);v.acts.Atk.fadeIn(.08).play();v.cur=v.acts.Atk}}
    m.atkT=Math.max(0,(m.atkT||0)-dt);if(m.atkT<=0)m.atkS=0;
    m.riseY=Math.min(0,(m.riseY??0)+dt*4.2);v.o.position.y=m.riseY+(v.fly?v.fly+.15*Math.sin(G.t*5+m.id):0);
    const hf=m.hpF??(m.max?m.hp/m.max:1);if(m.lhp!=null&&hf<m.lhp-.001)m.hitT=.22;m.lhp=hf;m.hitT=Math.max(0,(m.hitT||0)-dt);v.o.rotation.x=m.hitT>0?-.35*m.hitT/.22:0;
    if(!(m.atkT>0))cdAnim(v,m.mv?v.w:(Math.floor((G.t+m.id)/3.2)%3===2&&v.acts.Idle?'Idle':'Idle_Combat'));v.mx.update(m.fz>0?0:dt);
    if(m.fz>0!==!!m.fzv){m.fzv=m.fz>0;v.o.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive){if(!o.userData.fzm){o.material=o.material.clone();o.userData.fzm=1}o.material.emissive.setHex(m.fzv?0x3a7cff:0)}})}}
  /* 1.47.6: the reinforcements of a teammate are drawn too (they fight on his side, here they are only seen) */
  try{cdGhostAllies(G,dt)}catch(e){}
  for(const a of G.allies){if(!a.vis)continue;a.vis.o.position.set(a.x,0,a.z);a.vis.o.rotation.y=a.ry||0;a.atk=Math.max(0,(a.atk||0)-dt);cdAnim(a.vis,a.atk>0?'1H_Melee_Attack_Chop':a.mv?'Walking_A':'Idle');a.vis.mx.update(dt)}
  for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];f.t+=dt;if(f.t<0)continue;const k=Math.min(1,f.t/f.d);
    if(f.pj){const [x0,z0,x1,z1]=f.pj;f.o.position.set(x0+(x1-x0)*k,1+Math.sin(k*Math.PI)*.4,z0+(z1-z0)*k);f.tr+=dt;if(f.tr>.025&&G.fx.length<240){f.tr=0;const s=cdSpr(G,f.col,f.o.scale.x*.6,.8);s.position.copy(f.o.position);G.fx.push({o:s,t:0,d:.25,fade:1})}}
    else if(f.pj3){const [x0,y0,z0,x1,y1,z1]=f.pj3;f.o.position.set(x0+(x1-x0)*k,y0+(y1-y0)*k,z0+(z1-z0)*k);if(G.fx.length<240){const s=cdSpr(G,f.col,.7,.8);s.position.copy(f.o.position);G.fx.push({o:s,t:0,d:.3,fade:1})}}
    else if(f.v){f.o.position.x+=f.v[0]*dt;f.o.position.y+=f.v[1]*dt;f.o.position.z+=f.v[2]*dt;if(f.g)f.v[1]-=9*dt;f.o.material.opacity=1-k}
    else if(f.sw){f.o.material.opacity=.95*(1-k);f.o.rotation.z-=dt*14}
    else if(f.fade){f.o.material.opacity=(f.o.material.opacity||1)*(1-k*.2)*(1-k)}
    else{f.o.scale.setScalar(1+k*f.s);f.o.material.opacity=.9*(1-k)}
    if(k>=1){const cb=f.hit;freeObj(f.o);G.fx.splice(i,1);if(cb)cb()}}
  for(let i=G.coins.length-1;i>=0;i--){const c=G.coins[i];c.t+=dt;if(c.t<.45){c.o.position.x+=c.v[0]*dt;c.o.position.y+=c.v[1]*dt;c.o.position.z+=c.v[2]*dt;c.v[1]-=14*dt;if(c.o.position.y<.2){c.o.position.y=.2;c.v[1]=0}}
    else if(me){const k=Math.min(1,dt*7);c.o.position.x+=(me.x-c.o.position.x)*k;c.o.position.y+=(1-c.o.position.y)*k;c.o.position.z+=(me.z-c.o.position.z)*k}if(c.t>1.1){freeObj(c.o);G.coins.splice(i,1)}}
  for(const tl of G.tele){if(!tl.vis)continue;const k=Math.min(1,tl.t/tl.d);tl.vis.f.scale.setScalar(Math.max(.05,k));tl.vis.f.material.opacity=.25+.35*k;if(G.host)tl.t+=0}
  if(!G.host)for(const tl of G.tele)if(!tl.done)tl.t+=dt;
  r.gates.forEach((g,i)=>{if(G.map.edges[i].sec)return;const up=cdOpen(G,G.map.edges[i]);g.position.y+=((up?-2.2:0)-g.position.y)*Math.min(1,dt*3)});
  for(const [ri,c] of Object.entries(r.chests))if(!c.visible&&G.clr[ri]){c.visible=true;cdBurst(G,c.position.x,1,c.position.z,0xffd23f,20,4)}
  /* nearest torches light the scene and flicker */
  if(me){const tp=r.tpos.map(p=>[p,(p[0]-me.x)**2+(p[1]-me.z)**2]).sort((a,b)=>a[1]-b[1]).slice(0,r.torch.length);r.torch.forEach((L,i)=>{const p=tp[i];if(!p){L.intensity=0;return}L.position.set(p[0][0],2,p[0][1]);L.intensity=2.2+Math.sin(G.t*11+i*3)*.25+Math.sin(G.t*23+i)*.12})}
  for(const f of r.flames){f.scale.setScalar(.62+Math.sin(G.t*13+f.position.x)*.08)}
  if(G.trp)cdTrapVis(G,dt);
  if(G.spk)for(const sp of G.spk){if(!sp.o)continue;const ph=(G.t+sp.ph)%3.6;sp.o.position.y=ph>2.9?Math.min(0,sp.o.position.y+dt*9):ph>2.3?-.42+Math.sin(G.t*60)*.03:Math.max(-.6,sp.o.position.y-dt*2)}
  r.impact.intensity=Math.max(0,r.impact.intensity-dt*10);
  if(r.dust&&me){r.dust.position.set(me.x,0,me.z);r.dust.rotation.y+=dt*.03}
  if(me){const cx=me.x,cz=me.z;r.cam.position.x+=(cx-r.cam.position.x)*Math.min(1,dt*5);const ch=r.cam.aspect<1?8.6:r.cam.aspect>1.7?6.3:7.2,cd=ch*.72;r.cam.position.y=ch;r.cam.position.z+=(cz+cd-r.cam.position.z)*Math.min(1,dt*5);if(G.shk>0){G.shk=Math.max(0,G.shk-dt*2.5);const a=G.shk*G.shk*.35;r.cam.position.x+=(Math.random()-.5)*a;r.cam.position.y+=(Math.random()-.5)*a}r.cam.lookAt(r.cam.position.x,.6,r.cam.position.z-cd);
    r.sun.position.set(me.x+4,12,me.z+6);r.sun.target.position.set(me.x,0,me.z);r.sun.target.updateMatrixWorld()}
  r.R.render(r.sc,r.cam);
  const W=r.R.domElement.clientWidth,H=r.R.domElement.clientHeight,v3=r.v3||(r.v3=new T.Vector3()),pr=(x,y,z)=>{v3.set(x,y,z).project(r.cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H,v3.z<1]};
  for(const h of Object.values(G.heroes)){if(!h.bar)continue;const [sx,sy,ok]=pr(h.x,1.55,h.z);h.bar.style.transform=`translate(${sx}px,${sy}px)`;h.bar.style.display=ok?'':'none';h.bar.querySelector('i').style.setProperty('--f',h.me?h.hp/h.max:h.hpF);h.bar.classList.toggle('down',!!h.down)}
  for(const m of G.mon){if(!m.bar)continue;m.bar.classList.toggle('inv',!!(m.inv||m.iv));m.bar.classList.toggle('wu',!!(G.host?(m.wu>0||m.cw>0):m.wuS));{const cb=m.bar.querySelector('.cdcast');if(cb){const cp=G.host?(m.cast?Math.round(m.cast.t/m.cast.d*100)+(m.cast.k==='march'?1000:0):0):(m.cp|0);cb.style.display=cp?'':'none';if(cp){cb.firstChild.style.width=(cp%1000)+'%';cb.lastChild.textContent=(cp>=1000?'Marche des morts':'Hurlement')+' · INTERROMPS !'}}}const [sx,sy,ok]=pr(m.rx,CDMON[m.ty].boss?2.6:m.el?1.9:1.35,m.rz);m.bar.style.transform=`translate(${sx}px,${sy}px)`;m.bar.style.display=ok?'':'none';m.bar.querySelector('i').style.setProperty('--f',G.host?m.hp/m.max:(m.hpF??1));m.bar.classList.toggle('fz',m.fz>0)}
  for(let i=G.pops.length-1;i>=0;i--){const p=G.pops[i];p.t+=dt;const [sx,sy]=pr(p.x,1.6+p.t*1.2,p.z);p.el.style.transform=`translate(${sx+p.dx}px,${sy}px) scale(${p.t<.1?1.3:1})`;p.el.style.opacity=1-p.t/.9;if(p.t>.9){p.el.remove();G.pops.splice(i,1)}}
  if(!G.uiT||G.t-G.uiT>.1){G.uiT=G.t;const ri=me?cdRoomAt(G,me.x,me.z,6.5):-1,o=ri>=0?G.map.rooms[ri]:null;$('cdroom').textContent=o?(o.t==='boss'?(G.th.bn?'Salle du boss : '+CDMON[G.th.b].n:'Salle du Roi d\'os'):o.t==='side'?'Salle au trésor':o.t==='secret'?'Salle secrète':o.t==='start'?G.th.n:G.th.n+' · salle '+o.d):'Couloir';
    $('cdteam').innerHTML=Object.values(G.heroes).map(h=>`<div class="${h.down?'down':''}"><b>${(CDROLE[h.role]||{}).ic||''} ${esc(h.n)}</b><i style="--f:${h.me?h.hp/h.max:h.hpF}"></i></div>`).join('');
    {const fb=$('cdfv');fb.firstElementChild.style.transform=`scaleX(${G.fv/100})`;fb.lastElementChild.textContent='Ferveur '+Math.floor(G.fv)+(G.fv>=50?' · palier 2':G.fv>=25?' · palier 1':'');fb.classList.toggle('full',G.fv>=100);$('cdcom').classList.toggle('on',G.fv>=100)}
    $('cdnrg').style.transform=`scaleX(${G.e/G.em})`;$('cdnrgt').textContent='⚡ '+Math.floor(G.e);
    document.querySelectorAll('#cdcards .cdc').forEach((b,j)=>{const c=G.deck[j],cost=CEF[c.k]?CEF[c.k].c:3;b.disabled=G.e<cost||(G.cast[j]||0)>0||(me&&me.down);b.classList.toggle('rdy',!b.disabled)});{const k=$('cddk');if(k){const n=document.querySelectorAll('#cdcards .cdc.rdy').length;k.lastChild.textContent=n||'';k.classList.toggle('rdy',n>0)}}
    document.querySelectorAll('.cdact .cds').forEach((b,j)=>{const s=G.cls[j];b.style.setProperty('--p',G.ccd[j]/s.cd);b.classList.toggle('rdy',G.ccd[j]<=0);b.dataset.cd=G.ccd[j]>0?Math.ceil(G.ccd[j]):''});
    $('cdhit').classList.toggle('off',!!(me&&me.down));{const db=$('cddash');if(db){db.style.setProperty('--p',Math.max(0,G.dashCd||0)/2.2);db.classList.toggle('rdy',!(G.dashCd>0))}}const pb=$('cdpot');$('cdpotn').textContent=G.pot;pb.style.setProperty('--p',G.potCd/12);pb.classList.toggle('empty',G.pot<=0);pb.classList.toggle('low',!!(me&&!me.down&&me.hp<me.max*.4&&G.pot>0&&G.potCd<=0));const bf=$('cdcv');bf.classList.toggle('rage',G.buf.dmg>0||G.buf.cri>0);bf.classList.toggle('shd',G.buf.shd>0||G.buf.ab>0);cdMapDraw(G,ri);const lim=cdTimeS(G.L),s2=Math.floor(G.t),f=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');const te=$('cdtime');const lg=Math.floor(lim*.6);te.textContent=s2<=lg?`⏱ ${f(s2)} · or ${f(lg)}`:`⏱ ${f(s2)} / ${f(lim)}`;te.classList.toggle('gold',s2<=lg);te.classList.toggle('late',s2>lim)}}
/* minimap: rooms you have seen, the one you are in, the boss and the chests */
function cdMapRoom(G,el,e){const sv=el.querySelector('svg');if(!sv)return -1;const R=G.map.rooms;let x0=1e9,z1=-1e9;R.forEach(o=>{x0=Math.min(x0,o.gx);z1=Math.max(z1,o.gz)});const vb=sv.viewBox.baseVal,b=sv.getBoundingClientRect(),c=14;
  const px=(e.clientX-b.left)/b.width*vb.width+vb.x,py=(e.clientY-b.top)/b.height*vb.height+vb.y,gx=Math.floor(px/c)+x0,gz=z1-Math.floor(py/c);return R.findIndex(o=>o.gx===gx&&o.gz===gz)}
function cdPing(G,i,n){const o=G.map.rooms[i];if(!o)return;G.ping={i,t:G.t};const x=cdRX(o),z=cdRZ(o);if(G.r){cdRing(G,x,z,0x5bd8ff,6,.9);cdBurst(G,x,2,z,0x5bd8ff,14,3)}cdSay(`📍 ${n?n+' montre':'Tu montres'} ${o.t==='boss'?'la salle du boss':o.t==='side'?'la salle au trésor':'une salle'}`,'good');sfx('tap');const el=$('cdmap');if(el)el.dataset.k=''}
function cdMapDraw(G,ri){const el=$('cdmap');if(!el)return;const R=G.map.rooms;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;R.forEach(o=>{x0=Math.min(x0,o.gx);x1=Math.max(x1,o.gx);z0=Math.min(z0,o.gz);z1=Math.max(z1,o.gz)});
  const c=14,W=(x1-x0+1)*c,H=(z1-z0+1)*c,pg=G.ping&&G.t-G.ping.t<6?G.ping.i:-1,key=ri+'|'+pg+'|'+Object.keys(G.seen).join()+'|'+Object.keys(G.clr).join()+'|'+Object.keys(G.sec||{}).join();if(el.dataset.k===key)return;el.dataset.k=key;
  const vis=i=>R[i].t==='secret'?!!(G.sec&&G.sec[i]):G.seen[i]||G.map.edges.some(e=>!e.sec&&((e.a===i&&G.seen[e.b])||(e.b===i&&G.seen[e.a])));
  let h=`<svg viewBox="-2 -2 ${W+4} ${H+4}" width="${W+4}" height="${H+4}">`;for(const e of G.map.edges){const A=R[e.a],B=R[e.b];if(!vis(e.a)||!vis(e.b))continue;h+=`<line x1="${(A.gx-x0)*c+c/2}" y1="${(z1-A.gz)*c+c/2}" x2="${(B.gx-x0)*c+c/2}" y2="${(z1-B.gz)*c+c/2}" stroke="#fff8" stroke-width="2"/>`}
  R.forEach((o,i)=>{if(!vis(i))return;const fill=i===ri?'#ffd23f':G.clr[i]?'#7cff9a55':G.seen[i]?'#ff5b6d88':'#fff2',st=o.t==='boss'?'#ff3b2e':o.t==='side'?'#ffd23f':o.t==='secret'?'#c08cff':'#fff8';h+=`<rect x="${(o.gx-x0)*c+2}" y="${(z1-o.gz)*c+2}" width="${c-4}" height="${c-4}" rx="2" fill="${fill}" stroke="${st}" stroke-width="1.4"/>`});
  if(pg>=0){const o=R[pg];h+=`<circle cx="${(o.gx-x0)*c+c/2}" cy="${(z1-o.gz)*c+c/2}" r="${c*.62}" fill="none" stroke="#5bd8ff" stroke-width="2.4"><animate attributeName="r" values="${c*.3};${c*.75};${c*.3}" dur="1s" repeatCount="indefinite"/></circle>`}
  el.innerHTML=h+'</svg>'}
function cdEnd(win,why){const G=CG;if(!G||G.over)return;G.over=true;cdHorror(false);window.removeEventListener('resize',cdResize);
  const g=cdGet(),L=G.L;let rw='';const fast=win&&G.t<=cdTimeS(L),gold2=win&&G.t<=cdTimeS(L)*.6;if(win){g.runs++;if(gold2)S.packs=(S.packs||0)+1;const k=(g.runs<=3?1:.25)*(gold2?1.8:fast?1.5:1)*G.dif.rw*(1+.1*Math.min(5,G.elk||0)),gold=Math.round(goldOf(Math.max(5,S.maxZone))*goldMult()*40*(1+L*.3)*(1+.25*G.loot)*k),st=Math.round((4+L+G.loot)*k),du=Math.round((40+10*L+15*G.loot)*k);
    dgLoot(G,'boss');if(gold2&&Math.random()<.5)dgLoot(G,'boss');S.gold+=gold;S.stats.earned+=gold;S.stars+=st;S.dust=(S.dust||0)+du;if(L>g.best){g.best=L;S.packs=(S.packs||0)+1}if(G.n>1)S.stats.cdco=(S.stats.cdco||0)+1;S.stats.cdw=(S.stats.cdw||0)+1;try{seaAdd(10)}catch(e){}
    rw=`<div class="chips" style="justify-content:center"><span>${COIN}+${fmt(gold)}</span><span>${STAR}+${st}</span><span>+${du} poussière</span>${L===g.best&&k===1?`<span>${mpk()}1</span>`:''}</div>${gold2?`<p class="note"><b>Chrono d'or !</b> Récompenses ×1,8 et ${mpk()}1 paquet en plus.</p>`:fast?'<p class="note"><b>Chrono battu !</b> Coffre bonus : récompenses ×1,5.</p>':''}${G.elk?`<p class="note">${G.elk} élite${G.elk>1?'s':''} vaincue${G.elk>1?'s':''} : butin +${10*Math.min(5,G.elk)} %.</p>`:''}${G.loot?`<p class="note">${G.loot} trésor${G.loot>1?'s':''} ouvert${G.loot>1?'s':''} : butin augmenté.</p>`:''}${k<1?'<p class="note">Récompenses réduites après 3 victoires dans la journée.</p>':''}`}
  {const E=cdEco(),D=CDDIF.indexOf(G.dif),os=Math.round((15+6*L+(G.kills||0)*.6)*G.dif.rw*(win?1:.35)*(G.K?1+.1*G.K:1));let ecl=win?1+D+G.loot:0,km='';
    if(G.K){const lim=cdTimeS(L),ok=win&&G.t<=lim&&G.deaths<5;if(ok){const up=G.t<=lim*.7?2:1;ecl*=2;E.k=Math.max(E.k,G.K+up);km=`<p class="note"><b>Mythique +${G.K} réussi !</b> Clé +${up} → +${E.k} · éclats ×2.</p>`}else{E.k=Math.max(1,G.K-1);km=`<p class="note">Mythique +${G.K} ${win?'terminé hors délai ou avec trop de morts ('+G.deaths+')':'échoué'} : clé −1 → +${E.k}.</p>`}}
    E.os+=os;E.ecl+=ecl;rw+=`<div class="chips" style="justify-content:center"><span>🦴 +${os} poussière d'os</span>${ecl?`<span>💠 +${ecl} éclat${ecl>1?'s':''}</span>`:''}</div>${km}`}
  save();sfx(win?'win':'fail');
  setTimeout(()=>{const d=$('cdg');if(d){if(G.r){for(const h of Object.values(G.heroes))if(h.vis)freeObj(h.vis.o);for(const m of G.mon)if(m.vis)freeObj(m.vis.o);G.r.R.dispose()}d.remove()}
    CG=null;if(G.net){cdLeave()}CD.st='';
    cdResult(G,win,why,rw,L)},win?1200:600)}
/* 1.35: its own end screen, over everything: time, kills, damage, loot of the run, rewards */
function cdResult(G,win,why,rw,L){const old=$('cdres');if(old)old.remove();const f=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0'),bag=G.bag||[];
  const d=document.createElement('div');d.id='cdres';d.className=win?'win':'lose';d.setAttribute('role','dialog');d.setAttribute('aria-label','Fin du donjon');
  d.innerHTML=`<div class="cdrw"><div class="cdrh"><b>${win?'Victoire !':'Défaite…'}</b><span>${win?`${esc(cdBossN(G))} du niveau ${L} (${G.dif.n}) est vaincu${G.n>1?' grâce à ton équipe':''} !`:esc(why||'Le donjon a eu raison de toi.')}</span></div>
  <div class="cdrs"><span><small>Temps</small><b>${f(G.t)}</b></span><span><small>Monstres</small><b>${G.kills||0}</b></span><span><small>Dégâts</small><b>${fmt(Math.round(G.myd||0))}</b></span><span><small>Élites</small><b>${G.elk||0}</b></span><span><small>Trésors</small><b>${G.loot||0}</b></span><span><small>Secrets</small><b>${G.secF||0}/${G.map?G.map.rooms.filter(o=>o.t==='secret').length:0}</b></span><span><small>Chutes</small><b>${G.deaths||0}</b></span></div>
  ${rw}<h4>Butin du donjon</h4><p class="note cdodds">Chances à ce niveau : ${cdLootP(cdLootD(G,'')).map((v,i)=>`<b style="color:${RAR[i].c}">${RAR[i].n} ${v.toFixed(v<10?1:0).replace('.',',')} %</b>`).join(' · ')}<br>Boss : ${cdLootP(cdLootD(G,'boss'))[3].toFixed(1).replace('.',',')} % de légendaire · plus le niveau, la difficulté et la clé mythique sont hauts, meilleur est le butin.</p>${bag.length?`<div class="cdrb">${bag.map(x=>`<div class="cdri r${x.r}" style="--rc:${RAR[x.r].c}"><span class="invimg">${x.img}</span><b>${esc(x.n)}</b><small>${x.t} · ${RAR[x.r].n}${x.nw?' · Nouveau !':''}</small></div>`).join('')}</div>`:'<p class="note">Pas d\'objet cette fois : ouvre les coffres et bats les élites pour en trouver.</p>'}
  <div class="vbtns"><button class="big" data-cdmenu data-cdresx>Rejouer</button>${bag.length?'<button class="vb2" data-cdresinv>Voir l\'inventaire</button>':''}<button class="vb2 alt" data-cdresx>Fermer</button></div></div>`;
  document.getElementById('app').appendChild(d)}
document.addEventListener('click',e=>{if(e.target.closest('[data-cdresinv]')){const d=$('cdres');if(d)d.remove();invOpen('h');return}if(e.target.closest('[data-cdresx]')){const d=$('cdres');if(d)d.remove()}});
function cdTalUI(){const E=cdEco(),c=cdOsCost;
  showModal(`<h2>Talents et poussière d'os</h2><div class="cdeco"><span>🦴 ${fmt(E.os)}</span><span>💠 ${E.ecl}</span><span>🎖 ${cdEmb()}</span></div>
  <h4>Poussière d'os : bonus permanents</h4>
  <div class="drow"><span><b>Force d'os</b> · niv. ${E.f}<small> +4 % de dégâts par niveau, en aventure (toi et tes alliés) et en donjon</small></span><button class="vb2" data-cdos="f" ${E.os<c(E.f)?'disabled':''}>🦴 ${c(E.f)}</button></div>
  <div class="drow"><span><b>Vigueur d'os</b> · niv. ${E.v}<small> +5 % de PV par niveau en donjon</small></span><button class="vb2" data-cdos="v" ${E.os<c(E.v)?'disabled':''}>🦴 ${c(E.v)}</button></div>
  <h4>Arbre de talents (éclats de boss)</h4><p class="note">Une branche agit quand tu joues ce rôle. Chaque talent change ce que fait ton héros tout seul. Réinitialiser est gratuit.</p>
  <div class="cdtal">${Object.entries(CDTAL).map(([br,ns])=>`<div><b>${CDROLE[br].ic} ${CDROLE[br].n}</b>${ns.map((n,i)=>{const own=(E.t[br]|0)>i,nx=(E.t[br]|0)===i;return `<button class="${own?'on':''}" ${nx&&E.ecl>=cdTalCost(i)?`data-cdtl="${br}"`:'disabled'}><b>${n.n}</b><small>${n.d}</small>${own?'':`<i>💠 ${cdTalCost(i)}</i>`}</button>`}).join('')}</div>`).join('')}</div>
  <h4>Emblèmes 🎖 ${cdEmb()}</h4><p class="note">Gagnés hors donjon : 1 toutes les 5 zones d'aventure, 1 tous les 10 boss, 1 par défense du village gagnée. Ils ouvrent les paliers : Héroïque à 10, Mythique à 40, puis +5 par niveau de clé Mythique+.</p>
  <div class="vbtns"><button class="vb2" data-cdreset>Réinitialiser les talents</button><button class="big" data-cdmenu>Retour</button></div>`)}
/* ===== controls ===== */
document.addEventListener('click',e=>{const b=e.target.closest('[data-cdtal],[data-cdos],[data-cdtl],[data-cdreset],[data-cdrole],[data-cdd],[data-cdsolo],[data-cdnew],[data-cdjoin],[data-cdgo],[data-cdquit],[data-cdinv],[data-cdacc],[data-cdmenu],[data-cdl]');if(!b)return;
  if(b.dataset.cdl){CD.L=Math.max(1,Math.min(cdMaxL(),(CD.L||1)+(+b.dataset.cdl)));cdMenu();return}
  if(b.dataset.cdtal!==undefined){cdTalUI();return}
  if(b.dataset.cdos){const E=cdEco(),k=b.dataset.cdos==='v'?'v':'f',c=cdOsCost(E[k]);if(E.os<c)return;E.os-=c;E[k]++;sfx('level');full=true;dirty=true;cdTalUI();return}
  if(b.dataset.cdtl){const E=cdEco(),br=b.dataset.cdtl;if(!CDTAL[br])return;const i=E.t[br]|0,c=cdTalCost(i);if(i>=4||E.ecl<c)return;E.ecl-=c;E.t[br]=i+1;sfx('evolve');dirty=true;cdTalUI();return}
  if(b.dataset.cdreset!==undefined){const E=cdEco();for(const br in E.t){for(let i=0;i<(E.t[br]|0);i++)E.ecl+=cdTalCost(i);E.t[br]=0}dirty=true;cdTalUI();return}
  if(b.dataset.cdrole){S.cdRole=b.dataset.cdrole;dirty=true;cdMenu();return}
  if(b.dataset.cdd){CD.D=+b.dataset.cdd|0;cdMenu();return}
  if(b.dataset.cdsolo!==undefined){const L=CD.L||1;cdStart([cdProf()],L,Math.floor(Math.random()*CDTH.length),null);return}
  if(b.dataset.cdnew!==undefined){cdCreate();return}
  if(b.dataset.cdjoin){cdJoin(b.dataset.cdjoin);return}
  if(b.dataset.cdgo!==undefined&&CD.host){const th=Math.floor(Math.random()*CDTH.length),sd=Math.random()*1e9>>>0;lvCast(CD.room,'go',{m:CD.mem,L:CD.L,th,host:cdId(),sd,D:CD.D||0,K:CD.K||0});cdStart(CD.mem.slice(),CD.L,th,CD.room,cdId(),sd);return}
  if(b.dataset.cdquit!==undefined){cdLeave();$('modal').classList.remove('on');return}
  if(b.dataset.cdinv){cdInvite(b.dataset.cdinv);return}
  if(b.dataset.cdacc!==undefined){const p=CD.pend;CD.pend=null;if(p&&Date.now()-p.t<60000)cdJoin(p.room);else{toast('Cette invitation a expiré','');$('modal').classList.remove('on')}return}
  if(b.dataset.cdmenu!==undefined){cdMenu();return}});
/* joystick: always shown bottom-left; a thumb anywhere on the left half moves it under the thumb */
function cdJoyAt(x,y){const g=$('cdg'),j=$('cdjoy');if(!g||!j)return;const r=g.getBoundingClientRect();j.style.left=(x-r.left)+'px';j.style.top=(y-r.top)+'px'}
function cdJoyHome(){const j=$('cdjoy');if(!j)return;j.style.left='';j.style.top='';j.classList.remove('on');j.firstElementChild.style.transform=''}
document.addEventListener('pointerdown',e=>{const G=CG;if(!G||G.over)return;
  if(e.target.closest('#cdx')){if(G.net)lvCast(G.net,'bye',{id:cdId()});if(G.host&&G.net)lvCast(G.net,'end',{win:0});cdEnd(false,'Tu as quitté le donjon.');return}
  if(e.target.closest('#cdhit')){e.preventDefault();if(G.tapCd<=0){G.tapCd=.2;const now=performance.now(),iv=now-(G.lastTap||0);G.lastTap=now;
    if(iv>300&&iv<700&&cdNear(G,cdMine(G).x,cdMine(G).z,cdMine(G).rng+.6)){G.rhy=(G.rhy||0)+1;if(G.rhy%2===0)cdFv(1);$('cdhit').classList.add('rh')}else{G.rhy=0;$('cdhit').classList.remove('rh')}cdStrike(G,true)}return}
  if(e.target.closest('#cdcom')){e.preventDefault();cdCommunion();return}
  if(e.target.closest('#cdpot')){e.preventDefault();cdPotion();return}
  if(e.target.closest('#cddash')){e.preventDefault();cdDash();return}
  {const mp=e.target.closest('#cdmap');if(mp){e.preventDefault();const i=cdMapRoom(G,mp,e);if(i>=0){cdPing(G,i,'');if(G.net)lvCast(G.net,'ping',{i,n:(cdMine(G)||{}).n||''})}return}}
  const s=e.target.closest('[data-cds]');if(s){e.preventDefault();cdClass(+s.dataset.cds);return}
  const c=e.target.closest('[data-cdc]');if(c){e.preventDefault();cdCast(+c.dataset.cdc);return}
  const g=$('cdg');if(!g||!g.contains(e.target)||G.joy)return;const r=g.getBoundingClientRect();
  if(e.clientX-r.left<r.width*.5&&!e.target.closest('button,.cdtop')){e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch(x){}G.joy={x:0,y:0,ox:e.clientX,oy:e.clientY,id:e.pointerId};cdJoyAt(e.clientX,e.clientY);$('cdjoy').classList.add('on')}},{passive:false});
document.addEventListener('pointermove',e=>{const G=CG,j=G&&G.joy;if(!j||j.id!==e.pointerId)return;const dx=e.clientX-j.ox,dy=e.clientY-j.oy,d=Math.hypot(dx,dy),R=50;j.x=dx/R;j.y=dy/R;if(d>R){j.x=dx/d;j.y=dy/d}
  const k=$('cdjoy').firstElementChild;k.style.transform=`translate(${j.x*R}px,${j.y*R}px)`});
{const up=e=>{const G=CG;if(G&&G.joy&&G.joy.id===e.pointerId){G.joy=null;cdJoyHome()}};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);window.addEventListener('blur',()=>{if(CG){CG.joy=null;CG.keys={};cdJoyHome()}})}
{const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',q:'l',a:'l',d:'r',z:'u',w:'u',s:'d'};
  const KDIR={up:'u',down:'d',left:'l',right:'r'};
document.addEventListener('keydown',e=>{const G=CG;if(!G)return;const a=kAct(e);if(!a)return;e.preventDefault();if(KDIR[a]){G.keys[KDIR[a]]=1;return}if(e.repeat&&a!=='main')return;
  if(a==='main'){if(G.tapCd<=0){G.tapCd=.2;cdStrike(G,true)}}else if(a[0]==='c'&&a.length===2)cdClass(+a[1]-1);else if(a==='pot')cdPotion();else if(a==='dash')cdDash();else if(a==='com')cdCommunion();else if(a[0]==='d')cdCast(+a[1]-1)});
  document.addEventListener('keyup',e=>{const G=CG;if(!G)return;const a=kAct(e);if(KDIR[a])G.keys[KDIR[a]]=0})}

/* ---------- 1.41: right-click (PC) on an enemy = priority target; again, or on the ground, clears it ---------- */
function cdPick(G,cx,cy,px){const c=G.r&&G.r.R&&G.r.R.domElement;if(!c)return null;const rc=c.getBoundingClientRect(),T=G.r.T,v=new T.Vector3();let b=null,bd=px*px;
  for(const m of G.mon){if(m.dead)continue;const E=CDMON[m.ty]||{};v.set(m.rx,E.boss?1.4:.8,m.rz).project(G.r.cam);if(v.z>1)continue;
    const sx=rc.left+(v.x+1)/2*rc.width,sy=rc.top+(1-v.y)/2*rc.height,d=(sx-cx)**2+(sy-cy)**2;if(d<bd){bd=d;b=m}}return b}
function cdFocus(G,m){const o=G.foc!=null&&G.mon.find(x=>x.id===G.foc);if(o&&o.bar)o.bar.classList.remove('foc');
  if(!m||m.id===G.foc){G.foc=null;return}G.foc=m.id;if(m.bar)m.bar.classList.add('foc');cdRing(G,m.rx,m.rz,0xffd23f,1.6,.3);sfx('ui');
  if(!S.tuto.cdfoc){S.tuto.cdfoc=1;cdSay('🎯 Cible choisie : ton héros la frappe en premier. Clic droit à nouveau pour annuler.','')}}
document.addEventListener('contextmenu',e=>{const G=CG;if(!G||G.over||!$('cdg')||!$('cdg').contains(e.target))return;e.preventDefault();cdFocus(G,cdPick(G,e.clientX,e.clientY,70))});
setInterval(()=>{const G=CG;if(!G||G.foc==null)return;const f=G.mon.find(m=>m.id===G.foc);if(!f||f.dead)G.foc=null;else if(f.bar&&!f.bar.classList.contains('foc'))f.bar.classList.add('foc')},300);

/* ---------- 1.42: on phones the deck cards sit behind one 🃏 button: a tap opens the hand above it, a card or a tap elsewhere closes it ---------- */
function cdDk(on){const g=$('cdg');if(!g)return;g.classList.toggle('dk',on);clearTimeout(cdDk.t);if(on)cdDk.t=setTimeout(()=>cdDk(false),5000)}
document.addEventListener('pointerdown',e=>{const g=$('cdg');if(!CG||!g||!g.classList.contains('dkm'))return;
  if(e.target.closest('#cddk')){e.preventDefault();sfx('ui');cdDk(!g.classList.contains('dk'));return}
  if(g.classList.contains('dk')){if(e.target.closest('[data-cdc]'))setTimeout(()=>cdDk(false),60);else cdDk(false)}},true);
/* ---------- 1v1 duels (v1.14): your hero and allies against a real player, clicker style, over Supabase Realtime ----------
   Tap anywhere to hit (spam allowed), each tap fills the ultimate gauge; when full, the ultimate asks for a well-timed tap.
   Each player owns their own health: the attacker sends the damage, the defender applies it and sends back its health.
   Everyone online listens on the lobby topic atk-duel, so a player searching is announced to the others. */
const DM={st:'',lob:null,room:null,id:'',to:0,seekT:0,hiT:0,inv:null,peer:null,pend:null,lastHi:0,ads:{}};
const DULT=55,DCOL={base:'#ffd23f',guerrier:'#ff8a3d',mage:'#b07cff',rodeur:'#5fd068'};
const dMyId=()=>S.acct&&S.acct.id?String(S.acct.id).slice(0,40):(DM.id||(DM.id='g'+Math.random().toString(36).slice(2,12)));
const dMyName=()=>String(S.acct&&S.acct.name||S.pname||'Lumi').replace(/[<>&"]/g,'').slice(0,16);
const dAlN=()=>(S.comp||[]).filter(x=>x>0).length;
const dAlMult=()=>.35+.05*Math.min(8,dAlN());
const dMyAl=()=>COMPS.map((_,i)=>i).filter(i=>S.comp[i]>0).sort((a,b)=>compDps(b)-compDps(a)).slice(0,3);
function dAllies(a){return (Array.isArray(a)?a:[]).filter(i=>COMPS[i|0]).slice(0,3).map(i=>`<span>${compImg(i|0)}</span>`).join('')}
function dProf(){const o=myDuel();o.n=dMyName();o.al=dMyAl();return o}
function dOk(o){if(!o||typeof o!=='object'||!FORMS[o.f]||typeof o.p!=='number'||!isFinite(o.p))return null;
  return{v:1,n:String(o.n||'Joueur').replace(/[<>&"]/g,'').slice(0,16),f:o.f,p:Math.max(0,Math.min(9999,o.p)),a:Math.max(0,Math.min(20,o.a|0)),o:OFFH.find(x=>x.k===o.o)?o.o:'',ol:Math.max(0,Math.min(10,o.ol|0)),c:DCLS[o.c]?o.c:'base',k:COLORS[o.k]?o.k:S.color,l:o.l|0,al:Array.isArray(o.al)?o.al.slice(0,3).map(x=>x|0):[]}}
const dRoomId=()=>'dv'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const dEsc=t=>String(t==null?'':t).replace(/[<>&"]/g,'');

/* ===== fight (v1.15) =====
   Attack: tap in rhythm (combo up to x3, too fast breaks it), each tap costs stamina; weak points; allies hit on their own.
   Defense: heavy attacks are announced, swipe to dodge (then x2 for 2 s) or hold to guard (-70 %); swipe the arrow to counter an ultimate.
   Allies: 3 round buttons with cooldowns (heal, shield, stun, poison, ultimate steal). */
const DAB={soin:{n:'Soin',cd:15,ic:'✚'},bouclier:{n:'Bouclier',cd:14,ic:'🛡'},etourdir:{n:'Étourdir',cd:16,ic:'✦'},poison:{n:'Poison',cd:13,ic:'☠'},vol:{n:'Vol d\'ultime',cd:18,ic:'⚡'}};
const DABK=Object.keys(DAB),DARR={l:'←',r:'→',u:'↑',d:'↓'};
function dAbils(al){const used=new Set(),r=[];for(const i of al){let j=i%5;while(used.has(DABK[j]))j=(j+1)%5;used.add(DABK[j]);r.push({i,k:DABK[j],cd:5})}return r}
/* arenas: the region backdrops (rendered from the 3D models), a different one each fight; both players of an online duel get the same one */
const DARN=['Arène des Prairies','Arène de la Forêt sombre','Arène du Désert','Arène de glace','Arène de la Crypte','Arène du Volcan','Arène du Cosmos','Arène des Abysses','Arène céleste','Arène du Marais','Arène des Tyrans'];
const DARFX=['leaf','leaf','ember','snow','mist','ember','star','bubble','star','mist','ember'];
function dArena(net){const ok=DARN.map((_,i)=>i).filter(i=>BGI&&BGI[i]);if(!ok.length)return -1;
  if(net){let h=0;for(const c of String(net))h=(h*31+c.charCodeAt(0))>>>0;return ok[h%ok.length]}
  let i=pick(ok);if(ok.length>1)while(i===DM.lastAr)i=pick(ok);DM.lastAr=i;return i}
function duelStart(o,net,mode){
  if(!o){toast('Code de duel invalide','');sfx('miss');return}
  gearInit();const me=dProf(),k=Math.min(4,Math.max(.25,1.08**(me.p-o.p))),h=[duelHp(me.a,me.o,me.ol)*9,duelHp(o.a,o.o,o.ol)*9];
  DU={o,me,net:net||null,train:mode==='train',hp:h.slice(),max:h.slice(),shown:[-1,-1],t:50,atk:[60*k,60/k],ch:0,cdn:3,acc:0,sendT:0,allyT:1.2,last:performance.now(),lastTap:0,seen:Date.now(),fin:null,qte:null,busy:0,over:false,taps:0,pg:0,
    sta:1,exh:0,combo:0,fastT:0,cnt:0,grd:false,gd:1,pd:null,hv:null,hvOut:null,hvT:6+Math.random()*2,ud:null,wk:null,wkT:4+Math.random()*2,ab:dAbils(me.al),shd:0,shdT:0,poi:0,poiP:0,stun:0,ogrd:false,
    bot:{t:.6,ch:0,al:1.2,hv:7,stun:0,cnt:0,heal:12,poi:16,pt:0}};
  const c=DCOL[me.c]||'#ffd23f',ai=dArena(net);DU.ar=ai;
  $('duel').classList.add('on');
  $('duel').innerHTML=`<div class="dtop"><div class="dside"><b>${dEsc(me.n)}</b><small>Puissance ${me.p}</small><div class="dhp"><s id="dt0"></s><i id="dh0"></i><em id="dshd"></em></div><div class="dsta" title="Endurance"><i id="dsta"></i></div></div><div id="dtime">50</div><div class="dside r"><b>${dEsc(o.n)}</b><small>Puissance ${o.p}</small><div class="dhp"><s id="dt1"></s><i id="dh1"></i></div></div></div>
  <div class="darena${ai>=0?' ar-'+DARFX[ai]:''}" id="darena"${ai>=0?` style="--arbg:url(${BGI[ai]})"`:''}><div class="darbg"></div><div class="darfl"></div>${ai>=0?`<div id="darname">${DARN[ai]}</div>`:''}${net?'<div class="dlive">● En direct</div>':DU.train?'<div class="dlive tr">Entraînement</div>':''}
  <div class="dfig" id="df0"><div class="dfi">${HB&&HB.cv?'<canvas id="dcv" width="220" height="240"></canvas>':heroImg(curForm())}</div><span class="dgrd"></span><span class="dstn">✦ ✦ ✦</span></div><div class="dfig r" id="df1"><div class="dfi">${heroImg(o.f)}</div><span class="dgrd"></span><span class="dstn">✦ ✦ ✦</span></div>
  <div class="dal" id="dal0">${dAllies(me.al)}</div><div class="dal r" id="dal1">${dAllies(o.al)}</div>
  <div id="dcombo"><i></i><b>×1.0</b><small>Combo</small></div><div id="dwk"></div>
  <div id="dhv"></div><div id="dud"><b></b><small>Glisse dans ce sens !</small></div>
  <div id="dfx"></div><div id="dtap"><b>TAPE EN RYTHME !</b><small>Glisse pour esquiver · Maintiens pour te protéger</small></div><div id="dcd">3</div></div>
  <div class="dabs">${DU.ab.map((a,j)=>`<button class="dab" data-dab="${j}" style="--p:0"><span class="dabi">${compImg(a.i)}</span><em>${DAB[a.k].ic}</em><small>${DAB[a.k].n}</small></button>`).join('')||'<p class="note">Recrute des alliés pour débloquer leurs pouvoirs</p>'}</div>
  <div class="dult" style="--uc:${c}"><div class="dug"><i id="dug"></i><span id="dul">Ultime 0 %</span></div><button id="dub" class="big epic" disabled>ULTIME<small>${DCLS[me.c].n}</small></button></div>
  <div id="dqte" style="--uc:${c}"><div class="dqt"></div><div class="dqr" id="dqr"></div><b>Tape quand le cercle touche la cible !</b></div>
  <div id="dufx"></div><button id="dquit" aria-label="Abandonner">✕</button>`;
  const f1=$('df1').querySelector('img,svg');if(f1)f1.style.filter=`drop-shadow(0 0 8px ${COLORS[o.k]?COLORS[o.k].c:'#fff'})`;
  sfx('boss');vib(40);requestAnimationFrame(duelLoop)}
function dPop(side,txt,cls){const fx=$('dfx');if(!fx)return;if(fx.childElementCount>18)fx.firstChild.remove();
  const d=document.createElement('div');d.className='dnum '+(cls||'');d.textContent=txt;d.style.left=(side?70:28)+(Math.random()*16-8)+'%';d.style.top=(30+Math.random()*16)+'%';fx.appendChild(d);setTimeout(()=>d.remove(),800)}
function dSay(side,txt,cls){const fx=$('dfx');if(!fx)return;const d=document.createElement('div');d.className='dsay '+(cls||'');d.textContent=txt;d.style.left=(side?70:28)+'%';fx.appendChild(d);setTimeout(()=>d.remove(),1000)}
function dAnim(id,kf,ms){const e=$(id);if(e&&e.animate)try{e.animate(kf,{duration:ms,easing:'ease-out'})}catch(x){}}
const dLunge=s=>{const e=$('df'+s);if(e&&e.firstElementChild&&e.firstElementChild.animate)e.firstElementChild.animate([{transform:'translateX(0)'},{transform:'translateX(16px)'},{transform:'translateX(0)'}],{duration:120})};
const dOuch=s=>dAnim('df'+s,[{filter:'brightness(2.2)'},{filter:'brightness(1)'}],180);
function dSpark(x,y,big){const a=$('darena');if(!a)return;const r=a.getBoundingClientRect(),d=document.createElement('i');d.className='dspk'+(big?' big':'');d.style.left=(x-r.left)+'px';d.style.top=(y-r.top)+'px';a.appendChild(d);setTimeout(()=>d.remove(),350)}
const dCls=(s,c,on)=>{const e=$('df'+s);if(e)e.classList.toggle(c,!!on)};
const dCanAct=()=>DU&&!DU.over&&DU.cdn<=0&&!DU.qte&&DU.busy<=0&&DU.t>0&&DU.stun<=0;
/* damage I deal to the other side */
function dDeal(d){if(!DU||DU.over||!(d>0))return;if(DU.net){if(DU.ogrd)d*=.3;DU.hp[1]=Math.max(1,DU.hp[1]-d);DU.acc+=d}else{if(DU.bot.grd)d*=.3;DU.hp[1]=Math.max(0,DU.hp[1]-d);if(DU.hp[1]<=0)duelEnd(true)}dOuch(1)}
/* damage I take (from the network or from the training shadow): guard and shield are applied here, by the owner of the health */
function dHurt(d,label,big,cap){if(!DU||DU.over||DU.t<=0||!(d>0))return;d=Math.min(d,DU.max[0]*(cap||.25));
  if(DU.grd){d*=.3;label='Bloqué'}
  if(DU.shd>0){const a=Math.min(DU.shd,d);DU.shd-=a;d-=a;if(d<=0){dPop(0,'Bouclier','al');return}}
  DU.hp[0]=Math.max(0,DU.hp[0]-d);dPop(0,(label?label+' ':'')+fmt(Math.round(d)),big?'hvy':'');dLunge(1);dOuch(0);if(big)sfx('crit');
  if(DU.net){const now=Date.now();if(now-(DU.hpT||0)>250||DU.hp[0]<=0){DU.hpT=now;lvCast(DU.net,'hp',{f:DU.hp[0]/DU.max[0]})}}
  if(DU.hp[0]<=0){if(DU.net)lvCast(DU.net,'ko',{});duelEnd(false,DU.net?`${DU.o.n} t'a vaincu en direct.`:'')}}
const dMult=()=>(1+DU.combo*.1)*(DU.cnt>0?2:1);
function dTap(e){if(!dCanAct()||DU.grd)return;const now=performance.now(),iv=now-DU.lastTap;if(iv<55)return;DU.lastTap=now;DU.taps++;
  let d;if(DU.exh>0){d=DU.atk[0]*.3*.3;dPop(1,fmt(Math.round(d)),'weak')}
  else{if(iv<150){if(DU.combo>2&&now-DU.fastT>900){DU.fastT=now;dSay(0,'Trop vite !','bad')}DU.combo=0}else if(iv<=380)DU.combo=Math.min(20,DU.combo+1);
    DU.sta-=.045;if(DU.sta<=0){DU.sta=0;DU.exh=1.6;DU.combo=0;dSay(0,'Essoufflé !','bad');sfx('miss')}
    const cr=Math.random()<.1;d=DU.atk[0]*.3*(cr?2:1)*dMult()*(.9+Math.random()*.2);dPop(1,fmt(Math.round(d)),cr?'crit':DU.cnt>0?'hvy':'');if(e&&e.clientX!=null)dSpark(e.clientX,e.clientY,cr);if(DU.taps%2===0||cr)sfx(cr?'crit':'hit')}
  dDeal(d);DU.ch=Math.min(1,DU.ch+1/DULT);dLunge(0);vib(5);if(DU.taps===8){const t=$('dtap');if(t)t.classList.add('off')}}
function dWeak(e){const w=DU.wk;if(!w||!dCanAct())return;DU.wk=null;$('dwk').classList.remove('on');const d=DU.atk[0]*.3*3*dMult();dDeal(d);DU.ch=Math.min(1,DU.ch+.08);
  dPop(1,'Point faible ! '+fmt(Math.round(d)),'crit');if(e)dSpark(e.clientX,e.clientY,1);sfx('weak');vib(20)}
function dGuard(on){if(!DU||DU.grd===on)return;if(on&&(DU.gd<.15||!dCanAct()))return;DU.grd=on;dCls(0,'grd',on);if(DU.net)lvCast(DU.net,'g',{on:on?1:0});if(on)sfx('ui')}
function dSwipe(dir){if(!DU||DU.over||DU.cdn>0)return;
  if(DU.ud&&!DU.ud.r){DU.ud.r=dir===DU.ud.dir?(DU.ud.t<.5?'pf':'ok'):'ko';$('dud').classList.add(DU.ud.r);dSay(0,DU.ud.r==='pf'?'Contre parfait !':DU.ud.r==='ok'?'Contré !':'Mauvais sens…',DU.ud.r==='ko'?'bad':'good');sfx(DU.ud.r==='ko'?'miss':'claim');return}
  if(DU.hv&&!DU.hv.dodge&&(dir==='l'||dir==='r')&&DU.stun<=0){DU.hv.dodge=true;dHvEnd('dodge');const f=$('df0');if(f&&f.firstElementChild.animate)f.firstElementChild.animate([{transform:'translateX(0)'},{transform:`translateX(${dir==='l'?-60:60}px) rotate(${dir==='l'?-12:12}deg)`},{transform:'translateX(0)'}],{duration:380,easing:'ease-out'});return}
  DU.sta=Math.max(0,DU.sta-.08)}
/* heavy attack against me: announced, then dodged / blocked / taken */
function dHvIn(d){if(!DU||DU.over||DU.hv||DU.t<=0)return;DU.hv={t:0,d:.95,dmg:d};const b=$('dhv');b.innerHTML='<b>⚠ ATTAQUE LOURDE</b><small>← Glisse pour esquiver → ou maintiens pour te protéger</small>';b.classList.add('on');dCls(1,'chg',1);sfx('boss');vib([20,30,20])}
function dHvEnd(r){const h=DU.hv;if(!h)return;DU.hv=null;$('dhv').classList.remove('on');dCls(1,'chg',0);
  if(r==='dodge'){DU.cnt=2;DU.ch=Math.min(1,DU.ch+.1);dSay(0,'Esquive ! Contre ×2','good');sfx('claim');vib(15)}
  else if(r==='stop')dSay(1,'Interrompu !','good');
  else{dLunge(1);dHurt(h.dmg,r==='block'?'Bloqué':'Lourd',1,.3);if(r==='block')sfx('ui')}
  if(DU.net)lvCast(DU.net,'hvr',{r})}
/* my heavy attack: announced on my side, resolved by the defender */
function dHvOut(){DU.hvT=5+Math.random()*3;if(DU.stun>0)return;const d=DU.atk[0]*3.5*(DU.cnt>0?2:1);DU.hvOut={t:0};dCls(0,'chg',1);dSay(0,'Attaque lourde…','');
  if(DU.net)lvCast(DU.net,'hv',{d:Math.round(d)});else setTimeout(()=>{if(!DU||DU.over)return;const r=DU.bot.stun>0?'stop':Math.random()<.4?'dodge':Math.random()<.4?'block':'hit';dHvRes(r);if(r!=='dodge'&&r!=='stop')dDeal(d*(r==='block'?.3:1));if(r==='dodge')DU.bot.cnt=2},950)}
function dHvRes(r){DU.hvOut=null;dCls(0,'chg',0);dLunge(0);dSay(1,r==='dodge'?'Esquivé…':r==='block'?'Bloqué':r==='stop'?'Interrompu':'Touché !',r==='hit'?'good':'bad');if(r==='hit'){sfx('crit');const du=$('duel');if(du){du.classList.remove('dshk');void du.offsetWidth;du.classList.add('dshk')}}}
/* ultimate: a ring shrinks onto the target, tap when they meet */
function dUltOpen(){if(!DU||DU.ch<1||!dCanAct())return;dGuard(false);DU.qte={t:0,d:1.15};$('dqte').classList.add('on');sfx('skill');vib(20)}
function dUltHit(){const q=DU.qte;if(!q)return;const s=2.6-2*(q.t/q.d),e=Math.abs(s-1);dUltGo(e<.1?1.6:e<.26?1:.35)}
function dUltGo(q){DU.qte=null;$('dqte').classList.remove('on');DU.ch=0;const m=DCLS[DU.me.c].m,d=Math.round(DU.atk[0]*m*6*q*(.95+Math.random()*.1));DU.busy=1.3;
  if(DU.net){lvCast(DU.net,'ult',{d,q,c:DU.me.c});dUltFx(0,DU.me.c,q,d,null)}
  else{const r=Math.random(),res=r<.15?'pf':r<.5?'ok':'ko';dUltFx(0,DU.me.c,q,d,()=>{dDeal(d*(res==='pf'?.2:res==='ok'?.45:1));dUltRes(res);if(res==='pf')dHurt(d*.25,'Renvoi',1,.2)})}}
function dUltRes(r){if(r==='pf')dSay(1,'Contre parfait !','bad');else if(r==='ok')dSay(1,'Contré','bad')}
/* opponent's ultimate: swipe in the arrow's direction before the impact to counter it */
function dUltIn(d,q,c){if(!DU||DU.over||DU.t<=0)return;const dir=pick(['l','r','u','d']);DU.ud={dir,t:0,r:null};const u=$('dud');u.className='on';u.querySelector('b').textContent=DARR[dir];
  dUltFx(1,c,q,Math.round(d),()=>{const r=DU.ud?DU.ud.r||'ko':'ko';DU.ud=null;$('dud').className='';const m=r==='pf'?.2:r==='ok'?.45:1;dHurt(d*m,r==='ko'?'':'Contré',1,.45);
    if(r==='pf'){const rf=d*.25;dDeal(rf);dPop(1,'Renvoyé ! '+fmt(Math.round(rf)),'crit')}if(DU&&DU.net)lvCast(DU.net,'ultr',{r})})}
const DQ=q=>q>=1.5?'PARFAIT !':q>=1?'BIEN !':'RATÉ…';
function dUltFx(side,cls,q,d,hit){const fx=$('dufx');if(!fx)return;cls=DCOL[cls]?cls:'base';const c=DCOL[cls],nm=DCLS[cls].n;
  const w=document.createElement('div');w.className='duo '+(side?'r':'l')+' u-'+cls;w.style.setProperty('--uc',c);
  w.innerHTML=`<div class="duv"></div><div class="dut"><b>${nm}</b><small class="${q>=1.5?'pf':q>=1?'ok':'ko'}">${DQ(q)}</small></div><div class="dum">${cls==='rodeur'?'<i></i><i></i><i></i><i></i><i></i>':cls==='mage'?'<i></i>':cls==='guerrier'?'<i></i><i></i>':'<i></i><i></i><i></i>'}</div><div class="dui"></div>`;
  fx.appendChild(w);sfx(side?'boss':'skill');vib(side?[30,30,60]:30);
  const fg=$('df'+side);if(fg&&fg.firstElementChild&&fg.firstElementChild.animate)fg.firstElementChild.animate([{transform:'translateX(0) scale(1)'},{transform:'translateX(-14px) scale(1.08)',offset:.45},{transform:'translateX(70px) scale(1.15)',offset:.75},{transform:'translateX(0) scale(1)'}],{duration:1250,easing:'ease-in-out'});
  setTimeout(()=>{if(!DU||DU.over)return;w.classList.add('hit');hit&&hit();sfx('boom');vib(side?120:60);const du=$('duel');if(du){du.classList.remove('dshk');void du.offsetWidth;du.classList.add('dshk')}
    const n=document.createElement('div');n.className='dnum ult';n.textContent=fmt(d);n.style.left=(side?28:70)+'%';n.style.top='34%';const x=$('dfx');if(x){x.appendChild(n);setTimeout(()=>n.remove(),1100)}},1000);
  setTimeout(()=>w.remove(),1750)}
/* allies' powers */
function dAbil(j){const a=DU&&DU.ab[j];if(!a||a.cd>0||!dCanAct())return;a.cd=DAB[a.k].cd;const net=DU.net;sfx('relic');vib(15);
  const b=document.querySelector(`[data-dab="${j}"]`);if(b&&b.animate)b.animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:250});
  if(a.k==='soin'){const h=DU.max[0]*.12;DU.hp[0]=Math.min(DU.max[0],DU.hp[0]+h);dPop(0,'+'+fmt(Math.round(h)),'heal');if(net)lvCast(net,'hp',{f:DU.hp[0]/DU.max[0]})}
  else if(a.k==='bouclier'){DU.shd=DU.max[0]*.15;DU.shdT=5;dSay(0,'Bouclier !','good')}
  else if(a.k==='etourdir'){if(net)lvCast(net,'stun',{t:1.3});else{DU.bot.stun=1.3;dCls(1,'dstun',1)}if(DU.hv)dHvEnd('stop');dSay(1,'Étourdi !','good')}
  else if(a.k==='poison'){DU.poi=5;dSay(1,'Empoisonné !','good');dCls(1,'poi',1)}
  else if(a.k==='vol'){DU.ch=Math.min(1,DU.ch+.25);if(net)lvCast(net,'drain',{v:.25});else DU.bot.ch=Math.max(0,DU.bot.ch-.25);dSay(1,'-25 % d\'ultime','good')}}
/* training shadow: rhythm taps, heavy attacks, ultimate, heals and poison, dodges and blocks */
function dBot(dt){const B=DU.bot;B.stun=Math.max(0,B.stun-dt);if(B.stun<=0)dCls(1,'dstun',0);B.cnt=Math.max(0,B.cnt-dt);
  if(B.stun>0)return;B.t-=dt;
  if(B.t<=0){B.t=1/(3.8+Math.random()*1.8);const cr=Math.random()<.1;dHurt(DU.atk[1]*.3*1.6*(cr?2:1)*(B.cnt>0?2:1)*(.9+Math.random()*.2),'',cr);B.ch+=1/DULT;
    if(B.ch>=1&&!DU.over){B.ch=0;const r=Math.random(),q=r<.3?1.6:r<.75?1:.35;dUltIn(DU.atk[1]*DCLS[DU.o.c].m*6*q,q,DU.o.c)}}
  B.hv-=dt;if(B.hv<=0){B.hv=5+Math.random()*3;dHvIn(DU.atk[1]*3.5)}
  B.heal-=dt;if(B.heal<=0&&DU.hp[1]/DU.max[1]<.45){B.heal=16;const h=DU.max[1]*.12;DU.hp[1]=Math.min(DU.max[1],DU.hp[1]+h);dPop(1,'+'+fmt(Math.round(h)),'heal')}
  B.poi-=dt;if(B.poi<=0){B.poi=18;B.pt=5;dSay(0,'Empoisonné !','bad')}if(B.pt>0){B.pt-=dt;B.pa=(B.pa||0)+DU.atk[1]*.7*dt;if(B.pa>DU.atk[1]*.7){dHurt(B.pa,'☠',0);B.pa=0}}
  B.al-=dt;if(B.al<=0){B.al=1.2;dHurt(DU.atk[1]*.5,'Alliés')}}
function duelLoop(now){
  if(!DU||DU.over)return;const dt=Math.min(.1,(now-DU.last)/1000);DU.last=now;
  for(let s=0;s<2;s++){const f=Math.max(0,DU.hp[s]/DU.max[s]);if(Math.abs(f-DU.shown[s])>.001){DU.shown[s]=f;$('dh'+s).style.transform=`scaleX(${f})`;$('dt'+s).style.transform=`scaleX(${f})`}}
  const ug=DU.ch;$('dug').style.transform=`scaleX(${ug})`;$('dul').textContent=ug>=1?'Ultime prête !':'Ultime '+Math.floor(ug*100)+' %';const ub=$('dub');ub.disabled=ug<1||DU.busy>0||!!DU.qte||DU.stun>0;ub.classList.toggle('ready',ug>=1);
  $('dsta').style.transform=`scaleX(${DU.sta})`;$('dsta').parentNode.classList.toggle('exh',DU.exh>0);$('dshd').style.transform=`scaleX(${Math.min(1,DU.shd/(DU.max[0]*.15))})`;
  const cb=$('dcombo');cb.querySelector('b').textContent='×'+dMult().toFixed(1);cb.classList.toggle('hot',DU.combo>=10);cb.classList.toggle('cnt',DU.cnt>0);
  for(let j=0;j<DU.ab.length;j++){const a=DU.ab[j],b=document.querySelector(`[data-dab="${j}"]`);if(b){b.style.setProperty('--p',a.cd>0?a.cd/DAB[a.k].cd:0);b.classList.toggle('rdy',a.cd<=0)}}
  if(HB&&HB.cv&&$('dcv')){const c=$('dcv').getContext('2d'),s2=HB.idle,f=Math.floor(now/110)%s2.n;c.clearRect(0,0,220,240);c.drawImage(s2.cv,f*s2.fw,0,s2.fw,s2.fh,0,0,s2.fw,s2.fh)}
  if(DU.cdn>0){DU.cdn-=dt;DU.seen=Date.now();const e=$('dcd');if(e){const v=DU.cdn>0?String(Math.ceil(DU.cdn)):'Combat !';if(e.textContent!==v){e.textContent=v;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');sfx(DU.cdn>0?'ui':'level')}if(DU.cdn<=0)setTimeout(()=>e.remove(),600)}return requestAnimationFrame(duelLoop)}
  if(DU.net){if(Date.now()-DU.seen>10000){duelEnd(true,`${DU.o.n} s'est déconnecté : victoire par forfait.`);return}
    DU.sendT-=dt;if(DU.sendT<=0){DU.sendT=.12;if(DU.acc>0){lvCast(DU.net,'hit',{d:Math.round(DU.acc)});DU.acc=0}}
    DU.pg+=dt;if(DU.pg>2){DU.pg=0;lvCast(DU.net,'hp',{f:DU.hp[0]/DU.max[0]})}
    if(DU.t<=0){dNetFin();return requestAnimationFrame(duelLoop)}}
  else dBot(dt);
  if(DU.over)return;
  DU.t-=dt;$('dtime').textContent=Math.max(0,Math.ceil(DU.t));$('dtime').classList.toggle('low',DU.t<10);
  DU.busy=Math.max(0,DU.busy-dt);DU.cnt=Math.max(0,DU.cnt-dt);DU.exh=Math.max(0,DU.exh-dt);
  if(DU.stun>0){DU.stun-=dt;if(DU.stun<=0)dCls(0,'dstun',0)}
  const idle=now-DU.lastTap;if(idle>700&&DU.combo)DU.combo=0;
  DU.sta=Math.min(1,DU.sta+dt*(DU.grd?.6:idle>400?.45:.22));
  if(DU.pd&&!DU.pd.sw&&!DU.grd&&now-DU.pd.t>230)dGuard(true);
  if(DU.grd){DU.gd-=dt*.45;if(DU.gd<=0){DU.gd=0;dGuard(false);dSay(0,'Garde brisée','bad')}}else DU.gd=Math.min(1,DU.gd+dt*.3);
  $('df0').style.setProperty('--gd',DU.gd);
  if(DU.hv){DU.hv.t+=dt;if(DU.hv.t>=DU.hv.d)dHvEnd(DU.grd?'block':'hit')}
  if(DU.ud&&!DU.ud.r)DU.ud.t+=dt;
  if(!DU.hvOut){DU.hvT-=dt;if(DU.hvT<=0)dHvOut()}
  DU.wkT-=dt;if(DU.wkT<=0&&!DU.wk){DU.wkT=4+Math.random()*3;const w=$('dwk'),a=$('darena').getBoundingClientRect(),f=$('df1').getBoundingClientRect();DU.wk={t:1.4};
    w.style.left=(f.left-a.left+f.width*(.25+Math.random()*.5))+'px';w.style.top=(f.top-a.top+f.height*(.2+Math.random()*.55))+'px';w.classList.add('on')}
  if(DU.wk){DU.wk.t-=dt;if(DU.wk.t<=0){DU.wk=null;$('dwk').classList.remove('on')}}
  for(const a of DU.ab)a.cd=Math.max(0,a.cd-dt);
  if(DU.shdT>0){DU.shdT-=dt;if(DU.shdT<=0)DU.shd=0}
  if(DU.poi>0){DU.poi-=dt;DU.poiP+=DU.atk[0]*.7*dt;if(DU.poiP>=DU.atk[0]*.7){dDeal(DU.poiP);dPop(1,'☠ '+fmt(Math.round(DU.poiP)),'poi');DU.poiP=0}if(DU.poi<=0)dCls(1,'poi',0)}
  DU.allyT-=dt;if(DU.allyT<=0&&DU.t>0){DU.allyT=1.2;const d=DU.atk[0]*dAlMult()*.8;dDeal(d);dPop(1,'Alliés '+fmt(Math.round(d)),'al');const a=$('dal0');if(a&&a.animate)a.animate([{transform:'translateY(0)'},{transform:'translateY(-10px)'},{transform:'translateY(0)'}],{duration:260})}
  if(DU.qte){DU.qte.t+=dt;const s=Math.max(.5,2.6-2*(DU.qte.t/DU.qte.d));$('dqr').style.transform=`translate(-50%,-50%) scale(${s})`;if(DU.qte.t>=DU.qte.d+.12)dUltGo(.35)}
  if(DU.over)return;
  if(DU.t<=0&&!DU.net){duelEnd(DU.hp[0]/DU.max[0]>=DU.hp[1]/DU.max[1],'Temps écoulé : le héros avec le plus de vie l\'emporte.');return}
  requestAnimationFrame(duelLoop)}
function dNetFin(){if(DU.over)return;if(!DU.finS){DU.finS=Date.now();if(DU.acc>0){lvCast(DU.net,'hit',{d:Math.round(DU.acc)});DU.acc=0}DU.myF=DU.hp[0]/DU.max[0];lvCast(DU.net,'fin',{f:DU.myF});$('dtime').textContent='0'}
  if(DU.fin==null&&Date.now()-DU.finS<3000)return;const th=DU.fin!=null?DU.fin:DU.hp[1]/DU.max[1],me=DU.myF;
  duelEnd(me>th||(me===th&&DM.peer&&dMyId()<DM.peer.id),'Temps écoulé : le héros avec le plus de vie l\'emporte.')}
function duelEnd(win,why){
  if(!DU||DU.over)return;DU.over=true;const o=DU.o,n=String(o.n).slice(0,16),net=DU.net,train=DU.train;
  if(net){if(!win&&!DU.finS&&!why)lvCast(net,'ko',{q:1});DM.st='';DM.peer=null;setTimeout(()=>{lvLeave(net);if(DM.room===net)DM.room=null},1500)}
  let rw='',r={w:0,l:0};
  if(!train){if(!S.duels)S.duels={};r=S.duels[n]||{w:0,l:0,day:''};const today=dayKey();
    if(win){r.w++;if(r.day!==today){r.day=today;S.stars+=5;S.dust=(S.dust||0)+50;rw=`<span class="chips" style="justify-content:center"><span>${STAR}+5</span><span>+50 poussière</span></span><br><small>1re victoire du jour contre ${n}</small>`}}else{r.l++;S.stars+=1;rw=`<span class="chips" style="justify-content:center"><span>${STAR}+1</span></span><br><small>pour l'effort</small>`}
    S.duels[n]=r;if(net&&win)S.stats.dvw=(S.stats.dvw||0)+1;save()}
  sfx(win?'evolve':'fail');vib(win?[60,40,120]:80);const du=$('duel');if(du)du.classList.add(win?'dwin':'dlose');
  setTimeout(()=>{$('duel').classList.remove('on','dwin','dlose','dshk');$('duel').innerHTML='';DU=null;
    showModal(`<h2>${win?'Victoire !':'Défaite…'}</h2><p>${win?`Tu as battu <b>${n}</b> !`:`<b>${n}</b> t'a battu.`}${train?'':`<br>Bilan : ${r.w} victoire${r.w>1?'s':''}, ${r.l} défaite${r.l>1?'s':''}`}</p>${rw?`<p>${rw}</p>`:''}<p class="note">${why||(train?'Entraînement terminé : tu es prêt pour un vrai adversaire !':'Tu as abandonné le duel.')}</p><div class="vbtns"><button class="big" data-dvs>${train?'Trouver un vrai adversaire':'Nouveau duel'}</button><button class="vb2" data-close>Fermer</button></div>`);full=true},900)}
$('duel').addEventListener('pointerdown',e=>{if(!DU||DU.over)return;
  if(e.target.closest('#dquit')){duelEnd(false);return}
  if(DU.qte){e.preventDefault();dUltHit();return}
  if(e.target.closest('#dub')){e.preventDefault();dUltOpen();return}
  const ab=e.target.closest('[data-dab]');if(ab){e.preventDefault();dAbil(+ab.dataset.dab);return}
  if(e.target.closest('#darena')){e.preventDefault();DU.pd={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,sw:false};
    if(e.target.closest('#dwk')){dWeak(e);return}if(!DU.hv&&!DU.ud)dTap(e)}});
$('duel').addEventListener('pointermove',e=>{const p=DU&&DU.pd;if(!p||p.sw||p.id!==e.pointerId)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(Math.hypot(dx,dy)>40){p.sw=true;if(performance.now()-p.t<450){if(DU.grd)dGuard(false);dSwipe(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'))}}});
{const up=e=>{if(DU&&DU.pd&&DU.pd.id===e.pointerId){DU.pd=null;if(DU.grd)dGuard(false)}};$('duel').addEventListener('pointerup',up);$('duel').addEventListener('pointercancel',up)}
document.addEventListener('keydown',e=>{if(!DU||DU.over)return;const a=kAct(e),k={left:'l',right:'r',up:'u',down:'d'}[a];if(k){e.preventDefault();dSwipe(k)}else if(a==='main'){e.preventDefault();dTap()}});

/* ===== matchmaking: everyone online listens to the lobby; searching players send "seek"; the smaller id picks the room ===== */
function dvListen(){if(DM.lob||typeof WebSocket==='undefined'||!navigator.onLine)return;DM.lob=lvJoin('duel',dvLobby)}
function dvUI(txt,train){showModal(`<h2>Duel 1 contre 1</h2><p class="dvst">${txt}</p><div class="dvspin"></div><div class="vbtns">${train?'<button class="vb2" data-dvt>S\'entraîner en attendant</button>':''}<button class="vb2" data-dvx>Annuler</button></div>`)}
function dvStop(){clearInterval(DM.seekT);clearInterval(DM.hiT);if(DM.room&&!DU){lvLeave(DM.room);DM.room=null}DM.st='';DM.pair=null;DM.peer=null;DM.inv=null}
function dvCancel(msg){dvStop();if(msg)showModal(`<h2>Duel 1 contre 1</h2><p>${msg}</p><div class="vbtns"><button class="big" data-dvs>Réessayer</button><button class="vb2" data-dvt>Entraînement</button><button class="vb2" data-close>Fermer</button></div>`);else $('modal').classList.remove('on')}
function dvCan(){if(typeof WebSocket==='undefined'||!navigator.onLine){toast('Il faut une connexion internet pour un duel en direct','');sfx('miss');return false}
  if(DU||playBusy()){toast('Termine d\'abord ta partie','');return false}return true}
function dvSeek(again){if(!again){if(!dvCan())return;dvStop();DM.to=Date.now()+90000}
  dvListen();DM.st='seek';dvUI('Recherche d\'un adversaire en direct…<br><small>Les joueurs connectés sont prévenus que tu cherches un duel.</small>',true);
  const ping=()=>lvCast(DM.lob,'seek',{id:dMyId(),n:dMyName(),p:duelPow()});ping();
  clearInterval(DM.seekT);DM.seekT=setInterval(()=>{if(DM.st!=='seek'){clearInterval(DM.seekT);return}
    if(Date.now()>DM.to){dvCancel('Personne n\'est disponible pour le moment. Réessaie un peu plus tard, défie un ami ou entraîne-toi.');return}ping()},1500)}
function dvLobby(ev,p){if(!p)return;
  if(ev==='seek'&&DM.st!=='seek'&&typeof p.id==='string'&&p.id!==dMyId()){dvAd(p);return}
  if(DM.st!=='seek')return;if(ev==='pair'){if(p.to===dMyId()&&typeof p.room==='string'&&/^dv[a-z0-9]{4,20}$/.test(p.room))dvRoom(p.room);return}if(typeof p.id!=='string'||p.id===dMyId())return;
  if(ev==='seek'&&dMyId()<p.id){const room=dRoomId();DM.pair={to:p.id,from:dMyId(),room};lvCast(DM.lob,'pair',DM.pair);dvRoom(room)}}
/* a player is searching: tell the others with a small banner */
function dvAd(p){const now=Date.now();if(DU||DM.st||playBusy()||now-(DM.ads[p.id]||0)<20000)return;DM.ads[p.id]=now;
  let b=$('dvad');if(!b){b=document.createElement('div');b.id='dvad';document.body.appendChild(b)}
  b.innerHTML=`<span>⚔ <b>${dEsc(p.n||'Un joueur')}</b> cherche un duel 1v1</span><button class="big" data-dvs>Combattre</button><button class="dvadx" data-dvadx aria-label="Fermer">✕</button>`;b.classList.add('on');sfx('ui');
  clearTimeout(DM.adT);DM.adT=setTimeout(()=>b.classList.remove('on'),9000)}
/* both players greet each other in the room with their profile, then the fight starts */
function dvRoom(room,txt){clearInterval(DM.seekT);
  DM.st='room';DM.peer=null;DM.room=lvJoin(room,dvMsg);DM.rt=Date.now();dvUI(txt||'Adversaire trouvé ! Connexion…');
  const hi=()=>lvCast(DM.room,'hi',{id:dMyId(),pf:dProf()});hi();
  clearInterval(DM.hiT);DM.hiT=setInterval(()=>{if(DM.st!=='room'){clearInterval(DM.hiT);return}
    if(Date.now()-DM.rt>(DM.inv?60000:7000)){if(DM.inv){dvCancel(`${esc(DM.inv.n)} n'a pas répondu à ton défi.`);return}clearInterval(DM.hiT);lvLeave(DM.room);DM.room=null;DM.pair=null;dvSeek(true);return}hi();if(DM.pair&&DM.lob)lvCast(DM.lob,'pair',DM.pair)},1000)}
function dvGo(){DM.st='fight';clearInterval(DM.hiT);DM.pair=null;$('modal').classList.remove('on');const b=$('dvad');if(b)b.classList.remove('on');DM.inv=null;duelStart(DM.peer.o,DM.room)}
function dvMsg(ev,p){if(!p||typeof p!=='object')return;
  if(ev==='hi'){if(typeof p.id!=='string'||p.id===dMyId())return;
    if(DM.st==='room'&&!DM.peer){const o=dOk(p.pf);if(!o)return;DM.peer={id:p.id.slice(0,40),o};DM.lastHi=Date.now();lvCast(DM.room,'hi',{id:dMyId(),pf:dProf()});dvGo()}
    else if(DM.peer&&p.id===DM.peer.id&&DU&&DU.cdn>0&&Date.now()-DM.lastHi>800){DM.lastHi=Date.now();lvCast(DM.room,'hi',{id:dMyId(),pf:dProf()})}return}
  if(ev==='no'&&DM.st==='room'){dvCancel(`${esc(DM.inv?DM.inv.n:'Ton ami')} a refusé le duel.`);return}
  if(!DU||!DU.net||DU.net!==DM.room||DU.over)return;
  DU.seen=Date.now();const n=DU.o.n;
  if(ev==='hit')dHurt(+p.d,'',0);
  else if(ev==='ult'){const d=+p.d,q=Math.min(1.6,+p.q||1);if(d>0)dUltIn(d,q,DCOL[p.c]?p.c:DU.o.c)}
  else if(ev==='ultr'){if(['pf','ok','ko'].includes(p.r))dUltRes(p.r)}
  else if(ev==='hv'){const d=+p.d;if(d>0)dHvIn(Math.min(d,DU.max[0]*.3))}
  else if(ev==='hvr'){if(DU.hvOut&&['dodge','block','hit','stop'].includes(p.r))dHvRes(p.r)}
  else if(ev==='g'){DU.ogrd=!!p.on;dCls(1,'grd',DU.ogrd)}
  else if(ev==='stun'){const t=Math.min(1.5,+p.t||0);if(t>0){DU.stun=t;dGuard(false);dCls(0,'dstun',1);dSay(0,'Étourdi !','bad');sfx('miss')}}
  else if(ev==='drain'){const v=Math.min(.3,+p.v||0);DU.ch=Math.max(0,DU.ch-v);dSay(0,'Ultime volée !','bad')}
  else if(ev==='hp'){const f=+p.f;if(f>=0&&f<=1)DU.hp[1]=Math.max(f>0?1:0,f*DU.max[1]-DU.acc)}
  else if(ev==='ko')duelEnd(true,p.q?`${n} a abandonné.`:`Tu as vaincu ${n} en direct !`);
  else if(ev==='fin'){const f=+p.f;if(f>=0&&f<=1)DU.fin=f}}
/* training against a shadow of your own strength */
function dvTrain(){if(DU||playBusy()){toast('Termine d\'abord ta partie','');return}dvStop();$('modal').classList.remove('on');
  const me=dProf(),cl=Object.keys(DCLS),o=Object.assign({},me,{n:'Ombre',c:pick(cl),al:me.al});duelStart(o,null,'train')}
/* invitations between friends */
function dvInvite(fid){if(!S.acct||!S.acct.id){toast('Crée ton compte en ligne pour défier un ami','');return}if(fid===S.acct.id||!dvCan())return;
  dvStop();dvListen();const room=dRoomId(),t=lvJoin(fid,()=>{});lvCast(t,'duel',{id:dMyId(),n:dMyName(),room});setTimeout(()=>lvLeave(t),4000);
  DM.inv={id:fid,n:pName(fid)};dvRoom(room,`Défi envoyé à <b>${esc(DM.inv.n)}</b>. En attente de sa réponse…`)}
function dvInvited(p){if(!p||typeof p.room!=='string'||!/^dv[a-z0-9]{4,20}$/.test(p.room))return;const n=dEsc(p.n||'Un joueur').slice(0,16);
  if(DU||DM.st||playBusy())return;
  DM.pend={room:p.room,n,t:Date.now()};sfx('boss');vib([60,40,60]);
  showModal(`<h2>Duel 1 contre 1 !</h2><p><b>${n}</b> te défie : ton héros et tes alliés contre les siens.</p><div class="vbtns"><button class="big" data-dvok>Accepter</button><button class="vb2" data-dvno>Refuser</button></div>`)}
function dvFriends(){const fr=frGet().filter(id=>!S.acct||id!==S.acct.id).slice(0,8),pl=ONL.players||[];
  return fr.length?`<div class="dvfr">${fr.map(id=>{const q=pl.find(x=>x.id===id),on=q&&Date.now()-Date.parse(q.updated_at||0)<6e5;return `<div class="drow"><span>${on?'<i class="ondot" title="en ligne"></i>':''}${esc(pName(id))}</span><button class="vb2" data-dvf="${esc(id)}">Défier</button></div>`}).join('')}</div>`:''}
function dvMenu(){if(DU)return;dvListen();const first=!S.dvHow;S.dvHow=1;
  showModal(`<h2>Duel 1 contre 1</h2><p class="note">Puissance <b>${duelPow()}</b> · Alliés <b>${dAlN()}</b>${S.stats.dvw?` · Victoires en direct <b>${S.stats.dvw}</b>`:''}</p>
  <button class="big" data-dvs>Trouver un adversaire</button><div class="vbtns"><button class="vb2" data-dvt>Entraînement</button><button class="vb2" data-close>Fermer</button></div>${dvFriends()}
  <details class="dvhow"${first?' open':''}><summary>Comment jouer ?</summary><div class="dvrules"><div><i>👆</i><span><b>Tape en rythme</b> : combo jusqu'à ×3. Trop vite, tu perds le combo et ton endurance.</span></div><div><i>↔️</i><span><b>Attaque lourde annoncée</b> : glisse pour esquiver et contre-attaquer ×2.</span></div><div><i>✋</i><span><b>Maintiens le doigt</b> pour te protéger (−70 % de dégâts).</span></div><div><i>🎯</i><span>Touche les <b>points faibles</b> lumineux.</span></div><div><i>🐾</i><span>Tes <b>alliés</b> : soin, bouclier, étourdir, poison, vol d'ultime.</span></div><div><i>⚡</i><span><b>Ultime</b> : vise au bon moment. Contre celui de l'adversaire en glissant dans le sens de la flèche.</span></div></div></details>`);sfx('ui')}
function dvHtml(){return `<div class="ph"><div><h2>Duel 1 contre 1</h2><p>Affronte un vrai joueur en direct avec ton héros et tes alliés : tape vite, remplis ta jauge et place ton ultime au bon moment !</p></div></div>
  <div class="duelb"><div class="drow"><span>Puissance <b>${duelPow()}</b> · Alliés <b>${dAlN()}</b></span><button class="big" data-dvs>Trouver un adversaire</button></div>${dvFriends()}<button class="vb2" data-dvt>Entraînement</button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dvs],[data-dvf],[data-dvx],[data-dvok],[data-dvno],[data-dvt],[data-dvm],[data-dvadx]');if(!b)return;
  const ad=$('dvad');if(ad&&b.closest('#dvad'))ad.classList.remove('on');
  if(b.dataset.dvs!==undefined){$('modal').classList.remove('on');dvSeek()}
  else if(b.dataset.dvf)dvInvite(b.dataset.dvf);
  else if(b.dataset.dvt!==undefined)dvTrain();
  else if(b.dataset.dvm!==undefined)dvMenu();
  else if(b.dataset.dvx!==undefined)dvCancel();
  else if(b.dataset.dvok!==undefined){const p=DM.pend;DM.pend=null;$('modal').classList.remove('on');if(!p||Date.now()-p.t>55000){toast('Ce défi a expiré','');return}if(!dvCan())return;dvStop();DM.inv=null;dvListen();dvRoom(p.room,`Connexion au duel contre <b>${esc(p.n)}</b>…`)}
  else if(b.dataset.dvno!==undefined){const p=DM.pend;DM.pend=null;$('modal').classList.remove('on');if(p){const t=lvJoin(p.room,()=>{});lvCast(t,'no',{});setTimeout(()=>lvLeave(t),2000)}}});
setTimeout(dvListen,4000);window.addEventListener('online',()=>setTimeout(dvListen,1000));
/* ---------- village editor (v1.22): everything except the castle goes into a box, then you place it back where you like ----------
   Nothing is lost: the buildings keep their level, timers and stock. "Cancel" puts everything back where it was, "Done" places
   whatever is left in the box automatically. The box is saved, so closing the game in the middle loses nothing. */
let VED=null;
function vEdKey(q,r,w){return q+','+r+','+(w?1:0)}
function vEdStart(){if(raidLive()||RS||VED)return;if(!S.vil||!S.vil.b)return;
  const snap=S.vil.b.map(b=>[b,b.q,b.r]),box=S.vil.b.filter(b=>b.t!=='hall');if(!box.length){vToast('Rien à déplacer pour l\'instant');return}
  S.vil.b=S.vil.b.filter(b=>b.t==='hall');S.vil.ebox=box;VED={snap,box,sel:box[0].t};vMode={k:'edit'};vSheet='edit';vSel=-1;
  $('vill').classList.add('editing');dirty=true;save();sfx('build');vib(20);vToast('Village vidé : replace tes bâtiments où tu veux');vRender()}
/* put the buildings still in the box on their old place if it is free, otherwise on the nearest free tile */
function vEdAuto(only){if(!VED)return 0;const old=new Map(VED.snap.map(([b,q,r])=>[b,[q,r]])),used=new Set(S.vil.b.map(b=>vEdKey(b.q,b.r,b.t==='wall')));let n=0;
  for(const b of VED.box.slice()){if(only&&b.t!==only)continue;const w=b.t==='wall',o=old.get(b);let h=o&&inLand(o[0],o[1])&&!used.has(vEdKey(o[0],o[1],w))?o:null;
    if(!h)h=HEXES.find(([q,r])=>inLand(q,r)&&!used.has(vEdKey(q,r,w)));if(!h)continue;b.q=h[0];b.r=h[1];used.add(vEdKey(b.q,b.r,w));S.vil.b.push(b);VED.box.splice(VED.box.indexOf(b),1);n++}
  if(!VED.box.some(b=>b.t===VED.sel))VED.sel=VED.box.length?VED.box[0].t:null;return n}
function vEdEnd(){VED=null;delete S.vil.ebox;vMode=null;vSheet='';$('vill').classList.remove('editing');dirty=true;save();try{onlUpload(true)}catch(e){}vRender()}
function vEdDone(){if(!VED)return;const n=VED.box.length?vEdAuto():0;vEdEnd();sfx('claim');vToast(n?`Village enregistré (${n} bâtiment${n>1?'s':''} placé${n>1?'s':''} automatiquement)`:'Village enregistré !')}
function vEdCancel(){if(!VED)return;S.vil.b=VED.snap.map(([b,q,r])=>{b.q=q;b.r=r;return b});vEdEnd();sfx('miss');vToast('Modifications annulées')}
function vEdTap(idx,q,r){if(!VED)return;
  const here=S.vil.b.findIndex(b=>b.q===q&&b.r===r&&(VED.sel==='wall'?b.t==='wall':b.t!=='wall'));
  if(VED.sel&&VED.box.some(b=>b.t===VED.sel)){const b=VED.box.find(x=>x.t===VED.sel);
    if(hexFreeFor(q,r,b.t)){b.q=q;b.r=r;S.vil.b.push(b);VED.box.splice(VED.box.indexOf(b),1);V3&&(V3.popKey=bKey(b));sfx('build');vib(8);
      if(!VED.box.some(x=>x.t===VED.sel))VED.sel=VED.box.length?VED.box[0].t:null;vRender();return}}
  /* tapping a building already placed puts it back in the box */
  const i=idx>=0&&S.vil.b[idx]&&S.vil.b[idx].q===q&&S.vil.b[idx].r===r?idx:here>=0?here:S.vil.b.findIndex(b=>b.q===q&&b.r===r);
  if(i>=0){const b=S.vil.b[i];if(b.t==='hall'){vToast('Le château reste au centre');sfx('miss');return}S.vil.b.splice(i,1);VED.box.unshift(b);VED.sel=b.t;sfx('ui');vRender();return}
  sfx('miss');if(VED.sel)vToast('Cette case est prise : choisis une case libre')}
function vEdHtml(){const by={};for(const b of VED.box){(by[b.t]=by[b.t]||[]).push(b)}const ks=Object.keys(by);
  return `<div class="vs-h vedh"><div><h3>Éditer le village</h3><span class="lv">${VED.box.length?VED.box.length+' à replacer':'Tout est placé'}</span></div></div>
  <div class="vedbtn"><button class="vb2" data-vedcancel>Annuler</button>${VED.box.length?'<button class="vb2" data-vedauto>Tout replacer</button>':''}<button class="buy" data-veddone>Terminer</button></div>
  ${by.wall?`<button class="vb2 vedwall" data-vedauto="wall">Remparts : les remettre comme avant (${by.wall.length})</button>`:''}
  <p class="note vedn">Choisis un bâtiment puis touche une case libre. Touche un bâtiment posé pour le reprendre.</p>
  <div class="vedbox">${ks.length?ks.map(t=>`<button class="vedi${VED.sel===t?' on':''}" data-vedt="${t}"><span class="vedim">${V3&&V3.thumbs&&V3.thumbs[t]?`<img src="${V3.thumbs[t]}" alt="">`:''}</span><b>${BLD[t]?BLD[t].n:t}</b><small>×${by[t].length}</small></button>`).join(''):'<p class="note" style="grid-column:1/-1">Ton village est prêt. Appuie sur « Terminer ».</p>'}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-vedit],[data-vedt],[data-vedauto],[data-veddone],[data-vedcancel]');if(!b)return;e.stopPropagation();
  if(b.dataset.vedit!==undefined){vEdStart();return}
  if(!VED)return;
  if(b.dataset.vedt){VED.sel=b.dataset.vedt;sfx('ui');vRender()}
  else if(b.dataset.vedauto!==undefined){const n=vEdAuto(b.dataset.vedauto||'');sfx('build');vToast(n+' bâtiment'+(n>1?'s':'')+' replacé'+(n>1?'s':''));vRender()}
  else if(b.dataset.veddone!==undefined)vEdDone();
  else if(b.dataset.vedcancel!==undefined)vEdCancel()},true);
/* the game was closed while editing: the boxed buildings come back on the map */
setInterval(()=>{try{if(!VED&&S&&S.vil&&Array.isArray(S.vil.ebox)&&S.vil.ebox.length){const box=S.vil.ebox;VED={snap:box.map(b=>[b,b.q,b.r]),box:box.slice(),sel:null};vEdAuto();VED=null;delete S.vil.ebox;dirty=true;save();if($('vill').classList.contains('on'))vRender()}}catch(e){}},2000);
/* ===== 1.35 Pièces d'équipement : casques, capes et gants, butin des donjons, aperçu 3D du héros dans l'inventaire.
   The helmets, hats and capes are the KayKit Adventurers props (Knight, Mage, Barbarian, Rogue): rigid meshes under the
   head and chest bones, so they are cloned onto the hero's own bones and tinted for the rarer versions. The gloves are
   small low-poly shapes on the hand bones, in the same flat look. Old saves: S.gear.pc and S.eqg.h/c/g are optional. ===== */
var PCS={
  h:{n:'Casque',ns:'Casques',st:'hp',sd:'PV en donjon',list:[
    {k:'fer',n:'Casque de fer',r:0,src:'Knight',node:'Knight_Helmet'},
    {k:'mage',n:'Chapeau de mage',r:0,src:'Mage',node:'Mage_Hat'},
    {k:'cornes',n:'Casque à cornes',r:1,src:'Barbarian',node:'Barbarian_Hat'},
    {k:'bronze',n:'Heaume de bronze',r:1,src:'Knight',node:'Knight_Helmet',t:[1.15,.62,.22]},
    {k:'or',n:'Heaume doré',r:2,src:'Knight',node:'Knight_Helmet',t:[1.5,1.12,.25]},
    {k:'etoile',n:'Chapeau étoilé',r:2,src:'Mage',node:'Mage_Hat',t:[.55,.5,1.6]},
    {k:'givre',n:'Cornes de givre',r:2,src:'Barbarian',node:'Barbarian_Hat',t:[.5,1.1,1.6]},
    {k:'dragon',n:'Heaume du dragon',r:3,src:'Knight',node:'Knight_Helmet',t:[1.5,.22,.18]},
    {k:'ombre',n:'Chapeau d\'ombre',r:3,src:'Mage',node:'Mage_Hat',t:[.32,.18,.62]}]},
  c:{n:'Cape',ns:'Capes',st:'spd',sd:'vitesse et roulade en donjon',list:[
    {k:'voyage',n:'Cape de voyage',r:0,src:'Rogue',node:'Rogue_Cape'},
    {k:'chev',n:'Cape de chevalier',r:0,src:'Knight',node:'Knight_Cape'},
    {k:'mage',n:'Cape de mage',r:1,src:'Mage',node:'Mage_Cape'},
    {k:'fourrure',n:'Cape de fourrure',r:1,src:'Barbarian',node:'Barbarian_Cape'},
    {k:'royale',n:'Cape royale',r:2,src:'Knight',node:'Knight_Cape',t:[.5,.72,1.6]},
    {k:'braise',n:'Cape de braise',r:2,src:'Mage',node:'Mage_Cape',t:[1.6,.5,.25]},
    {k:'foret',n:'Cape sylvestre',r:2,src:'Rogue',node:'Rogue_Cape',t:[.5,1.3,.5]},
    {k:'ombre',n:'Cape d\'ombre',r:3,src:'Rogue',node:'Rogue_Cape',t:[.3,.18,.55]},
    {k:'astre',n:'Cape astrale',r:3,src:'Mage',node:'Mage_Cape',t:[1.6,1.25,.4]}]},
  g:{n:'Gants',ns:'Gants',st:'dmg',sd:'dégâts en aventure et en donjon',list:[
    {k:'cuir',n:'Gants de cuir',r:0,c:0x8a5a32},
    {k:'laine',n:'Mitaines de laine',r:0,c:0xb84a4a},
    {k:'fer',n:'Gantelets de fer',r:1,c:0xaab4c4,m:1},
    {k:'bronze',n:'Gantelets de bronze',r:1,c:0xc8803a,m:1},
    {k:'or',n:'Gantelets d\'or',r:2,c:0xffc83a,m:1},
    {k:'givre',n:'Gants de givre',r:2,c:0x7fd8ff,m:1},
    {k:'lave',n:'Poings de lave',r:3,c:0xff5a2a,m:1,e:0x661100},
    {k:'ombre',n:'Gantelets d\'ombre',r:3,c:0x5a3a9a,m:1,e:0x220044}]}};
var PCV={hp:[.08,.15,.25,.4],spd:[.04,.07,.1,.14],dmg:[.05,.1,.18,.3]};
function pcInit(){gearInit();if(!S.gear.pc)S.gear.pc={h:{},c:{},g:{}};for(const s of 'hcg'){if(!S.gear.pc[s])S.gear.pc[s]={};if(S.eqg[s]===undefined)S.eqg[s]=null}}
function pcLv(s,k){return (S.gear&&S.gear.pc&&S.gear.pc[s]&&S.gear.pc[s][k])||0}
function pcIt(s,k){return PCS[s]&&PCS[s].list.find(x=>x.k===k)}
function pcVal(s,it,l){return PCV[PCS[s].st][it.r]*(1+.12*(Math.max(1,l)-1))}
/* bonus of the equipped pieces; eq lets the inventory try an item on without equipping it */
function pcStat(st,eq){try{const E=eq||S.eqg||{};let v=0;for(const s of 'hcg'){if(PCS[s].st!==st||!E[s])continue;const it=pcIt(s,E[s]);if(it&&pcLv(s,it.k))v+=pcVal(s,it,pcLv(s,it.k))}return v}catch(e){return 0}}
function pcGive(s,k){pcInit();const it=pcIt(s,k);if(!it)return null;const l=pcLv(s,k);S.gear.pc[s][k]=Math.min(10,l+1);if(!l&&!S.eqg[s])S.eqg[s]=k;HB=null;full=true;dirty=true;return it}
function pcName(s,k){const it=pcIt(s,k);return it?it.n:''}
/* ---------- 3D: clone the props onto the hero's bones ---------- */
var PCSRC={};function pcSrc(n){if(!PCSRC[n])PCSRC[n]=loadGLB('ch_'+n).catch(e=>{delete PCSRC[n];throw e});return PCSRC[n]}
function pcTint(o,t){o.traverse(x=>{if(x.isMesh){x.material=x.material.clone();x.material.color.setRGB(x.material.color.r*t[0],x.material.color.g*t[1],x.material.color.b*t[2])}})}
async function pcNode(s,it){const src=await pcSrc(it.src);const n=src.scene.getObjectByName(it.node);if(!n)return null;const c=n.clone(true);c.visible=true;c.traverse(x=>{x.visible=true;if(x.isMesh){x.castShadow=true;x.material=x.material.clone()}});if(it.t)pcTint(c,it.t);c.userData.pc=1;return {o:c,bone:n.parent?n.parent.name:'head'}}
function pcGlove(T,it){const g=new T.Group(),mat=new T.MeshStandardMaterial({color:it.c,roughness:it.m?.45:.85,metalness:it.m?.55:0,flatShading:true,emissive:it.e||0});
  const fist=new T.Mesh(new T.IcosahedronGeometry(.15,1),mat);fist.scale.set(1.05,.95,1.05);fist.position.y=.06;g.add(fist);
  const cuff=new T.Mesh(new T.CylinderGeometry(.14,.12,.11,8),mat);cuff.position.y=-.07;g.add(cuff);
  if(it.m){const k=new T.Mesh(new T.BoxGeometry(.2,.05,.07),mat);k.position.set(0,.13,.09);g.add(k)}g.userData.pc=1;g.traverse(x=>{if(x.isMesh)x.castShadow=true});return g}
/* pc = {h,c,g} piece keys; T = the three.js namespace of the scene */
async function pcApply(g,pc,T){if(!pc||!T)return;const bone=n=>{let b=null;g.scene.traverse(o=>{if(!b&&o.isBone&&o.name.replace(/[^a-z]/gi,'').toLowerCase()===n)b=o});return b};
  if(pc.h&&pcIt('h',pc.h)){g.scene.traverse(o=>{if(!o.userData.pc&&/_Helmet$|_Hat$/.test(o.name))o.visible=false});try{const r=await pcNode('h',pcIt('h',pc.h));const b=r&&bone(r.bone.replace(/[^a-z]/gi,'').toLowerCase());if(b)b.add(r.o)}catch(e){}}
  if(pc.c&&pcIt('c',pc.c)){g.scene.traverse(o=>{if(!o.userData.pc&&/_Cape$/.test(o.name))o.visible=false});try{const r=await pcNode('c',pcIt('c',pc.c));const b=r&&bone(r.bone.replace(/[^a-z]/gi,'').toLowerCase());if(b)b.add(r.o)}catch(e){}}
  if(pc.g&&pcIt('g',pc.g)){const it=pcIt('g',pc.g);for(const n of ['handl','handr']){const b=bone(n);if(b){const m=pcGlove(T,it);const ws=b.getWorldScale(new T.Vector3());const gs=g.scene.getWorldScale(new T.Vector3());m.scale.setScalar(gs.x/Math.max(1e-4,ws.x));b.add(m)}}}}
function pcMine(){pcInit();const o={};for(const s of 'hcg')if(S.eqg[s]&&pcLv(s,S.eqg[s]))o[s]=S.eqg[s];return o}
/* ---------- icons of the pieces, baked once like the other 3D icons ---------- */
let pcIcP=null;
function pcIcons(){if(pcIcP)return pcIcP;pcIcP=(async()=>{const ch=await cget('pcicn1');if(ch){Object.assign(ICN,ch);return}
  await three();const T=G3.T,{R,sc}=heroRig(T);R.setSize(112,112);const cam=new T.PerspectiveCamera(30,1,.1,60),out={};
  for(const s of 'hcg')for(const it of PCS[s].list){let o;if(s==='g')o=pcGlove(T,it);else{const r=await pcNode(s,it);if(!r)continue;o=r.o;o.position.set(0,0,0);o.rotation.set(0,0,0)}
    const g=new T.Group();g.add(o);g.rotation.set(.25,s==='c'?Math.PI+.5:.55,0);sc.add(g);g.updateMatrixWorld(true);const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).length()||1;
    cam.position.set(c.x,c.y+sz*.3,c.z+sz*1.3);cam.lookAt(c);R.render(sc,cam);out['pc_'+s+'_'+it.k]=inkOutline(R.domElement);sc.remove(g)}
  R.dispose();Object.assign(ICN,out);cset('pcicn1',out);full=true;if(document.body.classList.contains('invfull'))invRefresh()})().catch(e=>{pcIcP=null;console.error(e)});return pcIcP}
const PCIC={h:'⛑️',c:'🧥',g:'🧤'};
function pcImg(s,k,lock){const src=ICN['pc_'+s+'_'+k];return src?`<img class="i3d" src="${src}" alt="" style="${lock?'filter:brightness(0) opacity(.3)':''}">`:`<span class="pcem" style="${lock?'opacity:.3;filter:grayscale(1)':''}">${PCIC[s]}</span>`}
/* ---------- loot ---------- */
function pcRoll(L){const x=Math.random(),leg=Math.min(.1,.015+L*.004),epi=Math.min(.25,.06+L*.01),rar=.35,r=x<leg?3:x<leg+epi?2:x<leg+epi+rar?1:0;
  const s='hcg'[Math.floor(Math.random()*3)],li=PCS[s].list.filter(i=>i.r===r);return [s,pick(li.length?li:PCS[s].list).k]}
/* 1.36 loot odds: a harder dungeon (level, difficulty, mythic key) gives rarer items; the boss counts as 5 levels higher.
   D=1 (level 1 normal): 66 / 27 / 7 / 1 %; D=14 (level 10 heroic): 38 / 34 / 23 / 5 %; D=33: 18 / 40 / 30 / 12 %; capped at 12 % legendary and 30 % epic */
function cdLootD(G,why){return (G?Math.max(1,G.L|0):1)+4*Math.max(0,G&&G.dif?CDDIF.indexOf(G.dif):0)+2*((G&&G.K)|0)+(why==='boss'?5:why==='secret'?8:0)}
function cdLootP(D){const leg=Math.min(12,.6+.33*D),epi=Math.min(30,5.5+1.25*D),rar=Math.min(40,26+.55*D);return [100-leg-epi-rar,rar,epi,leg]}
function cdLootR(G,why){const p=cdLootP(cdLootD(G,why));let x=Math.random()*100;for(let r=3;r>=1;r--){if(x<p[r])return r;x-=p[r]}return 0}
/* one item for the dungeon bag: a piece (55 %), a weapon (25 %) or a left-hand item / armour (20 %), its rarity from cdLootR */
function dgLoot(G,why){const L=G?G.L|0:1,x=Math.random(),R=cdLootR(G,why);let it=null;const byR=(li,f)=>{const a=li.filter(f);return a.length?a:li};
  if(x<.55){const s='hcg'[Math.floor(Math.random()*3)],k=pick(byR(PCS[s].list,i=>i.r===R)).k;const l0=pcLv(s,k),o=pcGive(s,k);it={n:o.n,r:o.r,img:pcImg(s,k),t:PCS[s].n,eq:s+':'+k,nw:!l0}}
  else if(x<.8){const w=pick(byR(WEAP,w=>w.r===R)),l0=wLvl(w.k);giveWeapon(w);it={n:w.n,r:w.r,img:weaponImg(w),t:'Arme',eq:'w:'+w.k,nw:!l0}}
  else{gearInit();if(Math.random()<.6){const o=pick(byR(OFFH,o=>o.r===R)),l0=gLv('off',o.k);S.gear.off[o.k]=Math.min(10,l0+1);it={n:o.n,r:o.r,img:offImg(o),t:'Main gauche',eq:'o:'+o.k,nw:!l0}}
    else{const idx=ARM.map((a,i)=>i).filter(i=>i>0&&ARM[i].r===R),i=pick(idx.length?idx:[1]),l0=gLv('arm',i);S.gear.arm[i]=Math.min(10,l0+1);it={n:ARM[i].n,r:ARM[i].r,img:`<span class="garm" style="background:${ARM[i].tint?`rgb(${ARM[i].tint.map(v=>Math.min(255,Math.round(v*150))).join(',')})`:'#cfc6b4'}"></span>`,t:'Armure',eq:'a:'+i,nw:!l0}}}
  dirty=true;full=true;if(G){G.bag=G.bag||[];G.bag.push(it);cdSay(`Butin : ${it.n} (${RAR[it.r].n})`,'good');try{const h=cdMine(G);if(h&&G.r)cdBurst(G,h.x,1.4,h.z,parseInt(RAR[it.r].c.slice(1),16),16,3)}catch(e){}}return it}
/* ---------- hero bonuses, for the inventory comparison: eq = a trial equipment ---------- */
function heroBon(tr){gearInit();pcInit();const E0={eq:S.def.eq,off:S.eqg.off,arm:S.eqg.arm,h:S.eqg.h,c:S.eqg.c,g:S.eqg.g};let r;
  try{if(tr){if(tr.w!==undefined)S.def.eq=tr.w;for(const k of ['off','arm','h','c','g'])if(tr[k]!==undefined)S.eqg[k]=tr[k]}
    r={tap:Math.round((eqTap()+armTap()+pcStat('dmg'))*100),hp:Math.round((.1*(S.eqg.arm||0)+gearStat('hp')+pcStat('hp'))*100),spd:Math.round(pcStat('spd')*100),crit:Math.round(gearStat('crit')*100),gold:Math.round(gearStat('gold')*100)}}
  finally{S.def.eq=E0.eq;S.eqg.off=E0.off;S.eqg.arm=E0.arm;S.eqg.h=E0.h;S.eqg.c=E0.c;S.eqg.g=E0.g}return r}
const HBL={tap:'Coups',hp:'Vie',spd:'Vitesse',crit:'Critique',gold:'Or'};
function heroBonHtml(tr){const a=heroBon(),b=tr?heroBon(tr):null;return `<div class="i3st">${Object.keys(HBL).map(k=>{const d=b?b[k]-a[k]:0;return `<span><small>${HBL[k]}</small><b>+${(b||a)[k]} %</b>${d?`<i class="${d>0?'up':'dn'}">${d>0?'▲ +':'▼ '}${d}</i>`:''}</span>`}).join('')}</div>`}
/* ---------- live 3D hero in the inventory, turning slowly; drag to turn it ---------- */
var I3=null,ITRY=null;
function i3Trial(){if(!ITRY)return null;const [t,v]=ITRY.split(':');return t==='w'?{w:v}:t==='o'?{off:v}:t==='a'?{arm:+v||0}:'hcg'.includes(t)?{[t]:v}:null}
async function inv3d(){const el=$('inv3d');if(!el||!document.body.classList.contains('invfull'))return;const tr=i3Trial(),key=heroKey()+'|'+JSON.stringify(pcMine())+'|'+(ITRY||'');
  $('inv3ds').innerHTML=heroBonHtml(tr)+(ITRY?`<div class="i3try"><b>Essai : ${esc(invItemName(ITRY))}</b><button class="vb2" data-i3eq="${esc(ITRY)}">Équiper</button><button class="vb2 alt" data-i3no>Annuler</button></div>`:'');
  if(I3&&I3.key===key)return;await three();const T=G3.T;
  if(!I3){const {R,sc}=heroRig(T);R.setPixelRatio(Math.min(2,devicePixelRatio||1));const cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,1.5,5.6);cam.lookAt(0,1,0);I3={R,sc,cam,T,g:null,mx:null,ry:.5,drag:null,raf:0,key:''};el.appendChild(R.domElement);
    const cv=R.domElement;cv.addEventListener('pointerdown',e=>{I3.drag=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(I3&&I3.drag!=null){I3.ry+=(e.clientX-I3.drag)*.012;I3.drag=e.clientX}});cv.addEventListener('pointerup',()=>{if(I3)I3.drag=null});
    let last=performance.now();const loop=now=>{if(!I3)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(I3.drag==null)I3.ry+=dt*.35;if(I3.g){I3.g.scene.rotation.y=I3.ry;I3.mx&&I3.mx.update(dt)}
      const w=el.clientWidth,h=el.clientHeight;if(w&&h&&(I3.w!==w||I3.h!==h)){I3.w=w;I3.h=h;I3.R.setSize(w,h);I3.cam.aspect=w/h;I3.cam.updateProjectionMatrix()}I3.R.render(I3.sc,I3.cam);I3.raf=requestAnimationFrame(loop)};I3.raf=requestAnimationFrame(loop)}
  I3.key=key;const id=curForm(),H=HERO3D[id];
  const E0=tr?{eq:S.def.eq,off:S.eqg.off,arm:S.eqg.arm,h:S.eqg.h,c:S.eqg.c,g:S.eqg.g}:null;let g;
  try{if(tr){if(tr.w!==undefined)S.def.eq=tr.w;for(const k of ['off','arm','h','c','g'])if(tr[k]!==undefined)S.eqg[k]=tr[k]}g=await charModel(H);await applyGear(g,H)}
  finally{if(E0){S.def.eq=E0.eq;S.eqg.off=E0.off;S.eqg.arm=E0.arm;S.eqg.h=E0.h;S.eqg.c=E0.c;S.eqg.g=E0.g}}
  if(!I3||I3.key!==key){freeObj(g.scene);return}if(I3.g){I3.sc.remove(I3.g.scene);freeObj(I3.g.scene)}I3.g=g;I3.sc.add(g.scene);const mx=new T.AnimationMixer(g.scene),cl=g.animations.find(a=>a.name==='Idle');if(cl)mx.clipAction(cl).play();I3.mx=mx}
function inv3dStop(){if(!I3)return;cancelAnimationFrame(I3.raf);if(I3.g)freeObj(I3.g.scene);try{I3.R.dispose();I3.R.forceContextLoss&&I3.R.forceContextLoss()}catch(e){}I3.R.domElement.remove();I3=null;ITRY=null}
function invItemName(eq){const [t,v]=eq.split(':');if(t==='w'){const w=WEAP.find(x=>x.k===v);return w?w.n:''}if(t==='o'){const o=OFFH.find(x=>x.k===v);return o?o.n:'Rien'}if(t==='a')return (ARM[+v]||ARM[0]).n;if('hcg'.includes(t))return v?pcName(t,v):'Rien';return ''}
document.addEventListener('click',e=>{const a=e.target.closest('[data-i3eq]');if(a){const [t,v]=a.dataset.i3eq.split(':');ITRY=null;gearInit();pcInit();if(t==='w'&&wLvl(v))S.def.eq=v;if(t==='o')S.eqg.off=v||null;if(t==='a')S.eqg.arm=+v||0;if('hcg'.includes(t))S.eqg[t]=v||null;
    sfx('relic');vib(15);HB=null;renderHero();full=true;dirty=true;save();invRefresh();return}
  if(e.target.closest('[data-i3no]')){ITRY=null;inv3d();return}
  const tr=e.target.closest('[data-itry]');if(tr){ITRY=tr.dataset.itry;$('modal').classList.remove('on');inv3d();$('invw').scrollTop=0;return}});
/* ===== 1.32 Autel des essences: essences were only spent on a few evolutions, then piled up.
   Each element now strengthens one part of the game for good (an affinity level, bought with that element),
   and 3 essences of one element can be turned into 1 of another.
   The bonuses act where the adventure's adaptive monsters do not cancel them: village, defense, towers, group dungeon, gold.
   S.aff {nature,feu,glace,ombre,astral} is optional: old saves start at 0. Function declarations only (used early by the village). ===== */
var AFF={
  nature:{n:'Sève des carrières',d:l=>`+${5*l} % de pierre dans les carrières du village`,s:'+5 % pierre'},
  feu:{n:'Ardeur des remparts',d:l=>`+${6*l} % de dégâts en Défense`,s:'+6 % Défense'},
  glace:{n:'Givre des tours',d:l=>`+${6*l} % de dégâts des tours (mode Tours) · +${(l*.5).toFixed(1).replace('.',',')} s contre les boss`,s:'+6 % tours, +0,5 s boss'},
  ombre:{n:'Lame d\'ombre',d:l=>`+${5*l} % de dégâts de Lumi dans le donjon en groupe`,s:'+5 % donjon'},
  astral:{n:'Faveur des étoiles',d:l=>`+${4*l} % d'or partout`,s:'+4 % or'}
};
function affL(k){return (S&&S.aff&&S.aff[k])||0}
function affCost(l){return Math.ceil(3*Math.pow(1.4,l))}
function affMul(k,p){return 1+p*affL(k)}
function affBuy(k){if(!AFF[k])return;const c=affCost(affL(k));if((S.ess[k]||0)<c){toast('Pas assez d\'essence '+EL[k].n,elIcon(k));sfx('miss');return}
  S.ess[k]-=c;if(!S.aff)S.aff={};S.aff[k]=affL(k)+1;sfx('relic');vib(20);toast(`${AFF[k].n} niveau ${S.aff[k]}`,elIcon(k));full=true;dirty=true;save()}
/* transmutation: 3 of one element give 1 of another, to unblock an evolution */
let TRF='nature',TRT='feu';
function affTrans(n){if(TRF===TRT)return;const k=3*n;if((S.ess[TRF]||0)<k){toast('Pas assez d\'essence '+EL[TRF].n,elIcon(TRF));sfx('miss');return}
  S.ess[TRF]-=k;S.ess[TRT]=(S.ess[TRT]||0)+n;sfx('claim');toast(`+${n} essence ${EL[TRT].n}`,elIcon(TRT));full=true;dirty=true;save()}
function affHtml(){
  const sel=(id,v)=>`<select id="${id}" aria-label="${id==='trf'?'Donner':'Recevoir'}">${ELK.map(k=>`<option value="${k}" ${k===v?'selected':''}>${EL[k].n} (${S.ess[k]||0})</option>`).join('')}</select>`;
  return `<div class="ph"><div><h2>Autel des essences</h2><p>Chaque essence renforce pour toujours une partie du jeu. Les évolutions en demandent aussi : garde-en un peu !</p></div></div>
  <div class="affl">${ELK.map(k=>{const l=affL(k),c=affCost(l),ok=(S.ess[k]||0)>=c,a=AFF[k];return `<div class="affr" style="--ec:${EL[k].c}"><span class="affi">${elIcon(k)}</span><div><b>${a.n} <small>niv ${l}</small></b><small>${l?a.d(l):'Pas encore éveillée'}</small><span class="nx">Niveau suivant : ${a.s}</span></div><button class="vb2 ${ok?'':'off'}" data-affb="${k}" ${ok?'':'aria-disabled="true"'}>${elIcon(k)} ${c}</button></div>`}).join('')}</div>
  <div class="afft"><b>Transmuter</b><span>3 ${sel('trf',TRF)} → 1 ${sel('trt',TRT)}</span><button class="vb2" data-afft="1">×1</button><button class="vb2" data-afft="5">×5</button></div>`}
onPanel(e=>{const b=e.target.closest('[data-affb]');if(b){affBuy(b.dataset.affb);return}const t=e.target.closest('[data-afft]');if(t)affTrans(+t.dataset.afft)});
document.addEventListener('change',e=>{if(e.target.id==='trf'){TRF=e.target.value;full=true}if(e.target.id==='trt'){TRT=e.target.value;full=true}});
/* ---------- expeditions (1.11): Lumi's companions leave on an expedition while you play or are away.
   Three destinations a day; a safe route always brings its reward, a risky one brings more but can go wrong
   (decided when they leave, so closing the game changes nothing) ---------- */
const EXPD=[
  {n:'Ruines de la Prairie',d:'De vieilles pierres taillées à rapporter au village.',k:'stone'},
  {n:'Grottes de cristal',d:'Des essences brillent au fond des grottes.',k:'ess'},
  {n:'Camp des marchands',d:'Les marchands paient bien les escortes.',k:'gold'},
  {n:'Tour oubliée',d:'Un grimoire de cartes dort en haut de la tour.',k:'pack'},
  {n:'Lac des étoiles',d:'Les étoiles tombent dans ce lac la nuit.',k:'stars'},
  {n:'Marais sauvage',d:'Les bêtes du portail gardent des trésors.',k:'stone'}];
const EXPT=[[30,'30 min'],[120,'2 h'],[360,'6 h']];
function expDay(){const d=dayKey();let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const o=[...EXPD.keys()];for(let i=o.length-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=h%(i+1);[o[i],o[j]]=[o[j],o[i]]}return o.slice(0,3).map((di,i)=>({di,ti:i}))}
const expOpen=()=>(S.comp||[]).filter(l=>l>0).length>=1;
function expRew(di,ti,risk,ok){const E=EXPD[di],m=EXPT[ti][0]/30,ncomp=(S.comp||[]).filter(l=>l>0).length,f=m*(1+ncomp*.04)*(risk?(ok?2.2:.3):1),hl=typeof hallL==='function'?hallL():1;
  return E.k==='stone'?{stone:Math.round(60*hl**1.5*f)}:E.k==='ess'?{ess:Math.max(1,Math.round(3*f))}:E.k==='gold'?{gold:Math.ceil(goldOf(Math.max(1,S.maxZone))*goldMult()*8*f)}:E.k==='pack'?{packs:Math.max(1,Math.round(f/4)),stone:Math.round(15*hl*f)}:{stars:Math.max(1,Math.round(2*f))}}
function expTxt(r){return [r.stone?fmt(r.stone)+' pierres':'',r.ess?r.ess+' essences':'',r.gold?fmt(r.gold)+' or':'',r.packs?r.packs+' paquet'+(r.packs>1?'s':''):'',r.stars?r.stars+' étoiles':''].filter(Boolean).join(' · ')}
function expHtml(){if(!expOpen())return '';const x=S.exp,now=Date.now();
  if(x){const E=EXPD[x.di],left=x.t1-now;return `<div class="expb"><div class="eh"><b>Expédition : ${E.n}</b><small>${x.risk?'Route risquée':'Route sûre'} · ${left>0?'retour dans '+fmtT(left/1000):'tes compagnons sont rentrés !'}</small></div>${left>0?`<div class="bar"><i style="width:${Math.round(100*(1-left/(x.t1-x.t0)))}%"></i></div>`:'<button class="claim" data-expok>Voir le butin</button>'}</div>`}
  const g=S.expD===dayKey()?S.expN|0:0;if(g>=3)return `<div class="expb"><div class="eh"><b>Expéditions</b><small>Tes compagnons se reposent : 3 expéditions par jour, reviens demain.</small></div></div>`;
  return `<div class="expb"><div class="eh"><b>Expéditions du jour (${3-g} restante${3-g>1?'s':''})</b><small>Tes compagnons partent explorer, même quand tu ne joues pas. Plus tu as de compagnons, plus ils rapportent.</small></div>
  ${expDay().map(({di,ti})=>{const E=EXPD[di];return `<div class="expr"><div><b>${E.n} · ${EXPT[ti][1]}</b><small>${E.d}<br>Sûre : ${expTxt(expRew(di,ti,0,1))}<br>Risquée (6 chances sur 10) : ${expTxt(expRew(di,ti,1,1))}</small></div><div class="exbtn"><button class="vb2" data-expgo="${di}:${ti}:0">Sûre</button><button class="vb2 risk" data-expgo="${di}:${ti}:1">Risquée</button></div></div>`}).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-expgo],[data-expok]');if(!b)return;
  if(b.dataset.expgo){if(S.exp)return;const [di,ti,r]=b.dataset.expgo.split(':').map(Number);if(!EXPD[di]||!EXPT[ti])return;if(S.expD!==dayKey()){S.expD=dayKey();S.expN=0}if(S.expN>=3)return;S.expN++;
    const now=Date.now();S.exp={di,ti,risk:r?1:0,ok:r?Math.random()<.6:true,t0:now,t1:now+EXPT[ti][0]*60000};dirty=true;save();sfx('march');toast('Tes compagnons partent en expédition !','');renderPanel();try{notifPlan()}catch(x){}return}
  if(b.dataset.expok!==undefined){const x=S.exp;if(!x||Date.now()<x.t1)return;const r=expRew(x.di,x.ti,x.risk,x.ok);S.exp=null;
    if(r.stone)S.stone=(S.stone||0)+r.stone;if(r.gold){S.gold+=r.gold;S.stats.earned+=r.gold}if(r.stars)S.stars+=r.stars;if(r.packs)S.packs=(S.packs||0)+r.packs;
    if(r.ess){const el=biome(S.maxZone).el;S.ess[el]=(S.ess[el]||0)+r.ess}dirty=true;save();sfx(x.risk&&!x.ok?'fail':'relic');
    showModal(`<h2>${x.risk?(x.ok?'Expédition réussie !':'Expédition difficile…'):'Retour d\'expédition'}</h2><p>${x.risk&&!x.ok?'La route risquée a mal tourné : tes compagnons rapportent quand même un peu.':'Tes compagnons rentrent de : <b>'+EXPD[x.di].n+'</b>.'}</p><p><b>${expTxt(r)}</b></p><button class="big" data-close>Super !</button>`);renderPanel()}});
setInterval(()=>{if(S&&S.exp&&typeof tabNow!=='undefined'&&tabNow==='comp')renderPanel()},30000);
/* ===== "L'étincelle du début": the scripted intro for new players (about 2 minutes).
   It plays in a sandbox: S is copied when it starts, nothing is saved while it runs (save() and cloudSave() check INTRO),
   and the copy is put back at scene 5 or on "Passer le tuto", so the player starts from the normal first state
   (castle level 1 and the first buildings). S.intro=1 marks it as seen. ===== */
var INTRO=null;
const IFX=html=>{const s=$('istage');if(!s)return;s.innerHTML=html;s.classList.toggle('on',!!html);const o=$('intro');if(o)o.classList.toggle('st',!!html)};
const iTaps=()=>S.stats.taps-INTRO.b.taps;
const ISTEPS=[
  /* Scene 1: the spark and the first blow */
  {sc:1,t:'Lumi, jeune villageois, part à l\'aventure à mains nues. Un squelette ! <b>Tape-le.</b>',el:'#mon',
    in(){INTRO_MON='skeleton';try{spawn()}catch(e){}},done:()=>iTaps()>=3,max:14},
  {sc:1,t:'Tape vite et sans t\'arrêter : c\'est un <b>combo</b>, chaque coup frappe plus fort.',el:'#mon',done:()=>combo>=5,max:9},
  {sc:1,t:'Un <b>point faible</b> brille sur le monstre : touche-le pour un gros coup !',el:()=>$('weak').style.display==='block'?'#weak':'#mon',
    in(){nextWeak=0},done:()=>S.stats.weak>INTRO.b.weak,max:9},
  {sc:1,t:'Un <b>coffre volant</b> ! Attrape-le avant qu\'il ne s\'envole.',el:'.chest',
    in(){try{spawnChest()}catch(e){}},done:()=>!document.querySelector('.chest'),max:9},
  /* Scene 2: village and evolution (preview) */
  {sc:2,t:'Voici ton <b>village</b> : le Château, la mine, la caserne, la tour d\'archer… Tu le feras grandir.',el:'#vmapw',next:1,
    in(){try{openVillage()}catch(e){}},max:9},
  {sc:2,t:'Aperçu : avec des étoiles, Lumi <b>évolue</b>. Le voici en Guerrier ! Lance <b>Tourbillon</b>.',el:'[data-sk=tourbillon]',
    in(){try{closeVillage()}catch(e){}S.path=['egg','lumi','guerrier'];S.cds={};try{renderHero();renderSkills()}catch(e){}full=true;iFlash();sfx('evolve')},
    done:()=>(S.cds.tourbillon||0)>Date.now(),max:10,out(){if(!((S.cds.tourbillon||0)>Date.now()))try{useSkill('tourbillon')}catch(e){}}},
  {sc:2,t:'Et voici un <b>paquet de 5 cartes</b>. Chaque carte donne un bonus pour toujours. Retourne-les !',el:null,
    in(){try{openPack()}catch(e){}},done:()=>!$('open').classList.contains('on'),max:20,out(){if($('open').classList.contains('on')){$('open').classList.remove('on');OPEN=null;full=true}}},
  /* Scene 3: the other modes (preview) */
  {sc:3,t:'<b>Défendre</b> : ta troupe de soldats et d\'aventuriers passe par des portes. Choisis la bonne !',el:null,stage:()=>`<div class="iprev idef"><h4>Défendre</h4><div class="igates"><button data-igate="1" class="ok">×2</button><button data-igate="0" class="ko">−5</button></div><div class="itroop">${'<i></i>'.repeat(6)}</div><p id="igm">Quelle porte prendre ?</p></div>`,done:()=>INTRO.gate,max:10},
  {sc:3,t:'<b>Tours</b> : place des tours le long de la voie pour que rien n\'atteigne le Château.',el:null,next:1,max:8,stage:()=>`<div class="iprev itd"><h4>Tours</h4><div class="ilane">${i3('vb_td','🗼')}<span class="imob">${i3('soul','💀')}</span><span class="imob d2">${i3('soul','💀')}</span>${i3('tab_vil','🏰')}</div><p>Voie des monstres → Château</p></div>`},
  {sc:3,t:'<b>Donjon en groupe</b> : de 1 à 4 joueurs, chacun son rôle. Le Roi d\'os incante : <b>interromps-le !</b>',el:null,max:12,done:()=>INTRO.intr,
    stage:()=>`<div class="iprev idg"><h4>Donjon en groupe · 1 à 4 joueurs</h4><div class="iroles"><span>🛡 Tank</span><span>✚ Healer</span><span>⚔ DPS</span></div><div class="iboss">${i3('sk_eclipse','💀')}<b>Roi d'os</b><u><i id="icast"></i></u></div><button class="big" data-iintr>Interrompre !</button></div>`},
  /* Scene 4: the surprise raid */
  {sc:4,t:'Alerte ! Le <b>Roi d\'os</b>, aux ordres du Roi-Liche, lance un raid surprise !',el:null,max:6,
    in(){document.body.classList.add('iraid');sfx('boss');try{shake()}catch(e){}vib([60,40,90])},
    stage:()=>`<div class="iraidv"><div class="iwave">${Array.from({length:14},(_,i)=>`<span style="--d:${(i%7)*.25}s;--y:${(i*37)%70}%">${i3('soul','💀')}</span>`).join('')}</div><div class="iking">${i3('sk_eclipse','💀')}<b>👑 Roi d'os</b></div><p class="ialert">⚠ RAID</p></div>`},
  {sc:4,t:'Bien trop fort pour l\'instant… On se replie au village !',el:null,max:4},
  /* Scene 5: back to castle level 1 */
  {sc:5,t:'',el:null,in(){iRestore();document.body.classList.remove('iraid')},
    stage:()=>`<div class="iprev iend"><h4>Le calme revient</h4><p>Lumi repart avec son <b>Château niveau 1</b> et ses premiers bâtiments. Deviens plus fort dans l'aventure, et un jour, tu repousseras le Roi d'os !</p><p class="ibeta">Bêta gratuite, jouable dans le navigateur : le jeu évolue encore.</p><button class="big" data-iend>C'est parti !</button></div>`,done:()=>INTRO.end,max:600}
];
function iFlash(){const f=$('flash');f.style.background='#fff';f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>{f.style.transition='opacity 1s';f.style.opacity=0})}
function introStart(){if(INTRO||(typeof CG!=='undefined'&&CG)||DU||D||CH)return;
  $('modal').classList.remove('on');
  INTRO={snap:JSON.stringify(S),i:-1,t0:Date.now(),b:{taps:S.stats.taps,weak:S.stats.weak||0},gate:0,intr:0,end:0};
  let o=$('intro');if(!o){o=document.createElement('div');o.id='intro';o.innerHTML=`<div class="ispot"></div><div class="itop"><div class="iprog">${[1,2,3,4,5].map(n=>`<i data-isc="${n}"></i>`).join('')}</div><button class="iskip" data-iskip>Passer le tuto</button></div><div id="istage"></div><div class="ibub"><p></p><button class="vb2" data-inext>Suivant</button></div>`;document.body.appendChild(o)}
  o.classList.add('on');introNext();INTRO.iv=setInterval(introTick,150)}
function introNext(){const I=INTRO;if(!I)return;const cur=ISTEPS[I.i];if(cur&&cur.out)try{cur.out()}catch(e){}
  I.i++;const st=ISTEPS[I.i];if(!st)return introEnd();I.st=Date.now();
  if(st.in)try{st.in()}catch(e){}
  IFX(st.stage?st.stage():'');const o=$('intro');o.querySelector('.ibub p').innerHTML=st.t;o.querySelector('.ibub').style.display=st.t?'':'none';o.querySelector('[data-inext]').style.display=st.next?'':'none';
  o.querySelectorAll('[data-isc]').forEach(e=>{const n=+e.dataset.isc;e.className=n<st.sc?'ok':n===st.sc?'on':''});o.dataset.sc=st.sc;
  if(st.sc===3&&st.stage&&/icast/.test(st.stage()))iCast()}
function iCast(){const I=INTRO;let k=0;const run=()=>{if(INTRO!==I||I.intr)return;const c=$('icast');if(!c)return;k=(k+4)%120;c.style.width=Math.min(100,k)+'%';c.parentNode.classList.toggle('late',k>100);setTimeout(run,60)};run()}
function introTick(){const I=INTRO;if(!I)return;const st=ISTEPS[I.i];if(!st)return;
  /* tips and windows the preview would open wait for real play (their flags come back with the copy) */
  if($('modal').classList.contains('on'))$('modal').classList.remove('on');const o=$('intro'),sp=o.querySelector('.ispot');
  const sel=typeof st.el==='function'?st.el():st.el,e=sel&&document.querySelector(sel),rc=e&&e.getClientRects().length?e.getBoundingClientRect():null;
  if(rc&&rc.width){sp.style.display='block';sp.style.left=rc.left-8+'px';sp.style.top=rc.top-8+'px';sp.style.width=rc.width+16+'px';sp.style.height=rc.height+16+'px';
    const bub=o.querySelector('.ibub'),H=innerHeight;if(rc.top+rc.height/2>H*.55){bub.style.top='auto';bub.style.bottom=Math.max(12,H-rc.top+14)+'px'}else{bub.style.bottom='auto';bub.style.top=Math.min(H-140,rc.bottom+14)+'px'}}
  else{sp.style.display='none';const bub=o.querySelector('.ibub');bub.style.top='auto';bub.style.bottom=($('istage').classList.contains('on')?14:Math.max(14,innerHeight*.12))+'px'}
  const el=(Date.now()-I.st)/1000;if((st.done&&st.done())||el>st.max)introNext()}
/* puts the copy taken at the start back, then refreshes what the intro touched */
function iRestore(){const I=INTRO;if(!I||I.restored)return;I.restored=1;
  try{if($('vill').classList.contains('on'))closeVillage()}catch(e){}
  if($('open').classList.contains('on')){$('open').classList.remove('on');OPEN=null}
  INTRO_MON=null;try{if(chestEl){chestEl.remove();chestEl=null}}catch(e){}try{hideWeak()}catch(e){}
  const o=JSON.parse(I.snap);for(const k of Object.keys(S))delete S[k];Object.assign(S,o);
  try{spawn();renderHero();renderSkills();tabsLock()}catch(e){}full=true}
function introEnd(skip){const I=INTRO;if(!I)return;iRestore();clearInterval(I.iv);INTRO=null;S.intro=1;dirty=true;
  document.body.classList.remove('iraid');const o=$('intro');if(o)o.classList.remove('on');IFX('');try{save()}catch(e){}
  if(skip)toast('Tutoriel passé. Bonne aventure !','');else sfx('claim')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-iskip],[data-inext],[data-igate],[data-iintr],[data-iend],[data-introgo]');if(!b)return;
  if(b.dataset.introgo!==undefined){$('modal').classList.remove('on');introStart();return}
  const I=INTRO;if(!I)return;
  if(b.dataset.iskip!==undefined){introEnd(true);return}
  if(b.dataset.inext!==undefined){introNext();return}
  if(b.dataset.igate!==undefined){const ok=b.dataset.igate==='1';const t=document.querySelector('.itroop');if(t)t.innerHTML='<i></i>'.repeat(ok?12:1);$('igm').textContent=ok?'Bien vu ! Ta troupe double.':'Aïe, −5 soldats… L\'autre porte était meilleure !';sfx(ok?'claim':'ui');setTimeout(()=>{if(INTRO===I)I.gate=1},1100);return}
  if(b.dataset.iintr!==undefined){const c=$('icast');const w=c?parseFloat(c.style.width)||0:0;I.intr=1;b.textContent=w<100?'Interrompu ! +20 Ferveur':'Trop tard… mais bien essayé !';b.disabled=true;sfx('claim');setTimeout(()=>{if(INTRO===I)introNext()},1100);return}
  if(b.dataset.iend!==undefined)I.end=1});
/* new players see it once, right after the title screen */
const introDue=()=>!S.intro&&S.tut===0&&(S.maxZone||1)<=1&&(S.stats.taps||0)<5;
/* a newer save arriving from the cloud wins: the intro stops without putting its copy back */
function introAbort(){const I=INTRO;if(!I)return;clearInterval(I.iv);INTRO=null;INTRO_MON=null;S.intro=1;document.body.classList.remove('iraid');const o=$('intro');if(o)o.classList.remove('on');IFX('')}
/* ===== 1.31 unified inventory: equipment (weapons, shields, armours, spells, relics), resources, cards and decks, rewards.
   It only reads S; the two small additions are optional and old saves work as before:
   S.invSeen {"w:epee":level seen} for the "Nouveau" badge, S.invPin {"w:epee":1} for items pinned at the top. ===== */
let invC='eq';const INVV=[];
const INVK=['w','o','a','s','r'];
/* the first time, everything already owned counts as seen (no wall of "Nouveau" on an old save) */
function invSeen0(){if(S.invSeen)return;S.invSeen={};const t0=invT;for(const t of INVK){invT=t;for(const x of invItems())if(x.l)S.invSeen[x.eq]=x.l}invT=t0}
const invNew=x=>x.l>0&&S.invSeen&&(S.invSeen[x.eq]||0)<x.l;
function invMarkSeen(){if(!S.invSeen||!INVV.length)return;for(const [k,l] of INVV.splice(0))S.invSeen[k]=Math.max(S.invSeen[k]||0,l);dirty=true}
function invNewCount(){invSeen0();const t0=invT;let n=0;for(const t of INVK){invT=t;for(const x of invItems())if(invNew(x))n++}invT=t0;return n}
/* difference with the worn item of the same kind (shields only against the same kind of bonus) */
function invCmp(x,cur){if(x.v===undefined||!x.l)return'';const cv=cur&&cur.l?cur.v:0;if(x.vd&&cur&&cur.vd!==x.vd)return'';
  let d,u;if(invT==='w'){if(!cv)return'';d=(x.v/cv-1)*100;u=' %'}else{d=(x.v-cv)*100;u=' pts'}
  if(Math.abs(d)<.5)return'<em class="invcmp eq">=</em>';return `<em class="invcmp ${d>0?'up':'dn'}">${d>0?'▲ +':'▼ '}${Math.round(d)}${u}</em>`}
const nf=v=>fmt(Math.floor(v||0));
function invRow(ic,n,v,d,go,lab){return `<div class="invrow"><span class="invric">${ic}</span><div><b>${n}</b><small>${d}</small></div><strong>${v}</strong>${go?`<button class="vb2" data-igo="${go}">${lab||'Voir'}</button>`:''}</div>`}
function invView(c){
  if(c==='res'){const e=S.ess||{},ce=typeof cdEco==='function'?cdEco():{};
    return `<p class="note">Tout ce que Lumi a dans ses poches, et à quoi ça sert.</p><div class="invrows">
    ${invRow(COIN,'Or',nf(S.gold),'Compagnons, améliorations, paquets','tab:comp','Dépenser')}
    ${invRow(STAR,'Étoiles',nf(S.stars),'Évolutions de Lumi, paquets','tab:evo','Évoluer')}
    ${invRow(STONE,'Pierre',nf(S.stone),'Bâtiments, remparts et laboratoire du village','tab:vil','Village')}
    ${[['nature','🌿','Nature'],['feu','🔥','Feu'],['glace','❄️','Glace'],['ombre','🌑','Ombre'],['astral','✨','Astral']].map(([k,i,n])=>invRow(i,'Essence '+n,nf(e[k]),'Évolutions et Autel des essences (niv '+affL(k)+' : '+AFF[k].n+')','tab:evo','Autel')).join('')}
    ${invRow('💫','Poussière d\'étoile',nf(S.dust),'Améliore les cartes que tu possèdes','tab:best','Cartes')}
    ${invRow(SOUL,'Âmes',nf(S.reb&&S.reb.souls),'Talents de Renaissance, gardés pour toujours','tab:evo','Renaissance')}
    ${invRow('🦴','Os',nf(ce.os),'Monnaie du donjon en groupe','dg','Donjon')}
    ${invRow('💠','Éclats',nf(ce.ecl),'Gagnés en réussissant un donjon · talents de rôle Tank, Soin, Dégâts (5, 10, 20, 40)','dg','Donjon')}
    ${invRow('🗝️','Clé mythique',ce.k?'+'+ce.k:'—','Niveau de ta clé Mythique+','dg','Donjon')}</div>`}
  if(c==='crd'){const own=ownN(),dk=deckIds(),cd=typeof cdeckGet==='function'?cdeckGet():[],nm=id=>esc((CBYID[id]||{}).n||'?');
    return `<div class="invrows">
    ${invRow('🃏','Collection',`${own} / ${CARDS.length}`,'Chaque carte donne un bonus pour toujours','tab:best','Collection')}
    ${invRow('📦','Paquets à ouvrir',nf((S.packs||0)+(S.epacks||0)),'Normaux'+(S.epacks?` et ${S.epacks} épique${S.epacks>1?'s':''}`:''),'tab:best','Ouvrir')}</div>
    <h3 class="invh">Deck de Lumi <small>${dk.length} / ${deckSlots()} places</small></h3><p class="note">Effets forts dans l'aventure, le village et la défense.</p>
    <div class="invchips">${dk.map(id=>`<span>${nm(id)}</span>`).join('')||'<span class="no">Vide : choisis tes cartes</span>'}</div>
    <h3 class="invh">Deck de combat <small>${cd.length} / ${typeof CDECK!=='undefined'?CDECK:3}</small></h3><p class="note">Les sorts que tu lances dans le donjon en groupe.</p>
    <div class="invchips">${cd.map(id=>`<span>${nm(id)}</span>`).join('')||'<span class="no">Vide : des sorts par défaut sont utilisés</span>'}</div>
    <button class="big" data-igo="tab:best" style="margin-top:10px">🃏 Ouvrir ma collection de cartes</button>`}
  /* rewards waiting: packs, missions and daily quests, the daily chest */
  const np=(S.packs||0)+(S.epacks||0),mb=$('misbadge'),nm=mb&&mb.style.display!=='none'?+mb.textContent||0:0,ch=typeof chestReady==='function'&&chestReady();
  const rows=[np&&invRow('📦','Paquets de cartes',np,'Ouvre-les tous d\'un coup dans Cartes','tab:best','Ouvrir'),nm&&invRow('📜','Missions et quêtes du jour',nm,'Récompenses prêtes à récupérer','tab:mis','Récupérer'),ch&&invRow('🎁','Coffre du jour','prêt','Une récompense chaque jour','chest','Ouvrir'),S.cde&&S.cde.k&&invRow('🗝️','Clé mythique',`+${S.cde.k}`,'Prête pour un donjon Mythique+','dg','Donjon')].filter(Boolean);
  return rows.length?`<p class="note">Ce qui t'attend. Les coffres volants s'ouvrent dès que tu les attrapes.</p><div class="invrows">${rows.join('')}</div>`:`<div class="invempty"><b>Rien en attente</b><p>Tout est récupéré, bravo ! Les boss, les missions et les donjons en donnent de nouvelles.</p></div>`}
function invGo(g){invClose();setTimeout(()=>{
  if(g.startsWith('tab:')){const b=document.querySelector(`#tabs [data-t=${g.slice(4)}]`);if(b)b.click()}
  else if(g==='dg'){try{cdMenu()}catch(e){}}else if(g==='chest'){const b=$('dbtn');if(b)b.click()}},80)}
/* the Inventaire button in the hero tab shows how many items are new */
function invBadge(){const b=document.querySelector('#gearbox .invbtn');if(!b)return;const n=invNewCount();b.dataset.n=n||'';b.classList.toggle('hasnew',n>0)}
setInterval(()=>{try{if(tabNow==='hero'&&!document.body.classList.contains('invfull'))invBadge()}catch(e){}},1500);
$('mbox').addEventListener('click',e=>{const b=e.target.closest('[data-ipin]');if(!b)return;const k=b.dataset.ipin;if(!S.invPin)S.invPin={};if(S.invPin[k])delete S.invPin[k];else S.invPin[k]=1;dirty=true;save();$('modal').classList.remove('on');sfx('ui');if(document.body.classList.contains('invfull'))invRefresh()});
/* PC: the I key opens and closes it (not while typing, not during a fight) */
document.addEventListener('keydown',e=>{if(e.key!=='i'&&e.key!=='I')return;if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||'')))return;
  if((typeof CG!=='undefined'&&CG)||DU||D||INTRO||!$('title').classList.contains('off'))return;
  if(document.body.classList.contains('invfull'))invClose();else{$('modal').classList.remove('on');invOpen()}});
/* ===== keyboard keys the player can change (Settings → Keyboard keys). Each action keeps one or more keys;
   the dungeon, the duel and the defence all read them from here. ===== */
const KACT=[['up','Haut','avancer, viser plus loin'],['down','Bas','reculer, viser plus près'],['left','Gauche',''],['right','Droite',''],['main','Action principale','frapper (donjon), coup (duel), pouvoir (défense)'],
  ['c1','Sort de classe 1','donjon'],['c2','Sort de classe 2','donjon'],['c3','Sort de classe 3','donjon'],['pot','Potion','donjon'],['dash','Roulade','donjon (esquive)'],['com','Communion','donjon'],
  ['d1','Carte du deck 1','donjon'],['d2','Carte du deck 2','donjon'],['d3','Carte du deck 3','donjon'],['d4','Carte du deck 4','donjon'],['d5','Carte du deck 5','donjon']];
/* 1.43: the adventure has its own keys (ids starting with A_): a key may be used by both contexts, never twice in one */
KACT.push(['A_atk','Aventure : frapper','attaque le monstre'],['A_p1','Aventure : pouvoir 1',''],['A_p2','Aventure : pouvoir 2',''],['A_p3','Aventure : pouvoir 3',''],['A_p4','Aventure : pouvoir 4',''],['A_p5','Aventure : pouvoir 5',''],['A_p6','Aventure : pouvoir 6',''],['A_auto','Aventure : attaque auto','marche / arrêt']);
const KDEF={A_atk:[' '],A_p1:['1'],A_p2:['2'],A_p3:['3'],A_p4:['4'],A_p5:['5'],A_p6:['6'],A_auto:['t'],up:['ArrowUp','z','w'],down:['ArrowDown','s'],left:['ArrowLeft','q','a'],right:['ArrowRight','d'],main:[' '],c1:['1'],c2:['2'],c3:['3'],pot:['e'],dash:['Shift'],com:['r'],d1:['4'],d2:['5'],d3:['6'],d4:['7'],d5:['8']};
const kNorm=k=>typeof k==='string'&&k.length===1?k.toLowerCase():k;
let KMAP=null,KCAP=null;
function kBinds(){const b={};for(const [a] of KACT)b[a]=(S&&S.keyb&&Array.isArray(S.keyb[a])?S.keyb[a]:KDEF[a]).slice(0,4);return b}
const kCtx=a=>a.startsWith('A_')?'A':'';let KMAPA=null;
function kMap(){if(!KMAP){KMAP={};KMAPA={};const b=kBinds();for(const a in b)for(const k of b[a])(kCtx(a)?KMAPA:KMAP)[kNorm(k)]=a}return KMAP}
function kMapA(){kMap();return KMAPA}
/* the action of a key press; digits also work without Shift on AZERTY keyboards */
function kAct(e,ctx){if(!e||e.ctrlKey||e.metaKey||e.altKey)return null;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return null;
  const m=ctx==='A'?kMapA():kMap();return m[kNorm(e.key)]||(/^Digit\d$/.test(e.code||'')?m[e.code.slice(5)]:null)||null}
const kName=k=>({' ':'Espace',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:'Entrée',Shift:'Maj',Tab:'Tab',Backspace:'Retour',Control:'Ctrl'})[k]||(k.length===1?k.toUpperCase():k);
function keysHtml(){const b=kBinds();return `<div id="keyset"><p class="note">Clique sur <b>+</b> puis appuie sur une touche. Clique sur une touche pour la retirer. Échap annule.</p>
  ${KACT.map(([a,n,d])=>`<div class="krow"><span><b>${n}</b>${d?`<small>${d}</small>`:''}</span><div>${b[a].map((k,i)=>`<button class="kkey" data-kdel="${a}" data-ki="${i}" title="Retirer">${esc(kName(k))}</button>`).join('')}${b[a].length<4?`<button class="kkey kadd${KCAP===a?' on':''}" data-kadd="${a}">${KCAP===a?'…':'+'}</button>`:''}</div></div>`).join('')}
  <button class="vb2" data-kreset>Remettre les touches par défaut</button></div>`}
function keysRefresh(){const el=document.getElementById('keyset');if(el)el.outerHTML=keysHtml()}
function kSet(a,list){if(!S.keyb)S.keyb={};S.keyb[a]=list;KMAP=null;dirty=true;try{save()}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-kadd],[data-kdel],[data-kreset]');if(!b)return;
  if(b.dataset.kadd){KCAP=KCAP===b.dataset.kadd?null:b.dataset.kadd;keysRefresh();return}
  if(b.dataset.kdel){const a=b.dataset.kdel,l=kBinds()[a];l.splice(+b.dataset.ki,1);kSet(a,l);keysRefresh();return}
  if(b.dataset.kreset!==undefined){S.keyb={};KMAP=null;KCAP=null;dirty=true;keysRefresh();toast('Touches par défaut remises','')}});
/* while waiting for a key, the press is caught here and reaches nothing else */
document.addEventListener('keydown',e=>{if(!KCAP)return;e.preventDefault();e.stopImmediatePropagation();const a=KCAP;KCAP=null;
  if(e.key==='Escape'){keysRefresh();return}if(['Shift','Control','Alt','Meta','CapsLock'].includes(e.key)){KCAP=a;return}
  const k=kNorm(e.key),b=kBinds();let was='';for(const x in b){const i=b[x].map(kNorm).indexOf(k);if(i>=0&&x!==a&&kCtx(x)===kCtx(a)){b[x].splice(i,1);kSet(x,b[x]);was=(KACT.find(q=>q[0]===x)||[])[1]}}
  if(!b[a].map(kNorm).includes(k))kSet(a,b[a].concat([k]));keysRefresh();if(was)toast(`Touche ${kName(k)} retirée de « ${was} »`,'')},true);
/* ---------- 1.39: help in every mode ("?" button), "Comment jouer" in the settings, a guided first dungeon ----------
   One short sentence per line: the details stay in each mode's own screens. */
const HELP={
  adv:{n:'L\'aventure',i:'⚔️',l:['Touche le monstre pour frapper.','Touche la cible lumineuse quand elle apparaît : gros dégâts.','L\'or achète des améliorations dans l\'onglet Héros.','10 monstres vaincus : zone suivante. Toutes les 5 zones, un boss avec un chrono.','Tes alliés frappent tout seuls, même quand tu ne joues pas.']},
  vil:{n:'Le village',i:'🏰',l:['Touche un bâtiment pour l\'améliorer, le déplacer ou changer son apparence.','Chaque ouvrier fait un chantier à la fois.','La pierre paie le village : récolte tes carrières et tes puits.','Le château débloque les niveaux suivants : améliore d\'abord les autres bâtiments.','Perdu ? Touche « Que faire maintenant ? ».']},
  raid:{n:'Raid sur le village',i:'💀',l:['Des squelettes attaquent ton village.','Tes tours et tes remparts tirent tout seuls.','Les bâtiments touchés sont abîmés : répare-les ensuite.','Améliore tes défenses entre deux raids.']},
  atk:{n:'Attaquer un village',i:'🚩',l:['Éclaireur : le temps est arrêté, regarde les défenses.','Choisis une troupe en bas, puis touche l\'eau au bord de l\'île pour la poser.','Place aussi Lumi, puis touche « Lancer l\'attaque ».','Touche un bâtiment : Lumi et tes troupes le visent.','« Quitter » pendant l\'éclaireur : tu pars sans rien perdre.']},
  def:{n:'Défense',i:'🛡️',l:['Les monstres foncent sur ta porte : tes tours et tes soldats se battent tout seuls.','Touche une tour : elle tire 3 fois plus vite pendant 5 s, puis recharge.','Fais glisser pour regarder le champ de bataille.','Des victoires rapprochées font monter le combo : plus d\'or.']},
  td:{n:'Tours',i:'🗼',l:['Les squelettes suivent le chemin jusqu\'à ton château.','Touche une case libre à côté du chemin pour construire une tour.','Touche une tour pour l\'améliorer.','Chaque vague repoussée rapporte de la pierre ; un boss toutes les 10 vagues.']},
  cd:{n:'Donjon',i:'🗝️',l:['Déplace-toi avec le joystick (clavier : ZQSD ou flèches).','Ton héros frappe tout seul ; « Frapper » (Espace) ajoute des coups.','3 coups de « Frapper » rapides = COMBO : ×2,5 et l\'ennemi est étourdi.','« Roulade » (Maj) : tu esquives tout pendant un instant.','Un « ! » rouge sur un ennemi : il va frapper, recule ou roule.','Évite les pièges, frappe les murs fragiles : ils cachent des salles secrètes.','Sur ordinateur : clic droit sur un ennemi pour le cibler en priorité (🎯).','Bats le boss de la dernière salle pour gagner.']},
  duel:{n:'Duel',i:'🥊',l:['Tape en rythme : le combo monte jusqu\'à ×3. Trop vite, tu le perds.','Attaque lourde annoncée : glisse pour esquiver et contre-attaquer ×2.','Maintiens le doigt pour te protéger (−70 % de dégâts).','Touche les points faibles lumineux.','Ultime : vise au bon moment.']},
  story:{n:'Le mode histoire',i:'📜',l:['30 villages pris par l\'armée du Roi d\'os, à libérer dans l\'ordre.','Chaque étoile se gagne une seule fois ; rejouer rapporte un peu de pierre.','Prépare ton armée dans l\'onglet Amis (camps et laboratoire).']},
  lab:{n:'Le laboratoire',i:'⚗️',l:['Une recherche à la fois, payée en pierre.','Chaque niveau rend une troupe plus solide et plus forte.','Améliore le laboratoire pour débloquer les niveaux suivants.']},
  money:{n:'Monnaies',i:'🪙',l:['Or : coups et compagnons. Étoiles : évolutions.','Pierre : le village. Essences : évolutions et Autel.','Paquets : à acheter (or ou étoiles) ou à gagner. Une carte seule ne s\'achète pas.','Poussière d\'étoile : améliorer tes cartes.','Os et éclats 💠 : donjon en groupe. Les éclats achètent les talents de rôle.','Détail complet : Inventaire → Ressources → ℹ️.']},
  cards:{n:'Les cartes',i:'🃏',l:['Chaque carte donne un bonus permanent.','Les doublons font monter la carte de niveau.','Ton deck de 5 cartes sert de sorts dans les modes de combat.']}};
/* the first-time windows of the attack, the lab and the story use the same short texts */
for(const k of ['atk','lab','story'])if(TUTO[k])TUTO[k]=[HELP[k].n,HELP[k].l];
function helpK(){try{if(CG)return 'cd';if(DU)return 'duel';if(RS)return RS.td?'td':RS.war?'atk':'raid';if(D)return 'def';if($('vill').classList.contains('on'))return 'vil'}catch(e){}return ''}
const PCK=()=>matchMedia('(pointer:fine)').matches;
/* 1.40: the keyboard page, read from the player's own keys (Settings → keyboard keys) */
function keysHelpHtml(){const b=kBinds();return `<h2>⌨️ Clavier</h2><div class="hlpk">${KACT.map(([a,n,d])=>`<div><span><b>${n}</b>${d?`<small>${d}</small>`:''}</span><span>${b[a].map(k=>`<kbd>${esc(kName(k))}</kbd>`).join(' ')||'—'}</span></div>`).join('')}
  <div><span><b>Fermer une fenêtre</b></span><span><kbd>Échap</kbd></span></div></div><p class="note">Change les touches dans Réglages → Touches du clavier.</p><button class="big" data-close>Compris !</button><button class="big alt" data-helpall style="margin-top:6px">Toutes les aides</button>`}
function helpHtml(k){if(k==='keys')return keysHelpHtml();const h=HELP[k];if(!h)return helpAllHtml();return `<h2>${h.i} ${h.n}</h2><ol class="hlpl">${h.l.map(x=>`<li>${x}</li>`).join('')}</ol>
  ${PCK()&&['cd','duel','def','td'].includes(k)?'<button class="vb2" data-helpk="keys" style="margin:-4px 0 10px">⌨️ Voir les touches du clavier</button>':''}<button class="big" data-close>Compris !</button><button class="big alt" data-helpall style="margin-top:6px">Toutes les aides</button>`}
function helpAllHtml(){return `<h2>Comment jouer</h2><button class="big" data-nxopen style="margin:0 0 8px">🧭 Que faire maintenant ?</button><div class="hlpg">${Object.entries(HELP).map(([k,h])=>`<button data-helpk="${k}"><i>${h.i}</i>${h.n}</button>`).join('')}<button data-helpk="keys"><i>⌨️</i>Clavier</button></div>
  ${S.tut>=99?'<button class="big alt" data-tutredo style="margin-top:8px">Revoir le tutoriel de l\'aventure</button>':''}<button class="big" data-close style="margin-top:6px">Fermer</button>`}
/* its own layer, above every mode screen (the dungeon and the duel sit above the usual window) and above the settings */
function helpShow(k){sfx('ui');let o=$('hlpov');if(!o){o=document.createElement('div');o.id='hlpov';document.body.appendChild(o);
    o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-close]')){e.stopPropagation();o.classList.remove('on')}})}
  o.innerHTML=`<div class="box hlpbox">${k?helpHtml(k):helpAllHtml()}</div>`;o.classList.add('on')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-helpk],[data-helpall],[data-howto],[data-tutredo],[data-nxopen],#qhelp');if(!b)return;
  if(b.dataset.nxopen!==undefined){$('hlpov').classList.remove('on');nextShow();return}
  if(b.id==='qhelp'){const k=helpK();if(k){S.tuto=S.tuto||{};S.tuto['q_'+k]=1;dirty=true;b.classList.remove('nw')}helpShow(k);return}
  if(b.dataset.helpk){helpShow(b.dataset.helpk);return}
  if(b.dataset.tutredo!==undefined){$('modal').classList.remove('on');$('hlpov').classList.remove('on');S.tut=0;tutLast=-1;tabsLock();dirty=true;toast('Le tutoriel recommence','');return}
  helpShow('')});
/* the "?" button: shown in every mode except the adventure (the adventure has its own guided tutorial) */
{const b=document.createElement('button');b.id='qhelp';b.type='button';b.setAttribute('aria-label','Aide');b.innerHTML='?<small>Aide</small>';document.body.appendChild(b);
  setInterval(()=>{const k=helpK(),on=!!k&&!$('modal').classList.contains('on')&&!($('hlpov')&&$('hlpov').classList.contains('on'))&&!(k==='cd'&&$('cdres'));b.classList.toggle('on',on);if(!on)return;
    document.body.dataset.qm=k;if(S.tuto&&!S.tuto['q_'+k])b.classList.add('nw');else b.classList.remove('nw')},400)}
/* ---------- guided first dungeon: one short step at a time, the button to use glows; "Passer" stops it ---------- */
const CDCOACH=[
  {t:pc=>pc?'Déplace-toi avec ZQSD ou les flèches.':'Déplace-toi avec le joystick, en bas à gauche.',el:'#cdjoy',ok:(G,me,c)=>Math.hypot(me.x-c.x0,me.z-c.z0)>3},
  {t:pc=>'Touche « Frapper »'+(pc?' (Espace)':'')+' : des coups en plus de ceux que ton héros donne tout seul.',el:'#cdhit',ok:G=>(G.tapN||0)>=3},
  {t:()=>'COMBO : 3 coups de « Frapper » rapides sur un ennemi = ×2,5 et il est étourdi.',el:'#cdhit',ok:G=>(G.cmbN||0)>=1,max:40},
  {t:pc=>'« Roulade »'+(pc?' (Maj)':'')+' : tu esquives tous les coups pendant un instant.',el:'#cddash',ok:G=>(G.dashN||0)>=1,max:30},
  {t:()=>'Un « ! » rouge sur un ennemi : il va frapper. Recule ou fais une roulade.',el:null,ok:()=>false,max:7},
  {t:()=>'La carte, en haut à droite : touche une salle pour la signaler à ton groupe.',el:'#cdmap',ok:G=>!!G.ping,max:9},
  {t:()=>'Trouve le boss ! Évite les pièges et frappe les murs fragiles : ils cachent des salles secrètes.',el:null,ok:()=>false,max:7}];
function cdCoach(G,me,dt){S.tuto=S.tuto||{};if(S.tuto.cdc)return cdCoachEnd(G);let c=G.coach;
  if(!c){c=G.coach={i:0,t:0,x0:me.x,z0:me.z};const el=document.createElement('div');el.id='cdcoach';el.innerHTML='<b>Premier donjon</b><p></p><button type="button" data-cdcskip>Passer</button>';const root=$('cdg');if(!root)return;root.appendChild(el);c.el=el}
  const st=CDCOACH[c.i];if(!st){S.tuto.cdc=1;dirty=true;return cdCoachEnd(G)}
  c.t+=dt;if(c.shown!==c.i){c.shown=c.i;c.t=0;c.el.querySelector('p').textContent=st.t(matchMedia('(pointer:fine)').matches);c.el.querySelector('b').textContent='Premier donjon · '+(c.i+1)+'/'+CDCOACH.length;
    document.querySelectorAll('.coachhi').forEach(x=>x.classList.remove('coachhi'));const t=st.el&&document.querySelector(st.el);if(t)t.classList.add('coachhi')}
  if(st.ok(G,me,c)||(st.max&&c.t>st.max)){c.i++;if(c.i<CDCOACH.length)sfx('claim')}}
function cdCoachEnd(G){if(G.coach&&G.coach.el){G.coach.el.remove();G.coach.el=null;document.querySelectorAll('.coachhi').forEach(x=>x.classList.remove('coachhi'))}}
document.addEventListener('click',e=>{if(!e.target.closest('[data-cdcskip]'))return;S.tuto=S.tuto||{};S.tuto.cdc=1;dirty=true;if(CG)cdCoachEnd(CG);sfx('ui')});

/* ---------- 1.40: Échap closes the window on top; hover bubbles on PC ---------- */
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||KCAP)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
  const ov=$('hlpov');if(ov&&ov.classList.contains('on')){ov.classList.remove('on');e.preventDefault();return}
  if($('modal').classList.contains('on')){const c=$('mbox').querySelector('[data-close]');if(c){c.click();e.preventDefault()}return}
  if(document.body.classList.contains('invfull')){invClose();e.preventDefault()}});
const TIPS={'#gold':'Or : achète les améliorations de Lumi et de ses alliés','#stars':'Étoiles : font évoluer Lumi (onglet Évolution)','#lvlbox':'Niveau de Lumi',
  '#vstone':'Pierre : paie les bâtiments, les remparts et le laboratoire','#vgold':'Or','#vstars':'Étoiles','#auto':'Attaque automatique',
  '#cdhit':'Frapper','#cddash':'Roulade : esquive tous les coups un instant','#cdpot':'Potion : rend de la vie','#cdcom':'Communion','#cdmap':'Carte : touche une salle pour la signaler'};
const TIPK={'#cdhit':'main','#cddash':'dash','#cdpot':'pot','#cdcom':'com'};
setInterval(()=>{if(!PCK())return;const b=kBinds();for(const s in TIPS){const el=document.querySelector(s);if(!el||el.dataset.tip)continue;const k=TIPK[s]&&b[TIPK[s]][0];el.title=TIPS[s]+(k?` (${kName(k)})`:'');el.dataset.tip=1}},1500);
/* ===== 1.43 Damage engine, made explicit and checkable.
   RULE 1 — inside one line, bonuses ADD: two hero cards at +60 % make +120 % (×2.2), two pieces of gear +10 % and +15 % make +25 %.
   RULE 2 — the lines MULTIPLY each other: a +60 % hero card (×1.6) and a +60 % deck slot (×1.6) make ×2.56, never one replacing the other.
   RULE 3 — short powers (Frénésie ×3, Rage ×5…) are one more multiplying line while they last; casting another power only extends them.
   RULE 4 — monsters no longer grow with Lumi's damage (they did up to 1.5 s, boss 12 s): only a floor of 0.25 s (boss 3 s) against instant kills.
   dmgParts() lists the exact factors used by tapDmg() / dps(): their product is checked against the real value (tests and the panel). ===== */
function dmgParts(kind){
  const L=[],m=(g,n,v)=>{if(isFinite(v)&&Math.abs(v-1)>1e-9)L.push({g,n,v})},boss=!!(M&&M.boss);
  const G=[['Évolutions de Lumi (×2 par étape)',2**stage()],['Niveau de Lumi',lvlMult()],['Espèces maîtrisées',1+.01*mast()],['Os du donjon',cdOsMul()],['Entraînement : Puissance',1+.05*hTr('pow')],['Talents et ensemble d\'objets',1+talB('dmg')/100]];
  if(kind==='tap'){
    L.push({g:'Base',n:'Force des coups (achat « Coups »)',v:tapBase(),base:1});
    for(const [n,v] of G)m('Progression',n,v);
    m('Équipement','Armure',1+armTap());m('Équipement','Casque, cape et gants',1+pcStat('dmg'));m('Équipement','Arme portée',1+eqTap());m('Équipement','Relique Gant',1+.15*rl('gant'));
    m('Renaissance','Âmes (+10 % chacune)',soulMult());m('Renaissance','Talent Frappe',1+.3*rbT('frappe'));
    m('Forme','Bonus de la forme actuelle',P().tap);
    m('Cartes','Collection : cartes Héros (additionnées)',1+cBonus('h'));m('Cartes','Deck : cartes Héros (additionnées)',1+deckB('h'));m('Cartes','Famille Héros complète',setB('h',1.5));m('Cartes','Collection globale (régions, mythes, village, saisons finies)',setMult());
    m('Famille','Famille choisie',1+famB('tap'));if(boss)m('Famille','Famille contre les boss',1+famB('boss'));
    m('Pouvoirs actifs','Frénésie',buff('frenesie')?3:1);m('Pouvoirs actifs','Rage',buff('rage')?5:1);
  }else{
    L.push({g:'Base',n:'Compagnons (somme de leurs dégâts)',v:COMPS.reduce((s,_,i)=>s+compDps(i),0),base:1});
    for(const [n,v] of G)m('Progression',n,v);
    m('Renaissance','Âmes (+10 % chacune)',soulMult());m('Renaissance','Talent Alliés',1+.3*rbT('allies'));
    m('Forme','Bonus de la forme actuelle',P().dps);m('Équipement','Relique Plume',1+.15*rl('plume'));
    m('Cartes','Collection : cartes Alliés (additionnées)',1+cBonus('a'));m('Cartes','Deck : cartes Alliés (additionnées)',1+deckB('a'));m('Cartes','Famille Alliés complète',setB('a',1.5));m('Cartes','Collection globale (régions, mythes, village)',setMult());
    m('Village','Tavernes (+8 % par niveau)',1+.08*vSum('tavern'));m('Famille','Famille choisie',1+famB('dps'));if(boss)m('Famille','Famille contre les boss',1+famB('boss'));
    m('Pouvoirs actifs','Frénésie',buff('frenesie')?3:1);m('Pouvoirs actifs','Cri de guerre',buff('cri')?10:1);m('Pouvoirs actifs','Renaissance',buff('renaissance')?6:1);m('Pouvoirs actifs','Horde',buff('horde')?4:1);
  }
  const prod=L.reduce((a,x)=>a*x.v,1);
  return {L,prod,extra:kind==='dps'&&S.cards?tapDmg()*mythAuto():0}}
/* the real value, to check the list against */
const dmgReal=k=>k==='tap'?tapDmg():dps();
function dmgCheck(k){const p=dmgParts(k),r=dmgReal(k),v=p.prod+p.extra;return {ok:Math.abs(v-r)<=1e-9*Math.max(1,Math.abs(r)),v,r}}
const pctTxt=v=>v>=1?`×${v<10?v.toFixed(2).replace('.',','):fmt(v)}`:`×${v.toFixed(2).replace('.',',')}`;
function dmgHtml(){
  const sec=(k,t)=>{const p=dmgParts(k);let g='';const rows=p.L.map(x=>{const h=x.g!==g?`<tr class="dg"><th colspan="2">${x.g}</th></tr>`:'';g=x.g;return h+`<tr><td>${x.n}</td><td>${x.base?fmt(x.v):pctTxt(x.v)}</td></tr>`}).join('');
    return `<h3 class="dmh">${t} <b>${fmt(p.prod+p.extra)}</b></h3><table class="dmt">${rows}${p.extra?`<tr class="dg"><th colspan="2">Cartes mythiques</th></tr><tr><td>Coups automatiques (${mythAuto()} par seconde)</td><td>+${fmt(p.extra)}</td></tr>`:''}</table>`};
  const c=critC(),d=critD();
  return `<h2>Détail des dégâts</h2>
  <p class="note dmr"><b>Règle :</b> sur une même ligne les bonus <b>s'additionnent</b> (2 cartes +60 % = +120 %) ; les lignes <b>se multiplient</b> (carte +60 % et deck +60 % = ×2,56). Un pouvoir lancé ne raccourcit jamais un autre pouvoir.</p>
  ${sec('tap','Un coup')}${sec('dps','Alliés par seconde')}
  <p class="note">Critique : ${Math.round(c*100)} % de chance, ×${fmt(d)} · Les monstres ne grandissent plus avec tes dégâts : seulement un minimum de 0,25 s (boss 3 s) pour ne pas mourir en un instant.</p>
  <button class="big" data-close>Fermer</button>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-dmgd]')){sfx('ui');showModal(dmgHtml())}});
/* the button sits under the hero's statistics */
setInterval(()=>{const st=$('stats');if(st&&!$('dmgdbtn')){const b=document.createElement('button');b.id='dmgdbtn';b.className='vb2';b.dataset.dmgd='';b.textContent='📊 Détail des dégâts';st.after(b)}},1000);

/* ===== 1.43 Taskbar: « Inventaire » replaces « Cartes ». The cards live in the inventory (rubrique Cartes, opened first when
   packs wait); the card window is opened from there and closing it comes back to the inventory. ===== */
let cardsFromInv=false;
{const b=document.querySelector('#tabs [data-t=inv]');if(b)b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();
  if(typeof INTRO!=='undefined'&&INTRO)return;if(S.opt&&S.opt.full)try{setFull(false)}catch(x){}
  $('modal').classList.remove('on');invOpen();invC='eq';setTimeout(invRefresh,70);
  try{if(typeof tutTick==='function')setTimeout(tutTick,200)}catch(x){}})}
/* opening the card window from the inventory */
document.addEventListener('click',e=>{const g=e.target.closest('[data-igo="tab:best"]');if(g&&document.body.classList.contains('invfull'))cardsFromInv=true},true);
$('cfclose').addEventListener('click',()=>{if(!cardsFromInv)return;cardsFromInv=false;setTimeout(()=>{try{invOpen();invC='eq';invRefresh()}catch(e){}},420)});
/* the badge: packs waiting + new equipment */
setInterval(()=>{const bd=$('invtbadge');if(!bd)return;let n=(S.packs||0)+(S.epacks||0);try{n+=invNewCount()}catch(e){}bd.textContent=n>0?(n>99?'99+':n):'';bd.style.display=n>0?'':'none'},1500);

/* ===== 1.43 Monnaies: what each one is for, where it comes from, where it goes (inventory, dungeon, help) ===== */
const MONEY=[
  ['🪙','Or','Monstres de l\'aventure, coffres, boss, gains hors ligne','Coups, compagnons, améliorations du héros','tab:comp'],
  ['⭐','Étoiles','Boss, missions, succès, saison','Évolutions de Lumi, couleurs d\'aura','tab:evo'],
  ['🪨','Pierre','Carrières du village, défenses, raids repoussés, attaques gagnées','Bâtiments, remparts, laboratoire, parcelles (gardée à la Renaissance)','tab:vil'],
  ['🌿','Essences (5 éléments)','Régions de l\'aventure selon leur élément, saison','Évolutions et Autel des essences (bonus permanents)','tab:evo'],
  ['💫','Poussière d\'étoile','Doublons des paquets de cartes','Améliorer une carte que tu possèdes (+1 exemplaire) · une carte seule ne s\'achète pas','tab:best'],
  ['👻','Âmes','Renaissance (plus tu vas loin, plus tu en gagnes)','+10 % de dégâts chacune pour toujours et talents de Renaissance','tab:evo'],
  ['🦴','Poussière d\'os','Chaque donjon en groupe (même perdu, un peu)','Améliorations du donjon','dg'],
  ['💠','Éclats','Donjon gagné : 1 + difficulté (Normal 0, Héroïque 1, Mythique 2) + trésors trouvés · ×2 en Mythique+ réussi','Talents de rôle Tank, Soin et Dégâts : 5, 10, 20 puis 40 éclats par palier, remboursés si tu réinitialises','dg'],
  ['🗝️','Clé mythique','Donjon Mythique+ réussi dans le temps (+1 ou +2)','Ouvre des donjons plus durs avec plus de butin','dg']];
function moneyHtml(focus){return `<h2>À quoi servent mes monnaies ?</h2><div class="mny">${MONEY.map(([i,n,g,s,go])=>`<div class="${focus&&n.startsWith(focus)?'on':''}"><i>${i}</i><div><b>${n}</b><small><u>Gagner :</u> ${g}</small><small><u>Dépenser :</u> ${s}</small></div></div>`).join('')}</div><button class="big" data-close>Compris</button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-money]');if(!b)return;e.stopPropagation();sfx('ui');
  if(document.getElementById('hlpov')&&$('hlpov').classList.contains('on'))$('hlpov').classList.remove('on');showModal(moneyHtml(b.dataset.money||''))});
/* a "?" next to the resources of the inventory and in the dungeon economy bar */
setInterval(()=>{try{const v=$('invlist');if(v&&invC==='res'&&!v.querySelector('[data-money]'))v.insertAdjacentHTML('afterbegin','<button class="vb2 mnyb" data-money>ℹ️ À quoi servent mes monnaies ?</button>');
  document.querySelectorAll('.cdeco').forEach(d=>{if(!d.querySelector('[data-money]'))d.insertAdjacentHTML('beforeend','<button class="vb2" data-money="Éclats" title="Os, éclats et clé : à quoi ils servent">?</button>')})}catch(e){}},700);

/* ===== 1.43 Adventure keyboard: Espace frappe, 1-6 lancent les pouvoirs (in the order shown), T attaque auto.
   Keys are changed in Settings → Touches du clavier (lines « Aventure : … »), and shown on the power buttons on PC. ===== */
const advKeyOk=()=>!(typeof CG!=='undefined'&&CG)&&!DU&&!D&&!(typeof RS!=='undefined'&&RS)&&!(typeof INTRO!=='undefined'&&INTRO)&&$('title').classList.contains('off')&&!$('modal').classList.contains('on')
  &&!document.body.classList.contains('invfull')&&!document.body.classList.contains('cardsfull')&&!$('vill').classList.contains('on')&&!(document.getElementById('hlpov')&&$('hlpov').classList.contains('on'))&&!KCAP;
let advKT=0;
document.addEventListener('keydown',e=>{if(!advKeyOk())return;const a=kAct(e,'A');if(!a)return;e.preventDefault();
  if(a==='A_atk'){if(e.repeat&&performance.now()-advKT<90)return;advKT=performance.now();const r=$('mon').getBoundingClientRect();try{tap({target:$('mon'),clientX:r.left+r.width/2,clientY:r.top+r.height/2})}catch(x){}return}
  if(a==='A_auto'){$('auto').click();return}
  /* 1.47: a power key held down casts once: the key's auto-repeat used to recast it at every end of recharge, without end */
  if(e.repeat)return;const i=+a.slice(3)-1,k=mySkills()[i];if(k)useSkill(k)});
function skKeys(){if(!matchMedia('(pointer:fine)').matches)return;const b=kBinds();document.querySelectorAll('#skills .sk').forEach((el,i)=>{const k=(b['A_p'+(i+1)]||[])[0];let t=el.querySelector('kbd');
  if(!k){if(t)t.remove();return}if(!t){t=document.createElement('kbd');el.appendChild(t)}const n=kName(k);if(t.textContent!==n)t.textContent=n;el.title=SKILLS[el.dataset.sk].n+' ('+n+')'})}
setInterval(skKeys,1000);
/* ===== 1.44 Screen without scrolling: every long tab gets compact sub-tabs (one group shown at a time).
   Groups are given by markers: an element that matches a marker starts a group, the next elements follow it.
   The chosen sub-tab is kept in S.ui.sub. A dot shows a group that has something to collect. ===== */
const SUBT={
  hero:[['ent','Entraîner',e=>e.classList.contains('ph')&&e.querySelector('#dmgsum')],['tal','Talents',e=>e.id==='talbox'],['eq','Équipement',e=>e.id==='gearbox'],['fam','Familiers',e=>e.id==='fambox'],['duel','Duel',e=>e.id==='duelbox'],
    ['rel','Reliques',e=>e.tagName==='H4'&&/Reliques/.test(e.textContent)],['st','Stats',e=>e.tagName==='H4'&&/Statistiques/.test(e.textContent)]],
  mis:[['mis','Missions',e=>e.id==='chlist'],['sea','Saison',e=>e.id==='sealist'],['pt','Portail',e=>e.id==='ptlist'],['dg','Donjons',e=>e.id==='dglist'],['ev','Événements',e=>e.id==='xmlist'],['ach','Succès',e=>e.id==='achlist']],
  evo:[['evo','Évolution',e=>e.id==='evobox'],['tree','Arbre',e=>e.tagName==='H4'&&/Arbre/.test(e.textContent)],['aura','Aura',e=>e.tagName==='H4'&&/aura/i.test(e.textContent)],['reb','Renaissance',e=>e.id==='reb']]};
/* the order in the page is not the order of the groups: the first child goes in the group of the first marker met before it, or the first group */
function subMark(t){const tab=$('t-'+t);if(!tab||!SUBT[t])return;const L=SUBT[t];let cur=null;const kids=[...tab.children].filter(e=>!e.classList.contains('subseg'));
  /* in Missions the page starts with events, portal, dungeon then missions: markers decide, unknown leading nodes go to the first group */
  for(const e of kids){const m=L.find(x=>x[2](e));if(m)cur=m[0];
    if(t==='mis'){if(e.id==='xmlist')cur='ev';else if(e.id==='ptlist')cur='pt';else if(e.id==='dglist')cur='dg';else if(e.id==='chlist'||e.id==='dlylist'||e.id==='mislist'||e.classList.contains('ph')||e.classList.contains('note'))cur='mis'}
    e.dataset.sg=cur||L[0][0]}}
function subGet(t){S.ui=S.ui||{};S.ui.sub=S.ui.sub||{};const k=S.ui.sub[t];return SUBT[t].some(x=>x[0]===k)?k:SUBT[t][0][0]}
function subSet(t,k){S.ui=S.ui||{};S.ui.sub=S.ui.sub||{};S.ui.sub[t]=k;dirty=true;subApply(t);const tab=$('t-'+t);if(tab)tab.scrollTop=0;$('panel').scrollTop=0}
function subApply(t){const tab=$('t-'+t);if(!tab)return;let seg=tab.querySelector(':scope>.subseg');
  if(!seg){seg=document.createElement('div');seg.className='seg subseg';seg.innerHTML=SUBT[t].map(([k,n])=>`<button data-sub="${t}:${k}">${n}<i class="subdot"></i></button>`).join('');tab.prepend(seg)}
  subMark(t);const k=subGet(t);tab.dataset.sub=k;for(const e of tab.children)if(e.dataset.sg)e.toggleAttribute('data-hid',e.dataset.sg!==k);seg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.sub===t+':'+k))}
/* only the sub-tab buttons: the tab itself also carries data-sub (the group shown), a click inside it must not scroll back up */
document.addEventListener('click',e=>{const b=e.target.closest('.subseg>button[data-sub]');if(!b)return;const [t,k]=b.dataset.sub.split(':');sfx('ui');subSet(t,k)});
/* nodes are rebuilt by renderPanel: markers and dots are refreshed every second (cheap: a few dozen elements) */
setInterval(()=>{for(const t in SUBT){const tab=$('t-'+t);if(!tab)continue;subApply(t);
  tab.querySelectorAll(':scope>.subseg button').forEach(b=>{const k=b.dataset.sub.split(':')[1];const has=[...tab.querySelectorAll(`:scope>[data-sg="${k}"]`)].some(g=>g.querySelector('.claim:not([disabled]),[data-sea],.mis.done'));b.classList.toggle('dot',has)})}},1000);
for(const t in SUBT)try{subApply(t)}catch(e){}

/* ===== 1.44 One Inventory: the Cards rubric opens the card window dressed as the inventory (same title, same rubric bar),
   with both decks visible live and one-click deck presets. Closing it, or picking another rubric, comes back to the inventory. ===== */
const INVR=[['eq','Équipement'],['res','Ressources'],['crd','Cartes'],['rew','Récompenses']];
function invNavHtml(on){return `<div class="seg invnav">${INVR.map(([k,n])=>`<button data-invnav="${k}" class="${k===on?'on':''}">${n}</button>`).join('')}</div>`}
function deckStrip(){const dk=deckIds(),cd=typeof cdeckGet==='function'?cdeckGet():[],nm=id=>esc((CBYID[id]||{}).n||'?'),cap=typeof CDECK!=='undefined'?CDECK:5;
  const slot=(l,n)=>Array.from({length:n},(_,i)=>l[i]?`<span class="dks on" title="${nm(l[i])}">${nm(l[i]).slice(0,10)}</span>`:'<span class="dks">—</span>').join('');
  const P=S.dpre||[];
  return `<div class="dkstrip"><div><b>Deck de Lumi</b> <small>${dk.length}/${deckSlots()}</small>${slot(dk,deckSlots())}</div><div><b>Deck de combat</b> <small>${cd.length}/${cap}</small>${slot(cd,cap)}</div>
  <div class="dkpre"><b>Préréglages</b>${[0,1,2].map(i=>`<button class="vb2" data-dpl="${i}" ${P[i]?'':'disabled'} title="${P[i]?'Charger ce deck':'Vide'}">${P[i]?P[i].n:'Vide'}</button><button class="vb2 dpsv" data-dps="${i}" title="Enregistrer les decks actuels ici">💾</button>`).join('')}</div></div>`}
function dpSave(i){S.dpre=S.dpre||[];S.dpre[i]={n:'Deck '+(i+1),d:deckIds().slice(),c:(typeof cdeckGet==='function'?cdeckGet():[]).slice()};dirty=true;toast('Decks enregistrés dans le préréglage '+(i+1),'');sfx('relic')}
function dpLoad(i){const p=(S.dpre||[])[i];if(!p)return;S.deck=p.d.filter(id=>cCount(id)).slice(0,deckSlots());S.cdeck=p.c.filter(id=>CBYID[id]&&cCount(id));try{setC.t=0;cbC.t=0}catch(e){}full=true;dirty=true;toast('Préréglage '+(i+1)+' chargé','');sfx('relic');try{colRefresh()}catch(e){}}
function cardsDress(){const T=$('t-best');if(!T)return;let n=T.querySelector('.invnav');if(!n){T.querySelector('.cfhead').insertAdjacentHTML('afterend',invNavHtml('crd')+'<div id="dkstripw"></div>');const h=T.querySelector('.cfhead h2');if(h)h.textContent='Inventaire'}
  setH($('dkstripw'),deckStrip())}
function cardsOpen(){try{invClose()}catch(e){}cardsFromInv=true;const b=document.querySelector('#tabs [data-t=best]');if(b)b.click();cardsDress()}
document.addEventListener('click',e=>{
  const c=e.target.closest('#invw [data-ic="crd"],[data-igo="tab:best"]');if(c&&document.body.classList.contains('invfull')){e.stopPropagation();e.preventDefault();if(!tabOpen('best')){toast('Continue l\'aventure pour débloquer les cartes','');return}sfx('ui');cardsOpen();return}
  const n=e.target.closest('[data-invnav]');if(n){const k=n.dataset.invnav;if(k==='crd')return;sfx('ui');cardsFromInv=false;$('cfclose').click();setTimeout(()=>{invOpen();invC=k;invRefresh()},380);return}
  const s=e.target.closest('[data-dps]');if(s){dpSave(+s.dataset.dps);cardsDress();return}
  const l=e.target.closest('[data-dpl]');if(l){dpLoad(+l.dataset.dpl);cardsDress();return}},true);
setInterval(()=>{if(tabNow==='best')try{cardsDress()}catch(e){}},1200);

/* ===== 1.44 Shard synthesis (rules shown in the UI):
   Conversion: 150 🦴 bone dust → 1 💠 shard.  Forge: 10 💠 → 300 💫 star dust (to upgrade cards you own, never to buy one).
   Re-roll: the role talents can be reset for free in the dungeon, every shard comes back. ===== */
const SYN={os:150,ecl:10,dust:300};
function synHtml(){const E=cdEco();return `<div class="syn"><b>⚗️ Synthèse d'éclats</b>
  <button class="vb2" data-syn="conv" ${E.os>=SYN.os?'':'disabled'}>🦴 ${SYN.os} → 💠 1</button><button class="vb2" data-syn="forge" ${E.ecl>=SYN.ecl?'':'disabled'}>💠 ${SYN.ecl} → 💫 ${SYN.dust}</button>
  <small>Conversion : les os en trop deviennent des éclats. Forge : les éclats en trop deviennent de la poussière pour améliorer tes cartes. Les talents se réinitialisent gratuitement au donjon (tous les éclats reviennent).</small></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-syn]');if(!b)return;const E=cdEco();
  if(b.dataset.syn==='conv'&&E.os>=SYN.os){E.os-=SYN.os;E.ecl+=1;sfx('relic');toast('+1 💠 éclat','')}
  else if(b.dataset.syn==='forge'&&E.ecl>=SYN.ecl){E.ecl-=SYN.ecl;S.dust=(S.dust||0)+SYN.dust;sfx('relic');toast(`+${SYN.dust} poussière d'étoile`,'')}else return;
  dirty=true;try{invRefresh()}catch(x){}const m=b.closest('.syn');if(m)m.outerHTML=synHtml()});
setInterval(()=>{try{const v=$('invlist');if(v&&invC==='res'&&document.body.classList.contains('invfull')&&!v.querySelector('.syn'))v.insertAdjacentHTML('beforeend',synHtml())}catch(e){}},700);

/* ===== 1.44 Complete seasons: countdown, active modifier, free pass + Étoile pass, 5 monthly objectives, milestones, smart reset.
   RESET each month: season points, tiers, objectives, Étoile pass.  KEPT forever: everything else, plus the Héritage
   (+2 % all damage per finished season) and every reward already collected. ===== */
const SEAMOD=[['dmg',.25,'glace','+25 % de dégâts contre les monstres de glace'],['gold',.25,'','+25 % d\'or partout'],['dmg',.25,'nature','+25 % de dégâts contre les monstres de nature'],['gold',.25,'','+25 % d\'or partout'],
  ['dmg',.25,'nature','+25 % de dégâts contre les monstres de nature'],['dmg',.25,'feu','+25 % de dégâts contre les monstres de feu'],['gold',.25,'','+25 % d\'or partout'],['gold',.25,'','+25 % d\'or partout'],
  ['dmg',.25,'ombre','+25 % de dégâts contre les monstres d\'ombre'],['dmg',.25,'ombre','+25 % de dégâts contre les monstres d\'ombre'],['gold',.25,'','+25 % d\'or partout'],['dmg',.25,'glace','+25 % de dégâts contre les monstres de glace']];
const seaMod=()=>SEAMOD[new Date().getMonth()];
function seaModB(k){try{const m=seaMod();if(m[0]!==k)return 1;if(m[2]&&biome().el!==m[2])return 1;return 1+m[1]}catch(e){return 1}}
const SEAOBJ=[['kills',2000,'Vaincre 2 000 monstres'],['bosses',40,'Battre 40 boss'],['skills',150,'Lancer 150 pouvoirs'],['chests',25,'Ouvrir 25 coffres'],['defwins',8,'Gagner 8 défenses']];
const SEAOP=150;
function seaObj(){const z=seaGet();if(!z.b){z.b={};for(const [k] of SEAOBJ)z.b[k]=S.stats[k]||0;z.oc=[];dirty=true}z.oc=z.oc||[];
  return SEAOBJ.map(([k,n,t],i)=>{const v=Math.max(0,(S.stats[k]||0)-z.b[k]);return {i,t,v:Math.min(v,n),n,ok:v>=n,got:z.oc.includes(i)}})}
const seaEtoOn=()=>seaObj().filter(o=>o.got).length>=3;
const seaEto=i=>({dust:20+i*6});
function seaEtoClaim(){const z=seaGet();if(!seaEtoOn())return;z.eg=z.eg||0;let d=0;while(z.eg<z.got){z.eg++;d+=seaEto(z.eg).dust}if(d){S.dust=(S.dust||0)+d;toast(`Passe Étoile : +${d} poussière d'étoile`,'');sfx('relic');dirty=true}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-seaobj]');if(b){const i=+b.dataset.seaobj,o=seaObj()[i],z=seaGet();if(!o||!o.ok||o.got)return;z.oc.push(i);seaAdd(SEAOP);sfx('relic');toast(`Objectif de saison : +${SEAOP} points`,'');dirty=true;full=true;return}
  if(e.target.closest('[data-seaeto]')){seaEtoClaim();full=true}});
{const base=seaHtml;seaHtml=function(){const z=seaGet(),O=seaObj(),on=seaEtoOn(),m=seaMod(),eg=z.eg||0;
  return base()+`<div class="seax">
  <div class="seamod">⚡ <b>Modificateur du mois :</b> ${m[3]}</div>
  <h4>Objectifs de saison <small>${O.filter(o=>o.got).length}/5 · 3 ouvrent le Passe Étoile</small></h4>
  <div class="seaobj">${O.map(o=>`<div class="${o.got?'got':''}"><span>${o.t}</span><i style="--p:${o.v/o.n*100}%"></i><small>${fmt(o.v)}/${fmt(o.n)}</small>${o.got?'✔':o.ok?`<button class="claim" data-seaobj="${o.i}">+${SEAOP}</button>`:''}</div>`).join('')}</div>
  <div class="seaeto ${on?'on':''}"><b>✦ Passe Étoile</b> ${on?`gratuit, débloqué : chaque palier donne aussi de la poussière d'étoile (${eg}/${z.got} récupérés)${z.got>eg?` <button class="claim" data-seaeto>Récupérer</button>`:''}`:'se débloque avec 3 objectifs de saison (aucun achat).'}</div>
  <details class="seamx"><summary>Ce qui repart à zéro le 1er du mois</summary><table><tr><th>Repart à zéro</th><th>Reste pour toujours</th></tr>
  <tr><td>Points et paliers de saison</td><td>Toutes les récompenses déjà récupérées</td></tr><tr><td>Objectifs de saison</td><td>Héritage : +2 % de dégâts par saison finie (${(S.seaH||[]).length})</td></tr>
  <tr><td>Passe Étoile (à redébloquer)</td><td>Or, étoiles, cartes, poussière, village, évolutions, âmes, donjon</td></tr><tr><td>Modificateur du mois</td><td>Zones, succès, bestiaire, classements passés</td></tr></table></details></div>`}}

/* ===== 1.44 save migration: every new field is optional; this only fills the defaults once and records the layout version ===== */
(function migrate(){try{S.ui=S.ui||{};S.ui.sub=S.ui.sub||{};if(!Array.isArray(S.dpre))S.dpre=[];if(!(S.layout>=144)){S.layout=144;dirty=true}}catch(e){}})();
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
/* ===== 1.47 Four nested loops in the adventure, each inside the next: 2 s, 1 min, 3 min and 10 min.
   They only fill while the adventure is on screen; they start staggered so something is always nearly done. ===== */
const LOOPS=[
  {k:'a',n:'Étincelle',i:'✨',T:2,c:'#ffd23f'},
  {k:'b',n:'Chasse',i:'🎯',T:60,c:'#ff8a5e'},
  {k:'c',n:'Coffre',i:'🎁',T:180,c:'#7cf5ff'},
  {k:'d',n:'Grand trésor',i:'👑',T:600,c:'#c38bff'}];
function loopSt(){if(!S.loop)S.loop={a:0,b:.6,c:.35,d:.8,n:{a:0,b:0,c:0,d:0}};if(!S.loop.n)S.loop.n={a:0,b:0,c:0,d:0};return S.loop}
const loopOn=()=>!document.hidden&&$('title').classList.contains('off')&&!$('vill').classList.contains('on')&&!document.body.classList.contains('invfull')&&!document.body.classList.contains('cardsfull')&&!(typeof D!=='undefined'&&D&&!D.over&&$('def')&&$('def').classList.contains('on'))&&!!M;
/* income of one ordinary kill here, the unit of the gold rewards */
const loopG=()=>Math.max(1,Math.floor(goldOf(S.zone)*goldMult()));
/* Each loop is an action in the fight, never a bar:
   2 s  Coup étoile : keep tapping and every ~2 s of combo lands a star strike that bursts gold;
   1 min Proie : a marked monster appears, kill it for a shower of gold;
   3 min Coffre fuyard : a chest runs across the scene, tap it 3 times before it escapes (it comes back if missed);
   10 min Gardien : a crowned guardian takes the next monster's place, beat it for the grand treasure.
   A line in the scene says which one is about to happen, in words of the world, so something is always nearly there. */
let lpTap=0,lpCombo=0,lpRun=null;
function loopDone(L){const st=loopSt();st.n[L.k]=(st.n[L.k]||0)+1;
  if(L.k==='a'){if(M&&!M.dead){const [x,y]=monCenter();floatText('Coup étoile !',x,y-50,'weak');hit(tapDmg()*5,false,true)}const g=Math.ceil(loopG()*.3);S.gold+=g;S.stats.earned+=g;lpCoins(6);return}
  if(L.k==='b'){st.pb=1;lpSay(1);return}
  if(L.k==='c'){lpRunner();return}
  if(L.k==='d'){st.pd=1;lpSay(1);return}}
function lpReward(k){const st=loopSt();let t='';
  if(k==='b'){const g=loopG()*8;S.gold+=g;S.stats.earned+=g;try{seaAdd(1)}catch(e){}lpCoins(18);t=`Proie abattue : +${fmt(g)} or`}
  if(k==='c'){const s=Math.random()<.34?1:0,d=10+Math.floor(Math.random()*11),pk=Math.random()<.1;S.stars+=s;S.dust=(S.dust||0)+d;if(pk)S.packs=(S.packs||0)+1;t=`Coffre fuyard attrapé : ${s?'+1 étoile, ':''}+${d} poussière${pk?', +1 paquet':''}`}
  if(k==='d'){const ep=(st.n.d||0)%5===0;S.stars+=3;S.dust=(S.dust||0)+50;if(ep)S.epacks=(S.epacks||0)+1;else S.packs=(S.packs||0)+1;try{seaAdd(5)}catch(e){}lpCoins(30);t=`Gardien vaincu ! Grand trésor : +3 étoiles, +50 poussière, +1 paquet${ep?' épique':''}`}
  sfx(k==='d'?'relic':'chest');vib(k==='d'?70:30);toast(t,'');dirty=true;lpSay(1)}
function lpCoins(n){if(document.body.classList.contains('lowfx'))n=Math.min(n,4);const [x,y]=monCenter();
  for(let i=0;i<n;i++){const c=document.createElement('i');c.className='lpcoin';c.textContent='🪙';c.style.left=x+'px';c.style.top=y+'px';
    c.style.setProperty('--dx',(Math.random()*160-80)+'px');c.style.setProperty('--dy',(-40-Math.random()*90)+'px');c.style.animationDelay=(i*25)+'ms';fx.appendChild(c);setTimeout(()=>c.remove(),1100+i*25)}}
function lpRunner(){if(lpRun)return;const st=loopSt(),b=document.createElement('button');b.className='lpchest';b.setAttribute('aria-label','Coffre fuyard : tape-le 3 fois');
  b.innerHTML=(SPR&&SPR.p_chest?`<img src="${SPR.p_chest.url||(SPR.p_chest.url=SPR.p_chest.cv.toDataURL())}" alt="">`:'🎁')+'<b>3</b>';
  let n=3;b.addEventListener('pointerdown',e=>{e.stopPropagation();if(!lpRun)return;n--;b.querySelector('b').textContent=n;b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');sfx('coin');vib(12);
    if(n<=0){clearTimeout(b._t);lpRun=null;b.classList.add('got');setTimeout(()=>b.remove(),400);lpReward('c')}});
  scene.appendChild(b);lpRun=b;
  b._t=setTimeout(()=>{if(lpRun===b){lpRun=null;b.remove();st.c=.9;toast('Le coffre fuyard s\'est échappé… il revient bientôt !','')}},7500);lpSay(1)}
function lpSay(force){let e=$('lphint');if(!e){e=document.createElement('div');e.id='lphint';scene.appendChild(e)}
  const st=loopSt();let t='';
  if(lpRun)t='🎁 Un coffre fuyard ! Tape-le 3 fois !';
  else if(st.pd)t='👑 Le Gardien est là : abats-le !';
  else if(st.pb)t='🎯 La proie est là : abats-la !';
  else{const c=[['d',.9,'👑 Le Gardien s\'éveille…'],['c',.85,'👣 Des bruits de pas… un coffre fuyard rôde'],['b',.8,'🎯 Une proie approche…']].filter(([k,v])=>st[k]>=v).sort((a,b)=>st[b[0]]-st[a[0]])[0];if(c)t=c[2]}
  if(e.textContent!==t){e.textContent=t;e.classList.toggle('on',!!t)}}
let loopT=performance.now();
setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-loopT)/1000);loopT=now;document.body.classList.toggle('lowfx',!!(S.opt&&S.opt.lowfx));if(!loopOn())return;
  const st=loopSt();
  /* the star strike only builds while you keep tapping */
  if(now-lpTap<700)st.a+=dt/2;else{st.a=Math.max(0,st.a-dt);lpCombo=0}
  if(st.a>=1){st.a=0;try{loopDone(LOOPS[0])}catch(e){console.error(e)}}
  if(!st.pb){st.b+=dt/60;if(st.b>=1){st.b=0;loopDone(LOOPS[1])}}
  if(!lpRun){st.c+=dt/180;if(st.c>=1){st.c=0;loopDone(LOOPS[2])}}
  if(!st.pd){st.d+=dt/600;if(st.d>=1){st.d=0;loopDone(LOOPS[3])}}
  try{lpSay()}catch(e){}},100);
/* the next ordinary monster becomes the prey or the guardian */
{const sp0=spawn;spawn=function(){const r=sp0.apply(this,arguments);try{const st=loopSt();if(M&&!M.boss&&!CH){
  const tag=(t,c)=>{const s=document.createElement('span');s.textContent=t;s.className=c;$('tags').append(s)};
  if(st.pd){M.guard=1;M.hp=M.max=Math.ceil(M.max*6);$('mon').classList.add('lpguard');tag('👑 Gardien · grand trésor','g');drawHp()}
  else if(st.pb){M.prey=1;$('mon').classList.add('lpprey');tag('🎯 Proie · or ×8','g')}}}catch(e){}return r}}
{const h0=hit;hit=function(a,fromTap){const m=M,alive=m&&!m.dead,r=h0.apply(this,arguments);try{
  if(fromTap){lpTap=performance.now();lpCombo++;if(lpCombo%10===0&&M){const [x,y]=monCenter();floatText('Combo ×'+lpCombo,x+40,y-70,'gold')}}
  if(alive&&m.dead){const st=loopSt();if(m.prey){st.pb=0;lpReward('b')}if(m.guard){st.pd=0;lpReward('d')}}}catch(e){}return r}}

/* ===== 1.47 Backgrounds differ from one zone to the next inside the same biome: another part of the panorama,
   a time of day (dawn, day, dusk, night, mist) and a weather that suits the biome. The same zone always looks the same. ===== */
const BGTOD=['','aube','','crepus','','nuit','brume','','aube','crepus'];
const BGWX={nature:['','pluie','lucioles','feuilles'],feu:['','braises','sable',''],glace:['','neige','neige','brume'],ombre:['','brume','lucioles',''],astral:['','etoiles','etoiles','lucioles']};
function bgVary(){let o=$('bgvar');if(!o){o=document.createElement('div');o.id='bgvar';scene.prepend(o)}
  const z=S.zone,v=(z-1)%10,c=Math.floor((z-1)/(10*BIOMES.length)),b=biome();
  let l=$('bgl');if(!l){l=document.createElement('div');l.id='bgl';scene.prepend(l)}
  if(!scene.classList.contains('b3d')||(CH&&CH.dg)){o.className='';l.style.display='none';return}
  /* the panorama is drawn again on a wider layer: each zone shows another part of it, mirrored one zone in two */
  const sh=[0,-9,9,-5,5,-12,12,-3,7,-7][(v+c*3)%10],fl=(v+c)%2?-1:1,tod=BGTOD[(v+c*4)%10],wx=(BGWX[b.el]||[''])[(v*7+c)%4];
  l.style.display='';l.style.backgroundImage=scene.style.backgroundImage;l.style.transform=`translateX(${sh}%) scaleX(${fl})`;
  o.className=[tod&&'t-'+tod,wx&&'w-'+wx].filter(Boolean).join(' ')}
{const ab=applyBiome;applyBiome=function(){const r=ab.apply(this,arguments);try{bgVary()}catch(e){}return r}}

/* ===== 1.47.7 The infinite defense has its own button beside « Défendre » (it was only offered at the end of a defense won past wave 30):
   locked, it says how many waves are left before it opens ===== */
function infBtn(){const d=$('vdef');if(!d)return;let b=$('vinf');if(!b){b=document.createElement('button');b.id='vinf';b.className='vbb';d.after(b)}
  const ok=S.def.cleared>=INFU,rec=(S.def.rec&&S.def.rec.inf)||0,h=ok?`<b>∞</b>Infini<small>${rec?'record '+rec:'nouveau'}</small>`:`<b>∞</b>Infini<small>vague ${INFU}</small>`;
  if(b._h!==h){b._h=h;b.innerHTML=h}b.classList.toggle('lock',!ok)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#vinf');if(!b)return;e.stopPropagation();
  if(S.def.cleared>=INFU){if(typeof raidLive==='function'&&raidLive())return;vSheet='';vMode=null;sfx('ui');startDef({inf:1});return}
  sfx('miss');vToast(`Mode infini : repousse la vague ${INFU} pour le débloquer (encore ${INFU-S.def.cleared} vague${INFU-S.def.cleared>1?'s':''})`)},true);
setInterval(()=>{try{if($('vill').classList.contains('on'))infBtn()}catch(e){}},1000);
/* ===== 1.48 Dungeons: boss signatures, trophies and records, altar and ambush rooms ===== */
/* trophies: the first victory over each dungeon's boss at each difficulty. Each one: +1,5 % health and damage in the dungeons */
function cdTro(){const E=cdEco();if(!E.tro||typeof E.tro!=='object')E.tro={};if(!E.rt||typeof E.rt!=='object')E.rt={};return E}
function cdTroN(){try{return Object.keys(cdTro().tro).length}catch(e){return 0}}
const cdThBn=i=>{const t=CDTH[i%CDTH.length];return t.bn||'Le Roi d\'os'};
const cdFmtT=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');

/* boss signature attacks (the host runs them; the ground marks reach every player with the snapshot) */
function cdBossSig(G,m,hs){if(!hs.length)return;const D=m.dmg*2.4,pick=()=>hs[Math.floor(Math.random()*hs.length)],T=o=>cdTeleAdd(G,Object.assign({k:0},o)),okAt=(x,z)=>cdWalk(x,z,G)&&cdRoomAt(G,x,z,0)===m.room;
  const h=pick(),ty=m.ty;
  if(ty==='reine'){for(const q of hs)T({x:q.x,z:q.z,r:1.8,d:1.8,dmg:D});for(let k=0;k<2;k++){const a=Math.random()*6.28,mm={id:G.mid++,ty:'spi',room:m.room,x:m.x+Math.cos(a)*2,z:m.z+Math.sin(a)*2,hp:m.max*.04,max:m.max*.04,dmg:m.dmg*.35,cd:1.2,fz:0,dead:false,sl:0,ag:8};mm.rx=mm.x;mm.rz=mm.z;if(cdWalk(mm.x,mm.z,G)){G.mon.push(mm);cdMonVis(G,mm)}}
    cdSayAll(G,'La Reine pond ses œufs : sors des toiles !','bad')}
  else if(ty==='crapo'){let n=0;for(let t=0;t<40&&n<8;t++){const q=hs[t%hs.length],x=q.x+(Math.random()-.5)*7,z=q.z+(Math.random()-.5)*7;if(!okAt(x,z))continue;T({x,z,r:1.3,d:1.9,dmg:D});n++}cdSayAll(G,'Pluie de venin : évite les flaques !','bad')}
  else if(ty==='alpha'){const dx=h.x-m.x,dz=h.z-m.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,len=Math.min(9,l+2);let ex=m.x,ez=m.z;
    for(let s=1.2;s<=len;s+=1.4){const x=m.x+ux*s,z=m.z+uz*s;if(!okAt(x,z))break;T({x,z,r:1.2,d:1.4,dmg:D*.8});ex=x;ez=z}m.dash={x:ex,z:ez,t:1.4};cdSayAll(G,`Le Grand Loup va charger ${h.n} : écarte-toi de la ligne !`,'bad')}
  else if(ty==='drag'){const a0=Math.atan2(h.x-m.x,h.z-m.z);for(let row=1;row<=3;row++)for(let c=-row+1;c<=row-1;c+=1){const a=a0+c*.32,x=m.x+Math.sin(a)*row*2,z=m.z+Math.cos(a)*row*2;if(okAt(x,z))T({x,z,r:1.25,d:1.7,dmg:D})}
    cdSayAll(G,'Souffle de feu : passe derrière le dragon !','bad')}
  else if(ty==='tyran'){T({x:m.x,z:m.z,r:4.6,d:2.3,dmg:D*1.2});m.dash={x:m.x,z:m.z,t:2.3};cdSayAll(G,'Séisme : éloigne-toi du Tyran !','bad')}
  else{for(let k=0;k<8;k++){const a=k*.785+Math.random()*.2,x=m.x+Math.cos(a)*4,z=m.z+Math.sin(a)*4;if(okAt(x,z))T({x,z,r:1.6,d:2,dmg:D})}cdSayAll(G,'Cercle d\'os : colle-toi au boss !','bad')}
  sfx('boss')}

/* the special rooms of a dungeon: the same for every player (chosen from the seed) */
function cdSpecial(G){if(G.spc)return G.spc;const R=G.map.rooms,f=[];R.forEach((o,i)=>{if(i&&o.t!=='boss'&&o.t!=='side'&&o.t!=='secret'&&o.t!=='start')f.push(i)});const r=rng(G.sd+4242);
  const alt=f.length?f[Math.floor(r()*f.length)]:-1,rest=f.filter(i=>i!==alt&&R[i].d>=2),amb=rest.length?rest[Math.floor(r()*rest.length)]:-1;
  return G.spc={alt,amb,bl:['force','vie','pot'][Math.floor(r()*3)]}}
const CDBL={force:{n:'Bénédiction de force',d:'+30 % de dégâts pour toute l\'équipe jusqu\'à la fin du donjon',c:0xff7a3b},vie:{n:'Bénédiction de vie',d:'+20 % de vie et soin complet pour toute l\'équipe',c:0x4dff88},pot:{n:'Bénédiction des potions',d:'+2 potions pour chaque héros',c:0x7cc8ff}};
function cdBless(G,quiet){if(G.blD)return;G.blD=1;const sp=cdSpecial(G),b=CDBL[sp.bl],me=G.heroes[cdId()];
  if(sp.bl==='force')G.blF=1.3;else if(sp.bl==='vie'&&me){me.max=Math.round(me.max*1.2);me.hp=me.max}else if(sp.bl==='pot'){G.pot=(G.pot||0)+2}
  if(G.altV){freeObj(G.altV);G.altV=null}cdSay(b.n+' !','good');sfx('relic');vib(20);if(me)cdVfx('heal',me.x,me.z);if(!quiet&&G.net)lvCast(G.net,'alt',{id:cdId()})}
function cdAltVis(G){const sp=cdSpecial(G),o=G.map.rooms[sp.alt];if(!o||!G.r||G.altV||G.blD)return;const T=G.r.T,g=new T.Group(),c=CDBL[sp.bl].c;
  const ring=new T.Mesh(new T.RingGeometry(1.05,1.25,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.08;g.add(ring);
  const ped=new T.Mesh(new T.CylinderGeometry(.42,.55,.7,10),new T.MeshStandardMaterial({color:0x8a7a6a,roughness:.8}));ped.position.y=.35;g.add(ped);
  const s=cdSpr(G,c,1.4,.9);G.r.sc.remove(s);s.position.y=1.05;g.add(s);g.position.set(cdRX(o),0,cdRZ(o));G.r.sc.add(g);G.altV=g;G.altS=s}
/* the altar shows up once its room is cleared; the ambush room sends a second wave first, then gives a treasure */
cdClearFx=(f=>function(G,i){f(G,i);try{const sp=cdSpecial(G);if(i===sp.alt&&!G.blD){cdAltVis(G);cdSay('Un autel s\'allume : marche dessus !','good')}
  if(i===sp.amb&&!G.ambR){G.ambR=1;G.loot=(G.loot||0)+1;try{dgLoot(G,'elite')}catch(e){}cdSay('Embuscade repoussée : trésor bonus !','good')}}catch(e){}})(cdClearFx);
cdRoomCheck=(f=>function(G,i){try{const sp=cdSpecial(G);if(G.host&&i===sp.amb&&!G.ambD&&!G.clr[i]&&G.spawned[i]&&!G.mon.some(m=>!m.dead&&m.room===i)){G.ambD=1;G.spawned[i]=0;cdRoomSpawn(G,i);cdSayAll(G,'Embuscade ! Une deuxième vague arrive','bad');return}}catch(e){}return f(G,i)})(cdRoomCheck);
cdDeal=(f=>function(G,m,d){return f(G,m,d*(G&&G.blF||1))})(cdDeal);
cdMsg=(f=>function(ev,p){if(ev==='alt'){const G=CG;if(G&&p&&typeof p==='object')cdBless(G,1);return}return f(ev,p)})(cdMsg);
/* my hero on the altar */
setInterval(()=>{const G=CG;if(!G||G.over||G.blD||!G.map)return;const sp=cdSpecial(G),o=G.map.rooms[sp.alt];if(!o||!G.clr[sp.alt])return;if(!G.altV)cdAltVis(G);const me=G.heroes[cdId()];if(!me||me.down)return;
  if(G.altS)G.altS.material.opacity=.6+.35*Math.sin(performance.now()/260);if((me.x-cdRX(o))**2+(me.z-cdRZ(o))**2<1.7)cdBless(G)},150);

/* trophies and records, at the end of a won dungeon */
cdEnd=(f=>function(win,why){const G=CG;let extra='';if(G&&!G.over&&win){try{const E=cdTro(),D=CDDIF.indexOf(G.dif),key=G.thi%CDTH.length+':'+D,t=Math.round(G.t),rk=String(G.thi%CDTH.length),old=E.rt[rk];
    if(!E.tro[key]){E.tro[key]=Date.now();S.stars+=5;S.packs=(S.packs||0)+1;extra+=`<p class="note cdtrowin">🏆 <b>Nouveau trophée : ${esc(cdThBn(G.thi))} (${G.dif.n})</b> · ${STAR}+5 · ${mpk()}1 · +1,5 % de vie et de dégâts en donjon (${Object.keys(E.tro).length} trophée${Object.keys(E.tro).length>1?'s':''})</p>`}
    if(!old||t<old){E.rt[rk]=t;extra+=`<p class="note">⏱ <b>Record du ${esc(G.th.n)} : ${cdFmtT(t)}</b>${old?` (avant ${cdFmtT(old)})`:''}</p>`}else extra+=`<p class="note">⏱ Record du ${esc(G.th.n)} : ${cdFmtT(old)}</p>`}catch(e){console.error(e)}}
  if(extra){const r0=cdResult;cdResult=function(G2,w,y,rw,L){cdResult=r0;return r0(G2,w,y,rw+extra,L)}}
  return f(win,why)})(cdEnd);

/* the trophy hall in the dungeon menu */
cdMenu=(f=>function(){const r=f.apply(this,arguments);try{const m=document.querySelector('#modal .cdintro');if(m&&!document.getElementById('cdtro')){const E=cdTro(),n=Object.keys(E.tro).length,tot=CDTH.length*CDDIF.length;
  const rows=CDTH.map((t,i)=>`<span class="cdtr"><b>${esc(t.n)}</b><i>${CDDIF.map((d,D)=>E.tro[i+':'+D]?'🏆':'·').join('')}</i><small>${E.rt[i]?'⏱ '+cdFmtT(E.rt[i]):'—'}</small></span>`).join('');
  const d=document.createElement('details');d.id='cdtro';d.innerHTML=`<summary>🏆 Trophées ${n}/${tot} · +${(n*1.5).toFixed(1).replace('.',',')} % de vie et de dégâts</summary><p class="note">Bats le boss de chaque donjon dans chaque difficulté pour gagner son trophée (${STAR}5 et un paquet la première fois). Le record est ton meilleur temps.</p><div class="cdtrs">${rows}</div>`;m.after(d)}}catch(e){console.error(e)}return r})(cdMenu);
/* ===== 1.48.1 Dungeon spells made explicit: icons and the effect on each button, a bubble that explains (long press / hover),
   a banner when a spell goes off, the active effects with their time left, and a spell book ===== */
const CDSPX={rage:['🔥','Équipe ×2 · 8 s'],hate:['⚡','Équipe plus rapide · 8 s'],galva:['💪','Soin 40 % + ×2'],saut:['🦘','Bond + choc'],renf:['🛡','2 chevaliers · 15 s'],
  leurre:['🎯','Attire les monstres'],fleches:['🏹','Zone sur la cible'],perce:['🎯','Gros coup, 1 cible'],bouclier:['🛡','Équipe −50 % dégâts'],soin:['💚','Équipe +40 % vie'],
  gel:['❄️','Gèle 4 s autour'],bombe:['💣','Explosion sur la cible'],belier:['🐏','Repousse devant toi'],sort:['✨','Zone autour de toi'],mythe:['🌟','Équipe ×2 + soin']};
const CDCLX={charge:'Fonce + étourdit',tourb:'Zone autour de toi',cri:'Équipe +40 % · 10 s',feu:'Tir sur la cible',nova:'Gèle autour',meteor:'Pluie sur la zone',
  multi:'Plusieurs cibles',piege:'Piège qui gèle',volee:'Flèches en zone',frappe:'Gros coup',egide:'Bouclier',lumiere:'Soin + dégâts'};
const cdCost=k=>CEF[k]?CEF[k].c:3;
/* what a button does, in one bubble */
function cdTipHtml(G,el){const j=+el.dataset.cdc,c=el.dataset.cdc!=null?G.deck[j]:null;
  if(c){const sp=CDSP[c.k],x=CDSPX[c.k]||['✦',''],cost=cdCost(c.k),why=G.e<cost?`<i class="no">Il te manque ⚡${Math.ceil(cost-G.e)} d'énergie</i>`:(G.cast[j]||0)>0?'<i class="no">Carte en train de revenir…</i>':'<i class="ok">Prête : touche pour lancer</i>';
    return `<b>${x[0]} ${esc(sp.n)}</b><small>Carte du deck · coûte ⚡${cost} d'énergie${sp.team?' · toute l\'équipe':''}</small><p>${esc(sp.d)}</p>${why}`}
  const s=G.cls[+el.dataset.cds];if(!s)return'';const r=G.ccd[+el.dataset.cds]||0;
  return `<b>${s.ic} ${esc(s.n)}</b><small>Sort de ta classe · gratuit · recharge ${s.cd} s</small><p>${esc(s.d)}</p>${r>0?`<i class="no">De retour dans ${Math.ceil(r)} s</i>`:'<i class="ok">Prêt : touche pour lancer</i>'}`}
function cdTip(el){const G=CG,t=$('cdtip');if(!G||!t)return;if(!el){t.className='';return}t.innerHTML=cdTipHtml(G,el);const r=el.getBoundingClientRect(),W=innerWidth;
  t.className='on';const w=Math.min(250,W-16);t.style.width=w+'px';t.style.left=Math.max(8,Math.min(W-w-8,r.left+r.width/2-w/2))+'px';t.style.bottom=(innerHeight-r.top+8)+'px'}
/* the buttons, rewritten once the dungeon screen is built */
cdBuildUI=(f=>function(G){f(G);try{const pc=matchMedia('(pointer:fine)').matches;
  document.querySelectorAll('#cdcards .cdc').forEach((b,j)=>{const c=G.deck[j],x=CDSPX[c.k]||['✦',''];b.innerHTML=`<em>${x[0]}</em><b>${esc(CDSP[c.k].n)}</b><span class="cdfx1">${x[1]}</span><small>⚡${cdCost(c.k)}</small>${pc?`<kbd>${j+4}</kbd>`:''}`});
  document.querySelectorAll('.cdact .cds').forEach((b,j)=>{const s=G.cls[j];if(s&&CDCLX[s.k]&&!b.querySelector('.cdfx1'))b.insertAdjacentHTML('beforeend',`<span class="cdfx1">${CDCLX[s.k]}</span>`)});
  const g=$('cdg');g.insertAdjacentHTML('beforeend',`<div id="cdtip" role="tooltip"></div><div id="cdcastb"></div><div id="cdbuffs"></div><button id="cdbook" aria-label="Livre des sorts">📖<small>Sorts</small></button>`);
  const n=$('cdnrgt');if(n)n.parentElement.title='Énergie : elle remonte toute seule et paie les cartes du deck'}catch(e){console.error(e)}})(cdBuildUI);
/* hover (PC) shows the bubble; on the phone, a tap on a spell that cannot go off yet shows why (a tap always casts at once) */
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('#cdg .cdc,#cdg .cds');cdTip(b||null)},true);
function cdTipWhy(sel){const b=document.querySelector(sel);if(!b)return;cdTip(b);clearTimeout(cdTipWhy.t);cdTipWhy.t=setTimeout(()=>cdTip(null),1600)}
/* banner when a spell goes off */
function cdCastBanner(ic,n,d,cls){const el=$('cdcastb');if(!el)return;{const m=$('cdmsg');if(m&&m.textContent.indexOf(n)===0){m.className='';clearTimeout(cdSay.t)}}el.innerHTML=`<em>${ic}</em><b>${esc(n)}</b><small>${esc(d)}</small>`;el.className='on '+(cls||'');clearTimeout(cdCastBanner.t);cdCastBanner.t=setTimeout(()=>{el.className=''},1700)}
cdCast=(f=>function(j){const G=CG,e0=G&&G.e;const r=f.apply(this,arguments);try{if(G&&G.e<e0-.01){const c=G.deck[j],x=CDSPX[c.k]||['✦',''];cdCastBanner(x[0],CDSP[c.k].n,CDSP[c.k].d,'kc');cdTip(null)}else if(G&&!G.over&&G.deck[j])cdTipWhy(`#cdcards .cdc[data-cdc="${j}"]`)}catch(e){}return r})(cdCast);
cdClass=(f=>function(j){const G=CG,c0=G&&G.ccd[j];const r=f.apply(this,arguments);try{if(G&&!(c0>0)&&G.ccd[j]>0){const s=G.cls[j];cdCastBanner(s.ic,s.n,s.d,'kl');cdTip(null)}else if(G&&!G.over&&c0>0)cdTipWhy(`.cdact .cds[data-cds="${j}"]`)}catch(e){}return r})(cdClass);
/* active effects with their time left */
const CDBUF={dmg:['🔥','Dégâts ×2'],spd:['⚡','Hâte'],shd:['🛡','Bouclier'],cri:['💥','Critiques'],ab:['✨','Protection'],com:['✦','Communion']};
setInterval(()=>{const G=CG,el=$('cdbuffs');if(!G||G.over||!el)return;const L=[];for(const k in CDBUF){const v=G.buf[k];if(v>0)L.push(`<span>${CDBUF[k][0]} ${CDBUF[k][1]} <b>${Math.ceil(v)} s</b></span>`)}
  if(G.blF)L.push('<span>⛩ Bénédiction +30 %</span>');for(const a of G.allies)if(a.t>0){L.push(`<span>🛡 Renforts <b>${Math.ceil(a.t)} s</b></span>`);break}
  const h=L.join('');if(el._h!==h){el._h=h;el.innerHTML=h}},250);
/* the spell book: every spell of this run, and how they work */
function cdBook(){const G=CG;if(!G)return;const old=$('cdbookp');if(old){old.remove();return}const d=document.createElement('div');d.id='cdbookp';
  d.innerHTML=`<div class="cdbw"><h3>📖 Tes sorts</h3><p class="note">Deux sortes de sorts :<br><b>Sorts de classe</b> (ronds, à droite) : gratuits, ils reviennent après une recharge.<br><b>Cartes du deck</b> (en bas) : elles coûtent de l'énergie ⚡, qui remonte toute seule (+1 toutes les 1,7 s).<br>Chaque bouton indique en petit ce qu'il fait. Si un sort n'est pas prêt, touche-le pour savoir pourquoi.</p>
  <h4>Sorts de classe</h4>${G.cls.map((s,j)=>`<div class="cdbk"><em>${s.ic}</em><span><b>${esc(s.n)}</b> <small>recharge ${s.cd} s · touche ${j+1}</small><br>${esc(s.d)}</span></div>`).join('')}
  <h4>Cartes du deck</h4>${G.deck.map((c,j)=>{const x=CDSPX[c.k]||['✦',''];return `<div class="cdbk"><em>${x[0]}</em><span><b>${esc(CDSP[c.k].n)}</b> <small>⚡${cdCost(c.k)} · touche ${j+4}${CDSP[c.k].team?' · équipe':''}</small><br>${esc(CDSP[c.k].d)}</span></div>`}).join('')}
  <h4>Autres actions</h4><div class="cdbk"><em>💨</em><span><b>Roulade</b><br>Rien ne te touche pendant la roulade.</span></div><div class="cdbk"><em>🧪</em><span><b>Potion</b><br>Te soigne. Les monstres et les coffres en donnent d'autres.</span></div>
  <button class="big" data-cdbookx>Compris</button></div>`;$('cdg').appendChild(d)}
document.addEventListener('click',e=>{if(!e.target.closest)return;if(e.target.closest('#cdbook')){e.stopPropagation();cdBook();return}if(e.target.closest('[data-cdbookx]')||e.target.id==='cdbookp'){const p=$('cdbookp');if(p)p.remove()}});
}
