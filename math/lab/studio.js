import { people, mysteries } from "../discover/people.js";
import { papers } from "../papers.js";
import { bookmarks } from "../bookmarks.js";
import { stories, storyIndex, highlights, storyKey, storyUrl } from "../history/contents.js";
import { plate } from "../history/plates.js";
import { exhibits, featured, newScene } from "./exhibits.js";
import { clamp, reading } from "./math.js";
import { render, complexScale } from "./paint.js";

const $ = selector => document.querySelector(selector);
const room = $("#room"), picker = $("#picker");
const screen = $("#display"), preview = $("#preview");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const ids = Object.keys(exhibits);

const paths = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  diagonal: "M5 19 19 5M5 5h14v14",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  bookmark: "M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z",
  left: "m15 5-7 7 7 7", right: "m9 5 7 7-7 7",
  close: "m5 5 14 14M19 5 5 19",
  expand: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  shrink: "M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4",
  reset: "M4 5v6h6M4 11a8 8 0 1 1 2 7",
  drag: "M7 11V6a1.7 1.7 0 0 1 3.4 0v5-7a1.7 1.7 0 0 1 3.4 0v7-5a1.7 1.7 0 1 1 3.4 0v6-3a1.7 1.7 0 1 1 3.4 0v5c0 5-3 8-7 8h-1c-3 0-4-1.5-6-4l-4-6c-1-2 1-3.4 2.5-2L7 12Z",
  play: "M6 4v16l13-8Z", pause: "M7 5h2v14H7zM15 5h2v14h-2z",
  dice: "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm2 4h.5M16.5 7h.5M12 12h.5M7 17h.5M16.5 17h.5"
};
function icon(name) {
  const fill = ["pause", "play"].includes(name) ? "currentColor" : "none";
  return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="' + fill + '"><path d="' + paths[name] + '"/></svg>';
}
for (const el of document.querySelectorAll("[data-icon]")) el.outerHTML = icon(el.dataset.icon);

function action(el, name, label) {
  el.innerHTML = icon(name);
  el.setAttribute("aria-label", label);
  el.title = label;
}

if (location.hostname === "math-atlas.invalid") $("#download").hidden = true;

const saved = bookmarks(() => {
  refreshSaved();
  if (picker.open && $("#quick").closest("label").hidden) showMatches(true);
}, message => { $("#storage-note").textContent = message; });
const savedTitles = new Map([
  ...papers.map(({ id, title }) => [id, title]),
  ...ids.map(id => [id, exhibits[id].name]),
  ...stories.map(({ id, title }) => [storyKey(id), title])
]);
function refreshSaved() {
  for (const el of document.querySelectorAll("[data-save]")) {
    const id = el.dataset.save;
    if (!id) continue;
    const active = saved.has(id);
    el.setAttribute("aria-pressed", active);
    el.title = (active ? "取消收藏" : "收藏") + savedTitles.get(id);
    el.setAttribute("aria-label", el.title);
  }
}

function populateStories() {
  $(".history-preview .section-head a").prepend(stories.length + " 篇 · ");
  for (const id of highlights) {
    const { title, year, person, lead } = storyIndex[id];
    const card = document.createElement("article");
    card.className = "story-card";
    card.innerHTML = '<a href="' + storyUrl(id) + '"><div class="engraving">' + plate(id).svg + '</div>' +
      '<div class="story-copy"><span>' + year + '　/　' + person + '</span><h3>' + title + '</h3><p>' + lead + '</p></div></a>' +
      '<button class="save" data-save="' + storyKey(id) + '">' + icon("bookmark") + '</button>';
    $("#highlights").append(card);
  }
}
populateStories();

