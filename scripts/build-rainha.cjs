/* Folha da Rainha sem Nome (assets/treinadores/nevasca-frente.png): 2 quadros de 256 × 256.
   É provisória: um vulto coroado, de véu, sem rosto à mostra. node scripts/build-rainha.cjs | python (PNG) */
const A=require("./arte-pecas.cjs"),{M,RGB,Tela,ruido,hash,pont}=A,fs=require("fs"),W=256,out=Buffer.alloc(W*2*W*4);
for(let q=0;q<2;q++){
  const t=new Tela(W,W),c=128,b=246,sw=q*1.5;
  // manto: cai do ombro e se espalha na neve, com dobras
  for(let y=96;y<b;y++){const f=(y-96)/(b-96),a=20+f**1.5*62;for(let i=-Math.ceil(a);i<=a;i++){const u=i/a,d=Math.sin(u*9+f*3+Math.sin(y*.05+q*.6)*.5)*.5+.5;let s=1+d*2.6+(u>.35?1.2:u<-.55?-.6:0)+f*.7;if(ruido(c+i,y,7,3)>.74)s-=1;if(y>b-6&&hash(i>>2,3)>.5)continue;t.px(c+i+Math.sin(f*5+q)*f*3,y,M.marinho,s+1);}}
  // vestido claro na frente
  for(let y=104;y<b-4;y++){const f=(y-104)/(b-108),a=9+f*22;for(let i=-Math.ceil(a);i<=a;i++){const u=i/a,d=Math.sin(u*6+f*2)*.5+.5;t.px(c+i,y,M.gelo,1+d*1.8+(u>.3?1:0)+f*.6);}}
  // corpete e cinto de prata
  for(let y=100;y<138;y++){const a=15-Math.abs(y-124)*.12;for(let i=-Math.ceil(a);i<=a;i++)t.px(c+i,y,M.marinho,3+(i>5?1:0)+((y+Math.abs(i))%7===0?-2:0));}t.cx(c-15,136,30,4,M.aco,(i,j)=>j===0?0:j===3?4:2);t.cx(c-3,134,7,8,M.azul_gelo,(i,j)=>i+j<5?0:2);
  // braços cruzados à frente, luvas compridas
  for(const l of [-1,1]){for(let k=0;k<34;k++){const x=c+l*(19-k*.18+Math.sin(k*.09)*4),y=102+k*1.15;for(let w=-4;w<5;w++)t.px(x+w,y,M.marinho,2+(w>1?2:w<-2?-1:1));}for(let k=0;k<20;k++){const x=c+l*(16-k*.72),y=140+k*.22+(l<0?0:3);for(let w=-3;w<4;w++)t.px(x,y+w,M.gelo,1+(w>0?2:0));}}
  // capa de pele nos ombros
  for(let i=-34;i<=34;i++){const h=9-Math.abs(i)*.08+ruido(i+40,2,4,5)*5,y0=92+Math.abs(i)**1.5*.045;for(let j=0;j<h;j++)t.px(c+i,y0+j,M.neve,(j<2?0:j>h-3?3:1)+(hash(i>>1,j>>1,6)>.7?1:0));}
  // cabeça coberta pelo véu
  for(let y=48;y<98;y++){const f=(y-48)/50,a=f<.5?Math.sqrt(1-((.5-f)/.5)**2)*15.5:15.5+(f-.5)*13;for(let i=-Math.ceil(a);i<=a;i++){const u=i/a;t.px(c+i,y,M.gelo,2+(u>.3?1:0)+(u>.75?1:0)-(u<-.5?1:0)+(Math.sin(u*8+f*2)>.72?1:0)+(f>.86?1:0));}}
  for(let y=60;y<90;y++){const a=10-Math.abs(y-74)*.17;for(let i=-Math.ceil(a);i<=a;i++)t.px(c+i,y,M.marinho,4+(Math.abs(i)<a*.6?1:0));}
  // cabelo comprido por baixo do véu
  for(const l of [-1,1])for(let k=0;k<62;k++){const x=c+l*(15+Math.sin(k*.1+q*.5)*2+k*.10),w=5-k*.06;for(let i=-w;i<w;i++)t.px(x+i,84+k,M.neve,2+(i>0?1:0)+(k%9===8?1:0));}
  // coroa de gelo
  for(const [i,h] of [[-14,16],[-9,24],[-4,30],[0,38],[4,30],[9,24],[14,16]])for(let k=0;k<h;k++){const w=2.6*(1-k/h)+.5;for(let z=-w;z<w;z++)t.px(c+i+z+i*k*.012,54-k,M.azul_gelo,z<-.3?0:z<.8?1:3);}t.cx(c-17,52,34,5,M.aco,(i,j)=>j===0?0:j===4?4:(i%8===4?0:2));
  // cetro
  for(let y=70;y<b-6;y++)t.cx(c+44,y,4,1,M.aco,(i)=>i===0?0:i===3?4:2);for(let k=0;k<26;k++){const w=6*(1-Math.abs(k-11)/15);for(let z=-w;z<w;z++)t.px(c+46+z,46+k,M.azul_gelo,z<-w*.3?0:z<w*.4?1:3);}
  t.selout();
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=y*W+x,X=x+q*W,k=(y*W*2+X)*4;if(t.m[i]){const c2=RGB[t.m[i]][t.s[i]];out[k]=c2[0];out[k+1]=c2[1];out[k+2]=c2[2];out[k+3]=255;}
    else if(y>206){const n=ruido(x+q*5,y,22,4)*.6+ruido(x,y,8,6)*.4,f=(y-206)/50,l=Math.abs(x-128)/110;if(l<1&&n*f*(1.2-l)>.30+pont(x,y)*.14){out[k]=226;out[k+1]=238;out[k+2]=250;out[k+3]=120;}}}
}
fs.writeFileSync(process.argv[2],out);
