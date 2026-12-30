const test=require("node:test"),assert=require("node:assert");const {LAB:L,PREST}=require("../scripts/chalet-work-v8.js");const R=require("../scripts/pory-v8.js");
test("tipo trocado vale depois de evoluir e nunca repete",()=>{
  const m=L.mark(["Fire",""],null,2,"Electric");assert.deepEqual(L.types(["Fire",""],m),["Fire","Electric"]);assert.deepEqual(L.types(["Fire","Flying"],m),["Fire","Electric"]);
  assert.deepEqual(L.types(["Electric","Steel"],m),["Electric","Steel"]);assert.deepEqual(L.types(["Electric",""],m),["Electric",""]);
  const a=L.mark(["Water","Ground"],null,1,"Dragon");assert.deepEqual(L.types(["Water","Ground"],a),["Dragon","Ground"]);assert.deepEqual(L.types(["Water","Dragon"],a),["Dragon","Water"]);
  const x=L.types(["Water","Dragon"],a);assert.deepEqual(L.types(x,a),x);assert.deepEqual(L.mark([],{a:"Fire"},2,"Fire"),{b:"Fire"});});
test("o clone é cópia de verdade, sem levar o item",()=>{const p={id:"a",name:"Pikachu",level:20,heldItem:"Light Ball",stats:{hp:30},maxHp:30,currentHp:2,moves:[{id:"m",name:"Thunder"}],evolutionHistory:[1],storageGroup:"team"},c=L.clone(p,"b");
  assert.equal(c.id,"b");assert.equal(c.heldItem,"");assert.equal(c.level,20);assert.equal(c.currentHp,30);assert.equal(c.storageGroup,"box");assert.equal(c.evolutionHistory,undefined);c.moves[0].name="x";c.stats.hp=1;assert.equal(p.moves[0].name,"Thunder");assert.equal(p.stats.hp,30);});
test("o Laboratório não é fábrica de dinheiro",()=>{assert.ok(L.pay.candy>R.itemPrice({slug:"rare-candy",cost:10000}));assert.ok(L.pay.fossil>=R.itemPrice({slug:"old-amber",cost:10000}));
  for(const shiny of [false,true]){const p={level:100,shiny,clone:{of:"x"},baseStats:{hp:600}};assert.ok(R.monPrice(p,150)<L.pay.clone);}});
test("todo fóssil vira um Pokémon e o sorteio nunca sai da lista",()=>{const all=new Set(L.FOSSIL.flatMap(f=>f.i));assert.equal(all.size,16);assert.deepEqual(L.FOSSIL.filter(f=>f.gm).map(f=>[f.i[0],f.n]),[["muzzle-fossil","Pistolodactyl"]]);for(const r of [0,.5,.9999])assert.ok(all.has(L.dig(()=>r)));assert.equal(L.need.type,4);assert.deepEqual(PREST.labtipo.need,["lab",3]);assert.equal(PREST.labtipo.lv[0].c,1000000000);});
