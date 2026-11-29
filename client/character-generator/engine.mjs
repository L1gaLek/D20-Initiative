import {abilities,skills,races,classes,backgrounds,alignments,features} from './catalog.mjs';
export {abilities,skills,races,classes,backgrounds,alignments};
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
  bard:[0,4,5,6,7,8,9,10,11,12,14,15,15,16,18,19,19,20,22,22,22],
  ranger:[0,0,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11],
  sorcerer:[0,2,3,4,5,6,7,8,9,10,11,12,12,13,13,14,14,15,15,15,15],
  warlock:[0,2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15]
};
const cantrips={bard:[2,4,3,10,4],cleric:[3,4,4,10,5],druid:[2,4,3,10,4],sorcerer:[4,4,5,10,6],warlock:[2,4,3,10,4],wizard:[3,4,4,10,5]};
const alwaysPrepared={
  cleric:[[1,'bless','cure-wounds'],[3,'lesser-restoration','spiritual-weapon'],[5,'beacon-of-hope','revivify'],[7,'death-ward','guardian-of-faith'],[9,'mass-cure-wounds','raise-dead']],
  paladin:[[3,'protection-from-evil-and-good','sanctuary'],[5,'lesser-restoration','zone-of-truth'],[9,'beacon-of-hope','dispel-magic'],[13,'freedom-of-movement','guardian-of-faith'],[17,'commune','flame-strike']],
  druid:[[3,'barkskin','spider-climb'],[5,'call-lightning','plant-growth'],[7,'divination','freedom-of-movement'],[9,'commune-with-nature','tree-stride']]
};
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
export function generateStory({race,background,gender,name,tone='adventure'},random=Math.random) {
  const pick=items=>items[Math.floor(random()*items.length)];
  const traits=pick(['Сперва замечаю детали, затем говорю.','Даже в споре стараюсь услышать чужую историю.','Трудный путь для меня интереснее надёжного обещания.','Прячу тревогу за шутками и дорожными байками.','Помню добро и не оставляю товарищей без помощи.','За каждым правилом ищу того, кому оно помогает.']);
  const ideals=pick(['Свобода. Каждый вправе выбрать собственную дорогу.','Знание. Любая тайна заслуживает честного вопроса.','Верность. Данное слово должно чего-то стоить.','Равновесие. Сила нужна, чтобы мир не сломался.','Мастерство. Сделать своё дело хорошо — уже поступок.']);
  const flaws=pick(['Слишком долго держусь за однажды принятое решение.','Мне трудно признаться, что нужна помощь.','Любопытство часто оказывается сильнее осторожности.','Не могу спокойно пройти мимо опасной тайны.','Стараюсь всё контролировать, даже когда это мешает другим.']);
  const token=pick(['потёртая медная монета','обломок старой печати','лента с вышитым знаком','письмо без подписи','ключ, который пока ничего не открывает','камень с неизвестной руной']);
  const leave=gender==='female'?'оставила':'оставил';
  const mood=tone==='dark'?'На дороге остаются следы чужого преступления, а каждое новое имя ведёт к старому долгу.':tone==='warm'?'Хочется однажды вернуться домой с историями, которыми можно согреть друзей у очага.':'Впереди новые земли, необычные спутники и шанс совершить поступок, о котором будут рассказывать у общего стола.';
  return {traits,ideals,flaws,bonds:`С моим прошлым навсегда связаны: ${background.bond}.`,allies:'Дорожный знакомый, который однажды помог без просьбы об оплате.',backstory:`Мои корни — мир ${race.theme}. Моя предыстория — «${background.name}». Этот опыт научил меня тому, чего не рассказывают в книгах. Я ${leave} привычную жизнь; теперь моя цель — ${background.hook}. В вещах со мной всегда ${token}. ${mood}`,hook:background.hook,keepsake:token};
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
  const seed=String(options.seed||globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`).slice(0,100);
  const random=seededRandom(seed),pick=list=>list[Math.floor(random()*list.length)],integer=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1));
  const race=choose(races,options.race,random,'раса'),cls=choose(classes,options.classId,random,'класс'),background=choose(backgrounds,options.background,random,'предыстория');
  const level=options.level===undefined?1:Number(options.level);
  if(!Number.isInteger(level)||level<1||level>20)throw new Error('Уровень должен быть от 1 до 20');
  const gender=options.gender==='random'||!options.gender?pick(['male','female']):options.gender;
  if(!['male','female'].includes(gender))throw new Error('Выберите пол персонажа');
  if(options.stats&&!['standard','pointbuy','rolled'].includes(options.stats))throw new Error('Неизвестный способ характеристик');
  if(options.hp&&!['average','rolled'].includes(options.hp))throw new Error('Неизвестный способ хитов');
  if(options.bonuses&&!['classic','flexible'].includes(options.bonuses))throw new Error('Неизвестный способ бонусов расы');
  const subrace=race.subraces?.length?choose(race.subraces,options.subrace,random,'разновидность расы'):null;
  const name=String(options.name||'').trim().slice(0,35)||generateName(gender,race.name,random);
  const alignment=options.alignment&&options.alignment!=='random'?options.alignment:pick(alignments.slice(0,6));
  if(!alignments.includes(alignment))throw new Error('Неизвестное мировоззрение');
  const review=[],sheet=assets.makeSheet?assets.makeSheet(name):{};
  sheet.name=field(name);sheet.info={charClass:field(cls.name),classArchetype:field(level>=cls.subclassAt?cls.subclass:''),level:field(level),race:field(race.name),raceArchetype:field(subrace?.name||''),background:field(background.name),alignment:field(alignment),languagesLearned:[]};
  const base=options.stats==='rolled'?Array.from({length:6},()=>[integer(1,6),integer(1,6),integer(1,6),integer(1,6)].sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b,0)):options.stats==='pointbuy'?pick([[15,15,14,10,8,8],[15,14,14,10,10,8],[14,14,14,12,10,8]]):[15,14,13,12,10,8];
  base.sort((a,b)=>b-a);
  const scores=Object.fromEntries(cls.priority.map((key,index)=>[key,base[index]])),bonus=Object.fromEntries(Object.keys(abilities).map(key=>[key,0]));
  if(options.bonuses==='flexible'||!race.core){bonus[cls.priority[0]]=2;bonus[cls.priority[1]]=1;}
  else {
    for(const [key,n] of Object.entries(race.bonus||{}))bonus[key]+=n;
    for(const [key,n] of Object.entries(subrace?.bonus||{}))bonus[key]+=n;
    for(const key of cls.priority.filter(key=>!bonus[key]).slice(0,race.flex||0))bonus[key]++;
  }
  for(const key of Object.keys(scores))scores[key]=Math.min(20,scores[key]+bonus[key]);
  const improvements=[];
  for(const at of cls.asi.filter(at=>at<=level)) {
    const changes=[];
    for(let point=0;point<2;point++){const key=cls.priority.find(key=>scores[key]<20);if(key){scores[key]++;changes.push(abilities[key]);}}
    improvements.push(`Уровень ${at}: ${changes.length?changes.join(', '):'все характеристики достигли 20'}`);
  }
  if(cls.id==='barbarian'&&level===20){scores.str=Math.min(24,scores.str+4);scores.con=Math.min(24,scores.con+4);}
  const proficiency=2+Math.floor((level-1)/4);sheet.proficiency=proficiency;sheet.proficiencyCustom=0;
  sheet.stats=Object.fromEntries(Object.entries(abilities).map(([key,label])=>[key,{label,score:scores[key],modifier:mod(scores[key]),check:0,checkBonus:cls.id==='bard'&&level>=2?Math.floor(proficiency/2):0}]));
  sheet.saves=Object.fromEntries(Object.keys(abilities).map(key=>[key,{isProf:cls.saves.includes(key)||(cls.id==='monk'&&level>=14)||(cls.id==='rogue'&&level>=15&&key==='wis'),bonus:0}]));
  const trained=new Set([...background.skills,...race.skills||[]]);
  // Overlapping race/background training grants a replacement proficiency.
  const overlaps=background.skills.length+(race.skills||[]).length-trained.size;
  for(const key of shuffle(Object.keys(skills).filter(key=>!trained.has(key)),random).slice(0,overlaps))trained.add(key);
  for(const key of shuffle(cls.skills.filter(key=>!trained.has(key)),random).slice(0,cls.skillCount))trained.add(key);
  for(const key of shuffle(Object.keys(skills).filter(key=>!trained.has(key)),random).slice(0,(race.extraSkills||0)+(cls.id==='bard'&&level>=3?3:0)))trained.add(key);
  const expert=shuffle([...trained],random).slice(0,cls.id==='rogue'?(level>=6?4:2):cls.id==='bard'&&level>=3?(level>=10?4:2):0);
  sheet.skills=Object.fromEntries(Object.entries(skills).map(([key,[label,baseStat]])=>[key,{label,baseStat,isProf:expert.includes(key)?2:trained.has(key)?1:0,boostLevel:expert.includes(key)?2:trained.has(key)?1:0,bonus:cls.id==='bard'&&level>=2&&!trained.has(key)?Math.floor(proficiency/2):0}]));
  let hp=0;const hitRolls=[];
  for(let i=0;i<level;i++){const roll=i===0?cls.die:options.hp==='rolled'?integer(1,cls.die):cls.die/2+1;hitRolls.push(roll);hp+=Math.max(1,roll+mod(scores.con));}
  hp+=level*((subrace?.hpPerLevel||0)+(cls.id==='sorcerer'?1:0));
  let speed=subrace?.speed||race.speed;if(cls.id==='barbarian'&&level>=5)speed+=10;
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
      const ability=ranged||finesse&&scores.dex>scores.str?'dex':cls.id==='monk'&&scores.dex>scores.str?'dex':'str';
      const martialDie=cls.id==='monk'&&!ranged?(level>=17?10:level>=11?8:level>=5?6:4):0;
      sheet.weaponsList.push({name:item.name_ru,ability,prof:true,extraAtk:cls.id==='ranger'&&level>=2&&ranged?2:0,dmgNum:Number(dice?.[1]||1),dmgDice:'к'+Math.max(Number(dice?.[2]||6),martialDie),dmgType:String(w.damage_type||''),desc:props.trim(),collapsed:true,invId:item.id,damageModifiers:[]});
      if(!sheet.appearance.slots.right)sheet.appearance.slots.right=item.id;
      const ammo=/crossbow/i.test(item.name_en)?'Crossbow bolts':/bow/i.test(item.name_en)?'Arrows':null;
      if(ammo&&!sheet.inventory.adventuring_gear.some(i=>normalized(i.name_en)===normalized(ammo+' (20)')))addItem(ammo,1);
    }
    if(found.tab==='armor'){
      if(item.type==='shield'||item.armor?.type==='shield'||/shield/i.test(item.name_en)){sheet.appearance.slots.shield=item.id;sheet.appearance.shieldRules={kind:'shield',bonus:2,sourceId:item.id};}
      else {sheet.appearance.slots.armor=item.id;sheet.appearance.armorRules={kind:'armor',base:parseInt(item.armor?.ac,10),modStat:item.armor?.type==='heavy'?'-':'dex',max:item.armor?.type==='medium'?2:'',sourceId:item.id};}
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
  const armor=sheet.appearance.armorRules;
  if(armor&&(cls.id==='fighter'||cls.id==='paladin'&&level>=2))armor.base+=1;
  let ac=race.naturalAc||10+mod(scores.dex);
  if(cls.id==='barbarian')ac=Math.max(ac,10+mod(scores.dex)+mod(scores.con));
  if(cls.id==='monk')ac=Math.max(ac,10+mod(scores.dex)+mod(scores.wis));
  if(cls.id==='sorcerer')ac=Math.max(ac,13+mod(scores.dex));
  if(armor){const value=armor.base+(armor.modStat==='dex'?Math.min(mod(scores.dex),armor.max===''?Infinity:armor.max):0);ac=Math.max(ac,value);}
  if(race.name==='Кованый'){ac++;if(armor)armor.base++;}
  if(sheet.appearance.slots.shield)ac+=2;
  sheet.vitality.ac.value=ac;
  if(sheet.appearance.slots.shield&&!armor)Object.assign(sheet.appearance.shieldRules,{_applied:true,_baseAc:ac-2,_appliedSrc:sheet.appearance.slots.shield,_appliedBonus:2});
  if(armor?.modStat==='-'&&scores.str<13&&race.name!=='Дварф')sheet.vitality.speed.value=Math.max(0,speed-10);
  sheet.coins=Object.fromEntries(['cp','sp','ep','gp','pp'].map(key=>[key,field(key==='gp'?background.gold:0)]));sheet.coinsView={denom:'gp'};
  const languages=[...race.languages];if(race.name==='Человек'||race.name==='Полуэльф')languages.push(pick(['Эльфийский','Дварфский','Драконий','Гномий']));
  if(cls.id==='druid')languages.push('Друидический');if(cls.id==='rogue')languages.push('Воровской жаргон');if(cls.id==='ranger')languages.push('Гоблинский','Орочий');
  const extraLanguages=background.id==='sage'||background.id==='acolyte'?2:['artisan','hermit','noble','outlander'].includes(background.id)?1:0;
  for(const language of shuffle(['Эльфийский','Дварфский','Драконий','Гномий','Небесный','Инфернальный','Первичный','Сильван'].filter(x=>!languages.includes(x)),random).slice(0,extraLanguages))languages.push(language);
  sheet.info.languagesLearned=[...new Set(languages)].map((name,index)=>({id:`hero-lang-${index}`,name,typical:'',script:''}));
  sheet.text={profPlain:field(`${cls.proficiencies}\nПредыстория: ${background.tools}.`),inventoryItems:field('Походный комплект, подобранный мастерской; на высоких уровнях дополнительное имущество можно добавить в инвентаре.'),inventoryTreasures:field('')};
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
    const all=assets.spells?.spells;if(!all?.length)throw new Error('Не загружена база заклинаний');
    const slots=cls.caster==='pact'?Array.from({length:Math.min(5,Math.ceil(level/2))},(_,i)=>i===Math.min(5,Math.ceil(level/2))-1?(level>=17?4:level>=11?3:level>=2?2:1):0):fullSlots[cls.caster==='half'?(level>=2?Math.ceil(level/2):0):level];
    slots.forEach((count,index)=>sheet.spells['slots-'+(index+1)]={value:count,filled:0});
    const max=slots.length;
    const pool=all.filter(spell=>spell.classes?.includes(cls.name));
    const c=cantrips[cls.id],cantripCount=c?(level>=c[3]?c[4]:level>=c[1]?c[2]:c[0]):0;
    const candidates=shuffle(pool.filter(spell=>spell.level===0),random);
    if(cls.id==='warlock'){const blast=candidates.findIndex(s=>s.id==='eldritch-blast');if(blast>=0)candidates.unshift(...candidates.splice(blast,1));}
    candidates.slice(0,cantripCount+(cls.id==='druid'&&level>=2?1:0)).forEach(s=>saveSpell(s));
    const autoIds=(alwaysPrepared[cls.id]||[]).filter(([at])=>level>=at).flatMap(([, ...ids])=>ids);
    const available=shuffle(pool.filter(spell=>spell.level>0&&spell.level<=max&&!autoIds.includes(spell.id)),random);
    let count=max?known[cls.id]?.[level]??Math.max(1,(cls.id==='paladin'?Math.floor(level/2):level)+mod(scores[cls.casting])):0;
    if(cls.id==='bard')count-=(level>=10?2:0)+(level>=14?2:0)+(level>=18?2:0);
    if(cls.id==='wizard'){
      // Build a book by the levels at which its spells could actually be learned.
      for(let at=1;at<=level;at++){
        const capacity=at===1?6:2,limit=Math.ceil(at/2);
        for(const s of shuffle(pool.filter(s=>s.level>0&&s.level<=limit&&!book.some(b=>b.id===s.id)),random).slice(0,capacity))book.push(s);
      }
      available.splice(0,available.length,...shuffle(book,random));
    }
    // Ensure the prepared/known selection uses each available spell level, then fill.
    const selected=[];
    for(let tier=1;tier<=max&&selected.length<count;tier++){const s=available.find(s=>s.level===tier);if(s)selected.push(s);}
    for(const s of available){if(selected.length>=count)break;if(!selected.includes(s))selected.push(s);}
    selected.forEach(s=>saveSpell(s));
    for(const id of autoIds){const s=all.find(s=>s.id===id);if(s)saveSpell(s);else review.push('Дополните заклинание архетипа: '+id);}
    if(autoIds.length)spellNote.push('Заклинания архетипа всегда подготовлены и не входят в обычный лимит подготовки.');
    if(selected.length<count)review.push('В локальной базе недостаточно заклинаний для полного списка; дополните его в листе.');
    spellNote.push(cls.caster==='pact'?'Ячейки договора восстанавливаются после короткого отдыха.':`В листе подобраны ${known[cls.id]?'известные':'подготовленные'} заклинания. Ячейки восстанавливаются после долгого отдыха.`);
    if(cls.id==='warlock'&&level>=11){
      for(const [tier,at] of [[6,11],[7,13],[8,15],[9,17]])if(level>=at){const s=pick(pool.filter(s=>s.level===tier));if(s){saveSpell(s);spellNote.push(`Арканум ${tier} уровня: ${s.name_ru} — 1 раз до долгого отдыха, без ячейки.`);}}
    }
    if(cls.id==='warlock'&&level>=3){const familiar=all.find(s=>s.id==='find-familiar');if(familiar){saveSpell(familiar);spellNote.push('Поиск фамильяра: дар договора, ритуал; не входит в лимит известных заклинаний.');}}
    if(cls.id==='wizard')spellNote.push('Книга: '+book.map(s=>s.name_ru).join('; ')+'.');
  }
  if(race.name==='Эльф'&&subrace?.name==='Высший эльф'){
    const list=assets.spells?.spells?.filter(s=>s.level===0&&s.classes?.includes('Волшебник')&&!chosenSpells.some(x=>x.id===s.id))||[];
    if(list.length){const s=pick(list);saveSpell(s);spellNote.push(`Расовый заговор: ${s.name_ru}, базовая характеристика — Интеллект.`);if(!cls.casting)sheet.spellsInfo.base.code='int';}
  }
  const racialCantrip=race.name==='Гном'&&subrace?.name==='Лесной гном'?['minor-illusion','int']:race.name==='Тифлинг'?['thaumaturgy','cha']:race.name==='Эльф'&&subrace?.name==='Дроу'?['dancing-lights','cha']:null;
  if(racialCantrip){
    const spell=assets.spells?.spells?.find(s=>s.id===racialCantrip[0]);
    if(spell){saveSpell(spell);spellNote.push(`Расовый заговор: ${spell.name_ru}, характеристика — ${abilities[racialCantrip[1]]}.`);if(!cls.casting)sheet.spellsInfo.base.code=racialCantrip[1];}
  }
  if(race.name==='Тифлинг'||race.name==='Эльф'&&subrace?.name==='Дроу')review.push('Расовые заклинания с отдельными применениями указаны в умениях; при использовании применяйте Харизму.');
  if(cls.id==='bard'&&level>=6)review.push(`Выберите ${(level>=6?2:0)+(level>=10?2:0)+(level>=14?2:0)+(level>=18?2:0)} заклинания других классов для «Тайн магии». Они не заняты подбором списка барда.`);
  if(cls.id==='warlock'&&level>=5)review.push('Выберите дополнительные таинственные воззвания по уровню.');
  if(cls.id==='sorcerer'&&level>=10)review.push('Выберите дополнительные варианты метамагии по уровню.');
  if(cls.id==='wizard'&&level>=18)review.push('Выберите заклинания для Мастерства заклинаний и Фирменных заклинаний.');
  if(!race.core)review.unshift(race.homebrew?'Авторская раса кампании: задайте с мастером расовые умения; мастерская заполнила базовый профиль.':'Дополнительная раса: профиль кампании (+2/+1). Расовые умения даны кратко; ограничения и число применений уточните по вашему сборнику.');
  review.push('Снаряжение — рекомендованный немагический комплект; индивидуальные классовые выборы можно изменить в листе.');
  const story=generateStory({race,background,gender,name,tone:options.tone},random);
  sheet.personality=Object.fromEntries(['backstory','allies','traits','ideals','bonds','flaws'].map(key=>[key,field(story[key])]));
  const raceTraits=[...race.traits||[],...subrace?.traits||[]];if(subrace?.resistance)raceTraits.push('Сопротивление урону: '+subrace.resistance+'.');
  if(race.name==='Драконорожденный')raceTraits.push(`Дыхание: ${level>=16?5:level>=11?4:level>=6?3:2}к6; Сл спасброска ${8+proficiency+mod(scores.con)}. Тип урона: ${subrace.resistance}. Форма области определяется драконом-предком.`);
  const entries=(features[cls.id]||[]).filter(([at])=>at<=level).map(([at,title,text])=>{
    if(cls.id==='barbarian'&&title==='Ярость')text=text.replace('2 раза',`${level===20?'Неограниченно':level>=17?6:level>=12?5:level>=6?4:level>=3?3:2} раза`).replace('+2 к урону',`+${level>=16?4:level>=9?3:2} к урону`);
    return {id:`hero-feature-${cls.id}-${at}-${title}`,title,text,collapsed:true};
  });
  if(improvements.length)entries.push({title:'Повышение характеристик',text:improvements.join('\n')+'\nУже включено в значения характеристик.',collapsed:true});
  if(raceTraits.length)entries.push({title:'Расовые особенности · '+race.name,text:raceTraits.join('\n'),collapsed:true});
  entries.push({title:'Бонусы расы',text:(options.bonuses==='flexible'||!race.core?'Гибкое распределение +2/+1. ':'Расовые бонусы 2014. ')+Object.entries(bonus).filter(([,v])=>v).map(([k,v])=>`${abilities[k]} +${v}`).join(', ')+'. Уже учтено.',collapsed:true});
  sheet.combat={skillsAbilities:field(''),abilitiesEntries:entries};
  const age=integer(...race.age),height=integer(...race.height),weight=Math.round((height-80)*pick([.7,.8,.9]));
  const bodySize=(level>=5&&race.sizeAt5||race.size)==='Маленький'?'Маленькое':'Средние';
  sheet.notes={details:Object.fromEntries(Object.entries({gender,age:String(age),height:height+' см',weight:weight+' кг',bodySize,eyes:pick(['серые','карие','зелёные','янтарные','голубые']),skin:race.core?pick(['светлая','смуглая','оливковая']):'по образу расы',hair:pick(['тёмные','каштановые','русые','светлые'])}).map(([k,v])=>[k,field(v)])),entries:[{title:'Досье мастерской',text:`Код карточки: ${seed}\nХарактеристики: ${options.stats||'standard'}; хиты: ${hitRolls.join(' + ')} + Телосложение на каждом уровне.\n${spellNote.join('\n')}\n\nПеред приключением:\n${review.map(x=>'• '+x).join('\n')}`,collapsed:false}]};
  sheet.generator={version:1,seed,rules:'5e-2014',classId:cls.id,abilityBase:base,abilityBonuses:bonus,hitRolls,review};
  return {name,seed,sheet,race:race.name,subrace:subrace?.name||'',className:cls.name,classId:cls.id,level,gender,background:background.name,alignment,story,review,spells:chosenSpells,hitDie:cls.die,spellNote};
}
