/* Prédios e natureza do mundo, montados com as peças de arte-pecas.cjs.
   node scripts/arte-mundo.cjs <pasta> → <nome>.rgba + lista.json (lido por world_builds24.py) */
const A=require("./arte-pecas.cjs"),{M,RGB,P,OBJ,Tela,novo,quinas,volume,hash,ruido,pont,blocos,telhas,lim,mapaLuz}=A,G=24;
const S={};// nome → {t,ax,ay,…}
/* ax, ay: canto de baixo à esquerda da área ocupada, dentro do desenho */
const guarda=(n,t,ax,ay,x={})=>{S[n]={t,ax,ay,...x};return t;};
const CORACAO=["..bb...bb..",".bbbb.bbbb.","bbbbbbbbbbb","bbbbbbbbbbb",".bbbbbbbbb.","..bbbbbbb..","...bbbbb...","....bbb....",".....b....."],SACOLA=["...bbbbb...","..b.....b..","..b.....b..",".bbbbbbbbb.",".bbbbbbbbb.",".bbbaaabbb.",".bbbbbbbbb.",".bbbbbbbbb.",".bbbbbbbbb."],
 BIGORNA=["bbbbbbbbbb..","bbbbbbbbbbb.",".bbbbbbbb...","...bbbb.....","...bbbb.....","..bbbbbb....",".bbbbbbbb..."],LEITE=["...bbb....","...bbb....","..bbbbb...",".bbbbbbb..",".bbbbbbb..",".baaaaab..",".bbbbbbb..",".bbbbbbb.."],SELA=["..bb......",".bbbb..bb.",".bbbbbbbb.",".bbbbbbbb.","..bbaabb..","..bb..bb..","..aa..aa.."],LIVRO=["bbbbb.bbbbb","baaab.baaab","bbbbb.bbbbb","baaab.baaab","bbbbb.bbbbb",".bbbbbbbbb."],MACA=[".....c....","...ccc....",".bbbbbbb..","bbbbbbbbb.","bbbbbbbbb.","bbbbbbbbb.",".bbbbbbb..","..bb.bb..."],VASO=["..bbbb..","...bb...","..bbbb..",".bbbbbb.",".aabbaa.",".bbbbbb.","..bbbb..","..bbbb.."];
const icone=(t,x,y,L,m,s=0,m2=M.ouro)=>L.forEach((l,j)=>[...l].forEach((c,i)=>{if(c!==".")t.px(x-(l.length>>1)+i,y+j,c==="a"?m2:c==="c"?M.folha:m,c==="b"?s:2);}));
const redondo=(t,x,y,r,f)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j);if(d<=r+.2)f(x+i,y+j,d,i,j);}};
const medalhao=(t,x,y,r,ic,m,fundo=M.toldo_creme)=>{redondo(t,x,y,r,(X,Y,d,i,j)=>t.px(X,Y,d>r-2?M.ouro:fundo,d>r-1?4:d>r-2?(i+j<0?0:2):(i+j<-r*.6?0:1)));icone(t,x,y-(ic.length>>1),ic,m,2);t.luzes.push({x,y,r:40,k:.5});};
/* hera subindo pela parede */
const hera=(t,x,y,w,h,sd)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j/h,q=ruido(x+i,y+j,7,sd)*.6+ruido(x+i,y+j,2.5,sd+1)*.4;if(q>.42+(1-k)*.28+Math.abs(i/w-.5)*.35){const l=ruido(x+i,y+j,2,sd+2);t.px(x+i,y+j,M.folha,l>.66?1:l>.45?2:l>.28?3:4);}}};

/* ============ CASA: 1 ou 2 andares, com telhado de água, empena ou ala dupla ============ */
function casa(n,o){
  const {fw=5,door=2,and=2,tipo="agua",par=M.reboco,tel=M.telha,fr=M.madeira,vig=1,base=M.pedra_fria,ven=0,sd=1,arco=0,ped=0,bh=12,alt=54,pe=44,musgo=.8,lite=.72,sac=0,toldo=0,furt=0,cham=1,her=0,placa=0,hip=0,quin=0}=o;
  const W=fw*G,x=16,H=and*pe+bh-4,t=novo(W+44,H+alt+90),b=t.b,dx=x+door*G+12,alaW=tipo==="ala"?Math.round(W*.52):0,al=o.alaD?W-alaW:0;
  const parede=(X,Y,w,h)=>ped?P.pedra(t,X,Y,w,h,par,1):P.reboco(t,X,Y,w,h,par);
  const topo=b-H;
  parede(x,topo,W,H-bh);P.base(t,x,b-bh,W,base,bh);
  if(vig){for(let k=0;k<and;k++)P.viga(t,x,b-bh-3-k*pe,W,4);P.viga(t,x,topo,W,4);const n=Math.round(W/28);for(let i=0;i<=n;i++)P.viga(t,Math.round(x+i*(W-4)/n),topo,4,H-bh);
    if(and>1){const q=(W-4)/n;P.escora(t,x+4,topo+pe-10,x+q-2,topo+10);P.escora(t,x+W-5,topo+pe-10,x+W-q+2,topo+10);}}
  else if(and>1)P.cornija(t,x,b-bh-pe-1,W,quin?fr:base===M.pedra_fria?M.pedra_clara:base);
  // janelas em colunas, sem bater na porta
  const nc=Math.max(2,Math.floor((W-6)/31)),L=Array.from({length:nc},(_,i)=>x+(i+.5)*W/nc);
  const jan=(X,Y,k,cx={})=>P.janela(t,Math.round(X)-16,Y,{luz:hash(k,sd,5)<lite?1:0,ven,fr,arco,flor:hash(k,sd,7)>.45&&!ped?1:0,cor:o.corv||M.toldo_azul,...cx});
  L.forEach((X,i)=>{if(Math.abs(X-dx)>21)jan(X,b-bh-34,i);else if(and===1)0;for(let k=1;k<and;k++)jan(X,b-bh-34-pe*k,i+k*9);});
  if(toldo){for(const X of L)if(Math.abs(X-dx)>21){P.vitrine(t,Math.round(X)-12,b-bh-28,24,18,i0(X));P.toldo(t,Math.round(X)-15,b-bh-44,30,toldo,14);}}
  function i0(X){return X|0;}
  if(her)hera(t,her>0?x+W-26:x,topo+14,26,H-22,sd);
  if(quin)quinas(t,x,topo+4,W,H-bh-4,fr);
  volume(t,x,topo,W,H);
  P.porta(t,dx,b,{w:20,h:38,fr:ped||arco?fr:M.pedra_clara,m:o.pm||M.madeira});P.lanterna(t,dx+(dx>x+W-24?-24:12),b-36);
  if(sac&&and>1)P.sacada(t,Math.round(dx-30),b-bh-pe+6,60);
  // telhado
  if(tipo==="empena"){P.empena(t,x,topo+2,W,Math.round(W*.46),alt*.72|0,tel,ped?M.pedra_clara:par,sd);if(vig){const c=x+W/2;P.viga(t,c-2,topo-Math.round(W*.46)+14,4,Math.round(W*.46)-12);}P.janela(t,Math.round(x+W/2)-16,topo-29,{luz:1,fr,arco});if(cham)P.chamine(t,Math.round(x+W*.78),topo-alt*.55|0,26);}
  else{P.telhado(t,x,topo-alt,W,alt,tel,{sd,musgo,hip});for(let f=0;f<furt;f++)P.furtada(t,Math.round(x+W*(f+.5)/furt)-12,topo-8,tel,par,hash(f,sd)>.3?1:0);
    if(tipo==="ala"){const X=x+al;t.sombra(X+alaW,topo+2,7,H-8,1);parede(X,topo-3,alaW,18);if(vig){P.viga(t,X,topo+6,alaW,4);}P.empena(t,X,topo+4,alaW,Math.round(alaW*.5),alt*.6|0,tel,ped?M.pedra_clara:par,sd+3);P.janela(t,Math.round(X+alaW/2)-16,topo-23,{luz:1,fr,arco});if(quin)0;}
    if(cham)P.chamine(t,Math.round(x+W*(o.cx||.82))-7,topo-alt*.62|0,30);}
  if(placa)P.placa(t,dx+(dx>x+W-34?-38:14),b-bh-pe-2,placa,o.pcor||M.madeira);
  if(o.extra)o.extra(t,{x,b,W,H,topo,dx,alt});
  t.selout();return guarda(n,t,x,b,{predio:[x,W],...(o.novo?{novo:[fw,3],ex:{door}}:{})});
}
const nomes=(ns,b,vs)=>ns.forEach((n,i)=>casa(n,{...b,...vs[i]}));
/* Altamuralha: enxaimel e pedra clara */
nomes(["casa0","casa1","casa2","casa3","casa4"],{},[
 {tel:M.telha,sd:3,furt:2,toldo:0,ven:1,alt:58},
 {fw:4,tipo:"empena",tel:M.ardosia,sd:5,sac:1},
 {door:1,ped:1,par:M.pedra_clara,vig:0,tel:M.ocre,sd:7,arco:1,fr:M.pedra_clara,alt:60,cx:.2,her:1,quin:1},
 {fw:4,door:0,and:3,tipo:"empena",tel:M.telha,sd:9,par:M.reboco_rosa,pe:40},
 {fw:6,door:3,tipo:"ala",tel:M.cobre,sd:12,par:M.reboco,cx:.86}]);
/* Sylphora: tronco, limo e telhado roxo */
nomes(["casaP0","casaP1","casaP2"],{par:M.reboco,base:M.tronco,musgo:.62},[
 {tel:M.purpura,sd:41,furt:1,her:1,cx:.14},{fw:4,tipo:"empena",tel:M.purpura,par:M.reboco_rosa,sd:42,her:-1},{door:1,tipo:"ala",alaD:1,tel:M.cobre,sd:43,musgo:.58,cx:.12}]);
/* Nerona: cal, azul e coral */
nomes(["casaN0","casaN1","casaN2"],{par:M.cal,vig:0,base:M.pedra_clara,fr:M.pedra_clara,arco:1,musgo:2,quin:0,pm:M.marinho},[
 {tel:M.marinho,sd:44,sac:1,her:1,alt:50},{fw:4,tipo:"empena",tel:M.coral,sd:45,ven:0},{door:1,tel:M.coral,sd:46,toldo:M.toldo_azul,alt:50,ven:0,cx:.85}]);
/* Aelora: mármore e telhas claras */
nomes(["casaA0","casaA1","casaA2"],{par:M.marmore,ped:1,vig:0,base:M.marmore,fr:M.marmore,arco:1,musgo:2,quin:1,pm:M.purpura},[
 {tel:M.purpura,sd:47,sac:1,alt:56},{fw:4,tipo:"empena",tel:M.rosa,sd:48},{door:1,tipo:"ala",alaD:1,tel:M.ocre,sd:49,cx:.15}]);
/* Typhon: pedra negra e brasa */
nomes(["casaT0","casaT1","casaT2"],{par:M.obsidiana,ped:1,vig:0,base:M.obsidiana,fr:M.obsidiana,musgo:2,lite:.9,pm:M.ferro},[
 {tel:M.telha,sd:61,furt:2,alt:54},{fw:4,tipo:"empena",tel:M.telha,sd:62,arco:1},{door:1,tel:M.ocre,sd:63,tipo:"ala",alaD:1,cx:.15}]);
