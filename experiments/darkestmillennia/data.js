'use strict';
const $=id=>document.getElementById(id);
const {min,max,sin,cos,atan2,hypot,abs,round,floor,ceil,PI}=Math,TAU=PI*2;
const rand=Math.random,clamp=(n,a,b)=>max(a,min(b,n)),len=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const angle=(a,b)=>atan2(b.y-a.y,b.x-a.x),offset=(p,a,d)=>({x:p.x+cos(a)*d,y:p.y+sin(a)*d});
const pad=n=>String(n).padStart(2,'0'),fmt=n=>round(n).toLocaleString('en-US'),timeOf=s=>floor(s/60)+':'+pad(floor(s%60));
const dateKey=()=>new Date().toISOString().slice(0,10);
const icons={
 play:'M6 3L21 12 6 21Z',ship:'M12 2 2 21 12 16 22 21ZM12 8V16',cup:'M6 3H18V9Q18 15 12 16Q6 15 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V21M7 21H17',
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',ash:'M12 1 20 13 12 23 4 13ZM8 13 12 9 16 13 12 19Z',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',full:'M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15',
 pause:'M7 4H9V20H7ZM15 4H17V20H15Z',close:'M4 4L20 20M4 20L20 4',
 gear:'M3 6H7M11 6H21M3 12H13M17 12H21M3 18H6M10 18H21M7 4H11V8H7ZM13 10H17V14H13ZM6 16H10V20H6Z',
 tree:'M12 4V10M5 16V10H19V16M10 2H14V6H10ZM3 16H7V20H3ZM17 16H21V20H17ZM12 10V20',
 laser:'M2 9 20 2 17 5 2 13M5 15 22 7M10 17 22 12M15 19 21 17',
 dash:'M3 4L11 12 3 20M12 4L20 12 12 20',nova:'M12 2V6M12 18V22M2 12H6M18 12H22M5 5L8 8M16 16L19 19M5 19L8 16M16 8L19 5M12 8L16 12 12 16 8 12Z',
 frenzy:'M14 2 4 14H11L9 22 21 9H13Z',sentry:'M4 19 9 14M20 19 15 14M9 10H15V15H9ZM12 4V10M4 11V5H8M16 5H20V11',
 hull:'M12 2 21 6V12L18 17 12 22 6 17 3 12V6ZM12 6V17M7 10H17',
 crit:'M12 2V8M12 16V22M2 12H8M16 12H22M7 4A9 9 0 1 0 17 4',
 orbit:'M12 2A10 10 0 1 0 22 12M7 12A5 5 0 1 0 12 7M12 12 21 3M17 3H21V7',
 wing:'M2 4 12 9 22 4 17 13 12 16 7 13ZM8 18 12 21 16 18',
 cross:'M10 3H14V10H21V14H14V21H10V14H3V10H10Z',lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
 skull:'M5 15 3 12V7L8 3H16L21 7V12L17 16V21H7V16ZM7 10 10 12M17 10 14 12M12 18V21'
};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
const ships=[
 ['Vesper','Balanced triad','Three bolts per volley. A versatile frame for long runs.',110,240,0],
 ['Shrike','Interceptor','Fast paired needles, built-in piercing and a faster dash.',82,300,75],
 ['Bastion','Carrier','Heavy spread, plated hull and a permanent guardian.',155,198,160],
 ['Oracle','Conduit','Homing arcs, innate critical chance and faster abilities.',95,256,260]
];
const upgrades=[
 ['Reinforce','+6 starting hull per rank.',6],['Scholar','Each rank adds one relic reroll to every run.',4],
 ['Salvage','+10% Ash from kills per rank.',5],['Recovery','+4 hull after each sector per rank.',5]
];
const acts=['The ossuary','Choir of rust','The black throne'];
const bosses=['Gore engine','The seraph','Crown of extinction'];
const roster=[
 ['Hound','Rushes the pilot. Keep a moving lane open.',20,12,88],
 ['Watcher','Orbits at range and fires aimed bolts.',34,14,70],
 ['Pike','Telegraphs a straight dash. Dodge sideways.',46,16,72],
 ['Brood','Splits into three smaller parasites on death.',54,19,66],
 ['Mine layer','Leaves delayed explosive traps in its wake.',43,15,98],
 ['Bulwark','Its frontal shell resists damage. Circle behind it.',90,20,49],
 ['Leech','Slows a nearby ship and drains its hull.',39,12,100],
 ['Reaper','A spinning blade that sweeps in a curve.',42,16,130],
 ['Lancer','Lines up a beam from far away.',52,15,62],
 ['Weaver','Restores damaged machines. Prioritize the green tether.',54,16,80],
 ['Mortar','Marks an area before the ground erupts.',70,18,65],
 ['Wraith','Phases out before lunging at close range.',40,14,125],
 ['Herald','Emits a spiral of bolts from its orbit.',92,20,56],
 ['Warden','Envelops nearby machines in a resistant field.',115,22,42],
 ['Parasite','Small and quick. Emerges from a broken Brood.',9,7,145],
 ['Foundry','Spawns reinforcements until destroyed.',160,30,0],
 ['Gore engine','Baits a charge, then sends shock fronts from the impact.',2950,49,53],
 ['The seraph','Alternates feather fans, summoned guards and sky strikes.',6200,53,64],
 ['Crown of extinction','Rotating barrages, crossing beams and the final judgment.',10800,58,54]
];
const abilities=[
 ['dash','Dash','Space',3.2,'Blink along your movement or aim. Briefly evade hits.'],
 ['nova','Shockwave','E',11,'Scatter a ring of bolts and repel nearby drones.'],
 ['laser','Sun lance','R',9,'Pierce the arena in your aim direction.'],
 ['frenzy','Frenzy','F',21,'Overdrive for 5 seconds. Move faster and double recharge.'],
 ['sentry','Sentry','G',14,'Deploy an autonomous turret for 10 seconds.']
];
// A root, two paths of three nodes, and a convergence at the bottom of each tree.
const trees=[
 ['Ruin','laser',[
 ['focus','Focus',5,'+12% damage and tighter spread.'],
 ['pierce','Pierce',3,'Bolts pass through one more enemy.'],
 ['crit','Deadeye',4,'+7% chance of triple damage.'],
 ['laser','Sun lance',3,'Unlock R. Higher ranks add 100 damage and reduce cooldown.'],
 ['seek','Seekers',3,'Launch homing shards with every fifth volley.'],
 ['prism','Prism',2,'Lance releases 8 fragments at each hit per rank.'],
 ['swarm','Swarm',3,'Add two seekers per volley of shards.'],
 ['echo','Afterimage',1,'Repeat every third volley for free.']
 ]],
 ['Velocity','dash',[
 ['haste','Afterburn',4,'+7% speed and +8% firing rate.'],
 ['dash','Slipstream',3,'Dash recharges 18% faster.'],
 ['frenzy','Frenzy',3,'Unlock F. Each extra rank adds 2 seconds.'],
 ['back','Backfire',3,'Release a parting burst when you dash.'],
 ['rage','Blood pact',3,'+15% Frenzy damage and +4 instant healing.'],
 ['phase','Null step',2,'Add 0.25 seconds of safety after a dash.'],
 ['time','Dilation',3,'Enemy bolts move 8% slower.'],
 ['warp','Event horizon',1,'Every dash releases a free Shockwave.']
 ]],
 ['Siege','nova',[
 ['burst','Scatter',3,'Add one bolt to every volley. +5 max hull.'],
 ['split','Fission',4,'+13% chance to split a hit into two fragments.'],
 ['nova','Shockwave',3,'Unlock E. Add 10 bolts and reduce cooldown per extra rank.'],
 ['siege','Demolish',3,'+20% damage to bosses and 35% to foundries. Foundries explode.'],
 ['force','Concussion',3,'Increase wave damage and knockback.'],
 ['loot','Pillage',3,'Gain 6 hull and extra Ash per destroyed foundry.'],
 ['pulse','Resonance',2,'Wave leaves another delayed blast.'],
 ['chain','Chain reaction',1,'All kills ignite a damaging explosion.']
 ]],
 ['Legion','sentry',[
 ['drone','Guardian',3,'An orbiting drone fires automatically. Rank up for speed.'],
 ['arc','Live wire',3,'Guardian tether shocks enemies that cross it.'],
 ['sentry','Sentry',3,'Unlock G. Higher ranks increase sentry damage and duration.'],
 ['volt','Voltage',3,'Widen and strengthen your live wire.'],
 ['link','Crossfire',2,'A sentry copies your lance. Add piercing to sentry fire.'],
 ['well','Gravity well',3,'Guardian creates a vortex that pulls in drones and bursts.'],
 ['ruin','Implosion',2,'Turret expiry detonates. Vortices deal extra damage.'],
 ['twin','Twin souls',1,'A second guardian joins your orbit.']
 ]],
 ['Bastion','hull',[
 ['heart','Hull weave',5,'+18 max hull. Repair 18 on purchase.'],
 ['shield','Aegis',3,'Block a hit every 12 seconds. Faster at higher ranks.'],
 ['plate','Armor',4,'Take 1 less damage per hit.'],
 ['shatter','Collapse',3,'Launch a radial burst when Aegis breaks.'],
 ['repair','Nanites',4,'Restore 8 extra hull on entering the rift.'],
 ['void','Void shift',3,'A broken shield protects you for an extra second.'],
 ['leech','Siphon',3,'Heal 1 hull per 5 kills per rank.'],
 ['rebirth','Revenant',1,'Survive lethal damage once per run with half hull.']
 ]]
];
const parents=[[],[0],[0],[1],[2],[3],[4],[5,6]];
const relics=[
 ['ruby','Red communion','+22% bolt damage.','crit'],
 ['wing','Glass wings','+19% movement speed.','wing'],
 ['ice','Winter clock','Hostile bolts travel 20% slower.','orbit'],
 ['ring','Saint’s halo','Send out a free burst every 7 seconds.','nova'],
 ['heart','Iron heart','+32 maximum hull. Repair 32 now.','hull'],
 ['echo','Split sun','Two more bolts per volley.','laser'],
 ['belt','Void magnet','Triple pickup range.','orbit'],
 ['eye','Third eye','+16% critical chance.','crit'],
 ['blood','Blood tithe','Kills may drop extra hull repairs.','cross'],
 ['clock','Broken hour','Abilities recharge 24% faster.','dash'],
 ['flock','Black flock','Gain a free guardian drone.','sentry'],
 ['fever','Death wish','+60% damage below half hull.','skull'],
 ['gift','Lost scripture','Gain 4 skill points now.','tree'],
 ['fire','Death bloom','Kills release three stray shards.','frenzy'],
 ['dash','Phantom','Leave a mine behind every dash.','dash'],
 ['aura','Cold star','Slow nearby enemies by 35%.','ash'],
 ['spirit','Second dawn','Survive one fatal hit at 40% hull.','cross'],
 ['xp','Memory tax','+45% experience from kills.','tree']
];
const routes=[
 ['Hunt','More drones · double kill Ash'],['Siege','Extra foundry · +3 skill points on clear'],
 ['Sanctuary','Repair 25 hull immediately'],['Eclipse','Elite pack · +50% XP'],['Cache','Gain 15 Ash now']
];
const medals=[
 ['First blood','Destroy a machine','kills',1],['Ash collector','Destroy 100 machines','kills',100],
 ['Last judgment','Destroy 1,000 machines','kills',1000],['Silence','Destroy 25 foundries','cores',25],
 ['Breach','Clear a sector','clears',1],['Immaculate','Clear a sector without losing hull','perfect',1],
 ['Matador','Destroy the Gore Engine','boss0',1],['Fallen angel','Destroy the Seraph','boss1',1],
 ['Regicide','Destroy the Crown','boss2',1],['Into eternity','Clear sector 12','sector',12],
 ['Unholy','Defeat the Crown on Nightmare','hell',1],['Second life','Trigger a revival','revives',1],
 ['Red streak','Reach a chain of 20','chain',20],['Monument','Score 100,000 in one run','best',100000],
 ['Scholar','Reach level 12','level',12],['Convergence','Unlock a final skill','cap',1],
 ['Reliquary','Carry 7 relics','relics',7],['Blink','Dash 50 times','dashes',50],
 ['Pilot','Fly all four frames','frames',4],['Ritual','Clear a daily sector','daily',1],
 ['No gods','Defeat a boss without losing hull','flawless',1],['Overdrive','Activate every ability in one run','powers',5],
 ['Architect','Spend 500 Ash in the hangar','spent',500],['The long night','Defeat 20 bosses','bosses',20]
];
const storage={
  read(key,fallback){try{return JSON.parse(localStorage.getItem('millennia.'+key))??fallback}catch{return fallback}},
  put(key,value){try{localStorage.setItem('millennia.'+key,JSON.stringify(value));return true}catch{return false}}
};
const profile=Object.assign({ash:0,ships:[0],ranks:[0,0,0,0],records:{},earned:[],seen:[],flown:[],history:[]},storage.read('pilot',{}));
const prefs=Object.assign({sound:true,music:true,shake:!matchMedia('(prefers-reduced-motion: reduce)').matches,shader:true,assist:true,auto:false,medalBonus:true,vibrate:false,numbers:true},storage.read('settings',{}));
let mode='menu',run=null,saved=storage.read('run',null);
// Only consult the profile at launch. Medals earned mid-run count next time.
const baseSP=3;
function startingSP(difficulty){
  return baseSP+(difficulty!==2&&prefs.medalBonus?profile.earned.length:0);
}
function record(key,value=1,highest=false){
  const r=profile.records;
  r[key]=highest?max(r[key]||0,value):(r[key]||0)+value;
  for(const [title,,stat,target] of medals){
    if(stat!==key||r[key]<target||profile.earned.includes(title))continue;
    profile.earned.push(title);profile.ash+=15;
    notify(title+' · +15 Ash · +1 starting SP');sound('medal');
  }
}
function save(){
  if(run&&!run.dead){
    saved=JSON.parse(JSON.stringify(run));
    storage.put('run',saved);
  }
  storage.put('pilot',profile);
}
const held=new Set(),sticks={move:{},aim:{}},mouse={x:0,y:0,down:false,visible:false};
const camera={x:0,y:0,z:1};

// The original game's ten ranks now measure the best run on this device.
const ranks=['Peon','Militia','Soldier','Knight','Hero','Champion','Master','Legend','Demigod','Mythical'];
const thresholds=[0,2500,7500,16000,32000,64000,120000,220000,350000,600000];
function rankOf(score){return thresholds.filter(n=>score>=n).length-1}
