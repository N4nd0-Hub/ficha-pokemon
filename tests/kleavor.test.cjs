const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js");
const mv=(name,type="Normal",category="Status",power=0,description="")=>({name,type,category,power,accuracy:null,alwaysHits:true,description});
const nada=mv("Splash"),axe=mv("Stone Axe","Rock","Physical",65,"Chance maior de crítico. Deixa Stealth Rock no lado do alvo.");
const mon=(name,types,moves=[nada],ability="",hp=900)=>({name,types,ability,abilityText:"",level:50,maxHp:hp,moves,stats:{hp,atk:80,def:80,spa:80,spd:80,spe:name==="K"?200:80}});
const mk=(a,b)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>p?Math.ceil(p/10)+"d6":"—",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});return {e,bt:e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b}})};};
const M=idx=>({kind:"move",idx}),S=idx=>({kind:"switch",idx}),go=(o,a,b)=>{o.e.submit(o.bt,"p1",a);o.e.submit(o.bt,"p2",b);return o.e.resolve(o.bt);};
test("Stone Axe deixa Stealth Rock, até quando derruba o alvo, e Ceaseless Edge deixa Spikes",()=>{
  for(const hp of [900,1]){const o=mk([mon("K",["Bug","Rock"],[axe])],[mon("X",["Normal"],[nada],"",hp),mon("Y",["Normal"])]);const ev=go(o,M(0),M(0));
    assert.equal(o.bt.sides.p2.hazards.rocks,true);assert.equal(o.bt.sides.p1.hazards.rocks,false);assert.ok(ev.some(x=>x.hz?.p2.rocks));}
  const o=mk([mon("K",["Dark"],[mv("Ceaseless Edge","Dark","Physical",65)])],[mon("X",["Normal"])]);go(o,M(0),M(0));go(o,M(0),M(0));assert.equal(o.bt.sides.p2.hazards.spikes,2);
  assert.equal(R.parseMove(axe).critStage,1);
});
test("Scorching Rocks: camadas no máximo, ninguém retira e Rock com +50% de Power",()=>{
  const g=[axe,mv("Spikes"),mv("Toxic Spikes"),nada],o=mk([mon("K",["Bug","Rock"],g,"Scorching Rocks")],[mon("X",["Normal"],[nada,mv("Rapid Spin","Normal","Physical",50),mv("Defog","Flying")]),mon("V",["Poison"])]),H=o.bt.sides.p2.hazards;
  for(const i of [0,1,2])go(o,M(i),M(0));assert.deepEqual([H.rocks,H.spikes,H.tspikes],[true,3,2]);
  go(o,M(3),M(1));go(o,M(3),M(2));go(o,M(3),S(1));assert.deepEqual([H.rocks,H.spikes,H.tspikes],[true,3,2]);assert.equal(o.bt.sides.p2.team[1].status,null);
  const dados=ab=>{const q=mk([mon("K",["Bug"],[axe],ab)],[mon("X",["Normal"])]);return go(q,M(0),M(0)).find(x=>x.k==="hit").rolls.length;};
  assert.equal(dados("Scorching Rocks")-dados(""),1);assert.equal(R.forcaPct("Scorching Rocks",mv("X Scissor","Bug"),"Bug"),0);
});
test("sem a Mega, Rapid Spin limpa; Sharpness dá +50% em corte e tira Defense uma vez por turno",()=>{
  const o=mk([mon("K",["Bug"],[axe,nada],"Sharpness")],[mon("X",["Normal"],[nada,mv("Rapid Spin","Normal","Physical",50)])]);const ev=go(o,M(0),M(0));
  assert.ok(ev.some(x=>x.k==="stage"&&x.side==="p2"&&x.stat==="def"&&x.n===-1));go(o,M(1),M(1));assert.equal(o.bt.sides.p2.hazards.rocks,false);
  assert.equal(R.forcaPct("Sharpness",mv("X-Scissor","Bug"),"Bug"),50);assert.equal(R.forcaPct("Sharpness",mv("Rock Slide","Rock"),"Rock"),0);
});
test("Rapid Spin sobe Speed uma vez só",()=>{const o=mk([mon("K",["Normal"],[mv("Rapid Spin","Normal","Physical",50)])],[mon("X",["Normal"])]);assert.equal(go(o,M(0),M(0)).filter(x=>x.k==="stage"&&x.stat==="spe").length,1);});
