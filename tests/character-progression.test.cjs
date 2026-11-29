const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {functions}=require('./helpers/room-harness.cjs');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const assets={equipment:require('../equipment_srd5_ru.json'),spells:require('../spells_srd_db.json')};
const load=()=>import('../client/character-generator/engine.mjs');
const defaultOptions={seed:'progression-rules',race:'Человек',gender:'female',background:'sage'};
const hero=async(options={})=>(await load()).generate({...defaultOptions,...options},assets);
test('all 114 published archetypes open at their class level and never leak the fixed template',async()=>{
  const {classes}=await load(),{subclasses}=await import('../client/character-generator/subclasses.mjs');let count=0;
  for(const c of classes)for(const s of subclasses[c.id]){
    if(c.subclassAt>1){assert.equal((await hero({classId:c.id,level:c.subclassAt-1})).sheet.info.classArchetype.value,'');await assert.rejects(()=>hero({classId:c.id,subclassId:s.id,level:c.subclassAt-1}),/открывается/);}
    for(const level of [c.subclassAt,20]){
      const d=await hero({classId:c.id,subclassId:s.id,level,allowDMOptions:true,alignment:'Законопослушный злой',race:s.races?.[0]||'Человек'});assert.equal(d.sheet.info.classArchetype.value,s.name);assert.equal(d.sheet.generator.subclassId,s.id);
      const titles=d.sheet.combat.abilitiesEntries.map(x=>x.title);assert.ok(s.rows.filter(([at])=>at<=level).every(([,title])=>titles.includes(title)));
      assert.ok(d.sheet.vitality['hp-max'].value>0);assert.ok(d.review.every(x=>!x.includes('недостаточно заклинаний')));
    }count++;
  }
  assert.equal(count,114);
  const totem=await hero({classId:'barbarian',subclassId:'totem',level:3});assert.ok(!totem.sheet.combat.abilitiesEntries.some(x=>x.title==='Бешенство'));
  const moon=await hero({classId:'druid',subclassId:'moon',level:7});assert.ok(!moon.sheet.combat.abilitiesEntries.some(x=>x.title==='Естественное восстановление'));
  const old=await hero({classId:'warlock',subclassId:'great-old-one',level:6});assert.ok(!old.sheet.combat.abilitiesEntries.some(x=>x.title==='Благословение тёмного'));
});
test('archetype choices preserve distinct metamagic, totems, domains, terrain and pact boons',async()=>{
  const t=await hero({classId:'barbarian',subclassId:'totem',level:14,subclassChoices:{spirit:'wolf',aspect:'eagle',attunement:'bear'}});
  assert.deepEqual(t.sheet.generator.subclassChoices,{spirit:'wolf',aspect:'eagle',attunement:'bear'});
  assert.ok(t.sheet.combat.abilitiesEntries.some(x=>x.title==='Тотемный дух: Волк'));
  await assert.rejects(()=>hero({classId:'sorcerer',level:3,subclassChoices:{meta1:'careful',meta2:'careful'}}),/разные/);
  await assert.rejects(()=>hero({classId:'cleric',subclassId:'knowledge',level:1,subclassChoices:{knowledge1:'history',knowledge2:'history'}}),/разных/);
  const forest=await hero({classId:'druid',subclassId:'land',level:3,subclassChoices:{terrain:'arctic'}});assert.ok(forest.spells.some(s=>s.id==='hold-person'));assert.ok(forest.spells.some(s=>s.id==='spike-growth'));
  const tome=await hero({classId:'warlock',level:3,subclassChoices:{pact:'tome'}});assert.equal(tome.spells.filter(s=>s.level===0).length,5);assert.ok(!tome.spells.some(s=>s.id==='find-familiar'));
  const blade=await hero({classId:'warlock',level:3,subclassChoices:{pact:'blade'}});assert.equal(blade.spells.filter(s=>s.level===0).length,2);
  const battle=await hero({classId:'fighter',subclassId:'battle-master',level:15});assert.equal(Object.keys(battle.sheet.generator.subclassChoices).filter(k=>k.startsWith('maneuver')).length,9);assert.equal(battle.sheet.combat.powersDefs.find(p=>p.id==='battle-superiority').slotsMax,6);
  await assert.rejects(()=>hero({classId:'fighter',subclassId:'battle-master',level:3,subclassChoices:{maneuver1:'parry',maneuver2:'parry'}}),/разные приёмы/);
  await assert.rejects(()=>hero({classId:'monk',subclassId:'four-elements',level:3,subclassChoices:{discipline1:'winter'}}),/Неизвестный выбор/);
  await assert.rejects(()=>hero({classId:'monk',subclassId:'four-elements',level:6,subclassChoices:{discipline1:'thunder',discipline2:'thunder'}}),/разные стихийные/);
  await assert.rejects(()=>hero({classId:'monk',subclassId:'four-elements',level:4,advancements:{4:{mode:'feat',feat:'war-caster'}}}),/заклинание/);
  assert.ok((await hero({classId:'monk',subclassId:'four-elements',level:4,subclassChoices:{discipline1:'thunder'},advancements:{4:{mode:'feat',feat:'war-caster'}}})).sheet.generator.advancements.some(x=>x.feat==='war-caster'));
});
test('draconic bonuses and cleric armor apply only to the archetype that grants them',async()=>{
  const wild=await hero({classId:'sorcerer',subclassId:'wild',level:8}),dragon=await hero({classId:'sorcerer',subclassId:'draconic',level:8});
  assert.equal(dragon.sheet.vitality['hp-max'].value-wild.sheet.vitality['hp-max'].value,8);assert.equal(dragon.sheet.vitality.ac.value-wild.sheet.vitality.ac.value,3);
  const light=await hero({classId:'cleric',subclassId:'light',level:1}),life=await hero({classId:'cleric',subclassId:'life',level:1});
  assert.ok(light.sheet.inventory.armor.some(x=>x.name_en==='Scale mail'));assert.ok(life.sheet.inventory.armor.some(x=>x.name_en==='Chain mail'));
  assert.ok(!light.sheet.combat.abilitiesEntries.some(x=>x.title==='Поборник жизни'));
});
test('third casters use 2014 slots and legal wizard school learning, without granting champion or thief features',async()=>{
  for(const [classId,subclassId,schools] of [['fighter','eldritch-knight',['ограждение','воплощение']],['rogue','arcane-trickster',['очарование','иллюзия']]]){
    const d=await hero({classId,subclassId,level:3});assert.equal(d.sheet.spells['slots-1'].value,2);assert.equal(d.spells.filter(s=>s.level===1).length,3);
    assert.ok(d.spells.filter(s=>s.level===1).filter(s=>!schools.some(school=>assets.spells.spells.find(x=>x.id===s.id).school_ru.startsWith(school))).length<=1);
    assert.equal((await hero({classId,subclassId,level:4})).sheet.spells['slots-1'].value,3);
    assert.equal((await hero({classId,subclassId,level:7})).sheet.spells['slots-2'].value,2);
    assert.equal((await hero({classId,subclassId,level:19})).sheet.spells['slots-4'].value,1);
  }
  const rogue=await hero({classId:'rogue',subclassId:'arcane-trickster',level:3});assert.ok(rogue.spells.some(s=>s.id==='mage-hand'));assert.ok(!rogue.sheet.combat.abilitiesEntries.some(x=>x.title==='Быстрые руки'));
});
test('ASI schedules follow the class, offer +2 or +1/+1, and a feat replaces the entire ASI',async()=>{
  const fighter=await hero({classId:'fighter',level:6});assert.deepEqual(fighter.sheet.generator.advancements.map(x=>x.level),[4,6]);
  assert.deepEqual((await hero({classId:'rogue',level:10})).sheet.generator.advancements.map(x=>x.level),[4,8,10]);
  const split=await hero({classId:'fighter',level:4,advancements:{4:{mode:'asi',first:'str',second:'con'}}});assert.equal(split.sheet.stats.str.score,17);assert.equal(split.sheet.stats.con.score,16);
  const feat=await hero({classId:'fighter',level:4,advancements:{4:{mode:'feat',feat:'tough'}}});assert.equal(feat.sheet.stats.str.score,16);assert.equal(feat.sheet.vitality['hp-max'].value-fighter.sheet.generator.hitRolls.slice(0,4).reduce((n,x)=>n+x+2,0),8);
  await assert.rejects(()=>hero({classId:'fighter',level:5,advancements:{6:{mode:'feat',feat:'tough'}}}),/нет выбора/);
  await assert.rejects(()=>hero({classId:'fighter',level:8,advancements:{8:{mode:'asi',first:'str',second:'same'}}}),/превышать 20/);
});
test('feat prerequisites use the scores and proficiencies at that point, not later improvements',async()=>{
  await assert.rejects(()=>hero({classId:'fighter',level:8,advancements:{4:{mode:'feat',feat:'inspiring-leader'},8:{mode:'asi',first:'cha',second:'same'}}}),/Харизма/);
  const leader=await hero({classId:'fighter',level:8,advancements:{4:{mode:'asi',first:'cha',second:'same'},8:{mode:'feat',feat:'inspiring-leader'}}});assert.equal(leader.sheet.stats.cha.score,13);
  const actor=await hero({classId:'fighter',level:4,advancements:{4:{mode:'feat',feat:'actor'}}});assert.equal(actor.sheet.stats.cha.score,12,'2014 Actor has no Charisma prerequisite');
  await assert.rejects(()=>hero({classId:'wizard',level:4,advancements:{4:{mode:'feat',feat:'heavy-armor-master'}}}),/владение/);
  const armor=await hero({classId:'wizard',level:12,advancements:{4:{mode:'feat',feat:'lightly-armored',ability:'dex'},8:{mode:'feat',feat:'moderately-armored',ability:'dex'},12:{mode:'feat',feat:'heavily-armored'}}});assert.match(armor.sheet.text.profPlain.value,/тяжёлые/);
  await assert.rejects(()=>hero({classId:'fighter',level:4,advancements:{4:{mode:'feat',feat:'war-caster'}}}),/заклинание/);
  assert.ok((await hero({classId:'wizard',level:4,advancements:{4:{mode:'feat',feat:'war-caster'}}})).sheet.generator.advancements.some(s=>s.feat==='war-caster'));
  await assert.rejects(()=>hero({classId:'fighter',level:8,advancements:{4:{mode:'feat',feat:'tough'},8:{mode:'feat',feat:'tough'}}}),/уже выбрана/);
});
test('permanent feat effects update hit points, speed, saves, passive senses and languages once',async()=>{
  const a=await hero({classId:'wizard',level:8}),b=await hero({classId:'wizard',level:8,advancements:{4:{mode:'feat',feat:'resilient',ability:'con'},8:{mode:'feat',feat:'tough'}}});
  assert.equal(b.sheet.vitality['hp-max'].value-a.sheet.vitality['hp-max'].value,24);assert.equal(b.sheet.saves.con.isProf,true);
  const mobile=await hero({classId:'fighter',level:4,advancements:{4:{mode:'feat',feat:'mobile'}}});assert.equal(mobile.sheet.vitality.speed.value,40);
  const observer=await hero({classId:'wizard',level:4,advancements:{4:{mode:'feat',feat:'observant',ability:'int'}}});assert.equal(observer.sheet.passiveBonuses.perception,5);assert.equal(observer.sheet.skills.perception.bonus,0);
  const linguist=await hero({classId:'wizard',level:4,advancements:{4:{mode:'feat',feat:'linguist'}}});assert.equal(new Set(linguist.sheet.info.languagesLearned.map(x=>x.name)).size,linguist.sheet.info.languagesLearned.length);assert.equal(linguist.sheet.info.languagesLearned.length-(await hero({classId:'wizard',level:4})).sheet.info.languagesLearned.length,3);
  const skilled=await hero({classId:'fighter',level:4,advancements:{4:{mode:'feat',feat:'skilled'}}});assert.equal(Object.values(skilled.sheet.skills).filter(s=>s.isProf).length,7);
  const caster=await hero({classId:'wizard',level:4,advancements:{4:{mode:'feat',feat:'war-caster'}}});assert.equal(caster.sheet.stats.int.score,16,'2014 War Caster does not add +1');
});
test('changing progression or a name never rerolls base abilities or hit dice for the same seed',async()=>{
  const options={classId:'fighter',level:8,stats:'rolled',hp:'rolled'};
  const a=await hero(options),b=await hero({...options,name:'Новое имя',advancements:{4:{mode:'feat',feat:'tough'}}});
  assert.deepEqual(a.sheet.generator.abilityBase,b.sheet.generator.abilityBase);assert.deepEqual(a.sheet.generator.hitRolls,b.sheet.generator.hitRolls);
});
test('Alert bonus matches client and server initiative; Durable clamps each healing die separately',async()=>{
  const math=Object.create(Math);math.random=()=>.5;const ctx={Math:math};vm.createContext(ctx);
  vm.runInContext(functions(read('client/network/room-state-persistence.js'),['getDexMod','getInitiativeModifier'])+'\n'+functions(read('client/core-helpers-network.js'),['normalizeInitiativeMode','buildInitiativeRollForPlayer'])+'\n'+functions(read('backend/server.js'),['getDexModServer','rollInitiativeForPlayerServer']),ctx);
  const d=await hero({classId:'fighter',level:4,advancements:{4:{mode:'feat',feat:'alert'}}}),player={sheet:{parsed:d.sheet}};
  assert.equal(ctx.buildInitiativeRollForPlayer(player).total,ctx.rollInitiativeForPlayerServer(player));assert.equal(ctx.getInitiativeModifier(player),d.sheet.stats.dex.modifier+5);
  const healing={window:{}};vm.createContext(healing);vm.runInContext(read('char_sheet/sheet-utils.js'),healing);
  assert.equal(healing.getHitDiceHealingTotal([1,12],3,true),21);assert.equal(healing.getHitDiceHealingTotal([1,12],3,false),19);assert.equal(healing.getHitDiceHealingTotal([1,1],-2,true),4);
});
test('stories connect background, class, alignment, level and the chosen adventure setting',async()=>{
  const a=await hero({classId:'wizard',level:1,alignment:'Законопослушный злой',setting:'Янтарный Порт',adaptation:'investigation'}),b=await hero({classId:'wizard',level:20,alignment:'Законопослушный злой',setting:'Янтарный Порт',adaptation:'investigation'});
  assert.match(a.story.backstory,/Янтарный Порт/);assert.match(a.story.backstory,/покинула/);assert.match(b.story.backstory,/легенды/);assert.match(a.story.adaptation,/сведений/);
  for(const key of ['fear','habits','secret','appearance','alignmentDescription','adaptation','longGoal'])assert.ok(a.story[key].length>20);
  assert.ok(a.sheet.notes.entries.some(x=>x.title==='Ролевая анкета'&&x.text.includes(a.story.secret)));
  const variants=new Set();for(let i=0;i<30;i++)variants.add((await hero({classId:'wizard',seed:'story-'+i})).story.backstory);assert.equal(variants.size,30);
});
