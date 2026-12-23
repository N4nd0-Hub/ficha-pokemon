const test=require("node:test"),assert=require("node:assert/strict");
const G=require("../scripts/gm-patch-v8.js");
const venoskor=()=>({level:34,maxHp:147,currentHp:147,naturePlus:"def",natureBonus:{stat:"def",amount:34},baseStats:{hp:80,atk:97,def:92,spa:51,spd:72,spe:80},stats:{hp:147,atk:164,def:160,spa:51,spd:94,spe:80}});
test("investimento separa base, pontos e Nature",()=>{
  const p=venoskor();assert.deepEqual(G.investOf(p),{hp:67,atk:67,def:34,spa:0,spd:22,spe:0});assert.equal(G.expected(34),174);assert.equal(G.expected(4),0);
});
test("trocar a base mantém pontos e Nature",()=>{
  const p=venoskor(),inv=G.investOf(p),base={hp:100,atk:80,def:70,spa:90,spd:60,spe:95};
  G.setStats(p,G.totals(p,base));p.baseStats=base;
  assert.deepEqual(p.stats,{hp:167,atk:147,def:138,spa:90,spd:82,spe:95});assert.deepEqual(G.investOf(p),inv);assert.equal(p.maxHp,167);assert.equal(p.currentHp,167);
});
test("ferido continua ferido, desmaiado continua desmaiado",()=>{
  const p=venoskor();p.currentHp=100;G.setStats(p,{...p.stats,hp:167});assert.equal(p.currentHp,120);
  const k=venoskor();k.currentHp=0;G.setStats(k,{...k.stats,hp:167});assert.equal(k.currentHp,0);
  const l=venoskor();l.currentHp=5;G.setStats(l,{...l.stats,hp:60});assert.equal(l.currentHp,1);
});
test("golpes equipados sobrevivem à troca, na mesma ordem",()=>{
  const before=[{id:1,name:"Storm Throw",power:60,active:true,systemIntegratedSpecies:true},{id:2,name:"Toxic",active:true},{id:3,name:"Velho da espécie",active:false,systemIntegratedSpecies:true},{id:4,name:"Ensinado à mão",active:false}];
  const after=[{id:9,name:"toxic",power:0,description:"nova"},{id:8,name:"Pincer Regiment",learnLevel:50}];
  const m=G.mergeMoves(before,after,36);
  assert.deepEqual(m.filter(x=>x.active).map(x=>[x.id,x.name]),[[1,"Storm Throw"],[2,"toxic"]]);
  assert.equal(m[1].description,"nova");assert.ok(m.some(x=>x.name==="Ensinado à mão"));assert.ok(!m.some(x=>x.name==="Velho da espécie"));
  // golpe que a versão nova só libera mais tarde: fica o que já estava equipado
  assert.equal(G.mergeMoves([{id:5,name:"Pincer Regiment",active:true}],after,36)[0].learnLevel,undefined);
});
