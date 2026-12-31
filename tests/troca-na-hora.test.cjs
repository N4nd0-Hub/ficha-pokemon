"use strict";
/* U-turn, Volt Switch, Baton Pass, Emergency Exit, Eject Button…: a troca acontece no meio da rodada */
const test=require("node:test"),assert=require("node:assert/strict"),ENG=require("../scripts/arena-engine-v7.js");
const eng=(r=.5)=>ENG.create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.max(1,p/20|0)+"d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>r});
const G=(name,type="Normal",power=60,category="Physical",x={})=>({name,type,category,power,accuracy:100,...x}),nada=G("Nada Qx","Normal",0,"Status");
const mon=(name,spe,moves,x={})=>({name,types:["Normal"],level:50,maxHp:300,moves,...x,stats:{hp:300,atk:80,def:80,spa:80,spd:80,spe,...(x.stats||{})}});
const M=(i,x={})=>({kind:"move",idx:i,...x}),T=i=>({kind:"switch",idx:i});
const luta=(a,z,o={})=>{const e=eng(o.r),b=e.newBattle({id:"t",format:6,slots:o.dbl?2:1,p1:{id:"A",name:"A",team:a},p2:{id:"B",name:"B",team:z}});const S=x=>e.activeState(b,x),N=x=>b.teams[x][b.sides[x].active].name;
  return {e,b,S,N,joga(o){let pronto=false;for(const k in o)pronto=e.submit(b,k,o[k]);assert.ok(pronto,"todos escolheram");return e.resolve(b);}};};
