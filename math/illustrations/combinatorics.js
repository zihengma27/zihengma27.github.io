import { C, DASH, plate } from "./drawing.js?v=1";

const names = "ABCDEFGH";
const nodes = [[175,128],[240,43],[386,48],[468,128],[385,210],[240,216]];
const spanning = [[0,1],[1,2],[2,3],[3,4],[4,5]];
const extra = [[0,5],[1,4],[0,3]];
const graph = [...spanning,...extra];

function vertices(g, positions, color, radius = 18) {
  positions.forEach((point,i) => {
    const tint = color(i);
    g.circle(point,radius,C.ground,tint,2);
    g.label(names[i],point,tint);
  });
}

function choose(n,k) {
  let value=1;
  for (let i=1;i<=k;i++) value=value*(n-i+1)/i;
  return Math.round(value);
}

export const illustrations = {
  counting: {
    rules: plate("成对选择排成一张网格", "选一行再选一列，恰好得到一个有序对。每个金点代表当前添入的一种搭配。", "行的选择数", [1,6,3], (g,p) => {
      const q=4;
      for (let i=0;i<q;i++) g.label("B"+(i+1),[210+82*i,27],C.muted);
      for (let j=0;j<6;j++) {
        const y=60+33*j;
        if (j<p) g.label("A"+(j+1),[125,y],j===p-1 ? C.sun : C.mint);
        for (let i=0;i<q;i++) {
          g.circle([210+82*i,y],8,j===p-1 ? C.sun : j<p ? C.mint : C.ground,j<p ? null : C.grid,1.5);
        }
      }
      return p + " 种行选择，每行 " + q + " 种列选择，共 " + p*q + " 个有序对。";
    }),
    binomial: plate("帕斯卡三角的系数怎样叠加", "下一行的每个数由上方相邻两项相加得到。两侧的数始终为 1。", "展开次数 n", [0,7,5], (g,n) => {
      for (let row=0;row<=7;row++) {
        const y=26+row*30;
        for (let k=0;k<=row;k++) {
          const x=320+(k-row/2)*63;
          if (row<=n && k>0 && k<row) {
            g.path([[x-31.5,y-30],[x,y],[x+31.5,y-30]],row===n ? C.dim : C.grid,1.2);
          }
        }
      }
      for (let row=0;row<=n;row++) {
        const y=26+row*30;
        for (let k=0;k<=row;k++) {
          const x=320+(k-row/2)*63,color=row===n ? C.sun : C.mint;
          g.box(x-21,y-13,42,26,row===n ? "#624d30" : C.ground,row===n ? color : C.dim);
          g.label(choose(row,k),[x,y],color);
        }
      }
      const row=Array.from({ length:n+1 },(_,k)=>choose(n,k));
      return "(x + y) 的 " + n + " 次展开系数依次为 " + row.join("、") + "，它们的和为 " + 2**n + "。";
    }),
    pigeonhole: plate("把对象分给四个盒子", "图中轮流放入，以便尽可能均匀。再怎样分配，也无法让最多的那个盒子低于这个下界。", "对象数 n", [1,29,13], (g,n) => {
      const k=4, bound=Math.ceil(n/k);
      for (let i=0;i<k;i++) {
        const count=Math.floor((n+k-1-i)/k), left=55+137*i;
        const color=count===bound ? C.sun : C.mint;
        g.box(left,58,120,133,color+"16",color);
        for (let j=0;j<count;j++) {
          g.dot([left+36+48*(j%2),83+29*Math.floor(j/2)],color,7.4);
        }
        g.label(count,[left+60,217],color);
      }
      return n + " 个对象放进 4 个盒子，至少有一盒含 " + bound + " 个，因为 4 × " + (bound-1) + " < " + n + "。";
    }),
    generating: plate("沿表格斜线收集同次项", "格子填入 aᵢbⱼ。所有满足 i + j = k 的格子相加，得到乘积的第 k 次系数。", "次数 k", [0,4,2], (g,k) => {
      const a=[1,2,1], b=[1,1,1];
      let coefficient=0;
      for (let i=0;i<3;i++) {
        const y=82+59*i;
        g.label("i="+i,[124,y],C.muted);
        for (let j=0;j<3;j++) {
          const x=219+j*101;
          if (!i) g.label("j="+j,[x,34],C.muted);
          const hit=i+j===k;
          if (hit) coefficient+=a[i]*b[j];
          g.box(x-43,y-23,86,46,hit ? "#604e32" : "#25463a",hit ? C.sun : C.dim);
          g.label(a[i]*b[j],[x,y],hit ? C.sun : C.text);
        }
      }
      return "(1 + 2x + x²)(1 + x + x²) 中，次数为 " + k + " 的项的系数为 " + coefficient + "。";
    }),
  },

  graphs: {
    degree: plate("一个顶点的度就是亮起的边数", "切换顶点时，只给与它相接的边上色。每条边也都会计入另一个端点的度。", "顶点（A–F）", [1,6,2], (g,k) => {
      const node=k-1;
      let degree=0;
      graph.forEach(([u,v]) => {
        const selected=u===node || v===node;
        degree+=Number(selected);
        g.path([nodes[u],nodes[v]],selected ? C.sun : C.dim,selected ? 3.2 : 1.6);
      });
      vertices(g,nodes,i=>i===node ? C.sun : C.text);
      return names[node] + " 的度为 " + degree + "。整张图有 " + graph.length + " 条边，所有顶点的度合计 " + graph.length*2 + "。";
    }),
    paths: plate("可达的点一层层被点亮", "从 A 出发，每一步允许多走一条边。右边的三个顶点处在另一个连通分量里。", "最多走几步", [0,3,1], (g,k) => {
      const points=[[68,129],[159,60],[159,199],[269,129],[370,129],[491,73],[568,130],[491,192]];
      const edges=[[0,1],[0,2],[1,3],[2,3],[3,4],[5,6],[5,7],[6,7]];
      const shortest=[0,1,1,2,3,Infinity,Infinity,Infinity];
      edges.forEach(([a,b]) => {
        const reached=shortest[a]<=k && shortest[b]<=k;
        g.path([points[a],points[b]],reached ? C.mint : C.dim,reached ? 2.8 : 1.6);
      });
      g.path([[424,39],[424,227]],C.grid,1.5,DASH);
      vertices(g,points,i=>i===0 ? C.sun : shortest[i]<=k ? C.mint : C.muted,16);
      const reachable=shortest.filter(distance=>distance<=k).length;
      return "走至多 " + k + " 步可从 A 到达 " + reachable + " 个顶点（包括 A）。右侧分量始终不可达。";
    }),
    trees: plate("去掉环上的边，保留一棵树", "灰色虚线表示已移走的边。原有六个顶点在全过程中保持连通。", "已移走的边", [0,3,1], (g,k) => {
      extra.forEach(([u,v],i)=>{
        const removed=i<k;
        g.path([nodes[u],nodes[v]],removed ? C.dim : C.sun,removed ? 1.2 : 2.5,removed ? DASH : []);
      });
      spanning.forEach(([u,v]) => g.path([nodes[u],nodes[v]],C.mint,2.8));
      vertices(g,nodes,()=>C.text);
      return "当前有 6 个顶点、" + (graph.length-k) + " 条边。" + (k===3 ? "留下的图连通且无环，是一棵生成树。" : "金边还能移除，蓝绿色路径维持连通。");
    }),
    matrix: plate("矩阵的幂汇总了游走次数", "右侧是 A 的 k 次幂。金格记录左图中从顶点 A 到顶点 D 的游走数。", "游走长度 k", [0,6,2], (g,k) => {
      const points=[[51,130],[133,59],[133,201],[214,130]];
      const edges=[[0,1],[0,2],[1,2],[1,3],[2,3]];
      const make=(fill)=>Array.from({length:4},(_,i)=>Array.from({length:4},(_,j)=>fill(i,j)));
      const adjacency=make(()=>0);
      edges.forEach(([u,v])=>{
        adjacency[u][v]=adjacency[v][u]=1;
        g.path([points[u],points[v]],C.dim,2.1);
      });
      vertices(g,points,i=>i===0||i===3 ? C.sun : C.text);
      let matrix=make((i,j)=>Number(i===j));
      for (let step=0;step<k;step++) {
        matrix=make((i,j)=>matrix[i].reduce((sum,count,m)=>sum+count*adjacency[m][j],0));
      }
      for (let i=0;i<4;i++) {
        const y=75+i*44;
        g.label(names[i],[312,y],C.muted);
        for (let j=0;j<4;j++) {
          const x=357+j*61;
          if (!i) g.label(names[j],[x,31],C.muted);
          const active=i===0 && j===3;
          g.box(x-27,y-20,54,40,active ? "#665435" : "#214135",active ? C.sun : C.grid);
          g.label(matrix[i][j],[x,y],active ? C.sun : C.text);
        }
      }
      return "长度为 " + k + " 的 A → D 游走有 " + matrix[0][3] + " 条。游走可以重复经过同一个顶点。";
    }),
  },
};
