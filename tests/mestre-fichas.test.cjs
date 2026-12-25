const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const L=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("a aba da ficha do jogador se isola antes de qualquer outro script",()=>{
  const h=L("index.html"),p=h.match(/<script[^>]*src="([^"?]+)/)[1];assert.equal(p,"scripts/ver-ficha-inicio-v8.js");
  const s=L("scripts/ver-ficha-inicio-v8.js");for(const k of ['"localStorage"','"cookie"',"IDBFactory","BroadcastChannel"])assert.ok(s.includes(k),k);
});
test("patch quieto não faz o Pory aparecer",()=>{
  const P=require("../scripts/novidades-data-v8.js");assert.equal(P.find(p=>p.id==="2026/2.5").quieto,true);assert.equal(P.find(p=>!p.quieto).id,"2026/2.4");
});
