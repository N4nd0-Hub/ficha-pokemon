/* Mundo — lugares secretos debaixo d'água. Só quem tem um Pokémon com Dive chega aqui:
   surfando até a água funda e descendo. A coluna de luz leva de volta à superfície. */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const {Builder}=root.hhWorldBuilder||require("./world-builder-v8.js"),M=(root.hhWorldGround||require("./world-ground-v8.js")).MAT;
  if(node&&!root.hhWorldDefs?.["neo-porto"])require("./world-maps-typhon.js");
  const DEF=root.hhWorldDefs,say=s=>({t:"say",say:[].concat(s)});
  const CORAL=["coral00","coral01","coral02","coral10","coral11","coral12","coral22","coral31"],ALGA=["alga0","alga1","alga2"];
  /* caverna alagada: tudo é parede até abrir as salas; a entrada fica em cima, sob a luz */
  function fundo(id,name,region,types,o,f){DEF[id]=()=>{const w=o.w||62,h=o.h||50,b=Builder(id,{name,region,area:o.area||"fundo",w,h,biome:o.biome||"mar",base:"rocktop",kind:"out",seed:o.seed,spawn:[o.x||31,8],items:o.items||8,mood:"sea"});
    b.m.types=types;b.m.fundo=1;b.level(0,0,w,h,1);b.room(o.x||31,9,8,5,"sand");b.each((o.x||31)-2,6,5,4,i=>{b.keep[i]=1;}).beam((o.x||31)-1,6,...o.up);if(o.esc)b.tunnel([[o.x,9],[o.x,20]],7,"sand");f(o.esc?maior(b,o.esc):b);if(o.esc&&b.m.boss){b.m.boss=b.m.boss.map(v=>Math.round(v*o.esc));b.keep[b.K(...b.m.boss)]=1;}
    const seca=(x,y)=>!b.m.lvl[b.K(x,y)]&&b.m.mat[b.K(x,y)]!==M.void;
    b.scatter(o.trees||ALGA,3,6,w-6,h-9,{dx:3,dy:3,p:.42,test:seca}).scatter(o.deco||CORAL,3,6,w-6,h-9,{dx:3,dy:2,p:.34,test:seca}).decor(["concha","estrela"],60,seca);
    const m=b.done();m.fundo=1;/* claro onde dá para andar, azul fundo no resto */const RT=root.hhWorldRota||(node?require("./world-rotas-v8.js"):null);if(RT){const ab=new Uint8Array(w*h);for(let i=0;i<ab.length;i++)ab[i]=m.lvl[i]?0:1;const D=RT.dist(ab,w,h);RT.luzes(b,D,D,RT.ESTILOS.recife);}return m;};}

  /* mesmo desenho em escala: posições e raios crescem, objetos ficam do tamanho de sempre */
  function maior(b,k){const s=v=>Math.round(v*k),e={m:b.m,pick:b.pick,keep:b.keep,K:(x,y)=>b.K(s(x),s(y))},W=(n,g)=>{e[n]=(...a)=>{g(...a);return e;};};W("path",(p,w,m,q)=>b.path(p.map(q2=>q2.map(s)),w,m,q));W("blob",(x,y,a,c,m,...q)=>b.blob(x*k,y*k,a*k,c*k,m,...q));W("sign",(x,y,t,n)=>b.sign(s(x),s(y),t,n));W("room",(x,y,a,c,m)=>b.room(s(x),s(y),a*k,c*k,m));W("tunnel",(p,w,m)=>b.tunnel(p.map(q=>q.map(s)),w+2,m));W("tall",(t,x,y,a,c)=>b.tall(t,x*k,y*k,a*k,c*k));W("obj",(n,x,y,q)=>b.obj(n,s(x),s(y),q));W("act",(x,y,a)=>b.act(s(x),s(y),a));W("spot",(t,x,y)=>b.spot(t,s(x),s(y)));
    return new Proxy(e,{set(o,q,v){o[q]=v;return true;}});}

  /* Nerona, sob a Grande Concha */
  fundo("ner-fundo","Jardim da Concha","nerona",["Water","Fairy","Psychic"],{seed:711,w:122,h:103,x:61,esc:1.9,items:16,up:["nerona",37,75]},b=>{
    b.room(16,18,10,7,"sand").room(48,18,11,8,"sand").room(32,30,14,9,"sand").room(13,38,9,8,"sand").room(51,40,9,8,"sand").room(32,46,10,5,"sand").tunnel([[26,10],[18,16]],4,"sand").tunnel([[38,10],[46,16]],4,"sand").tunnel([[31,13],[32,24]],4,"sand").tunnel([[18,22],[24,28]],4,"sand").tunnel([[46,24],[40,28]],4,"sand").tunnel([[14,24],[13,34]],4,"sand").tunnel([[50,24],[51,34]],4,"sand").tunnel([[20,40],[26,46]],4,"sand").tunnel([[44,42],[38,46]],4,"sand");
    b.path([[31,8],[31,30]],3,"slab").blob(32,30,6,4,"slab",.1,1);b.obj("colM0",27,28).obj("colM0",36,28).obj("colM1",27,33).obj("colM0",36,33).spot("clam",31,29);
    b.tall("tk",15,18,6,4).tall("tk",50,19,6,4).tall("tk",12,39,5,4).tall("tk",52,41,5,4).tall("tk",25,32,3,3).tall("tk",40,30,3,4).tall("tk",32,47,4,2);
    b.m.boss=[32,44];b.keep[b.K(32,44)]=1;b.spot("nest",12,42).spot("chest",54,44).spot("spring",9,17).spot("chest",55,14);b.sign(34,14,["As ondas lá em cima são o teto daqui.","Quem escreveu isto escreveu com uma concha."]);});

  /* Praia de Coral: o navio que não voltou */
  fundo("ner-naufragio","Naufrágio do Já Volto","nerona",["Water","Ghost","Steel"],{seed:723,w:129,h:101,x:64,esc:1.95,area:"naufragio",items:16,up:["ner-praia",105,87],deco:["coral10","coral31","qrock1","qrock0"]},b=>{
    b.room(33,26,24,11,"sand").room(14,40,10,7,"sand").room(52,40,10,7,"sand").room(33,43,8,5,"sand").tunnel([[33,12],[33,20]],5,"sand").tunnel([[18,32],[15,38]],4,"sand").tunnel([[48,32],[51,38]],4,"sand").tunnel([[22,42],[28,43]],3,"sand").tunnel([[44,42],[38,43]],3,"sand");
    b.path([[33,8],[33,22],[24,30]],2,null);b.obj("naufragio",30,24).act(34,24,say(["No casco dá para ler: \u201cJá Volto\u201d.","O irmão do barco do píer. Ninguém contou para ele."])).act(33,24,say(["No casco dá para ler: \u201cJá Volto\u201d."])).obj("ancora",26,27).obj("ancora",44,30).obj("barril",40,27).obj("caixa",41,27).obj("barril",23,24).obj("fcaixa",48,23);
    b.tall("tk",18,26,6,4).tall("tk",46,26,5,4).tall("tk",13,41,6,4).tall("tk",53,41,6,4).tall("tk",33,31,6,2.4);
    b.m.boss=[33,43];b.keep[b.K(33,43)]=1;b.spot("chest",38,28).spot("chest",10,38).spot("clam",55,37).spot("nest",57,43);});

  /* Rio das Pedras: gruta de cristal alagada */
  fundo("alta-fundo","Gruta Submersa","altamuralha",["Water","Rock","Dragon"],{seed:731,w:116,h:100,x:58,esc:2,items:15,biome:"marfrio",up:["alta-rio",41,56],trees:["crya1","crya0","alga0"],deco:["qrock0","qrock1","crya0","coral22"]},b=>{
    b.room(14,20,9,7,"cave").room(44,20,9,7,"cave").room(29,28,9,7,"cave").room(14,38,9,7,"cave").room(44,38,9,7,"cave").tunnel([[29,10],[16,16]],4,"cave").tunnel([[29,10],[42,16]],4,"cave").tunnel([[20,22],[24,26]],4,"cave").tunnel([[38,22],[34,26]],4,"cave").tunnel([[14,26],[14,34]],4,"cave").tunnel([[44,26],[44,34]],4,"cave").tunnel([[20,40],[38,40]],3,"cave");
    b.tall("tk",13,20,5,4).tall("tk",45,20,5,4).tall("tk",13,39,5,4).tall("tk",44,40,5,3).tall("tk",29,30,4,3);b.obj("dragaoP",27,27).act(28,27,say(["Um dragão de pedra, mais velho que a muralha lá de cima.","A água gastou o nome dele."]));
    b.m.boss=[44,37];b.keep[b.K(44,37)]=1;b.spot("chest",9,40).spot("clam",18,17).spot("nest",49,17).spot("spring",28,40);});

  /* Riacho Sombreado: entre as raízes */
  fundo("syl-fundo","Raízes Afundadas","sylphora",["Water","Grass","Ghost"],{seed:741,w:122,h:101,x:61,esc:2.1,items:15,biome:"marruina",up:["syl-riacho",51,58],trees:["alga1","alga0","dead1","alga2"],deco:["mush2","coral01","rock0","coral12"]},b=>{
    b.room(29,22,16,7,"sand").room(12,32,8,8,"sand").room(46,32,8,8,"sand").room(29,38,12,6,"sand").tunnel([[29,12],[29,18]],5,"sand").tunnel([[18,24],[13,28]],4,"sand").tunnel([[40,24],[45,28]],4,"sand").tunnel([[16,36],[22,38]],4,"sand").tunnel([[42,36],[36,38]],4,"sand");
    b.tall("tk",20,22,5,4).tall("tk",38,22,5,4).tall("tk",11,33,5,4).tall("tk",47,33,5,4).tall("tk",29,40,6,2.4);b.obj("arcoM",27,20).obj("colM1",22,37).obj("colM0",36,37);
    b.m.boss=[29,36];b.keep[b.K(29,36)]=1;b.spot("chest",48,28).spot("nest",9,30).spot("clam",33,41);b.sign(33,18,["A Árvore bebe daqui.","Não pegue mais do que ela."]);});

  /* Lago Congelado: o lado de baixo do gelo */
  fundo("frost-fundo","Sob o Gelo","frostrine",["Water","Ice","Ghost"],{seed:751,w:124,h:100,x:62,esc:2,items:18,biome:"marfrio",up:["frost-lago",51,50],trees:["ice0","ice1","alga2"],deco:["ice0","srock0","qrock0"]},b=>{
    b.room(31,24,20,8,"sand").room(12,36,8,8,"sand").room(50,36,8,8,"sand").room(31,40,10,6,"sand").tunnel([[31,12],[31,19]],5,"sand").tunnel([[17,28],[13,32]],4,"sand").tunnel([[45,28],[49,32]],4,"sand").tunnel([[31,30],[31,36]],4,"sand");
    b.tall("tk",20,24,5,4).tall("tk",43,24,5,4).tall("tk",12,37,5,4).tall("tk",50,37,5,4).tall("tk",31,42,5,2.4);b.obj("naufragio",27,23).act(30,23,say(["Um barco inteiro, preso do lado errado do gelo.","A mesa do capitão ainda está posta. Para dois."])).act(31,23,say(["Um barco inteiro, preso do lado errado do gelo."])).obj("congelado0",16,26).act(16,26,say(["Marcas de unha no gelo, lá em cima. Do lado de dentro."])).obj("congelado2",46,27).act(46,27,say(["Ele olha para cima. Todos aqui olham para cima."])).obj("ossos",37,28);
    b.m.boss=[31,39];b.keep[b.K(31,39)]=1;b.spot("chest",9,40).spot("clam",52,33).spot("nest",54,40).spot("chest",40,20);});

  /* Oásis Esquecido: o templo que o deserto escondeu na água */
  fundo("let-fundo","Templo Esquecido","lethe",["Water","Ground","Psychic"],{seed:761,w:118,h:103,x:59,esc:1.9,items:16,biome:"marruina",up:["let-oasis",45,49],trees:["colM1","alga1","alga0"],deco:["arock0","coral12","colM1","coral02"]},b=>{
    b.room(31,26,17,10,"slab").room(11,26,7,7,"sand").room(51,26,7,7,"sand").room(31,43,14,6,"sand").tunnel([[31,12],[31,18]],5,"slab").tunnel([[16,26],[20,26]],4,"sand").tunnel([[42,26],[46,26]],4,"sand").tunnel([[31,34],[31,39]],5,"slab");
    b.path([[31,10],[31,42]],3,"slab");for(const y of [22,27,32])b.obj("colM0",25,y).obj("colM0",37,y);b.obj("arcoM",29,17).obj("arcoM",29,36);
    b.tall("tk",20,26,3,5).tall("tk",42,26,3,5).tall("tk",11,27,4,4).tall("tk",51,27,4,4).tall("tk",22,44,4,3).tall("tk",40,44,4,3);b.sign(28,20,["Quem bebe do oásis esquece.","Quem mergulha nele lembra."]);
    b.m.boss=[31,44];b.keep[b.K(31,44)]=1;b.spot("chest",9,23).spot("chest",53,23).spot("clam",30,28).spot("nest",49,30).spot("spring",12,31);});

  /* Porto do Campo de Força: embaixo do domo */
  fundo("neo-fundo","Cabos do Domo","neoastra",["Water","Electric","Steel"],{seed:771,w:124,h:100,x:62,esc:2,items:16,biome:"marneo",up:["neo-porto",103,41],trees:["alga2","tuboM","alga0"],deco:["coral22","coral10","qrock0"]},b=>{
    b.room(31,24,14,8,"slab").room(11,20,7,8,"sand").room(51,20,7,8,"sand").room(14,38,9,7,"sand").room(48,38,9,7,"sand").tunnel([[31,12],[31,18]],5,"slab").tunnel([[16,22],[22,24]],4,"slab").tunnel([[46,22],[40,24]],4,"slab").tunnel([[24,30],[18,34]],4,"sand").tunnel([[38,30],[44,34]],4,"sand").tunnel([[22,39],[40,39]],4,"sand");
    b.path([[31,8],[31,24],[14,22]],2,"neon").path([[31,24],[48,22]],2,"neon");b.obj("bobina",24,22).obj("bobina",37,22).obj("tuboM",26,28).obj("tuboM",34,28).obj("maquinaB",30,20).act(30,20,say(["\u201cCAMPO DE FORÇA: 98%\u201d","Tem um Pokémon dormindo em cima do botão de desligar."])).act(31,20,say(["\u201cCAMPO DE FORÇA: 98%\u201d"]));
    b.tall("tk",11,21,5,5).tall("tk",51,21,5,5).tall("tk",13,39,6,4).tall("tk",49,39,6,4);
    b.m.boss=[31,41];b.keep[b.K(31,41)]=1;b.spot("chest",9,41).spot("nest",53,42).spot("clam",50,15).spot("spring",9,15);});
  if(typeof module!=="undefined")module.exports=DEF;
})(typeof window!=="undefined"?window:globalThis);
