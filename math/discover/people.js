export const people = [
  {
    id:"liu", name:"刘徽", latin:"Liu Hui", years:"三世纪", bio:"Liu_Hui", star:"calculus-limits", other:"manifolds-curvature",
    mark:"6 → 12 → 24 → 48", field:"割圆术", story:"liu",
    hook:"他留下了一种办法，教人怎样一点点缩小自己犯的错。",
    life:"约公元 263 年，刘徽为《九章算术》作注。书里原有许多实用算法，他常追问一句，这样算为何可靠？读他的注，像看见一个人在算书的空白处补上图形，亲手拆开又拼好。",
    work:"圆内接正六边形的边长恰等于半径。把每段弧对半分，用勾股关系就能算出新弦长。每次加倍都把弦和弧之间的缝隙挤小一点。试着把边数翻到 96，再看小数点后哪几位已经稳定。",
    link:"在圆周上取越来越短的弧，刘徽关心它们如何逼近圆。换一个方向问，能否从一小段弧读出圆的大小？这就走到了曲率。", next:"gauss"
  },
  {
    id:"newton", name:"牛顿", latin:"Isaac Newton", years:"1643 — 1727", bio:"Newton", star:"calculus-derivative", other:"numerical-roots",
    mark:"xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ)", field:"变化率与运动", story:"calculus",
    hook:"让一个点动起来，曲线的斜率就成了两种速度的比。",
    life:"17 世纪 60 年代，剑桥因瘟疫中断教学，牛顿多次回到伍尔索普。这段时期，他把几何量想成随时间流动的量。多年后，哈雷鼓励他把有关运动和引力的研究写成书，1687 年《自然哲学的数学原理》问世。",
    work:"假设你在纸上画 y=x²。经过 (1,1) 时，笔尖每向右移动一小步，向上大约移动两小步。把整段动作放慢，这个比值仍是 2。同一条切线还能帮你猜方程的根，把它延长到横轴就有了下一次近似。",
    link:"牛顿与莱布尼茨借皇家学会秘书转交书信。两人的笔记用了不同记号，今天仍能在力学和微积分课上看到两种写法。", next:"leibniz"
  },
  {
    id:"leibniz", name:"莱布尼茨", latin:"Gottfried Wilhelm Leibniz", years:"1646 — 1716", bio:"Leibniz", star:"calculus-integral", other:"logic-statements",
    mark:"∫ y dx", field:"微积分记号", story:"calculus",
    hook:"如果一种记号足够好，它甚至能提醒你下一步该怎么算。",
    life:"莱布尼茨受过法律训练，在巴黎又深入钻研数学。1675 年的手稿中，细长的积分号和 dx 已经出现在一起。1684 年，他把自己的微分法发表在莱比锡的学术期刊上。",
    work:"拿一条曲线下面的面积举例。细条的高度记作 y，宽度写作 dx。积分号源自表示求和的拉长字母 S。看到 ∫ y dx，就能在脑海里把纸上的细条一条条并起来。要把这幅图变成证明，还需说明极限存在。",
    link:"同样研究变化率，牛顿偏爱运动的语言。沿一条参数曲线求斜率，dy/dx 可以写成两种流数之比。", next:"newton"
  },
  {
    id:"euler", name:"欧拉", latin:"Leonhard Euler", years:"1707 — 1783", bio:"Euler", star:"graphs-degree", other:"complex-euler",
    mark:"eⁱᵗ = cos t + i sin t", field:"图论与无穷级数", story:"euler",
    hook:"一位忙碌的老师把星期天下午留给了少年欧拉。",
    life:"欧拉后来回忆，约翰·伯努利没空单独教他，建议他挑一些难书自己读，把过不去的地方攒到星期天下午再来问。后来欧拉把老一辈伯努利家族成员苦思过的巴塞尔问题，算出了漂亮的答案。",
    work:"把 1、1/4、1/9、1/16 一直加下去，答案居然是 π²/6。又例如一座城市里的桥，他把街景全擦掉，只留下陆地之间的连接。两道题看上去相隔很远，关键都在于找到一种能把规律显露出来的写法。",
    link:"1742 年，哥德巴赫和欧拉通过书信讨论素数相加的问题。试试今天常见的偶数版本，看看同一个数能拆出多少种搭配。", next:"riemann", mystery:"goldbach"
  },
  {
    id:"fourier", name:"傅里叶", latin:"Joseph Fourier", years:"1768 — 1830", bio:"Fourier", star:"real-fourier", other:"linear-inner",
    mark:"uₜ = κ uₓₓ", field:"热传导与谐波", story:"fourier", lab:"fourier",
    hook:"他想算出一根铁棒明天的温度，结果把一条曲线拆成了许多支波。",
    life:"在格勒诺布尔处理行政事务的那些年，傅里叶研究热如何在物体里传播。1807 年他向巴黎的学者报告成果，三角级数的适用范围引起争论。1822 年，《热的解析理论》出版。",
    work:"频率越高的波，曲线弯得越急。在热方程下，它的振幅也衰减得越快。若把温度看成一首和弦，最先消失的就是尖利的高音。到画笔实验中试着只保留几个频率，看看笔迹的哪些细节先消失。",
    link:"傅里叶用波研究热，黎曼后来追问函数何时能由三角级数表示。为了严密讨论系数怎样算，他还要重新审视积分的含义。", next:"riemann"
  },
  {
    id:"germain", name:"索菲·热尔曼", latin:"Sophie Germain", years:"1776 — 1831", bio:"Germain", star:"integers-primes", other:"integers-modular",
    mark:"p  ⟼  2p + 1", field:"数论与弹性理论", story:"germain",
    hook:"拉格朗日看完一份习作，执意要见见这位署名勒布朗的学生。",
    life:"热尔曼没能像男学生那样进入巴黎综合理工学院。她借来课程笔记，用一名离校学生的名字递交研究。知道作者是谁后，拉格朗日继续支持她。后来，她还在金属薄板振动的问题上投入了多年精力。",
    work:"写下几个素数，再把每个数翻倍加一。5 对应 11，11 对应 23，23 对应 47。这个游戏能一直玩下去吗？下一步是 95，已经被 5 整除。若 p 与 2p+1 都是素数，p 就是热尔曼素数。",
    link:"她用勒布朗的名字给高斯写信讨论数论。一次出于好意的托人照应，让收信人终于知道她是谁。", next:"gauss"
  },
  {
    id:"gauss", name:"高斯", latin:"Carl Friedrich Gauss", years:"1777 — 1855", bio:"Gauss", star:"integers-modular", other:"manifolds-curvature",
    mark:"17 = 2⁴ + 1", field:"同余与曲面", story:"germain",
    hook:"一个十九岁生日前的发现，把正十七边形和整数的乘法连在了一起。",
    life:"1796 年，高斯发现正十七边形能用直尺和圆规作出。1801 年，他出版《算术研究》，让余数的规律和正多边形作图出现在同一本书里。多年后，测量土地的实际工作又让他花大量时间研究曲面。",
    work:"在单位圆上把一圈分成 17 份，顶点就是方程 z¹⁷=1 的根。把根的指数对 17 取余，几何旋转变成整数运算。正十七边形可作的关键在于，相关的根可以分层组合，通过一连串二次方程求出。",
    link:"高斯评阅了黎曼的博士论文。后来黎曼为任教资格准备三个演讲题目，高斯选中了其中的几何题。", next:"riemann"
  },
  {
    id:"hamilton", name:"哈密顿", latin:"William Rowan Hamilton", years:"1805 — 1865", bio:"Hamilton", star:"structures-rings", other:"geometry-isometries",
    mark:"ij = k　 ji = −k", field:"四元数", story:"hamilton",
    hook:"如果把一本书先立起来再转向，交换两步的顺序，它还会朝向同一边吗？",
    life:"爱尔兰的哈密顿在天文学和力学上早有建树，却花了多年尝试把复数乘法推广到三维。1843 年 10 月 16 日，他和妻子沿都柏林皇家运河步行时，想到了用四个分量的办法。",
    work:"四元数可以写成 a+bi+cj+dk。把 i 和 j 调换位置，乘积会变号。这正好提醒我们，空间旋转通常也不能交换次序。今天用单位四元数 q 表示旋转时，向量 v 的变换写成 qvq⁻¹。",
    link:"哈密顿追问乘法能保留哪些规则。诺特把这类追问推向更一般的代数结构，研究理想之间的关系。两人相隔一代，这是一条思想上的联系。", next:"noether"
  },
  {
    id:"galois", name:"伽罗瓦", latin:"Évariste Galois", years:"1811 — 1832", bio:"Galois", star:"structures-groups", other:"structures-actions",
    mark:"σ² = id", field:"方程的对称性", story:"galois",
    hook:"在求出根以前，能不能先知道，怎样的公式有机会写出这些根？",
    life:"1831 年，伽罗瓦把有关方程可解性的论文送到法国科学院。评审读不清其中一些推理。次年 5 月，他在给舍瓦利耶的信中整理自己的发现。5 月 31 日，他因决斗受伤去世，年仅二十岁。",
    work:"试着在所有含 √2 的有理式里同时把 √2 换成 −√2。有理数原封不动，加法和乘法关系也还成立。再换一次，一切回到原处。把这些可行的交换组织成群，就有了研究方程可解性的工具。",
    link:"刘维尔在 1846 年刊出了伽罗瓦的一批文稿。想看他怎样写下最后的思路，可从下面的故事进入法文信件和手稿。", next:"noether"
  },
  {
    id:"riemann", name:"黎曼", latin:"Bernhard Riemann", years:"1826 — 1866", bio:"Riemann", star:"complex-series", other:"manifolds-charts",
    mark:"ζ(s) = 0", field:"复分析与几何", mystery:"riemann",
    hook:"他给老师准备了三个题目。老师偏偏挑了他没想到会被选中的几何。",
    life:"1854 年，在哥廷根的一场任教资格演讲中，黎曼讨论空间究竟可以有怎样的几何。五年后，他又在一篇关于素数计数的短文里，写下了延续至今的零点问题。",
    work:"在实部大于 1 的地方，ζ(s) 可以写成自然数负 s 次幂之和，也能写成遍历素数的无穷乘积。借助解析延拓走到原级数不再收敛的地方，零点的位置又会影响我们对素数分布误差的估计。",
    link:"高斯选中了那场几何演讲的题目。回到高斯的曲面工作，再看黎曼怎样把局部测量的想法推广到更高维。", next:"gauss"
  },
  {
    id:"noether", name:"埃米·诺特", latin:"Emmy Noether", years:"1882 — 1935", bio:"Noether_Emmy", star:"structures-actions", other:"structures-rings",
    mark:"旋转对称与角动量守恒", field:"对称与守恒", story:"noether",
    hook:"如果把一整套实验转一个角度，规律照旧。这个自由会替你留住什么？",
    life:"1915 年，希尔伯特和克莱因邀请诺特到哥廷根，帮助他们处理与相对论有关的不变量问题。她一度不得不借希尔伯特的名义开课。1918 年，她发表了关于变分问题不变性的工作。",
    work:"对于满足诺特定理条件的力学系统，作用量的连续旋转对称性对应角动量守恒。在代数里，她也擅长从关系中看出结构。1921 年发表的理想论工作，让许多零散的多项式问题可以用环的语言处理。",
    link:"从物理课回到群论。先看正方形只有几种转法，再和能连续旋转任意角度的圆比较。伽罗瓦研究的根的置换，又是另一种离散对称。", next:"galois"
  },
  {
    id:"ramanujan", name:"拉马努金", latin:"Srinivasa Ramanujan", years:"1887 — 1920", bio:"Ramanujan", star:"counting-generating", other:"real-sequences",
    mark:"p(5) = 7", field:"整数分拆与级数", story:"taxi",
    hook:"把 5 写成几个正整数的和，忽略次序。你能一口气写全七种吗？",
    life:"1913 年，拉马努金从印度写信给剑桥的哈代，寄去许多自己发现的公式。次年，他抵达剑桥。两人一起研究一个看起来很适合用纸笔列举，却会迅速超出手算能力的问题。",
    work:"5 可以拆成 5、4+1、3+2、3+1+1、2+2+1、2+1+1+1 和五个 1。若想数 100 的拆法，逐条写太慢了。把每种加数可用的次数写进一个幂级数，再把这些级数相乘，读出相应系数就能计数。",
    link:"欧拉早已用无穷乘积研究分拆。哈代与拉马努金则找到了估计分拆数增长速度的渐近公式。", next:"euler"
  }
];

export const mysteries = [
  { id:"riemann", name:"黎曼猜想", field:"复分析", person:"riemann", star:"complex-series", other:"integers-primes" },
  { id:"goldbach", name:"哥德巴赫猜想", field:"数论", person:"euler", star:"integers-primes", other:"logic-quantifiers" },
  { id:"collatz", name:"考拉兹猜想", field:"整数迭代", star:"integers-modular", other:"logic-induction" },
  { id:"np", name:"P 与 NP", field:"计算复杂性", star:"graphs-degree", other:"logic-deduction" }
];
export const findPerson = id => people.find(p => p.id === id);
export const findMystery = id => mysteries.find(p => p.id === id);
