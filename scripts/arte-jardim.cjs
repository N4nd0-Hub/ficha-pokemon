/* O jardim atrás do trono de Frostrine: flores brancas e azuis, mármore e o coreto. Chamado por arte-mundo.cjs */
module.exports=Q=>{
"use strict";
const {M,hash,ruido,novo,guarda}=Q;
/* uma flor de frente: pétalas claras, a de baixo na sombra, miolo dourado. Vai sempre depois do contorno, para não escurecer */
const F2=["..aab..","aaabbb.","aabmmbb",".bbmmcc","bbbcccc",".bb.cc."],F1=[".ab.","abmb","bbmc",".cc."],F0=["ab","bc"],TOM={a:0,b:1,c:2};
function flor(t,x,y,m,g=1,k=0){const L=g>1?F2:g>0?F1:F0;x=Math.round(x-L[0].length/2);y=Math.round(y-L.length/2);L.forEach((l,j)=>[...l].forEach((c,i)=>{if(c==="m")t.px(x+i,y+j,M.ouro,1);else if(c!==".")t.px(x+i,y+j,m,TOM[c]+k+(m===M.marinho?1:0));}));}
const AZ=M.marinho,BR=M.neve,LI=M.purpura;
/* folhagem baixa e macia, clara em cima */
function mato(t,x0,x1,b,alt,sd){for(let x=x0;x<x1;x++){const u=(x-x0)/(x1-x0),h=alt*Math.sqrt(Math.max(0,1-(u*2-1)**4))*(.72+ruido(x,3,5,sd)*.5);for(let k=0;k<h;k++){const v=k/h,n=ruido(x,k,4,sd+2);t.px(x,b-1-k,M.folha,v>.8?1+(n>.5?1:0):v>.45?2+(n>.55?1:0):3+(n>.6?1:0));}}}
function tufo(n,C,sd,q){
  const t=novo(36,32),b=t.b;mato(t,5,31,b,11,sd);t.selout();const L=[];for(let i=0;i<q;i++)L.push([7+(i+.5)*22/q+(hash(i,7,sd)-.5)*4,b-5-hash(i,8,sd)*11,C[Math.floor(hash(i,9,sd)*C.length)],hash(i,10,sd)>.3?2:1]);
  L.sort((p,r)=>p[1]-r[1]).forEach(f=>flor(t,...f));guarda(n,t,6,b,{novo:[1,1],chao:[18,13,3]});
}
for(let k=0;k<3;k++){tufo("jbranca"+k,[BR,BR,M.cal],11+k*7,4+k%2);tufo("jazul"+k,[AZ,M.azul_gelo,AZ],31+k*9,4+(k+1)%2);}
tufo("jmista",[BR,AZ,M.azul_gelo],57,6);
/* mantos: manchas grandes e irregulares de flor, para o jardim não virar fileira */
for(let k=0;k<6;k++){const W=78,H=58,t=novo(W,H),b=t.b,C=k<2?[BR,BR,M.cal]:k<4?[AZ,AZ,M.azul_gelo]:[BR,AZ,M.azul_gelo],cx=W/2,cy=b-20,dn=(x,y)=>Math.hypot((x-cx)/32,(y-cy)/17)+(ruido(x,y,9,k*5+2)-.5)*.75;
  for(let y=6;y<b;y++)for(let x=2;x<W-2;x++){const d=dn(x,y);if(d<.94){const n=ruido(x,y,4,k+2);t.px(x,y,M.folha,dn(x,y-3)>=.94?1:n>.62?2:n>.35?3:4);}}
  const o=t.m.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(o[i]&&!o[i+W])t.s[i]=5;}
  const L=[];for(let i=0;i<150&&L.length<30;i++){const x=6+hash(i,1,k)*(W-12),y=12+hash(i,2,k)*(b-22);if(dn(x,y)<.8&&L.every(q=>Math.hypot(q[0]-x,(q[1]-y)*1.3)>6.5))L.push([x,y-3,C[Math.floor(hash(i,3,k)*3)],hash(i,4,k)>.3?2:1]);}
  L.sort((p,q)=>p[1]-q[1]).forEach(f=>flor(t,...f));guarda("jmanto"+k,t,(W-48)/2,b-6,{novo:[2,1]});}
