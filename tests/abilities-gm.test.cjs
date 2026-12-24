const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js");
const mv=(name,type,category,power,desc="",o={})=>({name,type,category,power,accuracy:null,alwaysHits:true,desc,...o});
const mon=(name,o={})=>({name,types:["Normal"],ability:"",abilityText:"",level:50,maxHp:o.hp||900,moves:[mv("Soco","Normal","Physical",60),mv("Raio","Normal","Special",60),mv("Onda","Water","Special",60),mv("Leer","Normal","Status",0,"Reduz a Defense do alvo em 1 estágio."),mv("Splash","Normal","Status",0)],...o,stats:{hp:o.hp||900,atk:100,def:60,spa:100,spd:60,spe:80,...(o.stats||{})}});
const S=M=>({kind:"move",idx:M}),SW=i=>({kind:"switch",idx:i});
function mk(a,b,o={}){let rnd=o.rand??.5;const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"6d6",typeMultiplier:o.mult||(()=>1),normalizeType:x=>x,rand:()=>rnd});
  const bt=e.newBattle({id:"t",format:6,damage:o.damage,slots:o.slots,deep:o.deep,p1:{id:"A",name:"Ana",team:a},p2:{id:"B",name:"Beto",team:b}});
  return {e,bt,set:r=>rnd=r,go(x,y){e.submit(bt,"p1",x);e.submit(bt,"p2",y);return e.resolve(bt);},st:s=>e.activeState(bt,s),stage:(s,k)=>e.stageTotal(e.activeState(bt,s),k)};}
const hit=(ev,side)=>ev.find(x=>x.k==="hit"&&x.side===side);
const D=["classic","matrix"];
test("Toxic Aura: envenena ao começar, ao voltar e respeita imunidade de tipo",()=>{
  const bub=o=>mon("Bubill",{types:["Poison","Flying"],ability:"Toxic Aura",...o});
  let o=mk([bub()],[mon("X")]);assert.equal(o.st("p2").status,"psn");
  o=mk([bub()],[mon("X",{types:["Steel"]})]);assert.equal(o.st("p2").status,null);
  o=mk([mon("Y"),bub()],[mon("X")]);assert.equal(o.st("p2").status,null);o.go(SW(1),S(4));assert.equal(o.st("p2").status,"psn");
});
test("Toxic Aura: na dupla pega os dois inimigos e nenhum aliado",()=>{
  const o=mk([mon("Bubill",{types:["Poison"],ability:"Toxic Aura"}),mon("Y")],[mon("X"),mon("Z")],{slots:2});
  assert.deepEqual(["p2","p2b","p1b"].map(x=>o.st(x).status),["psn","psn",null]);
});
for(const damage of D){
  test(`Sand Core (${damage}): só abaixo de 50%, −1 dado e Defense não cai, até depois de curar e trocar`,()=>{
    const o=mk([mon("Unstown",{ability:"Sand Core"}),mon("Y")],[mon("X")],{damage});
    const full=hit(o.go(S(4),S(0)),"p1");o.st("p1").hp=450;
    assert.equal(o.go(S(4),S(3)).some(x=>x.k==="stage"&&x.blocked),false,"exatos 50% não ativa");
    o.st("p1").hp=449;o.st("p1").stages=[];o.go(S(4),S(4));assert.equal(o.st("p1").used.sandCore,true);
    o.st("p1").hp=900;o.go(SW(1),S(4));o.go(SW(0),S(4));
    const low=hit(o.go(S(4),S(0)),"p1");assert.equal(low.dice,full.dice-1);
    o.go(S(4),S(3));assert.equal(o.stage("p1","def"),0);
  });
  test(`Pressure Reef (${damage}): +1 Defense só em golpe físico; Water +1 dado na chuva e em água profunda`,()=>{
    const k={ability:"Pressure Reef",types:["Normal"]};
    let o=mk([mon("Kabuto",k)],[mon("X")],{damage});o.go(S(4),S(1));assert.equal(o.stage("p1","def"),0);o.go(S(4),S(0));assert.equal(o.stage("p1","def"),1);
    const dry=hit(o.go(S(2),S(4)),"p2").dice;
    const deep=mk([mon("Kabuto",k)],[mon("X")],{damage,deep:true});assert.equal(hit(deep.go(S(2),S(4)),"p2").dice,dry+1);
    const rain=a=>{const r=mk([mon("K",a)],[mon("X")],{damage});r.bt.weather={kind:"rain",turns:5};return hit(r.go(S(2),S(4)),"p2").dice;};assert.equal(rain(k),rain({})+1);
  });
  test(`Battle Armor (${damage}): sem crítico, −5 no super efetivo, metade dos dados só no 1º físico`,()=>{
    const k={ability:"Battle Armor"};
    let o=mk([mon("Kabuto",k)],[mon("X")],{damage});
    o.go(S(4),S(1));assert.ok(!o.st("p1").used.plate,"especial não gasta");
    const a=hit(o.go(S(4),S(0)),"p1"),c=hit(o.go(S(4),S(0)),"p1");assert.equal(a.dice,Math.floor(c.dice/2));
    o=mk([mon("Kabuto",k)],[mon("X")],{damage,rand:0});assert.equal(hit(o.go(S(4),S(1)),"p1").crit,false);
    o=mk([mon("Outro")],[mon("X")],{damage,rand:0});assert.equal(hit(o.go(S(4),S(1)),"p1").crit,true);
    const se=x=>hit(mk([mon("K",x)],[mon("X")],{damage,mult:()=>2}).go(S(4),S(1)),"p1").amount;assert.equal(se(k),se({})-5);
  });
}
