const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js");
const mv=(name,type="Normal",category="Status",power=0,desc="")=>({name,type,category,power,accuracy:null,alwaysHits:true,desc});
const nada=mv("Splash"),pedra=mv("Rock Slide","Rock","Physical",75);
const mon=(name,types,moves=[nada],x={})=>({name,types,ability:"",abilityText:"",level:50,maxHp:400,moves,...x,stats:{hp:400,atk:80,def:80,spa:80,spd:80,spe:80,...x.stats}});
const mk=(a,b,slots)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>p?Math.max(1,Math.round(p/10))+"d6":"—",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});return {e,bt:e.newBattle({id:"t",format:6,slots,p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b}})};};
const M=(idx,target)=>({kind:"move",idx,target}),S=idx=>({kind:"switch",idx});
const go=(o,...x)=>{["p1","p1b","p2","p2b"].filter(p=>o.bt.sides[p]).forEach((p,i)=>assert.ok(o.e.submit(o.bt,p,x[i])!==null));return o.e.resolve(o.bt);};
test("golpes de cura: 100% = 1 uso, 50% = 3, menos = 5, roubo de vida livre",()=>{
  const u=(n,c="Status",p=0)=>R.curaUsos(mv(n,"Normal",c,p,""));
  for(const [n,q] of [["Rest",1],["Recover",3],["Roost",3],["Synthesis",3],["Wish",3],["Life Dew",5],["Splash",0],["Leech Seed",0]])assert.equal(u(n),q,n);
  assert.equal(u("Drain Punch","Physical",75),0);
  const o=mk([mon("A",["Normal"],[mv("Recover"),nada])],[mon("B",["Normal"])]),T=o.bt.sides.p1.team[0];
  go(o,M(0),M(0));assert.equal(o.e.view(o.bt,"p1").curas[0],3,"com a Vida cheia não gasta");
  for(let i=2;i>=0;i--){T.hp=50;go(o,M(0),M(0));assert.equal(T.hp,250);assert.equal(o.e.view(o.bt,"p1").curas[0],i);}
  T.hp=50;assert.equal(o.e.submit(o.bt,"p1",M(0)),false);
});
test("Toxic Spikes: Poison absorve até de Heavy-Duty Boots, e a tela recebe a foto na hora",()=>{
  for(const item of [null,{name:"Heavy-Duty Boots",battle:{boots:true}}])for(const slots of [1,2]){
    const o=mk([mon("A",["Normal"],[mv("Toxic Spikes"),nada]),mon("A2",["Normal"],[nada,nada])],[mon("B",["Normal"]),mon("B2",["Normal"]),mon("V",["Poison"],[nada],{item})],slots);
    go(o,...(slots===2?[M(0),M(0),M(0),M(0)]:[M(0),M(0)]));assert.equal(o.bt.sides.p2.hazards.tspikes,1);
    const ev=go(o,...(slots===2?[M(1),M(0),S(2),M(0)]:[M(1),S(2)])),h=ev.find(x=>x.k==="hazard"&&x.cleared);
    assert.equal(o.bt.sides.p2.hazards.tspikes,0);assert.equal(h.hz.p2.tspikes,0);}
});
test("dupla: Follow Me puxa, Helping Hand reforça e Wide Guard barra golpe em área",()=>{
  const time=(a,b)=>[mon("A",["Normal"],a),mon("B",["Normal"],b)];
  let o=mk(time([mv("Tackle","Normal","Physical",40)],[nada]),time([mv("Follow Me")],[nada]),2),ev;ev=go(o,M(0,"p2b"),M(0),M(0),M(0));
  assert.ok(ev.some(x=>x.k==="hit"&&x.side==="p2"));assert.ok(!ev.some(x=>x.k==="hit"&&x.side==="p2b"));
  const golpe=mv("Tackle","Normal","Physical",40);
  const dano=h=>{const q=mk(time([golpe],[h]),time([nada],[nada]),2);return go(q,M(0,"p2"),M(0),M(0),M(0)).find(x=>x.k==="hit").amount;};
  assert.ok(dano(mv("Helping Hand"))>dano(nada));
  o=mk(time([pedra],[nada]),time([mv("Wide Guard")],[nada]),2);ev=go(o,M(0),M(0),M(0),M(0));assert.ok(!ev.some(x=>x.k==="hit"));
});
