const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async function({pages,requests,characterHarness:store,screenshotDir,h,broadcast}){
  const [gm,owner,other]=pages;
  const picture=async name=>{if(!screenshotDir)return;fs.mkdirSync(screenshotDir,{recursive:true});await owner.screenshot({path:path.join(screenshotDir,name+'.png')});};
  const createCount=()=>requests.filter(r=>r.path==='/api/characters'&&r.method==='POST').length;
  await owner.evaluate(()=>{currentRoomId=null;document.getElementById('tavern-container').style.display='';window.openTavern();});
  await owner.locator('#tavern-personal-settings').click();await owner.locator('.personal-settings__generate').click();
  const dialog=owner.locator('.character-workshop');await dialog.waitFor();
  await owner.locator('[data-hero-generate]').waitFor({state:'visible'});
  assert.equal(await dialog.locator('[name=race] option').count(),48);assert.equal(await dialog.locator('[name=classId] option').count(),13);
  await picture('hero-empty-desktop');
  await dialog.locator('[name=race]').selectOption('Эльф');await dialog.locator('[name=subrace]').selectOption('Высший эльф');
  await dialog.locator('[name=gender]').selectOption('female');await dialog.locator('[name=classId]').selectOption('wizard');await dialog.locator('[name=level]').selectOption('5');await dialog.locator('[name=background]').selectOption('sage');
  await dialog.locator('[name=subclassId]').selectOption('evocation');
  await dialog.locator('[name=name]').fill('<img src=x onerror=alert(1)>');
  await owner.locator('[data-hero-generate]').click();await dialog.locator('.hero-dossier').waitFor();
  assert.equal(await dialog.locator('.hero-dossier img').count(),0,'names are text, never executable markup');
  await dialog.locator('[name=name]').fill('Найрис Серебряная Ветвь');assert.equal(await owner.locator('[data-hero-save]').isDisabled(),true);
  await owner.locator('[data-hero-generate]').click();await dialog.locator('.hero-dossier h3').filter({hasText:'Найрис'}).waitFor();
  assert.equal(createCount(),0,'generating and regenerating do not save a character');
  await picture('hero-card-desktop');
  await owner.keyboard.press('Escape');assert.equal(await dialog.count(),0);assert.equal(await owner.locator('.personal-settings').isVisible(),true);assert.equal(createCount(),0);
  await owner.locator('.personal-settings__generate').click();await dialog.waitFor();
  await dialog.locator('[name=race]').selectOption('Человек');await dialog.locator('[name=gender]').selectOption('female');await dialog.locator('[name=classId]').selectOption('cleric');await dialog.locator('[name=level]').selectOption('5');await dialog.locator('[name=name]').fill('Найрис Серебряная Ветвь');
  await dialog.locator('[name=subclassId]').selectOption('life');
  await owner.locator('[data-hero-generate]').click();await dialog.locator('.hero-dossier').waitFor();
  const expectedHp=Number(await dialog.locator('.hero-dossier__vitals strong').first().innerText()),expectedAc=Number(await dialog.locator('.hero-dossier__vitals strong').nth(1).innerText());
  // A failed save keeps the reviewed card and can be retried without regenerating.
  let fail=true;await owner.route('**/api/characters',async route=>{
    if(route.request().method()!=='POST')return route.continue();
    if(fail){fail=false;return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({ok:false,error:'Fixture unavailable'})});}
    await route.fetch(); // Commit the real fixture record, then lose its response.
    return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({ok:false,error:'Lost save acknowledgement'})});
  });
  await owner.locator('[data-hero-save]').click();await owner.waitForFunction(()=>document.querySelector('.hero-workshop__status')?.textContent.includes('Не удалось сохранить'));
  assert.equal(await dialog.locator('.hero-dossier h3').innerText(),'Найрис Серебряная Ветвь');assert.equal(createCount(),0);
  await owner.locator('[data-hero-save]').evaluate(button=>{button.click();button.click();});
  await owner.waitForFunction(()=>InfoModal.getEditorPlayer()?.name==='Найрис Серебряная Ветвь');assert.equal(createCount(),1,'double activation creates one new saved character');
  const savedId=await owner.evaluate(()=>PersonalSettings.inspect().selected),saved=store.records.get(savedId),s=saved.state.data.parsed;
  assert.equal(saved.state.data.source,'d20-workshop');assert.equal(s.info.race.value,'Человек');assert.equal(s.info.charClass.value,'Жрец');assert.equal(s.info.level.value,5);assert.equal(s.notes.details.gender.value,'female');
  assert.equal(s.vitality['hp-max'].value,expectedHp);assert.equal(s.vitality.ac.value,expectedAc);assert.equal(s.vitality['hit-die-sides'].value,8);assert.ok(s.weaponsList.length);assert.ok(s.personality.backstory.value.length>100);
  assert.ok(Object.keys(s.text).some(k=>k.startsWith('spell-desc:')));assert.ok(s.combat.abilitiesEntries.length>5);
  assert.equal(await owner.locator('[data-sheet-path="name.value"]').inputValue(),'Найрис Серебряная Ветвь');
  const actual=await owner.evaluate(()=>InfoModal.getEditorPlayer().sheet.parsed);assert.equal(actual.vitality.ac.value,expectedAc);
  await owner.locator('.sheet-tab[data-tab="spells"]').click();await owner.locator('.spells-metrics-card').waitFor();await picture('hero-saved-spells');
  await owner.locator('.sheet-tab[data-tab="notes"]').click();await owner.locator('[data-note-add]').click();await owner.locator('.note-body [data-rte-editor]').last().fill('Заметка сгенерированного персонажа');
  await owner.waitForFunction(()=>document.querySelector('[data-personal-save-status]')?.textContent==='Все изменения сохранены');
  assert.ok(store.records.get(savedId).state.data.parsed.notes.entries.some(n=>n.text==='Заметка сгенерированного персонажа'));
  await owner.locator('#sheet-close').click();await owner.locator('[data-personal-close]').click();
  // The same generated sheet enters a room through the existing authenticated flow.
  await h.context.mutateRoomState(h.clients[0].ctx,state=>{state.players=state.players.filter(p=>p.ownerId!=='user-1');return state;});broadcast({type:'state',roomId:'test-room',state:h.database()});
  await owner.evaluate(()=>{currentRoomId='test-room';closeTavern();document.getElementById('main-container').style.display='flex';document.getElementById('game-container').style.display='block';});
  await owner.waitForFunction(()=>!players.some(p=>p.isBase&&p.ownerId===myId));
  await owner.locator('#room-personal-settings').click();await owner.locator('.personal-settings__character').filter({hasText:'Найрис'}).click();
  await owner.getByRole('button',{name:'Добавить в игру',exact:true}).click();await gm.waitForFunction(()=>players.some(p=>p.name==='Найрис Серебряная Ветвь'));
  assert.equal(h.database().players.find(p=>p.name==='Найрис Серебряная Ветвь').sheet.parsed.generator.classId,'cleric');
  await owner.locator('#sheet-close').click();await owner.locator('[data-personal-close]').click();
  for(const width of [390,320]){
    await owner.setViewportSize({width,height:844});await owner.locator('#room-personal-settings').click();await owner.locator('.personal-settings__generate').click();await dialog.waitFor();
    const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width+.1);
    await dialog.locator('[name=race]').selectOption('Табакси');await dialog.locator('[name=classId]').selectOption('rogue');await dialog.locator('[name=gender]').selectOption('male');
    await owner.locator('[data-hero-generate]').click();await dialog.locator('.hero-dossier').waitFor();await dialog.locator('.hero-dossier').scrollIntoViewIfNeeded();
    assert.equal(await dialog.evaluate(node=>node.scrollWidth>node.clientWidth+1),false);await picture('hero-card-'+width);
    await owner.keyboard.press('Tab');assert.equal(await dialog.evaluate(node=>node.contains(document.activeElement)),true);
    await owner.keyboard.press('Escape');assert.equal(await owner.locator('.personal-settings').isVisible(),true);await owner.keyboard.press('Escape');
  }
  assert.equal(store.list('user-2').length,1,'another player never receives a private library save');
  console.log('PASS generator: 47 races, draft-only preview, safe text, dirty controls, failed-save retry, one explicit save, full editable sheet, room import visible to peers and mobile keyboard dialog');
};
