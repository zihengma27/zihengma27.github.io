import { tau, clamp, orbit, positions, decompose, fourierPoint } from "./math.js";

const gold = "#ffce86", cyan = "#82edff";
const { sin, cos, PI, min, max, sqrt } = Math;

function dot(c, x, y, r, color) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = color;
  c.fill();
}

function line(c, x, y, u, v, color, width = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function ring(c, x, y, r, color, width = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function glow(c, x, y, r, color, opacity = 1) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(.32, color + "55");
  light.addColorStop(1, color + "00");
  c.save();
  c.globalAlpha *= opacity;
  c.fillStyle = light;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}

function light(c, x, y, r, color) {
  glow(c, x, y, r * 6, color, .9);
  dot(c, x, y, r * 1.26, color);
  dot(c, x, y, r * .74, "#fffef1");
}

// Keep fine static lines on a separate surface. The moving tracers cost only
// a few hundred points per frame even with a long trajectory behind them.
function layer(view, scene, key, draw) {
  const { c, w, h, dpr, mode } = view;
  const id = [mode, w, h, dpr, ...key].join(":");
  if (scene.layerId !== id) {
    const image = document.createElement("canvas");
    image.width = c.canvas.width;
    image.height = c.canvas.height;
    const ctx = image.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, image.width / 2, image.height / 2);
    draw(ctx);
    scene.layer = image;
    scene.layerId = id;
  }
  c.drawImage(scene.layer, -w / 2, -h / 2, w, h);
}

function randomSource() {
  let seed = 177013;
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function axes(c, map) {
  c.save();
  c.font = "italic 14px Georgia, serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (const [x, y, z, name] of [[37, 0, 0, "x"], [0, 38, 0, "y"], [0, 0, 29, "z"]]) {
    const pt = k => map([x * k, y * k, z * k + 24]);
    const [x1, y1] = pt(1);
    const density = c.getTransform().a;
    const extent = min(1, (c.canvas.width / density / 2 - 32) / Math.abs(x1),
      (c.canvas.height / density / 2 - 32) / Math.abs(y1));
    const [a, b] = pt(-extent), [u, v] = pt(extent);
    line(c, a, b, u, v, "#a4c4e157", .75);
    const t = Math.atan2(v - b, u - a);
    for (let i = -9; i < 10; i++) {
      const [px, py] = pt(extent * i / 10);
      const d = i % 5 ? 1.8 : 3;
      line(c, px - d * sin(t), py + d * cos(t), px + d * sin(t), py - d * cos(t), "#bddafa5c", .7);
    }
    c.fillStyle = "#c4d9f1bd";
    c.fillText(name, u + 13 * cos(t), v + 13 * sin(t));
  }
  c.restore();
}

