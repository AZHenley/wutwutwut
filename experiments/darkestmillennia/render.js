'use strict';
const canvas=$('scene'),bg=$('abyss');
let c=canvas.getContext('2d');
let gl,params,viewW,viewH,dpr,shake=0,wound=0,impact=0;
const iron='#17181d',bone='#f7ebcf',red='#ff4234',blue='#6eeeff',gold='#ffbf57';
const accents=['#ff5033','#cc91ff','#ffba45'];
const fx=[],dust=Array.from({length:125},()=>[rand(),rand(),rand(),rand()*6]);

// An etched wordmark, using original stencil outlines at a fixed resolution.
function wordmark(){
  const g=$('title').getContext('2d');
  const shapes={
    D:'M0 0H49L64 13V86L49 100H0ZM23 18V82H37L41 78V22L37 18Z',
    A:'M13 0H51L65 100H41L39 81H24L22 100H0ZM26 63H37L32 14Z',
    R:'M0 0H51L64 12V51L53 60L66 100H41L30 63H23V100H0ZM23 18V46H38L41 43V21L38 18Z',
    K:'M0 0H23V39L42 0H67L44 45L67 100H41L28 63L23 73V100H0Z',
    E:'M0 0H60V19H23V40H54V58H23V81H60V100H0Z',
    S:'M13 0H51L64 12V32H41V21L38 18H26L23 21V31L63 58V88L50 100H13L0 88V68H23V79L26 82H37L40 79V68L0 41V12Z',
    T:'M0 0H64V20H44V100H20V20H0Z',
    M:'M0 0H31L42 52L54 0H84V100H63V39L51 100H33L21 39V100H0Z',
    I:'M0 0H23V100H0Z',L:'M0 0H23V80H57V100H0Z',
    N:'M0 0H23L45 56V0H66V100H44L21 44V100H0Z'
  };
  for(const [word,y,col] of [['DARKEST',0,'#f1e9d7'],['MILLENNIA',110,'#fa3824']]){
    const width=s=>({I:23,L:57,E:60,M:84,N:66,K:67,R:66,A:65}[s]||64);
    g.save();g.scale(1420/([...word].reduce((n,s)=>n+width(s)+6,0)-6),3.02);g.translate(0,y);
    g.fillStyle=col;
    for(const s of word){g.fill(new Path2D(shapes[s]),'evenodd');g.translate(width(s)+6,0)}
    g.restore();
  }
  g.globalCompositeOperation='destination-out';
  for(let j=0;j<13000;j++){
    g.globalAlpha=.14+rand()*.74;const size=rand()**4*6;
    g.fillRect(rand()*1420,rand()*635,1.2+size,1+size*.55);
  }
  for(let j=0;j<75;j++){
    const x=rand()*1420,y=rand()*635;
    g.globalAlpha=rand()*.52;g.beginPath();g.moveTo(x,y);g.lineTo(x+30+rand()*145,y-15-rand()*45);g.lineTo(x+3,y);g.fill();
  }
  g.globalAlpha=1;
}
function initGL(){
  gl=bg.getContext('webgl',{alpha:false,antialias:false,depth:false});
  if(!gl)return;
  try{
    const program=gl.createProgram();
    function add(kind,src){
      const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);
    }
    add(gl.VERTEX_SHADER,'attribute vec2 pos;varying vec2 uv;void main(){uv=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}');
    add(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec2 uv;
      uniform vec4 view;
      uniform vec3 tone;
      uniform vec4 pulse;
      float hash(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*.1031);
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float noise(vec2 st){
        vec2 i=floor(st),f=fract(st);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
          mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      float line(float d,float width){return 1.-smoothstep(0.,width,abs(d));}
      void main(){
        vec2 q=uv-.5;
        vec2 p=q*view.xy+view.zw;
        float t=pulse.x;
        float r=length(p),a=atan(p.y,p.x);
        float haze=noise(p*3.+vec2(t*.023,0.))*.55+noise(p*8.-vec2(0.,t*.037))*.29+noise(p*23.)*.16;
        float rim=max(abs(p.x)/.778,abs(p.y)/.5);
        vec3 col=vec3(.033,.039,.059)+haze*vec3(.041,.042,.055);
        col+=tone*(smoothstep(.37,.89,haze)*.13+smoothstep(.73,1.16,rim)*haze*.21);
        vec2 cell=abs(fract(p*11.+.5)-.5);
        col+=vec3(.04,.047,.062)*line(max(cell.x,cell.y)-.5,.022);
        float rings=line(r-.33,.0027)+line(r-.345,.0017)+line(r-.272,.002)+line(r-.13,.003);
        float teeth=step(.66,sin(a*90.+t*.3))*line(r-.308,.012);
        float spokes=line(sin((a+t*.027)*6.),.02)*smoothstep(.1,.18,r)*step(r,.345);
        col+=tone*(rings+teeth+spokes)*.18;
        float ash=hash(floor(p*360.));
        col+=step(.997,ash)*tone*max(.05,haze-.33)*1.4;
        col+=vec3(.026)*hash(gl_FragCoord.xy);
        col*=1.-smoothstep(.97,1.18,rim)*.78;
        col+=tone*(pulse.y*.18+smoothstep(.22,.69,length(q))*pulse.z*.72);
        col*=1.-.032*sin(gl_FragCoord.y*3.14159);
        gl_FragColor=vec4(col,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const v=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);
    params=['view','tone','pulse'].map(n=>gl.getUniformLocation(program,n));
  }catch(e){console.warn(e);gl=null}
}
function fit(){
  sceneDirty=true;
  viewW=innerWidth;viewH=innerHeight;dpr=min(2,devicePixelRatio,2100/max(viewW,viewH));
  canvas.width=round(viewW*dpr);canvas.height=round(viewH*dpr);
  const s=min(1,1100/viewW,930/viewH);
  bg.width=round(viewW*s);bg.height=round(viewH*s);
  if(gl)gl.viewport(0,0,bg.width,bg.height);
  if(run)trackCamera();
}
function trackCamera(){
  const z=min(viewW/565,viewH/(viewW>960?720:590));
  camera.z=z;
  for(const [k,size,dim] of [['x',viewW,W],['y',viewH,H]]){
    const half=size/z/2,margin=k==='y'?min(half*.32,78/z):34/z;
    camera[k]=half>=dim/2+margin?dim/2:clamp(run.p[k],half-margin,dim-half+margin);
  }
}
function background(t){
  const v=camera;
  bg.hidden=!gl||!prefs.shader;
  if(!bg.hidden){
    gl.uniform4f(params[0],viewW/v.z/H,-viewH/v.z/H,(v.x-W/2)/H,(v.y-H/2)/H);
    gl.uniform3fv(params[1],[[1,.16,.09],[.63,.28,1],[1,.45,.035]][run.act]);
    gl.uniform4f(params[2],t,impact,wound,0);gl.drawArrays(gl.TRIANGLES,0,3);
  }else{
    c.fillStyle='#101018';c.fillRect(0,0,viewW,viewH);
    const step=70*v.z;
    for(let x=(-v.x*v.z+viewW/2)%step;x<viewW;x+=step)line(x,0,x,viewH,'#292631',1);
    for(let y=(-v.y*v.z+viewH/2)%step;y<viewH;y+=step)line(0,y,viewW,y,'#292631',1);
    circle(viewW/2+(W/2-v.x)*v.z,viewH/2+(H/2-v.y)*v.z,224*v.z,null,'#4c2930',2);
    if(wound){c.fillStyle='rgba(255,16,0,'+wound*.18+')';c.fillRect(0,0,viewW,viewH)}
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
function shipArt(id,x,y,a,size,t,boost=false,rage=false){
  const glowColor=rage?'#ff9e42':blue;
  c.save();c.translate(x,y);c.rotate(a);c.scale(size/24,size/24);
  const wings=[[8,3,-17,20,-11,6,-18,3],[14,2,-23,17,-9,4,-22,2],[14,5,4,16,-15,19,-19,9,-10,4],[4,3,14,22,-9,13,-16,4]];
  glow(-11,0,30,glowColor+'42');
  if(boost)glow(-28,0,19,glowColor+'6b');
  for(const dir of [-1,1]){
    c.save();c.scale(1,dir);
    const trail=10+(boost?18:0)+4*sin(t*49);
    poly([-11,2,-14-trail,5,-11,8],glowColor+'b0');
    poly([-11,3,-14-trail*.56,5,-11,6],'#fff');
    poly(wings[id],bone,'#11131a',1.5);
    poly([6,4,-13,13,-7,5,-13,4],'#6c6871');
    line(-13,7,-16,13,'#ef3428',3);
    line(-7,6,1,4,'#493e3d',1);
    line(-10,4,-8,7,'#fffceb',1.5);
    poly([0,7,-8,10,-5,6],iron);
    if(id===2)poly([22,10,-10,14,-8,8],'#f6dfb4',iron);
    if(id===3)line(16,15,2,15,blue,2);
    c.restore();
  }
  poly([27,0,-8,-9,-14,-4,-11,0,-14,4,-8,9],bone,'#151419',1.5);
  poly([26,0,-8,8,-12,2,3,0],'#8a8784');
  poly([14,0,-5,-5,-10,0,-5,5],iron);
  poly([8,0,-4,-2.6,-8,0,-4,2.6],glowColor);
  c.restore();
}
function bossArt(id,r,t,hurt){
  c.save();c.scale(r/50,r/50);
  const col=hurt?'#ffffff':['#ff5934','#f497ff','#ffcd69'][id];
  glow(0,0,105,col+'45');
  c.save();c.rotate(t*.35);
  for(let i=0;i<12;i++){
    c.rotate(TAU/12);line(57,0,65,0,col,1.7);
  }
  c.restore();
  circle(0,0,56,null,col+'99',1.4);circle(0,0,38,iron,col,3);
  for(const dir of [1,-1]){
    c.save();c.scale(1,dir);
    if(!id){
      poly([-12,16,-22,40,-5,66,23,69,52,48,62,30,27,45,7,32],bone,iron,3);
      poly([-16,38,-4,59,22,65,43,52,12,52],'#8b7360');
      for(let i=0;i<4;i++)line(-9+i*9,43+i*2,-8+i*9,60+i*2,'#362c28',2);
    }
    if(id===1){
      for(let i=0;i<3;i++){
        c.save();c.rotate(.62*i+.15*sin(t*4+i));
        poly([-11,13,-53,73,-31,78,-4,99,-18,66,12,78,-4,48,19,38],iron,col,1.6);
        poly([-12,22,-37,67,-8,83,-25,58,3,63],bone);
        line(-10,18,-15,49,col,3);c.restore();
      }
    }
    if(id===2)for(let i=0;i<5;i++){
      c.save();c.rotate(i*.38);
      poly([-20,0,-93+i*5,8,-22,20,-7,10],bone,iron,2);
      poly([-24,5,-72+i*5,10,-17,15],'#685948');c.restore();
    }
    poly([-21,5,-29,28,-4,44,36,28,48,10,14,17],hurt?'#fff':'#8c7972',iron,3);
    poly([-11,20,6,35,24,23,15,15],iron);c.restore();
  }
  poly([50,0,27,-22,-10,-31,-35,-13,-35,13,-10,31,27,22],bone,iron,3);
  poly([-31,0,47,0,20,21,-8,29],'#998578');
  poly([-2,-31,19,0,-2,31,5,0],'#180e11');
  poly([2,-25,16,0,2,25,9,0],red);
  if(id===0){
    poly([14,-24,31,-32,48,-27,54,-11,61,-6,43,-4],iron,bone,1.5);
    poly([14,24,31,32,48,27,54,11,61,6,43,4],iron,bone,1.5);
    for(const side of [-1,1])line(20,side*12,35,side*20,red,3);
  }
  if(id===1){
    poly([-43,0,0,-23,56,0,0,23],bone,iron,2);
    poly([-36,0,0,-6,48,0,0,6],red);
    line(-29,0,28,0,'#ffe7ce',2);
  }
  if(id===2)for(let i=-2;i<=2;i++)line(21,i*4,43-abs(i)*3,i*3,iron,2);
  glow(8,0,27,'#ff341fa0');circle(12,0,4,'#fff');c.restore();
}
function enemyArt(e,t){
  const k=e.kind,r=e.r,col=e.elite?'#ffcc3e':k===9?'#91ee83':k===13?'#b093ff':k===8?'#ff7fc2':k===10?'#ffc05e':'#ff4934';
  c.save();c.translate(e.x,e.y);
  if(e.age<.48){
    circle(0,0,r+24*(1-e.age/.48),null,col,1.6);
    c.globalAlpha=.5;
  }
  if(e.phase)c.globalAlpha=.28;
  if(e.sealed){
    circle(0,0,r+21,'#82beff25',gold,2.7);
    for(let i=0;i<4;i++){
      const a=t*2+i*PI/2;circle(cos(a)*(r+21),sin(a)*(r+21),5,gold);
    }
  }
  if(e.relay)circle(0,0,r+10+sin(t*8)*3,'#ffd96425',gold,3);
  if(k===13)circle(0,0,125,'#a27dff10','#9578ff88',1.5);
  if(e.elite)circle(0,0,r+5,null,gold,1.7);
  c.save();c.rotate(e.wind>0?e.charge:e.a);
  if(k>=16)bossArt(k-16,r,t,e.flash>0);
  else{
    c.scale(r/16,r/16);
    const hull=e.flash>0?'#fff':k===14?'#c6443a':'#4c3134';
    if(k===15){
      c.rotate(t*.55);circle(0,0,15,'#180d12',col,1);
      for(let i=0;i<6;i++){
        c.rotate(PI/3);
        poly([8,-4,15,-6,20,1,14,6,8,4],hull,'#ce6152');
        line(12,0,17,0,bone,1.2);
      }
      circle(0,0,10,iron,'#ffaa74',1.5);
      poly([0,-7,7,0,0,7,-7,0],col);
      circle(0,0,3,bone);
    }else{
      if([3,4,7,9,10,12,13].includes(k)){
        c.rotate(t*(k===7?6:.77));
        const arms=({3:3,4:4,7:5,9:4,10:6,12:8,13:6})[k];
        for(let i=0;i<arms;i++){
          c.rotate(TAU/arms);
          if(k===7)poly([1,1,13,-9,23,-5,12,-3,7,4],bone,col,1.3);
          else if(k===4||k===12)poly([6,-5,20,0,6,5],hull,col,1.6);
          else poly([7,-5,14,-7,17,3,11,7,6,4],hull,col,1.5);
        }
        circle(0,0,10,iron,col,1.4);
        if(k===9){line(-6,0,6,0,col,3);line(0,-6,0,6,col,3)}
        else if(k===3)for(let j=0;j<3;j++)circle(cos(j*TAU/3)*5,sin(j*TAU/3)*5,2.6,col);
        else circle(0,0,5,col);
      }else{
        const designs={
          0:[16,0,-11,-12,-6,0,-11,12],1:[12,0,6,-14,-12,-11,-8,0,-12,11,6,14],
          2:[23,0,-15,-10,-7,0,-15,10],5:[15,0,9,-17,-10,-12,-14,0,-10,12,9,17],
          6:[7,0,16,-14,-5,-10,-16,0,-5,10,16,14],8:[22,0,-6,-9,-14,-19,-12,0,-14,19,-6,9],
          11:[18,0,-16,-16,-8,-2,-21,0,-8,2,-16,16],14:[14,0,-8,-11,-8,11]
        };
        poly(designs[k],hull,col,1.8);
        if(k===5)poly([9,-17,19,-11,21,0,19,11,9,17,12,0],bone,col,1.4);
        if(k===1||k===8)for(const b of [-1,1])line(-6,7*b,14,7*b,bone,2);
        if(k===2)line(-12,0,22,0,'#ff9374',2);
        poly([9,0,-3,-5,-8,0,-3,5],iron);
        circle(1,0,3.8,col);circle(2,0,1.7,'#fff');
      }
    }
  }
  c.restore();
  if(k<16&&(k===15||e.hp<e.max)){
    line(-r,-r-8,r,-r-8,'#19151c',4);
    line(-r,-r-8,-r+2*r*e.hp/e.max,-r-8,col,2.5);
  }
  c.restore();
}
function render(t,dt){
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,viewW,viewH);
  if(!run||mode==='menu'){
    bg.hidden=true;
    if(!prefs.shake)return;
    for(const [x,y,r,s] of dust){
      const u=(x*viewW+sin(t*.46+s)*19+t*7*r)%viewW,v=viewH-((y*viewH+t*(10+r*27))%viewH);
      c.globalAlpha=(.36+.32*sin(t*1.9+s))*r;
      line(u,v,u+r*2,v-r*4,'#ff7446',1+2*r);
    }
    c.globalAlpha=1;return;
  }
  const g=run,p=g.p,v=camera;
  trackCamera();background(t);
  c.save();c.translate(viewW/2+(rand()-.5)*shake,viewH/2+(rand()-.5)*shake);
  c.scale(v.z,v.z);c.translate(-v.x,-v.y);
  const accent=accents[g.act];
  c.strokeStyle=accent+'97';c.lineWidth=2;c.strokeRect(0,0,W,H);
  for(let i=0;i<2;i++){
    for(let x=0;x<W;x+=40)line(x,H*i,x+6,H*i,accent,4);
    for(let y=0;y<H;y+=40)line(W*i,y,W*i,y+6,accent,4);
  }
  for(const [x,y,r,s] of dust){
    c.globalAlpha=.3+.25*sin(t+s);c.fillStyle=bone;c.fillRect((x*W+t*r*4)%W,y*H,1+2*r,1+2*r);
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
  shake*=Math.exp(-dt*12);wound=max(0,wound-dt*2.5);impact=max(0,impact-dt*2.4);
}
