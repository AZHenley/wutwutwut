'use strict';
const $=id=>document.getElementById(id),field=$('field'),ctx=field.getContext('2d'),panel=$('panel');
const TAU=Math.PI*2,rand=Math.random,fmt=n=>Math.round(n).toLocaleString('en-US');
const day=()=>new Date().toISOString().slice(0,10);
const two=n=>String(n).padStart(2,'0');
const duration=t=>Math.floor(t/60)+':'+two(t%60);
const defaults={sound:true,music:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,guide:true,vibration:false};
let settings={...defaults},records={};
try{
  Object.assign(settings,JSON.parse(localStorage.astralPrefs||'{}'));
  records=JSON.parse(localStorage.astralRecords||'{}');
}catch{}
function save(){
  try{localStorage.astralPrefs=JSON.stringify(settings);localStorage.astralRecords=JSON.stringify(records)}catch{}
  $('best').textContent=fmt(records.journey||0);
  $('audio').querySelector('use').setAttribute('href',settings.sound?'#sound':'#mute');
  $('audio').setAttribute('aria-pressed',settings.sound);
  document.body.classList.toggle('quiet',!settings.motion);
}
save();
let state='menu',game,runDate,frameTime=0,sim=0,displayScore=0,shake=0,flash=0,turn=0,slide=0;
let starTime=2,particles=[],rings=[],trails=[],held=new Map(),drag=null,toastTimer,queued=false;
const colors=['#64f6ff','#ff91d2'];
const vibrate=n=>{if(settings.vibration&&navigator.vibrate)navigator.vibrate(n)};

