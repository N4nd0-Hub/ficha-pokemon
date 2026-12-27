const test=require("node:test"),assert=require("node:assert");
const {D}=require("../scripts/world-check.cjs"),SM=require("../scripts/world-maps-sitio.js");
const all={lv:2,farm:3,apr:3,forge:2,beds:15,trees:7,orch:6,ponte:1,trilha:1,celeiro:1,pier:1,poco:1};
const make=f=>{globalThis.hhSitioFlags=f;const m=D.sitio();delete globalThis.hhSitioFlags;return m;};
const near=(m,x,y)=>[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>m.reach[(y+b)*m.w+x+a]);
test("sítio: o mato é o mesmo para todos, com ou sem obras prontas",()=>{
  const a=make({}),b=make(all);assert.ok(a.wild.size>1000);let dif=0;for(const [k,n] of a.wild)if(b.wild.get(k)!==n)dif++;assert.ok(dif<25,`${dif} diferentes`);
});
test("sítio: tudo que tem ação fica ao alcance, em cada etapa",()=>{
  for(const f of [{},{lv:1,farm:1,beds:7},{farm:2,orch:3,beds:9,apr:1,trees:3},all]){const m=make(f);for(const [k,a] of m.acts){const x=k%m.w,y=k/m.w|0;if(m.stair[k]||["trilha"].includes(a.v)||a.t==="sign"||a.t==="spring")continue;assert.ok(near(m,x,y)||near(m,x-1,y)||near(m,x+1,y),`${a.t} ${a.v??a.i??""} em ${x},${y}`);}
    assert.ok([...m.warps.values()].some(w=>w.to==="#casa")&&[...m.warps.values()].some(w=>w.to==="sitio-sul"));}
});
test("sítio: ponte e trilha abrem lugares novos",()=>{
  const a=make({}),b=make(all),at=(m,x,y)=>!!m.reach[y*m.w+x];assert.equal(at(a,99,60),false);assert.equal(at(b,99,60),true);assert.equal(at(a,48,6),false);assert.equal(at(b,48,6),true);
});
test("sítio: o mato não prende ninguém nos caminhos nem na porta",()=>{const m=make(all);for(const k of m.wild.keys())assert.ok(!m.keep[k]&&!m.warps.has(k)&&!m.solid[k]);assert.ok(!SM.open(m,52,31));});

test("casa: todo cômodo e quarto tem entrada, e as escadas ligam os andares",()=>{
  const MP=require("../scripts/world-maps-casa.js"),M={"sitio-casa":D["sitio-casa"](),"sitio-cima":D["sitio-cima"]()};for(const z of Object.values(MP.ZONES))M[z.map]=M[z.map]||D[z.map]();assert.equal(MP.ROOMS.length,8);
  for(const z of [...Object.values(MP.ZONES),...MP.ROOMS]){const m=M[z.map];for(let y=0;y<z.h;y++)for(let x=0;x<z.w;x++){if((z.block||[]).some(b=>x>=b[0]&&x<b[0]+b[2]&&y>=b[1]&&y<b[1]+b[3]))continue;assert.ok(m.reach[(z.y+y)*m.w+z.x+x],`${z.n||z.i} ${x},${y}`);}for(const [x,y] of z.ins)assert.ok(x>=0&&y>=0&&x<z.w&&y<z.h);}
  assert.ok([...M["sitio-casa"].warps.values()].some(w=>w.to==="sitio-cima")&&[...M["sitio-casa"].warps.values()].some(w=>w.to==="#fora")&&[...M["sitio-cima"].warps.values()].some(w=>w.to==="sitio-casa"));
});
test("corredor dos quartos: nada na frente das portas e das placas",()=>{
  const D=globalThis.hhWorldDefs||window.hhWorldDefs,MP=require("../scripts/world-maps-casa.js"),{CHAO,PAREDE}=require("../scripts/corredor-v8.js"),m=D["sitio-cima"]();
  for(const [t,x,y] of CHAO){assert.equal(m.solid[y*m.w+x],0,t);for(const r of MP.ROOMS)assert.ok(!(x>=r.x+3-(/bench|dresser|showcase/.test(t)?1:0)&&x<=r.x+5&&y>=r.y+8&&y<=r.y+11),t+" na porta "+r.i);}
  for(const [t,x] of PAREDE)for(const r of MP.ROOMS)assert.ok(!(x>=r.x+3&&x<=r.x+5),t);
});
