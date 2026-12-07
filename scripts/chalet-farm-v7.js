/* ============================================================
   V7 — 🌱 Arte da fazenda do Chalé (pixel art gerada por código)
   • Ícone de cada berry (12×12) com o formato e a cor dela.
   • Planta de cada berry em 4 fases (16×20): broto → muda → flor
     da cor da fruta → arbusto carregado com as berries.
   • Árvores de Apricorn (7 cores), árvores do pomar de berries,
     forja e estufa.
   Tudo vira canvas (para o jogo) ou dataURL (para a janela).
   ============================================================ */
(function(){
  "use strict";
  const sh=(hex,f)=>"#"+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,"0")).join("");
  const mixW=(hex,t)=>"#"+[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16);return Math.round(v+(255-v)*t).toString(16).padStart(2,"0");}).join("");

  /* cor, formato, folha e flor de cada berry */
  const BERRY={
    "oran-berry":{c:"#3f78d8",shape:"round",leaf:"#4cae5a",flower:"#9fc8ff",n:"Oran"},
    "pecha-berry":{c:"#f28ab8",shape:"heart",leaf:"#5cb85a",flower:"#ffd0e6",n:"Pecha"},
    "cheri-berry":{c:"#e3343a",shape:"cherry",leaf:"#3f9a4a",flower:"#ffb0b0",n:"Cheri"},
    "chesto-berry":{c:"#6a4ab8",shape:"acorn",leaf:"#4a9a6a",flower:"#c8b0ff",n:"Chesto"},
    "rawst-berry":{c:"#3fb89a",shape:"leafy",leaf:"#58b04a",flower:"#b0f0d8",n:"Rawst"},
    "aspear-berry":{c:"#f2d23a",shape:"pear",leaf:"#6ab84a",flower:"#fff2a0",n:"Aspear"},
    "leppa-berry":{c:"#e8603a",shape:"ridged",leaf:"#4a9a3a",flower:"#ffc0a0",n:"Leppa"},
    "sitrus-berry":{c:"#f6c23a",shape:"round",leaf:"#3f9a4a",flower:"#fff0a0",n:"Sitrus",big:true},
    "lum-berry":{c:"#4cc85a",shape:"spiky",leaf:"#2f8a3a",flower:"#c8ffb0",n:"Lum"}
  };
  const APRICORNS=[
    {k:"red",n:"Vermelho",c:"#e0393e",ball:"level-ball"},{k:"yellow",n:"Amarelo",c:"#f2c83a",ball:"moon-ball"},
    {k:"blue",n:"Azul",c:"#3f7fe0",ball:"lure-ball"},{k:"green",n:"Verde",c:"#4fbf5a",ball:"friend-ball"},
    {k:"pink",n:"Rosa",c:"#f08ac0",ball:"love-ball"},{k:"white",n:"Branco",c:"#eef0f4",ball:"fast-ball"},
    {k:"black",n:"Preto",c:"#3a3a46",ball:"heavy-ball"}];

  function grid(w,h){const g=Array.from({length:h},()=>Array(w).fill(null));
    const P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<w&&y<h)g[y][x]=c;};
    const R=(x,y,ww,hh,c)=>{for(let j=y;j<y+hh;j++)for(let i=x;i<x+ww;i++)P(i,j,c);};
    const C=(cx,cy,r,c,fn)=>{for(let y=Math.floor(cy-r-1);y<=cy+r+1;y++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){const d=(x+.5-cx)**2+(y+.5-cy)**2;if(d<=r*r&&(!fn||fn(x,y)))P(x,y,typeof c==="function"?c(x,y):c);}};
    return {g,P,R,C,w,h};}
  function toCanvas(G,outline){
    const {g,w,h}=G;const out=g.map(r=>r.slice());
    if(outline)for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(g[y][x])continue;
      const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>g[y+b]?.[x+a]).find(v=>v&&v!=="#1b1a24");if(n)out[y][x]=typeof outline==="string"?outline:sh(n,.42);}
    const c=document.createElement("canvas");c.width=w;c.height=h;const x2=c.getContext("2d");
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(out[y][x]){x2.fillStyle=out[y][x];x2.fillRect(x,y,1,1);}
    return c;
  }
  /* fruta pequena desenhada dentro de qualquer grade */
  function fruit(G,slug,cx,cy,s=1){
    const b=BERRY[slug]||{c:"#e3343a",shape:"round",leaf:"#4cae5a"};const c=b.c,hi=mixW(c,.45),lo=sh(c,.78);
    const col=(x,y)=>((x-cx)+(y-cy)<-s*1.6?hi:(x-cx)+(y-cy)>s*1.8?lo:c);
    const r=s*(b.big?3.4:2.9);
    if(b.shape==="cherry"){G.C(cx-s*1.8,cy+s*.6,s*2.1,col);G.C(cx+s*1.8,cy+s*.9,s*2.1,col);G.P(cx-s,cy-s*2.4,"#3f8a34");G.P(cx,cy-s*3,"#3f8a34");G.P(cx+s,cy-s*2.2,"#3f8a34");}
    else if(b.shape==="heart"){G.C(cx-s*1.3,cy-s*.4,s*1.9,col);G.C(cx+s*1.3,cy-s*.4,s*1.9,col);for(let i=0;i<3*s;i++)G.R(Math.round(cx-s*3+i),Math.round(cy+i*.9),Math.max(1,Math.round(s*6-i*2)),1,lo);}
    else if(b.shape==="acorn"){G.C(cx,cy+s*.8,r*.9,col);G.R(Math.round(cx-r),Math.round(cy-s*2.2),Math.round(r*2),Math.round(s*2),sh(c,.6));G.P(cx,cy-s*3,"#5e3a1e");}
    else if(b.shape==="pear"){G.C(cx,cy+s*1.2,r*.95,col);G.C(cx,cy-s*1.6,r*.6,col);G.P(cx,cy-s*3.4,"#5e3a1e");}
    else if(b.shape==="spiky"){G.C(cx,cy,r*.9,col);for(const [a,d] of [[0,-1],[1,0],[0,1],[-1,0],[.7,-.7],[-.7,-.7],[.7,.7],[-.7,.7]])G.P(cx+a*(r+.6),cy+d*(r+.6),lo);}
    else if(b.shape==="leafy"){G.C(cx,cy+s*.6,r*.9,col);G.P(cx-s,cy-s*2.6,b.leaf);G.P(cx,cy-s*3.2,b.leaf);G.P(cx+s,cy-s*2.6,b.leaf);G.P(cx,cy-s*2.4,b.leaf);}
    else if(b.shape==="ridged"){G.C(cx,cy,r,col);for(let i=-1;i<=1;i++)G.P(cx+i*s*1.6,cy+r*.2,lo);G.P(cx,cy-r-.2,"#5e3a1e");}
    else{G.C(cx,cy,r,col);G.P(cx,cy-r-.4,"#3f8a34");G.P(cx+1,cy-r-.6,"#5fb84a");}
  }
  const cache=new Map();const memo=(k,fn)=>{if(!cache.has(k))cache.set(k,fn());return cache.get(k);};
  const url=c=>{if(!c._u)c._u=c.toDataURL();return c._u;};

  /* ícone da berry */
  const berryCanvas=slug=>memo(`b:${slug}`,()=>{const G=grid(14,14);fruit(G,slug,7,7.6,1.35);return toCanvas(G,true);});

  /* planta: fase 0 broto, 1 muda, 2 flor, 3 madura */
  function plantCanvas(slug,stage,custom){
    return memo(`p:${slug}:${stage}:${custom||""}`,()=>{
      const b=BERRY[slug]||{c:custom||"#e3343a",leaf:"#4cae5a",flower:mixW(custom||"#e3343a",.5)};const L=b.leaf,Ld=sh(L,.72),Ll=mixW(L,.35);
      const G=grid(16,20);
      /* montinho de terra */G.R(3,17,10,2,"#7a4a26");G.R(4,16,8,1,"#8a5a34");G.P(6,17,"#9a6a40");G.P(10,18,"#9a6a40");
      if(stage===0){G.R(7,12,2,4,L);G.R(4,11,3,2,Ll);G.R(9,10,3,2,Ll);G.P(5,10,L);G.P(11,9,L);}
      else if(stage===1){G.R(7,7,2,9,Ld);G.R(3,10,4,3,L);G.R(9,8,4,3,L);G.R(4,5,3,3,Ll);G.R(9,4,3,3,Ll);G.R(6,2,4,3,L);G.P(4,11,Ld);G.P(11,9,Ld);}
      else{G.R(7,9,2,7,Ld);G.C(8,8.5,6.2,(x,y)=>(x+y)%5===0?Ld:(x<6&&y<7?Ll:L));G.C(8,13,4.5,L);
        if(stage===2){for(const [x,y] of [[4,5],[11,4],[8,9],[3,10],[12,10],[7,3]]){G.P(x,y,b.flower);G.P(x+1,y,b.flower);G.P(x,y+1,b.flower);G.P(x+1,y+1,"#ffe58a");}}
        else{for(const [x,y] of [[5,6],[11,5],[8,11]])fruit(G,slug in BERRY?slug:"_",x,y,custom?.9:.82);
          if(!(slug in BERRY))for(const [x,y] of [[5,6],[11,5],[8,11]])G.C(x,y,2.2,(xx,yy)=>xx+yy<x+y-1?mixW(b.c,.4):b.c);}}
      return toCanvas(G,true);});
  }
  /* árvore com frutas (apricorn ou pomar): fase 0 muda, 1 crescida, 2 com frutos */
  function treeCanvas(kind,color,stage,fruitSlug){
    return memo(`t:${kind}:${color}:${stage}:${fruitSlug||""}`,()=>{
      const G=grid(26,32);const L=kind==="apricorn"?"#3f9a4a":"#4fae5a",Ld=sh(L,.7),Ll=mixW(L,.3);
      G.R(4,29,18,2,"rgba(0,0,0,.18)".length?"#3f7a34":"#000");
      if(stage===0){G.R(12,20,2,10,"#7a4a26");G.C(13,17,5,(x,y)=>x+y<26?Ll:L);G.C(10,21,2.5,L);G.C(16,20,2.5,L);return toCanvas(G,true);}
      G.R(11,18,4,12,"#7a4a26");G.R(11,18,1,12,"#9a6a40");G.P(10,29,"#7a4a26");G.P(15,29,"#7a4a26");
      G.C(13,12,10.5,(x,y)=>((x*7+y*3)%11===0?Ld:(x+y<20?Ll:L)));G.C(6,15,5,L);G.C(20,15,5,L);G.C(13,6,6,Ll);
      if(stage>=2){const spots=[[7,10],[18,9],[12,15],[5,17],[20,17],[14,5]];
        for(const [x,y] of spots){if(kind==="apricorn"){const c=color,hi=mixW(c,.5),lo=sh(c,.7);G.C(x,y,2.4,(xx,yy)=>xx+yy<x+y-1?hi:xx+yy>x+y+1?lo:c);G.P(x,y-3,"#5e3a1e");}
          else fruit(G,fruitSlug,x,y,.9);}}
      return toCanvas(G,true);});
  }
  /* forja de pedra com fogo e bigorna */
  const forgeCanvas=lit=>memo(`f:${lit?1:0}`,()=>{
    const G=grid(36,34);
    G.R(26,2,5,12,"#7a7a88");G.R(26,2,5,1,"#9a9aa8");G.R(25,1,7,2,"#5a5a66");
    for(let y=0;y<14;y++){const w=Math.round(4+y*1.2);G.R(18-w,6+y,w*2,1,y%3===0?"#6b3a22":"#8a4a2a");}
    G.R(4,19,28,13,"#9a9aa8");for(let y=19;y<32;y+=3)for(let x=4+((y-19)/3%2)*3;x<32;x+=6)G.R(x,y,5,2,"#aeb0bc");
    G.R(7,22,10,10,"#2a1a12");G.R(8,23,8,9,lit?"#ff8a3a":"#4a2a1a");if(lit){G.R(9,26,6,6,"#ffd23f");G.R(10,28,4,4,"#fff6c0");}
    G.R(21,23,8,4,"#3a3a46");G.R(23,27,4,3,"#3a3a46");G.R(20,22,10,1,"#5a5a66");G.R(21,30,8,2,"#5a5a66");
    G.R(3,31,30,2,"#5a4a3a");return toCanvas(G,true);});
  const greenhouseCanvas=()=>memo("g",()=>{
    const G=grid(34,26);
    for(let y=0;y<10;y++){const w=Math.round(4+y*1.3);G.R(17-w,3+y,w*2,1,y%2?"#bfe6ff":"#d8f2ff");}
    G.R(4,12,26,12,"#c8ecff");for(let x=4;x<30;x+=5)G.R(x,12,1,12,"#7a8aa0");G.R(4,17,26,1,"#7a8aa0");
    G.C(10,20,2.5,"#4fbf5a");G.C(17,21,2.5,"#3f9a4a");G.C(24,20,2.5,"#4fbf5a");G.P(10,18,"#e3343a");G.P(24,18,"#f2c83a");
    G.R(15,17,4,7,"#8a5a34");G.R(3,24,28,2,"#6b4426");return toCanvas(G,true);});
  const ballCanvas=slug=>memo(`ball:${slug}`,()=>{const G=grid(12,12);const top={"level-ball":"#e0393e","moon-ball":"#3a4a8a","lure-ball":"#3f7fe0","friend-ball":"#4fbf5a","love-ball":"#f08ac0","fast-ball":"#f2c83a","heavy-ball":"#5a5a66","great-ball":"#3f7fe0","ultra-ball":"#3a3a46","poke-ball":"#e0393e"}[slug]||"#e0393e";
    G.C(6,6,5,(x,y)=>y<5?top:y<7?"#1b1a24":"#f4f6fb");G.R(5,5,2,2,"#f4f6fb");G.P(3,3,mixW(top,.5));return toCanvas(G,true);});

  window.hhFarmArt={BERRY,APRICORNS,
    berryCanvas,berry:slug=>url(berryCanvas(slug)),
    plantCanvas,plant:(slug,stage,custom)=>url(plantCanvas(slug,stage,custom)),
    treeCanvas,tree:(kind,color,stage,fruit)=>url(treeCanvas(kind,color,stage,fruit)),
    forgeCanvas,forge:lit=>url(forgeCanvas(lit)),greenhouseCanvas,greenhouse:()=>url(greenhouseCanvas()),
    ballCanvas,ball:slug=>url(ballCanvas(slug)),
    stageOf:p=>p>=1?3:p>=.6?2:p>=.25?1:0};
})();
