'use strict';
// The menu and arena share a full-screen triangle. The arena also samples
// the native-resolution vector layer for refraction and a two-pass light halo.
const vertex=`
attribute vec2 pos;
varying vec2 uv;
void main(){uv=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}
`;
const base=`
precision highp float;
varying vec2 uv;
uniform vec2 res;
uniform float time;
float hash(vec2 p){
  vec3 q=fract(p.xyx*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
    mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
mat2 rot(float t){float s=sin(t),c=cos(t);return mat2(c,s,-s,c);}
float filament(float x,float w){return w*w/(w*w+x*x);}
float field(vec2 p){
  return .54*noise(p)+.27*noise(2.1*p+3.)+.13*noise(4.2*p-2.)+.06*noise(p*8.7);
}
`;
const eclipse=base+`
uniform vec3 orbit;
uniform vec2 tilt;
void main(){
  vec2 p=(uv-orbit.xy)*res/orbit.z;
  vec2 q=rot(-.28-.045*tilt.y-.02*sin(time*.27))*p;
  float r=length(q)+.0001;
  float t=time*.17;
  vec2 n=q/r;
  // Stretch the starlight into concentric strands near the event horizon.
  float edge=r-.88;
  float twist=t+1.2*log(.08+abs(edge));
  vec2 dir=rot(twist)*n;
  float turb=field(dir*2.7+r*.7);
  float density=field(vec2(turb*5.+r*23.,dot(dir,vec2(1.3,1.7))+t));
  float threads=noise(vec2(edge*152.+turb*4.,t+dir.y*1.8));
  float hot=clamp(.54+.55*n.y-.22*n.x,.0,1.);
  vec3 warm=vec3(1.,.19,.055);
  vec3 cool=vec3(.21,.23,1.);
  vec3 gas=mix(cool, warm,smoothstep(.09,.68,hot));
  vec3 col=vec3(.009,.014,.031);
  float outer=max(edge,0.);
  float dust=(.34+.82*density*density+threads*.37)*(.46+.7*turb);
  float rim=filament(edge,.009)+.39*filament(edge,.034)+.17*filament(edge,.12);
  vec3 light=gas*(.3+hot*.8)*exp(-outer*2.7)*dust;
  light+=gas*(threads*threads+.18)*exp(-outer*7.)*(.44+hot);
  light+=vec3(1.,.67,.4)*rim*(.45+hot);
  light+=vec3(.87,.83,1.)*filament(edge-.007,.0045);
  light+=gas*.28*filament(outer-.13-.03*turb,.009);
  light+=gas*.17*filament(outer-.24-.03*turb,.005);
  light+=vec3(.13,.055,.17)*exp(-outer*1.24)*density;
  col+=light*smoothstep(-.006,.012,edge);
  col+=gas*.075*filament(edge,.085);
  // A thin disk appears in front of the void, bending under its gravity.
  float bend=.31+.048*sin(time*.33)+tilt.x*.033;
  float y=q.y+bend/(.85+q.x*q.x);
  float width=.042+.016*abs(q.x);
  float fade=exp(-pow(abs(q.x)*.44,2.));
  vec2 flow=vec2(q.x*.48-t*1.7,y*23.);
  float warp=field(flow);
  float f=y+(warp-.5)*width*.65;
  float silk=noise(vec2(y*195.+warp*3.,q.x*.48-t));
  float strands=.24+silk*silk+warp*warp;
  float dustBand=filament(f,width*2.7)*strands;
  float rays=filament(f,width*.57)*strands+filament(f,.009);
  vec3 band=mix(vec3(.85,.10,.045),vec3(.59,.11,.64),smoothstep(0.,.4,-y));
  col+=band*(dustBand*.7+filament(f,width*6.)*.2)*fade;
  col+=vec3(1.,.41,.17)*rays*fade*1.6;
  col+=vec3(1.,.92,.74)*filament(f,.009)*fade*1.62;
  // Flare at the two tangent points and a faint blue counter-image.
  float flare=length(vec2(abs(q.x)-.86,y*1.8));
  col+=vec3(1.,.45,.19)*filament(flare,.13)*1.35;
  col+=vec3(.35,.2,.58)*filament(y+.118,.008)*fade*warp;
  float farDust=hash(floor(rot(1./r)*p*84.));
  col+=smoothstep(.992,1.,farDust)*smoothstep(.91,1.75,r)*.36*gas;
  col=1.-exp(-col*1.3);
  col+=.026*(hash(gl_FragCoord.xy)-.42);
  gl_FragColor=vec4(col,1.);
}
`;
const blur=base+`
uniform sampler2D src;
uniform vec2 axis;
void main(){
  vec3 sum=texture2D(src,uv).rgb*.227;
  sum+=(texture2D(src,uv-axis*1.385).rgb+texture2D(src,uv+axis*1.385).rgb)*.3162;
  sum+=(texture2D(src,uv-axis*3.23).rgb+texture2D(src,uv+axis*3.23).rgb)*.0703;
  gl_FragColor=vec4(sum,1.);
}
`;
const arenaShader=base+`
uniform vec4 view;
uniform vec4 focus;
uniform vec4 wave;
uniform vec3 tone;
uniform sampler2D src;
uniform sampler2D bloom;
void main(){
  vec2 st=uv-.5;
  vec2 world=st*view.xy+view.zw;
  vec2 dir=world-wave.xy;
  float d=length(dir)+.0001;
  float wavefront=d-wave.z;
  float shock=filament(wavefront,.026)*wave.w;
  vec2 refractUV=dir/d*shock*.013/view.xy;
  vec2 p=world+refractUV*view.xy;
  vec2 fromShip=p-focus.xy;
  float radius=length(p);
  float t=time*.1;
  float rim=max(abs(world.x)/.778,abs(world.y)/.5);
  // Contour lines flow around the ship and curl into the rift.
  float gate=focus.z;
  float vortex=exp(-radius*6.);
  vec2 q=rot(.55*sin(t*.36)+vortex*(1.+gate*2.4))*p;
  float stream=field(q*2.6+vec2(t*.33,-t*.55));
  float wake=exp(-length(fromShip)*9.);
  float v=field(q*3.+stream-.32*wake+vec2(t*.15,t*.31));
  float iso=v*17.+stream*7.-vortex*(2.+gate*7.);
  float lines=filament(fract(iso)-.5,.032);
  float bands=filament(fract(iso*.2+.4)-.5,.019);
  vec3 col=vec3(.012,.018,.046);
  vec3 tint=mix(tone,vec3(.055,.67,1.),gate*.83);
  col+=tint*(v*v*.105+lines*.054+bands*.048+smoothstep(.77,1.1,rim)*.14);
  col+=vec3(.035,.25,.38)*wake*(.29+lines);
  col+=tint*(.22+bands+.6*lines)*gate*vortex*.86;
  col+=vec3(.16,.39,.64)*shock*(.22+.44*lines);
  col*=1.-smoothstep(1.,1.25,rim)*.83;
  vec2 coord=uv+refractUV;
  // Red and blue split only at shock fronts. The HUD stays outside this pass.
  vec2 fringe=refractUV*.49+st*.008*focus.w;
  vec4 sprite=texture2D(src,coord);
  sprite.r=texture2D(src,coord+fringe).r;
  sprite.b=texture2D(src,coord-fringe).b;
  vec3 glow=texture2D(bloom,coord).rgb;
  col=col*(1.-sprite.a)+sprite.rgb;
  col+=glow*(.8+glow*.46);
  col+=vec3(.85,.035,.12)*focus.w*smoothstep(.23,.69,length(st));
  col+=.015*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(col,1.);
}
`;

