const test=require("node:test"),assert=require("node:assert");
const B=require("../scripts/bolas-v8.js"),b=(s,c)=>B.calc(s,c).bonus;
test("bolas de Apricorn têm taxa própria",()=>{
  assert.equal(b("fast-ball",{vel:120}),50);assert.equal(b("fast-ball",{vel:99}),0);
  assert.deepEqual([10,12,15,20,40].map(m=>b("level-ball",{level:10,myLevel:m})),[0,20,35,45,60]);
  assert.equal(b("lure-ball",{pesca:true}),55);assert.equal(b("lure-ball",{agua:true}),0);
  assert.deepEqual([50,100,200,300,0].map(p=>b("heavy-ball",{peso:p})),[-10,35,45,60,0]);
  assert.equal(b("love-ball",{nome:"mr-mime",meu:"Mr. Mime"}),60);assert.equal(b("love-ball",{nome:"",meu:""}),0);
  assert.equal(b("moon-ball",{nome:"Nidoran♀"}),55);assert.equal(b("moon-ball",{nome:"Pikachu"}),0);
  assert.equal(B.feliz("friend-ball"),200);
});
test("condição: automática, ou marcada à mão",()=>{
  assert.equal(b("net-ball",{types:["Bug"]}),45);assert.equal(b("net-ball",{types:["Fire"]}),0);
  assert.equal(B.calc("net-ball",{types:["Fire"]},true).bonus,45);assert.equal(B.calc("dusk-ball",{escuro:true},false).bonus,0);
  assert.equal(b("quick-ball",{turn:1}),50);assert.equal(b("quick-ball",{turn:2}),0);
  assert.equal(b("timer-ball",{turn:4}),40);assert.equal(b("timer-ball",{turn:40}),60);
  assert.deepEqual([20,19,10,9].map(l=>b("nest-ball",{level:l,myLevel:20})),[0,35,50,50]);
  assert.equal(b("beast-ball",{nome:"kartana"}),65);assert.equal(b("beast-ball",{nome:"mankey"}),-20);
});
test("Poké < Great < Ultra, e toda bola com condição passa da Ultra quando ela vale e perde quando não vale",()=>{
  assert.ok(b("poke-ball")<b("great-ball")&&b("great-ball")<b("ultra-ball"));const U=b("ultra-ball");let n=0;
  for(const [s,r] of Object.entries(B.R)){if(r.quando){n++;assert.ok(B.calc(s,{},true).bonus>U,s);assert.ok(B.calc(s,{},false).bonus<U,s);}const m=[...r.text.matchAll(/([+−]\d+) NAC/g)].map(q=>Number(q[1].replace("−","-")));if(r.max)assert.equal(m[0],r.max,s+": texto e regra");if(r.base!==undefined)assert.equal(m[0],r.base,s+": texto e regra");}
  assert.ok(n>=12);assert.deepEqual([60,45,35,15,-10,-20].map(B.metade),[30,20,15,5,-5,-10]);
});
test("a bola oficial do Inventário usa a regra dela, não o primeiro número do texto",()=>{
  const x=require("fs").readFileSync(__dirname+"/../scripts/explore-v7.js","utf8");assert.match(x,/const m=!e\.oficial&&e\.desc/);assert.match(x,/qty:q,src:"inv",inv:i,oficial,/);
});
test("toda bola da Bolsa tem regra",()=>{
  const t=require("fs").readFileSync(__dirname+"/../scripts/app-core.js","utf8");
  const L=[...t.matchAll(/"apiName":"([^"]+)","name":"[^"]*","category":"(standard|special|apricorn)-balls"/g)].map(m=>m[1]);
  assert.ok(L.length>25);assert.deepEqual(L.filter(s=>!B.R[s]&&s!=="lastrange-ball"),[]);
});
