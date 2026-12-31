"use strict";
/* Anular a Ability desfaz o Domínio dela; golpes do GM com isso; Killdrill com Pin Missile */
const test=require("node:test"),assert=require("node:assert/strict"),ENG=require("../scripts/arena-engine-v7.js"),L=require("../scripts/arena-leitor-v8.js"),P=require("../scripts/arena-prova-v8.js");
const eng=(r=.5)=>ENG.create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.max(1,p/20|0)+"d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:typeof r==="function"?r:()=>r});
const G=(name,type="Normal",power=60,category="Physical",desc="")=>({name,type,category,power,accuracy:100,desc}),nada=G("Splash","Normal",0,"Status"),GA=G("Gastro Acid","Poison",0,"Status"),Z=desc=>G("Golpe Qx","Dark",0,"Status",desc);
const mon=(name,spe,moves,x={})=>({name,types:["Normal"],level:50,maxHp:3000,moves,...x,stats:{hp:3000,atk:80,def:80,spa:80,spd:80,spe}}),apex=(spe=50,x={})=>mon("Apex",spe,[nada],{ability:"Skyward Reign",...x});
const luta=(a,z,r)=>{const e=eng(r),b=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"A",team:a},p2:{id:"B",name:"B",team:z}});return {e,b,S:x=>e.activeState(b,x),t:(i=0,j=0)=>{const A=x=>typeof x==="object"?x:{kind:"move",idx:x};e.submit(b,"p1",A(i));e.submit(b,"p2",A(j));return e.resolve(b);}};},troca=idx=>({kind:"switch",idx});
test("Gastro Acid desfaz o Domínio; ele volta quando o dono entra de novo",()=>{
  const l=luta([mon("A",100,[GA])],[apex(),mon("B2",40,[nada])]);assert.equal(l.b.domain.kind,"wind");const ev=l.t();assert.equal(l.b.domain,null);assert.ok(ev.some(x=>x.k==="domain"&&x.end&&/perdeu a Ability/.test(x.why)));
  assert.ok(l.t().find(x=>x.k==="move"&&x.side==="p1").fail,"já anulada");l.t(0,troca(1));l.t({kind:"evade"},troca(0));assert.equal(l.b.domain?.owner,"Apex");
});
test("Core Enforcer só depois de o alvo agir; Ability Shield segura; o Domínio de outro fica",()=>{
  const CE=G("Core Enforcer","Dragon",100,"Special");let l=luta([mon("A",10,[CE])],[apex()]);l.t();assert.equal(l.b.domain,null);
  l=luta([mon("A",100,[CE])],[apex()]);l.t();assert.ok(l.b.domain);
  l=luta([mon("A",100,[GA])],[apex(50,{item:{name:"Ability Shield"}})]);l.t();assert.ok(l.b.domain);
  l=luta([mon("A",100,[GA],{ability:"Skyward Reign"})],[mon("B",50,[nada],{ability:"Levitate"})]);l.t();assert.equal(l.b.domain.side,"p1");
});
test("golpes do GM: para sempre, por turnos e só o Domínio",()=>{
  let l=luta([mon("A",100,[Z("Desativa a Ability do alvo até sair de campo.")])],[apex()]);l.t();assert.equal(l.b.domain,null);
  l=luta([mon("A",100,[Z("Desativa a Ability do alvo por 2 turnos."),nada])],[apex()]);l.t();assert.equal(l.b.domain,null);const ev=l.t(1);assert.equal(l.b.domain?.owner,"Apex");assert.ok(ev.some(x=>/voltou/.test(x.text||"")));
  l=luta([mon("A",100,[Z("Destrói o Domínio do inimigo.")])],[apex()]);l.t();assert.equal(l.b.domain,null);assert.equal(l.b.teams.p2[0].ability,"Skyward Reign");
});
test("o leitor entende os vários jeitos de escrever, e o testador mostra",()=>{
  for(const [t,k,n] of [["Desativa a ability do alvo inimigo.","anulaAb"],["Desativa a ability do alvo e o domínio dele por 2 turnos.","anulaAb",2],["Anula a habilidade do oponente até ele sair de campo.","anulaAb"],["O alvo perde a Ability por 3 turnos.","anulaAb",3],["A ability do alvo para de funcionar por 2 turnos.","anulaAb",2],["Desativa o Domínio e a Ability do alvo.","anulaAb"],["30% de chance de desativar a Ability do alvo.","anulaAb"],["Quebra qualquer domínio ativo.","tiraDom"],["Neutraliza o domínio inimigo.","tiraDom"]])for(const c of ["Status","Physical"]){
    const d={name:"Golpe Qx",type:"Dark",category:c,power:c==="Status"?0:60,text:t},r=L.ler("golpe",d);assert.ok(r.frases.every(f=>f.ok==="sim"),t);const x=r.regras[0];assert.equal(x.ef[0].k,k,t);assert.equal(x.ef[0].t||0,n||0,t);assert.ok(P.testa("golpe",d,{regra:x,estrito:1})?.ok,t);}
});
const PM=G("Pin Missile","Bug",25),killdrill=()=>mon("Killdrill",100,[PM,G("X-Scissor","Bug",80)],{types:["Bug","Ground"],ability:"Relentless Bore"}),qd=ev=>ev.filter(x=>x.k==="hit"&&x.side==="p2").map(x=>Number(/Relentless Bore \+(\d) QD/.exec((x.notes||[]).join("|"))?.[1]||0));
test("Pin Missile: 3 acertos, 5 no Crítico Natural",()=>{
  assert.equal(luta([killdrill()],[mon("B",50,[nada])],.5).t().filter(x=>x.k==="hit").length,3);assert.equal(luta([killdrill()],[mon("B",50,[nada])],.02).t().filter(x=>x.k==="hit").length,5);
});
test("Killdrill: cada acerto do Pin Missile sobe o Drill Pressure",()=>{
  let l=luta([killdrill()],[mon("B",50,[nada])],.5);assert.deepEqual(qd(l.t()),[0,1,2]);assert.deepEqual(qd(l.t()),[3,0,1]);
  assert.deepEqual(qd(luta([killdrill()],[mon("B",50,[nada])],.02).t()),[0,1,2,3,0]);
  l=luta([killdrill()],[mon("B",50,[nada])],.5);assert.deepEqual([0,1,2,3,4].map(()=>qd(l.t(1))[0]),[0,1,2,3,0]);
});