const banco=x=>mon("Banco",50,[nada],x);
test("U-turn mais rápido: troca na hora, e o rival acerta quem entrou",()=>{
  const l=luta([mon("Pivô",120,[G("U-turn","Bug",70)]),banco()],[mon("Rival",60,[G("Tackle")])]);
  let ev=l.joga({p1:M(0),p2:M(0)});assert.equal(l.b.phase,"switch");assert.equal(l.b.turn,1);assert.ok(!ev.some(x=>x.k==="move"&&x.side==="p2"),"o rival ainda não agiu");
  assert.ok(l.e.canAct(l.b,"p1"));assert.ok(!l.e.canAct(l.b,"p2"));
  ev=l.joga({p1:T(1)});const i=ev.findIndex(x=>x.k==="switch"),j=ev.findIndex(x=>x.k==="move"&&x.side==="p2");assert.ok(i>=0&&j>i);
  assert.equal(l.N("p1"),"Banco");assert.ok(l.S("p1").hp<300,"o golpe pegou no que entrou");assert.equal(l.b.sides.p1.team[0].hp,300);assert.equal(l.b.phase,"choose");assert.equal(l.b.turn,2);
});
test("U-turn mais lento: troca antes do fim da rodada",()=>{
  const l=luta([mon("Pivô",20,[G("U-turn","Bug",70)]),banco()],[mon("Rival",60,[G("Tackle")])]);l.b.weather={kind:"sand",turns:5};
  l.joga({p1:M(0),p2:M(0)});assert.equal(l.b.phase,"switch");const antes=l.S("p1").hp;assert.ok(antes<300);l.joga({p1:T(1)});assert.equal(l.b.sides.p1.team[0].hp,antes,"a areia não pega quem já saiu");assert.ok(l.S("p1").hp<300,"pega quem entrou");assert.equal(l.b.turn,2);
});
test("os dois usam U-turn: duas pausas na mesma rodada",()=>{
  const l=luta([mon("Pivô",120,[G("U-turn","Bug",70)]),banco()],[mon("Rival",60,[G("U-turn","Bug",70)]),mon("Banco2",40,[nada])]);
  l.joga({p1:M(0),p2:M(0)});assert.equal(l.b.pausas,1);l.joga({p1:T(1)});assert.equal(l.b.phase,"switch");assert.equal(l.b.pausas,2);assert.ok(l.b.sides.p2.needSwitch);l.joga({p2:T(1)});assert.equal(l.N("p2"),"Banco2");assert.equal(l.b.turn,2);assert.equal(l.b.phase,"choose");
});
test("Emergency Exit: sai antes de agir, e quem entra não usa a ação dele",()=>{
  const l=luta([mon("Fujão",20,[G("Tackle")],{ability:"Emergency Exit",abilityText:"Sai de campo quando o HP cai à metade."}),banco()],[mon("Rival",90,[G("Tackle"),nada])]);l.S("p1").hp=155;
  let ev=l.joga({p1:M(0),p2:M(0)});assert.equal(l.b.phase,"switch");assert.ok(!ev.some(x=>x.k==="move"&&x.side==="p1"));ev=l.joga({p1:T(1)});assert.ok(!ev.some(x=>x.k==="move"&&x.side==="p1"));assert.equal(l.N("p1"),"Banco");assert.equal(l.b.turn,2);
});
test("Emergency Exit perdendo HP no fim da rodada continua trocando",()=>{
  const l=luta([mon("Fujão",20,[nada],{ability:"Emergency Exit",abilityText:"Sai."}),banco()],[mon("Rival",90,[nada])]);const q=l.S("p1");q.hp=151;q.seeded="p2";l.joga({p1:M(0),p2:M(0)});assert.equal(l.b.phase,"switch");l.joga({p1:T(1)});assert.equal(l.N("p1"),"Banco");assert.equal(l.b.turn,2);
});
test("Baton Pass passa os estágios na hora; Eject Button tira quem levou o golpe",()=>{
  let l=luta([mon("Pivô",120,[G("Baton Pass","Normal",0,"Status")]),banco()],[mon("Rival",60,[G("Tackle")])]);l.S("p1").stages.push({stat:"def",n:2,rounds:null});l.joga({p1:M(0),p2:M(0)});assert.equal(l.b.phase,"switch");l.joga({p1:T(1)});assert.equal(l.e.stageTotal(l.S("p1"),"def"),2);assert.ok(l.S("p1").hp<300);
  l=luta([mon("Rápido",120,[G("Tackle")])],[mon("Botão",60,[G("Tackle")],{item:{name:"Eject Button",ejectButton:true}}),mon("Banco2",40,[nada])]);if(l.b.teams.p2[0].item?.ejectButton){const ev=l.joga({p1:M(0),p2:M(0)});assert.equal(l.b.phase,"switch");assert.ok(!ev.some(x=>x.k==="move"&&x.side==="p2"));l.joga({p2:T(1)});assert.equal(l.N("p2"),"Banco2");assert.equal(l.S("p1").hp,300);}
});
test("U-turn que derrota: quem usou troca já, o derrotado é reposto no fim",()=>{
  const l=luta([mon("Pivô",120,[G("U-turn","Bug",70)]),banco()],[mon("Rival",60,[G("Tackle")]),mon("Banco2",40,[nada])]);l.S("p2").hp=1;l.joga({p1:M(0),p2:M(0)});assert.ok(l.b.sides.p1.needSwitch&&!l.b.sides.p2.needSwitch);l.joga({p1:T(1)});assert.equal(l.b.phase,"switch");assert.ok(l.b.sides.p2.needSwitch&&!l.b.sides.p1.needSwitch);assert.equal(l.b.turn,2);l.joga({p2:T(1)});assert.equal(l.b.phase,"choose");
});
test("sem ninguém no banco não pausa; derrotar o último acaba a luta",()=>{
  let l=luta([mon("Só",120,[G("U-turn","Bug",70)])],[mon("Rival",60,[G("Tackle")])]);l.joga({p1:M(0),p2:M(0)});assert.equal(l.b.phase,"choose");assert.equal(l.b.turn,2);
  l=luta([mon("Pivô",120,[G("U-turn","Bug",70)]),banco()],[mon("Rival",60,[G("Tackle")])]);l.S("p2").hp=1;l.joga({p1:M(0),p2:M(0)});assert.equal(l.b.phase,"end");assert.equal(l.b.winner,"p1");
});
test("dupla: troca na hora e os outros ainda agem; desistir na pausa encerra",()=>{
  const time=(n,s,g)=>[mon(n+"1",s,[g]),mon(n+"2",s-10,[G("Tackle")]),mon(n+"3",30,[nada])];
  let l=luta(time("A",120,G("U-turn","Bug",70)),time("B",60,G("Tackle")),{dbl:true});l.joga({p1:M(0,{target:"p2"}),p1b:M(0,{target:"p2"}),p2:M(0,{target:"p1"}),p2b:M(0,{target:"p1"})});assert.equal(l.b.phase,"switch");const ev=l.joga({p1:T(2)});assert.equal(ev.filter(x=>x.k==="move").length,3);assert.equal(l.N("p1"),"A3");assert.equal(l.b.sides.p1.team[0].hp,300);assert.equal(l.b.phase,"choose");
  l=luta(time("A",120,G("U-turn","Bug",70)),time("B",60,G("Tackle")));l.joga({p1:M(0),p2:M(0)});l.e.submit(l.b,"p1",{kind:"forfeit"});l.e.resolve(l.b);assert.equal(l.b.phase,"end");assert.equal(l.b.winner,"p2");
});
