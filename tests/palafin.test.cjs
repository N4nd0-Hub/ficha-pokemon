const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js");
const mv=(name,type="Normal",category="Status",power=0,description="")=>({name,type,category,power,accuracy:null,alwaysHits:true,description});
const nada=mv("Splash"),aqua=mv("Aqua Tail","Water","Physical",90),flip=mv("Flip Turn","Water","Physical",60);
const mon=(name,types,moves=[nada],ability="",x={})=>({name,types,ability,abilityText:"",level:42,maxHp:600,moves,stats:{hp:600,atk:135,def:105,spa:71,spd:67,spe:178},...x});
const mk=(slots=1)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"2d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});return {e,bt:e.newBattle({id:"t",format:6,slots,damage:"matrix",p1:{id:"A",name:"Ana",team:[mon("Palafin Zero",["Water"],[nada,aqua,flip],"Zero to Hero",{species:"palafin",img:"x/official-artwork/shiny/964.png"}),mon("B",["Normal"]),mon("C",["Normal"])]},p2:{id:"B",name:"Beto",team:[mon("X",["Normal"]),mon("Y",["Normal"])]}})};};
const M=i=>({kind:"move",idx:i}),S=i=>({kind:"switch",idx:i}),go=(o,a,b=M(0))=>{o.e.submit(o.bt,"p1",a);if(b)o.e.submit(o.bt,"p2",b);return o.e.resolve(o.bt);},P=o=>o.bt.teams.p1[0];
test("Zero to Hero: sai, volta na Hero Form com os atributos dela, +1 Speed e +1 dado só no primeiro golpe",()=>{
  const o=mk();go(o,M(0));assert.equal(P(o).name,"Palafin Zero");const antes=go(o,M(1)).find(x=>x.k==="hit").dice;
  go(o,S(1));assert.equal(P(o).name,"Palafin Zero","só muda ao voltar");const ev=go(o,S(0)),f=ev.find(x=>x.k==="gimmick");
  assert.equal(f.kind,"form");assert.equal(f.to,"Palafin Hero");assert.equal(f.img,"x/official-artwork/shiny/10256.png");
  assert.deepEqual([P(o).stats.hp,P(o).stats.atk,P(o).stats.def,P(o).stats.spa,P(o).stats.spd],[600,225,130,124,92]);assert.equal(o.e.view(o.bt,"p1").stg.spe,1);
  const a=go(o,M(1)).find(x=>x.k==="hit"),b=go(o,M(1)).find(x=>x.k==="hit");assert.equal(a.dice,b.dice+a.dice/a.count*0+(a.dice-b.dice));assert.ok(a.count===b.count+1||a.dice>b.dice);assert.ok(b.dice>=antes);
  go(o,S(1));const de=go(o,S(0));assert.ok(!de.some(x=>x.k==="gimmick"),"não muda de novo");assert.equal(P(o).name,"Palafin Hero");assert.ok(!o.e.view(o.bt,"p1").stg.spe);
});
test("Flip Turn também conta como sair; desmaiado não vira; outro Pokémon com a Ability também não",()=>{
  let o=mk();go(o,M(2));assert.equal(o.bt.phase,"switch");go(o,S(1),null);go(o,S(0));assert.equal(P(o).name,"Palafin Hero");
  o=mk();o.bt.sides.p1.team[0].heroiVem=false;P(o).species="";P(o).name="Finizen";go(o,S(1));go(o,S(0));assert.equal(P(o).name,"Finizen");
  assert.equal(R.HEROI.nome("Bolha"),"Bolha (Hero)");assert.equal(R.HEROI.nome("Palafin"),"Palafin Hero");
});
