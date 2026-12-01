import { TAU, mod } from "./drawing.js?v=2";

export const MAX_HARMONICS = 24;
const near = (a, b) => Math.abs(a - b) < 1e-10;
const odd = index => 2 * index + 1;
const pi = Math.PI;

export const waves = {
  square: {
    frequency: odd,
    coefficient: n => 4 / (pi * n),
    segments: [[[0, 1], [pi, 1]], [[pi, -1], [TAU, -1]]],
    jumps: [0, pi, TAU],
    value: phase => Math.sign(Math.sin(phase)),
    coefficientRule: "方波的非零项出现在奇数阶，bₙ = 4/(πn)。加项后，过冲挤向跳跃点附近。",
  },
  triangle: {
    frequency: odd,
    coefficient: n => 8 * (-1) ** ((n - 1) / 2) / (pi * n) ** 2,
    segments: [[[0, 0], [pi / 2, 1], [3 * pi / 2, -1], [TAU, 0]]],
    jumps: [],
    value: phase => 2 * Math.asin(Math.sin(phase)) / pi,
    coefficientRule: "三角波的非零项出现在奇数阶，系数正负交替，振幅按 1/n² 衰减。",
  },
  sawtooth: {
    frequency: index => index + 1,
    coefficient: n => 2 * (-1) ** (n - 1) / (pi * n),
    segments: [[[0, 0], [pi, 1]], [[pi, -1], [TAU, 0]]],
    jumps: [pi],
    value: phase => (phase < pi ? phase : phase - TAU) / pi,
    coefficientRule: "锯齿波在每个整数阶都有谐波，系数正负交替，振幅按 1/n 衰减。",
  },
};

export function harmonics(wave, count = MAX_HARMONICS) {
  return Array.from({ length: count }, (_, index) => {
    const n = wave.frequency(index);
    return { n, b: wave.coefficient(n) };
  });
}

export function partialSum(terms, phase) {
  return terms.reduce((sum, { n, b }) => sum + b * Math.sin(n * phase), 0);
}

export function targetAt(wave, phase) {
  const angle = mod(phase, TAU);
  return wave.jumps.some(jump => near(angle, jump)) ? 0 : wave.value(angle);
}

export function vectorTips(terms, phase) {
  let x = 0;
  let y = 0;
  return terms.map(({ n, b }) => {
    const start = [x, y];
    x += b * Math.cos(n * phase);
    y += b * Math.sin(n * phase);
    return { start, tip: [x, y], radius: Math.abs(b) };
  });
}
