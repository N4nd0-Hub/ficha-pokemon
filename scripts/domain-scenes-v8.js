/* =========================================================================
   Cenários dos Domínios — V8
   Cada Domínio troca o campo inteiro por um mundo próprio em pixel art, que
   se abre a partir de quem o invocou e se fecha quando ele sai.
   Para cada tipo: fixo() é o que não se mexe (desenhado uma vez por tamanho),
   vivo() é o que se mexe atrás dos Pokémon, frente() passa na frente deles.
   Quem chama é field-fx-v8.js; t é o tempo em segundos.
   ========================================================================= */
(()=>{
  "use strict";
  const {sin,cos,PI,abs,floor,round,min,max,sqrt,hypot}=Math,T2=PI*2;
  const q=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)));};
  const al=(g,a)=>{g.globalAlpha=max(0,min(1,a));};
  const oval=(g,c,x,y,rx,ry)=>{g.fillStyle=c;ry=max(1,round(ry));for(let j=-ry;j<=ry;j++){const w=round(rx*sqrt(max(0,1-j*j/(ry*ry+.6))));g.fillRect(round(x-w),round(y+j),w*2+1,1);}};
  const aro=(g,c,x,y,rx,ry,passo=1,off=0,corta=0)=>{g.fillStyle=c;const n=max(10,round((rx+ry)*2/passo));for(let i=0;i<n;i++){if(corta&&i%corta===0)continue;const a=i/n*T2+off;g.fillRect(round(x+cos(a)*rx),round(y+sin(a)*ry),1,1);}};
  const fio=(g,c,x0,y0,x1,y1,w=1)=>{g.fillStyle=c;const n=max(1,round(max(abs(x1-x0),abs(y1-y0))));for(let i=0;i<=n;i++)g.fillRect(round(x0+(x1-x0)*i/n),round(y0+(y1-y0)*i/n),w,1);};
  const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  /* céu em faixas com pontilhado entre elas */
  function ceu(g,W,y0,y1,C){const n=C.length,h=(y1-y0)/n;C.forEach((c,i)=>{q(g,c,0,y0+h*i,W,h+1);if(i)for(let k=0;k<4;k++){g.fillStyle=k<2?C[i-1]:c;const y=round(y0+h*i)+(k<2?k:k-4);for(let x=(k&1);x<W;x+=k===0||k===3?2:4)g.fillRect(x,y,1,1);}});}
  /* relevo: uma coluna por ponto, com a borda de cima clara */
  function relevo(g,W,H,f,c,luz){for(let x=0;x<W;x++){const y=round(f(x));q(g,c,x,y,1,H-y);if(luz)q(g,luz,x,y);}}
  const serra=(b,a,p,s=0)=>x=>b-a*abs(((x+s)/p%1+1)%1*2-1)-a*.25*abs(((x+s)/(p*.37)%1+1)%1*2-1);
  /* chão em perspectiva: faixas que alargam para baixo e pontinhos de textura */
  function chao(g,W,H,y0,C,r,dens=.5){ceu(g,W,y0,H,C);const n=round(W*(H-y0)/90*dens*4);for(let i=0;i<n;i++){const k=r(),y=y0+k*k*(H-y0)+1,w=1+k*5;q(g,r()<.5?"#ffffff1c":"#00000026",r()*W,y,w,1);}}
  const estrelas=(g,W,h,n,r,C=["#fff"])=>{for(let i=0;i<n;i++)q(g,C[floor(r()*C.length)],r()*W,r()*h);};
  /* nuvem de bolinhas, com barriga escura */
  function nuvem(g,x,y,w,c,s){const n=5;for(let i=0;i<n;i++){const k=(i+.5)/n,h=w*(.13+.13*sin(k*PI));oval(g,s,x-w/2+k*w,y+2,w*.17,h);}for(let i=0;i<n;i++){const k=(i+.5)/n,h=w*(.13+.13*sin(k*PI));oval(g,c,x-w/2+k*w,y,w*.17,h);}q(g,s,x-w*.55,y+w*.12,w*1.1,2);}
  /* pedra solta com topo claro */
  function bloco(g,x,y,w,h,C){for(let j=0;j<h;j++){const k=j/h,l=w*(k<.25?1:1-(k-.25)*1.15)*(1-.12*((j*7)%3));if(l<1)break;q(g,k<.2?C[0]:j%3?C[1]:C[2],x-l/2,y+j,l,1);q(g,C[2],x+l/2-max(1,l*.28),y+j,max(1,l*.28),1);}}
  /* raio em ziguezague que muda a cada passo */
  function raio(g,x0,y0,x1,y1,sem,C,larg=6){const r=rnd(sem),n=max(3,round(hypot(x1-x0,y1-y0)/7));let x=x0,y=y0;for(let i=1;i<=n;i++){const k=i/n,nx=x0+(x1-x0)*k+(i<n?(r()-.5)*larg*2:0),ny=y0+(y1-y0)*k+(i<n?(r()-.5)*larg*.6:0);fio(g,C[0],x-1,y,nx-1,ny,3);fio(g,C[1],x,y,nx,ny);x=nx;y=ny;}}
  const chama=(g,x,y,h,t,C)=>{for(let j=0;j<h;j++){const k=j/h,w=h*.36*(1-k)*(.6+.8*k*(1-k)*2)+.5,dx=sin(t*9+j*.5+x)*k*2.2;q(g,C[0],x-w+dx,y-j,w*2+1,1);if(k<.7)q(g,C[1],x-w*.55+dx,y-j,w*1.1+1,1);if(k<.4)q(g,C[2],x-w*.2+dx,y-j,w*.4+1,1);}};

  const D={
  fire:{plat:["#f07028","#5c1a14","#2c0a0c"],ini:"#ffb02a",
    fixo(g,W,H,r){const h=H*.5;ceu(g,W,0,h+2,["#2c0610","#54101a","#8c2018","#c43c1c","#f07028","#ffb048"]);
      relevo(g,W,h+2,serra(h*.72,h*.34,W*.27,9),"#4c1018","#8c2a20");
      const cx=W*.5,b=h*.95;for(let y=h*.16;y<h+2;y++){const k=(y-h*.16)/b,w=W*(.045+.2*k*k+.09*k);q(g,"#2c0a14",cx-w,y,w*2,1);q(g,"#4c141c",cx-w,y,w*.55,1);if(floor(y)%5===0)q(g,"#64201c",cx-w*.9,y,w*.3,1);}
      relevo(g,W,h+3,serra(h*1.0,h*.2,W*.15,3),"#1c060e","#5c1a18");chao(g,W,H,h,["#7c1c14","#541410","#380e10","#24080c"],r);},
    vivo(g,W,H,t){const h=H*.5,cx=W*.5;
      // boca do vulcão, jorro e rios de lava
      for(let i=0;i<34;i++){const k=((t*.55+i/34)%1),a=(i*2.4)%1*2-1,x=cx+a*k*W*.13,y=h*.16-sin(k*PI)*h*.3*(1-abs(a)*.4)+k*k*h*.25;al(g,1-k*.8);q(g,i%3?"#ffb048":"#fff0a4",x,y,i%4?1:2,i%4?1:2);}al(g,1);
      for(let y=0;y<4;y++)q(g,y?"#ff8a2c":"#fff0a4",cx-W*.043,h*.16+y,W*.086,1);
      for(const [s,o] of [[-1,0],[.15,2],[1,4]])for(let y=h*.17;y<h;y++){const k=(y-h*.17)/h,x=cx+s*(W*.02+k*W*.14)+sin(y*.22+o)*2.4;const v=floor(y-t*13+o*7)%7;q(g,"#e0401c",x-1,y,3,1);q(g,v<3?"#ffe070":"#ff8a2c",x,y,1,1);}
      // lago de lava com placas de rocha boiando
      for(let y=round(h+3);y<H;y++){const k=(y-h)/(H-h),s=sin(y*1.7+t*1.2)*3;for(let x=(y*13)%11-11;x<W;x+=11+round(k*14)){const w=3+k*9*(.6+.4*sin(x+y));if(sin(x*.31+y*.9+t*.8)>.1)q(g,sin(x+t*3)>.4?"#ffd050":"#f05c1c",x+s+W*0,y,w,1);}}
      for(let i=0;i<6;i++){const y=h+(H-h)*(.18+i*.14),x=((i*67+t*(4+i*2))%(W+50))-25;oval(g,"#1c060c",x,y+1,8+i*2.4,1.6+i*.5);oval(g,"#54201c",x,y,8+i*2.4,1.2+i*.4);}
      // colunas de fogo que sobem de tempos em tempos
      for(let i=0;i<4;i++){const k=(t*.42+i*.27)%1,x=W*[.06,.41,.6,.95][i];if(k<.6){const a=sin(k/.6*PI);chama(g,x,h+(H-h)*.12+i%2*5,H*.4*a+3,t,["#d8381c","#ff9a30","#fff0a4"]);}}},
    frente(g,W,H,t){const C=["#7c140c","#d8381c","#ff8a2c","#ffd050","#fff4b4"];for(let x=0;x<W;x++){const b=min(x,W-1-x)/(W*.5),h=3+H*.1*(1-b)*(1-b)+H*.035*sin(x*.31+t*7)+H*.03*sin(x*.13-t*5)+H*.02*sin(x*.71+t*11);for(let i=0;i<h;i++)q(g,C[4-min(4,floor((1-i/h)*5))]===C[4]&&i<h-1?C[3]:C[min(4,floor(i/h*5))],x,H-1-i);}}},

  wind:{plat:["#ffffff","#a4c8ec","#6c98cc"],ini:"#e8fbff",
    fixo(g,W,H,r){ceu(g,W,0,H,["#2c6cc4","#3c88dc","#5ca8ec","#84c4f8","#b0dcff","#d4eeff"]);oval(g,"#fff4c4",W*.8,H*.16,H*.1,H*.1);oval(g,"#ffffff",W*.8,H*.16,H*.075,H*.075);for(let i=0;i<7;i++)nuvem(g,r()*W,H*(.1+r()*.32),W*(.08+r()*.1),"#f0faff","#c0e0fa");},
    vivo(g,W,H,t){
      // tornado ao fundo
      const cx=W*.5+sin(t*.5)*W*.03;for(let y=H*.04;y<H*.58;y++){const k=(y-H*.04)/(H*.54),w=W*(.2*(1-k)**1.5+.018),x=cx+sin(y*.09+t*2.2)*w*.32;al(g,.5);q(g,"#dcf0ff",x-w,y,w*2,1);al(g,.95);for(let j=0;j<4;j++){const a=t*7+y*.42+j*1.57,f=sin(a);if(cos(a)>-.2)q(g,j%2?"#ffffff":"#94c4ec",x+f*w-w*.12,y,w*.3,1);}}al(g,1);
      // ilhas flutuando
      [[.13,.3,.17],[.33,.16,.09],[.7,.24,.12],[.92,.4,.16]].forEach(([x,y,w],i)=>{const X=W*x,Y=H*y+sin(t*.9+i*1.9)*3,L=W*w;bloco(g,X,Y+2,L,L*.72,["#94704c","#7c5c40","#54402c"]);oval(g,"#3c8c4c",X,Y+1,L*.5,2.6);oval(g,"#74cc64",X,Y,L*.5,2);q(g,"#5c4030",X-L*.18,Y-6,2,6);oval(g,"#3c9c54",X-L*.17,Y-8,4.5,3.5);oval(g,"#84d86c",X-L*.2,Y-9,2.6,2);if(i%2===0)for(let j=0;j<L*.9;j++)if((j+floor(t*18))%5)q(g,j%2?"#e4f8ff":"#a4dcfc",X+L*.22+sin(j*.2+t*3)*.8,Y+2+j,2,1);});
      // mar de nuvens
      for(let k=0;k<4;k++)for(let i=-1;i<8;i++){const L=W*(.2+k*.035),x=((i*L*.9+t*(5+k*8)+k*31)%(W+L*2)+W+L*2)%(W+L*2)-L;nuvem(g,x,H*(.62+k*.115)+sin(t+i+k)*1.2,L,["#d8eeff","#e8f6ff","#f4fbff","#ffffff"][k],["#a4cef4","#b4d8f8","#c0e0fa","#cce8fc"][k]);}},
    frente(g,W,H,t,s){const d=s==="foe"?-1:1;for(let i=0;i<9;i++){const k=((t*(.55+i%3*.2)+i*.37)%1),y=H*(.1+((i*41)%80)/100),x=d>0?k*(W+120)-60:W+60-k*(W+120),L=26+i%4*12;for(let j=0;j<L;j++){al(g,(1-j/L)*.85);q(g,"#ffffff",x-d*j,y+sin((x-d*j)*.05+i)*3);}if(i%3===0){al(g,.9);aro(g,"#ffffff",x+d*2,y+sin(x*.05+i)*3-3,3.4,3.4,2,t*4,4);}}al(g,1);}},

  rock:{plat:["#dcb47c","#8c6440","#543a28"],ini:"#ffe0a4",
    fixo(g,W,H,r){const h=H*.5;ceu(g,W,0,h+2,["#6c4838","#94644a","#bc8858","#dcac6c","#f4d090"]);
      const mesa=(x,w,y,C)=>{for(let j=y;j<h+3;j++){const e=(j-y)*.13+((floor(j)*5)%3);q(g,C[(floor((j-y)/4))%3],x-w-e,j,w*2+e*2,1);q(g,C[3],x+w*.45,j,w*.55+e,1);}q(g,C[4],x-w,y,w*2,1);};
      [[.1,.09,.2],[.36,.05,.34],[.64,.07,.28],[.88,.12,.14]].forEach(([x,w,y])=>mesa(W*x,W*w,H*y,["#a4704c","#94603f","#b07c54","#7c4c38","#e8b880"]));
      relevo(g,W,h+3,serra(h,H*.05,W*.09,4),"#7c5038","#c08c5c");chao(g,W,H,h,["#c89460","#b07c4c","#94643e","#785034"],r,.9);
      for(let i=0;i<16;i++){const k=r(),y=h+4+k*(H-h-6),x=r()*W;for(let j=0;j<8+k*14;j++)q(g,"#5c3c28",x+j,y+sin(j*.7+i)*1.6);}},
    vivo(g,W,H,t,p){
      // monólitos que emergem
      for(let i=0;i<6;i++){const x=W*[.03,.22,.45,.56,.8,.98][i],k=.72+.28*sin(t*.6+i*1.3),h=H*[.44,.26,.2,.24,.28,.5][i]*k,b=H*.56+i%2*4,w=H*.055+i%3*2;for(let j=0;j<h;j++){const l=w*(j>h-5?(h-j)/5:1);q(g,"#94704c",x-l,b-j,l*2,1);q(g,"#d8ac74",x-l,b-j,l*.6,1);q(g,"#5c4030",x+l*.4,b-j,l*.6,1);if(j%9===4)q(g,"#6c4c34",x-l,b-j,l*2,1);}oval(g,"#e4c08c",x,b,w*1.9,1.8);if(floor(t*8+i)%3===0)q(g,"#fff0c4",x-w-2,b-3);}
      // anel de pedras girando em volta do centro
      for(let i=0;i<13;i++){const a=i/13*T2+t*.45,y=H*.33+sin(a)*H*.12,s=(3.4+sin(a)*1.6)*(1+i%3*.35)*H/110;if(sin(a)>-2)bloco(g,W*.5+cos(a)*W*.36,y+sin(t*2+i)*2,s*2.4,s*2,["#f0d09c","#a88058","#64462f"]);}},
    frente(g,W,H,t){for(let i=0;i<7;i++){const k=(t*(.5+i%3*.14)+i*.29)%1,x=((i*83)%100)/100*W+k*16,y=-8+k*k*(H+10),s=4+i%3*2;if(k<.93)bloco(g,x,y,s*1.4,s,["#ecc890","#9c7450","#543a28"]);else{al(g,(1-k)*12);oval(g,"#e8c894",x,H-3,(k-.93)*190,2.4);al(g,1);}}
      for(let x=0;x<W;x+=1){const h=H*.025+H*.03*abs(sin(x*.09+1))+(x*7)%3;q(g,"#543a28",x,H-h,1,h);q(g,"#a87c50",x,H-h);}}},

  poison:{plat:["#a45cc4","#54246c","#2c1040"],ini:"#c8f070",
    fixo(g,W,H,r){const h=H*.52;ceu(g,W,0,h+2,["#1c0a30","#34104c","#4c1c64","#6c2c7c","#8c4488"]);estrelas(g,W,h*.5,20,r,["#c8f070","#a47cc8"]);const m=H*.13,mx=W*.5,my=H*.2;oval(g,"#7c9c3c",mx,my,m+3,m+3);oval(g,"#c8f070",mx,my,m,m);oval(g,"#e8ffa4",mx-m*.2,my-m*.2,m*.62,m*.62);[[.3,.3,.2],[-.5,.4,.13],[.55,-.2,.12]].forEach(([a,b,s])=>oval(g,"#94bc48",mx+m*a,my+m*b,m*s,m*s));
      relevo(g,W,h+3,serra(h*.94,h*.2,W*.2,20),"#2c0e44","#5c2874");
      const galho=(x,y,a,l,w)=>{if(l<3)return;const X=x+cos(a)*l,Y=y+sin(a)*l;for(let i=0;i<=l;i++)q(g,"#160620",x+(X-x)*i/l-w/2,y+(Y-y)*i/l,w,1.4);galho(X,Y,a-.5-r()*.3,l*.66,w*.65);galho(X,Y,a+.45+r()*.3,l*.62,w*.65);};[[.07,1],[.25,.6],[.77,.7],[.95,1.1]].forEach(([x,s])=>galho(W*x,h+4,-PI/2+(r()-.5)*.3,H*.17*s,5*s));
      chao(g,W,H,h,["#4c2064","#3c1854","#2c1044","#200a34"],r);},
    vivo(g,W,H,t){const h=H*.52;
      // poças vivas
      for(let i=0;i<7;i++){const k=(i+.5)/7,x=W*((i*.37+.08)%1),y=h+(H-h)*(.14+k*.7),w=W*(.05+k*.06);oval(g,"#2c5c1c",x,y+1,w+1,2.4+k*2.5);oval(g,"#6cac2c",x,y,w,1.8+k*2.4);oval(g,"#a4e044",x-w*.2,y-.6,w*.55,.8+k);const b=(t*.8+i*.31)%1;if(b<.75){const s=1+b*4.4;oval(g,"#c8f070",x+w*.3*sin(i*3),y-1-b*3,s,s);q(g,"#fff",x+w*.3*sin(i*3)-s*.4,y-2-b*3-s*.3);}else for(let j=0;j<6;j++)q(g,"#e8ffa4",x+w*.3*sin(i*3)+cos(j)*(b-.7)*34,y-5+sin(j)*(b-.7)*20);}
      // névoa em faixas
      for(let k=0;k<5;k++)for(let i=-1;i<5;i++){const L=W*.3,x=((i*L*1.1+t*(6+k*3)*(k%2?1:-1)+k*47)%(W+L*2)+W+L*2)%(W+L*2)-L,y=H*(.4+k*.1)+sin(t*.8+i+k)*2;al(g,.36);oval(g,k%2?"#a45cc4":"#84b43c",x,y,L*.5,3.4+k);}al(g,1);},
    frente(g,W,H,t){for(let x=0;x<W;x++){const h=H*.03+H*.085*max(0,sin(x*.085+sin(x*.03)*2))**3*(.7+.3*sin(t*1.1+floor(x/37)));q(g,"#54246c",x,0,1,h+1);q(g,"#a45cc4",x,0,1,h*.7);q(g,"#c8f070",x,h);}
      for(let i=0;i<6;i++){const k=(t*.5+i*.19)%1,x=W*((i*.173+.06)%1);q(g,"#c8f070",x,H*.08+k*k*H*.9,2,3);}
      for(let x=0;x<W;x++){const h=H*.045+H*.02*sin(x*.09+t*2)+H*.014*sin(x*.23-t*1.4);q(g,"#3c1454",x,H-h,1,h);q(g,"#84b43c",x,H-h,1,2);q(g,"#e8ffa4",x,H-h);}}},

  water:{plat:["#ecdca4","#a48c64","#5c5448"],ini:"#dff4ff",
    fixo(g,W,H,r){ceu(g,W,0,H,["#64d0f4","#3cacec","#2484d4","#1c64b8","#184c9c","#143c80"]);const h=H*.56;relevo(g,W,h+2,x=>h*.8+sin(x*.05)*H*.05+sin(x*.13)*H*.02,"#1c5ca4","#3c84c8");
      // ruína submersa
      for(let i=0;i<6;i++){const x=W*(.3+i*.08),y=H*[.22,.2,.34,.2,.21,.38][i];q(g,"#3c78b4",x,y,W*.028,h-y+2);q(g,"#6cacdc",x,y,W*.009,h-y+2);q(g,"#6cacdc",x-2,y-2,W*.028+4,3);}q(g,"#6cacdc",W*.28,H*.15,W*.19,3);q(g,"#3c78b4",W*.28,H*.15+3,W*.19,4);
      chao(g,W,H,h,["#5c98b4","#78a8a8","#a8b894","#d4cc9c"],r,.8);
      const coral=(x,y,s,c,l)=>{const v=(X,Y,a,L)=>{if(L<2)return;const x2=X+cos(a)*L,y2=Y+sin(a)*L;fio(g,c,X,Y,x2,y2,max(1,L*.3));q(g,l,x2,y2,2,2);v(x2,y2,a-.55,L*.68);v(x2,y2,a+.5,L*.7);};v(x,y,-PI/2,s);};
      [[.05,"#f46c84","#ffb4c0"],[.17,"#f4a04c","#ffd89c"],[.6,"#c46cdc","#ecb4ff"],[.86,"#f46c84","#ffb4c0"],[.96,"#f4a04c","#ffd89c"]].forEach(([x,c,l],i)=>coral(W*x,h+(H-h)*(.12+i%2*.1),H*.07+i%3*2,c,l));},
    vivo(g,W,H,t){
      for(let i=0;i<7;i++){const x=W*(i*.17-.05)+sin(t*.4+i)*7,w=W*(.03+.02*sin(t*.7+i*2));al(g,.17+.07*sin(t+i));for(let y=0;y<H*.8;y++)q(g,"#d8f8ff",x+y*.34,y,w+y*.05,1);}al(g,1);
      for(let y=0;y<4;y++)for(let x=0;x<W;x++)if(sin(x*.14+t*2+y)+sin(x*.06-t*1.3)>.7-y*.1)q(g,"#e8fcff",x,y*2);
      // cardume que faz curvas
      for(let i=0;i<26;i++){const u=t*.32-i*.017-(i%5)*.021,x=W*(.5+.56*cos(u)),y=H*(.27+.13*sin(u*2)+((i*17)%9-4)*.015),d=sin(u)>0?-1:1,c=i%3?"#ffd04c":"#ff8c5c";q(g,c,x,y,3,2);q(g,c,x-d*2+(d<0?1:0),y+(floor(t*8+i)%2),1,1);q(g,"#14284c",x+(d>0?2:0),y);}
      // sombra de um gigante passando ao longe
      {const x=((t*11)%(W*1.7))-W*.35,y=H*.46+sin(t*.7)*3;al(g,.5);for(let j=0;j<W*.24;j++){const k=j/(W*.24),h=H*.09*sin(k*PI)**.8;q(g,"#14407c",x-j,y-h*.7+sin(t*2-k*4)*k*3,1,h*1.3+1);}al(g,1);}
      for(let i=0;i<9;i++){const x=W*((i*.119+.02)%1),b=H*(.6+(i%3)*.05),L=H*(.2+(i%4)*.05);for(let j=0;j<L;j++){const s=sin(j*.13+t*1.6+i)*j*.09;q(g,"#1c6c5c",x+s,b-j,2,1);if(j%5===0)q(g,"#3cac74",x+s+(j%10?2:-2),b-j,2,2);}}
      aro(g,"#bfeaff",W*.77,H*.58,W*.1*(.4+(t*.6%1)),4*(.4+(t*.6%1)),2);},
    frente(g,W,H,t){for(let i=0;i<8;i++){const e=i<4,x=e?i*6:W-1-(i-4)*6,L=H*(.3-(i%4)*.05);for(let j=0;j<L;j++){const s=sin(j*.1+t*1.5+i)*j*.12+(e?1:-1)*j*.05;q(g,"#144c4c",x+s-1,H-j,3,1);q(g,"#2c947c",x+s-1,H-j);if(j%7===2)q(g,"#54c494",x+s+(j%14===2?2:-3),H-j,3,2);}}
      al(g,.35);for(let i=0;i<60;i++){const x=(i*29+t*9)%W,y=H*.6+((i*47)%40)/100*H;if(sin(t*2+i)>.2)q(g,"#e8fcff",x,y,4,1);}al(g,1);}},

  bug:{plat:["#c4e454","#5c8424","#2c4418"],ini:"#f4ffd0",
    fixo(g,W,H,r){const h=H*.53;ceu(g,W,0,h+2,["#0c2014","#14341c","#205024","#38742c","#64a038"]);
      // casulo da mata: camadas de folhas grandes, com nervura
      const folha=(x,y,L,a,C)=>{for(let j=0;j<L;j++){const k=j/L,w=L*.23*sin(k*PI)**.8,X=x+cos(a)*j,Y=y+sin(a)*j+k*k*L*.18;q(g,C[0],X-1,Y-w,2,w*2+1);q(g,C[1],X-1,Y-w,2,w*.9);if(j%5===2)fio(g,C[0],X,Y,X-w*.6,Y-w*.8);}fio(g,C[2],x,y,x+cos(a)*L*.9,y+sin(a)*L*.9+L*.14);};
      for(let i=0;i<9;i++){const e=i%2,x=e?W*(.72+r()*.3):W*(r()*.28),y=H*(.02+r()*.42);folha(x,y,H*(.22+r()*.14),e?PI-.3+r()*.5:-.3+r()*.5,["#14341c","#1c4824","#2c6430"]);}
      // galhos arqueados que seguram os fios
      for(const [x0,y0,x1,y1,w] of [[0,.1,.4,.0,7],[1,.08,.6,.0,7],[0,.46,.2,.12,5],[1,.48,.8,.1,5]])for(let i=0;i<=120;i++){const k=i/120,x=W*(x0+(x1-x0)*k),y=H*(y0+(y1-y0)*k)-sin(k*PI)*H*.05,l=w*(1-k*.6);oval(g,"#1c1c10",x,y+1,l*.6,l*.6);if(i%2)q(g,"#4c5024",x-1,y-l*.4,2,1.4);}
      for(let i=0;i<7;i++){const e=i%2,x=e?W*(.86+r()*.16):W*(r()*.14),y=H*(.1+r()*.45);folha(x,y,H*(.2+r()*.1),e?PI+.1-r()*.6:-.1+r()*.6,["#28642c","#409034","#84c44c"]);}
      chao(g,W,H,h,["#4c7c2c","#3c6424","#2c4c1c","#1c3414"],r);
      // tapete de seda e ovinhos
      for(let i=0;i<26;i++){const k=r(),x=W*.5+(r()-.5)*W*.8*(.4+k),y=h+3+k*k*(H-h-6);fio(g,"#dcecb466",W*.5,h+2,x,y);}
      for(let i=0;i<22;i++){const k=r(),x=r()*W,y=h+4+k*(H-h-8),l=1.6+k*2.4;oval(g,"#2c4418",x,y+1,l+1,l+.6);oval(g,"#dcec94",x,y,l,l*.9);q(g,"#fff",x-l*.4,y-l*.4);}},
    vivo(g,W,H,t){const x=W*.5,y=H*.27,P=1.9,c=t%P/P,
      // batida dupla, como um coração
      b=max(0,1-abs(c-.08)/.08)*.75+max(0,1-abs(c-.26)/.11),A=H*.25*(1+b*.055),B=H*.125*(1+b*.17);
      // luz que sai a cada batida
      for(let i=0;i<4;i++){al(g,.08+.13*b);oval(g,"#e4ff84",x,y,B*(1.35+i*.42),A*(1.05+i*.22));}al(g,1);
      // fios de seda esticados até os galhos; tremem na batida
      [[.12,.05],[.27,.0],[.38,.0],[.62,.0],[.73,.0],[.88,.05],[.1,.34],[.9,.34],[.24,.53],[.76,.53]].forEach(([X,Y],i)=>{const x0=W*X,y0=H*Y,x1=x+(X<.5?-1:1)*B*.6,y1=y+(Y<.1?-A*.7:Y<.4?0:A*.62),n=round(abs(x1-x0));for(let j=0;j<=n;j++){const k=j/n,o=sin(k*PI)*(H*.018+sin(t*26+i)*b*1.8);q(g,i%3?"#e8f4c8":"#b4d084",x0+(x1-x0)*k,y0+(y1-y0)*k+o);if(j%17===i&&sin(t*3+j)>.2)q(g,"#ffffff",x0+(x1-x0)*k,y0+(y1-y0)*k+o,2,2);}});
      // crisálida: gomos sobrepostos, seda enrolada e o vulto lá dentro
      const larg=k=>B*(k<.16?.34+k*2.7:k<.52?.77+sin((k-.16)/.36*PI/2)*.23:cos((k-.52)/.48*PI/2)**.72);
      for(let j=-A-1;j<=A+1;j++){const k=(j+A)/(A*2),w=larg(max(0,min(1,k)))+1.6;q(g,"#142410",x-w,y+j,w*2+1,1);}
      const LUZ=["#e4ff94","#bcec58","#8cc83c","#5c942c","#38641c"],N=7.5;
      for(let j=-floor(A);j<=A;j++){const k=(j+A)/(A*2),w=larg(k),R0=round(w);for(let X=-R0;X<=R0;X++){const u=X/(w||1),v=k*N+(1-u*u)*.62,f=v%1,sg=floor(v);
        // sombra em cinco tons pontilhados, mais clara do lado esquerdo
        let c=(u+.62)*2.35+(((X+j)&1)?.34:0)+(f>.7?.7:0);c=max(0,min(4,floor(abs(u+.42)<.1&&f<.6?0:c)));let cor=LUZ[c];
        if(f>.87)cor="#24441a";else if(f<.12)cor=u<.35?"#f4ffc4":"#a0d84c";
        else{const m=((k-.52)/.3)**2+(u/.5)**2;if(m<1){const d=((k-.52)/.24)**2+((u-.06*sin(t*2+k*6))/.27)**2;cor=d<1?(b>.35?"#4c7420":"#2c4c18"):b>.55?"#fffff0":b>.2?"#f4ffac":m<.62?"#d8f078":"#a8dc50";}}
        // fita de seda na diagonal
        const z=(k*5.2+u*.42+.2)%1;if(z<.085&&(k<.4||k>.68))cor=u<.4?"#ffffff":"#c8d8a4";
        g.fillStyle=cor;g.fillRect(round(x)+X,round(y)+j,1,1);}}
      // espinhos dos ombros e ponta presa no alto
      for(const d of [-1,1])for(const [k,l] of [[.2,5],[.36,7],[.6,4]]){const w=larg(k),Y=y-A+k*A*2,L=l*H/110;for(let j=0;j<L;j++)q(g,j>L*.5?"#d4f474":"#5c8c2c",x+d*(w+j)-(d<0?0:0),Y-j*.7-(L-j)*.25,1.4,(L-j)*.5+1);}
      q(g,"#e8f4c8",x-2,0,5,y-A+3);q(g,"#b4d084",x+1,0,2,y-A+3);
      // fendas que abrem na batida forte
      const ab=max(0,1-abs(c-.28)/.16);if(ab>.1)for(const d of [-1,1])for(let j=-A*.34;j<A*.3;j++){const w=ab*2.6*(1-abs(j)/(A*.36));if(w>.4)q(g,"#fffff0",x+d*B*.52+sin(j*.6)*1.4-w/2,y+j,w,1);}
      // onda de luz
      if(c>.2){const u=(c-.2)/.8;al(g,(1-u)*.8);aro(g,"#e8ffa4",x,y,B+u*W*.36,A*.8+u*H*.3,1.6);al(g,1);}
      // o enxame: cada batida solta uma leva, que se espalha em espiral e some na mata
      for(let l=0;l<3;l++){const v=(floor(t/P)-l),T=t-v*P-P*.26;if(T<0)continue;const k=T/(P*2.6);if(k>1)continue;const r=rnd(v*71+3);for(let i=0;i<64;i++){const at=r()*.12,K=max(0,k-at)/(1-at),a=r()*T2,vel=.35+r()*.75,s=r()<.5?-1:1;if(!K)continue;const D1=1-(1-K)**2,an=a+s*K*(2.2+r()*2),X=x+cos(an)*(B*.5+D1*vel*W*.52)+sin(t*9+i)*1.6,Y=y+sin(an)*(A*.4+D1*vel*H*.36)-K*H*.05+cos(t*11+i*2)*1.4;al(g,min(1,(1-K)*3));const up=floor(t*18+i)%2,G=i%3?1:1.6,cl=i%5===0?"#f8ffb4":i%5===1?"#b4f05c":"#102010",as=i%5>1?"#e8f8c0":"#ffffff";q(g,cl,X,Y,2*G,2);q(g,cl,X+(s>0?2*G:-1),Y+.5,1,1);if(up){q(g,as,X-G,Y-2*G,G,2*G);q(g,as,X+2*G,Y-2*G,G,2*G);}else{q(g,as,X-2*G,Y,2*G,1);q(g,as,X+2*G,Y,2*G,1);}}}al(g,1);},
    frente(g,W,H,t){const web=(cx,cy,R,a0)=>{const N=5;for(let i=0;i<=N;i++){const a=a0+PI/2*i/N;fio(g,"#ffffff",cx,cy,cx+cos(a)*R,cy+sin(a)*R);}for(let k=1;k<=5;k++){const d=R*k/5.5+sin(t*1.5+k)*.8;for(let i=0;i<N;i++){const a=a0+PI/2*i/N,b=a0+PI/2*(i+1)/N,m=(a+b)/2;fio(g,"#dcecb4",cx+cos(a)*d,cy+sin(a)*d,cx+cos(m)*d*.86,cy+sin(m)*d*.86);fio(g,"#dcecb4",cx+cos(m)*d*.86,cy+sin(m)*d*.86,cx+cos(b)*d,cy+sin(b)*d);}}};al(g,.8);web(0,0,H*.4,0);web(W-1,0,H*.4,PI/2);web(0,H-1,H*.26,-PI/2);web(W-1,H-1,H*.26,PI);al(g,1);
      const y=H*(.12+.06*sin(t*.8)),x=W*.12;fio(g,"#ffffff",x,0,x,y);oval(g,"#142410",x,y+3,3,3.4);q(g,"#e4ff84",x-1,y+4);q(g,"#e4ff84",x+1,y+4);for(const d of [-1,1])for(let j=0;j<3;j++)fio(g,"#142410",x,y+2+j,x+d*6,y+j*3-1+sin(t*6+j));}},

  electric:{plat:["#ffe45c","#5c5c84","#2c2c4c"],ini:"#fff27a",
    fixo(g,W,H,r){const h=H*.52;ceu(g,W,0,h+2,["#100e2c","#1c1a44","#2c2a64","#44408c","#6c5cac"]);relevo(g,W,h+3,x=>h-H*.03-((floor(x/9)*37)%5)*H*.022,"#14122c","#3c3870");
      for(const [x,s] of [[.12,1],[.36,.72],[.64,.72],[.88,1]]){const X=W*x,B=h+5,L=H*.42*s;for(let j=0;j<L;j++){const w=(1-j/L)*H*.06*s+2;q(g,"#1c1a34",X-w,B-j,2,1);q(g,"#5c5890",X-w,B-j);q(g,"#1c1a34",X+w-1,B-j,2,1);if(j%8===0)fio(g,"#34305c",X-w,B-j,X+w,B-j-6);}q(g,"#8480bc",X-H*.05*s,B-L+4,H*.1*s,2);oval(g,"#ffd23c",X,B-L-3,4*s+1,4*s+1);oval(g,"#fff8c4",X-1,B-L-4,2*s,2*s);}
      chao(g,W,H,h,["#3c3868","#302c58","#242048","#181434"],r);
      for(let i=0;i<7;i++){const y=h+(H-h)*(.12+i*.13);q(g,"#5c5490",0,y,W,1);}for(let i=-6;i<=6;i++)fio(g,"#4c4480",W*.5+i*W*.045,h+2,W*.5+i*W*.16,H);},
    vivo(g,W,H,t){const h=H*.52,sl=floor(t*7);
      for(let k=0;k<3;k++)for(let i=-1;i<11;i++){const L=W*.13,x=((i*L*.9+t*(9+k*6)*(k%2?-1:1)+k*50)%(W+L*2)+W+L*2)%(W+L*2)-L;nuvem(g,x,H*(.005+k*.035),L,["#3c3868","#4c4880","#5c5898"][k],["#1c1a3c","#2c2850","#383468"][k]);}
      // arcos entre as torres
      const P=[[.12,1],[.36,.72],[.64,.72],[.88,1]].map(([x,s])=>[W*x,h+2-H*.42*s]);for(let i=0;i<3;i++)if((sl+i)%4<3)raio(g,...P[i],...P[i+1],sl*7+i,["#7c6cff","#fff8c4"],7);
      // raio que cai do céu
      const c=t%1.6;if(c<.28){const n=floor(t/1.6),r=rnd(n*91+7),x=W*(.1+.8*r());raio(g,x,0,x+(r()-.5)*40,h+(H-h)*(.15+r()*.4),n*13+floor(c*20),["#ffd23c","#ffffff"],9);al(g,(.28-c)*1.4);q(g,"#fffbe0",0,0,W,H);al(g,1);}
      // pulsos correndo pela grade
      for(let i=0;i<7;i++){const y=h+(H-h)*(.12+i*.13),x=((t*(60+i*22)+i*53)%(W+40))-20;for(let j=0;j<18;j++){al(g,1-j/18);q(g,j<4?"#ffffff":"#ffe45c",(i%2?x-j:W-x+j),y);}}for(let i=-6;i<=6;i++){const k=(t*.9+abs(i)*.17)%1,X=W*.5+i*W*(.045+.115*k),y=h+2+(H-h)*k;al(g,1);oval(g,"#ffe45c",X,y,1+k*2,.6+k);}al(g,1);},
    frente(g,W,H,t){const sl=floor(t*11);for(const [x0,x1,k] of [[0,W*.3,0],[W*.7,W,1],[W*.35,W*.62,2]])if((sl+k*3)%5<2)raio(g,x0,H-3,x1,H-4,sl*3+k,["#ffb81c","#ffffff"],3);for(const s of [0,1])if((sl+s*2)%6<2)raio(g,s?W-3:3,H*.2,s?W-5:5,H*.85,sl+s*9,["#7c6cff","#fff8c4"],4);}},

  grass:{plat:["#8cd45c","#5c7c34","#34401c"],ini:"#c8ffa0",
    fixo(g,W,H,r){const h=H*.54;ceu(g,W,0,h+2,["#0c3424","#14482c","#1c6438","#2c8444","#4ca850"]);
      for(let k=0;k<3;k++)for(let i=0;i<7-k;i++){const x=W*((i+.3+r()*.5)/(7-k)),w=W*(.012+k*.012),C=[["#1c5c38","#28744a"],["#144a2c","#206040"],["#0c3420","#184a30"]][k];q(g,C[0],x-w,0,w*2,h+3);q(g,C[1],x-w,0,w*.6,h+3);for(let j=0;j<4;j++){const y=H*(.03+r()*.2);oval(g,C[0],x+(r()-.5)*W*.12,y,W*.07,H*.06);oval(g,C[1],x+(r()-.5)*W*.12-2,y-2,W*.045,H*.03);}q(g,C[0],x-w*1.8,h-1,w*3.6,4);}
      chao(g,W,H,h,["#3c8c3c","#2c7434","#205c2c","#184824"],r);for(let i=0;i<60;i++){const k=r(),x=r()*W,y=h+3+k*(H-h-4);q(g,"#74c454",x,y-2-k*2,1,2+k*2);q(g,"#58a848",x+1,y-1-k,1,1+k);}},
    vivo(g,W,H,t){const h=H*.54;for(let i=0;i<5;i++){al(g,.13+.06*sin(t*.8+i));const x=W*(.05+i*.21)+sin(t*.3+i)*5;for(let y=0;y<h+6;y++)q(g,"#e4ffa4",x+y*.45,y,W*.045,1);}al(g,1);
      // flor gigante que respira e solta pólen
      {const x=W*.5,y=H*.33,s=H*(.17+.018*sin(t*1.8));for(let j=0;j<H*.26;j++)q(g,j%3?"#1c6430":"#3c9c44",x+sin(j*.1+t)*2-2,y+j,5,1);for(let i=0;i<8;i++){const a=i/8*T2+sin(t*.7)*.12;oval(g,"#a82c64",x+cos(a)*s*.72,y+sin(a)*s*.6+1,s*.42,s*.36);}for(let i=0;i<8;i++){const a=i/8*T2+sin(t*.7)*.12;oval(g,"#f05c94",x+cos(a)*s*.7,y+sin(a)*s*.57,s*.36,s*.3);oval(g,"#ff9cc0",x+cos(a)*s*.62,y+sin(a)*s*.5-1,s*.18,s*.14);}oval(g,"#94601c",x,y+1,s*.42,s*.38);oval(g,"#ffd44c",x,y,s*.38,s*.33);for(let i=0;i<9;i++)q(g,"#c0841c",x+cos(i*2.4)*s*.26,y+sin(i*2.4)*s*.22);
        for(let i=0;i<16;i++){const k=(t*.25+i/16)%1,a=i*2.4;al(g,1-k);q(g,"#fff4a4",x+cos(a)*(s*.4+k*W*.3),y+sin(a)*(s*.3+k*H*.2)-k*8,2,2);}al(g,1);}
      // cipós
      for(let i=0;i<9;i++){const x0=(i+.5)*W/9,L=H*(.16+((i*37)%24)/100);for(let y=0;y<L;y++){const x=x0+sin(y*.1+t*1.2+i)*y*.12;q(g,"#1c5c2c",x,y,2,1);if(y%6===3)q(g,y%12===3?"#8ce06c":"#4cac4c",x+(y%12===3?2:-3),y,3,2);}if(i%2)oval(g,"#ff9cc0",x0+sin(L*.1+t*1.2+i)*L*.12,L,2.4,2);}},
    frente(g,W,H,t,s,G){// jaula de raízes em volta do inimigo
      const p=G[s==="me"?"foe":"me"].plat,cx=p.x+p.w/2,cy=p.y+p.h*.5,rx=p.w*.46,ry=max(5,p.h*.34);for(let i=0;i<11;i++){const a=PI*(.02+.96*i/10),x=cx+cos(a)*rx,y=cy+sin(a)*ry,L=H*.07+((i*5)%5)*1.4+sin(t*2+i)*1.5;for(let j=0;j<L;j++){const X=x+sin(j*.4+i)*1.4+(cx-x)*j*.007;q(g,j>L-3?"#a07844":"#5c4020",X,y-j,2,1);}q(g,"#84d85c",x+1,y-L,3,2);}
      for(let x=0;x<W;x++){const e=1-min(x,W-1-x)/(W*.5),L=H*.035+H*.09*e**4+H*.022*sin(x*.7)+H*.018*sin(x*1.9+1),d=sin(t*1.8+x*.05)*2;for(let j=0;j<L;j++)q(g,j>L-2?"#a8ec78":j>L*.5?"#4cac4c":"#1c6430",x+(j/L)**2*d,H-1-j);}
      for(let i=0;i<7;i++){const x=W*((i*.157+.03)%1),y=H*.94-i%3*2+sin(t*1.8+i)*.8;oval(g,i%2?"#ff9cc0":"#fff4a4",x,y,2,1.6);q(g,i%2?"#fff4a4":"#f0a030",x,y);}}},

  ice:{plat:["#f4fcff","#94ccec","#4c84b8"],ini:"#ffffff",
    fixo(g,W,H,r){const h=H*.54;ceu(g,W,0,h+2,["#0c1c44","#14306c","#245094","#4480bc","#84b8e0"]);estrelas(g,W,h*.6,46,r,["#fff","#a4d8ff"]);
      const pico=(x,w,y,C)=>{for(let j=y;j<h+3;j++){const k=(j-y)*w/(h-y),d=((floor(j)*13)%5)-2;q(g,C[0],x-k,j,k*2+1,1);q(g,C[1],x-k,j,k*.8+d*.4,1);if(j-y<(h-y)*.35+d)q(g,"#f4fcff",x-k,j,k*1.4,1);}};
      [[.12,.16,.16],[.88,.18,.12],[.34,.12,.3],[.68,.13,.26]].forEach(([x,w,y],i)=>pico(W*x,W*w,H*y,i<2?["#3c6ca4","#6ca4d0"]:["#5084b8","#84b8dc"]));
      // palácio
      const T=(x,w,y)=>{q(g,"#a4dcf8",x-w,y,w*2,h-y+3);q(g,"#e4f8ff",x-w,y,w*.6,h-y+3);q(g,"#5c9ccc",x+w*.5,y,w*.5,h-y+3);for(let j=0;j<w*3.4;j++)q(g,j%2?"#c8f0ff":"#84c8f0",x-w*(1-j/(w*3.4)),y-j,w*2*(1-j/(w*3.4)),1);q(g,"#1c4c84",x-1,y+5,2,5);};T(W*.44,W*.016,H*.32);T(W*.56,W*.016,H*.32);T(W*.5,W*.03,H*.26);q(g,"#84c8f0",W*.44,H*.44,W*.12,h-H*.44+3);q(g,"#1c4c84",W*.49,H*.47,W*.02,h-H*.47+3);
      chao(g,W,H,h,["#a4d4f0","#84bce4","#649cd0","#4c84bc"],r,.7);for(let i=0;i<10;i++){let x=r()*W,y=h+6+r()*(H-h-8);for(let j=0;j<16;j++){q(g,"#e4f8ff",x,y);x+=2;y+=(r()-.5)*2.4;}}},
    vivo(g,W,H,t){for(let j=0;j<3;j++)for(let x=0;x<W;x++){const y=H*(.03+j*.05)+sin(x*.03+t*.8+j*1.9)*H*.05+sin(x*.011-t*.5+j)*H*.04,L=H*(.14+.07*sin(x*.05+t+j*2));for(let i=0;i<L;i+=2){al(g,.42*(1-i/L));q(g,["#7cffd8","#7cc8ff","#cc9cff"][j],x,y+i,1,2);}}al(g,1);
      // cristais que crescem e quebram
      for(let i=0;i<7;i++){const k=(t*.16+i*.143)%1,a=k<.8?min(1,k*2.4):0,x=W*[.04,.18,.3,.42,.6,.84,.97][i],b=H*(.6+i%2*.05),L=H*[.3,.17,.12,.1,.12,.16,.32][i]*a;if(a)for(const [d,s] of [[0,1],[-4,.6],[5,.7]])for(let y=0;y<L*s;y++){const w=(y>L*s*.7?(L*s-y)/(L*s*.3):1)*3.2*s;q(g,"#5ca4dc",x+d+y*d*.05-w,b-y,w*2+1,1);q(g,"#e4f8ff",x+d+y*d*.05-w,b-y,w,1);}else for(let j=0;j<8;j++)q(g,"#ffffff",x+cos(j*.8)*(k-.8)*60,b-10+sin(j*.8)*(k-.8)*34+(k-.8)**2*260,2,1);}
      for(let i=0;i<9;i++)if(sin(t*3+i*2.3)>.7){const x=(i*53+17)%W,y=H*.6+((i*29)%35)/100*H;q(g,"#fff",x-2,y,5,1);q(g,"#fff",x,y-2,1,5);}},
    frente(g,W,H,t){const pt=(x,L,d,w)=>{for(let j=0;j<L;j++){const k=1-j/L,l=max(.6,w*min(1,k*1.8)),X=x+d*j;q(g,"#4c94cc",X-l,H-1-j,l*2+1,1);q(g,"#c8f0ff",X-l,H-1-j,l+.5,1);q(g,"#fff",X-l,H-1-j);}};for(let i=0;i<5;i++){pt(i*6-1,H*(.36-i*.065),.14+i*.05,3.6);pt(W-i*6,H*(.36-i*.065),-.14-i*.05,3.6);}
      for(let i=0;i<W/8;i++){const L=H*.02+((i*37)%11)*H*.007;for(let j=0;j<L;j++)q(g,j%3?"#c8f0ff":"#fff",i*8+((i*13)%5)+(j>L*.5?1:0),j,j>L*.6?1:3,1);}for(let x=0;x<W;x++){const h=2+1.6*sin(x*.9)+1.6*sin(x*.3);q(g,"#c8ecff",x,H-h,1,h);q(g,"#fff",x,H-h);}}},

  dark:{plat:["#7c4ca4","#2c1844","#0c0618"],ini:"#ffd08a",
    fixo(g,W,H,r){const h=H*.54;ceu(g,W,0,h+2,["#06030e","#100820","#200c34","#3c1444","#641c48"]);estrelas(g,W,h*.8,50,r,["#fff","#b48cdc","#ff9c7c"]);relevo(g,W,h+3,serra(h*.9,h*.24,W*.17,5),"#140a24","#3c1c4c");
      for(const [x,w,y] of [[.08,.02,.24],[.14,.012,.36],[.3,.014,.4],[.7,.016,.36],[.86,.012,.34],[.93,.022,.2]]){const X=W*x,Wd=W*w;q(g,"#0a0414",X-Wd,H*y,Wd*2,h-H*y+3);for(let j=0;j<Wd*3;j++)q(g,"#0a0414",X-Wd*(1-j/(Wd*3)),H*y-j,Wd*2*(1-j/(Wd*3)),1);q(g,"#4c2464",X-Wd,H*y,1,h-H*y);q(g,"#ff7c4c",X,H*y+5,2,3);}chao(g,W,H,h,["#2c1440","#200e32","#160a24","#0c0616"],r);},
    vivo(g,W,H,t){const x=W*.5,y=H*.23,R=H*.135,h=H*.54;for(let i=0;i<56;i++){const a=i/56*T2+t*.05,l=R*(1.4+.5*sin(i*2.4+t*2)+.3*sin(i*5.1-t*3));fio(g,i%3?"#c44c34":"#ffb46c",x+cos(a)*R,y+sin(a)*R,x+cos(a)*l,y+sin(a)*l);}oval(g,"#ff7c4c",x,y,R*1.2,R*1.2);oval(g,"#ffd890",x,y,R*1.1,R*1.1);oval(g,"#fffbe8",x,y,R*1.04,R*1.04);oval(g,"#050208",x+.6,y,R,R);const k=.5+.5*sin(t*1.7);al(g,k);q(g,"#fff",x-R*.72-6,y-R*.72,13,1);q(g,"#fff",x-R*.72,y-R*.72-6,1,13);oval(g,"#fff",x-R*.72,y-R*.72,2,2);al(g,1);
      // reflexo no chão e ondas de sombra
      for(let j=0;j<H-h;j+=2){const w=W*.05+j*.7+sin(j*.5+t*3)*4;al(g,.5*(1-j/(H-h)));q(g,"#ffb46c",x-w/2+sin(j*.3+t*2)*3,h+4+j,w,1);}al(g,1);for(let i=0;i<4;i++){const u=(t*.3+i/4)%1;al(g,1-u);aro(g,"#a45cdc",x,h+(H-h)*.45,u*W*.55,u*(H-h)*.5,1.5);}al(g,1);
      // corvos de sombra
      for(let i=0;i<7;i++){const u=t*.22+i*.31,X=W*(.5+.6*cos(u*1.1+i)),Y=H*(.2+.1*sin(u*2+i)),f=floor(t*7+i)%2;q(g,"#050208",X,Y,3,2);q(g,"#050208",X-3,Y-(f?2:-1),3,1);q(g,"#050208",X+3,Y-(f?2:-1),3,1);}},
    frente(g,W,H,t){for(let x=0;x<W;x++){const e=1-min(x,W-1-x)/(W*.5),L=H*.03+H*.3*e**4+H*.02*sin(x*.16+t*1.6)+H*.02*sin(x*.37-t*2.2);q(g,"#06030e",x,H-L,1,L);q(g,"#5c2c8c",x,H-L);}
      // mãos de sombra
      for(const [x,s,o] of [[.07,1,0],[.2,.6,2],[.8,.6,3],[.93,1,1]]){const L=H*.24*s*(.65+.35*sin(t*1.2+o)),X=W*x,d=x<.5?1:-1;for(let j=0;j<L;j++)q(g,"#06030e",X+sin(j*.12+t+o)*2-3*s,H-j,6*s,1);const hx=X+sin(L*.12+t+o)*2,hy=H-L;oval(g,"#06030e",hx,hy,5*s,4*s);for(let f=-2;f<=2;f++)fio(g,"#06030e",hx,hy,hx+f*3.4*s+d*2,hy-8*s-(2-abs(f))*2*s+sin(t*3+f)*1.4,2);}
      for(let i=0;i<6;i++)if(sin(t*1.3+i*1.7)>-.4){const x=W*[.03,.11,.16,.86,.91,.97][i],y=H*[.82,.92,.86,.9,.8,.88][i];q(g,"#ff4c74",x-3,y,3,1);q(g,"#ff4c74",x-2,y+1,2,1);q(g,"#ff4c74",x+2,y,3,1);q(g,"#ff4c74",x+2,y+1,2,1);}}},

  psychic:{plat:["#ff9ce0","#8c3c9c","#44186c"],ini:"#ffe0fa",
    fixo(g,W,H,r){ceu(g,W,0,H,["#1c0a3c","#341460","#5c2088","#8c30a4","#c04cb4","#e478c4"]);estrelas(g,W,H*.5,70,r,["#fff","#ff9ce0","#b48cff"]);},
    vivo(g,W,H,t){const x=W*.5,y=H*.27,h=H*.52;
      // túnel de anéis torcidos
      for(let i=0;i<11;i++){const k=((t*.12+i/11)%1),R=k*k*W*.62+4;al(g,min(1,k*3)*(1-k*.5));for(let j=0;j<4;j++){const a=j*PI/2+k*3+t*.25,b=a+PI/2;fio(g,i%2?"#ff7cd0":"#a47cff",x+cos(a)*R,y+sin(a)*R*.6,x+cos(b)*R,y+sin(b)*R*.6);}}al(g,1);
      // chão de xadrez que ondula
      for(let yy=round(h);yy<H;yy++){const k=(yy-h)/(H-h),z=1/(k+.12),s=W*.035/z*8,o=sin(z*1.4+t*1.6)*6*k,rw=floor(z*2.2+t*1.4);for(let i=-9;i<=9;i++)if((i+rw)&1)q(g,k<.3?"#8c3cac":"#a448bc",x+i*s+o*3,yy,s,1);else q(g,k<.3?"#34145c":"#44186c",x+i*s+o*3,yy,s,1);}
      // o olho da mente
      {const b=(t%4.2)<.16?.1:1,w=H*.33,l=w*.5*b;oval(g,"#ff7cd0",x,y,w*1.06,l*1.1+1);for(let X=-w;X<=w;X++){const L=l*cos(X/w*PI/2)**.8;q(g,"#fff0fa",x+X,y-L,1,L*2+1);q(g,"#5c1c7c",x+X,y-L,1,2);q(g,"#b43c9c",x+X,y+L);}if(b===1){const d=sin(t*.9)*w*.3;oval(g,"#7c1c94",x+d,y,l*.84,l*.84);oval(g,"#f04cb8",x+d,y,l*.7,l*.7);oval(g,"#ffa4e4",x+d,y+l*.2,l*.42,l*.32);oval(g,"#1c0a3c",x+d,y,l*(.3+.06*sin(t*3)),l*.42);oval(g,"#fff",x+d-l*.28,y-l*.3,l*.15,l*.15);for(let i=0;i<9;i++){const X=-w*.8+i*w*.2,L=l*cos(X/w*PI/2)**.8;fio(g,"#ff9ce0",x+X,y-L-1,x+X*1.12,y-L-6-sin(t*2+i)*1.4);}}}
      // sólidos flutuando
      for(let i=0;i<8;i++){const X=W*((i*.137+.05)%1),Y=H*(.12+((i*41)%40)/100)+sin(t*1.3+i)*4,s=4+i%3*2,f=abs(cos(t*1.1+i))*.8+.2;for(let j=-s;j<=s;j++){const l=(s-abs(j))*f;q(g,"#c078ff",X-l,Y+j,l*2+1,1);q(g,"#ffd0f8",X-l,Y+j,l+.5,1);}}},
    frente(g,W,H,t){for(let i=0;i<5;i++){const u=(t*.35+i*.2)%1;al(g,(1-u)*.8);aro(g,"#ffb4ec",i%2?W*.06:W*.94,H*.86,u*W*.14,u*H*.2,1.2);}al(g,1);for(let x=0;x<W;x++){const L=H*.022+H*.02*sin(x*.12+t*2)+H*.018*sin(x*.05-t*1.4);q(g,"#5c2088",x,H-L-1,1,L+2);q(g,"#ff9ce0",x,H-L-1);q(g,"#5c2088",x,0,1,L);q(g,"#ff9ce0",x,L);}}},

  normal:{plat:["#ffffff","#c4c0b8","#848078"],ini:"#ffffff",
    fixo(g,W,H,r){const h=H*.52;ceu(g,W,0,h+2,["#a4a8b0","#b8bcc0","#ccced0","#dedede","#eeece8"]);oval(g,"#f8f6f0",W*.5,H*.25,H*.2,H*.2);oval(g,"#ffffff",W*.5,H*.25,H*.17,H*.17);relevo(g,W,h+3,x=>h-H*.05,"#b4b4b4","#fff");relevo(g,W,h+3,x=>h-H*.015,"#a09e9a","#dcdad4");
      chao(g,W,H,h,["#dcd8d0","#ccc8c0","#bcb8b0","#a8a49c"],r,.25);for(let i=-7;i<=7;i++)fio(g,"#98948c",W*.5+i*W*.05,h+1,W*.5+i*W*.17,H);for(let i=0;i<6;i++)q(g,"#98948c",0,h+(H-h)*(i/6)**1.6+2,W,1);},
    vivo(g,W,H,t){const h=H*.52,x=W*.5,y=H*.25;
      // pilares que sobem e descem até ficarem todos da mesma altura
      const c=t%6,u=c<3.4?1-c/3.4:c<5?0:(c-5),n=16;for(let i=0;i<n;i++){const X=W*(i+.5)/n,L=H*(.2+u*(.15*sin(i*2.1+t*3)+.05*sin(i*5+t*2))),w=W/n*.33;q(g,"#fff",X-w,h-L,w*2,L+1);q(g,"#d8d4cc",X,h-L,w*.6,L+1);q(g,"#a8a49c",X+w*.6,h-L,w*.4,L+1);q(g,"#f8f4ec",X-w-1,h-L-3,w*2+2,3);q(g,"#8c887f",X-w-1,h-L,w*2+2,1);}
      if(!u){al(g,.9);q(g,"#fff",0,h-H*.2-5,W,1);al(g,1);}
      // balança no centro
      const b=u*.32*sin(t*3);q(g,"#6c6860",x-1,y-H*.13,3,H*.25);oval(g,"#4c4840",x,y+H*.12,H*.07,2);oval(g,"#d8b45c",x,y-H*.14,3,3);const L=H*.17;for(const s of [-1,1]){const X=x+cos(b)*L*s,Y=y-H*.11+sin(b)*L*s;fio(g,"#4c4840",x,y-H*.11,X,Y,1);fio(g,"#4c4840",x,y-H*.1,X,Y+1,1);fio(g,"#8c887f",X,Y,X-H*.05,Y+H*.09);fio(g,"#8c887f",X,Y,X+H*.05,Y+H*.09);for(let j=0;j<4;j++)q(g,j?"#a88434":"#f4d484",X-H*.06+j,Y+H*.09+j,H*.12-j*2,1);}
      for(let i=0;i<4;i++){const k=(t*.35+i/4)%1;al(g,(1-k)*.9);aro(g,"#ffffff",x,h+(H-h)*.45,k*W*.6,k*(H-h)*.55,1);}al(g,1);},
    frente(g,W,H,t){for(let i=0;i<16;i++){const k=(t*.13+i*.0625)%1,x=((i*61)%100)/100*W+sin(t+i)*4,y=H*(1.02-k*1.1),s=2+i%3,f=abs(cos(t*1.6+i));al(g,sin(k*PI));q(g,"#fff",x-s*f,y,s*2*f+1,s*1.4);q(g,"#b4b0a8",x-s*f,y+s*1.4,s*2*f+1,1);}al(g,1);}},

  fighting:{plat:["#f4e4cc","#b43c34","#54181c"],ini:"#ffe070",
    fixo(g,W,H,r){const h=H*.5;ceu(g,W,0,h+2,["#0e0a14","#1a1220","#2a1a2c","#3e2434"]);
      for(let i=0;i<9;i++){const x=W*(i+.5)/9;q(g,"#2c2030",x-W*.05,H*.07,W*.1,3);for(let j=0;j<3;j++){oval(g,"#54485c",x-W*.03+j*W*.03,H*.09,3,2.4);oval(g,"#fff4c4",x-W*.03+j*W*.03,H*.095,2,1.4);}}
      for(let i=0;i<6;i++){const x=W*(.09+i*.164),c=i%2?"#b4342c":"#2c4c9c";q(g,"#7c6430",x-W*.045,H*.17,W*.09,2);for(let j=0;j<H*.2;j++)q(g,c,x-W*.04,H*.18+j,W*.08-(j>H*.16?abs(0):0),1);q(g,"#f4d060",x-W*.04,H*.35,W*.08,1);oval(g,"#f4e4cc",x,H*.265,H*.04,H*.04);oval(g,c,x,H*.265,H*.022,H*.022);}
      q(g,"#1a0e14",0,h-H*.03,W,H*.05);chao(g,W,H,h,["#ecdcc0","#dcc8a8","#ccb490","#b89c78"],r,.25);q(g,"#b43c34",0,h,W,3);q(g,"#f46c54",0,h,W,1);
      const cx=W*.5,cy=h+(H-h)*.5;oval(g,"#b43c34",cx,cy,W*.19,(H-h)*.34);oval(g,"#e4d0b0",cx,cy,W*.175,(H-h)*.3);oval(g,"#b43c34",cx,cy,W*.05,(H-h)*.09);},
    vivo(g,W,H,t){const h=H*.5;
      for(let i=0;i<4;i++){const x0=W*[.12,.38,.62,.88][i],a=PI/2+sin(t*.9+i*1.7)*.5,L=H*1.1;al(g,.2);for(let j=0;j<L;j+=1){const w=2+j*.17,X=x0+cos(a)*j,Y=H*.09+sin(a)*j;if(Y>H*.94)break;q(g,i%2?"#ffe8a4":"#fff8e4",X-w,Y,w*2,1);}const X=x0+cos(a)/sin(a)*(h+(H-h)*.45-H*.09);al(g,.45);oval(g,"#fffbe0",X,h+(H-h)*.45,W*.075,4);}al(g,1);
      // cordas que balançam, com os postes
      for(let k=0;k<3;k++)for(let x=0;x<W;x++){const y=h-H*(.05+k*.075)+sin(x*.05+t*5+k)*1.1*sin(x/W*PI)+sin(x/W*PI)*2;q(g,["#f4f0e8","#e4483c","#3c64c4"][k],x,y,1,2);q(g,["#a8a094","#8c1c20","#1c3478"][k],x,y+2);}
      for(const x of [.03,.97]){q(g,"#1c1420",W*x-4,h-H*.26,9,H*.3);q(g,x<.5?"#e4483c":"#3c64c4",W*x-3,h-H*.25,7,H*.28);q(g,"#ffffff66",W*x-3,h-H*.25,2,H*.28);oval(g,"#f4d060",W*x,h-H*.27,4,3);}
      // impactos no ar
      for(let i=0;i<3;i++){const n=floor(t*1.1+i*.33),k=(t*1.1+i*.33)%1,r=rnd(n*17+i*5),x=W*(.3+.4*r()),y=H*(.12+.3*r()),s=(.2+k)*H*.12;if(k<.45){for(let j=0;j<10;j++){const a=j/10*T2+r();fio(g,j%2?"#ffb030":"#fff4c4",x+cos(a)*s*.45,y+sin(a)*s*.45,x+cos(a)*s*(j%2?.8:1.2),y+sin(a)*s*(j%2?.8:1.2),2);}oval(g,"#ffffff",x,y,s*.3*(1-k*2),s*.3*(1-k*2));}}},
    frente(g,W,H,t){for(let k=0;k<2;k++)for(let x=0;x<W;x++){const y=H*(.985-k*.065)+sin(x*.04+t*5+k*2)*1.2*sin(x/W*PI);q(g,k?"#f4f0e8":"#e4483c",x,y,1,2);q(g,k?"#a8a094":"#8c1c20",x,y+2);}
      for(let i=0;i<12;i++){const k=(t*.35+i/12)%1;al(g,(1-k)*.7);oval(g,"#f4e4cc",((i*37)%100)/100*W+k*12,H*(.95-k*.12),2+k*4,1+k*2);}al(g,1);}},

  ground:{plat:["#e4a45c","#8c5430","#4c2a1c"],ini:"#ffd08a",
    fixo(g,W,H,r){const h=H*.5;ceu(g,W,0,h+2,["#54303c","#844844","#b86c4c","#e0985c","#f8c880"]);oval(g,"#ffe8b0",W*.5,h*.86,H*.13,H*.13);
      const pen=(x0,x1,y)=>{for(let x=x0;x<x1;x++){const Y=y+((floor(x/5)*23)%4)*1.4;for(let j=Y;j<h+3;j++)q(g,["#a4643c","#8c5434","#b87848","#74442c"][floor((j+sin(x*.1)*2)/5)%4],x,j);q(g,"#f0b870",x,Y);}};pen(0,W*.2,H*.22);pen(W*.2,W*.29,H*.36);pen(W*.74,W*.82,H*.34);pen(W*.82,W,H*.18);
      chao(g,W,H,h,["#b87440","#a06034","#844c2c","#683c24"],r,.7);},
    vivo(g,W,H,t){const h=H*.5,p=.5+.5*sin(t*1.6);
      // fendas que abrem e brilham
      for(let i=0;i<7;i++){const r=rnd(i*31+5),x0=W*(.5+(i-3)*.05),d=(i-3)*W*.075+(r()-.5)*10,n=13;let x=x0,y=h+2;for(let j=1;j<=n;j++){const k=j/n,X=x0+d*k*1.8+(r()-.5)*9*k,Y=h+2+(H-h)*k,w=1+k*(3+p*3);for(let s=0;s<=6;s++){const u=s/6,a=x+(X-x)*u,b=y+(Y-y)*u;q(g,"#2c120c",a-w,b,w*2+1,(H-h)/n/6+1);}for(let s=0;s<=6;s++){const u=s/6,a=x+(X-x)*u,b=y+(Y-y)*u;q(g,"#ff8c34",a-w*.45*p,b,w*.9*p+1,(H-h)/n/6+1);if(p>.5)q(g,"#ffe08c",a,b,w*.3,1);}x=X;y=Y;}}
      // pedaços de terra arrancados do chão
      [[.38,.3,.11],[.62,.24,.13],[.5,.12,.08],[.23,.14,.09],[.79,.1,.09],[.5,.4,.06]].forEach(([x,y,w],i)=>{const X=W*x,Y=H*y+sin(t*.9+i*2)*4,L=W*w;bloco(g,X,Y,L,L*.8,["#c88850","#94582f","#54301e"]);q(g,"#f4bc78",X-L/2,Y-1,L,2);for(let j=0;j<4;j++)q(g,"#e0a05c",X-L*.3+j*L*.2,Y+L*.5+((t*30+j*9+i*5)%22),1,2);});
      if(t%3<.3)for(let i=0;i<30;i++)q(g,"#f4d09c",(i*37)%W,H*.5+((i*13)%9)-(t%3)*40,2,2);},
    frente(g,W,H,t){const e=t%3<.35?round(sin(t*70)):0;for(let i=0;i<11;i++){const x=W*(i/10),L=H*[.26,.16,.1,.06,.045,.04,.045,.06,.1,.16,.26][i]*(.9+.1*sin(t*2+i)),d=(i<5?.32:i>5?-.32:0);for(let j=0;j<L;j++){const w=(1-j/L)*W*.032+1;q(g,"#54301e",x+d*j-w+e,H-j,w*2,1);q(g,"#b87440",x+d*j-w+e,H-j,w*.8,1);}q(g,"#f0b870",x+d*L+e,H-L,1,2);}
      for(let i=0;i<9;i++){const k=(t*.4+i*.11)%1;al(g,(1-k)*.6);oval(g,"#e8c08c",((i*29)%100)/100*W,H*(.97-k*.2),3+k*9,1.6+k*3);}al(g,1);}},

  ghost:{plat:["#8c84bc","#443c6c","#1c1838"],ini:"#a4f0ff",
    fixo(g,W,H,r){const h=H*.52;ceu(g,W,0,h+2,["#0e0a24","#1a1240","#2a1c5c","#40307c","#5c4c9c"]);estrelas(g,W,h*.7,40,r,["#fff","#a4b4ff"]);const m=H*.17;oval(g,"#6c64ac",W*.5,H*.24,m+4,m+4);oval(g,"#e4e0ff",W*.5,H*.24,m,m);oval(g,"#c4bcf0",W*.5+m*.3,H*.24+m*.2,m*.24,m*.2);oval(g,"#c4bcf0",W*.5-m*.4,H*.24-m*.3,m*.16,m*.14);oval(g,"#c4bcf0",W*.5-m*.1,H*.24+m*.55,m*.2,m*.12);
      relevo(g,W,h+3,x=>h-H*.03-abs(sin(x*.021+1))*H*.08,"#1c1440","#3c3070");
      // igreja em ruínas
      const X=W*.2;q(g,"#120c2c",X-W*.05,H*.32,W*.1,h-H*.32+3);for(let j=0;j<H*.14;j++)q(g,"#120c2c",X-W*.055*(1-j/(H*.14)),H*.32-j,W*.11*(1-j/(H*.14)),1);q(g,"#120c2c",X-1,H*.12,2,H*.08);q(g,"#120c2c",X-4,H*.14,8,2);oval(g,"#8c7ce0",X,H*.38,3,4);
      chao(g,W,H,h,["#34285c","#2a204c","#20183c","#16102c"],r);
      for(let i=0;i<12;i++){const k=(i%4)/4,x=W*((i*.29+.04)%1),y=h+5+k*(H-h)*.45,w=3+k*4,L=8+k*9;q(g,"#120c28",x-w-1,y-L,w*2+3,L+1);oval(g,"#120c28",x,y-L,w+1,w+1);q(g,"#6c6494",x-w,y-L,w*2+1,L);oval(g,"#6c6494",x,y-L,w,w);q(g,"#9c94c4",x-w,y-L,1.4,L);q(g,"#443c6c",x-w*.4,y-L,w*.8,1);q(g,"#443c6c",x,y-L-2,1,5);}},
    vivo(g,W,H,t){const h=H*.52;
      // almas subindo dos túmulos, com rastro
      for(let i=0;i<9;i++){const k=(t*.13+i*.111)%1,x=W*((i*.29+.04)%1)+sin(t*1.2+i*2)*9*k,y=h+4-k*H*.56,s=2.6+i%3,a=sin(k*PI);for(let j=0;j<16;j++){al(g,a*(1-j/16)*.75);q(g,"#7cd4f4",x+sin(t*3-j*.5+i)*j*.25-s*(1-j/18),y+j,s*2*(1-j/18),1);}al(g,a);oval(g,"#c4f4ff",x,y,s,s);q(g,"#1c1440",x-s*.5,y-1,1,2);q(g,"#1c1440",x+s*.4,y-1,1,2);q(g,"#1c1440",x,y+1.6,1,1);}al(g,1);
      // o espectro atrás da lua
      {const x=W*.5+sin(t*.6)*5,y=H*.3+sin(t*1.1)*3,s=H*.13;al(g,.72+.1*sin(t*2));for(let j=0;j<s*2.6;j++){const k=j/(s*2.6),w=s*(k<.3?sqrt(max(0,1-(1-k/.3)**2)):1+.25*(k-.3))+sin(j*.35+t*4)*k*2.4;if(k>.86&&floor((j*0+x)/4)%2)continue;q(g,"#3c2c7c",x-w,y-s+j,w*2,1);q(g,"#5c4cac",x-w,y-s+j,w*.45,1);}al(g,1);oval(g,"#0e0a24",x,y-s*.25,s*.62,s*.42);const e=(t%3.4)<.14?.4:2.4;oval(g,"#a4f0ff",x-s*.27,y-s*.25,3,e);oval(g,"#a4f0ff",x+s*.27,y-s*.25,3,e);for(const d of [-1,1]){const X=x+d*s*1.35,Y=y+s*.65+sin(t*1.8+d)*3;oval(g,"#5c4cac",X,Y,4.5,3.6);for(let f=-1;f<=1;f++)fio(g,"#5c4cac",X,Y,X+f*3.4,Y+7,2);}}
      for(let i=0;i<6;i++)chama(g,W*[.07,.31,.44,.57,.7,.94][i],h+(H-h)*[.24,.1,.05,.06,.1,.22][i],H*(.085+.02*sin(t*5+i)),t+i,["#2c4cc4","#5cb4ff","#e4fcff"]);
      for(let k=0;k<4;k++)for(let i=-1;i<5;i++){const L=W*.32,x=((i*L+t*(7+k*4)*(k%2?1:-1)+k*39)%(W+L*2)+W+L*2)%(W+L*2)-L;al(g,.3);oval(g,"#8c84d0",x,H*(.53+k*.12)+sin(t+i)*2,L*.52,2.6+k);}al(g,1);},
    frente(g,W,H,t){for(let k=0;k<3;k++)for(let i=-1;i<5;i++){const L=W*.36,x=((i*L+t*(16+k*9)*(k%2?-1:1)+k*61)%(W+L*2)+W+L*2)%(W+L*2)-L;al(g,.42);oval(g,k%2?"#6c64ac":"#a49cdc",x,H*(.95+k*.03),L*.55,H*.028);}al(g,1);for(const [x,s] of [[.03,1],[.1,.6],[.9,.6],[.97,1]])chama(g,W*x,H-2,H*.17*s*(.85+.15*sin(t*6+x*9)),t+x*7,["#2c4cc4","#5cb4ff","#e4fcff"]);}},

  dragon:{plat:["#ffe08c","#b47c34","#5c3820"],ini:"#fff0b0",
    fixo(g,W,H,r){const h=H*.54;ceu(g,W,0,h+2,["#5c2c5c","#8c3c54","#c45c44","#ec8c3c","#fcbc54","#ffe48c"]);const x=W*.5,y=h*.8;for(let i=0;i<18;i++){const a=PI+i/17*PI;for(let j=H*.16;j<W*.7;j+=1){const w=j*.045;q(g,"#fff0a424",x+cos(a)*j-w/2,y+sin(a)*j*.7,w,1);}}oval(g,"#ffecac",x,y,H*.17,H*.17);oval(g,"#fffbe4",x,y,H*.14,H*.14);
      for(let i=0;i<7;i++)nuvem(g,r()*W,H*(.05+r()*.2),W*(.05+r()*.06),"#ffc478","#c46c4c");
      const agulha=(X,w,Y,c,l)=>{for(let j=Y;j<h+4;j++){const k=(j-Y)/(h-Y),L=w*(.25+.75*k)+((floor(j)*7)%3);q(g,c,X-L,j,L*2,1);q(g,l,X-L,j,L*.5,1);}oval(g,"#5c8c4c",X,Y,w*.55,2);};[[.08,.045,.14],[.2,.03,.34],[.33,.022,.42],[.68,.025,.4],[.81,.034,.3],[.93,.05,.1]].forEach(([X,w,Y])=>agulha(W*X,W*w,H*Y,"#6c3440","#a85c4c"));
      chao(g,W,H,h,["#d09448","#b87c3c","#9c6434","#7c4c2c"],r,.4);for(let i=0;i<5;i++){const Y=h+(H-h)*(i/5)**1.4+3;for(let X=(i&1)*9-9;X<W;X+=16+i*7){q(g,"#7c4c2c",X,Y,15+i*7,1);q(g,"#7c4c2c",X,Y,1,(H-h)*.12+i*2);}}},
    vivo(g,W,H,t){const h=H*.54;
      // dragão ancestral serpenteando pelo céu, na frente e atrás do sol
      const N=64,s=t*.42,P=k=>{const u=s-k*.019;return [W*(.5+.5*sin(u*1.3)),H*(.24+.13*sin(u*2.9+.6)+.04*sin(u*5.1))];};
      const M=N*2,larg=k=>H*.046*(k<.1?.8+k*2:1-(k-.1)*.95)+1;for(let i=M;i>=0;i--){const [x,y]=P(i/2),w=larg(i/M);oval(g,"#3c1424",x,y,w+1.4,w+1.4);}for(let i=M;i>=0;i--){const [x,y]=P(i/2),w=larg(i/M);oval(g,"#a43c40",x,y,w,w);}for(let i=M;i>=0;i--){const [x,y]=P(i/2),w=larg(i/M);q(g,"#d8705c",x-w*.4,y-w*.7,w*.8,1);q(g,i%5<2?"#c4843c":"#ffc860",x-w*.4,y+w*.3,w*.8,w*.6);if(i%7===3)q(g,"#7c2434",x,y-w*.4,1,w*.6);}
      for(let i=N;i>=0;i--){const [x,y]=P(i),k=i/N,w=larg(k);if(i%4===0&&i>4&&i<N-6)q(g,"#ffd860",x-1,y-w-3,2,4);if(i===16||i===38)for(const d of [-1,1]){const f=sin(t*5+i);fio(g,"#3c1424",x,y+w,x+d*5,y+w+6+f*2,2);q(g,"#ffd860",x+d*5-1,y+w+6+f*2,3,2);}}
      {const [x,y]=P(0),[x2]=P(2),d=x>=x2?1:-1,z=H*.05;oval(g,"#3c1424",x+d*z*.6,y,z*1.5,z*1.05);oval(g,"#b44c44",x+d*z*.6,y,z*1.35,z*.9);oval(g,"#d8705c",x+d*z*1.5,y+z*.15,z*.62,z*.5);q(g,"#3c1424",x+d*z*.9,y+z*.5,z*1.1,1);q(g,"#fff8c4",x+d*z*.8-1,y-z*.35,3,2);q(g,"#3c1424",x+d*z*.8,y-z*.35,1,2);for(const e of [0,1])fio(g,"#ffd860",x+d*z*.1,y-z*.7,x-d*z*(1.2+e*.5),y-z*(1.9-e*.5),2);for(let j=0;j<z*3;j++)q(g,"#ffd860",x+d*z*1.7-d*j*.6,y+z*.4+sin(j*.3+t*5)*3+j*.35);for(let j=0;j<7;j++)oval(g,"#ffd860",x-d*z*.5-d*j*1.4,y+sin(t*6+j)*2-z*.2,2.4-j*.2,2.4-j*.2);}
      for(let k=0;k<3;k++)for(let i=-1;i<6;i++){const L=W*.15,x=((i*L*1.7+t*(8+k*7)+k*43)%(W+L*2)+W+L*2)%(W+L*2)-L;nuvem(g,x,H*(.47+k*.035),L,["#f8b45c","#fcc870","#ffe09c"][k],["#c46c3c","#d88444","#ec9c50"][k]);}
      for(const x of [.03,.97]){q(g,"#5c3820",W*x-6,h-H*.2,13,H*.27);q(g,"#c08444",W*x-5,h-H*.2,11,H*.26);q(g,"#f0bc6c",W*x-5,h-H*.2,3,H*.26);q(g,"#ffe08c",W*x-8,h-H*.23,17,5);chama(g,W*x,h-H*.235,H*.13+sin(t*7)*2,t+x,["#d8481c","#ffa430","#fff4b4"]);}},
    frente(g,W,H,t){for(let i=-1;i<7;i++){const L=W*.24,x=((i*L*.9+t*22)%(W+L*2)+W+L*2)%(W+L*2)-L;al(g,.85);nuvem(g,x,H*1.01,L,"#ffe8a8","#f0a858");}al(g,1);for(let i=0;i<14;i++){const k=(t*.2+i/14)%1,x=((i*61)%100)/100*W+sin(t*1.5+i)*7,y=H*(1-k);al(g,sin(k*PI));q(g,i%3?"#ffd860":"#fff8d0",x-1,y,3,1);q(g,i%3?"#ffd860":"#fff8d0",x,y-1,1,3);}al(g,1);}},

  steel:{plat:["#c4d0dc","#6c7c90","#343e4c"],ini:"#e8f4ff",
    fixo(g,W,H,r){const h=H*.5;ceu(g,W,0,h+2,["#141a24","#1e2836","#2e3a4c","#465468"]);const y=H*.1;for(let j=y;j<h+3;j++)for(let x=0;x<W;x+=1){}q(g,"#3c4858",0,y,W,h-y+3);for(let j=0;j*9+y<h;j++){q(g,"#2a3442",0,y+j*9,W,1);q(g,"#566478",0,y+j*9+1,W,1);for(let i=0;i*22<W+22;i++){const x=i*22+(j&1?11:0);q(g,"#2a3442",x,y+j*9,1,9);q(g,"#8494a8",x+3,y+j*9+3);q(g,"#8494a8",x+18,y+j*9+3);}}
      for(let x=0;x<W;x+=W/11){q(g,"#3c4858",x,y-H*.06,W/22,H*.07);q(g,"#8494a8",x,y-H*.06,W/22,1);}
      // fornalha
      const X=W*.5;q(g,"#1a222e",X-W*.09,H*.2,W*.18,h-H*.2+3);oval(g,"#1a222e",X,H*.2,W*.09,H*.09);q(g,"#8494a8",X-W*.09,H*.2,2,h-H*.2);
      chao(g,W,H,h,["#5c6a7c","#4c5a6c","#3e4a5a","#303a48"],r,.2);for(let i=-7;i<=7;i++)fio(g,"#28303c",W*.5+i*W*.055,h+1,W*.5+i*W*.19,H);for(let i=0;i<6;i++){const Y=h+(H-h)*(i/6)**1.5+2;q(g,"#28303c",0,Y,W,1);q(g,"#7c8ca0",0,Y+1,W,1);}for(let x=0;x<W;x+=8){q(g,"#f0b830",x,h,4,3);q(g,"#1a1e28",x+4,h,4,3);}},
    vivo(g,W,H,t){const h=H*.5;const roda=(x,y,R,a,C,n=10)=>{for(let i=0;i<n;i++){const b=a+i/n*T2,X=x+cos(b)*R*1.08,Y=y+sin(b)*R*1.08;oval(g,C[2],X,Y+1,R*.17,R*.17);oval(g,C[0],X,Y,R*.15,R*.15);}oval(g,C[2],x,y+1,R+1,R+1);oval(g,C[0],x,y,R,R);oval(g,C[1],x+1,y+1,R*.8,R*.8);oval(g,C[2],x,y,R*.62,R*.62);for(let i=0;i<5;i++){const b=a+i/5*T2;fio(g,C[0],x,y,x+cos(b)*R*.66,y+sin(b)*R*.66,3);}oval(g,C[0],x,y,R*.26,R*.26);oval(g,C[2],x,y,R*.1,R*.1);};
      const A=["#a4b4c8","#74869c","#1e2836"],B=["#d8a054","#a87434","#3c2814"];roda(W*.14,H*.3,H*.2,t*.6,A,14);roda(W*.27,H*.14,H*.105,-t*1.15+.2,B,8);roda(W*.87,H*.27,H*.22,-t*.55,A,14);roda(W*.735,H*.42,H*.1,t*1.2,B,8);
      // fogo da fornalha e metal pingando
      const X=W*.5,b=.8+.2*sin(t*5);for(let j=0;j<h-H*.24;j++){const w=W*.07;q(g,j<4?"#7c2414":["#ff7c24","#ffa034","#f05c1c"][floor(j/3+t*9)%3],X-w,H*.24+j,w*2,1);}for(let i=0;i<5;i++)chama(g,X-W*.055+i*W*.0275,h+1,H*(.13+.05*sin(t*6+i*2))*b,t+i,["#ff9c30","#ffe070","#ffffff"]);for(let i=0;i<4;i++)q(g,"#1a222e",X-W*.055+i*W*.037,H*.22,2,h-H*.22);al(g,.22*b);oval(g,"#ff9c30",X,h+(H-h)*.25,W*.24,(H-h)*.22);al(g,1);
      // pistões
      for(let i=0;i<4;i++){const x=W*[.36,.41,.59,.64][i],c=(t*.9+i*.25)%1,d=c<.2?c/.2:1-(c-.2)/.8,L=H*.12+d*H*.24;q(g,"#1e2836",x-4,0,9,L+3);q(g,"#94a4b8",x-2,0,5,L);q(g,"#d4e0ec",x-2,0,1,L);q(g,"#5c6c80",x-6,L,13,7);q(g,"#b4c4d8",x-6,L,13,2);if(c>.19&&c<.42)for(let j=0;j<7;j++)q(g,"#ffe070",x+cos(j*.5)*(c-.18)*70,L+8+sin(j)*5+(c-.18)*20,2,1);}},
    frente(g,W,H,t){for(const [s,L] of [[0,.62],[1,.5]]){const x0=s?W-H*.09:H*.09,a=sin(t*1.3+s*2)*.12;for(let j=0;j<H*L;j+=5){const x=x0+sin(a)*j,o=(j/5)&1;aro(g,"#1e2836",x,j+2,o?1.5:3,3.4,1);aro(g,"#b4c4d8",x-1,j+1.4,o?1:2.4,3,1.2);}const x=x0+sin(a)*H*L,y=H*L;for(let i=0;i<9;i++){const b=i/9*PI*1.3+.1;oval(g,"#1e2836",x+cos(b)*5,y+5+sin(b)*5,2.2,2.2);oval(g,"#a4b4c8",x+cos(b)*5,y+4.6+sin(b)*5,1.4,1.4);}}
      q(g,"#1e2836",0,H-5,W,5);q(g,"#94a4b8",0,H-5,W,1);for(let x=6;x<W;x+=17)oval(g,"#c4d0dc",x,H-2,1.2,1);for(let i=0;i<22;i++){const n=floor(t*1.4+i*.045),k=(t*1.4+i*.045)%1,s=n%2;al(g,1-k);q(g,i%3?"#ffc040":"#ffffff",(s?W*.93:W*.07)+(s?-1:1)*k*(14+(i*13)%40),H*.9-sin(k*PI)*(8+(i*7)%24),2,1);}al(g,1);}},

  fairy:{plat:["#ffd8f0","#a878d0","#5c4494"],ini:"#ffffff",
    fixo(g,W,H,r){const h=H*.54;ceu(g,W,0,h+2,["#4c4c9c","#7464b8","#a47ccc","#d898d4","#f8bcd4","#ffe0dc"]);estrelas(g,W,h*.6,60,r,["#fff","#fff4a4","#ffc4e8"]);oval(g,"#fff8dc",W*.16,H*.19,H*.1,H*.1);oval(g,"#6458ac",W*.16+H*.045,H*.17,H*.086,H*.086);
      ["#ff8ca4","#ffc074","#fff09c","#9ce8b0","#84c8ff","#c4a0ff"].forEach((c,i)=>{for(let a=0;a<PI;a+=.004)q(g,c,W*.5+cos(a)*(W*.38-i*3),h-sin(a)*(H*.46-i*3),2,3);});
      relevo(g,W,h+3,x=>h-H*.05-abs(sin(x*.017))*H*.09,"#8c74c0","#c0a4e4");
      const T=(x,w,y,c)=>{q(g,"#fff0fa",x-w,y,w*2,h-y);q(g,"#dcb8e8",x+w*.2,y,w*.8,h-y);for(let j=0;j<w*3.2;j++)q(g,c,x-w*1.25*(1-j/(w*3.2)),y-j,w*2.5*(1-j/(w*3.2)),1);q(g,"#ffe070",x,y-w*3.2-3,1,3);q(g,"#ffe070",x+1,y-w*3.2-3,4,2);q(g,"#8c5cb4",x-1,y+4,2,4);};T(W*.42,W*.016,H*.36,"#f078b4");T(W*.58,W*.016,H*.36,"#f078b4");T(W*.46,W*.014,H*.28,"#8c7ce8");T(W*.54,W*.014,H*.28,"#8c7ce8");T(W*.5,W*.022,H*.22,"#f078b4");q(g,"#ffe8f8",W*.42,H*.44,W*.16,h-H*.44);q(g,"#8c5cb4",W*.488,H*.47,W*.024,h-H*.47);
      relevo(g,W,h+4,x=>h-H*.01-abs(sin(x*.04+2))*H*.035,"#7cb88c","#b8ecb0");chao(g,W,H,h,["#a4dca0","#8ccca0","#78bc9c","#64a494"],r,.5);
      for(let i=0;i<64;i++){const k=r(),x=r()*W,y=h+3+k*(H-h-5);q(g,["#fff","#ff9cc8","#fff09c","#c4a0ff"][floor(r()*4)],x,y,1+k*2,1+k*1.6);}},
    vivo(g,W,H,t){const h=H*.54;
      // cogumelos que brilham
      [[.05,1.2],[.14,.7],[.27,.5],[.74,.55],[.86,.8],[.96,1.25]].forEach(([x,s],i)=>{const X=W*x,Y=h+(H-h)*.14*s,L=H*.13*s,w=H*.085*s*(1+.05*sin(t*2.4+i));q(g,"#fff0dc",X-w*.24,Y-L,w*.48,L);q(g,"#d8b8c8",X+w*.06,Y-L,w*.18,L);for(let j=0;j<w*.8;j++){const l=w*sqrt(max(0,1-(1-j/(w*.8))**2));q(g,i%2?"#a47ce8":"#ff78a8",X-l,Y-L-w*.7+j,l*2,1);q(g,i%2?"#c8a8ff":"#ffa8c8",X-l,Y-L-w*.7+j,l*.7,1);}oval(g,"#fff",X-w*.3,Y-L-w*.3,w*.17,w*.12);oval(g,"#fff",X+w*.35,Y-L-w*.15,w*.14,w*.1);al(g,.22+.14*sin(t*2.4+i));oval(g,"#fff4c4",X,Y-L-w*.2,w*1.6,w*1.2);al(g,1);});
      // estrelas cadentes
      for(let i=0;i<3;i++){const k=(t*.35+i*.33)%1,x=W*(1.05-k*1.3+i*.16),y=H*(.02+k*.3+i*.04);if(k<.8)for(let j=0;j<22;j++){al(g,(1-j/22)*(1-k));q(g,["#fff","#fff4a4","#ff9cc8"][j%3],x+j*1.6,y-j*.5,j<3?2:1,j<3?2:1);}}al(g,1);
      // fadas de luz com rastro
      for(let i=0;i<6;i++){for(let j=11;j>=0;j--){const u=t*.75-j*.045+i*2.1,x=W*(.5+.43*sin(u*.8+i)),y=H*(.34+.2*sin(u*1.7+i*1.3));al(g,(1-j/12)*.9);if(j)q(g,["#ffb8e0","#fff4a4","#b8e8ff"][i%3],x,y,j<4?2:1,j<4?2:1);else{al(g,.3+.15*sin(t*6+i));for(const d of [4,6])for(let z=-d;z<=d;z++){const l=d-abs(z);q(g,"#fff",x-l,y+z,l*2+1,1);}al(g,1);const f=floor(t*12+i)%2;oval(g,"#e8f8ff",x-3,y-1,f?2.4:1.4,3);oval(g,"#e8f8ff",x+3,y-1,f?2.4:1.4,3);q(g,["#ff78a8","#ffc040","#5ca8f0"][i%3],x-1,y-2,3,5);q(g,"#fff",x,y-3);}}}al(g,1);},
    frente(g,W,H,t){for(let x=0;x<W;x+=1){const e=1-min(x,W-1-x)/(W*.5),L=H*.03+H*.07*e**3+H*.015*sin(x*.8),d=sin(t*1.6+x*.06)*1.6;for(let j=0;j<L;j++)q(g,j>L*.6?"#a4e8a4":"#5ca884",x+(j/L)**2*d,H-1-j);}
      for(let i=0;i<13;i++){const x=W*((i*.079+.02)%1),e=1-min(x,W-x)/(W*.5),L=H*(.05+.13*e**2.4)+i%3*2,d=sin(t*1.6+i)*2.4,X=x+d,Y=H-L,s=2+e*2.4,c=["#ff78a8","#c4a0ff","#fff09c","#84c8ff"][i%4];for(let j=0;j<L;j++)q(g,"#3c8c6c",x+d*(j/L)**2,H-j,1.4,1);for(let k=0;k<5;k++){const a=k/5*T2+sin(t+i)*.2;oval(g,c,X+cos(a)*s,Y+sin(a)*s*.85,s*.72,s*.6);}oval(g,"#fff8dc",X,Y,s*.55,s*.5);}
      for(let i=0;i<20;i++){const k=(t*.17+i*.05)%1,x=((i*61)%100)/100*W+sin(t*1.3+i)*8,y=H*(1-k*1.05),b=sin(t*5+i*2);al(g,sin(k*PI));q(g,["#fff","#fff4a4","#ffb8e0"][i%3],x,y);if(b>.3){q(g,"#fff",x-2,y,5,1);q(g,"#fff",x,y-2,1,5);}}al(g,1);}}
  };

  /* plataforma de cada mundo, embaixo dos dois lados */
  function plataforma(g,p,C,t,dono,luz){const x=p.x+p.w/2,y=p.y+p.h*.46,rx=p.w*.44,ry=max(4,p.h*.32),e=max(2,p.h*.13);oval(g,"#00000040",x,y+e+2,rx*1.05,ry);oval(g,C[2],x,y+e,rx+1,ry+1);oval(g,C[1],x,y+e-1,rx,ry);oval(g,C[2],x,y,rx+1,ry+1);oval(g,C[0],x,y,rx,ry);aro(g,C[1],x,y,rx*.82,ry*.78,1);
    // selo do dono, girando
    if(dono){for(let k=0;k<2;k++)aro(g,luz,x,y,rx*(k?.5:.94),ry*(k?.48:.9),1.6,(k?-1:1)*t*.5,k?3:4);const n=6;for(let i=0;i<n;i++){const a=i/n*T2+t*.5,b=a+T2/3;fio(g,luz,x+cos(a)*rx*.7,y+sin(a)*ry*.68,x+cos(b)*rx*.7,y+sin(b)*ry*.68);}const u=t*.7%1;al(g,1-u);aro(g,luz,x,y,rx*(.95+u*.5),ry*(.95+u*.5),1);al(g,1);}}

  const cache=new Map();
  function fundo(kind,W,H){const k=kind+W+"x"+H;let c=cache.get(k);if(!c){c=document.createElement("canvas");c.width=W;c.height=H;D[kind].fixo(c.getContext("2d"),W,H,rnd(kind.length*97+kind.charCodeAt(0)));if(cache.size>5)cache.delete(cache.keys().next().value);cache.set(k,c);}return c;}
  window.hhDominioCena={
    tem:k=>!!D[k],tipos:Object.keys(D),
    /* a: quanto do mundo já abriu, de 0 a 1 */
    atras(g,kind,W,H,t,side,geo,a){const d=D[kind];g.clearRect(0,0,W,H);if(!d||a<=0)return;const p=geo[side].plat,cx=p.x+p.w/2,cy=p.y+p.h*.4;g.save();
      if(a<1){const R=a*hypot(W,H)*1.05,b=4;g.beginPath();for(let y=0;y<H;y+=b){const dy=(y-cy)*1.25,w=sqrt(max(0,R*R-dy*dy));if(!w)continue;const j=sin(y*1.9+t*30)*R*.05+((y*7)%3)*b;g.rect(round((cx-w-j)/b)*b,y,round((w*2+j*2)/b)*b,b);}g.clip();}
      g.drawImage(fundo(kind,W,H),0,0);d.vivo(g,W,H,t,geo);g.globalAlpha=1;for(const s of ["foe","me"])plataforma(g,geo[s].plat,d.plat,t,s===side,d.ini);g.restore();g.globalAlpha=1;
      if(a<1){const R=a*hypot(W,H)*1.05;for(let i=0;i<110;i++){const k=i/110*T2,j=((i*37)%9)-4;q(g,i%3?d.ini:"#ffffff",cx+cos(k)*(R+j),cy+sin(k)*(R+j)*.8,2+i%3,2);}}},
    frente(g,kind,W,H,t,side,geo,a){const d=D[kind];if(!d||a<.75)return;g.save();if(a<1){const s=(1-a)*4;g.translate(0,round(H*.35*s));}d.frente(g,W,H,t,side,geo);g.restore();g.globalAlpha=1;}
  };
})();
