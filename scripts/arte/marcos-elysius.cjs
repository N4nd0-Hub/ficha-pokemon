/* marcos de Helikon em volume */
const O=require("./obra.cjs"),{Vol}=require("./vol.cjs"),{M,hash,ruido,lim,pont,PI,AZU,QUE,ROS,AMB,nova,kit,monte,bola,parede,telha,so,piso,arco,spr}=O,F={};
/* ===== Sylphora: a Grande Árvore com o palácio nas raízes ===== */
const copa=F.copa=(v,{dz=0,larg=1}={})=>{const o=kit(v,{par:M.lilas_p,tel:M.purpura});const TR=M.tronco;
  const casca=(u,w)=>{const q=ruido(u+300,w*.16+50,7,4),k=ruido(u+300,w*.4,3,5);return [TR,q>.64?4:q>.54?3:q<.34?1:2+(k>.7?1:0)];};
  /* tronco torcido e raízes */
  v.malha((s,t)=>{const a=s*2*PI,r=(58+16*(1-t)**3*3.2)*(1+.16*Math.sin(a*5+t*2.2)*(1-t*.5))*(1-.22*Math.sin(t*PI*.8));return [Math.cos(a)*r+Math.sin(t*2.6)*12,Math.sin(a)*r-26,t*(330+dz)];},36,16,(s,t)=>casca(s*360,t*330));
  for(let k=0;k<11;k++){const a=k/11*2*PI+.2,L=(120+hash(k,1,3)*70)*(dz&&Math.sin(a)>.3?.45:1),e=.5-hash(k,2,3);v.malha((s,t)=>{const q=t,g=(25*(1-q)+4),an=s*2*PI,d=46+q*L,z=Math.max(0,62*(1-q)**2.6),aa=a+e*q*q*1.1;return [Math.cos(aa)*d-Math.sin(aa)*Math.cos(an)*g,Math.sin(aa)*d-26+Math.cos(aa)*Math.cos(an)*g,z+Math.sin(an)*g*.8];},10,9,(s,t)=>casca(s*70+k*40,t*200),{fora:-1,dupla:1});}
  /* galhos */
  const G=[[-.3,210,150],[.9,190,130],[2.1,200,140],[3.3,215,160],[4.4,180,150],[5.3,190,120]];for(const [a,L,h] of G)v.malha((s,t)=>{const g=(24*(1-t)+6),an=s*2*PI,d=20+t*L;return [Math.cos(a)*d-Math.sin(a)*Math.cos(an)*g+12,Math.sin(a)*d*.8-26+Math.cos(a)*Math.cos(an)*g,270+dz+h*Math.sqrt(t)+Math.sin(an)*g];},9,8,(s,t)=>casca(s*60,t*180),{fora:-1,dupla:1});
  /* copa: cachos, cada um com grão de folha */
  const fo=(sd,b)=>(u,w)=>{const c=Math.floor((u+400)/3.4),r=Math.floor((w+400)/2.6),q=hash(c+(r&1)*50,r,sd),k=ruido(u+400,w+400,7,sd+3);return [M.folha,lim(b+(q>.80?-1:q<.22?1:0)+(k>.64?-1:k<.34?1:0),0,5)];};
  const C=[];const NB=Math.round(30*larg);for(let k=0;k<NB;k++){const a=k*2.399,q=Math.sqrt((k+.5)/NB),R=q*200;C.push([Math.cos(a)*R*larg+10,Math.sin(a)*R*.74-30,420+dz+(1-q*q)*132+hash(k,1,8)*30,48+hash(k,2,8)*26]);}
  for(const [x,y,z,R] of C){bola(v,x,y,z,R*.9,fo(x|0,3),.74,10);for(let k=0;k<17;k++){const a=k*2.399+x,h=1-(k+.3)/17*1.45,q=Math.sqrt(1-h*h),rr=R*(.24+hash(k,x|0,4)*.17);bola(v,x+Math.cos(a)*q*R*.88,y+Math.sin(a)*q*R*.88,z+h*R*.70,rr,fo(k+(x|0),h>.5?1:h>0?1+(k&1):2),.72,7);}}
  /* cipós, lanternas e casinhas na copa */
  for(let k=0;k<22;k++){const a=k*.63,r=150+hash(k,3,2)*64,x=Math.cos(a)*r*larg,y=Math.sin(a)*r*.7-30,z=392+dz,l=40+hash(k,4,2)*78;v.caixa(x,y,z-l,1.6,1.6,l,so(M.folha,3));v.torno(x,y,[[1,z-l-9],[3.6,z-l-5],[1,z-l]],so(M.janela_luz,0),6);v.luz([x,y+4,z-l-4],26,.6,QUE);}
  /* deque em espiral no tronco com casinhas */
  if(!dz)for(let k=0;k<30;k++){const a=.2+k*.17,z=92+k*6.4;v.em(0,-26,0,a,()=>{v.caixa(78,0,z,40,15,5,so(M.madeira,2),so(M.madeira,1));v.caixa(97,0,z+5,2,2,10,so(M.madeira,1));if(k%3===0){v.caixa(78,0,z-16,3,3,16,so(M.madeira,3));}});}
  if(!dz)for(const [a,z] of [[.75,118],[1.9,160],[2.75,196]])v.em(0,-26,0,a,()=>v.em(82,0,0,-a-.2,()=>o.casa(0,8,z,30,24,18,0,{par:M.reboco,tel:M.purpura,al:18})));v.macio=new Set([M.folha]);};
