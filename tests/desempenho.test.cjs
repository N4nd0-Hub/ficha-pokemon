const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const R=path.join(__dirname,"..");
test("nenhuma regra :has() com alvo universal: ela refaz o estilo do site a cada letra que aparece",()=>{
  for(const f of fs.readdirSync(R+"/styles").filter(f=>f.endsWith(".css"))){
    const css=fs.readFileSync(`${R}/styles/${f}`,"utf8").replace(/\/\*[\s\S]*?\*\//g,"");
    for(const m of css.matchAll(/[^{}]*:has\([^{}]*(?=\{)/g))for(const s of m[0].split(/,(?![^(]*\))/))if(s.includes(":has("))assert.doesNotMatch(s.trim(),/[\s>+~]\*$/,`${f}: ${s.trim()}`);
  }
});
test("Exp. Share recebe pelo valor da luta, não pelo que coube em quem lutou",()=>{
  assert.match(fs.readFileSync(R+"/scripts/arena-online-v7.js","utf8"),/expShareList\?\.\(p,info\.ppg\)/);
});
test("custo de PPg usa a última linha evolutiva conhecida enquanto ela não carrega",()=>{
  const s=fs.readFileSync(R+"/scripts/ppg-v7.js","utf8");assert.match(s,/hh_ppg_linhas/);assert.match(s,/!line\|\|line\.incerta/);
});
