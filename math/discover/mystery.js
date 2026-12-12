import { zetaMagnitude, primePairs, hailstone, wheel, conflicts, brute } from "./models.js";
const clay = "https://www.claymath.org/millennium/";
export const problems = {
  riemann: {
    hook:"在复平面上寻找会让 ζ 函数消失的点。把竖线从 0.50 移开一点，那些深谷还会触底吗？",
    claim:"黎曼 ζ 函数的每个非平凡零点 s，都满足 Re(s) = 1/2。负偶整数处的平凡零点不在这个断言里。",
    history:"1859 年，黎曼在研究素数个数的论文里提出这个猜想。现在已知临界线上有无穷多个零点。难点是排除临界带内所有偏离这条线的零点。",
    limit:"横轴是虚部 t，纵轴是 |ζ(σ+it)|。曲线用交错级数的欧拉变换近似计算。图上只看 0 ≤ t ≤ 32，显示值接近 0 仍有数值误差。把 σ 调回 0.50，再点选前三个已知零点的近似高度。",
    sources:[["克雷数学研究所 · 黎曼猜想",clay+"riemann-hypothesis/"],["NIST · ζ 函数的零点","https://dlmf.nist.gov/25.10"],["黎曼 1859 年手稿","https://www.claymath.org/collections/riemanns-1859-manuscript/"]]
  },
  goldbach:{
    hook:"把一个偶数从中间劈开，要求左右两块都是素数。100 有六种拆法，换成 98 呢？",
    claim:"每个大于 2 的偶数都可以表示为两个素数之和。两数允许相同，交换顺序算同一组。",
    history:"1742 年哥德巴赫与欧拉的通信引出了这个问题。陈景润证明了一个接近的结果，充分大的偶数可写成一个素数与一个至多含两个素因子（计重数）的整数之和。",
    limit:"每一道弧线对应一组素数，端点表示两个加数。如果两数相同，就在正中画一个圆点。2014 年发表的计算已验证到 4 × 10¹⁸，再大的有限范围也还留着范围之外的偶数。",
    sources:[["MathWorld · 哥德巴赫猜想","https://mathworld.wolfram.com/GoldbachConjecture.html"],["MathWorld · 陈氏定理","https://mathworld.wolfram.com/ChensTheorem.html"],["Oliveira e Silva 等 · 计算验证（PDF）","https://www.ams.org/mcom/2014-83-288/S0025-5718-2013-02787-1/S0025-5718-2013-02787-1.pdf"]]
  },
  collatz:{
    hook:"试试 26，再试试 27。只把起点往前挪一步，为什么回到 1 的路忽然长了这么多？",
    claim:"从任意正整数开始。偶数除以 2，奇数乘 3 再加 1。猜想说，有限步后一定能遇到 1。",
    history:"这个问题常追溯到 1937 年。陶哲轩在 2019 年给出了重要的部分结果。对任意趋向无穷的函数 f，以对数密度衡量，几乎所有起点 n 的轨道都会降到 f(n) 以下。",
    limit:"纵轴用对数刻度，让 1 附近的变化也能看清。计算使用精确整数，最多走 2000 步。即使某次没有走到 1，也可能只差更多步。上面的理论结果同样没有保证每条轨道都到 1。",
    sources:[["MathWorld · 考拉兹猜想","https://mathworld.wolfram.com/CollatzConjecture.html"],["陶哲轩 · 关于几乎所有轨道的结果","https://arxiv.org/abs/1909.03562"]]
  },
  np:{
    hook:"给每个点涂三种颜色中的一种，让相连的两点颜色不同。你能比逐个尝试的程序更早找到答案吗？",
    claim:"若一个判定问题的所有“是”实例都有多项式长度、可在多项式时间内核验的证据，是否总有确定性多项式时间算法判定这个问题？这就是 P 是否等于 NP。",
    history:"1971 年，库克奠定了 NP 完全性理论的基础。一般图的三着色判定是 NP 完全问题。如果有人给出了对所有图都适用的多项式时间算法，就得到了 P = NP。",
    limit:"点一下顶点就换色，虚线表示冲突。这里特意选了容易看出规律的轮图。中心占一种颜色，外圈只能交替用另两种。外圈点数为奇数时就会失败。穷举的耗时只能说明这一种算法的表现。",
    sources:[["克雷数学研究所 · P 与 NP",clay+"p-vs-np/"],["库克 · 正式问题说明（PDF）","https://www.claymath.org/wp-content/uploads/2022/06/pvsnp.pdf"],["华盛顿大学 · 三着色与 NP 完全性（PDF）","https://homes.cs.washington.edu/~anuprao/pubs/CSEp531Autumn23/lecture4.pdf"]]
  }
};

const range = n => Array.from({length:n},(_,i)=>i);
const btn = (label, val) => `<button type="button" data-pick="${val}">${label}</button>`;
const format = n => n.toFixed(2);
function path(points, color="#7addda") {
  return `<polyline fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" points="${points.map(([x,y])=>format(x)+","+format(y)).join(" ")}"/>`;
}
const circle = (x,y,r=4,c="#ffcc7c") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const text = (x,y,s) => `<text x="${x}" y="${y}" fill="#c2d4eb" font-size="14" text-anchor="middle">${s}</text>`;
const svg = content => `<svg viewBox="0 0 480 215" aria-hidden="true">${content}</svg>`;
const slider = (name,label,min,max,step,value) => `<label>${label}<input id="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output></output></label>`;