/* Lethe: adobe, terraço e cúpula */
function adobe(n,{fw=5,door=2,sd=1,cup=0,cor=M.toldo_azul,and=2,nv=0}){
  const W=fw*G,x=16,b0=12,pe=42,t=novo(W+44,and*pe+110),b=t.b,dx=x+door*G+12,rec=and>1?Math.round(W*.6):0,rx=sd%2?x:x+W-rec,topo=b-b0-pe,par=M.adobe;
  const cubo=(X,Y,w,h)=>{P.reboco(t,X,Y,w,h,par);t.cx(X-2,Y-8,w+4,9,par,(i,j)=>j===0?0:j===8?5:i>w?3:j<3?1:2);t.cx(X+3,Y-6,w-6,5,par,(i,j)=>j===0?5:4);for(let i=8;i<w-4;i+=14){t.cx(X+i,Y+5,5,4,M.madeira,(a,c)=>c===0?0:c===3||a===4?5:2);t.sombra(X+i+1,Y+9,4,6,1);}volume(t,X,Y,w,h);};
  if(rec){cubo(rx,topo-pe+4,rec,pe);if(cup){const cx=rx+rec/2|0,cy=topo-pe-4;for(let j=-20;j<=0;j++)for(let i=-19;i<=19;i++){const d=(i/19.5)**2+(j/20.5)**2;if(d>1)continue;const l=-i*.05-j*.045;t.px(cx+i,cy+j,cor,(l>.95?0:l>.45?1:l>-.05?2:l>-.45?3:4)+(((Math.asin(lim(i/19.5,-1,1))*6+30)|0)%2&&pont(i+40,j+40)>.6?1:0));}t.cx(cx-1,cy-28,2,8,M.ouro,(i)=>i?3:0);redondo(t,cx,cy-29,2,(X,Y,d,i)=>t.px(X,Y,M.ouro,i<0?0:2));t.cx(cx-21,cy,42,3,M.ouro,(i,j)=>j===0?0:j===2?4:1);}
    for(let k=0;k<Math.floor(rec/32);k++)P.janela(t,Math.round(rx+(k+.5)*rec/Math.floor(rec/32))-16,topo-pe+14,{luz:1,arco:1,fr:par});
    const lx=rx===x?x+rec+6:x+4,lw=W-rec-12;for(let i=0;i<lw;i+=1)for(let j=0;j<18;j++){const y=topo-20+j;if(j<2)t.px(lx+i,y,M.madeira,j?4:1);else if(i%(lw-3)<3)t.px(lx+i,y,M.madeira,i%(lw-3)?4:2);else if(j<8&&j<5+Math.sin(i*.4)*2)t.px(lx+i,y,cor,1+(i>>2)%2);}}
  cubo(x,topo,W,pe);P.base(t,x,b-b0,W,M.pedra_clara,b0);
  const nc=Math.max(2,Math.floor(W/32));for(let i=0;i<nc;i++){const X=x+(i+.5)*W/nc;if(Math.abs(X-dx)>21){P.janela(t,Math.round(X)-16,b-b0-32,{luz:hash(i,sd)>.25?1:0,arco:1,fr:par,flor:0});if(hash(i,sd,3)>.4)P.toldo(t,Math.round(X)-13,b-b0-38,26,i%2?M.toldo_verm:cor,10);}}
  P.porta(t,dx,b,{w:20,h:36,fr:par,m:M.marinho});P.lanterna(t,dx+(dx>x+W-24?-24:12),b-34);t.selout();return guarda(n,t,x,b,{predio:[x,W],...(nv?{novo:[fw,3],ex:{door}}:{})});}
adobe("casaL0",{sd:1,cup:1,cor:M.cobre});adobe("casaL1",{fw:4,door:1,sd:2,cor:M.toldo_verm});adobe("casaL2",{door:1,sd:4,cor:M.toldo_azul,cup:0});adobe("casaL5",{fw:4,door:2,sd:6,and:1,nv:1});adobe("casaL6",{fw:5,door:3,sd:7,and:1,cor:M.toldo_verm,nv:1});adobe("casaL7",{fw:3,door:1,sd:9,cor:M.ocre,nv:1});adobe("casaL8",{fw:6,door:2,sd:11,cup:1,cor:M.telha,nv:1});adobe("casaL9",{fw:4,door:1,sd:12,cup:1,cor:M.marinho,nv:1});

/* modelos extras de cada cidade, para o quarteirão não repetir: baixas, estreitas, altas e uma torre de vigia */
function serie(k,b,[t1,t2,t3],p2=b.par){const N=(i,o)=>casa("casa"+k+i,{...b,...o,novo:1,sd:(k.charCodeAt(0)||3)+i*7});
  N(5,{fw:4,door:1,and:1,tel:t1,alt:46,hip:20,cx:.8,sac:0});N(6,{fw:5,door:3,and:1,tel:t2,par:p2,alt:46,furt:2,cham:0,sac:0,toldo:0});N(7,{fw:3,door:1,and:3,pe:40,tipo:"empena",tel:t3,par:p2,cham:0,sac:0,lite:.8});
  N(8,{fw:6,door:2,and:2,tel:t2,par:p2,tipo:"ala",alaD:1,cx:.2,sac:0});N(9,{fw:4,door:2,and:3,pe:38,tel:t1,alt:48,cx:.8,sac:0,furt:1});N(10,{fw:5,door:1,and:2,tel:t3,toldo:M.toldo_verm,alt:52,cx:.85,ven:0,sac:0});}
serie("",{},[M.cobre,M.telha,M.ardosia],M.reboco_rosa);
serie("P",{par:M.reboco,base:M.tronco,musgo:.62},[M.cobre,M.purpura,M.ardosia],M.reboco_rosa);
serie("N",{par:M.cal,vig:0,base:M.pedra_clara,fr:M.pedra_clara,arco:1,musgo:2,pm:M.marinho},[M.coral,M.marinho,M.coral],M.adobe);
serie("A",{par:M.marmore,ped:1,vig:0,base:M.marmore,fr:M.marmore,arco:1,musgo:2,quin:1,pm:M.purpura},[M.rosa,M.purpura,M.ocre]);
serie("T",{par:M.obsidiana,ped:1,vig:0,base:M.obsidiana,fr:M.obsidiana,musgo:2,lite:.9,pm:M.ferro},[M.telha,M.ferro,M.telha]);
function vigia(n,par,tel){const W=3*G,x=18,h=128,t=novo(W+48,h+130),b=t.b,c=x+W/2;P.pedra(t,x,b-h,W,h,par,1);quinas(t,x,b-h+4,W,h-16,par);P.base(t,x,b-12,W,par,12);P.cornija(t,x,b-70,W,par);volume(t,x,b-h,W,h);for(const [i,j] of [[-14,62],[12,104]])P.janela(t,c+i-16,b-j,{luz:1,arco:1,fr:par});P.porta(t,c,b,{w:20,h:38,fr:par});P.lanterna(t,c+14,b-40);
  t.cx(x+4,b-h-40,W-8,38,M.madeira,(i,j)=>j>33?3:5);t.cx(c-8,b-h-24,16,18,M.janela_luz,(i,j)=>Math.hypot(i-7.5,j-9)<5?0:1);t.luzes.push({x:c,y:b-h-16,r:74,k:.9});P.ameias(t,x-4,b-h-4,W+8,par);for(const q of [3,24,43,W-8])P.viga(t,x+q,b-h-42,5,36);P.piramide(t,c,b-h-38,W-2,52,tel,8);t.selout();guarda(n,t,x,b,{predio:[x,W],novo:[3,3],ex:{door:1}});}
vigia("vigia",M.pedra_fria,M.telha);vigia("vigiaP",M.tronco,M.purpura);vigia("vigiaN",M.cal,M.coral);vigia("vigiaA",M.marmore,M.ocre);vigia("vigiaT",M.obsidiana,M.telha);vigia("vigiaL",M.adobe,M.telha);

/* ============ CENTRO POKÉMON: salão de vidro, pavilhão central, medalhão e lanterna no alto ============ */
function centro(n,{par=M.cal,ped=0,base=M.pedra_fria,fr=M.pedra_clara,tel=M.coral,sd=1,vig=0}={}){
  const W=7*G-4,x=18,t=novo(W+48,220),b=t.b,c=x-2+3*G+12,H=68,bh=12,topo=b-H,PW=70;
  (ped?P.pedra:P.reboco)(t,x,topo,W,H-bh,par);P.base(t,x,b-bh,W,base,bh);if(vig)for(const i of [0,W-4])P.viga(t,x+i,topo,4,H-bh);else quinas(t,x,topo+4,W,H-bh-4,fr);
  // alas: vitral alto aceso e jardineira
  for(const X of [x+6,c+PW/2+4]){P.vitrine(t,X+2,b-bh-34,38,28,sd+X);t.cx(X+2,b-bh-14,38,8,M.janela_luz,2);icone(t,X+21,b-bh-29,["..b..",".bbb.","bbbbb",".bbb.","..b.."],M.telha,1);P.toldo(t,X-2,b-bh-48,46,M.toldo_verm,14);const J=OBJ.canteiro(1.7,sd+X);t.cola(J,X-3,b-J.b+3);}
  volume(t,x,topo,W,H);P.telhado(t,x,topo-46,W,46,tel,{sd,musgo:2,hip:14});
  for(const X of [x+20,x+W-44])P.furtada(t,X,topo-7,tel,par,1);
  // pavilhão
  const ph=88,py=b-ph;t.sombra(c+PW/2,topo+2,7,H-4,1);(ped?P.pedra:P.reboco)(t,c-PW/2,py,PW,ph,par);P.base(t,c-PW/2,b-bh,PW,base,bh);quinas(t,c-PW/2,py+4,PW,ph-bh-4,fr);
  // lanterna de vidro no alto
  const ly=py-46;t.cx(c-16,ly-20,32,34,fr,(i,j)=>i<2?0:i>28?4:2);for(let k=0;k<3;k++)t.cx(c-13+k*9,ly-15,8,22,M.janela_luz,(i,j)=>i===0||i===7?3:j<3?2:j<14?0:1);t.luzes.push({x:c,y:ly-4,r:62,k:.8});P.cornija(t,c-16,ly-22,32,fr);P.piramide(t,c,ly-22,30,34,tel,sd+2);
  P.empena(t,c-PW/2,py+2,PW,34,26,tel,ped?par:par,sd+4);medalhao(t,c,py-6,13,CORACAO,M.telha);
  P.cornija(t,c-PW/2,py+18,PW,fr);
  // portas de vidro
  t.cx(c-22,b-54,44,54,fr,(i,j)=>i===0||j===0?0:i>40?4:1);t.cx(c-18,b-50,36,50,M.madeira,5);for(const q of [-17,1])t.cx(c+q,b-36,16,34,M.janela_luz,(i,j)=>i===0||i===15||j===0?3:(i+j)%13<2?0:j<20?1:2);t.cx(c-17,b-49,34,11,M.janela_luz,(i,j)=>i%9===8?4:j<2?2:1);t.cx(c-17,b-38,34,2,M.telha,(i,j)=>j?4:1);for(const q of [-4,2])t.cx(c+q,b-22,2,7,M.ouro,(i)=>i?3:0);t.luzes.push({x:c,y:b-24,r:80,k:.85});
  for(const q of [-33,22])P.lanterna(t,c+q,b-46);t.cx(c-24,b-3,48,4,fr,(i,j)=>j===0?0:j===3?4:1);
  t.selout();return guarda(n,t,x-2,b,{predio:[x,W]});}
