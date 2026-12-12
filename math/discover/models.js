// Euler-transformed alternating Dirichlet series. Only used for .25 ≤ Re(s) ≤ .75, 0 ≤ Im(s) ≤ 32.
const weights = [];
let row = [0.5];
for (let n = 0; n < 96; n++) {
  row.forEach((w, k) => { weights[k] = (weights[k] || 0) + w; });
  row = [...row, 0].map((w, i) => (w + (row[i - 1] || 0))/2);
}
export function zetaMagnitude(sigma, t) {
  let x = 0, y = 0;
  for (let i=0; i<weights.length; i++) {
    const phase = t*Math.log(i+1);
    const amp = (i%2 ? -1 : 1)*weights[i]*(i+1)**(-sigma);
    x += amp*Math.cos(phase);
    y -= amp*Math.sin(phase);
  }
  const r = 2**(1-sigma), a = t*Math.LN2;
  return Math.hypot(x,y)/Math.hypot(1-r*Math.cos(a),r*Math.sin(a));
}

export function primePairs(n) {
  if (!Number.isInteger(n) || n<4 || n>10000 || n%2) throw RangeError();
  const composite = new Uint8Array(n+1);
  for (let p=2;p*p<=n;p++) {
    if (!composite[p]) for(let k=p*p;k<=n;k+=p) composite[k]=1;
  }
  const pairs = [];
  for (let a=2;a<=n/2;a++) if (!composite[a] && !composite[n-a]) pairs.push([a,n-a]);
  return pairs;
}

export function hailstone(start) {
  if (!Number.isInteger(start) || start<1 || start>1000000) throw RangeError();
  let x = BigInt(start);
  const list = [x];
  while (x !== 1n && list.length < 2001) {
    x = x%2n ? 3n*x+1n : x/2n;
    list.push(x);
  }
  return list;
}

export function wheel(n) {
  return Array.from({length:n},(_,i)=>[[i,(i+1)%n],[i,n]]).flat();
}
export function conflicts(n,colors) {
  return wheel(n).filter(([a,b])=>colors[a]===colors[b]);
}
export function brute(n) {
  for (let i=0;i<3**(n+1);i++) {
    const colors = Array.from({length:n+1},(_,k)=>Math.floor(i/(3**k))%3);
    if (!conflicts(n,colors).length) return {colors,count:i+1};
  }
  return {colors:null,count:3**(n+1)};
}
