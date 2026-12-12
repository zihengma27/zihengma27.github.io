// Each control specifies its key, label, minimum, maximum, step, initial value and optional unit.
export const exhibits = {
  julia: {
    name: "朱利亚集", en: "Julia Set", subject: "分形几何", tags: "茱莉亚 复数 迭代 分形",
    question: "一条边界放大一百倍，还能找到原来的形状吗？",
    tip: "点击放大 · 拖动平移", color: "#157778",
    controls: [
      ["re", "实部", -1.2, 0.5, .001, -.8],
      ["im", "虚部", -.8, .8, .001, .156],
      ["zoom", "放大倍数", 1, 200, .5, 1, "×"]
    ],
    trial: ["换成三瓣形", {re: -.123, im: .745, zoom: 1}],
    law: "zₙ₊₁ = zₙ² + c",
    insight: "把每个像素当成复数起点，反复平方再加同一个 c。颜色记录逃逸速度，深色区域在有限次迭代内还没逃逸。填充朱利亚集的边界就是朱利亚集。",
    link: ["systems#complex", "复数与复平面"]
  },
  mobius: {
    name: "莫比乌斯带", en: "Möbius Strip", subject: "拓扑学", tags: "曲面 莫比斯 麦比乌斯 边界",
    question: "沿着亮起的边缘走一圈，能回到起点吗？",
    tip: "拖动旋转", color: "#65419d", motion: true, spatial: true,
    controls: [
      ["twists", "半扭转次数", 0, 5, 1, 1],
      ["width", "半宽", .12, .55, .01, .41]
    ],
    trial: ["改成两次半扭转", {twists: 2}],
    law: "v(2π) = (−1)ᵏ v(0)",
    insight: "纸带先扭 k 个半圈再接起来。k 为奇数时，横向坐标在接缝处反号，沿一条边走一圈会接到另一侧，走两圈才回到起点。偶数次扭转会留下两条独立的边。",
    link: ["manifolds#charts", "流形与局部坐标"]
  },
  seeds: {
    name: "黄金角与花序", en: "The Golden Angle", subject: "数列与比例", tags: "向日葵 斐波那契 黄金分割 螺旋",
    question: "每颗种子多转一点点，花盘为什么就排满了？",
    tip: "左右拖动微调角度", color: "#915324", motion: true,
    controls: [
      ["angle", "相邻转角", 120, 150, .001, 137.508, "°"],
      ["count", "种子总数", 50, 1800, 10, 990]
    ],
    trial: ["试试 144°", {angle: 144}],
    law: "rₙ = √n　 θₙ = nα",
    insight: "144° 是整圈的 2/5，每五颗种子就会对齐。黄金角占整圈的比例是无理数，不会精确重复。这里用 137.508° 近似它。用重置回到黄金角附近，比较花盘里的空隙。",
    link: ["geometry#circle", "单位圆与三角函数"]
  },
  fourier: {
    name: "傅里叶画笔", en: "Fourier Drawing", subject: "傅里叶分析", tags: "画画 级数 谐波 圆 频谱 手绘 复指数",
    question: "随手画一笔，要多少个转动的圆才能把它画回来？",
    tip: "按住画一笔，松开重绘", color: "#275ba0", motion: true,
    controls: [
      ["terms", "旋转向量", 1, 96, 1, 16, " 个"],
      ["speed", "绘制速度", .25, 2, .25, 1, "×"]
    ],
    trial: ["只用 3 个圆", {terms: 3}],
    law: "z(t) ≈ c₀ + Σ cₖ eⁱᵏᵗ",
    insight: "把笔迹首尾相连，沿弧长取 256 个样本，做离散傅里叶变换。中心由常数项确定，其余向量按长度选取，正负频率决定旋转方向。虚线是原图，亮线是重建的轮廓。",
    link: ["real#fourier", "傅里叶级数与波形重建"]
  },
  lorenz: {
    name: "洛伦兹吸引子", en: "Lorenz Attractor", subject: "混沌理论", tags: "蝴蝶效应 混沌 动力系统 初值 微分方程",
    question: "起点只差 0.001，两条轨迹何时分开？",
    tip: "拖动旋转", color: "#1c5581", motion: true, spatial: true,
    controls: [
      ["delta", "初始偏差 Δx", 0, .01, .001, .001],
      ["time", "模拟时间 t", 0, 20, .01, 0]
    ],
    trial: ["对比 t = 8", {time: 8}],
    law: "ẋ = 10(y − x)\nẏ = x(28 − z) − y\nż = xy − 8z/3",
    insight: "从 (−8, 8, 27) 出发，只把第二个点的 x 增加 Δx。青色和金色亮点之间的空间距离会时大时小。把偏差调到 0，它们就会重合。背景细线是同一方程的长时间轨迹。这里采用步长 0.01 的四阶龙格–库塔法，数值误差也会随时间放大。",
    link: ["equations#initial", "常微分方程与初值"]
  },
  chords: {
    name: "乘法织线", en: "Modular Chords", subject: "初等数论", tags: "同余 心形线 弦 圆 模运算",
    question: "只连直线，为什么会出现一条光滑的心形曲线？",
    tip: "左右拖动改变倍数", color: "#972950",
    controls: [
      ["factor", "乘数 k", 2, 100, 1, 2],
      ["points", "圆周点数 N", 24, 480, 1, 270]
    ],
    trial: ["试试 51 倍", {factor: 51, points: 300}],
    law: "j ≡ k · i　(mod N)",
    insight: "给圆周上的点从 0 开始编号。从第 i 个点出发，连接到 k × i 除以 N 的余数所对应的点。k 为 2 时，随着点数增加，直线族的包络逐渐勾勒出心形线。",
    link: ["integers#modular", "同余与剩余类"]
  },
  flux: {
    name: "散度与通量", en: "Flux & Divergence", subject: "向量分析", tags: "旋度 高斯公式 格林公式 向量场 发散 流场",
    question: "水流转得越快，穿出圆周的净流量就越大吗？",
    tip: "拖动改变圆的半径", color: "#197868", motion: true,
    controls: [
      ["source", "源强度 a", -1, 1, .05, .3],
      ["spin", "旋转强度 b", -2, 2, .05, 1.25],
      ["radius", "半径 R", .2, 1, .01, .65]
    ],
    trial: ["只保留旋转", {source: 0}],
    law: "F = (ax − by, bx + ay)\n∮ F · n ds = 2aπR²",
    insight: "旋转分量沿圆的切线，和外法向量垂直，所以不贡献通量。散度为 2a，乘上圆盘面积就得到净向外通量。试着把 a 调成负数，看粒子往哪里走。",
    link: ["calculus#gradient", "多元微分与方向"]
  },
  matrix: {
    name: "矩阵变形记", en: "Linear Transformations", subject: "线性代数", tags: "行列式 秩 降维 映射 基向量 面积 矩阵",
    question: "怎样把整个平面压成一条直线？",
    tip: "左右拖动改变 a，上下改变 b", color: "#524693",
    controls: [
      ["a", "水平分量 a", -2, 2, .05, .85],
      ["b", "垂直分量 b", -2, 2, .05, -.45]
    ],
    trial: ["压成直线", {a: 1, b: 1}],
    law: "T(x, y) = (x + ay, bx + y)\ndet T = 1 − ab",
    insight: "两支箭头是变换后的基向量。它们围成的平行四边形，面积是行列式的绝对值。ab = 1 时，两支箭头共线，整个平面降到一维。让 ab 超过 1，观察方向怎样翻转。",
    link: ["linear#maps", "线性映射、核与像"]
  }
};

export const featured = ["lorenz", "mobius", "seeds", "flux"];

export function newScene(id) {
  const model = exhibits[id];
  const p = Object.fromEntries(model.controls.map(([key, , , , , value]) => [key, value]));
  return { id, p, elapsed: 0, yaw: 0, pitch: 0, cx: 0, cy: 0 };
}
