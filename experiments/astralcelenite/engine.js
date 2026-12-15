'use strict';
// Columns run from the floor upwards. Only compact after the light has passed
// so a crystal can't fall into a column that's already been scored.
const W=14,H=12,MAX_CHARGE=48;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
class Astral {
  constructor(mode,seed,emit){
    this.mode=mode;
    this.emit=emit;
    this.seed=seed;
    // New rows must never change the deal in a daily run.
    this.rowSeed=seed^0x74bde3;
    this.time=this.score=this.cleared=this.charge=this.streak=this.longest=0;
    this.level=1;
    this.danger=0;
    this.phase='wait';
    this.clock=this.rise=0;
    this.chain=this.count=this.award=0;
    this.inputDelay=0;
    this.finished=false;
    this.cols=Array.from({length:W},()=>[]);
    // A short opening puzzle. Dropping straight ahead makes the first match.
    const rows=['10010100101101','00101011010011','11010110110100','01001100110010'];
    rows.forEach((row,y)=>[...row].forEach((n,x)=>{
      if(y===3 && [0,2,3,5,8,10,13].includes(x))return;
      this.cols[x].push(this.gem(Number(n),x===6&&y===3?'burst':'',y));
    }));
    this.x=6;
    this.current=[1,0,0,0].map(n=>this.gem(n));
    this.queue=[this.piece(),this.piece()];
    this.incoming=this.row();
    this.mark();
  }
  random(){
    this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  gem(color,power='',y=0){return {color,power,y,lit:false,landed:true}}
  piece(){
    const p=Array.from({length:4},()=>this.gem(this.random()<.5?0:1));
    if(this.random()<.29)p[Math.floor(this.random()*4)].power=this.random()<.55?'burst':'ray';
    return p;
  }
  row(){
    return Array.from({length:W},(_,x)=>{
      this.rowSeed=(Math.imul(1664525,this.rowSeed)+1013904223)>>>0;
      const base=this.cols[x][0],r=this.rowSeed/4294967296;
      return this.gem(base&&r<.34?1-base.color:Number(r>.67),'',-1);
    });
  }
  get period(){return this.mode==='zen'?4.8:Math.max(3.4,5.8-.16*(this.level-1))}
  get height(){return Math.max(...this.cols.map(c=>c.length))}
  move(x){
    const n=clamp(Math.round(x),0,W-2);
    if(n!==this.x){this.x=n;this.emit('move')}
  }
  rotate(dir=1){
    const [a,b,c,d]=this.current;
    this.current=dir>0?[c,a,d,b]:[b,d,a,c];
    this.emit('rotate',dir);
  }
  get blocked(){return this.cols[this.x].length>H-2||this.cols[this.x+1].length>H-2}
  drop(){
    if(this.inputDelay>0)return;
    if(this.blocked){this.emit('blocked');return}
    for(let i=3;i>=0;i--){
      const col=this.cols[this.x+i%2],g=this.current[i];
      g.y=H+1-(i>>1);g.landed=false;
      col.push(g);
    }
    this.current=this.queue.shift();
    this.queue.push(this.piece());
    this.inputDelay=.115;
    this.emit('drop');
    this.mark();
  }
  mark(){
    let added=0;
    for(let x=1;x<W;x++){
      const a=this.cols[x-1],b=this.cols[x];
      for(let y=1;y<Math.min(a.length,b.length);y++){
        const square=[a[y],a[y-1],b[y],b[y-1]];
        if(!square.every(g=>g && g.color===square[0].color))continue;
        for(const g of square)if(!g.lit){added++;g.lit=true}
      }
    }
    if(added)this.emit('match',added);
    return added;
  }
  pop(x,y){
    const g=this.cols[x]?.[y];
    if(!g)return;
    this.cols[x][y]=null;
    this.count++;
    const points=10*this.level*(1+this.chain)*(1+Math.min(4,this.streak));
    this.award+=points;
    this.score+=points;
    if(!this.powered)this.charge=Math.min(MAX_CHARGE,this.charge+1);
    this.emit('pop',{x,y,g});
    if(!g.power)return;
    this.emit('blast',{x,y,kind:g.power});
    if(g.power==='ray'){
      for(let i=0;i<W;i++)this.pop(i,y);
    }else{
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
        if(Math.abs(i)+Math.abs(j)<=2)this.pop(x+i,y+j);
    }
  }
  collapse(){
    this.cols=this.cols.map(col=>col.filter(Boolean));
    this.phase='fall';this.clock=0;
  }
  starfall(){
    if(this.charge<MAX_CHARGE||this.phase!=='wait'||this.height===0)return;
    this.powered=true;
    this.charge=0;
    this.emit('starfall');
    for(let x=0;x<W;x++)for(let y=0;y<3;y++)this.pop(x,y);
    this.collapse();
  }
  resolve(){
    this.mark();
    if(this.cols.some(col=>col.some(g=>g.lit))){
      this.chain++;
      this.emit('cascade',this.chain+1);
      for(let x=0;x<W;x++)for(let y=0;y<H;y++)if(this.cols[x][y]?.lit)this.pop(x,y);
      this.collapse();
      return;
    }
    const before=this.level;
    if(this.count){
      this.cleared+=this.count;
      if(!this.powered)this.streak++;
      this.longest=Math.max(this.longest,this.streak);
      this.level=1+Math.floor(this.cleared/60);
      this.emit('reward',{points:this.award,count:this.count,levelUp:before!==this.level});
    }else this.streak=0;
    this.powered=false;
    this.phase='wait';
    this.clock=this.count=this.chain=this.award=0;
  }
  tick(dt){
    if(this.finished)return;
    this.inputDelay=Math.max(0,this.inputDelay-dt);
    this.time+=dt;
    this.clock+=dt;
    if(this.mode==='daily'&&this.time>=120)return this.end('Time’s up');
    if(this.phase==='wait'){
      if(this.mode!=='zen' && this.height<H){
        this.rise+=dt/Math.max(6,15-.65*(this.level-1));
        if(this.rise>=1){
          this.rise=0;
          this.cols.forEach((col,x)=>col.unshift(this.incoming[x]));
          this.incoming=this.row();
          this.emit('rise');this.mark();
        }
      }
      if(this.clock>=this.period){
        this.phase='scan';this.clock=0;this.cursor=0;this.emit('scan');
      }
    }else if(this.phase==='scan'){
      while(this.cursor<W && this.cursor+.5<=this.clock*W){
        const x=this.cursor++;
        for(let y=0;y<H;y++)if(this.cols[x][y]?.lit)this.pop(x,y);
      }
      if(this.clock>=1)this.collapse();
    }else if(this.clock>=.42)this.resolve();
    for(let x=0;x<W;x++)this.cols[x].forEach((g,y)=>{
      if(!g||g.y===y)return;
      if(g.y>y)g.y=Math.max(y,g.y-dt*49);
      else g.y=Math.min(y,g.y+dt*8);
      if(g.y===y&&!g.landed){g.landed=true;this.emit('land',{x,y,g})}
    });
    // Uneven columns can also block every landing spot below the skyline.
    const room=this.cols.some((c,x)=>c.length<=H-2 && this.cols[x+1]?.length<=H-2);
    if(this.height<H && room)this.danger=0;
    else if(this.phase==='wait'){
      this.danger+=dt;
      if(this.danger>=6.4)this.end(room?'Skyline reached':'No space left');
    }
  }
  end(reason){this.finished=true;this.emit('end',reason)}
}
