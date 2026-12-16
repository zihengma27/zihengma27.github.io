import { C, DASH, TAU, cubeFaces, fmt, plate, sample, scale, space } from "./drawing.js?v=1";

const { cos, sin, PI, sqrt, exp, abs } = Math;
const ring = (r,a,z=0) => [r*cos(a),r*sin(a),z];
const curve = (s, f, color=C.sun, a=0, b=TAU, w=3) => s.path(sample(a,b,140,f),color,w);
const seq = n => Array.from({length:n},(_,i)=>i);
const solid = (title,hint,param,range,draw,unit=68) => plate(title,hint,param,range,(g,t,camera)=>{
  const ctx=g.ctx;
  const glow=ctx.createRadialGradient(320,162,10,320,162,285);
  glow.addColorStop(0,"#173955");
  glow.addColorStop(1,"#081526");
  ctx.fillStyle=glow; ctx.fillRect(-900,-900,2400,2400);
  const s=space(g,camera,{unit:unit*(camera.zoom||1),center:[320,165]});
  return draw(s,t);
},true);

function bead(s,p,color=C.sun,r=6){
  s.dot(p,color+"27",r*2.2);
  s.dot(p,color,r);
  s.dot(p,"#ffffff",r*.39);
}
function grid(s,h=-1.1){
  for(const i of seq(9)){
    const t=i*.4-1.6;
    s.path([[-1.6,t,h],[1.6,t,h]],"#41668972",1);
    s.path([[t,-1.6,h],[t,1.6,h]],"#41668972",1);
  }
}
function plane(s,f,n=21,r=1.45){
  s.mesh((x,y)=>[x,y,f(x,y)],[-r,r],[-r,r],n,n,"#207885ab","#77dbed89");
}
function lattice(s,nx,ny,nz,f){
  const spots=[];
  for(const i of seq(nx+1))for(const j of seq(ny+1))for(const k of seq(nz+1)){
    const p=[i-nx/2,j-ny/2,k-nz/2];
    for(const [axis,m] of [i,j,k].entries())if(m){
      const q=p.slice();q[axis]--;s.path([p,q],"#77b9e79e",1.7);
    }
    spots.push([p,i,j,k]);
  }
  for(const args of spots) f(...args);
}

