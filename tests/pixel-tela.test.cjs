const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const R=path.join(__dirname,".."),{hhTela,hhRitmo,cor}=require("../scripts/pixel-tela-v8.js"),L=f=>fs.readFileSync(path.join(R,f),"utf8");
function mock(W,H){const log=[];const ctx=n=>({canvas:null,globalAlpha:1,imageSmoothingEnabled:true,n,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(...a){log.push("put");ctx.img=a[0];},drawImage(){log.push("draw");},fillRect(){log.push("rect");},clearRect(){log.push("clear");},save(){log.push("save");},restore(){log.push("restore");}});
  global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx("t")})};const r=ctx("r");r.canvas={width:W,height:H};return {r,log};}
test("lê as cores que os efeitos usam",()=>{
  assert.deepEqual(cor("#fff"),[0xffffff,255]);assert.deepEqual(cor("#ff0000"),[255,255]);assert.deepEqual(cor("#00000040"),[0,64]);assert.deepEqual(cor("rgba(255,0,0,0.5)"),[255,128]);assert.equal(cor({}),null);assert.equal(cor("red"),null);
});
test("milhares de quadradinhos viram uma entrega só",()=>{
  const {r,log}=mock(50,40),g=hhTela(r);g.clearRect(0,0,50,40);for(let i=0;i<5000;i++){g.fillStyle=i%2?"#ffffff":"#ff0000";g.fillRect(i%50,i%40,1,1);}g.solta();
  assert.equal(log.filter(x=>x==="draw").length,1);assert.equal(log.filter(x=>x==="rect").length,0);
});
test("mistura transparência como o canvas e respeita as bordas",()=>{
  const {r}=mock(4,4),g=hhTela(r);g.fillStyle="#000000";g.fillRect(-2,-2,20,20);g.fillStyle="#ffffff";g.globalAlpha=.5;g.fillRect(1,1,1,1);
  const p=g.b[1*4+1];assert.ok(Math.abs((p&255)-128)<=1);assert.equal(p>>>24,255);assert.equal(g.b[0],0xff000000);
});
test("tela vazia não é limpa de novo; a ordem com save é mantida",()=>{
  const {r,log}=mock(9,9),g=hhTela(r);g.clearRect(0,0,9,9);g.clearRect(0,0,9,9);assert.equal(log.length,0);
  g.fillStyle="#123456";g.fillRect(0,0,1,1);g.save();assert.deepEqual(log.slice(-2),["draw","save"]);g.clearRect(0,0,9,9);assert.equal(log.at(-1),"clear");
});
test("desenho pesado espaça os quadros, com limite",()=>{const r=hhRitmo(31,100);assert.equal(r.passo,31);for(let i=0;i<40;i++)r.conta(25);assert.ok(r.passo>70&&r.passo<=100);for(let i=0;i<200;i++)r.conta(1);assert.equal(r.passo,31);});
test("efeitos usam a tela, e as reações não criam um elemento animado por emoji",()=>{
  for(const f of ["domain-scenes","field-fx","attack-fx","tera-fx","mega-fx","z-fx"])assert.match(L(`scripts/${f}-v8.js`),/hhTela/,f);
  const h=L("index.html");assert.ok(h.indexOf("pixel-tela-v8.js")<h.indexOf("tera-fx-v8.js?"));assert.match(L("scripts/luta-registro-v8.js"),/function reage\(/);
  assert.match(L("styles/arena-online-v7.css"),/\.ar7\.em-luta::before\{animation:none\}/);
});
