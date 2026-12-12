import { nodes, edges, visits } from "./network.js";

const tau=2*Math.PI;
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
const names = ["逻辑与证明","素数","曲率","傅里叶级数","图论","微分方程"];
const keys = ["logic-deduction","integers-primes","manifolds-curvature","real-fourier","graphs-degree","equations-initial"];

// Column-like star clusters follow six trailing arms, with a physically separate height coordinate.
export function galaxy(canvas, onSelect, preview=false) {
  const ctx=canvas.getContext("2d"), host=canvas.parentElement;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let seed=718;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const normal=()=>random()+random()+random()+random()-2;
  function polar(g,r,offset,z){
    const a=g*tau/6+1.22*r-1.23+offset;
    return [r*Math.cos(a),r*Math.sin(a),z];
  }
  const locations = new Map(nodes.map(n=>[n,polar(n.group,.39+n.order*.185+random()*.065,(n.arm-1.14)*.201+.094*normal(),.154*normal())]));
  const mist=Array.from({length:14500},(_,i)=>{
    const r=.018+random()**1.42*1.2;
    return [polar(i%6,r,normal()*(.19+.49/(1+6*r)),normal()*.125),r,random()**4,random()];
  });
  const sky=Array.from({length:850},()=>[random(),random(),random()**6]);
  let width,height,unit,frame=0,last=0,visible=false,dirty=true;
  let yaw=0,tilt=.86,zoom=1,hover,selection,seen=visits(),targets=[],playing=!reduce.matches;
  const play=host.querySelector("[data-camera=play]");
  const pointers=new Map();
  let distance, origin, moved;
  const events=new AbortController(), listen=(el,type,fn,options={})=>el.addEventListener(type,fn,{...options,signal:events.signal});
  // Reuse small glow textures across frames. The large core retains its smooth gradient.
  const textures=new Map();
  function halo(x,y,r,color,strength){
    if(r<100){
      let texture=textures.get(color);
      if(!texture){
        texture=document.createElement("canvas");
        texture.width=texture.height=128;
        const brush=texture.getContext("2d"), g=brush.createRadialGradient(64,64,0,64,64,64);
        g.addColorStop(0,color);g.addColorStop(.22,color+"86");g.addColorStop(1,color+"00");
        brush.fillStyle=g;brush.fillRect(0,0,128,128);
        textures.set(color,texture);
      }
      ctx.globalAlpha=strength;ctx.drawImage(texture,x-r,y-r,r*2,r*2);
      return;
    }
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(.22,color+"86");g.addColorStop(1,color+"00");
    ctx.globalAlpha=strength;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function point(x,y,r,color,alpha=1){
    ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function draw(){
    ctx.clearRect(0,0,width,height);
    const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(tilt),sb=Math.sin(tilt);
    const rot=([x,y,z])=>{
      const d=y*ca+x*sa;
      return [x*ca-y*sa,cb*d-z*sb,z*cb+d*sb];
    };
    const size=Math.min(width*.412,height*.535)*zoom;
    const focus=selection?rot(locations.get(selection)):[0,0,0];
    const factor=preview?0:clamp((zoom-1)*.7,0,1);
    function project(v) {
      const [x,y,z]=rot(v),scale=4/(4-z);
      return [(x-focus[0]*factor)*size*scale+width*.5,(y-focus[1]*factor)*size*scale+height*.495,scale];
    }
    for(const [x,y,k] of sky)point(x*width,y*height,.36+k*.84,"#d5e5ff",.15+k*.56);
    ctx.globalCompositeOperation="lighter";
    const [cx,cy]=project([0,0,0]);
    halo(cx,cy,size*.94,"#305ca5",.38);
    ctx.save();ctx.translate(cx,cy);ctx.scale(1,.2+.8*Math.abs(cb));
    halo(0,0,size*.53,"#884885",.44);halo(0,0,size*.254,"#f09142",.78);halo(0,0,size*.095,"#ffe8b0",1);
    ctx.restore();
    for (const [p,r,b,c] of mist) {
      const [x,y,z]=project(p);
      if(x<0||y<0||x>width||y>height)continue;
      const color=r<.31?(c<.8?"#ffbd78":"#ffebba"):c<.54?"#6799ff":c<.74?"#bc9bff":c<.9?"#63ddff":"#ffe2a3";
      if(b>.94)halo(x,y,size*.092,color,.031);
      const w=(.52+1.04*b)*z*Math.min(1.5,zoom);
      ctx.globalAlpha=(.17+b*.54)*Math.max(.15,Math.min(1,3-2*r));ctx.fillStyle=color;ctx.fillRect(x,y,w,w);
    }
    ctx.globalCompositeOperation="source-over";
    const projected=new Map(nodes.map(n=>[n,project(locations.get(n))]));
    const active=hover||selection;
    for(const {a,b,reason} of edges){
      const bright=active===a||active===b;
      const [x,y]=projected.get(a),[u,v]=projected.get(b);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
      ctx.globalAlpha=bright?.93:reason?.12:.35;
      ctx.strokeStyle=bright?"#ffe2a5":a.color;ctx.lineWidth=bright?1.5:reason?.6:.91;ctx.stroke();
    }
    targets=[];
    for(const [node,[x,y,z]] of projected){
      const special=keys.includes(node.id), focus=node===active, visited=seen.has(node.id);
      const r=(focus?5:special?3.8:2.45)*z;
      if(x<0||x>width||y<0||y>height)continue;
      targets.push({x,y,node});
      halo(x,y,r*5.8,node.color,focus||special?.76:.44);
      point(x,y,r,node.color);
      point(x,y,r*.58,"#fffdf2");
      if(special||focus){
        ctx.globalAlpha=.72;ctx.fillStyle=node.color;
        ctx.fillRect(x-r*3,y-.4,r*6,.8);ctx.fillRect(x-.4,y-r*3,.8,r*6);
      }
      if(visited||focus){
        ctx.beginPath();ctx.arc(x,y,r+(focus?7:3),0,tau);ctx.strokeStyle="#ffcf89";ctx.lineWidth=focus?1.6:1;ctx.globalAlpha=1;ctx.stroke();
      }
    }
    const boxes=[];
    const label=(node,s,primary)=>{
      const [x,y]=projected.get(node);
      if(x<0||x>width||y<0||y>height)return;
      ctx.font=(primary?"600 ":"")+(width<460?12:14)+'px "Microsoft YaHei", sans-serif';
      const w=ctx.measureText(s).width+18,h=26;
      const left=clamp(x-w/2,2,width-w-2),top=y>50?y-40:y+12;
      if(!primary&&boxes.some(b=>b.x<left+w+5&&b.x+b.w+5>left&&b.y<top+h+4&&b.y+h+4>top))return;
      boxes.push({x:left,y:top,w,node});
      ctx.globalAlpha=1;ctx.fillStyle=primary?"#352b20ed":"#08172ac9";
      ctx.beginPath();ctx.roundRect(left,top,w,h,6);ctx.fill();
      ctx.strokeStyle=primary?"#ffce87":"#a5c3ed40";ctx.lineWidth=1;ctx.stroke();
      ctx.fillStyle=primary?"#ffe0a3":"#deedff";ctx.fillText(s,left+9,top+18);
    };
    if(active)label(active,active.title,true);
    keys.forEach((key,i)=>{const n=nodes.find(v=>v.id===key);if(n!==active)label(n,names[i],false);});
    if(zoom>1.4&&active)for(const {to} of active.links)label(to,to.title,false);
    for(const b of boxes)targets.push({node:b.node,x:b.x+b.w/2,y:b.y+13,box:b.w/2});
    ctx.globalAlpha=1;
  }
  function tick(t){
    frame=0;
    if(!visible||document.hidden||document.querySelector("dialog[open]")||document.documentElement.hasAttribute("data-atlas-launch")){last=0;return;}
    if(dirty || (playing&&!hover&&t-last>=48)){
      if(playing&&!hover&&last)yaw+=.000046*Math.min(80,t-last);
      draw();dirty=false;last=t;
    }
    if(playing&&!hover)frame=requestAnimationFrame(tick);
  }
  function invalidate(){dirty=true;if(!frame)frame=requestAnimationFrame(tick);}
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;unit=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*unit);canvas.height=Math.round(height*unit);
    ctx.setTransform(unit,0,0,unit,0,0);invalidate();
  }
  function toggle(value){
    playing=value;last=0;
    play.textContent=value?"Ⅱ":"▷";
    play.title=value?"暂停自转":"开启自转";
    play.setAttribute("aria-label",play.title);
    invalidate();
  }
  function hit(e) {
    const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    let best=17,node;
    for(const p of targets){
      if(p.box){ if(Math.abs(p.x-x)<p.box&&Math.abs(p.y-y)<13)return p.node;continue; }
      const d=Math.hypot(p.x-x,p.y-y);
      if(d<best){best=d;node=p.node;}
    }
    return node;
  }
  function magnify(k){zoom=clamp(zoom*k,.67,3.6);hover=null;invalidate();}
  function spread(){const [a,b]=[...pointers.values()];return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));}
  listen(canvas,"pointerdown",e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    origin=[e.clientX,e.clientY];moved=pointers.size>1;hover=null;
    if(moved)distance=spread();
  });
  listen(canvas,"pointermove",e=>{
    const p=pointers.get(e.pointerId);
    if(!p){
      if(e.pointerType==="mouse"){
        const next=hit(e);
        if(hover!==next){hover=next;canvas.style.cursor=hover?"pointer":"grab";invalidate();}
      }
      return;
    }
    if(Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>5)moved=true;
    if(!moved)return;
    if(playing)toggle(false);
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;
    if(pointers.size>1){const next=spread();magnify(next/distance);distance=next;}
    else {yaw+=dx*.008;tilt=clamp(tilt+dy*.007,-1.5,1.5);invalidate();}
  });
  listen(canvas,"pointerup",e=>{
    if(!pointers.delete(e.pointerId))return;
    if(!moved){const n=hit(e);if(n)onSelect(n);}
  });
  listen(canvas,"pointercancel",e=>pointers.delete(e.pointerId));
  listen(canvas,"pointerleave",()=>{hover=null;invalidate();});
  if(!preview)listen(canvas,"wheel",e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001));},{passive:false});
  listen(host,"click",e=>{
    switch(e.target.closest("[data-camera]")?.dataset.camera){
      case "play":toggle(!playing);break;
      case "in":magnify(1.3);break;
      case "out":magnify(1/1.3);break;
      case "reset":zoom=1;yaw=0;tilt=.86;invalidate();break;
    }
  });
  const sizeObserver=new ResizeObserver(resize);
  sizeObserver.observe(canvas);
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;invalidate();});
  visibility.observe(canvas);
  const mutation=new MutationObserver(invalidate);
  for(const element of [document.documentElement,...document.querySelectorAll("dialog")])
    mutation.observe(element,{attributes:true,attributeFilter:["open","data-atlas-launch"]});
  listen(document,"visibilitychange",invalidate);
  listen(window,"pageshow",()=>{seen=visits();invalidate();});
  listen(reduce,"change",()=>toggle(!reduce.matches));
  toggle(playing);
  return {
    select(n){selection=n;hover=null;seen=visits();if(zoom>1.1)zoom=2.5;else zoom=1;invalidate();},
    destroy(){events.abort();visibility.disconnect();sizeObserver.disconnect();mutation.disconnect();cancelAnimationFrame(frame);}
  };
}
