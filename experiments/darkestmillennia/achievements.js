'use strict';

// One permanent starting point per unique goal. Keep the IDs stable when tuning targets.
const basePoints=5;
const goals=[];
function group(category,stat,art,description,targets){
  let tier=0;
  for(const [target,title] of targets){
    goals.push({id:stat+'.'+(++tier),category,stat,art,target,title,
      description:description.replace('#',target.toLocaleString('en-US'))});
  }
}
group('Stages','stage','TeleExit','Clear stage #.',[
  [1,'First light'],[2,'Red portal'],[3,'Omega down'],[5,'Holding the line'],
  [8,'Deep orbit'],[12,'Long haul'],[16,'Event horizon'],[20,'No turning back'],
  [25,'Last frontier'],[30,'Beyond the rim'],[40,'Into the void'],[50,'Daybreak']
]);
// Required ranks are checked on portal entry. A restriction must hold all
// the way through the clear. Activations count only during that same fight.
const builds=[
  ['precision','Sharpshooter','AccuracyIcon','Clear stage 4+ with only Precision skills. Enter with Accuracy 6+.',
    (g,s)=>s.Accuracy>=6&&onlyBranch(g,0)],
  ['agility','Speed demon','FireRateIcon','Clear stage 4+ with only Agility skills. Enter with Fire Rate 6+.',
    (g,s)=>s.FireRate>=6&&onlyBranch(g,1)],
  ['power','Broadside','BurstIcon','Clear stage 4+ with only Power skills. Enter with Burst 6+.',
    (g,s)=>s.Burst>=6&&onlyBranch(g,2)],
  ['salvo','Missile cruiser','MissileBurstIcon','Enter stage 4+ with Homing Missiles 4+ and Missile Burst 5+. Land a missile and clear without Burst.',
    (g,s)=>s.HomingMissiles>=4&&s.MissileBurst>=5&&g.actions.missile&&!g.s.Burst],
  ['glass','Glass cannon','CriticalsIcon','Enter stage 4+ with Accuracy, Criticals and Pierce at 5+ each. Clear without Burst or Guardian.',
    (g,s)=>s.Accuracy>=5&&s.Criticals>=5&&s.Pierce>=5&&!g.s.Burst&&!g.s.Guardian],
  ['fleet','Fleet commander','SentryGunIcon','Enter stage 4+ with Guardian and Sentry Gun at 2+ each. Deploy a sentry and clear without firing your main gun.',
    (g,s)=>s.Guardian>=2&&s.SentryGun>=2&&g.used.includes('SentryGun')&&!g.fired],
  ['twin','Twin suns','CrossfireIcon','Enter stage 4+ with Shards 3+ and Crossfire. Fire Laser with a sentry deployed, then clear.',
    (g,s)=>s.Crossfire&&s.Shards>=3&&g.actions.crossfire],
  ['storm','Thunderhead','KnockbackIcon','Enter stage 4+ with Knockback 3+ and Frenzy. Use Shockwave during Frenzy and clear.',
    (g,s)=>s.Knockback>=3&&s.Frenzy&&g.actions.storm],
  ['blink','Afterburn','BackfireIcon','Enter stage 4+ with Backfire 3+. Teleport twice and clear without losing life.',
    (g,s)=>s.Backfire>=3&&g.actions.Teleport>=2&&!g.tookDamage],
  ['gravity','Blackout','RuinIcon','Enter stage 4+ with Ruin and High Voltage. Create a Gravity Well and clear.',
    (g,s)=>s.Ruin&&s.HighVoltage&&g.actions.well],
  ['void','Ghost ship','VoidShiftIcon','Enter stage 4+ with Nanobots 2+ and Void Shift. Trigger Void Shift and clear.',
    (g,s)=>s.VoidShift&&s.Nanobots>=2&&g.actions.block],
  ['demolition','Sapper','PillageIcon','Enter stage 4+ with Siege 5+ and Pillage 3. Destroy 6 bases and clear without Shockwave.',
    (g,s)=>s.Siege>=5&&s.Pillage>=3&&g.actions.bases>=6&&!g.s.Shockwave]
];
function onlyBranch(g,index){
  return layout.every((names,i)=>i===index||names.every(id=>!g.s[id]));
}
for(const [stat,title,art,description] of builds)group('Builds',stat,art,description,[[1,title]]);

