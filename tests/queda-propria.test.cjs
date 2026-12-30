/* Golpes que cobram atributos de quem usa: com qualquer descrição, e também contra Substitute. */
const test=require("node:test"),assert=require("node:assert/strict");
const R=require("../scripts/arena-rules-v7.js"),{create}=require("../scripts/arena-engine-v7.js");
const le=(name,desc)=>R.parseMove({name,type:"Fairy",category:"Special",power:130,desc}).stages.filter(x=>x.who==="self").map(x=>x.stat+x.n).sort().join();
test("a queda oficial vale com as descrições que existem nas fichas",()=>{
  for(const d of ["","Depois de causar dano, reduz o Ataque Especial do usuário em 2 estágios.","Após o uso, o Sp. Atk do usuário cai 2 Estágios.","O recuo do ataque reduz drasticamente o Sp. Atk do usuário.","The attack's recoil harshly lowers the user's Sp. Atk stat.","Reduz do usuário Ataque Especial em 2 estágios after inflicting dano.","Dispara um feixe poderoso."])assert.equal(le("Fleur Cannon",d),"spa-2",d);
  assert.equal(le("Close Combat","Ataca intensamente em curta distância. Após o golpe, a Defense e a Sp.Def do usuário caem em 1 estágio."),"def-1,spd-1");
  assert.equal(le("Make It Rain","O usuário attacks by throwing out a mass of coins. This also reduz do usuário Sp. Atk stat. Money is earned after the battle."),"spa-1");
  assert.equal(le("Close Combat","Reduz o usuário’s Defesa and Special Defesa em 1 estágio after inflicting dano."),"def-1,spd-1");
});
test("rework que tira ou muda o preço continua mandando",()=>{
  assert.equal(le("Fleur Cannon","Não reduz mais o Sp. Atk do usuário."),"");assert.equal(le("Overheat","Causa dano sem reduzir o Sp. Atk."),"");
  assert.equal(le("Fleur Cannon","Reduz o Sp. Atk do usuário em 1 estágio."),"spa-1");
});
test("Substitute do alvo não perdoa quem usou",()=>{
  const mv=(name,d,c="Special")=>({name,type:"Fairy",category:c,power:c==="Status"?0:130,accuracy:null,alwaysHits:true,desc:d}),e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"4d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5});
  const m=(n,L)=>({name:n,types:["Normal"],level:50,stats:{hp:900,atk:100,def:100,spa:100,spd:100,spe:80},maxHp:900,moves:L});
  for(const [g,k,n] of [["Fleur Cannon","spa",-2],["Moonblast","spa",0]]){const b=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"A",team:[m("A",[mv(g,g==="Moonblast"?"30% de chance de reduzir o Sp. Atk do alvo em 1 estágio.":"")])]},p2:{id:"B",name:"B",team:[m("B",[mv("Splash","","Status")])]}});b.sides.p2.team[0].sub=300;
    e.submit(b,"p1",{kind:"move",idx:0});e.submit(b,"p2",{kind:"move",idx:0});e.resolve(b);assert.equal(e.stageTotal(e.activeState(b,"p1"),k),n,g);assert.equal(e.stageTotal(e.activeState(b,"p2"),k),0);assert.ok(b.sides.p2.team[0].sub<300);}
});
