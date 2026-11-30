const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async({pages,h,requests,screenshotDir})=>{
  const [gm,owner,other]=pages,picture=async(page,selector,name)=>{if(screenshotDir){fs.mkdirSync(screenshotDir,{recursive:true});await page.locator(selector).first().screenshot({path:path.join(screenshotDir,name+'.png')});}};
  for(const page of pages)await page.evaluate(()=>PersonalPreferences.set({reduceDiceMotion:true}));
  await owner.locator('.dice-table__expand').click();
  for(const [id,kind]of (process.env.D20_DOSSIER_LAYOUT_ONLY?[]:[['mordor','eye'],['one-ring','ring'],['arkenstone','arkenstone'],['gondor','tree'],['wolf-school','wolf'],['witcher-signs','wolf-signs'],['wild-hunt','hunt'],['gwent','gwent']]))for(const sides of [2,20]){
    const before=await Promise.all(pages.map(p=>p.evaluate(()=>DiceTable.inspect().completed)));
    await owner.evaluate(async({id,sides})=>{PersonalPreferences.set({diceStyle:id});await sendMessage({type:'diceEvent',event:{localNonce:'relic-'+id+'-'+sides,fromId:myId,fromName:'Альрик',sides,count:2,rolls:[sides,1],total:sides+1,kindText:id}});},{id,sides});
    await Promise.all(pages.map((p,i)=>p.waitForFunction(({n,kind,sides})=>DiceTable.inspect().completed>n&&DiceTable.inspect().state==='settled'&&DiceTable.inspect().dice?.length===2&&DiceTable.inspect().dice.every(d=>d.relic===kind&&d.flatRelic===(sides===2)),{n:before[i],kind,sides},{timeout:60000})));
    for(const p of [owner,other])assert.deepEqual(await p.evaluate(()=>DiceTable.inspect().dice.map(d=>d.upLabel)),[String(sides),'1']);
    await picture(owner,'.dice-table-dialog','relic-'+id+'-d'+sides);
  }
  if(!process.env.D20_DOSSIER_LAYOUT_ONLY){await other.evaluate(()=>document.querySelector('.dice-table__canvas').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));assert.equal(await other.locator('.dice-table__relic-fallback canvas').count(),2);assert.deepEqual(await other.locator('.dice-table__relic-fallback b').allTextContents(),['20','1']);}
  await owner.locator('.dice-table-dialog').getByRole('button',{name:'Закрыть',exact:true}).click();
  await owner.evaluate(async()=>{
    const e=await import('./client/character-generator/engine.mjs?v=20261129-expanded-1'),[equipment,spells]=await Promise.all(['equipment_srd5_ru.json','spells_srd_db.json'].map(f=>fetch(f).then(r=>r.json()))),p=players.find(p=>p.id==='player-1');
    const s=p.sheet.parsed=e.generate({name:p.name,race:'Человек',gender:'male',classId:'wizard',level:8,background:'sage',seed:'dossier-preview'},{equipment,spells}).sheet;
    s.combat.powersDefs=[{id:'layout-power',name:'Восстановление древней магической энергии',slotsMax:12,slotsState:Array(12).fill(true),recharge:'long',collapsed:true,subs:[{id:'layout-sub',name:'Дополнительная способность с длинным названием',stat:'int',exec:'attack',collapsed:true}]}];
    s.combat.abilitiesEntries[0].title='Длинное название умения: магическое восстановление';
    s.weaponsList[0].collapsed=false;s.weaponsList[0].damageModifiers=[{type:'dice',count:1,dice:'к6',description:'Огненный урон'},{type:'flat',value:2,description:'Магический бонус'}];
    for(let n=1;n<=9;n++)s.spells['slots-'+n]={value:12,filled:0};
    InfoModal.open(p);
  });
  await owner.locator('#sheet-modal').waitFor({state:'visible'});
  assert.equal(await owner.locator('#sheet-title').innerText(),'Лист персонажа');assert.equal(await owner.locator('.sheet-tab__icon svg').count(),9);
  assert.equal(Math.round(await owner.locator('#sheet-modal>.modal').evaluate(el=>el.getBoundingClientRect().width)),1100);
  assert.deepEqual(await owner.locator('.profile-col').evaluateAll(nodes=>nodes.map(n=>n.querySelectorAll('[data-sheet-path]').length)),[6,2]);
  assert.ok(await owner.locator('.profile-initiative input').evaluate(el=>el.getBoundingClientRect().width<=72));
  assert.deepEqual(await owner.locator('#sheet-modal').evaluate(el=>{const s=getComputedStyle(el);return [s.backgroundColor,s.backdropFilter];}),['rgba(0, 0, 0, 0)','none']);
  assert.ok(await owner.locator('.profile-heading').evaluate(el=>{const a=el.querySelector('h4').getBoundingClientRect(),b=el.querySelector('.profile-initiative').getBoundingClientRect();return b.left>a.right&&b.top<a.bottom&&b.bottom>a.top;}));
  await picture(owner,'#sheet-modal>.modal','dossier-basic-desktop');
  for(const tab of ['spells','combat','inventory','personality','notes','appearance','wildshape']){
    await owner.locator(`.sheet-tab[data-tab="${tab}"]`).click();assert.equal(await owner.locator(`.sheet-tab[data-tab="${tab}"]`).getAttribute('aria-pressed'),'true');
    if(['combat','notes'].includes(tab))await picture(owner,'#sheet-modal>.modal','dossier-'+tab+'-desktop');
    if(tab==='combat'){await picture(owner,'.combat-powers-card','dossier-powers-desktop');await picture(owner,'.combat-abilities-card','dossier-abilities-desktop');}
  }
  await owner.locator('.sheet-tab[data-tab=notes]').click();await owner.locator('[data-note-add]').click();await owner.locator('.note-body [data-rte-editor]').last().fill('Заметка в обновлённом досье');
  await owner.waitForFunction(()=>InfoModal.getEditorPlayer()?.sheet?.parsed?.notes?.entries?.some(n=>n.text==='Заметка в обновлённом досье'));
  await owner.locator('.sheet-tab[data-tab=basic]').click();
  await owner.locator('[data-sheet-path="initiativeBonus.value"]').fill('3');
  for(const width of [1440,1024,768,390,320]){
    await owner.setViewportSize({width,height:844});await owner.locator('.sheet-tab[data-tab=basic]').click();
    const metrics=await owner.locator('#sheet-modal>.modal').evaluate(el=>{const m=el.getBoundingClientRect(),main=el.querySelector('#sheet-main');return {x:m.x,y:m.y,w:m.width,h:m.height,vw:innerWidth,vh:innerHeight,mainH:main.clientHeight,overflow:main.scrollWidth-main.clientWidth,offenders:[...main.querySelectorAll("*")].filter(n=>n.getBoundingClientRect().right>main.getBoundingClientRect().right+1).slice(0,10).map(n=>({tag:n.tagName,class:n.className,w:n.getBoundingClientRect().width}))};});
    const chips=await owner.locator('.sheet-chips>.sheet-chip').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};}));
    for(let i=0;i<chips.length;i++)for(let j=i+1;j<chips.length;j++)assert.ok(chips[i].right<=chips[j].left+1||chips[j].right<=chips[i].left+1||chips[i].bottom<=chips[j].top+1||chips[j].bottom<=chips[i].top+1,'hero indicators do not overlap at '+width);
    if(metrics.overflow>1)await picture(owner,'#sheet-modal>.modal','dossier-overflow-'+width);
    assert.ok(metrics.x>=0&&metrics.y>=0&&metrics.x+metrics.w<=metrics.vw+1&&metrics.y+metrics.h<=metrics.vh+1,JSON.stringify(metrics));assert.ok(metrics.mainH>=130,JSON.stringify(metrics));assert.ok(metrics.overflow<=1,JSON.stringify(metrics));
    if(width===390){assert.equal(await owner.locator('.sheet-access-disclosure').getAttribute('open'),null);await picture(owner,'#sheet-modal>.modal','dossier-basic-390');}
    for(const tab of ['basic','spells','combat','personality']){
      await owner.locator('.sheet-tab[data-tab='+tab+']').click();
      if(tab==='spells'){
        const rows=await owner.locator('.slot-cell').evaluateAll(nodes=>new Set(nodes.map(n=>Math.round(n.getBoundingClientRect().top))).size);
        assert.equal(rows,3,'nine slot levels stay in three rows at '+width);
        await picture(owner,'.slots-frame','dossier-slots-'+width);
        await owner.locator('[data-spell-desc-toggle]').first().click();
        await picture(owner,'.spell-item','dossier-spell-'+width);
      }
      if(tab==='combat'){
        const layout=await owner.locator('.weapon-card[data-weapon-idx]').evaluateAll(nodes=>nodes.slice(0,2).map(n=>{const b=n.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top};}));
        assert.ok(width>760?layout[0].right<layout[1].left:layout[0].left===layout[1].left,'weapon columns at '+width);
      }
      const issues=await owner.locator('#sheet-main').first().evaluate(root=>{
        const issues=[],rect=n=>n.getBoundingClientRect(),main=rect(root);
        if(root.scrollWidth>root.clientWidth+1)issues.push('main overflow');
        for(const n of root.querySelectorAll('.lss-dot,.lss-save-dot,.slot-dot,.slot-nums,.weapon-actions,.cpw-sub-right')){
          const frame=n.closest('.lss-skill-row,.lss-pill,.slot-cell,.weapon-card,.combat-power-def,.cpw-sub,.combat-ability-item'),a=rect(n),b=frame&&rect(frame);
          if(a.width&&b&&(a.left<b.left-1||a.right>b.right+1||a.top<b.top-1||a.bottom>b.bottom+1))issues.push(n.className+' outside '+frame.className);
        }
        for(const head of root.querySelectorAll('.weapon-head,.cpw-def-head,.cpw-sub-head,.combat-ability-head')){
          const a=rect(head.firstElementChild),b=rect(head.lastElementChild);
          if(a.width&&b.width&&a.right>b.left+1&&b.right>a.left+1&&a.bottom>b.top+1&&b.bottom>a.top+1)issues.push(head.className+' overlaps');
        }
        return issues;
      });
      assert.deepEqual(issues,[],tab+' fits at '+width);
      if(tab==='personality'){
        const layout=await owner.locator('.personality-appearance').evaluate(el=>({width:el.getBoundingClientRect().width,parent:el.parentElement.clientWidth}));assert.ok(Math.abs(layout.width-layout.parent)<=1);
      }
      if(tab==='spells')await owner.locator('[data-spell-desc-toggle]').first().click();
      if(width===1440||width===390)await picture(owner,'#sheet-modal>.modal','dossier-'+tab+'-'+width);
    }
  }
  for(const tab of ['spells','combat','inventory','personality','notes','appearance','wildshape']){
    await owner.locator('.sheet-tab[data-tab='+tab+']').click();
    const m=await owner.locator('#sheet-main').first().evaluate(el=>({tab:document.querySelector('.sheet-tab.active')?.dataset.tab,overflow:el.scrollWidth-el.clientWidth,offenders:[...el.querySelectorAll('*')].filter(n=>n.getBoundingClientRect().right>el.getBoundingClientRect().right+1).slice(0,8).map(n=>({tag:n.tagName,class:n.className,w:n.getBoundingClientRect().width}))}));
    await picture(owner,'#sheet-modal>.modal','dossier-'+tab+'-320');assert.ok(m.overflow<=1,JSON.stringify(m));
  }
  await other.waitForFunction(()=>players.find(p=>p.id==='player-1')?.sheet?.parsed?.notes?.entries?.some(n=>n.text==='Заметка в обновлённом досье'));
  assert.ok(h.database().players.find(p=>p.id==='player-1').sheet.parsed.notes.entries.some(n=>n.text==='Заметка в обновлённом досье'),'edited dossier is persisted, not only visible locally');
  assert.equal(Number(h.database().players.find(p=>p.id==='player-1').sheet.parsed.initiativeBonus.value),3,'regrouped profile field still saves');
  console.log('PASS dossier: transparent backdrop, header initiative saves, two weapon columns, contained controls and viewport fit from 320 to 1440px; eight relics in D2/D20 checked when dice playback is enabled');
};
