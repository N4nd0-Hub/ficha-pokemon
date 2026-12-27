const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs");
const dim=f=>{const b=fs.readFileSync(f);return [b.readUInt32BE(16),b.readUInt32BE(20)];};
test("animação: 29 quadros × 3 direções, uma linha por treinador e roupa",()=>{assert.deepEqual(dim("assets/chalet/trainer-flow.png"),[32*87,dim("assets/chalet/trainers-v2.png")[1]]);});
test("moradores: andar de 8 quadros na mesma ordem da folha antiga",()=>{assert.deepEqual(dim("assets/world/npcs-walk.png"),[32*24,dim("assets/world/npcs.png")[1]]);});
test("batalha: todo treinador da lista tem a folha frente + costas",()=>{const ids=JSON.parse(fs.readFileSync("scripts/treinador-batalha-v8.js","utf8").match(/IDS=(\[[^\]]+\])/)[1]);for(const i of ["juniper","adson","faye","owen","virgil","kiichi","lyra","adrien"])assert.ok(ids.includes(i),i);for(const i of ids)for(const l of ["frente","costas"]){const [w,h]=dim(`assets/treinadores/${i}-${l}.png`);assert.equal(w,h*2);}});
