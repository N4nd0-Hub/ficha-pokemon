/* ============================================================
   V8 — Abertura da batalha: cena em pontos, em tela cheia, por cima da Arena.
   Cortina de blocos → os dois lados entram → VS → disputa de toques → as Poké
   Balls voam até o campo e a cena se desfaz em blocos em volta delas.
   hhAbertura.toca({eu,foe,disputa,curta,alvo,vivo,aoTocar,aoAbrir,aoFim}) → {rival(n,lado),pula(),fecha()}
     eu / foe: {nome, look, arte:[url], mon:{img,tipo}, bolas:[1,1,0]}  (1 = de pé)
     disputa: "" sem disputa · "cpu" · "rede" · "ver" (quem assiste não aperta)
   Só visual: quem vence a disputa não ganha nada na luta.
   ============================================================ */
(function(root){
  "use strict";
  const TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,R=(a,b)=>a+Math.random()*(b-a);
  const sai=k=>1-Math.pow(1-cl(k),3),soco=k=>{k=cl(k);return 1+2.4*Math.pow(k-1,3)+1.4*Math.pow(k-1,2);};
  /* ---------- regras que dá para testar sem tela ---------- */
  const TEMPO=curta=>curta?{foe:.38,eu:.5,vs:1,luta:0,solta:1.75,abre:2.2,fim:2.85}:{foe:.5,eu:.95,vs:1.75,luta:2.05,solta:4.15,abre:4.65,fim:5.4};
  const força=(meu,dele)=>cl((meu-dele)/11,-1,1);
  /* o computador só entra na disputa quando a pessoa entra */
  const cpu=(meu,ms,ritmo)=>meu?Math.min(meu+5,Math.floor(ms/1000*ritmo)):0;
  const CORES={juniper:"#c8283c",lyra:"#2f62d8",adrien:"#3f7cb8",kleon:"#4f9c34",haruto:"#e0702c",sylvana:"#1f9468",sunny:"#2488b0",nevasca:"#6c5cc8",valeria:"#4a8cd0",sebastian:"#4c627e",vellkar:"#1f4a9c",balancam:"#4a3a6c",balancaf:"#4a3a6c",balancax:"#6c2438",balancac:"#5a2430",bal_sylphora:"#3e5838",bal_nerona:"#284a74",bal_altamuralha:"#6e4a2c",bal_frostrine:"#5c84a8",bal_aelora:"#3c8484",bal_typhon:"#9c4a1c",bal_lethe:"#a07838",bal_neoastra:"#1c8084",ranger:"#3f8a5a",scout:"#2f98a0"};
  const JEITO={juniper:"raio",adson:"quadro",faye:"petala",owen:"folha",virgil:"estrela",kiichi:"gota",lyra:"nota",adrien:"floco",kleon:"folha",haruto:"brasa",ken:"brasa",sylvana:"petala",sunny:"gota",sebastian:"estrela"};
  const TIPO={Normal:["#b89c78","estrela"],Fire:["#e8562c","brasa"],Water:["#3a80e0","gota"],Electric:["#e0a81c","raio"],Grass:["#4c9c40","folha"],Ice:["#58b4d0","floco"],Fighting:["#c04038","estrela"],Poison:["#9048b8","bolha"],Ground:["#b88844","pedra"],Flying:["#7094d8","pena"],Psychic:["#e0508c","estrela"],Bug:["#8ca828","folha"],Rock:["#988050","pedra"],Ghost:["#644c98","brasa"],Dragon:["#5548d8","raio"],Dark:["#4c4050","pena"],Steel:["#7c8ca8","quadro"],Fairy:["#e080b0","petala"]};
  const BM={raio:["..11","..1.",".11.","111.",".1..","11..","1..."],nota:["..111","..1.1","..1..","111..","111.."],petala:[".11.","1111","1121",".22."],folha:["..11",".121","121.","2..."],estrela:["..1..","..1..","11211","..1..","..1.."],gota:[".1.","121","111",".1."],floco:["1.1.1",".121.","12.21",".121.","1.1.1"],brasa:[".1.","112","122",".2."],bolha:[".11.","1..1","1..1",".11."],pedra:[".11.","1112","1122",".22."],pena:["...1","..12",".12.","12.."],quadro:["111","1.1","111"]};
  if(typeof module!=="undefined")module.exports={TEMPO,forca:força,cpu,JEITO,TIPO,BM};
  if(!root.document)return;
  const doc=root.document,tela=(w,h)=>{const c=doc.createElement("canvas");c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c;};
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>"#"+a.map(v=>Math.round(cl(v,0,255)).toString(16).padStart(2,"0")).join(""),mix=(a,b,k)=>hex(rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*k));
  const TS=()=>root.hhTrainerSprites,TB=()=>root.hhTreinador,base=id=>String(id||"").split(":")[0],conhece=id=>!!id&&!!TS()?.all?.some(q=>q.id===id);
  /* ---------- sons, no mesmo volume dos bipes da ficha ---------- */
  let ac=null;const som=(f,ms,{tipo="square",g=.04,at=0,ate=0}={})=>{if(!root.hhClassicSfx?.on)return;try{ac=ac||new (root.AudioContext||root.webkitAudioContext)();if(ac.state==="suspended")ac.resume();const t=ac.currentTime+at/1000,o=ac.createOscillator(),v=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(ate)o.frequency.exponentialRampToValueAtTime(ate,t+ms/1000);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+ms/1000);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+ms/1000+.03);}catch(e){}};
  const SOM={corta(){som(180,420,{tipo:"sawtooth",ate:900,g:.022});},entra(){som(520,160,{ate:130,g:.035});},vs(){som(110,480,{ate:42,g:.09});som(880,240,{at:20,ate:220,g:.03});},toque(n){som(420+Math.min(24,n)*32,50,{g:.024});},joga(){som(300,260,{ate:1100,tipo:"triangle",g:.05});},abre(){som(1500,300,{ate:260,g:.035});som(150,260,{ate:60,g:.06});}};
  /* ---------- desenhos que não mudam ---------- */
  const imagem=(u,cors)=>new Promise(ok=>{if(!u)return ok(null);const i=new Image();if(cors&&/^https?:/.test(u))i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=()=>ok(cors?"sem":null);i.src=u;}).then(q=>q==="sem"?imagem(u,false):q);
  function caixa(c){try{const w=c.width,h=c.height,D=c.getContext("2d").getImageData(0,0,w,h).data;let a=w,b=h,x=0,y=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(D[(j*w+i)*4+3]>90){if(i<a)a=i;if(i>x)x=i;if(j<b)b=j;if(j>y)y=j;}return x>a?[a,b,x-a+1,y-b+1]:[0,0,w,h];}catch(e){return [0,0,c.width,c.height];}}
  const vulto=(c,cor)=>{const v=tela(c.width,c.height),g=v.getContext("2d");g.drawImage(c,0,0);g.globalCompositeOperation="source-in";g.fillStyle=cor;g.fillRect(0,0,v.width,v.height);return v;};
  const recorte=(im,x,y,w,h,k=1)=>{const c=tela(w*k,h*k),g=c.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(im,x,y,w,h,0,0,w*k,h*k);return c;};
  /* figura de um lado: arte de batalha → boneco do mapa → arte do personagem → Pokémon da frente. Devolve quadros já no tamanho final */
  async function figura(p,costas){
    const b=base(p.look);
    if(TB()?.lado?.(b,costas)){const im=await imagem(TB().src(b,costas?"costas":"frente"));if(im){const n=im.naturalHeight,k=n<=128?(costas&&b!=="kiichi"?3:2):n<=260?(costas?2:1):1,F=[0,1].map(i=>recorte(im,i*n,0,n,n)),B=caixa(F[0]),q=F.map(c=>recorte(c,B[0],Math.max(0,B[1]),B[2],Math.min(n-B[1],B[3]+2),k));return {F:q,k,tr:1};}}
    if(conhece(p.look)||p.look&&conhece(b)){try{const L=conhece(p.look)?p.look:b,c=TS().canvas(L,costas?"up":"down",0),B=caixa(c),k=costas?5:4,m=recorte(c,B[0],B[1],B[2],B[3],k),d=tela(m.width,m.height+k),g=d.getContext("2d");g.drawImage(m,0,k);return {F:[Object.assign(tela(m.width,m.height+k),{}),d].map((q,i)=>{if(!i)q.getContext("2d").drawImage(m,0,0);return q;}),k,tr:1};}catch(e){}}
    if(p.arte?.length){const L=(await Promise.all(p.arte.slice(0,3).map(u=>imagem(u)))).filter(Boolean);if(L.length){const k=4,C=L.map(im=>{const c=recorte(im,0,0,im.naturalWidth,im.naturalHeight),B=caixa(c);return recorte(c,...B,k);}),w=C.reduce((a,c)=>a+c.width-(C.length>1?18:0),0)+18,h=Math.max(...C.map(c=>c.height))+k,F=[0,1].map(f=>{const c=tela(w,h),g=c.getContext("2d");let x=0;C.forEach((q,i)=>{g.drawImage(q,x,h-k-q.height+((i+f)%2?k:0));x+=q.width-18;});return c;});return {F,k,tr:1};}}
    const im=await imagem(p.mon?.img,true);if(!im)return null;
    let c=null;try{c=root.hhBicho?.pontos(im,costas?190:176,30);}catch(e){}
    if(!c){const k=176/Math.max(im.naturalWidth,im.naturalHeight);c=tela(im.naturalWidth*k,im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);}
    else if(c.width<120&&c.height<120)c=recorte(c,0,0,c.width,c.height,2);
    if(costas){const e=tela(c.width,c.height),g=e.getContext("2d");g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);c=e;}
    const d=tela(c.width,c.height+3),g=d.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(c,0,4,c.width,c.height-1);const a=tela(c.width,c.height+3);a.getContext("2d").drawImage(c,0,0);return {F:[a,d],k:1};
  }
  const letras=new Map();
  /* texto em pontos de verdade: sem borda borrada */
  function texto(s,px,cor,borda="#140c18"){const K=s+"|"+px+cor+borda;if(letras.has(K))return letras.get(K);let c=tela(4,4),g=c.getContext("2d");const f=`${px}px Silkscreen, monospace`;g.font=f;const w=Math.ceil(g.measureText(s).width)+6,h=px+8;c=tela(w,h);g=c.getContext("2d");g.font=f;g.textBaseline="middle";g.fillText(s,3,h/2);const I=g.getImageData(0,0,w,h),D=I.data,A=new Uint8Array(w*h),C=rgb(cor),O=rgb(borda);for(let i=0;i<A.length;i++)A[i]=D[i*4+3]>110?1:0;
    for(let i=0;i<A.length;i++){const x=i%w,y=i/w|0,on=A[i];let o=0;if(!on)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[0,-2],[1,-1],[-1,-1]]){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<w&&v<h&&A[v*w+u]){o=1;break;}}const q=on?C:O;D[i*4]=q[0];D[i*4+1]=q[1];D[i*4+2]=q[2];D[i*4+3]=on||o?255:0;}
    g.putImageData(I,0,0);letras.set(K,c);if(letras.size>60)letras.delete(letras.keys().next().value);return c;}
  /* V e S talhados, com faces claras e escuras */
  let vsC=null;function vs(){if(vsC)return vsC;const w=150,h=92,M=tela(w,h),g=M.getContext("2d");g.fillStyle="#fff";const pol=(P,x,y)=>{g.beginPath();P.forEach(([a,b],i)=>g[i?"lineTo":"moveTo"](x+a-(b-34)*.16,y+b));g.closePath();g.fill();};
    pol([[0,0],[19,0],[31,42],[44,0],[63,0],[41,66],[21,66]],14,12);pol([[56,0],[12,0],[2,11],[2,28],[12,38],[37,38],[37,50],[0,50],[-2,66],[46,66],[56,55],[56,33],[46,23],[20,23],[20,15],[54,15]],78,12);
    const S=g.getImageData(0,0,w,h).data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&S[(y*w+x)*4+3]>127,c=tela(w,h),q=c.getContext("2d"),I=q.createImageData(w,h),D=I.data,G=["#fff6c0","#ffe466","#ffcc34","#ffb020","#f8881c","#e05c18","#b8361c"].map(rgb);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k=null;if(on(x,y)){const u=(y-12)/66*6,b=Math.floor(u+((x+y)%2?.35:0));k=G[cl(b,0,6)];if(!on(x-1,y)||!on(x,y-1)||!on(x-2,y))k=rgb("#fffbe8");else if(!on(x+1,y)||!on(x,y+1)||!on(x+2,y)||!on(x,y+2))k=rgb(y<44?"#c8601c":"#7c1c1c");}
      else{let d=9;for(let j=-6;j<=3;j++)for(let i=-3;i<=3;i++)if(on(x+i,y+j))d=Math.min(d,j<0?Math.max(Math.abs(i),Math.ceil(-j*.55)):Math.max(Math.abs(i),j));if(d<=2)k=rgb("#2a0c18");else if(d<=3)k=rgb("#fff0c8");}
      if(k){const i=(y*w+x)*4;D[i]=k[0];D[i+1]=k[1];D[i+2]=k[2];D[i+3]=255;}}q.putImageData(I,0,0);return vsC=c;}
  const bolaC=[];function bola(f){if(bolaC[f])return bolaC[f];const c=tela(18,18),g=c.getContext("2d"),a=f*Math.PI/4;for(let y=0;y<18;y++)for(let x=0;x<18;x++){const u=x-8.5,v=y-8.5,r=Math.hypot(u,v);if(r>8.6)continue;const p=-u*Math.sin(a)+v*Math.cos(a),o=u*Math.cos(a)+v*Math.sin(a);let k=r>7.5?"#181420":p<-1.2?(u+v<-6?"#ff8a78":r>5.6&&u+v>2?"#a01c2c":"#e8384a"):p>1.2?(u+v>5?"#a8b0c4":"#f4f6fb"):"#181420";const m=Math.hypot(o,p);if(m<3.4)k=m<1.9?"#ffffff":"#181420";g.fillStyle=k;g.fillRect(x,y,1,1);}return bolaC[f]=c;}
  const mini={};function bolinha(viva){if(mini[viva])return mini[viva];const c=tela(11,11),g=c.getContext("2d");for(let y=0;y<11;y++)for(let x=0;x<11;x++){const r=Math.hypot(x-5,y-5);if(r>5.4)continue;let k=r>4.3?"#181420":y<5?"#e8384a":y>5?"#f4f6fb":"#181420";if(r<1.5)k="#fff";if(!viva&&k!=="#181420")k=y<5?"#5a5868":"#7c7a8c";g.fillStyle=k;g.fillRect(x,y,1,1);}return mini[viva]=c;}
  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
  /* fundo de um lado: raios que giram atrás da figura, em 4 quadros */
  function fundo(W,H,cx,cy,cor){const w=Math.ceil(W/2),h=Math.ceil(H/2),P=[mix(cor,"#0c0818",.78),mix(cor,"#120a20",.6),mix(cor,"#180c24",.38),mix(cor,"#200c20",.16),cor,mix(cor,"#fff4d0",.3)].map(rgb),mx=Math.hypot(w,h)*.62;
    return [0,1,2,3].map(f=>{const c=tela(w,h),g=c.getContext("2d"),I=g.createImageData(w,h),D=I.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-cx/2,v=y-cy/2,r=Math.hypot(u,v),a=(Math.atan2(v,u)+f*TAU/80)/TAU*20,raio=((a%1)+1)%1<.5;let l=4.6-r/mx*4.4+(raio?.75:-.35)+BAY[(y&3)*4+(x&3)]*.9;if(r<22)l+=1;const q=P[cl(Math.round(l),0,5)],i=(y*w+x)*4;D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2];D[i+3]=255;}g.putImageData(I,0,0);return c;});}
  const selo=(k,c1,c2)=>{const L=BM[k]||BM.estrela,s=2,c=tela(L[0].length*s,L.length*s),g=c.getContext("2d");L.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=="."){g.fillStyle=q==="1"?c1:c2;g.fillRect(x*s,y*s,s,s);}}));return c;};
  const corDe=(p,outra)=>{const b=base(p.look),t=TS()?.all?.find(q=>q.id===b);let c=p.cor||(p.look?CORES[b]||t?.color:"")||TIPO[p.mon?.tipo]?.[0]||(outra?"#3c4ca8":"#c83040");return /^#[0-9a-f]{6}$/i.test(c)?c:"#c83040";};
  const longe=(a,b)=>rgb(a).reduce((s,v,i)=>s+Math.abs(v-rgb(b)[i]),0);

  let atual=null;
  function toca(o){
    atual?.fecha();
    const T=TEMPO(o.curta),calmo=!!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,leve=calmo||doc.documentElement.classList.contains("hh-lite"),E=doc.createElement("div");
    E.className="ab8";E.innerHTML=`<canvas aria-hidden="true"></canvas><button type="button" class="ab8-pula">Pular</button>${o.disputa==="cpu"||o.disputa==="rede"?`<button type="button" class="ab8-toque" hidden><b>Aperte!</b></button>`:""}`;
    doc.body.append(E);const cv=E.firstChild,g=cv.getContext("2d"),pulaB=E.querySelector(".ab8-pula"),toqueB=E.querySelector(".ab8-toque");
    let W=0,H=0,S=1,pe=false,fig=[null,null],bg=null,vul=[],mot=[],fa=[],pf=[],t0=performance.now(),raf=0,fim=false,abriu=false,pulado=0,meu=0,dele=0,ritmo=R(4.2,6),pv=0,forc=0,treme=0,comb=0,ultT=-9,alvos=null,sons={},res=0,blk=null,velho=0;
    const cE=corDe(o.eu,true);let cF=corDe(o.foe);if(longe(cE,cF)<110)cF=mix(cF,longe(cF,"#c02840")>150?"#c83040":"#d88418",.92);const COR=[cF,cE];
    function mede(){const w=root.innerWidth,h=root.innerHeight;pe=h>w;S=pe?Math.max(1,Math.round(w/390)):Math.max(1,Math.min(Math.round(w/640),Math.round(h/360))||1);W=Math.ceil(w/S);H=Math.ceil(h/S);cv.width=W;cv.height=H;g.imageSmoothingEnabled=false;
      bg=[fundo(W,H,pe?W*.66:W*.76,pe?H*.3:H*.46,cF),fundo(W,H,pe?W*.36:W*.24,pe?H*.74:H*.6,cE)];
      const lado=pe?26:24,cols=Math.ceil(W/lado),rows=Math.ceil(H/lado);blk={lado,cols,rows,z:Array.from({length:cols*rows},()=>Math.random())};alvos=null;}
    mede();const aoMudar=()=>{if(!fim)mede();};root.addEventListener("resize",aoMudar);
    const tipoM=p=>p.look&&JEITO[base(p.look)]||TIPO[p.mon?.tipo]?.[1]||"estrela";
    [o.foe,o.eu].forEach((p,i)=>{const k=tipoM(p);mot[i]=selo(k,mix(COR[i],"#fff6d8",.72),mix(COR[i],"#fff0c0",.35));fa[i]=/brasa|bolha|nota/.test(k)?-1:1;
      figura(p,i===1).then(q=>{if(fim)return;fig[i]=q;if(q){vul[i]=vulto(q.F[0],mix(COR[i],"#ffffff",.35));q.branco=vulto(q.F[0],"#fffdf0");}}).catch(()=>{});});
    if(!leve)for(let i=0;i<2;i++)for(let n=0;n<(pe?13:17);n++)pf.push({i,x:Math.random(),y:Math.random(),v:R(.05,.14),f:R(0,9)});
    /* a linha que separa os lados. f: quanto o meu lado avança (-1 a 1) */
    const linha=(q,f=pv)=>pe?H*(.5-.13*f)+(W/2-q)*.3:W*(.5+.13*f)+(H/2-q)*.34;
    const agora=()=>(performance.now()-t0)/1000+pulado;
    const faisca=[];const solta_=(x,y,n,cor,v=120)=>{if(leve)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=R(0,TAU);faisca.push({x,y,vx:Math.cos(a)*R(.3,1)*v,vy:Math.sin(a)*R(.3,1)*v,l:R(.25,.6),t:0,c:Array.isArray(cor)?cor[Math.random()*cor.length|0]:cor,s:Math.random()<.3?4:2});}if(faisca.length>220)faisca.splice(0,faisca.length-220);};
    const meio=()=>pe?[W/2,linha(W/2)]:[linha(H*.5),H*.5];
    /* ---------- toques ---------- */
    const emDisputa=()=>{const t=agora();return !!o.disputa&&t>=T.luta&&t<T.solta;};
    function toque(e){if(e?.type==="pointerdown"&&e.target===pulaB)return;if(!toqueB){if(e?.type==="pointerdown"&&o.curta)pula();return;}if(!emDisputa())return;const t=agora();meu++;comb=meu;ultT=t;SOM.toque(meu);treme=Math.max(treme,1.6);const [x,y]=meio();solta_(x+R(-10,10),y+R(-24,24),5,["#fff6c0",mix(cE,"#ffffff",.4),"#ffd23f"]);try{root.navigator.vibrate?.(6);}catch(_){}o.aoTocar?.(meu);}
    E.addEventListener("pointerdown",toque);
    toqueB?.addEventListener("click",e=>{if(e.detail===0)toque();});
    const tecla=e=>{if(fim)return;if(e.key==="Escape"){e.preventDefault();e.stopPropagation();pula();}else if((e.key===" "||e.key==="Enter"||/^[zx]$/i.test(e.key))&&e.target!==pulaB){e.preventDefault();e.stopPropagation();if(!e.repeat){if(toqueB)toque();else if(o.curta)pula();}}};doc.addEventListener("keydown",tecla,true);
    function pula(){const t=agora();if(t<T.solta)pulado+=T.solta+.18-t;agenda();}
    pulaB.addEventListener("click",pula);
    /* o relógio manda, não o desenho: aba em segundo plano também termina */
    let tA=0,tF=0;function agenda(){clearTimeout(tA);clearTimeout(tF);const t=agora();if(!abriu)tA=setTimeout(abre,Math.max(0,(T.abre-t)*1000));tF=setTimeout(fecha,Math.max(0,(T.fim-t)*1000));}
    function abre(){if(abriu||fim)return;abriu=true;SOM.abre();pulaB.hidden=true;E.classList.add("abre");try{o.aoAbrir?.();}catch(e){console.error("abertura",e);}}
    function fecha(){if(fim)return;abre();fim=true;clearTimeout(tA);clearTimeout(tF);cancelAnimationFrame(raf);root.removeEventListener("resize",aoMudar);doc.removeEventListener("keydown",tecla,true);E.remove();if(atual===api)atual=null;try{o.aoFim?.();}catch(e){console.error("abertura",e);}}
    const umaVez=(k,f)=>{if(!sons[k]){sons[k]=1;f();}};
    /* onde as Poké Balls caem: o lugar de cada Pokémon no campo */
    function mira(){if(alvos)return alvos;let r=null;try{r=o.alvo?.();}catch(e){}const c=(q,x,y)=>q&&q.width?[(q.left+q.width/2)/S,(q.top+q.height*.62)/S]:[W*x,H*y];const L=[c(r?.foe,.62,.36),c(r?.eu,.34,.6)].map(([x,y])=>[cl(x,10,W-10),cl(y,10,H-10)]);if(r)alvos=L;return L;}
    /* ---------- um quadro ---------- */
    function pinta(){
      if(fim)return;if(o.vivo&&!o.vivo()){fecha();return;}raf=requestAnimationFrame(pinta);
      const t=agora();const dt=Math.min(.05,Math.max(0,t-velho));velho=t;if(leve&&!abriu&&dt<.001)return;
      const lut=o.disputa&&t>=T.luta&&t<T.solta;
      if(lut){if(o.disputa==="cpu")dele=Math.max(dele,cpu(meu,(t-T.luta)*1000,ritmo));forc=força(meu,dele);if(!meu&&!dele)forc=Math.sin(t*7)*.1;}
      if(t>=T.solta&&!sons.res){sons.res=1;const f=força(meu,dele);res=!o.disputa||Math.abs(f)<.06?0:f>0?1:-1;forc=res*.9;treme=res?6:3;SOM.joga();const [x,y]=meio();solta_(x,y,res?46:20,["#ffffff","#ffe466",mix(COR[res>0?1:0],"#fff",.3)],220);}
      pv+=(forc-pv)*Math.min(1,dt*(t>=T.solta?11:8));treme=Math.max(0,treme-dt*16);
      if(toqueB)toqueB.hidden=!lut;
      const bx=leve?0:Math.round(R(-treme,treme)),by=leve?0:Math.round(R(-treme,treme));
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);g.setTransform(1,0,0,1,bx,by);
      /* fundos: o do rival inteiro e o meu recortado em degraus */
      const q=leve?0:Math.floor(t*9)%4;g.drawImage(bg[0][q],-8,-8,W+16,H+16);g.save();g.beginPath();if(pe)for(let x=-8;x<W+8;x+=4){const y=Math.round(linha(x)/2)*2;g.rect(x,y,4,H+16-y);}else for(let y=-8;y<H+8;y+=4)g.rect(-8,y,Math.round(linha(y)/2)*2+8,4);g.clip();g.drawImage(bg[1][q],-8,-8,W+16,H+16);g.restore();
      const deQuem=(x,y)=>pe?(y>linha(x)?1:0):(x<linha(y)?1:0);
      /* riscos de velocidade e o motivo de cada um */
      if(!leve)for(let i=0;i<16;i++){const s=(i*.618)%1,l=30+(i%5)*22,vv=.7+(i%4)*.25,k=(t*vv+s*3)%1.3-.15;let x,y;if(pe){x=(i%2?k:1-k)*W;y=s*H;}else{x=s*W;y=(i%2?1-k:k)*H;}x=Math.round(x);y=Math.round(y);const d=deQuem(x,y);g.fillStyle=mix(COR[d],"#ffffff",.42);g.globalAlpha=.34;pe?g.fillRect(x,y,l,2):g.fillRect(x,y,2,l);}
      g.globalAlpha=1;for(const p of pf){const y=(((p.y+t*p.v*fa[p.i]*1.6)%1)+1)%1*(H+20)-10,x=p.x*W+Math.sin(t*1.7+p.f)*9;if(deQuem(x,y)===p.i)g.drawImage(mot[p.i],Math.round(x),Math.round(y));}
      /* figuras */
      const FG=[[T.foe,1],[T.eu,-1]];for(const i of [0,1]){const f=fig[i],k=(t-FG[i][0])/.42;if(k<=0)continue;umaVez("e"+i,SOM.entra);if(!f)continue;const im=f.F[Math.floor(t*(lut?4:1.7))%2],w=im.width,h=im.height,e=soco(k),perdeu=t>=T.solta&&res&&(res>0?0:1)===i;
        let cx=i?(pe?W*.34:W*.25):(pe?W*.68:W*.765),pe_=i?(h>H*(pe?.36:.62)?null:(pe?H*.93:H*.94)):(pe?H*.46:H*.87),y=pe_==null?H*(pe?.6:.24):pe_-h;const passo=(i?1:-1)*pv*(pe?W*.05:W*.045),dentro=lerp(W*.75*FG[i][1],0,e);
        const joga=t>=T.solta?Math.sin(cl((t-T.solta)/.34)*Math.PI)*10:0,cai=perdeu?sai((t-T.solta)/.5)*W*.05*(i?-1:1):0,pul=lut&&(i?t-ultT<.09:0)?-4:0;const x=Math.round(cx-w/2+dentro+passo+joga*(i?1:-1)+cai);y=Math.round(y+pul);
        // chão sob quem aparece de corpo inteiro
        if(pe_!=null&&f.tr){g.fillStyle="rgba(8,4,16,.4)";for(let j=0;j<6;j++){const a=Math.round(w*.36*Math.sqrt(1-((j-2.5)/3.2)**2));g.fillRect(x+(w>>1)-a,y+h-4+j,a*2,1);}}
        if(!leve&&k<1.15&&vul[i])for(let n=3;n>0;n--){g.globalAlpha=.16*(4-n);g.drawImage(vul[i],x+Math.round(FG[i][1]*n*26*(1.15-k)),y);}
        g.globalAlpha=.35;if(vul[i])g.drawImage(vul[i],x+(i?-6:6),y+4);g.globalAlpha=1;g.drawImage(im,x,y);
        if(f.branco&&(k<.5||perdeu&&t-T.solta<.12)){g.globalAlpha=leve?.4:k<.5?1-k*2:.8;g.drawImage(f.branco,x,y);g.globalAlpha=1;}}
      /* a linha: energia que treme, engrossa na disputa */
      const kl=cl((t-(T.eu-.1))/.3);if(kl>0){const s=Math.floor(t*14),gr=(lut?3:2)+(leve?0:s%2),pas=6,fimL=pe?W:H;for(const [a,c] of [[gr+7,"#1a0a1c"],[gr+4,mix(COR[pv>=0?1:0],"#fff0b0",.35)],[gr,"#fffbe0"]]){g.fillStyle=c;let va=null;for(let p=-pas;p<fimL*kl+pas;p+=pas){const z=leve?0:(Math.sin(p*1.7+s*2.3)+Math.sin(p*.61+s*4.1))*(lut?4:2.4),v=Math.round(linha(p)+z);const u=va==null?v:va,m=Math.min(u,v),n=Math.abs(u-v);va=v;pe?g.fillRect(p,m-(a>>1),pas,a+n):g.fillRect(m-(a>>1),p,a+n,pas);}}}
      /* nomes e times */
      const placa=(i,k)=>{if(k<=0)return;const p=i?o.eu:o.foe,esq=!!i!==pe,mw=pe?W*.6:W*.34,nm=String(p.nome||"").toUpperCase();let tx=texto(nm,16,"#ffffff");if(tx.width>mw)tx=texto(nm.slice(0,34),8,"#ffffff");
        const n=Math.min(6,p.bolas?.length||0),h=n?44:30,w=Math.round(Math.max(tx.width,n*13)+32+h*.4),X=Math.round(esq?lerp(-w-4,0,sai(k)):lerp(W+4,W-w,sai(k))),y=Math.round(pe?(i?H*.8:H*.09):(i?H*.09:H*.8));
        for(let j=0;j<h;j++){const c=Math.floor((h-j)*.4/2)*2;g.fillStyle=j<2||j>=h-2?"#140c18":j<4||j>=h-4?mix(COR[i],"#fff0c0",.45):j<h*.55?"#2a1e3c":"#1c132c";esq?g.fillRect(X,y+j,w-Math.floor(j*.4/2)*2,1):g.fillRect(X+Math.floor(j*.4/2)*2,y+j,w,1);}
        const x0=esq?X+10:X+w-10-Math.max(tx.width,n*13);g.drawImage(tx,esq?x0:X+w-10-tx.width,y+5+(tx.height<20?4:0));for(let q=0;q<n;q++)g.drawImage(bolinha(p.bolas[q]?1:0),esq?x0+3+q*13:X+w-13-(n-q)*13+2,y+28);};
      placa(0,(t-T.foe-.18)/.35);placa(1,(t-T.eu-.18)/.35);
      /* VS */
      if(t>=T.vs-.16){const k=cl((t-T.vs+.16)/.16),[x,y]=meio(),c=vs(),z=k<1?lerp(4,1,k*k):1,puls=lut&&!leve&&Math.floor(t*6)%2?1.04:1,w=Math.round(c.width*z*(pe?.86:1)*puls),h=Math.round(c.height*z*(pe?.86:1)*puls);if(k>=1)umaVez("vs",()=>{SOM.vs();treme=8;solta_(x,y,40,["#ffffff","#ffe466","#ff9a3c"],260);});
        const d=t-T.vs;if(d>0&&d<.45&&!leve){const r=d/.45*W*.4;g.fillStyle=d<.2?"#ffffff":"#ffe08a";for(let a=0;a<TAU;a+=.09)g.fillRect(Math.round((x+Math.cos(a)*r)/3)*3,Math.round((y+Math.sin(a)*r*.7)/3)*3,3,3);}
        if(!(t>T.abre))g.drawImage(c,Math.round(x-w/2),Math.round(y-h/2),w,h);
        if(d>0&&d<.07&&!leve){g.fillStyle="rgba(255,252,232,.5)";g.fillRect(-9,-9,W+18,H+18);}}
      /* placar da disputa */
      if(lut){const k=1-(t-T.luta)/(T.solta-T.luta),[x,y]=meio(),w=Math.round(pe?W*.34:W*.2),X=Math.round(x-w/2),Y=Math.round(y+(pe?50:56));g.fillStyle="#140c18";g.fillRect(X-2,Y-2,w+4,9);g.fillStyle="#3a2c4c";g.fillRect(X,Y,w,5);g.fillStyle=k<.3?"#ff6a4c":"#ffe466";g.fillRect(X,Y,Math.round(w*k),5);
        if(o.disputa!=="ver"&&comb>1){const c=texto("x"+comb,t-ultT<.08?24:16,"#ffe466");g.drawImage(c,Math.round(x-c.width/2),Math.round(y-(pe?62:72)));}
        if(!leve&&Math.random()<Math.abs(pv)+.15)solta_(x,y+R(-30,30),1,"#fff6c0",90);}
      if(t>=T.solta&&res&&t<T.abre){const c=texto(String((res>0?o.eu:o.foe).nome||"").toUpperCase().slice(0,16)+"!",24,"#ffe466"),[x,y]=meio();g.drawImage(c,Math.round(x-c.width/2),Math.round(y+(pe?46:54)));}
      for(let i=faisca.length-1;i>=0;i--){const p=faisca[i];p.t+=dt;if(p.t>p.l){faisca.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy=p.vy*.95+60*dt;g.fillStyle=p.c;const s=p.t>p.l*.6?2:p.s;g.fillRect(Math.round(p.x/2)*2,Math.round(p.y/2)*2,s,s);}
      g.setTransform(1,0,0,1,0,0);
      /* cortina de entrada: blocos vindos dos dois cantos */
      const L=blk.lado;if(t<T.foe+.12){const d=T.foe;umaVez("corta",SOM.corta);for(let r=0;r<blk.rows;r++)for(let c=0;c<blk.cols;c++){const u=c/blk.cols,v=r/blk.rows,a=Math.min(u+(1-v),(1-u)+v)/1.0,k=t/d*1.25-(a*.72+blk.z[r*blk.cols+c]*.28);if(k<0)g.clearRect(c*L,r*L,L,L);else if(k<.16){g.fillStyle=k<.07?"#fffbe8":mix(COR[(u+(1-v))<1?1:0],"#ffffff",.25);g.fillRect(c*L,r*L,L,L);}}}
      /* saída: as Poké Balls caem e a cena some em volta delas */
      if(t>=T.solta){const A=mira(),orig=pe?[[W*.6,H*.27],[W*.46,H*.76]]:[[W*.7,H*.4],[W*.32,H*.5]];
        if(t>=T.abre){const d=(t-T.abre)/(T.fim-T.abre)*1.18,mx=Math.hypot(W,H)*.72;for(let r=0;r<blk.rows;r++)for(let c=0;c<blk.cols;c++){const x=c*L+L/2,y=r*L+L/2,a=Math.min(Math.hypot(x-A[0][0],y-A[0][1]),Math.hypot(x-A[1][0],y-A[1][1]))/mx,k=d-(a*.85+blk.z[r*blk.cols+c]*.15);if(k>.1)g.clearRect(c*L,r*L,L,L);else if(k>0){g.fillStyle=k>.055?"#fffbe8":k>.025?"#ffe08a":mix(COR[pe?(r>blk.rows/2?1:0):(c<blk.cols/2?1:0)],"#ffffff",.2);g.fillRect(c*L,r*L,L,L);}}
          const b=(t-T.abre)/.3;if(b<1&&!leve)for(const [x,y] of A){const r=10+b*64;g.fillStyle=b<.5?"#ffffff":"#ffe08a";for(let a=0;a<TAU;a+=.26)g.fillRect(Math.round((x+Math.cos(a)*r)/4)*4,Math.round((y+Math.sin(a)*r)/4)*4,b<.5?8:4,b<.5?8:4);}}
        else{const k=cl((t-T.solta-.06)/(T.abre-T.solta-.06));for(const i of [0,1]){if(!i&&!o.foe.look&&!o.foe.arte?.length&&o.curta)continue;for(let n=leve?0:3;n>=0;n--){const u=cl(k-n*.045),x=lerp(orig[i][0],A[i][0],u),y=lerp(orig[i][1],A[i][1],u)-Math.sin(u*Math.PI)*H*.24;if(n){g.globalAlpha=.3-n*.07;g.fillStyle="#fff6c0";g.fillRect(Math.round(x)-5,Math.round(y)-5,10,10);g.globalAlpha=1;}else{const c=bola(Math.floor(t*22)%8);g.drawImage(c,Math.round(x)-18,Math.round(y)-18,36,36);}}}}}
    }
    const api={rival(n,lado){n=Math.min(60,Number(n)||0);if(lado==="eu")meu=Math.max(meu,n);else dele=Math.max(dele,n);},pula,fecha,get placar(){return [meu,dele,res];},get t(){return agora();},get el(){return E;}};
    atual=api;agenda();try{doc.fonts?.load?.("16px Silkscreen");}catch(e){}pinta();
    if(toqueB)setTimeout(()=>{if(!fim)toqueB.focus({preventScroll:true});},T.luta*1000+30);
    return api;
  }
  root.hhAbertura={toca,TEMPO,get atual(){return atual;}};
})(typeof window!=="undefined"?window:globalThis);
