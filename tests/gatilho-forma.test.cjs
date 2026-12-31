"use strict";
/* Gatilhos de forma do Pokédex GM: a frase nas regras da forma muda o Pokémon na luta */
const test=require("node:test"),assert=require("node:assert/strict"),{create}=require("../scripts/arena-engine-v7.js"),L=require("../scripts/arena-leitor-v8.js"),{FORMA}=require("../scripts/montador-v8.js"),F=require("../scripts/fakemon-solto-v8.js");
const mv=(name,power=0,category="Physical",type="Normal")=>({name,type,category:power?category:"Status",power,accuracy:null,alwaysHits:true}),nada=mv("Splash");
const mon=(name,spe,moves,x={})=>({name,types:["Normal"],level:50,stats:{hp:300,atk:100,def:80,spa:80,spd:80,spe},maxHp:300,moves,...x});
const forma=(regras,x={})=>({name:"Fera",types:["Dark"],img:"fera.png",st:{atk:50},ability:"Rage Aura",abilityText:"Ao entrar em campo, ganha +1 estágio de Attack.",regras,...x});
function luta(regras,mov=[nada],rival=[nada],o={}){const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.max(1,p/20|0)+"d6",typeMultiplier:()=>1,normalizeType:t=>t,rand:o.rand||(()=>.5)});
  const b=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"A",team:[mon("Calmo",60,mov,{ability:"Run Away",formas:[].concat(regras).map(r=>typeof r==="string"?forma(r):r),...o.x}),mon("Banco",50,[nada])]},p2:{id:"B",name:"B",team:[mon("Rival",o.spe||40,rival)]}});
  const l={b,e,m:()=>b.teams.p1[0],a:()=>b.sides.p1.team[0],ev:[],t(i=0,j=0){const A=x=>typeof x==="object"?x:{kind:"move",idx:x};e.submit(b,"p1",A(i));e.submit(b,"p2",A(j));return l.ev=e.resolve(b);}};return l;}
