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
