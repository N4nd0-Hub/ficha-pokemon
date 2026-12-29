/* ============================================================
   V8 — Mundo: Arkadora, a cidade das fazendas, a oeste do Sítio do Chalé.
   Do tamanho do Sítio. A gente dela, as lojas, os pastos e as missões ficam em
   cidade-v8.js; aqui é o terreno, as casas e quem mora em cada lugar.
   ============================================================ */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  if(node&&!root.hhSitioMap)require("./world-maps-sitio.js");
  if(node&&!root.hhWorldCasa)require("./world-maps-helikon.js");
  const SM=root.hhSitioMap,{Builder}=root.hhWorldBuilder||require("./world-builder-v8.js"),G=root.hhWorldGround||require("./world-ground-v8.js"),A=root.hhWorldAtlas||require("./world-atlas-data.js"),DEF=root.hhWorldDefs,inn=root.hhWorldInn,M=G.MAT,C="sitio-arkadora";
  /* pastos cercados: [x0,y0,x1,y1] por dentro da cerca, e onde fica a porteira */
  const PASTO={tauros:[87,17,107,36,"s",97],miltank:[64,66,78,74,"s",71],mareep:[86,66,106,79,"n",96],ponyta:[5,39,13,52,"s",9],torchic:[50,78,59,81,"s",54]};
  /* nome, sprite, onde fica, quanto anda, para onde olha */
  const GENTE=[
    ["evander","Prefeito Evander","ark_evander",56,40,2],["damon","Damon","ark_damon",96,39,2],["dafne","Dafne","ark_dafne",70,64,2],["corin","Corin","ark_corin",49,68,3],["silas","Silas","ark_silas",61,48,1],
    ["thalia","Thalia","ark_thalia",37,38,1],["nikos","Nikos","ark_nikos",97,48,2],["febe","Febe","ark_febe",92,64,2],["linus","Linus","ark_linus",55,84,2],["ione","Ione","ark_ione",14,56,2]];
  const CRIANCAS=[["leo","Leo","ark_leo",51,47],["mia","Mia","ark_mia",62,46],["theo","Theo","ark_theo",47,51],["zoe","Zoe","ark_zoe",67,51],["niko","Niko","ark_niko",38,60],["kira","Kira","ark_kira",74,39]];
  const porta=(n,x,y)=>[x+(A[n][8]?.door||0),y+1];
  /* casas em que dá para entrar: sprite, x, y, mapa de dentro */
  const CASAS=[["ark_prefeitura",52,36,"prefeitura"],["ark_armazem",44,36,"armazem"],["ark_quitanda",64,36,"quitanda"],["ark_selaria",45,57,"selaria"],["ark_antiq",64,57,"antiq"],["estalagem",72,36,"estalagem"],["ark_escola",33,36,"escola"],
    ["ark_leiteria",49,20,"leiteria"],["ark_fazB",22,36,"casa-a"],["ark_fazA",23,20,"casa-b"],["ark_fazC",42,20,"casa-c"],["ark_fazB",58,20,"casa-d"],["ark_fazA",73,57,"casa-e"],["ark_fazB",101,56,"casa-f"],["ark_fazB",30,83,"casa-g"],["ark_fazA",68,83,"casa-h"],["casa0",33,20,"casa-i"],["casa1",35,57,"casa-j"],["casa4",67,20,"casa-k"],["ark_fazC",77,20,"casa-l"],["ark_fazC",79,83,"casa-m"]];
  DEF[C]=()=>{
    const W=112,H=96,b=Builder(C,{name:"Arkadora",region:"chale",w:W,h:H,biome:"vale",base:"grass",seed:907,spawn:[106,60]}),m=b.m,K=b.K,keep=(x,y,a,c)=>b.each(x,y,a,c,i=>{if(m.mat[i]!==M.water)b.keep[i]=1;});
    // relevo: serra ao norte, morro do moinho a oeste
    b.level(0,0,W,9,1).hill(9,24,7,7,1);
    // o riacho desce da serra e enche o açude
    const RIO=[[21,0],[21,12],[18,30],[19,50],[18,62],[14,74]];b.path(RIO,6,"sand",0).path(RIO,4,"water",0).blob(13,76,10,8,"sand",.4).blob(13,76,8.6,6.6,"water",.4).fall(20,9,4,2);
    b.each(0,0,W,H,i=>{if(m.lvl[i]&&m.mat[i]===M.sand)m.mat[i]=M.grass;});
    // estradas e ruas
    b.path([[111,60],[26,60],[8,60]],3,"dirt");b.path([[24,38],[84,38]],3,"dirt");b.path([[24,22],[84,22]],2,"dirt");b.path([[31,22],[31,60]],2,"dirt");b.path([[84,22],[84,60]],2,"dirt");
    b.path([[27,60],[27,85],[98,85],[98,82]],2,"dirt");b.path([[62,60],[62,85]],2,"dirt");b.path([[82,60],[82,85]],2,"dirt");
    b.path([[97.5,37],[97.5,60]],3,"dirt").path([[96,63],[96,60]],2,"dirt").path([[14,60],[14,33],[9,33]],2,"dirt").path([[9.5,53],[9.5,60]],2,"dirt");
    b.fill(15,59,7,3,"bridge",1);b.climb(8,28,2,2);b.path([[9,29],[9,26]],2,"dirt");
    // praça
    b.fill(44,38,26,15,"pave",1).fill(54,53,5,6,"pave",1);
    b.obj("ark_touro",55,46);for(const q of [0,1,2,3])b.act(55+q,46,{t:"ark",k:"touro"});b.obj("fonte",63,44);for(let q=0;q<4;q++)b.act(63+q,44,{t:"ark",k:"fonte"});
    b.obj("banca0",46,43).obj("banca1",46,49).obj("banca2",64,50).obj("sacos",50,43).obj("caixa",50,49).obj("barril",68,50).obj("ark_arco",53,57);
    b.obj("ark_mural",60,41).act(60,41,{t:"ark",k:"mural"}).act(61,41,{t:"ark",k:"mural"});
    for(const [n,x,y] of [["bandeira",50,36],["bandeira",62,36],["banco",52,43],["banco",59,43],["banco",52,49],["banco",59,49],["vaso",54,46],["vaso",59,46],["flor0",44,46],["flor3",44,47],["flor1",69,45],["flor2",69,46],["flor0",53,51],["flor3",59,51],["flor1",44,52],["flor2",69,52]])if(A[n]&&!m.solid[K(x,y)])b.obj(n,x,y);
    b.lamps("lampiao",[[44,41],[69,41],[44,50],[69,48],[53,53],[59,53],[30,40],[41,37],[70,37],[33,62],[44,62],[70,62],[80,62],[93,58],[100,58],[86,40],[29,24],[40,24],[56,24],[65,24],[74,24],[33,87],[48,87],[66,87],[76,87],[24,58]]);
    for(const [n,x,y,id] of CASAS)b.house(n,x,y,["sitio-ark-"+id,/^(prefeitura|estalagem)$/.test(id)?7:/^(armazem|quitanda|selaria|antiq|escola|leiteria)$/.test(id)?6:5,/^(prefeitura|estalagem|escola)$/.test(id)?10:8,"up",id==="prefeitura"?1:0],2,m.mat[K(x+2,y+2)]===M.pave?"pave":"dirt");
    CASAS.forEach(([n,x,y],i)=>{const [dx]=porta(n,x,y),w=A[n][6];keep(x-1,y-A[n][7],w+3,A[n][7]+2);const J=["flor0","flor1","flor2","flor3","bush2","girassol"];for(const q of [0,w-1])if(x+q!==dx&&x+q!==dx+1&&!m.solid[K(x+q,y+1)]&&m.mat[K(x+q,y+1)]===M.grass)b.obj(J[(i*2+q)%6],x+q,y+1);});
    // pastos
    for(const k in PASTO){const [x0,y0,x1,y1,l,g]=PASTO[k],gy=l==="s"?y1+1:y0-1;keep(x0-2,y0-2,x1-x0+5,y1-y0+5);for(let x=x0-1;x<=x1+1;x++)for(const y of [y0-1,y1+1])if(!(y===gy&&(x===g||x===g+1)))b.obj("cerca",x,y);for(let y=y0;y<=y1;y++)b.obj("cercav",x0-1,y).obj("cercav",x1+1,y);}
    for(const [n,x,y] of [["ark_tina",90,20],["cocho",102,19],["ark_rolo",88,34],["ark_rolo",106,18],["ark_rolo",107,34],["tree1",94,26],["tree0",103,30],["feno",89,18],["ark_tina",66,67],["feno",77,67],["feno",78,68],["cocho",74,67],["ark_tina",89,68],["tree1",99,73],["ark_rolo",104,68],["cocho",92,78],["ark_tina",6,41],["feno",13,40],["ark_rolo",5,50],["cocho",51,79],["ninhocr",56,79]])b.obj(n,x,y,n==="ninhocr"?{flat:1}:{});
    // fazenda do Damon
    b.obj("ark_celeirao",88,46);for(let x=88;x<95;x++)b.act(x,46,{t:"ark",k:"celeirao"});b.obj("ark_caixa",104,46).act(104,46,{t:"ark",k:"caixa"}).act(105,46,{t:"ark",k:"caixa"}).obj("carroca",101,45).obj("ark_rolo",87,49).obj("ark_rolo",89,50).obj("ark_rolo",88,50).obj("feno",102,47).obj("barril",95,46);keep(86,41,22,12);
    b.path([[91,47],[91,49],[97,49]],2,"dirt");
    // parque com o lago dos patos e o pomar da escola
    b.blob(57,29,6.4,3.4,"sand",.3).blob(57,29,5.2,2.4,"water",.3);keep(48,24,19,8);for(const [n,x,y] of [["banco",49,27],["banco",65,27],["banco",49,31],["banco",65,31],["tree4",50,25],["tree4",63,25],["flor1",48,29],["flor3",66,29],["bush2",52,32],["bush2",61,32],["mesa",68,29],["banco",68,31]])if(!m.solid[K(x,y)])b.obj(n,x,y);for(const [x,y] of [[54,29],[59,30],[57,28]])m.objs.push({n:"ninfeia",x,y,ghost:1,flat:1});
    b.path([[57,33],[57,37]],2,"dirt",1);b.lamps("lampiao",[[54,33],[60,33]]);for(let y=27;y<33;y+=3)for(let x=35;x<46;x+=3)b.obj("tree1",x,y);keep(34,25,13,9);
    // lavouras: trigo que dá para atravessar, milho alto, horta e girassóis
    b.fill(33,65,14,10,"dirt",1);for(let y=65;y<75;y++)for(let x=33;x<47;x++)if(x!==39&&x!==40)b.obj("ark_trigo"+((x*7+y*3)%3),x,y,{ghost:1});b.obj("espantalho",40,69).act(40,69,{t:"ark",k:"espantalho"});
    b.fill(51,65,9,10,"dirt",1);for(let y=66;y<75;y+=2)for(let x=51;x<60;x++)if(x!==55)b.obj("ark_milho"+(x+y)%2,x,y);
    b.fill(87,88,14,4,"dirt",1);for(let y=88;y<92;y++)for(let x=87;x<101;x++)if(x!==93&&x!==94)b.obj(["ark_alface","ark_repolho","ark_abobora"][(y-88+(x>94))%3],x,y,{ghost:1,flat:1});
    keep(38,88,22,4);for(let x=38;x<60;x+=1)for(const y of [89,91])if(x!==48&&x!==49)b.obj("ark_sol",x,y);
    // cantos: silos, celeiro velho, moinho, varais, balanços, colmeias
    b.obj("silo",62-1,82).obj("celeiro0",40,83).obj("feno",46,83).obj("carroca",46,81).obj("moinho",7,23);keep(4,16,12,10);for(const q of [0,1,2])b.act(7+q,23,{t:"ark",k:"moinho"});
    for(const [n,x,y] of [["ark_varal",29,17],["ark_varal",63,16],["ark_varal",96,55],["ark_balanco",42,35],["ark_balanco",41,35],["poco",40,41],["colmeia",56,14],["colmeia",58,14],["colmeia",60,14],["colmeia",57,16],["banco",24,64],["barco0",14,69]])if(!m.solid[K(x,y)])b.obj(n,x,y,n==="barco0"?{ghost:1}:{});
    for(const x of [41,42])b.act(x,35,{t:"ark",k:"balanco"});b.act(40,41,{t:"poco"}).act(41,41,{t:"poco"});for(const [x,y] of [[56,14],[58,14],[60,14],[57,16]])b.act(x,y,{t:"ark",k:"colmeia"});
    b.sign(107,57,["Arkadora","Terra de Tauros, trigo e boa prosa."]).sign(29,57,["Açude e Morro do Moinho, a oeste."]).sign(86,57,["Rancho Tauros, ao norte. Rebanho da Febe, ao sul."]).sign(64,87,["Fazendas do Sul."]);
    b.warp(111,59,1,3,"sitio",1,43,"right",{slide:"y"});
    for(const [id,nm,sp,x,y,wk] of GENTE)b.npc(sp,x,y,["Bom dia!"],{nm,ark:id,walk:wk});for(const [id,nm,sp,x,y] of CRIANCAS)b.npc(sp,x,y,["Oi!"],{nm,ark:id,kid:1});
    // mata em volta e árvores soltas
    const edge=(x,y)=>x<4||(x>108&&(y<56||y>63))||y<7||y>92;
    b.scatter(["tree0","tree1","pine0","tree4","tree1"],0,2,W,H-2,{dx:3,dy:2,p:.93,test:edge});
    const mata=(x,y)=>SM.h2(x>>3,y>>3,9)>.42;b.scatter(["tree1","tree0","tree4","tree1"],5,12,W-10,80,{dx:4,dy:3,p:.5,test:mata}).scatter(["tree0","pine0"],6,13,W-12,78,{dx:7,dy:6,p:.3}).scatter(["bush0","bush2","fern","rock0"],5,11,W-10,82,{dx:5,dy:4,p:.3});
    for(const q of [[9,74],[16,79],[11,79],[7,77]])m.objs.push({n:"ninfeia",x:q[0],y:q[1],ghost:1,flat:1});
    b.decor(["fl0","fl1","fl2","fl3"],260);
    const o=b.done();o.wild=new Map();o.pasto=PASTO;return o;
  };
  /* ---------- por dentro ---------- */
  const volta=id=>{const q=CASAS.find(c=>c[3]===id);return [C,...porta(q[0],q[1],q[2])];};
  const sala=(id,nome,w,h,o)=>{const b=inn("sitio-ark-"+id,nome,w,h,{ret:volta(id),region:"chale",biome:"casa",floor:"wood",...o});return b;};
  const fim=b=>{const o=b.done();o.wild=new Map();return o;};
  /* loja: balcão com quem atende atrás e mercadoria em volta */
  function loja(id,nome,sp,nm,floor,extra){DEF["sitio-ark-"+id]=()=>{const b=sala(id,nome,13,10,{sx:6,floor});b.obj("balcao",2,5).npc(sp,4,4,["Bem-vindo!"],{nm,ark:nm.toLowerCase(),counter:1});for(const q of [2,3,4,5])b.act(q,5,{t:"npc",i:0});b.each(5,6,3,3,i=>b.keep[i]=1);extra(b);return fim(b);};}
  const poe=(b,L)=>{for(const [n,x,y] of L)b.obj(n,x,y);};
  loja("armazem","Armazém","ark_callista","Callista","wood",b=>poe(b,[["janela",4,2],["prateleira",7,3],["prateleira",9,3],["sacos",11,5],["barril",11,6],["barril",1,8],["caixa",2,8],["caixa",10,8],["sacos",11,8],["quadro0",2,2],["caixa",11,3]]));
  loja("quitanda","Quitanda","ark_irene","Irene","wood",b=>poe(b,[["janela",3,2],["planta",1,3],["prateleira",8,3],["planta",11,3],["balde",11,8],["planta",1,8],["h_fruitbowl",9,6],["h_basket",10,6],["vaso",11,6],["janela",9,2]]));
  loja("selaria","Selaria","ferreiro","Orion","wood",b=>poe(b,[["bigorna",9,5],["armas",8,3],["barril",11,3],["feno",11,8],["feno",10,8],["caixa",1,8],["quadro1",3,2]]));
  loja("antiq","Antiquário","ark_orestes","Orestes","wood",b=>{b.fill(6,6,5,3,"carpet");poe(b,[["estante",7,3],["estante",9,3],["anfora",11,4],["vaso",11,6],["quadro0",3,2],["quadro2",9,2],["anfora",1,8],["h_globe",10,8],["planta",1,3]]);});
  DEF["sitio-ark-prefeitura"]=()=>{const b=sala("prefeitura","Prefeitura",18,12,{sx:7,dw:2,floor:"slab"});b.fill(7,4,2,7,"carpet",1);b.obj("balcao",3,5).npc("cc_rec",5,4,["Bom dia!"],{nm:"Clio",ark:"clio",counter:1});for(const q of [3,4,5,6])b.act(q,5,{t:"npc",i:0});
    poe(b,[["estante",1,3],["bandeira",10,3],["bandeira",14,3],["mesa",12,5],["estante",15,3],["quadro0",12,2],["janela",4,2],["planta",1,10],["planta",16,10],["banco",2,8],["banco",11,8],["banco",14,8],["vaso",16,5]]);b.act(12,5,{t:"ark",k:"registro"}).act(13,5,{t:"ark",k:"registro"});return fim(b);};
  DEF["sitio-ark-estalagem"]=()=>{const b=sala("estalagem","Estalagem do Touro",18,12,{sx:7});b.fill(6,5,4,5,"carpet").obj("balcao3",1,5).npc("moca",2,4,["Oi!"],{nm:"Halia",ark:"halia",counter:1});for(const q of [1,2,3])b.act(q,5,{t:"npc",i:0});poe(b,[["lareira",8,3],["mesa",12,7],["banqueta",11,7],["banqueta",14,7],["mesa",12,10],["banqueta",14,10],["cama",13,4],["cama1",15,4],["estante",5,3],["planta",16,10],["planta",1,10],["quadro0",12,2],["janela",15,2]]);b.npc("montanhista",11,9,["Vim pelo queijo, fiquei pela cama."],{nm:"Viajante",face:"right"});return fim(b);};
  DEF["sitio-ark-escola"]=()=>{const b=sala("escola","Escola",13,12,{sx:6,floor:"wood"});for(const y of [6,8])for(const x of [2,8])poe(b,[["mesa",x,y],["banqueta",x+2,y]]);poe(b,[["quadro2",6,2],["janela",3,2],["janela",9,2],["estante",10,3],["planta",1,3],["planta",11,10],["mesa",5,4]]);return fim(b);};
  loja("leiteria","Leiteria","ark_melina","Melina","tile",b=>poe(b,[["janela",4,2],["prateleira",8,3],["barril",11,3],["barril",11,4],["balde",10,4],["mesa",9,7],["banqueta",8,7],["caixa",1,8],["planta",11,8]]));
  const DENTRO={"casa-a":[0,"ark_silas","Avó Eudora","senhora",["Moro aqui desde quando a praça era pasto.","Entre, entre. Só limpe o pé."]],"casa-b":[1,"","Hesper","jardineira",["Minhas flores são para a festa. Não conte a ninguém."]],"casa-c":[2,"","Aristeu","ark_linus",["Acordo às quatro. Os Torchic acordam às três e meia."]],"casa-d":[0,"","Tio Baucis","caseiro",["Eu e a Filêmona criamos abelha há trinta anos.","Ferroada? Só nas quintas."]],
    "casa-e":[1,"","Carpo","ark_ione",["A colheita foi boa. A dor nas costas, melhor ainda."]],"casa-f":[2,"","Briseis","ark_dafne",["O Damon fala com os Tauros mais do que comigo.","E olha que eles respondem."]],"casa-g":[0,"","Vovô Tirso","ark_silas",["Já fui o melhor laçador de Helikon. Hoje laço o controle da TV."]],"casa-h":[1,"","Pandora","moca",["Tem uma caixa que não é para abrir. Está em cima da estante. Não olhe."]],
    "casa-i":[2,"","Egeu","pescador",["O açude dá Magikarp do tamanho do meu braço. Tá, da minha mão."]],"casa-j":[0,"","Lídia","ark_ione",["O Niko sai cedo e só volta com fome."]],"casa-k":[1,"","Dona Cibele","ark_callista",["Tenho sete filhos e um relógio. O relógio dá menos trabalho."]],"casa-l":[2,"","Acácio","ark_corin",["O trigo canta quando venta. Fique quieto e escute."]],"casa-m":[0,"","Zéfira","ark_dafne",["Daqui dá para ver o moinho girar o dia inteiro."]]};
  for(const id in DENTRO){const [v,,nm,sp,fala]=DENTRO[id];root.hhWorldCasa("sitio-ark-"+id,"chale",volta(id),v,sp,fala,{npc:{nm,walk:1,ark:nm.split(" ").pop().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}});const f=DEF["sitio-ark-"+id];DEF["sitio-ark-"+id]=()=>{const o=f();o.wild=new Map();return o;};}
  root.hhArkadora={C,PASTO,GENTE,CRIANCAS,CASAS,volta};
  if(typeof module!=="undefined")module.exports=DEF;
})(typeof window!=="undefined"?window:globalThis);
