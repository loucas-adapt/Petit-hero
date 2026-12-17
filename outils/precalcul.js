/* Prépare à l'avance les images 3D du jeu (icônes, héros, monstres, décors, donjon, vignettes du village)
   et les range dans pre/, pour qu'un téléphone n'ait plus à les fabriquer au premier lancement.
   À relancer après un changement de modèle ou d'icône :  node outils/precalcul.js  (Playwright requis) */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ALL=['icn4','hth3','xth3','spr','bg','dgi2','vth7','crs3','pti'];
/* node outils/precalcul.js            -> tout refaire
   node outils/precalcul.js crs3,xth3  -> refaire seulement ces images (les autres fichiers de pre/ sont gardés) */
const KEYS=process.argv[2]?process.argv[2].split(','):ALL;
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:1});
  await ctx.route('http://game.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname).split('?')[0]);
    if(f.includes(path.sep+'pre'+path.sep)||!fs.existsSync(f))return r.fulfill({status:404,body:''});
    let body=fs.readFileSync(f);if(f.endsWith('jeu.js')){const t=body.toString(),i=t.lastIndexOf('}');body=t.slice(0,i)+';window.__p={dg:()=>{bakeDungeon();bakePortal()},v:BAKEV};'+t.slice(i)}r.fulfill({status:200,body})});
  await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:fs.readFileSync(path.join(ROOT,'lib',path.basename(new URL(r.request().url()).pathname))),contentType:'application/javascript'}));
  await ctx.route('https://*.supabase.co/**',r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  const p=await ctx.newPage();
  await p.addInitScript(`localStorage.setItem('petitheros.v2',JSON.stringify({v:2,tut:99,zone:12,maxZone:12,seenVer:'x',savedAt:Date.now()}))`);
  await p.goto('http://game.local/index.html');
  await p.waitForFunction(()=>document.getElementById('tload').style.display==='none',null,{timeout:600000});
  await p.click('#play');await p.waitForTimeout(500);await p.evaluate(()=>document.querySelectorAll('[data-close]').forEach(b=>b.click()));
  await p.evaluate(()=>window.__p.dg());
  await p.waitForTimeout(2500);await p.evaluate(()=>{document.querySelectorAll('[data-close]').forEach(b=>b.click());document.getElementById('modal').classList.remove('on');document.querySelector('#tabs [data-t=vil]').click()});
  const ver=await p.evaluate(()=>window.__p.v);
  const read=()=>p.evaluate(keys=>new Promise(res=>{const q=indexedDB.open('petitheros');q.onsuccess=()=>{const db=q.result,st=db.transaction('bake').objectStore('bake'),out={};let n=keys.length;
    keys.forEach(k=>{const g=st.get(window.__p.v+k);g.onsuccess=()=>{out[k]=g.result||null;if(!--n)res(out)}})}}).then(async o=>{
      const webp=async src=>{const im=new Image();im.src=src;await im.decode();const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);const w=c.toDataURL('image/webp',.85);return w.length<src.length?w:src};
      const enc=async v=>{if(v instanceof Blob)return {__b:await webp(await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(v)}))};if(typeof v==='string'&&v.startsWith('data:image/'))return await webp(v);if(Array.isArray(v))return Promise.all(v.map(enc));if(v&&typeof v==='object'){const r={};for(const k in v)r[k]=await enc(v[k]);return r}return v};
      const r={};for(const k in o)r[k]=o[k]?JSON.stringify(await enc(o[k])):null;return r}),KEYS);
  let got={};for(let i=0;i<120;i++){await p.waitForTimeout(3000);got=await read();if(KEYS.every(k=>got[k]))break}
  fs.mkdirSync(path.join(ROOT,'pre'),{recursive:true});
  for(const f of fs.readdirSync(path.join(ROOT,'pre')))if(!process.argv[2]||KEYS.some(k=>f.endsWith(k+'.json')))fs.unlinkSync(path.join(ROOT,'pre',f));
  for(const k of KEYS){if(!got[k]){console.log('manquant :',k);continue}fs.writeFileSync(path.join(ROOT,'pre',ver+k+'.json'),got[k]);console.log(k,(got[k].length/1024|0)+' Ko')}
  await b.close();
})();
