const test=require("node:test"),assert=require("node:assert");const K=require("../scripts/playtime-v8.js");
test("soma no lugar certo e zera só o de hoje na virada",()=>{const t={};K.add(t,"av",5,"a");K.add(t,"ch",7,"a");K.add(t,"av",5,"b");assert.deepEqual(t,{d:"b",hav:5,hch:0,av:10,ch:7});});
test("computador que dormiu não vira horas de jogo; valor estragado vira zero",()=>{const t={av:"x"};K.add(t,"av",9000,"a");assert.equal(t.av,K.MAX);K.add(t,"",50,"a");assert.equal(t.av,K.MAX);});
test("texto do tempo",()=>{assert.equal(K.text(59),"0 min");assert.equal(K.text(3900),"1h05");assert.equal(K.text(36e4),"100h00");});
