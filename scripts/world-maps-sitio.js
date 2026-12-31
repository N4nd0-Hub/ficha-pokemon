/* ============================================================
   V8 — Mundo: o Sítio do Chalé. O terreno é fixo; o que os jogadores mudam
   (mato, árvores, terra, plantas, cercas…) fica por cima, em sitio-v8.js.
   root.hhSitioFlags diz o que já foi construído.
   ============================================================ */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const B=root.hhWorldBuilder||(node?require("./world-builder-v8.js"):null),{Builder}=B,A=root.hhWorldAtlas||(node?require("./world-atlas-data.js"):null),G=root.hhWorldGround||(node?require("./world-ground-v8.js"):null);
  if(node&&!root.hhWorldDefs)require("./world-maps-altamuralha.js");
  const DEF=root.hhWorldDefs,inn=root.hhWorldInn;
  const F=()=>({lv:0,farm:0,apr:0,forge:0,beds:4,trees:0,orch:0,matriz:0,estatua:0,toca:0,academia:0,lab:0,lotes:"",crcasa:0,crninho:0,crchoca:0,crlago:0,crsorte:0,ponte:0,trilha:0,celeiro:0,pier:0,poco:0,...(root.hhSitioFlags||{})});
  const BEDS=[],APR=[],ORC=[];
  /* lotes: canto de baixo à esquerda de cada terreno de 7 × 5, em duas ruas; TOCA e VILA são as casas fixas */
  const LOTS=[[49,56],[58,56],[67,56],[49,67],[58,67],[67,67]],LK="abcdfh",TOCA=[25,53],VILA=[62,26],FORJA=[23,38],ACAD=[35,43],LAB=[75,54];
  /* Creche: casinha em cima e cercado embaixo; CRN = os dois ninhos, CRB = por onde os casais andam */
  const CR=[35,48],CRN=[[35,51],[40,51]],CRB=[35,50,41,55];
  const doorOf=(n,x,y)=>[x+(A[n][8]?.door||0),y+1];
  /* o que cada construção põe no lote; devolve onde fica a porta, se tiver */
  function lot(b,o,x,y,i){
    const act=(n,X,Y,t="lote")=>{b.obj(n,X,Y);const a=A[n],m=b.m;for(let q=0;q<a[6];q++)b.act(X+q,Y,{t,i});return b;};
    if(!o){b.obj("lote",x,y);act("obra",x+3,y-1);return;}
    if(o==="estufa"){b.house("estufa",x,y-1,["sitio-estufa-"+i,8,12,"up"],2,"dirt");act("placa",x+6,y);}
    else if(o==="toca"){b.house("toca1",x,y-1,["sitio-toca-"+i,10,13,"up"],2,"dirt");act("placa",x+6,y);}
    else if(o==="forja"){act("c_forja",x+1,y-1,"forja");act("placa",x+6,y);b.obj("barril",x,y-1);}
    else if(o==="silo"){act("silo",x+1,y-1);act("placa",x+6,y);b.obj("feno",x+4,y-1).obj("feno",x+5,y-1).obj("feno",x+4,y-3).obj("carroca",x+4,y);}
    else if(o==="apiario"){for(const [a,c] of [[1,-3],[3,-3],[5,-3],[2,-1],[4,-1]])act("colmeia",x+a,y+c,"coleta");for(const [n,a,c] of [["flor1",0,-3],["flor3",6,-3],["flor0",0,-1],["flor2",6,-1],["girassol",0,0],["flor1",2,0],["flor3",4,0]])b.obj(n,x+a,y+c);act("placa",x+6,y);}
    else if(o==="curral"){for(let q=0;q<7;q++){b.obj("cerca",x+q,y-4);if(q<2||q>3)b.obj("cerca",x+q,y);}for(let q=1;q<4;q++)b.obj("cercav",x,y-q).obj("cercav",x+6,y-q);act("cocho",x+1,y-3,"coleta");act("balde",x+4,y-3,"coleta");act("ninho",x+5,y-1,"coleta");b.obj("feno",x+1,y-1);act("placa",x+5,y+1);}
    else if(o==="praca"){b.fill(x,y-4,7,5,"pave",1);act("fonte",x+1,y-2,"coleta");for(const [n,a,c] of [["lampiao",0,-4],["lampiao",6,-4],["flor0",0,-2],["flor3",6,-2],["banco",0,0],["banco",3,0],["vaso",2,-4],["vaso",4,-4]])b.obj(n,x+a,y+c);act("placa",x+6,y);}
  }
  for(let j=0;j<3;j++)for(let i=0;i<5;i++)BEDS.push([73+i*3,26+j*3]);
  for(let i=0;i<7;i++)APR.push([24+(i%4)*4,24+Math.floor(i/4)*5]);
  for(let i=0;i<6;i++)ORC.push([73+(i%6)*3-(i>4?0:0),20]);
  DEF.sitio=()=>{
    const f=F(),b=Builder("sitio",{name:"Sítio do Chalé",region:"chale",w:112,h:96,biome:"vale",base:"grass",seed:417,spawn:[52,31],mood:""}),m=b.m,K=b.K;
    // relevo: a mata do norte fica em cima de um paredão, com um morro a oeste
    b.level(0,0,112,13,1);b.hill(12,33,9,8,1).hill(104,39,6,6,1);
    // rio, lago e ilha
    b.path([[95,0],[95,20],[94,33],[88,45],[87,58],[84,70],[78,81],[62,87]],9,"sand",0).path([[95,0],[95,20],[94,33],[88,45],[87,58],[84,70],[78,81],[62,87]],6,"water",0);
    b.path([[60,86],[62,96]],10,"sand",0).blob(58,86,17,7.6,"sand",.3).blob(58,86,15.2,6.2,"water",.3).path([[60,86],[62,96]],7,"water",0).path([[78,81],[62,87]],6,"water",0).blob(14,68,12,10,"sand",.5).blob(14,68,10.4,8.4,"water",.5);
    b.fall(93,13,6,2);
    b.each(0,0,112,96,(i,x,y)=>{if(m.lvl[i]&&m.mat[i]===G.MAT.sand)m.mat[i]=G.MAT.grass;});
    // caminhos
    b.path([[52,30],[52,44],[44,56],[44,70],[34,78],[34,95]],3,"dirt");
    b.path([[52,37],[70,37],[80,46]],2,"dirt").path([[52,37],[34,38],[24,46]],2,"dirt").path([[44,62],[26,66]],2,"dirt");
    b.path([[34,38],[30,26],[24,18]],2,"dirt").climb(24,12,2,2);b.path([[24,11],[24,7],[48,6],[70,6]],2,"dirt");
    b.fill(43,31,19,7,"pave",1);b.path([[62,34],[72,34]],2,"pave");
    // ponte para o bosque do leste
    b.path([[80,46],[83,46]],2,"dirt");const bx=f.ponte?[83,11]:[83,3];b.fill(bx[0],45,bx[1],3,"bridge",1);if(!f.ponte)b.fill(91,45,3,3,"bridge",1);
    b.path([[93,46],[100,54],[98,74],[92,84]],2,"dirt");
    if(!f.ponte)b.sign(81,44,"","obra").act(81,44,{t:"obra",v:"ponte"});
    // trilha da mata: pedras fecham a escada
    if(!f.trilha){b.obj("rock2",23,16).obj("obra",27,17).act(27,17,{t:"obra",v:"trilha"});for(const [x,y] of [[23,16],[24,16],[25,16]])b.act(x,y,{t:"obra",v:"trilha"});b.each(21,12,8,1,()=>{});for(const x of [22,26])b.obj("rock0",x,16);}
    // píer
    if(f.pier)b.fill(23,66,2,3,"dirt",1).fill(15,67,9,2,"bridge",1);else b.obj("obra",26,69).act(26,69,{t:"obra",v:"pier"});
    // casa e pátio
    const ch=A["chale"+f.lv],dx=ch[8].door,hx=52-dx;b.house("chale"+f.lv,hx,30,["#casa",0,0,"up"]);b.each(40,22,26,9,i=>b.keep[i]=1);
    b.obj("correio",58,33).act(58,33,{t:"correio"}).obj("mural",60,31).act(60,31,{t:"mural"}).act(61,31,{t:"mural"});
    for(const [n,x,y] of [["flor0",dx>2?hx-1:48,30],["bush2",44,30],["flor3",43,29],["bush0",42,27],["tree3",40,26],["tree1",44,21],["tree0",48,20],["pine0",52,20],["tree1",55,21],["tree4",59,22],["girassol",61,28],["girassol",62,28],["girassol",63,28],["flor1",62,29],["mesa",42,33],["banco",42,35]])if(b.free(x,y)||b.keep[K(x,y)]&&!m.solid[K(x,y)])b.obj(n,x,y);
    b.lamps("lampiao",[[47,32],[56,32],[45,39],[62,36],[31,39],[70,39],[37,79]]).obj("banco",45,31).obj("vaso",48,31).obj("vaso",55,31);
    if(f.poco)b.obj("poco",64,31).act(64,31,{t:"poco"}).act(65,31,{t:"poco"});else b.obj("obra",64,31).act(64,31,{t:"obra",v:"poco"});b.each(63,30,4,3,i=>b.keep[i]=1);
    // horta cercada
    b.each(70,16,19,19,i=>{if(m.mat[i]!==G.MAT.water)b.keep[i]=1;});
    for(let x=72;x<88;x++)if(x!==78&&x!==79)b.obj("cerca",x,36);for(let y=18;y<37;y++)if(y!==33&&y!==34&&y!==35)b.obj("cercav",71,y);
    b.path([[78.5,35],[78.5,38]],2,"dirt").path([[72,34],[78,34]],2,"pave");b.obj("espantalho",87,33).act(87,33,{t:"espantalho"});
    BEDS.forEach(([x,y],i)=>{m.objs.push({n:i<f.beds?"canteiro0":"canteirov",x,y,ghost:1,flat:1,bed:i});for(const q of [0,1]){m.solid[K(x+q,y)]=1;b.act(x+q,y,{t:"canteiro",i});}});
    ORC.forEach(([x,y],i)=>{if(i<f.orch)for(const q of [0,1])b.act(x+q,y,{t:"pomar",i});});
    // pomar de Apricorn
    b.each(22,20,18,12,i=>b.keep[i]=1);APR.forEach(([x,y],i)=>{if(i<f.trees)for(const q of [0,1])b.act(x+q,y,{t:"apricorn",i});});
    b.obj("aprcesto",36,30);for(const q of [0,1,2])b.act(36+q,30,{t:"cesto"});if(f.matriz)b.sign(30,26,["As árvores de Apricorn agora crescem na Matrix, no Bosque Encantado."]);
    if(f.estatua){b.obj("estouro",49,36);for(const q of [0,1])b.act(49+q,36,{t:"estatua"});}
    if(!f.apr)b.obj("obra",30,27).act(30,27,{t:"terreno",v:"apricorn"});
    // forja, estufa e celeiro
    b.each(23,40,9,7,i=>b.keep[i]=1);const [fx,fy]=FORJA;if(f.forge)b.obj("c_forja",fx,fy).obj("barril",fx+5,fy).obj("lampiao",fx-1,fy+1);else b.obj("obra",fx+2,fy);for(let x=fx;x<fx+5;x++)if(m.solid[K(x,fy)])b.act(x,fy,f.forge?{t:"forja"}:{t:"terreno",v:"forge"});b.each(fx-1,fy-3,8,6,i=>b.keep[i]=1);b.path([[fx+3.5,fy+1.5],[29,43]],2,"dirt");
    b.each(63,40,9,8,i=>b.keep[i]=1);if(f.farm>=3)b.house("estufa",64,45,["sitio-estufa",8,12,"up"],2,"dirt");else b.obj("obra",67,45).act(67,45,{t:"terreno",v:"farm"});
    b.each(11,45,10,8,i=>b.keep[i]=1);b.obj(f.celeiro?"celeiro1":"c_celeiro0",13,50);for(let x=13;x<18;x++)b.act(x,50,f.celeiro?{t:"celeiro"}:{t:"obra",v:"celeiro"});b.path([[24,46],[20,51],[16,52]],2,"dirt");if(!f.celeiro)b.obj("obra",19,51).act(19,51,{t:"obra",v:"celeiro"});else b.obj("feno",19,50).obj("feno",12,51).obj("carroca",20,48);
    // quadra de batalha: terra batida entre a praça da casa e a estrada; lados = onde cada treinador fica
    b.each(53,39,10,13,i=>b.keep[i]=1);b.fill(55,41,7,9,"dirt",1);b.obj("quadra",54,50,{flat:1});m.quadra={x:54,y:40,w:9,h:11,meio:[58,45],lados:[[58,41],[58,49]]};b.obj("placaquadra",53,40).act(53,40,{t:"quadra"});for(const y of [42,48])b.act(58,y,{t:"quadra"});b.obj("banco",55,39).obj("banco",60,39);if(!m.solid[K(53,51)])b.obj("lampiao",53,51);if(!m.solid[K(63,39)])b.obj("lampiao",63,39);
    // Casa dos Pokémon, ao lado do celeiro, com um quintal cercado
    const [tx,ty]=TOCA;b.each(tx-2,ty-6,11,12,i=>{if(m.mat[i]!==G.MAT.water)b.keep[i]=1;});b.path([[tx+3.5,ty+1],[tx+3.5,ty+3],[16,ty+1]],2,"dirt");
    if(f.toca){b.house("toca"+f.toca,tx,ty,["sitio-toca",10,13,"up"],2,"dirt");for(const x of [tx-1,tx+7])b.obj("cerca",x,ty+1);for(const [n,x,y] of [["flor3",tx,ty+1],["flor1",tx+1,ty+1],["flor0",tx+5,ty+1],["flor2",tx+6,ty+1],["lampiao",tx+7,ty+3],["barril",tx+7,ty]])if(b.free(x,y)||!m.solid[K(x,y)])b.obj(n,x,y);if(f.toca>1)b.obj("fogueira0",tx,ty+4).obj("banco",tx+5,ty+4);}
    else b.obj("obra",tx+3,ty).act(tx+3,ty,{t:"terreno",v:"toca"});
    // Academia, entre a estrada e a Creche
    const [ax,ay]=ACAD;b.each(ax-2,ay-5,12,7,i=>b.keep[i]=1);b.path([[ax+4,ay+1.5],[48,ay+1.5]],2,"dirt");
    if(f.academia){const d=doorOf("academia"+f.academia,ax,ay);b.house("academia"+f.academia,ax,ay,["sitio-academia",11,14,"up"],2,"dirt");for(const [n,x,y] of [["flor3",ax,ay+1],["flor0",ax+1,ay+1],["flor1",ax+6,ay+1],["lampiao",ax+9,ay],["banco",ax-2,ay+1]])if(x!==d[0]&&!m.solid[K(x,y)])b.obj(n,x,y);}
    else b.obj("obra",ax+3,ay).act(ax+3,ay,{t:"terreno",v:"academia"});
    // Laboratório, entre a ponte do bosque e a Rua dos Lotes
    const [qx,qy]=LAB,qn="lab"+(f.lab||1),qd=doorOf(qn,qx,qy);b.each(qx,qy-6,10,9,i=>{if(m.mat[i]!==G.MAT.water)b.keep[i]=1;});b.path([[qd[0]+.5,qy+1.5],[qd[0]+.5,59.5],[76,59.5]],2,"dirt");
    if(f.lab){b.house(qn,qx,qy,["sitio-lab",11,14,"up"],2,"dirt");for(const [n,x,y] of [["flor2",qx,qy+1],["flor1",qx+1,qy+1],["flor2",qx+6,qy+1],["flor1",qx+7,qy+1],["lampiao",qd[0]-2,qy+3],["lampiao",qd[0]+3,qy+3]])if(!m.solid[K(x,y)])b.obj(n,x,y);}
    else b.obj("obra",qx+3,qy).act(qx+3,qy,{t:"terreno",v:"lab"});
    // fazendinha da Creche, entre a casa dos Pokémon e a estrada
    const [cx,cy]=CR;b.each(33,42,11,20,i=>b.keep[i]=1);b.path([[39.5,58],[45,58]],2,"dirt");b.fill(39,56,2,2,"dirt",1);
    for(let x=34;x<43;x++){if(x<cx||x>cx+5||!f.crcasa)b.obj("cerca",x,cy);if(x!==39&&x!==40)b.obj("cerca",x,56);}for(let y=cy+1;y<56;y++)b.obj("cercav",34,y).obj("cercav",42,y);
    if(f.crcasa){b.obj("creche",cx,cy);for(let q=0;q<6;q++)b.act(cx+q,cy,{t:"creche"});}else b.obj("obra",38,49).act(38,49,{t:"creche"});
    CRN.forEach(([x,y],i)=>{if(i&&!f.crninho)return;b.obj("ninhocr",x,y,{flat:1});for(const q of [0,1])b.act(x+q,y,{t:"ninho",i});});
    b.obj("painelcr",36,58);for(const q of [0,1])b.act(36+q,58,{t:"creche"});b.obj("lampiao",38,58).obj("lampiao",42,60).obj("cocho",40,49).obj("feno",35,49);
    if(f.crchoca)b.obj("chocadeira",41,53).act(41,53,{t:"creche"});
    if(f.crlago){b.obj("lagoinha",35,55);for(const q of [0,1,2])b.act(35+q,55,{t:"brincar"}).act(35+q,54,{t:"brincar"});b.obj("brinquedos",40,55);for(const q of [0,1])b.act(40+q,55,{t:"brincar"});}
    for(const [n,x,y] of f.crlago?[["flor0",33,50],["flor1",33,52],["flor3",33,54],["flor2",43,50],["flor1",43,52],["bush2",34,57],["flor3",35,57],["flor0",42,57],["girassol",41,48],["girassol",42,47],["arcoflor",38,57]]:[["bush0",35,57],["flor1",42,57]])if(n!=="arcoflor"&&!m.solid[K(x,y)])b.obj(n,x,y);
    if(f.crsorte)for(const [n,x,y] of [["lampiao",34,59],["lampiao",43,54]])if(!m.solid[K(x,y)])b.obj(n,x,y);
    // Casa da Vila: Lyra, Kleon e Adrien
    const [vx,vy]=VILA,vd=doorOf("vila",vx,vy);b.each(vx-1,vy-6,10,8,i=>b.keep[i]=1);b.path([[vd[0]+.5,vy+1],[vd[0]+.5,33]],2,"pave").house("vila",vx,vy,["sitio-vila",17,21,"up"],0);
    for(const [n,x,y] of [["flor0",vx,vy+1],["flor2",vx+1,vy+1],["flor3",vx+6,vy+1],["flor1",vx+7,vy+1],["lampiao",vd[0]+3,vy+3],["bush2",vx-1,vy]])if(!m.solid[K(x,y)])b.obj(n,x,y);
    // lotes: duas ruas com três terrenos cada
    b.path([[44,59.5],[76,59.5],[76,70.5],[44,70.5]],2,"dirt");const LT=String(f.lotes||"").split(",");
    LOTS.forEach(([x,y],i)=>{b.each(x-1,y-5,9,8,k=>b.keep[k]=1);b.path([[x+3.5,y+1],[x+3.5,y+3]],2,"dirt");lot(b,LT[i]||"",x,y,i);});
    b.lamps("lampiao",[[47,58],[57,58],[66,58],[47,69],[57,69],[66,69]]);b.sign(47,61,["Rua dos Lotes. Escolha um terreno e construa o que a mesa precisar."]);
    // cantos bonitos
    b.spot("spring",104,37);b.obj("dolmen",100,68);b.sign(99,53,["Bosque das Flores. Cuidado com as raízes."]);b.sign(37,90,["Enseada do Farol, ao sul."]);
    // postos de trabalho dos moradores
    for(const [x,y] of [[35,24],[37,23],[36,26]])b.obj("colmeia",x,y).act(x,y,{t:"posto",v:"apiario"});b.obj("vagonete",29,17).act(29,17,{t:"posto",v:"mina"}).act(30,17,{t:"posto",v:"mina"});b.obj("cocho",14,53).act(14,53,{t:"posto",v:"rancho"}).act(15,53,{t:"posto",v:"rancho"}).obj("balde",17,52).act(17,52,{t:"posto",v:"rancho"});
    for(const [x,y,w,h] of [[34,21,6,7],[28,16,4,3],[13,51,6,4]])b.each(x,y,w,h,i=>b.keep[i]=1);
    b.obj("ninho",60,5).obj("banco",50,8);b.obj("barco0",20,62,{ghost:1});
    // em volta de placas e obras nunca nasce mato
    for(const [x,y] of [[81,44],[24,17],[27,17],[26,69],[64,31],[19,51],[25,38],[67,45],[30,27],[99,53],[37,90],[104,37],[16,51]])b.each(x-1,y-1,3,3,i=>b.keep[i]=1);
    // portão do sul
    b.warp(33,95,3,1,"sitio-sul",40,1,"down");
    // caminhos para as áreas novas: vale a oeste, bosque ao norte e pedreira a leste
    b.path([[16,52],[11,54],[0,54]],3,"dirt").warp(0,53,1,3,"sitio-oeste",82,29,"left",{slide:"y"}).sign(8,51,["Vale dos Ventos, a oeste."]);
    b.path([[24,46],[20,44],[0,44]],3,"dirt").warp(0,43,1,3,"sitio-arkadora",110,59,"left",{slide:"y"}).sign(6,46,["Arkadora, a cidade das fazendas, a oeste."]);
    b.path([[48,6],[48,0]],3,"dirt").warp(47,0,3,1,"sitio-norte",41,70,"up").sign(51,4,["Bosque Encantado, ao norte. Ande devagar."]);
    b.path([[99,54],[111,54]],3,"dirt").warp(111,53,1,3,"sitio-leste",1,29,"right",{slide:"y"}).sign(105,51,["Pedreira Velha, a leste. Use a picareta."]);
    // mata em volta, que não se corta
    const edge=(x,y)=>x<4||x>107||y<4||(y>91&&(x<30||x>38));
    b.scatter(["tree0","tree1","pine0","pine2","tree1"],0,2,112,94,{dx:3,dy:2,p:.93,test:edge});
    b.scatter(["fern","bush0"],4,4,104,88,{dx:7,dy:5,p:.16,test:(x,y)=>x>92||y<12});
    for(const q of [[9,68],[15,63],[12,73],[50,87],[60,85]])m.objs.push({n:"ninfeia",x:q[0],y:q[1],ghost:1,flat:1});
    b.decor(["fl0","fl1","fl2","fl3"],110,(x,y)=>m.mat[K(x,y)]===G.MAT.grass&&(x>91||y<12||(x>40&&x<72&&y<40)));
    const o=b.done();o.wild=wild(o);o.beds=BEDS;o.aprs=f.matriz?[]:APR;o.orcs=ORC;o.flags=f;return o;
  };
  /* o que precisa ser limpo: igual para todos, sorteado pelo lugar */
  const h2=(x,y,s)=>{let q=(x*374761393+y*668265263+s*974711)|0;q=Math.imul(q^q>>>13,1274126177);return ((q^q>>>16)>>>0)/4294967296;};
  const W2={tree0:2,tree1:2,tree2:2,tree3:2,rock1:2,tronco:2};
  function open_(m,x,y){const k=y*m.w+x;return x>4&&y>4&&x<m.w-5&&y<m.h-5&&!m.solid[k]&&!m.keep[k]&&!m.warps.has(k)&&!m.acts.has(k)&&!m.stair[k]&&(m.mat[k]===6)&&!G.faceAt(m,x,y);}
  const KIND=(q,x,y,east)=>q<.36?"mato"+(h2(x,y,5)*3|0):q<.50?"galho"+(h2(x,y,5)*2|0):q<.66?"rock0":q<.70?"rock1":q<.745?"tronco":q<.79?"toco":q<.90?(east?"tree3":"tree"+(h2(x,y,6)<.5?0:h2(x,y,6)<.85?1:2)):"pine"+(h2(x,y,7)*3|0);
  /* mato das áreas novas: d(x,y) = quanto, n(q,x,y) = o quê */
  function wildBy(m,dens,name){const o=new Map(),busy=new Set();for(let y=5;y<m.h-5;y++)for(let x=5;x<m.w-5;x++){const k=y*m.w+x;if(busy.has(k)||!open_(m,x,y))continue;if(h2(x,y,1)>dens(x,y)*(.45+h2(x>>2,y>>2,3)*1.1))continue;let n=name(h2(x,y,2),x,y);if(!n)continue;if(W2[n]&&(!open_(m,x+1,y)||busy.has(k+1)))n="mato0";o.set(k,n);busy.add(k);if(W2[n])busy.add(k+1);}return o;}
  function wild(m){
    const o=new Map(),busy=new Set();
    for(let y=5;y<m.h-5;y++)for(let x=5;x<m.w-5;x++){const k=y*m.w+x;if(busy.has(k)||!open_(m,x,y))continue;const field=y>38&&y<82&&x>22&&x<82,east=x>91,north=y<13;
      const clump=h2(x>>2,y>>2,3),d=(field?.40:east?.30:north?.30:.24)*(.45+clump*1.1);if(h2(x,y,1)>d)continue;
      const q=h2(x,y,2);let n=KIND(q,x,y,east);
      if(W2[n]&&(!open_(m,x+1,y)||busy.has(k+1)))n="mato0";o.set(k,n);busy.add(k);if(W2[n])busy.add(k+1);}
    return o;
  }
  /* estufa por dentro: terra sempre úmida. A da Horta e as dos lotes */
  const stove=(id,X,Y)=>()=>{const b=inn(id,"Estufa",18,14,{sx:8,ret:["sitio",...doorOf("estufa",X,Y)],floor:"slab",region:"chale",biome:"casa"}),m=b.m;b.m.warps.forEach(w=>w.same=1);
    for(const [x,y] of [[2,4],[10,4],[2,8],[10,8]])b.fill(x,y,6,3,"dirt",0);b.obj("poco",8,4);b.act(8,4,{t:"poco"}).act(9,4,{t:"poco"});for(const x of [1,16])b.obj("planta",x,3);for(const x of [3,6,11,14])b.obj("janela",x,2);for(const x of [1,16])b.obj("vaso",x,12);
    b.each(8,12,2,2,i=>b.keep[i]=1);const o=b.done();o.wild=new Map();o.wetAll=1;return o;};
  DEF["sitio-estufa"]=stove("sitio-estufa",64,45);LOTS.forEach(([x,y],i)=>DEF["sitio-estufa-"+i]=stove("sitio-estufa-"+i,x,y-1));
  root.hhSitioMap={h2,open:open_,W2,wildBy,KIND,BEDS,APR,ORC,LOTS,LK,TOCA,VILA,FORJA,ACAD,LAB,CR,CRN,CRB,doorOf};
  if(typeof module!=="undefined")module.exports=root.hhSitioMap;
})(typeof window!=="undefined"?window:globalThis);
