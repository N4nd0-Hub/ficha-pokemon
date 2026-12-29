/* Categorias do golpe (contato, corte, soco…) na luta, Aggressive Cuteness completa e frases novas do leitor. */
const test=require("node:test"),assert=require("node:assert/strict");
const R=require("../scripts/arena-rules-v7.js"),{create}=require("../scripts/arena-engine-v7.js"),L=require("../scripts/arena-leitor-v8.js"),P=require("../scripts/arena-prova-v8.js");
const CH={Fairy:{Steel:.5,Fire:.5},Ground:{Flying:0}};
const mv=(name,type="Normal",category="Physical",power=60,x={})=>({name,type,category,power,accuracy:null,alwaysHits:true,description:"",...x});
function luta(m,alvo={},meu={},hp=900){
  const e=create({statDice:v=>({dice:Math.max(1,Math.floor(v/40)),fixed:0}),powerToDice:p=>p?Math.ceil(p/20)+"d6":"—",typeMultiplier:(t,D)=>[].concat(D).reduce((a,x)=>a*(CH[t]?.[x]??1),1),normalizeType:x=>x,rand:()=>.5});
  const p=(n,x,mvs,h)=>({name:n,types:["Normal"],ability:"",abilityText:"",level:50,maxHp:h,stats:{hp:h,atk:120,def:80,spa:120,spd:80,spe:n==="A"?120:20},moves:mvs,...x});
  const b=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"A",team:[p("A",meu,[m],900)]},p2:{id:"B",name:"B",team:[p("B",alvo,[alvo.usa||mv("Splash","Normal","Status",0)],hp)]}});
  e.submit(b,"p1",{kind:"move",idx:0});e.submit(b,"p2",{kind:"move",idx:0});const ev=e.resolve(b);
  return {hit:ev.find(x=>x.k==="hit"&&x.side==="p2"),eu:e.activeState(b,"p1"),foe:e.activeState(b,"p2"),st:(s,k)=>e.stageTotal(e.activeState(b,s),k)};
}
const tem=(m,k)=>R.marca(m,k);

