import * as THREE from '../../vendor/three/three.module.mjs';

// Original small reliefs: bevelled metal, inset eyes, signs and a miniature card.
// Built with the tray's shared helpers so their GPU resources follow die disposal.
export function buildWitcherRelic(kind,{art,mesh,path,standard}){
  if(kind==='wolf-signs')kind='signs';
  if(!['wolf','signs','hunt','gwent'].includes(kind))return false;
  const plate=(points,depth,material,parent=art,z=0)=>{
    const shape=new THREE.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
    const o=mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.014,bevelThickness:.012,bevelSegments:1}),material,parent);o.position.z=z;return o;
  };
  const silver=standard('#b7c3ca',.8,.29),light=standard('#e6e9e2',.72,.24),dark=standard('#39434d',.65,.4),black=standard('#141a20',.2,.6);
  const red=new THREE.MeshBasicMaterial({color:'#d44c42',toneMapped:false}),gold=standard('#bd9656',.72,.3);
  const wolf=(parent,scale=1)=>{
    const head=new THREE.Group();head.scale.setScalar(scale);parent.add(head);
    plate([[-.76,.82],[-.28,.6],[0,.66],[.28,.6],[.76,.82],[.64,.25],[.57,-.06],[.69,-.23],[.4,-.23],[.46,-.46],[.25,-.4],[.16,-.71],[0,-.81],[-.16,-.71],[-.25,-.4],[-.46,-.46],[-.4,-.23],[-.69,-.23],[-.57,-.06],[-.64,.25]],.1,silver,head);
    for(const s of [-1,1]){
      plate([[s*.65,.68],[s*.31,.5],[s*.52,.24]],.035,dark,head,.115);
      plate([[s*.06,.48],[s*.47,.35],[s*.58,.07],[s*.34,-.16],[s*.16,.07]],.045,light,head,.11);
      plate([[s*.11,.17],[s*.44,.2],[s*.3,.03],[s*.15,.04]],.025,black,head,.168);
      plate([[s*.15,.145],[s*.37,.16],[s*.28,.08]],.012,red,head,.198);
      plate([[s*.12,-.11],[s*.35,-.3],[s*.16,-.48],[s*.08,-.32]],.045,dark,head,.12);
      plate([[s*.07,-.4],[s*.16,-.48],[s*.08,-.62]],.035,light,head,.18);
    }
    plate([[0,.32],[.16,-.04],[.13,-.25],[0,-.36],[-.13,-.25],[-.16,-.04]],.11,silver,head,.13);
    plate([[-.13,-.16],[.13,-.16],[0,-.3]],.02,black,head,.26);
    plate([[-.11,-.39],[0,-.45],[.11,-.39],[0,-.65]],.02,black,head,.13);
    const loop=mesh(new THREE.TorusGeometry(.09,.025,6,18),silver,head);loop.position.set(0,.78,.055);
    return head;
  };
  if(kind==='wolf'||kind==='signs'){
    if(kind==='wolf')wolf(art);
    if(kind==='signs'){
      const circle=mesh(new THREE.TorusGeometry(.86,.018,6,64),gold);circle.position.z=.03;
      const signs=[
        {color:'#79b6ce',points:[[-.12,-.1],[0,.13],[.12,-.1],[-.12,-.1],[-.16,-.04]]},
        {color:'#ec9050',points:[[-.12,-.1],[0,.13],[.12,-.1],[-.12,-.1]]},
        {color:'#ae85c5',points:[[-.12,.11],[.12,.11],[-.12,-.11],[.12,-.11],[-.12,.11]]},
        {color:'#e4c176',points:[[-.12,.1],[.12,.1],[0,-.13],[-.12,.1],[-.03,.1],[.04,-.03]]},
        {color:'#92bf83',points:[[-.12,.1],[0,-.12],[.12,.1],[0,.03],[-.12,.1]]}
      ];
      signs.forEach((sign,i)=>{
        const a=Math.PI/2-i*Math.PI*2/5,x=Math.cos(a)*.74,y=Math.sin(a)*.74;
        const inset=mesh(new THREE.CylinderGeometry(.33,.33,.045,24),black);inset.rotation.x=Math.PI/2;inset.position.set(x,y,.055);
        const color=standard(sign.color,.3,.38,sign.color,.35);
        path(sign.points.map(([px,py])=>[x+px*2.15,y+py*2.15,.095]),.028,color);
      });
    }
  }else if(kind==='hunt'){
    const blood=standard('#a62f32',.6,.3,'#9b251e',.3),edge=standard('#ed8d70',.4,.32);
    // Three jagged, skeletal claw marks, kept legible as a small silhouette.
    for(let i=-1;i<=1;i++){
      const mark=new THREE.Group();mark.position.x=i*.44;mark.position.y=i===0?.04:0;mark.rotation.z=-i*.06;art.add(mark);
      plate([[-.16,.58],[-.2,.84],[-.02,.72],[.17,.83],[.16,.42],[.07,.2],[.045,-.68],[-.12,-.97],[-.09,.1],[-.19,.25]],.095,blood,mark);
      plate([[-.105,.48],[-.01,.44],[-.07,.34]],.015,black,mark,.11);
      plate([[.025,.44],[.12,.49],[.09,.34]],.015,black,mark,.11);
      path([[-.07,.17,.12],[-.035,-.37,.12],[-.09,-.77,.12]],.012,edge,mark);
    }
  }else{
    const card=new THREE.Group();card.rotation.set(0,.12,-.1);art.add(card);
    const parchment=standard('#cdbb8c',.06,.7),green=standard('#25473c',.16,.7),cloth=standard('#354b57',.2,.6),skin=standard('#bba38b',.05,.75);
    plate([[-.49,-.79],[.49,-.79],[.49,.79],[-.49,.79]],.06,gold,card);
    plate([[-.425,-.72],[.425,-.72],[.425,.72],[-.425,.72]],.018,parchment,card,.065);
    plate([[-.36,-.49],[.36,-.49],[.36,.5],[-.36,.5]],.018,green,card,.09);
    // White-haired swordsman, an original illustration modelled as raised layers.
    plate([[-.21,-.47],[.24,-.47],[.19,-.03],[.1,.09],[-.12,.09],[-.22,-.02]],.025,cloth,card,.12);
    const face=mesh(new THREE.SphereGeometry(.115,14,10),skin,card);face.position.set(0,.23,.145);face.scale.z=.35;
    plate([[-.12,.2],[-.13,.37],[-.04,.43],[.09,.39],[.14,.28],[.08,.32],[-.02,.33],[-.08,.22]],.025,light,card,.18);
    path([[-.18,-.34,.19],[.24,.39,.19]],.018,silver,card);
    path([[-.15,-.13,.21],[.02,-.24,.21]],.018,gold,card);
    for(const [x,y]of [[-.32,.6],[.32,-.61]]){
      path([[x-.035,y-.055,.12],[x+.035,y+.055,.12]],.012,dark,card);
      path([[x-.035,y+.055,.12],[x+.035,y-.055,.12]],.012,dark,card);
    }
    path([[-.19,-.61,.12],[0,-.65,.12],[.19,-.61,.12]],.015,gold,card);
    const crest=mesh(new THREE.OctahedronGeometry(.055,0),gold,card);crest.position.set(0,.6,.12);crest.scale.z=.25;
  }
  return true;
}
