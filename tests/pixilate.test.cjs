const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js");
const TXT="Moves Normal usados pelo usuário se tornam Fairy e recebem +30% de Power antes da conversão em dados. O primeiro alvo atingido por um desses Moves a cada turno perde 1 estágio de Sp.Atk por 3 rodadas.";
const mv=(name,type,category,power,desc="")=>({name,type,category,power,accuracy:null,alwaysHits:true,desc});
const mon=(name,types,moves,ability="")=>({name,types,ability,abilityText:ability?TXT:"",level:50,stats:{hp:900,atk:80,def:80,spa:80,spd:80,spe:80},maxHp:900,moves});
const pw=[];const mk=(m,ab="Pixilate",foe=["Dragon"],f=6)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>{pw.push(p);return "2d6";},typeMultiplier:(t,D)=>D.reduce((x,d)=>x*(t==="Fairy"&&d==="Dragon"?2:t==="Normal"&&d==="Ghost"?0:1),1),normalizeType:x=>x,rand:()=>.5});return {e,bt:e.newBattle({id:"t",format:f,damage:"matrix",p1:{id:"A",name:"Ana",team:[mon("S",["Fairy"],m,ab)]},p2:{id:"B",name:"Beto",team:[mon("X",foe,[mv("Splash","Normal","Status",0,"Nada.")])]}})};};
const M=i=>({kind:"move",idx:i}),go=(o,i=0)=>{o.e.submit(o.bt,"p1",M(i));o.e.submit(o.bt,"p2",M(0));return o.e.resolve(o.bt);};
const beam=mv("Hyper Beam","Normal","Special",150);
test("Pixilate converte o golpe Normal em Fairy, com STAB, e avisa a animação",()=>{
  const ev=go(mk([beam])),m=ev.find(x=>x.k==="move"&&x.side==="p1"),h=ev.find(x=>x.k==="hit"&&x.side==="p2");
  assert.equal(m.type,"Fairy");assert.equal(m.conv,"pixilate");assert.equal(h.mult,2);assert.ok(h.stab);
  assert.ok(ev.find(x=>x.k==="hit"&&x.side==="p2").amount>0);assert.ok(go(mk([beam],"Pixilate",["Ghost"])).find(x=>x.k==="hit"&&x.side==="p2").amount>0,"acerta Ghost, porque não é mais Normal");
});
test("o 1º alvo do turno perde 1 estágio de Sp. Atk; sem a Ability nada muda",()=>{
  const o=mk([mv("Swift","Normal","Special",60)]);go(o);assert.equal(o.e.stageTotal(o.bt.sides.p2.team[0],"spa"),-1);go(o);assert.equal(o.e.stageTotal(o.bt.sides.p2.team[0],"spa"),-2);
  const n=mk([beam],"");const ev=go(n);assert.equal(ev.find(x=>x.k==="move").type,"Normal");assert.equal(n.e.stageTotal(n.bt.sides.p2.team[0],"spa"),0);
});
test("golpes de outro tipo, Z-Moves e os que escolhem o próprio tipo não são convertidos; +30% de Power",()=>{
  const A=R.parseAbility("Pixilate",TXT);assert.equal(R.convertMove(mv("Moonblast","Fairy","Special",95),A).conv,undefined);assert.equal(R.convertMove(mv("Tera Blast","Normal","Special",80),A).conv,undefined);assert.equal(R.convertMove({...beam,zBase:"x"},A).conv,undefined);
  const c=R.convertMove(beam,A);assert.equal(c.type,"Fairy");assert.equal(c.convPct,30);assert.equal(beam.type,"Normal");
});

test("STAB de Fairy e +30% entram na conta do dano",()=>{
  // Power 40 usa 2 dados; com +30% vira 52, que usa 3; o STAB soma mais 1
  const q=mv("Quick Attack","Normal","Physical",40);
  const h=(ab,tp)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"2d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});return go({e,bt:e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:[mon("S",tp,[q],ab)]},p2:{id:"B",name:"Beto",team:[mon("X",["Steel"],[mv("Splash","Normal","Status",0,"Nada.")])]}})}).find(x=>x.k==="hit"&&x.side==="p2");};
  const com=h("Pixilate",["Fairy"]),semStab=h("Pixilate",["Water"]),sem=h("",["Fairy"]);
  assert.ok(com.stab);assert.ok(!semStab.stab);assert.ok(!sem.stab);
  assert.equal(sem.dice,2);assert.equal(semStab.dice,3);assert.equal(com.dice,4);
});