F.arvore=(z=1)=>{const v=new Vol(700,860,350,740,z),o=kit(v,{par:M.lilas_p,tel:M.purpura});copa(v);
  /* palácio: entre as raízes, voltado para nós */
  const P=M.lilas_p,T=M.purpura,k2=kit(v,{par:P,tel:T});v.em(0,92,0,.20,()=>{k2.nave(0,0,0,150,66,64,40,{jan:[{p:18.7,l:7,z:30,h:22},{p:18.7,l:6,z:8,h:13}]});for(const x of [-52,52])k2.torre(x,-6,0,17,112,{alt:62});k2.torre(0,-18,0,26,146,{alt:84,jan:[{p:20,l:7,z:106,h:28}]});for(const x of [-26,26])k2.torre(x,8,40,10,78,{alt:44});for(const x of [-88,88])k2.torre(x,22,0,17,74,{alt:54});k2.muralha([[-88,30],[-26,48]],0,30,9,{});k2.muralha([[26,48],[88,30]],0,30,9,{});k2.portal(0,40,0,42,30,48,{al:28});k2.escada(0,55,8,40,4,2,5,M.pedra_clara);});
  return spr(v.render(),Math.round(350*z),Math.round(744*z),{w:430*z,d:120*z,cru:1});};
F.casco=(v,{y=0,R=118,H=310}={})=>{const P0=(x,a,z)=>[x,a+y,z];v.em(0,y,0,0,()=>{const volta=6.4,rf=t=>R*Math.pow(1-t,.82)*(1+.0),P=(s,t)=>{const a=s*2*PI,f=((t*volta+s)%1+1)%1,bar=.80+.27*Math.sin(Math.pow(f,.8)*PI),r=rf(t)*bar+2;return [Math.cos(a)*r+Math.sin(t*2.2)*16,Math.sin(a)*r,t*H];};
  v.malha(P,40,74,(s,t)=>{const f=((t*volta+s)%1+1)%1,a=s*40,c=((a%1)+1)%1;const lv=Math.floor(t*volta+s);if(f<.06||f>.965)return [M.coral,f<.03?4:3];if(f<.13)return [M.ouro,1];if(t<.86&&f>.40&&f<.64&&((a+lv*1.7)%5+5)%5<1.15){const q=((a+lv*1.7)%5+5)%5;return [q>.12&&q<1.03&&f>.43&&f<.61?M.janela_luz:M.ouro,q<.55?1:2];}const n=ruido(s*700,t*500,9,3);return [n>.66?M.rosa:M.toldo_creme,(c<.16?2:c<.34?0:1)+(f>.82?1:0)];});
  for(let k=0;k<30;k++){const t=.03+k*.029,s=(k*.385)%1,[x,y,z]=P(s,t),a=s*2*PI;if(t>.9)break;v.em(x,y,0,a,()=>v.viga([[-3,z,9],[10,z+3,6],[20,z+10,1]],6,so(M.toldo_creme,0)));}
  v.torno(Math.sin(2.2)*16,0,[[4,H-6],[7,H+6],[7,H+12],[0,H+26]],so(M.ouro,1),10);v.luz([12,6,H+10],70,.8,QUE);
  /* portal virado para a frente */
  v.malha((s,t)=>{const a=-PI*.12+s*PI*1.24,r=30+t*12;return [Math.cos(a)*r,R-2+t*22-Math.abs(Math.cos(a))*3,Math.max(0,Math.sin(a)*r*1.25)];},18,4,(s,t)=>t>.82?[M.ouro,1]:[M.rosa,((s*18%1)<.2?2:1)],{dupla:1});v.face([-28,R+4,0],[1,0,0],[0,0,1],[0,0,56,42],(u,w)=>Math.abs(u-28)<13&&w<33?[M.madeira,Math.abs(u-28)<.8?6:(u|0)%5===0?4:2]:[M.janela_luz,w<12?2:1],[0,1,0],{dentro:(u,w)=>Math.hypot((u-28)/28,w/41)<1});v.luz([0,R+10,22],80,.8,QUE);});};