test("categorias: registro oficial, nome dos golpes da mesa e o que o Mestre marcar",()=>{
  assert.ok(tem(mv("Tackle"),"contato"));assert.ok(!tem(mv("Earthquake"),"contato"));assert.ok(!tem(mv("Rock Slide"),"contato"));
  assert.ok(tem(mv("Draining Kiss","Fairy","Special"),"contato"));assert.ok(!tem(mv("Flamethrower","Fire","Special"),"contato"));
  assert.ok(tem(mv("X-Scissor"),"corte"));assert.ok(!tem(mv("Sucker Punch"),"soco"));assert.ok(!tem(mv("Swords Dance","Normal","Status",0),"corte"));
  assert.ok(tem(mv("Will-O-Slash"),"corte"),"golpe inventado vai pelo nome");
  assert.ok(tem(mv("Tyrant Stinger",0,"Physical",100,{tags:["Corte","Sem contato"]}),"corte"));assert.ok(!tem(mv("Tyrant Stinger",0,"Physical",100,{tags:["Corte","Sem contato"]}),"contato"));
  assert.ok(tem(mv("Raio X","Fire","Special",60,{desc:"Causa Burn. É um golpe de corte e de som."}),"som"));assert.ok(!tem(mv("Soco Fantasma","Ghost","Physical",60,{desc:"Não faz contato."}),"contato"));
  assert.ok(!tem(mv("Golpe","Fire","Physical",60,{desc:"Aumenta golpes de corte em 20%."}),"corte"),"falar de corte não vira corte");
});
test("categorias: a marca do Mestre muda a luta",()=>{
  const S={ability:"Sharpness"},base=luta(mv("Golpe Q"),{},S).hit.amount,corte=luta(mv("Golpe Q","Normal","Physical",60,{tags:["Corte"]}),{},S).hit.amount;assert.ok(corte>base,`${corte}>${base}`);
  assert.equal(luta(mv("Golpe Q","Normal","Special",60,{tags:["Som"]}),{ability:"Soundproof"}).foe.hp,900);
  assert.equal(luta(mv("Golpe Q","Normal","Special",60,{tags:["Bola e bomba"]}),{ability:"Bulletproof"}).foe.hp,900);
  const RS={ability:"Rough Skin",abilityText:"Quando o usuário é atingido por um Move de contato, o atacante sofre dano igual a 1/16 (6,25%) do HP Máximo e perde 1 estágio de Speed por 3 rodadas."};assert.ok(luta(mv("Golpe Q"),RS).eu.hp<900);assert.equal(luta(mv("Golpe Q","Normal","Physical",60,{tags:["Sem contato"]}),RS).eu.hp,900);
  assert.ok(luta(mv("Golpe Q","Normal","Special",60,{tags:["Contato"]}),RS).eu.hp<900,"especial com contato também se machuca");
  assert.equal(luta(mv("Earthquake","Ground"),RS).eu.hp,900,"Earthquake não encosta");
});
test("Aggressive Cuteness: tira a resistência só dos físicos e passa por toda imunidade de Ability",()=>{
  const A={ability:"Aggressive Cuteness"},T=(m,a)=>luta(m,a,A);
  assert.equal(T(mv("Play Rough","Fairy"),{types:["Steel","Fire"]}).hit.mult,1);assert.equal(T(mv("Moonblast","Fairy","Special"),{types:["Steel"]}).hit.mult,.5);assert.equal(T(mv("Earthquake","Ground"),{types:["Flying"]}).foe.hp,900,"imunidade de tipo continua");
  for(const [m,a] of [[mv("Earthquake","Ground"),"Levitate"],[mv("Waterfall","Water"),"Water Absorb"],[mv("Fire Punch","Fire"),"Flash Fire"],[mv("Tackle"),"Wonder Guard"]]){assert.equal(luta(m,{ability:a}).foe.hp,900,a);assert.ok(T(m,{ability:a}).foe.hp<900,a);}
  for(const [m,a,st] of [[mv("Toxic","Poison","Status",0),"Immunity","tox"],[mv("Will-O-Wisp","Fire","Status",0),"Water Veil","brn"],[mv("Thunder Wave","Electric","Status",0),"Limber","par"]]){assert.equal(luta(m,{ability:a}).foe.status,null,a);assert.equal(T(m,{ability:a}).foe.status,st,a);}
  assert.equal(luta(mv("Growl","Normal","Status",0),{ability:"Clear Body"}).st("p2","atk"),0);assert.equal(T(mv("Growl","Normal","Status",0),{ability:"Clear Body"}).st("p2","atk"),-1);
  const f=mv("Golpe","Fire","Physical",250);assert.equal(luta(f,{ability:"Sturdy"},{},20).foe.hp,1);assert.equal(luta(f,{ability:"Sturdy"},A,20).foe.hp,0);
  assert.ok(R.semResist(R.parseAbility("Aggressive Cuteness",""),mv("Play Rough","Fairy")));assert.ok(!R.semResist(R.parseAbility("Aggressive Cuteness",""),mv("Moonblast","Fairy","Special")));
  const esc=R.parseAbility("Teste X","Golpes físicos do usuário ignoram resistências de tipo.");assert.ok(R.semResist(esc,mv("Tackle")));assert.ok(!R.semResist(esc,mv("Swift","Normal","Special")));
});
test("leitor: recebe uma condição em troca de estágios, para todas elas, em Ability e em golpe",()=>{
  for(const [n,k] of [["Burn","brn"],["Poison","psn"],["Toxic","tox"],["Sleep","slp"],["Paralysis","par"],["Freeze","frz"],["Confusion","cnf"],["Deep Burn","dbrn"]])for(const t of [`Recebe ${n}, mas recebe +2 Estágios de Atk.`,`Recebe a condição ${n}, mas recebe +2 Estágios de Atk.`,`Ganha +2 Estágios de Atk, mas recebe ${n}.`])for(const tipo of ["ability","golpe"]){
    const r=L.ler(tipo,{name:"Teste X",text:t,type:"Fire",category:"Physical",power:60}),ef=r.regras.flatMap(x=>x.ef);assert.equal(r.frases[0].ok,"sim",t);
    assert.ok(ef.some(e=>e.k==="status"&&e.w==="eu"&&e.st[0]===k),tipo+" "+t);assert.ok(ef.some(e=>e.k==="est"&&e.w==="eu"&&e.st==="atk"&&e.n===2),t);}
  const g=L.ler("golpe",{name:"Teste X",text:"O alvo recebe Burn e perde 1 estágio de Attack.",type:"Fire",category:"Physical",power:60});assert.ok(g.regras.flatMap(x=>x.ef).every(e=>e.w==="foe"));
  assert.equal(L.ler("golpe",{name:"Teste X",text:"Quando recebe Burn, recebe +2 Estágios de Atk.",type:"Fire",category:"Physical",power:60}).frases[0].ok,"nao","gatilho de Ability num golpe não vira Burn no alvo");
});
test("leitor: dados de dano por extenso e gatilho de condição mudam a luta",()=>{
  for(const t of ["Ao causar dano, aumenta em 2 dados de dano.","Ao causar dano com golpes físicos, aumenta em 2 dados de dano.","Aumenta o dano em 3 dados.","Quando recebe Burn, recebe +2 Estágios de Atk.","Quando recebe Poison ou Toxic, ganha +1 estágio de Speed.","Quando o alvo recebe Burn, ele perde 1 estágio de Attack.","Recebe 2 dados a menos de dano.","Cada vez que causa dano, aumenta em 1 dado de dano, acumulando até 3 vezes.","Golpes de soco e de corte aumentam em 1 dado de dano.","Golpes sem contato causam 1 dado a mais.","Quando está com HP abaixo da metade, aumenta em 2 dados de dano."]){
    const d={name:"Teste X",text:t},r=L.ler("ability",d);assert.equal(r.frases[0].ok,"sim",t);assert.ok(r.regras.length,t);for(const g of r.regras)assert.ok(P.testa("ability",d,{regra:g,estrito:1})?.ok,t+" "+JSON.stringify(g));}
});
test("Aggressive Cuteness: o texto da Mega é lido inteiro e a luta avisa que a resistência sumiu",()=>{
  const T="Os moves físicos de Mega Tinkaton ignoram resistências por tipo Elemental. E ignora completamente efeitos de imunidade causado por habilidades.",r=L.ler("ability",{name:"Teste Y",text:T});
  assert.deepEqual(r.frases.map(f=>f.ok),["sim","sim"]);assert.equal(r.frases[0].resto.length,0);assert.match(r.frases[0].txt,/Mega Tinkaton/);
  for(const A of [{ability:"Aggressive Cuteness",abilityText:T},{ability:"Teste Y",abilityText:T}]){const h=luta(mv("Play Rough","Fairy"),{types:["Steel","Fire"]},A).hit,n=luta(mv("Play Rough","Fairy"),{},A).hit;assert.equal(h.mult,1);assert.equal(h.amount,n.amount);assert.ok(h.notes.some(x=>/resistência ignorada/.test(x)));assert.ok(!(n.notes||[]).some(x=>/ignorada/.test(x)));
    const e=luta(mv("Moonblast","Fairy","Special"),{types:["Steel"]},A).hit;assert.equal(e.mult,.5);assert.ok(!(e.notes||[]).some(x=>/ignorada/.test(x)));}
  assert.equal(L.ler("ability",{name:"Teste Z",text:"O Speed de Mega Tinkaton X aumenta em 1 Estágio ao entrar em campo."}).frases[0].ok,"sim");
  assert.match(L.ler("ability",{name:"Teste W",text:"Mega Punch causa 20% a mais de dano."}).frases[0].txt,/Mega Punch/);
});
