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

  const CALMA=new Map(),native=window.matchMedia?.bind(window);
  if(native)window.matchMedia=function(q){
    // o mapa pergunta isto dezenas de vezes por quadro: a resposta fica pronta
    if(CALMA.has(q))return CALMA.get(q);
    const m=native(q);
    if(!/prefers-reduced-motion:\s*reduce/.test(String(q)))return m;
    const r={media:m.media,onchange:null,get matches(){return on||m.matches;},
      addEventListener(t,f,o){if(t!=="change"||!f)return;subs.add(f);m.addEventListener?.(t,f,o);},
      removeEventListener(t,f,o){subs.delete(f);m.removeEventListener?.(t,f,o);},
      addListener(f){this.addEventListener("change",f);},removeListener(f){this.removeEventListener("change",f);},
      dispatchEvent:e=>m.dispatchEvent(e)};
    CALMA.set(q,r);return r;
  };

  function set(v){
    v=!!v;if(v===on)return;on=v;
    try{localStorage.setItem(KEY,on?"1":"0");}catch(e){}
    paint();card();
    subs.forEach(f=>{const e={matches:on,media:"(prefers-reduced-motion: reduce)"};try{typeof f==="function"?f(e):f.handleEvent?.(e);}catch(err){}});
    window.dispatchEvent(new CustomEvent("hh-lite",{detail:{on}}));
    try{showToast(on?"Modo Leve ligado: menos animação, ficha mais rápida.":"Modo Leve desligado: animações de volta.");}catch(e){}
  }
  /* Redesenhar a ficha inteira escondida atrás do mapa dava um tranco a cada item achado.
     hhFichaDepois() espera o mapa ou o Sítio fechar e redesenha uma vez só. */
  let falta=false,olho=null;
  const mapa=()=>!!document.body&&/(^| )(st8-open|ex7-open)( |$)/.test(document.body.className),ficha=()=>{falta=false;try{window.renderAll?.();}catch(e){console.error(e);}};
  window.hhFichaDepois=()=>{
    if(!mapa())return ficha();
    falta=true;if(olho)return;
    olho=new MutationObserver(()=>{if(falta&&!mapa())ficha();});olho.observe(document.body,{attributes:true,attributeFilter:["class"]});
  };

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
