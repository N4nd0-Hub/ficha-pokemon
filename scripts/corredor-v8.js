/* ============================================================
   V8 — Corredor dos quartos: tapete tecido em uma peça só, com medalhão nos
   cruzamentos, papel de parede com lambri, piso com friso, batentes e capachos
   nas portas. Pintado ponto a ponto uma vez e guardado; casa-v8.js usa a imagem.
   ============================================================ */
(function(root){
  "use strict";
  const T=24;
  /* o que fica no chão [peça, x, y, giro] e na parede [peça, x, y, cor] */
  const CHAO=[["bigplant",24,7],["bigplant",28,7],["candelabra",24,11],["candelabra",28,11],["pokestatue",24,13,0,"#e0b040"],["pokestatue",28,13,0,"#e0b040"],["floorlamp",24,20],["floorlamp",28,20],["armchair",24,22,1],["armchair",28,22,3],["fern",24,25],["fern",28,25],["candelabra",24,29],["candelabra",28,29],
    ["plant",2,15],["bench",9,15],["roses",14,15],["globebig",19,15],["clock",23,15],["armor",30,15],["dresser",31,15],["roses",38,15],["bench",42,15],["plant",50,15],
    ["fern",2,32],["dresser",9,32],["sunflower",14,32],["harp",19,32],["roses",23,32],["roses",30,32],["showcase",31,32],["sunflower",38,32],["bench",42,32],["fern",50,32]];
  const PAREDE=[["sconce",3,14],["sconce",8,14],["painting",9,14],["window",12,14],["sconce",15,14],["nightpaint",20,14],["sconce",29,14],["beachpaint",31,14],["sconce",36,14],["window",39,14],["painting",42,14],["sconce",48,14],
    ["sconce",3,31],["sconce",8,31],["beachpaint",9,31],["window",12,31],["sconce",15,31],["painting",20,31],["sconce",29,31],["sconce",36,31],["window",39,31],["beachpaint",42,31],["sconce",48,31]];
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  /* distância até a borda da máscara, em quintos de ponto */
  function borda(M,w,h){const D=new Uint16Array(w*h),V=(x,y)=>x<0||y<0||x>=w||y>=h?0:D[y*w+x];for(let i=0;i<M.length;i++)D[i]=M[i]?9999:0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(D[i])D[i]=Math.min(D[i],V(x-1,y)+5,V(x,y-1)+5,V(x-1,y-1)+7,V(x+1,y-1)+7);}
    for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(D[i])D[i]=Math.min(D[i],V(x+1,y)+5,V(x,y+1)+5,V(x+1,y+1)+7,V(x-1,y+1)+7);}
    return D;}
  const FLOR=["......l......",".....lml.....","..l..lml..l..",".lml.lml.lml.",".lmmllmllmml.","..lmmmmmmml..","...lmmdmml...","..llmmmmmll..",".lm.lmmml.ml.","..l..lml..l..","....lmmml....",".....lml.....","......l......"];
  const RAMO=["....a....","...aba...","..a.b.a..",".aa.b.aa.","aba.b.aba",".abbbbba.","..a.b.a..","...aba...","....b....","....a...."];
  let guarda=null;
  function pinta(m,face,low,novo){
    if(guarda?.m===m)return guarda.cv;
    const w=m.w*T,h=m.h*T,cv=novo(w,h),g=cv.getContext("2d"),im=g.createImageData(w,h),D=im.data;
    const por=(x,y,c,a=255)=>{if(x<0||y<0||x>=w||y>=h)return;const i=(y*w+x)*4;if(a===255||!D[i+3]){D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=a;}else{const k=a/255;for(let q=0;q<3;q++)D[i+q]=D[i+q]*(1-k)+c[q]*k;D[i+3]=Math.max(D[i+3],a);}};
    /* parede */
    const PP=["#24504c","#2a5a54","#4c8070","#3c6c60","#2c1a18","#e0ac70","#b07c4c","#8a5a38","#6a4230","#4c2c24"].map(rgb);
    for(let cy=0;cy<m.h;cy++)for(let cx=0;cx<m.w;cx++){if(!face(cx,cy))continue;const topo=face(cx,cy-1)?24:0;for(let j=0;j<T;j++)for(let i=0;i<T;i++){const x=cx*T+i,v=j+topo;let c;
        if(v<1)c=PP[4];else if(v<6)c=PP[[5,6,7,8,4][v-1]];else if(v<8)c=rgb(v<7?"#183a38":"#1e4642");
        else if(v<29){c=PP[Math.floor(x/12)%2];const col=Math.floor(x/T),rx=x%T-7,ry=v-(col%2?9:17),r=RAMO[ry]?.[rx];if(r==="a")c=PP[2];else if(r==="b")c=PP[3];}
        else if(v<33)c=PP[[4,5,6,8][v-29]];
        else if(v<44){const u=x%T,p=v-33;c=PP[7];if(u===0)c=PP[9];else if(u===1)c=PP[6];else if(u>3&&u<21&&p>1&&p<10){c=PP[8];if(p===2||u===4)c=PP[9];else if(p===9||u===20)c=PP[6];else if(p===3||u===5)c=rgb("#5c382a");}}
        else c=PP[[5,7,8,4][v-44]];
        por(x,cy*T+j,c);}}
    /* friso no piso, acompanhando as paredes */
    const chao=new Uint8Array(w*h);for(let cy=0;cy<m.h;cy++)for(let cx=0;cx<m.w;cx++)if(low(cx,cy)&&!face(cx,cy)&&cy!==12&&cy!==29&&cy!==13&&cy!==14&&cy!==30&&cy!==31||low(cx,cy)&&cx>=24&&cx<=28&&cy>3)for(let j=0;j<T;j++)chao.fill(1,(cy*T+j)*w+cx*T,(cy*T+j)*w+(cx+1)*T);
    const F=borda(chao,w,h),fr=["#2c1814","#d09c5c","#2c1814"].map(rgb);for(let i=0;i<F.length;i++){const d=F[i]/5;if(!d)continue;const x=i%w,y=i/w|0;if(d<=5)por(x,y,rgb("#3c2018"),90);else if(d<=6)por(x,y,fr[0],200);else if(d<=8)por(x,y,fr[1],150);else if(d<=9)por(x,y,fr[2],170);}
    /* tapete */
    const X=26.5*T,Y=[16.5*T,33.5*T],M=new Uint8Array(w*h),x0=2*T+16,x1=51*T-16,y0=6*T+8,ret=(a,b,c,d)=>{for(let y=b;y<d;y++)M.fill(1,y*w+a,y*w+c);};
    ret(X-28,y0,X+28,Y[1]);for(const y of Y){ret(x0,y-19,x1,y+19);for(let j=-33;j<33;j++)for(let i=-33;i<33;i++)if((i+.5)**2+(j+.5)**2<33*33)M[(y+j)*w+X+i]=1;}
    for(let i=0;i<M.length;i++)if(M[i]&&!M[i+w]){por(i%w,(i/w|0)+1,[16,6,12],120);por(i%w,(i/w|0)+2,[16,6,12],60);}
    /* franjas nas três pontas */
    const FJ=["#f0dca8","#c89c5c"].map(rgb);for(const y of Y)for(let j=-18;j<18;j++){const n=4+(j&2?1:0);if((j+18)%3<2)for(let i=1;i<=n;i++){por(x0-i,y+j,FJ[(j+18)%3]);por(x1-1+i,y+j,FJ[(j+18)%3]);}}
    for(let i=-27;i<27;i++)if((i+27)%3<2)for(let j=1;j<=4+(i&2?1:0);j++)por(X+i,y0-j,FJ[(i+27)%3]);
    const B=borda(M,w,h),K={o:"#30101c",e:"#6c1c30",g:"#f0c864",h:"#b47c34",n:"#22284c",n2:"#343c6c",c:"#a02c40",c2:"#94283c",l:"#d06058",m:"#b83c4c",d:"#f0c864",s:"#741c34",w:"#fff0cc"};for(const k in K)K[k]=rgb(K[k]);
    const esc=(c,k)=>c.map(v=>v*k),naBorda=(s,d)=>{const u=((s%14)+14)%14,q=Math.abs(u-7)+Math.abs(d-7);return q<1?K.w:q<3?K.g:q<4?K.h:u===0&&d===7?K.g:(u===1||u===13)&&d===7?K.n2:u===0&&(d===6||d===8)?K.n2:K.n;};
    for(let i=0;i<B.length;i++){if(!M[i])continue;const x=i%w,y=i/w|0,d=Math.ceil(B[i]/5);let c;
      const yc=Math.abs(y-Y[0])<Math.abs(y-Y[1])?Y[0]:Y[1],dx=x-X,dy=y-yc,hor=Math.abs(dx)>27,perto=dx*dx+dy*dy<34*34;
      if(d<=1)c=K.o;else if(d===2)c=K.e;else if(d===3)c=K.g;else if(d===4)c=K.h;
      else if(d<=9)c=naBorda(perto?Math.round(Math.atan2(dy,dx)*26.74):hor?dx-(dx>0?1:0):y-Y[0],d);
      else if(d===10)c=K.h;else if(d===11)c=K.s;
      else{c=(hor?x:y)%2&&(x+y)%4===1?K.c2:K.c;
        const f=hor?[((dx%40)+40)%40-20+6,dy+7]:[dx+7,((y-Y[0])%40+40)%40-20+6],q=FLOR[f[1]]?.[f[0]];
        if(q&&q!=="."&&!perto)c=K[q];else if(!perto){const a=hor?((dx%40)+40)%40:((y-Y[0])%40+40)%40,z=hor?dy:dx,u=Math.min(a,40-a),r=u+Math.abs(z+.5);if(r<2)c=K.g;else if(r<4)c=K.s;}}
      /* medalhão: rosa dos ventos de oito pontas */
      if(perto&&d>9){const r=Math.hypot(dx+.5,dy+.5),a=Math.atan2(dy+.5,dx+.5),o8=Math.PI/4;
        if(r<22){c=r>20.6?K.h:r>19.4?K.g:r>18.4?K.o:K.n;const p=(R,g0)=>{const t=((a-g0)%(o8*2)+o8*2)%(o8*2),u=Math.min(t,o8*2-t),L=R*.38/(Math.sin(u)+.38*Math.cos(u)+.0001);return r<Math.min(R,L)?t<o8?1:2:0;};
          const p2=p(14,o8),p1=p(18,0);if(p2)c=p2===1?K.l:K.c;if(p1)c=p1===1?K.w:K.g;if(r<4.6)c=K.o;if(r<3.6)c=r<1.6?K.w:K.l;}
        else if(r<23)c=K.s;}
      por(x,y,y%3===0?esc(c,.95):c);}
    g.putImageData(im,0,0);guarda={m,cv};return cv;
  }
  /* batentes e capacho de cada porta. L: [x, y, cor] do primeiro quadrado do vão */
  function portas(g,L,mix,shade){
    for(const [cx,cy,c] of L){const x=cx*T,y=(cy+1)*T-4,h=2*T+4,R=(a,b,p,q,k)=>{g.fillStyle=k;g.fillRect(x+a,y+b,p,q);};
      // capacho na cor do quarto
      R(7,h-21,34,18,"rgba(20,8,14,.4)");R(7,h-22,34,18,shade(c,.45));R(8,h-21,32,16,shade(c,.85));R(10,h-19,28,12,mix(c,.45));R(11,h-18,26,10,shade(c,.7));for(let i=0;i<5;i++){R(13+i*5,h-14,2,2,mix(c,.6));R(12+i*5,h-13,4,1,mix(c,.35));}for(let i=0;i<8;i++){R(5,h-21+i*2,2,1,"#e8d0a0");R(41,h-21+i*2,2,1,"#e8d0a0");}
      for(const a of [0,2*T-6]){R(a,0,6,h,"#1c1014");R(a+1,1,4,h-2,"#8a5a38");R(a+1,1,1,h-2,"#d8a468");R(a+4,1,1,h-2,"#5c3828");for(let j=12;j<h-10;j+=8)R(a+2,j,2,1,"#6a4230");R(a-1,0,8,5,"#1c1014");R(a,1,6,3,"#b07c4c");R(a,1,6,1,"#ecc084");R(a-1,h-7,8,7,"#1c1014");R(a,h-6,6,5,"#9a6640");R(a,h-6,6,1,"#e0ac70");}}
  }
  root.hhCorredor={CHAO,PAREDE,pinta,portas};
  if(typeof module!=="undefined")module.exports=root.hhCorredor;
})(typeof window!=="undefined"?window:globalThis);
