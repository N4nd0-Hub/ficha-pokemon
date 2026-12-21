/* ============================================================
   V8 — Modo Leve
   Liga e desliga na Central da ficha ou em Personalizar. Fica salvo
   no aparelho (não vai para o JSON): o jogador pode usar no celular
   e deixar desligado no computador.
   Carrega no <head>, antes de tudo: com ele ligado, a consulta
   "prefers-reduced-motion" responde "sim" para todo o site, e cada
   parte usa a versão calma que já tem. O CSS cuida do resto.
   ============================================================ */
(function(){
  "use strict";
  const KEY="hh_lite",root=document.documentElement,subs=new Set();
  let on=false;try{on=localStorage.getItem(KEY)==="1";}catch(e){}
  const paint=()=>root.classList.toggle("hh-lite",on);
  paint();

  const native=window.matchMedia?.bind(window);
  if(native)window.matchMedia=function(q){
    const m=native(q);
    if(!/prefers-reduced-motion:\s*reduce/.test(String(q)))return m;
    const wrap=new Map();
    return {media:m.media,onchange:null,get matches(){return on||m.matches;},
      addEventListener(t,f,o){if(t!=="change"||!f)return;subs.add(f);m.addEventListener?.(t,f,o);},
      removeEventListener(t,f,o){subs.delete(f);m.removeEventListener?.(t,f,o);},
      addListener(f){this.addEventListener("change",f);},removeListener(f){this.removeEventListener("change",f);},
      dispatchEvent:e=>m.dispatchEvent(e)};
  };

  function set(v){
    v=!!v;if(v===on)return;on=v;
    try{localStorage.setItem(KEY,on?"1":"0");}catch(e){}
    paint();card();
    subs.forEach(f=>{const e={matches:on,media:"(prefers-reduced-motion: reduce)"};try{typeof f==="function"?f(e):f.handleEvent?.(e);}catch(err){}});
    window.dispatchEvent(new CustomEvent("hh-lite",{detail:{on}}));
    try{showToast(on?"Modo Leve ligado: menos animação, ficha mais rápida.":"Modo Leve desligado: animações de volta.");}catch(e){}
  }
  const api=window.hhLite={get on(){return on;},set,toggle:()=>set(!on)};

  /* cartão no topo de Personalizar */
  function card(){
    const body=document.querySelector("#themeModal .appearance-split-body");if(!body)return;
    let b=document.getElementById("liteCard");
    if(!b){b=document.createElement("button");b.type="button";b.id="liteCard";b.className="lite8-card";b.setAttribute("role","switch");
      b.innerHTML=`<span class="lite8-ico" aria-hidden="true">🪶</span><span class="lite8-txt"><b>Modo Leve</b><small>Desliga animações e efeitos pesados. Bom para celular ou PC mais lento. Vale só neste aparelho.</small></span><i class="lite8-sw" aria-hidden="true"></i>`;
      b.addEventListener("click",api.toggle);body.prepend(b);}
    b.setAttribute("aria-checked",String(on));
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",card);else card();
})();