/* canteiro comprido com borda de mármore */
for(const [n,C] of [["jcant0",[BR,BR,AZ]],["jcant1",[AZ,M.azul_gelo,BR]]]){const t=novo(84,50),b=t.b;mato(t,6,78,b-8,20,7);t.cx(6,b-16,72,10,M.folha,(i,j)=>3+(hash(i>>1,j>>1,4)>.6?1:0));
  t.cx(4,b-9,76,4,M.marmore,(i,j)=>j===0?0:1);t.cx(4,b-5,76,5,M.marmore,(i,j)=>(i+2)%19===0?4:j===4?4:2);for(const x of [2,74]){t.cx(x,b-13,8,13,M.marmore,(i,j)=>j<2?0:i>5?4:i<2?1:2);}t.selout();
  const L=[];for(let i=0;i<30;i++)L.push([11+hash(i,4,6)*62,b-13-hash(i,6,5)*15,C[i%3],i%4?2:1]);L.sort((p,q)=>p[1]-q[1]).forEach(f=>flor(t,...f));guarda(n,t,6,b,{novo:[3,1],chao:[42,38,4]});}
/* coluna com flor subindo */
const FL=[],abre=t=>{FL.splice(0).forEach(f=>flor(t,...f));};
function coluna(t,cx,b,h,w=12,hera=0,sd=1){const a=w/2;t.cx(cx-a-3,b-6,w+6,6,M.marmore,(i,j)=>j===0?0:i>w+2?4:j>4?4:2);t.cx(cx-a-1,b-10,w+2,4,M.marmore,(i,j)=>j===0?1:i>w-2?4:2);t.cx(cx-a,b-h+8,w,h-18,M.marmore,(i,j)=>{const u=i/w;return (u<.18?1:u<.42?0:u<.66?1:u<.85?3:4)+(i%3===2?1:0);});t.cx(cx-a-1,b-h+4,w+2,4,M.marmore,(i,j)=>j===3?4:i>w-2?4:1);t.cx(cx-a-3,b-h,w+6,4,M.marmore,(i,j)=>j===0?0:i>w+2?4:2);
  if(hera)for(let k=0;k<h-14;k++){const x=cx+Math.sin(k*.17+sd)*(a+1);for(let z=-1;z<2;z++)t.px(x+z,b-8-k,M.folha,1+(z>0?1:0)+(hash(k>>1,z,sd)>.7?1:0));if(k%13===6)FL.push([x,b-10-k,k%26===6?AZ:BR,1]);}}
{const t=novo(34,86),b=t.b;coluna(t,17,b,76,12,1,2);t.selout();abre(t);guarda("jcoluna",t,5,b,{novo:[1,1],chao:[17,11,4]});}
{const t=novo(34,56),b=t.b;coluna(t,17,b,40,12,1,5);for(let i=-7;i<8;i++)for(let j=0;j<5+hash(i,3)*7;j++)if(j>4+hash(i>>1,7)*4)t.px(17+i,b-40+j-6,0,0);t.selout();abre(t);guarda("jcoluna1",t,5,b,{novo:[1,1],chao:[17,11,4]});}
/* banco de mármore */
{const t=novo(60,30),b=t.b;t.cx(4,b-16,48,5,M.marmore,(i,j)=>j<2?0:j===4?4:1);for(const x of [8,40])t.cx(x,b-11,8,11,M.marmore,(i,j)=>i>5?4:j>8?4:2);t.selout();guarda("jbanco",t,4,b,{novo:[2,1],chao:[28,24,3]});}
/* o coreto: escadaria, seis colunas, anel e cúpula, com gelo crescendo por dentro */
{const W=210,H=216,t=novo(W,H),b=t.b,c=W/2,EL=(y,rx,ry,m,f)=>{for(let j=-ry;j<=ry;j++){const a=rx*Math.sqrt(Math.max(0,1-(j/ry)**2));for(let i=-Math.round(a);i<=a;i++)t.px(c+i,y+j,m,f(i/rx,j/ry,i,j));}};
  // três degraus redondos
  for(const [k,rx,ry] of [[0,92,24],[1,84,21],[2,76,18]]){const y=b-26-k*6;EL(y+5,rx,ry,M.marmore,(u,v,i)=>4+(u>.5?1:0)+((i+300)%22===0?1:0));EL(y,rx,ry,M.marmore,(u,v,i,j)=>(u<-.2?0:u>.55?2:1)+(k===2&&(Math.floor(Math.hypot(i,j*3.4)/13)%2)?1:0)+(ruido(c+i,j+40,9,3)>.72?1:0));}
  const top=b-136;
  // colunas de trás, mais escuras
  for(const x of [-40,40]){coluna(t,c+x,b-50,86,10,0);for(let j=b-138;j<b-50;j++)for(let i=-9;i<10;i++)t.sobe(c+x+i,j,1);}
  // gelo atrás
  for(const [x,h,w,q] of [[-22,58,14,-.18],[22,54,14,.2],[0,72,18,0]])for(let k=0;k<h;k++){const a=(k<h*.72?1:(1-(k-h*.72)/(h*.28)))*w/2;for(let i=-a;i<a;i++)t.px(c+x+q*k+i,b-46-k,M.azul_gelo,(i<-a*.3?1:i<a*.35?2:4)+(k%17===3?-1:0));}
  for(const x of [-70,70])coluna(t,c+x,b-32,102,13,1,x);
  // anel e friso
  EL(top+4,86,15,M.marmore,(u,v)=>v>.1?4:5);EL(top,86,15,M.marmore,(u,v,i,j)=>u<-.3?0:u>.6?3:1);for(let i=-84;i<=84;i++){const y=top+Math.sqrt(Math.max(0,1-(i/86)**2))*15;for(let k=0;k<11;k++)t.px(c+i,y+k,M.marmore,(k<2?0:k>8?4:2)+(i>40?1:0)+(k>2&&k<8&&((i+90)%12)<2?2:0));if((i+90)%24===8)FL.push([c+i,y+6,(i+90)%48===8?AZ:BR,1]);}
  // cúpula com gomos e neve
  for(let y=0;y<62;y++){const a=78*Math.sqrt(1-(y/64)**2);for(let i=-Math.round(a);i<=a;i++){const u=i/a,g=Math.abs(Math.sin(u*Math.PI*3.0));t.px(c+i,top-1-y,y>36+ruido(i+90,3,8,2)*16?M.neve:M.marmore,(u<-.55?2:u<.05?1:u<.5?2:u<.8?3:4)+(g<.16?1:0)-(y>36?1:0)+(y<3?1:0));}}
  t.cx(c-5,top-72,10,10,M.marmore,(i,j)=>j<2?0:i>6?4:1);for(let k=0;k<24;k++){const a=5*(1-Math.abs(k-9)/15);for(let i=-a;i<a;i++)t.px(c+i,top-72-k,M.azul_gelo,i<-a*.3?0:i<a*.4?1:3);}
  // flores ao pé
  for(let i=0;i<26;i++){const u=-1+i/12.5,x=c+u*90,y=b-26+Math.sqrt(Math.max(0,1-u*u))*25-2;if(Math.abs(u)<.3)continue;mato(t,Math.round(x-6),Math.round(x+7),Math.round(y+7),9,i);FL.push([x,y-hash(i,3)*5,i%3===0?M.azul_gelo:i%3===1?BR:AZ,2]);}
  t.luzes.push({x:c,y:b-80,r:120,k:.35});t.selout();abre(t);guarda("jcoreto",t,c-84,b,{novo:[7,2],chao:[c,92,9],ex:{light:"b"}});}
