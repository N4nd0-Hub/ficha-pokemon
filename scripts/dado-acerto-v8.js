/* =========================================================================
   Dado de acerto — V8
   Um d10 em pixel art, girado em 3D ponto a ponto, rola no canto do alvo antes
   de o golpe sair. Para com o número do d100, e a régua embaixo mostra a precisão.
   hhDado.play(onde,{roll,acc,miss,crit,natural,dodged,cor,lado}) → {ms,el}
   ms = quando o resultado já apareceu e o golpe pode seguir.
   ========================================================================= */
(root=>{
  "use strict";
  const W=98,H=82,CX=49,CY=43,R=19,INK="#181a24",GIRO=640,REVELA=GIRO+150,FIM=2150;
  /* ---------- sólido: 10 faces em pipa ---------- */
  const V=[[0,1.12,0],[0,-1.12,0]],F=[];
  for(let i=0;i<10;i++){const a=i*Math.PI/5;V.push([Math.cos(a),i%2?.118:-.118,Math.sin(a)]);}
  for(let i=0;i<5;i++){const q=k=>2+(k+10)%10;F.push([0,q(2*i+1),q(2*i+2),q(2*i+3)],[1,q(2*i+2),q(2*i+1),q(2*i)]);}
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pto=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],uni=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};
  const N=F.map(f=>{const n=uni(cruz(sub(V[f[1]],V[f[0]]),sub(V[f[3]],V[f[0]])));return pto(n,V[f[2]])<0?n.map(x=>-x):n;});
  /* de frente: a primeira face olha para quem joga, com a ponta para cima */
  const FRENTE=(()=>{const z=N[0],c=V[0],y=uni(sub(c,z.map(v=>v*pto(c,z))));return [cruz(y,z),y,z];})();
  const mv=(m,v)=>[pto(m[0],v),pto(m[1],v),pto(m[2],v)],mm=(a,b)=>a.map(r=>[0,1,2].map(j=>r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j]));
  const rx=a=>[[1,0,0],[0,Math.cos(a),-Math.sin(a)],[0,Math.sin(a),Math.cos(a)]],rz=a=>[[Math.cos(a),-Math.sin(a),0],[Math.sin(a),Math.cos(a),0],[0,0,1]];
  /* ---------- cores ---------- */
  const rgb=h=>{h=String(h||"").trim();if(/^#[0-9a-f]{3}$/i.test(h))h="#"+[...h.slice(1)].map(c=>c+c).join("");return /^#[0-9a-f]{6}/i.test(h)?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):[227,38,47];};
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  const rampa=c=>{c=rgb(c);return [mix(c,[255,248,220],.62),mix(c,[255,244,214],.3),c,mix(c,[28,12,44],.3),mix(c,[24,10,40],.55)];};
  const OURO=[[255,250,205],[255,226,102],[244,178,48],[190,116,28],[116,64,18]],CINZA=[[196,202,216],[150,158,176],[112,119,139],[78,84,104],[50,54,72]];
  const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],LUZ=uni([-.55,.75,.62]);
  /* algarismos 4×6, desenhados em dobro */
  const NUM=["0110100110011001100101100000","0010011000100010001001110000","1110000100100100100011110000","1110000101100001000111100000","1001100110011111000100010000","1111100011100001000111100000","0110100011101001100101100000","1111000100100010010001000000","0110100101101001100101100000","0110100110010111000101100000"].map(s=>s.slice(0,24));
  const lite=()=>document.documentElement.classList.contains("hh-lite")||!!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const sfx=n=>{try{root.hhClassicSfx?.[n]?.();}catch(e){}};
  const lim=(v,a,b)=>Math.max(a,Math.min(b,v));

  function pinta(g,{t,o,ramp,faiscas}){
    const im=g.createImageData(W,H),D=im.data,cheio=new Uint8Array(W*H);
    const p=(x,y,c,a=255)=>{x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=a;};
    const ink=rgb(INK),k=lim(t/GIRO,0,1),sai=1-k,solto=t>=GIRO,dt=t-GIRO;
    /* quicadas: três arcos cada vez menores */
    const arcos=[[0,.46,21],[.46,.78,11],[.78,1,4]],A=arcos.find(a=>k>=a[0]&&k<a[1]),u=A?(k-A[0])/(A[1]-A[0]):0,alto=A?A[2]*4*u*(1-u):0;
    const e=1-(1-k)**2,sac=o.miss&&dt>0&&dt<260?Math.round(Math.sin(dt/18)*2.4*(1-dt/260)):0,pulo=!o.miss&&dt>0&&dt<240?Math.sin(dt/240*Math.PI)*4:0;
    const cx=Math.round(CX+(1-e)*(o.lado==="me"?-28:28))+sac,cy=Math.round(CY-alto-pulo);
    /* sombra no chão, em pontos alternados */
    {const l=Math.round(15-alto*.3),sy=CY+R+1;for(let y=-2;y<=2;y++)for(let x=-l;x<=l;x++)if((x/l)**2+(y/2.6)**2<=1&&((x+y)&1))p(cx+x,sy+y,ink,150);}
    /* raios do crítico, atrás do dado */
    if(o.crit&&dt>0){const f=lim(dt/160,0,1),g0=t/900;for(let y=-26;y<=26;y++)for(let x=-34;x<=34;x++){const d=Math.hypot(x,y);if(d<R-2||d>18+14*f)continue;const s=((Math.atan2(y,x)/Math.PI*5+g0*2)%1+1)%1;if(s<.42&&(d<R+6||((x+y)&1)))p(cx+x,cy+y,s<.2?OURO[0]:OURO[1]);}}
    /* o sólido */
    const giro=sai**1.55,M=mm(mm(rz((o.lado==="me"?-1:1)*giro*7.4),rx(giro*13.5)),FRENTE),P=V.map(v=>{const q=mv(M,v);return [cx+q[0]*R,cy-q[1]*R,q[2]];});
    const am=solto&&dt<130?1+.14*Math.sin(dt/130*Math.PI):1;
    F.forEach((f,i)=>{const n=mv(M,N[i]);if(n[2]<=.02)return;
      const L=lim(pto(n,LUZ),0,1),tom=lim(3.7-L*3.9,0,3.99),Q=f.map(j=>P[j]);
      let x0=W,x1=0,y0=H,y1=0;for(const q of Q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
      for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){let s=0,ok=true,perto=9;const px=x+.5,py=y+.5;
        for(let j=0;j<4&&ok;j++){const a=Q[j],b=Q[(j+1)%4],c=(b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]);if(Math.abs(c)<1e-6)continue;if(!s)s=Math.sign(c);else if(Math.sign(c)!==s)ok=false;perto=Math.min(perto,Math.abs(c)/Math.hypot(b[0]-a[0],b[1]-a[1]));}
        if(!ok||x<0||y<0||x>=W||y>=H)continue;
        const base=Math.floor(tom),c=perto<.8?Math.min(4,base+(L>.62?-1:1)):base+((tom-base)*16>B4[(y&3)*4+(x&3)]?1:0);p(x,y,ramp[lim(c,0,4)]);cheio[y*W+x]=1;}
    });
    /* contorno */
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!cheio[y*W+x]&&(cheio[y*W+x-1]||cheio[y*W+x+1]||cheio[(y-1)*W+x]||cheio[(y+1)*W+x]))p(x,y,ink);
    /* rastro do rolar */
    if(!solto&&k>.04&&k<.8)for(let i=1;i<=3;i++){const s=o.lado==="me"?-1:1;for(let j=0;j<7-i;j++)p(cx+s*(R+3+i*4+j),cy-8+i*6,[255,253,243],210);}
    /* poeira de cada batida */
    for(const [a,b,h] of arcos){const q=(k-b)*GIRO+(solto?dt:0);if(q>=0&&q<220&&h>4)for(let i=0;i<6;i++){const s=i%2?1:-1,d=8+q/220*(8+i*2),y=CY+R-q/220*(3+i%3*2);if(q<150||i&1){p(cx+s*d,y,[226,214,184]);p(cx+s*d+1,y,[186,170,140]);}}}
    /* número */
    const sorte=1+Math.floor((Math.sin(Math.floor(t/46)*91.7)*.5+.5)*99),v=solto?o.roll:sorte;
    if(solto||k>.55){const S=String(v),w=S.length*8+(S.length-1)*2,h=12,nx=cx-Math.round(w*am/2),ny=cy-3-Math.round((am-1)*8),pts=[];
      [...S].forEach((c,i)=>{const G=NUM[+c];for(let y=0;y<6;y++)for(let x=0;x<4;x++)if(G[y*4+x]==="1")for(let b=0;b<2;b++)for(let a=0;a<2;a++)pts.push([nx+i*10+x*2+a,ny+y*2+b,y]);});
      for(const [x,y] of pts)for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)p(x+a,y+b,ink);for(const [x,y] of pts)p(x,y+2,ink);
      const cor=!solto?[[255,255,255],[232,236,246]]:o.miss?[[255,226,220],[255,138,126]]:o.crit?[[255,255,236],[255,238,150]]:[[255,255,255],[214,246,222]];for(const [x,y,l] of pts)p(x,y,cor[l>2?1:0]);}
    /* trinca de quem errou */
    if(o.miss&&dt>40)[[-9,-13],[-8,-12],[-8,-11],[-7,-10],[-8,-9],[-9,-8],[-9,-7],[11,8],[10,9],[10,10],[9,11],[10,12],[-6,-10],[8,11]].slice(0,Math.ceil((dt-40)/14)).forEach(([x,y])=>p(cx+x,cy+y,ink));
    /* régua: verde até a precisão, vermelho depois; a seta corre e para no número */
    if(o.acc!=null){const bx=CX-31,by=H-9,L=62,ac=Math.round(lim(o.acc,0,100)*L/100);
      for(let y=-1;y<=6;y++)for(let x=-1;x<=L;x++){const canto=(x<0||x>=L)&&(y<0||y>5);if(canto)continue;if(x<0||x>=L||y<0||y>5)p(bx+x,by+y,ink);else{const vd=x<ac;p(bx+x,by+y,x===ac?ink:vd?(y<2?[142,240,160]:y>4?[36,132,78]:[79,207,132]):(y<2?[248,140,130]:y>4?[132,34,44]:[212,66,70]));}}
      const pos=solto?o.roll:50+50*Math.sin(t/74)*(1-k*.4),mx=Math.round(bx+lim(pos,1,100)*(L-1)/100),q=solto&&dt<200?Math.round(Math.abs(Math.sin(dt/64))*-2):0;
      for(let y=0;y<5;y++)for(let x=-(4-y);x<=4-y;x++)p(mx+x,by-6+y+q,Math.abs(x)===4-y||!y?ink:solto?(o.miss?[255,120,108]:[255,226,102]):[255,253,243]);
      for(let y=0;y<6;y++)p(mx,by+y,[255,253,243]);}
    /* faíscas do resultado */
    if(dt>0)for(const f of faiscas){const s=dt/1000;if(s>f.l)continue;const x=cx+f.x*s+f.nx*15,y=cy+f.y*s+f.g*s*s+f.ny*13;const c=s/f.l>.6?f.c2:f.c;p(x,y,c);p(x+1,y,c);p(x,y+1,c);p(x+1,y+1,c);if(f.s&&s/f.l<.5){p(x-1,y,c);p(x+2,y,c);p(x,y-1,c);p(x,y+2,c);}}
    /* some em pontos, sem esmaecer */
    const some=lim((t-(FIM-260))/260,0,1);if(some>0)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(B4[(y&3)*4+(x&3)]<some*16)D[(y*W+x)*4+3]=0;
    g.putImageData(im,0,0);
  }
  function play(onde,o){
    if(!onde||!(o?.roll>=1))return null;
    o={lado:"foe",...o};const calma=lite();
    onde.querySelectorAll(":scope>.dado8").forEach(e=>e.remove());
    const el=document.createElement("span"),cv=document.createElement("canvas");el.className=`dado8 ${o.lado}${o.preso?" preso":""}`;el.setAttribute("role","img");
    const txt=o.miss?(o.dodged?"Esquivou!":"Errou!"):o.crit?"Crítico!":"Acertou!";
    el.setAttribute("aria-label",`Rolagem de acerto: ${o.roll}${o.acc!=null?`, precisa de ${o.acc} ou menos`:""}. ${txt}`);
    cv.width=W;cv.height=H;const lb=document.createElement("b");lb.className=o.miss?"errou":o.crit?"critico":"acertou";lb.textContent=txt;
    const pr=document.createElement("small");pr.textContent=o.acc!=null?`${o.roll} / ${o.acc}%`:`d100: ${o.roll}`;
    el.append(cv,lb,pr);onde.append(el);
    const g=cv.getContext("2d"),base=rampa(o.cor),fim=o.crit?OURO:o.miss?CINZA:base,C=o.miss?[[196,202,216],[112,119,139]]:o.crit?[OURO[0],OURO[2]]:[[255,246,180],base[1]];
    const faiscas=Array.from({length:o.crit?22:o.miss?8:14},(_,i)=>{const a=o.miss?-Math.PI*(.15+.7*Math.random()):Math.PI*2*(i+Math.random()*.6)/(o.crit?22:14),v=(o.miss?22:46)+Math.random()*(o.crit?46:28);return {nx:Math.cos(a),ny:Math.sin(a),x:Math.cos(a)*v,y:Math.sin(a)*v-(o.miss?0:12),g:o.miss?120:64,l:.42+Math.random()*.4,c:C[i%2],c2:C[1],s:o.crit&&i%3===0};});
    const mostra=()=>{el.classList.add("fim");sfx(o.miss?"error":o.crit?"page":"select");};
    if(calma){pinta(g,{t:GIRO+900,o,ramp:fim,faiscas:[]});mostra();if(!o.preso)setTimeout(()=>el.remove(),1500);return {ms:300,el};}
    const t0=performance.now();let dito=false,bat=0;
    const passo=n=>{if(!el.isConnected)return;let t=Math.max(0,n-t0);if(o.preso)t=Math.min(t,FIM-300);
      const b=t>GIRO*.78?2:t>GIRO*.46?1:0;if(b>bat){bat=b;sfx("type");}
      if(!dito&&t>=GIRO){dito=true;mostra();}
      pinta(g,{t,o,ramp:t>=GIRO?(t-GIRO<70?[[255,255,255],[255,255,255],fim[0],fim[1],fim[2]]:fim):base,faiscas});
      if(t>=FIM){el.remove();return;}if(!o.preso||t<FIM-300)requestAnimationFrame(passo);};
    pinta(g,{t:0,o,ramp:base,faiscas});requestAnimationFrame(passo);
    if(!o.preso)setTimeout(()=>el.remove(),FIM+400);
    return {ms:REVELA,el};
  }
  root.hhDado={play,pinta,rampa,GIRO,REVELA,FIM,W,H};
})(window);
