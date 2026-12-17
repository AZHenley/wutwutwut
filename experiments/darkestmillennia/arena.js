'use strict';
const frames={"OmegaCrawler": [0, 0, 34, 63],
"OmegaCrawlerSpawn": [38, 0, 48, 48],
"OmegaMissileTrail": [90, 0, 9, 21],
"OmegaCharge": [103, 0, 3, 99],
"OmegaPulse": [110, 0, 21, 36],
"OmegaMissile": [135, 0, 18, 41],
"OmegaCore": [157, 0, 153, 160],
"Bullet8": [314, 0, 9, 12],
"Crosshair": [327, 0, 65, 65],
"Node": [396, 0, 23, 23],
"Node+": [423, 0, 90, 90],
"Splitter": [517, 0, 48, 48],
"Splitter+": [569, 0, 105, 105],
"StaticFieldBot": [678, 0, 57, 58],
"StaticFieldBot+": [739, 0, 142, 143],
"Enforcer": [885, 0, 38, 41],
"Enforcer+": [0, 164, 109, 113],
"GuardBot": [113, 164, 44, 45],
"GuardBot+": [161, 164, 112, 114],
"BurrowDrone": [277, 164, 24, 56],
"BurrowDrone+": [305, 164, 93, 137],
"PatrolBot": [402, 164, 37, 58],
"PatrolBot+": [443, 164, 108, 136],
"Seeker": [555, 164, 36, 55],
"Seeker+": [595, 164, 109, 134],
"Critter": [708, 164, 47, 41],
"Critter+": [759, 164, 130, 121],
"GravExplode": [893, 164, 107, 107],
"GravPull": [1004, 164, 5, 29],
"GravCore": [0, 305, 164, 164],
"Bullet7": [168, 305, 3, 18],
"Bullet6": [175, 305, 15, 10],
"Bullet5": [194, 305, 3, 16],
"Bullet4": [201, 305, 17, 27],
"Bullet3": [222, 305, 22, 8],
"Bullet2": [248, 305, 14, 12],
"ShurikenDeath": [266, 305, 56, 56],
"GainSkillPoint": [326, 305, 59, 69],
"ShurikenTrail": [389, 305, 3, 19],
"Shuriken": [396, 305, 50, 50],
"ShurikenBase": [450, 305, 65, 65],
"ShurikenBaseFlash": [519, 305, 65, 65],
"CannonHit": [588, 305, 38, 38],
"CannonShot": [630, 305, 9, 39],
"CannonBase": [643, 305, 65, 86],
"CannonBaseFlash": [712, 305, 65, 86],
"Heal": [781, 305, 58, 58],
"LevelUp2": [843, 305, 92, 92],
"LevelUp": [0, 473, 147, 95],
"Splitter Death": [151, 473, 76, 72],
"SplitterBase": [231, 473, 65, 65],
"SplitterBaseFlash": [300, 473, 65, 65],
"StaticActive": [369, 473, 83, 83],
"StaticFieldBotBase": [456, 473, 65, 65],
"StaticFieldBotBaseFlash": [525, 473, 65, 65],
"EnforcerBase": [594, 473, 65, 65],
"EnforcerBaseFlash": [663, 473, 65, 65],
"BurrowDroneBase": [732, 473, 65, 65],
"BurrowDroneBaseFlash": [801, 473, 65, 65],
"BurrowDroneBurrow": [870, 473, 52, 52],
"GuardBotBase": [926, 473, 65, 65],
"GuardBotBaseFlash": [0, 572, 65, 65],
"PatrolBotBase": [69, 572, 65, 65],
"PatrolBotBaseFlash": [138, 572, 65, 65],
"TeleExit": [207, 572, 67, 68],
"MissileExplode": [278, 572, 81, 81],
"Shockwave": [363, 572, 66, 66],
"Split": [433, 572, 26, 29],
"Pierce": [463, 572, 16, 34],
"Crit": [483, 572, 27, 26],
"SeekerBase": [514, 572, 65, 65],
"SeekerBaseFlash": [583, 572, 65, 65],
"BaseDeath": [652, 572, 57, 57],
"Small Death": [713, 572, 47, 47],
"CritterBase": [764, 572, 65, 65],
"CritterBaseFlash": [833, 572, 65, 65],
"Heart": [902, 572, 38, 38],
"Bullet1": [944, 572, 16, 16],
"SentryGun": [964, 572, 30, 42],
"Nanobots": [0, 657, 58, 56],
"PhaseShield": [62, 657, 74, 74],
"Player": [140, 657, 80, 40],
"Guardian": [224, 657, 33, 36],
"SkillPoint": [261, 657, 38, 38],
"TeleStart": [303, 657, 80, 80],
"LaserIcon": [387, 657, 66, 66],
"ShockwaveIcon": [457, 657, 66, 66],
"FrenzyIcon": [527, 657, 66, 66],
"TeleportIcon": [597, 657, 66, 66],
"Missile": [667, 657, 13, 38],
"AccuracyIcon": [684, 657, 66, 66],
"HomingMissilesIcon": [754, 657, 66, 66],
"ShardsIcon": [824, 657, 66, 66],
"MissileBurstIcon": [894, 657, 66, 66],
"PierceIcon": [0, 741, 66, 66],
"FireRateIcon": [70, 741, 66, 66],
"BurstIcon": [140, 741, 66, 66],
"CriticalsIcon": [210, 741, 66, 66],
"BackfireIcon": [280, 741, 66, 66],
"UnbreakableWillIcon": [350, 741, 66, 66],
"SplitterShellsIcon": [420, 741, 66, 66],
"KnockbackIcon": [490, 741, 66, 66],
"SiegeIcon": [560, 741, 66, 66],
"GuardianIcon": [630, 741, 66, 66],
"GravityWellIcon": [700, 741, 66, 66],
"ElectricZoneIcon": [770, 741, 66, 66],
"RuinIcon": [840, 741, 66, 66],
"HighVoltageIcon": [910, 741, 66, 66],
"PillageIcon": [0, 811, 66, 66],
"PhaseShieldIcon": [70, 811, 66, 66],
"PhotonCollapseIcon": [140, 811, 66, 66],
"CrystalArmorIcon": [210, 811, 66, 66],
"BurrowExplode": [280, 811, 97, 96],
"VoidShiftIcon": [381, 811, 66, 66],
"NanobotsIcon": [451, 811, 66, 66],
"SniperShotIcon": [521, 811, 66, 66],
"SentryGunIcon": [591, 811, 66, 66],
"PlasmaGrenadeIcon": [661, 811, 66, 66],
"CrossfireIcon": [731, 811, 66, 66],
"TrinityBombIcon": [801, 811, 66, 66],
"PillageFX": [871, 811, 70, 83],
"OmegaMineCreate": [945, 811, 63, 63],
"OmegaMineExplode": [0, 911, 30, 30],
"OmegaMinePulse": [34, 911, 27, 27],
"OmegaMine": [65, 911, 45, 44],
"OmegaCharge2": [114, 911, 129, 129],
"OmegaExplode": [247, 911, 117, 122],
"OmegaShock": [368, 911, 93, 93]};

