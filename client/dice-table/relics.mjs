import * as THREE from '../../vendor/three/three.module.mjs';
import {buildWitcherRelic} from './witcher-relics.mjs?v=20261201-azeroth-1';
import {buildFantasyRelic} from './fantasy-relics.mjs?v=20261201-azeroth-1';

// Small real meshes, suspended inside the die. No extra render loop, lights,
// network assets or per-die textures; the tray's existing lights illuminate them.
export function createDiceRelic(kind,insideRadius){
  const root=new THREE.Group(),art=new THREE.Group();root.add(art);root.userData.relic=kind;
  const standard=(color,metalness=.25,roughness=.35,emissive=0x000000,intensity=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:intensity});
  const mesh=(geometry,material,parent=art)=>{const o=new THREE.Mesh(geometry,material);o.userData.ownsGeometry=true;o.userData.ownsMaterial=true;parent.add(o);return o;};
  const path=(points,radius,material,parent=art)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(6,points.length*3),radius,6,false),material,parent);
  const star=(x,y,size,material,parent=art)=>{const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?size*.4:size;i?shape.lineTo(Math.cos(a)*r,Math.sin(a)*r):shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);}shape.closePath();const o=mesh(new THREE.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:false}),material,parent);o.position.set(x,y,.06);return o;};
  if(kind==='eye'){
    const gold=new THREE.MeshBasicMaterial({color:'#f68c20',toneMapped:false}),ember=new THREE.MeshBasicMaterial({color:'#bf3510',toneMapped:false}),yellow=new THREE.MeshBasicMaterial({color:'#ffd67c',toneMapped:false}),black=new THREE.MeshBasicMaterial({color:'#170b06',toneMapped:false});
    // Almond-shaped flame, a domed iris and a deep vertical slit.
    const almond=new THREE.Shape();almond.moveTo(-.95,0);almond.bezierCurveTo(-.48,.63,.48,.63,.95,0);almond.bezierCurveTo(.5,-.52,-.5,-.52,-.95,0);
    mesh(new THREE.ExtrudeGeometry(almond,{depth:.065,bevelEnabled:true,bevelSegments:1,bevelSize:.03,bevelThickness:.02}),ember);
    const iris=mesh(new THREE.SphereGeometry(.4,24,16),gold);iris.position.z=.09;iris.scale.set(.83,1.18,.27);
    const pupil=mesh(new THREE.SphereGeometry(1,16,12),black);pupil.position.z=.21;pupil.scale.set(.065,.36,.065);
    const fibers=[];for(let i=0;i<38;i++){const a=i*Math.PI/19;fibers.push(Math.cos(a)*.13,Math.sin(a)*.2,.205,Math.cos(a)*.29,Math.sin(a)*.41,.12);}
    const lines=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(fibers,3)),new THREE.LineBasicMaterial({color:'#ffe5a2',transparent:true,opacity:.75}));lines.userData.ownsGeometry=true;lines.userData.ownsMaterial=true;art.add(lines);
    for(let i=0;i<18;i++){const a=i*Math.PI/9,r=.5+Math.abs(Math.cos(a))*.3,length=.12+(i%4)*.065;path([[Math.cos(a)*r,Math.sin(a)*r*.5,.01],[Math.cos(a)*(r+length*.6),Math.sin(a)*(r+length)*.66,.04],[Math.cos(a+.07)*(r+length),Math.sin(a+.07)*(r+length)*.7,.01]],.018,i%3?gold:ember);}
    path([[-.9,0,.1],[-.4,.39,.1],[.4,.39,.1],[.9,0,.1]],.026,yellow);
    path([[-.88,0,.1],[-.4,-.32,.1],[.4,-.32,.1],[.88,0,.1]],.021,gold);
  }else if(kind==='ring'){
    const band=new THREE.Group();band.rotation.set(.47,-.2,-.22);art.add(band);
    const gold=standard('#e9b95e',.88,.22,'#62410c',.18),inlay=new THREE.LineBasicMaterial({color:'#ffdf96'});
    mesh(new THREE.TorusGeometry(.62,.125,16,56),gold,band);
    for(const r of [.55,.69]){const rim=mesh(new THREE.TorusGeometry(r,.018,6,56),gold,band);rim.position.z=.07;}
    // Raised flowing letter-like strokes follow the outer band rather than
    // printing a flat picture over the die's faces.
    const strokes=[];for(let i=0;i<24;i++){const a=i*Math.PI/12;const p=(offset,z)=>[Math.cos(a+offset)*.643,Math.sin(a+offset)*.643,z];for(const [a1,z1,a2,z2]of [[-.033,.11,.031,.11],[0,.09,0,.145],[-.024,.13,.02,.15]])strokes.push(...p(a1,z1),...p(a2,z2));}
    const glyphs=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(strokes,3)),inlay);glyphs.userData.ownsGeometry=true;glyphs.userData.ownsMaterial=true;band.add(glyphs);
  }else if(kind==='arkenstone'){
    const vertices=[],colors=[],palette=['#effcff','#9ee8ff','#d3ccf5','#a6c8ec','#fff7e5','#ccf0eb'];
    const ring=(n,r,z,twist=0)=>Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n+twist;return [Math.cos(a)*r,Math.sin(a)*r,z];});
    const table=ring(10,.34,.36),girdle=ring(10,.78,0),base=ring(10,.48,-.28,Math.PI/10),tip=[0,0,-.64];
    const tri=(a,b,c,k)=>{vertices.push(...a,...b,...c);const color=new THREE.Color(palette[k%palette.length]);for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);};
    for(let i=0;i<10;i++){const j=(i+1)%10;tri([0,0,.36],table[i],table[j],i);tri(table[i],girdle[i],girdle[j],i+1);tri(table[i],girdle[j],table[j],i+2);tri(girdle[i],base[i],girdle[j],i+3);tri(girdle[j],base[i],base[j],i+4);tri(base[i],tip,base[j],i+2);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    const gem=mesh(geo,new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:.15,roughness:.12,clearcoat:1,iridescence:.85,emissive:'#a6d8ff',emissiveIntensity:.18,side:THREE.DoubleSide}));gem.rotation.set(.15,-.25,.15);
    const sparkle=new THREE.MeshBasicMaterial({color:'#e2f9ff'});for(const [x,y,s]of [[-.65,.44,.1],[.62,-.3,.065],[.32,.67,.045]])star(x,y,s,sparkle);
  }else if(kind==='tree'){
    const silver=standard('#e5e3d6',.46,.38,'#d0dfd3',.1),stars=standard('#fbf2cc',.45,.3,'#d9c995',.15);
    path([[0,-.72,0],[.04,-.3,.015],[-.015,.14,0],[0,.63,.01]],.065,silver);
    for(const side of [-1,1]){
      for(let row=0;row<3;row++){
        const y=-.14+row*.23,x=side*(.68-row*.13);
        path([[0,y-.25,0],[side*.21,y-.02,.015],[x,y+.17,.01],[x*1.03,y+.35,-.01]],.037-row*.006,silver);
        path([[side*.23,y,.01],[side*.41,y+.21,.02],[side*.38,y+.38,.015]],.019,silver);
        path([[x*.88,y+.12,.01],[x*1.18,y+.17,-.015],[x*1.22,y+.29,-.01]],.015,silver);
      }
      for(let i=0;i<3;i++)path([[0,-.6,0],[side*(.2+i*.09),-.73,.02],[side*(.29+i*.14),-.79,0]],.025-i*.005,silver);
    }
    for(let i=0;i<7;i++){const a=Math.PI*.17+i*Math.PI*.11;star(Math.cos(a)*.76,Math.sin(a)*.3+.76,.064,stars);}
    const crown=new THREE.Shape();crown.moveTo(-.18,.71);crown.lineTo(-.21,.85);crown.lineTo(-.08,.79);crown.lineTo(0,.94);crown.lineTo(.08,.79);crown.lineTo(.21,.85);crown.lineTo(.18,.71);crown.closePath();mesh(new THREE.ExtrudeGeometry(crown,{depth:.035,bevelEnabled:false}),stars);
  }else if(!buildWitcherRelic(kind,{art,mesh,path,standard})&&!buildFantasyRelic(kind,{art,mesh,path,standard}))return null;
  const bounds=new THREE.Box3().setFromObject(art),center=bounds.getCenter(new THREE.Vector3());art.position.sub(center);
  const extent=bounds.getSize(new THREE.Vector3()).length()/2;root.scale.setScalar(insideRadius*.91/Math.max(extent,.01));
  return root;
}

// A coin is thin along Y, but its engraving can use the whole circular face.
// Flatten the relief rather than shrinking all three axes to the coin thickness.
export function createFlatDiceRelic(kind,radius,halfThickness){
  const relief=createDiceRelic(kind,1);if(!relief)return null;
  const root=new THREE.Group();root.userData={relic:kind,flat:true};root.add(relief);
  const bounds=new THREE.Box3().setFromObject(relief),size=bounds.getSize(new THREE.Vector3());
  const planeScale=radius*.79/Math.max(.001,Math.hypot(size.x,size.y)/2);
  root.scale.set(planeScale,planeScale,halfThickness*.66/Math.max(.001,size.z/2));
  relief.position.y+=radius*.12/planeScale;
  root.rotation.x=-Math.PI/2;
  return root;
}
