const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const L=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("Mesa, Central e Compartilhar abrem por cima da Aventura e do Chalé",()=>{
  const z=Number(/\.ms7,\.hub7,\.sb7\{z-index:(\d+)/.exec(L("styles/chale-celular-v8.css"))[1]);
  for(const [p,s] of [["styles/chalet-menu-v8.css",".cm8"],["styles/sitio-v8.css",".st8"],["styles/explore-v7.css",".ex7"]])assert.ok(z>Number(new RegExp("\\"+s+"\\{[^}]*z-index:(\\d+)").exec(L(p))[1]),s);
  assert.ok(L("index.html").includes("styles/chale-celular-v8.css"));
});
test("quem entra na Mesa pelo Chalé volta para o Chalé",()=>{
  assert.match(L("scripts/chalet-v7.js"),/open\(\{aba:v\|\|"join",volta:/);assert.match(L("scripts/mesa-v7.js"),/ui\.volta=null;paintBtn\(\);close\(\);v\(\)/);
});
