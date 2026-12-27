/* ============================================================
   V8 — Encontro no Explorar: a cena entre achar o Pokémon e decidir o que fazer.
   hhEncontro.html(d) monta a tela e hhEncontro.monta(el) liga o que se mexe:
   mato, partículas do lugar, profundidade com o mouse e as reações do Pokémon.
   d: {foe, cena, noite, look, foto(p), time:[{id,nome,img,lv,pct,fora}], lider, bola:{n,nac}, capturado, raro, raroN, frase, vivo}
   ============================================================ */
(function(root){
  "use strict";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),V="20261214g2",G=()=>root.hhPainel;
  /* o que se mexe em cada lugar: [partícula, quantas, mato na frente] */
  const LUGAR={standard:["petala",12,1],forest:["folha",16,1],night:["vagalume",20,1],rain:["chuva",44,1],city:["poeira",8,0],mountain:["neve",16,0],cave:["poeira",14,0],water:["brilho",14,0],ocean:["bolha",20,0],desert:["areia",22,0],volcanic:["brasa",24,0],sky:["pena",9,0],temple:["brilho",14,0]};
  const MATO={standard:["#1f4a24","#2f6c30","#4c9440","#84c454"],forest:["#14321f","#1f4a2a","#2f6c38","#54944c"],night:["#0c1c2c","#143440","#1f4c44","#347058"],rain:["#16342c","#1f4a38","#2f6848","#4c8c5c"]};
  const RARO=["#c4bcd8","#c4bcd8","#7cf08a","#6cb4ff","#d48cff","#ffd860"];
  /* tipos que mais machucam o Pokémon */
  const fraquezas=(ts,mult)=>(G()?.T18||[]).map(t=>[t,mult(t,ts)]).filter(q=>q[1]>1).sort((a,b)=>b[1]-a[1]);
  if(typeof module!=="undefined")module.exports={LUGAR,MATO,fraquezas};
  if(!root.document)return;
  const base=k=>String(k||"").split(":")[0];
  function html(d){
    const f=d.foe,g=G(),tb=root.hhTreinador,id=base(d.look),arte=tb?.IDS?.includes(id)?tb.src(id,"costas"):"";
    let fr=[];try{fr=fraquezas(f.types,defensiveMultiplier);}catch(e){}
    const plat=c=>`<i class="en8-chao" style="background-image:url('assets/arenas/${d.cena}-platform.png?v=${V}')"></i>`,N=Math.min(5,d.raroN),cor=f.boss?"#ff6c5c":f.shiny?"#fff3a8":RARO[N];
    const bt=(k,ex,ic,t,s,off,tk)=>`<button type="button" class="en8-b ${k}" data-ex="${ex}" ${off?"disabled":""}>${ic}<span><b>${t}</b>${s?`<small>${s}</small>`:""}</span><kbd>${tk}</kbd></button>`;
    return `<div class="w8-enc en8${f.boss?" boss":""}${N>=3||f.shiny||f.boss?" luz":""}" data-cena="${d.cena}" data-foe="${esc(f.name+f.level)}" style="--rc:${cor}" role="dialog" aria-label="Encontro com ${esc(f.name)}">
      <div class="en8-cam"><i class="en8-bg" data-f="8" style="background-image:url('assets/arenas/${d.cena}.png?v=${V}')"></i>
        <div class="en8-foe" data-f="18">${plat()}<canvas class="en8-raios" width="110" height="110" aria-hidden="true"></canvas><button type="button" class="en8-mon" data-mexe tabindex="-1" aria-label="Chamar ${esc(f.name)}"><img src="${esc(f.img||f.sprite)}" alt="" draggable="false"></button></div>
        <div class="en8-me" data-f="34">${plat()}${arte?`<i class="en8-tr ${id}" style="background-image:url('${esc(arte)}')"></i>`:`<img class="en8-bn" src="${root.hhTrainerSprites.url(d.look,"up")}" alt="">`}</div></div>
      <canvas class="en8-fx" aria-hidden="true"></canvas>
      <header class="en8-nome"><div class="en8-l1"><b>${esc(f.name)}</b><small>Lv. ${f.level}</small></div>
        <div class="en8-l2">${f.types.map(t=>`<span>${g?.gema(t,20)||""}${esc(t)}</span>`).join("")}</div>
        <div class="en8-l2 r"><em>${f.boss?`Chefe da área · HP ×${String(f.mul||2).replace(".",",")}`:`<i>${"★".repeat(N)}<u>${"★".repeat(5-N)}</u></i> ${esc(d.raro)}`}</em>${f.shiny?`<em class="sh">Shiny</em>`:""}${d.especial?`<em class="es">${esc(d.especial)}</em>`:""}<em class="${d.capturado?"ja":"novo"}">${d.capturado?"Já capturado":"Novo!"}</em></div>
        ${fr.length?`<div class="en8-fr"><small>Fraco contra</small>${fr.map(([t,m])=>`<span class="${m>2?"q":""}" title="${t} ×${m}">${g.gema(t,24)}</span>`).join("")}</div>`:""}</header>
      <footer class="en8-pe"><p>${esc(d.frase)}</p>
        <div class="en8-time" role="group" aria-label="Quem começa a batalha"><small>Quem começa</small><div>${d.time.map(m=>`<button type="button" class="en8-t${m.id===d.lider?" on":""}${m.fora?" ko":""}" data-ex="lider" data-v="${esc(m.id)}" aria-pressed="${m.id===d.lider}" ${m.fora?"disabled":""} title="${esc(m.nome)} · Lv. ${m.lv}">${m.img?`<img src="${esc(m.img)}" alt="${esc(m.nome)}">`:`<b>${esc(m.nome[0])}</b>`}<i class="${m.pct<=.25?"low":m.pct<=.5?"mid":""}"><i style="width:${m.fora?0:Math.max(4,Math.round(m.pct*100))}%"></i></i></button>`).join("")}</div></div>
        <div class="w8-encacts en8-ac">${bt("go","battle",`<u class="p8-luta"></u>`,"Batalhar",d.vivo?esc(d.time.find(m=>m.id===d.lider)?.nome||""):"Time desmaiado",!d.vivo,1)}${bt("ba","ball",`<u class="bt-px ball"></u>`,"Poké Ball",d.bola?`×${d.bola.n}${d.bola.nac!=null?` · NAC ${d.bola.nac}%`:""}`:"Sem Poké Balls",!d.bola,2)}${bt("fu","flee",`<u class="p8-foge"></u>`,"Fugir","−1 Vida",false,3)}</div></footer></div>`;
  }
  /* espadas cruzadas do botão, 15 x 15 */
  {const L=["1............1.","121........121.",".121......121..","..121....121...","...121..121....","....121121.....",".....1221......",".....1221......","....121121.....",".3.121..121.3..",".3321....1233..","..33......33...",".4133....3314..","44..3....3..44.","4............4."],c=root.document.createElement("canvas"),C={1:"#e8ecf8",2:"#a8b4cc",3:"#ffc83c",4:"#a0603c"};c.width=c.height=15;const g=c.getContext("2d");L.forEach((l,y)=>[...l].forEach((q,x)=>{if(C[q]){g.fillStyle=C[q];g.fillRect(x,y,1,1);}}));root.document.documentElement.style.setProperty("--p8-luta",`url(${c.toDataURL()})`);}
  const calmo=()=>root.document.documentElement.classList.contains("hh-lite")||!!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  let raf=0,vivoEl=null,mem={k:"",t0:0,X:0,Y:0,reac:null,n:0};
  function monta(el){
    cancelAnimationFrame(raf);vivoEl=el;if(!el)return;
    const k=el.dataset.foe,novo=mem.k!==k||performance.now()-mem.visto>4000;if(novo)mem={k,t0:performance.now(),X:0,Y:0,x:0,y:0,reac:null,n:0};
    el.classList.toggle("chega",novo);
    const cv=el.querySelector(".en8-fx"),g=cv.getContext("2d"),cena=el.dataset.cena,[tipo,qt,mato]=LUGAR[cena]||LUGAR.standard,parado=calmo();let W=0,H=0,S=4,P=[],M=null;
    const mede=()=>{const w=el.clientWidth,h=el.clientHeight;S=Math.max(2,Math.round(Math.min(w/320,h/170)));W=Math.ceil(w/S);H=Math.ceil(h/S);cv.width=W;cv.height=H;P=Array.from({length:qt},()=>({x:Math.random()*W,y:Math.random()*H,f:Math.random()*9,v:.6+Math.random()*.8,p:Math.random()<.4?1:0}));
      if(mato){const C=MATO[cena]||MATO.standard;M=[0,1].map(c=>Array.from({length:Math.ceil(W/(c?5:4))+2},(_,i)=>({x:i*(c?5:4)-3+Math.random()*3,h:(c?17:23)+Math.random()*13,f:Math.random()*6,cor:C[Math.min(3,c*1+(Math.random()*3|0))],esc:C[0]})));}};
    mede();const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
    const cam=[...el.querySelectorAll("[data-f]")],monB=el.querySelector(".en8-mon");
    el.onpointermove=e=>{if(e.pointerType==="touch")return;mem.X=e.clientX/innerWidth*2-1;mem.Y=e.clientY/innerHeight*2-1;};
    const pulo=()=>{monB.classList.remove("pula");void monB.offsetWidth;monB.classList.add("pula");};
    monB.onclick=()=>{const L=el.classList.contains("boss")?["raiva","excl","raiva"]:["excl","duvida","nota","amor","gota","raiva"];mem.reac={k:L[mem.n++%L.length],t:performance.now()};pulo();try{root.hhClassicSfx?.type?.();}catch(e){}if(parado)quadro();};
    const DES={petala:p=>{px(p.x,p.y,2,1,p.p?"#ffd0e4":"#fff4c0");px(p.x+1,p.y+1,1,1,"#ffb0d0");},folha:(p,t)=>{const s=Math.sin(t*3+p.f)>0;px(p.x,p.y,s?3:2,s?1:2,p.p?"#b4d85c":"#5c9c40");},vagalume:(p,t)=>{const l=Math.sin(t*2.2+p.f*2);if(l<-.2)return;g.globalAlpha=.25+.3*l;px(p.x-1,p.y-1,3,3,"#c8f060");g.globalAlpha=1;px(p.x,p.y,1,1,"#f8ffb0");},chuva:p=>px(p.x,p.y,1,p.p?6:4,p.p?"#c4e4ff":"#7cb0dc"),poeira:(p,t)=>{g.globalAlpha=.35+.3*Math.sin(t+p.f);px(p.x,p.y,1,1,"#fff0d0");g.globalAlpha=1;},neve:p=>px(p.x,p.y,p.p?2:1,p.p?2:1,"#ffffff"),brilho:(p,t)=>{const l=Math.sin(t*2.6+p.f*3);if(l<.3)return;px(p.x-1,p.y,3,1,"#fff8d8");px(p.x,p.y-1,1,3,"#fff8d8");},bolha:p=>{px(p.x,p.y-1,2,1,"#c8f4ff");px(p.x-1,p.y,1,2,"#c8f4ff");px(p.x+2,p.y,1,2,"#8cd0f0");px(p.x,p.y+2,2,1,"#8cd0f0");},areia:p=>px(p.x,p.y,p.p?5:3,1,p.p?"#f8e0a8":"#d8b474"),brasa:(p,t)=>px(p.x,p.y,p.p?2:1,p.p?2:1,Math.sin(t*8+p.f)>0?"#ffd860":"#ff7c34"),pena:p=>{px(p.x,p.y,4,1,"#ffffff");px(p.x+1,p.y+1,2,1,"#c8d8f0");}},
      VEL={petala:[7,9],folha:[-10,14],vagalume:[4,-2],chuva:[-60,260],poeira:[3,-3],neve:[-5,14],brilho:[0,0],bolha:[0,-16],areia:[-120,3],brasa:[4,-24],pena:[-6,8]}[tipo];
    /* raios em pontos, com a borda se desfazendo em xadrez */
    const rc=el.querySelector(".en8-raios"),rg=rc.getContext("2d"),BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];let rq=-1;
    const raios=t=>{const q=parado?0:Math.floor(t*9);if(q===rq||!el.classList.contains("luz"))return;rq=q;rg.clearRect(0,0,110,110);rg.fillStyle=el.style.getPropertyValue("--rc");for(let y=0;y<110;y++)for(let x=0;x<110;x++){const u=x-54.5,v=y-54.5,r=Math.hypot(u,v)/55;if(r>1)continue;const an=((Math.atan2(v,u)/6.2832*12+q*.025)%1+1)%1;if(an<.38&&(1-r)*1.25>BY[(y&3)*4+(x&3)]/16)rg.fillRect(x,y,1,1);}};
    let a=performance.now();
    function quadro(){if(!el.isConnected||vivoEl!==el){el.onpointermove=null;return;}if(!parado)raf=requestAnimationFrame(quadro);const n=performance.now(),dt=Math.min(.05,(n-a)/1000),t=n/1000,u=(n-mem.t0)/1000;a=n;mem.visto=n;if(Math.ceil(el.clientWidth/S)!==W||Math.ceil(el.clientHeight/S)!==H)mede();
      if(!parado){mem.x+=(mem.X-mem.x)*Math.min(1,dt*4);mem.y+=(mem.Y-mem.y)*Math.min(1,dt*4);for(const c of cam){const f=+c.dataset.f;c.style.translate=`${(-mem.x*f).toFixed(1)}px ${(-mem.y*f*.4).toFixed(1)}px`;}}
      raios(t);g.clearRect(0,0,W,H);for(const p of P){p.x+=(VEL[0]+Math.sin(t+p.f)*4)*p.v*dt;p.y+=VEL[1]*p.v*dt;if(p.x<-8)p.x=W+4;if(p.x>W+8)p.x=-4;if(p.y<-8)p.y=H;if(p.y>H+8)p.y=-6;DES[tipo](p,t);}
      const R=monB.getBoundingClientRect(),E=el.getBoundingClientRect(),mx=(R.left+R.width/2-E.left)/S,my=(R.top-E.top)/S,mh=R.height/S;
      /* o Pokémon sai do mato: folhas voam na chegada */
      if(!parado&&u>.55&&u<1.5)for(let i=0;i<22;i++){const z=u-.55,an=i*2.4,vx=Math.cos(an)*(26+i%5*9),vy=-46-(i%7)*9;px(mx+vx*z,my+mh+vy*z+95*z*z,i%3?2:3,i%2?2:1,mato?["#84c454","#4c9440","#c4e88c"][i%3]:["#fff0d0","#d8c4a0","#ffffff"][i%3]);}
      if(el.classList.contains("luz")&&!parado&&u>1)for(let i=0;i<7;i++){const z=(t*.55+i*.37)%1,an=i*2.1+Math.floor(t*.55+i*.37)*1.7,r=mh*.32+z*mh*.3,x=mx+Math.cos(an)*r*1.2,y=my+mh*.5+Math.sin(an)*r;if(z>.75)continue;const s=z<.25||z>.5?1:2,c=el.style.getPropertyValue("--rc");px(x-s,y,s*2+1,1,c);px(x,y-s,1,s*2+1,c);px(x,y,1,1,"#fff");}
      if(mem.reac){const z=(n-mem.reac.t)/1000;if(z<1.3)root.hhBicho?.balao(g,Math.round(mx),Math.max(15,Math.round(my+mh*.04)),mem.reac.k,z);else mem.reac=null;}
      if(M){const pe=el.querySelector(".en8-pe").getBoundingClientRect(),b=Math.min(H,(pe.top-E.top)/S+7);M.forEach((L,c)=>{const off=-mem.x*(c?16:10)/S;for(const m of L){const v=parado?0:Math.sin(t*1.6+m.f*.6+m.x*.04)*2.2+(u<1.4?Math.sin(t*22+m.f)*Math.max(0,1.4-u)*2:0),h=m.h*(m.x<W*.14||m.x>W*.86?1.25:.62);for(let j=0;j<h;j+=2){const q=j/h;px(m.x+off+v*q*q*1.6-(1-q),b-j,Math.max(1,Math.round(3.4*(1-q))),2,j>h*.55?m.cor:m.esc);}}});}}
    quadro();if(novo&&!parado)setTimeout(()=>{if(el.isConnected)pulo();},1250);
  }
  root.document.addEventListener("keydown",e=>{if(!/^[123]$/.test(e.key)||e.repeat||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)||!vivoEl?.isConnected||!vivoEl.offsetParent||root.hhEncFx?.on)return;const b=vivoEl.querySelectorAll(".en8-b")[e.key-1];if(b&&!b.disabled){e.preventDefault();b.click();}});
  root.hhEncontro={html,monta};
})(typeof window!=="undefined"?window:globalThis);
