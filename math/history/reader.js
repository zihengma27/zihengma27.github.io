import { people } from "../discover/people.js";
import { stories, chapterNames, storyKey } from "./contents.js";
import { essays } from "./essays.js";
import { plate } from "./plates.js";
import { bookmarks } from "../bookmarks.js";

const $ = selector => document.querySelector(selector);
const narrow = matchMedia("(max-width: 620px)");
const compact = matchMedia("(max-width: 840px)");
const catalog = $("#catalog");
const list = $("#timeline");
const filter = $("#filter");
const clean = s => s.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
let current, step = 0;

const saved = bookmarks(showBookmark, message => {
  $("#notice").textContent = message;
  $("#notice").hidden = false;
});
function showBookmark() {
  const active = saved.has(storyKey(current.id));
  $("#save").setAttribute("aria-pressed", active);
  $("#save span").textContent = active ? "已收藏" : "收藏";
  $("#save").title = active ? "取消收藏" : "添加到首页收藏夹";
}
$("#save").onclick = () => saved.toggle(storyKey(current.id));

const entries = stories.map(story => {
  const link = document.createElement("a");
  link.href = "#" + story.id;
  const year = document.createElement("span");
  year.textContent = story.year;
  link.append(year, story.person);
  link.title = story.title;
  link.setAttribute("aria-label", [story.year, story.person, story.title].join(" · "));
  list.append(link);
  const search = clean([story.year, story.person, story.keys, story.title, story.lead].join(" "));
  link.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || story !== current) return;
    e.preventDefault();
    focusStory();
  });
  return { story, link, search };
});
$("#total").textContent = stories.length + " 篇";
function filterTimeline() {
  const q = clean(filter.value);
  for (const { link, search } of entries) link.hidden = !search.includes(q);
  $("#empty").hidden = entries.some(({ link }) => !link.hidden);
}
filter.addEventListener("input", filterTimeline);
filter.addEventListener("keydown", e => {
  if (!e.isComposing && e.key === "Enter") list.querySelector("a:not([hidden])")?.click();
});
function fitCatalog() { catalog.open = !compact.matches; }
fitCatalog();
if (location.hash === "#catalog") catalog.open = true;
compact.addEventListener("change", fitCatalog);
$("#random-story").onclick = () => {
  const others = stories.filter(story => story !== current);
  location.hash = others[Math.floor(Math.random() * others.length)].id;
};

// Give phone readers a paragraph of narrative before the full-width experiment.
function placeDrawing() {
  const drawing = $(".drawing");
  if (narrow.matches) $("#paragraphs p").after(drawing);
  else $(".prose").prepend(drawing);
}
narrow.addEventListener("change", placeDrawing);
function draw() {
  const { svg, caption, action, steps } = plate(current.id, step);
  $("#diagram").innerHTML = svg;
  $("#caption").textContent = caption;
  $("#adjust").textContent = action;
  $("#adjust").onclick = () => {
    step = (step + 1) % steps;
    draw();
  };
}

function focusStory() {
  if (compact.matches) catalog.open = false;
  $("#title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function renderStory() {
  const found = stories.find(item => item.id === location.hash.slice(1));
  current = found || stories.find(item => item.id === "galois");
  if (!found) history.replaceState(null, "", "#" + current.id);
  const { id, title, lead, chapter, lab } = current;
  const essay = essays[id];
  document.title = title + " · 数学史 · mak";
  for (const entry of entries) {
    if (entry.story === current) entry.link.setAttribute("aria-current", "page");
    else entry.link.removeAttribute("aria-current");
  }
  if (list.querySelector("[aria-current]").hidden) {
    filter.value = "";
    filterTimeline();
  }
  $("#scene").textContent = essay.scene;
  // Keep the two halves of a short Chinese headline together on narrow screens.
  const chunks = title.split(/(?<=，)/u);
  $("#title").replaceChildren(...chunks.map(text => {
    const phrase = document.createElement("span");
    phrase.textContent = text;
    return phrase;
  }));
  $("#lead").textContent = lead;
  $(".prose").prepend($(".drawing"));
  $("#paragraphs").replaceChildren(...essay.paragraphs.map(text => {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }));
  $("#puzzle").open = false;
  $("#question").textContent = essay.question;
  $("#answer").textContent = essay.answer;
  $("#sources").replaceChildren(...essay.sources.map(([label, url]) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.textContent = label;
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    item.append(link);
    return item;
  }));
  const [page, anchor] = chapter.split("#");
  document.querySelectorAll(".profile-link").forEach(a => a.remove());
  for (const person of people.filter(p => p.story === id)) {
    const a = document.createElement("a");
    a.className = "profile-link";
    a.href = "explore.html#person/" + person.id;
    a.textContent = "人物档案 · " + person.name + " →";
    $(".related").append(a);
  }
  $("#chapter").href = page + ".html#" + anchor;
  $("#chapter").textContent = "读懂概念 · " + chapterNames[anchor] + " →";
  $("#lab").hidden = !lab;
  if (lab) {
    $("#lab").href = "../#lab/" + lab;
    $("#lab").textContent = "动手实验 · " + (lab === "fourier" ? "傅里叶画笔" : "洛伦兹吸引子") + " →";
  }
  const i = stories.indexOf(current);
  for (const [selector, offset] of [["#previous", -1], ["#following", 1]]) {
    const target = stories[(i + offset + stories.length) % stories.length];
    $(selector).href = "#" + target.id;
    $(selector + " span").textContent = target.title;
  }
  step = 0;
  placeDrawing();
  draw();
  showBookmark();
}
window.addEventListener("hashchange", () => {
  renderStory();
  focusStory();
});
$(".skip").onclick = e => {
  e.preventDefault();
  focusStory();
};
renderStory();