export const solids={
  logic: solid("三盏灯，八种真值","把亮灯数当作条件。沿一条棱走，只改变一个命题的真假。金点满足条件，蓝点不满足。","至少亮几盏",[0,3,2],(s,k)=>{
    let count=0;
    lattice(s,1,1,1,(p,x,y,z)=>{
      const yes=x+y+z>=k;
      if(yes)count++;
      bead(s,p,yes?C.sun:C.sky,yes?9:5);
      s.label(""+x+y+z,p,C.text,[0,-22]);
    });
    return "八种输入中有 "+count+" 种成立。若三盏灯独立且各以一半概率亮起，概率为 "+count+"/8。";
  },136),

  sets: solid("两颗球相遇时，交集有多大？","两个半径为 1 的闭球互相靠近。金线圈出两个球面的交线，观察它怎样缩成一点。","球心距",[0,2.4,1.08,.02],(s,d)=>{
    for(const i of [-1,1]){
      s.mesh((a,b)=>[i*d/2+cos(a)*sin(b),sin(a)*sin(b),cos(b)],[0,TAU],[0,PI],24,14,i>0?"#7c68bd40":"#18a69d42",i>0?"#bdadff70":"#79ffe378");
      bead(s,[i*d/2,0,0],i>0?C.lilac:C.mint);
    }
    if(d>0&&d<2)curve(s,a=>[0,...ring(sqrt(1-d*d/4),a).slice(0,2)]);
    if(d===2)bead(s,[0,0,0]);
    return d===0?"两球完全重合。":d>2?"两球分离，交集为空。":d===2?"两球相切，交集只有一个点。":"交圆半径约 "+fmt(sqrt(1-d*d/4))+"，重叠体积约 "+fmt(PI*(4+d)*(2-d)**2/12)+"。";
  },64),

  systems: solid("乘一次 i，就转过一个直角","每层代表一次乘法。俯视螺旋，看四条方向怎样循环，底圈金点标出最终的复数。","乘法次数",[0,12,7],(s,n)=>{
    const at=t=>ring(1.18,t*PI/2,-1.36+t*.225);
    curve(s,a=>ring(1.18,a,-1.36),C.sky);
    curve(s,at,C.mint,0,n);
    for(const j of seq(n+1))bead(s,at(j),j===n?C.sun:C.mint,4.6);
    const q=ring(1.18,n*PI/2,-1.36);
    s.path([at(n),q],C.sun,2,DASH);
    s.arrow([0,0,-1.36],q,C.sun,3);
    bead(s,q);
    return "从 1 出发，乘 "+n+" 次 i 后得到 "+["1","i","−1","−i"][n%4]+"。每 4 步回到同一方向。";
  }),

  integers: solid("把 360 的约数排成立体点阵","沿三条棱分别乘 2、3、5。调节上限，看看哪些约数会先亮起。","约数上限",[1,360,36],(s,n)=>{
    let count=0,largest=1,pos;
    lattice(s,3,2,1,(p,i,j,k)=>{
      const d=2**i*3**j*5**k;
      if(d<=n){count++;if(d>=largest){largest=d;pos=p;}}
      bead(s,p,d<=n?C.mint:C.dim,d<=n?6:3);
    });
    bead(s,pos);s.label(""+largest,pos,C.sun,[0,-20]);
    return "360 = 2³ × 3² × 5，一共 4 × 3 × 2 = 24 个正约数。当前点亮 "+count+" 个。";
  }),

  linear: solid("立方体被压成一张纸","矩阵 diag(1,1,t) 只改变竖直方向。试着把 t 拖到零，再让它变为负数，观察金色箭头。","缩放 t",[-1.5,1.5,.72,.02],(s,t)=>{
    const map=([x,y,z])=>[x,y,z*t];
    for(const face of cubeFaces())s.path([...face,face[0]],"#6e92b1",1.2,DASH);
    s.faces(cubeFaces().map(f=>f.map(map)),t<0?"#b852835f":"#2698a558",t<0?C.pink:C.mint);
    for(const v of [[1,0,0],[0,1,0]])s.arrow([0,0,0],v,C.sky,3);
    s.arrow([0,0,0],[0,0,t],C.sun,4);
    bead(s,[0,0,t]);
    return "det A = "+fmt(t)+"，体积变为原来的 "+fmt(abs(t))+" 倍。"+(t===0?"秩降为 2，所有高度都投到同一个平面。":"秩为 3，"+(t>0?"定向保持不变。":"定向发生反转。"));
  }),

  structures: solid("立方体的对称，绕对角线转一转","保持两个对角顶点固定。试试 120° 和 240°，看彩色顶点怎样交换位置。","角度 °",[0,360,120],(s,k)=>{
    const t=k*PI/180;
    const rotate=p=>p.map((x,i)=>x*cos(t)+(p[(i+2)%3]-p[(i+1)%3])*sin(t)/sqrt(3)+(1-cos(t))*(p[0]+p[1]+p[2])/3);
    for(const face of cubeFaces())s.path([...face,face[0]],C.dim,1.2,DASH);
    s.faces(cubeFaces().map(f=>f.map(rotate)),"#27879745",C.mint);
    s.path([[-1.2,-1.2,-1.2],[1.2,1.2,1.2]],C.sun,2.2);
    [C.sky,C.sun,C.pink].forEach((color,i)=>bead(s,rotate([0,1,2].map(j=>i===j?-1:1)),color,8));
    return k%120?"这次旋转没有让立方体与原位置重合。":"外形重合！沿这条轴每转 120° 是一次循环置换，三次后回到原位。";
  }),

  geometry: solid("从圆锥里切出椭圆","平面 z = 1 + kx 穿过圆锥 z² = x² + y²。金线是交线。把倾斜度调到 0，看看它会变成什么。","斜率 k",[-.5,.5,.34,.01],(s,k)=>{
    s.mesh((u,v)=>ring(v,u,v-1.1),[0,TAU],[0,2.1],36,13,"#3278ad48","#81c7fe65");
    s.mesh((x,y)=>[x,y,k*x-.1],[-2.05,2.05],[-1.4,1.4],12,8,"#27ba995c","#7de0c776");
    curve(s,a=>{const r=1/(1-k*cos(a));return ring(r,a,r-1.1);});
    return k?"交线为椭圆，最远点的高度为 "+fmt(1/(1-abs(k)))+"，最近点为 "+fmt(1/(1+abs(k)))+"。":"截面平行于底面，得到半径为 1 的圆。";
  },56),

  topology: solid("把一条线拧成三叶结","拖动视角找到交叉处。调节绳结的起伏，观察上下穿越顺序。线始终没有穿过自己。","起伏",[.2,1,.68,.02],(s,h)=>{
    const f=t=>ring(1.43+.54*cos(3*t),2*t,h*sin(3*t));
    const line=sample(0,TAU,240,f);
    const pieces=line.slice(1).map((p,i)=>({p,q:line[i],i,depth:s.depth(p)})).sort((a,b)=>b.depth-a.depth);
    for(const {p,q,i} of pieces){
      s.path([p,q],"#09172a",10.8);
      s.path([p,q],[C.mint,C.sky,C.lilac][Math.floor(i/80)],10);
      s.path([p,q],"#ffffff61",2);
    }
    bead(s,f(0));
    return "绕中心 2 圈，上下起伏 3 次。连续改变高度保留了这个结的类型。";
  }),

  manifolds: solid("同一条纬线，两种弯曲","金圈是球面上的纬线。红色箭头指向纬圆的圆心，蓝色箭头指向球心。试着把纬度调成 0°。","纬度 °",[-65,65,38],(s,k)=>{
    const t=k*PI/180,c=cos(t),h=sin(t);
    s.mesh((a,b)=>ring(1.55*cos(b),a,1.55*sin(b)),[0,TAU],[-PI/2,PI/2],28,16,"#1d7b9d57","#6fb8ef75");
    curve(s,a=>ring(1.55*c,a,1.55*h));
    const p=ring(1.55*c,-.49,1.55*h);
    s.arrow(p,[0,0,0],C.sky,3);s.arrow(p,[0,0,1.55*h],C.pink,3);bead(s,p);
    return "球半径为 1.55，纬圆曲率为 "+fmt(1/(1.55*c),3)+"，测地曲率的大小为 "+fmt(abs(Math.tan(t))/1.55,3)+"。"+(k?"":"赤道是测地线。");
  },78),

  calculus: solid("马鞍上，往哪边走是上坡？","金线是曲面在所选方向的竖直截线，虚线是切线。试试 45° 和 135°，比较它们在同一个点的斜率。","方向角 °",[0,360,28],(s,k)=>{
    const t=k*PI/180, f=(x,y)=>(x*x-y*y)/2;
    plane(s,f,26);
    const at=u=>[.45+u*cos(t),.45+u*sin(t)];
    const slope=.45*(cos(t)-sin(t));
    curve(s,u=>[...at(u),f(...at(u))],C.sun,-1,1);
    s.path([[...at(-1),-slope],[...at(1),slope]],C.text,2,DASH);
    s.arrow([.45,.45,0],[...at(.86),.86*slope],C.pink,3);
    bead(s,[.45,.45,0]);
    return "z = (x² − y²)/2，在 (0.45, 0.45) 处的方向导数为 "+fmt(slope,3)+"。最陡的上坡在 315°。";
  },60),

  real: solid("叠起正弦波，为什么会冒出直角？","从前往后逐层加入奇次谐波。金线是最后一层。把项数拉大，看看跳跃点旁边的小峰怎样移动。","谐波数",[1,16,9],(s,n)=>{
    let peak=0;
    for(let j=1;j<=n;j++){
      const y=1.2-2.4*j/n;
      curve(s,x=>{
        let v=0;
        for(let k=1;k<=j;k++)v+=4/PI*sin((2*k-1)*x)/(2*k-1);
        if(j===n)peak=Math.max(peak,v);
        return [x*.54,y,v*.72];
      },j===n?C.sun:"#81dcf89e",-PI,PI,j===n?3:1.6);
    }
    return "保留前 "+n+" 项，采样峰值约 "+fmt(peak,3)+"，方波平台高度为 1。跳跃处的部分和始终为 0。";
  },61),

  complex: solid("绕原点一圈，为什么没有回到原处？","水平面记录复数，竖直方向记录连续跟踪的辐角。看金点怎样一层层爬上复对数的黎曼面。","圈数",[0,3,1.25,.01],(s,n)=>{
    const at=(u,r)=>ring(r,u,(u/TAU-1.5)*.93);
    s.mesh(at,[0,3*TAU],[.2,1.5],108,8,"#256bc384","#95defa85");
    curve(s,u=>at(u,1),C.sun,0,n*TAU);
    const p=at(n*TAU,1);
    s.path([p,[p[0],p[1],-1.6]],C.pink,2,DASH);bead(s,p);
    return "沿单位圆转 "+fmt(n)+" 圈，连续辐角变化 "+fmt(2*n)+"π。每多绕一圈，对数的值就多 2πi。";
  }),

  counting: solid("走到对角顶点，有多少条最短路径？","从粉色起点出发，三个方向各走两步。滑动切换路线，注意六步的顺序如何决定一条路径。","路线编号",[1,90,31],(s,k)=>{
    lattice(s,2,2,2,p=>s.dot(p,C.sky,3));
    let p=[-1,-1,-1];bead(s,p,C.pink);
    for(const d of routes[k-1]){
      const q=p.slice();q[d]++;
      s.arrow(p,q,C.sun,3.8);p=q;
    }
    bead(s,p);
    return routes[k-1].map(i=>"XYZ"[i]).join(" → ")+"。两步 X、两步 Y、两步 Z，共 6!/(2!³) = 90 条路线。";
  },74),

  graphs: solid("四维超立方体的影子","两层立方体的对应顶点一一相连。转动第四维，观察哪些棱在投影里交叉。交叉处未必是顶点。","四维旋转 °",[0,180,32],(s,k)=>{
    const t=k*PI/180;
    const vertices=seq(16).map(i=>{
      const [x,y,z,w]=seq(4).map(j=>i>>j&1?1:-1);
      const d=1/(1-(x*sin(t)+w*cos(t))*.31);
      return scale([x*cos(t)-w*sin(t),y,z],d);
    });
    vertices.forEach((p,i)=>{
      for(const m of [1,2,4,8])if(!(i&m))s.path([p,vertices[i+m]],m===8?C.sun:i<8?C.mint:C.lilac,2.3);
    });
    vertices.forEach((p,i)=>bead(s,p,i<8?C.mint:C.lilac,4));
    return "16 个顶点，每点的度都是 4。每条棱数了两遍，所以共有 16 × 4 ÷ 2 = 32 条棱。";
  },50),

  probability: solid("把相关系数捏成一座山","这是两个标准正态变量的联合正态密度。俯视峰底，观察椭圆在相关系数过零时怎样转向。","相关系数",[-.9,.9,.48,.02],(s,r)=>{
    const v=1-r*r;
    const density=(x,y)=>exp(-(x*x-2*r*x*y+y*y)/(2*v))/(TAU*sqrt(v));
    grid(s,-.8);
    plane(s,(x,y)=>density(2*x,2*y)*6-.8,34,1.6);
    for(const h of [.55,1,1.5,2])curve(s,a=>[h*cos(a)/2,h*(r*cos(a)+sqrt(v)*sin(a))/2,-.8],C.sun,0,TAU,1.4);
    bead(s,[0,0,6*density(0,0)-.8]);
    return "ρ = "+fmt(r)+"，峰值密度为 "+fmt(density(0,0),3)+"。概率密度曲面下的总体积始终是 1。";
  },65),

  statistics: solid("回归平面怎样穿过点云？","拖动平面的斜率 a。金色竖线表示真实观测值和预测值之间的残差。尝试让残差平方和最小。","斜率 a",[-.3,1.1,.25,.01],(s,a)=>{
    const f=(x,y)=>a*x-.36*y;
    plane(s,f,11,1.22);
    let sum=0;
    for(const i of seq(5))for(const j of seq(5)){
      const x=(i-2)*.55,y=(j-2)*.55,e=.19*cos((i-2)*2)*sin(j*2+1);
      const z=.64*x-.36*y+e;
      sum+=(z-f(x,y))**2;
      s.path([[x,y,z],[x,y,f(x,y)]],C.sun,2);
      s.dot([x,y,z],z>f(x,y)?C.pink:C.sky,4.5);
    }
    return "拟合平面 z = "+fmt(a)+"x − 0.36y。25 个点的残差平方和为 "+fmt(sum,3)+"。";
  },59),

  equations: solid("把一块热板放凉","正方形板的四边维持零温度。高度代表温度。试着播放，让小尺度的温差先消散。","时间 t",[0,1.5,.03,.01],(s,t)=>{
    const temp=(x,y)=>sin(x)*sin(y)*exp(-2*t)+.44*sin(3*x)*sin(2*y)*exp(-13*t);
    grid(s,-.72);
    plane(s,(x,y)=>temp(x+PI/2,y+PI/2)*1.65-.72,30,PI/2);
    curve(s,x=>[x,0,temp(x+PI/2,PI/2)*1.65-.72],C.sun,-PI/2,PI/2);
    return "热方程 uₜ = uₓₓ + uᵧᵧ。两种模式分别剩下初始振幅的 "+fmt(100*exp(-2*t),1)+"% 和 "+fmt(100*exp(-13*t),1)+"%。";
  },63),

  optimization: solid("为什么下坡会来回横跳？","沿着狭长的谷底找最低点。先试步长 0.25，再换成 0.5。观察每一步是否真的让函数值降低。","步长",[.05,.51,.43,.01],(s,h)=>{
    const f=(x,y)=>(x*x+4*y*y)/2;
    const at=(x,y)=>[x,y,.55*f(x,y)-1];
    s.mesh(at,[-1.6,1.6],[-1.15,1.15],24,20,"#207885ab","#77dbed89");
    let x=1.55,y=.7;
    const path=[at(x,y)];
    for(let i=0;i<10;i++){x*=1-h;y*=1-4*h;path.push(at(x,y));}
    s.path(path,C.sun,3);
    path.forEach(p=>s.dot(p,C.sun,3.5));bead(s,path[0],C.pink);bead(s,path[10]);
    return "f = (x² + 4y²)/2。走 10 步后 f ≈ "+fmt(f(x,y),5)+"。"+(h<.5?"沿 y 的误差每次乘以 "+fmt(1-4*h)+"。":h===.5?"y 每步反号，离底部一样远。":"y 方向的误差越来越大。");
  }),

  numerical: solid("用一排排小柱子估算体积","把单位正方形切成网格，用每格中点的函数值作为柱高。金线表示真实曲面 z = x² + y² 的边界。","每边分格",[1,15,6],(s,n)=>{
    const at=(x,y,z)=>[(x-.5)*2.6,(y-.5)*2.6,z*1.3-1];
    const faces=[];let sum=0;
    for(const i of seq(n))for(const j of seq(n)){
      const h=((i+.5)**2+(j+.5)**2)/n**2;
      sum+=h/n**2;
      for(const face of cubeFaces(.5))faces.push(face.map(([x,y,z])=>at((i+.5+x)/n,(j+.5+y)/n,h*(z+.5))));
    }
    s.faces(faces,"#195b72","#78d6edaa");
    for(const a of [0,1])for(const flip of [true,false])
      curve(s,x=>at(flip?a:x,flip?x:a,x*x+a*a),C.sun,0,1,2.5);
    return n*n+" 根柱子的体积和约为 "+fmt(sum,5)+"。真实值为 2/3，误差约 "+fmt(2/3-sum,5)+"。";
  },61)
};

const routes=[];
function walk(path){
  if(path.length===6){routes.push(path);return;}
  for(const i of [0,1,2])if(path.filter(v=>v===i).length<2)walk([...path,i]);
}
walk([]);
