/* Wish: a cura vem no fim do turno seguinte, para a posição de quem pediu */
const test=require("node:test"),assert=require("node:assert/strict");
const {create}=require('../scripts/arena-engine-v7.js');
const W={name:'Wish',type:'Normal',category:'Status',power:0,accuracy:90,alwaysHits:true,description:'O usuário recupera metade do HP máximo no fim do próximo turno.'};
const K=(n,p,d='')=>({name:n,type:'Normal',category:p?'Physical':'Status',power:p,accuracy:null,alwaysHits:true,description:d});
const SP=K('Splash',0,'Não faz nada.'),TK=K('Tackle',60),HB=K('Hyper Hit',250),UT={...K('U-turn',20,'O usuário troca de lugar após causar dano.')},HW=K('Healing Wish',0,''),PR=K('Protect',0,'');
const rules={statDice:v=>({dice:1,fixed:0}),powerToDice:p=>p>0?Math.ceil(p/20)+'d6':'—',typeMultiplier:()=>1,normalizeType:x=>x};
const mon=(n,mv,s={},x={})=>({name:n,species:n.toLowerCase(),types:['Normal'],level:50,stats:{hp:300,atk:100,def:100,spa:100,spd:100,spe:80,...s},maxHp:300,moves:mv,...x});
const M=(i,t)=>({kind:'move',idx:i,target:t}),S=i=>({kind:'switch',idx:i});
function luta(o,passos){const e=create({...rules,rand:()=>.5}),mv=[W,SP,TK,UT,HW];
  const b=e.newBattle({id:"t",format:6,slots:o.dbl?2:undefined,damage:"matrix",p1:{id:"A",name:"A",team:["A","A2","A3","A4"].map((x,i)=>mon(x,mv,{spe:o.lento?10:120-i}))},p2:{id:"B",name:"B",team:["D","D2","D3"].map(x=>mon(x,[SP,TK]))}});
  b.sides.p1.team.forEach(t=>t.hp=50);
  return passos.map(p=>{for(const [s,a] of Object.entries(p))e.submit(b,s,a);e.resolve(b);return b.sides.p1.team.map(t=>t.hp).join(",");});}
const D={p2:M(0),p2b:M(0)};
test("Wish em 1x1: fica, troca e U-turn",()=>{
  assert.deepEqual(luta({},[{p1:M(0),p2:M(0)},{p1:M(1),p2:M(0)}]),["50,50,50,50","200,50,50,50"]);
  assert.deepEqual(luta({},[{p1:M(0),p2:M(0)},{p1:S(1),p2:M(0)}]),["50,50,50,50","50,200,50,50"]);
  assert.deepEqual(luta({lento:1},[{p1:M(0),p2:M(0)},{p1:M(3),p2:M(0)},{p1:S(1)},{p1:M(1),p2:M(0)}]),["50,50,50,50","50,50,50,50","50,200,50,50","50,200,50,50"]);
});
test("Wish em dupla: cada posição tem o seu desejo",()=>{
  const sp={p1:M(1),p1b:M(1),...D};
  assert.deepEqual(luta({dbl:1},[{p1:M(0),p1b:M(1),...D},sp,sp]),["50,50,50,50","200,50,50,50","200,50,50,50"]);
  assert.deepEqual(luta({dbl:1},[{p1:M(1),p1b:M(0),...D},sp,sp]),["50,50,50,50","50,200,50,50","50,200,50,50"]);
  assert.deepEqual(luta({dbl:1},[{p1:M(0),p1b:M(0),...D},sp]),["50,50,50,50","200,200,50,50"]);
});
