/* Equipe Balance em volume: a fortaleza (uma por região, com a pedra e o telhado do lugar), a forja de Dark Ball, a jaula, o marco e a grade.
   Mesmas medidas e luz das construções de andar.cjs. O estige é o líquido do rio que alimenta as Dark Balls: acende sozinho. */
module.exports=({guarda})=>{const {nova}=require("./base.cjs");
nova("estige",["#e6bcff","#b476f8","#8a48e0","#6632b8","#46228a","#2e1860","#1c0f40"]);nova("pedra_bal",["#a09cb4","#747088","#54506a","#3e3a54","#2c2942","#201d32","#151222"]);nova("ouro_bal",["#fff0b0","#eac462","#c0923e","#8c642e","#5e4228","#3e2c26","#281c20"]);
const O=require("./obra.cjs"),{Vol}=require("./vol.cjs"),{M,hash,ruido,lim,pont,PI,kit,monte,bola,parede,telha,so,piso,arco}=O,G=24,RX=[168,96,255],ROXO=[.72,.42,1];
const LUZP=M.estige;
const ergue=(n,{fw,fd,c,w,h,oy=h-60,nl=24,lz=.5,ex=null,fo=0},f)=>{const v=new Vol(w,h,w/2,oy,1);v.acesos=new Set([LUZP]);f(v);const t=v.render(),ax=Math.round(w/2-c*G),ay=oy+2;guarda(n,t,ax,ay,{predio:fo?undefined:[ax,fw*G],...(fo?{chao:[w/2,fo,6]}:{}),nl,lz,lc:ROXO,ex:ex||{},novo:[fw,fd]});};
/* corrente: elos alternados */
const corrente=(v,x,y,z0,z1,m=M.ferro)=>{for(let z=z0,k=0;z<z1;z+=5,k++)k&1?v.caixa(x,y,z,1.6,4,6,so(m,1)):v.caixa(x,y,z,4,1.6,6,so(m,2));};
/* Dark Ball: preta, com o aro e o botão acesos */
const esfera=(v,x,y,z,R)=>{const P=[];for(let i=0;i<=14;i++){const a=-PI/2+i/14*PI;P.push([Math.max(.01,R*Math.cos(a)),z+R*Math.sin(a)]);}v.torno(x,y,P,(u,w)=>{const q=w-R*PI/2;return Math.abs(q)<R*.07?[LUZP,0]:Math.abs(q)<R*.17?[M.ouro_bal,1]:[q>0?M.pedra_bal:M.noite,q>0?4:3];},26);v.disco(0,0,-99,0,so(M.ferro,1));v.em(x,y,0,0,()=>{v.face([-R*.3,R*.97,z-R*.3],[1,0,0],[0,0,1],[0,0,R*.6,R*.6],(u,w)=>{const d=Math.hypot(u-R*.3,w-R*.3);return d<R*.15?[LUZP,0]:d<R*.30?[M.ouro_bal,d<R*.22?1:3]:null;},[0,1,0]);});v.luz([x,y+R,z],R*2.6,.9,RX);};
/* a marca da equipe: travessão torto, fio e prumo */
const prumo=(u,q,k=1)=>{/* u,q a partir do centro, q para cima */const T=u*.14;if(Math.abs(q-10*k-T)<1.3*k&&Math.abs(u)<15*k)return 1;if(Math.abs(u)<.8*k&&q>-6*k&&q<14*k)return 2;for(const s of [-1,1])if(Math.abs(u-s*14*k)<.7*k&&q<10*k+T&&q>(3+s*2)*k||Math.abs(u-s*14*k)<4*k&&Math.abs(q-(3+s*2)*k)<.9*k)return 2;if(q<-4*k&&q>-18*k&&Math.abs(u)<(q>-9*k?4.4*k:4.4*k*(q+18*k)/(9*k)))return u<0?1:3;return 0;};
function forte(nome,{par,tel,orn=M.ouro_bal,pb=2,neve=0,hera=0,extra}){ergue(nome,{fw:15,fd:5,c:7,w:520,h:640,oy:566,nl:26,ex:{door:6,dw:2}},v=>{const o=kit(v,{par,tel,orn,luz:LUZP,c:RX,pb,neve}),j=(p,l,z,h)=>({p,l,z,h,m:LUZP,cu:1.5,f:orn}),pd=(x={})=>parede(par,{b:pb,bw:17,bh:9,hera,...x});
  /* embasamento largo, com o rio preso em canaletas */
  v.caixa(0,-96,0,344,196,14,pd({fx:[[11,3,orn]]}),piso(par,2,3,12));for(const s of [-1,1]){v.caixa(s*112,2.4,2,92,1,7,()=>[LUZP,1]);v.luz([s*112,6,6],46,.5,RX);}
  /* corpo de trás, alas e arcobotantes */
  o.nave(0,-116,14,158,120,120,58,{jan:[j(26.3,10,70,36),j(26.3,10,16,36)]});for(const s of [-1,1]){v.caixa(s*110,-104,14,66,136,66,pd({jan:[j(22.7,10,18,34)],fx:[[57,4,orn]]}),telha(tel,{b:2,neve}));for(let k=0;k<4;k++){const y=-46-k*36;v.em(s*78,y,0,s>0?0:PI,()=>v.viga(Array.from({length:9},(_,i)=>{const q=i/8;return [q*56,132-46*q*q,11-q*2];}),7,so(par,pb-1)));v.caixa(s*139,y,14,9,11,92,so(par,pb));o.cone(s*139,y,106,7,24,{n:4,a0:PI/4,reto:1});}}
  /* torre-fiel: o eixo da balança */
  v.torno(0,-112,[[46,110],[44,196],[52,203],[52,211]],pd({jan:[j(23,10,26,48)],fx:[[90,4,orn]]}),8,{fac:1,a0:PI/8});for(let k=0;k<8;k++)v.em(0,-112,0,PI/8+k*PI/4,()=>{v.caixa(47,0,110,11,8,98,so(par,pb));o.cone(48,0,208,7,30,{n:6});});
  v.torno(0,-112,[[36,211],[32,292],[39,298],[39,305]],pd({jan:[j(16.5,8,22,44)],fx:[[84,4,orn]]}),8,{fac:1,a0:PI/8});v.luz([0,-76,250],64,.6,RX);
  /* travessão de ouro, torto: um prato pesa mais */
  const IN=.17,zc=330,X=136;v.torno(0,-112,[[24,305],[18,322],[18,340],[22,346]],so(orn,2),8,{fac:1,a0:PI/8});o.cone(0,-112,346,27,112,{n:8,a0:PI/8});
  v.em(0,-92,0,0,()=>{const P=[];for(let k=-10;k<=10;k++){const q=k/10;P.push([q*X,zc+q*X*IN+(1-q*q)*12,15-Math.abs(q)*7]);}v.viga(P,9,(u,w)=>[orn,Math.abs(w)>.72?(w>0?1:3):(Math.floor(u/12)&1)?2:1],()=>[orn,1]);v.face([-17,5.2,zc-6],[1,0,0],[0,0,1],[0,0,34,34],(u,q)=>{const d=Math.hypot(u-17,q-17);return d>16?null:d>12.5?[orn,0]:d>11?[orn,4]:d<4.5?[LUZP,0]:[M.pedra_bal,4];},[0,1,0]);v.luz([0,8,zc+11],44,.7,RX);
    for(const s of [-1,1]){const zt=zc+s*X*IN-2,zp=s<0?178:222;bola(v,s*X,0,zt+4,7,so(orn,1),1,10);
      for(const q of [-1,0,1])v.em(s*X,0,0,0,()=>{const n=Math.ceil((zt-zp)/6);for(let k=0;k<n;k++){const a=k/n,r=(1-a)*q*27;v.caixa(r,q?0:12*(1-a),zp+(zt-zp)*a,k&1?2:4,k&1?4:2,7,so(M.ferro,k&1?1:2));}});
      v.torno(s*X,0,[[4,zp-15],[22,zp-9],[31,zp],[33,zp+4]],(u,w)=>[orn,w>28?1:(Math.floor(u/8)&1)?2:3],24);v.disco(s*X,0,zp+3,31,so(M.pedra_bal,4),24);if(s<0)esfera(v,s*X,0,zp+26,25);else for(const [dx,h,r,g] of [[0,40,9,0],[-13,24,7,-.4],[13,27,7,.35],[-5,18,5,-.2],[7,16,5,.2]])v.torno(s*X+dx,g*10,[[r*.7,zp+2],[r,zp+h*.55],[0,zp+h]],(u,w,i)=>[M.gelo,i%3===0?0:i%3===1?1:3],6,{fac:1});}});
  /* torres da frente: a da esquerda, mais baixa e mais larga, carrega o peso */
  for(const s of [-1,1]){const x=s*150,y=-32,h=s<0?142:166,a=s<0?64:92;v.caixa(x,y,0,54,54,h,pd({jan:[j(54,13,h-60,38),j(54,13,24,38)],fx:[[h*.5-4,4,orn],[h-8,5,orn]]}));for(const p of [-1,1])for(const q of [-1,1]){v.caixa(x+p*25,y+q*25,0,10,10,h+6,so(par,pb-1));o.cone(x+p*25,y+q*25,h+6,8,30,{n:6});}o.cone(x,y,h,37,a,{n:8,a0:PI/8});v.luz([x,y+30,h-40],62,.6,RX);o.torre(s*150,-176,0,19,s<0?150:176,{alt:84});}
  /* fachada: portal fundo, rosácea com o prumo, estandartes */
  v.caixa(0,-20,0,108,38,158,(u,q)=>{const x=u-54,z=q-122,a=Math.hypot(x,z);if(a<31){if(a>27)return [orn,1];if(a>25)return [orn,4];const p=prumo(x,z+1,1.25);if(p)return [orn,p-1];const g=(Math.atan2(z,x)/PI*6+12)%1;return g<.07||Math.abs(a-16)<.8?[M.pedra_bal,5]:[LUZP,a<16?2:1+((Math.atan2(z,x)/PI*6+12|0)&1)];}
    const e=Math.abs(x);for(let k=0;k<5;k++){if(e<arco(q,90-k*6,37-k*4,1.5))continue;if(e<arco(q,94-k*6,40-k*4,1.5))return [k%2?orn:par,k%2?2:pb-1];}if(e<arco(q,64,20,1.5))return [M.ferro,e<.8?6:(q|0)%16<2?1:(u|0)%7===0?5:e>17?4:3];return pd()(u,q);});
  v.duas(0,-20,158,108,38,52,telha(tel,{neve}),pd(),3);o.fin(0,-1,208,26);v.luz([0,8,24],80,.5,RX);v.luz([0,2,122],70,.7,RX);for(const s of [-1,1])for(const z of [42,18])v.luz([s*33,8,z+14],1,0,RX);
  for(const s of [-1,1]){v.caixa(s*59,-12,0,14,22,170,so(par,pb-1));o.cone(s*59,-12,170,10,42,{n:6});v.caixa(s*37,6,26,7,7,3,so(orn,2));v.torno(s*37,6,[[2,29],[5,35],[3.4,41],[0,50]],so(LUZP,0),8);v.luz([s*37,11,40],36,.8,RX);
    v.face([s*93-13,-26,118],[1,0,0],[0,0,-1],[0,0,26,86],(u,q)=>{if(q<3)return [orn,q<1.5?0:2];if(u<2.4||u>23.6)return [orn,u<2?1:3];const p=prumo(u-13,38-q,.72);return p?[orn,p-1]:[M.sangue,u<7?3:u>19?5:4];},[0,1,0],{dentro:(u,q)=>q<74||Math.abs(u-13)<(86-q)*1.1});v.caixa(s*93,-27.5,64,33,1,2,so(M.ferro,2));}
  o.escada(0,0,10,76,3,3.4,5,par);extra?.(v,o,par);});}
const MUS=(u,w)=>[M.folha,2];
const gar=(v,L,m,t=0)=>{for(const [x,y,h,r] of L)v.torno(x,y,[[r,0],[r*.8,h*.5],[0,h]],(u,w,i)=>[m,i%3===0?0:i%3===1?2:3],6,{fac:1});};
forte("bal_sylphora",{par:M.pedra_bal,tel:M.pinho_esc,hera:.006,extra:v=>{for(const [x,y,r] of [[-176,4,13],[-164,10,9],[178,2,12],[166,10,8],[-90,8,8],[88,9,8]])bola(v,x,y,r*.6,r,(u,w)=>[M.folha,hash(u/2|0,w/2|0,3)>.6?2:hash(u/2|0,w/2|0,3)<.3?4:3],.8,9);}});
forte("bal_nerona",{par:M.marinho,tel:M.noite,pb:3,extra:v=>{for(const [x,y,r] of [[-178,4,10],[180,2,11],[-168,9,7]])gar(v,[[x,y,r*2.6,r*.5],[x+8,y+2,r*1.8,r*.4]],M.coral);}});
forte("bal_altamuralha",{par:M.obsidiana,tel:M.rocha_verm,pb:3,extra:v=>{for(const [x,y,r] of [[-178,0,18],[180,-2,20],[-166,10,10]])monte(v,x,y,0,r,r*1.4,{m:M.rocha,neve:2,nA:10,nT:4,sd:x|0,p:.8,rug:.2});}});
forte("bal_frostrine",{par:M.gelo_pedra,tel:M.noite,pb:3,neve:.36,extra:v=>gar(v,[[-178,4,44,8],[-168,10,26,6],[180,2,50,9],[170,10,24,6],[-92,8,20,5],[90,8,22,5]],M.azul_gelo)});
forte("bal_aelora",{par:M.ruina,tel:M.noite,pb:2});
forte("bal_typhon",{par:M.rocha_preta,tel:M.rocha_verm,pb:2,extra:v=>{for(const s of [-1,1]){v.caixa(s*92,6,0,10,10,12,so(M.ferro,2));v.torno(s*92,6,[[7,12],[9,17],[5,26],[0,36]],so(M.brasa,1),8);}}});
forte("bal_lethe",{par:M.adobe,tel:M.bronze,pb:4});
forte("bal_neoastra",{par:M.aco_f,tel:M.vidro_esc,pb:4});
/* ---------- a forja de Dark Ball: cilindro de vidro com o rio dentro; quebrada, apaga ---------- */
for(const q of [0,1])ergue(q?"bal_forja1":"bal_forja",{fw:3,fd:2,c:1.5,w:130,h:190,oy:150,fo:40,lz:.5,ex:q?{}:{light:"v"}},v=>{const F=M.ferro,OR=M.ouro_bal;v.torno(0,-22,[[36,0],[36,12],[31,16],[31,24]],(u,w)=>[F,w<3?4:w>12&&w<15?1:(u/8|0)&1?2:3],8,{fac:1,a0:PI/8});v.disco(0,-22,24,31,so(F,2),8,PI/8);
  v.torno(0,-22,[[23,24],[23,84]],(u,w,i)=>{const n=ruido(u+60,w*1.3+20,9,7);if(w<2||w>57)return [OR,1];if(q){const r=Math.abs((u*1.7+w*.9+ruido(u,w,5,3)*14)%31-15);return r<1.1?[M.vidro,0]:[M.noite,n>.6?4:5];}return [LUZP,n>.66?0:n>.45?1:n>.3?2:3];},20);
  if(!q){v.face([-13,2,40],[1,0,0],[0,0,1],[0,0,26,26],(u,w)=>{const x=u-13,z=w-13,d=Math.hypot(x,z);return d>13?null:d>12?[M.noite,6]:Math.abs(z)<1.3&&d>3?[LUZP,0]:d<2.4?[LUZP,0]:d<4.4?[OR,1]:[M.noite,x+z*-1<-7?3:z>0?4:5];},[0,1,0]);v.luz([0,4,54],80,1,RX);}
  v.torno(0,-22,[[31,84],[31,92],[22,98],[18,108],[10,112]],(u,w)=>[F,w<2?1:(u/8|0)&1?2:3],8,{fac:1,a0:PI/8,tampa:so(F,1)});for(let k=0;k<4;k++)v.em(0,-22,0,PI/4+k*PI/2,()=>v.caixa(29,0,16,5,5,72,so(OR,k<2?2:1)));
  for(const s of [-1,1])v.em(s*30,-26,0,0,()=>v.viga([[0,10,7],[s*12,26,7],[s*13,70,6],[s*2,98,6]].map(p=>p),7,so(F,2)));v.caixa(0,12,4,24,3,13,(u,w)=>u>3&&u<21&&w>3&&w<10?[q?M.sangue:LUZP,((u/4|0)&1)?1:3]:[F,1]);});
/* ---------- coluna e tocha do rio ---------- */
ergue("bal_pilar",{fw:1,fd:1,c:.5,w:70,h:170,oy:140,fo:15,lz:.3},v=>{const P=M.pedra_bal,X=M.ouro_bal;v.caixa(0,-10,0,24,20,7,so(P,2),so(P,1));v.torno(0,-10,[[10,7],[8,14],[7.6,74],[10,80]],(u,w)=>[P,((u%4)+4)%4<1.1?4:2],8,{fac:1,a0:PI/8});for(const z of [16,70])v.torno(0,-10,[[9.4,z],[9.4,z+4]],so(X,2),8,{fac:1,a0:PI/8});v.caixa(0,-10,80,24,20,8,so(P,2),so(P,1));v.caixa(0,-10,88,28,24,4,so(P,1),so(P,0));v.face([-5,.3,79],[1,0,0],[0,0,1],[0,0,10,10],(u,w)=>Math.abs(u-5)+Math.abs(w-5)<4?[LUZP,1]:null,[0,1,0]);});
ergue("bal_tocha",{fw:1,fd:1,c:.5,w:60,h:110,oy:84,fo:11,lz:.8,ex:{light:"v"}},v=>{const F=M.ferro;v.torno(0,-9,[[8,0],[7,3],[2.4,6],[2,30],[3,33],[9,38],[10,43]],(u,w)=>[F,w<4?3:w>36?1:2],10);v.disco(0,-9,42,9,so(M.estige,2),10);v.torno(0,-9,[[7,42],[8,47],[5,55],[2,62],[0,68]],(u,w)=>[LUZP,w>18?1:ruido(u+20,w+20,4,3)>.5?0:1],9);v.luz([0,-2,52],44,1,RX);});
/* ---------- jaula ---------- */
for(const q of [0,1])ergue(q?"bal_jaula1":"bal_jaula",{fw:2,fd:1,c:1,w:90,h:120,oy:92,fo:26,lz:.3},v=>{const F=M.ferro;v.caixa(0,-13,0,48,28,7,so(F,3),so(M.noite,3));v.caixa(0,-13,50,48,28,7,so(F,2),so(F,2));v.caixa(0,-13,57,30,16,4,so(M.ouro_bal,2));for(let k=0;k<7;k++){const x=-21+k*7;if(q&&k>1&&k<5){v.caixa(x,0,43,2.4,2.4,7,so(F,1));continue;}v.caixa(x,0,7,2.4,2.4,43,so(F,1));}for(let k=0;k<7;k++)v.caixa(-21+k*7,-25,7,2.4,2.4,43,so(F,4));for(const s of [-1,1])for(const y of [-8,-17])v.caixa(s*22.5,y,7,2.4,2.4,43,so(F,2));if(!q)v.caixa(0,2,24,9,3,10,(u,w)=>Math.abs(u-4.5)<1&&w>2&&w<6?[M.noite,6]:[M.ouro_bal,1]);});
/* ---------- marco escondido: agulha de pedra com o prumo ---------- */
ergue("bal_marco",{fw:1,fd:1,c:.5,w:70,h:130,oy:100,fo:17,lz:.5},v=>{const P=M.pedra_bal;v.caixa(0,-9,0,30,24,5,so(P,2),so(P,1));v.caixa(0,-9,5,24,18,4,so(P,1),so(P,1));v.torno(0,-9,[[12,9],[8.5,52],[0,68]],parede(P,{b:2,bw:12,bh:8}),4,{fac:1,a0:PI/4});v.face([-13,.2,14],[1,0,0],[0,0,1],[0,0,26,28],(u,q)=>{const p=prumo(u-13,q-15,.55);return p?[M.ouro_bal,p-1]:null;},[0,.97,.1]);v.torno(0,-9,[[0,70],[3.6,76],[0,84]],so(LUZP,0),6,{fac:1});v.luz([0,0,76],40,.9,RX);});
/* ---------- grade da sala do chefe (duas casas) ---------- */
ergue("bal_grade",{fw:2,fd:1,c:1,w:90,h:130,oy:100,fo:0,lz:.4},v=>{const F=M.ferro,P=M.pedra_bal;v.caixa(0,-4,58,50,10,10,parede(P,{b:2,bw:12,bh:6}),so(P,1));for(let k=0;k<8;k++){v.caixa(-21+k*6,-2,0,2.6,2.6,58,so(F,1));}for(const z of [14,40])v.caixa(0,0,z,48,2.6,4,so(F,2));v.face([-11,2.4,20],[1,0,0],[0,0,1],[0,0,22,22],(u,w)=>{const d=Math.hypot(u-11,w-11);return d>11?null:d>8?[M.ouro_bal,1]:d<3?[LUZP,0]:[P,4];},[0,1,0]);v.luz([0,6,31],34,.7,RX);});
};
