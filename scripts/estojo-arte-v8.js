/* ============================================================
   V8 — Desenho do estojo de insígnias, ponto por ponto, nas cores que a
   pessoa escolheu. Quem usa: badge-case-v8.js.
   hhEstojo.monta({mat,cor,veludo,cols,n}) → {bandeja,forro,tampa,W,H,HF,casas:[[x,y]…]}
   Tudo em pontos do desenho; a tela mostra cada um com 2 px ou mais.
   ============================================================ */
(function(root){
  "use strict";
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=c=>"#"+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join(""),mix=(a,b,t)=>hex(rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*t));
  /* rampa de 6 tons: a sombra puxa para o roxo e a luz para o creme, como no resto do jogo */
  const rampa=c=>[mix(c,"#fff2d0",.55),mix(c,"#fff2d0",.24),c,mix(c,"#1c0c28",.26),mix(c,"#1c0c28",.5),mix(c,"#140a1e",.76)];
  const OURO=["#fff6b4","#ffd84c","#e8a82c","#b06c1c","#74440f","#3c220c"],INK="#1c1218",B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const sorte=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  function tela(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");return {c,g,p(x,y,k){g.fillStyle=k;g.fillRect(x,y,1,1);},r(x,y,w,h,k){g.fillStyle=k;g.fillRect(x,y,w,h);}};}
  const meio=(v,x,y)=>{const i=Math.floor(v);return i+((v-i)*16>B[y&3][x&3]?1:0);},lim=(v,a,b)=>Math.max(a,Math.min(b,v));
  /* ---------- superfície do material ---------- */
  function materia(t,x0,y0,w,h,mat,cor){
    const C=mat==="metal"?rampa(mix(cor,"#a8b4c8",.55)):mat==="marmore"?["#ffffff","#f8f4ea",mix(cor,"#ece6da",.88),mix(cor,"#c8c0b8",.8),mix(cor,"#948c90",.7),"#4c4450"]:rampa(cor),R=sorte(w*31+h),v=(y,x)=>{
      const lz=2.1+(y/h)*.9;
      if(mat==="couro"){const n=((x*7+y*13)^(x*3+y*5))%9;return lz+(n===0?.9:n===4?-.7:0);}
      if(mat==="madeira"){const o=Math.sin((y+Math.sin(x*.045)*3.2)*.95)+Math.sin(x*.02+y*.4)*.6;return lz+(o>1.05?.95:o<-1.05?-.7:0);}
      if(mat==="metal"){const f=((x+y*2)%74+74)%74;return (f<9?.8:f<13?1.5:lz-.1)+((y*5+(x>>4)*3)%4===0?.35:0);}
      return y/h*.9+1.1;};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)t.p(x0+x,y0+y,C[lim(meio(v(y,x),x,y),0,4)]);
    if(mat==="marmore")for(let i=0;i<Math.ceil(w*h/2600)+2;i++){let x=R()*w,y=R()*h,a=.5+R();for(let k=0;k<70;k++){x+=Math.cos(a);y+=Math.sin(a);a+=(R()-.5)*.7;if(x>=0&&y>=0&&x<w&&y<h){t.p(x0+(x|0),y0+(y|0),C[k%9<6?3:4]);}}}
    return C;
  }
  /* caixa com quina quadrada em degrau, brilho em cima e sombra embaixo */
  function caixa(t,x,y,w,h,mat,cor){
    const C=materia(t,x,y,w,h,mat,cor);t.r(x+1,y+1,w-2,1,C[0]);t.r(x+1,y+2,w-2,1,C[1]);t.r(x+1,y+1,1,h-2,C[1]);t.r(x+w-2,y+2,1,h-3,C[3]);t.r(x+1,y+h-3,w-2,1,C[3]);t.r(x+1,y+h-2,w-2,1,C[4]);
    t.r(x,y,w,1,INK);t.r(x,y+h-1,w,1,INK);t.r(x,y,1,h,INK);t.r(x+w-1,y,1,h,INK);for(const [a,b] of [[0,0],[w-1,0],[0,h-1],[w-1,h-1]])t.g.clearRect(x+a,y+b,1,1);for(const [a,b] of [[1,1],[w-2,1],[1,h-2],[w-2,h-2]])t.p(x+a,y+b,INK);return C;
  }
  function canto(t,x,y,sx,sy){for(let j=0;j<13;j++)for(let i=0;i<13;i++){if(i+j>14&&i>4&&j>4)continue;const b=i+j===14||i===12||j===12||(i===5&&j>8)||(j===5&&i>8);t.p(x+sx*i,y+sy*j,b?OURO[4]:i+j<4?OURO[0]:i+j<9?OURO[1]:OURO[2]);}t.p(x+sx*4,y+sy*4,OURO[5]);t.p(x+sx*3,y+sy*3,OURO[4]);}
  const cantos=(t,x,y,w,h)=>{canto(t,x+1,y+1,1,1);canto(t,x+w-2,y+1,-1,1);canto(t,x+1,y+h-2,1,-1);canto(t,x+w-2,y+h-2,-1,-1);};
  function costura(t,x,y,w,h,mat,C){
    const [a,b]=mat==="couro"?["#ffe4a8",C[4]]:mat==="marmore"?[OURO[1],OURO[3]]:mat==="metal"?[C[4],C[0]]:[C[4],C[1]];
    const P=(px,py,i)=>{if(mat==="couro"){if(i%6<4){t.p(px,py,a);t.p(px,py+1,b);}}else if(mat==="metal"){if(i%18===0){t.r(px-1,py-1,3,3,C[4]);t.p(px,py,C[1]);t.p(px-1,py-1,C[0]);}}else{t.p(px,py,a);t.p(px,py+1,b);}};
    for(let i=0;i<w;i++){P(x+i,y,i);P(x+i,y+h,i);}for(let i=1;i<h;i++){P(x,y+i,i);P(x+w-1,y+i,i);}
  }
  /* veludo acolchoado: losangos com botão, luz vinda de cima */
  function forro(t,x0,y0,w,h,cor,passo=16){
    const C=rampa(cor);for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const d=Math.hypot((x-w/2)/(w*.62),(y-h*.32)/(h*.8)),u=((x+y)%passo+passo)%passo,v=((x-y)%passo+passo)%passo;let k=1.05+d*1.75;if(!u||!v)k+=1;else if(u===1||v===passo-1)k-=.55;t.p(x0+x,y0+y,C[lim(meio(k,x,y),1,5)]);}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x+y)%passo===0&&(((x-y)%passo)+passo)%passo===0&&x>1&&y>1&&x<w-2&&y<h-2){t.r(x0+x-1,y0+y-1,2,2,C[4]);t.p(x0+x-1,y0+y-1,C[0]);}
    for(let i=0;i<4;i++){t.g.globalAlpha=[.62,.42,.26,.12][i];t.r(x0,y0+i,w,1,"#0c0612");t.r(x0+i,y0,1,h,"#0c0612");t.r(x0+w-1-i,y0,1,h,"#0c0612");}t.g.globalAlpha=1;return C;
  }
  /* encaixe redondo e fundo, com a plaquinha do nome embaixo */
  function casa(t,cx,cy,r,C){
    for(let y=-r-2;y<=r+2;y++)for(let x=-r-2;x<=r+2;x++){const d=Math.hypot(x+.5,y+.5);if(d>r+2)continue;
      if(d>r+1)t.p(cx+x,cy+y,y<0?C[4]:C[1]);else if(d>r)t.p(cx+x,cy+y,INK);else{const q=(y+x*.35)/r;t.p(cx+x,cy+y,d>r-2&&q<0?"#0a0510":q<-.35?mix(C[5],"#08040c",.45):meio(q+1,x&3,y&3)>1?C[4]:C[5]);}}
  }
  function placa(t,x,y,w,h){t.r(x,y,w,h,OURO[5]);t.r(x+1,y+1,w-2,h-2,OURO[2]);t.r(x+1,y+1,w-2,1,OURO[0]);t.r(x+1,y+2,w-2,Math.ceil((h-3)/2),OURO[1]);t.r(x+1,y+h-2,w-2,1,OURO[3]);for(const i of [3,w-5]){t.r(x+i,y+(h>>1)-1,2,2,OURO[4]);t.p(x+i,y+(h>>1)-1,OURO[0]);}for(const [a,b] of [[0,0],[w-1,0],[0,h-1],[w-1,h-1]])t.p(x+a,y+b,OURO[4]);}
  function fecho(t,x,y){t.r(x-11,y,22,13,INK);t.r(x-10,y+1,20,11,OURO[2]);t.r(x-10,y+1,20,2,OURO[0]);t.r(x-10,y+3,20,3,OURO[1]);t.r(x-10,y+10,20,2,OURO[3]);t.r(x-3,y+4,6,5,INK);t.r(x-2,y+5,4,3,OURO[4]);t.p(x-2,y+5,OURO[1]);}
  /* louros abertos em volta de um medalhão */
  function louros(t,cx,cy,r,K=OURO){
    for(const s of [-1,1])for(let i=0;i<8;i++){const a=Math.PI/2-s*(.35+i*.31),x=cx+Math.cos(a)*(r+4),y=cy+Math.sin(a)*(r+4);for(let j=-2;j<=2;j++)for(let k=-3;k<=3;k++){const c=Math.cos(a+s*.9),q=Math.sin(a+s*.9),u=k*c+j*q,v=-k*q+j*c;if((u/3.4)**2+(v/1.6)**2<=1)t.p(Math.round(x+k),Math.round(y+j),v<-.3?K[0]:u>1?K[3]:K[1]);}}
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x+.5,y+.5);if(d>r)continue;const l=(-x-y)/r;t.p(cx+x,cy+y,d>r-1?K[5]:d>r-3?(l>.3?K[0]:l<-.5?K[3]:K[1]):d>r-4?K[4]:l>.5?K[1]:l<-.6?K[3]:K[2]);}
  }
  const memo=new Map();
  function monta({mat="couro",cor="#7a2e2a",veludo="#5a1830",cols=6,n=18}){
    const id=[mat,cor,veludo,cols,n].join();if(memo.has(id))return memo.get(id);
    const CW=48,CH=60,M=13,F=4,fil=Math.ceil(n/cols),W=cols*CW+2*(M+F),gh=fil*CH+4,H=gh+2*M+16,HF=cols>4?64:58,casas=[];
    /* bandeja */
    const a=tela(W,H),C=caixa(a,0,0,W,H,mat,cor);costura(a,5,5,W-10,H-12,mat,C);a.r(M-1,M-1,W-2*M+2,gh+2,INK);a.r(M-1,M+gh+1,W-2*M+2,1,C[1]);a.r(M+W-2*M+1,M,1,gh+1,C[1]);const Vc=forro(a,M,M,W-2*M,gh,veludo);
    for(let i=0;i<fil*cols;i++){const l=Math.floor(i/cols),falta=l===fil-1?(fil*cols-n)*CW/2:0;if(i>=n)break;const x=M+F+(i%cols)*CW+CW/2+Math.round(falta),y=M+3+l*CH+22;casa(a,x,y,18,Vc);casas.push([x,y]);}
    cantos(a,0,0,W,H);placa(a,(W>>1)-62,H-19,124,15);
    /* forro da tampa aberta, com a dobradiça embaixo */
    const b=tela(W,HF);caixa(b,3,0,W-6,HF-5,mat,cor);b.r(11,8,W-22,HF-20,INK);const f=rampa(veludo);forro(b,12,9,W-24,HF-22,veludo,14);louros(b,W>>1,9+((HF-22)>>1),13);cantos(b,3,0,W-6,HF-5);
    for(let y=0;y<HF;y++)for(let x=0;x<W;x++)if(y>HF-14&&(x+y)%2===0){b.g.globalAlpha=.35;b.p(x,y,x<3||x>=W-3?"rgba(0,0,0,0)":INK);b.g.globalAlpha=1;}
    for(const x of [Math.round(W*.2),Math.round(W*.8)]){b.r(x-12,HF-9,24,9,INK);b.r(x-11,HF-8,22,8,OURO[2]);b.r(x-11,HF-8,22,2,OURO[0]);for(let i=-7;i<=7;i+=7){b.r(x+i-1,HF-5,2,2,OURO[4]);}}
    /* tampa fechada */
    const t=tela(W,H),D=caixa(t,0,0,W,H,mat,cor);costura(t,8,8,W-16,H-18,mat,D);const cx=W>>1,cy=Math.round(H*.4),R=cols>4?28:26;
    for(let i=0;i<2;i++){const m=16+i*3;t.r(m,m,W-2*m,1,i?D[1]:D[4]);t.r(m,H-m-3,W-2*m,1,i?D[1]:D[4]);t.r(m,m,1,H-2*m-2,i?D[1]:D[4]);t.r(W-m-1,m,1,H-2*m-2,i?D[1]:D[4]);}
    louros(t,cx,cy,R);cantos(t,0,0,W,H);placa(t,cx-(cols>4?100:68),cy+R+16,cols>4?200:136,22);fecho(t,cx,H-14);
    const o={bandeja:a.c.toDataURL(),forro:b.c.toDataURL(),tampa:t.c.toDataURL(),W,H,HF,casas,selo:[cx,cy],nome:cy+R+27};memo.set(id,o);if(memo.size>24)memo.delete(memo.keys().next().value);return o;
  }
  /* sala do estojo: parede com lambri, prateleira e a luz do abajur em degraus */
  let sala_="";
  function sala(){
    if(sala_)return sala_;const W=360,H=300,t=tela(W,H),P=rampa("#2f5a52"),M=rampa("#7c4a2c"),r=sorte(9);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-W/2)/210,(y-70)/170);
      if(y<206){const u=x%24-12,v=(y+(Math.floor(x/24)%2)*12)%24-12,s=Math.abs(u)+Math.abs(v),m=s===7||s<2||(Math.abs(u)===Math.abs(v)&&s<7&&s>3);t.p(x,y,P[lim(meio(1.7+d*1.7+(m?-.8:0),x,y),1,5)]);}
      else{const c=x%60,b=y===206||y===214||c===0,e=y===207||y===215||c===1,i=c>9&&c<51&&y>224&&y<284,ib=i&&(c===10||y===225),ie=i&&(c===50||y===283);t.p(x,y,M[lim(meio((b?5:e?.6:ib?4.6:ie?.8:i?2.9:2.1)+d*.9,x,y),0,5)]);}}
    return sala_=t.c.toDataURL();
  }
  /* palco da ficha: pedestal, cortina e raio de luz na cor do tipo */
  const pal=new Map();
  function palco(cor){
    if(pal.has(cor))return pal.get(cor);const W=240,H=100,t=tela(W,H),C=rampa(mix(cor,"#2a2040",.55)),S=["#fffaf0","#e8dcc8","#c8b8a4","#988478","#685058","#2c1e2c"];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.abs(x-120),luz=d<16+y*.42,u=(x+Math.round(Math.sin(y*.04)*2))%20,ct=d>84;t.p(x,y,ct?C[lim((u<3?1:u<9?2:u<15?3:4),0,5)]:C[lim(meio((luz?1.1:2.9)+Math.abs(y-40)/70+(luz?d/60:0),x,y),0,5)]);}
    for(const x of [35,204])t.r(x,0,1,H,C[5]);
    for(let y=84;y<H;y++)for(let x=0;x<W;x++)t.p(x,y,y===84?C[5]:C[lim(meio(2.4+(y-84)/9+Math.abs(x-120)/110,x,y),1,5)]);
    for(const [a,y,h] of [[30,74,5],[24,79,8],[34,87,7]]){t.r(120-a-1,y,a*2+2,h+1,S[5]);t.r(120-a,y+1,a*2,h-1,S[2]);t.r(120-a,y+1,a*2,1,S[0]);t.r(120-a,y+2,Math.round(a*.7),h-2,S[1]);t.r(120+a-7,y+2,7,h-2,S[3]);}
    const u=t.c.toDataURL();pal.set(cor,u);return u;
  }
  root.hhEstojo={monta,sala,palco};
})(window);
