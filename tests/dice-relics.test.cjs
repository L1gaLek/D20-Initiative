const {test}=require('node:test'),assert=require('node:assert/strict');
test('all eight solid relics remain inside every supported die including the shallow D4',async()=>{
  const THREE=await import('../vendor/three/three.module.mjs'),{polyhedron}=await import('../client/dice-table/model.mjs'),{createDiceRelic}=await import('../client/dice-table/relics.mjs');
  for(const kind of ['eye','ring','arkenstone','tree','wolf','wolf-signs','hunt','gwent'])for(const sides of [4,6,8,10,12,20]){
    const shape=polyhedron(sides),radius=.35*Math.min(...shape.faces.map(f=>new THREE.Vector3(...f.center).dot(new THREE.Vector3(...f.normal)))),core=createDiceRelic(kind,radius);core.updateMatrixWorld(true);
    const p=new THREE.Vector3(),bounds=new THREE.Box3().setFromObject(core);assert.ok(bounds.getSize(p).z>radius*.02,kind+' must have real depth');let vertices=0;
    core.traverse(node=>{const a=node.geometry?.attributes.position;if(!a)return;vertices+=a.count;for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(node.matrixWorld);assert.ok(p.length()<=radius+1e-6,`${kind}/d${sides}: inclusion crosses the shell`);}});
    assert.ok(vertices>100);
  }
});
test('coin reliefs use the face area and stay inside its thin cylinder',async()=>{
  const THREE=await import('../vendor/three/three.module.mjs'),{createFlatDiceRelic}=await import('../client/dice-table/relics.mjs');
  for(const kind of ['eye','ring','arkenstone','tree','wolf','wolf-signs','hunt','gwent']){
    const root=createFlatDiceRelic(kind,.94,.12);root.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(root),size=bounds.getSize(new THREE.Vector3()),p=new THREE.Vector3();
    assert.ok(Math.max(size.x,size.z)>.94,'a coin emblem must not shrink to coin thickness: '+kind);assert.equal(root.userData.flat,true);
    root.traverse(n=>{const a=n.geometry?.attributes.position;if(!a)return;for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(n.matrixWorld);assert.ok(Math.hypot(p.x,p.z)<=.94&&Math.abs(p.y)<=.12,kind+' crosses coin');}});
  }
});
