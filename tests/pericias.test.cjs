const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),P=require("../scripts/pericias-regras-v8.js"),E=require("../scripts/equip-v8.js"),T=require("../scripts/trilha-v8.js");
const ler=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"),t=(skills=[],a={})=>({attributes:{life:50,body:40,mind:30,presence:20,spirit:10,...a},skills});
test("perícia: acha a da ficha pelo nome, com sinônimo, e quem não treinou rola o atributo com um dado",()=>{
  assert.equal(P.acha(t([{name:"Escalada",grade:"B",attribute:"body"}]),"atletismo").grade,"B");assert.equal(P.acha(t([{name:"Arremesso de Pokébola",grade:"A",attribute:"body"}]),"adestramento"),null);
  const c=P.conta(t(),"furtividade");assert.equal(c.alvo,40);assert.equal(c.dados,1);assert.equal(c.chance,40);
  const s=P.conta(t([{name:"Furtividade",grade:"S",attribute:"body"}]),"furtividade",{bonus:[["Mato",20]]});assert.equal(s.alvo,60);assert.equal(s.dados,5);assert.ok(s.chance>95);});
test("perícia: o alvo nunca sai de 5 a 95, o crítico é até um quarto e o dado menor vence",()=>{
  assert.equal(P.conta(t([],{body:200}),"atletismo").alvo,95);assert.equal(P.conta(t([],{spirit:0}),"ocultismo",{dif:"extrema"}).alvo,5);
  const c=P.conta(t([{name:"Atletismo",grade:"C",attribute:"body"}]),"atletismo"),f=v=>{let i=0;return ()=>v[i++];};assert.equal(P.rola(c,f([.5,.08])).r,"critico");assert.equal(P.rola(c,f([.5,.3])).r,"sucesso");assert.equal(P.rola(c,f([.5,.6])).r,"falha");assert.equal(P.rola(c,f([.97,.98])).r,"desastre");});
test("perícia: Pokémon do tipo certo ajuda, desmaiado não",()=>{const q=f=>P.conta(t(),"atletismo",{time:[{nome:"Machamp",tipos:["Fighting"],fora:f}]}).alvo;assert.equal(q(false),50);assert.equal(q(true),40);});
test("equipamento: cada atributo tem passivos e consumíveis, e cada perícia tem o seu passivo",()=>{
  for(const [a] of E.A){const L=E.L.filter(q=>q.a===a);assert.ok(L.some(q=>q.tipo==="passivo")&&L.some(q=>q.tipo!=="passivo"),a);}
  for(const k in P.P)assert.ok(E.L.some(q=>q.tipo==="passivo"&&q.per?.[k]===15),k);assert.equal(new Set(E.L.map(q=>q.key)).size,E.L.length);});
test("equipamento: capa corta-vento tira o castigo do clima, mas não o bônus; sapatos só ajudam a correr",()=>{
  assert.deepEqual(E.ajustes(()=>0,"atletismo",{clima:"rain"}),[["Chuva",-10]]);assert.deepEqual(E.ajustes(k=>k==="eq-manto"?1:0,"atletismo",{clima:"rain"}),[]);assert.deepEqual(E.ajustes(k=>k==="eq-manto"?1:0,"furtividade",{clima:"rain"}),[["Chuva",10]]);
  const s=k=>k==="runningshoes"?1:0;assert.deepEqual(E.ajustes(s,"acrobacia",{corre:1}),[["Sapatos de Corrida",25]]);assert.deepEqual(E.ajustes(s,"acrobacia"),[]);});
test("equipamento: o gancho só aparece para escalar, e o bônus só no atributo dele",()=>{const g=(a,b,c)=>E.gastos(()=>1,a,b,c).map(q=>q.key);assert.ok(g("atletismo","body","escalar").includes("eq-gancho"));assert.ok(!g("atletismo","body","").includes("eq-gancho"));assert.ok(g("percepcao","mind","").includes("eq-cafe"));assert.ok(!g("percepcao","mind","").includes("eq-energia"));});
test("testes no caminho: iguais no mesmo dia, longe das portas, e cada rota recebe os seus",()=>{
  require("../scripts/world-maps-exped.js");const L=require("../scripts/world-life-v8.js"),D=globalThis.hhWorldDefs;let n=0;
  for(const id of ["ner-praia","syl-bosque","hel-rota"]){if(!D[id])continue;n++;const m=D[id](),a=T.pontos(m,100,L.openAt),b=T.pontos(m,100,L.openAt);assert.deepEqual(a,b);assert.ok(a.length>=3,id+" "+a.length);assert.notDeepEqual(a,T.pontos(m,101,L.openAt));for(const q of a){assert.ok(m.reach[q.y*m.w+q.x]);assert.ok(!m.warps.has(q.y*m.w+q.x));}}assert.ok(n);});
test("no mapa: teste trava o boneco, e o botão Agachar existe",()=>{const x=ler("scripts/explore-v7.js"),w=ler("scripts/world-engine-v8.js");assert.match(x,/!!PER\?\.on/);assert.match(w,/data-b="aga"/);for(const k of ["esc","pul","cai"])assert.match(w,new RegExp(`const ACT=/\\^\\([^)]*\\b${k}\\b`));});
test("no mapa: toda peça do atlas citada pelos módulos novos existe",()=>{const A=require("../scripts/world-atlas-data.js");for(const f of ["trilha-v8","exped-v8","acampa-v8"])for(const m of ler(`scripts/${f}.js`).matchAll(/\bAT\.(\w+)/g))assert.ok(A[m[1]],`${f}: ${m[1]}`);});
