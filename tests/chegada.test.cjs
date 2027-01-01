const test=require("node:test"),assert=require("node:assert/strict"),C=require("../scripts/chegada-v8.js"),L=require("../scripts/letreiro-v8.js");
const R=n=>({name:n,biome:"Bioma"}),m=(id,region,name,kind="out")=>({id,region,name,kind});
test("chegada: região nova abre letreiro, cidade só quando se chega de fora, e sair de casa não repete",()=>{
  assert.equal(C.decide({reg:"",fora:""},m("nerona","nerona","Nerona"),R("Nerona"),true).tipo,"regiao");
  assert.equal(C.decide({reg:"nerona",fora:"ner-praia"},m("nerona","nerona","Nerona"),R("Nerona"),true).tipo,"cidade");
  assert.equal(C.decide({reg:"nerona",fora:"nerona"},m("nerona","nerona","Nerona"),R("Nerona"),true),null);
  assert.equal(C.decide({reg:"nerona",fora:"nerona"},m("ner-praia","nerona","Praia de Coral"),R("Nerona"),false),null);
  assert.equal(C.decide({reg:"nerona",fora:"nerona"},m("ner-centro","nerona","Centro","in"),R("Nerona"),false),null);
  assert.equal(C.decide({reg:"nerona",fora:"nerona"},m("sitio","chale","Sítio"),undefined,false),null);
});
test("chegada: a cena de gelo é só de Frostrine e só para quem vem de outra região",()=>{
  const f=m("frost-encostas","frostrine","Encostas Nevadas");
  assert.equal(C.decide({reg:"altamuralha",fora:"alta-vale"},f,R("Frostrine"),false).tipo,"gelo");
  assert.equal(C.decide({reg:"",fora:""},f,R("Frostrine"),false).tipo,"regiao");
  assert.equal(C.decide({reg:"frostrine",fora:"frost-lago"},f,R("Frostrine"),false),null);
  for(const r in C.REG)if(r!=="frostrine")assert.equal(C.decide({reg:"frostrine",fora:"x"},m(r,r,r),R(r),true).tipo,"regiao");
});
test("letreiro: todo nome de região e cidade tem letra desenhada, com acento",()=>{
  for(const n of ["Altamuralha","Monte Typhon","Deserto de Lethe","Neo Astra","Pináculo de Arceus","Oásis de Lethe","Khrysalis","Hydralis","Oneiros","Cidade de Helikon","Ruínas de Frostrine"]){const e=L.escreve(n);assert.ok(e.w>20&&e.px.length>100);for(const c of n.toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g,""))assert.ok(L.F[c],c);}
  assert.ok(L.escreve("Á").px.some(p=>p[1]<L.ACIMA));assert.ok(!L.escreve("A").px.some(p=>p[1]<L.ACIMA));for(const k in C.T)assert.equal(C.T[k].c.length,4);
});
