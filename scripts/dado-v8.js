/* ============================================================
   V8 — O dado dos testes: um sólido de vinte faces desenhado ponto a ponto num quadro pequeno (88 × 92),
   com luz por face em poucos tons, arestas douradas e o número na face da frente. pericias-v8.js usa.
   ============================================================ */
(function(){
  "use strict";
  const W=88,H=92,R=37,F=(1+Math.sqrt(5))/2,nz=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l);};
  const V=[[-1,F,0],[1,F,0],[-1,-F,0],[1,-F,0],[0,-1,F],[0,1,F],[0,-1,-F],[0,1,-F],[F,0,-1],[F,0,1],[-F,0,-1],[-F,0,1]].map(nz);
  const T=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const PAL={base:["#1c1030","#2c1a48","#402864","#563a80","#70509c","#8c6cb8"],verde:["#0e2a1c","#17432a","#236038","#338048","#4ca05c","#74c078"],ouro:["#4a2408","#743c0c","#a05c14","#c88020","#e8a838","#fcd268"],rubro:["#2a0a14","#48121e","#6a1c28","#8c2c34","#ac4444","#c86860"]},OUR=["#8a5a1c","#d8a030","#ffe48c"];
  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  /* números de 5 × 7 */
  const N=["01110100011001110101110011000101110","00100011000010000100001000010001110","01110100010000100110010001000011111","11110000010000101110000010000111110","00010001100101010010111110001000010","11111100001111000001000011000101110","01110100001000011110100011000101110","11111000010001000100010000100001000","01110100011000101110100011000101110","01110100011000101111000010000101110"];
  const mul=(a,b)=>[0,1,2].map(i=>[0,1,2].map(j=>a[i][0]*b[0][j]+a[i][1]*b[1][j]+a[i][2]*b[2][j])),ap=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
  const eixo=([x,y,z],a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c;return [[t*x*x+c,t*x*y-s*z,t*x*z+s*y],[t*x*y+s*z,t*y*y+c,t*y*z-s*x],[t*x*z-s*y,t*y*z+s*x,t*z*z+c]];};
  /* orientação com a face k virada para quem olha e a ponta para cima */
  function frente(k){
    const [a,b,c]=T[k].map(i=>V[i]),n=nz([a[0]+b[0]+c[0],a[1]+b[1]+c[1],a[2]+b[2]+c[2]]),ax=[n[1],-n[0],0],l=Math.hypot(...ax);let m=l<1e-6?(n[2]>0?[[1,0,0],[0,1,0],[0,0,1]]:eixo([1,0,0],Math.PI)):eixo(nz(ax),Math.acos(Math.max(-1,Math.min(1,n[2]))));
    const p=ap(m,a);return mul(eixo([0,0,1],Math.atan2(p[0],p[1])),m);
  }
  const POSTO=T.map((_,k)=>frente(k));
  function pinta(g,m,num,pal,oy,som){
    const im=g.createImageData(W,H),d=im.data,P=PAL[pal],cor=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),C=P.map(cor),O=OUR.map(cor),cx=W/2,cy=46-oy,bota=(x,y,c,a=255)=>{x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a;};
    for(let y=-3;y<=3;y++){const w=Math.round(Math.sqrt(1-y*y/12)*(26-oy*.35));for(let x=-w;x<=w;x++)bota(cx+x,87+y,[6,4,14],som);}
    const S=V.map(v=>{const q=ap(m,v);return [cx+q[0]*R,cy-q[1]*R,q[2]];}),vis=[];let melhor=-1,mz=0;
    T.forEach((f,k)=>{const [a,b,c]=f.map(i=>S[i]),ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),n=nz(f.reduce((s,i)=>s.map((v,j)=>v+V[i][j]),[0,0,0])),r=ap(m,n);if(r[2]<=.02)return;vis.push(f);if(r[2]>mz){mz=r[2];melhor=k;}
      const luz=Math.max(0,r[0]*-.42+r[1]*.62+r[2]*.66),x0=Math.floor(Math.min(a[0],b[0],c[0])),x1=Math.ceil(Math.max(a[0],b[0],c[0])),y0=Math.floor(Math.min(a[1],b[1],c[1])),y1=Math.ceil(Math.max(a[1],b[1],c[1]));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((b[0]-x)*(c[1]-y)-(b[1]-y)*(c[0]-x))/ar,v=((c[0]-x)*(a[1]-y)-(c[1]-y)*(a[0]-x))/ar,w=1-u-v;if(u<-.01||v<-.01||w<-.01)continue;const t=luz*5.2+(.34-Math.min(u,v,w))*1.1+(BAY[(y&3)*4+(x&3)]/16-.5)*.55;bota(x,y,C[Math.max(0,Math.min(5,Math.floor(t)))]);}});
    const E=new Map();for(const f of vis)for(let i=0;i<3;i++){const a=Math.min(f[i],f[(i+1)%3]),b=Math.max(f[i],f[(i+1)%3]),k=a*12+b;E.set(k,(E.get(k)||0)+1);}
    for(const [k,n] of E){const a=S[k/12|0],b=S[k%12],L=Math.max(1,Math.round(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))));for(let i=0;i<=L;i++){const t=i/L,x=Math.round(a[0]+(b[0]-a[0])*t),y=Math.round(a[1]+(b[1]-a[1])*t),z=a[2]+(b[2]-a[2])*t;if(n<2){bota(x,y,[16,10,26]);}else bota(x,y,O[z>.72?2:z>.3?1:0]);}}
    if(num!=null&&mz>.86){const s=String(num),e=s.length>2?1:2,w=s.length*6*e-e,f=T[melhor].map(i=>S[i]),X=Math.round((f[0][0]+f[1][0]+f[2][0])/3-w/2),Y=Math.round((f[0][1]+f[1][1]+f[2][1])/3-3.5*e)+1,px=[];[...s].forEach((c,j)=>{const M=N[+c];for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(M[y*5+x]==="1")for(let q=0;q<e*e;q++)px.push([X+(j*6+x)*e+q%e,Y+y*e+(q/e|0)]);});for(const [x,y] of px){bota(x+1,y+1,C[0]);}for(const [x,y] of px)bota(x,y,[255,246,214]);}
    g.putImageData(im,0,0);
  }
  window.hhDadoTeste={W,H,pinta,cria({lite}={}){
    const L=[];let vivo=1;
    const novo=i=>{
      const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");let m=mul(eixo([0,1,0],i*.7),POSTO[(i*7)%20]),pal="base",num=null,solto=1,t0=performance.now();
      const des=(oy=0)=>pinta(g,m,num,pal,oy,110);
      const gira=()=>{if(!vivo||!solto)return;const t=(performance.now()-t0)/1000;m=mul(eixo(nz([.3,1,.12]),.035),m);des(4+Math.round(Math.sin(t*2.4+i)*3));setTimeout(()=>requestAnimationFrame(gira),40);};
      des(4);if(!lite)requestAnimationFrame(gira);
      const o={cv,cor(k){pal=k;des();},para(n){solto=0;num=n;m=POSTO[n%20];des();},
        rola(n,dur,pula,bate){solto=0;num=null;const alvo=POSTO[n%20],ax=nz([Math.random()-.5||.2,Math.random()*.6+.4,Math.random()-.5]),ax2=nz([1,Math.random()-.5,.3]),voltas=(9+Math.random()*4);let n1=0,quique=0;t0=performance.now();
          return new Promise(ok=>{const q=()=>{if(!vivo)return ok();const k=pula()?1:Math.min(1,(performance.now()-t0)/dur),r=(1-k)**2.1;m=mul(eixo(ax,r*voltas),mul(eixo(ax2,r*voltas*.6),alvo));
            const f=k<.42?[k/.42,30]:k<.7?[(k-.42)/.28,15]:k<.88?[(k-.7)/.18,6]:[1,0],oy=Math.sin(f[0]*Math.PI)*f[1],b=k<.42?0:k<.7?1:k<.88?2:3;if(b>quique){quique=b;bate?.(b);}
            num=k>=1?n:Math.floor(performance.now()/70)!==n1?(n1=Math.floor(performance.now()/70),1+Math.floor(Math.random()*99)):num;des(Math.round(oy));if(k>=1)return ok();requestAnimationFrame(q);};q();});}};
      L.push(o);return o;
    };
    return {novo,fim(){vivo=0;}};
  }};
})();