/* ============ LOJA: duas vitrines, toldo comprido, letreiro com a sacola e depósito em cima ============ */
function loja(n,{par=M.cal,ped=0,base=M.pedra_fria,fr=M.pedra_clara,tel=M.marinho,sd=1,vig=0}={}){
  const W=5*G-4,x=16,t=novo(W+48,220),b=t.b,dx=x-2+3*G+12,bh=12,H=98,topo=b-H;
  (ped?P.pedra:P.reboco)(t,x,topo,W,H-bh,par);P.base(t,x,b-bh,W,base,bh);if(vig){for(let i=0;i<=4;i++)P.viga(t,Math.round(x+i*(W-4)/4),topo,4,42);P.viga(t,x,topo+40,W,4);}else quinas(t,x,topo+4,W,H-bh-4,fr);
  P.vitrine(t,x+7,b-bh-34,56,30,sd);P.vitrine(t,x+98,b-bh-34,14,30,sd+3);
  P.toldo(t,x-1,b-bh-54,W+2,M.toldo_azul,20);for(const i of [0,2])P.janela(t,x+4+i*40,topo+6,{luz:i?1:1,fr,arco:ped});volume(t,x,topo,W,H);
  // letreiro
  const lx=x+W/2|0,ly=topo+8;t.sombra(lx-16,ly+3,38,28,1);t.cx(lx-19,ly-2,38,28,M.madeira,(i,j)=>i===0||j===0?0:i===37||j===27?5:i<3||i>34||j<3||j>24?2:0);t.cx(lx-16,ly+1,32,22,M.marinho,(i,j)=>i===0||j===0?5:3);icone(t,lx,ly+7-1,SACOLA,M.toldo_creme,0);t.luzes.push({x:lx,y:ly+12,r:46,k:.5});
  P.telhado(t,x,topo-50,W,50,tel,{sd,musgo:2});P.furtada(t,x+18,topo-7,tel,par,1);P.chamine(t,x+W-30,topo-30,28);
  P.porta(t,dx,b,{w:20,h:38,fr:M.pedra_clara,m:M.marinho});P.lanterna(t,dx+13,b-42);
  // mercadoria na calçada
  const c1=OBJ.barril(),c2=OBJ.caixa(2);t.cola(c1,x-4,b-c1.b+2);t.cola(c2,x+14,b-c2.b+3);
  t.selout();return guarda(n,t,x-2,b,{predio:[x,W]});}
for(const [k,o] of Object.entries({"":{vig:0,par:M.reboco},P:{par:M.reboco_rosa,base:M.tronco,fr:M.madeira,vig:1},N:{par:M.cal,base:M.pedra_clara},A:{par:M.marmore,ped:1,base:M.marmore,fr:M.marmore},T:{par:M.obsidiana,ped:1,base:M.obsidiana,fr:M.obsidiana},L:{par:M.adobe,base:M.pedra_clara,fr:M.adobe}})){centro("centro"+k,{...o,sd:51+k.length*3});loja("loja"+k,{...o,sd:54+k.length});}

/* ============ NEO ASTRA: vidro, aço e neon ============ */
function torreVidro(t,x,b,w,h,m,sd,neon,{topo=1}={}){const y=b-h;
  t.cx(x,y,w,h,m,(i,j)=>{const cx=i%9,cy=j%11,q=hash((i/9|0)+sd*7,(j/11|0),sd),u=i/w;if(cx===8||cy===10)return 5;const refl=((i*1.2+j*.9+sd*17)%86);let s=q>.8?2:3;if(refl<16)s=1;else if(refl<22)s=2;if(cy===0)s-=1;return s+(u>.82?1:u<.08?-1:0);});
  for(let r=1;r<h/11-1;r++)for(let c=0;c<(w-6)/9;c++)if(hash(c+sd*3,r,sd+9)>.76)t.cx(x+c*9+1,y+r*11+2,7,7,M.janela_luz,(i,j)=>j<2?1:j<5?2:3);
  t.cx(x-2,y-6,w+4,7,M.aco,(i,j)=>j===0?0:j===6?4:i>w?3:1);if(topo){t.cx(x+3,y-5,w-6,4,M.aco,(i,j)=>j===0?5:3);}
  t.cx(x+w-4,y+4,2,h-8,neon,(i)=>i?2:1);t.cx(x-1,y+1,w+2,2,neon,(i,j)=>j?2:1);t.luzes.push({x:x+w-3,y:y+h*.4,r:44,k:.35});t.sombra(x,y+3,w,5,1);}
function predio(n,{fw,door=2,h,m,sd,neon,h2=0,jardim=0}){const W=fw*G-4,x=14,t=novo(W+40,h+(h2||0)+60),b=t.b,dx=x-2+door*G+12;
  if(h2){const w2=Math.round(W*.62),X=x+(sd%2?W-w2-4:4);torreVidro(t,X,b-h+4,w2,h2,m,sd+4,neon);t.cx(X+w2/2|0,b-h-h2-22,2,20,M.aco,(i)=>i?4:1);t.cx((X+w2/2|0)-1,b-h-h2-25,4,4,neon,1);t.luzes.push({x:X+w2/2,y:b-h-h2-23,r:26,k:.6});}
  torreVidro(t,x,b,W,h,m,sd,neon);if(!h2){t.cx(x+10,b-h-16,22,12,M.aco,(i,j)=>j===0?0:i>18||j===11?4:j%4===2?3:1);t.cx(x+W-24,b-h-24,2,20,M.aco,(i)=>i?4:1);}
  if(jardim){for(let i=0;i<W-8;i++)for(let j=0;j<9;j++){const q=ruido(i,j,4,sd);if(j>ruido(i,1,6,sd)*6)t.px(x+4+i,b-h-12+j,M.folha,q>.6?1:q>.4?2:3);}}
  // térreo envidraçado
  t.cx(x-1,b-30,W+2,30,M.aco,(i,j)=>j===0?0:j<3?1:j===3?4:j>26?5:2);t.cx(x+4,b-25,W-8,20,M.janela_luz,(i,j)=>i%18>15?5:j<3?3:(i+j)%17<3?0:1);t.cx(x-1,b-31,W+2,2,neon,(i,j)=>j?2:1);t.cx(dx-12,b-28,24,28,M.aco,(i,j)=>i<2||i>21||j<2?0:4);for(const q of [-9,1])t.cx(dx+q,b-24,8,24,M.vidro_azul,(i,j)=>(i+j)%9<2?0:1);t.luzes.push({x:x+W/2,y:b-14,r:78,k:.6});volume(t,x,b-h,W,h);
  t.selout();return guarda(n,t,x-2,b,{predio:[x,W],alto:1});}
predio("predio0",{fw:4,h:150,h2:44,m:M.vidro_azul,sd:81,neon:M.neon_ciano});predio("predio1",{fw:5,h:120,h2:56,m:M.vidro_esc,sd:82,neon:M.neon_rosa,jardim:1});predio("predio2",{fw:4,h:214,m:M.aco,sd:84,neon:M.neon_ciano});predio("predio3",{fw:5,h:98,m:M.vidro_azul,sd:85,neon:M.neon_rosa,jardim:1});predio("predio4",{fw:4,h:128,h2:62,m:M.vidro_esc,sd:86,neon:M.neon_ciano});
function modulo(n,{fw,door,ic,cor,neon,sd}){const W=fw*G-4,x=16,t=novo(W+44,150),b=t.b,dx=x-2+door*G+12,h=62;
  t.cx(x,b-h,W,h,M.aco,(i,j)=>{const q=i%26===25||j%20===19;return q?3:ruido(i,j,9,sd)>.7?1:0;});t.cx(x+5,b-44,W-10,34,M.janela_luz,(i,j)=>i%22>19?5:j<3?3:(i*1.1+j)%23<5?0:j<22?1:2);t.cx(x-3,b-h-5,W+6,8,M.aco,(i,j)=>j===0?0:j===7?5:1);t.cx(x-3,b-h+3,W+6,2,neon,(i,j)=>j?2:1);t.cx(x,b-7,W,7,M.aco,(i,j)=>j>4?5:3);volume(t,x,b-h,W,h);
  // cobertura curva e letreiro
  for(let i=0;i<W;i++){const u=i/W*2-1,H=Math.round(24*Math.sqrt(1-u*u*.92));for(let j=0;j<H;j++)t.px(x+i,b-h-5-j,M.vidro_azul,j===H-1?0:i%12===0?5:(i*.8+j*1.6)%40<9?1:u<-.2?2:u<.5?3:4);}
  const cx=x+W/2|0;t.cx(cx-1,b-h-44,3,20,M.aco,(i)=>i===0?1:4);t.cx(cx-19,b-h-62,38,28,M.ferro,(i,j)=>i===0||j===0?2:i===37||j===27?6:5);icone(t,cx,b-h-53,ic,cor,1);t.luzes.push({x:cx,y:b-h-48,r:60,k:.8});
  t.cx(dx-16,b-46,32,46,M.aco,(i,j)=>i<3||j<3?0:i>28?4:1);for(const q of [-12,1])t.cx(dx+q,b-41,11,41,M.vidro_azul,(i,j)=>(i+j)%14<3?0:1);t.cx(dx-16,b-48,32,2,neon,1);t.luzes.push({x:dx,y:b-20,r:80,k:.7});t.selout();return guarda(n,t,x-2,b,{predio:[x,W]});}
modulo("centroE",{fw:7,door:3,ic:CORACAO,cor:M.neon_rosa,neon:M.neon_rosa,sd:7});modulo("lojaE",{fw:5,door:2,ic:SACOLA,cor:M.neon_ciano,neon:M.neon_ciano,sd:5});

/* ============ CASTELOS: torres redondas, muralha e portão ============ */
function torreR(t,x,y,w,h,m,{tel=0,alt=40,win=[],sd=1,cint=1,luz=1,am=0}={}){const r=w/2,f=blocos(13,8,1,sd);
  for(let i=-Math.floor(r);i<r;i++){const u=(i+.5)/r,a=Math.asin(u)*r,c=Math.sqrt(1-u*u)*r*.22;for(let j=0;j<h+c;j++)t.px(x+i,y-h+j,m,f(a+90,j+200)+(u<-.86?1:u<-.3?-1:u<.2?0:u<.62?1:2)+(j>h+c-6?2:0)+(ruido(x+i,y-h+j,16,sd)>.68?1:0));}
  if(cint)for(const k of [0,.5]){const Y=y-h+k*h+2;for(let i=-Math.floor(r)-2;i<r+2;i++){const u=(i+.5)/(r+2),c=Math.sqrt(1-u*u)*r*.18;for(let j=0;j<6;j++)t.px(x+i,Y+c+j,m,(j===0?0:j===5?5:j===4?3:1)+(u>.5?1:0));}}
  for(const [i,j,l] of win)P.janela(t,Math.round(x+i)-16,Math.round(y-h+j),{luz:l??luz,arco:1,alta:4,fr:m});
  if(am){for(let i=-Math.floor(r)-3;i<r+3;i++){const u=(i+.5)/(r+3);for(let j=0;j<8;j++)t.px(x+i,y-h-7+j,m,(j===0?0:j===7?5:2)+(u>.4?1:0));if((i+60)%9<5)for(let j=0;j<7;j++)t.px(x+i,y-h-14+j,m,(j===0?0:1)+(u>.4?2:0));}}
  if(tel)P.piramide(t,x,y-h,w,alt,tel,sd);}