// Music and game sounds share a scale and a delay line.
let ac,master,echo,beat=0,nextBeat=0,popTime=-1;
function unlock(){
  if(!settings.sound||!window.AudioContext)return;
  if(!ac){
    ac=new AudioContext();
    master=ac.createGain();master.gain.value=.48;
    const comp=ac.createDynamicsCompressor();
    master.connect(comp).connect(ac.destination);
    echo=ac.createDelay();echo.delayTime.value=.375;
    const feedback=ac.createGain();feedback.gain.value=.27;
    echo.connect(feedback);feedback.connect(echo);feedback.connect(master);
  }
  if(ac.state!=='running')ac.resume().catch(()=>{});
}
function tone(note,volume=.15,len=.35,wait=0,wave='sine',attack=.008,bend=0){
  if(!settings.sound||!ac||ac.state==='closed')return;
  const t=ac.currentTime+wait,o=ac.createOscillator(),a=ac.createGain(),freq=440*2**((note-69)/12);
  o.type=wave;o.frequency.value=freq;
  if(bend)o.frequency.exponentialRampToValueAtTime(freq*2**(bend/12),t+len);
  a.gain.setValueAtTime(.0001,t);
  a.gain.exponentialRampToValueAtTime(volume,t+attack);
  a.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(a);a.connect(master);
  if(len>.22)a.connect(echo);
  o.start(t);o.stop(t+len+.05);
}
function chime(notes,speed=.07,vol=.16){notes.forEach((n,i)=>tone(n,vol,1,i*speed))}
const scale=[60,62,64,67,69,72,74,76,79,81,84,86,88,91];
function music(){
  if(!ac||!settings.sound||!settings.music||ac.state!=='running')return;
  if(nextBeat<ac.currentTime)nextBeat=ac.currentTime;
  while(nextBeat-ac.currentTime<.1){
    const offset=nextBeat-ac.currentTime;
    const chord=[[45,52,60,64],[41,48,60,64],[48,55,62,64],[43,50,59,62]][Math.floor(beat/16)%4];
    if(beat%16===0)chord.forEach(n=>tone(n,.062,5.7,offset,'sine',.6));
    const melody=[7,6,4,3,2,4,1,2,3,5,6,7,8,6,4,1];
    if(beat%4===0)tone(scale[melody[(beat/4)%16]],.056,1.8,offset,'sine',.05);
    if(beat%2===1&&game.streak>0)tone(chord[(beat>>1)%4]+12,.033,.64,offset,'triangle',.012);
    if(beat%4===2&&game.level>1)tone(chord[0]-12,.095,.44,offset,'sine',.02,-6);
    beat++;nextBeat+=.1875;
  }
}
function msg(text){
  const el=$('toast');
  el.textContent=text;el.classList.remove('show');void el.offsetWidth;
  el.classList.add('show');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('show'),1350);
}
function burst(x,y,color,n,force){
  if(!settings.motion)return;
  for(let i=0;i<n&&particles.length<400;i++){
    const a=rand()*TAU,s=force*(.35+rand()),life=.26+rand()*.47;
    particles.push({x,y,dx:Math.cos(a)*s,dy:Math.sin(a)*s-1.8,life,total:life,size:.035+rand()*.109,color:i%4?color:'#fffde4'});
  }
}
function effect(name,data){
  switch(name){
    case 'move':tone(68+game.x%3,.06,.07);break;
    case 'rotate':turn-=data*Math.PI/2;tone(76,.085,.16,0,'sine',.007,5);break;
    case 'drop':turn=0;slide=game.x;drawQueue();tone(58,.12,.17,0,'sine',.005,-18);vibrate(8);break;
    case 'blocked':tone(43,.17,.19,0,'triangle',.01,-4);msg('Try another column');break;
    case 'land':
      burst(data.x+.5,13.72-data.y,colors[data.g.color],5,2.4);
      shake=Math.max(shake,.047);break;
    case 'match':chime([72,79,84],.058,.095);break;
    case 'scan':tone(69,.072,1,0,'sine',.14,12);break;
    case 'rise':tone(50,.12,.47,0,'triangle',.04,5);break;
    case 'pop':{
      const {x,y,g}=data;
      burst(x+.5,13.5-y,colors[g.color],12,5);
      if(settings.motion){
        rings.push({x:x+.5,y:13.5-y,life:.4,color:colors[g.color],r:.93});
        if(!game.powered && trails.length<24)trails.push({x:x+.5,y:13.5-y,t:0,color:colors[g.color]});
      }
      if(game.time-popTime>.026){
        tone(scale[x],.15,.54);popTime=game.time;
      }
      break;
    }
    case 'blast':
      tone(51,.34,.72,0,'triangle',.01,-21);
      shake=.17;flash=.17;vibrate(22);
      rings.push({x:data.x+.5,y:13.5-data.y,life:.4,color:'#ffe59d',r:3,ray:data.kind==='ray'});
      break;
    case 'starfall':
      game.announced=false;starTime=0;
      chime([45,52,60,64,69,72,76,81,84],.055,.22);shake=.28;flash=.44;vibrate(35);msg('✦ Starfall ✦');break;
    case 'cascade':msg('Cascade ×'+data);chime([72,76,79,84],.056);vibrate(16);break;
    case 'reward':
      if(data.levelUp){
        const discovery=discover();
        msg(discovery?'✦ '+discovery+' found':'✦ Level '+game.level+' ✦');chime([60,67,72,76,79,84],.09);
        $('land').style.filter='hue-rotate('+((game.level-1)*23%360)+'deg)';
      }else if(game.charge===MAX_CHARGE&&!game.announced){game.announced=true;msg('Starfall ready');chime([72,79,83,86])}
      else msg('+'+fmt(data.points)+(game.streak>1?'  ·  ×'+Math.min(5,game.streak)+' streak':''));
      break;
    case 'end':finish(data);break;
  }
}

