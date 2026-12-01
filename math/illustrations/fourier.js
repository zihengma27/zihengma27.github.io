import { Board, C, DASH, TAU, fmt, mod, plot, sample } from "./drawing.js?v=2";
import { harmonics, partialSum, targetAt, vectorTips, waves } from "./fourier-waveforms.js?v=1";

const circleScene = { width: 304, height: 247 };
const waveScene = { width: 431, height: 247 };
const spectrumScene = { width: 682, height: 148 };
const quarterTurn = Math.PI / 2;
const orbitColors = [C.mint, C.sky, C.lilac, C.pink];

function drawVectors(canvas, series, phase) {
  const g = new Board(canvas, false, circleScene);
  const origin = [152, 124];
  const total = series.reduce((sum, term) => sum + Math.abs(term.b), 0);
  const unit = Math.min(132 / (total + .12), 101 / (Math.min(total, 1.8) + .12));
  const project = ([x, y]) => [origin[0] + x * unit, origin[1] - y * unit];
  const vectors = vectorTips(series, phase);

  g.path([[17, origin[1]], [287, origin[1]]], C.dim, 1.1);
  g.path([[origin[0], 14], [origin[0], 231]], C.dim, 1.1);
  g.label("0", [origin[0] - 11, origin[1] + 15], C.muted, "center", 13);
  g.label("纵轴", [origin[0] + 11, 15], C.muted, "left", 14);

  for (const [i, { start, radius }] of vectors.entries()) {
    const color = orbitColors[i] || C.dim;
    g.circle(project(start), radius * unit, null, color + "82", 1.15);
  }
  for (const [i, { start, tip, radius }] of vectors.entries()) {
    const color = orbitColors[i] || C.muted;
    const a = project(start);
    const b = project(tip);
    const length = radius * unit;
    if (length >= 9) g.arrow(a, b, color, 2, Math.min(9, length * .45));
    else g.path([a, b], color, 1.5);
  }

  const tip = project(vectors.at(-1).tip);
  const projection = [origin[0], tip[1]];
  g.path([projection, tip], C.sun, 1.3, DASH);
  g.circle(projection, 3.8, C.ground, C.sun, 1.5);
  g.dot(tip, C.sun, 5.1);
}

function drawWave(canvas, wave, curve, phase, approximation, target) {
  const g = new Board(canvas, false, waveScene);
  const p = plot(g, [0, TAU, -1.36, 1.36], {
    box: [39, 18, 369, 197],
    xticks: [[0,"0"],[quarterTurn,"π/2"],[Math.PI,"π"],[3*quarterTurn,"3π/2"],[TAU,"2π"]],
    yticks: [-1, 0, 1],
    xlabel: "",
    ylabel: "",
  });

  for (const jump of wave.jumps) p.v(jump, C.dim, [3, 5]);
  for (const segment of wave.segments) p.path(segment, C.text + "bd", 1.8, DASH);
  for (const jump of wave.jumps) {
    for (const edge of [-1, 1]) p.ring(jump, edge, 3.6, C.ground, C.muted);
  }
  p.path(curve, C.mint, 2.55);
  p.v(phase, C.sun + "9e", [4, 4]);
  p.ring(phase, target, 4.6, C.ground, C.text);
  p.dot(phase, approximation, C.sun, 4.9);
}

function drawSpectrum(canvas, coefficients, count) {
  const g = new Board(canvas, false, spectrumScene);
  const last = coefficients.at(-1).n;
  const spacing = coefficients[1].n - coefficients[0].n;
  const p = plot(g, [0, last + 1, 0, 1.34], {
    box: [42, 10, 594, 105],
    xticks: [...coefficients.filter((_, i) => i % 5 === 0).map(coefficient => coefficient.n), last],
    yticks: [.5, 1],
    xlabel: "n",
    ylabel: "",
  });
  coefficients.forEach(({ n, b }, index) => {
    const half = .33 * spacing;
    const height = Math.abs(b);
    const color = index < count ? C.mint : "#466457";
    p.shape([[n-half,0],[n+half,0],[n+half,height],[n-half,height]], color);
  });
}

