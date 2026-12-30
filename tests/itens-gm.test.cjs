/* Itens criados pelo Mestre no Pokédex GM */
const test=require("node:test"),assert=require("node:assert/strict");
const I=require("../scripts/itens-gm-v8.js"),R=require("../scripts/item-rules-v7.js");
test("item do Mestre vira item do catálogo",()=>{const [a,b,c]=I.monta([{slug:"lunar-shard",data:{nome:"Lunar Shard",uso:"evo",desc:"Pedra fria.",preco:3000,loja:true,img:"data:image/png;base64,AAAA"}},{slug:"anel-x",data:{nome:"Anel X",uso:"segurar",desc:"",fx:{stat:"atk",statX:1.5}}},{slug:"z",data:{nome:"Z",img:'data:image/png;base64,"><script>'}}]);
  assert.equal(a.category,"evolution");assert.equal(a.description,"Evolução: Pedra fria.");assert.ok(a.gm&&a.loja&&a.cost===3000&&a.icon);assert.equal(R.interpret(b).battle.statMult.atk,1.5);assert.equal(c.icon,"");
  assert.equal(I.monta([{slug:"X Y",data:{nome:"a"}},{slug:"ok",data:{}},null]).length,0);assert.equal(I.monta(null).length,0);});
