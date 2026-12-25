const test=require("node:test"),assert=require("node:assert");
globalThis.hhSitioFlags={lv:2,farm:3,forge:2,toca:2,academia:2,lab:4,crcasa:1,ponte:1,celeiro:1,poco:1,lotes:"abcdfh"};
require("../scripts/world-maps-altamuralha.js");require("../scripts/world-maps-sitio.js");
test("a quadra do Chalé fica livre, com os dois lados e o caminho até a estrada",()=>{const m=globalThis.hhWorldDefs.sitio(),q=m.quadra,K=(x,y)=>y*m.w+x;assert.ok(q);
  for(let y=q.y;y<q.y+q.h;y++)for(let x=q.x;x<q.x+q.w;x++)assert.ok(!m.solid[K(x,y)],`${x},${y}`);
  for(const [x,y] of q.lados)assert.ok(x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h);assert.equal(q.lados[0][0],q.meio[0]);assert.equal(m.acts.get(K(53,40))?.t,"quadra");
  const seen=new Set([K(51,45)]),f=[[51,45]];while(f.length){const [x,y]=f.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=K(x+a,y+b);if(!seen.has(k)&&!m.solid[k]&&x+a>0&&x+a<m.w-1&&y+b>0&&y+b<m.h-1){seen.add(k);f.push([x+a,y+b]);}}}for(const [x,y] of q.lados)assert.ok(seen.has(K(x,y)));});
