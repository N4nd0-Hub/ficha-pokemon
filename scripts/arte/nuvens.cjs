/* nuvens que escondem regiões ainda não reveladas: 960×600, mesma posição do mapa */
const Q=require("./base.cjs"),{hash,ruido,pont}=Q,fs=require("fs"),W=960,H=600;
const AREA={frostrine:{c:["#aab6dc","#8f9cc8","#6c78a8","#525d8c","#3f4872","#2a3054"],f:(x,y)=>y>42&&y<188&&x>264-(y-60)*.02&&x<396&&!(y<88&&x<286)&&!(y>176&&x<294)},
 aelora:{c:["#aab6dc","#8f9cc8","#6c78a8","#525d8c","#3f4872","#2a3054"],f:(x,y)=>y>4&&y<196&&x>376&&x<480&&!(y>110&&x<388)},
 typhon:{c:["#aab6dc","#8f9cc8","#6c78a8","#525d8c","#3f4872","#2a3054"],f:(x,y)=>(Math.abs(x-238)<34+Math.max(0,y-60)*.50&&y>56&&y<284&&x>100)||(x>312&&x<436&&y>186&&y<286)},
 lethe:{c:["#aab6dc","#8f9cc8","#6c78a8","#525d8c","#3f4872","#2a3054"],f:(x,y)=>x>0&&x<112&&y>142&&y<284},
 neoastra:{c:["#aab6dc","#8f9cc8","#6c78a8","#525d8c","#3f4872","#2a3054"],f:(x,y)=>((x-402)/70)**2+((y-80)/78)**2<1.02}};
for(const n in AREA){const {c,f}=AREA[n],C=c.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),out=Buffer.alloc(W*H*4),B=[];for(let y=0;y<300;y+=5)for(let x=-4;x<484;x+=6){const X=x+(hash(x,y,1)-.5)*6,Y=y+(hash(x,y,2)-.5)*5;const nx=(ruido(x*2+40,y*2+40,46,7)-.5)*16,ny=(ruido(x*2+40,y*2+40,46,9)-.5)*14;if(f(X+nx,Y+ny)||f(X,Y)&&n!=='typhon')B.push([X*2,Y*2,(13+hash(x,y,3)*13)*(hash(x,y,4)>.8?1.6:1)]);}B.sort((a,b)=>a[1]-b[1]);
  B.forEach(([bx,by,r],k)=>{for(let j=-r|0;j<=r;j++)for(let i=-r*1.2|0;i<=r*1.2;i++){const X=bx+i|0,Y=by+j|0;if(X<0||Y<0||X>=W||Y>=H)continue;const d=Math.hypot(i/1.2,j)/r+(ruido(X,Y,4,k)-.5)*.24;if(d>1)continue;const l=(-i*.5-j*.95)/r+(ruido(X,Y,5,k+3)-.5)*.5+(pont(X,Y)-.5)*.16-.05,s=l>.66?0:l>.30?1:l>-.10?2:l>-.5?3:4,o=(Y*W+X)*4;out.set([...C[s],255],o);}});
  /* borda de baixo mais escura */for(let y=H-2;y>0;y--)for(let x=0;x<W;x++){const o=(y*W+x)*4;if(out[o+3]&&!out[o+W*4+3])for(let q=0;q<2&&y-q>0;q++)if(out[o-q*W*4+3])out.set([...C[5],255],o-q*W*4);}
  fs.writeFileSync(`/tmp/fog-${n}.raw`,out);}
