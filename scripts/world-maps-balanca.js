/* Mundo — Equipe Balance: em cada região, uma rota escondida e a fortaleza no fim dela.
   bal-<região>-rota (gerador de rotas, no estilo do lugar) e bal-<região>-base (salas de pedra escura).
   Só se chega pelo marco escondido: balanca-v8.js. Os vigias usam a visão e a ronda de exped-v8.js.
     m.bal    {reg, k:"rota"|"base"}   m.exped {k:"bal"}   m.membros [{k:"vigia"|"oficial"|"mon"|"chefe", x, y, r}]
     m.forjas, m.jaulas, m.papeis [[x,y]]   m.grade [[x,y]]: a porta da sala do Fiel */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  if(node){if(!root.hhWorldExped)require("./world-maps-exped.js");if(!root.hhBalancaRegras)require("./balanca-regras-v8.js");}
  const {Rota}=root.hhWorldRota,{Builder}=root.hhWorldBuilder,G=root.hhWorldGround||require("./world-ground-v8.js"),DEF=root.hhWorldDefs,M=G.MAT,R=root.hhBalancaRegras,X=root.hhWorldExped;
  const PISO={sylphora:["castelo","slab"],nerona:["castelo","slab"],altamuralha:["castelo","slab"],frostrine:["castelo","slab"],aelora:["castelo","slab"],typhon:["fornalha","slab"],lethe:["castelo","slab"],neoastra:["castelo","slab"]};
  function rota(reg){
    const i=R.REGS.indexOf(reg),[estilo,aj]=X.NOMES[reg],esp=i%2===1,W=70,H=106,x=v=>esp?W-1-v:v,id=`bal-${reg}-rota`,d=R.B[reg];
    const nos={S:[x(34),96,8,5],A:[x(21),82,11,7],B:[x(49),73,12,7],C:[x(18),63,10,7],D:[x(44),53,12,7],T:[34,35,22,9]};
    return Rota(id,{name:d.rota,region:reg,estilo,ajuste:{...(aj||{}),parede:0},biome:aj?.biome,w:W,h:H,seed:5200+i*41,spawn:[nos.S[0],nos.S[1]],items:5,matos:22,nos,vias:[["S","A",{w:2.6}],["S","B",{w:2.2}],["A","B",{w:2.2}],["A","C",{w:2.2}],["B","D",{w:2.6}],["C","D",{w:2.2}],["D",[34,31],{w:3}],["C",[20,36],{w:2}]],casas:[[`bal_${reg}`,27,28,[`bal-${reg}-base`,23,54,"up"],6]]},(b,N)=>{
      const m=b.m,K=b.K,bota=(n,a,c)=>{try{return b.bota(n,a,c);}catch(e){return null;}};m.exped={k:"bal",reg};m.bal={reg,k:"rota"};m.saltos=[];m.escaladas=[];m.pistas=[];m.caixas=[];m.forjas=[];m.jaulas=[];m.papeis=[];m.grade=[];
      b.warp(N.S[0]-1,H-4,3,1,"#volta",0,0,"down");b.each(N.S[0]-1,N.S[1],3,H-4-N.S[1],q=>{m.solid[q]=0;b.keep[q]=1;});
      for(const [n,a,c] of [["container0",-16,4],["container2",15,5],["caixa",-12,6],["caixa",13,3],["barril",-9,7],["armas",9,8]])bota(n,N.T[0]+a,N.T[1]+c);bota("caixa",N.D[0]+5,N.D[1]-2);bota("barril",N.B[0]+6,N.B[1]+2);bota("sacos",N.C[0]-4,N.C[1]+2);bota("frbarraca",N.B[0]-3,N.B[1]-4);
      for(const [a,c] of [[26,33],[43,33]])bota("bal_tocha",a,c);m.caixas=[b.em(N.C[0]-5,N.C[1]-3),b.em(N.A[0]-6,N.A[1]+2)];
      const P=(k,n,dx,dy,r=5)=>({k,x:N[n][0]+dx,y:N[n][1]+dy,r});m.membros=[P("vigia","A",3,-1),P("vigia","B",1,0),P("mon","C",1,0,4),P("vigia","D",-2,1),P("vigia","D",5,-1),P("vigia","T",-9,2),P("vigia","T",9,2)];});
  }
  /* planta: salão de entrada, galeria, duas alas com forja, antessala e a sala do Fiel no alto */
  function base(reg){
    const i=R.REGS.indexOf(reg),[bio,chao]=PISO[reg],w=46,h=58,id=`bal-${reg}-base`,b=Builder(id,{name:R.B[reg].base,region:reg,w,h,biome:bio,base:"void",kind:"in",seed:6100+i*13,spawn:[23,54]}),m=b.m,K=b.K;
    b.level(0,0,w,h,1,2);m.fs.fill(2);const sala=(x,y,a,c)=>{b.each(x,y,a,c,k=>{m.lvl[k]=0;});b.fill(x,y,a,c,chao);},vao=(x,y,a,c)=>b.each(x,y,a,c,k=>{m.lvl[k]=0;m.mat[k]=M[chao];b.keep[k]=1;});
    sala(13,43,20,13);sala(2,29,42,12);sala(2,14,14,13);sala(30,14,14,13);sala(18,17,10,10);sala(8,1,30,10);
    vao(21,41,4,5);vao(6,27,3,5);vao(37,27,3,5);vao(21,27,4,5);vao(16,20,2,5);vao(28,20,2,5);vao(22,11,2,9);   // só se chega ao Fiel pela grade: a sala dele não encosta nas alas
    b.fill(21,31,4,26,"carpet",1).fill(22,5,2,26,"carpet",1);
    m.exped={k:"bal",reg};m.bal={reg,k:"base"};m.saltos=[];m.escaladas=[];m.pistas=[];
    const L=(n,q)=>{for(const [x,y] of q)b.obj(n,x,y);},muro=(q)=>{for(const [x,y] of q)b.obj("bal_estandarte",x,y);};
    muro([[16,43],[29,43],[10,29],[35,29],[13,29],[32,29],[4,14],[13,14],[32,14],[41,14],[12,1],[17,1],[28,1],[33,1]]);
    L("bal_pilar",[[15,48],[30,48],[15,53],[30,53],[12,34],[33,34],[12,39],[33,39],[11,6],[34,6],[11,10],[34,10]]);L("bal_tocha",[[19,46],[26,46],[19,33],[26,33],[20,20],[25,20],[19,4],[26,4]]);
    L("armas",[[3,33],[41,33]]);L("caixa",[[14,55],[15,55],[31,55],[3,39],[42,39],[43,38]]);L("barril",[[32,46],[4,39],[13,17],[43,17]]);L("container1",[[3,26]]);L("container0",[[40,26]]);L("h_servidor",[[31,18],[14,18]]);L("h_bookcase",[[19,20]]);
    m.forjas=[[7,20],[36,20],[6,36]];for(const [x,y] of m.forjas)b.each(x,y-1,3,2,k=>m.solid[k]=1);m.jaulas=[[38,35],[3,23],[41,23]];for(const [x,y] of m.jaulas)b.each(x,y,2,1,k=>m.solid[k]=1);
    L("fmesa",[[28,51],[4,31+1],[24,24]]);m.papeis=[[28,51],[4,32],[24,24]];m.grade=[[22,18],[23,18]];for(const [x,y] of m.grade)b.keep[K(x,y)]=1;m.caixas=[[43,31+1],[9,9],[36,9]];
    m.membros=[{k:"vigia",x:18,y:50,r:5},{k:"vigia",x:28,y:46,r:5},{k:"vigia",x:10,y:35,r:6},{k:"vigia",x:36,y:37,r:6},{k:"vigia",x:23,y:36,r:5},{k:"oficial",x:10,y:23,r:5},{k:"oficial",x:36,y:23,r:5},{k:"vigia",x:22,y:24,r:4},{k:"chefe",x:22,y:6,r:6}];
    b.each(23-1,56,2,2,k=>{m.lvl[k]=0;m.mat[k]=M.carpet;b.keep[k]=1;});b.warp(22,57,2,1,`bal-${reg}-rota`,34,30,"down",{same:1});return b.done();
  }
  for(const reg of R.REGS){DEF[`bal-${reg}-rota`]=()=>rota(reg);DEF[`bal-${reg}-base`]=()=>base(reg);for(const k of ["rota","base"])DEF[`bal-${reg}-${k}`].life=1;}
  if(node)module.exports={REGS:R.REGS};
})(typeof window!=="undefined"?window:globalThis);
