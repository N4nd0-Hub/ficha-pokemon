"use strict";
/* Abilities que mudam o tipo por gatilho, e efeitos que valem "enquanto" algo durar */
const test=require("node:test"),assert=require("node:assert/strict");
const L=require("../scripts/arena-leitor-v8.js"),ENG=require("../scripts/arena-engine-v7.js");
const eng=()=>ENG.create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.max(1,p/20|0)+"d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});
const G=(name,type,power=40,category="Physical")=>({name,type,category,power,accuracy:100}),nada={name:"Nada Qx",type:"Normal",category:"Status",power:0,accuracy:100,desc:""};
const mon=(name,x={})=>({name,types:["Fire","Flying"],level:50,stats:{hp:300,atk:80,def:80,spa:80,spd:80,spe:80},maxHp:300,moves:[nada,G("Tackle","Normal"),G("Water Gun","Water",40,"Special")],...x});
const luta=(txt,xa={},xb={},eq=[])=>{const e=eng(),bt=e.newBattle({id:"t",format:6,p1:{id:"A",name:"A",team:[mon("A",{ability:"Teste Qx",abilityText:txt,...xa}),...eq]},p2:{id:"B",name:"B",team:[mon("B",{types:["Normal"],...xb}),mon("C",{types:["Rock"]})]}});
  return {e,bt,S:s=>e.activeState(bt,s),T:s=>bt.teams[s][bt.sides[s].active].types.join("/"),st:(k,s="p1")=>e.stageTotal(e.activeState(bt,s),k),t(i=0,j=0){const a=x=>typeof x==="object"?x:{kind:"move",idx:x};e.submit(bt,"p1",a(i));e.submit(bt,"p2",a(j));return e.resolve(bt)||bt.events;}};};
const PEDIDO="Durante Hail aumenta em +1 Estágio todos os Atributos e muda o tipo Fire para Ice";
test("durante o Granizo: +1 em tudo uma vez só, Fire vira Ice, e volta quando acaba",()=>{
  const l=luta(PEDIDO);assert.equal(l.T("p1"),"Fire/Flying");l.bt.weather={kind:"hail",turns:3};l.t();
  assert.equal(l.T("p1"),"Ice/Flying");for(const k of ["atk","def","spa","spd","spe"])assert.equal(l.st(k),1,k);
  l.t();assert.equal(l.st("atk"),1,"não acumula por turno");assert.equal(l.T("p1"),"Ice/Flying");l.t();
  assert.equal(l.bt.weather,null);assert.equal(l.T("p1"),"Fire/Flying");for(const k of ["atk","def","spa","spd","spe"])assert.equal(l.st(k),0,k);
  l.bt.weather={kind:"hail",turns:5};l.t();assert.equal(l.T("p1"),"Ice/Flying");assert.equal(l.st("spe"),1,"liga de novo");
});
test("sair de campo desfaz, e voltar com o clima ainda ativo liga de novo",()=>{
  const l=luta(PEDIDO,{},{},[mon("D",{types:["Water"]})]);l.bt.weather={kind:"hail",turns:9};l.t();l.t({kind:"switch",idx:1});assert.equal(l.bt.teams.p1[0].types.join("/"),"Fire/Flying");
  l.t({kind:"switch",idx:0});assert.equal(l.T("p1"),"Ice/Flying");assert.equal(l.st("atk"),1);
});
test("quem não tem Fire não muda de tipo",()=>{const l=luta(PEDIDO,{types:["Water"]});l.bt.weather={kind:"hail",turns:3};l.t();assert.equal(l.T("p1"),"Water");assert.equal(l.st("atk"),1);});
test("gatilhos: entrar, ser atingido, derrotar, usar golpe e HP baixo",()=>{
  let l=luta("Ao entrar em campo, vira do tipo Ghost.");l.t();assert.equal(l.T("p1"),"Ghost");
  l=luta("Quando recebe um golpe, muda seu tipo para o tipo do golpe.");l.t(0,2);assert.equal(l.T("p1"),"Water");
  l=luta("Quando é atingido por golpe Water, vira do tipo Water por 2 turnos.");l.t(0,2);assert.equal(l.T("p1"),"Water");l.t();assert.equal(l.T("p1"),"Fire/Flying");
  l=luta("Ao derrotar um inimigo, ganha o tipo Dragon.");l.S("p2").hp=1;l.t(1,0);assert.equal(l.T("p1"),"Fire/Flying/Dragon");
  l=luta("Ao acertar um golpe, o alvo vira do tipo Water.");l.t(1,0);assert.equal(l.T("p2"),"Water");assert.equal(l.T("p1"),"Fire/Flying");
  l=luta("Quando acerta um golpe, copia os tipos do alvo.");l.t(1,0);assert.equal(l.T("p1"),"Normal");
  l=luta("Com metade do HP ou menos, perde o tipo Flying.");l.S("p1").hp=100;l.t();assert.equal(l.T("p1"),"Fire");l.S("p1").hp=300;l.t();assert.equal(l.T("p1"),"Fire/Flying");
});
test("tipo do clima acompanha a troca de clima",()=>{const l=luta("Muda de tipo conforme o clima.");l.bt.weather={kind:"rain",turns:9};l.t();assert.equal(l.T("p1"),"Water");l.bt.weather={kind:"sun",turns:9};l.t();assert.equal(l.T("p1"),"Fire");l.bt.weather=null;l.t();assert.equal(l.T("p1"),"Fire/Flying");});
test("falar do tipo dos golpes não muda o Pokémon",()=>{for(const t of ["Golpes do tipo Normal viram do tipo Ice.","Transforma golpes Normal em Fairy.","Seus golpes Fire se tornam Ice durante Hail."])assert.ok(!L.ler("ability",{name:"Qx",description:t}).regras.some(r=>r.ef.some(e=>e.k==="tipo")),t);});
test("o testador do GM mostra cada mudança de tipo",()=>{const P=require("../scripts/arena-prova-v8.js");for(const t of [PEDIDO,"Com menos de 50% da vida, perde o tipo Steel.","Muda de tipo conforme o clima.","Muda seu tipo de acordo com o Terrain."])for(const r of L.ler("ability",{name:"Qx",description:t}).regras)assert.ok(P.testa("ability",{name:"Qx",text:t},{regra:r,tipos:["Water"]}).ok,t);});
test("a cada turno continua somando a cada turno",()=>{const l=luta("Durante Hail, ganha +1 estágio de Speed no fim de cada turno.");l.bt.weather={kind:"hail",turns:9};l.t();l.t();assert.equal(l.st("spe"),2);});
