/* Peças de arquitetura do mundo · vista 3/4 de cima, luz do alto à esquerda (gera imagens; não vai para a página)
   1. PALETA  2. tela e texturas  3. peças  4. objetos  5. saída com luz */
(function(){
"use strict";
const T=1;

/* ============ 1. PALETA: do claro (quente) ao escuro (frio). O último tom é o contorno do material, nunca preto ============ */
const PALETA={
  pedra_clara: ["#fff2cf","#ecd5a9","#cfb18c","#a78c7a","#7d6b70","#574f66","#3a3753"],
  pedra_fria:  ["#ece6d2","#c9c5bb","#a0a2a7","#797f91","#595f79","#404560","#2b2e49"],
  reboco:      ["#fff5da","#f5dfb8","#dfc19b","#bb9d8a","#907b81","#675c72","#443f5a"],
  reboco_rosa: ["#ffe6c4","#f2c49c","#d99f82","#b37d76","#875f6b","#5f465e","#40324c"],
  madeira:     ["#d79c60","#ad744a","#86563f","#643f39","#4a3138","#352737","#251e31"],
  telha:       ["#ffb274","#e58055","#c25a49","#99434a","#723549","#502a43","#36203a"],
  ardosia:     ["#c3dad2","#90b2b9","#678c9e","#4c6b84","#3a516d","#2d3d59","#212b45"],
  cobre:       ["#dcefba","#9fd0a4","#68a992","#48837f","#37636c","#2a4959","#1e3248"],
  calcamento:  ["#ead7b3","#cab69b","#a8968a","#867a7e","#67606f","#4d4a5f","#36354d"],
  folha:       ["#e6e680","#b0c655","#789f48","#4f7b47","#385d49","#294549","#1d3040"],
  flor:        ["#fff0c8","#ffb08a","#ee6f73","#bd4a6b","#863a63","#5a2e55","#3a2344"],
  toldo_verm:  ["#ffbd8c","#e9775c","#c94c4e","#9a3a4d","#6f2f4a","#4d2742","#341e38"],
  toldo_creme: ["#fffbe6","#f8e8c4","#e0c7a2","#b9a08f","#8c7a84","#625873","#423d5a"],
  toldo_azul:  ["#c5e8dc","#7fc0c0","#4f95a6","#3b718c","#31546f","#283f58","#1e2c44"],
  ferro:       ["#a9aeb2","#7b8290","#5a6076","#434861","#32364e","#262a41","#1b1e34"],
  ouro:        ["#fff6c0","#ffdc78","#eaaa42","#b97a3a","#83533c","#583a3e","#3a2839"],
  agua:        ["#f6fff4","#bfeeea","#80d0d8","#4fa3c0","#3b78a5","#305886","#273d67"],
  vidro:       ["#cfe4dc","#8fb3bd","#5f8499","#456179","#35495f","#28374d","#1d273c"],
  ocre:        ["#fff0a8","#f2c766","#d49a48","#a97446","#7c5548","#584050","#3b2f4c"],
  purpura:     ["#ecd0f2","#c09adc","#9672be","#70549c","#523f7c","#3a3060","#272448"],
  rosa:        ["#ffe6dc","#fabcc0","#e08ea6","#b46a92","#844f7c","#5b3c66","#3c2c50"],
  marmore:     ["#fffdf4","#f2ecea","#dad2de","#b6adc8","#8a83a8","#625e88","#434366"],
  marinho:     ["#c8f0ee","#6cc0dc","#3f92c4","#336fa6","#2c5286","#273c68","#1e2a4c"],
  coral:       ["#ffd0a4","#fb9c74","#e06a5c","#b34a58","#833854","#5a2d4c","#3b233f"],
  cal:         ["#fffef2","#f8efd8","#e4d3bc","#bfaea8","#918798","#686480","#474864"],
  obsidiana:   ["#b4a4ac","#887a8a","#675c72","#4c455e","#38344c","#28263c","#1b1a2c"],
  adobe:       ["#ffeab4","#f4cb8a","#dca56a","#b47e5a","#87594e","#5f4148","#42303f"],
  tronco:      ["#d8c088","#ac8f62","#866c50","#645046","#4a3c40","#352e3a","#25222e"],
  gelo:        ["#ffffff","#dcf6fb","#a9dcf0","#74b4dc","#4d86bc","#385f95","#28406c"],
  neve:        ["#ffffff","#eef6fc","#d2e2f3","#a9c0e0","#7d97c4","#5a71a2","#3d4f7c"],
  gelo_pedra:  ["#e4effa","#b9cde6","#90a8cc","#6d83ae","#50638f","#3a4870","#272f50"],
  ruina:       ["#c4cbd8","#9aa3b8","#78819c","#5b6482","#444b69","#313751","#21253a"],
  lume:        ["#fbffff","#dff3fb","#b8dcf0","#8abbde","#6393c4","#456da2","#2b4678"],
  lume_t:      ["#eafcff","#a8e6f4","#6cc0e2","#4797ca","#3673ab","#2a5488","#1d3866"],
  azul_gelo:   ["#ffffff","#b0f2ff","#5cd0f4","#2f9ddc","#2a72b8","#24508e","#1a3464"],
  pinho:       ["#cfdc84","#8db35c","#5a8d50","#3c6c4c","#2b5148","#213c42","#182a36"],
  pinho_esc:   ["#a8c078","#6f9658","#48744c","#325849","#254344","#1c323c","#141f2e"],
  cerejeira:   ["#fff4ee","#ffd2dc","#f6a4c0","#d378a8","#a0568c","#6f406e","#482d52"],
  outono:      ["#ffe890","#f4b454","#d97c40","#ab5440","#7a3c44","#542e44","#381f38"],
  folha_fria:  ["#d8dcec","#b0a8c8","#8c84ac","#6c668f","#504d74","#3b3b5c","#292a45"],
  folha_verm:  ["#ff9a80","#dc5a5a","#a83c50","#782e4a","#542642","#3a2038","#27182c"],
  brasa:       ["#fffbd0","#ffe07a","#ffb03c","#f07028","#b83e2c","#742838","#40203a"],
  rocha:       ["#e2d2b4","#bca88f","#968577","#746868","#575260","#3f3f54","#2b2d42"],
  rocha_verm:  ["#ffcf98","#e49a68","#bd7050","#8e504a","#653b46","#46303f","#2f2233"],
  rocha_roxa:  ["#ded4ee","#aea2cc","#857ba8","#645d86","#4a4768","#353550","#24263c"],
  rocha_preta: ["#a09aa8","#76707f","#565262","#403e50","#2f2f42","#222335","#171826"],
  aco:         ["#f4fbff","#cfe0f0","#a0b8d6","#7690b8","#546c96","#3b4d74","#283554"],
  vidro_azul:  ["#d8f8ff","#8cd4f0","#4f9ed4","#3a74b0","#2d5389","#253c67","#1b2a4a"],
  vidro_esc:   ["#a8c4ec","#6684c0","#465f9c","#35477c","#29365f","#202a4a","#161d36"],
  neon_rosa:   ["#ffffff","#ffb8d8","#ff6ca8","#e04088","#a02c70","#6c2458","#441c40"],
  neon_ciano:  ["#ffffff","#a8fff4","#4ce8ec","#30b4d0","#247ca4","#1e5478","#183a58"],
  janela_luz:  ["#fffbe0","#ffe8a8","#ffd27d","#f5a853","#cc7340","#8a4a3e","#54303a"],
};
const NOMES=Object.keys(PALETA),M={};NOMES.forEach((k,i)=>M[k]=i+1);
const RGB=[null,...NOMES.map(k=>PALETA[k].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))))];

