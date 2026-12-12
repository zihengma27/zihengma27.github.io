import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stories, storyIndex, chapterNames, highlights, storyKey, storyUrl } from "../math/history/contents.js";
import { essays } from "../math/history/essays.js";
import { plate } from "../math/history/plates.js";
import { exhibits } from "../math/lab/exhibits.js";

test("Timeline, featured essays, chapters and experiments resolve to the same content", async () => {
  const ids = stories.map(item => item.id);
  assert.equal(new Set(ids).size, stories.length);
  assert.deepEqual(Object.keys(essays).sort(), [...ids].sort());
  assert.ok(ids.includes("galois") && ids.includes("calculus"));
  for (const id of highlights) assert.ok(storyIndex[id]);
  let lastYear = 0;
  for (const { id, year, title, person, chapter, lab } of stories) {
    assert.match(id, /^[a-z]+$/);
    assert.ok(Number(year.replace(/\D/g, "")) >= lastYear);
    lastYear = Number(year.replace(/\D/g, ""));
    assert.ok(person && title && storyIndex[id]);
    assert.equal(storyUrl(id), "math/history.html#" + id);
    assert.ok(!(storyKey(id) in exhibits));
    const [page, anchor] = chapter.split("#");
    const html = await readFile(new URL("../math/" + page + ".html", import.meta.url), "utf8");
    assert.ok(html.includes('<h2 id="' + anchor + '">' + chapterNames[anchor] + "</h2>"), chapter);
    if (lab) assert.ok(exhibits[lab], lab);
    const { scene, paragraphs, question, answer, sources } = essays[id];
    assert.ok(scene && question && answer && paragraphs.length >= 3, id);
    assert.ok(sources.length >= 2, id);
    for (const [label, url] of sources) {
      assert.ok(label);
      assert.equal(new URL(url).protocol, "https:");
    }
  }
});

test("Each diagram can cycle through finite, distinct, self-contained states", () => {
  for (const { id } of stories) {
    const { steps } = plate(id);
    assert.ok(Number.isInteger(steps) && steps > 1);
    const images = new Set(), captions = new Set();
    for (let i = 0; i < steps; i++) {
      const { svg, caption, action, steps: count } = plate(id, i);
      assert.equal(count, steps);
      assert.ok(caption && action);
      assert.match(svg, /^<svg .*<\/svg>$/);
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|<script|href=|https?:/);
      images.add(svg);
      captions.add(caption);
    }
    assert.equal(images.size, steps, id);
    assert.equal(captions.size, steps, id);
  }
});

test("The taxi number is the first repeated sum of two positive cubes", () => {
  const sums = new Map();
  for (let b = 1; b ** 3 <= 1729; b++) {
    for (let a = 1; a <= b; a++) {
      const n = a ** 3 + b ** 3;
      if (!sums.has(n)) sums.set(n, []);
      sums.get(n).push([a, b]);
    }
  }
  const first = Math.min(...[...sums.keys()].filter(n => sums.get(n).length > 1));
  assert.equal(first, 1729);
  const shown = [0, 1].map(i => plate("taxi", i).svg);
  for (const [a, b] of sums.get(first)) assert.ok(shown.some(svg => svg.includes(a + "³ + " + b + "³ = " + first)));
});

test("Euler's six-bridge walk uses each remaining edge once, including both A–C bridges", () => {
  const path = essays.euler.answer.match(/[A-D](?: → [A-D]){6}/)[0].split(" → ");
  const edges = path.slice(1).map((v, i) => [path[i], v].sort().join(""));
  assert.deepEqual(edges.sort(), ["AB", "AC", "AC", "AD", "BD", "CD"]);
});

test("Inscribed half-perimeters approach π from below", () => {
  let before = 0;
  for (let i = 0; i < plate("liu").steps; i++) {
    const caption = plate("liu", i).caption;
    const n = 6 * 2 ** i;
    const p = Number(caption.match(/\d+\.\d+/)[0]);
    assert.ok(p > before && p < Math.PI);
    assert.ok(Math.abs(p - n * Math.sin(Math.PI / n)) < .000005);
    before = p;
  }
});
