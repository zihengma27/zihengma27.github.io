const query = document.querySelector("#query");
const reader = document.querySelector("#reader");
const cards = document.querySelector("#cards");
const choices = document.querySelector("#lesson-choice");
const radius = document.querySelector("#radius");
let group = "全部领域";
let activeField;
let previousHash = "";
let openedFromLibrary = false;

const figureObserver = new ResizeObserver(entries => {
  for (const { target } of entries) {
    if (target.id === "torus") drawTorus();
    else drawCard(target, fields.find(field => field.id === target.dataset.id));
  }
});
figureObserver.observe(document.querySelector("#torus"));
radius.addEventListener("input", () => {
  document.querySelector("#radius-value").value = Number(radius.value).toFixed(2);
  drawTorus();
});

function make(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value) element.textContent = value;
  return element;
}

function normalize(value) {
  return value.normalize("NFKC").toLowerCase().replace(/\s+/g,"").replace(/−/g,"-");
}

function lessonHash(field, index) {
  return "#read/" + field.id + "/" + (index + 1);
}

function renderDirectory() {
  const term = normalize(query.value.trim());
  let fieldCount = 0, lessonCount = 0;
  cards.querySelectorAll("canvas").forEach(canvas => figureObserver.unobserve(canvas));
  cards.replaceChildren();
  for (const field of fields) {
    if (group !== "全部领域" && group !== field.group) continue;
    const fieldMatch = normalize([field.name, field.english, field.description].join(" ")).includes(term);
    const matches = field.lessons.map((entry, index) => ({ entry, index })).filter(({entry}) =>
      fieldMatch || normalize(Object.values(entry).join(" ")).includes(term));
    if (!matches.length) continue;
    fieldCount++;
    lessonCount += matches.length;
    const link = make("a","card");
    link.href = lessonHash(field, matches[0].index);
    link.style.setProperty("--accent", field.color);
    link.style.setProperty("--tint", field.tint);
    const canvas = make("canvas");
    canvas.dataset.id = field.id;
    canvas.setAttribute("aria-hidden","true");
    const body = make("div","card-body");
    const foot = make("div","card-foot");
    foot.append(make("i","",field.english),make("span","", matches.length + " 个知识点"));
    body.append(make("h3","",field.name), make("p","",term && !fieldMatch ? matches.map(m=>m.entry.title).join(" · ") : field.description), foot);
    link.append(canvas,body);
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      previousHash = location.hash;
      openedFromLibrary = true;
    });
    cards.append(link);
    figureObserver.observe(canvas);
  }
  document.querySelector("#count").textContent = fieldCount + " 个领域 · " + lessonCount + " 个知识点";
  document.querySelector("#empty").hidden = fieldCount !== 0;
}

const filterBar = document.querySelector("#filters");
function setGroup(value) {
  group = value;
  for (const button of filterBar.children) button.setAttribute("aria-pressed",String(button.textContent === group));
  renderDirectory();
}
for (const label of ["全部领域","数与结构","空间与变化","数据与应用"]) {
  const button = make("button","",label);
  button.type = "button";
  button.addEventListener("click",()=>setGroup(label));
  filterBar.append(button);
}
setGroup(group);
query.addEventListener("input",renderDirectory);
document.querySelector("#clear").addEventListener("click",()=>{
  query.value = "";
  setGroup("全部领域");
  query.focus();
});

function showLocation() {
  const match = /^#read\/([a-z]+)\/(\d+)$/.exec(location.hash);
  const field = match && fields.find(item => item.id === match[1]);
  const index = match ? Number(match[2]) - 1 : -1;
  const entry = field && field.lessons[index];
  if (!entry) {
    if (reader.open) reader.close();
    openedFromLibrary = false;
    return;
  }
  activeField = field;
  const values = {
    "field-name": field.name + " / " + field.english, "lesson-title": entry.title,
    explain: entry.explanation, formula: entry.formula, problem: entry.problem, solution: entry.solution
  };
  for (const [id,value] of Object.entries(values)) document.getElementById(id).textContent = value;
  choices.replaceChildren(...field.lessons.map((item,i)=>new Option(item.title,String(i))));
  choices.value = String(index);
  if (!reader.open) reader.showModal();
  reader.scrollTop = 0;
}

choices.addEventListener("change",()=>{
  history.replaceState(null,"",lessonHash(activeField,Number(choices.value)));
  showLocation();
});
function leaveReader() {
  if (openedFromLibrary) history.back();
  else {
    history.replaceState(null,"",previousHash || "#library");
    showLocation();
    document.querySelector("#library").scrollIntoView();
  }
}
reader.addEventListener("cancel",event=>{ event.preventDefault(); leaveReader() });
document.querySelector("#close").addEventListener("click",leaveReader);
window.addEventListener("hashchange",showLocation);
showLocation();
