import { galaxy } from "./galaxy.js";
import { visits, nodes } from "./network.js";

const sky=document.querySelector("#sky");
galaxy(sky,node=>{location.href="math/explore.html#star/"+node.id;},true);
document.querySelector("#lucky-star").onclick=()=>{
  const seen=visits(), remaining=nodes.filter(n=>!seen.has(n.id));
  const pool=remaining.length?remaining:nodes;
  location.href="math/explore.html#star/"+pool[Math.floor(Math.random()*pool.length)].id;
};
function progress(){
  document.querySelector("#discovered").textContent=visits().size+" / "+nodes.length+" 已探索";
}
window.addEventListener("pageshow",progress);
progress();
