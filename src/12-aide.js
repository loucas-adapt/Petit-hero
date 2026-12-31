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
