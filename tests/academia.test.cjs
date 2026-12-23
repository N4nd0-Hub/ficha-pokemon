const test=require("node:test"),assert=require("node:assert");const {ACAD:A}=require("../scripts/chalet-work-v8.js");const H=36e5;
test("as aulas rendem de uma em uma e param no total",()=>{const q={got:1,req:5,step:4*H,start:0};assert.equal(A.done(q,3.9*H),0);assert.equal(A.done(q,4*H),1);assert.equal(A.done(q,999*H),4);assert.equal(A.end(q),16*H);});
test("receber no meio não muda a hora de terminar",()=>{const q={got:0,req:10,step:4*H,start:0},end=A.end(q),n=A.done(q,9*H);q.got+=n;q.start+=n*q.step;assert.equal(n,2);assert.equal(A.end(q),end);assert.deepEqual(A.next(q,9*H),{from:8*H,at:12*H,n:3});});
test("no telão a aula é mais curta que no tatame, e a reforma encurta a do tatame",()=>{assert.ok(A.step(1,true)<A.step(2)&&A.step(2)<A.step(1));assert.ok(A.need.tm<A.need.natural&&A.need.natural<A.need.rare&&A.need.abil<A.need.abilx);});
test("a próxima aula nunca passa da última",()=>{assert.equal(A.next({got:4,req:5,step:H,start:0},50*H).n,5);});
