/* Animated Monsters by Quaternius (CC0): the dragon. Colours by material name, animation renamed Walk/Idle */
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune} from '@gltf-transform/functions';
import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc=await io.read('/home/user/assets-ext/dragon/gd/assets/quaternius.com/Animated Monster Pack/Dragon.glb');
const C={Main:[.82,.22,.18],Belly:[1,.78,.4],Claws:[.95,.93,.85],Wings:[.55,.1,.12],Eyes:[.08,.08,.1]};
for(const m of doc.getRoot().listMaterials()){const c=C[m.getName()];if(c)m.setBaseColorFactor([...c,1]);m.setMetallicFactor(0);m.setRoughnessFactor(.8)}
for(const a of doc.getRoot().listAnimations()){if(a.getName()==='Dragon_Flying')a.setName('Walk');else if(a.getName()==='Dragon_Hit')a.setName('Attack')}
await doc.transform(prune());
const glb=await io.writeBinary(doc);
const dv=new DataView(glb.buffer,glb.byteOffset);const jl=dv.getUint32(12,true);
const j=JSON.parse(new TextDecoder().decode(glb.subarray(20,20+jl)));const bl=dv.getUint32(20+jl,true);const bin=glb.subarray(28+jl,28+jl+bl);
j.buffers[0].uri='data:application/octet-stream;base64,'+Buffer.from(bin).toString('base64');
fs.writeFileSync('/home/user/petit-heros/kk/q_dragon.json',JSON.stringify(j));
console.log('q_dragon',(glb.length/1024|0)+'KB',j.animations.map(a=>a.name));
