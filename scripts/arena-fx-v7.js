/* ============================================================
   V7 — Arena Online: efeitos dos golpes
   Animações por tipo (fogo, água, elétrico…) e por categoria
   (físico investe e acerta no alvo, especial dispara um projétil
   ou raio, status brilha em volta de quem usou). Tudo é desenhado
   numa camada própria por cima do campo, com Web Animations, então
   não depende de imagens extras e funciona offline.
   ============================================================ */
(function(){
  "use strict";
  const reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R=(a,b)=>a+Math.random()*(b-a);
  const pal=t=>{try{return moveTypePalette(t);}catch(e){return {main:"#a8a878",dark:"#6d6d4e"};}};
  const norm=t=>{try{return normalizeTypeName(t)||"Normal";}catch(e){return t||"Normal";}};

  /* Aparência por tipo: forma das partículas, cor de brilho e estilo do golpe especial */
  /* golpe Normal convertido por Pixilate: rosa vivo, diferente do Fairy comum */
  const PIXI={shape:"star",glow:"#ff7cc8",colors:["#ff4cac","#ff9cd8","#ffffff"],special:"sparkles",tint:"rgba(255,90,180,.3)"};
  /* Aerilate: azul de céu, diferente do Flying comum */
  const AERO={shape:"star",glow:"#a4dcff",colors:["#3f9cf0","#a4dcff","#ffffff"],special:"sparkles",tint:"rgba(80,170,255,.28)"};
  const LOOK={
    Fire:{shape:"flame",glow:"#ffb347",colors:["#ff4b1f","#ff9a1f","#ffd23f"],special:"ball",rise:true},
    Water:{shape:"bubble",glow:"#7fd3ff",colors:["#2f8cff","#6fc3ff","#d8f3ff"],special:"stream"},
    Electric:{shape:"spark",glow:"#fff27a",colors:["#ffe23f","#fff7b0","#ffffff"],special:"bolt"},
    Grass:{shape:"leaf",glow:"#9cf07a",colors:["#3fae4a","#7bd65a","#c6f29a"],special:"leaves"},
    Ice:{shape:"shard",glow:"#d6f6ff",colors:["#9be7ff","#d6f6ff","#ffffff"],special:"beam",frost:true},
    Fighting:{shape:"star",glow:"#ffb08a",colors:["#c03028","#ff7a4d","#ffe0c8"],special:"ball"},
    Poison:{shape:"bubble",glow:"#d68cff",colors:["#a040a0","#c77ddc","#e8b6f2"],special:"ball",rise:true},
    Ground:{shape:"rock",glow:"#e8c77a",colors:["#a07838","#d2a55a","#e8d29c"],special:"quake"},
    Flying:{shape:"wind",glow:"#e6f0ff",colors:["#a890f0","#d6ccff","#ffffff"],special:"wind"},
    Psychic:{shape:"ring",glow:"#ff9ccb",colors:["#f85888","#ff9cc4","#ffd6e8"],special:"rings",tint:"rgba(248,88,136,.25)"},
    Bug:{shape:"dot",glow:"#d6f07a",colors:["#a8b820","#cfe05a","#eef7a8"],special:"swarm"},
    Rock:{shape:"rock",glow:"#e0cf8a",colors:["#8a7a3a","#b8a038","#ddd09a"],special:"rocks"},
    Ghost:{shape:"wisp",glow:"#b89cff",colors:["#705898","#9a7ed6","#d4c4ff"],special:"wisps",tint:"rgba(40,20,70,.45)"},
    Dragon:{shape:"flame",glow:"#9a8cff",colors:["#7038f8","#5a8cff","#c4b6ff"],special:"beam"},
    Dark:{shape:"slash",glow:"#8a7a70",colors:["#3a2e28","#705848","#bfa898"],special:"slash",tint:"rgba(10,8,20,.5)"},
    Steel:{shape:"shard",glow:"#e8eef8",colors:["#9aa6b8","#d0d8e6","#ffffff"],special:"beam"},
    Fairy:{shape:"star",glow:"#ffc6e6",colors:["#ee99ac","#ffb6d9","#fff0f8"],special:"sparkles"},
    Normal:{shape:"star",glow:"#ffffff",colors:["#c6c6a7","#e8e8d0","#ffffff"],special:"ball"}
  };
  const look=t=>LOOK[norm(t)]||LOOK.Normal;

  function layer(field){
    let l=field.querySelector(":scope>.ar7-fxl");
    if(!l){l=document.createElement("div");l.className="ar7-fxl";l.setAttribute("aria-hidden","true");field.appendChild(l);}
    return l;
  }
  /* Centro do sprite em coordenadas do campo */
  function center(field,pos){
    const f=field.getBoundingClientRect(),m=field.querySelector(`.ar7-mon.${pos}`);
    if(!m)return {x:f.width*(String(pos).startsWith("me")?.25:.72),y:f.height*(String(pos).startsWith("me")?.68:.32),s:f.width*.2};
    const r=m.getBoundingClientRect();
    return {x:r.left-f.left+r.width/2,y:r.top-f.top+r.height*.58,s:Math.min(r.width,r.height)};
  }
  /* com um Substitute na frente, o golpe vai nele */
  function mira(field,pos){
    const b=field.querySelector(`.ar7-sub.${pos}:not(.quebra) .sb8-b`),c=center(field,pos);if(!b)return c;
    const f=field.getBoundingClientRect(),r=b.getBoundingClientRect();return {...c,x:r.left-f.left+r.width/2,y:r.top-f.top+r.height*.5};
  }
  function el(l,cls,css){
    const e=document.createElement("i");e.className="ar7-p "+cls;
    for(const [k,v] of Object.entries(css||{})){if(k.startsWith("--"))e.style.setProperty(k,v);else e.style[k]=v;}
    l.appendChild(e);return e;
  }
  function kill(e,a){a.onfinish=()=>e.remove();a.oncancel=()=>e.remove();return a;}
  function anim(e,frames,opt){return kill(e,e.animate(frames,{fill:"both",...opt}));}

  /* ---------- Peças ---------- */
  function particle(l,shape,color,size){
    return el(l,"s-"+shape,{width:size+"px",height:size+"px","--c":color});
  }
  function burst(l,at,lk,{n=14,spread=1,size=14,dur=700,delay=0}={}){
    for(let i=0;i<n;i++){
      const c=lk.colors[i%lk.colors.length],sz=size*R(.6,1.3);
      const p=particle(l,lk.shape,c,sz);
      const a=R(0,Math.PI*2),d=at.s*R(.25,.75)*spread;
      const dx=Math.cos(a)*d,dy=Math.sin(a)*d+(lk.rise?-at.s*.35:0);
      anim(p,[
        {transform:`translate(${at.x-sz/2}px,${at.y-sz/2}px) scale(.3) rotate(0deg)`,opacity:1},
        {transform:`translate(${at.x-sz/2+dx}px,${at.y-sz/2+dy}px) scale(1) rotate(${R(-200,200)}deg)`,opacity:1,offset:.55},
        {transform:`translate(${at.x-sz/2+dx*1.2}px,${at.y-sz/2+dy*1.2+(lk.rise?-20:14)}px) scale(.4) rotate(${R(-300,300)}deg)`,opacity:0}
      ],{duration:dur*R(.8,1.2),delay:delay+R(0,90),easing:"cubic-bezier(.2,.7,.3,1)"});
    }
  }
  function impact(l,at,lk,big){
    const s=at.s*(big?1.15:.8);
    const ring=el(l,"s-impact",{width:s+"px",height:s+"px","--c":lk.glow});
    anim(ring,[{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(.2)`,opacity:1},{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(1.2)`,opacity:0}],{duration:420,easing:"ease-out"});
    const star=el(l,"s-hitstar",{width:s*.7+"px",height:s*.7+"px","--c":lk.colors[1]});
    anim(star,[{transform:`translate(${at.x-s*.35}px,${at.y-s*.35}px) scale(.3) rotate(0)`,opacity:1},{transform:`translate(${at.x-s*.35}px,${at.y-s*.35}px) scale(1) rotate(25deg)`,opacity:1,offset:.4},{transform:`translate(${at.x-s*.35}px,${at.y-s*.35}px) scale(1.1) rotate(35deg)`,opacity:0}],{duration:360});
  }
  function travel(l,from,to,lk,{size=26,dur=480,shape="orb",trail=true}={}){
    const p=el(l,"s-"+shape,{width:size+"px",height:size+"px","--c":lk.colors[0],"--g":lk.glow});
    const mid={x:(from.x+to.x)/2,y:Math.min(from.y,to.y)-Math.abs(from.x-to.x)*.12};
    anim(p,[
      {transform:`translate(${from.x-size/2}px,${from.y-size/2}px) scale(.4)`},
      {transform:`translate(${mid.x-size/2}px,${mid.y-size/2}px) scale(1)`,offset:.5},
      {transform:`translate(${to.x-size/2}px,${to.y-size/2}px) scale(1.15)`,opacity:1},
      {transform:`translate(${to.x-size/2}px,${to.y-size/2}px) scale(1.6)`,opacity:0}
    ],{duration:dur+80,easing:"cubic-bezier(.4,0,.6,1)"});
    if(trail)for(let k=1;k<=5;k++){
      const t=el(l,"s-"+(lk.shape==="flame"?"flame":"orb"),{width:size*(1-k*.13)+"px",height:size*(1-k*.13)+"px","--c":lk.colors[k%lk.colors.length],"--g":lk.glow});
      const z=size*(1-k*.13);
      anim(t,[
        {transform:`translate(${from.x-z/2}px,${from.y-z/2}px)`,opacity:0},
        {transform:`translate(${mid.x-z/2}px,${mid.y-z/2}px)`,opacity:.7,offset:.5},
        {transform:`translate(${to.x-z/2}px,${to.y-z/2}px)`,opacity:0}
      ],{duration:dur,delay:k*35,easing:"cubic-bezier(.4,0,.6,1)"});
    }
    return dur;
  }
  function beam(l,from,to,lk,{width=18,dur=560}={}){
    const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI;
    const b=el(l,"s-beam",{width:len+"px",height:width+"px","--c":lk.colors[0],"--c2":lk.colors[2],"--g":lk.glow,left:from.x+"px",top:from.y-width/2+"px",transform:`rotate(${ang}deg)`});
    anim(b,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.45},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.75},{clipPath:"inset(0 0 0 100%)",opacity:.2}],{duration:dur,easing:"ease-in-out"});
    return dur*.5;
  }
  function bolt(l,to,lk){
    const f=l.getBoundingClientRect();
    const svgNS="http://www.w3.org/2000/svg",svg=document.createElementNS(svgNS,"svg");
    svg.setAttribute("class","ar7-p s-bolt");svg.setAttribute("width",f.width);svg.setAttribute("height",f.height);
    svg.style.cssText=`left:0;top:0`;svg.style.setProperty("--g",lk.glow);
    for(let k=0;k<2;k++){
      let x=to.x+R(-20,20),y=-10,d=`M${x} ${y}`;
      while(y<to.y){y+=R(18,34);x+=R(-26,26);d+=` L${x.toFixed(1)} ${Math.min(y,to.y).toFixed(1)}`;}
      const p=document.createElementNS(svgNS,"path");p.setAttribute("d",d);p.setAttribute("stroke",k?"#fff":lk.colors[0]);p.setAttribute("stroke-width",k?3:8);
      p.setAttribute("fill","none");p.setAttribute("stroke-linejoin","round");svg.appendChild(p);
    }
    l.appendChild(svg);
    anim(svg,[{opacity:1},{opacity:.2,offset:.2},{opacity:1,offset:.35},{opacity:.3,offset:.6},{opacity:1,offset:.7},{opacity:0}],{duration:520});
  }
  function slashes(l,at,lk,n=3){
    for(let i=0;i<n;i++){
      const w=at.s*1.1,s=el(l,"s-slashline",{width:w+"px","--c":lk.colors[i%2?2:1],"--g":lk.glow,left:at.x-w/2+"px",top:at.y-at.s*.3+i*at.s*.22+"px"});
      const ang=-32+i*6;
      anim(s,[{transform:`rotate(${ang}deg) scaleX(0)`,opacity:1,transformOrigin:"0 50%"},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.5,transformOrigin:"0 50%"},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:0,transformOrigin:"0 50%"}],{duration:380,delay:i*90,easing:"ease-out"});
    }
  }
  function rings(l,at,lk,n=3,grow=1.4){
    for(let i=0;i<n;i++){
      const s=at.s,r=el(l,"s-ringwave",{width:s+"px",height:s+"px","--c":lk.colors[i%lk.colors.length]});
      anim(r,[{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(.15)`,opacity:1},{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(${grow})`,opacity:0}],{duration:620,delay:i*150,easing:"ease-out"});
    }
  }
  function rocks(l,at,lk,n=5){
    for(let i=0;i<n;i++){
      const sz=at.s*R(.16,.28),p=particle(l,"rock",lk.colors[i%lk.colors.length],sz),x=at.x+R(-at.s*.45,at.s*.45);
      anim(p,[{transform:`translate(${x-sz/2}px,${-sz}px) rotate(0)`},{transform:`translate(${x-sz/2}px,${at.y-sz/2+R(-10,20)}px) rotate(${R(-120,120)}deg)`,offset:.75},{transform:`translate(${x-sz/2+R(-14,14)}px,${at.y-sz/2+10}px) rotate(${R(-160,160)}deg)`,opacity:0}],{duration:560,delay:i*70,easing:"cubic-bezier(.5,0,.8,.6)"});
    }
  }
  function aura(l,at,lk,{dur=900}={}){
    const s=at.s*1.25,a=el(l,"s-aura",{width:s+"px",height:s+"px","--c":lk.glow});
    anim(a,[{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(.6)`,opacity:0},{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(1)`,opacity:.9,offset:.35},{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(1.15)`,opacity:0}],{duration:dur});
    for(let i=0;i<10;i++){
      const sz=R(6,12),p=particle(l,i%2?"star":"orb",lk.colors[i%lk.colors.length],sz),x=at.x+R(-at.s*.4,at.s*.4);
      anim(p,[{transform:`translate(${x}px,${at.y+at.s*.3}px) scale(.4)`,opacity:0},{transform:`translate(${x}px,${at.y}px) scale(1)`,opacity:1,offset:.4},{transform:`translate(${x+R(-8,8)}px,${at.y-at.s*.6}px) scale(.3)`,opacity:0}],{duration:dur,delay:i*50});
    }
  }
  function shield(l,at,lk){
    const s=at.s*1.35,e=el(l,"s-shield",{width:s+"px",height:s+"px","--c":"#7fd3ff"});
    anim(e,[{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(.3)`,opacity:0},{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(1.05)`,opacity:1,offset:.3},{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(1)`,opacity:1,offset:.8},{transform:`translate(${at.x-s/2}px,${at.y-s/2}px) scale(1.1)`,opacity:0}],{duration:1000});
  }
  function tint(field,color,dur=700){
    const t=document.createElement("i");t.className="ar7-p s-tint under";t.style.background=color;field.appendChild(t);
    anim(t,[{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.7},{opacity:0}],{duration:dur});
  }
  function flash(field,color="#fff",dur=260){
    const t=document.createElement("i");t.className="ar7-p s-tint";t.style.background=color;layer(field).appendChild(t);
    anim(t,[{opacity:.95},{opacity:0}],{duration:dur,easing:"ease-out"});
  }
  function label(field,at,text,cls){
    const t=document.createElement("b");t.className="ar7-p s-label "+(cls||"");t.textContent=text;layer(field).appendChild(t);
    anim(t,[{transform:`translate(${at.x}px,${at.y-at.s*.55}px) translate(-50%,0) scale(.4)`,opacity:0},{transform:`translate(${at.x}px,${at.y-at.s*.7}px) translate(-50%,0) scale(1.1)`,opacity:1,offset:.25},{transform:`translate(${at.x}px,${at.y-at.s*.8}px) translate(-50%,0) scale(1)`,opacity:1,offset:.75},{transform:`translate(${at.x}px,${at.y-at.s*1}px) translate(-50%,0) scale(1)`,opacity:0}],{duration:1100});
  }
  function shake(field,strength){
    field.animate([{transform:"translate(0,0)"},{transform:`translate(${-strength}px,${strength/2}px)`},{transform:`translate(${strength}px,${-strength/2}px)`},{transform:`translate(${-strength/2}px,${strength/3}px)`},{transform:"translate(0,0)"}],{duration:380});
  }
  function monAnim(field,pos,frames,opt){
    const m=field.querySelector(`.ar7-mon.${pos}`);if(!m)return;
    return m.animate(frames,opt);
  }
  const monEl=(field,pos)=>field.querySelector(`.ar7-mon.${pos}`);
  function setSemi(field,pos,kind,lk){
    const m=monEl(field,pos);if(!m)return;
    m.classList.remove("semi","semi-dig","semi-fly","semi-dive","semi-phantom");
    if(kind){m.classList.add("semi","semi-"+kind);m.style.setProperty("--semi",lk.glow);}
  }
  /* Golpes de dois turnos: some (cava, voa, mergulha, fica intangível) e volta atacando.
     O movimento depende do jeito de sumir; as partículas e a cor vêm do tipo do golpe. */
  const EARTH={shape:"rock",colors:["#8a6a3a","#b48a4e","#d8b77a"],glow:"#d8b77a"};
  const SPLASH={shape:"bubble",colors:["#2f8cff","#9fdcff","#ffffff"],glow:"#bfeaff"};
  function mix(lk,base){return {...lk,colors:[...lk.colors.slice(0,2),...base.colors.slice(0,2)]};}
  function semiOut(field,l,pos,kind,lk){
    const at=center(field,pos),feet={...at,y:at.y+at.s*.38};
    if(kind==="dig"){
      monAnim(field,pos,[{transform:"translateY(0)",clipPath:"inset(-40% -40% 0 -40%)"},{transform:`translateY(-6px) rotate(-4deg)`,offset:.15},{transform:`translateY(${at.s*.15}px) rotate(5deg)`,offset:.4,clipPath:"inset(-40% -40% 12% -40%)"},{transform:`translateY(${at.s*.9}px)`,clipPath:"inset(-40% -40% 92% -40%)"}],{duration:900,easing:"cubic-bezier(.5,0,.8,.6)",fill:"forwards"});
      for(let k=0;k<4;k++)setTimeout(()=>burst(l,feet,mix(lk,EARTH),{n:10,spread:.9,size:Math.max(9,at.s*.11),dur:650}),k*160);
      setTimeout(()=>shake(field,4),250);
      const mound=el(l,"s-mound",{width:at.s*.9+"px",height:at.s*.22+"px","--c":lk.colors[0]});
      anim(mound,[{transform:`translate(${feet.x-at.s*.45}px,${feet.y-at.s*.06}px) scaleY(.1)`,opacity:0},{transform:`translate(${feet.x-at.s*.45}px,${feet.y-at.s*.06}px) scaleY(1)`,opacity:1,offset:.5},{transform:`translate(${feet.x-at.s*.45}px,${feet.y-at.s*.06}px) scaleY(.6)`,opacity:0}],{duration:1100});
      return 1000;
    }
    if(kind==="fly"){
      monAnim(field,pos,[{transform:"translateY(0) scaleY(1)"},{transform:`translateY(${at.s*.06}px) scaleY(.82)`,offset:.25},{transform:`translateY(${-at.s*.15}px) scaleY(1.12)`,offset:.4},{transform:`translateY(${-field.clientHeight*1.2}px) scaleY(1.3)`,opacity:1}],{duration:850,easing:"cubic-bezier(.6,0,.9,.4)",fill:"forwards"});
      for(let i=0;i<7;i++){const w=el(l,"s-wind",{width:at.s*.4+"px",height:at.s*.4+"px","--c":i%2?"#ffffff":lk.colors[1]});const x=at.x+R(-at.s*.35,at.s*.35);
        anim(w,[{transform:`translate(${x}px,${feet.y}px) scale(.4)`,opacity:0},{opacity:.9,offset:.3},{transform:`translate(${x+R(-10,10)}px,${-40}px) scale(1.2)`,opacity:0}],{duration:700,delay:300+i*45,easing:"ease-in"});}
      setTimeout(()=>burst(l,feet,lk,{n:12,spread:.8,size:Math.max(9,at.s*.1),dur:600}),280);
      return 950;
    }
    if(kind==="dive"){
      const s=at.s*1.1;
      for(let i=0;i<3;i++){const r=el(l,"s-ripple",{width:s+"px",height:s*.3+"px","--c":i?lk.glow:"#bfeaff"});
        anim(r,[{transform:`translate(${feet.x-s/2}px,${feet.y-s*.15}px) scale(.2)`,opacity:1},{transform:`translate(${feet.x-s/2}px,${feet.y-s*.15}px) scale(1.3)`,opacity:0}],{duration:900,delay:350+i*180,easing:"ease-out"});}
      monAnim(field,pos,[{transform:"translateY(0)",clipPath:"inset(-40% -40% 0 -40%)"},{transform:`translateY(${-at.s*.18}px) rotate(-8deg)`,offset:.3},{transform:`translateY(${at.s*.3}px) rotate(6deg)`,offset:.55,clipPath:"inset(-40% -40% 25% -40%)"},{transform:`translateY(${at.s}px)`,clipPath:"inset(-40% -40% 100% -40%)"}],{duration:900,easing:"ease-in",fill:"forwards"});
      setTimeout(()=>burst(l,{...feet,y:feet.y-6},mix(lk,SPLASH),{n:18,spread:.9,size:Math.max(9,at.s*.12),dur:700}),450);
      return 1050;
    }
    // phantom: intangível — tremula, perde a cor e se desfaz em partículas do tipo
    monAnim(field,pos,[{opacity:1,filter:"none"},{opacity:.4,filter:`brightness(1.8) drop-shadow(0 0 12px ${lk.glow})`,offset:.15},{opacity:.95,offset:.3},{opacity:.25,filter:`blur(1px) drop-shadow(0 0 14px ${lk.glow})`,offset:.5},{opacity:.7,offset:.65},{opacity:.12,filter:`blur(2px) grayscale(.6) drop-shadow(0 0 10px ${lk.glow})`}],{duration:1000,fill:"forwards"});
    for(let i=0;i<16;i++){const sz=Math.max(8,at.s*R(.07,.13)),p=particle(l,lk.shape==="wisp"?"wisp":i%2?lk.shape:"wisp",lk.colors[i%lk.colors.length],sz);const x=at.x+R(-at.s*.4,at.s*.4),y=at.y+R(-at.s*.35,at.s*.3);
      anim(p,[{transform:`translate(${x}px,${y}px) scale(.5)`,opacity:0},{opacity:.95,offset:.3},{transform:`translate(${x+R(-30,30)}px,${y-at.s*R(.3,.7)}px) scale(1.1)`,opacity:0}],{duration:900,delay:200+i*40,easing:"ease-out"});}
    if(lk.tint)tint(field,lk.tint,900);
    return 1100;
  }
  function semiIn(field,l,pos,tpos,kind,lk){
    const to=center(field,tpos),me=monEl(field,pos);
    if(me){me.getAnimations().forEach(a=>a.cancel());me.classList.remove("semi","semi-dig","semi-fly","semi-dive","semi-phantom");}
    const tf={...to,y:to.y+to.s*.38};
    if(kind==="dig"){
      shake(field,6);
      for(let k=0;k<3;k++)setTimeout(()=>{rocks(l,{...to,y:tf.y},mix(lk,EARTH),3);burst(l,tf,mix(lk,EARTH),{n:16,spread:1.1,size:Math.max(10,to.s*.13),dur:600});},k*90);
      const sp=el(l,"s-spike",{width:to.s*.5+"px",height:to.s*.9+"px","--c":lk.colors[0],"--c2":"#a07838"});
      anim(sp,[{transform:`translate(${to.x-to.s*.25}px,${tf.y}px) scaleY(0)`,transformOrigin:"50% 100%"},{transform:`translate(${to.x-to.s*.25}px,${tf.y-to.s*.9}px) scaleY(1)`,offset:.35},{transform:`translate(${to.x-to.s*.25}px,${tf.y-to.s*.9}px) scaleY(1)`,opacity:1,offset:.7},{transform:`translate(${to.x-to.s*.25}px,${tf.y}px) scaleY(0)`,opacity:0}],{duration:650,easing:"cubic-bezier(.2,.9,.3,1)"});
      monAnim(field,pos,[{transform:"translateY(40%)",opacity:0},{transform:"translateY(-12%)",opacity:1,offset:.55},{transform:"translateY(0)",opacity:1}],{duration:700,delay:250,easing:"cubic-bezier(.2,.8,.3,1.2)",fill:"backwards"});
      return 520;
    }
    if(kind==="fly"){
      const p=me?.querySelector("img");const sz=to.s*.7;
      const ghost=el(l,"s-dive",{width:sz+"px",height:sz+"px","--c":lk.glow});
      if(p){const im=document.createElement("img");im.src=p.src;im.alt="";ghost.appendChild(im);if(String(pos).startsWith("me"))im.style.transform="scaleX(-1)";}
      anim(ghost,[{transform:`translate(${to.x-sz/2}px,${-sz*1.4}px) scale(.8) rotate(${String(pos).startsWith("me")?15:-15}deg)`,opacity:1},{transform:`translate(${to.x-sz/2}px,${to.y-sz/2}px) scale(1.1) rotate(0)`,opacity:1,offset:.75},{transform:`translate(${to.x-sz/2}px,${to.y-sz/2}px) scale(1.2)`,opacity:0}],{duration:560,easing:"cubic-bezier(.55,0,.9,.5)"});
      for(let i=0;i<5;i++)setTimeout(()=>travel(l,{x:to.x+R(-14,14),y:-20,s:to.s},to,lk,{size:to.s*.3,dur:300,shape:"wind",trail:false}),i*50);
      monAnim(field,pos,[{transform:`translateY(${-field.clientHeight}px)`},{transform:"translateY(0)"}],{duration:500,delay:650,easing:"cubic-bezier(.2,.8,.3,1)",fill:"backwards"});
      setTimeout(()=>shake(field,7),480);
      return 520;
    }
    if(kind==="dive"){
      for(let i=0;i<14;i++){const sz=Math.max(10,to.s*R(.08,.16)),p=particle(l,"bubble",[lk.colors[0],"#9fdcff","#ffffff"][i%3],sz),x=to.x+R(-to.s*.3,to.s*.3);
        anim(p,[{transform:`translate(${x}px,${tf.y}px) scale(.4)`,opacity:.9},{transform:`translate(${x+R(-12,12)}px,${to.y-to.s*R(.5,.9)}px) scale(1.1)`,opacity:0}],{duration:600,delay:i*25,easing:"ease-out"});}
      const col=el(l,"s-geyser",{width:to.s*.6+"px",height:to.s*1.1+"px","--c":lk.colors[0],"--c2":"#bfeaff"});
      anim(col,[{transform:`translate(${to.x-to.s*.3}px,${tf.y-to.s*1.1}px) scaleY(0)`,transformOrigin:"50% 100%",opacity:.9},{transform:`translate(${to.x-to.s*.3}px,${tf.y-to.s*1.1}px) scaleY(1)`,offset:.4,opacity:.9},{transform:`translate(${to.x-to.s*.3}px,${tf.y-to.s*1.1}px) scaleY(1)`,opacity:0}],{duration:650,easing:"ease-out"});
      monAnim(field,pos,[{transform:"translateY(60%)",opacity:0},{transform:"translateY(-10%)",opacity:1,offset:.6},{transform:"translateY(0)"}],{duration:650,delay:300,fill:"backwards"});
      return 500;
    }
    // phantom: surge do nada colado no alvo, num clarão do tipo
    const s=to.s*1.4,ring=el(l,"s-ringwave",{width:s+"px",height:s+"px","--c":lk.glow});
    anim(ring,[{transform:`translate(${to.x-s/2}px,${to.y-s/2}px) scale(1.4)`,opacity:0},{transform:`translate(${to.x-s/2}px,${to.y-s/2}px) scale(.3)`,opacity:1}],{duration:380,easing:"ease-in"});
    if(lk.tint)tint(field,lk.tint,700);else flash(field,lk.glow,240);
    setTimeout(()=>slashes(l,to,lk,2),300);
    monAnim(field,pos,[{opacity:.1,filter:`blur(2px) drop-shadow(0 0 12px ${lk.glow})`},{opacity:.6,offset:.4},{opacity:1,filter:"none"}],{duration:700,delay:200,fill:"backwards"});
    return 520;
  }
  function chargeUp(field,l,pos,lk){
    const at=center(field,pos);aura(l,at,lk,{dur:1100});
    for(let i=0;i<12;i++){const sz=Math.max(8,at.s*.1),p=particle(l,lk.shape,lk.colors[i%lk.colors.length],sz),a=R(0,Math.PI*2),d=at.s*R(.7,1);
      anim(p,[{transform:`translate(${at.x+Math.cos(a)*d}px,${at.y+Math.sin(a)*d}px) scale(1)`,opacity:0},{opacity:1,offset:.3},{transform:`translate(${at.x}px,${at.y}px) scale(.2)`,opacity:0}],{duration:800,delay:i*45,easing:"ease-in"});}
    return 1100;
  }

  /* ---------- Roteiro por evento ---------- */
  const HEAL=/recover|roost|soft-boiled|slack off|synthesis|moonlight|morning sun|milk drink|heal order|shore up|^rest$|lunar blessing/i;
  // Última intenção de golpe, usada para pintar o acerto com a cor certa.
  let lastMove=null;

  /* quem desenha este golpe: os Lycanrock, os exclusivos da Pokédex GM, ou ninguém (fica o do tipo) */
  function proprio(nome,conv){if(window.hhLycanFx?.tem(nome))return window.hhLycanFx;const X=window.hhExclusivosFx;return X?.tem(nome)&&(!conv||X.proprio(nome))&&!/^(tyrant stinger|sweet contempt|sky gallop)$/i.test(nome||"")?X:null;}
  function play(field,ev,ctx){
    if(!field||reduce())return 0;
    const l=layer(field);
    const P=s=>ctx.pos(s),other=p=>String(p).startsWith("me")?"foe":"me";
    if(ev.k==="move"){
      const pos=P(ev.side),tpos=ev.target?P(ev.target):other(pos);
      const from=center(field,pos),to=mira(field,tpos);
      const cv=ev.conv||(/^sky gallop$/i.test(ev.move||"")?"skygallop":""),lk=cv==="pixilate"?PIXI:cv==="aerilate"?AERO:look(ev.type),cat=String(ev.category||"").toLowerCase();
      lastMove={lk,cat,side:ev.side,type:norm(ev.type),move:ev.move||"",conv:cv};
      const AFX=window.hhAttackFx;
      if(ev.semiStart){const t=semiOut(field,l,pos,ev.semiStart,lk);setTimeout(()=>{setSemi(field,pos,ev.semiStart,lk);monEl(field,pos)?.getAnimations().forEach(a=>a.cancel());},t);label(field,{...from,y:from.y+from.s*.55},{dig:"Cavou!",fly:"Subiu!",dive:"Mergulhou!",phantom:"Sumiu!"}[ev.semiStart]||"Sumiu!","weak");return t+150;}
      /* golpes exclusivos dos Lycanrock: lycan-fx-v8.js */
      const LY=proprio(ev.move,cv);
      if(ev.chargeStart)return LY?.carga?.(field,{from,to,move:ev.move})||chargeUp(field,l,pos,lk);
      if(ev.fromSemi&&!ev.fail){
        const t=semiIn(field,l,pos,tpos,ev.fromSemi,lk);
        if(ev.miss){setTimeout(()=>label(field,to,"Errou!","miss"),t);return t+700;}
        return t;
      }
      // brilho de preparação em quem ataca
      const glow=el(l,"s-charge",{width:from.s+"px",height:from.s+"px","--c":lk.glow});
      anim(glow,[{transform:`translate(${from.x-from.s/2}px,${from.y-from.s/2}px) scale(.6)`,opacity:0},{transform:`translate(${from.x-from.s/2}px,${from.y-from.s/2}px) scale(1)`,opacity:.8,offset:.5},{transform:`translate(${from.x-from.s/2}px,${from.y-from.s/2}px) scale(1.2)`,opacity:0}],{duration:420});
      /* Status com desenho próprio: exclusivos-fx-v8.js */
      if(cat==="status"&&LY?.aura&&!ev.fail){const t=LY.aura(field,{from,to,move:ev.move,type:lastMove.type});if(ev.miss)setTimeout(()=>label(field,to,"Errou!","miss"),500);return t;}
      if(ev.protect){shield(l,from,lk);return 900;}
      if(HEAL.test(ev.move||"")){aura(l,from,look("Grass"));return 700;}
      if(cat==="status"){
        if(/^sweet contempt$/i.test(ev.move||"")&&AFX?.contempt&&!ev.noTarget&&!ev.fail){
          const t=AFX.contempt(field,{from,to,erra:!!ev.miss,barra:!ev.pegou});
          monAnim(field,pos,[{transform:"none"},{transform:`translateX(${String(pos).startsWith("me")?-10:10}px)`,offset:.3},{transform:`translateX(${String(pos).startsWith("me")?14:-14}px)`,offset:.55},{transform:"none"}],{duration:520,easing:"ease-in-out"});
          if(ev.miss){setTimeout(()=>label(field,to,"Errou!","miss"),460);return t+300;}
          if(ev.pegou)setTimeout(()=>{shake(field,8);monAnim(field,tpos,[{filter:"brightness(3)",transform:"none"},{filter:"brightness(1)",transform:"translateX(-7px)",offset:.25},{transform:"translateX(6px)",offset:.5},{transform:"translateX(-3px)",offset:.75},{transform:"none"}],{duration:420});},AFX.contempt.estouro);
          return t;}
        if(AFX)AFX.status(field,{type:lastMove.type,at:from,conv:cv});else aura(l,from,lk);
        if(lk.tint)tint(field,lk.tint,800);
        return 950;
      }
      if(ev.noTarget)return 500;
      // ataque físico: investida até o alvo
      if(/^tyrant stinger$/i.test(ev.move||"")&&AFX?.ferrao){
        const t=AFX.ferrao(field,{from,to,erra:!!ev.miss}),v=String(pos).startsWith("me")?1:-1,w=String(tpos).startsWith("foe")?1:-1;
        monAnim(field,pos,[{transform:"none"},{transform:`translate(${-9*v}px,3px)`,offset:.35},{transform:`translate(${-11*v}px,4px)`,offset:.78},{transform:`translate(${15*v}px,-5px)`,offset:.92},{transform:"none"}],{duration:t+140,easing:"ease-in-out"});
        if(ev.miss){setTimeout(()=>{monAnim(field,tpos,[{transform:"none"},{transform:`translate(${30*w}px,-6px)`,offset:.3},{transform:`translate(${30*w}px,0)`,offset:.7},{transform:"none"}],{duration:620,easing:"ease-out"});label(field,to,"Errou!","miss");},Math.max(0,t-230));return t+500;}
        return t;
      }
      if(cat==="physical"&&LY){
        const t=LY.vai(field,{from,to,move:ev.move,type:lastMove.type,cat}),dx=(to.x-from.x)*.5,dy=(to.y-from.y)*.5,k=560/(t+360);lastMove.d=Math.sign(to.x-from.x)||1;lastMove.n=0;
        monAnim(field,pos,[{transform:"translate(0,0)"},{transform:`translate(${-dx*.14}px,${-dy*.14}px)`,offset:.45*(1-k*.3)},{transform:`translate(${dx}px,${dy}px)`,offset:t/(t+360)},{transform:"translate(0,0)"}],{duration:t+360,easing:"ease-in-out"});
        if(ev.miss){setTimeout(()=>{monAnim(field,tpos,[{transform:"translateX(0)"},{transform:`translateX(${String(tpos).startsWith("foe")?28:-28}px)`},{transform:"translateX(0)"}],{duration:420,easing:"ease-out"});label(field,to,"Errou!","miss");},Math.max(0,t-160));return t+500;}
        return t;
      }
      if(cat==="physical"){
        const dx=(to.x-from.x)*.55,dy=(to.y-from.y)*.55,flip=String(pos).startsWith("me")?" scaleX(-1)":"";
        if(AFX)AFX.dash(field,{from,to,type:lastMove.type,conv:cv});
        if(cv==="skygallop"){const h=from.s*.3;monAnim(field,pos,[{transform:"translate(0,0)"},{transform:`translate(${-dx*.1}px,6px)`,offset:.12},{transform:`translate(${dx*.4}px,${dy*.4-h}px)`,offset:.38},{transform:`translate(${dx*.8}px,${dy*.8-h*.6}px)`,offset:.52},{transform:`translate(${dx*1.15}px,${dy*1.15}px)`,offset:.62},{transform:"translate(0,0)"}],{duration:980,easing:"ease-in-out"});if(!ev.miss)return 620;}
        else monAnim(field,pos,[{transform:"translate(0,0)"},{transform:`translate(${-dx*.12}px,${-dy*.12}px)`,offset:.25},{transform:`translate(${dx}px,${dy}px)`,offset:.55},{transform:"translate(0,0)"}],{duration:560,easing:"cubic-bezier(.5,0,.4,1)"});
        if(ev.miss){setTimeout(()=>{monAnim(field,tpos,[{transform:"translateX(0)"},{transform:`translateX(${String(tpos).startsWith("foe")?28:-28}px)`},{transform:"translateX(0)"}],{duration:420,easing:"ease-out"});label(field,to,"Errou!","miss");},300);return 900;}
        return 420;
      }
      // ataque especial: projétil, raio, raio elétrico…
      let t=480;
      const sp=lk.special;
      if(LY?.aura){t=LY.vai(field,{from,to,move:ev.move,type:lastMove.type,cat});lastMove.d=Math.sign(to.x-from.x)||1;lastMove.n=0;}
      else if(AFX){t=AFX.cast(field,{type:lastMove.type,from,to,move:ev.move,cat,conv:cv});if(cv&&t>940)setTimeout(()=>shake(field,7),560);if(sp==="quake"||AFX.styleOf(lastMove.type,ev.move)==="wide"){shake(field,8);setTimeout(()=>shake(field,6),220);}}
      else if(sp==="bolt"){setTimeout(()=>bolt(l,to,lk),120);t=420;}
      else if(sp==="beam"||sp==="stream"){t=beam(l,from,to,lk,{width:Math.max(16,from.s*(sp==="stream"?.2:.15)),dur:700});if(sp==="stream")for(let i=0;i<6;i++)setTimeout(()=>travel(l,from,to,lk,{size:12,dur:380,shape:"bubble",trail:false}),i*60);}
      else if(sp==="rings"){for(let i=0;i<4;i++)setTimeout(()=>travel(l,from,to,lk,{size:from.s*.5,dur:520,shape:"ringwave",trail:false}),i*90);t=600;}
      else if(sp==="leaves"||sp==="swarm"||sp==="sparkles"||sp==="wisps"){for(let i=0;i<8;i++)setTimeout(()=>travel(l,{x:from.x+R(-20,20),y:from.y+R(-20,20),s:from.s},to,lk,{size:Math.max(12,from.s*R(.1,.17)),dur:520,shape:lk.shape,trail:false}),i*45);t=640;}
      else if(sp==="rocks"){rocks(l,to,lk,6);t=480;}
      else if(sp==="quake"){shake(field,10);setTimeout(()=>shake(field,8),200);t=420;}
      else if(sp==="wind"){for(let i=0;i<4;i++)setTimeout(()=>travel(l,from,to,lk,{size:from.s*.5,dur:420,shape:"wind",trail:false}),i*80);t=560;}
      else if(sp==="slash"){t=200;}
      else t=travel(l,from,to,lk,{size:Math.max(22,from.s*.32),dur:480});
      if(ev.miss){
        setTimeout(()=>{monAnim(field,tpos,[{transform:"translateX(0)"},{transform:`translateX(${String(tpos).startsWith("foe")?28:-28}px)`},{transform:"translateX(0)"}],{duration:420,easing:"ease-out"});label(field,to,"Errou!","miss");},t);
        return t+700;
      }
      return t;
    }
    if(ev.k==="hit"){
      const pos=P(ev.side),at=center(field,pos);
      const lm=lastMove||{lk:LOOK.Normal,cat:"physical"};
      const lk=lm.lk;
      if(ev.immune){label(field,at,"Imune","miss");return 900;}
      const big=ev.crit||ev.mult>=2;
      if(ev.crit)flash(field,"#fff",300);
      else if(ev.mult>=2)flash(field,lk.glow,220);
      const LY=proprio(lm.move,lm.conv);
      if(LY){LY.bate(field,{at,move:lm.move,type:lm.type,cat:lm.cat,d:lm.d,n:lm.n=(lm.n||0)+1,big});setTimeout(()=>shake(field,big?9:7),LY.peso(lm.move));}
      else if(window.hhAttackFx){window.hhAttackFx.impact(field,{type:lm.type||"Normal",at,big,physical:lm.cat==="physical",move:lm.move,conv:lm.conv});if(lk.tint&&lm.cat!=="physical")tint(field,lk.tint,600);}
      else{
      if(lm.cat==="physical"&&lk.special==="slash")slashes(l,at,lk,3);
      else if(lm.cat==="physical")impact(l,at,lk,big);
      if(lm.cat!=="physical"&&lk.special==="slash")slashes(l,at,lk,4);
      if(lk.special==="rings")rings(l,at,lk,3,1.6);
      if(lk.tint&&lm.cat!=="physical")tint(field,lk.tint,600);
      burst(l,at,lk,{n:big?24:16,spread:big?1.3:1,size:Math.max(12,at.s*.16)});
      }
      if(!window.hhAttackFx&&lk.frost){const f=el(l,"s-frost",{width:at.s*1.2+"px",height:at.s*1.2+"px"});anim(f,[{transform:`translate(${at.x-at.s*.6}px,${at.y-at.s*.6}px)`,opacity:0},{opacity:.9,offset:.3},{transform:`translate(${at.x-at.s*.6}px,${at.y-at.s*.6}px)`,opacity:0}],{duration:900});}
      if(big)shake(field,ev.crit?9:6);
      if(ev.toxina&&window.hhAttackFx?.toxina){window.hhAttackFx.toxina(field,{at});
        setTimeout(()=>{shake(field,9);label(field,{...at,y:at.y-at.s*.3},`Toxic +${ev.toxina}`,"weak");monAnim(field,pos,[{filter:"brightness(2.6) saturate(2)",transform:"none"},{filter:"brightness(1)",transform:"translateX(-6px)",offset:.3},{transform:"translateX(5px)",offset:.6},{transform:"none"}],{duration:380});},window.hhAttackFx.toxina.estouro);}
      if(ev.crit)label(field,at,"Crítico!","crit");
      else if(ev.mult>=2)label(field,at,ev.mult>=4?"Extremamente efetivo!":"Super efetivo!","super");
      else if(ev.mult>0&&ev.mult<1)label(field,at,"Pouco efetivo","weak");
      else if((ev.notes||[]).some(x=>/resistência ignorada/.test(x)))label(field,at,"Resistência ignorada","super");
      // o alvo pisca na cor do golpe
      monAnim(field,pos,[{filter:"none"},{filter:`brightness(2.2) drop-shadow(0 0 10px ${lk.glow})`},{filter:"none"},{filter:`brightness(1.8)`},{filter:"none"}],{duration:420});
      return ev.toxina?1600:big?1050:900;
    }
    if(ev.k==="heal"){aura(l,center(field,P(ev.side)),look("Grass"));label(field,center(field,P(ev.side)),"+"+ev.amount,"heal");return 800;}
    if(ev.k==="blocked"){const at=center(field,P(ev.side));shield(l,at,LOOK.Water);label(field,at,"Protegido!","weak");return 900;}
    if(ev.k==="faint"){const at=center(field,P(ev.side));burst(l,{...at,y:at.y+at.s*.3},{shape:"dot",colors:["#ffffff","#d0d0d0","#a0a0a0"],glow:"#fff"},{n:16,size:10,dur:900});return 1100;}
    if(ev.k==="stage"&&ev.applied){
      const at=center(field,P(ev.side)),up=ev.applied>0;
      const col=up?["#ff6a3c","#ffb347","#fff0c8"]:["#3c8cff","#7fc3ff","#dff1ff"];
      for(let i=0;i<9;i++){
        const w=at.s*.13,x=at.x+R(-at.s*.38,at.s*.38),a=el(l,"s-arrow"+(up?"":" down"),{width:w+"px",height:w*1.3+"px","--c":col[i%3]});
        const y0=up?at.y+at.s*.35:at.y-at.s*.55,y1=up?at.y-at.s*.6:at.y+at.s*.35;
        anim(a,[{transform:`translate(${x}px,${y0}px)`,opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.75},{transform:`translate(${x}px,${y1}px)`,opacity:0}],{duration:700,delay:i*55,easing:"ease-in-out"});
      }
      monAnim(field,P(ev.side),[{filter:"none"},{filter:`brightness(1.4) drop-shadow(0 0 8px ${up?"#ff8a4d":"#4da3ff"})`},{filter:"none"}],{duration:700});
      label(field,at,`${{atk:"Attack",def:"Defense",spa:"Sp.Atk",spd:"Sp.Def",spe:"Speed",acc:"Precisão",eva:"Evasão"}[ev.stat]||ev.stat} ${ev.applied>0?"+":""}${ev.applied}`,up?"up":"down");
      return 820;
    }
    if(ev.k==="status"&&!ev.fail){
      const at=center(field,P(ev.side));
      const C={psn:"#b65ed8",tox:"#8a2fb0",brn:"#ff6a2c",dbrn:"#c2240e",par:"#f5d22e",slp:"#9aa6c8",frz:"#8fe3ff",cnf:"#ff7ac0"}[ev.st]||"#fff";
      const shape={psn:"bubble",tox:"bubble",brn:"flame",dbrn:"flame",par:"spark",slp:"ring",frz:"shard",cnf:"star"}[ev.st]||"dot";
      burst(l,at,{shape,colors:[C,"#ffffff",C],glow:C,rise:ev.st!=="frz"},{n:16,size:Math.max(10,at.s*.12),dur:800});
      monAnim(field,P(ev.side),[{filter:"none"},{filter:`drop-shadow(0 0 10px ${C}) brightness(1.3)`},{filter:"none"},{filter:`drop-shadow(0 0 10px ${C})`},{filter:"none"}],{duration:800});
      label(field,at,{psn:"Envenenado!",tox:"Toxic!",brn:"Queimado!",dbrn:"Deep Burn!",par:"Paralisado!",slp:"Dormiu!",frz:"Congelado!",cnf:"Confuso!"}[ev.st]||"",ev.st);
      return 900;
    }
    if(ev.k==="sdmg"){
      const at=center(field,P(ev.side));
      const C={psn:"#b65ed8",tox:"#8a2fb0",brn:"#ff6a2c",dbrn:"#c2240e",sand:"#d8b46a",hail:"#bfefff",cnf:"#ff7ac0",recoil:"#ffffff"}[ev.src]||"#fff";
      burst(l,at,{shape:ev.src==="brn"||ev.src==="dbrn"?"flame":ev.src==="hail"?"shard":ev.src==="sand"?"rock":"bubble",colors:[C,"#fff",C],glow:C,rise:true},{n:10,size:Math.max(8,at.s*.1),dur:700});
      monAnim(field,P(ev.side),[{opacity:1},{opacity:.3},{opacity:1},{opacity:.3},{opacity:1}],{duration:500});
      return 800;
    }
    if(ev.k==="cant"){const at=center(field,P(ev.side));label(field,at,{slp:"Zzz…",frz:"Congelado",par:"Paralisado!",flinch:"Hesitou!",cnf:"Confuso!",powder:"Imune"}[ev.reason]||"…","weak");
      if(ev.reason==="slp")for(let i=0;i<3;i++){const z=document.createElement("b");z.className="ar7-p s-label slp";z.textContent="Z";l.appendChild(z);anim(z,[{transform:`translate(${at.x+i*10}px,${at.y-at.s*.3}px) scale(.6)`,opacity:0},{opacity:1,offset:.3},{transform:`translate(${at.x+30+i*14}px,${at.y-at.s*.9}px) scale(1.2)`,opacity:0}],{duration:1100,delay:i*220});}
      return 900;}
    if(ev.k==="statusEnd"){const at=center(field,P(ev.side));burst(l,at,{shape:"star",colors:["#ffffff","#fff4b0"],glow:"#fff"},{n:10,size:10});return 650;}
    if(ev.k==="info"&&ev.doce&&ev.side&&window.hhAttackFx?.escape){
      const pos=P(ev.side);setTimeout(()=>monAnim(field,pos,[{filter:"none"},{filter:"brightness(2.4)",offset:.12},{filter:"brightness(1.15)",offset:.5},{filter:"none"}],{duration:900}),340);
      return window.hhAttackFx.escape(field,{at:center(field,pos),parte:"entrega"});}
    if(ev.k==="ability"){
      const pos=P(ev.side);
      if(/^sweet escape$/i.test(ev.name||"")&&/presente/.test(ev.text||""))window.hhAttackFx?.escape?.(field,{at:center(field,pos),parte:"guarda"});
      const pop=document.createElement("div");pop.className="ar7-p s-abpop "+String(pos).replace("."," ");
      pop.innerHTML=`<small></small><b></b>`;pop.querySelector("small").textContent=ev.mon;pop.querySelector("b").textContent=ev.name;
      l.appendChild(pop);
      anim(pop,[{transform:`translateX(${String(pos).startsWith("foe")?"-110%":"110%"})`,opacity:0},{transform:"translateX(0)",opacity:1,offset:.18},{transform:"translateX(0)",opacity:1,offset:.82},{transform:`translateX(${pos==="foe"?"-110%":"110%"})`,opacity:0}],{duration:1500,easing:"cubic-bezier(.2,.8,.3,1)"});
      return 1100;
    }
    if(ev.k==="terrain"){
      if(ev.end)return 400;
      const K={electric:["Electric","rgba(255,220,60,.4)","⚡ Electric Terrain"],grassy:["Grass","rgba(90,200,90,.4)","🌿 Grassy Terrain"],psychic:["Psychic","rgba(240,90,170,.4)","🔮 Psychic Terrain"],misty:["Fairy","rgba(250,190,230,.45)","🌸 Misty Terrain"]}[ev.kind];
      if(!K)return 0;
      tint(field,K[1],1100);
      const W=field.clientWidth,H=field.clientHeight;
      for(let i=0;i<5;i++)burst(l,{x:W*(.1+i*.2),y:H*.86,s:W*.12},look(K[0]),{n:10,size:12,dur:900,delay:i*70});
      label(field,{x:W/2,y:H*.62,s:W*.1},K[2],"terrain");
      return 1000;
    }
    if(ev.k==="domain"){
      const at=center(field,P(ev.side));
      const K={fire:{t:"Fire",tint:"rgba(255,70,10,.5)",flash:"#ffb060"},wind:{t:"Flying",tint:"rgba(120,220,255,.45)",flash:"#e8fbff"},
        rock:{t:"Rock",tint:"rgba(150,110,60,.55)",flash:"#e8d2a0"},poison:{t:"Poison",tint:"rgba(120,40,160,.5)",flash:"#d8a0ff"},water:{t:"Water",tint:"rgba(30,110,220,.5)",flash:"#a8e0ff"},
        bug:{t:"Bug",tint:"rgba(150,170,30,.5)",flash:"#f0ffb0"},electric:{t:"Electric",tint:"rgba(250,210,30,.5)",flash:"#fffbd0"},grass:{t:"Grass",tint:"rgba(40,140,50,.5)",flash:"#c8ffa0"},
        ice:{t:"Ice",tint:"rgba(150,215,255,.5)",flash:"#f0fbff"},dark:{t:"Dark",tint:"rgba(8,4,20,.8)",flash:"#e8a0ff"},psychic:{t:"Psychic",tint:"rgba(200,50,160,.45)",flash:"#ffd0f0"},normal:{t:"Normal",tint:"rgba(255,255,255,.45)",flash:"#ffffff"},fighting:{t:"Fighting",tint:"rgba(190,50,40,.45)",flash:"#ffe0b0"},ground:{t:"Ground",tint:"rgba(170,100,40,.5)",flash:"#ffe0b0"},ghost:{t:"Ghost",tint:"rgba(60,40,130,.6)",flash:"#c8f4ff"},dragon:{t:"Dragon",tint:"rgba(90,30,170,.55)",flash:"#e4b4ff"},steel:{t:"Steel",tint:"rgba(90,110,140,.5)",flash:"#f0f8ff"},fairy:{t:"Fairy",tint:"rgba(250,150,210,.45)",flash:"#fff0fa"}}[ev.kind]||{t:"Normal",tint:"rgba(255,255,255,.4)",flash:"#fff"};
      if(ev.end){tint(field,"rgba(20,10,10,.5)",700);burst(l,at,{shape:"wisp",colors:["#5a4a44","#8a7a70","#c8b8a8"],glow:"#444"},{n:14,size:14,dur:900});return 700;}
      tint(field,K.tint,1700);flash(field,K.flash,320);shake(field,ev.kind==="rock"?10:7);
      burst(l,at,look(K.t),{n:30,spread:2.4,size:20,dur:1200});rings(l,at,look(K.t),3,2.2);
      if(ev.kind==="rock")rocks(l,at,look("Rock"),8);
      const ban=document.createElement("div");ban.className="ar7-p s-domain k-"+(ev.kind||"fire");
      ban.innerHTML=`<i aria-hidden="true"></i><span><small></small><b></b></span>`;ban.querySelector("small").textContent=`${ev.mon} · Domínio`;ban.querySelector("b").textContent=ev.name;
      l.appendChild(ban);
      anim(ban,[{transform:"translate(-50%,-50%) scaleX(0)",opacity:0},{transform:"translate(-50%,-50%) scaleX(1.08)",opacity:1,offset:.14},{transform:"translate(-50%,-50%) scaleX(1)",opacity:1,offset:.22},{transform:"translate(-50%,-50%) scaleX(1)",opacity:1,offset:.82},{transform:"translate(-50%,-60%) scaleX(1)",opacity:0}],{duration:2100,easing:"cubic-bezier(.2,.8,.3,1)"});
      return 1900;
    }
    if(ev.k==="weather"&&!ev.end){
      const C={rain:"rgba(60,110,200,.45)",sun:"rgba(255,200,80,.55)",sand:"rgba(200,160,90,.55)",hail:"rgba(200,240,255,.6)"}[ev.kind]||"rgba(255,255,255,.4)";
      flash(field,C,700);return 900;
    }
    if(ev.k==="field"&&!ev.end){
      const at=center(field,P(ev.side));
      for(let i=0;i<14;i++){const sz=R(8,14),p=particle(l,"star",["#ffd23f","#fff2a8","#ffb6d9"][i%3],sz),x=R(0,field.clientWidth);
        anim(p,[{transform:`translate(${x}px,-20px) rotate(0)`,opacity:0},{opacity:1,offset:.2},{transform:`translate(${x+R(-30,30)}px,${field.clientHeight*.8}px) rotate(${R(-200,200)}deg)`,opacity:0}],{duration:1300,delay:i*50});}
      label(field,{...at,y:field.clientHeight*.45},"👑 Campo Real","royal");return 1100;
    }
    if(ev.k==="gimmick"&&ev.heroi&&window.hhAttackFx?.heroi){const pos=P(ev.side);window.hhAttackFx.heroi(field,{at:center(field,pos),de:ev.de,para:ev.img});
      // sobe girando nas fitas (quadros 6 a 13), some dentro do tornado e sai do estouro no quadro 26
      monAnim(field,pos,[{transform:"none"},{transform:"translateY(-2%)",offset:.45},{transform:"translateY(-6%) scaleX(.35)",offset:.62},{transform:"translateY(-9%) scaleX(-.9)",offset:.76},{transform:"translateY(-12%) scaleX(.2)",offset:.9},{transform:"translateY(-14%) scaleX(1)",opacity:1,offset:.985},{opacity:0,offset:1}],{duration:960,easing:"linear"});
      setTimeout(()=>monAnim(field,pos,[{opacity:0},{opacity:0}],{duration:910}),950);
      setTimeout(()=>{monAnim(field,pos,[{filter:"brightness(7)",transform:"translateY(-16%) scale(1.1)"},{filter:"brightness(2)",transform:"translateY(-20%) scale(1.06)",offset:.35},{filter:"brightness(1.2)",transform:"translateY(-17%) scale(1.03)",offset:.6},{filter:"none",transform:"none"}],{duration:720,easing:"ease-in-out"});shake(field,8);},1850);return 2750;}
    if(ev.k==="switch"){const at=center(field,P(ev.side));if(/^sundella/i.test(ev.to||"")&&window.hhAttackFx?.escape)return Math.max(700,window.hhAttackFx.escape(field,{at,parte:"entra"}));if(/^raikirin/i.test(ev.to||"")&&window.hhAttackFx?.raikirin){window.hhAttackFx.raikirin(field,{at});monAnim(field,P(ev.side),[{opacity:0,filter:"brightness(6)",transform:"translateY(-70px)"},{opacity:1,filter:"brightness(4)",transform:"translateY(0)",offset:.35},{transform:"translateY(-9px)",filter:"brightness(1.4)",offset:.6},{transform:"none",filter:"none"}],{duration:900,easing:"cubic-bezier(.3,.8,.4,1)"});setTimeout(()=>shake(field,6),300);return 1200;}rings(l,at,{colors:["#ffffff","#ffd23f","#ff5a4d"]},2,1.2);burst(l,at,{shape:"star",colors:["#ffffff","#ffe27a"],glow:"#fff"},{n:10,size:10});return 800;}
    return 0;
  }
  window.hhArenaFx={play,look};
})();
