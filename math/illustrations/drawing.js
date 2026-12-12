export const W = 640;
export const H = 260;
export const TAU = 2 * Math.PI;
export const DASH = [6, 5];
export const C = {
  ground: "#122b27",
  grid: "#284740",
  dim: "#66877b",
  muted: "#b7cbbf",
  text: "#f3f6e5",
  mint: "#8ee1b4",
  sun: "#ffdc69",
  pink: "#ff9c8c",
  sky: "#a1c9fa",
  lilac: "#cbb6fc",
};
export const palette = [C.mint, C.sun, C.sky, C.pink, C.lilac];
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const mix = (a, b, t) => a + (b - a) * t;
export const add = (a, b) => a.map((value, axis) => value + b[axis]);
export const scale = (point, k) => point.map(value => value * k);
export const mod = (n, m) => ((n % m) + m) % m;
export const fmt = (value, digits = 2) => String(Number(value.toFixed(digits)));
export const sample = (from, to, steps, at) => Array.from({ length: steps + 1 }, (_, i) => at(mix(from, to, i / steps)));
export const polar = (x, y, r, angle) => [x + r * Math.cos(angle), y - r * Math.sin(angle)];

export function cubeFaces(r = 1) {
  const vertices = [[-r,-r,-r],[r,-r,-r],[r,r,-r],[-r,r,-r],[-r,-r,r],[r,-r,r],[r,r,r],[-r,r,r]];
  return [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]
    .map(face => face.map(index => vertices[index]));
}

// The range describes [minimum, maximum, opening value, increment].
export function plate(title, caption, parameter, range, draw, spatial = false) {
  const [min, max, value, step = 1] = range;
  return { title, caption, parameter, min, max, value, step, draw, spatial };
}

export class Board {
  constructor(canvas, spatial = false, { width: sceneWidth = W, height: sceneHeight = H } = {}) {
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(box.width * ratio));
    const height = Math.max(1, Math.round(box.height * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    this.ctx = canvas.getContext("2d");
    // Spatial models are centered, so a tall, narrow viewport can use more of its height.
    const canvasSpan = spatial ? sceneWidth * 0.76 : sceneWidth;
    const zoom = Math.min(width / canvasSpan, height / sceneHeight);
    this.minimumText = 12 * ratio / zoom;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.fillStyle = C.ground;
    this.ctx.fillRect(0, 0, width, height);
    this.ctx.setTransform(zoom, 0, 0, zoom, (width - sceneWidth * zoom) / 2, (height - sceneHeight * zoom) / 2);
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
  }

  path(points, color = C.mint, width = 2, dash = []) {
    if (points.length < 2) return;
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  shape(points, fill, stroke, width = 1.4) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  box(x, y, width, height, fill, stroke) {
    if (fill) {
      this.ctx.fillStyle = fill;
      this.ctx.fillRect(x, y, width, height);
    }
    if (stroke) {
      this.ctx.strokeStyle = stroke;
      this.ctx.lineWidth = 1.25;
      this.ctx.strokeRect(x, y, width, height);
    }
  }

  circle([x, y], r, fill, stroke, width = 1.5, dash = []) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  dot(point, color = C.sun, radius = 5) {
    this.circle(point, radius, color);
  }

  arrow(a, b, color = C.sun, width = 2, head = 10) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.5) return;
    const left = [b[0] - head * Math.cos(angle - 0.42), b[1] - head * Math.sin(angle - 0.42)];
    const right = [b[0] - head * Math.cos(angle + 0.42), b[1] - head * Math.sin(angle + 0.42)];
    this.path([a, b], color, width);
    this.shape([b, left, right], color);
  }

  label(text, [x, y], color = C.text, align = "center", size = 17) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.font = "500 " + Math.max(size, this.minimumText || 12) + "px Inter, 'Microsoft YaHei', sans-serif";
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }

  bounds(x, y, w, h, draw) {
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(x, y, w, h);
    this.ctx.clip();
    draw();
    this.ctx.restore();
  }
}

