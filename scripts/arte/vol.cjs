/* Motor de volume: peças 3D de verdade (caixa, torno, arco, varredura), em qualquer ângulo, com textura em pixel,
   luz por plano, sombra projetada, linha de contorno por profundidade e brilho de quina. Sai numa Tela comum do kit. */
const Q=require("./pecas.cjs"),{M,Tela,pont,lim,hash,ruido,SQ}=Q,PI=Math.PI;
const som=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],esc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
const LUZ=nor([-.62,.46,.74]);
class Vol{
  constructor(w,h,ox,oy,z=1,k=SQ){w=Math.ceil(w*z);h=Math.ceil(h*z);ox=Math.round(ox*z);oy=Math.round(oy*z);Object.assign(this,{w,h,ox,oy,k,z});this.F=[];this.L=[];this.pos=[0,0,0];this.ang=0;this.pilha=[];}
  /* transformação: gira em torno do eixo vertical e move */
  em(x,y,z,a,f){this.pilha.push([this.pos,this.ang]);this.pos=this.P([x,y,z]);this.ang+=a;f();[this.pos,this.ang]=this.pilha.pop();}
  V(v){const c=Math.cos(this.ang),s=Math.sin(this.ang);return [v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]];}
  P(p){return som(this.V(p),this.pos);}
  /* face plana: origem, eixos unitários, caixa em (u,v), dentro(u,v), textura(u,v)→[material,tom]|null, normal */
  face(O,U,V,bb,tex,n,{dentro=null,nf=null,dupla=0}={}){this.F.push({O:this.P(O),U:this.V(U),V:this.V(V),bb,tex,n:nor(this.V(n)),dentro,nf:nf?(u,v)=>this.V2(nf(u,v)):null,a:this.ang,dupla});if(nf){const c=Math.cos(this.ang),s=Math.sin(this.ang);this.F[this.F.length-1].nf=(u,v)=>{const q=nf(u,v);return [q[0]*c-q[1]*s,q[0]*s+q[1]*c,q[2]];};}}
  luz(p,r,k,c){const q=this.P(p);this.L.push([q,r,k,c]);}
  caixa(x,y,z,w,d,h,tex,topo=tex){const a=x-w/2,b=x+w/2,f=y+d/2,t=y-d/2;this.face([a,f,z],[1,0,0],[0,0,1],[0,0,w,h],tex,[0,1,0]);this.face([b,t,z],[-1,0,0],[0,0,1],[0,0,w,h],tex,[0,-1,0]);this.face([b,f,z],[0,-1,0],[0,0,1],[0,0,d,h],tex,[1,0,0]);this.face([a,t,z],[0,1,0],[0,0,1],[0,0,d,h],tex,[-1,0,0]);this.face([a,f,z+h],[1,0,0],[0,-1,0],[0,0,w,d],topo,[0,0,1]);}
  /* torno: perfil [[raio,z],…] de baixo para cima; n lados (n pequeno = facetado) */
  torno(x,y,perfil,tex,n=28,{fac=0,a0=0,tampa=null}={}){let acc=0;const R=Math.max(...perfil.map(p=>p[0]));for(let s=0;s<perfil.length-1;s++){const [r0,z0]=perfil[s],[r1,z1]=perfil[s+1],ca=Math.cos(PI/n),ap0=r0*ca,ap1=r1*ca,Ls=Math.hypot(ap1-ap0,z1-z0);if(Ls<.01)continue;const w0=2*r0*Math.sin(PI/n),w1=2*r1*Math.sin(PI/n),Wr=2*R*Math.sin(PI/n);
      for(let i=0;i<n;i++){const am=a0+(i+.5)*2*PI/n,c=Math.cos(am),sn=Math.sin(am),O=[x+c*ap0,y+sn*ap0,z0],U=[-sn,c,0],V=esc([c*(ap1-ap0),sn*(ap1-ap0),z1-z0],1/Ls),nz=-(ap1-ap0)/Ls,nh=(z1-z0)/Ls,N=[c*nh,sn*nh,nz],b0=acc,hw=v=>(w0+(w1-w0)*lim(v/Ls,0,1))/2,m=Math.max(w0,w1)/2+1;
        this.face(O,U,V,[-m,0,m,Ls],(u,v)=>tex((i+.5)*Wr+u*Wr/Math.max(1,hw(v)*2),b0+v,i,s),N,{dentro:(u,v)=>Math.abs(u)<=hw(v)+.6,nf:fac?null:(u,v)=>{const q=am+u/Math.max(1,hw(v))*PI/n;return [Math.cos(q)*nh,Math.sin(q)*nh,nz];}});}acc+=Ls;}
    if(tampa){const [r,z]=perfil[perfil.length-1];this.disco(x,y,z,r,tampa,n,a0);}}
  disco(x,y,z,r,tex,n=28,a0=0){const ap=r*Math.cos(PI/n);this.face([x,y,z],[1,0,0],[0,-1,0],[-r,-r,r,r],tex,[0,0,1],{dentro:(u,v)=>{const d=Math.hypot(u,v);if(d<ap)return true;if(d>r)return false;const a=((Math.atan2(-v,u)-a0)/(2*PI/n)%1+1)%1;return d*Math.cos((a-.5)*2*PI/n)<=ap;}});}
  /* varredura de seção retangular ao longo de um caminho no plano radial (x,z): pernas, arcobotantes */
  viga(P,esp,lado,cima=lado){let acc=0;for(let i=0;i<P.length-1;i++){const [x0,z0,g0]=P[i],[x1,z1,g1]=P[i+1],d=nor([x1-x0,0,z1-z0]),n=[-d[2],0,d[0]],L=Math.hypot(x1-x0,z1-z0),b=acc,hw=u=>(g0+(g1-g0)*lim(u/L,0,1))/2,m=Math.max(g0,g1)/2+1;
      for(const s of [1,-1])this.face([x0,s*esp/2,z0],d,n,[-.7,-m,L+.7,m],(u,v)=>lado(b+u,v/Math.max(1,hw(u)),hw(u)*2),[0,s,0],{dentro:(u,v)=>Math.abs(v)<=hw(u)+.5});
      for(const s of [1,-1]){const a=som([x0,-esp/2,z0],esc(n,s*g0/2)),c=som([x1,-esp/2,z1],esc(n,s*g1/2)),dd=nor(sub(c,a)),L2=Math.hypot(...sub(c,a));this.face(a,dd,[0,1,0],[-.7,0,L2+.7,esp],(u,v)=>cima(b+u,v/esp*2-1,esp,1),esc(n,s));}acc+=L;}}
  /* telhado de duas águas com empenas */
  duas(x,y,z,w,d,h,tex,emp,e=3){const hw=w/2+e,L=Math.hypot(hw,h),f=y+d/2+e,D=d+e*2;for(const s of [1,-1])this.face([x+s*hw,f,z],[0,-1,0],[-s*hw/L,0,h/L],[0,0,D,L],tex,[s*h/L,0,hw/L]);for(const s of [1,-1])this.face([x-w/2,y+s*d/2,z],[1,0,0],[0,0,1],[0,0,w,h],emp,[0,s,0],{dentro:(u,v)=>v<=h*(1-Math.abs(u-w/2)/(w/2))});}
  /* anel (toro) inclinado: incX, incY em radianos */
  anel(x,y,z,R,r,tex,incX=0,incY=0,n=72,mm=8){const rot=p=>{let [a,b,c]=p;[b,c]=[b*Math.cos(incX)-c*Math.sin(incX),b*Math.sin(incX)+c*Math.cos(incX)];[a,c]=[a*Math.cos(incY)+c*Math.sin(incY),-a*Math.sin(incY)+c*Math.cos(incY)];return [a,b,c];};for(let i=0;i<n;i++)for(let j=0;j<mm;j++){const a=(i+.5)*2*PI/n,t=(j+.5)*2*PI/mm,ct=Math.cos(t),st=Math.sin(t),c=Math.cos(a),s=Math.sin(a),N=rot([c*ct,s*ct,st]),O=som(rot([c*(R+r*ct),s*(R+r*ct),r*st]),[x,y,z]),U=rot([-s,c,0]),V=rot([-c*st,-s*st,ct]),lu=(R+r*ct)*PI/n+.6,lv=r*PI/mm+.6;this.face(O,U,V,[-lu,-lv,lu,lv],(u,v)=>tex(a*R+u,t*r+v),N);}}
  /* flâmula comprida ao vento */
  flamula(x,y,z,L,h,dir,tex,fase=0){const n=Math.ceil(L/5),p=i=>{const q=i/n;return [dir[0]*i*5+Math.sin(q*7+fase)*6*q,dir[1]*i*5+Math.cos(q*6+fase)*6*q,Math.sin(q*6.5+fase)*9*q-q*q*L*.10];};for(let i=0;i<n;i++){const a=p(i),b=p(i+1),d=sub(b,a),l=Math.hypot(d[0],d[1],d[2]),U=esc(d,1/l),N=nor([-d[1],d[0],0]),hh=h*(1-i/n*.45);this.face(som([x,y,z],a),U,[0,0,1],[-.6,-hh/2,l+.6,hh/2],(u,v)=>tex(i*5+u,v/hh+.5,i/n),N,{dupla:1,dentro:(u,v)=>i<n-3||Math.abs(v)>hh*.5*(i+u/l-n+3)/3});}}
  /* malha livre: ponto(s,t) em grade; serve para casco, asa, rocha, tecido… tex recebe (s,t) e a posição */
  malha(ponto,nS,nT,tex,{fora=1,dupla=0}={}){const G=[];for(let i=0;i<=nS;i++){G.push([]);for(let j=0;j<=nT;j++)G[i].push(ponto(i/nS,j/nT));}const nv=(s,t)=>{const e=.004,a=ponto(Math.min(1,s+e),t),b=ponto(Math.max(0,s-e),t),c=ponto(s,Math.min(1,t+e)),d=ponto(s,Math.max(0,t-e));return esc(nor(cruz(sub(a,b),sub(c,d))),fora);};
    const tri=(A,B,C,a,b,c)=>{const AB=sub(B,A),AC=sub(C,A),n=cruz(AB,AC);if(Math.hypot(...n)<.01)return;const U=nor(AB),N0=nor(n),V=cruz(N0,U),bu=dot(AB,U),cu=dot(AC,U),cv=dot(AC,V),N=esc(N0,fora),st=(u,v)=>{const q=v/cv,p=(u-q*cu)/bu;return [a[0]+p*(b[0]-a[0])+q*(c[0]-a[0]),a[1]+p*(b[1]-a[1])+q*(c[1]-a[1]),p,q];},e=.9/Math.max(6,Math.min(Math.abs(bu),Math.abs(cv)))+.02;
      this.face(A,U,V,[Math.min(0,cu)-1,-1,Math.max(bu,cu)+1,cv+1],(u,v)=>{const q=st(u,v);return tex(lim(q[0],0,1),lim(q[1],0,1));},N,{dupla,dentro:(u,v)=>{const q=st(u,v);return q[2]>=-e&&q[3]>=-e&&q[2]+q[3]<=1+e;},nf:(u,v)=>{const q=st(u,v);return nv(lim(q[0],0,1),lim(q[1],0,1));}});};
    for(let i=0;i<nS;i++)for(let j=0;j<nT;j++){const a=[i/nS,j/nT],b=[(i+1)/nS,j/nT],c=[(i+1)/nS,(j+1)/nT],d=[i/nS,(j+1)/nT];tri(G[i][j],G[i+1][j],G[i+1][j+1],a,b,c);tri(G[i][j],G[i+1][j+1],G[i][j+1],a,c,d);}}
  raster(Sx,Sy,Dv,w,h,ox,oy,fn,corta){const D=new Float32Array(w*h).fill(-1e9);this.F.forEach((f,id)=>{let N=f.n;if(corta){const q=dot(N,Dv);if(q<=.001){if(!f.dupla)return;}}const a=dot(f.U,Sx),b=dot(f.V,Sx),c=dot(f.U,Sy),d=dot(f.V,Sy),det=a*d-b*c;if(Math.abs(det)<.015)return;const x0=dot(f.O,Sx)+ox,y0=dot(f.O,Sy)+oy,[u0,v0,u1,v1]=f.bb;let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;for(const [u,v] of [[u0,v0],[u1,v0],[u0,v1],[u1,v1]]){const X=x0+u*a+v*b,Y=y0+u*c+v*d;X0=Math.min(X0,X);X1=Math.max(X1,X);Y0=Math.min(Y0,Y);Y1=Math.max(Y1,Y);}
      const dO=dot(f.O,Dv),dU=dot(f.U,Dv),dV=dot(f.V,Dv);for(let y=Math.max(0,Math.floor(Y0));y<=Math.min(h-1,Math.ceil(Y1));y++)for(let x=Math.max(0,Math.floor(X0));x<=Math.min(w-1,Math.ceil(X1));x++){const dx=x+.5-x0,dy=y+.5-y0,u=(d*dx-b*dy)/det,v=(-c*dx+a*dy)/det,mg=.01+(this.z<1&&corta?.5/this.z-.5:0);if(u<u0-mg||u>u1+mg||v<v0-mg||v>v1+mg||f.dentro&&!f.dentro(u,v))continue;const z=dO+u*dU+v*dV,i=y*w+x;if(z<=D[i])continue;if(fn(i,f,u,v,x,y)===0)continue;D[i]=z;}});return D;}
  render(){const {w,h,k}=this,t=new Tela(w,h),n=w*h,N=new Float32Array(n*3),P=new Float32Array(n*3);
    /* mapa de sombra: a cena vista pela luz */
    const A=nor(cruz([0,0,1],LUZ)),B=cruz(LUZ,A),sw=1500,sh=1500,SD=this.raster(A,B,LUZ,sw,sh,750,750,(i,f,u,v)=>f.tex(u,v)?1:0,0);
    const Zz=this.z,D=this.raster([Zz,0,0],[0,k*Zz,-Zz],[0,1,k],w,h,this.ox,this.oy,(i,f,u,v)=>{const q=f.tex(u,v);if(!q)return 0;t.m[i]=q[0];t.s[i]=lim(Math.round(q[1]),0,6);let m=f.nf?f.nf(u,v):f.n;if(f.dupla&&dot(m,[0,1,k])<0)m=esc(m,-1);for(let j=0;j<3;j++){N[i*3+j]=m[j];P[i*3+j]=f.O[j]+f.U[j]*u+f.V[j]*v;}},1);
    const LU=new Set([M.janela_luz,M.azul_gelo,M.ambar,M.brasa,...(this.acesos||[])]),S2=new Uint8Array(n);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!t.m[i])continue;if(LU.has(t.m[i])){S2[i]=t.s[i];continue;}const m=[N[i*3],N[i*3+1],N[i*3+2]],p=[P[i*3],P[i*3+1],P[i*3+2]],l=dot(m,LUZ)+(pont(x,y)-.5)*.07;let e=l>.86?-1:l>.56?0:l>.24?1:l>-.12?2:3;
      if(l>-.05){const a=dot(p,A)+750|0,b=dot(p,B)+750|0,dd=dot(p,LUZ);let c=0;for(const [q,r] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]])if(SD[(b+r)*sw+a+q]>dd+5)c++;if(c>=3)e=Math.max(e+1,2);}S2[i]=lim(t.s[i]+e,0,6);}
    /* contorno: silhueta escura, degrau de profundidade e quina acesa */
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!t.m[i])continue;let s=S2[i];const viz=(X,Y)=>X<0||Y<0||X>=w||Y>=h?-1:Y*w+X,vz=q=>q<0||!t.m[q];const r=viz(x+1,y),l=viz(x-1,y),c=viz(x,y-1),b=viz(x,y+1);
      if(vz(r)||vz(b))s=LU.has(t.m[i])?s:6;else if(vz(l)||vz(c))s=LU.has(t.m[i])?s:Math.max(s,5);else{let at=0;for(const q of [r,l,c,b])if(D[q]-D[i]>7)at=1;if(at&&!LU.has(t.m[i]))s=this.macio&&this.macio.has(t.m[i])?Math.min(4,s+1):Math.min(6,Math.max(s+2,4));else{const dn=q=>N[i*3]*N[q*3]+N[i*3+1]*N[q*3+1]+N[i*3+2]*N[q*3+2];if((dn(r)<.72||dn(b)<.72)&&D[r]-D[i]<4&&D[b]-D[i]<4&&!LU.has(t.m[i]))s=Math.max(0,s-1);}}
      t.s[i]=s;}
    /* folhagem: a borda de cada cacho se desfaz em folhas */
    if(this.macio){const m0=t.m.slice(),s0=t.s.slice();for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){const cx=x>>1,cy=y>>1,dx=Math.round((hash(cx,cy,91)-.5)*6.5),dy=Math.round((hash(cx,cy,92)-.5)*6.5),i=y*w+x,j=(y+dy)*w+x+dx;if(!this.macio.has(m0[j])||m0[i]&&!this.macio.has(m0[i]))continue;t.m[i]=m0[j];t.s[i]=s0[j]===6?(m0[i]?4:5):s0[j];}}
    for(const [p,r,q,c] of this.L){const X=this.ox+p[0]*this.z|0,Y=this.oy+(p[1]*k-p[2])*this.z|0;t.luzes.push({x:X,y:Y,r:r*this.z,k:q,c});}t.b=this.oy;return t;}
}
module.exports={Vol,nor,LUZ};
