const test=require("node:test"),assert=require("node:assert/strict");const O=require("../scripts/ficha-ops-v8.js");
const cp=x=>JSON.parse(JSON.stringify(x));
const F=()=>({theme:"hazel",currentId:"a",combatBag:{potion:2},trainer:{name:"Faye",money:100,explore:{at:1},badges:[{id:"b1",name:"Rocha",earned:false}],inventory:{items:[{id:"i1",name:"Rope",qty:1}]}},pokemon:[{id:"a",name:"Aurorus",level:40,currentHp:90,stats:{hp:1,atk:2},moves:[{id:"m1",name:"Tackle",active:true},{id:"m2",name:"Blizzard",active:false}]},{id:"b",name:"Milotic",level:60,moves:[]}]});
test("o Mestre e o jogador mudam coisas diferentes: ficam as duas",()=>{
  const base=F(),m=cp(base),j=cp(base);
  m.pokemon[0].level=41;m.pokemon[0].stats.atk=9;m.pokemon[0].moves[1].active=true;m.trainer.badges[0].earned=true;m.pokemon.push({id:"c",name:"Novo",level:5});
  j.pokemon[0].currentHp=10;j.trainer.money=55;j.trainer.inventory.items.push({id:"i2",name:"Berry",qty:3});j.pokemon.reverse();
  const r=O.apply(j,O.diff(base,m));assert.equal(r.falta,0);const a=j.pokemon.find(p=>p.id==="a");
  assert.deepEqual([a.level,a.stats.atk,a.currentHp,a.moves[1].active,j.trainer.money,j.trainer.badges[0].earned,j.trainer.inventory.items.length],[41,9,10,true,55,true,2]);
  assert.ok(j.pokemon.some(p=>p.id==="c"));
});
test("aplicar duas vezes dá no mesmo",()=>{
  const b=F(),m=cp(b);m.pokemon.splice(1,1);m.pokemon.unshift({id:"z",name:"Z"});m.trainer.money=7;delete m.combatBag.potion;const ops=O.diff(b,m),x=cp(b);O.apply(x,ops);const um=cp(x);O.apply(x,ops);assert.deepEqual(x,um);assert.deepEqual(O.pick(x),O.pick(m));
});
test("aparência, relógios e valores vazios não contam como mudança",()=>{
  const b=F(),m=cp(b);m.theme="x";m.currentId="b";m.trainer.explore.at=99;m.trainer.eggs=[1];m.trainer.novo=[];m.pokemon[0].evoAlerted=[1];assert.deepEqual(O.diff(b,m),[]);
});
test("Pokémon que o jogador já soltou não volta por causa de um ajuste",()=>{
  const b=F(),m=cp(b);m.pokemon[1].level=61;const j=cp(b);j.pokemon.pop();const r=O.apply(j,O.diff(b,m));assert.equal(r.falta,1);assert.equal(j.pokemon.length,1);
});
test("caminhos perigosos ou fora da ficha são recusados",()=>{
  const x=F();O.apply(x,[{p:["__proto__","mau"],v:1},{p:["trainer","__proto__","mau"],v:1},{p:["theme"],v:"y"}]);assert.equal(({}).mau,undefined);assert.equal(x.theme,"hazel");
});
test("aviso diz onde mexeu",()=>{const b=F(),m=cp(b);m.pokemon[0].level=1;m.trainer.money=1;assert.deepEqual(O.onde(O.diff(b,m),b).sort(),["Aurorus","Dinheiro"]);});
