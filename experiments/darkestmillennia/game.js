'use strict';
const $=id=>document.getElementById(id);
const sprites=new Image();
const world=$('world'), ctx=world.getContext('2d');
ctx.scale(2.5,2.5);
function sprite(c,name,x,y,a=0,scale=1){
  const [sx,sy,w,h]=frames[name];
  c.save();c.translate(x,y);c.rotate(a);c.scale(scale/3,scale/3);
  c.drawImage(sprites,sx,sy,w,h,-w/2,-h/2,w,h);c.restore();
}
function icon(canvas,name){
  const [,,w,h]=frames[name];
  canvas.width=w;canvas.height=h;
  sprite(canvas.getContext('2d'),name,w/2,h/2,0,3);
}
const sky=$('space').getContext('2d');
const stars=Array.from({length:240},()=>[roll(),roll(),roll(),roll(TAU)]);
const swarm=Array.from({length:30},(_,i)=>[regular[i%8],roll(.16)+.37,roll(TAU),roll(1.1)+.85]);
function resize(){
  const d=min(2,devicePixelRatio);
  sky.canvas.width=innerWidth*d;sky.canvas.height=innerHeight*d;sky.scale(d,d);
}
resize();window.addEventListener('resize',resize);
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function titleScene(t){
  const w=innerWidth,h=innerHeight,r=min(w,h);
  sky.clearRect(0,0,w,h);
  sky.save();sky.translate(w/2,h*.4);
  for(const [x,y,z,k] of stars){
    sky.fillStyle='rgba(220,235,255,'+(.32+.24*sin(t+k))+')';
    sky.fillRect((x-.5)*w,(y-.4)*h,1+z,1+z);
  }
  sky.save();sky.rotate(t*.025);sky.globalAlpha=.16;
  sprite(sky,'OmegaCore',0,0,0,r*.0148);
  sky.lineWidth=1;
  for(let i=0;i<3;i++){
    sky.strokeStyle=i===1?'#ed243e':'#a44954';
    sky.setLineDash(i===1?[1,7]:[r*.14,12]);
    sky.beginPath();sky.arc(0,0,r*(.42+i*.024),0,TAU);sky.stroke();
  }
  sky.restore();
  for(const [name,radius,phase,size] of swarm){
    const a=phase+t*.052;
    const x=w*radius*cos(a),y=h*.59*sin(a);
    const fade=clamp((abs(x)/w-.28)*8,0,1);
    if(!fade)continue;
    sky.globalAlpha=fade*(size*.35);
    sky.shadowColor='#ff102b';sky.shadowBlur=10;
    sprite(sky,name,x,y,atan2(-y,-x)+TAU/4,size*min(1.1,r/560));
  }
  sky.restore();
}
function line(p,q,color,width=1){
  ctx.strokeStyle=color;ctx.lineWidth=width;
  ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
}
function ring(p,r,color,width=1){
  ctx.lineWidth=width;ctx.strokeStyle=color;
  ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.stroke();
}
function label(text,x,y,size=13,color='#e0edf7'){
  ctx.save();ctx.font=size+'px Trebuchet MS, sans-serif';ctx.textAlign='center';ctx.fillStyle=color;
  ctx.shadowColor='black';ctx.shadowBlur=5;ctx.fillText(text,x,y);ctx.restore();
}
function drawPortal(g){
  const red=g.stage===2, t=g.time;
  ctx.save();ctx.translate(portal.x,portal.y);ctx.rotate(t*.042);
  const bloom=ctx.createRadialGradient(0,0,0,0,0,39);
  bloom.addColorStop(0,'white');bloom.addColorStop(.28,red?'#fa384bba':'#68dbffb0');bloom.addColorStop(1,'transparent');
  ctx.fillStyle=bloom;ctx.fillRect(-40,-40,80,80);
  ctx.globalAlpha=min(1,g.portalAge/33);
  for(let i=0;i<10;i++){
    ctx.rotate(TAU/10);
    ctx.fillStyle=red?'#ff3d454c':'#ebfaff42';
    ctx.beginPath();ctx.ellipse(0,13,6,21,.55+.48*sin(t*.05),0,TAU);ctx.fill();
  }
  ctx.restore();
  label('Stage '+(g.stage+1)+' Portal',300,190,18,red?'#ff7175':'white');
  line({x:246,y:195},{x:354,y:195},red?'#cb303b':'#6e8ca0');
  if(g.points)label('Skills · '+g.points+' point'+(g.points===1?'':'s')+' available',300,309,18,'#adf471');
}
function draw(g){
  const p=g.hero,t=g.time,scale=clamp(550/world.clientWidth,1,1.26);
  ctx.fillStyle='#010305';ctx.fillRect(0,0,600,474);
  for(const [x,y,z] of stars){ctx.fillStyle=z>.5?'#12202b':'#0d141b';ctx.fillRect(x*600,y*474,1,1)}
  if(g.portalAge>=0)drawPortal(g);
  for(const b of g.bases){
    sprite(ctx,b.name+'Base'+(b.flash?'Flash':''),b.x,b.y,b.a===undefined?0:b.a+TAU/4);
    if(b.hp<b.max)line({x:b.x-10,y:b.y+13},{x:b.x-10+20*b.hp/b.max,y:b.y+13},'#ff5463',1.6);
    if(b.hit)ring(b,12,'#9efaff');
  }
  const core=g.units.find(u=>u.name==='OmegaCore');
  for(const u of g.units){
    if(u.link)line(u,p,'#ff385c',2);
    const name=u.name==='Crawler'?'OmegaCrawler':u.name+(u.plus?'+':'');
    const a=['Shuriken','Splitter'].includes(u.name)?t*.25:u.a+TAU/4;
    sprite(ctx,name,u.x,u.y,a,u.plus?min(1.5,1+g.stage/100):u===core?1:scale);
    if(u.hit)ring(u,u.r,'#fff8');
  }
  if(core){
    const end=offset(core,core.a,850);
    if(core.charging||core.firing)line(core,end,'#ff2444',core.firing?6:1);
    if(core.firing)line(core,end,'#fff',1.5);
    label('OMEGA CORE',300,18,13,'#ff6874');
    line({x:142,y:25},{x:142+316*core.hp/core.max,y:25},'#f33142',3);
  }
  for(const m of g.mines)sprite(ctx,'OmegaMine',m.x,m.y,t*.12);
  for(const n of g.nests)sprite(ctx,'OmegaCrawlerSpawn',n.x,n.y,t*.1);
  for(const w of g.wells)sprite(ctx,'GravCore',w.x,w.y,-t*.1);
  for(const i of g.items)sprite(ctx,i.name,i.x,i.y,0,1.3+.18*sin(t*.2));
  for(const b of g.shots)sprite(ctx,b.sprite,b.x,b.y,b.a+TAU/4,scale);
  if(g.guardian&&g.s.ElectricZone){
    line(p,g.guardian,'#39caff45',4+2*g.s.HighVoltage);
    line(p,g.guardian,'#a4faff',1+g.s.HighVoltage*.5+sin(t)*.5);
  }
  if(g.guardian)sprite(ctx,'Guardian',g.guardian.x,g.guardian.y,g.guardian.a+TAU/4);
  if(g.sentry)sprite(ctx,'SentryGun',g.sentry.x,g.sentry.y,g.sentry.a+TAU/4);
  ctx.globalAlpha=g.dead?max(0,1-g.deathAge/20):g.phase ? .55+.2*sin(t) : 1;
  sprite(ctx,'Player',p.x,p.y,p.a+TAU/4,1.1*scale);
  ctx.globalAlpha=1;
  if(g.shield)sprite(ctx,'PhaseShield',p.x,p.y,t*.12,1.4);
  if(g.frenzy)ring(p,18,'#ff4162',2);
  for(const f of g.fx){
    const v=f.age/f.life;
    ctx.globalAlpha=1-v;
    if(f.name==='wave')ring(f,2+f.scale*v,'#a4eaff',2);
    else if(f.name==='beam'||f.name==='jump'){
      const end=offset(f,f.a,f.name==='beam'?820:f.scale);
      line(f,end,'#00bdff88',12*(1-v));line(f,end,'#e5ffff',4*(1-v));
    }else sprite(ctx,f.name,f.x,f.y,f.name==='LevelUp'?0:v*3,f.scale*(.55+v));
  }
  ctx.globalAlpha=1;
  if(g.flash){ctx.strokeStyle='rgba(255,38,52,'+g.flash*.12+')';ctx.lineWidth=10;ctx.strokeRect(0,0,600,474)}
  if(!core && (g.portalAge>=0 || (g.stage===1 && !g.bases.some(b=>b.y<43 && abs(b.x-300)<174) && p.y>45))){
    const tip=g.portalAge>=0?'Move into the portal':g.bases.length?'Destroy every base to clear the stage':g.units.length+' machines left';
    label(tip,300,24,15*scale);
  }
  if(input.visible)sprite(ctx,'Crosshair',input.aim.x,input.aim.y,0,input.shoot ? .86 : 1);
  hud(g);
}

