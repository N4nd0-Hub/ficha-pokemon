const test=require("node:test"),assert=require("node:assert");
const {check}=require("../scripts/world-check.cjs"),B=require("../scripts/world-builder-v8.js"),G=require("../scripts/world-ground-v8.js");
const {M,bad}=check();
test("mundo: portas, saídas, moradores, achados e chefes são alcançáveis a pé",()=>assert.deepEqual(bad,[]));
test("mundo: toda área de todas as regiões tem mapa, mato e chefe",()=>{
  for(const [r,L] of [["altamuralha",["trilhas","vale","quartzo","rio","encostas"]],["frostrine",["floresta","encostas","lago"]],["sylphora",["bosque","clareira","copa","riacho"]],["nerona",["praia","recifes","falesias","grutas"]],["aelora",["escarpas","ninho","cume"]],["lethe",["dunas","oasis","tempestades","ruinas"]],["typhon",["encostas","magma","obsidiana","cratera"]],["neoastra",["avenidas","usina","laboratorios","porto"]]])for(const a of L){const m=Object.values(M).find(x=>x.region===r&&x.area===a);assert.ok(m,`${r}:${a}`);assert.ok(m.boss);assert.ok(m.items.length>=6);}
});
test("mundo: todos os lugares estão ligados a pé, ida e volta",()=>{
  // o jardim de Frostrine só se liga depois da história (hhFrostValeria); tem teste próprio em frostrine.test.cjs
  const seen=new Set(["altamuralha","frost-jardim"]),q=["altamuralha"];while(q.length)for(const w of (x=>[...x.warps.values(),...x.dives.values()])(M[q.pop()]))if(M[w.to]&&!seen.has(w.to)){seen.add(w.to);q.push(w.to);}
  assert.equal(seen.size,Object.keys(M).filter(k=>!k.startsWith("sitio")).length);const s2=new Set(["frost-castelo"]),q2=["frost-castelo"];while(q2.length)for(const w of (x=>[...x.warps.values(),...x.dives.values()])(M[q2.pop()]))if(M[w.to]&&!s2.has(w.to)){s2.add(w.to);q2.push(w.to);}assert.equal(s2.size,seen.size-1);
});
test("mundo: escorregando no gelo ainda dá para chegar em tudo e voltar",()=>{
  for(const m of Object.values(M)){if(![...m.mat].includes(G.MAT.ice))continue;const K=(x,y)=>y*m.w+x,boss=(x,y)=>m.boss&&m.boss[0]===x&&m.boss[1]===y,npc=(x,y)=>m.npcs.some(n=>n.x===x&&n.y===y);
    const step=(x,y,d)=>{let t=B.canGo(m,x,y,d);if(!t||npc(t.x,t.y)||boss(t.x,t.y))return null;while(m.mat[K(t.x,t.y)]===G.MAT.ice&&!m.warps.has(K(t.x,t.y))){const n=B.canGo(m,t.x,t.y,d);if(!n||npc(n.x,n.y)||boss(n.x,n.y))break;t=n;}return t;};
    const run=s=>{const o=new Set([K(...s)]),q=[s];while(q.length){const [x,y]=q.pop();for(const d in B.DIRS){const t=step(x,y,d);if(!t)continue;const k=K(t.x,t.y);if(!o.has(k)){o.add(k);if(!m.warps.has(k))q.push([t.x,t.y]);}}}return o;};
    const from=run([m.spawn[0],m.spawn[1]]),near=(x,y)=>[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>from.has(K(x+a,y+b)));
    if(m.boss)assert.ok(near(...m.boss),`${m.id}: chefe`);for(const [k,a] of m.acts)if(["nest","chest"].includes(a.t))assert.ok(near(k%m.w,k/m.w|0),`${m.id}: ${a.t}`);
    for(const k of [...from].filter((_,i)=>i%97===0)){if(m.warps.has(k))continue;const b=run([k%m.w,k/m.w|0]);assert.ok([...m.warps.keys()].some(w=>b.has(w)),`${m.id}: preso em ${k%m.w},${k/m.w|0}`);}
  }
});
