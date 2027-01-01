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
