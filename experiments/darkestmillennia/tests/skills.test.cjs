// Run with node --test darkestmillennia/tests/skills.test.cjs from experiments/.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

// Run the same classic scripts the browser loads, with controlled rolls and no DOM.
const context=vm.createContext({crypto:require('node:crypto').webcrypto,sound(){}});
for(const file of ['achievements.js','arena.js','campaign.js']){
  vm.runInContext(readFileSync(join(__dirname,'..',file),'utf8'),context,{filename:file});
}
const {Arena,skills,descriptions,layout,frames,profile,restoreRun,snapshot,random}=
  vm.runInContext('({Arena,skills,descriptions,layout,frames,profile,restoreRun,snapshot,random:n=>Math.random=()=>n})',context);
const aim={x:500,y:120},idle={aim,x:0,y:0},fire={...idle,shoot:true};
function arena(ranks={}){
  random(.5);
  const g=new Arena();
  g.stage=10;g.portalAge=-1;g.hero.a=0;
  Object.assign(g.s,ranks);
  return g;
}
function base(g,x=550,y=400){
  const b={base:true,name:'Critter',hp:5000,max:5000,score:5,xp:1,x,y,r:12,t:0,rate:1000};
  g.bases.push(b);
  return b;
}
function tick(g,n,input=idle){for(let i=0;i<n;i++)g.tick(input)}
function resume(g){return restoreRun(JSON.parse(JSON.stringify(snapshot(g))))}

test('all skill paths, prices, caps, icons and saved ranks',()=>{
  const g=arena();
  assert.equal(new Set(layout.flat()).size,33);
  g.points=1000;
  for(const id of layout.flat()){
    const {parents,max}=skills[id];
    assert.ok(frames[id+'Icon']&&descriptions[id],id);
    for(const parent of parents){
      const old=g.s[parent];
      g.s[parent]=0;
      assert.equal(g.spend(id),false,id+' requires '+parent);
      g.s[parent]=old;
    }
    const before=g.points;
    for(let r=1;r<=max;r++){
      assert.ok(g.spend(id),id+' '+r);
      assert.equal(g.s[id],r);
    }
    assert.equal(g.spend(id),false);
    assert.equal(g.points,before-max);
  }
  assert.deepEqual(resume(g).s,g.s);
  assert.equal(g.hero.hp,125);
});

test('Accuracy tightens spread and increases damage. Burst increases projectile count',()=>{
  for(let r=0;r<=15;r++){
    const g=arena({Accuracy:r,Burst:r});
    base(g);random(.99);g.delay=20;g.tick(fire);
    assert.equal(g.shots.length,3+Math.ceil(r/2));
    assert.equal(g.shots[0].damage,3+r/2);
    assert.equal(g.maxHP,50+5*r);
    const a=g.shots[0].a;
    const h=arena({Accuracy:r,Burst:r});
    base(h);random(.01);h.delay=20;h.tick(fire);
    assert.ok(Math.abs((a-h.shots[0].a)*180/Math.PI-.98*(35-2*r))<1e-8);
  }
});

test('every Fire Rate rank changes sustained fire, including during Frenzy',()=>{
  for(let r=0;r<=15;r++)for(const boosted of [false,true]){
    const g=arena({FireRate:r});
    base(g);let bursts=0;g.sound=n=>{if(n>=10&&n<=12)bursts++};
    if(boosted)g.frenzy=125;
    assert.equal(g.speed,15+r+(boosted?5:0));
    tick(g,50,fire);
    assert.equal(bursts,6+r+(boosted?6:0),'rank '+r+' boosted '+boosted);
  }
});

test('Criticals, Pierce and Splitter Shells at both sides of their chance thresholds',()=>{
  for(const [id,chance] of [['Criticals',.03],['Pierce',.05],['SplitterShells',.04]]){
    for(let r=1;r<=10;r++)for(const hit of [false,true]){
      const g=arena({[id]:r});
      const u=g.spawn('GuardBot',311,120);
      const hp=u.hp;
      random(chance*r+(hit?-.0001:.0001));
      g.shot(g.hero,0,5);g.moveShots();
      assert.equal(hp-u.hp,id==='Criticals'&&hit?20:5);
      assert.equal(g.shots.length,hit&&id==='Pierce'?1:hit&&id==='SplitterShells'?2:0);
    }
  }
});

