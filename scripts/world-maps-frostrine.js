/* Mundo — região de Frostrine: terra gelada e morta. Vila sob o castelo que dizem
   ser assombrado. A cidade virou ruína: não há cura, loja nem abrigo, e quem ainda fala está amaldiçoado (ghost).
   História (do Mestre): há 200 anos a princesa Valeria amou um Convidado, vindo de outro mundo para o festival de Arceus
   e para desafiar o pai dela, o Líder. Tiveram um filho. Um Invasor, por inveja, espalhou que aquilo era heresia; o povo
   acreditou e matou os dois. O gelo saiu de Valeria e não parou. A Froslass dela guarda o castelo com o rosto da treinadora;
   a verdadeira dorme no jardim atrás do trono. As pistas vão do vago (ruas) ao claro (castelo); nomes que faltam ficam em branco. */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const {Builder}=root.hhWorldBuilder||require("./world-builder-v8.js"),MAT=(root.hhWorldGround||require("./world-ground-v8.js")).MAT;
  if(node&&!root.hhWorldInn)require("./world-maps-altamuralha.js");
  const DEF=root.hhWorldDefs,inn=root.hhWorldInn,R="frostrine",PINES=["spine0","spine1","spine2"],DARK=["dpine0","dpine1"],DEAD=["dead0","dead1","dead2"],GRAVES=["lapide0","lapide1","lapide2","lapide3"];

  /* ---------- áreas ampliadas: mesmo desenho, uma vez e meia por lado (2,25 vezes a área) ----------
     As posições e os raios crescem; caminhos, objetos e gente ficam do tamanho de sempre. */
  const FS=1.5;
  function Maior(id,o){
    const s=v=>Math.round(v*FS),b=Builder(id,{...o,w:s(o.w),h:s(o.h),spawn:o.spawn.map(s),items:Math.round(o.items*2)}),e={m:b.m,r:b.r,w:b.w,h:b.h,keep:b.keep,pick:b.pick,R:b.R,K:b.K,s},v=(a,c)=>s(a+c)-s(a),P=pts=>pts.map(q=>q.map(s));
    const W=(k,f)=>{e[k]=(...a)=>{f(...a);return e;};};
    W("level",(x,y,a,c,l,st)=>b.level(s(x),s(y),v(x,a),v(y,c),l,st??null));W("fill",(x,y,a,c,m,k)=>b.fill(s(x),s(y),v(x,a),v(y,c),m,k));W("each",(x,y,a,c,f)=>b.each(s(x),s(y),v(x,a),v(y,c),f));
    W("path",(p,wd,m,k=1)=>b.path(P(p),wd+1,m,k));W("blob",(x,y,rx,ry,m,ro,k)=>b.blob(x*FS,y*FS,rx*FS,ry*FS,m,ro,k));W("hill",(x,y,rx,ry,l,ro)=>b.hill(x*FS,y*FS,rx*FS,ry*FS,l,ro));W("tall",(k,x,y,rx,ry)=>b.tall(k,x*FS,y*FS,rx*FS,ry*FS));
    W("stairs",(x,y,a,k,lv)=>b.stairs(s(x),s(y),a+1,k,lv));W("climb",(x,y,a,k)=>b.climb(s(x),s(y),a,k));W("ledge",(x,y,a,n)=>b.ledge(s(x),s(y),v(x,a),n));
    W("obj",(n,x,y,ex)=>b.obj(n,s(x),s(y),ex));W("act",(x,y,a)=>b.act(s(x),s(y),a));W("sign",(x,y,t,n)=>b.sign(s(x),s(y),t,n));W("npc",(i,x,y,t,ex)=>b.npc(i,s(x),s(y),t,ex));W("house",(n,x,y,to,l,m)=>b.house(n,s(x),s(y),to,l?l+1:0,m));
    W("warp",(x,y,a,c,to,tx,ty,f,ex)=>b.warp(x===o.w-1?b.w-1:s(x),y===o.h-1?b.h-1:s(y),a>1?a+1:1,c>1?c+1:1,to,tx,ty,f,ex));W("dive",(x,y,to,tx,ty)=>b.dive(s(x),s(y),to,tx,ty));
    W("scatter",(n,x,y,a,c,q={})=>b.scatter(n,s(x),s(y),v(x,a),v(y,c),{...q,test:q.test?(i,j)=>q.test(i/FS,j/FS):null}));W("decor",(n,q,t)=>b.decor(n,q*2,t));
    /* a barreira de névoa: guarda a boca por onde se entra */
    W("barra",()=>{});
    e.m.boss=null;e.done=()=>{const c=o.chefe;if(e.m.boss)e.m.boss=e.m.boss.map(s);return coleta(b);};return e;
  }
  /* galhos secos (e panos, nas ruínas) espalhados por onde dá para andar */
  function coleta(b,pano=0){
    const m=b.done(),r=(root.hhWorldGround||require("./world-ground-v8.js")).rng(m.w*31+m.h),L=[];for(let y=3;y<m.h-3;y++)for(let x=3;x<m.w-3;x++){const i=y*m.w+x;if(m.reach[i]&&!m.solid[i]&&!m.warps.has(i)&&!m.acts.has(i)&&!m.stair[i]&&!m.ledge[i]&&m.mat[i]!==MAT.ice&&!m.npcs.some(n=>n.x===x&&n.y===y)&&!m.items.some(q=>q[0]===x&&q[1]===y))L.push([x,y]);}
    const tira=(n,d,ja)=>{const o=[];for(let q=0;q<n*60&&o.length<n&&L.length;q++){const p=L[Math.floor(r()*L.length)];if([...o,...ja].every(z=>Math.abs(z[0]-p[0])+Math.abs(z[1]-p[1])>=d))o.push(p);}return o;};
    m.lenha=tira(Math.round(m.w*m.h/520),9,[]);m.pano=pano?tira(pano,10,m.lenha):[];return m;
  }

  /* ===================== as ruínas e o castelo ===================== */
  const RUI=["ruina0","ruina1","ruina2","ruina4","ruina5"],BAI=["ruina3","ruina6","ruina7"];
  DEF.frostrine=()=>{
    const b=Builder("frostrine",{name:"Ruínas de Frostrine",region:R,w:132,h:156,biome:"frost",base:"snow",icy:1,mood:"haunt",seed:71,spawn:[65,150],items:14,
      urb:{casas:RUI,baixas:BAI,rua:["pave","slab","frost"],lote:["snow"],calcada:"",area:[8,74,116,68],p:.55,enfeites:["escombro0","escombro1","sbush","fstal","srock0","ossos"],largos:["escombro2"],semmural:1,
        fala:["A porta está presa pelo gelo.","Ninguém. Só o vento, do lado de dentro.","O telhado cedeu. A neve chega à janela.","Na porta, um aviso pregado: HEREGES. O resto foi arrancado.","Você bate. Lá de dentro, alguém bate de volta.","As tábuas estão arranhadas por dentro."]}});
    // três degraus: o castelo no alto, a esplanada e a cidade morta embaixo
    b.level(0,0,132,66,1).level(0,0,132,42,2).level(16,58,100,8,1,1);
    b.fill(26,46,80,20,"slab").blob(66,56,46,9,"slab",.12,1);b.each(0,44,132,22,i=>{b.m.lvl[i]=1;});
    b.house("castelao",46,50,["frost-castelo",40,76,"up",1]);b.fill(62,51,9,15,"pave",1);
    b.stairs(62,66,9).stairs(24,66,4).stairs(104,66,4);
    b.obj("torrenegra",22,54);b.act(24,54,{t:"say",say:["A porta de ferro não tem fechadura.","Do outro lado, passos. Eles sobem, e nunca descem."]}).act(25,54,{t:"say",say:["A porta de ferro não tem fechadura."]});
    // ruas
    b.fill(62,68,9,82,"pave",1).fill(61,148,11,8,"frost",1).blob(66,104,20,9,"pave",.15,1);
    b.path([[0,109],[40,109],[66,106]],4,"pave").path([[66,106],[96,112],[131,113]],4,"pave").path([[26,68],[26,86],[62,90]],3,"pave").path([[106,68],[106,88],[70,90]],3,"pave").path([[30,109],[30,132],[62,136]],3,"pave").path([[70,136],[100,136],[100,113]],3,"pave").path([[14,109],[14,86],[26,86]],3,"pave").path([[118,113],[118,90],[106,88]],3,"pave").path([[46,90],[46,109]],3,"pave").path([[86,90],[86,110]],3,"pave");
    // esplanada: estátuas, bandeiras rasgadas e quem não fugiu a tempo
    for(const x of [58,74])b.obj("anjo",x,60).obj("fbandeira",x,65);for(const [x,y] of [[60,54],[72,54],[60,63],[72,63],[40,58],[92,58],[60,74],[72,74],[60,86],[72,86],[60,98],[72,98],[60,116],[72,116],[60,128],[72,128],[60,142],[72,142]])b.obj("flampiao",x,y);
    b.obj("iceberg2",92,56).obj("iceberg1",102,60).obj("iceberg1",34,60).obj("iceberg0",50,60).obj("cristalao1",80,60).obj("cristalao0",88,64).obj("cristalao1",42,64);
    const gelo=(k,x,y,t)=>b.obj("congelado"+k,x,y).act(x,y,{t:"say",say:[t]});gelo(0,55,56,"Ele ainda segura uma tocha. O fogo virou gelo também.");gelo(1,77,57,"Os olhos parecem acompanhar você.");gelo(2,60,80,"A boca dele está aberta, no meio de um grito. Ele aponta para o castelo.");gelo(1,56,103,"Ela segura uma medalha de Arceus com as duas mãos.");gelo(0,76,108,"Ele tentou correr.");gelo(2,80,101,"Ele ainda segura uma bandeirinha do festival. Está sorrindo.");
    // cemitério a oeste da esplanada
    b.fill(4,48,16,16,"frost");for(let y=50;y<=62;y+=3)for(let x=5;x<=17;x+=3)if(b.r()<.8)b.obj(b.pick(GRAVES),x,y);b.obj("dead1",19,52).obj("lapide1",22,61).obj("lapide0",24,61).obj("jbranca0",21,61,{ghost:1}).obj("jazul1",23,61,{ghost:1}).obj("jbranca2",25,61,{ghost:1}).obj("jmanto4",22,63,{ghost:1}).act(22,61,{t:"say",say:["Um túmulo afastado dos outros. Não tem neve em cima.","“Ele veio de outro mundo, e escolheu este.” O nome foi arrancado."]}).act(24,61,{t:"say",say:["Um túmulo pequeno. As flores são de hoje.","Ninguém nesta cidade planta flores há duzentos anos."]}).obj("dead0",3,60).obj("corvo0",12,56,{ghost:1,crow:1}).obj("corvo0",8,49,{ghost:1,crow:1});
    // capela e três casas em que ainda dá para entrar
    b.house("capela",106,60,["frost-capela",7,12,"up"],2,"frost");b.sign(103,62,["CAPELA DE ARCEUS","Alguém riscou por baixo: “Ele nunca pediu isso.”"],"fplaca");
    b.house("ruina1",36,107,["frost-casa-a",5,8,"up"]).house("ruina0",90,109,["frost-casa-b",5,8,"up"]).house("ruina4",52,133,["frost-casa-c",5,8,"up"]);
    b.obj("ffonte",64,104).obj("fpoco",49,112).act(49,112,{t:"say",say:["Uma faixa do festival, presa no poço.","“Frostrine recebe os Convidados de todos os mundos!”"]}).act(50,112,{t:"say",say:["O balde está cheio de cabelo branco. Ou é gelo?"]});
    b.obj("fcarroca",58,120).obj("fcarroca",74,96).obj("fbarril",60,121).obj("fcaixa",77,97).obj("boneco",82,114).act(82,114,{t:"say",say:["Um boneco de neve. O cachecol é de criança."]}).obj("ossos",58,112).obj("ossos",75,124).obj("corvo0",58,95,{ghost:1,crow:1}).obj("corvo0",74,119,{ghost:1,crow:1}).obj("corvo0",68,138,{ghost:1,crow:1});
    // muro caído e o portão do sul
    b.row("fmuro",0,147,132,x=>(x>=61&&x<=70)||(x*7%23<6)).obj("fportao",62,147);for(const x of [16,40,86,112])b.obj("ftorre",x,148);for(const x of [22,34,48,80,98,120])if(!b.m.solid[b.K(x,146)])b.obj(x%4?"escombro2":"srock1",x,146);
    // passo do norte, para Aelora
    b.fill(124,0,4,66,"frost",1);b.each(122,0,8,44,i=>{b.m.lvl[i]=1;});b.path([[125,58],[104,58]],3,"frost");
    b.warp(124,0,4,1,"ael-escarpas",54,119,"up",{need:"aelora",same:1,vala:1});
    b.warp(63,155,7,1,"frost-encostas",58,2,"down",{same:1}).warp(0,108,1,4,"frost-floresta",117,56,"left",{same:1}).warp(131,112,1,4,"frost-lago",2,53,"right",{same:1});
    b.sign(60,151,["FROSTRINE","Volte antes de anoitecer. Se já anoiteceu, não corra."],"fplaca").sign(59,71,"Norte: Castelo. A placa foi virada ao contrário.","fplaca").sign(8,107,"Oeste: Floresta Gélida","fplaca").sign(122,111,"Leste: Lago Congelado","fplaca");
    // a mata morta aperta a cidade
    const T5=[...PINES,...DARK];b.scatter(T5,0,0,132,44,{dx:2,dy:2,p:.66,test:(x,y)=>x<44||x>88||y<8}).scatter(["pico1","pico0","iceberg1"],2,10,118,32,{dx:9,dy:8,p:.5}).scatter(T5,0,68,8,84,{dx:2,dy:2,p:.7}).scatter(T5,125,68,7,84,{dx:2,dy:2,p:.7}).scatter([...PINES,...DEAD],0,149,132,7,{dx:2,dy:2,p:.6});
    b.scatter(["iceberg0","cristalao0","srock1","cristalao1"],10,70,112,74,{dx:11,dy:9,p:.28}).scatter(DEAD,8,68,116,76,{dx:6,dy:5,p:.3});
    b.npc("coveiro",21,58,["Enterrei todos eles. Depois enterrei a mim, e mesmo assim continuo aqui.","Aqui ninguém cura ninguém. Quem quer viver acende uma fogueira.","Aqueles dois túmulos no canto? Não fui eu. Quem cuida deles não gosta de visita."],{ghost:1,face:"left"}).npc("viuva",107,63,["Todo mundo repetia. Eu também repeti.","Ninguém foi perguntar se era verdade."],{ghost:1,face:"left"}).npc("encapuzado",68,72,["Quatro guardam a porta do trono. Juraram isso em vida, e ninguém avisou que podiam parar.","As salas trocam de lugar. Não confie no caminho de ontem."],{ghost:1,face:"up"}).npc("crianca",55,64,["A princesa cantava para o bebê. Dava para ouvir daqui.","Agora só tem o vento."],{ghost:1,night:1,face:"right"});
    return coleta(b,14);
  };

  /* ===================== Encostas Nevadas ===================== */
  DEF["frost-encostas"]=()=>{
    const b=Maior("frost-encostas",{name:"Encostas Nevadas",region:R,area:"encostas",w:76,h:88,biome:"frost",base:"snow",icy:1,mood:"storm",seed:83,spawn:[38,84],items:9});
    b.level(0,0,5,88,2).level(71,0,5,88,2).level(0,0,76,22,2).level(5,22,66,22,1);b.level(0,82,33,6,2).level(43,82,33,6,2);b.level(0,0,30,6,3).level(48,0,28,6,3);
    b.hill(18,64,11,8,1).hill(58,62,10,8,1).hill(56,34,9,5,2).hill(18,33,9,5,2);
    b.path([[38,87],[38,74],[30,66],[34,54],[38,50],[38,44],[46,36],[40,28],[38,22],[38,0]],3,"frost").path([[32,54],[8,52],[8,72],[24,76],[36,76]],2,"frost").path([[38,48],[62,50],[68,62],[62,76],[40,76]],2,"frost");
    b.climb(64,69,2,1);
    b.stairs(37,44,4,2).stairs(37,22,4,2);
    const cut=(x,y)=>b.climb(x,y,2);
    cut(17,64);cut(57,62);cut(55,34);cut(17,33);
    b.blob(24,48,6,2.4,"ice",.4).blob(52,56,5,3,"ice",.4).blob(30,14,7,4,"ice",.4).blob(54,78,6,2.4,"ice",.4);
    b.tall("ts",18,62,7,4).tall("ts",58,60,6,4).tall("ts",26,30,5,4).tall("ts",48,68,5,4).tall("ts",50,46,5,2).tall("ts",20,16,6,3).tall("ts",54,14,7,4).tall("ts",30,60,4,3).tall("ts",62,70,4,3).tall("ts",56,33,5,3);
    b.ledge(44,54,5,"fdegrau").ledge(12,58,5,"fdegrau").ledge(24,40,6,"fdegrau");
    b.m.boss=[58,12];b.obj("fdolmen",56,10);b.obj("ninho",17,31).act(17,31,{t:"nest"}).obj("bau",60,58).act(60,58,{t:"chest"});
    b.obj("congelado0",43,66).act(43,66,{t:"say",say:["Um Convidado. As roupas não são de lugar nenhum que você conheça."]}).obj("fcarroca",28,72).obj("ossos",31,73).obj("fbarril",30,72).obj("corvo0",29,71,{ghost:1,crow:1}).obj("congelado2",34,26).act(34,26,{t:"say",say:["A mão dele aponta para o sul. Para longe daqui."]}).obj("fbandeira",35,20).obj("fbandeira",41,20).obj("flampiao",35,48).obj("flampiao",42,48).obj("flampiao",35,26).obj("flampiao",42,26);
    b.scatter([...PINES,...DARK],0,0,76,88,{dx:2,dy:2,p:.7,test:(x,y)=>x<6||x>69||y<8||y>80}).scatter([...PINES,"dead1","srock1","srock2"],6,8,64,72,{dx:4,dy:3,p:.34}).scatter(["ice0","srock0","sbush","fstal"],6,8,64,72,{dx:4,dy:3,p:.22}).scatter(["pico0","pico1"],6,8,64,72,{dx:10,dy:8,p:.5}).scatter(["iceberg0","cristalao1","cristalao0"],6,8,64,72,{dx:9,dy:8,p:.42});
    b.sign(41,80,["Sul: Vale dos Ventos","Norte: Frostrine","Alguém apagou o resto com gelo."],"fplaca").sign(41,12,["FROSTRINE ADIANTE"],"fplaca");
    b.barra("sul");b.warp(37,87,3,1,"alta-vale",55,1,"down",{same:1,vala:1}).warp(37,0,3,1,"frostrine",64,153,"up",{same:1});
    b.npc("encapuzado",42,78,["Eu quis ir embora naquela noite. A névoa me trouxe de volta.","Ela traz todo mundo de volta."],{ghost:1}).npc("caseiro",32,46,["Antes, esta estrada vivia cheia. Gente de outros mundos, todo festival.","Os Convidados, como a gente chamava. Diziam que era Arceus quem convidava."],{ghost:1});
    return b.done();
  };

  /* ===================== Floresta Gélida ===================== */
  DEF["frost-floresta"]=()=>{
    const b=Maior("frost-floresta",{name:"Floresta Gélida",region:R,area:"floresta",w:80,h:72,biome:"frost",base:"snow",icy:1,mood:"dark",seed:97,spawn:[76,37],items:9});
    b.level(0,0,80,5,1).level(0,66,80,6,1);
    b.path([[79,37],[62,37],[56,28],[44,26],[40,36],[28,38],[22,28],[10,26]],3,"frost").path([[56,40],[54,52],[40,56],[24,54],[12,46],[12,28]],2,"frost").path([[44,26],[46,14],[62,12],[70,20]],2,"frost").path([[22,28],[24,14],[34,10]],2,"frost").path([[54,52],[68,56],[72,48]],2,"frost");
    b.blob(33,46,6,3.5,"ice",.4).blob(66,28,5,3,"ice",.4).blob(14,14,6,4,"ice",.4).blob(10,56,5,3,"water",.4);
    b.tall("ts",68,45,6,4).tall("ts",50,34,5,4).tall("ts",34,30,5,3).tall("ts",30,18,5,4).tall("ts",16,36,6,4).tall("ts",46,50,6,3).tall("ts",26,60,7,3).tall("ts",56,18,6,3).tall("ts",70,14,4,3).tall("ts",40,16,4,3);
    b.ledge(60,46,5,"fdegrau").ledge(18,48,5,"fdegrau").ledge(48,22,5,"fdegrau");
    // clareira das lápides, no fundo da mata
    b.blob(8,26,6,5,"frost",.4,1);b.m.boss=[7,25];b.obj("fdolmen",6,22);for(const [x,y] of [[3,24],[11,23],[3,29],[12,29]])b.obj(b.pick(GRAVES),x,y);
    b.obj("ninho",70,53).act(70,53,{t:"nest"}).obj("bau",34,8).act(34,8,{t:"chest"});
    b.house("ruina7",58,54,"Uma cabana de lenhador. O machado ainda está fincado na porta.",0);b.obj("ossos",56,56).obj("congelado1",47,30).act(47,30,{t:"say",say:["Um lenhador. Ele se escondeu atrás dos braços."]}).obj("congelado0",20,42).act(20,42,{t:"say",say:["Tem marcas de dedos no gelo. Do lado de fora."]}).obj("anjo",36,54).obj("lapide1",39,54).obj("lapide3",34,54).obj("boneco",44,40).act(44,40,{t:"say",say:["Quem faria um boneco de neve aqui?","Ele não estava virado para o outro lado?"]});
    for(const [x,y] of [[60,34],[43,29],[27,35],[24,24],[52,48],[14,43]])b.obj("flampiao",x,y);for(const [x,y] of [[37,53],[57,55],[12,22],[25,36]])b.obj("corvo0",x,y,{ghost:1,crow:1});
    b.scatter([...DARK,"geada0","geada1","geada2","dead0"],0,0,80,72,{dx:2,dy:2,p:.6}).scatter(["spine0","spine2","geada3","geada0","geada1"],0,0,80,72,{dx:3,dy:3,p:.42}).scatter(["srock2","srock1"],3,6,74,60,{dx:7,dy:6,p:.4}).scatter(["ice0","srock0","sbush"],2,6,76,60,{dx:4,dy:4,p:.2});
    b.sign(74,35,["Oeste: Floresta Gélida","Conte as árvores. Se o número mudar, saia."],"fplaca");
    b.warp(79,36,1,3,"frostrine",1,109,"right",{same:1});
    b.npc("coveiro",37,58,["Estes correram para a floresta. O frio corre mais."],{ghost:1}).npc("crianca",16,24,["Shhh. As árvores estão dormindo."],{ghost:1,face:"down"}).npc("encapuzado",62,40,["Ele apareceu no mesmo festival que o outro. Falava bonito, sorria para todos.","Perguntou baixinho se Arceus aprovava aquele casamento. Só perguntou.","No fim da semana, a cidade inteira já tinha a resposta."],{ghost:1,face:"left"});
    return b.done();
  };

  /* ===================== Lago Congelado ===================== */
  DEF["frost-lago"]=()=>{
    const b=Maior("frost-lago",{name:"Lago Congelado",region:R,area:"lago",w:84,h:70,biome:"frost",base:"snow",icy:1,mood:"mist",seed:109,spawn:[2,35],items:9});
    b.level(0,0,84,6,1).level(78,0,6,70,1).level(0,64,84,6,1);
    b.blob(44,35,31,22,"ice",.25);
    b.path([[0,35],[14,35]],3,"frost").path([[8,35],[10,18],[26,10],[44,10],[62,12],[73,20],[75,36],[72,50],[58,59],[36,60],[16,54],[9,38]],2,"frost");
    // ilhas de neve: param quem escorrega
    for(const [x,y,rx,ry] of [[26,30,3.5,2.6],[38,22,4,2.6],[52,28,3.4,2.6],[60,40,4,3],[44,42,5,3.6],[30,48,3.6,2.6],[50,52,3.4,2.2],[64,26,2.6,2]])b.blob(x,y,rx,ry,"snow",.35);
    b.blob(20,42,3,2,"water",.4).blob(56,46,2.6,1.8,"water",.4).blob(34,34,2.6,1.6,"water",.4).dive(33,33,"frost-fundo",62,8);
    b.tall("ts",16,22,4,4).tall("ts",30,12,6,2.4).tall("ts",56,10,6,2.4).tall("ts",73,29,3,5).tall("ts",70,52,5,4).tall("ts",46,60,6,2.4).tall("ts",22,57,6,2.4).tall("ts",10,46,4,4).tall("ts",44,41,3.4,2).tall("ts",60,40,2.6,2);
    b.m.boss=[44,43];b.obj("iceberg2",38,39).obj("iceberg0",48,41).obj("ninho",60,38).act(60,38,{t:"nest"}).obj("bau",52,27).act(52,27,{t:"chest"});
    b.obj("fcarroca",38,21).obj("congelado0",30,47).act(30,47,{t:"say",say:["Ele patinava. Dá para ver pelo sorriso."]}).obj("congelado2",27,29).act(27,29,{t:"say",say:["Debaixo do gelo, uma sombra enorme passa bem devagar."]}).obj("ossos",50,51).obj("fbarril",13,33).obj("fcaixa",12,33);
    b.house("ruina4",3,31,"Cabana de pesca. As varas estão todas partidas.",2,"frost");
    for(const [x,y] of [[12,33],[12,38],[46,8],[74,46]])if(!b.m.solid[b.K(x,y)])b.obj("flampiao",x,y);
    b.scatter([...PINES,...DARK],0,0,84,70,{dx:2,dy:2,p:.72,test:(x,y)=>y<7||y>63||x>77||(x<4&&(y<30||y>40))}).scatter([...PINES,"dead0","srock1","srock2"],4,7,74,56,{dx:4,dy:3,p:.34,test:(x,y)=>b.m.mat[b.K(x,y)]===MAT.snow&&((x-44)/33)**2+((y-35)/24)**2>1}).scatter(["iceberg1","iceberg0","iceberg2","cristalao1"],13,13,62,44,{dx:7,dy:7,p:.42}).scatter(["cristalao0","ice0"],14,14,60,42,{dx:6,dy:5,p:.3}).scatter(["ice0","sbush","srock0"],4,7,74,56,{dx:4,dy:4,p:.2,test:(x,y)=>b.m.mat[b.K(x,y)]===MAT.snow});
    b.sign(11,40,["Lago Congelado","No gelo você escorrega até bater em alguma coisa. Pense antes de pisar."],"fplaca");
    b.warp(0,34,1,3,"frostrine",130,113,"left",{same:1});
    b.npc("caseiro",10,33,["Abro um buraco no gelo todo dia. Todo dia ele amanhece fechado.","Faz duzentos anos que eu não pesco nada."],{ghost:1}).npc("menino",18,32,["Escorregar ainda é divertido. Mesmo sem sentir frio.","Mesmo sem sentir nada."],{ghost:1}).npc("viuva",38,59,["Toda noite ela atravessa o lago e colhe o gelo mais azul.","Parece a princesa. Mas a princesa deixava pegada."],{ghost:1});
    return b.done();
  };

  /* ===================== por dentro das ruínas ===================== */
  const cf={region:R,biome:"casafria",mat:"fcapacho",floor:"wood",mood:"castle"},neva=(b,L)=>{for(const [x,y,rx,ry] of L)b.blob(x,y,rx,ry,"snow",.6);return b;};
  DEF["frost-casa-a"]=()=>{const b=inn("frost-casa-a","Casa em ruínas",11,10,{sx:5,ret:["frostrine",37,108],...cf});neva(b,[[8,4,2.6,1.8],[2,7,1.6,1.4]]);b.obj("festante",1,3).obj("fmesa",4,6).obj("fbanqueta",3,6).obj("fjanela",5,2).obj("quadro2",7,2).obj("escombro1",9,5).act(4,6,{t:"say",say:["Uma carta que ninguém mandou.","“…a princesa está feliz, mãe. O moço perdeu do Líder três vezes e volta todo dia. Ninguém acha que é pela batalha.”"]});return coleta(b,1);};
  DEF["frost-casa-b"]=()=>{const b=inn("frost-casa-b","Casa em ruínas",11,10,{sx:5,ret:["frostrine",92,110],...cf});neva(b,[[4,5,2.4,1.6],[9,8,1.6,1]]);b.obj("fcama",1,4).obj("fcama",2,4).obj("festante",4,3).obj("fjanela",6,2).obj("escombro0",8,6).obj("escombro2",7,4).obj("congelado1",9,5).act(9,5,{t:"say",say:["Um homem velho abraça um menino. Os dois olham para a porta."]}).act(2,4,{t:"say",say:["O colchão foi virado. Alguém já passou por aqui."]});return coleta(b,1);};
  DEF["frost-casa-c"]=()=>{const b=inn("frost-casa-c","Casa em ruínas",11,10,{sx:5,ret:["frostrine",55,134],...cf});neva(b,[[6,5,2,1.4]]);b.obj("fmesa",4,6).obj("fbanqueta",3,6).obj("fbanqueta",6,6).obj("fcama",9,4).obj("fcama",1,4).obj("quadro2",8,2).obj("congelado1",8,7).act(8,7,{t:"say",say:["Ela segurava uma vela. A chama também congelou."]}).act(4,6,{t:"say",say:["Um diário aberto.","“Hoje fomos todos ao castelo, com tochas. O homem do festival disse que era a vontade de Arceus.”","“Ele ficou atrás. Só olhando.”"]}).act(5,6,{t:"say",say:["A última página tem uma linha só.","“O menino não chorou. Ela sim. E aí começou a nevar.”"]}).obj("bau",1,8).act(1,8,{t:"chest"});return coleta(b,1);};
  DEF["frost-capela"]=()=>{const b=inn("frost-capela","Capela de Arceus",15,14,{sx:7,ret:["frostrine",108,61],region:R,biome:"castelo",mat:"fcapacho",floor:"slab",mood:"castle"});b.fill(7,4,1,9,"carpet",1);for(const y of [7,9,11])b.obj("fmesa",3,y).obj("fmesa",10,y);b.obj("anjo",7,5).obj("candelabro",5,5).obj("candelabro",9,5).obj("vitral",3,2).obj("vitral",11,2).obj("candelabro",1,12).obj("candelabro",13,12).npc("viuva",5,8,["Pedi perdão tantas vezes que esqueci as palavras.","Arceus não responde. Acho que nunca respondeu."],{ghost:1,face:"up"});for(const x of [7,8])b.act(x,5,{t:"say",say:["Um decreto pregado no altar, com muitas assinaturas.","“Unir o sangue do gelo ao de um Convidado ofende Arceus.”","A primeira assinatura foi raspada. Fundo, com unhas."]});return coleta(b,1);};

  /* ===================== o castelo: um labirinto que muda =====================
     5 × 5 salas. As passagens saem de um sorteio com semente (root.hhFrostSemente): a mesma para todo o grupo, nova
     de tempos em tempos. A entrada e o vestíbulo do trono têm lugar certo; as quatro salas dos guardiões ficam longe. */
  const NX=5,NY=5,CW=16,CH=15,GUARDA=[["aegislash-shield","Sala de Armas"],["chandelure","Salão de Baile"],["dusknoir","Cripta"],["avalugg","Jardim de Gelo"]];
  function labirinto(sem){
    const G2=root.hhWorldGround||require("./world-ground-v8.js"),r=G2.rng(sem*7919+17),N=NX*NY,ini=(NY-1)*NX+2,topo=2,por=Array.from({length:N},()=>new Set()),viz=i=>{const x=i%NX,y=i/NX|0,o=[];if(x)o.push(i-1);if(x<NX-1)o.push(i+1);if(y)o.push(i-NX);if(y<NY-1)o.push(i+NX);return o;};
    const v=new Set([ini]),P=[ini];while(P.length){const a=P[P.length-1],L=viz(a).filter(q=>!v.has(q)&&(a!==topo));if(!L.length){P.pop();continue;}const c=L[Math.floor(r()*L.length)];por[a].add(c);por[c].add(a);v.add(c);P.push(c);}
    if(v.size<N)for(let i=0;i<N;i++)if(!v.has(i)){const c=viz(i).find(q=>v.has(q)&&q!==topo);por[i].add(c);por[c].add(i);v.add(i);}
    for(let k=0;k<3;k++){const a=Math.floor(r()*N),L=viz(a).filter(q=>!por[a].has(q)&&q!==topo);if(a!==topo&&L.length){const c=L[Math.floor(r()*L.length)];por[a].add(c);por[c].add(a);}}
    const D=Array(N).fill(-1);D[ini]=0;const F=[ini];while(F.length){const a=F.shift();for(const c of por[a])if(D[c]<0){D[c]=D[a]+1;F.push(c);}}
    const L=[...Array(N).keys()].filter(i=>i!==ini&&i!==topo).map(i=>({i,p:(por[i].size===1?6:0)+D[i]+r()*2})).sort((a,c)=>c.p-a.p),g=[];for(const q of L){if(g.length<4&&g.every(z=>Math.abs(z%NX-q.i%NX)+Math.abs((z/NX|0)-(q.i/NX|0))>1))g.push(q.i);}for(const q of L)if(g.length<4&&!g.includes(q.i))g.push(q.i);
    const T=["jantar","biblioteca","quarto","galeria","arsenal","espelhos","musica","adega","quarto","biblioteca","galeria","estufa","jantar","vazia","espelhos","adega","musica","vazia","arsenal"];for(let i=T.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[T[i],T[j]]=[T[j],T[i]];}
    const tipo={};let k=0;for(let i=0;i<N;i++)tipo[i]=i===ini?"entrada":i===topo?"vestibulo":g.includes(i)?"guarda":T[k++%T.length];
    return {por,tipo,g,ini,topo,D};
  }
  DEF["frost-castelo"]=()=>{
    const sem=root.hhFrostSemente||1,Z=labirinto(sem),w=NX*CW,h=NY*CH+4,b=Builder("frost-castelo",{name:"Castelo de Frostrine",region:R,area:"castelo",w,h,biome:"castelo",base:"void",kind:"in",mood:"castle",seed:131+sem%997,spawn:[40,h-3],items:10}),m=b.m,r=b.r,say=(x,y,t)=>b.act(x,y,{t:"say",say:[].concat(t)});
    b.level(0,0,w,h,1,2);m.semfio=1;m.semMapa=1;m.muda=1;m.salas=[];
    const abre=(x,y,a,c,mat="slab")=>{b.each(x,y,a,c,i=>{m.lvl[i]=0;});b.fill(x,y,a,c,mat);},vao=(x,y,a,c)=>b.each(x,y,a,c,i=>{m.lvl[i]=0;m.mat[i]=MAT.slab;b.keep[i]=1;});
    for(let i=0;i<NX*NY;i++){const X=(i%NX)*CW,Y=(i/NX|0)*CH;abre(X+1,Y+1,CW-2,CH-2);}
    // passagens: de cima para baixo, 2 casas de largura; de lado, 4 linhas (2 são a parede de cima)
    for(let i=0;i<NX*NY;i++){const X=(i%NX)*CW,Y=(i/NX|0)*CH;for(const c of Z.por[i]){if(c===i+1)vao(X+CW-1,Y+6,2,5);if(c===i+NX)vao(X+7,Y+CH-1,2,4);}}
    const livre=(x,y)=>!m.solid[b.K(x,y)]&&!b.keep[b.K(x,y)],poe=(n,x,y,t)=>{if(!livre(x,y))return;b.obj(n,x,y);if(t)say(x,y,t);};
    const cand=(X,Y)=>{for(const [x,y] of [[X+2,Y+4],[X+13,Y+4],[X+2,Y+12],[X+13,Y+12]])poe("candelabro",x,y);};
    for(let i=0;i<NX*NY;i++){
      const X=(i%NX)*CW,Y=(i/NX|0)*CH,k=Z.tipo[i];b.each(X+6,Y+3,4,CH-4,q=>{if(Z.por[i].has(i-NX)||Z.por[i].has(i+NX)||k==="entrada"||k==="vestibulo")b.keep[q]=1;});b.each(X+1,Y+8,CW-2,3,q=>{if(Z.por[i].has(i-1)||Z.por[i].has(i+1))b.keep[q]=1;});
      for(const x of [3,12])b.obj("frvitral",X+x,Y+1);const L=(n,q,t)=>q.forEach(([x,y],j)=>poe(n,X+x,Y+y,t?.[j]));
      m.salas.push({i,x:X,y:Y,k});
      if(k==="entrada"){for(const y of [5,12])L("fpilar",[[3,y],[12,y]]);L("armadura",[[4,4],[11,4]]);L("congelado0",[[2,8]],["Um guarda do castelo. Ele abriu o portão para a multidão."]);L("congelado2",[[13,8]],["Uma criada. Ela corria com um cobertor de bebê nos braços."]);cand(X,Y);}
      else if(k==="vestibulo"){b.obj("frporta",X+6,Y+3);for(let q=0;q<4;q++){const c=b.K(X+6+q,Y+3);if(q===1||q===2){m.solid[c]=0;m.warps.set(c,{to:"frost-trono",x:9+q,y:19,face:"up",door:1,trono:1});b.keep[b.K(X+6+q,Y+4)]=1;}}L("fpilar",[[3,6],[12,6],[3,12],[12,12]]);cand(X,Y);L("cristalao1",[[2,9]]);L("cristalao0",[[11,9]]);m.porta=[X+6,Y+3];}
      else if(k==="guarda"){const g=Z.g.indexOf(i),n=GUARDA[g];const gx=X+7,gy=Y+6;m.guardas=m.guardas||[];m.guardas.push([gx,gy,g,n[0],n[1]]);b.each(gx-1,gy-1,4,4,q=>b.keep[q]=1);for(const q of [0,1])b.act(gx+q,gy,{t:"guarda",g});for(const q of [0,1])m.solid[b.K(gx+q,gy)]=1;
        L(["armadura","candelabro","esquife","cristalao0"][g],g===2?[[2,5],[4,5],[11,5],[13,5],[2,12],[12,12]]:g===3?[[2,5],[12,5],[2,12],[12,12]]:[[2,4],[4,4],[11,4],[13,4],[2,12],[13,12]]);if(g===3)b.blob(X+7.5,Y+8,6,4,"snow",.4);else b.fill(X+4,Y+5,8,7,"carpet");}
      else if(k==="jantar"){L("fmesa",[[3,6],[5,6],[10,6],[12,6]],["A mesa do banquete do festival. Tem um lugar marcado: “Convidado de honra”.",["Um cartão embaixo do prato.","“Para a minha filha, que ganhou dele antes de mim.”"]]);L("fbanqueta",[[3,8],[5,8],[10,8],[12,8]]);L("congelado1",[[13,12]],["O mordomo. Alguém limpa a neve dos ombros dele, todo dia."]);cand(X,Y);}
      else if(k==="biblioteca"){L("festante",[[1,4],[3,4],[11,4],[13,4],[2,12],[4,12],[10,12],[12,12]],[["“Dos Convidados”: gente de outras linhas do tempo, chamada a Elysius para o festival.","“Vêm aprender o verdadeiro caminho. Alguns ficam.”"],["“Do corpo e do tipo”: quem vive ao lado de um tipo acaba mudando com ele.","“Há quem respire debaixo d’água. Há quem tenha a pele dura como pedra. O gelo leva mais tempo. E cobra mais.”"],"Um livro de canções de ninar, com uma fita marcando a página.",["Registro do Ginásio de Frostrine.","“Derrota. Derrota. Derrota. Hoje ele trouxe flores. Não eram para mim.”"]]);L("fmesa",[[11,7]],[["O diário de alguém, com letra bonita.","“Ela não sai do meu lado. Congela a água do banho e ri. Acho que gosta mais do bebê do que de mim.”","Embaixo, o desenho de uma Froslass."]]);}
      else if(k==="quarto"){L("fcama",[[2,5],[3,5],[12,5]],["Uma cama pequena, feita. Os lençóis foram trocados hoje.","Um berço. Um móbile de flocos gira devagar, sem vento."]);L("festante",[[4,4]]);L("boneco",[[13,12]],["Um boneco de neve no quarto. Nunca derreteu."]);L("candelabro",[[10,4],[2,12]]);}
      else if(k==="galeria"){L("anjo",[[2,6],[12,6],[2,12],[12,12]]);b.obj("frretrato",X+5,Y+1);b.obj("frlider",X+10,Y+1);say(X+5,Y+2,["O retrato de uma família: a princesa, um homem com roupas de outro mundo e um bebê.","Alguém riscou os rostos dos dois. Outra pessoa tentou consertar, com gelo."]);say(X+10,Y+2,"O retrato do Líder de Ginásio de Frostrine, com a filha no ombro. Os dois têm o mesmo sorriso.");}
      else if(k==="arsenal"){L("armadura",[[2,4],[4,4],[11,4],[13,4],[2,12],[13,12]],["A armadura vira a cabeça quando você passa. Bem devagar."]);L("fbarril",[[3,12],[12,12]]);}
      else if(k==="espelhos"){for(const x of [2,5,10,13])b.obj("quadro2",X+x,Y+1);L("fpilar",[[4,6],[11,6],[4,12],[11,12]]);m.espelho=m.espelho||[];m.espelho.push([X+7,Y+9]);}
      else if(k==="musica"){L("piano",[[3,6]],["Uma tecla afunda sozinha. A nota demora a sumir."]);L("congelado0",[[11,6]],["Um casal. Tentaram sair pela porta dos fundos."]);L("congelado1",[[12,6]],["Um casal. Tentaram sair pela porta dos fundos."]);cand(X,Y);}
      else if(k==="adega"){L("fbarril",[[1,4],[2,4],[3,4],[12,4],[13,4],[2,12],[13,12]]);L("fcaixa",[[4,4],[11,4],[3,12]]);L("bau",[[12,12]]);if(!m.acts.has(b.K(X+12,Y+12))&&m.solid[b.K(X+12,Y+12)])b.act(X+12,Y+12,{t:"chest"});}
      else if(k==="estufa"){b.blob(X+7.5,Y+8,6,4,"snow",.5);L("geada2",[[2,6],[11,12]]);L("geada0",[[12,6],[2,12]]);L("cristalao0",[[4,12]]);}
      else {L("escombro2",[[2,6],[11,12]]);L("escombro0",[[12,5],[4,12]]);L("ossos",[[13,11]]);}
      if(!["entrada","vestibulo","guarda"].includes(k)){b.tall("mist",X+4,Y+9+r()*2,3,2.6).tall("mist",X+11,Y+7+r()*3,3,2.6);}
    }
    // saída
    vao(39,h-5,4,5);b.fill(39,h-5,3,5,"carpet",1);b.obj("fcapacho",39,h-2).obj("fcapacho",40,h-2);b.warp(39,h-1,2,1,"frostrine",65,51,"down");
    m.ghosts=[];return coleta(b,3);
  };
  /* a sala do trono: só abre depois dos quatro guardiões */
  DEF["frost-trono"]=()=>{
    const Z=labirinto(root.hhFrostSemente||1),b=Builder("frost-trono",{name:"Sala do Trono",region:R,w:22,h:22,biome:"castelo",base:"void",kind:"in",mood:"castle",seed:137,spawn:[10,19],items:0}),m=b.m;m.semMapa=1;b.level(0,0,22,22,1,2);b.each(1,1,20,20,i=>{m.lvl[i]=0;});b.fill(1,1,20,20,"slab").fill(8,1,6,20,"carpet",1);m.semfio=1;
    b.obj("frtrono",8,5);
    // atrás do trono: gelo fechado até a Froslass cair
    if(root.hhFrostValeria){b.each(15,0,2,3,i=>{m.lvl[i]=0;m.mat[i]=MAT.carpet;b.keep[i]=1;});b.warp(15,0,2,1,"frost-jardim",20,34,"up",{same:1});b.obj("jbranca1",14,4,{ghost:1}).obj("jazul0",17,4,{ghost:1}).obj("jazul2",14,5,{ghost:1});}
    else{b.obj("cristalao1",14,3);for(const x of [14,15,16])b.act(x,3,{t:"say",say:["Uma parede de gelo, mais limpa que as outras.","Do outro lado tem luz. E um cheiro leve de flores."]});}
    for(const x of [2,5,19])b.obj("frvitral",x,1);for(const y of [7,12,17])b.obj("fpilar",4,y).obj("fpilar",17,y);for(const [x,y] of [[7,8],[14,8],[7,14],[14,14]])b.obj("candelabro",x,y);b.obj("iceberg0",1,6).obj("iceberg0",18,6).obj("cristalao1",1,12).obj("cristalao1",18,12).obj("armadura",6,18).obj("armadura",15,18).obj("congelado0",2,17).obj("congelado2",19,17);
    if(!root.hhFrostValeria)b.npc("valeria_fria",10,7,["…"],{nm:"Valeria Hiemys",gin:"nevasca",face:"down",look:["down"]});
    b.obj("fcapacho",10,20).obj("fcapacho",11,20);const X=(Z.topo%NX)*CW;b.each(10,21,2,1,i=>{m.lvl[i]=0;m.mat[i]=MAT.carpet;});b.warp(10,21,2,1,"frost-castelo",X+7,4,"down");return b.done();
  };
  /* ===================== o jardim atrás do trono =====================
     A Valeria de verdade dorme no coreto de mármore. Aqui não neva e não tem emboscada. */
  DEF["frost-jardim"]=()=>{
    const b=Builder("frost-jardim",{name:"Jardim Escondido",region:R,w:41,h:37,biome:"jardim",base:"snow",kind:"in",mood:"jardim",seed:211,spawn:[20,34],items:0}),m=b.m;m.semfio=1;
    b.level(0,0,41,6,1).level(0,0,4,37,1).level(37,0,4,37,1).level(0,34,18,3,1).level(23,34,18,3,1);
    b.blob(20,20,17,13.5,"grass",.16);b.blob(20,19,11,7.5,"slab",.05,1).fill(19,24,3,13,"slab",1);b.path([[11,19],[7,19],[7,10],[20,9],[33,10],[33,19],[30,19]],2,"frost");
    b.obj("jcoreto",17,19);for(const x of [19,20,21])b.act(x,19,{t:"valeria"});
    // colunata da entrada e em volta do coreto
    for(const y of [27,30,33])b.obj("jcoluna",17,y).obj("jcoluna",23,y);for(const [x,y,q] of [[11,15,0],[29,15,1],[11,24,1],[29,24,0]])b.obj(q?"jcoluna1":"jcoluna",x,y);
    b.obj("jcant0",13,26).obj("jcant1",25,26).obj("jcant1",12,13).obj("jcant0",26,13).obj("jbanco",13,22).obj("jbanco",26,22);
    for(const [x,y,k] of [[8,14,0],[32,14,1],[9,24,1],[31,25,0],[14,10,1],[26,10,0],[8,30,0],[32,31,1],[13,31,1],[27,31,0]])b.obj("jarvore"+k,x,y);
    for(const [x,y] of [[16,23],[24,23],[10,11],[30,11]])b.obj("flampiao",x,y);b.obj("cristalao0",5,8).obj("cristalao1",33,8).obj("iceberg1",3,5).obj("iceberg2",33,5).obj("iceberg0",17,5);
    b.scatter(["spine0","spine1","spine2"],0,0,41,5,{dx:2,dy:2,p:.6});
    // mantos de flor: brancos de um lado, azuis do outro, misturados perto dela; tufos soltos fecham as falhas
    const r=b.r,ok=(x,y)=>{const i=b.K(x,y);return x>3&&x<37&&y>7&&y<34&&!m.solid[i]&&!b.keep[i]&&m.mat[i]===MAT.grass&&!m.acts.has(i);},P=[];
    for(let q=0;q<2600;q++){const x=4+Math.floor(r()*32),y=8+Math.floor(r()*25);if(!ok(x,y)||!ok(x+1,y)||!ok(x,y-1)||!ok(x+1,y-1)||P.some(z=>Math.abs(z[0]-x)<2.4&&Math.abs(z[1]-y)<1.6))continue;P.push([x,y]);const perto=Math.hypot(x-20,y-20)<11.5;b.obj("jmanto"+((perto&&r()<.5?4:x<20?0:2)+(r()<.5?1:0)),x,y,{ghost:1,dy:-Math.floor(r()*11)});}
    for(let q=0;q<420;q++){const x=4+Math.floor(r()*33),y=8+Math.floor(r()*26);if(!ok(x,y)||P.some(z=>z[1]===y&&(z[0]===x||z[0]+1===x)))continue;P.push([x,y]);b.obj((x<20?"jbranca":"jazul")+Math.floor(r()*3),x,y,{ghost:1,dy:-Math.floor(r()*12)});}
    if(root.hhFrostAcordou)b.npc("valeria",20,21,["…"],{nm:"Valeria Hiemys",gin:"nevasca",face:"down",look:["down"]});
    b.warp(19,36,3,1,"frost-trono",15,2,"down",{same:1,oculto:1});return b.done();
  };
  root.hhFrostMapa={labirinto,GUARDA,NX,NY,CW,CH};
  if(typeof module!=="undefined")module.exports=DEF;
})(typeof window!=="undefined"?window:globalThis);
