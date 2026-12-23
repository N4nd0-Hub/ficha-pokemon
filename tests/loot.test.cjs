const test=require("node:test"),assert=require("node:assert"),fs=require("node:fs"),path=require("node:path");
const L=require("../scripts/loot-v8.js"),core=fs.readFileSync(path.join(__dirname,"../scripts/app-core.js"),"utf8");
test("achados: todo item das tabelas existe no catálogo do site",()=>{const miss=L.all().filter(s=>!core.includes(`"apiName":"${s}"`));assert.deepEqual(miss,[]);});
test("achados: bem variados e sem repetir os últimos",()=>{
  for(const region of Object.keys(L.REGION)){const seen=new Set();for(let i=0;i<600;i++)seen.add(L.roll({source:"ground",region}).slug);assert.ok(seen.size>60,`${region}: ${seen.size}`);}
  const last=[];let rep=0;for(let i=0;i<400;i++){const x=L.roll({region:"nerona",avoid:last});if(last.includes(x.slug))rep++;last.push(x.slug);if(last.length>8)last.shift();}assert.ok(rep<12,`repetidos ${rep}`);
});
test("achados: sorte e fonte melhoram a raridade",()=>{const f=o=>{let n=0;for(let i=0;i<6000;i++)if("re".includes(L.roll(o).tier))n++;return n/6000;};const g=f({source:"ground"}),l=f({source:"ground",luck:1}),b=f({source:"boss"});assert.ok(l>g*1.2,`${g} ${l}`);assert.ok(b>.6);assert.ok(g<.16);});
