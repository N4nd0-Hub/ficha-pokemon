/* Mapa de Elysius: Helikon a oeste, Altamuralha, Frostrine e o pico de Aelora a leste. Coordenadas em 480×300, desenho ×5 */
const Z=5,HEL=[[36,168],[40,132],[62,106],[100,96],[134,100],[166,90],[204,88],[236,102],[254,126],[262,158],[268,182],[258,196],[236,208],[214,220],[198,236],[188,256],[168,275],[146,282],[122,280],[92,276],[60,266],[38,248],[30,204]],
 PK=[[272,190],[270,160],[280,132],[306,112],[350,98],[398,92],[440,100],[467,128],[477,168],[474,212],[460,246],[430,270],[388,286],[346,290],[316,290],[296,278],[278,250],[272,220]],ISL=[[22,89,10],[24,269,10],[274,77,10],[457,282,10],[134,55,14],[208,40,8],[8,140,6],[252,40,5]];
const dentro=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[d,e]=P[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c;}return c;};
globalThis.KCFG={W:2400,H:1500,CHAO:{1:["relva",2,"rocha","arena"],2:["relva_fada",3,"rocha","arena"],3:["relva",1,"rocha","arena"],4:["relva_mel",3,"rocha","arena"],5:["neve",1,"gelo_pedra","neve"],6:["rocha_rx",2,"rocha_rx","arena"],11:["relva",2,"rocha","arena"]},FAL:{1:20,2:20,3:16,4:34,5:38,6:40,11:12},
 reg:(x,y,fbm)=>{const X=x/Z+(fbm(x,y*1.3,110,1)-.5)*16+(fbm(x,y*1.3,34,9)-.5)*7,Y=y/Z+(fbm(x,y*1.3,110,4)-.5)*14+(fbm(x,y*1.3,34,12)-.5)*6;for(const [a,b,r] of ISL)if(Math.hypot(X-a,(Y-b)*1.45)<r)return 11;if(dentro(HEL,X,Y)){if(Math.hypot((X-104)/62,(Y-176)/62)<1)return 2;return Y>228&&X>128?3:1;}if(dentro(PK,X,Y)){if(X>392+(Y-150)*-.12)return 6;if(Y<196)return 5;return X>380?6:4;}return 0;}};