let attractor;
function lorenz(view, s) {
  const { c, w, h, card, cover } = view;
  const angle = .84 + s.yaw, tilt = .67 + s.pitch;
  // Allow the wings to rotate edge-on without running out of headroom.
  const height = 48 + 14 * Math.abs(sin(s.yaw)) + 10 * Math.abs(sin(s.pitch));
  const zoom = min(w / 69, h / height) * (card ? 1.15 : 1);
  const ct = cos(tilt), st = sin(tilt), ca = cos(angle), sa = sin(angle);
  const roll = -.18;
  const map = ([x, y, z]) => {
    const a = (x * ca + y * sa) * zoom;
    const b = ((x * sa - y * ca) * st - (z - 24) * ct) * zoom;
    return [a * cos(roll) - b * sin(roll), a * sin(roll) + b * cos(roll)];
  };
  attractor ??= orbit(-8, 8, 27, 19500).slice(500);
  layer(view, s, [angle, tilt], ctx => {
    const rand = randomSource();
    const path = s.path = attractor.map(map);
    if (!card) axes(ctx, map);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < path.length; i += 105) {
      const [x, y] = path[i];
      glow(ctx, x, y, zoom * (6 + 5 * rand()), x < 0 ? "#1477ce" : "#d27a2e", .042);
    }
    const ink = ctx.createLinearGradient(-zoom * 27, 0, 27 * zoom, 0);
    for (const [at, color] of [[0, "#64bcff"], [.28, "#46cedf"], [.47, "#92eaff"],
      [.56, "#eedac1"], [.75, "#ff9e4b"], [1, "#ffda9d"]]) ink.addColorStop(at, color);
    ctx.strokeStyle = ink;
    ctx.lineJoin = "round";
    for (let i = 1; i < path.length; i += 92) {
      ctx.beginPath();
      ctx.moveTo(...path[i - 1]);
      const last = min(path.length - 1, i + 91);
      for (let j = i; j < last; j++) {
        const [x, y] = path[j], [nx, ny] = path[j + 1];
        ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
      }
      ctx.lineTo(...path[last]);
      ctx.lineWidth = card ? .48 : .42 + rand() * .56;
      ctx.globalAlpha = (.1 + .55 * rand() ** 2) * (cover ? 1 : .51);
      ctx.stroke();
    }
    ctx.fillStyle = ink;
    for (let i = 0; i < 6200; i++) {
      const [x, y] = path[Math.floor(rand() * path.length)];
      const d = (rand() ** 3 * 10 + .6) * zoom;
      const r = rand() ** 3 + .28;
      ctx.globalAlpha = rand() * .89;
      ctx.fillRect(x + (rand() - .5) * d, y + (rand() - .5) * d, r, r);
    }
    ctx.globalAlpha = 1;
  });

  if (cover) {
    const rand = randomSource();
    const path = s.path;
    c.globalCompositeOperation = "lighter";
    for (let j = 0; j < (card ? 64 : 430); j++) {
      const k = (rand() * (path.length - 300) + s.elapsed * 35) % (path.length - 40) + 30;
      const i = Math.floor(k);
      const [x, y] = path[i], [u, v] = path[i + 1];
      const a = x + (u - x) * (k - i), b = y + (v - y) * (k - i);
      const color = x < 0 ? cyan : gold;
      if (j < 13) {
        for (let l = 0; l < 20; l++) {
          c.globalAlpha = .77 * (1 - l / 20);
          line(c, ...(l ? path[i - l + 1] : [a, b]), ...path[i - l], color, 1.3);
        }
        c.globalAlpha = 1;
        light(c, a, b, card ? .8 : 1.45, color);
      } else {
        c.globalAlpha = .42 + rand() * .56;
        dot(c, a, b, rand() * 1.05 + .32, color);
      }
    }
    return;
  }
  const { index, a, b } = positions(s);
  for (const [points, pos, ink] of [[s.base, a, cyan], [s.compare, b, gold]]) {
    let prev = map(pos);
    for (let i = 1; i <= min(index, 188); i++) {
      const next = map(points[index - i]);
      c.globalAlpha = .98 * (1 - i / 190);
      line(c, ...prev, ...next, ink, 2.4);
      prev = next;
    }
    c.globalAlpha = 1;
    light(c, ...map(pos), 4, ink);
  }
}

function mobius(view, s) {
  const { c, w, h, card } = view;
  const { twists, width } = s.p;
  const scale = min(w / 3.32, h / (2.33 + .92 * Math.abs(sin(s.pitch)))) * (card ? 1.13 : 1);
  const pitch = -.48 + s.pitch, yaw = -.55 + s.yaw;
  function map(u, v) {
    const r = 1 + v * cos(twists * u / 2);
    const x = scale * r * cos(u + yaw), y = scale * r * sin(u + yaw);
    const z = scale * v * sin(twists * u / 2);
    const b = y * sin(pitch) - z * cos(pitch);
    return [x * .97 + b * .24, -x * .24 + b * .97, y * cos(pitch) + z * sin(pitch)];
  }
  const n = card ? 80 : 112, m = card ? 13 : 19;
  layer(view, s, [twists, width, yaw, pitch], ctx => {
    const rows = Array.from({length: n + 1}, (_, i) =>
      Array.from({length: m + 1}, (_, j) => map(tau * i / n, width * (2 * j / m - 1))));
    const tiles = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const corners = [rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]];
      tiles.push({ corners, j, z: corners.reduce((a, b) => a + b[2], 0) / (4 * scale) });
    }
    for (const { corners, j, z } of tiles.sort((a, b) => a.z - b.z)) {
      ctx.beginPath();
      for (const p of corners) ctx.lineTo(p[0], p[1]);
      ctx.closePath();
      const hue = 261 + 19 * z + 13 * sin(j * PI / m);
      ctx.fillStyle = "hsl(" + hue + " 56% " + (26 + 13 * z) + "%)";
      ctx.strokeStyle = "hsla(" + hue + " 95% " + (72 + 13 * z) + "% / .72)";
      ctx.lineWidth = card ? .58 : .85;
      ctx.fill();
      ctx.stroke();
      if (j === 0 || j === m - 1) {
        const [a, b] = j === 0 ? corners : corners.slice(2);
        line(ctx, a[0], a[1], b[0], b[1], j && !(twists % 2) ? cyan : "#ffd4ed", 1.55);
      }
    }
  });
  const u = s.elapsed * .88;
  const [x, y] = map(u, width);
  light(c, x, y, card ? 1.7 : 4, twists % 2 ? gold : cyan);
}

