/* Substitute: a luta conta para a tela quando o boneco surge, apanha, quebra e passa para outro Pokémon. */
const test=require("node:test"),assert=require("node:assert/strict"),{create}=require("../scripts/arena-engine-v7.js");
const mv=(name,power=0,x={})=>({name,type:"Normal",category:power?"Physical":"Status",power,accuracy:null,alwaysHits:true,desc:"",...x});
const luta=(L,F,hp=400)=>{const e=create({statDice:()=>({dice:1,fixed:0}),powerToDice:()=>"4d6",typeMultiplier:()=>1,normalizeType:x=>x,rand:()=>.5}),m=(n,moves,spe)=>({name:n,types:["Normal"],level:50,stats:{hp,atk:100,def:100,spa:100,spd:100,spe},maxHp:hp,moves});
  const b=e.newBattle({id:"t",format:6,damage:"matrix",p1:{id:"A",name:"A",team:[m("A",L,90),m("A2",L,90)]},p2:{id:"B",name:"B",team:[m("B",F,20)]}});return {e,b,joga(a,f=0){e.submit(b,"p1",typeof a==="number"?{kind:"move",idx:a}:a);if(b.phase!=="switch")e.submit(b,"p2",{kind:"move",idx:f});return e.resolve(b).filter(x=>x.sub).map(x=>x.sub);}};};
test("surge com 1/4 do HP, perde vida e quebra, e a tela recebe cada passo",()=>{
  const q=luta([mv("Substitute"),mv("Splash")],[mv("Tackle",60)]);let L=q.joga(0);
  assert.deepEqual([L[0].cena,L[0].lado,L[0].hp,L[0].max],["surge","p1",100,100]);assert.equal(L[1].cena,"bate");assert.equal(L[1].hp,100-L[1].dano);
  const v=q.e.view(q.b,"p1");assert.equal(v.sub,L[1].hp);assert.equal(v.subMax,100);
  let fim;for(let i=0;i<9&&!fim;i++)fim=q.joga(1).find(x=>x.cena==="quebra");assert.equal(fim.hp,0);assert.equal(q.e.view(q.b,"p1").sub,0);assert.equal(q.b.sides.p1.team[0].hp,300,"o Pokémon não perdeu nada além do custo");
});
test("Baton Pass leva o boneco com a vida que sobrou; troca comum não",()=>{
  const q=luta([mv("Substitute"),mv("Baton Pass")],[mv("Tackle",60),mv("Splash")]);const r=q.joga(0).at(-1);q.joga(1,1);const L=q.b.phase==="switch"?q.joga({kind:"switch",idx:1}):[];
  assert.equal(q.b.sides.p1.active,1);assert.equal(q.e.view(q.b,"p1").sub,r.hp);assert.equal(q.e.view(q.b,"p1").subMax,100);assert.ok(L.some(x=>x.cena==="surge"&&x.hp===r.hp));
  const t=luta([mv("Substitute")],[mv("Splash")]);t.joga(0);t.joga({kind:"switch",idx:1});assert.equal(t.e.view(t.b,"p1").sub,0);
});