const root = document.querySelector("[data-fourier]");
if (root) {
  const find = selector => root.querySelector(selector);
  const terms = find("#fourier-terms");
  const phaseControl = find("#fourier-phase");
  const play = find("#fourier-play");
  const vectorCanvas = find("#fourier-vectors");
  const waveCanvas = find("#fourier-wave");
  const spectrumCanvas = find("#fourier-spectrum");
  const termValue = find("#fourier-term-value");
  const phaseValue = find("#fourier-phase-value");
  const targetValue = find("#fourier-target");
  const sumValue = find("#fourier-sum");
  const sumDegree = find("#fourier-order");
  const errorValue = find("#fourier-error");
  const rule = find("#fourier-rule");

  let wave, allTerms, active, curve;
  let degrees = phaseControl.valueAsNumber;
  let playing = false;
  let lastFrame;
  let nextFrame = 0;
  let spectrumDirty = true;

  function frame(time) {
    nextFrame = 0;
    if (playing) {
      if (lastFrame !== undefined) degrees = mod(degrees + Math.min(54, time - lastFrame) * .049, 360);
      lastFrame = time;
      phaseControl.value = Math.round(degrees * 2) / 2;
    }
    const phase = degrees * TAU / 360;
    const target = targetAt(wave, phase);
    const approximation = partialSum(active, phase);

    drawVectors(vectorCanvas, active, phase);
    drawWave(waveCanvas, wave, curve, phase, approximation, target);
    if (spectrumDirty) {
      drawSpectrum(spectrumCanvas, allTerms, active.length);
      spectrumDirty = false;
    }
    phaseValue.textContent = fmt(degrees, 1) + "°";
    phaseControl.setAttribute("aria-valuetext", phaseValue.textContent);
    targetValue.textContent = fmt(target, 4);
    sumValue.textContent = fmt(approximation, 4);
    errorValue.textContent = fmt(Math.abs(target - approximation), 4);
    if (playing) schedule();
  }

  function schedule() {
    if (!nextFrame) nextFrame = requestAnimationFrame(frame);
  }

  function changeSeries() {
    const selected = find('input[name="fourier-waveform"]:checked').value;
    wave = waves[selected];
    allTerms = harmonics(wave);
    active = allTerms.slice(0, terms.valueAsNumber);
    curve = sample(0, TAU, 1024, phase => [phase, partialSum(active, phase)]);

    const highest = active.at(-1).n;
    termValue.textContent = active.length + " 项 · 最高 " + highest + " 阶";
    terms.setAttribute("aria-valuetext", active.length + " 项，最高 " + highest + " 阶");
    sumDegree.textContent = highest;
    rule.textContent = wave.coefficientRule;
    spectrumDirty = true;
    schedule();
  }

  function setPlaying(value) {
    playing = value;
    lastFrame = undefined;
    play.textContent = playing ? "暂停" : "播放";
    if (playing) schedule();
  }

  root.hidden = false;
  changeSeries();
  terms.addEventListener("input", changeSeries);
  root.querySelectorAll('input[name="fourier-waveform"]').forEach(input => input.addEventListener("change", changeSeries));
  phaseControl.addEventListener("input", () => {
    setPlaying(false);
    degrees = phaseControl.valueAsNumber;
    schedule();
  });
  play.addEventListener("click", () => setPlaying(!playing));

  const resize = new ResizeObserver(() => {
    spectrumDirty = true;
    schedule();
  });
  [vectorCanvas, waveCanvas, spectrumCanvas].forEach(canvas => resize.observe(canvas));
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) setPlaying(false);
  });
  visibility.observe(root);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) setPlaying(false);
  });
}
