import {abilities,skills} from './catalog.mjs';
import {subclasses,landSpells,archetypeTitles} from './subclasses.mjs';
export {subclasses,archetypeTitles};
export const languages=['Общий','Дварфский','Эльфийский','Великаний','Гномий','Гоблинский','Полуросличий','Орочий','Бездны','Небесный','Драконий','Глубинная речь','Инфернальный','Первичный','Сильван','Подземный'];
export const styles={archery:['Стрельба','+2 к атакам дальнобойным оружием.'],defense:['Оборона','+1 КД, пока надеты доспехи.'],dueling:['Дуэлянт','+2 урона одноручным оружием, если в другой руке нет оружия; щит допускается.'],great:['Большое оружие','Перебрасывайте 1 и 2 на костях урона подходящего двуручного оружия, используйте новый результат.'],protection:['Защита','Со щитом можно реакцией дать помеху атаке по союзнику в пределах 5 фт.'],two:['Сражение двумя оружиями','Добавляйте модификатор характеристики к урону дополнительной атаки второй рукой.']};
export function styleOptions(cls,level){return level>=(cls.id==='fighter'?1:2)?(cls.id==='fighter'?Object.keys(styles):cls.id==='paladin'?['defense','dueling','great','protection']:cls.id==='ranger'?['archery','defense','dueling','two']:[]):[];}
export function classArmor(cls,at,race,subrace,archetype){
  const tags=new Set(['fighter','paladin'].includes(cls.id)?['light','medium','heavy','shield']:['barbarian','cleric','druid','ranger'].includes(cls.id)?['light','medium','shield']:['bard','rogue','warlock'].includes(cls.id)?['light']:[]);
  if(race.name==='Дварф'&&subrace?.name==='Горный дварф'){tags.add('light');tags.add('medium');}
  if(archetype&&at>=cls.subclassAt)for(const tag of archetype.armor||[])tags.add(tag);
  return tags;
}
export function resolveClass(base,level,options={},random=Math.random){
  let archetype=null;const cls={...base,priority:[...base.priority],equipment:[...base.equipment]};
  if(level>=base.subclassAt){
    const list=subclasses[base.id];
    archetype=options.subclassId==='random'?list[Math.floor(random()*list.length)]:options.subclassId?list.find(s=>s.id===options.subclassId):list[0];
    if(!archetype)throw new Error('Выберите архетип для выбранного класса');
  }else if(options.subclassId&&options.subclassId!=='random')throw new Error(`Архетип класса открывается на ${base.subclassAt} уровне`);
  cls.subclass=archetype?.name||'';cls.archetype=archetype;
  const chosen={};cls.magicAt=archetype?.ritualAt||Infinity;
  for(const rule of archetype?.choices||[]){
    if(level<rule.at)continue;
    const value=options.subclassChoices?.[rule.key];
    const eligible=rule.items.filter(item=>!item[3]||item[3]<=rule.at);
    const item=value==='random'?eligible[Math.floor(random()*eligible.length)]:value?eligible.find(i=>i[0]===value):eligible[0];
    if(!item)throw new Error('Неизвестный выбор архетипа: '+rule.name);
    chosen[rule.key]=item[0];
    if(item[4]==='spell')cls.magicAt=Math.min(cls.magicAt,rule.at);
  }
  if(archetype?.id==='knowledge'&&chosen.knowledge1===chosen.knowledge2)throw new Error('Благословение знаний требует два разных навыка');
  const meta=Object.entries(chosen).filter(([key])=>key.startsWith('meta')).map(([,value])=>value);
  if(new Set(meta).size!==meta.length)throw new Error('Выберите разные варианты метамагии');
  for(const [prefix,label]of [['maneuver','приёмы'],['discipline','стихийные дисциплины']]){const values=Object.entries(chosen).filter(([key])=>key.startsWith(prefix)).map(([,value])=>value);if(new Set(values).size!==values.length)throw new Error('Выберите разные '+label);}
  cls.subclassChoices=chosen;cls.prepared=archetype?.id==='land'?landSpells[chosen.terrain]:archetype?.prepared||[];
  if(archetype?.caster)Object.assign(cls,{caster:archetype.caster,casting:archetype.casting,spellClass:archetype.spellClass,schools:archetype.schools});
  if(cls.id==='cleric'){
    cls.proficiencies='Лёгкие и средние доспехи, щиты; простое оружие.';
    if(archetype?.armor?.includes('heavy'))cls.proficiencies+=' Тяжёлые доспехи.';
    else cls.equipment=cls.equipment.map(name=>name==='Chain mail'?'Scale mail':name);
  }
  if(archetype?.martial)cls.proficiencies+=' Воинское оружие.';
  if(archetype?.id==='valor')cls.proficiencies+=' Средние доспехи, щиты.';
  const available=styleOptions(cls,level),preferred=cls.id==='ranger'?'archery':'defense';
  cls.styles=available.length?[options.style||preferred]:[];
  if(cls.styles.some(id=>!available.includes(id)))throw new Error('Этот боевой стиль недоступен классу на данном уровне');
  if(archetype?.id==='champion'&&level>=10){const second=options.secondStyle||available.find(id=>id!==cls.styles[0]);if(!available.includes(second)||cls.styles.includes(second))throw new Error('Второй боевой стиль должен отличаться от первого');cls.styles.push(second);}
  if(cls.id==='fighter'){
    if(cls.styles[0]==='archery'){cls.priority=['dex','con','wis','str','cha','int'];cls.equipment=['Longbow','Rapier','Leather'];}
    if(cls.styles[0]==='great')cls.equipment=['Greatsword','Chain mail','Crossbow, light'];
    if(cls.styles[0]==='two')cls.equipment=['Shortsword','Chain mail','Crossbow, light'];
  }
  if(cls.caster==='third')cls.priority=[...new Set([cls.priority[0],'int','con',...cls.priority])];
  return cls;
}
const feat=(id,name,text,extra={})=>({id,name,text,...extra});
export const feats=[
  feat('alert','Бдительный (Alert)','+5 к инициативе. Пока в сознании, нельзя застать врасплох; невидимость нападающего сама по себе не даёт ему преимущества.',{initiative:5}),
  feat('tough','Крепкий (Tough)','Максимум хитов увеличивается на 2 за каждый уровень персонажа, включая уже полученные уровни.',{hp:2}),
  feat('resilient','Устойчивый (Resilient)','+1 к выбранной характеристике, максимум 20; владение её спасбросками.',{ability:Object.keys(abilities),save:true}),
  feat('mobile','Подвижный (Mobile)','+10 фт. скорости. Рывок позволяет игнорировать труднопроходимую местность в этот ход. После вашей рукопашной атаки эта цель не делает провоцированные атаки по вам до конца хода.',{speed:10}),
  feat('athlete','Атлет (Athlete)','+1 к Силе или Ловкости, максимум 20. Подъём с земли стоит 5 фт.; лазание не требует дополнительного движения, разбег для прыжков короче.',{ability:['str','dex']}),
  feat('actor','Артистичный (Actor)','+1 к Харизме, максимум 20. Преимущество на Обман и Выступление при выдаче себя за другого; имитация услышанной речи и звуков.',{ability:['cha']}),
  feat('observant','Наблюдательный (Observant)','+1 к Интеллекту или Мудрости, максимум 20. Чтение по губам при понимании языка; +5 к пассивным Восприятию и Анализу.',{ability:['int','wis'],passive:5}),
  feat('durable','Стойкий (Durable)','+1 к Телосложению, максимум 20. При лечении костью хитов минимум восстановленных хитов равен удвоенному модификатору Телосложения, но не меньше 2.',{ability:['con']}),
  feat('keen-mind','Отличная память (Keen Mind)','+1 к Интеллекту, максимум 20. Помните события последнего месяца, направление севера и время до ближайшего восхода или заката.',{ability:['int']}),
  feat('linguist','Языковед (Linguist)','+1 к Интеллекту, максимум 20; три языка и возможность создавать шифры.',{ability:['int'],languages:3}),
  feat('skilled','Умелый (Skilled)','Три дополнительных владения навыками. Генератор предлагает навыки; вместо них можно согласовать инструменты в листе.',{skills:3}),
  feat('lightly-armored','Легкие доспехи (Lightly Armored)','+1 к Силе или Ловкости, максимум 20; владение лёгкими доспехами.',{ability:['str','dex'],armor:['light']}),
  feat('moderately-armored','Средние доспехи (Moderately Armored)','+1 к Силе или Ловкости, максимум 20; владение средними доспехами и щитами.',{ability:['str','dex'],armor:['medium','shield'],requiresArmor:'light'}),
  feat('heavily-armored','Тяжёлые доспехи (Heavily Armored)','+1 к Силе, максимум 20; владение тяжёлыми доспехами.',{ability:['str'],armor:['heavy'],requiresArmor:'medium'}),
  feat('heavy-armor-master','Мастер тяжёлых доспехов','+1 к Силе, максимум 20. В тяжёлых доспехах уменьшайте дробящий, колющий и рубящий урон немагического оружия на 3.',{ability:['str'],requiresArmor:'heavy'}),
  feat('grappler','Борец (Grappler)','Преимущество атак по захваченному вами существу. Действием можно попытаться прижать его: при успехе оба становитесь опутанными.',{prereq:{str:13}}),
  feat('war-caster','Боевой заклинатель (War Caster)','Преимущество спасбросков Телосложения для концентрации при получении урона. Соматические компоненты с занятыми оружием/щитом руками; подходящее заклинание вместо провоцированной атаки. В версии 2014 эта черта не повышает характеристики.',{requiresMagic:true}),
  feat('sentinel','Страж (Sentinel)','Попадание провоцированной атакой обнуляет скорость цели; Отход не защищает от ваших провоцированных атак. Реакцией атакуйте близкую цель, напавшую на другого, с ограничениями черты.'),
  feat('great-weapon-master','Мастер большого оружия','После критического попадания или убийства рукопашным оружием можно атаковать бонусным действием. Перед атакой тяжёлым оружием с владением можно выбрать −5 к атаке и +10 к урону. Штраф и бонус не постоянные.'),
  feat('sharpshooter','Меткий стрелок (Sharpshooter)','Дальняя дистанция не мешает вашим дальнобойным атакам оружием, игнорируйте укрытие на половину и три четверти. Перед подходящей атакой можно выбрать −5 к атаке и +10 к урону; это не постоянный бонус.'),
  feat('lucky','Везунчик (Lucky)','3 очка удачи до долгого отдыха. Позволяют добавить к20 и выбрать результат для своей атаки, проверки, спасброска либо атаки против вас по правилам черты.'),
  feat('inspiring-leader','Воодушевляющий лидер','За 10 минут дайте до шести подходящим слушателям временные хиты = уровень + Харизма. Повторная польза для цели — после короткого или долгого отдыха.',{prereq:{cha:13}}),
  feat('healer','Лекарь (Healer)','Набор целителя при стабилизации также даёт 1 хит. Действием с набором: 1к6 + 4 + максимум костей хитов цели; повторное такое лечение той же цели — после отдыха.'),
  feat('mage-slayer','Убийца магов','Реакцией атакуйте заклинателя в пределах 5 фт. Попадания мешают его концентрации; преимущество ваших спасбросков от заклинаний близких заклинателей.')
];
export function featUnavailable(feat,context){
  if(context.used.has(feat.id))return 'Черта уже выбрана';
  for(const [ability,min] of Object.entries(feat.prereq||{}))if(context.scores[ability]<min)return `${abilities[ability]} не ниже ${min}`;
  if(feat.requiresArmor&&!context.armor.has(feat.requiresArmor))return 'Требуется владение '+({light:'лёгкими',medium:'средними',heavy:'тяжёлыми'}[feat.requiresArmor])+' доспехами';
  if(feat.requiresMagic&&!context.magic)return 'Нужно уметь накладывать хотя бы одно заклинание';
  return '';
}
export function applyAdvancements(scoresInput,cls,race,subrace,options={},strict=true){
  const scores={...scoresInput},used=new Set(),effects={hp:0,speed:0,initiative:0,passive:0,saves:[],skills:[],languages:[],armor:[]},steps=[],errors=[];
  const selections=options.advancements||{};
  if(typeof selections!=='object'||Array.isArray(selections))throw new Error('Неверные настройки развития');
  const allowed=cls.asi.filter(at=>at<=options.level);
  for(const key of Object.keys(selections))if(!allowed.includes(Number(key)))errors.push('На уровне '+key+' у этого класса нет выбора повышения');
  for(const at of allowed){
    const selected=selections[at]||{mode:'asi',first:'auto',second:'same'},before={...scores};
    const armor=classArmor(cls,at,race,subrace,cls.archetype);for(const tag of effects.armor)armor.add(tag);
    const innate=race.name==='Тифлинг'||race.name==='Гном'&&subrace?.name==='Лесной гном'||race.name==='Эльф'&&['Высший эльф','Дроу'].includes(subrace?.name);
    const magic=innate||cls.caster&&(cls.caster==='half'?at>=2:cls.caster==='third'?at>=3:true)||cls.magicAt<=at;
    const context={scores,used,armor,magic},available=feats.map(f=>({id:f.id,reason:featUnavailable(f,context)})),step={level:at,before,mode:selected.mode||'asi',available,after:null,summary:'',error:'',selection:{...selected}};
    try{
      if(step.mode==='asi'){
        const first=selected.first&&selected.first!=='auto'?selected.first:cls.priority.find(key=>scores[key]<20);
        let second=selected.second||'same';
        if(selected.first==='auto'||!selected.first){second=first&&scores[first]<19?first:cls.priority.find(key=>key!==first&&scores[key]<20);}
        else if(second==='same')second=first;
        if(!Object.hasOwn(scores,first)||!Object.hasOwn(scores,second))throw new Error('Выберите характеристики для повышения');
        const increases={};for(const key of [first,second])increases[key]=(increases[key]||0)+1;
        for(const [key,amount]of Object.entries(increases))if(scores[key]+amount>20)throw new Error(`${abilities[key]}: повышение не может превышать 20; выберите +1/+1 или другую характеристику`);
        for(const [key,amount]of Object.entries(increases))scores[key]+=amount;
        step.summary=Object.entries(increases).map(([key,n])=>abilities[key]+' +'+n).join(', ');step.selection={mode:'asi',first,second};
      }else if(step.mode==='feat'){
        const feat=feats.find(f=>f.id===selected.feat);if(!feat)throw new Error('Выберите черту');
        const reason=featUnavailable(feat,context);if(reason)throw new Error(feat.name+': '+reason);
        const stat=feat.ability?.length?(selected.ability||feat.ability.find(key=>cls.priority.includes(key))):null;
        if(feat.ability&&!feat.ability.includes(stat))throw new Error('Выберите допустимую характеристику для черты');
        const addedSkills=[],addedLanguages=[];
        for(let i=0;i<(feat.skills||0);i++){
          const key=selected.skills?.[i]&&selected.skills[i]!=='auto'?selected.skills[i]:Object.keys(skills).find(key=>!addedSkills.includes(key)&&!effects.skills.includes(key)&&!race.skills?.includes(key)&&!options.backgroundSkills?.includes(key));
          if(!skills[key]||addedSkills.includes(key)||effects.skills.includes(key)||race.skills?.includes(key)||options.backgroundSkills?.includes(key))throw new Error('Выберите три разных ещё не освоенных навыка');addedSkills.push(key);
        }
        for(let i=0;i<(feat.languages||0);i++){
          const name=selected.languages?.[i]&&selected.languages[i]!=='auto'?selected.languages[i]:languages.find(name=>!addedLanguages.includes(name)&&!effects.languages.includes(name)&&!race.languages.includes(name));
          if(!languages.includes(name)||addedLanguages.includes(name)||effects.languages.includes(name)||race.languages.includes(name))throw new Error('Выберите три разных новых языка');addedLanguages.push(name);
        }
        if(stat)scores[stat]=Math.min(20,scores[stat]+1);
        effects.hp+=feat.hp||0;effects.speed+=feat.speed||0;effects.initiative+=feat.initiative||0;effects.passive+=feat.passive||0;
        effects.skills.push(...addedSkills);effects.languages.push(...addedLanguages);effects.armor.push(...feat.armor||[]);if(feat.save)effects.saves.push(stat);
        used.add(feat.id);step.feat=feat;step.summary=feat.name+(stat?' · '+abilities[stat]+' +'+(scores[stat]-before[stat]):'');
        step.selection={mode:'feat',feat:feat.id,...stat?{ability:stat}:{},...addedSkills.length?{skills:addedSkills}:{},...addedLanguages.length?{languages:addedLanguages}:{}};
      }else throw new Error('Выберите повышение характеристик или черту');
    }catch(error){step.error=`Уровень ${at}: ${error.message}`;errors.push(step.error);}
    step.after={...scores};steps.push(step);
  }
  if(strict&&errors.length)throw new Error(errors[0]);
  return {scores,steps,effects,errors,feats:[...used]};
}
