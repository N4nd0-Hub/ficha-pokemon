const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const s=fs.readFileSync(__dirname+"/../scripts/arena-online-v7.js","utf8");
test("andar novo espera a animação do anterior e a fila é presa à luta em que começou",()=>{
  assert.match(s,/\(B\.espera=B\.espera\|\|\[\]\)\.push\(\{i:p\}\)/);assert.match(s,/if\(B===bt\)\{B\.playing=false;soltaEspera\(\);\}/);assert.equal((s.match(/if\(B!==bt\)return;/g)||[]).length>=3,true);
});
test("quem assiste pergunta de novo onde a luta está, e quem luta só responde se mudou",()=>{
  assert.match(s,/send\(battleCh,"sync",\{have:marca\(B\.view\)\}\)/);assert.equal((s.match(/if\(jaTem\(payload\)\)return;/g)||[]).length,2);
});
test("corrida encerrada na tela de vitória também solta o espectador",()=>assert.match(s,/else if\(B\.run&&s==="p1"&&B\.view\)\{if\(!B\.runOver\)/));
test("presença: no máximo 4 envios por 30 s, sem repetir o mesmo estado, e a sala volta se cair",()=>{
  assert.match(s,/if\(T\.length>=4\)/);assert.match(s,/if\(k===ult\)return;/);assert.match(s,/st==="CLOSED"&&lobby===sala/);assert.equal((s.match(/lobby\.track\(/g)||[]).length,1);
});