let game,mode='menu',historyStack=[],branch=0,focusId='Accuracy',last=0,debt=0;
const input={x:0,y:0,aim:{x:300,y:235},shoot:false,visible:false};
const keys=new Set(),dirs={move:{},aim:{}};
const stickIds=Object.keys(dirs);
let pendingMove=null;
let soundOn=true,audio;
try{soundOn=localStorage.ddprAudio!=='off'}catch{}
const buffers={},played={},pending=new Set();
function unlock(){
  if(!soundOn||!window.AudioContext)return;
  if(!audio||audio.state==='closed'){
    audio=new AudioContext();
    for(const n of Object.keys(played))delete played[n];
    // Decode only once. A first tap can request a sound before it is ready.
    for(const [id,encoded] of Object.entries(soundBank)){
      if(buffers[id])continue;
      const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
      audio.decodeAudioData(bytes.buffer).then(buffer=>{
        buffers[id]=buffer;
        if(pending.delete(+id))sound(+id);
      }).catch(error=>console.warn('Could not decode sound',id,error));
    }
  }
  if(audio.state!=='running')audio.resume().catch(error=>console.warn('Could not resume audio',error));
}
function recoverAudio(){
  if(audio&&audio.state!=='running'&&soundOn)unlock();
}
document.addEventListener('pointerdown',recoverAudio,true);
document.addEventListener('keydown',recoverAudio,true);
function sound(n){
  if(!soundOn||!audio)return;
  if(!buffers[n]){pending.add(n);return}
  if(played[n]>audio.currentTime-.07)return;
  const source=audio.createBufferSource(),volume=audio.createGain();
  source.buffer=buffers[n];volume.gain.value=[3,10,11,12].includes(n) ? .23 : .49;
  source.connect(volume).connect(audio.destination);source.start();played[n]=audio.currentTime;
}
function audioLabel(){
  $('sound').setAttribute('aria-pressed',soundOn);
  $('sound').querySelector('use').setAttribute('href',soundOn?'#volume':'#mute');
  document.querySelector('.toggleAudio').textContent=soundOn?'Sound On':'Sound Off';
}
function toggleAudio(){
  soundOn=!soundOn;
  try{localStorage.ddprAudio=soundOn?'on':'off'}catch{}
  audioLabel();
  if(soundOn){unlock();sound(4)}else{pending.clear();audio?.suspend()}
}
$('sound').onclick=document.querySelector('.toggleAudio').onclick=toggleAudio;
audioLabel();
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('full').hidden=true}
};
function text(id,value){
  const el=$(id);if(el.textContent!==String(value))el.textContent=value;
}
function hud(g){
  text('life',g.hero.hp+'/'+g.maxHP);text('stage',g.stage||'—');text('score',g.score.toLocaleString());
  text('points',g.points);text('lv',g.level);text('xp',g.xp+'/'+g.next);
  const bars=document.querySelectorAll('.meters i');
  bars[0].style.width=100*g.hero.hp/g.maxHP+'%';bars[1].style.width=100*g.xp/g.next+'%';
  for(const btn of $('abilities').querySelectorAll('button')){
    const id=btn.dataset.id;
    btn.classList.toggle('selected',id===g.selected);
    const out=btn.querySelector('output'),time=g.cd[id];
    out.textContent=time?ceil(time/25)+'s':'';
    btn.disabled=time>0 || g.portalAge>=0;
  }
}
function abilities(){
  const el=$('abilities');el.replaceChildren();
  if(!game.s[game.selected])game.selected=activeSkills.find(id=>game.s[id]);
  for(const id of activeSkills){
    if(!game.s[id])continue;
    const btn=document.createElement('button');
    btn.dataset.id=id;btn.title=displayName(id);btn.setAttribute('aria-label',btn.title);
    btn.innerHTML='<canvas></canvas><small>'+activeKeys[id]+'</small><output></output>';
    icon(btn.firstChild,id+'Icon');
    // A second or third finger gets a pointerdown but may never get a click.
    btn.onpointerdown=e=>{
      if(e.pointerType==='mouse'||btn.disabled)return;
      e.preventDefault();
      activate(id);
      if(game.cd[id]>0)btn.disabled=true;
    };
    btn.onclick=e=>{
      if(btn.disabled||e.pointerType==='touch'||e.pointerType==='pen')return;
      btn.blur();activate(id);
    };
    el.append(btn);
  }
  if(!el.children.length)el.innerHTML='<span class="hint desktop">WASD to move · Hold mouse to fire · K for skills</span><span class="hint mobile">Drag anywhere on either side</span>';
}
function activate(id){
  if(mode!=='playing'||!game.s[id])return;
  game.selected=id;game.use(id,input.aim);
}
function clearInput(){
  keys.clear();input.shoot=false;input.visible=false;input.stickAim=false;
  pendingMove=null;
  for(const id of stickIds)resetStick(id);
  fieldPointer=null;
}
function closeDialogs(){for(const d of document.querySelectorAll('dialog[open]'))d.close()}
function start(continuing=false){
  if(!sprites.naturalWidth)return;
  dismissNotice();resetCode();
  game=continuing?restoreRun(savedRun):new Arena(sound);
  if(!continuing&&bonusPoints){
    game.points+=bonusPoints;
    setBonus(0);
  }
  branch=0;focusId='Accuracy';
  input.aim={...portal};$('menu').hidden=true;$('playfield').hidden=false;
  document.body.classList.add('playing');resume();sound(23);
}
function newRun(){
  if(!savedRun)return start();
  text('confirmText',saveLabel(savedRun)+'. Starting over ends this run. You keep your achievements and start with '+nextPoints()+' skill points.');
  $('replace').showModal();
}
function resume(){
  closeDialogs();document.activeElement.blur();clearInput();mode='playing';
  historyStack=[];debt=0;last=performance.now();abilities();draw(game);unlock();saveRun();
}
function pause(){
  if(mode!=='playing'||game.dead)return;
  clearInput();mode='pause';saveRun();
  text('saveInfo',(storageOK?'Saved · ':'')+saveLabel(game));
  $('pauseMenu').showModal();
}
function menu(){
  if(game&&!game.dead)saveRun();
  closeDialogs();clearInput();mode='menu';game=null;updateMenu();dismissNotice();
  $('menu').hidden=false;$('playfield').hidden=true;document.body.classList.remove('playing');
}
$('help').onclick=()=>{unlock();$('guide').showModal();$('guide').scrollTop=0};
$('back').onclick=()=>$('guide').close();
$('start').onclick=$('again').onclick=newRun;
$('continue').onclick=()=>start(true);
$('keep').onclick=()=>$('replace').close();
$('replaceRun').onclick=()=>start();
$('pauseButton').onclick=pause;$('resume').onclick=$('done').onclick=$('closeSkills').onclick=resume;
document.querySelectorAll('.home').forEach(b=>b.onclick=menu);
for(const id of ['tree','pauseMenu','over'])$(id).oncancel=e=>{e.preventDefault();mode==='over'?menu():resume()};
window.addEventListener('blur',pause);
function suspendRun(){
  if(mode==='playing'&&!game.dead)pause();
  else if(game)saveRun();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendRun()});
