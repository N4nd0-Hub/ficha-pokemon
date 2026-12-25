const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const R=path.join(__dirname,".."),L=f=>fs.readFileSync(path.join(R,f),"utf8");
const D=JSON.parse(L("assets/ency/dados.json"));
test("dados da Enciclopédia: tipos no original e tabelas do mesmo tamanho",()=>{
  assert.equal(D.t.length,18);assert.ok(D.t.includes("Fire")&&D.t.includes("Fairy"));assert.equal(D.g.length,D.n.length);assert.ok(D.g.every(x=>x&&!/ Pokémon$/.test(x)));
  assert.equal(D.t[D.m.thunderbolt[0]],"Electric");assert.ok(D.a["rough-skin"].length>3);
});
test("golpes sem efeito na PokéAPI têm texto próprio, e a chance volta para a frase",()=>{
  const w={moveDescriptionFromApi:()=>"Tem chance de causar Paralysis no alvo."};vm.runInNewContext(L("scripts/effects-novos-v8.js"),{window:w});
  for(const k of Object.keys(w.HH_EFEITO_NOVO))assert.ok(D.m[k],k);
  assert.equal(w.moveDescriptionFromApi({name:"thunderbolt",effect_chance:10}),"Tem 10% de chance de causar Paralysis no alvo.");
  assert.match(w.moveDescriptionFromApi({name:"salt-cure"}),/1\/8/);
});
test("visor não alterna mais inglês e espanhol, nem traduz nome de tipo",()=>{
  const s=L("scripts/pokedex-device-v6.js");assert.doesNotMatch(s,/LANG_LABEL|TIPO_PT|data-dex="lang"|es-ES|en-US/);
});
test("a tela tem os ids que o app usa e as abas novas",()=>{
  const h=L("index.html");for(const i of ["encyclopediaList","encyclopediaReader","encyclopediaSearch","encyclopediaFilter","encyclopediaRulesBtn","encyclopediaAlphabet","encyclopediaIndexTitle","encyclopediaResultCount","dexArchiveName"])assert.equal(h.split(`id="${i}"`).length,2,i);
  assert.match(h,/data-en9="dominios"/);
});
