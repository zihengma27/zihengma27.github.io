import { C, W, TAU, DASH, palette, plate, plot, polar, sample, fmt, mix, add } from "./drawing.js?v=1";

const subsets = [
  [0, 320, 216, "∅"], [1, 151, 156, "{a}"], [2, 320, 156, "{b}"], [4, 489, 156, "{c}"],
  [3, 151, 95, "{a,b}"], [5, 320, 95, "{a,c}"], [6, 489, 95, "{b,c}"], [7, 320, 34, "{a,b,c}"],
];

const venn = [
  { name: "A ∪ B", note: "落在任一圆内的点都被涂亮。", fill: [true, true, false] },
  { name: "A ∩ B", note: "只涂亮同时落在两圆内的点。", fill: [false, true, true] },
  { name: "A ∖ B", note: "涂亮 A 中位于 B 外的点。", fill: [true, false, true] },
  { name: "A 的补集", note: "涂亮全集中位于 A 外的点。", fill: [false, false, false] },
];

const mappings = [
  { image: [0, 2, 3], size: 4, description: "单射。不同输入落到不同目标，b₂ 没有原像。" },
  { image: [0, 1, 1, 2], size: 3, description: "满射。每个目标都有原像，b₂ 有两个原像。" },
  { image: [2, 0, 3, 1], size: 4, description: "双射。每个目标恰有一个原像。" },
];
const subs = ["₁", "₂", "₃", "₄"];