window.addEventListener('pagehide',suspendRun);
function end(){
  mode='over';clearInput();sound(27);
  saveRun();dismissNotice();
  const n=game.earned.length;
  text('recap',n?'Achievements · +'+n+' SP on future runs':'View achievements');
  text('again','Play Again · '+nextPoints()+' SP');
  text('summary','Stage '+game.stage+' · '+game.rank+' · Defeated by '+displayName(game.killer));
  text('finalScore',game.score.toLocaleString()+' points');
  report(0);$('over').showModal();$('over').scrollTop=0;
}
function report(n){
  [...$('categories').children].forEach((b,i)=>b.classList.toggle('current',n===i));
  const data=[game.damageTaken,game.kills,game.destroyed][n];
  const entries=Object.entries(data);
  entries.push(['Total',Object.values(data).reduce((a,b)=>a+b,0)],['Hearts collected',game.hearts]);
  $('report').innerHTML=entries.map(([id,num])=>'<div>'+displayName(id)+'<b>'+num+'</b></div>').join('');
}
[...$('categories').children].forEach((b,i)=>b.onclick=()=>report(i));

const nodes={},positions=[
 [[25,9],[75,9],[13,25],[62,25],[13,41],[62,41],[38,57],[16,73],[76,73],[16,90],[76,90]],
 [[30,9],[79,9],[15,25],[68,25],[15,41],[68,41],[42,57],[16,73],[76,73],[16,90],[76,90]],
 [[50,9],[22,25],[78,25],[22,41],[78,41],[20,57],[71,57],[41,73],[86,73],[41,90],[86,90]]
];
function makeTree(){
  layout.forEach((ids,i)=>{
    const tab=document.createElement('button');tab.textContent=branches[i];
    tab.onclick=()=>{branch=i;focusId=ids[0];refreshTree()};
    $('branchTabs').append(tab);
    const col=document.createElement('div');
    col.className='branch';col.style.setProperty('--accent',['#adf471','#74e7ff','#ff737b'][i]);
    col.innerHTML='<h3>'+branches[i]+'</h3><div class="nodes"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div>';
    const root=col.lastChild,svg=root.firstChild;
    ids.forEach((id,j)=>{
      const [x,y]=positions[i][j],btn=document.createElement('button');
      nodes[id]=btn;
      btn.style.cssText='left:'+x+'%;top:'+y+'%';
      btn.innerHTML='<canvas></canvas><span></span>';icon(btn.firstChild,id+'Icon');
      btn.title=displayName(id);btn.setAttribute('aria-label',btn.title);
      btn.onclick=()=>{focusId=id;branch=i;refreshTree()};
      for(const k of skills[id].parents){
        const [a,b]=positions[i][ids.indexOf(k)];
        const path=document.createElementNS('http://www.w3.org/2000/svg','path');
        path.setAttribute('d','M'+a+' '+b+' L'+x+' '+y);svg.append(path);
      }
      root.append(btn);
    });
    $('branches').append(col);
  });
}
function refreshTree(){
  const g=game,s=g.s,id=focusId,skill=skills[id],level=s[id];
  text('sp',g.points+' point'+(g.points===1?'':'s'));
  $('stats').innerHTML=['Level '+g.level,'Life '+g.hero.hp+'/'+g.maxHP,'Speed '+g.speed.toFixed(1),'Damage '+g.damage].map(x=>'<span>'+x+'</span>').join('');
  [...$('branches').children].forEach((el,i)=>{
    el.classList.toggle('show',i===branch);
    $('branchTabs').children[i].classList.toggle('current',i===branch);
  });
  for(const [name,btn] of Object.entries(nodes)){
    btn.classList.toggle('locked',!g.available(name));
    btn.classList.toggle('learned',s[name]>0);
    btn.classList.toggle('chosen',name===id);
    btn.lastChild.textContent=s[name]+'/'+skills[name].max;
  }
  const missing=skill.parents.filter(k=>!s[k]).map(displayName);
  text('skillName',displayName(id)+' · '+level+'/'+skill.max+(activeKeys[id]?' · Active':''));
  text('description',(missing.length?'Requires '+missing.join(' and ')+'. ':'')+descriptions[id]);
  text('upgrade',level===skill.max?'Max':'Upgrade');
  $('upgrade').disabled=level===skill.max||!g.points||missing.length>0;
  $('undo').disabled=!historyStack.length;
  text('heal','Heal 25 · '+g.healPrice+' pt'+(g.healPrice>1?'s':''));
  $('heal').disabled=g.points<g.healPrice||g.hero.hp>=g.maxHP;
}
function openTree(){
  if(!game||game.dead)return;
  clearInput();closeDialogs();mode='skills';refreshTree();$('tree').showModal();$('tree').scrollTop=0;
}
$('skills').onclick=$('openSkills').onclick=openTree;
function recordChange(){
  historyStack.push({s:{...game.s},points:game.points,hp:game.hero.hp,healPrice:game.healPrice,selected:game.selected});
}
$('upgrade').onclick=()=>{recordChange();game.spend(focusId);refreshTree();saveRun()};
$('heal').onclick=()=>{recordChange();game.heal();refreshTree();saveRun()};
$('undo').onclick=()=>{
  const {hp,...old}=historyStack.pop();Object.assign(game,old);game.hero.hp=hp;refreshTree();saveRun();
};

