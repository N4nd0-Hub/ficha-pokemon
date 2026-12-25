const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const {create}=require("../scripts/arena-engine-v7.js");
const TXT="Moves pouco efetivos do usuário causam dano neutro em vez de perder 1 dado da QD e ignoram a regra que remove o bônus de Attack ou Sp.Atk contra resistências. Contra alvos com resistência dupla, apenas uma das resistências é ignorada.";
const mv={name:"Leech Life",type:"Bug",category:"Physical",power:80,accuracy:null,alwaysHits:true,desc:""};
const mon=(name,types,ability="")=>({name,types,ability,abilityText:ability?TXT:"",level:40,stats:{hp:900,atk:120,def:80,spa:80,spd:80,spe:80},maxHp:900,moves:[mv]});
const bate=(ab,foe)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"4d6",typeMultiplier:(t,D)=>D.reduce((x,d)=>x*(t==="Bug"?({Fire:.5,Steel:.5,Ghost:.5,Grass:2,Zero:0})[d]??1:1),1),normalizeType:x=>x,rand:()=>.5});
  const bt=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:[mon("Lokix",["Dark"],ab)]},p2:{id:"B",name:"Bia",team:[mon("Alvo",foe)]}});
  e.submit(bt,"p1",{kind:"move",idx:0});e.submit(bt,"p2",{kind:"move",idx:0});return e.resolve(bt).find(x=>x.k==="hit"&&x.side==="p2");};
test("Tinted Lens: resistência vira dano neutro, resistência dupla perde só uma, e o resto não muda",()=>{
  assert.equal(bate("",["Fire"]).mult,.5);const h=bate("Tinted Lens",["Fire"]),n=bate("",["Normal"]);
  assert.equal(h.mult,1);assert.equal(h.dice,n.dice);assert.equal(h.amount,n.amount);assert.ok(h.notes.some(x=>/Tinted Lens: resistência ignorada/.test(x)));
  assert.equal(bate("Tinted Lens",["Fire","Steel"]).mult,.5);assert.equal(bate("Tinted Lens",["Grass"]).mult,2);
  assert.ok(!(bate("Tinted Lens",["Normal"]).notes||[]).some(x=>/Tinted/.test(x)));
});
test("o botão do golpe e a calculadora da ficha também contam a Ability",()=>{
  assert.match(fs.readFileSync(__dirname+"/../scripts/arena-online-v7.js","utf8"),/A\.abil\?\.tinted&&cru>0&&cru<1/);
  assert.match(fs.readFileSync(__dirname+"/../scripts/damage-matrix-v6.js","utf8"),/ignoraResist\(p\)/);
});
