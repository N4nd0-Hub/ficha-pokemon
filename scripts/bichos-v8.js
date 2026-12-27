/* ============================================================
   V8 — Bichos: os Pokémon do mapa ganham corpo.
   Cada Pokémon é uma imagem só. Aqui ela é cortada em cabeça, tronco e pernas
   e remontada quadro a quadro, sempre em pontos inteiros: pisa, respira, pula,
   nada, rasteja, voa, come, dorme. O jeito de andar vem da forma do corpo.
   ============================================================ */
(function(root){
  "use strict";
  /* forma do corpo, uma letra por número da Pokédex (1 bola · 2 serpente · 3 peixe · 4 com braços · 5 geleia · 6 em pé · 7 só pernas · 8 quatro patas · 9 asas · a tentáculos · b cabeças · c humanoide · d asas de inseto · e carapaça) */
  const FORMA="888666666e2de2d99988992286668868866688cc997cceecd5b886666887cc66c6ccc55aa4cc88864b9773344111462ccee11b766cc61b86676553355cdc66c8323188887aae69c99922666888c88666889999eed3386ccc99866c66cc66661cd768896115811292c63dec6662288e3a99988588786c6cc66c88862699c6667668668888e1d1decc7cc9999ccced7686ced5666cc7c88cc886cc88666cc443333888466ed9cc99621133ee4455e63216164c8486c133812233c8854bccc99362cc888666c6699986cd888cc668855dbd888b722644661988c88147cc95666c6688eecca3396664c6c669d88984cb441666868ca24cc88c66286666886888886666668c999887aa996c6ccc36ccce4ce1e1c553886c85ee669458699cc8688ccc1149955b888c444aa3ee1abbb3336c544666681143666cccc899996e886ed8884496468cc6668668cc66999e5d88444886c8665b54c7ca5bb55e26666888c6122614a15889989244899988633399988e2eee9ed8835a887e6c5c88867cc1c6ac222881c66232586644441189aac6cc64cc698cc1c66c66686666999ee9885588888817c2982293366aaaa117c5ccc6649c515ba2d766c88667362468896c6cc88c8d8363486666866688eeec866bb887cc918cccc1c998886117ae66ee76ccc5593377821188966333c882c86898886c6d66665c28838c6868b116c9c6b888881";
  const JEITO={1:"B",2:"S",3:"F",4:"P",5:"B",6:"P",7:"P",8:"Q",9:"V",a:"T",b:"B",c:"P",d:"V",e:"A"};
  /* quem não encosta no chão, tenha a forma que tiver */
  const FLUTUA=new Set([81,82,92,93,109,110,150,151,200,201,249,250,251,329,330,337,338,343,344,353,354,356,358,374,375,380,381,384,385,386,425,426,429,433,436,437,462,476,478,479,480,481,482,487,488,491,517,518,562,563,577,578,579,581,592,593,602,603,604,607,615,635,641,642,645,679,680,703,708,717,720,738,764,774,781,785,786,787,788,789,790,792,793,797,800,804,854,855,873,885,886,887,890,898,969,970,987,1005,1012,1013,1025]);
  function jeito(id,types=[]){id=Number(id)||0;if(FLUTUA.has(id))return "V";const c=FORMA[id-1];if(c&&JEITO[c])return JEITO[c];const T=(types||[]).map(String);return T.includes("Flying")?"V":T.includes("Ghost")?"V":"P";}
  const idDe=u=>{const m=/\/(\d+)\.(?:png|webp|gif)/.exec(String(u||""));const n=m?Number(m[1]):0;return n>0&&(n<=1025||n>10000&&n<10400)?n:0;};

  /* ---------- quadros: r linhas a menos no tronco · ln inclina · hd/hx cabeça · a/b pernas · w onda · fl asas · tl gangorra · up altura · dx lado · sit pernas dobradas ---------- */
  const S=(f,n,o=0)=>Math.sin((f/n+o)*6.28318),Z=Object.freeze({r:0,ln:0,hd:0,hx:0,a:0,b:0,w:0,wp:0,fl:0,tl:0,up:0,dx:0,sit:0,vira:0,al:1,sink:0});
  const DUR={feliz:1.3,pulo:.62,come:2.4,truque:1.9,danca:2.6,olha:1.7,fareja:1.7,coca:1.3,sacode:.9,espreguica:1.7,susto:.6,bate:1.5,cavuca:1.6,gira:.9,acorda:.9,mergulha:1.1,recusa:1};
  const FPS={parado:6,anda:16,dorme:2.4,senta:3};
  function salto(k,alt){ // 0..1: agacha, sobe esticado, desce, amassa
    if(k<.16)return {r:3};if(k<.84){const u=(k-.16)/.68;return {up:Math.round(Math.sin(u*Math.PI)*alt),r:u<.3||u>.75?-2:-1};}return {r:k<.93?3:1};}
  function pose(j,act,u,ph=0){
    const voa=j==="V",agua=j==="F",ar=voa||agua||j==="T",o={...Z};
    const base=f=>{if(voa){o.up=5+Math.round(S(f,12)*1.6);o.fl=Math.round(S(f,4)*3);}else if(agua||j==="T"){o.up=4+Math.round(S(f,14)*1.4);o.w=1;o.wp=f/8;}};
    if(act==="anda"){
      const f=Math.floor(ph*8)%8,L1=[0,1,3,2,0,0,0,0],L2=[0,0,0,0,0,1,3,2];
      if(j==="P"){o.a=L1[f];o.b=L2[f];o.up=[0,1,1,1,0,1,1,1][f];o.ln=1;o.hd=[1,0,0,0,1,0,0,0][f];o.dx=[0,0,1,0,0,0,-1,0][f];}
      else if(j==="Q"){o.a=[2,1,0,0,0,0,1,2][f];o.b=[0,0,1,2,2,1,0,0][f];o.up=[1,2,1,0,0,0,0,0][f];o.tl=[1,0,-1,-1,-1,0,1,1][f];o.hd=[0,-1,0,1,1,1,0,0][f];}
      else if(j==="A"){o.a=[0,2,0,1][f&3];o.b=[2,0,1,0][f&3];o.dx=[0,1,0,-1][f&3];}
      else if(j==="S"){o.w=2;o.wp=-f/8;o.r=[0,1,2,1,0,-1,-1,0][f];o.ln=1;}
      else if(j==="B"){o.r=[3,1,-2,-2,-1,-2,1,3][f];o.up=[0,2,6,8,8,6,2,0][f];}
      else{const g=Math.floor(ph*12);if(voa){o.up=6+Math.round(S(g,8)*1.6);o.fl=Math.round(S(g,3)*4);}else{o.up=4+Math.round(S(g,10)*1.4);o.w=2;o.wp=-g/6;}o.ln=2;}
      return o;}
    if(act==="dorme"){const f=Math.floor(u*FPS.dorme)%8,q=[0,0,1,1,2,2,1,1][f];o.sit=1;o.r=(voa||agua?2:1)+q;o.hd=1;o.ln=0;return o;}
    if(act==="senta"){const f=Math.floor(u*FPS.senta)%8;o.sit=1;o.r=f>3?1:0;o.hd=f>4&&f<7?1:0;return o;}
    const D=DUR[act],k=D?u/D:0;
    if(!D||k>=1){const f=Math.floor(u*FPS.parado);
      if(ar){base(Math.floor(u*(voa?11:7)));return o;}
      const q=f%8;if(j==="S"){o.w=1;o.wp=f/10;}else if(j==="B"){o.r=[0,0,1,2,2,1,0,-1][q];}else{o.r=[0,0,0,1,1,1,1,0][q];o.hd=[0,0,0,0,1,1,0,0][q];}return o;}
    const f=Math.floor(u*14);
    if(act==="pulo")Object.assign(o,salto(k,9));
    else if(act==="feliz"){const n=k<.5?k*2:k*2-1;Object.assign(o,salto(n,12));o.vira=k>=.5?1:0;if(o.up>3){o.a=2;o.b=2;}if(voa)o.fl=(f&1)*5-2;}
    else if(act==="susto"){o.up=k<.6?Math.round(Math.sin(k/.6*Math.PI)*7):0;o.r=k<.6?-2:1;o.ln=-1;}
    else if(act==="come"){const g=Math.floor(u*7);o.ln=k<.12||k>.92?1:3;o.hd=k<.12||k>.92?1:[2,4,3,4][g&3];o.r=1;o.w=0;}
    else if(act==="fareja"){const g=Math.floor(u*8);o.ln=k<.14||k>.88?1:4;o.hd=k<.14||k>.88?1:[3,2,3,3][g&3];o.hx=[0,1,0,-1][g&3];}
    else if(act==="olha"){o.hd=-1;o.hx=k<.3?1:k<.7?0:-1;o.vira=k>.35&&k<.78?1:0;}
    else if(act==="coca"){o.b=[0,3,1,4][f&3];o.tl=-1;o.hd=1;o.ln=-1;o.hx=f&1;}
    else if(act==="sacode"){o.w=2;o.wp=f/2.6;o.dx=f&1?1:-1;}
    else if(act==="espreguica"){o.r=k<.25?2:k<.7?-3:k<.85?1:0;o.ln=k>.25&&k<.7?-2:0;o.hd=k>.25&&k<.7?-1:0;}
    else if(act==="danca"){const g=Math.floor(u*6.2),q=g&3;o.ln=[3,0,-3,0][q];o.up=q&1?2:0;o.r=q&1?-1:1;o.a=q===0?2:0;o.b=q===2?2:0;o.vira=(g>>2)&1;if(voa)o.fl=q&1?4:-3;}
    else if(act==="bate"){const q=Math.floor(u*8)%6;o.ln=[-2,-3,5,5,2,0][q];o.dx=[2,3,-5,-4,-2,0][q];o.r=[1,2,-1,0,0,0][q];o.a=q===2?1:0;}
    else if(act==="cavuca"){const q=f&3;o.ln=3;o.hd=2;o.a=[0,2,3,1][q];o.b=[3,1,0,2][q];o.up=0;o.dx=q&1;}
    else if(act==="gira"){o.gira=Math.floor(u*16)%8;o.up=Math.round(Math.sin(k*Math.PI)*6);}
    else if(act==="acorda"){o.sit=k<.35?1:0;o.r=k<.35?4:k<.6?-3:0;o.dx=k>.6&&(f&1)?1:0;}
    else if(act==="recusa"){o.hx=[-2,0,2,0][f&3];o.ln=-2;}
    else if(act==="mergulha"){o.up=Math.round(Math.sin(Math.min(1,k*1.4)*Math.PI)*12);o.sink=k>.7?Math.round((k-.7)/.3*8):0;}
    else if(act==="truque"){if(k<.3){o.r=2+(f&1);o.dx=f&1?1:-1;o.ln=-2;}else if(k<.85){o.r=-2;o.ln=4;o.dx=f&1?-2:-1;}else o.r=1;}
    if(ar&&act!=="truque"){o.up+=4;if(voa&&!o.fl)o.fl=Math.round(S(f,4)*3);}else if(ar){o.up+=5;if(voa)o.fl=f&1?3:-2;}
    return o;
  }
  /* o truque muda com o tipo: além da pose, o que o corpo faz */
  const TRUQUE={Fire:["jato",["#fff2a0","#ffb030","#f05a20","#b82a18"]],Water:["jato",["#ffffff","#bfeaff","#5fb4ea","#2f7cc8"]],Ice:["jato",["#ffffff","#d8f4ff","#9cdcf4","#68b0e0"]],Poison:["bolha",["#f0b8ff","#c060d8","#8030a0","#a0e060"]],Dragon:["jato",["#e0d0ff","#8c70f8","#4c48d0","#58e0f0"]],Grass:["folha",["#d8f88c","#7cd050","#3c9444","#ffb0d0"]],Electric:["raio",["#ffffff","#fff48c","#f8d030","#c89018"]],Psychic:["levita",["#ffe0f4","#f878c0","#b048c8","#80e0ff"]],Ghost:["some",["#e0c8ff","#9068d8","#503c98","#28204c"]],Fairy:["brilho",["#ffffff","#ffd0ec","#ff90d0","#fff0a0"]],Dark:["some",["#8078a0","#483c68","#281c40","#d04870"]],Ground:["cava",["#f0d090","#c89858","#94643c","#6c4430"]],Rock:["pedra",["#e0d0a8","#b09868","#807050","#584838"]],Fighting:["soco",["#ffffff","#ffe0a0","#f08048","#c03028"]],Flying:["voo",["#ffffff","#dcecff","#a8c8f8","#88a8e0"]],Steel:["brilho",["#ffffff","#dce4f0","#a0b0c8","#7088a8"]],Bug:["folha",["#f0ffa0","#b8d840","#789c28","#fff0a0"]],Normal:["gira",["#ffffff","#fff0a0","#f8d060","#e8c0a0"]]};
  const truque=t=>TRUQUE[t]||TRUQUE.Normal;
  /* ajusta a pose do truque pelo tipo; k vai de 0 a 1 */
  function mexe(o,tp,k,u){const [m]=truque(tp),mid=k>.28&&k<.86,q=(k-.28)/.58;
    if(m==="levita"&&mid){o.up+=Math.round(Math.sin(q*Math.PI)*15);o.ln=0;o.dx=0;}
    else if(m==="some"){o.al=k<.28?1:k<.42?1-(k-.28)/.14:k<.66?0:k<.8?(k-.66)/.14:1;o.ln=0;}
    else if(m==="cava"){o.sink=k<.24?0:k<.4?(k-.24)/.16*40|0:k<.66?40:k<.7?20:0;if(k>.7&&k<.95){o.up+=Math.round(Math.sin((k-.7)/.25*Math.PI)*13);o.r=-2;}o.ln=0;}
    else if(m==="voo"&&mid){o.up+=Math.round(Math.sin(q*Math.PI)*26);o.dx=Math.round(Math.sin(q*6.283)*-14);o.vira=q>.25&&q<.75?1:0;o.fl=Math.floor(u*14)&1?5:-3;}
    else if(m==="gira"&&mid){o.gira=Math.floor(u*18)%8;o.up+=Math.round(Math.sin(q*Math.PI)*7);o.ln=0;}
    else if(m==="soco"&&mid){const g=Math.floor(u*9)%3;o.dx=[-2,-8,-4][g];o.ln=[0,6,3][g];o.r=0;}
    else if(m==="brilho"&&mid){o.ln=0;o.dx=0;o.r=-3;o.up+=2;}
    else if(m==="raio"&&mid){o.ln=0;o.dx=Math.floor(u*24)&1?1:-1;o.r=-2;}
    else if(m==="pedra"&&mid){const g=(q*3)%1;Object.assign(o,{r:0},salto(g,8));o.ln=0;}
    return o;}

  /* ---------- corte e montagem ---------- */
  const novo=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,w);c.height=Math.max(1,h);return c;};
  const REC=new WeakMap(),GUARDA=new WeakMap(),PX=10,PT=6;
  /* tira a borda vazia: os pés precisam encostar no chão */
  function limpa(im){let c=REC.get(im);if(c)return c;const w=im.width,h=im.height;c=im;try{const q=novo(w,h),g=q.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>60){if(x<x0)x0=x;if(x>=x1)x1=x+1;if(y<y0)y0=y;if(y>=y1)y1=y+1;}if(x1>x0&&(x0||y0||x1<w||y1<h)){c=novo(x1-x0,y1-y0);c.getContext("2d").drawImage(q,x0,y0,x1-x0,y1-y0,0,0,x1-x0,y1-y0);}}catch(e){}REC.set(im,c);return c;}
  /* linhas do tronco que somem (r>0) ou se repetem (r<0), bem espalhadas: o rosto fica inteiro */
  function linhas(a,b,r){const n=b-a,L=[];if(n<=0)return L;if(r>0){r=Math.min(r,Math.max(0,n-2));const m=n-r;for(let i=0;i<m;i++)L.push(a+Math.min(n-1,Math.floor((i+.5)*n/m)));}else{const m=n-r;for(let i=0;i<m;i++)L.push(a+Math.min(n-1,Math.floor((i+.5)*n/m)));}return L;}
  function monta(im,j,o){
    const w=im.width,h=im.height,semP=/[BSFVT]/.test(j),lh=semP?0:Math.max(3,Math.round(h*.2)),hy=Math.max(4,Math.round(h*(j==="Q"||j==="A"?.36:.42))),esc=Math.max(.6,Math.min(1.45,h/33)),E=v=>Math.round(v*esc);
    const W=w+PX*2,H=h+PT*2+4,c=novo(W,H),g=c.getContext("2d");g.imageSmoothingEnabled=false;const B=H-1,meio=w>>1;
    const dob=o.sit&&lh?lh-1:0,tronco=linhas(hy,h-lh,E(o.r)),y2=B-lh+dob; // y2: onde acaba o tronco
    if(lh&&!dob){const a=Math.min(lh-1,E(o.a)),b=Math.min(lh-1,E(o.b));g.drawImage(im,0,h-lh,meio,lh,PX,B-lh-a,meio,lh);g.drawImage(im,meio,h-lh,w-meio,lh,PX+meio,B-lh-b,w-meio,lh);if(a||b){/* tampa o vão entre a perna erguida e o corpo */g.drawImage(im,0,h-lh-1,w,1,PX,B-lh,w,1);}}
    const alt=tronco.length+hy,off=q=>Math.round(-E(o.ln)*Math.pow(q/alt,1.25)+(o.w?Math.sin(q*.32+o.wp*6.283)*o.w*(j==="S"?.35+q/alt:1):0));
    const T=tronco.map((s,i)=>{const q=tronco.length-i;return [s,y2-q,off(q)];});
    const fita=(L,ex=0)=>{for(let i=0;i<L.length;){let n=1;while(i+n<L.length&&L[i+n][0]===L[i][0]+n&&L[i+n][1]===L[i][1]+n&&L[i+n][2]===L[i][2])n++;g.drawImage(im,0,L[i][0],w,n,PX+L[i][2]+ex,L[i][1],w,n);i+=n;}};
    fita(T);const y1=y2-tronco.length,hd=E(o.hd);if(hd<0&&T.length)g.drawImage(im,0,hy,w,1,PX+T[0][2],y1-1,w,1);
    const C=[];for(let y=0;y<hy;y++)C.push([y,y1-hy+y+hd,off(tronco.length+hy-y)]);fita(C,E(o.hx));if(dob){/* sentado: fecha o contorno embaixo */g.globalCompositeOperation="source-atop";g.fillStyle="rgba(18,14,26,.86)";g.fillRect(0,B-1,W,1);g.globalCompositeOperation="source-over";}
    const fl=E(o.fl),tl=E(o.tl);if(!fl&&!tl)return c;
    const d=novo(W,H),k=d.getContext("2d"),cx=PX+w/2,dy=x=>{const u=(x-cx)/(w/2);return Math.round(tl*u-fl*Math.pow(Math.min(1.2,Math.abs(u)),1.7));};
    for(let x=0;x<W;){const v=dy(x);let n=1;while(x+n<W&&dy(x+n)===v)n++;k.drawImage(c,x,0,n,H,x,v,n,H);x+=n;}
    return d;
  }
  function quadro(im,j,o){let M=GUARDA.get(im);if(!M)GUARDA.set(im,M=new Map());const wp=o.w?((Math.round(o.wp*8)%8)+8)%8:0,k=[j,o.r,o.ln,o.hd,o.hx,o.a,o.b,o.w,wp,o.fl,o.tl,o.sit].join();let c=M.get(k);if(!c){if(M.size>220)M.clear();c=monta(im,j,{...o,wp:wp/8});M.set(k,c);}return c;}
  /* desenha com os pés em (x,y) da tela. st guarda para que lado olhava, para virar em três quadros */
  function desenha(g,img,x,y,a,st={}){
    const im=limpa(img),t=a.t||0,L=a.leve,u=a.act?t-a.a0:t+(a.i||0)*1.7;let act=a.mv?"anda":a.act||"";if(DUR[act]&&u>=DUR[act])act="";
    let o=L?{...Z,sit:act==="dorme"||act==="senta"?1:0}:pose(a.j||"P",act,act?u:t+(a.i||0)*1.7,a.ph??t*2.4+(a.i||0)*.3);
    if(act==="truque"&&!L)o=mexe(o,a.tipo,u/DUR.truque,u);
    let rt=!!a.rt;if(o.vira)rt=!rt;if(st.rt==null)st.rt=rt;if(st.rt!==rt){st.rt=rt;st.vt=t;}
    let larg=1;const v=t-(st.vt??-9);if(!L&&v>=0&&v<.15){larg=v<.04?.7:v<.09?.34:.75;if(v<.055)rt=!rt;}
    if(o.gira!=null){larg=[1,.7,.3,.7,1,.7,.3,.7][o.gira];if(o.gira>2&&o.gira<7)rt=!rt;}
    const up=o.up+(a.up||0),sg=rt?-1:1,X=Math.round(x+o.dx*sg),Y=Math.round(y-up),sm=Math.max(3,Math.round(Math.min(15,im.width*.3)*(1-Math.min(.5,up/40))));
    if(a.sombra&&o.sink<20&&o.al>.3)a.sombra(sm);
    if(o.al>0){const c=quadro(im,a.j||"P",o),w=Math.max(2,Math.round(c.width*larg)),h=c.height-1-o.sink;if(h>2){const al=g.globalAlpha;g.globalAlpha=al*o.al;g.save();g.translate(X,0);if(rt)g.scale(-1,1);g.drawImage(c,0,0,c.width,h,-Math.round(w/2),Y-h,w,h);g.restore();g.globalAlpha=al;}}
    return {topo:im.height-o.r-(o.sit?Math.round(im.height*.2):0)+up-o.sink,sg,X,Y,boca:Math.round(im.height*.55)-o.hd-(o.sit?4:0)+up,w:im.width,act,u,al:o.al};
  }

  /* ---------- a arte: o sprite do Pokémon refeito em pontos do mapa ----------
     cada ponto é a média do pedaço que ele cobre (o traço escuro ganha), com 18 cores e contorno. O tamanho vem da altura da espécie */
  const ALT="dgobhmagl7dh7bg7hk7d7iou9ebg9ejafkbjbhagelaei7ggk5d9gemagdobgjfjkekldgmfl9gkgmil7geknhmfi7kjlkugl9jai9o9gkkibigohgq9ibjehjkkhjkkfus77gefe9gajnpmlonuqo9finafmbhqendlgkahnai7777b5kbek99eih9bee7ei9kfgaodajkbikhubkanbkfbnde9hbbffpmbknahbkidk9bdikopobiouubafm9fo9dkag9a7bgdiaikagj7dbi9elae9iekoaeebgkgq5gbhab9fpbjbk99db79menoudoadfhdho9j9hjtgi9fbhakgkdkbu7gbhelobibdkehk9mngbbhkbilmnokouuu7m9hqafi9em7biag7gafk5fflaj5af7i9dh9a7fi9i9iffag59gajabbagdkobdieoejdjk9iggqhimronlkogeosflkqj7777uumuuk97k5u9beuaglaekah9fi9hbhbgbgbh7biel9fm9f7dhbikaekjk7ai9is7dahgdgkbjg7kbhkamdiakbodl9a9dk7bgaj9hjbo9ag5biqi2ebg7bb5ipag7bgbgnash9edfklgtallakaik7eknhlpookkuukukbk9dl9gk7bk9g7di77ibk25hfmbpi7beem5e9e9kajanajagesjtge577eo59k9fgoakuuudam7dl9dn9bn7bh9d9akbmb25ae59dgs7n7f5gbiap7di2koaoaj7oq79o75fuubilnioj52uuirnuu7urgdbuunk5s7dp7bk7do7b5eq999bi9abj7g7g7ht579queaj9ldubl259bp9eklegekl57u77jskf7iunqqonakutuubonipqohnnrujsl9fk9glainag7g5g79f777a7bkb9bqbkl7i9kah5dbifoj7f575o9ddiikjjgnlsdkboliusu7inuuoqiikuqfbnjilaep7ikot9oksuuk925ngkionuukl57";
  const tam=id=>{const c=ALT[id-1];return c==null?42:26+parseInt(c,36);};
  function pontos(im,max,N=18){
    const w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height,c=novo(w0,h0),g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);const S=g.getImageData(0,0,w0,h0).data;let x0=w0,y0=h0,xb=0,yb=0;
    for(let y=0;y<h0;y++)for(let x=0;x<w0;x++)if(S[(y*w0+x)*4+3]>60){if(x<x0)x0=x;if(x>=xb)xb=x+1;if(y<y0)y0=y;if(y>=yb)yb=y+1;}if(xb<=x0)return null;
    const w=xb-x0,h=yb-y0,k=Math.min(1,max/Math.max(w,h)),W=Math.max(1,Math.round(w*k)),H=Math.max(1,Math.round(h*k)),L=W+2,o=new ImageData(L,H+2),D=o.data,A=[];
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){let R=0,G_=0,B=0,a=0,n=0,e=0,er=0,eg=0,eb=0;const xa=X/k|0,xz=Math.max(xa+1,Math.min(w,(X+1)/k|0)),ya=Y/k|0,yz=Math.max(ya+1,Math.min(h,(Y+1)/k|0));
      for(let q=ya;q<yz;q++)for(let z=xa;z<xz;z++){const j=((q+y0)*w0+z+x0)*4;n++;if(S[j+3]<100)continue;a++;R+=S[j];G_+=S[j+1];B+=S[j+2];if(S[j]*.3+S[j+1]*.59+S[j+2]*.11<62){e++;er+=S[j];eg+=S[j+1];eb+=S[j+2];}}
      if(!a||a<n*.45)continue;A.push(e>a*.34?[X+1,Y+1,er/e,eg/e,eb/e]:[X+1,Y+1,R/a,G_/a,B/a]);}
    if(!A.length)return null;const P=[A];while(P.length<N){let bi=-1,bv=0,bc=0;P.forEach((q,i)=>{if(q.length<2)return;for(let c=2;c<5;c++){let mn=1e9,mx=-1;for(const e of q){if(e[c]<mn)mn=e[c];if(e[c]>mx)mx=e[c];}const v=(mx-mn)*Math.sqrt(q.length);if(v>bv){bv=v;bi=i;bc=c;}}});if(bi<0)break;const q=P[bi].slice().sort((a,b)=>a[bc]-b[bc]),m=q.length>>1;P.splice(bi,1,q.slice(0,m),q.slice(m));}
    const poe=(X,Y,c)=>{const j=(Y*L+X)*4;D[j]=c[0];D[j+1]=c[1];D[j+2]=c[2];D[j+3]=255;};
    for(const q of P){const m=[2,3,4].map(c=>q.reduce((s,e)=>s+e[c],0)/q.length),l=m[0]*.3+m[1]*.59+m[2]*.11,f=m.map(v=>Math.max(0,Math.min(255,(l+(v-l)*1.16-128)*1.08+130)));for(const e of q)poe(e[0],e[1],f);}
    const tem_=(X,Y)=>X>=0&&Y>=0&&X<L&&Y<H+2&&D[(Y*L+X)*4+3]===255,F=[];for(let Y=0;Y<H+2;Y++)for(let X=0;X<L;X++)if(!tem_(X,Y))for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(tem_(X+a,Y+b)){const j=((Y+b)*L+X+a)*4;F.push([X,Y,[D[j]*.22+10,D[j+1]*.2+8,D[j+2]*.26+18]]);break;}for(const q of F)poe(...q);
    const r=novo(L,H+2);r.getContext("2d").putImageData(o,0,0);return r;}
  const ARTE=new Map(),SP="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
  /* artes da mesa que olham para a direita: o mapa espera todas olhando para a esquerda */
  const DIREITA=/^(elegoop|excaliburn|manakiri|(mega )?mardevoir|platycco|raikirin|skordragon|tartusk|thesilbon|toxipico|verkjerk|mega haxorus|mega milotic|(machoke|machamp|tyranitar) \((elysium|ondu))/i;
  const virado=(...n)=>n.some(q=>DIREITA.test(String(q||"").trim()));
  const espelho=c=>{const r=novo(c.width,c.height),q=r.getContext("2d");q.translate(c.width,0);q.scale(-1,1);q.drawImage(c,0,0);return r;};
  /* devolve a arte pronta, ou null enquanto carrega. id: número do sprite (formas também). url: arte própria */
  function arte(id,shiny,url,vira){id=Number(id)||0;const k=id?id+(shiny?"s":""):url||"";if(!k)return null;let e=ARTE.get(k);if(e)return e.c;e={c:null};ARTE.set(k,e);const L=[...(id&&shiny?[SP+"shiny/"+id+".png"]:[]),...(id?[SP+id+".png"]:[]),...(url?[url]:[])],im=new Image();
    const prox=()=>{const u=L.shift();if(!u)return;if(/^https?:/.test(u))im.crossOrigin="anonymous";else im.removeAttribute?.("crossorigin");im.src=u;};im.onerror=prox;im.onload=()=>{try{e.c=pontos(im,id?tam(id):40);if(!e.c)prox();else if(vira&&!/PokeAPI/.test(im.src))e.c=espelho(e.c);}catch(_){prox();}};prox();return null;}

  /* ---------- balões desenhados à mão ---------- */
  const G={amor:["#e8405c",".11.11.","1211111","1111111","1111111",".11111.","..111..","...1..."],nota:["#4a62d8","...1111","...1111","...1..1","...1..1",".111.11","1111111",".11..1."],excl:["#e8503c","..111..","..111..","..111..","..111..","...1...",".......","..111.."],duvida:["#4a62d8",".1111..","11..11.","....11.","...11..","...1...",".......","...1..."],gota:["#3f9ae0","...1...","..111..","..111..",".11111.",".12111.",".11111.","..111.."],estrela:["#e8a020","...1...","...1...","1111111",".11111.","..111..",".11.11.",".1...1."],raiva:["#d83848","1.1.1.1",".1.1.1.","1.....1",".......","1.....1",".1.1.1.","1.1.1.1"],suor:["#58b0e8",".....1.","1...111",".1..111","....111","1....1.",".1.....","......."],fruta:["#e8503c","...33..","..3....",".11111.","1121111","1111111","1111111",".11111."],bola:["#e84048",".11111.","1111111","1111111","4422244","2222222","2222222",".22222."],folha:["#4caf50",".....11","..11111",".111311",".113111",".131111","3111...","3......"],trevo:["#4caf50",".11.11.","1111111",".11311.","...3...","1111111",".113.1.","..3...."]};
  const EMO={"❤️":"amor","💧":"gota","🎵":"nota","❗":"excl","⭐":"estrela","💢":"raiva"};
  const tem=k=>!!(G[k]||G[EMO[k]]);
  /* x,y: ponta do balão. u: segundos desde que abriu */
  function balao(g,x,y,k,u=9){const q=G[k]||G[EMO[k]];if(!q)return false;x=Math.round(x);y=Math.round(y);const P=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h);};
    if(u<.05){P(-3,-7,6,5,"#181a24");P(-2,-6,4,3,"#fffdf3");return true;}const s=u<.11?-2:0;P(-7,-17+s,14,15,"#181a24");P(-8,-16+s,16,13,"#181a24");P(-2,-3+s,4,3,"#181a24");P(-1,0+s,2,1,"#181a24");P(-6,-16+s,12,13,"#fffdf3");P(-7,-15+s,14,11,"#fffdf3");P(-1,-3+s,2,2,"#fffdf3");P(-6,-4+s,12,1,"#e0d8c4");
    const m=k==="amor"&&Math.floor(u*4)%4===0?1:0,C={1:q[0],2:"#ffffff",3:"#3a2a26",4:"#22242e"};if(q[0]&&k==="bola")C[2]="#d8dce8";for(let r=0;r<7;r++)for(let i=0;i<7;i++){const c=q[r+1][i];if(c!==".")P(i-3-(i>3?0:0),r-13+s-m,1,1,C[c]);}return true;}
  const ZE=["1111","..1.",".1..","1111"];
  function zzz(g,x,y,t){for(let i=0;i<3;i++){const k=(t*.4+i/3)%1,X=Math.round(x+k*9+Math.sin(k*7)*2),Y=Math.round(y-k*17),s=k>.55?2:1;g.globalAlpha=k<.12?k*8:k>.75?(1-k)*4:1;for(const [c,o] of [["#28304c",1],["#e8f0ff",0]])for(let r=0;r<4;r++)for(let q=0;q<4;q++)if(ZE[r][q]==="1"){g.fillStyle=c;g.fillRect(X+q*s+o,Y+r*s+o,s,s);}}g.globalAlpha=1;}

  /* ---------- o que o truque solta. at(x,y,o) é a faísca do mapa; x,y = pés, em pontos do mundo ---------- */
  const rnd=(a,b)=>a+Math.random()*(b-a),um=a=>a[Math.floor(Math.random()*a.length)];
  function solta(at,tp,k,dt,x,y,sg,w=30,h=30){const [m,C]=truque(tp),mid=k>.3&&k<.84,n=Math.max(0,dt*60),v=q=>Math.random()<q*n,dir=-sg,bx=x+dir*w*.36,by=y-h*.5;
    if(k<.28){if(v(.3)){const a=rnd(0,6.28);at(x+Math.cos(a)*20,y-h*.5+Math.sin(a)*16,{vx:-Math.cos(a)*50,vy:-Math.sin(a)*40,g:0,l:0,life:.35,c:um(C),s:1});}return;}
    if(!mid)return;
    if(m==="jato")for(let i=0;i<3;i++){if(v(.8))at(bx,by+rnd(-2,2),{vx:dir*rnd(70,130),vy:rnd(-26,12),g:tp==="Water"?120:tp==="Fire"?-60:-10,l:0,life:rnd(.35,.6),c:um(C),s:i+1});}
    else if(m==="bolha"){if(v(.5))at(bx,by,{vx:dir*rnd(20,70),vy:rnd(-30,-8),g:-16,l:0,life:rnd(.6,1.1),c:um(C),s:rnd(2,4)|0});}
    else if(m==="folha"){if(v(.8)){const a=k*30+rnd(0,1.2);at(x+Math.cos(a)*18,y-h*.45+Math.sin(a)*12,{vx:-Math.sin(a)*70,vy:Math.cos(a)*34-12,g:0,l:0,life:.7,c:um(C),s:2});}}
    else if(m==="raio"){if(v(.6))at(x+rnd(-w*.5,w*.5),y-rnd(0,h),{vx:rnd(-90,90),vy:rnd(-80,20),g:60,l:0,life:.25,c:um(C),s:rnd(1,3)|0});}
    else if(m==="levita"||m==="brilho"){if(v(.6)){const a=rnd(0,6.28);at(x+Math.cos(a)*18,y-h*.5+Math.sin(a)*16,{vx:0,vy:rnd(-26,-8),g:0,l:0,life:rnd(.4,.8),c:um(C),s:rnd(1,3)|0});}}
    else if(m==="some"){if(v(.7))at(x+rnd(-12,12),y-rnd(2,h),{vx:rnd(-14,14),vy:rnd(-24,-6),g:0,l:0,life:rnd(.4,.8),c:um(C),s:rnd(2,4)|0,a:.8});}
    else if(m==="cava"||m==="pedra"){if(v(m==="cava"?.8:.45))at(x+rnd(-9,9),y-1,{vx:rnd(-50,50),vy:rnd(-90,-34),g:240,l:0,life:.55,c:um(C),s:rnd(1,4)|0});}
    else if(m==="voo"){if(v(.6))at(x+rnd(-16,16),y-rnd(4,30),{vx:rnd(-50,50),vy:rnd(-6,10),g:0,l:0,life:.45,c:um(C),s:rnd(1,3)|0,a:.8});}
    else if(m==="soco"){if(v(.35))at(bx+dir*8,by+rnd(-6,6),{vx:dir*rnd(20,90),vy:rnd(-50,50),g:0,l:0,life:.22,c:um(C),s:rnd(2,4)|0});}
    else if(v(.5))at(x+rnd(-14,14),y-rnd(0,h),{vx:rnd(-40,40),vy:rnd(-40,-10),g:20,l:0,life:.5,c:um(C),s:rnd(1,3)|0});}
  /* raio em degraus e anéis: por cima do Pokémon, em pontos da tela */
  function porCima(g,tp,k,u,x,y,w,h){const [m,C]=truque(tp);if(k<.3||k>.84)return;const P=(a,b,c,d,q)=>{g.fillStyle=q;g.fillRect(Math.round(a),Math.round(b),c,d);};
    if(m==="raio"){const s=Math.floor(u*16);for(let i=0;i<3;i++){let X=x+Math.sin(s*7.1+i*2.4)*w*.7,Y=y-h-10;const R=[[X,Y]];for(let q=0;q<5;q++){X+=Math.sin(s*13.7+i*5.1+q*3.3)*7;Y+=(h+10)/5;R.push([X,Y]);}for(const [e,c] of [[3,C[2]],[1,C[0]]])for(let q=0;q<5;q++){const [a,b]=R[q],[c2,d]=R[q+1];for(let z=0;z<6;z++)P(a+(c2-a)*z/6-(e>>1),b+(d-b)*z/6,e,Math.ceil((h+10)/30)+1,c);}}}
    else if(m==="levita"){const r=12+Math.sin(u*9)*3;for(let i=0;i<20;i++){const a=i*.314+u*3;P(x+Math.cos(a)*(r+w*.3),y-h*.45+Math.sin(a)*(r*.5),2,2,C[i%4]);}}
    else if(m==="brilho"){const q=Math.floor(u*10)%3+3;for(let i=0;i<3;i++){const X=x+[-14,12,2][i],Y=y-h*[.8,.55,1][i],z=(q+i)%5+1;P(X-z,Y,z*2+1,1,C[0]);P(X,Y-z,1,z*2+1,C[0]);P(X-1,Y-1,3,3,C[3]);}}}
  const API={virado,FORMA,jeito,idDe,pose,mexe,DUR,TRUQUE,truque,linhas,desenha,arte,pontos,tam,balao,tem,zzz,solta,porCima,limpa};
  root.hhBicho=API;if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
