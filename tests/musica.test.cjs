const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),path=require("path");
const {T,GRUPOS,escolhe:e}=require("../scripts/musica-v8.js"),{check}=require("../scripts/world-check.cjs");
test("música: todo tema tem arquivo e grupo, e nenhum arquivo sobra",()=>{
  const dir=path.join(__dirname,"../assets/musicas");assert.deepEqual(fs.readdirSync(dir).sort(),Object.keys(T).map(k=>k+".mp3").sort());
  for(const [k,v] of Object.entries(T)){assert.ok(v[0]>20&&v[0]<90,k);assert.ok(GRUPOS.includes(v[3]),k);
    assert.equal(require("crypto").createHash("md5").update(fs.readFileSync(path.join(dir,k+".mp3"))).digest("hex").slice(0,6),v[1],k+": versão do arquivo");}
});
test("música: cada luta toca o tema certo",()=>{
  const l=o=>e({luta:{id:"x",andar:0,...o},mapa:{id:"rota"}});
  assert.equal(l({selvagem:1,raid:1}),"raid");assert.equal(l({selvagem:1,chefe:1}),"lider");assert.ok(["selvagem","correnteza"].includes(l({selvagem:1})));
  assert.equal(l({selvagem:1,trainer:"Líder Haruto"}),"lider");assert.equal(e({luta:{id:"x",selvagem:1,trainer:"Beto"},mapa:{id:"ner-ginasio"}}),"lider");
  const t=l({selvagem:1,trainer:"Beto"});assert.ok(["desafio","malandro","rival"].includes(t));assert.equal(l({selvagem:1,trainer:"Beto"}),t);
  assert.equal(l({eu:"faye",rival:"adson"}),"faye");assert.equal(l({eu:"",rival:"adson"}),"adson");assert.ok(T[l({nomeRival:"Zé"})]);
  assert.equal(l({andar:5}),"lider");assert.equal(l({andar:6}),l({andar:9}));assert.notEqual(l({andar:4}),l({andar:6}));
  assert.equal(l({selvagem:1,fim:true}),"");
});
test("música: todo mapa tem música, e o quarto com som próprio fica com o dele",()=>{
  const {M}=check();for(const m of Object.values(M))assert.ok(T[e({mapa:m})],m.id);
  assert.equal(e({mapa:M["sitio"]}),"chale");assert.equal(e({mapa:M["sitio-mina"]}),"abismo");assert.equal(e({mapa:M["ner-fundo"]}),"abismo");assert.equal(e({mapa:M["alta-trilhas"]}),"rota");
  assert.equal(e({mapa:M["alta-centro"]}),"chale");assert.equal(e({mapa:M["sitio-cima"],outra:true}),"");assert.equal(e({}),"");
});