// Render crystal facets once. All board geometry below uses grid units.
const spriteCache=new Map();
function gemImage(color,power,lit){
  const key=color+power+lit;
  if(spriteCache.has(key))return spriteCache.get(key);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=112;
  const c=canvas.getContext('2d');
  c.scale(1.12,1.12);
  const palette=color?['#ffe1f7','#ff88cf','#ee389e','#901880','#562170','#ffaddc']:['#ecffff','#74fff5','#00d5ee','#117fc5','#234399','#86fdff'];
  function path(points,fill,stroke,w=1){
    c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  const rim=[[16,4],[84,4],[96,16],[96,84],[84,96],[16,96],[4,84],[4,16]];
  const face=[[26,17],[74,17],[83,26],[83,74],[74,83],[26,83],[17,74],[17,26]];
  const bg=c.createLinearGradient(0,0,26,90);
  bg.addColorStop(0,palette[1]);bg.addColorStop(.44,palette[2]);bg.addColorStop(1,palette[3]);
  path(rim,bg);
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    path([rim[i],rim[j],face[j],face[i]],palette[[0,1,3,4,4,3,2,1][i]]);
    path([rim[i],rim[j],face[j]],'#fff2');
    path([face[i],face[j],[43,44]],i%2?'#fff1':'#10064810');
  }
  path(face,null,'#ffffff57',1.2);
  path(rim,null,lit?'#fffde5':palette[1],lit?5:1.8);
  c.save();c.translate(50,50);
  if(power){
    c.fillStyle='#25183f';c.strokeStyle='#ffe699';c.lineWidth=4;c.beginPath();c.arc(0,0,31,0,TAU);c.fill();c.stroke();
    if(power==='ray'){
      path([[-40,0],[-15,-12],[-20,-4],[20,-4],[15,-12],[40,0],[15,12],[20,4],[-20,4],[-15,12]],'#ffe796');
    }else{
      for(let i=0;i<4;i++){path([[0,-28],[5,-7],[0,5],[-5,-7]],'#ffe796');c.rotate(Math.PI/2)}
      c.fillStyle='#fff';c.beginPath();c.arc(0,0,10,0,TAU);c.fill();
    }
  }else if(color){
    c.beginPath();c.arc(0,0,20,0,TAU);c.strokeStyle='#ffecffa8';c.lineWidth=4;c.stroke();
    c.beginPath();c.arc(0,0,6,0,TAU);c.fillStyle='#ffdaf5';c.fill();
  }else path([[0,-23],[19,0],[0,23],[-19,0]],'#116ab035','#d6ffffc9',4);
  c.restore();
  if(lit){path(face,'#ffffdf52');path(rim,null,'#fff4a5',4)}
  path([[14,14],[42,10],[21,18],[11,38]],'#fff9');
  spriteCache.set(key,canvas);
  return canvas;
}
function drawGem(c,g,x,y,size=1){
  c.drawImage(gemImage(g.color,g.power,g.lit&&g.landed),x,y,size,size);
}
function piece(c,p,x,y,size){
  p.forEach((g,i)=>drawGem(c,g,x+i%2*size,y+(i>>1)*size,size));
}
function drawQueue(){
  const c=$('next').getContext('2d');
  c.clearRect(0,0,192,84);
  piece(c,game.queue[0],0,0,42);
  c.globalAlpha=.72;piece(c,game.queue[1],112,8,34);c.globalAlpha=1;
}
const sky=$('sky'),space=sky.getContext('2d');
const motes=Array.from({length:72},()=>({x:rand(),y:rand(),p:rand()*TAU,s:.5+rand()*1.7}));
function resize(){
  const scale=Math.min(devicePixelRatio,2);
  sky.width=Math.ceil(innerWidth*scale);sky.height=Math.ceil(innerHeight*scale);
  space.setTransform(scale,0,0,scale,0,0);
  const unit=Math.ceil(field.clientWidth*scale/W)||64;
  field.width=unit*W;field.height=unit*15;
  if(game)draw(0);
}
window.addEventListener('resize',resize);
function twinkle(t){
  const w=innerWidth,h=innerHeight;
  space.clearRect(0,0,w,h);
  if(!settings.motion)return;
  for(const m of motes){
    const y=((m.y*h-t*4*m.s)%h+h)%h,x=m.x*w+Math.sin(m.p+t*.36)*7;
    const b=(1+Math.sin(t*1.7+m.p))*.45;
    space.globalAlpha=b;
    space.fillStyle=m.p<2?'#ffe5aa':'#d7faff';
    space.beginPath();space.arc(x,y,m.s*.79,0,TAU);space.fill();
    if(m.s>1.8&&b>.7){
      space.fillRect(x-.5,y-m.s*3,1,m.s*6);space.fillRect(x-m.s*2,y-.5,m.s*4,1);
    }
  }
  const phase=t%8;
  if(phase<1.5){
    const x=w*(.15+((Math.floor(t/8)*.327)%1))-phase*200,y=h*.05+phase*90;
    const g=space.createLinearGradient(x,y,x+110,y-50);
    g.addColorStop(0,'white');g.addColorStop(1,'#7acfff00');
    space.globalAlpha=Math.sin(phase*Math.PI/1.5);space.strokeStyle=g;space.lineWidth=2;
    space.beginPath();space.moveTo(x,y);space.lineTo(x+110,y-50);space.stroke();
  }
  space.globalAlpha=1;
}
function draw(dt){
  const c=ctx,g=game,unit=field.width/W,fx=settings.motion;
  const pulse=fx?.5+.5*Math.sin(g.time*5):.6;
  c.setTransform(unit,0,0,unit,0,0);
  c.clearRect(0,0,W,15);
  c.save();
  shake*=Math.exp(-dt*17);flash=Math.max(0,flash-1.7*dt);
  if(fx&&shake>.005)c.translate((rand()-.5)*shake,(rand()-.5)*shake);
  c.fillStyle='#43679926';c.fillRect(0,0,W,2);
  c.fillStyle='#fb5084'+(g.danger?'68':'12');c.fillRect(0,2,W,.98);
  c.fillStyle=g.danger?'#ff719c':'#ff719c80';c.fillRect(0,2,W,.032);
  c.fillStyle='#679add26';
  for(let i=1;i<W;i++)c.fillRect(i-.012,2,.024,H);
  for(let i=3;i<=14;i++)c.fillRect(0,i-.012,W,.024);
  c.save();
  c.translate(W/2,6.4);
  c.scale(.049,.049);
  constellation(c,(g.level-1)%atlas.length,.23+.055*pulse);
  c.restore();
  slide=fx?slide+(g.x-slide)*(1-Math.exp(-dt*34)):g.x;
  turn=fx?turn*Math.exp(-dt*31):0;
  const blocked=g.blocked;
  c.fillStyle=blocked?'#ff32551c':'#76ebff0f';c.fillRect(slide,2,2,H);
  c.fillStyle=blocked?'#ff6490':'#9eefff';c.fillRect(slide,1.97,2,.045);
  if(settings.guide&&!blocked){
    g.current.forEach((tile,i)=>{
      const x=g.x+i%2,y=12-g.cols[x].length+(i>>1);
      c.globalAlpha=.28;drawGem(c,tile,x,y);c.globalAlpha=.86;
      c.strokeStyle=colors[tile.color];c.lineWidth=.039;c.strokeRect(x+.055,y+.055,.89,.89);
    });
    c.globalAlpha=1;
  }
  c.save();c.translate(slide+1,1);c.rotate(turn);
  const zoom=fx?1-.22*g.inputDelay/.115:1;c.scale(zoom,zoom);
  piece(c,g.current,-1,-1,1);c.restore();
  for(let x=0;x<W;x++)for(const tile of g.cols[x]){
    if(!tile)continue;
    const y=13-tile.y;
    if(fx&&!tile.landed){
      const trail=c.createLinearGradient(0,y-2.4,0,y+.8);
      trail.addColorStop(0,colors[tile.color]+'00');trail.addColorStop(1,colors[tile.color]+'9c');
      c.fillStyle=trail;c.fillRect(x+.14,y-2.4,.72,3.2);
    }
    drawGem(c,tile,x,y);
    if(tile.lit&&tile.landed){
      c.fillStyle='rgba(255,255,230,'+(.09+.18*pulse)+')';c.fillRect(x,y,1,1);
      c.strokeStyle='#fff3ae';c.lineWidth=.044;c.strokeRect(x+.014,y+.014,.972,.972);
      c.fillStyle='#fff';c.fillRect(x+.47,y+.13+g.time%1*.68,.07,.11);
    }
  }
  if(g.mode!=='zen'){
    g.incoming.forEach((tile,i)=>{
      c.globalAlpha=i<g.rise*W?.94:.28;drawGem(c,tile,i+.14,14.17,.72);
    });
    c.globalAlpha=1;c.fillStyle=g.rise>.8?'#ff85a1':'#9faeff';
    c.fillRect(0,14,W*g.rise,.045);
  }else{
    c.fillStyle='#9ab1d9';c.textAlign='center';c.font='.34px system-ui';
    c.fillText('✦     Z E N     ✦',7,14.65);
  }
  if(g.phase==='scan'){
    const x=g.clock*W,b=c.createLinearGradient(x-2.5,0,x+.5,0);
    b.addColorStop(0,'#3d85ff00');b.addColorStop(.76,'#25beff61');b.addColorStop(.83,'#dcffffd9');b.addColorStop(1,'#3d85ff00');
    c.fillStyle=b;c.fillRect(x-2.5,2,3,H);
    c.fillStyle='#fff';c.fillRect(x-.032,2,.064,H);
    if(fx)burst(x,2+rand()*12,'#98ffff',2,1);
  }
  if(fx){
    c.globalCompositeOperation='lighter';
    starTime+=dt;
    // A fan of falling stars follows the Starfall pulse across the floor.
    if(starTime<.85){
      for(let i=0;i<W;i++){
        const t=(starTime-(i*7%13)*.023)*2;
        if(t<0||t>1)continue;
        const x=i+.5,y=1+12*(1-(1-t)**2);
        const tail=c.createLinearGradient(x+1.6,y-6,x,y);
        tail.addColorStop(0,'#8b76ff00');tail.addColorStop(1,'#ffd8fa');
        c.globalAlpha=1-t**4;c.strokeStyle=tail;c.lineWidth=.09;
        c.beginPath();c.moveTo(x+1.6,y-6);c.lineTo(x,y);c.stroke();
        c.fillStyle='#ffefbf';c.beginPath();
        c.moveTo(x,y-.6);c.lineTo(x+.12,y-.11);c.lineTo(x+.48,y);c.lineTo(x+.12,y+.1);
        c.lineTo(x,y+.64);c.lineTo(x-.12,y+.1);c.lineTo(x-.48,y);c.lineTo(x-.12,y-.11);
        c.fill();
      }
    }
    for(const p of particles){
      p.life-=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=11*dt;
      c.globalAlpha=clamp(p.life/p.total,0,1);c.fillStyle=p.color;
      c.save();c.translate(p.x,p.y);c.rotate(p.life*10);
      c.fillRect(-p.size/2,-p.size,p.size,2*p.size);c.restore();
    }
    for(const p of rings){
      p.life-=dt;c.globalAlpha=Math.max(0,p.life*2.5);
      c.strokeStyle=p.color;c.lineWidth=.066;
      if(p.ray){c.fillStyle=p.color;c.fillRect(0,p.y-p.life,W,p.life*2)}
      else{c.beginPath();c.arc(p.x,p.y,p.r*(1.1-p.life*2),0,TAU);c.stroke()}
    }
    c.globalAlpha=flash;c.fillStyle='#aeacff';c.fillRect(0,0,W,15);
  }else particles.length=rings.length=0;
  particles=particles.filter(p=>p.life>0);rings=rings.filter(p=>p.life>0);
  c.restore();hud(dt);drawTrails(dt);
}
function text(id,value){
  const e=$(id);if(e.textContent!==value)e.textContent=value;
}
function hud(dt){
  const g=game,daily=g.mode==='daily';
  displayScore+=Math.ceil((g.score-displayScore)*(1-Math.exp(-dt*14)));
  text('score',fmt(displayScore));
  text('level',daily?duration(Math.max(0,Math.ceil(120-g.time))):two(g.level));
  $('progress').querySelector('i').style.transform='scaleX('+(daily?1-g.time/120:g.cleared%60/60)+')';
  const waiting=g.phase==='wait',fill=waiting?g.clock/g.period:1;
  text('timer',waiting?(Math.max(0,g.period-g.clock)).toFixed(1)+'s':'✦');
  document.querySelector('.rail i').style.transform='scaleX('+fill+')';
  const power=$('power'),ready=g.charge===MAX_CHARGE;
  power.disabled=!ready||!waiting||!g.height;
  power.classList.toggle('ready',!power.disabled);
  const label=ready?(power.disabled?'✦':'GO'):Math.floor(100*g.charge/MAX_CHARGE)+'%';
  if(power.querySelector('b').textContent!==label)power.querySelector('b').textContent=label;
  power.querySelector('i').style.transform='scaleX('+(g.charge/MAX_CHARGE)+')';
  $('warning').hidden=!g.danger;
  if(g.danger)text('warning',(g.height<H?'No room':'Clear the skyline')+' · '+Math.ceil(6.4-g.danger)+'s');
}
function start(mode){
  unlock();panel.close();
  sky.classList.add('playingSky');state='playing';runDate=day();queued=false;
  $('menu').hidden=true;$('playfield').hidden=false;
  text('modeName',mode==='daily'?'Time':'Level');
  $('toast').classList.remove('show');
  $('land').style.filter='';
  game=new Astral(mode,mode==='daily'?Number(runDate.replaceAll('-','')):Math.floor(rand()*4294967296),effect);
  slide=game.x;displayScore=sim=beat=turn=shake=flash=nextBeat=0;popTime=-1;
  starTime=2;particles=[];rings=[];trails=[];resetInput();resize();drawQueue();discover();
  frameTime=performance.now();chime([57,64,69,72,76]);
  if(mode==='zen')msg('Zen · No rising rows');
  else if(mode==='daily')msg('Daily Run · 2 minutes');
  else if(!records.journey)msg('Drop to make a 2×2 square');
}
function menu(){
  sky.classList.remove('playingSky');state='menu';panel.close();resetInput();game=null;
  $('land').style.filter='';$('playfield').hidden=true;$('menu').hidden=false;
}
function dialog(title,html,actions=[]){
  text('heading',title);
  const content=$('content');content.innerHTML=html;
  for(const [label,act,kind] of actions){
    const btn=document.createElement('button');
    btn.className=kind||'secondary';btn.textContent=label;
    btn.onclick=()=>{unlock();tone(74,.06,.13);act()};
    content.append(btn);
  }
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
function resume(){
  panel.close();unlock();resetInput();state='playing';frameTime=performance.now();
}
function pause(){
  if(state!=='playing')return;
  state='paused';resetInput();
  dialog('Paused','<p>'+fmt(game.score)+' points  ·  Level '+game.level+'  ·  '+duration(Math.floor(game.time))+'</p>',[
    ['Resume',resume,'primary'],['How to play',help],['Settings',options],
    ['End run',()=>dialog('End this run?','<p>Your score will be recorded.</p>',[['Keep playing',resume,'primary'],['End run',()=>game.end('Run complete')]])]
  ]);
}
function dismiss(){
  if(state==='paused'){
    if($('heading').textContent==='Paused')resume();
    else{state='playing';pause()}
  }else if(state==='over')menu();
  else panel.close();
}
function finish(reason){
  state='over';resetInput();
  const mode=game.mode,key=mode==='daily'?runDate:mode;
  const best=game.score>(records[key]||0);
  records[key]=Math.max(records[key]||0,game.score);save();
  chime(best?[64,69,72,76,79,84]:[72,69,64,57],.16);
  const actions=[['Play again',()=>start(mode),'primary'],['Main menu',menu]];
  if(navigator.clipboard)actions.push(['Copy result',async()=>{
    const btn=$('content').lastElementChild;
    try{
      await navigator.clipboard.writeText('Astral Celenite · '+(mode==='daily'?runDate:mode)+' · '+fmt(game.score)+' points · Level '+game.level+'\n'+location.href);
      btn.textContent='Copied!';
    }catch{btn.textContent='Clipboard unavailable'}
  }]);
  dialog(reason,'<small>'+(best?'New best score':'Score')+'</small><div class="result">'+fmt(game.score)+'</div><p>Level <b>'+game.level+'</b>　Cleared <b>'+game.cleared+'</b>　Time <b>'+duration(Math.floor(game.time))+'</b></p><p>Longest streak　<b>'+game.longest+' sweeps</b></p>',actions);
}
// Each level traces a new figure in the sky. Keep discoveries across modes.
const atlas=[
  ['Kite',[[0,-41],[33,-12],[0,19],[-33,-12],[0,-41],[0,19],[-11,32],[4,45]],[[1,3]]],
  ['Crown',[[-46,-22],[-23,0],[0,-35],[23,0],[46,-22],[34,25],[0,32],[-34,25],[-46,-22]],[[1,7],[3,5]]],
  ['Swan',[[-45,-18],[-18,-8],[0,12],[18,-8],[45,-18],[29,12],[0,30],[-29,12],[-45,-18]],[[2,6]],[[0,12],[-4,-18],[4,-36],[14,-30]]],
  ['Chalice',[[-37,-32],[37,-32],[27,-7],[0,10],[-27,-7],[-37,-32]],[],[[0,10],[0,32],[-21,39],[21,39],[0,32]]],
  ['Serpent',[[-38,39],[-17,24],[17,29],[32,11],[19,-4],[-17,0],[-34,-17],[-10,-35],[20,-31],[39,-39],[35,-23],[20,-31]]],
  ['Moth',[[0,-9],[43,-35],[37,-1],[14,6],[27,33],[7,27],[0,9],[-7,27],[-27,33],[-14,6],[-37,-1],[-43,-35],[0,-9]],[[0,6],[3,9]]],
  ['Hourglass',[[-34,-37],[34,-37],[19,-16],[-21,19],[-34,37],[34,37],[21,19],[-19,-16],[-34,-37]],[[2,7],[3,6]]],
  ['Lotus',[[0,33],[-36,20],[-47,-14],[-19,-3],[0,-40],[19,-3],[47,-14],[36,20],[0,33]],[[0,3],[0,5],[3,5],[1,3],[5,7]]]
];
function constellation(c,id,opacity){
  const [,path,edges=[],tail=[]]=atlas[id];
  c.save();c.globalAlpha=opacity;c.lineWidth=1.2;c.strokeStyle='#78b9ff';
  c.beginPath();
  for(const line of [path,tail,...edges.map(([a,b])=>[path[a],path[b]])]){
    line.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  }
  c.stroke();c.fillStyle='#fff3c5';
  for(const [x,y] of path.concat(tail)){
    c.beginPath();c.arc(x,y,2.4,0,TAU);c.fill();
    c.fillRect(x-.5,y-5,1,10);c.fillRect(x-5,y-.5,10,1);
  }
  c.restore();
}
function discover(){
  const count=Math.min(atlas.length,game.level);
  if(count<=(records.stars||0))return '';
  records.stars=count;save();
  return atlas[count-1][0];
}
function drawTrails(dt){
  if(!trails.length||state!=='playing')return;
  if(!settings.motion){trails=[];return}
  const r=field.getBoundingClientRect(),goal=$('power').getBoundingClientRect();
  const x=goal.left+goal.width*.5,y=goal.top+goal.height*.5;
  space.save();
  for(const p of trails){
    p.t=Math.min(1,p.t+dt*1.65);
    const sx=r.x+p.x*r.width/W,sy=r.y+p.y*r.height/15;
    space.strokeStyle=p.color;space.lineWidth=1.8;
    space.beginPath();
    for(let i=4;i>=0;i--){
      const t=Math.max(0,p.t-i*.03);
      space.lineTo(sx+(x-sx)*t,sy+(y-sy)*t-95*t*(1-t)*3);
    }
    space.globalAlpha=.9*(1-p.t**5);space.stroke();
  }
  space.restore();trails=trails.filter(p=>p.t<1);
}
function showRecords(){
  const rows=[['Journey',records.journey],['Daily Run · '+day(),records[day()]],['Zen Mode',records.zen]];
  dialog('High scores',rows.map(([m,v])=>'<div class="record">'+m+'<b>'+fmt(v||0)+'</b></div>').join('')+'<p>Star atlas · '+(records.stars||0)+' / 8</p><div id="atlas"></div><p>Clear 60 crystals per level to discover the next constellation in any mode.</p>',[['Back',dismiss,'primary']]);
  atlas.forEach(([name],i)=>{
    const slot=document.createElement('div'),icon=document.createElement('canvas');
    icon.width=icon.height=144;
    const c=icon.getContext('2d');c.translate(72,72);c.scale(1.34,1.34);
    const found=i<records.stars;
    constellation(c,i,found?1:.2);
    slot.append(icon,found?name:'Lv '+(i+1));$('atlas').append(slot);
  });
}
function help(){
  dialog('How to play','<canvas id="demo" width="420" height="142"></canvas><p>Build a <b>2×2 square</b> of one color. The next sweep clears glowing squares. Falling crystals can make a cascade.</p><p><b>Drag</b> to slide, <b>tap</b> to rotate, <b>swipe down</b> to drop. Each column lands independently.</p><p>Arrow keys move, rotate and drop. Press <b>F</b> for Starfall and <b>P</b> to pause.</p><p>Gold stars burst nearby crystals. Gold arrows clear a row. Clear <b>48 crystals</b> to use Starfall on the bottom three rows.</p><p>Successive sweeps multiply points up to <b>×5</b>. The bottom strip fills before a row rises. Clear the red line before time runs out.</p>',[['Got it',dismiss,'primary']]);
}
function demo(t){
  const el=$('demo');if(!el)return;
  const c=el.getContext('2d'),p=settings.motion?t%3.4:1.5;
  c.clearRect(0,0,420,142);
  for(let i=0;i<6;i++){
    const match=i%3!==2;
    if(match&&p>2.15+i%3*.18)continue;
    drawGem(c,{color:match?0:1,lit:match&&p>1,landed:true},50+i%3*64,(i<3?5:69)-(i<3?Math.max(0,1-p*1.3)*65:0),64);
  }
  drawGem(c,{color:1,power:'burst'},293,4,65);
  drawGem(c,{color:0,power:'ray'},293,71,65);
  if(p>2&&p<2.7){c.fillStyle='#fff';c.fillRect(20+(p-2)*350,0,5,141)}
}
function options(){
  const names={sound:'Sound',music:'Music',motion:'Motion & flashes',guide:'Landing preview'};
  if(navigator.vibrate)names.vibration='Haptics';
  dialog('Settings','',[]);
  for(const [key,label] of Object.entries(names)){
    const btn=document.createElement('button');btn.className='setting';
    function render(){btn.innerHTML=label+'<b>'+(settings[key]?'On':'Off')+'</b>';btn.setAttribute('aria-pressed',settings[key])}
    btn.onclick=()=>{settings[key]=!settings[key];save();render();syncAudio()};
    render();$('content').append(btn);
  }
  if(document.fullscreenEnabled){
    const btn=document.createElement('button');btn.className='secondary';btn.textContent='Toggle full screen';
    btn.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{btn.textContent='Unavailable'});
    $('content').append(btn);
  }
}
function syncAudio(){
  if(!settings.sound){ac?.suspend();return}
  unlock();tone(76,.13,.25);
}
$('start').onclick=()=>start('journey');
$('dailyRun').onclick=()=>dialog('Daily Run','<p>'+day()+' · UTC</p><p>Two minutes to score as much as you can. Everyone gets the same sequence today.</p><p>Today’s best　<b>'+fmt(records[day()]||0)+'</b></p>',[['Begin',()=>start('daily'),'primary']]);
$('zenMode').onclick=()=>start('zen');
$('help').onclick=help;$('options').onclick=options;$('records').onclick=showRecords;
$('audio').onclick=()=>{settings.sound=!settings.sound;save();syncAudio()};
$('hold').onclick=pause;
$('close').onclick=dismiss;panel.oncancel=e=>{e.preventDefault();dismiss()};

