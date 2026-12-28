const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js"),D=require("../scripts/fakemon-lideres-v8.js");
const of=()=>null;
const mv=(name,type="Normal",category="Status",power=0,x={})=>({name,type,category,power,accuracy:null,alwaysHits:true,description:"",...x});
const nada=mv("Splash"),tapa=mv("Tackle","Normal","Physical",40),swift=mv("Swift","Normal","Special",60),brasa=mv("Ember","Fire","Special",40),baton=mv("Baton Pass"),dig=mv("Dig","Ground","Physical",80),fada=mv("Moonblast","Fairy","Special",90),folha=mv("Magical Leaf","Grass","Special",60),onda=mv("Thunder Wave","Electric","Status",0,{description:"Causa Paralyze no alvo."});
const mon=(name,types,moves=[nada],ability="",x={})=>({name,types,ability,abilityText:Object.values(D).find(f=>f.ability===ability)?.abilityText||"",level:50,maxHp:960,moves,stats:{hp:960,atk:80,def:80,spa:80,spd:80,spe:80},...x});
const mk=(a,b,rand=()=>.5,x={})=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>p?Math.ceil(p/20)+"d6":"—",typeMultiplier:(t,L)=>L.reduce((x,d)=>x*({Fire:{Grass:2}}[t]?.[d]??1),1),normalizeType:x=>x,rand});return {e,bt:e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b},...x})};};
const M=(idx,t)=>({kind:"move",idx,...(t?{target:t}:{})}),go=(o,a,b)=>{o.e.submit(o.bt,"p1",a);o.e.submit(o.bt,"p2",b);return o.e.resolve(o.bt);},hits=(ev,s="p2")=>ev.filter(x=>x.k==="hit"&&x.side===s),st=(o,s)=>o.e.view(o.bt,s).stg,A=(o,s)=>o.e.activeState(o.bt,s);


const doce=mv("Sweet Contempt","Fairy"),ghastly=mv("Mean Look","Normal","Status",0,{description:"Impede o alvo de fugir ou trocar."}),rosnar=mv("Leer","Normal","Status",0,{description:"Reduz a Defense do alvo em 1 estágio."});
const S=(...m)=>mon("Sundella",["Fairy","Ice"],m,"Sweet Escape",{stats:{hp:960,atk:80,def:80,spa:80,spd:80,spe:200}}),troca=o=>{if(o.bt.phase==="switch"){o.e.submit(o.bt,"p1",{kind:"switch",idx:1});o.e.resolve(o.bt);}};
test("Sweet Contempt: −1 Defense e −1 Sp. Def, troca, e o próximo entra com +1/+1",()=>{
  const o=mk([S(doce),mon("Y",["Normal"])],[mon("X",["Normal"])]);go(o,M(0),M(0));troca(o);assert.equal(st(o,"p2").def,-1);assert.equal(st(o,"p2").spd,-1);assert.equal(o.bt.sides.p1.active,1);
  assert.equal(st(o,"p1").atk,1);assert.equal(st(o,"p1").spa,1);assert.equal(st(o,"p1").def||0,0);for(let i=0;i<4;i++)go(o,M(0),M(0));assert.equal(st(o,"p1").atk,1,"dura enquanto estiver em campo");
});
test("sem Sweet Escape, o golpe não fortalece ninguém; e o presente é só para o primeiro que entra",()=>{
  let o=mk([{...S(doce),ability:""},mon("Y",["Normal"])],[mon("X",["Normal"])]);go(o,M(0),M(0));troca(o);assert.equal(st(o,"p1").atk||0,0);
  o=mk([S(doce),mon("Y",["Normal"]),mon("Z",["Normal"])],[mon("X",["Normal"])]);go(o,M(0),M(0));troca(o);go(o,{kind:"switch",idx:2},M(0));assert.equal(o.bt.sides.p1.active,2);assert.equal(st(o,"p1").atk||0,0);
});
test("guarda 1 por rodada, até 2, com qualquer golpe que reduza",()=>{
  const o=mk([S(rosnar),mon("Y",["Normal"])],[mon("X",["Normal"])]);for(let i=0;i<4;i++)go(o,M(0),M(0));go(o,{kind:"switch",idx:1},M(0));assert.equal(st(o,"p1").atk,2);assert.equal(st(o,"p1").spa,2);
});
test("alvo protegido não rende presente, mas ela sai; Protect barra tudo",()=>{
  let o=mk([S(doce),mon("Y",["Normal"])],[mon("X",["Steel"],[nada],"Clear Body")]);go(o,M(0),M(0));troca(o);assert.equal(o.bt.sides.p1.active,1);assert.equal(st(o,"p1").atk||0,0);
  o=mk([S(doce),mon("Y",["Normal"])],[mon("X",["Normal"],[mv("Protect")])]);go(o,M(0),M(0));assert.equal(o.bt.sides.p1.active,0);assert.equal(o.bt.phase==="switch",false);
});
test("nada a prende: Shadow Tag, Mean Look e o Domínio da Selva",()=>{
  const t=(ab,foeAb,mvs=[nada])=>{const o=mk([{...S(nada),ability:ab},mon("Y",["Normal"])],[mon("X",["Normal"],mvs,foeAb)]);go(o,M(0),M(0));return o.e.view(o.bt,"p1").trapped;};
  for(const [a,m] of [["Shadow Tag"],["Verdant Prison"],["",[ghastly]]]){assert.equal(t("",a,m),true,a);assert.equal(t("Sweet Escape",a,m),false,a);}
});
test("Sticky Web não a segura na entrada",()=>{
  const teia=mv("Sticky Web","Bug"),t=ab=>{const o=mk([mon("Y",["Normal"]),{...S(nada),ability:ab}],[mon("X",["Bug"],[teia,nada])]);go(o,M(0),M(0));go(o,{kind:"switch",idx:1},M(1));return st(o,"p1").spe||0;};assert.ok(t("")<0);assert.equal(t("Sweet Escape"),0);
});
