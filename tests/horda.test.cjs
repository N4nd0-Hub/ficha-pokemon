"use strict";
/* Horda: até quatro selvagens de uma vez contra um ou dois Pokémon do treinador */
const test=require("node:test"),assert=require("node:assert/strict"),ENG=require("../scripts/arena-engine-v7.js"),SURV=globalThis.hhArenaSurvival||null;
const G=(name,type="Normal",power=60,category=power?"Physical":"Status")=>({name,type,category,power,accuracy:100,desc:""}),mon=(name,spe,moves,hp=200,x={})=>({name,types:["Normal"],level:30,maxHp:hp,moves,...x,stats:{hp,atk:60,def:60,spa:60,spd:60,spe}});
const eng=()=>{let s=7;return ENG.create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.max(1,p/20|0)+"d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>(s=s*16807%2147483647)/2147483647});};
const luta=(n,me=3,slots=1,hp=200,mv=[G("Tackle"),G("Earthquake","Ground",100),G("Surf","Water",90,"Special"),G("Haze","Ice",0)])=>{const e=eng();return {e,b:e.newBattle({id:"h",format:6,slots,horda:true,damage:"matrix",p1:{id:"A",name:"A",team:Array.from({length:me},(_,i)=>mon("A"+i,100-i,mv))},p2:{id:"B",name:"B",team:Array.from({length:n},(_,i)=>mon("B"+i,50-i,[G("Tackle"),G("Growl","Normal",0)],hp))}})};};
const POS=["p1","p1b","p2","p2b","p2c","p2d"],vivos=(b,k)=>POS.filter(x=>x.startsWith(k)&&b.sides[x]&&!b.sides[x].empty);
test("quatro em campo contra um: todos agem e o golpe em área acerta os quatro",()=>{
  const {e,b}=luta(4);assert.deepEqual([vivos(b,"p1"),vivos(b,"p2")],[["p1"],["p2","p2b","p2c","p2d"]]);assert.deepEqual(vivos(b,"p2").map(x=>e.activeMon(b,x).name),["B0","B1","B2","B3"]);
  e.submit(b,"p1",{kind:"move",idx:2});for(const x of vivos(b,"p2"))e.submit(b,x,{kind:"move",idx:0,target:"p1"});const ev=e.resolve(b);
  assert.deepEqual([...new Set(ev.filter(x=>x.k==="hit"&&x.side!=="p1").map(x=>x.side))].sort(),["p2","p2b","p2c","p2d"]);assert.deepEqual(ev.filter(x=>x.k==="move"&&x.side!=="p1").map(x=>x.side).sort(),["p2","p2b","p2c","p2d"]);
});
test("dá para mirar em cada um; quem cai deixa a vaga vazia e a luta acaba quando todos caem",()=>{
  const {e,b}=luta(4,3,1,1);for(const [i,alvo] of ["p2d","p2b","p2","p2c"].entries()){assert.equal(b.phase,"choose");e.submit(b,"p1",{kind:"move",idx:0,target:alvo});for(const x of vivos(b,"p2"))e.submit(b,x,{kind:"move",idx:1,target:"p1"});e.resolve(b);if(i<3)assert.ok(!vivos(b,"p2").includes(alvo),alvo);}
  assert.deepEqual([b.phase,b.winner],["end","p1"]);
});
test("com dois do meu lado, os dois agem; o reserva entra no lugar de quem cai",()=>{
  const {e,b}=luta(3,3,2);assert.deepEqual([vivos(b,"p1"),vivos(b,"p2")],[["p1","p1b"],["p2","p2b","p2c"]]);b.sides.p1.team[0].hp=1;
  e.submit(b,"p1",{kind:"move",idx:0,target:"p2"});e.submit(b,"p1b",{kind:"move",idx:0,target:"p2c"});for(const x of vivos(b,"p2"))e.submit(b,x,{kind:"move",idx:0,target:"p1"});e.resolve(b);
  assert.equal(b.phase,"switch");assert.deepEqual(e.benchOf(b,"p1"),[2]);e.submit(b,"p1",{kind:"switch",idx:2});e.resolve(b);assert.equal(e.activeMon(b,"p1").name,"A2");assert.equal(b.phase,"choose");
});
test("a tela consegue ler as seis posições, mesmo com um Pokémon só no time",()=>{for(const n of [2,3,4])for(const me of [1,2]){const {e,b}=luta(n,me);for(const x of POS)assert.doesNotThrow(()=>e.view(b,x),x);}});
test("300 hordas ao acaso terminam sem travar",()=>{
  for(let q=0;q<300;q++){const {e,b}=luta(2+q%3,1+q%4,1+q%2,60+q%80);let r=q+1;const rd=n=>(r=(r*48271)%2147483647)%n;let k=0;
    for(;k<400&&b.phase!=="end";k++){for(const x of vivos(b,"p1").concat(vivos(b,"p2"))){const sd=b.sides[x];if(b.phase==="switch"){if(sd.needSwitch){const B=e.benchOf(b,x);e.submit(b,x,{kind:"switch",idx:B[rd(B.length)]});}continue;}if(sd.team[sd.active].fainted)continue;const F=vivos(b,x.startsWith("p1")?"p2":"p1");e.submit(b,x,{kind:"move",idx:rd(x.startsWith("p1")?4:2),target:F[rd(F.length)]});}e.resolve(b);}
    assert.equal(b.phase,"end","luta "+q);}
});