group('Career','clears','Player','Clear # stages across all runs.',[
  [10,'Ten crossings'],[50,'Pathfinder'],[150,'Vanguard'],[500,'Endless watch']
]);
group('Career','kills','Small Death','Defeat # enemies across all runs.',[
  [100,'Crowd control'],[500,'Thin their ranks'],[2500,'Machine breaker'],[10000,'Scrap planet']
]);
group('Career','bases','BaseDeath','Destroy # bases across all runs.',[
  [50,'Demolition crew'],[250,'Siege veteran'],[1000,'Wrecking ball'],[5000,'Scorched earth']
]);
for(const [name,label,count,title] of [
  ['Critter','drones',250,'Swarm control'],['Seeker','Seekers',100,'Lost signal'],
  ['PatrolBot','Patrol Bots',75,'Off duty'],['BurrowDrone','Burrow Drones',50,'Dig deep'],
  ['GuardBot','Guard Bots',50,'Guard down'],['Enforcer','Enforcers',50,'Outlaw'],
  ['StaticFieldBot','Static Field Bots',40,'Radio silence'],['Splitter','Splitters',40,'Divide and conquer'],
  ['Shuriken','Shuriken',25,'Catch these'],['OmegaCore','Omega Cores',10,'Core collector']
])group('Targets',name,name,'Defeat # '+label+' across all runs.',[[count,title]]);
group('Targets','cannons','CannonBase','Destroy # Cannon bases across all runs.',[[30,'Guns silent']]);
group('Targets','elite','Seeker+','Defeat # elite (+) enemies across all runs.',[[100,'Giant slayer']]);

for(const [stat,title,art,description,target] of [
  ['Laser','Light show','LaserIcon','Fire the Laser # times.',20],
  ['Frenzy','Adrenaline','FrenzyIcon','Activate Frenzy # times.',20],
  ['Teleport','Blink','TeleportIcon','Teleport # times.',50],
  ['Shockwave','Ripples','ShockwaveIcon','Release # Shockwaves.',50],
  ['SentryGun','Field engineer','SentryGunIcon','Deploy # Sentry Guns.',25],
  ['crit','Dead center','CriticalsIcon','Land # critical hits.',250],
  ['pierce','Through and through','PierceIcon','Pierce enemies # times.',250],
  ['split','Divide by two','SplitterShellsIcon','Trigger Splitter Shells # times.',100],
  ['missile','Target locked','HomingMissilesIcon','Hit enemies or bases with # homing missiles.',100],
  ['siege','Chain reaction','SiegeIcon','Trigger # Siege bursts from destroyed bases.',100],
  ['block','Force field','PhaseShieldIcon','Block # hits with Phase Shield.',100],
  ['well','Singularity','GravityWellIcon','Create # Gravity Wells.',25]
])group('Arsenal',stat,art,description+' Counts across runs.',[[target,title]]);

group('Records','score','LevelUp','Score # points in one run.',[
  [100000,'Six figures'],[1000000,'Millionaire'],[5000000,'High roller'],[25000000,'Off the charts']
]);
group('Records','level','SkillPoint','Reach pilot level # in one run.',[
  [5,'Cadet'],[15,'Ace'],[30,'Commander']
]);
group('Records','runKills','Crosshair','Defeat # enemies in one run.',[[100,'Centurion'],[500,'One ship army']]);
group('Records','hearts','Heart','Collect # hearts in one run.',[[5,'Vital signs'],[15,'Second wind']]);
group('Records','drops','SkillPoint','Collect # skill point pickups in one run.',[[5,'Treasure hunter']]);