/* ===== Nerona: a Grande Concha, torre em espiral no meio do mar ===== */
F.concha=(z=1)=>{const v=new Vol(560,640,280,500,z),o=kit(v,{par:M.pedra_clara,tel:M.coral});const H=310,R=118;
  /* recife e plataforma redonda */
  for(let k=0;k<15;k++){const a=k*.42+.1,R=150+hash(k,1,6)*26;if(Math.abs(Math.cos(a))<.45&&Math.sin(a)>0)continue;monte(v,Math.cos(a)*R,Math.sin(a)*R,-10,24+hash(k,2,6)*20,18+hash(k,3,6)*30,{m:M.rocha,neve:2,nA:12,nT:5,sd:k,p:.8,rug:.2});}v.torno(0,0,[[152,2],[152,12],[146,14]],parede(M.marmore,{b:1,bw:18,bh:6}),32);v.disco(0,0,14,146,(u,w)=>{const d=Math.hypot(u,w),a=Math.atan2(w,u);return d>138?[M.ouro,1]:d>116&&d<120?[M.toldo_azul,2]:[M.marmore,(Math.floor(a*9/PI+9)+Math.floor(d/19))&1?0:1];},32);
  /* concha: voltas empilhadas que afinam, com costelas e sulco da espiral */
  const volta=6.4,rf=t=>R*Math.pow(1-t,.82)*(1+.0),P=(s,t)=>{const a=s*2*PI,f=((t*volta+s)%1+1)%1,bar=.80+.27*Math.sin(Math.pow(f,.8)*PI),r=rf(t)*bar+2;return [Math.cos(a)*r+Math.sin(t*2.2)*16,Math.sin(a)*r,14+t*H];};
  v.malha(P,40,74,(s,t)=>{const f=((t*volta+s)%1+1)%1,a=s*40,c=((a%1)+1)%1;const lv=Math.floor(t*volta+s);if(f<.06||f>.965)return [M.coral,f<.03?4:3];if(f<.13)return [M.ouro,1];if(t<.86&&f>.40&&f<.64&&((a+lv*1.7)%5+5)%5<1.15){const q=((a+lv*1.7)%5+5)%5;return [q>.12&&q<1.03&&f>.43&&f<.61?M.janela_luz:M.ouro,q<.55?1:2];}const n=ruido(s*700,t*500,9,3);return [n>.66?M.rosa:M.toldo_creme,(c<.16?2:c<.34?0:1)+(f>.82?1:0)];});
  for(let k=0;k<30;k++){const t=.03+k*.029,s=(k*.385)%1,[x,y,z]=P(s,t),a=s*2*PI;if(t>.9)break;v.em(x,y,0,a,()=>v.viga([[-3,z,9],[10,z+3,6],[20,z+10,1]],6,so(M.toldo_creme,0)));}
  v.torno(Math.sin(2.2)*16,0,[[4,H+8],[7,H+20],[7,H+26],[0,H+40]],so(M.ouro,1),10);v.luz([12,6,H+24],70,.8,QUE);
  for(const [z,q] of [[70,.4],[150,1.6],[215,.9]])v.luz([Math.cos(q)*90,Math.sin(q)*90,z],60,.4,QUE);
  /* portal com a boca da concha, aberto para a ponte */
  v.em(0,0,0,.34,()=>{v.malha((s,t)=>{const a=-PI*.12+s*PI*1.24,r=44+t*16;return [Math.cos(a)*r,112+t*36-Math.abs(Math.cos(a))*4,14+Math.max(0,Math.sin(a)*r*1.15)];},18,4,(s,t)=>t>.82?[M.ouro,1]:[M.rosa,((s*18%1)<.2?2:1)],{dupla:1});v.face([-44,119,14],[1,0,0],[0,0,1],[0,0,88,54],(u,w)=>[M.janela_luz,Math.abs(u-44)<16?0:w<14?2:1],[0,1,0],{dentro:(u,w)=>Math.hypot((u-44)/44,w/52)<1});v.luz([0,130,40],110,.9,QUE);for(let k=0;k<5;k++)v.caixa(0,152+k*6,10-k*4,70+k*4,6,4,so(M.marmore,1),so(M.marmore,0));});
  /* corais, mastros e pérolas */
  for(const [x,y,h,m] of [[-128,44,46,M.coral],[-112,72,30,M.rosa],[126,40,50,M.purpura],[108,76,28,M.coral],[-118,-60,30,M.rosa],[134,-30,40,M.coral],[-140,-20,42,M.purpura]])for(let k=0;k<6;k++){const a=k*1.05,l=h*(.6+hash(k,x,2)*.5);v.em(x,y,0,a,()=>v.viga([[0,10,6],[l*.22,10+l*.5,5],[l*.34,10+l,3]],5,so(m,1)));}
  for(const x of [-88,88]){v.caixa(x,112,14,3,3,92,so(M.ferro,1));v.flamula(x,112,100,44,17,[.9,.1],(u,w)=>[M.toldo_azul,w<.2||w>.8?0:2],x);bola(v,x,112,110,5,so(M.ouro,1),1,8);}
  return spr(v.render(),Math.round(280*z),Math.round(504*z),{w:330*z,d:110*z,cru:1});};
