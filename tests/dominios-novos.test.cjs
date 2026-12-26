const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js");
const mv=(name,type,category,power,desc="",accuracy=null)=>({name,type,category,power,accuracy,alwaysHits:accuracy==null,desc});
const nada=mv("Splash","Normal","Status",0,"Nada."),spark=mv("Thunder Shock","Electric","Special",40),tack=mv("Tackle","Normal","Physical",40),leer=mv("Scary Face","Normal","Status",0,"Reduz a Speed do alvo em 2 estágios."),drain=mv("Giga Drain","Grass","Special",60,"Recupera 50% do dano causado."),uturn=mv("U-turn","Bug","Physical",40,"Troca de lugar com outro aliado depois do golpe.");
const mon=(name,types,moves=[nada],ability="",stats={})=>({name,types,ability,abilityText:"",level:50,stats:{hp:240,atk:80,def:80,spa:80,spd:80,spe:80,...stats},maxHp:stats.hp||240,moves});
const mk=(a,b,rand=()=>.9,slots=1)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"2d6",typeMultiplier:()=>1,normalizeType:x=>x,rand});return {e,bt:e.newBattle({id:"t",format:6,slots,p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b}})};};
const M=(i=0,o={})=>({kind:"move",idx:i,...o}),S=i=>({kind:"switch",idx:i}),go=(o,a,b)=>{const x=o.e.submit(o.bt,"p1",a),y=o.e.submit(o.bt,"p2",b);o.ok=[x,y];return o.e.resolve(o.bt);};
test("Domínio do Enxame: cura Bug, segura Speed/ataques e prende quem entra por uma ação",()=>{
  const o=mk([mon("Rainha",["Bug"],[nada],"Silken Swarm",{spe:200})],[mon("X",["Normal"],[leer,tack]),mon("Voador",["Flying"],[tack])]);assert.equal(o.bt.domain.kind,"bug");
  const q=o.bt.sides.p1.team[0];q.hp=100;go(o,M(),M(0));assert.equal(q.hp,130);assert.equal(o.e.stageTotal(q,"spe"),0);
  go(o,M(),S(1));const v=o.e.activeState(o.bt,"p2");assert.equal(o.e.stageTotal(v,"spe"),-1);assert.equal(o.e.view(o.bt,"p2").forced,"web");
  let ev=go(o,M(),M(0));assert.ok(ev.some(x=>x.k==="cant"&&x.reason==="web"));assert.ok(!ev.some(x=>x.k==="move"&&x.side==="p2"));
  ev=go(o,M(),M(0));assert.ok(ev.some(x=>x.k==="move"&&x.side==="p2"),"na rodada seguinte já age");
});
test("Domínio dos Trovões: paralisa, dá choque em quem perde a ação e Electric fica imune",()=>{
  let r=.1;const o=mk([mon("Trono",["Electric"],[nada],"Thunder Throne",{spe:200})],[mon("X",["Normal"],[spark]),mon("Y",["Normal"],[tack])],()=>r);const x=o.e.activeState(o.bt,"p2");assert.equal(x.status,"par");
  const ev=go(o,M(),M(0));assert.ok(ev.some(q=>q.k==="cant"&&q.reason==="par"));assert.equal(x.hp,200);
  r=.6;const hp=o.bt.sides.p1.team[0].hp,e2=go(o,M(),M(0));assert.ok(e2.some(q=>q.k==="hit"&&q.immune));assert.equal(o.bt.sides.p1.team[0].hp,hp);
  go(o,M(),S(1));assert.equal(o.e.activeState(o.bt,"p2").status,"par","quem entra é paralisado");
});
test("Domínio dos Trovões em dupla: golpe Electric atinge todos em volta",()=>{
  const o=mk([mon("Trono",["Electric"],[spark,nada],"Thunder Throne",{spe:200}),mon("Par",["Electric"])],[mon("X",["Normal"]),mon("Y",["Normal"])],()=>.6,2);
  for(const s of ["p1","p1b","p2","p2b"])o.e.submit(o.bt,s,M(0,{target:"p2"}));const ev=o.e.resolve(o.bt),h=ev.filter(x=>x.k==="hit");assert.deepEqual(h.map(x=>x.side).sort(),["p1b","p2","p2b"]);assert.ok(h.find(x=>x.side==="p1b").immune);
});
test("Domínio da Selva: cura até o banco, prende o inimigo e dobra o roubo de vida",()=>{
  const o=mk([mon("Mata",["Grass"],[nada,drain],"Verdant Prison",{spe:200}),mon("Banco",["Normal"])],[mon("X",["Normal"],[nada,uturn]),mon("Y",["Normal"])]);const T=o.bt.sides.p1.team;T[0].hp=T[1].hp=60;const X=o.bt.sides.p2.team;X[0].hp=X[1].hp=60;
  go(o,M(),M(0));assert.equal(T[0].hp,90);assert.equal(T[1].hp,90);assert.ok(X[0].hp>60,"o inimigo em campo também cura");assert.equal(X[1].hp,60,"o banco do inimigo não");
  assert.equal(o.e.submit(o.bt,"p2",S(1)),false);assert.equal(o.e.view(o.bt,"p2").trapped,true);
  const ev=go(o,M(1),M(1)),hit=ev.find(x=>x.k==="hit"&&x.side==="p2"),he=ev.find(x=>x.k==="heal"&&x.src==="Giga Drain");assert.equal(he.amount,Math.floor(hit.amount*.5*2));assert.equal(o.bt.phase,"choose","U-turn não tira do campo");
  o.e.activeState(o.bt,"p2").hp=1;go(o,M(1),M(0));assert.equal(o.bt.phase,"switch");assert.equal(o.e.submit(o.bt,"p2",S(1)),true,"quem desmaia é substituído");
  o.e.resolve(o.bt);go(o,S(1),M(0));assert.equal(o.bt.domain,null);assert.equal(o.e.submit(o.bt,"p2",S(0)),false);assert.equal(o.e.view(o.bt,"p2").trapped,false);
});
test("os três Domínios dão +30% de Power no próprio tipo",()=>{const R=require("../scripts/arena-rules-v7.js");for(const [n,t] of [["Silken Swarm","Bug"],["Thunder Throne","Electric"],["Verdant Prison","Grass"]]){const D=R.parseAbility(n,"").domain;assert.equal(D.type,t);assert.equal(D.powerPct,30);}});
