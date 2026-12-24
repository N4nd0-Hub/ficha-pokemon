const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js");
const TX="\"O Pokémon executa imediatamente seu primeiro golpe uma segunda vez assim que entra na batalha.\"\n";
const mv=(name,category,power,desc="",o={})=>({name,type:"Bug",category,power,accuracy:null,alwaysHits:true,desc,...o});
const mon=(name,o={})=>({name,types:["Bug"],ability:"",abilityText:"",level:50,maxHp:o.hp||900,moves:[mv("Leech Bite","Physical",60),mv("Swords Dance","Status",0,"Aumenta o Attack do usuário em 2 estágios."),mv("Protect","Status",0,"Protege o usuário."),mv("First Impression","Physical",90,"Só funciona no primeiro turno em campo.")],...o,stats:{hp:o.hp||900,atk:100,def:60,spa:60,spd:60,spe:80,...(o.stats||{})}});
const mk=(a,b)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"1d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});return {e,bt:e.newBattle({id:"t",format:6,p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b}})};};
const go=(o,a,b)=>{o.e.submit(o.bt,"p1",a);o.e.submit(o.bt,"p2",b);const ev=o.e.resolve(o.bt);return ev.filter(x=>x.k==="move"&&x.side==="p1").length;},M=i=>({kind:"move",idx:i});
const mega={gimmick:{megaForms:[{name:"Mega Golisopod Alter",types:["Bug","Water"],stats:{hp:900,atk:175,def:110,spa:60,spd:90,spe:120},maxHp:900,ability:"Twin Strike",abilityText:TX}]}};
test("Twin Strike: ao Mega Evoluir, o primeiro golpe sai duas vezes; o segundo turno é normal",()=>{
  const o=mk([mon("Golisopod",mega),mon("R")],[mon("B")]);assert.equal(go(o,M(0),M(1)),1,"antes da Mega, um golpe");
  assert.equal(go(o,{...M(0),gimmick:"mega",form:0},M(1)),2);assert.equal(go(o,M(0),M(1)),1);
  o.e.submit(o.bt,"p1",{kind:"switch",idx:1});o.e.submit(o.bt,"p2",M(1));o.e.resolve(o.bt);o.e.submit(o.bt,"p1",{kind:"switch",idx:0});o.e.submit(o.bt,"p2",M(1));o.e.resolve(o.bt);
  assert.equal(go(o,M(0),M(1)),2,"voltou para o campo: vale de novo");
});
test("Twin Strike: vale para golpe de status, não repete Protect e não bate em quem já caiu",()=>{
  let o=mk([mon("Golisopod",mega)],[mon("B")]);assert.equal(go(o,{...M(1),gimmick:"mega",form:0},M(1)),2);assert.equal(o.e.stageTotal(o.e.activeState(o.bt,"p1"),"atk"),4);
  o=mk([mon("Golisopod",mega)],[mon("B")]);assert.equal(go(o,{...M(2),gimmick:"mega",form:0},M(1)),1);
  o=mk([mon("Golisopod",mega)],[mon("B",{hp:1}),mon("C")]);assert.equal(go(o,{...M(0),gimmick:"mega",form:0},M(1)),1);
  o=mk([mon("Golisopod",mega)],[mon("B")]);assert.equal(go(o,{...M(3),gimmick:"mega",form:0},M(1)),2,"First Impression");
});
