/* ============================================================
   V8 — Vida nos mapas da Exploração: uma folha de 480×300 pixels por cima da
   arte. Fumaça, lava correndo, redemoinhos, campo de força, barcos, dragões e a
   luz que percorre a Rota do Dragão. Alguns lugares reagem ao toque.
   hhMapLife.mount(vaga, mapa, known) troca a vaga pela folha viva.
   ============================================================ */
(function(){
  "use strict";
  const W=480,H=300,D=window.hhMapLifeData||{lava:[],route:[],boats:{}};
  const cv=document.createElement("canvas");cv.width=W;cv.height=H;cv.className="ex11-life";cv.setAttribute("aria-hidden","true");
  const g=cv.getContext("2d");
  const sheet=new Image();sheet.src="assets/explore/life.png?v=20261223q1";
  const S={boat:i=>[i*18,0,17,17],dragon:f=>[f?84:56,0,26,22],serpent:[0,24,43,17]};
  const lite=()=>document.documentElement.classList.contains("hh-lite")||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  let map="",known=()=>true,raf=0,last=0,t=0,parts=[],smoke=[],fx=[],shake=0,acc=0;
  const rnd=(a,b)=>a+Math.random()*(b-a),px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
  function spr(r,x,y,flip){if(!sheet.complete||!sheet.naturalWidth)return;x=Math.round(x);y=Math.round(y);if(flip){g.save();g.translate(x+r[2],y);g.scale(-1,1);g.drawImage(sheet,...r,0,0,r[2],r[3]);g.restore();}else g.drawImage(sheet,...r,x,y,r[2],r[3]);}
  function disc(x,y,r,c){g.fillStyle=c;x=Math.round(x);y=Math.round(y);for(let j=-Math.floor(r);j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j));g.fillRect(x-w,y+j,w*2+1,1);}}
  function puff(x,y,r,a){const k=Math.max(0,1-a),C=a<.12?["#ff8a3c","#ffc060"]:a<.3?["#4c4450","#7a6c78"]:["#7c7684","#aaa4b0"];g.globalAlpha=Math.min(1,k*1.5);disc(x,y,r,C[0]);disc(x-r*.25,y-r*.28,r*.66,C[1]);if(a>.25)disc(x-r*.35,y-r*.4,r*.3,"#cfcad4");g.globalAlpha=1;}
  function emit(n,x,y,o){for(let i=0;i<n;i++)parts.push({x:x+rnd(-(o.sx||0),o.sx||0),y:y+rnd(-(o.sy||0),o.sy||0),vx:rnd(-o.v,o.v),vy:-rnd(o.up*.4,o.up),g:o.g??40,l:0,life:rnd(.6,1.5)*(o.life||1),c:o.c[i%o.c.length],s:o.s||1});}
  const later=(ms,fn)=>fx.push({t:0,ms,fn});

  /* ---------- Elysius ---------- */
  const DR=[{cx:352,cy:42,rx:74,ry:16,s:.32,p:0},{cx:428,cy:104,rx:46,ry:20,s:-.42,p:2,k:"aelora"},{cx:236,cy:62,rx:60,ry:18,s:.24,p:4}];
  const okRoute=p=>!(p[0]>392&&!known("aelora"))&&!(p[0]>334&&p[1]<206&&!known("frostrine"));
  function elysius(){
    boats("elysius");
    spr(S.serpent,58+Math.sin(t*.25)*16,34+Math.round(Math.sin(t*1.6)*1.4),Math.cos(t*.25)>0);
    const R=D.route.filter(okRoute);
    if(R.length>4)for(let q=0;q<2;q++){const u=(t*5+q*R.length/2)%R.length;for(let k=0;k<5;k++){const p=R[Math.floor(u-k)];if(!p)continue;if(!k){g.globalAlpha=.5;disc(p[0]+.5,p[1]+.5,3,"#ffe98a");g.globalAlpha=1;}px(p[0],p[1],2,2,["#ffffff","#fff6b8","#ffe680","#ffc84a","#f0a030"][k]);}}
    water(310,139,186,5);water(290,246,261,2);water(332,246,261,2);water(90,180,190,2);water(116,180,190,2);
    if(known("aelora"))for(const [x,a,b] of [[388,60,100],[401,62,124],[437,62,112],[452,60,94]])water(x,a,b,2);
    if(Math.sin(t*1.8)>.2){g.globalAlpha=.5;disc(212,238,4,"#fff2a8");g.globalAlpha=1;px(210,237,4,2,"#ffffff");}
    for(let i=0;i<4;i++){const k=(t*.35+i/4)%1,x=218+((i*7)%12)-3;g.globalAlpha=1-k;px(x+Math.sin(t*2+i)*2,218-k*20,1,1,i%2?"#d8b0ff":"#ffffff");g.globalAlpha=1;}
    if(Math.random()<.10)parts.push({x:rnd(64,140),y:rnd(110,136),vx:rnd(3,9),vy:rnd(5,9),g:0,l:0,life:4,c:Math.random()<.5?"#8edc68":"#ffe88c",s:1,sway:1});
    if(known("frostrine")&&Math.random()<.35)parts.push({x:rnd(288,392),y:rnd(66,100),vx:rnd(-7,-2),vy:rnd(7,13),g:0,l:0,life:4.5,c:"#ffffff",s:1,sway:1});
    flying();
  }
  function flying(){for(const d of DR){if(d.k&&!known(d.k))continue;const a=t*d.s+d.p,x=d.cx+Math.cos(a)*d.rx,y=d.cy+Math.sin(a*2)*d.ry;if(!known("aelora")&&x>366)continue;spr(S.dragon(Math.floor(t*5+d.p)%2),x-13,y-11,(-Math.sin(a)*d.s)>0);}}
  function water(x,a,b,w){for(let i=0;i<Math.ceil((b-a)/9);i++){const y=a+((t*26+i*9+x%5)%(b-a));px(x+(i*3)%w,y,1,3,"#ffffff");}if(Math.random()<.3)px(x-1+rnd(0,w+1),b-1,1,1,"#ffffff");}
  function boats(m){(D.boats[m]||[]).forEach(([x,y,c],i)=>{const a=t*(.12+i*.013)+i*1.7,dx=Math.sin(a)*(m==="elysius"&&i<2?3:7);spr(S.boat(c),x+dx,y+Math.round(Math.sin(t*1.4+i)*.8),Math.cos(a)<0);});}

  /* ---------- Terras de Typhon ---------- */
  const DEV=[{x:150,y:102,r:52,s:.16,h:20},{x:28,y:246,r:18,s:-.21,h:16},{x:442,y:236,r:22,s:.18,h:17},{x:206,y:292,r:90,s:.1,h:18}];
  function typhon(dt){
    boats("typhon");
    if(known("typhon")){
      for(const L of D.lava)for(let i=0;i<L.length;i++){const u=(i-t*9)%13;const v=u<0?u+13:u;if(v<3){const p=L[i];px(p[0]-(v<1?1:0),p[1],v<1?2:1,2,v<1?"#ffffff":v<2?"#fff6b0":"#ffd84a");}}
      for(let i=0;i<9;i++){const a=t*.5+i*.7,q=.35+((i*37)%60)/100;px(240+Math.cos(a)*20*q,71+Math.sin(a)*5.4*q,3,1,i%2?"#ffffff":"#ff9a2a");}
      if(Math.random()<.18)parts.push({x:240+rnd(-16,16),y:70,vx:rnd(-9,9),vy:-rnd(18,46),g:46,l:0,life:rnd(.7,1.4),c:["#ffd84a","#ff9a2a","#f0541c"][Math.random()*3|0],s:1});
      for(const [x,y] of [[180,272],[258,272],[323,271]])if(Math.random()<.03)emit(4,x+rnd(-6,6),y,{v:10,up:22,g:60,c:["#ffd84a","#ff9a2a"],life:.6});
      acc+=dt;if(acc>.22){acc=0;smoke.push({x:240+rnd(-8,8),y:66,r:rnd(3.5,5),l:0,vx:rnd(5,10),vy:rnd(9,13)});if(Math.random()<.5)smoke.push({x:345,y:243,r:1.4,l:.35,vx:4,vy:7,sm:1});if(Math.random()<.5)smoke.push({x:415,y:223,r:1.4,l:.35,vx:4,vy:7,sm:1});}
      for(const [x,y] of [[355,199],[331,220],[380,220]]){const f=Math.floor(t*8+x)%3;px(x,y-1-f,1,2+f,"#ffd84a");px(x+(f-1),y-2-f,1,1,"#fff6b0");}
    }
    if(known("lethe"))for(let i=0;i<3;i++)if(Math.sin(t*1.3+i*2)>.3)px(62+i*8,199+(i%2)*3,4,1,"#ffffff");
    for(const d of DEV){const x=d.x+Math.sin(t*d.s+d.y)*d.r;for(let j=0;j<d.h;j++){const w=1+j*.42,ox=Math.sin(t*9-j*.55)*w*.55;g.globalAlpha=.78-j/d.h*.35;px(x+ox-w/2,d.y-j,Math.max(1,w),1,j%3?"#fff2c6":"#d8a860");}g.globalAlpha=.6;px(x-4+Math.sin(t*12)*2,d.y+1,8,1,"#fff6d6");g.globalAlpha=1;}
    for(let i=0;i<9;i++){const y=[96,112,150,176,232,248,276,288,294][i],x=(t*(46+i*5)+i*83)%(W+60)-40;if(x>90&&x<370&&y<270)continue;g.globalAlpha=.55;px(x,y+Math.sin(t+i)*2,12+i%3*5,1,"#fff8dc");g.globalAlpha=1;}
    if(known("neoastra"))neo();
  }
  function dome(k,c,al,w=1){g.globalAlpha=al;g.fillStyle=c;for(let a=0;a<=180;a+=1.2){const co=Math.cos(a*Math.PI/180),si=Math.sin(a*Math.PI/180),q=Math.pow(Math.pow(Math.abs(co),2.5)+Math.pow(si,2.5),-.4)*k,x=402+co*q*77,y=114-si*q*111.5;if(y<106)g.fillRect(Math.round(x),Math.round(y),w,w);}g.globalAlpha=1;}
  function neo(){
    const k=(t*.28)%1,sx=326+k*152;for(let y=8;y<104;y+=1){const x=sx+(104-y)*.25;if(Math.pow(Math.abs((x-402)/77),2.5)+Math.pow((114-y)/111.5,2.5)<.93){g.globalAlpha=.20;px(x,y,5,1,"#d8faff");g.globalAlpha=1;}}
    dome(1,"#ffffff",.30+.30*Math.sin(t*2.2),1);
    for(let i=0;i<22;i++){const x=332+(i*53)%140,y=60+(i*29)%38;if(Math.sin(t*3+i*1.9)>.75)px(x,y,1,1,["#54f0ff","#ff5cc8","#ffe04a","#ffffff"][i%4]);}
    for(let i=0;i<4;i++){const u=((t*.07*(i%2?1:-1)+i*.27)%1+1)%1,x=342+u*120,y=[30,46,58,24][i];if(Math.abs(x-402)<66-(60-y)*.35){px(x,y,3,1,"#ffffff");px(x+(i%2?-1:3),y,1,1,i%2?"#ff5cc8":"#54f0ff");}}
    if((t*.45)%1<.10){g.fillStyle="#fff27a";let x=402,y=20;for(let j=0;j<9;j++){const nx=x+rnd(-7,7);g.fillRect(Math.round(Math.min(x,nx)),y,Math.max(1,Math.abs(Math.round(nx-x))),1);x=nx;g.fillRect(Math.round(x),y,1,3);y+=3;}g.globalAlpha=.35;disc(402,13,10,"#ffffff");g.globalAlpha=1;}
  }

  /* ---------- toque ---------- */
  const SPOTS={
    typhon:[
      {k:"typhon",x:240,y:120,r:62,f(){shake=1;sfx("error");emit(60,240,68,{sx:14,v:62,up:130,g:120,c:["#fff6b0","#ffd84a","#ff9a2a","#f0541c"],s:2,life:1.5});for(let i=0;i<14;i++)later(i*50,()=>smoke.push({x:240+rnd(-12,12),y:66,r:rnd(5,9),l:0,vx:rnd(-6,16),vy:rnd(16,30)}));}},
      {k:"neoastra",x:402,y:58,r:62,f(x,y){sfx("page");for(let i=0;i<3;i++)fx.push({t:-i*160,ms:700,draw:q=>{g.globalAlpha=1-q;g.fillStyle="#d8faff";for(let a=0;a<360;a+=4){const X=x+Math.cos(a/57.3)*q*46,Y=y+Math.sin(a/57.3)*q*46;if(Math.pow(Math.abs((X-402)/77),2.5)+Math.pow(Math.max(0,114-Y)/111.5,2.5)<1&&Y<106)g.fillRect(Math.round(X),Math.round(Y),1,1);}g.globalAlpha=1;}});}},
      {k:"lethe",x:72,y:200,r:22,f(x,y){sfx("select");emit(16,x,y,{v:20,up:46,g:120,c:["#ffffff","#83c9ee","#5fb4ea"]});}}],
    elysius:[
      {k:"sylphora",x:104,y:122,r:48,f(x,y){sfx("select");emit(34,x,y,{sx:16,sy:8,v:26,up:14,g:26,c:["#8edc68","#5cb44c","#ffe88c"],life:1.8});}},
      {x:222,y:204,r:16,f(){sfx("select");emit(22,222,204,{sx:8,sy:10,v:26,up:40,g:40,c:["#ffffff","#d8b0ff","#ffe98a"]});}},
      {k:"altamuralha",x:312,y:214,r:34,f(){sfx("select");emit(26,312,140,{sx:3,v:30,up:44,g:60,c:["#dc4a44","#ffd45c","#ffffff"],life:1.3});}},
      {k:"frostrine",x:352,y:112,r:36,f(x,y){sfx("page");emit(36,x,y,{sx:12,v:34,up:36,g:34,c:["#ffffff","#cdeffc","#94d3f2"],life:1.5});}},
      {k:"aelora",x:422,y:28,r:34,f(){sfx("page");emit(36,422,24,{sx:18,sy:10,v:26,up:34,g:12,c:["#ffe98a","#ffffff","#ffd45c"],life:1.6});}}]
  };
  cv.addEventListener("click",e=>{
    const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
    const s=(SPOTS[map]||[]).find(o=>Math.hypot(x-o.x,y-o.y)<o.r);
    if(s&&s.k&&!known(s.k))return;
    if(s)s.f(x,y);else emit(8,x,y,{v:14,up:20,g:50,c:map==="typhon"&&y>62?["#fff2c6","#e6bf72"]:["#d8f4fb","#ffffff"],life:.6});
    go();
  });

  /* ---------- quadro ---------- */
  function frame(dt){
    t+=dt;g.clearRect(0,0,W,H);
    map==="typhon"?typhon(dt):elysius();
    for(const s of smoke){s.l+=dt/(s.sm?2.4:5.2);s.x+=s.vx*dt*(1+s.l);s.y-=s.vy*dt*(1-s.l*.45);s.r+=dt*(s.sm?.8:2.1);}
    smoke=smoke.filter(s=>s.l<1);smoke.sort((a,b)=>b.l-a.l).forEach(s=>puff(s.x,s.y,s.r,s.l));
    for(const p of parts){p.l+=dt;p.vy+=p.g*dt;p.x+=(p.vx+(p.sway?Math.sin(t*3+p.y*.2)*6:0))*dt;p.y+=p.vy*dt;g.globalAlpha=Math.min(1,(p.life-p.l)*2.5);px(p.x,p.y,p.s,p.s,p.c);}g.globalAlpha=1;
    parts=parts.filter(p=>p.l<p.life).slice(-260);
    for(const f of fx){f.t+=dt*1000;if(f.draw&&f.t>0)f.draw(Math.min(1,f.t/f.ms));else if(f.fn&&f.t>=f.ms){f.fn();f.fn=null;}}fx=fx.filter(f=>f.draw?f.t<f.ms:f.fn);
    shake=Math.max(0,shake-dt*1.4);const box=cv.parentElement;if(box){const im=box.querySelector("img");if(im)im.style.transform=shake?`translate(${rnd(-1,1)*shake*4}px,${rnd(-1,1)*shake*3}px)`:"";}
  }
  function loop(now){
    raf=0;if(!cv.isConnected){last=0;return;}
    if(cv.offsetParent!==null&&!document.hidden){if(!last)last=now;const dt=(now-last)/1000;if(dt>=.055){last=now;frame(Math.min(.12,dt));}}else last=0;
    if(!lite()||parts.length||fx.length)go();
  }
  const go=()=>{if(!raf)raf=requestAnimationFrame(loop);};
  document.addEventListener("visibilitychange",go);
  window.hhMapLife={mount(slot,id,k){if(!slot)return;known=k||known;if(id!==map){map=id;parts=[];smoke=[];fx=[];if(id==="typhon")for(let i=0;i<22;i++)smoke.push({x:240+i*4+rnd(-5,5),y:64-i*2.6,r:4+i*.45,l:i/24,vx:8,vy:11});}slot.replaceWith(cv);last=0;if(lite()){t=2;frame(.01);}go();},canvas:cv};
  sheet.onload=()=>{if(lite()&&map)frame(.01);};
})();
