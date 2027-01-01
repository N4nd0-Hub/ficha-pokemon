/* Mundo — todas as rotas, desenhadas com world-rotas-v8.js (clareiras, trilhas curvas, desníveis e luz).
   As cidades e os interiores continuam nos arquivos de cada região. */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const {Rota}=root.hhWorldRota||require("./world-rotas-v8.js"),M=(root.hhWorldGround||require("./world-ground-v8.js")).MAT;
  if(node&&!root.hhWorldDefs?.["neo-porto"])require("./world-maps-typhon.js");if(node)require("./world-atlas-k.js");
  const DEF=root.hhWorldDefs,say=s=>({t:"say",say:[].concat(s)}),MUSH=["mush0","mush1","mush2","mush3"];
  const solta=(b,n,x,y)=>b.m.objs.push({n,x,y,ghost:1,flat:1});

  /* ============================================================ Sylphora */
  DEF["syl-bosque"]=()=>Rota("syl-bosque",{name:"Bosque das Fadas",region:"sylphora",area:"bosque",estilo:"mata",w:112,h:104,seed:241,spawn:[109,52],items:14,terraco:[29],
    nos:{E:[101,52,5,4],C:[80,50,10,7],circulo:[54,42,10,7],lago:[56,72,13,9],norte:[86,19,10,6],alto:[46,15,11,7],oeste:[20,40,10,7],sul:[20,70,10,8],raiz:[40,90,11,6],leste:[92,82,11,8]},
    vias:[[[111,52],"E",{w:3}],["E","C",{w:3}],["C","circulo",{c:[[68,53]]}],["C","norte",{c:[[90,38],[88,28]]}],["norte","alto",{c:[[66,13]]}],["alto","circulo",{c:[[44,24],[46,33]]}],["circulo","oeste",{c:[[37,48]]}],["oeste","sul",{c:[[12,55]]}],["sul","raiz",{c:[[22,84]]}],["raiz","lago",{c:[[54,90],[60,84]]}],["lago","C",{c:[[72,68],[82,60]]}],["lago","leste",{c:[[74,78]]}],["leste","E",{c:[[104,70]]}]],
    lagos:[[55,71,6,4]],luz:[[54,42,12,.35],[80,50,11,.25],[46,15,10,.25]]},
  (b,N)=>{for(const [x,y] of [[52,70],[57,73],[55,68],[59,70]])solta(b,"ninfeia",x,y);
    for(let i=0;i<11;i++){const a=i/11*6.283,x=Math.round(54+Math.cos(a)*6),y=Math.round(42+Math.sin(a)*4);if(!b.keep[b.K(x,y)])b.obj(MUSH[i%4],x,y);}b.act(54,40,say(["Os cogumelos estão em círculo perfeito. Ninguém plantou."]));
    b.chefe(44,12).acha("nest",92,16).acha("chest",97,86).acha("spring",16,74).acha("chest",36,93);
    b.luzes("lampP",[[97,49],[74,46],[62,38],[84,24],[26,36],[16,64],[48,86],[86,78]]);b.fala("tocom",84,54,"Um toco antigo. Alguém contou os anéis e desistiu no duzentos.");
    b.warp(111,51,1,3,"sylphora",1,53,"right",{slide:"y"});b.gente("menino",72,48,["Eu perdi uma meia aqui. Só uma!"],{walk:2}).gente("moca",47,46,["Se você sentar no círculo e contar até sete, ouve risadinhas."]);});

  DEF["syl-clareira"]=()=>Rota("syl-clareira",{name:"Clareira dos Cogumelos",region:"sylphora",area:"clareira",estilo:"mata",mood:"spore",w:106,h:102,seed:251,spawn:[103,50],items:14,terraco:[26],
    ajuste:{gig:[[["mushG0","mushG1","mushG2","mushG3","anc1"],2.6,11,6,.62]],arb:[[["moi1","moi2","sam0","moi0"],1.4,6,3,.7],[["mush0","mush1","mush2","mush3","sam1","pedm0"],.3,5,2,.42]]},
    nos:{E:[95,50,5,4],casa:[78,34,9,6],grande:[52,52,16,11],norte:[54,15,12,6],nicho:[18,18,9,6],oeste:[16,50,9,8],sul:[40,86,12,7],leste:[84,78,11,8]},
    vias:[[[105,50],"E",{w:3}],["E","casa",{c:[[90,40]]}],["E","grande",{w:3,c:[[76,54]]}],["casa","norte",{c:[[76,22],[68,14]]}],["norte","nicho",{c:[[36,12]]}],["nicho","oeste",{c:[[18,32]]}],["oeste","grande",{c:[[32,55]]}],["grande","sul",{c:[[46,70]]}],["sul","leste",{c:[[62,90]]}],["leste","E",{c:[[98,64]]}]],
    luz:[[52,52,17,.45]]},
  b=>{b.chefe(52,54).acha("nest",16,15).acha("chest",42,90).acha("spring",10,54).acha("chest",90,82);b.obj("mushG0",40,45).obj("mushG1",62,46).obj("mushG2",42,60).obj("mushG3",61,59);
    b.house("cogu1",77,32,["syl-casa-e",5,8,"up"],2);b.luzes("lampP",[[92,47],[82,36],[46,15],[14,46],[78,76]]);
    b.warp(105,49,1,3,"sylphora",1,79,"right",{slide:"y"});b.gente("senhora",62,55,["Os azuis brilham à noite. Os vermelhos, melhor não lamber."]).gente("menino",38,50,["Contei duzentos e doze cogumelos. Aí um andou e eu perdi a conta."],{walk:2});});

  DEF["syl-riacho"]=()=>Rota("syl-riacho",{name:"Riacho Sombreado",region:"sylphora",area:"riacho",estilo:"mata",biome:"matanoite",mood:"dark",w:110,h:104,seed:271,spawn:[2,50],items:14,terraco:[24],
    ajuste:{gig:[[["anc1","anc1","anc0"],3.2,11,8,.66]],arv:[[["mat1","mat2","mat1","sec0"],2.6,13,3,.82]],arb:[[["moi1","moi2","sam0","mushG2"],1.2,6,2,.78],[["pedm1","pedm0","tocom","trom0","mush2"],.4,4,4,.5]],luz:[1.05,.10,.15,.4]},
    nos:{O:[10,50,6,4],cruz:[30,48,10,7],nasc:[58,13,11,6],ponte:[56,44,7,5],leste:[86,38,11,8],alto:[92,13,10,6],norte:[22,14,10,6],sul:[26,82,12,8],poco:[62,84,10,8],fim:[92,78,10,8]},
    vias:[[[0,50],"O",{w:3}],["O","cruz",{w:3}],["cruz","ponte"],["ponte","leste",{c:[[70,46]]}],["leste","alto",{c:[[92,26]]}],["cruz","norte",{c:[[26,32]]}],["norte","nasc",{c:[[38,10]]}],["nasc","alto",{c:[[76,12]]}],["cruz","sul",{c:[[20,64]]}],["sul","poco",{c:[[44,86]]}],["poco","fim",{c:[[78,86]]}],["fim","leste",{c:[[96,58]]}]],
    rios:[{p:[[62,0],[60,12],[52,26],[58,42],[50,58],[56,72],[68,84],[66,103]],w:6,margem:2}]},
  b=>{for(const [x,y] of [[60,16],[54,30],[57,36],[52,54],[53,64],[64,80],[68,90],[66,98]])solta(b,"ninfeia",x,y);b.dive(50,57,"syl-fundo",...FUNDO.syl);
    b.chefe(96,10).acha("nest",96,82).acha("chest",18,11).acha("spring",36,44).acha("chest",22,87);b.luzes("lampP",[[8,47],[26,44],[49,41],[66,41],[88,32],[22,76],[84,82]]);
    b.warp(0,49,1,3,"sylphora",82,53,"left",{slide:"y"});b.gente("encapuzado",34,52,["Aqui escurece mais cedo. O sol tem preguiça de descer até o chão."]).gente("crianca",90,72,["Quer brincar? Eu não canso nunca."],{ghost:1,night:1});});

  /* ============================================================ Altamuralha */
  DEF["alta-trilhas"]=()=>Rota("alta-trilhas",{name:"Trilhas da Muralha",region:"altamuralha",area:"trilhas",estilo:"serra",mood:"bruma",w:108,h:116,seed:21,spawn:[54,2],items:15,terraco:[30,62],
    nos:{N:[54,11,8,5],mirante:[24,18,11,6],ruina:[86,19,10,6],patio:[54,46,13,8],oeste:[18,50,10,7],mina:[88,48,10,7],baixo:[56,80,14,8],arena:[22,84,12,8],leste:[90,86,10,8],S:[54,106,8,5]},
    vias:[[[54,0],"N",{w:3}],["N","mirante",{c:[[38,12]]}],["N","ruina",{c:[[70,12]]}],["N","patio",{w:4,c:[[56,28]]}],["mirante","oeste",{c:[[18,34]]}],["ruina","mina",{c:[[90,34]]}],["oeste","patio",{c:[[36,50]]}],["patio","mina",{c:[[72,48]]}],["patio","baixo",{w:4,c:[[52,62]]}],["oeste","arena",{c:[[16,68]]}],["mina","leste",{c:[[92,66]]}],["arena","baixo",{c:[[40,84]]}],["baixo","leste",{c:[[74,82]]}],["baixo","S",{w:3,c:[[54,94]]}],[[54,115],"S",{w:3}]],
    bocas:{mina:[94,42]}},
  b=>{b.chefe(20,81,"dolmen").acha("nest",90,15).acha("chest",18,15).acha("spring",14,53).acha("chest",95,90).boca("mina",["alta-quartzo",...CAV.quartzo]);b.path([[94,43],[90,47]],2,null);
    b.fala("golem",46,42,"Uma estátua gasta. Alguém deixou uma maçã nos pés dela.");b.bota("carroca",62,50);b.bota("barril",66,50);b.bota("caixa",68,49);
    b.placa(59,12,["Norte: Altamuralha","Leste: Cavernas de Quartzo","Sul: Rota do Dragão"],"setas").placa(59,105,"ROTA DO DRAGÃO · descida para Helikon");b.luzes("lampiao",[[49,9],[48,40],[62,41],[84,46],[50,76],[49,103]]);
    b.warp(53,0,3,1,"altamuralha",40,97,"up").warp(53,115,3,1,"hel-rota",...ROTA.leste,"left",{same:1});
    b.gente("minerador",86,50,["Lá dentro o quartzo canta quando você bate nele. Não bata muito forte."],{face:"left"}).gente("cavaleira",50,49,["Treino aqui todo dia. Os Pokémon de Luta gostam de um desafio.","Se o chão tremer, é o chefe da trilha acordando."]).gente("menino",60,84,["Conto os degraus toda vez. Nunca dá o mesmo número."],{walk:2});});

  DEF["alta-vale"]=()=>Rota("alta-vale",{name:"Vale dos Ventos",region:"altamuralha",area:"vale",estilo:"serraviva",mood:"wind",w:112,h:120,seed:33,spawn:[56,117],items:15,terraco:[26,58],
    nos:{S:[56,109,9,5],campo:[58,86,17,10],moinho:[24,90,12,8],leste:[92,92,11,8],meio:[54,44,15,8],mo2:[20,48,10,7],arena:[92,46,12,8],passo:[56,14,10,6],alto:[22,15,10,6],ninho:[90,15,10,6]},
    vias:[[[56,119],"S",{w:3}],["S","campo",{w:3}],["campo","moinho",{c:[[40,90]]}],["campo","leste",{c:[[78,88]]}],["campo","meio",{w:4,c:[[58,66],[56,56]]}],["moinho","mo2",{c:[[16,70]]}],["leste","arena",{c:[[96,70]]}],["mo2","meio",{c:[[38,46]]}],["meio","arena",{c:[[74,48]]}],["meio","passo",{w:4,c:[[54,28]]}],["passo","alto",{c:[[38,12]]}],["passo","ninho",{c:[[74,12]]}],[[56,0],"passo",{w:3}]]},
  b=>{const pa=["O moinho range devagar. A farinha daqui vira pão lá no mercado.","Trancado. As pás fazem um vento danado.","Alguém pintou um Staraptor na porta."];[[24,84],[20,44],[70,80]].forEach(([x,y],i)=>b.fala("moinho",x,y,pa[i]));
    b.chefe(94,44,"dolmen").acha("nest",94,12).acha("chest",18,12).acha("spring",96,96).acha("chest",28,95);for(const [n,x,y] of [["feno",62,90],["feno",65,90],["sacos",29,87],["carroca",50,82],["banco",60,40]])b.bota(n,x,y);
    b.placa(61,15,["Norte: Passo Gelado","Quem subir, suba agasalhado."]).placa(61,109,"Altamuralha, ao sul");
    b.warp(55,119,3,1,"altamuralha",57,2,"down").warp(55,0,3,1,"frost-encostas",57,128,"up",{need:"frostrine",same:1});
    b.gente("guarda",52,13,["Daqui para cima é Frostrine.","O frio lá não é normal. As pessoas contam coisas."],{face:"right"}).gente("moca",50,46,["Se você ficar bem quieto, dá para ouvir o vento assobiar uma música."],{walk:3}).gente("caseiro",28,92,["Vim de Frostrine faz vinte anos. Não volto nem amarrado.","Tem noite que ainda sonho com aquele castelo."]).gente("menino",52,90,["Minha pipa foi parar lá em cima do moinho!"],{walk:2});});

  DEF["alta-rio"]=()=>Rota("alta-rio",{name:"Rio das Pedras",region:"altamuralha",area:"rio",estilo:"serraviva",w:120,h:102,seed:52,spawn:[2,50],items:15,terraco:[28],
    nos:{O:[10,50,6,4],prado:[26,48,12,8],cima:[22,15,11,6],ilha:[60,50,10,7],mina:[62,16,10,6],leste:[94,48,12,8],alto:[100,15,10,6],sul:[26,82,12,8],meioS:[62,84,11,7],arena:[100,82,11,8]},
    vias:[[[0,50],"O",{w:3}],["O","prado",{w:3}],["prado","cima",{c:[[22,30]]}],["prado","ilha",{w:3}],["ilha","mina",{c:[[62,32]]}],["ilha","leste",{w:3}],["leste","alto",{c:[[98,30]]}],["prado","sul",{c:[[22,66]]}],["sul","meioS",{c:[[44,86]]}],["meioS","arena",{c:[[82,86]]}],["arena","leste",{c:[[104,64]]}],["ilha","meioS",{c:[[60,68]]}]],
    rios:[{p:[[42,0],[42,14],[46,28],[40,46],[46,62],[42,78],[46,101]],w:8,margem:2},{p:[[82,0],[80,14],[78,28],[82,46],[76,62],[82,78],[78,101]],w:6,margem:2}],bocas:{mina:[62,11]}},
  b=>{b.dive(40,55,"alta-fundo",...FUNDO.alta);b.boca("mina",["alta-quartzo",...CAV.quartzoN]);b.path([[62,12],[62,16]],2,null);
    b.chefe(103,80).acha("nest",66,87).acha("chest",17,12).acha("spring",98,52).acha("chest",105,12);
    b.placa(14,47,["Oeste: Altamuralha","Leste: Pedras do Pescador"]);b.bota("banco",33,45);b.bota("barril",54,46);b.luzes("lampiao",[[20,45],[56,47],[90,45]]);
    b.warp(0,49,1,3,"altamuralha",82,76,"left",{slide:"y"});
    b.gente("menino",35,50,["Shhh! Tá quase mordendo a isca."],{face:"right"}).gente("caseiro",62,54,["Atravessei este rio mil vezes. Mil e uma, se contar amanhã."],{walk:2}).gente("moca",92,52,["O pessoal joga pedra no rio para pedir sorte. Por isso o nome."],{walk:3});});

  DEF["alta-encostas"]=()=>Rota("alta-encostas",{name:"Encostas Floridas",region:"altamuralha",area:"encostas",estilo:"serraviva",w:114,h:104,seed:64,spawn:[111,64],items:15,terraco:[24,48],
    ajuste:{gig:[[["cer0","pils2","cer1","cer0","pils0"],2.2,11,6,.62]],arv:[[["cer0","mat0","cer1","mat3"],2.2,12,4,.55]],arb:[[["moia","moi5","moi0","moi3"],1,6,3,.55]],chao:[[["tuf0","tuf2"],.06],[["flz0","flz1","flz2","flz3","flz4"],.22]],base:"meadow"},
    nos:{E:[103,64,6,4],jardim:[78,66,14,9],lago:[48,70,13,9],casa:[22,84,11,7],oeste:[18,60,9,6],sulE:[86,90,11,6],meio:[56,36,14,7],banco:[20,36,11,7],leste:[94,36,10,6],topo:[78,12,12,6],alto:[28,12,11,6]},
    vias:[[[113,64],"E",{w:3}],["E","jardim",{w:3}],["jardim","lago"],["lago","casa",{c:[[36,82]]}],["lago","oeste",{c:[[32,62]]}],["casa","oeste",{c:[[12,72]]}],["jardim","sulE",{c:[[84,80]]}],["sulE","lago",{c:[[64,88]]}],["jardim","meio",{c:[[70,52],[62,46]]}],["oeste","banco",{c:[[18,48]]}],["banco","meio",{c:[[38,40]]}],["meio","leste",{c:[[76,38]]}],["leste","topo",{c:[[92,24],[88,16]]}],["banco","alto",{c:[[22,24]]}],["alto","topo",{c:[[52,8]]}]],
    lagos:[[49,69,6,4]]},
  b=>{b.chefe(80,10).acha("nest",16,33).acha("chest",24,9).acha("spring",98,34).acha("chest",90,93);b.bota("banco",56,72);b.bota("banco",52,38);b.house("casa2",20,81,["alta-casa-g",5,8,"up"],2,"dirt");
    b.placa(100,61,["Leste: Altamuralha","Não arranque as flores. Elas lembram."]);b.warp(113,63,1,3,"altamuralha",1,76,"right",{slide:"y"});
    b.gente("moca",74,70,["Colho flores para a feira. As cor-de-rosa vendem primeiro."],{walk:3}).gente("senhora",28,87,["Moro aqui longe de propósito. Mas entre, tem chá."]).gente("menino",84,62,["ATCHIM! …Desculpa. É o pólen."],{walk:2});});

  DEF["alta-quartzo"]=()=>Rota("alta-quartzo",{name:"Cavernas de Quartzo",region:"altamuralha",area:"quartzo",estilo:"caverna",w:110,h:104,seed:41,spawn:[20,97],items:13,matos:13,bocas:{rio:[88,13]},
    nos:{ent:[20,88,10,8],poco:[18,62,12,9],salao:[52,70,15,10],grande:[52,34,17,13],norte:[18,26,11,10],leste:[90,72,13,11],topo:[88,28,13,13],baixo:[56,94,8,5],fundo:[18,46,6,4]},
    vias:[[[20,103],"ent",{w:3}],["ent","poco"],["poco","salao",{c:[[34,68]]}],["poco","fundo"],["fundo","norte"],["norte","grande",{c:[[34,26]]}],["salao","grande",{c:[[50,52]]}],["salao","leste",{c:[[72,72]]}],["grande","topo",{c:[[72,32]]}],["topo","leste",{c:[[92,50]]}],["ent","baixo",{c:[[38,94]]}],["baixo","salao",{c:[[54,82]]}]],
    lagos:[[57,36,6,4],[94,76,5,3],[13,65,4,3]]},
  b=>{b.saida(20,103,["alta-trilhas",94,43]).boca("rio",["alta-rio",62,12,"down"],"qsaida");b.chefe(92,22).acha("nest",13,21).acha("chest",58,95).acha("spring",25,90).acha("chest",99,68);b.bota("lampiao",16,92);b.bota("barril",26,93);b.bota("caixa",28,93);b.bota("carroca",46,68);b.luzes("lampiao",[[46,62],[84,66],[44,40],[84,34],[22,58]]);
    b.gente("minerador",40,72,["Tá ouvindo? O cristal rosa responde quando você chega perto."],{walk:2}).gente("minerador",84,24,["A saída daqui dá no Rio das Pedras. Pode ir, eu cuido do lampião."]);});

  DEF["syl-copa"]=()=>Rota("syl-copa",{name:"Copa Antiga",region:"sylphora",area:"copa",estilo:"copa",w:108,h:106,seed:261,spawn:[54,101],items:13,
    nos:{S:[54,94,12,7],so:[24,80,12,8],se:[86,80,12,8],C:[54,62,15,10],O:[16,50,9,8],L:[94,50,9,8],no:[28,28,12,8],ne:[82,28,12,8],alto:[54,12,15,7],ninho:[54,38,8,5]},
    vias:[[[54,105],"S",{w:3}],["S","so",{c:[[38,92]]}],["S","se",{c:[[70,92]]}],["S","C"],["so","C",{c:[[38,70]]}],["se","C",{c:[[72,70]]}],["so","O",{c:[[16,66]]}],["se","L",{c:[[94,66]]}],["O","no",{c:[[18,38]]}],["L","ne",{c:[[92,38]]}],["C","ninho"],["no","ninho",{c:[[42,34]]}],["ne","ninho",{c:[[68,34]]}],["no","alto",{c:[[38,16]]}],["ne","alto",{c:[[70,16]]}]]},
  b=>{b.warp(53,105,3,1,"sylphora",52,8,"down",{same:1});b.chefe(54,9).acha("nest",12,47).acha("chest",98,48).acha("spring",62,58).acha("chest",52,36);b.luzes("lampP",[[48,90],[60,90],[20,76],[90,76],[44,58],[64,66],[24,24],[86,24],[46,10],[62,10]]);
    b.gente("anciao",50,96,["Você está em cima da Árvore. Pise leve."]).gente("moca",60,64,["Daqui dá para ver o mar de Nerona. Lá, aquele risquinho azul."],{walk:2});});

  /* ============================================================ estrada de Helikon e litoral de Nerona */
  DEF["hel-rota"]=()=>Rota("hel-rota",{name:"Rota do Dragão",region:"nerona",area:"rota",estilo:"serraviva",w:124,h:104,seed:215,spawn:[2,54],items:15,terraco:[30],
    nos:{O:[11,54,7,4],campo:[30,58,12,8],ovo:[62,20,15,9],cruz:[56,50,13,8],leste:[92,46,11,7],L:[113,46,6,4],lagoa:[24,26,12,8],vinha:[30,86,12,7],S:[62,94,9,5],arena:[96,80,13,9],mir:[102,17,11,7]},
    vias:[[[0,54],"O",{w:3}],["O","campo",{w:3}],["campo","cruz",{w:4,c:[[42,52]]}],["cruz","leste",{w:4,c:[[74,52]]}],["leste","L",{w:3}],["L",[123,46],{w:3}],["cruz","ovo",{w:3,c:[[58,36]]}],["ovo",[48,0],{w:3,c:[[50,10]]}],["cruz","S",{w:3,c:[[60,70]]}],["S",[62,103],{w:3}],["campo","lagoa",{c:[[26,42]]}],["lagoa","ovo",{c:[[42,20]]}],["campo","vinha",{c:[[26,74]]}],["vinha","S",{c:[[46,92]]}],["S","arena",{c:[[80,92]]}],["arena","leste",{c:[[98,62]]}],["leste","mir",{c:[[96,30]]}],["ovo","mir",{c:[[82,18]]}]],
    lagos:[[25,26,6,4]],luz:[[62,20,16,.25]]},
  b=>{const [x,y]=b.em(61,19,{fw:4,fd:3});b.obj("ovo",x,y);b.act(x,y,say(["Você encosta a mão na casca. Está quente."])).act(x+1,y,{t:"sign",say:["O OVO DO DRAGÃO","Está aqui desde sempre. Às vezes, bem de leve, ele balança."]}).act(x+2,y,{t:"sign",say:["O OVO DO DRAGÃO"]}).act(x+3,y,say(["Você encosta a mão na casca. Está quente."]));
    b.luzes("lampiao",[[56,23],[70,23],[50,47],[62,54],[88,43]]);b.bota("banco",54,26);b.fala("moinho",78,26,"O moleiro deixou um recado: \u201cVolto quando o vento voltar.\u201d");b.acha("chest",106,84).acha("nest",106,14).acha("spring",18,22).acha("chest",22,90);
    b.placa(61,46,["Norte: Sylphora","Sul: Nerona","Leste: Altamuralha · Oeste: Cidade de Helikon"],"setas");
    b.warp(0,53,1,3,"helikon",74,40,"left",{slide:"y"}).warp(47,0,3,1,"sylphora",42,85,"up").warp(61,103,3,1,"nerona",36,1,"down").warp(123,45,1,3,"alta-trilhas",54,113,"up",{same:1});
    b.gente("caseiro",66,52,["Já vi três treinadores passarem correndo hoje. Nenhum olhou a paisagem."],{walk:2}).gente("moca",60,25,["Venho falar com o Ovo toda semana. Ele é um ótimo ouvinte."],{face:"up"}).gente("menino",92,48,["Dragons Peak fica logo ali. O logo ali mais comprido do mundo."]);});

  DEF["ner-praia"]=()=>Rota("ner-praia",{name:"Praia de Coral",region:"nerona",area:"praia",estilo:"praia",w:116,h:104,seed:311,spawn:[113,34],items:14,
    mar:(x,y)=>y>62+Math.sin(x*.16)*5+Math.sin(x*.41)*2,ilhas:[[30,86,12,6],[58,92,8,4],[86,82,12,6]],
    nos:{L:[104,34,8,5],larga:[76,42,16,9],duna:[86,16,12,7],meio:[46,40,15,9],palmar:[50,15,14,7],oeste:[18,46,11,8],canto:[16,18,10,7]},
    vias:[[[115,34],"L",{w:3}],["L","larga",{w:3,c:[[92,38]]}],["larga","duna",{c:[[84,28]]}],["duna","palmar",{c:[[68,11]]}],["larga","meio",{c:[[60,46]]}],["meio","palmar",{c:[[48,28]]}],["meio","oeste",{c:[[32,48]]}],["oeste","canto",{c:[[14,32]]}],["canto","palmar",{c:[[32,13]]}],["larga",[86,80],{w:2,reta:1,c:[[86,50]],folga:.6}],["oeste",[28,84],{w:2,reta:1,c:[[28,52]],folga:.6}]]},
  b=>{b.dive(104,86,"ner-naufragio",...FUNDO.naufragio);b.chefe(33,87).acha("nest",13,15).acha("chest",25,86).acha("spring",52,13).acha("chest",59,92).tall("td",60,92,3,1.8).tall("td",34,86,4,2).tall("td",92,83,4,2);
    b.obj("barco1",94,78);for(let i=0;i<3;i++)b.act(94+i,78,{t:"dive"});b.placa(82,84,["Ponto de mergulho: Recifes Profundos","Fale com a barqueira."]);
    b.each(86,88,2,3,i=>{b.m.mat[i]=M.sand;b.m.solid[i]=0;b.keep[i]=1;});b.each(86,90,2,1,i=>{b.m.mat[i]=M.water;});b.warp(86,90,2,1,"ner-recifes",54,4,"down",{same:1});
    b.bota("guarda0",72,50);b.bota("guarda1",50,48);b.bota("rede",38,48);b.bota("guarda0",20,52);b.warp(115,33,1,3,"nerona",1,24,"right",{slide:"y"});
    b.gente("moca",84,80,["Os Recifes ficam logo ali embaixo. É só dar um passo e prender a respiração!","…Brincadeira. A gente empresta o equipamento."],{face:"down",via:1}).gente("menino",52,42,["Achei uma concha que canta! Só sabe uma música."],{walk:3});});

  DEF["ner-recifes"]=()=>Rota("ner-recifes",{name:"Recifes Profundos",region:"nerona",area:"recifes",estilo:"recife",w:110,h:104,seed:321,spawn:[54,5],items:14,terraco:[40],
    nos:{N:[54,12,9,5],esq:[22,20,13,8],dir:[88,20,13,8],meio:[54,34,13,6],navio:[86,56,13,9],jardim:[22,58,13,9],arena:[54,68,15,9],sul:[30,90,12,6],abismo:[82,88,13,7]},
    vias:[[[54,0],"N",{w:3}],["N","esq",{c:[[38,12]]}],["N","dir",{c:[[70,12]]}],["N","meio"],["meio","arena",{w:3,c:[[52,50]]}],["esq","jardim",{c:[[16,38]]}],["dir","navio",{c:[[94,38]]}],["jardim","arena",{c:[[38,66]]}],["navio","arena",{c:[[70,66]]}],["arena","sul",{c:[[46,82]]}],["arena","abismo",{c:[[64,82]]}],["jardim","sul",{c:[[16,78]]}],["navio","abismo",{c:[[94,74]]}]]},
  b=>{b.chefe(54,69).acha("nest",16,18).acha("chest",93,18).acha("spring",15,60).acha("chest",90,92);b.bota("carroca",82,58);b.bota("barril",88,60);b.fala("bau1",92,55,"Um baú de naufrágio. Alguém chegou primeiro. Provavelmente um Krabby.").fala("dragaoP",26,55,"Uma estátua afundada. Os olhos ainda brilham.");
    b.each(53,0,3,1,i=>b.m.solid[i]=0);b.warp(53,0,3,1,"ner-praia",86,89,"up",{same:1});b.gente("moca",59,12,["Bolhas! Blub. (Ela aponta para o norte: é por ali que se volta.)"]);});

  DEF["ner-falesias"]=()=>Rota("ner-falesias",{name:"Falésias do Vento",region:"nerona",area:"falesias",estilo:"costa",mood:"wind",w:118,h:104,seed:331,spawn:[2,58],items:14,terraco:[22,46],mar:(x,y)=>y>84+Math.sin(x*.22)*3+Math.sin(x*.5),ilhas:[[46,96,9,4]],bocas:{gruta:[98,68]},
    nos:{O:[10,58,6,4],campo:[32,60,13,8],beira:[62,72,15,7],gruta:[98,73,10,6],moinho:[60,34,14,7],oeste:[22,34,11,7],leste:[96,34,12,7],topo:[88,11,13,6],alto:[36,11,12,6]},
    vias:[[[0,58],"O",{w:3}],["O","campo",{w:3}],["campo","beira",{c:[[46,70]]}],["beira","gruta",{c:[[80,76]]}],["campo","moinho",{c:[[46,48]]}],["campo","oeste",{c:[[24,48]]}],["oeste","moinho",{c:[[40,32]]}],["moinho","leste",{c:[[78,36]]}],["leste","topo",{c:[[94,22]]}],["oeste","alto",{c:[[28,22]]}],["alto","topo",{c:[[62,8]]}]]},
  b=>{b.boca("gruta",["ner-grutas",...CAV.grutas]);b.chefe(92,10).acha("nest",40,9).acha("chest",17,32).acha("spring",100,36).acha("chest",45,96).tall("td",48,96,4,2);b.fala("moinho",58,32,"O moinho gira tão rápido que assobia.");
    b.warp(0,57,1,3,"nerona",78,24,"left",{slide:"y"});b.gente("cavaleira",68,36,["Meu Pokémon Voador treina saltando daqui. Eu fico só olhando. De longe da beirada."],{face:"down"}).gente("menino",36,62,["Segura o chapéu!"],{walk:2});});

  DEF["ner-grutas"]=()=>Rota("ner-grutas",{name:"Grutas da Maré",region:"nerona",area:"grutas",estilo:"caverna",biome:"gruta",w:104,h:102,seed:341,spawn:[20,95],items:12,matos:12,
    ajuste:{margem:"sand",dentro:[[["crya1","stal1","pedn1","qrock1"],1.8,4,.66],[["crya0","stal0","stal1","qrock0","pedn0"],1.5,2,.36]],chao:[[["concha","estrela"],.04]],sombra:[.22,.34,.48]},
    nos:{ent:[20,86,10,7],sala:[44,70,14,9],oeste:[16,54,9,8],coral:[20,24,13,10],grande:[58,30,17,12],leste:[88,54,11,11],sul:[78,84,13,8]},
    vias:[[[20,101],"ent",{w:3}],["ent","sala",{c:[[30,78]]}],["ent","oeste",{c:[[14,70]]}],["oeste","coral",{c:[[14,40]]}],["coral","grande",{c:[[38,22]]}],["sala","grande",{c:[[50,50]]}],["grande","leste",{c:[[80,36]]}],["leste","sul",{c:[[88,70]]}],["sul","sala",{c:[[60,80]]}]],
    lagos:[[60,30,9,6],[91,57,5,5],[16,22,6,4],[46,73,5,3]],pontes:1},
  b=>{b.saida(20,101,["ner-falesias",98,69],"sand");b.chefe(88,46).acha("nest",12,18).acha("chest",84,88).acha("spring",25,88).acha("chest",70,22);b.gente("caseiro",25,84,["Quando a maré sobe, isto aqui vira um órgão. O mar toca a noite inteira."]);});

  /* ============================================================ Aelora */
  DEF["ael-escarpas"]=()=>Rota("ael-escarpas",{name:"Escarpas do Dragão",region:"aelora",area:"escarpas",estilo:"escarpa",mood:"wind",w:110,h:122,seed:401,spawn:[54,119],items:15,terraco:[30,60,92],
    nos:{S:[54,108,11,6],so:[22,106,10,6],l1:[82,76,13,8],o1:[26,76,13,8],meio:[52,46,15,8],le:[92,44,10,8],oe:[16,44,9,7],alto:[78,16,13,8],drag:[28,16,14,8],N:[54,8,7,4]},
    vias:[[[54,121],"S",{w:3}],["S","so",{c:[[38,110]]}],["S","l1",{w:3,c:[[66,98],[76,88]]}],["l1","o1",{w:3,c:[[54,80]]}],["o1","meio",{w:3,c:[[32,62],[40,52]]}],["so","o1",{c:[[18,92]]}],["meio","le",{c:[[74,48]]}],["l1","le",{c:[[94,60]]}],["meio","oe",{c:[[32,46]]}],["meio","alto",{w:3,c:[[62,34],[72,26]]}],["oe","drag",{c:[[18,30]]}],["alto","N",{w:3,c:[[66,10]]}],["drag","N",{c:[[42,10]]}],["N",[54,0],{w:3}]]},
  b=>{b.chefe(32,19);b.fala("dragao",22,13,"O dragão de mármore olha para o vale. Alguém pôs flores nas garras.").acha("nest",98,41).acha("chest",11,42).acha("spring",16,105).acha("chest",88,13);
    b.placa(60,107,["ESCARPAS DO DRAGÃO","O fim da Rota do Dragão fica lá em cima."]);b.warp(53,121,3,1,"frostrine",125,2,"down",{same:1}).warp(53,0,3,1,"aelora",38,73,"up");
    b.gente("cavaleira",78,78,["Respire devagar. O ar aqui é fino, e a vista não ajuda."]).gente("minerador",30,73,["Os cristais daqui ficam roxos perto de dragão. Este está roxíssimo."],{face:"up"});});

  DEF["ael-ninho"]=()=>Rota("ael-ninho",{name:"Ninho das Nuvens",region:"aelora",area:"ninho",estilo:"nuvem",mood:"wind",w:112,h:102,seed:421,spawn:[109,54],items:14,terraco:[32],
    nos:{L:[101,54,7,4],praca:[78,52,13,9],ovo:[62,18,13,8],chefe:[24,18,14,8],leste:[94,17,10,7],meio:[46,52,12,8],oeste:[16,54,10,9],sul:[40,86,15,8],canto:[84,84,14,8]},
    vias:[[[111,54],"L",{w:3}],["L","praca",{w:3}],["praca","ovo",{c:[[72,36]]}],["ovo","leste",{c:[[78,14]]}],["praca","meio",{c:[[62,56]]}],["meio","chefe",{c:[[36,36]]}],["ovo","chefe",{c:[[42,14]]}],["meio","oeste",{c:[[30,58]]}],["oeste","sul",{c:[[20,76]]}],["meio","sul",{c:[[46,70]]}],["sul","canto",{c:[[62,90]]}],["canto","praca",{c:[[86,68]]}]]},
  b=>{b.chefe(24,16).acha("nest",97,14).acha("chest",34,89).acha("spring",90,87).acha("chest",12,50);const t=["Um ovo enorme e vazio. A casca foi aberta por dentro, com cuidado."];b.fala("ovo",61,17,t);
    b.warp(111,53,1,3,"aelora",1,50,"right",{slide:"y"});b.gente("moca",82,50,["Pode pisar. É nuvem velha, já endureceu."],{walk:2}).gente("cavaleira",42,54,["O dono do ninho volta no fim da tarde. Eu não estaria aqui no fim da tarde."]);});

  DEF["ael-cume"]=()=>Rota("ael-cume",{name:"Cume de Aelora",region:"aelora",area:"cume",estilo:"escarpa",mood:"wind",w:104,h:108,seed:431,spawn:[52,104],items:13,terraco:[36,70],ajuste:{manchas:[["snow",6,.58]]},
    nos:{S:[52,94,14,8],so:[20,90,10,7],se:[84,90,10,7],meio:[52,54,16,9],o:[18,52,10,8],l:[86,52,10,8],topo:[52,18,22,12]},
    vias:[[[52,107],"S",{w:3}],["S","so"],["S","se"],["S","meio",{w:4}],["meio","o"],["meio","l"],["so","o",{c:[[14,70]]}],["se","l",{c:[[90,70]]}],["meio","topo",{w:4}]],luz:[[52,18,24,.25]]},
  b=>{b.blob(52,17,15,7,"slab",.1,0,i=>!b.m.stair[i]);b.chefe(52,16);b.obj("dragao",33,16).obj("dragao",67,16);for(const [x,y] of [[40,23],[63,23],[42,12],[62,12],[46,48],[58,48]])b.bota("pilarA",x,y);b.fala("dolmen",51,9,"Depois daqui, só o céu.");
    b.acha("nest",14,50).acha("chest",90,49).acha("spring",16,92).acha("chest",88,93);b.warp(51,107,3,1,"aelora",57,2,"down");b.gente("anciao",48,58,["Dizem que quem chega aqui pode fazer um pedido. Eu pedi um banco para sentar. Ainda não veio."]);});

  /* ============================================================ Lethe */
  DEF["let-dunas"]=()=>Rota("let-dunas",{name:"Dunas Cantantes",region:"lethe",area:"dunas",estilo:"duna",mood:"wind",w:126,h:104,seed:501,spawn:[2,52],items:15,terraco:[28],
    nos:{O:[11,52,7,4],acamp:[36,50,14,8],cruz:[68,54,14,8],L:[114,52,8,4],leste:[98,50,10,7],norte:[62,16,13,7],no:[24,16,12,7],ne:[100,16,12,7],so:[22,84,13,8],osso:[98,84,14,8],S:[64,92,10,6]},
    vias:[[[0,52],"O",{w:3}],["O","acamp",{w:3}],["acamp","cruz",{w:3,c:[[52,48]]}],["cruz","leste",{w:3}],["leste","L",{w:3}],["L",[125,52],{w:3}],["cruz","S",{w:3,c:[[66,74]]}],["S",[64,103],{w:3}],["acamp","no",{c:[[30,34]]}],["no","norte",{c:[[42,12]]}],["norte","cruz",{c:[[66,34]]}],["norte","ne",{c:[[82,12]]}],["ne","leste",{c:[[102,32]]}],["acamp","so",{c:[[26,68]]}],["so","S",{c:[[44,90]]}],["S","osso",{c:[[80,92]]}],["osso","leste",{c:[[102,66]]}]]},
  b=>{b.chefe(62,13).acha("nest",104,13).acha("chest",18,86).acha("spring",18,14).acha("chest",104,88);b.bota("kOssada",96,82);b.bota("kRuinas",18,18);b.bota("kArco",70,48);b.fala("cranio",92,86,"O crânio é do tamanho de uma casa. O vento assobia pelos olhos.");b.bota("tenda0",34,46);b.bota("potes",41,47);b.placa(110,49,["Leste: Oásis de Lethe"]);
    b.warp(0,51,1,3,"aelora",76,50,"left",{slide:"y",need:"aelora"}).warp(125,51,1,3,"lethe",1,44,"right",{slide:"y"}).warp(63,103,3,1,"let-oasis",55,1,"down");
    b.gente("encapuzado",64,50,["As dunas cantam quando o vento muda. Aprendi a não cantar junto."]).gente("minerador",42,52,["Marquei o caminho com pedras. O deserto comeu as pedras."],{walk:2});});

  DEF["let-oasis"]=()=>Rota("let-oasis",{name:"Oásis Esquecido",region:"lethe",area:"oasis",estilo:"duna",w:112,h:104,seed:521,spawn:[56,2],items:14,
    nos:{N:[56,14,13,7],no:[22,28,11,8],ne:[90,28,11,8],oasis:[56,54,34,22],so:[18,80,10,7],se:[94,80,10,7],S:[56,90,16,7]},ajuste:{margem:"grass",arv:[[["palma0","palma1","plm0","bao1","cacto2"],1.4,12,4,.6]],dentro:[[["palma0","palma1","moim1","plm0"],2,4,.5]]},
    vias:[[[56,0],"N",{w:3}],["N","no",{c:[[38,18]]}],["N","ne",{c:[[74,18]]}],["no","so",{c:[[20,54]]}],["ne","se",{c:[[92,54]]}],["so","S",{c:[[36,90]]}],["se","S",{c:[[76,90]]}],[[20,54],[56,54],{reta:1}],[[92,54],[56,54],{reta:1}]],
    lagos:[[56,54,22,13]],ilhas:[[56,54,7,5]],luz:[[56,54,22,.25]]},
  b=>{b.each(20,30,72,48,(i,x,y)=>{if(b.m.mat[i]===M.sand&&((x-56)/32)**2+((y-54)/20)**2<1)b.m.mat[i]=M.grass;});b.dive(44,48,"let-fundo",...FUNDO.let);b.chefe(56,53).acha("nest",98,82).acha("chest",17,25).acha("spring",26,60).acha("chest",13,82);for(const [x,y] of [[44,58],[68,58],[50,62],[66,46],[48,45]])solta(b,"ninfeia",x,y);
    for(const [n,x,y] of [["pilarLQ",76,70],["pilarLQ",34,70],["pilarL",36,38],["pilarLQ",76,38]])b.bota(n,x,y);b.warp(55,0,3,1,"let-dunas",64,101,"up");
    b.gente("senhora",62,16,["Eu vim passar um fim de semana. Isso foi há… há…"]).gente("menino",26,52,["Tem uma ilha no meio! E alguém mora nela."],{walk:2});});

  DEF["let-tempestades"]=()=>Rota("let-tempestades",{name:"Vale das Tempestades",region:"lethe",area:"tempestades",estilo:"duna",mood:"sandy",w:106,h:112,seed:531,spawn:[52,109],items:14,terraco:[28,60],ajuste:{parede:3,luz:[.88,.38,.08,.2]},casas:[["kZigurate",46,11]],
    nos:{S:[52,98,12,7],carav:[22,86,12,8],leste:[84,86,11,8],meio:[52,72,13,6],o:[20,46,11,8],C:[52,42,14,8],l:[86,46,11,8],N:[52,16,17,8],ne:[88,16,10,6]},
    vias:[[[52,111],"S",{w:3}],["S","meio",{w:3}],["S","carav",{c:[[36,94]]}],["S","leste",{c:[[70,94]]}],["meio","C",{w:3,c:[[50,56]]}],["carav","o",{c:[[16,64]]}],["leste","l",{c:[[92,66]]}],["o","C"],["C","l"],["C","N",{w:3,c:[[54,28]]}],["N","ne"],["l","ne",{c:[[92,30]]}]]},
  b=>{b.chefe(52,15);b.bota("obelisco",43,16);b.bota("obelisco",60,16);b.bota("kRuinas",16,48);b.acha("nest",16,43).acha("chest",91,43).acha("spring",80,89).acha("chest",92,12);b.fala("costelas",18,84,"Uma caravana inteira passou por aqui. Só os ossos ficaram para contar.");b.bota("carroca",27,88);b.bota("potes",32,86);
    b.warp(51,111,3,1,"lethe",40,2,"down");b.gente("encapuzado",57,96,["Amarre o lenço. E o chapéu. E o Pokémon."]).gente("cavaleira",56,44,["Quem treina aqui não teme mais nada. Só areia na cama."],{walk:2});});

  DEF["let-ruinas"]=()=>Rota("let-ruinas",{name:"Ruínas Soterradas",region:"lethe",area:"ruinas",estilo:"caverna",biome:"lethe",w:112,h:104,seed:541,spawn:[56,3],items:14,reta:1,matos:12,ajuste:{solo:"slab",dentro:[[["pilarL","pilarLQ","potes","arock0"],2,4,.34],[["pedl0","potes"],1.7,3,.2]],sombra:[.44,.34,.36]},
    nos:{N:[56,16,18,9,"r"],o1:[18,32,10,11,"r"],l1:[94,32,10,11,"r"],C:[56,48,18,11,"r"],o2:[18,76,11,11,"r"],l2:[94,76,11,11,"r"],S:[56,86,14,10,"r"]},
    vias:[[[56,0],"N",{w:3}],["N","C",{w:3}],["C","S",{w:3}],["N","o1",{c:[[30,16],[30,32]]}],["N","l1",{c:[[82,16],[82,32]]}],["o1","o2"],["l1","l2"],["C","o2",{c:[[32,48],[32,76]]}],["C","l2",{c:[[80,48],[80,76]]}],["o2","S",{c:[[30,86]]}],["l2","S",{c:[[82,86]]}]]},
  b=>{b.blob(56,16,11,4,"sand",.6).blob(18,34,6,5,"sand",.6).blob(94,78,7,5,"sand",.6).blob(56,48,10,4,"carpet",.05);b.chefe(56,90).acha("nest",12,82).acha("chest",100,82).acha("spring",11,40).acha("chest",100,25);b.luzes("braseiro",[[48,12],[64,12],[12,24],[24,24],[88,24],[44,42],[68,42],[44,55],[68,55],[48,80],[64,80],[12,68],[100,68]]);b.bota("cranio",47,93);
    b.fala("obelisco",14,30,["As inscrições mudam de lugar quando você pisca.","\u201cQuem lê isto já esteve aqui.\u201d"]).fala("esquife",94,36,"Um sarcófago de cristal. O nome gravado é igual ao seu. Que coincidência.");b.bota("ossos",22,38);b.bota("potes",100,36);b.bota("ossos",64,92);b.warp(55,0,3,1,"lethe",40,70,"up");
    b.gente("minerador",62,18,["Cavei três dias e achei uma porta. Atrás dela, areia."]).gente("anciao",48,50,["Leia em voz baixa. Eles ainda corrigem a pronúncia."]);});

  /* ============================================================ Monte Typhon */
  DEF["typ-encostas"]=()=>Rota("typ-encostas",{name:"Encostas de Cinza",region:"typhon",area:"encostas",estilo:"cinza",w:124,h:106,seed:551,spawn:[2,60],items:15,terraco:[30],
    nos:{O:[11,60,7,4],oeste:[30,62,13,8],meio:[72,62,13,8],L:[112,60,8,4],leste:[96,58,9,7],so:[24,90,13,7],sl:[92,90,14,7],no:[24,16,13,8],cn:[72,16,12,8],ne:[104,16,11,7]},
    vias:[[[0,60],"O",{w:3}],["O","oeste",{w:3}],["oeste","meio",{w:3}],["meio","leste",{w:3}],["leste","L",{w:3}],["L",[123,60],{w:3}],["oeste","no",{c:[[24,42]]}],["meio","cn",{w:3,c:[[74,40]]}],["cn",[78,0],{w:3}],["cn","ne"],["ne","leste",{c:[[106,38]]}],["oeste","so",{c:[[22,76]]}],["meio","sl",{c:[[78,78]]}],["so","sl",{c:[[58,96]]}]],
    rios:[{p:[[50,0],[48,14],[52,32],[48,50],[52,70],[48,88],[52,105]],w:5,margem:1.4}]},
  b=>{b.chefe(24,13).acha("nest",108,13).acha("chest",18,92).acha("spring",34,66).acha("chest",100,93);for(const [x,y] of [[78,66],[18,58],[96,14],[36,90],[86,92]])b.bota("fumarola",x,y);b.placa(108,57,["Leste: Cidade de Typhon"]).placa(82,8,["Norte: Rios de Magma","Sola derretida não tem garantia."]);
    b.warp(0,59,1,3,"lethe",78,44,"left",{slide:"y"}).warp(123,59,1,3,"typhon",1,46,"right",{slide:"y"}).warp(77,0,3,1,"typ-magma",55,115,"up");
    b.gente("minerador",36,60,["O chão está quente, mas é normal. Quando ele esfriar, aí corra."]).gente("ferreiro",70,60,["O magma daqui forja o melhor aço que existe. E a pior queimadura."],{walk:2});});

  DEF["typ-magma"]=()=>Rota("typ-magma",{name:"Rios de Magma",region:"typhon",area:"magma",estilo:"cinza",w:112,h:118,seed:571,spawn:[56,114],items:14,bocas:{obs:[62,51]},casas:[["kVulcao",29,50]],
    nos:{S:[56,104,16,7],o:[18,98,11,8],l:[94,98,11,8],C:[56,62,22,8],oc:[14,62,10,10],lc:[98,62,10,10],no:[14,26,9,9],ne:[98,26,9,9]},
    vias:[[[56,117],"S",{w:3}],["S","o"],["S","l"],["S","C",{w:4}],["C","oc"],["C","lc"],["o","oc",{c:[[10,80]]}],["l","lc",{c:[[102,80]]}],["oc","no",{c:[[10,44]]}],["lc","ne",{c:[[102,44]]}],["C",[62,54],{w:3}]],
    lagos:[[54,54,4,2],[38,53,3,2],[72,55,3,2]],rios:[{p:[[0,82],[24,78],[56,82],[86,78],[111,82]],w:6,margem:1.4},{p:[[38,82],[36,98],[38,117]],w:4,margem:1.2},{p:[[74,82],[76,98],[74,117]],w:4,margem:1.2},{p:[[54,56],[47,68],[46,82]],w:3.4,margem:1.2}],luz:[[56,56,26,.25]]},
  b=>{b.boca("obs",["typ-obsidiana",...CAV.obsidiana]);b.chefe(66,64).acha("nest",98,22).acha("chest",12,22).acha("spring",50,106).acha("chest",98,102);for(const [x,y] of [[16,30],[96,32],[64,106],[14,100],[30,64],[84,62]])b.bota("fumarola",x,y);b.placa(66,58,"Câmaras de Obsidiana. O vulcão respira: entre quando ele soltar o ar.");
    b.warp(55,117,3,1,"typ-encostas",78,1,"down");b.gente("minerador",61,98,["A ponte aguenta. Eu testei com o meu cunhado."]).gente("montanhista",72,62,["Quatro mil metros. Parei no primeiro degrau: estava fervendo."]);});

  DEF["typ-obsidiana"]=()=>Rota("typ-obsidiana",{name:"Câmaras de Obsidiana",region:"typhon",area:"obsidiana",estilo:"caverna",biome:"typhon",w:106,h:104,seed:581,spawn:[52,97],items:13,matos:12,bocas:{crat:[52,9]},pontes:1,ajuste:{agua:"lava",margem:"rocktop",dentro:[[["cryf1","ostal","pedt1"],1.8,4,.66],[["cryf0","orock0","pedt0","cryv0"],1.5,2,.36]],sombra:[.40,.24,.34]},
    nos:{S:[52,88,13,8],so:[20,74,12,10],sl:[86,74,12,10],C:[52,52,16,10],no:[20,30,12,10],ne:[86,30,12,10],N:[52,18,12,8]},
    vias:[[[52,103],"S",{w:3}],["S","so",{c:[[34,86]]}],["S","sl",{c:[[70,86]]}],["so","C",{c:[[34,62]]}],["sl","C",{c:[[70,62]]}],["so","no",{c:[[14,52]]}],["sl","ne",{c:[[92,52]]}],["no","N",{c:[[36,20]]}],["ne","N",{c:[[68,20]]}],["C","N",{w:3}]],lagos:[[41,56,5,3],[63,49,5,3],[14,78,5,4],[91,26,5,4]]},
  b=>{b.saida(52,103,["typ-magma",62,52]).boca("crat",["typ-cratera",...CAV.cratera],"qsaida");b.chefe(17,28).acha("nest",92,70).acha("chest",90,35).acha("spring",46,90).acha("chest",24,68);b.gente("ferreiro",58,86,["Obsidiana é lava que mudou de ideia."]);});

  DEF["typ-cratera"]=()=>Rota("typ-cratera",{name:"Cratera de Typhon",region:"typhon",area:"cratera",estilo:"cinza",w:108,h:104,seed:591,spawn:[54,98],items:13,
    nos:{S:[54,90,13,7],so:[22,74,10,9],sl:[86,74,10,9],o:[14,44,8,9],l:[94,44,8,9],no:[28,18,12,8],ne:[80,18,12,8],N:[54,12,11,6],cratera:[54,50,27,20]},
    vias:[[[54,103],"S",{w:3}],["S",[54,52],{w:3}],["S","so"],["S","sl"],["so","o",{c:[[13,60]]}],["sl","l",{c:[[95,60]]}],["o","no",{c:[[15,28]]}],["l","ne",{c:[[93,28]]}],["no","N"],["ne","N"]],lagos:[[54,50,24,17]],ilhas:[[54,48,8,6]],luz:[[54,50,26,.3]]},
  b=>{b.chefe(54,45).acha("nest",11,42).acha("chest",97,42).acha("spring",62,91).acha("chest",54,9);for(const [x,y] of [[20,16],[88,16],[18,76],[92,78]])b.bota("fumarola",x,y);b.warp(53,103,3,1,"typ-obsidiana",52,10,"down",{same:1});
    b.gente("anciao",49,88,["Escute. É a respiração dele.","Não, a sua também está alta."]);});

  /* ============================================================ Neo Astra */
  DEF["neo-avenidas"]=()=>Rota("neo-avenidas",{name:"Avenidas de Neon",region:"neoastra",area:"avenidas",estilo:"neo",w:120,h:104,seed:611,spawn:[115,49],items:14,reta:1,
    nos:{L:[106,50,10,7,"r"],p1:[78,50,13,9,"r"],p2:[44,50,13,9,"r"],o:[13,50,9,9,"r"],n1:[26,18,12,8,"r"],n2:[94,18,13,8,"r"],s1:[26,84,13,8,"r"],s2:[94,84,13,8,"r"],lab:[62,16,9,6,"r"]},
    vias:[[[119,50],[4,50],{w:4}],[[26,50],[26,92],{w:4}],[[26,50],[26,10],{w:4}],[[94,10],[94,92],{w:4}],[[26,18],[94,18],{w:4}],[[26,84],[94,84],{w:4}],[[62,0],[62,84],{w:4}]]},
  b=>{b.warp(119,48,1,4,"neoastra",1,52,"right",{slide:"y"}).warp(60,0,4,1,"neo-laboratorios",62,100,"up",{same:1});b.chefe(15,54).acha("nest",102,80).acha("chest",34,88).acha("spring",36,45).acha("chest",104,14);b.placa(67,12,"Norte: Laboratórios do Domo");
    b.luzes("nlamp",[[20,44],[32,56],[56,44],[68,56],[88,44],[100,56],[20,24],[32,12],[88,12],[20,78],[88,78],[100,90],[56,22],[68,78]]);for(const [n,x,y] of [["holo0",52,46],["holo1",82,55],["holo2",18,86],["holo1",86,22],["maquinaR",84,45],["maquinaB",38,55]])b.bota(n,x,y);b.obj("aerocarro0",50,50,{ghost:1}).obj("aerocarro1",84,84,{ghost:1}).obj("aerocarro1",40,18,{ghost:1});
    b.gente("menino",48,54,["O letreiro ali em cima me deve um lanche. Longa história."],{walk:3}).gente("encapuzado",31,62,["À noite, os letreiros conversam entre si. É fofoca, na maior parte."],{via:1});});

  DEF["neo-usina"]=()=>Rota("neo-usina",{name:"Usina de Plasma",region:"neoastra",area:"usina",estilo:"neo",w:116,h:104,seed:621,spawn:[2,51],items:14,reta:1,ajuste:{gig:[[["predio3","predio1","tanque1","bobina"],2,14,5,.6]],ped:[[["container0","container1","container2","bobina","tanque1"],.8,7,4,.42]],manchas:[["cave",8,.52]]},
    nos:{O:[10,52,8,7,"r"],p1:[32,52,12,10,"r"],reator:[62,52,13,11,"r"],l:[98,52,11,10,"r"],n1:[30,18,13,9,"r"],n2:[62,16,12,8,"r"],n3:[96,18,12,9,"r"],s1:[28,86,13,9,"r"],s2:[94,86,13,9,"r"]},
    vias:[[[0,52],[54,52],{w:4}],[[54,58],[70,58],{w:4}],[[54,52],[54,58],{w:4}],[[70,58],[70,52],{w:4}],[[70,52],[98,52],{w:4}],[[30,18],[30,86],{w:3}],[[30,18],[96,18],{w:3}],[[96,18],[96,86],{w:3}],[[30,86],[96,86],{w:3}],[[62,58],[62,86],{w:3}]]},
  b=>{const r=b.em(60,50,{fw:6,fd:4});b.obj("reator",r[0]+1,r[1]);for(let i=0;i<4;i++)b.act(r[0]+1+i,r[1],say(["O reator zumbe em si bemol."]));b.chefe(62,13).acha("nest",102,90).acha("chest",104,14).acha("spring",24,14).acha("chest",22,90);
    for(const [n,x,y] of [["bobina",50,44],["bobina",74,44],["bobina",50,62],["bobina",74,62],["holo2",36,46],["holo0",92,46],["bobina",24,22],["bobina",100,22]])b.bota(n,x,y);b.luzes("nlamp",[[14,48],[38,57],[86,57],[34,24],[92,24],[34,80],[92,80],[58,80]]);
    b.warp(0,50,1,4,"neoastra",86,52,"left",{slide:"y"});b.gente("minerador",36,56,["Se o seu cabelo arrepiar, dê um passo para trás. Se arrepiar mais, dê dois."]).gente("cavaleira",92,56,["Este plasma acende a cidade inteira. E esquenta minha marmita."],{walk:2});});

  DEF["neo-porto"]=()=>Rota("neo-porto",{name:"Porto do Campo de Força",region:"neoastra",area:"porto",estilo:"neo",w:112,h:104,seed:641,spawn:[56,100],items:14,reta:1,ajuste:{fundo:"water",fundoD:.9,gig:[],arv:[],ped:[],arb:[[["vasoN"],.2,1,5,.3]],dentro:[[["container0","container1","container2"],2.4,5,.34],[["nemo","vasoN"],1.8,3,.26]],manchas:[["grass",8,.64]],selo:.9},
    nos:{S:[56,90,44,8,"r"],C:[56,58,40,8,"r"],no:[28,24,18,9,"r"],ne:[84,24,18,9,"r"],N:[56,16,9,8,"r"],ilha:[8,38,4,4,"r"]},
    vias:[[[56,103],[56,12],{w:5}],[[14,90],[98,90],{w:3}],[[18,58],[94,58],{w:3}],[[28,24],[84,24],{w:3}],[[28,24],[28,58],{w:3}],[[84,24],[84,58],{w:3}]]},
  b=>{b.dive(102,40,"neo-fundo",...FUNDO.neo);b.chefe(56,11).acha("nest",94,20).acha("chest",18,20).acha("spring",36,93).acha("chest",8,38);b.obj("navio",12,78,{}).obj("navio",78,78,{}).obj("barco1",40,42,{}).obj("barco0",66,42,{});
    b.luzes("nlamp",[[50,54],[62,54],[50,86],[62,86],[16,86],[96,86],[20,54],[92,54],[24,30],[88,30],[50,20],[62,20]]);for(const [n,x,y] of [["holo0",64,93],["holo1",48,93],["maquinaB",68,86]])b.bota(n,x,y);
    /* píer do leste: o Cais 4 sai para o mar aberto */
    b.each(97,89,13,3,i=>{b.core[i]=b.open[i]=1;b.keep[i]=1;});b.each(100,89,9,3,i=>{b.m.mat[i]=M.bridge;b.m.solid[i]=0;});b.placa(97,86,["Cais 4: mar aberto.","Destino: não informado."]);
    b.warp(55,103,3,1,"neoastra",40,2,"down");b.gente("caseiro",42,88,["Os navios atravessam o campo de força sem molhar o convés. Vai entender."]).gente("moca",62,60,["Lá fora tem onda de dez metros. Aqui, espelho d'água."],{walk:2});});

  /* ============================================================ Frostrine: as três já passam de 100 × 100 e guardam a história no lugar certo.
     O desenho fica; a mata vira pinheiro alto com neve e a luz passa a cair só na estrada. */
  const RT=root.hhWorldRota||require("./world-rotas-v8.js"),TROCA={spine0:"pin3",spine1:"pin3",spine2:"pin4",dpine0:"pin3",dpine1:"pin4",srock1:"pedf1",srock0:"pedf0"};
  for(const [id,luz] of [["frost-encostas",[1.08,.42,.075,.16]],["frost-floresta",[1.0,.20,.12,.34]],["frost-lago",[1.10,.55,.06,.12]]]){const f=DEF[id];if(!f)continue;DEF[id]=()=>{const m=f(),w=m.w,h=m.h,tr=new Uint8Array(w*h),an=new Uint8Array(w*h);for(let i=0;i<tr.length;i++){tr[i]=m.keep[i]&&m.reach[i]?1:0;an[i]=m.reach[i];}
    const cobre=(x,y,al)=>{let n=0;for(let j=y-al;j<y-1;j++)for(let i=x-1;i<x+2;i++)if(j>0&&i>=0&&i<w&&tr[j*w+i])n++;return n;};
    for(const o of m.objs){const t=o.sc&&TROCA[o.n];if(!t||t[1]==="i"&&cobre(o.x,o.y,6)>3)continue;o.n=t;}
    const D=RT.dist(an,w,h),C=RT.dist(tr,w,h);for(let i=0;i<D.length;i++)D[i]=D[i]*.5+C[i]*.5;RT.luzes({m},D,C,{luz,sombra:[.26,.34,.58],moldura:"neve"});return m;};}

  /* lugares que outros mapas precisam saber: entrada das cavernas, do fundo d'água e das rotas */
  const FUNDO=root.hhRotaFundo={syl:[61,8],alta:[58,8],ner:[61,8],naufragio:[64,8],let:[59,8],neo:[62,8],frost:[62,8]},CAV={quartzo:[20,98],quartzoN:[88,14],grutas:[20,96],obsidiana:[52,98],cratera:[54,99]},ROTA={leste:[121,46]};
  if(node)module.exports=DEF;
})(typeof window!=="undefined"?window:globalThis);
