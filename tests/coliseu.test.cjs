const test=require("node:test"),assert=require("node:assert"),fs=require("node:fs"),path=require("node:path");
const R=path.join(__dirname,".."),C=require("../scripts/coliseu-v8.js"),{check}=require("../scripts/world-check.cjs"),{M:MAPS}=check();
test("coliseu: os oito Mestres estão na arena, com time e golpes completos",()=>{
  const m=MAPS["hel-coliseu"],ids=m.npcs.filter(n=>n.ar).map(n=>n.ar).sort();assert.deepEqual(ids,Object.keys(C.MASTERS).sort());assert.equal(C.SETE.length,7);
  for(const k in C.MASTERS){const T=C.MASTERS[k].team;assert.equal(T.length,k==="campeao"?6:5,k);for(const s of T){const [L,mv]=s.split("|");assert.equal(mv.split(",").length,4,s);const lv=L.split(",").map(q=>+q.split(":")[1]);assert.equal(lv[0],1,s);assert.deepEqual(lv,[...lv].sort((a,b)=>a-b),s);}
    for(const a of [1,20,50,100])for(const q of C.build(k,a)){assert.ok(q.sp&&q.lv>=5&&q.lv<=100);}}
  assert.ok(C.build("campeao",50).every(q=>q.lv>50));
});
test("coliseu: dá para chegar a pé saindo da Cidade de Helikon, e o mural funciona",()=>{
  assert.ok([...MAPS.helikon.warps.values()].some(w=>w.to==="hel-arena"));assert.ok([...MAPS["hel-arena"].warps.values()].some(w=>w.to==="hel-coliseu"));
  const m=MAPS["hel-coliseu"],mu=[...m.acts].filter(([,a])=>a.t==="mural").map(([k])=>[k%m.w,k/m.w|0]);assert.equal(mu.length,3);assert.ok(mu.some(([x,y])=>m.reach[(y+1)*m.w+x]));
});
test("moradores: a folha tem uma linha para cada nome da lista do mundo",()=>{
  const L=JSON.parse(fs.readFileSync(R+"/scripts/world-engine-v8.js","utf8").match(/NPC=(\[[^\]]+\])/)[1]),b=fs.readFileSync(R+"/assets/world/npcs.png");assert.equal(b.readUInt32BE(20),L.length*48);
  for(const m of Object.values(MAPS))for(const n of m.npcs)assert.ok(L.includes(n.id),n.id);
});
test("cartão público: o que chega pela rede é conferido",()=>{
  globalThis.window={hhCardLooks:{read:a=>({partner:"",hide:{},...a})}};delete require.cache[require.resolve("../scripts/public-card-v8.js")];require("../scripts/public-card-v8.js");const P=globalThis.window.hhPubCard;
  const c=P.clean({n:"x".repeat(200),mo:"9e99",id:"<b>",st:99,ph:"https://mau.com/a.png",bd:[["a","<i>",1]],tm:[["1","Pikachu","Electric",500,"javascript:1"],...Array(9).fill(["2","b","Fire",1,""])]});
  assert.equal(c.n.length,40);assert.equal(c.id,"00000");assert.equal(c.st,5);assert.equal(c.ph,"");assert.equal(c.bd[0][1],"");assert.equal(c.tm.length,6);assert.equal(c.tm[0][3],100);assert.equal(c.tm[0][4],"");assert.equal(P.clean(null),null);assert.equal(P.clean({n:"a"}).mo,null);
  assert.ok(P.okImg("https://raw.githubusercontent.com/PokeAPI/sprites/master/1.png"));delete globalThis.window;
});
