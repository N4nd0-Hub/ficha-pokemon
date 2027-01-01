/* Mundo — Helikon: a cidade de Helikon, a Rota do Dragão, Sylphora (floresta) e Nerona (mar). */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const {Builder}=root.hhWorldBuilder||require("./world-builder-v8.js"),M=(root.hhWorldGround||require("./world-ground-v8.js")).MAT;
  if(node&&!root.hhWorldInn)require("./world-maps-altamuralha.js");
  const DEF=root.hhWorldDefs,inn=root.hhWorldInn,TREES=["tree0","tree1"],MUSH=["mush0","mush1","mush2","mush3"];
  const say=s=>({t:"say",say:[].concat(s)});
  /* casa simples para qualquer região */
  const casa=root.hhWorldCasa=(id,region,ret,v,who,fala,ex={})=>DEF[id]=()=>{const b=inn(id,ex.nome||"Casa",11,10,{sx:5,ret,floor:ex.floor||"wood",region,biome:ex.biome||"casa"});if(!ex.semTapete)b.fill(3,5,5,3,"carpet");
    if(v%3===0)b.obj("lareira",1,3).obj("mesa",4,6).obj("banqueta",3,6).obj("banqueta",6,6).obj("cama",8,4).obj("cama1",9,4).obj("planta",1,8);
    if(v%3===1)b.obj("estante",1,3).obj("estante",3,3).obj("cama1",9,4).obj("mesa",4,6).obj("banqueta",6,6).obj("vaso",9,8).obj("barril",1,8);
    if(v%3===2)b.obj("cama",1,4).obj("cama",2,4).obj("lareira",6,3).obj("mesa",4,7).obj("banqueta",3,7).obj("estante",8,7).obj("sacos",1,8);
    b.obj("janela",5,2).obj("quadro0",v%2?8:4,2).npc(who,7,v%3===2?5:7,fala,ex.npc||{});return b.done();};
  const centro=(id,region,ret,extra)=>DEF[id]=()=>{const b=root.hhWorldCentro(id,"Centro Pokémon",ret,0,"enfermeira",["Oi! Deixa que eu cuido dos seus Pokémon."]);b.m.region=region;if(extra)extra(b);return b.done();};
  const loja=(id,region,nome,ret,extra)=>DEF[id]=()=>{const b=root.hhWorldLoja(id,nome,ret,0,"vendedor",["Bem-vindo! O que vai levar?"]);b.m.region=region;if(extra)extra(b);return b.done();};
  root.hhWorldCentroDe=centro;root.hhWorldLojaDe=loja;

  /* ===================== cidade de Helikon ===================== */
  DEF.helikon=()=>{const b=Builder("helikon",{urb:{casas:["casa0","casa1","casa2","casa3","casa4","casa7","casa8","casa9","casa10","vigia"],baixas:["casa5","casa6"]},name:"Cidade de Helikon",region:"sylphora",w:76,h:68,biome:"altam",base:"grass",seed:201,spawn:[37,47],items:6});
    b.level(0,0,76,8,1).level(16,18,44,5,1,1).each(16,8,44,10,i=>b.m.lvl[i]=1);b.m.maxLvl=1;b.stairs(34,23,7);b.fill(16,14,44,9,"pave");b.blob(37,16,14,5,"slab",.1,1);
    b.fill(34,25,7,36,"pave",1).fill(0,40,76,3,"pave",1).blob(37,42,13,6,"slab",.1,1);b.path([[14,42],[14,56],[34,56]],2,"dirt").path([[60,42],[60,56],[41,56]],2,"dirt");
    b.house("palacioH",32,15,["hel-salao",9,14,"up",1]);b.lamps("lampiao",[[31,18],[43,18],[32,27],[42,27],[32,38],[42,38],[24,43],[50,43],[32,52],[42,52],[8,39],[66,39]]);
    b.obj("bandeira",30,16).obj("bandeira",43,16).obj("fonte",35,44).obj("dragaoP",22,18).act(22,18,{t:"sign",say:["AQUI COMEÇA A ROTA DO DRAGÃO","\u201cTodo caminho longo começa com alguém que não sabia voltar.\u201d"]}).act(23,18,{t:"sign",say:["AQUI COMEÇA A ROTA DO DRAGÃO"]}).act(24,18,{t:"sign",say:["AQUI COMEÇA A ROTA DO DRAGÃO"]});
    b.house("centro",22,38,["hel-centro",6,8,"up"],2,"pave").house("loja",46,38,["hel-loja",5,8,"up"],2,"pave").house("estalagem",54,38,"Lotada! Parece que todo mundo resolveu viajar hoje.",2,"pave");
    b.house("casa0",7,37,["hel-casa-a",5,8,"up"],3,"pave").house("casa1",14,37,"Fechada.",3,"pave").house("casa3",66,37,["hel-casa-b",5,8,"up"],3,"pave").house("casa2",7,54,"Fechada.",2).house("casa0",20,54,"Tem um gato dormindo na soleira.",2).house("casa1",28,54,"Fechada.",2).house("casa3",64,54,"Fechada.",0);
    b.house("teatro",47,54,["hel-teatro",12,20,"up",1],3,"pave");b.obj("cartazC",45,55).obj("cartazC",56,55);for(const x of [45,56])b.act(x,55,{t:"sign",say:["TEATRO DE HELIKON","Concursos Pokémon todos os dias. Entrada livre."]});
    b.obj("banca0",27,46).obj("banca2",45,46).obj("banco",30,48).obj("banco",43,49).obj("vaso",33,47).obj("vaso",42,47);
    b.scatter(["tree0","tree1","tree4"],0,0,76,68,{dx:3,dy:2,p:.8,test:(x,y)=>y<7||y>61||x<4&&(y<37||y>45)||x>71}).scatter(["tree0","tree4","bush0"],5,9,66,52,{dx:4,dy:3,p:.34}).decor(["fl0","fl1","fl2","fl3"],80);
    b.row("cerca",16,60,17).row("cerca",42,60,17);
    b.warp(75,40,1,3,"hel-rota",1,53,"right",{slide:"y"}).warp(0,40,1,3,"hel-arena",62,33,"left",{slide:"y"});
    b.sign(70,39,["Leste: Rota do Dragão"]).sign(4,39,["Oeste: Coliseu de Helikon"]);
    b.npc("anciao",38,18,["Daqui parte a Rota do Dragão. Quem chega ao fim dela volta diferente."]).npc("menino",40,47,["Vou percorrer a Rota do Dragão inteira! …Quando minha mãe deixar."],{walk:3}).npc("moca",18,41,["O caminho para Sylphora sai da rota, pelo norte."],{walk:2}).npc("guarda",73,38,["Boa viagem! A estrada é longa, mas é bonita."]).npc("senhora",52,43,["O mar de Nerona fica depois da rota. Quando venta, dá para sentir o cheiro."]);
    return b.done();};
  DEF["hel-salao"]=()=>{const b=inn("hel-salao","Salão de Helikon",20,16,{sx:9,dw:2,ret:["helikon",36,16],floor:"slab",region:"sylphora",biome:"salao"});b.fill(8,4,4,11,"carpet",1);b.obj("ovo",8,8);for(let x=8;x<12;x++)b.act(x,8,say(["Uma réplica do Ovo do Dragão, talhada em pedra."]));
    for(const x of [1,3,15,17])b.obj("estante",x,3);b.obj("pilar",5,8).obj("pilar",14,8).obj("pilar",5,12).obj("pilar",14,12).obj("planta",1,14).obj("planta",18,14).spot("chest",17,12).npc("anciao",7,10,["Todo treinador que sai pela rota passa aqui primeiro.","Boa sorte. E escreva para a sua mãe."],{face:"right"});return b.done();};
  /* Teatro: concursos Pokémon (concurso-v8.js) */
  DEF["hel-teatro"]=()=>{const b=inn("hel-teatro","Teatro de Helikon",26,22,{sx:12,dw:2,ret:["helikon",50,55],floor:"slab",region:"sylphora",biome:"salao"});
    b.fill(12,9,2,12,"carpet",1).obj("palcoC",8,8);b.obj("planta",6,8).obj("planta",19,8);
    for(const y of [13,15,17])for(const x of [4,8,15,19])b.obj("fileira",x,y);
    b.npc("cc_apre",12,9,["…"],{act:"concurso",face:"down"}).npc("cc_juri",16,10,["Elegância é o que sobra quando o golpe termina.","Repetir o mesmo golpe duas vezes? A plateia percebe."],{face:"left"});
    b.obj("bilheteria",20,20).npc("cc_rec",18,19,["…"],{act:"petiscos",face:"down"});for(const x of [20,21,22])b.act(x,20,{t:"petiscos"});
    b.obj("cartazC",4,20);b.act(4,20,{t:"concurso"});b.obj("cartazC",9,19);b.act(9,19,{t:"concurso"});
    b.npc("menino",7,14,["Shhh! Vai começar!"],{face:"up"}).npc("senhora",21,12,["Fruta azedinha deixa o Pokémon mais forte no palco. Minha avó que ensinou."],{face:"left"}).npc("dancarina",5,10,["Um golpe que anima, e logo depois um do mesmo tipo. É aí que a plateia levanta."],{face:"right"});return b.done();};
  centro("hel-centro","sylphora",["helikon",25,39]);loja("hel-loja","sylphora","Loja de Helikon",["helikon",49,39]);
  casa("hel-casa-a","sylphora",["helikon",9,38],0,"senhora",["Meu filho saiu em viagem ontem. Se encontrar ele, diga para usar casaco."]);casa("hel-casa-b","sylphora",["helikon",66,38],1,"cavaleira",["Já fui até o pico mais alto de Dragons Peak. A volta é que é difícil."]);

  /* ===================== Coliseu de Helikon: a esplanada e a arena ===================== */
  const guardiao=(b,x,y,n="guardiao")=>{b.obj(n,x,y);for(let i=0;i<5;i++)b.act(x+i,y,{t:"sign",say:["O GUARDIÃO DE HELIKON","\u201cQuem entra traz o nome. Quem vence deixa a história.\u201d"]});return b;};
  DEF["hel-arena"]=()=>{const b=Builder("hel-arena",{name:"Esplanada do Coliseu",region:"sylphora",w:64,h:52,biome:"altam",base:"grass",seed:219,spawn:[60,34],items:5});
    b.fill(0,16,64,2,"grass",1).fill(17,17,26,5,"pave",1).fill(26,17,8,32,"pave",1).fill(29,17,2,18,"slab",1).fill(30,33,34,3,"pave",1).fill(8,33,24,3,"pave",1).blob(29.5,34,11,7,"pave",.06,1).blob(29.5,34,8,5,"slab",.05,1);
    b.house("coliseu",19,16,["hel-coliseu",17,28,"up",1]);b.obj("fonte",28,35);
    guardiao(b,20,21,"guardiaoE");guardiao(b,35,21);
    for(const y of [24,30])b.obj("colunaG",25,y).obj("colunaG",34,y);b.obj("pira",27,20).obj("pira",32,20).obj("pira",27,27).obj("pira",32,27);
    b.obj("vitoria",21,31).obj("heroi",37,31).obj("heroi",21,39).obj("vitoria",37,39);for(const [x,y,n] of [[21,31,"A VITÓRIA"],[37,31,"O PRIMEIRO CAMPEÃO"],[21,39,"O PRIMEIRO CAMPEÃO"],[37,39,"A VITÓRIA"]])for(const i of [0,1])b.act(x+i,y,{t:"sign",say:[n,n[2]==="V"?"Ela só levanta a coroa para quem continua de pé.":"Lutou sete vezes no mesmo dia. Perdeu seis."]});
    for(const x of [43,49,55])b.obj("colunaG",x,32).obj("colunaG",x,38).obj("oliveira0",x+3,31).obj("oliveira1",x+3,38);
    b.obj("colunaR",9,31).obj("colunaR",13,38).obj("colunaG",16,31).obj("colunaR",5,37).blob(11,45,5,3,"water",.3).obj("banca0",44,40).obj("banca2",50,40).obj("anfora",48,40).obj("anfora",24,42).obj("anfora",35,42).obj("banco",23,45).obj("banco",34,45).obj("banco",17,24).obj("banco",41,24);
    b.path([[29,42],[29,48]],4,"pave").obj("heroi",29,49);b.act(29,49,{t:"sign",say:["O PRIMEIRO CAMPEÃO","Lutou sete vezes no mesmo dia. Perdeu seis."]}).act(30,49,{t:"sign",say:["O PRIMEIRO CAMPEÃO"]});
    b.sign(58,32,["Coliseu de Helikon: siga as colunas","Leste: Cidade de Helikon"]);
    b.scatter(["oliveira0","oliveira1"],0,18,64,34,{dx:4,dy:3,p:.5,test:(x,y)=>(x<16||x>43)&&x<61&&(y<29||y>41)}).scatter(["tree0","tree1","oliveira0"],0,0,64,52,{dx:3,dy:2,p:.8,test:(x,y)=>y>48&&(x<24||x>36)||x<3||x>60&&(y<30||y>39)||y<16&&(x<15||x>45)}).scatter(["bush0","bush1","anfora"],3,20,58,28,{dx:5,dy:4,p:.3}).decor(["fl0","fl1","fl3"],70);
    b.warp(63,33,1,3,"helikon",1,40,"right",{slide:"y"});
    b.npc("vendedor",46,42,["Azeitona, pão e queijo! Ninguém batalha direito de barriga vazia."],{face:"up"}).npc("menino",33,38,["Um dia a estátua vai ser minha!"],{walk:2}).npc("veterano",26,38,["Já desafiei os sete Mestres. O Campeão, só vi de longe."],{face:"right"}).npc("moca",24,28,["Dizem que o guardião muda de cara quando ninguém está olhando."],{face:"up"}).npc("guarda",32,23,["O Coliseu está aberto. Lá dentro você desafia os Mestres ou um amigo."],{face:"left"}).npc("senhora",12,42,["Este lado é a arena velha. Eu gosto mais dela assim, quietinha."],{walk:2});
    return b.done();};
  DEF["hel-coliseu"]=()=>{const b=inn("hel-coliseu","Coliseu de Helikon",36,30,{sx:17,dw:2,ret:["hel-arena",29,17],floor:"slab",region:"sylphora",biome:"arena"});
    b.fill(1,2,34,8,"pave").blob(17.5,18,12,7.4,"sand",.04,1).fill(17,24,2,5,"carpet",1);
    for(const [q,x] of [1,4,7,10,13,20,23,26,29,32].entries())b.obj("arquib"+q%4,x,5).obj("arquib"+(q+2)%4,x,8);
    b.obj("guardiao",15,8);for(let i=0;i<5;i++)b.act(15+i,8,{t:"sign",say:["O GUARDIÃO DE HELIKON"]});b.each(13,3,9,6,i=>b.m.solid[i]=1);
    for(let x=1;x<35;x++)if(x<14||x>20)b.obj("muroG",x,9);b.obj("pira",14,10).obj("pira",20,10).obj("emblemaG",14,20,{ghost:1});
    for(const y of [13,19,25]){b.obj("colunaG",2,y);b.obj("colunaG",33,y);}b.obj("pira",2,27).obj("pira",33,27).obj("anfora",1,18).obj("anfora",34,18).obj("anfora",12,28).obj("anfora",22,28).obj("vitoria",13,27).obj("vitoria",21,27);
    const M=[["gr_ferro",4,13],["gr_fogo",4,17],["gr_mata",4,21],["gr_sombra",4,25],["gr_mar",31,13],["gr_raio",31,17],["gr_oraculo",31,21]];for(const [id,x,y] of M)b.npc(id,x,y,["…"],{face:x<9?"right":"left",ar:id.slice(3)});
    b.npc("gr_campeao",17,11,["…"],{ar:"campeao"});b.npc("enfermeira",30,26,["Oi! Deixa que eu cuido dos seus Pokémon."],{act:"heal"});
    b.obj("col_mural",7,27);for(let i=0;i<3;i++)b.act(7+i,27,{t:"mural"});b.npc("guarda",11,26,["O mural é para chamar um amigo para a arena.","Aqui dentro ninguém perde dinheiro. Só o orgulho."]);
    return b.done();};

  /* ===================== Rota do Dragão ===================== */

  /* ===================== Sylphora ===================== */
  DEF.sylphora=()=>{const b=Builder("sylphora",{urb:{casas:["casaP0","casaP1","casaP2","casaP7","casaP8","casaP9","casaP10","vigiaP","cogu0","cogu1"],baixas:["casaP5","casaP6"],n:46,enfeites:["jardp","mush0","mush1","vaso","barril","bush1"]},name:"Sylphora",region:"sylphora",w:84,h:90,biome:"silva",base:"grass",seed:231,spawn:[42,72],items:7});
    b.level(0,0,84,4,2).level(14,4,56,28,1).level(18,28,48,4,1,1);b.stairs(39,32,7);b.climb(24,30,2);
    b.fill(18,26,48,6,"pave").fill(39,34,7,52,"pave",1).fill(39,86,7,4,"dirt",1).blob(42,54,14,7,"slab",.12,1).blob(42,26,12,4,"slab",.1,1);
    b.path([[0,54],[30,54]],3,"dirt").path([[54,54],[83,54]],3,"dirt").path([[12,54],[14,72],[39,74]],2,"dirt").path([[46,74],[70,72],[72,54]],2,"dirt").path([[25,34],[24,42],[28,52]],2,"dirt").path([[14,72],[6,80],[0,80]],3,"dirt");
    b.house("palacioP",36,24,["syl-palacio",13,20,"up",1]);b.obj("arvorona",37,20);
    b.path([[55,26],[58,12],[52,8]],2,"dirt").obj("dolmen",51,8).act(52,7,say(["A subida para a Copa Antiga fica entre as raízes."]));b.fill(50,4,6,5,"dirt",1);b.warp(52,6,2,1,"syl-copa",54,103,"up",{same:1});b.each(51,4,4,2,i=>b.m.solid[i]=1);
    b.house("centroP",26,50,["syl-centro",6,8,"up"],3,"dirt").house("lojaP",52,50,["syl-loja",5,8,"up"],3,"dirt");
    b.house("casaP0",16,50,["syl-casa-a",5,8,"up"],3).house("casaP1",9,50,"Fechada.",3).house("casaP2",61,50,["syl-casa-b",5,8,"up"],3).house("casaP0",74,50,"Fechada.",3);
    b.house("cogu0",17,70,["syl-casa-c",5,8,"up"],2).house("cogu1",23,71,"Cheira a sopa de cogumelo.",2).house("cogu0",30,71,"Fechada.",2).house("cogu1",50,71,["syl-casa-d",5,8,"up"],2).house("cogu0",56,70,"Fechada.",2).house("casaP1",63,69,"Fechada.",2);
    b.obj("fonte",40,56).obj("banco",34,51).obj("banco",48,51).obj("banca1",32,60).obj("banca0",50,60).obj("poco",70,64).row("cerca",18,40,6).obj("tronco",8,64).obj("toco",66,62);
    // elevador de cipó: sobe para o Ginásio, no alto da Árvore
    b.house("syl_elev",59,27,["syl-ginasio",22,48,"up"],2,"pave",2).obj("syl_galho",59,27,{ghost:1}).sign(58,28,["GINÁSIO DE SYLPHORA","Líder: Sylvana · Tipo Grass","O elevador sobe até o alto da Árvore."]).npc("guarda",63,28,["O Ginásio fica lá em cima, no alto da Árvore. O elevador é de cipó, mas aguenta até um Snorlax."],{face:"left"});
    b.lamps("lampP",[[37,36],[47,36],[37,44],[47,44],[30,57],[54,57],[37,66],[47,66],[37,78],[47,78],[20,56],[66,56],[31,28],[53,28]]);for(const x of [33,51])b.obj("bandeiraP",x,27);
    b.blob(70,40,5,3,"water",.4).blob(14,40,4,3,"water",.4);for(const [x,y] of [[69,40],[72,41],[13,40]])b.m.objs.push({n:"ninfeia",x,y,ghost:1,flat:1});
    b.row("cerca",20,83,17).row("cerca",48,83,17).obj("portaoP",39,84);
    b.scatter([...TREES,...TREES,"tree0"],0,0,84,90,{dx:3,dy:2,p:.88,test:(x,y)=>y<4||x<6&&(y<51||(y>57&&y<77)||y>83)||x>77&&(y<51||y>57)||y>84}).scatter(TREES,0,5,14,42,{dx:3,dy:2,p:.8}).scatter(TREES,70,5,14,32,{dx:3,dy:2,p:.8}).scatter(["tree0","tree1","fern","mushG0","mushG1","bush0"],7,34,70,50,{dx:4,dy:3,p:.36}).scatter([...MUSH,"fern"],7,8,70,76,{dx:3,dy:3,p:.2}).decor(["fl0","fl2","fl3"],80);
    b.sign(48,82,["SYLPHORA","Fale baixo perto da Árvore."]).sign(4,52,"Oeste: Bosque das Fadas").sign(79,52,"Leste: Riacho Sombreado").sign(4,78,"Clareira dos Cogumelos");
    b.warp(41,89,3,1,"hel-rota",47,1,"down").warp(0,53,1,3,"syl-bosque",110,51,"left",{slide:"y"}).warp(83,53,1,3,"syl-riacho",1,49,"right",{slide:"y"}).warp(0,79,1,3,"syl-clareira",104,49,"left",{slide:"y"});
    b.npc("anciao",44,29,["A Árvore é mais velha que o reino. Quando ela suspira, caem folhas por três dias."]).npc("moca",36,58,["Dizem que as fadas do Bosque roubam meias. Só o pé esquerdo."],{walk:3}).npc("senhora",26,56,["Aqui ninguém corta árvore. A gente pede licença e mora do lado."]).npc("menino",58,75,["Minha casa é um cogumelo de verdade! Quando chove, ela cresce."],{walk:2}).npc("guarda",38,82,["Seja bem-vindo a Sylphora."],{face:"right"}).npc("cavaleira",47,27,["O palácio está aberto. Só não suba nas raízes."],{face:"left"});
    return b.done();};
  /* Ginásio de Sylphora: discos do tronco no alto da Árvore. Quem luta e as regras: ginasio-v8.js */
  DEF["syl-ginasio"]=()=>{const b=Builder("syl-ginasio",{name:"Ginásio de Sylphora",region:"sylphora",w:45,h:54,biome:"copa",base:"rocktop",seed:267,spawn:[22,48],mood:"wind"});
    const disco=(n,x,y,rx,ry,cy)=>{const cx=x+(n==="syl_disco"?13.5:n==="syl_disco2"?6.5:4.5);b.each(0,0,45,54,(i,xx,yy)=>{if(((xx+.5-cx)/rx)**2+((yy+.5-cy)/ry)**2<.86)b.m.mat[i]=M.wood;});b.m.objs.push({n,x,y,ghost:1,flat:1});};
    b.fill(21,24,3,24,"bridge",1).fill(12,34,21,3,"bridge",1);
    disco("syl_disco3",18,50,4.5,3.5,47.5);disco("syl_disco2",16,39,6.5,4.5,35.5);disco("syl_disco3",5,38,4.5,3.5,35.5);disco("syl_disco3",31,38,4.5,3.5,35.5);disco("syl_disco",9,25,13,10,16);
    b.obj("syl_cesto",21,50).warp(21,50,3,1,"sylphora",60,28,"down",{same:1});
    b.obj("syl_flor",17,9).obj("syl_arco",19,24);b.each(17,6,11,2,i=>b.m.solid[i]=1);
    b.obj("syl_cant2",14,10).obj("syl_cant2",29,10);for(const [x,y] of [[16,12],[28,12]])b.obj("syl_estand",x,y);
    b.lamps("syl_botao",[[12,13],[32,13],[11,18],[33,18],[14,22],[30,22],[18,37],[26,37],[18,33],[26,33],[6,34],[12,33],[32,33],[38,34],[19,47],[25,47]]);
    b.obj("syl_cant3",8,34).obj("syl_cant3",34,34).obj("banco",9,37).obj("banco",34,37);
    b.npc("moca",22,11,["…"],{skin:"sylvana",gin:"sylvana"}).npc("enfermeira",7,36,["Subiu a pé ou de elevador? De qualquer jeito, deixa eu cuidar do seu time."],{act:"heal",face:"right"})
      .npc("jardineira",37,36,["Eu cuido dos botões de luz. Eles só abrem quando alguém batalha bonito.","A Sylvana diz que planta e treinador crescem do mesmo jeito: devagar e com tombo."],{face:"left"}).npc("campista",24,38,["Fire, Ice, Poison, Flying e Bug. Decorei a lista e perdi mesmo assim."],{face:"left"}).npc("moca",20,45,["Cada anel deste tronco é um ano. Eu parei de contar no trezentos."],{face:"right"});
    b.sign(25,45,["GINÁSIO DE SYLPHORA","Líder: Sylvana","Primeiro desafio: Pokémon até o Lv. 16.","Depois dele, o Implacável."]);return b.done();};
  DEF["syl-palacio"]=()=>{const b=inn("syl-palacio","Palácio de Sylphora",28,22,{sx:13,dw:2,ret:["sylphora",41,25],floor:"slab",region:"sylphora",biome:"palacio"});b.fill(12,4,4,17,"carpet",1);for(const y of [8,13,18])for(const x of [9,18])b.obj("pilarA",x,y);for(const y of [10,15])b.obj("bandeiraP",7,y).obj("bandeiraP",20,y);
    b.obj("tree3",13,6).act(13,6,say(["Uma muda da Árvore. Cresce devagar, sem pressa nenhuma."])).act(14,6,say(["Uma muda da Árvore. Cresce devagar, sem pressa nenhuma."]));for(const x of [2,4,22,24])b.obj("estante",x,3);for(const x of [7,11,16,20])b.obj("janela",x,2);b.obj("mesa",3,12).obj("banqueta",2,12).obj("banqueta",5,12).obj("mesa",23,12).obj("banqueta",25,12);for(const [x,y] of [[1,20],[26,20],[11,20],[16,20]])b.obj("planta",x,y);
    b.spot("chest",25,7).npc("cavaleira",11,8,["Este palácio foi feito em volta das raízes. Nenhuma foi cortada."],{face:"right"}).npc("anciao",16,8,["As visitas do rei costumam reclamar das folhas na sopa."],{face:"left"}).npc("moca",20,18,["O lustre é um ninho. Ninguém tem coragem de limpar."],{walk:2});return b.done();};
  centro("syl-centro","sylphora",["sylphora",29,51]);loja("syl-loja","sylphora","Loja de Sylphora",["sylphora",55,51]);
  casa("syl-casa-a","sylphora",["sylphora",18,51],0,"moca",["Eu costuro capas de folha. No outono vendo o dobro."]);casa("syl-casa-b","sylphora",["sylphora",62,51],1,"minerador",["Vim de Altamuralha para descansar de pedra. Aqui até o chão é macio."]);casa("syl-casa-c","sylphora",["sylphora",18,71],2,"senhora",["Cuidado com a cabeça. A casa ainda está crescendo."]);casa("syl-casa-d","sylphora",["sylphora",51,72],0,"menino",["Por dentro é maior, né? Todo mundo fala isso."]);casa("syl-casa-e","sylphora",["syl-clareira",78,33],1,"anciao",["Estudo cogumelos há cinquenta anos. Eles me estudam há cinquenta e um."]);

  /* ===================== Nerona ===================== */
  DEF.nerona=()=>{const b=Builder("nerona",{urb:{casas:["casaN0","casaN1","casaN2","casaN7","casaN8","casaN9","casaN10","vigiaN"],baixas:["casaN5","casaN6"]},name:"Nerona",region:"nerona",w:80,h:86,biome:"praia",base:"grass",seed:301,spawn:[36,26],items:7});
    b.blob(40,46,60,14,"sand",.3).fill(0,40,80,46,"sand");b.each(0,50,80,36,(i,x,y)=>{if(y>53+Math.sin(x*.35)*1.6)b.m.mat[i]=M.water;});b.level(0,0,80,6,1).each(33,0,8,8,i=>b.m.lvl[i]=0);
    b.fill(34,0,5,34,"pave",1).fill(0,24,80,3,"pave",1).blob(37,32,13,5,"slab",.1,1).fill(8,42,64,3,"pave",1).fill(34,34,5,10,"pave",1);
    // píer
    b.fill(35,45,4,20,"bridge",1).fill(26,58,22,3,"bridge",1);// a Grande Concha: Ginásio de Água, numa ilhota no mar
    b.fill(48,58,4,18,"bridge",1).blob(61,74.5,9,4.4,"slab",.05,1).fill(50,74,6,3,"bridge",1);b.house("grandeconcha",58,73,["ner-ginasio",28,71,"up"]);
    b.obj("bandeiraN",56,74).obj("bandeiraN",67,74).obj("coral00",53,71).obj("coral11",70,72).obj("coral02",69,77).obj("coral10",55,78).obj("rock1",70,70).sign(56,77,["GRANDE CONCHA","Ginásio de Nerona","Líder: Sunny · Tipo Water"]);b.lamps("lampiao",[[47,62],[52,68]]);
    b.obj("barco0",22,62,{}).obj("barco1",30,57,{}).obj("barco1",14,65,{}).obj("barco0",70,62,{});b.act(30,57,say(["O barco balança. O nome na proa é \u201cVolto Já\u201d."]));
    b.house("farol",68,38,["ner-farol",5,8,"up"],3,"pave");
    b.house("centroN",18,21,["ner-centro",6,8,"up"],2,"pave").house("lojaN",44,21,["ner-loja",5,8,"up"],2,"pave").house("casaN0",9,21,["ner-casa-a",5,8,"up"],2,"pave").house("casaN1",3,21,"Fechada.",2,"pave").house("casaN1",26,21,"Fechada.",2,"pave").house("casaN2",52,21,["ner-casa-b",5,8,"up"],2,"pave").house("casaN0",60,21,"Fechada.",2,"pave").house("casaN1",68,21,"Fechada.",2,"pave");
    b.house("casaN2",10,39,"Tem areia até na fechadura.",2,"pave").house("casaN1",18,39,["ner-casa-c",5,8,"up"],2,"pave").house("casaN0",48,39,"Fechada.",2,"pave").house("casaN2",56,39,"Fechada.",2,"pave");
    b.obj("fonte",35,33).obj("banca1",26,34).obj("banca0",44,34).obj("rede",12,46).obj("rede",56,46).obj("barril",24,46).obj("caixa",25,46).obj("caixa",42,46).obj("barril",41,46);
    b.obj("guarda0",18,49).obj("guarda1",28,50).obj("guarda0",50,49).obj("guarda1",62,49);b.lamps("lampiao",[[32,28],[41,28],[32,38],[41,38],[12,27],[60,27],[8,41],[66,45],[33,57],[40,57]]);b.obj("bandeiraN",31,31).obj("bandeiraN",42,31);
    // só surfando: ilhota do tesouro e a água funda
    b.blob(12,76,6,4,"sand",.35).tall("td",13,77,3,2).spot("chest",10,75).obj("palma0",15,74).dive(36,74,"ner-fundo",61,8);
    b.scatter(["palma0","palma1"],2,28,76,24,{dx:4,dy:3,p:.42}).scatter(["tree0","tree1","palma0"],0,0,80,20,{dx:3,dy:2,p:.62,test:(x,y)=>y<16}).decor(["concha","estrela"],50,(x,y)=>b.m.mat[b.K(x,y)]===M.sand).decor(["fl0","fl1"],30,(x,y)=>b.m.mat[b.K(x,y)]===M.grass);
    b.sign(41,3,["NERONA","Tire a areia do sapato antes de entrar."]).sign(3,28,"Oeste: Praia de Coral").sign(75,28,"Leste: Falésias do Vento");
    b.warp(35,0,3,1,"hel-rota",61,102,"up").warp(0,24,1,3,"ner-praia",114,33,"left",{slide:"y"}).warp(79,24,1,3,"ner-falesias",1,57,"right",{slide:"y"});
    b.npc("caseiro",37,60,["Do fim do píer dá para ver o recife brilhando. Quem mergulha não quer voltar."]).npc("moca",59,76,["Encoste o ouvido na parede da Concha. O ginásio inteiro é feito de mar."]).npc("menino",22,50,["Meu castelo de areia tem até fosso!"],{walk:2}).npc("moca",44,30,["O farol acende sozinho. Já desisti de perguntar."],{walk:3}).npc("vendedor",28,35,["Peixe fresco! Fresco mesmo, ele ainda está bravo."],{face:"up"}).npc("senhora",58,48,["Quando a maré baixa, aparecem as grutas. Fique de olho na volta."]);return b.done();};
  /* Grande Concha por dentro: o mar entra pelas duas bocas laterais. Quem luta e as regras: ginasio-v8.js */
  DEF["ner-ginasio"]=()=>{const w=57,h=78,b=Builder("ner-ginasio",{name:"Grande Concha",region:"nerona",w,h,biome:"concha",base:"rocktop",seed:331,spawn:[28,69],mood:"sea"});b.m.fundo=1;b.level(0,0,w,h,1);
    b.room(28.5,17,18,13,"sand").room(28.5,47,23,12,"sand").room(28.5,69,10,6,"sand");b.each(24,27,9,42,i=>{b.m.lvl[i]=0;b.m.mat[i]=M.sand;});b.each(0,44,8,7,i=>{b.m.lvl[i]=0;b.m.mat[i]=M.water;}).each(49,44,8,7,i=>{b.m.lvl[i]=0;b.m.mat[i]=M.water;});
    b.path([[28,72],[28,28]],3,"slab").path([[12,47],[45,47]],3,"slab");b.each(26,26,5,2,i=>{b.keep[i]=1;});
    const chao=(n,x,y)=>b.m.objs.push({n,x,y,ghost:1,flat:1});chao("son_disco",15,26);chao("son_disco2",24,50);chao("son_disco2",24,72);
    b.obj("son_concha",23,9).obj("son_portal",25,32);b.each(23,6,11,2,i=>b.m.solid[i]=1);
    for(const [x,y] of [[22,12],[34,12]])b.obj("son_estand",x,y);b.lamps("son_perola",[[18,13],[38,13],[16,18],[40,18],[20,23],[36,23],[23,36],[33,36],[22,44],[34,44],[22,50],[34,50],[24,60],[32,60],[22,69],[34,69]]);
    // recifes: um jardim de cada lado, com o corredor livre no meio
    for(const [n,x,y] of [["son_rec3a",11,42],["son_rec3b",43,42],["son_rec2a",16,39],["son_rec2b",39,39],["son_rec3b",11,53],["son_rec3a",43,53],["son_rec2b",17,56],["son_rec2a",38,56],["son_rec1",9,45],["son_rec1",47,45],["son_rec1",9,50],["son_rec1",47,50],["son_rec2a",12,20],["son_rec2b",43,20],["son_rec1",13,14],["son_rec1",43,14],["son_rec1",20,66],["son_rec1",36,66],["son_rec1",21,73],["son_rec1",35,73],["qrock1",14,45],["qrock0",42,51]])b.obj(n,x,y);
    for(const [k,x,y] of [[2,8,43],[0,10,40],[1,13,38],[2,20,37],[2,48,43],[0,46,40],[1,43,38],[2,37,37],[0,8,52],[2,10,55],[1,14,57],[0,48,52],[2,46,55],[1,42,57],[0,24,57],[0,33,57],[2,11,17],[0,12,11],[2,45,17],[0,44,11],[1,15,25],[1,41,25],[1,19,68],[1,37,68]])b.obj("son_kelp"+k,x,y);
    b.obj("banco",18,46).obj("banco",37,46);b.decor(["concha","estrela"],34,(x,y)=>b.m.mat[b.K(x,y)]===M.sand&&!b.m.lvl[b.K(x,y)]);
    b.scatter(["coral00","coral01","coral02","coral10","coral11","coral12","coral22","coral31","alga0","alga1","son_rec1"],4,8,50,68,{dx:3,dy:2,p:.5,test:(x,y)=>b.m.mat[b.K(x,y)]===M.sand&&!b.m.lvl[b.K(x,y)]&&Math.abs(x-28)>5&&Math.abs(y-48)>3&&((x-28.5)/14.5)**2+((y-17)/11.5)**2>1});b.m.beams.push([27,73],[12,41],[43,41],[20,55],[35,55]);b.warp(27,73,3,1,"nerona",61,74,"down",{same:1});
    b.npc("menino",28,12,["…"],{skin:"sunny",gin:"sunny"}).npc("enfermeira",25,67,["Pode respirar, a pérola da entrada cuida disso. E eu cuido do seu time."],{act:"heal",face:"right"}).npc("pescador",17,49,["Vim pescar e desisti. Aqui embaixo os peixes é que ficam me olhando."],{face:"right"}).npc("moca",39,49,["O mar entra por uma boca da concha e sai pela outra. Por isso tudo aqui cresce tanto."],{face:"left"}).npc("campista",31,58,["O Sunny ri o tempo todo. Até quando o Azumarill dele me jogou longe."],{face:"left"});
    b.sign(32,71,["GINÁSIO DE NERONA","Líder: Sunny · Tipo Water","Primeiro desafio: Pokémon até o Lv. 24.","Depois dele, o Implacável."]);const m=b.done();m.fundo=1;m.wet.fill(0);return m;};
  DEF["ner-farol"]=()=>{const b=inn("ner-farol","Farol",11,10,{sx:5,ret:["nerona",68,39],region:"nerona",floor:"wood"});b.obj("escada",7,5,{}).act(7,5,say(["A escada sobe, sobe, sobe… Hoje não."])).act(8,5,say(["A escada sobe, sobe, sobe… Hoje não."])).obj("estante",1,3).obj("mesa",2,6).obj("banqueta",4,6).obj("barril",1,8).obj("sacos",9,8).obj("janela",5,2).npc("anciao",5,5,["Eu não acendo a luz. Só faço companhia para ela."]);return b.done();};
  centro("ner-centro","nerona",["nerona",21,22]);loja("ner-loja","nerona","Loja de Nerona",["nerona",47,22]);
  casa("ner-casa-a","nerona",["nerona",11,22],0,"senhora",["Casei com um marinheiro. Vejo ele duas vezes por ano. Funciona muito bem."]);casa("ner-casa-b","nerona",["nerona",53,22],1,"moca",["Estou aprendendo a língua dos Wingull. Até agora só sei xingar."]);casa("ner-casa-c","nerona",["nerona",20,40],2,"minerador",["Procuro pérolas. Achei areia. Muita areia."]);
  if(typeof module!=="undefined")module.exports=DEF;
})(typeof window!=="undefined"?window:globalThis);
