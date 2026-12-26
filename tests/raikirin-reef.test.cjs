const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js");
const mv=(name,type="Normal",category="Status",power=0,description="")=>({name,type,category,power,accuracy:null,alwaysHits:true,description});
const nada=mv("Splash"),sky=mv("Sky Gallop","Electric","Physical",100),tapa=mv("Tackle","Normal","Physical",40),dark=mv("Night Slash","Dark","Physical",70),agua=mv("Waterfall","Water","Physical",80);
const mon=(name,types,moves=[nada],ability="",x={})=>({name,types,ability,abilityText:"",level:50,maxHp:900,moves,stats:{hp:900,atk:80,def:80,spa:80,spd:80,spe:80},...x});
const EF={Electric:{Water:2,Flying:2,Ground:0,Grass:.5},Flying:{Grass:2,Fighting:2,Rock:.5}};
const mk=(a,b)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>p?Math.ceil(p/20)+"d6":"—",typeMultiplier:(t,D)=>D.reduce((x,d)=>x*(EF[t]?.[d]??1),1),normalizeType:x=>x,rand:()=>.5});return {e,bt:e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b}})};};
const M=idx=>({kind:"move",idx}),go=(o,a,b)=>{o.e.submit(o.bt,"p1",a);o.e.submit(o.bt,"p2",b);return o.e.resolve(o.bt);},hit=(ev,s="p2")=>ev.find(x=>x.k==="hit"&&x.side===s);
test("Aerilate: Normal vira Flying, +20% de Power, e o alvo perde 1 de Precisão por 3 rodadas",()=>{
  const o=mk([mon("Raikirin",["Electric","Flying"],[tapa],"Aerilate")],[mon("X",["Grass"])]),ev=go(o,M(0),M(0)),m=ev.find(x=>x.k==="move");
  assert.equal(m.type,"Flying");assert.equal(m.conv,"aerilate");assert.equal(hit(ev).mult,2);assert.ok(hit(ev).stab);assert.equal(R.convertMove(tapa,R.parseAbility("Aerilate","")).convPct,20);
  assert.ok(ev.some(x=>x.k==="stage"&&x.side==="p2"&&x.stat==="acc"&&x.applied===-1));
});
test("Sky Gallop: fraqueza dos dois tipos e STAB de cada um; Ground é imune",()=>{
  const h=(tp,foe)=>hit(go(mk([mon("R",tp,[sky])],[mon("X",foe)]),M(0),M(0)));
  assert.equal(h(["Steel"],["Water"]).mult,2);assert.equal(h(["Steel"],["Water","Fighting"]).mult,4);assert.equal(h(["Steel"],["Grass"]).mult,1);assert.ok(h(["Steel"],["Ground"]).immune);
  const n=tp=>h(tp,["Normal"]).dice;assert.equal(n(["Electric"]),n(["Steel"])+1);assert.equal(n(["Electric","Flying"]),n(["Steel"])+2);
  const o=mk([mon("R",["Electric"],[sky,mv("Thunderbolt","Electric","Special",90)])],[mon("X",["Fighting"])]);go(o,M(0),M(0));assert.equal(hit(go(o,M(1),M(0))).mult,1,"o golpe seguinte volta a um tipo só");
});
test("Defiant: queda feita pelo inimigo dá +2 Attack e renova, sem acumular",()=>{
  const o=mk([mon("R",["Electric"],[nada],"Defiant")],[mon("X",["Normal"],[mv("Growl","Normal","Status",0,"Reduz o Attack do alvo em 1 estágio."),mv("Leer","Normal","Status",0,"Reduz a Defense do alvo em 1 estágio.")])]);
  go(o,M(0),M(1));const a=()=>o.e.activeState(o.bt,"p1").stages.filter(x=>x.defiant).length;assert.equal(a(),1);go(o,M(0),M(1));assert.equal(a(),1);
});
test("Abyssal Reef: +1 Defense até +3 no contato, Water +5 na chuva, Dark +12 gastando a Defense",()=>{
  const o=mk([mon("Kabutops",["Rock","Water"],[nada,dark,agua],"Abyssal Reef")],[mon("X",["Normal"],[tapa,nada,mv("Swift","Normal","Special",60)])]),def=()=>o.e.view(o.bt,"p1").stg.def||0;
  go(o,M(0),M(2));assert.equal(def(),0,"especial não conta");
  const base=hit(go(o,M(1),M(1))).amount;assert.equal(def(),0);
  for(let i=0;i<5;i++)go(o,M(0),M(0));assert.equal(def(),3);
  const ev=go(o,M(1),M(1));assert.equal(hit(ev).amount,base+12);assert.equal(def(),0);
  const seco=hit(go(o,M(2),M(1))).amount;o.bt.weather={kind:"rain",turns:5};const ch=hit(go(o,M(2),M(1)));assert.ok(ch.notes.some(n=>/Abyssal Reef \+5/.test(n)));assert.ok(ch.amount>=seco+5);
  assert.deepEqual(R.parseAbility("Abyssal Reef","🔹 Sempre que Kabutops é atingido por um ataque físico de contato, ganha +1 Estágio de Defense (máx. +3).\n🔹 Se estiver em Rain, golpes Water recebem +5 de dano.").hurtStage.cap,3);
});