const branches = ['Precision','Agility','Power'];
// Each column follows the original skill tree from top to bottom.
const layout = [
 ['Accuracy','Pierce','HomingMissiles','Laser','MissileBurst','Shards','SentryGun','PlasmaGrenade','SniperShot','TrinityBomb','Crossfire'],
 ['FireRate','Criticals','Frenzy','Teleport','UnbreakableWill','Backfire','Guardian','ElectricZone','GravityWell','HighVoltage','Ruin'],
 ['Burst','SplitterShells','Shockwave','Siege','Knockback','Pillage','PhaseShield','CrystalArmor','PhotonCollapse','Nanobots','VoidShift']
];
const descriptions = {
 Accuracy:'Tightens your spread and adds 0.5 damage per rank.',
 Pierce:'Each rank gives shots a 5% chance to pass through a drone.',
 HomingMissiles:'Launch two seeking missiles every 12 seconds, reduced by 1 second per rank.',
 MissileBurst:'Add four fragments per rank to each missile explosion.',
 Laser:'Fire a piercing beam for 100 plus five times your damage. Higher ranks reduce the cooldown.',
 Shards:'Your laser scatters 30 energy shards plus 10 per rank.',
 SentryGun:'Deploy a sentry where you stand. Each rank increases its firing speed.',
 SniperShot:'Your sentry fires a precise shot for 5× damage. Higher ranks fire faster.',
 Crossfire:'When you use Laser, your sentry fires a beam for (100 + your damage) per rank.',
 PlasmaGrenade:'Your sentry launches an explosive plasma orb. Higher ranks speed up the cycle.',
 TrinityBomb:'Plasma releases three bursts of 4 fragments per rank. Each fragment deals 10 damage.',
 FireRate:'Add 0.5 bursts per second and 1 movement speed per rank.',
 Criticals:'Each rank adds a 3% chance of quadruple damage against drones.',
 Frenzy:'Boost speed, damage, burst and fire rate for 5s. Other active skills recharge twice as fast. Cooldown drops 3s per rank.',
 UnbreakableWill:'During Frenzy, protect up to 10% of your life per rank.',
 Teleport:'Jump to the reticle. Each rank shortens the cooldown by half a second.',
 Backfire:'Fire 10 shots plus 5 per rank behind you after teleporting.',
 Guardian:'A friendly drone joins you and fires automatically. Higher ranks increase its firing rate.',
 ElectricZone:'The link to your guardian deals 1 damage per rank every 0.2s to enemies it touches.',
 HighVoltage:'Each rank widens the link and adds another 100% of its base damage.',
 GravityWell:'Your guardian creates wells near bases. They pull in drones and deal 25 plus 25 per rank after 3.2s.',
 Ruin:'Each collapsing Gravity Well deals 50 damage per rank to nearby bases.',
 Burst:'Gain 5 maximum life per rank. Every two ranks add a shot to each burst.',
 SplitterShells:'Each rank adds a 4% chance of splitting a hit into two shots.',
 Siege:'Deal 5% more damage to bases per rank and release a burst when they fall.',
 Pillage:'Each destroyed base has a 10% chance to restore 1 life per rank.',
 Shockwave:'Release a ring of 40 shots plus 10 per rank. Each rank cuts the cooldown by a second.',
 Knockback:'Push drones away with Shockwave and deal 5 extra damage per rank.',
 PhaseShield:'Block one hit. Your shield regenerates in 9 seconds minus 1 per rank.',
 PhotonCollapse:'A broken shield fires 12 shots plus 3 per Siege rank. Each extra Photon Collapse rank adds 6 shots.',
 VoidShift:'When your shield breaks, stay invulnerable for 1 second per rank.',
 CrystalArmor:'Take 1 less damage per rank, down to a minimum of 1.',
 Nanobots:'Repair one thirtieth of your maximum life per rank when a portal opens.'
};
const displayName = id => id === 'Critter' ? 'Drone' : id.replace(/([a-z])([A-Z])/g,'$1 $2');
const activeKeys = {Laser:'R',Frenzy:'F',Teleport:'T',Shockwave:'E',SentryGun:'G'};
const activeSkills = Object.keys(activeKeys);
const cooldown = (s,id) => ({Laser:26-2*s.Laser, Frenzy:45-3*s.Frenzy, Teleport:8-s.Teleport/2, Shockwave:15-s.Shockwave, SentryGun:10})[id];
const skills = {"Accuracy": {"max": 15, "parents": []},
"HomingMissiles": {"max": 10, "parents": ["Accuracy"]},
"MissileBurst": {"max": 10, "parents": ["HomingMissiles"]},
"Laser": {"max": 10, "parents": ["Accuracy", "Pierce"]},
"Shards": {"max": 10, "parents": ["Laser"]},
"Pierce": {"max": 10, "parents": []},
"FireRate": {"max": 15, "parents": []},
"Frenzy": {"max": 10, "parents": ["FireRate"]},
"UnbreakableWill": {"max": 10, "parents": ["Frenzy"]},
"Teleport": {"max": 10, "parents": ["FireRate"]},
"Backfire": {"max": 10, "parents": ["Teleport"]},
"Criticals": {"max": 10, "parents": []},
"Burst": {"max": 15, "parents": []},
"Siege": {"max": 10, "parents": ["SplitterShells"]},
"SplitterShells": {"max": 10, "parents": ["Burst"]},
"Shockwave": {"max": 10, "parents": ["Burst"]},
"Knockback": {"max": 10, "parents": ["Shockwave"]},
"Guardian": {"max": 5, "parents": ["FireRate"]},
"ElectricZone": {"max": 3, "parents": ["Guardian"]},
"HighVoltage": {"max": 3, "parents": ["ElectricZone"]},
"GravityWell": {"max": 3, "parents": ["Guardian"]},
"Ruin": {"max": 3, "parents": ["GravityWell"]},
"PhaseShield": {"max": 5, "parents": ["Burst"]},
"Pillage": {"max": 3, "parents": ["Siege"]},
"CrystalArmor": {"max": 3, "parents": ["PhaseShield"]},
"Nanobots": {"max": 3, "parents": ["CrystalArmor"]},
"PhotonCollapse": {"max": 3, "parents": ["PhaseShield"]},
"VoidShift": {"max": 3, "parents": ["PhotonCollapse"]},
"SniperShot": {"max": 5, "parents": ["SentryGun"]},
"PlasmaGrenade": {"max": 3, "parents": ["SentryGun"]},
"TrinityBomb": {"max": 3, "parents": ["PlasmaGrenade"]},
"SentryGun": {"max": 3, "parents": ["Accuracy"]},
"Crossfire": {"max": 3, "parents": ["SniperShot"]}};
const stats = {"Critter": {"life": 1, "speed": 14, "damage": 2, "score": 50},
"Crawler": {"life": 1, "speed": 50, "damage": 5, "score": 0},
"Seeker": {"life": 3, "speed": 50, "damage": 2, "score": 200},
"PatrolBot": {"life": 12, "speed": 26, "damage": 3, "score": 400},
"BurrowDrone": {"life": 60, "speed": 21, "damage": 5, "score": 800},
"GuardBot": {"life": 80, "speed": 25, "damage": 3, "score": 100},
"Enforcer": {"life": 35, "speed": 36, "damage": 5, "score": 1000},
"StaticFieldBot": {"life": 125, "speed": 25, "damage": 5, "score": 1200},
"Splitter": {"life": 55, "speed": 45, "damage": 5, "score": 1800},
"Node": {"life": 1, "speed": 35, "damage": 2, "score": 400},
"Shuriken": {"life": 85, "speed": 55, "damage": 10, "score": 3000},
"OmegaCore": {"life": 25, "speed": 50, "damage": 50, "score": 500000},
"CritterBase": {"life": 35, "score": 500},
"SeekerBase": {"life": 150, "score": 2000},
"PatrolBotBase": {"life": 250, "score": 4000},
"BurrowDroneBase": {"life": 350, "score": 7500},
"GuardBotBase": {"life": 450, "score": 10000},
"EnforcerBase": {"life": 550, "score": 15000},
"StaticFieldBotBase": {"life": 650, "score": 20000},
"SplitterBase": {"life": 800, "score": 25000},
"CannonBase": {"life": 500, "score": 10000},
"ShurikenBase": {"life": 1000, "score": 30000}};