/* ===== Altamuralha: a cidadela em anéis talhada na montanha ===== */
F.cidadela=(z=1)=>{const v=new Vol(820,860,410,640,z),PA=M.pedra_clara,o=kit(v,{par:PA,tel:M.telha}),RO=M.rocha;
  monte(v,20,-120,0,230,430,{m:RO,sd:7,neve:.66,nm:M.neve,rug:.30,esp:7,ly:.72,nA:56,nT:30});monte(v,-130,-120,0,130,230,{m:RO,sd:3,neve:.86,rug:.3,nA:36,nT:18});monte(v,170,-110,0,140,260,{m:RO,sd:9,neve:.82,rug:.3,nA:36,nT:18});
  /* três patamares: rocha, piso e muralha com torres */
  const anel=(R,ry,z0,z1,h,n,a0,a1,tr,jn)=>{const e=(a,k=1)=>[Math.cos(a)*R*k,Math.sin(a)*R*ry*k];v.malha((s,t)=>{const a=s*2*PI,q=1+.05*(ruido(Math.cos(a)*40+90,Math.sin(a)*40+t*30+90,9,R)-.5)*2+(1-t)*.07;return [Math.cos(a)*R*q,Math.sin(a)*R*ry*q,z0+(z1-z0)*t];},52,7,(s,t)=>{const q=ruido(s*900,t*(z1-z0),10,R),w=t*(z1-z0);return [RO,((w+q*9)%15<1.3&&q>.45?3:1)+(q>.64?1:q<.3?-1:0)];});
    v.face([0,0,z1],[1,0,0],[0,-1,0],[-R,-R*ry,R,R*ry],piso(M.calcamento,1,2,9),[0,0,1],{dentro:(u,w)=>(u/R)**2+(w/R/ry)**2<1});
    const P=[];for(let k=0;k<=n;k++)P.push(e(a0+(a1-a0)*k/n,.97));for(let k=0;k<n;k++)if(k!==jn)o.muralha([P[k],P[k+1]],z1-2,h,9,{par:PA,bw:16,bh:8});P.forEach(([x,y],k)=>{if(k%tr===0||k===jn||k===jn+1)o.torre(x,y,z1-4,k===jn||k===jn+1?15:13,h+22,{ameia:k%2,alt:k%2?0:46,tel:k===jn||k===jn+1?M.cobre:M.telha});});return P;};
  const bairro=(R0,R1,ry,z,n,sd,a0=.12,a1=PI-.12)=>{for(let k=0;k<n;k++){const a=a0+(a1-a0)*(k+.5)/n+(hash(k,1,sd)-.5)*.05,R=R0+(R1-R0)*hash(k,2,sd);if(Math.abs(a-PI/2-.02)<.10)continue;o.casa(Math.cos(a)*R,Math.sin(a)*R*ry,z,24+hash(k,3,sd)*9,17,21+hash(k,4,sd)*13,a-PI/2+(k%3-1)*.12,{par:[M.reboco,M.toldo_creme,M.pedra_clara][k%3],tel:[M.telha,M.telha,M.outono,M.cobre][k%4]});}};
  anel(262,.62,0,52,26,14,-.05,PI+.05,2,6);bairro(190,200,.62,64,13,3);bairro(216,232,.62,52,15,4);
  anel(182,.62,52,112,24,10,-.1,PI+.1,2,4);bairro(122,130,.62,124,8,5);bairro(146,156,.62,112,10,6);
  anel(112,.66,112,176,16,8,-.15,PI+.15,2,3);
  /* portões e rampas entre os anéis */
  for(const [R,ry,z,w,a] of [[262,.62,52,46,PI/2-.02],[182,.62,112,38,PI/2+.05],[112,.66,176,30,PI/2+.22]]){const x=Math.cos(a)*R*.97,y=Math.sin(a)*R*ry*.97;o.portal(x,y+1,z-3,w,14,w*1.15,{par:PA,orn:M.cobre});for(const s of [-1,1])v.caixa(x+s*w*.62,y+10,z+w*.35,7,1.2,w*.62,(u,q)=>[q<3?M.ouro:M.toldo_verm,u<1?1:2]);o.escada(x,y+8,z-2,w*.7,13,4,4.3,M.pedra_clara);}
  /* templo da cúpula no alto */
  v.caixa(0,-10,176,128,84,8,parede(M.marmore,{b:1}),piso(M.marmore,0,1,9));v.caixa(0,-20,184,104,58,46,parede(PA,{b:1,bw:16,bh:8,jan:[{p:20.8,l:8,z:12,h:24}]}));v.caixa(0,-20,230,110,64,6,()=>[M.marmore,1]);for(let k=0;k<8;k++)o.col(-49+k*14,18,184,3.4,46,M.marmore);v.caixa(0,17,230,108,12,5,()=>[M.ouro,2]);
  v.torno(0,-20,[[40,236],[40,262],[43,264],[43,268]],parede(M.marmore,{b:1,bw:15,bh:8,jan:[{p:16.7,l:7,z:5,h:17}]}),24);o.cupula(0,-20,268,41,M.cobre,{k:.94});v.torno(0,-20,[[9,304],[9,318],[12,320],[0,338]],(u,w)=>w>16?[M.ouro,1]:[M.marmore,1],10);v.flamula(0,-20,352,56,18,[.9,.1],(u,w)=>[M.toldo_verm,w<.2||w>.8?1:2]);
  for(const [x,y] of [[-66,-46],[66,-46],[-66,18],[66,18]])o.torre(x,y,176,12,y<0?92:66,{tel:M.cobre,alt:42});o.portal(0,24,184,26,10,34,{par:M.marmore});
  /* cachoeira que nasce no pico e desce pelos anéis */
  const ag=(u,w)=>[M.agua,(u%7<2?0:u%7<4?1:2)+(ruido(u*3,w*.3,4,3)>.7?-1:0)];const cai=(x,y,z0,z1,w)=>{v.face([x-w/2,y,z0],[1,0,0],[0,0,1],[0,0,w,z1-z0],ag,[0,1,0]);};
for(const [x,R,ry,z0,z1,w] of [[62,112,.66,112,178,15],[92,182,.62,52,114,19],[128,262,.62,0,54,24]]){const y=Math.sqrt(R*R-x*x)*ry;v.malha((s,t)=>[x+(s-.5)*w*(1.2-t*.2),(y*(1.15-t*.13))+4+Math.sin(s*PI)*3,z0+(z1-z0)*t],4,8,(s,t)=>ag(s*w,t*(z1-z0)),{dupla:1,fora:-1});for(let k=0;k<7;k++)bola(v,x+(k-3)*w*.2,y*1.16+6+k%2*3,z0+2,4+k%3,so(M.neve,0),.7,8);}
  for(let k=0;k<26;k++){const a=-.1+k*.132,R=276+hash(k,1,9)*34;if(Math.abs(a-PI/2)<.2)continue;v.torno(Math.cos(a)*R,Math.sin(a)*R*.64,[[1.5,0],[1.5,5],[9,6],[6,15],[7,15],[3,25],[0,36]],(u,w)=>[M.pinho,1+(hash(u/3|0,w/3|0,k)>.6?1:0)],7);}
  return spr(v.render(),Math.round(410*z),Math.round(644*z),{w:520*z,d:160*z,cru:1});};
