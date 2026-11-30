import * as THREE from '../../vendor/three/three.module.mjs';
import './emblems.js?v=20261201-azeroth-1';

export function buildFantasyRelic(kind,{art,mesh,path,standard}){
  const emblem=globalThis.DiceEmblems[kind];if(!emblem)return false;
  const materials=new Map();
  const material=(color,glow=false)=>{
    const key=color+glow;if(!materials.has(key))materials.set(key,standard(color,glow?.15:.62,glow?.26:.34,glow?color:0x000000,glow?.65:0));return materials.get(key);
  };
  for(const layer of emblem.layers){
    const shape=new THREE.Shape();layer.points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
    const o=mesh(new THREE.ExtrudeGeometry(shape,{depth:layer.depth,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),material(layer.color,layer.glow));
    o.position.z=layer.z;o.name=kind+'-relief';
  }
  for(const stroke of emblem.strokes)path(stroke.points.map(([x,y])=>[x,y,stroke.z]),stroke.width/2,material(stroke.color,stroke.glow));
  art.name=kind+'-emblem';return true;
}
