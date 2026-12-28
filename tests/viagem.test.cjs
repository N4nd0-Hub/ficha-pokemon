const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),V=require("../scripts/viagem-v8.js");
const mapa=(id,region,kind="out",o={})=>({id,region,kind,name:id,w:4,h:4,spawn:[1,1],wet:new Uint8Array(16),solid:new Uint8Array(16),reachS:new Uint8Array(16).fill(1),warps:new Map(),...o});
const M=[mapa("ner","nerona"),mapa("ner-praia","nerona"),mapa("ner-gruta","nerona","cave"),mapa("ner-casa","nerona","in"),mapa("ner-fundo","nerona","out",{fundo:1}),mapa("alta","altamuralha"),mapa("typ","typhon")],o={here:"alta",region:"altamuralha",home:{nerona:"ner",altamuralha:"alta",typhon:"typ"},known:r=>r!=="typhon",seen:id=>id==="ner-praia"};
test("Fly: só lugares a céu aberto de regiões descobertas; cidade sempre, resto só visitado",()=>{
  const L=V.destinos("fly",M,o);assert.deepEqual(L.map(d=>[d.id,d.ok]),[["ner",true],["ner-praia",true]]);assert.equal(V.destinos("fly",M,{...o,seen:()=>false}).find(d=>d.id==="ner-praia").ok,false);assert.ok(!L.some(d=>d.id==="typ"));
});
test("Extreme Speed: fica na região atual e alcança cavernas",()=>{
  assert.deepEqual(V.destinos("es",M,{...o,region:"nerona",here:"ner-praia",seen:()=>true}).map(d=>d.id),["ner","ner-gruta"]);assert.deepEqual(V.destinos("es",M,o),[]);
});
test("viagem: de onde dá para sair",()=>{
  assert.equal(V.trava("fly",M[0]),"");assert.ok(V.trava("fly",M[2]));assert.ok(V.trava("fly",M[3]));assert.equal(V.trava("es",M[2]),"");assert.ok(V.trava("es",M[0],true));assert.ok(V.trava("es",M[4]));
});
test("viagem: chega na porta do Centro Pokémon",()=>{const m=mapa("c","nerona");m.warps.set(1*4+2,{to:"x-centro",door:1});assert.deepEqual(V.chegada(m,["x-centro"]),[2,2]);assert.deepEqual(V.chegada(m,[]),[1,1]);});
test("rodas: a folha tem uma linha por treinador e roupa",()=>{const b=fs.readFileSync("assets/chalet/trainer-wheels.png"),q=fs.readFileSync("assets/chalet/trainer-poses.png");assert.equal(b.readUInt32BE(16),48*48);assert.equal(b.readUInt32BE(20)/60,q.readUInt32BE(20)/48);});
test("Teleport: sai de qualquer lugar e leva só às cidades descobertas",()=>{
  for(const m of M)assert.equal(V.trava("tp",m,true),"");assert.deepEqual(V.destinos("tp",M,{...o,seen:()=>true}).map(d=>d.id),["ner"]);
});

test("viagem: quem não tem número na PokéAPI viaja com a própria arte, na tela de todos",()=>{const fs=require("fs"),e=fs.readFileSync("scripts/world-engine-v8.js","utf8"),v=fs.readFileSync("scripts/viagem-v8.js","utf8");assert.match(v,/im=W\(\)\.montaria\(q\)/);assert.match(e,/im=montaria\(o\.tq\)/);assert.match(e,/arteDe\(P\.tq,"t"\)/);assert.match(e,/url:artePub\(p\.tu\)/);});