test('a Guard Bot defending a base remains a drone for crit, pierce, split, drops and achievements',()=>{
  let g=arena({Siege:10,Pillage:3,Criticals:10,Pierce:10,SplitterShells:10});
  base(g);g.spawn('GuardBot',311,120);g.enemies();
  g=resume(g);
  const u=g.units[0];
  assert.equal(u.base,g.bases[0]);
  const hp=u.hp,before=profile.stats.GuardBot||0;
  random(0);g.shot(g.hero,0,5);g.moveShots();
  assert.equal(hp-u.hp,20);assert.equal(g.shots.length,3);
  g.hero.hp=20;u.hp=0;g.reap();
  assert.equal(g.kills.GuardBot,1);assert.equal(profile.stats.GuardBot,before+1);
  assert.equal(g.items.length,0);assert.equal(g.hero.hp,20);assert.equal(g.shots.length,3);
  assert.equal(g.actions.bases,undefined);
});

test('Siege bonus and death ring only on bases. Pillage procs below 10% and respects max life',()=>{
  for(let r=1;r<=10;r++){
    const g=arena({Siege:r});
    const b=base(g,315,120);
    g.shot(g.hero,0,20);g.moveShots();
    assert.equal(b.hp,5000-20-r);
    b.hp=0;g.reap();assert.equal(g.shots.length,12+3*r);
  }
  for(let r=1;r<=3;r++)for(const roll of [.099,.10])for(const hp of [10,49]){
    const g=arena({Pillage:r});g.hero.hp=hp;
    base(g).hp=0;random(roll);g.reap();
    assert.equal(g.hero.hp,Math.min(50,hp+(roll<.1?r:0)));
  }
});

test('Homing Missiles seek, re-target after loading, and burst on contact',()=>{
  for(let r=1;r<=10;r++){
    let g=arena({HomingMissiles:r,MissileBurst:r});
    base(g,315,120);g.spawn('Critter',460,200);
    g.homing=1;g.allies();
    assert.equal(g.homing,25*(12-r));assert.equal(g.shots.length,2);
    g.units[0].hp=0;g.reap();g=resume(g);
    g.moveShots();
    assert.equal(g.shots[0].target,g.bases[0]);
    g.moveShots();
    assert.equal(g.actions.missile,2);
    assert.equal(g.bases[0].hp,5000-2*(5+4*r)*9);
  }
});

test('Laser pierces, releases Shards and triggers a second Crossfire beam only with a deployed sentry',()=>{
  for(let r=1;r<=10;r++){
    const solo=arena({Laser:r,Crossfire:3});
    const target=base(solo,350,120);
    solo.use('Laser',aim);
    assert.equal(target.hp,5000-115);
    assert.equal(solo.actions.crossfire,undefined);
    const cross=r%4;
    const g=arena({Laser:r,SentryGun:1,Crossfire:cross,Shards:r});
    const a=base(g,350,120),b=base(g,460,120),outside=base(g);
    g.use('SentryGun',aim);g.use('Laser',aim);g.use('Laser',aim);
    assert.equal(g.cd.Laser,(26-2*r)*25);
    assert.equal(a.hp,5000-115-103*cross);assert.equal(b.hp,a.hp);assert.equal(outside.hp,5000);
    assert.equal(g.shots.length,30+10*r);assert.equal(g.shots[0].damage,29);
    assert.equal(Boolean(g.actions.crossfire),!!cross);
  }
});

test('Sentry Gun, Sniper Shot and Plasma Grenade fire on their own schedules',()=>{
  for(let r=1;r<=5;r++){
    const rank=Math.min(3,r);
    const g=arena({SentryGun:rank,SniperShot:r,PlasmaGrenade:rank,Accuracy:8});
    base(g,520,120);g.use('SentryGun',aim);
    for(let t=1;t<=200;t++){
      g.shots=[];g.allies();
      const count=id=>g.shots.filter(b=>b.sprite===id).length;
      assert.equal(count('Bullet8'),t%(Math.round(25/(.5+rank*.5))+1)?0:3);
      assert.equal(count('Bullet7'),t%(Math.round(25/(1.5+r*.5))+1)?0:1);
      if(count('Bullet7'))assert.equal(g.shots.find(b=>b.sprite==='Bullet7').damage,35);
      assert.equal(count('OmegaPulse'),t%(110-20*rank)?0:1);
    }
    assert.equal(g.cd.SentryGun,250);
  }
});