/* ============ 2. TELA: guarda material + tom, e não a cor. Sombra = descer um degrau da rampa (já com o matiz deslocado) ============ */
const lim=(v,a,b)=>v<a?a:v>b?b:v;
const hash=(x,y=0,s=0)=>{let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296;};
const ruido=(x,y,e,s)=>{const X=Math.floor(x/e),Y=Math.floor(y/e),u=x/e-X,v=y/e-Y,f=q=>q*q*(3-2*q),a=f(u),b=f(v);return(hash(X,Y,s)*(1-a)+hash(X+1,Y,s)*a)*(1-b)+(hash(X,Y+1,s)*(1-a)+hash(X+1,Y+1,s)*a)*b;};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);
const pont=(x,y)=>BAY[(y&3)*4+(x&3)];
class Tela{
  constructor(w,h){this.w=w;this.h=h;this.m=new Uint8Array(w*h);this.s=new Uint8Array(w*h);this.luzes=[];this.fumo=[];}
  px(x,y,m,s){x|=0;y|=0;if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;this.m[i]=m;this.s[i]=lim(Math.round(s),0,6);}
  sobe(x,y,d){x|=0;y|=0;if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;if(this.m[i]&&this.m[i]!==M.janela_luz)this.s[i]=lim(this.s[i]+d,0,6);}
  cx(x,y,w,h,m,s){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.px(x+i,y+j,m,typeof s==="function"?s(i,j):s);}
  sombra(x,y,w,h,d=1,suave=0){for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!suave||(1-j/h)*1.5>pont(x+i,y+j))this.sobe(x+i,y+j,d);}
  linha(x0,y0,x1,y1,m,s,g=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);for(let k=0;k<g;k++)this.px(x,y+k,m,s);}}
  /* contorno seletivo: a borda usa o tom fundo do próprio material; do lado da luz ele quase some */
  selout(){const m=this.m,s=this.s,w=this.w,h=this.h,o=s.slice(),v=(x,y)=>x<0||y<0||x>=w||y>=h||!m[y*w+x];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!m[i]||m[i]===M.janela_luz)continue;const e=v(x+1,y),b=v(x,y+1),l=v(x-1,y),c=v(x,y-1);if(e||b)o[i]=6;else if(l||c)o[i]=lim(Math.max(s[i]+2,4),0,5);}this.s=o;return this;}
  cola(t,x,y,nevoa){x=Math.round(x);y=Math.round(y);const {w,h}=this;for(let j=0;j<t.h;j++)for(let i=0;i<t.w;i++){const k=j*t.w+i,X=x+i,Y=y+j;if(!t.m[k]||X<0||Y<0||X>=w||Y>=h)continue;this.m[Y*w+X]=t.m[k];this.s[Y*w+X]=t.s[k];if(this.nv)this.nv[Y*w+X]=nevoa||0;}
    for(const l of t.luzes)this.luzes.push({...l,x:l.x+x,y:l.y+y,k:l.k*(1-(nevoa||0))});for(const f of t.fumo)this.fumo.push([f[0]+x,f[1]+y]);}
}
/* texturas: devolvem o tom em (x,y) */
const blocos=(bw,bh,base,sd)=>(x,y)=>{const r=Math.floor(y/bh),o=(r&1)*(bw>>1)+Math.floor(hash(r,3,sd)*3),c=Math.floor((x+o)/bw),lx=(x+o)-c*bw,ly=y-r*bh,h=hash(c,r,sd);
  if(lx===0||ly===bh-1)return base+2;let s=base+(h>.8?1:h<.22?-1:0);if(ly===0&&lx>1)s-=1;else if(lx===bw-1)s+=1;if(ruido(x,y,2,sd)>.86)s+=1;return s;};
