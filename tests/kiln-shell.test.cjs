const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require("../scripts/arena-engine-v7.js"),Q=require("../scripts/qd-text-v7.js");
const TXT="Golpes especiais Fire e Steel recebem +1d6 de dano. Reduz em 1d6 o primeiro dano físico direto sofrido por rodada. Quando essa redução é ativada, o atacante sofre 1d6 de dano Fire e possuí 40% de receber Burn se utilizar um movimento de Contato.";
const G=(name,type,category,power=80)=>({name,type,category,power,accuracy:null,alwaysHits:true,desc:""});
const mon=(name,types,ability,mv)=>({name,types,ability,abilityText:ability==="Kiln Shell"?TXT:"",level:40,stats:{hp:800,atk:120,def:120,spa:120,spd:120,spe:80},maxHp:800,moves:[mv]});
const luta=(ab,mA,mB,rand=()=>.5)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"4d6",typeMultiplier:()=>1,normalizeType:x=>x,rand});
  const b=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"Ana",team:[mon("Pupitar",["Fire","Steel"],ab,mA)]},p2:{id:"B",name:"Bia",team:[mon("Alvo",["Normal"],"",mB)]}});
  return {b,go(){e.submit(b,"p1",{kind:"move",idx:0});e.submit(b,"p2",{kind:"move",idx:0});return e.resolve(b);}};};
const hit=(E,s)=>E.find(x=>x.k==="hit"&&x.side===s);
test("Kiln Shell: +1 dado só em golpe especial Fire ou Steel",()=>{
  const n=(ab,m)=>hit(luta(ab,m,G("Swift","Normal","Special")).go(),"p2").dice;
  for(const t of ["Fire","Steel"])assert.equal(n("Kiln Shell",G("X",t,"Special")),n("",G("X",t,"Special"))+1);
  assert.equal(n("Kiln Shell",G("X","Fire","Physical")),n("",G("X","Fire","Physical")));assert.equal(n("Kiln Shell",G("X","Water","Special")),n("",G("X","Water","Special")));
});
test("Kiln Shell: segura 1d6 do primeiro golpe físico da rodada e cobra 1/16 de quem bateu",()=>{
  const A=G("Splash","Water","Special",20),c=hit(luta("Kiln Shell",A,G("Tackle","Normal","Physical")).go(),"p1"),s=hit(luta("",A,G("Tackle","Normal","Physical")).go(),"p1");
  assert.equal(s.amount-c.amount,4);const L=luta("Kiln Shell",A,G("Tackle","Normal","Physical")),E=L.go();
  assert.equal(E.find(x=>x.k==="sdmg"&&x.side==="p2").amount,50);
  const M=luta("Kiln Shell",A,G("Double Kick","Normal","Physical",30)).go().filter(x=>x.k==="hit"&&x.side==="p1");if(M.length>1)assert.ok(!(M[1].notes||[]).some(n=>/Kiln/.test(n)));
  assert.ok((hit(L.go(),"p1").notes||[]).some(n=>/Kiln Shell −/.test(n)),"volta na rodada seguinte");
  assert.ok(!luta("Kiln Shell",A,G("Swift","Normal","Special")).go().some(x=>x.k==="ability"));
});
test("Kiln Shell: Burn em cerca de 40% dos contatos, não em todos",()=>{
  let n=0;for(let i=0;i<1500;i++)if(luta("Kiln Shell",G("Splash","Water","Special",20),G("Tackle","Normal","Physical"),Math.random).go().some(x=>x.k==="status"&&x.side==="p2"))n++;
  assert.ok(n/1500>.34&&n/1500<.46,String(n/1500));
});
test("texto: o tipo do dano não fica grudado em HP Máximo",()=>assert.match(Q.convert(TXT),/sofre dano Fire igual a 1\/16 \(6,25%\) do HP Máximo e/));
