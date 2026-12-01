import { C, DASH, plate, plot, fmt, sample, mix } from "./drawing.js?v=1";

function bar(p,left,right,height,fill,stroke) {
  p.shape([[left,0],[right,0],[right,height],[left,height]],fill,stroke);
}

const coinFlips = (() => {
  let seed = 4031;
  return sample(1,50,49, () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed >>> 31;
  });
})();
const standardNormal = x => Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
const regressionPoints = [[.6,1.65],[1.25,2.43],[2,2.08],[2.75,3.44],[3.45,3.09],[4,4.42],[4.7,4.14]];
const summation = values => values.reduce((sum,x) => sum+x,0);

export const illustrations = {
  probability: {
    events: plate("两枚骰子的和有怎样的分布", "每格代表一个等可能的有序结果。金格的两颗骰子恰好相加得到所选的和。", "观察的点数和", [2,12,7], (g,n) => {
      let count=0;
      const start=99, top=48, cell=35;
      for (let i=1;i<=6;i++) {
        g.label(i,[start+(i-.5)*cell,top-15],C.muted,"center",16);
        g.label(i,[start-21,top+(i-.5)*cell],C.muted,"center",16);
        for (let j=1;j<=6;j++) {
          const hit=i+j===n;
          if (hit) count++;
          g.box(start+(j-1)*cell,top+(i-1)*cell,cell-3,cell-3,hit ? "#92703c" : "#26473b",hit ? C.sun : C.grid);
        }
      }
      const p=plot(g,[1.45,12.55,0,6.5],{
        box:[365,43,219,179],xticks:[2,7,12],yticks:[3,6],xlabel:"和",ylabel:"",
      });
      for (let value=2;value<=12;value++) {
        bar(p,value-.36,value+.36,6-Math.abs(value-7),value===n ? "#ffdc69" : "#59967e",null);
      }
      return "共有 " + count + " 格满足两枚骰子的和为 " + n + "，概率是 " + count + "/36。";
    }),
    conditional: plate("贝叶斯更新是把观察窗口缩小", "矩形全部面积为 1。金色部分是观察到 B 的区域，竖线把 A 与它的补集分开。", "先验 P(A)", [.05,.9,.25,.01], (g,p) => {
      const left=72, top=50, w=496, h=163, a=w*p;
      const q=.9*p+.1*(1-p);
      g.box(left,top,a,h,"#386957",C.mint);
      g.box(left+a,top,w-a,h,"#2b504c",C.sky);
      g.box(left,top,a,h*.9,"#d5ab53",C.sun);
      g.box(left+a,top,w-a,h*.1,"#927740",C.sun);
      g.path([[left+a,top-8],[left+a,top+h+7]],C.text,1.8);
      g.label("A",[left+a/2,31],C.mint);
      g.label("非 A",[left+a+(w-a)/2,31],C.sky);
      g.dot([left+10,238],C.sun,5);
      g.label("B",[left+24,238],C.sun,"left");
      return "P(B | A) = 0.9，P(B | 非 A) = 0.1。金色面积为 " + fmt(q,3) + "，其中 A 占 " + fmt(.9*p/q*100,1) + "%。";
    }),
    moments: plate("改变分布，均值与波动一起变化", "随机变量只取 0 和 1。金线是两根概率柱按质量平衡时的位置，也就是期望。", "P(X = 1)", [0,1,.29,.01], (g,q) => {
      const p=plot(g,[-.38,1.38,0,1.1],{xticks:[0,1],yticks:[.5,1],xlabel:"X",ylabel:"概率"});
      bar(p,-.17,.17,1-q,"#61aa8b",C.mint);
      bar(p,.83,1.17,q,"#678fb3",C.sky);
      p.v(q,C.sun,DASH);
      p.dot(q,0,C.sun,5);
      return "E[X] = " + fmt(q) + "。Var(X) = p(1 − p) = " + fmt(q*(1-q),4) + "，在 p = 0.5 时最大。";
    }),
    laws: plate("均值向 1/2 靠拢，标准化分布向钟形靠拢", "左边是一条可重现的投掷序列。右边把相同样本量下的二项分布标准化，蓝线是标准正态密度。", "独立投掷次数 n", [1,50,12], (g,n) => {
      const avg=plot(g,[0,50,0,1],{
        box:[53,44,245,167],xticks:[0,25,50],yticks:[.5,1],xlabel:"n",ylabel:"",
      });
      const density=plot(g,[-3.25,3.25,0,.55],{
        box:[366,44,228,167],xticks:[-3,0,3],yticks:[.25,.5],xlabel:"z",ylabel:"",
      });
      g.label("样本均值",[175,23],C.muted);
      g.label("标准化分布",[480,23],C.muted);
      avg.h(.5,C.sky,DASH);
      let heads=0;
      const means=coinFlips.slice(0,n).map((value,i)=>{
        heads+=value;
        return [i+1,heads/(i+1)];
      });
      avg.path(means,C.mint,2.4);
      avg.dot(...means.at(-1),C.sun,5);
      const width=2/Math.sqrt(n);
      let probability=2**(-n);
      for (let k=0;k<=n;k++) {
        const z=(k-n/2)*width;
        if (Math.abs(z)<3.75) bar(density,z-.44*width,z+.44*width,probability/width,"#7aa26a",C.mint+"a5");
        probability*= (n-k)/(k+1);
      }
      density.fn(standardNormal,C.sky);
      return "前 " + n + " 次中有 " + heads + " 次记为 1，均值为 " + fmt(heads/n,3) + "。右图的标准化以总体均值和标准差为基准。";
    }),
  },

  statistics: {
    sample: plate("移动一个观测值，比较均值和中位数", "蓝色标记是中位数，金色标记是均值。其余六个观测值都固定。", "最大观测值", [6,16,9,.25], (g,t) => {
      const values=[1,2,2.5,3,3.5,4,t], mean=summation(values)/values.length, median=3;
      const p=plot(g,[0,17,0,2],{
        box:[63,47,532,132],xticks:[0,4,8,12,16],xlabel:"",ylabel:"",
      });
      for (const [i,value] of values.entries()) p.dot(value,1.42,i===6 ? C.sun : C.mint,i===6 ? 7 : 4.2);
      g.label("中位数",[p.x(median),222],C.sky);
      g.label("均值",[p.x(mean)+46,243],C.sun);
      p.path([[median,0],[median,1.3]],C.sky,1.6,DASH);
      p.path([[mean,0],[mean,1.3]],C.sun,1.6,DASH);
      return "最大值移到 " + fmt(t) + " 时，均值为 " + fmt(mean,3) + "，中位数仍为 3。";
    }),
    estimate: plate("似然曲线在哪个参数处最高", "固定投掷次数与观测结果，再移动观测到的正面数。纵轴是相对似然，峰值归一化为 1。", "12 次中的正面数", [0,12,8], (g,k) => {
      const best=k/12;
      const likelihood=t=>t**k * (1-t)**(12-k);
      const highest=likelihood(best);
      const p=plot(g,[0,1,0,1.08],{xticks:[0,.25,.5,.75,1],yticks:[.5,1],xlabel:"θ",ylabel:"相对似然"});
      p.shape([[0,0],...sample(0,1,120,t=>[t,likelihood(t)/highest]),[1,0]],"#73b29232");
      p.fn(t=>likelihood(t)/highest,C.mint,0,1,3);
      p.v(best,C.sun,DASH);
      p.dot(best,1,C.sun,6);
      return "观察到 " + k + " 次正面时，似然在 θ = " + k + "/12 ≈ " + fmt(best,3) + " 处达到最大。";
    }),
    interval: plate("每次抽样都产生一个新的区间", "蓝绿色区间盖住真值 0，珊瑚色区间漏掉它。样本量变大时，标准误和区间长度按平方根比例下降。", "样本量 n", [4,100,16], (g,n) => {
      const normalized=[-.83,2.24,-.23,1.45,-1.06,.42,-2.32,.86,-.51,.14,1.7,-1.32];
      const x=value=>mix(73,568,(value+2.28)/4.56);
      const se=1/Math.sqrt(n), width=1.96*se;
      g.path([[x(0),20],[x(0),231]],C.sun,1.8,DASH);
      g.label("真值 0",[x(0),246],C.sun);
      normalized.forEach((z,i)=>{
        const mean=z*se,y=24+17.2*i;
        const color=Math.abs(z)<=1.96 ? C.mint : C.pink;
        g.path([[x(mean-width),y],[x(mean+width),y]],color,2.8);
        g.dot([x(mean),y],color,4);
      });
      return "总体标准差固定为 1。标准误约为 " + fmt(se,3) + "，每条区间的半宽约为 " + fmt(width,3) + "。";
    }),
    regression: plate("残差是点到拟合线的竖直差", "直线始终穿过样本中心。移动斜率比较残差平方和，蓝色虚线给出最小二乘的斜率。", "直线斜率", [0,1.35,.34,.01], (g,slope) => {
      const n=regressionPoints.length;
      const meanX=summation(regressionPoints.map(row=>row[0]))/n;
      const meanY=summation(regressionPoints.map(row=>row[1]))/n;
      const optimum=summation(regressionPoints.map(([x,y])=>(x-meanX)*(y-meanY))) /
        summation(regressionPoints.map(([x])=>(x-meanX)**2));
      const fitted=x=>meanY+slope*(x-meanX);
      const p=plot(g,[0,5.2,0,5.8],{xticks:[0,1,2,3,4,5],yticks:[1,3,5]});
      p.fn(x=>meanY+optimum*(x-meanX),C.sky,0,5.2,1.7,DASH);
      p.fn(fitted,C.mint,0,5.2,2.6);
      let error=0;
      for (const [x,y] of regressionPoints) {
        p.path([[x,y],[x,fitted(x)]],C.pink,1.9);
        p.dot(x,y,C.sun,5);
        error+=(y-fitted(x))**2;
      }
      return "当前斜率 " + fmt(slope) + "，残差平方和约 " + fmt(error,3) + "。最小二乘斜率约为 " + fmt(optimum,3) + "。";
    }),
  },
};