// A plot maps data coordinates onto the shared canvas and clips graph marks to the axes.
export function plot(g, [xmin, xmax, ymin, ymax], options = {}) {
  const { box = [61, 23, 535, 193], xticks = [], yticks = [], xlabel = "x", ylabel = "y" } = options;
  const [left, top, width, height] = box;
  const right = left + width;
  const bottom = top + height;
  const x = v => left + width * (v - xmin) / (xmax - xmin);
  const y = v => top + height * (ymax - v) / (ymax - ymin);
  const point = ([u, v]) => [x(u), y(v)];
  const clip = draw => g.bounds(left, top, width, height, draw);
  for (const tick of xticks) {
    const value = Array.isArray(tick) ? tick[0] : tick;
    const label = Array.isArray(tick) ? tick[1] : value;
    g.path([[x(value), top], [x(value), bottom]], C.grid, 1);
    g.label(label, [x(value), bottom + 20], C.muted, "center", 14);
  }
  for (const tick of yticks) {
    const value = Array.isArray(tick) ? tick[0] : tick;
    const label = Array.isArray(tick) ? tick[1] : value;
    g.path([[left, y(value)], [right, y(value)]], C.grid, 1);
    g.label(label, [left - 9, y(value)], C.muted, "right", 14);
  }
  const atX = x(clamp(0, xmin, xmax));
  const atY = y(clamp(0, ymin, ymax));
  g.path([[left, atY], [right, atY]], C.dim, 1.4);
  g.path([[atX, top], [atX, bottom]], C.dim, 1.4);
  if (xlabel) g.label(xlabel, [right + 16, atY], C.muted, "left", 15);
  if (ylabel) g.label(ylabel, [atX + 7, top - 10], C.muted, "left", 15);
  const path = (points, color, width, dash) => clip(() => g.path(points.map(point), color, width, dash));
  return {
    x, y, point, path,
    fn: (f, color, from = xmin, to = xmax, width = 2.6, dash = []) =>
      path(sample(from, to, 120, u => [u, f(u)]), color, width, dash),
    shape: (points, fill, stroke) => clip(() => g.shape(points.map(point), fill, stroke)),
    dot: (u, v, color, radius) => clip(() => g.dot([x(u), y(v)], color, radius)),
    ring: (u, v, r, fill, stroke) => clip(() => g.circle([x(u), y(v)], r, fill, stroke)),
    arrow: (a, b, color, width, head) => clip(() => g.arrow(point(a), point(b), color, width, head)),
    h: (value, color, dash) => path([[xmin, value], [xmax, value]], color, 1.4, dash),
    v: (value, color, dash) => path([[value, ymin], [value, ymax]], color, 1.4, dash),
  };
}

export function space(g, camera, { unit = 61, center = [W / 2, 139] } = {}) {
  const cy = Math.cos(camera.yaw), sy = Math.sin(camera.yaw);
  const ct = Math.cos(camera.tilt), st = Math.sin(camera.tilt);

  const project = ([x, y, z]) => {
    const near = x * sy + y * cy;
    return [center[0] + unit * (x * cy - y * sy), center[1] - unit * (near * st + z * ct), near * ct - z * st];
  };
  const point = p => project(p).slice(0, 2);
  const path = (vertices, color, width, dash) => g.path(vertices.map(point), color, width, dash);
  const arrow = (a, b, color, width) => g.arrow(point(a), point(b), color, width);

  function faces(quads, fill, stroke) {
    const projected = quads.map(quad => {
      const corners = quad.map(project);
      const depth = corners.reduce((sum, corner) => sum + corner[2], 0) / corners.length;
      return { depth, corners: corners.map(p => p.slice(0, 2)) };
    });
    projected.sort((a, b) => b.depth - a.depth);
    for (const cell of projected) g.shape(cell.corners, fill, stroke, 0.9);
  }

  function mesh(at, [u0, u1], [v0, v1], nu, nv, fill = "#28554ab8", stroke = "#71b99b75") {
    const rows = sample(u0, u1, nu, u => sample(v0, v1, nv, v => at(u, v)));
    const quads = [];
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        quads.push([rows[i][j], rows[i+1][j], rows[i+1][j+1], rows[i][j+1]]);
      }
    }
    faces(quads, fill, stroke);
  }

  function axes({ length = 1.8, floor = 0, labels = ["x", "y", "z"] } = {}) {
    const grid = [-length, -length / 2, 0, length / 2, length];
    for (const u of grid) {
      path([[u, -length, floor], [u, length, floor]], C.grid, 1);
      path([[-length, u, floor], [length, u, floor]], C.grid, 1);
    }
    const ends = [[length * 1.1, 0, floor], [0, length * 1.1, floor], [0, 0, floor + length * 0.76]];
    ends.forEach((end, i) => {
      arrow([0, 0, floor], end, C.dim, 1.4);
      const [x, y] = point(end);
      if (labels[i]) g.label(labels[i], [x + 9, y - 5], C.muted, "center", 15);
    });
  }
  return {
    point, path, arrow, faces, mesh, axes, depth: p => project(p)[2],
    dot: (p, color, radius) => g.dot(point(p), color, radius),
    label: (text, p, color, shift = [0, -16]) => g.label(text, add(point(p), shift), color),
    shape: (points, fill, stroke) => g.shape(points.map(point), fill, stroke),
  };
}
