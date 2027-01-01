const test=require("node:test"),assert=require("node:assert/strict"),D=require("../scripts/dialogo-v8.js");
const em=s=>D.rico(s).filter(x=>x[0]).map(x=>x.join(":"));
test("conversa: item, dinheiro, número e citação ganham destaque e o texto não perde nenhuma letra",()=>{
  assert.deepEqual(em("O Pokéstop deu Poké Ball ×3! Achado raro!"),["item:Poké Ball ×3","raro:Achado raro!"]);assert.deepEqual(em("Você recebeu ₽ 1.200, Oran Berry ×2."),["din:₽ 1.200","item:Oran Berry ×2"]);assert.deepEqual(em("Etiqueta: “Não alimentar.” Custa 4 de Vida"),["cita:“Não alimentar.”","num:4 de Vida"]);
  for(const s of ["Oi.","₽ 50","Mel ×2 e Mel ×3","a <b> & ×","Sobrou 30% de 1.000."])assert.equal(D.rico(s).map(x=>x[1]).join(""),s);
});
test("conversa: toda região tem moldura completa",()=>{for(const k of [...Object.values(D.REG),"madeira"]){const t=D.T[k];assert.ok(t,k);assert.equal(t.m.length,5);assert.equal(t.p.length,3);assert.equal(t.n.length,3);for(const c of [...t.m,...t.p,...t.n,t.tx,t.a])assert.match(c,/^#[0-9a-f]{6}$/i,k+" "+c);}assert.equal(D.temaDe({region:"chale"}),"madeira");});
test("conversa: o humor do rosto sai da pontuação",()=>{assert.equal(D.humor("Sério?"),"duvida");assert.equal(D.humor("Cuidado!"),"viva");assert.equal(D.humor("Sei lá…"),"pensa");assert.equal(D.humor("Tá."),"");});
test("conversa: fechar esconde a caixa em todos os formatos",()=>{const css=require("node:fs").readFileSync(require("node:path").join(__dirname,"../styles/dialogo-v8.css"),"utf8");assert.match(css,/\.w8-dlg\.dg\[hidden\][^{}]*\{display:none!important\}/);});
test("conversa: o look do morador (para onde olha) nunca vira aparência",()=>{const s=require("node:fs").readFileSync(require("node:path").join(__dirname,"../scripts/world-engine-v8.js"),"utf8");assert.match(s,/walkers\.includes\(w\)\?w\.skin\?\{look:w\.skin\}:\{id:w\.id\}/);assert.doesNotMatch(s,/look:w\.skin\|\|w\.look/);});