const troca=idx=>({kind:"switch",idx}),nomes=l=>l.ev.filter(x=>x.k==="gimmick").map(x=>x.to);
test("toda frase do montador de formas é entendida, e texto comum continua sendo texto",()=>{
  for(const q of FORMA.L)for(const modo of q.enq?["vira"]:["vira","volta","alterna"])for(const ch of q.enq?[0]:[0,30]){const t=FORMA.frase({q:q.v,modo,x:q.campo==="golpe"?"King's Shield":q.campo==="item"?"Red Orb":"",ch,lim:ch?"1 vez por batalha":""}),R=L.lerForma(t);assert.equal(R.regras.length,1,t);assert.equal(R.frases[0].modo,modo,t);assert.equal(R.regras[0].q==="estado",!!q.enq,t);if(ch){assert.equal(R.regras[0].ch,30,t);assert.equal(R.regras[0].lim,"batalha",t);}}
  assert.equal(L.lerForma(FORMA.FICA).fica,true);
  for(const t of ["Forma por gatilho: aparece quando a Protosynthesis ativa e some quando ela apaga. Mesmos status e tipos da forma normal.","Mega Evolução de Toxicle. Recebe +100 BST em relação a Toxicle.",""])assert.equal(L.lerForma(t).regras.length,0,t);
  assert.deepEqual(L.lerForma("Necessário todo o time ser derrotado.").regras[0].se,{ultimo:1});
});
test("HP na metade: nome, tipo, arte, atributos e Ability da forma, que também entra em campo; sair desfaz",()=>{
  const l=luta("Quando o HP cai para metade ou menos, vira esta forma.",[nada],[mv("Tackle",40)]);l.t();assert.equal(l.m().name,"Calmo");l.a().hp=160;l.a().hp=151;l.t();
  assert.deepEqual([l.m().name,l.m().types[0],l.m().img,l.m().stats.atk,l.m().ability],["Fera","Dark","fera.png",150,"Rage Aura"]);assert.equal(l.e.stageTotal(l.a(),"atk"),1);assert.equal(nomes(l).length,1);l.t();assert.equal(nomes(l).length,0);
  l.t(troca(1));assert.deepEqual([l.m().name,l.m().types[0],l.m().stats.atk,l.m().ability],["Calmo","Normal",100,"Run Away"]);
});
test("enquanto durar: entra e sai junto com a condição, e duas condições se somam",()=>{
  const l=luta("Durante Sunny Day, fica nesta forma. Enquanto estiver com metade do HP ou menos, fica nesta forma.",[nada,mv("Sunny Day")],[nada,mv("Rain Dance")]);l.t(1,0);assert.equal(l.m().name,"Fera");l.a().hp=100;l.t(0,1);assert.equal(l.m().name,"Fera");l.a().hp=300;l.t();assert.equal(l.m().name,"Calmo");assert.equal(l.m().ability,"Run Away");
});
test("último de pé, já ao entrar (Lord Alakazam)",()=>{
  const l=luta("Necessário todo o time ser derrotado.");l.t();assert.equal(l.m().name,"Calmo");const q=l.b.sides.p1.team[1];q.hp=0;q.fainted=true;l.t();assert.equal(l.m().name,"Fera");
});
test("antes de atacar vira, golpe pelo nome volta (tipo Stance Change)",()=>{
  const l=luta("Antes de usar um golpe de dano, vira esta forma. Antes de usar o golpe King's Shield, volta à forma normal.",[mv("Tackle",40),mv("King's Shield"),mv("Growl")]);l.t(2);assert.equal(l.m().name,"Calmo");
  l.t(0);const g=l.ev.findIndex(x=>x.k==="gimmick"),h=l.ev.findIndex(x=>x.k==="hit");assert.ok(g>=0&&g<h);assert.equal(l.m().name,"Fera");l.t(1);assert.equal(l.m().name,"Calmo");
});
test("alterna a cada turno; turno em campo; item; fica depois de sair",()=>{
  let l=luta("No fim de cada turno, alterna entre a forma normal e esta.");const v=[];for(let i=0;i<4;i++){l.t();v.push(l.m().name);}assert.deepEqual(v,["Fera","Calmo","Fera","Calmo"]);
  l=luta("No 3º turno em campo, vira esta forma.");const w=[];for(let i=0;i<3;i++){l.t();w.push(l.m().name);}assert.deepEqual(w,["Calmo","Calmo","Fera"]);
  l=luta("Enquanto estiver segurando Red Orb, fica nesta forma.",[nada],[nada],{x:{item:{name:"Red Orb"}}});assert.equal(l.m().name,"Fera");
  l=luta("Ao entrar em campo, vira esta forma. "+FORMA.FICA);assert.equal(l.m().name,"Fera");l.t(troca(1));assert.equal(l.m().name,"Fera");l.t(troca(0));assert.equal(l.m().ability,"Rage Aura");assert.equal(l.m().stats.atk,150);
});
test("duas formas, Ability anulada e Terastalização não se atrapalham",()=>{
  let l=luta([forma("Durante Sunny Day, fica nesta forma."),forma("Durante Rain Dance, fica nesta forma.",{name:"Peixe",types:["Water"],ability:""})],[mv("Sunny Day"),mv("Rain Dance")]);l.t(0);assert.equal(l.m().name,"Fera");l.t(1);assert.equal(l.m().name,"Peixe");assert.equal(l.m().ability,"Run Away");
  l=luta("Quando é atingido por um golpe, vira esta forma.",[nada],[mv("Gastro Acid",0,"Status"),mv("Tackle",40)]);l.t(0,0);assert.equal(l.m().ability,"Ability anulada");l.t(0,1);assert.equal(l.m().name,"Fera");assert.equal(l.m().ability,"Ability anulada");l.t(troca(1));assert.deepEqual([l.m().name,l.m().ability],["Calmo","Run Away"]);
  l=luta("Quando é atingido por um golpe, vira esta forma.",[nada],[mv("Tackle",40)]);l.b.teams.p1[0]={...l.m(),tera:"Fire",types:["Fire"]};l.t();assert.deepEqual([l.m().name,l.m().types[0]],["Fera","Fire"]);
  l=luta([forma("Ao entrar em campo, vira esta forma."),forma("Ao entrar em campo, vira esta forma.",{name:"Outra"})]);assert.ok(["Fera","Outra"].includes(l.m().name));
});
test("Ability de Domínio da forma: aparece com ela e some com ela",()=>{
  const l=luta(forma("Durante Sunny Day, fica nesta forma.",{ability:"Skyward Reign",abilityText:""}),[mv("Sunny Day"),nada],[nada,mv("Rain Dance")]);l.t(0,0);assert.equal(l.b.domain?.kind,"wind");l.t(1,1);assert.equal(l.b.domain,null);
});
test("o cadastro do GM vira forma de luta; sem gatilho escrito, nada muda",()=>{
  const s={baseStats:{atk:100},forms:[{name:"Mega",formType:"mega",specialRules:["Ao entrar em campo, vira esta forma."]},{name:"Lord",formType:"alternate",types:["Dark"],baseStats:{atk:170},ability:{name:"All Darkness",description:"x"},image:{dataUrl:"l.png"},specialRules:["Necessário todo o time ser derrotado."]},{name:"Regional",formType:"regional",types:["Ice"],baseStats:{},specialRules:["Vive na neve."]}]};
  assert.deepEqual(F.formasGm(s).map(f=>[f.name,f.st.atk,f.ability,f.img]),[["Lord",70,"All Darkness","l.png"]]);
});
