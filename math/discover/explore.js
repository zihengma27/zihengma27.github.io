import { nodes, byId, volumes, visits, visit } from "./network.js";
import { people, mysteries, findPerson, findMystery } from "./people.js";
import { galaxy } from "./galaxy.js";
import { problems, experiment } from "./mystery.js";
import { storyIndex } from "../history/contents.js";
import { essays } from "../history/essays.js";
import { plate } from "../history/plates.js";

const $=q=>document.querySelector(q);
const space=$("#space");
let view,scope,map;
const href=(kind,id,label)=>`<a href="#${kind}/${id}">${label}</a>`;
const topic=id=>`<a href="${byId[id].url}">${byId[id].title} ↗</a>`;
const star=id=>href("star",id,"✧ "+byId[id].subject);
const source=([label,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
const tag=s=>`<span class="kicker">${s}</span>`;
function initMap(){
  space.className="cosmos";
  space.innerHTML=`<div class="mapcolumn"><div class="maphead"><h1>数学宇宙</h1><span id="seen"></span></div>
    <div class="viewport"><canvas id="stars" aria-label="数学概念三维星图。可以在下方列表选择任一概念。"></canvas>
    <div class="camera"><button data-camera="play"></button><button data-camera="out" aria-label="缩小">−</button><button data-camera="in" aria-label="放大">＋</button><button data-camera="reset">复位</button></div>
    <span class="hint">拖动旋转 · 滚轮或双指缩放</span></div>
    <div class="legend">${volumes.map(([s,c])=>`<span style="--c:${c}">${s}</span>`).join("")}<span style="--c:#ffce87">金环 · 已探索</span></div></div>
    <aside><div class="locate"><select id="pick" aria-label="定位概念">${volumes.map(([v],i)=>`<optgroup label="${v}">${nodes.filter(n=>n.group===i).map(n=>`<option value="${n.id}">${n.subject} · ${n.title}</option>`).join("")}</optgroup>`).join("")}</select><button id="jump">随机</button></div>
    <div id="topic" aria-live="polite"></div></aside>`;
  const go=n=>{location.hash="star/"+n.id;};
  map=galaxy($("#stars"),go);
  $("#pick").onchange=e=>go(byId[e.target.value]);
  $("#jump").onclick=()=>{
    const seen=visits(), unseen=nodes.filter(n=>!seen.has(n.id)),pool=unseen.length?unseen:nodes.filter(n=>n!==scope);
    go(pool[Math.floor(Math.random()*pool.length)]);
  };
}
function showTopic(n){
  map.select(n);
  $(".cosmos aside").scrollTop=0;
  $("#seen").textContent=visits().size+" / 77 已探索";
  $("#pick").value=n.id;
  const extras=[
    ...people.filter(p=>[p.star,p.other].includes(n.id)).map(p=>href("person",p.id,p.name+" ↗")),
    ...mysteries.filter(p=>[p.star,p.other].includes(n.id)).map(p=>href("mystery",p.id,p.name+" ↗"))
  ];
  const links=n.links.map(({to,reason})=>`<a class="bridge" href="#star/${to.id}"><b style="--c:${to.color}">${to.title} →</b><small>${reason||"同章 · "+to.subject}</small></a>`);
  $("#topic").innerHTML=`${tag(n.subject)}<h2>${n.title}</h2><p>${n.question}</p>
    <a class="gold-button" href="${n.url}">试着回答，打开图鉴 →</a>
    <div class="related-links">${extras.join("")}</div>
    <h3>从这里出发</h3>${links.join("")}`;
}
function side(kind,item){
  const isPerson=kind==="person",rows=isPerson?people:mysteries;
  const title=isPerson?"数学家的世界":"未解之谜";
  space.className="shelf";
  space.innerHTML=`<aside><h2>${title}</h2>
    <select class="small-pick" aria-label="选择${isPerson?"数学家":"未解问题"}">${rows.map(p=>`<option value="${p.id}" ${p===item?"selected":""}>${p.name} · ${p.field}</option>`).join("")}</select>
    <nav>${rows.map(p=>`<a href="#${kind}/${p.id}" ${p===item?'aria-current="page"':""}>${p.name}<small>${isPerson?p.years:p.field}</small></a>`).join("")}</nav>
    <button id="shuffle">随机${isPerson?"拜访":"探索"} ↗</button></aside><article></article>`;
  $(".small-pick").onchange=e=>location.hash=kind+"/"+e.target.value;
  $("#shuffle").onclick=()=>{
    const choices=rows.filter(p=>p!==item);
    location.hash=kind+"/"+choices[Math.floor(Math.random()*choices.length)].id;
  };
}
function showPerson(p){
  side("person",p);
  const sources=[["圣安德鲁斯大学 · MacTutor 传记","https://mathshistory.st-andrews.ac.uk/Biographies/"+p.bio+"/"]];
  if(p.story) sources.push(...essays[p.story].sources.filter(([,url])=>!url.includes("/Biographies/")).slice(0,2));
  if(p.id==="riemann")sources.push(problems.riemann.sources[2]);
  const plateId=p.id==="gauss"?"germain":p.id==="riemann"?null:p.story;
  const portrait=["euler","gauss"].includes(p.id);
  const art=portrait?`<img class="portrait" src="portraits/${p.id}.jpg" alt="${p.name}肖像">`:plateId?plate(plateId).svg:'<div class="zero-mark">ζ<small>½ + it</small></div>';
  const story=p.story?`<a class="gold-button" href="history.html#${p.story}">${storyIndex[p.story].title} →</a>`:"";
  const mystery=p.mystery?href("mystery",p.mystery,findMystery(p.mystery).name+" →"):"";
  $("article").innerHTML=`<div class="profile">
    <div>${tag(p.years+"　/　"+p.field)}<h1>${p.name}</h1><em>${p.latin}</em>
    <p class="hook">${p.hook}</p></div><figure>${art}<figcaption>${p.mark}</figcaption></figure></div>
    <div class="narrative"><h3>人生一页</h3><p>${p.life}</p><h3>把想法放到纸上</h3><p>${p.work}</p>
    <div class="related-links">${star(p.star)}${topic(p.star)}${topic(p.other)}${mystery}${p.lab?'<a href="../#lab/fourier">傅里叶画笔 →</a>':""}</div>
    <h3>人物与思想</h3><p>${p.link}</p>
    <div class="related-links">${story}${href("person",p.next,"下一位 · "+findPerson(p.next).name+" →")}</div>
    <div class="citations"><h3>档案与延伸阅读 · 联网</h3>${sources.map(source).join("")}</div></div>`;
}
function showProblem(p){
  side("mystery",p);
  const data=problems[p.id];
  $("article").innerHTML=`${tag(p.field+"　/　尚未解决")}<h1>${p.name}</h1>
    <p class="hook">${data.hook}</p><p class="statement">${data.claim}</p>
    <div id="bench"></div><div class="narrative"><h3>已知的进展</h3><p>${data.history}</p>
    <h3>这次实验能说明多少？</h3><p>${data.limit}</p>
    <div class="related-links">${star(p.star)}${topic(p.star)}${topic(p.other)}${p.person?href("person",p.person,findPerson(p.person).name+"的世界 →"):""}</div>
    <div class="citations"><h3>问题与论文 · 联网</h3>${data.sources.map(source).join("")}</div></div>`;
  experiment($("#bench"),p.id);
}
function route(){
  const [kind,id]=location.hash.slice(1).split("/");
  const item=kind==="person"?findPerson(id):kind==="mystery"?findMystery(id):kind==="star"&&Object.hasOwn(byId,id)?byId[id]:null;
  if(!item){history.replaceState(null,"","#star/real-fourier");route();return;}
  if(kind!==view){map?.destroy();map=null;}
  scope=item;
  document.title=(item.title||item.name)+" · mak";
  for(const a of document.querySelectorAll("header a")) {
    if(a.hash.startsWith("#"+kind+"/"))a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  }
  if(kind==="star"){
    visit(item.id);
    if(!map)initMap();
    showTopic(item);
  }else if(kind==="person")showPerson(item);
  else showProblem(item);
  view=kind;
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);
window.addEventListener("pageshow",e=>{if(e.persisted&&view==="star")showTopic(scope);});
route();
