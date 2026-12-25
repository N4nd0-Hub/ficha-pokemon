/* =========================================================================
   Batalha e barra de baixo no celular — V8
   • Barra de baixo com as mesmas cinco páginas do computador (o Time já está
     em cima; Importar foi para o botão Mais), Batalha no meio e um marcador
     que desliza até a página aberta.
   • Batalha: Tera, Z-Move e Mega saem de cima do Pokémon e viram uma fileira;
     o alvo fica resumido numa linha que abre com um toque; ao escolher um
     comando ou um golpe, a tela rola até ele.
   Visual em styles/batalha-celular-v8.css.
   ========================================================================= */
(()=>{
  "use strict";
  const html=document.documentElement,$=(s,r=document)=>r.querySelector(s);
  const calmo=()=>html.classList.contains("hh-lite")||matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- ícones 16 × 16 ---------- */
  const K={k:"#181a24",w:"#ffffff",g:"#d4d8e2",s:"#8a90a0",r:"#e0393e",R:"#a0242a",p:"#ff9a9a",y:"#ffd84c",Y:"#c88a10",b:"#3d7be0",B:"#24468f",c:"#9fd0ff",v:"#a878e8",V:"#6a40b0",l:"#dcc4ff",o:"#f08030",n:"#b07a40"};
  const url=L=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${L.map((l,y)=>[...l].map((c,x)=>K[c]?`<path fill="${K[c]}" d="M${x} ${y}h1v1h-1z"/>`:"").join("")).join("")}</svg>`)}")`;
  const ART={
    esquiva:["................","................","....kkkkk.......","....kccbk.......","....kccbk..k....","ww..kccbk.kyk...","....kccbk.kyyk..","www.kcccbkkyyyk.","....kccccbkyyk..","ww..kcccccbkk...","....kbcccccbbk..","www.kkbccccccbk.","...kBkkkkkkkkkk.","...kBBBBBBBBBk..","....kkkkkkkkk...","................"],
    escudo:["................",".kkkkkkkkkkkkk..",".kccccckbbbbbk..",".kcwcccybbbbBk..",".kcwcccybbbbBk..",".kccccyyybbbBk..",".kcccyyyyybbBk..",".kyyyyyyyyyyyk..",".kbbbyyyyyBBBk..",".kbbbbyyyBBBBk..","..kbbbbyBBBBk...","..kbbbbyBBBBk...","...kbbbyBBBk....","....kkbyBkk.....","......kkk.......","................"],
    vida:["................","................","..kkkk....kkkk..",".krrrrk..krrrrk.","krppprrkkrrrrrrk","krpprrrrrrrrrrRk","krprrrrrrrrrrrRk","krrrrrrrrrrrrrRk",".krrrrrrrrrrrRk.","..krrrrrrrrrRk..","...krrrrrrrRk...","....krrrrrRk....",".....krrrRk.....","......krRk......",".......kk.......","................"],
    estado:["................","......kkkk......",".....kggggk.....","......kwsk......","......kwsk......","......kwsk......",".....kwwssk.....","....kwwwwssk....","...kwllllllsk...","..kwvvvvlvvvsk..","..kwvlvvvvvvsk..",".kwvvvvvvlvvvsk.",".kwvvvvlvvvvVsk.",".kwVVVVVVVVVVsk.","..kkkkkkkkkkkk..","................"],
    dado:["................","..kkkkkkkkkkkk..",".kwwwwwwwwwwwwk.",".kwrrwwwwwwrrwk.",".kwrrwwwwwwrrwk.",".kwwwwwwwwwwwwk.",".kwwwwwwwwwwwwk.",".kwwwwwrrwwwwgk.",".kwwwwwrrwwwwgk.",".kwwwwwwwwwwwgk.",".kwwwwwwwwwwwgk.",".kwrrwwwwwwrrgk.",".kwrrwwwwwwrrgk.",".kgggggggggggsk.","..kkkkkkkkkkkk..","................"],
    mira:["................",".....kkkkkk.....","...kkrrrrrrkk...","..krrwwwwwwrrk..","..krwwwwwwwwrk..",".krwwwrrrrwwwrk.",".krwwrrrrrrwwrk.",".krwwrryyrrwwrk.",".krwwrryyrrwwrk.",".krwwrrrrrrwwrk.",".krwwwrrrrwwwrk.","..krwwwwwwwwrk..","..krrwwwwwwrrk..","...kkrrrrrrkk...",".....kkkkkk.....","................"],
    crit:[".......kk.......","..k....yk....k..","..kyk.kyyk.kyk..","...kyykyykyyk...","...kyyyyyyyyk...","....kyyoooyyk...",".kkkyyowwooyykkk","kyyyyyowwwwoyyyk",".kyyyyowwwwoyyk.","..kkyyoowwooykk.","...kyyyooooyyk..","...kyyyyyyyyyk..","..kyykkyyykkyyk.","..kkk..kyk..kkk.",".......kyk......","........k......."],
    lapis:["................","...........kk...","..........kppk..",".........krppkk.","........kykrrpk.",".......kyyykrrk.","......kyyyYkkk..",".....kyyyYk.....","....kyyyYk......","...kyyyYk.......","..kwyyYk........","..kwwYk.........","..kkwk..........","..kkk...........","................","................"]
  };
  for(const n in ART)html.style.setProperty("--bc-"+n,url(ART[n]));
  // os desenhos da barra de baixo servem também nos comandos
  const N=window.hhNavPx;if(N)for(const [n,k] of [["lutar","swords"],["bolsa","bag"],["ball","ball"],["cap","cap"]]){const v=N.svg(k).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ');html.style.setProperty("--bc-"+n,`url("data:image/svg+xml,${encodeURIComponent(v)}")`);}

  /* ---------- Barra de baixo ---------- */
  const nav=document.getElementById("mobileBottomNav");
  if(nav){
    const b=p=>nav.querySelector(`[data-mobile-page="${p}"]`);
    ["page1","pageTrainer","page2","page3","page4"].forEach(p=>{const x=b(p);if(x)nav.append(x);});
    [b("page5"),document.getElementById("mobileDrawerNav")].forEach(x=>{if(x){x.classList.add("bn-fora");x.tabIndex=-1;x.setAttribute("aria-hidden","true");nav.append(x);}});
    nav.classList.add("bn-cel");
    const m=document.createElement("i");m.className="bn-marca";m.setAttribute("aria-hidden","true");nav.prepend(m);
    let mT=0;const marca=()=>{if(!mT)mT=requestAnimationFrame(()=>{mT=0;if(innerWidth<=1100)ajusta();});};
    const ajusta=()=>{const on=nav.querySelector(".mobile-nav-btn.active:not(.bn-fora)");m.hidden=!on;if(!on||!on.offsetWidth)return;m.style.width=on.offsetWidth+"px";m.style.transform=`translateX(${on.offsetLeft}px)`;m.style.setProperty("--mn",getComputedStyle(on).getPropertyValue("--mn"));};
    new MutationObserver(marca).observe(nav,{subtree:true,attributes:true,attributeFilter:["class"]});
    addEventListener("resize",marca);marca();setTimeout(marca,600);
    const tools=document.getElementById("mobileToolsPanel");
    if(tools&&b("page5")){
      const i=document.createElement("button");i.type="button";i.id="bnImportar";i.className="btn tb-btn";i.innerHTML=`${N?N.svg("pc"):""}<span>Importar ficha em texto</span>`;
      i.addEventListener("click",()=>{tools.classList.remove("mobile-open");b("page5").click();});tools.append(i);
    }
  }

  /* ---------- Batalha ---------- */
  const page=document.getElementById("page2"),tela=page&&$(".combat-screen",page),box=page&&$(".bt-box",page),dock=page&&$(".combat-gimmicks",page);
  if(!page||!tela||!box)return;
  const mq=matchMedia("(max-width:760px)");
  const lar=document.createElement("div");lar.id="bcPoderes";lar.setAttribute("role","group");lar.setAttribute("aria-label","Poderes");tela.after(lar);
  function arruma(){
    const on=mq.matches;page.classList.toggle("bc-cel",on);
    if(dock){if(on)lar.append(dock);else if(dock.parentNode===lar)tela.append(dock);}
    // a fileira de cima já troca de Pokémon: a aba repetida some no celular
    if(on&&box.querySelector('[data-bt-menu="party"].active'))box.querySelector('[data-bt-menu="fight"]').click();
  }
  mq.addEventListener?.("change",arruma);

  /* alvo: linha curta que abre as defesas */
  const mat=document.getElementById("btMatrix"),alvo=document.createElement("button");
  alvo.type="button";alvo.className="bc-alvo";alvo.setAttribute("aria-expanded","false");
  const pinta=()=>{const c=window.hhDamageMatrix?.settings?.();if(!c||!mat)return;if(alvo.parentNode!==mat)mat.append(alvo);
    alvo.innerHTML=`<b>Alvo</b><span>DEF <strong>${c.targetDef}</strong></span><span>SP.DEF <strong>${c.targetSpd}</strong></span><i></i>`;};
  alvo.addEventListener("click",()=>{const a=mat.classList.toggle("bc-aberto");alvo.setAttribute("aria-expanded",a);window.hhClassicSfx?.select?.();});
  document.addEventListener("hh:matrixchange",pinta);

  /* rola até o que acabou de abrir */
  const rola=(el,folga)=>{if(!el)return;const t=$(".topbar")?.getBoundingClientRect().bottom||0,y=scrollY+el.getBoundingClientRect().top-Math.max(0,t)-folga;scrollTo({top:Math.max(0,y),behavior:calmo()?"auto":"smooth"});};
  box.addEventListener("click",e=>{
    if(!mq.matches||!e.isTrusted)return;
    if(e.target.closest("[data-bt-menu]"))setTimeout(()=>rola($(".bt-command",box),6),40);
    else if(e.target.closest("[data-bt-move]"))setTimeout(()=>{const r=document.getElementById("btRoll"),q=r.getBoundingClientRect(),chao=innerHeight-(nav?.offsetHeight||0);if(q.bottom>chao-4){const t=$(".topbar")?.getBoundingClientRect().bottom||0,d=Math.min(q.bottom-chao+70,q.top-Math.max(0,t)-8);scrollBy({top:d,behavior:calmo()?"auto":"smooth"});}},60);
  });
  arruma();pinta();
})();
