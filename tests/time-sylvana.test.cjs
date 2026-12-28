const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js"),D=require("../scripts/fakemon-lideres-v8.js");
const of=n=>Object.values(D).flatMap(f=>f.um).find(m=>m.name===n);
const mv=(name,type="Normal",category="Status",power=0,x={})=>({name,type,category,power,accuracy:null,alwaysHits:true,description:"",...x});
const nada=mv("Splash"),tapa=mv("Tackle","Normal","Physical",40),swift=mv("Swift","Normal","Special",60),brasa=mv("Ember","Fire","Special",40),baton=mv("Baton Pass"),dig=mv("Dig","Ground","Physical",80),fada=mv("Moonblast","Fairy","Special",90),folha=mv("Magical Leaf","Grass","Special",60),onda=mv("Thunder Wave","Electric","Status",0,{description:"Causa Paralyze no alvo."});
const mon=(name,types,moves=[nada],ability="",x={})=>({name,types,ability,abilityText:Object.values(D).find(f=>f.ability===ability)?.abilityText||"",level:50,maxHp:960,moves,stats:{hp:960,atk:80,def:80,spa:80,spd:80,spe:80},...x});
const mk=(a,b,rand=()=>.5,x={})=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>p?Math.ceil(p/20)+"d6":"—",typeMultiplier:(t,L)=>L.reduce((x,d)=>x*({Fire:{Grass:2}}[t]?.[d]??1),1),normalizeType:x=>x,rand});return {e,bt:e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b},...x})};};
const M=(idx,t)=>({kind:"move",idx,...(t?{target:t}:{})}),go=(o,a,b)=>{o.e.submit(o.bt,"p1",a);o.e.submit(o.bt,"p2",b);return o.e.resolve(o.bt);},hits=(ev,s="p2")=>ev.filter(x=>x.k==="hit"&&x.side===s),st=(o,s)=>o.e.view(o.bt,s).stg,A=(o,s)=>o.e.activeState(o.bt,s);
test("fakemons da Sylvana: dados completos, artes no lugar, e os golpes próprios são os do motor",()=>{const fs=require("fs"),X=fs.readFileSync("scripts/arena-efeitos-v8.js","utf8");assert.ok(Object.keys(D).length>=5);for(const f of Object.values(D)){assert.ok(/^https:/.test(f.img)||fs.existsSync(f.img));assert.equal(Object.keys(f.base).length,6);for(const l of [f.um,f.imp])assert.ok(l.length>=4&&l.every(m=>typeof m==="string"||/^(Muddy Pulse|Hydro Pulse|Ancient Beam)$/.test(m.name)||m.desc&&X.includes(`"${m.name.toLowerCase()}"`)||X.includes(m.name.toLowerCase()+":")||X.includes(`"${m.name.toLowerCase().replace(":","")}"`)));}});
test("Current Bloom + Biorelay + Baton Pass: estágios passam e quem entra se cura em 2/16",()=>{
  const o=mk([mon("C",["Grass"],[of("Biorelay"),baton],"Current Bloom"),mon("Y",["Normal"])],[mon("X",["Normal"])]);assert.equal(st(o,"p1").spe,1);
  A(o,"p1").hp=500;o.bt.sides.p1.team[1].hp=400;go(o,M(0),M(0));assert.equal(st(o,"p1").atk,1);assert.equal(st(o,"p1").spd,2);assert.equal(st(o,"p1").spe,2);assert.equal(A(o,"p1").hp,620);
  go(o,M(1),M(0));if(o.bt.phase==="switch")go(o,{kind:"switch",idx:1},null);assert.equal(o.bt.sides.p1.active,1);assert.equal(st(o,"p1").atk,1);assert.equal(o.bt.sides.p1.team[1].hp,520);
});
test("Subterranean Instinct: sai do Dig, derruba a Speed, limpa o campo e fica protegido por uma rodada; Tectonic Ruin sobe",()=>{
  const cr=of("Tectonic Ruin"),o=mk([mon("Mg",["Grass"],[dig,cr,nada],"Subterranean Instinct",{stats:{hp:960,atk:80,def:80,spa:80,spd:80,spe:200}})],[mon("X",["Normal"],[nada,swift])]);
  const fraco=hits(go(o,M(2),M(1)),"p1")[0].dice;go(o,M(0),M(0));o.bt.weather={kind:"rain",turns:5};go(o,M(0),M(0));assert.equal(st(o,"p2").spe,-1);assert.equal(o.bt.weather,null);
  o.bt.terrain={kind:"misty",turns:5};const ev=go(o,M(1),M(1)),q=hits(ev)[0];assert.ok(hits(ev,"p1")[0].dice<fraco);assert.equal(o.bt.terrain,null);assert.equal(st(o,"p1").spe,-1);assert.equal(st(o,"p2").spe,-2);
  const n=hits(go(o,M(1),M(0)))[0];assert.ok(q.dice>n.dice);
});
test("Thorn Recoil: contato devolve com teto, Fire prepara o próximo físico, imune a Burn",()=>{
  const o=mk([mon("K",["Grass"],[nada,tapa],"Thorn Recoil")],[mon("X",["Normal"],[tapa,swift,brasa,nada])]);let ev=go(o,M(0),M(0));const n=hits(ev,"p1")[0].amount;const p=960-A(o,"p2").hp;assert.ok(p>=Math.floor(n/2)+1&&p<=Math.min(240,Math.floor(n/2)+6),`${n} ${p}`);assert.equal(st(o,"p1").spe,1);
  const hp=A(o,"p2").hp;go(o,M(0),M(1));assert.equal(A(o,"p2").hp,hp);assert.equal(st(o,"p1").spe,1,"não acumula");
  const a=hits(go(o,M(1),M(3)))[0].dice;go(o,M(0),M(2));const b=hits(go(o,M(1),M(3)))[0].dice;assert.equal(b,a+1);assert.equal(hits(go(o,M(1),M(3)))[0].dice,a);
  assert.equal(o.e.canStatus?.(o.bt,"p1","brn")||"ability","ability");
});
test("High Noon Burst: de 2 a 6, alterna Grass e Fire, e +1 depois de contato",()=>{
  const g=of("High Noon Burst"),um=r=>{const o=mk([mon("K",["Steel"],[nada,{...g,accuracy:null,alwaysHits:true}])],[mon("X",["Grass"],[nada,tapa],"",{stats:{hp:960,atk:10,def:200,spa:80,spd:80,spe:20}})],()=>r);return o;};
  let h=hits(go(um(.99),M(1),M(0)));assert.equal(h.length,6);assert.deepEqual(h.slice(0,2).map(x=>x.mult),[1,2]);
  const o=um(.99);go(o,M(0),M(1));assert.equal(hits(go(o,M(1),M(0))).length,7);assert.equal(hits(go(um(.3),M(1),M(0))).length,3);
});
test("Rooted Harmony: barra o status e ganha um estágio",()=>{const o=mk([mon("T",["Rock"],[nada],"Rooted Harmony")],[mon("X",["Normal"],[onda])]);go(o,M(0),M(0));assert.ok(!A(o,"p1").status);const s=st(o,"p1");assert.equal((s.def||0)+(s.spd||0)+(s.atk||0),1);});
test("Mossy Barrier: +1/+1 e cura 1/16 por 3 rodadas",()=>{const o=mk([mon("T",["Rock"],[of("Mossy Barrier"),nada])],[mon("X",["Normal"])]);A(o,"p1").hp=100;go(o,M(0),M(0));assert.equal(st(o,"p1").def,1);assert.equal(st(o,"p1").spd,1);for(let i=0;i<4;i++)go(o,M(1),M(0));assert.equal(A(o,"p1").hp,280);});
test("Magical Terrain e Royal Decree: +1 dado Fairy, e o Decree só manda com o Domínio da Selva",()=>{
  const base=(ab)=>mk([mon("Ts",["Grass","Fairy"],[of("Royal Decree"),of("Magical Terrain"),fada,nada],ab),mon("B",["Normal"])],[mon("X",["Normal"])]);
  let o=base("");const a=hits(go(o,M(2),M(0)))[0].dice;go(o,M(1),M(0));assert.equal(o.bt.terrain.kind,"misty");assert.equal(hits(go(o,M(2),M(0)))[0].dice,a+1);go(o,M(0),M(0));assert.equal(st(o,"p2").spe||0,0);
  o=base("Verdant Prison");go(o,M(3),M(0));A(o,"p1").hp=300;o.bt.sides.p1.team[1].hp=300;go(o,M(0),M(0));assert.equal(st(o,"p2").spe,-1);assert.ok(o.bt.sides.p1.team[1].hp>=360);assert.equal(hits(go(o,M(2),M(0)))[0].dice,a+1);assert.equal(hits(go(o,M(2),M(0)))[0].dice,a);
});
