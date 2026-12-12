export const tau = Math.PI * 2;
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// The step is in simulation time, independent of rendering speed.
export function orbit(x, y, z, steps) {
  const field = (a, b, c) => [10 * (b - a), a * (28 - c) - b, a * b - 8 * c / 3];
  const result = [];
  for (let i = 0; i <= steps; i++) {
    result.push([x, y, z]);
    const k = field(x, y, z);
    const l = field(x + k[0] / 200, y + k[1] / 200, z + k[2] / 200);
    const m = field(x + l[0] / 200, y + l[1] / 200, z + l[2] / 200);
    const n = field(x + m[0] / 100, y + m[1] / 100, z + m[2] / 100);
    const step = j => (k[j] + 2 * l[j] + 2 * m[j] + n[j]) / 600;
    x += step(0);
    y += step(1);
    z += step(2);
  }
  return result;
}

export function positions(scene) {
  if (scene.delta !== scene.p.delta) {
    scene.delta = scene.p.delta;
    scene.compare = orbit(-8 + scene.delta, 8, 27, 2000);
  }
  scene.base ??= orbit(-8, 8, 27, 2000);
  const index = Math.round(scene.p.time * 100);
  const a = scene.base[index], b = scene.compare[index];
  return { a, b, index, distance: Math.hypot(...a.map((v, i) => v - b[i])) };
}

// Resample a closed stroke by arc length. Fast pointer movements otherwise get
// disproportionately little space in the reconstruction.
function resample(stroke, size) {
  const loop = [...stroke, stroke[0]];
  const lengths = [0];
  for (let i = 1; i < loop.length; i++) {
    const dx = loop[i][0] - loop[i - 1][0], dy = loop[i][1] - loop[i - 1][1];
    lengths.push(lengths[i - 1] + Math.hypot(dx, dy));
  }
  let j = 1;
  return Array.from({ length: size }, (_, i) => {
    const s = i * lengths.at(-1) / size;
    while (s > lengths[j]) j++;
    const ratio = (s - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1);
    return loop[j - 1].map((v, k) => v + ratio * (loop[j][k] - v));
  });
}

export function decompose(stroke) {
  const n = 256;
  const samples = resample(stroke, n);
  const coefficients = Array.from({ length: n }, (_, j) => {
    const freq = j > n / 2 ? j - n : j;
    let re = 0, im = 0;
    for (let i = 0; i < n; i++) {
      const t = tau * freq * i / n;
      const [x, y] = samples[i];
      re += x * Math.cos(t) + y * Math.sin(t);
      im += y * Math.cos(t) - x * Math.sin(t);
    }
    return { freq, radius: Math.hypot(re, im) / n, angle: Math.atan2(im, re) };
  });
  const center = coefficients.shift();
  coefficients.sort((a, b) => b.radius - a.radius);
  return { center, coefficients, samples };
}

export function fourierPoint(spectrum, count, t, draw) {
  const { center, coefficients } = spectrum;
  let x = center.radius * Math.cos(center.angle), y = center.radius * Math.sin(center.angle);
  for (let i = 0; i < count; i++) {
    const { radius, freq, angle } = coefficients[i];
    const nextX = x + radius * Math.cos(freq * t + angle);
    const nextY = y + radius * Math.sin(freq * t + angle);
    if (draw) draw(x, y, radius, nextX, nextY);
    x = nextX;
    y = nextY;
  }
  return [x, y];
}

export function reading(s) {
  const p = s.p;
  switch (s.id) {
    case "lorenz":
      return "两点距离  " + positions(s).distance.toFixed(5);
    case "mobius":
      return p.twists % 2 ? "1 条边界　走 2 圈回到起点" : "2 条边界　走 1 圈回到起点";
    case "seeds":
      return "每圈约 " + (360 / p.angle).toFixed(4) + " 个转角";
    case "fourier":
      return "256 个采样点　" + p.terms + " 个旋转向量";
    case "matrix": {
      const det = 1 - p.a * p.b;
      const flat = Math.abs(det) < 1e-9;
      return "det = " + (flat ? 0 : det).toFixed(4) + "　秩 = " + (flat ? 1 : 2);
    }
    case "flux":
      return "散度 " + (2 * p.source).toFixed(2) + "　净通量 " + (tau * p.source * p.radius ** 2).toFixed(3);
    case "chords":
      return "第 7 点 → 第 " + (7 * p.factor % p.points) + " 点";
    case "julia":
      return "c = " + p.re.toFixed(3) + (p.im < 0 ? " − " : " + ") + Math.abs(p.im).toFixed(3) + "i";
  }
}
