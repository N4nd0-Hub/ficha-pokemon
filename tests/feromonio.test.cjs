const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js");
const mon=(name,types,stats,moves,ability="",abilityText="",o={})=>({name,types,ability,abilityText,stats:{hp:200,atk:100,def:60,spa:60,spd:60,spe:80,...stats},maxHp:stats.hp||200,moves,...o});
const mv=(name,type,category,power,desc="",accuracy=90)=>({name,type,category,power,accuracy,desc});
const duel=(a,b)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"1d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});return {e,bt:e.newBattle({id:"t",format:6,p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b}})};};
const turn=(e,bt,a,b)=>{e.submit(bt,"p1",a);e.submit(bt,"p2",b);return e.resolve(bt);},M=i=>({kind:"move",idx:i});
const SIRE="Sempre que Formyquen receber aumento de Estágios de Defesa e Defesa Especial, cura em 1/6 a vida de toda a equipe. E é imune a redução de Defesa Especial.",QUEEN="Sempre que ocorrer um aumento de Estágios na equipe de Mega Formyquen, cura em 1/6 a vida de toda a equipe. E torna toda sua equipe imune a redução de Defesa Especial.";
const COM="Formiral emite feromônios de liderança que inspiram aliados e desestabilizam oponentes.\n• Ao entrar em campo, todos os aliados (mesmo os que estão fora de campo) ganham +1 estágio de Attack, Defense e Especial Attack até o máximo de +3.\n• Inimigos recebem −2 estágios de Precisão durante o primeiro turno.\n• Quando Formiral derrota um oponente, recupera 25% do HP máximo (moral elevada).";
const nada=mv("Splash","Normal","Status",0,"Nada."),calm=mv("Calm Mind","Psychic","Status",0,"Aumenta o Sp. Atk e o Sp. Def do usuário em 1 estágio."),nasty=mv("Nasty Plot","Dark","Status",0,"Aumenta o Sp. Atk do usuário em 2 estágios."),fake=mv("Fake Tears","Dark","Status",0,"Reduz o Sp. Def do alvo em 2 estágios."),leer=mv("Leer","Normal","Status",0,"Reduz a Defense do alvo em 1 estágio.");
const hurt=(b,n)=>b.sides.p1.team.forEach(t=>t.hp=t.maxHp-n);
const F=(ab,tx,o)=>mon("Formyquen",["Bug"],{hp:180,spe:100},[calm,nasty],ab,tx,o);
for(const tx of [SIRE,""])test("Sire Pheromone "+(tx?"pelo texto":"só pelo nome")+": subir Sp.Def cura 1/6 do time todo, uma vez",()=>{
  const {e,bt}=duel([F("Sire Pheromone",tx),mon("Reserva",["Bug"],{hp:120},[nada])],[mon("B",["Normal"],{spe:1},[fake,leer,nada])]);hurt(bt,90);
  const ev=turn(e,bt,M(0),M(0));assert.equal(bt.sides.p1.team[0].hp,90+30);assert.equal(bt.sides.p1.team[1].hp,30+20);assert.equal(ev.filter(x=>x.k==="teamheal").length,1);
  assert.equal(e.stageTotal(e.activeState(bt,"p1"),"spd"),1,"Fake Tears não reduz");
  turn(e,bt,M(1),M(1));assert.equal(bt.sides.p1.team[0].hp,120,"Sp.Atk não conta para Sire");assert.equal(e.stageTotal(e.activeState(bt,"p1"),"def"),-1,"Defense ainda pode cair");
});
test("Queen Fragrancy: ao Mega Evoluir passa a valer para qualquer estágio",()=>{
  const g={megaForms:[{name:"Mega Formyquen",types:["Bug"],stats:{hp:180,atk:60,def:60,spa:60,spd:60,spe:100},maxHp:180,ability:"Queen Fragrancy",abilityText:QUEEN}]};
  const {e,bt}=duel([F("Sire Pheromone",SIRE,{gimmick:g}),mon("Reserva",["Bug"],{hp:120},[nada])],[mon("B",["Normal"],{spe:1},[fake,nada])]);hurt(bt,90);
  turn(e,bt,{...M(1),gimmick:"mega",form:0},M(0));assert.equal(bt.teams.p1[0].name,"Mega Formyquen");assert.equal(bt.sides.p1.team[0].hp,120);assert.equal(bt.sides.p1.team[1].hp,50);assert.equal(e.stageTotal(e.activeState(bt,"p1"),"spd"),0);
  turn(e,bt,M(0),M(1));assert.equal(bt.sides.p1.team[0].hp,150,"dois atributos, uma cura");
});
test("Superior Commander: a Mega Formiral inspira o time e reduz a Precisão ao Mega Evoluir",()=>{
  const g={megaForms:[{name:"Mega Formiral",types:["Bug"],stats:{hp:180,atk:60,def:60,spa:60,spd:60,spe:100},maxHp:180,ability:"Superior Commander",abilityText:COM}]};
  const {e,bt}=duel([mon("Formiral",["Bug"],{hp:180,spe:100},[nada],"Justified","",{gimmick:g}),mon("Reserva",["Bug"],{},[nada])],[mon("B",["Normal"],{spe:1},[nada])]);
  const ev=turn(e,bt,{...M(0),gimmick:"mega",form:0},M(0));for(const k of ["atk","def","spa"])for(const i of [0,1])assert.equal(e.stageTotal(bt.sides.p1.team[i],k),1,k+i);
  assert.ok(ev.some(x=>x.k==="stage"&&x.stat==="acc"&&x.side==="p2"&&x.applied===-2));
});
