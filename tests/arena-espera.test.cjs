const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {create}=require("../scripts/arena-engine-v7.js");
const w={};vm.runInNewContext(fs.readFileSync(require.resolve("../scripts/arena-survival-v7.js"),"utf8"),{window:w,setTimeout,clearTimeout,AbortController,Math,Number,console,fetch:()=>{}});const S=w.hhArenaSurvival;
const R={typeMultiplier:()=>1,normalizeType:x=>x},eng=()=>create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"2d6",...R,rand:Math.random});
const mv=(name,category)=>({name,type:"Normal",category,power:40,accuracy:90,desc:""}),mon=(name,item)=>({name,types:["Normal"],ability:"",abilityText:"",stats:{hp:900,atk:60,def:60,spa:60,spd:60,spe:80},maxHp:900,moves:["A","B","C","D"].map((n,i)=>mv(n,i%2?"Physical":"Special")),item});
test("oponente com Choice Band ou Specs sempre repete o golpe preso, e a luta não trava",()=>{
  for(const [name,description] of [["Choice Band","Segurado: Attack ×1,5 (sobe a Qualidade e, com ela, a QD). Depois de escolher um golpe, fica preso nele enquanto segurar o item."],["Choice Specs","Segurado: Sp.Atk ×1,5 (sobe a Qualidade e, com ela, a QD). Depois de escolher um golpe, fica preso nele enquanto segurar o item."]]){
    const e=eng(),b=e.newBattle({id:"t",format:6,p1:{id:"a",name:"A",team:[mon("X")]},p2:{id:"b",name:"B",team:[mon("Y",{name,apiName:name.toLowerCase().replace(" ","-"),description})]}});let locked=0;
    for(let i=0;i<25&&b.phase==="choose";i++){assert.equal(e.submit(b,"p1",{kind:"move",idx:0}),false);const a=S.choose(b,e,"p2",R),lk=e.view(b,"p2").lock;if(lk!=null){locked++;assert.equal(a.idx,lk);}assert.equal(e.submit(b,"p2",a),true,`${name}, rodada ${i}`);e.resolve(b);}
    assert.ok(locked>0,`${name} prendeu o golpe`);}
});
test("um erro no meio do turno devolve a escolha para os dois lados",()=>{const e=eng(),b=e.newBattle({id:"t",format:6,p1:{id:"a",name:"A",team:[mon("X")]},p2:{id:"b",name:"B",team:[mon("Y")]}});e.submit(b,"p1",{kind:"move",idx:0});e.submit(b,"p2",{kind:"move",idx:0});e.recover(b);assert.equal(b.phase,"choose");assert.ok(e.canAct(b,"p1")&&e.canAct(b,"p2"));});
