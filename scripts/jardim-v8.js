/* ============================================================
   V8 — Catálogo do lado de fora do Chalé: caminhos, cercas, árvores,
   enfeites e coberturas abertas. Só dados: quem monta é o sitio-v8.js.
   s = sprite · r = sprites ao girar · w,d = quadrados · path = chão ·
   f = cerca que se emenda · flat = no chão, dá para pisar · cov = cobertura
   (só os postes ocupam lugar) · tree = árvore · c = custo · col = cor inicial
   seat = lugares de sentar [x,y a partir da ponta de baixo à esquerda, lado, altura]
   ============================================================ */
(function(root){
  "use strict";
  const m=(madeira,pedra,fibra)=>{const o={};if(madeira)o.madeira=madeira;if(pedra)o.pedra=pedra;if(fibra)o.fibra=fibra;return o;},p=(n,c={})=>({n,c,path:1}),t=(n,s,q=1)=>({n,c:{pinha:q},tree:s,s}),cv=(n,c,col)=>({n,c,cov:1,...(col?{col}:{})});
  const RED="#e0484a",BLU="#4f8de8",GRE="#4fae5c",YEL="#f2b83a",TEA="#3fb8b0",PIN="#f08ac0",VIO="#9a62e0",ORA="#f08a3a";
  const ITEMS={
    o_careia:p("Areia"),o_ccascalho:p("Cascalho",m(0,1)),o_cpassos:p("Pedras soltas",m(0,1)),o_chexa:p("Lajotas",m(0,2)),o_cmarmore:p("Mármore",m(0,3)),o_cxadrez:p("Xadrez",m(0,3)),o_cespinha:p("Espinha de peixe",m(0,2)),o_cdeck:p("Deck escuro",m(1)),o_ctapete:p("Tapete vermelho",m(0,0,2)),o_cflorida:p("Grama florida",m(0,0,1)),o_cfolhas:p("Folhas secas",m(0,0,1)),o_cneve:p("Neve fofa"),o_criacho:p("Riacho raso",m(0,2)),o_agua:{n:"Piscina livre",c:m(0,2),path:1,nada:1},o_ccristal:p("Cristal",m(0,4)),
    o_picket:{n:"Cerca branca",c:m(1),f:1},o_wall:{n:"Mureta de pedra",c:m(0,2),f:1},o_brickwall:{n:"Mureta de tijolo",c:m(0,2),f:1},o_hedge:{n:"Cerca viva",c:m(0,0,2),f:1},o_bamboofence:{n:"Cerca de bambu",c:m(1,0,1),f:1},o_ropefence:{n:"Cerca de corda",c:m(1,0,1),f:1},
    t_macieira:t("Macieira","o_tmacieira"),t_limoeiro:t("Limoeiro","o_tlimoeiro"),t_cerejeira:t("Cerejeira","o_tcerejeira",2),t_ipe:t("Ipê-amarelo","o_tipe",2),t_jacaranda:t("Jacarandá","o_tjacaranda",2),t_roxa:t("Quaresmeira","o_troxa",2),t_bordo:t("Bordo vermelho","o_tbordo",2),t_carvalho:t("Carvalho","o_tcarvalho",2),t_salgueiro:t("Salgueiro","o_tsalgueiro",2),t_betula:t("Bétula","o_tbetula"),t_palmeira:t("Palmeira","o_tpalmeira"),t_cipreste:t("Cipreste","o_tcipreste"),t_pinheiro:t("Pinheiro","pine0"),t_pinheirao:t("Pinheiro alto","pine2"),t_natal:t("Pinheiro grande","o_tnatal",2),t_azul:t("Abeto-azul","o_tazul",2),t_neve:t("Pinheiro nevado","o_tneve",2),t_seca:t("Árvore seca","o_tseca"),t_folha:t("Árvore comum","tree0"),t_clara:t("Árvore clara","tree1"),t_outono:t("Árvore de outono","tree2"),t_rosa:t("Árvore rosa","tree3"),t_fruta:t("Árvore de frutas","tree4"),
    o_flowerbed:{n:"Canteiro",c:m(3,0,4),w:2,col:PIN},o_topball:{n:"Topiaria redonda",c:m(0,2,4),col:"#c8784c"},o_topspiral:{n:"Topiaria espiral",c:m(0,2,5),col:"#c8784c"},o_lavender:{n:"Lavanda",c:m(0,0,4)},o_bamboogrove:{n:"Bambuzal",c:m(2,0,4)},o_bigcactus:{n:"Cacto",c:m(0,0,5)},o_giantmush:{n:"Cogumelos gigantes",c:m(0,0,8),w:2,col:RED},o_vinepost:{n:"Parreira",c:m(4,0,5)},o_waterlily:{n:"Bacia de vitória-régia",c:m(0,5,2)},o_wheelbarrow:{n:"Carrinho florido",c:m(6,0,4),w:2,col:TEA},o_wagonwheel:{n:"Roda de carroça",c:m(5,0,2)},o_pumpkins:{n:"Abóboras",c:m(0,0,5)},
    o_picnic:{n:"Mesa de piquenique",c:m(10,0,2),w:3,d:2,col:RED,r:["o_picnic","o_picnic_s"],rw:[[3,2],[2,2]],seat:[[[0,0,"up",-3],[1,0,"up",-3],[2,0,"up",-3]],[[0,0,"right",3],[1,0,"left",3],[0,1,"right",3],[1,1,"left",3]]]},
    o_lounger:{n:"Espreguiçadeira",c:m(4,0,4),w:1,d:2,col:BLU,r:["o_lounger","o_lounger_s"],rw:[[1,2],[2,1]],bed:1},o_parasol:{n:"Guarda-sol",c:m(3,0,4),col:RED},o_parasolset:{n:"Mesa com guarda-sol",c:m(8,0,6),w:3,col:YEL,seat:[[[0,0,"right",3],[2,0,"left",3]]]},o_logbench:{n:"Banco de tronco",c:m(5),w:2,seat:1},o_stonebench:{n:"Banco de pedra",c:m(0,8),w:2,seat:1},o_blanket:{n:"Toalha de piquenique",c:m(0,0,5),w:2,d:2,flat:1,col:RED,chao:"cross"},o_beachtowel:{n:"Toalha de praia",c:m(0,0,3),w:1,d:2,flat:1,col:TEA,chao:"reto"},o_tireswing:{n:"Balanço de pneu",c:m(6,0,2),seat:[[[0,0,"down",3]]]},o_hottub:{n:"Ofurô",c:m(16,6),w:2,d:2,seat:[[[0,0,"down",3],[1,0,"down",3],[0,1,"down",30],[1,1,"down",30]]]},
    o_caldron:{n:"Caldeirão",c:m(4,6),fire:[12,-6]},o_torch:{n:"Tocha",c:m(3),fire:[12,-38],luz:1},o_stonelamp:{n:"Lanterna de pedra",c:m(0,8),luz:1},o_lamppost2:{n:"Poste de três globos",c:m(0,10),luz:1},o_jarlights:{n:"Potes de luz",c:m(1,2),luz:1},o_stringlights:{n:"Varal de luzes",c:m(6,0,6),w:4,gap:1,luz:1},o_bigcrystal:{n:"Cristal gigante",c:m(0,20),w:2,col:"#8ad8f8",glow:1},
    o_fountain:{n:"Chafariz",c:m(0,30),w:2,d:2,agua:1},o_cascade:{n:"Cascata",c:m(0,45),w:3,d:2,agua:1},o_pump:{n:"Bomba d'água",c:m(3,8),col:GRE,agua:1},o_waterbarrel:{n:"Barril de água",c:m(6),agua:1},o_wishwell:{n:"Poço dos desejos",c:m(10,16),w:2,col:RED},o_kidpool:{n:"Piscininha",c:m(0,0,14),sz:[[2,2],[3,3],[4,4]],cz:[1,1,2],sn:["","Média","Grande"],flat:1,col:YEL,nada:1},o_pool:{n:"Piscina",c:m(0,70),sz:[[4,3],[6,4],[9,6],[13,9]],cz:[1,1,2,4],sn:["","Média","Grande","Enorme"],s:"o_salvavidas",flat:1,nada:1},
    o_boia:{n:"Boia",c:m(0,0,4),col:RED,nagua:1,seat:[[[0,0,"down",6]]]},o_patoboia:{n:"Boia de pato",c:m(0,0,8),w:2,nagua:1,seat:[[[0,0,"down",6]]]},o_colchao:{n:"Colchão inflável",c:m(0,0,7),w:2,col:PIN,nagua:1,deita:1},
    o_trampolim:{n:"Trampolim",c:m(6,10),w:1,d:2,col:BLU},o_toboagua:{n:"Toboágua",c:m(10,24),w:3,d:2,col:ORA},o_salvavidas:{n:"Cadeira de salva-vidas",c:m(12),col:RED,seat:[[[0,0,"down",6]]]},
    o_slide:{n:"Escorregador",c:m(12),w:2,d:2,col:YEL},o_seesaw:{n:"Gangorra",c:m(8),w:3,col:GRE,seat:[[[0,0,"right",3],[2,0,"left",3]]]},o_sandbox:{n:"Caixa de areia",c:m(6,4),w:2,d:2,flat:1,col:BLU,chao:"floor"},o_climber:{n:"Trepa-trepa",c:m(0,12),w:2,col:RED},o_hoopost:{n:"Cesta de basquete",c:m(4,4)},o_goal:{n:"Gol",c:m(8,0,6),w:3},o_target:{n:"Alvo",c:m(5,0,3)},o_kite:{n:"Pipa",c:m(1,0,4),col:BLU},
    o_wmill:{n:"Cata-vento de fazenda",c:m(14,4),col:RED},o_pinwheel:{n:"Cata-vento",c:m(1,0,2),col:PIN},o_flagpole:{n:"Bandeira",c:m(4,2,4),col:RED},o_signpost:{n:"Placa de direções",c:m(5),col:TEA,ler:1},o_mailboxes:{n:"Caixas de correio",c:m(5),col:RED},o_birdhouse:{n:"Casa de passarinho",c:m(4),col:YEL},o_flamingo:{n:"Flamingo",c:m(0,0,4)},o_totem:{n:"Totem",c:m(10),col:TEA},o_stoneface:{n:"Rosto de pedra",c:m(0,14)},o_sundial:{n:"Relógio de sol",c:m(0,10)},o_snowman:{n:"Boneco de neve",c:m(1,0,2),col:RED},o_firewood:{n:"Lenha",c:m(8),w:2},o_cratepile:{n:"Caixotes",c:m(8),w:2},o_rocks:{n:"Pedra decorativa",c:m(0,6),w:2},o_boulder:{n:"Rochedo",c:m(0,16),w:3,d:2},
    tenda:cv("Tenda de acampamento",m(8,0,10),RED),abrigo:cv("Abrigo de madeira",m(18)),quiosque:cv("Quiosque de palha",m(12,0,16)),varanda:cv("Varanda",m(20,6)),coreto:cv("Coreto",m(16,16),TEA),pergola:cv("Pérgola florida",m(16,4,12),PIN),festa:cv("Tenda de festa",m(10,0,20),"#c86ae0"),vidro:cv("Pavilhão de vidro",m(6,30))
  };
  for(const k in ITEMS)if(!ITEMS[k].s&&!ITEMS[k].cov)ITEMS[k].s=ITEMS[k].r?ITEMS[k].r[0]:k;
  const L=s=>s.split(" "),CATS=[
    ["chao","Caminhos",L("cterra cpedra ctabua ctijolo o_careia o_ccascalho o_cpassos o_chexa o_cespinha o_cmarmore o_cxadrez o_cdeck o_ctapete o_cflorida o_cfolhas o_cneve o_criacho o_ccristal")],
    ["cerca","Cercas",L("cerca portao o_picket o_wall o_brickwall o_hedge o_bamboofence o_ropefence arcoflor")],
    ["cobre","Coberturas",L("tenda abrigo quiosque varanda coreto pergola festa vidro")],
    ["arv","Árvores",["muda",...Object.keys(ITEMS).filter(k=>ITEMS[k].tree)]],
    ["flor","Plantas",L("flor0 flor1 flor2 flor3 girassol bush0 bush2 vaso o_flowerbed o_topball o_topspiral o_lavender o_vinepost o_bamboogrove o_bigcactus o_giantmush o_waterlily o_wheelbarrow o_wagonwheel o_pumpkins")],
    ["sentar","Descanso",L("banco mesa o_logbench o_stonebench o_picnic o_parasolset o_parasol o_lounger o_blanket o_beachtowel o_tireswing o_hottub")],
    ["luz","Luzes",L("lampiao fogueira o_torch o_stonelamp o_lamppost2 o_jarlights o_stringlights o_caldron o_bigcrystal")],
    ["pisc","Piscina",L("o_agua o_pool o_kidpool o_boia o_patoboia o_colchao o_trampolim o_toboagua o_salvavidas o_parasol o_lounger o_beachtowel")],
    ["agua","Água",L("fonte o_fountain o_cascade o_pump o_waterbarrel o_wishwell")],
    ["brinca","Diversão",L("o_slide o_seesaw o_climber o_sandbox o_hoopost o_goal o_target o_kite")],
    ["deco","Enfeites",L("placa o_signpost o_mailboxes o_flagpole o_pinwheel o_wmill o_birdhouse o_flamingo o_totem o_stoneface o_sundial o_snowman barril feno o_firewood o_cratepile o_rocks o_boulder")],
    ["util","Úteis",L("aspersor espantalho cerca portao lampiao")]];
  const SIZE=[[3,2],[4,3],[6,4]],SN=["Pequena","Média","Grande"],SM_=[1,2,3];
  const COLORS=["#e0484a","#f08a3a","#f2b83a","#4fae5c","#3fb8b0","#4f8de8","#9a62e0","#f08ac0","#8a6248","#f0ece4","#4a4f68"];
  /* medidas de uma peça salva: cobertura tem tamanho (z), móvel que gira tem r */
  function dim(b,v){if(!b)return [1,1];if(b.cov)return SIZE[v?.z|0]||SIZE[0];if(b.sz)return b.sz[v?.z|0]||b.sz[0];if(b.rw)return b.rw[v?.r|0]||b.rw[0];return [b.w||1,b.d||1];}
  /* onde ficam os postes: os quatro cantos */
  const posts=(x,y,w,d)=>[[x,y],[x+w-1,y],[x,y-d+1],[x+w-1,y-d+1]];
  const cost=(b,z=0)=>b.cov||b.cz?Object.fromEntries(Object.entries(b.c).map(([k,n])=>[k,n*((b.cz||SM_)[z]||1)])):b.c;
  /* quadrados de um traço: livre e reta em linha, área cheia (ou só a borda, para cerca) */
  function line(a,b){const o=[],n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));for(let i=0;i<=n;i++)o.push([Math.round(a[0]+(b[0]-a[0])*(n?i/n:0)),Math.round(a[1]+(b[1]-a[1])*(n?i/n:0))]);return o;}
  function area(a,b,edge){const o=[],x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(!edge||x===x0||x===x1||y===y0||y===y1)o.push([x,y]);return o;}
  function fat(L,n){if(n<2)return L;const s=new Set(),o=[],a=-Math.floor((n-1)/2);for(const [x,y] of L)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=(x+a+i)+","+(y+a+j);if(!s.has(k)){s.add(k);o.push([x+a+i,y+a+j]);}}return o;}
  const API={ITEMS,CATS,SIZE,SN,COLORS,dim,posts,cost,line,area,fat};
  root.hhJardim=API;if(typeof module!=="undefined"&&module.exports)module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
