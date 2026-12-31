"use strict";
/* Golpes que desligam o que está em campo: perigos, barreiras, estágios e status; e os textos do GM que fazem isso */
const test=require("node:test"),assert=require("node:assert/strict"),ENG=require("../scripts/arena-engine-v7.js"),L=require("../scripts/arena-leitor-v8.js"),P=require("../scripts/arena-prova-v8.js");
const G=(name,type="Normal",power=0,category=power?"Physical":"Status",desc="")=>({name,type,category,power,accuracy:100,desc}),nada=G("Splash");
const mon=(name,spe,moves,x={})=>({name,types:["Normal"],level:50,maxHp:3000,moves,...x,stats:{hp:3000,atk:80,def:80,spa:80,spd:80,spe}});
const luta=(m,o={},dbl)=>{const e=ENG.create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.max(1,p/20|0)+"d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});const b=e.newBattle({id:"t",format:6,slots:dbl?2:1,damage:"matrix",p1:{id:"A",name:"A",team:[mon("A",100,[m]),mon("A2",90,[nada])]},p2:{id:"B",name:"B",team:[mon("B",50,[nada],o),mon("B2",40,[nada])]}});
  for(const x of ["p1","p2"]){Object.assign(b.sides[x].hazards,{rocks:true,spikes:2,web:true,tspikes:1});Object.assign(b.sides[x].field,{reflect:4,light:4,veil:4});b.sides[x].lado={salva:4,nevoa:0};}
  return {b,S:x=>e.activeState(b,x),t:()=>{for(const x of dbl?["p1","p1b","p2","p2b"]:["p1","p2"])e.submit(b,x,{kind:"move",idx:0});return e.resolve(b);}};};
const limpo=(b,x)=>{const H=b.sides[x].hazards;return !H.rocks&&!H.spikes&&!H.web&&!H.tspikes;},tela=(b,x)=>["reflect","light","veil"].some(k=>b.sides[x].field[k]>0);
test("Defog: perigos dos dois lados, barreiras, Safeguard e Terrain; a tela recebe a foto na hora",()=>{
  const l=luta(G("Defog","Flying"));l.b.terrain={kind:"grassy",turns:4};const ev=l.t();assert.ok(limpo(l.b,"p1")&&limpo(l.b,"p2"));assert.equal(tela(l.b,"p2"),false);assert.equal(tela(l.b,"p1"),true);assert.equal(l.b.sides.p2.lado.salva,0);assert.equal(l.b.terrain,null);
  const f=ev.find(x=>x.fl);assert.equal(f.fl.p2.reflect,0);assert.equal(f.hz.p1.rocks,false);assert.ok(ev.some(x=>x.k==="terrain"&&x.end));
});
test("Defog passa por Substitute, vale na dupla, e Protect ainda segura",()=>{
  let l=luta(G("Defog","Flying"));l.S("p2").sub=500;l.t();assert.ok(limpo(l.b,"p2"));assert.equal(l.S("p2").stages.length,0);assert.equal(l.S("p2").sub,500);
  l=luta(G("Defog","Flying"),{},1);l.t();assert.ok(limpo(l.b,"p1")&&limpo(l.b,"p2"));
  l=luta(G("Defog","Flying"),{moves:[G("Protect")]});l.t();assert.ok(!limpo(l.b,"p2"));
});
test("Rapid Spin e Mortal Spin soltam o usuário, até batendo em Substitute",()=>{for(const n of ["Rapid Spin","Mortal Spin"])for(const sub of [0,2000]){const l=luta(G(n,"Normal",40,"Physical","Livra o usuário de golpes de prender, remove Leech Seed e sopra para longe os Spikes."));l.S("p1").seeded="p2";l.S("p2").sub=sub;l.t();assert.ok(limpo(l.b,"p1")&&!limpo(l.b,"p2"),n);assert.equal(l.S("p1").seeded,null);assert.equal(l.S("p1").stages.filter(x=>x.stat==="spe").reduce((a,x)=>a+x.n,0),n==="Rapid Spin"?1:0);}});
test("Haze e Clear Smog avisam a tela; Brick Break manda a foto das barreiras",()=>{
  for(const m of [G("Haze","Ice"),G("Clear Smog","Poison",50,"Special")]){const l=luta(m);l.S("p2").stages.push({stat:"atk",n:2});const ev=l.t();assert.equal(l.S("p2").stages.length,0);assert.deepEqual(ev.find(x=>x.k==="stgs"&&x.side==="p2").stg,{});}
  const l=luta(G("Brick Break","Fighting",75));assert.equal(l.t().find(x=>x.fl).fl.p2.light,0);
});
test("Purify, Jungle Healing e Lunar Blessing curam status com a Vida cheia",()=>{
  let l=luta(G("Purify","Poison",0,"Status","Cura o alvo de uma condição de status principal e recupera 50% do HP máximo do usuário."));l.b.sides.p2.team[0].status="par";l.t();assert.equal(l.b.sides.p2.team[0].status,null);
  for(const n of ["Jungle Healing","Lunar Blessing"]){l=luta(G(n));l.b.sides.p1.team[0].status="par";l.t();assert.equal(l.b.sides.p1.team[0].status,null,n);}
  assert.ok(luta(G("Jungle Healing")).t()[0].fail);
});
test("Tidy Up varre Substitutes; perigo travado não some e a frase diz a verdade",()=>{
  let l=luta(G("Tidy Up"));l.S("p2").sub=300;l.t();assert.equal(l.S("p2").sub,0);assert.ok(limpo(l.b,"p1"));
  l=luta(G("Tidy Up"));for(const x of ["p1","p2"])l.b.sides[x].hazards={rocks:true,spikes:0,tspikes:0,web:false,fixo:{rocks:true}};assert.ok(l.t().some(x=>/travados/.test(x.text||"")));assert.equal(l.b.sides.p2.hazards.rocks,true);
});
test("GM: textos que removem coisas do campo são lidos e funcionam",()=>{
  for(const [t,c,w] of [["Remove Reflect, Light Screen e Aurora Veil do alvo.","reflect,light,veil","foe"],["Remove Safeguard e Mist do alvo.","salva,nevoa","foe"],["Destrói o Substitute do alvo.","sub","foe"],["Remove Leech Seed do usuário.","seed","eu"],["Remove Spikes e Stealth Rock do seu lado.","rocks,spikes","eu"],["Encerra o Trick Room.","trick","foe"],["Remove o Tailwind do inimigo.","tailwind","foe"]]){
    const d={name:"Golpe Qx",type:"Dark",category:"Status",power:0,text:t},r=L.ler("golpe",d),e=r.regras[0]?.ef[0];assert.ok(r.frases.every(f=>f.ok==="sim"),t);assert.deepEqual([e.k,e.c.join(),e.w],["desliga",c,w],t);assert.equal(P.testa("golpe",d,{regra:r.regras[0],estrito:1}).ok,true,t);}
  assert.equal(L.ler("golpe",{name:"Golpe Qx",type:"Dark",category:"Status",power:0,text:"Remove os perigos dos dois lados do campo."}).regras[0].ef[0].todos,1);
  assert.ok(!JSON.stringify(L.ler("ability",{name:"Zz",text:"Se o primeiro golpe destruir Substitute, o segundo continua contra o alvo original."}).regras).includes("desliga"));
});
