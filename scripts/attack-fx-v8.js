/* ============================================================
   V8 — Animações de golpe em pixel art (Arena)
   Um canvas de baixa resolução por cima do campo, ampliado sem
   suavizar. Cada tipo tem o seu golpe especial (bola de fogo com
   rastro, jato d'água, raio em zigue-zague, folhas girando, raio
   de gelo, lodo em arco, onda de choque no chão, lâminas de vento,
   anéis psíquicos, enxame, pedras caindo, bola sombria, raio
   dracônico em espiral, pulso sombrio, canhão de aço, brilhos de
   fada…) e o seu impacto. Golpes físicos deixam rastro na investida
   e acertam com garras, mordidas ou estrela de impacto, conforme o
   nome. Golpes de status sobem uma coluna de energia.
   API: hhAttackFx.cast(field,o) → ms · impact(field,o) · dash · status
   ============================================================ */
(function(){
  "use strict";
  const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1));
  const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* cores por tipo: escuro, meio, claro, brilho */
  const TP={Normal:["#6d6d4e","#c6c6a7","#f0f0e0","#ffffff"],Fire:["#8a1a04","#ff4b1f","#ff9a1f","#ffe27a"],Water:["#0a3a8a","#2f8cff","#6fc3ff","#e0f6ff"],
    Electric:["#a07800","#ffd23f","#fff27a","#ffffff"],Grass:["#1f6a2a","#3fae4a","#7bd65a","#d8f8b0"],Ice:["#3a8ab8","#9be7ff","#d6f6ff","#ffffff"],
    Fighting:["#6a1410","#c03028","#ff7a4d","#ffe0c8"],Poison:["#4a1a5a","#a040a0","#c77ddc","#f0c8f8"],Ground:["#5a3a14","#a07838","#d2a55a","#f0dca8"],
    Flying:["#4a3a9a","#a890f0","#d6ccff","#ffffff"],Psychic:["#8a1a4a","#f85888","#ff9cc4","#ffe0ee"],Bug:["#4a5a08","#a8b820","#cfe05a","#f4f8c0"],
    Rock:["#4a3a14","#8a7a3a","#b8a038","#e8dca0"],Ghost:["#2a1a4a","#705898","#9a7ed6","#e0d4ff"],Dragon:["#2a0a8a","#7038f8","#5a8cff","#d0c8ff"],
    Dark:["#140c10","#3a2e28","#705848","#c0a898"],Steel:["#4a5060","#9aa6b8","#d0d8e6","#ffffff"],Fairy:["#a03a70","#ee99ac","#ffb6d9","#fff0f8"]};
  const col=t=>TP[t]||TP.Normal;
  const SPR={
    leaf:{p:[".gG","gGg","Gg."],c:{g:"#3fae4a",G:"#9be07a"}},
    leaf2:{p:["Gg.","gGg",".gG"],c:{g:"#2f8a3a",G:"#b8f08c"}},
    rock:{p:[".kk.","kLMk","kMDk",".kk."],c:{k:"#3a2e1a",L:"#d8c890",M:"#a08850",D:"#6a5430"}},
    rockB:{p:["..kk..",".kLMk.","kLMMDk","kMMDDk",".kDDk.","..kk.."],c:{k:"#3a2e1a",L:"#d8c890",M:"#a08850",D:"#6a5430"}},
    shard:{p:["..w",".ci","ci."],c:{w:"#ffffff",c:"#9be7ff",i:"#d6f6ff"}},
    heart:{p:["p.p","ppp",".p."],c:{p:"#ff8ac8"}},
    star:{p:[".w.","wyw",".w."],c:{w:"#ffffff",y:"#fff27a"}},
    feather:{p:["..w","ww.","c.."],c:{w:"#ffffff",c:"#c8c0ff"}},
    bug:{p:["k.k",".g.","ggg"],c:{k:"#3a4a08",g:"#a8b820"}},
    coracao:{p:[".kk.kk.","kpwkppk","kpppppk",".kpppk.","..kpk..","...k..."],c:{k:"#8c1460",p:"#ff5cb4",w:"#ffffff"}},
    estrelona:{p:["....k....","...kwk...","kkkkwkkkk","kwwwpppk.",".kwpppk..",".kppppk..","kppkkppk.","kkk..kkk."],c:{k:"#8c1460",p:"#ff9cd8",w:"#ffffff"}},
    laco:{p:["kk...kk","kpkkkpk","kppwppk","kpkkkpk","kk...kk"],c:{k:"#8c1460",p:"#ff9cd8",w:"#ffffff"}},
    estrela:{p:["..w..",".wpw.","wpppw",".wpw.","..w.."],c:{w:"#ffffff",p:"#ff9cd8"}},
    notar:{p:["..pp","..kp","..k.","ppk.","ppk."],c:{p:"#ff9cd8",k:"#ff4cac"}},
    pena:{p:["....ww","..wwbk",".wbbk.","wbbk..","bk....","k....."],c:{w:"#ffffff",b:"#a4dcff",k:"#3f9cf0"}},
    penac:{p:["..w",".wb","wb.","k.."],c:{w:"#ffffff",b:"#a4dcff",k:"#3f9cf0"}},
    brisa:{p:[".www.","....w","wwww."],c:{w:"#d8f2ff"}},
    penona:{p:[".......kk",".....kkwk","...kkwwbk","..kwwbbk.",".kwbbbk..",".kbbbk...","kbkkk....","kk......."],c:{k:"#1c4a94",w:"#ffffff",b:"#a4dcff"}},
    nuvem:{p:["..kkk...",".kwwwkk.","kwwwwwbk","kbwwwbbk",".kkkkkk."],c:{k:"#1c4a94",w:"#ffffff",b:"#a4dcff"}},
    note:{p:[".kk","..k","kkk","kk."],c:{k:"#ffffff"}}
  };
  const ritmo=window.hhRitmo?.(24,60)||{conta(){},passo:24};
  const st=new WeakMap();let live=new Set(),raf=0,last=0;
  function get(field){
    let s=st.get(field);
    if(!s){const c=document.createElement("canvas");c.className="afx8";c.setAttribute("aria-hidden","true");s={field,c,ctx:window.hhTela?window.hhTela(c.getContext("2d")):c.getContext("2d"),fx:[],pt:[],ps:3,W:0,H:0};st.set(field,s);}
    if(s.c.parentNode!==field)field.appendChild(s.c);
    const r=field.getBoundingClientRect(),ps=r.width<640?2:3,W=Math.ceil(r.width/ps),H=Math.ceil(r.height/ps);
    if(W!==s.W||H!==s.H||ps!==s.ps){s.W=W;s.H=H;s.ps=ps;s.c.width=W;s.c.height=H;}
    live.add(s);if(!raf)raf=requestAnimationFrame(loop);return s;
  }
  const P=(s,p)=>({x:p.x/s.ps,y:p.y/s.ps,s:(p.s||60)/s.ps});
  /* desenho em pixels */
  function px(c,x,y,color,a=1,w=1,h=1){c.globalAlpha=a;c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
  function disc(c,x,y,r,color,a=1){c.globalAlpha=a;c.fillStyle=color;x=Math.round(x);y=Math.round(y);r=Math.max(0,Math.round(r));for(let dy=-r;dy<=r;dy++){const w=Math.round(Math.sqrt(Math.max(0,r*r-dy*dy)));c.fillRect(x-w,y+dy,w*2+1,1);}}
  function ring(c,x,y,rx,ry,color,a=1,dash=0,rot=0){c.globalAlpha=a;c.fillStyle=color;const n=Math.max(10,Math.round((rx+ry)*2));for(let i=0;i<n;i++){if(dash&&(i%dash)>=dash/2)continue;const t=i/n*Math.PI*2+rot;c.fillRect(Math.round(x+Math.cos(t)*rx),Math.round(y+Math.sin(t)*ry),1,1);}}
  function line(c,x0,y0,x1,y1,color,a=1,w=1){c.globalAlpha=a;c.fillStyle=color;const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;c.fillRect(Math.round(x-(w-1)/2),Math.round(y-(w-1)/2),w,w);}}
  function spr(c,k,x,y,a=1,flip=false){const S=SPR[k];if(!S)return;const h=S.p.length,w=S.p[0].length;x=Math.round(x-w/2);y=Math.round(y-h/2);c.globalAlpha=a;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const ch=S.p[j][flip?w-1-i:i];if(ch===".")continue;c.fillStyle=S.c[ch];c.fillRect(x+i,y+j,1,1);}}
  /* partículas */
  function part(s,o){s.pt.push(Object.assign({vx:0,vy:0,g:0,age:0,life:20,size:1,a:1,fric:1},o));}
  function spray(s,x,y,n,colors,{sp=1.6,up=0,g=0,life=[12,24],size=2,kind="dot"}={}){for(let i=0;i<n;i++){const a=R(0,Math.PI*2),v=R(.3,sp);part(s,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,g,life:RI(life[0],life[1]),c:colors[i%colors.length],size,kind});}}
  function add(s,dur,draw,delay=0){const t0=performance.now()+delay;s.fx.push({t0,dur,draw});}
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,easeIn=t=>t*t;

  function loop(now){
    raf=0;if(document.hidden){raf=requestAnimationFrame(loop);return;}
    if(now-last<ritmo.passo){raf=requestAnimationFrame(loop);return;}last=now;const t0=performance.now();
    for(const s of [...live]){
      if(!s.c.isConnected){live.delete(s);s.fx=[];s.pt=[];continue;}
      const c=s.ctx;c.clearRect(0,0,s.W,s.H);
      s.fx=s.fx.filter(f=>{const p=(now-f.t0)/f.dur;if(p<0)return true;if(p>=1)return false;try{f.draw(c,p,now);}catch(e){}return true;});
      s.pt=s.pt.filter(q=>{q.age++;q.vy+=q.g;q.vx*=q.fric;q.vy*=q.fric;q.x+=q.vx;q.y+=q.vy;const a=q.a*Math.max(0,1-q.age/q.life);
        if(q.kind==="dot")px(c,q.x,q.y,q.c,a,q.size,q.size);
        else if(q.kind==="flame"){const k=q.age/q.life;px(c,q.x,q.y,k<.3?"#ffe27a":k<.6?"#ff9a1f":k<.85?"#ff4b1f":"#5a4a44",a,q.size,q.size);}
        else if(q.kind==="smoke")disc(c,q.x,q.y,q.size*(1+q.age/q.life),q.c,a*.5);
        else if(q.kind==="ringp")ring(c,q.x,q.y,1+q.age*.5,1+q.age*.3,q.c,a);
        else spr(c,q.kind,q.x,q.y,a,q.vx<0);
        return q.age<q.life;});
      c.globalAlpha=1;c.solta?.();
      if(s.fx.length||s.pt.length)raf=raf||requestAnimationFrame(loop);else live.delete(s);
    }
    ritmo.conta(performance.now()-t0);
    if(live.size&&!raf)raf=requestAnimationFrame(loop);
  }

  /* qual estilo de golpe especial usar */
  const WIDE=/^(surf|earthquake|discharge|blizzard|heat wave|hyper voice|boomburst|rock slide|bulldoze|lava plume|sludge wave|dazzling gleam|petal blizzard|magnitude|muddy water|icy wind|snarl|parabolic charge|eruption|water spout|bleakwind storm|wildbolt storm|sandsear storm|springtide storm|precipice blades|origin pulse|make it rain)$/;
  function styleOf(type,name){
    const n=String(name||"").toLowerCase();
    if(WIDE.test(n))return "wide";
    if(/beam|cannon|ray\b|laser|prismatic|hyper beam|flash cannon/.test(n))return "beam";
    if(/pulse|sphere|ball|bomb|shot|orb|blast|focus/.test(n)&&type!=="Ground")return type==="Electric"&&/zap/.test(n)?"bolt":"orb";
    if(type==="Fire"&&/ball|bomb|sphere|orb|pyro/.test(n))return "fireball";
    return {Fire:"flamestream",Water:"stream",Electric:"bolt",Grass:"leaves",Ice:"icebeam",Fighting:"orb",Poison:"sludge",Ground:"quake",Flying:"blades",Psychic:"rings",
      Bug:"swarm",Rock:"rocks",Ghost:"orb",Dragon:"dragon",Dark:"darkpulse",Steel:"beam",Fairy:"fairy",Normal:"orb"}[type]||"orb";
  }

  /* ---------- Pixilate: golpes Normal que viraram Fairy ---------- */
  /* cada Ability que converte tem o próprio tema: cores, partículas e formas */
  const tema=(PX,DOCE,CL,ESC,G1,G2,NOTA)=>{
  const doce=(s,x,y,n,sp=1.4,up=.5)=>{for(let i=0;i<n;i++){const a=R(0,6.3),v=R(.4,sp);part(s,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,g:.015,fric:.975,life:RI(24,44),kind:DOCE[i%5]});}};
  /* a energia sai bege, como Normal, e se tinge de rosa em volta de quem ataca */
  function converte(s,A,dur){const N=["#c6c6a7","#f0f0e0"];
    add(s,dur,(c,p)=>{const r=A.s*.42*(1-p*.72);for(let i=0;i<26;i++){const a=i/26*Math.PI*2+p*7,q=r+Math.sin(p*20+i)*2,rosa=i/26<p*1.5;px(c,A.x+Math.cos(a)*q,A.y+Math.sin(a)*q*.8,rosa?PX[i%2?1:2]:N[i%2],.95,2,2);}
      const b=2+p*A.s*.13;disc(c,A.x,A.y,b+1,p>.45?PX[0]:"#6d6d4e",.9);disc(c,A.x,A.y,b,p>.45?PX[1]:N[0],1);disc(c,A.x-1,A.y-1,b*.55,PX[3],1);
      if(p>.45&&Math.random()<.6)part(s,{x:A.x+R(-r,r),y:A.y+R(-r,r),vy:-R(.3,.9),life:RI(14,24),kind:DOCE[RI(1,3)]});});}
  function castPixi(field,o){
    const s=get(field),A=P(s,o.from),B=P(s,o.to),n=String(o.move||"").toLowerCase(),dx=B.x-A.x,dy=B.y-A.y,dist=Math.hypot(dx,dy)||1,nx=-dy/dist,ny=dx/dist,K=Math.max(1,Math.min(2.6,A.s/34)),pre=340;
    const at=t=>({x:A.x+dx*t,y:A.y+dy*t});converte(s,A,pre+60);
    // Hyper Beam e outros raios: feixe largo com duas fitas em espiral
    if(/beam|cannon|laser|\bray\b/.test(n)){
      const w=4.6*K,D=980;
      add(s,D+120,(c,p)=>{c.globalAlpha=.3*Math.sin(Math.min(1,p*1.1)*Math.PI);c.fillStyle=ESC;c.fillRect(0,0,s.W,s.H);},pre-60);
      add(s,D,(c,p,now)=>{const g=Math.min(1,p/.16),f=p>.8?1-(p-.8)/.2:1,N=Math.ceil(dist*g),T=now/1000,fita=(fase,frente)=>{for(let i=0;i<=N;i++){const h=i*.13-T*15+fase;if((Math.cos(h)>0)!==frente)continue;const q=Math.sin(h)*(w+4.5*K)*f,x=A.x+dx*i/dist+nx*q,y=A.y+dy*i/dist+ny*q;px(c,x-1,y-1,PX[0],.9,3,3);px(c,x-1,y,fase?CL:PX[1],1,2,2);}};
        fita(0,false);fita(Math.PI,false);
        for(let i=0;i<=N;i++){const x=A.x+dx*i/dist,y=A.y+dy*i/dist,ab=Math.min(1,.35+i/(9*K)),ww=Math.max(1,(w*ab+Math.sin(i*.34-T*34)*1.3)*f);for(let k=-Math.ceil(ww);k<=ww;k++){const e=Math.abs(k)/ww;px(c,x+nx*k,y+ny*k,e<.36?PX[3]:e<.62?CL:e<.84?PX[2]:PX[1],e>.93?.7:1);}
          const b=(i-T*170)%46;if(b>-3&&b<0)for(let k=-Math.ceil(ww);k<=ww;k++)px(c,x+nx*k,y+ny*k,PX[3],.9);}
        fita(0,true);fita(Math.PI,true);
        for(let j=0;j<3;j++){const u=(T*2.6+j/3)%1;ring(c,A.x,A.y,4+u*A.s*.42,3+u*A.s*.42,PX[j%2?1:2],(1-u)*f);}
        const e=at(g);disc(c,e.x,e.y,(w+4)*f,PX[1],.8);disc(c,e.x,e.y,(w+1)*f,PX[2],1);disc(c,e.x,e.y,w*.7*f,PX[3],1);
        if(Math.random()<.85){const t=R(0,g),z=R(-1,1)>0?1:-1;part(s,{x:A.x+dx*t+nx*z*w,y:A.y+dy*t+ny*z*w,vx:nx*z*R(.3,1),vy:ny*z*R(.3,1)-R(.1,.5),life:RI(18,32),kind:DOCE[RI(0,4)]});}
        if(g===1)part(s,{x:e.x,y:e.y,vx:R(-2.4,2.4),vy:R(-2,1.4),life:RI(10,20),c:PX[RI(1,3)],kind:"dot",size:2});},pre);
      return pre+620;
    }
    // voz e som: ondas rosa com notas
    if(/voice|boomburst|sing|round|echo|uproar|screech|roar|sound|song|snore|howl|chatter/.test(n)){
      const an=Math.atan2(dy,dx);for(let i=0;i<7;i++)add(s,620,(c,p)=>{const r=4+p*(dist+A.s*.4),ab=.5+.22*Math.sin(i);const gr=Math.round(4+3*K);for(let k=0;k<gr;k++)for(let a=-ab;a<=ab;a+=1.1/Math.max(6,r)){const q=r-k*1.4+Math.sin(a*16+p*20)*2.2;if(q<2)continue;const e=k/gr;px(c,A.x+Math.cos(an+a)*q,A.y+Math.sin(an+a)*q,e<.2?PX[3]:e<.5?(i%2?CL:PX[2]):e<.8?PX[1]:PX[0],(1-p*.5)*(e>.8?.5:.92),2,2);}},pre+i*85);
      add(s,900,(c,p)=>{if(Math.random()<.6){const t=R(.1,.9);part(s,{x:A.x+dx*t+nx*R(-14,14),y:A.y+dy*t+ny*R(-14,14),vx:dx/dist*R(.4,1.2),vy:-R(.2,.8),life:RI(18,30),kind:Math.random()<.6?NOTA:DOCE[RI(0,3)]});}},pre);
      return pre+760;
    }
    // estrelas e golpes espalhados
    if(/swift|star|spike|spit|swarm|barrage|gem/.test(n)||styleOf("Normal",o.move)==="wide"){
      for(let i=0;i<22;i++){const off=R(-1,1)*A.s*.7,gd=i%3!==2;add(s,500,(c,p)=>{const t=ease(p),q=at(t),arc=Math.sin(t*Math.PI)*off;for(let j=1;j<15;j++){const u=Math.max(0,t-j*.014),z=at(u),ar=Math.sin(u*Math.PI)*off;px(c,z.x+nx*ar,z.y+ny*ar,PX[j<4?3:j<9?2:1],1-j/15,2,j<8?3:2);}spr(c,gd?G1:G2,q.x+nx*arc,q.y+ny*arc,1,Math.floor(p*12+i)%2===0);},pre+i*24);}
      return pre+640;
    }
    // o resto: esfera rosa com cauda de fita
    const r=Math.round(5*K);add(s,460,(c,p)=>{const e=easeIn(p),q=at(e);for(let j=26;j>0;j--){const t=Math.max(0,e-j*.012),z=at(t);for(const d of [-1,1]){const h=Math.sin(j*.45-p*24)*d*(r*.9)*(1-j/40);px(c,z.x+nx*h,z.y+ny*h,d>0?PX[1]:CL,1-j/28,2,2);}}
      disc(c,q.x,q.y,r+2,PX[0],.9);disc(c,q.x,q.y,r+1,PX[1],1);disc(c,q.x-1,q.y-1,r*.7,PX[2],1);disc(c,q.x-r*.3,q.y-r*.35,r*.32,PX[3],1);if(Math.random()<.7)part(s,{x:q.x+R(-3,3),y:q.y+R(-3,3),vy:-R(.1,.5),life:RI(14,26),kind:DOCE[RI(0,4)]});},pre);
    return pre+480;
  }
  return {PX,CL,doce,converte,cast:castPixi};
  };
  const TEMA={pixilate:tema(["#8c1460","#ff4cac","#ff9cd8","#ffffff"],["coracao","estrela","heart","star","laco"],"#ffd4f0","#5c0c44","estrelona","coracao","notar"),
    aerilate:tema(["#1c4a94","#3f9cf0","#a4dcff","#ffffff"],["pena","penac","brisa","feather","penac"],"#d8f2ff","#0c2c5c","penona","nuvem","brisa")};
  /* Sky Gallop: marcas de casco elétricas pelo ar e penas caindo */
  const casco=(c,x,y,a,k)=>{const F=["..kkkk..",".kwyyyk.","kwyyyyyk","kwyk.kyk","kyyk.kyk","kyyk.kyk","kyyk.kyk",".kk...k."],C={w:"#ffffff",y:k%2?"#ffd23f":"#8fd8ff",k:k%2?"#7a4c00":"#123c78"};F.forEach((l,j)=>[...l].forEach((q,i)=>{if(q!==".")px(c,x+i-4,y+j-4,C[q],a,1,1);}));};
  function galope(s,A,B){
    const n=7,X=(B.x-A.x)*.8,Y=(B.y-A.y)*.8,q=t=>({x:A.x+X*t,y:A.y+Y*t-Math.sin(t*Math.PI)*A.s*.34});
    for(let i=0;i<n;i++){const t=(i+.5)/n,z=q(t),dy=(i%2?1:-1)*A.s*.07;
      add(s,520,(c,p)=>{const f=p<.6?1:1-(p-.6)/.4;casco(c,z.x,z.y+dy,f,i);if(p<.35)ring(c,z.x,z.y+dy,3+p*26,2+p*13,"#fff27a",1-p*2.6);},60+i*52);
      setTimeout(()=>{spray(s,z.x,z.y+dy,6,["#fff27a","#ffffff","#ffd23f"],{sp:1.7});part(s,{x:z.x,y:z.y,vx:R(-.4,.4),vy:.3,g:.015,fric:.97,life:RI(30,46),kind:i%2?"pena":"feather"});},60+i*52);}
    add(s,560,(c,p)=>{const g=Math.min(1,p/.72),f=p>.72?1-(p-.72)/.28:1;let u=q(0);for(let i=1;i<=26*g;i++){const v=q(i/26),j=R(-3,3);line(c,u.x,u.y+1,v.x,v.y+j+1,"#a07800",f*.8,4);line(c,u.x,u.y,v.x,v.y+j,"#ffd23f",f,3);line(c,u.x,u.y,v.x,v.y+j,"#ffffff",f,1);u={x:v.x,y:v.y+j};}},40);
  }
  /* ---------- golpe especial ---------- */
  function cast(field,o){
    if(RM())return 300;
    if(TEMA[o.conv])return TEMA[o.conv].cast(field,o);
    const s=get(field),type=o.type||"Normal",C=col(type),A=P(s,o.from),B=P(s,o.to),sty=styleOf(type,o.move);
    const dx=B.x-A.x,dy=B.y-A.y,dist=Math.hypot(dx,dy),nx=-dy/dist,ny=dx/dist,K=Math.max(1,Math.min(2.4,A.s/38));
    const at=(t)=>({x:A.x+dx*t,y:A.y+dy*t});
    // brilho de carga em quem usa
    add(s,260,(c,p)=>{ring(c,A.x,A.y,(1-p)*A.s*.5+3,(1-p)*A.s*.35+2,C[2],.8*(1-p),3,p*6);px(c,A.x,A.y,C[3],.9*(1-p),2,2);});
    if(sty==="fireball"||sty==="orb"){
      const r=Math.round((sty==="fireball"?5:4)*K);
      add(s,430,(c,p)=>{const q=at(easeIn(p));disc(c,q.x,q.y,r+1,C[0],.9);disc(c,q.x,q.y,r,C[1],1);disc(c,q.x-1,q.y-1,Math.max(1,r-2),C[2],1);px(c,q.x-1,q.y-1,C[3],1,2,1);
        ring(c,q.x,q.y,r+2+Math.sin(p*40),r+2+Math.sin(p*40),C[2],.5,4,p*10);
        if(sty==="fireball"){for(let i=0;i<4;i++)part(s,{x:q.x+R(-2,2),y:q.y+R(-2,2),vx:-dx/dist*R(.3,.9),vy:-dy/dist*R(.3,.9)-R(0,.4),life:RI(10,18),kind:"flame",size:RI(1,2)});}
        else if(type==="Ghost"){part(s,{x:q.x+R(-3,3),y:q.y+R(-3,3),vy:-R(.1,.4),life:RI(12,22),c:C[R(0,1)<.5?0:2],kind:"dot",size:2});}
        else part(s,{x:q.x+R(-2,2),y:q.y+R(-2,2),life:RI(8,14),c:C[RI(1,3)],kind:"dot"});},60);
      return 500;
    }
    if(sty==="beam"||sty==="icebeam"||sty==="dragon"){
      const w=Math.round((sty==="beam"?3:2.5)*K);
      add(s,620,(c,p)=>{const grow=Math.min(1,p/.3),fade=p>.75?1-(p-.75)/.25:1,end=at(grow);
        const n=Math.ceil(dist*grow);for(let i=0;i<=n;i++){const t=i/Math.max(1,dist),x=A.x+dx*t,y=A.y+dy*t;
          const wob=sty==="dragon"?Math.sin(i*.35+p*30)*3:Math.sin(i*.6+p*40)*.8;const ww=w+Math.round(Math.sin(i*.5+p*25));
          for(let k=-ww;k<=ww;k++){const cc=Math.abs(k)<ww*.35?C[3]:Math.abs(k)<ww*.7?C[2]:C[1];px(c,x+nx*(k+wob),y+ny*(k+wob),cc,fade*(Math.abs(k)===ww?.6:1));}
          if(sty==="dragon"){const sp=Math.sin(i*.25-p*40)*(w+3);px(c,x+nx*sp,y+ny*sp,"#ff8ae0",fade);}}
        disc(c,end.x,end.y,w+2,C[2],fade*.8);disc(c,end.x,end.y,w,C[3],fade);
        if(sty==="icebeam"&&Math.random()<.6)part(s,{x:A.x+dx*R(0,grow),y:A.y+dy*R(0,grow),life:14,kind:"shard"});
        if(Math.random()<.5)part(s,{x:end.x,y:end.y,vx:R(-1,1),vy:R(-1,1),life:10,c:C[3],kind:"dot"});},40);
      return 560;
    }
    if(sty==="bolt"){
      let path=[];const mk=()=>{path=[];const n=Math.max(6,Math.round(dist/7));for(let i=0;i<=n;i++){const t=i/n,j=i===0||i===n?0:R(-6,6);path.push({x:A.x+dx*t+nx*j,y:A.y+dy*t+ny*j});}};
      add(s,420,(c,p)=>{if(!path.length||Math.random()<.35)mk();const on=Math.floor(p*14)%4!==3;if(!on)return;
        for(let i=1;i<path.length;i++){line(c,path[i-1].x,path[i-1].y,path[i].x,path[i].y,C[1],.55,Math.round(2*K)+1);line(c,path[i-1].x,path[i-1].y,path[i].x,path[i].y,C[3],1,Math.max(1,Math.round(K)));}
        if(Math.random()<.5){const k=path[RI(1,path.length-2)];if(k){line(c,k.x,k.y,k.x+R(-8,8),k.y+R(-8,8),C[2],.8);}}},40);
      add(s,120,(c,p)=>{c.globalAlpha=.25*(1-p);c.fillStyle="#fff8c0";c.fillRect(0,0,s.W,s.H);},40);
      return 440;
    }
    if(sty==="stream"||sty==="flamestream"){
      const fl=sty==="flamestream";
      add(s,620,(c,p)=>{const grow=Math.min(1,p/.35),tail=p>.6?(p-.6)/.4:0,n=Math.ceil(dist);
        for(let i=Math.floor(n*tail);i<=n*grow;i++){const t=i/n,wob=Math.sin(i*.3-p*30)*2*K,x=A.x+dx*t+nx*wob,y=A.y+dy*t+ny*wob,w=Math.round((1.5+t*(fl?2.5:1.2)+Math.sin(i*.2+p*20)*.8)*K);
          for(let k=-w;k<=w;k++){const e=Math.abs(k)/Math.max(1,w);px(c,x+nx*k,y+ny*k,fl?(e<.3?"#fff6c0":e<.6?"#ffd23f":e<.85?"#ff9a1f":"#ff4b1f"):(e<.25?C[3]:e<.8?C[2]:C[1]),fl&&e>.85?.7:1);}}
        for(let j=0;j<(fl?3:2);j++)part(s,{x:A.x+dx*grow*R(.6,1)+R(-3,3),y:A.y+dy*grow*R(.6,1)+R(-3,3),vx:R(-1,1),vy:fl?-R(.4,1.4):-R(.5,1.5),g:fl?0:.15,life:RI(10,18),c:C[RI(2,3)],kind:fl?"flame":"dot",size:RI(1,2)});},40);
      return 580;
    }
    if(sty==="leaves"||sty==="swarm"||sty==="fairy"){
      const n=sty==="swarm"?14:9;
      for(let i=0;i<n;i++){const off=R(-1,1)*A.s*.4,dl=i*45,kind=sty==="leaves"?(i%2?"leaf":"leaf2"):sty==="swarm"?"bug":(i%3?"star":"heart");
        add(s,520,(c,p)=>{const t=ease(p),q=at(t),arc=Math.sin(t*Math.PI)*off,zig=sty==="swarm"?Math.sin(p*30+i)*3:0;
          spr(c,kind,q.x+nx*(arc+zig),q.y+ny*(arc+zig),1,(Math.floor(p*10)+i)%2===0);
          if(sty==="fairy"&&Math.random()<.4)part(s,{x:q.x+nx*arc,y:q.y+ny*arc,life:10,c:C[3],kind:"dot"});},40+dl);}
      return 600+n*20;
    }
    if(sty==="sludge"){
      for(let i=0;i<3;i++)add(s,520,(c,p)=>{const q=at(p),h=Math.sin(p*Math.PI)*A.s*.6;const y=q.y-h;disc(c,q.x,y,3,C[0],1);disc(c,q.x,y,2,C[1],1);px(c,q.x-1,y-1,C[3],1);
        if(Math.random()<.5)part(s,{x:q.x,y,vy:R(.2,.8),g:.1,life:12,c:C[1],kind:"dot"});},i*110);
      return 760;
    }
    if(sty==="quake"){
      const gy=Math.max(A.y,B.y)+A.s*.35;
      add(s,560,(c,p)=>{const k=ease(p),n=Math.ceil(dist*k);for(let i=0;i<n;i++){const t=i/Math.max(1,dist),x=A.x+dx*t,y=gy+(B.y-A.y)*t*.2+Math.sin(i*.9)*1.5;
          px(c,x,y,"#2a1a08",.95,1,2);px(c,x,y-1,C[2],.8);if(i%5===0){line(c,x,y,x+R(-3,3),y+R(2,5),"#2a1a08",.8);}}
        for(let j=0;j<2;j++)part(s,{x:A.x+dx*k+R(-3,3),y:gy,vx:R(-1,1),vy:-R(1,2.6),g:.2,life:RI(12,20),kind:j?"rockB":"rock"});},40);
      return 560;
    }
    if(sty==="blades"){
      for(let i=0;i<3;i++)add(s,420,(c,p)=>{const q=at(ease(p)),r=Math.round((5+i*2)*K);for(let a=-1.1;a<=1.1;a+=.12){const ang=Math.atan2(dy,dx)+a;px(c,q.x+Math.cos(ang)*r,q.y+Math.sin(ang)*r,a>-.3&&a<.3?C[3]:C[2],1);}
        if(Math.random()<.3)part(s,{x:q.x,y:q.y,vx:R(-.6,.6),vy:R(-.3,.6),life:22,kind:"feather"});},i*90);
      return 600;
    }
    if(sty==="rings"||sty==="darkpulse"){
      for(let i=0;i<5;i++)add(s,520,(c,p)=>{const q=at(ease(p)),r=3+p*A.s*.35;ring(c,q.x,q.y,r,r*.7,sty==="darkpulse"?(i%2?"#140c10":"#705848"):C[i%2?2:1],1-p*.5,sty==="darkpulse"?4:0,p*3);},i*70);
      if(sty==="darkpulse")add(s,500,(c,p)=>{c.globalAlpha=.18*Math.sin(p*Math.PI);c.fillStyle="#140818";c.fillRect(0,0,s.W,s.H);});
      return 640;
    }
    if(sty==="rocks"){
      for(let i=0;i<5;i++){const ox=R(-1,1)*B.s*.4;add(s,360,(c,p)=>{const y=B.y-B.s*1.4+(B.s*1.4)*easeIn(p);spr(c,i%2?"rockB":"rock",B.x+ox,y,1);},i*70);}
      return 680;
    }
    if(sty==="wide"){
      const dir=Math.sign(dx)||1,y0=Math.min(A.y,B.y)-A.s*.6,y1=Math.max(A.y,B.y)+A.s*.5;
      add(s,700,(c,p)=>{const x=dir>0?-10+(s.W+20)*ease(p):s.W+10-(s.W+20)*ease(p);
        for(let y=Math.round(y0);y<y1;y++){const w=6+Math.round(Math.sin(y*.3+p*20)*3);for(let k=0;k<w;k++)px(c,x-dir*k,y,k<2?C[3]:k<4?C[2]:C[1],(1-k/w)*.85);}
        if(Math.random()<.9)part(s,{x,y:R(y0,y1),vx:dir*R(.5,1.5),vy:-R(0,1),g:type==="Water"?.08:0,life:16,c:C[RI(1,3)],kind:type==="Rock"||type==="Ground"?"rock":type==="Fire"?"flame":"dot"});});
      return 720;
    }
    return cast(field,{...o,move:"ball"});
  }

  /* ---------- investida física: rastro ---------- */
  function dash(field,o){
    if(RM())return;
    const th=TEMA[o.conv],pixi=!!th,s=get(field),C=pixi?th.PX:col(o.type),A=P(s,o.from),B=P(s,o.to);
    // investida convertida: duas fitas rosa acompanham o corpo
    if(o.conv==="skygallop")return galope(s,A,B);
    if(pixi){const PX=th.PX,CL=th.CL;th.converte(s,A,200);const X=(B.x-A.x)*.6,Y=(B.y-A.y)*.6;add(s,620,(c,p)=>{const f=p>.6?1-(p-.6)/.4:1,g=Math.min(1,p/.45);for(let i=0;i<46;i++){const t=i/46*g;for(const d of [-1,1]){const h=Math.sin(t*13-p*12)*d*A.s*.2;px(c,A.x+X*t,A.y+Y*t+h,d>0?PX[1]:CL,f*(.35+.65*t),3,2);}}if(Math.random()<.8)part(s,{x:A.x+X*g+R(-5,5),y:A.y+Y*g+R(-A.s*.25,A.s*.25),vx:-Math.sign(X)*R(.2,.9),vy:-R(0,.4),life:RI(16,28),kind:DOCE[RI(0,4)]});},120);}
    add(s,420,(c,p)=>{const k=p<.55?p/.55:1-(p-.55)/.45,x=A.x+(B.x-A.x)*.55*k,y=A.y+(B.y-A.y)*.55*k;
      for(let i=0;i<6;i++){const t=i/6;px(c,x-(B.x-A.x)*.08*t+R(-1,1),y+R(-A.s*.25,A.s*.25),C[i%2?2:3],(1-t)*.7*Math.sin(p*Math.PI),3,1);}},80);
  }

  /* ---------- impacto ---------- */
  function impact(field,o){
    if(RM())return;
    const th=TEMA[o.conv],pixi=!!th,s=get(field),type=o.type||"Normal",C=pixi?th.PX:col(type),T=P(s,o.at),big=!!o.big,n=String(o.move||"").toLowerCase();
    const x=T.x,y=T.y,sz=T.s;
    if(o.conv==="skygallop"){spray(s,x,y,big?30:20,["#fff27a","#ffffff","#a4dcff"],{sp:2.8});for(let i=0;i<9;i++){const a=R(0,6.3);part(s,{x,y,vx:Math.cos(a)*1.6,vy:Math.sin(a)*1.4-.4,g:.02,fric:.95,life:RI(24,38),kind:i%2?"pena":"penac"});}add(s,420,(c,p)=>{for(const d of [-1,1])casco(c,x+d*sz*.14,y+d*2,1-p,d+2);ring(c,x,y,4+p*sz*.7,3+p*sz*.42,"#a4dcff",1-p,5,p*5);});}
    if(pixi){const PX=th.PX;th.doce(s,T.x,T.y,big?30:20,big?2.6:2);add(s,560,(c,p)=>{for(let i=0;i<3;i++){const r=(3+p*T.s*(.45+i*.16));ring(c,T.x,T.y,r,r*.75,PX[1+i],1-p,i===1?6:0,p*4*(i%2?1:-1));}});
      if(o.conv==="aerilate")add(s,520,(c,p)=>{const f=p>.6?1-(p-.6)/.4:1;for(let k=0;k<3;k++)for(let i=0;i<34;i++){const t=i/34,a=t*5.2+k*2.09-p*9,q=T.s*.52*t*Math.min(1,p*2.4);px(c,T.x+Math.cos(a)*q,T.y+Math.sin(a)*q*.8,PX[t<.35?3:t<.7?2:1],f*(1-t*.3),2,2);}});
      // coração que cresce no alvo
      else add(s,460,(c,p)=>{const z=T.s*.017*(p<.4?p/.4*1.25:1.25-(p-.4)*.3),f=p>.6?1-(p-.6)/.4:1;for(let y=-14;y<=14;y++)for(let q=-15;q<=15;q++){const u=q/12,v=-y/12+.15,e=(u*u+v*v-1)**3-u*u*v*v*v;if(e<0){const b=(u*u+v*v-.72)**3-u*u*v*v*v>0;px(c,T.x+q*z,T.y+y*z,b?PX[1]:u<-.3&&v>.4?PX[3]:PX[2],f*(b?1:.55),Math.ceil(z),Math.ceil(z));}}});}
    // estrela de impacto
    const KK=Math.max(1,Math.min(2.4,sz/38));
    add(s,big?420:340,(c,p)=>{const r=(5+Math.sqrt(p)*sz*(big?.5:.38));for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.2,l=i%2?r*.55:r;line(c,x+Math.cos(a)*l*.35,y+Math.sin(a)*l*.35,x+Math.cos(a)*l,y+Math.sin(a)*l,i%2?C[2]:C[3],1-p,i%2?1:Math.round(KK));}
      ring(c,x,y,r*.8,r*.6,C[1],.8*(1-p));if(p<.25)disc(c,x,y,(.25-p)*4*sz*.25,C[3],.9);});
    if(o.physical){
      if(/slash|claw|cut|scratch|blade|razor|night slash|x-scissor|fury|swipe|sacred sword|leaf blade|psycho cut|aerial ace|cross|kowtow|ceaseless/.test(n)||type==="Dark"&&!/bite|crunch|fang/.test(n)){
        for(let i=0;i<3;i++)add(s,260,(c,p)=>{const o2=(i-1)*sz*.18,k=Math.min(1,p*2.5);line(c,x-sz*.35+o2,y-sz*.35,x-sz*.35+o2+sz*.7*k,y-sz*.35+sz*.7*k,i===1?C[3]:C[2],1-Math.max(0,p-.5)*2,2);},i*60);
      }else if(/bite|crunch|fang|jaw|chomp/.test(n)){
        add(s,360,(c,p)=>{const k=Math.min(1,p*2.2),gap=sz*.35*(1-k);for(let i=-3;i<=3;i++){const xx=x+i*sz*.08;line(c,xx,y-gap-sz*.12,xx,y-gap,"#ffffff",1-Math.max(0,p-.6)*2.5,1);line(c,xx,y+gap+sz*.12,xx,y+gap,"#ffffff",1-Math.max(0,p-.6)*2.5,1);}});
      }else if(/kick|stomp|knee/.test(n)){spray(s,x,y,10,[C[3],C[2]],{sp:2.2});}
    }
    // sabor por tipo
    const K={
      Fire:()=>{for(let i=0;i<(big?26:16);i++)part(s,{x:x+R(-sz*.25,sz*.25),y:y+R(-sz*.2,sz*.2),vx:R(-.6,.6),vy:-R(.4,1.6),life:RI(14,26),kind:"flame",size:RI(1,2)});for(let i=0;i<4;i++)part(s,{x:x+R(-6,6),y:y-4,vy:-R(.2,.5),life:30,kind:"smoke",c:"#5a4a44",size:2});},
      Water:()=>{spray(s,x,y,big?24:16,[C[3],C[2],C[1]],{sp:2.2,up:1.4,g:.15});part(s,{x,y:y+sz*.3,life:16,kind:"ringp",c:C[3]});},
      Electric:()=>{for(let i=0;i<6;i++)add(s,180,(c,p)=>{let xx=x,yy=y;const a=R(0,6.3);for(let k=0;k<6;k++){const nx2=xx+Math.cos(a)*3+R(-2,2),ny2=yy+Math.sin(a)*3+R(-2,2);line(c,xx,yy,nx2,ny2,k%2?C[3]:C[1],1-p);xx=nx2;yy=ny2;}},i*40);},
      Grass:()=>{for(let i=0;i<10;i++){const a=R(0,6.3),v=R(.5,1.8);part(s,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.6,g:.04,life:RI(18,30),kind:i%2?"leaf":"leaf2"});}},
      Ice:()=>{for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(s,420,(c,p)=>{const r=sz*.3*(p<.5?p*2:1);spr(c,"shard",x+Math.cos(a)*r,y+Math.sin(a)*r*.7,p<.7?1:1-(p-.7)/.3);});}
        add(s,420,(c,p)=>{if(p>.65)spray(s,x,y,2,[C[3],C[2]],{sp:2});});},
      Fighting:()=>{add(s,300,(c,p)=>{ring(c,x,y,4+p*sz*.6,3+p*sz*.4,C[2],1-p,0);ring(c,x,y,2+p*sz*.4,2+p*sz*.25,C[3],1-p,2);});},
      Poison:()=>{for(let i=0;i<10;i++)part(s,{x:x+R(-sz*.3,sz*.3),y:y+R(-sz*.2,sz*.3),vy:-R(.2,.7),life:RI(16,30),kind:"ringp",c:C[RI(1,3)]});spray(s,x,y,10,[C[1],C[2]],{sp:1.5,g:.1});},
      Ground:()=>{for(let i=0;i<8;i++)part(s,{x:x+R(-sz*.3,sz*.3),y:y+sz*.3,vx:R(-1,1),vy:-R(1,2.6),g:.18,life:RI(16,24),kind:i%3?"rock":"rockB"});for(let i=0;i<4;i++)part(s,{x:x+R(-8,8),y:y+sz*.3,vy:-R(.1,.3),life:26,kind:"smoke",c:"#c8a868",size:2});},
      Rock:()=>{for(let i=0;i<8;i++){const a=R(0,6.3),v=R(.6,2);part(s,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,g:.16,life:RI(16,26),kind:i%2?"rock":"rockB"});}},
      Flying:()=>{for(let i=0;i<7;i++){const a=R(0,6.3);part(s,{x,y,vx:Math.cos(a)*1.4,vy:Math.sin(a)*1.4,g:.02,fric:.95,life:RI(20,32),kind:"feather"});}add(s,300,(c,p)=>{for(let i=0;i<3;i++)ring(c,x,y,(3+i*3)+p*12,(2+i*2)+p*6,C[3],(1-p)*.7,3,p*4+i);});},
      Psychic:()=>{add(s,460,(c,p)=>{for(let i=0;i<3;i++){const r=sz*.5*(1-p)+i*3;ring(c,x,y,r,r*.7,C[i===1?2:1],p,0,p*4*(i%2?1:-1));}});},
      Bug:()=>{for(let i=0;i<10;i++){const a=R(0,6.3);part(s,{x,y,vx:Math.cos(a)*1.4,vy:Math.sin(a)*1.4,life:RI(14,22),kind:"bug"});}},
      Ghost:()=>{add(s,520,(c,p)=>{for(let i=0;i<8;i++){const a=i/8*Math.PI*2+p*6,r=sz*.35*(1-p)+2;disc(c,x+Math.cos(a)*r,y+Math.sin(a)*r*.7,1,i%2?C[2]:C[0],1-p);}});},
      Dragon:()=>{spray(s,x,y,big?22:14,[C[1],C[2],"#ff8ae0",C[3]],{sp:2.4});add(s,320,(c,p)=>ring(c,x,y,3+p*sz*.7,2+p*sz*.45,C[2],1-p,4,p*5));},
      Dark:()=>{add(s,360,(c,p)=>{c.globalAlpha=.35*(1-p);c.fillStyle="#140818";disc(c,x,y,sz*.45*(1-p*.5),"#140818",.4*(1-p));});spray(s,x,y,10,[C[2],C[1],"#140c10"],{sp:1.6});},
      Steel:()=>{for(let i=0;i<14;i++){const a=R(0,6.3),v=R(1.2,3);part(s,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.12,life:RI(10,18),c:i%2?"#ffffff":"#ffe27a",kind:"dot"});}},
      Fairy:()=>{for(let i=0;i<10;i++){const a=R(0,6.3),v=R(.4,1.4);part(s,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.4,life:RI(18,30),kind:i%3?"star":"heart"});}},
      Normal:()=>{spray(s,x,y,big?16:10,[C[3],C[2]],{sp:2});}
    };
    (K[type]||K.Normal)();
    if(big)add(s,140,(c,p)=>{c.globalAlpha=.18*(1-p);c.fillStyle=C[3];c.fillRect(0,0,s.W,s.H);});
  }

  /* ---------- golpe de status: coluna de energia ---------- */
  function status(field,o){
    if(RM())return;
    const th=TEMA[o.conv],pixi=!!th,s=get(field),C=pixi?th.PX:col(o.type),A=P(s,o.at);if(pixi){th.converte(s,A,380);th.doce(s,A.x,A.y,12,1.1,.8);}
    add(s,800,(c,p)=>{for(let i=0;i<2;i++){const k=(p+i*.5)%1;ring(c,A.x,A.y+A.s*.4-k*A.s*.9,A.s*.4*(1-k*.4),A.s*.15*(1-k*.4),C[i?2:1],(1-k)*.8,3,p*6);}
      if(Math.random()<.8)part(s,{x:A.x+R(-A.s*.35,A.s*.35),y:A.y+A.s*.4,vy:-R(.6,1.4),life:RI(16,26),c:C[RI(1,3)],kind:o.type==="Fairy"?"star":"dot",size:RI(1,2)});});
  }
  /* entrada do Raikirin: três raios caem, os cascos riscam o chão e as penas descem */
  function raikirin(field,o){
    if(RM())return;const s=get(field),A=P(s,o.at),pe=A.y+A.s*.42;
    for(let k=0;k<3;k++){const dl=k*130,x0=A.x+[-.35,.4,0][k]*A.s,seg=[];let x=x0+R(-14,14);for(let i=0;i<=12;i++){seg.push([i===12?x0:x+=R(-6,6),pe*i/12]);}
      add(s,k===2?460:300,(c,p)=>{const f=p<.5?1:1-(p-.5)*2,g=Math.min(12,Math.ceil(p*40));for(let i=0;i<g;i++){const a=seg[i],b=seg[i+1]||seg[i];line(c,a[0]-1,a[1],b[0]-1,b[1],"#a07800",f*.8,k===2?4:3);line(c,a[0],a[1],b[0],b[1],"#ffd23f",f,k===2?3:2);line(c,a[0],a[1],b[0],b[1],"#ffffff",f,1);if(i%4===2)line(c,a[0],a[1],a[0]+(i%8<4?9:-9),a[1]+8,"#fff27a",f*.8,1);}},dl);
      setTimeout(()=>spray(s,x0,pe,k===2?26:12,["#fff27a","#ffffff","#ffd23f","#a4dcff"],{sp:2.6,up:1,g:.09}),dl+90);}
    add(s,170,(c,p)=>{c.globalAlpha=.4*(1-p);c.fillStyle="#fffbe0";c.fillRect(0,0,s.W,s.H);},270);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2,x=A.x+Math.cos(a)*A.s*.55,y=pe+Math.sin(a)*A.s*.15;add(s,560,(c,p)=>casco(c,x,y,p<.5?1:2-p*2,i),380+i*45);}
    add(s,620,(c,p)=>{for(let i=0;i<3;i++)ring(c,A.x,pe,6+p*A.s*(.6+i*.2),2+p*A.s*(.16+i*.05),["#ffffff","#ffd23f","#a4dcff"][i],1-p,i?6:0,p*5);},300);
    for(let i=0;i<14;i++)setTimeout(()=>part(s,{x:A.x+R(-A.s*.7,A.s*.7),y:A.y-A.s*R(.3,.8),vx:R(-.5,.5),vy:R(.2,.5),g:.008,fric:.985,life:RI(44,70),kind:["pena","penac","feather"][i%3]}),260+i*35);
  }
  /* Zero to Hero: 36 quadros desenhados (scripts/build-tornado.py). A folha tem três camadas: fundo, que fica
     atrás do Pokémon; água, na frente; e brilhos, por cima da silhueta que gira dentro do tornado. */
  const TORN={g:{e:1,w:150,h:132},p:{e:.62,w:94,h:82}},TN=36,TFPS=14;
  const foto=(src)=>{const im=new Image();im.src=src;return im;};
  function preparaHeroi(){for(const k in TORN)TORN[k].im=TORN[k].im||foto(`assets/webp/fx/tornado-${k}.webp?v=1`);}
  function sombraDe(im,alt){
    if(!im?.naturalWidth)return null;const k=alt/im.naturalHeight,c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.round(alt);
    const x=c.getContext("2d");x.drawImage(im,0,0,c.width,c.height);x.globalCompositeOperation="source-in";x.fillStyle="#0a1f4a";x.fillRect(0,0,c.width,c.height);return c;}
  function heroi(field,o){
    if(RM())return;preparaHeroi();const s=get(field),A=P(s,o.at),q=s.W<240||A.s<56?TORN.p:TORN.g,im=q.im,x0=Math.round(A.x-q.w/2),y0=Math.round(A.y+A.s*.42-(q.h-13*q.e)+3*q.e);
    const t=document.createElement("canvas");t.className="afx8 afx8-tras";t.setAttribute("aria-hidden","true");t.width=s.W;t.height=s.H;field.appendChild(t);const tc=t.getContext("2d");
    const F=[foto(o.de),foto(o.para)],S=[];
    const linha=(c,i,l)=>{if(im.naturalWidth)c.drawImage(im,i*q.w,l*q.h,q.w,q.h,x0,y0,q.w,q.h);};
    add(s,TN/TFPS*1000,(c,p)=>{const i=Math.min(TN-1,Math.floor(p*TN));tc.clearRect(0,0,t.width,t.height);linha(tc,i,0);linha(c,i,1);
      if(i>12&&i<25){const n=i<19?0:1;S[n]=S[n]||sombraDe(F[n],q.e*58);const g=S[n],gira=Math.cos((i-12)*1.25);if(g){const w=Math.max(3,Math.round(g.width*Math.abs(gira))),y=y0+q.h-(28+2*(i%3))*q.e-g.height;
        c.save();c.globalAlpha=.8;c.imageSmoothingEnabled=false;c.translate(x0+q.w/2,0);if(gira<0)c.scale(-1,1);c.drawImage(g,Math.round(-w/2),Math.round(y),w,g.height);c.restore();}}
      linha(c,i,2);});
    add(s,160,(c,p)=>{c.globalAlpha=.55*(1-p);c.fillStyle="#eafaff";c.fillRect(0,0,s.W,s.H);},25/TFPS*1000);
    setTimeout(()=>t.remove(),TN/TFPS*1000+80);
  }
  heroi.prepara=preparaHeroi;
  /* Sundella: folhas desenhadas em scripts/build-sundella-fx.py, duas camadas (atrás e na frente do Pokémon) */
  const SUN={contempt:{},escape:{},ferrao:{},toxina:{}},SC={g:{e:1,w:140,h:136},m:{e:.8,w:112,h:109},p:{e:.62,w:87,h:84}},ALTO={ferrao:1,toxina:1};
  function preparaSundella(){for(const n in SUN)for(const k in SC)if(k!=="m"||ALTO[n])SUN[n][k]=SUN[n][k]||foto(`assets/webp/fx/${n}-${k}.webp?v=1`);}
  function folha(field,s,nome,at,ini,fim,ms,delay=0){
    const A=P(s,at),cabe=k=>A.y+A.s*.42-119*SC[k].e>=-3,k=s.W<240||A.s<56?"p":!ALTO[nome]||cabe("g")?"g":cabe("m")?"m":"p",q=SC[k],im=SUN[nome][k],n=Math.abs(fim-ini)+1,x0=Math.round(A.x-q.w/2),y0=Math.round(A.y+A.s*.42-122*q.e+3*q.e);
    const t=document.createElement("canvas");t.className="afx8 afx8-tras";t.setAttribute("aria-hidden","true");t.width=s.W;t.height=s.H;field.appendChild(t);const tc=t.getContext("2d");
    add(s,ms,(c,p)=>{const i=ini+Math.sign(fim-ini||1)*Math.min(n-1,Math.floor(p*n));tc.clearRect(0,0,t.width,t.height);if(!im.naturalWidth)return;tc.drawImage(im,i*q.w,0,q.w,q.h,x0,y0,q.w,q.h);c.globalAlpha=1;c.drawImage(im,i*q.w,q.h,q.w,q.h,x0,y0,q.w,q.h);},delay);
    setTimeout(()=>t.remove(),delay+ms+60);
  }
  /* a fita de creme corre em onda de quem usa até o alvo, em passos de 14 quadros por segundo */
  function fitaCreme(s,A,B,dur){
    const L=["#3d1030","#ffffff","#ffd6e6","#ff9fc4","#ff9fc4","#ffefb4","#f7cc62","#c8ecff","#7cc4f0","#e85a94","#3d1030"],dx=B.x-A.x,dy=B.y+B.s*.36-A.y,D=Math.hypot(dx,dy)||1,N=Math.ceil(D*1.8),F=Math.round(dur/70),al=Math.max(.6,Math.min(1.5,A.s/52));
    add(s,dur,(c,p)=>{const f=Math.floor(p*F)/(F-1),g=Math.min(1,f*1.5),z=Math.max(0,f*1.5-.5);
      for(let i=Math.floor(N*z);i<=N*g;i++){const t=i/N,pt=Math.min(1,(t-z)*7,(g-t)*9),h=Math.sin(t*9-f*7)*A.s*.13*Math.sin(t*Math.PI),x=A.x+dx*t,y=A.y+dy*t-Math.sin(t*Math.PI)*A.s*.42+h,k=Math.max(1,Math.round(L.length*al*pt*(.55+.45*Math.abs(Math.cos(t*9-f*7)))));
        const e=t+.01,vx=dx*.01,vy=dy*.01-(Math.sin(e*Math.PI)-Math.sin(t*Math.PI))*A.s*.42+(Math.sin(e*9-f*7)*Math.sin(e*Math.PI)-Math.sin(t*9-f*7)*Math.sin(t*Math.PI))*A.s*.13,vl=Math.hypot(vx,vy)||1,sg=vx<0?-1:1;for(let j=0;j<k;j++)px(c,x-vy/vl*sg*(j-k/2),y+vx/vl*sg*(j-k/2),L[k<3?3:Math.min(L.length-1,Math.floor(j/(k-1)*(L.length-1)))],1,2,2);}
      const u=g,x=A.x+dx*u,y=A.y+dy*u-Math.sin(u*Math.PI)*A.s*.42;if(g<1&&Math.random()<.8)part(s,{x:x+R(-4,4),y:y+R(-5,5),vx:R(-.4,.4),vy:-R(.1,.6),life:RI(14,26),c:["#ffffff","#ffefb4","#c8ecff","#ffd6e6"][RI(0,3)],kind:"dot",size:RI(1,2)});});
  }
  function contempt(field,o){
    if(RM())return 300;preparaSundella();const s=get(field),A=P(s,o.from),B=P(s,o.to);
    for(let i=0;i<9;i++){const a=i/9*6.28;part(s,{x:A.x+Math.cos(a)*A.s*.42,y:A.y+Math.sin(a)*A.s*.42,vx:-Math.cos(a)*A.s*.02,vy:-Math.sin(a)*A.s*.02,life:18,kind:"star"});}
    fitaCreme(s,A,B,560);if(o.erra)return 760;
    folha(field,s,"contempt",o.to,0,o.barra?7:29,o.barra?520:2070,470);if(o.barra)return 1000;
    add(s,120,(c,p)=>{c.globalAlpha=.35*(1-p);c.fillStyle="#ffe6f2";c.fillRect(0,0,s.W,s.H);},470+16*69);
    return 2300;
  }
  contempt.estouro=470+16*69;
  /* Sweet Escape: "guarda" quando ela deixa o presente, "entrega" quando o próximo chega, "entra" na chegada dela */
  function escape(field,o){
    if(RM())return 0;preparaSundella();const s=get(field);
    if(o.parte==="entra"){folha(field,s,"contempt",o.at,7,0,560);return 600;}
    if(o.parte==="guarda"){folha(field,s,"escape",o.at,0,15,1120);return 1200;}
    folha(field,s,"escape",o.at,16,39,1700);return 1500;
  }
  escape.prepara=preparaSundella;
  /* Tyrant Stinger (folhas de scripts/build-skordragon-fx.py): a cauda sai do chão atrás do alvo e crava no quadro 13;
     quem já estava com Toxic leva depois o estouro de farpas */
  const FQ=66;
  function ferrao(field,o){
    if(RM())return 300;preparaSundella();const s=get(field);
    if(o.erra){folha(field,s,"ferrao",o.to,0,12,13*FQ);folha(field,s,"ferrao",o.to,11,1,11*FQ,13*FQ);return 13*FQ;}
    folha(field,s,"ferrao",o.to,0,29,30*FQ);
    add(s,130,(c,p)=>{c.globalAlpha=.32*(1-p);c.fillStyle="#f6c0f0";c.fillRect(0,0,s.W,s.H);},13*FQ);
    return 13*FQ;
  }
  function toxina(field,o){if(RM())return 0;preparaSundella();folha(field,get(field),"toxina",o.at,0,19,20*FQ,3*FQ);return 23*FQ;}
  toxina.estouro=9*FQ;
  window.hhAttackFx={kit:{get,P,add,part,spray,px,disc,ring,line,spr,R,RI},ferrao,toxina,contempt,escape,heroi,raikirin,cast,impact,dash,status,styleOf};
})();
