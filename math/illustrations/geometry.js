import { C, TAU, DASH, plate, plot, space, polar, sample, fmt, mix, add, scale, cubeFaces } from "./drawing.js?v=1";

function squareOn(g, a, b, color, label) {
  const side = [b[0] - a[0], b[1] - a[1]];
  const normal = [-side[1], side[0]];
  g.shape([a,b,add(b,normal),add(a,normal)], color + "35", color);
  if (Math.hypot(...side) >= 30) g.label(label, add(a, scale(add(side,normal),.5)), color);
}

const paraboloid = (x, y) => .28 * (x * x + y * y);
const helix = t => [Math.cos(t), Math.sin(t), .24 * (t - Math.PI)];

function drawConeCut(g, k, camera) {
  const cut = .68, cap = 1.95;
  const s = space(g, camera, { unit: 51, center: [320,133] });
  s.axes({ length: 1.52 });
  for (const sign of [1,-1]) {
    s.mesh((t,r) => [r*Math.cos(t),r*Math.sin(t),sign*r], [0,TAU], [0,cap], 30, 8, "#22645137", "#73af9866");
  }
  const lo = k ? Math.max(-1.7, (-cap - cut) / k) : -1.7;
  const hi = k ? Math.min(1.7, (cap - cut) / k) : 1.7;
  s.mesh((x,y) => [x,y,cut+k*x], [lo,hi], [-1.56,1.56], 9, 7, "#82624b54", "#dba77172");
  for (const sign of [1,-1]) {
    let part = [];
    for (const t of sample(0,TAU,480,i => i)) {
      const r = cut / (sign - k * Math.cos(t));
      if (r > 0 && r <= cap) part.push([r*Math.cos(t),r*Math.sin(t),sign*r]);
      else {
        s.path(part,C.sun,3.3);
        part = [];
      }
    }
    s.path(part,C.sun,3.3);
  }
}

