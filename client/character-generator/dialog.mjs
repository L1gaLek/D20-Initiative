import {generate,generateName,abilities,races,classes,backgrounds,alignments,mod} from './engine.mjs';
let assetsPromise=null,active=null;
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const signed=value=>value>=0?'+'+value:String(value);
function assets(){
  if(!assetsPromise)assetsPromise=Promise.all(['equipment_srd5_ru.json','spells_srd_db.json'].map(async file=>{const response=await fetch(file,{cache:'force-cache'});if(!response.ok)throw new Error('Не удалось загрузить базу. Проверьте соединение и откройте мастерскую снова.');return response.json();})).then(([equipment,spells])=>({equipment,spells})).catch(error=>{assetsPromise=null;throw error;});
  return assetsPromise;
}
function select(name,label,items,hint=''){
  return `<label class="hero-field"><span>${label}</span><select name="${name}">${items.map(([value,text])=>`<option value="${esc(value)}">${esc(text)}</option>`).join('')}</select>${hint?`<small>${hint}</small>`:''}</label>`;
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
  ${select('background','Предыстория',any(backgrounds.map(b=>[b.id,b.name])))}
  ${select('alignment','Мировоззрение',any(alignments.map(a=>[a,a])))}
  <div class="hero-section-title"><span>02</span><h3>Правила и настроение</h3></div>
  ${select('stats','Характеристики',[['standard','Стандартный набор'],['pointbuy','Покупка за 27 очков'],['rolled','4к6, убрать меньший']], 'Лучшие значения распределяются под класс.')}
  ${select('bonuses','Бонусы расы',[['classic','По расе (2014)'],['flexible','Гибкие +2 / +1']], 'Для дополнительных рас используется профиль кампании +2/+1.')}
  ${select('hp','Хиты на новых уровнях',[['average','Среднее значение'],['rolled','Броски кости хитов']])}
  ${select('tone','Тон истории',[['adventure','Навстречу приключению'],['warm','Уют и товарищество'],['dark','Тайны и старые долги']])}
  <p class="hero-workshop__rules">5e · 2014 / один класс / немагическое снаряжение. Архетип класса подбирается по базовому профилю.</p>
  </form>
  <section class="hero-workshop__preview" aria-labelledby="hero-preview-title"><div class="hero-section-title"><span>03</span><h3 id="hero-preview-title">Ваш будущий герой</h3></div><div data-hero-preview><div class="hero-empty"><div class="hero-empty__crest" aria-hidden="true">20</div><h3>История ещё не началась</h3><p>Выберите то, что уже знаете о герое.<br>Остальное предложит мастерская.</p><small>Карточку можно пересоздавать. Сохранение — только по вашему выбору.</small></div></div></section></div>
  <footer class="hero-workshop__footer"><div class="hero-workshop__status" role="status" aria-live="polite"></div><div class="hero-workshop__save"><label><input type="checkbox" data-hero-open-sheet checked> Открыть лист после сохранения</label><div class="hero-workshop__buttons"><button class="hero-button" data-hero-generate type="submit" form="hero-workshop-form" disabled>Загружаю справочники…</button><button class="hero-button hero-button--primary" type="button" data-hero-save disabled>Сохранить персонажа</button></div></div></footer>`;
  document.body.append(dialog);
  const form=dialog.querySelector('form'),generateButton=dialog.querySelector('[data-hero-generate]'),saveButton=dialog.querySelector('[data-hero-save]'),status=dialog.querySelector('[role=status]'),preview=dialog.querySelector('[data-hero-preview]'),closeButton=dialog.querySelector('[data-hero-close]');
  let draft=null,loaded=null,saving=false,dirty=false;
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
  function changed(){if(!draft)return;dirty=true;saveButton.disabled=true;status.textContent='Параметры изменились. Создайте новый вариант карточки.';}
  form.addEventListener('change',event=>{if(event.target.name==='race')subrace();changed();});form.elements.name.addEventListener('input',changed);
  function render(){
    const s=draft.sheet,prof=s.proficiency,v=s.vitality;
    const skillText=Object.values(s.skills).filter(x=>x.isProf).map(x=>x.label+(x.isProf===2?' ★':''));
    const weapons=s.weaponsList.map(w=>`${w.name} · ${w.dmgNum}${w.dmgDice} ${w.dmgType}`).join('\n');
    const inventory=Object.entries(s.inventory).filter(([,v])=>Array.isArray(v)).flatMap(([,v])=>v.map(x=>`${x.name_ru}${x.qty>1?' ×'+x.qty:''}`));
    preview.innerHTML=`<article class="hero-dossier"><div class="hero-dossier__banner"><div class="hero-dossier__seal" aria-hidden="true">К20</div><div><span class="hero-eyebrow">Карточка приключенца · ${esc(draft.level)} уровень</span><h3>${esc(draft.name)}</h3><p>${esc(draft.race)}${draft.subrace?' · '+esc(draft.subrace):''} · ${draft.gender==='female'?'Женщина':'Мужчина'}</p><p>${esc(draft.className)}${s.info.classArchetype.value?' · '+esc(s.info.classArchetype.value):''}</p></div></div>
    <div class="hero-dossier__tags"><span>${esc(draft.background)}</span><span>${esc(draft.alignment)}</span></div>
    <div class="hero-dossier__vitals">${[['Хиты',v['hp-max'].value],['КД',v.ac.value],['Скорость',v.speed.value+' фт.'],['Мастерство','+'+prof]].map(([key,value])=>`<div><strong>${esc(value)}</strong><span>${key}</span></div>`).join('')}</div>
    <div class="hero-dossier__abilities">${Object.entries(abilities).map(([key,label])=>`<div title="${label}"><span>${label.slice(0,3).toLocaleUpperCase('ru')}</span><strong>${s.stats[key].score}</strong><small>${signed(mod(s.stats[key].score))}</small></div>`).join('')}</div>
    <div class="hero-dossier__section"><h4>Характер и цель</h4><p>${esc(draft.story.backstory)}</p><dl><dt>Черта</dt><dd>${esc(draft.story.traits)}</dd><dt>Идеал</dt><dd>${esc(draft.story.ideals)}</dd><dt>Привязанность</dt><dd>${esc(draft.story.bonds)}</dd><dt>Слабость</dt><dd>${esc(draft.story.flaws)}</dd></dl></div>
    <div class="hero-dossier__section"><h4>Подготовка к дороге</h4><p><b>Навыки:</b> ${esc(skillText.join(', '))}</p><p><b>Спасброски:</b> ${esc(Object.entries(s.saves).filter(([,x])=>x.isProf).map(([k])=>abilities[k]).join(', '))}</p><p><b>Языки:</b> ${esc(s.info.languagesLearned.map(x=>x.name).join(', '))}</p><p><b>Кости хитов:</b> ${draft.level}к${draft.hitDie}</p><p class="hero-preline">${esc(weapons)}</p><details><summary>Снаряжение · ${inventory.length} позиций · ${s.coins.gp.value} зм</summary><p>${esc(inventory.join(', '))}</p></details></div>
    ${draft.spells.length?`<div class="hero-dossier__section"><h4>Заклинания</h4><p>${esc(abilities[s.spellsInfo.base.code]||'')} · атака ${signed(prof+mod(s.stats[s.spellsInfo.base.code]?.score||10))} · Сл ${8+prof+mod(s.stats[s.spellsInfo.base.code]?.score||10)}</p>${Array.from({length:10},(_,level)=>{const at=draft.spells.filter(x=>x.level===level);return at.length?`<p><b>${level===0?'Заговоры':level+' уровень'}:</b> ${esc(at.map(s=>s.name).join(', '))}</p>`:'';}).join('')}</div>`:''}
    <div class="hero-dossier__section"><details><summary>Умения и особенности · ${s.combat.abilitiesEntries.length}</summary>${s.combat.abilitiesEntries.map(x=>`<h5>${esc(x.title)}</h5><p class="hero-preline">${esc(x.text)}</p>`).join('')}</details></div>
    <div class="hero-dossier__review"><h4>Перед приключением</h4><ul>${draft.review.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="hero-dossier__bottom"><small>Код: ${esc(draft.seed)}</small><button class="hero-button" type="button" data-hero-name>Другое имя</button></div></article>`;
    preview.querySelector('[data-hero-name]').onclick=()=>{draft.name=generateName(draft.gender,draft.race);draft.sheet.name.value=draft.name;render();};
  }
  form.onsubmit=event=>{
    event.preventDefault();if(saving||!loaded)return;
    try{draft=generate(Object.fromEntries(new FormData(form)),loaded);dirty=false;render();saveButton.disabled=false;generateButton.textContent='↻ Новый вариант';status.textContent='Карточка готова. Посмотрите образ и сохраните, когда он вам подойдёт.';
      if(matchMedia('(max-width:760px)').matches)dialog.querySelector('.hero-workshop__preview').scrollIntoView({block:'start'});
      else dialog.querySelector('.hero-workshop__preview').scrollTop=0;
    }
    catch(error){status.textContent=error.message;}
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
  try{loaded=await assets();if(!dialog.open)return;if(!canUse()){dialog.close();return;}generateButton.disabled=false;generateButton.textContent='Создать карточку';status.textContent='Можно оставить любые параметры случайными.';}
  catch(error){status.textContent=error.message;generateButton.textContent='Откройте мастерскую повторно';}
}