const flamula=(t,x,y,m)=>{t.cx(x,y,2,16,M.ferro,(i)=>i?5:2);for(let i=0;i<16;i++)for(let j=0;j<9;j++)if(Math.abs(j-4)<5-i*.28)t.px(x+2+i,y+1+j+Math.round(Math.sin(i*.5)),m,i%6<2?1:i%6<4?2:3);};
const estandarte=(t,x,y,h,m,ic)=>{t.cx(x-2,y-2,20,2,M.ouro,(i,j)=>j?3:0);t.cx(x,y,16,h,m,(i,j)=>i===0?1:i===15?4:(i+(j>>4))%7===3?3:2);for(let j=0;j<8;j++)for(let i=0;i<16;i++)if(Math.abs(i-7.5)<8-j)t.px(x+i,y+h+j,m,3);redondo(t,x+8,y+h*.4|0,4,(X,Y,d,i,j)=>t.px(X,Y,M.ouro,d>3.4?3:i+j<0?0:2));t.sombra(x+16,y+2,4,h,1);};
function palacio(n,{fw,door,par,tel,ban,sd,orn=M.ouro}){
  const W=fw*G-8,x=22,t=novo(W+56,420),b=t.b,c=x-4+(door+1)*G,H=112;
  // torres do fundo
  torreR(t,c-46,b-60,44,150,par,{tel,alt:74,sd,win:[[0,26],[0,74]]});torreR(t,c+46,b-60,44,150,par,{tel,alt:74,sd:sd+1,win:[[0,26],[0,74]]});torreR(t,c,b-60,58,196,par,{tel,alt:92,sd:sd+2,win:[[-11,30],[11,30],[0,84]]});flamula(t,c-46,b-298,ban);flamula(t,c+46,b-298,ban);flamula(t,c,b-362,ban);
  // corpo
  P.pedra(t,x+10,b-H,W-20,H,par,1);P.telhado(t,x+22,b-H-34,W-44,34,tel,{sd:sd+3,musgo:2,hip:20});P.ameias(t,x+10,b-H,W-20,par);P.base(t,x+10,b-14,W-20,par,14);
  const PW=88;for(let k=0;k<2;k++){const X0=k?c+PW/2+6:x+40,X1=k?x+W-40:c-PW/2-6,n=Math.max(1,Math.floor((X1-X0)/34));for(let i=0;i<n;i++){const X=X0+(i+.5)*(X1-X0)/n;P.janela(t,Math.round(X)-16,b-H+26,{luz:1,arco:1,alta:8,fr:par});P.janela(t,Math.round(X)-16,b-46,{luz:1,arco:1,alta:4,fr:par});}}
  P.cornija(t,x+10,b-58,W-20,par);volume(t,x+10,b-H,W-20,H);
  // portal
  t.sombra(c+PW/2,b-H+6,9,H-8,1);P.pedra(t,c-PW/2,b-H-14,PW,H+14,par,0);P.empena(t,c-PW/2,b-H-10,PW,46,28,tel,M.pedra_clara,sd+5);quinas(t,c-PW/2,b-H-6,PW,H-6,par);P.cornija(t,c-PW/2,b-H-12,PW,par);
  redondo(t,c,b-H-30,12,(X,Y,d,i,j)=>{const r=Math.abs(((Math.atan2(j,i)*4/Math.PI)+16)%1-.5)>.38;t.px(X,Y,d>9.5?orn:r&&d>3?par:M.janela_luz,d>9.5?(i+j<0?0:3):r&&d>3?4:d<4?0:2);});t.luzes.push({x:c,y:b-H-30,r:54,k:.6});
  for(const q of [-24,0,24])P.janela(t,c+q-16,b-H+14,{luz:1,arco:1,alta:4,fr:par});P.sacada(t,c-38,b-60,76);
  P.porta(t,c,b,{w:42,h:50,dupla:1,fr:par});for(const q of [-40,28])P.lanterna(t,c+q,b-44);for(const q of [-PW/2-22,PW/2+6])estandarte(t,c+q,b-H+16,44,ban);
  for(const X of [x+20,x+W-20]){t.sombra(X+20,b-90,8,88,1);torreR(t,X,b-4,40,132,par,{tel,alt:66,sd:sd+X,win:[[0,22],[0,76]]});flamula(t,X,b-216,ban);}
  t.selout();return guarda(n,t,x-4,b,{predio:[x,W]});}
palacio("palacioH",{fw:11,door:4,par:M.pedra_clara,tel:M.telha,ban:M.toldo_verm,sd:21});palacio("palacioP",{fw:12,door:5,par:M.purpura,tel:M.purpura,ban:M.toldo_verm,sd:31});palacio("palacioA",{fw:14,door:6,par:M.marmore,tel:M.ocre,ban:M.rosa,sd:41});
/* portões: duas torres e o arco; o vão (casas 2 a 4) fica livre */
function portao(n,par,tel,ban,sd){const t=novo(196,190),x=14,b=t.b;P.pedra(t,x+38,b-96,92,38,par,1);P.ameias(t,x+38,b-96,92,par);for(let i=0;i<72;i++)for(let j=0;j<24;j++){const u=(i-35.5)/36;if(j>24*(1-Math.sqrt(Math.max(0,1-u*u)))-1)t.px(x+48+i,b-58+j,0,0);}P.cornija(t,x+40,b-78,88,par);
  for(let i=0;i<92;i++)for(let j=0;j<5;j++){const u=(i-45.5)/46,y=b-58+Math.round(22*(1-Math.sqrt(Math.max(0,1-u*u))));t.px(x+38+i,y-5+j,par,j===0?0:j===4?5:i%9===0?4:1);}
  estandarte(t,x+76,b-92,18,ban);for(const X of [x+22,x+146]){torreR(t,X,b-4,44,112,par,{tel,alt:52,sd:sd+X,win:[[0,30]]});}P.lanterna(t,x+44,b-44);P.lanterna(t,x+116,b-44);t.selout();return guarda(n,t,x,b);}
portao("portao",M.pedra_clara,M.telha,M.toldo_verm,3);portao("portaoP",M.tronco,M.purpura,M.purpura,5);portao("portaoA",M.marmore,M.ocre,M.rosa,7);portao("portaoL",M.adobe,M.telha,M.toldo_azul,9);portao("portaoT",M.obsidiana,M.telha,M.toldo_verm,11);portao("fportao",M.ruina,M.ardosia,M.toldo_azul,13);
/* muros de uma casa: emendam na horizontal */
function muro(n,m,h=46,neve=0){const t=novo(G,h+24),b=t.b,f=blocos(12,8,2,4);t.cx(0,b-h,G,h,m,(i,j)=>f(i,j)+(j>h-5?2:0));t.cx(0,b-h,G,6,m,(i,j)=>j===0?0:j===5?5:1);for(const X of [1,13])t.cx(X,b-h-9,9,10,m,(i,j)=>j===0?0:i===0?1:i===8?4:2);if(neve)for(const X of [1,13])t.cx(X,b-h-11,9,4,M.neve,(i,j)=>j<2?0:2);t.cx(0,b-1,G,2,m,6);return guarda(n,t,0,b);}
muro("muro",M.pedra_clara);muro("murT",M.obsidiana);muro("fmuro",M.ruina,46,1);muro("murL",M.adobe,34);muro("murA",M.marmore,38);

/* ============ Prédios especiais ============ */
casa("estalagem",{fw:7,door:3,and:2,tipo:"ala",tel:M.telha,par:M.reboco_rosa,sd:15,alt:62,cx:.9,sac:0,placa:A.CANECA,extra:(t,o)=>{for(const q of [-40,24]){const m=OBJ.banco();}}});
casa("vila",{fw:8,door:4,tipo:"ala",tel:M.ardosia,par:M.pedra_clara,ped:1,vig:0,fr:M.pedra_clara,arco:1,quin:1,sd:18,alt:62,sac:1,her:1,cx:.6});
casa("ark_fazA",{door:2,tel:M.cobre,par:M.cal,sd:81,furt:1,fr:M.madeira,cx:.15,extra:varanda});casa("ark_fazB",{door:2,tel:M.telha,par:M.reboco,sd:83,tipo:"ala",cx:.85});casa("ark_fazC",{fw:4,door:1,and:2,tipo:"empena",tel:M.ocre,par:M.reboco_rosa,sd:85});
function varanda(t,{x,b,W}){const y=b-44;t.sombra(x,y+13,W,9,1);for(let j=0;j<14;j++)for(let i=-2-j/4|0;i<W+2+j/4;i++)t.px(x+i,y+j,M.madeira,j===0?0:j===13?5:(i+200)%8===7?4:j<4?1:2);for(let k=0;k<5;k++){const X=Math.round(x+k*(W-4)/4);P.viga(t,X,y+13,4,31);}}
casa("ark_escola",{fw:6,door:3,tel:M.marinho,par:M.reboco,sd:87,cx:.12,placa:LIVRO,extra:(t,{x,W,topo,alt})=>{const c=x+W/2|0,y=topo-alt+8;t.cx(c-13,y-34,26,34,M.reboco,(i,j)=>i<2?0:i>22?3:1);t.cx(c-8,y-27,16,18,M.madeira,(i,j)=>j<2?1:5);t.cx(c-4,y-22,8,10,M.ouro,(i,j)=>Math.abs(i-3.5)>1.5+j*.3?5:i<4?1:3);P.piramide(t,c,y-34,26,28,M.marinho,4);}});
casa("ark_prefeitura",{fw:8,door:4,ped:1,vig:0,par:M.pedra_clara,fr:M.pedra_clara,arco:1,quin:1,tel:M.telha,sd:89,alt:52,sac:1,cx:.95,cham:0,extra:(t,{x,W,topo,alt,b})=>{const c=x-2+5*G,y=topo-alt+14;P.pedra(t,c-20,y-46,40,52,M.pedra_clara,1);quinas(t,c-20,y-44,40,44);redondo(t,c,y-24,12,(X,Y,d,i,j)=>t.px(X,Y,d>10?M.ouro:M.janela_luz,d>10?(i+j<0?0:3):d>8?2:0));t.linha(c,y-24,c,y-32,M.madeira,5);t.linha(c,y-24,c+5,y-21,M.madeira,5);P.piramide(t,c,y-46,40,46,M.telha,3);t.luzes.push({x:c,y:y-24,r:54,k:.6});P.porta(t,c,b,{w:42,h:46,dupla:1});}});
for(const [n,ic,cor,tel,par,sd] of [["ark_quitanda",MACA,M.toldo_creme,M.telha,M.reboco,91],["ark_armazem",SACOLA,M.toldo_verm,M.ardosia,M.reboco_rosa,92],["ark_selaria",SELA,M.ocre,M.ocre,M.reboco,93],["ark_antiq",VASO,M.toldo_azul,M.purpura,M.reboco,94],["ark_leiteria",LEITE,M.toldo_creme,M.marinho,M.cal,95]])casa(n,{door:3,and:2,tel,par,sd,cx:.12,extra:(t,{x,b,W,dx})=>{P.vitrine(t,x+8,b-40,52,26,sd);P.toldo(t,x+3,b-62,62,n==="ark_quitanda"?M.toldo_verm:cor,18);P.placa(t,dx+4,b-62,ic);if(n==="ark_quitanda"){const k=OBJ.caixa(1);t.cola(k,x+8,b-k.b+2);}}});
casa("forja",{door:3,and:1,pe:54,ped:1,vig:0,par:M.pedra_fria,fr:M.pedra_fria,tel:M.ardosia,sd:97,alt:52,cx:.35,placa:BIGORNA,extra:(t,{x,b})=>{t.cx(x+8,b-44,46,44,M.pedra_fria,(i,j)=>i<4||j<4||i>41?1:6);t.cx(x+12,b-16,38,12,M.brasa,(i,j)=>{const q=ruido(i,j,4,2);return q>.6?0:q>.45?1:q>.3?2:4;});for(let i=0;i<38;i++){const h=10+ruido(i,3,5,6)*18;for(let j=0;j<h;j++)t.px(x+12+i,b-16-j,M.brasa,j<h*.35?0:j<h*.6?1:j<h*.8?2:3);}t.luzes.push({x:x+31,y:b-20,r:90,k:1});}});
casa("creche",{fw:6,door:3,and:1,pe:52,tel:M.rosa,par:M.cal,sd:98,alt:56,furt:3,cham:0,vig:0,arco:1,corv:M.toldo_azul});
{const o=S;}
/* celeiros: madeira pintada, portão grande e palheiro */
function celeiro(n,{fw,door,dw=1,cor,luz=0,alt=60}){const W=fw*G-4,x=16,t=novo(W+44,alt+150),b=t.b,H=64,topo=b-H,dx=x-2+door*G+12*dw;t.cx(x,topo,W,H,cor,(i,j)=>i%8===7?5:(hash(i>>3,j/20|0,3)>.6?3:2)-(i%8===0?1:0)+(j>H-5?1:0));P.base(t,x,b-8,W,M.pedra_fria,8);const g=Math.round(W*.5);
  P.empena(t,x,topo+2,W,g,40,M.ardosia,cor,5);for(let j=0;j<g-6;j++)for(let i=0;i<W;i++){const u=Math.abs(i-W/2);if(j<g*(u/(W/2))+9)continue;t.px(x+i,topo+2-g+j,cor,i%8===7?5:2);}
  for(const [w,X] of [[4,x],[4,x+W-4]])t.cx(X,topo,w,H,M.toldo_creme,(i)=>i===3?4:1);t.cx(x,topo+1,W,4,M.toldo_creme,(i,j)=>j===3?4:1);
  const lx=x+W/2|0;t.cx(lx-14,topo-32,28,26,M.toldo_creme,1);t.cx(lx-11,topo-29,22,23,M.madeira,5);for(let i=0;i<22;i++)for(let j=0;j<12;j++)if(j>2+Math.sin(i*.6)*2)t.px(lx-11+i,topo-18+j,M.ouro,hash(i,j,5)>.5?2:3);
  const pw=dw>1?46:34;t.cx(dx-pw/2-3,b-51,pw+6,51,M.toldo_creme,(i,j)=>i===0||j===0?0:2);t.cx(dx-pw/2,b-48,pw,48,cor,(i,j)=>i%7===6?5:3);for(let k=0;k<2;k++){const X=dx-pw/2+k*pw/2;t.linha(X,b-47,X+pw/2-1,b-3,M.toldo_creme,1,2);t.linha(X+pw/2-1,b-47,X,b-3,M.toldo_creme,2,2);t.cx(X,b-48,pw/2,2,M.toldo_creme,1);t.cx(X,b-3,pw/2,3,M.toldo_creme,3);}
  for(const X of [x+14,x+W-46])if(Math.abs(X+16-dx)>pw/2+14)P.janela(t,X,b-46,{luz,fr:M.toldo_creme});volume(t,x,topo,W,H);t.selout();return guarda(n,t,x-2,b,{predio:[x,W]});}
