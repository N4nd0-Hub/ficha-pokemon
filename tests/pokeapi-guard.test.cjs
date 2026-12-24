const test=require("node:test"),assert=require("node:assert/strict");
const {wrap,twin}=require("../scripts/pokeapi-guard-v8.js");
const U="https://pokeapi.co/api/v2/pokemon/seadra",BAD={status:200,message:"OK"},GOOD={id:117,name:"seadra"};
const fake=m=>{const calls=[];const f=async u=>{calls.push(u);return {ok:u in m,json:async()=>m[u]};};return {f:wrap(f),calls};};
test("resposta estragada: busca o endereço gêmeo, com ou sem barra",async()=>{
  assert.equal(twin(U+"?a=1"),U+"/?a=1");
  let x=fake({[U]:BAD,[U+"/"]:GOOD});assert.deepEqual(await (await x.f(U)).json(),GOOD);
  x=fake({[U]:GOOD,[U+"/"]:BAD});assert.deepEqual(await (await x.f(U+"/")).json(),GOOD);
});
test("resposta boa ou de outro site passa direto; as duas estragadas viram erro",async()=>{
  let x=fake({[U]:GOOD});assert.deepEqual(await (await x.f(U)).json(),GOOD);assert.equal(x.calls.length,1);
  x=fake({"https://outro/x":BAD});assert.deepEqual(await (await x.f("https://outro/x")).json(),BAD);
  x=fake({[U]:BAD,[U+"/"]:BAD});await assert.rejects((await x.f(U)).json());
});
