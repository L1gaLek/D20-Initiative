import {generate,getPlan,generateName,abilities,races,classes,backgrounds,alignments,mod} from './engine.mjs?v=20261129-expanded-1';
import {subclasses,feats,styles,styleOptions,languages,sources,subclassUnavailable,featOptionRules} from './progression.mjs?v=20261129-expanded-1';
import {adaptationModes} from './story.mjs?v=20261129-expanded-1';
let assetsPromise=null,active=null;
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const signed=value=>value>=0?'+'+value:String(value);
function assets(){
  if(!assetsPromise)assetsPromise=Promise.all(['equipment_srd5_ru.json','spells_srd_db.json'].map(async file=>{const response=await fetch(file,{cache:'force-cache'});if(!response.ok)throw new Error('Не удалось загрузить базу. Проверьте соединение и откройте мастерскую снова.');return response.json();})).then(([equipment,spells])=>({equipment,spells})).catch(error=>{assetsPromise=null;throw error;});
  return assetsPromise;
}
function select(name,label,items,hint='',selected){
  const option=([value,text,reason])=>`<option value="${esc(value)}" ${String(value)===String(selected)?'selected':''} ${reason?'disabled':''}>${esc(text)}${reason?' — '+esc(reason):''}</option>`;
  const groups=[...new Set(items.map(item=>item[3]||''))];
  return `<label class="hero-field"><span>${label}</span><select name="${name}">${groups.map(group=>group?`<optgroup label="${esc(sources[group]||group)}">${items.filter(item=>item[3]===group).map(option).join('')}</optgroup>`:items.filter(item=>!item[3]).map(option).join('')).join('')}</select>${hint?`<small>${hint}</small>`:''}</label>`;
}
const any=items=>[['random','Случайно'],...items];
export async function openWorkshop({save,onSaved,canUse=()=>true}){
  if(active){active.focus();return;}
  const previous=document.activeElement,dialog=document.createElement('dialog');active=dialog;dialog.className='character-workshop';
  dialog.setAttribute('aria-labelledby','hero-workshop-title');
  dialog.innerHTML=`<header class="hero-workshop__header"><div><span class="hero-eyebrow">К20 Инициатива · Мои персонажи</span><h2 id="hero-workshop-title">Мастерская героев</h2><p>Дайте судьбе отправную точку — познакомьтесь с героем перед приключением.</p></div><button type="button" data-hero-close aria-label="Закрыть мастерскую">✕</button></header>
  <div class="hero-workshop__body"><form id="hero-workshop-form" class="hero-workshop__form"><div class="hero-section-title"><span>01</span><h3>Замысел</h3></div><label class="hero-field"><span>Имя <small>необязательно</small></span><input name="name" maxlength="35" placeholder="Придумаем, если оставить пустым" autocomplete="off"></label>
  ${select('race','Раса',any(races.map(r=>[r.name,r.name])))}
  <div data-hero-subrace></div>
  <div class="hero-field-row">${select('gender','Пол',[['random','Случайно'],['male','Мужской'],['female','Женский']])}${select('level','Уровень',Array.from({length:20},(_,i)=>[i+1,i+1]))}</div>
  ${select('classId','Класс',any(classes.map(c=>[c.id,c.name])))}
  <div data-hero-class></div>
  ${select('background','Предыстория',any(backgrounds.map(b=>[b.id,b.name,'',b.source])))}
  <div data-hero-background class="hero-hint"></div>
  ${select('alignment','Мировоззрение',any(alignments.map(a=>[a,a])))}
  <div class="hero-section-title"><span>02</span><h3>Правила и настроение</h3></div>
  ${select('stats','Характеристики',[['standard','Стандартный набор'],['pointbuy','Покупка за 27 очков'],['rolled','4к6, убрать меньший']], 'Лучшие значения распределяются под класс.')}
  ${select('bonuses','Бонусы расы',[['classic','По расе (2014)'],['flexible','Гибкие +2 / +1']], 'Для дополнительных рас используется профиль кампании +2/+1.')}
  ${select('hp','Хиты на новых уровнях',[['average','Среднее значение'],['rolled','Броски кости хитов']])}
  <label class="hero-dm-options"><input type="checkbox" name="allowDMOptions"> Варианты для злодеев из DMG <small>Только с разрешения мастера: Домен смерти и Клятвопреступник.</small></label>
  ${select('tone','Тон истории',[['adventure','Навстречу приключению'],['warm','Уют и товарищество'],['dark','Тайны и старые долги']])}
  ${select('adaptation','Связь с группой',adaptationModes)}
  <label class="hero-field"><span>Место событий <small>необязательно</small></span><input name="setting" maxlength="60" placeholder="Город, край или название кампании"></label>
  <button type="button" class="hero-button hero-reroll" data-hero-reroll hidden>Перебросить значения</button>
  <div data-hero-advancements></div>
  <p class="hero-workshop__rules">5e · 2014 / один класс / немагическое снаряжение. Черты — опциональное правило вместо повышения характеристик. Числовые бонусы выбранного развития учитываются в карточке.</p>
  </form>
  <section class="hero-workshop__preview" aria-labelledby="hero-preview-title"><div class="hero-section-title"><span>03</span><h3 id="hero-preview-title">Ваш будущий герой</h3></div><div data-hero-preview><div class="hero-empty"><div class="hero-empty__crest" aria-hidden="true">20</div><h3>История ещё не началась</h3><p>Выберите то, что уже знаете о герое.<br>Остальное предложит мастерская.</p><small>Карточку можно пересоздавать. Сохранение — только по вашему выбору.</small></div></div></section></div>
  <footer class="hero-workshop__footer"><div class="hero-workshop__status" role="status" aria-live="polite"></div><div class="hero-workshop__save"><label><input type="checkbox" data-hero-open-sheet checked> Открыть лист после сохранения</label><div class="hero-workshop__buttons"><button class="hero-button" data-hero-generate type="submit" form="hero-workshop-form" disabled>Загружаю справочники…</button><button class="hero-button hero-button--primary" type="button" data-hero-save disabled>Сохранить персонажа</button></div></div></footer>`;
  document.body.append(dialog);
  const form=dialog.querySelector('form'),generateButton=dialog.querySelector('[data-hero-generate]'),saveButton=dialog.querySelector('[data-hero-save]'),status=dialog.querySelector('[role=status]'),preview=dialog.querySelector('[data-hero-preview]'),closeButton=dialog.querySelector('[data-hero-close]');
  let draft=null,loaded=null,saving=false,dirty=false;
  let seed=crypto.randomUUID(),renderedClass='',refreshing=false;
  const classStates=new Map();
  const planFor=options=>getPlan(options,false,loaded||{});
  const stateFor=id=>{if(!classStates.has(id))classStates.set(id,{subclassId:'',subclassChoices:{},advancements:{}});return classStates.get(id);};
  const classBox=dialog.querySelector('[data-hero-class]'),advanceBox=dialog.querySelector('[data-hero-advancements]');
  function close(){if(saving)return;dialog.close();}
  dialog.addEventListener('close',()=>{active=null;dialog.remove();if(previous?.isConnected)previous.focus();},{once:true});
  dialog.addEventListener('cancel',event=>{if(saving)event.preventDefault();});
  // Keep room keyboard shortcuts behind the modal, while native Tab/Escape
  // behaviour and the form's own handlers remain available.
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  closeButton.onclick=close;
  dialog.addEventListener('click',event=>{if(event.target===dialog){const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)close();}});
  function subrace(){
    const box=dialog.querySelector('[data-hero-subrace]'),race=races.find(r=>r.name===form.elements.race.value);
    box.innerHTML=race?.subraces?.length?select('subrace','Разновидность расы',any(race.subraces.map(s=>[s.name,s.name]))):'';
  }
  function changed(){if(!draft)return;dirty=true;saveButton.disabled=true;generateButton.textContent='Обновить карточку';status.textContent='Параметры изменились. Обновите карточку.';}
  function remember(){
    if(!renderedClass||renderedClass==='random')return;const state=stateFor(renderedClass);
    for(const key of ['subclassId','style','secondStyle'])if(form.elements[key])state[key]=form.elements[key].value;
    classBox.querySelectorAll('[name^="subclass-"]').forEach(node=>state.subclassChoices[node.name.slice(9)]=node.value);
    advanceBox.querySelectorAll('[data-advance-level]').forEach(node=>{
      const read=field=>node.querySelector(`[data-advance-field="${field}"]`)?.value;
      const choices=Object.fromEntries([...node.querySelectorAll('[data-advance-field^="option-"]')].map(n=>[n.dataset.advanceField.slice(7),n.value]));
      state.advancements[node.dataset.advanceLevel]={mode:read('mode')||'asi',first:read('first')||'auto',second:read('second')||'same',feat:read('feat')||'',ability:read('ability')||undefined,skills:[0,1,2].map(i=>read('skill'+i)||'auto'),languages:[0,1,2].map(i=>read('language'+i)||'auto'),choices};
    });
  }
  function options(){
    const raw=Object.fromEntries(new FormData(form)),cls=classes.find(c=>c.id===raw.classId),state=stateFor(raw.classId),level=Number(raw.level);
    return {...raw,seed,allowDMOptions:form.elements.allowDMOptions.checked,subclassId:cls?(level>=cls.subclassAt?state.subclassId||undefined:undefined):'random',style:state.style,secondStyle:state.secondStyle,subclassChoices:state.subclassChoices,advancements:cls?Object.fromEntries(Object.entries(state.advancements).filter(([at])=>cls.asi.includes(Number(at))&&Number(at)<=level)):{}};
  }
  function advanceSelect(at,field,label,items,value){return select(`advance-${at}-${field}`,label,items,'',value).replace('<select ',`<select data-advance-field="${field}" `);}
  function refreshProgression(){
    if(refreshing||saving)return;refreshing=true;
    const focusName=document.activeElement?.name,scroll=form.scrollTop;
    try{
      const cls=classes.find(c=>c.id===form.elements.classId.value),level=Number(form.elements.level.value);
      renderedClass=form.elements.classId.value;
      const background=backgrounds.find(b=>b.id===form.elements.background.value);
      dialog.querySelector('[data-hero-background]').textContent=background?.feature?`${background.feature[0]}: ${background.feature[1]}`:'Предыстория определит связи, особенность и отправную точку личной истории.';
      dialog.querySelector('[data-hero-reroll]').hidden=!['rolled','pointbuy'].includes(form.elements.stats.value);
      if(!cls){classBox.innerHTML='<p class="hero-hint">Архетип определится вместе со случайным классом. После генерации можно настроить этого героя.</p>';advanceBox.innerHTML='';generateButton.disabled=!loaded;if(!draft)status.textContent='Мастерская подберёт класс и подходящий архетип.';return;}
      const state=stateFor(cls.id);let html='';
      if(level>=cls.subclassAt)html+=select('subclassId',`Архетип · с ${cls.subclassAt} уровня`,[['','Выберите архетип'],['random','Случайный архетип'],...subclasses[cls.id].map(s=>[s.id,s.name,subclassUnavailable(s,options()),s.source])],'',state.subclassId);
      else html+=`<p class="hero-hint">Архетип откроется на ${cls.subclassAt} уровне класса.</p>`;
      const availableStyles=styleOptions(cls,level),style=state.style|| (cls.id==='ranger'?'archery':'defense');
      if(availableStyles.length)html+=select('style','Боевой стиль',availableStyles.map(id=>[id,styles[id][0]]),'',style);
      let archetype=level>=cls.subclassAt?subclasses[cls.id].find(s=>s.id===state.subclassId):null;
      if(state.subclassId==='random'&&level>=cls.subclassAt)archetype=planFor({...options(),subclassChoices:{},advancements:{}}).cls.archetype;
      if(archetype)html+=`<p class="hero-source">${esc(sources[archetype.source]||archetype.source)}${archetype.gm?' · вариант для злодеев с разрешения мастера':''}</p>`;
      if(archetype?.id==='champion'&&level>=10)html+=select('secondStyle','Второй боевой стиль',availableStyles.map(id=>[id,styles[id][0],id===style?'Уже выбран':'']),'',state.secondStyle||availableStyles.find(id=>id!==style));
      for(const choice of archetype?.choices||[])if(level>=choice.at){const items=choice.items.filter(i=>!i[3]||i[3]<=choice.at);html+=select('subclass-'+choice.key,choice.name,items.map(i=>[i[0],i[1]]),'',state.subclassChoices[choice.key]||items[0][0]);}
      let plan;
      try{plan=planFor(options());}catch(error){classBox.innerHTML=html;advanceBox.innerHTML=`<p class="hero-plan-error">${esc(error.message)}</p>`;generateButton.disabled=true;return;}
      classBox.innerHTML=html;
      if(form.elements.subclassId)form.elements.subclassId.required=true;
      let content='<div class="hero-section-title"><span>03</span><h3>Развитие по уровням</h3></div>';
      if(!plan.progression.steps.length)content+='<p class="hero-hint">Первый выбор повышения или черты — на '+cls.asi[0]+' уровне класса.</p>';
      for(const step of plan.progression.steps){
        const at=step.level,s=state.advancements[at]||{mode:'asi',first:'auto',second:'same'};
        content+=`<fieldset class="hero-advance" data-advance-level="${at}"><legend>${at} уровень · ${esc(cls.name)}</legend><div class="hero-advance__scores">${Object.entries(abilities).map(([key,label])=>`${label.slice(0,3).toLocaleUpperCase('ru')} ${step.before[key]}`).join(' · ')}</div>`;
        content+=advanceSelect(at,'mode','Выбор',[['asi','Повышение: +2 или +1/+1'],['feat','Черта вместо повышения']],s.mode);
        if(s.mode!=='feat'){
          content+=advanceSelect(at,'first','Первая характеристика',[['auto','Рекомендовано классу'],...Object.entries(abilities).map(([k,v])=>[k,v])],s.first);
          if(s.first!=='auto')content+=advanceSelect(at,'second','Вторая прибавка +1',[['same','К той же характеристике (+2)'],...Object.entries(abilities).map(([k,v])=>[k,v])],s.second);
        }else{
          content+=advanceSelect(at,'feat','Черта',[['','Выберите черту'],...feats.map(f=>[f.id,f.name,step.available.find(x=>x.id===f.id)?.reason,f.source])],s.feat);
          const feat=feats.find(f=>f.id===s.feat);
          if(feat){
            content+=`<p class="hero-feat-description">${esc(feat.text)}</p>`;
            if(feat.ability?.length>1)content+=advanceSelect(at,'ability','Характеристика +1',feat.ability.map(key=>[key,abilities[key]]),s.ability||step.selection.ability||feat.ability[0]);
            for(let i=0;i<(feat.skills||0);i++)content+=advanceSelect(at,'skill'+i,'Навык '+(i+1),[['auto','Подобрать'],...Object.entries(plan.cls.skills?skillsForUi():{}).map(([key,label])=>[key,label])],s.skills?.[i]||'auto');
            for(let i=0;i<(feat.languages||0);i++)content+=advanceSelect(at,'language'+i,'Язык '+(i+1),[['auto','Подобрать'],...languages.map(name=>[name,name])],s.languages?.[i]||'auto');
            const chosen={...step.selection.choices,...s.choices,ability:s.ability||step.selection.ability};
            for(const rule of featOptionRules(feat,chosen,loaded?.spells?.spells||[]).rules)content+=advanceSelect(at,'option-'+rule.key,rule.label,rule.items.map(([id,label])=>[id,label]),chosen[rule.key]||rule.items[0]?.[0]);
            if(feat.restrictedSkill)content+=advanceSelect(at,'option-restrictedSkill','Владение навыком',feat.restrictedSkill.map(k=>[k,skillsForUi()[k]]),chosen.restrictedSkill);
            if(feat.expertise)content+=advanceSelect(at,'option-expertise','Компетентность · удвоенное мастерство',(step.expertiseOptions||[]).map(k=>[k,skillsForUi()[k]]),chosen.expertise||step.expertiseOptions?.[0]);
          }
        }
        content+=step.error?`<p class="hero-plan-error">${esc(step.error)}</p>`:`<p class="hero-plan-result">${esc(step.summary)}</p>`;
        content+='</fieldset>';
      }
      advanceBox.innerHTML=content;
      const missing=level>=cls.subclassAt&&!state.subclassId;
      generateButton.disabled=!loaded||missing||Boolean(plan.progression.errors.length);
      if(missing)status.textContent='Выберите архетип или явно разрешите случайный выбор.';
      else if(plan.progression.errors.length)status.textContent=plan.progression.errors[0];
      else if(dirty)status.textContent='Выбор развития изменён. Обновите карточку — броски характеристик сохранятся.';
      else if(!draft)status.textContent='Развитие настроено. Можно создать карточку.';
    }finally{
      refreshing=false;form.scrollTop=scroll;
      if(focusName){const node=[...form.elements].find(n=>n.name===focusName);node?.focus({preventScroll:true});}
    }
  }
  function skillsForUi(){return {'athletics':'Атлетика','acrobatics':'Акробатика','sleight of hand':'Ловкость рук','stealth':'Скрытность','arcana':'Магия','history':'История','investigation':'Анализ','nature':'Природа','religion':'Религия','animal handling':'Уход за животными','insight':'Проницательность','medicine':'Медицина','perception':'Восприятие','survival':'Выживание','deception':'Обман','intimidation':'Запугивание','performance':'Выступление','persuasion':'Убеждение'};}
  form.addEventListener('change',event=>{
    remember();
    const state=stateFor(form.elements.classId.value),at=event.target.closest('[data-advance-level]')?.dataset.advanceLevel;
    if(at&&event.target.dataset.advanceField==='feat')Object.assign(state.advancements[at],{ability:undefined,skills:['auto','auto','auto'],languages:['auto','auto','auto'],choices:{}});
    if(at&&event.target.dataset.advanceField==='option-spellClass')state.advancements[at].choices={spellClass:event.target.value};
    if(at&&event.target.dataset.advanceField?.startsWith('skill'))delete state.advancements[at].choices.expertise;
    if(event.target.name==='style'&&state.secondStyle===event.target.value)state.secondStyle=undefined;
    if(event.target.name==='race')subrace();changed();refreshProgression();
  });
  for(const key of ['name','setting'])form.elements[key].addEventListener('input',changed);
  dialog.querySelector('[data-hero-reroll]').onclick=()=>{remember();seed=crypto.randomUUID();changed();refreshProgression();};
  function render(){
    const s=draft.sheet,prof=s.proficiency,v=s.vitality;
    const skillText=Object.values(s.skills).filter(x=>x.isProf).map(x=>x.label+(x.isProf===2?' ★':''));
    const weapons=s.weaponsList.map(w=>`${w.name} · ${w.dmgNum}${w.dmgDice} ${w.dmgType}`).join('\n');
    const inventory=Object.entries(s.inventory).filter(([,v])=>Array.isArray(v)).flatMap(([,v])=>v.map(x=>`${x.name_ru}${x.qty>1?' ×'+x.qty:''}`));
    preview.innerHTML=`<article class="hero-dossier"><div class="hero-dossier__banner"><div class="hero-dossier__seal" aria-hidden="true">К20</div><div><span class="hero-eyebrow">Карточка приключенца · ${esc(draft.level)} уровень</span><h3>${esc(draft.name)}</h3><p>${esc(draft.race)}${draft.subrace?' · '+esc(draft.subrace):''} · ${draft.gender==='female'?'Женщина':'Мужчина'}</p><p>${esc(draft.className)}${s.info.classArchetype.value?' · '+esc(s.info.classArchetype.value):''}</p></div></div>
    <div class="hero-dossier__tags"><span>${esc(draft.background)}</span><span>${esc(draft.alignment)}</span><button type="button" class="hero-customize" data-hero-customize>Настроить выборы этого героя</button></div>
    <div class="hero-dossier__vitals">${[['Хиты',v['hp-max'].value],['КД',v.ac.value],['Скорость',v.speed.value+' фт.'],['Мастерство','+'+prof]].map(([key,value])=>`<div><strong>${esc(value)}</strong><span>${key}</span></div>`).join('')}</div>
    <div class="hero-dossier__abilities">${Object.entries(abilities).map(([key,label])=>`<div title="${label}"><span>${label.slice(0,3).toLocaleUpperCase('ru')}</span><strong>${s.stats[key].score}</strong><small>${signed(mod(s.stats[key].score))}</small></div>`).join('')}</div>
    <div class="hero-dossier__section hero-dossier__derived"><span>Инициатива <b>${signed(mod(s.stats.dex.score)+Number(s.initiativeBonus?.value||0))}</b></span><span>Пассивное Восприятие <b>${10+mod(s.stats.wis.score)+(s.skills.perception.boostLevel||0)*prof+s.skills.perception.bonus+Number(s.passiveBonuses?.perception||0)}</b></span></div>
    ${draft.progression.steps.length?`<div class="hero-dossier__section"><h4>Выбранное развитие</h4>${draft.progression.steps.map(step=>`<p><b>${step.level} уровень:</b> ${esc(step.summary)}</p>`).join('')}</div>`:''}
    <div class="hero-dossier__section"><h4>Характер и цель</h4><p class="hero-preline">${esc(draft.story.backstory)}</p><dl><dt>Черта</dt><dd>${esc(draft.story.traits)}</dd><dt>Идеал</dt><dd>${esc(draft.story.ideals)}</dd><dt>Привязанность</dt><dd>${esc(draft.story.bonds)}</dd><dt>Слабость</dt><dd>${esc(draft.story.flaws)}</dd></dl><details class="hero-roleplay"><summary>Привычки, тайна и адаптация к группе</summary><dl>${[['Мировоззрение',draft.story.alignmentDescription],['Внешний образ',draft.story.appearance],['Привычка',draft.story.habits],['Страх',draft.story.fear],['Личная тайна',draft.story.secret],['Союзник',draft.sheet.personality.allies.value],['Ближайшая цель',draft.story.shortGoal],['Дальний замысел',draft.story.longGoal],['Адаптация',draft.story.adaptation]].map(([label,text])=>`<dt>${label}</dt><dd>${esc(text)}</dd>`).join('')}</dl></details></div>
    <div class="hero-dossier__section"><h4>Подготовка к дороге</h4><p><b>Навыки:</b> ${esc(skillText.join(', '))}</p><p><b>Спасброски:</b> ${esc(Object.entries(s.saves).filter(([,x])=>x.isProf).map(([k])=>abilities[k]).join(', '))}</p><p><b>Языки:</b> ${esc(s.info.languagesLearned.map(x=>x.name).join(', '))}</p><p><b>Кости хитов:</b> ${draft.level}к${draft.hitDie}</p><p class="hero-preline">${esc(weapons)}</p><details><summary>Снаряжение · ${inventory.length} позиций · ${s.coins.gp.value} зм</summary><p>${esc(inventory.join(', '))}</p></details></div>
    ${draft.spells.length?`<div class="hero-dossier__section"><h4>Заклинания</h4><p>${esc(abilities[s.spellsInfo.base.code]||'')} · атака ${signed(prof+mod(s.stats[s.spellsInfo.base.code]?.score||10))} · Сл ${8+prof+mod(s.stats[s.spellsInfo.base.code]?.score||10)}</p>${Array.from({length:10},(_,level)=>{const at=draft.spells.filter(x=>x.level===level);return at.length?`<p><b>${level===0?'Заговоры':level+' уровень'}:</b> ${esc(at.map(s=>s.name).join(', '))}</p>`:'';}).join('')}</div>`:''}
    <div class="hero-dossier__section"><details><summary>Умения и особенности · ${s.combat.abilitiesEntries.length}</summary>${s.combat.abilitiesEntries.map(x=>`<h5>${esc(x.title)}</h5><p class="hero-preline">${esc(x.text)}</p>`).join('')}</details></div>
    <div class="hero-dossier__review"><h4>Перед приключением</h4><ul>${draft.review.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="hero-dossier__bottom"><small>Код: ${esc(draft.seed)}</small><button class="hero-button" type="button" data-hero-name>Другое имя</button></div></article>`;
    preview.querySelector('[data-hero-name]').onclick=()=>{draft.name=generateName(draft.gender,draft.race);draft.sheet.name.value=draft.name;render();};
    preview.querySelector('[data-hero-customize]').onclick=()=>{
      form.elements.classId.value=draft.classId;form.elements.race.value=draft.race;form.elements.gender.value=draft.gender;form.elements.name.value=draft.name;
      form.elements.background.value=backgrounds.find(b=>b.name===draft.background).id;form.elements.alignment.value=draft.alignment;
      subrace();if(form.elements.subrace)form.elements.subrace.value=draft.subrace;
      const g=draft.sheet.generator;classStates.set(draft.classId,{subclassId:g.subclassId,subclassChoices:{...g.subclassChoices},style:g.styles[0],secondStyle:g.styles[1],advancements:Object.fromEntries(g.advancements.map(step=>[step.level,{...step}]))});
      form.elements.allowDMOptions.checked=!!g.allowDMOptions;
      seed=draft.seed;changed();refreshProgression();form.scrollTop=0;
      if(matchMedia('(max-width:760px)').matches)form.scrollIntoView({block:'start'});
    };
  }
  form.onsubmit=event=>{
    event.preventDefault();if(saving||!loaded)return;
    remember();if(draft&&!dirty)seed=crypto.randomUUID();
    try{draft=generate(options(),loaded);dirty=false;render();saveButton.disabled=false;generateButton.textContent='↻ Новый вариант';status.textContent='Карточка готова. Посмотрите образ и сохраните, когда он вам подойдёт.';
      if(matchMedia('(max-width:760px)').matches)dialog.querySelector('.hero-workshop__preview').scrollIntoView({block:'start'});
      else dialog.querySelector('.hero-workshop__preview').scrollTop=0;
    }
    catch(error){changed();refreshProgression();status.textContent=error.message;}
  };
  saveButton.onclick=async()=>{
    if(!draft||dirty||saving)return;
    if(!canUse()){status.textContent='Аккаунт изменился. Закройте мастерскую и откройте её заново.';return;}
    saving=true;saveButton.disabled=true;generateButton.disabled=true;closeButton.disabled=true;form.querySelectorAll('input,select').forEach(n=>n.disabled=true);dialog.querySelector('[data-hero-name]')?.setAttribute('disabled','');status.textContent='Сохраняю персонажа…';
    try{
      const result=await save(draft);const showSheet=dialog.querySelector('[data-hero-open-sheet]').checked;
      saving=false;dialog.close();await onSaved(result,showSheet);
    }catch(error){status.textContent='Не удалось сохранить: '+error.message;saving=false;saveButton.disabled=false;generateButton.disabled=false;closeButton.disabled=false;form.querySelectorAll('input,select').forEach(n=>n.disabled=false);dialog.querySelector('[data-hero-name]')?.removeAttribute('disabled');}
  };
  dialog.showModal();closeButton.focus();
  dialog.querySelector('.hero-workshop__preview .hero-section-title>span').textContent='04';
  refreshProgression();
  try{loaded=await assets();if(!dialog.open)return;if(!canUse()){dialog.close();return;}generateButton.textContent='Создать карточку';status.textContent='Можно оставить любые параметры случайными.';refreshProgression();}
  catch(error){status.textContent=error.message;generateButton.textContent='Откройте мастерскую повторно';}
}
