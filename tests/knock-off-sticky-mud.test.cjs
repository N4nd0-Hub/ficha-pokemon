const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js");
const G=(name,type="Dark",category="Physical",power=65)=>({name,type,category,power,accuracy:null,alwaysHits:true,desc:""}),KO=G("Knock Off"),SW=G("Swift","Normal","Special",20),TK=G("Tackle","Normal","Physical",100);
const mon=(name,mv,o={})=>({name,types:["Normal"],level:40,stats:{hp:2000,atk:120,def:120,spa:60,spd:120,spe:80,...(o.stats||{})},maxHp:2000,moves:[mv],ability:o.ab||"",abilityText:o.tx||"",item:o.item?{name:o.item,description:""}:null});
const nova=(a,b,bA)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>Math.ceil(p/20)+"d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5}),s=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:[a,bA||mon("Banco",SW)]},p2:{id:"B",name:"Bia",team:[b,mon("Reserva",SW)]}});
  return {e,s,go(){e.submit(s,"p1",{kind:"move",idx:0});e.submit(s,"p2",{kind:"move",idx:0});return e.resolve(s);}};};
const hit=(E,p)=>E.find(x=>x.k==="hit"&&x.side===p);
test("Knock Off: Power dobra só enquanto o alvo segura item que pode sair",()=>{
  const n=item=>{const L=nova(mon("A",KO),mon("B",SW,{item})),E=L.go();return [hit(E,"p2").dice,L.s.sides.p2.team[0].itemGone,hit(L.go(),"p2").dice];};
  assert.deepEqual(n(""),[4,false,4]);assert.deepEqual(n("Leftovers"),[7,true,4]); // 65 → 4 dados, 130 → 7
  assert.deepEqual(n("Eviolite"),[7,true,4]);for(const x of ["Charizardite X","Gardevoirite","Normalium Z"])assert.deepEqual(n(x),[4,false,4],x);
});
test("Sticky Mud: o Knock Off bate dobrado, mas o item fica",()=>{
  const L=nova(mon("A",KO),mon("Tartusk",SW,{ab:"Sticky Mud",item:"Black Sludge"})),E=L.go();assert.equal(hit(E,"p2").dice,7);assert.equal(L.s.sides.p2.team[0].itemGone,false);assert.ok(E.some(x=>x.k==="ability"&&/não deixou soltar/.test(x.text||"")));
  for(const m of [G("Trick","Psychic","Status",0),G("Thief","Dark","Physical",60)]){const Q=nova(mon("A",m),mon("Tartusk",SW,{ab:"Sticky Mud",item:"Black Sludge"}));Q.go();assert.equal(Q.s.teams.p2[0].item.name,"Black Sludge");assert.equal(Q.s.sides.p2.team[0].itemGone,false);assert.ok(!Q.s.teams.p1[0].item);}
});
test("Sticky Mud: contato prende por 2 turnos e tira 1 dado dos golpes físicos; em Elegoop o dado volta antes",()=>{
  for(const [nome,dados] of [["Tartusk",[5,4,4,5]],["Elegoop",[5,4,5,5]]]){
    const L=nova(mon("A",TK),mon(nome,SW,{ab:"Sticky Mud"})),d=[],pode=[];
    for(let i=0;i<4;i++){L.s.teams.p1[0].moves[0]={...L.s.teams.p1[0].moves[0]};pode.push(!L.e.view(L.s,"p1").trapped);
      if(i===1)L.s.teams.p2[0].abil={...L.s.teams.p2[0].abil,tar:null};d.push(hit(L.go(),"p2").dice);}
    assert.deepEqual(pode,[true,false,false,true],nome);assert.deepEqual(d,dados.map(x=>x+(hit(nova(mon("A",TK),mon("X",SW)).go(),"p2").dice-5)),nome);}
  const L=nova(mon("A",TK),mon("Tartusk",SW,{ab:"Sticky Mud"}));L.go();L.e.submit(L.s,"p1",{kind:"switch",idx:1});assert.equal(L.s.sides.p1.pending,null);
  const E=nova(mon("A",SW),mon("Tartusk",SW,{ab:"Sticky Mud"}));E.go();assert.equal(E.e.view(E.s,"p1").trapped,false);
});
test("Sticky Mud: outro contato reinicia a duração, sem somar",()=>{const L=nova(mon("A",TK),mon("Tartusk",SW,{ab:"Sticky Mud"}));for(let i=0;i<4;i++)L.go();assert.deepEqual(L.e.view(L.s,"p1").tar,{dmg:2,trap:2});});
test("Elegoop com apelido é reconhecido pelo texto",()=>{assert.equal(R.parseAbility("Sticky Mud","O item segurado por Elegoop…").tar.dmg,1);assert.equal(R.parseAbility("Sticky Mud","").tar.dmg,2);});
