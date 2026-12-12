// In chronological order. Years mark the scene in each story, not a claim to priority.
export const stories = [
  {
    id: "liu", year: "约 263", person: "刘徽", title: "圆边上剩下的那一点",
    lead: "拿一根等于半径的线，在圆周上恰好能截出六条边。要是就此收手，圆周率便只有 3。",
    keys: "割圆术 圆周率 九章算术 π 三国 Liu Hui", chapter: "calculus#limits"
  },
  {
    id: "yang", year: "1261", person: "杨辉与贾宪", title: "三角形里藏着谁的名字？",
    lead: "今天它叫杨辉三角。翻开杨辉自己的书，却能找到一位比他早了约两百年的作者。",
    keys: "详解九章算法 杨辉三角 帕斯卡 二项式 开方 宋 Pascal Yang Hui Jia Xian", chapter: "counting#binomial"
  },
  {
    id: "calculus", year: "1684", person: "牛顿与莱布尼茨", title: "谁先发明了微积分？",
    lead: "一封信在路上耽搁了。收信人很快就回了信，寄信人却以为，对方足足想了六个星期。",
    keys: "牛顿和莱布尼茨 莱布尼兹 莱布尼茨 流数 切线 优先权 争论 导数 积分 Newton Leibniz", chapter: "calculus#derivative"
  },
  {
    id: "halley", year: "1687", person: "哈雷与牛顿", title: "差点拦住牛顿的那条鱼",
    lead: "要讲《自然哲学的数学原理》怎样付印，不妨先翻开一本画着飞鱼的书。",
    keys: "皇家学会 鱼类志 鱼类史 万有引力 原理 出版 Newton Halley", chapter: "geometry#conics"
  },
  {
    id: "euler", year: "1736", person: "欧拉", title: "七座桥，为什么要问数学家？",
    lead: "有人写信来请教一道散步难题。欧拉想通了解法，却有点纳闷，这也算数学吗？",
    keys: "哥尼斯堡 柯尼斯堡 七桥问题 一笔画 图论 度数 Euler Königsberg", chapter: "graphs#degree"
  },
  {
    id: "germain", year: "1807", person: "索菲·热尔曼与高斯", title: "高斯不认识自己的通信人",
    lead: "高斯很熟悉巴黎寄来的数论证明。可当有人专程来问他的安危，他竟认不出委托人的名字。",
    keys: "苏菲 索菲 热尔曼 素数 勒布朗 勒布兰 通信 Sophie Germain Gauss", chapter: "integers#primes"
  },
  {
    id: "fourier", year: "1807", person: "傅里叶", title: "一根热棒，难住了评审",
    lead: "傅里叶想知道热量怎样散去。评审们却追问起另一件事，凭什么能用一串光滑的波，拼出带棱角的形状？",
    keys: "热传导 热方程 级数 三角函数 波形 重建 Fourier", chapter: "real#fourier", lab: "fourier"
  },
  {
    id: "galois", year: "1832", person: "伽罗瓦", title: "决斗前夜，伽罗瓦写下了什么？",
    lead: "二十岁的伽罗瓦在信末托朋友替他问一句。假如雅可比或高斯读了这些定理，会觉得它们有多重要？",
    keys: "伽罗瓦的逝世 加洛瓦 伽罗华 群论 五次方程 根式 遗书 舍瓦利耶 刘维尔 李乌维尔 埃瓦里斯特 Galois", chapter: "structures#groups"
  },
  {
    id: "hamilton", year: "1843", person: "哈密顿", title: "早餐桌上的难题，桥上的答案",
    lead: "十月里的好些个早晨，哈密顿一下楼，孩子们就来检查爸爸的数学进度。三个数一组，今天会乘了吗？",
    keys: "汉密尔顿 四元数 乘法 交换律 都柏林 桥 Hamilton quaternion", chapter: "structures#rings"
  },
  {
    id: "noether", year: "1918", person: "埃米·诺特", title: "课表上那个排在后面的名字",
    lead: "星期一下午四点到六点，数学物理讨论班，不收学费。哥廷根的一行课表，还能告诉我们什么？",
    keys: "艾米 诺特定理 希尔伯特 守恒 对称性 物理 Emmy Noether Hilbert", chapter: "structures#actions"
  },
  {
    id: "taxi", year: "约 1919", person: "拉马努金与哈代", title: "那辆编号 1729 的出租车",
    lead: "哈代去探病，顺口抱怨车号无聊。病床上的人听了，马上指出这个数有个难得的性质。",
    keys: "拉曼纽金 拉马努詹 的士数 出租车数 立方 和 数论 Hardy Ramanujan", chapter: "systems#integers"
  },
  {
    id: "weather", year: "1961", person: "洛伦兹", title: "天气从小数点后第四位分岔",
    lead: "洛伦兹想省几小时机时，就把上次打印的数字敲回电脑。等他回到办公室，同一段天气已经走向了两个结局。",
    keys: "蝴蝶效应 混沌 预报 气象 初始条件 舍入误差 洛伦茨 Lorenz", chapter: "equations#initial", lab: "lorenz"
  }
];

export const chapterNames = {
  limits: "极限与连续", binomial: "组合数与二项式定理", derivative: "导数与局部线性化",
  conics: "圆锥曲线与轨迹", degree: "顶点、边与度数", primes: "素数与唯一分解",
  fourier: "傅里叶级数", groups: "群与对称", rings: "环、域与多项式",
  actions: "群作用与轨道", integers: "自然数、整数与有理数", initial: "常微分方程与初值"
};
export const storyIndex = Object.fromEntries(stories.map(item => [item.id, item]));
export const highlights = ["galois", "calculus", "taxi"];
export const storyKey = id => "story-" + id;
export const storyUrl = id => "math/history.html#" + id;
