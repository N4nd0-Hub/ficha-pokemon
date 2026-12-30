/* ============================================================
   V8 — Cena da captura (minigame), usada na aba Batalha e na Exploração.
   Segure para mirar, solte para arremessar. O Pokémon se move, então é
   preciso mirar aonde ele VAI estar. A distância entre a bola e o centro
   dele, na hora em que ela chega, vira o d100 do arremesso:
     centro = 1 · borda do círculo verde = alvo do arremesso · longe = 100.
   A cena não decide regra nenhuma: quem usa devolve, em onThrow(roll),
   { hit, crit, target, cap:{auto,roll,nac,ok} } e ela só encena.
   ============================================================ */
(function(root){
  "use strict";
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;

  /* ---------- parte pura (testada em tests/capture-scene.test.cjs) ---------- */
  const STILL={sleep:1,freeze:1,fainted:1};
  const MULT={calm:1,easy:1.35,alert:.65};
  /* tremor da mão, em fração do raio: firma em 0,9 s, segura até 2,4 s e cansa */
  function spreadAt(sec){
    if(sec<.9)return lerp(.34,.035,1-Math.pow(1-sec/.9,2));
    if(sec<2.4)return .035;
    return Math.min(.3,.035+(sec-2.4)*.12);
  }
  const rollFrom=(dist,R,mult=1)=>clamp(Math.ceil(dist/(R*mult)*100),1,100);
  /* vai e vem do Pokémon. x e y em frações: x de −1 a 1, y de 0 (chão) a 1 (pulo) */
  class Wild{
    constructor({target=50,status="none",hp=100,rnd=Math.random}={}){this.rnd=rnd;this.x=0;this.y=0;this.ph=rnd()*6;this.t=0;this.hop=0;this.dir=1;this.mood="calm";this.left=1.6+rnd()*1.4;this.pace=1;this.set({target,status,hp});}
    set({target=50,status="none",hp=100}){this.target=target;this.status=hp<=0?"fainted":status;this.speed=(.85+(100-target)*.012)*(hp>0&&hp<=25?.75:1)*(status==="paralysis"?.5:1);if(STILL[this.status]){this.mood="calm";}}
    get still(){return !!STILL[this.status];}
    get mult(){return this.still?1:MULT[this.mood];}
    step(dt){
      this.t+=dt;
      if(this.still){this.x+=(0-this.x)*Math.min(1,dt*4);this.y=0;this.hop=0;return;}
      this.left-=dt;
      if(this.left<=0){
        if(this.mood==="calm"){this.mood=this.rnd()<.6?"easy":"alert";this.left=this.mood==="easy"?1.15:.95;}
        else{this.mood="calm";this.left=1.7+this.rnd()*1.7;}
      }
      const want=this.mood==="easy"?.12:this.mood==="alert"?1.45:1;
      this.pace+=(want-this.pace)*Math.min(1,dt*6);
      const jerk=this.status==="paralysis"?(Math.sin(this.t*5)>.1?1.5:.15):1;
      const px=this.x;
      this.ph+=dt*this.speed*this.pace*jerk;
      this.x=Math.sin(this.ph)*.72+Math.sin(this.ph*2.3+1)*.28*(this.status==="confusion"?1.8:1);
      this.x=clamp(this.x,-1,1);
      if(Math.abs(this.x-px)>1e-4)this.dir=this.x>px?1:-1;
      this.hop+=dt*(2.1+this.speed)*this.pace;this.y=Math.abs(Math.sin(this.hop*1.6))*(this.mood==="easy"?.1:this.mood==="alert"?.9:.45);
    }
  }
  /* quantas vezes a bola balança: a força sobe até o número sorteado */
  const shakesFor=c=>c.ok?3:c.roll-c.nac<=10?3:c.roll-c.nac<=25?2:1;
  const core={spreadAt,rollFrom,Wild,shakesFor,MULT};
  if(typeof module!=="undefined"&&module.exports){module.exports=core;return;}

  /* ---------- imagens ---------- */
  const imgs=new Map();
  function img(src){if(!src)return null;let i=imgs.get(src);if(!i){i=new Image();i.decoding="async";i.src=src;imgs.set(src,i);}return i.complete&&i.naturalWidth?i:null;}
  const ballSrc=slug=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(slug||"poke-ball")}.png`;
  const arena=(id,p="")=>`assets/arenas/${id}${p}.png`;
  const SCENES=[["standard","Campo"],["forest","Floresta"],["cave","Caverna"],["water","Lago"],["ocean","Mar"],["mountain","Montanha"],["desert","Deserto"],["volcanic","Vulcão"],["sky","Céu"],["night","Noite"],["rain","Chuva"],["city","Cidade"],["temple","Templo"]];
  const okScene=id=>SCENES.some(s=>s[0]===id)?id:"standard";
  const AMB={forest:["#9be07a",1],night:["#fff2a0",.5],cave:["#a8c8ff",.4],volcanic:["#ff9a3c",-1],water:["#e8fbff",-.6],ocean:["#e8fbff",-.6],rain:["#bfe4ff",9],temple:["#ffe9a0",-.4],desert:["#ffe7b0",.3],standard:["#fff6c8",.5],mountain:["#ffffff",.6],sky:["#ffffff",.5],city:["#fff2a0",.3]};
  const lite=()=>document.documentElement.classList.contains("hh-lite")||!!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const sfx=n=>{try{root.hhClassicSfx?.[n]?.();}catch(e){}};
  const tints=new Map();
  function tint(im,col){
    const k=im.src.length+im.src.slice(-60)+col;if(tints.has(k))return tints.get(k);
    const s=Math.min(1,220/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");
    c.width=Math.max(1,im.naturalWidth*s|0);c.height=Math.max(1,im.naturalHeight*s|0);
    const g=c.getContext("2d");g.drawImage(im,0,0,c.width,c.height);g.globalCompositeOperation="source-in";g.fillStyle=col;g.fillRect(0,0,c.width,c.height);
    if(tints.size>24)tints.clear();tints.set(k,c);return c;
  }
  /* moita para o Pokémon que ainda não tem imagem */
  let bushCv=null;
  function bush(){
    if(bushCv)return bushCv;const c=document.createElement("canvas");c.width=48;c.height=40;const g=c.getContext("2d");
    const blob=(x,y,r,col)=>{g.fillStyle=col;for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j));g.fillRect(x-w,y+j,w*2+1,1);}};
    for(const [x,y,r] of [[12,27,11],[35,27,11],[24,18,14],[24,29,11]])blob(x,y,r,"#1d4a2c");
    for(const [x,y,r] of [[12,26,9],[35,26,9],[24,17,12],[24,28,10]])blob(x,y,r,"#3a8a46");
    for(const [x,y,r] of [[10,22,4],[33,22,4],[20,11,6]])blob(x,y,r,"#63b85a");
    g.fillStyle="#8fdc74";for(const [x,y] of [[8,20],[11,19],[18,8],[22,7],[31,20],[35,19],[27,24],[15,30],[40,30]])g.fillRect(x,y,2,1);
    g.fillStyle="#10261a";g.fillRect(16,20,16,7);g.fillStyle="#ffe46b";g.fillRect(18,22,4,3);g.fillRect(26,22,4,3);g.fillStyle="#1d1922";g.fillRect(20,22,1,3);g.fillRect(28,22,1,3);
    return bushCv=c;
  }

  function create(opts){
    const el=document.createElement("div");el.className="cx";
    el.innerHTML=`<canvas class="cx-cv" tabindex="0" role="application" aria-label="Minigame de captura. Segure para mirar e solte para arremessar. No teclado: setas movem a mira, segure Espaço e solte."></canvas>
      <div class="cx-plate"><b></b><span></span><i class="cx-hp"><i></i></i></div>
      <div class="cx-odds"><span class="t"><small>Arremesso</small><b></b></span><span class="c"><small>Captura</small><b></b></span></div>
      <div class="cx-rolls" aria-live="polite"></div>
      <div class="cx-grip" hidden><small>Força</small><div><i class="z"></i><i class="v"></i></div><b></b></div>
      <div class="cx-banner" hidden></div><div class="cx-hint"><span></span></div>`;
    const q=s=>el.querySelector(s),cv=q(".cx-cv"),g=cv.getContext("2d");
    const S={scene:"standard",img:"",name:"",level:1,rarity:"common",rarityLabel:"",hp:100,status:"none",statusLabel:"",ball:"poke-ball",hasBall:true,target:50,crit:10,nac:"",dice:false};
    let W=600,H=300,raf=0,last=0,busy=false,aim=null,done=false,dead=false,time=0,shakeCam=0,flashA=0;
    const kb={x:0,y:0,on:false},parts=[],tw=[],keys={};
    const wild=new Wild(S);
    const foe={vis:1,scale:1,white:0,gone:false,run:0},ball={on:false,x:0,y:0,s:1,r:0,open:0,dim:0,rot:0};
    const motes=Array.from({length:22},()=>({x:Math.random(),y:Math.random(),z:.4+Math.random()*.8}));

    /* ---------- medidas ---------- */
    function size(){
      const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,root.devicePixelRatio||1);
      W=cv.clientWidth;H=cv.clientHeight;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d);}
      g.setTransform(d,0,0,d,0,0);
    }
    const R=()=>Math.min(W*.42,H*.5),fs=()=>Math.min(H*.42,W*.36);
    const base=()=>({x:W*.5,y:H*.52}),floor=()=>base().y+fs()*.46;
    const foePos=()=>{const b=base();return {x:b.x+wild.x*Math.min(W*.27,250)+foe.run*W,y:b.y-wild.y*fs()*.3};};
    const hand=()=>({x:W*.5,y:H*.9});

    /* ---------- desenho ---------- */
    const pix=on=>{g.imageSmoothingEnabled=!on;if(!on)g.imageSmoothingQuality="high";};
    function drawBall(b){
      const im=img(ballSrc(S.ball)),s=Math.max(2,Math.min(4,H/125))*b.s;g.save();g.translate(b.x,b.y);g.rotate(b.r+b.rot);pix(true);
      if(!im){g.fillStyle="#d8434a";g.beginPath();g.arc(0,0,11*s,Math.PI,0);g.fill();g.fillStyle="#f4f4fa";g.beginPath();g.arc(0,0,11*s,0,Math.PI);g.fill();}
      else if(b.open>0){
        g.save();g.fillStyle="#fff";g.shadowColor="#fff";g.shadowBlur=18;g.beginPath();g.ellipse(0,-2*s,8*s*b.open,5*s*b.open,0,0,7);g.fill();g.restore();
        g.drawImage(im,0,15,30,15,-15*s,0,30*s,15*s);
        g.save();g.translate(-9*s,0);g.rotate(-b.open*.95);g.translate(9*s,0);g.drawImage(im,0,0,30,15,-15*s,-15*s,30*s,15*s);g.restore();
      }else g.drawImage(im,-15*s,-15*s,30*s,30*s);
      if(b.dim&&im){g.globalAlpha=b.dim*.4;g.drawImage(tint(im,"#10131f"),-15*s,-15*s,30*s,30*s);}
      g.restore();
    }
    function shadow(x,y,w,a=.3){g.fillStyle=`rgba(12,20,16,${a})`;g.beginPath();g.ellipse(x,y,w,w*.2,0,0,7);g.fill();}
    function drawFoe(p){
      if(foe.gone||foe.vis<=0)return;const f=fs()*foe.scale,im=img(S.img);
      shadow(p.x,floor(),f*.34*(1-wild.y*.35),.3*foe.vis);
      g.save();g.globalAlpha=foe.vis;g.translate(p.x,p.y+f*.46);
      const sq=wild.still?1+Math.sin(time*2)*.012:1+Math.sin(wild.hop*3.2)*.025;
      g.scale((wild.dir<0?1:-1)*(foe.run?-1:1)/sq,sq);
      if(wild.status==="fainted"){g.rotate(1.35);g.translate(-f*.1,f*.3);}
      if(im){const k=Math.min(f/im.naturalWidth,f/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;pix(im.naturalWidth<=128);
        g.drawImage(im,-w/2,-h,w,h);
        if(foe.white>0){g.globalAlpha=foe.vis*foe.white;pix(false);g.drawImage(tint(im,"#ff8d96"),-w/2,-h,w,h);g.globalAlpha=foe.vis*foe.white*foe.white;g.drawImage(tint(im,"#ffffff"),-w/2,-h,w,h);}
        else if(wild.status==="freeze"){g.globalAlpha=.42;g.drawImage(tint(im,"#8fdcff"),-w/2,-h,w,h);}
      }else{pix(true);const c=bush(),w=f*1.05,h=w*40/48;g.drawImage(c,-w/2,-h*.96,w,h);if(foe.white>0){g.globalAlpha=foe.white;g.fillStyle="#fff";g.beginPath();g.arc(0,-h/2,h/2,0,7);g.fill();}}
      g.restore();
      if(busy&&foe.white>0)return;
      statusFx(p,f);
    }
    function statusFx(p,f){
      const s=wild.status,t=time;g.save();g.font=`900 ${Math.round(f*.13)}px system-ui`;g.textAlign="center";
      if(s==="sleep")for(let i=0;i<3;i++){const k=(t*.45+i/3)%1;g.globalAlpha=1-k;g.fillStyle="#fff";g.strokeStyle="#2b3355";g.lineWidth=4;const x=p.x+f*(.22+k*.25),y=p.y-f*(.25+k*.4);g.strokeText("Z",x,y);g.fillText("Z",x,y);}
      if(s==="paralysis"&&Math.sin(t*5)<=.1){g.strokeStyle="#ffe14d";g.lineWidth=3;for(let i=0;i<4;i++){const a=i*1.7+Math.floor(t*12),x=p.x+Math.cos(a)*f*.42,y=p.y+Math.sin(a)*f*.35;g.beginPath();g.moveTo(x,y);g.lineTo(x+6,y+7);g.lineTo(x,y+9);g.lineTo(x+7,y+18);g.stroke();}}
      if(s==="burn"||s==="poison")for(let i=0;i<5;i++){const k=(t*.6+i/5)%1,x=p.x+Math.sin(i*2.4)*f*.35,y=p.y+f*(.3-k*.7),z=Math.round(4+3*Math.sin(i));g.globalAlpha=1-k;g.fillStyle=s==="burn"?(i%2?"#ff7a2c":"#ffd23f"):(i%2?"#b46ae0":"#d79cff");g.fillRect(x,y,z,z);}
      if(s==="confusion")for(let i=0;i<3;i++){const a=t*3+i*2.1;star(p.x+Math.cos(a)*f*.3,p.y-f*.48+Math.sin(a)*f*.07,7,"#ffe14d");}
      g.restore();
      if(!busy&&!wild.still&&wild.mood!=="calm")bubble(p.x+f*.32,p.y-f*.52,wild.mood);
    }
    function star(x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-1.57,k=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}g.fill();}
    function bubble(x,y,m){
      const e=m==="easy";g.save();g.translate(x,y);g.fillStyle="#1d1922";g.beginPath();g.roundRect?.(-20,-17,40,32,9);g.fill();g.fillStyle=e?"#dff8d8":"#ffe0dc";g.beginPath();g.roundRect?.(-17,-14,34,26,6);g.fill();
      g.beginPath();g.moveTo(-8,12);g.lineTo(-13,22);g.lineTo(0,12);g.fill();g.textAlign="center";g.textBaseline="middle";g.font="900 20px system-ui";g.fillStyle=e?"#23813f":"#c2302a";g.fillText(e?"♪":"!",0,0);g.restore();
    }
    function zones(p){
      const r=R()*wild.mult,ok=r*S.target/100,cr=Math.max(4,r*S.crit/100),a=aim?1:.55;
      const col=wild.mult>1?"#7dffa0":wild.mult<1?"#ffb04d":"#4fe07c";
      g.save();g.globalAlpha=a;g.lineWidth=aim?4:3;g.strokeStyle="rgba(16,24,20,.55)";g.beginPath();g.arc(p.x,p.y,ok+2,0,7);g.stroke();
      g.fillStyle="rgba(90,235,130,.07)";g.beginPath();g.arc(p.x,p.y,ok,0,7);g.fill();
      g.setLineDash([12,8]);g.lineDashOffset=-time*22;g.strokeStyle=col;g.beginPath();g.arc(p.x,p.y,ok,0,7);g.stroke();
      g.setLineDash([]);g.fillStyle="rgba(255,216,74,.3)";g.strokeStyle="#ffd84a";g.lineWidth=3;g.beginPath();g.arc(p.x,p.y,cr,0,7);g.fill();g.stroke();g.restore();
    }
    const aimPt=()=>{const s=Math.sin(time*2.7)*.5+Math.sin(time*4.1)*.5,c=Math.cos(time*2.2)*.6+Math.sin(time*3.7)*.4,k=spreadAt((time-aim.t0))*R()*.35;return {x:clamp(aim.x+s*k,0,W),y:clamp(aim.y+c*k,0,H)};};
    function drawAim(){
      const p=aimPt(),h=hand(),r=Math.max(7,spreadAt(time-aim.t0)*R()),tired=time-aim.t0>2.4,ready=time-aim.t0>.85&&!tired,col=tired?"#ff7a6a":ready?"#ffffff":"#cfe0ff";
      g.save();
      for(let i=1;i<12;i++){const t=i/12,x=lerp(h.x,p.x,t),y=lerp(h.y,p.y,t)-Math.sin(t*Math.PI)*H*.2;g.globalAlpha=.35+.5*t;g.fillStyle="#1d1922";g.fillRect(x-4,y-4,8,8);g.fillStyle=col;g.fillRect(x-2.5,y-2.5,5,5);}
      g.globalAlpha=1;for(const [w,c] of [[7,"#1d1922"],[3,col]]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(p.x,p.y,r+5,0,7);g.stroke();
        for(let i=0;i<4;i++){const a=i*Math.PI/2;g.beginPath();g.moveTo(p.x+Math.cos(a)*(r+2),p.y+Math.sin(a)*(r+2));g.lineTo(p.x+Math.cos(a)*(r+15),p.y+Math.sin(a)*(r+15));g.stroke();}}
      g.restore();
    }
    function burst(x,y,n,cols,v=190,kind="star"){if(lite())n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*6.28,s=v*(.4+Math.random()*.8);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,t:0,life:.7+Math.random()*.5,c:cols[i%cols.length],k:kind,z:4+Math.random()*5});}}
    function draw(){
      g.save();g.clearRect(0,0,W,H);
      if(shakeCam>0)g.translate((Math.random()-.5)*shakeCam*8,(Math.random()-.5)*shakeCam*8);
      const bg=img(arena(S.scene));pix(true);
      if(bg){const s=Math.max(W/320,H/160)*1.02,w=320*s,h=160*s,px=(foePos().x-W/2)*-.02;g.drawImage(bg,(W-w)/2+px,(H-h)/2,w,h);}else{g.fillStyle="#8ec8e8";g.fillRect(0,0,W,H);g.fillStyle="#7ab868";g.fillRect(0,H*.5,W,H);}
      const pl=img(arena(S.scene,"-platform"));if(pl){const w=Math.min(W*.86,fs()*3.5),h=w*40/128;g.drawImage(pl,W/2-w/2,floor()-h*.4,w,h);}
      const am=AMB[S.scene];if(am&&!lite()){g.fillStyle=am[0];for(const m of motes){const y=((m.y+time*.03*am[1]*m.z)%1+1)%1,x=((m.x+Math.sin(time*.4+m.y*9)*.02)%1+1)%1;g.globalAlpha=.55;if(am[1]>5)g.fillRect(x*W,y*H,2,14);else{const z=Math.ceil(m.z*4);g.fillRect(x*W,y*H,z,z);}}g.globalAlpha=1;}
      const p=foePos();drawFoe(p);
      if(!busy&&!done&&S.hasBall&&!S.dice&&!foe.gone)zones(p);
      if(aim)drawAim();
      if(!busy&&!done&&S.hasBall){const h=hand();shadow(h.x,H*.985,24,.25);drawBall({x:h.x+(aim?(h.x-aimPt().x)*.06:0),y:h.y+(aim?H*.03:Math.sin(time*3)*3),s:1.25,r:aim?Math.sin(time*30)*.03:Math.sin(time*1.6)*.12,rot:0,open:0});}
      if(ball.on){if(ball.sh)shadow(ball.x,floor()+4,20*ball.s,.32);drawBall(ball);}
      for(const o of parts){g.globalAlpha=clamp(1-o.t/o.life,0,1);if(o.k==="star")star(o.x,o.y,o.z,o.c);else{g.fillStyle=o.c;g.fillRect(o.x,o.y,o.z,o.z);}}
      g.globalAlpha=1;g.restore();
      if(flashA>0){g.fillStyle=`rgba(255,255,255,${flashA})`;g.fillRect(0,0,W,H);}
    }
    function tick(now){
      raf=0;const dt=Math.min(.05,(now-(last||now))/1000);last=now;time+=dt;
      if(W&&cv.clientWidth!==W||cv.clientHeight!==H)size();
      if(foe.vis>0&&foe.scale>.9&&!foe.hold)wild.step(dt);
      if(kb.on||keys.any){const v=W*.55*dt;if(keys.ArrowLeft)kb.x-=v;if(keys.ArrowRight)kb.x+=v;if(keys.ArrowUp)kb.y-=v;if(keys.ArrowDown)kb.y+=v;kb.x=clamp(kb.x,0,W);kb.y=clamp(kb.y,0,H);if(aim?.kb){aim.x=kb.x;aim.y=kb.y;}}
      for(const o of parts){o.t+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=300*dt;}for(let i=parts.length;i--;)if(parts[i].t>parts[i].life)parts.splice(i,1);
      shakeCam=Math.max(0,shakeCam-dt*3);flashA=Math.max(0,flashA-dt*3);
      for(const o of [...tw]){o.t+=dt*1000;const k=Math.min(1,o.t/o.ms);o.fn(k);if(k>=1){tw.splice(tw.indexOf(o),1);o.ok();}}
      draw();mood();
      if(busy||seen())go();
    }
    const seen=()=>!dead&&el.isConnected&&cv.offsetParent!==null&&vis;
    let vis=true;
    const go=()=>{if(!raf&&!dead)raf=requestAnimationFrame(tick);};
    const io=new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;if(vis){last=0;size();go();}});io.observe(cv);
    const tween=(ms,fn)=>new Promise(ok=>{tw.push({t:0,ms:lite()?ms*.55:ms,fn,ok});go();});
    const wait=ms=>tween(ms,()=>{});

    /* ---------- textos ---------- */
    let hintLock=0;
    const hint=(t,ms=0)=>{q(".cx-hint span").textContent=t;hintLock=ms?performance.now()+ms:0;};
    function mood(){
      if(busy||done||performance.now()<hintLock)return;
      const why=opts.can?.();let t;
      if(!S.hasBall)t="Escolha uma Poké Ball";
      else if(why!==true&&why)t=why;
      else if(S.dice)t="Modo dado: use o botão Rolar arremesso";
      else if(aim)t=time-aim.t0>2.4?"A mão cansou, solte logo!":time-aim.t0>.85?"Firme! Solte para arremessar":"Firmando a mira…";
      else if(wild.still)t="Ele está parado. Segure para mirar e solte";
      else t=wild.mood==="easy"?"Ele se distraiu, é agora!":wild.mood==="alert"?"Em alerta: o alvo encolheu":"Segure e solte onde ele vai estar";
      const s=q(".cx-hint span");if(s.textContent!==t)s.textContent=t;
    }
    function banner(t,c){const b=q(".cx-banner");b.hidden=false;b.className="cx-banner "+c;b.textContent=t;}
    function chip(label,roll,cmp,ok){const s=document.createElement("span");s.className=ok?"ok":"bad";s.innerHTML=`<small>${label}</small><b>${roll}</b><em>${ok?"≤":">"} ${cmp}</em>`;q(".cx-rolls").appendChild(s);}

    /* ---------- arremesso ---------- */
    async function fly(to,roll){
      busy=true;aim=null;q(".cx-rolls").innerHTML="";q(".cx-banner").hidden=true;hint("");sfx("page");
      const h=hand();Object.assign(ball,{on:true,x:h.x,y:h.y,s:1.25,r:0,rot:0,open:0,dim:0,sh:false});
      const dest=()=>typeof to==="function"?to():to;
      await new Promise(ok=>{tw.push({t:0,ms:480,fn:k=>{const d=dest();ball.x=lerp(h.x,d.x,k);ball.y=lerp(h.y,d.y,k)-Math.sin(k*Math.PI)*H*.2;ball.s=lerp(1.25,.72,k);ball.r=k*11;},ok});go();});
      const p=foePos(),d=dest();
      if(roll==null)roll=rollFrom(Math.hypot(d.x-p.x,d.y-p.y),R(),wild.mult);
      let plan;try{plan=await opts.onThrow(roll);}catch(e){console.error(e);plan=null;}
      if(!plan){reset();return;}
      chip("Arremesso",roll,plan.target,plan.hit);
      if(plan.hit)await caughtBy(p,plan);else await missed(p,plan);
      busy=false;done=!!plan.cap?.ok;
      try{await opts.onEnd?.(plan);}catch(e){console.error(e);}
      go();
    }
    async function missed(p){
      sfx("error");banner("Errou!","miss");hint("A Poké Ball passou direto");
      const side=ball.x<p.x?-1:1,x0=ball.x,y0=ball.y,f=floor();
      await tween(850,k=>{ball.x=x0+side*k*W*.42;ball.y=lerp(y0,f,Math.min(1,k*1.7))-Math.abs(Math.sin(k*Math.PI*2.4))*H*.13*(1-k);ball.r=side*k*14;ball.s=.72;ball.sh=true;});
      ball.on=false;await wait(500);q(".cx-banner").hidden=true;
    }
    async function caughtBy(p,plan){
      const f=fs();foe.hold=true;
      if(plan.crit){banner("Crítico!","crit");hint("Bem no centro! +10 no NAC");burst(p.x,p.y,18,["#ffd84a","#fff3b0"],240);shakeCam=1;sfx("select");await wait(260);}
      else hint("Acertou!");
      const bx=ball.x,by=ball.y,tx=p.x,ty=p.y-f*.62;
      await tween(230,k=>{ball.x=lerp(bx,tx,k);ball.y=lerp(by,ty,k);ball.r=0;ball.s=.85;});
      flashA=.55;sfx("page");await tween(200,k=>{ball.open=k;});
      await tween(300,k=>{foe.white=k;});
      const from=base();burst(p.x,p.y,8,["#ffb3ba","#fff"],120,"sq");
      await tween(380,k=>{foe.scale=1-k*.97;foe.vis=1-k*k*.6;wild.y=lerp(wild.y,1.9,k*.5);});
      foe.gone=true;wild.y=0;await tween(130,k=>{ball.open=1-k;});sfx("select");
      if(plan.crit)q(".cx-banner").hidden=true;
      const fy=floor()-9,y1=ball.y;ball.sh=true;
      await tween(340,k=>{ball.y=lerp(y1,fy,k*k);});sfx("type");
      await tween(300,k=>{ball.y=fy-Math.sin(k*Math.PI)*f*.16;});sfx("type");
      await tween(200,k=>{ball.y=fy-Math.sin(k*Math.PI)*f*.05;});
      /* a força do Pokémon sobe até o número do d100; se passar do NAC, escapa */
      const c=plan.cap,n=shakesFor(c),gr=q(".cx-grip"),nac=c.auto?100:c.nac;
      gr.hidden=false;gr.style.setProperty("--n",nac);gr.style.setProperty("--v",0);gr.className="cx-grip";gr.querySelector("b").textContent=c.auto?"Captura certa":`NAC ${c.nac}`;
      hint(c.auto?"Não tem como escapar":"Se a força passar da linha, ele escapa");
      const top=c.auto?12:c.roll,safe=Math.min(nac*.92,top);
      for(let i=0;i<n;i++){
        await wait(i?430:260);sfx("type");
        const a=i?lerp(0,safe,i/n):0,z=i===n-1?(c.ok?top:safe):lerp(0,safe,(i+1)/n),bx0=ball.x;
        await tween(560,k=>{ball.rot=Math.sin(k*Math.PI*3)*.42*(1-k*.4);ball.x=bx0+Math.sin(k*Math.PI*3)*7;gr.style.setProperty("--v",lerp(a,z,k)+Math.sin(k*Math.PI*3)*4*(1-k));});
        ball.rot=0;ball.x=bx0;if(!lite())burst(ball.x,fy,3,["#fff"],70,"sq");
      }
      await wait(520);
      if(c.ok){
        gr.classList.add("ok");gr.style.setProperty("--v",top);if(!c.auto)chip("Captura",c.roll,c.nac,true);
        sfx("select");shakeCam=.5;burst(ball.x,fy-14,26,["#ffd84a","#fff","#7dffa0"],260);await tween(260,k=>{ball.dim=k;});
        gr.hidden=true;banner("Capturado!","ok");hint(`${S.name||"O Pokémon"} é seu!`);sfx("page");await wait(250);burst(ball.x-60,fy-50,12,["#ff8d96","#ffd84a"],200);burst(ball.x+60,fy-50,12,["#8fdcff","#ffd84a"],200);await wait(420);
      }else{
        await tween(260,k=>{gr.style.setProperty("--v",lerp(safe,c.roll,k));});gr.classList.add("bad");chip("Captura",c.roll,c.nac,false);
        flashA=.7;shakeCam=1.4;sfx("error");foe.gone=false;foe.vis=1;foe.white=1;wild.x=clamp((ball.x-from.x)/Math.min(W*.27,250),-1,1);
        burst(ball.x,fy,20,["#ff6a5c","#fff"],280,"sq");
        await tween(330,k=>{ball.open=k;foe.scale=lerp(.1,1,1-Math.pow(1-k,3));foe.white=1-k;});
        const d=c.roll-c.nac;banner(d<=10?"Quase!":"Escapou!","bad");hint(`Faltaram ${d}. A Poké Ball quebrou`);
        await tween(420,k=>{ball.y=fy+k*20;ball.s=.85*(1-k);});ball.on=false;foe.hold=false;await wait(700);q(".cx-banner").hidden=true;
      }
      gr.hidden=true;foe.hold=false;foe.white=0;
    }
    function reset(){busy=false;done=false;aim=null;Object.assign(foe,{vis:1,scale:1,white:0,gone:false,run:0,hold:false});ball.on=false;q(".cx-rolls").innerHTML="";q(".cx-banner").hidden=true;q(".cx-grip").hidden=true;hintLock=0;go();}
    async function flee(){busy=true;q(".cx-rolls").innerHTML="";banner("Fugiu!","miss");hint(`${S.name||"O Pokémon"} foi embora`);foe.hold=true;await tween(700,k=>{foe.run=k*k*.9;wild.y=Math.abs(Math.sin(k*9))*.6;});foe.gone=true;busy=false;done=true;hint(`${S.name||"O Pokémon"} foi embora`,1e9);}

    /* ---------- controles ---------- */
    const ready=()=>{if(busy||done||foe.gone||S.dice)return false;const w=S.hasBall?opts.can?.():"Escolha uma Poké Ball";if(w!==true&&w){hint(w,1800);sfx("error");return false;}return true;};
    const at=e=>{const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top-(e.pointerType==="touch"?54:0)};};
    function release(){
      const a=aim;if(!a)return;
      if(time-a.t0<.17){aim=null;hint("Segure um pouco para firmar a mira",1500);return;}
      const p=aimPt(),r=spreadAt(time-a.t0)*R()*Math.sqrt(Math.random()),an=Math.random()*6.28;
      fly({x:p.x+Math.cos(an)*r,y:p.y+Math.sin(an)*r});
    }
    cv.addEventListener("pointerdown",e=>{if(e.button||aim||!ready())return;e.preventDefault();cv.focus({preventScroll:true});try{cv.setPointerCapture(e.pointerId);}catch(x){}aim={...at(e),t0:time,id:e.pointerId};go();});
    cv.addEventListener("pointermove",e=>{if(aim&&aim.id===e.pointerId)Object.assign(aim,at(e));});
    cv.addEventListener("pointerup",e=>{if(!aim||aim.id!==e.pointerId)return;const p=at(e);if(p.x<-20||p.y<-70||p.x>W+20||p.y>H+20){aim=null;hint("Arremesso cancelado",1200);return;}release();});
    cv.addEventListener("pointercancel",()=>{if(aim&&!aim.kb)aim=null;});
    cv.addEventListener("contextmenu",e=>{if(aim)e.preventDefault();});
    cv.addEventListener("keydown",e=>{
      if(/^Arrow/.test(e.key)){e.preventDefault();e.stopPropagation();if(!kb.on){const p=foePos();kb.x=p.x;kb.y=p.y;kb.on=true;}keys[e.key]=true;keys.any=true;return;}
      if(e.key===" "||e.key==="Enter"){e.preventDefault();e.stopPropagation();if(e.repeat||aim||!ready())return;if(!kb.on){const b=base();kb.x=b.x;kb.y=b.y;kb.on=true;}aim={x:kb.x,y:kb.y,t0:time,kb:true};go();}
      else if(e.key==="Escape"&&aim){aim=null;e.stopPropagation();}
    });
    cv.addEventListener("keyup",e=>{if(/^Arrow/.test(e.key)){keys[e.key]=false;}else if((e.key===" "||e.key==="Enter")&&aim?.kb){e.preventDefault();e.stopPropagation();release();}});
    cv.addEventListener("blur",()=>{for(const k in keys)keys[k]=false;if(aim?.kb)aim=null;});

    const api={
      el,get busy(){return busy;},get done(){return done;},reset,flee,hint,
      set(o){
        Object.assign(S,o);S.scene=okScene(S.scene);wild.set({target:S.target,status:S.status,hp:S.hp});
        [arena(S.scene),arena(S.scene,"-platform"),ballSrc(S.ball),S.img].forEach(img);
        const pl=q(".cx-plate");pl.className="cx-plate r-"+S.rarity;pl.querySelector("b").textContent=S.name||"Pokémon selvagem";
        pl.querySelector("span").textContent=[`Nv. ${S.level}`,S.rarityLabel,S.hp<=0?"Desmaiado":S.status!=="none"?S.statusLabel:""].filter(Boolean).join(" · ");
        const hp=pl.querySelector(".cx-hp");hp.style.setProperty("--h",S.hp+"%");hp.className="cx-hp "+(S.hp<=25?"low":S.hp<=50?"mid":"");
        q(".cx-odds .t b").textContent=S.target+"%";q(".cx-odds .c b").textContent=S.nac===""?"—":S.nac;go();
      },
      /* modo dado: o d100 é sorteado e a bola cai na distância que ele representa */
      async throwDice(){if(busy||done)return;const w=opts.can?.();if(w!==true&&w){hint(w,1800);sfx("error");return;}const roll=1+Math.floor(Math.random()*100),a=-Math.PI/2+(Math.random()-.5)*2.4;await fly(()=>{const p=foePos(),r=roll/100*R()*wild.mult;return {x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};},roll);},
      destroy(){dead=true;cancelAnimationFrame(raf);io.disconnect();el.remove();},
      _debug:()=>({foe:foePos(),R:R(),mult:wild.mult,mood:wild.mood,vx:0,busy,done,time})
    };
    return api;
  }
  /* ---------- trilho das Poké Balls (aba Batalha e Explorar) ----------
     Setas quando não cabem todas, roda do mouse, e arrastar com o mouse. No toque a rolagem é a do navegador. */
  const seta=d=>`<button type="button" class="cp8-seta" data-bolas="${d}" aria-label="${d<0?"Poké Balls anteriores":"Mais Poké Balls"}">${d<0?"◀":"▶"}</button>`;
  function bolasVe(el,foco){
    if(!el?.clientWidth)return;const d=el.parentElement,max=el.scrollWidth-el.clientWidth;
    d.classList.toggle("rola",max>2);
    if(foco){const on=el.querySelector(".cp8-ball.on");if(on){const x=on.offsetLeft-el.offsetLeft;if(x<el.scrollLeft||x+on.offsetWidth>el.scrollLeft+el.clientWidth)el.scrollLeft=x-(el.clientWidth-on.offsetWidth)/2;}}
    const m=el.scrollWidth-el.clientWidth,a=d.querySelector('[data-bolas="-1"]'),b=d.querySelector('[data-bolas="1"]');if(a)a.disabled=el.scrollLeft<=1;if(b)b.disabled=el.scrollLeft>=m-1;
  }
  if(root.document){
    const D=root.document,lista=e=>e.target.closest?.(".cp8-balls");let g=null,solta=0;
    D.addEventListener("wheel",e=>{const el=lista(e);if(!el||el.scrollWidth-el.clientWidth<3||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();el.scrollLeft+=e.deltaY*(e.deltaMode===1?28:1);},{passive:false,capture:true});
    D.addEventListener("scroll",e=>{if(e.target.classList?.contains("cp8-balls"))bolasVe(e.target);},true);
    D.addEventListener("click",e=>{
      if(solta&&lista(e)&&performance.now()-solta<300){e.preventDefault();e.stopPropagation();solta=0;return;}
      const b=e.target.closest?.("[data-bolas]");if(!b)return;const el=b.parentElement.querySelector(".cp8-balls");el.scrollBy({left:Number(b.dataset.bolas)*Math.max(178,el.clientWidth*.75),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    },true);
    D.addEventListener("pointerdown",e=>{const el=lista(e);if(el&&e.pointerType==="mouse"&&!e.button)g={el,x:e.clientX,s:el.scrollLeft,on:false};});
    D.addEventListener("pointermove",e=>{if(!g)return;const d=e.clientX-g.x;if(!g.on&&Math.abs(d)<6)return;g.on=true;g.el.scrollLeft=g.s-d;});
    for(const n of ["pointerup","pointercancel"])D.addEventListener(n,()=>{if(g?.on)solta=performance.now();g=null;});
    D.addEventListener("dragstart",e=>{if(lista(e))e.preventDefault();});
    root.addEventListener("resize",()=>D.querySelectorAll(".cp8-balls").forEach(x=>bolasVe(x)));
  }
  root.hhCatch={...core,create,seta,bolasVe,SCENES,ballSrc,sceneImg:id=>arena(okScene(id))};
})(typeof window!=="undefined"?window:globalThis);