/* retratos da galeria: a família com dois rostos riscados, e o Líder com a filha no ombro */
{const moldura=(n,f)=>{const W=44,H=42,t=novo(W,H),b=t.b,y=b-38;t.cx(2,y,36,34,M.ouro,(i,j)=>i<1||j<1?0:i>34||j>32?5:(i<3||j<3?1:3));t.cx(5,y+3,30,28,M.marinho,(i,j)=>4+(j>18?1:0)-(Math.hypot(i-15,j-10)<11?1:0));f(t,2,y);t.selout();guarda(n,t,8,b,{novo:[1,1],ex:{wall:1}});},
 gente=(t,x,y,r,cab,rou,o={})=>{const w=r+2;for(let j=0;j<12;j++)for(let i=-w-Math.min(2,j>>1);i<=w+Math.min(2,j>>1);i++)if(y+r+j<o.chao)t.px(x+i,y+r+j,rou,i<-1?1:i>2?3:2);for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.hypot(i,j)<=r+.3)t.px(x+i,y+j,M.reboco_rosa,i>1?2:1);for(let j=-r-1;j<=(o.longo?r+5:0);j++)for(let i=-r-1;i<=r+1;i++)if(Math.hypot(i,Math.min(j,0))<=r+1.3&&(j<-r*.3||Math.abs(i)>r-.5))t.px(x+i,y+j,cab,i<0?1:3);if(o.coroa)for(const i of [-2,0,2])for(let k=0;k<(i?2:3);k++)t.px(x+i,y-r-2-k,M.azul_gelo,1);if(o.risco)for(let k=-r-1;k<=r+1;k++){t.px(x+k,y+k,M.obsidiana,5);t.px(x+k,y-k,M.obsidiana,5);t.px(x+k+1,y+k,M.gelo,1);}};
 moldura("frretrato",(t,x,y)=>{gente(t,x+12,y+12,4,M.neve,M.gelo,{longo:1,coroa:1,chao:y+31});gente(t,x+25,y+11,4,M.tronco,M.toldo_verm,{chao:y+31,risco:1});gente(t,x+18,y+22,2,M.neve,M.toldo_creme,{chao:y+31,risco:1});});
 moldura("frlider",(t,x,y)=>{gente(t,x+17,y+15,5,M.ferro,M.marinho,{chao:y+31});gente(t,x+27,y+9,3,M.neve,M.gelo,{longo:1,chao:y+18});});}
