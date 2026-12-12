import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import vm from "node:vm";
import { papers, branches } from "../math/papers.js";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");

test("Every chapter has its own papers and a link from the directory", async () => {
  const home = await read("index.html");
  assert.equal(branches.length, 19);
  assert.equal(papers.length, 41);
  assert.equal(new Set(papers.map(p => p.url)).size, papers.length);
  assert.equal(new Set(papers.map(p => p.id)).size, papers.length);
  for (const branch of branches) {
    assert.ok(home.includes('href="math/' + branch + '.html#papers"'));
    const html = await read("math/" + branch + ".html");
    assert.ok(html.includes('data-branch="' + branch + '"'));
    assert.ok(html.includes('href="#papers"') && html.includes('src="paper-list.js"'));
    const entries = papers.filter(p => p.branch === branch);
    assert.ok(entries.length >= 2);
    for (const item of entries) {
      assert.ok(item.title && item.authors && item.tags && item.year >= 1964);
      assert.ok(html.includes("<title>" + item.subject + " ·"));
      if (item.record) assert.equal(item.record.replace("/abs/", "/pdf/"), item.url);
      else assert.ok(html.includes(item.url), "keep the original annotated readings");
    }
  }
});

test("Install icons have their declared PNG sizes", async () => {
  const manifest = JSON.parse(await read("app.webmanifest"));
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.scope, "./");
  assert.ok(manifest.icons.some(i => i.sizes === "192x192"));
  assert.ok(manifest.icons.some(i => i.sizes === "512x512"));
  for (const icon of [...manifest.icons, { src: "math/mobile/apple-touch-icon.png", sizes: "180x180" }]) {
    const file = await readFile(new URL(icon.src, root));
    assert.equal(file.toString("ascii", 1, 4), "PNG");
    assert.equal(file.readUInt32BE(16) + "x" + file.readUInt32BE(20), icon.sizes);
  }
});

test("Offline worker lists every local asset, leaves external papers and unrelated caches alone", async () => {
  const scope = "https://test.invalid/";
  const listeners = {}, removed = [];
  let fetched;
  const caches = {
    open: async () => ({ addAll: async requests => { fetched = requests.map(r => r.url); } }),
    keys: async () => ["unrelated", "mak-atlas-old"],
    delete: async name => removed.push(name),
    match: async url => url
  };
  vm.runInNewContext(await read("sw.js"), {
    self: { registration: { scope }, clients: { claim() {} }, addEventListener: (key, fn) => listeners[key] = fn },
    URL, Request, caches
  });
  for (const key of ["install", "activate"]) await new Promise(resolve => listeners[key]({ waitUntil: resolve }));
  assert.deepEqual(removed, ["mak-atlas-old"]);
  const files = await readdir(new URL("math", root), { recursive: true, withFileTypes: true });
  for (const file of files.filter(f => f.isFile())) {
    const path = file.parentPath.replaceAll("\\", "/").split("/math").pop();
    assert.ok(fetched.includes(scope + "math" + path + "/" + file.name), file.name);
  }
  assert.ok(fetched.every(url => url.startsWith(scope)));
  for (const { url } of papers) listeners.fetch({ request: new Request(url), respondWith: () => assert.fail(url) });
  const cached = await new Promise(resolve => listeners.fetch({
    request: new Request(scope + "math/lab/studio.js?v=3"), respondWith: resolve
  }));
  assert.equal(cached, scope + "math/lab/studio.js");
});
