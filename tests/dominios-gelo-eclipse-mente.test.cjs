const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js");
const mv=(name,type,category,power,desc="",accuracy=null)=>({name,type,category,power,accuracy,alwaysHits:accuracy==null,desc});
const nada=mv("Splash","Normal","Status",0,"Nada."),tack=mv("Tackle","Normal","Physical",40,"",100);
const mon=(name,types,moves=[nada],ability="",stats={})=>({name,types,ability,abilityText:"",level:50,stats:{hp:400,atk:80,def:80,spa:80,spd:80,spe:80,...stats},maxHp:stats.hp||400,moves});
const mk=(a,b,rand)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"2d6",typeMultiplier:()=>1,normalizeType:x=>x,rand});return {e,bt:e.newBattle({id:"t",format:6,p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b}})};};
const M=i=>({kind:"move",idx:i||0}),S=i=>({kind:"switch",idx:i}),go=(o,a,b)=>{o.e.submit(o.bt,"p1",a);o.e.submit(o.bt,"p2",b);return o.e.resolve(o.bt);};
test("os três dão +30% de Power no próprio tipo",()=>{for(const [n,t] of [["Endless Winter","Ice"],["Total Eclipse","Dark"],["Sovereign Mind","Psychic"]]){const D=R.parseAbility(n,"").domain;assert.equal(D.type,t);assert.equal(D.powerPct,30);}});
test("Gelo Eterno: Granizo sem fim, defesas ×1,5, Freeze com teto de 40% e 1 rodada a mais",()=>{
  let r=.5;const beam=mv("Ice Beam","Ice","Special",90,"60% de chance de congelar o alvo (Freeze).",100),sun=mv("Sunny Day","Fire","Status",0,"Invoca sol forte por 5 turnos.");
  const o=mk([mon("Rei",["Ice"],[nada,beam],"Endless Winter",{spe:200}),mon("R",["Ice"])],[mon("X",["Normal"],[sun,nada])],()=>r),x=o.bt.sides.p2.team[0];
  assert.equal(o.e.effStat(o.bt,"p1","def"),120);assert.equal(o.e.effStat(o.bt,"p1","spd"),120);assert.equal(o.e.effStat(o.bt,"p2","def"),80);
  for(let i=0;i<8;i++)go(o,M(),M(0));assert.equal(o.bt.weather?.kind,"hail");assert.ok(x.hp<400);
  r=.45;go(o,M(1),M(1));assert.equal(x.status,null,"60% cai para o teto de 40%");r=.35;go(o,M(1),M(1));assert.equal(x.status,"frz");
  r=.99;let ev=go(o,M(),M(1));assert.ok(x.frzHold===0);assert.equal(x.status,null,"na rodada a mais já paga, descongela");
  o.bt.sides.p2.team[0].status=null;r=.15;x.frzHold=0;const b=mk([mon("Rei",["Ice"],[beam],"Endless Winter",{spe:1})],[mon("X",["Normal"],[nada],"",{spe:200})],()=>.15);go(b,M(),M());const y=b.bt.sides.p2.team[0];assert.equal(y.status,"frz");assert.equal(y.frzHold,1);
  ev=go(o,S(1),M(1));assert.equal(o.bt.weather,null,"o Granizo acaba com o Domínio");
});
test("Eclipse: −15 de Precisão que não sai, e quem erra leva crítico do próximo golpe Dark",()=>{
  let r=.8;const bite=mv("Crunch","Dark","Physical",60,"",100);const o=mk([mon("Lua",["Dark"],[nada,bite,tack],"Total Eclipse",{spe:1})],[mon("X",["Normal"],[tack,nada],"",{spe:200})],()=>r);
  let ev=go(o,M(),M(0));assert.equal(ev.find(x=>x.k==="move"&&x.side==="p2").acc,75);assert.ok(ev.some(x=>x.k==="move"&&x.side==="p2"&&x.miss));assert.equal(o.e.view(o.bt,"p2").eclipse,true);
  r=.5;ev=go(o,M(2),M(1));assert.ok(!ev.find(x=>x.k==="hit").crit,"golpe Normal não usa");
  ev=go(o,M(1),M(1));assert.ok(ev.find(x=>x.k==="hit").crit);ev=go(o,M(1),M(1));assert.ok(!ev.find(x=>x.k==="hit").crit,"vale uma vez");
});
test("Mente: Sp.Atk e Sp.Def ×1,5, barreiras duram o dobro e inimigo confuso sempre se fere",()=>{
  let r=.9;const ref=mv("Reflect","Psychic","Status",0,"Reduz o dano físico por 5 turnos."),o=mk([mon("Mente",["Psychic"],[ref,nada],"Sovereign Mind",{spe:200})],[mon("X",["Normal"],[tack])],()=>r);
  assert.equal(o.e.effStat(o.bt,"p1","spa"),120);assert.equal(o.e.effStat(o.bt,"p1","spd"),120);assert.equal(o.e.effStat(o.bt,"p1","def"),80);
  go(o,M(0),M());let n=1;while(o.bt.sides.p1.field.reflect>0&&n<30){go(o,M(1),M());n++;}assert.ok(n===9||n===10,"durou "+n);
  const x=o.e.activeState(o.bt,"p2");x.cnf=3;const ev=go(o,M(1),M());assert.ok(ev.some(q=>q.k==="cant"&&q.reason==="cnf"));
});
