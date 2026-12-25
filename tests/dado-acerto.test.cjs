const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const L=f=>fs.readFileSync(__dirname+"/../"+f,"utf8");
test("dado de acerto rola antes de o texto entregar o resultado",()=>{
  const s=L("scripts/arena-online-v7.js"),q=s.slice(s.indexOf("async function playQueue"));
  assert.ok(q.indexOf("rolaDado(ev)")>0&&q.indexOf("rolaDado(ev)")<q.indexOf("playEvent(ev,s)"));
  assert.match(s,/ev\.acc==null&&!ev\.crit/);assert.match(s,/TRANSIENT=.*dado8/);
});
test("dado: desenha todos os números de 1 a 100, no acerto, no erro e no crítico, em qualquer momento",()=>{
  const w={};new Function("window","document",L("scripts/dado-acerto-v8.js"))(w,{});const D=w.hhDado;let im;
  const g={createImageData:(a,b)=>({data:new Uint8ClampedArray(a*b*4)}),putImageData:x=>{im=x;}},fs_=[{x:9,y:9,nx:1,ny:0,g:9,l:1,c:[1,1,1],c2:[2,2,2],s:true}];
  for(let r=1;r<=100;r++)for(const o of [{},{miss:true},{crit:true}])for(const t of [0,300,D.GIRO,D.REVELA,1200]){D.pinta(g,{t,o:{roll:r,acc:r%7?85:null,...o},ramp:D.rampa(r%2?"#3d7fd6":""),faiscas:fs_});assert.ok(im.data.some(v=>v));}
  D.pinta(g,{t:D.FIM,o:{roll:5,acc:90},ramp:D.rampa("#fff"),faiscas:[]});assert.ok(D.REVELA<900);
});
