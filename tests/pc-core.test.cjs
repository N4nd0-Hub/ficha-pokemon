const test=require("node:test"),assert=require("node:assert/strict");
const C=require("../scripts/pc-core-v8.js");
const mk=(t,b)=>({trainer:{},pokemon:[...Array.from({length:t},(_,i)=>({id:"t"+i,name:"T"+i,level:i,storageGroup:"team"})),...Array.from({length:b},(_,i)=>({id:"b"+i,name:"B"+String(i).padStart(2,"0"),level:i%7,storageGroup:"box"}))]});
const ids=st=>C.team(st).map(p=>p.id).join(" ");
const at=(st,b,s)=>C.layout(st)[b][s]?.id;
test("ficha antiga ganha lugares na ordem e nada se perde",()=>{
  const st=mk(2,65),g=C.layout(st);assert.equal(C.boxes(st).length,3);assert.equal(g.flat().filter(Boolean).length,65);
  assert.equal(at(st,0,0),"b0");assert.equal(at(st,2,4),"b64");
});
test("lugares fixos: tirar um não puxa os outros; repetido ou inválido vai para o primeiro livre",()=>{
  const st=mk(1,4);C.layout(st);C.place(st,st.pokemon.find(p=>p.id==="b1"),{b:1,s:7});
  assert.equal(at(st,0,1),undefined);assert.equal(at(st,0,2),"b2");assert.equal(at(st,1,7),"b1");
  st.pokemon.push({id:"n",storageGroup:"box",pc:{b:0,s:2}},{id:"m",storageGroup:"box",pc:{b:99,s:0}});
  assert.equal(at(st,0,2),"b2");assert.equal(at(st,0,1),"n");assert.equal(at(st,0,4),"m");
});
test("trocas entre equipe e caixa mantêm a posição",()=>{
  const st=mk(6,2);C.layout(st);const P=i=>st.pokemon.find(p=>p.id===i);
  assert.equal(C.place(st,P("b0"),{team:6}).ok,false);
  C.place(st,P("b0"),{team:2});assert.equal(ids(st),"t0 t1 b0 t3 t4 t5");assert.equal(at(st,0,0),"t2");
  C.place(st,P("t4"),{b:0,s:1});assert.equal(ids(st),"t0 t1 b0 t3 b1 t5");assert.equal(at(st,0,1),"t4");
  C.place(st,P("t0"),{team:5});assert.equal(ids(st),"t5 t1 b0 t3 b1 t0");
  C.place(st,P("t5"),{b:0,s:9});assert.equal(ids(st),"t1 b0 t3 b1 t0");assert.equal(at(st,0,9),"t5");
  assert.equal(st.pokemon.length,8);
});
test("ordenar e desfazer; juntar fecha buracos; caixa cheia recusa",()=>{
  const st=mk(1,5);C.layout(st);const P=i=>st.pokemon.find(p=>p.id===i);C.place(st,P("b0"),{b:0,s:20});
  const undo=C.sort(st,"level",0);assert.equal(at(st,0,0),"b4");undo();assert.equal(at(st,0,20),"b0");
  C.sort(st,"pack",0);assert.equal(at(st,0,4),"b0");
  const f=mk(1,31);C.layout(f);assert.equal(C.place(f,f.pokemon[0],{b:0}).ok,false);assert.equal(C.place(f,f.pokemon[0],{b:1}).ok,true);assert.equal(at(f,1,1),"t0");
});
test("remover caixa: só vazia, e as outras andam",()=>{
  const st=mk(1,2);C.layout(st);C.place(st,st.pokemon[1],{b:2,s:3});
  assert.equal(C.removeBox(st,0),false);assert.equal(C.removeBox(st,1),true);assert.equal(at(st,1,3),"b0");
});
