/* ============================================================
   V7 — 🎮 Chalé jogável (visão de cima, estilo Stardew Valley)
   • O treinador anda pela fazenda e por dentro do chalé (WASD, setas
     ou o direcional na tela do celular) com colisão.
   • E / Espaço / botão A: interage com o que está na frente (canteiros,
     correio, mural, porta, cama, placa do quarto, moradores…).
   • Térreo com cômodos de uso comum (cozinha, sala, escritório, oficina,
     treino e expedição) e 2º andar com os quartos (6 jogadores + 2 de NPC).
   • Modo Construção no próprio quarto: escolhe o móvel na barra e clica
     no chão para pôr; clica num móvel para tirar. Fica salvo na mesa
     (hh_chalet → rooms[nome].layout), então todo mundo vê.
   • Ao vivo: quem está no chalé aparece andando para os outros
     (Supabase Realtime, canal de broadcast da mesa), com o Pokémon
     parceiro seguindo.
   • Céu e luzes pelo horário de Brasília (noite escurece, janelas,
     abajures e lareira acendem).
   Desenho todo em canvas (pixel art gerada por código), sem engine
   externa: mapa em grade de 16 px, câmera seguindo o jogador e
   ordenação por profundidade (quem está mais embaixo é desenhado
   por cima).
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;
  const T=16;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=m=>{try{showToast(m);}catch(e){}};
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const A=()=>window.hhChalet?.api;
  const rnd=(s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;});
  const dollSrc=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  const imgs=new Map();
  function img(src){if(!src)return null;let i=imgs.get(src);if(!i){i=new Image();if(/^https?:/.test(src))i.crossOrigin="anonymous";i.src=src;imgs.set(src,i);}return i.complete&&i.naturalWidth?i:null;}
  const shade=(hex,f)=>"#"+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,"0")).join("");
  const mixW=(hex,t)=>"#"+[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16);return Math.round(v+(255-v)*t).toString(16).padStart(2,"0");}).join("");

  /* ---------------- fonte de pixel 3×5 para os nomes (fica nítida ampliada) ---------------- */
  const GLY={A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",G:"011100101101011",H:"101101111101101",I:"111010010010111",J:"001001001101010",K:"101101110101101",L:"100100100100111",M:"101111111101101",N:"110101101101101",O:"010101101101010",P:"110101110100100",Q:"010101101110011",R:"110101110101101",S:"011100010001110",T:"111010010010010",U:"101101101101111",V:"101101101101010",W:"101101111111101",X:"101101010101101",Y:"101101010010010",Z:"111001010100111",
    "0":"111101101101111","1":"010110010010111","2":"110001010100111","3":"110001010001110","4":"101101111001001","5":"111100110001110","6":"011100111101111","7":"111001010010010","8":"111101111101111","9":"111101111001110"," ":"000000000000000",".":"000000000000010","-":"000000111000000","!":"010010010000010","?":"110001010000010"};
  const fold=c=>c.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();
  function ptext(gg,text,x,y,color){const t=fold(String(text)).slice(0,14);let cx=Math.round(x-(t.length*4-1)/2);gg.fillStyle=color;
    for(const ch of t){const gl=GLY[ch]||GLY["?"];for(let i=0;i<15;i++)if(gl[i]==="1")gg.fillRect(cx+i%3,y+Math.floor(i/3),1,1);cx+=4;}}
  const pwidth=t=>Math.min(14,String(t).length)*4-1;

  /* ---------------- sprites do treinador (4 direções, 3 quadros) ---------------- */
  const BODY={
    down:["...kkkk...","..kHHHHk..",".kHHHHHHk.",".kHHHHHHk.",".kHSSSSHk.",".kSkSSkSk.","..kSSSSk..",".kkCCCCkk.","kSkCCCCkSk","kSkCCCCkSk",".kkCCCCkk.","..kPPPPk.."],
    up:["...kkkk...","..kHHHHk..",".kHHHHHHk.",".kHHHHHHk.",".kHHHHHHk.",".kHHHHHHk.","..kHHHHk..",".kkCCCCkk.","kSkCCCCkSk","kSkCCCCkSk",".kkCCCCkk.","..kPPPPk.."],
    left:["...kkkk...","..kHHHHk..",".kHHHHHHk.",".kHHHHHHk.",".kSSSHHHk.",".kSkSHHHk.","..kSSSSk..","..kCCCCk..","..kSCCCk..","..kSCCCk..","..kCCCCk..","..kPPPPk.."]};
  const LEGS={front:[["..kPkkPk..","..kk..kk.."],["..kPk.kk..","..kk......"],["..kk.kPk..","......kk.."]],side:[["..kPkPk...","..kk.kk..."],["..kPk.kPk.",".kk....kk."],["...kPPk...","...kkk...."]]};
  const spriteCache=new Map();
  function trainerSprite(look,dir,frame){
    const key=`${look.hair}${look.skin}${look.shirt}${look.pants}${dir}${frame}`;let c=spriteCache.get(key);if(c)return c;
    c=document.createElement("canvas");c.width=10;c.height=14;const g=c.getContext("2d");
    const pal={k:"#181a24",H:look.hair,S:look.skin,C:look.shirt,P:look.pants};
    const side=dir==="left"||dir==="right";
    const rows=[...BODY[side?"left":dir],...(side?LEGS.side:LEGS.front)[frame]];
    rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(!pal[ch])return;g.fillStyle=pal[ch];g.fillRect(dir==="right"?9-x:x,y,1,1);}));
    spriteCache.set(key,c);return c;
  }

  /* ---------------- desenho de peças (pixel art por código) ---------------- */
  function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  const FURN={
    bed:{w:2,h:2,solid:true,label:"Cama",draw(g,x,y,c){px(g,x+1,y,30,32,"#181a24");px(g,x+2,y+1,28,6,"#8a5a34");px(g,x+2,y+7,28,8,"#f4f6fb");px(g,x+5,y+8,9,6,"#dfe6f2");px(g,x+18,y+8,9,6,"#dfe6f2");
      px(g,x+2,y+15,28,15,c);px(g,x+2,y+15,28,2,shade(c,1.2));for(let i=0;i<4;i++)px(g,x+4+i*7,y+20,3,1,shade(c,.75));px(g,x+2,y+29,28,2,shade(c,.7));}},
    pokebed:{w:2,h:2,solid:true,label:"Cama Pokébola",draw(g,x,y){FURN.bed.draw(g,x,y,"#e3262f");px(g,x+2,y+23,28,7,"#f4f6fb");px(g,x+2,y+22,28,2,"#181a24");px(g,x+13,y+20,6,6,"#181a24");px(g,x+14,y+21,4,4,"#f4f6fb");}},
    table:{w:2,h:1,solid:true,label:"Mesa",draw(g,x,y){px(g,x+1,y+2,30,11,"#181a24");px(g,x+2,y+3,28,7,"#b07a48");px(g,x+2,y+3,28,1,"#d29a62");px(g,x+2,y+10,28,2,"#7a4a26");px(g,x+3,y+12,2,3,"#5e3a1e");px(g,x+27,y+12,2,3,"#5e3a1e");}},
    pc:{w:1,h:1,solid:true,label:"Computador",draw(g,x,y){px(g,x+1,y+1,14,14,"#181a24");px(g,x+2,y+2,12,8,"#5a6378");px(g,x+3,y+3,10,6,"#7fd0ff");px(g,x+4,y+4,3,1,"#fff");px(g,x+6,y+10,4,2,"#5a6378");px(g,x+2,y+12,12,2,"#aab3c8");}},
    tv:{w:2,h:1,solid:true,label:"TV",draw(g,x,y){px(g,x+3,y,26,12,"#181a24");px(g,x+4,y+1,24,9,"#3d5a96");px(g,x+5,y+2,8,2,"#9fd8ff");px(g,x+1,y+11,30,5,"#5e3a1e");px(g,x+2,y+12,28,2,"#8a5a34");px(g,x+14,y+13,4,1,"#ffd23f");}},
    shelf:{w:2,h:1,solid:true,label:"Estante",draw(g,x,y){px(g,x+1,y-8,30,24,"#181a24");px(g,x+2,y-7,28,22,"#8a5a34");const cs=["#e3262f","#4f8de8","#4cbf6a","#ffd23f","#a070e0"];
      for(let r=0;r<2;r++){px(g,x+2,y-7+r*11+9,28,2,"#5e3a1e");for(let i=0;i<8;i++)px(g,x+3+i*3+(i>3?1:0),y-5+r*11,2,7-(i%3),cs[(i+r*2)%5]);}}},
    chest:{w:1,h:1,solid:true,label:"Baú",draw(g,x,y){px(g,x+1,y+2,14,13,"#181a24");px(g,x+2,y+3,12,5,"#b07a48");px(g,x+2,y+8,12,6,"#8a5a34");px(g,x+2,y+8,12,1,"#5e3a1e");px(g,x+7,y+7,2,3,"#ffd23f");}},
    plant:{w:1,h:1,solid:true,label:"Planta",draw(g,x,y){px(g,x+4,y+10,8,6,"#181a24");px(g,x+5,y+10,6,5,"#c0703a");px(g,x+2,y+2,12,9,"#2f8a4a");px(g,x+4,y,8,4,"#4cbf6a");px(g,x+1,y+5,4,4,"#4cbf6a");px(g,x+11,y+4,4,4,"#4cbf6a");px(g,x+6,y+3,2,2,"#9be07a");}},
    flower:{w:1,h:1,solid:true,label:"Vaso de flores",draw(g,x,y,c){px(g,x+4,y+10,8,6,"#181a24");px(g,x+5,y+10,6,5,"#e8d7a8");px(g,x+7,y+4,2,7,"#2f8a4a");for(const [a,b] of [[3,2],[9,1],[6,5],[11,5]]){px(g,x+a,y+b,3,3,c);px(g,x+a+1,y+b+1,1,1,"#ffd23f");}}},
    lamp:{w:1,h:1,solid:true,light:30,label:"Abajur",draw(g,x,y){px(g,x+3,y-4,10,7,"#181a24");px(g,x+4,y-3,8,5,"#ffd86a");px(g,x+7,y+3,2,9,"#181a24");px(g,x+4,y+12,8,3,"#181a24");px(g,x+5,y+12,6,2,"#68718c");}},
    rug:{w:3,h:2,solid:false,flat:true,label:"Tapete",draw(g,x,y,c){px(g,x+2,y+3,44,26,shade(c,.7));px(g,x+4,y+5,40,22,c);px(g,x+7,y+8,34,16,mixW(c,.35));px(g,x+10,y+11,28,10,c);for(let i=0;i<6;i++){px(g,x+3+i*8,y+1,2,2,"#fff8e6");px(g,x+3+i*8,y+29,2,2,"#fff8e6");}}},
    pokerug:{w:3,h:2,solid:false,flat:true,label:"Tapete Pokébola",draw(g,x,y){for(let r=0;r<28;r++){const hw=Math.round(22*Math.sqrt(1-((r-13.5)/14)**2));px(g,x+24-hw,y+2+r,hw*2,1,r<13?"#e3262f":r<15?"#181a24":"#f4f6fb");}px(g,x+19,y+11,10,8,"#181a24");px(g,x+21,y+13,6,4,"#f4f6fb");}},
    sofa:{w:2,h:1,solid:true,label:"Sofá",draw(g,x,y,c){px(g,x+1,y-3,30,18,"#181a24");px(g,x+2,y-2,28,7,shade(c,.8));px(g,x+2,y+5,28,8,c);px(g,x+2,y+5,3,9,shade(c,.7));px(g,x+27,y+5,3,9,shade(c,.7));px(g,x+15,y+5,1,8,shade(c,.75));}},
    chair:{w:1,h:1,solid:true,label:"Cadeira",draw(g,x,y){px(g,x+3,y-2,10,17,"#181a24");px(g,x+4,y-1,8,6,"#b07a48");px(g,x+4,y+6,8,5,"#d29a62");px(g,x+4,y+11,2,3,"#5e3a1e");px(g,x+10,y+11,2,3,"#5e3a1e");}},
    plush:{w:1,h:1,solid:false,label:"Pelúcia",draw(g,x,y,c,o){const im=o?.mon?img(dollSrc(o.mon)):null;if(im)g.drawImage(im,x-8,y-12,32,32);else{px(g,x+3,y+4,10,10,"#f2a7cf");px(g,x+4,y+2,3,3,"#f2a7cf");px(g,x+9,y+2,3,3,"#f2a7cf");px(g,x+5,y+7,1,1,"#181a24");px(g,x+10,y+7,1,1,"#181a24");}}},
    fireplace:{w:2,h:1,solid:true,light:46,label:"Lareira",draw(g,x,y,c,o,t){px(g,x,y-14,32,30,"#181a24");px(g,x+1,y-13,30,28,"#9a9aa8");for(let i=0;i<5;i++)px(g,x+1,y-13+i*6,30,1,"#7a7a88");px(g,x+6,y-4,20,19,"#2a1a12");
      const f=Math.floor((t||0)/140)%3;px(g,x+9,y+8-f,14,6+f,"#ff8a3a");px(g,x+12,y+5-f,8,6,"#ffd23f");px(g,x+14,y+3+f,4,3,"#fff6c0");px(g,x+8,y+13,16,2,"#5e3a1e");}},
  };
  FURN.clock={w:1,h:1,solid:true,label:"Relógio",draw(g,x,y){px(g,x+2,y-12,12,27,"#181a24");px(g,x+3,y-11,10,25,"#8a5a34");px(g,x+4,y-9,8,7,"#f4f0e2");}};
  FURN.endtable={w:1,h:1,solid:true,label:"Mesinha",draw(g,x,y){px(g,x+1,y+2,14,13,"#181a24");px(g,x+2,y+3,12,4,"#b07a48");}};
  /* ---- móveis novos (pixel art por código; "c" é a cor escolhida para a peça) ---- */
  const K="#181a24",W0="#5e3a1e",W1="#8a5a34",W2="#b07a48",W3="#d29a62";
  const bx=(g,x,y,w,h,c)=>{px(g,x,y,w,h,K);px(g,x+1,y+1,w-2,h-2,c);};
  const BOOKS=["#e3262f","#4f8de8","#4cbf6a","#ffd23f","#a070e0"];
  Object.assign(FURN,{
    futon:{w:2,h:2,solid:true,label:"Futon",draw(g,x,y,c){bx(g,x+1,y+4,30,26,"#e8dcc0");px(g,x+2,y+5,28,6,"#fff8ea");px(g,x+4,y+6,10,4,"#f4f6fb");px(g,x+18,y+6,10,4,"#f4f6fb");px(g,x+2,y+12,28,17,c);px(g,x+2,y+12,28,2,mixW(c,.3));for(let i=0;i<3;i++)px(g,x+2,y+17+i*4,28,1,shade(c,.8));px(g,x+2,y+28,28,1,shade(c,.6));}},
    bunk:{w:2,h:2,solid:true,label:"Beliche",draw(g,x,y,c){px(g,x+1,y-14,3,46,K);px(g,x+28,y-14,3,46,K);px(g,x+2,y-13,1,44,W2);px(g,x+29,y-13,1,44,W2);
      bx(g,x+3,y-11,26,11,W1);px(g,x+4,y-10,24,4,"#f4f6fb");px(g,x+4,y-6,24,5,c);px(g,x+4,y-6,24,1,mixW(c,.35));
      bx(g,x+3,y+8,26,22,W1);px(g,x+4,y+9,24,6,"#f4f6fb");px(g,x+6,y+10,8,4,"#dfe6f2");px(g,x+4,y+15,24,14,c);px(g,x+4,y+15,24,2,mixW(c,.3));px(g,x+4,y+28,24,1,shade(c,.65));
      for(let i=0;i<3;i++)px(g,x+23,y-1+i*3,5,1,W0);}},
    desk:{w:2,h:1,solid:true,label:"Escrivaninha",draw(g,x,y,c){bx(g,x+1,y-2,30,9,W2);px(g,x+2,y-1,28,1,W3);bx(g,x+19,y+6,11,9,W1);px(g,x+20,y+9,9,1,W0);px(g,x+23,y+8,3,1,"#ffd23f");px(g,x+23,y+12,3,1,"#ffd23f");px(g,x+2,y+6,3,9,K);px(g,x+3,y+6,1,8,W0);
      px(g,x+4,y-6,9,5,K);px(g,x+5,y-5,7,3,c);px(g,x+5,y-5,7,1,mixW(c,.4));px(g,x+16,y-7,2,6,K);px(g,x+15,y-9,4,3,"#ffd86a");}},
    dresser:{w:2,h:1,solid:true,label:"Cômoda",draw(g,x,y,c){bx(g,x+1,y-6,30,21,W1);px(g,x+2,y-5,28,1,W3);for(let r=0;r<3;r++){px(g,x+3,y-3+r*6,26,5,c);px(g,x+3,y-3+r*6,26,1,mixW(c,.35));px(g,x+3,y+1+r*6,26,1,shade(c,.7));px(g,x+15,y-1+r*6,2,1,"#ffd23f");}
      px(g,x+5,y-10,6,4,K);px(g,x+6,y-9,4,3,"#9fd8ff");px(g,x+22,y-9,4,3,K);px(g,x+23,y-8,2,2,"#e070b8");}},
    nightstand:{w:1,h:1,solid:true,label:"Criado-mudo",draw(g,x,y,c){bx(g,x+2,y+1,12,14,W1);px(g,x+3,y+2,10,1,W3);px(g,x+3,y+5,10,4,c);px(g,x+3,y+5,10,1,mixW(c,.35));px(g,x+7,y+7,2,1,"#ffd23f");px(g,x+3,y+10,10,4,W2);
      px(g,x+5,y-4,6,4,K);px(g,x+6,y-3,4,2,"#ffd86a");px(g,x+7,y,2,2,K);}},
    roundtable:{w:1,h:1,solid:true,label:"Mesa redonda",draw(g,x,y,c){px(g,x+2,y+2,12,7,K);px(g,x+1,y+3,14,5,K);px(g,x+3,y+3,10,5,W2);px(g,x+2,y+4,12,3,W2);px(g,x+4,y+3,8,1,W3);px(g,x+7,y+9,2,5,W0);px(g,x+4,y+13,8,2,K);
      px(g,x+7,y-1,2,4,K);px(g,x+6,y-3,4,2,c);}},
    wardrobe:{w:2,h:1,solid:true,label:"Guarda-roupa",draw(g,x,y,c){bx(g,x+1,y-16,30,31,W1);px(g,x+2,y-15,28,2,W3);px(g,x+3,y-12,12,24,c);px(g,x+17,y-12,12,24,c);px(g,x+3,y-12,12,1,mixW(c,.35));px(g,x+17,y-12,12,1,mixW(c,.35));
      px(g,x+5,y-10,8,9,shade(c,.85));px(g,x+19,y-10,8,9,shade(c,.85));px(g,x+5,y+1,8,9,shade(c,.85));px(g,x+19,y+1,8,9,shade(c,.85));px(g,x+15,y-12,2,24,K);px(g,x+13,y-1,1,3,"#ffd23f");px(g,x+18,y-1,1,3,"#ffd23f");px(g,x+2,y+13,28,1,W0);}},
    bookcase:{w:1,h:1,solid:true,label:"Livreiro",draw(g,x,y){bx(g,x+1,y-14,14,29,W1);for(let r=0;r<3;r++){px(g,x+2,y-13+r*9+8,12,1,W0);for(let i=0;i<5;i++)px(g,x+3+i*2,y-12+r*9+(i%2),2,7-(i%2),BOOKS[(i+r*2)%5]);}}},
    trophy:{w:1,h:1,solid:true,label:"Estante de troféus",draw(g,x,y,c){bx(g,x+1,y-14,14,29,W1);px(g,x+2,y-13,12,22,"#cfe9f5");px(g,x+3,y-12,1,20,"#fff");px(g,x+2,y-4,12,1,W0);
      px(g,x+6,y-11,5,3,"#ffd23f");px(g,x+7,y-8,3,2,"#e39a12");px(g,x+6,y-6,5,2,W0);px(g,x+4,y-2,3,3,c);px(g,x+5,y+1,1,3,c);px(g,x+9,y-2,4,4,K);px(g,x+10,y-1,2,2,"#aab3c8");px(g,x+2,y+9,12,5,W2);}},
    beanbag:{w:1,h:1,solid:true,label:"Pufe",draw(g,x,y,c){px(g,x+3,y+2,10,13,K);px(g,x+1,y+6,14,8,K);px(g,x+4,y+3,8,11,c);px(g,x+2,y+7,12,6,c);px(g,x+5,y+4,4,2,mixW(c,.4));px(g,x+3,y+12,10,1,shade(c,.7));px(g,x+6,y+8,4,1,shade(c,.8));}},
    armchair:{w:1,h:1,solid:true,label:"Poltrona",draw(g,x,y,c){bx(g,x+1,y-5,14,20,shade(c,.78));px(g,x+3,y-3,10,5,shade(c,.9));px(g,x+3,y+3,10,6,c);px(g,x+3,y+3,10,1,mixW(c,.35));px(g,x+1,y+1,3,11,K);px(g,x+2,y+2,1,9,shade(c,.6));px(g,x+12,y+1,3,11,K);px(g,x+13,y+2,1,9,shade(c,.6));px(g,x+3,y+12,2,3,W0);px(g,x+11,y+12,2,3,W0);}},
    cushion:{w:1,h:1,solid:false,label:"Almofadão",draw(g,x,y,c){px(g,x+2,y+6,12,9,K);px(g,x+3,y+7,10,7,c);px(g,x+3,y+7,10,1,mixW(c,.4));px(g,x+7,y+9,2,2,shade(c,.7));px(g,x+3,y+13,10,1,shade(c,.7));}},
    aquarium:{w:2,h:1,solid:true,label:"Aquário",draw(g,x,y,c){bx(g,x+1,y+6,30,9,W1);px(g,x+2,y+7,28,1,W3);bx(g,x+2,y-10,28,17,"#5fb0e8");px(g,x+3,y-9,26,2,"#9fd8ff");px(g,x+3,y+3,26,3,"#e8d7a8");
      px(g,x+6,y-3,2,6,"#2f8a4a");px(g,x+7,y-5,1,3,"#4cbf6a");px(g,x+24,y-6,2,9,"#4cbf6a");px(g,x+13,y-4,5,3,c);px(g,x+11,y-5,2,1,c);px(g,x+11,y-2,2,1,c);px(g,x+17,y-4,1,1,K);px(g,x+20,y,4,2,"#ffd23f");px(g,x+19,y,1,2,"#e39a12");
      px(g,x+16,y-8,1,1,"#fff");px(g,x+17,y-6,1,1,"#fff");}},
    videogame:{w:1,h:1,solid:false,label:"Videogame",draw(g,x,y,c){px(g,x+2,y+4,12,6,K);px(g,x+3,y+5,10,4,c);px(g,x+3,y+5,10,1,mixW(c,.4));px(g,x+10,y+7,2,1,"#9ff0b8");px(g,x+4,y+11,9,4,K);px(g,x+5,y+12,7,2,"#5a6378");px(g,x+6,y+12,1,1,"#fff");px(g,x+10,y+12,1,1,"#e3262f");px(g,x+8,y+10,1,1,K);}},
    radio:{w:1,h:1,solid:true,label:"Rádio",draw(g,x,y,c){bx(g,x+2,y+1,12,11,c);px(g,x+3,y+2,10,1,mixW(c,.4));px(g,x+3,y+4,5,6,shade(c,.55));for(let i=0;i<3;i++)px(g,x+4,y+5+i*2,3,1,shade(c,.35));px(g,x+9,y+4,3,3,"#ffd23f");px(g,x+9,y+8,3,1,K);px(g,x+12,y-5,1,6,K);px(g,x+3,y+12,2,3,K);px(g,x+11,y+12,2,3,K);}},
    guitar:{w:1,h:1,solid:true,label:"Violão",draw(g,x,y,c){px(g,x+6,y-12,4,3,K);px(g,x+7,y-9,2,11,K);px(g,x+7,y-11,2,1,"#c9a046");px(g,x+3,y+2,10,12,K);px(g,x+4,y+3,8,10,c);px(g,x+4,y+3,8,1,mixW(c,.35));px(g,x+6,y+6,4,3,K);px(g,x+6,y+11,4,1,W0);px(g,x+4,y+14,8,1,"rgba(0,0,0,.25)");}},
    mirror:{w:1,h:1,solid:true,label:"Espelho",draw(g,x,y,c){bx(g,x+3,y-14,10,26,"#c9a046");px(g,x+4,y-13,8,24,"#cfe9f5");px(g,x+5,y-11,1,8,"#fff");px(g,x+6,y-12,1,3,"#fff");px(g,x+4,y-13,8,1,c);px(g,x+3,y+12,10,3,K);px(g,x+4,y+12,8,1,W1);}},
    globe:{w:1,h:1,solid:true,label:"Globo",draw(g,x,y){px(g,x+3,y-4,10,11,K);px(g,x+2,y-2,12,7,K);px(g,x+4,y-3,8,9,"#4f8de8");px(g,x+3,y-1,10,5,"#4f8de8");px(g,x+5,y-2,3,3,"#4cbf6a");px(g,x+8,y+1,3,3,"#4cbf6a");px(g,x+5,y-2,1,1,"#9fd8ff");
      px(g,x+1,y-3,1,10,"#c9a046");px(g,x+7,y+7,2,6,W0);px(g,x+4,y+12,8,3,K);px(g,x+5,y+12,6,1,W2);}},
    bonsai:{w:1,h:1,solid:true,label:"Bonsai",draw(g,x,y,c){px(g,x+3,y+10,10,5,K);px(g,x+4,y+10,8,4,c);px(g,x+4,y+10,8,1,mixW(c,.4));px(g,x+7,y+4,2,6,W0);px(g,x+5,y+6,2,1,W0);px(g,x+1,y-1,8,6,K);px(g,x+7,y,8,5,K);px(g,x+2,y,6,4,"#2f8a4a");px(g,x+8,y+1,6,3,"#2f8a4a");px(g,x+3,y,3,2,"#4cbf6a");px(g,x+9,y+1,3,1,"#4cbf6a");}},
    cactus:{w:1,h:1,solid:true,label:"Cacto",draw(g,x,y,c){px(g,x+4,y+10,8,5,K);px(g,x+5,y+10,6,4,"#c0703a");px(g,x+6,y,4,11,K);px(g,x+7,y+1,2,9,"#4cbf6a");px(g,x+7,y+1,1,9,"#7fd890");px(g,x+3,y+3,3,5,K);px(g,x+4,y+4,1,3,"#4cbf6a");px(g,x+10,y+2,3,5,K);px(g,x+11,y+3,1,3,"#4cbf6a");px(g,x+7,y-1,2,2,c);}},
    floorlamp:{w:1,h:1,solid:true,light:34,label:"Luminária de pé",draw(g,x,y,c){px(g,x+3,y-14,10,7,K);px(g,x+4,y-13,8,5,mixW(c,.55));px(g,x+4,y-13,8,1,mixW(c,.8));px(g,x+7,y-7,2,20,K);px(g,x+4,y+12,8,3,K);px(g,x+5,y+12,6,1,"#68718c");}},
    books:{w:1,h:1,solid:false,label:"Pilha de livros",draw(g,x,y){for(let i=0;i<3;i++){px(g,x+3+(i%2),y+12-i*4,10,4,K);px(g,x+4+(i%2),y+13-i*4,8,2,BOOKS[i]);px(g,x+11+(i%2),y+13-i*4,1,2,"#fff8ea");}}},
    pokestatue:{w:1,h:1,solid:true,label:"Estátua Pokébola",draw(g,x,y,c){bx(g,x+3,y+8,10,7,"#aab3c8");px(g,x+4,y+9,8,1,"#d6d8e0");px(g,x+3,y-2,10,10,K);px(g,x+2,y,12,6,K);px(g,x+4,y-1,8,4,c);px(g,x+3,y+1,10,2,c);px(g,x+4,y+4,8,3,"#f4f6fb");px(g,x+3,y+3,10,1,K);px(g,x+7,y+2,2,3,K);px(g,x+7,y+3,2,1,"#fff");px(g,x+5,y,2,1,mixW(c,.5));}},
    roundrug:{w:2,h:2,solid:false,flat:true,label:"Tapete redondo",draw(g,x,y,c){for(let r=0;r<28;r++){const k=(r-13.5)/14,hw=Math.round(14*Math.sqrt(1-k*k)),hi=Math.round(10*Math.sqrt(Math.max(0,1-((r-13.5)/10)**2)));px(g,x+16-hw,y+2+r,hw*2,1,shade(c,.72));px(g,x+17-hw,y+2+r,hw*2-2,1,c);if(hi>0)px(g,x+16-hi,y+2+r,hi*2,1,(r>7&&r<20&&hi>5)?mixW(c,.45):mixW(c,.2));}}},
    striperug:{w:3,h:2,solid:false,flat:true,label:"Tapete listrado",draw(g,x,y,c){px(g,x+2,y+3,44,26,shade(c,.7));for(let i=0;i<11;i++)px(g,x+3+i*4,y+4,4,24,i%2?"#fff8e6":c);px(g,x+3,y+4,42,1,"rgba(255,255,255,.25)");for(let i=0;i<8;i++){px(g,x+4+i*6,y+1,1,2,"#fff8e6");px(g,x+4+i*6,y+29,1,2,"#fff8e6");}}},
    mat:{w:2,h:1,solid:false,flat:true,label:"Capacho",draw(g,x,y,c){px(g,x+2,y+3,28,11,shade(c,.7));px(g,x+3,y+4,26,9,c);px(g,x+5,y+6,22,5,mixW(c,.35));px(g,x+7,y+8,18,1,shade(c,.85));}},
    /* de parede: ficam na faixa de parede logo acima do chão */
    poster:{w:1,h:1,wall:true,label:"Pôster",draw(g,x,y,c){px(g,x+3,y+2,10,13,K);px(g,x+4,y+3,8,11,"#fff8ea");px(g,x+5,y+5,6,3,c);px(g,x+5,y+8,6,1,K);px(g,x+5,y+9,6,3,"#f4f6fb");px(g,x+7,y+7,2,3,K);px(g,x+7,y+8,2,1,"#fff");px(g,x+7,y+1,2,2,"#e3262f");}},
    painting:{w:2,h:1,wall:true,label:"Quadro",draw(g,x,y,c){px(g,x+3,y+2,26,13,K);px(g,x+4,y+3,24,11,c);px(g,x+5,y+4,22,9,"#9fd8ff");px(g,x+5,y+9,22,4,"#4cbf6a");px(g,x+9,y+6,5,3,"#68718c");px(g,x+10,y+5,3,1,"#f4f6fb");px(g,x+16,y+7,6,2,"#68718c");px(g,x+23,y+5,2,2,"#ffd23f");px(g,x+5,y+12,22,1,"#2f8a4a");}},
    pennant:{w:1,h:1,wall:true,label:"Flâmula",draw(g,x,y,c){px(g,x+1,y+3,14,1,K);for(let i=0;i<7;i++){px(g,x+2+i,y+4+i,12-2*i,1,K);if(12-2*i>2)px(g,x+3+i,y+4+i,10-2*i,1,i<2?mixW(c,.3):c);}px(g,x+6,y+5,4,1,"#fff");}},
    wshelf:{w:2,h:1,wall:true,label:"Prateleira",draw(g,x,y,c){px(g,x+2,y+11,28,3,K);px(g,x+3,y+11,26,1,W3);px(g,x+3,y+12,26,1,W1);px(g,x+5,y+14,2,2,K);px(g,x+25,y+14,2,2,K);
      px(g,x+4,y+5,6,6,K);px(g,x+5,y+6,4,5,"#4cbf6a");px(g,x+12,y+4,2,7,BOOKS[0]);px(g,x+14,y+5,2,6,BOOKS[1]);px(g,x+16,y+4,2,7,BOOKS[3]);px(g,x+21,y+6,6,5,K);px(g,x+22,y+7,4,2,c);px(g,x+22,y+9,4,1,"#f4f6fb");}},
    wclock:{w:1,h:1,wall:true,label:"Relógio de parede",draw(g,x,y,c){px(g,x+4,y+2,8,12,K);px(g,x+3,y+3,10,10,K);px(g,x+5,y+3,6,10,"#f4f0e2");px(g,x+4,y+4,8,8,"#f4f0e2");px(g,x+4,y+2,8,1,c);px(g,x+4,y+13,8,1,c);px(g,x+7,y+5,1,4,K);px(g,x+8,y+8,2,1,K);}},
    garland:{w:2,h:1,wall:true,light:22,label:"Pisca-pisca",draw(g,x,y,c){const cs=[c,"#ffd23f","#9ff0b8","#9fd8ff"];for(let i=0;i<8;i++){const yy=y+4+(i%2)*3;px(g,x+i*4,yy-1,4,1,K);px(g,x+1+i*4,yy,2,3,cs[i%4]);px(g,x+1+i*4,yy,1,1,"#fff");}}},
    badgeframe:{w:1,h:1,wall:true,label:"Quadro de insígnias",draw(g,x,y,c){px(g,x+2,y+3,12,11,K);px(g,x+3,y+4,10,9,c);px(g,x+4,y+5,8,7,"#2b3a67");const bs=["#ffd23f","#e3262f","#4cbf6a","#9fd8ff"];for(let i=0;i<4;i++){px(g,x+5+(i%2)*4,y+6+Math.floor(i/2)*3,2,2,bs[i]);}}},
    /* do térreo (também liberados na construção) */
    stove:{w:1,h:1,solid:true,label:"Fogão",draw(g,x,y,c){bx(g,x+1,y-2,14,17,"#d6d8e0");px(g,x+2,y-1,12,3,"#68718c");px(g,x+3,y,3,1,K);px(g,x+10,y,3,1,K);px(g,x+3,y+3,10,9,K);px(g,x+4,y+4,8,7,"#5a6378");px(g,x+5,y+8,6,2,"#ff8a3a");px(g,x+4,y+4,8,1,"#9fb0c8");
      px(g,x+3,y-6,7,5,K);px(g,x+4,y-5,5,3,c||"#e3262f");px(g,x+2,y-5,1,1,K);px(g,x+5,y-9,1,2,"#eef");px(g,x+7,y-10,1,2,"#eef");}},
    fridge:{w:1,h:1,solid:true,label:"Geladeira",draw(g,x,y,c){bx(g,x+1,y-14,14,29,"#eef2f8");px(g,x+2,y-13,12,1,"#fff");px(g,x+2,y-5,12,1,"#aab3c8");px(g,x+12,y-11,1,4,"#68718c");px(g,x+12,y-2,1,6,"#68718c");px(g,x+4,y-10,2,2,c||"#e3262f");px(g,x+7,y+1,2,2,"#4cbf6a");px(g,x+4,y+4,3,3,"#ffd23f");}},
    counter:{w:1,h:1,solid:true,label:"Balcão",draw(g,x,y,c){px(g,x,y-2,16,17,K);px(g,x,y-1,16,15,W1);px(g,x,y-1,16,3,"#e8e0d0");px(g,x,y+2,16,1,"#b8b0a0");px(g,x+2,y+4,12,9,W2);px(g,x+2,y+4,12,1,W3);px(g,x+7,y+7,2,1,"#ffd23f");}},
    sink:{w:1,h:1,solid:true,label:"Pia",draw(g,x,y,c){FURN.counter.draw(g,x,y,c);px(g,x+3,y-1,10,2,"#9fb0c8");px(g,x+4,y-1,8,1,"#6f8098");px(g,x+7,y-5,2,4,"#aab3c8");px(g,x+7,y-5,4,1,"#aab3c8");}},
    workbench:{w:2,h:1,solid:true,label:"Bancada",draw(g,x,y){px(g,x+1,y-2,30,6,K);px(g,x+2,y-1,28,4,W2);px(g,x+2,y-1,28,1,W3);px(g,x+3,y+4,3,11,K);px(g,x+26,y+4,3,11,K);px(g,x+4,y+4,1,10,W0);px(g,x+27,y+4,1,10,W0);px(g,x+5,y+10,22,2,W1);
      px(g,x+5,y-5,7,3,K);px(g,x+6,y-4,5,1,"#aab3c8");px(g,x+9,y-3,1,2,W0);px(g,x+16,y-4,8,2,K);px(g,x+17,y-4,6,1,"#d6d8e0");px(g,x+25,y-6,4,4,K);px(g,x+26,y-5,2,2,"#68718c");px(g,x+7,y+7,4,3,"#c9a046");px(g,x+19,y+7,6,3,"#4f8de8");}},
    anvil:{w:1,h:1,solid:true,label:"Bigorna",draw(g,x,y){px(g,x+3,y+7,10,8,K);px(g,x+4,y+8,8,6,W1);px(g,x+4,y+8,8,1,W2);px(g,x,y+1,15,4,K);px(g,x+1,y+2,13,2,"#68718c");px(g,x+1,y+2,13,1,"#9fb0c8");px(g,x+5,y+5,6,3,K);px(g,x+6,y+5,4,2,"#4a4a5a");px(g,x+6,y-1,4,2,"#ff8a3a");px(g,x+7,y-1,2,1,"#ffd23f");}},
    dummy:{w:1,h:1,solid:true,label:"Boneco de treino",draw(g,x,y){px(g,x+7,y+2,2,12,W0);px(g,x+4,y+13,8,2,K);px(g,x+3,y-8,10,11,K);px(g,x+4,y-7,8,9,"#d6b27a");px(g,x+4,y-7,8,1,"#ecd6a0");px(g,x+5,y-14,6,6,K);px(g,x+6,y-13,4,4,"#d6b27a");px(g,x+1,y-5,14,3,K);px(g,x+2,y-4,12,1,"#b08a5a");
      px(g,x+6,y-4,4,4,"#e3262f");px(g,x+7,y-3,2,2,"#fff");px(g,x+5,y+1,6,1,"#8a6a3a");}},
    weights:{w:2,h:1,solid:true,label:"Halteres",draw(g,x,y){px(g,x+2,y+2,28,3,K);px(g,x+3,y+3,26,1,"#aab3c8");px(g,x+3,y+5,2,10,K);px(g,x+27,y+5,2,10,K);const cs=["#e3262f","#4f8de8","#ffd23f","#4cbf6a"];
      for(let i=0;i<4;i++){px(g,x+5+i*6,y-2,6,4,K);px(g,x+6+i*6,y-1,1,2,cs[i]);px(g,x+9+i*6,y-1,1,2,cs[i]);px(g,x+7+i*6,y,2,1,"#aab3c8");}px(g,x+5,y+10,22,1,"#aab3c8");px(g,x+6,y+7,3,7,K);px(g,x+7,y+8,1,5,"#e3262f");px(g,x+23,y+7,3,7,K);px(g,x+24,y+8,1,5,"#e3262f");}},
    punchbag:{w:1,h:1,solid:true,label:"Saco de pancada",draw(g,x,y,c){px(g,x+7,y-16,2,5,"#68718c");px(g,x+3,y-12,10,21,K);px(g,x+4,y-11,8,19,c);px(g,x+4,y-11,8,2,mixW(c,.3));px(g,x+4,y-2,8,1,shade(c,.65));px(g,x+5,y-9,1,14,mixW(c,.2));px(g,x+4,y+12,8,2,"rgba(0,0,0,.2)");}},
    crate:{w:1,h:1,solid:true,label:"Caixote",draw(g,x,y,c){bx(g,x+1,y+1,14,14,W2);px(g,x+2,y+2,12,1,W3);px(g,x+2,y+5,12,1,W0);px(g,x+2,y+10,12,1,W0);px(g,x+2,y+2,1,12,W1);px(g,x+13,y+2,1,12,W1);if(c){px(g,x+3,y-1,4,3,c);px(g,x+7,y-2,4,4,mixW(c,.2));px(g,x+10,y,3,2,shade(c,.8));}}},
    basket:{w:1,h:1,solid:true,label:"Cesto",draw(g,x,y){px(g,x+4,y,8,1,K);px(g,x+3,y+1,1,6,K);px(g,x+12,y+1,1,6,K);px(g,x+4,y+4,3,3,"#e3262f");px(g,x+8,y+4,3,3,"#4f8de8");px(g,x+6,y+3,2,2,"#ffd23f");px(g,x+2,y+6,12,9,K);px(g,x+3,y+7,10,7,"#c9a046");for(let i=0;i<3;i++)px(g,x+3,y+8+i*2,10,1,"#a07a2a");}},
    lectern:{w:1,h:1,solid:true,label:"Livro de visitas",draw(g,x,y,c){px(g,x+6,y+4,4,9,K);px(g,x+7,y+4,2,9,W1);px(g,x+4,y+13,8,2,K);bx(g,x+2,y-2,12,7,W1);px(g,x+3,y-2,10,4,"#fff8ea");px(g,x+8,y-2,1,4,"#aab3c8");px(g,x+10,y+1,1,4,c||"#e3262f");for(let i=0;i<2;i++){px(g,x+4,y-1+i*2,3,1,"#aab3c8");px(g,x+10,y-1+i*2,2,1,"#aab3c8");}}},
    maptable:{w:2,h:1,solid:true,label:"Mesa de mapas",draw(g,x,y){bx(g,x+1,y-2,30,10,W1);px(g,x+3,y-3,26,8,"#f0e0b0");px(g,x+3,y-3,26,1,"#fff4d0");px(g,x+6,y-1,8,3,"#a8d08a");px(g,x+17,y-2,6,4,"#a8d08a");px(g,x+24,y+1,3,2,"#9fd8ff");for(let i=0;i<4;i++)px(g,x+10+i*3,y+2-(i%2),1,1,"#e3262f");px(g,x+21,y,2,2,"#e3262f");px(g,x+3,y+8,2,7,W0);px(g,x+27,y+8,2,7,W0);}},
    barrel:{w:1,h:1,solid:true,label:"Barril",draw(g,x,y){px(g,x+3,y+1,10,14,K);px(g,x+2,y+3,12,10,K);px(g,x+4,y+2,8,12,W1);px(g,x+3,y+4,10,8,W1);px(g,x+5,y+2,1,12,W2);px(g,x+2,y+4,12,1,"#5a6378");px(g,x+2,y+11,12,1,"#5a6378");px(g,x+4,y+1,8,1,W3);}},
    bench:{w:2,h:1,solid:true,label:"Banco",draw(g,x,y,c){px(g,x+1,y+2,30,7,K);px(g,x+2,y+3,28,5,W2);px(g,x+2,y+3,28,1,W3);px(g,x+3,y+9,3,6,K);px(g,x+26,y+9,3,6,K);if(c){px(g,x+5,y+1,9,3,c);px(g,x+18,y+1,9,3,c);}}},
  });
  /* o que cada peça faz quando o jogador interage */
  const FURN_SAY={guitar:"Você dedilhou umas notas no violão. ♪",aquarium:"Os peixinhos nadam em círculos. Relaxante…",mirror:"Você ajeitou o cabelo no espelho. Tá ótimo!",radio:"O rádio toca a trilha da Rota 1. ♪",videogame:"Uma partida rápida… só mais uma!",
    globe:"Você girou o globo e apontou para uma região aleatória.",bookcase:"Tem livros sobre Pokémon de todas as regiões.",books:"Uma pilha de livros para ler depois.",trophy:"Troféus e medalhas brilhando.",wardrobe:"Roupas dobradinhas e um boné reserva.",
    dresser:"Gavetas organizadas (quase todas).",punchbag:"POW! Bom soco.",weights:"Você levantou os halteres. Ufa!",pokestatue:"Uma estátua de Pokébola. Imponente!",fridge:"Geladeira cheia de lanchinhos.",stove:"Tem uma sopa cheirosa no fogo.",desk:"Papéis, um lápis e um caderno de anotações."};
  /* catálogo da construção, por categoria */
  const CATS=[["Camas",["bed","pokebed","futon","bunk"]],["Mesas",["table","desk","roundtable","endtable","nightstand","dresser"]],["Assentos",["chair","armchair","sofa","beanbag","cushion","bench"]],
    ["Armários",["shelf","bookcase","wardrobe","chest","trophy","crate","barrel"]],["Diversão",["pc","tv","videogame","radio","guitar","aquarium","weights","punchbag"]],
    ["Decoração",["plant","flower","bonsai","cactus","globe","mirror","pokestatue","books","clock","basket"]],["Luzes",["lamp","floorlamp","garland"]],
    ["Tapetes",["rug","pokerug","roundrug","striperug","mat"]],["Parede",["poster","painting","pennant","wshelf","wclock","badgeframe","garland"]],["Cozinha",["fridge","stove","counter","sink"]]];
  const CATALOG=[...new Set(CATS.flatMap(c=>c[1])),"plush"];
  const MAX_PIECES=36;
  const PAL=["#e0393e","#f08a3a","#ffd23f","#8ccf4a","#3fae5a","#3cc0b0","#4f8de8","#3d4fb8","#9a62e0","#e070b8","#f4f6fb","#a9a9aa","#5a6378","#8a5a34","#d6b27a","#2a2a35"];
  /* arte desenhada no Pixelwright: uma folha com todos os móveis (cada célula tem 16 px de folga
     em cima para o que passa do chão) e outra com os pisos e papéis de parede. A cinza "tint"
     vira a cor do quarto. Enquanto as folhas carregam, vale o desenho por código. */
  const SHEET_V="20261213l1",FURN_SRC=`assets/chalet/furniture.png?v=${SHEET_V}`,TEX_SRC=`assets/chalet/interior-tex.png?v=${SHEET_V}`;
  const CELL={bed:[0,0,32,48],pokebed:[32,0,32,48],rug:[64,0,48,48],pokerug:[112,0,48,48],table:[0,48,32,32],tv:[32,48,32,32],shelf:[64,48,32,32],sofa:[96,48,32,32],fireplace:[128,48,32,32],
    pc:[0,80,16,32],chest:[16,80,16,32],plant:[32,80,16,32],flower:[48,80,16,32],lamp:[64,80,16,32],chair:[80,80,16,32],clock:[96,80,16,32],endtable:[112,80,16,32]};
  const TINT=["#4a4a4b","#7a7a7b","#a9a9aa","#d6d6d7"];
  const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  /* copia um pedaço da folha trocando as 4 cinzas pela rampa pedida (escuro → claro) */
  function sheetCut(im,sx,sy,sw,sh,ramp){
    const c=document.createElement("canvas");c.width=sw;c.height=sh;const cg=c.getContext("2d");cg.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);
    if(ramp){const d=cg.getImageData(0,0,sw,sh),a=d.data,from=TINT.map(hexRGB),to=ramp.map(hexRGB);
      for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;for(let j=0;j<4;j++){const f=from[j];if(a[i]===f[0]&&a[i+1]===f[1]&&a[i+2]===f[2]){[a[i],a[i+1],a[i+2]]=to[j];break;}}}
      cg.putImageData(d,0,0);}
    return c;
  }
  const furnRamp=c=>c?[shade(c,.58),shade(c,.78),c,mixW(c,.38)]:null;
  const sheetsReady=()=>!!(img(FURN_SRC)&&img(TEX_SRC));
  const FARM_SRC=`assets/chalet/farm-sheet.png?v=${"20261214a1"}`;const farmSheet=()=>img(FARM_SRC);
  /* desenha um pedaço da folha da fazenda */
  const farm=(gg,sx,sy,sw,sh,dx,dy)=>{const im=farmSheet();if(!im)return false;gg.drawImage(im,sx,sy,sw,sh,Math.round(dx),Math.round(dy),sw,sh);return true;};
  const furnCache=new Map();
  function furnSprite(k,color,o){
    const F=FURN[k];if(!F)return null;if(k==="plush")return null;
    const sh=img(FURN_SRC);if(k==="fireplace"&&!sh)return null;
    const key=`${k}${color}${sh?1:0}`;let c=furnCache.get(key);if(c)return c;
    if(sh&&CELL[k]){const [sx,sy,sw,shh]=CELL[k];c=sheetCut(sh,sx,sy,sw,shh,furnRamp(color||"#c0603a"));}
    else{c=document.createElement("canvas");c.width=F.w*T;c.height=F.h*T+16;const g=c.getContext("2d");F.draw(g,0,16,color,o);}
    furnCache.set(key,c);return c;
  }
  function drawFurn(g,k,x,y,color,o,t){
    const F=FURN[k];if(!F)return;color=o?.c||color;
    if(o?.fx){g.save();g.translate(2*x+F.w*T,0);g.scale(-1,1);drawFurn0(g,k,x,y,color,o,t);g.restore();return;}
    drawFurn0(g,k,x,y,color,o,t);
  }
  function drawFurn0(g,k,x,y,color,o,t){
    const F=FURN[k];
    if(k==="plush"||(k==="fireplace"&&!img(FURN_SRC))){F.draw(g,x,y,color,o,t);return;}
    const c=furnSprite(k,color,o);if(c)g.drawImage(c,x,y-16);
    if(k==="fireplace"){/* fogo animado dentro da boca da lareira */
      const f=Math.floor((t||0)/120)%4,w=[0,1,0,-1][f];
      px(g,x+10,y+6+(f%2),12,6-(f%2),"#c8401e");px(g,x+11+w,y+3+(f%2),10,7,"#ff8a3a");px(g,x+13-w,y+1+((f+1)%2),6,7,"#ffc23f");px(g,x+14+w,y+4,4,4,"#fff2b0");
      if(f===0)px(g,x+19,y-1,1,1,"#ffd23f");if(f===2)px(g,x+12,y,1,1,"#ffd23f");
      px(g,x+9,y+12,14,2,"#6e3f24");px(g,x+9,y+12,14,1,"#94582f");}
  }

  /* ---------------- mapas ---------------- */
  /* fora: 40×26 tiles; dentro: 25×20 tiles */
  const OUT_W=40,OUT_H=30,IN_W=25,IN_H=20;
  const HOUSE={x:80,y:8,w:160,h:136,door:{x:150,y:138,w:20,h:8},spawn:{x:160,y:154}};
  const HOUSE_WINS=[[74,44,12,15],[24,84,8,12],[50,84,8,12],[102,84,8,12],[128,84,8,12],[26,118,8,8],[48,118,8,8],[104,118,8,8],[126,118,8,8],[77,120,6,4]];
  const HOUSE_LAMPS=[[64,118],[95,118]];
  const PLOT_AT=i=>({x:(24+(i%4)*2.5)*T,y:(7+Math.floor(i/4)*3)*T});
  /* melhorias: pomar de Apricorn (embaixo à direita), pomar de berries (em cima da cerca), forja e estufa */
  const ATREE_AT=i=>({x:(31.4+(i%4)*2.1)*T,y:(22.6+Math.floor(i/4)*3)*T});
  const OTREE_AT=i=>({x:(23.6+i*2)*T,y:4.5*T});
  const FORGE_AT={x:17*T,y:24.4*T},GH_AT={x:37.3*T,y:13.6*T};
  const FA=()=>window.hhFarmArt;
  const FENCE={x0:22,y0:5,x1:35,y1:16,gate:[28,29]};
  const MAILBOX={x:252,y:156},BOARD={x:290,y:150},SCARE={x:36.6*T,y:8*T};
  const POND={cx:4.6*T,cy:20.5*T,rx:3.2*T,ry:2.4*T};
  /* quartos: 3 em cima, 3 embaixo; cada um 7×5 de chão */
  const ROOM_AT=[{x:1,y:2,door:{x:4,y:7}},{x:9,y:2,door:{x:12,y:7}},{x:17,y:2,door:{x:20,y:7}},{x:1,y:14,door:{x:4,y:13}},{x:9,y:14,door:{x:12,y:13}},{x:17,y:14,door:{x:20,y:13}}];
  const ROOM_W=7,ROOM_H=5;
  const FRONT={x:0,y:10};
  /* 2º andar: 8 quartos 8×6 (4 em cima, 4 embaixo) com um corredor no meio; escada à esquerda */
  const UP_AT=[0,1,2,3].map(i=>({x:1+i*9,y:2,door:{x:4+i*9,y:8}})).concat([0,1,2,3].map(i=>({x:1+i*9,y:15,door:{x:4+i*9,y:14}})));
  const FLOOR={in:{w:25,h:20,rw:7,rh:5,rooms:ROOM_AT,hall:[8,12]},up:{w:37,h:22,rw:8,rh:6,rooms:UP_AT,hall:[9,13]}};
  const STAIRS={in:{x:22*T,y:7*T,w:2*T,h:2*T,trig:{x:22*T,y:7*T,w:2*T,h:2*T+6}},up:{x:1*T,y:9*T,w:2*T,h:2*T,trig:{x:T,y:9*T,w:2*T-2,h:2*T}}};
  const isTop=r=>r.door.y>r.y;
  const winX=(sp,r)=>(r.x+sp.rw/2)*T-8;
  /* térreo: cômodos de uso comum (cada um abre uma parte do painel) */
  const ZONES=[
    {name:"Cozinha",floor:"xadrez",wall:"xadrez",acc:"#e0a040",curtain:"branca",items:[
      {t:"fridge",x:0,y:0,act:"tab",tab:"horta",title:"Despensa",text:"Tudo o que a horta e o pomar dão vem parar aqui.",btn:"Abrir a Horta"},{t:"sink",x:1,y:0},{t:"counter",x:2,y:0},{t:"stove",x:4,y:0,c:"#e0393e",act:"look"},{t:"counter",x:5,y:0},{t:"plant",x:6,y:0},
      {t:"roundrug",x:1,y:1,c:"#e8a040"},{t:"table",x:1,y:2},{t:"chair",x:0,y:2},{t:"chair",x:3,y:2},{t:"basket",x:6,y:4,act:"tab",tab:"horta",title:"Cesto de colheita",text:"Hora de ver como estão os canteiros?",btn:"Abrir a Horta"},{t:"barrel",x:6,y:3}]},
    {name:"Sala de estar",floor:"carpete",wall:"listras",acc:"#b84a3a",items:[
      {t:"plant",x:0,y:0},{t:"fireplace",x:1,y:0,act:"fire"},{t:"tv",x:4,y:0,act:"tv"},{t:"clock",x:6,y:0},{t:"pokerug",x:2,y:1},{t:"sofa",x:1,y:3,c:"#a85a3a"},{t:"armchair",x:5,y:3,c:"#4f8de8"},{t:"endtable",x:0,y:3},{t:"radio",x:6,y:2,c:"#e0393e",act:"look"}]},
    {name:"Escritório",floor:"parquet",wall:"madeira",acc:"#4a7ac0",items:[
      {t:"bookcase",x:0,y:0,act:"look"},{t:"bookcase",x:1,y:0,act:"look"},{t:"desk",x:4,y:0,c:"#4a7ac0",act:"tab",tab:"casa",title:"Planta do chalé",text:"Os projetos de reforma ficam nesta mesa. Mais quartos, mais canteiros…",btn:"Ver a Reforma"},
      {t:"globe",x:6,y:0,act:"look"},{t:"striperug",x:2,y:2,c:"#4a7ac0"},{t:"lectern",x:5,y:3,c:"#e0393e",act:"tab",tab:"quartos",title:"Livro de visitas",text:"Todos os quartos do chalé, com os ♥ de quem passou por lá.",btn:"Ver os Quartos"},{t:"armchair",x:0,y:3,c:"#3fae5a"},{t:"trophy",x:6,y:4,act:"look"}]},
    {name:"Oficina",floor:"pedra",wall:"madeira",acc:"#8a5a34",items:[
      {t:"workbench",x:0,y:2,act:"tab",tab:"construir",title:"Bancada",text:"Aqui saem as melhorias da fazenda: pomar, forja, estufa…",btn:"Ver Melhorias"},{t:"anvil",x:5,y:2,act:"tab",tab:"forja",title:"Bigorna",text:"Apricorn + martelo = Pokébola especial.",btn:"Abrir a Forja"},
      {t:"crate",x:6,y:4,c:"#e0393e",act:"tab",tab:"apricorn",title:"Caixote de Apricorns",text:"Apricorns colhidos no pomar.",btn:"Ver Apricorns"},{t:"crate",x:0,y:4},{t:"barrel",x:1,y:4},{t:"lamp",x:6,y:1},{t:"wshelf",x:5,y:-1,c:"#c9a046"}]},
    {name:"Sala de treino",floor:"tatame",wall:"lisa",acc:"#d6c08a",items:[
      {t:"dummy",x:1,y:2,act:"tab",tab:"treino",title:"Boneco de treino",text:"Mande os moradores treinarem para ganharem experiência.",btn:"Abrir o Treino"},{t:"punchbag",x:5,y:1,c:"#e0393e",act:"look"},{t:"weights",x:4,y:4,act:"look"},{t:"mat",x:1,y:4,c:"#4f8de8"},{t:"poster",x:0,y:-1,c:"#e0393e"},{t:"pennant",x:5,y:-1,c:"#4f8de8"},{t:"plant",x:6,y:3}]},
    {name:"Sala de expedição",floor:"madeira",wall:"ondas",acc:"#3cc0b0",items:[
      {t:"maptable",x:2,y:2,act:"tab",tab:"coleta",title:"Mapa das coletas",text:"Escolha para onde os moradores vão procurar itens.",btn:"Abrir a Coleta"},{t:"basket",x:0,y:4},{t:"basket",x:1,y:4},{t:"crate",x:5,y:4,c:"#4cbf6a"},{t:"crate",x:6,y:4,c:"#ffd23f"},{t:"globe",x:6,y:1,act:"look"},{t:"painting",x:0,y:-1,c:"#8a5a34"},{t:"bench",x:5,y:-0}]},
  ];
  const NPC_ROOMS=[{k:"npc1",title:"Quarto de Hóspedes",color:"#4f8de8"},{k:"npc2",title:"Quarto dos Moradores",color:"#9a62e0"}];

  function outGrid(){
    const g=[];for(let y=0;y<OUT_H;y++){g.push([]);for(let x=0;x<OUT_W;x++)g[y].push("g");}
    const R=rnd(7);
    for(let y=0;y<OUT_H;y++)for(let x=0;x<OUT_W;x++){if(R()<.08)g[y][x]="f";}
    for(let y=9;y<=19;y++){g[y][9]="p";g[y][10]="p";}
    for(let x=9;x<=29;x++){g[19][x]="p";g[20][x]="p";}
    for(let y=16;y<=19;y++){g[y][28]="p";g[y][29]="p";}
    for(let x=11;x<=16;x++)g[10][x]="p";
    for(let y=0;y<OUT_H;y++)for(let x=0;x<OUT_W;x++){const dx=(x*T+8-POND.cx)/POND.rx,dy=(y*T+8-POND.cy)/POND.ry;if(dx*dx+dy*dy<=1)g[y][x]="w";}
    for(let y=FENCE.y0+1;y<FENCE.y1;y++)for(let x=FENCE.x0+1;x<FENCE.x1;x++)g[y][x]=g[y][x]==="p"?"p":"G";
    return g;
  }
  let OUT=null;
  function trees(){
    const out=[];const R=rnd(3);
    for(let x=0;x<OUT_W;x+=2){out.push([x*T+4+R()*6,1.2*T+R()*6]);out.push([x*T+2+R()*6,(OUT_H-0.4)*T+R()*4]);}
    for(let y=3;y<OUT_H-1;y+=2){out.push([0.3*T+R()*4,y*T+R()*6]);out.push([(OUT_W-0.7)*T+R()*4,y*T+R()*6]);}
    for(const [x,y] of [[19,4],[23,26.5],[2,13],[17,3],[9,26],[27,22.4]])out.push([x*T,y*T]);
    return out;
  }
  let TREES=null;

  /* ---------------- estado do jogo ---------------- */
  let root=null,cv=null,g=null,raf=0,last=0,scale=3,vw=0,vh=0;
  const P={map:"out",x:HOUSE.spawn.x,y:HOUSE.spawn.y,dir:"down",moving:false,anim:0,trail:[]};
  const keys=new Set();let joy={x:0,y:0,on:false};
  const G={build:null,sel:null,ghost:null,dialog:null,fade:0,fadeTo:null,others:new Map(),npcs:[],lastSend:0,chan:null,cacheKey:"",ground:{},hint:null,toastT:0,talk:null};
  const look=()=>{const a=A();const r=a?.myRoom?.();const sp=a?.avatarOf?.()||window.hhTrainerSprites?.byName?.(a?.myName?.())?.id;if(r||sp)return {...(r||a.guestLook(a.myName())),sprite:sp||undefined};return a?.guestLook?.(a?.myName?.()||"Treinador")||{hair:"#3a2a1e",skin:"#f1c27d",shirt:"#e0393e",pants:"#2b3a67",color:"#e0393e"};};
  const partnerId=()=>{const t=(state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team");const p=t.find(x=>Number(x.apiData?.pokemonId||0)>0);return p?Number(p.apiData.pokemonId):0;};

  /* ---------------- quartos: layout salvo na mesa ---------------- */
  function roomData(n){const s=A()?.state;return s?.rooms?.[n]||{};}
  const npcRoom=n=>NPC_ROOMS.find(x=>x.k===n);
  function roomDeco(n){return G.build&&G.build.n===n?G.build.deco:(roomData(n).deco||{});}
  function roomColor(n){const r=A().ROOMS.find(x=>x.n===n);return roomDeco(n).color||r?.color||npcRoom(n)?.color||"#e0393e";}
  function roomTitle(n){const nr=npcRoom(n);if(nr)return (G.build&&G.build.n===n?G.build.title:roomData(n).title)||nr.title;return `Quarto de ${n}`;}
  function defaultLayout(n){
    if(npcRoom(n))return n==="npc1"?[{t:"bed",x:0,y:0},{t:"nightstand",x:2,y:0},{t:"roundrug",x:3,y:2},{t:"wardrobe",x:6,y:0},{t:"plant",x:7,y:5},{t:"painting",x:5,y:-1}]
      :[{t:"bunk",x:0,y:0},{t:"bunk",x:6,y:0},{t:"striperug",x:3,y:2},{t:"cushion",x:2,y:4},{t:"cushion",x:5,y:4},{t:"garland",x:5,y:-1},{t:"basket",x:7,y:5}];
    const d=roomData(n).deco||{};
    const L=[{t:d.bed==="pokebola"?"pokebed":"bed",x:0,y:0},{t:d.rug==="pokebola"?"pokerug":"rug",x:2,y:2}];
    if(d.desk==="tv")L.push({t:"tv",x:4,y:0});else if(d.desk==="estante")L.push({t:"shelf",x:4,y:0});else if(d.desk==="bau")L.push({t:"chest",x:5,y:0});else L.push({t:"table",x:4,y:0},{t:"pc",x:4,y:0,on:"table"});
    L.push({t:d.plant==="girassol"?"flower":"plant",x:6,y:4});if(d.lamp!=="nenhuma")L.push({t:"lamp",x:6,y:0});
    if(d.dollA)L.push({t:"plush",x:2,y:1,mon:d.dollA.id});if(d.dollB)L.push({t:"plush",x:4,y:3,mon:d.dollB.id});
    if(d.poster&&d.poster!=="nenhum")L.push({t:d.poster==="montanha"?"painting":d.poster==="insignia"?"badgeframe":"poster",x:0,y:-1});
    return L.filter(o=>o.on!=="table");
  }
  const layoutOf=n=>{const L=roomData(n).layout;return Array.isArray(L)?L:defaultLayout(n);};
  function roomIndexAt(tx,ty,map=P.map){const sp=FLOOR[map];if(!sp)return -1;for(let i=0;i<sp.rooms.length;i++){const r=sp.rooms[i];if(tx>=r.x&&tx<r.x+sp.rw&&ty>=r.y&&ty<r.y+sp.rh)return i;}return -1;}
  /* dono de cada quarto do 2º andar: 6 jogadores + 2 quartos de NPC */
  const roomName=i=>i<6?A().ROOMS[i]?.n:NPC_ROOMS[i-6]?.k;
  const isGm=()=>A()?.myKey?.()==="Mestre";
  function canBuild(i){const n=roomName(i);if(!n)return false;if(npcRoom(n))return isGm();return A().myRoom()?.n===n||isGm();}

  /* ---------------- chão pré-desenhado (fica em cache) ---------------- */
  function drawGrass(gg,x,y,v){px(gg,x,y,T,T,v?"#72c057":"#6cbb52");const R=rnd(x*31+y*17+3);for(let i=0;i<6;i++){px(gg,x+Math.floor(R()*15),y+Math.floor(R()*14),1,2,R()<.5?"#58a444":"#86d06a");}}
  function buildOut(){
    if(!farmSheet())return buildOutOld();
    const c=document.createElement("canvas");c.width=OUT_W*T;c.height=OUT_H*T;const gg=c.getContext("2d");
    const at=(x,y)=>OUT[y]?.[x];const land=k=>k&&k!=="w";
    for(let y=0;y<OUT_H;y++)for(let x=0;x<OUT_W;x++){const k=at(x,y),X=x*T,Y=y*T,R=rnd(x*31+y*57+5),v=R();
      if(k==="G"){farm(gg,112,0,T,T,X,Y);continue;}
      if(k==="p"){farm(gg,128+((x*7+y*3)%2)*16,0,T,T,X,Y);continue;}
      if(k==="f"){farm(gg,64+Math.floor(v*3)*16,0,T,T,X,Y);continue;}
      farm(gg,v<.4?0:v<.7?16:v<.9?32:48,0,T,T,X,Y);
    }
    /* bordas do caminho: a grama invade um pouco a terra */
    for(let y=0;y<OUT_H;y++)for(let x=0;x<OUT_W;x++){if(at(x,y)!=="p")continue;const X=x*T,Y=y*T,R=rnd(x*13+y*29);
      const edge=(dx,dy)=>{const n=at(x+dx,y+dy);return n&&n!=="p"&&n!=="w";};
      for(let i=0;i<T;i++){const d=1+Math.floor(R()*2.6);
        if(edge(0,-1)){px(gg,X+i,Y,1,d,"#55a64a");if(d>1)px(gg,X+i,Y+d,1,1,"#a8784a");}
        if(edge(0,1)){px(gg,X+i,Y+T-d,1,d,"#55a64a");px(gg,X+i,Y+T-d-1,1,1,"#dcb47a");}
        if(edge(-1,0)){px(gg,X,Y+i,d,1,"#55a64a");}
        if(edge(1,0)){px(gg,X+T-d,Y+i,d,1,"#3f8a42");}}}
    /* lago redondo desenhado pixel a pixel: areia, barranco, espuma e ondinhas */
    {const RX=POND.rx+7,RY=POND.ry+7,X0=Math.floor(POND.cx-RX-5),Y0=Math.floor(POND.cy-RY-5);
      for(let y=Y0;y<Y0+2*RY+10;y++)for(let x=X0;x<X0+2*RX+10;x++){const dx=(x+.5-POND.cx),dy=(y+.5-POND.cy),e=(dx/RX)**2+(dy/RY)**2,es=(dx/(RX+3))**2+(dy/(RY+3))**2;
        if(es>1)continue;
        if(e>1){px(gg,x,y,1,1,dy<0?"#a8784a":((x+y)%5?"#dcb47a":"#c4955e"));continue;}
        const et=(dx/RX)**2+((dy+3)/RY)**2;
        let c=e<.42?"#3470b8":"#4c92d8";
        if(dy<0&&et>1)c="#24508e";else if(e>.88)c=dy<0?"#3470b8":"#d6f0ff";
        else if(y%5===0&&((x+(Math.floor(y/5)%2)*4)%11)<4)c="#86c4f0";else if((x*7+y*13)%53===0)c="#d6f0ff";
        px(gg,x,y,1,1,c);}}
    /* vitórias-régias */
    for(const [a,b] of [[3,20],[6,21],[4,22]]){const X=a*T+3,Y=b*T+5;
      [[2,6],[1,8],[0,10],[0,10],[1,8],[3,4]].forEach(([o,w],r)=>px(gg,X+o,Y+r,w,1,r<2?"#4c9a4a":r>3?"#2f6e3c":"#3f8a42"));
      px(gg,X+5,Y+2,4,1,"#4c92d8");px(gg,X+2,Y+1,2,1,"#86c862");px(gg,X+8,Y-1,3,3,"#e58ad0");px(gg,X+9,Y-1,1,1,"#f8c0e8");px(gg,X+9,Y,1,1,"#f0d070");}
    /* enfeites espalhados (só na grama livre, longe da casa, da horta e do caminho) */
    const busy=(x,y)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const k=at(x+dx,y+dy);if(!k||k==="p"||k==="w"||k==="G")return true;}
      const X=x*T,Y=y*T;if(X>HOUSE.x-24&&X<HOUSE.x+HOUSE.w+24&&Y>HOUSE.y-8&&Y<HOUSE.y+HOUSE.h+24)return true;
      if(x>=FENCE.x0-1&&x<=FENCE.x1+1&&y>=FENCE.y0-1&&y<=FENCE.y1+1)return true;if(x>=29&&y>=20)return true;if(x>=14&&x<=20&&y>=22)return true;return false;};
    const R2=rnd(404);for(let i=0;i<70;i++){const x=1+Math.floor(R2()*(OUT_W-2)),y=2+Math.floor(R2()*(OUT_H-3)),w=R2();if(busy(x,y))continue;
      farm(gg,w<.45?240:w<.75?208:224,0,T,T,x*T,y*T);}
    /* cerca da horta */
    for(let x=FENCE.x0;x<=FENCE.x1;x++)for(const y of [FENCE.y0,FENCE.y1]){if(y===FENCE.y1&&FENCE.gate.includes(x))continue;farm(gg,176,48,T,T,x*T,y*T);}
    for(let y=FENCE.y0+1;y<FENCE.y1;y++)for(const x of [FENCE.x0,FENCE.x1])farm(gg,192,48,T,T,x*T,y*T);
    for(const [x,y] of [[FENCE.x0,FENCE.y0],[FENCE.x1,FENCE.y0],[FENCE.x0,FENCE.y1],[FENCE.x1,FENCE.y1],[FENCE.gate[0]-1,FENCE.y1],[FENCE.gate[1]+1,FENCE.y1]])farm(gg,208,48,T,T,x*T,y*T);
    return c;
  }
  function buildOutOld(){
    const c=document.createElement("canvas");c.width=OUT_W*T;c.height=OUT_H*T;const gg=c.getContext("2d");
    for(let y=0;y<OUT_H;y++)for(let x=0;x<OUT_W;x++){const k=OUT[y][x],X=x*T,Y=y*T;
      drawGrass(gg,X,Y,(x+y)%2);
      if(k==="f"){const R=rnd(x*7+y*13);const col=["#f2f2f2","#ffd23f","#f08aa8","#b9a0ff"][Math.floor(R()*4)];px(gg,X+4,Y+6,2,2,col);px(gg,X+10,Y+10,2,2,col);px(gg,X+5,Y+8,1,2,"#3f8a34");}
      if(k==="p"){px(gg,X,Y,T,T,"#d3ad74");const R=rnd(x*13+y*7);for(let i=0;i<5;i++)px(gg,X+Math.floor(R()*14),Y+Math.floor(R()*14),2,1,R()<.5?"#b98f58":"#e6c690");}
      if(k==="G"){px(gg,X,Y,T,T,"#86c25a");}
      if(k==="w"){px(gg,X,Y,T,T,"#4a8fe0");}
    }
    /* borda do lago */
    for(let y=0;y<OUT_H;y++)for(let x=0;x<OUT_W;x++){if(OUT[y][x]!=="w")continue;const X=x*T,Y=y*T;
      if(OUT[y-1]?.[x]!=="w")px(gg,X,Y,T,3,"#c9e8ff");if(OUT[y+1]?.[x]!=="w")px(gg,X,Y+13,T,3,"#3a6fb8");if(OUT[y][x-1]!=="w")px(gg,X,Y,2,T,"#9fd0f0");if(OUT[y][x+1]!=="w")px(gg,X+14,Y,2,T,"#3a6fb8");}
    /* vitórias-régias */
    for(const [a,b] of [[3,20],[6,21],[4,22]]){px(gg,a*T+4,b*T+5,7,5,"#3f8a34");px(gg,a*T+5,b*T+6,5,3,"#58a444");px(gg,a*T+8,b*T+5,1,2,"#4a8fe0");}
    /* cerca da horta */
    for(let x=FENCE.x0;x<=FENCE.x1;x++)for(const y of [FENCE.y0,FENCE.y1]){if(y===FENCE.y1&&FENCE.gate.includes(x))continue;fencePiece(gg,x*T,y*T,true);}
    for(let y=FENCE.y0;y<=FENCE.y1;y++)for(const x of [FENCE.x0,FENCE.x1])fencePiece(gg,x*T,y*T,false);
    return c;
  }
  function fencePiece(gg,X,Y,hz){px(gg,X+6,Y+2,4,12,"#8a5a34");px(gg,X+6,Y+2,4,1,"#c08a58");if(hz){px(gg,X,Y+5,T,2,"#b07a48");px(gg,X,Y+10,T,2,"#b07a48");}else{px(gg,X+7,Y,2,T,"#b07a48");}}
  function wallPattern(gg,X,Y,w,h,base,kind,acc){
    px(gg,X,Y,w,h,base);const l=mixW(base,.25),dk=shade(base,.88);
    if(kind==="listras")for(let x=X+2;x<X+w;x+=6)px(gg,x,Y,2,h,l);
    else if(kind==="flores")for(let y=Y+3;y<Y+h;y+=7)for(let x=X+((y-Y)%14?5:2);x<X+w;x+=8){px(gg,x,y,2,2,acc);}
    else if(kind==="estrelas")for(let i=0;i<w*h/40;i++){const R=rnd(X*3+i*7);px(gg,X+Math.floor(R()*w),Y+Math.floor(R()*h),1,1,"#ffe58a");}
    else if(kind==="xadrez")for(let y=Y;y<Y+h;y+=4)for(let x=X+((y-Y)/4%2)*4;x<X+w;x+=8)px(gg,x,y,4,4,l);
    else if(kind==="madeira")for(let y=Y;y<Y+h;y+=5)px(gg,X,y,w,1,dk);
    else if(kind==="ondas")for(let x=X;x<X+w;x+=4)px(gg,x,Y+6+((x-X)/4%2),4,1,acc);
  }
  function floorPattern(gg,X,Y,w,h,kind,acc){
    if(kind==="pedra"){px(gg,X,Y,w,h,"#aab3c8");for(let y=Y;y<Y+h;y+=8)for(let x=X+((y-Y)/8%2)*8;x<X+w;x+=16){px(gg,x,y,15,7,"#bcc4d6");}}
    else if(kind==="tatame"){px(gg,X,Y,w,h,"#c9c27a");for(let y=Y;y<Y+h;y+=2)px(gg,X,y,w,1,"#bdb56c");for(let x=X;x<X+w;x+=32)px(gg,x,Y,1,h,"#2f4a2a");}
    else if(kind==="carpete"){const c=shade(acc,.72);px(gg,X,Y,w,h,c);for(let y=Y;y<Y+h;y+=3)for(let x=X+(y%2);x<X+w;x+=3)px(gg,x,y,1,1,shade(c,1.12));}
    else if(kind==="xadrez"){px(gg,X,Y,w,h,"#f4f6fb");for(let y=Y;y<Y+h;y+=8)for(let x=X+((y-Y)/8%2)*8;x<X+w;x+=16)px(gg,x,y,8,8,"#2b2f45");}
    else{px(gg,X,Y,w,h,"#b98252");for(let y=Y;y<Y+h;y+=4){px(gg,X,y,w,1,"#9a6a40");for(let x=X+((y-Y)/4%2)*12;x<X+w;x+=24)px(gg,x,y,1,4,"#9a6a40");}}
  }
  const WALL_KIND=["listras","flores","estrelas","madeira","xadrez","ondas","lisa"],FLOOR_KIND=["madeira","pedra","tatame","carpete","xadrez","parquet"];
  /* um pedaço de textura repetido numa área (com a cor do quarto, quando tem) */
  function texFill(gg,kx,ky,X,Y,w,h,ramp){
    const tex=img(TEX_SRC);const c=sheetCut(tex,kx*32,ky*32,32,32,ramp);const pat=gg.createPattern(c,"repeat");
    gg.save();gg.translate(X,Y);gg.fillStyle=pat;gg.fillRect(0,0,w,h);gg.restore();
  }
  const wallRamp=acc=>[shade(acc,.8),mixW(acc,.4),mixW(acc,.62),mixW(acc,.8)];
  const carpetRamp=acc=>[shade(acc,.5),shade(acc,.66),shade(acc,.84),mixW(acc,.15)];
  /* parede vista de frente: moldura, papel de parede, lambri e rodapé */
  function wallFace(gg,X,Y,w,h,kind,acc){
    const k=Math.max(0,WALL_KIND.indexOf(kind||"listras"));const ramp=kind==="estrelas"||kind==="madeira"?null:wallRamp(kind==="lisa"&&!acc?"#e8d7a8":acc);
    const wain=h>=28?10:6;
    texFill(gg,k,1,X,Y,w,h-wain,ramp);
    px(gg,X,Y,w,1,"#4a2a1a");px(gg,X,Y+1,w,2,"#94582f");px(gg,X,Y+1,w,1,"#b8773f");px(gg,X,Y+3,w,1,"rgba(0,0,0,.18)");
    const wy=Y+h-wain;px(gg,X,wy,w,wain,"#94582f");px(gg,X,wy,w,1,"#d69a5e");px(gg,X,wy+1,w,1,"#b8773f");
    for(let x=X+3;x<X+w-6;x+=10){px(gg,x,wy+3,8,wain-6,"#6e3f24");px(gg,x+1,wy+3,7,wain-7,"#b8773f");px(gg,x+1,wy+3,7,1,"#94582f");}
    px(gg,X,Y+h-2,w,2,"#4a2a1a");px(gg,X,Y+h-3,w,1,"#6e3f24");
  }
  function doorway(gg,X,Y,h){px(gg,X-2,Y,2,h,"#6e3f24");px(gg,X+T,Y,2,h,"#4a2a1a");px(gg,X-2,Y,2,1,"#b8773f");px(gg,X+T,Y,2,1,"#94582f");px(gg,X,Y,T,2,"rgba(0,0,0,.25)");}
  /* estilo de cada cômodo: no térreo é fixo; no 2º andar vem da decoração salva do quarto */
  function styleOf(map,i){
    if(map==="in"){const z=ZONES[i];return {floor:z.floor,wall:z.wall,acc:z.acc,wallAcc:z.acc,floorAcc:z.acc,curtain:z.curtain||"cor"};}
    const n=roomName(i),d=roomDeco(n),acc=roomColor(n);return {floor:d.floor||"madeira",wall:d.wall||"listras",acc,wallAcc:d.wallColor||acc,floorAcc:d.floorColor||acc,curtain:d.curtain||"cor"};
  }
  function buildFloor(map){
    const sp=FLOOR[map],W=sp.w,H=sp.h,[h0,h1]=sp.hall;
    const c=document.createElement("canvas");c.width=W*T;c.height=H*T;const gg=c.getContext("2d");
    if(!sheetsReady()){px(gg,0,0,c.width,c.height,"#3a2418");return c;}
    px(gg,0,0,c.width,c.height,"#3a2418");for(let y=0;y<c.height;y+=4)px(gg,0,y,c.width,1,"#33200f");
    /* corredor / hall: taco trançado + passadeira */
    texFill(gg,5,0,T,h0*T,(W-2)*T,(h1-h0+1)*T,null);
    wallFace(gg,T,(h0-1)*T,(W-2)*T,T,"lisa",map==="up"?"#c9b8e8":"#e8d7a8");
    const ry=Math.round((h0+h1)/2)*T-4,rx0=map==="up"?3*T+4:2*T,rx1=map==="up"?(W-2)*T-4:21*T;
    px(gg,rx0,ry,rx1-rx0,24,"#6e2a24");px(gg,rx0+2,ry+2,rx1-rx0-4,20,map==="up"?"#5a4aa0":"#a83a30");px(gg,rx0+4,ry+5,rx1-rx0-8,1,"#e8c070");px(gg,rx0+4,ry+18,rx1-rx0-8,1,"#e8c070");
    for(let x=rx0+10;x<rx1-10;x+=18){px(gg,x,ry+10,4,4,"#e8c070");px(gg,x+1,ry+11,2,2,map==="up"?"#5a4aa0":"#a83a30");}
    for(const r of sp.rooms)if(isTop(r)){texFill(gg,5,0,r.door.x*T,r.door.y*T,T,T,null);doorway(gg,r.door.x*T,r.door.y*T,T);}
    sp.rooms.forEach((r,i)=>{const st=styleOf(map,i),top=isTop(r);
      const fk=Math.max(0,FLOOR_KIND.indexOf(st.floor));
      texFill(gg,fk,0,r.x*T,r.y*T,sp.rw*T,sp.rh*T,fk===3?carpetRamp(st.floorAcc):null);
      if(top){wallFace(gg,r.x*T,(r.y-2)*T,sp.rw*T,2*T,st.wall,st.wallAcc);
        const wx=winX(sp,r),wy=(r.y-2)*T+6;px(gg,wx-1,wy-1,T+2,15,"#4a2a1a");px(gg,wx,wy,T,13,"#d69a5e");px(gg,wx+1,wy+1,T-2,11,"#2a3550");px(gg,wx-1,wy+13,T+2,2,"#b8773f");px(gg,wx-1,wy+14,T+2,1,"#6e3f24");
        if(st.curtain!=="nenhuma"){const cc=st.curtain==="branca"?"#f6f0e2":st.acc;for(const cx of [wx-4,wx+T]){px(gg,cx,wy-2,4,17,cc);px(gg,cx+(cx<wx?3:0),wy-2,1,17,shade(cc,.8));px(gg,cx+(cx<wx?0:3),wy-2,1,17,mixW(cc,.3));}px(gg,wx-5,wy-3,T+10,1,"#4a2a1a");}}
      else{px(gg,r.x*T,(r.y-1)*T,sp.rw*T,4,"#3a2418");wallFace(gg,r.x*T,(r.y-1)*T+4,sp.rw*T,T-4,st.wall,st.wallAcc);}
      px(gg,r.x*T,r.y*T,sp.rw*T,3,"rgba(20,8,0,.22)");px(gg,r.x*T,r.y*T,2,sp.rh*T,"rgba(20,8,0,.16)");
    });
    for(const r of sp.rooms)if(!isTop(r)){texFill(gg,5,0,r.door.x*T,r.door.y*T,T,T,null);doorway(gg,r.door.x*T,r.door.y*T,T);}
    px(gg,T,h0*T,(W-2)*T,3,"rgba(20,8,0,.18)");px(gg,T,h0*T,2,(h1-h0+1)*T,"rgba(20,8,0,.14)");
    const rim=(x,y,w,h)=>{px(gg,x-2,y,1,h,"#5c3c26");px(gg,x+w+1,y,1,h,"#5c3c26");px(gg,x-2,y+h+1,w+4,1,"#5c3c26");px(gg,x-1,y,1,h+1,"#241409");px(gg,x+w,y,1,h+1,"#241409");px(gg,x-1,y+h,w+2,1,"#241409");};
    for(const r of sp.rooms)rim(r.x*T,r.y*T,sp.rw*T,sp.rh*T);rim(T,h0*T,(W-2)*T,(h1-h0+1)*T);
    for(const r of sp.rooms){texFill(gg,5,0,r.door.x*T,r.door.y*T,T,T,null);doorway(gg,r.door.x*T,r.door.y*T,T);}
    if(map==="in"){/* porta da frente */
      const fy=FRONT.y*T;px(gg,0,fy-2,T,T+4,"#4a2a1a");px(gg,1,fy-1,13,T+2,"#94582f");px(gg,2,fy,11,T,"#b8773f");px(gg,3,fy+2,9,5,"#94582f");px(gg,3,fy+9,9,5,"#94582f");px(gg,10,fy+7,2,2,"#f0d070");px(gg,13,fy-1,1,T+2,"#6e3f24");}
    drawStairs(gg,map);
    return c;
  }
  /* escada: no térreo sobe pela parede do fundo; no 2º andar é um vão com corrimão */
  function drawStairs(gg,map){
    const S=STAIRS[map],X=S.x,Y=S.y;
    if(map==="in"){px(gg,X-2,Y-2,S.w+4,S.h+4,"#241409");
      for(let i=0;i<6;i++){const y=Y+S.h-(i+1)*5-1,sh=i/6;px(gg,X,y,S.w,5,shade("#b8773f",1-sh*.45));px(gg,X,y,S.w,1,shade("#d69a5e",1-sh*.4));px(gg,X,y+4,S.w,1,"#4a2a1a");}
      px(gg,X,Y,S.w,3,"#120a05");px(gg,X-2,Y-2,2,S.h+4,"#6e3f24");px(gg,X+S.w,Y-2,2,S.h+4,"#6e3f24");px(gg,X-3,Y+4,1,S.h-4,"#d69a5e");px(gg,X+S.w+2,Y+4,1,S.h-4,"#d69a5e");
      for(let i=0;i<4;i++){px(gg,X-3,Y+6+i*7,1,1,"#ffd86a");}return;}
    px(gg,X-1,Y-1,S.w+2,S.h+2,"#241409");px(gg,X,Y,S.w,S.h,"#120a05");
    for(let i=0;i<5;i++){const x=X+S.w-(i+1)*6,k=1-i*.14;px(gg,x,Y+2,6,S.h-4,shade("#b8773f",k));px(gg,x,Y+2,1,S.h-4,shade("#d69a5e",k));}
    px(gg,X-1,Y-2,S.w+2,3,"#94582f");px(gg,X-1,Y+S.h-1,S.w+2,3,"#94582f");px(gg,X-1,Y-2,S.w+2,1,"#d69a5e");px(gg,X-1,Y+S.h-1,S.w+2,1,"#d69a5e");
    for(let x=X;x<X+S.w;x+=6){px(gg,x,Y-6,2,5,"#6e3f24");px(gg,x,Y+S.h-5,2,5,"#6e3f24");}px(gg,X-1,Y-7,S.w+2,2,"#b8773f");px(gg,X-1,Y+S.h-6,S.w+2,2,"#b8773f");
  }
  function ground(map){
    const s=A()?.state;const key=map+(map==="out"?"":JSON.stringify(s?.rooms||{})+JSON.stringify(G.build?{d:G.build.deco,n:G.build.n}:0))+(map!=="out"&&sheetsReady()?"+":"")+(map==="out"&&farmSheet()?"+":"");
    if(G.ground[map]&&G.ground[map].key===key)return G.ground[map].c;
    const c=map==="out"?buildOut():buildFloor(map);G.ground[map]={c,key};return c;
  }

  /* ---------------- colisão e objetos ---------------- */
  function solidTile(map,tx,ty){
    if(map==="out"){if(tx<1||ty<2||tx>=OUT_W-1||ty>=OUT_H-1)return true;if(OUT[ty]?.[tx]==="w")return true;
      if((ty===FENCE.y0||ty===FENCE.y1)&&tx>=FENCE.x0&&tx<=FENCE.x1&&!(ty===FENCE.y1&&FENCE.gate.includes(tx)))return true;
      if((tx===FENCE.x0||tx===FENCE.x1)&&ty>=FENCE.y0&&ty<=FENCE.y1)return true;return false;}
    const sp=FLOOR[map];
    if(tx<=0||ty<=0||tx>=sp.w-1||ty>=sp.h-1)return !(map==="in"&&tx===FRONT.x&&ty===FRONT.y);
    if(ty>=sp.hall[0]&&ty<=sp.hall[1])return false;
    if(map==="in"&&ty===7&&(tx===22||tx===23))return false;
    if(sp.rooms.some(r=>r.door.x===tx&&r.door.y===ty))return false;
    return roomIndexAt(tx,ty,map)<0;
  }
  function objects(map){
    const out=[];const s=A()?.state;if(!s)return out;
    if(map==="out"){
      out.push({k:"house",x:HOUSE.x,y:HOUSE.y,base:HOUSE.y+HOUSE.h,solid:{x:HOUSE.x+12,y:HOUSE.y+70,w:HOUSE.w-24,h:HOUSE.h-76}});
      for(const [x,y] of TREES)out.push({k:"tree",x,y,base:y,solid:{x:x-5,y:y-6,w:10,h:6}});
      out.push({k:"mailbox",x:MAILBOX.x,y:MAILBOX.y,base:MAILBOX.y,solid:{x:MAILBOX.x-4,y:MAILBOX.y-5,w:8,h:5},act:"mail",label:"Correio"});
      out.push({k:"board",x:BOARD.x,y:BOARD.y,base:BOARD.y,solid:{x:BOARD.x-12,y:BOARD.y-5,w:24,h:5},act:"board",label:"Mural"});
      out.push({k:"scare",x:SCARE.x,y:SCARE.y,base:SCARE.y,solid:{x:SCARE.x-3,y:SCARE.y-4,w:6,h:4},act:"scare",label:"Espantalho"});
      for(let i=0;i<12;i++){const p=PLOT_AT(i);out.push({k:"plot",i,x:p.x,y:p.y,base:p.y+2*T-2,flat:true,act:i<s.plots.length?"plot":"lockedplot",label:"Canteiro",rect:{x:p.x,y:p.y,w:2*T,h:2*T}});}
      const b=s.build||{};
      for(let i=0;i<7;i++){const p=ATREE_AT(i),t=s.trees?.[i];if(i>=(s.trees?.length||0)){if(i===0&&!b.apricorn)out.push({k:"csign",x:p.x+T,y:p.y,base:p.y,act:"csign",what:"apricorn",label:"Terreno do Pomar de Apricorn",solid:{x:p.x+T-5,y:p.y-4,w:10,h:4}});continue;}
        out.push({k:"atree",i,t,x:p.x,y:p.y,base:p.y,act:"atree",label:"Árvore de Apricorn",solid:t?{x:p.x-4,y:p.y-5,w:8,h:5}:null});}
      for(let i=0;i<(s.orchard?.length||0);i++){const p=OTREE_AT(i);out.push({k:"otree",i,t:s.orchard[i],x:p.x,y:p.y,base:p.y,act:"otree",label:"Árvore do pomar",solid:s.orchard[i]?{x:p.x-4,y:p.y-5,w:8,h:5}:null});}
      if(b.forge)out.push({k:"forge",x:FORGE_AT.x,y:FORGE_AT.y,base:FORGE_AT.y,act:"forge",label:"Forja",solid:{x:FORGE_AT.x-16,y:FORGE_AT.y-16,w:32,h:16},light:40});
      else out.push({k:"csign",x:FORGE_AT.x,y:FORGE_AT.y-6,base:FORGE_AT.y-6,act:"csign",what:"forge",label:"Terreno da Forja",solid:{x:FORGE_AT.x-5,y:FORGE_AT.y-10,w:10,h:4}});
      if(b.farm>=3)out.push({k:"gh",x:GH_AT.x,y:GH_AT.y,base:GH_AT.y,solid:{x:GH_AT.x-15,y:GH_AT.y-12,w:30,h:12},act:"gh",label:"Estufa"});
      out.push({k:"door",x:HOUSE.door.x,y:HOUSE.door.y,flat:true,act:"enter",label:"Entrar",rect:HOUSE.door});
      out.push({k:"pond",flat:true,act:"pond",label:"Lago",rect:{x:POND.cx-POND.rx,y:POND.cy-POND.ry,w:POND.rx*2,h:POND.ry*2}});
    }else{
      const sp=FLOOR[map];
      const S=STAIRS[map];out.push({k:"stairs",flat:true,act:map==="in"?"up":"down",label:map==="in"?"Subir para os quartos":"Descer para o térreo",rect:{x:S.x,y:S.y+(map==="in"?T:0),w:S.w,h:map==="in"?T:S.h}});
      const deco=(t,x,y,extra)=>{const F=FURN[t],X=x*T,Y=y*T;out.push({k:"furn",f:t,x:X,y:Y,base:Y+F.h*T,flat:!!F.flat,light:F.light,solid:F.solid?{x:X+1,y:Y+4,w:F.w*T-2,h:F.h*T-4}:null,...(extra||{})});};
      if(map==="in"){
        out.push({k:"exit",flat:true,act:"exit",label:"Sair",rect:{x:0,y:FRONT.y*T,w:6,h:T}});
        deco("plant",1,8);deco("plant",1,12);deco("lamp",7,8,{light:30});deco("clock",16,8);deco("bench",8,12,{c:"#c0603a"});deco("endtable",10,12);deco("plant",23,12);deco("bookcase",14,8,{act:"look",say:FURN_SAY.bookcase});
        deco("floorlamp",21,12,{c:"#ffd86a"});
      }else{
        deco("plant",35,9);deco("plant",35,13);deco("floorlamp",9,9,{c:"#ffd86a"});deco("floorlamp",27,9,{c:"#ffd86a"});deco("endtable",18,9);deco("bench",16,13,{c:"#9a62e0"});deco("flower",34,13,{c:"#e070b8"});deco("bookcase",3,13,{act:"look",say:FURN_SAY.bookcase});
      }
      sp.rooms.forEach((r,i)=>{const top=isTop(r);
        if(map==="in"){const z=ZONES[i];
          out.push({k:"sign",i,top,x:(r.door.x+1)*T,y:r.door.y*T,base:(r.door.y+1)*T,act:"zone",label:z.name,rect:{x:r.door.x*T-T,y:r.door.y*T,w:3*T,h:T},col:z.acc});
          for(const o of z.items)pushFurn(out,r,o,o.c||z.acc,null,top,sp);return;}
        const n=roomName(i);if(!n)return;const col=roomColor(n);
        out.push({k:"sign",i,top,n,x:(r.door.x+1)*T,y:r.door.y*T,base:(r.door.y+1)*T,act:"sign",label:roomTitle(n),rect:{x:r.door.x*T-T,y:r.door.y*T,w:3*T,h:T},col});
        for(const o of layoutOf(n))pushFurn(out,r,o,col,i,top,sp);});
    }
    return out;
  }
  /* uma peça dentro de um cômodo (as de parede vão para a faixa de parede acima do chão) */
  function pushFurn(out,r,o,col,room,top,sp){
    const F=FURN[o.t];if(!F)return;const X=(r.x+o.x)*T;
    if(F.wall){const Y=(r.y-1)*T-(top?10:0);out.push({k:"furn",f:o.t,c:col,o,room,x:X,y:Y,base:Y,flat:true,light:F.light});return;}
    const Y=(r.y+o.y)*T;const sayTxt=o.say||FURN_SAY[o.t];
    const act=o.act||(["bed","pokebed","futon","bunk"].includes(o.t)?"bed":o.t==="plush"?"plush":o.t==="pc"?"pc":o.t==="tv"?"tv":sayTxt?"look":null);
    out.push({k:"furn",f:o.t,c:col,o,room,x:X,y:Y,base:Y+F.h*T,flat:!!F.flat,light:F.light,solid:F.solid?{x:X+1,y:Y+4,w:F.w*T-2,h:F.h*T-4}:null,act,label:o.title||F.label,say:sayTxt,tab:o.tab,text:o.text,btn:o.btn});
  }
  let OBJ={out:[],in:[],up:[]},objKey="";
  function refreshObjects(){const s=A()?.state;const k=JSON.stringify([s?.rooms||{},s?.plots?.length||0,s?.build||{},(s?.trees||[]).map(t=>t&&t.c),(s?.orchard||[]).map(t=>t&&t.slug)]);if(k===objKey)return;objKey=k;OBJ.out=objects("out");OBJ.in=objects("in");OBJ.up=objects("up");}
  function blocked(map,x,y){
    const hb={x:x-4,y:y-3,w:8,h:4};
    for(const [cx,cy] of [[hb.x,hb.y],[hb.x+hb.w,hb.y],[hb.x,hb.y+hb.h],[hb.x+hb.w,hb.y+hb.h]])if(solidTile(map,Math.floor(cx/T),Math.floor(cy/T)))return true;
    for(const o of OBJ[map])if(o.solid&&hb.x<o.solid.x+o.solid.w&&hb.x+hb.w>o.solid.x&&hb.y<o.solid.y+o.solid.h&&hb.y+hb.h>o.solid.y)return true;
    return false;
  }

  /* ---------------- moradores andando ---------------- */
  function syncNpcs(){
    const s=A()?.state;if(!s)return;
    const keys=new Set(s.residents.map(r=>r.key));G.npcs=G.npcs.filter(n=>keys.has(n.key));
    s.residents.forEach((r,i)=>{if(G.npcs.some(n=>n.key===r.key))return;const m=["out","in","out","up"][i%4];
      G.npcs.push({key:r.key,r,map:m,x:m==="out"?(5+i)*T:m==="in"?(4+(i*2)%16)*T:(6+(i*3)%26)*T,y:m==="out"?15*T:m==="in"?10.5*T:11.5*T,tx:0,ty:0,wait:Math.random()*2,dir:1});});
    G.npcs.forEach(n=>{n.r=s.residents.find(r=>r.key===n.key)||n.r;});
  }
  function stepNpc(n,dt){
    if(n.r.job){n.hidden=true;return;}n.hidden=false;
    if(n.wait>0){n.wait-=dt;return;}
    if(!n.tx){const a=Math.random()*Math.PI*2,d=20+Math.random()*40;n.tx=n.x+Math.cos(a)*d;n.ty=n.y+Math.sin(a)*d;}
    const dx=n.tx-n.x,dy=n.ty-n.y,L=Math.hypot(dx,dy);if(L<2){n.tx=0;n.wait=1+Math.random()*3;return;}
    const sp=22*dt,nx=n.x+dx/L*sp,ny=n.y+dy/L*sp;
    const hl=FLOOR[n.map]?.hall;if(blocked(n.map,nx,ny)||(hl&&(ny<(hl[0]+.3)*T||ny>(hl[1]+.8)*T||nx<4*T))){n.tx=0;n.wait=.5;return;}
    n.x=nx;n.y=ny;n.dir=dx<0?-1:1;
  }

  /* ---------------- tempo real (Supabase Realtime) ---------------- */
  const myId=()=>window.hhMesa?.state?.player||`gm:${window.hhMesa?.state?.gmCode||""}`;
  async function connect(){
    const M=window.hhMesa;if(!M?.channel||G.chan)return;
    try{const ch=await M.channel(`hh-chalet-${M.state.mesa||M.state.gmCode||M.state.player}`);if(!ch)return;
      ch.on("broadcast",{event:"pos"},({payload:p})=>{if(!p||p.id===myId())return;const o=G.others.get(p.id)||{x:p.x,y:p.y,trail:[]};
        Object.assign(o,{id:p.id,n:p.n,lk:p.lk,map:p.m,tx:p.x,ty:p.y,dir:p.d,mv:p.mv,pm:p.pm,seen:Date.now()});if(o.map!==p.m||Math.hypot(o.x-p.x,o.y-p.y)>80){o.x=p.x;o.y=p.y;}G.others.set(p.id,o);});
      ch.on("broadcast",{event:"bye"},({payload:p})=>{G.others.delete(p?.id);});
      ch.on("broadcast",{event:"sync"},()=>{A()?.load?.().then(()=>{objKey="";syncNpcs();}).catch(()=>{});});
      ch.on("broadcast",{event:"emote"},({payload:p})=>{const o=G.others.get(p?.id);if(o){o.emote=p.e;o.emoteT=Date.now();}});
      ch.subscribe();G.chan=ch;}catch(e){console.warn("chalé ao vivo indisponível",e);}
  }
  function send(force){
    if(!G.chan)return;const now=Date.now();if(!force&&now-G.lastSend<(P.moving?120:1500))return;G.lastSend=now;
    const M=window.hhMesa,L=look();
    G.chan.send({type:"broadcast",event:"pos",payload:{id:myId(),n:A().myKey(),lk:{hair:L.hair,skin:L.skin,shirt:L.shirt,pants:L.pants,color:L.color,sprite:L.sprite},m:P.map,x:Math.round(P.x),y:Math.round(P.y),d:P.dir,mv:P.moving,pm:partnerId()}}).catch(()=>{});
  }
  function notify(){try{G.chan?.send({type:"broadcast",event:"sync",payload:{}});}catch(e){}objKey="";}
  function emote(e){P.emote=e;P.emoteT=Date.now();try{G.chan?.send({type:"broadcast",event:"emote",payload:{id:myId(),e}});}catch(e2){}}

  /* ---------------- tela ---------------- */
  /* foto de um quarto como ele está agora (menu do chalé) */
  const shots=new Map();
  function roomShot(n,z=1){
    if(!A()?.state)return "";if(!sheetsReady()){clearTimeout(roomShot.t);roomShot.t=setTimeout(()=>document.dispatchEvent(new CustomEvent("hh:sitio-icons")),500);return "";}
    const i=[0,1,2,3,4,5,6,7].find(q=>roomName(q)===n);if(i==null)return "";const key=JSON.stringify([n,z,roomData(n)]);const old=shots.get(n+z);if(old?.key===key)return old.u;
    const sp=FLOOR.up,r=sp.rooms[i],top=isTop(r),X=r.x*T-2,Y=(r.y-(top?2:1))*T,w=sp.rw*T+4,h=(sp.rh+(top?2:1))*T,c=document.createElement("canvas");c.width=w*z;c.height=h*z;const gg=c.getContext("2d");gg.imageSmoothingEnabled=false;gg.scale(z,z);gg.translate(-X,-Y);gg.drawImage(ground("up"),0,0);
    const L=objects("up").filter(o=>o.k==="furn"&&o.room===i).sort((p,q)=>(q.flat?1:0)-(p.flat?1:0)||p.base-q.base);for(const o of L)try{drawFurn(gg,o.f,o.x,o.y,o.c,o.o,0);}catch(e){}
    let u="";try{u=c.toDataURL();}catch(e){return "";}shots.set(n+z,{key,u});return u;
  }
  function open(map,who,build){
    const a=A();if(map==="room"){const i=[0,1,2,3,4,5,6,7].find(q=>roomName(q)===who),r=FLOOR.up.rooms[i??0],top=isTop(r);Object.assign(P,{map:"up",x:(r.door.x+.5)*T,y:(top?r.y+FLOOR.up.rh-.4:r.y+.9)*T,dir:top?"up":"down",trail:[]});}
    if(map==="in")Object.assign(P,{map:"in",x:1.6*T,y:FRONT.y*T+12,dir:"right",trail:[]});if(!a?.state){toast("Abra o chalé primeiro.");return;}
    OUT=OUT||outGrid();TREES=TREES||trees();objKey="";refreshObjects();syncNpcs();
    if(!root){
      root=document.createElement("div");root.className="cg7";root.innerHTML=`<canvas class="cg7-cv"></canvas>
        <div class="cg7-hud"><span class="cg7-place"></span><span class="cg7-clock"></span><span class="cg7-live" title="Quem está no chalé agora"></span>
          <button type="button" class="cg7-btn" data-cg="emote" title="Emoji">💬</button><button type="button" class="cg7-btn cg7-buildbtn" data-cg="build" hidden>🛠 Construir</button><button type="button" class="cg7-btn" data-cg="close">✕ Sair</button></div>
        <div class="cg7-emotes" hidden>${["❤️","😄","👋","⭐","😴","❗","🎉","🍓"].map(e=>`<button type="button" data-cg="em" data-v="${e}">${e}</button>`).join("")}</div>
        <div class="cg7-hint" hidden></div>
        <aside class="cg7-buildbar" hidden></aside>
        <div class="cg7-dialog" hidden></div>
        <div class="cg7-pad"><span class="cg7-stick"><i></i></span><button type="button" class="cg7-a" data-cg="act">A</button></div>
        <div class="cg7-fade"></div>`;
      document.body.appendChild(root);cv=root.querySelector(".cg7-cv");g=cv.getContext("2d");
      root.addEventListener("click",onClick);root.addEventListener("input",onInput);root.addEventListener("change",onInput);cv.addEventListener("pointermove",onMove);cv.addEventListener("pointerdown",onDown);
      const st=root.querySelector(".cg7-stick");
      const jm=e=>{const r=st.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),L=Math.max(1,Math.hypot(dx,dy)),k=Math.min(1,L/40);joy={x:dx/L*k,y:dy/L*k,on:true};st.querySelector("i").style.transform=`translate(${dx/L*k*28}px,${dy/L*k*28}px)`;};
      st.addEventListener("pointerdown",e=>{st.setPointerCapture(e.pointerId);jm(e);});st.addEventListener("pointermove",e=>{if(joy.on)jm(e);});
      const je=()=>{joy={x:0,y:0,on:false};st.querySelector("i").style.transform="";};st.addEventListener("pointerup",je);st.addEventListener("pointercancel",je);
      addEventListener("resize",resize);
    }
    root.hidden=false;document.body.classList.add("cg7-open");resize();
    addEventListener("keydown",kd);addEventListener("keyup",ku);
    connect().then(()=>send(true));
    cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);sfx("page");
    if(map==="room"&&build){setTimeout(()=>{if(!G.build&&!root.hidden)toggleBuild(true);},250);return;}
    say(P.map==="out"?"Bem-vindo à fazenda do chalé! Ande com WASD/setas (ou o direcional) e use E/Espaço (ou A) para interagir.":"");
  }
  /* a porta da frente leva para o sítio (sitio-v8.js) */
  function leaveHome(){if(window.hhSitio?.on){sfx("select");close();window.hhSitio.back();}else if(window.hhSitio){close();window.hhSitio.open();}else go("out",HOUSE.spawn.x,HOUSE.spawn.y,"down");}
  /* sair pelo botão: volta para onde estava (sítio ou menu) */
  function quit(){if(window.hhSitio?.on)leaveHome();else{close();window.hhChalet?.open();}}
  function close(){
    if(!root||root.hidden)return;root.hidden=true;document.body.classList.remove("cg7-open");cancelAnimationFrame(raf);G.build=null;G.dialog=null;
    removeEventListener("keydown",kd);removeEventListener("keyup",ku);keys.clear();
    try{G.chan?.send({type:"broadcast",event:"bye",payload:{id:myId()}});}catch(e){}
  }
  function resize(){
    if(!root||root.hidden)return;const W=innerWidth,H=innerHeight;
    scale=Math.max(2,Math.min(4,Math.floor(Math.min(W/340,H/220))));
    vw=Math.ceil(W/scale);vh=Math.ceil(H/scale);cv.width=vw*2;cv.height=vh*2;cv.style.width=`${vw*scale}px`;cv.style.height=`${vh*scale}px`;g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
  }
  const kmap={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
  function kd(e){
    if(root.hidden)return;if(e.target.closest?.("input,textarea,select"))return;
    if(kmap[e.code]){keys.add(kmap[e.code]);e.preventDefault();}
    if(["KeyE","Space","Enter"].includes(e.code)){e.preventDefault();if(!e.repeat)interact();}
    if(e.code==="Escape"){e.preventDefault();if(G.dialog)closeDialog();else if(G.build)toggleBuild(false);else quit();}
    if(e.code==="KeyB"&&(inMyRoom()||G.build))toggleBuild();
    if(G.build&&G.build.cur){if(e.code==="Delete"||e.code==="Backspace"){e.preventDefault();buildCmd("pdel");}if(e.code==="KeyR")buildCmd("pflip");}
  }
  function ku(e){if(kmap[e.code])keys.delete(kmap[e.code]);}

  /* ---------------- laço principal ---------------- */
  function loop(t){
    const dt=Math.min(.05,(t-last)/1000);last=t;
    try{update(dt,t);draw(t);}catch(e){if(!loop.err){loop.err=1;console.error(e);}window.__cgErr=String(e?.stack||e);}
    raf=requestAnimationFrame(loop);
  }
  function update(dt,t){
    refreshObjects();
    let mx=(keys.has("r")?1:0)-(keys.has("l")?1:0),my=(keys.has("d")?1:0)-(keys.has("u")?1:0);
    if(joy.on&&Math.hypot(joy.x,joy.y)>.25){mx=joy.x;my=joy.y;}
    if(G.dialog||G.fadeTo){mx=0;my=0;}
    const L=Math.hypot(mx,my);P.moving=L>.1;
    if(P.moving){mx/=Math.max(1,L);my/=Math.max(1,L);const sp=78*dt;
      if(Math.abs(mx)>Math.abs(my))P.dir=mx<0?"left":"right";else P.dir=my<0?"up":"down";
      const nx=P.x+mx*sp,ny=P.y+my*sp;if(!blocked(P.map,nx,P.y))P.x=nx;if(!blocked(P.map,P.x,ny))P.y=ny;P.anim+=dt;
      P.trail.push([P.x,P.y]);if(P.trail.length>14)P.trail.shift();}
    /* portas */
    if(!G.fadeTo){
      if(P.map==="out"&&hit(HOUSE.door,P.x,P.y))go("in",1.6*T,FRONT.y*T+12,"right");
      else if(P.map==="in"&&P.x<T*.55&&Math.floor(P.y/T)===FRONT.y)leaveHome();
      else if(P.map==="in"&&P.moving&&hit(STAIRS.in.trig,P.x,P.y))go("up",3.7*T,10.6*T,"right");
      else if(P.map==="up"&&P.moving&&hit(STAIRS.up.trig,P.x,P.y))go("in",22.9*T,10.4*T,"down");
    }
    if(G.fadeTo){G.fade+=dt*4;if(G.fade>=1&&!G.fadeTo.done){Object.assign(P,G.fadeTo.p);P.trail=[];G.fadeTo.done=true;send(true);}if(G.fade>=2){G.fade=0;G.fadeTo=null;}}
    for(const n of G.npcs)stepNpc(n,dt);
    for(const [id,o] of G.others){if(Date.now()-o.seen>12000){G.others.delete(id);continue;}o.x+=(o.tx-o.x)*Math.min(1,dt*10);o.y+=(o.ty-o.y)*Math.min(1,dt*10);if(o.mv)o.anim=(o.anim||0)+dt;
      o.trail.push([o.x,o.y]);if(o.trail.length>14)o.trail.shift();}
    send();
    /* dica de interação */
    const tgt=G.build?null:target();G.hint=tgt;
    const hintEl=root.querySelector(".cg7-hint");
    if(tgt&&!G.dialog){hintEl.hidden=false;hintEl.textContent=`${matchMedia("(pointer:coarse)").matches?"A":"E"} · ${hintText(tgt)}`;}else hintEl.hidden=true;
    /* HUD */
    if(!update.hud||t-update.hud>500){update.hud=t;hud();}
  }
  const hit=(r,x,y)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
  function go(map,x,y,dir){G.fadeTo={p:{map,x,y,dir},done:false};G.fade=0;sfx("select");}
  function target(){
    const fx=P.x+({left:-12,right:12,up:0,down:0}[P.dir]),fy=P.y-4+({up:-12,down:10,left:0,right:0}[P.dir]);
    let best=null,bd=1e9;
    for(const o of OBJ[P.map]){if(!o.act)continue;let d;
      if(o.rect){if(!hit({x:o.rect.x-4,y:o.rect.y-4,w:o.rect.w+8,h:o.rect.h+8},fx,fy))continue;d=0;}
      else{d=Math.hypot(o.x+(o.k==="furn"?FURN[o.f].w*T/2:0)-fx,(o.k==="furn"?o.y+FURN[o.f].h*T/2:o.y-6)-fy);if(d>18)continue;}
      if(d<bd){bd=d;best=o;}}
    for(const n of G.npcs){if(n.map!==P.map||n.hidden)continue;const d=Math.hypot(n.x-fx,n.y-6-fy);if(d<16&&d<bd){bd=d;best={act:"npc",n,label:n.r.name};}}
    for(const [,o] of G.others){if(o.map!==P.map)continue;const d=Math.hypot(o.x-fx,o.y-6-fy);if(d<16&&d<bd){bd=d;best={act:"other",o,label:o.n};}}
    return best;
  }
  function hintText(o){
    const s=A().state;
    if(o.act==="plot"){const pl=s.plots[o.i];if(!pl)return "Plantar";return Date.now()>=pl.end?`Colher ${A().cropName(pl.slug)}`:`${A().cropName(pl.slug)} crescendo`;}
    if(o.act==="lockedplot")return "Canteiro trancado (reforma do chalé)";
    if(o.act==="mail")return s.mail[A().myKey()]===A().BRT().day?"Correio (já aberto hoje)":"Abrir o correio ✉";
    if(o.act==="sign")return `${o.label} · ♥ ${Number(s.rooms?.[o.n]?.hearts||0)}`;
    if(o.act==="atree"){const t=s.trees?.[o.i];return !t?"Plantar muda de Apricorn":Date.now()>=t.next?"Colher Apricorns":`Apricorn crescendo`;}
    if(o.act==="otree"){const t=s.orchard?.[o.i];return !t?"Plantar árvore de berry":Date.now()>=t.next?`Colher ${A().itemName(t.slug)}`:"Árvore crescendo";}
    if(o.act==="forge")return "Usar a Forja";if(o.act==="csign")return o.label;if(o.act==="gh")return "Estufa";
    if(o.act==="bed")return "Descansar";if(o.act==="tab")return o.label;if(o.act==="zone")return o.label;if(o.act==="up"||o.act==="down")return o.label;if(o.act==="npc")return `${o.label}`;if(o.act==="other")return `Acenar para ${o.label}`;
    return o.label||"Olhar";
  }
  function hud(){
    const a=A(),t=a.BRT();
    root.querySelector(".cg7-clock").textContent=`${String(t.h).padStart(2,"0")}:${String(t.m).padStart(2,"0")} · Brasília`;
    let place=P.map==="out"?"Fazenda do chalé":P.map==="in"?"Térreo · Hall de entrada":"2º andar · Corredor";
    if(P.map!=="out"){const i=roomIndexAt(Math.floor(P.x/T),Math.floor((P.y-4)/T));if(i>=0)place=P.map==="in"?`Térreo · ${ZONES[i].name}`:`2º andar · ${roomTitle(roomName(i))}`;}
    root.querySelector(".cg7-place").textContent=place;
    const here=[...G.others.values()].map(o=>o.n);root.querySelector(".cg7-live").textContent=`● ${here.length+1} no chalé`;root.querySelector(".cg7-live").title=[a.myKey(),...here].join(", ");
    root.querySelector(".cg7-buildbtn").hidden=buildHere()<0&&!G.build;
  }
  /* índice do quarto em que dá para construir agora (o seu; o Mestre também nos de NPC) */
  function buildHere(){if(P.map!=="up")return -1;const i=roomIndexAt(Math.floor(P.x/T),Math.floor((P.y-4)/T));return i>=0&&canBuild(i)?i:-1;}
  const inMyRoom=()=>buildHere()>=0;

  /* ---------------- interação ---------------- */
  function rectOf(o){const r=cv.getBoundingClientRect();const cam=camera();const x=(o?.x??P.x)-cam.x,y=(o?.y??P.y)-cam.y;return {left:r.left+x*scale,top:r.top+(y-8)*scale,width:16*scale,height:16*scale};}
  async function interact(){
    if(G.dialog){const first=root.querySelector(".cg7-dialog [data-cg]:not([disabled])");if(first&&G.dialog.enter)first.click();else closeDialog();return;}
    if(G.build)return;
    const o=G.hint;if(!o)return;const a=A(),s=a.state;a.ui.rect=rectOf(o.rect?{x:o.rect.x+o.rect.w/2-8,y:o.rect.y+o.rect.h/2}:o);
    if(o.act==="plot"){const pl=s.plots[o.i];
      if(!pl){const seeds=[...a.CROPS.map(c=>({slug:c.slug,name:a.itemName(c.slug),h:c.h,cost:c.cost,img:FA()?FA().berry(c.slug):a.itemSprite(c.slug)})),...s.customCrops.map(c=>({slug:`c:${c.id}`,name:c.name,h:c.h,cost:c.cost,emo:c.icon}))];
        dialog(`<b>O que plantar neste canteiro?</b><div class="cg7-seeds">${seeds.map(c=>`<button type="button" data-cg="plant" data-v="${esc(c.slug)}" data-w="${o.i}">${c.img?`<img src="${esc(c.img)}" alt="">`:`<span>${esc(c.emo)}</span>`}<b>${esc(c.name.replace(/ Berry$/,""))}</b><small>${c.h}h · ₽${c.cost}</small></button>`).join("")}</div>`);return;}
      if(Date.now()>=pl.end){await a.harvest(o.i);notify();return;}
      const left=pl.end-Date.now(),m=Math.ceil(left/6e4);say(`${a.cropName(pl.slug)} plantado por ${pl.byName||"alguém"}. Falta ${m>=60?`${Math.floor(m/60)}h${String(m%60).padStart(2,"0")}`:`${m} min`}.`);return;}
    if(o.act==="lockedplot"){say("Esse canteiro ainda está coberto de mato. Uma reforma do chalé (aba Casa) libera mais canteiros.");return;}
    if(o.act==="mail"){if(s.mail[a.myKey()]===a.BRT().day){say("A caixa está vazia. O carteiro passa de novo amanhã (horário de Brasília).");return;}await a.openMail();notify();const gft=a.ui.mailGift;if(gft)say(`✉ Carta para ${esc(a.myKey())}! Dentro tinha: <b>${esc(a.itemName(gft.slug))} ×${gft.n}</b>${gft.money?` e ₽ ${gft.money}`:""}.`);return;}
    if(o.act==="board"){const notes=s.mural.slice(0,4);
      dialog(`<b>📌 Mural do chalé</b>${notes.length?`<ul class="cg7-notes">${notes.map(m=>`<li style="--c:${esc(m.color)}">${esc(m.text)}<small>— ${esc(m.name)}</small></li>`).join("")}</ul>`:"<p>Nenhum recado ainda.</p>"}
        <div class="cg7-row"><input class="cg7-in" maxlength="160" placeholder="Escreva um recado…"><button type="button" data-cg="note">Pregar</button></div>`,false);setTimeout(()=>root.querySelector(".cg7-in")?.focus(),30);return;}
    if(o.act==="atree"){const t=s.trees?.[o.i];
      if(!t){dialog(`<b>Plantar uma muda de Apricorn (₽ ${a.TREE_COST})</b><div class="cg7-seeds">${a.APRS.map(x=>`<button type="button" data-cg="tplant" data-v="${x.k}" data-w="${o.i}"><img src="${a.itemSprite(a.aprSlug(x.k))}" alt=""><b>${esc(x.n)}</b></button>`).join("")}</div>`);return;}
      if(Date.now()>=t.next){await a.harvestTree(o.i);notify();return;}
      const m=Math.ceil((t.next-Date.now())/6e4);say(`Apricorn ${esc(a.APRS.find(x=>x.k===t.c)?.n||"")} de ${esc(t.byName||"alguém")}. Frutos em ${m>=60?`${Math.floor(m/60)}h${String(m%60).padStart(2,"0")}`:`${m} min`}.`);return;}
    if(o.act==="otree"){const t=s.orchard?.[o.i];
      if(!t){dialog(`<b>Plantar uma árvore de berry</b><div class="cg7-seeds">${a.CROPS.map(c=>`<button type="button" data-cg="oplant" data-v="${c.slug}" data-w="${o.i}"><img src="${FA()?FA().berry(c.slug):a.itemSprite(c.slug)}" alt=""><b>${esc(a.itemName(c.slug).replace(/ Berry$/,""))}</b><small>₽${c.cost*5}</small></button>`).join("")}</div>`);return;}
      if(Date.now()>=t.next){await a.harvestOrchard(o.i);notify();return;}
      const m=Math.ceil((t.next-Date.now())/6e4);say(`Árvore de ${esc(a.itemName(t.slug))}. Frutas em ${m>=60?`${Math.floor(m/60)}h${String(m%60).padStart(2,"0")}`:`${m} min`}.`);return;}
    if(o.act==="forge"){const mine=s.forge.findIndex(f=>f&&f.by===a.me()&&Date.now()>=f.end);if(mine>=0){await a.forgeClaim(mine);notify();return;}
      const free=s.forge.findIndex(f=>!f);const busy=s.forge.filter(Boolean).map(f=>`${esc(f.byName)}: ${esc(a.itemName(f.out[0]))} (${Date.now()>=f.end?"pronto":`${Math.ceil((f.end-Date.now())/6e4)} min`})`);
      dialog(`<b>⚒ Forja</b>${busy.length?`<p>${busy.join("<br>")}</p>`:""}${free>=0?`<div class="cg7-seeds">${a.RECIPES.filter(r=>r.lvl<=s.build.forge).map(r=>{const ok=!!a.recipeNeed(r);return `<button type="button" data-cg="forge" data-v="${r.id}" data-w="${free}" ${ok?"":"disabled"}><img src="${a.itemSprite(r.out[0])}" alt=""><b>${esc(a.itemName(r.out[0]))}</b><small>${r.any?`${r.any} Apricorn`:Object.entries(r.need).map(([k,n])=>`${n} ${esc(a.APRS.find(x=>x.k===k).n)}`).join(" + ")} · ${r.h}h</small></button>`;}).join("")}</div>`:"<p>Todas as bancadas estão ocupadas.</p>"}
        <div class="cg7-row"><button type="button" data-cg="tabopen" data-v="forja">Abrir a Forja completa</button><button type="button" data-cg="ok">Fechar</button></div>`);return;}
    if(o.act==="csign"){dialog(`<b>🔨 ${esc(o.label)}</b><p>${o.what==="forge"?"Aqui vai ficar a Forja: Apricorn vira Pokébola especial.":"Aqui vai ficar o Pomar de Apricorn."} Dá para construir em <b>Melhorias</b>.</p><div class="cg7-row"><button type="button" data-cg="tabopen" data-v="construir">Ver melhorias</button><button type="button" data-cg="ok">Fechar</button></div>`);return;}
    if(o.act==="gh"){say("A estufa mantém tudo quentinho: a horta cresce 25% mais rápido.");return;}
    if(o.act==="scare"){say("O espantalho guarda a horta. Dizem que ele pisca quando ninguém está olhando…");return;}
    if(o.act==="pond"){say("A água do lago é geladinha. Os Pokémon de Água moradores adoram nadar aqui.");return;}
    if(o.act==="fire"){say("A lareira estala. Que quentinho…");emote("😊");return;}
    if(o.act==="enter"){go("in",1.6*T,FRONT.y*T+12,"right");return;}
    if(o.act==="exit"){leaveHome();return;}
    if(o.act==="up"){go("up",3.7*T,10.6*T,"right");return;}
    if(o.act==="down"){go("in",22.9*T,10.4*T,"down");return;}
    if(o.act==="zone"){const z=ZONES[o.i];say(`<b>${esc(z.name)}</b> · ${esc(ZONE_TIP[o.i])}`);return;}
    if(o.act==="tab"){dialog(`<b>${esc(o.label)}</b><p>${esc(o.text||"")}</p><div class="cg7-row"><button type="button" data-cg="tabopen" data-v="${esc(o.tab)}">${esc(o.btn||"Abrir")}</button><button type="button" data-cg="ok">Fechar</button></div>`);return;}
    if(o.act==="look"){say(esc(o.say||"Bonito, né?"));if(o.f==="guitar"||o.f==="radio")emote("🎵");return;}
    if(o.act==="sign"){const liked=s.rooms?.[o.n]?.by?.[a.myKey()]===a.BRT().day,mine=a.myRoom()?.n===o.n||(npcRoom(o.n)&&isGm());
      dialog(`<b>${esc(roomTitle(o.n))}</b>${s.rooms?.[o.n]?.motto?`<p>“${esc(s.rooms[o.n].motto)}”</p>`:""}<p>♥ ${Number(s.rooms?.[o.n]?.hearts||0)}</p>
        <div class="cg7-row">${mine?`<button type="button" data-cg="ok">${npcRoom(o.n)?"Você cuida deste quarto":"É o meu quarto!"}</button>`:`<button type="button" data-cg="like" data-v="${esc(o.n)}" ${liked?"disabled":""}>${liked?"Você já deixou ♥ hoje":"Deixar um ♥"}</button>`}<button type="button" data-cg="ok">Fechar</button></div>`);return;}
    if(o.act==="bed"){const rn=o.room!=null?roomName(o.room):"",mine=rn&&rn===a.myRoom()?.n;say(mine?"Você deitou um pouco… Zzz… Que soninho bom.":npcRoom(rn)?"A cama está arrumadinha para quem vier visitar.":`Essa cama é de ${esc(rn)}. Melhor não bagunçar!`);if(mine){G.sleep=performance.now();emote("😴");}return;}
    if(o.act==="plush"){say(`Uma pelúcia de Pokémon. Fofa demais!`);emote("❤️");return;}
    if(o.act==="pc"){say("O PC está ligado. Na tela: “Caixa 1 — tudo em ordem”.");return;}
    if(o.act==="tv"){say("Está passando um especial sobre Concursos Pokémon!");return;}
    if(o.act==="npc"){const r=o.n.r;say(`${esc(r.name)} (de ${esc(r.ownerName)}) está feliz morando aqui. ♥`);o.n.heart=performance.now();sfx("select");return;}
    if(o.act==="other"){emote("👋");return;}
  }
  const ZONE_TIP=["a despensa abre a Horta.","a lareira esquenta e a TV sempre tem algo passando.","a mesa guarda a planta da Reforma e o livro de visitas mostra os quartos.","a bancada leva às Melhorias e a bigorna à Forja.","o boneco leva ao Treino dos moradores.","o mapa grande organiza as Coletas."];
  function dialog(html,enter=true){G.dialog={enter};const d=root.querySelector(".cg7-dialog");d.hidden=false;d.innerHTML=`<div class="cg7-box">${html}</div>`;keys.clear();}
  function say(html){if(!html)return;dialog(`<p>${html}</p><span class="cg7-more">▼</span>`,false);}
  function closeDialog(){G.dialog=null;const d=root.querySelector(".cg7-dialog");d.hidden=true;d.innerHTML="";}
  async function onClick(e){
    const b=e.target.closest("[data-cg]");
    if(!b){if(e.target.closest(".cg7-dialog")&&!e.target.closest("input,button"))closeDialog();return;}
    const a=A(),k=b.dataset.cg,v=b.dataset.v;a.ui.rect=b.getBoundingClientRect();
    if(k==="close")return quit();
    if(k==="act")return interact();
    if(k==="ok")return closeDialog();
    if(k==="emote"){const el=root.querySelector(".cg7-emotes");el.hidden=!el.hidden;return;}
    if(k==="em"){emote(v);root.querySelector(".cg7-emotes").hidden=true;return;}
    if(k==="build")return toggleBuild();
    if(k==="plant"){closeDialog();await a.plant(Number(b.dataset.w),v);notify();return;}
    if(k==="tplant"){closeDialog();await a.plantTree(Number(b.dataset.w),v);notify();return;}
    if(k==="oplant"){closeDialog();await a.plantOrchard(Number(b.dataset.w),v);notify();return;}
    if(k==="forge"){closeDialog();await a.forgeStart(Number(b.dataset.w),v);notify();return;}
    if(k==="tabopen"){closeDialog();close();a.openTab(v);return;}
    if(k==="like"){closeDialog();await a.likeRoom(v);notify();return;}
    if(k==="note"){const t=root.querySelector(".cg7-in")?.value;if(t&&t.trim()){await a.postMural(t);notify();closeDialog();say("Recado pregado no mural! 📌");}return;}
    if(k==="pick"){const mon=Number(b.dataset.w||0)||null;G.sel=!v||(v===G.sel&&mon===G.selMon&&!G.carry)?null:v;G.selMon=mon;G.carry=null;if(G.build)G.build.cur=null;buildBar();return;}
    if(buildCmd(k,v,b))return;
    if(k==="bsave")return saveBuild();
    if(k==="bundo"){if(G.build.undo.length){G.build.layout=JSON.parse(G.build.undo.pop());G.build.cur=null;G.carry=null;buildBar();}return;}
    if(k==="bclear"){G.build.undo.push(JSON.stringify(G.build.layout));G.build.layout=[];G.build.cur=null;buildBar();return;}
    if(k==="bcancel")return toggleBuild(false);
  }

  /* ---------------- Modo Construção ---------------- */
  const HEX=/^#[0-9a-f]{6}$/i;
  function toggleBuild(on=!G.build){
    if(on){const i=buildHere();if(i<0){toast("O Modo Construção funciona dentro do seu quarto, no 2º andar.");return;}const n=roomName(i),rd=roomData(n);
      const b={map:"up",i,n,layout:JSON.parse(JSON.stringify(layoutOf(n))),undo:[],deco:{...(rd.deco||{})},title:rd.title||"",motto:rd.motto||"",tab:"moveis",cat:CATS[0][0],cur:null};
      G.build=b;G.sel=null;G.carry=null;closeDialog();}
    else{G.build=null;G.carry=null;G.sel=null;}
    root.classList.toggle("building",!!G.build);buildBar();
  }
  const iconCache=new Map();
  function furnIcon(k,col){const key=k+col;let u=iconCache.get(key);if(u)return u;const c=furnSprite(k,col);if(!c)return "";
    /* recorta o que tem desenho, para o ícone ficar grande */
    const cg=c.getContext("2d"),d=cg.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;}
    if(x1<x0){u=c.toDataURL();}else{const o=document.createElement("canvas");o.width=x1-x0+1;o.height=y1-y0+1;o.getContext("2d").drawImage(c,-x0,-y0);u=o.toDataURL();}
    iconCache.set(key,u);return u;}
  function texIcon(kind,isWall,acc){const key=`${kind}${isWall}${acc}`;let u=iconCache.get(key);if(u)return u;if(!sheetsReady())return "";
    const c=document.createElement("canvas");c.width=40;c.height=26;const gg=c.getContext("2d");
    if(isWall){const k=Math.max(0,WALL_KIND.indexOf(kind));texFill(gg,k,1,0,0,40,26,kind==="estrelas"||kind==="madeira"?null:wallRamp(kind==="lisa"&&!acc?"#e8d7a8":acc));}
    else{const k=Math.max(0,FLOOR_KIND.indexOf(kind));texFill(gg,k,0,0,0,40,26,k===3?carpetRamp(acc):null);}
    u=c.toDataURL();iconCache.set(key,u);return u;}
  const WALL_LABEL={listras:"Listras",flores:"Florido",estrelas:"Estrelas",madeira:"Madeira",xadrez:"Xadrez",ondas:"Ondas",lisa:"Lisa"};
  const FLOOR_LABEL={madeira:"Madeira",pedra:"Pedra",tatame:"Tatame",carpete:"Carpete",xadrez:"Xadrez",parquet:"Taco"};
  const swatches=(cmd,cur,extra="")=>`<div class="cg7-sw">${extra}${PAL.map(c=>`<button type="button" class="${(cur||"").toLowerCase()===c?"on":""}" style="--c:${c}" data-cg="${cmd}" data-v="${c}" title="${c}"></button>`).join("")}<label class="cg7-pick" title="Outra cor"><input type="color" data-cgin="${cmd}" value="${HEX.test(cur||"")?cur:"#e0393e"}"><span>+</span></label></div>`;
  function buildBar(){
    const el=root.querySelector(".cg7-buildbar");if(!G.build){el.hidden=true;el.innerHTML="";return;}
    const keep=el.querySelector(".cg7-bbody")?.scrollTop||0;
    el.hidden=false;const b=G.build,col=roomColor(b.n),d=b.deco,npc=!!npcRoom(b.n),cur=b.cur&&b.layout.includes(b.cur)?b.cur:(b.cur=null);
    let body="";
    if(cur&&b.tab==="moveis"){const F=FURN[cur.t];body+=`<section class="cg7-piece"><div class="cg7-ph"><img src="${furnIcon(cur.t,cur.c||col)}" alt=""><b>${esc(F.label)}</b><button type="button" data-cg="pclose" title="Fechar">✕</button></div>
      ${cur.t==="plush"?"":`<small>Cor da peça</small>${swatches("pcolor",cur.c,`<button type="button" class="auto ${cur.c?"":"on"}" data-cg="pcolor" data-v="" title="Na cor do quarto">◎</button>`)}`}
      <div class="cg7-acts"><button type="button" data-cg="pflip">⇋ Espelhar</button><button type="button" data-cg="pmove">✥ Mover</button><button type="button" data-cg="pdel">🗑 Tirar</button></div></section>`;}
    if(b.tab==="moveis"){
      const mons=(state.pokemon||[]).filter(p=>Number(p.apiData?.pokemonId||0)>0).slice(0,30);
      body+=`<div class="cg7-chips">${CATS.map(([c])=>`<button type="button" class="${b.cat===c?"on":""}" data-cg="bcat" data-v="${c}">${c}</button>`).join("")}<button type="button" class="${b.cat==="Pelúcias"?"on":""}" data-cg="bcat" data-v="Pelúcias">Pelúcias</button></div>`;
      if(b.cat==="Pelúcias")body+=mons.length?`<div class="cg7-cat mons">${mons.map(p=>`<button type="button" class="${G.sel==="plush"&&G.selMon===Number(p.apiData.pokemonId)?"on":""}" data-cg="pick" data-v="plush" data-w="${Number(p.apiData.pokemonId)}" title="Pelúcia de ${esc(p.name)}"><img src="${dollSrc(p.apiData.pokemonId)}" alt=""></button>`).join("")}</div>`:`<p class="cg7-tip">Os Pokémon da sua ficha viram pelúcias aqui.</p>`;
      else{const list=CATS.find(c=>c[0]===b.cat)?.[1]||[];body+=`<div class="cg7-cat">${list.map(k=>{const F=FURN[k];return `<button type="button" class="${G.sel===k&&!G.carry?"on":""}" data-cg="pick" data-v="${k}" title="${F.label} (${F.w}×${F.h})"><img src="${furnIcon(k,col)}" alt=""><small>${F.label}</small></button>`;}).join("")}</div>`;}
      body+=`<p class="cg7-tip">${G.carry?"Clique no chão para soltar a peça.":G.sel?(FURN[G.sel]?.wall?"Clique na faixa da parede para pendurar.":"Clique no chão para pôr. Clique num móvel para editar."):"Escolha uma peça, ou clique num móvel do quarto para mudar a cor, espelhar, mover ou tirar."}${G.sel?` <button type="button" data-cg="pick" data-v="">✋ Parar de pôr</button>`:""}</p>`;
    }else{
      body+=`<b class="cg7-sub">Cor do quarto</b><small class="cg7-note">Móveis sem cor própria, cortina e detalhes.</small>${swatches("dcolor",d.color||col)}
        <b class="cg7-sub">Papel de parede</b><div class="cg7-tex">${WALL_KIND.map(k=>`<button type="button" class="${(d.wall||"listras")===k?"on":""}" data-cg="dset" data-w="wall" data-v="${k}"><img src="${texIcon(k,1,d.wallColor||col)}" alt=""><small>${WALL_LABEL[k]}</small></button>`).join("")}</div>
        <small>Cor da parede</small>${swatches("dwall",d.wallColor,`<button type="button" class="auto ${d.wallColor?"":"on"}" data-cg="dwall" data-v="" title="Igual ao quarto">◎</button>`)}
        <b class="cg7-sub">Piso</b><div class="cg7-tex">${FLOOR_KIND.map(k=>`<button type="button" class="${(d.floor||"madeira")===k?"on":""}" data-cg="dset" data-w="floor" data-v="${k}"><img src="${texIcon(k,0,d.floorColor||col)}" alt=""><small>${FLOOR_LABEL[k]}</small></button>`).join("")}</div>
        ${(d.floor||"madeira")==="carpete"?`<small>Cor do carpete</small>${swatches("dfloor",d.floorColor,`<button type="button" class="auto ${d.floorColor?"":"on"}" data-cg="dfloor" data-v="" title="Igual ao quarto">◎</button>`)}`:""}
        ${isTop(FLOOR.up.rooms[b.i])?`<b class="cg7-sub">Cortina</b><div class="cg7-chips">${[["cor","Na cor do quarto"],["branca","Branca"],["nenhuma","Sem cortina"]].map(([k,l])=>`<button type="button" class="${(d.curtain||"cor")===k?"on":""}" data-cg="dset" data-w="curtain" data-v="${k}">${l}</button>`).join("")}</div>`:""}
        ${npc?`<b class="cg7-sub">Nome do quarto</b><input class="cg7-in" data-cgin="title" maxlength="40" placeholder="${esc(npcRoom(b.n).title)}" value="${esc(b.title)}">`:""}
        <b class="cg7-sub">Plaquinha da porta</b><input class="cg7-in" data-cgin="motto" maxlength="90" placeholder="Uma frase para quem passar…" value="${esc(b.motto)}">`;
    }
    el.innerHTML=`<header><b>🛠 ${esc(roomTitle(b.n))}</b><small>${b.layout.length}/${MAX_PIECES} peças</small></header>
      <nav class="cg7-tabs"><button type="button" class="${b.tab==="moveis"?"on":""}" data-cg="btab" data-v="moveis">🪑 Móveis</button><button type="button" class="${b.tab==="estilo"?"on":""}" data-cg="btab" data-v="estilo">🎨 Estilo</button></nav>
      <div class="cg7-bbody">${body}</div>
      <footer><button type="button" data-cg="bundo" ${b.undo.length?"":"disabled"}>↶ Desfazer</button><button type="button" data-cg="bclear">Limpar</button><button type="button" data-cg="bcancel">Cancelar</button><button type="button" class="go" data-cg="bsave">💾 Salvar</button></footer>`;
    const bb=el.querySelector(".cg7-bbody");if(bb)bb.scrollTop=keep;
  }
  function buildCmd(k,v,b){
    const B=G.build;if(!B)return false;const cur=B.cur,snap=()=>B.undo.push(JSON.stringify(B.layout));
    if(k==="btab"){B.tab=v;buildBar();return true;}
    if(k==="bcat"){B.cat=v;buildBar();return true;}
    if(k==="pclose"){B.cur=null;buildBar();return true;}
    if(k==="pcolor"&&cur){snap();const i=B.layout.indexOf(cur);B.layout=JSON.parse(B.undo[B.undo.length-1]);const o=B.layout[i];if(v&&HEX.test(v))o.c=v;else delete o.c;B.cur=o;buildBar();return true;}
    if(k==="pflip"&&cur){snap();const i=B.layout.indexOf(cur);B.layout=JSON.parse(B.undo[B.undo.length-1]);const o=B.layout[i];if(o.fx)delete o.fx;else o.fx=1;B.cur=o;buildBar();sfx("select");return true;}
    if(k==="pdel"&&cur){snap();B.layout=B.layout.filter(o=>o!==cur);B.cur=null;buildBar();sfx("select");return true;}
    if(k==="pmove"&&cur){snap();B.layout=B.layout.filter(o=>o!==cur);G.sel=cur.t;G.selMon=cur.mon||null;G.carry={...(cur.c?{c:cur.c}:{}),...(cur.fx?{fx:1}:{}),...(cur.mon?{mon:cur.mon}:{})};B.cur=null;B.tab="moveis";buildBar();return true;}
    if(k==="dcolor"){if(HEX.test(v))B.deco.color=v;buildBar();return true;}
    if(k==="dwall"){if(HEX.test(v))B.deco.wallColor=v;else delete B.deco.wallColor;buildBar();return true;}
    if(k==="dfloor"){if(HEX.test(v))B.deco.floorColor=v;else delete B.deco.floorColor;buildBar();return true;}
    if(k==="dset"){const w=b?.dataset.w;if(["wall","floor","curtain"].includes(w)){B.deco[w]=v;buildBar();}return true;}
    return false;
  }
  function onInput(e){
    const el=e.target.closest?.("[data-cgin]");if(!el||!G.build)return;const k=el.dataset.cgin,v=el.value;
    if(k==="title"){G.build.title=v.slice(0,40);return;}if(k==="motto"){G.build.motto=v.slice(0,90);return;}
    if(!HEX.test(v))return;
    if(k==="pcolor"&&G.build.cur){G.build.cur.c=v;return;}
    if(k==="dcolor")G.build.deco.color=v;else if(k==="dwall")G.build.deco.wallColor=v;else if(k==="dfloor")G.build.deco.floorColor=v;
    if(e.type==="change")buildBar();
  }
  function camera(){
    const sp=FLOOR[P.map],W=(sp?sp.w:OUT_W)*T,H=(sp?sp.h:OUT_H)*T;
    let x=Math.round(P.x-vw/2),y=Math.round(P.y-vh/2);
    if(G.build){const s2=FLOOR[G.build.map],r=s2.rooms[G.build.i],cx=(r.x+s2.rw/2)*T,cy=(r.y+s2.rh/2-.6)*T,mob=innerWidth<=700;
      x=Math.round(cx-(mob?vw:vw-330/scale)/2);y=Math.round(cy-(mob?(118+innerHeight*.47)/2/scale:vh/2));return {x,y};}
    x=W<=vw?Math.round((W-vw)/2):Math.max(0,Math.min(W-vw,x));y=H<=vh?Math.round((H-vh)/2):Math.max(0,Math.min(H-vh,y));return {x,y};
  }
  function worldAt(e){const r=cv.getBoundingClientRect(),cam=camera();return {x:(e.clientX-r.left)/scale+cam.x,y:(e.clientY-r.top)/scale+cam.y};}
  function onMove(e){if(!G.build)return;const w=worldAt(e);G.ghost={wx:w.x,wy:w.y};}
  /* posição do mouse em coordenadas do quarto; "wall" diz se está na faixa da parede */
  function localAt(wx,wy){const sp=FLOOR[G.build.map],r=sp.rooms[G.build.i],top=isTop(r);
    const lx=Math.floor(wx/T)-r.x,ly=Math.floor(wy/T)-r.y,wy0=(r.y-(top?2:1))*T;
    const wall=wy>=wy0&&wy<r.y*T;
    if(lx<0||lx>=sp.rw)return null;if(!wall&&(ly<0||ly>=sp.rh))return null;return {x:lx,y:wall?-1:ly,wall};}
  function ghostLocal(){if(!G.ghost||!G.sel)return null;const l=localAt(G.ghost.wx,G.ghost.wy);if(!l)return null;const F=FURN[G.sel];
    if(F.wall)return l.wall||l.y===0?{x:Math.min(l.x,FLOOR.up.rw-F.w),y:-1}:null;if(l.wall)return null;return {x:l.x,y:l.y};}
  function fits(L,k,x,y,skip){
    const F=FURN[k];if(!F)return false;const sp=FLOOR[G.build.map],r=sp.rooms[G.build.i],top=isTop(r),RW=sp.rw,RH=sp.rh,dx=r.door.x-r.x;
    if(F.wall){if(y!==-1||x<0||x+F.w>RW)return false;
      if(!top&&x<=dx+1&&x+F.w>dx)return false;
      if(top){const a0=RW*8-13,a1=RW*8+13;if(x*T<a1&&(x+F.w)*T>a0)return false;}
      for(const o of L){if(o===skip)continue;const G2=FURN[o.t];if(!G2?.wall)continue;if(x<o.x+G2.w&&x+F.w>o.x)return false;}
      return true;}
    if(x<0||y<0||x+F.w>RW||y+F.h>RH)return false;
    const doorL={x:dx,y:top?RH-1:0};
    if(F.solid&&doorL.x>=x&&doorL.x<x+F.w&&doorL.y>=y&&doorL.y<y+F.h)return false;
    for(const o of L){if(o===skip)continue;const G2=FURN[o.t];if(!G2||G2.wall)continue;if(!!F.flat!==!!G2.flat&&(F.flat||G2.flat))continue;if(!F.solid&&!F.flat&&!G2.solid)continue;
      if(x<o.x+G2.w&&x+F.w>o.x&&y<o.y+G2.h&&y+F.h>o.y)return false;}
    return true;
  }
  function onDown(e){
    if(!G.build)return;
    const w=worldAt(e),l=localAt(w.x,w.y),B=G.build,L=B.layout;
    if(!l){if(B.cur){B.cur=null;buildBar();}return;}
    const hitAt=()=>{const rv=[...L].reverse();
      if(l.wall)return rv.find(o=>{const F=FURN[o.t];return F?.wall&&l.x>=o.x&&l.x<o.x+F.w;});
      const inside=o=>{const F=FURN[o.t];return F&&!F.wall&&l.x>=o.x&&l.x<o.x+F.w&&l.y>=o.y&&l.y<o.y+F.h;};
      return rv.find(o=>inside(o)&&!FURN[o.t].flat)||rv.find(inside);};
    if(G.sel){const F=FURN[G.sel],gl=F.wall?(l.wall||l.y===0?{x:Math.min(l.x,FLOOR.up.rw-F.w),y:-1}:null):(l.wall?null:l);
      if(gl&&fits(L,G.sel,gl.x,gl.y)){if(L.length>=MAX_PIECES){toast(`Cabem ${MAX_PIECES} peças por quarto.`);return;}
        B.undo.push(JSON.stringify(L));const o={t:G.sel,x:gl.x,y:gl.y,...(G.sel==="plush"&&G.selMon?{mon:G.selMon}:{}),...(G.carry||{})};L.push(o);
        if(G.carry){G.carry=null;G.sel=null;B.cur=o;}sfx("select");buildBar();return;}
      const h=hitAt();if(h&&!G.carry){B.cur=h;G.sel=null;buildBar();return;}
      toast(F.wall?"Pendure na faixa da parede (longe da porta e da janela).":"Não cabe aí.");return;}
    B.cur=hitAt()||null;buildBar();
  }
  async function saveBuild(){
    const b=G.build,a=A();if(!b)return;const npc=!!npcRoom(b.n);
    const lay=b.layout.slice(0,MAX_PIECES).filter(o=>FURN[o.t]).map(o=>{const q={t:o.t,x:o.x|0,y:o.y|0};if(o.mon)q.mon=Number(o.mon)||undefined;if(HEX.test(o.c||""))q.c=o.c;if(o.fx)q.fx=1;return q;});
    const dc={};for(const k of ["wall","floor","curtain"])if(b.deco[k])dc[k]=b.deco[k];for(const k of ["color","wallColor","floorColor"])if(HEX.test(b.deco[k]||""))dc[k]=b.deco[k];
    /* não deixa o jogador preso dentro de um móvel */
    try{const ok=await a.mutate(s=>{const o=s.rooms[b.n]=s.rooms[b.n]||{};o.layout=lay;o.deco={...(o.deco||{}),...dc};if(!dc.wallColor)delete o.deco.wallColor;if(!dc.floorColor)delete o.deco.floorColor;
        o.motto=String(b.motto||"").slice(0,90);if(npc)o.title=String(b.title||"").slice(0,40);else o.owner=a.me();o.at=Date.now();a.say(s,npc?`${a.myName()} arrumou o ${roomTitle(b.n)}!`:`${a.myName()} redecorou o quarto!`);});
      if(ok===true){G.build=null;G.sel=null;G.carry=null;root.classList.remove("building");buildBar();objKey="";G.ground={};notify();sfx("level");a.burst?.(a.ui.rect,["✨","🛠","⭐"],12);
        refreshObjects();if(blocked(P.map,P.x,P.y)){const r=FLOOR.up.rooms[b.i];P.x=r.door.x*T+8;P.y=r.door.y*T+12;}}}
    catch(e){toast(e.message||String(e));}
  }

  /* ---------------- desenho ---------------- */
  function drawTree(x,y){
    if(farmSheet()){farm(g,((Math.round(x)*7+Math.round(y)*3)%5<3)?0:32,16,32,48,x-16,y-46);return;}
    px(g,x-2,y-10,4,10,"#6b4426");
    px(g,x-11,y-26,22,16,"#2f7a3f");px(g,x-9,y-32,18,8,"#3f8f4a");px(g,x-6,y-37,12,6,"#4fa65a");px(g,x-13,y-20,26,8,"#2a6a36");
    px(g,x-7,y-30,4,2,"#6ccf72");px(g,x+2,y-22,3,2,"#6ccf72");px(g,x-11,y-12,22,2,"rgba(0,0,0,.18)");
  }
  function drawPlot(o,t){
    const s=A().state,pl=s.plots[o.i],X=o.x,Y=o.y,locked=o.i>=s.plots.length;
    if(locked){if(!farm(g,208,16,32,32,X,Y))for(let i=0;i<4;i++)px(g,X+4+i*7,Y+10+(i%2)*9,4,5,"#4f9a3e");return;}
    if(!farm(g,176,16,32,32,X,Y)){px(g,X+1,Y+1,30,30,"#6b4426");for(let r=0;r<5;r++)px(g,X+2,Y+3+r*6,28,3,"#8a5a34");}
    if(!pl)return;
    const p=Math.min(1,(Date.now()-pl.start)/(pl.end-pl.start)),c=A().cropOf(pl.slug);
    if(FA()){const st=FA().stageOf(p),cv2=c?.custom?FA().plantCanvas("c:"+c.id,st,c.color):FA().plantCanvas(pl.slug,st);const bob=st===3?Math.round(Math.sin(t/260+o.i)):0;
      g.drawImage(cv2,X+4,Y+1+bob,24,30);if(c?.custom&&st===3){g.font="9px serif";g.textAlign="center";g.fillText(c.icon||"🌱",X+16,Y+12);}
      if(st===3&&Math.floor(t/400+o.i)%2)px(g,X+27,Y+2,2,2,"#fff6c0");return;}
    const sway=Math.round(Math.sin(t/500+o.i)*1);
    if(p<.34){px(g,X+14+sway,Y+16,2,6,"#4cbf6a");px(g,X+11+sway,Y+15,3,2,"#6ccf72");px(g,X+16+sway,Y+14,3,2,"#6ccf72");}
    else if(p<1){px(g,X+15,Y+12,2,12,"#3f8a34");px(g,X+9+sway,Y+11,6,4,"#4cbf6a");px(g,X+17+sway,Y+9,6,4,"#4cbf6a");px(g,X+10+sway,Y+17,5,3,"#6ccf72");px(g,X+18+sway,Y+16,5,3,"#6ccf72");}
    else{px(g,X+6,Y+8,20,18,"#3f8a34");px(g,X+8,Y+5,16,6,"#4cbf6a");px(g,X+7,Y+14,18,4,"#58b04a");
      const bob=Math.round(Math.sin(t/220+o.i)*1.5);
      if(c?.custom){g.font="12px serif";g.textAlign="center";g.fillText(c.icon||"🌱",X+16,Y+12+bob);}else{const im=img(A().itemSprite(pl.slug));if(im)g.drawImage(im,X+4,Y-4+bob,24,24);}
      if(Math.floor(t/400)%2)px(g,X+26,Y+2,2,2,"#fff6c0");}
  }
  function drawSign(o){if(!sheetsReady()){const X=o.x+2,Y=o.y+2;px(g,X,Y,12,9,"#181a24");px(g,X+1,Y+1,10,7,"#c08a58");px(g,X+2,Y+3,8,3,o.col);px(g,X+5,Y+9,2,5,"#5e3a1e");return;}
    const X=o.x+1,Y=o.y+(o.top?3:6);px(g,X,Y,13,9,"#4a2a1a");px(g,X+1,Y+1,11,7,"#d69a5e");px(g,X+2,Y+2,9,5,o.col);px(g,X+2,Y+2,9,1,mixW(o.col,.4));px(g,X+5,Y+4,3,1,"#fff");px(g,X+6,Y-2,1,2,"#4a2a1a");}
  function drawTrainer(lk,x,y,dir,anim,moving,name,partner,trail,em,emT){
    /* parceiro atrás */
    if(partner&&trail&&trail.length>8){const [px2,py2]=trail[0];const im=img(dollSrc(partner));if(im){const hop=moving?Math.abs(Math.sin(anim*10))*2:0;g.drawImage(im,Math.round(px2-14),Math.round(py2-26-hop),28,28);}}
    const S=window.hhTrainerSprites,big=!!(lk.sprite&&S),fr=moving?(big?[1,0,2,0][Math.floor(anim*10)%4]:1+Math.floor(anim*8)%2):big&&(Date.now()+Math.round(x)*37)%3600<140?3:0;
    px(g,Math.round(x-(big?6:5)),Math.round(y-1),big?12:10,3,"rgba(0,0,0,.22)");
    if(big)g.drawImage(S.canvas(lk.sprite,dir,fr),Math.round((x-8)*2)/2,Math.round((y-23-(moving&&fr?1:0))*2)/2,16,24);
    else g.drawImage(trainerSprite(lk,dir,fr),Math.round(x-5),Math.round(y-14-(moving&&fr?1:0)));
    if(big)y-=9;
    if(name){const w=pwidth(name)+6,X=Math.round(x-w/2),Y=Math.round(y-24);px(g,X,Y,w,8,"rgba(24,26,36,.78)");px(g,X,Y,2,8,lk.color||"#fff");ptext(g,name,Math.round(x)+1,Y+2,"#fff");}
    if(em&&Date.now()-emT<2600){const k=(Date.now()-emT)/2600;g.font="12px serif";g.textAlign="center";px(g,Math.round(x-9),Math.round(y-44+k*-4),18,16,"#fff");px(g,Math.round(x-2),Math.round(y-29+k*-4),4,3,"#fff");g.fillText(em,Math.round(x),Math.round(y-31+k*-4));}
  }
  function draw(t){
    const a=A(),s=a.state,map=P.map,cam=camera();
    g.fillStyle=map==="out"?"#2a6a36":"#1b120c";g.fillRect(0,0,vw,vh);
    g.save();g.translate(-cam.x,-cam.y);
    g.drawImage(ground(map),0,0);
    /* água com brilho */
    if(map==="out"){for(let i=0;i<14;i++){const R=rnd(i*97);const wx=POND.cx+(R()-.5)*POND.rx*1.4,wy=POND.cy+(R()-.5)*POND.ry*1.2;if(Math.floor(t/300+i)%4===0)px(g,Math.round(wx),Math.round(wy),3,1,"#c9e8ff");}}
    /* janelas dos quartos de cima mostram o céu */
    if(map!=="out"&&sheetsReady()){const k=a.skyAt(a.BRT().hf),sp=FLOOR[map];for(const r of sp.rooms){if(!isTop(r))continue;const nw=true,X=winX(sp,r)+1,Y=(r.y-2)*T+7,W2=14,H2=11;const gr=g.createLinearGradient(0,Y,0,Y+H2);gr.addColorStop(0,k.top);gr.addColorStop(1,k.bot);g.fillStyle=gr;g.fillRect(X,Y,W2,H2);px(g,X+Math.floor(W2/2)-1,Y,2,H2,nw?"#d69a5e":"#5e3a1e");px(g,X,Y+Math.floor(H2/2),W2,1,nw?"#d69a5e":"#5e3a1e");if(nw&&k.stars>.3){px(g,X+2,Y+2,1,1,"#fff6c0");px(g,X+10,Y+3,1,1,"#fff6c0");}}}
    /* objetos planos primeiro, depois o resto em ordem de profundidade */
    const list=[];
    for(const o of OBJ[map]){if(o.k==="door"||o.k==="pond"||o.k==="exit")continue;if(o.flat){if(o.k==="plot")drawPlot(o,t);else if(o.k==="furn")drawFurn(g,o.f,o.x,o.y,o.c,o.o,t);continue;}list.push(o);}
    for(const n of G.npcs)if(n.map===map&&!n.hidden)list.push({k:"npc",n,base:n.y});
    for(const [,o] of G.others)if(o.map===map)list.push({k:"other",o,base:o.y});
    list.push({k:"me",base:P.y});
    list.sort((p,q)=>p.base-q.base);
    for(const o of list){
      if(o.k==="house"){const im=img("assets/chalet/house-v2.png?v=20261214b1");if(im)g.drawImage(im,o.x,o.y);
        /* fumaça */for(let i=0;i<3;i++){const k=((t/1600)+i/3)%1;g.globalAlpha=.7*(1-k);px(g,Math.round(o.x+112+k*10),Math.round(o.y-2-k*30),4+Math.round(k*4),4+Math.round(k*4),"#eef");}g.globalAlpha=1;}
      else if(o.k==="tree")drawTree(o.x,o.y);
      else if(o.k==="mailbox"){const X=o.x,Y=o.y,full=s.mail[a.myKey()]!==a.BRT().day;if(!farm(g,64,32,16,32,X-8,Y-31)){px(g,X-1,Y-8,2,8,"#5e3a1e");px(g,X-6,Y-16,12,9,"#181a24");px(g,X-5,Y-15,10,7,"#4f8de8");px(g,X-5,Y-15,10,2,"#7fb0ff");}
        if(full){px(g,X+4,Y-20+Math.round(Math.sin(t/200)),2,6,"#e3262f");px(g,X+4,Y-20+Math.round(Math.sin(t/200)),4,3,"#e3262f");}}
      else if(o.k==="board"){const X=o.x,Y=o.y;if(!farm(g,80,32,32,32,X-16,Y-31)){px(g,X-11,Y-4,3,4,"#5e3a1e");px(g,X+8,Y-4,3,4,"#5e3a1e");px(g,X-13,Y-22,26,18,"#181a24");px(g,X-12,Y-21,24,16,"#b88a5a");}
        s.mural.slice(0,4).forEach((m,i)=>{px(g,X-10+i*6,Y-19+(i%2)*4,5,6,"#fffbe8");px(g,X-8+i*6,Y-20+(i%2)*4,1,1,m.color||"#e3262f");});}
      else if(o.k==="atree"||o.k==="otree"){const t2=o.t;if(!t2||!FA()){px(g,o.x-7,o.y-3,14,4,"#6b4426");px(g,o.x-5,o.y-4,10,1,"#8a5a34");}
        else{const ready=Date.now()>=t2.next,st=o.k==="atree"?(ready?2:(!t2.harvests&&Date.now()-t2.start<(t2.next-t2.start)/2)?0:1):(ready?2:1);
          const col=o.k==="atree"?(A().APRS.find(x=>x.k===t2.c)?.c||"#e0393e"):"";const cv2=FA().treeCanvas(o.k==="atree"?"apricorn":"fruit",col,st,t2.slug);
          const sw=ready?Math.round(Math.sin(t/300+o.i)*1):0;g.drawImage(cv2,Math.round(o.x-13+sw),Math.round(o.y-30));
          if(ready&&Math.floor(t/350+o.i)%2)px(g,o.x+9,o.y-28,2,2,"#fff6c0");}}
      else if(o.k==="forge"&&FA()){const busy=s.forge.some(f=>f&&Date.now()<f.end);g.drawImage(FA().forgeCanvas(true),o.x-18,o.y-33);
        for(let i=0;i<3;i++){const k=((t/1400)+i/3)%1;g.globalAlpha=.6*(1-k);px(g,Math.round(o.x+10+k*6),Math.round(o.y-34-k*22),3+Math.round(k*3),3+Math.round(k*3),busy?"#888":"#ccd");}g.globalAlpha=1;
        if(busy&&Math.floor(t/120)%3===0)px(g,o.x-6+Math.round(Math.random()*6),o.y-12-Math.round(Math.random()*4),1,1,"#ffd23f");}
      else if(o.k==="gh"&&FA()){g.drawImage(FA().greenhouseCanvas(),o.x-17,o.y-26);}
      else if(o.k==="csign"){const X=o.x,Y=o.y;if(farm(g,144,32,32,32,X-16,Y-31))continue;px(g,X-1,Y-12,2,12,"#5e3a1e");px(g,X-9,Y-18,18,9,"#181a24");px(g,X-8,Y-17,16,7,"#ffd23f");px(g,X-6,Y-15,12,1,"#181a24");px(g,X-6,Y-13,9,1,"#181a24");
        for(let i=0;i<3;i++)px(g,X-14+i*10,Y-2,6,3,i%2?"#e3262f":"#f4f6fb");}
      else if(o.k==="scare"){const X=o.x,Y=o.y;if(farm(g,112,24,32,40,X-16,Y-39))continue;px(g,X-1,Y-16,2,16,"#8a5a34");px(g,X-7,Y-12,14,2,"#8a5a34");px(g,X-3,Y-14,6,8,"#4a7ac0");px(g,X-3,Y-20,6,6,"#ecd6a0");px(g,X-5,Y-21,10,2,"#c9a046");px(g,X-3,Y-24,6,3,"#c9a046");}
      else if(o.k==="sign")drawSign(o);
      else if(o.k==="fire"||o.k==="furn"){drawFurn(g,o.f,o.x,o.y,o.c,o.o,t);}
      else if(o.k==="npc"){const n=o.n,src=n.r.img,im=src?img(src):null,hop=Math.abs(Math.sin(t/180+n.x))*2;
        px(g,Math.round(n.x-6),Math.round(n.y-1),12,3,"rgba(0,0,0,.2)");
        if(im){g.save();g.translate(Math.round(n.x),0);g.scale(n.dir,1);g.drawImage(im,-16,Math.round(n.y-30-hop),32,32);g.restore();}
        else{px(g,Math.round(n.x-6),Math.round(n.y-12-hop),12,12,a.TYPE_COLOR[n.r.types?.[0]]||"#999");}
        if(n.heart&&t-n.heart<1500){g.font="10px serif";g.textAlign="center";g.fillText("❤️",n.x,n.y-28-(t-n.heart)/80);}}
      else if(o.k==="other"){const p=o.o;drawTrainer(p.lk||a.guestLook(p.n),p.x,p.y,p.dir||"down",p.anim||0,p.mv,p.n,p.pm,p.trail,p.emote,p.emoteT||0);}
      else if(o.k==="me"){drawTrainer(look(),P.x,P.y,P.dir,P.anim,P.moving,a.myKey(),partnerId(),P.trail,P.emote,P.emoteT||0);}
    }
    /* construção: grade e fantasma */
    if(G.build&&G.build.map===map){const sp=FLOOR[map],r=sp.rooms[G.build.i],top=isTop(r),wr=top?2:1,RW=sp.rw,RH=sp.rh;
      g.save();g.fillStyle="rgba(10,14,40,.35)";g.fillRect(cam.x,cam.y,vw,vh);g.restore();
      const gr=ground(map);g.drawImage(gr,r.x*T,(r.y-wr)*T,RW*T,(RH+wr)*T,r.x*T,(r.y-wr)*T,RW*T,(RH+wr)*T);
      const col=roomColor(G.build.n),cur=G.build.cur;
      const L=[...G.build.layout].sort((p,q)=>(FURN[q.t]?.wall?1:0)-(FURN[p.t]?.wall?1:0)||(FURN[q.t]?.flat?1:0)-(FURN[p.t]?.flat?1:0)||p.y+FURN[p.t].h-(q.y+FURN[q.t].h));
      const posOf=o=>{const F=FURN[o.t];return F.wall?{x:(r.x+o.x)*T,y:(r.y-1)*T-(top?10:0)}:{x:(r.x+o.x)*T,y:(r.y+o.y)*T};};
      for(const o of L){if(!FURN[o.t])continue;const q=posOf(o);drawFurn(g,o.t,q.x,q.y,col,o,t);}
      g.strokeStyle="rgba(255,255,255,.18)";g.lineWidth=1;for(let x=0;x<=RW;x++){g.beginPath();g.moveTo((r.x+x)*T+.5,r.y*T);g.lineTo((r.x+x)*T+.5,(r.y+RH)*T);g.stroke();}
      for(let y=0;y<=RH;y++){g.beginPath();g.moveTo(r.x*T,(r.y+y)*T+.5);g.lineTo((r.x+RW)*T,(r.y+y)*T+.5);g.stroke();}
      /* faixa da parede, onde vão pôsteres e quadros */
      if(G.sel&&FURN[G.sel]?.wall){g.save();g.setLineDash([2,2]);g.strokeStyle="rgba(255,230,140,.7)";g.strokeRect(r.x*T+.5,(r.y-1)*T-(top?10:0)+1.5,RW*T-1,14);g.restore();}
      if(cur&&FURN[cur.t]){const F=FURN[cur.t],q=posOf(cur),hh=F.wall?16:F.h*T,b2=Math.floor(t/250)%2;g.strokeStyle=b2?"#ffe58a":"#fff";g.lineWidth=1;g.strokeRect(q.x+.5,q.y+.5,F.w*T-1,hh-1);}
      if(G.ghost&&G.sel){const F=FURN[G.sel],gl=ghostLocal();if(gl){const ok=fits(G.build.layout,G.sel,gl.x,gl.y);const q=posOf({t:G.sel,x:gl.x,y:gl.y});
        g.globalAlpha=.65;drawFurn(g,G.sel,q.x,q.y,col,{mon:G.selMon,...(G.carry||{})},t);g.globalAlpha=1;g.strokeStyle=ok?"#9ff0b8":"#ff6b6b";g.lineWidth=1;g.strokeRect(q.x+.5,q.y+.5,F.w*T-1,(F.wall?16:F.h*T)-1);}}}
    /* destaque do alvo */
    if(G.hint&&!G.dialog&&!G.build){const o=G.hint;let X,Y;if(o.rect){X=o.rect.x+o.rect.w/2;Y=o.rect.y;}else if(o.n){X=o.n.x;Y=o.n.y-26;}else if(o.o){X=o.o.x;Y=o.o.y-28;}else{X=o.x+(o.k==="furn"?FURN[o.f].w*T/2:0);Y=o.k==="furn"?o.y-4:o.y-24;}
      const b=Math.round(Math.sin(t/160)*1.5);px(g,Math.round(X-3),Math.round(Y-8+b),7,2,"#fff");px(g,Math.round(X-2),Math.round(Y-6+b),5,1,"#fff");px(g,Math.round(X-1),Math.round(Y-5+b),3,1,"#fff");}
    g.restore();
    lighting(t,cam,map);
    /* soninho */
    if(G.sleep&&t-G.sleep<2200){const k=Math.sin(Math.min(1,(t-G.sleep)/2200)*Math.PI);g.fillStyle=`rgba(6,8,24,${k*.85})`;g.fillRect(0,0,vw,vh);}
    /* transição */
    const fd=root.querySelector(".cg7-fade");fd.style.opacity=G.fadeTo?String(G.fade<1?G.fade:2-G.fade):"0";
  }
  /* luz do dia/noite: escurece e abre buracos de luz nas janelas, abajures e lareira */
  const lightCv=document.createElement("canvas");
  function lighting(t,cam,map){
    const a=A(),k=a.skyAt(a.BRT().hf);let dark=(1-k.dim)*(map==="out"?1.35:.9);
    if(map==="out"){const dusk=k.stars>0&&k.stars<.9?.12:0;if(dusk){g.fillStyle=`rgba(255,120,60,${dusk})`;g.fillRect(0,0,vw,vh);}}
    if(dark<.03)return;
    lightCv.width=vw;lightCv.height=vh;const L=lightCv.getContext("2d");
    L.fillStyle=`rgba(8,12,44,${Math.min(.82,dark)})`;L.fillRect(0,0,vw,vh);L.globalCompositeOperation="destination-out";
    const hole=(x,y,r,s=1)=>{const gr=L.createRadialGradient(x-cam.x,y-cam.y,0,x-cam.x,y-cam.y,r);gr.addColorStop(0,`rgba(0,0,0,${s})`);gr.addColorStop(1,"rgba(0,0,0,0)");L.fillStyle=gr;L.beginPath();L.arc(x-cam.x,y-cam.y,r,0,7);L.fill();};
    const flick=1+Math.sin(t/90)*.04;
    if(map==="out"){for(const [x,y,w,h] of HOUSE_WINS)hole(HOUSE.x+x+w/2,HOUSE.y+y+h/2,14*flick,.9);hole(HOUSE.x+80,HOUSE.y+130,22,.75);for(const [lx,ly] of HOUSE_LAMPS)hole(HOUSE.x+lx+2,HOUSE.y+ly,16*flick,.9);for(const o of OBJ.out)if(o.k==="forge")hole(o.x-6,o.y-6,30*flick,.9);hole(P.x,P.y-6,34,.75);
      for(const [,o] of G.others)if(o.map==="out")hole(o.x,o.y-6,26,.6);
      for(let i=0;i<10;i++){const R=rnd(i*31);const fx=(3+R()*34)*T+Math.sin(t/900+i)*12,fy=(4+R()*20)*T+Math.cos(t/700+i)*8;if(Math.sin(t/400+i*2)>0)hole(fx,fy,6,.9);}}
    else{const sp=FLOOR[map];for(const o of OBJ[map])if(o.light)hole(o.x+(FURN[o.f]?.w||1)*T/2,o.y,o.light*flick,.95);for(const r of sp.rooms)if(isTop(r))hole(winX(sp,r)+8,(r.y-2)*T+14,18,.5);hole(P.x,P.y-6,40,.6);
      for(const [,o] of G.others)if(o.map===map)hole(o.x,o.y-6,24,.5);}
    L.globalCompositeOperation="source-over";
    g.drawImage(lightCv,0,0);
    if(map==="out"){g.fillStyle=`rgba(255,196,90,${Math.min(.85,dark*1.1).toFixed(2)})`;for(const [x,y,w,h] of HOUSE_WINS)g.fillRect(HOUSE.x+x-cam.x,HOUSE.y+y-cam.y,w,h);}
  }

  window.hhChaletGame={roomShot,open,close,notify,get open_(){return !!root&&!root.hidden;}};
  if(/[?&]cgdebug/.test(location.search)){window.__cgP=P;window.__cgCam=camera;}
})();
