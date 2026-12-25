/* ============================================================
   V8 — Peças em pixel art do Modo Pokédex, na cor da carcaça escolhida.
   Desenha tudo num canvas pequeno e entrega como variáveis de css (--px-*);
   quem usa é styles/pokedex-modo-v8.css, com 1 ponto = 3 px.
   ============================================================ */
(function(root){
  "use strict";
  const doc=root.document,html=doc.documentElement;
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=c=>"#"+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join(""),mix=(a,b,t)=>hex(rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*t));
  const rampa=c=>[mix(c,"#fff4dc",.62),mix(c,"#fff4dc",.28),c,mix(c,"#1c0c28",.3),mix(c,"#160a22",.55),mix(c,"#0c0714",.8)];
  const INK="#0b0f18",CINZA=["#ffffff","#e4ecf0","#bccad4","#8c9cac","#5c6878","#2c3440"],AZ=["#e4fbff","#8ce4ff","#3cb4f0","#1c74c4","#14447c","#0a1e40"],ESC=["#6c8c9c","#3c5464","#263a48","#182834","#0e1a24","#060e16"],B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function tela(w,h,f){const c=doc.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");const t={r(x,y,w,h,k){g.fillStyle=k;g.fillRect(x,y,w,h);},p(x,y,k){g.fillStyle=k;g.fillRect(x,y,1,1);},x(x,y,w=1,h=1){g.clearRect(x,y,w,h);},w,h};f(t);return `url(${c.toDataURL()})`;}
  const quina=(t,n=1)=>{for(let i=0;i<n;i++)for(const [a,b] of [[0,i],[t.w-n+i,0]]){}for(let j=0;j<n;j++){const k=n-j;t.x(0,j,k);t.x(t.w-k,j,k);t.x(0,t.h-1-j,k);t.x(t.w-k,t.h-1-j,k);}};
  /* placa de 9 pedaços: contorno, brilho em cima, sombra embaixo e quina em degrau */
  function placa(n,R,{q=2,fundo=R[2],alto=1,parafuso=false,dentro=null}={}){return tela(n,n,t=>{
    t.r(0,0,n,n,INK);t.r(1,1,n-2,n-2,fundo);t.r(1,1,n-2,1,R[0]);t.r(1,2,n-2,1,R[1]);t.r(1,1,1,n-2,R[1]);t.r(n-2,2,1,n-3,R[3]);t.r(1,n-2-alto,n-2,alto,R[3]);t.r(1,n-2,n-2,1,R[4]);
    if(parafuso)for(const x of [4,n-7])for(const y of [4,n-7]){t.r(x,y,3,3,R[4]);t.p(x,y,R[1]);t.p(x+1,y+1,R[5]);}
    if(dentro){t.r(5,5,n-10,n-10,R[4]);t.r(6,6,n-12,n-12,dentro);t.r(5,n-6,n-10,1,R[1]);}
    for(let j=0;j<q;j++)for(let i=0;i<q-j;i++)for(const [a,b] of [[i,j],[n-1-i,j],[i,n-1-j],[n-1-i,n-1-j]])t.x(a,b);
    for(let i=0;i<q;i++){const j=q-i;for(const [a,b] of [[i,j],[n-1-i,j],[i,n-1-j],[n-1-i,n-1-j]])t.p(a,b,INK);for(const [a,b] of [[j,i],[n-1-j,i],[j,n-1-i],[n-1-j,n-1-i]])t.p(a,b,INK);}
  });}
  const disco=(t,cx,cy,r,R,brilho=1)=>{for(let y=-r-1;y<=r+1;y++)for(let x=-r-1;x<=r+1;x++){const d=Math.hypot(x+.5,y+.5);if(d>r+.4)continue;const l=(-x-y*1.2)/r;t.p(cx+x,cy+y,d>r-.8?INK:l>.75?R[1]:l>-.35?R[2]:l>-.95?R[3]:R[4]);}if(brilho){const k=Math.max(1,Math.round(r*.28));t.r(cx-Math.round(r*.5),cy-Math.round(r*.55),k+1,k,R[0]);}};
  function pinta(cor){
    const R=rampa(cor),V={};
    V.casco=placa(24,R,{q:3,alto:2,parafuso:true});V.tampa=placa(24,R,{q:3,alto:2});V.vao=tela(16,16,t=>{t.r(0,0,16,16,INK);t.r(1,1,14,14,R[4]);t.r(1,1,14,1,R[5]);t.r(1,14,14,1,R[3]);quina(t,1);});
    V.bezel=tela(28,28,t=>{t.r(0,0,28,28,INK);t.r(1,1,26,26,CINZA[1]);t.r(1,1,26,1,CINZA[0]);t.r(1,1,1,26,CINZA[0]);t.r(26,1,1,26,CINZA[3]);t.r(1,24,26,2,CINZA[2]);t.r(1,26,26,1,CINZA[3]);for(let j=0;j<8;j++){t.x(0,27-j,8-j);t.p(8-j,27-j,INK);t.p(8-j,26-j,INK);t.p(9-j,26-j,CINZA[2]);}for(const [a,b] of [[0,0],[27,0],[27,27]])t.x(a,b);});
    V.vidro=tela(16,16,t=>{t.r(0,0,16,16,INK);t.r(1,1,14,14,ESC[2]);t.r(2,2,12,12,ESC[5]);t.r(2,2,12,1,"#02060a");t.r(3,13,10,1,ESC[3]);quina(t,1);});
    V.grade=tela(24,24,t=>{t.r(0,0,24,24,"#081a26");t.r(0,0,24,1,"#0e2a3a");t.r(0,0,1,24,"#0e2a3a");for(const [x,y] of [[0,0],[12,12]])t.p(x,y,"#1c5068");for(let y=1;y<24;y+=2)for(let x=y%4;x<24;x+=4)t.p(x,y,"#0a1f2c");});
    V.fundo=tela(64,64,t=>{t.r(0,0,64,64,"#0a121c");const L="#122230",M="#1a3444";for(const [x,y,w,h] of [[4,8,22,1],[26,8,1,14],[26,22,18,1],[44,22,1,20],[10,34,20,1],[30,34,1,18],[30,52,24,1],[54,4,1,30],[40,4,14,1],[4,50,14,1],[18,50,1,10]])t.r(x,y,w,h,L);for(const [x,y] of [[4,8],[44,42],[10,34],[54,52],[40,4],[54,34],[4,50],[18,60]]){t.r(x-1,y-1,3,3,M);t.p(x,y,"#2c6478");}for(let i=0;i<40;i++)t.p((i*37)%64,(i*23+7)%64,"#0e1a26");});
    for(const [n,C,on] of [["tecla",ESC,0],["tecla-on",AZ.map((c,i)=>mix(c,ESC[Math.min(5,i)],.18)),0],["tecla-cor",R,0],["tecla-ouro",["#fff6b4","#ffd84c","#e8a82c","#b06c1c","#74440f","#3c220c"],0]]){V[n]=placa(12,C,{q:1,alto:1});V[n+"-p"]=tela(12,12,t=>{t.r(0,0,12,12,INK);t.r(1,1,10,10,C[3]);t.r(1,1,10,1,C[4]);t.r(1,2,1,9,C[4]);t.r(1,10,10,1,C[2]);quina(t,1);});}
    V.lcd=tela(16,16,t=>{t.r(0,0,16,16,INK);t.r(1,1,14,14,"#4c6c2c");t.r(2,2,12,12,"#9cc45c");t.r(2,2,12,1,"#6c9440");t.r(2,2,1,12,"#7ca44c");t.r(2,13,12,1,"#b4d874");quina(t,1);});
    V.lente=tela(30,30,t=>{disco(t,15,15,14,CINZA,0);disco(t,15,15,11,AZ);disco(t,15,16,6,[AZ[0],AZ[0],AZ[1],AZ[2],AZ[3]],0);t.r(9,8,4,2,"#fff");t.r(8,10,2,3,"#fff");t.p(19,20,AZ[0]);t.p(20,19,AZ[0]);});
    for(const [n,c] of [["led-r","#f03848"],["led-y","#ffcc30"],["led-g","#40d468"]])V[n]=tela(9,9,t=>disco(t,4,4,4,rampa(c)));
    const cruz=(ap)=>tela(39,39,t=>{const C=ESC;for(const [x,y,w,h] of [[13,0,13,39],[0,13,39,13]])t.r(x,y,w,h,INK);for(const [x,y,w,h] of [[14,1,11,37],[1,14,37,11]])t.r(x,y,w,h,C[2]);t.r(14,1,11,1,C[0]);t.r(1,14,13,1,C[0]);t.r(25,14,13,1,C[0]);t.r(1,24,13,1,C[4]);t.r(25,24,13,1,C[4]);t.r(14,37,11,1,C[4]);t.r(1,14,1,11,C[1]);t.r(14,1,1,13,C[1]);t.r(24,1,1,13,C[3]);t.r(37,14,1,11,C[3]);disco(t,19,19,4,[C[3],C[3],C[4],C[3],C[2]],0);for(let i=0;i<4;i++){const k="#9cc4d4";t.r(19-i,4+i,i*2+1,1,k);t.r(19-i,34-i,i*2+1,1,k);t.r(4+i,19-i,1,i*2+1,k);t.r(34-i,19-i,1,i*2+1,k);}for(const [x,y] of [[13,0],[25,0],[13,38],[25,38],[0,13],[0,25],[38,13],[38,25]])t.x(x,y);});V.cruz=cruz();
    for(const [n,C] of [["bot-a",AZ],["bot-b",["#fff0c8","#ffb850","#e8803c","#ac4c28","#6c2c1c","#341410"]]]){V[n]=tela(21,24,t=>{disco(t,10,13,10,[C[4],C[4],C[4],C[4],C[5]],0);disco(t,10,10,10,C);});V[n+"-p"]=tela(21,24,t=>{disco(t,10,13,10,[C[2],C[2],C[3],C[3],C[4]],0);});}
    V.dobra=tela(12,48,t=>{t.r(0,0,12,48,INK);for(let x=0;x<12;x++)t.r(x,0,1,48,[R[5],R[4],R[3],R[2],R[1],R[0],R[1],R[2],R[2],R[3],R[4],R[5]][x]);t.r(0,0,12,1,INK);t.r(0,20,12,1,INK);t.r(0,21,12,6,R[4]);t.r(4,22,4,4,CINZA[2]);t.r(4,22,3,1,CINZA[0]);t.r(4,25,4,1,CINZA[4]);t.r(0,27,12,1,INK);});
    V.som=tela(26,17,t=>{t.r(0,0,26,17,INK);t.r(1,1,24,15,R[4]);t.r(1,15,24,1,R[2]);for(let i=0;i<5;i++){t.r(4+i*4,3,2,11,INK);t.r(5+i*4,3,1,11,R[5]);}quina(t,1);});
    V.grelha=tela(18,14,t=>{for(let i=0;i<4;i++){t.r(0,i*4,18,2,CINZA[5]);t.r(0,i*4+1,18,1,CINZA[3]);}});
    V.coracao=tela(9,8,t=>{const G=["..#...#..",".###.###.","#########","#########",".#######.","..#####..","...###...","....#...."];G.forEach((l,y)=>[...l].forEach((c,x)=>c==="#"&&t.p(x,y,y<2&&x<4?"#ffc4d0":x>5?"#c8284c":"#f8486c")));});
    V.bola=tela(11,11,t=>{disco(t,5,5,5,rampa("#f03848"),0);for(let y=6;y<11;y++)for(let x=0;x<11;x++)if(Math.hypot(x-4.5,y-4.5)<4.6)t.p(x,y,y>8?CINZA[2]:CINZA[0]);t.r(0,5,11,1,INK);t.r(4,4,3,3,INK);t.p(5,5,"#fff");});
    return V;
  }
  let feita="";
  function aplica(){
    if(html.dataset.sheetMode!=="pokedex")return;let c=(html.style.getPropertyValue("--pokedex-color")||"").trim();if(!/^#[0-9a-f]{6}$/i.test(c))c="#e31b3d";if(c===feita)return;feita=c;const V=pinta(c);
    let st=doc.getElementById("dexArte");if(!st){st=doc.createElement("style");st.id="dexArte";doc.head.append(st);}st.textContent=`html[data-sheet-mode="pokedex"]{${Object.entries(V).map(([k,v])=>`--px-${k}:${v}`).join(";")}}`;
  }
  /* gráfico hexagonal dos atributos, em pontos grandes */
  function hexagono(cv,vals,cor,sel=-1,base=null){
    const W=cv.width=150,H=cv.height=128,g=cv.getContext("2d"),cx=75,cy=64,R=46,P=(x,y,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),1,1);},pt=(i,k)=>{const a=-Math.PI/2+i*Math.PI/3;return [cx+Math.cos(a)*R*k,cy+Math.sin(a)*R*k];},ln=(a,b,c)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(let i=0;i<=n;i++)P(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,c);};
    g.clearRect(0,0,W,H);for(const k of [.25,.5,.75,1])for(let i=0;i<6;i++)ln(pt(i,k),pt((i+1)%6,k),k===1?"#3c7c94":"#17394a");for(let i=0;i<6;i++)ln([cx,cy],pt(i,1),"#17394a");
    const Q=vals.map((v,i)=>pt(i,Math.max(.06,v))),dentro=(x,y)=>{let r=false;for(let i=0,j=5;i<6;j=i++){const [a,b]=Q[i],[c,d]=Q[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r;}return r;},[a,b]=[mix(cor,"#ffffff",.12),mix(cor,"#081a26",.42)];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(dentro(x+.5,y+.5))P(x,y,(x+y)%2?b:mix(cor,"#081a26",.58));
    if(base){const Z=base.map((v,i)=>pt(i,Math.max(.06,v)));for(let i=0;i<6;i++){const p=Z[i],q=Z[(i+1)%6],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1]));for(let k=0;k<n;k+=3)P(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n,"#ffffff");}}
    for(let i=0;i<6;i++)ln(Q[i],Q[(i+1)%6],a);Q.forEach(([x,y],i)=>{g.fillStyle=INK;const s=i===sel?4:2;g.fillRect(Math.round(x)-s,Math.round(y)-s,s*2+1,s*2+1);g.fillStyle=i===sel?"#ffd84c":"#ffffff";g.fillRect(Math.round(x)-s+1,Math.round(y)-s+1,s*2-1,s*2-1);});
  }
  aplica();if(root.MutationObserver)new MutationObserver(aplica).observe(html,{attributes:true,attributeFilter:["data-sheet-mode","style"]});
  root.hhDexArte={pinta,hexagono,aplica};
})(window);
