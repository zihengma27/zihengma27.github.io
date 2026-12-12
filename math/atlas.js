// Keep links shared from the first edition usable.
const oldSections = {
  analysis: ["calculus#limits", "calculus#derivative", "calculus#integral"],
  linear: ["linear#inner", "linear#maps", "linear#spectrum"],
  geometry: ["geometry#distance", "manifolds#torus", "topology#euler"],
  chance: ["probability#conditional", "probability#moments", "statistics#sample"],
  numbers: ["integers#divisibility", "integers#primes", "integers#modular"],
  discrete: ["counting#binomial", "counting#pigeonhole", "graphs#degree"],
  optimize: ["optimization#convex", "optimization#gradient", "optimization#constraints"],
  numerical: ["numerical#roots", "numerical#interpolation", "numerical#error"]
};

function restoreOldLink() {
  const old = /^#read\/([a-z]+)\/([1-3])$/.exec(location.hash);
  if (old && Object.hasOwn(oldSections, old[1])) {
    const [page, section] = oldSections[old[1]][Number(old[2]) - 1].split("#");
    location.replace("math/" + page + ".html#" + section);
  } else if (location.hash === "#library") {
    location.replace("#index");
  }
}

function connectFigure() {
  const angle = document.querySelector("#theta");
  angle.addEventListener("input", () => {
    const degrees = Number(angle.value);
    const radians = degrees * Math.PI / 180;
    const x = 106 + 66 * Math.cos(radians);
    const y = 98 - 66 * Math.sin(radians);
    const graphX = 210 + degrees * 250 / 360;
    const radius = document.querySelector("#radius-line");
    radius.setAttribute("x2", x);
    radius.setAttribute("y2", y);
    document.querySelector("#projection").setAttribute("d", "M" + x + " 98V" + y + "H" + graphX);
    for (const [id, cx] of [["point-p", x], ["point-q", graphX]]) {
      const point = document.getElementById(id);
      point.setAttribute("cx", cx);
      point.setAttribute("cy", y);
    }
    document.querySelector("#theta-val").value = degrees + "°";
    angle.setAttribute("aria-valuetext", degrees + " 度，纵坐标 " + Math.sin(radians).toFixed(3));
  });
}

function normalize(value) {
  return value.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}

function directoryIndex(volumes) {
  const index = [];
  for (const volume of volumes.children) {
    const book = volume.querySelector("h3").textContent;
    for (const branch of volume.querySelectorAll(".branch")) {
      const name = branch.querySelector("summary").textContent.trim();
      for (const a of branch.querySelectorAll("a")) {
        const isChapter = a.classList.contains("branch-read");
        const title = isChapter ? name : a.textContent;
        const context = isChapter ? book : book + " / " + name;
        index.push({ title, context, url: a.href, key: normalize([title, context, a.dataset.keys || ""].join(" ")) });
      }
    }
  }
  return index;
}

function connectDirectory() {
  const query = document.querySelector("#query");
  const form = document.querySelector("#find");
  const hits = document.querySelector("#hits");
  const volumes = document.querySelector("#volumes");
  const results = document.querySelector("#results");
  const index = directoryIndex(volumes);
  function search() {
    const term = normalize(query.value.trim());
    results.hidden = !term;
    volumes.hidden = Boolean(term);
    hits.replaceChildren();
    if (!term) return;
    const found = index.filter(entry => entry.key.includes(term));
    found.sort((a,b) => Number(normalize(b.title).includes(term)) - Number(normalize(a.title).includes(term)));
    document.querySelector("#status").textContent = found.length ? "找到 " + found.length + " 条相关内容" : "未找到匹配内容，可换一个概念名称。";
    for (const entry of found) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      const context = document.createElement("small");
      context.textContent = entry.context;
      link.href = entry.url;
      link.append(context, entry.title);
      item.append(link);
      hits.append(item);
    }
  }
  form.hidden = false;
  query.addEventListener("input", search);
  form.addEventListener("submit", event => event.preventDefault());
  document.querySelector("#reset").addEventListener("click", () => {
    query.value = "";
    search();
    query.focus();
  });
  document.addEventListener("keydown", event => {
    if (document.querySelector("dialog[open]") || document.documentElement.hasAttribute("data-atlas-launch")) return;
    if (event.key === "/" && !event.ctrlKey && !event.altKey && !event.metaKey && document.activeElement !== query) {
      event.preventDefault();
      const lookup = document.querySelector("#lookup[data-ready]");
      if (lookup) lookup.click();
      else query.focus();
    } else if (event.key === "Escape" && document.activeElement === query) {
      query.value = "";
      search();
    }
  });
  window.addEventListener("pageshow", search);
}

if (document.querySelector("#volumes")) {
  restoreOldLink();
  window.addEventListener("hashchange", restoreOldLink);
  connectFigure();
  connectDirectory();
} else if (document.querySelector(".reading")) {
  document.querySelector('meta[name="theme-color"]').content = "#f8f5ec";
  const labLink = document.createElement("a");
  labLink.href = "../#experiments";
  labLink.textContent = "实验室";
  document.querySelector(".top div").prepend(labLink);

  // A concept encountered while reading can also be explored hands-on.
  const chapter = location.pathname.split("/").pop().replace(".html", "");
  import("./lab/exhibits.js").then(({ exhibits }) => {
    for (const [id, { link, name }] of Object.entries(exhibits)) {
      const [page, anchor] = link[0].split("#");
      if (page !== chapter) continue;
      const entry = document.getElementById(anchor)?.closest(".entry");
      if (!entry) continue;
      const action = document.createElement("a");
      action.className = "visit-lab";
      action.href = "../#lab/" + id;
      action.textContent = "动手实验 · " + name + " ↗";
      entry.append(action);
    }
  });
  import("./history/contents.js").then(({ stories }) => {
    for (const { id, chapter: link, title } of stories) {
      const [page, anchor] = link.split("#");
      if (page !== chapter) continue;
      const entry = document.getElementById(anchor)?.closest(".entry");
      if (!entry) continue;
      const read = document.createElement("a");
      read.className = "visit-history";
      read.href = "history.html#" + id;
      read.textContent = "数学史 · " + title + " ↗";
      entry.append(read);
    }
  });
}
