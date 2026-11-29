const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const assets={equipment:require('../equipment_srd5_ru.json'),spells:require('../spells_srd_db.json')};
const load=()=>import('../client/character-generator/engine.mjs');
test('every sheet race, both genders, all classes and level boundaries produce complete compatible sheets',async()=>{
  const e=await load(),ui=fs.readFileSync(path.join(root,'char_sheet/sheet-modal-render.js'),'utf8');
  const offered=JSON.parse(ui.match(/const SHEET_RACES = (\[[\s\S]*?\]);/)[1]);
  assert.deepEqual(e.races.map(r=>r.name).sort(),offered.sort());
  const acContext={window:{}};vm.createContext(acContext);vm.runInContext(fs.readFileSync(path.join(root,'char_sheet/sheet-utils.js'),'utf8'),acContext);
  let count=0;
  for(const race of e.races)for(const c of e.classes)for(const gender of ['female','male'])for(const level of [1,5,20]){
    const d=e.generate({race:race.name,classId:c.id,gender,level,seed:[race.name,c.id,gender,level].join('-')},assets),s=d.sheet;
    assert.equal(s.info.race.value,race.name);assert.equal(s.info.charClass.value,c.name);assert.equal(s.notes.details.gender.value,gender);
    assert.equal(s.vitality['hit-die-sides'].value,c.die);assert.equal(s.vitality['hit-dice-total'].value,level);
    assert.equal(s.vitality['hp-max'].value,s.vitality['hp-current'].value);assert.ok(s.vitality['hp-max'].value>0);
    assert.equal(s.proficiency,level===20?6:level===5?3:2);assert.equal(Object.keys(s.skills).length,18);
    for(const stat of Object.values(s.stats)){assert.ok(stat.score>=3&&stat.score<=(c.id==='barbarian'&&level===20?24:20));assert.equal(stat.modifier,e.mod(stat.score));}
    assert.ok(s.weaponsList.length);assert.ok(s.personality.backstory.value.length>100);assert.ok(d.review.length);
    assert.equal(d.review.filter(x=>x.startsWith('Подберите в инвентаре')).length,0);
    assert.equal(d.review.filter(x=>x.startsWith('Дополните заклинание')).length,0);
    const before=s.vitality.ac.value;acContext.window.__equipAc.applyAutoAcToSheet(s);acContext.window.__equipAc.applyAutoAcToSheet(s);
    assert.equal(s.vitality.ac.value,before,`${race.name}/${c.id}/${level}: opening the sheet must not change AC`);
    assert.ok(JSON.stringify(s).length<250000,'saved sheet remains a reasonable payload');
    count++;
  }
  assert.equal(count,3384);
});
test('seed reproduces the whole card; sex never changes mechanical ability scores',async()=>{
  const {generate}=await load(),o={seed:'repeatable',race:'Человек',classId:'fighter',level:8,background:'sage',gender:'male',stats:'rolled',hp:'rolled'};
  assert.deepEqual(generate(o,assets),generate(o,assets));
  const male=generate(o,assets),female=generate({...o,gender:'female'},assets);
  assert.deepEqual(male.sheet.stats,female.sheet.stats);assert.equal(male.sheet.vitality['hp-max'].value,female.sheet.vitality['hp-max'].value);
  assert.notEqual(generate({...o,seed:'other'},assets).seed,male.seed);
});
test('standard array, 27 point buy, racial bonuses and class ASIs stay separate',async()=>{
  const {generate}=await load();
  const base={race:'Человек',classId:'fighter',seed:'stat-math',bonuses:'classic'};
  const first=generate({...base,level:1},assets),four=generate({...base,level:4},assets),six=generate({...base,level:6},assets);
  assert.deepEqual(first.sheet.generator.abilityBase,[15,14,13,12,10,8]);
  assert.equal(first.sheet.stats.str.score,16);assert.equal(four.sheet.stats.str.score,18);assert.equal(six.sheet.stats.str.score,20);
  for(let i=0;i<30;i++){
    const d=generate({...base,seed:'point'+i,stats:'pointbuy'},assets);
    const costs={8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};
    assert.equal(d.sheet.generator.abilityBase.reduce((n,value)=>n+costs[value],0),27);
  }
  const elf=generate({seed:'elf',race:'Эльф',subrace:'Высший эльф',classId:'wizard',level:1},assets);
  assert.equal(elf.sheet.stats.int.score,16);assert.equal(elf.sheet.stats.dex.score,15);assert.equal(elf.subrace,'Высший эльф');
});
test('hit points include Constitution retroactively, hill dwarf and draconic resilience',async()=>{
  const {generate,mod}=await load();
  for(const [race,subrace,c,extra] of [['Дварф','Холмовой дварф','fighter',1],['Человек',undefined,'sorcerer',1],['Человек',undefined,'barbarian',0]]){
    const d=generate({race,subrace,classId:c,level:20,seed:'hp'},assets),s=d.sheet;
    assert.equal(s.vitality['hp-max'].value,s.generator.hitRolls.reduce((n,roll)=>n+Math.max(1,roll+mod(s.stats.con.score)),0)+20*extra);
  }
});
test('overlapping training has a replacement and innate cantrips enter the sheet without spell slots',async()=>{
  const {generate}=await load();
  const orc=generate({race:'Полуорк',classId:'fighter',background:'soldier',seed:'overlap'},assets);
  assert.equal(Object.values(orc.sheet.skills).filter(s=>s.isProf).length,5);
  const tiefling=generate({race:'Тифлинг',classId:'fighter',seed:'innate'},assets);
  assert.ok(tiefling.spells.some(s=>s.id==='thaumaturgy'));assert.equal(tiefling.sheet.spellsInfo.base.code,'cha');assert.deepEqual(tiefling.sheet.spells,{});
  const forest=generate({race:'Гном',subrace:'Лесной гном',classId:'fighter',seed:'forest'},assets);assert.ok(forest.spells.some(s=>s.id==='minor-illusion'));
});
test('spell slots, cantrips, half casters, spellbooks and pact arcanum remain distinct',async()=>{
  const {generate}=await load(),hero=(classId,level)=>generate({race:'Человек',classId,level,seed:'magic'},assets);
  assert.equal(hero('paladin',1).spells.length,0);assert.equal(hero('ranger',1).spells.length,0);
  assert.equal(hero('paladin',2).sheet.spells['slots-1'].value,2);
  assert.equal(hero('paladin',3).sheet.spells['slots-1'].value,3);
  assert.equal(hero('ranger',5).sheet.spells['slots-2'].value,2);
  assert.equal(hero('paladin',19).sheet.spells['slots-5'].value,2);
  const wizard=hero('wizard',5);assert.equal(wizard.sheet.spells['slots-3'].value,2);assert.equal(wizard.spells.filter(s=>s.level===0).length,4);
  const book=hero('wizard',1);assert.match(book.spellNote.join(' '),/Книга:/);assert.ok(book.spells.filter(s=>s.level>0).length<6);
  for(const c of ['bard','sorcerer','wizard'])for(const s of hero(c,7).spells){assert.ok(s.level<=4);assert.ok(assets.spells.spells.find(x=>x.id===s.id).classes.includes(hero(c,7).className));}
  assert.ok(hero('druid',7).spells.some(s=>s.id==='divination'),'forest circle spells can belong to another class');
  assert.ok(hero('cleric',1).spells.some(s=>s.id==='bless'));assert.ok(hero('paladin',3).spells.some(s=>s.id==='sanctuary'));
  const warlock=hero('warlock',20);assert.equal(warlock.sheet.spells['slots-5'].value,4);assert.equal(warlock.sheet.spells['slots-6'],undefined);
  assert.deepEqual(warlock.spells.filter(s=>s.level>5).map(s=>s.level),[6,7,8,9]);assert.ok(warlock.spellNote.some(x=>x.includes('без ячейки')));
});
test('inventory instances link combat and appearance, ammo packs are not multiplied, no shared catalogue mutation',async()=>{
  const {generate}=await load(),before=JSON.stringify(assets.equipment),d=generate({race:'Человек',classId:'fighter',seed:'equipment'},assets),s=d.sheet;
  for(const w of s.weaponsList)assert.ok(s.inventory.weapons.some(i=>i.id===w.invId));
  assert.ok(s.inventory.weapons.some(i=>i.id===s.appearance.slots.right));assert.ok(s.inventory.armor.some(i=>i.id===s.appearance.slots.armor));
  assert.equal(s.inventory.adventuring_gear.find(i=>i.name_en==='Crossbow bolts (20)').qty,1);
  assert.equal(JSON.stringify(assets.equipment),before);
  const tortle=generate({race:'Тортл',classId:'fighter',seed:'shell'},assets);assert.equal(tortle.sheet.appearance.slots.armor,'');assert.equal(tortle.sheet.vitality.ac.value,19);
});
test('invalid parameters are rejected and missing reference data never yields a half-filled character',async()=>{
  const {generate}=await load();
  for(const bad of [{race:'Missing'},{classId:'__proto__'},{gender:'missing'},{level:0},{level:21},{level:1.5},{alignment:'missing'},{stats:'missing'}])assert.throws(()=>generate(bad,assets));
  assert.throws(()=>generate({classId:'fighter'},{}),/снаряжения/);assert.throws(()=>generate({classId:'wizard'},{equipment:assets.equipment}),/заклинаний/);
});
