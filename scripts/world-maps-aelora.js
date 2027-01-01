/* Mundo — Aelora, no topo de Dragons Peak: as escarpas, a cidade branca, o ninho nas nuvens e o cume. */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const {Builder}=root.hhWorldBuilder||require("./world-builder-v8.js"),M=(root.hhWorldGround||require("./world-ground-v8.js")).MAT;
  if(node&&!root.hhWorldCasa)require("./world-maps-helikon.js");
  const DEF=root.hhWorldDefs,inn=root.hhWorldInn,R="aelora",say=s=>({t:"say",say:[].concat(s)}),CL=["nuvem0","nuvem1","nuvem2"];
  DEF.aelora=()=>{const b=Builder("aelora",{urb:{casas:["casaA0","casaA1","casaA2","casaA7","casaA8","casaA9","casaA10","vigiaA"],baixas:["casaA5","casaA6"],enfeites:["jardp","vaso","bush1","crya0"]},name:"Aelora",region:R,w:78,h:78,biome:"aelora",base:"grass",seed:411,spawn:[39,58],items:7});
    b.level(0,0,78,34,1).level(10,28,58,6,1,1).level(0,0,78,4,2).each(56,0,6,6,i=>b.m.lvl[i]=1);b.fill(10,28,58,6,"pave").stairs(35,34,9);b.fill(35,36,9,42,"pave",1).blob(39,26,17,6,"slab",.08,1).blob(39,52,15,7,"slab",.1,1).fill(6,50,66,3,"pave",1).fill(0,50,78,3,"pave",1);
    b.house("palacioA",32,22,["ael-palacio",15,24,"up",1]);b.obj("dragao",22,28).obj("dragao",52,28).act(23,28,say(["Um dragão de mármore. As asas são tão finas que a luz passa."])).act(53,28,say(["Um dragão de mármore. A cabeça virou um pouco desde ontem. Ou foi você?"]));
    b.path([[58,30],[58,4],[58,0]],3,"pave");b.obj("bandeiraA",30,26).obj("bandeiraA",47,26).obj("bandeiraA",33,38).obj("bandeiraA",45,38);
    b.house("centroA",21,48,["ael-centro",6,8,"up"],3,"pave").house("lojaA",50,48,["ael-loja",5,8,"up"],3,"pave").house("casaA0",11,48,["ael-casa-a",5,8,"up"],3,"pave").house("casaA1",59,48,["ael-casa-b",5,8,"up"],3,"pave").house("casaA2",66,48,"Fechada. A maçaneta é de ouro.",3,"pave").house("casaA1",4,47,"Fechada.",4,"pave");
    b.path([[14,62],[35,62]],2,"dirt").path([[44,62],[64,62]],2,"dirt").house("casaA2",12,60,"Alguém toca harpa lá dentro.",2).house("casaA0",20,60,"Fechada.",2).house("casaA0",50,60,"Fechada.",2).house("casaA1",58,60,"Fechada.",2);
    b.obj("fonte",37,54).obj("banco",31,48).obj("banco",46,48).obj("vaso",33,56).obj("vaso",45,56).obj("banca1",29,58).obj("tree3",30,31).obj("tree3",47,31);for(const x of [12,16,62,66])b.obj("pilarA",x,30);
    b.lamps("lampiao",[[33,42],[45,42],[24,54],[54,54],[33,64],[45,64],[33,30],[45,30],[8,49],[70,49]]);b.row("murA",0,70,78,x=>x>=36&&x<=42).obj("portaoA",36,70);
    b.scatter(["tree3","tree1","tree3"],0,4,78,66,{dx:4,dy:3,p:.42}).scatter(["cryv1","cryr1"],2,4,74,64,{dx:12,dy:9,p:.4}).scatter(CL,0,0,78,10,{dx:6,dy:4,p:.6}).scatter(CL,0,70,78,8,{dx:6,dy:3,p:.6}).scatter(["bush2","fern"],4,8,70,60,{dx:4,dy:4,p:.2}).decor(["fl0","fl2","fl3"],120);
    b.sign(44,72,["AELORA","Fim da Rota do Dragão. Parabéns. Agora olhe para trás."]).sign(3,54,"Oeste: Ninho das Nuvens").sign(61,8,"Norte: Cume de Aelora");
    b.warp(38,77,3,1,"ael-escarpas",53,2,"down").warp(77,50,1,3,"let-dunas",1,51,"right",{slide:"y",need:"lethe"}).warp(0,50,1,3,"ael-ninho",110,53,"left",{slide:"y"}).warp(57,0,3,1,"ael-cume",51,106,"up");
    b.npc("guarda",34,72,["Bem-vindo ao topo do mundo."],{face:"right"}).npc("moca",42,57,["De manhã as nuvens ficam lá embaixo. Parece que a gente mora no mar."],{walk:3}).npc("anciao",36,27,["Os dragões não foram embora. Só pararam de se mostrar."]).npc("menino",26,56,["Joguei uma pedra lá embaixo. Ainda estou esperando o barulho."],{walk:2}).npc("senhora",56,53,["Aqui o chá esfria antes de chegar na boca."]);return b.done();};
  DEF["ael-palacio"]=()=>{const b=inn("ael-palacio","Palácio de Aelora",32,26,{sx:15,dw:2,ret:["aelora",38,23],floor:"slab",region:R,biome:"palacio"});b.fill(14,4,4,21,"carpet",1).fill(9,4,14,5,"carpet",1);for(const y of [10,15,20])for(const x of [11,20])b.obj("pilarA",x,y);for(const y of [12,17])b.obj("bandeiraA",9,y).obj("bandeiraA",22,y);b.obj("dragao",14,7);for(let x=14;x<18;x++)b.act(x,7,say(["O Guardião de Aelora. O chão em volta está arranhado."]));
    for(const x of [2,5,25,28])b.obj("estante",x,3);for(const x of [8,12,18,22])b.obj("janela",x,2);b.obj("mesa",3,10).obj("banqueta",2,10).obj("mesa",26,10).obj("banqueta",28,10).obj("cryv1",2,18).obj("cryr1",27,18).spot("chest",29,22);for(const [x,y] of [[1,24],[30,24],[13,24],[18,24]])b.obj("planta",x,y);
    b.npc("cavaleira",12,8,["Só dragões e convidados. Você não parece dragão."],{face:"right"}).npc("anciao",19,8,["A janela do norte nunca fecha. É por onde ele entrava."],{face:"left"}).npc("moca",24,18,["Poli este chão a manhã inteira. Pode andar, mas com admiração."],{walk:2});return b.done();};
  root.hhWorldCentroDe("ael-centro",R,["aelora",24,49]);root.hhWorldLojaDe("ael-loja",R,"Loja de Aelora",["aelora",53,49]);
  root.hhWorldCasa("ael-casa-a",R,["aelora",13,49],0,"senhora",["Criei três filhos aqui em cima. Nenhum tem medo de altura. Eu tenho."],{biome:"palacio"});root.hhWorldCasa("ael-casa-b",R,["aelora",61,49],1,"menino",["Eu vi um dragão ontem! Ele era assim, ó! …Mais ou menos."],{biome:"palacio"});
  if(typeof module!=="undefined")module.exports=DEF;
})(typeof window!=="undefined"?window:globalThis);
