const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async function({pages,requests,characterHarness:store,screenshotDir}){
  const owner=pages[1];
  const picture=async name=>{if(screenshotDir){fs.mkdirSync(screenshotDir,{recursive:true});await owner.screenshot({path:path.join(screenshotDir,name+'.png')});}};
  await owner.evaluate(()=>{currentRoomId=null;document.getElementById('tavern-container').style.display='';window.openTavern();});
  await owner.locator('#tavern-personal-settings').click();await owner.locator('.personal-settings__generate').click();
  const dialog=owner.locator('.character-workshop'),field=name=>dialog.locator(`[name="${name}"]`),step=at=>dialog.locator(`[data-advance-level="${at}"]`),pick=(at,key)=>step(at).locator(`[data-advance-field="${key}"]`);
  await dialog.waitFor();await field('race').selectOption('Человек');await field('gender').selectOption('male');await field('classId').selectOption('barbarian');
  assert.equal(await field('subclassId').count(),0);await field('level').selectOption('2');assert.equal(await field('subclassId').count(),0);
  await field('level').selectOption('3');assert.equal(await field('subclassId').count(),1);assert.equal(await dialog.locator('[data-hero-generate]').isDisabled(),true);
  await field('subclassId').selectOption('totem');await field('subclass-spirit').selectOption('wolf');assert.equal(await field('subclass-aspect').count(),0);
  await field('level').selectOption('8');await field('subclass-aspect').selectOption('eagle');assert.equal(await step(4).count(),1);assert.equal(await step(8).count(),1);
  await pick(4,'mode').selectOption('feat');await pick(4,'feat').selectOption('tough');await pick(8,'first').selectOption('con');
  await field('name').fill('Аргат След Ветра');await dialog.locator('[data-hero-generate]').click();assert.equal(await dialog.locator('.hero-dossier__vitals strong').first().innerText(),'101');
  await pick(8,'mode').selectOption('feat');assert.equal(await pick(8,'feat').locator('option[value=tough]').evaluate(n=>n.disabled),true);await pick(8,'feat').selectOption('alert');
  await dialog.locator('[data-hero-generate]').click();assert.equal(await dialog.locator('.hero-dossier__vitals strong').first().innerText(),'93');assert.match(await dialog.locator('.hero-dossier__derived').innerText(),/Инициатива \+7/);
  await step(4).scrollIntoViewIfNeeded();await picture('progression-barbarian-desktop');
  await field('level').selectOption('3');assert.equal(await step(4).count(),0);assert.equal(await field('subclass-aspect').count(),0);
  await field('level').selectOption('8');assert.equal(await pick(4,'feat').inputValue(),'tough');assert.equal(await pick(8,'feat').inputValue(),'alert');
  await field('subclassId').selectOption('berserker');assert.equal(await pick(4,'feat').locator('option[value=war-caster]').evaluate(n=>n.disabled),true);
  // Each class keeps its own selections; fighter has its extra sixth-level ASI.
  await field('classId').selectOption('fighter');await field('level').selectOption('6');await field('subclassId').selectOption('champion');assert.equal(await step(6).count(),1);assert.equal(await step(8).count(),0);
  await field('level').selectOption('8');await pick(8,'first').selectOption('str');assert.equal(await dialog.locator('[data-hero-generate]').isDisabled(),true);assert.match(await dialog.locator('.hero-plan-error').innerText(),/превышать 20/);
  await pick(8,'first').selectOption('con');assert.equal(await dialog.locator('[data-hero-generate]').isDisabled(),false);
  await field('level').selectOption('10');await field('style').selectOption('archery');assert.notEqual(await field('style').inputValue(),await field('secondStyle').inputValue());
  await field('subclassId').selectOption('eldritch-knight');assert.equal(await field('secondStyle').count(),0);
  // Invalid metamagic remains visible and fixable rather than deleting its controls.
  await field('classId').selectOption('sorcerer');await field('level').selectOption('3');await field('subclassId').selectOption('wild');await field('subclass-meta2').selectOption('careful');
  assert.equal(await field('subclass-meta2').count(),1);assert.equal(await dialog.locator('[data-hero-generate]').isDisabled(),true);
  await field('subclass-meta2').selectOption('quickened');assert.equal(await dialog.locator('[data-hero-generate]').isDisabled(),false);
  await field('classId').selectOption('barbarian');await field('level').selectOption('8');await field('subclassId').selectOption('totem');
  await field('setting').fill('Серебряный Порт');await field('adaptation').selectOption('investigation');await field('alignment').selectOption('Законопослушный злой');
  await dialog.locator('[data-hero-generate]').click();assert.equal(await dialog.locator('.hero-dossier__vitals strong').first().innerText(),'93');
  await dialog.locator('[data-hero-save]').click();await owner.waitForFunction(()=>InfoModal.getEditorPlayer()?.name==='Аргат След Ветра');
  const saved=store.records.get(await owner.evaluate(()=>PersonalSettings.inspect().selected)),sheet=saved.state.data.parsed;
  assert.equal(sheet.info.classArchetype.value,'Путь тотемного воина');assert.equal(sheet.initiativeBonus.value,5);assert.deepEqual(sheet.generator.advancements.map(s=>s.feat),['tough','alert']);assert.equal(sheet.vitality['hp-max'].value,93);
  assert.match(sheet.personality.backstory.value,/Серебряный Порт/);assert.ok(sheet.notes.entries.some(x=>x.title==='Ролевая анкета'&&x.text.includes('Адаптация')));
  assert.equal(await owner.locator('[data-sheet-path="initiativeBonus.value"]').inputValue(),'5');
  assert.equal(await owner.evaluate(()=>getInitiativeModifier(InfoModal.getEditorPlayer())),7);
  await owner.locator('#sheet-close').click();
  // Observant affects passive senses, never the active skill bonus.
  await owner.locator('.personal-settings__generate').click();await field('race').selectOption('Человек');await field('classId').selectOption('wizard');await field('level').selectOption('4');await field('subclassId').selectOption('divination');await field('background').selectOption('sage');
  await pick(4,'mode').selectOption('feat');await pick(4,'feat').selectOption('observant');await pick(4,'ability').selectOption('int');await field('name').fill('Лиора Ясный След');
  await dialog.locator('[data-hero-generate]').click();await dialog.locator('[data-hero-save]').click();await owner.waitForFunction(()=>InfoModal.getEditorPlayer()?.name==='Лиора Ясный След');
  assert.equal(await owner.locator('.lss-passive-val[data-passive-val=perception]').innerText(),'16');assert.equal(await owner.locator('input[data-skill-key=perception]').inputValue(),'+1');
  await owner.locator('#sheet-close').click();
  for(const width of [390,320]){
    await owner.setViewportSize({width,height:844});await owner.locator('.personal-settings__generate').click();await field('race').selectOption('Человек');await field('classId').selectOption('barbarian');await field('level').selectOption('8');await field('subclassId').selectOption('totem');
    await pick(4,'mode').selectOption('feat');await pick(4,'feat').selectOption('resilient');await pick(4,'ability').selectOption('con');await pick(8,'first').selectOption('str');await pick(8,'second').selectOption('dex');
    await step(4).scrollIntoViewIfNeeded();assert.equal(await dialog.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);await picture('progression-choices-'+width);
    await dialog.locator('[data-hero-generate]').click();await dialog.locator('.hero-dossier').waitFor();await picture('progression-card-'+width);
    await owner.keyboard.press('Escape');await dialog.waitFor({state:'detached'});assert.equal(await owner.locator('.personal-settings').isVisible(),true);
  }
  assert.equal(requests.filter(r=>r.path==='/api/characters'&&r.method==='POST').length,2,'only the two approved cards were saved');
  console.log('PASS progression UI: class unlock levels, required archetypes, totems, ASI/feat replacement and caps, prerequisites, extra fighter ASI, no duplicate styles/metamagic, stable per-class choices, full saved effects, initiative, passive senses and mobile');
};
