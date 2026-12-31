"use strict";
/* "Para cada aliado vivo, ganha +1 estágio…": contagens do time e da luta */
const test=require("node:test"),assert=require("node:assert/strict"),{create}=require("../scripts/arena-engine-v7.js"),L=require("../scripts/arena-leitor-v8.js"),P=require("../scripts/arena-prova-v8.js"),M=require("../scripts/montador-v8.js");
const mv=(name,power=0,category="Physical")=>({name,type:"Normal",category:power?category:"Status",power,accuracy:null,alwaysHits:true}),nada=mv("Splash"),PEDIDO="Para cada aliado vivo, aumenta 1 Estágio de Ataque e Defesa.";
const mon=(name,spe,moves,x={})=>({name,types:["Normal"],level:50,stats:{hp:300,atk:100,def:80,spa:80,spd:80,spe},maxHp:300,moves,...x});
function luta(texto,o={}){const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.max(1,p/20|0)+"d6",typeMultiplier:()=>1,normalizeType:t=>t,rand:()=>.5}),A=texto?{ability:"One for All!",abilityText:texto}:{};
  const b=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"A",team:[mon("Rei",60,o.mov||[nada],{...A,...o.x}),...Array.from({length:o.ali??5},(_,i)=>mon("Aliado"+i,50,[nada],{types:[["Steel","Fire","Steel","Water","Grass"][i]]}))]},p2:{id:"B",name:"B",team:[mon("Rival",40,o.rival||[nada]),mon("R2",30,[nada]),mon("R3",30,[nada])]}});
  const l={b,e,a:()=>b.sides.p1.team[0],s:k=>e.stageTotal(b.sides.p1.team[0],k),t(i=0,j=0){const A=x=>typeof x==="object"?x:{kind:"move",idx:x};e.submit(b,"p1",A(i));e.submit(b,"p2",A(j));return e.resolve(b);}};return l;}
const cai=(l,i)=>{const q=l.b.sides.p1.team[i];q.hp=0;q.fainted=true;};
test("5 aliados vivos dão +5; com menos aliados, menos estágios",()=>{for(const n of [5,3,0]){const l=luta(PEDIDO,{ali:n});assert.deepEqual([l.s("atk"),l.s("def"),l.s("spa")],[n,n,0]);}});
test("na Mega, conta quando ela aparece",()=>{
  const g={kind:"move",idx:0,gimmick:"mega"},l=luta("",{x:{gimmick:{megaForms:[{name:"Mega Kingambit",types:["Steel","Fire"],stats:{atk:150},maxHp:300,ability:"One for All!",abilityText:PEDIDO}]}}});cai(l,1);assert.equal(l.s("atk"),0);l.t(g);assert.equal(l.b.teams.p1[0].name,"Mega Kingambit");assert.deepEqual([l.s("atk"),l.s("def")],[4,4]);
});
test("só ao entrar fica fixo; acompanhando a luta, perde quando um aliado cai",()=>{
  let l=luta(PEDIDO);cai(l,2);l.t();assert.equal(l.s("atk"),5);l=luta("Enquanto estiver em campo, para cada aliado vivo, ganha +1 estágio de Attack e Defense.");assert.equal(l.s("atk"),5);cai(l,2);l.t();assert.deepEqual([l.s("atk"),l.s("def")],[4,4]);l.t();assert.equal(l.s("atk"),4);
});
test("limite, tipo, HP perdido, golpes recebidos, aliados derrotados e inimigos com status",()=>{
  assert.equal(luta("Para cada aliado vivo, ganha +1 estágio de Attack, no máximo 3 vezes.").s("atk"),3);assert.equal(luta("Para cada aliado do tipo Steel, ganha +1 estágio de Defense.").s("def"),2);
  let l=luta("Para cada 25% de HP perdido, ganha +1 estágio de Attack.");l.a().hp=140;l.t();assert.equal(l.s("atk"),2);l.a().hp=300;l.t();assert.equal(l.s("atk"),0);
  l=luta("Para cada golpe recebido, ganha +1 estágio de Speed.",{rival:[mv("Tackle",20)]});l.t();assert.equal(l.s("spe"),1);l.t();assert.equal(l.s("spe"),2);
  l=luta("Para cada aliado derrotado, ganha +1 estágio de Attack.");assert.equal(l.s("atk"),0);cai(l,1);cai(l,2);l.t();assert.equal(l.s("atk"),2);
  l=luta("Para cada inimigo com status, ganha +1 estágio de Attack.");l.b.sides.p2.team[0].status="psn";l.b.sides.p2.team[1].status="brn";l.t();assert.equal(l.s("atk"),2);
});
test("cura por aliado vivo e Haze",()=>{
  let l=luta("No fim de cada turno, para cada aliado vivo, recupera 1/16 do HP máximo.");l.a().hp=100;l.t();assert.equal(l.a().hp,193);
  l=luta("Para cada aliado derrotado, ganha +1 estágio de Attack.",{rival:[mv("Haze")]});cai(l,1);l.t();l.t();assert.equal(l.s("atk"),0);
});
test("todas as peças do montador, em todas as contagens, são lidas inteiras",()=>{const G=M.GRUPOS.ability.find(g=>g.n==="Para cada…"),op=k=>M.CAMPOS[k].op.map(x=>x.v);
  for(const e of G.L)for(const cada of e.p.cada?op("cada"):[""])for(const teto of [0,3])for(const conta of e.p.conta?op("conta"):[""]){const v={...M.inicial(e),cada,teto,conta,stats:["Attack","Defense"]},t=M.texto("ability",e,v),r=L.ler("ability",{name:"One for All!",text:t});assert.equal(r.frases.length,1,t);assert.equal(r.frases[0].ok,"sim",t);assert.equal(r.regras.length,1,t+JSON.stringify(r.regras));
    const x=r.regras[0].ef;assert.ok(x.every(y=>(y.vez||y.por)&&(y.cp?.m||0)===teto),t+JSON.stringify(x));if(conta)assert.equal(r.regras[0].q,conta.startsWith("Ao")?"entra":"estado",t);const p=P.testa("ability",{name:"Teste",text:t},{regra:r.regras[0],tipos:["Steel","Fire"],estrito:1});if(!(conta.startsWith("Ao")&&/turno em campo|golpe recebido/.test(cada))&&!(/reduz/.test(t)&&/turno em campo|golpe recebido/.test(cada)))assert.ok(p?.ok,t);}
});
