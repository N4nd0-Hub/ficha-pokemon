"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),F=require("../scripts/ficha-parcial-v8.js");
/* o mesmo que a função hh_player_patch faz na nuvem */
const nuvem=(s,m)=>{const v=new Map(s.pokemon.map(p=>[p.id,p])),o={...s};for(const k of m.del)delete o[k];Object.assign(o,m.top);{o.pokemon=(m.ordem||s.pokemon.map(p=>p.id)).map(id=>m.mons[id]||v.get(id));}return o;};
const ficha=()=>({pokemon:[{id:"a",hp:1},{id:"b",hp:2},{id:"c",hp:3}],trainer:{money:5},velho:1});
test("sobe só o que mudou e a nuvem fica igual à ficha",()=>{
  const s=ficha(),b=F.corta(s),n=structuredClone(s);n.pokemon[1].hp=9;let m=F.muda(b,F.corta(n));
  assert.deepEqual([Object.keys(m.mons),m.top,m.del,m.nada,m.ordem],[["b"],{},[],false,null]);assert.deepEqual(nuvem(s,m),n);
  n.pokemon=[{id:"d",hp:4},n.pokemon[2],n.pokemon[0]];n.trainer.money=7;delete n.velho;n.novo=null;m=F.muda(b,F.corta(n));assert.deepEqual(Object.keys(m.mons),["d"]);assert.deepEqual(nuvem(s,m),n);
  assert.equal(F.muda(b,F.corta(ficha())).nada,true);
  const t=ficha();t.pokemon.reverse();m=F.muda(b,F.corta(t));assert.deepEqual([Object.keys(m.mons),nuvem(s,m)],[[],t]);
  const z=ficha();z.pokemon=[];assert.deepEqual(nuvem(s,F.muda(b,F.corta(z))),z);
});
test("sem base, com id repetido ou sem id, vai a ficha inteira",()=>{
  const a=F.corta(ficha());assert.equal(F.muda(null,a),null);const d=ficha();d.pokemon[1].id="a";assert.equal(F.muda(a,F.corta(d)),null);d.pokemon[1].id=undefined;assert.equal(F.muda(a,F.corta(d)),null);assert.deepEqual(F.junta(a),ficha());
});
