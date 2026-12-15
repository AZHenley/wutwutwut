'use strict';
let ac,bus,delay,nextBeat=0,beat=0;
const stamps={};
function unlock(){
  if(!prefs.sound||!window.AudioContext)return;
  if(!ac){
    ac=new AudioContext();
    bus=ac.createGain();bus.gain.value=.43;
    const limiter=ac.createDynamicsCompressor();
    bus.connect(limiter).connect(ac.destination);
    delay=ac.createDelay();delay.delayTime.value=.294;
    const tail=ac.createGain();tail.gain.value=.21;
    delay.connect(tail);tail.connect(bus);tail.connect(delay);
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{});
}
function tone(freq,end,dur,vol,type='sine',wait=0,echo=false){
  if(!ac||!prefs.sound)return;
  const t=ac.currentTime+wait,node=ac.createOscillator(),gain=ac.createGain();
  node.type=type;node.frequency.setValueAtTime(freq,t);node.frequency.exponentialRampToValueAtTime(end,t+dur);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
  node.connect(gain);gain.connect(bus);if(echo)gain.connect(delay);
  node.start(t);node.stop(t+dur+.04);
}
function sound(key){
  if(!ac||!prefs.sound||ac.currentTime-(stamps[key]??-1)<.048)return;
  stamps[key]=ac.currentTime;
  const table={click:[420,180,.075,.09,'triangle'],fire:[290,42,.12,.19,'triangle'],kill:[109,27,.28,.18,'sawtooth'],damage:[142,38,.32,.18,'square'],enemy:[185,62,.25,.1,'triangle'],dash:[90,880,.25,.18,'triangle'],shield:[870,125,.44,.2],blast:[94,21,.63,.4,'triangle'],death:[142,19,1.8,.38,'sawtooth'],beam:[1100,55,.6,.14,'sawtooth'],health:[480,960,.3,.1]};
  if(table[key])tone(...table[key]);
  else [146.83,220,293.66,key==='clear'?440:349.22].forEach((f,i)=>tone(f,f,.55,.14,'triangle',i*.075,true));
  if(['kill','blast','death','damage'].includes(key))tone(180,28,.36,.42);
}
function scoreMusic(){
  if(!prefs.music||!prefs.sound||!ac||ac.state!=='running')return;
  if(nextBeat<ac.currentTime)nextBeat=ac.currentTime;
  const boss=run.bossRoom&&!run.cleared;
  while(nextBeat<ac.currentTime+.085){
    const dt=nextBeat-ac.currentTime,i=beat%16,base=[36.71,36.71,32.7,38.89][floor(beat/16)%4];
    if(i===0)tone(base*2,base*1.96,3.2,.07,'sawtooth',dt,true);
    if(i%4===0||boss&&i%8===6)tone(139,34,.36,.38,'sine',dt);
    if(i%2===0)tone(base*(i===6?3:2),base,.22,.11,'triangle',dt);
    if(i%4===2)tone(4200,1100,.05,.023,'square',dt);
    if(i===3||i===10||boss&&i%4===1){
      const f=base*[8,12,16,9.5,7.125,16,12,24][floor(beat/4)%8];
      tone(f,f,.48,.051,'triangle',dt,true);
    }
    nextBeat+=boss?.119:.147;beat++;
  }
}
function buzz(ms){if(prefs.vibrate&&navigator.vibrate)navigator.vibrate(ms)}
let toastId,bannerId;
function notify(s){
  const el=$('notice');
  (panel.open?panel:document.body).append(el);el.textContent=s;
  clearTimeout(toastId);toastId=setTimeout(()=>el.textContent='',2350);
}
function banner(title,sub){
  const el=$('banner');
  el.innerHTML='<b>'+title+'</b><small>'+sub+'</small>';
  el.className='';void el.offsetWidth;el.className='show';
  clearTimeout(bannerId);bannerId=setTimeout(()=>el.className='',1800);
}
function text(id,v){const el=$(id);if(el.textContent!==String(v))el.textContent=v}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const panel=$('panel'),content=$('content'),hud=$('hud');
let back=null,actions={},serial=0,sceneDirty=true;
function button(title,fn,cls='',disabled=false){
  actions[++serial]=fn;
  return '<button data-call="'+serial+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+title+'</button>';
}
function tabs(names,on,cb){
  return '<div class="tabs">'+names.map((name,i)=>button(name,()=>cb(i),on===i?'selected':'')).join('')+'</div>';
}
function modal(title,build,returnTo,wide=false,preserve=false){
  resetControls();
  mode='panel';sceneDirty=true;
  const scroll=preserve?panel.scrollTop:0;
  serial=0;actions={};back=returnTo;
  panel.className=wide?'wide':'';
  $('close').hidden=!back;text('heading',title);
  content.innerHTML=build();
  if(content.querySelector('.bossPic'))drawSigil();
  if(!panel.open)panel.showModal();
  panel.scrollTop=scroll;
}
content.onclick=e=>{
  const btn=e.target.closest('[data-call]');
  if(!btn||btn.disabled)return;
  unlock();sound('click');actions[btn.dataset.call]?.();
};
$('close').onclick=()=>back?.();
panel.oncancel=e=>{e.preventDefault();back?.()};
function audioButton(){
  $('sound').innerHTML=icon(prefs.sound?'sound':'mute');
  $('sound').setAttribute('aria-pressed',prefs.sound);
}
function toggle(k){
  sceneDirty=true;prefs[k]=!prefs[k];storage.put('settings',prefs);
  if(!prefs.sound)ac?.suspend();else{unlock();sound('click')}
  audioButton();
}
function settings(){
  const list={sound:'Sound',music:'Music',shader:'Abyss shader',shake:'Shake & flashes',assist:'Touch aim assist',auto:'Auto fire at nearest',numbers:'Damage numbers'};
  if(navigator.vibrate)list.vibrate='Haptics';
  modal('Settings',()=>'<div class="grid">'+Object.entries(list).map(([k,n])=>button(n+'　'+(prefs[k]?'ON':'OFF'),()=>{toggle(k);settings()},prefs[k]?'selected':'')).join('')+'</div><p>Auto fire aims when you release the right stick. Turn off the shader for a lighter background.</p>',run?pause:home,false,true);
}
function home(){
  resetControls();panel.close();mode='menu';run=null;fx.length=0;
  hud.hidden=true;$('menu').hidden=false;
  $('continue').hidden=!saved;$('new').classList.toggle('red',!saved);
  text('best',fmt(profile.records.best||0));text('ash',fmt(profile.ash));
  audioButton();
}
function drawSigil(){
  const art=content.querySelector('.bossPic');
  if(!art||!run)return;
  const scene=c;c=art.getContext('2d');
  c.save();c.clearRect(0,0,1100,368);c.translate(550,184);c.rotate(PI/2);
  for(let i=0;i<5;i++)circle(0,0,146+i*36,null,accents[run.act]+'40',1.5);
  bossArt(run.act,100,prefs.shake?performance.now()/1000:0,false);
  c.restore();c=scene;
}
function portraits(){
  content.querySelectorAll('canvas').forEach(el=>{
    const id=Number(el.dataset.ship??el.dataset.kind),scene=c;
    const w=el.width,h=el.height;
    c=el.getContext('2d');
    if(el.dataset.ship!=null)shipArt(id,w/2,h/2,-PI/2,h*.39,0,true);
    else enemyArt({kind:id,r:28,x:w/2,y:h/2,a:-.7,age:1,hp:1,max:1},0);
    c=scene;
  });
}
function hangar(){
  modal('Hangar',()=>'<div class="line"><h3>Permanent upgrades</h3><b class="gold">'+fmt(profile.ash)+' Ash</b></div><p>Earn Ash from kills, sector clears and achievements. Spend it here between runs. Daily runs use a stock Vesper.</p>'+
    upgrades.map(([title,desc,cap],i)=>{
      const n=profile.ranks[i],cost=25+20*n;
      return '<div class="row"><div><h4>'+title+'　'+n+'/'+cap+'</h4><p>'+desc+'</p></div>'+button(n===cap?'Max':cost+' Ash',()=>{
        profile.ash-=cost;profile.ranks[i]++;record('spent',cost);save();sound('level');hangar();
      },'gold',n>=cap||cost>profile.ash)+'</div>';
    }).join('')+button('View frames',()=>loadout(0,0),'red'),home,false,true);
}
function archive(tab=0){
  modal('Archives',()=>{
    const r=profile.records;
    let out=tabs(['Medals '+profile.earned.length+'/'+medals.length,'Bestiary','Run log'],tab,archive);
    if(tab===0)out+='<p>Each medal awards <b>15 Ash</b> and <b>+1 starting SP</b> for future Normal and Nightmare runs.</p><div class="grid">'+medals.map(([name,desc,k,n])=>{
      const done=profile.earned.includes(name);
      return '<div class="entry '+(done?'done':'')+'">'+icon(done?'cup':'lock')+'<div><h4>'+name+'</h4><p>'+desc+'</p><progress value="'+(r[k]||0)+'" max="'+n+'"></progress></div></div>';
    }).join('')+'</div>';
    if(tab===1)out+='<div class="grid">'+roster.map(([name,desc],i)=>'<div class="entry"><canvas data-kind="'+i+'" width="116" height="116"></canvas><div><h4>'+name+'</h4><p>'+desc+'</p><small>'+(profile.seen.includes(i)?'Encountered':'Unseen')+'</small></div></div>').join('')+'</div>';
    if(tab===2){
      const tier=rankOf(r.best||0);
      out+='<div class="line"><h3 class="gold">'+ranks[tier]+'</h3><small>'+(tier===9?'Highest rank':fmt(thresholds[tier+1])+' for '+ranks[tier+1])+'</small></div>';
    }
    if(tab===2)out+='<div class="grid">'+[['High score',r.best],['Kills',r.kills],['Best chain',r.chain],['Bosses',r.bosses]].map(([title,n])=>'<div class="row"><small>'+title+'</small><b>'+fmt(n||0)+'</b></div>').join('')+'</div><h3>Last ten runs</h3>'+(profile.history.length?profile.history.map(h=>'<div class="row"><div><b>'+h.name+'</b><small>'+h.date+' · Sector '+pad(h.sector)+' · '+timeOf(h.time)+'</small></div><b>'+fmt(h.score)+'</b></div>').join(''):'<p>Finish a run to log it here.</p>');
    return out;
  },run?pause:home,true);
  portraits();
}
function help(){
  modal('How to play',()=>'<h3>Break the three machine gods</h3><p>Clear the foundries and all incoming drones. Enter the blue rift to take a relic and choose the next risk. A boss guards every third sector. Defeat the Crown in sector 9 to open endless play.</p><div class="grid"><div class="entry">'+icon('dash')+'<div><h4>Touch</h4><p>Drag anywhere on the left to move. Drag on the right to aim and fire. Tap ability icons while holding both sticks.</p></div></div><div class="entry">'+icon('crit')+'<div><h4>Desktop</h4><p>Move with WASD or arrows. Aim with the mouse and hold to fire. Space dashes, K opens skills and P pauses.</p></div></div></div><p>Start with '+baseSP+' skill points (SP). Each medal adds 1 starting SP to future runs outside Daily. Level up for 1 SP. Hit <b>Skills</b> to spend points or repair. Buy any branch root first. Two paths lead to a final skill. Green crosses heal you. Gold diamonds grant skill points. Dash through danger and watch for red warning lines.</p><p>Runs end on death. Keep Ash, unlocked frames, medals and hangar upgrades. Enable <b>Auto fire</b> in Settings for one-thumb play.</p>'+abilities.map(([k,n,key,cd,desc])=>'<div class="entry">'+icon(k)+'<div><h4>'+n+' · '+key+'</h4><p>'+desc+'</p></div></div>').join(''),run?pause:home);
}
const difficultyNames=['Normal','Nightmare','Daily'];
function loadout(ship=0,diff=0){
  if(diff===2)ship=0;
  const f=ships[ship],owned=profile.ships.includes(ship),price=f[5];
  modal('Choose frame',()=>{
    let out=tabs(difficultyNames,diff,i=>loadout(ship,i));
    out+='<div id="frames" class="grid">'+ships.map(([name,,,,,cost],i)=>button('<canvas width="220" height="144" data-ship="'+i+'"></canvas><h4>'+name+'</h4><small>'+(profile.ships.includes(i)?'Ready':cost+' Ash')+'</small>',()=>loadout(i,diff),'card '+(ship===i?'selected':''),diff===2&&i>0)).join('')+'</div>';
    out+='<div class="line"><h3>'+f[1]+'</h3><small class="gold">'+fmt(profile.ash)+' Ash</small></div><p>'+f[2]+' <b>'+f[3]+' base hull · '+f[4]+' speed.</b></p>';
    out+='<p>'+['Nine sectors. Earn relics, build your skill tree and take down the Crown.','Tougher enemies, 40% more incoming damage and a 1.5× kill score.','Daily seed · '+dateKey()+' UTC. Stock Vesper, no permanent bonuses. Best today '+fmt(profile.records[dateKey()]||0)+'.'][diff]+'</p>';
    if(!owned)return out+button('Unlock · '+price+' Ash',()=>{
      profile.ash-=price;profile.ships.push(ship);record('spent',price);save();sound('level');loadout(ship,diff);
    },'red',profile.ash<price);
    const count=profile.earned.length;
    out+='<div class="line" id="starting"><b class="cyan">Start with <span id="startSP">'+startingSP(diff)+'</span> SP</b>'+
      (diff===2?'Same for everyone':count?'<label><input id="medalBonus" type="checkbox" '+(prefs.medalBonus?'checked':'')+'>Medal bonus (+'+count+' SP)</label>':'+1 SP per medal')+'</div>';
    const go=()=>{run=new Run(ship,diff,diff===2?Number(dateKey().replaceAll('-','')):floor(rand()*4294967296));beginSector()};
    return out+button('Launch '+f[0],()=>{
      if(saved)modal('Replace saved run?',()=>'<p>Launching ends the sector '+saved.sector+' run. Your Ash and unlocks stay with you.</p>'+button('Replace and launch',go,'red'),()=>loadout(ship,diff));
      else go();
    },'red');
  },home,true);
  const bonus=$('medalBonus');
  if(bonus)bonus.onchange=()=>{
    prefs.medalBonus=bonus.checked;storage.put('settings',prefs);
    text('startSP',startingSP(diff));
  };
  portraits();
}
let branch=0,focus=0,undo=[],returnSkills;
function skillMenu(from=resume){
  returnSkills=from;undo=[];tree();
}
function snapshot(){
  undo.push({hp:run.p.hp,ranks:{...run.skills},points:run.charges,salves:run.salves});
}
function tree(){
  const g=run,[,base,nodes]=trees[branch],[id,name,cap,desc]=nodes[focus];
  const rank=g.rank(id),cost=2+g.salves;
  const prereqs=i=>parents[i].filter(k=>!g.rank(nodes[k][0]));
  const missing=prereqs(focus);
  const leave=()=>{
    if(trees.some(t=>g.rank(t[2][7][0])))record('cap');
    g.syncFriends();updateActions();save();returnSkills();
  };
  const oldFocus=content.contains(document.activeElement)?[...content.querySelectorAll('button')].indexOf(document.activeElement):-1;
  modal('Skill tree',()=>{
    const intro='<div class="resources"><b>'+g.charges+' SP</b><span>'+g.p.hp+'/'+g.maxHP+' hull</span>'+button('Repair +30 · '+cost+' SP',()=>{snapshot();g.heal(30);g.charges-=cost;g.salves++;tree()},'',g.p.hp>=g.maxHP||cost>g.charges)+'</div>';
    const select=tabs(trees.map(t=>t[0]),branch,i=>{branch=i;focus=0;tree()});
    // The five equal rows share the SVG coordinate system with the links.
    const links=parents.map((ps,i)=>ps.map(j=>{
      const x=n=>n===0||n===7?50:n%2?24:76;
      const y=n=>n===7?90:10+ceil(n/2)*20;
      const d='M'+x(j)+' '+y(j)+'V'+(y(j)+10)+'H'+x(i)+'V'+y(i);
      return '<path class="'+(g.rank(nodes[j][0])?'open':'')+'" d="'+d+'" vector-effect="non-scaling-stroke"/>';
    }).join('')).join('');
    const grid='<div id="nodes"><svg viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none">'+links+'</svg>'+
    nodes.map(([key,title,limit],i)=>{
      const sym=icons[key]?key:i===7?'ash':i===0?base:i%2?'crit':'wing';
      const locked=!!prereqs(i).length;
      return button(icon(locked?'lock':sym)+'<span>'+title+'</span><b>'+g.rank(key)+'/'+limit+'</b>',()=>{focus=i;tree()},(g.rank(key)?'owned ':locked?'locked ':'')+(focus===i?'selected':''));
    }).join('')+'</div>';
    const ability=abilities.find(a=>a[0]===id);
    const detail='<div id="detail"><div class="description" aria-live="polite"><div class="line"><h3>'+name+'</h3><small>'+rank+' / '+cap+'</small></div><p>'+(ability?ability[4]+' ':'')+desc+'</p>'+
      (missing.length?'<small>Requires '+missing.map(i=>nodes[i][1]).join(' + ')+'</small>':'')+'</div>'+
      '<div class="buttons">'+button('Undo',()=>{const old=undo.pop();g.p.hp=old.hp;g.skills=old.ranks;g.charges=old.points;g.salves=old.salves;tree()},'',!undo.length)+
      button(rank===cap?'Max rank':(rank?'Upgrade':'Unlock')+' · 1 SP',()=>{
        snapshot();const before=g.maxHP;
        g.skills[id]=rank+1;g.charges--;g.p.hp+=g.maxHP-before;sound('level');tree();
      },'red',!!missing.length||rank>=cap||!g.charges)+button('Done',leave)+'</div></div>';
    return intro+select+'<div id="trees">'+grid+detail+'</div>';
  },leave,true);
  panel.classList.add('talents');
  panel.scrollTop=0;
  const buttons=content.querySelectorAll('button');
  if(oldFocus>=0)buttons[oldFocus]?.focus({preventScroll:true});
  for(const b of content.querySelectorAll('#nodes button,.tabs button'))b.setAttribute('aria-pressed',b.classList.contains('selected'));
}
function stats(){
  const g=run;
  const breakdown=Object.keys({...g.tally,...g.damageLog}).map(k=>'<div class="line"><span>'+roster[k][0]+'</span><span>'+(g.tally[k]||0)+' kills · '+(g.damageLog[k]||0)+' hull lost</span></div>').join('');
  const ledger=breakdown?'<details><summary>Combat report</summary>'+breakdown+'</details>':'';
  return '<div class="center"><div class="big">'+fmt(g.score)+'</div><small>'+ranks[rankOf(g.score)]+'　 /　 '+timeOf(g.time)+'</small></div><div class="grid">'+[['Sector',pad(g.sector)],['Level',g.level],['Kills',g.kills],['Bosses',g.bosses],['Chain',g.topChain],['Run Ash',g.ash]].map(([k,n])=>'<div class="row"><small>'+k+'</small><b>'+n+'</b></div>').join('')+'</div>'+ledger;
}
function pause(){
  if(!run||run.dead)return;
  save();
  modal('Paused',()=>'<p>'+ships[run.ship][0]+' · '+difficultyNames[run.difficulty]+' · Sector '+pad(run.sector)+' · '+fmt(run.score)+' pts</p>'+button('Resume',resume,'red')+
    '<div class="grid">'+button('Skills · '+run.charges+' SP',()=>skillMenu(pause))+button('Run stats',summary)+button('How to play',help)+button('Settings',settings)+'</div>'+
    button('Save & exit',()=>{save();home()}),resume);
}
function summary(){
  modal('Run stats',()=>stats()+'<h3>Relics</h3>'+(run.relics.map(k=>{
    const [,name,desc,id]=relics.find(r=>r[0]===k);
    return '<div class="entry">'+icon(id)+'<div><h4>'+name+'</h4><p>'+desc+'</p></div></div>';
  }).join('')||'<p>Clear a sector to claim your first relic.</p>')+button('Bestiary',()=>archive(1)),pause);
}
function logRun(){
  const g=run;
  record('best',g.score,true);
  if(g.difficulty===2)record(g.date,g.score,true);
  profile.history.unshift({name:ships[g.ship][0]+' / '+difficultyNames[g.difficulty],score:g.score,date:g.date,sector:g.sector,time:g.time});
  profile.history.length=min(profile.history.length,10);
  g.dead=true;saved=null;storage.put('run',null);save();
}
function gameOver(){
  logRun();mode='lost';resetControls();
  setTimeout(()=>{
    const {ship,difficulty}=run;
    modal('Signal lost',()=>'<p class="center">Destroyed by <b>'+run.killer+'</b></p>'+stats()+button('Retry',()=>{
      run=new Run(ship,difficulty,difficulty===2?Number(dateKey().replaceAll('-','')):floor(rand()*4294967296));beginSector();
    },'red')+button('Main menu',home),home);
  },640);
}
function enterRift(){
  if(!run?.cleared||mode!=='combat')return;
  for(const d of run.drops)run.collect(d);
  run.drops=[];
  if(run.sector%9===0&&!run.endless){
    modal('Crown shattered',()=>'<canvas class="bossPic" width="1100" height="368"></canvas><p class="center">The machine gods fall. Bank this victory or risk another cycle against stronger machines.</p>'+stats()+button('Continue endless',()=>{run.endless=true;draft()},'red')+button('Bank victory',()=>{logRun();home()}),null);
  }else draft();
}
function draft(){
  const g=run;
  modal('Choose a relic',()=>{
    const boss=(g.sector+1)%3===0;
    return '<div class="line"><small>Sector '+pad(g.sector)+' clear</small><b class="gold">'+g.p.hp+' / '+g.maxHP+' hull</b></div><p>'+(boss?'Prepare for '+bosses[g.act]+'. Each path leads to the boss.':'Your relic stays for this run. Its route changes the next sector.')+'</p><div class="grid" id="draft">'+g.draft.map(pair=>{
      const [key,route]=pair,[,title,desc,id]=relics.find(r=>r[0]===key);
      return button(icon(id)+'<h3>'+title+'</h3><p>'+desc+'</p><small>'+(boss?'Boss / '+bosses[g.act]:routes[route].join(' / '))+'</small>',()=>{g.next(pair);beginSector()},'card');
    }).join('')+'</div><div class="buttons">'+button('Reroll · '+g.rerolls,()=>{
      g.rerolls--;let pool=relics.filter(r=>!g.has(r[0])&&!g.draft.some(d=>d[0]===r[0])).map(r=>r[0]);
      while(pool.length<3)pool.push('gift');
      g.draft=g.deal(pool);save();draft();
    },'',!g.rerolls)+button('Skills · '+g.charges+' SP',()=>skillMenu(draft))+'</div>';
  },null,true);
}
function beginSector(){
  fx.length=0;shake=impact=wound=0;branch=focus=0;
  $('menu').hidden=true;hud.hidden=false;
  updateActions();trackCamera();updateHUD();save();
  if(run.bossRoom){
    modal('Machine god / 0'+(run.act+1),()=>'<canvas class="bossPic" width="1100" height="368"></canvas><h3>'+bosses[run.act]+'</h3><p>'+roster[16+run.act][1]+' Destroy the golden relays to break its shield. Attacks intensify below half hull.</p><div class="buttons">'+button('Skills · '+run.charges,()=>skillMenu(beginSector))+button('Engage',launch,'red')+'</div>',null);
  }else launch();
}
function launch(){
  resume();sound('clear');
  banner('Sector '+pad(run.sector),run.bossRoom?bosses[run.act]:acts[run.act]);
}
let last=0,carry=0,checkpoint=0;
function resume(){
  resetControls();panel.close();mode='combat';
  last=performance.now();carry=0;
  updateActions();updateHUD();unlock();
}
function updateActions(){
  $('actions').innerHTML=run.available.map(([id,label,key])=>'<button data-power="'+id+'" aria-label="'+label+'" title="'+label+'"><i></i>'+icon(id)+'<b></b><em>'+key+'</em></button>').join('');
}
const touchUI=matchMedia('(pointer:coarse)');
function updateHUD(){
  const g=run,p=g.p;
  text('hp',p.hp+' / '+g.maxHP);text('frame',ships[g.ship][0]);
  text('level','Lv '+g.level);text('pts',fmt(g.score));text('sp',g.charges+' SP');
  const life=$('health').querySelector('i');
  life.style.transform='scaleX('+max(0,p.hp/g.maxHP)+')';
  life.classList.toggle('critical',p.hp<g.maxHP*.3);
  $('xp').firstElementChild.style.transform='scaleX('+min(1,g.xp/g.nextXP)+')';
  text('sector','Sector '+pad(g.sector));
  const cores=g.enemies.filter(e=>e.kind===15).length;
  text('targets',g.cleared?'Rift open':g.chain>=4?'×'+g.chain+' chain':g.bossRoom?'Machine god':cores?cores+' foundr'+(cores===1?'y':'ies'):g.remaining+g.enemies.length+' hostiles');
  const boss=g.boss;
  $('boss').hidden=!boss;
  if(boss){
    const name=$('boss').firstElementChild;
    const title=boss.sealed?'Shielded / Destroy relays':bosses[g.act];
    if(name.textContent!==title)name.textContent=title;
    $('boss').querySelector('i').style.transform='scaleX('+boss.hp/boss.max+')';
  }
  $('exit').hidden=!g.cleared;
  text('tips',g.elapsed<9&&g.sector===1?(touchUI.matches?'Drag left to move · Right to fire · Tap SP for skills':'WASD move   /   Hold mouse to fire   /   K skills   /   Space dash'):'');
  for(const b of $('actions').children){
    const id=b.dataset.power,n=g.cd[id]||0,was=b.classList.contains('cool');
    b.classList.toggle('cool',n>0);
    if(was&&n<=0)b.classList.add('ready');
    if(!was&&n>0)b.classList.remove('ready');
    b.style.setProperty('--cd',min(100,n/abilities.find(a=>a[0]===id)[3]*100)+'%');
    const label=n>0?String(ceil(n)):'';
    if(b.querySelector('b').textContent!==label)b.querySelector('b').textContent=label;
  }
}