celeiro("celeiro0",{fw:5,door:2,cor:M.toldo_verm});celeiro("celeiro1",{fw:5,door:2,cor:M.toldo_verm,luz:1});celeiro("ark_celeirao",{fw:7,door:2,cor:M.toldo_verm,luz:1,alt:70});

/* ============ NATUREZA ============ */
/* copa em camadas: cada tufo tem luz em cima e sombra embaixo */
function copa(t,cx,cy,rx,ry,m,sd,n=20,rt=[9,15]){const L=[];for(let i=0;i<n;i++){const a=hash(i,1,sd)*6.283,r=Math.sqrt(hash(i,2,sd));L.push([cx+Math.cos(a)*r*rx,cy+Math.sin(a)*r*ry,rt[0]+hash(i,3,sd)*(rt[1]-rt[0])]);}L.push([cx,cy-ry*.5,rt[1]],[cx-rx*.5,cy,rt[1]],[cx+rx*.5,cy,rt[1]]);L.sort((p,q)=>p[1]-q[1]);
  for(const [x,y,r] of L)for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r);i<=r;i++){const X=Math.round(x+i),Y=Math.round(y+j),k=ruido(X,Y,3,sd),d=Math.hypot(i,j*1.08)/r+(k-.5)*.5;if(d>1)continue;const l=(-i*.5-j*.85)/r+(ruido(X,Y,2.2,sd+5)-.5)*1.25-((Y-cy)/ry)*.42-((X-cx)/rx)*.22;t.px(X,Y,m,l>.95?0:l>.45?1:l>-.05?2:l>-.55?3:l>-1?4:5);}}
const raiz=(t,c,b,w,h,m=M.madeira)=>{for(let j=0;j<h;j++){const a=w/2+(j>h-5?(j-h+5)*.9:0);for(let i=-Math.round(a);i<a;i++)t.px(c+i,b-h+j,m,(i<-a*.4?1:i>a*.35?5:3)+(hash(i,j>>2,3)>.75?1:0));}};
function arvore(n,m,sd,{w=84,h=96,tr=14,nt=26}={}){const t=novo(w,h),c=w/2,b=t.b;raiz(t,c,b,10,tr+14);copa(t,c,b-tr-(h-tr)*.42,w*.31,(h-tr)*.27,m,sd,nt,[11,17]);t.selout();return guarda(n,t,c-24+0,b,{chao:[c,18,6]});}
arvore("tree0",M.folha,3,{w:80,h:92});arvore("tree1",M.folha,8,{w:86,h:100});arvore("tree2",M.outono,12,{w:80,h:94});arvore("tree3",M.cerejeira,5,{w:84,h:94});arvore("tree4",M.folha,21,{w:78,h:88});
/* pinheiro: saias de galho, uma sobre a outra */
function pinheiro(n,m,sd,h,w,neve=0){const t=novo(w+10,h+8),c=(w+10)/2,b=t.b;raiz(t,c,b,7,12);const N=Math.round(h/13);for(let k=0;k<N;k++){const y0=b-10-(k+1.75)*(h-12)/(N+.75),hh=(h-12)/(N+.75)*1.75,W=(w/2)*(1-k/(N+.35));for(let j=0;j<hh;j++){const f=j/hh,a=W*(.18+.82*f);for(let i=-Math.ceil(a)-2;i<=a+2;i++){const gal=Math.abs(((i+60+k*3)%7)-3);if(Math.abs(i)>a+(gal<2?1.5:-1)||(f>.8&&j>hh-gal*1.3))continue;const q=ruido(c+i,y0+j,2.4,sd+k),l=(-i/W)*.55+.25-f*1.05+(q-.5)*1.1;let s=l>.42?0:l>.08?1:l>-.3?2:l>-.7?3:4;if(neve&&(l>-.12||f<.35&&q>.35)&&q>.28)t.px(c+i,y0+j,M.neve,l>.3?0:l>0?1:i>0?3:2);else t.px(c+i,y0+j,m,s);}}}
  t.selout();return guarda(n,t,c-12,b,{chao:[c,14,5]});}
pinheiro("pine0",M.pinho,3,84,40);pinheiro("pine1",M.pinho,5,70,36);pinheiro("pine2",M.pinho,7,96,44);pinheiro("dpine0",M.pinho_esc,9,88,40);pinheiro("dpine1",M.pinho_esc,11,74,36);pinheiro("spine0",M.pinho_esc,13,84,42,1);pinheiro("spine1",M.pinho_esc,15,70,36,1);pinheiro("spine2",M.pinho_esc,17,98,46,1);
function moita(n,m,sd,flor=0,neve=0){const t=novo(34,30),b=t.b;copa(t,17,b-9,9,3.4,neve?M.neve:m,sd,7,[5,8]);if(flor)for(let i=0;i<34;i++)for(let j=0;j<26;j++)if(t.m[j*34+i]&&hash(i>>1,j>>1,sd)>.86)t.px(i,j,flor,1+(j&1));t.selout();return guarda(n,t,5,b,{chao:[17,13,4]});}
moita("bush0",M.folha,2);moita("bush1",M.folha,6,M.flor);moita("bush2",M.folha,9,M.toldo_creme);moita("sbush",M.folha_fria,4,0,1);
/* pedra em facetas */
function pedraN(n,m,sd,fw,w,h,{neve=0}={}){const t=novo(w+8,h+10),b=t.b,c=(w+8)/2,N=Math.round(w*h/85)+3,pt=[];for(let i=0;i<N;i++)pt.push([4+hash(i,1,sd)*w,b-h+hash(i,2,sd)*h]);
  const dentro=(x,y)=>{const u=(x-c)/(w/2),v=(b-y)/h;if(v<0||v>1)return 0;const lim2=(v<.35?1-(.35-v)*.18:Math.sqrt(Math.max(0,1-((v-.35)/.66)**2.1)));return Math.abs(u+Math.sin(sd)*.15*v)<=lim2+(hash(Math.floor(Math.atan2(v,u)*3.2),7,sd)-.5)*.22;};
  for(let y=b-h;y<b;y++)for(let x=0;x<w+8;x++){if(!dentro(x,y))continue;let a=1e9,e=1e9,p=0;pt.forEach(([X,Y],i)=>{const d=(x-X)**2+((y-Y)*1.25)**2;if(d<a){e=a;a=d;p=i;}else if(d<e)e=d;});const [X,Y]=pt[p],nx=(X-c)/(w/2),ny=(b-Y)/h,l=-nx*.75+ny*1.25-.55+(hash(p,5,sd)-.5)*.5;let s=l>.62?0:l>.25?1:l>-.15?2:l>-.6?3:4;if(Math.sqrt(e)-Math.sqrt(a)<.9)s+=x<X||y<Y?-1:1;if(y>b-4)s+=1;t.px(x,y,neve&&ny>.55&&l>-.1?M.neve:m,neve&&ny>.55?s-1:s);}
  t.selout();return guarda(n,t,(w+8-fw*G)/2,b,{chao:[c+3,w*.55,5]});}
for(const [p,m,nv] of [["rock",M.rocha,0],["srock",M.ruina,1],["qrock",M.rocha_roxa,0],["orock",M.rocha_preta,0],["arock",M.rocha_verm,0]]){pedraN(p+"0",m,3,1,23,18,{neve:nv});pedraN(p+"1",m,7,2,45,31,{neve:nv});pedraN(p+"2",m,12,3,68,48,{neve:nv});}