/* ===== Frostrine: a catedral de gelo de Valeria ===== */
F.gelo=(z=1)=>{const v=new Vol(780,960,390,720,z),PA=M.gelo_p,TE=M.gelo_t,CI=M.azul_gelo,o=kit(v,{par:PA,tel:TE,orn:M.prata,neve:.16}),VI=M.janela_luz;v.ang=.42;
  /* esplanada de gelo */
  v.torno(0,0,[[262,-16],[250,4],[246,8]],(u,w)=>[M.gelo_p,(ruido(u,w*2,14,3)>.55?2:1)],40);v.disco(0,0,8,246,(u,w)=>{const q=ruido(u+400,w+400,26,4);return [M.neve,q>.62?2:q>.5?1:0];},40);
  const jn=(p,l,z,h,c=0)=>({p,l,z,h,m:c?CI:VI,cu:1.5}),T=8;
  /* nave comprida, transepto e alas */
  o.nave(0,-20,T,96,300,104,66,{bw:18,bh:10,jan:[jn(27.3,12,26,62),jn(27.3,8,8,11,1)],rosa:CI});o.nave(0,-36,T,250,82,104,62,{bw:18,bh:10,jan:[jn(25,11,26,62,1)],rosa:CI});
  for(const s of [-1,1]){v.caixa(s*68,20,T,40,220,54,parede(PA,{b:1,bw:18,bh:10,jan:[jn(27.5,10,12,32)]}),telha(TE,{neve:.3}));for(let k=0;k<7;k++){const y=-76+k*33;v.caixa(s*90,y,T,10,9,74,so(PA,1));o.cone(s*90,y,T+74,7,26,{n:6});v.em(s*48,y,0,s>0?0:PI,()=>v.viga(Array.from({length:9},(_,i)=>{const q=i/8;return [q*42,T+98-34*q*q,9-q*2];}),6,so(PA,1)));}}
  /* torre-mãe no cruzamento */
  const tb=(r,z,h,p,l,jh,pn)=>{const a0=PI/8;v.torno(0,-36,[[r,z],[r,z+h],[r+6,z+h+5],[r+6,z+h+12]],parede(PA,{b:1,bw:16,bh:9,jan:[jn(p,l,h*.22,jh)],fx:[[h+7,4,M.prata]]}),8,{fac:1,a0});for(let k=0;k<8;k++)v.em(0,-36,0,a0+k*PI/4,()=>{v.caixa(r+3,0,z,12,9,h*.95,so(PA,0));o.cone(r+4,0,z+h*.95,8,pn,{n:6});});v.luz([0,-36+r,z+h*.5],r*1.4,.45,QUE);};
  tb(50,T+98,132,19.2,10,80,44);v.torno(0,-36,[[56,T+241],[37,T+262]],telha(TE),8,{fac:1,a0:PI/8});tb(34,T+258,96,13,7.5,56,36);o.cone(0,-36,T+364,44,206,{n:8,a0:PI/8});v.anel(0,-36,T+452,40,2.6,so(CI,1),.5,.3,56,6);v.torno(0,-36,[[1,T+566],[7,T+580],[1,T+600]],so(CI,0),6);v.luz([0,-20,T+580],60,.8,AZU);
  /* torres gêmeas da frente, torres do coro */
  for(const s of [-1,1]){o.torre(s*58,128,T,23,186,{alt:112,jan:[{p:24,l:8,z:120,h:44,m:VI},{p:24,l:7,z:50,h:36,m:CI}],c:AZU});for(const q of [-1,1])o.torre(s*58+q*19,128+17,T+110,6,64,{alt:38,jan:[]});o.torre(s*130,-82,T,17,166,{alt:90});o.torre(s*130,12,T,15,128,{alt:74});o.torre(s*54,-176,T,18,196,{alt:100});o.torre(s*94,-160,T,13,130,{alt:72});}
  /* portal com frontão e escadaria */
  o.portal(0,134,T,62,16,92,{par:PA,orn:M.prata,al:44,luz:CI,c:AZU,k:.66});o.escada(0,142,T,66,3,3,6,M.gelo_p);
  /* muralha baixa de gelo e cristais */
  const C=[];for(let k=0;k<=12;k++){const a=PI/2+.42+k*(2*PI-.84)/12;C.push([Math.cos(a)*226,Math.sin(a)*226]);}o.muralha(C,T,30,10,{par:PA,bw:16});C.forEach(([x,y],k)=>o.torre(x,y,T,k%12===0?16:12,k%12===0?72:50,{alt:k%12===0?56:38}));
  for(let k=0;k<11;k++){const a=k*.57+.9,R=244+hash(k,1,4)*12;for(let q=0;q<5;q++){const b=q*1.3+k,h=34+hash(k,q,5)*58,g=7+hash(q,k,6)*6,x=Math.cos(a)*R+Math.cos(b)*14,y=Math.sin(a)*R+Math.sin(b)*14;v.malha((s,t)=>{const an=s*2*PI+k,gg=t<.7?g*(.8+t*.3):g*(1-(t-.7)/.3);return [x+Math.cos(b)*h*.28*t+Math.cos(an)*gg,y+Math.sin(b)*h*.28*t+Math.sin(an)*gg,h*t-4];},6,4,(s,t)=>[CI,t>.72?0:(s*6%1)<.14?0:t<.2?3:2]);}}
  return spr(v.render(),Math.round(390*z),Math.round(724*z),{w:500*z,d:180*z,cru:1});};
module.exports=F;
if(require.main===module)for(const n of process.argv.slice(2)){console.time(n);O.prova(F[n],0,0,`/tmp/env/${n}.png`,n==="concha"?[60,130,190]:[110,150,100]);console.timeEnd(n);}
