const test=require("node:test"),assert=require("node:assert");
const {spreadAt,rollFrom,Wild,shakesFor}=require("../scripts/capture-scene-v8.js");
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
/* jogador simulado num campo de 1000×430: raio 215, passo lateral 250, voo de 0,48 s */
function rate(target,{lead,status="none",hp=100}){
  const w=new Wild({target,status,hp,rnd}),R=215,A=250,F=181*.3;let hit=0,n=1500;
  for(let i=0;i<n;i++){
    for(let k=0;k<60+rnd()*200;k++)w.step(1/60);
    const x0=w.x;for(let k=0;k<12;k++)w.step(1/60);const v=(w.x-x0)/.2; // reação de 0,2 s
    const ax=lead?w.x+v*.48:x0,ay=lead?.22:w.y,r=spreadAt(1.2)*R*Math.sqrt(rnd()),a=rnd()*6.28;
    for(let k=0;k<29;k++)w.step(1/60);
    if(rollFrom(Math.hypot((ax-w.x)*A+Math.cos(a)*r,(ay-w.y)*F+Math.sin(a)*r),R,w.mult)<=target)hit++;
  }
  return hit/n;
}
test("a distância vira o d100: centro 1, borda do verde = alvo, longe 100",()=>{
  assert.equal(rollFrom(0,200),1);assert.equal(rollFrom(80,200),40);assert.equal(rollFrom(81,200),41);assert.equal(rollFrom(900,200),100);
  assert.ok(rollFrom(80,200,1.35)<40&&rollFrom(80,200,.65)>40);
});
test("a mira firma e depois cansa",()=>{assert.ok(spreadAt(0)>.3);assert.ok(spreadAt(1.5)<.04);assert.ok(spreadAt(4)>.15);});
test("quanto maior o alvo, mais fácil; prever o movimento ajuda",()=>{
  const r=Object.fromEntries([20,40,60,80].map(t=>[t,[rate(t,{lead:false}),rate(t,{lead:true})]]));
  if(process.env.SHOW)console.log(r);
  assert.ok(r[20][0]<r[40][0]&&r[40][0]<r[60][0]&&r[60][0]<=r[80][0]);
  for(const t of [20,40])assert.ok(r[t][1]>r[t][0]);
  assert.ok(r[20][1]<.85&&r[80][0]>.6);
});
test("dormindo, congelado ou desmaiado fica parado",()=>{
  for(const o of [{status:"sleep"},{status:"freeze"},{hp:0}]){const w=new Wild({target:40,rnd,...o});for(let i=0;i<400;i++)w.step(1/60);assert.ok(Math.abs(w.x)<.02&&w.y===0&&w.mult===1);}
});
test("balançadas pela margem",()=>{assert.equal(shakesFor({ok:true}),3);assert.equal(shakesFor({ok:false,roll:58,nac:50}),3);assert.equal(shakesFor({ok:false,roll:70,nac:50}),2);assert.equal(shakesFor({ok:false,roll:95,nac:50}),1);});
