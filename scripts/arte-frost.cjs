/* Frostrine: castelo gigante, ruínas, icebergs, picos, mata de geada e o acampamento */
module.exports=Q=>{
const {S,M,P,OBJ,Tela,novo,guarda,torreR,redondo,copa,raiz,pedraN,hash,ruido,pont,blocos,telhas,lim,quinas,volume,G}=Q;
const LU=M.lume,LT=M.lume_t;
/* neve onde a silhueta olha para cima, e pingentes de gelo onde ela acaba */
function neva(t,q=.55,sd=1,prof=4,ping=0){const w=t.w,m=t.m,s=t.s,o=[];for(let y=1;y<t.h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!m[i]||m[i]===M.neve||m[i]===M.janela_luz)continue;let d=0;for(let k=1;k<=prof;k++)if(y-k<0||!m[i-w*k]){d=k;break;}if(d&&ruido(x,y,7,sd)>1-q-(prof-d)*.05)o.push([i,d]);}for(const [i,d] of o){m[i]=M.neve;s[i]=d<=1?0:d<=2?1:d<=3?2:3;}
  if(ping){const P2=[];for(let y=0;y<t.h-14;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i]&&m[i]!==M.neve&&!m[i+w]&&hash(x,y,sd)>1-ping)P2.push([x,y+1,3+hash(x,y,sd+1)*9|0]);}for(const [x,y,l] of P2)for(let j=0;j<l;j++)if(!m[(y+j)*w+x]||1)t.px(x,y+j,M.gelo,j<2?1:j<l-1?2:0);}}
/* ruína: corta o alto num perfil quebrado, abre buracos e apaga as janelas */
function arruina(t,{sd=1,corte=.4,b=t.b,topo,neve=.75}={}){const w=t.w,H=b-topo;for(let x=0;x<w;x++){const n=ruido(x,3,26,sd)*.6+ruido(x,9,9,sd)*.3+hash(x>>2,1,sd)*.1,c=topo+H*(corte*1.7*n);for(let y=0;y<c;y++){const i=y*w+x;t.m[i]=0;}}
  for(let y=topo|0;y<b-20;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!t.m[i])continue;const n=ruido(x,y,15,sd+4)*.7+ruido(x,y,5,sd+5)*.3,al=(b-y)/H;if(al>.38&&n>.70){t.m[i]=M.madeira;t.s[i]=n>.74?6:5;if((x+y*2)%19<3){t.s[i]=3;}}}
  for(let i=0;i<t.m.length;i++)if(t.m[i]===M.janela_luz){t.m[i]=M.vidro;t.s[i]=lim(t.s[i]+3,4,6);}else if(t.m[i]===M.flor){t.m[i]=M.neve;t.s[i]=2;}else if(t.m[i]===M.folha){t.m[i]=M.folha_fria;}
  // só fica o que está ligado ao chão
  const v=new Uint8Array(t.m.length),F=[];for(let x=0;x<w;x++){const i=(b-3)*w+x;if(t.m[i]){v[i]=1;F.push(i);}}while(F.length){const i=F.pop();for(const d of [1,-1,w,-w,w+1,w-1,-w+1,-w-1]){const k=i+d;if(k>=0&&k<v.length&&t.m[k]&&!v[k]){v[k]=1;F.push(k);}}}for(let i=0;i<v.length;i++)if(!v[i])t.m[i]=0;
  t.luzes=[];t.fumo=[];neva(t,neve,sd,5,.012);t.selout();}
