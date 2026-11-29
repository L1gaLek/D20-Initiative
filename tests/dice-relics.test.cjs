const {test}=require('node:test'),assert=require('node:assert/strict');
test('all four solid relics remain inside every supported die including the shallow D4',async()=>{
  const THREE=await import('../vendor/three/three.module.mjs'),{polyhedron}=await import('../client/dice-table/model.mjs'),{createDiceRelic}=await import('../client/dice-table/relics.mjs');
  for(const kind of ['eye','ring','arkenstone','tree'])for(const sides of [4,6,8,10,12,20]){
    const shape=polyhedron(sides),radius=.35*Math.min(...shape.faces.map(f=>new THREE.Vector3(...f.center).dot(new THREE.Vector3(...f.normal)))),core=createDiceRelic(kind,radius);core.updateMatrixWorld(true);
    const p=new THREE.Vector3(),bounds=new THREE.Box3().setFromObject(core);assert.ok(bounds.getSize(p).z>radius*.02,kind+' must have real depth');let vertices=0;
    core.traverse(node=>{const a=node.geometry?.attributes.position;if(!a)return;vertices+=a.count;for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(node.matrixWorld);assert.ok(p.length()<=radius+1e-6,`${kind}/d${sides}: inclusion crosses the shell`);}});
    assert.ok(vertices>100);
  }
});
