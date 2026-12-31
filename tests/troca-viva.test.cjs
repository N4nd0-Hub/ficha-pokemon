const test=require("node:test"),assert=require("node:assert/strict"),T=require("../scripts/trade-v8.js"),V=require("../scripts/troca-viva-v8.js");
const mon=(o={})=>({id:"a1",name:"Haunter",level:30,type1:"Ghost",type2:"Poison",stats:{hp:50},moves:[{name:"Lick",description:"HP < 50% dobra"}],...o});
test("só fecha quando os dois disseram Pronto para as mesmas ofertas",()=>{
  const a={...V.lado(),v:2,n:1,pronto:true,viu:5},b={...V.lado(),v:5,n:1,pronto:true,viu:2};assert.ok(V.combina(a,b));
  assert.ok(!V.combina({...a,viu:4},b));assert.ok(!V.combina(a,{...b,pronto:false}));assert.ok(!V.combina({...a,n:0},{...b,n:0}));assert.ok(V.combina({...a,n:0},b),"presente");
});
test("oferta velha não passa por cima da nova",()=>{const d=V.lado();assert.ok(V.mudou(d,{v:3,h:"x",n:1,L:[{a:"potion",n:1}]}));assert.equal(V.mudou(d,{v:2,h:"y",n:9,L:[]}),false);assert.equal(d.h,"x");assert.equal(V.mudou(d,{v:3,h:"x",n:1,pronto:true,viu:1}),false);assert.equal(d.L.length,1);assert.ok(d.pronto);});
test("Pokémon de outro aparelho chega limpo, e limpar de novo não muda",()=>{
  const p=JSON.parse('{"id":"a1","name":"<img src=x onerror=1>Haunter","level":999,"imageUrl":"javascript:alert(1)","__proto__":{"x":1},"notes":"<<b>script>oi","diary":[{"text":"HP < 50"}],"a":{"b<":1}}'),L=T.cleanList([{p,n:4}]),q=L[0].p;
  assert.equal(L[0].n,1);assert.ok(!/</.test(q.name));assert.equal(q.level,100);assert.equal(q.imageUrl,"");assert.ok(!/<[a-z]/i.test(q.notes));assert.equal(q.diary[0].text,"HP < 50");assert.deepEqual(q.a,{});assert.deepEqual(T.cleanList(L),L);
  assert.equal(T.cleanList([{p:mon()},{p:mon()},{p:mon()},{p:mon()}]).length,T.MAXP);assert.equal(T.cleanList([{p:{level:3}}]).length,0);
});
test("impressão digital: a ordem das chaves não conta, qualquer valor conta",()=>{
  const L=T.cleanList([{p:mon(),n:1},{a:"potion",n:2}]),troca=v=>Array.isArray(v)?v.map(troca):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).reverse().map(([k,q])=>[k,troca(q)])):v;
  assert.equal(T.digital(L),T.digital(T.cleanList(troca(L))));assert.notEqual(T.digital(L),T.digital(T.cleanList([{p:mon({level:31}),n:1},{a:"potion",n:2}])));
});
test("amizade: só com 255, uma parte das vezes, e uma vez por batalha",()=>{
  const s=require("node:fs").readFileSync(require("node:path").join(__dirname,"../scripts/arena-engine-v7.js"),"utf8");assert.match(s,/T\.bond\|\|0\)<255\|\|tS\.bondUsed\|\|tS\.hp<=1\|\|!chance\(25\)/);
});
