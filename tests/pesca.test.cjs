const test=require("node:test"),assert=require("node:assert");const L=require("../scripts/loot-v8.js"),F=L.FISH;
test("pesca: gasta Vida e as chances fecham a conta",()=>{assert.ok(F.vida>=1);assert.ok(F.mon+F.item+F.bota<1);assert.ok(F.chale<1);});
test("pesca: um achado por vez, e raro continua raro mesmo com píer e farol",()=>{let re=0;const N=12000;for(let i=0;i<N;i++){const r=L.roll({source:"fish",luck:F.pier+F.farolN});assert.equal(r.n,1);if("re".includes(r.tier))re++;}assert.ok(re/N<.24,String(re/N));});
