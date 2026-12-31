/* ============================================================
   V8 — Cena da Mega Evolução (canvas em pixels, na ficha e na Arena)
   1. o Pokémon vira luz e duas fitas sobem em hélice em volta dele;
   2. placas de energia chegam de fora e fecham um casulo que gira
      (fica girando enquanto a ficha busca a forma nova);
   3. uma linha de luz sobe pelo corpo: abaixo dela já é a forma nova;
   4. o casulo racha e estoura, as fitas se abrem como asas e o nome aparece.
   Com "reduzir movimento"/Modo Leve não há cena, só o resultado.
   API: hhMegaFx.play(stage,{img,from,type}) → {go({to,type,label}) → ms, cancel()}
        hhMegaFx.undo(stage,{img,from})
   ============================================================ */
(function(){
  "use strict";
  const calm=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const R=(a,b)=>a+Math.random()*(b-a),clamp=v=>Math.max(0,Math.min(1,v)),seg=(t,a,b)=>clamp((t-a)/(b-a)),out=t=>1-Math.pow(1-t,3),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  /* espectro da energia: contorno, escuro, médio, claro, brilho */
  const SPEC=[["#5a1048","#c2348f","#ff6fc8","#ffb8e6","#ffffff"],["#5a2a08","#c96f1c","#ffb14a","#ffdc9a","#ffffff"],["#4f4408","#bfa226","#ffe66a","#fff6bd","#ffffff"],["#0c4a3c","#1f9f82","#5fe8c0","#bdfbe6","#ffffff"],["#0f356a","#2b7ccc","#66c4ff","#c0eaff","#ffffff"],["#2c1366","#6a3ccc","#a67cff","#d9c6ff","#ffffff"]];
  const spec=v=>SPEC[((Math.floor(v)%6)+6)%6];
  const tint=t=>{try{return moveTypePalette(normalizeTypeName(t)||"Normal").main;}catch(e){return "#a67cff";}};
  function poly(c,p,col,a=1){
    c.globalAlpha=a;c.fillStyle=col;let t=1e9,b=-1e9;for(const q of p){t=Math.min(t,q[1]);b=Math.max(b,q[1]);}
    t=Math.max(0,Math.floor(t));b=Math.min(c.canvas.height-1,Math.ceil(b));
    for(let y=t;y<=b;y++){const xs=[],yy=y+.5;for(let i=0;i<p.length;i++){const m=p[i],n=p[(i+1)%p.length];if((m[1]<=yy&&n[1]>yy)||(n[1]<=yy&&m[1]>yy))xs.push(m[0]+(yy-m[1])/(n[1]-m[1])*(n[0]-m[0]));}
      xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2){const x=Math.round(xs[i]),w=Math.round(xs[i+1])-x;if(w>0)c.fillRect(x,y,w,1);}}
  }
  const dot=(c,x,y,col,a=1,s=1)=>{c.globalAlpha=a;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),s,s);};
  function glint(c,x,y,r,a=1){x=Math.round(x);y=Math.round(y);r=Math.round(r);if(r<1)return;c.globalAlpha=a;c.fillStyle="#fff";c.fillRect(x-r,y,r*2+1,1);c.fillRect(x,y-r,1,r*2+1);if(r>2)c.fillRect(x-1,y-1,3,3);}
  function ring(c,x,y,rx,ry,w,off,a){if(a<=0)return;c.globalAlpha=a;const n=Math.max(20,Math.round((rx+ry)*2.4));for(let i=0;i<n;i++){const u=i/n*6.2832;c.fillStyle=spec(i/n*12+off)[2];c.fillRect(Math.round(x+Math.cos(u)*rx),Math.round(y+Math.sin(u)*ry),w,w);}}

  /* retângulo do desenho dentro do <img> (object-fit: contain) */
  function drawn(r,im,img){
    if(!im?.naturalWidth)return r;const s=getComputedStyle(img),q=(s.objectPosition||"50% 50%").split(" ").map(v=>/%/.test(v)?parseFloat(v)/100:.5);
    if(s.objectFit==="fill")return r;const k=Math.min(r.width/im.naturalWidth,r.height/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
    return {left:r.left+(r.width-w)*(q[0]??.5),top:r.top+(r.height-h)*(q[1]??.5),width:w,height:h};
  }
  const flips=el=>{for(let e=el,n=0;e&&n<2;e=e.parentElement,n++){const m=getComputedStyle(e).transform;if(m&&m!=="none"){try{if(new DOMMatrix(m).a<0)return true;}catch(x){}}if(parseFloat(getComputedStyle(e).scale)<0)return true;}return false;};
  const playing=new WeakMap();

  function play(stage,{img,from,type}={}){
    if(!stage||!img||calm())return null;
    playing.get(stage)?.();
    const sr=stage.getBoundingClientRect(),ir=img.getBoundingClientRect();if(!sr.width||!ir.width)return null;
    const ps=sr.width>760?3:2,cv=document.createElement("canvas"),flip=flips(img);
    cv.className="mgfx-cv";cv.setAttribute("aria-hidden","true");cv.width=Math.ceil(sr.width/ps);cv.height=Math.ceil(sr.height/ps);
    const c=window.hhTela?window.hhTela(cv.getContext("2d")):cv.getContext("2d"),W=cv.width,H=cv.height;c.imageSmoothingEnabled=false;
    // a imagem antiga fica por cima da troca até virar luz
    const ghost=document.createElement("img");ghost.className="mgfx-ghost";ghost.alt="";ghost.src=from;const gs=getComputedStyle(img);
    Object.assign(ghost.style,{left:ir.left-sr.left+"px",top:ir.top-sr.top+"px",width:ir.width+"px",height:ir.height+"px",objectFit:gs.objectFit,objectPosition:gs.objectPosition,transform:flip?"scaleX(-1)":""});
    stage.append(ghost,cv);img.classList.add("mgfx-hide");
    const box=r=>({x:(r.left-sr.left)/ps,y:(r.top-sr.top)/ps,w:r.width/ps,h:r.height/ps});
    const A={im:new Image()},Z={im:new Image()};
    const load=(o,src)=>{o.im.onload=()=>{o.b=box(drawn(ir,o.im,img));const s=document.createElement("canvas");s.width=Math.max(1,Math.round(o.b.w));s.height=Math.max(1,Math.round(o.b.h));const g=s.getContext("2d");
      if(flip){g.translate(s.width,0);g.scale(-1,1);}g.drawImage(o.im,0,0,s.width,s.height);o.m=s;o.t=document.createElement("canvas");o.t.width=s.width;o.t.height=s.height;};o.im.src=src;};
    load(A,from);
    const b=box(ir);let cx=b.x+b.w/2,mid=b.y+b.h*.52,foot=b.y+b.h*.97;const S=Math.min(b.w,b.h*1.05),RR=Math.min(S*.64,H*.5,W*.43),acc=[tint(type)];
    // placas do casulo: pontos espalhados por igual numa esfera
    const N=84,plates=Array.from({length:N},(_,i)=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;return {y,r,a,d:R(0,420),far:R(1.8,3.2),s:R(.9,1.1),k:Math.floor((a%6.2832)/6.2832*6+y*2.4+6)};});
    const motes=Array.from({length:60},()=>({a:R(0,6.28),r:R(1.1,2.6)*RR,d:R(0,1),v:R(.6,1.2),k:R(0,6),z:Math.random()<.3?2:1}));
    let bits=[],tg=null,label="",dead=false,raf=0,last=0,boomed=false,title=null,T={morph:0,crack:0,burst:0,end:0};const t0=performance.now(),timers=[];
    function stop(){if(dead)return;dead=true;cancelAnimationFrame(raf);timers.forEach(clearTimeout);cv.remove();ghost.remove();title?.remove();img.classList.remove("mgfx-hide","mgfx-new");playing.delete(stage);}
    playing.set(stage,stop);sfx("type");
    const safety=setTimeout(()=>{if(tg==null)cancel();},20000);timers.push(safety);
    function cancel(){if(dead)return;cv.animate([{opacity:1},{opacity:0}],{duration:300});img.classList.remove("mgfx-hide");ghost.remove();setTimeout(stop,280);}

    /* silhueta de luz com o espectro correndo por dentro */
    function light(o,t,a,y0=0,y1=1){
      if(!o.m||a<=0)return;const g=o.t.getContext("2d"),w=o.t.width,h=o.t.height;g.globalCompositeOperation="source-over";g.clearRect(0,0,w,h);g.drawImage(o.m,0,0);g.globalCompositeOperation="source-atop";
      for(let y=0;y<h;y+=2){g.fillStyle=spec((y/h)*5-t/260)[(y>>1)%5===0?4:3];g.fillRect(0,y,w,2);}
      const a0=Math.round(h*y0),a1=Math.round(h*y1);if(a1<=a0)return;c.globalAlpha=a;c.drawImage(o.t,0,a0,w,a1-a0,Math.round(o.b.x),Math.round(o.b.y)+a0,w,a1-a0);
    }
    /* duas fitas em hélice; front=true desenha só a metade da frente */
    function helix(t,k,front,open){
      const n=64,top=mid-RR*1.35,h=foot-top;
      for(let q=0;q<2;q++)for(let i=0;i<n*k;i++){const u=i/n,ang=u*8.6+t*.0052+q*Math.PI,z=Math.sin(ang),rx=RR*(1.12-.3*Math.sin(u*3.14))*(1+open*1.5);if((z>0)!==front)continue;
        const x=cx+Math.cos(ang)*rx,y=foot-h*u*(1+open*.25),P=spec(u*6+q*3+t/500),s=z>.3?3:2;c.globalAlpha=(front?1:.55)*(1-open);
        c.fillStyle=P[1];c.fillRect(Math.round(x)-1,Math.round(y)+1,s+1,s);c.fillStyle=P[2];c.fillRect(Math.round(x)-1,Math.round(y),s+1,s-1);c.fillStyle=P[4];c.fillRect(Math.round(x),Math.round(y),1,1);
        if(front&&i%6===0){const x2=cx-Math.cos(ang)*rx;c.globalAlpha=.32*(1-open);c.fillStyle=P[3];const l=Math.min(x,x2),w=Math.abs(x2-x);for(let j=2;j<w-2;j+=3)c.fillRect(Math.round(l+j),Math.round(y),1,1);}}
    }
    function shell(t,front,crack){
      const sp=t*.0011+(tg!=null?Math.pow(seg(t,T.morph,T.burst),2)*5:0);
      const L=plates.map(p=>{const k=out(seg(t,520+p.d,1080+p.d)),a=p.a+sp,z=Math.sin(a)*p.r,m=1+(1-k)*p.far;return {p,k,z,x:cx+Math.cos(a)*p.r*RR*m,y:mid+p.y*RR*m*.98};}).filter(o=>o.k>0&&(o.z>0)===front).sort((m,n)=>m.z-n.z);
      for(const {p,k,z,x,y} of L){const P=spec(p.k+t/900),q=RR*.215*p.s*(.35+.65*k),wx=q*Math.max(.28,Math.abs(z)*.75+.25),j=crack>.3?R(-1,1)*crack*1.6:0;
        const hex=(e,o=0)=>[[x+j-wx*e,y-q*.5*e+o],[x+j,y-q*e+o],[x+j+wx*e,y-q*.5*e+o],[x+j+wx*e,y+q*.5*e+o],[x+j,y+q*e+o],[x+j-wx*e,y+q*.5*e+o]];
        const al=(front?.6+.22*crack:.42)*k;poly(c,hex(1),P[front?1:0],al);poly(c,hex(.74),P[front?2:1],al*.72);
        if(front){const lx=x+j-wx*.5,ly=y-q*.55;dot(c,lx,ly,P[4],al,2);if(crack>0&&p.d/420<crack){const w=[[x+j-wx,y-q*.2],[x+j-wx*.2,y+q*.25],[x+j+wx*.2,y-q*.3],[x+j+wx,y+q*.3]];for(let i=0;i<3;i++)for(let s=0;s<=5;s++)dot(c,w[i][0]+(w[i+1][0]-w[i][0])*s/5,w[i][1]+(w[i+1][1]-w[i][1])*s/5,"#fff",1,1);}}}
    }
    function boom(){
      const v0=S/70;
      for(const p of plates){const a=p.a,x=cx+Math.cos(a)*p.r*RR,y=mid+p.y*RR,an=Math.atan2(y-mid,x-cx)+R(-.25,.25),v=R(1.6,5.2)*v0;bits.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-R(.4,1.8),g:.11,z:RR*R(.07,.17),r:R(0,6),vr:R(-.3,.3),k:p.k,age:0,n:R(26,50)});}
      for(let i=0;i<60;i++){const a=R(0,6.28),v=R(.5,5.6)*v0;bits.push({x:cx,y:mid,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.01,z:0,k:R(0,6),f:.95,age:0,n:R(20,54)});}
    }
    /* asas de fita que se abrem dos dois lados no estouro */
    function wings(e){
      const k=out(seg(e,0,620)),a=1-seg(e,620,1350);if(a<=0)return;
      for(let q=0;q<5;q++){const len=RR*(2.7-q*.32)*k,base=-1.02+q*.36;for(const d of[-1,1])for(let i=0;i<46;i++){const u=i/46;if(u>k+.04)break;
        const bend=base+u*u*(.95-q*.08)+Math.sin(u*5+e/170+q)*.05,x=cx+d*(RR*.25+Math.cos(bend)*len*u),y=mid-RR*.12+Math.sin(bend)*len*u*.9,P=spec(q+u*2+e/600),w=Math.max(1,Math.round((1-u)*5*Math.min(1,S/90)+1));
        c.globalAlpha=a*(1-u*.45);c.fillStyle=P[1];c.fillRect(Math.round(x),Math.round(y)+w,3,1);c.fillStyle=P[2];c.fillRect(Math.round(x),Math.round(y),3,w);c.fillStyle=P[4];c.fillRect(Math.round(x),Math.round(y),2,1);}}
    }
    function frame(now){
      if(dead)return;if(!cv.isConnected||!img.isConnected){stop();return;}raf=requestAnimationFrame(frame);
      if(now-last<24)return;last=now;const t=now-t0;c.clearRect(0,0,W,H);
      if(A.b&&!A.set){A.set=1;}
      ghost.style.opacity=1-seg(t,160,430);
      const end=tg!=null?seg(t,T.end-500,T.end):0,dim=Math.min(seg(t,0,420),1-end)*.68;
      if(dim>0){c.globalAlpha=dim;c.fillStyle="#0b0622";c.fillRect(0,0,W,H);}
      const cr=tg!=null?seg(t,T.crack,T.burst):0;
      if(tg==null||t<T.burst){
        // círculo no chão e coluna de luz
        const on=seg(t,0,500);for(let i=0;i<3;i++){const u=(t/1100+i/3)%1;ring(c,cx,foot,RR*(1.7-u*.9),RR*(1.7-u*.9)*.26,1,t/200,on*Math.sin(u*3.14)*.9);}
        ring(c,cx,foot,RR*1.12,RR*.29,2,-t/260,on);for(let i=0;i<12;i++){const u=i/12*6.283+t*.0012;glint(c,cx+Math.cos(u)*RR*1.12,foot+Math.sin(u)*RR*.29,1.5+Math.sin(t/140+i)*1.2,on);}
        poly(c,[[cx-RR*.7,0],[cx+RR*.7,0],[cx+RR*1.02,foot],[cx-RR*1.02,foot]],acc[0],.17*on);
        for(const m of motes){const u=(t/1000*m.v+m.d)%1,r=m.r*(1-u*u),a=m.a+u*2.6;dot(c,cx+Math.cos(a)*r,mid+Math.sin(a)*r*.85,spec(m.k)[3],on*Math.sin(u*3.14),m.z);}
        const hk=out(seg(t,120,900));shell(t,false,0);helix(t,hk,false,0);
        const mo=tg!=null?io(seg(t,T.morph,T.crack)):0,la=seg(t,170,470);
        if(mo<=0||!Z.m)light(A,t,la);
        else{const a0=A.b,z0=Z.b,yT=Math.min(a0?.y??b.y,z0.y),yB=Math.max(a0?a0.y+a0.h:0,z0.y+z0.h),line=yB-(yB-yT)*mo;if(a0)light(A,t,1,0,clamp((line-a0.y)/a0.h));light(Z,t,1,clamp((line-z0.y)/z0.h),1);
          if(mo<1){const w=RR*.98;c.globalAlpha=1;c.fillStyle="#fff";c.fillRect(Math.round(cx-w),Math.round(line),Math.round(w*2),2);c.globalAlpha=.5;c.fillStyle=spec(t/90)[3];c.fillRect(Math.round(cx-w*.86),Math.round(line)-3,Math.round(w*1.72),2);c.fillRect(Math.round(cx-w*.7),Math.round(line)+3,Math.round(w*1.4),2);for(let i=0;i<8;i++)dot(c,cx+R(-w,w),line+R(-6,2),"#fff",1,R(0,1)<.3?2:1);}}
        shell(t,true,cr);helix(t,hk,true,0);
        if(cr>.5)poly(c,Array.from({length:18},(_,i)=>[cx+Math.cos(i/18*6.283)*RR*1.02,mid+Math.sin(i/18*6.283)*RR]),"#fff",(cr-.5)*1.7);
      }else{
        const e=t-T.burst;if(!boomed){boomed=true;boom();}
        const f=1-seg(e,0,300);if(f>0){c.globalAlpha=f*.94;c.fillStyle="#fff";c.fillRect(0,0,W,H);}
        const ra=1-seg(e,60,900);if(ra>0)for(let i=0;i<18;i++){const a=i/18*6.283+e*.0004,l=RR*(1.9+.9*(i%3)),z=.055;poly(c,[[cx,mid],[cx+Math.cos(a-z)*l,mid+Math.sin(a-z)*l],[cx+Math.cos(a+z)*l,mid+Math.sin(a+z)*l]],spec(i)[3],ra*.32);}
        wings(e);helix(t,1,true,out(seg(e,0,520)));
        for(const [d,w] of[[0,3],[110,2],[240,1]]){const u=seg(e,d,d+760);if(u>0&&u<1){ring(c,cx,mid,RR*3*out(u),RR*2.2*out(u),w,e/120,1-u);ring(c,cx,foot,RR*3.2*out(u),RR*.7*out(u),w,-e/120,1-u);}}
        // recorta a forma nova: tudo acima (escuro, raios, asas) fica atrás dela
        if(Z.m&&e>120){c.globalAlpha=seg(e,120,420);c.globalCompositeOperation="destination-out";c.drawImage(Z.m,Math.round(Z.b.x),Math.round(Z.b.y));c.globalCompositeOperation="source-over";}
        for(const p of bits){p.age++;if(p.age>p.n)continue;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=p.f||.985;if(p.f)p.vy*=p.f;p.r+=p.vr||0;const a=1-p.age/p.n,P=spec(p.k);
          if(!p.z){dot(c,p.x,p.y,P[a>.5?4:3],a,a>.6?2:1);continue;}const co=Math.cos(p.r)*p.z,s=Math.sin(p.r)*p.z;poly(c,[[p.x-co,p.y-s],[p.x+s*.9,p.y-co*.9],[p.x+co,p.y+s],[p.x-s*.9,p.y+co*.9]],P[2],a);dot(c,p.x-co*.4,p.y-s*.4,P[4],a,1);}
        for(let i=0;i<14;i++){const u=((e/1500)+i/14)%1,x=cx+Math.sin(i*2.4)*RR*1.15,y=foot-u*RR*2.2;glint(c,x+Math.sin(u*6+i)*3,y,Math.sin(u*3.14)*3,(1-end)*Math.sin(u*3.14));}
      }
    }
    raf=requestAnimationFrame(frame);
    return {cancel,go({to,type:ty,label:lb}={}){
      if(dead||tg!=null)return 0;const t=performance.now()-t0;tg=Math.max(1450,t);acc[0]=tint(ty||type);label=lb||"";load(Z,to||img.src);
      T={morph:tg,crack:tg+820,burst:tg+1240,end:tg+3500};clearTimeout(safety);
      const at=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},Math.max(0,ms-t)));
      at(T.morph,()=>sfx("page"));
      at(T.burst,()=>{img.classList.remove("mgfx-hide");img.classList.add("mgfx-new");sfx("level");stage.animate?.([{translate:"0 0"},{translate:"-7px 5px"},{translate:"6px -5px"},{translate:"-4px 3px"},{translate:"0 0"}],{duration:420});
        title=document.createElement("div");title.className="mgfx-title";title.innerHTML="<small>Mega Evolução</small><b></b>";title.lastChild.textContent=label;stage.append(title);});
      at(T.end+80,stop);return Math.round(T.end-t);
    }};
  }
  /* voltar ao normal: a forma Mega se desfaz em luz */
  function undo(stage,{img,from}={}){
    if(!stage||!img||calm())return;playing.get(stage)?.();const sr=stage.getBoundingClientRect(),r=img.getBoundingClientRect();if(!r.width)return;
    const g=document.createElement("img");g.className="mgfx-ghost";g.alt="";g.src=from;const s=getComputedStyle(img);Object.assign(g.style,{left:r.left-sr.left+"px",top:r.top-sr.top+"px",width:r.width+"px",height:r.height+"px",objectFit:s.objectFit,objectPosition:s.objectPosition});
    const w=document.createElement("div");w.className="mgfx-undo";w.style.cssText=`left:${r.left-sr.left+r.width/2}px;top:${r.top-sr.top+r.height}px;--h:${r.height}px;--w:${r.width/2}px`;w.innerHTML=Array.from({length:22},(_,i)=>`<i style="--x:${(Math.sin(i*2.4)*.95).toFixed(2)};--d:${i*22}ms;--k:${spec(i)[2]}"></i>`).join("");
    stage.append(g,w);g.animate([{filter:"none",opacity:1,transform:"none"},{filter:"brightness(3) saturate(.2)",opacity:1,transform:"scale(1.04)",offset:.4},{filter:"brightness(5) saturate(0)",opacity:0,transform:"scale(.92)"}],{duration:620,easing:"ease-in",fill:"forwards"});
    setTimeout(()=>{g.remove();w.remove();},1400);
  }
  window.hhMegaFx={play,undo};
})();