/* torres soltas, moinho e farol */
for(const [n,w,h,fw] of [["mtorre",52,96,2],["mtorre2",52,96,2]]){const t=novo(w+40,h+90),b=t.b,c=(w+40)/2;torreR(t,c,b-5,w,h,M.pedra_clara,{tel:n==="mtorre"?M.telha:M.cobre,alt:58,sd:n.length,win:[[0,20],[0,58]]});flamula(t,c,b-h-80,M.toldo_verm);t.selout();guarda(n,t,c-24,b,{predio:[c-26,50]});}
{const t=novo(94,128),b=t.b,c=47;for(let j=0;j<82;j++){const a=22+j*.09;for(let i=-Math.round(a);i<a;i++){const u=i/a,cy=Math.sqrt(1-u*u)*5|0;t.px(c+i,b-88+j+cy,j>70?M.pedra_fria:M.reboco,(j>70?blocos(9,6,2,4)(i+60,j):ruido(i,j,8,4)>.66?2:1)+(u<-.7?0:u>.65?2:u>.3?1:0)-(u<-.3&&u>-.7?1:0)+(j<5?1:0));}}P.piramide(t,c,b-86,42,34,M.telha,6);P.porta(t,c,b+1,{w:18,h:30});P.janela(t,c-16,b-74,{luz:1,fr:M.madeira});t.selout();guarda("moinho",t,c-36,b,{predio:[c-24,46],ex:{mill:[36,-86]}});}
{const t=novo(104,250),b=t.b,c=52;for(let j=0;j<158;j++){const a=17+j*.075,f=Math.floor(j/26)&1;for(let i=-Math.round(a);i<a;i++){const u=i/a,cy=Math.sqrt(1-u*u)*6|0;t.px(c+i,b-164+j+cy,f?M.coral:M.cal,1+(blocos(10,7,0,3)(Math.asin(u)*a+70|0,j)>1?1:0)+(u<-.75?0:u<-.3?-1:u>.7?3:u>.3?1:0));}}
 t.cx(c-24,b-172,48,8,M.pedra_clara,(i,j)=>j===0?0:j===7?5:i>36?3:1);for(let i=0;i<46;i+=5)t.cx(c-23+i,b-182,2,10,M.ferro,3);t.cx(c-24,b-184,48,2,M.ferro,(i,j)=>j?5:1);t.cx(c-12,b-200,24,28,M.janela_luz,(i,j)=>i%8===7?4:Math.abs(i-12)<6?0:1);t.luzes.push({x:c,y:b-188,r:110,k:1.1});P.piramide(t,c,b-200,30,30,M.coral,3);P.porta(t,c,b+2,{w:20,h:36,m:M.marinho});for(const y of [62,112])P.janela(t,c-16,b-y,{luz:1,arco:1,fr:M.cal});t.selout();guarda("farol",t,c-36,b,{predio:[c-28,54],ex:{lamp:[36,-188]}});}
/* cogumelos: casa e soltos */
function chapeu(t,c,y,rx,ry,m,sd){for(let j=-ry;j<=ry*.34;j++)for(let i=-rx;i<=rx;i++){const d=(i/rx)**2+(j<0?(j/ry)**2:(j/(ry*.34))**2);if(d>1)continue;if(j>ry*.10&&j>ry*.34*(Math.sqrt(1-(i/rx)**2))-4){t.px(c+i,y+j,M.toldo_creme,(i+90)%4===0?4:3);continue;}const l=-i/rx*.6-j/ry*.95+(ruido(c+i,y+j,4,sd)-.5)*.35;let pt=0;for(let q=0;q<9;q++){const px=(hash(q,1,sd)*1.7-.85)*rx,py=-(hash(q,2,sd)*.9)*ry,r=(2.5+hash(q,3,sd)*3.5)*(rx/40+.4);if(((i-px)/1.15)**2+((j-py)*1.25)**2<r*r)pt=1;}t.px(c+i,y+j,pt?M.toldo_creme:m,l>.72?0:l>.35?1:l>-.12?2:l>-.45?3:4);}}
const tronco=(t,c,b,w,h,m=M.toldo_creme)=>{for(let j=0;j<h;j++){const a=w/2*(1+.18*Math.cos(j/h*3.1)*-1);for(let i=-Math.round(a);i<a;i++){const u=i/a;t.px(c+i,b-h+j,m,1+(u<-.6?0:u>.6?3:u>.2?1:0)+(ruido(i+40,j,4,3)>.68?1:0)+(j<8?2:0));}}};
[["cogu0",M.telha],["cogu1",M.purpura]].forEach(([n,m],k)=>{const t=novo(130,146),b=t.b,c=56;tronco(t,c,b,56,66);chapeu(t,c,b-58,52,60,m,k+3);P.porta(t,c-14+G*0,b,{w:20,h:34});P.janela(t,c+2,b-38,{luz:1,arco:1,fr:M.madeira});P.lanterna(t,c-30,b-30);P.chamine(t,c+26,b-84,22);t.selout();guarda(n,t,c-14-36,b,{predio:[c-28,56]});});
[M.telha,M.purpura,M.marinho,M.ocre].forEach((m,k)=>{const t=novo(74,78),b=t.b,c=36;tronco(t,c,b,15,34);chapeu(t,c,b-28,27+k%2*3,30,m,k+11);t.selout();guarda("mushG"+k,t,c-24,b,{chao:[c,16,5]});const q=novo(32,34);tronco(q,16,q.b,7,14);chapeu(q,16,q.b-12,11,12,m,k+21);q.selout();guarda("mush"+k,q,4,q.b,{chao:[16,8,3]});});
/* palmeira: tronco curvo e folhas em pena */
function palma(n,sd,lado){const t=novo(104,96),b=t.b,c=52,X=j=>c+lado*(1-j/60)**2*12;for(let j=0;j<60;j++){const x=X(j),w=6+(j>54?(j-54)*.6:0);for(let i=0;i<w;i++)t.px(x-w/2+i,b-60+j,M.madeira,(i<1?0:i>w-2?4:i>w*.5?2:1)+(j%5===4?2:0));}
  const x0=X(0),y0=b-60;[[-1,-.05],[1,-.05],[-.92,-.5],[.92,-.5],[-.55,-.85],[.6,-.8],[-.75,.35],[.8,.3],[.05,-.95]].sort((a,q)=>a[1]-q[1]).forEach(([dx,dy],k)=>{const N=38;for(let i=0;i<N;i++){const u=i/N,x=x0+dx*i,y=y0+dy*i*.72+u*u*22,L=Math.sin(Math.min(1,u*1.15+.12)*3.1)*9+1;for(let q=0;q<L;q++){t.px(x-dx*q*.45,y+q,M.folha,(q<1?0:q<2?1:q<L*.6?2:3)+(i%3===2&&q>1?1:0)+(dx>.5&&dy>0?1:0));if(q<3)t.px(x-dx*q*.4,y-q,M.folha,1+(i%3===2?1:0));}}});
  for(const [i,j] of [[-4,2],[2,3],[-1,5]])redondo(t,Math.round(x0+i),y0+j,3,(X2,Y2,d,a,q)=>t.px(X2,Y2,M.madeira,a+q<-2?1:d>2.4?4:2));t.selout();return guarda(n,t,c-12,b,{chao:[c,15,5]});}
palma("palma0",1,-1);palma("palma1",2,1);
/* placa de madeira */
for(const [n,nv] of [["placa",0],["fplaca",1]]){const t=novo(30,34),b=t.b;P.viga(t,13,b-12,4,12);t.cx(3,b-26,24,15,M.madeira,(i,j)=>i===0||j===0?0:i===23||j===14?5:j%5===4?3:1);for(const j of [4,7,10])t.cx(7,b-26+j,j===10?10:16,1,M.madeira,5);if(nv)t.cx(2,b-28,26,3,M.neve,(i,j)=>j<2?0:2);t.selout();guarda(n,t,3,b,{chao:[15,8,3]});}
/* canteiros de pedra com flor: 2 casas e 1 casa */
for(let k=0;k<3;k++){const s=OBJ.canteiro(2,k*7+3);guarda("jard"+k,s,4,s.b-3,{novo:[2,1],chao:[s.w/2+2,26,4]});}{const s=OBJ.canteiro(1,31);guarda("jardp",s,4,s.b-3,{novo:[1,1],chao:[s.w/2+1,14,4]});}
{const t=novo(84,56),b=t.b;for(let k=0;k<3;k++)copa(t,14+k*24,b-13,9,6,M.folha,k+41,10,[6,9]);t.cx(4,b-4,72,4,M.folha,(i,j)=>4+(j>1));t.selout();guarda("sebe",t,4,b,{novo:[3,1],chao:[42,40,4]});}

/* ============ RUA ============ */
const obj=(n,s,fw,x={})=>guarda(n,s,(s.w-fw*G)/2,s.b,x);
{const s=OBJ.poste();obj("lampiao",s,1,{lamp:[12,-60],chao:[s.w/2,8,3]});}
{const s=OBJ.poste();for(let i=0;i<s.m.length;i++)if(s.m[i]===M.ferro&&(i/s.w|0)<s.b-68&&(i<s.w||!s.m[i-s.w])){s.m[i]=M.neve;s.s[i]=0;}obj("flampiao",s,1,{lamp:[12,-60,1],chao:[s.w/2,8,3]});}
{const s=OBJ.banco();obj("banco",s,2,{chao:[s.w/2,24,4]});}
{const s=OBJ.barril();obj("barril",s,1,{chao:[13,11,4]});}{const s=OBJ.caixa(0);obj("caixa",s,1,{chao:[15,13,4]});}{const s=OBJ.vaso();obj("vaso",s,1,{chao:[13,8,3]});}
[M.toldo_verm,M.toldo_azul,M.toldo_creme].forEach((c,i)=>{const s=OBJ.barraca(i===2?M.ocre:c,i+1);obj("banca"+i,s,3,{chao:[s.w/2+3,38,6]});});
{const s=OBJ.carroca();obj("carroca",s,2,{chao:[42,34,5]});}
/* fonte menor, base de 4×2 casas */
function fonte(n,m,agua){const t=novo(124,120),c=62,b=t.b,q=.42;const dis=(y,r,h,bd,liq=M.agua)=>{for(let i=-r;i<=r;i++){const e=Math.sqrt(Math.max(0,r*r-i*i))*q,u=i/r,a=Math.asin(lim(u,-1,1))*r;for(let j=0;j<h;j++)t.px(c+i,y+e+j,m,(j===0?1:j>h-3?5:(Math.round(a)+640)%14===0?4:2)+(u<-.5?-1:u>.5?1:0));}for(let j=-Math.ceil(r*q);j<=r*q;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j/q);if(d>r)continue;t.px(c+i,y+j,d>r-bd?m:liq,d>r-bd?(d>r-1.3?0:i+j<0?0:1):j<0&&d>r-bd-5?5:((i*3+j*7+40)%19<4?1:(i+j*3+60)%23<5?2:3));}};
  dis(b-28,50,12,6,agua);t.cx(c-7,b-52,14,26,m,(i)=>i<3?0:i>10?4:2);dis(b-50,24,6,4,agua);t.cx(c-4,b-74,8,24,m,(i)=>i<2?0:i>5?4:1);redondo(t,c,b-77,5,(X,Y,d,i,j)=>t.px(X,Y,agua===M.gelo?M.gelo:M.ouro,d>4?4:-i-j>2?0:-i-j>-3?1:3));
  for(let k=-22;k<=22;k+=5){const y0=b-50+Math.sqrt(576-k*k)*q+5|0,y1=b-28+Math.sqrt(1400-k*k)*q*.5|0;for(let y=y0;y<y1;y++){t.px(c+k,y,agua,(y+k)%5<2?0:1);t.px(c+k+1,y,agua,2);}}t.selout();return guarda(n,t,14,b,{chao:[c+4,52,8]});}
