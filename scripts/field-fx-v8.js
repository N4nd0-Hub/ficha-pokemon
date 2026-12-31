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
  const fields=new Map(),TELA=g=>window.hhTela?window.hhTela(g):g,ritmo=window.hhRitmo?.(31)||{conta(){},passo:31};
  const HSL=[];for(let h=0;h<360;h++){const f=n=>{const k=(n+h/30)%12,a=.75*Math.min(.6,1-.6);return Math.round(255*(.6-a*Math.max(-1,Math.min(k-3,9-k,1))));};HSL.push([f(0),f(8),f(4)]);}

  const ROCHA={o:"#241d1c",W:"#f7f0e2",L:"#c4b7a8",M:"#8f827a",D:"#605654",K:"#3f383b"},ACO={o:"#1b1c26",W:"#ffffff",L:"#c3cad8",M:"#8790a6",D:"#525a72"},
    VENENO={o:"#220a30",P:"#ff8cf4",W:"#f1c4ff",L:"#c262ea",M:"#8c34b8",D:"#561a78"};
  /* sprites pequenos: letras = cores */
  const SPR={
    rockA:{p:[".......o...","......oWo..",".....oWLo..","..o.oWLLDo.",".oWooWLMDo.",".oWLWLLMDDo","oWLLWLMMDDo","oWLMLLMDDKo","oLLMLMMDDKo",".oLMMMDDKo.",".oLMMDDKKo.","..oMMDDKo..","...oMDKo...","...oDKo....","....oo....."],c:ROCHA},
    rockB:{p:["......o..",".....oWo.",".o..oWLo.","oWooWLMDo","oWLWLLMDo","oLLMLMDDo",".oLMMDDKo",".oLMMDKo.","..oMDDKo.","..oDKKo..","...ooo..."],c:ROCHA},
    rockC:{p:["...o..","..oWo.",".oWLo.","oWLMDo","oLMMDo",".oMDKo",".oDKo.","..oo.."],c:ROCHA},
    spike:{p:[".....o.....","....oWo....","....oWo....","oo..oLDo.oo","oWo.oLDooDo",".oWooLDoDo.",".oWLoLDDDo.","..oLLMDDo..","..oMMMDDo..","...ooooo..."],c:ACO},
    spikeS:{p:["...o...","..oWo..","o.oLo.o","WooLooD","oWLLDDo",".oMMDo.","..ooo.."],c:ACO},
    tspike:{p:[".....o.....","....oPo....","....oPo....","oo..oWDo.oo","oPo.oLDooPo",".oPooLDoPo.",".oWLoLDDDo.","..oLLMDDo..","..oMMMDDo..","...ooooo..."],c:VENENO},
    tspikeS:{p:["...o...","..oPo..","o.oWo.o","PooLooP","oPLLDPo",".oMMDo.","..ooo.."],c:VENENO},
    webI:{p:["w....w....w",".w...w...w.","..wwwwwww..","..w..w..w..","..w.www.w..","wwwwwwwwwww","..w.www.w..","..w..w..w..","..wwwwwww..",".w...w...w.","w....w....w"],c:{w:"#ffffff"}},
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
    "domain-grass":"Domínio da Selva (Verdant Prison): golpes Grass +30%, todos em campo curam 1/8 por rodada, e o banco do dono também. Os inimigos não trocam e roubo de vida cura o dobro para os dois lados.",
    "domain-ice":"Domínio do Gelo Eterno (Endless Winter): Granizo sem fim, golpes Ice +30%, Pokémon Ice com +50% de Defense e Sp. Def. A chance de congelar é de no máximo 40% e o Freeze dura 1 rodada a mais.",
    "domain-dark":"Domínio do Eclipse (Total Eclipse): golpes Dark +30%, inimigos com −15 de Precisão. Quem erra fica exposto e leva crítico do próximo golpe Dark.",
    "domain-psychic":"Domínio da Mente (Sovereign Mind): golpes Psychic +30%, Pokémon Psychic com +50% de Sp. Atk e Sp. Def, barreiras duram o dobro e inimigo confuso sempre se fere.",
    "domain-normal":"Domínio da Igualdade (Common Ground): golpes Normal +30% e acertam Ghost, só golpe Normal recebe STAB, e os estágios de todos voltaram a zero quando ele surgiu.",
    "domain-fighting":"Domínio da Arena (Champion's Ring): golpes Fighting +30%. O dono e os aliados Fighting não sofrem Flinch nem perdem Attack, atravessam Protect com golpes de contato e ganham +1 de Attack ao derrubar alguém.",
    "domain-ground":"Domínio da Terra Partida (Worldbreaker): golpes Ground +30% e acertam inimigos que voam ou têm Levitate. O inimigo que trocar perde 1/8 do HP. Nenhum Terrain se forma.",
    "domain-ghost":"Domínio das Almas (Phantom Requiem): golpes Ghost +30% e acertam Normal. Os inimigos não recuperam HP. Quem derrubar o dono fica com 1/4 do HP que tinha.",
    "domain-dragon":"Domínio do Dragão Ancestral (Draconic Sovereignty): golpes Dragon +30% e acertam Fairy, aliados Dragon com +30% de Attack e Sp. Atk. O inimigo que entra perde 1 estágio dos dois.",
    "domain-steel":"Domínio da Fortaleza de Aço (Iron Citadel): golpes Steel +30%. O dono e os aliados Steel não levam crítico, sofrem −1 QD e tiram 1/8 do HP de quem encosta.",
    "domain-fairy":"Domínio do Conto de Fadas (Fairytale Court): golpes Fairy +30%, Dragon −50%. O time do dono não pega condições de status. O inimigo tem 30% de chance de perder a ação.",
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
    const dc=document.createElement("canvas");dc.className="ff8-dom";dc.width=0;dc.setAttribute("aria-hidden","true");field.insertBefore(dc,field.querySelector(".ar7-plat,.ar7-spot,.ar7-mon")||c);
    const tip=document.createElement("div");tip.className="ff8-tip";tip.hidden=true;field.appendChild(tip);
    const st={field,c,dc,ctx:TELA(c.getContext("2d")),tip,W:0,H:0,ps:3,parts:[],ripples:[],ptr:null,w:null,fxs:"",fx:{},flash:0,bolt:null,nextBolt:performance.now()+R(3000,7000),geo:null,geoT:0,focus:"",frost:null,t:0};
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
    for(const k of ["me","foe"]){const g=st.geo[k],m=g.mon;if(!st.field.querySelector(".ar7-plat."+k))g.plat={x:m.x-m.w*.34,y:m.y+m.h-m.w*.25,w:m.w*1.68,h:m.w*.46};}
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
      else if(dk==="normal"){burst(st,x,y,14,"","#ffffff");}
      else if(dk==="fighting"){burst(st,x,y,16,"","#ffe070");burst(st,x,y,6,"up","#ff6c4c");}
      else if(dk==="ground"){burst(st,x,y,16,"up","#e0a05c");burst(st,x,y,6,"up","#6c3c24");}
      else if(dk==="ghost"){burst(st,x,y,12,"","#a4f0ff");burst(st,x,y,6,"up","#8c7ce0");}
      else if(dk==="dragon"){burst(st,x,y,14,"up","#c070ff");burst(st,x,y,6,"","#ffd8ff");}
      else if(dk==="steel"){burst(st,x,y,18,"up","#ffc040");burst(st,x,y,6,"","#ffffff");}
      else if(dk==="fairy"){burst(st,x,y,12,"","#ffb8e0");burst(st,x,y,10,"up","#fff4a4");}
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

  /* ---------- Perigos de campo ----------
     HZ guarda desde quando cada perigo está em campo (o campo é refeito a cada desenho da batalha):
     o que chega cai do alto ou é tecido na hora; o que sai afunda, quebra ou se desfaz. */
  const HZ={foe:{},me:{},visto:0},HK=["rocks","spikes","tspikes","web"],SAI=650;
  function marcaPerigos(st,now){
    const novo=now-HZ.visto>1500;HZ.visto=now;let vivo=false;
    for(const side of ["foe","me"])for(const k of HK){
      const n=Number(st.fx[side]?.[k])||0,q=HZ[side][k]||(HZ[side][k]={n:0,t:0,fim:0,era:0});
      if(novo){q.n=n;q.t=-1e6;q.base=0;q.fim=0;}
      else if(n!==q.n){if(n>q.n){q.base=q.n;q.t=now;q.fim=0;}else if(!n){q.era=q.n;q.fim=now;q.solta=false;}q.n=n;}
      if(q.n||q.fim&&now-q.fim<SAI)vivo=true;}
    return vivo;
  }
  const sorteio=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v);};
  /* espalha n peças pela plataforma; as de trás são desenhadas antes */
  const LUGAR={};
  function lugares(tipo,n){return LUGAR[tipo+n]||(LUGAR[tipo+n]=Array.from({length:n},(_,i)=>{const a=(i*2.39996+(tipo==="t"?1.1:0)),r=[.98,.6,.8][i%3];return {i,x:Math.cos(a)*r,y:Math.sin(a)*r*.95,s:sorteio(i+(tipo==="t"?40:0))};}).sort((a,b)=>a.y-b.y));}
  const TEIA=new Map();
  function teia(rx,ry){
    rx=Math.round(rx);ry=Math.round(ry);const id=rx+"x"+ry;if(TEIA.has(id))return TEIA.get(id);if(TEIA.size>12)TEIA.clear();
    const c=document.createElement("canvas"),W=c.width=rx*2+9,H=c.height=ry*2+13,x=c.getContext("2d"),cx=rx+4,cy=ry+4,N=ry<24?10:12,pt=[],voltas=ry<24?[.34,.66,.95]:[.2,.4,.62,.86];
    const px=(X,Y,col)=>{x.fillStyle=col;x.fillRect(Math.round(X),Math.round(Y),1,1);};
    const linha=(a,b,sag,cl)=>{const n=Math.max(2,Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))));for(let i=0;i<=n;i++){const t=i/n,q=1-Math.sin(t*Math.PI)*sag,X=cx+(a[0]+(b[0]-a[0])*t)*q,Y=cy+(a[1]+(b[1]-a[1])*t)*q;if(ry>=24)px(X,Y+1,"rgba(38,34,66,.5)");cl.push([X,Y]);}};
    const claro=[],forte=[];
    for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2+(sorteio(i)-.5)*.16,e=.9+sorteio(i+9)*.14;pt.push([Math.cos(a)*rx*e,Math.sin(a)*ry*e]);}
    voltas.forEach((k,r)=>{for(let i=0;i<N;i++){if(r===3&&(i===4||i===9))continue;const p=pt[i],q=pt[(i+1)%N];linha([p[0]*k,p[1]*k],[q[0]*k,q[1]*k],.13,claro);}});
    pt.forEach(p=>linha([0,0],p,0,forte));
    claro.forEach(([X,Y])=>px(X,Y,"#c9d2ef"));forte.forEach(([X,Y])=>px(X,Y,"#ffffff"));
    /* fios soltos na beirada e gotas de cola nos nós */
    pt.forEach((p,i)=>{if(p[1]>ry*.3)for(let k=1;k<3+sorteio(i+30)*3;k++)px(cx+p[0],cy+p[1]+k,k%2?"#e8ecfb":"#aab4d8");
      if(ry<24&&i%2)return;const g=voltas[voltas.length-1-i%2],X=Math.round(cx+p[0]*g),Y=Math.round(cy+p[1]*g);x.fillStyle="#8f9ccc";x.fillRect(X-1,Y,3,2);x.fillStyle="#ffffff";x.fillRect(X,Y-1,1,2);x.fillRect(X-1,Y,1,1);});
    const o={c,cx,cy,W,H,pt};TEIA.set(id,o);return o;
  }
  const cai=p=>p>=1?0:p<.7?1-(p/.7)*(p/.7):Math.sin((p-.7)/.3*Math.PI)*.12;
  function hazards(st,ctx,now,side){
    const p=st.geo[side].plat,cx=p.x+p.w/2,cy=p.y+p.h*.42,rx=p.w*.42,ry=Math.max(6,p.h*.34),mini=rx<42,F=k=>st.focus===k?1:.94;
    const vez=k=>{const q=HZ[side][k];if(!q)return null;const n=q.n||(q.fim&&now-q.fim<SAI?q.era:0);if(!n)return null;const fora=q.n?0:Math.min(1,(now-q.fim)/SAI);
      return {n,fora,base:q.base||0,idade:now-q.t,q,solta(){if(!q.n&&!q.solta){q.solta=true;return true;}return false;}};};
    const sombra=(x,y,w,a)=>{ctx.globalAlpha=a;ctx.fillStyle="#140f1c";ctx.fillRect(Math.round(x-w/2),Math.round(y),Math.round(w),1);ctx.fillRect(Math.round(x-w/2)+1,Math.round(y)+1,Math.max(1,Math.round(w)-2),1);ctx.globalAlpha=1;};

    const w=vez("web");if(w){const T=teia(rx*1.04,ry*1.08),g=w.fora?1:Math.min(1,w.idade/700),x0=Math.round(cx-T.cx),y0=Math.round(cy-T.cy);
      if(w.solta())for(let i=0;i<22;i++)burst(st,cx+R(-rx,rx),cy+R(-ry,ry),1,"up",i%2?"#ffffff":"#c9d2ef");
      ctx.globalAlpha=F("web")*(1-w.fora);
      if(g<1){ctx.save();ctx.beginPath();for(let a=0;a<24;a++){const t=a/24*Math.PI*2;ctx.lineTo(Math.round(cx+Math.cos(t)*(rx+6)*g),Math.round(cy+Math.sin(t)*(ry+8)*g));}ctx.clip();ctx.drawImage(T.c,x0,y0);ctx.restore();}
      else ctx.drawImage(T.c,x0,y0+Math.round(w.fora*3));
      /* um brilho corre por um fio de cada vez */
      if(!w.fora){const v=now/900,q=T.pt[Math.floor(v)%T.pt.length],t=v%1;ctx.globalAlpha=1;ctx.fillStyle="#ffffff";const X=Math.round(cx+q[0]*t),Y=Math.round(cy+q[1]*t);ctx.fillRect(X-1,Y,3,1);ctx.fillRect(X,Y-1,1,3);}
      ctx.globalAlpha=1;}

    const chao=(v,tipo,k,por)=>{const L=lugares(tipo,por(v.n)),velhos=por(v.base),nm=(tipo==="t"?"tspike":"spike")+(mini?"S":""),h=mini?7:10;
      for(const o of L){const novo=o.i>=velhos||!v.base,pr=novo?Math.max(0,Math.min(1,(v.idade-(o.i-(v.base?velhos:0))*55)/420)):1;if(!pr)continue;
        const x=cx+o.x*rx*.94,y=cy+o.y*ry,alto=cai(pr)*(mini?26:44),some=v.fora;
        if(tipo==="t"&&pr===1){ctx.globalAlpha=.75*(1-some*.6);ctx.fillStyle="#4a1668";const lw=(mini?7:13)+Math.round(some*6);ctx.fillRect(Math.round(x-lw/2),Math.round(y+1),lw,2);ctx.fillStyle="#9a3fd0";ctx.fillRect(Math.round(x-lw/2)+2,Math.round(y+1),Math.max(1,lw-6),1);ctx.globalAlpha=1;}
        else sombra(x,y+1,(mini?6:11)*(1-Math.min(.6,alto/60)),.42*(1-some));
        if(some&&tipo==="t"){/* afunda na poça de veneno */const sp=SPR[nm],cut=Math.ceil(sp.p.length*(1-some));ctx.save();ctx.beginPath();ctx.rect(Math.round(x)-8,Math.round(y)-h,17,h+2);ctx.clip();spr(ctx,nm,x,y-h/2+2+(sp.p.length-cut),1);ctx.restore();}
        else spr(ctx,nm,x,y-h/2+2-alto-(some?some*8:0),F(k)*(1-some));
        /* reflexo na ponta */
        if(pr===1&&!some&&((now/90+o.s*60)|0)%60<3){ctx.fillStyle=tipo==="t"?"#ffd6fb":"#ffffff";const X=Math.round(x),Y=Math.round(y-h+2);ctx.fillRect(X-1,Y,3,1);ctx.fillRect(X,Y-1,1,3);}}
      return L;};
    const s=vez("spikes");if(s){if(s.solta())for(let i=0;i<14;i++)burst(st,cx+R(-rx,rx),cy+R(-ry,ry),1,"up","#c3cad8");chao(s,"s","spikes",n=>n?[0,5,9,13][Math.min(3,n)]:0);}
    const t=vez("tspikes");if(t){const sai=t.solta(),L=chao(t,"t","tspikes",n=>n?[0,6,11][Math.min(2,n)]:0);
      if(sai)for(let i=0;i<26;i++)st.parts.push({k:"bub",x:cx+R(-rx,rx),y:cy+R(-ry,ry),age:-RI(0,8),life:RI(18,34),side:1});
      else if(!t.fora&&Math.random()<(LITE()?.05:.16)){const o=L[RI(0,L.length-1)];st.parts.push({k:"bub",x:cx+o.x*rx*.94+R(-4,4),y:cy+o.y*ry-2,age:0,life:RI(20,38),side:1});}}

    const r=vez("rocks");if(r){const N=mini?5:7,tipos=mini?["rockB","rockC","rockC"]:["rockA","rockB","rockC"],L=[];
      if(r.solta())for(let i=0;i<30;i++)burst(st,cx+R(-rx,rx),cy-R(0,ry*2),1,"up",["#cfb99d","#9a846e","#6b594c"][i%3]);
      for(let i=0;i<N;i++){const a=i/N*Math.PI*2+now/3600;L.push({i,s:Math.sin(a),x:cx+Math.cos(a)*rx*(1+.08*(i%2)),y:cy+Math.sin(a)*ry*.95});}
      L.sort((a,b)=>a.s-b.s).forEach(o=>{const pr=Math.max(0,Math.min(1,(r.idade-o.i*70)/500));if(!pr)return;
        const nm=tipos[(o.i*2+(o.s<-.3?1:0))%3],h=SPR[nm].p.length,boia=(mini?5:9)+Math.sin(now/520+o.i*1.7)*2,alto=cai(pr)*60;
        sombra(o.x,o.y+1,SPR[nm].p[0].length*(.85-boia/60),.36*(1-r.fora));
        spr(ctx,nm,o.x,o.y-h/2-boia-alto+r.fora*r.fora*(boia+4),F("rocks")*(1-r.fora)*(o.s<-.3?.88:1));
        /* pedrinhas que soltam da rocha */
        if(pr===1&&!r.fora&&!mini){const q=(now/700+o.i*.37)%1;ctx.globalAlpha=1-q;ctx.fillStyle=o.i%2?"#9a846e":"#cfb99d";ctx.fillRect(Math.round(o.x-3+(o.i%3)*3),Math.round(o.y-boia+q*boia),1,1);ctx.globalAlpha=1;}});}
  }
  const ICO={};
  function icone(k){if(ICO[k]!=null)return ICO[k];const q=SPR[{rocks:"rockB",spikes:"spike",tspikes:"tspike",web:"webI"}[k]];if(!q)return "";
    const c=document.createElement("canvas"),w=q.p[0].length,h=q.p.length;c.width=c.height=13;const x=c.getContext("2d");
    if(k==="web"){x.fillStyle="#4a4f78";x.fillRect(0,0,13,13);}
    q.p.forEach((l,j)=>[...l].forEach((ch,i)=>{if(ch!=="."){x.fillStyle=q.c[ch];x.fillRect(i+((13-w)>>1),j+((13-h)>>1),1,1);}}));return ICO[k]=c.toDataURL();}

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


  /* Domínios: o cenário fica em domain-scenes-v8.js; aqui saem as partículas que reagem ao mouse */
  const DPART={
    fire:[70,(W,H)=>({k:"ember",x:R(0,W),y:R(H*.5,H+4),vy:-R(.25,.9),life:RI(60,160),c:Math.random()<.5?"#ffb02a":(Math.random()<.5?"#ff6a1a":"#ffe070")})],
    wind:[24,(W,H,d)=>({k:"feather",dir:d,x:d>0?R(-30,W*.6):R(W*.4,W+30),y:R(H*.05,H*.9),vx:d*R(1.2,2.6),life:RI(90,200)})],
    rock:[90,(W,H)=>({k:"grit",x:R(-10,W),y:R(0,H),vx:R(1.5,4),vy:R(-.2,.2),c:Math.random()<.5?"#f4dcac":"#b08850",a:R(.4,.85)})],
    poison:[36,(W,H)=>({k:"tbub",x:R(0,W),y:R(H*.55,H+4),vy:-R(.15,.45),life:RI(60,160),r:Math.random()<.3?2:1,c:Math.random()<.5?"#c8f070":"#d090ff"})],
    water:[40,(W,H)=>({k:"bubble",x:R(0,W),y:R(H*.4,H+6),vy:-R(.2,.6),life:RI(80,200),r:Math.random()<.2?2:1})],
    bug:[16,(W,H)=>({k:"moth",x:R(0,W),y:R(H*.1,H*.9),vx:R(-.5,.5),life:RI(120,280),c:["#f4ffd0","#ffd84a","#ffffff"][RI(0,2)]})],
    electric:[34,(W,H)=>({k:"volt",x:R(0,W),y:R(H*.15,H),vx:R(-1.4,1.4),vy:R(-1.2,.8),life:RI(14,46),c:"#ffe45c"})],
    grass:[34,(W,H)=>({k:"petal",x:R(-10,W),y:R(-6,H*.8),vx:R(.1,.6),vy:R(.15,.45),life:RI(120,260),fl:Math.random()<.3})],
    dark:[38,(W,H)=>({k:"shade",x:R(0,W),y:R(H*.35,H+4),vy:-R(.12,.45),life:RI(70,190),r:Math.random()<.35?2:1,c:["#7a3ab8","#b060ff","#ff5a8a","#1a0a2a"][RI(0,3)]})],
    psychic:[44,(W,H)=>({k:"mind",cx:R(W*.1,W*.9),cy:R(H*.15,H*.85),a:R(0,6.3),va:(Math.random()<.5?-1:1)*R(.02,.06),r:R(3,22),life:RI(90,240),c:["#ff9ee0","#ffffff","#c8a8ff"][RI(0,2)]})]
  };
  /* o Domínio continua aberto quando a tela da batalha é redesenhada: por isso o relógio é um só */
  const MEM={key:"",kind:"",side:"me",t0:0,last:-1e9,fim:0};
  function domainFx(st,ctx,now){
    const C=window.hhDominioCena,dm=st.fx.domain,W=st.W,H=st.H,key=dm?dm.kind+dm.side:"";let a=0;
    if(!C)return;
    if(dm&&C.tem(dm.kind)){if(MEM.key!==key||now-MEM.last>2500)Object.assign(MEM,{key,kind:dm.kind,side:dm.side==="foe"?"foe":"me",t0:now});MEM.last=now;MEM.fim=0;a=RM()?1:Math.min(1,(now-MEM.t0)/900);}
    else if(MEM.key&&now-MEM.last<700){a=RM()?0:1-(now-MEM.last)/600;}
    if(a<=0){if(st.dc.width){st.dc.width=0;st.field.classList.remove("ff8-dom-on");}return;}
    if(st.dc.width!==W||st.dc.height!==H){st.dc.width=W;st.dc.height=H;}
    const t=RM()?1.7:now/1000,e=a*a*(3-2*a);C.atras(st.dc.getContext("2d"),MEM.kind,W,H,t,MEM.side,st.geo,e);C.frente(ctx,MEM.kind,W,H,t,MEM.side,st.geo,e);
    st.field.classList.toggle("ff8-dom-on",a>.6);
    const P=DPART[MEM.kind];if(P&&a===1){const d=MEM.side==="me"?1:-1,p0=P[1](W,H,d);let n=0;for(const q of st.parts)if(q.k===p0.k)n++;for(const w=Math.round(P[0]*dens(st));n<w;n++)st.parts.push({side:1,ph:R(0,6.3),age:0,...P[1](W,H,d)});}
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
        case "bub":{p.age++;if(p.age<0)break;p.y-=.3;ringPx(ctx,p.x,p.y,1.5,1.5,"#d88cff",Math.max(0,1-p.age/p.life));alive=p.age<p.life;break;}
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
    if(st.dc.parentNode!==st.field)st.field.insertBefore(st.dc,st.field.querySelector(".ar7-plat,.ar7-spot,.ar7-mon")||st.c);
    if(!size(st))return;readState(st);
    const ctx=st.ctx;ctx.clearRect(0,0,st.W,st.H);
    const perigo=marcaPerigos(st,now),active=perigo||st.w||st.dc.width||st.parts.length||Object.values(st.fx||{}).some(v=>v&&(typeof v!=="object"||Object.values(v).some(Boolean)));
    st.field.classList.toggle("ff8-live",!!active);if(!active)return;
    geo(st,now);
    st.ripples=st.ripples.filter(r=>now-r.t<900);
    overlay(st,ctx,now);
    if(st.fx.terrain)terrainFx(st,ctx,now,st.fx.terrain);
    if(st.fx.trick)trick(st,ctx,now);
    domainFx(st,ctx,now);
    hazards(st,ctx,now,"foe");hazards(st,ctx,now,"me");
    sideFx(st,ctx,now,"foe",st.fx.foe);sideFx(st,ctx,now,"me",st.fx.me);
    step(st,ctx,now);
    if(st.flash>0){ctx.fillStyle=`rgba(255,255,255,${st.flash})`;ctx.fillRect(0,0,st.W,st.H);st.flash=Math.max(0,st.flash-.03);}
    st.ctx.solta?.();
  }
  let last=0;
  let vivo=false;
  /* sem campo de batalha na tela, nada roda */
  const acorda=()=>{if(!vivo&&fields.size){vivo=true;requestAnimationFrame(loop);}};
  function loop(now){if(!fields.size){vivo=false;return;}requestAnimationFrame(loop);if(document.hidden)return;if(now-last<Math.max(LITE()?110:RM()?66:31,ritmo.passo))return;last=now;const t0=performance.now();fields.forEach(st=>frame(st,now));ritmo.conta(performance.now()-t0);}
  /* a batalha redesenha o campo: o cenário volta antes de a tela piscar com a arena de trás */
  function scan(M){
    // só olha o que acabou de entrar na página, não ela inteira
    if(M?.length)for(const r of M){if(!r.addedNodes)continue;for(const n of r.addedNodes)if(n.nodeType===1){if(n.classList.contains("ar7-field"))attach(n);else if(n.firstElementChild)n.querySelectorAll(".ar7-field").forEach(attach);}}
    else document.querySelectorAll(".ar7-field").forEach(attach);
    acorda();if(MEM.key&&performance.now()-MEM.last<700)fields.forEach(st=>{if(st.field.isConnected&&(st.dc.parentNode!==st.field||!st.dc.width))frame(st,performance.now());});}
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
  scan();
  window.hhFieldFx={fields,icone};
})();
