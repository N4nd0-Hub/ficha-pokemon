const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs");
const dim=f=>{const b=fs.readFileSync(f);return [b.readUInt32BE(16),b.readUInt32BE(20)];},src=fs.readFileSync("scripts/chalet-sprites-v7.js","utf8"),sit=fs.readFileSync("scripts/sitio-v8.js","utf8");
const FERR=eval("("+src.match(/const FERR=(\{[\s\S]*?\}\});/)[1]+")");
test("ferramentas: uma folha de 24 × 9 quadros para cada personagem e roupa",()=>{
  const n=dim("assets/chalet/trainers-v2.png")[1]/48,L=fs.readdirSync("assets/chalet/ferramentas");assert.equal(L.length,n);for(const f of L)assert.deepEqual(dim("assets/chalet/ferramentas/"+f),[72*24,76*9],f);
});
test("ferramentas: 8 quadros, linhas sem repetir e golpe dentro do tempo",()=>{
  assert.deepEqual(Object.values(FERR).map(f=>f.l).sort(),[0,1,2,3,4,5,6,7,8]);for(const [k,f] of Object.entries(FERR)){const d=f.t.reduce((a,b)=>a+b,0);assert.equal(f.t.length,8,k);assert.ok(f.hit>80&&f.hit<d-80&&d<600,k);}
});
test("ferramentas: toda ferramenta que o Chalé usa tem animação",()=>{
  for(const m of sit.matchAll(/swing\("(\w+)"/g))assert.ok(FERR[m[1]],m[1]);for(const m of sit.matchAll(/:\["(machado|picareta|foice|mao)",/g))assert.ok(FERR[m[1]]);
});
