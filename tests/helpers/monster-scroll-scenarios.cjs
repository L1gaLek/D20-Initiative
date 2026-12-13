const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async({pages,screenshotDir})=>{
  const [gm,,,,viewer]=pages,root=gm.locator('#sheet-content');
  const open=async(page,id)=>{await page.evaluate(id=>{InfoModal.close();InfoModal.open(players.find(p=>p.id===id));},id);await page.locator('#sheet-content>.monster-sheet').waitFor();};
  const bottomVisible=async()=>{
    await root.evaluate(el=>el.scrollTop=el.scrollHeight);
    await gm.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    return root.evaluate(el=>{const frame=el.getBoundingClientRect(),end=el.querySelector('.monster-main').lastElementChild.getBoundingClientRect();return end.bottom<=frame.bottom+1&&end.bottom>frame.top;});
  };
  for(const [width,height]of [[1440,900],[1280,720],[768,700],[390,844]]){
    await gm.setViewportSize({width,height});await open(gm,'monster-1');
    assert.match(await root.evaluate(el=>getComputedStyle(el).overflowY),/auto|scroll/,'monster must have a vertical scrollbar');
    await root.hover();await gm.mouse.wheel(0,1800);await gm.waitForFunction(()=>document.getElementById('sheet-content').scrollTop>0);
    assert.ok(await bottomVisible(),'last monster field is reachable at '+width);
    const before=await root.evaluate(el=>el.scrollTop);
    await gm.evaluate(()=>MonsterSheetModal.render(openedSheetPlayer,{canEdit:true,force:true}));
    assert.ok(Math.abs(await root.evaluate(el=>el.scrollTop)-before)<=1,'render preserves whole-sheet scroll at '+width);
    for(const tab of ['monster-main','monster-extra','monster-combat','monster-manual','monster-token']){
      await gm.locator(`[data-monster-tab="${tab}"]`).click();assert.ok(await bottomVisible(),tab+' bottom is reachable at '+width);
    }
    if(screenshotDir){fs.mkdirSync(screenshotDir,{recursive:true});await gm.screenshot({path:path.join(screenshotDir,'monster-scroll-'+width+'.png')});}
  }
  await viewer.setViewportSize({width:1280,height:720});await open(viewer,'monster-1');
  assert.match(await viewer.locator('#sheet-content').evaluate(el=>getComputedStyle(el).overflowY),/auto|scroll/);
  await gm.evaluate(()=>{InfoModal.close();const p=players.find(p=>p.id==='monster-1');p.isAlly=true;p.isEnemy=false;InfoModal.open(p);});
  await gm.locator('#sheet-content>.monster-sheet').waitFor();assert.ok(await bottomVisible(),'non-base ally sheet also scrolls');
  await gm.setViewportSize({width:1440,height:900});await gm.evaluate(()=>{InfoModal.close();InfoModal.open(players.find(p=>p.id==='player-1'));});
  await gm.locator('.sheet-layout').waitFor();assert.equal(await root.evaluate(el=>getComputedStyle(el).overflowY),'hidden');
  await gm.locator('.sheet-tab[data-tab=wildshape]').click();await gm.locator('[data-wildshape-monster-root]>.monster-sheet').waitFor();
  assert.equal(await root.evaluate(el=>getComputedStyle(el).overflowY),'hidden','embedded monster keeps the base sheet scroll container');
  assert.match(await gm.locator('#sheet-content>#sheet-main,#sheet-content>.sheet-layout>.sheet-main').evaluate(el=>getComputedStyle(el).overflowY),/auto|scroll/);
  console.log('PASS monster scroll: mouse wheel and all five tab bottoms, viewport sizes 390–1440, preserved position on render, ally/viewer and base/wildshape isolation');
};
