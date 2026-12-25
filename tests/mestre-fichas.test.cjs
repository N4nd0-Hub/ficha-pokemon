const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const L=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("a aba da ficha do jogador se isola antes de qualquer outro script",()=>{
  const h=L("index.html"),p=h.match(/<script[^>]*src="([^"?]+)/)[1];assert.equal(p,"scripts/ver-ficha-inicio-v8.js");
  const s=L("scripts/ver-ficha-inicio-v8.js");for(const k of ['"localStorage"','"cookie"',"IDBFactory","BroadcastChannel"])assert.ok(s.includes(k),k);
});
test("patch quieto não faz o Pory aparecer",()=>{
  const P=require("../scripts/novidades-data-v8.js");assert.equal(P.find(p=>p.id==="2026/2.5").quieto,true);assert.equal(P.find(p=>!p.quieto).id,"2026/2.4");
});
test("mudança do Mestre só sai da fila depois de aplicada, salva e enviada",()=>{
  const s=L("scripts/mesa-v7.js"),f=s.slice(s.indexOf("async function pullEdits"),s.indexOf("function applyGrant"));const i=k=>f.indexOf(k);
  assert.ok(i("O.apply(state")>0&&i("O.apply(state")<i("flushLocalSave")&&i("flushLocalSave")<i("push(true)")&&i("push(true)")<i("hh_player_edit_done"));
  const h=L("index.html");assert.ok(h.indexOf("scripts/ficha-ops-v8.js")<h.indexOf("scripts/mesa-v7.js"));
});
