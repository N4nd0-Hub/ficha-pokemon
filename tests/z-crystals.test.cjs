const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js");
const eng=()=>create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.ceil(p/20)+"d6",typeMultiplier:()=>1,normalizeType:t=>t,rand:()=>.5});
const mk=(name,gim,moves)=>({name,types:["Rock"],level:50,maxHp:300,stats:{hp:300,atk:100,def:100,spa:100,spd:100,spe:name==="A"?200:10},moves,gimmick:gim});
const edge={name:"Stone Edge",type:"Rock",category:"Physical",power:100,accuracy:80},slam={name:"Rock Slide",type:"Rock",category:"Physical",power:75,accuracy:90};
const start=(gim)=>{const e=eng(),b=e.newBattle({id:"t",format:6,p1:{id:"A",name:"Ana",team:[mk("A",gim,[edge,slam])]},p2:{id:"B",name:"Beto",team:[mk("B",{},[edge])]}});return {e,b};};
test("Tera e Z-Move podem sair no mesmo turno",()=>{
  const {e,b}=start({zType:"Rock",teraType:"Fairy"});
  e.submit(b,"p1",{kind:"move",idx:0,gimmick:"tera",z:true});
  e.submit(b,"p2",{kind:"move",idx:0});const ev=e.resolve(b);
  assert.ok(ev.some(x=>x.k==="gimmick"&&x.kind==="tera"));assert.ok(ev.some(x=>x.k==="move"&&x.z));
});
test("usar o Z não tira o Tera do turno seguinte",()=>{
  const {e,b}=start({zType:"Rock",teraType:"Fairy"});
  e.submit(b,"p1",{kind:"move",idx:0,z:true});e.submit(b,"p2",{kind:"move",idx:0});e.resolve(b);
  const g=e.gimmickOptions(b,"p1");assert.equal(g.z,"");assert.equal(g.tera,"Fairy");
});
test("cristal exclusivo só vale no golpe dele e leva o nome do Z-Move",()=>{
  const {e,b}=start({zType:"Rock",zOnly:"Rock Slide",zTitle:"Splintered Stormshards"});
  const n=b.sides.p1.pending;assert.equal(e.submit(b,"p1",{kind:"move",idx:0,z:true}),false);assert.equal(b.sides.p1.pending,n);
  e.submit(b,"p1",{kind:"move",idx:1,z:true});e.submit(b,"p2",{kind:"move",idx:0});
  assert.equal(e.resolve(b).find(x=>x.k==="move"&&x.z).zTitle,"Splintered Stormshards");
});