test('plasma splash and all three Trinity Bomb fans damage targets',()=>{
  for(let r=0;r<=3;r++){
    const g=arena({SentryGun:1,PlasmaGrenade:3,TrinityBomb:r});
    const center=base(g,315,120),near=base(g,306,161),far=base(g);
    g.use('SentryGun',aim);g.sentry.t=49;g.sentry.target=center;
    g.allies();g.moveShots();
    assert.equal(near.hp,4975);assert.equal(far.hp,5000);
    assert.equal((4975-center.hp)/10+g.shots.length,12*r);
  }
});

test('Frenzy lasts five seconds, accelerates other skills and respects Unbreakable Will',()=>{
  for(let r=1;r<=10;r++){
    const g=arena({Frenzy:r,UnbreakableWill:r});
    base(g);g.use('Frenzy',aim);
    assert.equal(g.damage,6);assert.equal(g.frenzy,125);
    g.cd.Laser=400;g.homing=300;g.s.HomingMissiles=1;
    g.hurt(100,'Cannon');
    assert.equal(g.hero.hp,5*r);
    tick(g,125);
    assert.equal(g.damage,3);
    assert.equal(g.cd.Laser,150);assert.equal(g.homing,50);
    assert.equal(g.cd.Frenzy,(45-3*r)*25-125);
    g.hurt(1,'Cannon');assert.equal(g.hero.hp,5*r-1);
  }
});

test('Teleport and Backfire, Shockwave and Knockback scale correctly. Boss cannot be pushed',()=>{
  for(let r=1;r<=10;r++){
    const g=arena({Teleport:r,Backfire:r,Shockwave:r,Knockback:r});
    g.use('Teleport',aim);
    assert.equal(g.cd.Teleport,(8-r/2)*25);
    assert.equal(g.hero.x,aim.x);
    assert.equal(g.shots.length,10+r*5);
    assert.ok(g.shots.every(b=>b.x===aim.x&&Math.cos(b.a)<0));
    g.shots=[];
    const u=g.spawn('GuardBot',470,120),boss=g.spawn('OmegaCore',525,120);
    const hp=u.hp;g.use('Shockwave',aim);
    assert.equal(g.cd.Shockwave,(15-r)*25);
    assert.equal(g.shots.length,40+10*r);
    assert.equal(u.x,450-10*r);assert.equal(hp-u.hp,5*r);
    assert.equal(boss.x,525);assert.equal(boss.hp,boss.max);
  }
});

test('Guardian fire, Electric Zone damage, High Voltage reach and fast crossings',()=>{
  for(let r=1;r<=5;r++){
    const g=arena({Guardian:r});
    base(g);
    for(let i=0;i<200;i++)g.allies();
    assert.equal(g.shots.length,2*Math.floor(200/(Math.round(50/(3+r))+1)));
  }
  for(let r=1;r<=3;r++)for(let v=0;v<=3;v++){
    const g=arena({Guardian:1,ElectricZone:r,HighVoltage:v});
    g.guardian={x:400,y:120,a:0,t:4};
    const inside=g.spawn('GuardBot',330,129.9+v),outside=g.spawn('GuardBot',330,130.5+v);
    g.allies();
    assert.equal(inside.max-inside.hp,r*(v+1));assert.equal(outside.hp,outside.max);
    for(let i=0;i<4;i++)g.allies();
    assert.equal(inside.max-inside.hp,r*(v+1));
    outside.y=120;g.allies();
    assert.equal(inside.max-inside.hp,2*r*(v+1));
    assert.equal(outside.max-outside.hp,r*(v+1));
    const fast=g.spawn('Shuriken',320,120);
    g.allies();fast.y=150;
    assert.equal(fast.max-fast.hp,r*(v+1));
  }
});

test('Guardian reaches a distant base, creates a Gravity Well and earns Blackout on clear',()=>{
  const g=arena({Guardian:1,ElectricZone:1,HighVoltage:1,GravityWell:1,Ruin:1});
  g.loadout={...g.s};base(g,10,460);random(.005);
  for(let i=0;i<200&&!g.wells.length;i++)g.allies();
  assert.equal(g.actions.well,1);
  g.bases[0].hp=0;g.reap();assert.ok(g.earned.includes('gravity.1'));
});