export const illustrations = {
  logic: {
    statements: plate("蕴含的四种真值", "移动滑块，逐行观察 P ⇒ Q 的真值。", "当前行", [1, 4, 2], (g, row) => {
      const rows = [[true, true], [true, false], [false, true], [false, false]];
      const cols = [160, 320, 480];
      ["P", "Q", "P ⇒ Q"].forEach((name, i) => g.label(name, [cols[i], 32], C.muted, "center", 20));
      rows.forEach(([p, q], i) => {
        const y = 70 + i * 46;
        const active = row === i + 1;
        g.box(74, y - 19, 492, 38, active ? "#395647" : "#1b3730", active ? C.sun : C.grid);
        [p, q, !p || q].forEach((value, j) => {
          g.dot([cols[j] - 24, y], value ? C.mint : C.pink, 4.5);
          g.label(value ? "真" : "假", [cols[j] + 4, y], value ? C.mint : C.pink);
        });
      });
      const [p, q] = rows[row - 1];
      return "P 为" + (p ? "真" : "假") + "，Q 为" + (q ? "真" : "假") + "，所以蕴含为" + (!p || q ? "真" : "假") + "。";
    }),
    quantifiers: plate("量词交换后，谁先选", "左边给每个 n 配一个更大的数。右边把 m 固定，看哪一行最先失效。", "固定的 m", [0, 4, 2], (g, m) => {
      g.label("∀n ∃m", [162, 30], C.mint, "center", 22);
      g.label("∃m ∀n", [478, 30], C.sun, "center", 22);
      g.path([[320, 25], [320, 239]], C.grid);
      for (let n = 0; n < 5; n++) {
        const y = 72 + 36 * n;
        g.label(n, [86, y], C.text);
        g.arrow([111, y], [205, y], C.mint);
        g.label(n + 1, [239, y], C.mint);
        const succeeds = n < m;
        g.label(n, [380, y], C.text);
        g.arrow([404, y], [484, y], succeeds ? C.mint : C.pink);
        g.label(m, [508, y], C.sun);
        g.label(succeeds ? "<" : "≥", [554, y], succeeds ? C.mint : C.pink);
        if (n === m) g.box(353, y - 16, 229, 32, null, C.pink);
      }
      return "左图可一直取 m = n + 1。右图固定 m = " + m + " 后，取 n = " + m + " 就得不到 m > n。";
    }),
    deduction: plate("平方把奇数送到奇数", "逆否证明只需追踪奇数。顺着箭头看整数 n 和 n² 的奇偶性。", "整数 n", [-4, 4, 3], (g, n) => {
      const xs = i => 70 + (i + 4) * 62.5;
      g.label("n", [40, 73], C.muted);
      g.label("n²", [40, 190], C.muted);
      for (let i = -4; i <= 4; i++) {
        const x = xs(i);
        const odd = i % 2 !== 0;
        const color = odd ? C.sun : C.mint;
        if (i === n) g.box(x - 24, 42, 48, 180, "#354a3b", color);
        g.label(i, [x, 73], color);
        g.arrow([x, 100], [x, 164], i === n ? color : C.dim, 1.8);
        g.label(i * i, [x, 190], color);
      }
      return n + " → " + n * n + "。上下两数同为" + (n % 2 ? "奇数" : "偶数") + "，奇数平方为奇数正是所示逆否方向。";
    }),
    induction: plate("从第一行到下一行", "每加一行，就在前一排布的基础上增加一组点。", "行数 n", [1, 8, 4], (g, n) => {
      const step = 28;
      for (let row = 1; row <= n; row++) {
        const y = 28 + (row - 1) * 27;
        for (let i = 0; i < row; i++) {
          g.dot([W / 2 - 42 + (i - (row - 1) / 2) * step, y], row === n ? C.sun : C.mint, 7);
        }
        g.label(row, [493, y], row === n ? C.sun : C.muted);
      }
      const previous = n * (n - 1) / 2;
      return "已有 " + previous + " 个点，加上第 " + n + " 行的 " + n + " 个，共 " + (previous + n) + " 个。";
    }),
  },

  sets: {
    operations: plate("两个集合的区域", "两圆表示 A 和 B，矩形表示全集。切换运算观察被选中的区域。", "运算（0–3）", [0, 3, 1], (g, mode) => {
      const { name, note, fill: [wholeA, circleB, clipA] } = venn[mode];
      const a = [258, 135], b = [382, 135], r = 88;
      const ctx = g.ctx;
      g.box(88, 29, 464, 208, null, C.dim);
      if (mode === 3) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(88, 29, 464, 208);
        ctx.moveTo(a[0] + r, a[1]);
        ctx.arc(...a, r, 0, TAU);
        ctx.clip("evenodd");
        g.box(88, 29, 464, 208, "#806836a0");
        ctx.restore();
      } else {
        if (wholeA && !clipA) g.circle(a, r, "#806836a0");
        if (circleB && !clipA) g.circle(b, r, "#806836a0");
        if (clipA || mode === 1) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(...a, r, 0, TAU);
          ctx.clip();
          if (mode === 1) g.circle(b, r, "#b69445c5");
          else {
            ctx.beginPath();
            ctx.rect(88, 29, 464, 208);
            ctx.moveTo(b[0] + r, b[1]);
            ctx.arc(...b, r, 0, TAU);
            ctx.clip("evenodd");
            g.box(88, 29, 464, 208, "#806836a0");
          }
          ctx.restore();
        }
      }
      g.circle(a, r, null, C.mint, 2.4);
      g.circle(b, r, null, C.sky, 2.4);
      g.label("A", [218, 135], C.mint, "center", 22);
      g.label("B", [423, 135], C.sky, "center", 22);
      g.label("全集", [111, 46], C.muted, "left", 14);
      return name + "。 " + note;
    }),
    maps: plate("箭头、像与原像", "左边是定义域，右边是陪域。金色标记 b₂，以及所有指向它的原像。", "映射（0–2）", [0, 2, 1], (g, mode) => {
      const { image, size, description } = mappings[mode];
      const y = (i, count) => 134 + (i - (count - 1) / 2) * 44;
      g.label("定义域", [140, 28], C.muted);
      g.label("陪域", [500, 28], C.muted);
      image.forEach((target, i) =>
        g.arrow([166, y(i, image.length)], [472, y(target, size)], target === 1 ? C.sun : C.dim, 2.1));
      image.forEach((target, i) => {
        const position = [140, y(i, image.length)];
        g.circle(position, 19, C.ground, target === 1 ? C.sun : C.mint);
        g.label("a" + subs[i], position, target === 1 ? C.sun : C.mint);
      });
      for (let i = 0; i < size; i++) {
        const position = [500, y(i, size)];
        const color = i === 1 ? C.sun : image.includes(i) ? C.mint : C.muted;
        g.circle(position, 19, image.includes(i) ? "#2e5042" : C.ground, color);
        g.label("b" + subs[i], position, color);
      }
      return description;
    }),
    relations: plate("同余把整数分成不同的类", "每一行收集相同余数的整数，显示的是无限等价类的一段。", "模数 m", [2, 5, 3], (g, m) => {
      const rowHeight = 205 / m;
      for (let remainder = 0; remainder < m; remainder++) {
        const y = 22 + rowHeight * remainder;
        const color = palette[remainder];
        g.box(67, y, 506, rowHeight - 5, color + "19", color + "8a");
        g.label("余 " + remainder, [104, y + (rowHeight - 5) / 2], color);
        const numbers = Array.from({ length: 12 }, (_, i) => i).filter(i => i % m === remainder);
        numbers.forEach((value, i) => {
          const p = [172 + 64 * i, y + (rowHeight - 5) / 2];
          g.dot(p, color + "38", 16);
          g.label(value, p, C.text);
        });
      }
      const members = Array.from({ length: 12 }, (_, i) => i).filter(i => i % m === 1);
      return "模 " + m + " 得到 " + m + " 个类。图中 " + members.join("、") + " 都与 1 同余。";
    }),
    orders: plate("包含关系形成一张格图", "向上的边代表加入一个元素。金色节点给出两个选中集合的最小上界。", "选择集合 B", [0, 7, 2], (g, index) => {
      const maskB = subsets[index][0];
      const join = maskB | 1;
      for (const [a, x, y] of subsets) {
        for (const [b, u, v] of subsets) {
          if ((a & b) === a && [1, 2, 4].includes(a ^ b)) g.path([[x, y], [u, v]], C.dim, 1.4);
        }
      }
      for (const [mask, x, y, name] of subsets) {
        const color = mask === join ? C.sun : mask === 1 || mask === maskB ? C.mint : C.muted;
        g.box(x - 47, y - 17, 94, 34, C.ground, color);
        g.label(name, [x, y], color);
      }
      return "A = {a}，B = " + subsets[index][3] + "。在包含关系下，最小上界为 " + subsets.find(row => row[0] === join)[3] + "。";
    }),
  },

  systems: {
    integers: plate("数系的嵌套", "移动标记，观察表示一个数所需要的最小数系。", "选择数（0–5）", [0, 5, 2], (g, i) => {
      const examples = [["1", 2], ["7", 2], ["−3", 1], ["−8", 1], ["1/2", 0], ["−2/3", 0]];
      const levels = [
        { label: "ℚ", name: "有理数", box: [72, 36, 496, 190], point: [496, 137] },
        { label: "ℤ", name: "整数", box: [93, 56, 330, 150], point: [369, 137] },
        { label: "ℕ", name: "自然数", box: [115, 76, 176, 110], point: [205, 137] },
      ];
      levels.forEach((level, k) => {
        const color = [C.sky, C.mint, C.sun][k];
        g.box(...level.box, color + "18", color);
        g.label(level.label, [level.box[0] + 11, level.box[1] + 14], color, "left", 22);
      });
      const [value, index] = examples[i];
      const level = levels[index];
      g.circle(level.point, 31, C.ground, C.sun, 2.5);
      g.label(value, level.point, C.sun, "center", 24);
      return value + " 所属的最小数系为" + level.name + "（" + level.label + "）。";
    }),
    real: plate("有理区间夹住 √2", "每步折半，用平方大小挑出仍包含 √2 的有理区间。下排放大上一步的区间。", "折半次数", [0, 10, 4], (g, n) => {
      let a = 1, b = 2;
      let parent = [a, b];
      for (let i = 0; i < n; i++) {
        parent = [a, b];
        const mid = (a + b) / 2;
        if (mid * mid < 2) a = mid;
        else b = mid;
      }
      const root = Math.SQRT2;
      const row = ([lo, hi], y, label) => {
        const x = value => mix(87, 553, (value - lo) / (hi - lo));
        g.label(label, [320, y - 45], C.muted);
        g.path([[87, y], [553, y]], C.dim, 3);
        g.path([[x(a), y], [x(b), y]], C.mint, 9);
        g.dot([x(root), y], C.sun, 6);
        g.label(fmt(lo, 5), [87, y + 25], C.text);
        g.label(fmt(hi, 5), [553, y + 25], C.text);
      };
      row([1, 2], 80, "初始区间");
      row(parent, 194, "局部放大");
      return "[" + fmt(a, 6) + "，" + fmt(b, 6) + "] 含有 √2，宽度为 2 的 " + (-n) + " 次方。";
    }),
    complex: plate("复数乘法是平面变换", "金色向量由 z 乘以模为 1 的复数得到。观察方向与长度。", "旋转角（度）", [0, 360, 78, 1], (g, degrees) => {
      const a = Math.PI / 6, angle = degrees * TAU / 360;
      const center = [320, 131], r = 95;
      const before = polar(...center, r, a), after = polar(...center, r, a + angle);
      g.path([[193, 131], [455, 131]], C.dim);
      g.path([[320, 15], [320, 245]], C.dim);
      g.label("Re", [468, 131], C.muted);
      g.label("Im", [344, 28], C.muted);
      g.circle(center, r, null, C.dim, 1.2, DASH);
      g.path(sample(a, a + angle, 60, value => polar(...center, 38, value)), C.sky, 2);
      g.arrow(center, before, C.mint, 2.5);
      g.arrow(center, after, C.sun, 3);
      g.label("z", add(before, [16, 10]), C.mint);
      g.label("zw", add(after, [16, -8]), C.sun);
      return "∠w = " + degrees + "°，|w| = 1，因此 |zw| = |z|。";
    }),
    expansions: plate("0.1 在二进制里的截断", "金色标记是有限位二进制小数，蓝线表示十进制 0.1。", "小数位数", [1, 12, 7], (g, n) => {
      const numerator = Math.floor(2 ** n / 10);
      const bits = numerator.toString(2).padStart(n, "0");
      const approximation = numerator / 2 ** n;
      const p = plot(g, [0, .125, 0, 1], {
        box: [60, 126, 535, 54], xticks: [0, [.0625, "0.0625"], [.1, "0.1"]], xlabel: "", ylabel: "",
      });
      p.v(.1, C.sky, DASH);
      p.dot(.1, .5, C.sky, 5);
      p.dot(approximation, .34, C.sun, 7);
      g.label("0.", [53, 67], C.muted, "center", 23);
      for (let i = 0; i < 12; i++) {
        const x = 82 + i * 42;
        g.box(x, 44, 35, 42, i < n ? "#365245" : "#1d3931", i < n ? C.mint : C.grid);
        if (i < n) g.label(bits[i], [x + 17.5, 65], C.text);
      }
      return "0." + bits + "₂ = " + fmt(approximation, 8) + "，与 0.1 的差为 " + fmt(.1 - approximation, 8) + "。";
    }),
  },
};
