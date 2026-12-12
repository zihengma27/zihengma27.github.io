import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { byId, nodes, edges } from "../math/discover/network.js";
import { people, mysteries, findPerson, findMystery } from "../math/discover/people.js";
import { problems } from "../math/discover/mystery.js";
import { essays } from "../math/history/essays.js";
import { storyIndex } from "../math/history/contents.js";
import { zetaMagnitude, primePairs, hailstone, brute, conflicts } from "../math/discover/models.js";

// Reviewed independently of the order in which the UI presents the two options.
const expected = {
  logic: ["能","未必","可以","还缺一步"],
  sets: ["不同","可以","归入","有，是 1"],
  systems: ["未必","没有","反向","不能"],
  integers: ["6","不可以","星期五","可以"],
  linear: ["不可能","不能","(3,0)","是"],
  structures: ["恒等操作","不一定","所有 3 的倍数","4 个"],
  geometry: ["5","0","椭圆","9 倍"],
  topology: ["不在","不是","找不到","不会"],
  manifolds: ["不变","2 个","环面","减半"],
  calculus: ["仍是 4","不是","0","0"],
  real: ["1","不能","0","0","0"],
  complex: ["始终为 1","不能","2πi","能"],
  counting: ["12 种","10","一定","5 条"],
  graphs: ["不可能","能","7 条","邻点的个数"],
  probability: ["1/2","1/2","不矛盾","一半"],
  statistics: ["中位数","0.8","方法的覆盖率","0"],
  equations: ["3e","满足","回到 0 附近","sin 3x"],
  optimization: ["不能","一定","来回跳动","(1,0)"],
  numerical: ["真值为 10","原来的 1/1024","偏大","会"],
};

test("Every atlas section has a star, a question, and the reviewed answer", async () => {
  assert.equal(nodes.length,77);
  assert.equal(Object.keys(byId).length,77);
  for (const [branch,key] of Object.entries(expected)) {
    const html=await readFile(new URL("../math/"+branch+".html",import.meta.url),"utf8");
    assert.ok(html.includes('src="discover/chapter.js"'));
    const sections=nodes.filter(n=>n.branch===branch);
    assert.deepEqual(sections.map(n=>n.correct),key,branch);
    assert.equal(sections.length,html.match(/class="entry"/g).length);
    for (const n of sections) {
      assert.ok(html.includes('<h2 id="'+n.anchor+'">'+n.title+'</h2>'),n.id);
      assert.ok(n.question && n.why && n.wrong && n.correct!==n.wrong,n.id);
    }
  }
});

test("Links are unique, bidirectional, fully connected, and explain cross-chapter jumps",()=>{
  const visited=new Set([nodes[0]]);
  for (const node of visited) {
    assert.equal(new Set(node.links.map(link=>link.to)).size,node.links.length);
    for (const {to,reason} of node.links) {
      assert.notEqual(node,to);
      assert.ok(to.links.some(link=>link.to===node&&link.reason===reason));
      if (node.branch!==to.branch) assert.ok(reason);
      visited.add(to);
    }
  }
  assert.equal(visited.size,77);
  assert.equal(edges.length,103);
});

test("All profiles, essays and unsolved problems lead to existing destinations",()=>{
  assert.equal(people.length,12);
  assert.equal(mysteries.length,4);
  for (const p of [...people,...mysteries]) {
    assert.ok(byId[p.star]&&byId[p.other],p.id);
    if(p.story) assert.ok(essays[p.story]&&storyIndex[p.story]);
    if(p.mystery) assert.ok(findMystery(p.mystery));
    if(p.person) assert.ok(findPerson(p.person));
  }
  for (const p of people) assert.ok(findPerson(p.next));
  for (const p of mysteries) assert.ok(problems[p.id]?.sources.length>=2);
});

test("The zeta plot matches a non-zero value and the first three positive zero heights",()=>{
  assert.ok(Math.abs(zetaMagnitude(.5,0)-1.4603545088095868)<1e-10);
  for(const t of [14.13472514,21.02203964,25.01085758]){
    assert.ok(zetaMagnitude(.5,t)<1e-7);
    assert.ok(zetaMagnitude(.75,t)>.01);
  }
});

test("Goldbach pairs are unordered and retain repeated primes",()=>{
  assert.deepEqual(primePairs(4),[[2,2]]);
  assert.deepEqual(primePairs(98),[[19,79],[31,67],[37,61]]);
  assert.equal(primePairs(100).length,6);
  for(const n of [2,3,5,10002,NaN]) assert.throws(()=>primePairs(n),RangeError);
});

test("Collatz paths count steps, preserve integer peaks and check the input range",()=>{
  assert.deepEqual(hailstone(1),[1n]);
  assert.equal(hailstone(26).length-1,10);
  const path=hailstone(27);
  assert.equal(path.length-1,111);
  assert.equal(path.reduce((a,b)=>a>b?a:b),9232n);
  assert.equal(hailstone(837799).length-1,524);
  for(const n of [0,1.2,1000001,NaN]) assert.throws(()=>hailstone(n),RangeError);
});

test("The coloring search supplies a valid witness or exhausts every assignment",()=>{
  const {colors}=brute(6);
  assert.equal(colors.length,7);
  assert.deepEqual(conflicts(6,colors),[]);
  assert.deepEqual(brute(7),{colors:null,count:6561});
});
