/* Tyrant Stinger: 100% de Toxic ao acertar; alvo que já tem Toxic leva os dados do turno junto com o golpe */
const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js");
const TXT="Contato. Se acertar, causa Toxic no alvo. Se o alvo já estiver com Toxic, o dano do Toxic daquele turno é somado ao golpe.";
const TS={name:"Tyrant Stinger",type:"Dragon",category:"Physical",power:100,accuracy:70,description:TXT,effectChance:100},SP={name:"Splash",type:"Normal",category:"Status",power:0,accuracy:null,alwaysHits:true,description:""};
const mon=(name,types,x={})=>({name,types,ability:"",abilityText:"",level:50,maxHp:900,moves:[TS,SP],stats:{hp:900,atk:80,def:80,spa:80,spd:80,spe:80},...x});
const mk=(alvo={},rand=()=>.4)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>p?Math.ceil(p/20)+"d6":"—",typeMultiplier:(t,L)=>L.includes("Fairy")&&t==="Dragon"?0:1,normalizeType:x=>x,rand});
  return {e,b:e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"A",team:[mon("Skordragon",["Bug","Dragon"],{stats:{hp:900,atk:80,def:80,spa:80,spd:80,spe:120}})]},p2:{id:"B",name:"B",team:[mon("Alvo",["Normal"],alvo)]}})};};
const go=(o,a=0,z=1)=>{o.e.submit(o.b,"p1",{kind:"move",idx:a});o.e.submit(o.b,"p2",{kind:"move",idx:z});return o.e.resolve(o.b);};
const hit=v=>v.find(x=>x.k==="hit"&&x.side==="p2");
test("causa Toxic e, no turno seguinte, soma o Toxic daquele turno",()=>{
  const o=mk(),v1=go(o),base=hit(v1);assert.equal(base.toxina,undefined);assert.equal(o.e.activeState(o.b,"p2").status,"tox");assert.equal(v1.filter(x=>x.k==="status"&&!x.fail).length,1);
  const n=o.e.activeState(o.b,"p2").tox;assert.equal(n,2);const v2=go(o),h=hit(v2);
  assert.equal(h.toxina,n*4+10);assert.equal(h.amount,base.amount+h.toxina); // .4 em cada d8 = 4; nível 50 = +10
  assert.equal(v2.filter(x=>x.k==="sdmg"&&x.src==="tox").length,1);assert.equal(o.e.activeState(o.b,"p2").tox,3);
});
test("Poison comum não soma; Fairy é imune; errar não faz nada",()=>{
  const o=mk();o.e.activeState(o.b,"p2").status="psn";assert.equal(hit(go(o)).toxina,undefined);
  const s=mk({types:["Fairy"]});assert.ok(hit(go(s)).immune);assert.equal(s.e.activeState(s.b,"p2").status,null);
  const m=mk({},()=>.95);const v=go(m);assert.ok(v.find(x=>x.k==="move"&&x.side==="p1").miss);assert.equal(m.e.activeState(m.b,"p2").status,null);
});
const SK="Quando Skordragon recebe dano de um Move físico direto, há 35% de chance de causar ao atacante (Poison). Skordragon é imune a Poison, Toxic, Leech Seed e a efeitos que drenam o seu HP.";
test("Dragon Shell: Poison, Toxic e Leech Seed não pegam",()=>{
  for(const [n,type,category,power,description] of [["Toxic","Poison","Status",0,""],["Poison Powder","Poison","Status",0,""],["Poison Jab","Poison","Physical",80,"Tem 30% de chance de causar Poison no alvo."],["Tyrant Stinger","Dragon","Physical",100,TXT],["Leech Seed","Grass","Status",0,""]]){
    const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>p?Math.ceil(p/20)+"d6":"—",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.05});
    const b=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"A",team:[mon("Rival",["Normal"],{moves:[{name:n,type,category,power,accuracy:null,alwaysHits:true,description}]})]},p2:{id:"B",name:"B",team:[mon("Skordragon",["Bug","Dragon"],{ability:"Dragon Shell",abilityText:SK,moves:[SP]})]}});
    e.submit(b,"p1",{kind:"move",idx:0});e.submit(b,"p2",{kind:"move",idx:0});e.resolve(b);const s=e.activeState(b,"p2");assert.equal(s.status||null,null,n);assert.ok(!s.seeded,n);}
});
