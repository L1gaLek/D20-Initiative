const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const assets={equipment:require('../equipment_srd5_ru.json'),spells:require('../spells_srd_db.json')};
const load=()=>import('../client/character-generator/engine.mjs'),rules=()=>import('../client/character-generator/progression.mjs');
const hero=async o=>(await load()).generate({seed:'expanded-rules',race:'Человек',gender:'female',background:'sage',classId:'wizard',level:4,...o},assets);
test('expanded catalogues have 114 archetypes, 75 feats and 40 distinct backgrounds with real feature profiles',async()=>{
  const {subclasses,feats}=await rules(),{backgrounds}=await load();assert.equal(Object.values(subclasses).flat().length,114);assert.equal(feats.length,75);assert.equal(backgrounds.length,40);
  for(const list of [...Object.values(subclasses),feats,backgrounds])assert.equal(new Set(list.map(x=>x.id)).size,list.length);
  for(const b of backgrounds){assert.equal(b.skills.length,2);assert.ok(b.feature?.[1].length>30);assert.ok(b.source);}
});
test('all 75 feats generate a legal saved selection, including extra spells and half ability increases',async()=>{
  const {feats}=await rules();for(const f of feats){
    const classId=f.requiresArmor||f.requiresMartial||f.prereq?.str?'fighter':f.id==='inspiring-leader'?'bard':'wizard';
    const d=await hero({classId,race:f.races?.[0]||(f.requiresSmallOrDwarf?'Дварф':'Человек'),subrace:f.subraces?.[0],advancements:{4:{mode:'feat',feat:f.id}}});
    assert.equal(d.sheet.generator.advancements[0].feat,f.id,f.id);assert.ok(d.sheet.combat.abilitiesEntries.some(x=>x.title.includes(f.name)),f.id);
    if(f.magic)assert.ok(d.spells.length>0,f.id+' must grant actual spells');
  }
});
test('racial, spellcasting-feature and DM-only prerequisites are enforced instead of silently granting options',async()=>{
  for(const feat of ['elven-accuracy','drow-high-magic','squat-nimbleness','infernal-constitution'])await assert.rejects(()=>hero({advancements:{4:{mode:'feat',feat}}}),/Раса|Разновидность|Маленькая/);
  await assert.rejects(()=>hero({race:'Тифлинг',classId:'fighter',advancements:{4:{mode:'feat',feat:'eldritch-adept'}}}),/классовая особенность/);
  await assert.rejects(()=>hero({classId:'cleric',subclassId:'death'}),/злодеев/);
  await assert.rejects(()=>hero({classId:'paladin',subclassId:'oathbreaker',allowDMOptions:true,alignment:'Нейтральный добрый'}),/злое/);
  assert.equal((await hero({classId:'barbarian',subclassId:'battlerager',race:'random'})).race,'Дварф');
  for(let i=0;i<40;i++){const d=await hero({classId:'paladin',subclassId:'random',seed:'non-dm-'+i});assert.notEqual(d.sheet.generator.subclassId,'oathbreaker');}
});
test('magical feats choose different legal spells, preserve their casting ability and allow later War Caster',async()=>{
  const d=await hero({classId:'fighter',level:8,advancements:{4:{mode:'feat',feat:'fey-touched',ability:'cha',choices:{spell1:'charm-person'}},8:{mode:'feat',feat:'war-caster'}}});
  assert.ok(d.spells.some(s=>s.id==='misty-step'));assert.ok(d.spells.some(s=>s.id==='charm-person'));assert.equal(d.sheet.spellsInfo.base.code,'cha');assert.equal(d.sheet.combat.powersDefs.filter(x=>x.id.startsWith('feat-spell-')).length,2);
  await assert.rejects(()=>hero({advancements:{4:{mode:'feat',feat:'fey-touched',choices:{spell1:'fireball'}}}}),/Выберите/);
  await assert.rejects(()=>hero({advancements:{4:{mode:'feat',feat:'magic-initiate',choices:{spellClass:'Волшебник',cantrip1:'fire-bolt',cantrip2:'fire-bolt'}}}}),/разные заклинания/);
  const ritual=await hero({advancements:{4:{mode:'feat',feat:'ritual-caster',choices:{spellClass:'Волшебник'}}}});const picked=ritual.sheet.generator.advancements[0].choices;assert.notEqual(picked.ritual1,picked.ritual2);
  for(const id of [picked.ritual1,picked.ritual2])assert.match(assets.spells.spells.find(s=>s.id===id).school_ru,/ритуал/);
  const invocation=await hero({advancements:{4:{mode:'feat',feat:'eldritch-adept',choices:{invocation:'mask-many-faces',castingAbility:'wis'}}}});
  assert.match(invocation.sheet.text['spell-desc:srd://spell/disguise-self'].value,/Воззвание от черты\. Мудрость/);
});
test('Elemental Adept repeats only for a different element and class/feat maneuvers and metamagic cannot duplicate',async()=>{
  const d=await hero({level:8,advancements:{4:{mode:'feat',feat:'elemental-adept',choices:{element:'fire'}},8:{mode:'feat',feat:'elemental-adept',choices:{element:'cold'}}}});assert.equal(d.sheet.generator.advancements.length,2);
  await assert.rejects(()=>hero({level:8,advancements:{4:{mode:'feat',feat:'elemental-adept',choices:{element:'fire'}},8:{mode:'feat',feat:'elemental-adept',choices:{element:'fire'}}}}),/уже выбран/);
  const m=await hero({classId:'sorcerer',subclassId:'wild',advancements:{4:{mode:'feat',feat:'metamagic-adept'}}});assert.equal(m.sheet.combat.powersDefs.find(x=>x.id==='feat-metamagic').slotsMax,2);
  await assert.rejects(()=>hero({classId:'sorcerer',subclassId:'wild',advancements:{4:{mode:'feat',feat:'metamagic-adept',choices:{meta1:'careful',meta2:'distant'}}}}),/не известные/);
});
test('Skill Expert and Prodigy use trained skills; later class expertise chooses other skills',async()=>{
  const d=await hero({classId:'rogue',level:6,advancements:{4:{mode:'feat',feat:'skill-expert',ability:'dex',skills:['religion'],choices:{expertise:'religion'}}}});
  assert.equal(d.sheet.skills.religion.isProf,2);assert.equal(Object.values(d.sheet.skills).filter(x=>x.isProf===2).length,5);
  await assert.rejects(()=>hero({classId:'wizard',advancements:{4:{mode:'feat',feat:'skill-expert',skills:['athletics'],choices:{expertise:'animal handling'}}}}),/освоенный навык/);
});
test('new subclasses grant permanent initiative, proficiencies, speed and extra known spells without generic wizard discounts',async()=>{
  const swash=await hero({classId:'rogue',level:3,subclassId:'swashbuckler'});assert.equal(swash.sheet.initiativeBonus.value,swash.sheet.stats.cha.modifier);
  const watch=await hero({classId:'paladin',level:7,subclassId:'watchers'});assert.equal(watch.sheet.initiativeBonus.value,3);
  const gloom=await hero({classId:'ranger',level:7,subclassId:'gloom'});assert.equal(gloom.sheet.initiativeBonus.value,gloom.sheet.stats.wis.modifier);assert.equal(gloom.sheet.saves.wis.isProf,true);assert.ok(gloom.spells.some(s=>s.id==='rope-trick'));
  const blades=await hero({subclassId:'bladesinging'});assert.ok(!blades.sheet.combat.abilitiesEntries.some(x=>x.title==='Мастерство школы'));
  const fey=await hero({classId:'ranger',level:3,subclassId:'fey-wanderer'});assert.equal(fey.sheet.stats.cha.checkBonus,Math.max(1,fey.sheet.stats.wis.modifier));assert.equal(fey.sheet.skills.persuasion.bonus,Math.max(1,fey.sheet.stats.wis.modifier));
  const divine=await hero({classId:'sorcerer',subclassId:'divine-soul',level:1,subclassChoices:{affinity:'neutral'}});assert.ok(divine.spells.some(s=>s.id==='cure-wounds'));
  const clock=await hero({classId:'sorcerer',subclassId:'clockwork',level:3});assert.ok(clock.spells.some(s=>s.id==='aid'));assert.ok(clock.spells.some(s=>s.id==='alarm'));
});
test('duplicate spell database entries never reduce granted cantrip counts or mutate the database',async()=>{
  const before=JSON.stringify(assets.spells);for(let i=0;i<25;i++){const d=await hero({classId:'warlock',level:3,seed:'tome-'+i,subclassChoices:{pact:'tome'}});assert.equal(d.spells.filter(s=>s.level===0).length,5);}
  assert.equal(JSON.stringify(assets.spells),before);
});
test('new armor feats survive character-sheet AC recalculation and background stories never fall back to the outlander origin',async()=>{
  const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../char_sheet/sheet-utils.js'),'utf8'),c);
  for(const o of [{race:'Драконорожденный',advancements:{4:{mode:'feat',feat:'dragon-hide'}}},{classId:'cleric',subclassId:'forge',level:6},{classId:'ranger',advancements:{4:{mode:'feat',feat:'medium-armor-master'}}}]){const d=await hero(o),ac=d.sheet.vitality.ac.value;c.window.__equipAc.applyAutoAcToSheet(d.sheet);c.window.__equipAc.applyAutoAcToSheet(d.sheet);assert.equal(d.sheet.vitality.ac.value,ac);}
  const {backgrounds}=await load();for(const b of backgrounds){const d=await hero({background:b.id});assert.equal(d.sheet.generator.backgroundId,b.id);if(b.origins)assert.ok(b.origins.some(s=>d.story.backstory.includes(s)),b.id);assert.ok(d.sheet.combat.abilitiesEntries.some(x=>x.title==='Предыстория · '+b.feature[0]));}
});