const TW=8,TH=7;
const telhas=(base,sd)=>(x,y)=>{const r=Math.floor(y/TH),X=x+(r&1)*4,c=Math.floor(X/TW),lx=X-c*TW,ly=y-r*TH,h=hash(c,r,sd);let s=base+(h>.86?1:h<.16?-1:0);
  if(ly===TH-1)return base+(lx===0||lx===TW-1?3:2);if(ly===TH-2&&(lx===0||lx===TW-1))return base+3;if(lx===TW-1)return s+1;if(ly===0)return s+1;if(lx>=1&&lx<=3&&ly===2)return s-1;if(lx===1&&ly===3)return s-1;return s;};

/* ============ 3. PEÇAS (todas em múltiplos de 32) ============ */
const P={
  /* base de pedra: 32×32, com o escuro do contato no chão */
  base(t,x,y,n=1,m=M.pedra_fria,h=T){const f=blocos(16,8,2,x);t.cx(x,y,n*T,h,m,(i,j)=>f(i+x,j)+(j>h-3?3:j>h-7?1+(pont(i,j)>.5):0));t.cx(x,y,n*T,2,m,0);t.cx(x,y+2,n*T,1,m,4);},
  pedra(t,x,y,w,h,m=M.pedra_clara,b=1){const f=blocos(16,8,b,x+7);t.cx(x,y,w,h,m,(i,j)=>f(i+x,j+y)+(ruido(i+x,j+y,18,4)>.66?1:0));},
  /* reboco gasto: manchas e falhas mostrando o tijolo */
  reboco(t,x,y,w,h,m=M.reboco){const f=blocos(8,4,2,5);t.cx(x,y,w,h,m,(i,j)=>{const n=ruido(i+x,j+y,13,x)*.65+ruido(i+x,j+y,4,9)*.35;return n>.66?2:n<.25?0:1;});
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=ruido(i+x,j+y,10,x+31)*.7+ruido(i+x,j+y,3,8)*.3;if(n>.79)t.px(x+i,y+j,M.pedra_clara,f(i,j)+1);else if(n>.765)t.px(x+i,y+j,m,3);}},
  viga(t,x,y,w,h){const dt=w>h;t.cx(x,y,w,h,M.madeira,(i,j)=>{const a=dt?j:i,n=dt?h:w,g=hash(dt?(i>>3):i,dt?j:(j>>3),7)>.75?1:0;return a===0?0:a===n-1?4:2+g;});},
  escora(t,x0,y0,x1,y1){t.linha(x0,y0,x1,y1,M.madeira,1);for(let k=1;k<4;k++)t.linha(x0,y0+k,x1,y1+k,M.madeira,k===3?4:2);},
  /* cornija entre andares */
  cornija(t,x,y,w,m=M.pedra_clara){t.cx(x-2,y,w+4,1,m,0);t.cx(x-2,y+1,w+4,3,m,1);t.cx(x-2,y+4,w+4,1,m,4);for(let i=0;i<w;i+=8)t.cx(x+i+1,y+5,4,3,m,(a,b)=>b===2?4:a===3?3:2);t.sombra(x,y+5,w,3,1);},
  /* janela 32×32: acesa ou apagada, com venezianas e floreira */
  janela(t,x,y,{luz=1,ven=0,flor=0,arco=0,cor=M.toldo_azul,fr=M.pedra_clara,alta=0}={}){
    const w=14,h=20+alta,X=x+9,Y=y+4-alta,dentro=(i,j)=>!arco||j>5||Math.abs(i-6.5)<=[2,4,5,6,6,7][j];
    for(let j=-3;j<h+1;j++)for(let i=-3;i<w+3;i++)if(!arco||j>4||Math.abs(i-6.5)<=[5,7,8,9,9,10,10,10][j+3])t.px(X+i,Y+j,fr,arco&&(j===-3||i===-3||i===w+2||j<6&&Math.abs(i-6.5)>[4,6,7,8,8,9,9,9,9][j+3])?4:j===-3||i===-3?0:i===w+2?4:1);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!dentro(i,j))continue;const mt=i===6||i===7||j===8||j===15,b=i===0||j===0||!dentro(i,j-1);
      if(b)t.px(X+i,Y+j,M.madeira,5);else if(mt)t.px(X+i,Y+j,M.madeira,luz?3:4);
      else if(luz){const d=Math.hypot(i-6.5,(j-h*.55)*.8);t.px(X+i,Y+j,M.janela_luz,d<4?0:d<7?1:d<10?2:3);}
      else t.px(X+i,Y+j,M.vidro,(i+j)%11<2?1:(i+j)%11<4?2:j<6?4:3);}
    if(luz)t.luzes.push({x:X+7,y:Y+h*.6,r:luz>1?54:40,k:.55});
    if(luz&&hash(x,y,2)>.5){t.cx(X+1,Y+1,3,h-2,M.toldo_creme,(i,j)=>i===2?3:1+(j%5===0));t.cx(X+w-4,Y+1,3,h-2,M.toldo_creme,(i,j)=>i===0?3:2);}
    t.cx(X-4,Y+h,w+8,1,fr,0);t.cx(X-4,Y+h+1,w+8,2,fr,2);t.sombra(X-3,Y+h+3,w+8,3,1);
    if(ven)for(const q of [X-10,X+w+3]){t.cx(q,Y-1,7,h+1,cor,(i,j)=>i===0?1:i===6?5:j===0?0:j===h?5:j%3===0?4:j%3===1?1:2);t.sombra(q+7,Y,2,h,1);}
    if(flor){t.cx(X-3,Y+h+1,w+6,5,M.madeira,(i,j)=>j===0?0:j===4?5:i%6===5?4:2);for(let i=-4;i<w+4;i++)for(let j=-5;j<2;j++){const q=hash(i+x,j,y);if(q>.34+Math.abs(j+1)*.09)t.px(X+i,Y+h+j,q>.86?M.flor:M.folha,q>.86?(q>.94?1:2):q>.6?2:q>.45?3:4);}}
  },
  /* porta em arco */
  porta(t,x,y,{w=22,h=42,m=M.madeira,fr=M.pedra_clara,dupla=0}={}){const X=x-w/2,c=(w-1)/2,to=j=>j>=c?c+.5:Math.sqrt(Math.max(0,c*c-(c-j)*(c-j)))+.5;
    for(let j=-4;j<h;j++)for(let i=-4;i<w+4;i++){const a=Math.abs(i-c),J=j+4,k=c+4,l=J>=k?k:Math.sqrt(Math.max(0,k*k-(k-J)*(k-J)));if(a>l+.5)continue;const ang=Math.floor(j<c?Math.atan2(c-j,i-c)*4:j/7)&1;t.px(X+i,y-h+j,fr,i<0?ang:i>=w?3+ang:1+ang);}
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(Math.abs(i-c)>to(j))continue;const b=i<2||Math.abs(i-c)>to(j)-1.5||j<2;let s=i%5===4?4:2+(hash(i,j>>3,3)>.8);if(j===14||j===h-9)s=5;if(dupla&&(i===(w>>1)||i===(w>>1)-1))s=5;t.px(X+i,y-h+j,j===13||j===15||j===h-10||j===h-8?M.ferro:m,b?5:j===13||j===h-10?1:s);}
    if(!dupla){const q=[...Array(8)].map((_,i)=>i);for(const j of q)for(const i of q){const d=Math.hypot(i-3.5,j-3.5);if(d<4)t.px(X+c-3.5+i,y-h+5+j,d>2.9?M.ferro:M.janela_luz,d>2.9?4:1);}}
    for(const q of dupla?[(w>>1)-4,(w>>1)+3]:[w-6])t.cx(X+q,y-20,2,3,M.ouro,(i,j)=>j===0?0:2);t.sombra(X,y-3,w,3,1);},
  degraus(t,x,y,w,n,m=M.pedra_clara){for(let k=0;k<n;k++)t.cx(x-w/2-k*5,y+k*5,w+k*10,5,m,(i,j)=>j===0?0:j<3?1+(hash((i+k*9)>>4,k,2)>.7):4);},
  /* água frontal do telhado: fileiras de telha, cumeeira, tábuas laterais, beiral */
  telhado(t,x,y,w,h,m=M.telha,{hip=0,sd=1,musgo=.8,beiral=4}={}){const f=telhas(2,sd);
    for(let j=0;j<h;j++){const c=Math.round(hip*(1-j/h)),a=x-beiral+c,b=x+w+beiral-c;for(let i=a;i<b;i++){const u=(i-a)/(b-a);let s=f(i,j)+(u<.14+pont(i,j)*.1?-1:u>.84+pont(i,j)*.1?1:0);if(j<9&&pont(i,j)>.5)s-=1;
        const n=ruido(i,j+y,11,sd+40)*.6+ruido(i,j,3,sd)*.4;if(n>musgo&&j>h*.3)t.px(i,y+j,M.folha,s+1);else t.px(i,y+j,m,s);
        if(!hip&&(i<a+4||i>=b-4))t.px(i,y+j,m,i===a||i===b-4?0:i===a+3||i===b-1?5:j%8===7?4:1);if(hip&&(i<a+3||i>=b-3))t.px(i,y+j,m,i<a+3?0+(j%6===5?3:0):j%6===5?5:3);}}
    const a=x-beiral+hip,b=x+w+beiral-hip;for(let i=a-1;i<b+1;i++)for(let j=-4;j<3;j++){const k=(i-a)%10;t.px(i,y+j,m,k===9||j===2?5:j===-4?1:j===-3&&k<6?0:k>6?3:1+(j>0));}
    t.cx(x-beiral,y+h,w+beiral*2,1,M.madeira,1);t.cx(x-beiral,y+h+1,w+beiral*2,3,M.madeira,(i,j)=>j===2?5:3);for(let i=2;i<w;i+=8)t.cx(x+i,y+h+4,3,3,M.madeira,(a,b)=>b===2?5:3);t.sombra(x,y+h+4,w,9,2,1);t.sombra(x,y+h+4,w,4,1);},
  /* empena: a parede em triângulo vira para nós e as duas águas correm para trás */
  empena(t,x,y,w,alt,prof,m=M.telha,par=M.reboco,sd=1){const c=w/2,g=5,fe=telhas(1,sd),fd=telhas(3,sd+1),W2=c+g;
    for(let i=-g;i<w+g;i++){const u=Math.abs(i+.5-c),yf=Math.round(y-alt*(1-u/c)),L=i<c;
      for(let v=-prof;v<0;v++){const s=(L?fe:fd)(v+400,Math.round(W2-u)+70);t.px(x+i,yf+v,m,v<-prof+3?(L?0:2):s);}
      if(i>=0&&i<w){const f=par===M.pedra_clara?blocos(16,8,1,sd):null;for(let Y=yf;Y<y;Y++){const n=ruido(x+i,Y,12,sd);t.px(x+i,Y,par,(f?f(x+i,Y):n>.65?2:1)+(Y-yf<12&&(Y-yf<8||pont(i,Y)>.5)?2:0));}}
      for(let k=0;k<6;k++)t.px(x+i,yf+k,par===M.pedra_clara?par:M.madeira,k===0?(L?0:2):k===5?5:L?1:3);}
    for(let v=-prof-3;v<2;v++)for(let q=-3;q<4;q++)t.px(x+c+q-.5,y-alt+v,m,(v+prof)%9===8?5:q<-1?0:q>1?4:1);},
  /* telhado de torre, em quatro águas */
  piramide(t,x,y,w,alt,m=M.ardosia,sd=2){const f=telhas(2,sd);for(let j=0;j<alt;j++){const q=j/alt,hw=(w/2+5)*(q*.82+q**4*.18);for(let i=-Math.ceil(hw);i<hw;i++){const u=i/hw,s=f(i+200,j)+(u<-.62?-1:u>.58?2:u>.1&&pont(i+99,j)>.7?1:0);t.px(x+i,y-alt+j,m,Math.abs(Math.abs(u+.02)-.6)*hw<.8?(u<0?0:3):s);}}
    t.cx(x-w/2-5,y,w+10,1,m,1);t.cx(x-w/2-5,y+1,w+10,2,m,5);t.sombra(x-w/2,y+3,w,7,2,1);t.cx(x-1,y-alt-12,2,13,M.ouro,(i,j)=>i?3:1);t.cx(x-2,y-alt-6,4,3,M.ouro,(i,j)=>j+i);},
  /* água-furtada sobre o telhado */
  furtada(t,x,y,m,par=M.reboco,luz=1){t.sombra(x+24,y-20,10,24,1);t.cx(x,y-18,24,18,par,(i,j)=>i>20?3:1);P.janela(t,x-4,y-21,{luz,fr:M.madeira,alta:-6});P.empena(t,x,y-14,24,13,12,m,par,x);t.sombra(x,y,26,3,2);},
  chamine(t,x,y,h=34){t.sombra(x+14,y-h+16,12,h-10,1);const f=blocos(7,4,2,x);t.cx(x,y-h,14,h,M.telha,(i,j)=>f(i,j)+(i<3?-1:i>10?1:0));t.cx(x-2,y-h-4,18,5,M.pedra_clara,(i,j)=>j===0?0:j===4?5:i>13?3:1);for(const q of [1,8])t.cx(x+q,y-h-9,5,5,M.telha,(i,j)=>j===0?6:i===0?0:i===4?4:2);t.fumo.push([x+4,y-h-10]);},
  /* toldo listrado com babado e sombra na parede */
  toldo(t,x,y,n,cor=M.toldo_verm,h=22){const w=n*T;t.sombra(x+2,y+h,w+3,11,2,1);for(let j=0;j<h+5;j++)for(let i=-Math.round(j/7);i<w+Math.round(j/7);i++){const f=Math.floor((i+320)/8),lx=(i+320)%8,m=f&1?cor:M.toldo_creme;if(j>=h){if(j-h>[1,3,4,4,4,4,3,1][lx])continue;t.px(x+i,y+j,m,j===h?4:lx>5?4:3);}else t.px(x+i,y+j,m,j===0?0:j<4?1:j<h*.55?1+(pont(i+99,j)<j/h*.8):j<h-3?2:j===h-1?0:2);}t.cx(x,y-2,w,2,M.madeira,(i,j)=>j?5:1);},
  /* vitrine 64×32 */
  vitrine(t,x,y,w=52,h=28,sd=1){t.cx(x-3,y-3,w+6,h+6,M.madeira,(i,j)=>i===0||j===0?1:i===w+5||j===h+5?5:3);t.cx(x,y,w,h,M.janela_luz,(i,j)=>{const d=Math.abs(i-w/2)/w+Math.abs(j-h*.4)/h;return d<.3?0:d<.55?1:d<.8?2:3;});for(let i=1;i<w/17;i++)t.cx(x+i*17,y,2,h,M.madeira,3);t.cx(x,y+h-9,w,2,M.madeira,(i,j)=>j?5:2);
    for(let i=2;i<w-5;i+=6){const q=hash(i,sd,9),k=[M.flor,M.folha,M.ouro,M.agua,M.telha][q*5|0],a=4+(q*31%4|0);if(i%17<13)t.cx(x+i,y+h-9-a,4,a,k,(b,c)=>c===0?1:b===3?4:2);}t.luzes.push({x:x+w/2,y:y+h*.6,r:74,k:.75});},
  sacada(t,x,y,w){t.sombra(x,y+5,w,12,2,1);t.cx(x-2,y,w+4,5,M.pedra_clara,(i,j)=>j===0?0:j===4?5:2);for(const q of [4,w-10])t.cx(x+q,y+5,6,7,M.pedra_clara,(i,j)=>i+j>8?5:3);for(let i=0;i<w;i+=5)t.cx(x+i,y-13,2,13,M.ferro,(a)=>a?5:3);t.cx(x-1,y-15,w+2,3,M.ferro,(i,j)=>j===0?1:j===2?6:3);},
  ameias(t,x,y,w,m){for(let i=0;i<w;i+=16)t.cx(x+i,y-10,Math.min(10,w-i),11,m,(a,j)=>j===0?0:a===0?1:a>7?4:2);t.cx(x-3,y,w+6,7,m,(i,j)=>j===0?0:j===6?5:2);for(let i=0;i<w;i+=10)t.cx(x+i,y+7,5,4,m,(a,j)=>j===3?5:3);t.sombra(x,y+7,w,6,1);},
  lanterna(t,x,y){t.cx(x-1,y-5,8,2,M.ferro,3);t.cx(x+5,y-3,2,2,M.ferro,4);t.cx(x+3,y-1,6,8,M.janela_luz,(i,j)=>i===0||i===5?3:j<2?1:0);t.cx(x+2,y-2,8,1,M.ferro,2);t.cx(x+2,y+7,8,1,M.ferro,5);t.luzes.push({x:x+6,y:y+4,r:58,k:.8});},
  placa(t,x,y,ico,m=M.madeira){t.cx(x,y-4,24,2,M.ferro,(i,j)=>j?5:2);t.cx(x+3,y-2,1,3,M.ferro,4);t.cx(x+20,y-2,1,3,M.ferro,4);t.cx(x,y+1,24,18,m,(i,j)=>i===0||j===0?0:i===23||j===17?5:i===1||i===22||j===1||j===16?3:2);ico.forEach((l,j)=>[...l].forEach((c,i)=>{if(c!==".")t.px(x+4+i,y+3+j,c==="a"?M.ouro:M.toldo_creme,c==="a"?1:c==="b"?0:4);}));},
};
const quinas=(t,x,y,w,h,m=M.pedra_clara)=>{for(let j=0;j<h;j+=8)for(const [q,L] of [[x,1],[x+w,0]]){const c=(j/8&1)?10:14;t.cx(L?q:q-c,y+j,c,8,m,(i,k)=>k===7?4:k===0||(L&&i===0)?0:i===c-1?3:L?1:2);}};
/* lado da luz mais claro, lado oposto mais escuro */
const volume=(t,x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w;if(u>.86+pont(x+i,y+j)*.1)t.sobe(x+i,y+j,1);}};
const CANECA=["................",".bbbbbbbb.......",".aaaaaaaabbb....",".aaaaaaaab.b....",".aaaaaaaab.b....",".aaaaaaaab.b....",".aaaaaaaabbb....",".aaaaaaaa.......",".aaaaaaaa.......","..aaaaaa........","................"];
const PAO=["................","....bbbbbb......","..aaaaaaaaaa....",".aabaabaabaaa...",".aaabaabaabaa...",".aaaaaaaaaaaa...",".caaaaaaaaaac...","..cccccccccc....","................"];
function novo(w,h){const t=new Tela(w,h);t.b=h-4;return t;}
/* ============ 4. OBJETOS ============ */
const OBJ={
  poste(){const t=novo(28,84),b=t.b;t.cx(8,b-8,12,8,M.ferro,(i,j)=>j===0?0:j===7?6:i>8?5:3);t.cx(10,b-12,8,4,M.ferro,(i)=>i<2?1:i>5?5:3);t.cx(12,b-54,4,43,M.ferro,(i,j)=>i===0?1:i===3?6:j%14===0?1:3);t.cx(7,b-55,14,2,M.ferro,(i,j)=>j?5:1);t.cx(8,b-70,12,15,M.janela_luz,(i,j)=>i===0||i===11?3:Math.hypot(i-5.5,j-8)<4?0:1);t.cx(13,b-70,1,15,M.ferro,3);for(const q of [7,20])t.cx(q,b-70,1,15,M.ferro,4);for(let j=0;j<5;j++)t.cx(6+j,b-75+4-j+0,16-j*2,1,M.ferro,j===4?0:2);t.cx(13,b-79,2,4,M.ferro,1);t.luzes.push({x:14,y:b-62,r:96,k:1.05});return t.selout();},
  arvore(sd=1,w=104,h=128){const t=novo(w,h),b=t.b,c=w/2;t.cx(c-5,b-44,11,44,M.madeira,(i,j)=>(i<2?1:i>7?5:2)+(hash(i,j>>2,sd)>.75?1:0));t.linha(c,b-40,c-16,b-60,M.madeira,3,4);t.linha(c+2,b-40,c+18,b-58,M.madeira,4,4);
    const L=[];for(let i=0;i<17;i++){const a=hash(i,1,sd)*6.28,r=Math.sqrt(hash(i,2,sd));L.push([c+Math.cos(a)*r*w*.29,h*.38+Math.sin(a)*r*h*.21,13+hash(i,3,sd)*7]);}L.sort((p,q)=>p[1]-q[1]);
    for(const [x,y,r] of L)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=ruido(x+i,y+j,3,sd),d=Math.hypot(i,j)/r+(k-.5)*.4;if(d>1)continue;const l=(-i*.55-j*.8)/r+(ruido(x+i,y+j,2.4,sd+5)-.5)*1.1-(y/h-.38)*1.1;t.px(x+i,y+j,M.folha,l>.72?0:l>.3?1:l>-.15?2:l>-.62?3:l>-1?4:5);}
    return t.selout();},
  canteiro(n=2,sd=1){const w=n*24,t=novo(w+8,52),b=t.b;const f=blocos(12,7,2,sd);t.cx(4,b-14,w,14,M.pedra_clara,(i,j)=>j<3?(j===0?0:1):j===3?4:j>11?5:f(i,j)+1);for(let i=2;i<w-2;i++)for(let j=0;j<24;j++){const q=ruido(i,j,5,sd)*.6+hash(i>>1,j>>1,sd)*.4,top=(ruido(i,0,9,sd+2))*12;if(j<top)continue;const fl=hash(i>>1,j>>1,sd+7)>.9;t.px(4+i,b-36+j,fl?M.flor:M.folha,fl?(j&1?2:1):j<top+3?1:q>.6?1:q>.42?2:q>.28?3:4);}return t.selout();},
  barril(){const t=novo(24,32),b=t.b;for(let j=0;j<24;j++){const hw=8+Math.sin(j/23*3.14)*2;for(let i=-Math.round(hw);i<hw;i++){const u=i/hw;t.px(12+i,b-24+j,j===5||j===17?M.ferro:M.madeira,(j===5||j===17?2:1)+(u<-.5?0:u>.6?3:u>.1?1:0)+((i+20)%4===0?1:0));}}for(let i=-8;i<8;i++)for(let j=-3;j<4;j++)if((i/8)**2+(j/3.5)**2<1)t.px(12+i,b-24+j,M.madeira,(i/8)**2+(j/3.5)**2>.65?1:4);return t.selout();},
  caixa(k=0){const t=novo(28,34),b=t.b;t.cx(2,b-18,24,18,M.madeira,(i,j)=>i<3||i>20||j<3||j>14?(i===0||j===0?0:i===23||j===17?5:1):j%5===0?4:2);t.cx(2,b-26,24,8,M.madeira,(i,j)=>j===0?0:j===7?4:i%6===5?4:1);if(k)for(let i=0;i<19;i++)for(let j=0;j<9;j++){const q=hash(i>>2,j>>2,k);t.px(5+i,b-29+j,k===1?M.flor:k===2?M.ouro:M.folha,(i%4===0||j%4===0?4:1)+(q>.6?1:0));}return t.selout();},
  banco(){const t=novo(56,30),b=t.b;for(const q of [6,46]){t.cx(q,b-10,4,10,M.ferro,(i)=>i?5:2);t.cx(q,b-22,3,12,M.ferro,(i)=>i?5:2);}for(const j of [-21,-17])t.cx(3,b+j,50,3,M.madeira,(i,k)=>k===0?0:k===2?4:1);t.cx(2,b-12,52,5,M.madeira,(i,k)=>k===0?0:k===4?5:k===2?3:1);return t.selout();},
  barraca(cor=M.toldo_verm,sd=1){const w=70,t=novo(w+16,112),b=t.b,x=8;for(const q of [2,w-7])P.viga(t,x+q,b-74,5,74);t.cx(x+4,b-66,w-8,40,M.madeira,5);t.cx(x+2,b-34,w-4,12,M.madeira,(i,j)=>j===0?0:j===11?5:1);for(let q=0;q<3;q++){const X=x+q*23,k=[M.flor,M.ouro,M.folha,M.telha,M.toldo_creme][(q+sd)%5];t.cx(X,b-36,21,9,M.madeira,(i,j)=>j===0?0:j===8||i===20?5:2);for(let i=1;i<20;i++)for(let j=-6;j<4;j++){const cx=i%5-2,cy=(j+40)%5-2;if(cx*cx+cy*cy<6&&j>-6+Math.abs(i-10)*.3)t.px(X+i,b-36+j,k,cx+cy<-1?0:cx+cy>1?4:2);}}t.cx(x+2,b-22,w-4,22,M.madeira,(i,j)=>i%14===0?5:j>19?5:i%14===1?1:2+(hash(i>>2,j>>3,sd)>.7));t.luzes.push({x:x+w/2,y:b-52,r:62,k:.7});P.toldo(t,x-3,b-94,w+6,cor,28);t.cx(x+w/2-3,b-62,6,8,M.janela_luz,(i,j)=>i===0||i===5?3:0);return t.selout();},
  carroca(){const t=novo(84,56),b=t.b;t.cx(14,b-34,54,16,M.madeira,(i,j)=>j===0?0:j===15?5:j%5===4?4:2);for(let i=0;i<48;i++)for(let j=0;j<14;j++)if(j>4*Math.abs(Math.sin(i/9))+1)t.px(17+i,b-46+j,M.ouro,hash(i,j>>1,3)>.6?1:hash(i,j,4)>.75?4:2);t.linha(68,b-24,82,b-14,M.madeira,2,3);for(const q of [26,54])for(let j=-12;j<13;j++)for(let i=-12;i<13;i++){const d=Math.hypot(i,j),a=Math.abs(((Math.atan2(j,i)*4/Math.PI)+16)%1-.5)>.36;if(d<12.4&&(d>9||d<3||a))t.px(q+i,b-12+j,M.madeira,d>9?(i+j<0?1:4):d<3?1:3);}return t.selout();},
  pombo(v=0){const t=novo(12,12),b=t.b;[["..aa....","..aac...","..bbbbd.",".abbbbdd","..bbbd..","...c.c.."]][0].forEach((l,j)=>[...l].forEach((q,i)=>{if(q!==".")t.px(v?9-i:2+i,b-6+j,M.pedra_fria,{a:1,b:2,c:5,d:4}[q]);}));return t;},
  vaso(){const t=novo(24,40),b=t.b;t.cx(6,b-12,12,12,M.telha,(i,j)=>j<3?(i>8?3:0+(j===2?4:0)):i<3?1:i>8?4:2);for(let i=0;i<20;i++)for(let j=0;j<20;j++){const d=Math.hypot(i-10,j-10)/10+(ruido(i,j,3,4)-.5)*.6;if(d<1){const l=(20-i-j)/20+hash(i>>1,j>>1,2)-.5;t.px(2+i,b-31+j,M.folha,l>.6?0:l>.2?1:l>-.2?2:l>-.6?3:4);}}return t.selout();},
  /* fonte de dois pratos */
  fonte(){const t=novo(232,214),c=116,cy=t.b-84,q=.62;const el=(y,r,f)=>{for(let j=-Math.ceil(r*q);j<=r*q;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j/q);if(d<=r)f(i,j,d,y);}};
    const muro=(y,r,h,m)=>{for(let i=-r;i<=r;i++){const e=Math.sqrt(Math.max(0,r*r-i*i))*q,u=i/r,a=Math.asin(lim(u,-1,1))*r;for(let j=0;j<h;j++){const k=((Math.round(a)+640)%20),s=(j===0?1:j>h-4?5:k===0?4:k===1?1:2)+(u<-.55?-1:u>.55?1:0);t.px(c+i,y+e+j,m,s);}}};
    const bacia=(y,r,h,bd)=>{muro(y,r,h,M.pedra_clara);el(y,r,(i,j,d)=>{const a=(Math.atan2(j/q,i)*r/18+99)%1;if(d>r-bd)t.px(c+i,y+j,M.pedra_clara,a<.06?3:d>r-1.5?0:d<r-bd+1.5?3:(i+j<0?0:1));else{t.px(c+i,y+j,M.agua,3);if(j<0&&d>r-bd-7)t.px(c+i,y+j,M.agua,5);}});};
    bacia(cy,106,16,11);t.cx(c-15,cy-34,30,38,M.pedra_clara,(i,j)=>(i<6?0:i>22?4:i%6===0?3:1)+(j>33?2:j<8?2:0));bacia(cy-38,52,8,6);t.cx(c-8,cy-74,16,36,M.pedra_clara,(i,j)=>(i<4?0:i>11?4:1)+(j<7?2:0));bacia(cy-76,25,6,4);t.cx(c-4,cy-94,8,18,M.pedra_clara,(i)=>i<2?0:i>5?4:1);for(let j=-6;j<7;j++)for(let i=-6;i<7;i++){const d=Math.hypot(i,j);if(d<6.5)t.px(c+i,cy-98+j,M.ouro,(-i-j)/6>.5?0:(-i-j)/6>-.4?1:3);}
    // fios de água: a animação reconhece o tom pela posição
    const fio=(x,y0,y1)=>{for(let y=y0;y<y1;y++){t.px(x,y,M.agua,1);t.px(x+1,y,M.agua,2);}};for(let i=-24;i<=24;i+=6)fio(c+i,Math.round(cy-76+Math.sqrt(625-i*i)*q+4),Math.round(cy-38+Math.sqrt(1600-i*i)*q*.9));for(let i=-50;i<=50;i+=7)fio(c+i,Math.round(cy-38+Math.sqrt(2601-i*i)*q+6),Math.round(cy+Math.sqrt(Math.max(0,4900-i*i))*q*.86));
    return t.selout();},
};

