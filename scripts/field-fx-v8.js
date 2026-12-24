/* ============================================================
   V8 — Efeitos de campo em pixel art (clima, barreiras, perigos)
   Um canvas de baixa resolução por cima da arena, ampliado sem
   suavizar, para que tudo fique em pixels nítidos.
   • Clima: chuva (com respingos e relâmpagos), sol forte (raios,
     brilho flutuante e reflexo que segue o mouse), tempestade de
     areia (rajadas e redemoinho no cursor), granizo (pedras que
     quicam) e neve (flocos que fogem do cursor, geada nos cantos).
   • Barreiras: Reflect, Light Screen e Aurora Veil viram cúpulas
     em treliça que ondulam quando o mouse passa ou clica.
   • Tailwind (vento e folhas), Trick Room (grade distorcida),
     Campo Real (brilho dourado) e perigos no chão (Stealth Rock,
     Spikes, Toxic Spikes, Sticky Web).
   • Os selos de campo mostram uma explicação ao passar o mouse e
     destacam o efeito correspondente.
   ============================================================ */
(function(){
  "use strict";
  const rmq=matchMedia("(prefers-reduced-motion: reduce)"),RM=()=>rmq.matches,LITE=()=>!!window.hhLite?.on;
  const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1));
  const fields=new Map();
  const HSL=[];for(let h=0;h<360;h++){const f=n=>{const k=(n+h/30)%12,a=.75*Math.min(.6,1-.6);return Math.round(255*(.6-a*Math.max(-1,Math.min(k-3,9-k,1))));};HSL.push([f(0),f(8),f(4)]);}

  /* sprites pequenos: letras = cores */
  const SPR={
    rock:{p:["...o...","..oLo..",".oLMMo.","oLMMMDo","oMMMDDo",".oMDDo.","..ooo.."],c:{o:"#2a2630",L:"#c9c4cf",M:"#8d8898",D:"#5d5868"}},
    spike:{p:["..o..",".oLo.",".oMo.","oLMDo","oMMDo","ooooo"],c:{o:"#22202a",L:"#e8e6ee",M:"#9a98a8",D:"#5a5868"}},
    tspike:{p:["..o..",".oLo.",".oMo.","oLMDo","oMMDo","ooooo"],c:{o:"#2a1030",L:"#f0b8ff",M:"#b04ad8",D:"#6a2088"}},
    hail:{p:[".o.","oLo",".o."],c:{o:"#7fb8e0",L:"#ffffff"}},
    hailB:{p:[".oo.","oLMo","oMMo",".oo."],c:{o:"#6aa6d4",L:"#ffffff",M:"#d8f0ff"}},
    flake:{p:[".w.","w.w",".w."],c:{w:"#ffffff"}},
    flakeB:{p:["..w..","w.w.w",".www.","w.w.w","..w.."],c:{w:"#ffffff"}},
    spark:{p:[".w.","wWw",".w."],c:{w:"#fff2a8",W:"#ffffff"}},
    gold:{p:[".y.","yWy",".y."],c:{y:"#ffcf3a",W:"#fffbe0"}},
    leaf:{p:["gG","Gg"],c:{g:"#4fae4a",G:"#9be07a"}},
    leaf2:{p:[".G","gg"],c:{g:"#3f8a3a",G:"#b8f08c"}}
  };
  function spr(ctx,k,x,y,a=1){const s=SPR[k];x=Math.round(x-s.p[0].length/2);y=Math.round(y-s.p.length/2);ctx.globalAlpha=a;
    for(let j=0;j<s.p.length;j++){const row=s.p[j];for(let i=0;i<row.length;i++){const ch=row[i];if(ch===".")continue;ctx.fillStyle=s.c[ch];ctx.fillRect(x+i,y+j,1,1);}}ctx.globalAlpha=1;}
  function disc(ctx,x,y,r,col,a){ctx.globalAlpha=a;ctx.fillStyle=col;x=Math.round(x);y=Math.round(y);r=Math.max(1,Math.round(r));
    for(let dy=-r;dy<=r;dy++){const w=Math.round(Math.sqrt(r*r-dy*dy));ctx.fillRect(x-w,y+dy,w*2+1,1);}ctx.globalAlpha=1;}
  function ringPx(ctx,x,y,rx,ry,col,a,step=1){ctx.globalAlpha=a;ctx.fillStyle=col;const n=Math.max(12,Math.round((rx+ry)*1.6/step));
    for(let i=0;i<n;i++){const t=i/n*Math.PI*2;ctx.fillRect(Math.round(x+Math.cos(t)*rx),Math.round(y+Math.sin(t)*ry),1,1);}ctx.globalAlpha=1;}

  const TIPS={
    rain:"Chuva: golpes de Water +50% e de Fire −50%. Thunder e Hurricane sempre acertam.",
    sun:"Sol forte: golpes de Fire +50% e de Water −50%. Solar Beam não precisa carregar.",
    sand:"Tempestade de areia: fere no fim do turno quem não é Rock, Ground ou Steel. Rock ganha +50% de Sp. Def.",
    hail:"Granizo: fere no fim do turno quem não é Ice. Blizzard sempre acerta.",
    snow:"Neve: Pokémon de Ice ganham +50% de Defesa. Blizzard sempre acerta.",
    reflect:"Reflect: o dano físico recebido por este time cai pela metade.",
    light:"Light Screen: o dano especial recebido por este time cai pela metade.",
    veil:"Aurora Veil: o dano físico e o especial recebidos caem pela metade.",
    tailwind:"Tailwind: a Velocidade deste time dobra enquanto durar.",
    trick:"Trick Room: os Pokémon mais lentos agem primeiro.",
    rocks:"Stealth Rock: fere quem entra em campo deste lado, mais forte em quem é fraco a Rock.",
    spikes:"Spikes: fere quem entra em campo deste lado (não afeta quem voa).",
    tspikes:"Toxic Spikes: envenena quem entra em campo deste lado.",
    web:"Sticky Web: quem entra em campo deste lado perde Velocidade.",
    royal:"Campo Real: o time está sob a proteção real.",
    "ter-electric":"Electric Terrain: golpes Electric de quem está no chão ganham +1 QD, e ninguém no chão pode dormir. Rising Voltage dobra e Quark Drive ativa.",
    "ter-grassy":"Grassy Terrain: golpes Grass de quem está no chão ganham +1 QD, quem está no chão recupera 1/16 da vida no fim da rodada e Earthquake/Bulldoze/Magnitude causam metade. Grassy Glide ganha prioridade.",
    "ter-psychic":"Psychic Terrain: golpes Psychic de quem está no chão ganham +1 QD, e golpes de prioridade não acertam quem está no chão. Expanding Force fica mais forte.",
    "ter-misty":"Misty Terrain: quem está no chão não recebe status nem confusão, e golpes Dragon contra quem está no chão perdem 1 QD.",
    "domain-wind":"Domínio dos Ventos Altos (Skyward Reign): o time do dono tem Speed ×2, golpes Flying +30% (+50% na Chuva), golpes de vento não erram, prioridade contra o time falha e perigos não ficam desse lado. Dissipa a Tempestade de areia; a Chuva não acaba enquanto durar.",
    "domain-rock":"Domínio de Pedra (Shardstorm Bastion): o campo conta como Tempestade de areia, os perigos do lado inimigo ficam mais fortes, fragmentos cortam quem entra, −10 de Precisão para quem não é Rock/Ground/Steel e aliados Rock ignoram perigos e levam −1 QD de dano físico.",
    "domain-poison":"Domínio do Miasma (Miasma Reign): golpes Poison +30% de Power e 40% de chance de virar Toxic; ao surgir, 50% de envenenar cada um em campo, e quem entra é envenenado. O Toxic escala em dobro, e o veneno do Domínio não pode ser curado enquanto ele durar.",
    "domain-water":"Domínio das Marés (Tidefall): golpes Water +30%, Fire/Ground/Rock −30%, nenhum perigo no campo, inimigos com −10 de Precisão. Dissipa o Sol forte; na Chuva, aliados Water levam −1 QD e a chuva não acaba.",
    "domain-bug":"Domínio do Enxame (Silken Swarm): golpes Bug +30%, aliados Bug curam 1/8 por rodada, Speed, Attack e Sp. Atk do time do dono não caem. O inimigo que entra perde 1 estágio de Speed e a próxima ação.",
    "domain-electric":"Domínio dos Trovões (Thunder Throne): golpes Electric +30% e acertam todos em volta. 50% de paralisar cada um ao surgir, e quem entra é paralisado. Perder a ação por paralisia tira 1/6 do HP. Pokémon Electric são imunes a Electric.",
    "domain-grass":"Domínio da Selva (Verdant Prison): golpes Grass +30%, o time do dono cura 1/8 por rodada (até o banco), os inimigos não trocam e roubo de vida cura o dobro.",
    "domain-ice":"Domínio do Gelo Eterno (Endless Winter): Granizo sem fim, golpes Ice +30%, Pokémon Ice com +50% de Defense e Sp. Def. A chance de congelar dobra e o Freeze dura 1 rodada a mais.",
    "domain-dark":"Domínio do Eclipse (Total Eclipse): golpes Dark +30%, inimigos com −15 de Precisão. Quem erra fica exposto e leva crítico do próximo golpe Dark.",
    "domain-psychic":"Domínio da Mente (Sovereign Mind): golpes Psychic +30%, Pokémon Psychic com +50% de Sp. Atk e Sp. Def, barreiras duram o dobro e inimigo confuso sempre se fere.",
    domain:"Domínio das Chamas (Firestorm): dura enquanto o dono estiver em campo. Golpes Fire +30% de Power, 40% de chance de Deep Burn, e quem entrar em campo é queimado. Impede Chuva e Granizo."
  };
  function chipKey(ch){const c=ch.className,t=ch.textContent;{const tm=c.match(/\bter-(\w+)/);if(tm)return "ter-"+tm[1];}{const dm=c.match(/\bdom-(\w+)/);if(dm)return dm[1]==="fire"?"domain":"domain-"+dm[1];}
    const w=(c.match(/\bw-(\w+)/)||[])[1];if(w)return w;
    if(/Reflect/i.test(t))return "reflect";if(/Light Screen/i.test(t))return "light";if(/Aurora/i.test(t))return "veil";
    if(/Tailwind/i.test(t))return "tailwind";if(/Trick Room/i.test(t))return "trick";if(/Stealth/i.test(t))return "rocks";
    if(/Toxic Spikes/i.test(t))return "tspikes";if(/Spikes/i.test(t))return "spikes";if(/Sticky Web/i.test(t))return "web";if(/Real/i.test(t))return "royal";return "";}

  function attach(field){
    if(fields.has(field))return;
    const c=document.createElement("canvas");c.className="ff8";c.setAttribute("aria-hidden","true");
    field.insertBefore(c,field.querySelector(".ar7-wx")||null);field.classList.add("ff8-on");
    const tip=document.createElement("div");tip.className="ff8-tip";tip.hidden=true;field.appendChild(tip);
    const st={field,c,ctx:c.getContext("2d"),tip,W:0,H:0,ps:3,parts:[],ripples:[],ptr:null,w:null,fxs:"",fx:{},flash:0,bolt:null,nextBolt:performance.now()+R(3000,7000),geo:null,geoT:0,focus:"",frost:null,t:0};
    const loc=e=>{const r=field.getBoundingClientRect();return {x:(e.clientX-r.left)/st.ps,y:(e.clientY-r.top)/st.ps};};
    field.addEventListener("pointermove",e=>{const p=loc(e);if(st.ptr){p.vx=p.x-st.ptr.x;p.vy=p.y-st.ptr.y;}st.ptr=p;});
    field.addEventListener("pointerleave",()=>{st.ptr=null;});
    field.addEventListener("pointerdown",e=>{if(e.target.closest("button,a,input,.ar7-chip"))return;const p=loc(e);poke(st,p.x,p.y);});
    field.addEventListener("mouseover",e=>{const ch=e.target.closest?.(".ar7-chip");if(!ch)return;const k=chipKey(ch);st.focus=k;
      if(TIPS[k]){tip.textContent=TIPS[k];tip.hidden=false;const fr=field.getBoundingClientRect(),cr=ch.getBoundingClientRect();
        tip.style.top=(cr.bottom-fr.top+6)+"px";tip.style.right=(fr.right-cr.right)+"px";}});
    field.addEventListener("mouseout",e=>{const ch=e.target.closest?.(".ar7-chip");if(ch&&!ch.contains(e.relatedTarget)){st.focus="";tip.hidden=true;}});
    fields.set(field,st);
  }

  function size(st){
    const r=st.field.getBoundingClientRect();if(!r.width)return false;
    const ps=(r.width<640?2:3)+(LITE()?1:0),W=Math.ceil(r.width/ps),H=Math.ceil(r.height/ps);
    if(W!==st.W||H!==st.H||ps!==st.ps){st.W=W;st.H=H;st.ps=ps;st.c.width=W;st.c.height=H;st.frost=null;st.geo=null;}
    return true;
  }
  function geo(st,now){
    if(st.geo&&now-st.geoT<500)return st.geo;
    const f=st.field.getBoundingClientRect(),ps=st.ps,box=sel=>{let a=null;st.field.querySelectorAll(sel).forEach(m=>{const r=m.getBoundingClientRect();if(!r.width)return;
      const b={x:(r.left-f.left)/ps,y:(r.top-f.top)/ps,x2:(r.right-f.left)/ps,y2:(r.bottom-f.top)/ps};
      a=a?{x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),x2:Math.max(a.x2,b.x2),y2:Math.max(a.y2,b.y2)}:b;});
      return a?{x:a.x,y:a.y,w:a.x2-a.x,h:a.y2-a.y}:null;};
    const W=st.W,H=st.H;
    st.geo={me:{mon:box(".ar7-mon.me:not(.fainted)")||box(".ar7-mon.me")||{x:W*.1,y:H*.45,w:W*.3,h:H*.45},plat:box(".ar7-plat.me")||{x:W*.02,y:H*.78,w:W*.48,h:H*.2}},
            foe:{mon:box(".ar7-mon.foe:not(.fainted)")||box(".ar7-mon.foe")||{x:W*.62,y:H*.1,w:W*.22,h:H*.4},plat:box(".ar7-plat.foe")||{x:W*.55,y:H*.45,w:W*.38,h:H*.15}}};
    st.geoT=now;return st.geo;
  }
  function readState(st){
    const w=st.field.dataset.weather||"";
    if(w!==st.w){const first=st.w===null;st.w=w;seed(st,first);}
    const s=st.field.dataset.fx||"";if(s!==st.fxs){st.fxs=s;try{st.fx=JSON.parse(s)||{};}catch(e){st.fx={};}}
  }
  const dens=st=>(LITE()?.2:RM()?.35:1)*Math.max(.5,st.W/440);
  function seed(st){
    // ao mudar o clima, o céu já começa cheio (não só a partir do topo)
    st.parts=st.parts.filter(p=>p.side);
    const n=target(st);for(let i=0;i<n;i++){const p=spawn(st,st.w,true);if(p)st.parts.push(p);}
    if(st.w==="rain")st.nextBolt=performance.now()+R(1500,4000);
  }
  function target(st){return Math.round(({rain:230,sun:46,sand:260,hail:90,snow:150})[st.w]*dens(st))||0;}
  function spawn(st,k,anywhere){
    const W=st.W,H=st.H,y0=anywhere?R(-H*.2,H):-R(2,H*.3);
    if(k==="rain")return {k,x:R(-20,W+50),y:y0,vx:-1.2,vy:R(4,5.6),len:RI(3,6),gy:R(H*.5,H*1.02),a:R(.45,.85)};
    if(k==="sun")return {k,x:R(0,W),y:anywhere?R(0,H):H+2,vy:-R(.08,.3),ph:R(0,6.3),life:R(200,600),age:anywhere?R(0,300):0};
    if(k==="sand")return {k,x:anywhere?R(0,W):-R(2,40),y:R(0,H),vx:R(2.6,6),vy:R(-.25,.25),c:Math.random()<.5?"#e8cf96":"#c9a25e",a:R(.5,.9),big:Math.random()<.12};
    if(k==="hail")return {k,x:R(-10,W+30),y:y0,vx:-.7,vy:R(4.2,6),gy:R(H*.55,H*1.02),b:0,big:Math.random()<.3};
    if(k==="snow")return {k,x:R(0,W),y:anywhere?R(0,H):-4,vx:0,vy:R(.25,.75),ph:R(0,6.3),big:Math.random()<.14,a:R(.6,1)};
    return null;
  }
  function burst(st,x,y,n,kind,col){for(let i=0;i<n;i++){const a=R(0,Math.PI*2),s=R(.4,1.8);st.parts.push({k:"bit",x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(kind==="up"?1:0),g:kind==="up"?.12:.02,life:RI(14,30),age:0,c:col||"#ffffff",side:1});}}
  function poke(st,x,y){
    st.ripples.push({x,y,t:performance.now()});if(st.ripples.length>6)st.ripples.shift();
    const w=st.w;
    {const dk=st.fx.domain?.kind;
      if(dk==="fire"){burst(st,x,y,14,"up","#ffb02a");burst(st,x,y,8,"up","#ffe070");}
      else if(dk==="wind"){for(let i=0;i<24;i++){const a=R(0,6.3),r=R(2,8);st.parts.push({k:"swirl",cx:x,cy:y,a,r,life:RI(20,40),age:0,c:"#e8fbff",side:1});}}
      else if(dk==="rock"){burst(st,x,y,12,"up","#c8a060");burst(st,x,y,6,"up","#6a5038");}
      else if(dk==="water"){burst(st,x,y,14,"up","#bfeaff");}
      else if(dk==="poison"){burst(st,x,y,10,"up","#c8f070");burst(st,x,y,8,"up","#b060d8");}
      else if(dk==="bug"){burst(st,x,y,12,"","#f4ffd0");burst(st,x,y,8,"up","#b8d038");}
      else if(dk==="electric"){burst(st,x,y,18,"","#fff27a");st.flash=Math.max(st.flash,.22);}
      else if(dk==="ice"){burst(st,x,y,16,"up","#e8fbff");burst(st,x,y,6,"","#8fdcff");}
      else if(dk==="dark"){burst(st,x,y,14,"","#7a3ab8");burst(st,x,y,6,"up","#ff5a8a");}
      else if(dk==="psychic"){for(let i=0;i<26;i++){const a=R(0,6.3),r=R(2,8);st.parts.push({k:"swirl",cx:x,cy:y,a,r,life:RI(24,46),age:0,c:i%2?"#ff9ee0":"#fff0ff",side:1});}}
      else if(dk==="grass"){burst(st,x,y,14,"up","#9be07a");burst(st,x,y,5,"up","#ffb6d9");}}
    if(w==="rain"){st.parts.push({k:"spl",x,y,t:0,big:1,side:1});burst(st,x,y,10,"up","#d6e8ff");}
    else if(w==="sun"){burst(st,x,y,16,"",Math.random()<.5?"#fff2a8":"#ffd35a");st.flash=Math.max(st.flash,.18);}
    else if(w==="sand"){for(let i=0;i<30;i++){const a=R(0,6.3),r=R(2,10);st.parts.push({k:"swirl",cx:x,cy:y,a,r,life:RI(30,60),age:0,c:"#e8cf96",side:1});}}
    else if(w==="hail"){burst(st,x,y,12,"up","#e8f7ff");}
    else if(w==="snow"){burst(st,x,y,18,"","#ffffff");}
    else burst(st,x,y,10,"","#ffffff");
    try{window.hhClassicSfx?.select?.();}catch(e){}
  }

  /* ---------- desenho ---------- */
  function overlay(st,ctx,now){
    const W=st.W,H=st.H,w=st.w,f=st.focus===w?1.5:1;
    if(w==="rain"){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(18,30,64,${.32*f})`);g.addColorStop(1,`rgba(30,50,90,${.12*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
    else if(w==="sun"){const sx=W*.9,sy=-H*.08;
      const g=ctx.createRadialGradient(sx,sy,0,sx,sy,W*.75);g.addColorStop(0,`rgba(255,244,190,${.55*f})`);g.addColorStop(.35,`rgba(255,206,110,${.2*f})`);g.addColorStop(1,"rgba(255,190,90,0)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      // raios
      for(let i=0;i<7;i++){const base=1.85+i*.2+Math.sin(now/2600+i*1.7)*.05,wid=.035+.02*Math.sin(now/1300+i);
        const L=W*1.4;ctx.fillStyle=`rgba(255,240,180,${(.07+.05*Math.sin(now/900+i*2))*f})`;ctx.beginPath();ctx.moveTo(sx,sy);
        ctx.lineTo(sx+Math.cos(base-wid)*L,sy+Math.sin(base-wid)*L);ctx.lineTo(sx+Math.cos(base+wid)*L,sy+Math.sin(base+wid)*L);ctx.fill();}
      // disco do sol pixelado, com coroa pulsando
      const pr=Math.round(H*.13),pulse=Math.sin(now/500)*1.5;
      disc(ctx,sx,sy+pr*.6,pr+5+pulse,"#ffe9a0",.25);disc(ctx,sx,sy+pr*.6,pr+2,"#ffe27a",.6);disc(ctx,sx,sy+pr*.6,pr,"#fff6cf",.95);
      for(let i=0;i<16;i++){const a=i/16*Math.PI*2+now/4000,r=pr+8+((i%2)?3:0)+pulse;ctx.globalAlpha=.6;ctx.fillStyle="#fff2b0";ctx.fillRect(Math.round(sx+Math.cos(a)*r),Math.round(sy+pr*.6+Math.sin(a)*r),1+(i%2),1+(i%2));}ctx.globalAlpha=1;
      // reflexo que segue o mouse
      if(st.ptr){const cx=sx,cy=sy+pr*.6,dx=st.ptr.x-cx,dy=st.ptr.y-cy;
        [[.45,3,"#fff4c0",.25],[.7,6,"#ffd27a",.16],[1,4,"#ffffff",.3],[1.35,9,"#a8e0ff",.12],[1.6,3,"#ffb6e0",.22]].forEach(([k,r,c,a])=>disc(ctx,cx+dx*k,cy+dy*k,r,c,a*f));}}
    else if(w==="sand"){ctx.fillStyle=`rgba(176,132,62,${.24*f})`;ctx.fillRect(0,0,W,H);const g=ctx.createLinearGradient(0,H*.4,0,H);g.addColorStop(0,"rgba(200,150,80,0)");g.addColorStop(1,`rgba(200,150,80,${.28*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
    else if(w==="hail"){ctx.fillStyle=`rgba(190,226,255,${.16*f})`;ctx.fillRect(0,0,W,H);}
    else if(w==="snow"){ctx.fillStyle=`rgba(214,232,255,${.14*f})`;ctx.fillRect(0,0,W,H);
      if(!st.frost){const o=document.createElement("canvas");o.width=W;o.height=H;const c=o.getContext("2d");c.fillStyle="#ffffff";
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.min(x,y,W-1-x,H-1-y),p=d<2?.85:d<14?.5*(1-d/14)**2:0;if(p&&Math.random()<p)c.fillRect(x,y,1,1);}st.frost=o;}
      ctx.globalAlpha=.7;ctx.drawImage(st.frost,0,0);ctx.globalAlpha=1;}
    // relâmpago
    if(w==="rain"&&!RM()&&now>st.nextBolt){st.nextBolt=now+R(5000,11000);st.flash=.45;
      let x=R(W*.15,W*.85),y=0;const pts=[[x,y]];while(y<H*R(.35,.6)){y+=R(4,9);x+=R(-6,6);pts.push([x,y]);}st.bolt={pts,until:now+220};}
    if(st.bolt&&now<st.bolt.until){ctx.fillStyle="#ffffff";const p=st.bolt.pts;for(let i=1;i<p.length;i++){const [x0,y0]=p[i-1],[x1,y1]=p[i],n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));
      for(let s=0;s<=n;s++){ctx.fillRect(Math.round(x0+(x1-x0)*s/n),Math.round(y0+(y1-y0)*s/n),1+(i<3?1:0),1);}}}
  }

  function trick(st,ctx,now){
    const W=st.W,H=st.H,f=st.focus==="trick"?1.8:1,off=(now/60)%14;
    ctx.fillStyle=`rgba(90,30,140,${.1*f})`;ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#d090ff";
    for(let x=-14;x<W+14;x+=14){const xx=Math.round(x+off+Math.sin(now/700+x*.05)*2);ctx.globalAlpha=(.1+.06*Math.sin(now/400+x*.1))*f;ctx.fillRect(xx,0,1,H);}
    for(let y=0;y<H;y+=12){ctx.globalAlpha=(.08+.05*Math.sin(now/500+y*.2))*f;ctx.fillRect(0,Math.round(y+Math.sin(now/900+y)*1.5),W,1);}
    ctx.globalAlpha=.55*f;ctx.fillStyle="#e8b8ff";const L=12,m=4;
    [[m,m,1,1],[W-m-1,m,-1,1],[m,H-m-1,1,-1],[W-m-1,H-m-1,-1,-1]].forEach(([x,y,sx,sy])=>{ctx.fillRect(Math.min(x,x+sx*L),y,L,1);ctx.fillRect(x,Math.min(y,y+sy*L),1,L);});
    ctx.globalAlpha=1;
  }

  function hazards(st,ctx,now,side,h){
    if(!h)return;const p=st.geo[side].plat,cx=p.x+p.w/2,cy=p.y+p.h*.42,rx=p.w*.4,ry=Math.max(4,p.h*.3);
    const F=k=>st.focus===k?1:.85;
    if(h.web){ctx.globalAlpha=.5*F("web");ctx.fillStyle="#f4f4ff";
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2,n=Math.round(rx);for(let s=0;s<n;s+=1){ctx.fillRect(Math.round(cx+Math.cos(a)*s*rx/n),Math.round(cy+Math.sin(a)*s*ry/n),1,1);}}
      [.35,.65,.95].forEach(k=>ringPx(ctx,cx,cy,rx*k,ry*k,"#f4f4ff",.5*F("web")));ctx.globalAlpha=1;
      if(Math.random()<.04)burst(st,cx+R(-rx,rx),cy+R(-ry,ry),1,"","#ffffff");}
    const spikesAt=(n,kind)=>{for(let i=0;i<n;i++){const a=Math.PI*(.08+.84*(i+.5)/n),x=cx+Math.cos(a)*rx*.92,y=cy+Math.sin(a)*ry*.9;spr(ctx,kind,x,y-1,F(kind==="spike"?"spikes":"tspikes"));}};
    if(h.spikes)spikesAt(Math.min(3,h.spikes)*3,"spike");
    if(h.tspikes){spikesAt(Math.min(2,h.tspikes)*3+1,"tspike");if(Math.random()<.08)st.parts.push({k:"bub",x:cx+R(-rx,rx),y:cy+R(0,ry),age:0,life:RI(20,40),side:1});}
    if(h.rocks){for(let i=0;i<5;i++){const a=i/5*Math.PI*2+now/2200,x=cx+Math.cos(a)*rx*.85,y=cy-ry*.6+Math.sin(a)*ry*.7+Math.sin(now/400+i*1.3)*1.5;spr(ctx,"rock",x,y,F("rocks"));}}
  }

  function dome(st,ctx,now,side,kind,scale){
    const m=st.geo[side].mon,cx=m.x+m.w/2,cy=m.y+m.h*.56,rx=Math.max(14,m.w*.6*scale),ry=Math.max(14,m.h*.62*scale);
    const x0=Math.floor(cx-rx),y0=Math.floor(cy-ry),w=Math.ceil(rx*2)+1,h=Math.ceil(ry*2)+1;if(w<=0||h<=0)return;
    const img=ctx.createImageData(w,h),d=img.data,f=st.focus===kind?1.6:1,t=now/90;
    const col=kind==="reflect"?[255,150,205]:kind==="light"?[140,225,255]:null;
    const hov=st.ptr&&((st.ptr.x-cx)/rx)**2+((st.ptr.y-cy)/ry)**2<1;
    if(hov&&(!st.lastAuto||now-st.lastAuto>500)){st.lastAuto=now;st.ripples.push({x:st.ptr.x,y:st.ptr.y,t:now,soft:1});if(st.ripples.length>6)st.ripples.shift();}
    for(let y=0;y<h;y++){const gy=y+y0,ny=(gy+.5-cy)/ry;
      for(let x=0;x<w;x++){const gx=x+x0,nx=(gx+.5-cx)/rx,dd=nx*nx+ny*ny;if(dd>1)continue;
        let a=.05;const lat=((gx+2*gy)%12+12)%12===0||((gx-2*gy)%12+1200)%12===0;
        if(lat)a=.16+.3*Math.max(0,Math.sin(gy*.32-t*.9+gx*.05));
        if(dd>.84)a=Math.max(a,.42+.25*Math.sin(t*.6+gx*.2));
        if(dd<.25&&ny<0&&nx<0&&((gx+gy)%3===0))a=Math.max(a,.22); // brilho do vidro
        for(const r of st.ripples){const age=(now-r.t)/900;if(age>1)continue;const dist=Math.hypot(gx-r.x,gy-r.y),rad=age*rx*1.6;
          if(Math.abs(dist-rad)<1.6)a+=(r.soft?.3:.6)*(1-age);}
        a=Math.min(1,a*f);
        let c=col;if(!c){c=HSL[Math.floor((gx*4+gy*2+now/18)%360+360)%360];}
        const i=(y*w+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a*255;}}
    const o=st._dc||(st._dc=document.createElement("canvas"));o.width=w;o.height=h;o.getContext("2d").putImageData(img,0,0);ctx.drawImage(o,x0,y0);
    if(Math.random()<.06)st.parts.push({k:"glint",x:cx+R(-rx,rx)*.8,y:cy-ry*R(.2,.9),age:0,life:18,c:col?`rgb(${col})`:"#ffffff",side:1});
  }


  /* Domínio das Chamas: chão em brasa, labaredas na borda, selo girando sob o dono e brasas subindo */
  function domainFire(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"fire")?1.5:1,t=now/120;
    const g=ctx.createLinearGradient(0,H*.35,0,H);g.addColorStop(0,"rgba(255,90,20,0)");g.addColorStop(1,`rgba(255,80,10,${.32*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.fillStyle=`rgba(120,20,0,${.1*f})`;ctx.fillRect(0,0,W,H);
    // labaredas em pixel na borda de baixo
    const C=["#5a0c04","#b8200c","#f0501e","#ff9a3a","#ffe070"];
    for(let x=0;x<W;x++){const h=Math.max(1,Math.round(5+3*Math.sin(x*.35+t*.9)+2*Math.sin(x*.13-t*.6)+(Math.sin(x*12.9898)*43758%1)*2));
      for(let i=0;i<h;i++){ctx.globalAlpha=.85*f*(1-i/(h+2));ctx.fillStyle=C[Math.min(4,Math.floor(i/h*5))];ctx.fillRect(x,H-1-i,1,1);}}
    ctx.globalAlpha=1;
    // selo sob o dono
    const p=st.geo[side].plat,cx=p.x+p.w/2,cy=p.y+p.h*.45,rx=p.w*.46,ry=Math.max(5,p.h*.34);
    for(let k=0;k<2;k++){const r=k?.72:1,n=Math.round((rx+ry)*2.2*r),off=(k?-1:1)*now/1500;
      for(let i=0;i<n;i++){const a=i/n*Math.PI*2+off;if(((i+Math.floor(now/90))%6)<(k?2:4)){ctx.globalAlpha=(.55+.35*Math.sin(now/200+i))*f;ctx.fillStyle=k?"#ffe070":"#ff7a1a";ctx.fillRect(Math.round(cx+Math.cos(a)*rx*r),Math.round(cy+Math.sin(a)*ry*r),1,1);}}}
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2+now/2200;const x=cx+Math.cos(a)*rx*.86,y=cy+Math.sin(a)*ry*.86;ctx.globalAlpha=.8*f;ctx.fillStyle="#fff2a8";ctx.fillRect(Math.round(x),Math.round(y)-1,1,3);ctx.fillRect(Math.round(x)-1,Math.round(y),3,1);}
    ctx.globalAlpha=1;
    // brasas
    let n=0;for(const q of st.parts)if(q.k==="ember")n++;
    const want=Math.round(70*dens(st));for(;n<want;n++)st.parts.push({k:"ember",side:1,x:R(0,W),y:R(H*.5,H+4),vy:-R(.25,.9),ph:R(0,6.3),age:0,life:RI(60,160),c:Math.random()<.5?"#ffb02a":(Math.random()<.5?"#ff6a1a":"#ffe070")});
  }

  const domFocus=(st,kind)=>st.focus==="domain"||st.focus==="domain-"+kind;
  function sigilRing(st,ctx,now,side,cols,spin,dash){
    const p=st.geo[side].plat,cx=p.x+p.w/2,cy=p.y+p.h*.45,rx=p.w*.46,ry=Math.max(5,p.h*.34);
    for(let k=0;k<2;k++){const r=k?.72:1,n=Math.round((rx+ry)*2.2*r),off=(k?-1:1)*now/spin;
      for(let i=0;i<n;i++){const a=i/n*Math.PI*2+off;if(((i+Math.floor(now/90))%dash)<(k?2:dash-2)){ctx.globalAlpha=.55+.35*Math.sin(now/200+i);ctx.fillStyle=cols[k];ctx.fillRect(Math.round(cx+Math.cos(a)*rx*r),Math.round(cy+Math.sin(a)*ry*r),1,1);}}}
    ctx.globalAlpha=1;return {cx,cy,rx,ry};
  }
  function domainWind(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"wind")?1.5:1,dir=side==="me"?1:-1;
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(170,235,255,${.22*f})`);g.addColorStop(1,"rgba(170,235,255,0)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    for(let j=0;j<6;j++){const y0=H*(.12+j*.15),sp=(now/18)*(1+j*.15)*dir;
      for(let x=0;x<W;x++){const ph=((x-sp)%22+22)%22;if(ph>11)continue;const y=Math.round(y0+Math.sin(x*.035+now/900+j*1.7)*5);
        ctx.globalAlpha=(.3+.4*(1-ph/11))*f;ctx.fillStyle=j%2?"#ffffff":"#bfeeff";ctx.fillRect(x,y,1,1);}}
    ctx.globalAlpha=1;
    const c=sigilRing(st,ctx,now,side,["#8fe0ff","#ffffff"],700,5);
    for(let i=0;i<3;i++){const a=now/300+i*2.1,r=c.rx*.35;ctx.fillStyle="#e8fbff";ctx.globalAlpha=.7;ctx.fillRect(Math.round(c.cx+Math.cos(a)*r),Math.round(c.cy-6+Math.sin(a)*r*.4),2,1);}ctx.globalAlpha=1;
    let n=0;for(const q of st.parts)if(q.k==="feather")n++;
    for(;n<Math.round(24*dens(st));n++)st.parts.push({k:"feather",side:1,dir,x:dir>0?R(-30,W*.6):R(W*.4,W+30),y:R(H*.05,H*.9),vx:dir*R(1.2,2.6),ph:R(0,6.3),age:0,life:RI(90,200)});
  }
  function domainRock(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"rock")?1.5:1;
    ctx.fillStyle=`rgba(150,112,62,${.2*f})`;ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,"rgba(170,130,70,0)");g.addColorStop(1,`rgba(170,130,70,${.3*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const c=sigilRing(st,ctx,now,side,["#e8c888","#fff0c8"],2600,7);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2+now/2600;spr(ctx,"rock",c.cx+Math.cos(a)*c.rx*.95,c.cy-c.ry*.4+Math.sin(a)*c.ry*.9+Math.sin(now/350+i)*1.5,.95);}
    // fragmentos grandes flutuando pelo campo
    for(let i=0;i<7;i++){const x=((i*71+now/(40+i*6))%(W+40))-20,y=H*(.18+((i*37)%60)/100)+Math.sin(now/500+i)*3;spr(ctx,"rock",x,y,.85*f);}
    let n=0;for(const q of st.parts)if(q.k==="grit")n++;
    for(;n<Math.round(150*dens(st));n++)st.parts.push({k:"grit",side:1,x:R(-10,W),y:R(0,H),vx:R(1.5,4),vy:R(-.2,.2),c:Math.random()<.5?"#e2c690":"#b08850",a:R(.4,.85)});
  }
  function domainPoison(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"poison")?1.5:1,t=now/600;
    ctx.fillStyle=`rgba(70,20,90,${.2*f})`;ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,"rgba(120,200,60,0)");g.addColorStop(1,`rgba(110,40,150,${.35*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // nuvens de miasma
    for(let i=0;i<8;i++){const x=((i*83+now/(70+i*11))%(W+60))-30,y=H*(.25+((i*29)%55)/100)+Math.sin(t+i)*4,r=8+(i%3)*4;
      for(let dy=-r;dy<=r;dy+=1){const w=Math.round(Math.sqrt(r*r-dy*dy)*1.6);if(((dy+i)&1))continue;ctx.globalAlpha=.1*f;ctx.fillStyle=i%2?"#b060d8":"#7ac83a";ctx.fillRect(Math.round(x-w),Math.round(y+dy),w*2,1);}}
    // poças borbulhando na borda de baixo
    for(let x=0;x<W;x++){const h=Math.round(3+2*Math.sin(x*.09+t*2)+Math.sin(x*.23-t));for(let i=0;i<h;i++){ctx.globalAlpha=.8*f;ctx.fillStyle=i===h-1?"#c8f070":i<2?"#4a1a5a":"#8a3aa8";ctx.fillRect(x,H-1-i,1,1);}}
    ctx.globalAlpha=1;
    const c=sigilRing(st,ctx,now,side,["#b060d8","#c8f070"],1600,5);
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2-now/1800;const x=c.cx+Math.cos(a)*c.rx*.85,y=c.cy+Math.sin(a)*c.ry*.85;ringPx(ctx,x,y,1.5,1.5,"#c8f070",.8);}
    let n=0;for(const q of st.parts)if(q.k==="tbub")n++;
    for(;n<Math.round(36*dens(st));n++)st.parts.push({k:"tbub",side:1,x:R(0,W),y:R(H*.55,H+4),vy:-R(.15,.45),ph:R(0,6.3),age:0,life:RI(60,160),r:Math.random()<.3?2:1,c:Math.random()<.5?"#c8f070":"#d090ff"});
  }
  const pxLine=(ctx,x0,y0,x1,y1)=>{const n=Math.max(1,Math.round(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)ctx.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1);};
  /* teia num canto: raios e fios que balançam */
  function webAt(ctx,cx,cy,r,a0,a1,now,al){
    const N=6,P=[];ctx.fillStyle="#f6fff0";for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N;P.push([Math.cos(a),Math.sin(a)]);ctx.globalAlpha=al*.75;pxLine(ctx,cx,cy,cx+P[i][0]*r,cy+P[i][1]*r);}
    for(let k=1;k<=5;k++){const q=r*k/5.4+Math.sin(now/700+k)*.8;ctx.globalAlpha=al*(1-k*.09);for(let i=0;i<N;i++){const mx=(P[i][0]+P[i+1][0])/2*q*.88,my=(P[i][1]+P[i+1][1])/2*q*.88;pxLine(ctx,cx+P[i][0]*q,cy+P[i][1]*q,cx+mx,cy+my);pxLine(ctx,cx+mx,cy+my,cx+P[i+1][0]*q,cy+P[i+1][1]*q);}}
    ctx.globalAlpha=1;}
  function domainBug(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"bug")?1.4:1;
    ctx.fillStyle=`rgba(90,104,16,${.2*f})`;ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,"rgba(190,210,60,0)");g.addColorStop(1,`rgba(170,190,40,${.3*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const r=Math.min(W,H)*.52;webAt(ctx,0,0,r,0,Math.PI/2,now,.7*f);webAt(ctx,W-1,0,r,Math.PI/2,Math.PI,now,.7*f);webAt(ctx,0,H-1,r*.6,-Math.PI/2,0,now,.55*f);webAt(ctx,W-1,H-1,r*.6,-Math.PI,-Math.PI/2,now,.55*f);
    // orvalho brilhando nos fios
    for(let i=0;i<9;i++){const x=(i*47)%W,y=(i*31)%Math.round(H*.5);if(Math.sin(now/300+i*2)>.6)spr(ctx,"spark",x,y,.8);}
    const c=sigilRing(st,ctx,now,side,["#c8e048","#fbffd8"],1500,6);
    // favos no chão do dono
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2+now/2400,x=c.cx+Math.cos(a)*c.rx*.6,y=c.cy+Math.sin(a)*c.ry*.6;ctx.globalAlpha=.75;ctx.fillStyle="#ffd84a";for(const [p,q] of [[-2,0],[2,0],[-1,-1],[0,-1],[1,-1],[-1,1],[0,1],[1,1]])ctx.fillRect(Math.round(x+p),Math.round(y+q),1,1);}ctx.globalAlpha=1;
    let n=0;for(const q of st.parts)if(q.k==="moth")n++;
    for(;n<Math.round(30*dens(st));n++)st.parts.push({k:"moth",side:1,x:R(0,W),y:R(H*.1,H*.92),vx:R(-.5,.5),ph:R(0,6.3),age:0,life:RI(120,300),c:Math.random()<.5?"#f0ffb0":"#ffd84a"});
  }
  function domainElectric(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"electric")?1.4:1;
    ctx.fillStyle=`rgba(40,34,90,${.24*f})`;ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(255,225,70,${.2*f})`);g.addColorStop(.45,"rgba(255,225,70,0)");g.addColorStop(1,`rgba(255,215,50,${.24*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // raios caindo: um sorteio novo a cada 1/3 de segundo
    const sl=Math.floor(now/330),ag=(now%330)/330;
    for(let j=0;j<2;j++){let s=(sl*7919+j*104729)%233280;const rn=()=>(s=(s*9301+49297)%233280)/233280;if(rn()<.35)continue;
      let x=rn()*W,y=0;const e=H*(.45+rn()*.45);for(;y<e;){const nx=x+(rn()-.5)*22,ny=Math.min(e,y+5+rn()*9);ctx.globalAlpha=(1-ag)*.95*f;ctx.fillStyle="#ffd21e";pxLine(ctx,x-1,y,nx-1,ny);pxLine(ctx,x+1,y,nx+1,ny);ctx.fillStyle="#fffef0";pxLine(ctx,x,y,nx,ny);if(rn()<.3){ctx.fillStyle="#ffe45c";pxLine(ctx,nx,ny,nx+(rn()-.5)*26,ny+6+rn()*8);}x=nx;y=ny;}
      ctx.globalAlpha=(1-ag)*.6;ringPx(ctx,x,y,3+ag*12,1.5+ag*4,"#fff27a",(1-ag)*.8);}
    ctx.globalAlpha=1;
    // corrente correndo no chão
    for(let x=0;x<W;x++){const y=Math.round(H-3-Math.abs(((x+now/14)%18)-9)*.45-Math.sin(x*.2+now/90));ctx.globalAlpha=.8*f;ctx.fillStyle=(x+sl)%5?"#ffd21e":"#ffffff";ctx.fillRect(x,y,1,1);}ctx.globalAlpha=1;
    const c=sigilRing(st,ctx,now,side,["#ffe45c","#ffffff"],600,5);
    for(let i=0;i<4;i++){const a=i/4*Math.PI*2+now/500,x=c.cx+Math.cos(a)*c.rx*.9,y=c.cy+Math.sin(a)*c.ry*.9;ctx.fillStyle="#fff9c0";pxLine(ctx,x,y-4,x-1,y-1);pxLine(ctx,x-1,y-1,x+1,y-1);pxLine(ctx,x+1,y-1,x,y+2);}
    let n=0;for(const q of st.parts)if(q.k==="volt")n++;
    for(;n<Math.round(34*dens(st));n++)st.parts.push({k:"volt",side:1,x:R(0,W),y:R(H*.15,H),vx:R(-1.4,1.4),vy:R(-1.2,.8),age:0,life:RI(14,46),c:"#ffe45c"});
  }
  function domainGrass(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"grass")?1.4:1,t=now/900;
    ctx.fillStyle=`rgba(16,70,26,${.2*f})`;ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,H*.4,0,H);g.addColorStop(0,"rgba(90,190,70,0)");g.addColorStop(1,`rgba(40,140,50,${.36*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // cipós pendurados e trepadeiras subindo pelos lados
    for(let i=0;i<9;i++){const x0=(i+.5)*W/9,L=H*(.12+((i*37)%22)/100);for(let y=0;y<L;y++){const x=x0+Math.sin(y*.12+t+i)*(y*.09);ctx.globalAlpha=.9*f;ctx.fillStyle="#1f6a30";ctx.fillRect(Math.round(x),y,2,1);if(y%6===3){ctx.fillStyle=y%12===3?"#8fe06a":"#4fb84a";ctx.fillRect(Math.round(x)+(y%12===3?2:-2),y,2,2);}}}
    for(const sd of [0,1])for(let y=H;y>H*.22;y--){const x=(sd?W-5:4)+Math.sin(y*.11+t*.6+sd*2)*3.4;ctx.globalAlpha=.95*f;ctx.fillStyle="#1f6a30";ctx.fillRect(Math.round(x)-1,y,3,1);ctx.fillStyle="#3f9a40";ctx.fillRect(Math.round(x)-1,y,1,1);if(y%9===0){ctx.fillStyle="#9be07a";ctx.fillRect(Math.round(x)+(y%18?2:-4),y-1,3,2);}if(y%31===0){ctx.fillStyle="#ff9ec4";ctx.fillRect(Math.round(x)-1,y-1,3,3);ctx.fillStyle="#fff2a8";ctx.fillRect(Math.round(x),y,1,1);}}
    // capim na borda de baixo
    for(let x=0;x<W;x++){const h=Math.round(4+2*Math.sin(x*.7)+2*Math.sin(x*1.9+1)+Math.sin(x*.07+t*2));for(let i=0;i<h;i++){ctx.globalAlpha=.95*f;ctx.fillStyle=i>h-2?"#a8ec78":i>h/2?"#4fb84a":"#1f6a30";ctx.fillRect(x,H-1-i,1,1);}}
    ctx.globalAlpha=1;
    // grade de raízes em volta do lado inimigo
    {const p=st.geo[side==="me"?"foe":"me"].plat,cx=p.x+p.w/2,cy=p.y+p.h*.45,rx=p.w*.47,ry=Math.max(5,p.h*.36);
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry,h=7+((i*5)%5)+Math.sin(t*2+i)*1.5;for(let k=0;k<h;k++){const q=x+Math.sin(k*.5+i)*1.3+(cx-x)*k*.006;ctx.globalAlpha=.9;ctx.fillStyle=k>h-2?"#8a6a3a":"#5a4020";ctx.fillRect(Math.round(q),Math.round(y-k),2,1);}ctx.fillStyle="#7fd05a";ctx.fillRect(Math.round(x)+1,Math.round(y-h),2,1);}ctx.globalAlpha=1;}
    const c=sigilRing(st,ctx,now,side,["#8fe06a","#e8ffc8"],2000,6);const k=(now%1800)/1800;ringPx(ctx,c.cx,c.cy,c.rx*(1-k*.8),c.ry*(1-k*.8),"#c8ffa0",.7*k);
    let n=0;for(const q of st.parts)if(q.k==="petal")n++;
    for(;n<Math.round(34*dens(st));n++)st.parts.push({k:"petal",side:1,x:R(-10,W),y:R(-6,H*.8),vx:R(.1,.6),vy:R(.15,.45),ph:R(0,6.3),age:0,life:RI(120,260),fl:Math.random()<.3});
  }
  /* cristal de gelo em pixel: base (x,y), altura h, inclinação k */
  function shardPx(ctx,x,y,h,w,k,a){for(let i=0;i<h;i++){const q=1-i/h,hw=Math.max(.6,w*Math.min(1,q*1.7)),cx=x+k*i;ctx.globalAlpha=a;ctx.fillStyle="#5aa8dc";ctx.fillRect(Math.round(cx-hw),Math.round(y-i),Math.round(hw*2)+1,1);ctx.fillStyle="#c8f0ff";ctx.fillRect(Math.round(cx-hw),Math.round(y-i),Math.max(1,Math.round(hw)),1);ctx.fillStyle="#ffffff";ctx.fillRect(Math.round(cx-hw),Math.round(y-i),1,1);}ctx.globalAlpha=1;}
  function domainIce(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"ice")?1.4:1,t=now/1000;
    ctx.fillStyle=`rgba(20,60,120,${.24*f})`;ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,"rgba(200,240,255,0)");g.addColorStop(1,`rgba(210,244,255,${.4*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // aurora
    for(let j=0;j<3;j++)for(let x=0;x<W;x+=1){const y=H*(.06+j*.05)+Math.sin(x*.035+t*.7+j*1.9)*5+Math.sin(x*.012-t*.4+j)*6,h=10+6*Math.sin(x*.05+t+j*2);for(let i=0;i<h;i+=2){ctx.globalAlpha=.2*f*(1-i/h);ctx.fillStyle=j===0?"#7affd8":j===1?"#7ac8ff":"#c89aff";ctx.fillRect(x,Math.round(y+i),1,1);}}
    // cristais nas bordas e pingentes no alto
    for(let i=0;i<9;i++){const L=i<5,x=L?i*7-2:W+2-(i-5)*8,h=H*(.34-((L?i:i-5)*.055))+((i*5)%4);shardPx(ctx,x,H-1,h,4.2,(L?1:-1)*(.12+i%3*.07),.95*f);}
    for(let i=0;i<W/9;i++){const h=3+((i*37)%9);for(let k=0;k<h;k++){ctx.globalAlpha=.85*f;ctx.fillStyle=k%3?"#c8f0ff":"#ffffff";ctx.fillRect(i*9+((i*13)%5)+(k>h*.5?1:0),k,k>h*.6?1:3,1);}}
    // geada no chão
    for(let x=0;x<W;x++){const h=2+Math.round(1.5*Math.sin(x*.9)+1.5*Math.sin(x*.31));for(let i=0;i<h;i++){ctx.globalAlpha=.9*f;ctx.fillStyle=i===h-1?"#ffffff":"#bfe8ff";ctx.fillRect(x,H-1-i,1,1);}}
    ctx.globalAlpha=1;const c=sigilRing(st,ctx,now,side,["#8fdcff","#ffffff"],2400,6);
    // floco girando sob o dono
    for(let k=0;k<6;k++){const a=k/6*Math.PI*2+now/3000,x=c.cx+Math.cos(a)*c.rx*.62,y=c.cy+Math.sin(a)*c.ry*.62;ctx.fillStyle="#e8fbff";ctx.globalAlpha=.7;pxLine(ctx,c.cx,c.cy,x,y);for(const d of [-.5,.5])pxLine(ctx,c.cx+(x-c.cx)*.6,c.cy+(y-c.cy)*.6,c.cx+Math.cos(a+d*.6)*c.rx*.58,c.cy+Math.sin(a+d*.6)*c.ry*.58);}ctx.globalAlpha=1;
    for(let i=0;i<8;i++)if(Math.sin(now/260+i*2.3)>.75)spr(ctx,"spark",(i*53+17)%W,H*(.2+((i*29)%65)/100),.9);
  }
  function domainDark(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"dark")?1.15:1,t=now/1000;
    ctx.fillStyle=`rgba(6,3,18,${.56*f})`;ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,H*.35,0,H);g.addColorStop(0,"rgba(80,20,110,0)");g.addColorStop(1,`rgba(70,16,100,${.42*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // eclipse: coroa em raios, anel e disco preto
    const ex=W*.5,ey=H*.2,r=Math.max(8,Math.min(W,H)*.115);
    for(let i=0;i<44;i++){const a=i/44*Math.PI*2,l=r*(1.35+.35*Math.sin(i*2.4+t*2)+.2*Math.sin(i*5.1-t*3));ctx.fillStyle=i%3?"#ff9a5a":"#ffe0a0";ctx.globalAlpha=.5;pxLine(ctx,ex+Math.cos(a)*r,ey+Math.sin(a)*r,ex+Math.cos(a)*l,ey+Math.sin(a)*l);}
    disc(ctx,ex,ey,r*1.5,"#ff7a4a",.12);disc(ctx,ex,ey,r*1.16,"#ffd08a",.75);disc(ctx,ex,ey,r*1.06,"#fff4d8",.95);disc(ctx,ex+.6,ey,r,"#07040f",1);
    {const k=.5+.5*Math.sin(t*1.7);spr(ctx,"spark",ex-r*.72,ey-r*.72,k);ctx.globalAlpha=k;ctx.fillStyle="#ffffff";ctx.fillRect(Math.round(ex-r*.72)-3,Math.round(ey-r*.72),7,1);ctx.fillRect(Math.round(ex-r*.72),Math.round(ey-r*.72)-3,1,7);ctx.globalAlpha=1;}
    // sombras subindo pelas bordas, com olhos
    for(let x=0;x<W;x++){const e=Math.min(x,W-1-x)/(W*.5),h=Math.round(5+22*Math.pow(1-e,3)+3*Math.sin(x*.16+t*1.6)+2*Math.sin(x*.37-t*2.2));for(let i=0;i<h;i++){ctx.globalAlpha=.92*f*(1-i/(h+3));ctx.fillStyle=i>h-3?"#5a2a8a":"#0a0616";ctx.fillRect(x,H-1-i,1,1);}}
    for(let i=0;i<5;i++){const x=[.05,.12,.9,.96,.84][i]*W,y=H*[.8,.9,.78,.88,.93][i],o=Math.sin(t*1.3+i*1.7)>-.5?1:0;if(o){ctx.globalAlpha=.95;ctx.fillStyle="#ff4a7a";ctx.fillRect(Math.round(x)-2,Math.round(y),2,1);ctx.fillRect(Math.round(x)+2,Math.round(y),2,1);}}
    ctx.globalAlpha=1;
    // luz da coroa sobre o lado do dono
    const c=sigilRing(st,ctx,now,side,["#b060ff","#ffb08a"],1900,6);ringPx(ctx,c.cx,c.cy,c.rx*.5,c.ry*.5,"#ffd08a",.7);for(let y=-2;y<=2;y++)for(let x=-6;x<=6;x++)if(x*x/36+y*y/4<=1&&(x-1.5)*(x-1.5)/30+y*y/4>1){ctx.globalAlpha=.8;ctx.fillStyle="#ffd08a";ctx.fillRect(Math.round(c.cx+x),Math.round(c.cy+y),1,1);}
    ctx.globalAlpha=1;let n=0;for(const q of st.parts)if(q.k==="shade")n++;
    for(;n<Math.round(38*dens(st));n++)st.parts.push({k:"shade",side:1,x:R(0,W),y:R(H*.35,H+4),vy:-R(.12,.45),ph:R(0,6.3),age:0,life:RI(70,190),r:Math.random()<.35?2:1,c:["#7a3ab8","#b060ff","#ff5a8a","#1a0a2a"][RI(0,3)]});
  }
  function domainPsychic(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"psychic")?1.35:1,t=now/1000;
    ctx.fillStyle=`rgba(70,16,96,${.26*f})`;ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(255,110,210,${.24*f})`);g.addColorStop(.5,"rgba(150,70,220,0)");g.addColorStop(1,`rgba(255,120,220,${.24*f})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const ex=W*.5,ey=H*.4,m=Math.hypot(W,H)*.55;
    // ondas mentais saindo do centro
    for(let i=0;i<7;i++){const k=((t*.16+i/7)%1);ringPx(ctx,ex,ey,k*m,k*m*.6,i%2?"#ff9ee0":"#b48cff",.55*f*(1-k),1);ringPx(ctx,ex,ey,k*m+1.5,k*m*.6+1,"#ffffff",.16*f*(1-k),2);}
    // o olho da mente, que pisca
    {const b=Math.abs(((t*.45)%3)-1.5)<.06?.12:1,w=Math.min(W,H)*.2,h=w*.5*b;ctx.fillStyle="#ffe0fa";for(let x=-w;x<=w;x++){const y=h*Math.pow(Math.cos(x/w*Math.PI/2),.8);ctx.globalAlpha=.75*f;ctx.fillRect(Math.round(ex+x),Math.round(ey-y),1,1);ctx.fillRect(Math.round(ex+x),Math.round(ey+y),1,1);ctx.globalAlpha=.14*f;ctx.fillRect(Math.round(ex+x),Math.round(ey-y),1,Math.max(1,Math.round(y*2)));}
      if(b===1){const lx=Math.sin(t*.8)*w*.18;disc(ctx,ex+lx,ey,h*.66,"#ff5ac0",.6*f);disc(ctx,ex+lx,ey,h*.42,"#5a1a8a",.85*f);disc(ctx,ex+lx-h*.18,ey-h*.2,1.4,"#ffffff",.95);}}
    // losangos flutuando
    for(let i=0;i<8;i++){const x=(i*61+t*(5+i%3*3))%(W+24)-12,y=H*(.14+((i*41)%70)/100)+Math.sin(t*1.4+i)*4,r=3+i%3;ctx.fillStyle=i%2?"#ff9ee0":"#c8a8ff";ctx.globalAlpha=.8*f;for(const [a,b,c,d] of [[0,-r,r*.7,0],[r*.7,0,0,r],[0,r,-r*.7,0],[-r*.7,0,0,-r]])pxLine(ctx,x+a,y+b,x+c,y+d);ctx.globalAlpha=.25*f;disc(ctx,x,y,r*.5,"#ffffff",.3);}
    ctx.globalAlpha=1;const c=sigilRing(st,ctx,now,side,["#ff7ad0","#ffffff"],900,5);
    for(let k=0;k<2;k++){const a0=t*(k?-1:1)*1.1;ctx.fillStyle=k?"#c8a8ff":"#ffd0f4";ctx.globalAlpha=.85;const P=[0,1,2].map(i=>[c.cx+Math.cos(a0+i*2.094+k*1.047)*c.rx*.62,c.cy+Math.sin(a0+i*2.094+k*1.047)*c.ry*.62]);for(let i=0;i<3;i++)pxLine(ctx,...P[i],...P[(i+1)%3]);}
    ctx.globalAlpha=1;let n=0;for(const q of st.parts)if(q.k==="mind")n++;
    for(;n<Math.round(44*dens(st));n++)st.parts.push({k:"mind",side:1,cx:R(W*.1,W*.9),cy:R(H*.15,H*.85),a:R(0,6.3),va:(Math.random()<.5?-1:1)*R(.02,.06),r:R(3,22),age:0,life:RI(90,240),c:["#ff9ee0","#ffffff","#c8a8ff"][RI(0,2)]});
  }
  function domainWater(st,ctx,now,side){
    const W=st.W,H=st.H,f=domFocus(st,"water")?1.5:1,t=now/400;
    ctx.fillStyle=`rgba(20,90,200,${.16*f})`;ctx.fillRect(0,0,W,H);
    // luz cáustica
    for(let j=0;j<5;j++){ctx.globalAlpha=.08*f;ctx.fillStyle="#bfeaff";for(let y=0;y<H;y+=2){const x=Math.round((j*W/5+y*.6+Math.sin(y*.08+t+j)*6+now/60)%(W+20))-10;ctx.fillRect(x,y,2,1);}}
    ctx.globalAlpha=1;
    // ondas na borda de baixo
    for(let x=0;x<W;x++){const h1=Math.round(7+3*Math.sin(x*.07+t)+2*Math.sin(x*.19-t*1.3)),h2=Math.round(4+2*Math.sin(x*.11-t*1.1+1));
      for(let i=0;i<h1;i++){ctx.globalAlpha=.75*f;ctx.fillStyle=i<h2?"#0a3a8a":"#2a7ad8";ctx.fillRect(x,H-1-i,1,1);}
      ctx.globalAlpha=.9*f;ctx.fillStyle="#dff4ff";ctx.fillRect(x,H-1-h1,1,1);if((x+Math.floor(now/120))%9===0)ctx.fillRect(x,H-2-h1,1,1);}
    ctx.globalAlpha=1;
    const c=sigilRing(st,ctx,now,side,["#6ac0ff","#dff4ff"],1800,6);
    const k=(now%1400)/1400;ringPx(ctx,c.cx,c.cy,c.rx*(.3+k*.9),c.ry*(.3+k*.9),"#bfeaff",.6*(1-k));
    for(const r of st.ripples){const age=(now-r.t)/900;if(age<1)ringPx(ctx,r.x,r.y,age*18,age*7,"#dff4ff",.8*(1-age));}
    let n=0;for(const q of st.parts)if(q.k==="bubble")n++;
    for(;n<Math.round(40*dens(st));n++)st.parts.push({k:"bubble",side:1,x:R(0,W),y:R(H*.4,H+6),vy:-R(.2,.6),ph:R(0,6.3),age:0,life:RI(80,200),r:Math.random()<.2?2:1});
  }

  /* Terrenos: o chão muda de cor e ganha vida (eletricidade, grama, runas, névoa) */
  function terrainFx(st,ctx,now,kind){
    const W=st.W,H=st.H,f=st.focus==="ter-"+kind?1.6:1,G=H*.5;
    const C={electric:["255,220,60","#fff27a","#ffe23f"],grassy:["90,200,90","#9cf07a","#3fae4a"],psychic:["240,90,170","#ff9ccb","#c04aa0"],misty:["250,190,230","#ffe6f6","#f8a8d8"]}[kind];if(!C)return;
    const g=ctx.createLinearGradient(0,G,0,H);g.addColorStop(0,`rgba(${C[0]},0)`);g.addColorStop(1,`rgba(${C[0]},${.32*f})`);ctx.fillStyle=g;ctx.fillRect(0,G,W,H-G);
    if(kind==="electric"){
      ctx.fillStyle="#fff27a";for(let y=Math.ceil(G);y<H;y+=6){ctx.globalAlpha=.08*f*(y-G)/(H-G)*3;ctx.fillRect(0,y,W,1);}
      if(!st.zaps)st.zaps=[];if(Math.random()<.35)st.zaps.push({x:R(0,W),y:R(G+8,H-2),n:RI(5,12),t:now,s:Math.random()*1e4});
      st.zaps=st.zaps.filter(z=>now-z.t<160);
      for(const z of st.zaps){let x=z.x,y=z.y;ctx.globalAlpha=.9*f;for(let i=0;i<z.n;i++){x+=(Math.sin(z.s+i*7)>0?1:-1);y+=(i%3===0?(Math.sin(z.s*i)>0?1:-1):0);ctx.fillStyle=i%2?"#ffffff":"#ffe23f";ctx.fillRect(Math.round(x+i),Math.round(y),1,1);}}
      if(Math.random()<.3)st.parts.push({k:"bit",x:R(0,W),y:R(G+6,H),vx:R(-.6,.6),vy:-R(.6,1.4),g:.08,life:RI(8,16),age:0,c:Math.random()<.5?"#fff27a":"#ffffff",side:1});
    }else if(kind==="grassy"){
      for(let x=0;x<W;x+=2){const base=H-1,h=2+((x*37)%5)+Math.round(Math.sin(now/400+x*.2)),sw=Math.round(Math.sin(now/500+x*.15)*1);
        ctx.globalAlpha=.85*f;ctx.fillStyle=(x/2)%3?"#3fae4a":"#7bd65a";for(let i=0;i<h;i++)ctx.fillRect(x+(i>h/2?sw:0),base-i,1,1);
        if((x*13)%23===0){ctx.fillStyle=(x%4)?"#ffd8f0":"#fff27a";ctx.fillRect(x+sw,base-h-1,1,1);}}
      if(Math.random()<.25)st.parts.push({k:"bit",x:R(0,W),y:R(G+10,H),vx:R(-.2,.2),vy:-R(.2,.5),g:0,life:RI(30,60),age:0,c:"#c6f29a",side:1});
    }else if(kind==="psychic"){
      if(!st.runes||now-st.runeT>420){st.runeT=now;(st.runes=st.runes||[]).push({x:R(W*.05,W*.95),y:R(G+10,H-6),t:now});st.runes=st.runes.filter(r=>now-r.t<1600);}
      for(const r of st.runes){const a=(now-r.t)/1600;ringPx(ctx,r.x,r.y,4+a*16,2+a*6,a<.5?"#ff9ccb":"#c04aa0",.7*(1-a)*f);ringPx(ctx,r.x,r.y,2+a*8,1+a*3,"#ffd6e8",.5*(1-a)*f);}
      for(let i=0;i<3;i++){const x=(i*W/3+now/30)%W,y=G+(H-G)*(.3+.2*i)+Math.sin(now/400+i)*2;spr(ctx,"spark",x,y,.5*f);}
    }else if(kind==="misty"){
      for(let i=0;i<6;i++){const y=Math.round(G+(H-G)*(i/6)+Math.sin(now/1200+i)*3),x0=((i*97+now/(50+i*9))%(W+80))-40,len=40+(i%3)*18;
        for(let r=0;r<3;r++){ctx.globalAlpha=(.12+.06*(1-r/3))*f;ctx.fillStyle=r?"#ffe6f6":"#ffffff";ctx.fillRect(Math.round(x0+r*4),y+r,len-r*8,1);}}
      if(Math.random()<.2)st.parts.push({k:"glint",x:R(0,W),y:R(G,H-4),age:0,life:18,c:"#ffd8f0",side:1});
    }
    ctx.globalAlpha=1;
  }
  function sideFx(st,ctx,now,side,s){
    if(!s)return;
    if(s.veil)dome(st,ctx,now,side,"veil",1.18);
    if(s.light)dome(st,ctx,now,side,"light",s.reflect?1.1:1);
    if(s.reflect)dome(st,ctx,now,side,"reflect",1);
    const m=st.geo[side].mon,dir=side==="me"?1:-1;
    if(s.tailwind){const want=Math.round(26*dens(st));let n=0;for(const p of st.parts)if(p.k==="wind"&&p.sd===side)n++;
      for(;n<want;n++){const leaf=Math.random()<.22;st.parts.push({k:leaf?"leaf":"wind",sd:side,side:1,x:dir>0?R(-30,st.W*.55):R(st.W*.45,st.W+30),y:R(m.y-m.h*.1,m.y+m.h*1.1),vx:dir*R(2,4)*(leaf?.6:1),len:RI(5,14),ph:R(0,6.3),age:0,life:RI(40,90)});}}
    if(s.royal&&Math.random()<.35)st.parts.push({k:"gold",side:1,x:m.x+R(0,m.w),y:m.y+m.h*R(.4,1),vy:-R(.2,.5),age:0,life:RI(30,60)});
  }

  function step(st,ctx,now){
    const W=st.W,H=st.H,ptr=st.ptr,w=st.w;
    let count=0;for(const p of st.parts)if(p.k===w)count++;
    const want=target(st);for(let i=count;i<want&&i<count+12;i++){const p=spawn(st,w,false);if(p)st.parts.push(p);}
    const keep=[];
    for(const p of st.parts){let alive=true;
      switch(p.k){
        case "rain":{p.x+=p.vx;p.y+=p.vy;
          if(ptr&&Math.abs(p.x-ptr.x)<11&&p.y>ptr.y-12&&p.y<ptr.y-2){st.parts.push({k:"spl",x:p.x,y:p.y,t:0,side:1});alive=false;break;}
          if(p.y>=p.gy){if(p.gy<H)st.parts.push({k:"spl",x:p.x,y:p.gy,t:0,side:1});alive=w==="rain"?(Object.assign(p,spawn(st,"rain",false)),true):false;break;}
          ctx.globalAlpha=p.a*(st.focus==="rain"?1:.85);ctx.fillStyle="#d4e6ff";for(let i=0;i<p.len;i++)ctx.fillRect(Math.round(p.x-p.vx/p.vy*i),Math.round(p.y-i),1,1);break;}
        case "spl":{p.t++;const r=p.t*(p.big?1:.6);ctx.globalAlpha=Math.max(0,.8-p.t/(p.big?14:9));ctx.fillStyle="#e4f0ff";
          ctx.fillRect(Math.round(p.x-r),Math.round(p.y),1,1);ctx.fillRect(Math.round(p.x+r),Math.round(p.y),1,1);if(p.t<4)ctx.fillRect(Math.round(p.x),Math.round(p.y-p.t),1,1);
          if(p.big)ringPx(ctx,p.x,p.y,r,r*.4,"#e4f0ff",Math.max(0,.6-p.t/14));alive=p.t<(p.big?14:9);break;}
        case "sun":{p.age++;p.y+=p.vy;p.x+=Math.sin(p.age/30+p.ph)*.15;const tw=.5+.5*Math.sin(p.age/8+p.ph),a=Math.min(1,p.age/40,(p.life-p.age)/40);
          if(tw>.85)spr(ctx,"spark",p.x,p.y,a);else{ctx.globalAlpha=a*.8;ctx.fillStyle="#fff2b0";ctx.fillRect(Math.round(p.x),Math.round(p.y),1,1);}
          alive=p.age<p.life&&p.y>-3;if(!alive&&w==="sun"){Object.assign(p,spawn(st,"sun",false));alive=true;}break;}
        case "sand":{if(ptr){const dx=p.x-ptr.x,dy=p.y-ptr.y,d2=dx*dx+dy*dy;if(d2<400){const d=Math.sqrt(d2)||1;p.x+=-dy/d*3;p.y+=dx/d*3;}}
          p.x+=p.vx;p.y+=p.vy+Math.sin((p.x+now/20)*.05)*.3;ctx.globalAlpha=p.a;ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),p.big?3:2,1);
          if(p.x>W+4){if(w==="sand"){Object.assign(p,spawn(st,"sand",false));}else alive=false;}break;}
        case "hail":{p.x+=p.vx;p.y+=p.vy;if(p.b)p.vy+=.35;
          if(ptr&&!p.b&&Math.abs(p.x-ptr.x)<9&&Math.abs(p.y-ptr.y)<9){p.b=1;p.vy=-2;p.vx=R(-1.5,1.5);burst(st,p.x,p.y,3,"up","#e8f7ff");}
          if(!p.b&&p.y>=p.gy){p.b=1;p.vy=-p.vy*.35;p.vx=R(-1,1);p.gy+=2;}else if(p.b&&p.y>=p.gy){burst(st,p.x,p.y,3,"up","#e8f7ff");alive=false;}
          spr(ctx,p.big?"hailB":"hail",p.x,p.y,.95);if(!alive&&w==="hail"){Object.assign(p,spawn(st,"hail",false));alive=true;}break;}
        case "snow":{p.ph+=.02;let vx=Math.sin(p.ph)*.35+.15;
          if(ptr){const dx=p.x-ptr.x,dy=p.y-ptr.y,d2=dx*dx+dy*dy;if(d2<260){const d=Math.sqrt(d2)||1,k=(16-d)/16;p.vx+=dx/d*k*.8;p.vy2=(p.vy2||0)+dy/d*k*.5;}}
          p.vx*=.92;p.vy2=(p.vy2||0)*.9;p.x+=vx+p.vx;p.y+=p.vy+p.vy2;
          if(p.big)spr(ctx,"flakeB",p.x,p.y,p.a);else{ctx.globalAlpha=p.a;ctx.fillStyle="#ffffff";ctx.fillRect(Math.round(p.x),Math.round(p.y),1,1);}
          if(p.y>H+3||p.x>W+4||p.x<-4){if(w==="snow")Object.assign(p,spawn(st,"snow",false),{x:R(0,W)});else alive=false;}break;}
        case "bit":{p.age++;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;ctx.globalAlpha=Math.max(0,1-p.age/p.life);ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),1,1);alive=p.age<p.life;break;}
        case "swirl":{p.age++;p.a+=.18;p.r+=.25;ctx.globalAlpha=Math.max(0,1-p.age/p.life);ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.cx+Math.cos(p.a)*p.r),Math.round(p.cy+Math.sin(p.a)*p.r*.6),2,1);alive=p.age<p.life;break;}
        case "glint":{p.age++;spr(ctx,"spark",p.x,p.y,Math.sin(p.age/p.life*Math.PI));alive=p.age<p.life;break;}
        case "gold":{p.age++;p.y+=p.vy;const a=Math.sin(p.age/p.life*Math.PI);if(p.age%10<5)spr(ctx,"gold",p.x,p.y,a);else{ctx.globalAlpha=a;ctx.fillStyle="#ffd23a";ctx.fillRect(Math.round(p.x),Math.round(p.y),1,1);}alive=p.age<p.life;break;}
        case "ember":{p.age++;if(ptr){const dx=p.x-ptr.x,dy=p.y-ptr.y;if(dx*dx+dy*dy<180){p.vy-=.08;p.hot=8;}}
          p.y+=p.vy;p.x+=Math.sin(p.age/12+p.ph)*.35;const a=Math.min(1,p.age/15,(p.life-p.age)/25);
          ctx.globalAlpha=a;ctx.fillStyle=p.hot>0?"#fff6c0":p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),1,1);if(p.hot>0)p.hot--;
          if(p.age%20<3){ctx.globalAlpha=a*.5;ctx.fillRect(Math.round(p.x),Math.round(p.y)+1,1,1);}
          alive=p.age<p.life&&p.y>-3&&st.fx.domain?.kind==="fire";break;}
        case "feather":{p.age++;let vx=p.vx;if(ptr){const dx=p.x-ptr.x,dy=p.y-ptr.y;if(dx*dx+dy*dy<300)vx+=p.dir*3;}
          p.x+=vx;p.y+=Math.sin(p.age/14+p.ph)*.5;const a=Math.min(1,p.age/15,(p.life-p.age)/20);
          ctx.globalAlpha=a;ctx.fillStyle="#ffffff";const fl=Math.floor(p.age/10)%2;ctx.fillRect(Math.round(p.x),Math.round(p.y),fl?3:2,1);ctx.fillStyle="#9fdcff";ctx.fillRect(Math.round(p.x)+(fl?1:0),Math.round(p.y)+1,fl?1:2,1);
          alive=p.age<p.life&&p.x>-40&&p.x<W+40&&st.fx.domain?.kind==="wind";break;}
        case "grit":{if(ptr){const dx=p.x-ptr.x,dy=p.y-ptr.y,d2=dx*dx+dy*dy;if(d2<300){const d=Math.sqrt(d2)||1;p.x+=dx/d*2;p.y+=dy/d*2;}}
          p.x+=p.vx;p.y+=p.vy+Math.sin((p.x+now/25)*.06)*.25;ctx.globalAlpha=p.a;ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),2,1);
          if(p.x>W+3){p.x=-3;p.y=R(0,H);}alive=st.fx.domain?.kind==="rock";break;}
        case "tbub":{p.age++;p.y+=p.vy;p.x+=Math.sin(p.age/12+p.ph)*.25;const a=Math.min(1,p.age/15,(p.life-p.age)/20);
          if(p.r>1)ringPx(ctx,p.x,p.y,2,2,p.c,a*.85);else{ctx.globalAlpha=a*.85;ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),1,1);}
          if(p.age===p.life-1&&p.r>1)burst(st,p.x,p.y,3,"",p.c);
          alive=p.age<p.life&&p.y>-3&&st.fx.domain?.kind==="poison";break;}
        case "bubble":{p.age++;if(ptr){const dx=p.x-ptr.x,dy=p.y-ptr.y;if(dx*dx+dy*dy<200){p.x+=dx>0?1:-1;}}
          p.y+=p.vy;p.x+=Math.sin(p.age/10+p.ph)*.3;const a=Math.min(1,p.age/15,(p.life-p.age)/20);
          if(p.r>1)ringPx(ctx,p.x,p.y,2,2,"#dff4ff",a*.8);else{ctx.globalAlpha=a*.8;ctx.fillStyle="#dff4ff";ctx.fillRect(Math.round(p.x),Math.round(p.y),1,1);}
          alive=p.age<p.life&&p.y>-3&&st.fx.domain?.kind==="water";break;}
        case "shade":{p.age++;p.y+=p.vy;p.x+=Math.sin(p.age/11+p.ph)*.5;if(ptr){const dx=p.x-ptr.x,dy=p.y-ptr.y;if(dx*dx+dy*dy<320){p.x+=dx>0?1.3:-1.3;}}const a=Math.min(1,p.age/18,(p.life-p.age)/26);ctx.globalAlpha=a*.9;ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),p.r,p.r);ctx.globalAlpha=a*.4;ctx.fillRect(Math.round(p.x),Math.round(p.y)+p.r,1,2);
          alive=p.age<p.life&&p.y>-3&&st.fx.domain?.kind==="dark";break;}
        case "mind":{p.age++;p.a+=p.va;p.r+=.05;const a=Math.min(1,p.age/20,(p.life-p.age)/24),x=p.cx+Math.cos(p.a)*p.r,y=p.cy+Math.sin(p.a)*p.r*.55;ctx.globalAlpha=a;ctx.fillStyle=p.c;if(p.age%26<20)ctx.fillRect(Math.round(x),Math.round(y),1,1);else spr(ctx,"spark",x,y,a*.9);
          alive=p.age<p.life&&st.fx.domain?.kind==="psychic";break;}
        case "moth":{p.age++;if(ptr){const dx=p.x-ptr.x,dy=p.y-ptr.y;if(dx*dx+dy*dy<320){p.x+=dx>0?1.4:-1.4;p.y+=dy>0?1:-1;}}
          p.x+=p.vx+Math.sin(p.age/9+p.ph)*.6;p.y+=Math.cos(p.age/7+p.ph)*.55;const a=Math.min(1,p.age/15,(p.life-p.age)/20),x=Math.round(p.x),y=Math.round(p.y),up=Math.floor(p.age/4)%2;
          ctx.globalAlpha=a;ctx.fillStyle="#2a3008";ctx.fillRect(x,y,2,2);ctx.fillStyle=p.c;if(up){ctx.fillRect(x-1,y-2,1,2);ctx.fillRect(x+2,y-2,1,2);}else{ctx.fillRect(x-2,y,2,1);ctx.fillRect(x+2,y,2,1);}
          alive=p.age<p.life&&p.x>-20&&p.x<W+20&&st.fx.domain?.kind==="bug";break;}
        case "volt":{p.age++;p.x+=p.vx;p.y+=p.vy;if(p.age%5===0){p.vx=R(-1.6,1.6);p.vy=R(-1.4,1);}ctx.globalAlpha=Math.min(1,(p.life-p.age)/8);ctx.fillStyle=p.age%4<2?"#ffffff":p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),p.age%3?2:1,1);
          alive=p.age<p.life&&st.fx.domain?.kind==="electric";break;}
        case "petal":{p.age++;if(ptr){const dx=p.x-ptr.x,dy=p.y-ptr.y;if(dx*dx+dy*dy<260)p.x+=dx>0?1.2:-1.2;}p.x+=p.vx+Math.sin(p.age/16+p.ph)*.45;p.y+=p.vy;const a=Math.min(1,p.age/15,(p.life-p.age)/20);
          if(p.fl){ctx.globalAlpha=a;ctx.fillStyle="#ffb6d9";ctx.fillRect(Math.round(p.x),Math.round(p.y),2,1);ctx.fillStyle="#ffe4f0";ctx.fillRect(Math.round(p.x),Math.round(p.y)+1,1,1);}else spr(ctx,p.age%18<9?"leaf":"leaf2",p.x,p.y,a);
          alive=p.age<p.life&&p.y<H+4&&st.fx.domain?.kind==="grass";break;}
        case "bub":{p.age++;p.y-=.3;ringPx(ctx,p.x,p.y,1.5,1.5,"#d88cff",Math.max(0,1-p.age/p.life));alive=p.age<p.life;break;}
        case "wind":case "leaf":{p.age++;p.x+=p.vx;const on=st.fx?.[p.sd]?.tailwind,a=Math.min(1,p.age/10,(p.life-p.age)/10)*(st.focus==="tailwind"?1:.75);
          if(p.k==="leaf"){p.y+=Math.sin(p.age/6+p.ph)*.6;spr(ctx,p.age%16<8?"leaf":"leaf2",p.x,p.y,a);}
          else{ctx.globalAlpha=a*.55;ctx.fillStyle="#eaffea";const y=Math.round(p.y+Math.sin(p.age/8+p.ph));ctx.fillRect(Math.round(p.vx>0?p.x-p.len:p.x),y,p.len,1);
            if(p.age%40<6){ctx.fillRect(Math.round(p.x),y-1,1,1);}}
          alive=p.age<p.life&&p.x>-40&&p.x<W+40;if(!alive&&on)alive=false;break;}
      }
      if(alive)keep.push(p);
    }
    ctx.globalAlpha=1;st.parts=keep.length>3000?keep.slice(-3000):keep;
    // garante a quantidade de clima sem esperar
  }

  function frame(st,now){
    if(!st.field.isConnected){fields.delete(st.field);return;}
    if(st.c.parentNode!==st.field){st.field.insertBefore(st.c,st.field.querySelector(".ar7-wx")||null);st.field.appendChild(st.tip);st.field.classList.add("ff8-on");}
    if(!size(st))return;readState(st);
    const ctx=st.ctx;ctx.clearRect(0,0,st.W,st.H);
    const active=st.w||st.parts.length||Object.values(st.fx||{}).some(v=>v&&(typeof v!=="object"||Object.values(v).some(Boolean)));
    st.field.classList.toggle("ff8-live",!!active);if(!active)return;
    geo(st,now);
    st.ripples=st.ripples.filter(r=>now-r.t<900);
    overlay(st,ctx,now);
    if(st.fx.terrain)terrainFx(st,ctx,now,st.fx.terrain);
    if(st.fx.trick)trick(st,ctx,now);
    {const dm=st.fx.domain,ds=dm?.side==="foe"?"foe":"me";
      if(dm?.kind==="fire")domainFire(st,ctx,now,ds);else if(dm?.kind==="wind")domainWind(st,ctx,now,ds);else if(dm?.kind==="rock")domainRock(st,ctx,now,ds);else if(dm?.kind==="water")domainWater(st,ctx,now,ds);else if(dm?.kind==="poison")domainPoison(st,ctx,now,ds);else if(dm?.kind==="bug")domainBug(st,ctx,now,ds);else if(dm?.kind==="electric")domainElectric(st,ctx,now,ds);else if(dm?.kind==="grass")domainGrass(st,ctx,now,ds);else if(dm?.kind==="ice")domainIce(st,ctx,now,ds);else if(dm?.kind==="dark")domainDark(st,ctx,now,ds);else if(dm?.kind==="psychic")domainPsychic(st,ctx,now,ds);}
    hazards(st,ctx,now,"foe",st.fx.foe);hazards(st,ctx,now,"me",st.fx.me);
    sideFx(st,ctx,now,"foe",st.fx.foe);sideFx(st,ctx,now,"me",st.fx.me);
    step(st,ctx,now);
    if(st.flash>0){ctx.fillStyle=`rgba(255,255,255,${st.flash})`;ctx.fillRect(0,0,st.W,st.H);st.flash=Math.max(0,st.flash-.03);}
  }
  let last=0;
  function loop(now){requestAnimationFrame(loop);if(document.hidden||!fields.size)return;if(now-last<(LITE()?110:RM()?66:31))return;last=now;fields.forEach(st=>frame(st,now));}
  requestAnimationFrame(loop);
  function scan(){document.querySelectorAll(".ar7-field").forEach(attach);}
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
  scan();
  window.hhFieldFx={fields};
})();
