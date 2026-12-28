const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js"),D=require("../scripts/fakemon-lideres-v8.js");
const of=n=>Object.values(D).flatMap(f=>f.um).find(m=>m.name===n);
const mv=(name,type="Normal",category="Status",power=0,x={})=>({name,type,category,power,accuracy:null,alwaysHits:true,description:"",...x});
const nada=mv("Splash"),tapa=mv("Tackle","Normal","Physical",40),swift=mv("Swift","Normal","Special",60),brasa=mv("Ember","Fire","Special",40),baton=mv("Baton Pass"),dig=mv("Dig","Ground","Physical",80),fada=mv("Moonblast","Fairy","Special",90),folha=mv("Magical Leaf","Grass","Special",60),onda=mv("Thunder Wave","Electric","Status",0,{description:"Causa Paralyze no alvo."});
const mon=(name,types,moves=[nada],ability="",x={})=>({name,types,ability,abilityText:Object.values(D).find(f=>f.ability===ability)?.abilityText||"",level:50,maxHp:960,moves,stats:{hp:960,atk:80,def:80,spa:80,spd:80,spe:80},...x});
const mk=(a,b,rand=()=>.5,x={})=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>p?Math.ceil(p/20)+"d6":"—",typeMultiplier:(t,L)=>L.reduce((x,d)=>x*({Fire:{Grass:2}}[t]?.[d]??1),1),normalizeType:x=>x,rand});return {e,bt:e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b},...x})};};
const M=(idx,t)=>({kind:"move",idx,...(t?{target:t}:{})}),go=(o,a,b)=>{o.e.submit(o.bt,"p1",a);o.e.submit(o.bt,"p2",b);return o.e.resolve(o.bt);},hits=(ev,s="p2")=>ev.filter(x=>x.k==="hit"&&x.side===s),st=(o,s)=>o.e.view(o.bt,s).stg,A=(o,s)=>o.e.activeState(o.bt,s);

