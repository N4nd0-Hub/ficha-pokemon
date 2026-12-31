/* Todas as Berries: seguradas na Arena, pela Mochila e na captura */
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs");
const {create}=require("../scripts/arena-engine-v7.js"),{interpret}=require("../scripts/item-rules-v7.js"),I=require("../scripts/itens-uso-v8.js");
const app=fs.readFileSync(__dirname+"/../scripts/app-core.js","utf8"),m0="const POKEAPI_ITEM_CATALOG=",li=app.slice(app.indexOf(m0)+m0.length,app.indexOf("\n",app.indexOf(m0)));
const CAT=JSON.parse(li.slice(0,li.lastIndexOf("]")+1)),B=new Map(CAT.filter(x=>x.apiName.endsWith("-berry")).map(x=>[x.apiName.slice(0,-6),{...x,description:I.texto(x.apiName,x)||x.description}]));
function luta(item,{def={},mv,hp=200,own,usa}={}){
  const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:p=>p?"1d6":"—",typeMultiplier:(t,d)=>d.includes("X"+t)?2:1,normalizeType:x=>x,rand:()=>.5});
  const M=(name,x)=>({name,types:["Normal"],stats:{hp:200,atk:60,def:60,spa:60,spd:60,spe:80},maxHp:200,moves:[mv||{name:"Hit",type:"Normal",category:"Physical",power:40,accuracy:100}],...x});
  const b=e.newBattle({id:"f",format:6,items:!!usa,p1:{id:"A",name:"A",team:[M("A",{stats:{hp:200,atk:60,def:60,spa:60,spd:60,spe:200}})]},p2:{id:"B",name:"B",team:[M("B",{...(usa?{}:{item}),moves:own||[{name:"Splash",type:"Normal",category:"Status",power:0,accuracy:100}],...def})]}});
  const s=e.activeState(b,"p2");s.hp=hp;if(usa)b.sides.p2.items=true;const ev=[];
  e.submit(b,"p1",{kind:"move",idx:0});e.submit(b,"p2",usa?{kind:"item",target:0,name:item.name,effect:usa}:{kind:"move",idx:0});ev.push(...e.resolve(b));return {e,b,s,ev,gastou:!!s.itemGone,st:k=>e.stageTotal(s,k)};
}
const golpe=(type,category="Physical",desc="")=>({name:"Hit",type,category,power:category==="Status"?0:40,accuracy:100,desc});
test("curam o status certo",()=>{for(const [n,d] of [["cheri","Deixa o alvo Paralisado."],["chesto","Puts the target to sleep."],["pecha","Deixa o alvo Envenenado."],["rawst","Deixa o alvo Queimado."],["aspear","Congela o alvo."],["persim","Confuses the target."],["lum","Deixa o alvo Queimado."]]){const r=luta(B.get(n),{mv:golpe(n==="aspear"?"Ice":"Psychic",/^(aspear|cheri|pecha|rawst|lum)$/.test(n)?"Special":"Status",d)});assert.ok(r.gastou&&!r.s.status&&!r.s.cnf,n);}});
test("as 18 de resistência cortam o dano e são gastas",()=>{let n=0;for(const [k,x] of B)if(x.category==="type-protection"){const t=/golpe (\w+)/.exec(x.description)[1];assert.ok(luta(x,{mv:golpe(t),def:{types:["X"+t]}}).gastou,k);n++;}assert.equal(n,18);});
test("HP baixo: curas, estágios, crítico, mira e vez",()=>{for(const n of ["oran","sitrus","figy","wiki","mago","aguav","iapapa"])assert.ok(luta(B.get(n),{hp:100}).ev.some(x=>x.k==="heal"),n);
  for(const [n,k] of [["liechi","atk"],["ganlon","def"],["salac","spe"],["petaya","spa"],["apicot","spd"]])assert.equal(luta(B.get(n),{hp:50}).st(k),1,n);
  assert.ok(luta(B.get("starf"),{hp:50}).gastou);assert.ok(luta(B.get("micle"),{hp:50}).s.nextAcc>0||luta(B.get("micle"),{hp:50}).gastou);assert.ok(luta(B.get("custap"),{hp:50}).gastou);});
test("Lansat só dá crítico depois de comida",()=>{const a=luta(B.get("lansat"),{hp:200}),b=luta(B.get("lansat"),{hp:50});assert.equal(a.gastou,false);assert.ok(!a.s.crit&&!interpret(B.get("lansat")).battle.crit);assert.equal(b.s.crit,2);});
test("frutas de sabor confundem quem não gosta",()=>{const c=(n,x)=>luta(B.get(n),{hp:100,def:{natMinus:x}}).ev.some(e=>e.st==="cnf");for(const [n,k] of [["figy","atk"],["wiki","spa"],["mago","spe"],["aguav","spd"],["iapapa","def"]]){assert.ok(c(n,k),n);assert.ok(!c(n,"hp"),n);}});
test("Leppa e Hopo devolvem o uso do golpe de cura",()=>{for(const n of ["leppa","hopo"]){const r=luta(B.get(n),{hp:60,own:[{name:"Rest",type:"Psychic",category:"Status",power:0,accuracy:100}]});assert.ok(r.gastou,n);assert.equal(r.s.curas.rest,0);}});
test("reagem ao golpe: Enigma, Jaboca, Rowap, Kee e Maranga",()=>{assert.ok(luta(B.get("enigma"),{mv:golpe("Fire"),def:{types:["XFire"]},hp:120}).gastou);assert.ok(luta(B.get("jaboca")).gastou);assert.ok(luta(B.get("rowap"),{mv:golpe("Normal","Special")}).gastou);assert.equal(luta(B.get("kee")).st("def"),1);assert.equal(luta(B.get("maranga"),{mv:golpe("Normal","Special")}).st("spd"),1);});
test("pela Mochila, na batalha",()=>{const u=n=>luta(B.get(n),{usa:I.arena(n+"-berry"),hp:100});assert.equal(u("lansat").s.crit,2);assert.equal(u("kee").st("def"),1);assert.ok(u("enigma").ev.some(x=>x.k==="item"&&!x.fail));for(const n of ["micle","custap"])assert.ok(u(n).ev.some(x=>x.k==="info"),n);
  const s=luta(B.get("starf"),{usa:{kind:"randomStage",amount:2},hp:200});assert.equal(["atk","def","spa","spd","spe"].reduce((a,k)=>a+s.st(k),0),2);});
test("toda Berry serve para alguma coisa",()=>{for(const [n,x] of B){const g=I.spec(x.apiName,x)||I.arena(x.apiName)||I.FRUTA_CAP[x.apiName]||x.automation||Object.keys(interpret(x).battle||{}).length;assert.ok(g,n);assert.doesNotMatch(x.description,/Sem efeito|registrado/,n);}});
