const test=require("node:test"),assert=require("node:assert/strict"),X=require("../scripts/world-maps-exped.js"),R=require("../scripts/exped-regras-v8.js"),D=globalThis.hhWorldDefs;
test("missões: cada região tem reserva e esconderijo, e tudo se alcança com salto e escalada",()=>{
  assert.equal(X.REGS.length,18);for(const r of X.REGS)for(const k of ["cap","cov"]){const m=D[`exp-${r}-${k}`](),a=X.alcance(m),K=(x,y)=>y*m.w+x;assert.equal(m.exped.k,k);
    assert.equal(m.pistas.length,3);for(const [x,y] of [...m.pistas,...m.caixas])assert.ok(a[K(x,y)],`${m.id} ${x},${y}`);for(const n in m.pontosX){const [x,y]=m.pontosX[n];let ok=0;for(let j=-3;j<4;j++)for(let i=-3;i<4;i++)if(a[K(x+i,y+j)])ok=1;assert.ok(ok,m.id+" "+n);}
    assert.ok(!m.reach[K(...m.pontosX.T)],`${m.id}: dá para chegar ao fim a pé`);assert.ok([...m.warps.values()].every(w=>w.to==="#volta"));}});
test("missões: três contratos por dia, iguais para todos e diferentes no dia seguinte",()=>{for(const r of X.REGS){const a=R.contratos(r,50,[10,20]);assert.deepEqual(a.map(q=>q.k),["cap","cov","cov"]);assert.deepEqual(a,R.contratos(r,50,[10,20]));assert.ok(a[2].duro&&a[2].g>a[1].g);assert.notEqual(a[1].n,a[2].n);}});
test("missões: sem ser visto vale metade a mais, cada prova 10%",()=>{const c={g:1000};assert.equal(R.paga(c),1000);assert.equal(R.paga(c,{limpo:true}),1500);assert.equal(R.paga(c,{limpo:true,provas:3}),1800);});
test("missões: o vigia enxerga em cone, parede tapa, e agachado no mato não é visto",()=>{
  const w=15,m={w,h:15,solid:new Uint8Array(225),wet:new Uint8Array(225),lvl:new Uint8Array(225),tall:new Uint8Array(225)},v=(x,y)=>R.cone(m,7,7,"right",5).some(q=>q[0]===x&&q[1]===y);assert.ok(v(10,7)&&v(11,8));assert.ok(!v(4,7));m.solid[7*w+9]=1;assert.ok(!v(11,7));
  assert.equal(R.percebe({d:2,r:5,mato:1,agachado:1}),0);assert.ok(R.percebe({d:3,r:5})>R.percebe({d:3,r:5,agachado:1}));assert.ok(R.percebe({d:3,r:5,correndo:1})>R.percebe({d:3,r:5}));});