fonte("fonte",M.pedra_clara,M.agua);fonte("ffonte",M.ruina,M.gelo);

/* ============ POR DENTRO: móveis do Centro, da Loja e das casas ============ */
const movel=(n,fw,h,f,x={})=>{const t=novo(fw*G+20,h+14);f(t,10,t.b);t.selout();return guarda(n,t,10,t.b-(x.sobe||0),{...x,...(x.velho?{}:{novo:[fw,x.fd||1]}),chao:x.parede||x.flat?null:[10+fw*12+2,fw*12-1,4],ex:{...(x.parede?{wall:1}:{}),...(x.flat?{flat:1}:{})}});};
const tampo=(t,x,y,w,m,e=5)=>{t.cx(x-1,y,w+2,e,m,(i,j)=>j===0?0:j===e-1?4:i>w-4?2:1);};
const painel=(t,x,y,w,h,m,L=24)=>t.cx(x,y,w,h,m,(i,j)=>{const a=i%L;return a===0?4:a===1?1:a===L-1?3:(a>4&&a<L-5&&j>3&&j<h-5)?(a===5||j===4?4:a===L-6||j===h-6?1:3):2+(j>h-3?2:0);});
const bola=(t,x,y,m,r=4)=>redondo(t,x,y,r,(X,Y,d,i,j)=>t.px(X,Y,j<0?m:j===0?M.ferro:M.toldo_creme,j===0?(Math.abs(i)<2?0:5):d>r-.6?4:(-i-j)>r*.7?0:j<0?2:1+(i>1?1:0)));
const livros=(t,x,y,w,sd)=>{for(let i=0;i<w;){const l=3+Math.floor(hash(i,y,sd)*3),h=8+Math.floor(hash(i,y,sd+1)*5),m=[M.telha,M.marinho,M.cobre,M.ocre,M.purpura,M.toldo_creme][Math.floor(hash(i,y,sd+2)*6)];if(i+l>w)break;t.cx(x+i,y-h,l,h,m,(a,b)=>a===0?1:a===l-1?4:b===2||b===h-3?0:2);i+=l;}};
/* Centro */
movel("cbalcao",5,36,(t,x,b)=>{const W=120;painel(t,x+2,b-24,W-4,24,M.cal,29);t.cx(x+2,b-24,W-4,2,M.pedra_clara,4);t.cx(x+2,b-6,W-4,2,M.telha,(i,j)=>j?4:2);tampo(t,x,b-29,W,M.telha,6);t.cx(x+1,b-28,W-2,1,M.telha,0);redondo(t,x+60,b-13,9,(X,Y,d,i,j)=>t.px(X,Y,d>7?M.ouro:M.toldo_creme,d>8?4:d>7?(i+j<0?0:2):0));icone(t,x+60,b-17,CORACAO,M.telha,2);
  t.cx(x+12,b-41,20,13,M.ferro,(i,j)=>i===0||j===0?2:i===19||j===12?5:4);t.cx(x+14,b-39,16,9,M.neon_ciano,(i,j)=>Math.abs(j-4-Math.sin(i*.9)*2.4)<.8?0:4);t.cx(x+19,b-29,6,2,M.ferro,4);t.luzes.push({x:x+22,y:b-34,r:28,k:.3});t.cx(x+88,b-35,14,6,M.madeira,(i,j)=>j===0?0:3);for(const q of [0,1])bola(t,x+92+q*7,b-37,q?M.marinho:M.telha,3);t.cx(x+72,b-33,10,4,M.toldo_creme,(i,j)=>j%2?3:0);});
movel("cmaquina",3,58,(t,x,b)=>{const W=72;t.cx(x+2,b-26,W-4,26,M.aco,(i,j)=>j===0?0:j>22?4:i<3?0:i>62?3:i%17===16?3:1);t.cx(x+6,b-18,18,12,M.ferro,(i,j)=>i===0||j===0?5:4);for(let i=0;i<14;i++)t.cx(x+8+i,b-8-Math.round(3+Math.abs(Math.sin(i*1.3))*6),1,2,M.neon_ciano,1);for(let k=0;k<3;k++)t.cx(x+30+k*8,b-15,5,5,[M.telha,M.ouro,M.cobre][k],(i,j)=>i+j<3?0:2);t.cx(x+55,b-18,9,13,M.ferro,(i,j)=>j%3===2?5:3);
  // cúpula de vidro com as seis bolas
  for(let j=-26;j<=0;j++)for(let i=-30;i<=30;i++){const d=(i/30)**2+(j/26)**2;if(d>1)continue;t.px(x+36+i,b-27+j,M.vidro_azul,d>.88?1:(i-j)%23<4&&i<10?1:j>-8?4:3);}for(let k=0;k<6;k++)bola(t,x+17+(k%3)*19,b-39+(k/3|0)*10,[M.telha,M.marinho,M.telha,M.ocre,M.telha,M.purpura][k],4);t.cx(x+4,b-29,64,4,M.telha,(i,j)=>j===0?0:j===3?4:2);t.luzes.push({x:x+36,y:b-36,r:56,k:.5});});
movel("cpc",1,52,(t,x,b)=>{t.cx(x+1,b-24,22,24,M.aco,(i,j)=>i<2||j===0?0:i>19?3:j>20?4:1);t.cx(x+4,b-13,16,3,M.ferro,(i,j)=>i%2?3:5);t.cx(x,b-46,24,21,M.ferro,(i,j)=>i===0||j===0?2:i===23||j===20?6:4);t.cx(x+3,b-43,18,15,M.neon_ciano,(i,j)=>j%4===1&&i>1&&i<4+hash(j,2,3)*13?0:4);bola(t,x+12,b-6,M.telha,3);t.luzes.push({x:x+12,y:b-36,r:40,k:.5});});
const sofa=(n,fw,m)=>movel(n,fw,34,(t,x,b)=>{const W=fw*G-2;t.cx(x+1,b-28,W,16,m,(i,j)=>j===0?0:j<3?1:i%23===22?4:j>13?4:2);t.cx(x+5,b-14,W-8,8,m,(i,j)=>j===0?0:i%Math.round((W-8)/fw)===0?4:j>5?3:1);t.cx(x+1,b-7,W,5,m,(i,j)=>j>3?5:3);for(const q of [x,x+W-6])t.cx(q,b-19,8,16,m,(i,j)=>j===0?0:i===0?1:i>5?4:j>13?5:2);for(const q of [x+2,x+W-3])t.cx(q,b-2,3,2,M.madeira,4);});
sofa("csofa",3,M.coral);sofa("csofaz",2,M.marinho);
movel("cmesa",2,22,(t,x,b)=>{for(const q of [4,40])t.cx(x+q,b-11,4,11,M.madeira,(i)=>i?4:2);tampo(t,x+1,b-16,46,M.madeira,6);t.cx(x+8,b-19,13,5,M.toldo_creme,(i,j)=>j===0?0:i<7?1:2);t.cx(x+28,b-21,7,6,M.marinho,(i,j)=>j===0?0:i>4?3:1);t.cx(x+30,b-26,3,5,M.folha,1);});
movel("cplanta",1,54,(t,x,b)=>{t.cx(x+4,b-15,16,15,M.cal,(i,j)=>j<3?(j===2?4:0):i<3?0:i>12?4:2);for(let k=0;k<11;k++){const a=-2.9+k*.27,L=20+hash(k,3,4)*12;for(let q=0;q<L;q++){const u=q/L,X=x+12+Math.cos(a)*q*.62,Y=b-16+Math.sin(a)*q+u*u*7;for(let w=-1;w<=1+Math.sin(u*3.1)*2;w++)t.px(X+w,Y,M.folha,w<0?1:w===0?0:k%3===0?3:2);}}});
movel("cbebe",1,46,(t,x,b)=>{t.cx(x+3,b-24,18,24,M.cal,(i,j)=>i<2||j===0?0:i>15?4:j>21?4:1);t.cx(x+6,b-17,12,6,M.ferro,5);t.cx(x+8,b-18,3,3,M.marinho,1);t.cx(x+13,b-18,3,3,M.telha,1);t.cx(x+5,b-42,14,18,M.vidro_azul,(i,j)=>j===0?0:i<3?0:i>11?4:j<5?1:(i+j)%9===0?1:2);});
movel("cvitral",3,42,(t,x,b)=>{t.cx(x+2,b-40,68,38,M.pedra_clara,(i,j)=>i<2||j<2?0:i>65||j>35?4:1);t.cx(x+6,b-36,60,30,M.janela_luz,(i,j)=>i%20>17?5:j===14?5:(i+j*1.4)%34<7?0:j<8?2:1);for(let i=0;i<60;i++){const h=6+ruido(i,2,7,5)*9;for(let j=0;j<h;j++)if(i%20<=17&&j!==15)t.px(x+6+i,b-7-j,M.folha,j>h-3?1:3);}t.luzes.push({x:x+36,y:b-20,r:76,k:.5});},{parede:1});
movel("cposter",2,34,(t,x,b)=>{t.cx(x+3,b-32,42,28,M.madeira,(i,j)=>i===0||j===0?0:i===41||j===27?5:2);t.cx(x+6,b-29,36,22,M.toldo_creme,1);icone(t,x+24,b-23,CORACAO,M.telha,2);for(const q of [9,33])t.cx(x+q,b-22,6,1,M.madeira,4),t.cx(x+q,b-19,6,1,M.madeira,4),t.cx(x+q,b-16,4,1,M.madeira,4);},{parede:1});
movel("ctapete",5,72,(t,x,b)=>{for(let j=-34;j<=34;j++)for(let i=-59;i<=59;i++){const d=Math.hypot(i/59,j/34);if(d>1)continue;t.px(x+60+i,b-36+j,d>.93?M.ouro:d>.84?M.telha:d>.78?M.toldo_creme:M.telha,d>.93?2:d>.84?3:d>.78?1:(i+j*2)%6===0?3:2);}icone(t,x+60,b-42,CORACAO.flatMap(l=>[l,l]).map(l=>[...l].map(c=>c+c).join("")),M.toldo_creme,1);},{flat:1,fd:3});
/* Loja */
movel("lbalcao",4,38,(t,x,b)=>{const W=96;t.cx(x+1,b-24,W-2,24,M.madeira,(i,j)=>i<2?1:i>W-5?4:j>21?5:2);t.cx(x+4,b-20,58,15,M.vidro_azul,(i,j)=>i===0||j===0?5:i===57||j===14?1:(i+j)%19<3?1:4);for(let k=0;k<5;k++)bola(t,x+11+k*11,b-11,[M.telha,M.marinho,M.ocre,M.purpura,M.cobre][k],4);tampo(t,x,b-29,W,M.madeira,6);
  t.cx(x+68,b-44,22,15,M.ferro,(i,j)=>i===0||j===0?1:i===21?5:j<6?4:i%4===3||j%3===2?5:2);t.cx(x+71,b-42,16,4,M.neon_ciano,1);t.cx(x+12,b-37,12,8,M.toldo_creme,(i,j)=>j===0?0:i>9?3:1);t.cx(x+16,b-35,4,4,M.marinho,2);t.luzes.push({x:x+34,y:b-12,r:46,k:.3});});
