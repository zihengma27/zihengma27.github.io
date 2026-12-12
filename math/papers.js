// arXiv identifiers encode the month of first submission. Journal scans use their publication year.
const catalog = {
  logic: ["逻辑与证明", [
    ["2407.00680","Did Turing prove the undecidability of the halting problem?","Joel David Hamkins, Theodor Nenu","图灵 停机问题 不可判定性"],
    ["cs/0505034","Essential Incompleteness of Arithmetic Verified by Coq","Russell O'Connor","哥德尔 不完备 算术 形式化"]
  ]],
  sets: ["集合与映射", [
    ["1904.09193","Cantor-Bernstein implies Excluded Middle","Cécilia Pradic, Chad E. Brown","康托尔 伯恩斯坦 排中律 双射"],
    ["2007.07560","On the uncountability of ℝ","Dag Normann, Sam Sanders","实数 不可数"]
  ]],
  systems: ["数系与表示", [
    ["0910.5870","Real numbers as infinite decimals and irrationality of √2","Martin Klazar","无限小数 根号二 无理数"],
    ["1704.03622","On absolutely normal and continued fraction normal numbers","Verónica Becher, Sergio A. Yuhjtman","正规数 连分数"]
  ]],
  integers: ["初等数论", [
    ["math/0404188","The primes contain arbitrarily long arithmetic progressions","Ben Green, Terence Tao","素数 等差数列 格林 陶哲轩"],
    ["math/0508063","Long arithmetic progressions of primes","Ben Green","素数 等差数列 格林"],
    ["25-3/mays","Iterating the Division Algorithm","Michael E. Mays","除法算法 迭代",1987],
    ["2-1/michael","A New Proof for an Old Property","Glen Michael","最大公因数 斐波那契",1964],
    ["3-3/kelisky","Concerning the Euclidean Algorithm","R. P. Kelisky","欧几里得算法 辗转相除法",1965]
  ]],
  linear: ["线性代数", [
    ["1908.03795","Eigenvectors from eigenvalues: A survey of a basic identity in linear algebra","Peter B. Denton, Stephen J. Parke, Terence Tao, Xining Zhang","特征值 特征向量 陶哲轩"],
    ["1912.06967","A generalized eigenvector-eigenvalue identity from the viewpoint of exterior algebra","Malgorzata Stawiska","特征向量 外代数"]
  ]],
  structures: ["抽象代数", [
    ["1105.0475","A new solvability criterion for finite groups","Silvio Dolfi, Robert Guralnick, Marcel Herzog, Cheryl Praeger","有限群 可解性"],
    ["math/0308286","An uncertainty principle for cyclic groups of prime order","Terence Tao","循环群 不确定性 陶哲轩"]
  ]],
  geometry: ["欧氏与解析几何", [
    ["1410.4574","Conics associated with triangles, or how Poncelet meets Morley","Kostiantyn Drach","三角形 圆锥曲线"],
    ["2005.08723","On some extensions of Morley's trisector theorem","Nikos Dergiades, Tran Quang Hung","莫利 三等分角"]
  ]],
  topology: ["拓扑学", [
    ["0906.5193","Sperner's Lemma, Brouwer's fixed-point theorem, and cohomology","Nikolai V. Ivanov","斯佩纳 引理 布劳威尔 不动点"],
    ["1712.02833","The covering type of closed surfaces and minimal triangulations","Eugenio Borghini, Elias Gabriel Minian","闭曲面 三角剖分"]
  ]],
  manifolds: ["曲线与微分几何", [
    ["1709.09040","Gauss–Bonnet theorem for compact and orientable surfaces: a proof without using triangulations","Romero Solha","高斯 博内 曲率"],
    ["math/0211159","The entropy formula for the Ricci flow and its geometric applications","Grisha Perelman","佩雷尔曼 里奇流 熵"]
  ]],
  calculus: ["微积分", [
    ["1203.1462","A simple proof of the Fundamental Theorem of Calculus for the Lebesgue integral","Rodrigo López Pouso","微积分基本定理 勒贝格积分"],
    ["1309.5715","Flett's mean value theorem: a survey","Ondrej Hutník, Jana Molnárová","弗莱特 中值定理"]
  ]],
  real: ["实分析与测度", [
    ["math/0307008","Carleson's Theorem: Proof, Complements, Variations","Michael Lacey","卡尔松 傅里叶级数 收敛"],
    ["1205.0261","Pointwise convergence of vector-valued Fourier series","Tuomas P. Hytönen, Michael T. Lacey","傅里叶级数 逐点收敛"]
  ]],
  complex: ["复分析", [
    ["1109.1459","The fundamental theorem of algebra: A most elementary proof","Oswaldo Rio Branco de Oliveira","代数基本定理 多项式"],
    ["1707.07017","Complex derivatives are continuous - three self-contained proofs. Part 1","Martin Klazar","复导数 连续性"]
  ]],
  counting: ["组合数学", [
    ["2303.09521","An exponential improvement for diagonal Ramsey","Marcelo Campos, Simon Griffiths, Robert Morris, Julian Sahasrabudhe","拉姆齐 上界"],
    ["2210.11286","Bijective proofs of some coinversion identities related to Macdonald polynomials","Nicholas A. Loehr","双射 恒等式 多项式"]
  ]],
  graphs: ["图论", [
    ["0803.0929","Graph Sparsification by Effective Resistances","Daniel A. Spielman, Nikhil Srivastava","有效电阻 图稀疏化"],
    ["1907.00847","Induced subgraphs of hypercubes and a proof of the Sensitivity Conjecture","Hao Huang","黄昊 超立方体 敏感度猜想"]
  ]],
  probability: ["概率论", [
    ["2106.00871","A Short and Elementary Proof of the Central Limit Theorem by Individual Swapping","Calvin Wooyoung Chin","中心极限定理"],
    ["1405.7012","A formally verified proof of the Central Limit Theorem","Jeremy Avigad, Johannes Hölzl, Luke Serafin","中心极限定理 形式化"]
  ]],
  statistics: ["数理统计", [
    ["1604.04173","Distribution-Free Predictive Inference For Regression","Jing Lei, Max G'Sell, Alessandro Rinaldo, Ryan J. Tibshirani, Larry Wasserman","回归 分布无关"],
    ["2107.07511","A Gentle Introduction to Conformal Prediction and Distribution-Free Uncertainty Quantification","Anastasios N. Angelopoulos, Stephen Bates","保形预测 不确定性"]
  ]],
  equations: ["微分方程", [
    ["math/0410231","The Lorenz attractor is mixing","Stefano Luzzatto, Ian Melbourne, Frederic Paccaut","洛伦兹 吸引子 混沌"],
    ["1402.0290","Finite time blowup for an averaged three-dimensional Navier-Stokes equation","Terence Tao","陶哲轩 平均化 纳维 斯托克斯 方程"]
  ]],
  optimization: ["最优化", [
    ["1412.6980","Adam: A Method for Stochastic Optimization","Diederik P. Kingma, Jimmy Ba","亚当 随机优化 梯度"],
    ["1503.01243","A Differential Equation for Modeling Nesterov's Accelerated Gradient Method: Theory and Insights","Weijie Su, Stephen Boyd, Emmanuel J. Candes","加速梯度法 微分方程"]
  ]],
  numerical: ["数值分析", [
    ["1203.2445","On the convergence rates of Gauss and Clenshaw-Curtis quadrature for functions of limited regularity","Shuhuang Xiang, Folkmar Bornemann","高斯 求积 收敛"],
    ["1202.2475","On the speed of convergence of Newton's method for complex polynomials","Todor Bilarev, Magnus Aspenberg, Dierk Schleicher","牛顿法 复多项式"]
  ]]
};

export const branches = Object.keys(catalog);
export const papers = branches.flatMap(branch => {
  const [subject, entries] = catalog[branch];
  return entries.map(([id, title, authors, tags, published]) => {
    const scan = Boolean(published);
    const year = published || 2000 + Number(id.split("/").pop().slice(0, 2));
    const source = scan ? "The Fibonacci Quarterly" : "arXiv";
    const url = scan ? "https://www.fq.math.ca/Scanned/" + id + ".pdf" : "https://arxiv.org/pdf/" + id;
    return {
      id: "paper-" + id.replace(/[/.]/g, "-"), branch, subject, title, authors, tags, year, source, url,
      record: scan ? null : "https://arxiv.org/abs/" + id
    };
  });
});