// Simulation coordinates and timers use the 600 x 500, 25 fps Flash stage.
const FPS=25, TAU=Math.PI*2, RAD=Math.PI/180;
const {sin,cos,atan2,abs,floor,ceil,round,min,max,hypot}=Math;
const roll=(n=1)=>Math.random()*n, pick=a=>a[floor(roll(a.length))];
const clamp=(x,lo,hi)=>min(hi,max(lo,x));
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const angle=(a,b)=>atan2(b.y-a.y,b.x-a.x);
const offset=(p,a,r)=>({x:p.x+cos(a)*r,y:p.y+sin(a)*r});
function step(p,r,a=p.a){p.x+=cos(a)*r; p.y+=sin(a)*r}
function turn(p,q,degrees){
  const d=angle(p,q)-p.a, cap=degrees*RAD;
  p.a+=clamp(atan2(sin(d),cos(d)),-cap,cap);
}
function bound(p){p.x=clamp(p.x,5,595);p.y=clamp(p.y,5,467)}
function segmentDistance(p,a,b){
  const u=b.x-a.x,v=b.y-a.y;
  const t=clamp(((p.x-a.x)*u+(p.y-a.y)*v)/(u*u+v*v||1),0,1);
  return hypot(p.x-a.x-u*t,p.y-a.y-v*t);
}
// Guard Bots keep a reference to their assigned base in the same save field.
const isBase=e=>e.base===true;
const portal={x:300,y:235};
const regular=['Critter','Seeker','PatrolBot','BurrowDrone','GuardBot','Enforcer','StaticFieldBot','Splitter'];
const rates=[40,80,105,180,95,100,175,140,75,140];
const types=[...regular,'Cannon','Shuriken'];
const levelPositions=[[300,50],[200,350],[500,450],[250,450],[400,150],[100,50],[300,375],[400,150]];
const rankNames=['Peon','Militia','Soldier','Knight','Hero','Champion','Master','Legend','Demigod','Mythical'];

