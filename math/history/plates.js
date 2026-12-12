import { orbit } from "../lab/math.js";

// One small, self-contained mathematical drawing for each essay.
// SVG coordinates follow the screen. Each plate supplies its own plain-text description.
const gold = "#f4ca85", blue = "#7ddee0", white = "#fcf5e7", dim = "#93abc4", ink = "#101f32";
const { PI, sin, cos } = Math;
const range = n => Array.from({ length: n }, (_, i) => i);
const pt = (x, y) => x.toFixed(2) + "," + y.toFixed(2);
const polar = (x, y, r, a) => pt(x + r * cos(a), y + r * sin(a));
const line = (d, color = dim, width = 1.4, extra = "") =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" ${extra}/>`;
const dot = (x, y, r, fill = gold, stroke = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
const txt = (x, y, s, color = white, size = 16) =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}">${s}</text>`;
const guide = (d, color = dim) => line(d, color, 1, 'stroke-dasharray="3 4" opacity=".65"');
const wave = (n, f, color, w) => line("M" + range(n + 1).map(i => f(i / n)).join("L"), color, w);
const arrow = (x, y, angle, color) =>
  line(`M${polar(x, y, 7, angle - .55)}L${pt(x, y)}L${polar(x, y, 7, angle + .55)}`, color, 2);
