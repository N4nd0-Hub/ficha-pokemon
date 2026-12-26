const test=require("node:test"),assert=require("node:assert/strict");
const R=require("../scripts/arena-rules-v7.js");
const {create}=require("../scripts/arena-engine-v7.js");
const PLATE="Quando Mega Lycanroc Dusk for atingido por um golpe Físico, o atacante perde 1/8 de sua Vida. E sempre que um Golpe Especial atingi-lo devolve 2/4 do dano recebido.";
const hb=t=>R.parseAbility("X",t).hitBack.map(r=>[r.cat,r.contact,r.frac,r.of,r.stage?.stat||null]);
test("lê o revide escrito de várias formas",()=>{
  assert.deepEqual(hb(PLATE),[["physical",false,1/8,"max",null],["special",false,.5,"dealt",null]]);
  assert.deepEqual(hb(PLATE.replace(". E sempre"," e sempre")),[["physical",false,1/8,"max",null],["special",false,.5,"dealt",null]]);
  assert.deepEqual(hb("Quando o usuário é atingido por um Move de contato, o atacante sofre dano igual a 1/16 (6,25%) do HP Máximo e perde 1 estágio de Speed por 3 rodadas."),[[null,true,1/16,"max","spe"]]);
  assert.deepEqual(hb("O atacante perde 1/8 do HP Máximo quando atinge o usuário com golpe físico."),[["physical",false,1/8,"max",null]]);
  assert.deepEqual(hb("Devolve 25% do dano recebido."),[[null,false,.25,"dealt",null]]);
  assert.deepEqual(hb("Ao ser atingido por golpes especiais, o atacante recebe metade do dano causado."),[["special",false,.5,"dealt",null]]);
  assert.deepEqual(hb("Quando Camerupt é atingido por um golpe físico direto, o atacante sofre dano igual a 1/16 (6,25%) do HP Máximo Fire residual."),[["physical",false,1/16,"max",null]]);
  assert.equal(R.parseAbility("X","Quando é atingido por um golpe físico, o atacante sofre dano igual a 1/16 do HP Máximo Fire residual.").hitBack[0].types,null);
});
test("não confunde com outros textos",()=>{
  for(const t of ["Quando um inimigo é atingido por um golpe físico do usuário, o inimigo perde 1/8 da Vida.","Ao ser atingido por golpe físico, o usuário recupera 1/8 do HP Máximo.","Golpes especiais recebidos causam −1 dado da QD de dano.","Reduções de estágios causadas por inimigos são refletidas para a fonte.","Quando o usuário é nocauteado por um Move de contato, o atacante sofre dano fixo igual a 25% do próprio HP máximo.","Quando atingido por golpe de contato, 30% de chance de causar Burn.","Se o inimigo tentar usá-lo novamente, perde a ação e sofre dano igual a 1/16 (6,25%) do HP Máximo.","Se o atacante já estiver queimado, perde 1 estágio de Attack por 3 rodadas."])
    assert.deepEqual(hb(t),[],t);
  const b=R.parseAbility("X","Quando atingido por golpe de contato, 30% de chance de causar Burn.");assert.equal(b.onHurtContact.length+(b.leitor||[]).length,1);
});
const statDice=v=>({dice:v<50?0:v<=75?1:2,fixed:0}),powerToDice=p=>p<=40?"2d6":"4d6";
function hit(cat,hp=400,desc=""){
  const e=create({statDice,powerToDice,typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.4});
  const mk=(name,spe,hp,moves,ab="",tx="")=>({name,types:["Normal"],ability:ab,abilityText:tx,stats:{hp,atk:100,def:60,spa:100,spd:60,spe},maxHp:hp,moves});
  const b=e.newBattle({id:"t",format:6,p1:{id:"A",name:"A",team:[mk("Atk",100,160,[{name:"Golpe",type:"Normal",category:cat,power:40,accuracy:100,desc}])]},p2:{id:"B",name:"B",team:[mk("Lycanroc",1,hp,[{name:"Splash",type:"Normal",category:"Status",power:0,desc:"Nada acontece."}],"Shining Plate",PLATE)]}});
  e.submit(b,"p1",{kind:"move",idx:0});e.submit(b,"p2",{kind:"move",idx:0});
  const ev=e.resolve(b);return {ev,hits:ev.filter(x=>x.k==="hit"),back:ev.filter(x=>x.k==="sdmg"&&x.src==="Shining Plate"),a:e.activeState(b,"p1")};
}
test("na luta: físico tira 1/8 do HP do atacante, especial devolve metade do dano",()=>{
  const p=hit("Physical");assert.equal(p.back.length,1);assert.equal(p.a.hp,160-20);
  const s=hit("Special");assert.equal(s.back.length,1);assert.equal(s.a.hp,160-Math.floor(s.hits[0].amount/2));
});
test("devolve só o dano que entrou e vale mesmo se o golpe nocautear",()=>{
  const s=hit("Special",4);assert.ok(s.hits[0].amount>4);assert.equal(s.a.hp,158);
});
test("golpe de vários acertos revida uma vez, sobre a soma",()=>{
  const s=hit("Special",400,"Move Multi-Hit de 2 acertos fixos.");
  assert.equal(s.hits.length,2);assert.equal(s.back.length,1);assert.equal(s.a.hp,160-Math.floor((s.hits[0].amount+s.hits[1].amount)/2));
});
