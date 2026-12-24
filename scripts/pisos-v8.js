/* ============================================================
   V8 — Pisos do Sítio: caminho, terra arada e água de piscina.
   Cada piso é uma textura de 48 × 48 que se repete sem emenda (pt_* na folha).
   Aqui sai o recorte de cada quadrado: a borda segue os 8 vizinhos, dois pisos
   diferentes se encostam sem fresta e o caminho avança sobre o terreno de pedra
   ou terra ao lado. Bits dos vizinhos: 1 cima, 2 direita, 4 baixo, 8 esquerda,
   16 cima-direita, 32 baixo-direita, 64 baixo-esquerda, 128 cima-esquerda.
   ============================================================ */
(function(root){
  "use strict";
  const N=24,B=8,D8=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
  /* e = cor da borda · j = o quanto a borda é irregular · r = canto · in = filete · livre = sem recorte · fr = quadros */
  const TIPO={cterra:{e:"#a97c4e",j:2.6,r:6},cpedra:{e:"#6c666a",j:1,r:5},ctabua:{e:"#3c2418",j:0,r:2},ctijolo:{e:"#64302c",j:0,r:3},o_careia:{e:"#dcc084",j:2.6,r:7},o_ccascalho:{e:"#8c888c",j:2.2,r:6},o_cpassos:{livre:1},o_chexa:{e:"#7c6448",j:0,r:4},o_cmarmore:{e:"#8f86ac",j:0,r:4},o_cxadrez:{e:"#2c3044",j:0,r:3},o_cespinha:{e:"#7c4430",j:0,r:4},o_cdeck:{e:"#24140f",j:0,r:2},o_ctapete:{e:"#6c1c28",j:0,r:4,in:"#ffd45c"},o_cflorida:{j:4.5,r:8},o_cfolhas:{j:5,r:8},o_cneve:{e:"#c4d5ec",j:2.6,r:7},o_criacho:{e:"#6d5a47",j:1.8,r:7,fr:4,in2:"#d8c49c"},o_ccristal:{e:"#3a6c9c",j:.6,r:5},solo:{e:"#66402c",j:1.8,r:5},molh:{e:"#442820",j:1.8,r:5},o_agua:{r:7,fr:4,agua:1}};
  const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const h2=(x,y)=>{let n=Math.imul(x*374761393+y*668265263,1274126177);n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296;};
  /* irregularidade presa ao mapa: quadrados vizinhos leem o mesmo valor na divisa */
  function jit(x,y){const s=4,k=12,X=((x%48)+48)%48/s,Y=((y%48)+48)%48/s,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j,q=(u,v)=>h2((i+u)%k,(j+v)%k);return (q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b;}
  /* distância até a borda mais próxima. has(bit) = aquele lado está coberto */
  function dist(x,y,has,r){
    let d=99;const s=[y,N-1-x,N-1-y,x];for(let i=0;i<4;i++)if(!has(1<<i))d=Math.min(d,s[i]);
    for(const [a,b,c,cx,cy,sx,sy] of [[1,2,16,N-1,0,-1,1],[4,2,32,N-1,N-1,-1,-1],[4,8,64,0,N-1,1,-1],[1,8,128,0,0,1,1]]){const u=(x-cx)*sx,v=(y-cy)*sy;
      if(!has(a)&&!has(b)){if(u<r&&v<r&&u>-1&&v>-1)d=Math.min(d,r-Math.hypot(r-u,r-v));}
      else if(has(a)&&has(b)&&!has(c)&&u>=0&&v>=0)d=Math.min(d,Math.hypot(u,v));}
    return d;
  }
  /* cor de um ponto: null = grama aparece; número = escurece a textura; texto = cor fixa */
  function ponto(k,x,y,wx,wy,same,any,nat){
    const t=TIPO[k];if(t.livre)return x<0||y<0||x>=N||y>=N?null:1;
    const fora=x<0||y<0||x>=N||y>=N,cob=b=>!!((same|any)&b);
    if(fora){if(t.agua)return null;/* avança sobre o terreno do lado, com ponta arredondada */const lado=y<0&&x>=0&&x<N?1:x>=N&&y>=0&&y<N?2:y>=N&&x>=0&&x<N?4:x<0&&y>=0&&y<N?8:0;if(!(nat&lado))return null;
      const p=lado===1?-y:lado===2?x-N+1:lado===4?y-N+1:-x,q=lado&5?x:y,[a,b]=lado&5?[8,2]:[1,4],l0=cob(a)?99:q,l1=cob(b)?99:N-1-q,m=Math.min(l0,l1),lim=6.4-Math.max(0,4-m)*1.1,th=.6+(jit(wx,wy)-.5)*(t.j||0),d=Math.min(lim-p,m);return d<th?null:t.e&&d<th+1.2?t.e:1;}
    const aberto=dist(x,y,b=>cob(b)||!!(nat&b),t.r);
    if(t.agua){if(aberto<.6)return null;const de=dist(x,y,b=>!!(same&b),5),topo=!(same&1)?y:!(same&16)&&(same&3)===3&&x>N-6?99:99;
      if(aberto<1.6)return "#8f7c62";if(de<4)return (wx%12===0&&(y<5||y>N-6)||wy%12===0&&(x<5||x>N-6))?"#cdb68e":de<1.2?"#fff8e8":"#f0e6d0";if(de<5)return "#b89f76";
      if(topo<11)return wy%3===0||wx%6===0?"#3f94c4":topo<6?"#2a6f9e":"#347fae";return de<6?"#4aa0d4":1;}
    const th=.6+(jit(wx,wy)-.5)*(t.j||0);if(aberto<th)return null;if(t.e&&aberto<th+1.2)return t.e;
    if(t.in2&&aberto<th+3)return t.in2;
    if(t.in){const di=dist(x,y,b=>!!(same&b),t.r);if(di<1)return t.e;if(di>=2.6&&di<4)return t.in;}
    // dois pisos diferentes: uma junta fina em um dos lados só
    if(t.e&&((!(same&1)&&any&1&&y<1)||(!(same&8)&&any&8&&x<1)))return .62;
    return 1;
  }
  const cache=new Map();
  function tile(k,X,Y,same,any,nat,src){
    const t=TIPO[k];if(!t)return null;const id=[k,X&1,Y&1,same,any,nat].join();let r=cache.get(id);if(r)return r;const out=[];
    for(let f=0;f<(t.fr||1);f++){const s=src("pt_"+k+(t.fr?f:""));if(!s)return null;const sd=s.__d||(s.__d=s.getContext("2d").getImageData(0,0,48,48).data),c=document.createElement("canvas");c.width=c.height=N+B*2;const g=c.getContext("2d"),im=g.createImageData(N+B*2,N+B*2),d=im.data;
      for(let y=-B;y<N+B;y++)for(let x=-B;x<N+B;x++){const wx=((X&1)*N+x+48)%48,wy=((Y&1)*N+y+48)%48,p=ponto(k,x,y,wx,wy,same,any,nat);if(p===null)continue;const o=((y+B)*(N+B*2)+x+B)*4;if(typeof p==="string"){const q=hx(p);d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=255;}else{const i=(wy*48+wx)*4;d[o]=sd[i]*p;d[o+1]=sd[i+1]*p;d[o+2]=sd[i+2]*p;d[o+3]=sd[i+3];}}
      g.putImageData(im,0,0);out.push(c);}
    cache.set(id,out);if(cache.size>1600)cache.delete(cache.keys().next().value);return out;
  }
  const API={tile,ponto,D8,TIPO,B};root.hhPisos=API;if(typeof module!=="undefined"&&module.exports)module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
