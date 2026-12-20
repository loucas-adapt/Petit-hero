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
