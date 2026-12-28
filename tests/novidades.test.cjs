const test=require("node:test"),assert=require("node:assert/strict"),P=require("../scripts/novidades-data-v8.js"),fs=require("node:fs"),path=require("node:path");
test("patch notes: numeração em ordem, itens completos e nada de spoiler",()=>{
  const n=P.map(p=>{assert.match(p.id,/^\d{4}\/\d+\.\d+$/);return p.id.split(/[/.]/).map(Number);});
  for(let i=1;i<n.length;i++){const [a,b]=[n[i-1],n[i]];assert.ok(a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);assert.ok((a[0]-b[0]||a[1]-b[1]||a[2]-b[2])>0,`${P[i-1].id} vem antes de ${P[i].id}`);}
  for(const p of P){assert.ok(p.nome&&p.data&&p.itens.length);for(const [k,t,x] of p.itens){assert.ok(["novo","melhor","regra","certo"].includes(k));assert.ok(t.length<42,t);assert.ok(x.length<190,t);}}
  assert.doesNotMatch(JSON.stringify(P),/Typhon|Lethe|Neo ?Astra|Frostrine|Aelora|Lyra|Kleon|Adrien|Haruto|\bBastian/i);
  const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");assert.ok(html.indexOf("novidades-data-v8")<html.indexOf("novidades-v8.js"));
});
