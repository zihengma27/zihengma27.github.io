import { C, TAU, DASH, plate, plot, space, sample, fmt, mix, add, scale } from "./drawing.js?v=1";

const bowl = (x,y) => .39*x*x + .68*y*y;

export const illustrations = {
  equations: {
    initial: plate("初值把解曲线固定在一点", "每一小段都给出方程规定的斜率。金点是初值，蓝绿色解曲线处处沿局部方向前进。", "初始值 y(0)", [-1.3,2.5,1.18,.02], (g,y0) => {
      const a=.75;
      const p=plot(g,[0,4,-1.55,3.4],{ xticks:[0,1,2,3,4], yticks:[-1,0,1,2,3],xlabel:"t" });
      for (const t of sample(.16,3.89,16,x=>x)) {
        for (const y of sample(-1.38,3.22,10,x=>x)) {
          const slope=a*(t-y), h=.076/Math.max(1,Math.abs(slope)*.69);
          p.path([[t-h,y-h*slope],[t+h,y+h*slope]],C.dim,1.4);
        }
      }
      const f=t=>t-1/a+(y0+1/a)*Math.exp(-a*t);
      p.fn(f,C.mint,0,4,3.3);
      p.dot(0,y0,C.sun,7.7);
      return "方程 y′ = 0.75(t − y)。当 y(0) = " + fmt(y0) + " 时，沿斜率场到 t = 4，y(4) ≈ " + fmt(f(4),3) + "。";
    }),
    growth: plate("变化率越大，指数曲线越快分开", "各条轨迹都从 1 出发。蓝色虚线为不增长的基准，滑块控制与当前值成比例的增长率。", "比例系数 k", [-1,1,.56,.02], (g,k) => {
      const p=plot(g,[0,2,0,7.75],{ xticks:[0,.5,1,1.5,2], yticks:[1,3,5,7],xlabel:"t" });
      p.fn(t=>Math.exp(-.7*t),C.dim,0,2,1.2,DASH);
      p.fn(t=>Math.exp(.7*t),C.dim,0,2,1.2,DASH);
      p.h(1,C.sky,DASH);
      p.fn(t=>Math.exp(k*t),C.mint,0,2,3.5);
      p.dot(2,Math.exp(2*k),C.sun,7);
      return "k = " + fmt(k) + "，y(t) = exp(kt)。两单位时间后，初始值乘以 " + fmt(Math.exp(2*k),3) + "。";
    }),
    stability: plate("微小扰动会衰减，也会放大", "左侧的速度与偏差反向，右侧的速度与偏差同向。两边都从距平衡点 0.16 的位置出发。", "经过的时间", [0,2.7,1.25,.05], (g,t) => {
      const centers=[162,472];
      for (const [index,sign] of [-1,1].entries()) {
        const p=plot(g,[0,2.7,-2.55,2.55],{
          box:[centers[index]-123,46,246,167],xticks:[0,1,2],yticks:[0],xlabel:"t",ylabel:"",
        });
        g.label(sign<0 ? "y′ = −y" : "y′ = y",[centers[index],22],sign<0 ? C.mint : C.pink);
        p.h(0,C.sky,DASH);
        for (const offset of [-.16,.16]) {
          const f=u=>offset*Math.exp(sign*u);
          p.fn(f,C.dim,0,2.7,1.7,DASH);
          p.fn(f,sign<0 ? C.mint : C.pink,0,t,3);
          p.dot(t,f(t),C.sun,5);
        }
      }
      return "t = " + fmt(t) + " 时，左图偏离 0 约 " + fmt(.16*Math.exp(-t),3) + "，右图偏离 0 约 " + fmt(.16*Math.exp(t),3) + "。";
    }),
    pde: plate("热方程如何抹平温差", "横向沿杆取位置，纵深方向表示时间。金线是当前时刻的温度截面，两端始终保持 0。", "经过的时间 t", [0,2.4,.48,.02], (g,t,camera) => {
      const u=(x,time)=>Math.sin(Math.PI*x)*Math.exp(-.48*time)+.42*Math.sin(4*Math.PI*x)*Math.exp(-7.68*time);
      const at=(x,time)=>[(x-.5)*3.26,(time-1.2)*1.21,1.12*u(x,time)];
      const s=space(g,camera,{unit:66,center:[320,151]});
      s.axes({length:1.63,labels:["位置","时间","温度"]});
      s.mesh(at,[0,1],[0,2.4],30,20,"#307a647e","#79b89a61");
      s.path(sample(0,1,120,x=>at(x,0)),C.sky,1.55,DASH);
      s.path(sample(0,1,120,x=>at(x,t)),C.sun,3.55);
      s.dot(at(0,t),C.sun,4);
      s.dot(at(1,t),C.sun,4);
      return "t = " + fmt(t) + "。高频分量的振幅只剩初始的 " + fmt(Math.exp(-7.68*t)*100,1) + "%，比低频分量衰减得快。";
    },true),
  },

  optimization: {
    feasible: plate("端点决定最小值能否取到", "两个区间的目标函数都是 f(x) = x。蓝绿色圆点表示端点被允许，空心点表示端点被排除。", "向 0 靠近的进度", [0,1,.68,.01], (g,t) => {
      const x=u=>mix(114,558,u);
      const rows=[[83,"[0, 1]",true],[188,"(0, 1)",false]];
      rows.forEach(([y,name,closed])=>{
        g.path([[x(0),y],[x(1),y]],C.mint,4);
        for (const end of [0,1]) g.circle([x(end),y],6,closed ? C.mint : C.ground,C.mint,2);
        g.label(name,[x(0),y-28],C.text);
        const value=closed ? .92*(1-t) : .015+.905*(1-t);
        g.dot([x(value),y],C.sun,7);
      });
      return t===1 ? "闭区间能取到 0。开区间的点只能任意靠近 0，所以 0 是下确界。" :
        "上面和下面的点都能靠近 0。只有闭区间的可行域包含 x = 0。";
    }),
    convex: plate("凸函数的曲线位于弦线下方", "金点在弦上，蓝绿色点在 f(x) = x² 上。两点使用相同的横坐标。", "两端的权重 t", [0,1,.47,.01], (g,t) => {
      const a=-1.34,b=1.62,x=mix(a,b,t), f=z=>z*z;
      const chord=mix(f(a),f(b),t);
      const p=plot(g,[-1.9,1.9,0,3.3],{xticks:[-1,0,1],yticks:[1,2,3]});
      p.shape([[a,f(a)],[b,f(b)],...sample(b,a,100,u=>[u,f(u)])],"#ffdc6923");
      p.fn(f,C.mint);
      p.path([[a,f(a)],[b,f(b)]],C.sun,2.5);
      p.path([[x,f(x)],[x,chord]],C.sky,2,DASH);
      p.dot(x,f(x),C.mint,6);
      p.dot(x,chord,C.sun,6);
      return "函数值为 " + fmt(f(x),3) + "，线性插值为 " + fmt(chord,3) + "。凸性保证前者不超过后者。";
    }),
    gradient: plate("沿负梯度走下曲面", "每个金点是一轮迭代。路径投到底部平面后，可以看出两个坐标收缩得快慢不同。", "已迭代步数", [0,16,5], (g,n,camera) => {
      const s=space(g,camera,{unit:62,center:[320,157]});
      const rate=.23;
      const path=[];
      let x=1.28,y=-1.19;
      for (let i=0;i<=n;i++) {
        path.push([x,y,bowl(x,y)]);
        x*=1-rate*.78;
        y*=1-rate*1.36;
      }
      s.axes({length:1.72});
      s.mesh((a,b)=>[a,b,bowl(a,b)],[-1.39,1.39],[-1.36,1.36],16,16,"#2b67518b","#78b59962");
      s.path(path.map(([a,b])=>[a,b,0]),C.sky,1.8,DASH);
      s.path(path,C.sun,3.2);
      path.forEach((point,i)=>s.dot(point,C.sun,i===n ? 5.7 : 3.2));
      const [a,b,z]=path.at(-1);
      return "步长 η = 0.23。第 " + n + " 步位置约为 (" + fmt(a,3) + ", " + fmt(b,3) + ")，目标值为 " + fmt(z,4) + "。";
    },true),
    constraints: plate("在圆周约束上寻找最高点", "金点沿可行圆周移动，竖线连接该点与目标函数的值。底部两个箭头分别显示目标与约束梯度的方向。", "圆周角（度）", [0,360,97], (g,d,camera) => {
      const s=space(g,camera,{unit:68,center:[320,135]});
      const f=(x,y)=>.7*x+.42*y;
      const r=1.11, a=d*TAU/360;
      const pos=t=>[r*Math.cos(t),r*Math.sin(t),0];
      const above=t=>{const [x,y]=pos(t);return [x,y,f(x,y)];};
      s.axes({length:1.52});
      s.mesh((x,y)=>[x,y,f(x,y)],[-1.36,1.36],[-1.36,1.36],10,10,"#346a6070","#7aafa961");
      s.path(sample(0,TAU,112,pos),C.sky,1.9,DASH);
      s.path(sample(0,TAU,112,above),C.mint,2.4);
      const base=pos(a), point=above(a), limit=above(Math.atan2(.42,.7));
      s.path([base,point],C.sun,1.8,DASH);
      s.arrow(base,add(base,[.52*Math.cos(a),.52*Math.sin(a),0]),C.sky,2.7);
      s.arrow(base,add(base,[.5,.3,0]),C.sun,2.7);
      s.dot(point,C.sun,6);
      s.dot(limit,C.lilac,5);
      return "当前目标值 " + fmt(point[2],3) + "。紫点是最大值 " + fmt(limit[2],3) + "，此处两梯度同向。";
    },true),
  },

  numerical: {
    error: plate("相同的输入误差可以有不同的后果", "蓝色和金色点的横坐标总是相差 0.02。靠近 x = 1 时，曲线更陡，两个输出的差距更大。", "离 x = 1 的距离", [.08,.8,.21,.01], (g,d) => {
      const f=x=>1/(x-1);
      const a=1+d,b=a+.02,fa=f(a),fb=f(b);
      const p=plot(g,[1.05,2,0,14],{xticks:[1.1,1.35,1.6,1.85],yticks:[3,6,9,12]});
      p.fn(f,C.mint,1.05,2,2.9);
      p.path([[1.05,fa],[a,fa],[a,0]],C.sky,1.65,DASH);
      p.path([[1.05,fb],[b,fb],[b,0]],C.sun,1.65,DASH);
      p.dot(a,fa,C.sky,5.6);
      p.dot(b,fb,C.sun,5.6);
      return "f(x) = 1/(x − 1)。两输入相差 0.02，输出相差 " + fmt(fa-fb,4) + "，绝对误差约被放大 " + fmt((fa-fb)/.02,2) + " 倍。";
    }),
    roots: plate("二分法缩短区间，牛顿法沿切线前进", "蓝色区间一直夹住零点。金色点和虚线分别是牛顿法的当前近似与切线。", "迭代次数", [0,8,1], (g,n) => {
      const f=x=>x*x-2;
      let a=1,b=2,x=2.35;
      for (let i=0;i<n;i++) {
        const mid=(a+b)/2;
        if (f(mid)<0) a=mid;
        else b=mid;
        x-=f(x)/(2*x);
      }
      const p=plot(g,[.83,2.45,-1.55,4.15],{xticks:[1,1.4,1.8,2.2],yticks:[-1,1,3]});
      p.shape([[a,-1.55],[b,-1.55],[b,4.15],[a,4.15]],"#87bffa46");
      p.fn(f,C.mint);
      p.fn(u=>f(x)+2*x*(u-x),C.sun,.83,2.45,1.7,DASH);
      p.dot(x,f(x),C.sun,6);
      p.dot(Math.SQRT2,0,C.sky,4.5);
      return "二分区间 [" + fmt(a,6) + ", " + fmt(b,6) + "]。牛顿近似约为 " + fmt(x,8) + "。目标根是 √2。";
    }),
    interpolation: plate("把插值折线下面分成梯形", "金色折线经过所有采样节点。梯形面积的和是对原曲线积分的一个近似。", "等分区间数", [2,20,5], (g,n) => {
      const f=x=>.5+.35*Math.sin(Math.PI*x/2);
      const values=sample(0,2,n,x=>[x,f(x)]);
      const p=plot(g,[0,2,0,1.03],{xticks:[0,.5,1,1.5,2],yticks:[.25,.5,.75,1]});
      let sum=0;
      for (let i=0;i<n;i++) {
        const [[a,fa],[b,fb]]=values.slice(i,i+2);
        p.shape([[a,0],[b,0],[b,fb],[a,fa]],i%2 ? "#467a61" : "#3a674f","#d8b75899");
        sum+=(b-a)*(fa+fb)/2;
      }
      p.fn(f,C.mint,0,2,2.5);
      p.path(values,C.sun,2);
      values.forEach(([x,y])=>p.dot(x,y,C.sun,3.4));
      return n + " 个梯形给出 " + fmt(sum,4) + "。原曲线在 [0, 2] 上的积分约为 " + fmt(1+1.4/Math.PI,4) + "。";
    }),
    steps: plate("沿切线迈步，拼出一条数值解", "蓝绿色曲线是精确解。金色折线每次只使用起点的斜率，步长决定它能跟得多近。", "时间步数", [3,28,6], (g,n) => {
      const dt=3/n, f=t=>Math.exp(-t);
      const p=plot(g,[0,3,0,1.07],{xticks:[0,1,2,3],yticks:[.25,.5,.75,1],xlabel:"t"});
      const path=sample(0,n,n,i=>[i*dt,(1-dt)**i]);
      p.fn(f,C.mint);
      p.path(path,C.sun,2.5);
      path.forEach(([t,y])=>p.dot(t,y,C.sun,3.8));
      const last=path.at(-1)[1];
      return "y′ = −y，y(0) = 1。步长 h = " + fmt(dt,3) + " 时，t = 3 的绝对误差约为 " + fmt(Math.abs(last-f(3)),5) + "。";
    }),
  },
};
