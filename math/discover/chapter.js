import { book } from "./book.js";
import { byId, visit, visits } from "./network.js";
import { people, mysteries } from "./people.js";

const branch=location.pathname.split("/").pop().replace(".html","");
const [subject,lead,items]=book[branch];
const make=(tag,css,text)=>{
  const el=document.createElement(tag);el.className=css;el.textContent=text;return el;
};
function link(label,url){
  const a=make("a","",label);a.href=url;return a;
}
const intro=make("div","chapter-scene","");
const progress=make("span","","");
intro.append(make("div","scene-tag","从一个问题出发"),make("p","",lead),progress);
const top=document.querySelector(".reading .lead");
top.before(intro);
const update=()=>{
  const seen=visits();
  const done=items.filter(([id])=>seen.has(branch+"-"+id)).length;
  progress.textContent=subject+"　·　已探索 "+done+" / "+items.length;
};
update();
window.addEventListener("pageshow",update);
for(const [anchor] of items){
  const node=byId[branch+"-"+anchor], heading=document.getElementById(anchor);
  const trial=make("div","trial","");
  const question=make("strong","",node.question);
  question.id="ask-"+anchor;
  trial.setAttribute("role","group");trial.setAttribute("aria-labelledby",question.id);
  const feedback=make("div","feedback","");
  feedback.setAttribute("role","status");
  const choices=make("div","choices","");
  const buttons=[node.correct,node.wrong].map((answer,i)=>{
    const b=make("button","",answer);
    b.type="button";b.setAttribute("aria-pressed","false");
    b.onclick=()=>{
      for(const other of choices.children)other.setAttribute("aria-pressed",other===b);
      b.dataset.right=i===0?"yes":"no";
      feedback.textContent=(i?"再看一步。答案是「"+node.correct+"」。":"猜对了。")+node.why;
      visit(node.id);update();
    };
    return b;
  });
  if(nodesIndex(node.id)%2)buttons.reverse();
  choices.append(...buttons);
  trial.append(make("span","challenge-label","猜一猜"),question,choices,feedback);
  heading.after(trial);
  const nav=make("div","connections","");
  const bridge=node.links.find(l=>l.reason);
  nav.append(link("✧ 在星图中定位","explore.html#star/"+node.id));
  if(bridge)nav.append(link(bridge.to.title+" ↗",bridge.to.url));
  for(const p of people.filter(p=>p.star===node.id))nav.append(link(p.name+"的世界 ↗","explore.html#person/"+p.id));
  for(const p of mysteries.filter(p=>p.star===node.id||p.other===node.id))nav.append(link(p.name+" ↗","explore.html#mystery/"+p.id));
  heading.closest(".entry").append(nav);
}
function nodesIndex(id){return Object.keys(byId).indexOf(id);}