const R0={vig:1,par:M.ruina,base:M.ruina,fr:M.tronco,pm:M.tronco,lite:0,cham:1,musgo:2};
[[5,2,2,"agua",M.ardosia,.34],[4,1,2,"empena",M.ardosia,.30],[5,1,2,"ala",M.ferro,.42],[4,1,1,"agua",M.ardosia,.34],[6,3,2,"ala",M.ardosia,.38],[3,1,3,"empena",M.ferro,.30],[5,3,1,"agua",M.ferro,.46],[4,2,2,"agua",M.ardosia,.55]].forEach(([fw,door,and,tipo,tel,corte],k)=>{Q.casa("ruina"+k,{...R0,fw,door,and,tipo,tel,sd:200+k*9,novo:1,vig:k%3===2?0:1,ped:k%3===2?1:0});const o=S["ruina"+k];let y0=0;while(y0<o.t.h&&!o.t.m.slice(y0*o.t.w,(y0+1)*o.t.w).some(Boolean))y0++;arruina(o.t,{sd:k*13+5,corte,b:o.ay,topo:y0});});
/* escombros */
for(let k=0;k<3;k++){const fw=k===2?2:1,t=novo(fw*24+14,34),b=t.b;for(let i=0;i<9+k*5;i++){const x=6+hash(i,1,k+3)*(fw*24-6),y=b-4-hash(i,2,k+3)*(10+k*3)*(1-Math.abs(x/(fw*12+7)-1)),w=5+hash(i,3,k)*8,h=4+hash(i,4,k)*5;t.cx(x,y,w,h,i%4===3?M.madeira:M.ruina,(a,c)=>c===0?0:a===0?1:c>h-2?5:a>w-2?4:2);}neva(t,.6,k+2,3);t.selout();guarda("escombro"+k,t,7,b,{novo:[fw,1],chao:[fw*12+8,fw*12,4]});}

/* ---------- janela gótica ---------- */
function ogiva(t,x,y,w,h,{fr=LU,luz=1,az=0}={}){const c=w/2,p=h*.34|0,ins=(i,j,e)=>{const u=Math.abs(i+.5-c);if(j>=p)return u<=c+e;const v=(p-j)/p;return u<=(c+e)*Math.sqrt(Math.max(0,1-v**1.7));};
  for(let j=-4;j<h+3;j++)for(let i=-4;i<w+4;i++)if(ins(i,j+ (j<0?0:0),j<p?3.2:3)&&(j>-1||ins(i,0,3)))t.px(x+i,y+j,fr,i<1||j<1?0:i>w-1?4:2);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!ins(i,j,0))continue;const ed=!ins(i-1,j,0)||!ins(i+1,j,0)||!ins(i,j-1,0),mt=w>8&&Math.abs(i+.5-c)<1||(j-p)%11===0&&j>=p||w>16&&(Math.abs(Math.abs(i+.5-c)-c/2)<.8);
    if(ed)t.px(x+i,y+j,fr,5);else if(mt)t.px(x+i,y+j,fr,4);else if(!luz)t.px(x+i,y+j,M.vidro,j<h*.3?5:4);else{const d=Math.hypot((i-c)/c,(j-h*.62)/h*1.5);t.px(x+i,y+j,az?M.neon_ciano:M.janela_luz,d<.45?0:d<.85?1:d<1.2?2:3);}}
  if(luz)t.luzes.push({x:x+c,y:y+h*.6,r:Math.max(34,h*.8),k:az?.25:.42});}
