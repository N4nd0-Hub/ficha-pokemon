/* ============================================================
   V7 — Modo Pokédex: a ficha inteira dentro do aparelho
   Com o Modo Pokédex ligado, a barra do topo (Aventura, Fichas,
   Mochila, Central, aparência…) vai para a tampa da Pokédex, entre
   os LEDs e a grade do alto-falante. Ao desligar, volta ao lugar.
   ============================================================ */
(function(){
  "use strict";
  const root=document.documentElement;
  const topbar=document.querySelector(".topbar");
  const lid=document.querySelector(".sheet .full-pokedex-hardware");
  if(!topbar||!lid)return;
  const home={parent:topbar.parentNode,next:topbar.nextSibling};
  const isDex=()=>root.dataset.sheetMode==="pokedex";

  // A tampa deixa de ser só decoração: o que é enfeite continua oculto aos leitores de tela.
  lid.removeAttribute("aria-hidden");
  lid.querySelectorAll(":scope>span").forEach(s=>s.setAttribute("aria-hidden","true"));

  function place(){
    const dex=isDex();
    if(dex&&topbar.parentNode!==lid){
      const speaker=lid.querySelector(".full-pokedex-speaker");
      lid.insertBefore(topbar,speaker||null);
      topbar.classList.add("dx7-in-lid");
    }else if(!dex&&topbar.parentNode===lid){
      home.parent.insertBefore(topbar,home.next&&home.next.parentNode===home.parent?home.next:home.parent.querySelector("#app"));
      topbar.classList.remove("dx7-in-lid");
    }
    document.body.classList.toggle("dx7-on",dex);
  }
  place();
  new MutationObserver(place).observe(root,{attributes:true,attributeFilter:["data-sheet-mode"]});

  // Tampa mais baixa depois de rolar a página.
  let ticking=false;
  addEventListener("scroll",()=>{
    if(ticking)return;ticking=true;
    requestAnimationFrame(()=>{ticking=false;// Folga entre ligar e desligar: a tampa encolhe ao grudar e isso não pode fazer ela soltar de novo.
      const on=lid.classList.contains("dx7-stuck");lid.classList.toggle("dx7-stuck",isDex()&&(on?scrollY>60:scrollY>180));});
  },{passive:true});
})();
