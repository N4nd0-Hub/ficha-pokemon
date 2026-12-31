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
  const {sin,cos,asin,PI,abs,floor,round,min,max,sqrt,hypot}=Math,T2=PI*2;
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
  /* pedra solta: contorno irregular, luz de cima à esquerda, rachaduras e a base em pontas */
  function bloco(g,x,y,w,h,C,sem=0){const n=max(3,round(w)),Z=u=>.5+.5*sin(u*5.1+sem*2.3+w)*sin(u*11.7+sem+w*.7);
    for(let i=0;i<n;i++){const u=i/(n-1)*2-1,e=1-u*u,X=x-w/2+i,a=y+(1-e**.35)*h*.3+(Z(u)*h*.07),b=y+h*(.24+.76*e**.8*(.66+.34*Z(u*1.7+1)));const L=max(1,b-a);q(g,"#1c1210",X,a-1,1,L+2);
      for(let j=0;j<L;j++){const k=j/L,f=u*.55+k*.75+(sin(floor((u+k*.6)*4.5+sem)*2.1)*.17),c=k<.13?0:f<.22?1:f<.72?1.5:2;if(c===1.5){q(g,C[1],X,a+j);if(((round(X)+j)&1)&&f>.5)q(g,C[2],X,a+j);}else if(c===1){q(g,C[1],X,a+j);if((round(X)+j)&1)q(g,C[0],X,a+j);}else q(g,C[c],X,a+j);}}
    if(w>16)for(let k=0;k<3;k++){let X=x-w*.25+k*w*.24,Y=y+h*.2;for(let j=0;j<h*.34;j++){q(g,"#1c121088",X,Y);Y++;X+=sin(j*1.3+k*2+sem)>.2?1:sin(j)<-.6?-1:0;}}}
  /* névoa pontilhada, mais rala nas pontas */
  function nevoa(g,x,y,w,h,c){g.fillStyle=c;const H0=max(1,round(h));for(let j=-H0;j<=H0;j++){const L=w*sqrt(max(0,1-j*j/(H0*H0+1)))*(.86+.14*sin(j*2.3+w)),p=abs(j)<H0*.45?1:2;for(let X=round(x-L);X<=x+L;X++){const e=abs(X-x)/w;if(e>.55&&((X+j)&1))continue;if(e>.8&&(X%4||j&1))continue;if(p===2&&(X+j)%2)continue;g.fillRect(X,round(y+j),1,1);}}}
  /* raio em ziguezague que muda a cada passo */
  function raio(g,x0,y0,x1,y1,sem,C,larg=6){const r=rnd(sem),n=max(3,round(hypot(x1-x0,y1-y0)/7));let x=x0,y=y0;for(let i=1;i<=n;i++){const k=i/n,nx=x0+(x1-x0)*k+(i<n?(r()-.5)*larg*2:0),ny=y0+(y1-y0)*k+(i<n?(r()-.5)*larg*.6:0);fio(g,C[0],x-1,y,nx-1,ny,3);fio(g,C[1],x,y,nx,ny);x=nx;y=ny;}}
  const chama=(g,x,y,h,t,C)=>{for(let j=0;j<h;j++){const k=j/h,w=h*.36*(1-k)*(.6+.8*k*(1-k)*2)+.5,dx=sin(t*9+j*.5+x)*k*2.2;q(g,C[0],x-w+dx,y-j,w*2+1,1);if(k<.7)q(g,C[1],x-w*.55+dx,y-j,w*1.1+1,1);if(k<.4)q(g,C[2],x-w*.2+dx,y-j,w*.4+1,1);}};

  const D={
  fire:{plat:["#5c2c28","#34141a","#ff7c24"],ini:"#ffb02a",
    fixo(g,W,H,r){const h=H*.5;ceu(g,W,0,h+2,["#2c0610","#54101a","#8c2018","#c43c1c","#f07028","#ffb048"]);
      relevo(g,W,h+2,serra(h*.72,h*.34,W*.27,9),"#4c1018","#8c2a20");
      const cx=W*.5,b=h*.95;for(let y=h*.16;y<h+2;y++){const k=(y-h*.16)/b,w=W*(.045+.2*k*k+.09*k);q(g,"#2c0a14",cx-w,y,w*2,1);q(g,"#4c141c",cx-w,y,w*.55,1);if(floor(y)%5===0)q(g,"#64201c",cx-w*.9,y,w*.3,1);}
      relevo(g,W,h+3,serra(h*1.0,h*.2,W*.15,3),"#1c060e","#5c1a18");
      // células: cada placa tem um centro; onde duas se encontram, a lava aparece
      const P=[],F=this.fendas=this.fendas||{},key=W+"x"+H,A=F[key]=[];for(let a=-7;a<=7;a++)for(let b=0;b<9;b++)P.push([a+(r()-.5)*.8,b+(r()-.5)*.8,r()]);
      for(let y=round(h);y<H;y++){const k=(y-h)/(H-h),z=k**.62*8.2,e=.34+k*1.05;for(let x=0;x<W;x++){const u=(x/W-.5)*11/e,v=z;let d1=9e9,d2=9e9,c=0;for(const p of P){if(abs(p[1]-v)>2.2)continue;const D0=hypot(p[0]-u,(p[1]-v)*1.15);if(D0<d1){d2=d1;d1=D0;c=p[2];}else if(D0<d2)d2=D0;}const f=d2-d1;if(f<.15)A.push([x,y,f<.07?1:0,(u*.9+v*1.3)]);else q(g,f<.23?"#6c2018":c<.4?"#34141a":c<.75?"#40181c":"#280e14",x,y);if(f>=.23&&f<.31&&d1>.2&&(x+y)&1)q(g,"#54282a",x,y);}}},
    vivo(g,W,H,t){const h=H*.5,cx=W*.5;
      // boca do vulcão, jorro e rios de lava
      for(let i=0;i<34;i++){const k=((t*.55+i/34)%1),a=(i*2.4)%1*2-1,x=cx+a*k*W*.13,y=h*.16-sin(k*PI)*h*.3*(1-abs(a)*.4)+k*k*h*.25;al(g,1-k*.8);q(g,i%3?"#ffb048":"#fff0a4",x,y,i%4?1:2,i%4?1:2);}al(g,1);
      for(let y=0;y<4;y++)q(g,y?"#ff8a2c":"#fff0a4",cx-W*.043,h*.16+y,W*.086,1);
      for(const [s,o] of [[-1,0],[.15,2],[1,4]])for(let y=h*.17;y<h;y++){const k=(y-h*.17)/h,x=cx+s*(W*.02+k*W*.14)+sin(y*.22+o)*2.4;const v=floor(y-t*13+o*7)%7;q(g,"#e0401c",x-1,y,3,1);q(g,v<3?"#ffe070":"#ff8a2c",x,y,1,1);}
      for(const [x,y,m,f] of this.fendas?.[W+"x"+H]||[]){const v=sin(f*1.7-t*1.9)+.5*sin(f*3.1+t*2.7);g.fillStyle=m?(v>.55?"#fff0a4":v>-.4?"#ffb038":"#f06820"):(v>.7?"#ff9a30":v>-.5?"#d8441c":"#9c2418");g.fillRect(x,y,1,1);}
      // bolhas que estouram nas fendas e fumaça do vulcão
      for(let i=0;i<7;i++){const k=(t*.6+i*.143)%1,x=W*((i*.37+.09+floor(t*.6+i*.143)*.21)%1),y=h+(H-h)*(.2+((i*3)%7)*.11);if(k<.6)oval(g,k<.45?"#ff8a2c":"#fff0a4",x,y-k*2,1+k*5,1+k*4);else for(let j=0;j<7;j++)q(g,j%2?"#ffd050":"#ff7a24",x+cos(j*.9)*(k-.5)*34,y-abs(sin(j*.9))*(k-.5)*36+(k-.6)**2*150,2,2);}
      for(let i=0;i<7;i++){const k=(t*.12+i/7)%1;al(g,.55*(1-k));nevoa(g,cx+k*W*.2+sin(t+i)*3,h*.12-k*h*.3+i%2*2,W*(.03+k*.09),3+k*9,i%2?"#4c1c24":"#341018");}al(g,1);
      // colunas de fogo que sobem de tempos em tempos
      for(let i=0;i<4;i++){const k=(t*.42+i*.27)%1,x=W*[.06,.41,.6,.95][i];if(k<.6){const a=sin(k/.6*PI);chama(g,x,h+(H-h)*.12+i%2*5,H*.4*a+3,t,["#d8381c","#ff9a30","#fff0a4"]);}}},
    frente(g,W,H,t){const C=["#7c140c","#d8381c","#ff8a2c","#ffd050","#fff4b4"];for(let x=0;x<W;x++){const b=min(x,W-1-x)/(W*.5),h=3+H*.1*(1-b)*(1-b)+H*.035*sin(x*.31+t*7)+H*.03*sin(x*.13-t*5)+H*.02*sin(x*.71+t*11);for(let i=0;i<h;i++)q(g,C[4-min(4,floor((1-i/h)*5))]===C[4]&&i<h-1?C[3]:C[min(4,floor(i/h*5))],x,H-1-i);}}},

  wind:{plat:["#dcecfc","#7cacdc","#4c7cb8"],ini:"#e8fbff",
    fixo(g,W,H,r){ceu(g,W,0,H,["#2c6cc4","#3c88dc","#5ca8ec","#84c4f8","#b0dcff","#d4eeff"]);oval(g,"#fff4c4",W*.8,H*.16,H*.1,H*.1);oval(g,"#ffffff",W*.8,H*.16,H*.075,H*.075);for(let i=0;i<7;i++)nuvem(g,r()*W,H*(.1+r()*.32),W*(.08+r()*.1),"#f0faff","#c0e0fa");},
    vivo(g,W,H,t){
      // tornado ao fundo
      const cx=W*.5+sin(t*.5)*W*.03;for(let y=H*.04;y<H*.58;y++){const k=(y-H*.04)/(H*.54),w=W*(.2*(1-k)**1.5+.018),x=cx+sin(y*.09+t*2.2)*w*.32;al(g,.5);q(g,"#dcf0ff",x-w,y,w*2,1);al(g,.95);for(let j=0;j<4;j++){const a=t*7+y*.42+j*1.57,f=sin(a);if(cos(a)>-.2)q(g,j%2?"#ffffff":"#94c4ec",x+f*w-w*.12,y,w*.3,1);}}al(g,1);
      // ilhas flutuando
      [[.13,.3,.17],[.33,.16,.09],[.7,.24,.12],[.92,.4,.16]].forEach(([x,y,w],i)=>{const X=W*x,Y=H*y+sin(t*.9+i*1.9)*3,L=W*w;bloco(g,X,Y+1,L,L*.8,["#b48c60","#80603f","#4c382a"],i);oval(g,"#3c8c4c",X,Y+1,L*.5,2.6);oval(g,"#74cc64",X,Y,L*.5,2);q(g,"#5c4030",X-L*.18,Y-6,2,6);oval(g,"#3c9c54",X-L*.17,Y-8,4.5,3.5);oval(g,"#84d86c",X-L*.2,Y-9,2.6,2);if(i%2===0)for(let j=0;j<L*.9;j++)if((j+floor(t*18))%5)q(g,j%2?"#e4f8ff":"#a4dcfc",X+L*.22+sin(j*.2+t*3)*.8,Y+2+j,2,1);});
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
      for(let i=0;i<13;i++){const a=i/13*T2+t*.45,y=H*.33+sin(a)*H*.12,s=(3.4+sin(a)*1.6)*(1+i%3*.35)*H/110;if(sin(a)>-2)bloco(g,W*.5+cos(a)*W*.36,y+sin(t*2+i)*2,s*2.5,s*2.1,["#f8dcac","#b08860","#644630"],i);}},
    frente(g,W,H,t){for(let i=0;i<7;i++){const k=(t*(.5+i%3*.14)+i*.29)%1,x=((i*83)%100)/100*W+k*16,y=-8+k*k*(H+10),s=4+i%3*2;if(k<.93)bloco(g,x,y,s*1.7,s*1.3,["#ecc890","#9c7450","#543a28"],i);else{al(g,(1-k)*12);oval(g,"#e8c894",x,H-3,(k-.93)*190,2.4);al(g,1);}}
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
      for(let k=0;k<5;k++)for(let i=-1;i<5;i++){const L=W*.3,x=((i*L*1.1+t*(6+k*3)*(k%2?1:-1)+k*47)%(W+L*2)+W+L*2)%(W+L*2)-L,y=H*(.4+k*.1)+sin(t*.8+i+k)*2;al(g,.4);nevoa(g,x,y,L*.55,4+k,k%2?"#b46cd4":"#94c844");}al(g,1);},
    frente(g,W,H,t){for(let x=0;x<W;x++){const h=H*.03+H*.085*max(0,sin(x*.085+sin(x*.03)*2))**3*(.7+.3*sin(t*1.1+floor(x/37)));q(g,"#54246c",x,0,1,h+1);q(g,"#a45cc4",x,0,1,h*.7);q(g,"#c8f070",x,h);}
      for(let i=0;i<6;i++){const k=(t*.5+i*.19)%1,x=W*((i*.173+.06)%1);q(g,"#c8f070",x,H*.08+k*k*H*.9,2,3);}
      for(let x=0;x<W;x++){const h=H*.045+H*.02*sin(x*.09+t*2)+H*.014*sin(x*.23-t*1.4);q(g,"#3c1454",x,H-h,1,h);q(g,"#84b43c",x,H-h,1,2);q(g,"#e8ffa4",x,H-h);}}},

  water:{plat:["#ecdca4","#a48c64","#5c5448"],ini:"#dff4ff",
    fixo(g,W,H,r){ceu(g,W,0,H,["#64d0f4","#3cacec","#2484d4","#1c64b8","#184c9c","#143c80"]);const h=H*.56;relevo(g,W,h+2,x=>h*.8+sin(x*.05)*H*.05+sin(x*.13)*H*.02,"#1c5ca4","#3c84c8");
      // ruína submersa
      for(let i=0;i<6;i++){const x=W*(.3+i*.08),y=H*[.21,.21,.34,.21,.21,.38][i];q(g,"#3c78b4",x,y,W*.028,h-y+2);q(g,"#6cacdc",x,y,W*.009,h-y+2);q(g,"#6cacdc",x-2,y-2,W*.028+4,3);}for(const X of [.285,.525])for(let j=0;j<H*.07;j++){const w=W*.15*(1-j/(H*.09));q(g,j%5===0?"#6cacdc":"#3c78b4",W*(X+.068)-w/2,H*.165-j,w,1);}for(const X of [.285,.525]){q(g,"#8cc8ec",W*X,H*.165,W*.136,2);q(g,"#3c78b4",W*X,H*.165+2,W*.136,H*.045);}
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
      for(let i=0;i<9;i++){const x=W*((i*.119+.02)%1),b=H*(.6+(i%3)*.05),L=H*(.2+(i%4)*.05);for(let j=0;j<L;j++){const s=sin(j*.13+t*1.6+i)*j*.09;q(g,"#145c54",x+s-1,b-j,4,1);q(g,"#2c9470",x+s-1,b-j,2,1);if(j%6<3)q(g,j%12<6?"#54c484":"#3cac74",x+s+(j%12<6?3:-4),b-j,3,1);}}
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

  electric:{plat:["#4c4884","#2c2858","#ffe45c"],ini:"#fff27a",
    fixo(g,W,H,r){const h=H*.52;ceu(g,W,0,h+2,["#100e2c","#1c1a44","#2c2a64","#44408c","#6c5cac"]);relevo(g,W,h+3,x=>h-H*.03-((floor(x/9)*37)%5)*H*.022,"#14122c","#3c3870");
      for(const [x,s] of [[.12,1],[.36,.72],[.64,.72],[.88,1]]){const X=W*x,B=h+5,L=H*.42*s;for(let j=0;j<L;j++){const w=(1-j/L)*H*.06*s+2;q(g,"#0c0a20",X-w-1,B-j,4,1);q(g,"#8c88c4",X-w,B-j,1.4,1);q(g,"#0c0a20",X+w-2,B-j,4,1);q(g,"#5c5894",X+w-1,B-j,1.4,1);if(j%8===0){fio(g,"#6c68a4",X-w,B-j,X+w,B-j-6);fio(g,"#4c4884",X+w,B-j,X-w,B-j-6);}}q(g,"#8480bc",X-H*.05*s,B-L+4,H*.1*s,2);oval(g,"#ffd23c",X,B-L-3,4*s+1,4*s+1);oval(g,"#fff8c4",X-1,B-L-4,2*s,2*s);}
      chao(g,W,H,h,["#3c3868","#302c58","#242048","#181434"],r);
      for(let i=0;i<7;i++){const y=h+(H-h)*(.12+i*.13);q(g,"#5c5490",0,y,W,1);}for(let i=-6;i<=6;i++)fio(g,"#4c4480",W*.5+i*W*.045,h+2,W*.5+i*W*.16,H);},
    vivo(g,W,H,t){const h=H*.52,sl=floor(t*7);
      for(let k=0;k<3;k++)for(let i=-1;i<11;i++){const L=W*.13,x=((i*L*.9+t*(9+k*6)*(k%2?-1:1)+k*50)%(W+L*2)+W+L*2)%(W+L*2)-L;nuvem(g,x,H*(.005+k*.035),L,["#3c3868","#4c4880","#5c5898"][k],["#1c1a3c","#2c2850","#383468"][k]);}
      // arcos entre as torres
      const P=[[.12,1],[.36,.72],[.64,.72],[.88,1]].map(([x,s])=>[W*x,h+2-H*.42*s]);for(let i=0;i<3;i++)if((sl+i)%4<3)raio(g,...P[i],...P[i+1],sl*7+i,["#7c6cff","#fff8c4"],7);
      // raio que cai do céu
      const c=t%1.1;if(c<.28){const n=floor(t/1.1),r=rnd(n*91+7),x=W*(.1+.8*r());raio(g,x,0,x+(r()-.5)*40,h+(H-h)*(.15+r()*.4),n*13+floor(c*20),["#ffd23c","#ffffff"],9);if(n%2)raio(g,x+20,0,x+W*.3*(r()-.5),h,n*7+floor(c*20),["#7c6cff","#ffffff"],7);al(g,(.28-c)*1.2);q(g,"#fffbe0",0,0,W,H);al(g,1);}
      // pulsos correndo pela grade
      for(let i=0;i<7;i++){const y=h+(H-h)*(.12+i*.13),x=((t*(60+i*22)+i*53)%(W+40))-20;for(let j=0;j<18;j++){al(g,1-j/18);q(g,j<4?"#ffffff":"#ffe45c",(i%2?x-j:W-x+j),y);}}for(let i=-6;i<=6;i++){const k=(t*.9+abs(i)*.17)%1,X=W*.5+i*W*(.045+.115*k),y=h+2+(H-h)*k;al(g,1);oval(g,"#ffe45c",X,y,1+k*2,.6+k);}al(g,1);},
    frente(g,W,H,t){const sl=floor(t*11);for(const [x0,x1,k] of [[0,W*.3,0],[W*.7,W,1],[W*.35,W*.62,2]])if((sl+k*3)%5<2)raio(g,x0,H-3,x1,H-4,sl*3+k,["#ffb81c","#ffffff"],3);for(const s of [0,1])if((sl+s*2)%6<2)raio(g,s?W-3:3,H*.2,s?W-5:5,H*.85,sl+s*9,["#7c6cff","#fff8c4"],4);}},

  grass:{plat:["#8cd45c","#5c7c34","#34401c"],ini:"#c8ffa0",
    fixo(g,W,H,r){const h=H*.54;ceu(g,W,0,h+2,["#0c3424","#14482c","#1c6438","#2c8444","#4ca850"]);
      for(let k=0;k<3;k++)for(let i=0;i<7-k;i++){const x=W*((i+.3+r()*.5)/(7-k)),w=W*(.012+k*.012),C=[["#1c5c38","#28744a"],["#144a2c","#206040"],["#0c3420","#184a30"]][k];q(g,C[0],x-w,0,w*2,h+3);q(g,C[1],x-w,0,w*.6,h+3);for(let j=0;j<4;j++){const y=H*(.03+r()*.2);oval(g,C[0],x+(r()-.5)*W*.12,y,W*.07,H*.06);oval(g,C[1],x+(r()-.5)*W*.12-2,y-2,W*.045,H*.03);}q(g,C[0],x-w*1.8,h-1,w*3.6,4);}
      chao(g,W,H,h,["#3c8c3c","#2c7434","#205c2c","#184824"],r);for(let i=0;i<60;i++){const k=r(),x=r()*W,y=h+3+k*(H-h-4);q(g,"#74c454",x,y-2-k*2,1,2+k*2);q(g,"#58a848",x+1,y-1-k,1,1+k);}},
    vivo(g,W,H,t){const h=H*.54;for(let i=0;i<5;i++){al(g,.13+.06*sin(t*.8+i));const x=W*(.05+i*.21)+sin(t*.3+i)*5;for(let y=0;y<h+6;y++)q(g,"#e4ffa4",x+y*.45,y,W*.045,1);}al(g,1);
      // a prisão: cipós grossos trançados em arco, com espinhos e botões que abrem
      const cipo=(n,x0,x1,alt,gr,C)=>{const N=round(abs(x1-x0)*.5+alt*.5),Pt=k=>[x0+(x1-x0)*k+sin(k*13+t*.9+n)*W*.012,h+5-sin(k*PI)**.62*alt+sin(k*17+n*2+t*1.1)*H*.018];
        for(let i=0;i<=N;i++){const k=i/N,[x,y]=Pt(k),w=gr*(1.15-.35*sin(k*PI));oval(g,"#0c2010",x,y,w+1,w+1);}
        for(let i=0;i<=N;i++){const k=i/N,[x,y]=Pt(k),w=gr*(1.15-.35*sin(k*PI)),v=i%4;oval(g,C[v===0?1:0],x,y,w,w);q(g,C[2],x-w*.5,y-w*.8,w*.8,1);
          if(i%6===2){const d=((i/6)|0)&1?1:-1,L=gr*1.9;for(let j=0;j<L;j++)q(g,j>L*.55?"#f4e4a4":"#8c7c34",x+d*(w*.6+j*.75),y-j*.62-(L-j)*.22,1.4,(L-j)*.55+1);}
          if(i%4===1){oval(g,"#1c6430",x-w-2,y-1,3.4,2);oval(g,"#74cc54",x-w-3,y-2,2.2,1.2);}}
        for(const X of [x0,x1]){oval(g,"#1c3c18",X,h+5,gr*2.6,gr*1.1);oval(g,"#4c7c2c",X,h+4,gr*2.3,gr*.8);for(let j=-3;j<4;j++)q(g,"#74c454",X+j*gr*.6,h+3-(j*j)%3,1,4);}
        for(let i=10;i<=N;i+=28){const k=i/N,[x,y]=Pt(k),w=gr,ab=.55+.45*sin(t*1.3+i+n),s2=gr*(1.1+ab*.9),Y=y-w-1;for(let z=0;z<7;z++){const a=PI+z/6*PI,e=.35+ab*.65;oval(g,"#7c1c4c",x+cos(a)*s2*e,Y+sin(a)*s2*.8+1,s2*.42,s2*.42);oval(g,z%2?"#f05c94":"#ff8cb4",x+cos(a)*s2*e,Y+sin(a)*s2*.8,s2*.34,s2*.34);}oval(g,"#ffe070",x,Y-s2*.25,s2*.34*ab+.6,s2*.3*ab+.6);if(ab>.8)for(let z=0;z<4;z++)q(g,"#fff4a4",x+sin(t*3+z*2)*s2*1.4,Y-s2*(1.3+((t*.8+z*.25)%1)*2.4),1.4,1.4);}};
      cipo(1,W*.03,W*.7,H*.42,H*.02,["#28703a","#1c5430","#5cb050"]);cipo(2,W*.97,W*.3,H*.46,H*.022,["#2c7c3c","#1c5c30","#64bc54"]);cipo(3,W*.16,W*.86,H*.33,H*.027,["#3c9444","#287034","#8cdc64"]);
      // cipós
      for(let i=0;i<9;i++){const x0=(i+.5)*W/9,L=H*(.16+((i*37)%24)/100);for(let y=0;y<L;y++){const x=x0+sin(y*.1+t*1.2+i)*y*.12;q(g,"#1c5c2c",x,y,2,1);if(y%6===3)q(g,y%12===3?"#8ce06c":"#4cac4c",x+(y%12===3?2:-3),y,3,2);}if(i%2)oval(g,"#ff9cc0",x0+sin(L*.1+t*1.2+i)*L*.12,L,2.4,2);}},
    frente(g,W,H,t,s,G){// jaula de raízes em volta do inimigo
      const p=G[s==="me"?"foe":"me"].plat,cx=p.x+p.w/2,cy=p.y+p.h*.5,rx=p.w*.46,ry=max(5,p.h*.34);for(let i=0;i<11;i++){const a=PI*(.02+.96*i/10),x=cx+cos(a)*rx,y=cy+sin(a)*ry,L=H*.07+((i*5)%5)*1.4+sin(t*2+i)*1.5;for(let j=0;j<L;j++){const X=x+sin(j*.4+i)*1.4+(cx-x)*j*.007;q(g,j>L-3?"#a07844":"#5c4020",X,y-j,2,1);}q(g,"#84d85c",x+1,y-L,3,2);}
      for(let x=0;x<W;x++){const e=1-min(x,W-1-x)/(W*.5),L=H*.035+H*.09*e**4+H*.022*sin(x*.7)+H*.018*sin(x*1.9+1),d=sin(t*1.8+x*.05)*2;for(let j=0;j<L;j++)q(g,j>L-2?"#a8ec78":j>L*.5?"#4cac4c":"#1c6430",x+(j/L)**2*d,H-1-j);}
      for(let i=0;i<7;i++){const x=W*((i*.157+.03)%1),y=H*.94-i%3*2+sin(t*1.8+i)*.8;oval(g,i%2?"#ff9cc0":"#fff4a4",x,y,2,1.6);q(g,i%2?"#fff4a4":"#f0a030",x,y);}}},

  ice:{plat:["#f4fcff","#94ccec","#4c84b8"],ini:"#ffffff",
    /* a mesma paisagem duas vezes: viva e congelada; os pilares vão trocando uma pela outra */
    terra(g,W,H,r,F){const h=H*.54;ceu(g,W,0,h+2,F?["#1c3c74","#2c5c9c","#4c88c4","#84b8e4","#c4e4f8"]:["#141c44","#24305c","#3c4c7c","#6c6c94","#a48ca4"]);estrelas(g,W,h*.5,40,r,["#fff","#a4d8ff"]);
      const pico=(x,w,y)=>{for(let j=y;j<h+3;j++){const k=(j-y)*w/(h-y),d=((floor(j)*13)%5)-2;q(g,F?"#5c94c8":"#2c3458",x-k,j,k*2+1,1);q(g,F?"#a4d4f4":"#485478",x-k,j,k*.8+d*.4,1);if(F?(j-y)<(h-y)*.75+d*2:(j-y)<(h-y)*.22+d)q(g,F?"#eaf8ff":"#c4cce0",x-k,j,k*(F?1.25:1.4),1);}};
      [[.12,.17,.14],[.88,.19,.11],[.36,.14,.24],[.66,.15,.2]].forEach(([x,w,y])=>pico(W*x,W*w,H*y));
      relevo(g,W,h+3,x=>h-H*.045-sin(x*.03)*H*.018,F?"#8cc0e4":"#24402c",F?"#fff":"#3c6440");
      // pinheiros
      const pin=(x,y,s)=>{q(g,F?"#5c88b4":"#3c2c20",x-1,y-s*.2,2,s*.22);for(let k=0;k<4;k++)for(let j=0;j<s*.3;j++){const w=(j/(s*.3))*s*(.12+k*.055),Y=y-s+k*s*.2+j;q(g,F?"#7cb4dc":"#14381f",x-w,Y,w*2+1,1);q(g,F?"#dcf4ff":"#2c6434",x-w,Y,w*(F?1.3:.8),1);if(F&&j<2)q(g,"#fff",x-w-1,Y,w*2+2,1);}};
      const P=[];for(let i=0;i<30;i++){const e=r(),x=e<.5?r()*W*.36:W*(.64+r()*.36);P.push([x,h+r()*(H-h)*.2,H*(.1+r()*.09)]);}P.sort((a,b)=>a[1]-b[1]);
      chao(g,W,H,h,F?["#d8f0fc","#bce0f4","#94c8ec","#6ca8d8"]:["#2c5430","#244828","#1c3a22","#142c1a"],r,.7);
      // lago que segue até a frente
      for(let y=round(h+2);y<H;y++){const k=(y-h)/(H-h),w=W*(.07+k*.2),x=W*.5+sin(k*4)*W*.03;q(g,F?"#a4dcf8":"#6c94a4",x-w-2,y,w*2+4,1);q(g,F?(k<.4?"#b8e8ff":"#84c8f0"):(k<.4?"#3c6c94":"#24487c"),x-w,y,w*2,1);}
      if(F)for(let i=0;i<16;i++){let k=r(),x=W*(.5+(r()-.5)*(.14+k*.3)),y=h+4+k*(H-h-8);for(let j=0;j<18;j++){q(g,"#ffffff",x,y);x+=r()<.5?2:1;y+=(r()-.5)*3;}}else for(let i=0;i<40;i++){const k=r();q(g,"#a4c4dc",W*(.5+(r()-.5)*(.12+k*.34)),h+4+k*(H-h-6),2+k*6,1);}
      for(const p of P)pin(...p);for(let i=0;i<26;i++){const k=r(),x=r()<.5?r()*W*.3:W*(.7+r()*.3),y=h+(H-h)*(.3+k*.65);if(F){q(g,"#fff",x,y-3,1,4);q(g,"#c4ecff",x+1,y-2,1,3);}else{q(g,"#5c9450",x,y-3,1,4);q(g,"#f4e4a4",x,y-4);}}},
    fixo(g,W,H){const c=document.createElement("canvas");c.width=W;c.height=H;this.terra(c.getContext("2d"),W,H,rnd(77),1);(this.gelo=this.gelo||{})[W+"x"+H]=c;this.terra(g,W,H,rnd(77),0);},
    CIC:15,
    PIL:[[.5,.6,.5,.9,.5],[.2,.62,.46,.8,1.3],[.79,.6,.43,.8,1.95],[.36,.57,.34,.6,2.5],[.64,.57,.36,.6,3],[.06,.7,.6,1.05,3.5],[.95,.68,.56,1,3.95],[.29,.7,.24,.55,4.4],[.71,.7,.22,.5,4.75]],
    vivo(g,W,H,t){const c=t%this.CIC,K=W+"x"+H,G=this.gelo?.[K],h=H*.54;
      // aurora
      for(let j=0;j<3;j++)for(let x=0;x<W;x+=2){const y=H*(.02+j*.05)+sin(x*.03+t*.8+j*1.9)*H*.04,L=H*(.11+.05*sin(x*.05+t+j*2));for(let i=0;i<L;i+=3){al(g,.34*(1-i/L));q(g,["#7cffd8","#7cc8ff","#cc9cff"][j],x,y+i,2,3);}}al(g,1);
      // onde cada pilar já congelou
      if(G){g.save();g.beginPath();let tem=0;for(const [x,y,,,t0] of this.PIL){const u=(c-t0-.15)/2.6;if(u<=0)continue;tem=1;const R=min(1.2,u)**.75*W*.36,B=3;for(let Y=0;Y<H;Y+=B){const dy=(Y-H*y)*1.15,w2=R*R-dy*dy;if(w2<=0)continue;const w=sqrt(w2)+sin(Y*1.7+x*40)*R*.07+((Y*7)%4)*1.5;g.rect(round((W*x-w)/3)*3,Y,round(w*2/3)*3,B);}}if(tem){g.clip();g.drawImage(G,0,0);}g.restore();
        // a borda do congelamento brilha
        for(const [x,y,,,t0] of this.PIL){const u=(c-t0-.15)/2.6;if(u<=0||u>1)continue;const R=u**.75*W*.36;for(let i=0;i<70;i++){const a=i/70*T2,X=W*x+cos(a)*R,Y=H*y+sin(a)*R*.87;if(Y<h*.8||Y>H)continue;al(g,1-u);q(g,i%2?"#ffffff":"#a4f0ff",X+((i*13)%5)-2,Y,2,i%3?1:3);}}al(g,1);}
      // pilares: rompem o chão, com facetas e brilho correndo
      const pilar=(g,X,Y,L,w,inc)=>{const pt=w*2.1;for(let j=0;j<L;j++){const k=L-j,l=k<pt?w*(k/pt):w,X1=X+inc*j,e=k<pt?(1-k/pt)*w*.35:0;q(g,"#1c4c84",X1-l-1+e,Y-j,l*2+3,1);q(g,"#5ca4dc",X1-l+e,Y-j,l*2+1,1);q(g,"#c4ecff",X1-l+e,Y-j,l*.75,1);q(g,"#ffffff",X1-l+e,Y-j,max(1,l*.22),1);q(g,"#8cccf4",X1-l*.25+e,Y-j,l*.6,1);q(g,"#3c7cb8",X1+l*.55+e,Y-j,l*.5,1);const z=(j+X*3)%37;if(z<9)q(g,"#e4f8ff",X1-l*.2+z*l*.09+e,Y-j,1.5,1);if((j*7+floor(X))%23===0)q(g,"#e4f8ff",X1+l*.1+e,Y-j,l*.5,1);}};
      const ord=[...this.PIL].sort((a,b)=>a[1]-b[1]);for(const [x,y,al0,w0,t0] of ord){const u=c-t0;if(u<0){if(u>-.5)for(let i=0;i<9;i++)q(g,i%2?"#e4f8ff":"#8cccf4",W*x+((i*7)%17-8)+sin(t*50+i),H*y-abs(sin(t*20+i))*4,2,1);continue;}
        const v=min(1,u/.38),e=1-(1-v)**3+(v<1?sin(v*PI)*.12:0),X=W*x,Y=H*y,L=H*al0*e,w=H*.048*w0;
        const B=(this.fig=this.fig||{}),kb=K+x;let S=B[kb];if(!S){const lf=H*al0,m=round(w*4.5+lf*.25),cv=document.createElement("canvas");cv.width=m*2;cv.height=round(lf+8);const o=cv.getContext("2d"),by=cv.height-3;pilar(o,m-w*1.5,by-1,lf*.55,w*.6,-.2);pilar(o,m+w*1.6,by-1,lf*.62,w*.62,.17);pilar(o,m,by,lf,w,(x-.5)*.09);pilar(o,m-w*.8,by+2,lf*.3,w*.5,-.28);pilar(o,m+w,by+2,lf*.26,w*.48,.3);S=B[kb]={cv,m,by};}
        {const vis=min(S.cv.height,round(S.by*min(1,e))+3),des=e>1?round((e-1)*L*.5):0;g.drawImage(S.cv,0,0,S.cv.width,vis,round(X-S.m),round(Y-vis+3-des),S.cv.width,vis);if(des)q(g,"#8cccf4",X-w,Y-des,w*2,des+2);
          // brilho que escorre pela face
          const z=((t*.35+x*3)%1.6);if(v===1&&z<1)for(let j=0;j<w*1.5;j++){const yy=Y-L+w*2.2+z*(L-w*3)+j;q(g,"#ffffff",X-w*.85+j+(x-.5)*.09*(Y-yy),yy,1.6,2);}}
        for(let i=-6;i<=6;i++){q(g,"#c4ecff",X+i*w*.42,Y+1-abs(i%3),w*.4,4);q(g,"#fff",X+i*w*.42,Y-abs(i%3),w*.4,1);}
        if(u<.9){const z=u/.9;al(g,1-z);for(let i=0;i<20;i++){const a=PI+i/19*PI,d=z*H*.36*(.5+((i*7)%10)/14),X1=X+cos(a)*d*1.3,Y1=Y+sin(a)*d+z*z*H*.22;q(g,i%3?"#c4ecff":"#ffffff",X1,Y1,3,i%2?3:2);}aro(g,"#ffffff",X,Y,z*W*.2,z*H*.09,1);al(g,1);}
        al(g,.4);nevoa(g,X+sin(t+x*9)*4,Y+2,w*5.5,3,"#ffffff");al(g,1);}
      // rajada branca que varre tudo antes de recomeçar
      const f=c>this.CIC-1.1?(c-this.CIC+1.1)/1.1:c<.6?1-c/.6:0;if(f>0){for(let y=0;y<H;y+=2){const k=(sin(y*.21+t*9)+sin(y*.07-t*5))*.12;al(g,min(1,f*1.35+k*f));q(g,y%4?"#ffffff":"#e4f6ff",0,y,W,2);}al(g,1);}
      if(c<this.CIC-1)for(let i=0;i<9;i++)if(sin(t*3+i*2.3)>.75){const x=(i*53+17)%W,y=H*.6+((i*29)%35)/100*H;q(g,"#fff",x-2,y,5,1);q(g,"#fff",x,y-2,1,5);}},
    /* geada que cresce dos cantos: cada ponto sabe a hora em que congela */
    geada(W,H){const NV=18,r=rnd(191),P=[],M=new Float32Array(W*H).fill(9),poe=(x,y,v)=>{x=round(x);y=round(y);if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;if(v<M[i])M[i]=v;};
      // camada de base, pontilhada, mais grossa nas quinas
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=min(x,W-1-x),b=min(y,H-1-y),bx=y>H/2?.72:1,d=min(hypot(a/(W*.17*bx),b/(H*.25*bx)),min(b/(H*.035)+a/W*.9,a/(W*.02)+b/H*.9)),v=d+(r()-.5)*.36;if(v<.86)poe(x,y,v*1.05);}
      // ramos de cristal, com dentes dos dois lados
      const ramo=(x,y,a,L,v0,n)=>{for(let i=0;i<L;i++){const v=v0+i/L*(n>1?.55:.22);P.push([x,y,v,n]);x+=cos(a);y+=sin(a);if(n>0&&i%(n>1?6:4)===3){const l=(L-i)*(n>1?.46:.4);if(l>2)for(const d of [-1,1])ramo(x,y,a+d*1.05,l,v+.04,n-1);}}};
      const C=[[0,0,0],[W-1,0,PI/2],[W-1,H-1,PI],[0,H-1,-PI/2]];for(const [x,y,a] of C)for(const [o,l] of [[.16,.52],[.5,.6],[.85,.5],[1.25,.4]])ramo(x,y,a+o+(r()-.5)*.1,H*l*(y?.42:.72),.08+r()*.12,2);
      for(let i=0;i<12;i++){const c=i%2,x=W*(.18+r()*.64);ramo(x,c?0:H-1,c?PI/2+(r()-.5)*.6:-PI/2+(r()-.5)*.6,H*(.06+r()*.08),.45+r()*.3,1);}
      const o=[];for(let n=0;n<NV;n++){const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),k=(n+1)/NV;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=M[y*W+x];if(v<k){const p=k-v;g.fillStyle=p<.06?"#ffffff":p<.3?((x+y)&1?"#d8f2ffb0":"#a4d8f870"):((x*3+y*5)%7<2?"#ffffffd0":(x+y)&1?"#c4ecffb8":"#8cccf4a0");g.fillRect(x,y,1,1);}}for(const [x,y,v,z] of P)if(v<k){g.fillStyle=k-v<.07?"#8cf0ff":"#ffffff";g.fillRect(round(x),round(y),z>1?2:1,1);}o.push(c);}return o;},
    frente(g,W,H,t){const K=W+"x"+H,c=t%this.CIC,F=(this.neve=this.neve||{})[K]=this.neve?.[K]||this.geada(W,H),v=c<.5?.22+(1-c/.5)*.78:min(1,.22+(c-.5)/8.5),n=min(F.length-1,floor(v*F.length)-1+0);g.drawImage(F[max(0,n)],0,0);
      // estalos na borda enquanto cresce
      if(v<1&&c>.5)for(let i=0;i<10;i++){const L=i&1,u=((i>>1)&1),d=v*(.6+((i*7)%4)*.1),X=(L?W-1:0)+(L?-1:1)*d*W*.24*(.4+((i*3)%5)*.15),Y=(u?H-1:0)+(u?-1:1)*d*H*.33*(1.1-((i*3)%5)*.15);if(sin(t*14+i*2)>.5){q(g,"#fff",X-2,Y,5,1);q(g,"#fff",X,Y-2,1,5);}}
      // vento com neve na frente
      for(let i=0;i<34;i++){const k=(t*(.5+i%4*.13)+i*.29)%1,X=W*(1.1-k*1.25)+((i*31)%40),Y=H*(((i*47)%100)/100)+k*H*.16+sin(t*3+i)*3;al(g,.85);q(g,"#ffffff",X,Y,i%5?2:3,i%5?1:2);}al(g,1);}},

  dark:{plat:["#7c4ca4","#2c1844","#0c0618"],ini:"#ffd08a",
    fixo(g,W,H,r){const h=H*.54;ceu(g,W,0,h+2,["#06030e","#100820","#200c34","#3c1444","#641c48"]);estrelas(g,W,h*.8,50,r,["#fff","#b48cdc","#ff9c7c"]);relevo(g,W,h+3,serra(h*.9,h*.24,W*.17,5),"#140a24","#3c1c4c");
      for(const [x,w,y] of [[.08,.02,.24],[.14,.012,.36],[.3,.014,.4],[.7,.016,.36],[.86,.012,.34],[.93,.022,.2]]){const X=W*x,Wd=W*w;q(g,"#0a0414",X-Wd,H*y,Wd*2,h-H*y+3);for(let j=0;j<Wd*3;j++)q(g,"#0a0414",X-Wd*(1-j/(Wd*3)),H*y-j,Wd*2*(1-j/(Wd*3)),1);q(g,"#4c2464",X-Wd,H*y,1,h-H*y);q(g,"#ff7c4c",X,H*y+5,2,3);}chao(g,W,H,h,["#2c1440","#200e32","#160a24","#0c0616"],r);},
    vivo(g,W,H,t){const x=W*.5,y=H*.23,R=H*.135,h=H*.54;for(let i=0;i<56;i++){const a=i/56*T2+t*.05,l=R*(1.4+.5*sin(i*2.4+t*2)+.3*sin(i*5.1-t*3));fio(g,i%3?"#c44c34":"#ffb46c",x+cos(a)*R,y+sin(a)*R,x+cos(a)*l,y+sin(a)*l);}oval(g,"#ff7c4c",x,y,R*1.2,R*1.2);oval(g,"#ffd890",x,y,R*1.1,R*1.1);oval(g,"#fffbe8",x,y,R*1.04,R*1.04);oval(g,"#050208",x+.6,y,R,R);const k=.5+.5*sin(t*1.7);al(g,k);q(g,"#fff",x-R*.72-6,y-R*.72,13,1);q(g,"#fff",x-R*.72,y-R*.72-6,1,13);oval(g,"#fff",x-R*.72,y-R*.72,2,2);al(g,1);
      // reflexo no chão e ondas de sombra
      for(let j=0;j<H-h;j+=2){const w=W*.05+j*.7+sin(j*.5+t*3)*4;al(g,.5*(1-j/(H-h)));q(g,"#ffb46c",x-w/2+sin(j*.3+t*2)*3,h+4+j,w,1);}al(g,1);for(let i=0;i<4;i++){const u=(t*.3+i/4)%1;al(g,1-u);aro(g,"#a45cdc",x,h+(H-h)*.45,u*W*.55,u*(H-h)*.5,1.5);}al(g,1);
      // corvos de sombra
      for(let i=0;i<7;i++){const u=t*.22+i*.31,X=W*(.5+.6*cos(u*1.1+i)),Y=H*(.2+.1*sin(u*2+i)),f=floor(t*7+i)%2;q(g,"#050208",X,Y,3,2);q(g,"#050208",X-3,Y-(f?2:-1),3,1);q(g,"#050208",X+3,Y-(f?2:-1),3,1);}},
    frente(g,W,H,t){for(let x=0;x<W;x++){const e=1-min(x,W-1-x)/(W*.5),L=H*.03+H*.2*e**6+H*.02*sin(x*.16+t*1.6)+H*.02*sin(x*.37-t*2.2);q(g,"#06030e",x,H-L,1,L);q(g,"#5c2c8c",x,H-L);}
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
      {const b=(t%4.2)<.16?.1:1,w=H*.33,l=w*.5*b;oval(g,"#ff7cd0",x,y,w*1.06,l*1.1+1);for(let X=-w;X<=w;X++){const L=l*cos(X/w*PI/2)**.8;q(g,abs(X)<w*.55?"#34106c":"#240a50",x+X,y-L,1,L*2+1);if(b===1&&(round(X)*7)%5===0)q(g,(round(X)*3)%4?"#c48cff":"#fff",x+X,y+sin(X*3.7+floor(t*.5))*L*.8);q(g,"#5c1c7c",x+X,y-L,1,2);q(g,"#b43c9c",x+X,y+L);}if(b===1){const d=sin(t*.9)*w*.3;for(let i=0;i<5;i++)oval(g,["#8c24b4","#c838c8","#f45cc4","#ff94dc","#ffd4f4"][i],x+d,y,l*(.86-i*.12),l*(.86-i*.12));for(let i=0;i<18;i++){const a=i/18*T2+t*.4;fio(g,i%2?"#8c24b4":"#ffe4fa",x+d+cos(a)*l*.42,y+sin(a)*l*.44,x+d+cos(a)*l*.78,y+sin(a)*l*.78);}oval(g,"#1c0a3c",x+d,y,l*(.3+.06*sin(t*3)),l*.42);oval(g,"#fff",x+d-l*.28,y-l*.3,l*.15,l*.15);for(let i=0;i<9;i++){const X=-w*.8+i*w*.2,L=l*cos(X/w*PI/2)**.8;fio(g,"#ff9ce0",x+X,y-L-1,x+X*1.12,y-L-6-sin(t*2+i)*1.4);}}}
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
      for(let i=0;i<7;i++){const r=rnd(i*31+5),x0=W*(.5+(i-3)*.05),d=(i-3)*W*.075+(r()-.5)*10,n=13;let x=x0,y=h+2;for(let j=1;j<=n;j++){const k=j/n,X=x0+d*k*1.8+(r()-.5)*30*k*(j<n?1:0),Y=h+2+(H-h)*k,w=1+k*(3+p*3);for(let s=0;s<=6;s++){const u=s/6,a=x+(X-x)*u,b=y+(Y-y)*u;q(g,"#2c120c",a-w,b,w*2+1,(H-h)/n/6+1);}for(let s=0;s<=6;s++){const u=s/6,a=x+(X-x)*u,b=y+(Y-y)*u;q(g,"#ff8c34",a-w*.45*p,b,w*.9*p+1,(H-h)/n/6+1);if(p>.5)q(g,"#ffe08c",a,b,w*.3,1);}x=X;y=Y;}}
      // pedaços de terra arrancados do chão
      [[.38,.3,.11],[.62,.24,.13],[.5,.12,.08],[.23,.14,.09],[.79,.1,.09],[.5,.4,.06]].forEach(([x,y,w],i)=>{const X=W*x,Y=H*y+sin(t*.9+i*2)*4,L=W*w;bloco(g,X,Y,L,L*.72,["#f0b470","#a4643a","#5c3420"],i);for(let j=0;j<4;j++)q(g,"#e0a05c",X-L*.3+j*L*.2,Y+L*.5+((t*30+j*9+i*5)%22),1,2);});
      if(t%3<.3)for(let i=0;i<30;i++)q(g,"#f4d09c",(i*37)%W,H*.5+((i*13)%9)-(t%3)*40,2,2);},
    frente(g,W,H,t){const e=t%3<.35?round(sin(t*70)):0;for(let i=0;i<11;i++){const x=W*(i/10),L=H*[.26,.16,.1,.06,.045,.04,.045,.06,.1,.16,.26][i]*(.9+.1*sin(t*2+i)),d=(i<5?.32:i>5?-.32:0);for(let j=0;j<L;j++){const w=(1-j/L)*W*.032+1;q(g,"#54301e",x+d*j-w+e,H-j,w*2,1);q(g,"#b87440",x+d*j-w+e,H-j,w*.8,1);}q(g,"#f0b870",x+d*L+e,H-L,1,2);}
      for(let i=0;i<9;i++){const k=(t*.4+i*.11)%1;al(g,(1-k)*.6);oval(g,"#e8c08c",((i*29)%100)/100*W,H*(.97-k*.2),3+k*9,1.6+k*3);}al(g,1);}},

  ghost:{plat:["#6c5cc0","#30246c","#140e34"],ini:"#a4f0ff",
    fixo(g,W,H,r){const h=H*.53,x=W*.5;ceu(g,W,0,h+2,["#070514","#0e0a26","#1a1040","#2a185c","#40247c"]);estrelas(g,W,h*.7,34,r,["#fff","#a4b4ff"]);
      // redemoinho de nuvens que o calor da pira abriu no céu
      for(let i=0;i<W*7;i++){const a=r()*T2,d=.12+r()*.9,e=a+d*4.2,v=sin(e*3)*.5+.5;if(v<.42)continue;const X=x+cos(a)*d*W*.55,Y=H*.06+sin(a)*d*H*.36;if(Y<h)q(g,d<.3?"#5c7ce8":v>.8?"#54349c":"#301c68",X,Y,2,1);}
      relevo(g,W,h+3,x=>h-H*.03-abs(sin(x*.021+1))*H*.07,"#120c2c","#30246c");
      chao(g,W,H,h,["#241a4c","#1c143c","#140e2e","#0c0820"],r);
      // círculo de pedras erguidas
      for(const [X,Y,L,w] of [[.05,.6,.3,.03],[.17,.56,.24,.024],[.28,.545,.18,.02],[.72,.545,.18,.02],[.83,.56,.24,.024],[.95,.6,.3,.03]]){const a=W*X,b=H*Y,l=H*L,z=W*w,n=X<.5?1:-1;for(let j=0;j<l;j++){const k=j/l,e=z*(1-k*.22)+((floor(j)*7)%3)*.5-(k>.9?(k-.9)*z*5:0);q(g,"#080518",a-e-1,b-j,e*2+3,1);q(g,"#2c2454",a-e,b-j,e*2,1);q(g,"#5450a4",n>0?a+e*.45:a-e,b-j,e*.55,1);if(j%7===0)q(g,"#1c163c",a-e,b-j,e*2,1);}oval(g,"#080518",a,b,z*1.5,2);}
      // base da pira: degraus de pedra e a lenha empilhada
      const b=h+(H-h)*.2;for(let k=0;k<3;k++){const w=W*(.17-k*.028),y=b-k*H*.026;oval(g,"#080518",x,y+3,w+2,H*.036+2);oval(g,"#2c2454",x,y+2,w,H*.036);oval(g,"#4c4490",x,y-1,w,H*.034);oval(g,"#383070",x,y,w*.96,H*.03);}
      for(let i=0;i<13;i++){const a=(i-6)/6,X=x+a*W*.075,Y=b-H*.07,d=-a*W*.06;for(let j=0;j<=20;j++){const k=j/20;oval(g,"#0c0820",X+d*k,Y-k*H*.13,3,2.4);}for(let j=0;j<=20;j++){const k=j/20;oval(g,i%2?"#3c2c5c":"#54407c",X+d*k,Y-k*H*.13,2,1.6);}q(g,"#8c78b8",X-1,Y-1,2,2);}},
    vivo(g,W,H,t){const K=W+"x"+H,h=H*.53,x=W*.5,b=h+(H-h)*.2-H*.075,p=.5+.5*sin(t*2.1);
      // clarão no chão e nas pedras
      al(g,.1+.05*p);oval(g,"#5c7cff",x,b+H*.1,W*.46,H*.2);al(g,.12+.06*p);oval(g,"#7c4cff",x,b+H*.07,W*.3,H*.13);al(g,1);
      for(const [X,Y,d] of [[.05,.45,1],[.17,.44,1],[.28,.45,1],[.72,.45,-1],[.83,.44,-1],[.95,.45,-1]]){const v=max(0,sin(t*1.6-X*7));al(g,.3+.7*v);for(let i=0;i<3;i++){q(g,"#a4f0ff",W*X-2,H*Y+i*5,4,1);q(g,"#a4f0ff",W*X+(i%2?1:-2),H*Y+i*5,1,3);}}al(g,1);
      // o fogo: o calor sobe misturando com os vizinhos e esfria por um desenho de ruído que sobe junto
      const F=this.pira=this.pira||{},w=round(W*.42),l=round(H*.86),f=F[K]=F[K]||(()=>{const c=document.createElement("canvas");c.width=w;c.height=l;const z={c,x:c.getContext("2d"),v:new Float32Array(w*l),n:0,t:0,novo:1},r=rnd(9),M=64;z.im=z.x.createImageData(w,l);
        let R=Float32Array.from({length:M*M},()=>r());for(let e=0;e<5;e++){const o=new Float32Array(M*M);for(let y=0;y<M;y++)for(let x=0;x<M;x++){const i=(a,b)=>R[((y+b+M)%M)*M+(x+a+M)%M];o[y*M+x]=(i(-1,0)+i(1,0)+i(0,-1)+i(0,1)+i(0,0)*2)/6;}R=o;}let a=9,b=-9;for(const v of R){a=min(a,v);b=max(b,v);}z.R=R.map(v=>(v-a)/(b-a));return z;})();
      const PAL=[[22,8,56],[52,22,120],[92,36,190],[128,60,244],[124,100,255],[92,156,255],[108,212,255],[190,248,255],[255,255,255]];
      const passo=()=>{f.n++;const v=f.v,fr=1/(l*.9),R=f.R;for(let X=0;X<w;X++){const u=abs(X-w/2)/(w/2);v[(l-1)*w+X]=u<.6?1.02-(u/.6)**2*.42+.12*sin(f.n*.17+X*.3)*sin(f.n*.07+X*.11):0;}
        for(let y=0;y<l-1;y++){const a=y*w,b=a+w,ry=((y+floor(f.n*.62))&63)*64,ry2=((y*2+floor(f.n*1.1))&63)*64,sb=1-y/l,des=sin(y*.05+f.n*.045)*.8*sb,env=.16+.84*(y/l)**.8;for(let X=1;X<w-1;X++){const u=abs(X-w/2)/(w/2),n=R[ry+(X&63)]*.55+R[ry2+((X*2+17)&63)]*.45,z=u/env,c=v[b+X-1]*(.25+des*.5)+v[b+X]*.5+v[b+X+1]*(.25-des*.5);v[a+X]=max(0,c-fr*(n*n*n*8.6+.24)*(.72+z*z*1.7));}}};
      if(f.novo){f.novo=0;for(let i=0;i<l+20;i++)passo();}if(abs(t-f.t)>.028){f.t=t;passo();passo();}
      const D0=f.im.data;for(let i=0;i<f.v.length;i++){const a=f.v[i],X=i%w,Y=(i/w)|0,k=a*7.9+((X+Y)&1?.22:-.22),c=PAL[max(0,min(8,floor(k)))],o=i*4;D0[o]=c[0];D0[o+1]=c[1];D0[o+2]=c[2];D0[o+3]=a<.1?0:a<.16?((X+Y)&1?255:0):255;}f.x.putImageData(f.im,0,0);g.drawImage(f.c,round(x-w/2),round(b-l+3));
      // lenha na boca do fogo, acesa por baixo
      for(let i=0;i<9;i++){const a=(i-4)/4,X=x+a*W*.115,d=-a*W*.05+(i%2?6:-6),n=16;for(let j=0;j<=n;j++)oval(g,"#0c0820",X+d*j/n,b+4-j/n*H*.055,3,2.6);for(let j=0;j<=n;j++){const v=sin(j*.9+i*2+t*3);oval(g,v>.55?"#8c54f0":i%2?"#2c1c50":"#3c2868",X+d*j/n,b+4-j/n*H*.055,2,1.7);if(v>.8)q(g,"#a4f0ff",X+d*j/n,b+3-j/n*H*.055,2,1);}}
      // as almas: vêm de toda parte em espiral, esticam perto da chama e viram faíscas
      const N=17;for(let i=0;i<N;i++){const vel=.105+(i%4)*.014,n=floor(t*vel+i/N),k=(t*vel+i/N)%1,r=rnd(n*37+i*13),a0=r()*T2,s=i%2?1:-1,yc=b-H*(.2+r()*.14);
        const Pt=z=>{const R=(1-z)**1.25,a=a0+s*z*(2.6+z*2.4);return [x+cos(a)*R*W*.62,yc+sin(a)*R*H*.42+sin(t*2+i+z*9)*R*3];};
        const q1=max(0,(k-.74)/.26),[X,Y]=Pt(k);if(k<.95){const E=H/200*(1.15-q1*.3),L=round((34+q1*16)*E),c1=q1>.35?["#4c1ca0","#8c4cf0","#d4a4ff"]:["#2c4ca4","#5ca4ec","#b8ecff"];
          // alma: gota de luz com cauda dupla que ondula
          for(let cam=0;cam<3;cam++)for(let j=L;j>=0;j-=cam?1:2){const z=k-j*.0036;if(z<0)continue;const [X1,Y1]=Pt(z),[X2,Y2]=Pt(max(0,z-.004)),e=1-j/L,n=hypot(X1-X2,Y1-Y2)||1,nx=-(Y1-Y2)/n,ny=(X1-X2)/n,on=sin(j*.34/E-t*9+i)*(1-e)**1.3*4*E;
            if(cam>0&&j>L*[1,.72,.4][cam])continue;const l1=[4.6,3.1,1.7][cam]*E*(j<3*E?.62+j/(3*E)*.38:e**1.15);if(l1<.4)continue;al(g,min(1,k*7)*[.55*e+.1,.85*e+.1,1][cam]);oval(g,c1[cam],X1+nx*on,Y1+ny*on,l1,l1);
            if(cam===1&&j>L*.25&&j%3===0){const a=(j/L-.25)*7*E;q(g,c1[2],X1+nx*(on+a),Y1+ny*(on+a),1.4,1.4);q(g,c1[1],X1+nx*(on-a),Y1+ny*(on-a),1.4,1.4);}}
          al(g,1);q(g,"#ffffff",X-1,Y-1,2.4*E,2.4*E);}
        else{const u=(k-.95)/.05;for(let j=0;j<12;j++){const a=j/12*T2;al(g,1-u);q(g,j%2?"#ffffff":"#b48cff",X+cos(a)*u*16,Y+sin(a)*u*12-u*12,2,2);}}}al(g,1);
      // cinzas acesas subindo
      for(let i=0;i<30;i++){const k=(t*.42+i/30)%1,X=x+sin(i*2.4+k*5)*W*(.03+k*.13),Y=b-H*.2-k*H*.5;al(g,1-k);q(g,["#a4f0ff","#b48cff","#ffffff"][i%3],X,Y,i%4?1:2,i%4?1:2);}
      for(let k=0;k<3;k++)for(let i=-1;i<5;i++){const L=W*.32,X=((i*L+t*(7+k*4)*(k%2?1:-1)+k*39)%(W+L*2)+W+L*2)%(W+L*2)-L;al(g,.32);nevoa(g,X,H*(.6+k*.12)+sin(t+i)*2,L*.56,3+k,"#6c5cc8");}al(g,1);},
    frente(g,W,H,t){for(let k=0;k<2;k++)for(let i=-1;i<5;i++){const L=W*.36,x=((i*L+t*(14+k*9)*(k%2?-1:1)+k*61)%(W+L*2)+W+L*2)%(W+L*2)-L;al(g,.5);nevoa(g,x,H*(.95+k*.04),L*.58,H*.045,k%2?"#5c4cb4":"#8c80dc");}al(g,1);for(const [x,s] of [[.03,1],[.1,.6],[.9,.6],[.97,1]])chama(g,W*x,H-2,H*.2*s*(.85+.15*sin(t*6+x*9)),t+x*7,s<1?["#5424b4","#8c54ff","#e4d4ff"]:["#2c4cc4","#5cb4ff","#e4fcff"]);}},

  dragon:{plat:["#a06cf0","#4c2494","#1c0c40"],ini:"#e4b4ff",
    fixo(g,W,H,r){const h=H*.56;ceu(g,W,0,h+2,["#0c0424","#180838","#280c54","#3c1474","#542094","#7430b0"]);
      // faixa de poeira de estrelas cortando o céu
      for(let i=0;i<W*3.2;i++){const k=r(),x=k*W,o=(r()+r()+r()-1.5),y=H*(.42-.36*k)+o*H*.17;if(y<h)q(g,["#4c1c84","#6c2ca8","#8c44cc","#b478ec"][floor(r()*4*(1-abs(o)*.6))],x,y,1+(r()<.15),1);}
      estrelas(g,W,h,round(W*.5),r,["#fff","#e4b4ff","#a47cff","#fff"]);for(let i=0;i<8;i++){const x=r()*W,y=r()*h*.8;q(g,"#fff",x-2,y,5,1);q(g,"#fff",x,y-2,1,5);}
      // montanhas em garra e chão com crateras acesas
      relevo(g,W,h+3,serra(h*.97,H*.17,W*.23,17),"#1c0a40","#5c2c9c");relevo(g,W,h+3,serra(h+1,H*.08,W*.12,40),"#10062a","#3c1c70");
      chao(g,W,H,h,["#34186c","#281254","#1c0c40","#12082c"],r,.7);
      for(let i=0;i<9;i++){const k=(i+.5)/9,x=W*((i*.37+.11)%1),y=h+4+k*(H-h)*.9,w=W*(.018+k*.03);oval(g,"#5c2ca4",x,y,w+2,w*.3+1);oval(g,"#0c0420",x,y+.6,w,w*.26);oval(g,"#a048f0",x,y+w*.14,w*.6,w*.1);}},
    vivo(g,W,H,t){const h=H*.56,C=7.2,c=t%C;
      for(let i=0;i<26;i++)if(sin(t*3+i*2.7)>.5)q(g,"#ffffff",(i*67+13)%W,((i*41)%100)/100*h*.8);
      // clarão: três relâmpagos por ciclo, o último é o mais forte
      const raioA=c<.42?c:c>4.5&&c<4.95?c-4.5:c>2.35&&c<2.6?c-2.35:-1,cl=raioA>=0?(floor(raioA*22)%3===1?.35:1)*(1-raioA*1.6):0;
      if(cl>.1){al(g,cl*.5);q(g,"#8c44e0",0,0,W,h);al(g,1);}
      // nebulosa que respira ao fundo
      for(let i=0;i<5;i++){al(g,.2+.1*sin(t*.7+i));nevoa(g,W*(.2+i*.16)+sin(t*.2+i)*8,H*(.36-i*.055),W*.16,H*.07,i%2?"#a044e0":"#5c30c0");}al(g,1);
      // relâmpagos roxos
      if(raioA>=0){const n=floor(t/C)*7+floor(raioA*16)+(c>4?50:c>2?90:0);for(const [x,l] of [[.12,.9],[.88,1],[.5,.55]]){const r=rnd(n*13+x*100),X=W*(x+(r()-.5)*.12),Y=h*l;if(x===.5&&c<4&&c>1)continue;al(g,min(1,cl+.3));raio(g,X,0,X+(r()-.5)*W*.12,Y,n*31+x*10,["#8c3cf0","#ffffff"],10);raio(g,X+4,Y*.35,X+(r()-.5)*W*.3,Y*.8,n*17+x*7,["#6c24c8","#e4b4ff"],7);}al(g,1);}
      // meteoros ao fundo, de três tamanhos, com clarão na queda
      for(let i=0;i<22;i++){const z=i%3,p=[1.5,2.1,2.9][z]*(1+((i*7)%5)*.12),n=floor(t/p+i*.37),k=(t/p+i*.37)%1,r=rnd(n*53+i*11),x0=W*(.1+r()*1.15),y1=h+(H-h)*[.62,.3,.06][z]*(.5+r()*.6),s=[3.8,2.5,1.5][z]*H/130,dx=-y1*.62,X=x0+dx*k/.86,Y=-12+(y1+12)*k/.86;
        if(k<.86){const L=round([38,27,17][z]*H/130);for(let j=L;j>0;j--){const q0=j/L,w=s*2.1*(1-q0)**.8*(.85+.15*sin(j*1.3+t*30));if(w<.5)continue;al(g,1-q0*.55);const X1=X+j*.62+sin(j*.8+t*22+i)*q0*1.4,Y1=Y-j;q(g,q0<.45?"#a044f0":"#6424c0",X1-w/2,Y1,w,1);if(q0<.6)q(g,q0<.25?"#ffe4ff":"#e08cff",X1-w*.25,Y1,w*.5,1);if(j%7===i%7)q(g,"#e4b4ff",X1+w*.8,Y1-2);}al(g,1);
          oval(g,"#e08cff",X,Y,s+1.6,s+1.6);oval(g,"#ffe4ff",X-.6,Y+.8,s+.6,s+.6);oval(g,"#2c1450",X,Y,s,s);oval(g,"#54309c",X-s*.25,Y-s*.2,s*.6,s*.55);if(s>2.2){q(g,"#180830",X+s*.2,Y+s*.1,2,1.4);q(g,"#180830",X-s*.5,Y+s*.4,1,1);}}
        else{const u=(k-.86)/.14,X1=x0+dx;al(g,1-u);oval(g,"#e4b4ff",X1,y1,s*(2+u*5),s*(.7+u*1.4));oval(g,"#ffffff",X1,y1,s*(1.4+u*2),s*.6);for(let j=0;j<8;j++)q(g,j%2?"#fff":"#b45cff",X1+cos(j*.8)*u*s*8,y1-abs(sin(j*.8))*u*s*6+u*u*s*5,2,2);al(g,1);}}},
    frente(g,W,H,t){for(let i=0;i<9;i++){const e=i<5,x=e?i*W*.032-2:W-(i-5)*W*.036+2,L=H*[.27,.18,.12,.08,.05,.27,.18,.11,.06][i],d=e?.22:-.22;for(let j=0;j<L;j++){const w=(1-j/L)*W*.017+1;q(g,"#10062a",x+d*j-w,H-j,w*2,1);q(g,"#5c2ca4",x+d*j-w,H-j,w*.7,1);}if(sin(t*3+i)>0)q(g,"#e4b4ff",x+d*L,H-L,1,3);}
      for(let i=0;i<16;i++){const k=(t*.22+i/16)%1,x=((i*61)%100)/100*W+sin(t*1.5+i)*6,y=H*(1.02-k*.9);al(g,sin(k*PI));q(g,i%3?"#b45cff":"#ffd8ff",x,y,i%4?1:2,i%4?1:2);}al(g,1);}},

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
      relevo(g,W,h+4,x=>h-H*.01-abs(sin(x*.04+2))*H*.035,"#7cb88c","#b8ecb0");chao(g,W,H,h,["#a4dca0","#8ccca0","#78bc9c","#64a494"],r,.5);
      this.arvore(g,W,H,r,h);
      for(let i=0;i<64;i++){const k=r(),x=r()*W,y=h+3+k*(H-h-5);q(g,["#fff","#ff9cc8","#fff09c","#c4a0ff"][floor(r()*4)],x,y,1+k*2,1+k*1.6);}},
    /* a árvore do mundo: tronco de fios torcidos, raízes que abraçam o chão e copa que cobre o céu */
    arvore(g,W,H,r,h){const x=W*.5,b=h+(H-h)*.12,F=[],folhas=[],K=W+"x"+H,luz=(this.luz=this.luz||{})[K]=[];
      const galho=(X,Y,a,L,w,n)=>{const P=round(L);for(let i=0;i<P;i++){const k=i/P,l=w*(1-k*.45);oval(g,"#4c3460",X,Y,l*.5+1,l*.5+1);F.push([X,Y,l]);a+=(r()-.5)*.13;X+=cos(a);Y+=sin(a);}if(n>0){const m=n>2?3:2;for(let i=0;i<m;i++)galho(X,Y,a+(i-(m-1)/2)*(.62+r()*.25),L*(.6+r()*.18),w*.56,n-1);}if(n<3)folhas.push([X,Y]);};
      // raízes
      for(const d of [-1,1])for(let i=0;i<5;i++){let X=x+d*W*.03,Y=b-H*.05+i*1.2;const L=W*(.13+i*.045),gr=H*(.05-i*.005);for(let j=0;j<L;j++){const k=j/L,l=gr*(1-k)**.8+.8;oval(g,"#4c3460",X,Y,l*.5+1,l*.5+1);F.push([X,Y,l]);X+=d*.95;Y+=(.13+i*.02)*(1-k)+sin(k*9+i)*.32;}}
      // tronco: dois fios grossos que se enrolam
      const top=H*.24,lg=k=>W*(.034+.05*(1-k)**3.2+.012*k*k);for(let y=b;y>top;y--){const k=(b-y)/(b-top),w=lg(k),o=sin(k*3)*W*.008;q(g,"#4c3460",x+o-w-1,y,w*2+3,1);for(let X=-w;X<=w;X++){const u=X/w,v=sin(asin(u)*2.6+k*8.5),z=sin(asin(u)*7+k*11);q(g,abs(v)<.16?"#5c4070":u<-.45?(z>.2?"#fff0e4":"#ecccd8"):u<.3?(z>.35?"#ecccd8":"#cca4c4"):(z>.4?"#a47cac":"#80589c"),x+X+o,y);}}
      for(const [d,Y,L,n] of [[-1,.3,.2,3],[1,.29,.2,3],[-1,.25,.27,3],[1,.24,.27,3],[-.35,.22,.13,2],[.35,.22,.13,2]])galho(x+d*W*.022,H*Y,-PI/2+d*(abs(d)<1?1:1.12),W*L*.5,H*.055,n);
      for(const [X,Y,l] of F)oval(g,"#a47cac",X,Y,l*.5,l*.5);for(const [X,Y,l] of F){q(g,"#ecccd8",X-l*.3,Y-l*.35,max(1,l*.35),max(1,l*.3));if(l>3)q(g,"#80589c",X+l*.1,Y+l*.15,l*.3,1);}
      // copa em camadas: sombra, cor e brilho
      const C=[["#5c4c9c","#8c78cc"],["#c45c9c","#f08cc0"],["#3c8c94","#74ccc0"],["#a45cc4","#d494f0"]],T=[];for(const [X,Y] of folhas)for(let i=0;i<2;i++)T.push([X+(r()-.5)*W*.09,min(H*.34,Y)+(r()-.5)*H*.08,H*(.03+r()*.03),floor(r()*4)]);
      for(let i=0;i<46;i++){const a=r()*PI,R=.55+r()*.45;T.push([x+cos(a)*W*.47*R,H*.2-sin(a)*H*.24*R,H*(.04+r()*.04),floor(r()*4)]);}
      const tufo=(X,Y,R,c,p)=>{const n=round(R*R*1.7);for(let i=0;i<n;i++){const a=r()*T2,d=sqrt(r())*R;q(g,p&&r()<.16?"#fff0fa":c,X+cos(a)*d*1.5,Y+sin(a)*d*.8,r()<.5?2:1,1);}};
      for(const [X,Y,R] of T)oval(g,"#44347c",X,Y+R*.5,R*1.5,R*.75);for(const [X,Y,R,c] of T)oval(g,C[c][0],X,Y,R*1.42,R*.76);for(const [X,Y,R,c] of T){tufo(X-R*.2,Y-R*.2,R*.86,C[c][1],0);tufo(X-R*.4,Y-R*.42,R*.42,"#ffd8f0",1);if(r()<.55)luz.push([X+(r()-.5)*R,Y+(r()-.3)*R,r()*T2]);}
      (this.fios=this.fios||{})[K]=T.filter((_,i)=>i%7===0).map(([X,Y,R])=>[X,Y+R*.6,H*(.05+r()*.13)]);},
    vivo(g,W,H,t){const h=H*.54;
      {const K=W+"x"+H,x=W*.5,b=h+(H-h)*.12;
        // seiva de luz subindo pelo tronco e runas que acendem uma a uma
        for(let i=0;i<16;i++){const k=(t*.16+i/16)%1,y=b-k*(b-H*.24),w=W*(.034+.05*(1-k)**3.2);al(g,sin(k*PI));const X=x+sin(k*8.5+i*PI)*w*.8;q(g,i%2?"#fff4a4":"#a4fff0",X-1,y,3,3);q(g,"#fff",X,y+1);}al(g,1);
        const RU=["#.#.#.##.#.#.#.",".#.###.#..#.#.#","##.#.#.#.##..#.","#.###..#.##.#.#"];for(let i=0;i<4;i++){const v=max(0,sin(t*1.1-i*.9)),X=x-3+[-3,4,-2,3][i],Y=b-H*(.07+i*.065);al(g,.25+.75*v);for(let j=0;j<15;j++)if(RU[i][j]==="#")q(g,v>.5?"#ffffff":"#8cf4e4",X+j%3*2,Y+floor(j/3)*1.6,1.6,1.6);if(v>.5){al(g,.16*v);oval(g,"#a4fff0",X+2.5,Y+3,8,7);}}al(g,1);
        for(const [X,Y,L] of this.fios?.[K]||[]){for(let j=0;j<L;j++){const s=sin(j*.12+t*1.2+X)*j*.07;if(j%3<2)q(g,"#c4f4d8",X+s,Y+j);if((j+floor(t*9)+round(X))%13===0)q(g,"#ffffff",X+s-1,Y+j,2,2);}const s=sin(L*.12+t*1.2+X)*L*.07;al(g,.35);oval(g,"#fff4c4",X+s,Y+L,3.4,3.4);al(g,1);oval(g,"#fff8dc",X+s,Y+L,1.4,1.4);}
        for(const [X,Y,f] of this.luz?.[K]||[]){const v=sin(t*1.8+f);if(v>.2){al(g,v);q(g,"#fffbe4",X,Y);if(v>.8){q(g,"#fff",X-1,Y,3,1);q(g,"#fff",X,Y-1,1,3);}}}al(g,1);
        // folhas caindo e raízes que pulsam
        for(let i=0;i<26;i++){const k=(t*.11+i/26)%1,X=W*(.06+((i*37)%88)/100)+sin(t*1.3+i*2)*8+k*12,Y=H*(.16+k*.66),f=sin(t*4+i);al(g,min(1,k*8,(1-k)*5));q(g,["#ffb4dc","#b8ffe4","#fff0a4","#d8b4ff"][i%4],X,Y,f>0?3:2,f>0?1:2);}al(g,1);
        for(const d of [-1,1])for(let i=0;i<9;i++){const k=(t*.22+i/9)%1;al(g,(1-k)*.9);q(g,i%2?"#a4fff0":"#fff4a4",x+d*(W*.05+k*W*.24),b-H*.02+k*H*.05+sin(k*9+i)*1.6,2,1.4);}al(g,1);}
      // cogumelos que brilham
      [[.05,1.2],[.14,.7],[.27,.5],[.74,.55],[.86,.8],[.96,1.25]].forEach(([x,s],i)=>{const X=W*x,Y=h+(H-h)*.14*s,L=H*.13*s,w=H*.085*s*(1+.05*sin(t*2.4+i));q(g,"#fff0dc",X-w*.24,Y-L,w*.48,L);q(g,"#d8b8c8",X+w*.06,Y-L,w*.18,L);for(let j=0;j<w*.8;j++){const l=w*sqrt(max(0,1-(1-j/(w*.8))**2));q(g,i%2?"#a47ce8":"#ff78a8",X-l,Y-L-w*.7+j,l*2,1);q(g,i%2?"#c8a8ff":"#ffa8c8",X-l,Y-L-w*.7+j,l*.7,1);}oval(g,"#fff",X-w*.3,Y-L-w*.3,w*.17,w*.12);oval(g,"#fff",X+w*.35,Y-L-w*.15,w*.14,w*.1);al(g,.22+.14*sin(t*2.4+i));oval(g,"#fff4c4",X,Y-L-w*.2,w*1.6,w*1.2);al(g,1);});
      // estrelas cadentes
      for(let i=0;i<3;i++){const k=(t*.35+i*.33)%1,x=W*(1.05-k*1.3+i*.16),y=H*(.02+k*.3+i*.04);if(k<.8)for(let j=0;j<22;j++){al(g,(1-j/22)*(1-k));q(g,["#fff","#fff4a4","#ff9cc8"][j%3],x+j*1.6,y-j*.5,j<3?2:1,j<3?2:1);}}al(g,1);
      // fadas de luz com rastro
      for(let i=0;i<6;i++){for(let j=11;j>=0;j--){const u=t*.75-j*.045+i*2.1,x=W*(.5+.43*sin(u*.8+i)),y=H*(.34+.2*sin(u*1.7+i*1.3));al(g,(1-j/12)*.9);if(j)q(g,["#ffb8e0","#fff4a4","#b8e8ff"][i%3],x,y,j<4?2:1,j<4?2:1);else{al(g,.3+.15*sin(t*6+i));for(const d of [4,6])for(let z=-d;z<=d;z++){const l=d-abs(z);q(g,"#fff",x-l,y+z,l*2+1,1);}al(g,1);const f=floor(t*12+i)%2;for(const d of [-1,1]){fio(g,"#e8f8ff",x+d,y,x+d*(f?6:4),y-4,2);fio(g,"#b8dcff",x+d,y+1,x+d*(f?5:3),y+3,2);q(g,"#fff",x+d*(f?6:4),y-4);}q(g,["#ff78a8","#ffc040","#5ca8f0"][i%3],x-1,y-2,3,5);q(g,"#fff",x,y-3);}}}al(g,1);},
    frente(g,W,H,t){for(let x=0;x<W;x+=1){const e=1-min(x,W-1-x)/(W*.5),L=H*.03+H*.07*e**3+H*.015*sin(x*.8),d=sin(t*1.6+x*.06)*1.6;for(let j=0;j<L;j++)q(g,j>L*.6?"#a4e8a4":"#5ca884",x+(j/L)**2*d,H-1-j);}
      for(let i=0;i<13;i++){const x=W*((i*.079+.02)%1),e=1-min(x,W-x)/(W*.5),L=H*(.05+.13*e**2.4)+i%3*2,d=sin(t*1.6+i)*2.4,X=x+d,Y=H-L,s=2+e*2.4,c=["#ff78a8","#c4a0ff","#fff09c","#84c8ff"][i%4];for(let j=0;j<L;j++)q(g,"#3c8c6c",x+d*(j/L)**2,H-j,1.4,1);for(let k=0;k<5;k++){const a=k/5*T2+sin(t+i)*.2;oval(g,c,X+cos(a)*s,Y+sin(a)*s*.85,s*.72,s*.6);}oval(g,"#fff8dc",X,Y,s*.55,s*.5);}
      for(let i=0;i<20;i++){const k=(t*.17+i*.05)%1,x=((i*61)%100)/100*W+sin(t*1.3+i)*8,y=H*(1-k*1.05),b=sin(t*5+i*2);al(g,sin(k*PI));q(g,["#fff","#fff4a4","#ffb8e0"][i%3],x,y);if(b>.3){q(g,"#fff",x-2,y,5,1);q(g,"#fff",x,y-2,1,5);}}al(g,1);}}
  };

  /* plataforma de cada mundo, embaixo dos dois lados */
  function plataforma(g,p,C,t,dono,luz){const x=p.x+p.w/2,y=p.y+p.h*.46,rx=p.w*.44,ry=max(4,p.h*.32),e=max(2,p.h*.13);oval(g,"#00000040",x,y+e+2,rx*1.05,ry);oval(g,C[2],x,y+e,rx+1,ry+1);oval(g,C[1],x,y+e-1,rx,ry);oval(g,C[2],x,y,rx+1,ry+1);oval(g,C[0],x,y,rx,ry);aro(g,C[1],x,y,rx*.82,ry*.78,1);
    // selo do dono, girando
    if(dono){for(let k=0;k<2;k++)aro(g,luz,x,y,rx*(k?.5:.94),ry*(k?.48:.9),1.6,(k?-1:1)*t*.5,k?3:4);const n=8;for(let i=0;i<n;i++){const a=i/n*T2+t*.5,b=a+T2*3/8;fio(g,luz,x+cos(a)*rx*.7,y+sin(a)*ry*.68,x+cos(b)*rx*.7,y+sin(b)*ry*.68);}const u=t*.7%1;al(g,1-u);aro(g,luz,x,y,rx*(.95+u*.5),ry*(.95+u*.5),1);al(g,1);}}

  /* junta os quadradinhos e entrega de uma vez (pixel-tela-v8.js) */
  const tela=g=>window.hhTela?window.hhTela(g):g;
  const cache=new Map();
  function fundo(kind,W,H){const k=kind+W+"x"+H;let c=cache.get(k);if(!c){c=document.createElement("canvas");c.width=W;c.height=H;const x=tela(c.getContext("2d"));D[kind].fixo(x,W,H,rnd(kind.length*97+kind.charCodeAt(0)));x.solta?.();if(cache.size>5)cache.delete(cache.keys().next().value);cache.set(k,c);}return c;}
  window.hhDominioCena={
    tem:k=>!!D[k],tipos:Object.keys(D),
    /* a: quanto do mundo já abriu, de 0 a 1 */
    atras(g,kind,W,H,t,side,geo,a){g=tela(g);const d=D[kind];g.clearRect(0,0,W,H);if(!d||a<=0)return;const p=geo[side].plat,cx=p.x+p.w/2,cy=p.y+p.h*.4;g.save();
      if(a<1){const R=a*hypot(W,H)*1.05,b=4;g.beginPath();for(let y=0;y<H;y+=b){const dy=(y-cy)*1.25,w=sqrt(max(0,R*R-dy*dy));if(!w)continue;const j=sin(y*1.9+t*30)*R*.05+((y*7)%3)*b;g.rect(round((cx-w-j)/b)*b,y,round((w*2+j*2)/b)*b,b);}g.clip();}
      g.drawImage(fundo(kind,W,H),0,0);d.vivo(g,W,H,t,geo);g.globalAlpha=1;for(const s of ["foe","me"])plataforma(g,geo[s].plat,d.plat,t,s===side,d.ini);g.restore();g.globalAlpha=1;
      if(a<1){const R=a*hypot(W,H)*1.05;for(let i=0;i<110;i++){const k=i/110*T2,j=((i*37)%9)-4;q(g,i%3?d.ini:"#ffffff",cx+cos(k)*(R+j),cy+sin(k)*(R+j)*.8,2+i%3,2);}}},
    frente(g,kind,W,H,t,side,geo,a){g=tela(g);const d=D[kind];if(!d||a<.75)return;g.save();if(a<1){const s=(1-a)*4;g.translate(0,round(H*.35*s));}d.frente(g,W,H,t,side,geo);g.restore();g.globalAlpha=1;}
  };
})();
