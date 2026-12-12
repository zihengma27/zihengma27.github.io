import { papers, branches } from "./papers.js";
import { bookmarks } from "./bookmarks.js";

const $ = selector => document.querySelector(selector);
const shelves = $("#shelves");
const section = $(".chapter-papers");
const subject = $("#discipline");
const search = $("#keywords");
const favorites = $("#favorites");
const normalize = s => s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f\s]/g, "");
const saved = bookmarks(update, message => { $(".paper-note").textContent = message; });
const rows = new Map();
const groups = new Map();

function link(url, label, external = false) {
  const a = document.createElement("a");
  a.href = url;
  a.textContent = label;
  if (external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}

function paperRow(paper) {
  const row = document.createElement("li");
  const title = link(paper.url, paper.title, true);
  title.className = "paper-title";
  title.lang = "en";
  const byline = document.createElement("p");
  byline.textContent = paper.authors;
  const info = document.createElement("div");
  info.className = "paper-info";
  info.append(paper.year + "　·　" + paper.source);
  if (paper.record) info.append(link(paper.record, "版本 ↗", true));
  const button = document.createElement("button");
  button.type = "button";
  button.addEventListener("click", () => saved.toggle(paper.id));
  const open = link(paper.url, "PDF ↗", true);
  open.className = "open-pdf";
  open.setAttribute("aria-label", "打开 PDF · " + paper.title);
  info.append(button, open);
  row.append(title, byline, info);
  const key = normalize([paper.subject, paper.title, paper.authors, paper.tags, paper.year, paper.source, paper.record].join(" "));
  rows.set(paper.id, { paper, row, button, key });
  return row;
}

function update() {
  const query = normalize(search?.value || "");
  let count = 0;
  const visible = new Set();
  for (const [id, { row, paper, button, key }] of rows) {
    const active = saved.has(id);
    button.setAttribute("aria-pressed", active);
    button.setAttribute("aria-label", (active ? "取消收藏 " : "收藏 ") + paper.title);
    button.textContent = active ? "★ 已收藏" : "☆ 收藏";
    row.hidden = !!shelves && ((subject.value && subject.value !== paper.branch) ||
      !key.includes(query) || (favorites.getAttribute("aria-pressed") === "true" && !active));
    if (!row.hidden) {
      visible.add(paper.branch);
      count++;
    }
  }
  if (shelves) {
    for (const [id, group] of groups) group.hidden = !visible.has(id);
    $("#count").textContent = visible.size + " 个分支 · " + count + " 篇";
    $("#clear").hidden = count > 0;
  }
}

for (const branch of branches) {
  if (!shelves && section.dataset.branch !== branch) continue;
  const entries = papers.filter(paper => paper.branch === branch);
  const list = document.createElement("ol");
  list.className = "paper-list";
  list.append(...entries.map(paperRow));
  if (shelves) {
    const group = document.createElement("section");
    const name = entries[0].subject;
    const heading = document.createElement("h2");
    heading.append(name, link(branch + ".html", "通读本章 →"));
    group.append(heading, list);
    groups.set(branch, group);
    shelves.append(group);
    subject.add(new Option(name, branch));
  } else {
    section.append(list);
  }
}
if (shelves) {
  subject.onchange = search.oninput = update;
  favorites.onclick = () => {
    favorites.setAttribute("aria-pressed", favorites.getAttribute("aria-pressed") !== "true");
    update();
  };
  $("#clear").onclick = () => {
    search.value = subject.value = "";
    favorites.setAttribute("aria-pressed", false);
    update();
    search.focus();
  };
}
update();