let fieldPointer=null;
function moveAim(e){
  const r=world.getBoundingClientRect();
  input.aim={x:clamp((e.clientX-r.left)*600/r.width,0,600),y:clamp((e.clientY-r.top)*474/r.height,0,474)};
  input.visible=true;
}
world.onpointerdown=e=>{
  if(e.pointerType==='touch'||mode!=='playing'||fieldPointer!==null)return;
  e.preventDefault();world.setPointerCapture(e.pointerId);fieldPointer=e.pointerId;
  moveAim(e);input.shoot=true;
};
world.onpointermove=e=>{if(e.pointerId===fieldPointer||e.pointerType==='mouse')moveAim(e)};
world.onpointerleave=()=>{if(fieldPointer===null)input.visible=false};
world.onpointerup=world.onpointercancel=world.onlostpointercapture=e=>{
  if(e.pointerId===fieldPointer){fieldPointer=null;input.shoot=Boolean(dirs.aim.active)}
};
const playfield=$('playfield');
playfield.oncontextmenu=playfield.onselectstart=e=>e.preventDefault();
// Native touches keep their identifiers even if a moving pad loses pointer
// capture. Use the browser's live contact list to recover missed releases.
const useTouchEvents='ontouchstart' in window;
function findTouch(list,key){
  for(const touch of list)if(touch.identifier===key)return touch;
}
function reconcileTouches(e){
  for(const id of stickIds){
    const key=dirs[id].touchId;
    if(key===undefined)continue;
    const changed=findTouch(e.changedTouches,key);
    // A new touch may reuse a stale contact's identifier.
    if(changed && e.type==='touchmove')dragStick(id,changed);
    else if(changed || !findTouch(e.touches,key))releaseStick(id,e.type==='touchend');
  }
}
if(useTouchEvents){
  for(const type of ['touchstart','touchmove','touchend','touchcancel']){
    window.addEventListener(type,reconcileTouches,{capture:true,passive:true});
  }
  playfield.addEventListener('touchstart',e=>{
    if(mode!=='playing'||e.target.closest('button'))return;
    e.preventDefault();
    for(const t of e.changedTouches)startStick(t,{touchId:t.identifier});
  },{passive:false});
}
// Mouse, pen and devices that only send pointer events.
playfield.onpointerdown=e=>{
  if(mode!=='playing'||e.target.closest('button'))return;
  if(e.pointerType==='touch' && useTouchEvents)return;
  if(e.pointerType!=='touch' && !e.target.closest('.pad'))return;
  e.preventDefault();
  const pad=startStick(e,{pointer:e.pointerId});
  if(pad)pad.setPointerCapture(e.pointerId);
};
for(const id of stickIds){
  $(id).onpointermove=e=>{
    if(dirs[id].pointer===e.pointerId)dragStick(id,e);
  };
}
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  window.addEventListener(type,e=>{
    for(const id of stickIds){
      if(dirs[id].pointer===e.pointerId)releaseStick(id,type==='pointerup');
    }
  },true);
}