function populateCards() {
  const thumbnails = new ResizeObserver(entries => {
    for (const { target } of entries) render(target, newScene(target.dataset.art), "card");
  });
  for (const [id, model] of Object.entries(exhibits)) {
    const card = document.createElement("article");
    card.style.setProperty("--accent", model.color);
    card.className = "card";
    card.innerHTML = '<a href="#lab/' + id + '"><canvas aria-hidden="true" data-art="' + id + '"></canvas>' +
      '<div class="card-body"><div><h3>' + model.name + '</h3><span>' + model.subject + '</span></div>' +
      icon("diagonal") + '</div></a><button class="save" data-save="' + id + '">' + icon("bookmark") + '</button>';
    $("#collection").append(card);
    thumbnails.observe(card.querySelector("canvas"));
  }
}
populateCards();

// A repeating sky behind the live canvas, generated once at startup.
const sky = document.createElement("canvas");
sky.width = 1280;
sky.height = 960;
const dust = sky.getContext("2d");
for (let i = 0; i < 540; i++) {
  const x = Math.random() * sky.width, y = Math.random() * sky.height;
  const r = Math.random() ** 5 * 1.6 + .53;
  dust.fillStyle = i % 3 ? "#ccdeff" : "#ffe7bb";
  dust.globalAlpha = .22 + .61 * Math.random();
  dust.beginPath();
  dust.arc(x, y, r, 0, 2 * Math.PI);
  dust.fill();
  if (i % 60 === 0) {
    dust.fillRect(x - 7, y, 14, 1);
    dust.fillRect(x, y - 7, 1, 14);
  }
}
$(".feature").style.setProperty("--stars", "url(" + sky.toDataURL() + ")");

let current = 0, hero, lab;
let sketch;
let inView = true, frame, last = 0, dirty = false;
const sliders = new Map();

function syncPlay(button, scene) {
  button.hidden = !exhibits[scene.id].motion;
  action(button, scene.paused ? "play" : "pause", scene.paused ? "播放" : "暂停");
}

function paint(now) {
  frame = 0;
  if (document.hidden || picker.open || $("#get-mak").open || (!room.open && (!inView || $("#atlas-content").inert))) {
    last = 0;
    return;
  }
  const scene = room.open ? lab : hero;
  const playing = exhibits[scene.id].motion && !scene.paused && !scene.drawing;
  if (dirty || (playing && now - last >= 30)) {
    const dt = playing && last ? clamp((now - last) / 1000, 0, .08) : 0;
    last = now;
    scene.elapsed += dt * (scene.p.speed || 1);
    if (room.open && scene.id === "lorenz" && playing) {
      scene.p.time = Math.min(20, scene.p.time + dt);
      if (scene.p.time >= 20) {
        scene.paused = true;
        syncPlay($("#lab-play"), scene);
      }
      updateControls(false);
    }
    render(room.open ? screen : preview, scene, room.open ? "lab" : "hero");
    dirty = false;
  }
  if (playing) frame = requestAnimationFrame(paint);
  else last = 0;
}

function schedule() {
  dirty = true;
  if (!frame) frame = requestAnimationFrame(paint);
}

function choose(index) {
  current = (index + featured.length) % featured.length;
  const id = featured[current], model = exhibits[id];
  hero = newScene(id);
  hero.paused = motion.matches;
  $("#subject").textContent = model.subject;
  $("#atlas-heading").textContent = model.name;
  $("#english").textContent = model.en;
  $("#question").textContent = model.question;
  $("#gesture").textContent = model.tip;
  $("#enter").href = "#lab/" + id;
  $(".feature .save").dataset.save = id;
  for (const [j, step] of [...$("#steps").children].entries()) step.setAttribute("aria-pressed", j === current);
  $(".feature").style.setProperty("--accent", model.color);
  syncPlay($("#preview-play"), hero);
  refreshSaved();
  schedule();
}

