/* ============================================================
   V8 — Cena do Z-Move (canvas em pixels, na ficha e na Arena)
   1. o cristal sobe girando e um Z de energia é riscado no ar;
   2. o Z se fecha no Pokémon e o corpo dele acende;
   3. o golpe do tipo: 18 ataques diferentes, um para cada cristal;
   4. a explosão, com a cor do tipo, e um Z queimado no alvo.
   Com "reduzir movimento"/Modo Leve não há cena.
   API: hhZFx.play(stage,{user,target,type,title}) → {hit,end} em ms
        hhZFx.equip(stage,{user,type})
   ============================================================ */
(function(){
  "use strict";
  const calm=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const R=(a,b)=>a+Math.random()*(b-a),cl=v=>Math.max(0,Math.min(1,v)),seg=(t,a,b)=>cl((t-a)/(b-a)),out=t=>1-Math.pow(1-t,3),inn=t=>t*t*t,io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,mix=(a,b,t)=>a+(b-a)*t,TAU=6.2832;
  const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
  /* contorno, escuro, médio, claro, brilho */
  const PAL={Normal:["#3a3a30","#8a8a76","#c9c9b4","#f0f0e2","#ffffff"],Fire:["#4a0c04","#c22c0c","#ff6a1f","#ffb23a","#fff0a8"],Water:["#08245e","#1a5cc4","#3f98ff","#8cd0ff","#eefaff"],Electric:["#5a4000","#d09a08","#ffd52e","#fff17a","#ffffff"],
    Grass:["#0f3a1a","#2a8a3a","#55c04e","#a2e670","#f2ffd0"],Ice:["#174e6e","#3f9cc4","#84d8f2","#c8f5ff","#ffffff"],Fighting:["#450c0e","#a82420","#e2503a","#ff9a68","#ffe8d0"],Poison:["#2c0e40","#782c98","#ae58d0","#dc9cf2","#fbe6ff"],
    Ground:["#3a200a","#8e581e","#cf9040","#f2c878","#fff4cc"],Flying:["#2a2e74","#6272cc","#96aaf4","#cedcff","#ffffff"],Psychic:["#5a0e34","#cc3472","#fa6a9e","#ffaccc","#ffeef6"],Bug:["#2e3c08","#769018","#aac830","#dcec6c","#fdffd6"],
    Rock:["#34280f","#7c6430","#ae9450","#dcc686","#faf0cc"],Ghost:["#180e3c","#503690","#7c5cc8","#b294f2","#f0e6ff"],Dragon:["#160c58","#4230cc","#6e58f6","#a49cff","#ecedff"],Dark:["#0c0812","#2e2440","#5c4c74","#9886b0","#e2d6f2"],
    Steel:["#242e3c","#667a90","#9aacbe","#d0dce8","#ffffff"],Fairy:["#5e1444","#d8589c","#f890c4","#ffc2e0","#fff4fa"]};
  const GOLD=["#4a2a04","#b07510","#ffc93a","#ffe98a","#fffbe0"];
  const nt=t=>{try{t=normalizeTypeName(t)||t;}catch(e){}return PAL[t]?t:"Normal";};
  const gems={};const gem=t=>{if(!gems[t]){gems[t]=new Image();gems[t].src=`assets/items/z/${t.toLowerCase()}.png?v=1`;}return gems[t];};

  /* ---------- Pincéis ---------- */
  const px=(c,x,y,col,a=1,w=1,h=1)=>{if(a<=0)return;c.globalAlpha=Math.min(1,a);c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
  function disc(c,x,y,rx,col,a=1,ry=rx){if(a<=0||rx<.5||ry<.5)return;c.globalAlpha=Math.min(1,a);c.fillStyle=col;const n=Math.round(ry);for(let j=-n;j<=n;j++){const w=rx*Math.sqrt(Math.max(0,1-(j/ry)*(j/ry)));c.fillRect(Math.round(x-w),Math.round(y)+j,Math.max(1,Math.round(w*2)),1);}}
  function ring(c,x,y,rx,ry,col,a=1,w=1,from=0,to=TAU){if(a<=0||rx<1)return;c.globalAlpha=Math.min(1,a);c.fillStyle=col;const n=Math.max(12,Math.round((rx+ry)*2.3*(to-from)/TAU));for(let i=0;i<n;i++){const u=from+(to-from)*i/n;c.fillRect(Math.round(x+Math.cos(u)*rx),Math.round(y+Math.sin(u)*ry),w,w);}}
  function line(c,x0,y0,x1,y1,col,a=1,w=1){if(a<=0)return;c.globalAlpha=Math.min(1,a);c.fillStyle=col;const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)c.fillRect(Math.round(x0+(x1-x0)*i/n-(w-1)/2),Math.round(y0+(y1-y0)*i/n-(w-1)/2),w,w);}
  function poly(c,p,col,a=1){if(a<=0)return;c.globalAlpha=Math.min(1,a);c.fillStyle=col;let t=1e9,b=-1e9;for(const q of p){t=Math.min(t,q[1]);b=Math.max(b,q[1]);}t=Math.max(0,Math.floor(t));b=Math.min(c.canvas.height-1,Math.ceil(b));
    for(let y=t;y<=b;y++){const xs=[],yy=y+.5;for(let i=0;i<p.length;i++){const m=p[i],n=p[(i+1)%p.length];if((m[1]<=yy&&n[1]>yy)||(n[1]<=yy&&m[1]>yy))xs.push(m[0]+(yy-m[1])/(n[1]-m[1])*(n[0]-m[0]));}xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2){const x=Math.round(xs[i]),w=Math.round(xs[i+1])-x;if(w>0)c.fillRect(x,y,w,1);}}}
  function star(c,x,y,r,r2,rot,col,a=1,n=5){poly(c,Array.from({length:n*2},(_,i)=>{const u=rot+i/(n*2)*TAU,q=i%2?r2:r;return [x+Math.cos(u)*q,y+Math.sin(u)*q];}),col,a);}
  function glint(c,x,y,r,a=1,col="#fff"){r=Math.round(r);if(r<1)return;px(c,x-r,y,col,a,r*2+1,1);px(c,x,y-r,col,a,1,r*2+1);if(r>2)px(c,x-1,y-1,col,a,3,3);}
  function bolt(c,x0,y0,x1,y1,P,seed,w=2,amp=.16){const n=9,L=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/L,ny=(x1-x0)/L,pt=Array.from({length:n+1},(_,i)=>{const u=i/n,o=i&&i<n?(hash(seed+i*3.7)-.5)*L*amp*2:0;return [mix(x0,x1,u)+nx*o,mix(y0,y1,u)+ny*o];});
    for(const [col,ww,a] of[[P[1],w+2,.55],[P[2],w,1],[P[4],Math.max(1,w-2),1]])for(let i=0;i<n;i++)line(c,pt[i][0],pt[i][1],pt[i+1][0],pt[i+1][1],col,a,ww);}
  /* esfera sombreada com três tons e brilho */
  function ball(c,x,y,r,P,a=1){disc(c,x,y,r,P[1],a);disc(c,x-r*.1,y-r*.12,r*.82,P[2],a);disc(c,x-r*.24,y-r*.28,r*.5,P[3],a);disc(c,x-r*.34,y-r*.4,r*.2,P[4],a);}
  /* Z riscado: três traços, k = quanto já foi desenhado */
  const ZP=[[-1,-1],[1,-1],[-1,1],[1,1]];
  function zed(c,x,y,s,k,P,a,t,rough=1){
    const seg3=[[0,1],[1,2],[2,3]];
    for(const [col,w,al] of[[P[0],9,.8],[P[2],6,1],[P[3],4,1],[P[4],2,1]])seg3.forEach(([i,j],n)=>{const u=cl(k*3-n);if(u<=0)return;const m=ZP[i],q=ZP[j],L=26;for(let e=0;e<L*u;e++){const v=e/L,o=(hash(e*1.7+n*9+Math.floor(t/60))-.5)*2.4*rough;px(c,x+mix(m[0],q[0],v)*s*.78+o,y+mix(m[1],q[1],v)*s*.8+o*.6,col,al*a,Math.max(1,w*s/42),Math.max(1,w*s/42));}});
  }

  /* ---------- Os 18 ataques ----------
     o = {c,u,t,A,B,P,W,H,S,add,dir}: u vai de 0 a 1 até o impacto; A ataca, B é o alvo; S é o tamanho do alvo */
  const path=(o,u,h=.25)=>({x:mix(o.A.x,o.B.x,u),y:mix(o.A.y,o.B.y,u)-Math.sin(u*Math.PI)*h*Math.hypot(o.B.x-o.A.x,o.B.y-o.A.y)});
  const ATK={
    Normal(o){ // corrida que dá duas voltas no alvo e entra de frente
      const {c,u,t,A,B,P,S,add}=o,at=v=>{if(v<.3)return path(o,io(v/.3)*.7,.05);if(v<.8){const q=(v-.3)/.5,a=Math.PI+q*TAU*2;return {x:B.x+Math.cos(a)*S*(1.15-.2*q),y:B.y+Math.sin(a)*S*.5};}const q=inn((v-.8)/.2),s=at(.7999);return {x:mix(s.x,B.x,q),y:mix(s.y,B.y,q)};};
      for(let i=16;i>=0;i--){const v=u-i*.012;if(v<0)continue;const p=at(v);disc(c,p.x,p.y,S*.34*(1-i/19),i>9?P[1]:i>4?P[2]:P[3],1-i/20);}const p=at(u);ring(c,p.x,p.y,S*.5,S*.5,GOLD[3],.8,2,t/60,t/60+4);star(c,p.x,p.y,S*.56,S*.22,t/70,P[4],1,4);if(Math.random()<.7)add({x:p.x,y:p.y,vx:R(-1,1),vy:R(-1,.4),c:P[3],z:2,n:18});},
    Fire(o){ // esfera de fogo cresce sobre o Pokémon e é arremessada
      const {c,u,t,A,B,P,S,add}=o,g=out(cl(u/.45)),f=inn(cl((u-.5)/.5)),r=S*(.12+.5*g),x=mix(A.x,B.x,f),y=mix(A.y-S*.75,B.y,f);
      for(let i=0;i<20;i++){const a=i/20*TAU+t/300,l=r*(1.12+.3*hash(i+Math.floor(t/70)));poly(c,[[x+Math.cos(a-.17)*r*.9,y+Math.sin(a-.17)*r*.9],[x+Math.cos(a)*l-(B.x-A.x)*f*.05,y+Math.sin(a)*l-r*.22],[x+Math.cos(a+.17)*r*.9,y+Math.sin(a+.17)*r*.9]],i%2?P[1]:P[2],.95);}
      ball(c,x,y,r,P);for(let i=0;i<4;i++)ring(c,x,y,r*(.35+.18*i),r*(.35+.18*i)*.5,i%2?P[4]:P[1],.55,1,t/160+i,t/160+i+2);for(let i=0;i<3;i++)add({x:x+R(-r,r),y:y+R(-r,r),vx:R(-.8,.8),vy:R(-2,-.4),c:P[2+Math.floor(R(0,3))],z:R(0,1)<.4?3:2,n:24});
      if(u<.5)for(let i=0;i<8;i++){const q=(t/500+i/8)%1,a=i*2.4;px(c,x+Math.cos(a)*S*1.4*(1-q),y+Math.sin(a)*S*1.1*(1-q),P[3],q,2,2);}},
    Water(o){ // redemoinho que sobe do chão e engole o alvo
      const {c,u,t,B,P,S,add}=o,h=S*2.1*out(cl(u/.75)),base=B.y+S*.55;for(let i=0;i<30;i++){const v=i/30;if(v*S*2.1>h)break;const y=base-v*S*2.1,w=S*(.38+.62*v)*(1+.08*Math.sin(t/90+i)),x=B.x+Math.sin(t/260+v*4)*S*.1;disc(c,x,y,w,i%3?P[1]:P[2],.5,S*.07);ring(c,x,y,w,w*.22,P[3],.95,2,t/120+i*.7,t/120+i*.7+2.4);ring(c,x,y,w*.82,w*.18,P[4],.9,1,t/100+i*.7+3,t/100+i*.7+4.1);}
      for(let i=0;i<3;i++)add({x:B.x+R(-S,S),y:base-R(0,h),vx:R(-1.6,1.6),vy:R(-2.2,0),g:.12,c:P[3],z:2,n:24});},
    Electric(o){ // esfera elétrica no alto, depois uma chuva de raios
      const {c,u,t,A,B,P,S,add}=o,k=Math.floor(t/55),g=out(cl(u/.4)),x=mix(A.x,B.x,io(cl((u-.25)/.3))),y=Math.max(S*.55,Math.min(A.y,B.y)-S*1.25),r=S*(.1+.36*g);for(let i=0;i<7;i++){const a=hash(k+i)*TAU,l=r*(1.5+hash(k*2+i));bolt(c,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,x+Math.cos(a)*l,y+Math.sin(a)*l,P,k+i*7,1,.2);}ball(c,x,y,r,P);
      if(u<.45)bolt(c,A.x,A.y-S*.2,x,y+r,P,k,2);if(u>.55)for(let i=0;i<Math.ceil((u-.55)*9);i++){const ex=B.x+(hash(k+i*5)-.5)*S*1.3;bolt(c,x+(hash(i+k)-.5)*r,y+r*.6,ex,B.y+S*.45,P,k*3+i*11,i?2:4);add({x:ex,y:B.y+S*.45,vx:R(-2,2),vy:R(-2.6,-.6),g:.16,c:P[3],z:2,n:16});}},
    Grass(o){ // jardim corre pelo chão e uma flor gigante se abre no alvo
      const {c,u,t,A,B,P,S,add}=o,n=26;for(let i=0;i<n;i++){const v=i/n,k=out(cl((u*1.7-v)*4));if(k<=0)continue;const x=mix(A.x,B.x,v)+(hash(i)-.5)*S*.5,y=mix(A.y,B.y,v)+S*.5+(hash(i+9)-.5)*S*.24,h=S*.24*k*(.7+hash(i+3)*.6);line(c,x,y,x,y-h,P[1],1,2);for(let q=0;q<5;q++){const a=q/5*TAU+i;disc(c,x+Math.cos(a)*h*.3,y-h+Math.sin(a)*h*.3,h*.2,["#ff8ac8","#ffd84a","#ffffff","#c79bff"][i%4],1);}disc(c,x,y-h,h*.16,"#ffe98a");}
      const k=out(cl((u-.45)/.5));if(k>0){const y=B.y+S*.1;for(let L=0;L<3;L++)for(let q=0;q<9;q++){const a=q/9*TAU+L*.35+t/2400,l=S*(1.05-L*.25)*k,w=.3-.03*L;poly(c,[[B.x,y],[B.x+Math.cos(a-w)*l*.7,y+Math.sin(a-w)*l*.44],[B.x+Math.cos(a)*l,y+Math.sin(a)*l*.62],[B.x+Math.cos(a+w)*l*.7,y+Math.sin(a+w)*l*.44]],[["#a02c74","#c23c8c"],["#ff6fb8","#ff8cc8"],["#ffb8dc","#ffd0e8"]][L][q%2]);}ball(c,B.x,y,S*.22*k,["","#c98a10","#ffcf3a","#ffee8a","#fff"]);}
      add({x:mix(A.x,B.x,cl(u))+R(-S,S)*.6,y:B.y+R(-S,S)*.5,vx:R(-.6,.6),vy:R(-1.4,-.3),c:["#ff9bd0",P[3],P[2]][Math.floor(R(0,3))],z:2,n:32});},
    Ice(o){ // geada corre pelo chão e um cristal gigante fecha o alvo
      const {c,u,t,A,B,P,S,add}=o;const sp=(x,y,h,w,l)=>{poly(c,[[x-w,y],[x-w*.6+l*.6,y-h*.7],[x+l,y-h],[x+w*.6+l*.6,y-h*.62],[x+w,y]],P[1]);poly(c,[[x-w*.7,y],[x-w*.4+l*.6,y-h*.68],[x+l,y-h],[x,y]],P[3]);poly(c,[[x,y],[x+l,y-h],[x+w*.4+l*.5,y-h*.6],[x+w*.6,y]],P[2]);line(c,x-w*.3+l*.3,y-h*.15,x-w*.1+l*.8,y-h*.72,P[4],.9);};
      for(let i=0;i<13;i++){const v=i/13,k=out(cl((u*1.9-v)*5));if(k>0)sp(mix(A.x,B.x,v)+(hash(i)-.5)*S*.3,mix(A.y,B.y,v)+S*.58,S*(.25+.4*v)*k*(.7+hash(i+4)*.5),S*.09,(hash(i+7)-.5)*S*.2);}
      const k=out(cl((u-.52)/.34));if(k>0)[[-.62,1.15,.2,-.3],[.6,1.2,.21,.3],[-.3,1.7,.25,-.12],[.32,1.6,.24,.14],[0,2.15,.34,0]].forEach(([dx,h,w,l])=>sp(B.x+dx*S,B.y+S*.66,S*h*k,S*w,l*S));
      add({x:B.x+R(-S,S)*1.2,y:B.y-R(0,S)*1.4,vx:R(-.5,.5),vy:R(.2,1),c:P[4],z:R(0,1)<.3?2:1,n:34});},
    Fighting(o){ // rajada de punhos de energia
      const {c,u,t,A,B,P,S,add}=o;const fist=(x,y,s,a,d)=>{const D=(dx,dy,r,col,q=1)=>disc(c,x+dx*s*d,y+dy*s,r*s,col,a,r*s*q),K=[[.34,-.42],[.44,-.15],[.44,.13],[.34,.4]];
        poly(c,[[x-1.15*s*d,y-.34*s],[x,y-.46*s],[x,y+.46*s],[x-1.15*s*d,y+.34*s]],P[0],a);D(-.05,0,.66,P[0]);K.forEach(k=>D(k[0],k[1],.26,P[0]));
        poly(c,[[x-1.1*s*d,y-.25*s],[x,y-.36*s],[x,y+.36*s],[x-1.1*s*d,y+.25*s]],P[1],a);D(-.06,0,.56,P[2]);D(-.16,-.2,.3,P[3]);K.forEach((k,n)=>{D(k[0],k[1],.19,P[2]);D(k[0]+.03,k[1]-.05,.11,n<3?P[3]:P[2]);});
        poly(c,[[x-.3*s*d,y+.1*s],[x+.24*s*d,y+.02*s],[x+.28*s*d,y+.2*s],[x-.24*s*d,y+.32*s]],P[1],a);px(c,x+(d>0?.02:-.3)*s,y+.06*s,P[3],a,.26*s,.07*s);px(c,x+.34*s*d-1,y-.48*s,P[4],a,2,2);};
      const d=B.x>=A.x?1:-1;for(let i=0;i<22;i++){const s0=i*.036,v=(u-s0)/.2;if(v<0||v>1)continue;const ex=B.x+(hash(i)-.5)*S*1.1,ey=B.y+(hash(i+5)-.5)*S*1.1,k=inn(v)*.4+v*.6,x=mix(A.x,ex,k),y=mix(A.y+(hash(i+8)-.5)*S*.9,ey,k);for(let j=1;j<5;j++)px(c,x-d*j*S*.13-(d>0?S*.1:0),y-S*.05+(hash(i+j)-.5)*S*.2,P[3],.6-j*.1,S*.12,2);fist(x,y,S*(.32+.14*hash(i+2)),1,d);if(v>.9){star(c,ex,ey,S*.36,S*.14,i,P[4],1,6);star(c,ex,ey,S*.24,S*.1,i+.4,P[3],1,6);add({x:ex,y:ey,vx:R(-3,3),vy:R(-3,2),c:P[3],z:2,n:12});}}
      if(u>.86){const k=inn((u-.86)/.14);fist(mix(A.x,B.x,k),mix(A.y,B.y,k),S*1.05,1,d);}},
    Poison(o){ // o chão vira um poço e chove ácido
      const {c,u,t,B,P,S,add}=o,k=out(cl(u/.4)),y=B.y+S*.58;for(let i=5;i>0;i--)disc(c,B.x,y,S*1.5*k*i/5,[P[1],P[0]][i%2],.9,S*.4*k*i/5);for(let i=0;i<4;i++)ring(c,B.x,y,S*1.35*k*(1-i*.22),S*.36*k*(1-i*.22),P[3],.8,2,-t/220+i*1.4,-t/220+i*1.4+3);
      for(let i=0;i<9;i++){const q=(t/700+hash(i))%1,x=B.x+(hash(i+3)-.5)*S*2.2*k,r=S*.12*Math.sin(q*3.14);ring(c,x,y-q*S*.3,r,r,P[3],k);px(c,x-r*.4,y-q*S*.3-r*.4,P[4],k,2,2);}
      if(u>.25)for(let i=0;i<20;i++){const q=(t/420+hash(i*3))%1,x=B.x+(hash(i+20)-.5)*S*2.4,yy=mix(-10,y,q);line(c,x+4*(1-q),yy-S*.16,x,yy,P[2],.95,2);px(c,x-1,yy,P[4],1,3,3);if(q>.94)add({x,y,vx:R(-1.4,1.4),vy:R(-2,-.6),g:.16,c:P[3],z:2,n:14});}},
    Ground(o){ // uma fenda corre até o alvo e lajes de terra se levantam
      const {c,u,t,A,B,P,S,add}=o,k=cl(u/.55),n=22,gy=v=>mix(A.y,B.y,v)+S*.6;let lx=A.x,ly=gy(0);for(let i=1;i<=n*k;i++){const v=i/n,x=mix(A.x,B.x,v),y=gy(v)+(hash(i)-.5)*S*.2,w=2+Math.round(4*v);line(c,lx,ly,x,y,P[0],1,w+4);line(c,lx,ly,x,y,"#ff7a1a",1,w);line(c,lx,ly,x,y,"#ffe07a",1,Math.max(1,w-3));lx=x;ly=y;}
      if(k<1)add({x:lx,y:ly,vx:R(-1.6,1.6),vy:R(-3,-1),g:.2,c:P[2],z:3,n:22});const q=out(cl((u-.5)/.42));if(q>0)for(let i=0;i<9;i++){const a=(i/8-.5)*2,h=S*(1.5-Math.abs(a)*.55)*q*(.85+.3*hash(i)),x=B.x+a*S*.95,y=B.y+S*.72+Math.abs(a)*-S*.05,w=S*.17,l=a*S*.22;poly(c,[[x-w,y],[x-w*.7+l,y-h*.94],[x+w*.3+l,y-h],[x+w,y]],P[0]);poly(c,[[x-w*.8,y],[x-w*.55+l,y-h*.9],[x+l*.9,y-h*.93],[x,y]],P[3]);poly(c,[[x,y],[x+l*.9,y-h*.93],[x+w*.2+l,y-h*.94],[x+w*.8,y]],P[1]);}
      if(q>0)add({x:B.x+R(-S,S),y:B.y+S*.5,vx:R(-2,2),vy:R(-4,-1.4),g:.2,c:["#ff9a3a",P[3],P[1]][Math.floor(R(0,3))],z:3,n:26});},
    Flying(o){ // sobe até sumir e desce num mergulho com asas de vento
      const {c,u,t,A,B,P,S,add}=o;if(u<.38){const k=inn(u/.38),y=mix(A.y,-S,k);for(let i=0;i<9;i++)ring(c,A.x,mix(A.y+S*.4,y,i/9),S*.4*(1-i/12),S*.12,P[3],.8-i*.06,2,t/90+i,t/90+i+3.6);wing(A.x,y,S*.6,-1.57);}
      else{const k=Math.pow((u-.38)/.62,1.5),x0=B.x-(B.x>=A.x?1:-1)*S*3.4,y0=-S*.5,x=mix(x0,B.x,k),y=mix(y0,B.y,k);for(let i=1;i<16;i++){const v=k-i*.03;if(v<0)break;disc(c,mix(x0,B.x,v),mix(y0,B.y,v),S*.3*(1-i/17),i>8?P[1]:P[2],.75-i*.04);}for(let i=0;i<3;i++){const v=cl(k-.12-i*.13);ring(c,mix(x0,B.x,v),mix(y0,B.y,v),S*(.35+i*.18),S*(.16+i*.07),P[4],.8,2);}wing(x,y,S*.72,Math.atan2(B.y-y0,B.x-x0));ball(c,x,y,S*.24,P);ring(c,B.x,B.y+S*.6,S*(1.3-k*.7),S*.28*(1.3-k*.7),P[3],k,2);}
      function wing(x,y,s,a){for(const d of[-1,1])for(let j=0;j<4;j++){const b=a+Math.PI-d*(.5+j*.3),l=s*(1.5-j*.24);poly(c,[[x,y],[x+Math.cos(b-.1)*l*.6,y+Math.sin(b-.1)*l*.6],[x+Math.cos(b)*l,y+Math.sin(b)*l],[x+Math.cos(b+.14)*l*.5,y+Math.sin(b+.14)*l*.5]],j%2?P[2]:P[3],.95);}add({x,y,vx:R(-1,1),vy:R(-1,1),c:P[4],z:2,n:18});}},
    Psychic(o){ // o espaço vira espelhos em volta do alvo, que racham
      const {c,u,t,A,B,P,S}=o;for(let i=0;i<6;i++){const q=(u*2.6-i*.16);if(q<0||q>1)continue;const p=path(o,q,.05);ring(c,p.x,p.y,S*(.2+q*.5),S*(.34+q*.62),P[i%2?3:2],1-q*.3,2);}
      const k=out(cl((u-.3)/.35)),cr=cl((u-.72)/.28);if(k>0)for(let i=0;i<12;i++){const a=i/12*TAU+t/1500+cr*1.4,rr=S*(2.2-1.05*k)*(1-cr*.12),x=B.x+Math.cos(a)*rr,y=B.y+Math.sin(a)*rr*.66,w=S*.2,h=S*.44,s=Math.max(.2,Math.abs(Math.cos(a*.5+t/600)));poly(c,[[x-w*s,y-h*.7],[x+w*s,y-h],[x+w*s,y+h*.7],[x-w*s,y+h]],P[1],k);poly(c,[[x-w*s*.8,y-h*.6],[x+w*s*.8,y-h*.86],[x+w*s*.8,y+h*.6],[x-w*s*.8,y+h*.86]],i%2?P[3]:P[2],k*.9);line(c,x-w*s*.5,y+h*.3,x+w*s*.4,y-h*.5,P[4],k,2);if(cr>0){line(c,x,y,x+w*s*(hash(i)-.5)*2*cr,y-h*.8*cr,"#fff",1);line(c,x,y,x-w*s*cr,y+h*.6*cr,"#fff",1);line(c,x,y,x+w*s*cr,y+h*.2*cr,"#fff",1);}}
      if(k>0)for(let i=0;i<4;i++)ring(c,B.x,B.y,S*(.3+((t/600+i/4)%1)*.9),S*(.3+((t/600+i/4)%1)*.7),P[3],k*(1-((t/600+i/4)%1)),1);},
    Bug(o){ // fios de seda laçam o alvo, giram e batem no chão
      const {c,u,t,A,B,P,S,add}=o,k=out(cl(u/.42)),sw=cl((u-.5)/.5),lift=Math.sin(Math.min(1,sw*1.25)*Math.PI)*S*1.25*(sw<.8?1:0),cx=B.x+Math.sin(sw*TAU*1.5)*S*.7*(1-sw),cy=B.y-lift;
      for(let i=0;i<7;i++){const o2=(i-3)*S*.12;let lx=A.x,ly=A.y;for(let j=1;j<=20*k;j++){const v=j/20,x=mix(A.x,cx,v),y=mix(A.y,cy,v)+o2*Math.sin(v*3.14)+Math.sin(v*9+t/120+i)*S*.06-Math.sin(v*3.14)*S*.35;line(c,lx,ly,x,y,i%2?P[4]:P[3],.95,i===3?2:1);lx=x;ly=y;}}
      if(u>.3){const w=cl((u-.3)/.25);for(let i=0;i<13*w;i++){const v=i/13-.5;ring(c,cx,cy+v*S*1.5,S*.6*Math.sqrt(1-v*v*3.2>0?1-v*v*3.2:.02),S*.13,i%3?P[4]:P[2],1,2,t/80+i,t/80+i+4.6);}disc(c,cx,cy,S*.52,P[3],.35*w,S*.7);}
      if(Math.random()<.6)add({x:cx+R(-S,S)*.6,y:cy+R(-S,S)*.6,vx:R(-1,1),vy:R(-1,1),c:P[4],z:1,n:24});},
    Rock(o){ // pedaços se juntam num rochedo no céu, que desaba
      const {c,u,t,B,P,S,add}=o,k=out(cl(u/.6)),f=inn(cl((u-.68)/.32)),r=S*(.25+.72*k),x=B.x+(u>.6&&f===0?Math.sin(t/20)*2:0),y=mix(Math.max(r*.35,B.y-S*2.1),B.y-S*.2,f);
      for(let i=0;i<18;i++){const q=cl(u*2.4-hash(i));if(q>=1||q<=0)continue;const a=hash(i+4)*TAU,d=(1-out(q))*S*3;poly(c,Array.from({length:5},(_,j)=>{const b=j/5*TAU+i+t/300;return [x+Math.cos(a)*d+Math.cos(b)*S*.13,y+Math.sin(a)*d+Math.sin(b)*S*.13];}),i%2?P[2]:P[1]);}
      const sh=(m,dx,dy)=>Array.from({length:11},(_,i)=>{const a=i/11*TAU+.3,q=r*m*(.86+.2*hash(i+2));return [x+dx+Math.cos(a)*q,y+dy+Math.sin(a)*q];});poly(c,sh(1.06,0,0),P[0]);poly(c,sh(.98,0,0),P[1]);poly(c,sh(.8,-r*.1,-r*.12),P[2]);poly(c,sh(.46,-r*.24,-r*.3),P[3]);for(let i=0;i<5;i++){const a=hash(i+30)*TAU;line(c,x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.2,x+Math.cos(a+.4)*r*.7,y+Math.sin(a+.4)*r*.7,P[0],.8,2);}
      disc(c,B.x,B.y+S*.62,S*(.3+.8*Math.max(k*.5,f)),"#0a0a14",.4,S*.2);if(f>0)for(let i=0;i<8;i++)line(c,x+(hash(i)-.5)*r*2,y-r-S*.2-hash(i+3)*S,x+(hash(i)-.5)*r*2,y-r*.7,P[4],.5,2);if(u>.6)add({x:x+R(-r,r),y:y+r*.6,vx:R(-.5,.5),vy:R(0,1),g:.15,c:P[2],z:2,n:22});},
    Ghost(o){ // mãos de sombra saem do chão e se fecham
      const {c,u,t,B,P,S,add}=o,k=out(cl(u/.6)),cl2=io(cl((u-.62)/.38)),y=B.y+S*.66;disc(c,B.x,y,S*1.5*k,P[0],.9,S*.36*k);ring(c,B.x,y,S*1.5*k,S*.36*k,P[3],.8,2);
      for(let i=0;i<9;i++){const a=i/9*TAU+.2,bx=B.x+Math.cos(a)*S*1.25,by=y+Math.sin(a)*S*.28,h=S*(1.35+.35*hash(i))*k,tx=mix(bx+Math.sin(t/230+i)*S*.14,B.x+Math.cos(a)*S*.2,cl2),ty=mix(by-h,B.y-S*.3,cl2);let lx=bx,ly=by;for(let j=1;j<=12;j++){const v=j/12,x=mix(bx,tx,v)+Math.sin(v*4+t/200+i)*S*.08*(1-cl2),yy=mix(by,ty,v)-Math.sin(v*3.14)*S*.2;line(c,lx,ly,x,yy,P[0],1,Math.round(S*.17*(1-v*.35)));line(c,lx,ly,x,yy,P[1],1,Math.round(S*.11*(1-v*.35)));lx=x;ly=yy;}for(let f=-2;f<=2;f++){const b=Math.atan2(B.y-ly,B.x-lx)*cl2+(-1.57)*(1-cl2)+f*.38;line(c,lx,ly,lx+Math.cos(b)*S*.3,ly+Math.sin(b)*S*.3,P[1],1,3);px(c,lx+Math.cos(b)*S*.3,ly+Math.sin(b)*S*.3,P[4],1,2,2);}}
      if(u>.5)for(const d of[-1,1]){const e=cl((u-.5)*4);disc(c,B.x+d*S*.28,B.y-S*1.25,S*.13*e,"#ff4a6a",e,S*.07*e);px(c,B.x+d*S*.28-1,B.y-S*1.25-1,"#fff",e,2,2);}add({x:B.x+R(-S,S)*1.3,y,vx:R(-.3,.3),vy:R(-1.8,-.5),c:P[Math.random()<.5?2:3],z:2,n:32});},
    Dragon(o){ // um dragão de energia serpenteia até o alvo
      const {c,u,t,A,B,P,S,add}=o,at=v=>{const L=Math.hypot(B.x-A.x,B.y-A.y)||S*2,x=mix(A.x,B.x,v),y=mix(A.y,B.y,v),w=Math.sin(v*TAU*1.35+.4)*L*.26*(1-v*.8)*Math.min(1,v*5);return {x:x+(B.y-A.y)/L*w*.6,y:y-w-Math.sin(v*3.14)*S*.35};};const hd=io(u);
      for(let i=34;i>0;i--){const v=hd-i*.017;if(v<0)continue;const p=at(v),r=S*.26*Math.sin(cl(1-i/36)*1.57);disc(c,p.x,p.y,r+1.5,P[0],1);disc(c,p.x,p.y,r,i%4<2?P[1]:P[2],1);px(c,p.x-r*.3,p.y-r*.6,P[3],1,r*.7,2);if(i%5===0)poly(c,[[p.x-r*.6,p.y-r*.7],[p.x,p.y-r*1.9],[p.x+r*.6,p.y-r*.7]],P[3]);}
      const p=at(hd),q=at(Math.min(1,hd+.02)),a=hd>.97?Math.atan2(B.y-at(.9).y,B.x-at(.9).x):Math.atan2(q.y-p.y,q.x-p.x),f=(x,y)=>[p.x+Math.cos(a)*x*S-Math.sin(a)*y*S,p.y+Math.sin(a)*x*S+Math.cos(a)*y*S],sg=Math.cos(a)<0?-1:1,g=.1+.08*Math.sin(t/80);
      poly(c,[f(-.2,-.24*sg),f(-.62,-.62*sg),f(-.02,-.3*sg)],P[3]);poly(c,[f(-.1,-.1*sg),f(-.66,-.3*sg),f(-.1,.02*sg)],P[4]);poly(c,[f(-.3,-.28),f(.28,-.24),f(.66,-.12*sg),f(.6,.02),f(.1,.06),f(-.3,.28)],P[0]);poly(c,[f(-.26,-.22*sg),f(.26,-.2*sg),f(.6,-.1*sg),f(.52,0),f(-.2,.06*sg)],P[2]);poly(c,[f(-.2,.08*sg),f(.1,(.08+g)*sg),f(.52,(.1+g)*sg),f(.2,(.24+g)*sg),f(-.2,.26*sg)],P[1]);for(let i=0;i<4;i++){const z=f(.18+i*.1,.04*sg);px(c,z[0],z[1],"#fff",1,2,3);}const e=f(.1,-.12*sg);px(c,e[0]-1,e[1]-1,"#ffe04a",1,4,3);
      add({x:p.x+R(-4,4),y:p.y+R(-4,4),vx:R(-1,1),vy:R(-1,1),c:P[3],z:2,n:26});},
    Dark(o){ // um buraco negro nasce no alvo e puxa tudo
      const {c,u,t,A,B,P,S,add}=o;if(u<.25){const p=path(o,io(u/.25),.3);disc(c,p.x,p.y,S*.16,"#05030a");ring(c,p.x,p.y,S*.22,S*.22,"#c98cff",1,2);return;}
      const k=out(cl((u-.25)/.6)),end=inn(cl((u-.9)/.1)),r=S*(.12+.68*k)*(1-end*.85),tl=.42;for(let i=0;i<90;i++){const q=(t/1300*(.6+hash(i))+hash(i*2))%1,a=hash(i+5)*TAU+q*7,d=S*3.2*(1-q)*(1-q)+r*.8;px(c,B.x+Math.cos(a)*d,B.y+Math.sin(a)*d*.72,["#8a5cd8","#ff9a5a","#e2d6f2","#5c4c74"][i%4],q*k,hash(i)<.3?3:2,2);}
      for(let i=6;i>0;i--)ring(c,B.x,B.y,r*(1.25+i*.15),r*(1.25+i*.15)*tl,["#fff3c8","#ffce6a","#ff944a","#d8508a","#8a3ec0","#4a2a90"][i-1],1,3,Math.PI+.02,TAU-.02);disc(c,B.x,B.y,r*1.12,"#a86cff",.45);disc(c,B.x,B.y,r,"#040208");ring(c,B.x,B.y,r*1.04,r*1.04,"#ffe9c0",.9,1);for(let i=6;i>0;i--)ring(c,B.x,B.y,r*(1.25+i*.15),r*(1.25+i*.15)*tl,["#ffffff","#ffe08a","#ffa24a","#e85a92","#9a48d0","#5a34a8"][i-1],1,3,.02,Math.PI-.02);
      ring(c,B.x,B.y,S*2.4*(1-((t/700)%1)),S*1.7*(1-((t/700)%1)),P[3],k*((t/700)%1),1);},
    Steel(o){ // broca de aço atravessa o campo girando
      const {c,u,t,A,B,P,S,add}=o,k=u<.3?0:inn((u-.3)/.7),a=Math.atan2(B.y-A.y,B.x-A.x),g=out(cl(u/.25)),bx=mix(A.x-Math.cos(a)*S*.3*g,B.x-Math.cos(a)*S*.55,k),by=mix(A.y-Math.sin(a)*S*.3*g,B.y-Math.sin(a)*S*.55,k),L=S*1.7*g,w=S*.5*g,f=(l,s)=>[bx+Math.cos(a)*l-Math.sin(a)*s,by+Math.sin(a)*l+Math.cos(a)*s];
      if(k>0)for(let i=0;i<12;i++){const s=(hash(i)-.5)*S*1.5,l=-S*(.4+hash(i+3)*1.6),p=f(l,s),q=f(l-S*.5,s);line(c,p[0],p[1],q[0],q[1],P[4],.6,2);}poly(c,[f(-S*.2,-w-1),f(0,-w-2),f(L+3,0),f(0,w+2),f(-S*.2,w+1)],P[0]);for(let i=0;i<26;i++){const v=i/26,h=w*(1-v),n=w*(1-(i+1)/26),b=(i+Math.floor(t/28))%5;poly(c,[f(L*v,-h),f(L*(i+1)/26,-n),f(L*(i+1)/26+S*.07,n),f(L*v+S*.07,h)],[P[4],P[3],P[2],P[1],P[1]][b]);}poly(c,[f(-S*.18,-w*.9),f(0,-w),f(0,w),f(-S*.18,w*.9)],P[1]);
      const tip=f(L,0);for(let i=0;i<3;i++)add({x:tip[0],y:tip[1],vx:-Math.cos(a)*R(1,4)+R(-1.5,1.5),vy:-Math.sin(a)*R(1,4)+R(-2.5,1),g:.14,c:["#ffd84a","#fff3b0","#ff9a3a"][i],z:2,n:16});},
    Fairy(o){ // a luz pinta um céu de estrelas e uma delas cai no alvo
      const {c,u,t,A,B,P,S,W,H,add}=o,k=out(cl(u/.45));for(let i=0;i<34;i++){const x=hash(i)*W,y=hash(i+40)*H*.72,a=cl(k*2.4-hash(i+7));glint(c,x,y,(1.5+Math.sin(t/160+i)*1.4)*(1+hash(i+3)),a,i%3?P[3]:"#fff3b0");}
      for(let i=0;i<5;i++)ring(c,mix(A.x,B.x,.5),H*.95,W*(.3+i*.018)*k,H*(.72+i*.03)*k,["#ff8ac8","#ffc06a","#fff08a","#8cf0c8","#8cc8ff"][i],.85*k,3,Math.PI,Math.PI+Math.PI*k);
      const f=inn(cl((u-.45)/.55)),x=mix(A.x,B.x,cl(.2+f*.8)),y=mix(S*.5,B.y,f),r=S*(.2+.34*k);for(let i=1;i<12;i++){const v=f-i*.035;if(v<0)break;star(c,mix(A.x,B.x,.2+v*.8),mix(S*.5,B.y,v),r*(1-i/13),r*.42*(1-i/13),t/200+i,["#ff8ac8","#ffc06a","#fff08a","#8cf0c8","#8cc8ff","#c79bff"][i%6],.7);}star(c,x,y,r*1.15,r*.5,t/260,P[1]);star(c,x,y,r,r*.44,t/260,"#ffe98a");star(c,x,y,r*.6,r*.28,t/260,"#fff");
      add({x:x+R(-r,r),y:y+R(-r,r),vx:R(-1,1),vy:R(-1,1),c:["#ffb8e0","#fff3b0","#fff"][Math.floor(R(0,3))],z:2,n:28});}
  };
  const TIME={Normal:1500,Fire:1750,Water:1600,Electric:1650,Grass:1700,Ice:1500,Fighting:1650,Poison:1700,Ground:1450,Flying:1550,Psychic:1650,Bug:1800,Rock:1650,Ghost:1700,Dragon:1700,Dark:2000,Steel:1550,Fairy:1750};

  const playing=new WeakMap(),CH=1750;
  function play(stage,{user,target,type,title}={}){
    if(!stage||!user||calm())return null;playing.get(stage)?.();
    const sr=stage.getBoundingClientRect(),ur=user.getBoundingClientRect();if(!sr.width||!ur.width)return null;
    const T=nt(type),P=PAL[T],ps=sr.width>760?3:2,cv=document.createElement("canvas");cv.className="zfx-cv";cv.setAttribute("aria-hidden","true");cv.width=Math.ceil(sr.width/ps);cv.height=Math.ceil(sr.height/ps);
    const c=window.hhTela?window.hhTela(cv.getContext("2d")):cv.getContext("2d"),W=cv.width,H=cv.height;c.imageSmoothingEnabled=false;stage.append(cv);
    const at=r=>({x:(r.left-sr.left+r.width/2)/ps,y:(r.top-sr.top+r.height*.54)/ps,s:Math.min(r.width,r.height,sr.height*.62,sr.width*.5)/ps}),A=at(ur),tr=target?.getBoundingClientRect();
    // na ficha não há alvo: o golpe cai no campo, ao lado
    const B=tr?.width?at(tr):{x:Math.min(W*.76,A.x+A.s*1.5),y:A.y-A.s*.06,s:A.s*.72},S=Math.max(20,Math.min(B.s*.62,H*.3)),HIT=CH+TIME[T],END=HIT+1500;
    let bits=[],raf=0,last=0,dead=false,boom=false;const t0=performance.now(),timers=[],add=b=>{if(bits.length<420)bits.push({g:0,age:0,...b});},g=gem(T);
    const o={c,A,B,P,W,H,S,add};
    const card=document.createElement("div");card.className="zfx-title";card.style.setProperty("--k",P[2]);card.innerHTML=`<img src="assets/items/z/${T.toLowerCase()}.png?v=1" alt=""><span><small>Z-Move</small><b></b></span>`;card.querySelector("b").textContent=title||"Z-Move";stage.append(card);
    function stop(){if(dead)return;dead=true;cancelAnimationFrame(raf);timers.forEach(clearTimeout);cv.remove();card.remove();user.classList.remove("zfx-user");playing.delete(stage);}
    playing.set(stage,stop);sfx("type");
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    later(900,()=>{user.style.setProperty("--zk",P[2]);user.classList.add("zfx-user");});later(CH-260,()=>sfx("page"));
    later(HIT-60,()=>{user.classList.remove("zfx-user");});
    later(HIT,()=>{sfx("level");stage.animate?.([{translate:"0 0"},{translate:"-10px 7px"},{translate:"9px -8px"},{translate:"-7px 5px"},{translate:"4px -3px"},{translate:"0 0"}],{duration:560});
      target?.animate?.([{filter:"none"},{filter:"brightness(4) saturate(0)"},{filter:"brightness(1.6)"},{filter:"none"}],{duration:520});});
    later(END+60,stop);
    function frame(now){
      if(dead)return;if(!cv.isConnected){stop();return;}raf=requestAnimationFrame(frame);if(now-last<24)return;last=now;const t=now-t0;c.clearRect(0,0,W,H);
      const dim=Math.min(seg(t,0,350),1-seg(t,HIT+500,END))*.7;px(c,0,0,"#0a0718",dim,W,H);
      if(t<HIT)px(c,0,0,P[0],.25*seg(t,CH,CH+300),W,H);
      if(t<CH+250){ // carga
        const k=seg(t,0,500),cg=seg(t,CH-420,CH),zs=A.s*.78*(1-cg*.86);
        for(let i=0;i<20;i++){const a=i/20*TAU+t*.0004,l=Math.max(W,H),q=.07;poly(c,[[A.x,A.y],[A.x+Math.cos(a-q)*l,A.y+Math.sin(a-q)*l],[A.x+Math.cos(a+q)*l,A.y+Math.sin(a+q)*l]],i%2?GOLD[2]:P[2],.13*k*(1-cg));}
        for(let i=0;i<3;i++){const u=(t/900+i/3)%1;ring(c,A.x,A.y+A.s*.42,A.s*(1.35-u),A.s*.3*(1.35-u),i%2?P[3]:GOLD[3],u*k*(1-cg),2);}
        for(let i=0;i<44;i++){const u=(t/760+hash(i))%1,a=hash(i+3)*TAU+u*1.6,d=A.s*(1.9-.2*hash(i))*(1-u*u);px(c,A.x+Math.cos(a)*d,A.y+Math.sin(a)*d*.85,i%3?P[3]:GOLD[3],u*k,hash(i)<.25?3:2,2);}
        // cristal gira acima do Pokémon e desce nele
        const cs=Math.round(24*Math.max(1,Math.round(A.s/34))),up=out(seg(t,80,620)),cy=mix(A.y,A.y-A.s*.62-cs*.3,up),fy=mix(cy,A.y,inn(cg)),sq=Math.cos(t/170*(1+cg*2)),w=Math.max(2,Math.abs(sq)*cs)*(1-cg*.7);
        zed(c,A.x,A.y,zs,seg(t,420,1050),GOLD,Math.min(1,(1-seg(t,CH-60,CH+60))),t);
        ring(c,A.x,fy,cs*.72,cs*.72,GOLD[3],up*(1-cg),1,t/140,t/140+4);if(g.complete&&g.naturalWidth){c.globalAlpha=up*(1-seg(t,CH-60,CH));c.drawImage(g,Math.round(A.x-w/2),Math.round(fy-cs/2),Math.round(w),Math.round(cs*(1-cg*.5)));}
        for(let i=0;i<5;i++)glint(c,A.x+Math.cos(t/300+i*1.3)*cs*.8,fy+Math.sin(t/260+i*2)*cs*.7,(Math.sin(t/110+i)+1)*2,up);
        const f=seg(t,CH-40,CH+40)-seg(t,CH+40,CH+250);if(f>0){px(c,0,0,P[4],f*.75,W,H);star(c,A.x,A.y,A.s*1.3*f,A.s*.3*f,.4,"#fff",f,4);}
      }
      if(t>=CH&&t<HIT){o.u=seg(t,CH+80,HIT);o.t=t;ring(c,A.x,A.y+A.s*.42,A.s*.6,A.s*.15,P[3],.8*(1-o.u),2,t/200,t/200+4.4);try{ATK[T](o);}catch(e){}}
      if(t>=HIT){ // explosão
        const e=t-HIT;if(!boom){boom=true;for(let i=0;i<110;i++){const a=R(0,TAU),v=R(.8,7.5)*Math.max(.7,S/42);add({x:B.x+Math.cos(a)*S*.2,y:B.y+Math.sin(a)*S*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,g:i%3?.1:.02,f:.955,c:P[1+i%4],z:i%5?R(2,3.4):R(4,6),n:R(22,54)});}}
        const fl=1-seg(e,0,260);px(c,0,0,"#fff",fl*.95,W,H);const ra=1-seg(e,80,800);for(let i=0;i<22&&ra>0;i++){const a=i/22*TAU+.1,l=S*(3+1.6*(i%3))*out(seg(e,0,300)),q=.06;poly(c,[[B.x,B.y],[B.x+Math.cos(a-q)*l,B.y+Math.sin(a-q)*l],[B.x+Math.cos(a+q)*l,B.y+Math.sin(a+q)*l]],i%2?P[3]:GOLD[3],ra*.5);}
        const q=out(seg(e,0,420)),fa=1-seg(e,260,760);for(const [m,col] of[[1.55,P[0]],[1.38,P[1]],[1.12,P[2]],[.82,P[3]],[.5,P[4]]])if(fa>0)poly(c,Array.from({length:22},(_,i)=>{const a=i/22*TAU,r=S*m*q*(.86+.26*hash(i*3+Math.floor(e/80)));return [B.x+Math.cos(a)*r,B.y+Math.sin(a)*r*.92];}),col,fa);
        for(const [d,w] of[[0,4],[120,3],[260,2]]){const u=seg(e,d,d+760);if(u>0&&u<1){ring(c,B.x,B.y,S*4.2*out(u),S*3.1*out(u),d?P[3]:"#fff",1-u,w);ring(c,B.x,B.y+S*.6,S*4.8*out(u),S*1.05*out(u),GOLD[3],1-u,w);}}
        const za=Math.min(seg(e,320,480),1-seg(e,950,1450));if(za>0)zed(c,B.x,B.y,S*.95,1,GOLD,za,e,.5);
      }
      for(const b of bits){b.age++;if(b.age>b.n)continue;b.x+=b.vx;b.y+=b.vy;b.vy+=b.g;if(b.f){b.vx*=b.f;b.vy*=b.f;}const a=1-b.age/b.n;px(c,b.x-b.z/2,b.y-b.z/2,b.c,a*1.4,b.z*(a>.4?1:.6),b.z*(a>.4?1:.6));}if(bits.length>260)bits=bits.filter(b=>b.age<=b.n);
    }
    raf=requestAnimationFrame(frame);return {hit:HIT,end:END};
  }
  /* encaixar o cristal: só um brilho curto */
  function equip(stage,{user,type}={}){
    if(!stage||!user||calm())return;const T=nt(type),r=user.getBoundingClientRect(),s=stage.getBoundingClientRect();if(!r.width)return;
    const d=document.createElement("img");d.className="zfx-equip";d.alt="";d.src=`assets/items/z/${T.toLowerCase()}.png?v=1`;d.style.left=r.left-s.left+r.width/2+"px";d.style.top=r.top-s.top+r.height*.5+"px";stage.append(d);sfx("coin");setTimeout(()=>d.remove(),1200);
  }
  window.hhZFx={play,equip,types:Object.keys(ATK)};
})();