const fx=n=>R.parseMove(of(n)),lento={stats:{hp:960,atk:80,def:80,spa:80,spd:80,spe:10}};
test("golpes lidos do texto: só o efeito que está escrito",()=>{
  assert.deepEqual(fx("Muddy Pulse").stages.map(x=>[x.who,x.stat,x.n]),[["foe","acc",-1]]);assert.deepEqual(fx("Ancient Beam").stages.map(x=>[x.who,x.stat,x.n]),[["foe","spd",-1]]);
  assert.deepEqual(fx("Hydro Pulse").status.map(x=>x.st),["cnf"]);const s=fx("Steam Eruption");assert.deepEqual(s.status.map(x=>x.st),["brn"]);assert.equal(s.weather,null);assert.equal(s.stages.length,0);assert.equal(fx("Aqua Shuriken: Final Form").priority,1);
});
test("Skycurrent Flow: Water e Flying multiplicam as duas eficácias, STAB dos dois, e Rain ou Tailwind reforçam",()=>{
  const agua=mv("Water Pulse","Water","Special",60),vento=mv("Tailwind","Flying"),t=ab=>mk([mon("S",["Water","Flying"],[agua,vento,nada],ab)],[mon("X",["Normal"])]);
  const a=hits(go(t(""),M(0),M(0)))[0].dice,o=t("Skycurrent Flow"),ev=go(o,M(0),M(0));assert.equal(hits(ev)[0].dice,a+1);assert.equal(ev.find(x=>x.k==="move").type2,"Flying");
  const v=o.e.effStat(o.bt,"p1","spe");o.bt.weather={kind:"rain",turns:5};assert.ok(Math.abs(o.e.effStat(o.bt,"p1","spe")-v*1.2)<=1);assert.ok(hits(go(o,M(0),M(0)))[0].dice>=a+2);
  assert.equal(R.tipo2({name:"Gust",type:"Flying",category:"Special"},"Skycurrent Flow"),"Water");assert.equal(R.tipo2({name:"Gust",type:"Flying",category:"Special"},""),"");
});
test("Steam Veil: físico sobe Sp. Atk até +3, clima em dobro, cura e −10 de Precisão",()=>{
  const chuva=mv("Rain Dance","Water"),o=mk([mon("V",["Fire","Water"],[nada,chuva],"Steam Veil")],[mon("X",["Normal"],[{...tapa,accuracy:90,alwaysHits:false},swift])]);
  let ev=go(o,M(0),M(0));assert.equal(ev.find(x=>x.k==="move"&&x.move==="Tackle").acc,80);assert.equal(st(o,"p1").spa,1);go(o,M(0),M(1));assert.equal(st(o,"p1").spa,1);for(let i=0;i<4;i++)go(o,M(0),M(0));assert.equal(st(o,"p1").spa,3);
  A(o,"p1").hp=300;go(o,M(1),M(1));assert.equal(o.bt.weather.turns,9);
});
test("Laperion: Echo Resonance conta aliados Water (até +2), Tectonic Shell e Calm Current tiram dados",()=>{
  const e=of("Echo Resonance"),t=n=>hits(go(mk([mon("L",["Ground"],[e]),...Array.from({length:n},(_,i)=>mon("W"+i,["Water"]))],[mon("X",["Normal"])]),M(0),M(0)))[0].dice,z=t(0);assert.equal(t(1),z+1);assert.equal(t(4),z+2);
  const o=mk([mon("L",["Ground"],[of("Tectonic Shell"),nada],"",{stats:{hp:960,atk:80,def:80,spa:80,spd:80,spe:200}})],[mon("X",["Normal"],[mv("Strength","Normal","Physical",80)])]);const d=()=>hits(go(o,M(1),M(0)),"p1")[0].dice;const n=d();assert.equal(hits(go(o,M(0),M(0)),"p1")[0].dice,n-2);assert.equal(d(),n-2);assert.equal(d(),n);
});
test("Mega Greninja: muda de tipo e volta, bônus de agir primeiro, Modo Shinobi fura Protect e a shuriken é só da Mega",()=>{
  const ff={...of("Aqua Shuriken: Final Form"),accuracy:null,alwaysHits:true},prot=mv("Protect"),g=ab=>mon("G",["Water","Dark"],[ff,mv("Ice Beam","Ice","Special",90),nada],ab,{stats:{hp:960,atk:80,def:80,spa:120,spd:80,spe:200}});
  let o=mk([g("Protean")],[mon("X",["Normal"],[nada],"",lento)]);assert.equal(hits(go(o,M(0),M(0))).length,0);
  o=mk([g("Perfect Forme")],[mon("X",["Normal"],[nada,prot],"",lento),mon("Y",["Normal"],[nada,prot],"",lento)]);const ev=go(o,M(1),M(0));assert.ok(hits(ev)[0].stab);assert.deepEqual(o.e.activeMon(o.bt,"p1").types,["Water","Dark"]);
  let r=go(o,M(0),M(1));assert.equal(hits(r).length,0,"sem Shinobi, Protect segura");go(o,M(2),M(0));A(o,"p2").hp=1;go(o,M(0),M(0));assert.equal(st(o,"p1").spa,1);assert.equal(st(o,"p1").spe,1);assert.equal(st(o,"p1").spd,-1);
  o.e.submit(o.bt,"p2",{kind:"switch",idx:1});o.e.resolve(o.bt);r=go(o,M(0),M(1));assert.equal(hits(r).length,1,"Shinobi fura Protect");
});
test("Mega no meio da luta: o Greninja do Líder vira Mega e usa a forma própria",()=>{
  const G=D.greninja,f=G.mega,mega={name:f.name,types:f.types,stats:{...G.ficha,spa:165},maxHp:91,ability:f.ability,abilityText:f.abilityText,img:""},o=mk([mon("Greninja",G.types,[{...of("Aqua Shuriken: Final Form"),accuracy:null,alwaysHits:true}],"Protean",{gimmick:{megaForms:[mega]}})],[mon("X",["Normal"],[nada],"",lento)]);
  const ev=go(o,{...M(0),gimmick:"mega",form:0},M(0));assert.equal(o.e.activeMon(o.bt,"p1").name,"Mega Greninja");assert.equal(hits(ev).length,1);
});
