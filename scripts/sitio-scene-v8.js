/* ============================================================
   V8 — A cena viva do menu do Chalé: o sítio da mesa, com as plantas, cercas,
   obras, moradores, hora e clima de agora. A câmera passeia de lugar em lugar.
   Usa o chão, a folha de sprites e as contas do próprio jogo.
   ============================================================ */
(function(){
  "use strict";
  const G=window.hhWorldGround,A=window.hhWorldAtlas,T=24,CS=240;if(!G||!A)return;
  /* onde fica cada lugar do menu (centro, em quadrados) */
  const SPOT={inicio:[52,29],campo:[56,48],horta:[79,27],apricorn:[31,23],forja:[26,37],casa:[52,27],quartos:[52,27],trabalho:[24,16],creche:[38,52],academia:[39,41],lab:[79,53],obras:[17,48],prestigio:[52,29],mural:[59,31]};
  let cv=null,g=null,raf=0,last=0,t=0,vw=0,vh=0,Z=2,pad={l:0,r:0,t:0,b:0},to=SPOT.inicio,sc=null,scAt=0,cam=null,im=null,L=[],lit=[],smoke=[],spark=[];
  const chunks=new Map(),lite=()=>document.documentElement.classList.contains("hh-lite")||!!matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const lc=document.createElement("canvas"),lg=lc.getContext("2d");
  function load(){
    sc=window.hhSitio.menuScene();scAt=performance.now();const m=sc.m;
    if(L.key!==m.key){chunks.clear();L=[];L.key=m.key;lit=[];smoke=[];
      for(const o of m.objs){const a=A[o.n];if(!a||o.crow)continue;const d=a[8]||{},flat=o.flat||d.flat,X=o.x*T,Y=(o.y+1)*T;L.push({a,x:X-a[4],y:Y-a[5]+(o.dy||0),z:flat?-1:Y});
        if(d.lamp)lit.push([X+d.lamp[0],Y+d.lamp[1],62,"255,196,110"]);for(const q of d.lit||[])lit.push([X+q[0],Y+q[1],34,"255,196,110"]);if(d.smoke)smoke.push([X+d.smoke[0],Y+d.smoke[1]]);}
      L.sort((p,q)=>p.z-q.z);}
  }
  /* medir a cada quadro custava caro: só quando a tela muda de tamanho */
  let rz=null;const RO=new ResizeObserver(()=>{rz=null;});addEventListener("resize",()=>{rz=null;});
  function size(){const r=rz=rz||cv.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1);if(!r.width)return false;Z=Math.max(2,Math.round(Math.min(r.width/640,r.height/(r.width<861?250:330))*d));const w=Math.ceil(r.width*d/Z),h=Math.ceil(r.height*d/Z);if(cv.width!==w||cv.height!==h){cv.width=lc.width=vw=w;cv.height=lc.height=vh=h;}k_=d/Z;return true;}
  let k_=.5;
  const goal=()=>{const W=112*T,H=96*T,cx=to[0]*T+12,cy=to[1]*T,x=cx-(vw-pad.l*k_-pad.r*k_)/2-pad.l*k_,y=cy-(vh-pad.t*k_-pad.b*k_)/2-pad.t*k_;return {x:Math.max(0,Math.min(W-vw,x)),y:Math.max(0,Math.min(H-vh,y))};};
  function chunk(cx,cy,m){const k=cx+","+cy;let c=chunks.get(k);if(c)return c;const x=cx*CS,y=cy*CS,w=Math.min(CS,m.w*T-x),h=Math.min(CS,m.h*T-y);if(w<=0||h<=0||x<0||y<0)return null;c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(G.paint(m,x,y,w,h).buffer),w,h),0,0);chunks.set(k,c);if(chunks.size>70)chunks.delete(chunks.keys().next().value);return c;}
  function draw(dt){
    const S=window.hhSitio,m=sc.m,C={x:Math.round(cam.x),y:Math.round(cam.y)};g.imageSmoothingEnabled=false;g.globalAlpha=1;g.fillStyle="#78ba4e";g.fillRect(0,0,vw,vh);
    let budget=lite()?99:2;for(let y=Math.floor(C.y/CS);y<=Math.floor((C.y+vh)/CS);y++)for(let x=Math.floor(C.x/CS);x<=Math.floor((C.x+vw)/CS);x++){if(!chunks.has(x+","+y)&&budget--<=0)continue;const c=chunk(x,y,m);if(c)g.drawImage(c,x*CS-C.x,y*CS-C.y);}
    const spr=(a,x,y)=>g.drawImage(im,a[0],a[1],a[2],a[3],Math.round(x-C.x),Math.round(y-C.y),a[2],a[3]),px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x-C.x),Math.round(y-C.y),w,h);};
    const flip=(q,x,y,rt,b=0)=>{const X=Math.round(x+12-q.width/2-C.x),Y=Math.round(y+T-1-q.height-b-C.y);if(rt){g.save();g.translate(X+q.width,Y);g.scale(-1,1);g.drawImage(q,0,0);g.restore();}else g.drawImage(q,X,Y);};
    const shadow=(x,y,r=9)=>{g.globalAlpha=.28;px(x-r,y-2,r*2,4,"#141428");px(x-r+2,y-3,r*2-4,6,"#141428");g.globalAlpha=1;},star=(x,y)=>{px(x,y-2,1,5,"#fff");px(x-2,y,5,1,"#fff");},l=lite();
    const x0=Math.floor(C.x/T),x1=Math.ceil((C.x+vw)/T),y0=Math.floor(C.y/T),y1=Math.ceil((C.y+vh)/T),P={x:-9,y:-9,px:-999,py:-999};
    if(!l)for(let y=Math.max(0,y0);y<Math.min(m.h,y1);y++)for(let x=Math.max(0,x0);x<Math.min(m.w,x1);x++)if(m.mat[y*m.w+x]===1){const h=(x*73+y*151)%97,q=(t*.6+h/97)%1;if(q<.32){g.globalAlpha=1-Math.abs(q-.16)*6;px(x*T+h%14,y*T+(h*7)%20,5+h%5,1,"#d8f4fb");g.globalAlpha=1;}}
    for(const [fx,fy,fw,fh] of m.falls){const X=fx*T,Y=fy*T;px(X,Y-2,fw*T,fh*T+2,"#4a95d6");for(let i=0;i<fw*T;i+=3){const h=(i*37)%29,o=((l?0:t*70)+h*9)%34;for(let y=-34+o;y<fh*T;y+=34){const a=Math.max(0,y),b=Math.min(fh*T,y+12+h%10);if(b>a)px(X+i,Y+a,i%2?1:2,b-a,h%3?"#bfe8fb":"#fff");}}}
    const E=[],q={spr,px,shadow,flip,star,bubble(){},person(){},tag(){},A,g,T,cam:C,t,L:l,parts:[],x0,x1,y0,y1,P,D:sc.D};
    for(const e of L){if(e.x>C.x+vw||e.x+e.a[2]<C.x||e.y>C.y+vh||e.y+e.a[3]<C.y)continue;if(e.z<0)spr(e.a,e.x,e.y);else E.push({z:e.z,fn(){spr(e.a,e.x,e.y);}});}
    S.draw.flat(q,m);S.draw.ents(E,q,m);
    // você, na frente de casa
    const id=me_();if(id)E.push({z:34*T,fn(){const c=window.hhTrainerSprites?.canvas(id,"down",window.hhTrainerSprites.still(t));if(!c)return;shadow(54*T+12,34*T-2);g.drawImage(c,0,0,c.width,c.height,Math.round(54*T-4-C.x),Math.round(33*T-26-C.y),32,48);}});
    E.sort((a,b)=>a.z-b.z);for(const e of E)e.fn();
    if(!l){if(smoke.length&&Math.random()<dt*4){const s=smoke[Math.random()*smoke.length|0];spark.push({x:s[0],y:s[1],l:0});}spark=spark.filter(p=>(p.l+=dt)<2.4);for(const p of spark){p.x+=6*dt;p.y-=12*dt;g.globalAlpha=.5*(1-p.l/2.4);px(p.x,p.y,3,3,"#e8ebf4");}g.globalAlpha=1;}
    // luz e clima
    const tk=S.dayTk(),wx=S.skyNow(),amb=tk==="night"?[92,104,176]:tk==="dusk"?[255,206,164]:wx==="rain"||wx==="fog"?[206,212,226]:null;
    if(amb){lg.globalCompositeOperation="source-over";lg.fillStyle=`rgb(${amb})`;lg.fillRect(0,0,vw,vh);lg.globalCompositeOperation="lighter";const k=tk==="night"?.95:.4;
      for(const [x,y,r,c] of [...lit,...sc.D.L.map(q=>[q[0],q[1],q[2],"255,180,100"])]){const X=x-C.x,Y=y-C.y;if(X<-r||Y<-r||X>vw+r||Y>vh+r)continue;const G2=lg.createRadialGradient(X,Y,2,X,Y,r);G2.addColorStop(0,`rgba(${c},${k})`);G2.addColorStop(1,`rgba(${c},0)`);lg.fillStyle=G2;lg.fillRect(X-r,Y-r,r*2,r*2);}
      g.globalCompositeOperation="multiply";g.drawImage(lc,0,0);g.globalCompositeOperation="source-over";}
    if(wx==="neve"){g.fillStyle="#fff";for(let i=0;i<vw*vh/600*(l?.4:1);i++){const s=1+i%3;g.globalAlpha=.55+.15*s;g.fillRect((((i*97.3-t*(8+s*6)+Math.sin(t*1.4+i)*4)%vw)+vw)%vw|0,(i*61.7+t*(24+s*15))%vh|0,(s>2?2:1)+i%2,(s>2?2:1)+i%2);}g.globalAlpha=1;}
    if(wx==="rain"){g.fillStyle="#cfe6ff";g.globalAlpha=.55;for(let i=0;i<vw*vh/1500;i++)g.fillRect(((i*83.1-t*90)%vw+vw)%vw|0,((i*47.9+t*420)%vh+vh)%vh|0,1,7);g.globalAlpha=1;}
    else if(wx==="wind"&&!l)for(let i=0;i<14;i++){g.fillStyle=["#8edc68","#ffe88c","#ffc0da"][i%3];g.fillRect(((i*131.7+t*96)%vw)|0,((i*71.3+Math.sin(t*2+i)*12+t*12)%vh)|0,3,2);}
  }
  const me_=()=>{const c=window.hhChalet?.api,a=c?.avatarOf?.(),S=window.hhTrainerSprites;const id=(a&&S?.all?.some(q=>q.id===a)?a:S?.byName?.(c?.myName?.())?.id)||"";return id&&window.hhRoupa?.dress(id)||id;};
  function loop(now){
    raf=0;if(!cv?.isConnected)return;if(document.hidden){last=0;raf=setTimeout(()=>{raf=0;go();},500);return;}
    if(now-last<(lite()?900:33)&&!dirty){go();return;}const dt=last?Math.min(.1,(now-last)/1000):0;last=now;dirty=false;t+=dt;
    if(im.complete&&im.naturalWidth&&size()){if(!sc||now-scAt>4000)load();const q=goal();if(!cam||lite())cam=q;else{const k=1-Math.exp(-dt*3.6);cam.x+=(q.x-cam.x)*k;cam.y+=(q.y-cam.y)*k;if(Math.abs(q.x-cam.x)+Math.abs(q.y-cam.y)<1)cam=q;}
      if(!window.hhSitio.on&&!lite())window.hhSitio.step(dt,sc.m);draw(dt);}
    go();
  }
  let dirty=false;const go=()=>{if(!raf&&cv?.isConnected)raf=requestAnimationFrame(loop);};
  window.hhSitioScene={
    mount(c){if(cv===c){rz=null;go();return;}if(cv)RO.unobserve(cv);cv=c;rz=null;RO.observe(c);g=c.getContext("2d");if(!im){im=new Image();im.onload=()=>{dirty=true;go();};im.src="assets/webp/world/atlas.webp?v="+window.hhWorld.version;}sc=null;last=0;try{window.hhSitio.sync();}catch(e){}go();},
    focus(k){to=SPOT[k]||SPOT.inicio;dirty=true;go();},pad(p){pad={...pad,...p};dirty=true;go();},refresh(){sc=null;dirty=true;go();},_:{SPOT,get cam(){return cam;},frame(d=.03){t+=d;draw(d);}}
  };
})();
