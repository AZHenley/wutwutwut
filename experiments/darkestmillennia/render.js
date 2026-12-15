'use strict';
const canvas=$('scene'),bg=$('abyss');
let c=canvas.getContext('2d');
let gl,viewW,viewH,dpr,shake=0,wound=0,impact=0;
const iron='#060819',bone='#f5fbff',red='#ff4234',blue='#6eeeff',gold='#ffbf57';
const accents=['#7398ff','#cc91ff','#ffa065'];
const fx=[],dust=Array.from({length:125},()=>[rand(),rand(),rand(),rand()*6]);

// Wide, open lettering, drawn once at native canvas resolution.
function wordmark(){
  const g=$('title').getContext('2d');
  const paths={
    D:'M0 0H25C80 0 80 80 25 80H0Z',A:'M0 80L34 0 68 80M15 53H52',
    R:'M0 80V0H39A22 22 0 0 1 39 44H0M32 44L64 80',
    K:'M0 0V80M60 0L0 48M24 29L64 80',
    E:'M0 0H58M0 40H48M0 80H58',
    S:'M59 10C39 -10 2 -1 2 19C2 45 60 32 60 59C60 81 23 89 0 70',
    T:'M0 0H62M31 0V80', M:'M0 80V0L40 57 80 0V80',
    I:'M0 0V80',L:'M0 0V80H55',N:'M0 80V0L63 80V0'
  };
  g.lineCap='square';g.lineJoin='bevel';
  g.strokeStyle='#f6f3f0';g.scale(2,2);
  for(const [word,y,gap,lineWidth] of [['DARKEST',9,44,6],['MILLENNIA',128,26,9]]){
    const width=k=>({M:80,I:0,L:55,N:63,E:58,A:68}[k]??63);
    const total=[...word].reduce((s,k)=>s+width(k)+gap,-gap);
    g.save();g.translate(8,y);g.scale(694/total,1);
    g.lineWidth=lineWidth;
    for(const k of word){g.stroke(new Path2D(paths[k]));g.translate(width(k)+gap,0)}
    g.restore();
  }
}
let pipe;
const tilt={x:0,y:0,dx:0,dy:0};
window.addEventListener('pointermove',e=>{
  if(mode==='menu'){tilt.x=e.clientX/viewW-.5;tilt.y=e.clientY/viewH-.5}
});
function initGL(){
  gl=bg.getContext('webgl',{alpha:false,depth:false,antialias:false});
  if(!gl)return;
  try{pipe=pipeline(gl)}catch(e){console.warn(e);gl=null}
}
function fit(){
  sceneDirty=true;
  viewW=innerWidth;viewH=innerHeight;dpr=min(2,devicePixelRatio,2100/max(viewW,viewH));
  canvas.width=round(viewW*dpr);canvas.height=round(viewH*dpr);
  const s=min(dpr,1550/max(viewW,viewH));
  bg.width=round(viewW*s);bg.height=round(viewH*s);
  if(gl)pipe.resize();
  if(run)trackCamera();
}
function useShader(){
  const enabled=!!gl&&prefs.shader;
  if(bg.hidden===enabled)bg.hidden=!enabled;
  if(canvas.hidden!==enabled)canvas.hidden=enabled;
  return enabled;
}
function menuArt(t){
  const w=viewW,h=viewH,port=w<=h;
  const size=port?min(w*.325,h*.168):min(w*.18,h*.32);
  if(!prefs.shake)t=0;
  tilt.dx+=((prefs.shake?tilt.x:0)-tilt.dx)*.056;
  tilt.dy+=((prefs.shake?tilt.y:0)-tilt.dy)*.056;
  const x=(port?.50:.735)+.014*tilt.dx,y=(port?.235:.48)+.014*tilt.dy;
  if(useShader()){
    pipe.menu(t,x,y,size,tilt.dx,tilt.dy);
    return;
  }
  c.fillStyle='#050510';c.fillRect(0,0,w,h);
  c.save();c.translate(w*x,h*y);c.rotate(-.28);
  glow(0,0,size*1.66,'#ff472fc0');
  circle(0,0,size*.88,'#000008','#ffbaa2',2);
  for(let i=0;i<62;i++){
    c.beginPath();c.ellipse(0,0,size*(.895+i*.005),size*(.90+i*.003),0,t*.13+i,t*.13+i*1.08);
    c.strokeStyle=i%2?'#ff836333':'#e4d5ff26';c.lineWidth=1.4;c.stroke();
    c.beginPath();c.moveTo(-size*2,i-30);c.quadraticCurveTo(0,size*.53+(i-31)*.42,size*2,i-30);
    c.strokeStyle=i%3?'#ff743023':'#f17bff30';c.stroke();
  }
  c.restore();
}
function trackCamera(){
  const z=min(viewW/565,viewH/(viewW>960?720:590));
  camera.z=z;
  for(const [k,size,dim] of [['x',viewW,W],['y',viewH,H]]){
    const half=size/z/2,margin=k==='y'?min(half*.32,78/z):34/z;
    camera[k]=half>=dim/2+margin?dim/2:clamp(run.p[k],half-margin,dim-half+margin);
  }
}
function line(x,y,u,v,col,w=1){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function poly(points,fill,outline,w=1){
  c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke()}
}
function circle(x,y,r,fill,stroke,w=1){
  c.beginPath();c.arc(x,y,max(0,r),0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function label(s,x,y,col,size=14){
  c.fillStyle=col;c.font='bold '+size+'px monospace';c.textAlign='center';c.fillText(s,x,y);
}
function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function addFX(type,p,life,color,opt){
  if(fx.length<680)fx.push({x:p.x,y:p.y,type,life,full:life,color,...opt});
}
function spark(p,n,color,speed=180){
  for(let i=0;i<(prefs.shake?n:ceil(n*.33));i++){
    const a=rand()*TAU,v=rand()*speed;
    addFX(0,p,.12+rand()*.4,color,{vx:cos(a)*v,vy:sin(a)*v,w:1+rand()*2.2});
  }
}
function ring(p,r,color){addFX(1,p,.42,color,{r})}
function lineFX(p,b,color,w,t){addFX(2,p,t,color,{u:b.x,v:b.y,w})}
function float(p,text,color){if(prefs.numbers)addFX(3,p,.68,color,{text})}
function explode(p,r,color){
  if(prefs.shake){shake=max(shake,r*.21);impact=max(impact,r*.016)}
  ring(p,r*2.5,color);spark(p,ceil(r*1.5),color,r*11);spark(p,8,bone,240);
  addFX(4,p,.25,color,{r:r*3});
}
function hitScreen(n){
  wound=prefs.shake?1:.23;shake=prefs.shake?6:0;sound('damage');buzz(32);spark(run.p,n,red);
}
function drawFX(dt){
  for(let i=fx.length-1;i>=0;i--){
    const f=fx[i];f.life-=dt;
    if(f.life<=0){fx.splice(i,1);continue}
    const a=f.life/f.full;c.globalAlpha=min(1,a*1.5);
    if(f.type===0){
      f.x+=f.vx*dt;f.y+=f.vy*dt;line(f.x,f.y,f.x+f.vx*.037,f.y+f.vy*.037,f.color,f.w*a);
    }
    if(f.type===1)circle(f.x,f.y,f.r*(1-a*a),null,f.color,1+a*4);
    if(f.type===2){
      line(f.x,f.y,f.u,f.v,f.color+'42',f.w*a*2.3);
      line(f.x,f.y,f.u,f.v,f.color,f.w*a);
      line(f.x,f.y,f.u,f.v,'#fff',f.w*a*.4);
    }
    if(f.type===3)label(f.text,f.x,f.y-22-(1-a)*38,f.color,16);
    if(f.type===4)glow(f.x,f.y,f.r,'#ffbc78b0');
  }
  c.globalAlpha=1;
}
function shape(n,r,a,fill,stroke,w=1.6,inner=r){
  const pts=[];
  for(let i=0;i<n;i++){
    const theta=a+i*TAU/n,l=i%2?inner:r;
    pts.push(cos(theta)*l,sin(theta)*l);
  }
  poly(pts,fill,stroke,w);
}
function arc(r,a,b,col,w=2){
  c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function shipArt(id,x,y,a,size,t,boost=false,rage=false){
  const col=rage?'#ffbb60':blue;
  c.save();c.translate(x,y);c.rotate(a);c.scale(size/24,size/24);
  glow(-6,0,35,col+'55');
  const trail=boost?49+8*sin(t*30):15+4*sin(t*13);
  for(const i of [-1,1]){
    c.save();c.scale(1,i);
    poly([-9,3,-14,11,-trail,6],col+'66');
    line(-11,6,-trail,6,col,1.25);
    if(id===0)poly([-17,17,24,0,2,0,-9,7],bone);
    if(id===1)poly([-21,14,29,0,-2,3,-17,6],bone);
    if(id===2)poly([14,0,11,14,-9,18,-17,12,-7,0],bone);
    if(id===3)poly([23,0,-14,18,-5,1],bone);
    if(id===0)line(-12,18,2,12,col,2.4);
    if(id===1)line(-21,8,15,4,col,2);
    if(id===2)line(20,10,-7,16,col,3);
    if(id===3)arc(19,.1,1.75,col,2);
    c.restore();
  }
  poly([12,0,-7,-6,-11,0,-7,6],iron);
  shape(4,5,0,col);c.restore();
}
function bossArt(id,r,t,hurt){
  c.save();c.scale(r/50,r/50);
  const col=hurt?'#ffffff':['#ff603e','#d087ff','#ffbd46'][id];
  glow(0,0,106,col+'57');
  circle(0,0,39,iron,col,2.6);
  if(id===0){
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir);
      arc(52,.19,2.96,col,6);arc(63,.3,2.8,col,1.4);
      poly([72,13,17,60,-25,43,20,41],col);
      poly([54,18,31,36,28,21],bone);
      c.restore();
    }
    shape(3,32,0,col);shape(3,19,0,iron);
  }else if(id===1){
    for(let i=0;i<6;i++){
      c.save();c.rotate(TAU*i/6+t*.23);
      const l=72+9*cos(t*3+i*PI);
      poly([0,33,-13,53,0,l,13,53],iron,col,2.2);
      shape(3,26,t,col);line(0,45,0,l,bone,2.4);c.restore();
    }
    circle(0,0,21,iron);shape(4,15,t,bone);
  }else{
    c.save();c.rotate(t*.17);
    for(let j=0;j<12;j++){
      c.rotate(TAU/12);
      const l=66+12*sin(t*2.5+j*PI);
      poly([-10,41,0,l,10,41],col);
      line(0,62,0,l+9,bone,1.8);
    }
    c.restore();shape(6,32,t,col);shape(6,22,-t,iron);
  }
  circle(0,0,7,bone);c.restore();
}
const hues=['#ff435e','#ff8560','#ff6232','#f947b9','#dd80ff','#fca45a','#ff366f','#ff6c67','#fd61c9','#93ff87','#ffaf38','#cf75ff','#f07dff','#ab85ff','#ff3c78','#ff5342'];
function enemyArt(e,t){
  const k=e.kind,r=e.r,col=e.flash>0?'#ffffff':e.elite?gold:hues[k]||red;
  c.save();c.translate(e.x,e.y);
  if(e.age<.48){circle(0,0,r+24*(1-e.age/.48),null,col,1.6);c.globalAlpha=.5}
  if(e.phase)c.globalAlpha=.28;
  if(e.sealed){
    circle(0,0,r+21,'#82beff25',gold,2.7);
    for(let i=0;i<4;i++){const a=t*2+i*PI/2;circle(cos(a)*(r+21),sin(a)*(r+21),5,gold)}
  }
  if(e.relay)circle(0,0,r+10+sin(t*8)*3,'#ffd96425',gold,3);
  if(k===13)circle(0,0,125,'#a27dff10','#9578ff88',1.5);
  if(e.elite)circle(0,0,r+5,null,gold,1.7);
  c.save();c.rotate(e.wind>0?e.charge:e.a);
  if(k>=16)bossArt(k-16,r,t,e.flash>0);
  else{
    c.scale(r/16,r/16);
    glow(0,0,31,col+'40');
    const lineColor=col+'93';
    switch(k){
      case 0:case 14:
        poly([18,0,-13,14,-7,0,-13,-14],col);
        poly([6,0,-9,6,-9,-6],iron);break;
      case 1:shape(4,18,0,iron,col,3);shape(4,8,0,col);break;
      case 2:
        for(const x of [-6,6])poly([x-10,-11,x+6,0,x-10,11,x-2,11,x+16,0,x-2,-11],col);break;
      case 3:shape(6,17,t,iron,col,2);for(let j=0;j<3;j++)circle(cos(t+j*TAU/3)*7,sin(t+j*TAU/3)*7,4,col);break;
      case 4:shape(8,20,t*.9,iron,col,2.5,9);shape(4,6,-t,col);break;
      case 5:arc(17,-1.27,1.27,col,6);shape(4,12,0,iron,col,2);shape(4,5,0,col);break;
      case 6:arc(13,.7,TAU-.7,col,5);circle(0,0,5,col);break;
      case 7:
        for(let i=0;i<4;i++){c.rotate(PI/2);c.save();c.rotate(t*5);poly([0,0,19,1,12,9,12,4],col);c.restore()}
        circle(0,0,6,iron,col,2);break;
      case 8:poly([20,0,-13,8,-7,0,-13,-8],col);line(7,-13,7,13,col,2);break;
      case 9:shape(6,18,0,iron,col);line(-9,0,9,0,col,4);line(0,-9,0,9,col,4);break;
      case 10:shape(4,19,PI/4,iron,col,3);circle(0,0,8,col);break;
      case 11:shape(3,19,0,null,col,3);shape(3,9,PI,col);break;
      case 12:shape(16,19,t,iron,col,2,11);circle(0,0,6,col);break;
      case 13:shape(6,18,t*.6,iron,col,2.5);shape(6,11,-t,col);break;
      case 15:
        circle(0,0,15,iron,col,1);
        for(let i=0;i<4;i++){
          const a=t*.55+PI*.5*i;
          arc(16,a,a+1.27,col,3.6);arc(12,a+.16,a+1.43,lineColor,1);
        }
        shape(4,8,-t,col);shape(4,4,-t,iron);break;
    }
  }
  c.restore();
  if(k<16&&(k===15||e.hp<e.max)){
    line(-r,-r-8,r,-r-8,'#19151c',3);
    line(-r,-r-8,-r+2*r*e.hp/e.max,-r-8,col,2);
  }
  c.restore();
}
function render(t,dt){
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,viewW,viewH);
  if(!run||mode==='menu'){menuArt(t);return}
  const g=run,p=g.p,v=camera,shader=useShader();
  trackCamera();
  if(!shader){
    c.fillStyle='#070a16';c.fillRect(0,0,viewW,viewH);
    glow(viewW/2,viewH/2,viewW*.7,'#171637aa');
  }
  c.save();c.translate(viewW/2+(rand()-.5)*shake,viewH/2+(rand()-.5)*shake);
  c.scale(v.z,v.z);c.translate(-v.x,-v.y);
  const accent=accents[g.act];
  c.strokeStyle=accent+'7c';c.lineWidth=1.5;c.strokeRect(0,0,W,H);
  for(let i=0;i<2;i++){
    for(let x=0;x<W;x+=40)line(x,H*i,x+3,H*i,accent,2);
    for(let y=0;y<H;y+=40)line(W*i,y,W*i,y+3,accent,2);
  }
  for(const [x,y,r,s] of dust){
    c.globalAlpha=.24+.19*sin(t+s);c.fillStyle=bone;c.fillRect((x*W+t*r*4)%W,y*H,.7+r,.7+r);
  }
  c.globalAlpha=1;
  if(g.cleared){
    c.save();c.translate(W/2,H/2);c.rotate(t);
    glow(0,0,108,'#66eafc60');circle(0,0,40,'#040912',blue,3);
    for(let i=0;i<9;i++){
      c.rotate(TAU/9);
      poly([42,0,63,16,50,0],bone);line(58,0,78,0,blue,2);
    }
    c.restore();label('R I F T',W/2,H/2+92,blue);
  }
  for(const z of g.zones){
    const k=1-z.t/z.full,col=z.friendly?blue:red;
    if(z.tip){
      line(z.x,z.y,z.tip.x,z.tip.y,'#ff3a2d3b',z.r*2);
      line(z.x,z.y,z.tip.x,z.tip.y,k>.71?bone:red,2+2*k);
    }else{
      circle(z.x,z.y,z.r,col+'18',col,1.8);circle(z.x,z.y,z.r*k,null,col,3);
      if(z.gravity)glow(z.x,z.y,z.r,'#6a56ff90');
    }
  }
  const boss=g.boss;
  if(boss?.sealed)for(const e of g.enemies)if(e.relay){
    line(e.x,e.y,boss.x,boss.y,'#ffbd4742',6);
    line(e.x,e.y,boss.x,boss.y,gold,1.5);
  }
  for(const e of g.enemies){
    if(e.kind===15){
      const a=t*.76;
      c.save();c.translate(e.x,e.y);c.rotate(a);
      for(let i=0;i<3;i++){c.rotate(TAU/3);line(44,0,51,0,gold,2)}
      c.restore();
    }
    if(e.wind>0){
      const to=offset(e,e.charge,e.kind===16?528:220);
      line(e.x,e.y,to.x,to.y,'#ff39282e',e.r*2);line(e.x,e.y,to.x,to.y,bone,1.5);
    }
    if(e.kind===6&&len(p,e)<105)line(e.x,e.y,p.x,p.y,red,2);
    if(e.link){const u=g.enemies.find(u=>u.id===e.link);if(u)line(e.x,e.y,u.x,u.y,'#69ffa3',2)}
    enemyArt(e,t);
  }
  for(const f of g.friends){
    if(!f.tower&&g.rank('arc'))line(p.x,p.y,f.x,f.y,blue,2+sin(22*t));
    if(f.tower){
      circle(f.x,f.y,15,iron,blue,2);const a=offset(f,f.a,22);line(f.x,f.y,a.x,a.y,bone,6);
    }else shipArt(1,f.x,f.y,f.a,12,t);
  }
  for(const d of g.drops){
    c.save();c.translate(d.x,d.y+sin(t*5)*2);const col=d.sp?gold:'#62ff9c';
    glow(0,0,22,col+'70');poly([-11,0,0,-11,11,0,0,11],iron,col,1.7);
    if(d.sp)poly([0,-7,4,0,0,7,-4,0],gold);else{line(-6,0,6,0,col,3);line(0,-6,0,6,col,3)}
    c.restore();
  }
  for(const b of g.shots){
    const hostile=b.enemy>=0,col=hostile?'#ff462c':b.homing?'#ffdb72':blue;
    const tip=offset(b,b.a,hostile?-12:-18);
    line(tip.x,tip.y,b.x,b.y,col+'62',b.r*1.32);
    if(hostile){circle(b.x,b.y,7,'#ff2c2185');circle(b.x,b.y,5.6,'#ff3d21');circle(b.x,b.y,2.9,'#ffefc9')}
    else{line(tip.x,tip.y,b.x,b.y,col,2.5);circle(b.x,b.y,b.r,'#fff')}
  }
  if(!g.dead){
    if(g.moving&&prefs.shake){
      const back=offset(p,g.heading+PI,62);
      const stream=c.createLinearGradient(p.x,p.y,back.x,back.y);
      stream.addColorStop(0,'#7cfbff94');stream.addColorStop(1,'#47baff00');
      line(p.x,p.y,back.x,back.y,stream,8);
    }
    if((g.rank('shield')&&p.shield<=0)||p.inv>0)circle(p.x,p.y,29+2*sin(t*6),'#84fff319',blue,1.8);
    if(p.rage>0)circle(p.x,p.y,34,null,gold,2);
    if(p.inv>0)c.globalAlpha=.79+sin(t*32)*.19;
    shipArt(g.ship,p.x,p.y,p.a,24-(g.recoil||0)*19,t,g.moving,p.rage>0);
    c.globalAlpha=1;
  }
  drawFX(dt);c.restore();
  const list=g.cleared?[center]:g.enemies;
  for(const e of list){
    const x=(e.x-v.x)*v.z+viewW/2,y=(e.y-v.y)*v.z+viewH/2;
    if(x>=10&&x<=viewW-10&&y>=12&&y<=viewH-12)continue;
    c.save();c.translate(clamp(x,17,viewW-17),clamp(y,83,viewH-31));
    c.rotate(atan2(y-viewH/2,x-viewW/2));
    poly([8,0,-5,-6,-3,0,-5,6],g.cleared?blue:e.kind>=15?gold:red);c.restore();
  }
  if(mouse.visible&&mode==='combat'){
    const {x,y}=mouse;circle(x,y,10,null,bone,1.4);circle(x,y,2,red);
    line(x-15,y,x-5,y,bone,1.5);line(x+5,y,x+15,y,bone,1.5);
  }
  if(shader){
    let wave;
    for(let i=fx.length-1;i>=0;i--){
      if(fx[i].type===4||fx[i].type===1&&fx[i].r>=70){wave=fx[i];break}
    }
    let pulse=[0,0,0,0];
    if(wave&&prefs.shake){
      const k=wave.life/wave.full;
      pulse=[(wave.x-W/2)/H,(wave.y-H/2)/H,(1-k*k)*max(135,wave.r)/H,k];
    }
    pipe.battle(t,pulse);
  }
  shake*=Math.exp(-dt*12);wound=max(0,wound-dt*2.5);impact=max(0,impact-dt*2.4);
}
