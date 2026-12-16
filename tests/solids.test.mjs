import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { solids } from "../math/illustrations/solids.js";
import { book } from "../math/discover/book.js";

const read = path => readFile(new URL("../"+path,import.meta.url),"utf8");
const index = await read("index.html");

function render(model,value,angle=0){
  let points=0;
  const check=(...args)=>{
    for(const v of args.flat(Infinity)) if(typeof v==="number"){
      assert.ok(Number.isFinite(v),model.title);
      points++;
    }
  };
  const board={
    ctx:{createRadialGradient:()=>({addColorStop(){}}),fillRect:check},
    shape:check,path:check,arrow:check,dot:check,label:check
  };
  const label=model.draw(board,value,{yaw:angle,tilt:.6,zoom:1});
  assert.ok(points>12,model.title);
  assert.doesNotMatch(label,/NaN|Infinity|undefined/);
  return label;
}

test("All 19 branches have dedicated 3D controls, valid geometry and a direct link",async()=>{
  assert.deepEqual(Object.keys(solids).sort(),Object.keys(book).sort());
  for(const [name,model] of Object.entries(solids)){
    assert.ok(index.includes('href="math/'+name+'.html#solid"'));
    const page=await read("math/"+name+".html");
    assert.ok(page.includes('class="in-chapter"') && page.includes("illustrations/viewer.js"));
    assert.ok(model.spatial && model.min<=model.value && model.value<=model.max);
    for(const [k,v] of [model.min,model.value,model.max].entries())render(model,v,k);
  }
});

test("Collapse, intersection, direction and numerical limits have known readouts",()=>{
  assert.match(render(solids.linear,0),/秩降为 2/);
  assert.match(render(solids.sets,2),/相切/);
  assert.match(render(solids.calculus,45),/方向导数为 0。/);
  assert.match(render(solids.numerical,1),/0\.5。/);
  assert.match(render(solids.probability,0),/0\.159/);
  assert.equal(new Set(Array.from({length:90},(_,i)=>render(solids.counting,i+1))).size,90);
});

test("Android points to its own versioned APK and has no network permission",async()=>{
  const manifest=await read("android/AndroidManifest.xml");
  const version=manifest.match(/android:versionName="([^"]+)"/)[1];
  assert.ok(index.includes('/releases/download/android-v'+version+'/mak.apk"'));
  assert.doesNotMatch(manifest,/android\.permission\.INTERNET/);
  assert.doesNotMatch(index+await read("math/mobile/install.js"),/beforeinstallprompt|prompt-install|用 Chrome/);
  assert.match(index,/releases\/latest\/download\/mak\.exe/);
});
