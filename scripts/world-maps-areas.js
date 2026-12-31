/* ============================================================
   V8 — Mundo: as quatro áreas em volta do Sítio do Chalé e a mina.
   Vale dos Ventos (oeste), Bosque Encantado (norte), Pedreira Velha (leste)
   e Enseada do Farol (sul). O que muda (mato, plantas, obras) fica por cima,
   em sitio-v8.js. m.nodes = achados do dia de cada treinador.
   ============================================================ */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  if(node&&!root.hhSitioMap)require("./world-maps-sitio.js");
  const {Builder}=root.hhWorldBuilder||require("./world-builder-v8.js"),G=root.hhWorldGround||require("./world-ground-v8.js"),SM=root.hhSitioMap,DEF=root.hhWorldDefs,M=G.MAT;
  const F=()=>({moinho:0,matriz:0,termas:0,mina:0,farol:0,...(root.hhSitioFlags||{})});
  const base=(id,o)=>{const b=Builder(id,{region:"chale",biome:"vale",base:"grass",mood:"",...o});b.m.nodes=[];
    b.node=(k,n,x,y)=>{const i=b.m.nodes.length;b.m.nodes.push({k,n,x,y,id:id.slice(6,7)+i});b.act(x,y,{t:"no",i});if((root.hhWorldAtlas||require("./world-atlas-data.js"))[n][6]>1)b.act(x+1,y,{t:"no",i});b.each(x-1,y-1,4,3,q=>b.keep[q]=1);return b;};
    b.prest=(v,x,y)=>b.obj("obra",x,y).act(x,y,{t:"prest",v});return b;};
  const rim=(b,names,W,H,gate)=>b.scatter(names,0,2,W,H-2,{dx:3,dy:2,p:.93,test:(x,y)=>(x<4||x>W-5||y<4||y>H-4)&&!gate(x,y)});

  /* ---------- oeste: Vale dos Ventos ---------- */
  DEF["sitio-oeste"]=()=>{
    const f=F(),W=84,H=64,b=base("sitio-oeste",{name:"Vale dos Ventos",w:W,h:H,seed:611,spawn:[80,30]}),m=b.m;
    b.level(0,0,W,9,1).hill(24,16,11,8,1).hill(8,46,7,7,1);
    b.path([[52,9],[53,20],[50,34],[56,48],[52,63]],7,"sand",0).path([[52,9],[53,20],[50,34],[56,48],[52,63]],4,"water",0).fall(51,9,4,2);
    b.each(0,0,W,H,(i)=>{if(m.lvl[i]&&(m.mat[i]===M.sand))m.mat[i]=M.grass;});
    b.path([[83,30],[70,30],[56,28],[40,28],[14,34]],3,"dirt").path([[70,30],[68,42]],2,"dirt").path([[33,28],[33,46]],2,"dirt").fill(46,26,11,3,"bridge",1);
    b.path([[25,30],[25,24]],2,"dirt").climb(24,20,2,2);b.path([[25,20],[25,17]],2,"dirt");
    b.each(18,8,14,12,i=>b.keep[i]=1);if(f.moinho){b.obj("c_moinho",23,15);for(const q of [0,1,2])b.act(23+q,15,{t:"moinho"});b.obj("sacos",27,16).obj("barril",21,16);}else b.prest("moinho",25,15);
    // feira na beira da estrada
    b.fill(64,24,10,5,"pave",1);b.obj("banca1",64,26).obj("banca0",69,26);for(const q of [0,1,2])b.act(64+q,26,{t:"feira"}).act(69+q,26,{t:"feira"});b.npc("vendedor",67,27,["Hoje eu compro o que a terra der!"],{act:"feira"}).obj("carroca",73,28);
    b.lamps("lampiao",[[62,33],[44,31],[36,26],[76,28]]).obj("feno",38,33).obj("feno",40,33).obj("feno",39,35).obj("carroca",30,31).obj("espantalho",36,40).act(36,40,{t:"espantalho"}).obj("banco",59,31);
    for(const [x,y] of [[12,24],[44,16],[72,14],[14,56],[66,54],[7,44]])b.node("pena","ninho",x,y);
    for(const [x,y] of [[30,38],[74,48]])b.node("mel","colmeia",x,y);
    b.sign(79,27,["Vale dos Ventos. Terra boa para trigo e arroz."]).sign(28,33,["Moinho, morro acima."]);
    b.warp(83,29,1,3,"sitio",1,53,"right",{slide:"y"});
    rim(b,["tree0","tree1","tree4","pine0"],W,H,(x,y)=>x>W-6&&y>26&&y<34);
    b.decor(["fl0","fl1","fl2","fl3"],120,(x,y)=>y<26||x<20);
    const o=b.done();o.wild=SM.wildBy(o,(x,y)=>y>34?.16:.22,(q,x,y)=>q<.55?"mato"+(SM.h2(x,y,5)*3|0):SM.KIND(q,x,y));return o;};

  /* ---------- norte: Bosque Encantado ---------- */
  const RING=[];for(let i=0;i<14;i++){const a=-Math.PI/2+(i+.5)/14*Math.PI*2;RING.push([Math.round(41+Math.cos(a)*10),Math.round(35+Math.sin(a)*8)]);}
  DEF["sitio-norte"]=()=>{
    const f=F(),W=84,H=72,b=base("sitio-norte",{name:"Bosque Encantado",w:W,h:H,seed:733,spawn:[42,68],biome:"fada"}),m=b.m;
    b.level(0,0,W,12,1).hill(12,20,9,8,1).hill(72,46,8,8,1);
    b.blob(66,24,11,7,"sand",.4).blob(66,24,9.4,5.6,"water",.4);
    b.path([[42,71],[42,56],[42,46]],3,"dirt").path([[42,54],[24,52],[16,44]],2,"dirt").path([[42,52],[58,48],[60,36]],2,"dirt").path([[42,26],[42,16]],3,"dirt");
    // clareira da Matrix
    b.blob(42,36,14,11,"grass",0,1);if(f.matriz){m.objs.push({n:"mrunas",x:33,y:41,ghost:1,flat:1});RING.forEach(([x,y],i)=>{m.objs.push({n:"mcanteiro",x,y,ghost:1,flat:1});for(const q of [0,1])b.act(x+q,y,{t:"apricorn",i});});b.obj("matriz",40,36);for(let q=0;q<4;q++)b.act(40+q,36,{t:"matriz"});}else b.prest("matriz",42,37);
    // árvore anciã no fundo
    b.obj("arvorona",37,13);for(let q=0;q<10;q++)b.act(37+q,13,{t:"ancia"});b.each(32,2,20,18,i=>b.keep[i]=1);
    if(f.termas){b.obj("termas",59,41);for(let q=0;q<5;q++)b.act(59+q,41,{t:"termas"});b.obj("lampiao",57,41).obj("banco",65,42);}else b.prest("termas",61,41);b.each(57,37,10,7,i=>b.keep[i]=1);
    // círculo das fadas
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;b.obj("mush"+i%4,Math.round(16+Math.cos(a)*4),Math.round(44+Math.sin(a)*3),{ghost:1});}b.obj("cogu0",15,38).each(10,34,14,14,i=>b.keep[i]=1);b.obj("fonteviva",16,44).act(16,44,{t:"fadas"}).act(17,44,{t:"fadas"});
    for(const [n,x,y] of [["mushG0",28,30],["mushG2",54,60],["mushG1",30,60],["mushG3",70,58],["mushG0",56,28],["mushG2",22,62]])b.obj(n,x,y);
    for(const [x,y] of [[26,46],[34,62],[50,58],[72,34],[8,30],[62,64],[20,18],[74,14]])b.node("cogu","mush"+(x%4),x,y);
    b.lamps("lampiao",[[40,64],[45,58],[40,50]]).sign(45,67,["Bosque Encantado. As árvores daqui escutam."]);
    b.warp(41,71,3,1,"sitio",47,1,"down");
    rim(b,["tree3","tree4","tree1","tree3"],W,H,(x,y)=>y>H-7&&x>37&&x<48);
    b.scatter(["fern","bush1","bush2"],5,5,W-10,H-10,{dx:6,dy:5,p:.2}).decor(["fl0","fl1","fl2","fl3"],170);
    const o=b.done();o.ring=RING;o.wild=SM.wildBy(o,()=>.2,(q,x,y)=>q<.3?"mato"+(SM.h2(x,y,5)*3|0):q<.42?"mush"+(SM.h2(x,y,5)*4|0):q<.5?"galho1":q<.56?"tronco":q<.8?"tree3":"tree1");return o;};

  /* ---------- leste: Pedreira Velha ---------- */
  DEF["sitio-leste"]=()=>{
    const f=F(),W=84,H=64,b=base("sitio-leste",{name:"Pedreira Velha",w:W,h:H,seed:877,spawn:[4,30],biome:"rocha"}),m=b.m;
    b.level(0,0,W,16,1).hill(66,46,12,9,1).hill(26,52,9,6,1);b.blob(40,34,26,12,"dirt",.5).blob(60,30,14,8,"dirt",.5).blob(22,44,9,5,"sand",.3).blob(22,44,7.4,3.8,"water",.3);
    b.path([[0,30],[20,30],[40,28],[62,26]],3,"dirt").path([[40,28],[40,20]],2,"dirt").climb(39,12,2,2);b.path([[40,11],[40,8],[62,7]],2,"dirt").path([[46,30],[50,44],[48,56]],2,"dirt");
    // entrada da mina no paredão
    if(f.mina){b.obj("caverna",60,18);m.solid[b.K(61,18)]=1;m.warps.set(b.K(61,18),{to:"sitio-mina",x:20,y:33,face:"up",door:1});b.keep[b.K(61,19)]=1;}else b.prest("mina",61,19);b.each(58,17,8,8,i=>b.keep[i]=1);b.path([[61,20],[61,26]],2,"dirt");
    b.obj("lapidaria",32,25);for(const q of [0,1])b.act(32+q,25,{t:"lapida"});b.obj("vagonete",56,24).obj("vagonete",26,33).obj("barril",35,25).obj("caixa",30,25).obj("sacos",54,24);
    for(const [i,[x,y]] of [[14,24],[24,38],[36,40],[52,38],[70,28],[74,36],[48,52],[30,9],[52,10],[70,8],[12,42]].entries())b.node("veio","veio"+i%3,x,y);
    b.lamps("lampiao",[[12,28],[44,24],[59,22]]).obj("tenda0",16,22).obj("fogueira0",20,24).obj("banco",13,34).sign(6,27,["Pedreira Velha. Os veios brilham de novo a cada manhã."]);
    for(const [x,y] of [[44,42],[64,34],[34,46],[72,20]])b.obj("rock2",x,y);
    b.warp(0,29,1,3,"sitio",110,53,"left",{slide:"y"});
    rim(b,["pine0","pine1","tree1","rock1"],W,H,(x,y)=>x<6&&y>26&&y<34);
    const o=b.done();o.wild=SM.wildBy(o,(x,y)=>.34,(q,x,y)=>q<.42?"rock0":q<.6?"rock1":q<.72?"mato"+(SM.h2(x,y,5)*3|0):q<.8?"toco":q<.86?"tronco":q<.95?"pine"+(SM.h2(x,y,7)*3|0):"galho0");
    // na terra batida só nascem pedras
    for(let y=6;y<H-6;y++)for(let x=6;x<W-6;x++){const k=y*W+x;if(o.mat[k]!==M.dirt||o.solid[k]||o.keep[k]||o.acts.has(k)||o.stair[k]||G.faceAt(o,x,y)||SM.h2(x,y,1)>.13)continue;o.wild.set(k,"rock0");}
    return o;};

  /* ---------- a mina: cristais grandes, uma passada por dia ---------- */
  DEF["sitio-mina"]=()=>{
    const b=base("sitio-mina",{name:"Mina Profunda",w:42,h:38,kind:"cave",biome:"quartzo",base:"rocktop",seed:919,spawn:[20,33]});b.level(0,0,42,38,1);
    b.room(20,29,7,4,"cave").room(9,20,5,4,"cave").room(31,20,6,4.4,"cave").room(20,10,9,5,"cave").tunnel([[20,30],[9,21]],2,"cave").tunnel([[20,30],[31,21]],2,"cave").tunnel([[9,20],[18,11]],2,"cave").tunnel([[31,20],[23,11]],2,"cave").tunnel([[20,30],[20,35]],3,"cave");
    b.obj("cryv1",12,9).obj("crya1",26,9).obj("cryr1",5,19).obj("crya0",34,18).obj("vagonete",23,29).obj("stal1",14,28).obj("stal0",27,22);b.lamps("lampiao",[[16,28],[24,27]]);
    for(const [i,[x,y]] of [[8,22],[11,18],[29,22],[34,21],[16,12],[23,12],[19,8]].entries())b.node("gema","veio"+i%3,x,y);
    b.warp(19,35,3,1,"sitio-leste",61,19,"down",{same:1});const o=b.done();o.wild=new Map();return o;};

  /* ---------- sul: Enseada do Farol ---------- */
  DEF["sitio-sul"]=()=>{
    const f=F(),W=92,H=60,b=base("sitio-sul",{name:"Enseada do Farol",w:W,h:H,seed:1013,spawn:[41,3]}),m=b.m;
    b.each(0,0,W,H,(i,x,y)=>{const c=30+Math.sin(x*.11)*3+Math.sin(x*.043+1)*4;m.mat[i]=y>c+9?M.water:y>c-3?M.sand:M.grass;});
    b.blob(74,40,9,8,"sand",.3).blob(16,46,7,5,"sand",.3);
    b.path([[41,0],[41,20],[41,30]],3,"dirt").path([[41,18],[70,20],[91,20]],3,"dirt").path([[41,22],[18,24]],2,"dirt").path([[72,20],[74,36]],2,"dirt");
    b.fill(40,36,3,14,"bridge",1);b.fill(36,47,11,3,"bridge",1);
    b.each(68,30,12,14,i=>b.keep[i]=1);if(f.farol){b.obj("c_farol",73,40);for(const q of [0,1,2])b.act(73+q,40,{t:"farol"});}else b.prest("farol",74,39);
    // salina
    b.fill(12,30,10,5,"tile",1);for(const [x,y] of [[13,32],[16,33],[19,32]])b.node("sal","ostra0",x,y);
    for(const n of m.nodes)if(n.k==="sal")n.n="ic_sal";
    for(const [x,y] of [[28,27],[52,28],[62,26],[34,30],[84,26],[8,26]])b.node("coco","palma0",x,y);
    for(const [i,[x,y]] of [[24,36],[30,34],[50,34],[57,32],[64,33],[82,31],[9,34],[46,31]].entries())b.node("concha",i%2?"estrela":"concha",x,y);
    b.node("garrafa","garrafa",55,35);
    b.obj("barco0",30,38,{ghost:1}).obj("tenda1",60,16).obj("fogueira0",58,30).obj("banco",56,30).obj("rede",34,24);b.lamps("lampiao",[[39,14],[44,26],[66,18],[84,18]]);
    b.sign(44,3,["Enseada do Farol. A salina fica à esquerda, o farol à direita."]).sign(87,17,["Estrada para a cidade. Sair do Chalé."]);
    b.warp(40,0,3,1,"sitio",33,94,"up").warp(91,19,1,3,"#sair",0,0,"right",{same:1});
    b.scatter(["palma1","palma0"],6,22,W-12,8,{dx:9,dy:4,p:.4});rim(b,["tree0","tree1","tree4"],W,26,(x,y)=>(y<8&&x>36&&x<48)||(x>84&&y>16));
    b.decor(["fl0","fl2","fl3"],70,(x,y)=>m.mat[b.K(x,y)]===M.grass);
    const o=b.done();o.wild=SM.wildBy(o,()=>.2,(q,x,y)=>SM.KIND(q,x,y));o.dig=[];for(let y=20;y<44;y++)for(let x=6;x<W-6;x++){const k=y*W+x;if(o.reach[k]&&!o.solid[k]&&!o.keep[k]&&o.mat[k]===M.sand&&!o.acts.has(k))o.dig.push([x,y]);}return o;};
  SM.RING=RING;SM.AREAS=["sitio-oeste","sitio-norte","sitio-leste","sitio-sul","sitio-mina"];
  if(typeof module!=="undefined")module.exports=SM;
})(typeof window!=="undefined"?window:globalThis);
