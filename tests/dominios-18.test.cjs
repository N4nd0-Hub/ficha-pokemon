const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const {create}=require("../scripts/arena-engine-v7.js"),R=require("../scripts/arena-rules-v7.js");
const mv=(name,type,category,power,desc="",accuracy=null)=>({name,type,category,power,accuracy,alwaysHits:accuracy==null,desc});
const nada=mv("Splash","Normal","Status",0,"Nada."),tack=mv("Tackle","Normal","Physical",40,"",100);
const IM={"Normal>Ghost":0,"Fighting>Ghost":0,"Ghost>Normal":0,"Dragon>Fairy":0,"Ground>Flying":0};
const mon=(name,types,moves=[nada],ability="",stats={},x={})=>({name,types,ability,abilityText:"",level:50,stats:{hp:400,atk:80,def:80,spa:80,spd:80,spe:80,...stats},maxHp:stats.hp||400,moves,...x});
const mk=(a,b,rand=()=>.5,f=6)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"2d6",typeMultiplier:(t,D)=>D.reduce((m,d)=>m*(IM[t+">"+d]??1),1),normalizeType:x=>x,rand});return {e,bt:e.newBattle({id:"t",format:f,damage:"matrix",p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b}})};};
const M=i=>({kind:"move",idx:i||0}),S=i=>({kind:"switch",idx:i}),go=(o,a,b)=>{o.e.submit(o.bt,"p1",a);o.e.submit(o.bt,"p2",b);return o.e.resolve(o.bt);},hit=(ev,s)=>ev.find(x=>x.k==="hit"&&x.side===s);
test("são 18 Domínios, um por tipo, e o motor conhece todos com o mesmo nome",()=>{
  const w={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../scripts/domains-v8.js"),"utf8"),{window:w});assert.equal(w.HH_DOMAINS.length,18);assert.equal(new Set(w.HH_DOMAINS.map(d=>d.type)).size,18);
  for(const d of w.HH_DOMAINS){const D=R.parseAbility(d.name,d.description).domain;assert.ok(D,d.name);assert.equal(D.name,d.domain);assert.equal(D.type,d.type);if(d.type!=="Rock")assert.equal(D.powerPct,30);}
});
test("Igualdade: zera estágios, só Normal tem STAB e Normal acerta Ghost",()=>{
  const fire=mv("Ember","Fire","Special",40,"",100),dance=mv("Swords Dance","Normal","Status",0,"Aumenta o Attack do usuário em 2 estágios.");
  const o=mk([mon("A",["Normal"]),mon("N",["Normal"],[tack],"Common Ground")],[mon("G",["Ghost","Fire"],[dance,fire])]);
  go(o,M(),M(0));assert.equal(o.e.stageTotal(o.bt.sides.p2.team[0],"atk"),2);go(o,S(1),M(1));assert.equal(o.e.stageTotal(o.bt.sides.p2.team[0],"atk"),0);
  const ev=go(o,M(0),M(1));assert.ok(hit(ev,"p2").amount>0);assert.ok(hit(ev,"p2").stab);assert.ok(!hit(ev,"p1").stab);
});
test("Arena: atravessa Protect, segura o Attack e ganha estágio ao derrubar",()=>{
  const prot=mv("Protect","Normal","Status",0,"Protege o usuário neste turno."),growl=mv("Growl","Normal","Status",0,"Reduz o Attack do alvo em 1 estágio."),beam=mv("Aura Sphere","Fighting","Special",80);
  let o=mk([mon("L",["Fighting"],[tack,beam,nada],"Champion's Ring",{spe:1})],[mon("X",["Normal"],[prot,growl],"",{spe:200}),mon("Y",["Normal"])]);
  assert.ok(hit(go(o,M(0),M(0)),"p2")?.amount>0);go(o,M(2),M(1));assert.equal(o.e.stageTotal(o.bt.sides.p1.team[0],"atk"),0);
  o.bt.sides.p2.team[0].hp=1;go(o,M(0),M(1));assert.equal(o.e.stageTotal(o.bt.sides.p1.team[0],"atk"),1);
  o=mk([mon("L",["Fighting"],[beam],"Champion's Ring",{spe:1})],[mon("X",["Normal"],[prot],"",{spe:200})]);assert.ok(!hit(go(o,M(0),M(0)),"p2"),"golpe especial não atravessa");
});
test("Terra Partida: Ground acerta quem voa, trocar custa 1/8 e não há Terrain",()=>{
  const eq=mv("Earthquake","Ground","Physical",100,"",100),ter=mv("Electric Terrain","Electric","Status",0,"Cria Electric Terrain por 5 turnos.");
  const o=mk([mon("T",["Ground"],[eq,nada],"Worldbreaker")],[mon("V",["Flying"],[ter,eq]),mon("W",["Normal"])]);
  assert.ok(hit(go(o,M(0),M(0)),"p2").amount>0);assert.equal(o.bt.terrain||null,null);go(o,M(1),S(1));assert.equal(o.bt.sides.p2.team[1].hp,350);
  const p=mk([mon("T",["Flying"],[nada],"Worldbreaker")],[mon("V",["Ground"],[eq])]);assert.ok(hit(go(p,M(),M()),"p1").immune,"o lado do dono continua imune");
});
test("Almas: inimigo não se cura, Ghost acerta Normal e derrubar o dono custa 3/4 do HP",()=>{
  const rec=mv("Recover","Normal","Status",0,"Recupera 50% do HP."),ball=mv("Shadow Ball","Ghost","Special",80,"",100);
  const o=mk([mon("F",["Ghost"],[ball,nada,rec],"Phantom Requiem"),mon("R",["Ghost"])],[mon("X",["Normal"],[rec,mv("Bite","Dark","Physical",60)])]);const x=o.bt.sides.p2.team[0],f=o.bt.sides.p1.team[0];
  x.hp=200;go(o,M(1),M(0));assert.equal(x.hp,200);f.hp=100;go(o,M(2),M(0));assert.ok(f.hp>100,"o dono se cura");assert.ok(hit(go(o,M(0),M(0)),"p2").amount>0);
  x.hp=200;f.hp=1;go(o,M(1),M(1));assert.ok(f.fainted);assert.equal(x.hp,50);
});
test("Dragão: Fairy perde a imunidade, ataque +30% só do dono e quem entra perde estágios",()=>{
  const claw=mv("Dragon Claw","Dragon","Physical",80,"",100),o=mk([mon("D",["Dragon"],[claw,nada],"Draconic Sovereignty")],[mon("X",["Dragon"]),mon("Y",["Fairy"])]);
  assert.equal(o.e.effStat(o.bt,"p1","atk"),104);assert.equal(o.e.effStat(o.bt,"p2","atk"),80);go(o,M(1),S(1));const y=o.bt.sides.p2.team[1];assert.equal(o.e.stageTotal(y,"atk"),-1);assert.equal(o.e.stageTotal(y,"spa"),-1);assert.equal(hit(go(o,M(0),M(0)),"p2").mult,1);
});
test("Fortaleza: sem crítico, −1 QD e quem encosta perde 1/8",()=>{
  const o=mk([mon("S",["Steel"],[nada],"Iron Citadel")],[mon("X",["Fire"],[tack])],()=>0),ev=go(o,M(),M()),h=hit(ev,"p1");assert.ok(!h.crit);assert.ok(h.notes.some(n=>/Fortaleza/.test(n)));assert.equal(o.bt.sides.p2.team[0].hp,350);
});
test("Conto de Fadas: o time não pega status, o inimigo pode ficar encantado e Dragon cai pela metade",()=>{
  let r=.9;const wisp=mv("Will-O-Wisp","Fire","Status",0,"Queima o alvo (Burn)."),o=mk([mon("A",["Normal"]),mon("Z",["Fairy"],[nada],"Fairytale Court")],[mon("X",["Fire"],[wisp])],()=>r);
  go(o,M(),M());assert.equal(o.bt.sides.p1.team[0].status,"brn");go(o,S(1),M());assert.equal(o.bt.sides.p1.team[1].status,null);
  r=.1;assert.ok(go(o,M(),M()).some(q=>q.k==="cant"&&q.reason==="charm"&&q.side==="p2"));
});
test("a prévia do dano e a escolha do computador usam os tipos que contam no Domínio",()=>{assert.deepEqual(R.domainTypes("dragon","Dragon",["Fairy","Steel"],true),["Steel"]);assert.deepEqual(R.domainTypes("ground","Ground",["Flying"],false),["Flying"]);});
test("cada Domínio tem cenário, faixa de abertura, resumo e dica",()=>{
  const L=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"),w={document:{}},css=L("styles/field-fx-v8.css"),fx=L("scripts/field-fx-v8.js"),on=L("scripts/arena-online-v7.js"),ab=L("scripts/arena-fx-v7.js");vm.runInNewContext(L("scripts/domain-scenes-v8.js"),{window:w,document:{}});
  assert.equal(w.hhDominioCena.tipos.length,18);for(const k of w.hhDominioCena.tipos){if(k!=="fire"){assert.ok(css.includes(".dom-"+k),k);assert.ok(css.includes(".k-"+k),k);assert.ok(fx.includes(`"domain-${k}"`),k);}assert.ok(new RegExp(`\\b${k}:\\{ico:`).test(on),k);assert.ok(new RegExp(`\\b${k}:\\{t:"`).test(ab),k);}
});