/* pináculo fino */
function agulha(t,x,y,w,h,m=LT){for(let j=0;j<h;j++){const f=j/h,a=w/2*(f*.86+f**5*.14)+.4;for(let i=-Math.ceil(a);i<a;i++){const u=i/a;t.px(x+i,y-h+j,m,(u<-.35?0:u<.15?1:u<.6?3:4)+((j%9)===8?1:0));}}t.cx(x-1,y-h-8,2,9,M.ouro,(i)=>i?3:0);t.cx(x-2,y-h-5,4,2,M.ouro,1);}
const parede=(t,x,y,w,h,m=LU,b=1,sd=3)=>{const f=blocos(18,9,b,sd);t.cx(x,y,w,h,m,(i,j)=>{const u=i/w;return f(i+x,j+y)+(ruido(i+x,j+y,30,7)>.62?1:0)+(u>.8+pont(i,j)*.12?1:u<.08?-1:0)+(j>h-10?1:0);});};
const faixa=(t,x,y,w,m=LU)=>{t.cx(x-4,y,w+8,7,m,(i,j)=>j===0?0:j===6?5:j===5?4:i>w*.86?2:1);for(let i=2;i<w;i+=14){t.cx(x+i,y+7,8,5,m,(a,c)=>c===4?5:a>5?4:2);}t.sombra(x,y+7,w,6,1);};
const contra=(t,x,y,w,h)=>{t.sombra(x+w,y+6,7,h-6,1);t.cx(x,y,w,h,LU,(i,j)=>(i<3?0:i>w-4?4:2)+(j%40===39?2:j%40===0?-1:0));t.cx(x-2,y-3,w+4,5,LU,(i,j)=>j===0?0:j===4?5:1);agulha(t,x+w/2,y-2,w+2,w*2.6|0);};
const rosacea=(t,x,y,r)=>{redondo(t,x,y,r,(X,Y,d,i,j)=>{const a=(Math.atan2(j,i)/Math.PI+1)*8,k=Math.abs((a%1)-.5),p=Math.abs(d-r*.42)<1.6||Math.abs(d-r*.74)<1.2||(k>.42&&d>r*.18)||d>r-6;t.px(X,Y,d>r-6?LU:p?LU:d<r*.18?M.janela_luz:d<r*.42?M.janela_luz:d<r*.74?M.neon_ciano:M.janela_luz,d>r-2?4:d>r-6?(i+j<0?0:3):p?4:d<r*.18?0:d<r*.42?2:d<r*.74?((a|0)%2?1:2):((a|0)%2?1:3));});t.luzes.push({x,y,r:r*2.2,k:.6});};