for (const [i, id] of featured.entries()) {
  const step = document.createElement("button");
  step.setAttribute("aria-label", "展示" + exhibits[id].name);
  step.addEventListener("click", () => choose(i));
  $("#steps").append(step);
}
choose(0);
$("#prev").onclick = () => choose(current - 1);
$("#next").onclick = () => choose(current + 1);
$("#preview-play").onclick = () => {
  hero.paused = !hero.paused;
  syncPlay($("#preview-play"), hero);
  schedule();
};
$("#preview-expand").onclick = () => openLab(hero.id, true);
$(".random").onclick = () => {
  const choices = ids.filter(id => id !== lab?.id && id !== hero.id);
  openLab(choices[Math.floor(Math.random() * choices.length)]);
};

new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }).observe(preview);
const size = new ResizeObserver(schedule);
size.observe(screen);
size.observe(preview);
document.addEventListener("visibilitychange", schedule);
window.addEventListener("pageshow", schedule);
$("#get-mak").addEventListener("close", schedule);
new MutationObserver(schedule).observe($("#atlas-content"), { attributes: true, attributeFilter: ["inert"] });
motion.addEventListener("change", () => {
  hero.paused = motion.matches;
  syncPlay($("#preview-play"), hero);
  if (lab) {
    lab.paused = motion.matches;
    syncPlay($("#lab-play"), lab);
  }
  schedule();
});

function updateControls(repaint = true) {
  for (const [key, { input, value, unit, precision }] of sliders) {
    const n = lab.p[key];
    const formatted = n.toFixed(precision);
    if (input.valueAsNumber !== Number(formatted)) input.value = formatted;
    value.textContent = formatted + unit;
    input.setAttribute("aria-valuetext", formatted + unit);
  }
  $("#result").textContent = reading(lab);
  if (repaint) schedule();
}

function pause() {
  lab.paused = true;
  syncPlay($("#lab-play"), lab);
}

function controls(model) {
  sliders.clear();
  $("#parameters").replaceChildren();
  for (const [key, label, min, max, step, , unit = ""] of model.controls) {
    const row = document.createElement("div");
    row.className = "control";
    const name = document.createElement("label");
    name.textContent = label;
    const value = document.createElement("span");
    const input = document.createElement("input");
    Object.assign(input, { type: "range", id: "input-" + key, min, max, step });
    name.htmlFor = input.id;
    sliders.set(key, { input, value, unit, precision: String(step).split(".")[1]?.length || 0 });
    input.addEventListener("input", () => {
      lab.p[key] = input.valueAsNumber;
      if (key === "time") pause();
      if (key === "delta") lab.p.time = 0;
      if (lab.id === "julia") lab.moving = true;
      updateControls();
    });
    input.addEventListener("change", () => { lab.moving = false; schedule(); });
    row.append(name, value, input);
    $("#parameters").append(row);
  }
  updateControls();
}

function setWide(wide) {
  room.classList.toggle("wide", wide);
  action($("#expand"), wide ? "shrink" : "expand", wide ? "显示参数" : "放大图形");
  room.scrollTop = 0;
  schedule();
}

