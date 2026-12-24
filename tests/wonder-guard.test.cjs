const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js");
const mon=(name,types,stats,moves,ability="",abilityText="")=>({name,types,ability,abilityText,level:50,stats:{hp:200,atk:100,def:60,spa:60,spd:60,spe:80,...stats},maxHp:stats.hp||200,moves});
const mv=(name,type,category,power,desc="",accuracy=null)=>({name,type,category,power,accuracy,alwaysHits:accuracy==null,desc});
const CH={Fire:{Bug:2,Fire:.5},Normal:{Ghost:0},Water:{},Electric:{Water:2}};
const duel=(d,atk,extra={})=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"1d6",typeMultiplier:(t,D)=>D.reduce((m,x)=>m*(CH[t]?.[x]??1),1),normalizeType:x=>x,rand:()=>.5});return {e,bt:e.newBattle({id:"t",format:6,...extra,p1:{id:"A",name:"Ana",team:[d]},p2:{id:"B",name:"Beto",team:[atk]}})};};
const go=(o,i)=>{o.e.submit(o.bt,"p1",{kind:"move",idx:0});o.e.submit(o.bt,"p2",{kind:"move",idx:i});return o.e.resolve(o.bt);};
const nada=mv("Splash","Normal","Status",0,"Nada."),L=[mv("Surf","Water","Special",90,"30% de chance de queimar (Burn)."),mv("Ember","Fire","Special",40),mv("Night Shade","Dark","Special",0,"Causa dano igual ao nível do usuário."),mv("Double Kick","Fighting","Physical",30,"Acerta 2 vezes."),mv("Toxic","Poison","Status",0,"Envenena gravemente o alvo (Badly Poisoned)."),mv("Struggle","Normal","Physical",50)];
const TX="Moves diretos que não sejam super efetivos não causam dano ao usuário, e efeitos secundários desses Moves também são anulados. Status, clima, hazards, recoil e outras formas de dano indireto continuam funcionando normalmente.";
const D=(ab="Wonder Guard",tx="")=>mon("Shedinja",["Bug","Ghost"],{spe:200},[nada],ab,tx);
for(const damage of ["matrix","classic"])test("Wonder Guard ("+damage+"): só super efetivo causa dano; status passa",()=>{
  for(const tx of ["",TX]){const o=duel(D("Wonder Guard",tx),mon("B",["Water"],{},L),{damage});const s=o.bt.sides.p1.team[0];
    for(const i of [0,2,3]){const ev=go(o,i);assert.equal(s.hp,200,L[i].name);assert.ok(ev.some(x=>x.k==="hit"&&x.guard==="Wonder Guard"),L[i].name);assert.equal(s.status,null);}
    go(o,1);assert.ok(s.hp<200,"Fire em Bug é super efetivo");go(o,4);assert.equal(s.status,"tox");assert.ok(s.hp<200);}
});
test("Wonder Guard: Mold Breaker atravessa, e outra ability com o mesmo texto também vale",()=>{
  let o=duel(D(),mon("B",["Water"],{},L,"Mold Breaker"));go(o,0);assert.ok(o.bt.sides.p1.team[0].hp<200);
  o=duel(D("Casca Vazia",TX),mon("B",["Water"],{},L));go(o,0);assert.equal(o.bt.sides.p1.team[0].hp,200);
  assert.equal(R.parseAbility("Levitate","").wonder,false);
});
const SOUL="Moves diretos que não sejam super efetivos não causam dano ao usuário. Sempre que bloqueia um golpe assim, o atacante perde 1/8 do HP máximo. Uma vez por batalha, ao receber dano que o derrubaria, fica com 1 de HP.";
for(const [ab,tx] of [["Unsealed Soul",SOUL],["Unsealed Soul",""],["Outra Alma",SOUL]])for(const hp of [1,40])test(`Unsealed Soul (${ab}, ${tx?"texto":"nome"}, HP ${hp}): bloqueia, devolve 1/8 e segura 1 vez`,()=>{
  const o=duel(mon("Mega Shedinja",["Bug","Ghost"],{hp,spe:200},[nada],ab,tx),mon("B",["Water"],{spa:900},[...L,mv("Fire Blast","Fire","Special",400)]));const s=o.bt.sides.p1.team[0],f=o.bt.sides.p2.team[0];
  go(o,0);assert.equal(s.hp,hp);assert.equal(f.hp,175);go(o,3);assert.equal(f.hp,150,"golpe de vários acertos devolve uma vez");
  if(hp===1){go(o,6);assert.equal(s.hp,1);assert.ok(!s.fainted);go(o,6);assert.ok(s.fainted,"só uma vez");}
  else{go(o,4);let n=0;while(!s.fainted&&n++<30){go(o,1);}assert.ok(s.soulUsed);assert.ok(s.fainted);}
});
