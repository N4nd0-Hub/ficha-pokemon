"use strict";
/* Montador de mecânicas do GM: toda frase que sai dos cliques é entendida pelo leitor, e as mecânicas novas valem na luta */
const test=require("node:test"),assert=require("node:assert/strict");
const M=require("../scripts/montador-v8.js"),L=require("../scripts/arena-leitor-v8.js"),P=require("../scripts/arena-prova-v8.js"),ENG=require("../scripts/arena-engine-v7.js");
const combos=e=>{let R=[{}];for(const [k,c] of Object.entries(e.p)){const C=M.CAMPOS[c],V=C.varios?[C.v,C.op.slice(0,2).map(o=>o.v),C.op.map(o=>o.v)]:C.op.map(o=>o.v);R=R.flatMap(x=>V.map(v=>({...x,[k]:v})));}return R;};
const dado=(tipo,g,e,text)=>{const st=e.so==="status"||tipo==="golpe"&&g.n==="Proteção"&&e.so!=="dano";return {name:"Teste Qx",text,type:"Fire",category:st?"Status":"Physical",power:st?0:80};};
for(const tipo of ["golpe","ability"])test(`${tipo}: o leitor entende tudo o que o montador escreve`,()=>{
  let n=0;const ve=(g,e,t)=>{n++;const r=L.ler(tipo,dado(tipo,g,e,t));assert.ok(r.frases.length&&r.frases.every(f=>f.ok==="sim"),`${g.n} > ${e.n}: ${t}`);
    for(const f of r.frases)if(f.mec&&!f.mec.tipo2){const base=f.mec.skipIn||f.mec.chargeStage?"Carrega no primeiro turno e ataca no segundo. ":f.mec.protC||f.mec.protB?"Protege o usuário neste turno. ":"",p=P.testa(tipo,{...dado(tipo,g,e,base+t),sem:base},{mec:f.mec,estrito:1});assert.ok(p?.ok,t+" "+(p?.erro||""));}};
  for(const g of M.GRUPOS[tipo])for(const e of g.L){
    if(!e.ef){for(const v of combos(e))ve(g,e,M.texto(tipo,e,v));continue;}
    const v=M.inicial(e),ch=M.aceitaChance(e)?[0,30]:[0];
    if(tipo==="golpe"){for(const s of M.SEG)if(!(s.ko&&e.alvo))for(const c of ch)ve(g,e,M.texto(tipo,e,v,{se:s.v,ch:c}));}
    else for(const q of M.QUANDO)for(const s of M.SE)for(const c of ch)for(const l of s.v||c?[""]:M.LIM.map(x=>x.v))ve(g,e,M.texto(tipo,e,v,{q:q.v,se:s.v,ch:c,lim:l}));
    for(const x of combos(e))ve(g,e,M.texto(tipo,e,x,{q:M.QUANDO[0].v}));}
  assert.ok(n>400);
});
const mult=(t,d)=>d.reduce((m,x)=>m*(t==="Fire"&&x==="Grass"?2:t==="Ice"&&x==="Dragon"?2:1),1);
const eng=()=>ENG.create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.max(1,p/20|0)+"d6",typeMultiplier:mult,normalizeType:x=>x,rand:()=>.5});
const G=(text,x={})=>({name:"Golpe Qx",type:"Fire",category:"Physical",power:60,accuracy:100,desc:text,...x}),tk={name:"Tackle",type:"Normal",category:"Physical",power:40,accuracy:100},sp={name:"Swift",type:"Normal",category:"Special",power:60,accuracy:100},nada={name:"Splash",type:"Normal",category:"Status",power:0,accuracy:null,alwaysHits:true};
const mon=(name,moves,x={})=>({name,types:["Normal"],level:50,stats:{hp:300,atk:80,def:80,spa:80,spd:80,spe:80,...x.stats},maxHp:300,moves,...x});
const luta=(a,b)=>{const e=eng(),bt=e.newBattle({id:"m",format:6,p1:{id:"A",name:"A",team:[a]},p2:{id:"B",name:"B",team:[b]}});return {e,bt,S:x=>e.activeState(bt,x),t:(i=0,j=0)=>{e.submit(bt,"p1",{kind:"move",idx:i});e.submit(bt,"p2",{kind:"move",idx:j});return e.resolve(bt);}};};
test("carga: ataca no 2º turno, sai na hora no clima e com a Ability",()=>{
  const g=G("Carrega no primeiro turno e ataca no segundo. Durante Sol forte, não precisa carregar. Ao carregar, ganha +1 estágio de Defense.");
  let l=luta(mon("A",[g]),mon("B",[nada]));l.t();assert.equal(l.S("p2").hp,300);assert.equal(l.e.stageTotal(l.S("p1"),"def"),1);l.t();assert.ok(l.S("p2").hp<300);assert.equal(l.e.stageTotal(l.S("p1"),"def"),1);
  l=luta(mon("A",[g]),mon("B",[nada]));l.bt.weather={kind:"sun",turns:5};l.t();assert.ok(l.S("p2").hp<300);
  l=luta(mon("A",[g],{ability:"Pressa Qx",abilityText:"Seus golpes de carga não precisam carregar."}),mon("B",[nada]));l.t();assert.ok(l.S("p2").hp<300);
});
test("só funciona sob Sunny Day, contra Sleep, 1 vez por batalha e com espera",()=>{
  let l=luta(mon("A",[G("Precisa de Sunny Day para funcionar.")]),mon("B",[nada]));l.t();assert.equal(l.S("p2").hp,300);l.bt.weather={kind:"sun",turns:5};l.t();assert.ok(l.S("p2").hp<300);
  l=luta(mon("A",[G("Só funciona se o alvo estiver com Sleep.")]),mon("B",[nada]));l.t();assert.equal(l.S("p2").hp,300);l.S("p2").status="slp";l.S("p2").slp=9;l.t();assert.ok(l.S("p2").hp<300);
  const usa=(txt,n)=>{const l=luta(mon("A",[G(txt)]),mon("B",[nada],{maxHp:3000,stats:{hp:3000}}));let r="";for(let i=0;i<n;i++)r+=l.t().find(x=>x.k==="move"&&x.side==="p1").fail?"x":"o";return r;};
  assert.equal(usa("Só pode ser usado 1 vez por batalha.",3),"oxx");assert.equal(usa("Não pode ser usado em turnos seguidos.",4),"oxox");assert.equal(usa("Espera 2 turnos para ser usado de novo.",4),"oxxo");
});
test("proteção: filtro por categoria, castigo no contato e prêmio ao bloquear",()=>{
  const p=t=>G(t,{category:"Status",power:0,accuracy:null,alwaysHits:true,type:"Normal"}),r={stats:{spe:200}};
  let l=luta(mon("A",[p("Protege o usuário de golpes físicos neste turno. Quem fizer contato com a proteção recebe Burn. Se a proteção bloquear um golpe, ganha +1 estágio de Attack.")],r),mon("B",[tk,sp]));
  l.t(0,0);assert.equal(l.S("p1").hp,300);assert.equal(l.S("p2").status,"brn");assert.equal(l.e.stageTotal(l.S("p1"),"atk"),1);
  l=luta(mon("A",[p("Protege o usuário de golpes físicos neste turno.")],r),mon("B",[tk,sp]));l.t(0,1);assert.ok(l.S("p1").hp<300);
});
test("toma os estágios positivos do alvo para si",()=>{
  const l=luta(mon("A",[G("Toma os estágios positivos do alvo para si.")]),mon("B",[nada]));l.S("p2").stages.push({stat:"atk",n:2,rounds:null},{stat:"def",n:-1,rounds:null});l.t();
  assert.equal(l.e.stageTotal(l.S("p1"),"atk"),2);assert.equal(l.e.stageTotal(l.S("p2"),"atk"),0);assert.equal(l.e.stageTotal(l.S("p2"),"def"),-1);
});
test("dois tipos, dano fixo e troca de estágios",()=>{
  let l=luta(mon("A",[G("Também conta como tipo Ice.")]),mon("B",[nada],{types:["Dragon"]}));assert.equal(l.t().find(x=>x.k==="hit").mult,2);
  l=luta(mon("A",[G("Causa 40 de dano fixo.")]),mon("B",[nada]));l.t();assert.equal(l.S("p2").hp,260);
  l=luta(mon("A",[G("Troca seus estágios com os do alvo.")]),mon("B",[nada]));l.S("p1").stages.push({stat:"atk",n:-2,rounds:null});l.S("p2").stages.push({stat:"spe",n:1,rounds:null});l.t();assert.equal(l.e.stageTotal(l.S("p2"),"atk"),-2);assert.equal(l.e.stageTotal(l.S("p1"),"spe"),1);
});
test("gatilhos: cada um acorda na cena dele e lê a frase do Mestre",()=>{
  const g=M.GRUPOS.ability[0],e=g.L.find(x=>x.id==="sobe");
  for(const q of M.QUANDO){const d={name:"Teste X",text:M.texto("ability",e,M.inicial(e),{q:q.v})},r=L.ler("ability",d);assert.equal(r.regras.length+(r.texto?1:0),1,d.text);for(const x of r.regras)assert.ok(P.testa("ability",d,{regra:x,estrito:1})?.ok,d.text);}
  const r=L.ler("ability",{name:"Teste X",text:"E aumenta em 1 Estágio Evasão e Ataque sempre que escapar de um ataque."}).regras[0];assert.equal(r.q,"esquiva");assert.deepEqual(r.ef.map(x=>[x.st,x.n]).sort(),[["atk",1],["eva",1]]);
  const q=t=>L.ler("ability",{name:"Teste X",text:t+", ganha +1 estágio de Attack."}).regras[0]?.q;
  assert.equal(q("No início de cada turno"),"comeco");assert.equal(q("Se não atacar no turno"),"fim");assert.equal(q("Quando um aliado ataca"),"aliUsa");assert.equal(q("Quando o inimigo usa um golpe de status"),"inimUsa");assert.equal(q("Cada vez que apanhar"),"lev");
});
test("escapar de um golpe e gatilho que não acorda a si mesmo",()=>{
  let l=luta(mon("A",[nada],{ability:"Esquiva Qx",abilityText:"Aumenta em 1 Estágio Evasão e Ataque sempre que escapar de um ataque."}),mon("B",[{...tk,accuracy:1}]));l.t();assert.equal(l.S("p1").hp,300);assert.equal(l.e.stageTotal(l.S("p1"),"atk"),1);assert.equal(l.e.stageTotal(l.S("p1"),"eva"),1);
  l=luta(mon("A",[{name:"Swords Dance",type:"Normal",category:"Status",power:0,accuracy:null,alwaysHits:true}],{ability:"Eco Qx",abilityText:"Quando ganha um estágio, ganha +1 estágio de Speed."}),mon("B",[nada]));l.t();assert.equal(l.e.stageTotal(l.S("p1"),"spe"),1);
});