/* ============ O CASTELO: 40 casas de frente ============ */
{const t=novo(1160,1230),b=t.b-6,x0=100,W=960,c=x0+W/2;
  const fina=(x,y,w,h,alt,n=2,sd=1)=>{torreR(t,x,y,w,h,LU,{sd,cint:1,luz:0});for(let k=0;k<n;k++)ogiva(t,Math.round(x-w*.14),Math.round(y-h+24+k*h/(n+.4)),Math.max(6,w*.26|0),Math.max(16,h*.16|0),{luz:hash(k,sd,3)>.3?1:0,az:hash(k,sd,4)>.6?1:0});P.piramide(t,x,y-h,w+4,alt,LT,sd);};
  // agulhas do fundo
  for(const [x,h,w,a,s] of [[-420,330,34,110,1],[-352,420,30,130,2],[-286,520,40,150,3],[-214,470,30,140,4],[214,520,34,150,5],[286,430,30,130,6],[352,470,38,140,7],[424,350,30,120,8]])fina(c+x,b-120,w,h,a,3,s);
  // torre central: corpo, lanterna e a grande agulha
  fina(c-112,b-150,46,520,170,4,11);fina(c+112,b-150,46,520,170,4,12);
  const KX=c-96,KW=192,KH=640,KY=b-60-KH;parede(t,KX,KY,KW,KH,LU,0,9);for(const y of [0,150,300,440])faixa(t,KX,KY+y,KW);
  for(const y of [28,178])for(let k=0;k<5;k++)ogiva(t,KX+14+k*35,KY+y,22,104,{luz:1,az:y<100&&k%2?1:0});for(let k=0;k<4;k++)ogiva(t,KX+20+k*42,KY+326,26,90,{luz:1});
  for(const x of [KX-12,KX+KW-10])contra(t,x,KY-20,24,KH+10);
  P.telhado(t,KX+14,KY-54,KW-28,56,LT,{sd:5,musgo:2,hip:34});for(const x of [KX+20,KX+KW-44])P.empena(t,x,KY-2,26,24,20,LT,LU,3);
  torreR(t,c,KY-40,104,96,LU,{sd:21,cint:1});for(let k=0;k<4;k++)ogiva(t,c-44+k*23,KY-126,15,60,{luz:1});for(const q of [-54,54])agulha(t,c+q,KY-58,16,96);
  P.piramide(t,c,KY-136,112,250,LT,31);for(const q of [-30,30])P.furtada(t,c+q-12,KY-160,LT,LU,1);t.luzes.push({x:c,y:KY-90,r:150,k:.8});
  // ala oeste: casas-fortes em degraus
  const OX=x0+34,OW=c-96-OX;parede(t,OX,b-300,OW,300,LU,1,15);faixa(t,OX,b-300,OW);faixa(t,OX,b-170,OW);P.ameias(t,OX,b-300,OW,LU);for(let k=0;k<7;k++){ogiva(t,OX+20+k*42,b-278,18,78,{luz:hash(k,2)>.2?1:0});ogiva(t,OX+20+k*42,b-142,20,86,{luz:1});}
  for(let k=0;k<4;k++)contra(t,OX+48+k*84-7,b-262,16,262);P.telhado(t,OX+30,b-364,OW-70,58,LT,{sd:8,musgo:2,hip:24});for(let k=0;k<3;k++)P.furtada(t,OX+66+k*76,b-316,LT,LU,1);
  fina(OX+30,b-296,44,150,120,1,41);fina(OX+OW-46,b-296,50,210,130,2,42);
  // nave leste: telhado comprido e a rosácea
  const EX=c+96,EW=x0+W-34-EX;parede(t,EX,b-280,EW,280,LU,1,17);faixa(t,EX,b-280,EW);P.telhado(t,EX,b-380,EW-6,100,LT,{sd:14,musgo:2,hip:0});for(let k=0;k<5;k++){ogiva(t,EX+16+k*32,b-236,18,190,{luz:1,az:k%2});}for(let k=0;k<3;k++)contra(t,EX+40+k*64-8,b-256,16,256);
  {const X=EX+EW-150,w=150;t.sombra(X+w,b-270,8,260,1);parede(t,X,b-330,w,330,LU,0,19);P.empena(t,X,b-326,w,112,64,LT,LU,9);for(let j=0;j<106;j++)for(let i=0;i<w;i++){const u=Math.abs(i-w/2);if(j<112*(u/(w/2))+8)continue;t.px(X+i,b-438+j,LU,blocos(18,9,0,19)(i+X,j+b));}rosacea(t,X+w/2|0,b-296,52);faixa(t,X,b-226,w);for(let k=0;k<4;k++)ogiva(t,X+16+k*32,b-200,22,150,{luz:1});contra(t,X-10,b-360,18,360);contra(t,X+w-8,b-360,18,360);agulha(t,X+w/2,b-500,16,60);}
  // portal
  const PW=190;t.sombra(c+PW/2,b-280,12,276,1);parede(t,c-PW/2,b-290,PW,290,LU,0,23);P.empena(t,c-PW/2,b-286,PW,120,60,LT,LU,12);for(let j=0;j<116;j++)for(let i=0;i<PW;i++){const u=Math.abs(i-PW/2);if(j<120*(u/(PW/2))+8)continue;t.px(c-PW/2+i,b-406+j,LU,blocos(18,9,0,23)(i,j));}
  rosacea(t,c,b-258,44);faixa(t,c-PW/2,b-196,PW);for(const q of [-86,-62,48,72])ogiva(t,c+q-0,b-176,14,120,{luz:1,az:1});
  for(let r=0;r<4;r++){const w=104-r*13,h=150-r*13;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=Math.abs(i+.5-w/2),p=h*.42;const l=j>=p?w/2:w/2*Math.sqrt(Math.max(0,1-((p-j)/p)**1.6));if(u<=l)t.px(c-w/2+i,b-h+j,r===3?M.madeira:LU,r===3?(i%9===8?5:3)+(j%34<3?1:0):u>l-2?0:r%2?3:2);}}
  t.cx(c-1,b-108,2,108,M.madeira,6);for(const y of [84,52,20])t.cx(c-30,b-y,60,4,M.ferro,(i,j)=>j?5:2);for(const q of [-9,5])t.cx(c+q,b-48,4,8,M.ouro,(i,j)=>j===0?0:2);t.luzes.push({x:c,y:b-40,r:190,k:.8});
  for(const q of [-PW/2-8,PW/2-10])contra(t,c+q,b-330,20,330);for(const q of [-72,58])P.lanterna(t,c+q,b-70);
  // torres da frente
  for(const [x,h,a,s] of [[x0+22,330,170,61],[x0+W-22,360,180,62]]){torreR(t,x,b-4,76,h,LU,{sd:s,cint:1});for(let k=0;k<3;k++)ogiva(t,x-9,b-h+26+k*96,18,64,{luz:1});P.piramide(t,x,b-4-h,80,a,LT,s);}
  // o gelo tomou a base e subiu pelas quinas
  for(const [x,h,w,q] of [[x0-26,170,56,-.25],[x0+4,96,40,.2],[c-230,120,46,-.2],[c-196,74,34,.3],[c+206,104,42,.2],[c+170,64,32,-.3],[x0+W-10,130,44,-.2],[x0+W+22,190,58,.22]])gema(t,x,b+2,w,h,q,M.gelo);
  for(let y=0;y<b-130;y++)for(let x=0;x<t.w;x++){const i=y*t.w+x;if(t.m[i]===M.madeira)t.m[i]=LU;}
  neva(t,.42,9,4,.004);for(let i=0;i<5;i++)t.cx(c-60-i*9,b-2+i*2,120+i*18,2,M.neve,i%2?1:0);
  t.selout();guarda("castelao",t,x0,b,{predio:[x0-20,W+40],novo:[40,8],ex:{door:19,dw:2},nl:40,lz:.26});}
