import { C, TAU, DASH, plate, plot, space, polar, sample, fmt, mix, add, scale } from "./drawing.js?v=1";

function rectangle(p, a, b, height, color, outline) {
  p.shape([[a,0],[b,0],[b,height],[a,height]],color,outline);
}

const parabola = x => x*x;
const quadratic = (x,y) => .26*x*x + .4*y*y;
const complexSquare = ([x,y]) => [x*x-y*y,2*x*y];

export const illustrations = {
  calculus: {
    limits: plate("靠近空心点，极限仍然存在", "曲线按 f(x) = x² 画出。空心点的极限高度是 1，金色实点单独定义 f(1) = 2。", "逼近进度", [0,1,.55,.01], (g,t) => {
      const h = mix(.63,.018,t);
      const p = plot(g,[0,1.84,0,3.25],{ xticks:[0,.5,1,1.5], yticks:[1,2,3] });
      const lo = parabola(1-h), hi = parabola(1+h);
      p.shape([[0,lo],[1.84,lo],[1.84,hi],[0,hi]],"#8ee1b421");
      p.h(1,C.dim,DASH);
      p.v(1,C.dim,DASH);
      p.fn(parabola,C.mint);
      for (const x of [1-h,1+h]) {
        p.path([[x,0],[x,parabola(x)]],C.sky,1.4,DASH);
        p.dot(x,parabola(x),C.sky,5.7);
      }
      p.ring(1,1,5,C.ground,C.mint);
      p.dot(1,2,C.sun,6.4);
      return "左右取 x = 1 ± " + fmt(h,3) + "，函数值分别为 " + fmt(lo,3) + " 和 " + fmt(hi,3) + "。它们都靠近 1。";
    }),
    derivative: plate("割线向切线靠拢", "固定左端点，移动右端点。蓝色虚线是真正的切线，金线是当前割线。", "逼近进度", [0,1,.48,.01], (g,t) => {
      const a=.82, h = (1-t)*1.18;
      const p=plot(g,[0,2.15,-.45,4.4],{ xticks:[0,.5,1,1.5,2], yticks:[1,2,3,4] });
      const slope=2*a+h;
      p.fn(parabola,C.mint);
      p.fn(x => a*a+2*a*(x-a),C.sky,0,2.15,2,DASH);
      if (h > 0) {
        p.fn(x => a*a+slope*(x-a),C.sun,0,2.15,2.5);
        p.dot(a+h,parabola(a+h),C.sun,6);
      }
      p.dot(a,a*a,C.sun,5);
      return h ? "h = " + fmt(h,3) + "，差商为 " + fmt(slope,3) + "。当 h 趋于 0，这个斜率趋于 1.64。" :
        "两点在极限中重合。曲线在 x = 0.82 处的切线斜率为 f′(0.82) = 1.64。";
    }),
    integral: plate("用越来越细的矩形逼近曲线下面积", "蓝绿色曲线给出 f(x) = 0.35 + 0.28x²。矩形使用各小区间的左端点高度。", "划分段数", [2,32,7], (g,n) => {
      const f = x => .35+.28*x*x;
      const p = plot(g,[0,2,0,1.6],{ xticks:[0,.5,1,1.5,2], yticks:[.5,1,1.5] });
      let sum=0;
      for (let i=0;i<n;i++) {
        const a=i*2/n, b=(i+1)*2/n;
        rectangle(p,a,b,f(a),i%2 ? "#326d57" : "#41694f",C.sun+"a8");
        sum+=f(a)*(b-a);
      }
      p.fn(f,C.mint);
      return n + " 个矩形面积合计 " + fmt(sum,4) + "，从 0 到 2 的精确积分约为 1.4467。";
    }),
    gradient: plate("转动方向，比较上坡的快慢", "蓝绿色网格是曲面，蓝色小片是切平面。金箭头改变方向，另一支绿箭头指向梯度方向。", "方向角（度）", [0,360,125], (g,degrees,camera) => {
      const x=.91,y=.53,z=quadratic(x,y);
      const anchor=[x,y,z], gradient=[.52*x,.8*y];
      const angle=degrees*TAU/360, u=[Math.cos(angle),Math.sin(angle)];
      const rate=gradient[0]*u[0]+gradient[1]*u[1];
      const tangent=(a,b) => [x+a,y+b,z+gradient[0]*a+gradient[1]*b];
      const s=space(g,camera,{ unit:64, center:[320,146] });
      s.axes({ length:1.65 });
      s.mesh((a,b) => [a,b,quadratic(a,b)],[-1.5,1.5],[-1.5,1.5],15,15);
      s.mesh(tangent,[-.7,.7],[-.7,.7],5,5,"#597da38e","#b0c9ef77");
      const best=scale(gradient,.65/Math.hypot(...gradient));
      s.arrow(anchor,tangent(...best),C.mint,3.2);
      s.arrow(anchor,tangent(...scale(u,.72)),C.sun,3.2);
      s.dot(anchor,C.sun,5);
      return "沿 " + degrees + "° 的方向导数为 " + fmt(rate,3) + "。所有单位方向中，最大值为 ‖∇f‖ ≈ " + fmt(Math.hypot(...gradient),3) + "。";
    },true),
  },

  real: {
    sequences: plate("级数的部分和逐步靠近 1", "每个点表示把前 n 项加在一起。虚线是几何级数的极限。", "加到第 n 项", [1,13,5], (g,n) => {
      const p=plot(g,[0,13.5,0,1.12],{ xticks:[0,3,6,9,12], yticks:[.5,1], xlabel:"n", ylabel:"Sₙ" });
      p.h(1,C.sky,DASH);
      const values=Array.from({length:n},(_,i)=>[i+1,1-2**(-i-1)]);
      p.path([[0,0],...values],C.mint,2.4);
      values.forEach(([i,y]) => {
        p.path([[i,0],[i,y]],C.mint+"72",1.5);
        p.dot(i,y,i===n ? C.sun : C.mint,i===n ? 6 : 4);
      });
      return "Sₙ = 1/2 + 1/4 + ⋯ + 1/2ⁿ = " + fmt(1-2**(-n),6) + "，距 1 还差 2 的 " + (-n) + " 次方。";
    }),
    uniform: plate("逐点变小，整段误差仍在", "图上每个固定的 x < 1 最终都会降到 0。金点却不断向 1 移动，让高度一直保持 1/2。", "指数 n", [1,50,7], (g,n) => {
      const p=plot(g,[0,1.04,0,1.05],{ xticks:[0,.25,.5,.75,1], yticks:[.5,1] });
      p.path([[0,0],[1,0]],C.dim,2,DASH);
      p.fn(x=>x**n,C.mint,0,1,3);
      const x=.5**(1/n);
      p.path([[x,0],[x,.5]],C.sun,1.7,DASH);
      p.dot(x,.5,C.sun,5.7);
      p.dot(1,1,C.sky,6);
      return "n = " + n + "。金点的横坐标约 " + fmt(x,4) + "。它的逐点极限值是 0，此时曲线值仍是 0.5。";
    }),
    measure: plate("分开的区间，测度可以相加", "每段彩色条的长度就是它的测度。底部把两段首尾拼起来，合计长度保持相同。", "第二段长度", [.08,.37,.24,.01], (g,b) => {
      const x = u => mix(67,573,u);
      const ranges=[[.09,.41,C.mint],[.56,.56+b,C.sun]];
      for (const [lo,hi,color] of ranges) {
        g.box(x(lo),70,x(hi)-x(lo),27,color+"78",color);
        g.label(fmt(hi-lo),[(x(lo)+x(hi))/2,54],color);
      }
      g.path([[x(0),120],[x(1),120]],C.dim);
      for (const i of [0,.25,.5,.75,1]) {
        g.path([[x(i),115],[x(i),127]],C.dim);
        g.label(i,[x(i),145],C.muted,"center",15);
      }
      g.box(x(0),192,x(.32)-x(0),30,"#8ee1b470",C.mint);
      g.box(x(.32),192,x(.32+b)-x(.32),30,"#ffdc6970",C.sun);
      g.label(fmt(.32+b),[x(.32+b)+33,207],C.text);
      return "两段始终不相交。并集长度 = 0.32 + " + fmt(b) + " = " + fmt(.32+b) + "。";
    }),
    lebesgue: plate("按函数高度分层，得到简单函数", "每一段把 f(x) 向下取到最近的高度刻度。刻度越密，台阶越贴近 f(x) = x²。", "高度分层数", [3,24,6], (g,n) => {
      const p=plot(g,[0,1,0,1.04],{ xticks:[0,.25,.5,.75,1], yticks:[.25,.5,.75,1] });
      let sum=0;
      for (let k=0;k<n;k++) {
        const a=Math.sqrt(k/n), b=Math.sqrt((k+1)/n), h=k/n;
        if (k>0) rectangle(p,a,b,h,k%2 ? "#326953" : "#4e754e",C.sun+"84");
        sum+=h*(b-a);
      }
      p.fn(parabola,C.mint,0,1,2.8);
      return "简单函数的积分约 " + fmt(sum,4) + "。当层数增加并逐渐细化，误差由每层的高度 1/" + n + " 控制。";
    }),
  },

  complex: {
    euler: plate("两个旋转在复平面上相加", "从初始角 π/4 出发，再旋转滑块给定的角度。金点始终在单位圆上。", "附加角（度）", [0,360,69], (g,d) => {
      const start=Math.PI/4, theta=start+d*TAU/360;
      const center=[320,130],r=94;
      g.path([[176,130],[465,130]],C.dim);
      g.path([[320,18],[320,242]],C.dim);
      g.circle(center,r,null,C.mint,2);
      g.path(sample(start,theta,72,a=>polar(...center,58,a)),C.sun,2.8);
      g.arrow(center,polar(...center,r,start),C.sky,2.2);
      const p=polar(...center,r,theta);
      g.arrow(center,p,C.sun,3);
      g.dot(p,C.sun,5.1);
      g.label("Re",[484,130],C.muted);
      g.label("Im",[345,26],C.muted);
      return "45° + " + d + "° = " + (45+d) + "°。金点为 " + fmt(Math.cos(theta),3) + (Math.sin(theta)<0 ? " − " : " + ") + fmt(Math.abs(Math.sin(theta)),3) + "i。";
    }),
    holomorphic: plate("网格经过 z ↦ z² 怎样弯曲", "追踪实轴上的移动点。非零点处，经过变换的两条坐标线仍以直角相交。", "点的实部", [.16,1.06,.72,.01], (g,x0) => {
      const a=plot(g,[-.33,1.45,-.67,.67],{ box:[35,43,239,180], xlabel:"", ylabel:"" });
      const b=plot(g,[-.68,2.1,-1.045,1.045],{ box:[365,43,239,180], xlabel:"", ylabel:"" });
      g.label("z 平面",[155,24],C.muted);
      g.label("z² 平面",[483,24],C.muted);
      g.arrow([292,130],[344,130],C.sun,1.8);
      for (const y of [-.42,-.28,-.14,0,.14,.28,.42]) {
        const trace=sample(.08,1.2,52,x=>[x,y]);
        a.path(trace,C.dim,1.1);
        b.path(trace.map(complexSquare),C.dim,1.1);
      }
      for (const x of [.14,.32,.5,.68,.86,1.04,1.2]) {
        const trace=sample(-.44,.44,40,y=>[x,y]);
        a.path(trace,C.dim,1.1);
        b.path(trace.map(complexSquare),C.dim,1.1);
      }
      const horizontal=sample(Math.max(.03,x0-.24),x0+.24,42,x=>[x,0]);
      const vertical=sample(-.31,.31,42,y=>[x0,y]);
      for (const [trace,color] of [[horizontal,C.sun],[vertical,C.sky]]) {
        a.path(trace,color,2.7);
        b.path(trace.map(complexSquare),color,2.7);
      }
      a.dot(x0,0,C.text,4);
      b.dot(x0*x0,0,C.text,4);
      return "z₀ = " + fmt(x0) + "，z₀² = " + fmt(x0*x0,4) + "。非零导数 2z₀ 表示局部长度缩放。";
    }),
    integral: plate("沿单位圆积累 dz/z", "左图沿正方向绕圆，右图记录从起点到当前位置的积分虚部。", "走过的角（度）", [0,360,115], (g,d) => {
      const t=d*TAU/360,center=[145,132],r=82;
      g.path([[46,132],[245,132]],C.dim);
      g.path([[145,34],[145,231]],C.dim);
      g.circle(center,r,null,C.dim,2);
      g.path(sample(0,t,108,a=>polar(...center,r,a)),C.mint,3.7);
      g.dot(polar(...center,r,t),C.sun,6.5);
      const p=plot(g,[0,TAU,0,TAU+.3],{
        box:[318,44,265,167],xticks:[[0,"0"],[Math.PI,"π"],[TAU,"2π"]],yticks:[[Math.PI,"π"],[TAU,"2π"]],xlabel:"θ",ylabel:"Im",
      });
      p.path([[0,0],[TAU,TAU]],C.dim,1.6,DASH);
      p.path([[0,0],[t,t]],C.mint,3.2);
      p.dot(t,t,C.sun,5.6);
      return "z = exp(iθ) 时，dz/z = i dθ。走过 " + d + "° 后累计约为 " + fmt(t,3) + "i。正向一周得到 2πi。";
    }),
    series: plate("复幂级数的部分和在平面上收拢", "固定 z 的模为 0.68、辐角为 π/6。每根线段加进下一个复幂，空心点标出总和。", "保留项数", [1,15,6], (g,n) => {
      const angle=Math.PI/6, a=.68*Math.cos(angle), b=.68*Math.sin(angle);
      const denominator=(1-a)**2+b*b;
      const total=[(1-a)/denominator,b/denominator];
      const points=[[0,0]];
      let real=1,imag=0;
      for (let i=0;i<n;i++) {
        points.push(add(points.at(-1),[real,imag]));
        [real,imag]=[real*a-imag*b,real*b+imag*a];
      }
      const p=plot(g,[0,2.16,0,1.7],{ xticks:[0,.5,1,1.5,2], yticks:[.5,1,1.5], xlabel:"Re", ylabel:"Im" });
      p.ring(...total,7,C.ground,C.sky);
      p.path(points,C.mint,2.7);
      points.slice(1).forEach(point=>p.dot(...point,C.mint,3.7));
      p.dot(...points.at(-1),C.sun,5.5);
      const error=Math.hypot(total[0]-points.at(-1)[0],total[1]-points.at(-1)[1]);
      return "前 " + n + " 项的和距 1/(1 − z) 约 " + fmt(error,4) + "。线段长度按 0.68 的比例缩短。";
    }),
  },
};
