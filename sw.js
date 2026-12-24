/* Lumi et l'Étoile: keeps the game playable offline once it has been opened. */
const V='ph-v184';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html','style.css','jeu.js','manifest.json','lib/three.min.js','lib/GLTFLoader.js','lib/OrbitControls.js']).catch(()=>{})))});
/* 3D models, sounds, precomputed pictures and libraries live in their own cache, kept across game updates (they do not change with the code):
   whatever was loaded once stays playable offline and is not downloaded again after each update. Change A only if those files change. */
const A='ph-assets-1';
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==A).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),page=r.mode==='navigate'||/\/(index\.html|jeu\.js|style\.css)$/.test(u.pathname);
  /* pages and game code: always ask the site again (no-cache), so a new version is never hidden by the browser's 10-minute cache */
  if(page){e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));return}
  if(u.origin!==location.origin&&!/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(u.host))return;
  const asset=/\/(kk|pre|lib)\//.test(u.pathname)||u.origin!==location.origin;
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(asset?A:V).then(x=>x.put(r,c))}return res})));
});