/* cristal inclinado em facetas */
function gema(t,x,y,w,h,inc,m){const topo=[x+inc*h,y-h],o=.24;const P4=[[x-w/2,y],[x-w/2+inc*h*(1-o),y-h*(1-o)],topo,[x+w/2+inc*h*(1-o),y-h*(1-o*.8)],[x+w/2,y]],mid=j=>x+w*.08+inc*(y-j);
  for(let Y=Math.floor(y-h);Y<=y;Y++){const f=(y-Y)/h,cx=x+inc*(y-Y),a=f<1-o?w/2:w/2*(1-(f-(1-o))/o);for(let X=Math.floor(cx-a);X<=cx+a;X++){const u=(X-cx)/Math.max(1,a);let s=f>1-o?(u<0?0:2):u<-.55?0:u<.12?1:u<.62?3:4;if(f<.16&&pont(X,Y)>f*6)s+=1;if(Math.abs(u-.12)<1.2/a)s=0;if(ruido(X-inc*(y-Y)*0,Y,9,w)>.74&&f<1-o)s=Math.max(0,s-1);t.px(X,Y,m,s);}}}
/* icebergs tombados, picos retorcidos e cristais azuis */
[[3,2,[[36,96,34,.34],[62,60,26,-.2]]],[5,2,[[56,150,54,.36],[96,92,42,.18],[24,60,30,-.25]]],[7,3,[[84,210,78,.30],[142,126,58,-.18],[34,96,44,-.3],[116,80,40,.35]]]].forEach(([fw,fd,L],k)=>{const w=fw*24+90,t=novo(w,240),b=t.b,ax=36;for(const [x,h,l,q] of L)gema(t,ax+x,b-2,l,h,q,k===1?M.gelo:M.gelo);neva(t,.3,k+4,3);t.selout();guarda("iceberg"+k,t,ax,b,{novo:[fw,fd],chao:[ax+fw*12+6,fw*12+2,7]});});
[[2,1,[[18,58,15,.2],[32,40,13,-.2],[8,34,11,-.3]]],[3,1,[[32,92,22,.12],[54,60,18,.3],[14,54,16,-.28],[42,38,14,-.1]]]].forEach(([fw,fd,L],k)=>{const t=novo(fw*24+60,120),b=t.b,ax=28;for(const [x,h,l,q] of L)gema(t,ax+x,b-2,l,h,q,M.azul_gelo);t.selout();guarda("cristalao"+k,t,ax,b,{novo:[fw,fd],ex:{light:"b"},chao:[ax+fw*12,fw*12,5]});});
function chifre(t,x,y,w,h,cv,sd,m){for(let j=0;j<h;j++){const f=j/h,cx=x+cv*Math.sin(f*2.2)*h*.32,a=w/2*(1-f)**.72+1,Y=y-j;for(let i=-Math.ceil(a);i<=a;i++){const u=i/a,est=((j+u*7+ruido(cx+i,Y,8,sd)*14)%17+17)%17;let s=(u<-.4?1:u<.1?2:u<.6?3:4)+(est<2?1:est>14?-1:0);const nv=u<-.05+(ruido(cx+i,Y,9,sd+2)-.5)*1.1&&ruido(cx+i,Y,13,sd+1)>.42;t.px(cx+i,Y,nv?M.neve:m,nv?(u<-.5?0:1):s);}}}
[[3,2,[[30,110,44,.5],[54,64,30,-.4]]],[5,3,[[56,190,72,.55],[96,120,48,-.5],[22,90,40,-.6]]]].forEach(([fw,fd,L],k)=>{const t=novo(fw*24+110,230),b=t.b,ax=44;L.forEach(([x,h,l,q],i)=>chifre(t,ax+x,b-2,l,h,q,k*7+i,M.rocha_preta));t.selout();guarda("pico"+k,t,ax,b,{novo:[fw,fd],chao:[ax+fw*12+4,fw*12,6]});});
/* torre negra em ruína */
{const t=novo(230,360),b=t.b,x=34,w=144;P.pedra(t,x,b-280,w,280,M.obsidiana,2);P.base(t,x-6,b-22,w+12,M.obsidiana,22);for(const y of [96,190])P.cornija(t,x,b-y,w,M.obsidiana);for(let k=0;k<4;k++)for(const y of [168,258])ogiva(t,x+16+k*32,b-y,12,40,{fr:M.obsidiana,luz:0});P.porta(t,x+w/2,b,{w:28,h:50,fr:M.obsidiana,m:M.ferro});P.ameias(t,x,b-280,w,M.obsidiana);quinas(t,x,b-270,w,250,M.obsidiana);volume(t,x,b-280,w,280);arruina(t,{sd:77,corte:.32,b,topo:b-292,neve:.5});guarda("torrenegra",t,x,b,{predio:[x,w],novo:[6,3]});}
/* mata de geada: copa lilás-cinza e a folhagem vermelha que não morreu */
[[M.folha_fria,3],[M.folha_fria,8],[M.folha_verm,5],[M.folha_verm,12]].forEach(([m,sd],k)=>{const t=novo(92,112),c=46,b=t.b;raiz(t,c,b,10,44,M.tronco);t.linha(c,b-34,c-18,b-56,M.tronco,3,4);t.linha(c+2,b-32,c+20,b-54,M.tronco,4,4);copa(t,c,b-64,27,24,m,sd,24,[9,15]);neva(t,k<2?.75:.4,sd,4,.01);t.selout();guarda("geada"+k,t,c-24,b,{novo:[2,1],chao:[c,18,6]});});
/* acampamento */
{const t=novo(38,26),b=t.b;for(const [x,y,a,q] of [[4,3,24,-4],[7,8,24,3],[3,11,20,-1]]){t.linha(x+3,b-y,x+3+a,b-y+q,M.madeira,1,2);t.linha(x+3,b-y+2,x+3+a,b-y+q+2,M.madeira,3,2);t.cx(x+2+a,b-y+q,3,4,M.pedra_clara,1);}t.cx(6,b-15,18,2,M.neve,(i,j)=>j);t.selout();guarda("lenha",t,7,b,{novo:[1,1],chao:[19,14,4]});}
{const t=novo(34,28),b=t.b;t.cx(5,b-13,22,12,M.toldo_creme,(i,j)=>j===0?0:i%7===6?4:j>9?4:i>17?3:1);t.cx(5,b-9,22,3,M.telha,(i,j)=>j===2?4:2);t.cx(12,b-17,9,5,M.toldo_creme,(i,j)=>j===0?0:2);t.selout();guarda("pano",t,5,b,{novo:[1,1],chao:[17,11,4]});}
{const t=novo(44,34),b=t.b;for(let i=0;i<9;i++){const a=i/9*6.283,x=22+Math.cos(a)*14,y=b-8+Math.sin(a)*6;t.cx(x-4,y-3,8,7,M.rocha,(p,q)=>q===0?0:p===0?1:q>5?5:p>5?4:2);}t.linha(12,b-7,32,b-13,M.madeira,2,4);t.linha(12,b-13,32,b-7,M.madeira,3,4);t.cx(17,b-11,10,4,M.brasa,(i,j)=>(i+j)%3);t.selout();guarda("frfogo",t,10,b,{novo:[1,1],ex:{fire:[12,-10]},chao:[22,18,6]});}
{const t=novo(112,84),b=t.b,c=54;for(let j=0;j<62;j++){const a=6+j*.68;for(let i=-Math.round(a);i<a;i++){const u=i/a,lado=u>.34;t.px(c+i,b-62+j,lado?M.toldo_verm:M.toldo_creme,(lado?3:u<-.7?0:1)+((i+90)%16===0?2:0)+(j>56?1:0)+(ruido(c+i,j,6,3)>.68?1:0));}}for(let j=0;j<40;j++){const a=j*.36;for(let i=-Math.round(a);i<a;i++)t.px(c-6+i,b-40+j,M.madeira,Math.abs(i)>a-2?3:j<30?6:5);}t.linha(c,b-66,c-44,b,M.madeira,1,2);t.cx(c-1,b-72,3,14,M.madeira,(i)=>i?4:1);neva(t,.5,3,4);t.luzes.push({x:c-6,y:b-12,r:50,k:.5});t.selout();guarda("frbarraca",t,c-36,b,{novo:[3,2],predio:[c-44,84]});}
/* por dentro do castelo */
{const t=novo(120,140),b=t.b,x=12,w=96;parede(t,x,b-116,w,116,LU,1,31);faixa(t,x,b-122,w);for(let j=0;j<100;j++)for(let i=0;i<72;i++){const u=Math.abs(i-35.5),l=j>=40?36:36*Math.sqrt(Math.max(0,1-((40-j)/40)**1.6));if(u>l)continue;t.px(x+12+i,b-100+j,u>l-4?LU:M.gelo,u>l-4?(i<36?0:4):(Math.abs(u)<1?5:(i%18===17||j%30===29)?4:3)+(hash(i>>3,j>>3,4)>.7?-1:0));}for(let k=0;k<4;k++)redondo(t,x+24+k*16,b-52,6,(X,Y,d,i,j)=>t.px(X,Y,M.ferro,d>4.6?(i+j<0?1:4):5));t.selout();guarda("frporta",t,x,b,{novo:[4,1],lz:.2});}
{const t=novo(170,190),b=t.b,c=85;for(const [x,h,w,q] of [[-52,120,30,-.18],[52,120,30,.18],[-34,158,30,-.08],[34,158,30,.08],[0,176,34,0]])gema(t,c+x,b-6,w,h,q,M.gelo);t.cx(c-34,b-58,68,58,LU,(i,j)=>i<4?0:i>62?4:j<3?0:j>52?4:2);t.cx(c-24,b-96,48,60,M.purpura,(i,j)=>i<3||j<3?1:(i%12===6&&j%12===6)?0:i>42?4:3);t.cx(c-26,b-38,52,12,M.purpura,(i,j)=>j===0?0:j>8?4:2);for(const q of [-38,28])t.cx(c+q,b-52,12,40,LU,(i,j)=>j<3?0:i>8?4:1);for(let i=0;i<3;i++)t.cx(c-46-i*8,b-8+i*3,92+i*16,3,LU,(a,j)=>j===0?0:3);t.luzes.push({x:c,y:b-80,r:120,k:.35});t.selout();guarda("frtrono",t,c-60,b,{novo:[5,2],ex:{light:"b"}});}
{const t=novo(40,70),b=t.b;t.cx(2,b-62,30,58,LU,(i,j)=>i<2||j<2?0:i>26?4:2);ogiva(t,7,b-58,20,48,{luz:1,az:1});t.selout();guarda("frvitral",t,5,b,{novo:[1,1],ex:{wall:1,light:"b"}});}
};
