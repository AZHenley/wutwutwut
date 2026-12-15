'use strict';
const W=1120,H=720,center={x:W/2,y:H/2};
function travel(p,a,d){p.x+=cos(a)*d;p.y+=sin(a)*d}
function bound(p,r=15){p.x=clamp(p.x,r,W-r);p.y=clamp(p.y,r,H-r)}
function lineDistance(p,a,b){
  const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
  return hypot(a.x+t*x-p.x,a.y+t*y-p.y);
}
function nearest(list,p){
  let d=Infinity,item=null;
  for(const e of list)if(e.hp>0&&!e.sealed&&!e.phase){const k=len(p,e);if(k<d){d=k;item=e}}
  return item;
}
const delta=(a,b)=>atan2(sin(a-b),cos(a-b));
class Run{
  constructor(ship,difficulty,seed){
    this.ship=ship;this.difficulty=difficulty;this.seed=this.rng=seed;
    this.meta=difficulty===2?[0,0,0,0]:profile.ranks.slice();
    this.date=dateKey();this.sector=this.level=1;
    this.score=this.time=this.kills=this.xp=this.ash=this.chain=this.topChain=0;
    this.charges=startingSP(difficulty);this.relics=[];this.skills={};this.used=[];this.cd={};
    this.p={...center,a:-PI/2,hp:this.maxHP,inv:0,shield:0,rage:0,slow:0};
    this.dead=false;this.cleared=false;this.salves=0;this.bosses=0;
    this.tally={};this.damageLog={};
    this.volley=this.comboTime=this.shoot=this.elapsed=0;
    this.route=-1;this.rerolls=2+this.meta[1];
    if(!profile.flown.includes(ship))profile.flown.push(ship);
    record('frames',profile.flown.length,true);
    this.enter();
  }
  rand(){this.rng=(Math.imul(this.rng,1664525)+1013904223)>>>0;return this.rng/4294967296}
  pick(a){return a[floor(this.rand()*a.length)]}
  has(id){return this.relics.includes(id)}
  rank(k){return this.skills[k]||0}
  get maxHP(){return ships[this.ship][3]+this.meta[0]*6+18*this.rank('heart')+5*this.rank('burst')+32*this.has('heart')}
  get act(){return floor((this.sector-1)/3)%3}
  get bossRoom(){return this.sector%3===0}
  get nextXP(){return 45+this.level*17}
  get scale(){return (this.difficulty===1?1.35:1)*(1+.114*(this.sector-1)+.022*max(0,this.sector-9)**2)}
  get damage(){return (this.ship===1?11:this.ship===3?10:8)*(1+.12*this.rank('focus')+.22*this.has('ruby')+.6*(this.has('fever')&&this.p.hp<this.maxHP/2))*(this.p.rage>0?1.35+.15*this.rank('rage'):1)}
  get guardians(){return Number(this.ship===2||!!this.rank('drone'))+this.rank('twin')+this.has('flock')}
  get boss(){return this.enemies.find(e=>e.kind>=16&&e.hp>0)}
  get available(){return abilities.filter(([key])=>key==='dash'||this.rank(key))}
  enter(){
    // Sector layouts are independent of how many rolls were spent on loot.
    this.rng=(this.seed^Math.imul(this.sector,2654435761))>>>0;
    const p=this.p;
    Object.assign(p,{...center,inv:1.7,a:-PI/2,slow:0,shield:0,rage:0});
    this.enemies=[];this.shots=[];this.zones=[];this.friends=[];this.drops=[];this.cd={};
    this.elapsed=this.shoot=this.chain=this.loss=this.spawnTime=0;
    this.cleared=false;this.draft=null;this.portalAge=0;this.portalReady=false;
    this.remaining=0;this.storm=7;this.halo=6;this.well=5;this.echo=0;
    if(this.bossRoom){
      p.y=H*.78;this.spawn(16+this.act,{x:W/2,y:170});
    }else{
      const count=min(5,2+floor(this.sector/3)+(this.route===1?1:0));
      const a=this.rand()*TAU;
      for(let i=0;i<count;i++){
        const t=a+TAU*i/count;
        const e=this.spawn(15,{x:center.x+cos(t)*(365+this.rand()*85),y:center.y+sin(t)*250});
        e.timer=2+this.rand()*3;
      }
      const total=5+min(11,this.sector)+(this.route===0?5:0);
      for(let i=0;i<total;i++)this.spawn(this.type(),this.edge(),this.route===3&&i%3===0);
      this.remaining=4+min(16,this.sector*2)+(this.route===0?7:0);
      this.spawnTime=3;
    }
    this.syncFriends();
  }
  type(){
    const kinds=[0,0,1,1,2,3,4,5,6,7,8,9,10,11,12,13];
    return this.pick(kinds.slice(0,min(kinds.length,4+this.sector*2)));
  }
  edge(){
    let v;
    for(let i=0;i<10;i++){
      v=this.rand()<.5?{x:this.pick([40,W-40]),y:40+this.rand()*(H-80)}:{x:40+this.rand()*(W-80),y:this.pick([40,H-40])};
      if(len(this.p,v)>320)break;
    }
    return v;
  }
  spawn(kind,pos,elite=false){
    const [,,life,r,speed]=roster[kind];
    const hp=life*(elite?1.9:1)*(kind>=16?(this.difficulty===1?1.3:1)*(1+max(0,this.sector-9)*.56):this.scale);
    const e={x:pos.x,y:pos.y,kind,hp,max:hp,r:r+(elite?3:0),speed,elite,a:angle(pos,this.p),age:0,timer:.65+this.rand()*1.4,side:this.rand()<.5?-1:1,step:0,flash:0,id:++this.volley};
    bound(e,e.r+5);this.enemies.push(e);
    if(!profile.seen.includes(kind))profile.seen.push(kind);
    return e;
  }
  syncFriends(){
    while(this.friends.filter(f=>!f.tower).length<this.guardians){
      this.friends.push({x:this.p.x,y:this.p.y,timer:.35,a:0});
    }
  }
  gain(n){
    const value=ceil(n*(1+.1*this.meta[2]));
    profile.ash+=value;this.ash+=value;
  }
  heal(n){
    const p=this.p,h=min(n,this.maxHP-p.hp);
    if(h<=0)return;
    p.hp+=h;float(p,'+'+h,'#80ffbb');sound('health');
  }
  hurt(n,source){
    const p=this.p;
    if(p.inv>0||this.dead||this.cleared)return;
    if(this.rank('shield')&&p.shield<=0){
      p.shield=15-3*this.rank('shield');p.inv=.65+this.rank('void');
      if(this.rank('shatter'))this.fan(p,12*this.rank('shatter'),300,14);
      ring(p,90,'#54e9ff');sound('shield');return;
    }
    n=max(1,round(n*(this.difficulty===1?1.4:1)*(1+this.sector*.04))-this.rank('plate'));
    this.damageLog[source]=(this.damageLog[source]||0)+min(n,p.hp);
    this.loss+=n;p.hp=max(0,p.hp-n);p.inv=.72;
    hitScreen(n);float(p,'−'+n,'#ff503b');
    if(p.hp>0)return;
    if((this.rank('rebirth')&&!this.reborn)||(this.has('spirit')&&!this.resurrected)){
      if(this.rank('rebirth')&&!this.reborn){this.reborn=true;p.hp=ceil(this.maxHP*.5)}
      else{this.resurrected=true;p.hp=ceil(this.maxHP*.4)}
      p.inv=3;this.wave();record('revives');banner('Reborn','Hull restored');return;
    }
    this.dead=true;this.killer=roster[source]?.[0]||'The void';
    explode(p,40,'#fcf0cc');sound('death');
  }
  hit(e,value,crit=false){
    if(e.hp<=0||e.phase||e.sealed)return;
    if(e.kind===5&&abs(delta(angle(e,this.p),e.a))<.82)value*=.34;
    if(e.kind!==13&&this.enemies.some(k=>k.kind===13&&k.hp>0&&len(e,k)<125))value*=.55;
    if(e.kind===15)value*=1+.35*this.rank('siege');
    if(e.kind>=16)value*=1+.20*this.rank('siege');
    if(crit)value*=3;
    // Boss plating hardens during sustained bursts, then cools. Slow,
    // carefully placed hits retain more of their power.
    if(e.kind>=16){
      const heat=(e.heat||0)*Math.exp(-2*(this.time-(e.lastHit||0)));
      e.lastHit=this.time;
      e.heat=heat+value/e.max;
      value*=.12+.88/(1+heat*36);
    }
    e.hp-=value;e.flash=.075;
    if(crit||value>60)float(e,round(value),crit?'#ffd96a':'#fcfff9');
    if(e.kind>=16){
      const n=e.locks||0;
      const threshold=[.64,.27][n];
      if(threshold&&e.hp<=e.max*threshold){
        e.hp=e.max*threshold;e.locks=n+1;e.sealed=true;
        const rot=this.rand()*TAU;
        for(let i=0;i<(this.act===0&&!n?1:2);i++){
          const a=rot+i*PI;
          const relay=this.spawn(15,{x:560+cos(a)*385,y:360+sin(a)*232});
          relay.relay=true;relay.timer=3;
          relay.hp=relay.max=round(260*this.scale);
        }
        ring(e,180,blue);sound('shield');banner('Shield locked','Destroy the gold relays');
        return;
      }
    }
    if(e.hp<=0)this.kill(e);
  }
  addScore(value){
    const old=rankOf(profile.records.best||0);
    this.score+=value;record('best',this.score,true);
    const fresh=rankOf(profile.records.best);
    if(fresh>old){notify('Rank up  /  '+ranks[fresh]);sound('medal')}
  }
  kill(e){
    const boss=e.kind>=16,base=e.kind===15;
    explode(e,e.r,boss?'#ffbd74':base?'#ff6c29':'#ff4936');
    sound(boss?'death':base?'blast':'kill');
    this.tally[e.kind]=(this.tally[e.kind]||0)+1;
    this.kills++;record('kills');
    this.chain++;this.topChain=max(this.topChain,this.chain);this.comboTime=3;
    record('chain',this.chain,true);
    const xp=boss?150:base?38:e.elite?28:e.kind===14?3:10;
    const value=round(xp*10*(1+min(20,this.chain-1)*.065)*this.sector*(this.difficulty===1?1.5:1));
    this.addScore(value);
    this.xp+=round(xp*(1+.45*this.has('xp')+.5*(this.route===3)));
    while(this.xp>=this.nextXP){
      this.xp-=this.nextXP;this.level++;this.charges++;
      record('level',this.level,true);sound('level');banner('Level '+pad(this.level),'+1 skill point');
    }
    if(this.kills%5===0)this.heal(this.rank('leech'));
    if(e.relay&&!this.enemies.some(u=>u.hp>0&&u.relay)){
      const boss=this.boss;
      if(boss){boss.sealed=false;boss.flash=.35;ring(boss,230,gold);banner('Shield broken','Target the god')}
    }
    if(boss){
      this.bosses++;record('bosses');record('boss'+this.act);this.gain(24);
      if(!this.loss)record('flawless');
      if(this.act===2&&this.difficulty===1)record('hell');
    }else if(base){
      record('cores');this.heal(6*this.rank('loot'));this.gain(4+this.rank('loot')*3);
      if(this.rank('siege'))this.fan(e,18,340,14+6*this.rank('siege'));
    }else{
      this.gain(this.route===0?2:1);
      if(e.kind===3)for(let i=0;i<3;i++)this.spawn(14,offset(e,i*TAU/3,19));
    }
    if(this.rand()<.047+(this.has('blood')?.08:0)||base&&!e.relay)this.drops.push({x:e.x,y:e.y,life:14});
    if(this.rand()<.035||e.elite)this.drops.push({x:e.x+14,y:e.y,life:15,sp:true});
    if(this.has('fire'))this.fan(e,3,370,this.damage*1.2);
    if(this.rank('chain'))this.zone(e,82,.16,26,true);
  }
  shot(p,a,v,d,enemy=-1,opt={}){
    if(this.shots.length>700)return;
    this.shots.push({x:p.x,y:p.y,a,v,d,enemy,life:enemy>=0?5:2.15,r:enemy>=0?5:3,pierce:0,...opt});
  }
  fan(p,count,v,d,enemy=-1,a=0){
    for(let i=0;i<count;i++)this.shot(p,a+i*TAU/count,v,d,enemy);
  }
  zone(pos,r,t,d,friendly=false,opts={}){
    this.zones.push({x:pos.x,y:pos.y,r,t,d,full:t,friendly,...opts});
  }
  beam(p,a,d){
    const tip=offset(p,a,1380);
    lineFX(p,tip,'#91faff',13,.31);sound('beam');
    for(const e of this.enemies){
      if(e.hp<=0||lineDistance(e,p,tip)>e.r+12)continue;
      this.hit(e,d);
      if(this.rank('prism'))this.fan(e,8*this.rank('prism'),420,18);
    }
  }
  wave(){
    const n=this.rank('nova'),f=this.rank('force');
    this.fan(this.p,22+10*n,455,15+6*f);
    ring(this.p,205,'#90eaff');sound('blast');
    for(const e of this.enemies)if(len(e,this.p)<190){
      this.hit(e,30+25*f);
      if(e.kind<15){travel(e,angle(this.p,e),40+35*f);bound(e,e.r)}
    }
    if(this.rank('pulse'))this.zone(this.p,215,.48,55*this.rank('pulse'),true);
  }
  use(id){
    if(this.dead||this.cleared||this.cd[id]>0)return;
    const level=this.rank(id),spec=abilities.find(a=>a[0]===id),p=this.p;
    if(!spec||(!level&&id!=='dash'))return;
    this.cd[id]=spec[3]*(id==='dash'?(1-.18*level)*(this.ship===1?.76:1):1-.09*(level-1));
    if(!this.used.includes(id))this.used.push(id);
    record('powers',this.used.length,true);
    if(id==='dash'){
      const a=this.moving?this.heading:p.a,old={...p};
      if(this.has('dash'))this.zone(p,120,.6,95,true);
      if(this.rank('back'))this.fan(p,8+5*this.rank('back'),380,17);
      travel(p,a,163);bound(p);p.inv=max(p.inv,.42+.25*this.rank('phase'));
      lineFX(old,p,'#8fefff',19,.32);record('dashes');sound('dash');
      if(this.rank('warp'))this.wave();
    }
    if(id==='nova')this.wave();
    if(id==='laser'){
      this.beam(p,p.a,140+100*level);
      if(this.rank('link'))for(const f of this.friends)if(f.tower)this.beam(f,f.a,155*this.rank('link'));
    }
    if(id==='frenzy'){p.rage=3+2*level;this.heal(4*this.rank('rage'));sound('level');ring(p,85,'#ff7350')}
    if(id==='sentry'){this.friends.push({x:p.x,y:p.y,tower:true,life:8+2*level,timer:0,a:p.a});sound('shield')}
    buzz(16);
  }
  fire(){
    const p=this.p,n=[3,2,5,2][this.ship]+this.rank('burst')+2*this.has('echo');
    const interval=[.168,.108,.245,.143][this.ship]/(1+this.rank('haste')*.08+(p.rage>0?.8:0));
    this.shoot+=interval;this.shotsFired=(this.shotsFired||0)+1;
    this.volleyShot(p,n);if(this.rank('echo')&&this.shotsFired%3===0)this.echo=.065;
    if(this.rank('seek')&&this.shotsFired%5===0){
      for(let i=0;i<this.rank('seek')+2*this.rank('swarm');i++)
        this.shot(p,p.a+i*2.4,380,this.damage*2,-1,{homing:true,r:5});
    }
    this.recoil=.09;sound('fire');
  }
  volleyShot(p,n){
    for(let i=0;i<n;i++){
      const a=p.a+(i-(n-1)/2)*(this.ship===2?.105:.068)*(1-.095*this.rank('focus'));
      const start=offset(offset(p,p.a,16),p.a+PI/2,(i-(n-1)/2)*4);
      this.shot(start,a,695,this.damage,-1,{pierce:this.rank('pierce')+(this.ship===1),homing:this.ship===3,main:true});
    }
  }
  player(dt,input){
    const p=this.p,spd=ships[this.ship][4]*(1+.07*this.rank('haste')+.19*this.has('wing')+(p.rage>0?.35:0))*(p.slow>0?.62:1);
    this.moving=!!(input.x||input.y);this.heading=atan2(input.y,input.x);
    p.x+=input.x*spd*dt;p.y+=input.y*spd*dt;bound(p);
    p.inv-=dt;p.shield-=dt;p.slow-=dt;p.rage-=dt;
    for(const id in this.cd)this.cd[id]=max(0,this.cd[id]-dt*(1+.24*this.has('clock')+.17*(this.ship===3))*(p.rage>0?2:1));
    let aim=input.a,shoot=input.fire;
    if(!shoot&&prefs.auto){
      const target=nearest(this.enemies,p);
      if(target){aim=angle(p,target);shoot=true}
    }else if(shoot&&input.stick&&prefs.assist){
      let best=.19;
      for(const e of this.enemies){
        const d=abs(delta(angle(p,e),input.a));
        if(!e.sealed&&!e.phase&&d<best){best=d;aim=angle(p,e)}
      }
    }
    if(aim!=null)p.a=aim;
    else if(this.moving)p.a=this.heading;
    this.shoot=max(0,this.shoot-dt);this.recoil=max(0,(this.recoil||0)-dt);
    if(shoot&&!this.shoot&&!this.cleared)this.fire();
    if(this.echo>0&&(this.echo-=dt)<=0)this.volleyShot(p,3+this.rank('burst'));
    if(this.has('ring')&&(this.halo-=dt)<=0){this.halo=7;this.fan(p,23,385,26);ring(p,160,'#d6faff')}
  }
  allies(dt){
    const p=this.p;
    let i=0;
    for(const f of this.friends){
      if(f.tower){
        f.life-=dt;
        if(f.life<=0&&this.rank('ruin'))this.zone(f,165,.26,95*this.rank('ruin'),true);
      }else{
        const a=this.time*2.25+i++*TAU/this.guardians;
        Object.assign(f,offset(p,a,75));bound(f,8);
        if(this.rank('arc'))for(const e of this.enemies){
          if(lineDistance(e,p,f)<e.r+4+5*this.rank('volt'))this.hit(e,dt*(56*this.rank('arc')+35*this.rank('volt')));
        }
      }
      const target=nearest(this.enemies,f);
      if(!target)continue;
      f.a=angle(f,target);f.timer-=dt;
      if(f.timer<=0){
        f.timer=f.tower?.145:.4/(1+.33*this.rank('drone'));
        this.shot(f,f.a,590,f.tower?12+6*this.rank('sentry'):12+this.level,-1,{pierce:f.tower?this.rank('link'):0,ally:true});
      }
    }
    this.friends=this.friends.filter(f=>!f.tower||f.life>0);
    if(this.rank('well')&&(this.well-=dt)<0&&this.enemies.length){
      this.well=10-this.rank('well')*1.5;
      this.zone(this.pick(this.enemies),159,1.6,85+55*this.rank('ruin'),true,{gravity:true});
    }
  }
  bossAI(e,dt,a,d){
    const stage=e.hp/e.max<.5?2:1,k=e.kind;
    if(e.stage!==stage){
      if(stage===2){banner('Enraged',roster[k][0]);ring(e,220,'#ff343a');sound('blast')}
      e.stage=stage;
    }
    e.a=a;
    travel(e,a+e.side*(d>310?.55:1.54),e.speed*dt*stage);
    if(e.timer>0)return;
    const n=e.step++,p=this.p;
    if(k===16){
      if(n%3===0){e.wind=.86;e.charge=a;e.timer=2.35}
      else{
        this.fan(e,10+3*stage,142+stage*15,10,k,a+n*.32);
        if(stage===2)this.zone(p,80,1,14,false,{kind:k});
        e.timer=1.35;
      }
    }else if(k===17){
      if(n%4===0){
        for(let j=0;j<stage+1;j++)this.spawn(j===0?2:1,offset(e,j*PI*2/3,70));
      }else if(n%4===2){
        for(let i=-2;i<=2;i++)this.zone(offset(p,a+PI/2,115*i),73,.96,15,false,{kind:k});
      }else{
        for(let j=-3-stage;j<=3+stage;j++){
          this.shot(e,a+j*.175,232,10,k);
          this.shot(e,a+j*.175+.08,150,9,k);
        }
      }
      e.timer=1.68-stage*.18;
    }else{
      if(n%8===0){
        for(let j=0;j<stage+1;j++){
          const dir=a+PI*j/(stage+1);
          this.zone(offset(e,dir,-1400),16,1,17,false,{tip:offset(e,dir,1400),kind:k});
        }
        e.timer=1.45;
      }else if(n%8===4){
        for(let j=0;j<stage*3+1;j++)this.zone(offset(p,j*TAU/6,j?170:0),88,1.12,16,false,{kind:k});
        e.timer=1.5;
      }else{
        this.fan(e,8+2*stage,153,10,k,n*.23);
        this.shot(e,a,266,11,k);
        e.timer=.6;
      }
    }
    sound('enemy');
  }
  enemiesTick(dt){
    const p=this.p;
    if(!this.bossRoom&&this.sector>=4&&(this.storm-=dt)<=0){
      this.storm=8;
      const a=this.rand()*PI;
      if(this.act===1){
        const spot=offset(p,a,40);
        this.zone(offset(spot,a,-1400),15,1.38,12,false,{tip:offset(spot,a,1400),kind:8});
      }else{
        for(let i=-2;i<=2;i++)this.zone(offset(p,a,i*112),68,1.26,13,false,{kind:10});
      }
    }
    if(this.remaining>0&&((this.spawnTime-=dt)<=0||!this.enemies.length)){
      this.spawnTime=1.7;this.remaining--;
      this.spawn(this.type(),this.edge(),this.sector>3&&this.rand()<.1);
    }
    for(const e of this.enemies){
      if(e.hp<=0)continue;
      const k=e.kind,d=len(e,p),a=angle(e,p);
      const v=e.speed*dt*(e.elite?1.25:1)*(this.has('aura')&&d<185?.65:1);
      const orbit=(range,side=1)=>travel(e,a+e.side*(PI*.5+clamp((range-d)/100,-1.25,1.25)),v*side);
      const shoot=(da=0,speed=208)=>this.shot(e,a+da,speed,9,k);
      e.flash-=dt;e.age+=dt;e.timer-=dt;
      if(e.age<.48)continue;
      if(e.wind>0){
        if((e.wind-=dt)<=0){
          e.rush=k===16?.64:.4;
          sound('dash');
        }
      }else if(e.rush>0){
        e.rush-=dt;travel(e,e.charge,dt*(k===16?820:540));
        if(e.rush<=0&&k===16){this.fan(e,17,160,12,k);ring(e,130,'#fd4638');sound('blast')}
      }else if(k>=16)this.bossAI(e,dt,a,d);
      else{
        if(k!==5)e.a=a;
        if(k===0||k===3||k===14)travel(e,a,v);
        if(k===1||k===12){
          orbit(k===1?235:275);
          if(e.timer<=0){
            if(k===1)shoot();
            else this.fan(e,6,146,8,k,e.step++*.26);
            e.timer=k===1?1.9:1.12;
          }
        }
        if(k===2){
          travel(e,a,v);
          if(e.timer<=0){e.wind=.57;e.charge=a;e.timer=2.85}
        }
        if(k===4){orbit(140);if(e.timer<=0){e.timer=1.55;this.zone(e,65,2.25,13,false,{kind:k})}}
        if(k===5){
          e.a+=clamp(delta(a,e.a),-dt*1.5,dt*1.5);travel(e,e.a,v);
          if(e.timer<=0){for(let i=-1;i<=1;i++)shoot(i*.22,168);e.timer=2.55}
        }
        if(k===6){
          travel(e,a,v);
          if(d<105){
            p.slow=.18;
            if(e.timer<=0){this.hurt(6,k);e.timer=1.3}
          }
        }
        if(k===7)travel(e,a+sin(e.age*4)*.98,v);
        if(k===8){
          orbit(330,.7);
          if(e.timer<=0){
            this.zone(e,9,.86,12,false,{kind:k,tip:offset(e,a,1200)});
            e.timer=3.45;
          }
        }
        if(k===9){
          orbit(230);
          const t=this.enemies.find(u=>u!==e&&u.kind<15&&u.hp>0&&u.hp<u.max&&len(e,u)<215);
          e.link=t?.id;if(t)t.hp=min(t.max,t.hp+18*dt);
        }
        if(k===10){
          orbit(300,.55);
          if(e.timer<=0){this.zone(p,75,1.1,13,false,{kind:k});e.timer=2.25}
        }
        if(k===11){
          e.phase=e.age%3.2>1.95;
          travel(e,a+(e.phase?e.side:0),v*(e.phase?1.6:.94));
        }
        if(k===13)travel(e,a,v*(d>160?1:.35));
        if(k===15&&e.timer<=0){
          e.timer=max(2.45,5.2-.25*this.sector);
          if(this.enemies.length<35)this.spawn(this.type(),offset(e,a,45));
        }
      }
      bound(e,e.r+3);
      if(len(p,e)<e.r+11&&!e.phase){
        this.hurt(k>=16?17:k===14?5:10,k);
        if(k<15)travel(e,a,-24);
        else{travel(p,a,8);bound(p)}
      }
    }
    // Avoid packing several pursuers into the same silhouette.
    for(let i=0;i<this.enemies.length;i++){
      const e=this.enemies[i];if(e.kind>=15)continue;
      for(const u of this.enemies){
        if(u===e)continue;
        const d=len(e,u),margin=e.r+u.r+3;
        if(d<margin)travel(e,angle(u,e),min(2,(margin-d)*.14));
      }
      bound(e,e.r);
    }
  }
  projectiles(dt){
    const p=this.p,slow=(1-.08*this.rank('time'))*(this.has('ice')?.8:1);
    for(const b of this.shots){
      b.life-=dt;
      if(b.homing){
        const t=nearest(this.enemies,b);
        if(t)b.a+=clamp(delta(angle(b,t),b.a),-dt*8,dt*8);
      }
      travel(b,b.a,b.v*dt*(b.enemy>=0?slow:1));
      if(b.x<-15||b.y<-15||b.x>W+15||b.y>H+15){b.life=0;continue}
      if(b.enemy>=0){
        if(len(p,b)<b.r+10){this.hurt(b.d,b.enemy);b.life=0}
        continue;
      }
      for(const e of this.enemies){
        if(e.hp<=0||e.phase||e.sealed||len(b,e)>b.r+e.r||b.hit?.includes(e.id))continue;
        this.hit(e,b.d,this.rand()<.07*this.rank('crit')+(this.ship===3?.14:0));
        spark(b,3,'#ffe6b9',80);
        if(b.main&&this.rand()<.13*this.rank('split')){
          for(const dir of [-1,1])this.shot(e,b.a+dir*.88,450,b.d*.76,-1,{hit:[e.id]});
        }
        if(b.pierce--<=0){b.life=0;break}
        (b.hit??=[]).push(e.id);
      }
    }
    this.shots=this.shots.filter(s=>s.life>0);
    for(const z of this.zones){
      z.t-=dt;
      if(z.gravity)for(const e of this.enemies)if(e.kind<15&&len(e,z)<z.r)travel(e,angle(e,z),dt*180);
      if(z.t>0)continue;
      if(z.friendly){
        for(const e of this.enemies)if(e.hp>0&&len(e,z)<e.r+z.r)this.hit(e,z.d);
        ring(z,z.r,'#8affff');
      }else{
        if(z.tip)lineFX(z,z.tip,'#ff5241',z.r*2,.25);
        else ring(z,z.r,'#ff3931');
        if((z.tip?lineDistance(p,z,z.tip):len(p,z))<z.r+9)this.hurt(z.d,z.kind);
      }
    }
    this.zones=this.zones.filter(z=>z.t>0);
  }
  tick(dt,input){
    if(this.dead)return;
    this.time+=dt;this.elapsed+=dt;
    if((this.comboTime-=dt)<0)this.chain=0;
    this.player(dt,input);
    if(!this.cleared){
      this.enemiesTick(dt);this.allies(dt);this.projectiles(dt);
      this.enemies=this.enemies.filter(e=>e.hp>0);
      if(this.dead){gameOver();return}
      if(!this.enemies.length&&!this.remaining)this.clear();
    }else{
      this.portalAge+=dt;
      if(len(this.p,center)>60)this.portalReady=true;
      if(this.portalAge>1.1&&this.portalReady&&len(this.p,center)<40)enterRift();
    }
    for(const drop of this.drops){
      drop.life-=dt;
      if(this.cleared||len(this.p,drop)<(this.has('belt')?345:115))travel(drop,angle(drop,this.p),dt*420);
      if(len(this.p,drop)<24)this.collect(drop);
    }
    this.drops=this.drops.filter(d=>d.life>0);
  }
  collect(drop){
    if(drop.sp){this.charges++;float(this.p,'+1 SP','#ffe79a');sound('level')}
    else this.heal(14);
    drop.life=0;
  }
  clear(){
    this.cleared=true;this.shots=[];this.zones=[];
    this.addScore(this.sector*800);
    this.charges+=this.route===1?4:1;
    this.gain(7);record('clears');record('sector',this.sector,true);record('best',this.score,true);
    if(this.difficulty===2)record('daily');
    if(!this.loss)record('perfect');
    this.heal(this.rank('repair')*8+4*this.meta[3]);
    const pool=relics.filter(r=>!this.has(r[0])).map(x=>x[0]);
    if(pool.length<3)pool.push('gift','gift','gift');
    this.draft=this.deal(pool);
    sound('clear');banner('Sector clear','Enter the rift');ring(center,145,'#65fef1');
    save();
  }
  deal(pool){
    const r=[0,1,2,3,4];
    return [0,1,2].map(()=>[pool.splice(floor(this.rand()*pool.length),1)[0],r.splice(floor(this.rand()*r.length),1)[0]]);
  }
  next([item,route]){
    if(!this.has(item))this.relics.push(item);
    if(item==='gift')this.charges+=4;
    if(item==='heart')this.heal(32);
    this.route=(this.sector+1)%3===0?-1:route;
    if(this.route===2)this.heal(25);
    if(this.route===4)this.gain(15);
    record('relics',this.relics.length,true);
    this.sector++;this.enter();
  }
}
