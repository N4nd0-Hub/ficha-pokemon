/* Os nomes de estilo da Aventura são só dela: um nome repetido já fez o botão de trocar Pokémon ocupar a tela inteira na batalha. */
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
test("estilos da Aventura não usam nome de classe de outra tela",()=>{
  const css=fs.readFileSync("styles/aventura-v8.css","utf8").replace(/url\([^)]*\)/g,""),meus=["pericias-v8.js","equip-v8.js","acampa-v8.js","exped-v8.js"],raiz=new Set([...css.matchAll(/\.([a-z]+8)(?=[\s:.,{>-])/g)].map(m=>m[1]).filter(k=>!/^(w8|fr8)$/.test(k)));
  assert.deepEqual([...raiz].sort(),["acp8","eqc8","pts8","xp8"]);
  const resto=[...fs.readdirSync("scripts").filter(f=>f.endsWith(".js")&&!meus.includes(f)).map(f=>"scripts/"+f),...fs.readdirSync("styles").filter(f=>!["aventura-v8.css","mapa-area-v8.css"].includes(f)).map(f=>"styles/"+f)];
  for(const f of resto){if(!fs.statSync(f).isFile())continue;const s=fs.readFileSync(f,"utf8");for(const k of raiz)assert.ok(!new RegExp(`\\b${k}\\b`).test(s),`${k} também aparece em ${f}`);}
});
test("regras soltas da Aventura sempre começam por uma tela dela",()=>{
  const css=fs.readFileSync("styles/aventura-v8.css","utf8").replace(/\/\*[\s\S]*?\*\//g,"").replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*\s*\}/g,"");
  for(const m of css.matchAll(/(?:^|[}{])\s*([^{}@]+)\{/g))for(const s of m[1].split(/,(?![^(]*\))/))assert.match(s.trim(),/(\.w8|\.pts8|\.eqc8|\.acp8|\.xp8|\.expd|\.ok |\.mal |\.rola |\.fim |html\.hh-lite)/,s.trim());
});
test("cada módulo global (window.hh…) nasce num arquivo só: o dado dos testes já apagou o dado do combate",()=>{
  const M={},pode=new Set(["hhFrostSemente"]);for(const f of fs.readdirSync("scripts").filter(f=>f.endsWith(".js")))for(const m of fs.readFileSync("scripts/"+f,"utf8").matchAll(/\b(?:window|root|globalThis)\.(hh[A-Z]\w*)\s*=(?![=>])/g))(M[m[1]]=M[m[1]]||new Set()).add(f);
  for(const k in M)if(!pode.has(k))assert.equal(M[k].size,1,`${k}: ${[...M[k]].join(", ")}`);
});
test("o dado do combate e o dos testes convivem",()=>{const w={};for(const f of ["dado-acerto-v8.js","dado-v8.js"])new Function("window","document",fs.readFileSync("scripts/"+f,"utf8"))(w,{});assert.equal(typeof w.hhDado.play,"function");assert.equal(typeof w.hhDadoTeste.cria,"function");});