const gond=(n,sd)=>movel(n,3,62,(t,x,b)=>{const W=70;t.cx(x+1,b-58,W,58,M.madeira,(i,j)=>i<3?1:i>W-4?4:j<3?0:j>55?5:5);for(let r=0;r<3;r++){const y=b-6-r*18;t.cx(x+3,y,W-4,4,M.madeira,(i,j)=>j===0?0:j===3?4:2);for(let i=0;i<W-10;){const q=hash(i,r,sd),w=5+Math.floor(hash(i,r,sd+1)*4),h=7+Math.floor(hash(i,r,sd+2)*6),m=[M.telha,M.marinho,M.cobre,M.ocre,M.purpura,M.toldo_creme,M.coral][Math.floor(q*7)];if(hash(i,r,sd+3)>.6){bola(t,x+9+i,y-4,m,3);i+=8;}else{t.cx(x+6+i,y-h,w,h,m,(a,c)=>c<2?(a>0&&a<w-1?4:2):a===0?0:a===w-1?4:c===(h>>1)?0:2);i+=w+1;}}}t.cx(x-1,b-62,W+4,5,M.toldo_azul,(i,j)=>j===0?0:j===4?5:i%12<6?1:2);});
gond("lgond0",3);gond("lgond1",17);gond("lgond2",41);
movel("lgel",2,60,(t,x,b)=>{t.cx(x+1,b-58,46,58,M.aco,(i,j)=>i<2||j<2?0:i>42?4:j>53?4:1);for(const q of [4,25]){t.cx(x+q,b-50,18,42,M.vidro_azul,(i,j)=>i===0||j===0?5:(i+j)%26<4?1:4);for(let r=0;r<3;r++){t.cx(x+q+1,b-38+r*13,16,1,M.aco,1);for(let k=0;k<3;k++)t.cx(x+q+3+k*5,b-46+r*13,3,8,[M.telha,M.marinho,M.ouro,M.cobre][(k+r+q)%4],(i,j)=>j<2?0:i===2?3:1);}}t.cx(x+22,b-34,2,10,M.ferro,2);t.luzes.push({x:x+24,y:b-30,r:48,k:.3});});
movel("lcesta",1,24,(t,x,b)=>{t.cx(x+3,b-13,18,13,M.madeira,(i,j)=>j===0?0:(i+j)%4===0?4:(i-j+20)%4===0?1:2);for(let k=0;k<6;k++)redondo(t,x+6+(k%3)*6,b-14-(k/3|0)*4,3,(X,Y,d,i,j)=>t.px(X,Y,k%2?M.telha:M.ocre,i+j<-2?0:d>2.4?4:2));});
movel("lcart",3,36,(t,x,b)=>{t.cx(x+2,b-34,68,28,M.marinho,(i,j)=>i<2||j<2?1:i>65||j>25?5:3);icone(t,x+16,b-25,SACOLA,M.toldo_creme,0);for(const [q,w] of [[30,32],[30,24]])0;t.cx(x+30,b-27,32,3,M.toldo_creme,0);t.cx(x+30,b-21,24,2,M.ouro,1);t.cx(x+30,b-16,28,2,M.toldo_creme,2);t.luzes.push({x:x+36,y:b-20,r:54,k:.4});},{parede:1});
/* os de sempre, no traço novo */
const vel=(n,fw,h,f,x={})=>movel(n,fw,h,f,{velho:1,...x});
for(const [n,fw,m] of [["balcao",4,M.madeira],["balcao3",3,M.madeira],["fbalcao",4,M.tronco]])vel(n,fw,30,(t,x,b)=>{painel(t,x+1,b-22,fw*G-2,22,m,24);tampo(t,x,b-27,fw*G,m,6);});
for(const [n,m] of [["estante",M.madeira],["festante",M.tronco]])vel(n,2,60,(t,x,b)=>{t.cx(x,b-57,48,57,m,(i,j)=>i<3?1:i>44?4:j<3?0:j>54?5:5);for(let r=0;r<3;r++){t.cx(x+3,b-5-r*17,42,3,m,(i,j)=>j?3:0);livros(t,x+4,b-5-r*17,40,r*5+n.length);}});
vel("prateleira",2,60,(t,x,b)=>{t.cx(x,b-57,48,57,M.madeira,(i,j)=>i<3?1:i>44?4:j<3?0:j>54?5:5);for(let r=0;r<3;r++){const y=b-5-r*17;t.cx(x+3,y,42,3,M.madeira,(i,j)=>j?3:0);for(let i=0;i<5;i++){const m=[M.telha,M.marinho,M.cobre,M.ocre,M.purpura][(i+r*2)%5];if((i+r)%2)bola(t,x+8+i*8,y-4,m,3);else t.cx(x+5+i*8,y-10,6,10,m,(a,c)=>c<2?4:a===0?0:a===5?4:2);}}});
vel("planta",1,42,(t,x,b)=>{t.cx(x+5,b-13,14,13,M.telha,(i,j)=>j<3?(j===2?4:0):i<3?1:i>10?4:2);copa(t,x+12,b-23,6,7,M.folha,9,9,[5,8]);});
for(const [n,m] of [["mesa",M.madeira],["fmesa",M.tronco]])vel(n,2,30,(t,x,b)=>{for(const q of [3,40])t.cx(x+q,b-14,5,14,m,(i)=>i===0?1:i>3?5:3);t.cx(x+1,b-24,46,13,m,(i,j)=>j===0?0:j>10?(j===12?5:4):j%4===3?3:1+(i>38?1:0));if(n==="mesa"){t.cx(x+13,b-24,22,14,M.toldo_verm,(i,j)=>i===0||i===21||j===13?1:j>9?3:2);t.cx(x+20,b-26,8,7,M.toldo_creme,(i,j)=>j===0?0:i>5?3:1);}});
for(const [n,m] of [["banqueta",M.madeira],["fbanqueta",M.tronco]])vel(n,1,18,(t,x,b)=>{for(const q of [5,16])t.cx(x+q,b-8,3,8,m,(i)=>i>1?5:3);for(let j=0;j<8;j++)for(let i=0;i<18;i++)if(((i-8.5)/9)**2+((j-3)/4)**2<1.1)t.px(x+3+i,b-14+j,m,j>5?4:j<2?0:1);});
for(const [n,l,nv] of [["janela",1,0],["fjanela",0,1]])vel(n,1,36,(t,x,b)=>{t.cx(x-4,b-34,32,30,M.madeira,(i,j)=>i<2||j<2?0:i>29?4:2);t.cx(x-1,b-31,26,22,l?M.janela_luz:M.vidro,(i,j)=>i===12||i===13||j===10?null??5:(i+j)%15<4?0:l?1:2+(j>12?1:0));t.cx(x-6,b-6,36,4,M.madeira,(i,j)=>j===0?0:j===3?5:1);if(nv)t.cx(x-5,b-8,34,3,M.neve,(i,j)=>j<2?0:2);for(const q of [-3,19])t.cx(x+q,b-32,7,24,l?M.toldo_creme:M.toldo_azul,(i,j)=>i%3===2?3:1);if(l)t.luzes.push({x:x+12,y:b-20,r:46,k:.4});},{parede:1});
[[M.marinho,M.rocha,M.neve],[M.coral,M.cobre,M.folha],[M.purpura,M.ocre,M.ouro]].forEach(([c,m,k],q)=>vel("quadro"+q,1,30,(t,x,b)=>{t.cx(x-1,b-28,26,24,M.ouro,(i,j)=>i===0||j===0?0:i===25||j===23?5:3);t.cx(x+2,b-25,20,18,c,(i,j)=>j<5?0:j<9?1:2);for(let i=0;i<20;i++){const h=5+Math.abs(10-Math.abs(i-(6+q*4)))*.9;for(let j=0;j<h;j++)t.px(x+2+i,b-8-j,j>h-4&&q===0?k:m,j>h-3?1:i>8?4:2);}},{parede:1}));

module.exports={S,...A,G,guarda,casa,torreR,redondo,icone,medalhao,flamula,estandarte,copa,raiz,pinheiro,pedraN,obj,hera,P,OBJ,predio};
if(require("fs").existsSync(__dirname+"/arte-frost.cjs"))require("./arte-frost.cjs")(module.exports);require("./arte-jardim.cjs")(module.exports);require("./arte/andar.cjs")(module.exports);require("./arte/balanca.cjs")(module.exports);

/* ============ SAÍDA: cor com luz assada, sombra projetada no chão, recorte ============ */
function saida(o){const {t}=o,pad=18,w=t.w+pad*2,h=t.h+8,out=Buffer.alloc(w*h*4),L=mapaLuz(t),b=o.ay;
  const som=(x,y,a)=>{x=Math.round(x)+pad;y=Math.round(y);if(x<0||y<0||x>=w||y>=h)return;const k=(y*w+x)*4;if(out[k+3]<a){out[k]=22;out[k+1]=20;out[k+2]=48;out[k+3]=a;}};
  if(o.predio){const [X,W]=o.predio;for(let j=-46;j<=3;j++)for(let i=0;i<20;i++){const lim2=j<-30?(j+46)*1.1:18;if(i<lim2&&(i<lim2-4||pont(i,j+60)>.5))som(X+W+i,b+j,j>0?70:88);}for(let i=0;i<W+14;i++)for(let j=0;j<4;j++)som(X+i,b+j,j<2?120:70);}
  if(o.chao){const [cx,rx,ry]=o.chao;for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx*1.25;i++){const d=(i/(i>0?rx*1.25:rx))**2+(j/ry)**2;if(d<.65||d<1&&pont(i+90,j+90)>.5)som(cx+i,b-1+j,84);}}
  const amb=[1,.985,.955],Q=o.lc||[1,210/255,125/255],k0=o.lz??.34;
  for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){const i=y*t.w+x,m=t.m[i];if(!m)continue;const c=RGB[m][t.s[i]],e=m===M.janela_luz||m===M.brasa||m===M.estige,l=e?0:L[i]*k0,k=(y*w+x+pad)*4;for(let q=0;q<3;q++){const v=c[q]*(amb[q]+l*Q[q])+l*Q[q]*20;out[k+q]=v>255?255:v;}out[k+3]=255;}
  const lit=t.luzes.slice().sort((a,b)=>b.r*b.k-a.r*a.k).slice(0,o.nl||16).map(l=>[Math.round(l.x-o.ax),Math.round(l.y-b)]);
  return {w,h,ax:Math.round(o.ax+pad),ay:Math.round(b),lit,smoke:t.fumo[0]?[Math.round(t.fumo[0][0]-o.ax),Math.round(t.fumo[0][1]-b)]:null,lamp:o.lamp||null,ex:o.ex||null,novo:o.novo||null,out};}
if(require.main===module){const fs=require("fs"),d=process.argv[2];fs.mkdirSync(d,{recursive:true});const J={};/* as fortalezas da Equipe Balance vão para a segunda folha (world_builds_k.py), que só desce quando o mapa usa */const FORTE=n=>/^bal_(?!forja|jaula|marco|grade|pilar|tocha)/.test(n);for(const n in S){if(FORTE(n)!==(process.env.FOLHA==="k"))continue;const {out,...r}=saida(S[n]);fs.writeFileSync(`${d}/${n}.rgba`,out);J[n]=r;}fs.writeFileSync(d+"/lista.json",JSON.stringify(J));}
