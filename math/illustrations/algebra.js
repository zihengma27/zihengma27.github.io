import { C, TAU, DASH, palette, plate, space, polar, sample, fmt, mix, add, scale, mod, cubeFaces } from "./drawing.js?v=1";

const sides = [0, 1, 2, 3].map(i => polar(0, 0, 1, TAU * (i + 0.5) / 4));
const labeledNode = (g, p, label, color = C.mint) => {
  g.circle(p, 22, C.ground, color, 2);
  g.label(label, p, color);
};

export const illustrations = {
  integers: {
    divisibility: plate("把大长度拆成若干整段", "蓝绿段是除数的整倍数，金色是余数。下一行用上一步的余数继续分割。", "相除步骤", [1, 3, 1], (g, n) => {
      const steps = [[84, 30, 2, 24], [30, 24, 1, 6], [24, 6, 4, 0]];
      steps.forEach(([a, b, q, r], i) => {
        const y = 44 + 76 * i, active = i < n;
        g.label(a + " = " + q + " × " + b + " + " + r, [88, y - 14], active ? C.text : C.dim, "left");
        for (let j = 0; j < q; j++) {
          g.box(88 + b * j * 5.3, y, b * 5.3 - 3, 26, active ? "#3a6c58" : C.grid, active ? C.mint : C.dim);
        }
        if (r) g.box(88 + b * q * 5.3, y, r * 5.3 - 3, 26, active ? "#7a6030" : C.grid, active ? C.sun : C.dim);
        if (i === n - 1) g.dot([73, y + 13], C.sun, 4);
      });
      const [a,b,,r] = steps[n - 1];
      return r ? "gcd(" + a + ", " + b + ") = gcd(" + b + ", " + r + ")，余数缩短到 " + r + "。" : "余数变成 0。最后一个非零除数 6 是整个过程的最大公因数。";
    }),
    primes: plate("整数如何分成素因子", "每向下一层就把合数拆成两个因子。底部保留所有素数叶节点。", "展开层数", [0, 3, 2], (g, level) => {
      const nodes = [
        [84, 320, 32, -1, 0], [12, 200, 90, 0, 1], [7, 482, 90, 0, 1],
        [4, 135, 147, 1, 2], [3, 273, 147, 1, 2], [2, 79, 214, 3, 3], [2, 199, 214, 3, 3],
      ];
      nodes.forEach(([,x,y,parent,depth]) => {
        if (parent === -1 || depth > level) return;
        g.path([[nodes[parent][1],nodes[parent][2]],[x,y]], C.dim, 1.8);
      });
      nodes.forEach(([n,x,y,,depth]) => {
        if (depth <= level) labeledNode(g, [x,y], n, n === 84 || n === 12 || n === 4 ? C.mint : C.sun);
      });
      return ["从 84 开始。", "84 = 12 × 7，7 已是素数。", "12 = 4 × 3，留下素数 3 与 7。", "4 = 2 × 2。四个素数叶节点给出 84 = 2² × 3 × 7。"][level];
    }),
    modular: plate("同余是一圈又一圈", "时钟指针只记住走完一圈后剩下的格数。", "向前走的格数", [0, 36, 15], (g, n) => {
      const center = [320, 130], r = 91, remainder = n % 12;
      const at = i => polar(...center, r, Math.PI / 2 - TAU * i / 12);
      g.circle(center, r, null, C.dim, 2);
      for (let i = 0; i < 12; i++) {
        const p = at(i);
        g.circle(p, i === remainder ? 16 : 12, i === remainder ? C.sun : C.ground, i === remainder ? C.sun : C.grid, 2);
        g.label(i, p, i === remainder ? C.ground : C.muted);
      }
      const p = at(remainder);
      const end = [mix(center[0], p[0], .78), mix(center[1], p[1], .78)];
      g.arrow(center, end, C.sun, 3.2);
      g.dot(center, C.mint, 4);
      return n + " = " + Math.floor(n / 12) + " × 12 + " + remainder + "，所以最后停在余数 " + remainder + "。";
    }),
    inverse: plate("哪一根箭头能到达 1", "上排是 x，下排是 ax 模 8 的余数。能指向 1 的 x 就是乘法逆元。", "乘数 a", [1, 7, 3], (g, a) => {
      const xs = i => 68 + 72 * i;
      const inverse = Array.from({ length: 8 }, (_, x) => x).find(x => a * x % 8 === 1);
      g.label("x", [29, 60], C.muted);
      g.label("ax", [29, 202], C.muted);
      for (let i = 0; i < 8; i++) {
        const target = a * i % 8;
        g.arrow([xs(i), 81], [xs(target), 179], target === 1 ? C.sun : C.dim, target === 1 ? 3 : 1.25);
      }
      for (let i = 0; i < 8; i++) {
        g.circle([xs(i), 60], 17, C.ground, i === inverse ? C.sun : C.mint);
        g.label(i, [xs(i), 60], i === inverse ? C.sun : C.text);
        g.circle([xs(i), 202], 17, C.ground, i === 1 ? C.sun : C.sky);
        g.label(i, [xs(i), 202], i === 1 ? C.sun : C.text);
      }
      return inverse === undefined ? a + " 与 8 有公共因子 2，没有箭头到达余数 1。" : a + " × " + inverse + " ≡ 1 (mod 8)，所以逆元为 " + inverse + "。";
    }),
  },

  linear: {
    basis: plate("一个方向、一张平面、一个空间", "依次加入线性无关的向量。图中网格只取张成空间的一部分。", "基向量个数", [1, 3, 3], (g, n, camera) => {
      const s = space(g, camera, { unit: 67 });
      const vectors = [[1.42,0,0], [.46,1.2,0], [-.28,.3,1.37]];
      const [u, v, w] = vectors;
      const through = (a, b, c) => add(add(scale(u,a), scale(v,b)), scale(w,c));
      s.axes({ length: 1.7 });
      if (n === 1) s.path([scale(u,-1.3),scale(u,1.3)], C.sky, 3, DASH);
      if (n >= 2) {
        s.mesh((a,b) => through(a,b,0), [-1,1], [-1,1], 6, 6, "#31584585", "#60aa947c");
      }
      if (n === 3) {
        const cells = cubeFaces(.75).map(face => face.map(([a,b,c]) => through(a,b,c)));
        s.faces(cells, "#2a67533b", "#81bdad");
      }
      vectors.slice(0,n).forEach((vector, i) => {
        s.arrow([0,0,0], vector, palette[i], 3);
        s.label("b" + (i + 1), vector, palette[i]);
      });
      return n + " 个线性无关方向张成" + ["一条过原点的直线", "一个过原点的平面", "整个三维空间"][n - 1] + "。";
    }, true),
    maps: plate("空间沿 z 方向压扁", "橙线标出 z 轴，蓝绿面标出 xy 平面。把压缩量移到 1，观察最终哪些方向消失。", "压缩量", [0, 1, .65, .01], (g, t, camera) => {
      const s = space(g, camera, { unit: 72 });
      s.mesh((x,y) => [x,y,0], [-1.48,1.48], [-1.48,1.48], 8, 8, "#31584a5d");
      s.axes({ length: 1.61 });
      s.path([[0,0,-1.37],[0,0,1.37]], C.sun, 2.4, DASH);
      const before = cubeFaces(.94);
      before.forEach(face => s.path([...face, face[0]], C.dim, 1, DASH));
      s.faces(before.map(face => face.map(([x,y,z]) => [x,y,(1 - t) * z])), "#41816a41", C.mint);
      s.dot([.94,.94,.94 * (1 - t)], C.sky, 6);
      s.dot([.94,.94,-.94 * (1 - t)], C.pink, 4.2);
      return t === 1 ? "T(x, y, z) = (x, y, 0)，核是 z 轴，像是 xy 平面。" :
        "T(x, y, z) = (x, y, " + fmt(1 - t) + "z)。只要 z 的系数非零，核仍只有零向量。";
    }, true),
    inner: plate("向量的影子就是正交投影", "蓝色箭头长度为 1，沿 x 轴。金色虚线把旋转的向量垂直投到这条轴上。", "夹角 θ（度）", [0, 180, 52], (g, theta) => {
      const center = [320, 145], r = 90, angle = theta * TAU / 360;
      const p = polar(...center, r, angle);
      const q = [p[0], center[1]];
      g.path([[100, 145],[540,145]], C.dim, 1.2);
      g.circle(center, r, null, C.dim, 1.2, DASH);
      g.path(sample(0, angle, 36, a => polar(...center, 31, a)), C.sky, 1.7);
      g.arrow(center, [center[0]+r,center[1]], C.sky, 3);
      g.arrow(center, p, C.mint, 3);
      g.path([p,q], C.sun, 1.8, DASH);
      g.dot(q, C.sun, 6);
      g.label("投影", [q[0], 180], C.sun);
      return "两个向量都长 1。夹角为 " + theta + "°，内积和有向投影长度都是 cos θ = " + fmt(Math.cos(angle), 3) + "。";
    }),
    spectrum: plate("单位圆沿特征方向伸缩", "虚线圆是原始方向，实线显示施加变换后的形状。轴上的方向始终在原轴上。", "变换进度", [0, 1, .7, .01], (g, t) => {
      const center = [320,130], r = 86;
      const a = mix(1, 1.85, t), b = mix(1, .6, t);
      g.path([[122,130],[519,130]], C.dim);
      g.path([[320,19],[320,241]], C.dim);
      g.circle(center, r, null, C.dim, 1.3, DASH);
      g.path(sample(0,TAU,120,u => [center[0] + a*r*Math.cos(u), center[1] - b*r*Math.sin(u)]), C.mint, 3);
      g.arrow(center, [center[0]+a*r,130], C.sun, 2.8);
      g.arrow(center, [320,center[1]-b*r], C.sky, 2.8);
      const original = polar(...center,r,Math.PI/4);
      const transformed = [320 + a * (original[0]-320),130 + b * (original[1]-130)];
      g.path([original,transformed], C.lilac, 2, DASH);
      g.dot(transformed, C.lilac, 5);
      return "当前横轴方向伸缩 " + fmt(a) + " 倍，纵轴方向 " + fmt(b) + " 倍。斜向量通常也会改变方向。";
    }),
  },

  structures: {
    groups: plate("正方形的八种对称", "编号顶点随变换移动，外框始终重合。后四步把反射接在旋转之前。", "对称操作（0–7）", [0, 7, 1], (g, k) => {
      const center = [320,130], r = 118;
      const fixed = sides.map(p => add(center,scale(p,r)));
      g.shape(fixed, "#204739", C.dim, 3.3);
      g.path([[320,25],[320,235]], C.grid, 1, DASH);
      g.path([[214,130],[426,130]], C.grid, 1, DASH);
      const angle = Math.PI * (k % 4) / 2;
      const sign = k < 4 ? 1 : -1;
      sides.forEach(([x,y], i) => {
        const point = add(center, [r*(x*Math.cos(angle) + sign*y*Math.sin(angle)), r*(-x*Math.sin(angle) + sign*y*Math.cos(angle))]);
        labeledNode(g, point, "ABCD"[i], palette[i]);
      });
      return (sign === 1 ? "保持原方向" : "先作关于水平轴的反射") + "，再逆时针旋转 " + (k % 4 * 90) + "°。";
    }),
    rings: plate("分配律把乘积拆成四块", "矩形的两条边分别为 x + 2 和 x + 3。各块面积给出多项式的各项。", "长度 x", [.3, 3, 1.6, .05], (g, x) => {
      const u = 33;
      const w = x*u;
      const left = 320 - (w + 2*u)/2, top = 119 - (w + 3*u)/2;
      const pieces = [
        [left,top,w,w,"x²",C.mint], [left+w,top,2*u,w,"2x",C.sky],
        [left,top+w,w,3*u,"3x",C.sun], [left+w,top+w,2*u,3*u,"6",C.pink],
      ];
      pieces.forEach(([a,b,width,height,label,color]) => {
        g.box(a,b,width,height,color+"38",color);
        if (width > 32 && height > 26) g.label(label,[a+width/2,b+height/2],color);
      });
      g.label("x + 2", [320, top + w + 3*u + 20], C.muted);
      g.label("x + 3", [left + w + 2*u + 51, 119], C.muted);
      return "(x + 2)(x + 3) = x² + 2x + 3x + 6。x = " + fmt(x) + " 时总面积为 " + fmt((x + 2) * (x + 3)) + "。";
    }),
    morphisms: plate("从整数映到三个剩余类", "每个箭头通向其余数。落到 0 的一整类构成同态的核。", "追踪整数 n", [-4, 4, 0], (g, n) => {
      const xs = i => 67 + (i + 4) * 63;
      const targets = [174, 320, 466];
      for (let i = -4; i <= 4; i++) {
        const r = mod(i,3);
        g.arrow([xs(i), 72], [targets[r], 184], i === n ? C.sun : palette[r] + "65", i === n ? 3.5 : 1.25);
      }
      for (let i = -4; i <= 4; i++) {
        g.circle([xs(i), 52], 17, C.ground, i === n ? C.sun : palette[mod(i,3)]);
        g.label(i, [xs(i),52], i === n ? C.sun : C.text);
      }
      for (let r = 0; r < 3; r++) labeledNode(g,[targets[r],207],r,palette[r]);
      return n + " 映到 " + mod(n,3) + "。相差 3 的倍数的整数被识别为同一类。";
    }),
    actions: plate("一点在正方形对称群下的轨道", "金点表示选中的点。所有对称变换后的不同位置构成轨道。", "点的位置（0–3）", [0,3,2], (g, index) => {
      const center = [320,130], radius = 95;
      g.box(center[0]-radius,center[1]-radius,2*radius,2*radius,"#20473b",C.mint);
      for (const angle of [0,Math.PI/4,Math.PI/2,3*Math.PI/4]) {
        const r = radius / Math.max(Math.abs(Math.cos(angle)),Math.abs(Math.sin(angle)));
        g.path([polar(...center,r,angle),polar(...center,r,angle+Math.PI)], C.dim, 1, DASH);
      }
      const [x,y] = [[0,0],[0,-radius],[radius,-radius],[61,-28]][index];
      const locations = new Set();
      for (const v of [y,-y]) {
        for (const [a,b] of [[x,v],[-v,x],[-x,-v],[v,-x]]) locations.add(a + "," + b);
      }
      for (const location of locations) {
        const [u,v] = location.split(",").map(Number);
        g.dot(add(center,[u,v]),C.sky,7);
      }
      g.dot(add(center,[x,y]),C.sun,8);
      return "轨道有 " + locations.size + " 个位置，稳定子群有 " + (8 / locations.size) + " 个变换，乘积为 8。";
    }),
  },
};
