/* ============================================================
   V8 — Terastalização: crista na cabeça e cena de transformação
   • Crista: 18 joias em pixel art (assets/gimmicks/tera-crests.png,
     6×3 de 42 px). O topo da cabeça é achado lendo a própria imagem;
     na ficha dá para arrastar a crista e a posição vai para a Arena.
   • Pele de cristal: facetas e um brilho que passa, recortados no
     formato do Pokémon.
   • Cena (canvas em pixels, na ficha e na Arena): luz sobe do chão →
     prismas fecham o Pokémon → racham → estouram → a crista desce em
     pedaços e encaixa.
   Com "reduzir movimento"/Modo Leve não há cena, só o resultado.
   API: hhTera.html · attach · play · shatter
   ============================================================ */
(function(){
  "use strict";
  const ORDER=["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
  /* contorno, escuro, médio, claro, brilho — as mesmas cores das cristas */
  const PAL={Normal:["#4a4a5c","#8a8ca6","#b9bcd2","#e2e4f2","#ffffff"],Fire:["#5e1208","#c4301a","#f2662a","#ffa53d","#ffe9a0"],Water:["#0d2c6b","#2160c4","#3d92ee","#86c9ff","#e6f8ff"],
    Electric:["#6b4a00","#d09a08","#f7c81e","#ffe768","#fffbd6"],Grass:["#123f1c","#2b8a38","#51bb4c","#97e06c","#ecffc4"],Ice:["#1f5674","#4aa3c8","#86d6ee","#c4f2fc","#ffffff"],
    Fighting:["#4d0f12","#a82a26","#d9493a","#f58a62","#ffe0c4"],Poison:["#34114a","#7a2f9a","#a954c8","#d794ee","#fbe4ff"],Ground:["#4a2a0c","#9c6426","#cc9040","#ecc276","#fff2cc"],
    Flying:["#2d3072","#6470c8","#93a4ee","#c6d4ff","#ffffff"],Psychic:["#641236","#cc3570","#f5689a","#ffa8c6","#ffeaf4"],Bug:["#33420a","#76901a","#a5c02c","#d3e464","#fbffd0"],
    Rock:["#3b2c14","#806634","#ab8f50","#d6bd80","#f8edc8"],Ghost:["#1f1444","#533a92","#7a5cc4","#ab90ee","#eee4ff"],Dragon:["#1a1160","#4030c0","#6a56ee","#9c94ff","#e8eaff"],
    Dark:["#14101c","#3a3048","#5d4e6e","#8c7c9e","#dcd0ea"],Steel:["#2a3442","#6a7a8e","#98a8ba","#c8d4e0","#ffffff"],Fairy:["#6a1a4c","#d85a9c","#f58cc0","#ffbcdc","#fff0f8"]};
  const norm=t=>ORDER.find(x=>x.toLowerCase()===String(t||"").toLowerCase())||"Normal";
  const pal=t=>PAL[norm(t)];
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const calm=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const R=(a,b)=>a+Math.random()*(b-a);
  const sheet=new Image();sheet.src="assets/gimmicks/tera-crests.png?v=1";
  const cell=t=>{const i=ORDER.indexOf(norm(t));return [i%6,Math.floor(i/6)];};

  /* ---------- Onde fica a cabeça ----------
     Lê o contorno da imagem: a primeira linha com desenho é o topo; o centro
     vem do que existe na faixa de cima. Imagem de fora sem permissão de
     leitura usa o meio do topo. */
  const heads=new Map(),waiting=new Map();
  const GUESS={r:1,x:.5,y:.08,w:.36,ok:false};
  function measure(img){
    const W=96,H=Math.max(8,Math.round(96*img.naturalHeight/img.naturalWidth)),c=document.createElement("canvas");c.width=W;c.height=H;
    const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(img,0,0,W,H);const d=g.getImageData(0,0,W,H).data;
    const on=(x,y)=>d[(y*W+x)*4+3]>90;let top=-1,bot=0,l=W,r=0;
    for(let y=0;y<H;y++){let n=0;for(let x=0;x<W;x++)if(on(x,y)){n++;if(x<l)l=x;if(x>r)r=x;}if(n>1){if(top<0)top=y;bot=y;}}
    if(top<0)return {...GUESS,r:W/H};
    // foto sem transparência: não há contorno para seguir
    if(top===0&&l===0&&r===W-1&&on(0,0)&&on(W-1,0))return {...GUESS,r:W/H,y:.1,w:.3,ok:true};
    const band=Math.max(2,Math.round((bot-top)*.17));let sx=0,n=0;
    for(let y=top;y<=top+band;y++)for(let x=0;x<W;x++)if(on(x,y)){sx+=x;n++;}
    const cx=Math.round(sx/n);let hy=top;// assenta no desenho logo abaixo do centro, sem afundar demais
    for(let y=top;y<=top+band;y++){let hit=false;for(let x=cx-3;x<=cx+3;x++)if(x>=0&&x<W&&on(x,y))hit=true;if(hit){hy=y;break;}hy=y;}
    return {r:W/H,x:(cx+.5)/W,y:hy/H,w:Math.min(.44,Math.max(.24,(r-l+1)/W*.42)),ok:true};
  }
  function head(src,cb){
    if(heads.has(src))return heads.get(src);
    if(cb){const l=waiting.get(src);if(l){l.push(cb);return GUESS;}waiting.set(src,[cb]);}
    const im=new Image();if(!/^data:|^blob:/.test(src))im.crossOrigin="anonymous";
    const done=v=>{heads.set(src,v);const l=waiting.get(src)||[];waiting.delete(src);l.forEach(f=>{try{f(v);}catch(e){}});};
    im.onload=()=>{let v;try{v=measure(im);}catch(e){v={...GUESS,r:im.naturalWidth/im.naturalHeight};}done(v);};
    im.onerror=()=>{// sem CORS: ao menos a proporção
      const b=new Image();b.onload=()=>done({...GUESS,r:b.naturalWidth/b.naturalHeight});b.onerror=()=>done(GUESS);b.src=src;};
    im.src=src;return GUESS;
  }
  const adj=a=>({x:Math.max(-.8,Math.min(.8,Number(a?.x)||0)),y:Math.max(-.8,Math.min(1,Number(a?.y)||0))});

  function inner(type,src,{flip=false,crest=null}={},h=heads.get(src)||GUESS){
    const [gx,gy]=cell(type),a=adj(crest),u=esc(src).replace(/[()]/g,c=>encodeURIComponent(c)),x=h.x+a.x,y=h.y+a.y;
    return `<span class="tera8-fit" style="--r:${h.r.toFixed(4)}">${h.ok?`<i class="tera8-skin${flip?" flip":""}" style="-webkit-mask-image:url(&quot;${u}&quot;);mask-image:url(&quot;${u}&quot;)"></i>`:""}<span class="tera8-crest" style="left:${((flip?1-x:x)*100).toFixed(2)}%;top:${(y*100).toFixed(2)}%;--cw:${(h.w*100).toFixed(1)}cqw"><i style="--gx:${gx};--gy:${gy}"></i></span></span>`;
  }
  const vars=t=>{const p=pal(t);return `--t0:${p[0]};--t1:${p[1]};--t2:${p[2]};--t3:${p[3]};--t4:${p[4]}`;};
  /* Arena: devolve o HTML; quando a imagem é lida, chama onReady para redesenhar */
  function html(type,src,o={}){
    if(!type||!src)return "";
    head(src,()=>o.onReady?.());
    return `<span class="tera8-layer foot" data-tera="${esc(norm(type))}" style="${vars(type)}" aria-hidden="true">${inner(type,src,o)}</span>`;
  }

  /* Ficha: cola uma camada por cima de um <img> e a mantém no lugar */
  const held=new WeakMap();
  function attach(img,type,{crest=null,onMove=null}={}){
    if(!img)return;let s=held.get(img);
    if(!type||img.hidden||!img.getAttribute("src")){if(s)s.el.hidden=true;return;}
    if(!s){
      s={el:document.createElement("span")};s.el.className="tera8-layer";held.set(img,s);img.after(s.el);
      s.place=()=>{if(s.el.hidden)return;Object.assign(s.el.style,{left:img.offsetLeft+"px",top:img.offsetTop+"px",width:img.offsetWidth+"px",height:img.offsetHeight+"px"});fitTop(s.el,img);};
      new ResizeObserver(s.place).observe(img);img.addEventListener("load",()=>s.place());drag(s);
    }
    s.onMove=onMove;s.crest=adj(crest);s.type=type;s.el.hidden=false;s.el.classList.toggle("can-move",!!onMove);
    // img.src já é a imagem nova; currentSrc ainda aponta para a anterior até ela carregar
    const src=img.src;s.el.dataset.tera=norm(type);s.el.style.cssText=vars(type);
    const draw=()=>{if(img.src!==src)return;s.h=heads.get(src)||GUESS;const sig=[type,src,JSON.stringify(s.crest),s.h.x,s.h.y,s.h.ok].join("|");
      if(sig!==s.sig){s.sig=sig;s.el.innerHTML=inner(type,src,{crest:s.crest},s.h);const c=s.el.querySelector(".tera8-crest");if(onMove){c.tabIndex=0;c.setAttribute("role","button");c.setAttribute("aria-label",`Crista Tera ${norm(type)}. Arraste ou use as setas para ajustar.`);c.title="Arraste para ajustar a crista. Dois cliques voltam ao lugar automático.";}}
      s.place();};
    head(src,draw);draw();
  }
  /* a crista não pode ser cortada pelo topo do palco */
  function fitTop(layer,img){
    const c=layer.querySelector(".tera8-crest");if(!c)return;c.style.marginTop="";
    let box=img.parentElement;while(box&&getComputedStyle(box).overflow==="visible")box=box.parentElement;if(!box)return;
    const d=box.getBoundingClientRect().top+6-c.getBoundingClientRect().top;if(d>0&&d<400)c.style.marginTop=d+"px";
  }
  function drag(s){
    let st=null;const fit=()=>s.el.querySelector(".tera8-fit").getBoundingClientRect();
    const save=()=>{s.onMove?.({x:+s.crest.x.toFixed(3),y:+s.crest.y.toFixed(3)});};
    const show=()=>{const c=s.el.querySelector(".tera8-crest");c.style.left=(s.h.x+s.crest.x)*100+"%";c.style.top=(s.h.y+s.crest.y)*100+"%";s.sig="";};
    s.el.addEventListener("pointerdown",e=>{const c=e.target.closest(".tera8-crest");if(!c||!s.onMove)return;e.preventDefault();e.stopPropagation();c.setPointerCapture(e.pointerId);st={x:e.clientX,y:e.clientY,a:{...s.crest},f:fit(),m:false};c.classList.add("drag");});
    s.el.addEventListener("pointermove",e=>{if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;if(!st.m&&Math.hypot(dx,dy)<4)return;st.m=true;s.crest=adj({x:st.a.x+dx/st.f.width,y:st.a.y+dy/st.f.height});show();});
    const end=()=>{if(!st)return;const m=st.m;st=null;s.el.querySelector(".tera8-crest")?.classList.remove("drag");if(m)save();};
    s.el.addEventListener("pointerup",end);s.el.addEventListener("pointercancel",end);
    s.el.addEventListener("click",e=>{if(e.target.closest(".tera8-crest"))e.stopPropagation();});
    s.el.addEventListener("dblclick",e=>{if(!s.onMove||!e.target.closest(".tera8-crest"))return;e.stopPropagation();s.crest={x:0,y:0};show();s.place();save();});
    s.el.addEventListener("keydown",e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k||!s.onMove)return;e.preventDefault();e.stopPropagation();s.crest=adj({x:s.crest.x+k[0]*.01,y:s.crest.y+k[1]*.01});show();save();});
  }

  /* ---------- Desenho em pixels ---------- */
  function poly(c,pts,color,a=1){
    c.globalAlpha=a;c.fillStyle=color;let t=1e9,b=-1e9;for(const p of pts){t=Math.min(t,p[1]);b=Math.max(b,p[1]);}
    t=Math.max(0,Math.floor(t));b=Math.min(c.canvas.height-1,Math.ceil(b));
    for(let y=t;y<=b;y++){const xs=[],yy=y+.5;
      for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];if((p[1]<=yy&&q[1]>yy)||(q[1]<=yy&&p[1]>yy))xs.push(p[0]+(yy-p[1])/(q[1]-p[1])*(q[0]-p[0]));}
      xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2){const x=Math.round(xs[i]),w=Math.round(xs[i+1])-x;if(w>0)c.fillRect(x,y,w,1);}}
  }
  function dot(c,x,y,col,a=1,s=1){c.globalAlpha=a;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),s,s);}
  function glint(c,x,y,r,col="#fff",a=1){x=Math.round(x);y=Math.round(y);r=Math.round(r);c.globalAlpha=a;c.fillStyle=col;c.fillRect(x-r,y,r*2+1,1);c.fillRect(x,y-r,1,r*2+1);if(r>2)c.fillRect(x-1,y-1,3,3);}
  function ring(c,x,y,rx,ry,col,a,w=1){c.globalAlpha=Math.max(0,a);c.fillStyle=col;const n=Math.max(16,Math.round((rx+ry)*2.6));for(let i=0;i<n;i++){const t=i/n*6.2832;c.fillRect(Math.round(x+Math.cos(t)*rx),Math.round(y+Math.sin(t)*ry),w,w);}}
  /* prisma lapidado: três facetas, contorno e fio de luz */
  function prism(c,p,k,P,crack){
    if(k<=0)return;const len=p.len*k,w=p.w*Math.min(1,k*1.4),ux=Math.cos(p.a),uy=Math.sin(p.a),nx=-uy,ny=ux;
    const q=(l,o)=>[p.x+ux*l+nx*o,p.y+uy*l+ny*o],s=len-w*1.15;
    const L=q(0,-w*.42),L2=q(s,-w*.5),T=q(len,-w*.05),Rr=q(s,w*.5),R0=q(0,w*.42),m1=q(0,-w*.12),m2=q(s*.96,-w*.14),m3=q(s*.96,w*.2),m4=q(0,w*.16);
    const O=[q(-1,-w*.42-1.2),q(s,-w*.5-1.2),q(len+1.6,-w*.05),q(s,w*.5+1.2),q(-1,w*.42+1.2)];
    poly(c,O,P[0]);poly(c,[L,L2,T,m2,m1],P[3]);poly(c,[m1,m2,T,m3,m4],P[2]);poly(c,[m4,m3,T,Rr,R0],P[1]);
    poly(c,[L2,T,m2],P[4]);
    if(crack>0){c.globalAlpha=1;c.fillStyle="#fff";const n=Math.round(len);for(let i=0;i<n*crack;i++){const o=Math.sin(i*.2+p.s*9)*w*.2+(Math.floor(i/3+p.s)%2)*1.6,z=q(i,o);c.fillRect(Math.round(z[0]),Math.round(z[1]),crack>.7?2:1,1);}}
  }
  const clamp=v=>Math.max(0,Math.min(1,v)),seg=(t,a,b)=>clamp((t-a)/(b-a)),out=t=>1-Math.pow(1-t,3),back=t=>{const s=1.9;return 1+(s+1)*Math.pow(t-1,3)+s*Math.pow(t-1,2);};

  const T={grow:650,full:1400,burst:1800,fall:2050,lock:2720,end:3500};
  let playing=new WeakMap();
  /* box = quadro da imagem; layer = camada da crista (some até a hora certa) */
  function play(stage,{img,layer,type,shake=true}={}){
    if(!stage||!img||calm())return 0;
    playing.get(stage)?.();
    const P=pal(type),sr=stage.getBoundingClientRect(),fit=(layer?.querySelector(".tera8-fit")||img).getBoundingClientRect(),cr=layer?.querySelector(".tera8-crest")?.getBoundingClientRect();
    if(!fit.width||!sr.width)return 0;
    // a cena e a crista usam o mesmo tamanho de pixel
    const cw=cr?.width||fit.width*.36,ps=Math.max(2,Math.min(4,Math.round(cw/42)||2));
    const cv=document.createElement("canvas");cv.className="tera8-cv";cv.setAttribute("aria-hidden","true");cv.width=Math.ceil(sr.width/ps);cv.height=Math.ceil(sr.height/ps);
    const c=window.hhTela?window.hhTela(cv.getContext("2d")):cv.getContext("2d");c.imageSmoothingEnabled=false;stage.appendChild(cv);
    const W=cv.width,H=cv.height,b={x:(fit.left-sr.left)/ps,y:(fit.top-sr.top)/ps,w:fit.width/ps,h:fit.height/ps},cx=b.x+b.w/2,foot=b.y+b.h*.96,mid=b.y+b.h*.52;
    const k={x:cr?(cr.left-sr.left)/ps:cx-21,y:cr?(cr.top-sr.top)/ps:b.y-20,s:cw/ps};
    const [gx,gy]=cell(type),RX=b.w*.52;
    // prismas: os altos atrás, os baixos na frente
    const pr=[];const N=7;
    for(let row=0;row<3;row++){const n=N-row;for(let i=0;i<n;i++){const u=n===1?0:i/(n-1)*2-1,j=R(-.05,.05);
      pr.push({x:cx+u*RX*(.62+row*.16),y:foot+row*b.h*.035,a:-Math.PI/2+u*(.42+row*.2)+j,len:b.h*([1.12,.74,.4][row])*(1-Math.abs(u)*.3)*R(.93,1.07),w:b.w*([.3,.25,.19][row]),d:row*90+Math.abs(u)*130+R(0,60),s:R(0,6)});}}
    const motes=Array.from({length:46},()=>({x:cx+R(-1,1)*b.w*.95,y:foot+R(-3,8),v:R(.5,1.25)*b.h,d:R(0,900),z:Math.random()<.25?2:1,c:P[2+Math.floor(R(0,3))]}));
    let bits=[];const t0=performance.now();let raf=0,last=0,burst=false,locked=false,dead=false;
    layer?.classList.add("wait","nocrest");
    const at=(ms,f)=>setTimeout(()=>{if(!dead)f();},ms);
    const timers=[at(T.burst,()=>{layer?.classList.remove("wait");layer?.classList.add("fresh");sfx("page");if(shake)stage.animate?.([{translate:"0 0"},{translate:"-6px 4px"},{translate:"5px -4px"},{translate:"-3px 2px"},{translate:"0 0"}],{duration:380});}),
      at(T.lock,()=>{layer?.classList.remove("nocrest");layer?.classList.add("land");sfx("select");}),at(T.end+60,()=>stop())];
    function stop(){if(dead)return;dead=true;cancelAnimationFrame(raf);timers.forEach(clearTimeout);cv.remove();layer?.classList.remove("wait","nocrest","fresh","land");playing.delete(stage);}
    playing.set(stage,stop);sfx("type");
    function boom(){
      for(const p of pr)for(let i=0;i<5;i++){const l=p.len*R(.1,.95),x=p.x+Math.cos(p.a)*l,y=p.y+Math.sin(p.a)*l,a=Math.atan2(y-mid,x-cx)+R(-.3,.3),v=R(1.4,4.6)*(b.w/70+.5);
        bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-R(.6,2),g:.13,r:R(0,6),vr:R(-.3,.3),z:R(2.5,Math.max(4,p.w*.38)),n:R(26,52),age:0,c:Math.floor(R(1,4)),k:3+(Math.random()<.4?1:0)});}
      for(let i=0;i<40;i++){const a=R(0,6.28),v=R(.6,5);bits.push({x:cx,y:mid,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.02,z:0,n:R(18,46),age:0,c:4,f:.95});}
    }
    function frame(now){
      if(dead)return;if(!cv.isConnected){stop();return;}raf=requestAnimationFrame(frame);
      if(now-last<24)return;last=now;const t=now-t0;c.clearRect(0,0,W,H);
      // escurece o cenário e deixa o chão aceso
      const dim=Math.min(seg(t,0,350),1-seg(t,T.lock,T.end))*.55;if(dim>0){c.globalAlpha=dim;c.fillStyle="#070a1c";c.fillRect(0,0,W,H);}
      const pre=seg(t,0,T.burst);
      if(t<T.burst){
        for(let i=0;i<3;i++){const r=((t/900+i/3)%1);ring(c,cx,foot,RX*(1.75-r*1.1),RX*.34*(1.75-r*1.1),P[3],Math.min(1,t/300)*r);}
        c.globalAlpha=.25*Math.min(1,t/400);c.fillStyle=P[2];for(let y=-1;y<=1;y+=.08){const hw=RX*1.15*Math.sqrt(1-y*y);c.fillRect(Math.round(cx-hw),Math.round(foot+y*RX*.3),Math.round(hw*2),1);}
        // coluna de luz
        const lw=RX*(1.1-.5*pre);poly(c,[[cx-lw*.5,0],[cx+lw*.5,0],[cx+lw,foot],[cx-lw,foot]],P[3],.16*Math.min(1,t/500));
        for(const m of motes){const u=(t-m.d)/800;if(u<0||u>1)continue;dot(c,m.x+(cx-m.x)*u*u*.7,m.y-m.v*out(u),m.c,1-u*.7,m.z);}
        const cr2=seg(t,T.full,T.burst);
        if(t>T.grow-150){const jx=cr2>.35?Math.round(R(-1,1)):0;c.save();c.translate(jx,0);
          const cover=seg(t,T.grow+250,T.full-150);if(cover>0){const hh=b.h*.92*cover;poly(c,[[cx-RX*.75,foot],[cx-RX*.9,foot-hh*.5],[cx-RX*.4,foot-hh],[cx+RX*.4,foot-hh],[cx+RX*.9,foot-hh*.5],[cx+RX*.75,foot]],P[1]);}
          for(const p of pr)prism(c,p,back(seg(t,T.grow-150+p.d,T.grow+430+p.d)),P,cr2);c.restore();
          for(let i=0;i<4;i++){const p=pr[(Math.floor(t/170)+i*5)%pr.length],q=(t/170)%1,l=p.len*(.45+.12*i);if(t>T.full-250)glint(c,p.x+Math.cos(p.a)*l,p.y+Math.sin(p.a)*l,Math.sin(q*3.14)*4);}
          if(cr2>.55){c.globalAlpha=(cr2-.55)*1.6;c.fillStyle="#fff";poly(c,[[cx-RX*.5,foot],[cx-RX*.8,mid],[cx,b.y],[cx+RX*.8,mid],[cx+RX*.5,foot]],"#fff",(cr2-.55)*1.5);}}
      }else{
        if(!burst){burst=true;boom();}
        const e=t-T.burst,f=seg(e,0,260);
        if(f<1){c.globalAlpha=(1-f)*.9;c.fillStyle="#fff";c.fillRect(0,0,W,H);}
        for(const [d,w,col] of[[0,2,"#fff"],[90,2,P[3]],[200,1,P[4]]]){const u=seg(e,d,d+620);if(u>0&&u<1)ring(c,cx,mid,b.w*1.5*out(u),b.w*1.05*out(u),col,1-u,w);}
        // raios atrás dos estilhaços
        const ra=1-seg(e,80,700);if(ra>0)for(let i=0;i<14;i++){const a=i/14*6.283+.2,l=b.w*(1.1+.6*(i%2)),z=.05;poly(c,[[cx,mid],[cx+Math.cos(a-z)*l,mid+Math.sin(a-z)*l],[cx+Math.cos(a+z)*l,mid+Math.sin(a+z)*l]],P[4],ra*.35);}
        // a crista desce em quatro pedaços e encaixa
        const d=seg(t,T.fall,T.lock),kx=k.x+k.s/2,ky=k.y+k.s/2;
        if(t>T.fall-200&&t<T.end-200){const la=Math.min(seg(t,T.fall-200,T.fall+100),1-seg(t,T.lock,T.end-200));poly(c,[[kx-k.s*.3,0],[kx+k.s*.3,0],[kx+k.s*.62,k.y+k.s],[kx-k.s*.62,k.y+k.s]],P[4],la*.3);}
        if(d>0&&d<1&&sheet.complete&&sheet.naturalWidth){const u=out(d),far=(1-u)*k.s,hs=k.s/2;
          for(let i=0;i<4;i++){const qx=i%2,qy=i>>1,dx=(qx?1:-1)*far*.9,dy=(qy?.35:-1)*far*1.1-(1-u)*k.s*.5;c.globalAlpha=Math.min(1,d*3);
            c.drawImage(sheet,(gx*42)+qx*21,(gy*42)+qy*21,21,21,Math.round(k.x+qx*hs+dx),Math.round(k.y+qy*hs+dy),Math.ceil(hs),Math.ceil(hs));
            dot(c,k.x+qx*hs+dx+R(0,hs),k.y+qy*hs+dy+R(0,hs),"#fff",1,1);}}
        if(t>=T.lock){if(!locked){locked=true;for(let i=0;i<26;i++){const a=i/26*6.283,v=R(1.2,3);bits.push({x:kx,y:ky,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.04,z:0,n:R(16,34),age:0,c:i%2?4:3,f:.94});}}
          const u=seg(t,T.lock,T.lock+420);if(u<1){ring(c,kx,ky,k.s*1.1*out(u),k.s*1.1*out(u),"#fff",1-u,2);glint(c,kx,ky,k.s*(.75*Math.sin(u*3.14)+.05),"#fff",1-u*.4);}}
      }
      bits=bits.filter(q=>{q.age++;q.vy+=q.g;if(q.f){q.vx*=q.f;q.vy*=q.f;}q.x+=q.vx;q.y+=q.vy;const a=1-q.age/q.n;if(a<=0)return false;
        if(!q.z)dot(c,q.x,q.y,P[q.c],a,q.age<8?2:1);
        else{q.r+=q.vr;const v=i=>[q.x+Math.cos(q.r+i*6.283/q.k)*q.z,q.y+Math.sin(q.r+i*6.283/q.k)*q.z*(.7+.3*Math.cos(q.r))],s=[];for(let i=0;i<q.k;i++)s.push(v(i));const al=Math.min(1,a*2.2);poly(c,s,P[q.c],al);poly(c,[s[0],s[1],[q.x,q.y]],P[Math.min(4,q.c+1)],al);if(Math.cos(q.r*2)>.96)glint(c,q.x,q.y,3,"#fff",al);}
        return true;});
      c.globalAlpha=1;
    }
    raf=requestAnimationFrame(frame);
    return T.end;
  }
  /* desligar: a crista trinca e cai em cacos */
  function shatter(stage,layer,type){
    const el=layer?.querySelector(".tera8-crest");if(!stage||!el||calm())return;
    const sr=stage.getBoundingClientRect(),r=el.getBoundingClientRect();if(!r.width)return;const P=pal(type);
    for(let i=0;i<18;i++){const s=document.createElement("i");s.className="tera8-chip";s.style.cssText=`left:${r.left-sr.left+R(.15,.85)*r.width}px;top:${r.top-sr.top+R(.2,.9)*r.height}px;background:${P[1+i%4]};--dx:${R(-70,70)}px;--dy:${R(50,170)}px;--rt:${R(-300,300)}deg;--z:${R(6,15)}px`;stage.appendChild(s);setTimeout(()=>s.remove(),900);}
  }
  window.hhTera={html,attach,play,shatter,pal,cell,crestIcon:t=>{const [x,y]=cell(t);return `<i class="tera8-icon" style="--gx:${x};--gy:${y}" aria-hidden="true"></i>`;},layerOf:img=>held.get(img)?.el||null};
})();