function showLab(id, wide = false) {
  if (picker.open) picker.close();
  const model = exhibits[id];
  lab = id === "fourier" && sketch ? sketch : newScene(id);
  if (hero.id === id) {
    Object.assign(lab.p, hero.p);
    lab.yaw = hero.yaw;
    lab.pitch = hero.pitch;
  }
  lab.paused = motion.matches;
  $("#lab-name").textContent = model.name;
  $("#image-status").textContent = "";
  $("#room .save").dataset.save = id;
  $("#challenge").textContent = model.question;
  $("#try").textContent = model.trial[0];
  $("#lab-tip").textContent = model.tip;
  $("#law").textContent = model.law;
  $("#insight").textContent = model.insight;
  $("#read").textContent = "阅读「" + model.link[1] + "」 ↗";
  const story = stories.find(item => item.lab === id);
  $("#read-story").hidden = !story;
  if (story) {
    $("#read-story").href = storyUrl(story.id);
    $("#read-story").textContent = "数学史 · " + story.title + " ↗";
  }
  $("#read").href = "math/" + model.link[0].replace("#", ".html#");
  room.style.setProperty("--accent", model.color);
  screen.dataset.id = id;
  syncPlay($("#lab-play"), lab);
  controls(model);
  refreshSaved();
  setWide(wide);
  if (!room.open) room.showModal();
  room.querySelector(".close").focus({preventScroll: true});
  $(".instruments").scrollTop = 0;
  last = 0;
  schedule();
}
function openLab(id, wide = false) {
  history.pushState({makLab: true}, "", "#lab/" + id);
  showLab(id, wide);
}
room.addEventListener("close", () => {
  if (lab.id === "fourier") sketch = lab.stroke ? lab : null;
});
function exitLab() {
  room.close();
  if (history.state?.makLab) history.back();
  else history.replaceState(null, "", location.pathname + location.search);
}
function route() {
  const id = location.hash.slice(5);
  if (location.hash.startsWith("#lab/") && ids.includes(id)) {
    if (!room.open || lab.id !== id) showLab(id);
  } else if (room.open) room.close();
}
window.addEventListener("hashchange", route);
window.addEventListener("popstate", route);
room.addEventListener("cancel", event => {
  event.preventDefault();
  if (room.classList.contains("wide")) setWide(false);
  else exitLab();
});
$("#room .close").onclick = exitLab;
$("#expand").onclick = () => setWide(!room.classList.contains("wide"));
$("#lab-play").onclick = () => {
  if (lab.id === "lorenz" && lab.p.time >= 20) lab.p.time = 0;
  lab.paused = !lab.paused;
  syncPlay($("#lab-play"), lab);
  schedule();
};
$("#reset-lab").onclick = () => {
  lab = newScene(lab.id);
  lab.paused = motion.matches;
  syncPlay($("#lab-play"), lab);
  updateControls();
};
$("#try").onclick = () => {
  if (lab.id === "lorenz") pause();
  if (lab.id === "julia") lab.cx = lab.cy = 0;
  Object.assign(lab.p, exhibits[lab.id].trial[1]);
  updateControls();
};
for (const dialog of [picker, room]) {
  dialog.addEventListener("close", schedule);
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientY < box.top || event.clientX > box.right || event.clientY > box.bottom) {
      if (dialog === room) exitLab();
      else picker.close();
    }
  });
}

