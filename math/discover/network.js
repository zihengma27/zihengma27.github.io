import { book } from "./book.js";

export const volumes = [
  ["数学的语言", "#a8baff", "logic sets systems"],
  ["数与结构", "#f8bd78", "integers linear structures"],
  ["空间与形状", "#66e2ce", "geometry topology manifolds"],
  ["极限与变化", "#8addff", "calculus real complex"],
  ["离散与随机", "#ff9baf", "counting graphs probability statistics"],
  ["模型与计算", "#cfacff", "equations optimization numerical"]
];
export const nodes = volumes.flatMap(([, color, keys], group) => keys.split(" ").flatMap((branch, arm) => {
  const [subject,, entries] = book[branch];
  return entries.map(([anchor, title, question, correct, wrong, why], order) => ({
    branch, subject, group, color, arm, order, anchor, title, question, correct, wrong, why,
    id: branch + "-" + anchor, url: branch + ".html#" + anchor, links: []
  }));
}));
export const byId = Object.fromEntries(nodes.map(node => [node.id, node]));
export const edges = [];
function connect(left, right, reason) {
  const a = byId[left], b = byId[right];
  a.links.push({ to:b, reason });
  b.links.push({ to:a, reason });
  edges.push({ a, b, reason });
}
// Explicit connections across chapters. Dimmer paths connect neighbors in reading order.
const bridges = [
  ["real-fourier","linear-inner","把函数的乘积积分当作内积。取傅里叶系数，正是在向一列正交的波做投影。"],
  ["real-fourier","equations-pde","把温度拆成正弦波，热方程就能让每个频率按自己的速度衰减。"],
  ["real-fourier","complex-euler","一对反向旋转的复指数相加，就能拼出余弦波。"],
  ["real-fourier","calculus-integral","一段波形里有多少正弦成分？乘上那支正弦波，再把一整段积起来。"],
  ["manifolds-curvature","calculus-derivative","沿弧长对单位切向量求导，它的变化率大小就是曲率。"],
  ["manifolds-curvature","linear-inner","在平面上，速度和加速度张成的面积能筛出法向加速度。这是曲率公式里行列式出现的原因。"],
  ["manifolds-curvature","topology-euler","在光滑闭曲面上把高斯曲率积分，结果恰好是 2π 乘欧拉示性数。"],
  ["manifolds-torus","topology-euler","把正方形对边同向粘合，一个顶点、两条边、一个面给出 1−2+1=0。"],
  ["geometry-circle","complex-euler","把单位圆上的横纵坐标装进一个复数，就得到了旋转的指数形式。"],
  ["geometry-isometries","structures-actions","把保持正方形的旋转和翻折作用到顶点上，就能看到群作用。"],
  ["geometry-distance","linear-inner","两点之差与自身做内积，再开平方，就是欧氏距离。"],
  ["geometry-conics","optimization-constraints","把点限制在椭圆上找最高点，目标与约束的等高线会相切。"],
  ["logic-quantifiers","real-uniform","把“给每个点选 N”改成“选一个 N 管所有点”，收敛就有了新的强度。"],
  ["logic-statements","sets-operations","命题的“且、或、非”对应集合的交、并、补。"],
  ["logic-deduction","integers-primes","假设素数只有有限个，乘起来再加一，就能引出矛盾。"],
  ["logic-induction","counting-generating","递推告诉你怎样走到下一步，归纳帮你证明每一步都成立。"],
  ["sets-maps","counting-rules","两个有限集合能一一配对，数清其中一个就知道另一个有多少。"],
  ["sets-relations","integers-modular","同余把整数按余数分成互不相交的等价类。"],
  ["sets-orders","systems-real","非空有上界的实数集合有上确界。这条保证正是实数完备性的一种表达。"],
  ["systems-real","calculus-limits","实数的完备性保证单调有界数列不会走向数轴上的空洞。"],
  ["systems-expansions","numerical-error","小数 0.1 在二进制中无限循环，有限位存储意味着舍入。"],
  ["systems-complex","complex-holomorphic","一个复变量包含两个实方向。沿所有方向的差商必须走向同一个值。"],
  ["systems-integers","integers-divisibility","分数能约到什么地步，取决于分子分母的最大公因数。"],
  ["integers-inverse","structures-rings","模素数时每个非零剩余类都可逆，这些剩余类构成一个域。"],
  ["linear-maps","structures-morphisms","映到零的部分是核，它记录了映射丢掉的信息。"],
  ["linear-spectrum","graphs-matrix","无向图的邻接矩阵是实对称矩阵，可以用特征值研究游走。"],
  ["linear-spectrum","equations-stability","线性微分系统中，特征值实部的正负决定相应模式会增长还是衰减。"],
  ["topology-open","manifolds-charts","坐标图让曲面上的一个开邻域看起来像平面中的开集。"],
  ["topology-continuous","calculus-limits","在实数轴上，开集的原像是开集与逐点满足连续性条件等价。"],
  ["topology-compact","optimization-feasible","连续函数在非空紧致集合上一定能取到最大值和最小值。"],
  ["calculus-gradient","optimization-gradient","梯度指向局部上升最快的方向，反方向就给出了一步下降的候选方向。"],
  ["calculus-derivative","numerical-roots","顺着切线找到横轴交点，再把它当作新的猜测，这就是牛顿法。"],
  ["calculus-integral","numerical-interpolation","用折线逼近曲线再求面积，得到复合梯形公式。"],
  ["calculus-integral","real-lebesgue","一边把横轴切成小段，另一边按函数值分层。两种切法能处理的函数范围不同。"],
  ["real-measure","probability-events","把全集的测度定为 1，就得到概率测度。"],
  ["real-sequences","complex-series","复幂级数也有收敛范围，只是实轴上的区间变成了复平面上的圆盘及可能的边界点。"],
  ["counting-binomial","probability-events","独立抛币 n 次，究竟哪 k 次出现正面？选位置正是组合数。"],
  ["counting-pigeonhole","graphs-degree","至少有两个顶点的简单无向图中不可能同时有孤立点和连着所有点的顶点，由抽屉原理可找出同度顶点。"],
  ["graphs-paths","sets-relations","无向图里彼此可达是一种等价关系，每一类就是一个连通分量。"],
  ["probability-conditional","statistics-estimate","固定参数计算数据的概率，再固定数据考察参数，得到了似然。"],
  ["probability-moments","statistics-sample","用样本均值估计总体期望，能把抽象的平均变成实际可算的数字。"],
  ["probability-laws","statistics-interval","中心极限定理在适当条件下给出样本均值的近似分布，可用来构造置信区间。"],
  ["statistics-regression","optimization-convex","最小二乘把残差平方加起来，这个关于系数的函数是凸的。"],
  ["equations-initial","numerical-steps","用起点处的斜率向前迈一小步，一步步近似解曲线。"],
  ["manifolds-curves","equations-initial","给定起点和每个位置的速度场，解曲线就描述了粒子的轨迹。"]
];
for (const link of bridges) connect(...link);
for (const [i, node] of nodes.entries()) {
  if (node.order) connect(nodes[i-1].id, node.id, "");
}

export function visits() {
  try { return new Set(JSON.parse(localStorage.getItem("mak.stars.v1") || "[]").filter(id => Object.hasOwn(byId,id))); }
  catch { return new Set(); }
}
export function visit(id) {
  const seen = visits();
  seen.add(id);
  try { localStorage.setItem("mak.stars.v1", JSON.stringify([...seen])); } catch { /* browsing stays available */ }
  return seen;
}
