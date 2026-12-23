const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js");
const statDice=v=>({dice:v<50?0:v<=75?1:2,fixed:0}),powerToDice=p=>p<=40?"2d6":"6d6";
const E=(r=.4)=>create({statDice,powerToDice,typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>r});
const mk=(name,o={})=>({name,level:20,types:o.types||["Normal"],ability:o.ab||"",abilityText:"",gimmick:o.gim,stats:{hp:o.hp||200,atk:100,def:60,spa:100,spd:60,spe:o.spe||50},maxHp:o.hp||200,moves:o.moves||[HIT,SPLASH]});
const HIT={name:"Golpe",type:"Normal",category:"Physical",power:100,accuracy:null,desc:""},SPLASH={name:"Splash",type:"Normal",category:"Status",power:0,desc:"Nada acontece."};
const SR={name:"Stealth Rock",type:"Rock",category:"Status",power:0,accuracy:null,desc:"Espalha pedras no lado do oponente."},RAIN={name:"Rain Dance",type:"Water",category:"Status",power:0,accuracy:null,desc:"Invoca chuva por 5 turnos."},UP={name:"Howl",type:"Normal",category:"Status",power:0,accuracy:null,desc:"Aumenta Attack do usuário em 1 estágio."};
const go=(e,b,a,c={kind:"move",idx:1})=>{e.submit(b,"p1",{kind:"move",idx:a});if(e.canAct(b,"p2"))e.submit(b,"p2",c);return e.resolve(b);};
const start=(e,mine,foe,o={})=>e.newBattle({id:"t",format:6,endless:true,p1:{id:"a",name:"A",team:mine},p2:{id:"c",name:"Andar 1",team:foe},...o});
test("um andar atrás do outro na mesma batalha: turno, clima, pedras, estágios e Tera continuam",()=>{
  const e=E(),b=start(e,[mk("Eu",{spe:90,moves:[HIT,SR,RAIN,UP],gim:{teraType:"Water"}}),mk("Dois")],[mk("Rival",{hp:400})]);
  go(e,b,1);go(e,b,2);e.submit(b,"p1",{kind:"move",idx:3,gimmick:"tera"});e.submit(b,"p2",{kind:"move",idx:1});e.resolve(b);
  b.sides.p2.team[0].hp=1;const turn=b.turn,rain=b.weather.turns;const ev=go(e,b,0);
  assert.equal(b.phase,"clear");assert.equal(b.winner,null);assert.ok(!ev.some(x=>x.k==="end"));assert.equal(b.turn,turn+1);assert.equal(b.weather.turns,rain-1);
  const r=e.reinforce(b,{team:[mk("Novo",{hp:160})],name:"Andar 2"});
  assert.equal(b.phase,"choose");assert.equal(b.turn,turn+1);assert.equal(r[0].k,"reinforce");
  assert.equal(b.sides.p2.team[0].hp,160-20);assert.ok(b.sides.p2.hazards.rocks);assert.equal(b.weather.kind,"rain");
  assert.equal(e.stageTotal(e.activeState(b,"p1"),"atk"),1);assert.equal(b.teams.p1[0].tera,"Water");assert.equal(e.gimmickOptions(b,"p1").tera,"");
  assert.equal(b.sides.p1.active,0);go(e,b,1);assert.equal(b.turn,turn+2);
});
test("prêmios mexem direto no time e o treino para em +3",()=>{
  const e=E(),b=start(e,[mk("Eu",{spe:90}),mk("Dois")],[mk("Rival",{hp:1})]);
  assert.equal(e.aid(b,"heal"),null);go(e,b,0);const T=b.sides.p1.team;T[0].hp=50;T[1].hp=0;T[1].fainted=true;
  e.aid(b,"heal");assert.equal(T[0].hp,120);assert.equal(T[1].hp,0);
  e.aid(b,"revive",{idx:1});assert.deepEqual([T[1].hp,T[1].fainted],[100,false]);assert.equal(e.aid(b,"revive"),null);
  for(let i=0;i<3;i++)assert.ok(e.aid(b,"train"));assert.equal(e.aid(b,"train"),null);assert.equal(e.stageTotal(T[1],"spa"),3);
});
test("quem morreu junto escolhe substituto depois que o próximo chega; sem time, acaba",()=>{
  const REC={name:"Impacto",type:"Normal",category:"Physical",power:100,accuracy:null,desc:"O usuário sofre 100% do dano causado como recuo."};
  const e=E(),b=start(e,[mk("Eu",{spe:90,hp:5,moves:[REC,SPLASH]}),mk("Dois")],[mk("Rival",{hp:60})]);
  b.sides.p2.team[0].hp=9;go(e,b,0);assert.equal(b.phase,"clear");e.reinforce(b,{team:[mk("Novo")],name:"Andar 2"});
  assert.equal(b.phase,"switch");assert.ok(b.sides.p1.needSwitch);assert.ok(!b.sides.p2.needSwitch);e.submit(b,"p1",{kind:"switch",idx:1});e.resolve(b);assert.equal(b.phase,"choose");
  const c=start(e,[mk("Só",{spe:90,hp:5,moves:[REC]})],[mk("Rival",{hp:60})]);go(e,c,0);assert.equal(c.phase,"end");assert.equal(c.winner,"p2");
});
test("oponente que cai nas pedras ao entrar já conta como vencido",()=>{
  const e=E(),b=start(e,[mk("Eu",{spe:90})],[mk("Rival",{hp:1})]);b.sides.p2.hazards.rocks=true;go(e,b,0);
  const f=mk("Frágil",{hp:200});e.reinforce(b,{team:[f],name:"x"});assert.equal(b.phase,"choose");b.sides.p2.team[0].hp=1;go(e,b,0);
  const g={...mk("Um"),maxHp:1};g.stats.hp=1;e.reinforce(b,{team:[g],name:"y"});assert.equal(b.phase,"clear");
});
test("dupla: chefe com dois, depois os dois lados voltam a encher",()=>{
  const e=E(),b=start(e,[mk("A1",{spe:90}),mk("A2",{spe:80})],[mk("R1",{hp:1}),mk("R2",{hp:1})],{slots:2});
  e.submit(b,"p1",{kind:"move",idx:0,target:"p2"});e.submit(b,"p1b",{kind:"move",idx:0,target:"p2b"});for(const x of ["p2","p2b"])e.submit(b,x,{kind:"move",idx:1});e.resolve(b);
  assert.equal(b.phase,"clear");e.reinforce(b,{team:[mk("N1"),mk("N2")],name:"z"});assert.equal(b.phase,"choose");assert.deepEqual(e.posOf(b),["p1","p1b","p2","p2b"]);
  assert.ok(e.canAct(b,"p2b"));
});
test("batalha comum continua terminando",()=>{
  const e=E(),b=start(e,[mk("Eu",{spe:90})],[mk("Rival",{hp:1})],{endless:false});go(e,b,0);assert.equal(b.phase,"end");assert.equal(b.winner,"p1");
});