// All gestures use CSS-pixel coordinates. Preserve vertical page scrolling on the cover.
function connectCanvas(canvas, getScene) {
  let held;
  function local(event) {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const x = event.clientX - left - width / 2;
    const y = top + height / 2 - event.clientY;
    return {x, y, w: width, h: height, size: Math.min(width, height)};
  }
  function constrain(s, key, next) {
    const [, , min, max, step] = exhibits[s.id].controls.find(row => row[0] === key);
    s.p[key] = Number(clamp(Math.round(next / step) * step, min, max).toFixed(4));
  }
  canvas.onpointerdown = event => {
    if (held || event.button !== 0) return;
    const s = getScene(), {x, y, size} = local(event);
    held = {scene: s, id: event.pointerId, x, y, start: {...s.p}, yaw: s.yaw, pitch: s.pitch, cx: s.cx, cy: s.cy};
    canvas.setPointerCapture(held.id);
    if (s.id === "fourier") s.drawing = [[x / size, y / size]];
    schedule();
  };
  canvas.onpointermove = event => {
    if (event.pointerId !== held?.id || held.scene !== getScene()) return;
    const s = getScene(), {x, y, w, h, size} = local(event);
    const dx = x - held.x, dy = y - held.y;
    if (exhibits[s.id].spatial) {
      s.yaw = held.yaw + dx * .009;
      s.pitch = held.pitch + dy * .009;
    } else if (s.id === "julia") {
      const scale = complexScale(w, h, s.p.zoom);
      s.cx = held.cx - dx / scale;
      s.cy = held.cy - dy / scale;
      s.moving = true;
    } else if (s.id === "fourier") {
      s.drawing.push([clamp(x, -w / 2, w / 2) / size, clamp(y, -h / 2, h / 2) / size]);
    } else if (s.id === "matrix") {
      constrain(s, "a", held.start.a + dx * 5 / size);
      constrain(s, "b", held.start.b + dy * 5 / size);
    } else if (s.id === "seeds") {
      constrain(s, "angle", held.start.angle + dx * .015);
    } else if (s.id === "chords") {
      constrain(s, "factor", held.start.factor + dx / 4);
    } else if (s.id === "flux") {
      constrain(s, "radius", Math.hypot(x, y) / (.43 * size));
    }
    if (canvas === screen) updateControls();
    else schedule();
  };
  function finish(event) {
    if (held?.id !== event.pointerId) return;
    if (held.scene !== getScene()) { held = null; return; }
    const s = getScene(), {x, y, w, h} = local(event);
    if (event.type === "pointerup") {
      if (s.id === "julia" && Math.hypot(x - held.x, y - held.y) < 5) {
        const scale = complexScale(w, h, s.p.zoom);
        s.cx = held.cx + x / scale;
        s.cy = held.cy + y / scale;
        s.p.zoom = Math.min(200, s.p.zoom * 2);
      }
      if (s.drawing?.length > 2) {
        s.stroke = s.drawing;
        s.spectrum = s.lastTerms = null;
        s.extent = { x: 0, y: 0 };
        for (const [u, v] of s.stroke) {
          s.extent.x = Math.max(s.extent.x, 2.1 * Math.abs(u));
          s.extent.y = Math.max(s.extent.y, 2.1 * Math.abs(v));
        }
        s.elapsed = s.paused ? 2 * Math.PI - 1.851 : -1.85;
      }
    }
    s.drawing = held = null;
    s.moving = false;
    if (canvas === screen) updateControls();
    else schedule();
  }
  canvas.onpointerup = canvas.onlostpointercapture = canvas.onpointercancel = finish;
}
connectCanvas(screen, () => lab);
connectCanvas(preview, () => hero);

const library = [
  ...ids.map(id => {
    const { name, en, subject, tags } = exhibits[id];
    return { id, title: name, context: "互动实验 · " + subject, key: normalize([name, en, subject, tags].join(" ")), url: "#lab/" + id };
  }),
  ...stories.map(({ id, title, person, year, lead, keys }) => ({
    id: storyKey(id), title, context: "数学史 · " + year + " · " + person,
    key: normalize(["数学史", person, year, title, keys, lead].join(" ")), url: storyUrl(id)
  })),
  ...papers.map(({ id, title, subject, authors, year, source, tags, url }) => ({
    id, title, context: "原版论文 · " + subject + " · " + year + " · PDF ↗",
    key: normalize(["原版论文 PDF", title, subject, authors, tags, source, year].join(" ")), url, external: true
  })),
  ...people.map(p => ({ title:p.name+" · 数学家的世界", context:p.years+" · "+p.field, url:"math/explore.html#person/"+p.id,
    key:normalize(["数学家 人物档案",p.name,p.latin,p.field,p.hook,p.life,p.work].join(" ")) })),
  ...mysteries.map(p => ({ title:p.name, context:"未解之谜 · "+p.field, url:"math/explore.html#mystery/"+p.id,
    key:normalize(["未解之谜",p.name,p.field,p.id, p.id==="np"?"P vs NP P=NP":p.id==="collatz"?"冰雹 角谷 3n+1":""].join(" ")) })),
  { title:"数学宇宙", context:"知识星图 · 77 个概念", url:"math/explore.html#star/real-fourier", key:"数学宇宙知识星图" },
  ...directoryIndex($("#volumes"))
];
function showMatches(onlySaved) {
  const q = normalize($("#quick").value);
  const results = library.filter(entry => onlySaved ? saved.has(entry.id) : entry.key.includes(q));
  if (q) results.sort((a, b) => Number(normalize(b.title).includes(q)) - Number(normalize(a.title).includes(q)));
  const matches = $("#matches");
  matches.replaceChildren();
  if (!results.length) {
    $("#summary").textContent = onlySaved ? "还没有收藏。可以收藏实验、故事或论文。" : "没有找到相关内容，换个关键词试试。";
    return;
  }
  $("#summary").textContent = onlySaved ? "已收藏 " + results.length + " 条内容" : q ? "找到 " + results.length + " 条结果" : "从一个实验开始";
  for (const item of !q && !onlySaved ? results.slice(0, ids.length) : results) {
    const row = document.createElement("div");
    const a = document.createElement("a");
    a.href = item.url;
    if (item.external) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    const meta = document.createElement("small");
    meta.textContent = item.context;
    a.append(item.title, meta);
    row.append(a);
    if (onlySaved) {
      const button = document.createElement("button");
      button.className = "save";
      button.dataset.save = item.id;
      button.innerHTML = icon("bookmark");
      row.append(button);
    }
    matches.append(row);
  }
  refreshSaved();
}

