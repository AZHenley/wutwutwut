'use strict';

// Keep the run and achievement counters in one atomic write. Leave the other
// games' storage (including legacy Millennia saves) untouched.
const saveKey='ddp.rogue.v1';
// Continuing an unchanged snapshot must still notify the previous tab.
const tabId=crypto.getRandomValues(new Uint32Array(2)).join('-');
let profile={stats:{},earned:[]},savedRun=null,storageOK=true,lastSave=0;
const announcements=[];
const startingPoints=()=>basePoints+profile.earned.length;
// BONUS lives only in this tab. Once spent, those points belong to the run,
// including when it is saved and continued. Never change the pilot's medals.
const bonusKey=saveKey+'.bonus';
let bonusPoints=0,typed='',taps=0,lastTap=0;
const nextPoints=()=>startingPoints()+bonusPoints;
function resetCode(){typed='';taps=0}
function setBonus(points){
  bonusPoints=points;
  try{
    if(points)sessionStorage.setItem(bonusKey,String(points));
    else sessionStorage.removeItem(bonusKey);
  }catch{}
}
function addBonus(){
  resetCode();setBonus(bonusPoints+10);updateMenu();
  showNotice('+10 SP · '+nextPoints()+' total','Next new run only');
  unlock();sound(24);
}
function enterCode(key){
  if(key.length!==1)return;
  typed=(typed+key).slice(-5);
  if(typed==='bonus')addBonus();
}
function tapShip(){
  const now=performance.now();
  if(now-lastTap>1800)taps=0;
  lastTap=now;
  if(++taps===5)addBonus();
}
const formatNumber=n=>n.toLocaleString('en-US');

function saveLabel(g){
  if(!g.stage)return 'Before stage 1 · '+g.points+' SP';
  const stage=g.cleared===g.stage?'Stage '+g.stage+' cleared':'Stage '+g.stage+(g.cleared?' · Cleared '+g.cleared:'');
  return stage+' · Lv '+g.level;
}

