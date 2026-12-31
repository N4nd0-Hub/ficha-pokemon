/* ============================================================
   V8 — Golpes exclusivos dos Lycanrock, quadro a quadro em pixel art.
   Sir: Supreme Blade, Ice Sword, Solar Fang · Rogue: Rogue Claws · Hiker: Rough Slash
   Desenha no canvas do attack-fx-v8 (hhAttackFx.kit), em passos de 14 quadros por segundo.
   window.hhLycanFx = {tem, carga, vai, bate}
   ============================================================ */
(function(){
  "use strict";
  const K=()=>window.hhAttackFx?.kit,FQ=70,PI=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  /* n quadros a partir de delay: desenha(c, i, t) com i inteiro e t de 0 a 1 */
  const quadros=(s,n,f,delay=0)=>K().add(s,n*FQ,(c,p)=>{const i=Math.min(n-1,Math.floor(p*n));f(c,i,n>1?i/(n-1):1);},delay);
  const veu=(s,n,cor,a,delay=0)=>quadros(s,n,(c,i,t)=>{c.globalAlpha=a*Math.min(1,t*4,(1-t)*3);c.fillStyle=cor;c.fillRect(0,0,s.W,s.H);},delay);
  const luz=(s,cor,a,delay)=>quadros(s,2,(c,i)=>{c.globalAlpha=i?a*.4:a;c.fillStyle=cor;c.fillRect(0,0,s.W,s.H);},delay);

  /* espadas: k contorno, e fio, l claro, m meio, d escuro, g guarda, h brilho da guarda, c cabo, j joia */
  const ESP={
    luz:{k:"#1c2450",e:"#ffffff",l:"#dfeaf6",m:"#a9c0da",d:"#6e86b4",v:"#f4d46a",g:"#d9a934",h:"#fff0a8",c:"#2a3a86",j:"#7fd6ff"},
    gelo:{k:"#173a6e",e:"#ffffff",l:"#d8f8ff",m:"#8fdcf6",d:"#4a9fd8",v:"#ffffff",g:"#58b8e8",h:"#eaffff",c:"#24508e",j:"#ffffff",gelo:1},
    negra:{k:"#0a0709",e:"#f0c060",l:"#4a3f46",m:"#2a2328",d:"#171216",v:"#c02a2a",g:"#c8963a",h:"#ffe49a",c:"#4a1418",j:"#ff4a3a",serra:1}
  };
  /* (x,y) é a guarda; an aponta para a ponta. cresce: quanto da lâmina já existe */
  function espada(c,x,y,an,L,W,q,a=1,cresce=1){
    const {px}=K(),C=ESP[q],ca=Math.cos(an),sa=Math.sin(an),R=Math.ceil(L*1.3)+3,lim=L*cresce;
    for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){
      const u=i*ca+j*sa,v=-i*sa+j*ca,b=Math.abs(v);if(u>lim||u<-L*.32||b>W*2.6)continue;let o="";
      if(u>=0){const t=u/L;let w=W*(t<.12?.82:t<.8?1-.12*t:(1-t)/.2*.9);if(C.serra&&v>0)w+=((Math.floor(u)%7)<3?1.3:0)*(t<.82);if(C.gelo)w+=Math.sin(Math.floor(u/4)*2.4)*W*.24;if(w<.4)w=t<.985?.5:0;
        if(b<=w+1)o=b>w?C.k:b>w-1.15?C.e:b<.7&&t<.72?C.v:v<0?(C.gelo&&(Math.floor(u/3+v)%4===0)?C.e:C.l):b>w*.55?C.d:C.m;}
      else if(u>-L*.055-1){const w=W*2.3;if(b<=w)o=b>w-1||u<-L*.055?C.k:b<W*.55?C.j:v<0?C.h:C.g;}
      else if(u>-L*.25){if(b<=Math.max(1,W*.5))o=b>W*.5-.8?C.k:Math.floor(u)%3?C.c:C.g;}
      else if(b<=W*.8)o=b>W*.8-1?C.k:C.h;
      if(o)px(c,x+i,y+j,o,a,1,1);
    }
  }
  /* arco de corte: de a0 até a1, grosso no meio; cores da borda de fora para dentro */
  function arco(c,x,y,r,a0,a1,g,cores,a=1,achata=1){
    const {px}=K(),n=Math.ceil(Math.abs(a1-a0)*r*1.25);for(let i=0;i<=n;i++){const t=i/n,an=a0+(a1-a0)*t,w=g*Math.pow(Math.sin(PI*Math.min(1,t*.86+.02)),.8);
      for(let k=0;k<w;k++){const e=k/Math.max(1,w);px(c,x+Math.cos(an)*(r-k),y+Math.sin(an)*(r-k)*achata,cores[Math.min(cores.length-1,Math.floor(e*cores.length))],a,k%2?1:2,1);}}
  }
  /* presa curva: base em (x,y), ponta para baixo (d=1) ou para cima (d=-1) */
  function presa(c,x,y,d,L,W,vira,a=1){
    const {px}=K();for(let j=0;j<=L;j++){const t=j/L,w=Math.max(0,W*(1-Math.pow(t,1.5))),m=vira*W*1.3*t*t;for(let i=-Math.ceil(w)-1;i<=Math.ceil(w)+1;i++){const b=Math.abs(i);if(b>w+1)continue;
      const cor=b>w?"#7a1404":i*vira<-w*.35?"#ffffff":b<w*.45?"#fff2a8":i*vira>w*.45?"#ff7a1a":"#ffc53a";px(c,x+m+i,y+d*j,cor,a,1,1);}}
  }
  /* cristal que nasce do chão: h de altura, w de meia base, incl de inclinação */
  function cristal(c,x,y,h,w,incl,a=1){const {px}=K();for(let j=0;j<=h;j++){const t=j/h,q=Math.max(0,t<.7?w*(1-t*.25):w*.825*(1-t)/.3);for(let i=-Math.ceil(q);i<=Math.ceil(q);i++){const b=Math.abs(i);px(c,x+incl*j+i,y-j,b>=q-.5?"#2a62a4":i<-q*.2?"#ffffff":i<q*.35?"#bdf0ff":"#68bfe8",a,1,1);}}}
  const pedra=(s,x,y,o={})=>K().part(s,{x,y,kind:Math.random()<.5?"rock":"rockB",life:K().RI(20,34),g:.13,...o});

  /* sol: disco com coroa de chamas pontudas que gira */
  function sol(c,x,y,r,i,a=1){const {px,disc}=K(),n=10;
    for(let k=0;k<n;k++){const an=k/n*2*PI+i*.11,L=r*(k%2?.55:.95)+(i+k)%3;for(let q=0;q<L;q++){const w=Math.max(0,Math.round((1-q/L)*r*.26));for(let v=-w;v<=w;v++)px(c,x+Math.cos(an)*(r+q)-Math.sin(an)*v,y+Math.sin(an)*(r+q)+Math.cos(an)*v,q<L*.35?"#ffd84a":q<L*.7?"#ff9a1f":"#e2451a",a,1,1);}}
    disc(c,x,y,r+1,"#b8330e",a);disc(c,x,y,r,"#ffb52e",a);disc(c,x-r*.12,y-r*.12,r*.76,"#ffe27a",a);disc(c,x-r*.25,y-r*.25,r*.4,"#ffffff",a);}

  const tam=A=>cl(A.s,34,110);
  const G={
    /* ---------- Sir Lycanrock ---------- */
    "supreme blade":{
      vai(s,A,B,d){const {px,part,R,RI}=K(),L=tam(A)*.72,W=Math.max(2,L*.07),ax=A.x,ay=A.y-A.s*.18;
        quadros(s,6,(c,i,t)=>{const w=[1,3,6,8,5,2][i];for(let y=0;y<A.y+A.s*.42;y++)for(let k=-w;k<=w;k++){const b=Math.abs(k)/Math.max(1,w);if(b>.75&&(y+i)%3===0)continue;px(c,ax+k,y,b<.3?"#ffffff":b<.7?"#fff0a8":"#f4d46a",.75,1,1);}});
        quadros(s,7,(c,i)=>{const an=i<4?PI/2*-1:-PI/2+d*[.35,.95,1.5][i-4];espada(c,ax,ay+(i<3?(3-i)*-4:0),an,L,W,"luz",1,cl((i+1)/4));if(i===3)for(const q of [0,1,2,3])for(let k=2;k<9;k++)px(c,ax+[k,-k,0,0][q],ay-L+[0,0,k,-k][q],"#ffffff",1,1,1);if(Math.random()<.8)part(s,{x:ax+R(-6,6),y:ay-R(0,L),vy:-R(.2,.7),life:RI(12,22),kind:"star"});},70);
        quadros(s,4,(c,i)=>{const t=(i+1)/4,x=A.x+(B.x-A.x)*t*.86,y=ay+(B.y-ay)*t,an=Math.atan2(B.y-ay,B.x-A.x);for(let k=1;k<4;k++){const u=Math.max(0,t-k*.13);K().line(c,A.x+(B.x-A.x)*u*.86,ay+(B.y-ay)*u,x,y,["#ffffff","#f4d46a","#7fb0ff"][k-1],.8-k*.18,Math.max(1,4-k));}espada(c,x-Math.cos(an)*L*.4,y-Math.sin(an)*L*.4,an,L,W,"luz");},490);
        return 760;},
      bate(s,T,d,o){const {px,line,spray,part,R,RI}=K(),L=tam(T)*.8,W=Math.max(2,L*.07),v=o.n%4,
          M=[[-2.5,.7],[.9,-2.3],[-1.75,1.55],[2.6,-.35]][v],a0=d>0?M[0]:PI-M[0],a1=d>0?M[1]:PI-M[1],cx=T.x-d*T.s*.1,cy=T.y,r=T.s*.62;
        quadros(s,5,(c,i)=>{const t=[.15,.55,.9,1,1][i],an=a0+(a1-a0)*t;arco(c,cx,cy,r,a0+(a1-a0)*Math.max(0,t-.8),an,T.s*[.1,.2,.26,.18,.08][i],["#ffffff","#ffffff","#fff0a8","#f4d46a","#7fb0ff","#2a3a86"],i===4?.7:1);if(i<4)espada(c,cx,cy,an,L*.92,W,"luz",i===3?.7:1);});
        quadros(s,6,(c,i)=>{const m=(a0+a1)/2,l=T.s*[.3,.75,.95,1,1,1][i],w=[1,4,3,2,1,1][i],x=T.x,y=T.y,q=m+PI/2;line(c,x-Math.cos(q)*l*.6,y-Math.sin(q)*l*.6,x+Math.cos(q)*l*.6,y+Math.sin(q)*l*.6,"#f4d46a",i>3?.5:.9,w+2);line(c,x-Math.cos(q)*l*.6,y-Math.sin(q)*l*.6,x+Math.cos(q)*l*.6,y+Math.sin(q)*l*.6,"#ffffff",i>3?.7:1,w);},140);
        setTimeout(()=>{spray(s,T.x,T.y,16,["#ffffff","#fff0a8","#f4d46a","#7fb0ff"],{sp:3,g:.07,size:2});for(let i=0;i<5;i++)part(s,{x:T.x,y:T.y,vx:R(-1.6,1.6),vy:-R(.4,1.8),g:.06,life:RI(18,30),kind:"star"});},170);luz(s,"#fff6d0",.24,140);}
    },
    "ice sword":{
      carga(s,A,d){const {part,R,RI,px}=K(),L=tam(A)*.85,W=Math.max(3,L*.1),x=A.x,y=A.y-A.s*.12,pe=A.y+A.s*.42;veu(s,17,"#0c2348",.34);
        quadros(s,17,(c,i)=>{const r=cl(i/9)*A.s*.7;for(let k=-r;k<=r;k++){const h=Math.sqrt(1-(k/r)**2||0)*A.s*.1;for(let j=-h;j<=h;j++)if((Math.round(k)*3+Math.round(j)*5)%4)px(c,x+k,pe+j,(Math.round(k+j)%5)?"#8fdcf6":"#ffffff",.75);}
          for(let k=0;k<5;k++)if(i>4+k)cristal(c,x+[-.55,-.3,.34,.58,.05][k]*A.s,pe+2,Math.min(1,(i-4-k)/3)*A.s*[.2,.13,.15,.24,.08][k],Math.max(1.5,A.s*.03),[-.25,-.1,.12,.28,0][k]);
          if(i>1)espada(c,x,y+(i%6<3?0:-1),-PI/2,L,W,"gelo",1,cl(Math.floor((i-1)/2)/6));if(i===14||i===15)for(let k=1;k<(i===14?12:7);k++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])px(c,x+a*k,y-L*.8+b*k,"#ffffff",1);});
        for(let i=0;i<22;i++)setTimeout(()=>{const a=R(0,6.28),q=A.s*R(.7,1.1);part(s,{x:x+Math.cos(a)*q,y:y-L*.4+Math.sin(a)*q,vx:-Math.cos(a)*q/18,vy:-Math.sin(a)*q/18,life:18,kind:i%2?"shard":"dot",c:"#d8f8ff",size:2});},i*38);
        return 1230;},
      vai(s,A,B,d){const L=Math.min(tam(B)*1.15,B.y*1.1+20),W=Math.max(3,L*.1),alto=B.y-L*1.15;veu(s,15,"#0c2348",.34);
        quadros(s,6,(c,i)=>{const t=[0,.35,.7,.95,1,1][i],x=A.x+(B.x-A.x)*t,y=A.y-A.s*.2+(alto-A.y+A.s*.2)*t;espada(c,x,y,-PI/2+d*PI*t,L*(.8+.2*t),W,"gelo");K().part(s,{x,y,vy:.4,life:18,kind:"shard"});});
        quadros(s,3,(c,i)=>{const y=alto+[0,L*.3,L*.75][i];if(i)for(let k=-2;k<=2;k++)K().line(c,B.x+k*3,Math.max(0,y-L*.5),B.x+k*3,y+L*.4,k%2?"#8fdcf6":"#ffffff",.6);espada(c,B.x,y,PI/2,L,W,"gelo");},420);
        return 630;},
      bate(s,T,d){const {spray,part,R,RI,line}=K(),L=tam(T)*1.15,W=Math.max(3,L*.1),pe=T.y+T.s*.42;
        quadros(s,7,(c,i)=>{espada(c,T.x,pe-L*.86,PI/2,L,W,"gelo");if(i>4)for(let k=0;k<6;k++){const y=pe-L*(.1+k*.13);line(c,T.x-W*1.1,y,T.x+(k%2?W:-W*.2),y-R(2,5),"#173a6e",1);}});
        quadros(s,8,(c,i)=>{for(let k=0;k<9;k++){const u=k-4,at=Math.abs(u)*.5;if(i<at||!u)continue;cristal(c,T.x+u*T.s*.15,pe+Math.abs(u)%2*2,T.s*(.52-Math.abs(u)*.075)*[.35,.8,1.08,1][Math.min(3,Math.floor(i-at))],Math.max(2,T.s*.052),u*.1,1);}});
        luz(s,"#e6fbff",.4,0);setTimeout(()=>spray(s,T.x,pe,18,["#ffffff","#d8f8ff","#8fdcf6"],{sp:2.6,up:1.2,g:.09,size:2}),40);
        setTimeout(()=>{for(let i=0;i<34;i++){const k=R(0,1);part(s,{x:T.x+R(-T.s*.5,T.s*.5)*k,y:pe-L*(1-k)*R(.3,1),vx:R(-2.2,2.2),vy:-R(0,2.2),g:.13,life:RI(18,34),kind:i%3?"shard":"dot",c:"#ffffff",size:2});}},8*FQ-40);luz(s,"#ffffff",.3,8*FQ-40);}
    },
    "solar fang":{
      carga(s,A){const {part,R,px,line}=K(),x=A.x,y=Math.max(A.s*.3,A.y-A.s*.62),r=A.s*.2;veu(s,17,"#5a1c04",.3);
        quadros(s,17,(c,i)=>{const q=r*cl((i+2)/12);if(i>5)for(let k=0;k<8;k++){const an=k/8*2*PI-i*.08,l0=r*2.3,l1=r*(2.6+((i+k)%4)*.5);line(c,x+Math.cos(an)*l0,y+Math.sin(an)*l0,x+Math.cos(an)*l1,y+Math.sin(an)*l1,k%2?"#ffe27a":"#ffffff",.85,k%2?1:2);}sol(c,x,y,q,i);
          if(i>10)for(const [k,w] of [[-1,2],[1,2]])for(let j=0;j<A.y-y;j++)if((j+i*3)%9<6)px(c,x+k*(2+j*.13),y+q+j,"#fff2a8",.8,w,1);});
        for(let i=0;i<26;i++)setTimeout(()=>{const a=R(0,6.28),q=A.s*R(.7,1.1);part(s,{x:x+Math.cos(a)*q,y:y+Math.sin(a)*q,vx:-Math.cos(a)*q/17,vy:-Math.sin(a)*q/17,life:17,kind:"flame",size:2});},i*34);
        return 1230;},
      vai(s,A,B){const {part,R,RI}=K(),x0=A.x,y0=A.y;
        quadros(s,3,(c,i)=>sol(c,x0,y0-A.s*.1,A.s*[.12,.2,.28][i],i,.95));
        quadros(s,6,(c,i)=>{const t=(i+1)/6,x=x0+(B.x-x0)*t*.9,y=y0+(B.y-y0)*t*.9,an=Math.atan2(B.y-y0,B.x-x0);for(let k=14;k>=0;k--){const u=k*A.s*.05,w=A.s*.17*(1-k/15),h=Math.sin(k*.9+i*2)*2;K().disc(c,x-Math.cos(an)*u-Math.sin(an)*h,y-Math.sin(an)*u+Math.cos(an)*h,w,k>9?"#c8350f":k>5?"#ff7a1a":k>2?"#ffc53a":"#ffffff",1);}for(let k=0;k<4;k++)part(s,{x:x+R(-4,4),y:y+R(-6,6),vx:-Math.cos(an)*R(.3,1.4),vy:-R(.2,1),life:RI(12,22),kind:"flame",size:2});},180);
        return 600;},
      bate(s,T){const {part,R,RI,line}=K(),Lp=T.s*.42,W=T.s*.105,x=T.x,y=T.y;
        quadros(s,7,(c,i)=>{const g=T.s*[.62,.5,.2,-.03,-.05,-.05,-.02][i],a=i>5?.6:1;for(const v of [-1,1]){for(const e of [-1,1]){presa(c,x+v*T.s*.25,y+e*(g+Lp),-e,Lp,W,-v,a);}for(let k=0;k<2;k++)for(const e of [-1,1])presa(c,x+v*T.s*.075,y+e*(g+Lp),-e,Lp*.55,W*.55,-v,a);}});
        quadros(s,7,(c,i)=>{const r=T.s*[.2,.42,.58,.7,.78,.84,.88][i];for(let k=0;k<14;k++){const an=k/14*2*PI+.1,l=k%2?r*.72:r;line(c,x+Math.cos(an)*r*(.2+i*.09),y+Math.sin(an)*r*(.2+i*.09),x+Math.cos(an)*l,y+Math.sin(an)*l,k%2?"#ff7a1a":"#ffe27a",i>4?.55:1,i<3?3:2);}if(i<3)sol(c,x,y,T.s*[.14,.2,.12][i],i);},3*FQ);
        luz(s,"#fff2b0",.42,3*FQ);setTimeout(()=>{for(let i=0;i<36;i++){const a=R(0,6.28),v=R(.6,2.6);part(s,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.5,fric:.96,life:RI(18,34),kind:"flame",size:RI(2,3)});}for(let i=0;i<5;i++)part(s,{x:x+R(-10,10),y,vy:-R(.3,.7),life:38,kind:"smoke",c:"#5a4a44",size:3});},3*FQ);}
    },
    /* ---------- Rogue Lycanrock ---------- */
    "rogue claws":{
      vai(s,A,B,d){const {part,R,RI,line,disc}=K();veu(s,12,"#16061c",.42);
        for(let i=0;i<9;i++)part(s,{x:A.x+R(-A.s*.3,A.s*.3),y:A.y+R(-A.s*.1,A.s*.4),vx:-d*R(.1,.6),vy:-R(.05,.4),life:RI(20,32),kind:"smoke",c:i%2?"#2a1430":"#5c1238",size:RI(3,5)});
        const P=[[A.x,A.y],[A.x+(B.x-A.x)*.28,A.y-A.s*.42],[A.x+(B.x-A.x)*.55,B.y+B.s*.38],[A.x+(B.x-A.x)*.8,B.y-B.s*.4],[B.x+d*B.s*.1,B.y]];
        quadros(s,8,(c,i)=>{for(let k=0;k<4;k++){const id=i-1-k*1.1;if(id<0||id>4)continue;const [a,b]=[P[k],P[k+1]],al=id>2?.4:.95;for(const q of [-4,0,4])line(c,a[0],a[1]+q,b[0],b[1]+q,q?"#ff2ee6":"#e8e4f2",al,q?1:2);line(c,a[0],a[1]+2,b[0],b[1]+2,"#8a1a8e",al*.7,1);if(id<1.2){disc(c,b[0],b[1],3,"#ff9cf6");}}},40);
        return 560;},
      bate(s,T,d){const {part,spray,R,RI,line,px,ring}=K(),x=T.x,y=T.y;
        const garras=(v,del)=>quadros(s,7,(c,i)=>{for(let k=0;k<3;k++){const q=i-k*.5;if(q<0)continue;const t=cl((q+1)/3),m=(k-1)*T.s*.3,L=T.s*.95,x0=x-v*L*.5+m*.75,y0=y-L*.46-m*.35*v,cv=T.s*.1,n=Math.ceil(L*1.5);
              for(let j=0;j<=n*t;j++){const u=j/n,w=T.s*.06*Math.sin(PI*Math.min(1,u*.92+.05))*(i>4?.55:1),X=x0+v*L*u+Math.sin(u*PI)*cv*-v*.4,Y=y0+L*.92*u+Math.sin(u*PI)*cv;for(let e=-Math.ceil(w)-1;e<=Math.ceil(w)+1;e++){const b=Math.abs(e);px(c,X+e*.8,Y-v*e*.6,b>w?"#3a0a44":b>w*.6?"#ff2ee6":e<0?"#ffffff":"#b9bccb",i>5?.5:1,1,1);}}}},del);
        garras(d,0);garras(-d,4*FQ);
        for(const q of [90,370])setTimeout(()=>{spray(s,x,y,12,["#ff2ee6","#ff9cf6","#ffffff"],{sp:2.6,size:2});for(let i=0;i<9;i++)part(s,{x:x+R(-T.s*.35,T.s*.35),y:y+R(-T.s*.3,T.s*.2),vy:R(.1,.5),g:.05,life:RI(24,40),kind:"dot",c:i%2?"#ff2ee6":"#a014a6",size:RI(2,3)});},q);
        /* a Ability do alvo se parte: anel que racha e cai em pedaços */
        quadros(s,7,(c,i)=>{const r=T.s*.5;if(i<3){ring(c,x,y,r,r*.8,"#ff9cf6",1);ring(c,x,y,r-1,r*.8-1,"#8a1a8e",1);if(i)for(let k=0;k<5;k++){const a=k*1.26+.4;line(c,x+Math.cos(a)*r*.85,y+Math.sin(a)*r*.68,x+Math.cos(a+.12)*r*1.12,y+Math.sin(a+.12)*r*.9,"#ffffff",1,2);}}else for(let k=0;k<5;k++){const a=k*1.26+.4,q=(i-2)*T.s*.05;for(let j=0;j<18;j++){const b=a+.12+j/18*1;px(c,x+Math.cos(b)*r+Math.cos(a+.6)*q,y+Math.sin(b)*r*.8+Math.sin(a+.6)*q+(i-2)**2*.8,j%2?"#ff9cf6":"#8a1a8e",1-(i-2)/5,2,2);}}},6*FQ);}
    },
    /* ---------- Hiker Lycanrock ---------- */
    "rough slash":{
      carga(s,A,d){const {part,R,RI,line}=K(),L=tam(A)*.95,W=Math.max(4,L*.105),pe=A.y+A.s*.42;veu(s,17,"#12060a",.45);
        quadros(s,17,(c,i)=>{const n=cl(i/7);for(let k=0;k<6;k++){let x=A.x,y=pe;const a=[.08,.5,2.6,3.05,1.2,2][k];for(let j=0;j<6*n;j++){const x1=x+Math.cos(a+(j%2?.5:-.4))*A.s*.12,y1=y+Math.sin(a+(j%2?.5:-.4))*A.s*.05;line(c,x,y,x1,y1,"#0a0709",1,3);line(c,x,y,x1,y1,i%4<2?"#ff4a3a":"#ffb03a",1,1);x=x1;y=y1;}}
          const sobe=cl(i/6),an=i<8?-PI/2:i<13?-PI/2-d*[.15,.35,.6,.8,.85][i-8]:-PI/2-d*.85;espada(c,A.x,A.y-A.s*.1+(1-sobe)*A.s*.3+(i>12?i%2:0),an,L,W,"negra",1,cl((i+1)/7));});
        for(let i=0;i<16;i++)setTimeout(()=>{pedra(s,A.x+R(-A.s*.6,A.s*.6),pe,{vx:R(-.15,.15),vy:-R(.6,1.3),g:.006,life:RI(30,44)});part(s,{x:A.x+R(-A.s*.5,A.s*.5),y:pe,vy:-R(.8,1.8),life:RI(18,30),kind:"dot",c:i%2?"#ff4a3a":"#ffb03a",size:2});},i*62);
        return 1230;},
      vai(s,A,B,d){const L=tam(A),W=Math.max(4,L*.105);veu(s,14,"#12060a",.45);
        quadros(s,8,(c,i)=>{const t=[0,0,.1,.4,.75,.9,.92,.92][i],x=A.x+(B.x-A.x)*t,y=A.y-A.s*.12+(B.y-A.y)*t,an=-PI/2-d*[.85,1,1.1,.9,.3,-.6,-1.6,-2.1][i];if(i>3)arco(c,x,y,L,-PI/2-d*.9,an,L*.2,["#ffe49a","#f0c060","#c02a2a","#4a1418","#171216"],.9);espada(c,x,y,an,L,W,"negra");if(i>1&&i<6)pedra(s,x,B.y+B.s*.4,{vx:-d*K().R(.4,1.4),vy:-K().R(.6,1.8)});});
        return 560;},
      bate(s,T,d){const {px,part,spray,R,RI}=K(),D=Math.hypot(s.W,s.H)*.52,an=d>0?.52:PI-.52,ca=Math.cos(an),sa=Math.sin(an),dente=Array.from({length:60},()=>R(.45,1.3));
        /* um risco fino atravessa a tela, o corte segura dois quadros e a fenda se abre */
        quadros(s,11,(c,i)=>{const L=D*[.35,.8,1,1,1,1,1,1,.95,.85,.7][i],w=T.s*[.012,.02,.02,.09,.17,.2,.19,.15,.1,.05,.02][i];
          for(let u=-L;u<=L;u++){const f=1-Math.pow(Math.abs(u)/L,1.6),k=dente[Math.floor((u+D*2)/5)%60]*(1-((Math.floor(u+D*2)%5)/5)*.35),h=Math.max(.6,w*f*k);for(let v=-Math.ceil(h)-1;v<=Math.ceil(h)+1;v++){const b=Math.abs(v),cor=i<3?(b<1?"#ffffff":"#ffe49a"):b>h?"#0a0709":b>h*.8?"#ffe49a":b>h*.6?"#f0c060":b>h*.42?"#c02a2a":"#170a0e";px(c,T.x+ca*u-sa*v,T.y+sa*u+ca*v,cor,i>8?.7:1,2,1);}}});
        luz(s,"#ffe9c0",.4,3*FQ);
        setTimeout(()=>{for(let i=0;i<22;i++)pedra(s,T.x+R(-T.s*.4,T.s*.4),T.y+R(-T.s*.2,T.s*.4),{vx:R(-2.4,2.4),vy:-R(.8,3)});spray(s,T.x,T.y,24,["#ffe49a","#f0c060","#ff4a3a","#ffffff"],{sp:3.4,g:.06,size:2});for(let i=0;i<7;i++)part(s,{x:T.x+R(-T.s*.4,T.s*.4),y:T.y+T.s*.4,vx:R(-.5,.5),vy:-R(.1,.4),life:36,kind:"smoke",c:"#4a3f46",size:4});},3*FQ);}
    }
  };
  const acha=n=>K()&&G[String(n||"").trim().toLowerCase()]||null;
  const pr=(field,o)=>{const k=K(),s=k.get(field),A=k.P(s,o.from),B=k.P(s,o.to);return [s,A,B,Math.sign(B.x-A.x)||1];};
  window.hhLycanFx={tem:n=>!!acha(n),
    carga(field,o){const g=acha(o.move);if(!g?.carga)return 0;const [s,A,,d]=pr(field,o);return g.carga(s,A,d);},
    vai(field,o){const [s,A,B,d]=pr(field,o);return acha(o.move).vai(s,A,B,d);},
    /* em que instante do acerto o golpe pesa mais (para o tremor) */
    peso:n=>({"solar fang":3*FQ,"rough slash":3*FQ,"supreme blade":140})[String(n).toLowerCase()]||40,
    bate(field,o){const k=K(),s=k.get(field),T=k.P(s,o.at);acha(o.move).bate(s,T,o.d||1,{n:o.n||0,big:o.big});}};
})();
