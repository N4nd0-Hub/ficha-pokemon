/* Mundo — mapas de missão: em cada região, uma reserva (captura) e um esconderijo (caçada).
   Saem do gerador de rotas (world-rotas-v8.js) no estilo do lugar. Um rio sem ponte corta o mapa (salto) e um
   paredão sem escada separa o alto (escalada). Só se chega por missão: exped-v8.js.
     m.exped  {k:"cap"|"cov", reg}   m.saltos [[x, yNorte, ySul]]   m.escaladas [[x, yAlto, yBaixo]]
     m.pontosX {nome:[x,y]}          m.pistas, m.caixas [[x,y]] */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  if(node&&!root.hhWorldDefs?.["hyd-cais"])require("./world-maps-kyklos.js");
  const {Rota}=root.hhWorldRota,G=root.hhWorldGround||require("./world-ground-v8.js"),M=G.MAT,A=root.hhWorldAtlas,DEF=root.hhWorldDefs,BD=root.hhWorldBuilder;
  /* região: [estilo, ajustes do gerador, nome da reserva, nome do esconderijo, opções] */
  const L={
    sylphora:["mata",null,"Mata do Silêncio","Acampamento da Raiz Torta"],
    nerona:["costa",null,"Enseada dos Ninhos","Gruta dos Contrabandistas"],
    altamuralha:["serra",null,"Serra dos Rastros","Pedreira Abandonada"],
    frostrine:["drakonthea",{biome:"frost",base:"snow",via:"frost",manchas:null,gig:[[["pilf1","pilf0","pilf2"],1.8,11,7,.72]]},"Campo dos Uivos","Posto Soterrado"],
    aelora:["escarpa",null,"Jardim das Correntes","Mirante Proibido"],
    typhon:["cinza",null,"Campo de Brasas","Forja Clandestina"],
    lethe:["duna",null,"Vale das Miragens","Poço dos Saqueadores"],
    neoastra:["neo",null,"Parque Desligado","Depósito 9"],
    hydralis:["hydralis",null,"Charco Fundo","Destilaria do Brejo"],
    erebos:["erebos",null,"Mata sem Lua","Beco dos Corvos"],
    asphodel:["asphodel",null,"Campina das Velas","Cripta dos Ladrões"],
    oneiros:["oneiros",null,"Bosque do Sono Leve","Refúgio do Ilusionista"],
    drakonthea:["drakonthea",null,"Ninhal das Presas","Toca dos Caçadores"],
    charis:["charis",null,"Campo das Fitas","Estufa Roubada"],
    chalybe:["chalybe",null,"Colina dos Ímãs","Ferro-Velho do Norte"],
    agon:["agon",null,"Planície dos Desafios","Arena Ilegal"],
    pinaculo:["pinaculo",null,"Degraus do Silêncio","Mosteiro Vazio"],
    khrysalis:["khrysalis",null,"Casulo Antigo","Mercado Subterrâneo"]
  };
  const REGS=Object.keys(L),W=86,H=96;
  /* corredor de escalada: alinha o paredão em três colunas, com chão firme em cima e embaixo */
  function parede(b,cx,y0,y1){
    const m=b.m,K=b.K;let q=y0;while(q<y1&&m.lvl[K(cx,q)]<=m.lvl[K(cx,q+1)])q++;if(q>=y1)throw new Error(`${m.id}: sem paredão em ${cx}`);
    const hi=m.lvl[K(cx,q)],lo=hi-1;
    for(let x=cx-2;x<=cx+2;x++)for(let y=q-3;y<=q+6;y++){const i=K(x,y);m.lvl[i]=y<=q?hi:lo;if(Math.abs(x-cx)<2){b.keep[i]=1;m.solid[i]=0;}if(m.mat[i]===M.water||m.mat[i]===M.lava)m.mat[i]=M.dirt;}
    return [cx,q,q+3];
  }
  /* ponto de salto: aperta o rio para dois quadrados */
  function salto(b,cx,y0,y1,agua,chao){
    const m=b.m,K=b.K;let a=-1,z=-1;for(let y=y0;y<=y1;y++)if(m.mat[K(cx,y)]===agua){if(a<0)a=y;z=y;}if(a<0)throw new Error(`${m.id}: sem rio em ${cx}`);
    const c=(a+z)>>1;for(let x=cx-1;x<=cx+1;x++){for(let y=a-3;y<=z+3;y++){const i=K(x,y);b.keep[i]=1;m.solid[i]=0;if(y<c||y>c+1)if(m.mat[i]===agua)m.mat[i]=chao;if(y===c||y===c+1)m.mat[i]=agua;}}
    return [cx,c-1,c+2];
  }
  function mapa(reg,k){
    const i=REGS.indexOf(reg),[estilo,aj,n1,n2]=L[reg],esp=(i+(k==="cov"?1:0))%2===1,X=x=>esp?W-1-x:x,p=(x,y,...r)=>[X(x),y,...r],id=`exp-${reg}-${k}`,ag=estilo==="cinza"?"lava":"water";
    const cap=k==="cap",ry=cap?53:30,cy=cap?30:52;   // rio e paredão trocam de ordem
    const nos=cap?{S:p(42,86,9,5),A:p(24,70,11,7),B:p(62,71,11,7),C:p(43,62,12,5),D:p(20,42,11,6),E:p(64,42,12,6),N:p(42,40,9,5),F:p(22,18,11,6),G:p(64,18,11,6),T:p(43,11,11,6)}
      :{S:p(14,86,8,5),A:p(38,80,12,7),B:p(66,76,11,8),C:p(64,62,11,5),D:p(26,64,12,6),E:p(20,43,11,5),F:p(46,42,11,5),N:p(70,42,9,5),G:p(22,18,10,6),T:p(50,14,19,8)};
    const col=(cap?[20,43,64]:[20,46,68]).map(X),sal=(cap?[22,42,64]:[22,46,68]).map(X);
    const vias=cap?[["S","A"],["S","B"],["A","C"],["B","C"],["D","N"],["N","E"],["F","T"],["G","T"],["F","G",{c:[p(43,20)]}]]:[["S","A"],["A","B"],["A","D"],["B","C"],["D","C"],["E","F"],["F","N"],["G","T"]];
    // becos até o paredão e até o rio, sem atravessar
    const baixo=cap?["D","N","E"]:["D","D","C"],alto=cap?["F","T","G"]:["E","F","N"];
    col.forEach((x,j)=>{const a=nos[alto[j]],d=nos[baixo[j]];if(cap&&j===1)vias.push([[x,cy-4],"T"]);else vias.push([[x,cy-4],[Math.max(a[0]-a[2]+2,Math.min(a[0]+a[2]-2,x)),a[1]]]);vias.push([[x,cy+6],[Math.max(d[0]-d[2]+2,Math.min(d[0]+d[2]-2,x)),d[1]]]);});
    const rb=cap?["A","C","B"]:["E","F","N"],ra=cap?["D","N","E"]:["G","T","T"];
    sal.forEach((x,j)=>{const a=nos[ra[j]],d=nos[rb[j]],c=(n,v)=>Math.max(n[0]-n[2]+2,Math.min(n[0]+n[2]-2,v));vias.push([[x,ry-5],[c(a,x),a[1]]]);vias.push([[x,ry+5],[c(d,x),d[1]]]);});
    const m=Rota(id,{name:cap?n1:n2,region:reg,estilo,ajuste:{...(aj||{}),parede:0},biome:aj?.biome,w:W,h:H,seed:3000+i*37+(cap?0:19),spawn:[nos.S[0],nos.S[1]+2],items:cap?7:5,matos:cap?20:15,terraco:[cy],onda:2,nos,vias,
      rios:[{p:[[0,ry],[18,ry-1],[43,ry+1],[66,ry-1],[W-1,ry]],w:4.4,margem:2.4}]},(b,N)=>{
      const mm=b.m,K=b.K,AG=M[ag],base=mm.mat[K(N.A[0],N.A[1])],chao=[M.water,M.lava].includes(base)?M.dirt:base;
      mm.exped={k,reg};mm.saltos=sal.map(x=>salto(b,x,ry-6,ry+6,AG,chao));mm.escaladas=col.map(x=>parede(b,x,cy-7,cy+6));
      const bota=(nm,x,y)=>{try{return b.bota(nm,x,y);}catch(e){return null;}};
      b.warp(N.S[0]-1,H-4,3,1,"#volta",0,0,"down");b.each(N.S[0]-1,N.S[1],3,H-4-N.S[1],q=>{mm.solid[q]=0;b.keep[q]=1;});
      if(cap){bota("lenha",N.A[0]+5,N.A[1]+2);bota("tronco",N.B[0]-4,N.B[1]+2);bota("tronco",N.E[0]+3,N.E[1]-1);mm.pistas=[b.em(N.A[0]-4,N.A[1]-2),b.em(N.E[0]-5,N.E[1]+1),b.em(N.G[0]+4,N.G[1])];mm.caixas=[b.em(N.F[0]-6,N.F[1]-2)];}
      else{
        for(const [n2,x,y] of [["frbarraca",-12,-2],["frbarraca",8,-3],["frfogo",-1,3],["caixa",-6,-3],["caixa",-5,-4],["barril",-8,4],["sacos",5,3],["carroca",12,3]])bota(n2,N.T[0]+(esp?-x:x),N.T[1]+y);
        bota("caixa",N.B[0]+4,N.B[1]+3);bota("barril",N.F[0]-4,N.F[1]-1);bota("sacos",N.N[0]+3,N.N[1]);bota("lenha",N.D[0]+4,N.D[1]+2);
        mm.pistas=[b.em(N.B[0]+5,N.B[1]-3),b.em(N.E[0]-5,N.E[1]),b.em(N.G[0]-4,N.G[1]-1)];mm.caixas=[b.em(N.T[0]-9,N.T[1]-3),b.em(N.T[0]+10,N.T[1]-2)];}
      mm.pontosX=Object.fromEntries(Object.entries(N).map(([q,v])=>[q,[v[0],v[1]]]));
    });
    return m;
  }
  for(const reg of REGS)for(const k of ["cap","cov"]){DEF[`exp-${reg}-${k}`]=()=>mapa(reg,k);DEF[`exp-${reg}-${k}`].life=1;}
  /* por onde se chega contando saltos e escaladas (para conferir e para pôr gente nos lugares) */
  function alcance(m,s=m.spawn){
    const K=(x,y)=>y*m.w+x,o=new Uint8Array(m.w*m.h),q=[[s[0],s[1]]],liga=new Map(),pos=(a,b)=>{liga.set(a,[...(liga.get(a)||[]),b]);};
    for(const [x,a,b] of [...m.saltos,...m.escaladas]){pos(K(x,a),[x,b]);pos(K(x,b),[x,a]);}o[K(...s)]=1;
    while(q.length){const [x,y]=q.pop(),n=Object.keys(BD.DIRS).map(d=>BD.canGo(m,x,y,d)).filter(Boolean).map(t=>[t.x,t.y]);for(const t of [...n,...(liga.get(K(x,y))||[])]){const k=K(...t);if(o[k])continue;o[k]=1;if(!m.warps.has(k))q.push(t);}}
    return o;
  }
  const API={REGS,NOMES:L,alcance};root.hhWorldExped=API;if(node)module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
