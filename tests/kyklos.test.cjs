const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const {check}=require("../scripts/world-check.cjs"),{M}=check(),K=["hydralis","erebos","asphodel","oneiros","drakonthea","charis","chalybe","agon","pinaculo","khrysalis"],src=fs.readFileSync(path.join(__dirname,"../scripts/explore-v7.js"),"utf8");
test("Kyklos: dez ilhas, cada uma com cidade, ginásio, Centro, loja e duas áreas de pelo menos 100 × 100",()=>{
  for(const r of K){const L=Object.values(M).filter(m=>m.region===r),fora=L.filter(m=>m.kind!=="in");assert.ok(M[r],r);assert.equal(L.filter(m=>m.area).length,2,r);for(const m of fora)assert.ok(m.w>=100&&m.h>=100,m.id);for(const s of ["ginasio","centro","loja"])assert.ok(L.some(m=>m.id.endsWith("-"+s)),r+" "+s);for(const m of L.filter(m=>m.area)){assert.ok(m.boss,m.id);assert.ok(src.includes(`{id:"${m.area}",name:"${m.name}"`),m.id);}}
});
test("Kyklos: fica escondida; sem senha cadastrada nenhum código abre",()=>{
  const b=src.slice(src.indexOf("const KYK="),src.indexOf("const ORDER="));assert.equal((b.match(/secret:true,map:"kyklos",hash:""/g)||[]).length,10);assert.match(src,/find\(r=>r\.hash&&r\.hash===h\)/);
  const n=fs.readFileSync(path.join(__dirname,"../scripts/novidades-data-v8.js"),"utf8");assert.doesNotMatch(n,/Kyklos|Khrysalis|Hydralis|Chalybe/);
});
test("Chalybe: a Cidadela pousa nos três ancoradouros e a porta dela leva ao ginásio nos três",()=>{
  for(const d of [0,1,2]){const o=execFileSync(process.execPath,["-e",`globalThis.hhChalybeDia=${d};const {M,bad}=require("./scripts/world-check.cjs").check(),c=M.chalybe;console.log(JSON.stringify([bad,[...c.warps].filter(([,w])=>w.to==="cly-ginasio").map(([k])=>k%c.w)]))`],{cwd:path.join(__dirname,".."),encoding:"utf8"}),[bad,x]=JSON.parse(o);assert.deepEqual(bad,[]);assert.deepEqual(x,[[60,30,92][d]]);}
});
