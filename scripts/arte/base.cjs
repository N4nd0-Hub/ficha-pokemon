/* Motor dos mapas: paleta, mar, ilhas, falésias e chão (tudo em pixel nativo, material + tom) */
const A=require("../arte-pecas.cjs"),{M,RGB,Tela,novo,hash,ruido,pont,blocos,lim,PALETA}=A;
const nova=(k,c)=>{if(M[k])return;PALETA[k]=c;M[k]=RGB.length;RGB.push(c.map(x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16))));};
nova("mar",["#d8f6f4","#8edfe4","#4fb8d4","#3390bc","#2a6fa4","#24558a","#1e4070"]);
nova("mar_fundo",["#5c9cc4","#35709f","#2b5e90","#254f80","#204370","#1b3860","#162d50"]);
nova("pantano",["#b4b878","#8a9460","#6a7654","#545f50","#434a4c","#343845","#262839"]);
nova("acido",["#fbffc0","#dcff6c","#a4e83c","#6cbc34","#3f8a3c","#28603e","#1c403a"]);
nova("noite",["#8c86a0","#686480","#504e6a","#3e3e58","#303048","#242539","#191a2b"]);
nova("sangue",["#ffd0b8","#ff8068","#e0404c","#a82644","#74203e","#4a1c36","#2e162b"]);
nova("cinza",["#dfe6dc","#bccabf","#98aca4","#7a908e","#5f7379","#485863","#343f4e"]);
nova("areia_rosa",["#ffeef0","#f8d4dc","#e8b4c8","#cc92b4","#a4729c","#765480","#503c62"]);
nova("cristal_rosa",["#ffffff","#ffd6ee","#ff9fd6","#e26cba","#b0489c","#783478","#4a2654"]);
nova("cristal_lilas",["#ffffff","#e2d6ff","#bca6fc","#9478e0","#6e54b4","#4c3c86","#322a5c"]);
nova("relva",["#dcec84","#a8d464","#7cb850","#5a9a4c","#447c4c","#355e4a","#274544"]);
nova("relva_prata",["#d6ecd0","#a9d0b0","#82b49a","#649a88","#4a7c76","#345c60","#22404a"]);nova("relva_fada",["#e6f8a8","#b4e48c","#84cc80","#5eb080","#479078","#376e6c","#2a4e5a"]);
nova("relva_alta",["#d8e0b0","#a8bc8c","#7f9c7c","#647f74","#50656a","#3f4e5c","#2e394a"]);
nova("minerio",["#dcd8d4","#b4b2b6","#90909a","#727482","#595c6e","#444658","#2f3144"]);
nova("arena",["#ffeebc","#f6d08c","#e0ae6c","#bf8858","#94644c","#6a4746","#46323c"]);
nova("relva_mel",["#f0e890","#ccd068","#a0b454","#7a964c","#5d784a","#475a46","#333f40"]);
nova("asfalto",["#b8bcc8","#8e94a6","#6c7288","#545a72","#42475e","#33374c","#25283a"]);
nova("osso",["#fffbe8","#f0e6cc","#d8c8ac","#b4a290","#8a7c78","#625a64","#433f50"]);
nova("bronze",["#ffe8a8","#e8b868","#bc8444","#8e5c3c","#664238","#483234","#30242c"]);
nova("vermelhao",["#ffc49c","#ff7c54","#e44a38","#b43238","#802a38","#562438","#381c30"]);
nova("ambar",["#fffde0","#ffeb9c","#ffca54","#f09c34","#bc6c34","#844838","#543038"]);
nova("espirito",["#ffffff","#d0fff0","#8cf4dc","#50ccc4","#3898a4","#2c6c80","#244a60"]);
nova("fada_t",["#eafcff","#b8e4fa","#84bcec","#6090d4","#4a6cb0","#3a5088","#2b3a62"]);
nova("via",["#ffffff","#e8ecf4","#c4ccdc","#98a4bc","#70809c","#505e7a","#384258"]);
nova("aco_f",["#eef2f4","#c0c8d0","#949eac","#6e7a8e","#525d76","#3b4460","#272d46"]);
nova("nuvem",["#ffffff","#f4f6fc","#dfe6f6","#c3cfe8","#a5b4d8","#8c9cc8","#7c8cbc"]);
nova("neon_verde",["#ffffff","#dcffb0","#9cff6c","#54d870","#349a68","#286a5c","#1e444c"]);