export const illustrations = {
  geometry: {
    distance: plate("在三条边上搭正方形", "纵向移动点 C，比较两条直角边上的面积之和与斜边上的面积。", "竖直距离", [1,4.2,3.4,.05], (g, height) => {
      const a = [261,188], b = [327,188], c = [327,188 - height * 22];
      squareOn(g,a,b,C.mint,"3²");
      squareOn(g,b,c,C.sky,"h²");
      squareOn(g,c,a,C.sun,"d²");
      g.shape([a,b,c],C.ground,C.text,2);
      g.path([[314,188],[314,175],[327,175]],C.text,1.4);
      g.label("A",add(a,[-18,13]),C.muted);
      g.label("B",add(b,[15,16]),C.muted);
      g.label("C",add(c,[15,-10]),C.sun);
      g.dot(c,C.sun,4.5);
      return "水平距离 3，竖直距离 " + fmt(height) + "。两块面积相加等于斜边平方 " + fmt(9 + height*height) + "。";
    }),
    circle: plate("圆上的高度在曲线上重复", "拖动角度。两个金点一直保持同一高度，这个高度就是 sin θ。", "角度 θ（度）", [0,360,45], (g, degrees) => {
      const angle = degrees * TAU / 360;
      const center = [139,123], radius = 87;
      g.path([[32,123],[250,123]],C.dim);
      g.path([[139,24],[139,222]],C.dim);
      g.circle(center,radius,null,C.mint,2);
      const p = plot(g,[0,TAU,-1,1], {
        box: [272,36,321,174], xticks: [[0,"0"],[Math.PI,"π"],[TAU,"2π"]], xlabel:"θ", ylabel:"",
      });
      p.fn(Math.sin,C.sky);
      const a = polar(...center,radius,angle), b = p.point([angle,Math.sin(angle)]);
      g.arrow(center,a,C.sun,2.8);
      g.path([a,b],C.sun,1.4,DASH);
      g.dot(a,C.sun,5);
      g.dot(b,C.sun,5);
      return "θ = " + degrees + "°。点的横坐标为 cos θ = " + fmt(Math.cos(angle),3) +
        "，纵坐标为 sin θ = " + fmt(Math.sin(angle),3) + "。";
    }),
    conics: plate("用一张平面切开双锥", "金线是平面和双锥相交的位置。锥体只画到有限高度，开口曲线可以继续延伸。", "切面斜率", [0,2,0.6,.05], (g,k,camera) => {
      drawConeCut(g,k,camera);
      const name = k === 0 ? "圆" : k < 1 ? "椭圆" : k === 1 ? "抛物线" : "双曲线";
      return "截面为" + name + "。斜率为 1 时，切面平行于一条锥面母线。";
    }, true),
    isometries: plate("旋转保持距离，缩放改变长度", "虚线三角形是原图。彩色图先旋转、平移，再按滑块给定的比例缩放。", "缩放比例 k", [.55,1.7,1,.05], (g,k) => {
      const triangle = [[-55,39],[48,39],[-25,-66]];
      const original = triangle.map(p => add([181,136],p));
      const rot = 0.37;
      const moved = triangle.map(([x,y]) => [429 + k*(x*Math.cos(rot) - y*Math.sin(rot)), 136 + k*(x*Math.sin(rot) + y*Math.cos(rot))]);
      g.path([...original,original[0]],C.dim,2.3,DASH);
      g.shape(moved,"#4879644b",C.mint,2.7);
      for (const [i,p] of moved.entries()) {
        g.dot(p,paletteForCorners[i],5);
        g.dot(original[i],paletteForCorners[i],4);
      }
      g.arrow([270,136],[334,136],C.sun,2);
      return "长度都乘以 " + fmt(k) + "，面积乘以 " + fmt(k*k,3) + "，夹角保持相同。" + (k === 1 ? " 此时是等距变换。" : "");
    }),
  },

  topology: {
    open: plate("在开集里找一个小邻域", "外侧虚线是开圆盘边界。金点在圆盘内时，蓝绿色小圆盘可以完整放在里面。", "离圆心的距离", [0,1.2,.54,.01], (g,d) => {
      const center = [320,130], r = 95;
      const p = polar(...center,r*d,.36);
      g.circle(center,r,"#28655152",C.mint,2,DASH);
      g.dot(center,C.dim,4);
      g.path([center,p],C.dim,1.25,DASH);
      if (d < 1) {
        const neighborhood = .7 * (1-d);
        g.circle(p,r*neighborhood,"#a1c9fa3c",C.sky,2);
        g.dot(p,C.sun,5.3);
        return "金点距圆心 " + fmt(d) + "。以它为中心、半径 " + fmt(neighborhood,3) + " 的小圆盘仍在开集内。";
      }
      g.dot(p,C.pink,6);
      return d === 1 ? "金点在边界。开圆盘只包含离圆心严格小于 1 的点。" : "金点已经在圆盘之外。";
    }),
    continuous: plate("圆连续地拉成椭圆", "变化时保留圆上各点的对应关系。横坐标乘以正数，反过来可以除以同一个数。", "横向拉伸倍数", [1,2.4,1.6,.02], (g,a) => {
      const center = [320,130], r=88;
      const outline = sample(0,TAU,120,t => [center[0]+r*a*Math.cos(t),center[1]-r*Math.sin(t)]);
      g.path([[72,130],[568,130]],C.grid);
      g.path([[320,27],[320,233]],C.grid);
      g.circle(center,r,null,C.dim,2,DASH);
      g.shape(outline,"#3b765745",C.mint,2.6);
      [Math.PI/6,Math.PI*2/3,Math.PI*4/3].forEach((t,i) => {
        const before = polar(...center,r,t);
        const after = [center[0]+a*(before[0]-center[0]),before[1]];
        const color = paletteForCorners[i];
        g.path([before,after],color,1.5,DASH);
        g.circle(before,4,C.ground,color);
        g.dot(after,color,6);
      });
      return "变换为 (x, y) → (" + fmt(a) + "x, y)。连续的逆变换把椭圆送回圆。";
    }),
    compact: plate("有限个开区间会漏掉左端附近", "这些开区间随 n 增大逐渐盖满 (0, 1)。画面列出部分区间，最下方是已经选取的并集。", "选到第 N 项", [2,20,6], (g,n) => {
      const x = value => mix(83,555,value);
      g.path([[x(0),37],[x(1),37]],C.dim,1.4);
      for (const i of [0,1]) g.label(i,[x(i),25],C.muted);
      const marks = [...new Set([2,Math.min(3,n),Math.min(4,n),n])];
      for (const [i,step] of marks.entries()) {
        const y=67+i*32;
        const color=step===n ? C.sun : C.mint;
        g.path([[x(1/step),y],[x(1),y]],color,4.5);
        g.circle([x(1/step),y],5,C.ground,color);
        g.circle([x(1),y],5,C.ground,color);
        g.label("n = " + step,[575,y],color,"left",14);
      }
      g.path([[x(0),222],[x(1),222]],C.dim,2);
      g.path([[x(1/n),222],[x(1),222]],C.sun,5);
      g.circle([x(1/n),222],5,C.ground,C.sun);
      g.circle([x(1),222],5,C.ground,C.sun);
      g.dot([x(1/(2*n)),222],C.pink,6);
      return "选到 N = " + n + " 时，并集是 (1/" + n + ", 1)。红点 1/" + (2*n) + " 仍未覆盖。";
    }),
    euler: plate("给立方体的面加上对角线", "转动模型观察细分。每加一条对角线，就多一条边、多一个面。", "已细分的面", [0,6,3], (g,k,camera) => {
      const s=space(g,camera,{unit:67,center:[320,128]});
      const faces=cubeFaces(.96);
      s.faces(faces,"#30725a4b","#83c3a5");
      faces.slice(0,k).forEach(face => s.path([face[0],face[2]],C.sun,2.7));
      const vertices = new Map(faces.flat().map(p => [p.join(","),p]));
      for (const p of vertices.values()) s.dot(p,C.mint,3.5);
      return "V = 8，E = " + (12+k) + "，F = " + (6+k) + "。V − E + F 始终等于 2。";
    }, true),
  },

  manifolds: {
    curves: plate("沿螺旋线走，切向量也在转", "金色箭头跟随曲线上的点，表示当前位置的切向。蓝绿色部分是已经走过的路径。", "参数 t", [0,6.28,2.2,.02], (g,t,camera) => {
      const s=space(g,camera,{unit:79,center:[320,140]});
      s.axes({ length:1.5, floor:-.78 });
      s.path(sample(0,TAU,150,helix),C.dim,2.2);
      s.path(sample(0,t,90,helix),C.mint,3.5);
      const p=helix(t), tangent=[-Math.sin(t),Math.cos(t),.24];
      s.arrow(p,add(p,scale(tangent,.69)),C.sun,3);
      s.dot(p,C.sun,5.7);
      return "经过 t = " + fmt(t) + "，螺旋的速率固定为 √(1 + 0.24²)，已走弧长约 " + fmt(t * Math.hypot(1,.24),3) + "。";
    }, true),
    charts: plate("坐标图上的切平面", "蓝色小片贴着曲面移动。它经过当前点，两条边的方向对应两个坐标方向上的切向量。", "点的横坐标", [-1,1,.42,.02], (g,x,camera) => {
      const s=space(g,camera,{unit:65});
      const y=.32, p=[x,y,paraboloid(x,y)];
      s.axes({ length:1.65 });
      s.mesh((u,v) => [u,v,paraboloid(u,v)],[-1.45,1.45],[-1.45,1.45],14,14);
      const tangent = (u,v) => [x+u,y+v,p[2]+.56*x*u+.56*y*v];
      s.mesh(tangent,[-.55,.55],[-.55,.55],4,4,"#5379a989","#acccff92");
      s.arrow(p,tangent(.65,0),C.sun,2.7);
      s.arrow(p,tangent(0,.65),C.sky,2.7);
      s.dot(p,C.sun,5.4);
      return "曲面 z = 0.28(x² + y²)。在 (" + fmt(x) + ", 0.32) 处，切平面给出一阶近似。";
    }, true),
    torus: plate("两组周期方向织成环面", "金线绕中心轴一周，蓝线绕管截面一周。沿任一方向转满 360°，都会回到出发点。", "管半径 r", [.18,.8,.46,.01], (g,r,camera) => {
      const R=1.35;
      const at=(u,v) => [(R+r*Math.cos(v))*Math.cos(u),(R+r*Math.cos(v))*Math.sin(u),r*Math.sin(v)];
      const s=space(g,camera,{unit:73,center:[320,132]});
      s.mesh(at,[0,TAU],[0,TAU],46,20,"#28675293","#71b99b7e");
      s.path(sample(0,TAU,120,u => at(u,.78)),C.sun,2.8);
      s.path(sample(0,TAU,72,v => at(-.75,v)),C.sky,2.8);
      s.dot(at(-.75,.78),C.text,4.8);
      return "主半径 R = 1.35，管半径 r = " + fmt(r) + "，中央孔的半径 R − r = " + fmt(R-r) + "。";
    }, true),
    curvature: plate("把平面纸片卷成圆柱面", "两条彩色线都沿纸片网格走。卷起来会改变空间中的形状，网格线之间的内在长度不变。", "弯曲程度", [0,1.6,.96,.02], (g,k,camera) => {
      const s=space(g,camera,{unit:70,center:[320,153]});
      const sheet=(u,v) => k ? [Math.sin(k*u)/k,v,(1-Math.cos(k*u))/k] : [u,v,0];
      s.mesh(sheet,[-1.6,1.6],[-1.17,1.17],24,10,"#39735dad","#8ac4a98a");
      s.path(sample(-1.6,1.6,100,u => sheet(u,-.46)),C.sun,3);
      s.path(sample(-1.17,1.17,36,v => sheet(.42,v)),C.sky,2.6);
      return "横截线在空间中的曲率为 " + fmt(k) + "，它沿纸片的弧长仍是 3.2。平面和圆柱面的高斯曲率都是 0。";
    }, true),
  },
};

const paletteForCorners = [C.sun,C.sky,C.lilac];
