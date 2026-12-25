const test=require("node:test"),assert=require("node:assert"),fs=require("node:fs");
const S=fs.readFileSync(__dirname+"/../scripts/sitio-v8.js","utf8"),X=fs.readFileSync(__dirname+"/../styles/pokedex-modo-v8.css","utf8");
test("sítio: só o Mestre tira planta viva com a Pá",()=>{
  assert.match(S,/v\.t==="c"&&mestre\(\)/);assert.match(S,/demoOn=\(\)=>ui\.tool==="pa"&&mestre\(\)/);assert.match(S,/if\(mestre\(\)\)demolir\(L\)/);
});
test("pokédex: o balanço do Pokémon não volta a ser picotado",()=>{
  assert.doesNotMatch(X.match(/#dexDevice \.dex-sprite\{[^}]*\}/)[0],/steps/);
});