function clearStick(id){
  sticks[id]={};
  $(id).classList.remove('active');
  $(id).firstChild.style.transform='';
}
function resetControls(){
  held.clear();mouse.down=mouse.visible=false;
  clearStick('move');clearStick('aim');
}
function position(id){
  const d=sticks[id],el=$(id);
  el.style.left=d.cx+'px';el.style.top=d.cy+'px';
}
function startStick(t,owner){
  const id=t.clientX<innerWidth/2?'move':'aim';
  if(sticks[id].owner!=null)return;
  sticks[id]={owner,cx:t.clientX,cy:t.clientY,x:0,y:0};
  mouse.visible=false;position(id);$(id).classList.add('active');
}
function moveStick(id,t){
  const d=sticks[id],x=t.clientX-d.cx,y=t.clientY-d.cy,l=hypot(x,y),limit=id==='move'?29:35;
  d.active=l>2;d.x=d.active?x/max(limit,l):0;d.y=d.active?y/max(limit,l):0;
  if(l>limit){
    d.cx=t.clientX-d.x*limit;d.cy=t.clientY-d.y*limit;position(id);
  }
  $(id).firstChild.style.transform='translate('+d.x*limit+'px,'+d.y*limit+'px)';
}
const contacts='ontouchstart' in window;
// Reconcile the live contacts before routing a new finger, including a third
// contact on an ability. Native touch identifiers survive capture changes.
if(contacts){
  for(const type of ['touchstart','touchmove','touchend','touchcancel']){
    window.addEventListener(type,e=>{
      if(mode!=='combat')return;
      for(const id of ['move','aim']){
        const key=sticks[id].owner;
        if(key==null)continue;
        const changed=Array.from(e.changedTouches).find(t=>t.identifier===key);
        if(changed&&type==='touchmove')moveStick(id,changed);
        else if(changed||!Array.from(e.touches).some(t=>t.identifier===key))clearStick(id);
      }
    },{capture:true,passive:true});
  }
  hud.addEventListener('touchstart',e=>{
    if(mode!=='combat'||e.target.closest('button'))return;
    e.preventDefault();
    for(const t of e.changedTouches)startStick(t,t.identifier);
  },{passive:false});
}
hud.onpointerdown=e=>{
  if(mode!=='combat')return;
  unlock();
  const btn=e.target.closest('button');
  if(btn){
    if(e.pointerType!=='mouse'&&btn!==$('exit')){
      e.preventDefault();hudButton(btn);
    }
    return;
  }
  if(e.pointerType==='touch'&&contacts)return;
  e.preventDefault();hud.setPointerCapture(e.pointerId);
  if(e.pointerType==='touch')startStick(e,e.pointerId);
  else Object.assign(mouse,{x:e.clientX,y:e.clientY,down:true,visible:true});
};
function hudButton(btn){
  if(mode!=='combat')return;
  if(btn.dataset.power)run.use(btn.dataset.power);
  else if(btn.id==='skills')skillMenu();
  else if(btn.id==='pause')pause();
  else if(btn.id==='exit')enterRift();
}
hud.onclick=e=>{
  const b=e.target.closest('button');
  if(b&&(b.id==='exit'||!e.detail||e.pointerType==='mouse'||!e.pointerType))hudButton(b);
};
hud.onpointermove=e=>{
  if(mode!=='combat')return;
  if(e.pointerType!=='touch')Object.assign(mouse,{x:e.clientX,y:e.clientY,visible:true});
  else if(!contacts)for(const id of ['move','aim'])if(sticks[id].owner===e.pointerId)moveStick(id,e);
};
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  window.addEventListener(type,e=>{
    if(e.pointerType!=='touch')mouse.down=false;
    else if(!contacts)for(const id of ['move','aim'])if(sticks[id].owner===e.pointerId)clearStick(id);
  },true);
}
hud.oncontextmenu=e=>e.preventDefault();
function input(){
  const down=(a,b)=>Number(held.has(a)||held.has(b));
  const m=sticks.move,j=sticks.aim,p=run.p;
  let x=down('d','arrowright')-down('a','arrowleft'),y=down('s','arrowdown')-down('w','arrowup');
  if(m.active){x=m.x;y=m.y}
  const n=max(1,hypot(x,y));
  const a=j.active?atan2(j.y,j.x):mouse.visible?atan2(mouse.y-viewH/2-(p.y-camera.y)*camera.z,mouse.x-viewW/2-(p.x-camera.x)*camera.z):null;
  return {x:x/n,y:y/n,a,fire:!!j.active||mouse.down,stick:!!j.active};
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  const k=e.key.toLowerCase();
  if(mode==='panel'&&$('heading').textContent==='Paused'&&k==='p'){resume();return}
  if(mode!=='combat')return;
  e.preventDefault();
  if(k==='p'||k==='escape')return pause();
  if(k==='k'||k==='enter')return skillMenu();
  const spec=abilities.find((a,i)=>a[2].toLowerCase()===k||i+1===Number(k));
  if(k===' '||k==='shift')run.use('dash');
  else if(spec)run.use(spec[0]);
  else held.add(k);
});
document.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{if(mode==='combat')pause()});
window.addEventListener('pagehide',()=>{if(run&&!run.dead)save()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(mode==='combat')pause();ac?.suspend()}
  else if(ac&&prefs.sound)ac.resume().catch(()=>{});
});
$('sound').onclick=()=>toggle('sound');
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Full screen unavailable')}};
for(const [id,fn] of Object.entries({new:loadout,hangar,guide:help,archive,gear:settings,continue:()=>{
  run=Object.assign(Object.create(Run.prototype),saved);
  $('menu').hidden=true;hud.hidden=false;
  trackCamera();resume();
}})){
  $(id).onclick=()=>{unlock();sound('click');fn()};
}
function loop(now){
  const dt=min(.075,max(0,(now-last)/1000));last=now;
  if(mode==='combat'){
    carry+=dt;checkpoint+=dt;
    const control=input();
    while(carry>=1/120&&mode==='combat'){
      run.tick(1/120,control);carry-=1/120;
    }
    if(checkpoint>5){checkpoint=0;save()}
    if(mode==='combat')scoreMusic();
    updateHUD();
  }
  if(mode==='panel'&&run&&prefs.shake)drawSigil();
  // When a menu covers the arena only redraw the still backdrop on demand.
  if(mode!=='panel'||!run||sceneDirty){
    render(run?run.time:now*.001,dt);sceneDirty=false;
  }
  requestAnimationFrame(loop);
}
wordmark();initGL();fit();home();window.addEventListener('resize',fit);
bg.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;sceneDirty=true});
bg.addEventListener('webglcontextrestored',()=>{initGL();fit()});
requestAnimationFrame(loop);
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./darkestmillennia-sw.js',{scope:'./darkestmillennia.html'}).catch(console.warn);
}
