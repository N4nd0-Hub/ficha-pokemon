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
    b.warp(40,99,3,1,"alta-trilhas",53,1,"down").warp(83,76,1,3,"alta-rio",1,49,"right",{slide:"y"}).warp(0,76,1,3,"alta-encostas",112,63,"left",{slide:"y"}).warp(57,0,3,1,"alta-vale",55,118,"up");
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
  /* ===================== Vale dos Ventos ===================== */
  /* ===================== Rio das Pedras ===================== */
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
  casa("alta-casa-g",["alta-encostas",21,82],0,"senhora",["Chá de pétala. Cura gripe, saudade e soluço."]);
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
