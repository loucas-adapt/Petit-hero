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
  setTimeout(()=>{if($('modal').classList.contains('on')||RS)return;showModal(`<h2>${e.n}</h2><p>${e.d}</p><p class="note">Toute la semaine, jusqu'à lundi. Un nouvel événement arrive chaque semaine.</p><button class="big" data-close>Super !</button>`)},900)}
