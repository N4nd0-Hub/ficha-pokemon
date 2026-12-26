const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js");
const mv=(name,type="Normal",category="Status",power=0,x={})=>({name,type,category,power,accuracy:null,alwaysHits:true,description:"",...x});
const nada=mv("Splash"),G=[mv("Icy Wind","Ice","Special",55),mv("Swift","Rock","Special",60),mv("Sludge","Poison","Special",65),mv("Ember","Fire","Special",40),nada];
const mon=(name,types,moves,ability="")=>({name,types,ability,abilityText:"",level:50,maxHp:1600,moves,stats:{hp:1600,atk:80,def:80,spa:80,spd:80,spe:name==="Empoleon"?20:90}});
const EF={Ice:.5,Rock:.5,Poison:0,Fire:1};let r=.5;
const mk=()=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"2d6",typeMultiplier:(t,D)=>D.includes("Steel")?EF[t]??1:1,normalizeType:x=>x,rand:()=>r});return {e,bt:e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:[mon("Empoleon",["Water","Steel"],[nada,mv("Surf","Water","Special",90),mv("Hydro Pump","Water","Special",90,{accuracy:80,alwaysHits:false})],"Aegis Sovereign"),mon("Z",["Normal"],[nada])]},p2:{id:"B",name:"Beto",team:[mon("X",["Normal"],G)]}})};};
const go=(o,a,b)=>{o.e.submit(o.bt,"p1",{kind:"move",idx:a});o.e.submit(o.bt,"p2",{kind:"move",idx:b});return o.e.resolve(o.bt);};
const v=o=>o.e.view(o.bt,"p1"),dado=ev=>ev.find(x=>x.k==="hit"&&x.side==="p2").dice;
test("resistir dá +2 dados no próximo ataque, uma vez só; golpe neutro não dá nada",()=>{
  const o=mk(),base=dado(go(o,1,4));go(o,0,3);assert.equal(v(o).aegis,0);go(o,0,0);assert.equal(v(o).aegis,2);
  assert.equal(dado(go(o,1,4)),base+2);assert.equal(v(o).aegis,0);assert.equal(dado(go(o,1,4)),base);
});
test("dois resistidos seguidos de tipos diferentes: +1 Sp. Atk; o mesmo tipo ou um neutro no meio não",()=>{
  let o=mk();go(o,0,0);go(o,0,0);assert.ok(!v(o).stg.spa);go(o,0,1);assert.equal(v(o).stg.spa,1);for(let i=0;i<6;i++)go(o,0,4);assert.equal(v(o).stg.spa,1,"não expira");
  o=mk();go(o,0,0);go(o,0,3);go(o,0,1);assert.ok(!v(o).stg.spa);
});
test("imunidade: +3 dados e cura 1/16; acumula até 3 cargas; errar perde tudo",()=>{
  const o=mk(),S=o.bt.sides.p1.team[0];S.hp=800;go(o,0,2);assert.equal(S.hp,900);assert.equal(v(o).aegis,3);
  for(let i=0;i<4;i++)go(o,0,0);assert.equal(v(o).aegis,7);for(let i=0;i<3;i++)go(o,0,2);assert.equal(v(o).aegis,9);
  r=.99;const ev=go(o,2,4);r=.5;assert.ok(ev.some(x=>x.k==="move"&&x.side==="p1"&&x.miss));assert.equal(v(o).aegis,0);
});
