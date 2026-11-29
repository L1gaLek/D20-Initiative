import {skills} from './catalog.mjs?v=20261129-expanded-1';
// Rebuild training chronologically: later class expertise cannot invalidate an
// earlier feat, and later automatic expertise avoids skills already doubled.
export function createTraining(race,cls,background,randomFor){
  const ordered=(items,key)=>{const copy=[...items],random=randomFor(key);for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;};
  return (level,steps=[])=>{
    const trained=new Set(),expert=new Set();
    const add=(key,tag)=>{if(trained.has(key)){const replacement=ordered(Object.keys(skills).filter(k=>!trained.has(k)),tag)[0];if(replacement)trained.add(replacement);}else trained.add(key);};
    for(const key of [...background.skills,...race.skills||[]])add(key,'base-'+key);
    for(const key of ordered(cls.skills.filter(k=>!trained.has(k)),'class').slice(0,cls.skillCount))trained.add(key);
    for(const key of ordered(Object.keys(skills).filter(k=>!trained.has(k)),'racial').slice(0,race.extraSkills||0))trained.add(key);
    const a=cls.archetype,c=cls.subclassChoices;
    for(let at=1;at<=level;at++){
      if(a&&at===cls.subclassAt){
        const known=a.id==='knowledge'?[c.knowledge1,c.knowledge2]:[];
        const chosen=['natureSkill','orderSkill','peaceSkill','samuraiSkill','feySkill','arcaneSkill'].map(k=>c[k]).filter(Boolean);
        for(const key of [...a.bonusSkills||[],...known,...chosen])add(key,'sub-'+key);
        if(a.id==='lore')for(const key of ordered(Object.keys(skills).filter(k=>!trained.has(k)),'lore').slice(0,3))trained.add(key);
        for(const key of [...a.expertise||[],...known])expert.add(key);
      }
      for(const [when,key]of a?.bonusSkillsAt||[])if(at===when)add(key,'grant-'+key);
      for(const [when,key]of a?.expertiseAt||[])if(at===when)expert.add(key);
      const count=cls.id==='rogue'&&[1,6].includes(at)?2:cls.id==='bard'&&[3,10].includes(at)?2:0;
      for(const key of ordered([...trained].filter(k=>!expert.has(k)),'expert-'+at).slice(0,count))expert.add(key);
      for(const step of steps)if(step.level===at&&!step.error){for(const key of step.selection.skills||[])trained.add(key);if(step.selection.choices?.expertise)expert.add(step.selection.choices.expertise);}
    }
    return {trained:[...trained],expert:[...expert]};
  };
}
