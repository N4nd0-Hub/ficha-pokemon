/* Mundo — região de Altamuralha: a cidade em três terraços, cinco áreas e interiores. */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const W=root.hhWorldBuilder||(node?require("./world-builder-v8.js"):null),{Builder}=W;
  const DEF=root.hhWorldDefs=root.hhWorldDefs||{};
  const M=(root.hhWorldGround||require("./world-ground-v8.js")).MAT,say=s=>({t:"sign",say:s}),ROCHEDO=["O Rochedo Eterno, tirado inteiro da montanha. A pedra é morna.","As runas acendem quando alguém luta na areia."];
  const R="altamuralha",PINES=["pine0","pine1","pine2"],TREES=["tree0","tree1"],LOW=["bush0","bush1","rock0"];

  /* ===================== cidade ===================== */
  DEF.altamuralha=()=>{
    const b=Builder("altamuralha",{urb:{casas:["casa0","casa1","casa2","casa3","casa4","casa7","casa8","casa9","casa10","vigia"],baixas:["casa5","casa6"]},name:"Altamuralha",region:R,w:84,h:100,biome:"altam",base:"grass",seed:5,spawn:[41,81],items:6});
    // terraços: 0 mercado (sul), 1 ofícios, 2 Grande Salão; montanha dos lados
    b.level(0,0,84,62,1).level(0,0,84,36,2);
    b.level(8,30,68,6,2,1).level(12,56,60,6,1,1);
    b.level(0,0,84,4,3).level(0,0,7,30,3).level(77,0,7,30,3).level(0,36,5,20,2).level(79,36,5,20,2).level(0,62,4,6,1).level(80,62,4,6,1);
    b.level(56,0,5,6,2);
    b.fill(8,30,68,6,"pave").fill(12,56,60,6,"pave");
    b.stairs(38,36,7).stairs(38,62,7).stairs(16,36,2).stairs(66,36,2).stairs(18,62,3).stairs(63,62,3);
    // avenida e ruas
    b.fill(38,64,7,36,"pave",1).fill(38,38,7,24,"pave",1).fill(37,20,9,16,"slab",1);
    b.fill(0,76,84,3,"pave",1).fill(8,48,68,3,"pave",1).fill(10,31,64,3,"pave",1);
    b.fill(16,38,2,10,"pave",1).fill(66,38,2,10,"pave",1).fill(18,51,3,11,"pave",1).fill(63,51,3,11,"pave",1).fill(18,64,3,12,"pave",1).fill(63,64,3,12,"pave",1);
    // caminho do norte: contorna o Grande Salão
    b.path([[58,32],[58,0]],3,"pave");b.fill(24,18,36,12,"slab").fill(56,0,5,18,"pave",1);
    // praças
    b.blob(41,77,14,6.5,"slab",.1,1);b.blob(41,47,9,5,"slab",.1,1);

    // ---- terraço de cima
    b.house("seb_catedral",34,18,["alta-salao",24,54,"up",1]).sign(38,21,["CATEDRAL DO ROCHEDO","Ginásio de Altamuralha","Líder: Sebastian · Tipo Rock"]);
    for(const x of [32,49])b.obj("bandeira",x,20).obj("bandeira",x,26);
    for(const [x,y] of [[33,24],[48,24],[33,29],[48,29],[24,29],[60,29]])b.obj("lampiao",x,y);
    // jardins da praça
    for(const x of [34,45])b.fill(x-1,24,4,4,"meadow",1).obj("tree3",x,26).obj("banco",x,28);b.obj("vaso",37,22).obj("vaso",45,22).obj("vaso",37,29).obj("vaso",45,29);for(const x of [27,54])b.fill(x-1,25,5,4,"meadow",1).obj("tree3",x,27).obj("vaso",x+3,28);
    b.obj("golem",26,23).sign(29,24,["O ROCHEDO ETERNO","Quem guarda a montanha é guardado por ela."]);
    b.house("casa3",10,24,["alta-casa-a",5,8,"up"],7,"pave");b.house("casa1",17,22,"Está trancada. Do lado de dentro, alguém ronca.",9,"pave");
    b.house("casa4",64,23,["alta-casa-b",5,8,"up"],8,"pave");
    b.scatter(["tree3"],9,8,20,8,{dx:4,dy:3,p:.8}).scatter(["tree3","tree1"],62,8,14,8,{dx:4,dy:3,p:.8});
    b.obj("fonteviva",20,14).act(20,14,{t:"spring"}).act(21,14,{t:"spring"});
    b.obj("banco",24,14).obj("banco",15,14);
    b.obj("muro",7,35).row("cerca",9,6,18);
    // ---- terraço dos ofícios
    b.house("forja",22,45,["alta-forja",5,8,"up"],3,"pave");b.house("casa2",9,45,["alta-casa-c",5,8,"up"],3,"pave");b.house("casa0",28,46,"Um bilhete na porta: \u201cFui à feira. O gato morde.\u201d",2,"pave");
    b.house("casa1",48,45,["alta-casa-d",5,8,"up"],3,"pave");b.house("casa4",54,45,"Ninguém atende.",3,"pave");b.house("casa3",69,45,"Dá para ouvir um piano desafinado lá dentro.",3,"pave");
    b.house("casa0",24,57,"Cheiro de pão quente. A porta está fechada.");b.house("casa2",30,57,"Fechada.");b.house("casa0",47,57,"Fechada.");b.house("casa1",54,57,"Fechada.");
    b.obj("fonte",39,48);
    b.obj("bigorna",28,48).obj("barril",20,45).obj("caixa",21,45);
    for(const x of [36,46])b.obj("lampiao",x,42).obj("lampiao",x,53).obj("bandeira",x,39);
    for(const x of [13,35,47,60,74])b.obj("lampiao",x,52);
    b.scatter(["tree1","tree0"],6,53,6,9,{dx:3,dy:3}).scatter(["tree1","tree0"],72,52,8,9,{dx:3,dy:3});
    b.obj("banco",31,52).obj("vaso",33,52).obj("vaso",30,52).obj("poco",70,51);
    // ---- terraço do mercado
    b.house("centro",26,73,["alta-centro",6,9,"up"],3,"pave");b.house("loja",49,73,["alta-loja",5,8,"up"],3,"pave");b.house("estalagem",55,73,["alta-estalagem",7,10,"up"],3,"pave");
    b.house("casa2",8,73,["alta-casa-e",5,8,"up"],3,"pave");b.house("casa1",14,73,"Fechada.",3,"pave");b.house("casa3",70,73,["alta-casa-f",5,8,"up"],3,"pave");
    b.house("casa0",9,87,"Fechada.",3,"dirt");b.house("casa4",16,88,"Tem luz lá dentro, mas ninguém responde.",2,"dirt");b.house("casa1",24,87,"Fechada.",3,"dirt");
    b.house("casa2",52,87,"Fechada.",3,"dirt");b.house("casa0",59,87,"Fechada.",3,"dirt");b.house("casa1",67,87,"Fechada.",3,"dirt");
    b.path([[9,90],[37,90]],2,"dirt").path([[45,90],[74,90]],2,"dirt");
    b.obj("fonte",39,75);
    b.obj("banca0",30,80).obj("banca1",34,83).obj("banca2",47,80).obj("banca0",50,83).obj("banca1",53,80).obj("banca2",26,83);
    b.obj("carroca",56,84).obj("sacos",33,80).obj("barril",37,83).obj("caixa",46,83).obj("caixa",45,84).obj("feno",58,82).obj("feno",59,83);
    for(const [x,y] of [[36,66],[46,66],[36,72],[46,72],[36,86],[46,86],[24,75],[60,80],[12,80],[72,80]])b.obj("lampiao",x,y);
    b.obj("setas",47,78).act(47,78,{t:"sign",say:["Norte: Catedral do Rochedo e Vale dos Ventos","Leste: Rio das Pedras · Oeste: Encostas Floridas","Sul: Trilhas da Muralha"]});
    // muralha e portão do sul
    b.row("muro",0,94,84,x=>x>=38&&x<=44).obj("portao",38,94);for(const x of [6,20,60,74])b.obj(x%4?"mtorre2":"mtorre",x,95);
    b.scatter(TREES,0,70,7,24,{dx:3,dy:2,p:.9,test:(x,y)=>y<74||y>80}).scatter(TREES,76,70,8,24,{dx:3,dy:2,p:.9,test:(x,y)=>y<74||y>80});
    b.scatter(PINES,0,96,37,4,{dx:2,dy:2,p:.7}).scatter(PINES,46,96,37,4,{dx:2,dy:2,p:.7});
    // montanha em volta
    b.scatter(PINES,0,0,55,4,{dx:2,dy:1,p:.75}).scatter(PINES,62,0,22,4,{dx:2,dy:1,p:.75}).scatter(PINES,0,4,7,26,{dx:2,dy:2,p:.8}).scatter(PINES,77,4,7,26,{dx:2,dy:2,p:.8}).scatter(PINES,0,37,5,20,{dx:2,dy:2,p:.7}).scatter(PINES,79,37,5,20,{dx:2,dy:2,p:.7});
    b.scatter(["tree0","tree4","tree1"],8,80,24,13,{dx:3,dy:3,p:.35}).scatter(["tree0","tree4"],62,80,14,13,{dx:3,dy:3,p:.35}).scatter(["tree0"],10,65,62,4,{dx:3,dy:2,p:.4});
    b.decor(["fl0","fl1","fl2","fl3"],70);b.scatter(LOW,6,38,72,54,{dx:5,dy:4,p:.16});
    // passagens
    b.warp(40,99,3,1,"alta-trilhas",39,1,"down").warp(83,76,1,3,"alta-rio",1,29,"right",{slide:"y"}).warp(0,76,1,3,"alta-encostas",74,29,"left",{slide:"y"}).warp(57,0,3,1,"alta-vale",35,82,"up");
    // gente
    b.npc("guarda",37,92,["Bem-vindo a Altamuralha!","Lá fora tem mato alto. Pokémon selvagem adora mato alto."],{face:"right"}).npc("guarda",45,92,["Da muralha dá para ver Helikon inteira, quando a neblina deixa."],{face:"left"});
    b.npc("cavaleira",52,22,["Esta é a Catedral do Rochedo. A arena do Sebastian fica lá dentro.","Dá para ouvir a plateia daqui, em dia de luta."],{face:"left"});
    b.npc("guarda",60,12,["O caminho do norte passa pelo Vale dos Ventos.","Depois do vale começa a neve. Eu não iria sem um bom motivo."],{face:"left"});
    b.npc("menino",44,81,["Aposto que eu corro mais rápido que você!","Segura o botão de correr para ver."],{walk:4}).npc("moca",35,77,["Você viu a neve no alto do pico? Mesmo no verão ela não derrete."],{walk:3});
    b.npc("senhora",51,79,["Fruta boa é a que amassa um pouquinho no dedo."],{face:"up"}).npc("vendedor",48,78,["Hoje a feira está cheia. Se quiser remédio e Poké Ball, é na loja do telhado azul."]);
    b.npc("ferreiro",27,48,["Aço do quartzo não quebra. Entorta, reclama, mas não quebra."],{face:"right"}).npc("minerador",61,49,["As Cavernas de Quartzo têm duas bocas: uma nas Trilhas, outra lá no rio.","Leve luz. E leve alguém que saiba voltar."],{walk:2});
    b.npc("anciao",23,24,["Quando eu era menino, o Rochedo já era velho."],{face:"right"}).npc("moca",65,33,["Essas árvores cor-de-rosa só florescem aqui em cima."],{walk:3});
    b.npc("senhora",12,78,["Pelo oeste você chega nas Encostas Floridas. Leve um lenço, por causa do pólen."],{walk:2}).npc("menino",68,79,["Meu avô pescou um Pokémon maior que ele no Rio das Pedras. Ele jura!"],{walk:3});
    return b.done();
  };

  /* ===================== Trilhas da Muralha ===================== */
  DEF["alta-trilhas"]=()=>{
    const b=Builder("alta-trilhas",{name:"Trilhas da Muralha",region:R,area:"trilhas",w:80,h:84,biome:"trilha",base:"grass",seed:21,spawn:[40,3],items:9});
    // paredões dos lados e platôs
    b.level(0,0,5,84,2).level(75,0,5,84,2).level(0,0,34,8,2).level(47,0,33,8,2);
    b.hill(16,24,13,10,1).hill(62,22,14,10,1).hill(64,20,8,5,2).hill(18,52,14,9,1).hill(56,59,12,8,1).hill(57,56,7,4.5,2).hill(38,40,9,5,1).level(0,78,33,6,1).level(48,78,32,6,1);
    b.path([[40,0],[40,13],[30,16],[30,30],[42,33],[52,34],[52,44],[40,49],[36,60],[40,68],[40,83]],3,"dirt");
    b.path([[30,24],[8,38],[8,60],[18,66],[36,64]],2,"dirt").path([[52,38],[70,38],[72,46],[72,70],[56,72],[40,70]],2,"dirt");
    b.blob(40,52,5,2.5,"dirt",.4).blob(24,42,6,3,"dirt",.6);
    // escadas para os platôs
    const st=(x,y,k=2,a=2)=>{let q=y;while(q<b.h&&!(b.m.lvl[b.K(x,q-1)]>b.m.lvl[b.K(x,q)]))q++;const d=b.m.lvl[b.K(x,q-1)]-b.m.lvl[b.K(x,q)];b.each(x-1,q-2,a+2,2,i=>b.m.lvl[i]=b.m.lvl[b.K(x,q-1)]);b.each(x-1,q,a+2,2*d+1,i=>b.m.lvl[i]=b.m.lvl[b.K(x,q)]);b.stairs(x,q,a,k,d);return q;};
    st(15,24);st(64,18);st(60,30);st(17,50);st(57,55);st(53,62);st(38,38);
    // boca das Cavernas de Quartzo, no paredão leste
    b.each(66,41,9,12,i=>b.m.lvl[i]=0).level(66,41,9,7,1);b.obj("caverna",70,49);b.warp(71,49,1,1,"alta-quartzo",12,56,"up",{door:1});b.path([[71,50],[71,54]],2,"dirt");
    // mato
    b.tall("tr",22,34,6,3).tall("tr",42,24,7,5).tall("tr",15,22,7,4).tall("tr",58,42,5,3).tall("tr",20,59,7,3).tall("tr",50,62,5,5).tall("tr",15,50,8,4).tall("tr",62,64,7,3).tall("tr",26,72,8,4).tall("tr",58,56,5,3).tall("tr",66,30,5,3).tall("tr",48,17,5,3);
    b.ledge(43,56,5).ledge(20,45,6);
    b.obj("dolmen",56,53,{});b.m.boss=[57,55];b.obj("ninho",64,19).act(64,19,{t:"nest"}).obj("bau",12,20).act(12,20,{t:"chest"});b.obj("fonteviva",12,50).act(12,50,{t:"spring"}).act(13,50,{t:"spring"});
    b.obj("carroca",44,46).obj("barril",46,46).obj("caixa",47,45).obj("setas",43,14).act(43,14,{t:"sign",say:["Norte: Altamuralha","Leste: Cavernas de Quartzo","Sul: Rota do Dragão"]}).sign(43,80,"ROTA DO DRAGÃO · descida para Helikon");
    b.obj("golem",33,54).act(33,54,{t:"sign",say:["Uma estátua gasta. Alguém deixou uma maçã nos pés dela."]});
    b.scatter(PINES,0,0,80,84,{dx:2,dy:2,p:.72,test:(x,y)=>x<7||x>73||y<7||y>78}).scatter(["rock1","rock0","rock2","pine1","tree2","pine0"],6,9,68,68,{dx:4,dy:3,p:.34}).scatter(["rock0","bush0"],6,9,68,68,{dx:3,dy:3,p:.16}).decor(["fl1"],26);
    b.warp(39,0,3,1,"altamuralha",40,97,"up").warp(39,83,3,1,"hel-rota",90,26,"left",{same:1});
    b.npc("minerador",68,52,["Lá dentro o quartzo canta quando você bate nele. Não bata muito forte."],{face:"left"}).npc("cavaleira",35,34,["Treino aqui todo dia. Os Pokémon de Luta gostam de um desafio.","Se o chão tremer, é o chefe da trilha acordando."]).npc("menino",45,66,["Se pular o degrau, não dá para subir de volta. Tem que dar a volta."],{walk:2});
    return b.done();
  };

  /* ===================== Vale dos Ventos ===================== */
  DEF["alta-vale"]=()=>{
    const b=Builder("alta-vale",{name:"Vale dos Ventos",region:R,area:"vale",w:72,h:88,biome:"vale",base:"grass",seed:33,spawn:[36,84],items:9,mood:"wind"});
    b.level(0,0,6,88,2).level(66,0,6,88,2).level(0,82,30,6,1).level(43,82,29,6,1);
    b.level(0,0,72,14,1).level(0,0,29,9,3).level(42,0,30,9,3);
    b.hill(16,40,9,7,1).hill(54,36,11,8,1).hill(54,66,10,7,1).hill(14,66,8,6,1);
    b.blob(36,44,24,14,"meadow",.5).blob(20,26,12,6,"meadow",.6).blob(46,72,12,6,"meadow",.6).blob(18,76,10,5,"meadow",.6);
    b.stairs(34,14,4,2);
    b.path([[36,87],[36,74],[28,66],[28,52],[36,46],[36,30],[36,0]],3,"dirt");b.path([[28,56],[8,56],[8,32],[22,26],[36,24]],2,"dirt").path([[36,48],[62,50],[62,24],[40,20]],2,"dirt");
    // a estrada atravessa os morros: escada onde ela desce o paredão
    b.climb(8,42,2,1).climb(62,41,2,1);
    const cut=(x,y,a=2)=>{let q=y;while(!(b.m.lvl[b.K(x,q-1)]>b.m.lvl[b.K(x,q)]))q++;b.each(x-1,q-2,a+2,2,i=>b.m.lvl[i]=1);b.each(x-1,q,a+2,3,i=>b.m.lvl[i]=0);b.stairs(x,q,a,2);};
    cut(15,40);cut(52,37);cut(53,66);cut(13,66);
    b.obj("moinho",45,44,{}).act(46,44,{t:"say",say:["O moinho range devagar. A farinha daqui vira pão lá no mercado."]}).obj("moinho",18,60).act(19,60,{t:"say",say:["Trancado. As pás fazem um vento danado."]}).obj("moinho",24,33).act(25,33,{t:"say",say:["Alguém pintou um Staraptor na porta."]});
    b.tall("tv",22,46,5,4).tall("tv",44,56,7,4).tall("tv",20,72,6,4).tall("tv",48,28,6,4).tall("tv",14,40,6,4).tall("tv",55,34,7,4).tall("tv",54,65,6,4).tall("tv",28,20,5,2).tall("tv",44,78,5,3).tall("tv",12,28,4,2);
    b.ledge(40,40,6).ledge(20,53,5).ledge(46,62,5);
    b.m.boss=[56,32];b.obj("dolmen",55,31);b.obj("ninho",14,37).act(14,37,{t:"nest"}).obj("bau",56,63).act(56,63,{t:"chest"}).obj("fonteviva",12,63).act(12,63,{t:"spring"}).act(13,63,{t:"spring"});
    b.obj("feno",49,46).obj("feno",50,46).obj("feno",49,47).obj("sacos",22,61).obj("carroca",49,49).row("cerca",40,46,4).row("cerca",15,62,3);
    b.scatter(["tree0","tree1"],0,14,72,70,{dx:3,dy:2,p:.62,test:(x,y)=>x<7||x>63||y>80}).scatter(PINES,0,0,72,14,{dx:2,dy:2,p:.6}).scatter(["tree1","rock1","bush0"],8,18,56,62,{dx:5,dy:4,p:.28}).decor(["fl0","fl1","fl2","fl3"],110);
    b.sign(39,18,["Norte: Passo Gelado","Quem subir, suba agasalhado."]).sign(39,83,"Altamuralha, ao sul");
    b.warp(35,87,3,1,"altamuralha",57,2,"down").warp(35,0,3,1,"frost-encostas",57,128,"up",{need:"frostrine",same:1});
    b.npc("guarda",33,16,["Daqui para cima é Frostrine.","O frio lá não é normal. As pessoas contam coisas."],{face:"right"}).npc("moca",40,42,["Se você ficar bem quieto, dá para ouvir o vento assobiar uma música."],{walk:3}).npc("caseiro",24,62,["Vim de Frostrine faz vinte anos. Não volto nem amarrado.","Tem noite que ainda sonho com aquele castelo."]).npc("menino",32,70,["Minha pipa foi parar lá em cima do moinho!"],{walk:2});
    return b.done();
  };

  /* ===================== Cavernas de Quartzo ===================== */
  DEF["alta-quartzo"]=()=>{
    const b=Builder("alta-quartzo",{name:"Cavernas de Quartzo",region:R,area:"quartzo",w:76,h:66,biome:"quartzo",base:"rocktop",kind:"cave",seed:41,spawn:[12,58],items:8});
    b.level(0,0,76,66,1);
    const room=(cx,cy,rx,ry,mat="cave")=>b.each(Math.floor(cx-rx),Math.floor(cy-ry),Math.ceil(rx*2)+1,Math.ceil(ry*2)+1,(i,x,y)=>{if(Math.pow(Math.abs(x-cx)/rx,2.4)+Math.pow(Math.abs(y-cy)/ry,2.4)<1.02&&x>1&&y>3&&x<74&&y<64){b.m.lvl[i]=0;b.m.mat[i]=W0[mat];}});
    const W0=(root.hhWorldGround||require("./world-ground-v8.js")).MAT;
    const tun=(pts,wd)=>{for(let q=1;q<pts.length;q++){const [x0,y0]=pts[q-1],[x1,y1]=pts[q],s=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2;for(let t=0;t<=s;t++){const x=Math.round(x0+(x1-x0)*t/s),y=Math.round(y0+(y1-y0)*t/s);b.each(x-1,y-1,wd,wd+1,i=>{b.m.lvl[i]=0;if(b.m.mat[i]===W0.rocktop)b.m.mat[i]=W0.cave;});}}};
    room(12,56,8,6);room(14,36,10,8);room(34,48,11,8);room(36,22,14,11);room(60,50,11,9);room(62,20,10,10);room(12,14,8,7);room(38,60,5,3);
    tun([[12,50],[13,42]],4);tun([[22,38],[28,44]],4);tun([[14,30],[12,20]],4);tun([[18,14],[26,18]],4);tun([[34,42],[35,32]],4);tun([[44,50],[52,50]],4);tun([[48,22],[55,20]],4);tun([[62,28],[61,42]],4);
    b.blob(38,22,6,4,"water",.4).blob(58,53,4,2.4,"water",.4).blob(10,38,3.4,2.4,"water",.4);
    b.blob(34,48,6,3,"dirt",.6).blob(14,56,5,3,"dirt",.5).blob(62,20,6,4,"dirt",.6);
    b.fill(31,22,14,2,"bridge",1).path([[12,58],[13,38],[24,40],[34,46],[35,34],[31,24]],1,null).path([[34,48],[60,48],[62,30],[62,18],[46,22]],1,null).path([[14,36],[12,16],[24,17]],1,null);
    b.tall("gv",16,34,4,3).tall("gv",36,50,5,3).tall("gv",28,20,4,4).tall("gv",62,46,5,3).tall("gv",64,22,4,4).tall("gv",10,12,4,3).tall("gv",40,30,5,2);
    b.m.boss=[65,16];b.obj("ninho",9,11).act(9,11,{t:"nest"}).obj("bau",38,60).act(38,60,{t:"chest"}).obj("fonteviva",17,55).act(17,55,{t:"spring"}).act(18,55,{t:"spring"});
    tun([[38,58],[36,54]],3);
    b.scatter(["cryv1","crya1","cryr1"],2,6,72,58,{dx:5,dy:4,p:.34,test:(x,y)=>!b.m.lvl[b.K(x,y)]}).scatter(["cryv0","crya0","cryr0","stal0","stal1","qrock0"],2,6,72,58,{dx:3,dy:3,p:.30,test:(x,y)=>!b.m.lvl[b.K(x,y)]||b.r()<.2}).scatter(["qrock1"],2,6,72,58,{dx:6,dy:5,p:.2,test:(x,y)=>!b.m.lvl[b.K(x,y)]});
    b.obj("qsaida",11,62,{ghost:1}).obj("lampiao",9,60).obj("barril",16,60).obj("caixa",17,60).obj("carroca",30,45);
    b.warp(12,62,2,1,"alta-trilhas",71,50,"down",{same:1});b.each(11,59,4,4,i=>{b.m.lvl[i]=0;b.m.mat[i]=W0.dirt;b.m.solid[i]=0;});
    // saída para o rio, no paredão norte da sala leste
    b.obj("qsaida",60,11,{});b.each(60,12,3,3,i=>{b.m.lvl[i]=0;b.m.mat[i]=W0.cave;b.m.solid[i]=0;});b.warp(61,11,1,1,"alta-rio",49,16,"down",{door:1});
    b.npc("minerador",24,46,["Tá ouvindo? O cristal rosa responde quando você chega perto."],{walk:2}).npc("minerador",59,24,["A saída daqui dá no Rio das Pedras. Pode ir, eu cuido do lampião."]);
    return b.done();
  };

  /* ===================== Rio das Pedras ===================== */
  DEF["alta-rio"]=()=>{
    const b=Builder("alta-rio",{name:"Rio das Pedras",region:R,area:"rio",w:88,h:64,biome:"altam",base:"grass",seed:52,spawn:[3,30],items:9});
    b.level(0,0,88,7,2).level(38,7,24,7,1).level(0,58,88,6,1).level(82,0,6,64,1).level(0,7,4,16,1);
    // rio largo de norte a sul com ilhas
    const river=(pts,w0)=>b.path(pts,w0,"sand",0),wat=(pts,w0)=>b.path(pts,w0,"water",0);
    river([[27,7],[28,20],[22,32],[28,44],[24,57]],11);river([[64,7],[66,18],[72,30],[66,42],[70,57]],9);river([[28,42],[46,46],[66,42]],7);
    wat([[27,7],[28,20],[22,32],[28,44],[24,57]],7);wat([[64,7],[66,18],[72,30],[66,42],[70,57]],5);wat([[28,42],[46,46],[66,42]],4);
    b.path([[0,30],[16,30]],3,"dirt").fill(16,29,14,3,"bridge",1).path([[30,30],[50,30],[50,18]],3,"dirt").path([[50,30],[66,30]],3,"dirt").fill(66,29,13,3,"bridge",1).path([[79,30],[80,30]],2,"dirt");
    b.path([[10,30],[10,50],[18,52]],2,"dirt").path([[42,30],[42,38]],2,"dirt").fill(42,40,3,10,"bridge",1).path([[43,38],[43,54]],2,null).path([[43,50],[48,54]],2,"dirt").path([[50,18],[56,20]],2,"dirt");
    b.each(16,29,14,3,i=>b.m.solid[i]=0);b.fill(23,0,8,7,"water").fill(62,0,5,7,"water").fall(23,7,8,4).fall(62,7,5,4);
    b.obj("caverna",48,15);b.warp(49,15,1,1,"alta-quartzo",61,13,"down",{door:1});b.path([[49,16],[49,20]],2,"dirt");
    b.tall("tg",10,40,5,4).tall("tg",38,24,5,4).tall("tg",58,24,4,4).tall("tg",56,36,6,3).tall("tg",40,54,5,3).tall("tg",56,53,6,3).tall("tg",12,20,5,4).tall("tg",78,40,3,5).tall("tg",78,20,3,5).tall("tg",9,53,4,2);
    b.ledge(34,35,5).ledge(52,49,5);
    b.dive(22,34,"alta-fundo",29,8);
    b.m.boss=[78,50];b.obj("ninho",60,54).act(60,54,{t:"nest"}).obj("bau",8,12).act(8,12,{t:"chest"}).obj("fonteviva",56,18).act(56,18,{t:"spring"}).act(57,18,{t:"spring"});
    b.scatter(["rock1","rock0","rock2"],16,8,66,49,{dx:4,dy:3,p:.42,test:(x,y)=>b.m.mat[b.K(x,y)]===4}).scatter(TREES,0,7,88,57,{dx:3,dy:2,p:.62,test:(x,y)=>x<4||x>80||y>56||y<10}).scatter(["pine0","pine2"],0,0,88,7,{dx:2,dy:2,p:.6}).scatter(["tree0","tree1","bush0","rock0"],4,10,76,46,{dx:4,dy:3,p:.30}).decor(["fl0","fl2"],50);
    b.sign(6,28,["Oeste: Altamuralha","Leste: Pedras do Pescador"]).obj("banco",14,27).obj("barril",38,28);
    b.warp(0,29,1,3,"altamuralha",82,76,"left",{slide:"y"});
    b.npc("menino",15,28,["Shhh! Tá quase mordendo a isca."],{face:"right"}).npc("caseiro",36,29,["Atravessei este rio mil vezes. Mil e uma, se contar amanhã."],{walk:2}).npc("moca",60,31,["O pessoal joga pedra no rio para pedir sorte. Por isso o nome."],{walk:3});
    return b.done();
  };

  /* ===================== Encostas Floridas ===================== */
  DEF["alta-encostas"]=()=>{
    const b=Builder("alta-encostas",{name:"Encostas Floridas",region:R,area:"encostas",w:76,h:66,biome:"encosta",base:"meadow",seed:64,spawn:[73,30],items:9});
    b.level(0,0,76,10,3).level(0,10,76,8,2).level(0,18,46,8,1).level(0,60,76,6,1).level(0,0,5,66,2);
    b.hill(18,44,11,7,1).hill(50,50,10,6,1);
    b.path([[75,30],[56,30],[48,36],[34,34],[22,33],[10,36],[10,54],[30,56],[52,58]],3,"dirt").path([[34,34],[34,22],[20,21],[20,14],[60,14]],2,"dirt").path([[62,30],[62,22],[52,22]],2,"dirt");
    b.stairs(33,26,3,2).stairs(19,18,3,2);b.each(50,18,8,1,i=>0);b.stairs(62,18,2,2);
    const cut=(x,y,a=2)=>{let q=y;while(!(b.m.lvl[b.K(x,q-1)]>b.m.lvl[b.K(x,q)]))q++;b.each(x-1,q-2,a+2,2,i=>b.m.lvl[i]=1);b.each(x-1,q,a+2,3,i=>b.m.lvl[i]=0);b.stairs(x,q,a,2);};cut(17,44);cut(49,50);
    b.blob(40,46,5,3,"water",.4);
    b.tall("tv",60,38,6,4).tall("tv",18,42,7,4).tall("tv",28,46,4,3).tall("tv",12,22,5,2).tall("tv",40,15,7,2).tall("tv",50,49,6,3).tall("tv",28,30,5,2).tall("tv",66,46,5,4).tall("tv",18,57,5,2).tall("tv",64,24,4,2);
    b.ledge(38,40,6).ledge(60,43,5);
    b.m.boss=[64,13];b.obj("ninho",18,40).act(18,40,{t:"nest"}).obj("bau",8,21).act(8,21,{t:"chest"}).obj("fonteviva",51,47).act(51,47,{t:"spring"}).act(52,47,{t:"spring"});
    b.scatter(["tree3"],24,36,40,22,{dx:5,dy:4,p:.45}).scatter(["tree3","tree1"],5,11,60,14,{dx:5,dy:3,p:.35}).scatter(["tree1","tree3","tree0"],0,0,76,66,{dx:3,dy:2,p:.6,test:(x,y)=>x<6||y<9||y>58||(x>70&&(y<26||y>34))}).scatter(["bush2","bush1","rock0"],6,20,64,38,{dx:3,dy:3,p:.22}).decor(["fl0","fl1","fl2","fl3"],320);
    b.obj("banco",42,43).house("casa2",24,54,["alta-casa-g",5,8,"up"],2,"dirt").sign(70,28,["Leste: Altamuralha","Não arranque as flores. Elas lembram."]);
    b.warp(75,29,1,3,"altamuralha",1,76,"right",{slide:"y"});
    b.npc("moca",44,34,["Colho flores para a feira. As cor-de-rosa vendem primeiro."],{walk:3}).npc("senhora",31,56,["Moro aqui longe de propósito. Mas entre, tem chá."]).npc("menino",56,33,["ATCHIM! …Desculpa. É o pólen."],{walk:2});
    return b.done();
  };

  /* ===================== interiores ===================== */
  const inn=(id,name,w,h,o)=>{const b=Builder(id,{name,region:o.region||R,w,h,biome:o.biome||"casa",base:"void",kind:"in",mood:o.mood||"",seed:9,spawn:[o.sx,h-2]});b.level(0,0,w,h,1,2);b.each(1,2,w-2,h-3,i=>{b.m.lvl[i]=0;b.m.mat[i]=0;});b.fill(1,2,w-2,h-3,o.floor||"wood");b.m.fs.fill(2);
    b.m.w=w;const dw=o.dw||1;b.obj(o.mat||"capacho",o.sx,h-2);if(dw>1)b.obj(o.mat||"capacho",o.sx+1,h-2);b.warp(o.sx,h-1,dw,1,o.ret[0],o.ret[1],o.ret[2],"down",{exact:dw===1});b.each(o.sx,h-1,dw,1,i=>{b.m.lvl[i]=0;b.m.mat[i]=b.m.mat[b.K(o.sx,h-2)];b.m.solid[i]=0;});return b;};
  root.hhWorldInn=inn;
  // Centro Pokémon e loja servem para as duas regiões
  root.hhWorldCentro=(id,name,ret,cold,who,say)=>{const b=inn(id,name,16,11,{sx:6,ret,floor:"tile",region:cold?"frostrine":R,biome:"casa"});
    b.obj("cbalcao",4,5).obj("cmaquina",10,4).npc(who,6,4,say,{act:"heal",counter:1});for(const x of [4,5,6,7,8])b.act(x,5,{t:"npc",i:0});for(const x of [10,11,12])b.act(x,4,{t:"npc",i:0});
    b.obj("ctapete",4,9).obj("cplanta",1,3).obj("cplanta",14,3).obj("cvitral",2,2).obj("cposter",9,2).obj("cvitral",12,2).obj("cpc",14,5).act(14,5,{t:"say",say:["O terminal mostra um aviso.","“Seus Pokémon guardados ficam na aba PC da ficha.”"]}).obj("postopory",2,7).act(2,7,{t:"pory"})
      .obj("csofa",11,7).obj("cmesa",11,9).obj("csofaz",1,9).obj("cbebe",14,7).act(14,7,{t:"say",say:["Água fresquinha."]});return b;};
  root.hhWorldLoja=(id,name,ret,cold,who,say)=>{const b=inn(id,name,14,10,{sx:5,ret,floor:cold?"wood":"tile",region:cold?"frostrine":R,biome:cold?"casafria":"casa"});
    b.obj("lbalcao",1,5).npc(who,3,4,say,{act:"shop",counter:1});for(const x of [4,1,2,3])b.act(x,5,{t:"npc",i:0});
    b.obj("lcart",2,2).obj("janela",6,2).obj("lgel",11,3).obj("lgond0",7,3).obj("lgond1",7,6).obj("lgond2",10,6).obj("lcesta",7,8).obj("lcesta",12,8).obj("planta",1,8).obj("caixa",10,8);return b;};
  DEF["alta-centro"]=()=>root.hhWorldCentro("alta-centro","Centro Pokémon",["altamuralha",29,74],0,"enfermeira",["Oi! Deixa que eu cuido dos seus Pokémon."]).npc("menino",9,8,["Meu Pokémon já está bem. Eu é que estou com fome."],{walk:2}).done();
  DEF["alta-loja"]=()=>root.hhWorldLoja("alta-loja","Loja de Altamuralha",["altamuralha",52,74],0,"vendedor",["Bem-vindo! O que vai levar?"]).npc("senhora",8,7,["Este preço está certo? No meu tempo…"]).done();
  DEF["alta-forja"]=()=>{const b=inn("alta-forja","Forja",12,10,{sx:5,ret:["altamuralha",25,46],floor:"cave"});b.obj("lareira",2,3).obj("bigorna",6,5).obj("armas",8,3).obj("barril",10,5).obj("caixa",1,8).obj("caixa",2,8).obj("sacos",10,8).npc("ferreiro",5,5,["Cuidado com a faísca.","Meu pai forjou o portão do sul. Nunca emperrou."],{face:"right"});return b.done();};
  DEF["alta-estalagem"]=()=>{const b=inn("alta-estalagem","Estalagem do Rochedo",18,12,{sx:7,ret:["altamuralha",58,74],floor:"wood"});b.fill(6,5,4,5,"carpet").obj("balcao3",1,5).npc("moca",2,4,["Um quarto? Hoje a cama é por conta da casa.","Descansar bem faz diferença lá fora."],{act:"heal",counter:1}).act(1,5,{t:"npc",i:0}).act(2,5,{t:"npc",i:0}).act(3,5,{t:"npc",i:0});
    b.obj("lareira",8,3).obj("mesa",12,7).obj("banqueta",11,7).obj("banqueta",14,7).obj("mesa",12,10).obj("banqueta",14,10).obj("cama",13,4).obj("cama1",15,4).obj("estante",5,3).obj("planta",16,10).obj("planta",1,10).obj("quadro0",12,2).obj("janela",15,2).npc("caseiro",11,9,["Vi luz no castelo de Frostrine uma noite dessas. E ninguém mora lá.","…Pelo menos ninguém vivo."],{face:"right"});return b.done();};
  const casa=(id,ret,v,who,say,ex)=>DEF[id]=()=>{const b=inn(id,"Casa",11,10,{sx:5,ret,floor:"wood"});b.fill(3,5,5,3,"carpet");
    if(v%3===0)b.obj("lareira",1,3).obj("mesa",4,6).obj("banqueta",3,6).obj("banqueta",6,6).obj("cama",8,4).obj("cama1",9,4).obj("planta",1,8);
    if(v%3===1)b.obj("estante",1,3).obj("estante",3,3).obj("cama1",9,4).obj("mesa",4,6).obj("banqueta",6,6).obj("vaso",9,8).obj("barril",1,8);
    if(v%3===2)b.obj("cama",1,4).obj("cama",2,4).obj("lareira",6,3).obj("mesa",4,7).obj("banqueta",3,7).obj("estante",8,7).obj("sacos",1,8);
    b.obj("janela",5,2).obj("quadro0",v%2?8:4,2).npc(who,v%3===2?7:7,v%3===2?5:7,say,ex||{});return b.done();};
  casa("alta-casa-a",["altamuralha",10,25],0,"anciao",["Fui guarda do Salão por quarenta anos.","A muralha não é para segurar quem vem de fora. É para lembrar quem está dentro."]);
  casa("alta-casa-b",["altamuralha",67,24],1,"moca",["Coleciono histórias de Dragons Peak. A do dragão que dormia na montanha é a minha preferida."]);
  casa("alta-casa-c",["altamuralha",10,46],2,"minerador",["Tenho poeira de quartzo até na sopa."]);
  casa("alta-casa-d",["altamuralha",50,46],0,"senhora",["Entrou sem bater? Bom, já que está aqui, sente."]);
  casa("alta-casa-e",["altamuralha",9,74],1,"menino",["Um dia eu vou subir até o pico mais alto!"],{walk:2});
  casa("alta-casa-f",["altamuralha",70,74],2,"cavaleira",["Folga hoje. Se perguntarem, você não me viu."]);
  casa("alta-casa-g",["alta-encostas",25,55],0,"senhora",["Chá de pétala. Cura gripe, saudade e soluço."]);
  /* Catedral-arena: chão, paredes e arquibancada são uma imagem (scripts/build-catedral.py). As ovais daqui são as mesmas de lá.
     Plateia, líder e regras: ginasio-v8.js */
  DEF["alta-salao"]=()=>{const w=49,h=57,b=Builder("alta-salao",{name:"Catedral do Rochedo",region:R,w,h,biome:"salao",base:"slab",kind:"in",seed:341,spawn:[24,54]}),m=b.m;m.catedral=1;
    const dentro=(x,y,cy,rx,ry)=>((x-588)/rx)**2+((y-cy)/ry)**2<1;
    b.each(0,0,w,h,(i,tx,ty)=>{const x=tx*24+12,y=ty*24+12,ban=(dentro(x,y,636,496,368)||dentro(x,y,586,496,368))&&!dentro(x,y,640,292,194);if(ty<9||tx<1||tx>47||ty>55&&(tx<23||tx>25)||ban&&!(Math.abs(x-588)<40&&y>800)&&!(Math.abs(x-588)<97&&y<500))m.solid[i]=1;else if(dentro(x,y,640,292,194))m.mat[i]=M.sand;});
    b.each(23,17,3,40,i=>{b.keep[i]=1;});b.obj("seb_altar",21,11).act(23,11,say(ROCHEDO)).act(24,11,say(ROCHEDO)).act(25,11,say(ROCHEDO));
    for(const [x,y] of [[20,17],[28,17]])b.obj("seb_brasa",x,y);b.obj("seb_rocha2",15,22).obj("seb_rocha0",33,23).obj("seb_rocha1",32,24).obj("seb_rocha0",14,29).obj("seb_rocha2",32,31).obj("seb_rocha1",17,31).obj("seb_rocha1",35,28);
    for(const y of [49,55])for(const x of [16,30])b.obj("seb_coluna",x,y);for(const [x,y] of [[2,14],[44,14],[2,38],[44,38]])b.obj("seb_coluna",x,y);
    for(const y of [45,47,51,53])b.obj("seb_banco",11,y).obj("seb_banco",34,y).obj("seb_banco",6,y).obj("seb_banco",39,y);
    for(const y of [44,51])b.obj("seb_brasa",21,y).obj("seb_brasa",27,y);b.obj("seb_estand",21,48).obj("seb_estand",27,48);for(const [x,y] of [[2,46],[46,46],[2,52],[46,52]])b.obj("seb_brasa",x,y);
    b.obj("bau",45,54).act(45,54,{t:"chest"}).obj("armas",2,55);
    b.npc("moca",24,19,["…"],{skin:"sebastian",gin:"sebastian"}).npc("enfermeira",21,54,["Trouxe curativo, chá e uma pilha de Hyper Potion. A arena daqui não perdoa."],{act:"heal",face:"right"}).npc("anciao",28,42,["A montanha escolheu este lugar antes de nós.","Rocha e gente são parecidas: o que parece parado também está mudando."],{face:"left"}).npc("cavaleira",20,42,["Aqui a areia é a mesma desde a primeira luta. Só trocam os vitrais, quando alguém exagera."],{face:"right"}).npc("moca",36,50,["Vim só olhar o teto e acabei comprando ingresso para a temporada inteira."],{face:"down"});
    b.sign(27,54,["GINÁSIO DE ALTAMURALHA","Líder: Sebastian · Tipo Rock","Primeiro desafio: Pokémon até o Lv. 32.","Depois dele, o Implacável."]);b.warp(23,56,3,1,"altamuralha",40,19,"down",{same:1});return b.done();};
  if(typeof module!=="undefined")module.exports=DEF;
})(typeof window!=="undefined"?window:globalThis);
