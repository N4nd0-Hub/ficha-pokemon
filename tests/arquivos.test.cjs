/* toda imagem citada nas folhas de estilo e nos scripts precisa existir no repositório */
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),R=path.join(__dirname,"..");
test("nenhuma imagem citada está faltando",()=>{
  const falta=[];for(const d of ["styles","scripts"])for(const f of fs.readdirSync(path.join(R,d))){if(!/\.(css|js)$/.test(f))continue;const s=fs.readFileSync(path.join(R,d,f),"utf8");
    for(const m of s.matchAll(d==="styles"?/url\(\s*['"]?(?!data:|https?:|#|%23)([^'")?#]+)/g:/["'`](assets\/[\w./-]+\.(?:png|webp|gif|svg|jpg))(?=[?"'`])/g)){const p=d==="styles"?path.join(R,d,m[1].trim()):path.join(R,m[1]);if(!m[1].includes("$")&&!fs.existsSync(p))falta.push(`${d}/${f}: ${m[1]}`);}}
  assert.deepEqual([...new Set(falta)],[]);
});
