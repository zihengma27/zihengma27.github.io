import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { exhibits, featured, newScene } from "../math/lab/exhibits.js";
import { orbit, positions, decompose, fourierPoint, tau, reading } from "../math/lab/math.js";

const closeTo = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, a + " ≠ " + b);

test("Lorenz RK4 at a step of 0.01, two nearby orbits, and coincident starts", () => {
  const step = orbit(-8, 8, 27, 1)[1];
  [-6.486401115057777, 7.803176288945628, 25.725523123015602].forEach((v, i) => closeTo(step[i], v));
  const s = newScene("lorenz");
  closeTo(positions(s).distance, .001);
  s.p.time = 8;
  closeTo(positions(s).distance, 26.670404, .00001);
  s.p.delta = 0;
  for (const t of [0, 4, 7.43, 20]) {
    s.p.time = t;
    assert.equal(positions(s).distance, 0);
  }
});

test("Fourier vectors recover a translated circle in either direction", () => {
  for (const sign of [-1, 1]) {
    const circle = Array.from({length: 256}, (_, i) =>
      [1 + 2 * Math.cos(tau * i / 256), -3 + sign * 2 * Math.sin(tau * i / 256)]);
    const spectrum = decompose(circle);
    assert.equal(spectrum.coefficients[0].freq, sign);
    closeTo(spectrum.coefficients[0].radius, 2);
    for (const i of [0, 37, 111, 255]) {
      const point = fourierPoint(spectrum, 1, tau * i / 256);
      point.forEach((value, j) => closeTo(value, circle[i][j]));
    }
  }
});

test("Fourier reconstruction handles repeated points and closes an open stroke", () => {
  const spectrum = decompose([[0, 0], [0, 0], [2, 1], [1, -1]]);
  const first = fourierPoint(spectrum, 16, 0);
  fourierPoint(spectrum, 16, tau).forEach((v, i) => closeTo(v, first[i]));
});

test("Flux is independent of rotation and changes sign for a sink", () => {
  const s = newScene("flux");
  Object.assign(s.p, {source: 1, radius: .5});
  const baseline = reading(s);
  assert.ok(baseline.includes("1.571"));
  s.p.spin = -2;
  assert.equal(reading(s), baseline);
  s.p.source = -1;
  assert.ok(reading(s).includes("-1.571"));
  s.p.source = 0;
  assert.ok(reading(s).endsWith("0.000"));
});

test("Rank and strip boundary count change at the expected parameters", () => {
  const m = newScene("matrix");
  for (const [a, b, rank] of [[1, 1, 1], [-2, -.5, 1], [2, 1, 2], [0, 0, 2]]) {
    Object.assign(m.p, {a, b});
    assert.ok(reading(m).endsWith(String(rank)));
  }
  const strip = newScene("mobius");
  for (let k = 0; k <= 5; k++) {
    strip.p.twists = k;
    assert.equal(Number(reading(strip)[0]), k % 2 ? 1 : 2);
  }
});

test("Every experiment has a working reading link, controls and a valid preset", async () => {
  for (const id of featured) assert.ok(exhibits[id]?.motion);
  for (const [id, model] of Object.entries(exhibits)) {
    const [page, anchor] = model.link[0].split("#");
    const html = await readFile(new URL("../math/" + page + ".html", import.meta.url), "utf8");
    assert.ok(html.includes('<h2 id="' + anchor + '">'), id);
    const s = newScene(id);
    for (const preset of [s.p, model.trial[1]]) {
      for (const [key, value] of Object.entries(preset)) {
        const [, , min, max, step] = model.controls.find(row => row[0] === key);
        assert.ok(value >= min && value <= max);
        closeTo((value - min) / step, Math.round((value - min) / step));
      }
      Object.assign(s.p, preset);
      assert.ok(reading(s) && !reading(s).includes("NaN"));
    }
  }
});
