/* confere os mapas e, com um caminho, grava o mapa inteiro em RGBA cru para prévia */
const G=require("./world-ground-v8.js"),A=require("./world-atlas-data.js"),W=require("./world-builder-v8.js"),fs=require("fs");
let D=require("./world-maps-altamuralha.js");for(const n of ["frostrine","helikon","aelora","typhon","fundo","sitio","casa"])if(fs.existsSync(__dirname+`/world-maps-${n}.js`))require(`./world-maps-${n}.js`);if(fs.existsSync(__dirname+"/world-life-v8.js"))require("./world-life-v8.js");D=globalThis.hhWorldDefs;
function check(){const M={},bad=[];for(const id in D){try{M[id]=D[id]();}catch(e){bad.push(id+": "+e.stack.split("\n").slice(0,3).join(" "));}}
  for(const id in M){const m=M[id],K=(x,y)=>y*m.w+x,r=m.reachS,near=(x,y)=>[[0,1],[0,-1],[1,0],[-1,0],[0,2]].some(([a,b])=>r[K(x+a,y+b)]);
    if(m.solid[K(...m.spawn)])bad.push(id+": início bloqueado");
    for(const [k,w] of m.warps){const x=k%m.w,y=k/m.w|0;if(!m.reach[k])bad.push(`${id}: passagem inalcançável ${x},${y} → ${w.to}`);if(w.to[0]==="#")continue;const t=M[w.to];if(!t){bad.push(`${id}: destino ${w.to} não existe`);continue;}if(w.surf){if(!t.wet[w.y*t.w+w.x]||!t.reachS[w.y*t.w+w.x])bad.push(`${id}: subida ruim em ${w.to} ${w.x},${w.y}`);continue;}if(t.solid[w.y*t.w+w.x]||!t.reach[w.y*t.w+w.x]||t.warps.has(w.y*t.w+w.x))bad.push(`${id}: chegada ruim em ${w.to} ${w.x},${w.y}`);}
    for(const [k,q] of m.dives){const t=M[q.to];if(!m.wet[k]||!m.reachS[k])bad.push(`${id}: mergulho fora da água ${k%m.w},${k/m.w|0}`);if(!t||t.solid[q.y*t.w+q.x]||!t.reach[q.y*t.w+q.x]||t.warps.has(q.y*t.w+q.x))bad.push(`${id}: mergulho ruim para ${q.to}`);}
    for(const [x,y,s] of m.items)if(!(s?m.reachS:m.reach)[K(x,y)])bad.push(`${id}: achado inalcançável ${x},${y}`);
    m.npcs.forEach(n=>{if(!near(n.x,n.y)&&!n.counter)bad.push(`${id}: ${n.id} ${n.x},${n.y} inalcançável`);if(m.solid[K(n.x,n.y)])bad.push(`${id}: ${n.id} ${n.x},${n.y} dentro de algo`);});
    for(const [k,a] of m.acts){const x=k%m.w,y=k/m.w|0;if(!["nest","chest","spring","sign","say","clam"].includes(a.t))continue;if(!near(x,y)&&!(a.t==="say"&&r[K(x,y+1)]))bad.push(`${id}: ${a.t} ${x},${y} inalcançável`);}
    if(m.kind==="in"||m.kind==="cave")for(const [,w] of m.warps){if(w.surf)continue;const t=M[w.to];if(!t)continue;const doors=[...t.warps].filter(([,q])=>q.to===id&&q.door).map(([k])=>[k%t.w,(k/t.w|0)+1]);if(doors.length&&!doors.some(d=>d[0]===w.x&&d[1]===w.y))bad.push(`${id}: volta em ${w.x},${w.y} mas a porta é ${doors.join(" ou ")}`);}
    if(m.boss&&!near(...m.boss))bad.push(`${id}: chefe inalcançável ${m.boss}`);if(m.boss&&m.solid[K(...m.boss)])bad.push(`${id}: chefe preso`);
    const n=[...m.tall].filter((v,i)=>v&&r[i]).length;if(m.area&&n<60)bad.push(`${id}: pouco mato (${n})`);
  }return {M,bad};}
module.exports={check,D};
if(require.main===module){const {M,bad}=check();console.log(Object.entries(M).filter(([,m])=>m.kind!=="in").map(([k,m])=>`${k} ${m.w}×${m.h} obj ${m.objs.length} itens ${m.items.length} mato ${[...m.tall].filter(Boolean).length}`).join("\n"));console.log(bad.length?bad.join("\n"):"tudo certo");
  for(const id of process.argv.slice(2)){const m=M[id];if(!m)continue;const p=G.paint(m,0,0,m.w*24,m.h*24);fs.writeFileSync(`/tmp/w-${id}.raw`,Buffer.from(p.buffer));fs.writeFileSync(`/tmp/w-${id}.json`,JSON.stringify({w:m.w,h:m.h,objs:m.objs,npcs:m.npcs,tall:[...m.tall],items:m.items,boss:m.boss,solid:[...m.solid]}));}}