export function experiment(root, id) {
  const $ = sel => root.querySelector(sel);
  let inputs, preset, draw, current, choose;
  if (id==="riemann") {
    inputs=slider("sigma","实部 σ",.25,.75,.01,.5)+slider("time","虚部 t",0,32,.000001,14.134725);
    preset=[14.134725,21.02204,25.010858].map((n,i)=>btn("零点 "+(i+1),n)).join("")+btn("回到临界线",0);
    choose=v=>{if(v) $("#time").value=v; else $("#sigma").value=.5;};
    let last, curve;
    draw=()=>{
      const s=+$("#sigma").value,t=+$("#time").value;
      if (s!==last) {
        curve=path(range(801).map(i=>[20+i*.55,180-32*zetaMagnitude(s,i/25)]));
        last=s;
      }
      const h=zetaMagnitude(s,t),x=20+t*440/32;
      $("#plot").innerHTML=svg(path([[20,14],[20,180],[460,180]],"#526078")+curve+path([[x,15],[x,180]],"#c59055")+circle(x,180-32*h)+[0,8,16,24,32].map(i=>text(20+i*440/32,202,i)).join(""));
      return "σ = "+format(s)+"　t = "+t.toFixed(6)+"　|ζ| ≈ "+h.toFixed(7);
    };
  } else if(id==="np"){
    let n=6, colors=Array(7).fill(0), message="";
    inputs="";
    preset=btn("外圈 6 点",6)+btn("外圈 7 点",7)+btn("让程序穷举",0);
    choose=v=>{
      if(v){n=v; colors=Array(n+1).fill(0);message="";return;}
      const outcome=brute(n);
      if(outcome.colors) colors=outcome.colors;
      message=outcome.colors ? "穷举在第 "+outcome.count+" 种方案找到解。" : "试完 "+outcome.count+" 种，确认此图无解。";
    };
    draw=()=>{
      const pts=range(n).map(i=>[240+84*Math.sin(2*Math.PI*i/n),107-84*Math.cos(2*Math.PI*i/n)]).concat([[240,107]]);
      const conflict=conflicts(n,colors).length;
      const focus=document.activeElement?.dataset.vertex;
      $("#plot").innerHTML=svg(wheel(n).map(([a,b])=>`<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke-width="2.6" ${colors[a]===colors[b]?'stroke="#ff9480" stroke-dasharray="6 6"':'stroke="#a3c6d6"'}/>`).join(""))+
        pts.map(([x,y],i)=>`<button data-vertex="${i}" aria-label="顶点 ${i+1}，颜色 ${colors[i]+1}，点击换色" style="left:${x/4.8}%;top:${y/2.15}%;background:${["#f8c885","#79e1df","#c2a8ff"][colors[i]]}">${"ABC"[colors[i]]}</button>`).join("");
      if(focus!=null) $('[data-vertex="'+focus+'"]')?.focus({preventScroll:true});
      return message+(conflict ? " 当前还有 "+conflict+" 条边同色。" : " 着色成功！")+ " 检查一次最多看 "+(n*2)+" 条边。";
    };
    current=i=>{ colors[i]=(colors[i]+1)%3;message=""; };
  } else {
    const gold=id==="goldbach";
    inputs=`<form><label>${gold?"偶数 4 至 10000":"起点 1 至 1000000"}<input id="start" required type="number" min="${gold?4:1}" max="${gold?10000:1000000}" step="${gold?2:1}" value="${gold?100:27}"></label><button>计算</button></form>`;
    preset=(gold?[28,98,100,2026]:[26,27,97,837799]).map(n=>btn(n,n)).join("");
    choose=v=>{ $("#start").value=v; };
    draw=()=>{
      const n=+$("#start").value;
      if(gold){
        const pairs=primePairs(n);
        const arcs=pairs.map(([a,b])=>{
          const d=215*(b-a)/n;
          return a===b?circle(240,184,5):`<path d="M${240-d} 184 Q240 ${184-1.55*d} ${240+d} 184" fill="none" stroke="${a%4===1?"#ffcb82":"#7bdcde"}" stroke-opacity="${Math.max(.15,Math.min(1,12/pairs.length))}" stroke-width="2"/>`;
        });
        $("#plot").innerHTML=svg(path([[25,184],[455,184]],"#7890aa")+arcs.join("")+text(25,205,"0")+text(240,205,n/2)+text(455,205,n));
        $("#numbers").textContent=pairs.map(([a,b])=>a+" + "+b).join("　·　");
        return n+" 有 "+pairs.length+" 种素数拆法";
      }
      const list=hailstone(n), high=list.reduce((a,b)=>a>b?a:b);
      const points=list.map((v,i)=>[24+i*432/Math.max(1,list.length-1),178-145*Math.log(Number(v))/Math.max(1,Math.log(Number(high)))]);
      $("#plot").innerHTML=svg(path(points)+circle(...points[0])+circle(...points.at(-1))+text(31,203,"起点")+text(439,203,"第 "+(list.length-1)+" 步"));
      $("#numbers").textContent=list.join(" → ");
      return "从 "+n+" 出发，"+(list.length-1)+" 步"+(list.at(-1)===1n?"到达 1":"达到计算上限")+"，最高到 "+high;
    };
  }
  root.innerHTML=`<div id="plot" class="${id}"></div><p id="reading" role="status"></p><div class="inputs">${inputs}</div><div class="preset">${preset}</div>`+
    (inputs.includes("<form>")?'<details><summary>展开全部数值</summary><p id="numbers"></p></details>':"");
  function paint(){
    $("#reading").textContent=draw();
    root.querySelectorAll("output").forEach(o=>{o.value=o.previousElementSibling.value;});
  }
  root.oninput=e=>{ if(e.target.type==="range") paint(); };
  root.onsubmit=e=>{e.preventDefault();paint();};
  root.onclick=e=>{
    if(e.target.dataset.pick!=null) choose(+e.target.dataset.pick);
    else if(e.target.dataset.vertex!=null) current(+e.target.dataset.vertex);
    else return;
    paint();
  };
  paint();
}
