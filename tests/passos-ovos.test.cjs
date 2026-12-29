/* Passo que vale para ovos, creche e amizade: nada de prédio sem perigo nem de ir e voltar no mesmo lugar. */
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const s=fs.readFileSync(__dirname+"/../scripts/pokemon-life-v7.js","utf8"),i=s.indexOf("  const pisei=[]"),j=s.indexOf("  function onStep(team,cost)");
const vale=new Function(s.slice(i,j)+";return passoVale;")();
test("ovos: passos em prédio e repetidos não contam",()=>{
  assert.equal(vale({id:"alta-salao",kind:"in"},1,1),false);assert.equal(vale({id:"castelo",kind:"in",area:"x"},1,1),true);
  const m={id:"rua",kind:"out"};let n=0;for(let k=0;k<300;k++)n+=vale(m,k%2,5);assert.equal(n,2);
  n=0;for(let x=0;x<100;x++)n+=vale(m,x,9);assert.equal(n,100);
});
