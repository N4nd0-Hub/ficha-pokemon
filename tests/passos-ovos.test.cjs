/* Passo que vale para ovos, creche e amizade: nada de prédio sem perigo nem de ir e voltar no mesmo lugar. */
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const s=fs.readFileSync(__dirname+"/../scripts/pokemon-life-v7.js","utf8"),i=s.indexOf("  const pisei=[]"),j=s.indexOf("  function onStep(team,cost,wx)");
const {passoVale:vale,passoOvo}=new Function(s.slice(i,j)+";return {passoVale,passoOvo};")();
test("ovos: passos em prédio e repetidos não contam",()=>{
  assert.equal(vale({id:"alta-salao",kind:"in"},1,1),false);assert.equal(vale({id:"castelo",kind:"in",area:"x"},1,1),true);
  const m={id:"rua",kind:"out"};let n=0;for(let k=0;k<300;k++)n+=vale(m,k%2,5);assert.equal(n,2);
  n=0;for(let x=0;x<100;x++)n+=vale(m,x,9);assert.equal(n,100);
});
test("ovos: Bolsa de Ovo dobra e ignora o clima; sem ela o tempo ruim corta pela metade",()=>{
  for(const w of ["clear","rain","snow","sand","fog"])assert.equal(passoOvo(true,w),2);
  assert.deepEqual(["clear","fog","wind","rain","snow","sand",undefined].map(w=>passoOvo(false,w)),[1,1,1,.5,.5,.5,1]);
});
test("Chocadora: preço, tempo e ovo devolvido",()=>{
  const W=require("../scripts/chalet-work-v8.js"),B=W.LAB;assert.equal(W.PREST.labchoca.lv[0].c,150000);assert.equal(B.eggH({need:40,steps:0}),4);assert.equal(B.eggH({need:120,steps:115}),1);
  const q={start:0,end:100,egg:{need:40,steps:20}};assert.equal(B.eggBack(q,50).steps,30);assert.equal(B.eggBack(q,999).steps,39);assert.equal(B.eggBack(q,0).steps,20);
});
test("cercas: cada pedaço do cercado sabe a quem se liga",()=>{
  global.window=undefined;const A=require("../scripts/world-atlas-data.js");for(let k=0;k<16;k++){assert.ok(A["cerca_"+k]&&A["fcerca_"+k]);for(const n of ["picket","wall","brickwall","hedge","bamboofence","ropefence"])assert.ok(A[`o_${n}_k${k}`],n+k);}
});
