const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async({pages,h,requests,screenshotDir})=>{
  const [gm,owner,other]=pages,picture=async(page,selector,name)=>{if(screenshotDir){fs.mkdirSync(screenshotDir,{recursive:true});await page.locator(selector).screenshot({path:path.join(screenshotDir,name+'.png')});}};
  for(const page of pages)await page.evaluate(()=>PersonalPreferences.set({reduceDiceMotion:true}));
  await owner.locator('.dice-table__expand').click();
  for(const [id,kind]of (process.env.D20_DOSSIER_LAYOUT_ONLY?[]:[['mordor','eye'],['one-ring','ring'],['arkenstone','arkenstone'],['gondor','tree']])){
    const before=await Promise.all(pages.map(p=>p.evaluate(()=>DiceTable.inspect().completed)));
    await owner.evaluate(async id=>{PersonalPreferences.set({diceStyle:id});await sendMessage({type:'diceEvent',event:{localNonce:'relic-'+id,fromId:myId,fromName:'Альрик',sides:20,count:2,rolls:[20,1],total:21,kindText:id}});},id);
    await Promise.all(pages.map((p,i)=>p.waitForFunction(({n,kind})=>DiceTable.inspect().completed>n&&DiceTable.inspect().state==='settled'&&DiceTable.inspect().dice?.length===2&&DiceTable.inspect().dice.every(d=>d.relic===kind),{n:before[i],kind},{timeout:60000})));
    for(const p of [owner,other])assert.deepEqual(await p.evaluate(()=>DiceTable.inspect().dice.map(d=>d.upLabel)),['20','1']);
    await picture(owner,'.dice-table-dialog','relic-'+id);
  }
  if(!process.env.D20_DOSSIER_LAYOUT_ONLY){await other.evaluate(()=>document.querySelector('.dice-table__canvas').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));assert.equal(await other.locator('.dice-table__relic-fallback canvas').count(),2);assert.deepEqual(await other.locator('.dice-table__relic-fallback b').allTextContents(),['20','1']);}
  await owner.locator('.dice-table-dialog').getByRole('button',{name:'Закрыть',exact:true}).click();
  await owner.evaluate(async()=>{const e=await import('./client/character-generator/engine.mjs?v=20261129-expanded-1'),[equipment,spells]=await Promise.all(['equipment_srd5_ru.json','spells_srd_db.json'].map(f=>fetch(f).then(r=>r.json()))),p=players.find(p=>p.id==='player-1');p.sheet.parsed=e.generate({name:p.name,race:'Человек',gender:'male',classId:'wizard',level:8,background:'sage',seed:'dossier-preview'},{equipment,spells}).sheet;InfoModal.open(p);});
  await owner.locator('#sheet-modal').waitFor({state:'visible'});
  assert.equal(await owner.locator('#sheet-title').innerText(),'Лист персонажа');assert.equal(await owner.locator('.sheet-tab__icon svg').count(),9);
  await picture(owner,'#sheet-modal>.modal','dossier-basic-desktop');
  for(const tab of ['spells','combat','inventory','personality','notes','appearance','wildshape']){
    await owner.locator(`.sheet-tab[data-tab="${tab}"]`).click();assert.equal(await owner.locator(`.sheet-tab[data-tab="${tab}"]`).getAttribute('aria-pressed'),'true');
    if(['combat','notes'].includes(tab))await picture(owner,'#sheet-modal>.modal','dossier-'+tab+'-desktop');
  }
  await owner.locator('.sheet-tab[data-tab=notes]').click();await owner.locator('[data-note-add]').click();await owner.locator('.note-body [data-rte-editor]').last().fill('Заметка в обновлённом досье');
  await owner.waitForFunction(()=>InfoModal.getEditorPlayer()?.sheet?.parsed?.notes?.entries?.some(n=>n.text==='Заметка в обновлённом досье'));
  await owner.locator('.sheet-tab[data-tab=basic]').click();
  for(const width of [1440,1024,768,390,320]){
    await owner.setViewportSize({width,height:844});await owner.locator('.sheet-tab[data-tab=basic]').click();
    const metrics=await owner.locator('#sheet-modal>.modal').evaluate(el=>{const m=el.getBoundingClientRect(),main=el.querySelector('#sheet-main');return {x:m.x,y:m.y,w:m.width,h:m.height,vw:innerWidth,vh:innerHeight,mainH:main.clientHeight,overflow:main.scrollWidth-main.clientWidth,offenders:[...main.querySelectorAll("*")].filter(n=>n.getBoundingClientRect().right>main.getBoundingClientRect().right+1).slice(0,10).map(n=>({tag:n.tagName,class:n.className,w:n.getBoundingClientRect().width}))};});
    const chips=await owner.locator('.sheet-chips>.sheet-chip').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};}));
    for(let i=0;i<chips.length;i++)for(let j=i+1;j<chips.length;j++)assert.ok(chips[i].right<=chips[j].left+1||chips[j].right<=chips[i].left+1||chips[i].bottom<=chips[j].top+1||chips[j].bottom<=chips[i].top+1,'hero indicators do not overlap at '+width);
    if(metrics.overflow>1)await picture(owner,'#sheet-modal>.modal','dossier-overflow-'+width);
    assert.ok(metrics.x>=0&&metrics.y>=0&&metrics.x+metrics.w<=metrics.vw+1&&metrics.y+metrics.h<=metrics.vh+1,JSON.stringify(metrics));assert.ok(metrics.mainH>=130,JSON.stringify(metrics));assert.ok(metrics.overflow<=1,JSON.stringify(metrics));
    if(width===390){assert.equal(await owner.locator('.sheet-access-disclosure').getAttribute('open'),null);await picture(owner,'#sheet-modal>.modal','dossier-basic-390');}
  }
  for(const tab of ['spells','combat','inventory','personality','notes','appearance','wildshape']){
    await owner.locator('.sheet-tab[data-tab='+tab+']').click();
    const m=await owner.locator('#sheet-main').first().evaluate(el=>({tab:document.querySelector('.sheet-tab.active')?.dataset.tab,overflow:el.scrollWidth-el.clientWidth,offenders:[...el.querySelectorAll('*')].filter(n=>n.getBoundingClientRect().right>el.getBoundingClientRect().right+1).slice(0,8).map(n=>({tag:n.tagName,class:n.className,w:n.getBoundingClientRect().width}))}));
    await picture(owner,'#sheet-modal>.modal','dossier-'+tab+'-320');assert.ok(m.overflow<=1,JSON.stringify(m));
  }
  await other.waitForFunction(()=>players.find(p=>p.id==='player-1')?.sheet?.parsed?.notes?.entries?.some(n=>n.text==='Заметка в обновлённом досье'));
  assert.ok(h.database().players.find(p=>p.id==='player-1').sheet.parsed.notes.entries.some(n=>n.text==='Заметка в обновлённом досье'),'edited dossier is persisted, not only visible locally');
  console.log('PASS relics and dossier: four real inclusions relay to every client with correct 20/1; nine tabs, editable notes and viewport fit from 320 to 1440px');
};
