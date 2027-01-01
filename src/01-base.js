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
