const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const R=f=>fs.readFileSync(path.join(__dirname,"../scripts",f),"utf8"),g={};new Function("window",R("world-atlas-data.js"))(g);const AT=g.hhWorldAtlas||globalThis.hhWorldAtlas,src=R("casa-v8.js");
const cats=src.slice(src.indexOf("const CATS={"),src.indexOf("const CICO=")),keys=[...cats.matchAll(/"([^"]+)"/g)].flatMap(m=>m[1].split(" ")).map(q=>q.split(":")[0]);
test("todo móvel do catálogo tem desenho e aparece uma vez só",()=>{assert.ok(keys.length>200);assert.deepEqual(keys.filter(k=>!AT["h_"+k]),[]);assert.equal(new Set(keys).size,keys.length);});
test("de lado a peça troca largura por fundura; de costas fica igual",()=>{for(const k of keys){const f=AT["h_"+k],s=AT["h_"+k+"_s"],b=AT["h_"+k+"_b"];if(b)assert.deepEqual([b[6],b[7]],[f[6],f[7]],k);if(s&&!/^(throne|bed|pokebed|bigbed)$/.test(k))assert.deepEqual([s[6],s[7]],[f[7],f[6]],k);}});
test("todo piso e parede do menu tem desenho",()=>{for(const [n,p] of [["WALLS","hw_"],["FLOORS","hf_"]]){const L=JSON.parse(new RegExp("const "+n+"=(\\[\\[.*?\\]\\]);").exec(src)[1]);assert.deepEqual(L.filter(q=>!AT[p+q[0]]),[]);}});
