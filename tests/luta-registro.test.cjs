const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const raiz=path.join(__dirname,"..");require("../scripts/luta-registro-v8.js");const L=globalThis.hhLuta;
const mk=()=>({teams:{p1:[{name:"A"}],p2:[{name:"B"},{name:"C"}]},log:[],view:{turn:3,sides:{p1:{active:0,team:[{hp:100,maxHp:100}]},p2:{active:0,team:[{hp:100,maxHp:100},{hp:80,maxHp:80}]}}}});
const ctx=B=>({mon:(s,i)=>B.teams[s.slice(0,2)][i]?.name});
test("registro: golpe de vários acertos soma, guarda a Vida de antes e dá o KO a quem bateu",()=>{
  const B=mk(),c=ctx(B);L.anota(B,{k:"move",side:"p1",mon:"A",move:"X",type:"Fire",category:"Physical",roll:10,acc:90},c);
  L.anota(B,{k:"hit",side:"p2",amount:60,hp:40,mult:2,crit:true,mode:"matrix",expr:"2d6",rolls:[3,4],qd:"d6",offQ:1,defQ:1},c);B.view.sides.p2.team[0].hp=40;
  L.anota(B,{k:"hit",side:"p2",amount:50,hp:0,mult:2},c);B.view.sides.p2.team[0].hp=0;L.anota(B,{k:"faint",side:"p2",mon:"B"},c);
  const q=L.de(B),a=q.golpes[0].alvos[0];assert.equal(a.dano,110);assert.equal(a.antes,100);assert.equal(a.depois,0);assert.ok(a.crit&&a.ko);assert.equal(q.golpes[0].t,3);
  assert.equal(q.placar.p1[0].fez,110);assert.equal(q.placar.p1[0].ko,1);assert.equal(q.placar.p2[0].levou,110);
});
test("registro: andar novo do Sem Fim zera só o oponente",()=>{
  const B=mk(),c=ctx(B);L.anota(B,{k:"move",side:"p1",mon:"A",move:"X",category:"Physical"},c);L.anota(B,{k:"hit",side:"p2",amount:9,hp:91,mult:1},c);L.anota(B,{k:"reinforce",name:"Andar 2",mons:[]},c);
  assert.equal(L.de(B).placar.p1[0].fez,9);assert.deepEqual(L.de(B).placar.p2,{});
});
test("espectador: Pokémon que não entrou só conta como visto depois de entrar",()=>{
  const B=mk(),c=ctx(B);L.anota(B,{k:"info",text:"x"},c);assert.deepEqual(L.de(B).vistos.p2,[0]);B.view.sides.p2.active=1;L.anota(B,{k:"info",text:"x"},c);assert.deepEqual(L.de(B).vistos.p2,[0,1]);
});
test("reações: a chave que viaja é a mesma da versão antiga",()=>{for(const e of ["👏","🔥","😮","😂","💪","😭","⚡","GG"])assert.ok(L.reac(e),e);assert.equal(L.reac("<img>"),undefined);});
test("arena: histórico só vai para quem assiste e passa pela limpeza",()=>{
  const a=fs.readFileSync(path.join(raiz,"scripts/arena-online-v7.js"),"utf8"),r=fs.readFileSync(path.join(raiz,"scripts/luta-registro-v8.js"),"utf8"),h=fs.readFileSync(path.join(raiz,"index.html"),"utf8");
  assert.match(a,/event:"hist"\},\(\{payload\}\)=>\{if\(B\?\.role==="spec"/);assert.match(r,/line:limpa\(l\.line\)/);assert.match(a,/slice\(0,80\)/);
  assert.ok(h.indexOf("luta-registro-v8.js")<h.indexOf("arena-online-v7.js"));assert.ok(h.includes("styles/luta-registro-v8.css"));
});