/* ============ 5. SAÍDA: ambiente por hora do dia + brilho #FFD27D das janelas, em degraus pontilhados ============ */
const HORA={dia:{amb:[1,.985,.94],luz:.12,nev:[196,206,214]},tarde:{amb:[.93,.79,.76],luz:.62,nev:[214,150,140]},noite:{amb:[.36,.42,.70],luz:1.05,nev:[52,64,118]}};
const QUENTE=[1,210/255,125/255];
function mapaLuz(t){const L=new Float32Array(t.w*t.h);for(const l of t.luzes){const r=l.r;for(let y=Math.max(0,l.y-r|0);y<Math.min(t.h,l.y+r);y++)for(let x=Math.max(0,l.x-r|0);x<Math.min(t.w,l.x+r);x++){const d=Math.hypot(x-l.x,(y-l.y)*1.15)/r;if(d<1)L[y*t.w+x]+=l.k*(1-d)**2;}}
  for(let i=0;i<L.length;i++){const v=Math.min(1.1,L[i])*9,f=Math.floor(v);L[i]=(f+(v-f>pont(i%t.w,i/t.w|0)?1:0))/9;}return L;}
function cor(t,L,h,i,out,s=t.s[i]){const m=t.m[i],o=i*4;if(!m){out[o+3]=0;return;}const c=RGB[m][s],e=m===M.janela_luz?1:0,l=L?L[i]*h.luz:0,n=t.nv?t.nv[i]:0;
  for(let k=0;k<3;k++){const a=e?Math.max(h.amb[k],.96-(k*.02)):h.amb[k];let v=c[k]*(a+l*QUENTE[k]*(e?0:1.05))+(e?0:l*QUENTE[k]*26);if(n)v=v*(1-n)+h.nev[k]*n;out[o+k]=v>255?255:v;}out[o+3]=255;}
module.exports={PALETA,M,RGB,P,OBJ,CANECA,PAO,Tela,novo,quinas,volume,hash,ruido,pont,blocos,telhas,lim,mapaLuz,cor};
})();