function seeds(view, s) {
  const { c, w, h, card } = view;
  const { count, angle } = s.p;
  const radius = min(w, h) * (card ? .68 : .46);
  const size = radius / sqrt(count);
  layer(view, s, [count, angle], ctx => {
    const rand = randomSource();
    for (let i = count - 1; i >= 0; i--) {
      const a = i * angle * PI / 180, r = sqrt(i) * size;
      const x = cos(a) * r, y = sin(a) * r;
      const lightness = 46 + rand() * 23 + 16 * sin(i / count * 9);
      const color = "hsl(" + (24 + i / count * 22) + " 89% " + lightness + "%)";
      dot(ctx, x, y, size * .76, "#d7752680");
      dot(ctx, x, y, size * .59, color);
      dot(ctx, x - size * .15, y - size * .16, size * .24, "#fff4c38a");
    }
  });
  if (card) return;
  const i = Math.floor(s.elapsed * 6) % (count - 1);
  for (const k of [i, i + 1]) {
    const a = k * angle * PI / 180, r = sqrt(k) * size;
    const x = cos(a) * r, y = sin(a) * r;
    line(c, 0, 0, x, y, "#fff7c0af", 1.2);
    light(c, x, y, min(4, size * .65), "#ffe5ac");
  }
}

function chords(view, s) {
  const { c, w, h, card } = view;
  const { points, factor } = s.p;
  const r = min(w, h) * (card ? .469 : .44);
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < points; i++) {
    const a = i / points * tau, b = a * factor;
    const x = r * sin(a), y = -r * cos(a);
    const color = "hsl(" + (320 + 42 * sin(a)) + " 93% 62%)";
    c.globalAlpha = .58;
    dot(c, x, y, card ? 1 : 1.65, color);
    c.globalAlpha = clamp(125 / points, .23, .75);
    line(c, x, y, r * sin(b), -r * cos(b), color, card ? .55 : 1.1);
  }
}

function flux({c, w, h, card}, s) {
  const { source, spin, radius } = s.p;
  const size = min(w, h) * (card ? .54 : .43);
  const rand = randomSource();
  c.globalCompositeOperation = "lighter";
  const rings = card ? 660 : 1140;
  for (let i = 0; i < rings; i++) {
    const logStart = -3 * rand();
    const phase = rand() * tau;
    const color = i % 6 ? "#41e2ce" : "#ffe395";
    const speed = s.elapsed * .45;
    let prev;
    for (let k = 0; k < 9; k++) {
      const t = speed - k * .032;
      // Wrap at the field edge in log radius so particles follow dr/dt = a r.
      const logR = logStart + source * t;
      const r = size * 1.65 * Math.exp(logR - Math.ceil(logR / 3) * 3);
      const a = phase + t * spin;
      const x = r * cos(a), y = -r * sin(a);
      const weight = min(1, r / size * 1.8);
      if (k === 0) {
        c.globalAlpha = weight * .79;
        dot(c, x, y, .97, color);
      }
      else if (Math.abs(r - prev.r) < size * .1) {
        c.globalAlpha = .42 * weight * (1 - k / 9);
        line(c, prev.x, prev.y, x, y, color, card ? .74 : 1.25);
      }
      prev = {x, y, r};
    }
  }
  c.globalAlpha = 1;
  ring(c, 0, 0, size * radius, gold, 1.6);
  if (!card) for (let i = 0; i < 12; i++) {
    const x = cos(i * tau / 12) * size * radius, y = sin(i * tau / 12) * size * radius;
    arrow(c, x, y, x + (source * x + spin * y) * .22, y + (source * y - spin * x) * .22, gold, 1.6);
  }
}

function arrow(c, x, y, a, b, color, width) {
  const t = Math.atan2(b - y, a - x);
  const length = min(width * 5, Math.hypot(b - y, a - x) * .52);
  line(c, x, y, a, b, color, width);
  for (const angle of [t + .48, t - .48]) {
    line(c, a, b, a - length * cos(angle), b - length * sin(angle), color, width);
  }
}

function matrix({c, w, h, card}, s) {
  const {a, b} = s.p;
  const k = min(min(w, h) * (card ? .295 : .225), .455 * w / (1 + Math.abs(a)), .455 * h / (1 + Math.abs(b)));
  const map = (x, y) => [k * (x + y * a), -k * (x * b + y)];
  for (let j = -8; j <= 8; j += .5) {
    line(c, j * k, -h, j * k, h, "#c3c9ff26");
    line(c, -w, j * k, w, j * k, "#c3c9ff26");
    line(c, ...map(-12, j), ...map(12, j), "#778fff78", .94);
    line(c, ...map(j, -12), ...map(j, 12), "#dd93ff82", .94);
  }
  c.fillStyle = "#a486ff60";
  c.strokeStyle = "#c5acff";
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(...map(1, 0));
  c.lineTo(...map(1, 1));
  c.lineTo(...map(0, 1));
  c.closePath();
  c.fill();
  c.stroke();
  arrow(c, 0, 0, ...map(1, 0), gold, 3);
  arrow(c, 0, 0, ...map(0, 1), cyan, 3);
  dot(c, 0, 0, 3, "white");
}