const frames = {
  galois(s) {
    const a = s ? blue : gold, b = s ? gold : blue;
    const art = [73, 247].map((x, i) => {
      const color = i ? b : a;
      return dot(x, 94, 39, "none", "#384e64") + dot(x, 94, 32, ink, color) +
        txt(x, 101, i ? "√2" : "−√2", color, 21) + dot(x, 55, 3, color);
    }).join("") + line("M92 51Q160 2 228 51", a, 1.7) + arrow(228, 51, PI + .62, a)
      + line("M228 137Q160 186 92 137", b, 1.7) + arrow(92, 137, .62, b)
      + txt(160, 100, "x² = 2", white, 19) + txt(160, 55, "σ", a, 17) + txt(160, 147, "σ", b, 17);
    return [art, s ? "金色的点到了 √2，蓝色的点到了 −√2。两数的平方仍然都是 2。" : "在有理数域上看 x² = 2。金色的点从 −√2 出发，蓝色的点从 √2 出发。", "交换两个根", 2];
  },
  calculus(s) {
    const d = s ? 60 : 30;
    const art = line("M23 139H297 M66 16V153", "#8199ac", 1)
      + guide("M66 103H158V139") + txt(289, 154, "x", dim, 13) + txt(52, 23, "y", dim, 13)
      + wave(90, t => { const x = 2.2 * t - .42; return pt(66 + 92*x, 139 - 36*x*x); }, blue, 2.4)
      + line("M98.2 149.8L260.12 23.08", gold, 1.7) + dot(158, 103, 4, white)
      + txt(126, 84, "(1, 1)", white, 14) + txt(224, 30, "y = x²", blue, 15)
      + line(`M158 103h${d}v${-d*72/92}`, white, 1.5)
      + txt(160, 177, s ? "dy/dx = 4/2 = 2" : "dy/dx = 2/1 = 2", gold, 19);
    return [art, s ? "经过同一点，横向速度变成 2，纵向速度变成 4。金色切线没有动。" : "经过 (1, 1) 时，横向速度为 1，纵向速度为 2。白线段表示这两个速度分量。", s ? "恢复原速" : "把速度加倍", 2];
  },
  liu(s) {
    const n = 6 * 2 ** s, point = i => polar(99, 95, 68, i * 2 * PI / n);
    const art = dot(99, 95, 68, "none", blue)
      + line("M" + range(n).map(point).join("L") + "Z", gold, 1.8, 'fill="#eec57c10"')
      + guide(`M${point(0)}L99 95L${point(1)}`) + dot(99, 95, 2.4, white)
      + txt(238, 72, "n = " + n, blue, 21) + line("M196 90H280", dim, 1)
      + txt(238, 121, (n * sin(PI/n)).toFixed(5), gold, 22);
    return [art, `单位圆内接正 ${n} 边形的半周长是 ${(n * sin(PI/n)).toFixed(5)}，圆的半周长是 π。`, s === 4 ? "回到六边形" : "边数翻倍", 5];
  },
  yang(s) {
    const x = (n, k) => 160 + (k - n/2)*38, y = n => 24 + 24*n;
    const col = [3, 2, 1][s];
    let row = [1], art = "";
    for (let n = 0; n <= 6; n++) {
      row.forEach((v, k) => {
        const parent = n === 5 && (k === col || k === col-1), child = n === 6 && k === col;
        if (parent) art += line(`M${x(n,k)} 149 L${x(6,col)} 156`, gold);
        if (child) art += dot(x(n,k), 163, 16, "#674827", gold);
        art += txt(x(n,k), y(n), v, parent ? gold : child ? white : n === 6 ? blue : dim, 15);
      });
      row = [...row, 0].map((v, k) => v + (row[k-1] || 0));
    }
    return [art, ["10 + 10 = 20", "5 + 10 = 15", "1 + 5 = 6"][s] + "。把上一行相邻的两个数相加，就得到了它们下方的数。", "换一组相邻数", 3];
  },
  halley(s) {
    const c = [61, 33, 0][s], a = 70, b = Math.sqrt(a*a - c*c), x = 160 + a*cos(-1.16), y = 86 + b*sin(-1.16);
    const art = `<ellipse cx="160" cy="86" rx="${a}" ry="${b}" stroke="${blue}" stroke-width="1.8"/>`
      + guide("M44 86H276") + line(`M${160-c} 86L${pt(x,y)}L${160+c} 86`, gold)
      + dot(160 + c, 86, 3.5, blue) + dot(160 - c, 86, 11, "#ffc25b30") + dot(160 - c, 86, 6)
      + dot(x, y, 4, white) + txt(160, 180, "e = " + (c/a).toFixed(2), blue, 15);
    return [art, c ? "太阳在金色焦点上。偏心率 e 约为 " + (c/a).toFixed(2) + "。两个焦点越近，轨道越圆。" : "两焦点重合，偏心率 e 为零。太阳与圆心重合。", c ? "把焦点移近" : "拉开两个焦点", 3];
  },
  euler(s) {
    const nodes = [[160, 102], [57, 146], [263, 146], [160, 31]];
    let art = line("M57 146L160 31L263 146 M160 31V102 M160 102Q120 148 57 146 M160 102Q200 148 263 146 M160 102Q214 101 263 146", blue, 2);
    if (!s) art += line("M160 102Q106 101 57 146", gold, 2.6);
    nodes.forEach(([x, y], i) => {
      const odd = !s || i > 1, color = odd ? gold : blue;
      art += dot(x, y, 18, ink, color) + txt(x, y + 6, "ABCD"[i], color, 18)
        + txt(x + [0,-30,30,30][i], y + (i ? 6 : 36), (i ? 3 : 5) - (odd ? 0 : 1), color, 15);
    });
    return [art, s ? "只剩 C 和 D 的桥头数是奇数。试试从 C 走到 D，答案里有一条路线。" : "圆点是陆地，线是桥。A 连着 5 座桥，其余各连着 3 座，四处的桥头数都是奇数。", s ? "放回这座桥" : "拆去一座 A–B 桥", 2];
  },
  germain(s) {
    const p = [11, 7, 23, 13][s], q = 2*p + 1, prime = s % 2 === 0;
    const art = dot(74, 87, 40, ink, blue) + txt(74, 95, p, blue, 27)
      + line("M123 87H197", gold) + arrow(197, 87, PI, gold)
      + txt(160, 73, "× 2 + 1", white, 15) + dot(246, 87, 40, ink, gold)
      + txt(246, 95, q, gold, 27) + txt(74, 154, "p", blue, 18)
      + txt(246, 154, prime ? "2p + 1" : "3 × " + q/3, gold, 18);
    return [art, prime ? `${p} 和 ${q} 都是素数，${p} 是热尔曼素数。` : `${p} 是素数，${q} 却能被 3 整除。${p} 没通过第二关。`, "换一个素数", 4];
  },

  fourier(s) {
    const t = [0, .1, .3, .8][s], a = Math.exp(-t), b = .35 * Math.exp(-9*t);
    const plot = (u, v, color, width) => wave(110, r => {
      const x = PI*r;
      return pt(26 + 268*r, 141 - 108*(u*sin(x) + v*sin(3*x)));
    }, color, width);
    const art = line("M26 18V141H294", dim, 1)
      + txt(26, 158, "0", dim, 14) + txt(294, 158, "π", dim, 15)
      + plot(1, .35, "#46586b", 1) + plot(a, 0, blue, 1.3) + plot(a, b, gold, 2.4)
      + txt(160, 175, `${a.toFixed(2)} sin x + ${b.toFixed(4)} sin 3x`, white, 16);
    return [art, `t = ${t} 时，金线是温度，青线是其中衰减较慢的基频分量。第三次谐波的系数为 0.35e⁻⁹ᵗ。`, s === 3 ? "重新加热" : "继续冷却", 4];
  },
  hamilton(s) {
    const points = range(3).map(i => {
      const a = i * 2*PI / 3 - PI/2;
      return [160 + 74*cos(a), 99 + 74*sin(a)];
    });
    let art = "";
    points.forEach(([x, y], i) => {
      const [u, v] = points[(i + (s ? 2 : 1)) % 3];
      const angle = Math.atan2(y-v, x-u);
      art += line(`M${polar(x,y,26,angle+PI)}L${polar(u,v,26,angle)}`, blue, 1.8)
        + arrow(u + 26*cos(angle), v + 26*sin(angle), angle, blue)
        + dot(x, y, 18, ink, gold) + txt(x, y+6, "ijk"[i], gold, 20);
    });
    art += txt(160, 104, s ? "ji = −k" : "ij = k", white, 17) + txt(160, 181, "i² = j² = k² = ijk = −1", dim, 16);
    return [art, s ? "逆行，交换乘数的先后，ji = −k。" : "顺行，两个相邻单位相乘，得到下一个单位，ij = k。", "交换乘法次序", 2];
  },
  noether(s) {
    const angle = [0, 45, 90, 135][s];
    const ellipse = `<ellipse cx="176" cy="82" rx="56" ry="${Math.sqrt(56**2-16**2)}"/>`;
    const art = guide("M58 82H262M160 8V156") + `<g stroke="#667989" stroke-dasharray="3 4">${ellipse}</g>`
      + `<g transform="rotate(${-angle} 160 82)" stroke="${blue}" stroke-width="1.6">${ellipse}`
      + line("M232 82H160", gold, 1.5) + arrow(194, 82, 0, gold)
      + dot(232, 82, 5, white) + "</g>" + dot(160, 82, 5)
      + txt(160, 178, "θ = " + angle + "°", gold, 17);
    return [art, "把整套运动绕力心转过 " + angle + "°。力仍指向同一点，力矩仍为零。虚线椭圆标出了起始方向。", s === 3 ? "回到原方向" : "旋转 45°", 4];
  },
  taxi(s) {
    function cube(x, n, color) {
      const r = 4.6 * n, v = 2.3 * n, h = 5.15 * n, y = 136 - v;
      const top = `M${x-r} ${y-h}l${r} ${-v}l${r} ${v}l${-r} ${v}Z`;
      const sides = `M${x-r} ${y-h}v${h}l${r} ${v}l${r} ${-v}v${-h}l${-r} ${v}Z`;
      let art = line(sides, color, 1, `fill="${color}" fill-opacity=".13"`)
        + line(top, color, 1, `fill="${color}" fill-opacity=".38"`) + line(`M${x} 136v${-h}`, color, 1);
      for (let j = 1; j < n; j++) {
        const u = r*j/n, w = v*j/n;
        const lines = `M${x-u} ${136-w}v${-h}l${r} ${-v} M${x+u} ${136-w}v${-h}l${-r} ${-v} M${x-r} ${y-h*j/n}l${r} ${v}l${r} ${-v}`;
        art += line(lines, color, .55, 'opacity=".58"');
      }
      return art;
    }
    const a = s ? 9 : 1, b = s ? 10 : 12;
    const art = cube(83, a, blue) + cube(228, b, gold) + txt(155, 107, "+", dim, 23)
      + txt(160, 171, `${a}³ + ${b}³ = 1729`, white, 21);
    return [art, `两个立方体加起来，共有 ${a**3} + ${b**3} = 1729 个单位小方块。`, "换一种拆法", 2];
  },
  weather(s) {
    const t = [12, 4, 8][s];
    const trace = (x, color, width) => {
      const data = orbit(x, 8, 27, t*100);
      return wave(t*40, r => pt(21 + 278*r, 87 - 3.4*data[Math.round(r*t*100)][0]), color, width);
    };
    const art = line("M21 13V158H299", dim, 1) + guide("M21 87H299")
      + trace(-8, blue, 2.1) + trace(-7.999, gold, 1.2)
      + txt(21, 176, "0", dim, 14) + txt(289, 176, "t = " + t, white, 14)
      + txt(38, 22, "x", dim, 14);
    return [art, `两次计算的 x 初值为 −8 和 −7.999。横轴是模拟时间，右端为 ${t}，纵轴是各自的 x 坐标。`, s === 0 ? "只看前 4 个时间单位" : "延长 4 个时间单位", 3];
  }
};

export function plate(id, step = 0) {
  const [drawing, caption, action, steps] = frames[id](step);
  const svg = `<svg viewBox="0 0 320 190" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Georgia, 'Cambria Math', serif" text-anchor="middle">${drawing}</svg>`;
  return { svg, caption, action, steps };
}
