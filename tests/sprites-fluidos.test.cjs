const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs");
const dim=f=>{const b=fs.readFileSync(f);return [b.readUInt32BE(16),b.readUInt32BE(20)];};
test("animação: 29 quadros × 3 direções, uma linha por treinador e roupa",()=>{assert.deepEqual(dim("assets/chalet/trainer-flow.png"),[32*87,dim("assets/chalet/trainers-v2.png")[1]]);});
test("moradores: andar de 8 quadros na mesma ordem da folha antiga",()=>{assert.deepEqual(dim("assets/world/npcs-walk.png"),[32*24,dim("assets/world/npcs.png")[1]]);});
test("batalha: a lista do código e a do desenho são a mesma",()=>{const js=fs.readFileSync("scripts/treinador-batalha-v8.js","utf8"),py=fs.readFileSync("scripts/build-trainer-battle.py","utf8");const ids=JSON.parse(js.match(/IDS=(\[[^\]]+\])/)[1]),p=[...py.slice(py.indexOf("CH = {")).matchAll(/^    "(\w+)": spec/gm)].map(m=>m[1]);assert.deepEqual(ids,p);assert.deepEqual(dim("assets/chalet/trainer-battle.png"),[96*8,96*ids.length]);});
