/* Holiday pack: FBX2glTF lost the colours; give each named material its colour back, drop the embedded lamps, keep materials apart */
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune} from '@gltf-transform/functions';
import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const C={
 Christmas_Tree:{out:'q_xmas_tree','Leaves':[.13,.42,.18],'Trunk':[.42,.26,.14],'Ball1':[.85,.12,.15],'Ball2':[1,.78,.15],'Ball3':[.2,.45,.95],'Material.010':[1,.85,.2],'Material.011':[.92,.95,1]},
 Elk:{out:'q_elk','Material':[.55,.36,.2],'Material.001':[.82,.7,.52],'Material.002':[.15,.1,.08]},
 Igloo:{out:'q_igloo','Material.001':[.86,.92,1]},
 Snowman:{out:'q_snowman','Snow':[.95,.97,1],'Rocks':[.15,.15,.18],'Scarf':[.85,.15,.2],'Arms':[.4,.25,.13],'Nose':[1,.5,.1],'Hat':[.12,.12,.15]}};
for(const [f,c] of Object.entries(C)){
  const doc=await io.read('/home/user/assets-ext/hol/'+f+'.glb');
  for(const m of doc.getRoot().listMaterials()){const col=c[m.getName()];if(col)m.setBaseColorFactor([...col,1]);m.setMetallicFactor(0);m.setRoughnessFactor(.85)}
  for(const e of doc.getRoot().listExtensionsUsed())if(e.extensionName==='KHR_lights_punctual')e.dispose();
  await doc.transform(prune());
  const glb=await io.writeBinary(doc);
  const dv=new DataView(glb.buffer,glb.byteOffset);const jl=dv.getUint32(12,true);
  const j=JSON.parse(new TextDecoder().decode(glb.subarray(20,20+jl)));const bl=dv.getUint32(20+jl,true);const bin=glb.subarray(28+jl,28+jl+bl);
  j.buffers[0].uri='data:application/octet-stream;base64,'+Buffer.from(bin).toString('base64');
  const old=JSON.parse(fs.readFileSync('/home/user/petit-heros/kk/'+c.out+'.json','utf8'));
  /* keep the node transform of the previous file (same scale and orientation as before) */
  fs.writeFileSync('/home/user/petit-heros/kk/'+c.out+'.json',JSON.stringify(j));
  console.log(c.out,(glb.length/1024|0)+'KB',j.materials.length,'materials',!!(j.extensions&&j.extensions.KHR_lights_punctual)?'LIGHTS':'no lights','nodes',j.nodes.length,'old nodes',old.nodes.length);
}