function startStick(point,owner){
  // A finger keeps its original side even when it crosses the midpoint.
  const id=point.clientX<innerWidth/2?'move':'aim';
  if(dirs[id].pointer!==undefined||dirs[id].touchId!==undefined)return;
  const pad=$(id),b=pad.getBoundingClientRect();
  const d=dirs[id]={...owner,cx:point.clientX,cy:point.clientY,
    homeX:b.left+b.width/2,homeY:b.top+b.height/2,radius:(b.width||110)*.31};
  pad.classList.add('engaged');
  positionStick(pad,d);
  return pad;
}

function positionStick(pad,d){
  pad.style.transform='translate('+(d.cx-d.homeX)+'px,'+(d.cy-d.homeY)+'px)';
}

function resetStick(id){
  const pad=$(id);
  dirs[id]={};
  pad.classList.remove('engaged');
  pad.style.transform='';
  pad.querySelector('i').style.transform='';
}
function releaseStick(id,lifted){
  const d=dirs[id];
  // Carry a flick that started and ended between frames through one render.
  if(id==='move' && lifted && d.active && !d.sampled)pendingMove=d;
  resetStick(id);
  if(id==='aim'){
    input.stickAim=false;
    input.shoot=input.visible=fieldPointer!==null;
  }
}
function dragStick(id,point){
  const pad=$(id),d=dirs[id];
  const x=point.clientX-d.cx,y=point.clientY-d.cy,len=hypot(x,y);
  d.active=len>2;
  // Full throttle with less thumb travel, retaining fine control near center.
  const range=id==='move'?d.radius*.75:d.radius;
  d.x=d.active?x/max(len,range):0;
  d.y=d.active?y/max(len,range):0;
  // Let the base follow long swipes so reversing takes only a short drag.
  if(len>range){
    d.cx=point.clientX-d.x*range;
    d.cy=point.clientY-d.y*range;
    positionStick(pad,d);
  }
  pad.querySelector('i').style.transform='translate('+d.x*range+'px,'+d.y*range+'px)';
  if(id==='aim')input.shoot=d.active||fieldPointer!==null;
}
function touchControls(dt){
  const move=dirs.move.active?dirs.move:pendingMove,aim=dirs.aim;
  if(move && dt>0){
    game.steer(move.x,move.y,dt);
    move.sampled=true;
  }
  input.stickAim=Boolean(aim.active);
  if(aim.active){
    game.hero.a=atan2(aim.y,aim.x);
    input.aim=offset(game.hero,game.hero.a,185*hypot(aim.x,aim.y));
    bound(input.aim);input.visible=true;
  }
}
function controls(){
  if(dirs.move.active||pendingMove){input.x=input.y=0;return}
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  input.x=held('d','arrowright')-held('a','arrowleft');
  input.y=held('s','arrowdown')-held('w','arrowup');
}
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||$('guide').open||$('medals').open||$('replace').open)return;
  const k=e.key.toLowerCase();
  if(mode==='menu'&&!e.repeat)enterCode(k);
  if((k==='enter'||k===' ')&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&!e.repeat)return;
  if(e.repeat)return;
  if(k==='p'&&mode==='pause'){resume();return}
  if(k==='escape'&&mode==='playing'){e.preventDefault();pause();return}
  if(['k','enter','c'].includes(k)){
    if(mode==='playing')openTree();
    else if(mode==='skills'||mode==='pause')resume();
    else if(k==='enter'&&sprites.naturalWidth)start(!!savedRun);
    e.preventDefault();return;
  }
  if(mode!=='playing')return;
  if(k==='p'){pause();return}
  if(k===' '){e.preventDefault();activate(game.selected);return}
  const id=activeSkills[Number(k)-1];
  if(id&&game.s[id])game.selected=id;
  const hot=activeSkills.find(a=>activeKeys[a]===k.toUpperCase());
  if(hot)activate(hot);
  keys.add(k);
});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let skyTime=0;
function animate(now){
  const dt=clamp(now-last,0,200);last=now;
  if(mode==='menu' && !$('guide').open && !$('medals').open && (now-skyTime>40||!skyTime)){titleScene(reduced.matches?0:now/1000);skyTime=now}
  if(mode==='playing'){
    // Keep enemy, damage and cooldown timing on the original Flash clock.
    const moving=dirs.move.active||dirs.aim.active||pendingMove;
    const interval=1000/FPS;
    let remaining=dt;
    while(debt+remaining>=interval){
      const stepMs=interval-debt;
      if(!game.dead)touchControls(stepMs);
      controls();
      const stage=game.stage,cleared=game.cleared,dead=game.dead;
      game.tick(input);
      if(announcements.length||stage!==game.stage||cleared!==game.cleared||dead!==game.dead||game.time-lastSave>=3*FPS)saveRun();
      remaining-=stepMs;debt=0;
    }
    if(!game.dead && remaining>0)touchControls(remaining);
    debt+=remaining;
    if(dt>0)pendingMove=null;
    if(moving||remaining<dt)draw(game);
    if(game.deathAge>20)end();
  }
  requestAnimationFrame(animate);
}
sprites.onload=()=>{
  icon($('ship'),'Player');icon($('point'),'SkillPoint');
  document.querySelectorAll('[data-art]').forEach(c=>icon(c,c.dataset.art));
  makeTree();requestAnimationFrame(animate);$('start').disabled=$('continue').disabled=$('achievements').disabled=false;
};
setupCampaign();
sprites.src='darkestdaysplus/sprites.png';
if('serviceWorker' in navigator && location.protocol!=='file:'){
  navigator.serviceWorker.register('./darkestmillennia-sw.js',{scope:'./darkestmillennia.html'}).catch(console.warn);
}
