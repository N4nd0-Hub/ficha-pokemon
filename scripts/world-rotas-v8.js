/* ============================================================
   V8 — Mundo: as rotas. Cada rota é um desenho de clareiras ligadas por trilhas
   curvas; o resto (mata fechada, paredões em degraus, luz, mato alto, beirada)
   é vestido aqui, a partir da distância até o caminho.
     Rota(id, opções, conteúdo)
       nos    {A:[x,y,rx,ry]}            clareiras
       vias   [["A","B",{w,c:[[x,y]]}]]   trilhas (c = pontos do meio da curva)
       terraco [y1,y2]                    desníveis: acima de cada linha o chão sobe um degrau
       rios   [{p:[[x,y]],w}] lagos [[x,y,rx,ry]] bocas {nome:[x,y]}
     conteúdo(b,N): moradores, chefe, baús. b.em(x,y,opções) acha o lugar livre mais perto.
   Também roda no Node (tests/world-maps.test.cjs).
   ============================================================ */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  const G=root.hhWorldGround||(node?require("./world-ground-v8.js"):null),A=root.hhWorldAtlas||(node?require("./world-atlas-data.js"):null),{Builder}=root.hhWorldBuilder||require("./world-builder-v8.js"),M=G.MAT,T=24;
  const P=(k,...n)=>n.map(i=>k+i);
  /* gig = árvores enormes, arv = o grosso da mata, ped = rochas, arb = a beirada, chao = miúdos por onde se anda.
     Cada lista: [nomes, distância mínima e máxima da clareira, passo, chance]. luz: [claro, escuro, queda, manchas] */
  const ESTILOS={
    mata:{biome:"mata",base:"grass",via:"dirt",mato:"tf",selo:3,parede:0,
      gig:[[P("anc",0,1,2),3.4,11,8,.62]],arv:[[["mat0","mat1","mat2","mat1","mat2","mat0","mat3"],2.8,13,3,.80]],ped:[[["pilm0","pilm2","pedm1"],2.4,9,11,.35]],
      arb:[[["moi1","moi0","moi2","moi5","moi3","moi1","moi4"],1.2,5.5,2,.82],[["sam0","sam1","pedm0","tocom","trom0"],.8,4,4,.45]],chao:[[["tuf0","tuf2","sam1","tuf1"],.06],[P("flz",0,1,2,3),.085]],
      luz:[1.02,.10,.20,.42],sombra:[.13,.27,.30],moldura:"mata"},
    serra:{biome:"serra",base:"grass",via:"dirt",mato:"tr",selo:2,parede:3,penhasco:1,
      gig:[[["pils1","pils0","pils2","pils1","pils0"],1.6,11,6,.8]],arv:[[["pin0","pin2","pin0","pin1"],2.2,13,4,.52]],ped:[[["peds1","peds0","peds1"],.5,7,4,.42]],
      arb:[[["moi3","moi4","moi2","sec0"],1,7,5,.35]],chao:[[["tuf3","tuf4","tuf4"],.11],[["flz3"],.012]],
      luz:[1.10,.24,.13,.22],sombra:[.28,.31,.38],moldura:"serra"},
    serraviva:{biome:"serraviva",base:"grass",via:"dirt",mato:"tv",selo:2.4,parede:2,penhasco:1,
      gig:[[["pils2","pils0","mat0"],2.6,11,8,.5]],arv:[[["mat0","pin1","mat3","pin0","mat1"],2.2,12,4,.62]],ped:[[["peds1","peds0"],.6,7,5,.40]],
      arb:[[["moi0","moi5","moi3","moi0"],1,6,3,.5]],chao:[[["tuf0","tuf2","tuf3"],.07],[P("flz",0,1,2,4),.07]],
      luz:[1.02,.36,.095,.20],sombra:[.30,.40,.46],moldura:"mata"},
    costa:{biome:"costa",base:"grass",via:"dirt",mato:"tg",selo:2.6,parede:2,penhasco:1,
      gig:[[["piln1","piln0","piln2","matm"],2,11,7,.62]],arv:[[["matm","plm0","plm1","palma0","mat0"],2.2,12,4,.60]],ped:[[["pedn1","pedn0"],.6,7,5,.40]],
      arb:[[["moim0","moim1","moi5"],1,6,3,.5]],chao:[[["tuf0","tuf2"],.07],[P("flz",0,1,3),.06]],luz:[1.0,.46,.08,.16],sombra:[.36,.48,.56],moldura:"mata"},
    praia:{biome:"costa",base:"sand",via:null,mato:"td",selo:3,parede:0,margem:"sand",
      gig:[[["piln1","piln2","piln0"],2.4,10,9,.5]],arv:[[["plm0","plm1","palma0","palma1"],1.2,12,4,.66]],ped:[[["pedn1","pedn0","coral01","coral11"],.5,7,4,.45]],
      arb:[[["moim0","moim1"],1.6,8,3,.55]],chao:[[["concha","estrela"],.05],[["tuf3"],.03]],luz:[.80,.46,.055,.12],sombra:[.40,.52,.60],moldura:"mata"},
    recife:{biome:"mar",base:"sand",via:null,mato:"tk",mood:"sea",selo:2.4,parede:2,penhasco:1,margem:"sand",
      gig:[[["pilm1","pilm0","pilm2"],1.8,10,7,.66]],arv:[[["coral10","coral31","coral22","alga0","alga1"],1,9,2,.55]],ped:[[["pedm1","pedm0","qrock1"],.6,7,4,.4]],
      arb:[[["coral00","coral01","coral02","coral11","coral12"],.4,7,2,.38]],chao:[[["concha","estrela"],.06]],dentro:[[["coral00","coral01","coral12","coral02","alga2"],2.6,4,.35]],luz:[1.15,.30,.12,.34],sombra:[.16,.30,.50],moldura:"mar"},
    escarpa:{biome:"aelora",base:"grass",via:"dirt",mato:"tv",selo:2.2,parede:3,penhasco:1,
      gig:[[["pila1","pila0","pila2","ancc"],1.8,11,7,.72]],arv:[[["cer0","cer1","pin2"],2.2,12,4,.58]],ped:[[["peda1","peda0","cryv0","crya0"],.5,7,4,.42]],
      arb:[[["moia","moia","cryr1","cryv1"],1,7,4,.40]],chao:[[P("flz",2,4,0),.10],[["tuf2"],.05]],luz:[.90,.36,.09,.18],sombra:[.36,.36,.56],moldura:"flor"},
    nuvem:{biome:"aelora",base:"cloud",via:null,mato:"tv",selo:2.2,parede:2,penhasco:1,
      gig:[[["pila1","pila0","pila2"],2,10,7,.6]],arv:[[["cer0","nuvem0","nuvem1","cer1"],1.6,12,4,.62]],ped:[[["peda1","peda0","nuvem2"],.5,7,4,.42]],
      arb:[[["cryr1","cryr0","moia"],1,7,4,.36]],chao:[[["flz4"],.02]],manchas:[["grass",7,.60]],luz:[.84,.46,.06,.10],sombra:[.46,.46,.70],moldura:"flor"},
    duna:{biome:"lethe",base:"sand",via:"dirt",mato:"td",selo:2.6,parede:2,penhasco:1,margem:"sand",
      gig:[[["pill1","pill0","pill2","bao0"],1.8,11,7,.66]],arv:[[["bao1","cacto2","cacto1","arock2"],2,12,5,.5]],ped:[[["pedl1","pedl0","arock1","arock0"],.5,8,4,.44]],
      arb:[[["cacto0","cacto1","moil","moil"],.8,7,4,.42]],chao:[[["tuf3","tuf4"],.05]],dentro:[[["cacto0","pedl0"],3.5,7,.25]],luz:[.84,.42,.065,.16],sombra:[.50,.40,.44],moldura:"pedra"},
    cinza:{biome:"typhon",base:"grass",via:"dirt",mato:"gl",mood:"ash",selo:2.4,parede:3,penhasco:1,agua:"lava",margem:"rocktop",
      gig:[[["pilt1","pilt0","pilt2"],1.7,11,6,.74]],arv:[[["que0","que1","que0"],1.8,12,4,.56]],ped:[[["pedt1","pedt0","orock1","orock0"],.5,8,4,.46]],
      arb:[[["cryf0","cryf1","ostal","orock0"],1,7,4,.36]],chao:[[["tuf4"],.02]],dentro:[[["pedt0","orock0"],3.5,7,.25]],luz:[1.10,.30,.11,.24],sombra:[.34,.24,.32],moldura:"pedra"},
    caverna:{biome:"quartzo",base:"rocktop",via:null,solo:"cave",mato:"gv",kind:"cave",selo:.5,parede:0,caverna:1,margem:"dirt",
      dentro:[[["cryv1","crya1","cryr1","stal1"],1.8,4,.72],[["cryv0","crya0","cryr0","stal0","qrock0"],1.5,2,.40]],luz:[1.27,.45,.07,.40],sombra:[.30,.30,.50],moldura:"pedra"},
    copa:{ele:1,biome:"copa",base:"rocktop",via:"bridge",solo:"grass",mato:"tf",mood:"wind",selo:.5,parede:0,semmargem:1,
      gig:[[["mat0","mat1","mat2"],1.8,9,4,.36]],arb:[[["moi0","moi1","moi5"],.1,1.5,2,.6]],dentro:[[["moi0","sam0","mush2","mush3","moi5"],2.2,4,.30]],chao:[[P("flz",0,1,3),.07],[["tuf0","tuf2"],.07]],luz:[1.12,.50,.08,.22],sombra:[.22,.38,.40],moldura:"mata"},
    neo:{biome:"neo",base:"slab",via:"neon",mato:"tn",mood:"dome",selo:3,parede:0,
      gig:[[["predio0","predio1","predio2","predio3","predio4"],1.8,16,5,.72]],arv:[[["nea0","nea1"],1,9,4,.5]],ped:[[["vasoN","holo0","holo1","container1","bobina"],.8,6,5,.3]],
      arb:[[["nemo","nemo","vasoN"],.6,5,3,.42]],manchas:[["grass",8,.60]],dentro:[[["nemo","vasoN"],2.6,5,.30]],luz:[.92,.36,.07,.14],sombra:[.24,.34,.62],moldura:"neon"}
  };
  const noise=new Map();function pn(c,s){const k=c+"|"+s;if(!noise.has(k))noise.set(k,G.pnoise(c,s));return noise.get(k);}
  /* curva suave que passa por todos os pontos */
  function curva(p){const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c,n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*2.5));for(let k=0;k<n;k++){const t=k/n,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([f(0),f(1)]);}}o.push(p[p.length-1]);return o;}
  const reta=p=>{const o=[];for(let i=0;i<p.length-1;i++){const [a,c]=p[i],[d,e]=p[i+1],n=Math.max(1,Math.ceil(Math.hypot(d-a,e-c)*2.5));for(let k=0;k<n;k++)o.push([a+(d-a)*k/n,c+(e-c)*k/n]);}o.push(p[p.length-1]);return o;};
  /* distância até o conjunto (duas passadas, diagonal 1,4) */
  function dist(S,w,h){const d=new Float32Array(w*h);for(let i=0;i<d.length;i++)d[i]=S[i]?0:99;const f=(i,j,k)=>{if(d[j]+k<d[i])d[i]=d[j]+k;};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(x)f(i,i-1,1);if(y){f(i,i-w,1);if(x)f(i,i-w-1,1.4);if(x<w-1)f(i,i-w+1,1.4);}}
    for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(x<w-1)f(i,i+1,1);if(y<h-1){f(i,i+w,1);if(x<w-1)f(i,i+w+1,1.4);if(x)f(i,i+w-1,1.4);}}return d;}
  function luzes(b,D,C,E){const m=b.m,{w,h}=m,[cl,es,q,man]=E.luz,N1=pn(20,901),N2=pn(7,902),L=m.lume=new Uint8Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,d=D[i]*.72+C[i]*.28,n=N1[((y*7)%192)*192+((x*7)%192)]*.6+N2[((y*5)%192)*192+((x*5)%192)]*.4;let v=cl-Math.max(0,d-1.4)*q;v=Math.max(es,v)*(1+(n-.5)*man*2);L[i]=Math.max(0,Math.min(255,Math.round(v*200)));}
    m.sombra=E.sombra;m.moldura=E.moldura;return L;}
  function Rota(id,o,conteudo){
    const E={...ESTILOS[o.estilo],...(o.ajuste||{})},seed=o.seed||7,b=Builder(id,{...o,kind:o.kind||E.kind,biome:o.biome||E.biome,base:E.base,mood:o.mood??E.mood??""}),m=b.m,{w,h}=b,n=w*h,K=b.K,N=o.nos,rr=b.r;
    const A1=pn(24,seed%50+20),A2=pn(9,seed%50+80),nz=(x,y)=>A1[((y*6)%192)*192+((x*6)%192)]*.6+A2[((y*6)%192)*192+((x*6)%192)]*.4,pt=q=>typeof q==="string"?N[q]:q;
    const core=new Uint8Array(n),open=new Uint8Array(n),agua=new Uint8Array(n),vias=[];
    const disco=(S,x,y,r,rug=0)=>{for(let j=Math.floor(y-r-2);j<=y+r+2;j++)for(let i=Math.floor(x-r-2);i<=x+r+2;i++)if(b.ok(i,j)&&Math.hypot(i-x,j-y)<r+(nz(i,j)-.5)*rug)S[K(i,j)]=1;};
    const dentroDe=(x,y)=>{for(const k in N){const [a,c,rx,ry]=N[k];if(((x-a)/(rx*.82))**2+((y-c)/(ry*.82))**2<1)return true;}return false;};
    const borda=(x,y,q)=>x<q||y<q||x>=w-q||y>=h-q;
    if(E.cheia)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!borda(x,y,E.cheia+(nz(x,y)-.5)*5)&&nz(x,y)<(E.vazios||.62))open[K(x,y)]=1;
    for(const k in N)if(N[k][4]==='r'){const [x,y,rx,ry]=N[k];b.each(x-rx,y-ry,rx*2+1,ry*2+1,i=>{open[i]=1;});}
    for(const k in N){const [x,y,rx,ry]=N[k];if(rx&&N[k][4]!=='r')for(let j=Math.floor(y-ry-2);j<=y+ry+2;j++)for(let i=Math.floor(x-rx-2);i<=x+rx+2;i++)if(b.ok(i,j)&&!borda(i,j,3)&&((i-x)/rx)**2+((j-y)/ry)**2+(nz(i,j)-.5)*1.1<1)open[K(i,j)]=1;}
    for(const [a,c,q={}] of o.vias){const pts=[pt(a),...(q.c||[]),pt(c)].map(v=>v.slice(0,2)),L=E.ele?reta(pts.flatMap((v,i)=>{const a=pts[i-1];return a&&Math.abs(a[0]-v[0])>1&&Math.abs(a[1]-v[1])>1?[Math.abs(a[0]-v[0])>Math.abs(a[1]-v[1])?[v[0],a[1]]:[a[0],v[1]],v]:[v];})):q.reta||o.reta?reta(pts):curva(pts),wd=q.w||2.6;vias.push({L,wd,q});for(const [x,y] of L){disco(core,x,y,wd/2);disco(open,x,y,wd/2+(q.folga??1.5),2.4);}}
    for(const r of o.rios||[]){const L=curva(r.p);for(const [x,y] of L){disco(agua,x,y,r.w/2,1.2);disco(open,x,y,r.w/2+(r.margem??1.6),1.6);}}
    for(const [x,y,rx,ry] of o.lagos||[])for(let j=Math.floor(y-ry-3);j<=y+ry+3;j++)for(let i=Math.floor(x-rx-3);i<=x+rx+3;i++)if(b.ok(i,j)){const q=((i-x)/rx)**2+((j-y)/ry)**2+(nz(i,j)-.5)*.7;if(q<1)agua[K(i,j)]=1;if(((i-x)/(rx+2))**2+((j-y)/(ry+2))**2+(nz(i,j)-.5)*.7<1)open[K(i,j)]=1;}
    if(o.mar)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(o.mar(x,y)){agua[K(x,y)]=1;open[K(x,y)]=1;}
    for(const [x,y,rx,ry] of o.ilhas||[])for(let j=Math.floor(y-ry-2);j<=y+ry+2;j++)for(let i=Math.floor(x-rx-2);i<=x+rx+2;i++)if(b.ok(i,j)&&((i-x)/rx)**2+((j-y)/ry)**2+(nz(i,j)-.5)*.6<1)agua[K(i,j)]=0;
    const limpa=new Uint8Array(n);for(const k in o.bocas||{}){const [x,y]=o.bocas[k];b.each(x-2,y-(E.caverna?1:0),5,E.caverna?6:4,i=>{open[i]=1;});b.each(x-3,y-3,7,7,i=>{limpa[i]=1;});b.each(x-1,y+1,3,2,i=>{core[i]=1;});}
    for(let i=0;i<n;i++)if(core[i])open[i]=1;
    /* construções com lugar marcado: o terreno embaixo delas é aberto e plano */
    const pe=nm=>{const a=A[nm],p=(a[8]||{}).perf;return [a[6],a[7]+(p?Math.max(...p):0),(a[8]||{}).door,p&&a[8].door!=null?Math.max(0,p[a[8].door]):0];};
    for(const [nm,x,y,,ln=3] of o.casas||[]){const [fw,fd,dr,dp]=pe(nm);b.each(x-1,y-fd+1,fw+2,fd+2,i=>{open[i]=1;agua[i]=0;});if(dr!=null)b.each(x+dr-(ln>4?1:0),y-dp+1,ln>4?4:2,ln+dp,i=>{core[i]=open[i]=1;});}
    const D=dist(open,w,h),Dc=dist(core,w,h);
    /* ---------- altura ---------- */
    const linhas=(o.terraco||[]).map((y0,k)=>{const L=new Int16Array(w);for(let x=0;x<w;x++)L[x]=Math.round(y0+(A2[((k*53+9)%192)*192+((x*4)%192)]-.5)*(o.onda??7)+(A1[((k*31+5)%192)*192+((x*5)%192)]-.5)*3);return L;}),escadas=[];
    linhas.forEach((L,k)=>{for(const v of vias){let ant=null;for(const [x,y] of v.L){const X=Math.max(0,Math.min(w-1,Math.round(x))),s=y<L[X];if(ant!==null&&s!==ant){const a=Math.round(v.wd+1),x0=Math.round(x-a/2+.5),yl=L[X];if(!escadas.some(e=>e.k===k&&Math.abs(e.x-x0)<a+3)){for(let i=x0-4;i<x0+a+4;i++)if(i>=0&&i<w)L[i]=yl;escadas.push({x:x0,y:yl,a,k});}}ant=s;}}});
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let l=0;for(const L of linhas)if(y<L[x])l++;m.lvl[K(x,y)]=l;}
    const sobe=new Int16Array(n).fill(99),desce=new Int16Array(n).fill(99);for(let x=0;x<w;x++){let c=99;for(let y=0;y<h;y++){const i=K(x,y);c=open[i]?0:c+1;sobe[i]=c;}c=99;for(let y=h-1;y>=0;y--){const i=K(x,y);c=open[i]?0:c+1;desce[i]=c;}}
    const teto=linhas.length+(E.parede||0);
    if(E.parede){let ex=new Uint8Array(n);const lim=new Uint8Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=K(x,y);if(open[i]||limpa[i])continue;let u=99,d=99;for(let q=-1;q<2;q++)if(x+q>=0&&x+q<w){u=Math.min(u,sobe[i+q]);d=Math.min(d,desce[i+q]);}
      lim[i]=Math.max(0,Math.min(E.parede,Math.floor((u-2)/5),Math.floor((d-1)/2)));ex[i]=Math.max(0,Math.min(lim[i],Math.floor(D[i]*.75+(nz(x+40,y)-.5)*4)));}
      // morros largos: nada de degrau de uma casa só
      for(let q=0;q<4;q++){const o2=new Uint8Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=K(x,y);if(!lim[i])continue;const c=[0,0,0,0,0];let t=0;for(let b2=-2;b2<3;b2++)for(let a2=-2;a2<3;a2++){const X=Math.max(0,Math.min(w-1,x+a2)),Y=Math.max(0,Math.min(h-1,y+b2));c[ex[K(X,Y)]]++;t++;}let s=0,v=4;for(;v>0;v--){s+=c[v];if(s*2>t)break;}o2[i]=Math.min(lim[i],v);}ex=o2;}
      for(let i=0;i<n;i++)if(ex[i])m.lvl[i]=Math.min(teto,m.lvl[i]+ex[i]);}
    if(E.caverna)for(let i=0;i<n;i++)m.lvl[i]=open[i]?0:1;
    m.maxLvl=0;for(let i=0;i<n;i++)m.maxLvl=Math.max(m.maxLvl,m.lvl[i]);if(E.penhasco)m.penhasco=1;
    /* ---------- chão ---------- */
    const WA=M[E.agua||"water"],MG=M[E.margem||"dirt"],VI=M[o.via||E.via],SO=E.solo&&M[E.solo];if(SO)for(let i=0;i<n;i++)if(open[i])m.mat[i]=SO;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=K(x,y);if(E.manchas&&D[i]<6)for(const [mt,c,lim] of E.manchas)if(pn(c,seed%40+130)[((y*6)%192)*192+((x*6)%192)]>lim)m.mat[i]=M[mt];if(D[i]>(E.fundoD??2.2)&&E.fundo)m.mat[i]=M[E.fundo];}
    for(const r of [agua])for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=K(x,y);if(r[i])m.mat[i]=WA;else if(!E.semmargem){for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]])if(b.ok(x+a,y+c)&&r[K(x+a,y+c)]){m.mat[i]=MG;break;}}}
    for(let i=0;i<n;i++)if(core[i]){b.keep[i]=1;if(agua[i])m.mat[i]=M[E.ponte||"bridge"];else if(VI!=null&&!(E.ele&&dentroDe(i%w,i/w|0)))m.mat[i]=VI;}
    // ponte reta: cada travessia vira um retângulo inteiro
    if(!E.caverna||o.pontes)for(const v of vias){let a=null;const fecha=()=>{if(!a)return;const e=v.wd/2;if(Math.min(a[2]-a[0],a[3]-a[1])>v.wd+2){a=null;return;}const lar=a[2]-a[0]>a[3]-a[1],X0=Math.round(a[0]-(lar?1:e)),X1=Math.round(a[2]+(lar?1:e)),Y0=Math.round(a[1]-(lar?e:1)),Y1=Math.round(a[3]+(lar?e:1));b.each(X0,Y0,X1-X0+1,Y1-Y0+1,i=>{if(m.stair[i])return;m.mat[i]=M[E.ponte||'bridge'];b.keep[i]=1;core[i]=1;});a=null;};for(const [x,y] of v.L){const X=Math.round(x),Y=Math.round(y);if(b.ok(X,Y)&&agua[K(X,Y)])a=a?[Math.min(a[0],x),Math.min(a[1],y),Math.max(a[2],x),Math.max(a[3],y)]:[x,y,x,y];else fecha();}fecha();}
    // tábua solta na ponta da ponte vira chão
    {const pt_=M[E.ponte||'bridge'];for(let i=w;i<n-w;i++){if(m.mat[i]!==pt_||m.stair[i])continue;const v=[i-1,i+1,i-w,i+w];if(v.filter(j=>m.mat[j]===pt_).length>1)continue;const t=v.find(j=>m.mat[j]!==pt_&&!agua[j]&&(open[j]||core[j]));if(t!=null){m.mat[i]=m.mat[t];agua[i]=0;}}}
    // sobra de água presa entre a ponte e a margem vira chão
    {const pt_=M[E.ponte||'bridge'];for(let p=0;p<2;p++)for(let i=w;i<n-w;i++){if(!agua[i]||m.mat[i]===pt_)continue;const v=[i-1,i+1,i-w,i+w],t=v.filter(j=>!agua[j]);if(v.filter(j=>agua[j]&&m.mat[j]!==pt_).length<=1&&t.length){m.mat[i]=m.mat[t[0]];agua[i]=0;}}}
    for(const e of escadas){const q=Math.max(1,(m.lvl[K(e.x+1,e.y-1)]||0)-(m.lvl[K(e.x+1,e.y+2)]||0));b.each(e.x-1,e.y-2,e.a+2,2,i=>{m.lvl[i]=linhas.length-e.k;});b.each(e.x-1,e.y,e.a+2,3,i=>{m.lvl[i]=linhas.length-e.k-1;});b.stairs(e.x,e.y,e.a,E.escada||1,1);}
    // queda-d'água onde o rio desce um degrau
    linhas.forEach((L,k)=>{for(let x=1;x<w-1;x++)if(agua[K(x,L[x])]&&agua[K(x,Math.max(0,L[x]-1))]&&!core[K(x,L[x])]){let a=0;while(x+a<w&&agua[K(x+a,L[x])]&&L[x+a]===L[x])a++;if(a>1)b.fall(x,L[x],a,2);x+=a;}});
    /* ---------- conteúdo: sempre cai em lugar bom ---------- */
    const gente=new Set(),bom=(x,y,fw,fd,nc)=>{let l=-1;for(let j=y-fd+1;j<=y+1;j++)for(let i=x;i<x+fw;i++){if(!b.ok(i,j)||borda(i,j,2))return false;const k=K(i,j);if(!open[k]||m.solid[k]||m.stair[k]||m.mat[k]===M.water||m.mat[k]===M.lava||m.mat[k]===M.void||G.faceAt(m,i,j)||gente.has(k)||m.warps.has(k)||m.acts.has(k)||nc&&core[k])return false;if(l<0)l=m.lvl[k];else if(l!==m.lvl[k])return false;}return true;};
    b.em=(x,y,{fw=1,fd=1,via=0,r=16}={})=>{for(const nc of via?[0]:[1,0])for(let q=0;q<=r;q++)for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(Math.max(Math.abs(i),Math.abs(j))===q&&bom(x+i,y+j,fw,fd,nc)){for(let c=y+j-fd+1;c<=y+j+1;c++)for(let a=x+i;a<x+i+fw;a++){gente.add(K(a,c));b.keep[K(a,c)]=1;}return [x+i,y+j];}throw new Error(`${id}: sem lugar perto de ${x},${y}`);};
    b.bota=(nome,x,y,ato=null,ex={})=>{const a=A[nome],[X,Y]=b.em(x,y,{fw:a[6],fd:a[7]});b.obj(nome,X,Y,ex);if(ato)for(let i=0;i<a[6];i++)b.act(X+i,Y,ato);return [X,Y];};
    b.fala=(nome,x,y,s)=>{b.bota(nome,x,y,{t:"say",say:[].concat(s)});return b;};
    b.acha=(k,x,y)=>{const a=A[k==="spring"?"fonteviva":k==="clam"?"ostra1":k==="nest"?"ninho":"bau"],[X,Y]=b.em(x,y,{fw:a[6],fd:a[7]});b.spot(k,X,Y);return b;};
    b.gente=(q,x,y,s,ex)=>{const [X,Y]=b.em(x,y,{via:ex?.via});b.npc(q,X,Y,s,ex);return b;};
    b.placa=(x,y,s,nome="placa")=>{const [X,Y]=b.em(x,y,{fw:A[nome][6]});b.sign(X,Y,s,nome);return b;};
    b.chefe=(x,y,alt="")=>{const [X,Y]=b.em(x,y,{fw:1});m.boss=[X,Y];b.keep[K(X,Y)]=1;if(alt)b.bota(alt,X,Y-3);return b;};
    b.luzes=(nome,L)=>{for(const [x,y] of L)b.bota(nome,x,y);return b;};
    /* saída de caverna por baixo */
    b.saida=(x,y,to,mat='dirt')=>{b.obj('qsaida',x-1,y,{ghost:1});b.each(x-1,y-2,4,4,i=>{m.lvl[i]=0;m.mat[i]=M[mat];m.solid[i]=0;});b.warp(x,y,2,1,to[0],to[1],to[2],'down',{same:1});return b;};
    b.boca=(nome,to,obj="caverna")=>{const [x,y]=o.bocas[nome];b.obj(obj,x-1,y);b.warp(x,y,1,1,to[0],to[1],to[2],to[3]||"up",{door:1});return b;};
    for(const [nm,x,y,to] of o.casas||[]){const [fw,fd,,dp]=pe(nm);b.each(x-1,y-fd,fw+2,fd+1,i=>b.keep[i]=1);if((A[nm][8]||{}).door!=null)b.house(nm,x,y,to||"A porta está trancada. Dá para ouvir gente conversando lá dentro.");else b.obj(nm,x,y);if(Array.isArray(to)&&dp>=0)b.keep[K(x+A[nm][8].door,y-dp+1)]=1;}
    Object.assign(b,{D,Dc,core,open,agua,N});conteudo?.(b,N);
    /* ---------- mato alto ---------- */
    {const cand=[];for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){const i=K(x,y);if(Dc[i]>=2.4&&D[i]<1.5&&!b.keep[i]&&m.mat[i]!==WA)cand.push([x,y]);}
      const feitos=[],alvo=o.matos??Math.round(n/720);for(let q=0;q<alvo*30&&feitos.length<alvo&&cand.length;q++){const [x,y]=cand[Math.floor(rr()*cand.length)];if(feitos.some(f=>Math.hypot(f[0]-x,f[1]-y)<8.5))continue;feitos.push([x,y]);b.tall(o.mato||E.mato,x,y,3.4+rr()*2.6,2.2+rr()*1.6);}
      for(let i=0;i<n;i++)if(D[i]>1.6)m.tall[i]=0;}
    /* ---------- vestir ---------- */
    const S=new Int32Array((w+1)*(h+1));for(let y=0;y<h;y++)for(let x=0;x<w;x++)S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+S[(y+1)*(w+1)+x]-S[y*(w+1)+x]+(core[K(x,y)]?2:open[K(x,y)]&&!agua[K(x,y)]?1:0);
    const soma=(x0,y0,x1,y1)=>{x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(w,x1);y1=Math.min(h,y1);return x1<=x0||y1<=y0?0:S[y1*(w+1)+x1]-S[y0*(w+1)+x1]-S[y1*(w+1)+x0]+S[y0*(w+1)+x0];};
    const livre=(x,y)=>b.ok(x,y)&&!m.solid[K(x,y)]&&!b.keep[K(x,y)]&&m.mat[K(x,y)]!==WA&&m.mat[K(x,y)]!==M.water&&m.mat[K(x,y)]!==M.lava&&m.mat[K(x,y)]!==M.void&&!m.stair[K(x,y)]&&!G.faceAt(m,x,y)&&!(m.stair[K(x,Math.max(0,y-1))]);
    const planta=(L,tapa,junto)=>{for(const [nomes,d0,d1,ps,p] of L||[])for(let y=1;y<h;y+=Math.max(1,Math.round(ps*.55)))for(let x=Math.floor(rr()*ps);x<w;x+=ps){if(rr()>p)continue;const X=x+Math.floor(rr()*ps*.7),Y=y+Math.floor(rr()*ps*.5);if(!b.ok(X,Y))continue;const d=D[K(X,Y)];if(d<d0||d>d1+rr()*2)continue;
      const nm=nomes[Math.floor(rr()*nomes.length)],a=A[nm];if(!a)throw new Error("sprite "+nm);const [,,aw,ah,ax,,fw,fd]=a;let ok=true,l=-1;for(let j=Y-fd+1;j<=Y&&ok;j++)for(let i=X;i<X+fw&&ok;i++){if(!livre(i,j)||D[K(i,j)]<d0*.7)ok=false;else if(l<0)l=m.lvl[K(i,j)];else if(l!==m.lvl[K(i,j)])ok=false;}if(!ok)continue;
      if(ah>50){const e=Math.ceil(aw/T*.38),cx=X+fw/2,al=Math.ceil(ah/T*.96);if(soma(Math.floor(cx-e),Y-fd-al+1,Math.ceil(cx+e),Y-fd)>tapa)continue;}
      if(junto&&m.objs.some(q=>q.gg&&Math.abs(q.x-X)<junto&&Math.abs(q.y-Y)<junto*.6))continue;
      b.obj(nm,X,Y,junto?{gg:1}:{});for(let j=Y-fd+1;j<=Y;j++)for(let i=X;i<X+fw;i++)m.tall[K(i,j)]=0;}};
    planta(E.gig,3,6);planta(E.ped,3);planta(E.arv,3);planta(E.arb,6);
    for(const [nomes,c0,ps,p] of E.dentro||[])for(let y=3;y<h-2;y+=ps)for(let x=3+Math.floor(rr()*ps);x<w-3;x+=ps){if(rr()>p)continue;const X=x+Math.floor(rr()*2),Y=y+Math.floor(rr()*2),nm=nomes[Math.floor(rr()*nomes.length)],a=A[nm],fw=a[6],fd=a[7];let ok=true;for(let j=Y-fd;j<=Y+1&&ok;j++)for(let i=X-1;i<=X+fw&&ok;i++)if(!b.ok(i,j)||D[K(i,j)]>0||Dc[K(i,j)]<c0||!livre(i,j))ok=false;if(ok)b.obj(nm,X,Y);}
    // miúdos em que se pisa: não ocupam casa
    for(const [nomes,p] of E.chao||[])for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=K(x,y);if(D[i]>4||rr()>p*(D[i]>0?1.5:Dc[i]<1?.15:1)||!livre(x,y)&&!(b.keep[i]&&!core[i]&&!m.solid[i]&&!m.acts.has(i)&&m.mat[i]!==WA&&!G.faceAt(m,x,y))||m.tall[i]||m.mat[i]===M.bridge)continue;const nm=nomes[Math.floor(rr()*nomes.length)];m.objs.push({n:nm,x,y,ghost:1,...((A[nm][8]||{}).flat?{flat:1}:{})});}
    // fora da clareira não se anda
    for(let i=0;i<n;i++)if(D[i]>E.selo&&!m.warps.has(i)&&!core[i]&&m.mat[i]!==M.water){m.solid[i]=1;m.tall[i]=0;}
    o.fim?.(b,N);luzes(b,D,Dc,E);if(o.luz)for(const [x,y,r,f] of o.luz)b.each(Math.floor(x-r),Math.floor(y-r),Math.ceil(r*2),Math.ceil(r*2),(i,X,Y)=>{const q=1-Math.hypot(X-x,(Y-y)*1.2)/r;if(q>0)m.lume[i]=Math.min(255,m.lume[i]+q*q*f*200);});
    return b.done();
  }
  root.hhWorldRota={Rota,ESTILOS,curva,dist,luzes};if(node)module.exports=root.hhWorldRota;
})(typeof window!=="undefined"?window:globalThis);
