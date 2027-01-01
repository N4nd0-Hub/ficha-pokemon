/* ============================================================
   V8 — Chegadas: o letreiro de quem entra numa cidade, a abertura de quem
   muda de região e a cena exclusiva de Frostrine (a tela congela, o nome
   nasce no gelo e a névoa fecha o caminho).
   Tudo em pontos inteiros, quadro a quadro. O motor (world-engine-v8.js) diz
   onde o jogador chegou; aqui fica o que se vê.
   ============================================================ */
(function(root){
  "use strict";
  /* c: letra de cima para baixo (4 tons) · k: contorno · f: fundo · e: brilho · p: o que passa pela tela · j: jeito de a letra aparecer */
  const T={
    mata:{c:["#f4ffc8","#b8e468","#6cb444","#3c7c3c"],k:"#12281c",f:"#0e2418",e:"#ffffff",p:"folha",q:["#c8ec84","#84c45c","#4c9444","#ffd45c"],j:"sobe",d:"musgo"},
    mar:{c:["#ffffff","#b8f0f8","#58bce0","#2878b4"],k:"#0c2440",f:"#0a2038",e:"#ffffff",p:"bolha",q:["#ffffff","#a8ecf4","#54b8d8"],j:"onda"},
    pedra:{c:["#fff4d4","#dcc89c","#ac9068","#745c44"],k:"#241c18",f:"#1e1814",e:"#ffffff",p:"poeira",q:["#dcc89c","#ac9068","#84c45c"],j:"cai",d:"musgo"},
    gelo:{c:["#ffffff","#d4f4ff","#8cccf0","#4c88cc"],k:"#10203c",f:"#0e1c38",e:"#ffffff",p:"neve",q:["#ffffff","#d4f0ff","#a0d0f0"],j:"cristal",d:"neve"},
    ceu:{c:["#fffce0","#ffe48c","#e8b040","#a87020"],k:"#2c2048",f:"#241c40",e:"#ffffff",p:"pena",q:["#ffffff","#e0d8f4","#ffe48c"],j:"sobe"},
    fogo:{c:["#fff4b0","#ffb83c","#f06420","#a82818"],k:"#1c0808",f:"#1c0a08",e:"#ffffff",p:"brasa",q:["#fff0a0","#ff9a3c","#e8481c"],j:"queima"},
    areia:{c:["#fff8dc","#ffdc8c","#dc9c4c","#9c5c2c"],k:"#301808",f:"#2c180c",e:"#ffffff",p:"areia",q:["#ffe8b0","#e8b46c","#c08048"],j:"queima"},
    neon:{c:["#ffffff","#8cf8ff","#3cb4f8","#7c58e8"],k:"#080c28",f:"#080c24",e:"#ff5cc8",p:"dados",q:["#54f0ff","#ff5cc8","#8c6cff"],j:"pisca",d:"linhas"},
    laca:{c:["#fff8e0","#ffd070","#e05048","#9c2038"],k:"#200810",f:"#200c14",e:"#ffffff",p:"petala",q:["#fff0f6","#ffc8dc","#f090b8"],j:"sobe"},
    veneno:{c:["#f8ffc0","#c8f45c","#78b02c","#486c28"],k:"#1c1030",f:"#1a102c",e:"#ffffff",p:"acido",q:["#e8ff8c","#a8e048","#7c48a0"],j:"derrete"},
    sombra:{c:["#ffe0d8","#ff8c7c","#c4304c","#6c1838"],k:"#08040e",f:"#0c0614",e:"#ffffff",p:"morcego",q:["#1a0c24","#3c1c40","#ff6c60"],j:"queima"},
    alma:{c:["#ffffff","#c8fff0","#68ccb8","#388080"],k:"#0c2024",f:"#0c1c22",e:"#ffffff",p:"alma",q:["#ffffff","#a8f8e8","#48b8ac"],j:"onda"},
    sonho:{c:["#ffffff","#ffd0f0","#d890e8","#8858c0"],k:"#201038",f:"#1e1034",e:"#ffffff",p:"estrela",q:["#ffffff","#ffb8e0","#d0b0ff"],j:"cristal"},
    fada:{c:["#ffffff","#ffd4e8","#f488b8","#b04880"],k:"#341430",f:"#2c1228",e:"#ffffff",p:"petala",q:["#ffffff","#ffc0da","#fff4b8"],j:"sobe"},
    aco:{c:["#ffffff","#d8e4f0","#94a8c4","#506484"],k:"#101828",f:"#101824",e:"#ffffff",p:"faisca",q:["#ffffff","#ffe48c","#ff9a3c"],j:"cai",d:"linhas"},
    arena:{c:["#fff8dc","#ffd07c","#e08a3c","#983c20"],k:"#281008",f:"#281408",e:"#ffffff",p:"poeira",q:["#ffe0a0","#e8b46c","#c08048"],j:"cai"},
    luz:{c:["#ffffff","#fff4c0","#f4cc60","#b88828"],k:"#3c2c14",f:"#2c2010",e:"#ffffff",p:"luz",q:["#ffffff","#fff4c0","#f4cc60"],j:"cristal"},
    inseto:{c:["#fcffd8","#dcf078","#a4b83c","#607024"],k:"#1c200c",f:"#1a1e0c",e:"#ffffff",p:"petala",q:["#ffffff","#ffc8dc","#d8f060"],j:"sobe"}
  };
  const REG={sylphora:"mata",nerona:"mar",altamuralha:"pedra",frostrine:"gelo",aelora:"ceu",typhon:"fogo",lethe:"areia",neoastra:"neon",hydralis:"veneno",erebos:"sombra",asphodel:"alma",oneiros:"sonho",drakonthea:"gelo",charis:"fada",chalybe:"aco",agon:"arena",pinaculo:"luz",khrysalis:"inseto"};
  const CIDADE={helikon:"laca"};
  /* o que mostrar: a = de onde veio {reg, fora}, m = mapa novo, r = região, cidade = é uma cidade */
  function decide(a,m,r,cidade){
    if(!r||m.region==="chale"||m.kind==="in")return null;
    const tema=CIDADE[m.id]||REG[m.region]||"mata";
    if(a.reg!==m.region)return {tipo:m.region==="frostrine"&&a.reg?"gelo":"regiao",nome:r.name,sub:m.name!==r.name?m.name:r.biome,tema:REG[m.region]||"mata"};
    if(cidade&&a.fora!==m.id)return {tipo:"cidade",nome:m.name,sub:m.name!==r.name?r.name:r.biome,tema};
    return null;
  }
  /* quebra o nome em duas linhas parecidas */
  function parte(s){const w=s.split(" ");if(w.length<2)return [s];let b=null;for(let i=1;i<w.length;i++){const a=[w.slice(0,i).join(" "),w.slice(i).join(" ")],d=Math.max(a[0].length,a[1].length);if(!b||d<b.d)b={d,a};}return b.a;}
  const H2=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
  if(typeof module!=="undefined"&&module.exports){module.exports={T,REG,decide,parte,H2};return;}

  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>BAY[(y&3)*4+(x&3)],cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const novo=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,w);c.height=Math.max(1,h);return c;};

  /* ---------- letras: cada uma vira um desenho com contorno, em 8 etapas de surgimento ---------- */
  const M=8,ET=8;   // folga em volta da letra (gelo que pende, sombra)
  function letras(nome,tema,gelo){
    const e=root.hhLetreiro.escreve(nome),t=T[tema],B=e.L.map(([x,w])=>({x,w:w,px:[]}));for(const [x,y,i] of e.px)B[i].px.push([x-B[i].x,y]);
    const A0=root.hhLetreiro.ACIMA,AL=root.hhLetreiro.ALT;
    const cor=(y,x,i)=>{const v=(y-A0)/AL*4+(bay(x,y)-.5)*.9;return t.c[cl(Math.floor(v),0,3)];};
    B.forEach((b,i)=>{
      const S=new Map,k=(x,y)=>x+","+y;let x0=0;for(const [x,y] of b.px)S.set(k(x,y),cor(y,x+b.x,i));
      const tem=(x,y)=>S.has(k(x,y)),base=[...b.px];
      for(const [x,y] of base){if(!tem(x-1,y)&&!tem(x,y-1))S.set(k(x,y),t.e);else if(!tem(x+1,y)&&y>A0+2)S.set(k(x,y),t.c[3]);if(t.d==="linhas"&&y%3===1&&y>A0+2)S.set(k(x,y),t.c[3]);}
      const extra=[];
      if(t.d==="neve"){for(const [x,y] of base)if(!tem(x,y-1)){const n=H2(x+b.x,y,3);if(y<A0+2||n>.5){extra.push([x,y-1,"#ffffff"]);if(n>.45&&y<A0+2)extra.push([x,y-2,"#f4fcff"]);}}
        for(const [x,y] of base)if(!tem(x,y+1)&&y>=A0+AL-1){const n=H2(x+b.x,y,5),h=n>.5?Math.round((n-.42)*(gelo?12:8)):0;for(let j=1;j<=h&&y+j<A0+AL+M-1;j++)extra.push([x,y+j,j===h?"#ffffff":j%2?"#bce8fc":"#8cccf0",j]);}}
      if(t.d==="musgo")for(const [x,y] of base)if(!tem(x,y-1)&&H2((x+b.x)>>1,y,4)>.55){extra.push([x,y-1,"#c8ec84"]);S.set(k(x,y),"#5c9c3c");if(H2(x+b.x,y,6)>.6)S.set(k(x,y+1),"#3c7434");}
      for(const [x,y,c] of extra)S.set(k(x,y),c);
      b.et=[];b.cw=b.w+M*2;b.ch=A0+AL+M*2;
      for(let q=1;q<=ET;q++){const cv=novo(b.cw,b.ch),g=cv.getContext("2d"),vis=[];
        for(const [key,c] of S){const [x,y]=key.split(",").map(Number),n=t.j==="cristal"?(1-(y-A0)/AL)*.62+H2(x+b.x,y,9)*.36:t.j==="derrete"?(y-A0)/AL*.7+H2(x+b.x,0,9)*.3:H2(x+b.x,y,9);if(q===ET||n<q/ET)vis.push([x,y,q<ET&&n>(q-1.3)/ET?t.e:c]);}
        g.fillStyle=t.k;for(const [x,y] of vis)for(const [a,z] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[1,2],[0,2],[-1,1]])g.fillRect(x+M+a,y+M-3+z,1,1);
        for(const [x,y,c] of vis){g.fillStyle=c;g.fillRect(x+M,y+M-3,1,1);}b.et.push(cv);}
    });
    return {w:e.w,h:A0+AL+M*2,B};
  }
  /* desenha uma linha de letras no instante u (segundos desde que ela começou); sai = 0…1 some */
  function linha(g,L,ox,oy,u,tema,sai,passo=.07){
    const t=T[tema],n=L.B.length;
    L.B.forEach((b,i)=>{
      let v=u-i*passo;if(v<0)return;let et=ET-1,dy=0,dx=0;const x=Math.round(ox+b.x-M),f=Math.floor(v*20);
      if(t.j==="sobe"){dy=[11,7,3,-2,-3,-1,0][Math.min(6,f)];et=Math.min(ET-1,f*2+1);}
      else if(t.j==="cai"){dy=[-26,-17,-7,2,-3,-1,0][Math.min(6,f)];}
      else if(t.j==="onda"){dy=[8,4,1,-1][Math.min(3,f)]||Math.round(Math.sin(v*3.2-i*.1)*1.3);if(f<3)et=f*2+2;}
      else if(t.j==="pisca"){if(f<9&&[1,0,1,0,0,1,1,0,1][f]===0)return;if(f<6)dx=[3,0,-2,0,0,1][f];else if(H2(Math.floor(u*9),i,2)>.985)return;}
      else et=Math.min(ET-1,Math.floor(v*13));
      if(sai>0)et=Math.min(et,Math.floor((1-sai)*ET+H2(i,1,3)*1.2)-1);if(et<0)return;
      g.drawImage(b.et[Math.min(ET-1,et)],x+dx,Math.round(oy+dy));
    });
    /* reflexo que atravessa o nome */
    const q=(u-n*passo-.45)*150;if(q>0&&q<L.w+40&&!sai){g.globalCompositeOperation="source-atop";g.globalAlpha=.75;g.fillStyle=t.e;for(let y=0;y<L.h;y++){const x=Math.round(ox+q-y*.7);g.fillRect(x,oy+y,3,1);g.fillRect(x+5,oy+y,1,1);}g.globalAlpha=1;g.globalCompositeOperation="source-over";}
  }

  /* ---------- o que passa pela tela: tudo sai do número da peça e do tempo, sem guardar estado ---------- */
  const MORC=[["k.....k","kk.k.kk",".kkkkk.","...k..."],["..k.k..",".kkkkk.","kk.k.kk","k.....k"]];
  function passa(g,W,H,t,tema,f,forca=1){
    const th=T[tema],[a,b,c,d]=th.q,P=(x,y,co,w=1,h=1)=>{g.fillStyle=co;g.fillRect(x|0,y|0,w,h);},N=Math.round(W*H/1050*forca),mod=(v,m)=>((v%m)+m)%m;
    for(let i=0;i<N;i++){const r=H2(i,1),s=H2(i,2),z=H2(i,3);if(z>f)continue;const q=th.q[i%th.q.length],fr=Math.floor(t*10+i);
      switch(th.p){
        case "folha":case "petala":{const x=mod(r*W+t*(26+s*30)+Math.sin(t*2+i)*8,W+12)-6,y=mod(s*H+t*(16+r*18),H+10)-5,v=fr>>1&3;if(v===0){P(x,y,q,3,1);P(x+1,y+1,q,2,1);}else if(v===1){P(x,y,q,2,2);}else if(v===2){P(x,y+1,q,3,1);P(x,y,q,2,1);}else P(x+1,y,q,1,3);break;}
        case "pena":{const x=mod(r*W+Math.sin(t*1.4+i)*14+t*9,W+12)-6,y=mod(s*H+t*(10+r*8),H+10)-5,l=Math.sin(t*1.4+i)>0;for(let j=0;j<5;j++)P(x+(l?j:-j),y+(j>>1),j<4?a:b,2,1);P(x+(l?5:-4),y+3,c);break;}
        case "neve":{const x=mod(r*W-t*(18+z*26)+Math.sin(t*2+i)*4,W),y=mod(s*H+t*(24+r*30),H);if(i%7===0){P(x-1,y,a,3,1);P(x,y-1,a,1,3);}else P(x,y,q,i%3?1:2,i%3?1:2);break;}
        case "brasa":{const x=mod(r*W+Math.sin(t*3+i)*6,W),y=H-mod(s*H+t*(34+r*50),H);P(x,y,y>H*.6?a:y>H*.3?b:c,i%4?1:2,i%4?1:2);if(i%5===0)P(x,y+2,c);break;}
        case "areia":{const x=mod(r*W+t*(150+s*150),W+40)-20,y=s*H+Math.sin(t*2+i)*3;P(x,y,q,4+(i%9),1);break;}
        case "bolha":{const x=r*W+Math.sin(t*2+i)*4,y=H-mod(s*H+t*(18+r*26),H+8);if(i%3===0){P(x+1,y,b,2,1);P(x+1,y+3,c,2,1);P(x,y+1,b,1,2);P(x+3,y+1,c,1,2);P(x+1,y+1,a);}else P(x,y,q);break;}
        case "acido":{const x=r*W;if(i%2){const y=mod(s*H+t*t*3+t*(50+r*50),H+8);P(x,y,a);P(x,y+1,b,1,3);P(x-1,y+3,b,3,2);}else{const y=H-mod(s*H+t*(14+r*18),H+8);P(x,y,b,2,1);P(x-1,y+1,b);P(x+2,y+1,b);P(x,y+2,c,2,1);}break;}
        case "poeira":{const x=mod(r*W+t*(10+s*14),W),y=mod(s*H-t*(3+r*5),H);P(x,y,q,i%4?1:2,1);break;}
        case "dados":{if(i%5===0){const y=s*H;if(H2(fr>>1,i,4)>.7)P(r*W,y,q,8+r*40,1);}else{const x=Math.floor(r*W/5)*5,y=mod(s*H+t*(40+r*70),H+14)-7;for(let j=0;j<5;j++)if(H2(i,j+(fr>>2),5)>.35)P(x,y-j*2,j?q:"#ffffff");}break;}
        case "morcego":{if(i%5)break;const A=MORC[(fr>>1)&1],x=mod(r*W+t*(40+s*50),W+14)-7,y=s*H*.8+Math.sin(t*3+i)*9;A.forEach((l,j)=>[...l].forEach((o,k)=>o==="k"&&P(x+k,y+j,a)));if(i%10===0){P(x+2,y+1,c);P(x+4,y+1,c);}break;}
        case "alma":{if(i%3)break;const y=H-mod(s*H+t*(14+r*16),H+14);for(let j=0;j<8;j++){const x=r*W+Math.sin(t*3+i+j*.6)*(1+j*.35);P(x,y+j,j<2?a:j<5?b:c,j<4?2:1,1);}break;}
        case "estrela":{const x=r*W,y=s*H,k=Math.floor(t*7+z*12)%8;if(k<1||k>4)break;P(x,y,a);if(k>1&&k<4){P(x-1,y,q,3,1);P(x,y-1,q,1,3);}if(k===3&&i%3===0){P(x-3,y,q,7,1);P(x,y-3,q,1,7);P(x,y,a);}break;}
        case "faisca":{const u=mod(t*(.7+r*.6)+z,1),o=Math.floor(t*(.7+r*.6)+z),cx=H2(i>>3,o,6)*W,cy=H2(i>>3,o,7)*H*.7,x=cx+(r-.5)*70*u,y=cy+(s-.8)*30*u+70*u*u;P(x,y,u<.3?a:u<.6?b:c,u<.5?2:1,1);break;}
        case "luz":{if(i<9){const x=mod(i/9*W*1.3+t*6,W*1.3)-20;g.globalAlpha=.13;g.fillStyle=i%2?b:c;for(let y=0;y<H;y+=1)if((y+i)%2)g.fillRect((x+y*.45)|0,y,8+i%3*5,1);g.globalAlpha=1;}else if(i%3===0)P(r*W,H-mod(s*H+t*12,H),q);break;}
      }}
  }

  /* ---------- gelo: lanças de cristal que nascem nas bordas e avançam, anel por anel, até o centro ---------- */
  function faceta(W,H){
    const n=W*H,te=new Float32Array(n).fill(99),co=new Uint8ClampedArray(n*3),tons=["#122448","#1c3c70","#2c609c","#4a90cc","#7cc0ec","#b4e4fa","#ffffff"].map(rgb),cx=W/2,cy=H*.44,RX=W/2,RY=H/2;
    const poe=(k,t,v)=>{const c=tons[v<0?0:v>6?6:v];te[k]=t;co[k*3]=c[0];co[k*3+1]=c[1];co[k*3+2]=c[2];};
    /* fundo: o que sobra entre as lanças, escuro no meio */
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=Math.hypot((x-cx)/RX,(y-cy)/RY),v=.2+r*1.5+Math.sin(x*.16+y*.31)*.35+(bay(x,y)-.5)*.9;poe(y*W+x,1.72-cl(r)*1.3+bay(x,y)*.14,Math.round(v));}
    /* uma lança: base larga, ponta fina; um lado recebe luz, o outro não */
    const lanca=(bx,by,an,len,larg,t0,cl0,sd)=>{
      const dx=Math.cos(an),dy=Math.sin(an),x0=Math.floor(Math.min(bx,bx+dx*len)-larg),x1=Math.ceil(Math.max(bx,bx+dx*len)+larg),y0=Math.floor(Math.min(by,by+dy*len)-larg),y1=Math.ceil(Math.max(by,by+dy*len)+larg),luz=dx*.5-dy*.9>0?1:-1;
      for(let y=Math.max(0,y0);y<=Math.min(H-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(W-1,x1);x++){
        const a=(x-bx)*dx+(y-by)*dy,b=-(x-bx)*dy+(y-by)*dx;if(a<0||a>len)continue;const m=larg*.5*Math.min(1,(1-a/len)*1.7)+.35;if(Math.abs(b)>m)continue;
        const s=b*luz,bo=m-Math.abs(b),veio=Math.abs(s-(H2(sd,1)-.5)*m*.8)<.6;let v=cl0+(s>0?1.3:-.4)-(a/len)*.5+(bay(x,y)-.5)*.7;if(bo<1)v=s>0?cl0+3.2:cl0-1.3;else if(veio)v+=1.5;if(a>len-4)v+=1.6;
        poe(y*W+x,t0+a*.0042,Math.round(v));}};
    /* de dentro para fora: as de fora ficam por cima e aparecem antes */
    const an=[.30,.48,.66,.84,1.02,1.22,1.44];an.forEach((r,q)=>{const m=Math.round(24+r*46),t0=1.34-r*.92;for(let i=0;i<m;i++){const w=(i+H2(i,q,1)*.9)/m*TAU,rr=r*(.94+H2(i,q,2)*.14),bx=cx+Math.cos(w)*RX*rr*1.06,by=cy+Math.sin(w)*RY*rr*1.1,d=Math.atan2(cy-by,cx-bx)+(H2(i,q,3)-.5)*.62,g=H2(i,q,4);lanca(bx,by,d,Math.min(W,H)*(.15+g*.20)*(.75+r*.3),9+H2(i,q,5)*13,Math.max(0,t0)+H2(i,q,6)*.16,.5+r*1.9+(H2(i,q,7)-.5)*1.1,i*7+q);}});
    return {W,H,te,co};
  }
  const TAU=Math.PI*2;
  function congela(img,G,u){const d=img.data,{te,co}=G;for(let k=0,n=te.length;k<n;k++){const q=k*4,v=u-te[k];if(v<=0){d[q+3]=0;continue;}if(v<.022){d[q]=d[q+1]=d[q+2]=255;}else{d[q]=co[k*3];d[q+1]=co[k*3+1];d[q+2]=co[k*3+2];}d[q+3]=v<.3&&v>=.022?205:244;}}

  /* ---------- névoa: rolos em três tons com a borda pontilhada ---------- */
  let ROLOS=null;
  function rolos(){if(ROLOS)return ROLOS;return ROLOS=[0,1,2,3].map(s=>{const w=124,h=84,c=novo(w,h),g=c.getContext("2d"),B=[];for(let i=0;i<9;i++)B.push([w*(.22+H2(i,s,1)*.56),h*(.38+H2(i,s,2)*.3),14+H2(i,s,3)*18]);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=-9;for(const [a,b,r] of B)m=Math.max(m,1-Math.hypot((x-a)*.8,y-b)/r);if(m<0||m<.3&&m*3.3<bay(x,y))continue;const v=m*1.2+(h*.5-y)/h*1.5+(bay(x,y)-.5)*.5;g.fillStyle=v>.95?"#f0f7ff":v>.55?"#d2e2f4":v>.12?"#aec6e2":"#88a4cc";g.fillRect(x,y,1,1);}return c;});}
  /* f: 0 aberta … 1 só um vão no meio … 2 tela toda coberta */
  function nevoa(g,W,H,t,f,sobe){
    const R=rolos(),nl=Math.ceil(H/26)+1;
    if(f>1.5){const k=(f-1.5)*2;g.globalAlpha=cl(k);g.fillStyle="#bcd0e8";g.fillRect(0,0,W,H);g.globalAlpha=1;}
    if(H>W*1.1){/* tela em pé: fecha por cima e por baixo, para não tapar o nome */const nc=Math.ceil(W/44)+2;for(let j=0;j<nc;j++)for(const s of [-1,1])for(let c=Math.ceil(f*H*.56/32);c>=0;c--){const q=H2(j,c,s+5),al=f*(H*.5)*(f>1?.62+.5*(f-1):.62)-c*32+Math.sin(t*.9+j+c)*5+q*14,y=s<0?al-70:H-al-14,x=j*44-62+Math.sin(t*.7+j*2+c)*6;if(y>H||y<-84)continue;g.drawImage(R[(j+c+(s>0?2:0))%4],Math.round(x),Math.round(y));}return;}
    for(let j=0;j<nl;j++)for(const s of [-1,1])for(let c=Math.ceil(f*W*.56/46);c>=0;c--){
      const q=H2(j,c,s+5),al=f*(W*.5)*(f>1?.62+.5*(f-1):.62)-c*46+Math.sin(t*.9+j+c)*7+q*20,x=s<0?al-104:W-al-20,y=j*26-46+Math.sin(t*.7+j*2+c)*5-(sobe||0)*(30+q*50);if(x>W||x<-124)continue;g.drawImage(R[(j+c+(s>0?2:0))%4],Math.round(x),Math.round(y));}
  }

  /* ---------- sons da cena, pelo mesmo botão de som do site ---------- */
  const nota=(f,ms,o)=>{try{root.hhClassicSfx?.nota?.(f,ms,o);}catch(e){}},sopro=(ms,o)=>{try{root.hhClassicSfx?.sopro?.(ms,o);}catch(e){}};

  root.hhChegada={T,REG,decide,
    monta(box,C){
      box.innerHTML='<canvas class="ch-fx"></canvas><canvas class="ch-tit"></canvas><p class="ch-sub"></p><p class="ch-l1"></p><p class="ch-l2"></p><canvas class="ch-nev"></canvas><button type="button" class="ch-pula">Pular</button><span class="ch-sr" role="status"></span>';
      const q=s=>box.querySelector(s),fx=q(".ch-fx"),ti=q(".ch-tit"),nv=q(".ch-nev"),sub=q(".ch-sub"),l1=q(".ch-l1"),l2=q(".ch-l2"),sr=q(".ch-sr"),fila=[];let A=null,raf=0;
      const poe=(c,w,h,css)=>{c.width=w;c.height=h;c.style.cssText=css;const g=c.getContext("2d");g.imageSmoothingEnabled=false;return g;};
      function prepara(o,gelo){
        const r=box.parentElement.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height),dpr=Math.max(1,Math.min(3,root.devicePixelRatio||1)),cel=W<700,pu=cel?2:3,a={o,W,H,pu,w:Math.ceil(W/pu),h:Math.ceil(H/pu)};
        let Ls=[o.nome],lg=s=>root.hhLetreiro.escreve(s).w+14,max=(o.tipo==="cidade"?cel?3:4.4:cel?4:gelo?8:6)*dpr,ud=Math.min(max,Math.floor(W*dpr*.94/lg(o.nome)));if(ud<2.6*dpr&&o.nome.includes(" ")){Ls=parte(o.nome);ud=Math.min(max,Math.floor(W*dpr*.94/Math.max(...Ls.map(lg))));}
        ud=Math.max(1,Math.floor(ud));a.tu=ud/dpr;a.L=Ls.map(s=>letras(s,o.tema,gelo));const tw=Math.max(...a.L.map(l=>l.w))+14,lh=21,th=(a.L.length-1)*lh+a.L[0].h+6;a.tw=tw;a.lh=lh;
        const ch=th*a.tu,cy=gelo?H*.40-ch/2:o.tipo==="regiao"?H*.38-ch/2:Math.max(cel?228:112,H*.15);a.cy=cy+ch*.46;a.ch=ch;
        a.gf=poe(fx,a.w,a.h,`width:${a.w*pu}px;height:${a.h*pu}px`);a.gt=poe(ti,tw,th,`width:${tw*a.tu}px;height:${ch}px;left:${Math.round((W-tw*a.tu)/2)}px;top:${Math.round(cy)}px`);
        if(gelo)a.gn=poe(nv,a.w,a.h,`width:${a.w*pu}px;height:${a.h*pu}px`);nv.hidden=!gelo;
        box.style.setProperty("--sy",Math.round(cy+ch-3*a.tu-(gelo?0:ch*.10-8))+"px");box.style.setProperty("--c1",T[o.tema].c[1]);box.style.setProperty("--k",T[o.tema].k);sub.textContent=o.sub||"";sub.className="ch-sub";l1.textContent=l2.textContent="";sr.textContent=[o.nome,o.sub].join(". ");
        box.dataset.tipo=o.tipo;box.hidden=false;return a;}
      const titulo=(a,u,sai)=>{const g=a.gt;g.clearRect(0,0,ti.width,ti.height);let n=0;for(const [i,l] of a.L.entries()){linha(g,l,Math.round((a.tw-l.w)/2),i*a.lh,u-n,a.o.tema,sai);n+=.25;}};
      /* faixa escura pontilhada atrás do nome; na troca de região, também as barras de cinema */
      function fundo(a,k,s){const g=a.gf,t=T[a.o.tema],cy=a.cy/a.pu,al=a.ch/a.pu*.62+(a.o.tipo==="regiao"?16:9),meia=a.w/2*Math.min(1,k*1.05);g.fillStyle=t.f;
        for(let y=Math.max(0,Math.floor(cy-al));y<Math.min(a.h,cy+al);y++){const v=1-Math.pow(Math.abs(y-cy)/al,2.2);for(let x=Math.floor(a.w/2-meia);x<a.w/2+meia;x++){const e=1-Math.pow(Math.abs(x-a.w/2)/(a.w/2),2.4);if(v*e*.86*s>bay(x,y))g.fillRect(x,y,1,1);}}
        if(a.o.tipo==="regiao"){const b=Math.round(a.h*.085*Math.min(k,s));g.fillRect(0,0,a.w,b);g.fillRect(0,a.h-b,a.w,b);for(let j=0;j<5;j++)for(let x=0;x<a.w;x++)if((5-j)/6>bay(x,j)){g.fillRect(x,b+j,1,1);g.fillRect(x,a.h-b-1-j,1,1);}g.fillStyle=t.c[2];if(b>2){g.fillRect(0,b-2,a.w,1);g.fillRect(0,a.h-b+1,a.w,1);}}}
      /* filete sob o nome: cresce do meio para as pontas, com um losango no centro */
      function filete(a,k){const g=a.gf,t=T[a.o.tema],y=Math.round((a.cy+a.ch*.44-12*a.tu*.28)/a.pu)+2,c=a.w>>1,m=Math.round(Math.min(a.w*.44,a.tw*a.tu/a.pu*.46)*Math.floor(k*9)/9);if(m<3)return;const P=(x,w,yy,h,q)=>{g.fillStyle=q;g.fillRect(x,yy,w,h);};
        P(c-m-1,m*2+3,y-1,4,t.k);P(c-m,m*2+1,y,1,t.c[1]);P(c-m,m*2+1,y+1,1,t.c[2]);for(const s of [-1,1]){const x=c+s*m;P(x-2,5,y-1,4,t.k);P(x-1,3,y-1,3,t.c[1]);P(x,1,y,1,t.k);}
        for(let j=-5;j<=5;j++){const w=5-Math.abs(j);P(c-w-1,w*2+3,y+j,1,t.k);}for(let j=-4;j<=4;j++){const w=4-Math.abs(j);P(c-w,w*2+1,y+j,1,j<-1?t.c[0]:j<2?t.c[1]:t.c[2]);}P(c-1,3,y,1,t.e);P(c,1,y-1,3,t.e);}
      function cartao(a,t){
        const D=a.o.tipo==="regiao"?4.3:3.1,ent=cl(t/.35),sai=cl((t-(D-.55))/.55);if(t>=D)return false;
        a.gf.clearRect(0,0,a.w,a.h);const s=1-sai;if(a.o.tipo==="regiao")passa(a.gf,a.w,a.h,t,a.o.tema,cl(t/.8)*s);fundo(a,Math.floor(ent*6)/6,Math.ceil(s*6)/6);
        if(a.o.tipo==="cidade"){a.gf.save();a.gf.beginPath();const y=a.cy/a.pu,h=a.ch/a.pu*.72;a.gf.rect(0,y-h,a.w,h*2);a.gf.clip();passa(a.gf,a.w,a.h,t,a.o.tema,cl(t/.5)*s,.8);a.gf.restore();}
        filete(a,cl((t-.5)/.45)*s);titulo(a,t-.28,sai);const n=a.L[0].B.length*.07+.5;sub.classList.toggle("on",t>n&&!sai);return true;}
      /* Frostrine */
      const FIM={cobre:8.1,limpa:9.1,acaba:10.6};
      function cena(a,t){
        const fecha=a.o.presos;if(!fecha&&t>4.3&&!a.pulou){a.t0-=(FIM.cobre-t)*1000;a.pulou=1;t=FIM.cobre;}if(t>=FIM.acaba)return false;
        const som=(k,v,f)=>{if(t>=v&&!a.s[k]){a.s[k]=1;f();}};
        som("v",0,()=>{sopro(3200,{f:500,g:.05});for(let i=0;i<16;i++)nota(1400+H2(i,3)*2200,90+H2(i,4)*120,{type:"triangle",gain:.012,at:150+i*130+H2(i,5)*80});});
        som("q",2.35,()=>{sopro(160,{f:3200,g:.09});nota(196,900,{type:"triangle",gain:.05});nota(294,900,{type:"triangle",gain:.03,at:60});nota(784,700,{type:"sine",gain:.03,at:120});});
        som("n",4.1,()=>{if(fecha)sopro(4200,{f:260,g:.06});});som("p",6.0,()=>{if(fecha){nota(98,1500,{type:"triangle",gain:.07});nota(104,1500,{type:"triangle",gain:.045});nota(1244,500,{type:"sine",gain:.02,at:200});}});
        const coberto=t>=FIM.limpa;
        if(!coberto){
          const u=t/2.35*1.95;if(t<2.75||!a.cheio){congela(a.img,a.G,u,0);a.cheio=t>=2.75;a.gf.putImageData(a.img,0,0);a.copia=null;}
          else{if(!a.copia){a.copia=novo(a.w,a.h);a.copia.getContext("2d").putImageData(a.img,0,0);}a.gf.clearRect(0,0,a.w,a.h);a.gf.drawImage(a.copia,0,0);}
          if(t>2.35&&t<2.48){a.gf.fillStyle="#ffffff";a.gf.globalAlpha=.8;a.gf.fillRect(0,0,a.w,a.h);a.gf.globalAlpha=1;}
          if(t>2.2){const g=a.gf,cy=a.cy/a.pu,al=a.ch/a.pu*.95,ba=al+(fecha?52:16);g.fillStyle="#0c1a38";for(let y=Math.max(0,cy-al|0);y<cy+ba;y++)for(let x=0;x<a.w;x++){const e=1-Math.pow(Math.hypot((x-a.w/2)/(a.w*.5),(y-cy)/(y<cy?al:ba)*.94),2.6);if(e*1.05*cl((t-2.2)*3)>bay(x,y))g.fillRect(x,y,1,1);}
            for(let i=0;i<34;i++){const k=(Math.floor(t*9)+i*5)%34;if(k>3)continue;const x=H2(i,Math.floor((t*9+i*5)/34),1)*a.w|0,y=H2(i,Math.floor((t*9+i*5)/34),2)*a.h|0,l=k===1||k===2?2:1;g.fillStyle="#ffffff";g.fillRect(x-l,y,l*2+1,1);g.fillRect(x,y-l,1,l*2+1);}}
          passa(a.gf,a.w,a.h,t,"gelo",cl(t/2)*.45);titulo(a,t-2.45,0);sub.classList.toggle("on",t>3.5);
          if(fecha){const x1="A névoa se fechou atrás de vocês.",x2="Vocês estão presos aqui.";l1.textContent=x1.slice(0,Math.max(0,Math.floor((t-4.7)*30)));if(t>=6&&!l2.textContent){l2.textContent=x2;sr.textContent=x1+" "+x2;}}
        }else if(!a.limpo){a.limpo=1;a.gf.clearRect(0,0,a.w,a.h);a.gt.clearRect(0,0,ti.width,ti.height);sub.textContent=l1.textContent=l2.textContent="";box.dataset.tipo="saindo";}
        const g=a.gn;g.clearRect(0,0,a.w,a.h);const vao=a.H>a.W*1.1?.62:a.W<700?.1:.44;let f=0;if(t>=FIM.limpa)f=2*(1-Math.pow(cl((t-FIM.limpa)/(FIM.acaba-FIM.limpa)),1.3));else if(t>=FIM.cobre)f=(fecha?vao:0)+(2-(fecha?vao:0))*cl((t-FIM.cobre)/(FIM.limpa-FIM.cobre-.12));else if(fecha&&t>4.1)f=vao*Math.min(1,(t-4.1)/1.3);
        if(f>0)nevoa(g,a.w,a.h,t,f);
        return true;}
      function acaba(){if(!A)return;const c=A.cena;clearTimeout(A.to);cancelAnimationFrame(raf);raf=0;A=null;box.hidden=true;box.dataset.tipo="";l1.textContent=l2.textContent="";if(c)for(const f of fila.splice(0))try{f();}catch(e){console.warn(e);}}
      function roda(){raf=0;if(!A)return;if(!box.isConnected||!box.parentElement.getClientRects().length){acaba();return;}const n=performance.now();if(n-A.ult>46){if(A.ult&&n-A.ult>150&&(A.folga||0)<1500){const q=Math.min(1500,n-A.ult-150);A.t0+=q;A.folga=(A.folga||0)+q;}/* travadinha ao trocar de mapa não come a animação */A.ult=n;const t=(n-A.t0)/1000;if(!(A.cena?cena(A,t):cartao(A,t))){acaba();return;}}raf=requestAnimationFrame(roda);}
      function mostra(o){
        acaba();const gelo=o.tipo==="gelo",a=prepara(o,gelo);a.cena=gelo;a.s={};a.ult=0;if(gelo){a.G=faceta(a.w,a.h);a.img=a.gf.createImageData(a.w,a.h);}a.t0=performance.now();A=a;
        if(C.lite()){/* modo leve: um quadro parado */if(gelo){a.s={v:1,q:1,n:1,p:1};const p=o.presos;a.o={...o,presos:true};cena(a,p?7.5:4);if(!p)l1.textContent=l2.textContent="";}else{a.o.tipo==="regiao"?cartao(a,2.5):cartao(a,2);}sub.classList.add("on");a.to=setTimeout(acaba,gelo?4500:2400);return;}
        roda();}
      function pula(){if(!A?.cena)return;if(C.lite()){acaba();return;}const t=(performance.now()-A.t0)/1000;if(t>.6&&t<FIM.cobre){A.pulou=1;A.t0-=(FIM.cobre-t)*1000;}}
      box.addEventListener("click",e=>{if(A?.cena){e.stopPropagation();pula();}});
      root.addEventListener("keydown",e=>{if(A?.cena&&["z","Z"," ","Enter","Escape","x","X"].includes(e.key)&&!/^(INPUT|TEXTAREA)$/.test(e.target?.tagName||"")){e.preventDefault();if(!e.repeat)pula();}},true);
      return {mostra,acaba,get cena(){return !!A?.cena;},depois:f=>fila.push(f)};
    }};
})(typeof window!=="undefined"?window:globalThis);