// One pixel in the complex plane uses the same scale on both axes.
export function complexScale(w, h, zoom) {
  return min(w / 3.45, h / 2.55) * zoom;
}

function julia({ c, w, h, card }, s) {
  const { re, im, zoom } = s.p;
  const scale = complexScale(w, h, card ? 1.48 : zoom);
  const ratio = min(card ? 1.7 : (s.moving ? .55 : 1.5), sqrt(1150000 / (w * h)));
  const canvas = document.createElement("canvas");
  const nx = canvas.width = Math.ceil(w * ratio), ny = canvas.height = Math.ceil(h * ratio);
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(nx, ny);
  const data = image.data, limit = card ? 100 : 140 + Math.floor(zoom / 2);
  const palette = [[5, 14, 31], [9, 45, 69], [15, 106, 122], [60, 207, 190], [244, 255, 216], [98, 220, 206], [10, 70, 107], [5, 14, 31]];
  let index = 0;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      let x = (i - nx / 2) / (ratio * scale) + s.cx;
      let y = (ny / 2 - j) / (ratio * scale) + s.cy;
      let n = 0;
      while (n < limit && x * x + y * y <= 4) {
        const tmp = x * x - y * y + re;
        y = 2 * x * y + im;
        x = tmp;
        n++;
      }
      if (n < limit) {
        // Iterate beyond the escape test before estimating the fractional count.
        while (x * x + y * y < 256) {
          const tmp = x * x - y * y + re;
          y = 2 * x * y + im;
          x = tmp;
          n++;
        }
      } else n = -1;
      const level = n < 0 ? 0 : (0.1 + Math.log(max(1, 1 + n - Math.log2(Math.log(Math.hypot(x, y))))) * 1.45) % 7;
      const k = Math.floor(level);
      for (let channel = 0; channel < 3; channel++) {
        data[index++] = palette[k][channel] + (level - k) * (palette[k + 1][channel] - palette[k][channel]);
      }
      data[index++] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  c.drawImage(canvas, -w / 2, -h / 2, w, h);
}

const heart = Array.from({length: 256}, (_, i) => {
  const t = i * tau / 256;
  return [16 * sin(t) ** 3 / 40, (13 * cos(t) - 5 * cos(2*t) - 2 * cos(3*t) - cos(4*t) + 2) / 40];
});

function fourier({ c, w, h, card }, s) {
  const stroke = s.drawing || s.stroke || heart;
  let size = min(w, h) * (card ? 1.06 : 1);
  if (s.extent && !s.drawing) size = min(size, w / s.extent.x, h / s.extent.y);
  c.scale(size, -size);
  c.beginPath();
  for (const pt of stroke) c.lineTo(...pt);
  c.lineWidth = 1.4 / size;
  c.strokeStyle = s.drawing ? gold : "#bcdaff72";
  if (!s.drawing) {
    c.closePath();
    c.setLineDash([3 / size, 4 / size]);
  }
  c.stroke();
  c.setLineDash([]);
  if (s.drawing) return;
  s.spectrum ??= decompose(stroke);
  const { terms } = s.p;
  if (s.lastTerms !== terms) {
    s.lastTerms = terms;
    s.curve = Array.from({length: 513}, (_, i) => fourierPoint(s.spectrum, terms, i * tau / 512));
  }
  const t = card ? 5.22 : (s.elapsed + 1.85) % tau;
  const end = fourierPoint(s.spectrum, terms, t, (x, y, r, a, b) => {
    ring(c, x, y, r, "#8accffc4", 1 / size);
    line(c, x, y, a, b, cyan, 1.3 / size);
    dot(c, x, y, 1.8 / size, "#ddfeff");
  });
  c.lineWidth = 2.4 / size;
  c.strokeStyle = gold;
  c.shadowBlur = 10;
  c.shadowColor = "#ff861d";
  c.beginPath();
  for (let i = 0; i <= t * 512 / tau; i++) c.lineTo(...s.curve[i]);
  c.lineTo(...end);
  c.stroke();
  c.shadowBlur = 0;
  light(c, ...end, 3.2 / size, gold);
}

const renderers = { lorenz, julia, mobius, fourier, seeds, flux, chords, matrix };

export function render(canvas, scene, mode) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const card = mode === "card";
  const dpr = min(max(window.devicePixelRatio, 1.25), 2, sqrt(2400000 / (w * h)));
  const width = Math.round(w * dpr), height = Math.round(h * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const c = canvas.getContext("2d");
  c.clearRect(0, 0, width, height);
  c.save();
  c.setTransform(dpr, 0, 0, dpr, width / 2, height / 2);
  renderers[scene.id]({ c, w, h, dpr, card, cover: mode !== "lab", mode }, scene);
  c.restore();
}
