/* ============================================================
   V8 — Dentro do chalé: térreo (sala, cozinha, oficina, ninho dos Pokémon e
   biblioteca) e segundo andar (8 quartos). Só as paredes, portas e escadas;
   piso, papel de parede e móveis são de casa-v8.js, porque cada mesa muda.
   ============================================================ */
(function(root){
  "use strict";
  const MAT=root.hhWorldGround?.MAT,DEF=root.hhWorldDefs,BD=root.hhWorldBuilder;if(!DEF||!BD)return;
  /* x,y = primeiro quadrado de chão; ins = quadrados por onde se entra (dentro do cômodo) */
  const ZONES={
    cozinha:{map:"sitio-casa",n:"Cozinha",x:2,y:4,w:13,h:8,ins:[[12,4],[12,5],[12,6]]},
    sala:{map:"sitio-casa",n:"Sala",x:16,y:4,w:21,h:22,ins:[[9,21],[10,21],[11,21],[0,4],[0,5],[0,6],[20,4],[20,5],[20,6],[0,16],[0,17],[0,18],[20,16],[20,17],[20,18],[15,2],[16,2],[17,2]],block:[[15,0,3,2]]},
    oficina:{map:"sitio-casa",n:"Oficina",x:38,y:4,w:13,h:8,ins:[[0,4],[0,5],[0,6]]},
    ninho:{map:"sitio-casa",n:"Cantinho dos Pokémon",x:2,y:16,w:13,h:10,ins:[[12,4],[12,5],[12,6]]},
    biblioteca:{map:"sitio-casa",n:"Biblioteca",x:38,y:16,w:13,h:10,ins:[[0,4],[0,5],[0,6]]}};
  /* Casa dos Pokémon (a do sítio e as dos lotes) e a Casa da Vila */
  const SM=root.hhSitioMap,TOCAS=["sitio-toca",...(SM?.LOTS||[]).map((_,i)=>"sitio-toca-"+i)];
  TOCAS.forEach((id,i)=>{ZONES["toca"+(i?i-1:"")]={map:id,n:i?`Casa dos Pokémon do lote ${i}`:"Casa dos Pokémon",x:2,y:4,w:17,h:10,ins:[[7,9],[8,9],[9,9]]};});
  ZONES.academia={map:"sitio-academia",n:"Academia",x:2,y:4,w:19,h:11,ins:[[8,10],[9,10],[10,10]]};
  ZONES.lab={map:"sitio-lab",n:"Laboratório",x:2,y:4,w:19,h:11,ins:[[8,10],[9,10],[10,10]]};
  const V=(n,x,y,left,own)=>({map:"sitio-vila",n,x,y,w:9,h:7,own,ins:[3,4,5].map(q=>[left?8:0,q])});
  ZONES.vsala={map:"sitio-vila",n:"Casa da Vila",x:12,y:4,w:11,h:18,ins:[...[3,4,5,14,15,16].flatMap(q=>[[0,q],[10,q]]),[4,17],[5,17],[6,17]]};
  Object.assign(ZONES,{vlyra:V("Quarto da Lyra",2,4,1,"lyra"),vkleon:V("Quarto do Kleon",24,4,0,"kleon"),vadrien:V("Quarto do Adrien",2,15,1,"adrien"),vharuto:V("Quarto do Haruto",24,15,0,"haruto")});
  const RX=[2,13,30,41],RY=[4,21];
  /* quartos na mesma ordem de sempre: 6 jogadores e 2 livres */
  const ROOMS=[0,1,2,3,4,5,6,7].map(i=>({map:"sitio-cima",i,x:RX[i%4],y:RY[i>>2],w:10,h:8,ins:[[4,7],[5,7]]}));
  const HALL={map:"sitio-cima",n:"Corredor",x:24,y:4,w:5,h:31};
  function base(id,name,w,h,spawn){const b=BD.Builder(id,{name,region:"chale",w,h,biome:"casa",base:"void",kind:"in",seed:9,spawn});b.level(0,0,w,h,1,2);b.room_=(x,y,a,c,f=2)=>b.each(x,y-f,a,c+f,i=>{b.m.lvl[i]=0;b.m.mat[i]=MAT.wood;});return b;}
  DEF["sitio-casa"]=()=>{const b=base("sitio-casa","Chalé",53,27,[26,25]),M=b.m;
    for(const k in ZONES){const z=ZONES[k];b.room_(z.x,z.y,z.w,z.h);}
    for(const [x,y] of [[15,8],[37,8],[15,20],[37,20]])b.room_(x,y,1,3);
    b.room_(25,26,3,1,0);b.warp(25,26,3,1,"#fora",0,0,"down",{same:1});
    b.obj("h_escada",31,5);for(let x=31;x<34;x++){M.solid[b.K(x,5)]=1;M.warps.set(b.K(x,5),{to:"sitio-cima",x:x-6,y:6,face:"down",door:1});}
    M.fs.fill(2);const o=b.done();o.wild=new Map();o.casa=1;return o;};
  DEF["sitio-cima"]=()=>{const b=base("sitio-cima","Quartos",53,36,[26,7]),M=b.m;
    for(const r of ROOMS)b.room_(r.x,r.y,r.w,r.h);
    b.room_(2,15,49,3);b.room_(2,32,49,3);b.room_(HALL.x,HALL.y,HALL.w,HALL.h);
    for(const r of ROOMS)b.room_(r.x+4,r.y+8,2,3,0);
    b.obj("h_descida",25,5);for(let x=25;x<28;x++){M.solid[b.K(x,5)]=1;M.warps.set(b.K(x,5),{to:"sitio-casa",x:x+6,y:6,face:"down",door:1});}
    ROOMS.forEach((r,i)=>M.acts.set(b.K(r.x+3,r.y+10),{t:"quarto",i}));
    M.fs.fill(2);const o=b.done();o.wild=new Map();o.casa=1;return o;};
  /* Casa dos Pokémon: um salão só, com a porta embaixo */
  TOCAS.forEach((id,i)=>{DEF[id]=()=>{const b=base(id,"Casa dos Pokémon",21,15,[10,13]),M=b.m,z=ZONES["toca"+(i?i-1:"")],[lx,ly]=i?[SM.LOTS[i-1][0],SM.LOTS[i-1][1]-1]:SM.TOCA,[dx,dy]=SM.doorOf("toca1",lx,ly);
    b.room_(z.x,z.y,z.w,z.h);b.room_(9,14,3,1,0);b.warp(9,14,3,1,"sitio",dx,dy,"down",{same:1});M.fs.fill(2);const o=b.done();o.wild=new Map();o.casa=1;return o;};});
  DEF["sitio-academia"]=()=>{const b=base("sitio-academia","Academia",23,16,[11,14]),M=b.m,z=ZONES.academia,[dx,dy]=SM.doorOf("academia1",...SM.ACAD);
    b.room_(z.x,z.y,z.w,z.h);b.room_(10,15,3,1,0);b.warp(10,15,3,1,"sitio",dx,dy,"down",{same:1});M.fs.fill(2);const o=b.done();o.wild=new Map();o.casa=1;return o;};
  DEF["sitio-lab"]=()=>{const b=base("sitio-lab","Laboratório",23,16,[11,14]),M=b.m,z=ZONES.lab,[dx,dy]=SM.doorOf("lab1",...SM.LAB);
    b.room_(z.x,z.y,z.w,z.h);b.room_(10,15,3,1,0);b.warp(10,15,3,1,"sitio",dx,dy,"down",{same:1});M.fs.fill(2);const o=b.done();o.wild=new Map();o.casa=1;return o;};
  DEF["sitio-vila"]=()=>{const b=base("sitio-vila","Casa da Vila",35,23,[17,21]),M=b.m,[dx,dy]=SM.doorOf("vila",...SM.VILA);
    for(const k of ["vsala","vlyra","vkleon","vadrien","vharuto"]){const z=ZONES[k];b.room_(z.x,z.y,z.w,z.h);}
    for(const [x,y] of [[11,7],[23,7],[11,18],[23,18]])b.room_(x,y,1,3);b.room_(16,22,3,1,0);b.warp(16,22,3,1,"sitio",dx,dy,"down",{same:1});M.fs.fill(2);const o=b.done();o.wild=new Map();o.casa=1;return o;};
  root.hhCasaMap={TOCAS,ZONES,ROOMS,HALL};
  if(typeof module!=="undefined")module.exports=root.hhCasaMap;
})(typeof window!=="undefined"?window:globalThis);
