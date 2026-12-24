const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
require("../scripts/world-atlas-data.js");const A=globalThis.hhWorldAtlas,J=require("../scripts/jardim-v8.js"),{merge}=require("../scripts/chat-v8.js");
test("jardim: toda peça tem desenho, medida certa e aparece em uma aba",()=>{
  const all=new Set(J.CATS.flatMap(c=>c[2]));let deco=0;
  for(const [k,b] of Object.entries(J.ITEMS)){assert.ok(all.has(k),k);assert.ok(b.n&&b.c,k);assert.ok(/^[a-z0-9_]+$/.test(k)||/[A-Z]/.test(k)===false,k);if(!b.path&&!b.tree)deco++;
    const L=b.cov?[0,1,2].flatMap(i=>["","_p","_b"].map(s=>"o_"+k+i+s)):b.path?Array.from({length:16},(_,i)=>k+i):b.f?[k,k+"_v"]:b.r||[b.tree||b.s];for(const s of L)assert.ok(A[s],s);
    if(!b.path&&!b.f&&!b.tree&&!b.cov)L.forEach((s,i)=>assert.deepEqual(J.dim(b,{r:i}),A[s].slice(6,8),s));}
  assert.ok(deco>=50,`${deco} enfeites`);
});
test("jardim: cobertura só ocupa os quatro cantos e custa mais quando é maior",()=>{
  const b=J.ITEMS.tenda;assert.deepEqual(J.dim(b,{z:2}),[6,4]);assert.deepEqual(J.posts(10,20,4,3),[[10,20],[13,20],[10,18],[13,18]]);assert.equal(J.cost(b,2).madeira,b.c.madeira*3);assert.equal(J.cost(b).madeira,b.c.madeira);
});
test("jardim: reta, área, cercado e pincel largo",()=>{
  assert.equal(J.line([0,0],[4,2]).length,5);assert.equal(J.area([3,3],[0,0]).length,16);assert.equal(J.area([0,0],[3,3],1).length,12);assert.equal(J.fat([[0,0]],3).length,9);assert.equal(J.fat([[0,0],[1,0]],2).length,6);
});
test("conversa: guarda só 24 horas e não repete a mesma fala",()=>{
  const now=1e12,h=36e5,s=[{n:"Faye",s:"oi",t:now-2*h},{n:"Owen",s:"velha",t:now-25*h},{n:"Owen",s:"kk",t:now-h}],l=[{n:"♛ Owen",s:"kk",t:now-h+900},{n:"Faye",s:"só aqui",t:now-60},{n:"Faye",s:"antiga",t:now-30*h}];
  assert.deepEqual(merge(s,l,now).map(q=>q.s),["oi","kk","só aqui"]);assert.equal(merge([s[2]],[l[0],{...l[0],t:now-5}],now).length,2);
});
test("poses: a folha de sentar tem uma linha por treinador",()=>{const b=fs.readFileSync("assets/chalet/trainer-rest.png"),r=fs.readFileSync("assets/chalet/trainer-poses.png");assert.equal(b.readUInt32BE(16),960);assert.equal(b.readUInt32BE(20),r.readUInt32BE(20));});