const CFG=globalThis.KCFG||{},K=4.5,W=CFG.W||3840,H=CFG.H||3300,CX=1920,CY=1900,SQ=.68;
const pol=(r,g)=>[CX+r*K*Math.cos(g*Math.PI/180),CY+r*K*SQ*Math.sin(g*Math.PI/180)];
const fbm=(x,y,e,s)=>ruido(x,y,e,s)*.57+ruido(x,y,e*.45,s+1)*.28+ruido(x,y,e*.2,s+2)*.15;

function terreno(){
  const reg=new Uint8Array(W*H),n=W*H;
  if(CFG.reg)for(let y=0;y<H;y++)for(let x=0;x<W;x++)reg[y*W+x]=CFG.reg(x,y,fbm);
  /* sem cacos: some com ilhota solta e com furo pequeno */
  {const vis=new Uint8Array(n),F=new Int32Array(n);for(let i0=0;i0<n;i0++){if(vis[i0])continue;const v=reg[i0];let a=0,b=0;F[b++]=i0;vis[i0]=1;let viz=0;while(a<b){const i=F[a++],x=i%W;for(const k of [x?i-1:-1,x<W-1?i+1:-1,i-W,i+W]){if(k<0||k>=n)continue;if(reg[k]!==v){if(reg[k])viz=reg[k];continue;}if(!vis[k]){vis[k]=1;F[b++]=k;}}}if(b<9000&&v!==11)for(let q=0;q<b;q++)reg[F[q]]=viz;}}
  /* distâncias: para dentro (dl) e para fora (dm), e a ilha mais próxima do mar */
  const dist=(dentro)=>{const d=new Float32Array(n),o=new Uint8Array(n);for(let i=0;i<n;i++){const t=reg[i]>0;d[i]=t===dentro?1e6:0;o[i]=reg[i];}
    const p=(i,k,c)=>{if(d[k]+c<d[i]){d[i]=d[k]+c;o[i]=o[k];}};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!d[i])continue;if(x)p(i,i-1,1);if(y){p(i,i-W,1.3);if(x)p(i,i-W-1,1.64);if(x<W-1)p(i,i-W+1,1.64);}}
    for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(!d[i])continue;if(x<W-1)p(i,i+1,1);if(y<H-1){p(i,i+W,1.3);if(x)p(i,i+W-1,1.64);if(x<W-1)p(i,i+W+1,1.64);}}
    return [d,o];};
  const [dl]=dist(true),[dm,perto]=dist(false);return {reg,dl,dm,perto};
}
/* chão por ilha: [material, tom base, falésia, areia da borda] */
const CHAO=CFG.CHAO||{};
const FAL=CFG.FAL||{};
function pinta(T){
  const {reg,dl,dm,perto}=T,t=new Tela(W,H);
  /* mar: faixas de profundidade com ondulação desenhada */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(reg[i])continue;const d=dm[i]+(ruido(x,y*1.6,60,3)-.5)*34,w=Math.sin(y*.30+ruido(x,y*2,44,5)*9+ruido(x,y*2,13,6)*2.2),q=ruido(x,y*2.4,90,7);
    let m=M.mar,s;if(d<16)s=1;else if(d<40)s=2;else if(d<78)s=3;else if(d<130)s=4;else{m=M.mar_fundo;s=d<230?2:d<400?3:4;}
    if(pont(x,y)>.5){const e=[16,40,78,130,230,400].some(v=>d>v-5&&d<v);if(e)s=Math.min(6,s+1);}
    if(w>.93&&q>.34)s-=1;if(w<-.95&&q>.5)s+=1;if(w>.985&&q>.62&&d>30)s-=1;
    t.m[i]=m;t.s[i]=lim(s,0,6);}
  /* topo das ilhas */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,r=reg[i];if(!r)continue;const [m,b,,ar]=CHAO[r],n=fbm(x,y*1.3,70,r*7),f=ruido(x,y,5,r),g=hash(x>>1,y,r);let s=b+(n>.60?1:n<.38?-1:0)+(f>.80?1:f<.2?-1:0)*(g>.35?1:0),mm=M[m];
    if(Math.abs(n-.60)<.02&&pont(x,y)>.5)s=b+1;const bd=10+ruido(x,y,26,40)*12;
    if(dl[i]<bd&&ar!==m){mm=M[ar];s=1+(f>.72?1:0)+(dl[i]>bd-2.5?1:0);}
    t.m[i]=mm;t.s[i]=lim(s,0,6);}
  return t;
}
/* falésia: do fim da ilha para baixo, com colunas de rocha, e a espuma no pé */
function falesia(t,T){const {reg,dl}=T,L=[];
  for(let x=0;x<W;x++)for(let y=0;y<H-1;y++){const i=y*W+x;if(!reg[i]||reg[i+W])continue;const r=reg[i],h=Math.round(FAL[r]*(.72+ruido(x,y*.2,38,70)*.45+ruido(x,1,9,71)*.16)),m=M[CHAO[r][2]];
      for(let j=1;j<=h+9;j++){const k=i+W*j;if(y+j>=H||reg[k])break;if(j>h){const q=j-h;t.m[k]=M.mar;t.s[k]=q<3?0:q<5?(hash(x>>2,y,3)>.4?1:0):q<7?1:hash(x>>2,j,2)>.5?0:2;continue;}
        const c=ruido(x,(y+j)*.22,11,72),c2=ruido(x,(y+j)*.3,4.5,73),ca=((j+Math.round(ruido(x,0,30,74)*14))%15),v=j/h;let s=2+(c>.62?1:c<.36?-1:0)+(c2>.7?1:c2<.24?-1:0)+(v>.72?1:0)+(ca===0?1:ca===1?-1:0);if(j<3)s=5;else if(j<5)s=1;if(j>h-3)s=5;t.m[k]=m;t.s[k]=lim(s,0,6);}
      /* beiral de relva caindo na rocha */
      const q=3+ruido(x,0,5,75)*8|0;for(let j=-1;j<q;j++){const k=i+W*j;if(k<W*H&&j>0&&reg[k])break;t.m[k]=t.m[i-W*2]||t.m[i];t.s[k]=j===q-1?5:j<1?2:3;}}
  /* contorno claro da borda de trás + espuma em volta */
  const {dm}=T;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(reg[i]){if(!reg[i-W]||!reg[i-1]||!reg[i+1]){t.s[i]=4;}continue;}if(t.m[i]!==M.mar&&t.m[i]!==M.mar_fundo)continue;const d=dm[i]+ruido(x,y,18,50)*5,q=ruido(x,y*1.5,34,51);if(d<4)t.s[i]=0,t.m[i]=M.mar;else if(Math.abs(d-17-q*9)<1.2&&q>.36)t.s[i]=0,t.m[i]=M.mar;else if(Math.abs(d-36-q*14)<1&&q>.52)t.s[i]=1,t.m[i]=M.mar;}
}
nova("lilas_p",["#f6ecff","#dcc4f4","#b898de","#9474c0","#70549c","#523c78","#352a54"]);
nova("gelo_p",["#ffffff","#eaf7ff","#c8e6f8","#9ccbea","#6fa4d0","#4a76a8","#2c4a78"]);
nova("gelo_t",["#dcf6ff","#a2dcf4","#66b8e2","#4090c4","#2e6ca0","#244e7c","#1a3458"]);
nova("prata",["#ffffff","#e6ecf0","#c4ced8","#9aa8ba","#70809a","#4c5a76","#2c3650"]);nova("grafite",["#b4c2d6","#7c8eac","#526486","#3a4a6a","#2b3853","#1f2940","#151b2e"]);
nova("coral",["#ffe4d4","#ffbca0","#f48c78","#cc6464","#984c5c","#6c3a50","#40263c"]);
nova("rocha_rx",["#ead0fc","#c09ce8","#9672cc","#7050a6","#523a80","#3a2a5e","#241c3c"]);
module.exports={...A,K,W,H,CX,CY,SQ,pol,terreno,pinta,falesia,fbm,CHAO,nova};
