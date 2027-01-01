/* Mapa das Terras de Typhon: o vulcão no meio, Lethe a oeste, a cidade de Typhon a leste e Neo Astra sobre o mar */
const Z=5;const dentroMar=(X,Y,n)=>{const costa=66+Math.sin(X*.045)*6+n*16;if(Y<costa)return true;return ((X-402)/62)**2+((Y-112)/34)**2<1+n*.25;};
globalThis.KCFG={W:2400,H:1500,CHAO:{1:["areia_d",1,"rocha_verm","areia_d"],2:["terra_v",2,"rocha_verm","terra_v"],11:["areia_d",0,"rocha","areia_d"]},FAL:{1:26,2:26,11:10},
 reg:(x,y,fbm)=>{const X=x/Z,Y=y/Z,n=fbm(x,y*1.3,120,1)-.5+(fbm(x,y*1.3,34,7)-.5)*.3;for(const [a,b,r] of [[66,24,15],[150,14,9],[232,30,8],[316,18,7]])if(Math.hypot(X-a,(Y-b)*1.5)<r+n*12)return 11;if(dentroMar(X,Y,n))return 0;return Math.hypot((X-240)/140,(Y-214)/72)+n*.9<1?2:1;}};
const B=require("./base.cjs");B.nova("areia_d",["#fff4d0","#f8dfa4","#eac684","#d2a26c","#ac7a5c","#82564e","#563a40"]);B.nova("terra_v",["#f0b088","#d48a64","#b06a50","#8c5046","#6c3c3e","#4e2c34","#341f2a"]);
const O=require("./obra.cjs"),h2=require("./marcos-typhon.cjs"),{M,novo,hash,ruido,pont,lim,W,H,SQ,PI,QUE,VER,spr,moita,pedra,fbm,Vol}=O;console.time("typhon");
const P=require("./palco.cjs")({Z,PISO:{1:[M.adobe,1],2:[M.rocha_roxa,2],11:[M.adobe,1]}}),{t,reg,dl,OB,LZ,cam,liq,marca,em,trilha,praca,vila,pol}=P;
/* dunas: cristas longas com sombra de um lado */
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,r=reg[i];if(!r||dl[i]<8)continue;if(r!==2){const o=(ruido(x,y*1.1,300,31)-.5)*9+(ruido(x,y,90,32)-.5)*2.2,q=y*.0135+x*.0042+o*.62,f=q-Math.floor(q),h=hash(x>>1,y>>1,4),k=fbm(x,y*.8,120,37),d=pont(x,y)*.09;t.s[i]=k<.40?1+(h>.97?1:0):f<.035?0:f+d<.24?1:f+d<.55?1+(ruido(x,y*3,11,6)>.72?1:0):f+d<.84?2:f<.97?3:1;if(h>.994)t.s[i]=3;}else{const n=fbm(x,y*1.4,60,9),v=Math.abs(fbm(x,y*1.3,90,15)-.5);if(v<.008)t.s[i]=5;else if(v<.016)t.s[i]=1;if(n>.62)t.s[i]=3;if(hash(x>>1,y>>1,6)>.985){t.m[i]=M.rocha_preta;t.s[i]=2;}}}
/* oásis */
const LX=70,LY=214;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x/Z-LX)/26,(y/Z-LY)/9.5)+(ruido(x,y,40,3)-.5)*.3;if(d>1.45)continue;const i=y*W+x;liq[i]=d<1.05?1:0;if(d>1.05){t.m[i]=M.relva;t.s[i]=2+(ruido(x,y,6,2)>.6?1:0);}else{t.m[i]=d>.96?M.arena:M.agua;t.s[i]=d>.96?1:d>.8?2:ruido(x,y*2.2,11,7)>.64?1:3;}}
praca(...pol(68,190),190,70);praca(...pol(360,248),240,80);P.pisos();
trilha([[2,232],[24,236],[48,240],[80,242],[100,252],[126,272],[170,287],[240,290],[310,286],[350,280],[392,272],[420,250],[430,220],[424,190],[412,162],[404,150]],9,3);for(let i=0;i<W*H;i++)if(cam[i]===3){const x=i%W,y=i/W|0;t.m[i]=reg[i]===2?M.terra_v:M.areia_d;t.s[i]=cam[i-W]!==3||cam[i+W]!==3?4:ruido(x,y,8,3)>.6?1:0;}
O.falesia(t,P.T);
/* ---------- marcos ---------- */
const V=h2.vulcao(.94),vx=240,vy=222;em(V,vx,vy);marca(vx*Z-440,vy*Z-260,vx*Z+440,vy*Z+300);const LAVA=V.trilhas.map(T=>T.map(([x,y])=>[x+vx*Z,y+vy*Z]));
/* poças onde a lava termina */
const POCA=LAVA.map(L=>L[L.length-1]);for(const [x,y] of POCA)LZ.push([x|0,y+18|0,150,.9,VER]);
em(h2.zigurate(1),72,192);em(h2.typhon(1),360,246);em(h2.ruinas(.92),58,272);em(h2.ossada(1),432,262);em(h2.arco(.9),38,128);
const nz=h2.neo(1.02),DY=8*Z;OB.push({s:{...nz,ay:nz.ay+DY},x:402*Z,y:101*Z+DY,f:0});marca(402*Z-340,70*Z,402*Z+340,146*Z);
/* sombra da cidade na água */
for(let j=-210;j<210;j++)for(let i=-310;i<310;i++)if((i/300)**2+(j/200)**2<1){const o=(118*Z+j|0)*W+(402*Z+i|0);if(!reg[o])t.s[o]=Math.min(6,t.s[o]+1);}
for(const [x,y,R,A,s] of [[22,106,58,90,1],[58,100,66,110,2],[92,118,50,80,3],[16,150,52,74,4],[136,92,46,60,5],[448,150,60,110,6],[428,176,50,76,7],[466,190,54,96,8],[452,214,44,64,9],[440,296,64,70,10],[18,292,60,64,11],[120,120,34,44,12],[362,178,0,0,0]])if(R)em(h2.mesa(R,A,s)(),x,y);
const cL=h2.casas([M.adobe,M.reboco],[M.outono,M.telha,M.adobe],9),cY=h2.casas([M.rocha_preta,M.ruina],[M.vermelhao,M.telha],9);
vila(cL,1,72,206,20,230,90,1);vila(cL,1,34,206,7,80,70,2);vila(cY,1,362,262,24,260,90,3);vila(cY,2,346,262,12,200,90,4);vila(cY,1,392,246,8,90,70,5);
/* tendas */
const tenda=(m,sd)=>{const v=new (require("./vol.cjs").Vol)(70,70,35,54);v.torno(0,0,[[22,0],[13,18],[0,40]],(u,w)=>[Math.floor(u/7)&1?m:M.toldo_creme,1],8,{fac:1,a0:sd});v.face([-5,21,0],[1,0,0],[0,0,1],[0,0,10,17],()=>[M.madeira,5],[0,1,.4]);return spr(v.render(),35,55,{w:38,cru:1});},TE=[tenda(M.toldo_verm,.2),tenda(M.toldo_azul,.5),tenda(M.purpura,.7)];for(const [x,y,k] of [[52,232,0],[66,234,2],[80,231,1],[104,226,0]])em(TE[k],x,y);
/* palmeiras na margem, cactos e pedras no deserto */
for(let k=0;k<30;k++){const a=k*.21+hash(k,1,3)*.1,x=LX+Math.cos(a)*29*(1+hash(k,2,3)*.25),y=LY+Math.sin(a)*12*(1+hash(k,3,3)*.3);if(Math.abs(Math.cos(a))<.25&&Math.sin(a)<0)continue;OB.push({s:h2.palma(k%5,.8),x:x*Z|0,y:y*Z|0,f:0});}
P.mata({1:[h2.cacto(.4),h2.cacto(2),h2.cacto(-.6),pedra(M.rocha_verm,3,20,14),pedra(M.rocha_verm,5,30,22),moita(M.ocre,3)],2:[pedra(M.rocha_preta,3,24,18),pedra(M.rocha_verm,5,34,26),pedra(M.rocha_preta,8,16,12),h2.cacto(1)],11:[h2.palma(1),h2.palma(2),h2.palma(4)]},{1:.05,2:.14,11:1.2},{1:44,2:34,11:20},16000);
P.monta();for(const [cx,cy] of POCA)for(let j=-34;j<=34;j++)for(let i=-66;i<=66;i++){const d=Math.hypot(i/58,j/26)+(ruido(cx+i,cy+j,18,4)-.5)*.5;if(d>1)continue;const o=(cy+18+j|0)*W+(cx+i|0);if(o<0||o>=W*H)continue;t.m[o]=d>.86?M.rocha_preta:M.brasa;t.s[o]=d>.86?5:d>.7?3:d>.45?2:ruido(i+200,j*2+200,12,5)>.5?0:1;}for(const [x,y,w,h,s] of [[120,40,0,0,1],[1180,60,300,60,2],[560,150,240,44,3],[1490,170,180,34,5]])if(w)P.nuv(x,y,w,h,s);
P.cor({1:[[1.02,1,.97],[255,236,200],.03],2:[[1,.95,.93],[255,170,120],.07],11:[[1,1,1],[255,255,255],0]},"/tmp/y.raw");console.timeEnd("typhon");
require("fs").writeFileSync("/tmp/y.json",JSON.stringify({lava:LAVA.map(L=>L.flatMap((p,i)=>{const q=L[i+1];if(!q)return [p];return [0,1/3,2/3].map(u=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u]);}).map(([x,y])=>[Math.round(x/Z),Math.round(y/Z)])),pocas:POCA.map(([x,y])=>[Math.round(x/Z),Math.round((y+18)/Z)])}));
