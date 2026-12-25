const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const S=fs.readFileSync(__dirname+"/../scripts/arena-online-v7.js","utf8");
test("Sem Fim: a tela de prêmio sempre tem um botão que funciona",()=>{
  const b=S.match(/<button[^\n]*data-v="skip"[^\n]*<\/button>/);assert.ok(b);assert.doesNotMatch(b[0],/disabled/);
  assert.match(S,/if\(!skip&&!engine\.aid\(/);
});