function pipeline(gl){
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  function program(fragment){
    const id=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(id,shader);gl.deleteShader(shader);
    }
    gl.bindAttribLocation(id,0,'pos');gl.linkProgram(id);
    if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(id));
    const uniforms={};
    for(let i=0;i<gl.getProgramParameter(id,gl.ACTIVE_UNIFORMS);i++){
      const key=gl.getActiveUniform(id,i).name;
      uniforms[key]=gl.getUniformLocation(id,key);
    }
    return {id,...uniforms};
  }
  const cover=program(eclipse),soft=program(blur),arena=program(arenaShader);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const bind=(unit,tex)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex)};
  const rgba=gl.RGBA,tex2=gl.TEXTURE_2D;
  function texture(){
    const tex=gl.createTexture();bind(0,tex);
    gl.texParameteri(tex2,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(tex2,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(tex2,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(tex2,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return tex;
  }
  const layer=texture();
  const passes=[0,1].map(()=>({target:gl.createFramebuffer(),tex:texture()}));
  let w,h;
  function draw(){
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {
    resize(){
      w=ceil(bg.width/4);h=ceil(bg.height/4);
      for(const {tex,target} of passes){
        bind(0,tex);gl.texImage2D(tex2,0,rgba,w,h,0,rgba,gl.UNSIGNED_BYTE,null);
        gl.bindFramebuffer(gl.FRAMEBUFFER,target);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex2,tex,0);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    },
    menu(t,x,y,r,dx,dy){
      gl.useProgram(cover.id);gl.viewport(0,0,bg.width,bg.height);
      gl.uniform2f(cover.res,viewW,viewH);gl.uniform1f(cover.time,t);
      gl.uniform3f(cover.orbit,x,1-y,r);gl.uniform2f(cover.tilt,dx,dy);draw();
    },
    battle(t,shock){
      bind(0,layer);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      gl.texImage2D(tex2,0,rgba,rgba,gl.UNSIGNED_BYTE,canvas);
      gl.useProgram(soft.id);
      gl.viewport(0,0,w,h);
      gl.uniform1i(soft.src,0);
      for(let i=0;i<2;i++){
        gl.bindFramebuffer(gl.FRAMEBUFFER,passes[i].target);
        gl.uniform2f(soft.axis,i?0:1.24/w,i?1.24/h:0);
        draw();bind(0,passes[i].tex);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,bg.width,bg.height);
      gl.useProgram(arena.id);bind(0,layer);bind(1,passes[1].tex);
      gl.uniform1i(arena.src,0);gl.uniform1i(arena.bloom,1);
      const v=camera;
      gl.uniform4f(arena.view,viewW/v.z/H,-viewH/v.z/H,(v.x-W/2)/H,(v.y-H/2)/H);
      gl.uniform3fv(arena.tone,[[.24,.36,1],[.62,.15,.94],[1,.21,.08]][run.act]);
      gl.uniform4f(arena.focus,(run.p.x-W/2)/H,(run.p.y-H/2)/H,run.cleared?1:0,wound);
      gl.uniform4fv(arena.wave,shock);
      gl.uniform1f(arena.time,t);draw();
    }
  };
}
