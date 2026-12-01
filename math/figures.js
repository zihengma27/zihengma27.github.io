const turn = 2 * Math.PI;

function drawing(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

function line(ctx, points, color, weight = 1) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.stroke();
}

function sample(count, fun) {
  return Array.from({ length: count + 1 }, (_, i) => fun(i / count));
}

function drawTorus() {
  const { ctx, width, height } = drawing(document.querySelector("#torus"));
  const r = Number(document.querySelector("#radius").value);
  const scale = Math.min(width / 4.9, height / 3.35);
  const project = (u, v) => {
    const ring = 1.35 + r * Math.cos(v);
    const x = ring * Math.cos(u), y = ring * Math.sin(u), z = r * Math.sin(v);
    const vertical = y * .53 - z * .848;
    return [width / 2 + scale * (.957 * x + .29 * vertical),
      height / 2 + scale * (-.29 * x + .957 * vertical), .848 * y + .53 * z];
  };
  const faces = [];
  for (let i = 0; i < 64; i++) {
    for (let j = 0; j < 20; j++) {
      const u = i * turn / 64, v = j * turn / 20;
      const points = [project(u,v), project(u + turn/64,v), project(u + turn/64,v + turn/20), project(u,v + turn/20)];
      faces.push({ points, depth: points.reduce((sum,p) => sum + p[2], 0) / 4, light: (1 + Math.sin(v) * .75 + Math.cos(u) * .25) / 2 });
    }
  }
  faces.sort((a,b) => a.depth - b.depth);
  faces.forEach(({ points, depth, light }) => {
    ctx.beginPath();
    points.forEach(([x,y], index) => index ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle = 'hsl(255 29% ' + (20 + light * 20) + '%)';
    ctx.fill();
    ctx.strokeStyle = 'hsla(259, 86%, ' + (66 + light * 18) + '%, ' + (.48 + (depth + 2) * .1) + ')';
    ctx.lineWidth = .85;
    ctx.stroke();
  });
}

function drawCard(canvas, field) {
  const { ctx, width, height } = drawing(canvas);
  const c = field.color;
  ctx.translate(width/2, height/2);
  const scale = Math.min(width / 217, height / 114);
  ctx.scale(scale,scale);
  const stroke = (pts, opacity = "cc", weight = 1.25) => line(ctx,pts,c + opacity,weight);
  const dot = (x,y,r=2.5) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x,y,r,0,turn); ctx.fill();
  };
  for (let x = -200; x <= 200; x += 14) {
    for (let y = -56; y <= 56; y += 14) {
      ctx.fillStyle = c + "27"; ctx.fillRect(x,y,1.2,1.2);
    }
  }
  switch (field.id) {
    case "analysis":
      for (let i=0;i<15;i++) {
        stroke(sample(100,t => [t*204-102, Math.sin(t*turn*1.17 + i*.11)*22 + i*1.95-15]), "bb");
      }
      break;
    case "linear": {
      const p = (x,y,z) => [(x-y)*27, (x+y)*11-z*26];
      for (let i=0;i<=2;i++) {
        stroke([p(i,0,0),p(i,2,0),p(i,2,2),p(i,0,2),p(i,0,0)]);
        stroke([p(0,i,0),p(2,i,0),p(2,i,2),p(0,i,2),p(0,i,0)]);
        stroke([p(0,0,i),p(2,0,i),p(2,2,i),p(0,2,i),p(0,0,i)]);
      }
      break;
    }
    case "geometry":
      for (let i=0;i<14;i++) {
        stroke(sample(96,t => [48*Math.cos(turn*t)*Math.cos(i*Math.PI/14)-11*Math.sin(turn*t), 40*Math.sin(turn*t)+10*Math.cos(turn*t)*Math.cos(i*Math.PI/14)]),"a6");
      }
      for(let j=-2;j<=2;j++) {
        const lat=j*Math.PI/7;
        stroke(sample(80,t=>[48*Math.cos(lat)*Math.cos(turn*t)-11*Math.sin(lat),40*Math.sin(lat)+10*Math.cos(lat)*Math.cos(turn*t)]),"ac");
      }
      break;
    case "chance": {
      const y = x => 35 - 69*Math.exp(-x*x/1500);
      for (let x=-81;x<=81;x+=7) {
        ctx.fillStyle = c + "38"; ctx.fillRect(x, y(x), 5, 35-y(x));
      }
      stroke(sample(110,t=>[t*180-90,y(t*180-90)]),"ff",2);
      stroke([[-96,35],[96,35]],"88"); break;
    }
    case "numbers":
      for(let n=1;n<=200;n++) {
        const angle=n*2.39996, radius=3.35*Math.sqrt(n);
        const prime=n>1 && !Array.from({length:Math.max(0,Math.floor(Math.sqrt(n))-1)},(_,k)=>k+2).some(k=>n%k===0);
        if(prime) dot(Math.cos(angle)*radius,Math.sin(angle)*radius,2.4);
        else {ctx.fillStyle=c+"55";ctx.fillRect(Math.cos(angle)*radius,Math.sin(angle)*radius,1.4,1.4)}
      }
      break;
    case "discrete": {
      const nodes=[[-79,8],[-45,-32],[-30,35],[1,-5],[28,-37],[48,32],[78,-4]];
      [[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[3,5],[3,6],[4,6],[5,6]].forEach(([a,b])=>stroke([nodes[a],nodes[b]],"9f"));
      nodes.forEach(([x,y])=>dot(x,y,4.2)); break;
    }
    case "optimize":
      for(let k=1;k<=9;k++) stroke(sample(96,t=>[k*9*Math.cos(turn*t), k*4*Math.sin(turn*t)-k*1.8*Math.cos(turn*t)]),"9e");
      stroke([[-66,20],[-34,-4],[-14,6],[0,0]],"ff",2);
      [[-66,20],[-34,-4],[-14,6],[0,0]].forEach(([x,y])=>dot(x,y)); break;
    case "numerical": {
      const f=x=>.000065*x*x*x-.72*x;
      stroke(sample(100,t=>[t*180-90,f(t*180-90)]),"ff",2);
      const pts=[-90,-45,0,45,90].map(x=>[x,f(x)]);
      ctx.setLineDash([3,3]);stroke(pts,"a9");ctx.setLineDash([]);
      pts.forEach(([x,y])=>dot(x,y,3)); break;
    }
  }
}
