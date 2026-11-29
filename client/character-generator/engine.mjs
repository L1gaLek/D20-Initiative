import {abilities,skills,races,classes,backgrounds,alignments,features} from './catalog.mjs?v=20261129-expanded-1';
import {resolveClass,applyAdvancements,archetypeTitles,styles,languages as languageOptions} from './progression.mjs?v=20261129-expanded-1';
import {generateStory} from './story.mjs?v=20261129-expanded-1';
import {createTraining} from './training.mjs?v=20261129-expanded-1';
import {uniqueSpells} from './feats-extra.mjs?v=20261129-expanded-1';
export {abilities,skills,races,classes,backgrounds,alignments};
export {generateStory};
export const getPlan=(options,strict=false,assets={})=>generate(options,{...assets,planOnly:true,strict});
export const mod = value => Math.floor((value-10)/2);
const clone = value => JSON.parse(JSON.stringify(value));
const field = value => ({value});
export function seededRandom(seed) {
  let state=2166136261;
  for (const char of String(seed)) state=Math.imul(state^char.charCodeAt(0),16777619);
  return () => {state+=0x6D2B79F5;let n=Math.imul(state^state>>>15,1|state);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296;};
}
const fullSlots = [[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
const known = {
  fighter:[0,0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13],
  rogue:[0,0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13],
  bard:[0,4,5,6,7,8,9,10,11,12,14,15,15,16,18,19,19,20,22,22,22],
  ranger:[0,0,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11],
  sorcerer:[0,2,3,4,5,6,7,8,9,10,11,12,12,13,13,14,14,15,15,15,15],
  warlock:[0,2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15]
};
const cantrips={bard:[2,4,3,10,4],cleric:[3,4,4,10,5],druid:[2,4,3,10,4],sorcerer:[4,4,5,10,6],warlock:[2,4,3,10,4],wizard:[3,4,4,10,5]};
export function spellSlots(cls,level){
  if(!cls.caster)return [];
  if(cls.caster==='pact')return Array.from({length:Math.min(5,Math.ceil(level/2))},(_,i)=>i===Math.min(5,Math.ceil(level/2))-1?(level>=17?4:level>=11?3:level>=2?2:1):0);
  return fullSlots[cls.caster==='half'?(level>=2?Math.ceil(level/2):0):cls.caster==='third'?(level>=3?Math.ceil(level/3):0):level];
}
const knownCount=(cls,level)=>(known[cls.id]?.[level]||0)-(cls.id==='bard'?((level>=10?2:0)+(level>=14?2:0)+(level>=18?2:0)):0);
const names={
  male:['Арвел','Тарен','Дарион','Эйрин','Бранн','Корвин','Леор','Рован','Сайлас','Мирен','Кай','Фарен','Норрен','Дагор','Илан','Варден'],
  female:['Элиана','Мира','Тайра','Лиора','Найрис','Веста','Селин','Арина','Эйла','Киара','Риана','Фрейя','Талия','Илви','Лета','Нивель']
};
const surnames=['Ясный След','Тихий Лист','Серебряная Ветвь','Северный Ветер','Янтарный Свет','Верный Путь','Пепельный Дуб','Медный Звон','Дальний Берег','Сумеречный Ключ','Белый Камень','Звёздная Тропа'];
export function generateName(gender, raceName, random=Math.random) {
  const pick=items=>items[Math.floor(random()*items.length)];
  let first=pick(names[gender]||names.male);
  if(['Эльф','Эладрин','Полуэльф','Фэйри'].includes(raceName))first=pick(gender==='female'?['Аэлира','Лиэнна','Наэрис','Илиэль','Фаэлин']:['Аэрион','Лиандар','Тиэран','Наэрин','Фаэлар']);
  if(['Дварф','Гном','Голиаф'].includes(raceName))first=pick(gender==='female'?['Дагна','Бринна','Хельви','Торви','Рунна']:['Дорен','Брагин','Торвин','Гримар','Фаррик']);
  if(['Гоблин','Багбир','Кобольд','Орк','Полуорк','Хобгоблин'].includes(raceName))first=pick(gender==='female'?['Зарра','Гриса','Рукка','Вешка','Орра']:['Граш','Рук','Зарек','Варг','Креш']);
  return `${first} ${pick(surnames)}`.slice(0,35);
}
function choose(list,value,random,label) {
  if(!value||value==='random')return list[Math.floor(random()*list.length)];
  const match=list.find(x=>(x.id||x.name)===value);
  if(!match)throw new Error(`Неизвестный параметр: ${label}`);
  return match;
}
function shuffle(list,random){const copy=[...list];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
const normalized = name => String(name).toLowerCase().replace(/[^a-zа-яё0-9]/g,'').split('').join('');
function findItem(tabs,name) {
  const aliases={'Rations':'Rations (1 day)','Arrows':'Arrows (20)','Crossbow bolts':'Crossbow bolts (20)','Arcane focus':'Crystal','Druidic focus':'Sprig of mistletoe','Thieves’ tools':"Thieves' tools"};
  const target=normalized(aliases[name]||name);
  for(const [tab,items] of Object.entries(tabs)) {
    const item=items.find(item=>[item.name_en,item.name_ru].some(value=>normalized(value)===target));
    if(item)return {tab,item};
  }
  return null;
}
export function generate(options={},assets={}) {
  const spellCatalog=uniqueSpells(assets.spells?.spells||[]);
  const seed=String(options.seed||globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`).slice(0,100);
  const random=seededRandom(seed),pick=list=>list[Math.floor(random()*list.length)],integer=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1));
  const race=choose(races,(!options.race||options.race==='random')&&options.subclassId==='battlerager'?'Дварф':options.race,random,'раса'),baseClass=choose(classes,options.classId,random,'класс'),background=choose(backgrounds,options.background,random,'предыстория');
  const level=options.level===undefined?1:Number(options.level);
  if(!Number.isInteger(level)||level<1||level>20)throw new Error('Уровень должен быть от 1 до 20');
  const cls=resolveClass(baseClass,level,{...options,race:race.name},seededRandom(seed+'|archetype'));
  const gender=options.gender==='random'||!options.gender?pick(['male','female']):options.gender;
  if(!['male','female'].includes(gender))throw new Error('Выберите пол персонажа');
  if(options.stats&&!['standard','pointbuy','rolled'].includes(options.stats))throw new Error('Неизвестный способ характеристик');
  if(options.hp&&!['average','rolled'].includes(options.hp))throw new Error('Неизвестный способ хитов');
  if(options.bonuses&&!['classic','flexible'].includes(options.bonuses))throw new Error('Неизвестный способ бонусов расы');
  const subrace=race.subraces?.length?choose(race.subraces,options.subrace,random,'разновидность расы'):null;
  const name=String(options.name||'').trim().slice(0,35)||generateName(gender,race.name,seededRandom(seed+'|name'));
  const alignment=options.alignment&&options.alignment!=='random'?options.alignment:pick(cls.archetype?.evil?alignments.slice(6):alignments.slice(0,6));
  if(!alignments.includes(alignment))throw new Error('Неизвестное мировоззрение');
  const review=[],sheet=assets.makeSheet?assets.makeSheet(name):{};
  sheet.name=field(name);sheet.info={charClass:field(cls.name),classArchetype:field(level>=cls.subclassAt?cls.subclass:''),level:field(level),race:field(race.name),raceArchetype:field(subrace?.name||''),background:field(background.name),alignment:field(alignment),languagesLearned:[]};
  const abilityRandom=seededRandom(seed+'|abilities'),rollD6=()=>1+Math.floor(abilityRandom()*6);
  const base=options.stats==='rolled'?Array.from({length:6},()=>[rollD6(),rollD6(),rollD6(),rollD6()].sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b,0)):options.stats==='pointbuy'?[[15,15,14,10,8,8],[15,14,14,10,10,8],[14,14,14,12,10,8]][Math.floor(abilityRandom()*3)]:[15,14,13,12,10,8];
  base.sort((a,b)=>b-a);
  const scores=Object.fromEntries(cls.priority.map((key,index)=>[key,base[index]])),bonus=Object.fromEntries(Object.keys(abilities).map(key=>[key,0]));
  if(options.bonuses==='flexible'||!race.core){bonus[cls.priority[0]]=2;bonus[cls.priority[1]]=1;}
  else {
    for(const [key,n] of Object.entries(race.bonus||{}))bonus[key]+=n;
    for(const [key,n] of Object.entries(subrace?.bonus||{}))bonus[key]+=n;
    for(const key of cls.priority.filter(key=>!bonus[key]).slice(0,race.flex||0))bonus[key]++;
  }
  for(const key of Object.keys(scores))scores[key]=Math.min(20,scores[key]+bonus[key]);
  const trainingAt=createTraining(race,cls,background,key=>seededRandom(seed+'|training|'+key));
  const languageRandom=seededRandom(seed+'|languages'),langPick=items=>items[Math.floor(languageRandom()*items.length)];
  const knownLanguages=[...race.languages,...cls.archetype?.bonusLanguages||[]];
  if(race.name==='Человек'||race.name==='Полуэльф')knownLanguages.push(langPick(languageOptions.filter(x=>!knownLanguages.includes(x))));
  if(cls.id==='druid')knownLanguages.push('Друидический');if(cls.id==='rogue')knownLanguages.push('Воровской жаргон');if(cls.id==='ranger')knownLanguages.push('Гоблинский','Орочий');
  if(cls.archetype?.id==='draconic')knownLanguages.push('Драконий');
  const bonusLanguageCount=(background.languageCount||0)+(cls.archetype?.id==='knowledge'?2:0)+(cls.archetype?.bonusLanguageCount||0)+(race.name==='Эльф'&&subrace?.name==='Высший эльф'?1:0);
  for(let i=0;i<bonusLanguageCount;i++){const pool=(i<(background.languageCount||0)&&background.languagePool||languageOptions).filter(x=>!knownLanguages.includes(x));if(pool.length)knownLanguages.push(langPick(pool));else{const spare=languageOptions.filter(x=>!knownLanguages.includes(x));if(spare.length)knownLanguages.push(langPick(spare));}}
  const progression=applyAdvancements(scores,cls,race,subrace,{...options,level,backgroundSkills:background.skills,trainingAt,knownLanguages,spellCatalog},assets.strict!==false);
  Object.assign(scores,progression.scores);const effects=progression.effects;
  for(const style of effects.styles){if(cls.styles.includes(style))throw new Error('Боевой стиль от черты уже получен классом; выберите другой стиль');cls.styles.push(style);}
  for(const group of ['meta','maneuver']){const selected=[...Object.entries(cls.subclassChoices).filter(([key])=>key.startsWith(group)).map(([,id])=>id),...progression.steps.flatMap(s=>Object.entries(s.selection.choices||{}).filter(([key])=>key.startsWith(group)).map(([,id])=>id))];if(new Set(selected).size!==selected.length)throw new Error('Классовые выборы и черта не должны повторять '+(group==='meta'?'метамагию':'приёмы')+'; измените повторяющийся выбор.');}
  const improvements=progression.steps.map(step=>`Уровень ${step.level}: ${step.summary}`);
  if(cls.id==='barbarian'&&level===20){scores.str=Math.min(24,scores.str+4);scores.con=Math.min(24,scores.con+4);}
  if(assets.planOnly)return {seed,cls,race,subrace,background,gender,level,scores,base,bonus,progression};
  const proficiency=2+Math.floor((level-1)/4);sheet.proficiency=proficiency;sheet.proficiencyCustom=0;
  const athleteBonus=cls.id==='fighter'&&cls.archetype?.id==='champion'&&level>=7?Math.ceil(proficiency/2):0;
  sheet.stats=Object.fromEntries(Object.entries(abilities).map(([key,label])=>[key,{label,score:scores[key],modifier:mod(scores[key]),check:0,checkBonus:cls.id==='bard'&&level>=2?Math.floor(proficiency/2):['str','dex','con'].includes(key)?athleteBonus:0}]));
  sheet.saves=Object.fromEntries(Object.keys(abilities).map(key=>[key,{isProf:cls.saves.includes(key)||effects.saves.includes(key)||(cls.archetype?.savesAt||[]).some(([at,stat])=>level>=at&&stat===key)||(cls.id==='monk'&&level>=14)||(cls.id==='rogue'&&level>=15&&key==='wis')||(cls.archetype?.id==='transmutation'&&cls.subclassChoices.stone==='constitution'&&key==='con'),bonus:0}]));
  sheet.initiativeBonus=field(effects.initiative+(cls.id==='bard'&&level>=2?Math.floor(proficiency/2):athleteBonus)+(cls.archetype?.initiativeAbility?mod(scores[cls.archetype.initiativeAbility]):0)+(level>=(cls.archetype?.initiativeProfAt||Infinity)?proficiency:0));
  sheet.passiveBonuses={perception:effects.passive,investigation:effects.passive};
  const training=trainingAt(level,progression.steps),trained=new Set(training.trained),expert=training.expert;
  sheet.skills=Object.fromEntries(Object.entries(skills).map(([key,[label,baseStat]])=>[key,{label,baseStat,isProf:expert.includes(key)?2:trained.has(key)?1:0,boostLevel:expert.includes(key)?2:trained.has(key)?1:0,bonus:!trained.has(key)?cls.id==='bard'&&level>=2?Math.floor(proficiency/2):['str','dex','con'].includes(baseStat)?athleteBonus:0:0}]));
  if(cls.archetype?.id==='fey-wanderer'){const extra=Math.max(1,mod(scores.wis));sheet.stats.cha.checkBonus+=extra;for(const skill of Object.values(sheet.skills))if(skill.baseStat==='cha')skill.bonus+=extra;}
  if(cls.archetype?.id==='samurai'&&level>=7)sheet.skills.persuasion.bonus+=mod(scores.wis);
  let hp=0;const hitRolls=[],hpRandom=seededRandom(seed+'|hp');
  for(let i=0;i<level;i++){const roll=i===0?cls.die:options.hp==='rolled'?1+Math.floor(hpRandom()*cls.die):cls.die/2+1;hitRolls.push(roll);hp+=Math.max(1,roll+mod(scores.con));}
  hp+=level*((subrace?.hpPerLevel||0)+(cls.archetype?.id==='draconic'?1:0)+effects.hp);
  let speed=(subrace?.speed||race.speed)+effects.speed;if(cls.id==='barbarian'&&level>=5)speed+=10;
  if(cls.archetype?.id==='transmutation'&&cls.subclassChoices.stone==='speed')speed+=10;
  for(const [at,amount]of cls.archetype?.speedAt||[])if(level>=at)speed+=amount;
  if(cls.id==='monk'&&level>=2)speed+=10+(level>=6?5:0)+(level>=10?5:0)+(level>=14?5:0)+(level>=18?5:0);
  sheet.vitality={'hp-max':field(hp),'hp-current':field(hp),'hp-temp':field(0),'hit-die-sides':field(cls.die),'hit-dice-max':field(level),'hit-dice-total':field(level),ac:field(10+mod(scores.dex)),speed:field(speed),deathSaves:{success:0,fail:0,stabilized:false,lastRoll:null,lastOutcome:''}};
  sheet.inspiration=0;sheet.exhaustion=0;sheet.conditions='';sheet.conditionsList=[];
  sheet.inventory=Object.fromEntries(['weapons','armor','adventuring_gear','tools','mounts_animals','tack_vehicles','water_vehicles','trade_goods','lifestyle_expenses','other'].map(tab=>[tab,[]]));sheet.inventory.activeTab='weapons';
  sheet.weaponsList=[];sheet.appearance={slots:{right:'',left:'',shield:'',armor:''},model3d:{hairStyle:gender==='female'?'braid':'short',hairColor:pick(['#503522','#201813','#8e6736','#bda16e','#75382a'])}};
  const tabs=assets.equipment?.tabs;if(!tabs?.weapons?.length||!tabs?.armor?.length)throw new Error('Не загружена база снаряжения');
  let itemSeq=0;
  function addItem(name,quantity=1){
    if(name==='Holy symbol'){
      const item={id:`hero-${seed}-${++itemSeq}`,name_ru:'Священный символ',name_en:name,type:'gear',qty:1,_tab:'adventuring_gear',description_ru:'Фокусировка для заклинаний жреца или паладина.',weight:{lb:1},cost:{amount:5,coin:'gp'}};
      sheet.inventory.adventuring_gear.push(item);return item;
    }
    const found=findItem(tabs,name);
    if(!found){review.push(`Подберите в инвентаре: ${name}.`);return null;}
    const item={...clone(found.item),id:`hero-${seed}-${++itemSeq}`,_tab:found.tab,_fromDb:true,qty:quantity};
    sheet.inventory[found.tab].push(item);
    if(found.tab==='weapons'){
      const w=item.weapon||{},dice=String(w.damage||'').match(/(\d+)\s*[dк](\d+)/i),props=String(w.properties_en||'')+' '+String(w.properties_ru||'');
      const ranged=/bow|crossbow|sling|dart/i.test(item.name_en||''),finesse=/Finesse|Фехтовальн/i.test(props);
      const ability=cls.archetype?.id==='hexblade'&&!/two.handed|двуруч/i.test(props)?'cha':ranged||finesse&&scores.dex>scores.str?'dex':cls.id==='monk'&&scores.dex>scores.str?'dex':'str';
      const martialDie=cls.id==='monk'&&!ranged?(level>=17?10:level>=11?8:level>=5?6:4):0;
      const duel=cls.styles.includes('dueling')&&!ranged&&!/two.handed|двуруч/i.test(props);
      sheet.weaponsList.push({name:item.name_ru,ability,prof:true,extraAtk:cls.styles.includes('archery')&&ranged?2:0,dmgNum:Number(dice?.[1]||1),dmgDice:'к'+Math.max(Number(dice?.[2]||6),martialDie),dmgType:String(w.damage_type||''),desc:props.trim(),collapsed:true,invId:item.id,damageModifiers:duel?[{type:'flat',value:2,description:'Боевой стиль «Дуэлянт» (одноручное оружие; щит допускается)'}]:[]});
      if(!sheet.appearance.slots.right)sheet.appearance.slots.right=item.id;
      const ammo=/crossbow/i.test(item.name_en)?'Crossbow bolts':/bow/i.test(item.name_en)?'Arrows':null;
      if(ammo&&!sheet.inventory.adventuring_gear.some(i=>normalized(i.name_en)===normalized(ammo+' (20)')))addItem(ammo,1);
    }
    if(found.tab==='armor'){
      if(item.type==='shield'||item.armor?.type==='shield'||/shield/i.test(item.name_en)){sheet.appearance.slots.shield=item.id;sheet.appearance.shieldRules={kind:'shield',bonus:2,sourceId:item.id};}
      else {sheet.appearance.slots.armor=item.id;sheet.appearance.armorRules={kind:'armor',base:parseInt(item.armor?.ac,10),modStat:item.armor?.type==='heavy'?'-':'dex',max:item.armor?.type==='medium'?effects.mediumDex:'',sourceId:item.id};}
    }
    return item;
  }
  for(const item of cls.equipment)addItem(item,item==='Javelin'?4:item==='Handaxe'||cls.id==='ranger'&&item==='Shortsword'?2:item==='Dart'?10:1);
  for(const [item,count] of [['Backpack',1],['Bedroll',1],['Rations',10],['Waterskin',1],['Rope, hempen (50 feet)',1],['Tinderbox',1],['Torch',10]])addItem(item,count);
  // Small creatures avoid heavy longbows; a shortbow is a valid martial alternative.
  if((level>=5&&race.sizeAt5||race.size)==='Маленький'&&cls.id==='ranger'){
    const bow=sheet.inventory.weapons.find(item=>item.name_en==='Longbow');
    if(bow){sheet.inventory.weapons=sheet.inventory.weapons.filter(item=>item.id!==bow.id);sheet.weaponsList=sheet.weaponsList.filter(w=>w.invId!==bow.id);addItem('Shortbow');}
  }
  if(race.naturalAc){sheet.appearance.slots.armor='';delete sheet.appearance.armorRules;}
  let armor=sheet.appearance.armorRules;
  if(armor&&cls.styles.includes('defense'))armor.base+=1;
  let ac=race.naturalAc||10+mod(scores.dex);
  if(cls.id==='barbarian')ac=Math.max(ac,10+mod(scores.dex)+mod(scores.con));
  if(cls.id==='monk')ac=Math.max(ac,10+mod(scores.dex)+mod(scores.wis));
  if(cls.archetype?.id==='draconic')ac=Math.max(ac,13+mod(scores.dex));
  if(armor){const value=armor.base+(armor.modStat==='dex'?Math.min(mod(scores.dex),armor.max===''?Infinity:armor.max):0);ac=Math.max(ac,value);}
  if(effects.naturalAc&&effects.naturalAc+mod(scores.dex)>ac){ac=effects.naturalAc+mod(scores.dex);sheet.appearance.slots.armor='';delete sheet.appearance.armorRules;armor=null;}
  if(cls.archetype?.id==='forge'&&level>=6&&armor?.modStat==='-'){ac++;armor.base++;}
  if(race.name==='Кованый'){ac++;if(armor)armor.base++;}
  if(sheet.appearance.slots.shield)ac+=2;
  sheet.vitality.ac.value=ac;
  if(sheet.appearance.slots.shield&&!armor)Object.assign(sheet.appearance.shieldRules,{_applied:true,_baseAc:ac-2,_appliedSrc:sheet.appearance.slots.shield,_appliedBonus:2});
  if(armor?.modStat==='-'&&scores.str<13&&race.name!=='Дварф')sheet.vitality.speed.value=Math.max(0,speed-10);
  sheet.coins=Object.fromEntries(['cp','sp','ep','gp','pp'].map(key=>[key,field(key==='gp'?background.gold:0)]));sheet.coinsView={denom:'gp'};
  sheet.info.languagesLearned=[...new Set([...knownLanguages,...effects.languages])].map((name,index)=>({id:`hero-lang-${index}`,name,typical:'',script:''}));
  const armorNames={light:'лёгкие доспехи',medium:'средние доспехи',heavy:'тяжёлые доспехи',shield:'щиты'};
  sheet.text={profPlain:field(`${cls.proficiencies}\nПредыстория: ${background.tools}.${effects.armor.length?'\nВладения от черт: '+[...new Set(effects.armor)].map(t=>armorNames[t]).join(', ')+'.':''}${[...cls.archetype?.tools||[],...effects.tools].length?'\n'+[...new Set([...cls.archetype?.tools||[],...effects.tools])].join(', '):''}`),inventoryItems:field('Походный комплект, подобранный мастерской; на высоких уровнях дополнительное имущество можно добавить в инвентаре.'),inventoryTreasures:field('')};
  sheet.spells={};sheet.spellsInfo={base:{code:cls.casting||''},save:{customModifier:''},mod:{customModifier:''}};
  const chosenSpells=[],book=[],spellNote=[];
  function saveSpell(spell,castLevel=spell.level){
    const href=`srd://spell/${spell.id}`;
    if(chosenSpells.some(s=>s.href===href))return;
    const detail=[`Уровень ${castLevel} · ${spell.school_ru||''}`,`Время: ${spell.casting_time_ru||'—'}`,`Дистанция: ${spell.range_ru||'—'}`,`Компоненты: ${spell.components_ru||'—'}`,`Длительность: ${spell.duration_ru||'—'}`,spell.description_ru||''].join('\n');
    const key=`spells-level-${castLevel}-plain`;sheet.text[key]??=field('');sheet.text[key].value+=[sheet.text[key].value?'\n':'',`${spell.name_ru} | ${href}`].join('');
    sheet.text['spell-name:'+href]=field(spell.name_ru);sheet.text['spell-desc:'+href]=field(detail);chosenSpells.push({name:spell.name_ru,level:castLevel,href,id:spell.id});
  }
  if(cls.caster){
    const all=spellCatalog;if(!all?.length)throw new Error('Не загружена база заклинаний');
    const slots=spellSlots(cls,level);
    slots.forEach((count,index)=>sheet.spells['slots-'+(index+1)]={value:count,filled:0});
    const max=slots.length;
    const pool=all.filter(spell=>(cls.archetype?.spellClasses||[cls.spellClass||cls.name]).some(name=>spell.classes?.includes(name))||cls.archetype?.expanded?.includes(spell.id));
    if(cls.archetype?.expanded)spellNote.push('Расширенный список покровителя участвует в выборе известных заклинаний; он не даёт все эти заклинания автоматически.');
    const c=cantrips[cls.id],cantripCount=cls.caster==='third'?(cls.id==='rogue'?3:2)+(level>=10?1:0):c?(level>=c[3]?c[4]:level>=c[1]?c[2]:c[0]):0;
    const candidates=shuffle(pool.filter(spell=>spell.level===0&&spell.id!==cls.archetype?.bonusCantrip),random);
    if(cls.id==='warlock'){const blast=candidates.findIndex(s=>s.id==='eldritch-blast');if(blast>=0)candidates.unshift(...candidates.splice(blast,1));}
    if(cls.archetype?.id==='arcane-trickster'){const hand=candidates.findIndex(s=>s.id==='mage-hand');if(hand>=0)candidates.unshift(...candidates.splice(hand,1));}
    candidates.slice(0,cantripCount+(cls.archetype?.id==='land'?1:0)).forEach(s=>saveSpell(s));
    const autoIds=(cls.prepared||[]).filter(([at])=>level>=at).flatMap(([, ...ids])=>ids);
    const available=shuffle(pool.filter(spell=>spell.level>0&&spell.level<=max&&!autoIds.includes(spell.id)),random);
    let count=max?known[cls.id]?.[level]??Math.max(1,(cls.id==='paladin'?Math.floor(level/2):level)+mod(scores[cls.casting])):0;
    if(known[cls.id]){
      count=knownCount(cls,level);const learned=[];
      for(let at=1;at<=level;at++){
        const limit=spellSlots(cls,at).length,target=knownCount(cls,at);
        while(learned.length<target){
          const free=cls.caster!=='third'||at===3&&learned.length===0||[8,14,20].includes(at);
          const candidates=shuffle(pool.filter(s=>s.level>0&&s.level<=limit&&!learned.some(x=>x.id===s.id)&&(free||cls.schools?.some(school=>s.school_ru?.startsWith(school)))),random);
          if(!candidates.length)break;learned.push(candidates[0]);
        }
      }
      available.splice(0,available.length,...learned);
    }
    if(cls.id==='wizard'){
      // Build a book by the levels at which its spells could actually be learned.
      for(let at=1;at<=level;at++){
        const capacity=at===1?6:2,limit=Math.ceil(at/2);
        for(const s of shuffle(pool.filter(s=>s.level>0&&s.level<=limit&&!book.some(b=>b.id===s.id)),random).slice(0,capacity))book.push(s);
      }
      for(const [at,id]of cls.archetype?.id==='necromancy'?[[6,'animate-dead']]:cls.archetype?.id==='transmutation'?[[10,'polymorph']]:[]){if(level>=at&&!book.some(s=>s.id===id)){const spell=all.find(s=>s.id===id);if(spell)book.push(spell);}}
      available.splice(0,available.length,...shuffle(book,random));
    }
    // Ensure the prepared/known selection uses each available spell level, then fill.
    const selected=[];
    for(let tier=1;tier<=max&&selected.length<count;tier++){const s=available.find(s=>s.level===tier);if(s)selected.push(s);}
    for(const s of available){if(selected.length>=count)break;if(!selected.includes(s))selected.push(s);}
    selected.forEach(s=>saveSpell(s));
    for(const id of autoIds){const s=all.find(s=>s.id===id);if(s)saveSpell(s);else review.push('Нет в локальной базе: '+id+' — добавьте заклинание архетипа в листе.');}
    if(autoIds.length)spellNote.push('Заклинания архетипа всегда подготовлены и не входят в обычный лимит подготовки.');
    if(selected.length<count)review.push('В локальной базе недостаточно заклинаний для полного списка; дополните его в листе.');
    spellNote.push(cls.caster==='pact'?'Ячейки договора восстанавливаются после короткого отдыха.':`В листе подобраны ${known[cls.id]?'известные':'подготовленные'} заклинания. Ячейки восстанавливаются после долгого отдыха.`);
    if(cls.id==='warlock'&&level>=11){
      for(const [tier,at] of [[6,11],[7,13],[8,15],[9,17]])if(level>=at){const s=pick(pool.filter(s=>s.level===tier));if(s){saveSpell(s);spellNote.push(`Арканум ${tier} уровня: ${s.name_ru} — 1 раз до долгого отдыха, без ячейки.`);}}
    }
    if(cls.id==='warlock'&&level>=3&&cls.subclassChoices.pact==='chain'){const familiar=all.find(s=>s.id==='find-familiar');if(familiar){saveSpell(familiar);spellNote.push('Поиск фамильяра: дар договора, ритуал; не входит в лимит известных заклинаний.');}}
    if(cls.id==='warlock'&&level>=3&&cls.subclassChoices.pact==='tome'){shuffle(all.filter(s=>s.level===0&&!chosenSpells.some(x=>x.id===s.id)),random).slice(0,3).forEach(s=>saveSpell(s));spellNote.push('Три дополнительных заговора Книги Теней используют Харизму.');}
    if(cls.id==='wizard')spellNote.push('Книга: '+book.map(s=>s.name_ru).join('; ')+'.');
  }
  if(cls.archetype?.bonusCantrip){const spell=spellCatalog.find(s=>s.id===cls.archetype.bonusCantrip);if(spell){saveSpell(spell);if(!cls.casting)sheet.spellsInfo.base.code='wis';}}
  if(cls.archetype?.id==='nature'){
    const spell=pick(spellCatalog.filter(s=>s.level===0&&s.classes?.includes('Друид')&&!chosenSpells.some(x=>x.id===s.id)));if(spell)saveSpell(spell);
  }
  if(race.name==='Эльф'&&subrace?.name==='Высший эльф'){
    const list=spellCatalog.filter(s=>s.level===0&&s.classes?.includes('Волшебник')&&!chosenSpells.some(x=>x.id===s.id))||[];
    if(list.length){const s=pick(list);saveSpell(s);spellNote.push(`Расовый заговор: ${s.name_ru}, базовая характеристика — Интеллект.`);if(!cls.casting)sheet.spellsInfo.base.code='int';}
  }
  const racialCantrip=race.name==='Гном'&&subrace?.name==='Лесной гном'?['minor-illusion','int']:race.name==='Тифлинг'?['thaumaturgy','cha']:race.name==='Эльф'&&subrace?.name==='Дроу'?['dancing-lights','cha']:null;
  if(racialCantrip){
    const spell=spellCatalog.find(s=>s.id===racialCantrip[0]);
    if(spell){saveSpell(spell);spellNote.push(`Расовый заговор: ${spell.name_ru}, характеристика — ${abilities[racialCantrip[1]]}.`);if(!cls.casting)sheet.spellsInfo.base.code=racialCantrip[1];}
  }
  if(race.name==='Тифлинг'||race.name==='Эльф'&&subrace?.name==='Дроу')review.push('Расовые заклинания с отдельными применениями указаны в умениях; при использовании применяйте Харизму.');
  const secrets=cls.id==='bard'?((cls.archetype?.id==='lore'&&level>=6?2:0)+(level>=10?2:0)+(level>=14?2:0)+(level>=18?2:0)):0;
  if(secrets)review.push(`Выберите ${secrets} заклинания других классов для «Тайн магии». Они не заняты подбором списка барда.`);
  if(cls.id==='warlock'&&level>=5)review.push('Выберите дополнительные таинственные воззвания по уровню.');
  if(cls.id==='wizard'&&level>=18)review.push('Выберите заклинания для Мастерства заклинаний и Фирменных заклинаний.');
  const grant=(ids,origin,casting=cls.casting||'wis',usage='')=>{
    for(const id of ids){const spell=spellCatalog.find(s=>s.id===id);if(!spell){review.push(`${origin}: ${id} отсутствует в локальной базе — добавьте описание в листе.`);continue;}
      saveSpell(spell);if(!sheet.spellsInfo.base.code)sheet.spellsInfo.base.code=casting;
      const key='spell-desc:srd://spell/'+id,detail=`${origin}. ${abilities[casting]}; атака +${proficiency+mod(scores[casting])}, Сл ${8+proficiency+mod(scores[casting])}. ${usage}`;
      sheet.text[key].value+='\n\n'+detail;
    }
  };
  const extraKnown=(cls.archetype?.knownExtra||[]).filter(([at])=>level>=at).flatMap(([, ...ids])=>ids);
  grant([...(cls.archetype?.bonusKnown||[]),...extraKnown],'Дополнительная магия архетипа');
  if(cls.archetype?.cantripGrant){const g=cls.archetype.cantripGrant;grant(shuffle(spellCatalog.filter(s=>s.level===0&&(!g.className||s.classes?.includes(g.className))&&(!g.school||s.school_ru?.startsWith(g.school))&&!chosenSpells.some(x=>x.id===s.id)),random).slice(0,g.count).map(s=>s.id),'Заговоры архетипа');}
  if(cls.archetype?.id==='divine-soul')grant([{good:'bless',evil:'inflict-wounds',law:'protection-from-evil-and-good',chaos:'bane',neutral:'cure-wounds'}[cls.subclassChoices.affinity]],'Божественное сродство','cha');
  if(cls.archetype?.id==='giant')grant([cls.subclassChoices.giantCantrip],'Великанье могущество','wis');
  if(cls.archetype?.id==='arcane-archer')grant([cls.subclassChoices.arcaneSkill==='nature'?'druidcraft':'prestidigitation'],'Знания мистического лучника','int');
  for(const power of effects.magicGrants){const feat=progression.steps.find(s=>s.feat?.id===power.feat)?.feat;grant(power.ids,feat.name,power.casting,`Применение: ${power.free}.${power.slots?' Можно использовать ячейки.':' Особые ограничения черты сохраняются.'}`);}
  for(const step of progression.steps){
    if(step.feat?.manual)review.push(step.feat.manual);
    if(step.selection.choices?.invocation){const inv=step.selection.choices.invocation,ids={'armor-of-shadows':['mage-armor'],'beast-speech':['speak-with-animals'],'eldritch-sight':['detect-magic'],'fiendish-vigor':['false-life'],'mask-many-faces':['disguise-self'],'misty-visions':['silent-image']}[inv];if(ids)grant(ids,'Воззвание от черты',step.selection.choices.castingAbility||cls.casting||'cha','Без ячейки, по ограничениям воззвания.');}
  }
  if(cls.archetype?.gm)review.unshift('Вариант для злодеев из Руководства мастера: требуется разрешение мастера кампании.');
  if(!race.core)review.unshift(race.homebrew?'Авторская раса кампании: задайте с мастером расовые умения; мастерская заполнила базовый профиль.':'Дополнительная раса: профиль кампании (+2/+1). Расовые умения даны кратко; ограничения и число применений уточните по вашему сборнику.');
  review.push(...cls.archetype?.review||[]);
  review.push('Снаряжение — рекомендованный немагический комплект; индивидуальные классовые выборы можно изменить в листе.');
  const story=generateStory({race,background,gender,name,classId:cls.id,subclass:cls.subclass,level,alignment,tone:options.tone,setting:options.setting,adaptation:options.adaptation},seededRandom(seed+'|story'));
  sheet.personality=Object.fromEntries(['backstory','allies','traits','ideals','bonds','flaws'].map(key=>[key,field(story[key])]));
  const raceTraits=[...race.traits||[],...subrace?.traits||[]];if(subrace?.resistance)raceTraits.push('Сопротивление урону: '+subrace.resistance+'.');
  if(race.name==='Драконорожденный')raceTraits.push(`Дыхание: ${level>=16?5:level>=11?4:level>=6?3:2}к6; Сл спасброска ${8+proficiency+mod(scores.con)}. Тип урона: ${subrace.resistance}. Форма области определяется драконом-предком.`);
  const entries=(features[cls.id]||[]).filter(([at,title])=>at<=level&&!archetypeTitles[cls.id]?.includes(title)&&!title.startsWith('Боевой стиль')).map(([at,title,text])=>{
    if(cls.id==='barbarian'&&title==='Ярость')text=text.replace('2 раза',`${level===20?'Неограниченно':level>=17?6:level>=12?5:level>=6?4:level>=3?3:2} раза`).replace('+2 к урону',`+${level>=16?4:level>=9?3:2} к урону`);
    if(cls.id==='cleric'&&title==='Божественный канал')text='Изгнание нежити и способности выбранного домена. Одно применение до короткого/долгого отдыха; два с 6 уровня, три с 18.';
    if(cls.archetype?.id==='moon'&&title==='Дикий облик')text='Два применения до короткого/долгого отдыха. Формы: ПО до 1, с 6 уровня до уровня друида / 3 вниз. Плавание с 4 уровня, полёт с 8. Превращение бонусным действием.';
    if(cls.id==='warlock'&&title==='Дар договора: цепь'){const rule=cls.archetype.choices.find(x=>x.key==='pact'),item=rule.items.find(x=>x[0]===cls.subclassChoices.pact);title='Дар договора: '+item[1];text=item[2];}
    if(cls.id==='sorcerer'&&title==='Метамагия')text=Object.entries(cls.subclassChoices).filter(([key])=>key.startsWith('meta')).map(([key,id])=>{const rule=cls.archetype.choices.find(x=>x.key===key),item=rule.items.find(x=>x[0]===id);return item[1]+': '+item[2];}).join('\n');
    return {id:`hero-feature-${cls.id}-${at}-${title}`,title,text,collapsed:true};
  });
  for(const [at,title,text]of cls.archetype?.rows||[])if(at<=level)entries.push({title,text,collapsed:true});
  if(background.feature)entries.push({title:'Предыстория · '+background.feature[0],text:background.feature[1],collapsed:true});
  if(cls.archetype?.source==='PHB'&&cls.id==='wizard')entries.push({title:'Мастерство школы',text:'Копирование заклинаний выбранной школы требует вдвое меньше времени и денег.',collapsed:true});
  for(const rule of cls.archetype?.choices||[])if(level>=rule.at){const item=rule.items.find(x=>x[0]===cls.subclassChoices[rule.key]);entries.push({title:rule.name+': '+item[1],text:item[2]||'Выбор сохранён в профиле персонажа.',collapsed:true});}
  for(const id of cls.styles)entries.push({title:'Боевой стиль: '+styles[id][0],text:styles[id][1]+(id==='defense'||id==='archery'||id==='dueling'?' Постоянный бонус для текущей экипировки учтён.':''),collapsed:true});
  if(improvements.length)entries.push({title:'Развитие по уровням',text:improvements.join('\n')+'\nПостоянные числовые бонусы уже учтены.',collapsed:true});
  for(const step of progression.steps)if(step.feat){const selected=step.selection,choices=(step.optionRules||[]).map(rule=>rule.label+': '+(rule.items.find(([id])=>id===selected.choices[rule.key])?.[1]||selected.choices[rule.key]));if(selected.choices?.expertise)choices.push('Компетентность: '+skills[selected.choices.expertise][0]);entries.push({title:`Черта · ${step.feat.name} (ур. ${step.level})`,text:step.feat.text+'\n'+step.summary+'\n'+choices.join('\n')+'\nПостоянные бонусы учтены; ситуативные эффекты применяются при выполнении условий.',collapsed:true});}
  if(raceTraits.length)entries.push({title:'Расовые особенности · '+race.name,text:raceTraits.join('\n'),collapsed:true});
  entries.push({title:'Бонусы расы',text:(options.bonuses==='flexible'||!race.core?'Гибкое распределение +2/+1. ':'Расовые бонусы 2014. ')+Object.entries(bonus).filter(([,v])=>v).map(([k,v])=>`${abilities[k]} +${v}`).join(', ')+'. Уже учтено.',collapsed:true});
  sheet.combat={skillsAbilities:field(''),abilitiesEntries:entries};
  if(progression.feats.includes('lucky'))sheet.combat.powersDefs=[{id:'feat-lucky',name:'Очки удачи',desc:'Везунчик: общий запас 3 очка до долгого отдыха.',slotsMax:3,slotsState:[false,false,false],recharge:'long'}];
  const counter=(id,name,count,recharge,desc)=>{sheet.combat.powersDefs||=[];sheet.combat.powersDefs.push({id,name,desc,slotsMax:count,slotsState:Array(count).fill(false),recharge});};
  if(progression.feats.includes('metamagic-adept'))counter('feat-metamagic','Очки метамагии от черты',2,'long','Только для метамагии; отдельно от обычных очков чародейства.');
  if(progression.feats.includes('martial-adept'))counter('feat-superiority','Кость превосходства от черты',1,'short','Одна кость к6 для двух выбранных приёмов.');
  for(const power of effects.magicGrants)if(!['ritual','sniper','telekinetic'].some(type=>progression.steps.find(s=>s.feat?.id===power.feat)?.feat.magic===type))for(const id of power.ids){const spell=spellCatalog.find(s=>s.id===id);if(spell?.level>0&&!(power.feat==='drow-high-magic'&&id==='detect-magic'))counter('feat-spell-'+power.feat+'-'+id,spell.name_ru+' · черта',1,power.free.includes('короткого')?'short':'long','Бесплатное применение от черты; не расходует ячейку.');}
  if(cls.archetype?.id==='battle-master'){
    const count=4+(level>=7?1:0)+(level>=15?1:0);sheet.combat.powersDefs||=[];
    sheet.combat.powersDefs.push({id:'battle-superiority',name:'Кости превосходства',desc:`Кость к${level>=18?12:level>=10?10:8}; Сл приёмов ${8+proficiency+Math.max(mod(scores.str),mod(scores.dex))}.`,slotsMax:count,slotsState:Array(count).fill(false),recharge:'short'});
  }
  sheet.hitDieMinimum=progression.feats.includes('durable');
  const age=integer(...race.age),height=integer(...race.height),weight=Math.round((height-80)*pick([.7,.8,.9]));
  const bodySize=(level>=5&&race.sizeAt5||race.size)==='Маленький'?'Маленькое':'Средние';
  sheet.notes={details:Object.fromEntries(Object.entries({gender,age:String(age),height:height+' см',weight:weight+' кг',bodySize,eyes:pick(['серые','карие','зелёные','янтарные','голубые']),skin:race.core?pick(['светлая','смуглая','оливковая']):'по образу расы',hair:pick(['тёмные','каштановые','русые','светлые'])}).map(([k,v])=>[k,field(v)])),entries:[{title:'Досье мастерской',text:`Код карточки: ${seed}\nХарактеристики: ${options.stats||'standard'}; хиты: ${hitRolls.join(' + ')} + Телосложение на каждом уровне.\n${spellNote.join('\n')}\n\nПеред приключением:\n${review.map(x=>'• '+x).join('\n')}`,collapsed:false}]};
  sheet.notes.entries.push({title:'Ролевая анкета',text:[['Мировоззрение в поступках',story.alignmentDescription],['Внешний образ',story.appearance],['Привычка',story.habits],['Страх',story.fear],['Личная тайна',story.secret],['Ближайшая цель',story.shortGoal],['Дальний замысел',story.longGoal],['Адаптация к группе',story.adaptation]].map(([label,text])=>label+':\n'+text).join('\n\n'),collapsed:false});
  sheet.generator={version:3,seed,rules:'5e-2014',classId:cls.id,subclassId:cls.archetype?.id||'',subclassSource:cls.archetype?.source||'',backgroundId:background.id,backgroundSource:background.source,allowDMOptions:!!options.allowDMOptions,subclassChoices:cls.subclassChoices,styles:cls.styles,advancements:progression.steps.map(s=>({level:s.level,...s.selection,summary:s.summary})),abilityBase:base,abilityBonuses:bonus,hitRolls,review};
  return {name,seed,sheet,race:race.name,subrace:subrace?.name||'',className:cls.name,classId:cls.id,subclassId:cls.archetype?.id||'',level,gender,background:background.name,alignment,story,review,spells:chosenSpells,hitDie:cls.die,spellNote,progression};
}