function action(name){
  if(state!=='playing')return;
  if(name==='left'||name==='right')game.move(game.x+(name==='left'?-1:1));
  if(name==='drop'){
    if(game.inputDelay>0)queued=true;
    else game.drop();
  }
  if(name==='rotate'||name==='back')game.rotate(name==='rotate'?1:-1);
  if(name==='power')game.starfall();
}
function press(id,name,button){
  action(name);
  if(name==='left'||name==='right')held.set(id,{name,button,in:.19});
}
function resetInput(){held.clear();drag=null;queued=false}
const keys={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowdown:'drop',s:'drop',' ':'drop',arrowup:'rotate',w:'rotate',x:'rotate',z:'back',f:'power'};
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  const k=e.key.toLowerCase();
  if(!e.repeat&&k==='p'&&state==='paused'){resume();return}
  if(panel.open)return;
  if(state==='menu'&&k==='enter'&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();start('journey');return}
  if(state!=='playing')return;
  if(['p','escape','enter'].includes(k)){e.preventDefault();if(!e.repeat)pause();return}
  if(!keys[k])return;
  e.preventDefault();if(!e.repeat)press(k,keys[k]);
});
document.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
for(const btn of document.querySelectorAll('[data-act],#power')){
  const name=btn.dataset.act||'power';
  btn.onpointerdown=e=>{
    if(e.button!==0||btn.disabled)return;
    e.preventDefault();btn.setPointerCapture(e.pointerId);
    press(e.pointerId,name,btn);
  };
  btn.onclick=e=>{if(!e.detail&&!e.pointerType)action(name)};
}
field.onpointerdown=e=>{
  if(state!=='playing'||drag||e.button!==0)return;
  e.preventDefault();field.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,col:game.x,step:field.clientWidth/W,slid:false};
};
function track(e,release){
  if(!drag||drag.id!==e.pointerId||state!=='playing')return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)>Math.max(7,drag.step*.42))drag.slid=true;
  if(drag.slid)game.move(drag.col+dx/drag.step);
  if(dy>clamp(drag.step*1.25,28,54)){
    drag=null;action('drop');
  }else if(release){
    if(!drag.slid)action(dy<-24?'back':'rotate');
    drag=null;
  }
}
field.onpointermove=e=>track(e,false);
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  window.addEventListener(type,e=>{
    held.delete(e.pointerId);
    if(e.pointerId!==drag?.id)return;
    if(type==='pointerup')track(e,true);
    drag=null;
  },true);
}
window.addEventListener('touchend',e=>{if(!e.touches.length){drag=null;for(const id of held.keys())if(typeof id==='number')held.delete(id)}},{passive:true});
window.addEventListener('touchcancel',resetInput);
$('playfield').oncontextmenu=e=>e.preventDefault();
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pause();ac?.suspend()}
  else if(settings.sound&&ac)ac.resume().catch(()=>{});
});
function loop(now){
  const dt=clamp((now-frameTime)/1000,0,.1);frameTime=now;
  twinkle(now/1000);
  if(panel.open)demo(now/1000);
  if(state==='playing'){
    music();
    for(const control of held.values()){
      control.in-=dt;
      if(control.in<=0){control.in+=.066;action(control.name)}
    }
    sim+=dt;
    while(sim>=1/120&&state==='playing'){
      game.tick(1/120);sim-=1/120;
      if(queued&&!game.inputDelay&&state==='playing'){queued=false;game.drop()}
    }
    draw(dt);
  }
  requestAnimationFrame(loop);
}
resize();requestAnimationFrame(loop);
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./astralcelenite-sw.js',{scope:'./astralcelenite.html'}).catch(console.warn);
}