/* árvore branca do jardim */
for(const k of [0,1]){const t=novo(92,104),b=t.b,c=46;for(let y=0;y<44;y++){const w=5-y*.05;for(let i=-w;i<w;i++)t.px(c+i+Math.sin(y*.12+k)*2,b-1-y,M.marmore,(i<-1?2:i<2?3:5)+(hash(i,y>>2,k)>.8?1:0));}
  const P=[[0,-62,26],[-20,-50,18],[20,-52,19],[-8,-78,18],[12,-76,17]];for(let j=0;j<100;j++)for(let i=0;i<92;i++){let d=9,q=0;P.forEach(([x,y,r],z)=>{const v=Math.hypot(i-c-x,(j-b-y)*1.15)/r+(ruido(i,j,5,9+k)-.5)*.34;if(v<d){d=v;q=z;}});if(d>1)continue;const [x,y,r]=P[q],l=-(i-c-x)/r*.6-(j-b-y)/r*.8+(ruido(i,j,4,3)-.5)*.9;t.px(i,j,k&&hash(i>>1,j>>1,2)>.8?M.azul_gelo:M.neve,l>.5?0:l>.1?1:l>-.35?2:l>-.75?3:4);}
  t.selout();guarda("jarvore"+k,t,c-12,b,{novo:[1,1],chao:[c,20,5]});}
};
