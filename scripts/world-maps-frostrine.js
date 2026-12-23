/* Mundo — região de Frostrine: terra gelada e morta. Vila sob o castelo que dizem
   ser assombrado por uma bruxa. Os boatos se contradizem de propósito: nada aqui
   confirma quem ela é. */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const {Builder}=root.hhWorldBuilder||require("./world-builder-v8.js"),MAT=(root.hhWorldGround||require("./world-ground-v8.js")).MAT;
  if(node&&!root.hhWorldInn)require("./world-maps-altamuralha.js");
  const DEF=root.hhWorldDefs,inn=root.hhWorldInn,R="frostrine",PINES=["spine0","spine1","spine2"],DARK=["dpine0","dpine1"],DEAD=["dead0","dead1","dead2"],GRAVES=["lapide0","lapide1","lapide2","lapide3"];

  /* ===================== a vila e o castelo ===================== */
  DEF.frostrine=()=>{
    const b=Builder("frostrine",{name:"Frostrine",region:R,w:88,h:104,biome:"frost",base:"snow",icy:1,mood:"haunt",seed:71,spawn:[43,98],items:6});
    // o castelo fica num rochedo; o cemitério e a vila abaixo dele
    b.level(0,0,88,44,1).level(10,0,68,30,2).level(0,0,88,5,3);
    b.level(18,24,52,6,2,1);b.fill(18,20,52,10,"slab");
    b.stairs(40,30,7).stairs(40,44,7).stairs(14,44,2,2);
    b.fill(40,32,7,12,"pave",1).fill(40,46,7,48,"pave",1).fill(39,94,9,10,"frost",1).blob(43,24,18,5,"slab",.1,1);
    b.path([[0,72],[26,72],[43,70]],3,"frost").path([[43,70],[62,74],[87,74]],3,"frost").path([[22,72],[22,58],[40,56]],2,"frost").path([[46,56],[66,56],[66,74]],2,"frost").path([[15,46],[15,56],[22,60]],2,"frost").path([[24,74],[24,86],[40,88]],2,"frost").path([[47,88],[64,88],[64,76]],2,"frost");
    b.blob(43,68,12,6,"pave",.15,1);
    b.house("castelo",33,21,["frost-castelo",27,58,"up",1]);
    b.obj("anjo",36,28).obj("anjo",49,28).obj("fbandeira",31,26).obj("fbandeira",54,26).obj("fbandeira",38,34).obj("fbandeira",48,34);
    for(const [x,y] of [[24,26],[63,26],[38,40],[48,40],[38,50],[48,50],[38,62],[48,62],[34,72],[52,72],[38,82],[48,82],[38,92],[48,92]])b.obj("flampiao",x,y);
    b.obj("congelado0",30,28).obj("congelado1",57,28).obj("congelado2",38,46).act(30,28,{t:"say",say:["Ele levantou os braços antes de o gelo chegar."]}).act(57,28,{t:"say",say:["Os olhos parecem acompanhar você."]}).act(38,46,{t:"say",say:["O gelo é fino como vidro. Do outro lado, alguém aponta para o castelo."]});
    b.obj("ice2",12,28).obj("ice2",73,28).obj("ice1",21,22).obj("ice1",66,22).obj("ice2",24,16).obj("ice2",61,16);
    // cemitério no platô do oeste
    b.fill(3,33,30,10,"frost");b.row("grade",3,32,30).row("grade",3,43,30,x=>x===14||x===15||x===16).col("grade",33,33,10,y=>y===37||y===38||y===39);b.path([[34,38],[40,38]],2,"frost").path([[15,43],[15,38],[32,38]],2,null);
    for(let y=35;y<=42;y+=3)for(let x=5;x<=31;x+=3)if(b.r()<.82&&!(x>=13&&x<=17))b.obj(b.pick(GRAVES),x,y);
    b.obj("mausoleu",6,38,{});b.act(7,38,{t:"say",say:["O nome da família foi raspado da pedra.","De dentro vem um sopro frio."]});b.obj("anjo",22,36).obj("dead1",11,41).obj("dead0",27,41).obj("ossos",19,40).obj("corvo0",24,37,{ghost:1,crow:1}).obj("corvo0",9,34,{ghost:1,crow:1});
    // capela
    b.house("capela",55,42,["frost-capela",7,12,"up"],2,"frost");b.path([[57,43],[46,41]],2,"frost");b.obj("dead2",52,42).obj("lapide1",61,42).obj("lapide2",63,42).obj("lapide0",65,41).obj("corvo0",62,41,{ghost:1,crow:1});
    b.sign(51,38,["CAPELA DO INVERNO","Alguém riscou por baixo: \u201cEla não reza. Ela escuta.\u201d"],"fplaca");
    // vila
    b.house("refugio",28,64,["frost-refugio",6,9,"up"],3,"frost");b.house("floja",52,65,["frost-loja",5,8,"up"],3,"frost");
    b.house("fcasa0",16,54,"Pregada por fora. As tábuas estão arranhadas por dentro.");b.house("fcasa3",6,63,"O telhado cedeu. Não há ninguém aqui faz tempo.",0);b.house("fcasa1",25,55,["frost-casa-a",5,8,"up"]);
    b.house("fcasa2",52,54,["frost-casa-b",5,8,"up"],2,"frost");b.house("fcasa1",62,53,"Uma vela azul acesa na janela. Ninguém abre.",3,"frost");b.house("fcasa0",70,54,"Está congelada. Nem a maçaneta gira.",0);b.house("fcasa3",74,68,"Só restou metade da casa.",0);
    b.house("fcasa0",10,86,"Tem uma mesa posta para quatro. A comida virou gelo.",0);b.house("fcasa1",18,84,"Trancada.",0);b.house("fcasa3",28,84,"Neve até o teto.",0);b.house("fcasa0",52,85,"Você bate. Lá de dentro, alguém bate de volta.",3,"frost");b.house("fcasa2",66,86,["frost-casa-c",5,8,"up"],0);b.house("fcasa1",75,85,"Trancada.",0);
    b.obj("ffonte",41,70).obj("fpoco",20,66).act(20,66,{t:"say",say:["Você joga uma pedrinha no poço.","…","Ela nunca chega ao fundo."]}).act(21,66,{t:"say",say:["O balde está cheio de cabelo branco. Ou é gelo?"]});
    b.obj("fcarroca",35,78).obj("fcarroca",56,78).obj("fbarril",33,65).obj("fcaixa",34,65).obj("fcaixa",50,65).obj("fbarril",57,65).obj("boneco",12,60).act(12,60,{t:"say",say:["Um boneco de neve. O cachecol é de criança."]});
    b.obj("congelado1",36,66).obj("congelado0",30,76).obj("congelado2",58,70).act(36,66,{t:"say",say:["Ela estava rezando."]}).act(30,76,{t:"say",say:["Ele tentou correr."]}).act(58,70,{t:"say",say:["Está sorrindo. É o pior de todos."]});
    b.obj("ossos",10,76).obj("ossos",70,78).obj("ossos",33,90).obj("corvo0",35,77,{ghost:1,crow:1}).obj("corvo0",59,79,{ghost:1,crow:1}).obj("corvo0",41,58,{ghost:1,crow:1}).obj("corvo0",20,79,{ghost:1,crow:1});
    // muro caído e portão
    b.row("fmuro",0,95,88,x=>(x>=40&&x<=46)||(x>12&&x<18)||(x>27&&x<31)||(x>60&&x<65)||(x>76&&x<79)).obj("fportao",40,95);b.obj("ftorre",10,96).obj("ftorre",31,96).obj("ftorre",58,96).obj("ftorre",80,96).obj("srock1",14,95).obj("srock0",28,95).obj("srock1",62,95).obj("srock0",77,95);
    b.scatter(DEAD,4,46,80,48,{dx:5,dy:4,p:.30}).scatter(["ice0","srock0","srock1","sbush","fstal"],3,46,82,48,{dx:4,dy:4,p:.26}).scatter(["ice1"],3,46,82,48,{dx:9,dy:7,p:.35});
    b.scatter([...PINES,...DARK],0,0,88,6,{dx:2,dy:1,p:.7}).scatter([...PINES,...DARK],0,6,10,26,{dx:2,dy:2,p:.72}).scatter([...PINES,...DARK],78,6,10,40,{dx:2,dy:2,p:.72}).scatter(DARK,0,46,4,50,{dx:2,dy:2,p:.7,test:(x,y)=>y<70||y>75}).scatter(DARK,84,46,4,50,{dx:2,dy:2,p:.7,test:(x,y)=>y<72||y>77}).scatter([...PINES,...DEAD],0,97,88,7,{dx:2,dy:2,p:.6}).scatter(DEAD,68,31,10,12,{dx:4,dy:4,p:.6});
    b.sign(37,98,["FROSTRINE","Volte antes de anoitecer. Se já anoiteceu, não corra."],"fplaca").sign(49,56,"Norte: Castelo. A placa foi virada ao contrário.","fplaca").sign(5,71,"Oeste: Floresta Gélida","fplaca").sign(82,73,"Leste: Lago Congelado","fplaca");
    // Passo do norte, para Aelora
    b.fill(82,31,3,13,"frost",1).path([[80,42],[70,42],[60,44]],2,"frost");b.each(82,0,3,31,i=>{b.m.solid[i]=0;b.keep[i]=1;});b.level(81,0,5,44,1);b.fill(82,0,3,44,"frost",1);b.each(80,30,8,14,i=>{b.m.lvl[i]=1;});b.path([[83,40],[70,40]],2,"frost");
    b.warp(82,0,3,1,"ael-escarpas",37,84,"up",{need:"aelora",same:1});
    b.warp(42,103,3,1,"frost-encostas",38,1,"down").warp(0,71,1,3,"frost-floresta",76,36,"left",{slide:"y"}).warp(87,73,1,3,"frost-lago",1,34,"right",{slide:"y"});
    b.npc("coveiro",18,38,["Enterro quem o frio devolve.","Faz três invernos que cavo o mesmo túmulo. De manhã ele está fechado de novo."],{walk:2}).npc("viuva",59,37,["Dizem que ela amaldiçoou o castelo.","Dizem também que foi o castelo que amaldiçoou ela."],{face:"left"}).npc("encapuzado",36,58,["Não olhe para a janela redonda.","…Você olhou."],{face:"up"}).npc("caseiro",31,68,["O fogo do Refúgio nunca apagou. É a única coisa que ela respeita."],{walk:2}).npc("viuva",70,75,["Meu marido foi buscar lenha no dia da nevasca.","Está ali, perto da fonte. Eu tiro a neve dele todo dia."]).npc("encapuzado",85,36,["O passo para o alto. Lá em cima o céu é outro."],{face:"left"}).npc("crianca",26,28,["Você também veio ouvir ela cantar?"],{ghost:1,night:1,face:"right"});
    b.m.falls=[];return b.done();
  };

  /* ===================== Encostas Nevadas ===================== */
  DEF["frost-encostas"]=()=>{
    const b=Builder("frost-encostas",{name:"Encostas Nevadas",region:R,area:"encostas",w:76,h:88,biome:"frost",base:"snow",icy:1,mood:"storm",seed:83,spawn:[38,84],items:9});
    b.level(0,0,5,88,2).level(71,0,5,88,2).level(0,0,76,22,2).level(5,22,66,22,1);b.level(0,82,33,6,2).level(43,82,33,6,2);b.level(0,0,30,6,3).level(48,0,28,6,3);
    b.hill(18,64,11,8,1).hill(58,62,10,8,1).hill(56,34,9,5,2).hill(18,33,9,5,2);
    b.path([[38,87],[38,74],[30,66],[34,54],[38,50],[38,44],[46,36],[40,28],[38,22],[38,0]],3,"frost").path([[32,54],[8,52],[8,72],[24,76],[36,76]],2,"frost").path([[38,48],[62,50],[68,62],[62,76],[40,76]],2,"frost");
    b.climb(64,69,2,1);
    b.stairs(37,44,4,2).stairs(37,22,4,2);
    const cut=(x,y,a=2)=>{let q=y;while(!(b.m.lvl[b.K(x,q-1)]>b.m.lvl[b.K(x,q)]))q++;const hi=b.m.lvl[b.K(x,q-1)],lo=b.m.lvl[b.K(x,q)];b.each(x-1,q-2,a+2,2,i=>b.m.lvl[i]=hi);b.each(x-1,q,a+2,3,i=>b.m.lvl[i]=lo);b.stairs(x,q,a,2);};
    cut(17,64);cut(57,62);cut(55,34);cut(17,33);
    b.blob(24,48,6,2.4,"ice",.4).blob(52,56,5,3,"ice",.4).blob(30,14,7,4,"ice",.4).blob(54,78,6,2.4,"ice",.4);
    b.tall("ts",18,62,7,4).tall("ts",58,60,6,4).tall("ts",26,30,5,4).tall("ts",48,68,5,4).tall("ts",50,46,5,2).tall("ts",20,16,6,3).tall("ts",54,14,7,4).tall("ts",30,60,4,3).tall("ts",62,70,4,3).tall("ts",56,33,5,3);
    b.ledge(44,54,5,"fdegrau").ledge(12,58,5,"fdegrau").ledge(24,40,6,"fdegrau");
    b.m.boss=[58,12];b.obj("fdolmen",56,10);b.obj("ninho",17,31).act(17,31,{t:"nest"}).obj("bau",60,58).act(60,58,{t:"chest"}).obj("fonteviva",12,62).act(12,62,{t:"spring"}).act(13,62,{t:"spring"});
    b.obj("congelado0",43,66).act(43,66,{t:"say",say:["Um viajante. A mochila ainda está nas costas."]}).obj("fcarroca",28,72).obj("ossos",31,73).obj("fbarril",30,72).obj("corvo0",29,71,{ghost:1,crow:1}).obj("congelado2",34,26).act(34,26,{t:"say",say:["A mão dele aponta para o sul. Para longe daqui."]}).obj("fbandeira",35,20).obj("fbandeira",41,20).obj("flampiao",35,48).obj("flampiao",42,48).obj("flampiao",35,26).obj("flampiao",42,26);
    b.scatter([...PINES,...DARK],0,0,76,88,{dx:2,dy:2,p:.7,test:(x,y)=>x<6||x>69||y<8||y>80}).scatter([...PINES,"dead1","srock1","srock2"],6,8,64,72,{dx:4,dy:3,p:.34}).scatter(["ice0","srock0","sbush","fstal"],6,8,64,72,{dx:4,dy:3,p:.22}).scatter(["ice1","ice2"],6,8,64,72,{dx:11,dy:9,p:.4});
    b.sign(41,80,["Sul: Vale dos Ventos","Norte: Frostrine","Alguém apagou o resto com gelo."],"fplaca").sign(41,12,["FROSTRINE ADIANTE"],"fplaca");
    b.warp(37,87,3,1,"alta-vale",35,1,"down").warp(37,0,3,1,"frostrine",42,102,"up");
    b.npc("encapuzado",42,78,["Não chame o vento pelo nome. Ele vem."]).npc("caseiro",32,46,["Se a neve começar a subir em vez de cair, volte."],{walk:2});
    return b.done();
  };

  /* ===================== Floresta Gélida ===================== */
  DEF["frost-floresta"]=()=>{
    const b=Builder("frost-floresta",{name:"Floresta Gélida",region:R,area:"floresta",w:80,h:72,biome:"frost",base:"snow",icy:1,mood:"dark",seed:97,spawn:[76,37],items:9});
    b.level(0,0,80,5,1).level(0,66,80,6,1);
    b.path([[79,37],[62,37],[56,28],[44,26],[40,36],[28,38],[22,28],[10,26]],3,"frost").path([[56,40],[54,52],[40,56],[24,54],[12,46],[12,28]],2,"frost").path([[44,26],[46,14],[62,12],[70,20]],2,"frost").path([[22,28],[24,14],[34,10]],2,"frost").path([[54,52],[68,56],[72,48]],2,"frost");
    b.blob(33,46,6,3.5,"ice",.4).blob(66,28,5,3,"ice",.4).blob(14,14,6,4,"ice",.4).blob(10,56,5,3,"water",.4);
    b.tall("ts",68,45,6,4).tall("ts",50,34,5,4).tall("ts",34,30,5,3).tall("ts",30,18,5,4).tall("ts",16,36,6,4).tall("ts",46,50,6,3).tall("ts",26,60,7,3).tall("ts",56,18,6,3).tall("ts",70,14,4,3).tall("ts",40,16,4,3);
    b.ledge(60,46,5,"fdegrau").ledge(18,48,5,"fdegrau").ledge(48,22,5,"fdegrau");
    // clareira das lápides, no fundo da mata
    b.blob(8,26,6,5,"frost",.4,1);b.m.boss=[7,25];b.obj("fdolmen",6,22);for(const [x,y] of [[3,24],[11,23],[3,29],[12,29]])b.obj(b.pick(GRAVES),x,y);
    b.obj("ninho",70,53).act(70,53,{t:"nest"}).obj("bau",34,8).act(34,8,{t:"chest"}).obj("fonteviva",30,56).act(30,56,{t:"spring"}).act(31,56,{t:"spring"});
    b.house("fcasa3",58,54,"Uma cabana de lenhador. O machado ainda está fincado na porta.",0);b.obj("ossos",56,56).obj("congelado1",47,30).act(47,30,{t:"say",say:["Um lenhador. Ele se escondeu atrás dos braços."]}).obj("congelado0",20,42).act(20,42,{t:"say",say:["Tem marcas de dedos no gelo. Do lado de fora."]}).obj("anjo",36,54).obj("lapide1",39,54).obj("lapide3",34,54).obj("boneco",44,40).act(44,40,{t:"say",say:["Quem faria um boneco de neve aqui?","Ele não estava virado para o outro lado?"]});
    for(const [x,y] of [[60,34],[43,29],[27,35],[24,24],[52,48],[14,43]])b.obj("flampiao",x,y);for(const [x,y] of [[37,53],[57,55],[12,22],[25,36]])b.obj("corvo0",x,y,{ghost:1,crow:1});
    b.scatter([...DARK,...DARK,"dead0","dead2"],0,0,80,72,{dx:2,dy:2,p:.62}).scatter(["spine0","spine2","dead1"],0,0,80,72,{dx:3,dy:3,p:.3}).scatter(["ice0","srock0","sbush"],2,6,76,60,{dx:4,dy:4,p:.2});
    b.sign(74,35,["Oeste: Floresta Gélida","Conte as árvores. Se o número mudar, saia."],"fplaca");
    b.warp(79,36,1,3,"frostrine",1,71,"right",{slide:"y"});
    b.npc("coveiro",37,58,["Estes aqui não couberam lá no platô."]).npc("crianca",16,24,["Shhh. As árvores estão dormindo."],{ghost:1,face:"down"}).npc("encapuzado",62,40,["Eu ouvi alguém chamar meu nome lá dentro. Era a minha própria voz."],{face:"left"});
    return b.done();
  };

  /* ===================== Lago Congelado ===================== */
  DEF["frost-lago"]=()=>{
    const b=Builder("frost-lago",{name:"Lago Congelado",region:R,area:"lago",w:84,h:70,biome:"frost",base:"snow",icy:1,mood:"mist",seed:109,spawn:[2,35],items:9});
    b.level(0,0,84,6,1).level(78,0,6,70,1).level(0,64,84,6,1);
    b.blob(44,35,31,22,"ice",.25);
    b.path([[0,35],[14,35]],3,"frost").path([[8,35],[10,18],[26,10],[44,10],[62,12],[73,20],[75,36],[72,50],[58,59],[36,60],[16,54],[9,38]],2,"frost");
    // ilhas de neve: param quem escorrega
    for(const [x,y,rx,ry] of [[26,30,3.5,2.6],[38,22,4,2.6],[52,28,3.4,2.6],[60,40,4,3],[44,42,5,3.6],[30,48,3.6,2.6],[50,52,3.4,2.2],[64,26,2.6,2]])b.blob(x,y,rx,ry,"snow",.35);
    b.blob(20,42,3,2,"water",.4).blob(56,46,2.6,1.8,"water",.4).blob(34,34,2.6,1.6,"water",.4).dive(33,33,"frost-fundo",31,8);
    b.tall("ts",16,22,4,4).tall("ts",30,12,6,2.4).tall("ts",56,10,6,2.4).tall("ts",73,29,3,5).tall("ts",70,52,5,4).tall("ts",46,60,6,2.4).tall("ts",22,57,6,2.4).tall("ts",10,46,4,4).tall("ts",44,41,3.4,2).tall("ts",60,40,2.6,2);
    b.m.boss=[44,43];b.obj("ice2",40,40).obj("ice1",48,41).obj("ninho",60,38).act(60,38,{t:"nest"}).obj("bau",52,27).act(52,27,{t:"chest"}).obj("fonteviva",72,34).act(72,34,{t:"spring"}).act(73,34,{t:"spring"});
    b.obj("fcarroca",38,21).obj("congelado0",30,47).act(30,47,{t:"say",say:["Ele patinava. Dá para ver pelo sorriso."]}).obj("congelado2",27,29).act(27,29,{t:"say",say:["Debaixo do gelo, uma sombra enorme passa bem devagar."]}).obj("ossos",50,51).obj("fbarril",13,33).obj("fcaixa",12,33);
    b.house("fcasa2",3,31,"Cabana de pesca. As varas estão todas partidas.",2,"frost");
    for(const [x,y] of [[12,33],[12,38],[46,8],[74,46]])if(!b.m.solid[b.K(x,y)])b.obj("flampiao",x,y);
    b.scatter([...PINES,...DARK],0,0,84,70,{dx:2,dy:2,p:.72,test:(x,y)=>y<7||y>63||x>77||(x<4&&(y<30||y>40))}).scatter([...PINES,"dead0","srock1","srock2"],4,7,74,56,{dx:4,dy:3,p:.34,test:(x,y)=>b.m.mat[b.K(x,y)]===MAT.snow&&((x-44)/33)**2+((y-35)/24)**2>1}).scatter(["ice0","ice1"],14,14,60,42,{dx:6,dy:5,p:.32}).scatter(["ice0","sbush","srock0"],4,7,74,56,{dx:4,dy:4,p:.2,test:(x,y)=>b.m.mat[b.K(x,y)]===MAT.snow});
    b.sign(11,40,["Lago Congelado","No gelo você escorrega até bater em alguma coisa. Pense antes de pisar."],"fplaca");
    b.warp(0,34,1,3,"frostrine",86,73,"left",{slide:"y"});
    b.npc("caseiro",10,33,["Abro um buraco no gelo todo dia. Todo dia ele amanhece fechado.","Do lado de baixo, tem marca de unha."]).npc("menino",18,32,["Escorregar é a única coisa divertida deste lugar!"]).npc("viuva",38,59,["Toda noite uma mulher atravessa o lago. Ela não escorrega. Ela não deixa pegada."]);
    return b.done();
  };

  /* ===================== interiores de Frostrine ===================== */
  DEF["frost-refugio"]=()=>{const b=root.hhWorldCentro("frost-refugio","Refúgio",["frostrine",31,65],0,"enfermeira",["Entre, entre! Fecha a porta, o frio também quer entrar.","Deixa eu cuidar dos seus Pokémon."]);b.m.region=R;return b.npc("caseiro",10,9,["Aqui dentro a gente não fala dela depois do pôr do sol."]).done();};
  DEF["frost-loja"]=()=>root.hhWorldLoja("frost-loja","Armazém",["frostrine",55,66],1,"encapuzado",["Tudo aqui sobrou de alguém.","Vai comprar?"]).done();
  const cf={region:R,biome:"casafria",mat:"fcapacho",floor:"wood"};
  DEF["frost-casa-a"]=()=>{const b=inn("frost-casa-a","Casa",11,10,{sx:5,ret:["frostrine",27,56],...cf});b.obj("flareira",1,3).obj("festante",8,3).obj("fmesa",4,6).obj("fbanqueta",3,6).obj("fbanqueta",6,6).obj("fcama",9,6).obj("fjanela",5,2).obj("quadro2",7,2).npc("viuva",7,7,["Cubra os espelhos antes de dormir.","Ela usa os espelhos."]);return b.done();};
  DEF["frost-casa-b"]=()=>{const b=inn("frost-casa-b","Casa",11,10,{sx:5,ret:["frostrine",53,55],...cf});b.obj("lareira",7,3).obj("fmesa",3,6).obj("fbanqueta",5,6).obj("fcama",1,4).obj("fcama",2,4).obj("festante",4,3).obj("fjanela",6,2).npc("caseiro",7,6,["Meu avô jurava que ela já foi gente boa.","Que curava os doentes da vila, antes daquele inverno."]).npc("menino",3,8,["De noite eu ouço alguém arranhando a janela. O vô diz que é galho.","A gente não tem árvore."]);return b.done();};
  DEF["frost-casa-c"]=()=>{const b=inn("frost-casa-c","Casa vazia",11,10,{sx:5,ret:["frostrine",67,87],...cf});b.obj("flareira",4,3).obj("fmesa",4,6).obj("fbanqueta",3,6).obj("fbanqueta",6,6).obj("fcama",9,4).obj("fcama",1,4).obj("quadro2",8,2).obj("congelado1",8,7).act(8,7,{t:"say",say:["Ela segurava uma vela. A chama também congelou."]}).act(4,6,{t:"say",say:["Um diário aberto.","\u201cDia 40. A neve entrou pela fechadura. Ela sabe os nossos nomes.\u201d"]}).act(5,6,{t:"say",say:["A última página está em branco, e molhada."]}).obj("bau",1,8).act(1,8,{t:"chest"});return b.done();};
  DEF["frost-capela"]=()=>{const b=inn("frost-capela","Capela do Inverno",15,14,{sx:7,ret:["frostrine",57,43],region:R,biome:"castelo",mat:"fcapacho",floor:"slab",mood:"castle"});b.fill(7,4,1,9,"carpet",1);for(const y of [7,9,11])b.obj("fmesa",3,y).obj("fmesa",10,y);b.obj("anjo",7,5).obj("candelabro",5,5).obj("candelabro",9,5).obj("vitral",3,2).obj("vitral",11,2).obj("candelabro",1,12).obj("candelabro",13,12).npc("viuva",5,8,["Rezo para que ela durma."],{face:"up"});b.act(7,5,{t:"say",say:["O anjo chora gelo. Está fresco."]}).act(8,5,{t:"say",say:["O anjo chora gelo. Está fresco."]});return b.done();};

  /* O castelo: saguão, salão de baile, biblioteca, quartos, cripta e a sala do trono */
  DEF["frost-castelo"]=()=>{
    const b=Builder("frost-castelo",{name:"Castelo de Frostrine",region:R,area:"castelo",w:56,h:62,biome:"castelo",base:"void",kind:"in",mood:"castle",seed:131,spawn:[27,58],items:7});
    b.level(0,0,56,62,1,2);
    const sala=(x,y,a,c,mat="slab")=>{b.each(x,y,a,c,i=>{b.m.lvl[i]=0;});b.fill(x,y,a,c,mat);};
    sala(18,42,20,19);sala(2,42,14,17);sala(40,42,14,17);sala(16,42,2,0);
    b.each(16,52,2,4,i=>{b.m.lvl[i]=0;b.m.mat[i]=MAT.slab;});b.each(38,52,2,4,i=>{b.m.lvl[i]=0;b.m.mat[i]=MAT.slab;});
    sala(25,34,6,8);sala(12,22,32,14);sala(2,22,8,14);sala(46,22,8,14);b.each(10,30,2,4,i=>{b.m.lvl[i]=0;b.m.mat[i]=MAT.slab;});b.each(44,30,2,4,i=>{b.m.lvl[i]=0;b.m.mat[i]=MAT.slab;});
    sala(25,18,6,4);sala(14,2,28,16);
    b.fill(26,2,4,59,"carpet",1);b.fill(20,48,16,2,"carpet").fill(16,26,24,6,"carpet");
    b.fill(3,45,12,13,"wood").fill(41,45,12,13,"wood").fill(3,25,6,10,"wood");
    // saguão
    for(const y of [47,53,58])b.obj("fpilar",21,y).obj("fpilar",34,y);for(const y of [47,55])b.obj("armadura",24,y).obj("armadura",31,y);for(const [x,y] of [[19,45],[36,45],[19,59],[36,59],[24,51],[31,51]])b.obj("candelabro",x,y);
    b.obj("quadro1",22,42).act(22,43,{t:"say",say:["O retrato de uma mulher coroada. O nome foi raspado da moldura."]}).obj("quadro2",33,42).act(33,43,{t:"say",say:["O espelho está rachado. Por um instante, há alguém atrás de você."]}).obj("congelado0",19,51).obj("congelado2",36,51).act(19,51,{t:"say",say:["Um guarda do castelo. Ainda segura a chave de uma porta que não existe."]}).act(36,51,{t:"say",say:["Uma criada. Ela olhava para a escada."]});
    // sala de jantar (oeste)
    b.obj("fmesa",6,50).obj("fmesa",8,50).obj("fmesa",10,50);for(const x of [6,8,10])b.obj("fbanqueta",x,52).obj("fbanqueta",x,48);b.obj("flareira",7,45).obj("candelabro",3,46).obj("candelabro",14,46).obj("festante",11,45).obj("congelado1",12,55).act(8,50,{t:"say",say:["A mesa está posta para um banquete. O vinho congelou dentro das taças."]}).act(12,55,{t:"say",say:["O mordomo. Alguém limpa a neve dos ombros dele."]}).obj("bau",4,57).act(4,57,{t:"chest"});
    // biblioteca (leste)
    for(const x of [41,43,45,47,49,51])b.obj("festante",x,45);for(const y of [49,53])b.obj("festante",42,y).obj("festante",45,y).obj("festante",49,y);b.obj("fmesa",47,57).obj("candelabro",52,57).act(47,57,{t:"say",say:["Um livro aberto na mesma página há muitos anos.","\u201cO gelo não mata. O gelo guarda.\u201d"]}).act(48,57,{t:"say",say:["As anotações na margem são de duas letras diferentes. Uma delas parece de criança."]});b.act(45,45,{t:"say",say:["Livros sobre dragões, ervas e canções de ninar."]});
    // salão de baile
    b.obj("piano",14,26).act(14,26,{t:"say",say:["Uma tecla afunda sozinha. A nota demora a sumir."]}).act(15,26,{t:"say",say:["Uma tecla afunda sozinha. A nota demora a sumir."]});for(const [x,y] of [[13,33],[42,33],[13,25],[42,25]])b.obj("candelabro",x,y);for(const x of [17,22,33,38])b.obj("fpilar",x,25).obj("fpilar",x,34);
    b.obj("congelado0",20,29).obj("congelado1",21,29).obj("congelado2",35,31).obj("congelado0",36,31).act(20,29,{t:"say",say:["Um casal. Pararam no meio da dança."]}).act(21,29,{t:"say",say:["Um casal. Pararam no meio da dança."]}).act(35,31,{t:"say",say:["A música acabou antes que eles percebessem o frio."]});for(const x of [15,20,35,40])b.obj("vitral",x,22);
    // quarto e cripta
    b.obj("fcama",3,27).obj("festante",7,25).obj("quadro1",5,22).obj("boneco",8,33).obj("candelabro",3,34).act(3,27,{t:"say",say:["Uma cama pequena. Os lençóis estão mornos."]}).act(8,33,{t:"say",say:["Um boneco de neve no quarto. Nunca derreteu."]});b.npc("crianca",5,31,["Ela canta para eu dormir.","Você não vai contar para ninguém que me viu, vai?"],{ghost:1});
    for(const [x,y] of [[47,27],[50,27],[52,27],[47,32],[50,32],[52,32]])b.obj("esquife",x,y).act(x,y,{t:"say",say:["Um esquife de gelo. "+["Está vazio.","Alguém dorme lá dentro.","A tampa foi aberta por dentro.","O rosto parece em paz.","O seu reflexo pisca depois de você.","Está vazio, e do seu tamanho."][(x+y)%6]]});b.obj("bau",48,34).act(48,34,{t:"chest"});
    // sala do trono
    b.obj("trono",26,8).act(27,8,{t:"throne"}).act(28,8,{t:"throne"}).act(26,8,{t:"throne"}).act(29,8,{t:"throne"});for(const y of [8,12,16])b.obj("fpilar",18,y).obj("fpilar",37,y);for(const [x,y] of [[23,9],[32,9],[23,14],[32,14]])b.obj("candelabro",x,y);for(const x of [16,20,34,38])b.obj("vitral",x,2);b.obj("ice2",14,8).obj("ice1",39,8).obj("ice1",15,15).obj("ice2",39,16).obj("armadura",21,13).obj("armadura",34,13);
    // névoa fria: onde os Pokémon aparecem
    b.tall("mist",15,30,3,3).tall("mist",40,29,3,3).tall("mist",24,31,4,3).tall("mist",33,28,3,3).tall("mist",50,30,4,3).tall("mist",47,51,6,1).tall("mist",47,55,6,2).tall("mist",5,54,3,3).tall("mist",12,51,3,3).tall("mist",18,13,3,3).tall("mist",37,13,3,3).tall("mist",22,56,3,2).tall("mist",33,56,3,2);
    b.obj("fcapacho",27,59).obj("fcapacho",28,59);b.each(27,61,2,1,i=>{b.m.lvl[i]=0;b.m.mat[i]=MAT.carpet;});b.warp(27,61,2,1,"frostrine",42,22,"down");
    b.m.ghosts=[[27,43,"up",56],[27,24,"up",38],[27,10,"down",19]];
    return b.done();
  };
  if(typeof module!=="undefined")module.exports=DEF;
})(typeof window!=="undefined"?window:globalThis);
