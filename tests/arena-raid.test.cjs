const test=require("node:test"),assert=require("node:assert/strict"),{create}=require("../scripts/arena-engine-v7.js");
const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"2d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});
const mon=n=>({name:n,types:["Normal"],stats:{hp:300,atk:80,def:80,spa:60,spd:60,spe:80},maxHp:300,moves:[{name:"Tackle",type:"Normal",category:"Physical",power:40,accuracy:100}]});
const bt=(t=[mon("B")])=>e.newBattle({id:"x",format:6,p1:{id:"A",name:"A",team:[mon("A")]},p2:{id:"B",name:"B",team:t}});
test("raid: o dano do grupo tira Vida do chefe e pode encerrar a batalha",()=>{const b=bt();e.allied(b,100,"grupo");assert.equal(b.sides.p2.team[0].hp,200);assert.equal(b.phase,"choose");e.allied(b,900,"grupo");assert.equal(b.phase,"end");assert.equal(b.winner,"p1");assert.equal(e.allied(b,5,"grupo"),null);});
test("ajuda de amigo nunca derruba: sobra 1 de HP",()=>{const b=bt([mon("B"),mon("C")]);e.allied(b,900,"ajuda",false);assert.equal(b.sides.p2.team[0].hp,1);assert.equal(b.phase,"choose");});
test("fúria: +1 de Attack e Sp.Atk para o chefe",()=>{const b=bt();e.rage(b);const v=e.view(b,"p2").stg;assert.equal(v.atk,1);assert.equal(v.spa,1);});
