/* ============================================================
   V8 — O corpo do Pory como aparelho: desenha o Pory em pixel art em qualquer
   tamanho (casco da Pokédex, botão do topo e a abertura). As cores são as do
   sprite dele (build-pory-classico.py).
   hhPoryCorpo.desenha(g, o, v): o = geometria em pontos {x,y,w,h,cab,quei,lado,ox,or,luva}
   v = o que se mexe {t, olho:[x,y], humor, fala, pisca, giro, aceno, luz}
   ============================================================ */
(function(root){
  "use strict";
  const A=["#c4e8f2","#7cc4e0","#50a4c9","#3c84a8","#2a6080"],R=["#f4b4c0","#ea7a8a","#dd5a6c","#b4405a","#7c3048"],Y=["#fff0c4","#ffdc8c","#fdca69","#d49a3c","#94682c"],S=["#f6fafc","#c0d6e6","#90b1ca","#7296b4","#54789a"],INK="#161c2e",PUP="#46464e";
  const faz=g=>(x,y,w,h,c)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  /* quanto a linha j entra: quina pequena em cima, queixo redondo embaixo */
  function dentro(j,o){const a=Math.min(5,o.w/8),b=Math.min(o.h*.3,o.w*.3,o.rb||16);if(j<a)return Math.round(a-Math.sqrt(a*a-(a-j-.5)**2));const k=o.h-1-j;return k<b?Math.round(b-Math.sqrt(Math.max(0,b*b-(b-k-.5)**2))):0;}
  /* parte parada: corpo, vidro e botõezinhos */
  function corpo(g,o){
    const r=faz(g),{x,y,w,h,cab,quei,lado}=o,I=Array.from({length:h},(_,j)=>dentro(j,o)),g3=Math.max(2,Math.min(5,Math.round(w/60)+1));
    for(let d=g3;d>=0;d--){const c=d===0;for(let j=0;j<h;j++){const i=I[j];if(d===g3||c)for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])r(x+d+i+a,y+j+b,w-2*i,1,INK);}if(d)for(let j=0;j<h;j++)r(x+d+I[j],y+j,w-2*I[j],1,j<cab?A[4]:R[4]);}
    for(let j=0;j<h;j++){const i=I[j],B=j<cab?A:R,W=w-2*i;r(x+i,y+j,W,1,j<2?B[1]:h-j<4?B[3]:B[2]);r(x+i,y+j,Math.min(2,W),1,B[1]);r(x+i+W-2,y+j,2,1,B[3]);}
    r(x+3,y+1,Math.min(14,w*.2),1,A[0]);
    const vx=x+lado,vy=y+o.topo,vw=w-lado*2,vh=h-o.topo-quei;r(vx-1,vy,vw+2,vh,S[4]);r(vx,vy-1,vw,vh+2,S[4]);r(vx,vy,vw,vh,S[2]);r(vx,vy+vh*.6,vw,vh*.4,S[3]);r(vx,vy,vw,1,S[4]);r(vx,vy,1,vh,S[4]);
    // reflexo do vidro
    for(let j=1;j<vh;j++){const q=vx+Math.round(vw*.5-j*.9);for(const [d,l,c] of [[0,vw*.09,S[1]],[vw*.12,vw*.025,S[1]]]){const a=Math.max(vx+1,q+d),b=Math.min(vx+vw-1,q+d+l);r(a,y+o.topo+j,b-a,1,c);}}
    if(o.w>40)for(const [a,b] of [[-quei*.9-6,-quei*.62],[-quei*.9-12,-quei*.34]]){const s=o.w>200?3:2;r(x+w+a-lado,y+h+b,s,s,Y[2]);r(x+w+a-lado,y+h+b,s-1,1,Y[0]);r(x+w+a-lado+s,y+h+b,1,s,Y[4]);}
  }
  function antena(g,o,v){const r=faz(g),b=Math.round(o.ox-o.or*.2),n=Math.round(o.or*1.15*(o.ant||1)),z=Math.round(Math.sin(v.t*2.4)*.8+(v.humor==="feliz"?Math.sin(v.t*16):0));for(let j=0;j<n+1;j++){const q=j/n,l=2+q*o.or*.55,x=b-l*.45+Math.round(z*(1-q));r(x-1,o.y-n+j,l+3,1,INK);if(j===0)r(x,o.y-n-1,l,1,INK);r(x,o.y-n+j,l,1,A[2]);r(x,o.y-n+j,Math.max(1,l*.36),1,A[0]);r(x+l,o.y-n+j,1,1,A[3]);}r(b-o.or*.35,o.y,o.or*.75,1,A[2]);}
  /* óculos, olhos e bico */
  function rosto(g,o,v){
    const r=faz(g),R0=o.or,dx=Math.round(R0*1.45),cy=o.oy,e=Math.round((v.olho?.[0]||0)*R0*.2),f=Math.round((v.olho?.[1]||0)*R0*.2),H=v.humor;
    r(o.x+1,cy-1,Math.max(0,o.ox-dx-o.x),2,Y[2]);r(o.x+1,cy+1,Math.max(0,o.ox-dx-o.x),1,Y[4]);r(o.ox-dx,cy-1,dx*2,2,Y[1]);r(o.ox-dx,cy+1,dx*2,1,Y[4]);r(o.ox+dx,cy-1,R0*1.5,2,Y[2]);r(o.ox+dx,cy+1,R0*1.5,1,Y[4]);
    // bico
    const by=Math.round(cy+R0*.72),bw=Math.round(R0*1.1),ab=v.fala?Math.floor(v.t*11)%3:H==="feliz"?2:0;for(let j=0;j<3;j++)r(o.ox-bw/2-1+j*.5,by+j-1,bw+2-j,1,INK);r(o.ox-bw/2,by-1,bw,2,A[2]);r(o.ox-bw/2,by-1,bw*.4,1,A[1]);if(ab){r(o.ox-bw/2+1,by+1,bw-2,ab,"#7c3048");r(o.ox-bw/2+1,by+1+ab,bw-2,1,A[4]);}else r(o.ox-bw/2+1,by+1,bw-2,1,A[4]);
    for(const s of [-1,1]){const cx=o.ox+s*dx,a=R0*.82,b=R0;
      for(let y=-Math.ceil(b)-1;y<=b+1;y++)for(let x=-Math.ceil(a)-1;x<=a+1;x++){const d=Math.hypot((x+.01)/a,(y+.01)/b);if(d>1.14)continue;const l=(-x/a-y/b)*.7;let c=d>1?INK:d>.66?(l>.45?Y[0]:l>-.1?Y[1]:l>-.5?Y[2]:Y[3]):d>.58?Y[4]:S[1];
        if(d<=.58){const px=(x-e)/a,py=(y-f)/b;if(H==="feliz"){const q=Math.abs(py+.28*(1-px*px*5)+.02);c=q<.13&&Math.abs(px)<.5?PUP:S[1];}else if(H==="careta"){c=Math.abs(Math.abs(px)-Math.abs(py))<.1?PUP:S[0];}else if(v.pisca)c=Math.abs(py)<.09?PUP:A[1];else c=Math.hypot(px*1.15,py)<.42?PUP:S[1];}
        r(cx+x,cy+y,1,1,c);}
      if(!v.pisca&&!H?.match(/feliz|careta/)){r(cx+e-a*.3,cy+f-b*.34,Math.max(1,R0*.16),Math.max(1,R0*.22),"#fff");}}
  }
  function emblema(g,cx,cy,a,giro,luz){const r=faz(g);for(let y=-a-1;y<=a+1;y++)for(let x=-a-1;x<=a+1;x++){const d=Math.hypot(x,y)/a;if(d>1.08)continue;const l=(-x-y)/a,u=x*Math.cos(giro)+y*Math.sin(giro),w=-x*Math.sin(giro)+y*Math.cos(giro),f=Math.abs(w)<Math.max(.6,a*.07)&&(d>.46?true:Math.abs(u)<a*.24);
      r(cx+x,cy+y,1,1,d>1?INK:d>.86?R[3]:d>.52?(f?R[3]:l>.5?A[1]:l>-.45?A[2]:A[3]):d>.4?R[3]:f?R[3]:luz?"#fff8dc":l>.2?Y[1]:l>-.3?Y[2]:Y[3]);}}
  /* braço e luva; s = lado (-1 esquerda) */
  function luva(g,o,v,s){const r=faz(g),T=o.luva,ac=s>0?v.aceno||0:0,bx=s<0?o.x:o.x+o.w+3,by=o.y+o.h*.56-ac*T*1.6+Math.round(Math.sin(v.t*2+s)*1.2);
    for(let j=-T;j<=T*1.25;j++){const q=j/T,az=q<0?.34+.3*(1+q):.62*Math.sqrt(Math.max(0,1-((q-.45)/.82)**2)),L=Math.max(1,Math.round(T*az)),am=q<.12+.1*Math.sin(j)*.5,cx=bx+s*(T*.34+(ac?j*-.3*s*s:0)),yy=by+(ac?-j:j);r(cx-L-1,yy,L*2+2,1,INK);if(j===-T||j>=T*1.24)r(cx-L,yy+(j<0?-1:1),L*2,1,INK);const C=am?A:Y;r(cx-L,yy,L*2,1,C[2]);r(cx-L,yy,Math.max(1,L*.6),1,C[1]);r(cx+L-Math.max(1,L*.5),yy,Math.max(1,L*.5),1,C[3]);}}
  let cache={k:"",c:null};
  function desenha(g,o,v){
    o={topo:Math.min(6,Math.round(o.h*.09)),...o};for(const k of ["x","y","w","h","cab","quei","lado","ox","oy","or","topo"])o[k]=Math.round(o[k]);
    if(o.luva)for(const s of [-1,1])luva(g,o,v,s);
    const W=o.w+14,H=o.h+6,k=[o.w,o.h,o.cab,o.quei,o.lado,o.topo].join();let c=o.memo||cache;if(c.k!==k){c.c=c.c||root.document.createElement("canvas");c.c.width=W;c.c.height=H;corpo(c.c.getContext("2d"),{...o,x:3,y:3});c.k=k;}
    antena(g,o,v);g.drawImage(c.c,o.x-3,o.y-3);if(v.luz){g.globalAlpha=v.luz;faz(g)(o.x+o.lado,o.y+o.topo,o.w-o.lado*2,o.h-o.topo-o.quei,"#e4fbff");g.globalAlpha=1;}
    rosto(g,o,v);if(o.emb)emblema(g,Math.round(o.emb[0]),Math.round(o.emb[1]),o.emb[2],v.giro||0,false);else emblema(g,Math.round(o.x+o.w/2),Math.round(o.y+o.h-o.quei/2-1),Math.max(3,Math.round(o.quei*.44)),v.giro||0,v.luz>.2);
  }
  root.hhPoryCorpo={desenha,cores:{A,R,Y,S,INK}};
})(window);
