/* ============================================================
   V8 — Mundo: o chão. Recebe um mapa em casas de 24×24 (material, altura,
   escadas) e devolve os pixels de um pedaço. As bordas entre materiais são
   orgânicas, os desníveis viram paredões e a mesma conta serve para a colisão.
   Sem DOM: também roda no Node (testes e prévias).
   ============================================================ */
(function(root){
  "use strict";
  const T=24,FH=48,TS=192;
  const MAT={void:0,water:1,ice:2,dirt:3,sand:4,pave:5,grass:6,snow:7,cave:8,wood:9,slab:10,carpet:11,bridge:12,rocktop:13,frost:14,tile:15,meadow:16,cloud:17,lava:18,neon:19};
  /* prioridade: quem é maior cobre a borda do menor; hard = borda reta */
  const INFO=[{pr:0,hard:1},{pr:1,wet:1},{pr:2},{pr:4},{pr:3},{pr:5},{pr:8},{pr:9},{pr:3},{pr:6,hard:1},{pr:6,hard:1},{pr:7,hard:1},{pr:6,hard:1},{pr:8},{pr:4},{pr:6,hard:1},{pr:8},{pr:9},{pr:1,wet:1},{pr:6,hard:1}];

  /* ---------- paletas: do claro para o escuro ---------- */
  const PAL={
    grass:["#a6d86a","#86c456","#6aae4a","#4f9244","#376f3c"],
    meadow:["#c0de76","#9ccc5e","#7eb850","#5f9c48","#437a40"],
    dirt:["#ecc98c","#dcb274","#c89a60","#a97c4e","#7e5a3c"],
    sand:["#fbeec4","#f0dca0","#dfc484","#c0a068","#8f744c"],
    pave:["#ead9b8","#d9c49e","#c4ab84","#a48a68","#7a644e"],
    slab:["#e8dcc6","#d6c6aa","#bfae92","#9c8a74","#6e6054"],
    snow:["#ffffff","#eef5fd","#d9e7f7","#b9cfea","#8fabd2"],
    frost:["#a9b6cf","#8d9bb8","#74819f","#596583","#3f4966"],
    ice:["#f0fbff","#c6e9f8","#9fd3ee","#73b4dc","#4a86b8"],
    water:["#d8f4fb","#83c9ee","#4a95d6","#2f6cba","#24509c"],
    cave:["#9c94a8","#80788e","#686076","#4e475c","#363042"],
    rocktop:["#4a4358","#3a3446","#2e2938","#231f2c","#191620"],
    wood:["#d9a468","#c48c52","#a87342","#855733","#5c3b28"],
    carpet:["#e26a5c","#c8433f","#a63038","#7e2230","#551726"],
    bridge:["#d6a366","#ba844c","#99683c","#74492c","#4b2f22"],
    tile:["#fbf3e6","#ecdcc8","#d9c2ac","#b89c8c","#87706a"],
    cloud:["#ffffff","#f4f4ff","#e2e4fa","#c4c8ec","#9aa0d4"],
    lava:["#fff6b0","#ffc23c","#ff7a28","#d8401c","#8a2018"],
    neon:["#6c8cc8","#33406e","#2a355e","#212a4e","#54f0ff"],
    cliff:["#e4b67c","#c98f58","#a87044","#825236","#5a3829","#3d2722"],
    mason:["#efe0be","#d8c29a","#bda37c","#98805f","#6f5b48","#4a3c36"],
    wall:["#f6e7cc","#e6cfa8","#caa980","#9c7a5a","#6b4f40","#46332e"]
  };
  const BIOME={
    altam:{},
    silva:{grass:["#9cd468","#74b852","#569c48","#3e7f42","#2a5f3a"],meadow:["#b4e078","#88c85c","#66aa4e","#4a8846","#33663c"],pave:["#d8ccc4","#bcaeac","#9c8e94","#7a6c78","#564a5c"],dirt:["#dcb884","#c49a64","#a87e4e","#866040","#5f4334"],cliff:["#b89a78","#96785c","#745a46","#564036","#3c2c2a","#261c20"],mason:["#e4d8dc","#c4b4c0","#a08ea0","#7c6a80","#584a60","#382e42"]},
    noturna:{grass:["#6cb47c","#4c9468","#387a5a","#2a604c","#1d463c"],dirt:["#a89c84","#8a7e6c","#6e6458","#544c48","#3c3638"],water:["#c4f4f0","#5cb8c4","#30849c","#235f7c","#18425c"],cliff:["#8c8c8c","#6c6e76","#525660","#3e424e","#2c303c","#1c2028"]},
    concha:{rocktop:["#fcd4d8","#e8a8bc","#c480a4","#945c8c","#5c3a68"],sand:["#fffaff","#f0e4f8","#d8cdf0","#b0a4d8","#7c74ac"],slab:["#ffffff","#e4f0fc","#bcd0ec","#8ca0cc","#5c6a9c"],cliff:["#ffe4e0","#f4b8c4","#cc88ac","#98609c","#643c74","#382048"],water:["#5cb8e0","#3c8cc8","#2c6cac","#204c88","#163464"]},
    copa:{rocktop:["#5ea84e","#488e46","#35743e","#265a36","#17402c"],grass:["#bce87c","#90cc5c","#6cac4c","#4e8a44","#346a3a"],bridge:["#d8b07c","#b88c58","#966c42","#724e32","#4c3426"],cliff:["#7cb85a","#5a9a4c","#427c42","#30603a","#224830","#163024"]},
    praia:{sand:["#fffae0","#f8eaba","#ecd59a","#d2b47a","#a08258"],water:["#e4fcff","#8ce4f0","#48bce0","#2c94cc","#2070ac"],pave:["#f4ecd8","#e2d6bc","#c8b89a","#a4947c","#786a5e"],slab:["#f8f2e4","#e8dec8","#d0c2a8","#a89a84","#7c7064"],mason:["#fffaf0","#ece2cc","#ccbea4","#a49680","#786c60","#483f44"],cliff:["#f0d8a8","#d8b880","#b8965f","#927248","#684f38","#403026"]},
    marfrio:{sand:["#dcecfc","#b8d4f0","#90b0dc","#6c88bc","#4c6494"],cave:["#a0c0e4","#7898c8","#5874a8","#405684","#2c3c64"],rocktop:["#34507c","#283f68","#1e3052","#152340","#0d182e"],cliff:["#b4d4f0","#84a8d4","#5f80b0","#445f8c","#2e4268","#1a2844"],water:["#4c7cb4","#365c94","#264478","#1a305c","#101f42"],slab:["#d4e4f8","#acc4e4","#84a0c8","#607aa4","#445a80"]},
    marruina:{sand:["#e4ecbc","#c4d49c","#9cb884","#749474","#527064"],cave:["#a4c4a0","#7ca488","#5c8474","#446660","#304c4c"],rocktop:["#28544c","#1e4440","#163434","#0f2628","#09191c"],cliff:["#b4d4a4","#88b08c","#648c78","#4a6c64","#345050","#1c3034"],water:["#3a8c88","#2a7074","#1e545c","#163e48","#0f2a34"],slab:["#d8e8c0","#b4cca4","#8cac8c","#688874","#4a6860"]},
    marneo:{sand:["#a4b4e8","#8090cc","#606eac","#46508a","#30386a"],cave:["#6c7cc0","#505ea0","#3c4880","#2c3464","#1e2448"],rocktop:["#20285c","#181e4a","#121738","#0c1028","#07091a"],cliff:["#8c9ce0","#6474bc","#4a5898","#364074","#262c54","#141834"],water:["#2c5cb0","#204890","#163470","#0f2450","#0a1636"],slab:["#b8c8f4","#94a4d8","#707eb4","#525e90","#3a4470"]},
    mar:{sand:["#c8ecdc","#a4d6cc","#80bcbc","#5e9aa6","#42748c"],cave:["#7cb0c0","#5c92a8","#46768f","#345c78","#24435e"],rocktop:["#2f5c80","#254a6c","#1c3a58","#142c46","#0d2034"],cliff:["#8cc4c8","#64a0b0","#487f98","#345f7c","#244560","#162e44"],water:["#3a7ca8","#2a6490","#1e4c78","#163a60","#0f2a4a"]},
    gruta:{cave:["#8ca0b0","#70859a","#586c82","#435469","#303d50"],rocktop:["#344258","#28344a","#1e283c","#161e2f","#0e1420"],cliff:["#8ca4b8","#6c849c","#50677f","#3b4e65","#2a394d","#1a2434"],water:["#c8f8f8","#5cc8d8","#2c94b4","#1f6c90","#164a6c"],sand:["#d8ccb0","#bcae94","#9c8f7a","#7c7064","#585050"]},
    aelora:{grass:["#c4e8a4","#a0d08c","#80b47c","#62956e","#47735e"],pave:["#f4eefa","#dcd4ea","#beb4d4","#988cb4","#6e6290"],slab:["#ffffff","#f0ecf8","#d8d0ea","#b0a6cc","#7e749c"],dirt:["#dcc8dc","#c0a8c4","#a08aa8","#7e6a8a","#5a4a68"],cliff:["#d4b4ec","#ae88d0","#8864b0","#67478c","#482f68","#2c1c44"],mason:["#ffffff","#ece6f6","#ccc4e2","#a298c0","#746a94","#443c62"],meadow:["#dcf0b0","#b4dc98","#92c088","#729f78","#547c66"]},
    typhon:{grass:["#a89a84","#8a7c6c","#70645a","#564c48","#3e3638"],dirt:["#a08c84","#84726c","#6a5a58","#504346","#383034"],pave:["#a09aa8","#847c8e","#6a6276","#4e4858","#322e3c"],slab:["#b0a8b8","#928a9e","#746c82","#544c62","#383244"],cave:["#7c6e78","#645862","#4e444e","#3a323c","#28222a"],rocktop:["#3c343c","#2e2830","#221e26","#18141c","#100e14"],cliff:["#a8745c","#845444","#643c38","#482a2e","#321e26","#1e121a"],mason:["#8c8498","#6a6276","#4e4858","#383440","#26232e","#12101a"],bridge:["#8c8494","#6c6474","#524a5a","#3c3644","#28242e"]},
    lethe:{grass:["#c8d47c","#a4b45c","#84944a","#66743e","#4a5634"],dirt:["#e8c08c","#d0a26c","#b48454","#926842","#6c4c34"],pave:["#f4dcae","#e0c490","#c4a474","#a0825a","#765e44"],slab:["#fbe8c0","#ecd2a0","#d0b27e","#a88a5e","#7c6446"],cave:["#c8a47c","#ac8862","#8c6c4e","#6c523e","#4c3a30"],rocktop:["#6c5040","#543e34","#40302a","#2e2220","#201818"],cliff:["#ffc890","#ec9c64","#cc7444","#a05234","#74382c","#4c2424"],mason:["#fbe4b4","#ecc88a","#d0a464","#a67c48","#765436","#4c3426"],water:["#e4fcff","#8ce0ec","#48b4d8","#2c8cbc","#206898"]},
    neo:{grass:["#a8ec9c","#7cd088","#58b078","#408c68","#2f6c58"],pave:["#f0f6ff","#d4e0f4","#b0c2e2","#8498c4","#5c6c9c"],slab:["#ffffff","#eaf0fc","#ccd8f0","#a0b0d4","#7080ac"],cliff:["#c4d4f0","#94a8d4","#6c80b4","#4a5c90","#33426c","#1e2844"],mason:["#ffffff","#dce8fa","#b0c4e6","#7c92c0","#50628e","#2c385c"],bridge:["#d4e0f4","#a8b8dc","#8090bc","#5c6a98","#3c4870"],cave:["#a4b0d0","#8492b8","#66749c","#4a567c","#343e5c"],wall:["#f4f8ff","#dce6f8","#b4c4e4","#8094c0","#54689a","#303e64"],carpet:["#6cc8f8","#3c94dc","#2c70b4","#20528c","#163a64"],rocktop:["#283254","#1e2744","#161d34","#101626","#0a0e1a"]},
    fornalha:{slab:["#8c8498","#706880","#585068","#403a50","#282434"],wall:["#8a7c8c","#6a5e70","#524858","#3c3444","#28222e","#18141c"],carpet:["#f08848","#d05c30","#a84028","#7c2c22","#501c1c"],rocktop:["#2c2228","#201a20","#181218","#100c12","#0a080c"]},
    palacio:{slab:["#f4ecfa","#dcd0ea","#bcaed0","#9486ac","#665a80"],wall:["#f0e6f8","#d4c4e6","#b09cc8","#8674a2","#5e4e78","#3a2e50"],carpet:["#c07ce0","#9850c0","#76389c","#582878","#3c1a54"],rocktop:["#2c2440","#221c34","#1a1528","#130f1e","#0c0a14"]},
    vale:{grass:["#b6e070","#96cf5c","#78ba4e","#5a9e46","#3d7a3e"]},
    trilha:{grass:["#b9c868","#9eb256","#82994a","#677f40","#4b6137"],dirt:["#eebf86","#dda66a","#c48c56","#a16d44","#744c34"]},
    encosta:{grass:["#b0e07c","#8fd06a","#70ba5c","#549e52","#3a7846"]},
    quartzo:{cave:["#8f8cb4","#747099","#5e5a82","#484468","#322e4c"],cliff:["#8c86b2","#6c668f","#544e74","#413b5c","#2f2a46","#201c33"],rocktop:["#3c3758","#2f2b48","#25213a","#1c192d","#141121"],water:["#c8f6ff","#6fd6ee","#36a0cc","#22709e","#1b4c78"],dirt:["#a7a2c8","#8e88b2","#756f98","#5b5579","#423d5b"]},
    frost:{snow:["#e6eef9","#d3dff0","#b9cae2","#8ea7ca","#647fa8"],grass:["#c8d8e6","#a9bfd3","#8aa3bd","#6a84a2","#4c6484"],dirt:["#b9bccb","#9fa3b6","#85899f","#696d85","#4b4f66"],pave:["#b4bfd4","#98a4bd","#7d89a4","#606b87","#434c66"],slab:["#a3aec8","#8a95b1","#707b98","#555f7b","#3a425a"],cliff:["#a9b9d6","#8293b6","#63749a","#4a587c","#343f5e","#232b44"],mason:["#97a3bf","#7a86a5","#626d8c","#4a5470","#343c55","#22283c"],water:["#d6f1fb","#6d9fc8","#3c6799","#28497a","#1b335c"],bridge:["#8e8794","#726b7a","#5a5464","#443f4e","#2e2a38"],cave:["#8d9cbf","#7383a8","#5c6b90","#465274","#313a57"]},
    castelo:{slab:["#7f8db4","#69769e","#556187","#414b6d","#2c3350"],wall:["#6f7ca6","#596590","#475178","#353d5e","#242a45","#171b30"],carpet:["#7d63b0","#5f4794","#493578","#35265a","#221839"],rocktop:["#1d2136","#171a2c","#121422","#0d0f1a","#090a12"],wood:["#6b6078","#554b62","#433b50","#322c3e","#211d2b"]},
    casa:{wall:["#fbeed6","#f0dcb8","#d8bc94","#a88662","#735644","#4c3932"],rocktop:["#3b2c30","#302428","#271d21","#1e1619","#150f12"]},
    casafria:{wood:["#9d8f90","#847679","#6a5f64","#51474e","#373039"],wall:["#bcc4d6","#a0a9c0","#828ca6","#626b86","#434a63","#2c3147"],rocktop:["#23263a","#1c1f30","#161826","#10121c","#0b0c13"],carpet:["#8a9cc8","#6a7cae","#505f90","#3a466f","#272f4e"]},
    salao:{slab:["#f0e2c6","#dfcba6","#c7b08a","#a38b6a","#76634e"],wall:["#f2dfb8","#dcc08e","#bd9c6c","#93744f","#66503c","#43342c"],carpet:["#4fc4b4","#2f9e98","#22787c","#195a62","#123f48"],rocktop:["#3f3130","#332827","#29201f","#1f1817","#161110"]}
  };
  const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  function rng(seed){let a=seed>>>0||1;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
  /* ruído suave e periódico em TS×TS */
  function pnoise(cells,seed,size=TS){
    const r=rng(seed),g=new Float32Array(cells*cells);for(let i=0;i<g.length;i++)g[i]=r();
    const o=new Float32Array(size*size),k=cells/size,s=t=>t*t*(3-2*t);
    for(let y=0;y<size;y++){const v=y*k,j=Math.floor(v),fy=s(v-j),j2=(j+1)%cells;for(let x=0;x<size;x++){const u=x*k,i=Math.floor(u),fx=s(u-i),i2=(i+1)%cells;
      const a=g[j*cells+i],b=g[j*cells+i2],c=g[j2*cells+i],d=g[j2*cells+i2];o[y*size+x]=(a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy;}}
    return o;
  }
  const mix=(...a)=>{const o=new Float32Array(TS*TS);let t=0;for(const [n,w] of a){t+=w;for(let i=0;i<o.length;i++)o[i]+=n[i]*w;}for(let i=0;i<o.length;i++)o[i]/=t;return o;};
  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
  const bay=(x,y)=>BAY[(y&3)*4+(x&3)];
  /* pontos espalhados e Voronoi periódico: calçamento, placas de rocha, gelo rachado */
  function voronoi(gx,gy,seed,jit=.8,sx=1){
    const r=rng(seed),pts=[];for(let j=0;j<gy;j++)for(let i=0;i<gx;i++)pts.push([(i+.5+(r()-.5)*jit+(j%2)*.5*sx)*TS/gx,(j+.5+(r()-.5)*jit)*TS/gy,r()]);
    const d1=new Float32Array(TS*TS),d2=new Float32Array(TS*TS),id=new Float32Array(TS*TS),dx1=new Float32Array(TS*TS),dy1=new Float32Array(TS*TS);
    const cw=TS/gx,ch=TS/gy;
    const el=cw/ch,mt=TS/2,cel=[];
    // os 25 vizinhos mudam só de célula em célula; distância ao quadrado até o fim
    for(let cj=0;cj<gy;cj++)for(let ci=0;ci<gx;ci++){const L=new Float64Array(75);let n=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const p=pts[((cj+j+gy)%gy)*gx+((ci+i+gx)%gx)];L[n++]=p[0];L[n++]=p[1];L[n++]=p[2];}cel.push(L);}
    for(let y=0;y<TS;y++){const cj=Math.floor(y/ch);for(let x=0;x<TS;x++){let a=1e18,b=1e18,q=0,px=0,py=0;const L=cel[cj*gx+Math.floor(x/cw)];
      for(let n=0;n<75;n+=3){let ddx=x-L[n],ddy=y-L[n+1];if(ddx>=mt)ddx-=TS;else if(ddx<-mt)ddx+=TS;if(ddy>=mt)ddy-=TS;else if(ddy<-mt)ddy+=TS;const e=ddy*el,d=ddx*ddx+e*e;if(d<a){b=a;a=d;q=L[n+2];px=ddx;py=ddy;}else if(d<b)b=d;}
      const k=y*TS+x;d1[k]=Math.sqrt(a);d2[k]=Math.sqrt(b);id[k]=q;dx1[k]=px;dy1[k]=py;}}
    return {d1,d2,id,dx:dx1,dy:dy1};
  }
  /* ---------- texturas: índice da paleta (0 claro … 4 escuro) por pixel ---------- */
  let TEX=null;
  function textures(){
    if(TEX)return TEX;
    const X=TEX={},N1=pnoise(8,1),N2=pnoise(24,2),N3=pnoise(48,3),N4=pnoise(4,4),soft=mix([N4,2],[N1,2],[N2,1]);
    const mk=f=>{const o=new Uint8Array(TS*TS);for(let y=0;y<TS;y++)for(let x=0;x<TS;x++)o[y*TS+x]=Math.max(0,Math.min(4,f(x,y,y*TS+x)));return o;};
    const put=(o,x,y,v)=>{o[((y+TS)%TS)*TS+((x+TS)%TS)]=v;};
    const tufts=(o,n,seed)=>{const r=rng(seed),c=TS/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(r()<.42)continue;const x=Math.floor((i+r()*.8+.1)*c),y=Math.floor((j+r()*.8+.1)*c),k=r();
      if(k<.55){put(o,x,y,3);put(o,x-1,y-1,3);put(o,x+1,y-1,3);put(o,x-2,y-2,0);put(o,x+2,y-2,0);put(o,x,y-1,0);}
      else if(k<.85){put(o,x,y,3);put(o,x,y-1,0);put(o,x+1,y,2);put(o,x+2,y,3);put(o,x+2,y-1,0);}
      else{put(o,x,y,0);put(o,x+1,y,0);put(o,x,y+1,2);}}return o;};
    X.grass=tufts(mk((x,y,i)=>soft[i]+bay(x,y)*.07>.53?1:soft[i]+bay(x,y)*.07>.36?1:2),16,11);
    X.meadow=tufts(mk((x,y,i)=>soft[i]+bay(x,y)*.09>.52?1:2),18,12);
    { // flores miúdas no campo
      const r=rng(77);for(let k=0;k<46;k++){const x=Math.floor(r()*TS),y=Math.floor(r()*TS),v=5+Math.floor(r()*3);put(X.meadow,x,y-1,v);put(X.meadow,x-1,y,v);put(X.meadow,x+1,y,v);put(X.meadow,x,y+1,v);put(X.meadow,x,y,8);put(X.meadow,x,y+2,3);}
    }
    const pebbles=(o,n,seed)=>{const r=rng(seed);for(let k=0;k<n;k++){const x=Math.floor(r()*TS),y=Math.floor(r()*TS),b=r()<.4;put(o,x,y,0);put(o,x+1,y,0);put(o,x,y+1,3);put(o,x+1,y+1,3);if(b){put(o,x+2,y,1);put(o,x+2,y+1,3);put(o,x+1,y+2,4);put(o,x,y+2,3);}}return o;};
    X.dirt=pebbles(mk((x,y,i)=>{const v=N1[i]*.5+N2[i]*.3+N3[i]*.2+bay(x,y)*.09;return v>.60?0:v>.40?1:2;}),70,21);
    X.sand=mk((x,y,i)=>{const w=Math.sin((y+N1[i]*26+N4[i]*30)*TAU/12);const v=w*.5+(N3[i]-.5)*.7+bay(x,y)*.3;return v>.35?0:v>-.42?1:2;});
    const vp=voronoi(12,16,31,.55);
    X.pave=mk((x,y,i)=>{const e=vp.d2[i]-vp.d1[i];if(e<1.5)return 4;if(e<2.6)return vp.dx[i]+vp.dy[i]>0?3:2;const l=-(vp.dx[i]+vp.dy[i]);const b=vp.id[i]>.72?1:0;return l>5?0+b:l<-7?2:1+(vp.id[i]<.18?1:0);});
    X.slab=mk((x,y,i)=>{const r=Math.floor(y/24),ox=(r%2)*16,cx=Math.floor((x+ox)/32)%6,lx=(x+ox)%32,ly=y%24;const id=((cx*7+r*13)%11)/11;if(lx===0||ly===0)return 4;if(lx===1||ly===1)return 0;if(lx===31||ly===23)return 3;const cr=Math.abs(N2[i]-.5)<.012&&id>.6;return cr?3:(N1[i]*.6+N3[i]*.4+bay(x,y)*.12+(id-.5)*.2)>.5?1:2;});
    X.tile=mk((x,y)=>{const lx=x%24,ly=y%24,c=(Math.floor(x/24)+Math.floor(y/24))%2;if(lx===0||ly===0)return 3;if(lx===1||ly===1)return 0;return lx===23||ly===23?2+c:c?2:1;});
    X.snow=mk((x,y,i)=>{const p=(((y+N1[i]*30+N4[i]*46)%48)+48)%48/48+bay(x,y)*.10;return p<.05?2:p<.16?1:p<.80?0:1;});
    {const r=rng(5);for(let k=0;k<40;k++){const x=Math.floor(r()*TS),y=Math.floor(r()*TS);put(X.snow,x,y,2);put(X.snow,x+1,y,2);put(X.snow,x+2,y,1);put(X.snow,x+1,y-1,0);}}
    X.frost=pebbles(mk((x,y,i)=>{const v=N1[i]*.4+N2[i]*.4+N3[i]*.2+bay(x,y)*.1;return v>.62?0:v>.47?1:v>.33?2:3;}),34,23);
    const vi=voronoi(4,4,41,.9),vi2=voronoi(9,9,43,.95);
    X.ice=mk((x,y,i)=>{const e=vi.d2[i]-vi.d1[i];if(e<1.3)return 0;if(e<2.6&&vi.dx[i]>0)return 3;if(vi.id[i]>.55&&vi2.d2[i]-vi2.d1[i]<1)return 1;const s=((x+y*2+N1[i]*24)%64);if(s<3||(s>6&&s<8))return 0;const v=N4[i]*.6+N1[i]*.4+bay(x,y)*.08;return v>.55?1:v>.37?2:3;});
    X.water=mk((x,y,i)=>{const w=Math.sin((y+N1[i]*22)*TAU/16+N4[i]*8);const v=w+bay(x,y)*.3;return v>.97?1:v>-.3?2:N4[i]>.45?2:3;});
    const vc=voronoi(6,7,51,.95);
    X.cave=pebbles(mk((x,y,i)=>{const e=vc.d2[i]-vc.d1[i];if(e<1.2)return 3;if(e<2.4&&vc.dy[i]<0)return 0;const v=N1[i]*.5+N2[i]*.3+(vc.id[i]-.5)*.35+bay(x,y)*.1+.1;return v>.55?1:v>.3?1+(N3[i]>.6?1:0):2;}),44,25);
    const vr=voronoi(8,8,61,1);
    X.rocktop=mk((x,y,i)=>{const e=vr.d2[i]-vr.d1[i];if(e<1.2)return 4;const l=-(vr.dx[i]+vr.dy[i]);return l>8?0:l>-4?1+(N3[i]>.66?1:0):2+(l<-12?1:0);});
    // concha por dentro: gomos largos e convexos, com linhas de crescimento
    X.nacar=mk((x,y,i)=>{const q=((x+N4[i]*20+Math.sin(y*TAU/TS)*7)%32+32)%32,u=q/16-1,c=(((y+u*u*9+N1[i]*10)%24)+24)%24;if(q<1.6)return 4;const v=1.5+u*1.25+(N2[i]-.5)*.9+bay(x,y)*.55+(c<2?1:c<4?-.8:0);return Math.round(v);});
    { // copa vista de cima: tufos redondos, um por cima do outro, com folhas soltas
      const o=X.copa=new Uint8Array(TS*TS).fill(4),r=rng(63),L=[];for(let j=0;j<7;j++)for(let i=0;i<6;i++)L.push([(i+.5*(j%2)+.5+(r()-.5)*.5)*TS/6,(j+.5+(r()-.5)*.4)*TS/7,17+r()*8]);L.sort((a,b)=>a[1]-b[1]);
      const folha=(x,y,v)=>{const f=r()<.5?1:-1;put(o,x,y,Math.max(0,v-1));put(o,x+f,y,v);put(o,x+f,y+1,v);put(o,x+2*f,y+1,v);put(o,x+2*f,y+2,Math.min(4,v+1));};
      for(const [cx,cy,R] of L){const q=(x,y)=>Math.hypot(x,y*1.22)+(N3[((Math.round(cy+y)+TS)%TS)*TS+(Math.round(cx+x)+TS)%TS]-.5)*7;
        for(let y=-R-3|0;y<=R+3;y++)for(let x=-R-3|0;x<=R+3;x++){const d=q(x,y);if(d>=R)continue;const v=1.9+(x*.5+y*1.5)/R+bay(x+64,y+64)*.5;put(o,Math.round(cx+x),Math.round(cy+y),d>R-1.6&&y>0?4:Math.max(1,Math.min(4,Math.round(v+.4))));}
        for(let k=0;k<R*R*.16;k++){const g=r()*TAU,e=Math.sqrt(r())*.93,x=Math.cos(g)*e,y=Math.sin(g)*e/1.22;folha(Math.round(cx+x*R),Math.round(cy+y*R),Math.max(0,Math.min(4,Math.round(1.5+x*.6+y*2+(r()-.5)*1.3))));}}
    }
    X.wood=mk((x,y,i)=>{const r=Math.floor(y/8),ox=(r*37)%96,lx=(x+ox)%96,ly=y%8;if(ly===7)return 4;if(lx===0)return 4;if(ly===0)return 0;const g=Math.sin((x+N1[i]*20)*.25+r*2.1)*.5+N3[i];return (g>1.1?3:0)||((r*5)%3===0?2:1);});
    X.bridge=mk((x,y,i)=>{const lx=x%8,ly=y%24;if(lx===7)return 4;if(lx===0)return 0;if((ly===3||ly===20)&&lx===3)return 4;return N3[i]>.62?2:((x>>3)*5)%3===0?2:1;});
    X.carpet=mk((x,y)=>{const lx=x%24,ly=y%24,d=Math.abs(lx-12)+Math.abs(ly-12);return d===10?0:d<4?(d<2?0:1):d===6?3:2;});
    X.void=mk(()=>4);
    const vk=voronoi(5,6,81,.95);X.cloud=mk((x,y,i)=>{const e=vk.d2[i]-vk.d1[i],l=-(vk.dx[i]*.8+vk.dy[i]);const v=l+bay(x,y)*6;return e<2&&vk.dy[i]>0?2:v>6?0:v>-14?1:2;});
    const vl=voronoi(6,7,83,.95);X.lava=mk((x,y,i)=>{const e=vl.d2[i]-vl.d1[i]+(N3[i]-.5)*4;if(e<2.4)return 0;if(e<5)return 1;const v=N1[i]+bay(x,y)*.2;return e<9?2:v>.42?2:3;});
    X.neon=mk((x,y,i)=>{const lx=x%48,ly=y%48,a=x%24,b=y%24;if((lx===23&&ly>6&&ly<42)||(ly===23&&lx>6&&lx<42&&lx!==23))return 4;if(a===0||b===0)return 3;if(a===1||b===1)return 0+(N3[i]>.5?1:1);return ((x>>3)+(y>>3))%9===0?2:N2[i]>.6?1:2;});
    X.N1=N1;X.N2=N2;X.N3=N3;X.N4=N4;X.W1=pnoise(14,91);X.W2=pnoise(30,92);X.W3=pnoise(14,93);X.W4=pnoise(30,94);X.BIG=pnoise(3,95);X.STR=pnoise(20,96);
    const vm=voronoi(10,8,71,.95);X.crag=mk((x,y,i)=>{const e=vm.d2[i]-vm.d1[i];if(e<1.3)return 4;const l=-(vm.dx[i]*1.2+vm.dy[i]*.8);return l>7?0:l>1?1:l>-6?2:3;});
    return X;
  }
  const TAU=Math.PI*2;
  const TEXOF=["void","water","ice","dirt","sand","pave","grass","snow","cave","wood","slab","carpet","bridge","rocktop","frost","tile","meadow","cloud","lava","neon"];
  const FLOWERS=["#fff4f8","#ffd45c","#f59ac0","#ffffff"];
  const RAMP=new Map();
  function ramps(biome){
    if(RAMP.has(biome))return RAMP.get(biome);
    const b={...PAL,...(BIOME[biome]||{})};const pack=(c,k=1)=>{const [r,g,bb]=rgb(c).map(v=>Math.max(0,Math.min(255,Math.round(v*k))));return (255<<24|bb<<16|g<<8|r)>>>0;};
    const o={mat:TEXOF.map(n=>{const p=n==="void"?["#0c0b12","#0c0b12","#0c0b12","#0c0b12","#0c0b12"]:b[n];const row=[1,.955,1.035].map(k=>{const a=p.map(c=>pack(c,k));while(a.length<5)a.push(a[a.length-1]);a.push(pack(FLOWERS[0]),pack(FLOWERS[1]),pack(FLOWERS[2]),pack(FLOWERS[1]));return a;});return row;}),
      face:[b.cliff,b.mason,b.wall].map(p=>p.map(c=>pack(c))),raw:b};
    RAMP.set(biome,o);return o;
  }
  const shade=(c,k)=>{const r=c&255,g=c>>8&255,b=c>>16&255;return (255<<24|Math.min(255,b*k)<<16|Math.min(255,g*k)<<8|Math.min(255,r*k))>>>0;};
  /* pinta x0..x0+w, y0..y0+h (pixels do mapa) em um Uint32Array RGBA */
  /* encosta: em terreno natural, dá para subir andando de lado ou por trás do morro.
     A frente continua paredão; muros e paredes de caverna também. */
  const STEEP=new Set([MAT.rocktop,MAT.void,MAT.water,MAT.lava]);
  const slope=(m,a,b)=>m.lvl[a]!==m.lvl[b]&&!m.fs[a]&&!m.fs[b]&&!STEEP.has(m.mat[a])&&!STEEP.has(m.mat[b]);
  /* queda para baixo em (x, linha r): em terreno natural só vira paredão com pelo menos 2 quadrados de largura;
     um degrau solto na lateral do morro é encosta */
  function drop(m,x,r){
    const w=m.w,a=(r-1)*w+x,b=r*w+x;if(r<1||r>=m.h||m.lvl[a]<=m.lvl[b])return false;if(m.stair[b]||m.fs[a]||m.fs[b]||STEEP.has(m.mat[a])||STEEP.has(m.mat[b]))return true;
    for(const c of [x-1,x+1]){if(c<0||c>=w)return true;for(let q=r-1;q<=r+1;q++)if(q>0&&q<m.h&&m.lvl[(q-1)*w+c]>m.lvl[q*w+c])return true;}return false;
  }
  function paint(m,x0,y0,w,h){
    const X=textures(),R=ramps(m.biome||"altam"),mx=Math.max(1,m.maxLvl||0),MT=FH*mx+12,SX=12;
    const W=w+SX*2,HH=h+MT+12,L=new Uint8Array(W*HH),A=new Uint8Array(W*HH),mw=m.w,mh=m.h,out=new Uint32Array(w*h);
    const mat=m.mat,lvl=m.lvl,fs=m.fs,cl=(v,a,b)=>v<a?a:v>b?b:v;
    for(let j=0;j<HH;j++){const y=y0-MT+j;for(let i=0;i<W;i++){const x=x0-SX+i;
      const ti=((y%TS+TS)%TS)*TS+((x%TS+TS)%TS);
      const tx=cl(Math.floor(x/T),0,mw-1),ty=cl(Math.floor(y/T),0,mh-1),near=ty*mw+tx;
      let u=(x+.5)/T-.5,v=(y+.5)/T-.5,iu=Math.floor(u),iv=Math.floor(v);
      let a=cl(iv,0,mh-1)*mw+cl(iu,0,mw-1),b=cl(iv,0,mh-1)*mw+cl(iu+1,0,mw-1),c=cl(iv+1,0,mh-1)*mw+cl(iu,0,mw-1),d=cl(iv+1,0,mh-1)*mw+cl(iu+1,0,mw-1);
      const k=j*W+i;
      const hardM=INFO[mat[a]].hard||INFO[mat[b]].hard||INFO[mat[c]].hard||INFO[mat[d]].hard;
      const hardL=fs[a]||fs[b]||fs[c]||fs[d];
      if(hardM&&hardL||(mat[a]===mat[b]&&mat[a]===mat[c]&&mat[a]===mat[d]&&lvl[a]===lvl[b]&&lvl[a]===lvl[c]&&lvl[a]===lvl[d])){A[k]=mat[near];L[k]=lvl[near];continue;}
      const n1=(X.W1[ti]-.5)*.62+(X.W2[ti]-.5)*.30,n2=(X.W3[ti]-.5)*.62+(X.W4[ti]-.5)*.30;
      u+=n1;v+=n2;iu=Math.floor(u);iv=Math.floor(v);const fu=u-iu,fv=v-iv;
      a=cl(iv,0,mh-1)*mw+cl(iu,0,mw-1);b=cl(iv,0,mh-1)*mw+cl(iu+1,0,mw-1);c=cl(iv+1,0,mh-1)*mw+cl(iu,0,mw-1);d=cl(iv+1,0,mh-1)*mw+cl(iu+1,0,mw-1);
      const wa=(1-fu)*(1-fv),wb=fu*(1-fv),wc=(1-fu)*fv,wd=fu*fv;
      if(hardM||hardL)A[k]=mat[near];else{
        const ma=mat[a],mb=mat[b],mc=mat[c],md=mat[d];let best=ma,bw=wa+(mb===ma?wb:0)+(mc===ma?wc:0)+(md===ma?wd:0);
        if(mb!==ma){const q=wb+(mc===mb?wc:0)+(md===mb?wd:0);if(q>bw){bw=q;best=mb;}}
        if(mc!==ma&&mc!==mb){const q=wc+(md===mc?wd:0);if(q>bw){bw=q;best=mc;}}
        if(md!==ma&&md!==mb&&md!==mc&&wd>bw)best=md;A[k]=best;}
      if(hardL)L[k]=lvl[near];else{
        const la=lvl[a],lb=lvl[b],lc=lvl[c],ld=lvl[d];let top=Math.max(la,lb,lc,ld);const low=Math.min(la,lb,lc,ld);
        while(top>low){if((la>=top?wa:0)+(lb>=top?wb:0)+(lc>=top?wc:0)+(ld>=top?wd:0)>.5)break;top--;}L[k]=top;}
    }}
    const stair=m.stair,lift=shade;
    // casas perto de um desnível (só nelas vale procurar a borda) e perto de muro
    const near3=new Uint8Array(mw*mh),t0=Math.max(0,Math.floor((y0-MT)/T)-1),t1=Math.min(mh-1,Math.floor((y0+h)/T)+1),c0=Math.max(0,Math.floor(x0/T)-1),c1=Math.min(mw-1,Math.floor((x0+w)/T)+1);
    if(mx)for(let y=t0;y<=t1;y++)for(let x=c0;x<=c1;x++){const q=lvl[y*mw+x];for(let b=-1;b<2&&!near3[y*mw+x];b++)for(let a=-1;a<2;a++){const X2=x+a,Y2=y+b;if(X2>=0&&Y2>=0&&X2<mw&&Y2<mh&&lvl[Y2*mw+X2]!==q){near3[y*mw+x]=1;break;}}}
    // só é paredão onde o mapa tem mesmo uma queda para baixo; o tremido da lateral não vira lasca de pedra
    const front=(x,y)=>{for(let r0=Math.ceil((y-14)/T);r0<=Math.floor((y+14)/T);r0++){if(r0<1||r0>=mh)continue;for(const q of [x-8,x+8]){const c=cl(Math.floor(q/T),0,mw-1);if(drop(m,c,r0))return true;}}return false;};
    const castle=k=>{const x=k%mw,y=k/mw|0;return fs[k]||(x&&fs[k-1])||(x<mw-1&&fs[k+1])||(y&&fs[k-mw])||(y<mh-1&&fs[k+mw]);};
    for(let i=0;i<w;i++){
      const ii=i+SX,x=x0+i;let rim=-1e6,len=0,rimK=0;
      for(let j=1;j<HH-11;j++){
        const k=j*W+ii,y=y0-MT+j,l=L[k],up=L[k-W];
        if(l<up&&(near3[Math.max(0,Math.min(mh-1,Math.floor(y/T)))*mw+cl(Math.floor(x/T),0,mw-1)]!==1||A[k-W]===MAT.rocktop||front(x,y))){const n=FH*(up-l);if(!(rim+len>j+n)){rim=j;len=n;rimK=k-W;}else{rim=j;len=n;rimK=k-W;}}else if(l>up&&j<rim+len)len=0;
        const oy=y-y0;if(oy<0||oy>=h)continue;
        const txx=cl(Math.floor(x/T),0,mw-1),tyy=cl(Math.floor(y/T),0,mh-1),tk=tyy*mw+txx;
        const ti=((y%TS+TS)%TS)*TS+((x%TS+TS)%TS);
        let col;
        const st=stair[tk];
        if(st){ // escada: degraus de 6 px com corrimão de pedra
          const ly=((y%T)+T)%T,lx=((x%T)+T)%T,p=R.face[st===2?0:1],q=ly%6;
          const eL=!stair[tk-1]&&lx<4,eR=!stair[tk+1]&&lx>T-5;
          if(eL||eR){col=p[(eL?lx:T-1-lx)===0?4:(eL?lx:T-1-lx)===3?4:q===0?0:1];}
          else col=p[q===0?0:q<3?1:q<5?2:4];
          if(!eL&&!eR&&st===2&&X.N3[ti]>.72)col=p[3];
          out[oy*w+i]=col;continue;
        }
        const fd=j-rim;
        if(fd<len&&len>0){ // paredão
          const ry=y-fd-1,rt=cl(Math.floor(ry/T),0,mh-1)*mw+txx,style=fs[rt],p=R.face[style===1?1:style===2?2:0],rem=len-fd;
          if(style===1){ // muro de blocos com parapeito
            const bh=fd-8,row=Math.floor(bh/8),bx=x+(row%2)*8,lx=((bx%16)+16)%16,ly=((bh%8)+8)%8;
            if(fd<2)col=p[0];else if(fd<6)col=(x%12===0)?p[3]:p[1];else if(fd<8)col=p[4];
            else col=ly===7||lx===15?p[4]:ly===0||lx===0?p[1]:p[2+(((Math.floor(bx/16)*7+row*5)%6)===0?1:0)];
            if(rem<6&&rem>=2)col=p[ly===7||lx===15?5:3];if(rem<2)col=p[5];
          }else if(style===2){ // parede interna: papel, rodapé
            const lx=((x%T)+T)%T;
            if(fd<3)col=p[4];else if(fd<5)col=p[0];else if(rem<=9)col=rem===9?p[0]:rem<=1?p[5]:lx%12===0?p[4]:p[3];
            else col=(lx===5||lx===17)?p[2]:((lx===11&&((y%16)+16)%16===6)?p[2]:p[1]);
            if(fd>=3&&fd<12&&col===p[1])col=p[2];
          }else{
            // rocha: estratos tortos + blocos + sombra embaixo
            const cr=X.crag[((Math.floor(fd*1.0+x*.10)%TS+TS)%TS)*TS+ti%TS],w1=X.W1[ti]*10+X.STR[((x%TS+TS)%TS)]*0;
            const s=Math.floor((fd+w1)%17);let v=cr;if(s===0)v=4;else if(s===1)v=Math.max(0,v-1);
            const dkn=fd<9?-1:rem<13?1:0;v=cl(v+dkn,0,4);if(rem<3)v=5;
            col=p[v];
            const hang=4+Math.floor(X.W2[ti%TS+TS*((rt*31)%TS)]*7); // beirada: o que está em cima pende um pouco
            const um=A[rimK];
            if(fd<hang&&um!==MAT.rocktop){col=R.mat[um][0][fd===hang-1?4:fd>hang-3?3:fd<1?0:1];}
            else if(fd===hang)col=p[4];
          }
          out[oy*w+i]=col;continue;
        }
        const am=A[k],info=INFO[am];
        const big=X.BIG[ti]*.5+X.BIG[((y*3%TS+TS)%TS)*TS+((x*3%TS+TS)%TS)]*.5+bay(x,y)*.12;
        const row=R.mat[am][info.hard?0:big>.60?2:big<.42?1:0];
        const tex=am===MAT.rocktop&&m.biome==="copa"?X.copa:am===MAT.rocktop&&m.biome==="concha"?X.nacar:X[TEXOF[am]];col=row[tex[ti]];
        // bordas entre materiais
        const pr=info.pr,An=A[k-W],Aw=A[k-1],Ae=A[k+1],As=A[k+W];
        const same=l;let hi=-1;
        if(INFO[An].pr>pr&&L[k-W]===same)hi=An;else if(INFO[Aw].pr>pr&&L[k-1]===same)hi=Aw;else if(INFO[Ae].pr>pr&&L[k+1]===same)hi=Ae;else if(INFO[As].pr>pr&&L[k+W]===same)hi=As;
        if(am===MAT.lava){const b1=An!==am||A[k-W*2]!==am;if(b1)col=R.face[0][5];else if(j>5&&A[k-W*4]!==am)col=row[4];else if(hi>=0||A[k-2]!==am||A[k+2]!==am||A[k+W*2]!==am)col=row[1];}
        else if(am===MAT.water){
          const b1=A[k-W*2]!==am||A[k-W*3]!==am||An!==am,b2=j>7&&(A[k-W*5]!==am||A[k-W*6]!==am);
          if(b1)col=m.icy?R.mat[MAT.ice][0][An!==am?4:1]:R.mat[MAT.dirt][0][An!==am?4:3];else if(b2)col=row[0];
          else if(hi>=0||A[k-2]!==am||A[k+2]!==am)col=row[1];
        }else if(hi>=0){col=R.mat[hi][0][hi===MAT.snow||hi===MAT.pave||hi===MAT.slab?4:4];if(hi===MAT.snow)col=R.mat[hi][0][3];}
        else if(!info.hard&&j>3&&INFO[A[k-W*2]].pr>pr&&INFO[A[k-W*2]].pr>4)col=shade(col,.80);
        else if(!info.hard&&j>4&&INFO[A[k-W*3]].pr>pr&&INFO[A[k-W*3]].pr>4)col=shade(col,.90);
        // desníveis vistos de lado e de trás
        const lw=L[k-1],le=L[k+1],ln=L[k-W],l5=L[k-6],l3=L[k-3];
        // encosta suave (dá para passar): só luz, sombra e tufos, sem beirada de pedra
        let soft=0;
        if(near3[tk]&&am!==MAT.rocktop&&am!==MAT.void&&!fs[tk]){
          let dW=99,dE=99,dN=99,uW=99,uE=99,uS=99,deep=0;const sd=q=>{const g=L[q]-l;if(g&&(A[q]===MAT.rocktop||A[q]===MAT.void))deep=1;return g;};
          for(let q=1;q<=10;q++){let g=sd(k-q);if(g<0&&dW>q)dW=q;else if(g>0&&uW>q)uW=q;g=sd(k+q);if(g<0&&dE>q)dE=q;else if(g>0&&uE>q)uE=q;g=sd(k-W*q);if(g<0&&dN>q)dN=q;if(q<9){g=sd(k+W*q);if(g>0&&uS>q)uS=q;}}
          const edge=Math.min(dW,dE,dN,uW,uE,uS);
          if(edge<=10&&!deep&&!castle(tk)){soft=1;const nq=X.N3[ti],j2=(X.W1[ti]-.5)*3;
            if(dE+j2<4)col=shade(col,.80);else if(dE+j2<9)col=shade(col,.90);
            else if(Math.min(dW,dN)+j2<3)col=lift(col,1.13);else if(Math.min(dW,dN)+j2<8)col=lift(col,1.06);
            if(uW+j2<3)col=shade(col,.78);else if(uW+j2<7)col=shade(col,.89);else if(Math.min(uE,uS)+j2<3)col=shade(col,.90);
            if(Math.min(dW,dE,dN)<=1&&nq>.60)col=row[4];else if(Math.min(dW,dE,dN)===2&&nq>.80)col=row[3];}
        }
        const cp=R.face[fs[tk]===1?1:fs[tk]===2?2:0];
        const top=am===MAT.rocktop||am===MAT.void;
        if(soft){}else if(lw<l||le<l||ln<l){col=top?R.mat[am][0][0]:cp[ln<l?4:lw<l?4:5];}
        else if(!top&&(L[k-2]<l||L[k+2]<l||L[k-3]<l||L[k+3]<l||L[k-W*2]<l||(j>3&&L[k-W*3]<l))){const q=X.N3[ti]>.5?1:0;col=cp[(L[k+2]<l||L[k+3]<l)?3+q:1+q];}
        else if(!top&&(L[k-4]<l||L[k+4]<l||(j>4&&L[k-W*4]<l)))col=cp[4];
        else if(lw>l||le>l){col=top?col:cp[5];}
        else if(l5>l||l3>l)col=shade(col,l3>l?.62:.74);
        else if(L[k+2]>l)col=shade(col,.80);
        if(len>0&&fd<len+9&&fd>=len&&!top)col=shade(col,fd<len+3?.58:fd<len+6?.72:.86);
        out[oy*w+i]=col;
      }
    }
    return out;
  }
  /* ---------- colisão do relevo ---------- */
  function faceAt(m,x,y){
    if(m.stair[y*m.w+x])return false;const l=m.lvl[y*m.w+x];
    for(let d=1;d<=2*(m.maxLvl||0);d++){const yy=y-d;if(yy<0)break;const u=m.lvl[yy*m.w+x];if(u>l&&d<=2*(u-l)&&drop(m,x,yy+1))return true;if(m.lvl[yy*m.w+x]<l)break;}
    return false;
  }
  root.hhWorldGround={slope,drop,T,FH,MAT,INFO,PAL,BIOME,rng,pnoise,textures,ramps,paint,faceAt};
  if(typeof module!=="undefined")module.exports=root.hhWorldGround;
})(typeof window!=="undefined"?window:globalThis);