test('Gravity Well pulls and detonates at 80 ticks. Ruin hits only nearby bases after a reload',()=>{
  for(let r=1;r<=3;r++)for(let ruin=0;ruin<=3;ruin++){
    let g=arena({Guardian:1,GravityWell:r,Ruin:ruin});
    base(g,300,220);base(g,401,220);
    g.guardian={x:300,y:220,a:0,t:0,base:g.bases[0]};
    g.spawn('GuardBot',380,220);g.spawn('GuardBot',411,220);
    g.allies();assert.equal(g.units[0].x,379-2*r);
    for(let i=1;i<79;i++)g.allies();
    g=resume(g);assert.equal(g.wells[0].t,79);
    assert.equal(g.bases[0].hp,5000);
    g.allies();assert.equal(g.wells.length,0);
    assert.equal(g.units[0].max-g.units[0].hp,25+25*r);
    assert.equal(g.units[1].hp,g.units[1].max);
    assert.equal(g.bases[0].hp,5000-50*ruin);assert.equal(g.bases[1].hp,5000);
  }
});

test('Phase Shield recharge and Crystal Armor mitigation, with a minimum loss of one',()=>{
  for(let r=1;r<=5;r++)for(let armor=1;armor<=3;armor++){
    const g=arena({PhaseShield:r,CrystalArmor:armor});
    base(g);g.hurt(10,'Cannon');assert.equal(g.hero.hp,50);
    g.hurt(10,'Cannon');g.hurt(1,'Cannon');assert.equal(g.hero.hp,39+armor);
    tick(g,(9-r)*25-1);assert.equal(g.shield,false);g.tick(idle);assert.ok(g.shield);
  }
});

test('Photon Collapse releases exactly one stronger ring per shield break, with and without Siege',()=>{
  for(const siege of [0,5,10])for(let r=0;r<=3;r++){
    const g=arena({PhaseShield:1,PhotonCollapse:r,Siege:siege});
    g.hurt(2,'Drone');g.hurt(2,'Drone');
    assert.equal(g.shots.length,r?12+3*siege+6*(r-1):0);
    assert.ok(g.shots.every(b=>b.sprite==='Bullet3'&&b.damage===7));
  }
});

test('Void Shift survives save, expires and leaves a vulnerability window',()=>{
  for(let r=1;r<=3;r++){
    let g=arena({PhaseShield:5,PhotonCollapse:1,VoidShift:r});
    base(g);g.hurt(1,'Drone');g=resume(g);
    assert.equal(g.phase,25*r);
    tick(g,25*r-1);g.hurt(9,'Drone');assert.equal(g.hero.hp,50);
    g.tick(idle);g.hurt(9,'Drone');assert.equal(g.hero.hp,41);
    tick(g,100-25*r);assert.equal(g.shield,true);
  }
});

test('Nanobots heal once per stage after Ghost Ship qualification, round down and cap at max HP',()=>{
  for(let r=0;r<=3;r++)for(const hp of [8,124]){
    let g=arena({Burst:15,Nanobots:r,PhaseShield:1,PhotonCollapse:1,VoidShift:1});
    g.loadout={...g.s};g.hero.hp=hp;g.hurt(1,'Drone');
    base(g).hp=0;g.reap();
    assert.equal(g.hero.hp,Math.min(125,hp+Math.floor(125*r/30)));
    if(r===2&&hp===8)assert.ok(g.earned.includes('void.1'));
    const before=g.hero.hp;
    g=resume(g);tick(g,5);assert.equal(g.hero.hp,before);
  }
});

test('all five active abilities reject portal casts, preserve cooldowns on load and reset for a new stage',()=>{
  const g=arena({SentryGun:1,Frenzy:1,Laser:1,Teleport:1,Shockwave:1});
  const ids=Object.keys(g.cd);
  g.portalAge=1;
  for(const id of ids)g.use(id,aim);
  assert.equal(g.used.length,0);
  g.startStage();
  for(const id of ids)g.use(id,aim);
  assert.equal(g.used.length,5);
  const reloaded=resume(g);
  assert.deepEqual(reloaded.cd,g.cd);
  for(const id of ids){
    assert.ok(reloaded.cd[id]>0);
    reloaded.cd[id]=2;
    reloaded.use(id,aim);
    assert.equal(reloaded.cd[id],2);
  }
  reloaded.units=[];reloaded.bases=[];reloaded.reap();
  assert.equal(reloaded.sentry,null);
  reloaded.startStage();
  for(const id of ids)assert.equal(reloaded.cd[id],0);
});