// Homing missiles, sentries, guard bots and piercing bullets refer to live entities.
// Encode those references by index so damage and retargeting still work on reload.
const links=['target','last','base'];
function snapshot(g){
  const entities=new Map([...g.units,...g.bases].map((entity,index)=>[entity,index]));
  return JSON.parse(JSON.stringify(g,(key,value)=>{
    if(key==='fx')return [];
    if(links.includes(key)&&value&&typeof value==='object'){
      // A missile that just lost its target must pick a new one next tick.
      return entities.get(value)??(key==='target'?{hp:0}:null);
    }
    return value;
  }));
}
function restoreRun(data){
  const g=Object.assign(new Arena(sound),JSON.parse(JSON.stringify(data)));
  const entities=[...g.units,...g.bases];
  for(const obj of [...g.units,...g.shots,g.guardian,g.sentry]){
    if(!obj)continue;
    for(const key of links)if(Number.isInteger(obj[key]))obj[key]=entities[obj[key]]??null;
  }
  return g;
}
function readCampaign(){
  try{
    const data=JSON.parse(localStorage.getItem(saveKey));
    if(!data){profile={stats:{},earned:[]};savedRun=null;return}
    profile={stats:data.profile.stats,earned:[...new Set(data.profile.earned)]};
    savedRun=data.run&&!data.run.dead?data.run:null;
  }catch{
    storageOK=false;$('warning').hidden=false;
  }
}
function saveRun(){
  if(!game)return;
  lastSave=game.time;
  savedRun=game.dead?null:snapshot(game);
  try{
    localStorage.setItem(saveKey,JSON.stringify({tabId,profile,run:savedRun}));
    storageOK=true;
  }catch{storageOK=false}
  $('warning').hidden=storageOK;
  if(announcements.length){
    const unlocked=announcements.splice(0);
    const names=unlocked.length>2?unlocked[0].title+' + '+(unlocked.length-1)+' more':unlocked.map(g=>g.title).join(' · ');
    showNotice(names,'+'+unlocked.length+' starting SP');
  }
}
let noticeTimer;
function dismissNotice(){
  clearTimeout(noticeTimer);$('notice').replaceChildren();
}
function showNotice(name,reward){
  dismissNotice();
  const label=document.createElement('strong');label.textContent=reward;
  $('notice').append(name,label);noticeTimer=setTimeout(dismissNotice,2700);
}
function updateMenu(){
  $('continue').hidden=!savedRun;
  $('start').classList.toggle('primary',!savedRun);
  if(savedRun)text('saveLabel',saveLabel(savedRun));
  text('startBonus',nextPoints()+' SP');
  $('startBonus').classList.toggle('boost',bonusPoints>0);
  text('bonusInfo',bonusPoints?'+'+bonusPoints+' temporary':'');
  $('bonusInfo').hidden=!bonusPoints;
  text('medalTotal',profile.earned.length+' / '+goals.length);
  text('guidePoints',nextPoints()+' skill points');
  text('best',profile.stats.score?'Best '+formatNumber(profile.stats.score):'');
}
function listGoals(){
  const category=$('groupFilter').value,filter=$('statusFilter').value;
  const done=g=>profile.earned.includes(g.id);
  const progress=g=>Math.min(g.target,profile.stats[g.stat]||0);
  const visible=goals.filter(g=>{
    if(category&&g.category!==category)return false;
    if(filter==='recent')return game?.earned.includes(g.id);
    if(filter==='all')return true;
    return filter==='earned'?done(g):!done(g);
  });
  if(filter==='next')visible.sort((a,b)=>progress(b)/b.target-progress(a)/a.target);
  if(filter==='earned'||filter==='recent')visible.sort((a,b)=>profile.earned.indexOf(b.id)-profile.earned.indexOf(a.id));
  const body=$('goals');body.replaceChildren();
  let group='';
  for(const g of visible){
    if(group!==g.category&&filter!=='next'&&filter!=='earned'&&filter!=='recent'){
      group=g.category;
      const header=document.createElement('h3'),all=goals.filter(a=>a.category===group);
      header.innerHTML=group+'<span>'+all.filter(done).length+' / '+all.length+'</span>';
      body.append(header);
    }
    const item=document.createElement('article'),unlocked=done(g);
    const current=unlocked?g.target:progress(g);
    const metric=unlocked?'✓ +1 SP':g.target>1?formatNumber(current)+' / '+formatNumber(g.target):'Locked';
    item.className=unlocked?'unlocked':'';
    item.innerHTML='<canvas aria-hidden="true"></canvas><div><div class="goalName"><b>'+g.title+'</b><span>'+metric+'</span></div>'+
      '<p>'+g.description+'</p>'+(g.target>1&&!unlocked?'<progress aria-label="'+g.title+'" value="'+current+'" max="'+g.target+'"></progress>':'')+'</div>';
    icon(item.firstChild,g.art);
    body.append(item);
  }
  if(!visible.length){
    body.textContent=filter==='recent'||filter==='earned'?'No unlocks in this selection yet.':'All goals in this selection are complete.';
  }
  body.scrollTop=0;
}
function openGoals(){
  const n=profile.earned.length;
  text('medalCount',n+' / '+goals.length+' unlocked');
  text('permanent',startingPoints()+' starting SP');
  $('allProgress').max=goals.length;$('allProgress').value=n;
  $('groupFilter').value=mode==='skills'?'Builds':'';
  const recent=$('statusFilter').querySelector('[value=recent]');
  recent.disabled=recent.hidden=!game;
  $('statusFilter').value=mode==='over'&&game.earned.length?'recent':'all';
  $('medals').showModal();listGoals();
}
function setupCampaign(){
  try{
    const n=Number(sessionStorage.getItem(bonusKey));
    if(Number.isSafeInteger(n)&&n>0&&n%10===0)bonusPoints=n;
  }catch{}
  $('shipButton').onclick=tapShip;
  readCampaign();updateMenu();
  for(const name of new Set(goals.map(g=>g.category)))$('groupFilter').add(new Option(name,name));
  $('groupFilter').onchange=$('statusFilter').onchange=listGoals;
  $('achievements').onclick=$('buildList').onclick=openGoals;
  for(const b of document.querySelectorAll('.showMedals'))b.onclick=openGoals;
  $('closeMedals').onclick=()=>$('medals').close();
  // A stale title screen must not replace a newer save from a second tab.
  window.addEventListener('storage',e=>{
    if(e.key!==saveKey||e.newValue!==localStorage.getItem(saveKey))return;
    if(game){game=null;menu();showNotice('Run updated in another tab','Progress synced')}
    readCampaign();updateMenu();
    if($('medals').open)listGoals();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