for(const [stat,title,art,description,target=1] of [
  ['clean','Untouched','PhaseShield','Clear a stage without losing life.'],
  ['streak','Perfect flight','VoidShiftIcon','Clear # consecutive stages without losing life.',3],
  ['quick','Afterburner','FireRateIcon','Clear a stage in 12 seconds or less.'],
  ['rush','Blitz','BackfireIcon','Clear stage 5 or later in 30 seconds or less.'],
  ['clutch','On the brink','Heart','Clear a stage with 5 life or less before portal healing.'],
  ['stock','Stock model','Player','Clear stage 1 without buying any skills.'],
  ['passive','Hands off','GuardianIcon','Clear stage 4 or later without activating a skill.'],
  ['pacifist','Supporting cast','SentryGunIcon','Clear stage 4 or later without firing the main gun.'],
  ['combo','Full arsenal','CrossfireIcon','Activate all # different active skills in a single stage.',5],
  ['bossClean','Untouchable','OmegaCore','Clear the Omega Core stage without losing life.'],
  ['bossRush','Overload','OmegaExplode','Clear the Omega Core stage in 15 seconds or less.'],
  ['solo','Specialist','AccuracyIcon','Clear stage 5 with skills in exactly one branch.']
])group('Challenges',stat,art,description,[[target,title]]);

const byStat=new Map();
for(const goal of goals){
  if(!byStat.has(goal.stat))byStat.set(goal.stat,[]);
  byStat.get(goal.stat).push(goal);
}

function recordProgress(g,key,value=1,highest=false){
  if(g.portalAge<0&&['bases','Teleport','block','well','missile'].includes(key)){
    g.actions[key]=(g.actions[key]||0)+value;
  }
  const stats=profile.stats;
  const before=stats[key]||0;
  const after=highest?Math.max(before,value):before+value;
  if(after===before)return;
  stats[key]=after;
  for(const goal of byStat.get(key)||[]){
    if(after<goal.target||profile.earned.includes(goal.id))continue;
    profile.earned.push(goal.id);
    g.earned.push(goal.id);
    announcements.push(goal);
  }
}

function enemyDefeated(g,e){
  if(isBase(e)){
    recordProgress(g,'bases');
    if(e.name==='Cannon')recordProgress(g,'cannons');
    if(g.s.Siege)recordProgress(g,'siege');
  }else{
    recordProgress(g,'kills');
    recordProgress(g,'runKills',++g.runKills,true);
    if(byStat.has(e.name))recordProgress(g,e.name);
    if(e.plus)recordProgress(g,'elite');
  }
  recordProgress(g,'score',g.score,true);
}
function stageCleared(g){
  const n=g.stage, seconds=(g.time-g.stageStart)/FPS;
  g.cleared=n;
  recordProgress(g,'stage',n,true);
  recordProgress(g,'clears');
  if(g.tookDamage)g.streak=0;
  else{
    recordProgress(g,'clean');
    recordProgress(g,'streak',++g.streak,true);
    if(n===3)recordProgress(g,'bossClean');
  }
  if(seconds<=12)recordProgress(g,'quick');
  if(n>=5&&seconds<=30)recordProgress(g,'rush');
  if(n===3&&seconds<=15)recordProgress(g,'bossRush');
  if(g.hero.hp<=5)recordProgress(g,'clutch');
  if(n>=4&&!g.used.length)recordProgress(g,'passive');
  if(n>=4&&!g.fired)recordProgress(g,'pacifist');
  const branches=layout.filter(ids=>ids.some(id=>g.s[id])).length;
  if(n===1&&!branches)recordProgress(g,'stock');
  if(n===5&&branches===1)recordProgress(g,'solo');
  if(n>=4)for(const [key,,,,qualifies] of builds){
    if(qualifies(g,g.loadout))recordProgress(g,key);
  }
}