function openPicker(onlySaved) {
  $("#quick").value = "";
  $("#quick").closest("label").hidden = onlySaved;
  $("#picker-title").textContent = onlySaved ? "我的收藏" : "搜索数学图鉴";
  $("#storage-note").hidden = !onlySaved;
  showMatches(onlySaved);
  picker.showModal();
  if (!onlySaved) $("#quick").focus();
}
$("#lookup").onclick = () => openPicker(false);
$("#lookup").dataset.ready = "true";
$("#shelf").onclick = () => openPicker(true);
$("#picker .close").onclick = () => picker.close();
$("#quick").oninput = () => showMatches(false);
$("#quick").onkeydown = event => {
  if (event.isComposing) return;
  if (event.key === "Enter") $("#matches a")?.click();
  if (event.key === "ArrowDown") {
    event.preventDefault();
    $("#matches a")?.focus();
  }
};
document.addEventListener("click", event => {
  const button = event.target.closest("[data-save]");
  if (button) {
    const id = button.dataset.save;
    saved.toggle(id);
    return;
  }
  const link = event.target.closest("a");
  if (!link || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
  if (link.hash.startsWith("#lab/")) {
    event.preventDefault();
    openLab(link.hash.slice(5));
  } else if (picker.open) picker.close();
});

route();

// Export exactly the frame the visitor sees, including a solid backing for
// transparent line art and a caption with the current parameter values.
$("#snapshot").onclick = () => {
  if (!screen.width || !screen.height) return;
  const model = exhibits[lab.id], filename = "mak-" + lab.id + ".png";
  const poster = document.createElement("canvas");
  const factor = Math.max(1, 1200 / screen.width);
  const w = poster.width = Math.round(screen.width * factor);
  const h = Math.round(screen.height * factor);
  const unit = w / 1200;
  poster.height = h + Math.ceil(130 * unit);
  const ctx = poster.getContext("2d");
  ctx.fillStyle = "#0c1422";
  ctx.fillRect(0, 0, w, poster.height);
  const haze = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * .66);
  haze.addColorStop(0, model.color + "59");
  haze.addColorStop(1, model.color + "00");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(screen, 0, 0, w, h);
  ctx.translate(0, h);
  ctx.scale(unit, unit);
  ctx.fillStyle = "#f6d299";
  ctx.font = "bold 34px 'Noto Serif SC', serif";
  ctx.fillText(model.name, 38, 52);
  ctx.font = "italic bold 42px Georgia, serif";
  ctx.fillText("mak", 1060, 69);
  ctx.fillStyle = "#b6cce1";
  ctx.font = "23px 'Microsoft YaHei', sans-serif";
  ctx.fillText(model.controls.map(([key, label]) => label + " " + sliders.get(key).value.textContent).join("     "), 38, 99, 980);
  poster.toBlob(blob => {
    if (!blob) {
      $("#image-status").textContent = "图像生成失败";
      return;
    }
    const link = document.createElement("a");
    link.download = filename;
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  });
};