class Arena {
  constructor(sound=()=>{}){
    this.sound=sound;
    this.hero={x:300,y:120,vx:0,vy:0,a:Math.PI/2,hp:50};
    this.s=Object.fromEntries(Object.keys(skills).map(k=>[k,0]));
    this.cd=Object.fromEntries(activeSkills.map(k=>[k,0]));
    this.selected=null;
    this.stage=0;this.points=startingPoints();
    this.loadout={};this.actions={};
    this.cleared=0;this.runKills=0;this.pickups=0;this.streak=0;this.earned=[];
    this.stageStart=0;this.tookDamage=false;this.fired=false;this.used=[];
    this.level=1;this.xp=0;this.next=100;this.score=0;
    this.time=0;this.portalAge=0;this.healPrice=1;
    this.frenzy=0;this.shieldDelay=0;this.phase=0;this.slow=0;
    this.flash=0;this.delay=0;this.homing=50;
    this.units=[];this.bases=[];this.shots=[];this.items=[];this.fx=[];
    this.mines=[];this.nests=[];this.wells=[];
    this.damageTaken={};this.kills={};this.destroyed={};this.hearts=0;
    this.dead=false;this.deathAge=0;
  }
  get maxHP(){return 50+this.s.Burst*5}
  get speed(){return max(1,(15+this.s.FireRate+(this.frenzy?5:0))/(1+this.slow))}
  get damage(){return 3+this.s.Accuracy/2+(this.frenzy?3:0)}
  get shield(){return this.s.PhaseShield>0 && this.shieldDelay===0}
  get rank(){
    const value=this.score+this.stage**2*500;
    return rankNames[[1,5,15,50,100,200,300,400,500,Infinity].findIndex(n=>value<n*10000)];
  }
  available(id){return skills[id].parents.every(k=>this.s[k]>0)}
  spend(id){
    if(!this.points || !this.available(id) || this.s[id]>=skills[id].max)return false;
    this.s[id]++;this.points--;this.sound(4);
    if(id==='Burst')this.hero.hp+=5;
    if(activeKeys[id] && !this.selected)this.selected=id;
    return true;
  }
  heal(){
    if(this.points<this.healPrice || this.hero.hp>=this.maxHP)return;
    this.hero.hp=min(this.maxHP,this.hero.hp+25);
    this.points-=this.healPrice++;this.sound(9);
  }
  effect(name,p,scale=1,life=10,a=0){
    this.fx.push({name,x:p.x,y:p.y,a,scale,age:0,life});
  }
  // Stage generator uses reflected pairs of bases on the original 20px grid.
  startStage(){
    const L=++this.stage;
    this.stageStart=this.time;this.tookDamage=false;this.fired=false;this.used=[];
    this.loadout={...this.s};this.actions={};
    this.portalAge=-1;this.homing=50;this.sound(20);
    this.effect('wave',portal,320,16);
    this.shots=[];this.mines=[];this.nests=[];this.wells=[];
    for(const k of activeSkills)this.cd[k]=0;
    if(L===3){this.spawn('OmegaCore',300,75);return}
    regular.forEach((name,i)=>{if(L%(i+2)===0)this.spawn(name,...levelPositions[i],true)});
    const limit=clamp(min(L+7+L*L/60,L*3),4,30);
    const occupied=new Set();
    for(let attempt=0;attempt<20 && this.bases.length<min(8,max(L,4));attempt++){
      let budget=floor(L*L/3.5)+5*L+10*this.level+5;
      const flip=roll()<.5;
      for(let i=0;i<limit && budget>=2 && this.bases.length<=limit;i++){
        const count=i && (i!==1||L<5) && roll()<.72 ? 2:1;
        const points=ceil(roll(budget/(2.5+count)))+ceil(roll(L/1.5));
        budget-=points;
        let kind=0;
        if(points>45 && count===1 && L>8 && roll()<.45)kind=9;
        else if(points>25*count && L>5 && roll()<.7)kind=7;
        else if(points>20*count && L>6 && roll()<.5)kind=6;
        else if(points>17*count && L>5 && roll()<.6)kind=5;
        else if(points>14*count && L>4 && roll()<.45)kind=4;
        else if(points>12*count && L>4 && roll()<.4)kind=3;
        else if(points+roll(5)>11*count && L>3 && roll(3-count)<.75)kind=8;
        else if(points>7*count && L>2 && roll()<.5)kind=2;
        else if(points>3*count && L>1 && roll()<.55)kind=1;
        else if(points<=count)continue;
        for(let retry=0;retry<30;retry++){
          const x=15+floor(roll(14)), y=11+floor(roll(11));
          const coords=count===1 ? [flip?[14,floor(roll(22))]:[floor(roll(29)),11]]
            : flip ? [[x,y],[28-x,y]] : [[x,y+.5],[x,21.5-y]];
          if(coords.some(([a,b])=>occupied.has(a+','+floor(b)) || hypot(a-14,b-10.5)<1.6))continue;
          for(const [a,b] of coords){
            occupied.add(a+','+floor(b));
            const name=types[kind],data=stats[name+'Base'];
            const hp=min(data.life+45*(L-1),L*50+25),score=floor(data.score*(1+L/10));
            const rate=max(25,rates[kind]-[floor(L/2),L,L,L,L,2*L,2*L,3*L,L,L][kind]);
            this.bases.push({base:true,name,x:a*20+20,y:b*20+25,hp,max:hp,score,rate,t:100,r:12,xp:ceil(Math.sqrt(score))});
          }
          break;
        }
      }
    }
  }
  spawn(name,x,y,plus=false,a=roll(TAU)){
    if(this.units.length>=120)return;
    const d=stats[name],L=this.stage;
    let hp=['Critter','Node','Crawler'].includes(name)?1:d.life+2*L;
    if(name==='GuardBot'||name==='StaticFieldBot')hp+=L;
    let speed=d.speed+floor(L/4)+(name==='Critter'?L/4:0);
    let damage=d.damage+floor(L/5),score=floor(d.score*(1+L/10)),xp=ceil(Math.sqrt(score)/5);
    if(plus){hp=(hp+15)*3+20*L;score=(score+250)*10;damage=(damage+1)*3;xp=xp*20+5*L;speed+=5}
    const u={name,x,y,plus,a,hp,max:hp,score,xp,damage,speed:speed/10,r:plus?17:8,t:0};
    if(name==='Seeker'||name==='Crawler')u.a=angle(u,this.hero)+roll(.7)-.35;
    if(name==='Enforcer')u.a=round(a/(Math.PI/2))*Math.PI/2;
    if(name==='Critter')u.t=floor(roll(100));
    if(name==='Shuriken'){u.turn=-20*RAD;u.rate=.00085+roll(.0035)}
    if(name==='OmegaCore')Object.assign(u,{a:Math.PI/2,r:26,t:100,delay:25,pulses:5,burst:5});
    if(name==='StaticFieldBot'||name==='BurrowDrone')u.dest={x:40+roll(520),y:40+roll(390)};
    this.units.push(u);
    return u;
  }
  hurt(amount,name){
    if(this.dead||this.phase)return;
    const p=this.hero,s=this.s;
    if(this.shield){
      recordProgress(this,'block');
      this.shieldDelay=(9-s.PhaseShield)*25;this.sound(38);
      this.effect('wave',p,38);
      if(s.PhotonCollapse)this.siege(p,6*(s.PhotonCollapse-1));
      this.phase=s.VoidShift*FPS;
      return;
    }
    const floorHP=this.frenzy?min(p.hp,ceil(this.maxHP*s.UnbreakableWill/10)):0;
    const loss=min(p.hp-floorHP,max(1,amount-s.CrystalArmor));
    this.damageTaken[name]=(this.damageTaken[name]||0)+loss;
    if(loss>0)this.tookDamage=true;
    p.hp-=loss;this.flash=6;this.sound(28);
    if(p.hp<=0){this.dead=true;this.killer=name;this.sound(25)}
  }
  reap(){
    // Filter before awarding kills so fragments can spawn in the freed slots.
    const removed=[...this.units,...this.bases].filter(e=>e.hp<=0);
    this.units=this.units.filter(e=>e.hp>0);
    this.bases=this.bases.filter(e=>e.hp>0);
    for(const e of removed){
      const key=e.name==='Node'?'Splitter':e.name, base=isBase(e),record=base?this.destroyed:this.kills;
      record[key]=(record[key]||0)+1;
      this.score+=e.score;this.xp+=e.xp;
      enemyDefeated(this,e);
      this.effect(base?'BaseDeath':e.name==='OmegaCore'?'OmegaExplode':'Small Death',e,e.plus?3:1.7);
      this.sound(base?7:3);
      if(base){
        const hp=round(100*this.hero.hp/this.maxHP);
        const item=roll()<.04+.001*(100-hp)?'Heart':roll()<.0004*hp+.02?'SkillPoint':null;
        if(item)this.items.push({x:e.x,y:e.y,name:item,life:item==='Heart'?850:1100});
        if(this.s.Pillage && roll()<.1)this.hero.hp=min(this.maxHP,this.hero.hp+this.s.Pillage);
        if(this.s.Siege)this.siege(e);
      }else if(e.name==='Splitter'){
        for(let i=0;i<4;i++)this.spawn('Node',e.x,e.y,e.plus,e.a+i*TAU/4);
      }else if(e.name==='BurrowDrone'){
        this.effect('BurrowExplode',e,2.5);
        if(dist(e,this.hero)<50)this.hurt(5,e.name);
        for(let i=0;i<5;i++)this.spawn('Critter',e.x,e.y,e.plus);
      }
    }
    if(this.xp>=this.next){
      this.xp-=this.next;this.next+=ceil((this.next*.15+65)/25)*25;
      this.level++;recordProgress(this,'level',this.level,true);
      this.points+=2;this.effect('LevelUp',this.hero,2,25);this.sound(8);
    }
    if(!this.dead && this.portalAge<0 && !this.units.length && !this.bases.length){
      stageCleared(this);
      this.portalAge=0;this.sound(26);this.sentry=null;
      this.nests=[];this.mines=[];
      if(this.s.Nanobots && this.hero.hp<this.maxHP){
        this.hero.hp=min(this.maxHP,this.hero.hp+floor(this.maxHP*this.s.Nanobots/30));
        this.effect('Nanobots',this.hero,2,25);
      }
    }
  }
  shot(p,a,damage,sprite='Bullet1',speed=9.5+this.speed*.2,extra={}){
    if(this.shots.length<1500)this.shots.push({x:p.x,y:p.y,a,damage,sprite,speed,t:0,...extra});
  }
  fan(p,a,count,damage,sprite,spread=TAU,speed=9){
    for(let i=0;i<count;i++)this.shot(p,a+spread*(i/count-.5),damage,sprite,speed);
  }
  siege(p,extra=0){this.effect('wave',p,45);this.fan(p,roll(TAU),12+3*this.s.Siege+extra,ceil(this.damage/2)+5,'Bullet3')}
  beam(p,target,damage){
    const a=angle(p,target),end=offset(p,a,820);
    this.effect('beam',p,1,12,a);
    for(const e of [...this.units,...this.bases]){
      if(segmentDistance(e,p,end)<e.r+5)e.hp-=damage;
    }
  }
  use(id,target){
    const s=this.s,p=this.hero;
    if(!s[id]||this.cd[id]>0||this.dead||this.portalAge>=0)return;
    this.cd[id]=cooldown(s,id)*FPS;
    if(id==='Shockwave'&&this.frenzy)this.actions.storm=true;
    if(id==='Laser'&&this.sentry&&s.Crossfire)this.actions.crossfire=true;
    recordProgress(this,id);
    if(!this.used.includes(id)){
      this.used.push(id);recordProgress(this,'combo',this.used.length,true);
    }
    if(id==='Laser'){
      this.sound(18);this.sound(21);
      this.beam(p,target,this.damage*5+100);
      if(this.sentry&&s.Crossfire)this.beam(this.sentry,target,(this.damage+100)*s.Crossfire);
      if(s.Shards)for(let i=0;i<30+10*s.Shards;i++)
        this.shot(offset(p,angle(p,target),roll(600)),roll(TAU),this.damage*3+20,'Bullet5');
    }else if(id==='Frenzy'){this.frenzy=125;this.sound(17)}
    else if(id==='Teleport'){
      this.sound(14);this.effect('TeleStart',p,2);
      this.effect('jump',p,dist(p,target),9,angle(p,target));
      p.x=target.x;p.y=target.y;bound(p);this.effect('TeleExit',p,2);
      if(s.Backfire)this.fan(p,p.a+Math.PI,10+5*s.Backfire,this.damage*2+10,'Bullet4',1.8);
    }else if(id==='Shockwave'){
      this.sound(14);this.effect('wave',p,95,16);
      this.fan(p,p.a,40+10*s.Shockwave,this.damage*3+10+this.stage/2,'Bullet3');
      if(s.Knockback)for(const u of this.units){
        if(u.name!=='OmegaCore'&&dist(p,u)<50+5*s.Knockback){
          u.hp-=5*s.Knockback;step(u,20+10*s.Knockback,angle(p,u));bound(u);
        }
      }
    }else if(id==='SentryGun'){
      this.sentry={x:p.x,y:p.y,a:p.a,t:0};this.effect('wave',p,23);this.sound(4);
    }
  }
  allies(){
    const s=this.s,p=this.hero,targets=this.units.length?this.units:this.bases;
    if(s.Guardian){
      const g=this.guardian??={x:p.x,y:p.y,a:p.a,t:0};
      g.t++;
      if(!g.base?.hp || g.base.hp<=0 || g.t%450===0)g.base=null;
      if(!g.base && this.bases.length && ((s.GravityWell&&roll()<.011)||(g.t%150===0&&roll()<.5)))g.base=pick(this.bases);
      if(g.base && s.GravityWell && dist(g,g.base)<50){
        recordProgress(this,'well');
        this.wells.push({x:g.x,y:g.y,t:0});g.base=null;this.sound(35);
      }
      const goal=g.base?offset(g.base,g.t*.14,85+abs(sin(g.t/50))*25):offset(p,p.a+sin(g.t/10)*.785,37);
      step(g,min(dist(g,goal),1.2+dist(g,goal)*.03),angle(g,goal));
      g.a=g.base?angle(g,g.base):p.a;
      if(targets.length && g.t%(round(50/(3+s.Guardian))+1)===0){
        for(let i=0;i<2;i++)this.shot(g,g.a+roll(.15)-.075,5,'Bullet6');
      }
      // Check crossings every frame, with a separate hit interval for each target.
      if(s.ElectricZone)for(const u of this.units){
        if(u.nextZap>g.t || segmentDistance(u,g,p)>=u.r+2+s.HighVoltage)continue;
        u.hp-=s.ElectricZone*(1+s.HighVoltage);
        u.nextZap=g.t+5;u.hit=3;
      }
    }
    this.wells=this.wells.filter(w=>{
      w.t++;
      for(const u of this.units)if(u.name!=='OmegaCore'&&dist(w,u)<110){
        step(u,1+2*s.GravityWell,angle(u,w));
        if(w.t===80)u.hp-=25+25*s.GravityWell;
      }
      if(w.t<80)return true;
      if(s.Ruin)for(const b of this.bases)if(dist(w,b)<100){
        b.hp-=50*s.Ruin;b.hit=4;
      }
      this.effect('GravExplode',w,4);this.sound(36);return false;
    });
    if(!targets.length)return;
    if(s.HomingMissiles && --this.homing<=0){
      this.homing=25*(12-s.HomingMissiles);
      for(const dir of [-1,1])this.shot(p,p.a+dir*.35,0,'Missile',2,{target:pick(targets)});
    }
    const g=this.sentry;
    if(!g)return;
    if(!g.target || g.target.hp<=0 || g.t%125===0)g.target=pick(targets);
    turn(g,g.target,20);g.t++;
    if(g.t%(round(25/(.5+s.SentryGun*.5))+1)===0)this.fan(g,g.a,3,10,'Bullet8',.18,12);
    if(s.SniperShot && g.t%(round(25/(1.5+s.SniperShot*.5))+1)===0)this.shot(g,g.a,5*this.damage,'Bullet7');
    if(s.PlasmaGrenade && g.t%(110-s.PlasmaGrenade*20)===0)this.shot(g,g.a,25,'OmegaPulse',6,{plasma:true});
  }
  moveShots(){
    const p=this.hero,s=this.s,remaining=[];
    for(const b of this.shots){
      if(++b.t>300)continue;
      if(b.target){
        if(b.target.hp<=0)b.target=pick(this.units)||pick(this.bases);
        if(!b.target)continue;
        b.speed=min(5,b.speed+.05);turn(b,b.target,b.speed/1.2);
      }
      const prev={x:b.x,y:b.y};
      step(b,b.speed);
      if(b.hostile){
        if(segmentDistance(p,prev,b)<8){this.hurt(b.damage,b.hostile);continue}
      }else{
        const hit=e=>e.hp>0 && e!==b.last && segmentDistance(e,prev,b)<e.r;
        const e=this.units.find(hit)||this.bases.find(hit);
        if(e){
          if(b.sprite==='Missile'){
            recordProgress(this,'missile');
            this.effect('MissileExplode',b,1.8);this.sound(15);
            this.fan(b,b.a,5+4*s.MissileBurst,this.damage+6,'Bullet2',1.5);continue;
          }
          if(b.plasma){
            this.effect('wave',b,50);
            for(const u of [...this.units,...this.bases])if(dist(u,b)<50)u.hp-=25;
            if(s.TrinityBomb)for(let i=0;i<3;i++)this.fan(b,i*TAU/3,4*s.TrinityBomb,10,'Bullet2',.7);
            continue;
          }
          const base=isBase(e),crit=!base&&roll(100)<3*s.Criticals;
          e.hp-=b.damage*(base?1+s.Siege/20:crit?4:1);
          if(crit){recordProgress(this,'crit');this.effect('Crit',b,2)}
          e.hit=3;
          if(!base&&b.sprite==='Bullet1'&&roll(25)<s.SplitterShells){
            recordProgress(this,'split');
            for(const dir of [-1,1])this.shot(e,b.a+dir*25*RAD,this.damage,'Bullet2',12,{last:e});
          }
          if(base||roll(20)>=s.Pierce)continue;
          recordProgress(this,'pierce');
          b.last=e;
        }
      }
      if(b.x>=-20&&b.x<=620&&b.y>=-20&&b.y<=495)remaining.push(b);
    }
    this.shots=remaining;
  }
  omega(u){
    const p=this.hero,t=u.t,phase=t%300;
    u.hp=min(u.max,u.hp+1);
    u.charging=phase<37;u.firing=phase>=37&&phase<87;
    if(u.firing){
      if(segmentDistance(p,u,offset(u,u.a,850))<8)this.hurt(5,u.name);
      if(phase===86){u.pulses=0;u.delay=1}
    }else if(!u.charging){
      turn(u,p,5);
      if(--u.delay<=0){
        if(!u.pulses){u.burst=5+floor(roll(8))*2;u.pulses=1+ceil(75/u.burst);u.delay=50}
        else{
          u.pulses--;u.delay=ceil(u.burst/2)+1;
          for(let i=0;i<u.burst;i++)this.shot(u,u.a+(i-floor(u.burst/2))*(60+u.burst)*RAD/u.burst,6,'OmegaPulse',12,{hostile:u.name});
        }
      }
    }
    if(dist(p,u)<100&&t%6===0){this.effect('wave',u,100);this.hurt(8,u.name)}
    if(t%371===0||t%367===0)this.mines.push({...offset(u,roll(Math.PI),40+roll(240)),t:0});
    if(t%200===0||t%201===0)this.nests.push({...offset(u,roll(Math.PI),75+roll(25)),t:0});
  }
  enemies(){
    const L=this.stage,p=this.hero;
    this.slow=0;
    for(const b of this.bases){
      b.t++;if(b.hit)b.hit--;
      b.flash=b.t%b.rate<6;
      if(b.name==='Cannon')b.a=angle(b,p);
      if(b.t%b.rate===6){
        if(b.name==='Cannon')this.shot(b,b.a,3,'CannonShot',9,{hostile:'Cannon'});
        else this.spawn(b.name,b.x,b.y);
      }
    }
    for(const u of this.units){
      const d=dist(p,u),t=++u.t,s=u.speed;
      if(u.hit)u.hit--;
      const edge=u.x<10||u.x>590||u.y<10||u.y>460;
      switch(u.name){
        case 'OmegaCore':this.omega(u);continue;
        case 'Critter':
          if(t%2===0)turn(u,p,7);
          if(u.plus)u.a+=sin(t/5)*5*RAD;
          if(d<34+L*3+(u.plus?74:0)){step(u,s);turn(u,p,5)}
          step(u,s);break;
        case 'Crawler':
          if(t%2===0)turn(u,p,9);
          u.a+=sin(t/5)*8*RAD;step(u,s);break;
        case 'Seeker':
          if(floor(t/max(7,25-L/2))%3===0)step(u,s);
          else turn(u,p,7);
          if(edge)turn(u,p,20);break;
        case 'PatrolBot':
          if(edge&&d>35&&!(u.bounce>t)){u.a+=Math.PI;u.bounce=t+10;turn(u,p,25)}
          if(d<65){turn(u,p,5+floor(L/6));step(u,s)}
          step(u,s);break;
        case 'StaticFieldBot':
        case 'BurrowDrone':
          if(dist(u,u.dest)>8){turn(u,u.dest,10);step(u,s)}
          else if(u.name==='BurrowDrone'){
            if(t%25===0){this.spawn('Critter',u.x,u.y);u.hp-=3}
          }else{
            u.link=d<(95+L)*(u.plus?2:1);
            if(u.link){this.slow=min(5,this.slow+1);if(t%20===0)this.hurt(1,u.name)}
          }
          break;
        case 'GuardBot':{
          if(!u.base||u.base.hp<=0||t%150===0)u.base=pick(this.bases);
          const goal=u.base?offset(u.base,angle(u.base,p),40):p;
          turn(u,goal,10);if(dist(u,goal)>4)step(u,u.base?s/2:s);break;
        }
        case 'Enforcer':
          if(d<80+L*2)turn(u,p,17);
          else{
            u.a=round(u.a/(Math.PI/2))*Math.PI/2;
            if(edge && !(u.bounce>t)){u.a+=Math.PI/2;u.bounce=t+5}
          }
          step(u,s);break;
        case 'Splitter':
          if(t%2===0)turn(u,p,3+floor(L/4));
          if(edge)turn(u,p,10);
          step(u,s);break;
        case 'Node':
          if(t%3===0)turn(u,p,9+floor(L/3));
          if(edge)turn(u,p,8);
          step(u,s);break;
        case 'Shuriken':
          u.a+=u.turn;step(u,s);u.speed*=1+u.rate;u.turn*=1-u.rate;
          if(t>425){u.score=u.xp=u.hp=0}
          break;
      }
      bound(u);
      if((u.name!=='Node'||t>30) && min(d,dist(u,p))<(u.name==='Shuriken'?15:8)){
        this.hurt(u.damage,u.name==='Node'?'Splitter':u.name);u.hp=0;
      }
    }
    this.nests=this.nests.filter(n=>{
      if(++n.t%2===0)this.spawn('Crawler',n.x,n.y);
      return n.t<100;
    });
    this.mines=this.mines.filter(m=>{
      if(++m.t<1000&&dist(m,p)>60)return true;
      for(let i=0;i<11;i++)this.shot(m,i*TAU/11,7,'OmegaPulse',9,{hostile:'OmegaCore'});
      return false;
    });
  }
  // Direct analog steering at display refresh rate. Match the keyboard's
  // steady speed (acceleration times drag / (1 - drag)) without its coast.
  steer(x,y,ms){
    const p=this.hero;
    const travel=this.speed/10*(.82/.18)*ms*FPS/1000;
    p.vx=0;p.vy=0;
    p.x+=x*travel;p.y+=y*travel;
    bound(p);
  }
  tick(input){
    const p=this.hero,s=this.s;
    this.time++;
    this.fx=this.fx.filter(f=>++f.age<f.life);
    if(this.dead){
      if(++this.deathAge%2===0)this.effect('MissileExplode',offset(p,roll(TAU),roll(20)),1.3);
      return;
    }
    if(this.phase)this.phase--;
    if(this.flash)this.flash--;
    if(this.shieldDelay)this.shieldDelay--;
    if(this.frenzy)this.homing--;
    for(const k of activeSkills){
      const rate=this.frenzy&&k!=='Frenzy'?2:1;
      this.cd[k]=this.portalAge>=0?0:max(0,this.cd[k]-rate);
    }
    // Carry fractional frames across bursts. Idling can bank only one burst.
    const interval=FPS/(3+s.FireRate/2+(this.frenzy?3:0));
    this.delay++;
    if(input.shoot && this.delay>=interval-1e-9){
      this.delay=this.delay>=interval+1?0:max(0,this.delay-interval);
      this.fired=true;this.sound(10+floor(roll(3)));
      const burst=3+s.Burst/2+(this.frenzy?3:0);
      const count=floor(burst+roll());
      for(let i=0;i<count;i++){
        const spread=(roll()-.5)*(35-2*s.Accuracy+(this.frenzy?15:0))-(i-burst/2)*10/11.5;
        this.shot(p,p.a+spread*RAD,this.damage);
      }
    }
    if(!input.stickAim)turn(p,input.aim,22);
    p.vx+=input.x*this.speed/10;p.vy+=input.y*this.speed/10;
    p.vx*=.82-abs(p.vy*.006);p.vy*=.82-abs(p.vx*.006);
    p.x+=p.vx;p.y+=p.vy;bound(p);
    if(this.portalAge>=0&&++this.portalAge>35&&dist(p,portal)<30)this.startStage();
    this.allies();this.enemies();this.moveShots();this.reap();
    if(this.frenzy)this.frenzy--;
    this.items=this.items.filter(item=>{
      if(dist(item,p)<15){
        if(item.name==='Heart'){recordProgress(this,'hearts',++this.hearts,true);p.hp=min(this.maxHP,p.hp+5);this.sound(9);this.effect('Heal',p,2)}
        else{recordProgress(this,'drops',++this.pickups,true);this.points++;this.sound(24);this.effect('GainSkillPoint',p,2)}
        return false;
      }
      return --item.life>0;
    });
  }
}
