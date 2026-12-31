const test=require("node:test"),assert=require("node:assert");
const B=require("../scripts/bolas-v8.js"),b=(s,c)=>B.calc(s,c).bonus;
test("bolas de Apricorn têm taxa própria",()=>{
  assert.equal(b("fast-ball",{vel:120}),30);assert.equal(b("fast-ball",{vel:99}),0);
  assert.deepEqual([10,15,20,40].map(m=>b("level-ball",{level:10,myLevel:m})),[0,10,20,30]);
  assert.equal(b("lure-ball",{pesca:true}),30);assert.equal(b("lure-ball",{agua:true}),0);
  assert.deepEqual([50,100,200,300,0].map(p=>b("heavy-ball",{peso:p})),[-10,0,20,30,0]);
  assert.equal(b("love-ball",{nome:"mr-mime",meu:"Mr. Mime"}),40);assert.equal(b("love-ball",{nome:"",meu:""}),0);
  assert.equal(b("moon-ball",{nome:"Nidoran♀"}),30);assert.equal(b("moon-ball",{nome:"Pikachu"}),0);
  assert.equal(B.feliz("friend-ball"),200);
});
test("condição: automática, ou marcada à mão",()=>{
  assert.equal(b("net-ball",{types:["Bug"]}),20);assert.equal(b("net-ball",{types:["Fire"]}),0);
  assert.equal(B.calc("net-ball",{types:["Fire"]},true).bonus,20);assert.equal(B.calc("dusk-ball",{escuro:true},false).bonus,0);
  assert.equal(b("quick-ball",{turn:1}),30);assert.equal(b("quick-ball",{turn:2}),0);
  assert.equal(b("timer-ball",{turn:4}),20);assert.equal(b("timer-ball",{turn:40}),30);
  assert.equal(b("beast-ball",{nome:"kartana"}),40);assert.equal(b("beast-ball",{nome:"mankey"}),-20);
});
test("toda bola da Bolsa tem regra",()=>{
  const t=require("fs").readFileSync(__dirname+"/../scripts/app-core.js","utf8");
  const L=[...t.matchAll(/"apiName":"([^"]+)","name":"[^"]*","category":"(standard|special|apricorn)-balls"/g)].map(m=>m[1]);
  assert.ok(L.length>25);assert.deepEqual(L.filter(s=>!B.R[s]&&s!=="lastrange-ball"),[]);
});