const O=require("./obra.cjs"),h1=require("./marcos-elysius.cjs"),h2=require("./marcos-typhon.cjs"),{M,novo,hash,ruido,pont,lim,W,H,SQ,PI,QUE,AZU,spr,arv,pin,moita,pedra,seca,fbm}=O;console.time("helikon");
const P=require("./palco.cjs")({Z,PISO:{1:[M.calcamento,1,1],2:[M.calcamento,1,1],3:[M.pedra_clara,1],4:[M.calcamento,1,1],5:[M.pedra_fria,1],6:[M.ouro,1,1]}}),{t,reg,dl,OB,LZ,cam,liq,marca,em,trilha,praca,vila,ponte,pol}=P;
/* lago e rio */
const agua=(f)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=f(x/Z,y/Z,x,y);if(d>1.0||!reg[y*W+x])continue;const i=y*W+x;liq[i]=1;t.m[i]=d>.86?M.arena:M.agua;t.s[i]=d>.93?2:d>.86?1:d>.72?2:ruido(x,y*2.2,11,7)>.64?1:3;}};
agua((X,Y,x,y)=>Math.hypot((X-204)/20,(Y-150)/9)+(ruido(x,y,40,3)-.5)*.4);
const RIO=[[212,156],[222,170],[232,186],[243,202],[252,214]],RD=(X,Y)=>{let m=1e9;for(let k=0;k<RIO.length-1;k++){const [a,b]=RIO[k],[c,d]=RIO[k+1],u=lim(((X-a)*(c-a)+(Y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);m=Math.min(m,Math.hypot(X-a-u*(c-a),(Y-b-u*(d-b))));}return m;};agua((X,Y,x,y)=>(RD(X,Y)+(ruido(x,y,24,8)-.5)*1.4)/3.2);
/* caminhos: a Rota do Dragão */
trilha([[58,236],[80,240],[97,234],[112,240],[132,236],[150,228],[172,222],[190,212],[204,206]],9);trilha([[104,206],[108,222],[112,240]],7);trilha([[166,224],[164,240],[172,258]],8);
praca(...pol(56,234),130,46);praca(...pol(162,252),130,52);praca(...pol(104,204),120,34);P.pisos();
/* detalhes do chão */
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,r=reg[i];if(!r||cam[i]||liq[i]||dl[i]<12)continue;const n=fbm(x,y*1.5,130,200+r),h=hash(x>>1,y>>1,230+r);if(r===5){if(n>.56){t.m[i]=M.gelo_p;t.s[i]=1+(n>.64?1:0);}if(Math.abs(n-.5)<.004)t.s[i]=3;}else if(r===6){if(n>.55)t.s[i]=3;if(h>.97)t.s[i]=0;}else if(h>.94&&n>.5){t.m[i]=h>.98?M.toldo_creme:h>.965?M.cerejeira:t.m[i];t.s[i]=h>.965?0:lim(t.s[i]+1,0,5);}}
O.falesia(t,P.T);
/* ---------- Helikon ---------- */
const arvore=h1.arvore(.86),S={};em(arvore,104,193);marca(104*Z-150,193*Z-70,104*Z+150,193*Z+20);
em(h2.coliseu(104,.74,62),64,246);em(h2.paco(M.pedra_clara,M.telha,.35,.92),48,214);em(h2.ovo(.95),206,201);em(h2.moinho(.9),124,252);em(h2.farol(.95),184,252);
const con=h1.concha(.80);em(con,234,268);marca(234*Z-150,268*Z-60,234*Z+150,268*Z+70);
/* espuma em volta da plataforma da Concha */
for(let j=-130;j<130;j++)for(let i=-190;i<190;i++){const d=Math.hypot(i,j/SQ)+ruido(i+300,j+300,16,4)*14,o=(268*Z+j|0)*W+(234*Z+i|0);if(o<0||o>=W*H||reg[o])continue;if(d<150)t.m[o]=M.mar,t.s[o]=2;if(Math.abs(d-151)<2.2||Math.abs(d-164)<1.2&&ruido(i+90,j+90,20,2)>.4)t.m[o]=M.mar,t.s[o]=0;else if(d>152&&d<178)t.m[o]=M.mar,t.s[o]=2;}
/* ---------- Dragons Peak ---------- */
const pk=(x,y,R,A,o)=>em(h2.pico(R,A,o)(),x,y),RX={m:M.rocha_rx},NV={m:M.gelo_pedra,neve:.30};
for(const [x,y,R,A,s] of [[290,140,105,250,1],[314,124,130,330,2],[342,112,120,310,3],[372,114,130,350,4],[392,128,110,290,5]])pk(x,y,R,A,{...NV,sd:s});
for(const [x,y,R,A,s,n] of [[432,188,215,650,11,.58],[452,160,140,360,12,.78],[464,196,120,290,13,.84],[404,158,110,330,14,.66],[444,226,150,300,15,.86],[412,226,135,270,16,.84],[462,232,95,190,17,.9],[424,252,130,210,18,.92],[392,246,110,190,19,.92]])pk(x,y,R,A,{...RX,sd:s,neve:n});
for(const [x,y,R,A,s] of [[286,206,60,100,21],[374,266,74,110,22]])pk(x,y,R,A,{m:M.rocha,sd:s,neve:2});
em(h1.cidadela(.85),331,248);em(h1.gelo(.80),352,164);marca(352*Z-250,164*Z-330,352*Z+250,164*Z+150);
const ael=h2.aelora(.82),DY=150*Z;OB.push({s:{...ael,ay:ael.ay+DY},x:428*Z,y:62*Z+DY,f:0,sem:1});
/* ---------- casas ---------- */
const cT=h2.casas([M.reboco,M.toldo_creme],[M.telha,M.telha,M.outono],10),cS=h2.casas([M.lilas_p,M.reboco],[M.purpura],8),cN=h2.casas([M.cal,M.reboco],[M.cobre,M.toldo_azul,M.outono],10),cF=h2.casas([M.pedra_fria,M.gelo_p],[M.gelo_t,M.neve],8,{sem:1}),cA=h2.casas([M.pedra_clara,M.reboco],[M.telha,M.cobre],8);
vila(cT,1,48,232,26,110,110,1);vila(cT,1,82,256,14,90,60,2);vila(cS,2,92,214,13,180,70,3);vila(cS,2,140,196,7,70,60,4);vila(cN,3,160,254,26,140,80,5);vila(cN,3,148,262,10,80,60,6);vila(cF,5,364,196,16,170,50,7);vila(cA,4,312,278,8,150,30,8);
/* ---------- mata ---------- */
const v6=(f,...m)=>Array.from({length:8},(_,k)=>f(m[k%m.length],k*3+1,k)),MATA={1:[arv(M.folha,3),arv(M.folha,7,46,40),arv(M.relva,11,42,36),arv(M.folha,15,40,34),moita(M.folha,5,M.flor),pin(M.pinho,4,44,20)],2:[arv(M.folha,2,50,42),arv(M.folha,6,54,46),arv(M.relva_fada,9,48,40),arv(M.folha,13,46,40),pin(M.pinho,5,52,24),moita(M.folha,8,M.purpura)],3:[arv(M.folha,3,40,34),moita(M.folha,5,M.cerejeira),h2.palma(1),h2.palma(2),h2.palma(4)],4:[pin(M.pinho,3,48,20),pin(M.pinho,6,54,24),arv(M.outono,4,42,36),arv(M.folha,8,42,36),pedra(M.rocha,3,24,18)],5:v6((m,s,k)=>pin(m,s,46+k%4*8,20,1),M.pinho,M.pinho_esc),6:[pin(M.pinho_esc,3,44,18),pedra(M.rocha_rx,3,26,20),pedra(M.rocha_rx,7,18,14)],11:[arv(M.folha,3),arv(M.folha,7,46,40),moita(M.folha,5,M.flor),h2.palma(3)]};
const nm=P.mata(MATA,{1:.5,2:1.7,3:.5,4:1.0,5:.5,6:.4,11:1.3},{1:22,2:15,3:22,4:16,5:16,6:20,11:16},70000,(X,Y,r)=>r===1?(Y>120&&X>150&&X<250&&Math.abs(X-205)<16&&Y<215?.3:Math.hypot(X-180,Y-180)<34?1.5:.8):1);
P.monta();
const ROTA=[[108,240],[122,238],[134,235],[148,229],[162,224],[176,219],[190,212],[202,206],[216,212]],ROTA2=[[325,284],[340,287],[356,285],[370,278],[382,266],[387,250],[385,234],[388,218],[394,206],[404,200],[414,196],[424,190],[433,181],[428,170],[437,160],[430,149],[437,138],[431,127],[434,116],[430,106],[431,96]];
const MARR=[];const curva=P2=>{const C=[];for(let k=0;k<P2.length-1;k++){const p0=P2[Math.max(0,k-1)],p1=P2[k],p2=P2[k+1],p3=P2[Math.min(P2.length-1,k+2)];for(let u=0;u<1;u+=.02){const u2=u*u,u3=u2*u;C.push([0,1].map(q=>.5*(2*p1[q]+(p2[q]-p0[q])*u+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*u2+(3*p1[q]-p0[q]-3*p2[q]+p3[q])*u3)));}}return C;};
for(const C of [curva(ROTA),curva(ROTA2)]){let a=-99,b=-99;for(const [x,y] of C){if(Math.hypot(x-a,y-b)<4.2)continue;a=x;b=y;MARR.push([Math.round(x),Math.round(y)]);const X=x*Z|0,Y=y*Z|0;for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){const d=Math.hypot(i/5,j/4);if(d<=1.05){const o=(Y+j)*W+X+i;t.m[o]=d>.72?M.madeira:M.ouro;t.s[o]=d>.72?6:(i+j<-1?0:i+j>2?3:1);}}}}
for(const [x,y,w,h,s] of [[120,90,360,70,1],[1120,70,400,70,2],[760,60,200,36,3],[60,800,150,36,4],[1420,210,200,40,6],[2270,1380,240,50,7],[40,1420,200,50,8]])P.nuv(x,y,w,h,s);
P.cor({1:[[1.02,1.01,.98],[255,246,220],.03],2:[[.96,1.0,.98],[200,240,220],.04],3:[[1.02,1.01,.99],[255,246,220],.02],4:[[1.02,1,.97],[255,240,210],.03],5:[[.97,1,1.05],[225,240,255],.08],6:[[1,.98,1.04],[220,200,250],.06],11:[[1,1,1],[255,255,255],0]},"/tmp/h.raw");console.timeEnd("helikon");console.log(OB.length,nm);
const fs=require("fs");fs.writeFileSync("/tmp/h.json",JSON.stringify({route:MARR}));
