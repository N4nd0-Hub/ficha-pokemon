/* ============================================================
   V8 — Caixas de conversa da Aventura e do Chalé.
   Cada região tem a sua moldura, desenhada ponto a ponto no tamanho exato da
   caixa (madeira com trepadeira, pedra com musgo, gelo, obsidiana, neon…).
   Quem fala aparece com o rosto, o texto é digitado com pausa na pontuação,
   itens ganham cartão e as opções viram um menu de teclado. O motor
   (world-engine-v8.js) só diz o que mostrar; aqui fica tudo que se vê.
   ============================================================ */
(function(root){
  "use strict";
  /* ---------- molduras ----------
     m: moldura do escuro ao claro · p: papel (fundo, sombra, grão) · tx: texto · a: cor de destaque · n: placa do nome */
  const T={
    madeira:{m:["#2c1b18","#5a3826","#8a5a36","#b98048","#dcaa68"],p:["#f6e6c0","#e2c894","#ecd6a8"],tx:"#3a2418",a:"#a8402c",n:["#8a3a2c","#c8603c","#fff0c8"],o:["pregos"]},
    mata:{m:["#1e1a18","#4a3626","#6e5234","#967448","#bc9a62"],p:["#eee9c2","#cfcf94","#e0dcae"],tx:"#25301f",a:"#3f7a34",n:["#2f5a34","#4f8c44","#f2f8cc"],o:["trepadeira"],f:["#ffffff","#ffd45c"]},
    fada:{m:["#33223c","#6a4468","#9c6a94","#cc98bc","#f0c8dc"],p:["#fdeef0","#eec8d8","#f8dce6"],tx:"#46243c",a:"#c0427c",n:["#8c3a68","#d06494","#fff0f6"],o:["trepadeira"],f:["#ffc0da","#fff4b8"]},
    mar:{m:["#14283c","#24547a","#3a82a8","#6cb8cc","#b8ecec"],p:["#f2f2dc","#c4dcd4","#e2eade"],tx:"#173448",a:"#1f78a0",n:["#1f5a80","#3a94b4","#f0ffff"],o:["espuma","conchas"]},
    pedra:{m:["#1c1a1c","#4a4644","#6e6860","#969082","#c0baa4"],p:["#ece4cc","#c8beA0","#ded4b8"],tx:"#2e2a26",a:"#8c5a24",n:["#5c4a34","#8c7448","#fff4d0"],o:["musgo"]},
    gelo:{m:["#142040","#345084","#5c88bc","#98c8e8","#e0f8ff"],p:["#eef6fa","#bcd4e8","#dae8f2"],tx:"#1e2e50",a:"#2c6cb8",n:["#2c4c88","#4c84c4","#f4fcff"],o:["neve"]},
    ceu:{m:["#3c2c14","#9c6c1c","#dca434","#ffdc6c","#fff8cc"],p:["#faf6f4","#d8d0e4","#ece6f0"],tx:"#332a4a",a:"#a06c10",n:["#5a4a8c","#8c78c4","#fff8dc"],o:["filigrana"]},
    fogo:{m:["#0c080c","#2a2024","#44343a","#66504e","#ff8a3c"],p:["#f2dcc0","#d0a07c","#e4c4a0"],tx:"#341a14",a:"#c0381c",n:["#7c1c18","#d0481c","#fff0b0"],o:["brasa"]},
    areia:{m:["#3a2014","#8c5430","#c08048","#e8b46c","#ffe0a0"],p:["#faecc8","#e0c088","#f0dcac"],tx:"#40260f",a:"#a85414",n:["#8c4420","#c8742c","#fff0c0"],o:["glifos"]},
    neon:{m:["#060a1c","#18244c","#284080","#54f0ff","#c8fcff"],p:["#101a3a","#0a1028","#18244c"],tx:"#dcf6ff",a:"#ffe04a",n:["#0c1838","#2460a4","#8cf8ff"],o:["circuito"],escuro:1},
    veneno:{m:["#14141c","#38323e","#564c5a","#7c6e7c","#a898a4"],p:["#e6ecbc","#b8c878","#d4dea0"],tx:"#26301a",a:"#5c8418",n:["#44245c","#7c48a0","#e8ffa0"],o:["gotas"]},
    sombra:{m:["#08060e","#2a2038","#463658","#6c547e","#9c84ac"],p:["#281e34","#1a1224","#342842"],tx:"#f0e0ee",a:"#ff7c74",n:["#58142c","#a82c44","#ffd8c8"],o:["gotico"],escuro:1},
    alma:{m:["#182430","#506874","#80989c","#b4ccc8","#ecfff8"],p:["#eaf4ec","#b8d4cc","#d6e6de"],tx:"#22383e",a:"#1f8484",n:["#285c68","#48a09c","#e8fff8"],o:["chamas"]},
    sonho:{m:["#2c1a44","#6c4a98","#a478d0","#d8b0f4","#fff0ff"],p:["#fcf0fa","#dcc4ec","#f0dcf4"],tx:"#3c2454",a:"#a03c98",n:["#6c3c98","#b46cd4","#fff0ff"],o:["cristais"]},
    aco:{m:["#141c2c","#465874","#7488a8","#a8bcd4","#f0f8ff"],p:["#eef0ee","#b8c4d0","#d8dee2"],tx:"#222c40",a:"#98641c",n:["#2c405c","#587898","#ffe48c"],o:["rebites"]},
    laca:{m:["#180c14","#54182c","#8c2838","#c4484c","#f4c45c"],p:["#fbf2e4","#e0c8bc","#f2e0d4"],tx:"#3a1c28",a:"#b02c3c",n:["#8c2030","#c83c40","#fff0c0"],o:["cerejeira"]}
  };
  const REG={sylphora:"mata",nerona:"mar",altamuralha:"pedra",frostrine:"gelo",aelora:"ceu",typhon:"fogo",lethe:"areia",neoastra:"neon",helikon:"laca",hydralis:"veneno",erebos:"sombra",asphodel:"alma",oneiros:"sonho",drakonthea:"gelo",charis:"fada",chalybe:"aco",agon:"areia",pinaculo:"ceu",khrysalis:"laca"};
  const temaDe=m=>m?.biome==="marfrio"?"gelo":REG[m?.region]||"madeira";

  /* ---------- texto: o que é item, dinheiro e número ganha cor sozinho ---------- */
  const RX=/(₽ ?\d[\d.,]*\d|₽ ?\d)|((?:[A-ZÀ-Ú][\wÀ-ú'’.-]*)(?: (?:[A-ZÀ-Ú][\wÀ-ú'’.-]*|da|de|do|d'))* ×\d+)|(Achado (?:raro|épico)!)|(“[^”]*”)|(\d+(?:[.,]\d+)*%?(?: (?:de Vida|quadrados|horas?|minutos?|dias?|vezes)|h\b|min\b)?)/g;
  function rico(s){s=String(s??"");const o=[];let i=0;for(const m of s.matchAll(RX)){if(m.index>i)o.push(["",s.slice(i,m.index)]);o.push([m[1]?"din":m[2]?"item":m[3]?"raro":m[4]?"cita":"num",m[0]]);i=m.index+m[0].length;}if(i<s.length)o.push(["",s.slice(i)]);return o;}
  /* pausa depois de cada letra, em batidas de 24 ms; reticências e números com ponto não travam */
  const pausa=(s,i)=>{const c=s[i],n=s[i+1];if(n===undefined||!/\s|”/.test(n))return 0;return /[.!?…]/.test(c)?9:/[,;:]/.test(c)?4:0;};
  /* o humor de quem fala, pela pontuação da frase */
  const humor=s=>/❤|♥/.test(s)?"amor":/[!?]\?|\?!/.test(s)?"susto":/…\s*$|^…/.test(s)?"pensa":/\?\s*$/.test(s)?"duvida":/!\s*$/.test(s)?"viva":"";
  if(typeof module!=="undefined"&&module.exports){module.exports={T,REG,temaDe,rico,pausa,humor};return;}

  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const H2=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
  const grava=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}},le=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};

  /* ---------- desenho da moldura. W × H em pontos; a arte pode passar MX para os lados, MT para cima e MB para baixo ---------- */
  const MX=6,MT=10,MB=8;
  function moldura(cv,W,H,t,nome){
    cv.width=W+MX*2;cv.height=H+MT+MB;const g=cv.getContext("2d"),P=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x+MX,y+MT,w,h);},[k,d,m,l,b]=t.m,[p0,p1,p2]=t.p;
    // sombra no mundo
    g.globalAlpha=.34;P(1,H,"#0a0814",W-1,3);P(3,H+3,"#0a0814",W-6,1);g.globalAlpha=1;
    // corpo com cantos em degrau
    P(2,0,k,W-4,H);P(0,2,k,W,H-4);P(1,1,k,W-2,H-2);
    const mat=(x,y)=>{/* y = 0 na borda de fora, 2 na de dentro; x = ao longo */
      if(nome==="pedra"||nome==="alma"||nome==="sombra"){const q=Math.floor(x/9),f=x%9;if(f===0)return d;const v=H2(q,y>1?1:0,3);return y===0?(v>.6?b:l):y===2?d:v>.7?l:m;}
      if(nome==="gelo"||nome==="sonho")return y===0?b:(x+y*3)%13<3?b:y===2?d:(x+y)%7<2?l:m;
      if(nome==="neon")return y===1?(x%24<18?t.m[3]:m):d;
      if(nome==="aco")return y===0?b:y===2?d:x%16===0?d:l;
      if(nome==="fogo"){const q=Math.floor(x/8),f=x%8;return f===0?k:H2(x,y,5)>.90?b:y===0?l:y===2?d:m;}
      if(nome==="areia")return y===0?b:y===2?m:x%12===5||x%12===7?d:l;
      if(nome==="ceu"||nome==="laca")return y===0?b:y===2?d:x%10===0?b:l;
      /* madeira: veios compridos */const v=H2(Math.floor((x+y*7)/11),y,1);return y===0?(v>.5?b:l):y===2?d:v>.66?l:v<.2?d:m;};
    for(let x=3;x<W-3;x++)for(let y=0;y<3;y++){P(x,y+1,mat(x,y));P(x,H-2-y,mat(x+5,2-y)===b?l:mat(x+5,2-y));}
    for(let y=3;y<H-3;y++)for(let x=0;x<3;x++){P(x+1,y,mat(y+31,x));P(W-2-x,y,mat(y+17,2-x)===b?l:mat(y+17,2-x));}
    P(2,2,l);P(W-3,2,l);P(2,H-3,m);P(W-3,H-3,d);
    // papel
    P(4,4,k,W-8,H-8);P(5,5,p0,W-10,H-10);
    for(let y=5;y<H-5;y++)for(let x=5;x<W-5;x++){const v=H2(x>>1,y,7),e=Math.min(x-5,y-5,W-6-x,H-6-y);if(e===0||e===1&&(x+y)%2===0||e<4&&v>.86)P(x,y,p1);else if(v>.955)P(x,y,p2);}
    if(t.escuro)for(let y=7;y<H-6;y+=3)for(let x=6+(y%2);x<W-6;x+=2)if(H2(x,y,9)>.93)P(x,y,t.m[2]);
    P(5,5,p1,W-10,1);if(!t.escuro){P(6,6,"#ffffff",Math.min(26,W-14),1);P(6,6,"#ffffff",1,5);}
    // cantoneiras
    const canto=(f)=>{for(const [sx,sy] of [[0,0],[1,0],[0,1],[1,1]])f((x,y,c)=>P(sx?W-1-x:x,sy?H-1-y:y,c),sx,sy);};
    const O=t.o,tem=q=>O.includes(q);
    if(!tem("trepadeira")&&!tem("circuito"))canto((q,sx,sy)=>{const A=[".kkkkk..","klllmk..","klbmmdk.","klmdmdk.","kmmmddk.","kkddkk..",".kkkk...","........"],M={k,l,m,d,b};A.forEach((s,y)=>[...s].forEach((c,x)=>M[c]&&q(x-1,y-1,M[c])));});
    if(tem("pregos"))canto(q=>{q(2,2,"#fff0a8");q(3,2,"#e8b43c");q(2,3,"#c88a24");q(3,3,"#7c4a1a");});
    if(tem("trepadeira")){const V=["#1c3420","#2f6434","#4c9444","#84c45c","#c8ec84"],F=t.f,ramo=(x0,dir,n,y0,s)=>{for(let i=0;i<n;i++){const x=x0+i*dir,y=Math.round(y0+Math.sin(i*.34+s)*1.6);P(x,y,V[1]);P(x,y+1,V[0]);if(i%5===2){const u=i%10<5?-1:1;[[0,1,0],[1,1,0],[0,2,0],[1,2,1],[2,2,0],[1,3,0]].forEach(([a,c,z],q)=>P(x+a*dir,y+c*u,q===3?V[4]:q<2?V[2]:V[3]));P(x-dir,y+2*u,V[0]);P(x+1*dir,y+4*u,V[0]);}
        if(i%13===9){P(x,y-2,F[0]);P(x-1,y-1,F[0]);P(x+1,y-1,F[0]);P(x,y,F[0]);P(x,y-1,F[1]);}}},desce=(x0,n,s,lado)=>{for(let j=0;j<n;j++){const x=Math.round(x0+Math.sin(j*.45+s)*1.3),y=1+j;P(x,y,V[1]);P(x+1,y,V[0]);if(j%5===3){P(x+lado,y,V[3]);P(x+lado*2,y,V[2]);P(x+lado*2,y-1,V[4]);P(x+lado,y+1,V[2]);P(x+lado*3,y+1,V[0]);}}};
      ramo(-3,1,Math.min(96,W*.40|0),0,0);ramo(2,1,Math.min(44,W*.2|0),-3,3);ramo(W+2,-1,Math.min(110,W*.44|0),0,2);ramo(W-4,-1,Math.min(52,W*.24|0),-3,5);desce(0,H-10,1,1);desce(W-2,H-6,2,-1);ramo(W-2,-1,Math.min(70,W*.3|0),H-2,1);ramo(-1,1,Math.min(40,W*.16|0),H-1,4);}
    if(tem("musgo")){const V=["#26301c","#4c5c2c","#748438","#a4b04c","#d8d874"];for(let x=0;x<W;x++){const n=H2(x>>3,1,4)*.7+H2(x>>1,2,4)*.3,h=n>.30?Math.round((n-.20)*10):0;if(!h)continue;P(x,-1,H2(x,0,8)>.5?V[3]:V[2]);for(let j=0;j<h;j++)P(x,j,j===0?V[H2(x,j,2)>.6?4:3]:j===h-1?V[0]:V[H2(x,j,3)>.5?2:1]);if(H2(x,3,4)>.88){P(x,-2,V[3]);P(x,-3,V[4]);}}}
    if(tem("neve")){for(let x=0;x<W;x++){const n=H2(x>>4,1,4)*.5+Math.sin(x*.21)*.16+.3,h=Math.max(1,Math.round(n*4));P(x,-2,x>1&&x<W-2?"#ffffff":"rgba(0,0,0,0)");P(x,-1,"#ffffff");for(let j=0;j<h;j++)P(x,j,j===h-1?"#a8c4e4":j>1?"#dcecfa":"#ffffff");}
      for(let x=7;x<W-6;x+=5+Math.floor(H2(x,1,5)*9)){const h=2+Math.floor(H2(x,2,5)*5);for(let j=0;j<h;j++){const w=j<h*.4?2:1;P(x,H-1+j,"#e8faff",1);if(w>1)P(x+1,H-1+j,"#7cb4dc");}P(x,H-1+h,"#5c94c8");}}
    if(tem("espuma"))for(let x=0;x<W;x++){const y=Math.round(Math.sin(x*.24)*1.4+Math.sin(x*.09)*1.2);P(x,H-4+y,"#ffffff");P(x,H-3+y,"#a8ecf4");P(x,H-2+y<H-1?H-2+y:H-2,"#54b8d8");if(H2(x,1,6)>.9)P(x,H-6+y,"#ffffff");}
    if(tem("conchas")){const C=["..kkk..",".kbabk.","kbabAbk","kabAbAk","kAbabAk",".kkkkk."],E=["...k...","..kbk..","kkkakkk",".kbabk.","..kak..",".kAkAk.",".kk.kk."],M={k:"#3c2234",b:"#fff0e4",a:"#f4a890",A:"#d06c74"},S={k:"#4c2418",b:"#ffd07c",a:"#f49c48",A:"#d8702c"};const pos=(A,M,x0,y0)=>A.forEach((s,y)=>[...s].forEach((c,x)=>M[c]&&P(x0+x,y0+y,M[c])));pos(C,M,W-15,H-7);pos(E,S,W-25,H-6);pos(C,M,5,-4);}
    if(tem("filigrana")){canto((q,sx,sy)=>{[[8,3],[9,2],[10,2],[11,3],[11,4],[10,5],[3,8],[2,9],[2,10],[3,11],[4,11],[5,10],[7,7],[8,8]].forEach(([x,y])=>q(x,y,y<5?l:d));});const c=W>>1;["...b...","..blb..",".blilm.","bliIilm",".mliam.","..mam..","...k..."].forEach((s,y)=>[...s].forEach((z,x)=>{const M={b,l,m,k,i:"#b8d4ff",I:"#ffffff",a:"#6c84d8"};M[z]&&P(c-3+x,-2+y,M[z]);}));for(let i=5;i<22;i++){const y=1-Math.round(Math.sin(i*.28)*1.6);P(c-i,y,i%3?l:b);P(c+i,y,i%3?l:d);}}
    if(tem("brasa")){for(let i=0;i<Math.round((W+H)/14);i++){const top=H2(i,1,2)>.4,x=Math.floor(H2(i,2,2)*(W-12))+6,y0=top?1:H-4;let y=0;for(let j=0;j<9;j++){P(x+j,y0+y,j%4===0?"#fff0a0":j%2?"#ff9a3c":"#e8481c");if(H2(i,j,3)>.55)y=Math.max(0,Math.min(2,y+(H2(j,i,4)>.5?1:-1)));}}
      for(let i=0;i<14;i++){const x=Math.floor(H2(i,5,2)*W),y=-2-Math.floor(H2(i,6,2)*6);P(x,y,i%3?"#ff9a3c":"#ffe08c");}}
    if(tem("glifos")){const c=W>>1;[[-16,"k.k","kkk",".k."],[-8,".k.","k.k",".k."],[0,"kkk",".k.","kkk"],[8,".k.","kkk","k.k"],[16,"k..","kkk","..k"]].forEach(([o,...A])=>A.forEach((s,y)=>[...s].forEach((z,x)=>z==="k"&&P(c+o+x-1,1+y,d))));canto(q=>{q(3,3,"#3ab4a8");q(4,3,"#8cf0dc");q(3,4,"#1f7c80");q(4,4,"#3ab4a8");});}
    if(tem("circuito")){const c=t.m[3],q2="#ff5cc8";canto((q,sx,sy)=>{for(let i=0;i<9;i++){q(i,0,c);q(0,i,c);}q(8,2,c);for(let i=0;i<13;i++)q(8+i,7,i<12?"#2c6c9c":q2);for(let i=0;i<5;i++)q(7,8+i,i<4?"#2c6c9c":c);q(6,6,"#fff");q(7,7,c);});for(let x=18;x<W-18;x+=31){P(x,-1,c,7,1);P(x+3,-2,"#ffffff");}}
    if(tem("gotas"))for(let x=5;x<W-5;x++){const n=H2(x>>2,1,6);if(n>.52){const h=Math.round((n-.5)*13)-(x%4===0||x%4===3?2:0);for(let j=0;j<h;j++)P(x,1+j,j===0?"#e8ff8c":x%4===1?"#c8f45c":j===h-1?"#4c8c2c":"#84c438");if(h>4)P(x,1+h,"#2c5420");}else P(x,1,n>.3?"#84c438":"#4c8c2c");}
    if(tem("gotico")){for(let x=10;x<W-8;x+=12){P(x,-1,l);P(x-1,0,l);P(x+1,0,d);P(x,-2,b);P(x,-3,k);}const c=W>>1;["...k...","..krk..",".krRrk.","krRwRrk",".krRrk.","..krk..","...k..."].forEach((s,y)=>[...s].forEach((z,x)=>{const M={k:"#08060e",r:"#a82c44",R:"#ff6c60",w:"#ffe0d0"};M[z]&&P(c-3+x,-2+y,M[z]);}));canto(q=>{q(3,3,"#ff6c60");q(4,3,"#a82c44");q(3,4,"#a82c44");q(4,4,"#58142c");});}
    if(tem("chamas"))for(const x0 of [7,W-12,(W>>1)-2]){const A=["..b..","..w..",".bwb.",".wWb.","bwWwb","bwWwb",".bwb."],M={b:"#48b8ac",w:"#a8f8e8",W:"#ffffff"};A.forEach((s,y)=>[...s].forEach((c,x)=>M[c]&&P(x0+x,-6+y,M[c])));}
    if(tem("cristais")){const gema=(x0,y0,h,c)=>{for(let j=0;j<h;j++){const w=j<2?1:2;for(let i=-w;i<=w;i++)P(x0+i,y0-h+j,i===-w||i===w?"#4c2c70":i<0?c[0]:i===0?c[1]:c[2]);}P(x0,y0-h-1,"#4c2c70");},R=["#ffffff","#ffb8e0","#e07cc0"],L=["#ffffff","#d0b0ff","#9470dc"];gema(4,5,11,R);gema(9,4,7,L);gema(-1,7,8,L);gema(W-6,5,12,L);gema(W-11,4,7,R);gema(W,8,8,R);gema(W-7,H+1,7,R);gema(7,H+1,6,L);}
    if(tem("rebites")){for(let x=10;x<W-8;x+=16){P(x,2,"#ffffff");P(x+1,2,d);P(x,H-3,l);P(x+1,H-3,k);}for(let x=8;x<W-8;x++)P(x,4,x%9?"#d8a038":"#ffe48c");canto(q=>{q(2,2,"#ffe48c");q(3,3,"#98641c");});}
    if(tem("cerejeira")){let y=3;const n=Math.min(96,W*.5|0);for(let i=0;i<n;i++){const x=W-4-i;if(i%7===0)y+=H2(i,1,3)>.5?-1:1;y=Math.max(-2,Math.min(3,y));P(x,y,"#6e4634");P(x,y+1,"#3a2024");if(i%2===0)for(let j=0;j<(i<n*.7?4:2);j++){const a=Math.round((H2(i,j,4)-.5)*8),c=Math.round((H2(j,i,5)-.6)*9);P(x+a,y+c,["#fff0f6","#ffc8dc","#f090b8","#d06c98"][Math.floor(H2(i,j,6)*4)],H2(i,j,7)>.6?2:1,1);}}for(let i=0;i<7;i++)P(Math.floor(H2(i,8,3)*(W-20))+8,8+Math.floor(H2(i,9,3)*(H-18)),p1===t.p[1]?"#f6c4d4":p1,2,1);}
  }

  /* ---------- sinais de humor ao lado do rosto, 9 × 9 ---------- */
  const EMO={viva:[".kk......","kyyk..kk.","kyyk.kyk.","kyyk.kyk.",".kyk.kk..",".kk......",".kyk.kk..",".kk..kyk.","......k.."],duvida:["..kkkk...",".kbbbbk..","kbbkkbbk.",".kk.kbbk.","...kbbk..","...kbk...","....k....","...kbk...","....k...."],pensa:[".........",".........",".........","kkk.kkk.k","kgkkkgkkg","kkk.kkk.k",".........",".........","........."],susto:["...kkk...","...krk...","...krk...","...krk...","...krk...","....k....","...krk...","...kkk...","........."],amor:[".kk.kk...","krrkrrk..","krwrrrk..","krrrrrk..",".krrrk...","..krk....","...k.....",".........","........."]},EC={k:"#1c1628",y:"#ffe04a",b:"#6cb8ff",g:"#ffffff",r:"#ff5c6c",w:"#ffffff"};

  const VEL=[["Devagar",.55],["Normal",1],["Rápido",2.2]];
  root.hhDialogo={T,temaDe,rico,moldura,
    /* cv: {npc(img), olha(quem)→canvas 32×48, sfx, lite} */
    monta(dlg,C){
      dlg.classList.add("dg");dlg.innerHTML=`<canvas class="dg-bg" aria-hidden="true"></canvas><div class="dg-itens" hidden></div><div class="dg-rosto" hidden><canvas width="40" height="40" aria-hidden="true"></canvas><i></i></div><b></b><p></p><span class="w8-opts" role="group" aria-label="Respostas"></span><i class="w8-next" aria-hidden="true"></i><div class="dg-fer"><button type="button" data-dg="vel" aria-label="Velocidade do texto"></button><button type="button" data-dg="log" aria-label="Falas anteriores">Falas</button></div>`;
      const q=s=>dlg.querySelector(s),bg=q(".dg-bg"),ro=q(".dg-rosto"),rc=ro.firstChild,em=ro.lastChild,b=q("b"),p=q("p"),op=q(".w8-opts"),it=q(".dg-itens"),foco=document.createElement("div"),log=document.createElement("div");
      foco.className="dg-foco";dlg.before(foco);log.className="dg-log";log.hidden=true;dlg.after(log);
      let U=3,tam="",tema=null,nomeT="",S=null,vel=Math.max(0,Math.min(2,+(le("hh-fala-vel")??1))),optAt=0;const falas=[];
      const pv=()=>{const e=q('[data-dg="vel"]');e.innerHTML="<i></i>".repeat(vel+1);e.title="Texto: "+VEL[vel][0];};pv();
      function pinta(){if(dlg.hidden||!tema)return;const w=Math.round(dlg.offsetWidth/U),h=Math.round(dlg.offsetHeight/U),k=[w,h,nomeT,U].join();if(k===tam||w<30)return;tam=k;moldura(bg,w,h,tema,nomeT);bg.style.cssText=`left:${-MX*U}px;top:${-MT*U}px;width:${(w+MX*2)*U}px;height:${(h+MT+MB)*U}px`;}
      try{new ResizeObserver(()=>pinta()).observe(dlg);}catch(e){}
      function veste(t){nomeT=t;tema=T[t]||T.madeira;U=matchMedia("(max-width:860px),(max-height:480px)").matches?2:3;const s=dlg.style,l=log.style;for(const z of [s,l]){z.setProperty("--u",U+"px");z.setProperty("--tx",tema.tx);z.setProperty("--ac",tema.a);z.setProperty("--pa",tema.p[0]);z.setProperty("--ps",tema.p[1]);z.setProperty("--k",tema.m[0]);z.setProperty("--md",tema.m[2]);z.setProperty("--lt",tema.m[3]);z.setProperty("--n0",tema.n[0]);z.setProperty("--n1",tema.n[1]);z.setProperty("--n2",tema.n[2]);}dlg.classList.toggle("escuro",!!tema.escuro);log.classList.toggle("escuro",!!tema.escuro);}
      /* ---------- rosto ---------- */
      function rosto(fala){
        const g=rc.getContext("2d"),t=tema,now=performance.now(),B=t.escuro?[t.m[1],t.m[2],t.m[3]]:[t.m[2],t.m[3],t.m[4]];g.imageSmoothingEnabled=false;g.fillStyle=t.m[0];g.fillRect(0,0,40,40);
        for(let y=2;y<38;y++)for(let x=2;x<38;x++){const k=(y-2)/36*2.2+((x+y)%2?.22:-.22)+(H2(x,y,2)-.5)*.2;g.fillStyle=B[Math.max(0,Math.min(2,Math.round(k)))];g.fillRect(x,y,1,1);}
        const pisca=(now+S.sem*900)%3600<130,pul=fala&&!C.lite()?Math.floor(now/110)%2:0,c=C.retrato(S.quem,pisca);
        if(c){g.save();g.beginPath();g.rect(2,2,36,36);g.clip();g.globalAlpha=.3;g.fillStyle="#0c0814";g.fillRect(9,34,24,4);g.globalAlpha=1;g.drawImage(c[0],c[1],c[2],32,33,4,6-pul,32,33);g.restore();}
        g.fillStyle=t.m[3];g.fillRect(1,1,38,1);g.fillRect(1,1,1,38);g.fillStyle=t.m[1];g.fillRect(1,38,38,1);g.fillRect(38,1,1,38);g.fillStyle=t.m[0];for(const [x,y] of [[2,2],[37,2],[2,37],[37,37]])g.fillRect(x,y,1,1);return !!c;}
      const emoji=k=>{const A=EMO[k];em.innerHTML=A?`<svg viewBox="0 0 9 9" shape-rendering="crispEdges">${A.map((s,y)=>[...s].map((c,x)=>EC[c]?`<path fill="${EC[c]}" d="M${x} ${y}h1v1h-1z"/>`:"").join("")).join("")}</svg>`:"";em.className=A?"on "+k:"";};
      /* ---------- cartões de item ---------- */
      function itens(L){it.hidden=!L?.length;if(!L?.length){it.innerHTML="";return;}it.innerHTML=L.slice(0,6).map((o,i)=>`<div class="dg-card t-${esc(o.tier||"c")}${o.money?" din":""}" style="--i:${i}"><span><i></i>${o.img?`<img src="${esc(o.img)}" alt="">`:o.money?"<em>₽</em>":""}</span><strong>${esc(o.nome)}</strong>${o.n>1?`<small>×${o.n}</small>`:""}</div>`).join("");}
      /* ---------- uma fala ---------- */
      function linha(D){
        const s=D.full=String(D.lines[D.i]??"");op.innerHTML="";dlg.classList.remove("done");S.opts=0;p.innerHTML=rico(s).map(([c,t])=>{const w=t.split(/(\s+)/).map(z=>!z?"":/^\s+$/.test(z)?"<s>"+z+"</s>":`<span>${[...z].map(ch=>`<s>${esc(ch)}</s>`).join("")}</span>`).join("");return c?`<em class="f-${c}">${w}</em>`:w;}).join("");
        p.setAttribute("aria-label",s);const E=S.E=[...p.querySelectorAll("s")],chars=[...s];/* espaços em sequência são um elemento só */S.k=0;S.cred=0;S.esp=0;D.n=0;emoji("");falas.push([D.name||S.rot||"",s]);if(falas.length>60)falas.shift();
        clearInterval(D.iv);if(!C.ativo(D))return;const fim=()=>acaba(D);if(C.lite()){mostra(E.length);fim();pinta();return;}
        let v=0,ult=performance.now();D.iv=setInterval(()=>{/* conta pelo relógio: aparelho lento não deixa a fala devagar */const ag=performance.now(),bt=Math.min(12,(ag-ult)/24);ult=ag;if(!C.ativo(D)||dlg.hidden){clearInterval(D.iv);return;}
          if(S.rosto&&(++v%4===0))rosto(S.k<E.length);if(S.k>=E.length)return;const ace=C.segura()?4:1;if(S.esp>0){S.esp-=ace*VEL[vel][1]*bt;return;}
          S.cred+=1.35*VEL[vel][1]*ace*bt;const de=S.k;while(S.cred>=1&&S.k<E.length){S.cred--;const i=S.k++;E[i].classList.add("v");const z=pausa(s,Math.min(chars.length-1,indice(E,i)));if(z&&S.k<E.length){S.esp=z;S.cred=0;break;}}
          if(S.voz&&S.k>de&&Math.floor(S.k/3)!==Math.floor(de/3))C.voz(S.voz*(1+(H2(S.k,S.sem,4)-.5)*.16));
          if(S.k>=E.length)fim();},24);pinta();}
      const indice=(E,i)=>{let n=E._n;if(!n){n=E._n=[];let a=0;for(const e of E){a+=e.textContent.length;n.push(a-1);}}return n[i];};
      const mostra=n=>{for(let i=0;i<n;i++)S.E[i].classList.add("v");S.k=n;};
      function acaba(D){D.n=D.full.length;dlg.classList.add("done");emoji(S.rosto?humor(D.full):"");if(S.rosto)rosto(0);if(D.opts&&D.i===D.lines.length-1)escolhas(D);}
      /* "Escalar · Atletismo 62%" vira a resposta com a perícia e a chance ao lado */
      const teste=l=>{const z=/^(.+) · (.+) (\d+)%$/.exec(l),u=z&&window.hhPericias?.icone?.(z[2]);return u?`<span>${esc(z[1])}</span><span class="o-c${z[3]<35?" b":z[3]<65?" m":""}"><img src="${u}" alt=""><span>${esc(z[2])}</span><u>${z[3]}%</u></span>`:esc(l);};
      function escolhas(D){if(S.opts)return;S.opts=1;optAt=performance.now();op.classList.toggle("duas",D.opts.length>5&&!D.opts.some(q=>/ · .+ \d+%$/.test(q[1])));op.innerHTML=D.opts.map(([k,l],i)=>`<button type="button" data-o="${esc(k)}" style="--i:${i}">${teste(l)}</button>`).join("");op.querySelector("button")?.focus({preventScroll:true});pinta();}
      const api={
        get tema(){return nomeT;},falas,
        abre(D,o={}){clearInterval(S?.D?.iv);S={D,quem:o.quem||null,rot:o.rotulo||"",sem:o.semente||0,voz:o.voz||0,opts:0,E:[],k:0};veste(o.tema);tam="";log.hidden=true;dlg.hidden=false;foco.classList.add("on");
          S.rosto=false;if(S.quem)S.rosto=rosto(0);ro.hidden=!S.rosto;dlg.classList.toggle("com-rosto",S.rosto);dlg.classList.toggle("placa",o.tipo==="placa");dlg.classList.toggle("narra",!S.rosto&&!D.name&&o.tipo!=="placa");
          const nm=D.name||S.rot;b.textContent=nm;b.hidden=!nm;itens(o.itens);dlg.classList.remove("abre");void dlg.offsetWidth;dlg.classList.add("abre");linha(D);},
        linha,
        /* Z, A ou toque: completa a fala, confirma a resposta ou passa. Devolve "fecha", "passa" ou a resposta */
        avanca(D){if(!log.hidden){log.hidden=true;return null;}if(S.k<S.E.length){mostra(S.E.length);S.esp=0;acaba(D);return null;}if(D.i<D.lines.length-1)return {passa:1};if(D.opts){if(performance.now()-optAt<260)return null;const e=op.contains(document.activeElement)?document.activeElement:op.querySelector("button");return e?{resp:e.dataset.o}:null;}return {fecha:1};},
        move(d){if(!S?.opts)return;const L=[...op.querySelectorAll("button")],i=Math.max(0,L.indexOf(document.activeElement)),c=op.classList.contains("duas")?2:1,n={up:-c,down:c,left:-1,right:1}[d],e=L[(i+n+L.length)%L.length];if(e){e.focus();e.scrollIntoView({block:"nearest"});C.sfx("type");}},
        fecha(){clearInterval(S?.D?.iv);foco.classList.remove("on");log.hidden=true;dlg.hidden=true;itens(null);},
        historico(v=log.hidden){if(v){log.innerHTML=`<header><strong>Falas anteriores</strong><button type="button" aria-label="Fechar">✕</button></header><div>${falas.slice(0,-1).slice(-40).map(([n,t])=>`<p>${n?`<b>${esc(n)}</b>`:""}${rico(t).map(([c,z])=>c?`<em class="f-${c}">${esc(z)}</em>`:esc(z)).join("")}</p>`).join("")||"<p>Nada ainda.</p>"}</div>`;log.hidden=false;const e=log.lastChild;e.scrollTop=e.scrollHeight;}else log.hidden=true;}
      };
      log.addEventListener("click",e=>{e.stopPropagation();if(e.target.closest("button"))log.hidden=true;});
      q(".dg-fer").addEventListener("click",e=>{const k=e.target.closest("[data-dg]")?.dataset.dg;if(!k)return;e.stopPropagation();C.sfx("select");if(k==="vel"){vel=(vel+1)%3;grava("hh-fala-vel",vel);pv();}else api.historico();document.activeElement?.blur?.();if(S?.opts)op.querySelector("button")?.focus({preventScroll:true});});
      op.addEventListener("pointerover",e=>{const o=e.target.closest("[data-o]");if(o&&e.pointerType==="mouse"&&o!==document.activeElement)o.focus({preventScroll:true});});
      return api;
    }};
})(typeof window!=="undefined"?window:globalThis);
